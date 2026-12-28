/**
 * 住宿推薦分類頁：依「預算」與「區域」自動分組。
 *
 * 資料全部來自 hotel-cache.json（和文章頁的飯店速覽、JSON-LD 同一份），
 * 價格只採用 offerValidUntil() 認可的新鮮價格，過期或遠日期價格不參與預算分組。
 * 介面文字來自 accomUi.ts（繁中原文 + 每日翻譯流程的譯文），這裡不手寫任何語言的文字。
 */
import {
  hotelIdsFromBody, hotelsFor, offerValidUntil, baliAreaFor, type HotelEntry,
} from './hotelFacts';
import { fmt, areaName, type Ui } from './accomUi';

export type BrowseItem = {
  slug: string;
  title: string;
  image?: string;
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
export function summarize(slug: string, title: string, body: string, image?: string): BrowseItem | null {
  const ids = hotelIdsFromBody(body);
  const hotels: HotelEntry[] = hotelsFor(ids);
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
    // 間數算內文全部連結；快取缺的飯店（查詢日無房）只是沒有價格／評分
    slug, title, image, hotels: ids.length, area,
    priceMid: prices.length ? median(prices) : null,
    priceMin: prices.length ? Math.min(...prices) : null,
    priceMax: prices.length ? Math.max(...prices) : null,
    rating: ratings.length ? ratings.reduce((s, r) => s + r, 0) / ratings.length : null,
  };
}

/** 區域名稱（翻譯流程產生的 accom-ui 字串；沒有就用英文名） */
export function areaLabel(ui: Ui | null, a: string): string {
  return areaName(ui, a);
}

const usdFmt = (a: number, b?: number) =>
  b != null && Math.round(b) !== Math.round(a) ? `US$${Math.round(a)}–${Math.round(b)}` : `US$${Math.round(a)}`;

export type BrowseText = {
  budgetH: string; budgetIntro: string;
  bands: Record<BandKey, string>;
  areaH: string; areaIntro: string; multiArea: string;
  hotels: (n: number) => string; rating: string; usd: (a: number, b?: number) => string;
  note: (d: string) => string;
  navH: string; navArea: string; navBudget: string; articles: (n: number) => string;
  backToNav: string; allInArea: string; seeAll: (n: number) => string;
};

/** Page text for the budget/area browse blocks, built from the translated UI strings. */
export function browseText(ui: Ui): BrowseText {
  return {
    budgetH: ui['br.budgetH'], budgetIntro: ui['br.budgetIntro'],
    bands: { b1: ui['br.band1'], b2: ui['br.band2'], b3: ui['br.band3'], b4: ui['br.band4'] },
    areaH: ui['br.areaH'], areaIntro: ui['br.areaIntro'], multiArea: ui['br.multiArea'],
    hotels: n => fmt(ui['br.hotels'], { n }), rating: ui['br.rating'], usd: usdFmt,
    note: d => fmt(ui['br.note'], { d }),
    navH: ui['br.navH'], navArea: ui['br.navArea'], navBudget: ui['br.navBudget'],
    articles: n => fmt(ui['br.articles'], { n }),
    backToNav: ui['br.backToNav'], allInArea: ui['br.allInArea'], seeAll: n => fmt(ui['br.seeAll'], { n }),
  };
}

/** Summaries for a list of posts plus the newest price-check date among their fresh prices. */
export function buildBrowse(posts: { slug: string; title: string; body: string; image?: string }[]): { items: BrowseItem[]; checked?: string } {
  const items: BrowseItem[] = [];
  let newest = 0;
  for (const p of posts) {
    const s = summarize(p.slug, p.title, p.body ?? '', p.image);
    if (!s) continue;
    items.push(s);
    for (const h of hotelsFor(hotelIdsFromBody(p.body ?? ''))) {
      if (offerValidUntil(h) && h.fetchedAt && h.fetchedAt > newest) newest = h.fetchedAt;
    }
  }
  return { items, checked: newest ? new Date(newest).toISOString().slice(0, 10) : undefined };
}

export const areaAnchor = (a: string) => 'area-' + a.toLowerCase().replace(/\s+/g, '-');
