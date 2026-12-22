// 行程規劃 V3 分享短網址（站長 2026-12-22）
// POST /api/trip-share  { z }  → { id, url }   z = 壓縮過的行程（base64url），同一份行程永遠得到同一個 id
// GET  /api/trip-share?id=xxx → { z }
// 存在 RATE_LIMIT KV，key「tps:<id>」，保留 2 年

const PREFIX = 'tps:';
const Z_RE = /^[A-Za-z0-9_-]{20,6000}$/;
const ID_RE = /^[A-Za-z0-9]{8}$/;
const TTL = 60 * 60 * 24 * 730;
const B62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

async function idFor(z) {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(z)));
  let id = '';
  for (let i = 0; i < 8; i++) id += B62[h[i] % 62];
  return id;
}

const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export async function onRequestPost({ request, env }) {
  const kv = env.RATE_LIMIT;
  if (!kv) return json({ error: 'unavailable' }, 503);
  let z;
  try { ({ z } = await request.json()); } catch { return json({ error: 'bad request' }, 400); }
  if (typeof z !== 'string' || !Z_RE.test(z)) return json({ error: 'bad request' }, 400);
  const id = await idFor(z);
  const key = PREFIX + id;
  const old = await kv.get(key);
  if (old !== z) {
    // 新的行程才寫入：每個 IP 每小時最多 60 個
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const hour = new Date().toISOString().slice(0, 13);
    const rk = `rl:trip-share:${ip}:${hour}`;
    const n = parseInt((await kv.get(rk)) || '0', 10);
    if (n >= 60) return json({ error: 'too many' }, 429);
    await kv.put(rk, String(n + 1), { expirationTtl: 7200 });
    await kv.put(key, z, { expirationTtl: TTL });
  }
  return json({ id, url: `https://gobaligo.id/t/${id}` });
}

export async function onRequestGet({ request, env }) {
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!ID_RE.test(id) || !env.RATE_LIMIT) return json({ error: 'not found' }, 404);
  const z = await env.RATE_LIMIT.get(PREFIX + id);
  return z ? json({ z }) : json({ error: 'not found' }, 404);
}
