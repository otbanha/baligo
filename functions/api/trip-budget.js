/**
 * 旅遊記帳的同步（D1）。拿到代碼的人就能看、能改，所以代碼只放在 header，不放網址，
 * 資料庫裡也只存代碼的雜湊。帳本內容由前端合併，這裡只負責「版本對了才寫入」。
 *
 * POST   { data }              → { code, rev }        開啟同步
 * GET    X-Trip-Code, ?rev=n   → { rev, data? }       版本一樣就不回傳內容
 * PUT    X-Trip-Code { rev, data } → { rev }，版本過期回 409 { rev, data }
 * DELETE X-Trip-Code           → { ok }               刪除雲端資料
 *
 * 用 D1 不用 KV：每次記帳都會寫入，KV 免費額度不夠，而且 KV 有延遲，兩台裝置會互相蓋掉。
 */
const ALPHABET = 'ABCDEFGHJKMNPQRSTVWXYZ23456789'; // 去掉容易看錯的 I L O U 0 1
const CODE_RE = /^[ABCDEFGHJKMNPQRSTVWXYZ2-9]{12}$/;
const MAX_BYTES = 200_000;
const KEEP_MS = 730 * 86400_000; // 兩年沒動過就清掉
const NEW_PER_DAY = 30; // 每個 IP 每天最多開幾本

const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS trip_budgets (id TEXT PRIMARY KEY, data TEXT NOT NULL, rev INTEGER NOT NULL, ip TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS trip_budgets_ip ON trip_budgets (ip)',
  'CREATE INDEX IF NOT EXISTS trip_budgets_updated ON trip_budgets (updated_at)',
];

const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });

async function sha(text) {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
  return Array.from(h, (b) => b.toString(16).padStart(2, '0')).join('');
}
function makeCode() {
  let s = '';
  while (s.length < 12) for (const b of crypto.getRandomValues(new Uint8Array(24))) if (b < 240 && s.length < 12) s += ALPHABET[b % 30];
  return s;
}
const codeOf = (request) => {
  const c = (request.headers.get('X-Trip-Code') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return CODE_RE.test(c) ? c : null;
};
async function readBody(request) {
  const text = await request.text();
  if (new TextEncoder().encode(text).length > MAX_BYTES) return { error: 'too large', status: 413 };
  try {
    const body = JSON.parse(text);
    const d = body?.data;
    if (!d || d.v !== 1 || !Array.isArray(d.items) || !Array.isArray(d.days)) throw 0;
    return { body, data: JSON.stringify(d) };
  } catch { return { error: 'bad request', status: 400 }; }
}

export async function onRequest({ request, env }) {
  const db = env.DB;
  if (!db) return json({ error: 'unavailable' }, 503);
  // 瀏覽器會帶 Origin：別的網站不能借用這個 API
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return json({ error: 'forbidden' }, 403);
  try {
    if (request.method === 'POST') return await create(request, db);
    const code = codeOf(request);
    if (!code) return json({ error: 'not found' }, 404);
    const id = await sha(`trip-budget:${code}`);
    if (request.method === 'GET') return await read(request, db, id);
    if (request.method === 'PUT') return await update(request, db, id);
    if (request.method === 'DELETE') {
      await db.prepare('DELETE FROM trip_budgets WHERE id = ?').bind(id).run();
      return json({ ok: true });
    }
    return json({ error: 'method not allowed' }, 405);
  } catch (e) {
    // 還沒有人開過同步，資料表還不存在
    if (/no such table/i.test(String(e?.message))) return json({ error: 'not found' }, 404);
    console.error('trip-budget', e?.message);
    return json({ error: 'server error' }, 500);
  }
}

async function create(request, db) {
  const b = await readBody(request);
  if (b.error) return json({ error: b.error }, b.status);
  await db.batch(SCHEMA.map((s) => db.prepare(s)));
  const now = Date.now();
  // IP 只存當天的雜湊，隔天就對不起來
  const ip = (await sha(`${request.headers.get('CF-Connecting-IP') || '?'}|${new Date(now).toISOString().slice(0, 10)}`)).slice(0, 24);
  const { n } = await db.prepare('SELECT COUNT(*) AS n FROM trip_budgets WHERE ip = ?').bind(ip).first();
  if (n >= NEW_PER_DAY) return json({ error: 'too many' }, 429);
  const code = makeCode();
  await db.batch([
    db.prepare('INSERT INTO trip_budgets (id, data, rev, ip, created_at, updated_at) VALUES (?, ?, 1, ?, ?, ?)').bind(await sha(`trip-budget:${code}`), b.data, ip, now, now),
    db.prepare('DELETE FROM trip_budgets WHERE updated_at < ?').bind(now - KEEP_MS),
  ]);
  return json({ code, rev: 1 });
}

async function read(request, db, id) {
  const row = await db.prepare('SELECT data, rev FROM trip_budgets WHERE id = ?').bind(id).first();
  if (!row) return json({ error: 'not found' }, 404);
  const have = Number(new URL(request.url).searchParams.get('rev') || 0);
  return json(have === row.rev ? { rev: row.rev } : { rev: row.rev, data: JSON.parse(row.data) });
}

async function update(request, db, id) {
  const b = await readBody(request);
  if (b.error) return json({ error: b.error }, b.status);
  const rev = Number(b.body.rev);
  if (!Number.isInteger(rev)) return json({ error: 'bad request' }, 400);
  const res = await db.prepare('UPDATE trip_budgets SET data = ?, rev = rev + 1, updated_at = ? WHERE id = ? AND rev = ?').bind(b.data, Date.now(), id, rev).run();
  if (res.meta.changes === 1) return json({ rev: rev + 1 });
  const row = await db.prepare('SELECT data, rev FROM trip_budgets WHERE id = ?').bind(id).first();
  return row ? json({ rev: row.rev, data: JSON.parse(row.data) }, 409) : json({ error: 'not found' }, 404);
}
