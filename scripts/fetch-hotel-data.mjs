#!/usr/bin/env node
/**
 * fetch-hotel-data.mjs
 * 1. 掃描所有文章，產生 src/data/sitemap-priorities.json（供 astro.config.mjs 使用）
 * 2. 從 Agoda API 取得「住宿推薦」飯店資料，緩存至 src/data/hotel-cache.json
 *
 * 執行方式（本機）：
 *   node scripts/fetch-hotel-data.mjs
 *
 * 設定 API Key（選擇一種）：
 *   AGODA_API_KEY=<你的 key> node scripts/fetch-hotel-data.mjs
 *   （key 可貼完整的「站台ID:金鑰」或純金鑰）
 *
 * 補抓「API 沒回傳」的飯店（該日期無空房）：換個入住日再跑，只會查沒有新鮮快取的：
 *   AGODA_DAYS_AHEAD=60 AGODA_API_KEY=<key> node scripts/fetch-hotel-data.mjs
 *   或在 .env.local 中設定後透過 dotenv 載入
 *
 * API Key 一律從環境變數讀，不寫進原始碼——這個 repo 是公開的。
 * 只有步驟 2 需要它；步驟 1（sitemap-priorities.json）沒有 key 也照跑。
 *
 * Cloudflare 不需要此 API Key（cache 已 commit 至 git）
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { readdirSync } from 'fs';
import { join } from 'path';

// ─── 設定 ────────────────────────────────────────────────
// SITE_ID 不是機密（站上 4,000+ 條 Agoda 連結都帶著它），留預設值方便執行。
// API_KEY 是機密，只從環境變數讀，沒設就在真的要打 API 前中止（見 main）。
const SITE_ID = process.env.AGODA_SITE_ID || '1961347';
const API_KEY = process.env.AGODA_API_KEY?.trim();
// 查詢的入住日 = 今天 + DAYS_AHEAD。此 API 只回傳該日有空房的飯店，
// 預設 30 天沒回傳的飯店可改用 AGODA_DAYS_AHEAD=60 / 90 再跑一次（只會查沒有新鮮快取的）。
const DAYS_AHEAD = (() => {
  const n = Number(process.env.AGODA_DAYS_AHEAD || 30);
  if (!Number.isInteger(n) || n < 1 || n > 330) {
    console.error(`✗ AGODA_DAYS_AHEAD 必須是 1–330 的整數，收到：${process.env.AGODA_DAYS_AHEAD}`);
    process.exit(1);
  }
  return n;
})();
// Agoda 後台給的常是完整的「站台ID:金鑰」。含冒號就直接當 Authorization 值，
// 只有純金鑰（不含冒號）才用 SITE_ID 補上前綴。
const AUTH_VALUE = API_KEY ? (API_KEY.includes(':') ? API_KEY : `${SITE_ID}:${API_KEY}`) : '';

const BLOG_DIR      = 'src/content/blog';
const DATA_DIR      = 'src/data';
const CACHE_FILE    = `${DATA_DIR}/hotel-cache.json`;
const PRIORITY_FILE = `${DATA_DIR}/sitemap-priorities.json`;
const CACHE_TTL_MS  = 7 * 24 * 60 * 60 * 1000; // 7 天

const HID_RE = /agoda\.com[^)'"\s]*[?&]hid=(\d+)/g;

// 各分類對應 sitemap priority
const CAT_PRIORITY = {
  '住宿推薦':      1.0,
  '峇里島分區攻略': 1.0,
  '簽證通關':      0.9,
  '新手指南':      0.9,
  '美食景點活動':   0.8,
  '叫車包車':      0.8,
  '家庭親子':      0.8,
  '旅遊專題':      0.8,
  '遊記分享':      0.7,
  '新聞存檔':      0.5,
};

// ─── 快取 ────────────────────────────────────────────
let cache = { hotels: {}, updatedAt: {} };
if (existsSync(CACHE_FILE)) {
  try { cache = JSON.parse(readFileSync(CACHE_FILE, 'utf-8')); } catch {}
}
cache.hotels    ??= {};
cache.updatedAt ??= {};

function isFresh(hid) {
  return cache.updatedAt[hid] && (Date.now() - cache.updatedAt[hid]) < CACHE_TTL_MS;
}

// ─── 掃描文章 ─────────────────────────────────────────
function scanArticles() {
  const files = readdirSync(BLOG_DIR).filter(f => f.endsWith('.md') || f.endsWith('.mdx'));
  const result = {};

  for (const file of files) {
    const slug    = file.replace(/\.mdx?$/, '');
    const content = readFileSync(join(BLOG_DIR, file), 'utf-8');

    // 取 frontmatter category
    const multiCat  = content.match(/^category:\s*\n((?:[ \t]+-[ \t]+.+\n)+)/m);
    const singleCat = content.match(/^category:[ \t]+(.+)/m);
    let cats = [];
    if (multiCat) {
      cats = [...multiCat[1].matchAll(/^[ \t]+-[ \t]+(.+)/mg)].map(m => m[1].trim());
    } else if (singleCat) {
      cats = [singleCat[1].trim().replace(/^['"]|['"]$/g, '')];
    }

    // 取 hotel IDs（只從住宿推薦文章）
    const hotelIds = [];
    if (cats.includes('住宿推薦')) {
      let m;
      HID_RE.lastIndex = 0;
      while ((m = HID_RE.exec(content)) !== null) {
        if (!hotelIds.includes(m[1])) hotelIds.push(m[1]);
      }
    }

    result[slug] = { cats, hotelIds };
  }

  return result;
}

// ─── Agoda API（affiliate long-tail API，支援批次查 hotelId）──────────────
// 注意：此 API 只回傳「查詢日期有空房」的飯店，客滿/歇業的不會出現在結果中。
async function fetchHotelBatch(hids) {
  const url = 'https://affiliateapi7643.agoda.com/affiliateservice/lt_v1';
  const checkIn = new Date(Date.now() + DAYS_AHEAD * 86400000).toISOString().slice(0, 10);
  const checkOut = new Date(Date.now() + (DAYS_AHEAD + 1) * 86400000).toISOString().slice(0, 10);

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': AUTH_VALUE,
      'Content-Type':  'application/json',
    },
    body: JSON.stringify({
      criteria: {
        additional: {
          currency: 'USD',
          language: 'en-us',
          occupancy: { numberOfAdult: 2, numberOfChildren: 0 },
        },
        checkInDate: checkIn,
        checkOutDate: checkOut,
        hotelId: hids.map(Number),
      },
    }),
    signal: AbortSignal.timeout(30000),
  });

  if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);

  const d = await res.json();
  return (d.results ?? []).map(h => ({
    id:         String(h.hotelId),
    name:       h.hotelName ?? '',
    stars:      h.starRating ?? null,
    rating:     +(h.reviewScore ?? 0) || null,
    reviews:    h.reviewCount ?? null,
    lowestRate: h.dailyRate ?? null,
    currency:   h.currency ?? 'USD',
    city:       'Bali',
    latitude:   h.latitude ?? null,
    longitude:  h.longitude ?? null,
    // lowestRate 是「今天 + daysAhead 天入住」的價格；網站只在 daysAhead 夠近時才輸出 Offer
    daysAhead:  DAYS_AHEAD,
  }));
}

// ─── 主程式 ───────────────────────────────────────────
async function main() {
  mkdirSync(DATA_DIR, { recursive: true });

  const articles = scanArticles();
  console.log(`掃描了 ${Object.keys(articles).length} 篇文章`);

  // 1. 產生 sitemap-priorities.json
  const priorities = {};
  const langPrefixes = ['', 'en/', 'zh-cn/', 'zh-hk/'];
  for (const [slug, { cats }] of Object.entries(articles)) {
    const priority = Math.max(...cats.map(c => CAT_PRIORITY[c] ?? 0.8), 0.8);
    for (const prefix of langPrefixes) {
      priorities[`/${prefix}blog/${slug}/`] = priority;
    }
  }
  writeFileSync(PRIORITY_FILE, JSON.stringify(priorities, null, 2));
  console.log(`✓ sitemap-priorities.json：${Object.keys(priorities).length} 個 URL`);

  // 2. 取得飯店 API 資料
  const allHids = [...new Set(Object.values(articles).flatMap(a => a.hotelIds))];

  if (!allHids.length) {
    console.log('找不到飯店 ID，確認文章中有 Agoda 連結 (?hid=XXXXX)');
    return;
  }

  console.log(`\n共 ${allHids.length} 個飯店 ID，開始取得資料...（入住日 = 今天 + ${DAYS_AHEAD} 天）`);
  let fetched = 0, missing = 0, errors = 0;
  const staleHids = allHids.filter(hid => !isFresh(hid));
  const skipped = allHids.length - staleHids.length;

  // 只有真的要打 API 才需要 key；全部還在 7 天 TTL 內時不用設也能跑完。
  if (staleHids.length && !API_KEY) {
    console.error(
      `\n✗ 有 ${staleHids.length} 個飯店需要更新，但沒有設定 AGODA_API_KEY。\n` +
      `  執行方式：AGODA_API_KEY=<你的 key> node scripts/fetch-hotel-data.mjs\n` +
      `  （sitemap-priorities.json 已經產生完成，只有飯店資料沒更新）`
    );
    process.exit(1);
  }

  const CHUNK = 50;
  let authFailed = false;
  for (let i = 0; i < staleHids.length; i += CHUNK) {
    const chunk = staleHids.slice(i, i + CHUNK);
    try {
      const results = await fetchHotelBatch(chunk);
      const byId = new Map(results.map(h => [h.id, h]));
      for (const hid of chunk) {
        const data = byId.get(String(hid));
        if (data) {
          cache.hotels[hid]    = data;
          cache.updatedAt[hid] = Date.now();
          fetched++;
          console.log(`  ✓ hid=${hid}: ${data.name} ★${data.stars} ${data.rating}/10 (${data.reviews} 則評論)`);
        } else {
          // API 沒回傳＝查詢日期無空房或已下架；保留舊快取（若有）
          missing++;
        }
      }
    } catch (e) {
      errors += chunk.length;
      console.log(`  ✗ 批次 ${i / CHUNK + 1}（${chunk.length} 筆）失敗: ${e.message}`);
      // 401/403＝站台 ID 或金鑰錯誤，後面的批次必定一樣失敗，不用再打
      if (/^HTTP (401|403)\b/.test(e.message)) {
        authFailed = true;
        errors += staleHids.length - (i + CHUNK);
        break;
      }
    }
    await new Promise(r => setTimeout(r, 1000)); // rate limiting
  }
  if (missing) console.log(`  ⚠ ${missing} 筆 API 未回傳（無空房或已下架），未寫入快取`);

  if (authFailed) {
    console.error(
      '\n✗ API 回應 401/403：站台 ID 或金鑰無效，已中止剩餘批次。\n' +
      '  檢查 AGODA_API_KEY（有無多餘空白、換行、引號）與 AGODA_SITE_ID 是否為此金鑰所屬帳號。'
    );
  }

  // 一筆都沒取得就不寫快取、以非 0 結束，避免後面的 `&& git commit` 提交一份沒有實質變更的檔案
  if (fetched === 0 && errors > 0) {
    console.error(`\n✗ 失敗：取得 0，錯誤 ${errors}。未寫入 ${CACHE_FILE}。`);
    process.exit(1);
  }

  if (fetched > 0) {
    writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2));
    console.log(`\n✅ 完成：取得 ${fetched}，快取跳過 ${skipped}，錯誤 ${errors}`);
    console.log(`   快取儲存至 ${CACHE_FILE}`);
  } else {
    console.log(`\n✅ 沒有需要更新的飯店（快取跳過 ${skipped}，API 未回傳 ${missing}），未改動 ${CACHE_FILE}`);
  }
  if (errors > 0) console.error(`   ⚠ 有 ${errors} 筆失敗，可重跑補抓。`);
}

main().catch(e => { console.error('Fatal:', e.message); process.exit(1); });
