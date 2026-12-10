// Page view counter using Cloudflare KV
// 每篇文章只有一把 key：`pv:/blog/slug/`，value 為空，資料都放 metadata：
//   { views: 總瀏覽數, days: { 'YYYY-MM-DD': 當日瀏覽數, ... } }
// days 只保留最近 DAYS_KEPT 天，metadata 上限 1024 bytes，9 天約 200 bytes。
// POST /api/pageview  { slug: "/blog/..." }  → increments total + today's daily count
// GET  /api/pageview                          → returns [{ slug, views }] sorted by views desc (total)
// GET  /api/pageview?range=7d                 → returns top slugs aggregated over last 7 days
//
// 為什麼總數和日計數放同一把 key：KV 免費方案每天只有 1000 次寫入／1000 次 list。
// 舊版每次計數要寫兩把 key（pv: + pvs:），近 7 天查詢要 list 7 個日期前綴；
// 合併後每次計數 1 讀 1 寫，兩種查詢都只要 list 一次 pv: 前綴，
// 而且 KV 裡不會再每天多出幾百把 pvs: key。
// 並發寫入只會互相覆蓋「同一篇」的增量，跟舊版日計數的衝突範圍相同。

import { listAllKeys } from '../lib/kv.js';
import { isBotUserAgent } from '../lib/bot-detect.js';

const PREFIX = 'pv:';
const DAYS_KEPT = 9;

// 舊格式的日計數 key（pvs:YYYY-MM-DD:/blog/slug/），已不再寫入，9 天 TTL 到期自動消失。
// 2026-12-16 起所有 pvs: key 都已過期，可刪除 LEGACY_SLUG_DAY_PREFIX 相關程式碼。
const LEGACY_SLUG_DAY_PREFIX = 'pvs:';
const LEGACY_UNTIL = '2026-12-16';

// GET 結果在邊緣節點快取，避免每次開 /index-all 都 list 整個 namespace
const GET_CACHE_TTL = 600;

// 換日基準 UTC+7。用 UTC 切的話等於每天早上才換日，跟看報表的人對不上。
const TZ_OFFSET_MS = 7 * 60 * 60 * 1000;
function dayStr(date = new Date()) {
  return new Date(date.getTime() + TZ_OFFSET_MS).toISOString().slice(0, 10);
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env.PAGEVIEW_KV) return new Response('ok');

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

  // Probabilistic write: only write 1 in 20 requests, increment by 20 each time.
  // Statistically accurate while reducing KV writes by ~95%.
  if (Math.random() >= 0.05) {
    return new Response('ok');
  }

  const key = PREFIX + slug;
  const today = dayStr();
  const oldest = dayStr(new Date(Date.now() - (DAYS_KEPT - 1) * 86400000));

  const { metadata } = await env.PAGEVIEW_KV.getWithMetadata(key);
  const views = ((metadata && metadata.views) || 0) + 20;
  const days = {};
  for (const [d, n] of Object.entries((metadata && metadata.days) || {})) {
    if (d >= oldest) days[d] = n;
  }
  days[today] = (days[today] || 0) + 20;

  await env.PAGEVIEW_KV.put(key, '', { metadata: { views, days } });

  return new Response('ok');
}

export async function onRequestGet(context) {
  const { env, request } = context;
  if (!env.PAGEVIEW_KV) return Response.json([]);

  const url = new URL(request.url);
  const is7d = url.searchParams.get('range') === '7d';

  // 同一個邊緣節點 10 分鐘內共用一次 list 結果
  const cache = caches.default;
  const cacheKey = new Request(
    new URL(is7d ? '/api/pageview?range=7d' : '/api/pageview', url).href,
    { method: 'GET' },
  );
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  // 必須分頁：pv: key 數已超過 1000，單頁 list() 會把字典序排在截斷點之後的
  // slug 整批吃掉（在索引頁顯示 0 次）。
  const keys = await listAllKeys(env.PAGEVIEW_KV, PREFIX);
  const agg = {};

  if (is7d) {
    const now = Date.now();
    const dates = new Set(Array.from({ length: 7 }, (_, i) => dayStr(new Date(now - i * 86400000))));

    for (const { name, metadata } of keys) {
      const days = (metadata && metadata.days) || {};
      for (const [d, n] of Object.entries(days)) {
        if (dates.has(d) && n > 0) {
          const slug = name.slice(PREFIX.length);
          agg[slug] = (agg[slug] || 0) + n;
        }
      }
    }

    // 舊格式 pvs: 的日計數（改版前寫入的部分），跟新格式的計數不重疊所以直接相加。
    // 一次 list 整個 pvs: 前綴（分頁），不再每天各 list 一次。
    if (dayStr() < LEGACY_UNTIL) {
      const cut = LEGACY_SLUG_DAY_PREFIX.length;
      for (const { name, metadata } of await listAllKeys(env.PAGEVIEW_KV, LEGACY_SLUG_DAY_PREFIX)) {
        const rest = name.slice(cut); // YYYY-MM-DD:/blog/slug/
        const d = rest.slice(0, 10);
        const n = (metadata && metadata.views) || 0;
        if (dates.has(d) && n > 0) {
          const slug = rest.slice(11);
          agg[slug] = (agg[slug] || 0) + n;
        }
      }
    }
  } else {
    for (const { name, metadata } of keys) {
      const views = (metadata && metadata.views) || 0;
      if (views > 0) agg[name.slice(PREFIX.length)] = views;
    }
  }

  const results = Object.entries(agg)
    .map(([slug, views]) => ({ slug, views }))
    .sort((a, b) => b.views - a.views);

  const response = Response.json(results, {
    headers: { 'Cache-Control': `public, max-age=${GET_CACHE_TTL}` },
  });
  context.waitUntil(cache.put(cacheKey, response.clone()));
  return response;
}
