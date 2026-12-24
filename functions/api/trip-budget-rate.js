/**
 * GET /api/trip-budget-rate → { date, rates: { TWD: 556.48, … } }   1 單位外幣 = 幾印尼盾（市場中間價）
 *
 * 不共用 /api/exchange-rate：那支給的是換匯所買入價，新台幣還是固定參考值，也沒有日圓。
 * 記帳要折算刷卡、線上訂房的錢，用中間價比較接近；使用者可以改成自己實際換到的匯率。
 */
const CODES = ['TWD', 'CNY', 'HKD', 'SGD', 'MYR', 'JPY', 'AUD', 'USD'];
const TTL = 6 * 3600;

const pick = (get) => {
  const rates = {};
  for (const c of CODES) {
    const v = get(c);
    if (!(v > 0)) return null;
    rates[c] = Number((1 / v).toPrecision(6));
  }
  return rates;
};
async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}
const sources = [
  async () => {
    const d = await getJson('https://latest.currency-api.pages.dev/v1/currencies/idr.min.json');
    return { date: d.date, rates: pick((c) => d.idr[c.toLowerCase()]) };
  },
  async () => {
    const d = await getJson('https://open.er-api.com/v6/latest/IDR');
    return { date: new Date(d.time_last_update_unix * 1000).toISOString().slice(0, 10), rates: pick((c) => d.rates[c]) };
  },
];

export async function onRequestGet({ request, waitUntil }) {
  const key = new Request(new URL('/api/trip-budget-rate?v=1', request.url).toString());
  const cache = caches.default;
  const reply = (body) => new Response(body, { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  const hit = await cache.match(key);
  if (hit) return reply(await hit.text());
  for (const src of sources) {
    try {
      const r = await src();
      if (!r.rates) continue;
      const body = JSON.stringify(r);
      waitUntil(cache.put(key, new Response(body, { headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${TTL}` } })));
      return reply(body);
    } catch { /* 換下一個來源 */ }
  }
  return Response.json({ error: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
}
