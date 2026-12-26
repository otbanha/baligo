// 行程規劃 V3「加入附近景點」的手動景點（Atlas 後台 → 附近景點）
// 存在 RATE_LIMIT KV 的 "config:trip-planner-v3-spots"
// GET  /api/trip-planner-spots → { spots: [...], hidden: [...], overrides: { 內建景點id: {...修改後的欄位} } }
// POST /api/trip-planner-spots → 整份覆蓋（需要 X-Admin-Token）

const KV_KEY = 'config:trip-planner-v3-spots';
const EMPTY = { spots: [], hidden: [], overrides: {} };

const ZONES = new Set(['airport', 'kuta', 'denpasar', 'seminyak', 'canggu', 'tanah-lot', 'jimbaran', 'gwk', 'uluwatu', 'nusa-dua', 'benoa', 'sanur', 'ubud', 'ubud-west', 'ubud-south', 'tegallalang', 'tampaksiring', 'gianyar-coast', 'bangli', 'kintamani', 'bedugul', 'karangasem', 'north']);
const REGIONS = new Set(['kuta', 'seminyak', 'canggu', 'jimbaran', 'uluwatu', 'nusa-dua', 'sanur', 'ubud', 'east-bali', 'nusa-penida', 'lembongan', 'komodo']);
const TIMES = new Set(['sunrise', 'morning', 'afternoon', 'sunset', 'evening']);
const AUDIENCE = new Set(['solo', 'couple', 'family', 'friends', 'elderly', 'group']);
// 手動車程：離各區地標幾分鐘（庫塔 Beachwalk、水明漾 Seminyak Square、長谷 Love Anchor、烏布皇宮、東部 Tirta Gangga、北部 Lovina、金巴蘭 GWK、烏魯瓦圖、努沙杜瓦 Bali Collection、沙努爾 Icon Bali Mall）
const LANDMARKS = new Set(['kuta', 'seminyak', 'canggu', 'ubud', 'karangasem', 'north', 'gwk', 'uluwatu', 'nusa-dua', 'sanur']);
function cleanDrive(d) {
  const out = {};
  if (!d || typeof d !== 'object') return out;
  for (const [k, v] of Object.entries(d)) {
    const m = Math.round(Number(v));
    if (LANDMARKS.has(k) && Number.isFinite(m) && m >= 1 && m <= 400) out[k] = m;
  }
  return out;
}

// 營業時間（選填）："HH:MM"，開門、關門都要填；關門早於開門＝營業到隔天
const HM = /^([01]?\d|2[0-3]):[0-5]\d$/;
/** 公休日：0＝星期日 … 6＝星期六 */
function cleanDays(v) {
  return Array.isArray(v) ? [...new Set(v.map(Number).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort() : [];
}

function cleanHours(o, name) {
  const open = str(o.openTime, 5);
  const close = str(o.closeTime, 5);
  if (!open && !close) return { openTime: '', closeTime: '' };
  if (!HM.test(open) || !HM.test(close)) throw new Error(`${name}：營業時間請填 HH:MM，開門和關門都要填`);
  if (open === close) throw new Error(`${name}：開門和關門時間不能一樣（24 小時營業請留空）`);
  return { openTime: open, closeTime: close };
}

// 實際座標（選填，只收峇里島附近的範圍；排行程用來修正車程）
function cleanCoords(o, name) {
  if (o.lat === undefined && o.lng === undefined) return {};
  if (o.lat === '' || o.lat === null) return {};
  const lat = Number(o.lat), lng = Number(o.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -9.5 || lat > -7.8 || lng < 114.3 || lng > 120.5) throw new Error(`${name}：座標不在峇里島附近，請重新貼上`);
  return { lat: Math.round(lat * 1e6) / 1e6, lng: Math.round(lng * 1e6) / 1e6 };
}

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
// 英文名稱、備註（選填；英文、印尼文頁面用，沒填就用程式內建翻譯）
function cleanEn(o) {
  const nameEn = str(o.nameEn, 100);
  const notesEn = str(o.notesEn, 300);
  return { ...(nameEn ? { nameEn } : {}), ...(notesEn ? { notesEn } : {}) };
}

function clean(body) {
  if (!body || typeof body !== 'object' || !Array.isArray(body.spots)) throw new Error('spots 必須是陣列');
  const spots = body.spots.slice(0, 300).map((s, i) => {
    const name = str(s.name, 60);
    if (!name) throw new Error(`第 ${i + 1} 筆沒有名稱`);
    if (!ZONES.has(s.zone)) throw new Error(`${name}：位置不正確`);
    if (!REGIONS.has(s.region)) throw new Error(`${name}：區域不正確`);
    const hours = Number(s.durationHours);
    const blogUrl = str(s.blogUrl, 300);
    if (blogUrl && !/^(\/|https:\/\/)/.test(blogUrl)) throw new Error(`${name}：網址請以 / 或 https:// 開頭`);
    const audience = Array.isArray(s.audience) ? s.audience.filter((a) => AUDIENCE.has(a)) : [];
    return {
      id: /^x_[a-z0-9]{4,20}$/.test(s.id) ? s.id : `x_${Date.now().toString(36)}${i}`,
      name,
      region: s.region,
      zone: s.zone,
      durationHours: Number.isFinite(hours) ? Math.min(8, Math.max(0.25, hours)) : 1.5,
      allowedTimes: Array.isArray(s.allowedTimes) ? s.allowedTimes.filter((t) => TIMES.has(t)) : [],
      audience: audience.length ? audience : [...AUDIENCE],
      blogUrl,
      notes: str(s.notes, 200),
      ...cleanEn(s),
      drive: cleanDrive(s.drive),
      ...cleanCoords(s, name),
      ...cleanHours(s, name),
      closedDays: cleanDays(s.closedDays),
      rainy: s.rainy === true,
      meal: s.meal === true,
      featured: s.featured === true,
      dayTour: s.dayTour === true,
      enabled: s.enabled !== false,
    };
  });
  // 內建景點的修改：整筆覆蓋（名稱、區域、位置、停留、時段、適合誰、攻略、備註）
  const overrides = {};
  const src = body.overrides && typeof body.overrides === 'object' ? body.overrides : {};
  for (const [id, o] of Object.entries(src).slice(0, 300)) {
    if (!/^[a-z0-9_]{1,40}$/.test(id) || !o || typeof o !== 'object') continue;
    const name = str(o.name, 60);
    if (!name) throw new Error(`內建景點 ${id} 沒有名稱`);
    if (o.zone && !ZONES.has(o.zone)) throw new Error(`${name}：位置不正確`);
    if (!REGIONS.has(o.region)) throw new Error(`${name}：區域不正確`);
    const hours = Number(o.durationHours);
    const blogUrl = str(o.blogUrl, 300);
    if (blogUrl && !/^(\/|https:\/\/)/.test(blogUrl)) throw new Error(`${name}：網址請以 / 或 https:// 開頭`);
    const audience = Array.isArray(o.audience) ? o.audience.filter((a) => AUDIENCE.has(a)) : [];
    overrides[id] = {
      name,
      region: o.region,
      zone: o.zone || '',
      durationHours: Number.isFinite(hours) ? Math.min(12, Math.max(0.25, hours)) : 1.5,
      allowedTimes: Array.isArray(o.allowedTimes) ? o.allowedTimes.filter((x) => TIMES.has(x)) : [],
      audience: audience.length ? audience : [...AUDIENCE],
      blogUrl,
      notes: str(o.notes, 200),
      ...cleanEn(o),
      drive: o.zone ? cleanDrive(o.drive) : {},
      ...cleanCoords(o, name),
      ...cleanHours(o, name),
      closedDays: cleanDays(o.closedDays),
      rainy: o.rainy === true,
      ...(typeof o.meal === 'boolean' ? { meal: o.meal } : {}),
      ...(typeof o.featured === 'boolean' ? { featured: o.featured } : {}),
      ...(typeof o.dayTour === 'boolean' ? { dayTour: o.dayTour } : {}),
    };
  }
  const hidden = Array.isArray(body.hidden) ? body.hidden.filter((h) => typeof h === 'string' && /^[a-z0-9_]{1,40}$/.test(h)).slice(0, 300) : [];
  return { spots, hidden, overrides };
}

// 後台貼 Google 地圖短網址（maps.app.goo.gl）時，幫忙跟著轉址拿到完整網址，好從裡面讀座標
const MAP_HOSTS = /^(maps\.app\.goo\.gl|goo\.gl|g\.co|maps\.google\.[a-z.]+|www\.google\.[a-z.]+|google\.[a-z.]+)$/;
async function resolveMapLink(raw) {
  let url;
  try { url = new URL(raw); } catch { return null; }
  for (let i = 0; i < 6; i++) {
    if (url.protocol !== 'https:' || !MAP_HOSTS.test(url.hostname)) return null;
    if (/@-?\d|!3d-?\d|[?&](q|ll|query|center)=-?\d/.test(url.href)) return url.href;
    const res = await fetch(url.href, { redirect: 'manual', headers: { 'User-Agent': 'Mozilla/5.0' } });
    const loc = res.headers.get('Location');
    if (!loc) {
      // 有些短網址回 200 的頁面，座標在內容裡
      const html = res.ok ? (await res.text()).slice(0, 200000) : '';
      const m = html.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || html.match(/center=(-?\d+\.\d+)%2C(-?\d+\.\d+)/);
      return m ? `https://www.google.com/maps/@${m[1]},${m[2]},17z` : url.href;
    }
    url = new URL(loc, url);
  }
  return url.href;
}

export async function onRequestGet({ request, env }) {
  const resolve = new URL(request.url).searchParams.get('resolve');
  if (resolve) return Response.json({ url: (await resolveMapLink(resolve)) || '' });
  if (!env.RATE_LIMIT) return Response.json(EMPTY);
  const raw = await env.RATE_LIMIT.get(KV_KEY);
  return Response.json(raw ? JSON.parse(raw) : EMPTY, { headers: { 'Cache-Control': 'public, max-age=60' } });
}

export async function onRequestPost({ request, env }) {
  const token = request.headers.get('X-Admin-Token') || '';
  if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  if (!env.RATE_LIMIT) return Response.json({ error: 'KV not configured' }, { status: 500 });
  let data;
  try {
    data = clean(await request.json());
  } catch (e) {
    return Response.json({ error: e.message || 'Invalid body' }, { status: 400 });
  }
  await env.RATE_LIMIT.put(KV_KEY, JSON.stringify(data));
  return Response.json({ ok: true, count: data.spots.length, edited: Object.keys(data.overrides).length });
}
