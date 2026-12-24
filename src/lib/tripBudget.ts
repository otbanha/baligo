/**
 * 旅遊記帳：資料格式與計算（沒有畫面、沒有網路，方便單獨測試）
 * 畫面在 src/components/TripBudget.astro；規格：docs/trip-budget-spec.md
 *
 * 金額一律保留「付款時的原幣」，換算只在顯示時做；每筆付款記下當時的匯率 r，
 * 之後匯率變了，已經付掉的錢不會跟著變。r 與 rate 的單位都是「1 單位自己的貨幣 = 幾印尼盾」。
 */

export type Cur = 'IDR' | 'TWD' | 'CNY' | 'HKD' | 'SGD' | 'MYR' | 'JPY' | 'AUD' | 'USD';
export type Cat = 'stay' | 'fun' | 'food' | 'move' | 'shop' | 'prep' | 'other';
/** pre = 事先已付款；spot = 當場付款 */
export type When = 'pre' | 'spot';

import { L, lazyFields, lazyRecord } from '../i18n/tp3';

export const CURRENCY: Record<Cur, { name: string; sym: string; dp: number }> = {
  TWD: { name: '新台幣', sym: 'NT$', dp: 0 },
  CNY: { name: '人民幣', sym: '¥', dp: 2 },
  HKD: { name: '港幣', sym: 'HK$', dp: 2 },
  SGD: { name: '新加坡幣', sym: 'S$', dp: 2 },
  MYR: { name: '馬來西亞令吉', sym: 'RM', dp: 2 },
  JPY: { name: '日圓', sym: '¥', dp: 0 },
  AUD: { name: '澳幣', sym: 'A$', dp: 2 },
  USD: { name: '美元', sym: 'US$', dp: 2 },
  IDR: { name: '印尼盾', sym: 'Rp', dp: 0 },
};
// 貨幣名稱依頁面語言顯示
for (const c of Object.values(CURRENCY)) lazyFields(c, ['name']);
/** 開始時可以選的「自己的貨幣」（印尼盾另外一個選項） */
export const HOME_CURRENCIES = (Object.keys(CURRENCY) as Cur[]).filter((c) => c !== 'IDR');

export const CATEGORY: Record<Cat, string> = lazyRecord({
  stay: '住宿', fun: '門票活動', food: '餐飲', move: '交通', shop: '購物', prep: '行前準備', other: '其他',
});

export interface Pay {
  id: string; amt: number; cur: Cur; when: When; by: string; date: string;
  /** 付款當時的匯率 */
  r: number; upd: number; del?: boolean;
}
export interface Item {
  id: string;
  /** 0 = 出發前；1 起 = 第幾天 */
  day: number;
  cat: Cat; title: string; url?: string; sort: number;
  /** 打算什麼時候付 */
  plan: When;
  est: number | null; estCur: Cur;
  /** 付清了：實付比預估少，也不再算「還要付」 */
  done: boolean;
  pays: Pay[];
  /** plan = 行程帶入；own = 自己加的 */
  src: 'plan' | 'own';
  /** 行程改了、已經不在行程裡，但有記過帳所以留著 */
  gone?: boolean;
  upd: number; del?: boolean;
}
export interface Book {
  v: 1; id: string; name: string; home: Cur;
  rate: number; rateDate: string;
  start?: string;
  days: string[];
  items: Item[];
  /** 帳本設定（名稱、匯率、天數…）最後修改時間 */
  upd: number;
}

export interface PlanItem { id: string; day: number; cat: Cat; title: string; url?: string; plan: When }
export interface Plan { v: 1; start?: string; days: string[]; items: PlanItem[] }

// ── 行程 → 記帳項目 ────────────────────────────────────────────────

interface DayLike {
  type: string; hotelRegion?: string; accommodation?: { url: string };
  items: { kind: string; title: string; key?: string; spotId?: string; blogUrl?: string }[];
}
export function itineraryToPlan(
  days: DayLike[],
  opt: { start?: string; dayTitle: (i: number) => string; regionLabel: (r: string) => string; catOf: (spotId: string) => Cat; stayUrl: (r: string) => string | undefined; itemTitle?: (x: DayLike['items'][number]) => string },
): Plan {
  const items: PlanItem[] = [];
  const seen = new Map<string, number>();
  const add = (it: PlanItem) => {
    const n = (seen.get(it.id) ?? 0) + 1;
    seen.set(it.id, n);
    items.push(n > 1 ? { ...it, id: `${it.id}#${n}` } : it);
  };
  days.forEach((d, i) => {
    const day = i + 1;
    // 連續住同一區算一筆，記在入住那天
    if (d.hotelRegion && d.hotelRegion !== days[i - 1]?.hotelRegion) {
      let nights = 1;
      while (days[i + nights]?.hotelRegion === d.hotelRegion) nights++;
      add({ id: `h:${d.hotelRegion}`, day, cat: 'stay', title: L('{hotelRegion}住宿 {nights} 晚', { hotelRegion: opt.regionLabel(d.hotelRegion), nights }), url: d.accommodation?.url ?? opt.stayUrl(d.hotelRegion), plan: 'pre' });
    }
    // 車程不逐段記，每天固定一筆：包車本來就以天計價（行程編輯過後 items 不一定還有車程段，不能拿它判斷）
    add({ id: `d:${day}`, day, cat: 'move', title: L('交通（包車、叫車）'), plan: 'spot' });
    if (d.items.some((x) => x.kind === 'boat')) add({ id: `b:${day}`, day, cat: 'move', title: L('船票'), plan: 'pre' });
    for (const x of d.items) {
      if (x.kind === 'spot') {
        const cat = x.spotId ? opt.catOf(x.spotId) : 'fun';
        add({ id: `s:${x.spotId ?? x.title}`, day, cat, title: opt.itemTitle?.(x) ?? x.title, url: x.blogUrl, plan: 'spot' });
      } else if (x.kind === 'meal') add({ id: `m:${day}:${x.key === 'dinner' ? '晚餐' : x.key === 'lunch' ? '午餐' : x.title}`, day, cat: 'food', title: x.title, plan: 'spot' }); // id 不分語言
    }
  });
  return { v: 1, start: opt.start, days: days.map((_, i) => opt.dayTitle(i)), items };
}

// ── 建立與更新 ──────────────────────────────────────────────────────

export const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(9)), (b) => (b % 36).toString(36)).join('') + Date.now().toString(36);

const blank = (p: PlanItem, sort: number, home: Cur, now: number): Item => ({
  id: p.id, day: p.day, cat: p.cat, title: p.title, url: p.url, sort, plan: p.plan,
  est: null, estCur: p.plan === 'pre' ? home : 'IDR', done: false, pays: [], src: 'plan', upd: now,
});

export function newBook(o: { home: Cur; rate: number; rateDate: string; name?: string; start?: string; dayCount?: number; plan?: Plan | null }, now = Date.now()): Book {
  const prep: [string, string][] = o.home === 'IDR'
    ? [['x:flight', L('機票、船票')]]
    : [['x:flight', L('機票')], ['x:visa', L('簽證、觀光稅')], ['x:sim', L('網卡')], ['x:insure', L('旅遊保險')]];
  const items = prep.map(([id, title], i) => ({ ...blank({ id, day: 0, cat: 'prep', title, plan: 'pre' }, i, o.home, now) }));
  const book: Book = {
    v: 1, id: uid(), name: o.name || L('峇里島旅行'), home: o.home, rate: o.home === 'IDR' ? 1 : o.rate, rateDate: o.rateDate,
    start: o.start || undefined, days: Array.from({ length: o.dayCount ?? 5 }, () => ''), items, upd: now,
  };
  return o.plan ? applyPlan(book, o.plan, now) : book;
}

export const hasData = (i: Item) => i.est !== null || i.pays.some((p) => !p.del);

/** 帶入（或更新）行程。付過錢的項目一定留著：不在新行程裡就標成 gone，不會刪掉 */
export function applyPlan(book: Book, plan: Plan, now = Date.now()): Book {
  const byId = new Map(plan.items.map((p, k) => [p.id, { p, sort: 100 + k }]));
  const items = book.items.map((it) => {
    if (it.src !== 'plan' || it.id.startsWith('x:')) return it;
    const hit = byId.get(it.id);
    if (!hit) {
      if (it.del || it.gone) return it;
      // 付過錢的才留下；只填了預估的不去了，就不該再算進「還要付」
      return livePays(it).length ? { ...it, gone: true, upd: now } : { ...it, del: true, upd: now };
    }
    byId.delete(it.id);
    const { p, sort } = hit;
    const next: Item = { ...it, day: p.day, cat: p.cat, title: p.title, url: p.url, sort, gone: false, del: false };
    const same = it.day === next.day && it.cat === next.cat && it.title === next.title && it.url === next.url && it.sort === sort && !it.gone && !it.del;
    return same ? it : { ...next, upd: now };
  });
  for (const { p, sort } of byId.values()) items.push(blank(p, sort, book.home, now));
  return { ...book, start: plan.start ?? book.start, days: plan.days, items, upd: now };
}

// ── 換算與加總 ──────────────────────────────────────────────────────

export const toHome = (amt: number, cur: Cur, home: Cur, r: number) => (cur === home ? amt : cur === 'IDR' ? amt / r : amt);
export const toIdr = (amt: number, cur: Cur, r: number) => (cur === 'IDR' ? amt : amt * r);

export const livePays = (i: Item) => i.pays.filter((p) => !p.del);
export const paidHome = (b: Book, i: Item) => livePays(i).reduce((s, p) => s + toHome(p.amt, p.cur, b.home, p.r), 0);
/** 這個項目預估還要付多少（自己的貨幣） */
export function restHome(b: Book, i: Item): number {
  if (i.done || i.gone || i.est === null) return 0;
  return Math.max(0, toHome(i.est, i.estCur, b.home, b.rate) - paidHome(b, i));
}

export interface Totals { pre: number; spot: number; paid: number; restPre: number; restSpot: number; restSpotIdr: number; all: number; paidIdr: number }
export function totals(b: Book, filter: (i: Item) => boolean = () => true): Totals {
  const t: Totals = { pre: 0, spot: 0, paid: 0, restPre: 0, restSpot: 0, restSpotIdr: 0, all: 0, paidIdr: 0 };
  for (const i of b.items) {
    if (i.del || !filter(i)) continue;
    for (const p of livePays(i)) { t[p.when] += toHome(p.amt, p.cur, b.home, p.r); t.paidIdr += toIdr(p.amt, p.cur, p.r); }
    const rest = restHome(b, i);
    if (i.plan === 'pre') t.restPre += rest;
    else { t.restSpot += rest; t.restSpotIdr += toIdr(rest, b.home, b.rate); }
  }
  t.paid = t.pre + t.spot;
  t.all = t.paid + t.restPre + t.restSpot;
  return t;
}

export function fmt(amt: number, cur: Cur): string {
  const { sym, dp } = CURRENCY[cur];
  const n = Math.abs(amt) < 0.005 ? 0 : amt;
  const frac = dp && Math.round(n * 100) % 100 !== 0 ? dp : 0;
  return `${sym}${cur === 'IDR' ? ' ' : ''}${n.toLocaleString('en-US', { minimumFractionDigits: frac, maximumFractionDigits: frac })}`;
}

/**
 * 使用者打的金額 → 數字；看不懂回傳 null。
 * 印尼盾接受 350k、350rb、1.5jt、350.000、350,000（點和逗號都當千分位）。
 */
export function parseAmount(raw: string, cur: Cur): number | null {
  let s = raw.normalize('NFKC').trim().toLowerCase().replace(/\s/g, '').replace(/^(rp\.?|idr|nt\$|hk\$|s\$|a\$|us\$|rm|\$|¥)/, '');
  if (!s) return null;
  let n: number;
  if (cur === 'IDR') {
    const m = s.match(/^(\d+(?:[.,]\d+)?)(k|rb|ribu|jt|juta|m)$/);
    if (m) n = parseFloat(m[1].replace(',', '.')) * (/^(k|rb|ribu)$/.test(m[2]) ? 1e3 : 1e6);
    else {
      s = s.replace(/[.,]\d{1,2}$/, '');
      if (!/^\d+$|^\d{1,3}([.,]\d{3})+$/.test(s)) return null;
      n = Number(s.replace(/[.,]/g, ''));
    }
    n = Math.round(n);
  } else {
    if (!/^(\d+|\d{1,3}(,\d{3})+)(\.\d+)?$/.test(s)) return null;
    n = Math.round(Number(s.replace(/,/g, '')) * 100) / 100;
  }
  return Number.isFinite(n) && n > 0 && n < 1e12 ? n : null;
}

// ── 兩台裝置合併 ────────────────────────────────────────────────────

/** 同一個項目以較晚修改的為準；付款一筆一筆合併，所以兩人同時各記一筆都會留下 */
export function mergeBooks(a: Book, b: Book): Book {
  const items = new Map<string, Item>();
  for (const it of a.items) items.set(it.id, it);
  for (const y of b.items) {
    const x = items.get(y.id);
    if (!x) { items.set(y.id, y); continue; }
    const win = y.upd > x.upd ? y : x;
    const pays = new Map<string, Pay>();
    for (const p of [...x.pays, ...y.pays]) { const q = pays.get(p.id); if (!q || p.upd > q.upd) pays.set(p.id, p); }
    const merged: Item = { ...win, pays: [...pays.values()].sort((m, n) => m.date.localeCompare(n.date) || m.upd - n.upd) };
    // 一邊刪掉、另一邊同時記了新的付款：留著，不能吃掉帳
    if (merged.del && merged.pays.some((p) => !p.del && p.upd > merged.upd)) merged.del = false;
    items.set(y.id, merged);
  }
  const top = b.upd > a.upd ? b : a;
  return { ...top, items: [...items.values()] };
}

// ── 讀進來的資料一律檢查（瀏覽器、雲端、別人給的代碼） ─────────────────

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');
const num = (v: unknown, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const isCur = (v: unknown): v is Cur => typeof v === 'string' && Object.hasOwn(CURRENCY, v);
const isDate = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
/** 只留本站連結 */
const safeUrl = (v: unknown) => (typeof v === 'string' && /^(\/(?![/\\])|https:\/\/gobaligo\.id\/)/.test(v) ? v.slice(0, 500) : undefined);

export function cleanBook(x: any): Book | null {
  if (!x || x.v !== 1 || !isCur(x.home) || !Array.isArray(x.items) || !Array.isArray(x.days)) return null;
  const home = x.home;
  const rate = home === 'IDR' ? 1 : num(x.rate);
  if (!(rate > 0)) return null;
  const okCur = (c: unknown): Cur => (c === home ? home : 'IDR');
  return {
    v: 1, id: str(x.id, 40) || uid(), name: str(x.name, 60) || L('峇里島旅行'), home, rate, rateDate: str(x.rateDate, 20),
    start: isDate(x.start) ? x.start : undefined, days: x.days.slice(0, 60).map((d: unknown) => str(d, 80)), upd: num(x.upd),
    items: x.items.slice(0, 1000).filter((i: any) => i && typeof i.id === 'string').map((i: any): Item => ({
      id: str(i.id, 80), day: Math.max(0, Math.floor(num(i.day))), cat: Object.hasOwn(CATEGORY, i.cat) ? i.cat : 'other', title: str(i.title, 80) || L('未命名'),
      url: safeUrl(i.url), sort: num(i.sort), plan: i.plan === 'pre' ? 'pre' : 'spot', est: typeof i.est === 'number' && i.est > 0 ? i.est : null, estCur: okCur(i.estCur),
      done: !!i.done, src: i.src === 'plan' ? 'plan' : 'own', gone: !!i.gone, del: !!i.del, upd: num(i.upd),
      pays: (Array.isArray(i.pays) ? i.pays : []).slice(0, 200).filter((p: any) => p && typeof p.id === 'string' && num(p.amt) > 0).map((p: any): Pay => ({
        id: str(p.id, 40), amt: num(p.amt), cur: okCur(p.cur), when: p.when === 'pre' ? 'pre' : 'spot', by: str(p.by, 20), date: isDate(p.date) ? p.date : '', r: num(p.r) > 0 ? num(p.r) : rate, upd: num(p.upd), del: !!p.del,
      })),
    })),
  };
}
export function cleanPlan(x: any): Plan | null {
  if (!x || x.v !== 1 || !Array.isArray(x.days) || !x.days.length || !Array.isArray(x.items)) return null;
  return {
    v: 1, start: isDate(x.start) ? x.start : undefined, days: x.days.slice(0, 60).map((d: unknown) => str(d, 80)),
    items: x.items.slice(0, 600).filter((i: any) => i && typeof i.id === 'string').map((i: any): PlanItem => ({
      id: str(i.id, 80), day: Math.max(1, Math.floor(num(i.day, 1))), cat: Object.hasOwn(CATEGORY, i.cat) ? i.cat : 'other', title: str(i.title, 80), url: safeUrl(i.url), plan: i.plan === 'pre' ? 'pre' : 'spot',
    })),
  };
}

// ── 日期與匯出 ──────────────────────────────────────────────────────

export const localDate = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function dayDate(b: Book, n: number): string | null {
  if (!b.start || n < 1) return null;
  const [y, m, d] = b.start.split('-').map(Number);
  return localDate(new Date(y, m - 1, d + n - 1));
}
/** 今天是第幾天；不在旅行期間回傳 null */
export function todayN(b: Book, today = localDate()): number | null {
  for (let n = 1; n <= b.days.length; n++) if (dayDate(b, n) === today) return n;
  return null;
}

export function toCsv(b: Book): string {
  // 開頭是 = + - @ 的文字，Excel 會當公式執行，前面補一個單引號
  const cell = (v: string | number) => {
    let s = String(v);
    if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const round = (n: number, c: Cur) => (CURRENCY[c].dp ? Math.round(n * 100) / 100 : Math.round(n));
  const two = b.home !== 'IDR';
  const rows: (string | number)[][] = [[L('日程'), L('類別'), L('項目'), L('狀態'), L('付款方式'), L('付款日期'), L('誰付的'), L('金額'), L('幣別'), ...(two ? [L('折合{name}', { name: CURRENCY[b.home].name }), L('匯率')] : [])]];
  const dayName = (i: Item) => (i.gone || i.day > b.days.length ? L('已不在行程裡') : i.day === 0 ? L('出發前') : `D${i.day}`);
  const list = b.items.filter((i) => !i.del).sort((x, y) => x.day - y.day || x.sort - y.sort);
  for (const i of list) {
    for (const p of livePays(i)) {
      rows.push([dayName(i), CATEGORY[i.cat], i.title, L('已付'), p.when === 'pre' ? L('事先已付') : L('當場付'), p.date, p.by, p.amt, p.cur, ...(two ? [round(toHome(p.amt, p.cur, b.home, p.r), b.home), round(p.r * 100, 'IDR') / 100] : [])]);
    }
    const rest = restHome(b, i);
    if (rest > 0) {
      const amt = i.estCur === 'IDR' ? toIdr(rest, b.home, b.rate) : rest;
      rows.push([dayName(i), CATEGORY[i.cat], i.title, L('預估未付'), i.plan === 'pre' ? L('事先付') : L('當場付'), '', '', round(amt, i.estCur), i.estCur, ...(two ? [round(rest, b.home), round(b.rate * 100, 'IDR') / 100] : [])]);
    }
  }
  return '\uFEFF' + rows.map((r) => r.map(cell).join(',')).join('\r\n');
}
