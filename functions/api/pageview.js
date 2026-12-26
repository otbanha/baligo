// 文章瀏覽數（站長 2026-12-26 由 KV 改存 D1，不再寫 KV）
// POST /api/pageview  { slug: "/blog/..." }  → 加總數和今天的日計數
// GET  /api/pageview                          → [{ slug, views }] 依總數排序
// GET  /api/pageview?range=7d                 → 近 7 天加總排序
//
// D1 表：
//   page_views        (slug, views)       總數
//   page_views_daily  (day, slug, views)  日計數，保留 DAYS_KEPT 天
//   page_views_kv / page_views_daily_kv   從舊 KV（pv: key 的 metadata）搬過來的數字，查詢時和上面加總
//   pv_meta                               搬移進度
// 舊 KV 的數字在第一次有人查詢或計數時自動搬一次（只 list 一次 KV，之後完全不碰 KV）。
//
// 抽樣：每 SAMPLE 次寫 1 次、一次加 SAMPLE（原本 KV 是 20 次寫 1 次）。
// 每次寫入是 2 筆（總數＋日計數）；D1 免費額度每天 10 萬筆寫入。

import { listAllKeys } from '../lib/kv.js';
import { isBotUserAgent } from '../lib/bot-detect.js';

const SAMPLE = 5;
const DAYS_KEPT = 90;

// GET 結果在邊緣節點快取，避免每次開 /index-all 都查整張表
const GET_CACHE_TTL = 600;

// 換日基準 UTC+7。用 UTC 切的話等於每天早上才換日，跟看報表的人對不上。
const TZ_OFFSET_MS = 7 * 60 * 60 * 1000;
function dayStr(date = new Date()) {
  return new Date(date.getTime() + TZ_OFFSET_MS).toISOString().slice(0, 10);
}

let tablesReady = false;
async function ensureTables(db) {
  if (tablesReady) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS page_views (slug TEXT PRIMARY KEY, views INTEGER NOT NULL DEFAULT 0) WITHOUT ROWID'),
    db.prepare('CREATE TABLE IF NOT EXISTS page_views_daily (day TEXT NOT NULL, slug TEXT NOT NULL, views INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, slug)) WITHOUT ROWID'),
    db.prepare('CREATE TABLE IF NOT EXISTS page_views_kv (slug TEXT PRIMARY KEY, views INTEGER NOT NULL DEFAULT 0) WITHOUT ROWID'),
    db.prepare('CREATE TABLE IF NOT EXISTS page_views_daily_kv (day TEXT NOT NULL, slug TEXT NOT NULL, views INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, slug)) WITHOUT ROWID'),
    db.prepare('CREATE TABLE IF NOT EXISTS pv_meta (k TEXT PRIMARY KEY, v TEXT)'),
  ]);
  tablesReady = true;
}

// ── 舊 KV 資料搬到 D1（只做一次；搬的時候先搶鎖，5 分鐘沒搬完就讓別人重來；寫法是覆蓋，重搬也不會重複加）──
let migrated = false;
async function ensureMigrated(env) {
  if (migrated) return;
  const db = env.DB;
  if (await db.prepare("SELECT 1 AS ok FROM pv_meta WHERE k = 'kv-done'").first()) { migrated = true; return; }
  if (!env.PAGEVIEW_KV) return;
  const now = Date.now();
  const lock = await db.prepare(
    "INSERT INTO pv_meta (k, v) VALUES ('kv-lock', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v WHERE CAST(pv_meta.v AS INTEGER) < ?",
  ).bind(String(now), now - 5 * 60 * 1000).run();
  if (!lock.meta?.changes) return; // 別的 worker 正在搬
  const keys = await listAllKeys(env.PAGEVIEW_KV, 'pv:');
  const stmts = [];
  const total = db.prepare('INSERT OR REPLACE INTO page_views_kv (slug, views) VALUES (?, ?)');
  const daily = db.prepare('INSERT OR REPLACE INTO page_views_daily_kv (day, slug, views) VALUES (?, ?, ?)');
  for (const { name, metadata } of keys) {
    const slug = name.slice(3);
    const views = Number(metadata?.views) || 0;
    if (views > 0) stmts.push(total.bind(slug, views));
    for (const [d, n] of Object.entries(metadata?.days || {})) if (Number(n) > 0) stmts.push(daily.bind(d, slug, Number(n)));
  }
  for (let i = 0; i < stmts.length; i += 100) await db.batch(stmts.slice(i, i + 100));
  await db.prepare("INSERT OR REPLACE INTO pv_meta (k, v) VALUES ('kv-done', ?)").bind(`${keys.length} keys, ${stmts.length} rows, ${new Date().toISOString()}`).run();
  migrated = true;
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env.DB) return new Response('ok');

  // 爬蟲（含 AI／搜尋引擎的無頭瀏覽器）渲染頁面時會觸發這支 API，不能算進瀏覽數
  if (isBotUserAgent(request.headers.get('user-agent'))) return new Response('ok');

  let slug;
  try {
    const body = await request.json();
    slug = (body.slug || '').trim();
  } catch {
    return new Response('bad request', { status: 400 });
  }

  if (!slug || !slug.startsWith('/blog/') || slug.length > 120) {
    return new Response('ok'); // silently ignore invalid slugs
  }

  if (Math.random() >= 1 / SAMPLE) return new Response('ok');

  context.waitUntil((async () => {
    try {
      await ensureTables(env.DB);
      const today = dayStr();
      await env.DB.batch([
        env.DB.prepare('INSERT INTO page_views (slug, views) VALUES (?, ?) ON CONFLICT(slug) DO UPDATE SET views = views + excluded.views').bind(slug, SAMPLE),
        env.DB.prepare('INSERT INTO page_views_daily (day, slug, views) VALUES (?, ?, ?) ON CONFLICT(day, slug) DO UPDATE SET views = views + excluded.views').bind(today, slug, SAMPLE),
      ]);
      // 偶爾清掉太舊的日計數
      if (Math.random() < 0.01) {
        await env.DB.prepare('DELETE FROM page_views_daily WHERE day < ?').bind(dayStr(new Date(Date.now() - DAYS_KEPT * 86400000))).run();
      }
      await ensureMigrated(env);
    } catch (e) {
      console.error('pageview write failed', e);
    }
  })());

  return new Response('ok');
}

export async function onRequestGet(context) {
  const { env, request } = context;
  if (!env.DB) return Response.json([]);

  const url = new URL(request.url);
  const is7d = url.searchParams.get('range') === '7d';

  // 同一個邊緣節點 10 分鐘內共用一次查詢結果
  const cache = caches.default;
  const cacheKey = new Request(
    new URL(is7d ? '/api/pageview?range=7d' : '/api/pageview', url).href,
    { method: 'GET' },
  );
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  await ensureTables(env.DB);
  try { await ensureMigrated(env); } catch (e) { console.error('pageview migrate failed', e); }

  let rows;
  if (is7d) {
    const from = dayStr(new Date(Date.now() - 6 * 86400000));
    ({ results: rows } = await env.DB.prepare(
      `SELECT slug, SUM(views) AS views FROM (
         SELECT slug, views FROM page_views_daily WHERE day >= ?1
         UNION ALL SELECT slug, views FROM page_views_daily_kv WHERE day >= ?1
       ) GROUP BY slug HAVING SUM(views) > 0 ORDER BY views DESC`,
    ).bind(from).all());
  } else {
    ({ results: rows } = await env.DB.prepare(
      `SELECT slug, SUM(views) AS views FROM (
         SELECT slug, views FROM page_views UNION ALL SELECT slug, views FROM page_views_kv
       ) GROUP BY slug HAVING SUM(views) > 0 ORDER BY views DESC`,
    ).all());
  }

  const response = Response.json(rows.map((r) => ({ slug: r.slug, views: r.views })), {
    headers: { 'Cache-Control': `public, max-age=${GET_CACHE_TTL}` },
  });
  context.waitUntil(cache.put(cacheKey, response.clone()));
  return response;
}
