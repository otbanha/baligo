import { readFileSync, existsSync } from 'node:fs';
import { hotelAnchor } from './articleAnchors';

// ── 住宿推薦：頁內「編輯精選飯店」表 ────────────────────────────────────
// 這個分類頁原本只有文章標題清單，頁面本身幾乎沒有任何「飯店實體」；但
// 「峇里島住宿推薦」的搜尋結果第一頁清一色是逐間點名飯店的清單文。這裡把站上
// 已有的兩份資料接起來補上實體，不新增任何外部請求：
//   1. src/data/hotel-cache.json（scripts/fetch-hotel-data.mjs 從 Agoda 抓的快照）
//   2. 各住宿文內文的 Agoda 連結 hid → 對應回我們自己的評測文
// 區域用座標取最近的區域中心點判定（比對標題關鍵字會把 Potato Head 之類
// 跨篇提及的飯店分到錯的區）；超過 MAX_AREA_DEG 就整筆略過——快取裡混有
// 離島（佩尼達、藍夢島）甚至芭達雅的飯店，硬分進八大區會是錯的。
export type HotelPick = {
  hid: string; name: string; stars: number | null; rating: number; reviews: number;
  rate: number; slug: string; title: string; anchor: string | null;
};
export type HotelPicks = { areas: { key: string; area: string; emoji: string; name: string; rows: HotelPick[] }[]; snapshot: string };

const HOTEL_AREAS = [
  { key: 'seminyak', area: 'Seminyak', emoji: '🏖️', name: '水明漾 Seminyak', lat: -8.6900, lng: 115.1600 },
  { key: 'canggu',   area: 'Canggu', emoji: '🏄', name: '長谷 Canggu',      lat: -8.6478, lng: 115.1385 },
  { key: 'ubud',     area: 'Ubud', emoji: '🌴', name: '烏布 Ubud',        lat: -8.5069, lng: 115.2625 },
  { key: 'uluwatu',  area: 'Uluwatu', emoji: '🌅', name: '烏魯瓦圖 Uluwatu', lat: -8.8290, lng: 115.0880 },
  { key: 'jimbaran', area: 'Jimbaran', emoji: '🐟', name: '金巴蘭 Jimbaran',  lat: -8.7830, lng: 115.1650 },
  { key: 'nusadua',  area: 'Nusa Dua', emoji: '🏨', name: '努沙杜瓦 Nusa Dua', lat: -8.8000, lng: 115.2280 },
  { key: 'sanur',    area: 'Sanur', emoji: '🌊', name: '沙努爾 Sanur',     lat: -8.6900, lng: 115.2620 },
  { key: 'kuta',     area: 'Kuta', emoji: '🛍️', name: '庫塔 Kuta',        lat: -8.7200, lng: 115.1720 },
];
const MAX_AREA_DEG = 0.06;   // 約 6.6 公里；再遠就不算屬於該區
const MIN_REVIEWS  = 200;    // 評論數太少的評分不具代表性
const PER_AREA     = 5;

const HOTEL_CACHE_FILE = './src/data/hotel-cache.json';

type PostLike = { id: string; body?: string; data: { slug?: string; title: string } };

// 住宿文介紹過的飯店總數（各篇 Agoda hid 去重），標題用；無條件捨去到百位，例：396 → "300+"。
// shortcut: 只數 Agoda 連結（Trip/Booking 才有的飯店沒算到），所以是保守下限。
export function hotelsCoveredLabel(allPosts: { body?: string }[]): string {
  const ids = new Set<string>();
  for (const p of allPosts) for (const m of (p.body ?? '').matchAll(/agoda\.com[^)'"\s]*[?&]hid=(\d+)/g)) ids.add(m[1]);
  return ids.size >= 100 ? `${Math.floor(ids.size / 100) * 100}+` : String(ids.size);
}

export function buildHotelPicks(allPosts: PostLike[]): HotelPicks {
  if (!existsSync(HOTEL_CACHE_FILE)) return { areas: [], snapshot: '' };
  let hotels: Record<string, any> = {};
  let updatedAt: Record<string, number> = {};
  try {
    const raw = JSON.parse(readFileSync(HOTEL_CACHE_FILE, 'utf-8'));
    hotels = raw.hotels ?? {};
    updatedAt = raw.updatedAt ?? {};
  } catch {
    return { areas: [], snapshot: '' };
  }

  // hid → 最適合連過去的住宿文：優先「只介紹這一間」的單篇評測；
  // 只有集合式文章（一篇介紹多間）提到時，連到該飯店所在的段落，而不是文章開頭
  const hidPost = new Map<string, { slug: string; title: string; anchor: string | null }>();
  const hidRe = /agoda\.com[^)'"\s]*[?&]hid=(\d+)/g;
  const idsOf = (body: string) => [...new Set([...body.matchAll(hidRe)].map(m => m[1]))];
  for (const pass of ['single', 'multi'] as const) {
    for (const p of allPosts) {
      const ids = idsOf(p.body ?? '');
      if ((pass === 'single') !== (ids.length === 1)) continue;
      for (const id of ids) {
        if (hidPost.has(id)) continue;
        hidPost.set(id, {
          slug: p.data.slug || p.id, title: p.data.title,
          anchor: ids.length > 1 ? hotelAnchor(p.body ?? '', id) : null,
        });
      }
    }
  }

  const byArea = new Map<string, HotelPick[]>();
  for (const [hid, post] of hidPost) {
    const h = hotels[hid];
    if (!h || h.latitude == null || h.longitude == null) continue;
    if (h.rating == null || h.lowestRate == null) continue;
    if ((h.reviews ?? 0) < MIN_REVIEWS) continue;

    let best = ''; let bestDist = Infinity;
    for (const a of HOTEL_AREAS) {
      const d = Math.hypot(h.latitude - a.lat, h.longitude - a.lng);
      if (d < bestDist) { bestDist = d; best = a.key; }
    }
    if (bestDist > MAX_AREA_DEG) continue;

    const list = byArea.get(best) ?? [];
    list.push({
      hid, name: h.name, stars: h.stars ?? null, rating: h.rating, reviews: h.reviews,
      rate: Math.round(h.lowestRate), slug: post.slug, title: post.title, anchor: post.anchor,
    });
    byArea.set(best, list);
  }

  const areas = HOTEL_AREAS.map(a => ({
    key: a.key,
    area: a.area,
    emoji: a.emoji,
    name: a.name,
    rows: (byArea.get(a.key) ?? [])
      .sort((x, y) => y.rating - x.rating || y.reviews - x.reviews)
      .slice(0, PER_AREA),
  })).filter(a => a.rows.length > 0);

  const stamps = Object.values(updatedAt).filter(v => typeof v === 'number');
  const snapshot = stamps.length
    ? new Date(Math.max(...stamps)).toISOString().slice(0, 7).replace('-', '/')
    : '';
  return { areas, snapshot };
}


/** Agoda 夥伴連結（自家 site cid=1961347，見記憶 project_agoda_attribution_split） */
export const agodaUrl = (hid: string) => `https://www.agoda.com/partners/partnersearch.aspx?pcs=1&cid=1961347&hid=${hid}`;
