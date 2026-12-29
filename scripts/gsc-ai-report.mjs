#!/usr/bin/env node
/**
 * gsc-ai-report.mjs — Search Console 生成式 AI（AI 摘要 / AI 模式）成效報告
 *
 * 用法：
 *   node scripts/gsc-ai-report.mjs                 # 輸出到 gsc-ai-report/
 *   node scripts/gsc-ai-report.mjs --days=28       # 頁面分析的區間長度（預設 90）
 *   node scripts/gsc-ai-report.mjs --min-impr=200  # 低 CTR 清單的最低 AI 曝光（預設 100）
 *   node scripts/gsc-ai-report.mjs --out-dir=DIR
 *
 * 環境變數：GOOGLE_INDEXING_CREDENTIALS（service account JSON）、GSC_SITE_URL。
 * service account 的 client_email 要先在 Search Console「使用者和權限」加為使用者。
 *
 * API 限制：AI 資料沒有查詢字詞與排名；最早 2026-05-18。查詢分組只能在後台看。
 *
 * ⚠️ repo 是公開的：報告內容不印到 log，CI 上傳前必須加密。
 */

import crypto from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const SITE_URL = process.env.GSC_SITE_URL || 'sc-domain:gobaligo.id';
const FIRST_AI_DATE = '2026-05-18';
const PAGE_SIZE = 25000;

const opt = (name, fallback) => {
  const hit = process.argv.slice(2).find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const DAYS = Number(opt('days', 90));
const MIN_IMPR = Number(opt('min-impr', 100));
const OUT_DIR = opt('out-dir', 'gsc-ai-report');

const addDays = (date, n) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

async function getAccessToken(creds) {
  const now = Math.floor(Date.now() / 1000);
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({
    iss: creds.client_email,
    scope: 'https://www.googleapis.com/auth/webmasters.readonly',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  })}`;
  const signature = crypto.createSign('RSA-SHA256').update(unsigned).sign(creds.private_key).toString('base64url');
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${signature}`,
    }),
  });
  if (!res.ok) throw new Error(`取得 access token 失敗：HTTP ${res.status}`);
  return (await res.json()).access_token;
}

/** 查詢並自動翻頁 */
async function query(token, body) {
  const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(SITE_URL)}/searchAnalytics/query`;
  const rows = [];
  for (let startRow = 0; ; startRow += PAGE_SIZE) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, rowLimit: PAGE_SIZE, startRow }),
    });
    if (!res.ok) {
      // 只印狀態碼：回應本文可能帶有帳號或資源資訊
      const hint = res.status === 403
        ? `（service account 沒有 ${SITE_URL} 的權限，請到 Search Console「設定 → 使用者和權限」加入它的 client_email）`
        : '';
      throw new Error(`查詢失敗：HTTP ${res.status}${hint}`);
    }
    const batch = (await res.json()).rows ?? [];
    rows.push(...batch);
    if (batch.length < PAGE_SIZE) return rows;
  }
}

// ─── 彙整 ───────────────────────────────────────────────────────────────────

const zero = () => ({ clicks: 0, impressions: 0 });
const ratio = (a, b) => (b ? a / b : 0);
const ctr = (r) => ratio(r.clicks, r.impressions);

function groupSum(rows, keyFn) {
  const map = new Map();
  for (const r of rows) {
    const key = keyFn(r);
    const acc = map.get(key) ?? zero();
    acc.clicks += r.clicks;
    acc.impressions += r.impressions;
    map.set(key, acc);
  }
  return map;
}

function langOf(pageUrl) {
  const p = new URL(pageUrl).pathname;
  return ['zh-cn', 'zh-hk', 'en', 'id'].find((l) => p.startsWith(`/${l}/`)) ?? 'zh-tw';
}

const n = (v) => Math.round(v).toLocaleString('en-US');
const pct = (v) => `${(v * 100).toFixed(2)}%`;

const table = (head, rows) =>
  rows.length
    ? [head, head.map(() => '---'), ...rows].map((r) => `| ${r.join(' | ')} |`).join('\n')
    : '（沒有資料）';

/** AI 與整體並排：key 依 AI 點擊、AI 曝光排序 */
function compare(label, ai, all, limit = Infinity) {
  const rows = [...ai.entries()]
    .sort(([, a], [, b]) => b.clicks - a.clicks || b.impressions - a.impressions)
    .slice(0, limit)
    .map(([key, a]) => {
      const o = all.get(key) ?? zero();
      return [key, n(a.impressions), n(a.clicks), pct(ctr(a)), pct(ctr(o)), o.clicks ? pct(ratio(a.clicks, o.clicks)) : '—'];
    });
  return table([label, 'AI 曝光', 'AI 點擊', 'AI CTR', '整體 CTR', 'AI 占整體點擊'], rows);
}

const csv = (rows) =>
  '\ufeff' + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n') + '\n';

// ─── 主流程 ─────────────────────────────────────────────────────────────────

async function main() {
  if (!process.env.GOOGLE_INDEXING_CREDENTIALS) {
    throw new Error('未設定 GOOGLE_INDEXING_CREDENTIALS');
  }
  let creds;
  try {
    creds = JSON.parse(process.env.GOOGLE_INDEXING_CREDENTIALS);
  } catch {
    // 不帶原始錯誤：JSON.parse 的訊息會引用金鑰內容
    throw new Error('GOOGLE_INDEXING_CREDENTIALS 不是合法 JSON');
  }
  const token = await getAccessToken(creds);

  const end = addDays(new Date().toISOString().slice(0, 10), -3); // GSC 資料落後 2–3 天
  const start = [addDays(end, -(DAYS - 1)), FIRST_AI_DATE].sort().at(-1);

  const get = (scope, dimensions, from = start, type = 'web') =>
    query(token, { startDate: from, endDate: end, type, scope, dimensions });

  const [aiDaily, allDaily, aiPages, allPages, aiCountry, allCountry, aiDevice, allDevice, discover] = await Promise.all([
    get('generativeAi', ['date'], FIRST_AI_DATE),
    get('overall', ['date'], FIRST_AI_DATE),
    get('generativeAi', ['page']),
    get('overall', ['page']),
    get('generativeAi', ['country']),
    get('overall', ['country']),
    get('generativeAi', ['device']),
    get('overall', ['device']),
    get('generativeAi', ['page'], start, 'discover'),
  ]);

  const byKey = (rows) => groupSum(rows, (r) => r.keys[0]);
  const byMonth = (rows) => groupSum(rows, (r) => r.keys[0].slice(0, 7));
  const byLang = (rows) => groupSum(rows, (r) => langOf(r.keys[0]));

  const aiByMonth = byMonth(aiDaily);
  const allByMonth = byMonth(allDaily);
  const months = [...aiByMonth.keys()].sort().map((m) => {
    const a = aiByMonth.get(m);
    const o = allByMonth.get(m) ?? zero();
    return [m, n(a.impressions), n(a.clicks), pct(ctr(a)), n(o.clicks), pct(ratio(a.clicks, o.clicks))];
  });

  const overallByPage = byKey(allPages);
  const siteAiCtr = ratio(
    aiPages.reduce((s, r) => s + r.clicks, 0),
    aiPages.reduce((s, r) => s + r.impressions, 0),
  );
  const eligible = aiPages.filter((r) => r.impressions >= MIN_IMPR);
  const gap = (r) => r.impressions * siteAiCtr - r.clicks;
  const pageRow = (r) => [
    r.keys[0],
    n(r.impressions),
    n(r.clicks),
    pct(ctr(r)),
    pct(ctr(overallByPage.get(r.keys[0]) ?? zero())),
  ];
  const pageHead = ['頁面', 'AI 曝光', 'AI 點擊', 'AI CTR', '整體 CTR'];
  const low = eligible.filter((r) => gap(r) > 0).sort((a, b) => gap(b) - gap(a)).slice(0, 30);
  const high = eligible.filter((r) => gap(r) < 0).sort((a, b) => ctr(b) - ctr(a)).slice(0, 20);
  const top = [...aiPages].sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions).slice(0, 30);

  const report = `# 生成式 AI 搜尋成效

資源：${SITE_URL}
分析區間：${start} ~ ${end}（月趨勢自 ${FIRST_AI_DATE} 起，首尾月份可能不完整）
全站頁面平均 AI CTR：${pct(siteAiCtr)}

整體數字已包含 AI 功能的成效，不要把兩者相加。

## 一、每月趨勢（網頁搜尋）

${table(['月份', 'AI 曝光', 'AI 點擊', 'AI CTR', '整體點擊', 'AI 占整體點擊'], months)}

## 二、優先改善：AI 曝光高、CTR 低於全站平均

曝光至少 ${MIN_IMPR}，依「照平均 CTR 少拿的點擊」排序。

${table(pageHead, low.map(pageRow))}

## 三、AI CTR 高於平均的頁面（可參考寫法）

${table(pageHead, high.map(pageRow))}

## 四、AI 點擊最多的頁面

${table(pageHead, top.map(pageRow))}

## 五、語言版本

${compare('語言', byLang(aiPages), byLang(allPages))}

## 六、國家（前 20）

${compare('國家', byKey(aiCountry), byKey(allCountry), 20)}

## 七、裝置

${compare('裝置', byKey(aiDevice), byKey(allDevice))}

## 八、Discover 生成式 AI（前 20）

${table(['頁面', 'AI 曝光', 'AI 點擊'], [...discover].sort((a, b) => b.impressions - a.impressions).slice(0, 20).map((r) => [r.keys[0], n(r.impressions), n(r.clicks)]))}
`;

  mkdirSync(OUT_DIR, { recursive: true });
  const write = (name, text) => writeFileSync(path.join(OUT_DIR, name), text, 'utf-8');
  write('report.md', report);
  write('pages.csv', csv([
    ['page', 'lang', 'ai_impressions', 'ai_clicks', 'ai_ctr', 'overall_impressions', 'overall_clicks', 'overall_ctr'],
    ...aiPages.map((r) => {
      const o = overallByPage.get(r.keys[0]) ?? zero();
      return [r.keys[0], langOf(r.keys[0]), r.impressions, r.clicks, ctr(r), o.impressions, o.clicks, ctr(o)];
    }),
  ]));
  const allByDate = byKey(allDaily);
  write('daily.csv', csv([
    ['date', 'ai_impressions', 'ai_clicks', 'overall_impressions', 'overall_clicks'],
    ...aiDaily.map((r) => {
      const o = allByDate.get(r.keys[0]) ?? zero();
      return [r.keys[0], r.impressions, r.clicks, o.impressions, o.clicks];
    }),
  ]));

  console.log(`報告已寫入 ${OUT_DIR}/（內容不印在 log）`);
}

main().catch((e) => {
  console.error(`❌ ${e.message}`);
  process.exit(1);
});
