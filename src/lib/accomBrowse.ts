/**
 * 住宿推薦分類頁：依「預算」與「區域」自動分組。
 *
 * 資料全部來自 hotel-cache.json（和文章頁的飯店速覽、JSON-LD 同一份），
 * 價格只採用 offerValidUntil() 認可的新鮮價格，過期或遠日期價格不參與預算分組。
 * 各語言共用，只有文字本地化。
 */
import {
  hotelIdsFromBody, hotelsFor, offerValidUntil, baliAreaFor, type HotelEntry,
} from './hotelFacts';

export type BrowseLang = 'zh-tw' | 'zh-hk' | 'zh-cn' | 'en' | 'id';

export type BrowseItem = {
  slug: string;
  title: string;
  hotels: number;
  area: string | null;        // 主要區域（英文名）；跨區域為 null
  priceMid: number | null;    // 新鮮價格的中位數（USD）
  priceMin: number | null;
  priceMax: number | null;
  rating: number | null;      // 平均住客評分
};

export const BUDGET_BANDS = [
  { key: 'b1', max: 60 },
  { key: 'b2', max: 150 },
  { key: 'b3', max: 300 },
  { key: 'b4', max: Infinity },
] as const;
export type BandKey = typeof BUDGET_BANDS[number]['key'];

const median = (a: number[]) => {
  const s = [...a].sort((x, y) => x - y);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

export function bandOf(price: number): BandKey {
  return BUDGET_BANDS.find(b => price < b.max)!.key;
}

/** One post → summary, or null when none of its Agoda hotels is in the cache. */
export function summarize(slug: string, title: string, body: string): BrowseItem | null {
  const hotels: HotelEntry[] = hotelsFor(hotelIdsFromBody(body));
  if (hotels.length === 0) return null;

  const areaCount = new Map<string, number>();
  for (const h of hotels) {
    const a = baliAreaFor(h.latitude, h.longitude);
    if (a) areaCount.set(a, (areaCount.get(a) ?? 0) + 1);
  }
  const located = [...areaCount.values()].reduce((s, n) => s + n, 0);
  const top = [...areaCount.entries()].sort((x, y) => y[1] - x[1])[0];
  // 超過一半的飯店在同一區才算「主要區域」，否則視為跨區域整理文
  const area = top && located > 0 && top[1] / located > 0.5 ? top[0] : null;

  const prices = hotels
    .filter(h => offerValidUntil(h) && (h.currency ?? 'USD') === 'USD')
    .map(h => h.lowestRate as number);
  const ratings = hotels.map(h => h.rating).filter((r): r is number => typeof r === 'number' && r > 0);

  return {
    slug, title, hotels: hotels.length, area,
    priceMid: prices.length ? median(prices) : null,
    priceMin: prices.length ? Math.min(...prices) : null,
    priceMax: prices.length ? Math.max(...prices) : null,
    rating: ratings.length ? ratings.reduce((s, r) => s + r, 0) / ratings.length : null,
  };
}

const AREA_ZH: Record<string, [string, string]> = {
  'Ubud': ['烏布', '乌布'], 'Seminyak': ['水明漾', '水明漾'], 'Canggu': ['長谷', '长谷'],
  'Seseh': ['塞塞', '塞塞'], 'Kuta': ['庫塔', '库塔'], 'Jimbaran': ['金巴蘭', '金巴兰'],
  'Ungasan': ['烏嘎桑', '乌嘎桑'], 'Uluwatu': ['烏魯瓦圖', '乌鲁瓦图'],
  'Nusa Dua': ['努沙杜瓦', '努沙杜瓦'], 'Sanur': ['沙努爾', '沙努尔'],
  'Nusa Penida': ['佩尼達島', '佩尼达岛'], 'Nusa Lembongan': ['藍夢島', '蓝梦岛'],
  'Sidemen': ['錫德曼', '锡德曼'], 'Munduk': ['蒙杜克', '蒙杜克'],
};

export function areaLabel(lang: BrowseLang, a: string): string {
  if (lang === 'zh-tw' || lang === 'zh-hk' || lang === 'zh-cn') {
    const z = AREA_ZH[a];
    if (z) return `${lang === 'zh-cn' ? z[1] : z[0]} ${a}`;
  }
  return a;
}

type Strings = {
  budgetH: string; budgetIntro: string;
  bands: Record<BandKey, string>;
  areaH: string; areaIntro: string; multiArea: string;
  hotels: (n: number) => string; rating: string; usd: (a: number, b?: number) => string;
  note: (d: string) => string;
  itemListName: string;
  navH: string; navArea: string; navBudget: string; articles: (n: number) => string; backToNav: string; allInArea: string; seeAll: (n: number) => string;
};

const usdFmt = (a: number, b?: number) =>
  b != null && Math.round(b) !== Math.round(a) ? `US$${Math.round(a)}–${Math.round(b)}` : `US$${Math.round(a)}`;

export const BROWSE_STR: Record<BrowseLang, Strings> = {
  'zh-tw': {
    budgetH: '💵 依預算找峇里島住宿', budgetIntro: '以每晚房價（美金）分組，只計入近 30 天內查詢過的 Agoda 價格；清單文以收錄飯店的中位數歸類。',
    bands: { b1: '每晚 US$60 以下（平價）', b2: '每晚 US$60–150（中價）', b3: '每晚 US$150–300（高價）', b4: '每晚 US$300 以上（奢華）' },
    areaH: '🗺️ 依區域找峇里島住宿', areaIntro: '每篇文章依收錄飯店所在位置歸類；橫跨多區的整理文放在最後。', multiArea: '跨區域整理',
    hotels: n => `${n} 間`, rating: '評分', usd: usdFmt,
    note: d => `價格來源：Agoda，查詢日 ${d}，每天變動，訂房前請確認。`, itemListName: '峇里島住宿推薦文章（依區域與預算）',
    navH: '🧭 想看某一區的全部住宿推薦？直接點選', navArea: '依區域', navBudget: '依預算', articles: n => `${n} 篇`, backToNav: '↑ 回到區域選單', allInArea: '全部文章 ↓', seeAll: n => `看全部 ${n} 篇 →`,
  },
  'zh-hk': {
    budgetH: '💵 按預算搵峇里島住宿', budgetIntro: '以每晚房價（美金）分組，只計入近 30 日內查詢過嘅 Agoda 價格；清單文以收錄酒店嘅中位數歸類。',
    bands: { b1: '每晚 US$60 以下（平價）', b2: '每晚 US$60–150（中價）', b3: '每晚 US$150–300（高價）', b4: '每晚 US$300 以上（奢華）' },
    areaH: '🗺️ 按區域搵峇里島住宿', areaIntro: '每篇文章按收錄酒店所在位置歸類；橫跨多區嘅整理文放喺最後。', multiArea: '跨區域整理',
    hotels: n => `${n} 間`, rating: '評分', usd: usdFmt,
    note: d => `價格來源：Agoda，查詢日 ${d}，每日變動，訂房前請確認。`, itemListName: '峇里島住宿推薦文章（按區域與預算）',
    navH: '🧭 想睇某一區嘅全部住宿推薦？直接㩒', navArea: '按區域', navBudget: '按預算', articles: n => `${n} 篇`, backToNav: '↑ 返去區域選單', allInArea: '全部文章 ↓', seeAll: n => `睇晒 ${n} 篇 →`,
  },
  'zh-cn': {
    budgetH: '💵 按预算找巴厘岛住宿', budgetIntro: '以每晚房价（美元）分组，只计入近 30 天内查询过的 Agoda 价格；清单文以收录酒店的中位数归类。',
    bands: { b1: '每晚 US$60 以下（平价）', b2: '每晚 US$60–150（中价）', b3: '每晚 US$150–300（高价）', b4: '每晚 US$300 以上（奢华）' },
    areaH: '🗺️ 按区域找巴厘岛住宿', areaIntro: '每篇文章按收录酒店所在位置归类；横跨多区的整理文放在最后。', multiArea: '跨区域整理',
    hotels: n => `${n} 间`, rating: '评分', usd: usdFmt,
    note: d => `价格来源：Agoda，查询日 ${d}，每天变动，订房前请确认。`, itemListName: '巴厘岛住宿推荐文章（按区域与预算）',
    navH: '🧭 想看某一区的全部住宿推荐？直接点选', navArea: '按区域', navBudget: '按预算', articles: n => `${n} 篇`, backToNav: '↑ 回到区域选单', allInArea: '全部文章 ↓', seeAll: n => `看全部 ${n} 篇 →`,
  },
  'en': {
    budgetH: '💵 Bali Accommodation by Budget', budgetIntro: 'Grouped by nightly rate in USD, using only Agoda prices checked within the last 30 days. Roundup articles are placed by the median of the hotels they cover.',
    bands: { b1: 'Under US$60 per night (budget)', b2: 'US$60–150 per night (mid-range)', b3: 'US$150–300 per night (upscale)', b4: 'US$300+ per night (luxury)' },
    areaH: '🗺️ Bali Accommodation by Area', areaIntro: 'Each article is placed by where its hotels are located. Roundups that span several areas are listed last.', multiArea: 'Multi-area roundups',
    hotels: n => `${n} ${n === 1 ? 'hotel' : 'hotels'}`, rating: 'rating', usd: usdFmt,
    note: d => `Prices from Agoda, checked ${d}. Rates change daily, so confirm before booking.`, itemListName: 'Bali accommodation guides by area and budget',
    navH: '🧭 Want every stay we recommend in one area? Jump straight to it', navArea: 'By area', navBudget: 'By budget', articles: n => `${n} ${n === 1 ? 'article' : 'articles'}`, backToNav: '↑ Back to area menu', allInArea: 'All articles ↓', seeAll: n => `See all ${n} →`,
  },
  'id': {
    budgetH: '💵 Akomodasi Bali Menurut Anggaran', budgetIntro: 'Dikelompokkan menurut tarif per malam (USD), hanya memakai harga Agoda yang dicek dalam 30 hari terakhir. Artikel rangkuman ditempatkan menurut median hotel yang dibahas.',
    bands: { b1: 'Di bawah US$60 per malam (hemat)', b2: 'US$60–150 per malam (menengah)', b3: 'US$150–300 per malam (atas)', b4: 'US$300+ per malam (mewah)' },
    areaH: '🗺️ Akomodasi Bali Menurut Area', areaIntro: 'Setiap artikel ditempatkan menurut lokasi hotelnya. Rangkuman lintas area ada di bagian akhir.', multiArea: 'Rangkuman lintas area',
    hotels: n => `${n} hotel`, rating: 'skor', usd: usdFmt,
    note: d => `Harga dari Agoda, dicek ${d}. Tarif berubah setiap hari, konfirmasi sebelum memesan.`, itemListName: 'Panduan akomodasi Bali menurut area dan anggaran',
    navH: '🧭 Ingin lihat semua rekomendasi di satu area? Langsung pilih', navArea: 'Menurut area', navBudget: 'Menurut anggaran', articles: n => `${n} artikel`, backToNav: '↑ Kembali ke menu area', allInArea: 'Semua artikel ↓', seeAll: n => `Lihat semua ${n} →`,
  },
};

/** Summaries for a list of posts plus the newest price-check date among their fresh prices. */
export function buildBrowse(posts: { slug: string; title: string; body: string }[]): { items: BrowseItem[]; checked?: string } {
  const items: BrowseItem[] = [];
  let newest = 0;
  for (const p of posts) {
    const s = summarize(p.slug, p.title, p.body ?? '');
    if (!s) continue;
    items.push(s);
    for (const h of hotelsFor(hotelIdsFromBody(p.body ?? ''))) {
      if (offerValidUntil(h) && h.fetchedAt && h.fetchedAt > newest) newest = h.fetchedAt;
    }
  }
  return { items, checked: newest ? new Date(newest).toISOString().slice(0, 10) : undefined };
}

export const areaAnchor = (a: string) => 'area-' + a.toLowerCase().replace(/\s+/g, '-');
