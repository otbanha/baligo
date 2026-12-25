// 行程規劃 V3 分享短網址（站長 2026-12-22）
// POST /api/trip-share  { z }  → { id, url }   z = 壓縮過的行程（base64url），同一份行程永遠得到同一個 id
// GET  /api/trip-share?id=xxx → { z }
// 存在 RATE_LIMIT KV，key「tps:<id>」，保留 2 年
// 建立次數限制（每個 IP 每小時 60 個）記在 D1 的 trip_share_log，不再寫 KV（站長 2026-12-25）

import { ipHash } from '../lib/ip-hash.js';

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

const HOUR_MAX = 60;
let logReady = false;
async function ensureLog(db) {
  if (logReady) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS trip_share_log (ip_hash TEXT NOT NULL, created_at INTEGER NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_tsl_ip ON trip_share_log(ip_hash, created_at)'),
  ]);
  logReady = true;
}
/** 這個 IP 一小時內還能不能建立；可以就記一筆（偶爾順手清掉一天前的紀錄） */
async function allowShare(db, ipH, waitUntil) {
  try {
    await ensureLog(db);
    const now = Date.now();
    const row = await db.prepare('SELECT COUNT(*) AS n FROM trip_share_log WHERE ip_hash = ? AND created_at > ?').bind(ipH, now - 3600000).first();
    if ((row?.n ?? 0) >= HOUR_MAX) return false;
    await db.prepare('INSERT INTO trip_share_log (ip_hash, created_at) VALUES (?, ?)').bind(ipH, now).run();
    if (Math.random() < 0.02) waitUntil(db.prepare('DELETE FROM trip_share_log WHERE created_at < ?').bind(now - 86400000).run().catch(() => {}));
    return true;
  } catch { return true; } // D1 出問題時不擋使用者
}

const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export async function onRequestPost({ request, env, waitUntil }) {
  const kv = env.RATE_LIMIT;
  if (!kv) return json({ error: 'unavailable' }, 503);
  let z;
  try { ({ z } = await request.json()); } catch { return json({ error: 'bad request' }, 400); }
  if (typeof z !== 'string' || !Z_RE.test(z)) return json({ error: 'bad request' }, 400);
  const id = await idFor(z);
  const key = PREFIX + id;
  const old = await kv.get(key);
  if (old !== z) {
    // 新的行程才寫入：每個 IP 每小時最多 60 個（記在 D1）
    if (env.DB && !(await allowShare(env.DB, await ipHash(request, 'trip-share'), waitUntil))) return json({ error: 'too many' }, 429);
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
