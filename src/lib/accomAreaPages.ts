/**
 * 住宿推薦「每區獨立頁面」的資料與文案。
 *
 * 網址：<語言前綴>/blog/category/<住宿推薦分類 slug>/<區域>/，例如 /blog/category/住宿推薦/ubud/、
 * /en/blog/category/accommodation/ubud/。只替文章數 >= MIN_AREA_ARTICLES 的區域建頁，避免薄內容頁。
 * 文章歸區的規則與分類頁的「依區域」清單相同（accomBrowse.ts），資料來自飯店快取。
 */
import { getCollection } from 'astro:content';
import { LANG_META, catUrlSlug, lp, type Lang } from './categoryConfig';
import { buildBrowse, areaLabel, type BrowseItem } from './accomBrowse';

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

export type AccomPost = { slug: string; title: string; description: string; image: string; body: string; date: Date };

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
        date: publishTime(p),
      };
    })
    .sort((a, b) => b.date.valueOf() - a.date.valueOf());
}

/** Area slugs that get their own page (area name by slug), in descending article count. */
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

/** Pre-computed lookup used by the category page: area name → page URL (only areas that have a page). */
export function pageAreaMap(lang: Lang, items: BrowseItem[]): Record<string, string> {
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

// ── 文案 ─────────────────────────────────────────────────────────────────────
export type AreaStats = { articles: number; hotels: number; priceMin: number | null; priceMax: number | null; rating: number | null };

type Strings = {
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
  otherAreas: string; allArea: string; backCat: string; home: string; checked: (d: string) => string;
  collection: (a: string) => string;
};

const priceRange = (s: AreaStats) =>
  s.priceMin != null ? (s.priceMax != null && Math.round(s.priceMax) !== Math.round(s.priceMin)
    ? `US$${Math.round(s.priceMin)}–${Math.round(s.priceMax)}` : `US$${Math.round(s.priceMin)}`) : null;
const rate = (s: AreaStats) => (s.rating != null ? s.rating.toFixed(1) : null);

export const AREA_STR: Record<Lang, Strings> = {
  'zh-tw': {
    title: (a, n) => `峇里島${a} 住宿推薦｜${n} 篇精選飯店與 Villa（價位評分一次看）- Go Bali Go`,
    description: (a, s) => `${a} 住哪家好？整理 ${s.articles} 篇${a} 住宿評測、${s.hotels} 間飯店與 Villa${priceRange(s) ? `，每晚約 ${priceRange(s)}` : ''}${rate(s) ? `，平均住客評分 ${rate(s)}/10` : ''}。依評分排序並附 Agoda 查價。`,
    h1: (a, n) => `峇里島${a} 住宿推薦｜${n} 篇精選`,
    intro: (a, s) => `這一頁整理本站所有「${a}」住宿評測與清單文，共 ${s.articles} 篇、收錄 ${s.hotels} 間飯店與 Villa${priceRange(s) ? `，近期查到的每晚房價約 ${priceRange(s)}` : ''}${rate(s) ? `，平均住客評分 ${rate(s)}/10` : ''}。下方先列出評分最高的飯店，再依文章逐篇瀏覽。`,
    articlesH: a => `📚 ${a} 住宿推薦文章`, hotelsH: a => `🏨 ${a} 評分最高的飯店與 Villa`,
    hotelsNote: '評分與價格來自 Agoda 近期查詢，房價每天變動，訂房前請確認。',
    cols: { hotel: '飯店', stars: '星級', rating: '住客評分', price: '參考價', article: '本站評測', check: '查價' },
    night: '/晚', reviews: '則評論', viewArticle: '看評測', checkRates: 'Agoda 查價',
    guide: a => `想先了解${a} 整體氛圍？`, guideDesc: '先讀區域總覽，再回來挑飯店',
    otherAreas: '看其他區域', allArea: '回到全部住宿推薦', backCat: '← 峇里島住宿推薦總覽', home: '首頁',
    checked: d => `資料來源：Agoda，查詢日 ${d}。`, collection: a => `峇里島${a} 住宿推薦`,
  },
  'zh-hk': {
    title: (a, n) => `峇里島${a} 住宿推薦｜${n} 篇精選酒店同 Villa（價位評分一次睇）- Go Bali Go`,
    description: (a, s) => `${a} 住邊間好？整理 ${s.articles} 篇${a} 住宿評測、${s.hotels} 間酒店同 Villa${priceRange(s) ? `，每晚約 ${priceRange(s)}` : ''}${rate(s) ? `，平均住客評分 ${rate(s)}/10` : ''}。按評分排序並附 Agoda 查價。`,
    h1: (a, n) => `峇里島${a} 住宿推薦｜${n} 篇精選`,
    intro: (a, s) => `呢頁整理本站所有「${a}」住宿評測同清單文，共 ${s.articles} 篇、收錄 ${s.hotels} 間酒店同 Villa${priceRange(s) ? `，近期查到每晚房價約 ${priceRange(s)}` : ''}${rate(s) ? `，平均住客評分 ${rate(s)}/10` : ''}。下面先列出評分最高嘅酒店，再按文章逐篇睇。`,
    articlesH: a => `📚 ${a} 住宿推薦文章`, hotelsH: a => `🏨 ${a} 評分最高嘅酒店同 Villa`,
    hotelsNote: '評分同價錢來自 Agoda 近期查詢，房價每日變動，訂房前請確認。',
    cols: { hotel: '酒店', stars: '星級', rating: '住客評分', price: '參考價', article: '本站評測', check: '查價' },
    night: '/晚', reviews: '則評論', viewArticle: '睇評測', checkRates: 'Agoda 查價',
    guide: a => `想先了解${a} 整體氣氛？`, guideDesc: '先讀區域總覽，再返嚟揀酒店',
    otherAreas: '睇其他區域', allArea: '返去全部住宿推薦', backCat: '← 峇里島住宿推薦總覽', home: '首頁',
    checked: d => `資料來源：Agoda，查詢日 ${d}。`, collection: a => `峇里島${a} 住宿推薦`,
  },
  'zh-cn': {
    title: (a, n) => `巴厘岛${a} 住宿推荐｜${n} 篇精选酒店与 Villa（价位评分一次看）- Go Bali Go`,
    description: (a, s) => `${a} 住哪家好？整理 ${s.articles} 篇${a} 住宿评测、${s.hotels} 间酒店与 Villa${priceRange(s) ? `，每晚约 ${priceRange(s)}` : ''}${rate(s) ? `，平均住客评分 ${rate(s)}/10` : ''}。按评分排序并附 Agoda 查价。`,
    h1: (a, n) => `巴厘岛${a} 住宿推荐｜${n} 篇精选`,
    intro: (a, s) => `这一页整理本站所有「${a}」住宿评测与清单文，共 ${s.articles} 篇、收录 ${s.hotels} 间酒店与 Villa${priceRange(s) ? `，近期查到的每晚房价约 ${priceRange(s)}` : ''}${rate(s) ? `，平均住客评分 ${rate(s)}/10` : ''}。下方先列出评分最高的酒店，再按文章逐篇浏览。`,
    articlesH: a => `📚 ${a} 住宿推荐文章`, hotelsH: a => `🏨 ${a}评分最高的酒店与 Villa`,
    hotelsNote: '评分与价格来自 Agoda 近期查询，房价每天变动，订房前请确认。',
    cols: { hotel: '酒店', stars: '星级', rating: '住客评分', price: '参考价', article: '本站评测', check: '查价' },
    night: '/晚', reviews: '条评论', viewArticle: '看评测', checkRates: 'Agoda 查价',
    guide: a => `想先了解${a} 整体氛围？`, guideDesc: '先读区域总览，再回来挑酒店',
    otherAreas: '看其他区域', allArea: '回到全部住宿推荐', backCat: '← 巴厘岛住宿推荐总览', home: '首页',
    checked: d => `数据来源：Agoda，查询日 ${d}。`, collection: a => `巴厘岛${a} 住宿推荐`,
  },
  'en': {
    title: (a, n) => `Where to Stay in ${a}, Bali: ${n} Hotel & Villa Guides (Prices & Ratings) - Go Bali Go`,
    description: (a, s) => `Where to stay in ${a}? ${s.articles} hotel and villa guides covering ${s.hotels} stays${priceRange(s) ? `, roughly ${priceRange(s)} per night` : ''}${rate(s) ? `, average guest rating ${rate(s)}/10` : ''}. Sorted by rating with Agoda rate checks.`,
    h1: (a, n) => `Where to Stay in ${a}, Bali — ${n} Guides`,
    intro: (a, s) => `Every ${a} stay we have reviewed or rounded up, in one place: ${s.articles} articles covering ${s.hotels} hotels and villas${priceRange(s) ? `, with recently checked rates of about ${priceRange(s)} per night` : ''}${rate(s) ? ` and an average guest rating of ${rate(s)}/10` : ''}. The top-rated stays come first, followed by each article.`,
    articlesH: a => `📚 ${a} accommodation guides`, hotelsH: a => `🏨 Top-rated hotels and villas in ${a}`,
    hotelsNote: 'Ratings and prices come from recent Agoda lookups. Rates change daily, so confirm before booking.',
    cols: { hotel: 'Hotel', stars: 'Stars', rating: 'Guest rating', price: 'From', article: 'Our guide', check: 'Rates' },
    night: '/night', reviews: 'reviews', viewArticle: 'Read guide', checkRates: 'Check on Agoda',
    guide: a => `New to ${a}? Start with the area overview`, guideDesc: 'Get the feel of the area first, then pick a stay',
    otherAreas: 'Other areas', allArea: 'All accommodation guides', backCat: '← Bali accommodation overview', home: 'Home',
    checked: d => `Source: Agoda, checked ${d}.`, collection: a => `Bali ${a} accommodation`,
  },
  'id': {
    title: (a, n) => `Tempat Menginap di ${a}, Bali: ${n} Panduan Hotel & Vila (Harga & Skor) - Go Bali Go`,
    description: (a, s) => `Menginap di mana di ${a}? ${s.articles} panduan hotel dan vila, ${s.hotels} penginapan${priceRange(s) ? `, sekitar ${priceRange(s)} per malam` : ''}${rate(s) ? `, rata-rata skor tamu ${rate(s)}/10` : ''}. Diurutkan menurut skor, lengkap dengan cek harga Agoda.`,
    h1: (a, n) => `Tempat Menginap di ${a}, Bali — ${n} Panduan`,
    intro: (a, s) => `Semua penginapan di ${a} yang pernah kami ulas, dalam satu halaman: ${s.articles} artikel dengan ${s.hotels} hotel dan vila${priceRange(s) ? `, tarif yang dicek baru-baru ini sekitar ${priceRange(s)} per malam` : ''}${rate(s) ? ` dan rata-rata skor tamu ${rate(s)}/10` : ''}. Penginapan berskor tertinggi di atas, lalu artikel satu per satu.`,
    articlesH: a => `📚 Panduan akomodasi ${a}`, hotelsH: a => `🏨 Hotel dan vila berskor tertinggi di ${a}`,
    hotelsNote: 'Skor dan harga dari pengecekan Agoda terbaru. Tarif berubah setiap hari, konfirmasi sebelum memesan.',
    cols: { hotel: 'Hotel', stars: 'Bintang', rating: 'Skor tamu', price: 'Mulai dari', article: 'Ulasan kami', check: 'Harga' },
    night: '/malam', reviews: 'ulasan', viewArticle: 'Baca ulasan', checkRates: 'Cek di Agoda',
    guide: a => `Baru di ${a}? Mulai dari gambaran area`, guideDesc: 'Kenali areanya dulu, lalu pilih penginapan',
    otherAreas: 'Area lain', allArea: 'Semua panduan akomodasi', backCat: '← Ringkasan akomodasi Bali', home: 'Beranda',
    checked: d => `Sumber: Agoda, dicek ${d}.`, collection: a => `Akomodasi ${a}, Bali`,
  },
};

export { areaLabel, LANG_META };
