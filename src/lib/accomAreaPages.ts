/**
 * 住宿推薦「每區獨立頁面」的資料與文案。
 *
 * 網址：<語言前綴>/blog/category/<住宿推薦分類 slug>/<區域>/，例如 /blog/category/住宿推薦/ubud/、
 * /en/blog/category/accommodation/ubud/。只替文章數 >= MIN_AREA_ARTICLES 的區域建頁，避免薄內容頁。
 * 文章歸區的規則與分類頁的「依區域」清單相同（accomBrowse.ts），資料來自飯店快取。
 * 頁面文字來自 accomUi.ts（繁中原文 + 每日翻譯流程的譯文）；某語言還沒翻譯好就不建那個語言的頁面。
 */
import { getCollection } from 'astro:content';
import { catUrlSlug, lp, type Lang } from './categoryConfig';
import { buildBrowse, type BrowseItem } from './accomBrowse';
import { fmt, loadUi, type Ui } from './accomUi';

export const ACCOM_CAT = '住宿推薦';
export const MIN_AREA_ARTICLES = 3;

export const areaSlug = (area: string) => area.toLowerCase().replace(/\s+/g, '-');

export function areaPagePath(lang: Lang, slug: string): string {
  return lp(lang, `blog/category/${encodeURIComponent(catUrlSlug(lang, ACCOM_CAT))}/${slug}/`);
}
export const areaPageUrl = (lang: Lang, slug: string) => `https://gobaligo.id${areaPagePath(lang, slug)}`;

// ── 文章載入（與 BlogCategoryPage 相同的發佈與翻譯規則）──────────────────────
const getCategories = (c: any): string[] => (!c ? [] : Array.isArray(c) ? c : typeof c === 'string' ? [c] : []);
const publishTime = (p: any): Date => {
  const d = new Date(p.data.pubDate);
  if (p.data.pubHour != null) d.setTime(d.getTime() + (p.data.pubHour - 8) * 3600 * 1000);
  return d;
};
const firstImage = (body: string) => body?.match(/!\[.*?\]\((https?:\/\/[^)\s]+)\)/)?.[1] ?? '';

export type AccomPost = { slug: string; title: string; description: string; image: string; body: string; localBody: string; date: Date };

export async function loadAccomPosts(lang: Lang): Promise<AccomPost[]> {
  const now = new Date();
  const translated = lang === 'zh-tw' ? [] : await getCollection(lang as any);
  const tMap = new Map(translated.map((p: any) => [p.id, p]));
  return (await getCollection('blog'))
    .filter((p: any) => p.data.pubDate && !p.data.private && publishTime(p) <= now)
    .filter((p: any) => getCategories(p.data.category).includes(ACCOM_CAT))
    .map((p: any) => {
      const t: any = tMap.get(p.id);
      return {
        slug: p.data.slug || p.id,
        title: t?.data?.title ?? p.data.title,
        description: t?.data?.description ?? p.data.description ?? '',
        image: p.data.heroImage || firstImage(p.body),
        body: p.body ?? '',
        // 段落錨點要用該語言版本的標題算（翻譯後標題不同、id 也不同）；沒有譯文就是繁中原文
        localBody: t?.body ?? p.body ?? '',
        date: publishTime(p),
      };
    })
    .sort((a, b) => b.date.valueOf() - a.date.valueOf());
}

/** Areas that get their own page (area name, slug, article count), in descending article count. */
export async function areasWithPages(): Promise<{ area: string; slug: string; count: number }[]> {
  const posts = await loadAccomPosts('zh-tw');
  const { items } = buildBrowse(posts.map(p => ({ slug: p.slug, title: p.title, body: p.body })));
  const counts = new Map<string, number>();
  for (const i of items) if (i.area) counts.set(i.area, (counts.get(i.area) ?? 0) + 1);
  return [...counts.entries()]
    .filter(([, n]) => n >= MIN_AREA_ARTICLES)
    .sort((a, b) => b[1] - a[1])
    .map(([area, count]) => ({ area, slug: areaSlug(area), count }));
}

/** Area name → page URL for the category page; empty when this language has no translated UI (so no area pages exist). */
export function pageAreaMap(lang: Lang, items: BrowseItem[]): Record<string, string> {
  if (!loadUi(lang)) return {};
  const counts = new Map<string, number>();
  for (const i of items) if (i.area) counts.set(i.area, (counts.get(i.area) ?? 0) + 1);
  const out: Record<string, string> = {};
  for (const [area, n] of counts) if (n >= MIN_AREA_ARTICLES) out[area] = areaPagePath(lang, areaSlug(area));
  return out;
}

// 區域指南文章（編輯寫的單篇區域總覽），沒有的區域就不顯示
export const AREA_GUIDE: Record<string, string> = {
  'Seminyak': 'seminyak-beach-resorts-guide', 'Canggu': 'canggu-top-hotels-guide', 'Ubud': 'ubud-resorts-guide',
  'Uluwatu': 'uluwatu-bali-villas-resorts-guide', 'Nusa Dua': 'nusa-dua-resorts-guide',
  'Jimbaran': 'jimbaran-beachfront-hotels-guide', 'Sanur': 'sanur-luxury-budget-resorts', 'Kuta': 'best-kuta-hotels-list',
};

// ── 文案（全部來自 accomUi）─────────────────────────────────────────────────
export type AreaStats = { articles: number; hotels: number; priceMin: number | null; priceMax: number | null; rating: number | null };

const priceRange = (s: AreaStats) =>
  s.priceMin != null ? (s.priceMax != null && Math.round(s.priceMax) !== Math.round(s.priceMin)
    ? `US$${Math.round(s.priceMin)}–${Math.round(s.priceMax)}` : `US$${Math.round(s.priceMin)}`) : null;
const rate = (s: AreaStats) => (s.rating != null ? s.rating.toFixed(1) : null);

export type AreaText = {
  title: (a: string, n: number) => string;
  description: (a: string, s: AreaStats) => string;
  h1: (a: string, n: number) => string;
  intro: (a: string, s: AreaStats) => string;
  articlesH: (a: string) => string;
  hotelsH: (a: string) => string;
  hotelsNote: string;
  cols: { hotel: string; stars: string; rating: string; price: string; article: string; check: string };
  night: string; reviews: string; viewArticle: string; checkRates: string;
  guide: (a: string) => string; guideDesc: string;
  otherAreas: string; backCat: string; home: string; checked: (d: string) => string;
  collection: (a: string) => string;
};

export function areaText(ui: Ui): AreaText {
  const seg = (key: 'descPrice' | 'descRating' | 'introPrice' | 'introRating', s: AreaStats) => {
    const v = key.endsWith('Price') ? priceRange(s) : rate(s);
    if (v == null) return '';
    return fmt(ui[`ar.${key}` as const], key.endsWith('Price') ? { price: v } : { rating: v });
  };
  return {
    title: (a, n) => fmt(ui['ar.title'], { area: a, n }),
    description: (a, s) => fmt(ui['ar.description'], {
      area: a, articles: s.articles, hotels: s.hotels, price: seg('descPrice', s), rating: seg('descRating', s),
    }),
    h1: (a, n) => fmt(ui['ar.h1'], { area: a, n }),
    intro: (a, s) => fmt(ui['ar.intro'], {
      area: a, articles: s.articles, hotels: s.hotels, price: seg('introPrice', s), rating: seg('introRating', s),
    }),
    articlesH: a => fmt(ui['ar.articlesH'], { area: a }),
    hotelsH: a => fmt(ui['ar.hotelsH'], { area: a }),
    hotelsNote: ui['ar.hotelsNote'],
    cols: {
      hotel: ui['ar.colHotel'], stars: ui['ar.colStars'], rating: ui['ar.colRating'],
      price: ui['ar.colPrice'], article: ui['ar.colArticle'], check: ui['ar.colCheck'],
    },
    night: ui['hf.night'], reviews: ui['hf.reviews'], viewArticle: ui['ar.viewArticle'], checkRates: ui['ar.checkRates'],
    guide: a => fmt(ui['ar.guide'], { area: a }), guideDesc: ui['ar.guideDesc'],
    otherAreas: ui['ar.otherAreas'], backCat: ui['ar.backCat'], home: ui['ar.home'],
    checked: d => fmt(ui['hf.checked'], { d }),
    collection: a => fmt(ui['ar.collection'], { area: a }),
  };
}
