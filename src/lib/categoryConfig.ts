// 多語言部落格「分類頁」設定（en / zh-cn / zh-hk / id 共用）
// 注意：繁中（zh-tw）有自己的 src/pages/blog/category/[cat].astro，富設定維護在那邊；
// 本模組提供其餘 4 語言的分類頁設定，並集中管理 hreflang cluster 用的語言中繼資料。
// 文章的 category 值一律為繁中（例：住宿推薦），各語言只 overlay 標題/描述，不影響分類比對。

import { CAT_SLUG_EN, CAT_SLUG_ID } from './categorySlugs.mjs';
import { primaryNewsTopic } from './newsTopics';

export type Lang = 'zh-tw' | 'zh-hk' | 'zh-cn' | 'en' | 'id';

// hreflang cluster 用：所有語言的分類頁網址（指向真實 /blog/category/ 頁，非 ?cat=）
export const HREFLANG_LANGS: Lang[] = ['zh-tw', 'zh-hk', 'zh-cn', 'en', 'id'];

export const LANG_META: Record<Lang, {
  htmlLang: string; ogLocale: string; hreflang: string; urlPrefix: string;
}> = {
  'zh-tw': { htmlLang: 'zh-TW', ogLocale: 'zh_TW', hreflang: 'zh-TW', urlPrefix: '' },
  'zh-hk': { htmlLang: 'zh-HK', ogLocale: 'zh_HK', hreflang: 'zh-HK', urlPrefix: 'zh-hk' },
  'zh-cn': { htmlLang: 'zh-CN', ogLocale: 'zh_CN', hreflang: 'zh-CN', urlPrefix: 'zh-cn' },
  'en':    { htmlLang: 'en',    ogLocale: 'en_US', hreflang: 'en',    urlPrefix: 'en' },
  'id':    { htmlLang: 'id',    ogLocale: 'id_ID', hreflang: 'id',    urlPrefix: 'id' },
};

// 語言前綴路徑（path 不含開頭斜線）
export function lp(lang: Lang, path: string): string {
  const pre = LANG_META[lang].urlPrefix;
  return pre ? `/${pre}/${path}` : `/${path}`;
}

// 分類頁 canonical（含結尾斜線、cat 編碼）
export function categoryUrl(lang: Lang, cat: string): string {
  if (lang === 'zh-tw' && cat === '新聞存檔') return 'https://gobaligo.id/news/'; // 繁中沒有新聞分類頁，用 /news/ 中樞
  return `https://gobaligo.id${lp(lang, `blog/category/${encodeURIComponent(catUrlSlug(lang, cat))}/`)}`;
}

// 語言切換器用：各語言分類頁的路徑（不含語言前綴；繁中的 key 是 'blog'）
export function categoryPathMap(cat: string): Record<string, string> {
  const path = (l: Lang) => `blog/category/${encodeURIComponent(catUrlSlug(l, cat))}`;
  return {
    blog: cat === '新聞存檔' ? 'news' : path('zh-tw'), // 繁中沒有新聞分類頁
    'zh-hk': path('zh-hk'), 'zh-cn': path('zh-cn'), en: path('en'), id: path('id'),
  };
}

// 分類頁網址用的 slug（依語言）；en / id 用各自語言的 slug，其餘語言沿用繁中分類值原文。
export function catUrlSlug(lang: Lang, cat: string): string {
  if (lang === 'en') return (CAT_SLUG_EN as Record<string, string>)[cat] ?? cat;
  if (lang === 'id') return (CAT_SLUG_ID as Record<string, string>)[cat] ?? cat;
  return cat;
}

// 各語言分類顯示名稱（key 為繁中分類值）
const CAT_LABEL: Record<Lang, Record<string, string>> = {
  'zh-tw': {
    '新手指南': '新手指南', '住宿推薦': '住宿推薦', '峇里島分區攻略': '峇里島分區攻略',
    '簽證通關': '簽證通關', '叫車包車': '叫車包車', '家庭親子': '家庭親子',
    '遊記分享': '遊記分享', '美食景點活動': '美食景點活動', '套裝行程': '套裝行程', '新聞存檔': '新聞存檔', '旅遊專題': '旅遊專題', '購物指南': '購物指南',
  },
  'zh-hk': {
    '新手指南': '新手指南', '住宿推薦': '住宿推薦', '峇里島分區攻略': '峇里島分區攻略',
    '簽證通關': '簽證通關', '叫車包車': '叫車包車', '家庭親子': '家庭親子',
    '遊記分享': '遊記分享', '美食景點活動': '美食景點活動', '套裝行程': '套裝行程', '新聞存檔': '新聞存檔', '旅遊專題': '旅遊專題', '購物指南': '購物指南',
  },
  'zh-cn': {
    '新手指南': '新手指南', '住宿推薦': '住宿推荐', '峇里島分區攻略': '巴厘岛分区攻略',
    '簽證通關': '签证通关', '叫車包車': '叫车包车', '家庭親子': '家庭亲子',
    '遊記分享': '游记分享', '美食景點活動': '美食景点活动', '套裝行程': '套装行程', '新聞存檔': '新闻存档', '旅遊專題': '旅游专题', '購物指南': '购物指南',
  },
  'en': {
    '新手指南': "Beginner's Guide", '住宿推薦': 'Accommodation', '峇里島分區攻略': 'Area Guide',
    '簽證通關': 'Visa & Entry', '叫車包車': 'Transport', '家庭親子': 'Family Travel',
    '遊記分享': 'Travel Stories', '美食景點活動': 'Food & Activities', '套裝行程': 'Package Tours', '新聞存檔': 'News Archive', '旅遊專題': 'Travel Tips', '購物指南': 'Shopping',
  },
  'id': {
    '新手指南': 'Panduan Pemula', '住宿推薦': 'Akomodasi', '峇里島分區攻略': 'Panduan Area',
    '簽證通關': 'Visa & Imigrasi', '叫車包車': 'Transportasi', '家庭親子': 'Liburan Keluarga',
    '遊記分享': 'Cerita Traveling', '美食景點活動': 'Makanan & Aktivitas', '套裝行程': 'Paket Wisata', '新聞存檔': 'Arsip Berita', '旅遊專題': 'Tips Traveling', '購物指南': 'Panduan Belanja',
  },
};

export function catLabel(lang: Lang, cat: string): string {
  return CAT_LABEL[lang]?.[cat] ?? cat;
}

// 介面文字（依語言）
type UI = {
  home: string;
  h1: (label: string, count: number) => string;
  faqHeading: (label: string) => string;
  more: (label: string) => string;
  back: (label: string) => string;
  itemListName: (label: string) => string;
  collectionName: (label: string) => string;
  allArticles: string;
};

export const UI: Record<Lang, UI> = {
  'zh-tw': {
    home: '首頁',
    h1: (l, c) => `峇里島${l}｜${c} 篇完整攻略`,
    faqHeading: (l) => `❓ ${l}常見問題`,
    more: (l) => `更多${l}文章`,
    back: (l) => `← 在分類頁瀏覽所有${l}文章（含搜尋與篩選）`,
    itemListName: (l) => `峇里島${l}精選攻略`,
    collectionName: (l) => `峇里島${l}`,
    allArticles: '全部文章',
  },
  'zh-hk': {
    home: '首頁',
    h1: (l, c) => `峇里島${l}｜${c} 篇完整攻略`,
    faqHeading: (l) => `❓ ${l}常見問題`,
    more: (l) => `更多${l}文章`,
    back: (l) => `← 喺分類頁睇晒所有${l}文章（連搜尋同篩選）`,
    itemListName: (l) => `峇里島${l}精選攻略`,
    collectionName: (l) => `峇里島${l}`,
    allArticles: '全部文章',
  },
  'zh-cn': {
    home: '首页',
    h1: (l, c) => `巴厘岛${l}｜${c} 篇完整攻略`,
    faqHeading: (l) => `❓ ${l}常见问题`,
    more: (l) => `更多${l}文章`,
    back: (l) => `← 在分类页浏览所有${l}文章（含搜索与筛选）`,
    itemListName: (l) => `巴厘岛${l}精选攻略`,
    collectionName: (l) => `巴厘岛${l}`,
    allArticles: '全部文章',
  },
  'en': {
    home: 'Home',
    h1: (l, c) => `Bali ${l} — ${c} In-Depth Guides`,
    faqHeading: (l) => `❓ ${l} FAQ`,
    more: (l) => `More ${l} Articles`,
    back: (l) => `← Browse all ${l} articles (with search & filters)`,
    itemListName: (l) => `Featured Bali ${l} Guides`,
    collectionName: (l) => `Bali ${l}`,
    allArticles: 'All Articles',
  },
  'id': {
    home: 'Beranda',
    h1: (l, c) => `${l} Bali — ${c} Panduan Lengkap`,
    faqHeading: (l) => `❓ Tanya Jawab ${l}`,
    more: (l) => `Artikel ${l} Lainnya`,
    back: (l) => `← Lihat semua artikel ${l} (dengan pencarian & filter)`,
    itemListName: (l) => `Panduan ${l} Bali Pilihan`,
    collectionName: (l) => `${l} Bali`,
    allArticles: 'Semua Artikel',
  },
};

export type RelatedItem = { path: string; label: string; desc: string };
export type Faq = { q: string; a: string };
export type Group = { key?: string; emoji: string; name: string; slugs: string[] };
export type AreaRow = { area: string; who: string; price: string; vibe: string; path: string; anchor?: string };
export type AreaTable = { caption: string; headers: string[]; rows: AreaRow[] };

export type ResolvedConfig = {
  title: string;
  h1?: string;            // 有填就取代共用的 ui.h1；可用 {n}（精選飯店數）、{all}（文章介紹過的飯店總數）、{posts}（文章數）
  picksH?: string;        // 住宿推薦：編輯精選飯店表標題，{n}（飯店數）
  picksIntro?: string;
  description: string;
  ogDescription: string;
  pillarSlug: string;
  pillarEyebrow: string;
  pillarTitle: string;
  pillarText: string;
  pillarDesc: string;
  introHtml: string;
  groups: Group[];
  featuredSlugs?: string[];
  faqs?: Faq[];
  relatedTitle: string;
  relatedItems: RelatedItem[];
  areaTable?: AreaTable;  // 住宿推薦：區域比較表（獨特內容＋長尾關鍵字）
  isRich: boolean;       // 有手動精選分組（需補「更多文章」）
};

// ── 住宿推薦：分組的文章 slug（所有語言共用，僅名稱本地化）──────────────
const ACCOM_GROUP_SLUGS: { key: string; emoji: string; slugs: string[] }[] = [
  { key: 'seminyak', emoji: '🏖️', slugs: ['seminyak-eat-street-hotels-villas', 'seminyak-beach-resorts-guide', 'seminyak-private-villas-guide', 'seminyak-budget-villas-guide', 'seminyak-budget-hotels-guide', 'hotel-indigo-seminyak-review', 'potato-head-suites-seminyak-review', 'ize-seminyak-hotel-review'] },
  { key: 'ubud', emoji: '🌴', slugs: ['ubud-resorts-guide', 'ubud-villa-pool-guide', 'ubud-yoga-retreats-bali', 'ubud-treehouse-bamboo-villa-stays', 'capella-ubud-luxury-resort', 'Sanggraloka-Ubud', 'alaya-suites-ubud', 'hiliwatu-marriott-ubud'] },
  { key: 'canggu', emoji: '🏄', slugs: ['canggu-top-hotels-guide', 'canggu-villas-guide', 'regent-bali-canggu', 'holiday-inn-bali-canggu', 'maja-canggu-mediterranean-stay', 'belajar-bali-boutique-hotel'] },
  { key: 'uluwatu', emoji: '🌅', slugs: ['uluwatu-bali-villas-resorts-guide', 'alila-villas-uluwatu-bali', 'bvlgari-resort-bali-uluwatu', 'six-senses-uluwatu-review', 'renaissance-bali-uluwatu-resort', 'radisson-blu-bali-uluwatu', 'le-cliff-bali-uluwatu'] },
  { key: 'jimbaran', emoji: '🐟', slugs: ['jimbaran-beachfront-hotels-guide', 'four-seasons-bali-jimbaran-bay', 'raffles-bali-luxury-resort', 'platinum-hotel-jimbaran-beach'] },
  { key: 'nusadua', emoji: '🏨', slugs: ['nusa-dua-resorts-guide', 'nusa-dua-guide', 'apurva-kempinski-bali-nusa-dua', 'Paradisus-by-Melia-Bali', 'mulia-resort-bali-luxury', 'st-regis-bali-resort'] },
  { key: 'sanur', emoji: '🌊', slugs: ['sanur-luxury-budget-resorts', 'the-meru-sanur', 'sanur-family-beach-guide', 'bali-beach-hotel-sunur-review'] },
  { key: 'kuta', emoji: '🛍️', slugs: ['best-kuta-hotels-list', 'kuta-beach-hotels', 'kuta-bali-accommodation-pros-cons'] },
  { key: 'islands', emoji: '⛵', slugs: ['nusa-lembongan-ceningan-accommodation-guide', 'nusa-penida-hotels-guide'] },
  { key: 'family', emoji: '👨‍👩‍👧‍👦', slugs: ['bali-family-room-resorts', 'bali-family-resorts-kids-club', 'bali-family-resorts-water-slides', 'bali-group-villa-stay', 'bali-safari-marine-park-hotel'] },
  { key: 'honeymoon', emoji: '💕', slugs: ['bali-honeymoon-resorts-guide', 'bali-private-jet-villa-guide', 'bali-honeymoon-destination'] },
  { key: 'luxury', emoji: '💎', slugs: ['bali-best-resorts-2025', '2026-top-hotels-bali', 'top-bali-hotels-asia-rankings', 'wta-2026-bali', 'ayana-resort-bali-guide', 'six-senses-uluwatu-review', 'apurva-kempinski-bali-deal'] },
  { key: 'budget', emoji: '💰', slugs: ['bali-best-villas-top20-part1', 'bali-best-villas-top20-part2', 'bali-boutique-hotels-under-30', 'seminyak-budget-villas-guide', 'bali-bamboo-villa-experience'] },
  { key: 'villa', emoji: '🏡', slugs: ['bali-private-villa-recommendations', 'bali-villa-recommendations', 'ubud-villa-pool-guide', 'seminyak-private-villas-guide', 'canggu-villas-guide', 'villa-feh', 'the-club-villas-seminyak', 'suites-infinity-beyond-seminyak', 'the-arc-house-canggu-bali'] },
  { key: 'booking', emoji: '📝', slugs: ['bali-accommodation-area-guide', 'bali-hotel-booking-tips', 'hotel-room-type-guide', 'airbnb-alert-2026', 'bali-airbnb-warning-2026'] },
];

// 區域與預算分組改由 AccomBrowse 依飯店快取自動產生；這裡只保留主題式精選（親子、蜜月、奢華、Villa、訂房攻略）。
// 沒被任何分組收錄、也不在自動分組裡的文章，仍會進「更多文章」，不會漏鏈。
const ACCOM_AUTO_GROUP_KEYS = new Set(['seminyak', 'ubud', 'canggu', 'uluwatu', 'jimbaran', 'nusadua', 'sanur', 'kuta', 'islands', 'budget']);

const ACCOM_FEATURED = [
  'bali-accommodation-area-guide', 'seminyak-beach-resorts-guide', 'ubud-resorts-guide',
  'canggu-top-hotels-guide', 'uluwatu-bali-villas-resorts-guide', 'nusa-dua-resorts-guide',
  'bali-honeymoon-resorts-guide', 'bali-family-room-resorts', 'bali-best-villas-top20-part1',
  'bali-hotel-booking-tips',
];

// 住宿推薦：各語言分組名稱（key → 名稱）
const ACCOM_GROUP_NAMES: Record<Lang, Record<string, string>> = {
  'zh-tw': { seminyak: '水明漾 Seminyak 住宿', ubud: '烏布 Ubud 住宿', canggu: '長谷／倉古 Canggu 住宿', uluwatu: '烏魯瓦圖 Uluwatu 住宿', jimbaran: '金巴蘭 Jimbaran 住宿', nusadua: '努沙杜瓦 Nusa Dua 住宿', sanur: '沙努爾 Sanur 住宿', kuta: '庫塔 Kuta 住宿', islands: '離島 藍夢島／佩尼達島', family: '親子家庭度假村', honeymoon: '蜜月浪漫住宿', luxury: '五星奢華度假村', budget: '平價高 CP 值住宿', villa: '私人泳池 Villa 推薦', booking: '訂房教學與避雷' },
  'zh-hk': { seminyak: '水明漾 Seminyak 住宿', ubud: '烏布 Ubud 住宿', canggu: '長谷／倉古 Canggu 住宿', uluwatu: '烏魯瓦圖 Uluwatu 住宿', jimbaran: '金巴蘭 Jimbaran 住宿', nusadua: '努沙杜瓦 Nusa Dua 住宿', sanur: '沙努爾 Sanur 住宿', kuta: '庫塔 Kuta 住宿', islands: '離島 藍夢島／佩尼達島', family: '親子家庭度假村', honeymoon: '蜜月浪漫住宿', luxury: '五星奢華度假村', budget: '抵玩高 CP 值住宿', villa: '私人泳池 Villa 推薦', booking: '訂房教學與避雷' },
  'zh-cn': { seminyak: '水明漾 Seminyak 住宿', ubud: '乌布 Ubud 住宿', canggu: '长谷／仓古 Canggu 住宿', uluwatu: '乌鲁瓦图 Uluwatu 住宿', jimbaran: '金巴兰 Jimbaran 住宿', nusadua: '努沙杜瓦 Nusa Dua 住宿', sanur: '沙努尔 Sanur 住宿', kuta: '库塔 Kuta 住宿', islands: '离岛 蓝梦岛／佩尼达岛', family: '亲子家庭度假村', honeymoon: '蜜月浪漫住宿', luxury: '五星奢华度假村', budget: '平价高 CP 值住宿', villa: '私人泳池 Villa 推荐', booking: '订房教学与避雷' },
  'en': { seminyak: 'Seminyak Accommodation', ubud: 'Ubud Accommodation', canggu: 'Canggu Accommodation', uluwatu: 'Uluwatu Accommodation', jimbaran: 'Jimbaran Accommodation', nusadua: 'Nusa Dua Accommodation', sanur: 'Sanur Accommodation', kuta: 'Kuta Accommodation', islands: 'Nusa Lembongan & Penida (Islands)', family: 'Family Resorts', honeymoon: 'Honeymoon Stays', luxury: 'Luxury 5-Star Resorts', budget: 'Budget & Value Stays', villa: 'Private Pool Villas', booking: 'Booking Tips & Pitfalls' },
  'id': { seminyak: 'Akomodasi Seminyak', ubud: 'Akomodasi Ubud', canggu: 'Akomodasi Canggu', uluwatu: 'Akomodasi Uluwatu', jimbaran: 'Akomodasi Jimbaran', nusadua: 'Akomodasi Nusa Dua', sanur: 'Akomodasi Sanur', kuta: 'Akomodasi Kuta', islands: 'Nusa Lembongan & Penida (Pulau)', family: 'Resor Keluarga', honeymoon: 'Akomodasi Bulan Madu', luxury: 'Resor Mewah Bintang 5', budget: 'Akomodasi Hemat & Terjangkau', villa: 'Vila Kolam Renang Pribadi', booking: 'Tips Booking & Jebakan' },
};

// ── 住宿推薦：區域比較表 ──────────────────────────────────────────────────────
// 價位與連結各語言共用，只有文字本地化；順序必須與 ACCOM_AREA_TEXT.rows 一致。
// 註：繁中（zh-tw）版另有一份 inline 在 src/pages/blog/category/[cat].astro，改動要兩處同步。
const AREA_ANCHORS = ['area-seminyak', 'area-canggu', 'area-ubud', 'area-uluwatu', 'area-nusa-dua', 'area-jimbaran', 'area-sanur', 'area-kuta'];

const AREA_PATHS = [
  'blog/seminyak-beach-resorts-guide/',
  'blog/canggu-top-hotels-guide/',
  'blog/ubud-resorts-guide/',
  'blog/uluwatu-bali-villas-resorts-guide/',
  'blog/nusa-dua-resorts-guide/',
  'blog/jimbaran-beachfront-hotels-guide/',
  'blog/sanur-luxury-budget-resorts/',
  'blog/best-kuta-hotels-list/',
];

const AREA_PRICES = [
  'US$40–200', 'US$35–180', 'US$40–300', 'US$80–500',
  'US$70–400', 'US$60–500', 'US$30–150', 'US$20–80',
];

type AreaText = { caption: string; headers: string[]; rows: { area: string; who: string; vibe: string }[] };

const ACCOM_AREA_TEXT: Record<Lang, AreaText> = {
  'zh-tw': {
    caption: '峇里島 8 大住宿區域比較——住哪一區最適合你？',
    headers: ['區域', '適合誰', '每晚價位', '氛圍・交通', '看住宿'],
    rows: [
      { area: '水明漾 Seminyak', who: '首刷、購物美食控', vibe: '時尚好逛，餐廳酒吧最密集' },
      { area: '長谷 Canggu', who: '衝浪、數位游牧、文青', vibe: '海邊咖啡廳、潮流市集' },
      { area: '烏布 Ubud', who: '想療癒、看稻田叢林', vibe: '森林 SPA、無邊際泳池' },
      { area: '烏魯瓦圖 Uluwatu', who: '蜜月、拍海景', vibe: '懸崖海景，離市區較遠' },
      { area: '努沙杜瓦 Nusa Dua', who: '親子、長輩、想放鬆', vibe: '五星特區，沙灘平緩安全' },
      { area: '金巴蘭 Jimbaran', who: '蜜月、海鮮夕陽控', vibe: '海灘夕陽，離機場近' },
      { area: '沙努爾 Sanur', who: '親子、慢步調、跳離島', vibe: '日出海灘，氣氛悠閒' },
      { area: '庫塔 Kuta', who: '過境、預算有限', vibe: '最平價，近機場與購物' },
    ],
  },
  'zh-hk': {
    caption: '峇里島 8 大住宿區域比較——住邊區最啱你？',
    headers: ['區域', '啱邊個', '每晚價位', '氛圍・交通', '睇住宿'],
    rows: [
      { area: '水明漾 Seminyak', who: '第一次嚟、購物美食控', vibe: '時尚好行，餐廳酒吧最集中' },
      { area: '長谷 Canggu', who: '衝浪、數位游牧、文青', vibe: '海邊咖啡廳、潮流市集' },
      { area: '烏布 Ubud', who: '想療癒、睇稻田叢林', vibe: '森林 SPA、無邊際泳池' },
      { area: '烏魯瓦圖 Uluwatu', who: '蜜月、影海景', vibe: '懸崖海景，離市區較遠' },
      { area: '努沙杜瓦 Nusa Dua', who: '親子、長輩、想放鬆', vibe: '五星特區，沙灘平緩安全' },
      { area: '金巴蘭 Jimbaran', who: '蜜月、海鮮日落控', vibe: '海灘日落，近機場' },
      { area: '沙努爾 Sanur', who: '親子、慢步調、跳離島', vibe: '日出海灘，氣氛悠閒' },
      { area: '庫塔 Kuta', who: '過境、預算有限', vibe: '最抵，近機場同購物' },
    ],
  },
  'zh-cn': {
    caption: '巴厘岛 8 大住宿区域比较——住哪一区最适合你？',
    headers: ['区域', '适合谁', '每晚价位', '氛围・交通', '看住宿'],
    rows: [
      { area: '水明漾 Seminyak', who: '首次前往、购物美食控', vibe: '时尚好逛，餐厅酒吧最密集' },
      { area: '长谷 Canggu', who: '冲浪、数字游民、文青', vibe: '海边咖啡厅、潮流市集' },
      { area: '乌布 Ubud', who: '想疗愈、看稻田丛林', vibe: '森林 SPA、无边际泳池' },
      { area: '乌鲁瓦图 Uluwatu', who: '蜜月、拍海景', vibe: '悬崖海景，离市区较远' },
      { area: '努沙杜瓦 Nusa Dua', who: '亲子、长辈、想放松', vibe: '五星特区，沙滩平缓安全' },
      { area: '金巴兰 Jimbaran', who: '蜜月、海鲜夕阳控', vibe: '海滩夕阳，离机场近' },
      { area: '沙努尔 Sanur', who: '亲子、慢步调、跳离岛', vibe: '日出海滩，气氛悠闲' },
      { area: '库塔 Kuta', who: '过境、预算有限', vibe: '最平价，近机场与购物' },
    ],
  },
  'en': {
    caption: 'Where to Stay in Bali — 8 Areas Compared',
    headers: ['Area', 'Best for', 'Per night', 'Vibe & access', 'Stays'],
    rows: [
      { area: 'Seminyak', who: 'First-timers, shopping & dining', vibe: 'Stylish and walkable, densest restaurants & bars' },
      { area: 'Canggu', who: 'Surfers, digital nomads, cafe-hoppers', vibe: 'Beach cafes and trendy markets' },
      { area: 'Ubud', who: 'Wellness, rice fields & jungle', vibe: 'Jungle spas and infinity pools' },
      { area: 'Uluwatu', who: 'Honeymooners, ocean views', vibe: 'Clifftop views, far from the centre' },
      { area: 'Nusa Dua', who: 'Families, older travellers, resort downtime', vibe: 'Gated five-star strip, calm safe beach' },
      { area: 'Jimbaran', who: 'Honeymooners, seafood & sunsets', vibe: 'Sunset beach, close to the airport' },
      { area: 'Sanur', who: 'Families, slow pace, island hopping', vibe: 'Sunrise beach, laid-back' },
      { area: 'Kuta', who: 'Layovers, tight budgets', vibe: 'Cheapest, near airport and shopping' },
    ],
  },
  'id': {
    caption: 'Menginap di Mana saat ke Bali — Perbandingan 8 Area',
    headers: ['Area', 'Cocok untuk', 'Per malam', 'Suasana & akses', 'Akomodasi'],
    rows: [
      { area: 'Seminyak', who: 'Pemula, pecinta belanja & kuliner', vibe: 'Stylish dan mudah dijelajahi, restoran & bar terpadat' },
      { area: 'Canggu', who: 'Peselancar, digital nomad, pencinta kafe', vibe: 'Kafe tepi pantai dan pasar kekinian' },
      { area: 'Ubud', who: 'Wellness, sawah & hutan', vibe: 'Spa hutan dan infinity pool' },
      { area: 'Uluwatu', who: 'Bulan madu, pemandangan laut', vibe: 'Panorama tebing, jauh dari pusat' },
      { area: 'Nusa Dua', who: 'Keluarga, lansia, bersantai', vibe: 'Kawasan bintang lima, pantai tenang dan aman' },
      { area: 'Jimbaran', who: 'Bulan madu, seafood & sunset', vibe: 'Pantai sunset, dekat bandara' },
      { area: 'Sanur', who: 'Keluarga, santai, ke pulau sekitar', vibe: 'Pantai sunrise, suasana tenang' },
      { area: 'Kuta', who: 'Transit, budget terbatas', vibe: 'Termurah, dekat bandara & belanja' },
    ],
  },
};

function accomAreaTable(lang: Lang): AreaTable {
  const t = ACCOM_AREA_TEXT[lang];
  return {
    caption: t.caption,
    headers: t.headers,
    rows: t.rows.map((r, i) => ({ ...r, price: AREA_PRICES[i], path: AREA_PATHS[i], anchor: AREA_ANCHORS[i] })),
  };
}

// 標題年份：11–12 月就換成下一年（旅客這時查的是明年的住宿，競品也已改年份）；每天 build 會自動跟著換。
const _now = new Date();
export const SEO_YEAR = _now.getFullYear() + (_now.getMonth() >= 10 ? 1 : 0);

// 住宿推薦：各語言文案（除分組名稱外）
type AccomStrings = Omit<ResolvedConfig, 'groups' | 'featuredSlugs' | 'isRich' | 'areaTable'>;

const ACCOM: Record<Lang, AccomStrings> = {
  'zh-tw': {
    title: `峇里島住宿推薦 ${SEO_YEAR}｜100+ 飯店 Villa 分區精選與訂房攻略 - Go Bali Go`,
    description: `峇里島住哪一區好？水明漾、烏布、長谷、烏魯瓦圖、努沙杜瓦、金巴蘭、沙努爾、庫塔分區精選 100+ 飯店與私人泳池 Villa：親子度假村、蜜月奢華、平價高 CP、訂房省錢技巧一次看，${SEO_YEAR} 最新評測。`,
    ogDescription: `峇里島住哪一區好？8 大熱門區域 100+ 飯店與 Villa 精選：親子、蜜月、奢華、平價與訂房省錢攻略，${SEO_YEAR} 最新評測。`,
    pillarSlug: 'bali-accommodation-area-guide',
    pillarEyebrow: '選區必讀 · 五大區域比較',
    pillarTitle: '不知道住哪一區？先看這篇分區比較',
    pillarText: '讀「峇里島五大住宿區域比較」→',
    pillarDesc: '庫塔、水明漾、長谷、烏布、努沙杜瓦——一篇看懂每區優缺點、適合誰、價位與交通。選對區域，是訂房不踩雷的第一步。',
    introHtml: '峇里島這麼大，第一次來最常卡關的就是「到底要住哪一區」。<strong>水明漾（Seminyak）</strong>時尚好逛、<strong>長谷（Canggu）</strong>衝浪文青、<strong>烏布（Ubud）</strong>森林療癒、<strong>烏魯瓦圖（Uluwatu）</strong>懸崖海景，<strong>努沙杜瓦／金巴蘭</strong>適合親子與蜜月，<strong>庫塔</strong>則最方便購物與機場過境。</p><p>這裡依「分區」與「主題」整理了 100+ 篇<strong>峇里島住宿推薦</strong>，從一晚不到 30 美元的高 CP 值飯店，到懸崖無邊際泳池的頂奢<strong>私人泳池 Villa</strong>，幫你快速鎖定最適合的<strong>峇里島飯店</strong>與度假村。',
    relatedTitle: '📚 訂房前必看工具與攻略',
    relatedItems: [
      { path: 'blog/bali-accommodation-area-guide/', label: '🗺️ 峇里島五大住宿區域比較', desc: '庫塔、水明漾、長谷、烏布、努沙杜瓦怎麼選' },
      { path: 'blog/bali-hotel-booking-tips/', label: '💡 峇里島訂房省錢 7 大技巧', desc: '訂房前必看，少花冤枉錢' },
      { path: 'bali-budget-calculator/', label: '💰 峇里島預算計算機', desc: '估算 5/7/10 天住宿與旅費' },
      { path: 'trip-planner/', label: '🧭 峇里島行程規劃工具', desc: '依天數與區域產生個人化行程' },
    ],
    faqs: [
      { q: '第一次去峇里島住哪一區最好？', a: '新手最推薦水明漾（Seminyak）與沙努爾（Sanur）。水明漾餐廳、酒吧、購物最集中，到哪都方便；沙努爾海灘平靜、步調慢、最適合親子與長輩。想要衝浪文青氛圍選長谷（Canggu），想要森林療癒選烏布（Ubud）。詳細比較可看分區攻略。' },
      { q: '峇里島住飯店還是 Villa 好？', a: '想要泳池、餐廳、Kids Club 等完整設施與服務，選飯店或度假村；想要私密空間、私人泳池、適合家庭或多人同遊，選 Villa 更划算自由。峇里島 Villa 性價比很高，一晚約 60～100 美元就能有獨棟私人泳池。' },
      { q: '峇里島住宿一晚大概多少錢？', a: '平價乾淨的飯店約美金 25～50，中價精品飯店與 Villa 約美金 60～120，五星度假村與懸崖海景 Villa 則從美金 200 起跳。淡季（雨季 11～3 月）與提早預訂通常更便宜。' },
      { q: '帶小孩去峇里島住哪裡比較適合？', a: '建議選有 Kids Club、淺水泳池或滑水道的親子度假村，區域以努沙杜瓦、沙努爾、金巴蘭最安全方便。許多度假村提供四人房或兩大兩小免費入住方案。' },
      { q: '峇里島訂房怎麼訂最省？', a: '善用 Agoda／Booking 的會員價與限時優惠、避開連假與旺季、提早 1～2 個月預訂，並比較含早餐與否的價差。長住或多人同遊訂整棟 Villa 通常比飯店划算。' },
      { q: '峇里島的 Airbnb 民宿還能訂嗎？', a: '2026 年印尼政府開始取締未取得合法執照的民宿與 Villa，部分 Airbnb 房源面臨拆遷或停業風險。建議優先選擇有合法營業執照的飯店或正規 Villa，避免抵達後訂房被取消。' },
    ],
  },
  'zh-hk': {
    title: `峇里島酒店推介 ${SEO_YEAR}｜住邊區好？8 大區域 {all} 間酒店 Villa 實測評比 - Go Bali Go`,
    h1: `${SEO_YEAR} 峇里島住宿推薦｜8 大區域 {all} 間酒店 Villa．{posts} 篇實測攻略`,
    picksH: "🏨 編輯精選：8 大區域 {n} 間高評分酒店 Villa",
    picksIntro: "每間我哋都寫過評測或深入介紹：㩒酒店名睇文章，或者直接去 Agoda 查你日子嘅即時房價。只收錄評論 200 則以上、按住客評分排序。",
    description: `峇里島住邊區好？水明漾、烏布、長谷、烏魯瓦圖、努沙杜瓦、金巴蘭、沙努爾、庫塔分區精選 {all} 間酒店同私人泳池 Villa：親子度假村、蜜月奢華、抵玩高 CP、訂房慳錢貼士一次睇晒，${SEO_YEAR} 最新評測。`,
    ogDescription: `峇里島住邊區好？8 大熱門區域 {all} 間酒店同 Villa 精選：親子、蜜月、奢華、抵玩同訂房慳錢攻略，${SEO_YEAR} 最新評測。`,
    pillarSlug: 'bali-accommodation-area-guide',
    pillarEyebrow: '揀區必讀 · 五大區域比較',
    pillarTitle: '唔知住邊區好？先睇呢篇分區比較',
    pillarText: '睇「峇里島五大住宿區域比較」→',
    pillarDesc: '庫塔、水明漾、長谷、烏布、努沙杜瓦——一篇睇晒每區優缺點、啱邊個、價位同交通。揀啱區域，係訂房唔中伏嘅第一步。',
    introHtml: '峇里島咁大，第一次嚟最常諗唔掂嘅就係「到底住邊區」。<strong>水明漾（Seminyak）</strong>時尚好行、<strong>長谷（Canggu）</strong>衝浪文青、<strong>烏布（Ubud）</strong>森林療癒、<strong>烏魯瓦圖（Uluwatu）</strong>懸崖海景，<strong>努沙杜瓦／金巴蘭</strong>啱親子同蜜月，<strong>庫塔</strong>就最方便購物同機場過境。</p><p>呢度按「分區」同「主題」整理咗 100+ 篇<strong>峇里島住宿推薦</strong>，由一晚唔使 30 美元嘅抵玩酒店，到懸崖無邊際泳池嘅頂級<strong>私人泳池 Villa</strong>，幫你快速鎖定最啱嘅<strong>峇里島酒店</strong>同度假村。',
    relatedTitle: '📚 訂房前必睇工具同攻略',
    relatedItems: [
      { path: 'blog/bali-accommodation-area-guide/', label: '🗺️ 峇里島五大住宿區域比較', desc: '庫塔、水明漾、長谷、烏布、努沙杜瓦點揀' },
      { path: 'blog/bali-hotel-booking-tips/', label: '💡 峇里島訂房慳錢 7 大貼士', desc: '訂房前必睇，慳返冤枉錢' },
      { path: 'bali-budget-calculator/', label: '💰 峇里島預算計算機', desc: '估算 5/7/10 日住宿同旅費' },
      { path: 'trip-planner/', label: '🧭 峇里島行程規劃工具', desc: '按日數同區域整個人化行程' },
    ],
    faqs: [
      { q: '第一次去峇里島住邊區最好？', a: '新手最推薦水明漾（Seminyak）同沙努爾（Sanur）。水明漾餐廳、酒吧、購物最集中，去邊都方便；沙努爾海灘平靜、節奏慢、最啱親子同長輩。想要衝浪文青氛圍揀長谷（Canggu），想要森林療癒揀烏布（Ubud）。詳細比較可以睇分區攻略。' },
      { q: '峇里島住酒店定 Villa 好？', a: '想要泳池、餐廳、Kids Club 等完整設施同服務，揀酒店或度假村；想要私隱、私人泳池、啱家庭或多人同遊，揀 Villa 更抵更自由。峇里島 Villa 性價比好高，一晚約 60～100 美元就有獨棟私人泳池。' },
      { q: '峇里島住宿一晚大概幾錢？', a: '抵玩乾淨嘅酒店約美金 25～50，中價精品酒店同 Villa 約美金 60～120，五星度假村同懸崖海景 Villa 就由美金 200 起。淡季（雨季 11～3 月）同早訂通常平啲。' },
      { q: '帶細路去峇里島住邊度好？', a: '建議揀有 Kids Club、淺水泳池或滑水梯嘅親子度假村，區域以努沙杜瓦、沙努爾、金巴蘭最安全方便。好多度假村提供四人房或兩大兩細免費入住。' },
      { q: '峇里島訂房點訂最抵？', a: '善用 Agoda／Booking 嘅會員價同限時優惠、避開長假同旺季、提早 1～2 個月訂，再比較有無早餐嘅價差。長住或多人同遊訂成棟 Villa 通常比酒店抵。' },
      { q: '峇里島嘅 Airbnb 民宿仲訂得嗎？', a: '2026 年印尼政府開始取締無合法牌照嘅民宿同 Villa，部分 Airbnb 房源面臨拆卸或停業風險。建議優先揀有合法營業牌照嘅酒店或正規 Villa，避免到埗後訂房被取消。' },
      { q: "峇里島住宿貴唔貴？", a: "以同等級嚟講，峇里島住宿比日本、香港平，同泰國、越南差唔多，但頂級度假村價錢差好遠。三至四星乾淨酒店多數一晚 25～60 美元；四至五星海景度假村約 150～400 美元；懸崖頂嘅頂級 Villa（例如 Bvlgari Resort Bali、Alila Villas Uluwatu）一晚可以去到 900 美元以上。雨季（11～3 月）同避開長假期通常可以慳三至四成。" },
      { q: "一個人去峇里島住邊度好？", a: "一個人旅行建議揀長谷（Canggu）或者水明漾（Seminyak）：治安相對好、行路就到嘅咖啡店同共享工作空間多，亦最容易識到其他旅人。想靜啲可以揀烏布（Ubud），瑜伽會館同 Retreat 型住宿好多。獨遊避免只訂偏僻嘅獨立 Villa，夜晚叫車唔方便，安全同交通成本都會高咗。" },
      { q: "峇里島有咩推介嘅私人泳池 Villa？", a: "想住獨立私人泳池，烏布（森林梯田景）、水明漾（近市區好行）、長谷（衝浪加咖啡店）係三個最主流嘅選擇。預算充足可以睇 Tanah Gajah、Viceroy Bali 呢類烏布名宿；想控制喺一晚 150 美元以內，長谷同水明漾嘅中價 Villa 選擇最多。多人同行訂成棟三至四房 Villa，夾埋計通常比訂酒店房更抵。" },
      { q: "峇里島最頂級嘅酒店有邊間？", a: "普遍公認嘅頂級名單包括烏魯瓦圖嘅 Bvlgari Resort Bali、Alila Villas Uluwatu，金巴蘭嘅 Four Seasons Bali at Jimbaran Bay 同 AYANA 系列，努沙杜瓦嘅 The Apurva Kempinski Bali、The St. Regis Bali，以及烏布嘅 Viceroy Bali、Capella Ubud。呢類房一晚多數 500～1,800 美元，旺季一定要提早幾個月訂。" },
      { q: "蜜月去峇里島住邊區好？", a: "蜜月最推介烏魯瓦圖同金巴蘭：懸崖同海灣日落景最靚，房型多數係附私人泳池嘅 Villa。想要森林私密感可以揀烏布，想兼顧海灘同酒店設施就揀努沙杜瓦。訂房時記得喺備註寫明蜜月，多數度假村會提供花瓣佈置或者迎賓小食。" },
    ],
  },
  'zh-cn': {
    title: `巴厘岛酒店推荐 ${SEO_YEAR}｜住哪个区好？8 大区域 {all} 间酒店 Villa 实测评比 - Go Bali Go`,
    h1: `${SEO_YEAR} 巴厘岛住宿推荐｜8 大区域 {all} 间酒店 Villa．{posts} 篇实测攻略`,
    picksH: "🏨 编辑精选：8 大区域 {n} 间高评分酒店 Villa",
    picksIntro: "每一间我们都写过评测或深度介绍：点酒店名看文章，或直接到 Agoda 查你日期的实时房价。只收录评论 200 则以上，按住客评分排序。",
    description: `巴厘岛住哪一区好？水明漾、乌布、长谷、乌鲁瓦图、努沙杜瓦、金巴兰、沙努尔、库塔分区精选 {all} 间酒店与私人泳池 Villa：亲子度假村、蜜月奢华、平价高 CP、订房省钱技巧一次看，${SEO_YEAR} 最新评测。`,
    ogDescription: `巴厘岛住哪一区好？8 大热门区域 {all} 间酒店与 Villa 精选：亲子、蜜月、奢华、平价与订房省钱攻略，${SEO_YEAR} 最新评测。`,
    pillarSlug: 'bali-accommodation-area-guide',
    pillarEyebrow: '选区必读 · 五大区域比较',
    pillarTitle: '不知道住哪一区？先看这篇分区比较',
    pillarText: '读「巴厘岛五大住宿区域比较」→',
    pillarDesc: '库塔、水明漾、长谷、乌布、努沙杜瓦——一篇看懂每区优缺点、适合谁、价位与交通。选对区域，是订房不踩雷的第一步。',
    introHtml: '巴厘岛这么大，第一次来最常卡关的就是「到底要住哪一区」。<strong>水明漾（Seminyak）</strong>时尚好逛、<strong>长谷（Canggu）</strong>冲浪文青、<strong>乌布（Ubud）</strong>森林疗愈、<strong>乌鲁瓦图（Uluwatu）</strong>悬崖海景，<strong>努沙杜瓦／金巴兰</strong>适合亲子与蜜月，<strong>库塔</strong>则最方便购物与机场过境。</p><p>这里依「分区」与「主题」整理了 100+ 篇<strong>巴厘岛住宿推荐</strong>，从一晚不到 30 美元的高 CP 值酒店，到悬崖无边际泳池的顶奢<strong>私人泳池 Villa</strong>，帮你快速锁定最适合的<strong>巴厘岛酒店</strong>与度假村。',
    relatedTitle: '📚 订房前必看工具与攻略',
    relatedItems: [
      { path: 'blog/bali-accommodation-area-guide/', label: '🗺️ 巴厘岛五大住宿区域比较', desc: '库塔、水明漾、长谷、乌布、努沙杜瓦怎么选' },
      { path: 'blog/bali-hotel-booking-tips/', label: '💡 巴厘岛订房省钱 7 大技巧', desc: '订房前必看，少花冤枉钱' },
      { path: 'bali-budget-calculator/', label: '💰 巴厘岛预算计算机', desc: '估算 5/7/10 天住宿与旅费' },
      { path: 'trip-planner/', label: '🧭 巴厘岛行程规划工具', desc: '依天数与区域产生个人化行程' },
    ],
    faqs: [
      { q: '第一次去巴厘岛住哪一区最好？', a: '新手最推荐水明漾（Seminyak）与沙努尔（Sanur）。水明漾餐厅、酒吧、购物最集中，到哪都方便；沙努尔海滩平静、步调慢、最适合亲子与长辈。想要冲浪文青氛围选长谷（Canggu），想要森林疗愈选乌布（Ubud）。详细比较可看分区攻略。' },
      { q: '巴厘岛住酒店还是 Villa 好？', a: '想要泳池、餐厅、Kids Club 等完整设施与服务，选酒店或度假村；想要私密空间、私人泳池、适合家庭或多人同游，选 Villa 更划算自由。巴厘岛 Villa 性价比很高，一晚约 60～100 美元就能有独栋私人泳池。' },
      { q: '巴厘岛住宿一晚大概多少钱？', a: '平价干净的酒店约美金 25～50，中价精品酒店与 Villa 约美金 60～120，五星度假村与悬崖海景 Villa 则从美金 200 起跳。淡季（雨季 11～3 月）与提早预订通常更便宜。' },
      { q: '带小孩去巴厘岛住哪里比较适合？', a: '建议选有 Kids Club、浅水泳池或滑水道的亲子度假村，区域以努沙杜瓦、沙努尔、金巴兰最安全方便。许多度假村提供四人房或两大两小免费入住方案。' },
      { q: '巴厘岛订房怎么订最省？', a: '善用 Agoda／Booking 的会员价与限时优惠、避开连假与旺季、提早 1～2 个月预订，并比较含早餐与否的价差。长住或多人同游订整栋 Villa 通常比酒店划算。' },
      { q: '巴厘岛的 Airbnb 民宿还能订吗？', a: '2026 年印尼政府开始取缔未取得合法执照的民宿与 Villa，部分 Airbnb 房源面临拆迁或停业风险。建议优先选择有合法营业执照的酒店或正规 Villa，避免抵达后订房被取消。' },
      { q: "巴厘岛住宿贵吗？", a: "同等级来说，巴厘岛住宿比日本便宜，和泰国、越南接近，但顶级度假村的价差很大。三到四星的干净酒店多在一晚 25～60 美元；四到五星海景度假村约 150～400 美元；悬崖顶的顶奢 Villa（如 Bvlgari Resort Bali、Alila Villas Uluwatu）一晚可以到 900 美元以上。雨季（11～3 月）和避开长假通常能省三到四成。" },
      { q: "一个人去巴厘岛住哪里好？", a: "一个人旅行建议选长谷（Canggu）或水明漾（Seminyak）：治安相对好、步行可达的咖啡馆和共享办公空间多，也最容易遇到其他旅行者。想安静疗愈可以选乌布（Ubud），瑜伽会馆和 Retreat 型住宿很多。独自旅行避免只订偏远的独栋 Villa，夜间叫车不方便，安全和交通成本都会变高。" },
      { q: "巴厘岛有哪些推荐的私人泳池 Villa？", a: "想住独栋私人泳池，乌布（丛林梯田景）、水明漾（近市区好逛）、长谷（冲浪加咖啡馆）是三个最主流的选择。预算充足可以看 Tanah Gajah、Viceroy Bali 这类乌布名宿；想控制在一晚 150 美元以内，长谷和水明漾的中价 Villa 选择最多。多人同行订整栋三到四房 Villa，分摊下来常常比订酒店房间更划算。" },
      { q: "巴厘岛最顶级的酒店有哪些？", a: "普遍公认的顶级名单包括乌鲁瓦图的 Bvlgari Resort Bali、Alila Villas Uluwatu，金巴兰的 Four Seasons Bali at Jimbaran Bay 与 AYANA 系列，努沙杜瓦的 The Apurva Kempinski Bali、The St. Regis Bali，以及乌布的 Viceroy Bali、Capella Ubud。这类房型一晚多在 500～1,800 美元，旺季务必提前几个月预订。" },
      { q: "蜜月去巴厘岛住哪个区好？", a: "蜜月最推荐乌鲁瓦图和金巴兰：悬崖和海湾日落景最好，房型多为带私人泳池的 Villa。想要丛林私密感可以选乌布，想兼顾海滩和酒店设施就选努沙杜瓦。订房时记得在备注里注明蜜月，多数度假村会提供花瓣布置或迎宾小点。" },
    ],
  },
  'en': {
    title: `Where to Stay in Bali ${SEO_YEAR}: 8 Best Areas & {all} Hotels and Villas Reviewed - Go Bali Go`,
    h1: `Where to Stay in Bali ${SEO_YEAR}: 8 Areas, {all} Hotels & Villas, {posts} Guides`,
    picksH: "🏨 Editor's Picks: {n} Top-Rated Hotels & Villas in 8 Areas",
    picksIntro: "We have reviewed or written in depth about every property below. Tap a name to read our review, or check live rates for your dates on Agoda. Only properties with 200+ reviews, sorted by guest rating.",
    description: `Where to stay in Bali? {all} reviewed hotels and private pool villas across Seminyak, Ubud, Canggu, Uluwatu, Nusa Dua, Jimbaran, Sanur & Kuta — family resorts, honeymoon luxury, budget value and money-saving booking tips. Updated for ${SEO_YEAR}.`,
    ogDescription: `Where to stay in Bali? {all} hotels & villas across 8 top areas — family, honeymoon, luxury, budget and booking tips. Updated for ${SEO_YEAR}.`,
    pillarSlug: 'bali-accommodation-area-guide',
    pillarEyebrow: 'Start here · Compare the 5 areas',
    pillarTitle: 'Not sure which area to stay in? Start with this comparison',
    pillarText: 'Read "Bali’s 5 Best Areas to Stay Compared" →',
    pillarDesc: 'Kuta, Seminyak, Canggu, Ubud, Nusa Dua — understand each area’s pros, cons, who it suits, price and transport. Choosing the right area is step one to booking without regret.',
    introHtml: 'Bali is big, and the question that trips up most first-timers is simply "which area should I stay in?" <strong>Seminyak</strong> is stylish and walkable, <strong>Canggu</strong> is surf-and-cafe cool, <strong>Ubud</strong> is jungle and wellness, <strong>Uluwatu</strong> has the clifftop ocean views, <strong>Nusa Dua and Jimbaran</strong> suit families and honeymooners, and <strong>Kuta</strong> is the most convenient for shopping and airport stopovers. </p><p>Below we’ve organised 100+ <strong>Bali accommodation</strong> guides by <strong>area</strong> and by <strong>theme</strong> — from value hotels under US$30 a night to clifftop infinity-pool <strong>private villas</strong> — to help you quickly find the right <strong>Bali hotel</strong> or resort.',
    relatedTitle: '📚 Tools & guides to read before you book',
    relatedItems: [
      { path: 'blog/bali-accommodation-area-guide/', label: '🗺️ Bali’s 5 Best Areas Compared', desc: 'Kuta, Seminyak, Canggu, Ubud, Nusa Dua — how to choose' },
      { path: 'blog/bali-hotel-booking-tips/', label: '💡 7 Bali Hotel Booking Money-Savers', desc: 'Read before you book' },
      { path: 'bali-budget-calculator/', label: '💰 Bali Budget Calculator', desc: 'Estimate accommodation & trip cost for 5/7/10 days' },
      { path: 'trip-planner/', label: '🧭 Bali Trip Planner', desc: 'Build a personalised plan by days and area' },
    ],
    faqs: [
      { q: 'Which area is best to stay in Bali for first-timers?', a: 'For first-timers, Seminyak and Sanur are the easiest picks. Seminyak has the densest mix of restaurants, bars and shopping; Sanur has a calm beach and slower pace, ideal for families and older travellers. Choose Canggu for a surf/cafe vibe, or Ubud for jungle and wellness. See our area comparison for details.' },
      { q: 'Should I stay in a hotel or a villa in Bali?', a: 'If you want pools, restaurants and kids’ clubs with full service, pick a hotel or resort. If you want privacy, your own pool and great value for families or groups, a villa is more flexible. Bali villas are excellent value — a private-pool villa can cost just US$60–100 a night.' },
      { q: 'How much does accommodation in Bali cost per night?', a: 'Clean budget hotels run about US$25–50, mid-range boutique hotels and villas about US$60–120, and five-star resorts or clifftop ocean-view villas from US$200 up. Low season (rainy season, Nov–Mar) and booking early are usually cheaper.' },
      { q: 'Where should I stay in Bali with kids?', a: 'Choose family resorts with a kids’ club, shallow pool or water slides; Nusa Dua, Sanur and Jimbaran are the safest, most convenient areas. Many resorts offer four-person rooms or free stays for two children.' },
      { q: 'How do I book Bali accommodation for the best price?', a: 'Use member rates and flash deals on Agoda/Booking, avoid public holidays and peak season, book 1–2 months ahead, and compare prices with and without breakfast. For long stays or groups, renting a whole villa often beats a hotel.' },
      { q: 'Can I still book Airbnb stays in Bali?', a: 'In 2026 the Indonesian government began cracking down on unlicensed guesthouses and villas, and some Airbnb listings face demolition or closure. Prefer hotels or licensed villas with a valid operating permit to avoid having your booking cancelled after arrival.' },
      { q: "Is accommodation in Bali expensive?", a: "Like for like, Bali is cheaper than Japan or Australia and similar to Thailand or Vietnam, but the top end varies hugely. Clean three- to four-star hotels mostly cost US$25–60 a night; four- to five-star ocean-view resorts around US$150–400; clifftop luxury villas such as Bvlgari Resort Bali or Alila Villas Uluwatu can top US$900. Travelling in the rainy season (November–March) and avoiding public holidays usually saves 30–40%." },
      { q: "Where should solo travellers stay in Bali?", a: "Canggu or Seminyak: they feel relatively safe, have plenty of cafes and coworking spaces within walking distance, and it is easy to meet other travellers. For something quieter, Ubud has lots of yoga and retreat-style stays. Avoid booking only a remote standalone villa when travelling alone: getting a ride at night is harder, and both safety and transport costs go up." },
      { q: "Which areas are best for a private pool villa in Bali?", a: "Ubud (jungle and rice-terrace views), Seminyak (close to restaurants and shops) and Canggu (surf and cafes) are the three main choices. With a bigger budget, look at Ubud classics such as Tanah Gajah or Viceroy Bali; to stay under about US$150 a night, Canggu and Seminyak have the widest choice of mid-range villas. For groups, a whole three- or four-bedroom villa often works out cheaper per person than hotel rooms." },
      { q: "What are the most luxurious hotels in Bali?", a: "The usual shortlist: Bvlgari Resort Bali and Alila Villas Uluwatu in Uluwatu; Four Seasons Bali at Jimbaran Bay and the AYANA resorts in Jimbaran; The Apurva Kempinski Bali and The St. Regis Bali in Nusa Dua; and Viceroy Bali and Capella Ubud in Ubud. Expect roughly US$500–1,800 a night, and book several months ahead for peak season." },
      { q: "Where should honeymooners stay in Bali?", a: "Uluwatu and Jimbaran are the top picks for clifftop and bay sunsets, and most rooms there are villas with private pools. Choose Ubud for jungle privacy, or Nusa Dua to combine a beach with full resort facilities. Mention your honeymoon in the booking notes; most resorts will add flower decorations or a welcome treat." },
    ],
  },
  'id': {
    title: `Rekomendasi Hotel & Penginapan di Bali ${SEO_YEAR}: 8 Area Terbaik & {all} Hotel dan Vila Diulas - Go Bali Go`,
    h1: `Penginapan di Bali ${SEO_YEAR}: 8 Area, {all} Hotel & Vila, {posts} Ulasan`,
    picksH: "🏨 Pilihan Editor: {n} Hotel & Vila Rating Tertinggi di 8 Area",
    picksIntro: "Setiap properti di bawah sudah kami ulas. Klik nama untuk membaca ulasan, atau cek harga langsung untuk tanggal Anda di Agoda. Hanya properti dengan 200+ ulasan, diurutkan menurut rating tamu.",
    description: `Cari hotel atau penginapan di Bali? {all} hotel dan vila kolam pribadi di Seminyak, Ubud, Canggu, Uluwatu, Nusa Dua, Jimbaran, Sanur & Kuta — resor keluarga, bulan madu mewah, pilihan hemat, dan tips hemat booking. Diperbarui untuk ${SEO_YEAR}.`,
    ogDescription: `Cari hotel atau penginapan di Bali? {all} hotel & vila di 8 area teratas — keluarga, bulan madu, mewah, hemat, dan tips booking. Update ${SEO_YEAR}.`,
    pillarSlug: 'bali-accommodation-area-guide',
    pillarEyebrow: 'Mulai di sini · Bandingkan 5 area',
    pillarTitle: 'Bingung pilih area? Mulai dari perbandingan ini',
    pillarText: 'Baca "Perbandingan 5 Area Terbaik untuk Menginap di Bali" →',
    pillarDesc: 'Kuta, Seminyak, Canggu, Ubud, Nusa Dua — pahami kelebihan, kekurangan, cocok untuk siapa, harga, dan transportasi tiap area. Memilih area yang tepat adalah langkah pertama booking tanpa menyesal.',
    introHtml: 'Bali itu luas, dan yang paling sering membingungkan pemula adalah "harus menginap di area mana?" <strong>Seminyak</strong> stylish dan mudah dijelajahi, <strong>Canggu</strong> bernuansa surfing dan kafe, <strong>Ubud</strong> hutan dan wellness, <strong>Uluwatu</strong> punya pemandangan laut dari tebing, <strong>Nusa Dua dan Jimbaran</strong> cocok untuk keluarga dan bulan madu, sedangkan <strong>Kuta</strong> paling praktis untuk belanja dan transit bandara. </p><p>Di bawah ini kami menyusun 100+ panduan <strong>akomodasi Bali</strong> berdasarkan <strong>area</strong> dan <strong>tema</strong> — dari hotel hemat di bawah US$30 per malam hingga <strong>vila kolam pribadi</strong> dengan infinity pool di tebing — agar kamu cepat menemukan <strong>hotel Bali</strong> atau resor yang tepat.',
    relatedTitle: '📚 Alat & panduan untuk dibaca sebelum booking',
    relatedItems: [
      { path: 'blog/bali-accommodation-area-guide/', label: '🗺️ 5 Area Terbaik Bali Dibandingkan', desc: 'Kuta, Seminyak, Canggu, Ubud, Nusa Dua — cara memilih' },
      { path: 'blog/bali-hotel-booking-tips/', label: '💡 7 Tips Hemat Booking Hotel Bali', desc: 'Baca sebelum booking' },
      { path: 'bali-budget-calculator/', label: '💰 Kalkulator Budget Bali', desc: 'Perkirakan biaya akomodasi & perjalanan 5/7/10 hari' },
      { path: 'trip-planner/', label: '🧭 Perencana Perjalanan Bali', desc: 'Susun rencana personal berdasarkan hari & area' },
    ],
    faqs: [
      { q: 'Area mana yang terbaik untuk menginap di Bali bagi pemula?', a: 'Untuk pemula, Seminyak dan Sanur adalah pilihan termudah. Seminyak punya konsentrasi restoran, bar, dan belanja terpadat; Sanur berpantai tenang dan berirama santai, ideal untuk keluarga dan lansia. Pilih Canggu untuk suasana surfing/kafe, atau Ubud untuk hutan dan wellness. Lihat perbandingan area kami untuk detailnya.' },
      { q: 'Lebih baik menginap di hotel atau vila di Bali?', a: 'Jika ingin kolam, restoran, dan kids club dengan layanan lengkap, pilih hotel atau resor. Jika ingin privasi, kolam sendiri, dan nilai terbaik untuk keluarga atau rombongan, vila lebih fleksibel. Vila Bali sangat worth it — vila kolam pribadi bisa hanya US$60–100 per malam.' },
      { q: 'Berapa biaya akomodasi di Bali per malam?', a: 'Hotel hemat yang bersih sekitar US$25–50, hotel butik dan vila kelas menengah sekitar US$60–120, dan resor bintang lima atau vila tepi tebing dari US$200 ke atas. Musim sepi (musim hujan, Nov–Mar) dan booking lebih awal biasanya lebih murah.' },
      { q: 'Di mana sebaiknya menginap di Bali bersama anak?', a: 'Pilih resor keluarga dengan kids club, kolam dangkal, atau seluncuran air; Nusa Dua, Sanur, dan Jimbaran adalah area paling aman dan praktis. Banyak resor menawarkan kamar untuk empat orang atau menginap gratis untuk dua anak.' },
      { q: 'Bagaimana cara booking akomodasi Bali dengan harga terbaik?', a: 'Manfaatkan harga member dan flash deal di Agoda/Booking, hindari hari libur dan musim ramai, pesan 1–2 bulan sebelumnya, dan bandingkan harga dengan/tanpa sarapan. Untuk menginap lama atau rombongan, menyewa satu vila utuh sering lebih hemat daripada hotel.' },
      { q: 'Apakah masih bisa booking Airbnb di Bali?', a: 'Pada 2026 pemerintah Indonesia mulai menertibkan guesthouse dan vila tanpa izin, dan sebagian listing Airbnb terancam dibongkar atau ditutup. Utamakan hotel atau vila berlisensi dengan izin usaha yang sah agar booking tidak dibatalkan setelah tiba.' },
      { q: "Apakah penginapan di Bali mahal?", a: "Untuk kelas yang sama, penginapan di Bali lebih murah daripada Jepang atau Singapura dan mirip dengan Thailand atau Vietnam, tapi kelas atasnya sangat bervariasi. Hotel bintang 3–4 yang bersih umumnya US$25–60 per malam; resor bintang 4–5 dengan pemandangan laut sekitar US$150–400; vila mewah di tebing seperti Bvlgari Resort Bali atau Alila Villas Uluwatu bisa lebih dari US$900. Datang di musim hujan (November–Maret) dan menghindari libur panjang biasanya lebih hemat 30–40%." },
      { q: "Menginap di mana kalau liburan sendiri ke Bali?", a: "Canggu atau Seminyak: relatif aman, banyak kafe dan coworking yang bisa dicapai jalan kaki, dan mudah bertemu pelancong lain. Kalau ingin lebih tenang, Ubud punya banyak penginapan yoga dan retreat. Saat sendirian, hindari hanya memesan vila terpencil: susah dapat kendaraan malam hari, dan biaya keamanan serta transportasi jadi lebih tinggi." },
      { q: "Area mana yang terbaik untuk vila kolam pribadi di Bali?", a: "Ubud (pemandangan hutan dan sawah), Seminyak (dekat restoran dan toko), dan Canggu (surfing dan kafe) adalah tiga pilihan utama. Dengan budget lebih besar, lihat vila terkenal di Ubud seperti Tanah Gajah atau Viceroy Bali; untuk di bawah sekitar US$150 per malam, Canggu dan Seminyak punya pilihan vila kelas menengah paling banyak. Untuk rombongan, menyewa vila 3–4 kamar utuh sering lebih murah per orang daripada kamar hotel." },
      { q: "Hotel paling mewah di Bali apa saja?", a: "Daftar yang biasa disebut: Bvlgari Resort Bali dan Alila Villas Uluwatu di Uluwatu; Four Seasons Bali at Jimbaran Bay dan resor AYANA di Jimbaran; The Apurva Kempinski Bali dan The St. Regis Bali di Nusa Dua; serta Viceroy Bali dan Capella Ubud di Ubud. Kisaran harganya sekitar US$500–1.800 per malam, dan untuk musim ramai pesan beberapa bulan sebelumnya." },
      { q: "Bulan madu di Bali sebaiknya menginap di area mana?", a: "Uluwatu dan Jimbaran paling direkomendasikan untuk sunset dari tebing dan teluk, dan sebagian besar kamarnya berupa vila dengan kolam pribadi. Pilih Ubud untuk privasi di tengah hutan, atau Nusa Dua untuk pantai sekaligus fasilitas resor lengkap. Tulis bahwa kalian berbulan madu di catatan pemesanan; kebanyakan resor akan memberi dekorasi bunga atau suguhan selamat datang." },
    ],
  },
};

// generic fallback：pillar / intro / related（依語言）
const GENERIC: Record<Lang, {
  pillarEyebrow: string; pillarTitle: string; pillarText: string; pillarDesc: string;
  intro: (label: string) => string;
  title: (label: string, count: number) => string;
  description: (label: string, count: number) => string;
  ogDescription: (label: string) => string;
  relatedTitle: string;
  relatedItems: RelatedItem[];
}> = {
  'zh-tw': {
    pillarEyebrow: '熱門推薦 · 終極指南', pillarTitle: '第一次去峇里島？從這裡開始',
    pillarText: `讀「${SEO_YEAR} 峇里島自由行終極指南」→`,
    pillarDesc: '26 項行前準備、現地實用知識、真實踩雷經驗與省錢技巧全收錄。一篇看完，新手變老手。',
    intro: (l) => `這裡集結了峇里島${l}相關的所有文章，持續更新最新資訊。`,
    title: (l, c) => `峇里島${l}｜${c} 篇完整攻略 - Go Bali Go`,
    description: (l, c) => `峇里島${l}相關文章完整收錄，${c} 篇深度攻略持續更新。`,
    ogDescription: (l) => `峇里島${l}相關文章完整收錄，持續更新。`,
    relatedTitle: '📚 相關實用工具',
    relatedItems: [
      { path: 'trip-planner/', label: '🗺️ 峇里島行程規劃工具', desc: '5分鐘產生個人化分區推薦' },
      { path: 'bali-budget-calculator/', label: '💰 峇里島預算計算機', desc: '估算 5/7/10 天需要多少預算' },
      { path: 'blog/category/住宿推薦/', label: '🏨 峇里島住宿推薦系列', desc: '全島最完整住宿精選' },
      { path: 'blog/category/峇里島分區攻略/', label: '📍 峇里島分區攻略系列', desc: '庫塔、水明漾、烏布、長谷全攻略' },
    ],
  },
  'zh-hk': {
    pillarEyebrow: '熱門推薦 · 終極指南', pillarTitle: '第一次去峇里島？由呢度開始',
    pillarText: `睇「${SEO_YEAR} 峇里島自由行終極指南」→`,
    pillarDesc: '26 項行前準備、現地實用知識、真實中伏經驗同慳錢貼士全收錄。一篇睇完，新手變老手。',
    intro: (l) => `呢度集合咗峇里島${l}相關嘅所有文章，持續更新最新資訊。`,
    title: (l, c) => `峇里島${l}｜${c} 篇完整攻略 - Go Bali Go`,
    description: (l, c) => `峇里島${l}相關文章完整收錄，${c} 篇深度攻略持續更新。`,
    ogDescription: (l) => `峇里島${l}相關文章完整收錄，持續更新。`,
    relatedTitle: '📚 相關實用工具',
    relatedItems: [
      { path: 'trip-planner/', label: '🗺️ 峇里島行程規劃工具', desc: '5分鐘整個人化分區推薦' },
      { path: 'bali-budget-calculator/', label: '💰 峇里島預算計算機', desc: '估算 5/7/10 日要幾多預算' },
      { path: 'blog/category/住宿推薦/', label: '🏨 峇里島住宿推薦系列', desc: '全島最完整住宿精選' },
      { path: 'blog/category/峇里島分區攻略/', label: '📍 峇里島分區攻略系列', desc: '庫塔、水明漾、烏布、長谷全攻略' },
    ],
  },
  'zh-cn': {
    pillarEyebrow: '热门推荐 · 终极指南', pillarTitle: '第一次去巴厘岛？从这里开始',
    pillarText: `读「${SEO_YEAR} 巴厘岛自由行终极指南」→`,
    pillarDesc: '26 项行前准备、现地实用知识、真实踩雷经验与省钱技巧全收录。一篇看完，新手变老手。',
    intro: (l) => `这里集结了巴厘岛${l}相关的所有文章，持续更新最新资讯。`,
    title: (l, c) => `巴厘岛${l}｜${c} 篇完整攻略 - Go Bali Go`,
    description: (l, c) => `巴厘岛${l}相关文章完整收录，${c} 篇深度攻略持续更新。`,
    ogDescription: (l) => `巴厘岛${l}相关文章完整收录，持续更新。`,
    relatedTitle: '📚 相关实用工具',
    relatedItems: [
      { path: 'trip-planner/', label: '🗺️ 巴厘岛行程规划工具', desc: '5分钟产生个人化分区推荐' },
      { path: 'bali-budget-calculator/', label: '💰 巴厘岛预算计算机', desc: '估算 5/7/10 天需要多少预算' },
      { path: 'blog/category/住宿推薦/', label: '🏨 巴厘岛住宿推荐系列', desc: '全岛最完整住宿精选' },
      { path: 'blog/category/峇里島分區攻略/', label: '📍 巴厘岛分区攻略系列', desc: '库塔、水明漾、乌布、长谷全攻略' },
    ],
  },
  'en': {
    pillarEyebrow: 'Editor’s pick · Ultimate guide', pillarTitle: 'First time in Bali? Start here',
    pillarText: `Read "The Ultimate ${SEO_YEAR} Bali Travel Guide" →`,
    pillarDesc: '26 pre-trip essentials, on-the-ground know-how, real pitfalls and money-saving tips — everything in one read to take you from newbie to pro.',
    intro: (l) => `Every article on Bali ${l}, gathered in one place and kept up to date.`,
    title: (l, c) => `Bali ${l} | ${c} In-Depth Guides - Go Bali Go`,
    description: (l, c) => `A complete library of Bali ${l} articles — ${c} in-depth guides, continuously updated.`,
    ogDescription: (l) => `A complete library of Bali ${l} articles, continuously updated.`,
    relatedTitle: '📚 Handy tools',
    relatedItems: [
      { path: 'trip-planner/', label: '🗺️ Bali Trip Planner', desc: 'Personalised area picks in 5 minutes' },
      { path: 'bali-budget-calculator/', label: '💰 Bali Budget Calculator', desc: 'Estimate the cost of a 5/7/10-day trip' },
      { path: `blog/category/${CAT_SLUG_EN['住宿推薦']}/`, label: '🏨 Bali Accommodation Guides', desc: 'The island’s most complete stay picks' },
      { path: `blog/category/${CAT_SLUG_EN['峇里島分區攻略']}/`, label: '📍 Bali Area Guides', desc: 'Kuta, Seminyak, Ubud, Canggu and more' },
    ],
  },
  'id': {
    pillarEyebrow: 'Pilihan editor · Panduan utama', pillarTitle: 'Pertama kali ke Bali? Mulai di sini',
    pillarText: `Baca "Panduan Lengkap Wisata Bali ${SEO_YEAR}" →`,
    pillarDesc: '26 persiapan sebelum berangkat, pengetahuan praktis di lokasi, jebakan nyata, dan tips hemat — semua dalam satu bacaan, dari pemula jadi mahir.',
    intro: (l) => `Semua artikel ${l} Bali, terkumpul di satu tempat dan terus diperbarui.`,
    title: (l, c) => `${l} Bali | ${c} Panduan Lengkap - Go Bali Go`,
    description: (l, c) => `Koleksi lengkap artikel ${l} Bali — ${c} panduan mendalam, terus diperbarui.`,
    ogDescription: (l) => `Koleksi lengkap artikel ${l} Bali, terus diperbarui.`,
    relatedTitle: '📚 Alat berguna',
    relatedItems: [
      { path: 'trip-planner/', label: '🗺️ Perencana Perjalanan Bali', desc: 'Rekomendasi area personal dalam 5 menit' },
      { path: 'bali-budget-calculator/', label: '💰 Kalkulator Budget Bali', desc: 'Perkirakan biaya perjalanan 5/7/10 hari' },
      { path: `blog/category/${CAT_SLUG_ID['住宿推薦']}/`, label: '🏨 Panduan Akomodasi Bali', desc: 'Pilihan menginap terlengkap di pulau ini' },
      { path: `blog/category/${CAT_SLUG_ID['峇里島分區攻略']}/`, label: '📍 Panduan Area Bali', desc: 'Kuta, Seminyak, Ubud, Canggu, dan lainnya' },
    ],
  },
};

// ── 峇里島分區攻略：依區域自動分組（slug 關鍵字，新文章自動歸區）＋各語言文案 ─────────
const AREA_GROUP_RULES: { key: string; emoji: string; re: RegExp }[] = [
  { key: 'start', emoji: '🧭', re: /^(bali-accommodation-area-guide|bali-top-attractions-guide|bali-top-500-attractions)$/ },
  { key: 'kuta', emoji: '🛍️', re: /kuta|legian/ },
  { key: 'seminyak', emoji: '🍸', re: /seminyak/ },
  { key: 'canggu', emoji: '🏄', re: /canggu|nuanu/ },
  { key: 'ubud', emoji: '🌿', re: /ubud/ },
  { key: 'uluwatu', emoji: '🌊', re: /uluwatu|bukit/ },
  { key: 'jimbaran', emoji: '🦞', re: /jimbaran/ },
  { key: 'nusadua', emoji: '🏝️', re: /nusa-dua/ },
  { key: 'sanur', emoji: '🐢', re: /sanur/ },
  { key: 'denpasar', emoji: '🏛️', re: /denpasar/ },
  { key: 'eastnorth', emoji: '🌋', re: /east|amed|tulamben|north|batur/ },
  { key: 'islands', emoji: '⛵', re: /nusa-penida|lembongan|gili|komodo|island-hopping/ },
];
const AREA_FEATURED = ['bali-accommodation-area-guide', 'kuta-guide', 'seminyak-guide', 'canggu-guide', 'ubud-guide', 'uluwatu-guide', 'jimbaran-guide', 'nusa-dua-guide', 'sanur-guide', 'nusa-penida-guide'];

type RichStrings = Omit<ResolvedConfig, 'groups' | 'featuredSlugs' | 'isRich' | 'areaTable' | 'title' | 'h1' | 'description'> & {
  names: Record<string, string>;
  title: (n: number) => string; h1: (n: number) => string; description: string;
};

const AREA_GUIDE: Record<Lang, RichStrings> = {
  'zh-tw': {
    title: (n) => `峇里島分區攻略 ${SEO_YEAR}｜庫塔、水明漾、長谷、烏布、烏魯瓦圖怎麼玩？${n} 篇區域指南 - Go Bali Go`,
    h1: (n) => `峇里島分區攻略 ${SEO_YEAR}｜${n} 篇區域旅遊指南`,
    description: `峇里島各區怎麼玩、住哪區好？庫塔、水明漾、長谷、烏布、烏魯瓦圖、金巴蘭、努沙杜瓦、沙努爾，到佩尼達島、吉利群島，依區域整理景點、美食、交通與住宿攻略，${SEO_YEAR} 持續更新。`,
    ogDescription: `庫塔、水明漾、長谷、烏布、烏魯瓦圖到離島，依區域整理的峇里島景點、美食與住宿攻略，${SEO_YEAR} 持續更新。`,
    pillarSlug: 'bali-accommodation-area-guide',
    pillarEyebrow: '選區必讀 · 五大區域比較',
    pillarTitle: '還沒決定住哪區？先看這篇',
    pillarText: '讀「峇里島五大住宿區域比較」→',
    pillarDesc: '庫塔、水明漾、長谷、烏布、努沙杜瓦各適合誰、價位多少、離機場多遠，一篇看懂再排行程。',
    introHtml: '峇里島每一區的個性差很多：<strong>庫塔</strong>離機場最近、好買好逛；<strong>水明漾</strong>餐廳酒吧最密集；<strong>長谷</strong>是衝浪客和數位遊牧的大本營；<strong>烏布</strong>有梯田、森林和藝術；<strong>烏魯瓦圖</strong>看斷崖夕陽；<strong>金巴蘭</strong>吃海鮮燒烤；<strong>努沙杜瓦、沙努爾</strong>海浪平靜，最適合親子。離島則有<strong>佩尼達島、藍夢島、吉利群島</strong>。下面依區域整理每一區的景點、美食、交通與住宿攻略，排行程時直接挑區域看就好。',
    relatedTitle: '📚 排行程好用工具',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 峇里島行程規劃工具', desc: '依天數與興趣產生分區行程' },
      { path: 'map/', label: '🗺️ 峇里島地圖', desc: '各區景點、餐廳位置一次看' },
      { path: 'blog/category/住宿推薦/', label: '🏨 峇里島住宿推薦', desc: '8 大區域飯店與 Villa 精選' },
      { path: 'bali-budget-calculator/', label: '💰 峇里島預算計算機', desc: '估算 5/7/10 天要多少錢' },
    ],
    faqs: [
      { q: '第一次去峇里島要住哪一區？', a: '想方便購物、離機場近選庫塔或水明漾；想要海灘慢活、帶小孩選沙努爾或努沙杜瓦；想要梯田森林、文化體驗選烏布。很多人會把行程拆成「海邊 3～4 晚＋烏布 2～3 晚」，兩種氣氛都能體驗。' },
      { q: '峇里島各區之間交通要多久？', a: '峇里島南部塞車嚴重，距離不遠也常花很久。以機場出發為例：庫塔約 15～20 分鐘、水明漾約 30～45 分鐘、長谷與烏魯瓦圖約 45～60 分鐘、烏布約 1～1.5 小時。尖峰時段要再多抓時間，跨區移動建議包車或用 Gojek／Grab。' },
      { q: '烏布和長谷差在哪？', a: '烏布在內陸，主打梯田、森林、瑜伽、藝術與傳統文化，沒有海灘；長谷在西海岸，以衝浪、海灘俱樂部、咖啡廳和數位遊牧聞名，氣氛年輕熱鬧。' },
      { q: '佩尼達島、藍夢島值得去嗎？怎麼去？', a: '值得。佩尼達島有精靈墜崖等經典斷崖海景，藍夢島適合浮潛與悠閒住一晚。從沙努爾搭快艇約 30～45 分鐘，可一日遊，但佩尼達島路況差、景點分散，時間充裕建議住一晚。' },
    ],
    names: { start: '新手先看：選區與全島景點', kuta: '庫塔 Kuta', seminyak: '水明漾 Seminyak', canggu: '長谷 Canggu', ubud: '烏布 Ubud', uluwatu: '烏魯瓦圖・武吉半島', jimbaran: '金巴蘭 Jimbaran', nusadua: '努沙杜瓦 Nusa Dua', sanur: '沙努爾 Sanur', denpasar: '登巴薩 Denpasar', eastnorth: '東部・北部・火山', islands: '離島：佩尼達、藍夢、吉利、科摩多' },
  },
  'zh-hk': {
    title: (n) => `峇里島分區攻略 ${SEO_YEAR}｜庫塔、水明漾、長谷、烏布、烏魯瓦圖點玩？${n} 篇區域指南 - Go Bali Go`,
    h1: (n) => `峇里島分區攻略 ${SEO_YEAR}｜${n} 篇區域旅遊指南`,
    description: `峇里島每區點玩、住邊區好？庫塔、水明漾、長谷、烏布、烏魯瓦圖、金巴蘭、努沙杜瓦、沙努爾，到佩尼達島、吉利群島，按區域整理景點、美食、交通同住宿攻略，${SEO_YEAR} 持續更新。`,
    ogDescription: `庫塔、水明漾、長谷、烏布、烏魯瓦圖到離島，按區域整理嘅峇里島景點、美食同住宿攻略，${SEO_YEAR} 持續更新。`,
    pillarSlug: 'bali-accommodation-area-guide',
    pillarEyebrow: '揀區必讀 · 五大區域比較',
    pillarTitle: '未決定住邊區？先睇呢篇',
    pillarText: '睇「峇里島五大住宿區域比較」→',
    pillarDesc: '庫塔、水明漾、長谷、烏布、努沙杜瓦各啱邊類人、價位幾多、離機場幾遠，一篇睇晒先排行程。',
    introHtml: '峇里島每一區嘅性格差好遠：<strong>庫塔</strong>離機場最近、好買好行；<strong>水明漾</strong>餐廳酒吧最密集；<strong>長谷</strong>係衝浪客同數碼遊牧嘅大本營；<strong>烏布</strong>有梯田、森林同藝術；<strong>烏魯瓦圖</strong>睇斷崖日落；<strong>金巴蘭</strong>食海鮮燒烤；<strong>努沙杜瓦、沙努爾</strong>海浪平靜，最啱親子。離島就有<strong>佩尼達島、藍夢島、吉利群島</strong>。下面按區域整理每區嘅景點、美食、交通同住宿攻略，排行程時直接揀區域睇就得。',
    relatedTitle: '📚 排行程實用工具',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 峇里島行程規劃工具', desc: '按日數同興趣整分區行程' },
      { path: 'map/', label: '🗺️ 峇里島地圖', desc: '各區景點、餐廳位置一次睇' },
      { path: 'blog/category/住宿推薦/', label: '🏨 峇里島住宿推薦', desc: '8 大區域酒店同 Villa 精選' },
      { path: 'bali-budget-calculator/', label: '💰 峇里島預算計算機', desc: '估算 5/7/10 日要幾多錢' },
    ],
    faqs: [
      { q: '第一次去峇里島住邊區好？', a: '想方便購物、近機場揀庫塔或水明漾；想海灘慢活、帶小朋友揀沙努爾或努沙杜瓦；想要梯田森林、文化體驗揀烏布。好多人會將行程拆做「海邊 3～4 晚＋烏布 2～3 晚」，兩種氣氛都體驗到。' },
      { q: '峇里島各區之間交通要幾耐？', a: '峇里島南部塞車好嚴重，距離唔遠都成日要好耐。由機場出發：庫塔約 15～20 分鐘、水明漾約 30～45 分鐘、長谷同烏魯瓦圖約 45～60 分鐘、烏布約 1～1.5 小時。繁忙時間要預多啲時間，跨區移動建議包車或者用 Gojek／Grab。' },
      { q: '烏布同長谷有咩分別？', a: '烏布喺內陸，主打梯田、森林、瑜伽、藝術同傳統文化，冇海灘；長谷喺西岸，以衝浪、海灘俱樂部、咖啡店同數碼遊牧出名，氣氛年輕熱鬧。' },
      { q: '佩尼達島、藍夢島值唔值得去？點去？', a: '值得。佩尼達島有精靈墜崖等經典斷崖海景，藍夢島啱浮潛同悠閒住一晚。由沙努爾搭快艇約 30～45 分鐘，可以即日來回，但佩尼達島路況差、景點分散，時間充裕建議住一晚。' },
    ],
    names: { start: '新手先睇：揀區同全島景點', kuta: '庫塔 Kuta', seminyak: '水明漾 Seminyak', canggu: '長谷 Canggu', ubud: '烏布 Ubud', uluwatu: '烏魯瓦圖・武吉半島', jimbaran: '金巴蘭 Jimbaran', nusadua: '努沙杜瓦 Nusa Dua', sanur: '沙努爾 Sanur', denpasar: '登巴薩 Denpasar', eastnorth: '東部・北部・火山', islands: '離島：佩尼達、藍夢、吉利、科摩多' },
  },
  'zh-cn': {
    title: (n) => `巴厘岛分区攻略 ${SEO_YEAR}｜库塔、水明漾、长谷、乌布、乌鲁瓦图怎么玩？${n} 篇区域指南 - Go Bali Go`,
    h1: (n) => `巴厘岛分区攻略 ${SEO_YEAR}｜${n} 篇区域旅游指南`,
    description: `巴厘岛各区怎么玩、住哪个区好？库塔、水明漾、长谷（仓古）、乌布、乌鲁瓦图、金巴兰、努沙杜瓦、沙努尔，到佩尼达岛、吉利群岛，按区域整理景点、美食、交通与住宿攻略，${SEO_YEAR} 持续更新。`,
    ogDescription: `库塔、水明漾、长谷、乌布、乌鲁瓦图到离岛，按区域整理的巴厘岛景点、美食与住宿攻略，${SEO_YEAR} 持续更新。`,
    pillarSlug: 'bali-accommodation-area-guide',
    pillarEyebrow: '选区必读 · 五大区域比较',
    pillarTitle: '还没决定住哪个区？先看这篇',
    pillarText: '读「巴厘岛五大住宿区域比较」→',
    pillarDesc: '库塔、水明漾、长谷、乌布、努沙杜瓦各适合谁、价位多少、离机场多远，一篇看懂再排行程。',
    introHtml: '巴厘岛每一区的个性差别很大：<strong>库塔</strong>离机场最近、好买好逛；<strong>水明漾</strong>餐厅酒吧最密集；<strong>长谷（仓古）</strong>是冲浪客和数字游民的大本营；<strong>乌布</strong>有梯田、森林和艺术；<strong>乌鲁瓦图</strong>看断崖日落；<strong>金巴兰</strong>吃海鲜烧烤；<strong>努沙杜瓦、沙努尔</strong>海浪平静，最适合亲子。离岛则有<strong>佩尼达岛、蓝梦岛、吉利群岛</strong>。下面按区域整理每一区的景点、美食、交通与住宿攻略，排行程时直接挑区域看就好。',
    relatedTitle: '📚 排行程好用工具',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 巴厘岛行程规划工具', desc: '按天数与兴趣生成分区行程' },
      { path: 'map/', label: '🗺️ 巴厘岛地图', desc: '各区景点、餐厅位置一次看' },
      { path: 'blog/category/住宿推薦/', label: '🏨 巴厘岛住宿推荐', desc: '8 大区域酒店与 Villa 精选' },
      { path: 'bali-budget-calculator/', label: '💰 巴厘岛预算计算器', desc: '估算 5/7/10 天要多少钱' },
    ],
    faqs: [
      { q: '第一次去巴厘岛住哪个区好？', a: '想方便购物、离机场近选库塔或水明漾；想要海滩慢生活、带孩子选沙努尔或努沙杜瓦；想要梯田森林、文化体验选乌布。很多人会把行程拆成「海边 3～4 晚＋乌布 2～3 晚」，两种氛围都能体验。' },
      { q: '巴厘岛各区之间交通要多久？', a: '巴厘岛南部堵车严重，距离不远也常要很久。从机场出发：库塔约 15～20 分钟、水明漾约 30～45 分钟、长谷与乌鲁瓦图约 45～60 分钟、乌布约 1～1.5 小时。高峰时段要多预留时间，跨区移动建议包车或用 Gojek／Grab。' },
      { q: '乌布和长谷有什么区别？', a: '乌布在内陆，主打梯田、森林、瑜伽、艺术与传统文化，没有海滩；长谷在西海岸，以冲浪、海滩俱乐部、咖啡馆和数字游民闻名，氛围年轻热闹。' },
      { q: '佩尼达岛、蓝梦岛值得去吗？怎么去？', a: '值得。佩尼达岛有精灵坠崖等经典断崖海景，蓝梦岛适合浮潜与悠闲住一晚。从沙努尔坐快艇约 30～45 分钟，可以一日游，但佩尼达岛路况差、景点分散，时间充裕建议住一晚。' },
    ],
    names: { start: '新手先看：选区与全岛景点', kuta: '库塔 Kuta', seminyak: '水明漾 Seminyak', canggu: '长谷 Canggu', ubud: '乌布 Ubud', uluwatu: '乌鲁瓦图・武吉半岛', jimbaran: '金巴兰 Jimbaran', nusadua: '努沙杜瓦 Nusa Dua', sanur: '沙努尔 Sanur', denpasar: '登巴萨 Denpasar', eastnorth: '东部・北部・火山', islands: '离岛：佩尼达、蓝梦、吉利、科莫多' },
  },
  'en': {
    title: (n) => `Bali Area Guide ${SEO_YEAR}: Kuta, Seminyak, Canggu, Ubud, Uluwatu & More (${n} Guides) - Go Bali Go`,
    h1: (n) => `Bali Area Guide ${SEO_YEAR}: ${n} Guides, Area by Area`,
    description: `Which part of Bali suits you? Area-by-area guides to Kuta, Seminyak, Canggu, Ubud, Uluwatu, Jimbaran, Nusa Dua, Sanur and the islands (Nusa Penida, Gili): things to do, food, getting around and where to stay, updated for ${SEO_YEAR}.`,
    ogDescription: `Area-by-area Bali guides: Kuta, Seminyak, Canggu, Ubud, Uluwatu and the islands. Things to do, food and where to stay, updated for ${SEO_YEAR}.`,
    pillarSlug: 'bali-accommodation-area-guide',
    pillarEyebrow: 'Read first · 5 areas compared',
    pillarTitle: 'Not sure which area to base yourself in?',
    pillarText: 'Read "Bali’s 5 Best Areas to Stay, Compared" →',
    pillarDesc: 'Kuta, Seminyak, Canggu, Ubud and Nusa Dua side by side: who each area suits, typical prices and how far it is from the airport.',
    introHtml: 'Every part of Bali has its own character. <strong>Kuta</strong> is closest to the airport and best for shopping; <strong>Seminyak</strong> has the densest mix of restaurants and bars; <strong>Canggu</strong> is the surf and digital-nomad hub; <strong>Ubud</strong> is rice terraces, jungle and art; <strong>Uluwatu</strong> is clifftop sunsets; <strong>Jimbaran</strong> is seafood on the sand; <strong>Nusa Dua and Sanur</strong> have calm water that suits families. Offshore you have <strong>Nusa Penida, Nusa Lembongan and the Gili Islands</strong>. The guides below are grouped by area, so you can jump straight to the part of the island you are planning.',
    relatedTitle: '📚 Trip-planning tools',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 Bali Trip Planner', desc: 'An area-by-area itinerary for your days and interests' },
      { path: 'map/', label: '🗺️ Bali Maps', desc: 'Sights and restaurants for each area on a map' },
      { path: `blog/category/${CAT_SLUG_EN['住宿推薦']}/`, label: '🏨 Where to Stay in Bali', desc: 'Top-rated hotels and villas in 8 areas' },
      { path: 'bali-budget-calculator/', label: '💰 Bali Budget Calculator', desc: 'Estimate a 5/7/10-day trip' },
    ],
    faqs: [
      { q: 'Which area of Bali is best for first-timers?', a: 'For shopping and a short airport transfer, pick Kuta or Seminyak. For calm beaches and travelling with kids, pick Sanur or Nusa Dua. For rice terraces, jungle and culture, pick Ubud. Many visitors split the trip: 3–4 nights by the beach and 2–3 nights in Ubud.' },
      { q: 'How long does it take to travel between areas in Bali?', a: 'Traffic in south Bali is heavy, so short distances can take a while. From the airport, allow about 15–20 minutes to Kuta, 30–45 minutes to Seminyak, 45–60 minutes to Canggu or Uluwatu, and 1–1.5 hours to Ubud, more at peak times. A private driver or Gojek/Grab is the easiest way to move between areas.' },
      { q: 'What is the difference between Ubud and Canggu?', a: 'Ubud is inland: rice terraces, jungle, yoga, art and traditional culture, with no beach. Canggu is on the west coast and known for surfing, beach clubs, cafes and digital nomads, with a younger, livelier feel.' },
      { q: 'Are Nusa Penida and Nusa Lembongan worth visiting, and how do I get there?', a: 'Yes. Nusa Penida has the famous clifftop views such as Kelingking, and Nusa Lembongan is good for snorkelling and a relaxed overnight stay. Fast boats from Sanur take about 30–45 minutes. A day trip works, but Penida’s roads are rough and sights are spread out, so stay a night if you can.' },
    ],
    names: { start: 'Start here: choosing an area & top sights', kuta: 'Kuta', seminyak: 'Seminyak', canggu: 'Canggu', ubud: 'Ubud', uluwatu: 'Uluwatu & the Bukit', jimbaran: 'Jimbaran', nusadua: 'Nusa Dua', sanur: 'Sanur', denpasar: 'Denpasar', eastnorth: 'East & North Bali, volcanoes', islands: 'Islands: Nusa Penida, Lembongan, Gili, Komodo' },
  },
  'id': {
    title: (n) => `Panduan Area Bali ${SEO_YEAR}: Kuta, Seminyak, Canggu, Ubud, Uluwatu & Lainnya (${n} Panduan) - Go Bali Go`,
    h1: (n) => `Panduan Area Bali ${SEO_YEAR}: ${n} Panduan per Kawasan`,
    description: `Area Bali mana yang cocok untukmu? Panduan per kawasan: Kuta, Seminyak, Canggu, Ubud, Uluwatu, Jimbaran, Nusa Dua, Sanur sampai Nusa Penida dan Gili — tempat wisata, kuliner, transportasi, dan tempat menginap, diperbarui ${SEO_YEAR}.`,
    ogDescription: `Panduan Bali per kawasan: Kuta, Seminyak, Canggu, Ubud, Uluwatu sampai pulau-pulau sekitarnya. Tempat wisata, kuliner, dan penginapan, diperbarui ${SEO_YEAR}.`,
    pillarSlug: 'bali-accommodation-area-guide',
    pillarEyebrow: 'Wajib baca · 5 area dibandingkan',
    pillarTitle: 'Belum tahu mau menginap di area mana?',
    pillarText: 'Baca "Perbandingan 5 Area Menginap Terbaik di Bali" →',
    pillarDesc: 'Kuta, Seminyak, Canggu, Ubud, dan Nusa Dua dibandingkan: cocok untuk siapa, kisaran harga, dan jarak dari bandara.',
    introHtml: 'Setiap kawasan di Bali punya karakter sendiri. <strong>Kuta</strong> paling dekat bandara dan enak untuk belanja; <strong>Seminyak</strong> paling padat restoran dan bar; <strong>Canggu</strong> pusat peselancar dan digital nomad; <strong>Ubud</strong> sawah terasering, hutan, dan seni; <strong>Uluwatu</strong> sunset dari tebing; <strong>Jimbaran</strong> seafood bakar di pantai; <strong>Nusa Dua dan Sanur</strong> ombaknya tenang, cocok untuk keluarga. Di seberang laut ada <strong>Nusa Penida, Nusa Lembongan, dan Kepulauan Gili</strong>. Panduan di bawah dikelompokkan per kawasan, jadi kamu bisa langsung buka area yang sedang kamu rencanakan.',
    relatedTitle: '📚 Alat untuk menyusun itinerary',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 Perencana Perjalanan Bali', desc: 'Itinerary per kawasan sesuai hari dan minatmu' },
      { path: 'map/', label: '🗺️ Peta Bali', desc: 'Lokasi tempat wisata dan restoran per kawasan' },
      { path: `blog/category/${CAT_SLUG_ID['住宿推薦']}/`, label: '🏨 Rekomendasi Penginapan Bali', desc: 'Hotel dan vila pilihan di 8 kawasan' },
      { path: 'bali-budget-calculator/', label: '💰 Kalkulator Budget Bali', desc: 'Perkirakan biaya 5/7/10 hari' },
    ],
    faqs: [
      { q: 'Area mana di Bali yang paling cocok untuk pertama kali?', a: 'Untuk belanja dan dekat bandara, pilih Kuta atau Seminyak. Untuk pantai tenang dan liburan bersama anak, pilih Sanur atau Nusa Dua. Untuk sawah, hutan, dan budaya, pilih Ubud. Banyak wisatawan membagi perjalanan: 3–4 malam di pantai dan 2–3 malam di Ubud.' },
      { q: 'Berapa lama perjalanan antar kawasan di Bali?', a: 'Lalu lintas di Bali selatan padat, jadi jarak dekat pun bisa lama. Dari bandara: Kuta sekitar 15–20 menit, Seminyak 30–45 menit, Canggu atau Uluwatu 45–60 menit, Ubud 1–1,5 jam, lebih lama di jam sibuk. Sewa mobil dengan sopir atau Gojek/Grab paling praktis untuk pindah kawasan.' },
      { q: 'Apa beda Ubud dan Canggu?', a: 'Ubud ada di pedalaman: sawah terasering, hutan, yoga, seni, dan budaya tradisional, tanpa pantai. Canggu di pesisir barat, terkenal dengan selancar, beach club, kafe, dan digital nomad, suasananya muda dan ramai.' },
      { q: 'Apakah Nusa Penida dan Nusa Lembongan layak dikunjungi? Bagaimana ke sana?', a: 'Layak. Nusa Penida punya pemandangan tebing terkenal seperti Kelingking, sedangkan Nusa Lembongan cocok untuk snorkeling dan menginap santai. Fast boat dari Sanur sekitar 30–45 menit. Bisa sehari pulang-pergi, tapi jalan di Penida rusak dan objek wisatanya berjauhan, jadi sebaiknya menginap semalam.' },
    ],
    names: { start: 'Mulai di sini: memilih area & tempat wisata utama', kuta: 'Kuta', seminyak: 'Seminyak', canggu: 'Canggu', ubud: 'Ubud', uluwatu: 'Uluwatu & Bukit', jimbaran: 'Jimbaran', nusadua: 'Nusa Dua', sanur: 'Sanur', denpasar: 'Denpasar', eastnorth: 'Bali Timur & Utara, gunung berapi', islands: 'Pulau: Nusa Penida, Lembongan, Gili, Komodo' },
  },
};

// 依 slug 關鍵字自動分組的富設定（分區攻略、家庭親子）；沒歸到組的文章會補進「更多文章」
function groupedConfig(strings: RichStrings, rules: { key: string; emoji: string; re: RegExp }[], featured: string[], count: number, allSlugs: string[]): ResolvedConfig {
  const { names, title, h1, ...s } = strings;
  const taken = new Set<string>();
  const groups = rules.map(r => {
    const slugs = allSlugs.filter(sl => !taken.has(sl) && r.re.test(sl));
    slugs.forEach(sl => taken.add(sl));
    return { key: r.key, emoji: r.emoji, name: names[r.key], slugs };
  }).filter(g => g.slugs.length > 0);
  return { ...s, title: title(count), h1: h1(count), groups, featuredSlugs: featured.filter(sl => allSlugs.includes(sl)), isRich: true };
}

// ── 家庭親子：依主題自動分組（slug 關鍵字，順序即優先序）＋各語言文案 ─────────
const FAMILY_GROUP_RULES: { key: string; emoji: string; re: RegExp }[] = [
  { key: 'start', emoji: '🧭', re: /^(family|top-10-kids-attractions-in-bali|bali-family-travel-tips|bali-travel-with-kids-faq|bali-family-travel-guide-2|bali-nanny-hiring-guide)$/ },
  { key: 'animals', emoji: '🦁', re: /safari|zoo|reptile|marine-park|alpaca|farm|pet-|kids-education|varuna/i },
  { key: 'stay', emoji: '🏨', re: /resort|kids-club|room|villa|westin/ },
  { key: 'water', emoji: '💦', re: /waterbom|water-park|mookiland|tubing/ },
  { key: 'indoor', emoji: '🌧️', re: /indoor|playground|peek-a-boo|milky|trans-studio|clip-n-climb|jungle-kids|magic-garden/ },
  { key: 'areas', emoji: '📍', re: /ubud|sanur|seminyak|nusa-dua|canggu/ },
  { key: 'trips', emoji: '📝', re: /itinerary|trip|summer|highlights/ },
  { key: 'elderly', emoji: '👵', re: /elderly/ },
];
const FAMILY_FEATURED = ['top-10-kids-attractions-in-bali', 'family', 'bali-family-resorts-kids-club', 'bali-family-resorts-water-slides', 'bali-family-room-resorts', 'bali-safari-night-experience', 'waterbom-bali-water-park-guide', 'bali-travel-with-kids-faq', 'bali-family-travel-tips'];

const FAMILY: Record<Lang, RichStrings> = {
  'zh-tw': {
    title: (n) => `峇里島親子旅遊 ${SEO_YEAR}｜親子飯店、Kids Club、動物園與雨天備案 ${n} 篇攻略 - Go Bali Go`,
    h1: (n) => `峇里島親子旅遊 ${SEO_YEAR}｜帶小孩、長輩出遊 ${n} 篇攻略`,
    description: `帶小孩去峇里島怎麼玩？親子度假村與 Kids Club、四人房、滑水道飯店，Bali Safari 動物園、Waterbom 水上樂園、雨天室內遊樂場，加上沙努爾、努沙杜瓦、烏布分區親子攻略與真實行程，${SEO_YEAR} 持續更新。`,
    ogDescription: `親子飯店、Kids Club、動物園、水上樂園、雨天備案與分區行程，帶小孩和長輩玩峇里島的完整攻略，${SEO_YEAR} 持續更新。`,
    pillarSlug: 'top-10-kids-attractions-in-bali',
    pillarEyebrow: '親子必讀 · 十大親子樂園',
    pillarTitle: '帶小孩去峇里島玩什麼？先看這篇',
    pillarText: '讀「峇里島十大親子樂園完全攻略」→',
    pillarDesc: '野生動物園、海豚樂園、水上樂園一次比較：門票、適合年齡、怎麼排行程與避雷重點。',
    introHtml: '峇里島很適合親子旅遊：飯店普遍有<strong>兒童俱樂部（Kids Club）</strong>和淺水泳池，<strong>Villa</strong>一家人住整棟也不貴。想讓小孩玩水，選海浪平靜的<strong>沙努爾、努沙杜瓦</strong>；想看動物有 <strong>Bali Safari</strong>、海豚樂園和爬蟲公園；遇到下雨或太熱，還有好幾間冷氣<strong>室內遊樂場</strong>可以放電。下面依主題整理親子飯店、景點、雨天備案、分區攻略和其他家庭的真實行程，帶長輩出遊的注意事項也在這裡。',
    relatedTitle: '📚 親子出遊好用工具',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 峇里島行程規劃工具', desc: '依天數與興趣產生親子行程' },
      { path: 'blog/category/住宿推薦/', label: '🏨 峇里島住宿推薦', desc: '8 大區域飯店與 Villa 精選' },
      { path: 'blog/category/峇里島分區攻略/', label: '📍 峇里島分區攻略', desc: '各區景點、美食與交通' },
      { path: 'bali-budget-calculator/', label: '💰 峇里島預算計算機', desc: '估算一家人 5/7/10 天要多少錢' },
    ],
    faqs: [
      { q: '帶小孩去峇里島住哪一區最好？', a: '沙努爾和努沙杜瓦海浪平靜、步調慢，最適合帶小小孩戲水；金巴蘭也有平緩的海灘和親子度假村。庫塔、水明漾、長谷的浪比較大，比較適合大一點的孩子。想看梯田、動物和手作，可以再排 2～3 晚烏布。' },
      { q: '峇里島親子飯店怎麼挑？', a: '先看有沒有 Kids Club、淺水池或滑水道，再看房型：一家四口可找四人房、家庭房或兩房 Villa。很多度假村有兩大兩小同住的方案，訂房時記得確認小孩年齡與加床規定。' },
      { q: '峇里島下雨或太熱時，帶小孩可以去哪？', a: '可以去冷氣室內遊樂場，例如登巴薩的 Peek A Boo Reborn、Milky Verse、Trans Studio Bali，庫塔的 KOKOLOKO，沙努爾的 AeroXSpace 和 Clip ’n Climb 攀岩。雨季（約 11～3 月）多半是午後陣雨，戶外行程排上午比較保險。' },
      { q: '帶嬰兒去峇里島要注意什麼？', a: '峇里島人行道窄又不平，推車不太好推，建議帶揹巾。生水不能喝，泡奶要用瓶裝水或煮沸的水。紙尿布、副食品在大型超市都買得到；需要的話也能請飯店或保母協助照顧。' },
    ],
    names: { start: '新手爸媽先看：總整理與行前準備', animals: '動物園・海豚・農場', stay: '親子飯店・Kids Club・Villa', water: '水上樂園・玩水', indoor: '雨天備案：室內遊樂場', areas: '分區親子攻略', trips: '親子行程與遊記', elderly: '帶長輩出遊' },
  },
  'zh-hk': {
    title: (n) => `峇里島親子遊 ${SEO_YEAR}｜親子酒店、Kids Club、動物園同落雨備案 ${n} 篇攻略 - Go Bali Go`,
    h1: (n) => `峇里島親子遊 ${SEO_YEAR}｜帶小朋友、長輩出遊 ${n} 篇攻略`,
    description: `帶小朋友去峇里島點玩？親子度假村同 Kids Club、四人房、滑水梯酒店，Bali Safari 動物園、Waterbom 水上樂園、落雨天室內遊樂場，再加沙努爾、努沙杜瓦、烏布分區親子攻略同真實行程，${SEO_YEAR} 持續更新。`,
    ogDescription: `親子酒店、Kids Club、動物園、水上樂園、落雨備案同分區行程，帶小朋友同長輩玩峇里島嘅完整攻略，${SEO_YEAR} 持續更新。`,
    pillarSlug: 'top-10-kids-attractions-in-bali',
    pillarEyebrow: '親子必讀 · 十大親子樂園',
    pillarTitle: '帶小朋友去峇里島玩咩？先睇呢篇',
    pillarText: '睇「峇里島十大親子樂園完全攻略」→',
    pillarDesc: '野生動物園、海豚樂園、水上樂園一次比較：門票、啱咩年齡、點排行程同避雷重點。',
    introHtml: '峇里島好啱親子遊：酒店普遍有<strong>兒童俱樂部（Kids Club）</strong>同淺水泳池，<strong>Villa</strong>一家人住成棟都唔貴。想俾小朋友玩水，揀海浪平靜嘅<strong>沙努爾、努沙杜瓦</strong>；想睇動物有 <strong>Bali Safari</strong>、海豚樂園同爬蟲公園；遇到落雨或者太熱，仲有幾間冷氣<strong>室內遊樂場</strong>可以放電。下面按主題整理親子酒店、景點、落雨備案、分區攻略同其他家庭嘅真實行程，帶長輩出遊嘅注意事項都喺度。',
    relatedTitle: '📚 親子出遊實用工具',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 峇里島行程規劃工具', desc: '按日數同興趣整親子行程' },
      { path: 'blog/category/住宿推薦/', label: '🏨 峇里島住宿推薦', desc: '8 大區域酒店同 Villa 精選' },
      { path: 'blog/category/峇里島分區攻略/', label: '📍 峇里島分區攻略', desc: '各區景點、美食同交通' },
      { path: 'bali-budget-calculator/', label: '💰 峇里島預算計算機', desc: '估算一家人 5/7/10 日要幾多錢' },
    ],
    faqs: [
      { q: '帶小朋友去峇里島住邊區最好？', a: '沙努爾同努沙杜瓦海浪平靜、節奏慢，最啱帶細路仔玩水；金巴蘭都有平緩嘅海灘同親子度假村。庫塔、水明漾、長谷浪比較大，比較啱大啲嘅小朋友。想睇梯田、動物同手作，可以再排 2～3 晚烏布。' },
      { q: '峇里島親子酒店點揀？', a: '先睇有冇 Kids Club、淺水池或者滑水梯，再睇房型：一家四口可以搵四人房、家庭房或者兩房 Villa。好多度假村有兩大兩小同住嘅方案，訂房時記得確認小朋友年齡同加床規定。' },
      { q: '峇里島落雨或者太熱，帶小朋友可以去邊？', a: '可以去冷氣室內遊樂場，例如登巴薩嘅 Peek A Boo Reborn、Milky Verse、Trans Studio Bali，庫塔嘅 KOKOLOKO，沙努爾嘅 AeroXSpace 同 Clip ’n Climb 攀石。雨季（約 11～3 月）多數係午後驟雨，戶外行程排上晝比較穩陣。' },
      { q: '帶 BB 去峇里島要注意咩？', a: '峇里島行人路窄又唔平，BB 車唔太好推，建議帶孭帶。生水唔飲得，沖奶要用樽裝水或者煲滾嘅水。尿片、BB 食品喺大型超市都買到；有需要都可以請酒店或者保姆幫手照顧。' },
    ],
    names: { start: '新手爸媽先睇：總整理同行前準備', animals: '動物園・海豚・農場', stay: '親子酒店・Kids Club・Villa', water: '水上樂園・玩水', indoor: '落雨備案：室內遊樂場', areas: '分區親子攻略', trips: '親子行程同遊記', elderly: '帶長輩出遊' },
  },
  'zh-cn': {
    title: (n) => `巴厘岛亲子游 ${SEO_YEAR}｜亲子酒店、Kids Club、动物园与雨天备案 ${n} 篇攻略 - Go Bali Go`,
    h1: (n) => `巴厘岛亲子游 ${SEO_YEAR}｜带孩子、长辈出游 ${n} 篇攻略`,
    description: `带孩子去巴厘岛怎么玩？亲子度假村与 Kids Club、四人房、滑水道酒店，Bali Safari 动物园、Waterbom 水上乐园、雨天室内游乐场，加上沙努尔、努沙杜瓦、乌布分区亲子攻略与真实行程，${SEO_YEAR} 持续更新。`,
    ogDescription: `亲子酒店、Kids Club、动物园、水上乐园、雨天备案与分区行程，带孩子和长辈玩巴厘岛的完整攻略，${SEO_YEAR} 持续更新。`,
    pillarSlug: 'top-10-kids-attractions-in-bali',
    pillarEyebrow: '亲子必读 · 十大亲子乐园',
    pillarTitle: '带孩子去巴厘岛玩什么？先看这篇',
    pillarText: '读「巴厘岛十大亲子乐园完全攻略」→',
    pillarDesc: '野生动物园、海豚乐园、水上乐园一次比较：门票、适合年龄、怎么排行程与避坑重点。',
    introHtml: '巴厘岛很适合亲子游：酒店普遍有<strong>儿童俱乐部（Kids Club）</strong>和浅水泳池，<strong>Villa</strong>一家人住整栋也不贵。想让孩子玩水，选海浪平静的<strong>沙努尔、努沙杜瓦</strong>；想看动物有 <strong>Bali Safari</strong>、海豚乐园和爬虫公园；遇到下雨或太热，还有好几家空调<strong>室内游乐场</strong>可以放电。下面按主题整理亲子酒店、景点、雨天备案、分区攻略和其他家庭的真实行程，带长辈出游的注意事项也在这里。',
    relatedTitle: '📚 亲子出游好用工具',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 巴厘岛行程规划工具', desc: '按天数与兴趣生成亲子行程' },
      { path: 'blog/category/住宿推薦/', label: '🏨 巴厘岛住宿推荐', desc: '8 大区域酒店与 Villa 精选' },
      { path: 'blog/category/峇里島分區攻略/', label: '📍 巴厘岛分区攻略', desc: '各区景点、美食与交通' },
      { path: 'bali-budget-calculator/', label: '💰 巴厘岛预算计算器', desc: '估算一家人 5/7/10 天要多少钱' },
    ],
    faqs: [
      { q: '带孩子去巴厘岛住哪个区最好？', a: '沙努尔和努沙杜瓦海浪平静、节奏慢，最适合带小小孩玩水；金巴兰也有平缓的海滩和亲子度假村。库塔、水明漾、长谷浪比较大，更适合大一点的孩子。想看梯田、动物和手作，可以再安排 2～3 晚乌布。' },
      { q: '巴厘岛亲子酒店怎么挑？', a: '先看有没有 Kids Club、浅水池或滑水道，再看房型：一家四口可以找四人房、家庭房或两房 Villa。很多度假村有两大两小同住的方案，订房时记得确认孩子年龄与加床规定。' },
      { q: '巴厘岛下雨或太热时，带孩子可以去哪？', a: '可以去空调室内游乐场，例如登巴萨的 Peek A Boo Reborn、Milky Verse、Trans Studio Bali，库塔的 KOKOLOKO，沙努尔的 AeroXSpace 和 Clip ’n Climb 攀岩。雨季（约 11～3 月）多是午后阵雨，户外行程排在上午比较稳妥。' },
      { q: '带婴儿去巴厘岛要注意什么？', a: '巴厘岛人行道窄又不平，婴儿车不太好推，建议带背带。生水不能喝，冲奶要用瓶装水或烧开的水。纸尿裤、辅食在大型超市都买得到；需要的话也能请酒店或保姆帮忙照顾。' },
    ],
    names: { start: '新手爸妈先看：总整理与行前准备', animals: '动物园・海豚・农场', stay: '亲子酒店・Kids Club・Villa', water: '水上乐园・玩水', indoor: '雨天备案：室内游乐场', areas: '分区亲子攻略', trips: '亲子行程与游记', elderly: '带长辈出游' },
  },
  'en': {
    title: (n) => `Bali with Kids ${SEO_YEAR}: Family Resorts, Kids Clubs, Attractions & Rainy-Day Ideas (${n} Guides) - Go Bali Go`,
    h1: (n) => `Bali with Kids ${SEO_YEAR}: ${n} Family Travel Guides`,
    description: `Planning Bali with kids? Family resorts with kids clubs, family rooms and water slides, Bali Safari, Waterbom, air-conditioned indoor playgrounds for rainy days, family guides to Sanur, Nusa Dua and Ubud, and real family itineraries, updated for ${SEO_YEAR}.`,
    ogDescription: `Family resorts, kids clubs, Bali Safari, water parks, rainy-day plans and area guides: everything for Bali with kids and grandparents, updated for ${SEO_YEAR}.`,
    pillarSlug: 'top-10-kids-attractions-in-bali',
    pillarEyebrow: 'Read first · Top 10 kids’ attractions',
    pillarTitle: 'What to do in Bali with kids? Start here',
    pillarText: 'Read "Bali’s Top 10 Kids’ Attractions" →',
    pillarDesc: 'Safari park, dolphin park and water parks compared: tickets, best ages, how to fit them into your itinerary and what to avoid.',
    introHtml: 'Bali works well with children: most resorts have a <strong>kids club</strong> and a shallow pool, and a whole <strong>villa</strong> for the family is affordable. For gentle swimming, base yourself in <strong>Sanur or Nusa Dua</strong>, where the water is calm. For animals there is <strong>Bali Safari</strong>, the dolphin park and the reptile park, and when it rains or gets too hot, several air-conditioned <strong>indoor playgrounds</strong> let kids burn off energy. Below, the guides are grouped by theme: family hotels, attractions, rainy-day ideas, area guides and real itineraries from other families, plus tips for travelling with grandparents.',
    relatedTitle: '📚 Family trip-planning tools',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 Bali Trip Planner', desc: 'A family itinerary for your days and interests' },
      { path: `blog/category/${CAT_SLUG_EN['住宿推薦']}/`, label: '🏨 Where to Stay in Bali', desc: 'Top-rated hotels and villas in 8 areas' },
      { path: `blog/category/${CAT_SLUG_EN['峇里島分區攻略']}/`, label: '📍 Bali Area Guides', desc: 'Sights, food and transport by area' },
      { path: 'bali-budget-calculator/', label: '💰 Bali Budget Calculator', desc: 'Estimate a 5/7/10-day family trip' },
    ],
    faqs: [
      { q: 'Which area of Bali is best for families with young kids?', a: 'Sanur and Nusa Dua have calm water and a slower pace, which suits small children best; Jimbaran also has gentle beaches and family resorts. The surf in Kuta, Seminyak and Canggu is stronger and better for older kids. Add 2–3 nights in Ubud for rice terraces, animals and craft workshops.' },
      { q: 'How do I choose a family hotel in Bali?', a: 'Check for a kids club, a shallow pool or water slides first, then the room type: families of four can look for quad rooms, family rooms or two-bedroom villas. Many resorts let two adults and two children share a room, but confirm the age limits and extra-bed rules when you book.' },
      { q: 'Where can I take kids in Bali when it rains or is too hot?', a: 'Try an air-conditioned indoor playground such as Peek A Boo Reborn, Milky Verse or Trans Studio Bali in Denpasar, KOKOLOKO in Kuta, or AeroXSpace and Clip ’n Climb in Sanur. In the rainy season (roughly November to March) showers usually come in the afternoon, so plan outdoor activities for the morning.' },
      { q: 'What should I know about bringing a baby to Bali?', a: 'Pavements are narrow and uneven, so a baby carrier is easier than a stroller. Don’t drink tap water; use bottled or boiled water for formula. Nappies and baby food are sold in the big supermarkets, and hotels or nannies can help with childcare if you need it.' },
    ],
    names: { start: 'Start here: roundups & trip prep', animals: 'Zoos, dolphins & farms', stay: 'Family hotels, kids clubs & villas', water: 'Water parks', indoor: 'Rainy days: indoor playgrounds', areas: 'Family guides by area', trips: 'Family itineraries & trip reports', elderly: 'Travelling with grandparents' },
  },
  'id': {
    title: (n) => `Liburan ke Bali Bersama Anak ${SEO_YEAR}: Resort Keluarga, Kids Club & Wisata Anak (${n} Panduan) - Go Bali Go`,
    h1: (n) => `Liburan Keluarga ke Bali ${SEO_YEAR}: ${n} Panduan Bersama Anak`,
    description: `Liburan ke Bali bersama anak? Resort keluarga dengan kids club, kamar keluarga, dan seluncuran air, Bali Safari, Waterbom, playground indoor untuk hari hujan, panduan keluarga di Sanur, Nusa Dua, dan Ubud, serta itinerary nyata, diperbarui ${SEO_YEAR}.`,
    ogDescription: `Resort keluarga, kids club, Bali Safari, taman air, rencana hari hujan, dan panduan per kawasan untuk liburan ke Bali bersama anak dan orang tua, diperbarui ${SEO_YEAR}.`,
    pillarSlug: 'top-10-kids-attractions-in-bali',
    pillarEyebrow: 'Wajib baca · 10 wisata anak terbaik',
    pillarTitle: 'Liburan ke Bali bersama anak, mau ke mana? Mulai di sini',
    pillarText: 'Baca "10 Tempat Wisata Anak Terbaik di Bali" →',
    pillarDesc: 'Taman safari, taman lumba-lumba, dan taman air dibandingkan: harga tiket, usia yang cocok, cara menyusun jadwal, dan hal yang perlu dihindari.',
    introHtml: 'Bali cocok untuk liburan keluarga: kebanyakan resor punya <strong>kids club</strong> dan kolam dangkal, dan menyewa <strong>vila</strong> utuh untuk sekeluarga tidak mahal. Untuk main air dengan tenang, pilih <strong>Sanur atau Nusa Dua</strong> yang ombaknya kecil. Untuk melihat hewan ada <strong>Bali Safari</strong>, taman lumba-lumba, dan taman reptil, dan saat hujan atau terlalu panas ada beberapa <strong>playground indoor</strong> ber-AC. Di bawah ini panduan dikelompokkan per tema: hotel keluarga, tempat wisata, rencana hari hujan, panduan per kawasan, dan itinerary nyata dari keluarga lain, termasuk tips liburan bersama orang tua.',
    relatedTitle: '📚 Alat untuk liburan keluarga',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 Perencana Perjalanan Bali', desc: 'Itinerary keluarga sesuai hari dan minatmu' },
      { path: `blog/category/${CAT_SLUG_ID['住宿推薦']}/`, label: '🏨 Rekomendasi Penginapan Bali', desc: 'Hotel dan vila pilihan di 8 kawasan' },
      { path: `blog/category/${CAT_SLUG_ID['峇里島分區攻略']}/`, label: '📍 Panduan Area Bali', desc: 'Tempat wisata, kuliner, dan transportasi per kawasan' },
      { path: 'bali-budget-calculator/', label: '💰 Kalkulator Budget Bali', desc: 'Perkirakan biaya keluarga 5/7/10 hari' },
    ],
    faqs: [
      { q: 'Area mana di Bali yang paling cocok untuk keluarga dengan anak kecil?', a: 'Sanur dan Nusa Dua ombaknya tenang dan suasananya santai, paling cocok untuk anak kecil; Jimbaran juga punya pantai landai dan resor keluarga. Ombak di Kuta, Seminyak, dan Canggu lebih besar, lebih cocok untuk anak yang lebih besar. Tambahkan 2–3 malam di Ubud untuk sawah, hewan, dan workshop kerajinan.' },
      { q: 'Bagaimana memilih hotel keluarga di Bali?', a: 'Cek dulu apakah ada kids club, kolam dangkal, atau seluncuran air, lalu tipe kamarnya: keluarga berempat bisa cari kamar quad, family room, atau vila dua kamar. Banyak resor membolehkan dua dewasa dan dua anak dalam satu kamar, tapi pastikan batas usia anak dan aturan extra bed saat memesan.' },
      { q: 'Ke mana membawa anak di Bali saat hujan atau terlalu panas?', a: 'Coba playground indoor ber-AC seperti Peek A Boo Reborn, Milky Verse, atau Trans Studio Bali di Denpasar, KOKOLOKO di Kuta, atau AeroXSpace dan Clip ’n Climb di Sanur. Di musim hujan (sekitar November–Maret) hujan biasanya turun sore hari, jadi jadwalkan aktivitas luar ruang di pagi hari.' },
      { q: 'Apa yang perlu diperhatikan saat membawa bayi ke Bali?', a: 'Trotoar sempit dan tidak rata, jadi gendongan lebih praktis daripada stroller. Jangan minum air keran; pakai air kemasan atau air matang untuk susu formula. Popok dan makanan bayi dijual di supermarket besar, dan hotel atau pengasuh bisa membantu menjaga anak bila perlu.' },
    ],
    names: { start: 'Mulai di sini: rangkuman & persiapan', animals: 'Kebun binatang, lumba-lumba & peternakan', stay: 'Hotel keluarga, kids club & vila', water: 'Taman air', indoor: 'Hari hujan: playground indoor', areas: 'Panduan keluarga per kawasan', trips: 'Itinerary & cerita liburan keluarga', elderly: 'Liburan bersama orang tua' },
  },
};

// ── 美食景點活動：依主題自動分組（slug 關鍵字，順序即優先序）＋各語言文案 ─────────
const FOOD_GROUP_RULES: { key: string; emoji: string; re: RegExp }[] = [
  { key: 'start', emoji: '🧭', re: /^(bali-top-500-attractions|bali-top-landmarks-guide|2026-bali-food-guide|bali-top-10-foods|top-10-bali-indonesian-food|bali-attraction-ticket-prices-2026)$/ },
  { key: 'news', emoji: '📢', re: /closure|alert|restoration|policy|elevator|fees|award|covid/i },
  { key: 'family', emoji: '🦁', re: /kids|family|zoo|safari|reptile|marine|bird-park|alpaca|farm|playground|kokoloko|trans-studio|waterbom|clip-n-climb|turtle|pet-|puppy|zone-out|pondok/i },
  { key: 'culture', emoji: '🎭', re: /festival|kecak|show|mystic|balerung|ogoh|nyepi|lunar-new-year|christmas|new-year|carnival|religious|museum|chinese-temples|cultur/i },
  { key: 'wellness', emoji: '🧘', re: /spa|healing|yoga|wellness/i },
  { key: 'clubs', emoji: '🍹', re: /beach-club|dayclub|day-club|day-pass|rock-bar|rooftop-bar|nightclub|ku-de-ta|temptation|locca|beer-on|manarai|wanna-jungle|cretya|bambu-indah/i },
  { key: 'shopping', emoji: '🛍️', re: /(?<!night-)market|mall|shopping|outlet|living-world|souvenir|banana|collection|silver|workshop/i },
  { key: 'food', emoji: '🍜', re: /food|restaurant|seafood|buffet|eat-street|cafe|durian|petai|mangosteen|kreneng|bbq|bumbu|lobster|brunch|afternoon-tea|dining|kitchen|dedari|la-brisa|culinary/i },
  { key: 'newspots', emoji: '✨', re: /nuanu|earth-sentinels|labyrinth|thk-tower|aurora|hikaria|toya|firefly|kerthi/i },
  { key: 'adventure', emoji: '🏄', re: /atv|utv|rafting|zipline|swing|balloon|paraglid|surf|diving|snorkel|kayak|jet-car|jungle-cart|camel|cruise|hik|jeep|water-activities|trekking|alas-harum/i },
  { key: 'sights', emoji: '🏞️', re: /waterfall|temple|pura-|tirta|beach|rice-terrace|campuhan|walk|lempuyang|tanah-lot|lahangan|batu-barak|penglipuran|palace|monkey-forest|taman-tukad|tour|landmark|maluku|nusa-tenggara|bale-udang/i },
];
const FOOD_FEATURED = ['bali-top-500-attractions', '2026-bali-food-guide', '2026-bali-water-activities', '2026-bali-beach-club-guide', 'bali-best-buffets-2026', 'bali-rice-terraces-comparison', 'uluwatu-temple-travel-guide', 'bali-tanah-lot-guide', 'bali-kecak-fire-dance-locations', 'bali-atv-rafting-comparison'];

const FOOD: Record<Lang, RichStrings> = {
  'zh-tw': {
    title: (n) => `峇里島景點美食推薦 ${SEO_YEAR}｜必去景點、必吃餐廳、海灘俱樂部與活動 ${n} 篇攻略 - Go Bali Go`,
    h1: (n) => `峇里島景點、美食與活動 ${SEO_YEAR}｜${n} 篇吃喝玩樂攻略`,
    description: `峇里島去哪玩、吃什麼？必去景點與神廟、梯田瀑布，必吃餐廳與海鮮燒烤，海灘俱樂部、Day Pass，ATV、泛舟、潛水等活動，加上表演節慶與親子景點，${SEO_YEAR} 最新門票與攻略持續更新。`,
    ogDescription: `必去景點、必吃美食、海灘俱樂部、水上活動、表演節慶與親子景點，峇里島吃喝玩樂 ${SEO_YEAR} 完整攻略。`,
    pillarSlug: 'bali-top-50-outdoor-activities',
    pillarEyebrow: '玩樂必讀 · 50 種戶外活動',
    pillarTitle: '不知道在峇里島玩什麼？先看這篇',
    pillarText: '讀「峇里島戶外活動 50 種必玩清單」→',
    pillarDesc: '泛舟、ATV、浮潛、火山日出等 50 種活動，附適合年齡與預訂避坑重點。',
    introHtml: '峇里島好玩的不只海灘：<strong>海神廟、烏魯瓦圖廟</strong>看夕陽和卡恰火舞，<strong>德格拉朗梯田</strong>和烏布周邊的<strong>瀑布</strong>拍照，<strong>巴杜爾火山</strong>看日出；吃的有<strong>髒鴨飯、烤乳豬、金巴蘭海鮮燒烤</strong>和五星飯店自助餐；白天去<strong>海灘俱樂部</strong>或用 Day Pass 玩飯店泳池，想刺激就排 <strong>ATV、泛舟、潛水、衝浪</strong>。下面依主題整理景點、美食、活動、表演節慶、購物和最新景點異動，門票與營業資訊以文章更新日期為準。',
    relatedTitle: '📚 排行程好用工具',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 峇里島行程規劃工具', desc: '依天數與興趣產生行程' },
      { path: 'map/', label: '🗺️ 峇里島地圖', desc: '景點、餐廳位置一次看' },
      { path: 'blog/category/峇里島分區攻略/', label: '📍 峇里島分區攻略', desc: '各區景點、美食與交通' },
      { path: 'blog/category/家庭親子/', label: '👨‍👩‍👧 峇里島親子旅遊', desc: '親子景點、飯店與雨天備案' },
    ],
    faqs: [
      { q: '第一次去峇里島必去哪些景點？', a: '經典行程通常包含海神廟（Tanah Lot）、烏魯瓦圖廟看夕陽與卡恰火舞、烏布皇宮與聖猴森林、德格拉朗梯田、聖泉寺（Tirta Empul），體力好可以排巴杜爾火山日出。東部的天空之門（Lempuyang）很熱門，但排隊拍照常要等上一兩個小時，建議清晨出發。' },
      { q: '峇里島必吃的美食有哪些？', a: '最具代表性的是髒鴨飯（Bebek Bengil）、烤乳豬飯（Babi Guling）、沙嗲、印尼炒飯炒麵，以及金巴蘭海灘的海鮮燒烤。想吃道地小吃可以逛登巴薩的 Kreneng 夜市；預算充足則可以試五星飯店的自助餐或下午茶。' },
      { q: '峇里島海灘俱樂部要錢嗎？', a: '大多數海灘俱樂部可以免費入場，但沙發床或泳池邊座位通常有最低消費，熱門時段（傍晚看夕陽）要提早訂位。也有不少是完全免門票、只要點餐就能坐的平價選擇。' },
      { q: '峇里島有哪些刺激的戶外活動？', a: '最熱門的是烏布的 ATV 越野車和阿勇河泛舟，常被排成同一天的套裝行程；南灣（Tanjung Benoa）是水上活動大本營，有拖曳傘、香蕉船、水上摩托車；佩尼達島可以浮潛或潛水看魔鬼魚；庫塔和長谷適合新手學衝浪。' },
    ],
    names: { start: '必看總整理：景點、美食與門票', news: '景點最新消息與異動', family: '親子・動物・室內樂園', culture: '文化・表演・節慶活動', wellness: 'SPA・療癒・瑜伽', clubs: '海灘俱樂部・Day Pass・夜生活', shopping: '購物・市集・手作', food: '美食・餐廳・咖啡廳', newspots: '新景點與藝術空間', adventure: '戶外活動・水上活動', sights: '景點・神廟・瀑布・梯田' },
  },
  'zh-hk': {
    title: (n) => `峇里島景點美食推介 ${SEO_YEAR}｜必去景點、必食餐廳、海灘俱樂部同活動 ${n} 篇攻略 - Go Bali Go`,
    h1: (n) => `峇里島景點、美食同活動 ${SEO_YEAR}｜${n} 篇吃喝玩樂攻略`,
    description: `峇里島去邊玩、食咩好？必去景點同神廟、梯田瀑布，必食餐廳同海鮮燒烤，海灘俱樂部、Day Pass，ATV、激流、潛水等活動，再加表演節慶同親子景點，${SEO_YEAR} 最新門票同攻略持續更新。`,
    ogDescription: `必去景點、必食美食、海灘俱樂部、水上活動、表演節慶同親子景點，峇里島吃喝玩樂 ${SEO_YEAR} 完整攻略。`,
    pillarSlug: 'bali-top-50-outdoor-activities',
    pillarEyebrow: '玩樂必讀 · 50 種戶外活動',
    pillarTitle: '唔知喺峇里島玩咩？先睇呢篇',
    pillarText: '睇「峇里島戶外活動 50 種必玩清單」→',
    pillarDesc: '激流、ATV、浮潛、火山日出等 50 種活動，附啱咩年齡同預訂避伏重點。',
    introHtml: '峇里島好玩嘅唔止海灘：<strong>海神廟、烏魯瓦圖廟</strong>睇日落同卡恰火舞，<strong>德格拉朗梯田</strong>同烏布附近嘅<strong>瀑布</strong>影相，<strong>巴杜爾火山</strong>睇日出；食嘅有<strong>髒鴨飯、燒乳豬、金巴蘭海鮮燒烤</strong>同五星酒店自助餐；日頭去<strong>海灘俱樂部</strong>或者用 Day Pass 玩酒店泳池，想刺激就排 <strong>ATV、激流、潛水、衝浪</strong>。下面按主題整理景點、美食、活動、表演節慶、購物同最新景點異動，門票同營業資訊以文章更新日期為準。',
    relatedTitle: '📚 排行程實用工具',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 峇里島行程規劃工具', desc: '按日數同興趣整行程' },
      { path: 'map/', label: '🗺️ 峇里島地圖', desc: '景點、餐廳位置一次睇' },
      { path: 'blog/category/峇里島分區攻略/', label: '📍 峇里島分區攻略', desc: '各區景點、美食同交通' },
      { path: 'blog/category/家庭親子/', label: '👨‍👩‍👧 峇里島親子遊', desc: '親子景點、酒店同落雨備案' },
    ],
    faqs: [
      { q: '第一次去峇里島必去邊啲景點？', a: '經典行程通常包括海神廟（Tanah Lot）、烏魯瓦圖廟睇日落同卡恰火舞、烏布皇宮同聖猴森林、德格拉朗梯田、聖泉寺（Tirta Empul），體力好可以排巴杜爾火山日出。東部嘅天空之門（Lempuyang）好熱門，但排隊影相成日要等一兩個鐘，建議朝早出發。' },
      { q: '峇里島必食嘅美食有邊啲？', a: '最有代表性嘅係髒鴨飯（Bebek Bengil）、燒乳豬飯（Babi Guling）、沙嗲、印尼炒飯炒麵，同埋金巴蘭海灘嘅海鮮燒烤。想食地道小食可以行登巴薩嘅 Kreneng 夜市；預算充足就可以試五星酒店嘅自助餐或者下午茶。' },
      { q: '峇里島海灘俱樂部要唔要錢？', a: '大部分海灘俱樂部都係免費入場，但梳化床或者泳池邊座位通常有最低消費，熱門時段（傍晚睇日落）要提早訂位。亦有唔少係完全免門票、叫嘢食就可以坐嘅平價選擇。' },
      { q: '峇里島有咩刺激嘅戶外活動？', a: '最熱門係烏布嘅 ATV 越野車同阿勇河激流，成日排埋同一日嘅套裝行程；南灣（Tanjung Benoa）係水上活動大本營，有拖曳傘、香蕉船、水上電單車；佩尼達島可以浮潛或者潛水睇魔鬼魚；庫塔同長谷啱新手學衝浪。' },
    ],
    names: { start: '必睇總整理：景點、美食同門票', news: '景點最新消息同異動', family: '親子・動物・室內樂園', culture: '文化・表演・節慶活動', wellness: 'SPA・療癒・瑜伽', clubs: '海灘俱樂部・Day Pass・夜生活', shopping: '購物・市集・手作', food: '美食・餐廳・咖啡店', newspots: '新景點同藝術空間', adventure: '戶外活動・水上活動', sights: '景點・神廟・瀑布・梯田' },
  },
  'zh-cn': {
    title: (n) => `巴厘岛景点美食推荐 ${SEO_YEAR}｜必去景点、必吃餐厅、海滩俱乐部与活动 ${n} 篇攻略 - Go Bali Go`,
    h1: (n) => `巴厘岛景点、美食与活动 ${SEO_YEAR}｜${n} 篇吃喝玩乐攻略`,
    description: `巴厘岛去哪玩、吃什么？必去景点与神庙、梯田瀑布，必吃餐厅与海鲜烧烤，海滩俱乐部、Day Pass，ATV、漂流、潜水等活动，加上表演节庆与亲子景点，${SEO_YEAR} 最新门票与攻略持续更新。`,
    ogDescription: `必去景点、必吃美食、海滩俱乐部、水上活动、表演节庆与亲子景点，巴厘岛吃喝玩乐 ${SEO_YEAR} 完整攻略。`,
    pillarSlug: 'bali-top-50-outdoor-activities',
    pillarEyebrow: '玩乐必读 · 50 种户外活动',
    pillarTitle: '不知道在巴厘岛玩什么？先看这篇',
    pillarText: '读「巴厘岛户外活动 50 种必玩清单」→',
    pillarDesc: '漂流、ATV、浮潜、火山日出等 50 种活动，附适合年龄与预订避坑要点。',
    introHtml: '巴厘岛好玩的不只海滩：<strong>海神庙、乌鲁瓦图庙</strong>看日落和卡恰火舞，<strong>德格拉朗梯田</strong>和乌布周边的<strong>瀑布</strong>拍照，<strong>巴图尔火山</strong>看日出；吃的有<strong>脏鸭饭、烤乳猪、金巴兰海鲜烧烤</strong>和五星酒店自助餐；白天去<strong>海滩俱乐部</strong>或用 Day Pass 玩酒店泳池，想刺激就安排 <strong>ATV、漂流、潜水、冲浪</strong>。下面按主题整理景点、美食、活动、表演节庆、购物和最新景点变动，门票与营业信息以文章更新日期为准。',
    relatedTitle: '📚 排行程好用工具',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 巴厘岛行程规划工具', desc: '按天数与兴趣生成行程' },
      { path: 'map/', label: '🗺️ 巴厘岛地图', desc: '景点、餐厅位置一次看' },
      { path: 'blog/category/峇里島分區攻略/', label: '📍 巴厘岛分区攻略', desc: '各区景点、美食与交通' },
      { path: 'blog/category/家庭親子/', label: '👨‍👩‍👧 巴厘岛亲子游', desc: '亲子景点、酒店与雨天备案' },
    ],
    faqs: [
      { q: '第一次去巴厘岛必去哪些景点？', a: '经典行程通常包括海神庙（Tanah Lot）、乌鲁瓦图庙看日落与卡恰火舞、乌布皇宫与圣猴森林、德格拉朗梯田、圣泉寺（Tirta Empul），体力好可以安排巴图尔火山日出。东部的天空之门（Lempuyang）很热门，但排队拍照常要等一两个小时，建议清晨出发。' },
      { q: '巴厘岛必吃的美食有哪些？', a: '最有代表性的是脏鸭饭（Bebek Bengil）、烤乳猪饭（Babi Guling）、沙爹、印尼炒饭炒面，以及金巴兰海滩的海鲜烧烤。想吃地道小吃可以逛登巴萨的 Kreneng 夜市；预算充足可以试试五星酒店的自助餐或下午茶。' },
      { q: '巴厘岛海滩俱乐部要钱吗？', a: '大多数海滩俱乐部可以免费入场，但沙发床或泳池边座位通常有最低消费，热门时段（傍晚看日落）要提前订位。也有不少完全免门票、点餐就能坐的平价选择。' },
      { q: '巴厘岛有哪些刺激的户外活动？', a: '最热门的是乌布的 ATV 越野车和阿勇河漂流，常被安排成同一天的套餐行程；南湾（Tanjung Benoa）是水上活动大本营，有拖曳伞、香蕉船、水上摩托；佩尼达岛可以浮潜或潜水看蝠鲼；库塔和长谷适合新手学冲浪。' },
    ],
    names: { start: '必看总整理：景点、美食与门票', news: '景点最新消息与变动', family: '亲子・动物・室内乐园', culture: '文化・表演・节庆活动', wellness: 'SPA・疗愈・瑜伽', clubs: '海滩俱乐部・Day Pass・夜生活', shopping: '购物・市集・手作', food: '美食・餐厅・咖啡馆', newspots: '新景点与艺术空间', adventure: '户外活动・水上活动', sights: '景点・神庙・瀑布・梯田' },
  },
  'en': {
    title: (n) => `Things to Do in Bali ${SEO_YEAR}: Top Attractions, Food, Beach Clubs & Activities (${n} Guides) - Go Bali Go`,
    h1: (n) => `Things to Do in Bali ${SEO_YEAR}: ${n} Guides to Sights, Food & Activities`,
    description: `What to see, eat and do in Bali: temples, rice terraces and waterfalls, must-try food and seafood dinners, beach clubs and day passes, ATV, rafting, diving and surfing, plus shows, festivals and family attractions. Ticket prices and tips updated for ${SEO_YEAR}.`,
    ogDescription: `Top sights, must-try food, beach clubs, water sports, shows, festivals and family attractions: the complete Bali things-to-do guide, updated for ${SEO_YEAR}.`,
    pillarSlug: 'bali-top-50-outdoor-activities',
    pillarEyebrow: 'Read first · 50 outdoor activities',
    pillarTitle: 'Not sure what to do in Bali? Start here',
    pillarText: 'Read "50 Outdoor Activities in Bali" →',
    pillarDesc: 'Rafting, ATV, snorkelling, volcano sunrise and more, with age suitability and booking tips for each.',
    introHtml: 'There is a lot more to Bali than beaches. Watch the sunset and the Kecak fire dance at <strong>Tanah Lot and Uluwatu Temple</strong>, photograph the <strong>Tegallalang rice terraces</strong> and the <strong>waterfalls</strong> around Ubud, and catch sunrise on <strong>Mount Batur</strong>. Eat <strong>crispy duck, babi guling and Jimbaran seafood</strong> or a five-star buffet. Spend the day at a <strong>beach club</strong> or a hotel pool on a day pass, or book <strong>ATV, rafting, diving or surfing</strong> for something more active. The guides below are grouped by theme: sights, food, activities, shows and festivals, shopping and the latest attraction news. Ticket prices and opening details are as of each article’s update date.',
    relatedTitle: '📚 Trip-planning tools',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 Bali Trip Planner', desc: 'An itinerary for your days and interests' },
      { path: 'map/', label: '🗺️ Bali Maps', desc: 'Sights and restaurants on a map' },
      { path: `blog/category/${CAT_SLUG_EN['峇里島分區攻略']}/`, label: '📍 Bali Area Guides', desc: 'Sights, food and transport by area' },
      { path: `blog/category/${CAT_SLUG_EN['家庭親子']}/`, label: '👨‍👩‍👧 Bali with Kids', desc: 'Family attractions, hotels and rainy-day ideas' },
    ],
    faqs: [
      { q: 'What are the must-see attractions in Bali for first-timers?', a: 'A classic itinerary covers Tanah Lot, Uluwatu Temple at sunset with the Kecak dance, Ubud Palace and the Monkey Forest, the Tegallalang rice terraces and Tirta Empul; if you are up for it, add a Mount Batur sunrise. The Lempuyang “Gates of Heaven” in the east are popular, but the photo queue can take one to two hours, so go early.' },
      { q: 'What food should I try in Bali?', a: 'The classics are crispy duck (bebek), babi guling (roast suckling pig), satay, nasi goreng and mie goreng, and a seafood dinner on Jimbaran beach. For local street food, try the Kreneng night market in Denpasar; with a bigger budget, a five-star buffet or afternoon tea.' },
      { q: 'Do Bali beach clubs charge an entry fee?', a: 'Most beach clubs are free to enter, but daybeds and poolside seats usually have a minimum spend, and sunset slots should be booked ahead. Plenty of others have no entry fee or minimum at all; you just order food and drinks.' },
      { q: 'What adventurous activities can I do in Bali?', a: 'The most popular are ATV rides and Ayung River rafting near Ubud, often sold together as one day trip. Tanjung Benoa is the water-sports hub, with parasailing, banana boats and jet skis. Nusa Penida is good for snorkelling or diving with manta rays, and Kuta and Canggu suit beginner surfers.' },
    ],
    names: { start: 'Start here: top sights, food & ticket prices', news: 'Attraction news & changes', family: 'Kids, animals & indoor play', culture: 'Culture, shows & festivals', wellness: 'Spa, healing & yoga', clubs: 'Beach clubs, day passes & nightlife', shopping: 'Shopping, markets & workshops', food: 'Food, restaurants & cafes', newspots: 'New attractions & art spaces', adventure: 'Outdoor & water activities', sights: 'Sights, temples, waterfalls & rice terraces' },
  },
  'id': {
    title: (n) => `Tempat Wisata & Kuliner Bali ${SEO_YEAR}: Objek Wisata, Restoran, Beach Club & Aktivitas (${n} Panduan) - Go Bali Go`,
    h1: (n) => `Wisata, Kuliner & Aktivitas di Bali ${SEO_YEAR}: ${n} Panduan`,
    description: `Ke mana dan makan apa di Bali? Pura, sawah terasering, dan air terjun, kuliner wajib dan seafood Jimbaran, beach club dan day pass, ATV, rafting, diving, dan surfing, plus pertunjukan, festival, dan wisata anak. Harga tiket dan tips diperbarui ${SEO_YEAR}.`,
    ogDescription: `Tempat wisata, kuliner wajib, beach club, olahraga air, pertunjukan, festival, dan wisata anak: panduan lengkap wisata Bali, diperbarui ${SEO_YEAR}.`,
    pillarSlug: 'bali-top-50-outdoor-activities',
    pillarEyebrow: 'Wajib baca · 50 aktivitas luar ruang',
    pillarTitle: 'Bingung mau ngapain di Bali? Mulai di sini',
    pillarText: 'Baca "50 Aktivitas Luar Ruang di Bali" →',
    pillarDesc: 'Rafting, ATV, snorkeling, sunrise di gunung, dan lainnya, lengkap dengan usia yang cocok dan tips pemesanan.',
    introHtml: 'Bali bukan cuma pantai. Nikmati sunset dan tari Kecak di <strong>Tanah Lot dan Pura Uluwatu</strong>, berfoto di <strong>sawah Tegallalang</strong> dan <strong>air terjun</strong> sekitar Ubud, dan lihat sunrise di <strong>Gunung Batur</strong>. Cicipi <strong>bebek goreng, babi guling, dan seafood Jimbaran</strong> atau buffet hotel bintang lima. Habiskan siang di <strong>beach club</strong> atau kolam hotel dengan day pass, atau pesan <strong>ATV, rafting, diving, atau surfing</strong> untuk yang lebih menantang. Panduan di bawah dikelompokkan per tema: tempat wisata, kuliner, aktivitas, pertunjukan dan festival, belanja, serta kabar terbaru objek wisata. Harga tiket dan jam buka mengikuti tanggal pembaruan tiap artikel.',
    relatedTitle: '📚 Alat untuk menyusun itinerary',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 Perencana Perjalanan Bali', desc: 'Itinerary sesuai hari dan minatmu' },
      { path: 'map/', label: '🗺️ Peta Bali', desc: 'Lokasi tempat wisata dan restoran' },
      { path: `blog/category/${CAT_SLUG_ID['峇里島分區攻略']}/`, label: '📍 Panduan Area Bali', desc: 'Tempat wisata, kuliner, dan transportasi per kawasan' },
      { path: `blog/category/${CAT_SLUG_ID['家庭親子']}/`, label: '👨‍👩‍👧 Liburan Keluarga ke Bali', desc: 'Wisata anak, hotel, dan rencana hari hujan' },
    ],
    faqs: [
      { q: 'Tempat wisata apa yang wajib dikunjungi saat pertama kali ke Bali?', a: 'Itinerary klasik biasanya mencakup Tanah Lot, Pura Uluwatu saat sunset dengan tari Kecak, Puri Ubud dan Monkey Forest, sawah Tegallalang, dan Tirta Empul; kalau kuat, tambahkan sunrise di Gunung Batur. Gerbang Surga Lempuyang di timur sangat populer, tapi antrean fotonya bisa satu sampai dua jam, jadi berangkatlah pagi-pagi.' },
      { q: 'Kuliner apa yang wajib dicoba di Bali?', a: 'Yang paling khas adalah bebek goreng atau bebek betutu, babi guling, sate, nasi goreng dan mie goreng, serta makan seafood di Pantai Jimbaran. Untuk jajanan lokal, coba Pasar Malam Kreneng di Denpasar; kalau budget lebih, coba buffet atau afternoon tea di hotel bintang lima.' },
      { q: 'Apakah masuk beach club di Bali bayar?', a: 'Kebanyakan beach club gratis masuk, tapi daybed dan kursi tepi kolam biasanya ada minimum spend, dan slot sunset sebaiknya dipesan dulu. Banyak juga yang tanpa tiket masuk maupun minimum spend; cukup pesan makan dan minum.' },
      { q: 'Aktivitas seru apa saja yang bisa dilakukan di Bali?', a: 'Yang paling populer adalah ATV dan rafting Sungai Ayung di sekitar Ubud, sering dijual sebagai paket satu hari. Tanjung Benoa adalah pusat olahraga air dengan parasailing, banana boat, dan jet ski. Nusa Penida cocok untuk snorkeling atau diving melihat manta, dan Kuta serta Canggu cocok untuk belajar surfing.' },
    ],
    names: { start: 'Mulai di sini: tempat wisata, kuliner & harga tiket', news: 'Kabar & perubahan objek wisata', family: 'Wisata anak, hewan & taman bermain indoor', culture: 'Budaya, pertunjukan & festival', wellness: 'Spa, healing & yoga', clubs: 'Beach club, day pass & hiburan malam', shopping: 'Belanja, pasar & workshop', food: 'Kuliner, restoran & kafe', newspots: 'Objek wisata baru & ruang seni', adventure: 'Aktivitas luar ruang & olahraga air', sights: 'Tempat wisata, pura, air terjun & sawah' },
  },
};

// ── 旅遊專題：依主題自動分組（slug 關鍵字，順序即優先序）＋各語言文案 ─────────
const TIPS_GROUP_RULES: { key: string; emoji: string; re: RegExp }[] = [
  { key: 'start', emoji: '🧭', re: /^(bali-travel-faqs-guide|first-time-bali-travel-tips|rc-is-bali-worth-visiting|bali-travel-experience-expectations|bali-travel-mistakes|bali-travel-mistakes-tips|bali-packing-checklist|bali-travel-tips|bali-travel-tips-guide|2026-bali-trip-planning-guide)$/ },
  { key: 'people', emoji: '👨‍👩‍👧', re: /solo|kids|family|baby|elderly|senior|group-travel/i },
  { key: 'safety', emoji: '🛡️', re: /scam|safety|safe-|theft|rabies|dog-bite|belly|health|doctor|emergency|insurance|heat-stroke|monkeypox|mpox|water-of-bali|water-filter|medicine|earthquake|tsunami|drug|waterproof|immigration-patrol|oils|tolak-angin|allergy/i },
  { key: 'flights', emoji: '🧳', re: /flight|starlux|scoot|^ticket$|luggage|baggage|power-bank|customs|food-entry|noodles|herbal|medication|betel|packing|essentials|voltage|2026-06-23-111141/i },
  { key: 'money', emoji: '💳', re: /qris|payment|gopay|exchange|currency|usd|credit-card|tax-refund|sim-|esim|starlink|wifi|budget|expense|money-saving|tipping|k-explained|apps/i },
  { key: 'weather', emoji: '🌦️', re: /rainy|weather|dry-season|best-time|season|october-in|september-in|december|typhoon|haze/i },
  { key: 'holidays', emoji: '🎉', re: /holiday|festival|nyepi|new-year|christmas|events|leave-plan|ogoh|carnival|lunar|ocean-peace|valentines/i },
  { key: 'rules', emoji: '📜', re: /rules|regulations|do-and-dont|tourism-tax|etle|google-maps|toilet|phrase|bad-english|canang|candi-bentar|name-meaning|drone/i },
  { key: 'shopping', emoji: '🎁', re: /souvenir|shopping|handicraft|home-decor|furniture|amigoo|postcard|bargain|gosend|art-market/i },
  { key: 'transport', emoji: '🚗', re: /transport|transfer|motor|traffic|luggage-storage|shuttle|goboat|gojek/i },
  { key: 'news', emoji: '📰', re: /award|best-island|honeymoon|visitor|stats|record|tourism|infrastructure|lrt|mrt|tram|sea-highway|airport|construction|policy|visa|entry-system|closure|demolition|power-outage|waste|plastic|litter|casino|investment|destination|photogenic|paradise|forum|volcano|fire|komodo|unesco|restoration|hotels|resorts|financial/i },
];
const TIPS_FEATURED = ['bali-travel-faqs-guide', 'first-time-bali-travel-tips', 'rc-is-bali-worth-visiting', 'bali-packing-checklist', 'best-time-to-travel-indonesia', '2027-indonesia-bali-public-holiday', 'QRIS', 'bali-sim-card-esim-roaming-guide', 'bali-tourist-scams-2026', 'bali-customs-restrictions'];

const TIPS: Record<Lang, RichStrings> = {
  'zh-tw': {
    title: (n) => `峇里島旅遊攻略 ${SEO_YEAR}｜天氣雨季、機票行李、換錢網卡、安全須知 ${n} 篇專題 - Go Bali Go`,
    h1: (n) => `峇里島旅遊專題 ${SEO_YEAR}｜行前須知、實用攻略與旅遊新聞 ${n} 篇`,
    description: `去峇里島前要知道的事：幾月去最好、雨季會不會一直下雨、機票怎麼買、行李與海關禁帶物品、換錢與 QRIS 付款、SIM 卡 eSIM、詐騙與 Bali Belly 等安全健康須知，加上國定假日與最新旅遊新聞，${SEO_YEAR} 持續更新。`,
    ogDescription: `天氣雨季、機票行李、海關規定、換錢付款、網卡、安全健康與假期節慶，峇里島行前須知 ${SEO_YEAR} 完整整理。`,
    pillarSlug: 'bali-travel-faqs-guide',
    pillarEyebrow: '行前必讀 · 41 個常見問題',
    pillarTitle: '那些不好意思問的問題，這篇都有答案',
    pillarText: '讀「峇里島旅遊 41 個超尷尬問題」→',
    pillarDesc: '能不能喝生水、要不要給小費、廁所有沒有衛生紙、穿什麼進廟⋯⋯出發前最常偷偷搜尋的問題一次解答。',
    introHtml: '出發去峇里島前，最常卡住的往往不是景點，而是這些細節：<strong>幾月去天氣最好</strong>、雨季會不會整天下雨，<strong>機票什麼時候買最便宜</strong>、行動電源和泡麵能不能帶，<strong>換錢、刷卡、QRIS 掃碼付款</strong>怎麼用，<strong>SIM 卡還是 eSIM</strong>，遇到<strong>換錢詐騙、Bali Belly 拉肚子、被狗咬</strong>怎麼辦。下面依主題整理行前準備、天氣、假期節慶、遊客規定、購物伴手禮和最新旅遊新聞；規定與價格會變動，請以文章更新日期為準。',
    relatedTitle: '📚 行前準備好用工具',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 峇里島行程規劃工具', desc: '依天數與興趣產生行程' },
      { path: 'bali-budget-calculator/', label: '💰 峇里島預算計算機', desc: '估算 5/7/10 天要多少錢' },
      { path: 'blog/category/簽證通關/', label: '🛂 簽證通關攻略', desc: '落地簽、電子簽與入境流程' },
      { path: 'blog/category/新手指南/', label: '🔰 峇里島新手指南', desc: '第一次去峇里島從這裡開始' },
    ],
    faqs: [
      { q: '峇里島幾月去最好？', a: '一般建議乾季（約 4～10 月）去，天氣穩定、適合海灘與戶外活動；7～8 月和年底是旺季，機票住宿最貴。雨季（約 11～3 月）多半是午後或傍晚陣雨，不會整天下，價格也比較便宜，行程把戶外活動排在上午就好。' },
      { q: '去峇里島要怎麼付錢？要換多少印尼盾？', a: '當地用印尼盾（IDR）。大型餐廳、飯店、商場多半能刷卡，小吃攤、市場和計程車還是以現金為主，越來越多店家支援 QRIS 掃碼付款。換錢請找有執照的正規換匯所，當面點清再離開，匯率明顯比別家好很多的通常有詐。' },
      { q: '峇里島安全嗎？', a: '整體來說峇里島對旅客算安全，主要風險是小偷、換錢詐騙、騎機車的意外，以及猴子搶東西。被狗或猴子咬傷要立刻就醫評估狂犬病疫苗；喝水用瓶裝水，降低 Bali Belly（旅行者腹瀉）的機會。建議出發前投保含海外醫療的旅遊險。' },
      { q: '入境峇里島有哪些東西不能帶？', a: '毒品在印尼是重罪，絕對不要碰；處方藥要帶醫師證明與原包裝；攜帶現金等值 1 億印尼盾以上要申報；無人機需要事先申請。行動電源只能隨身不能託運。食品和其他物品的細節規定請看海關禁帶物品專題。' },
    ],
    names: { start: '新手先看：常見問題與行前清單', people: '獨旅・親子・帶長輩', safety: '安全・健康・醫療保險', flights: '機票・行李・海關規定', money: '換錢・支付・網卡・預算', weather: '天氣・雨季・最佳旅遊時間', holidays: '假期・節慶・請假攻略', rules: '遊客規定・禮儀・文化', shopping: '伴手禮・購物・寄送', transport: '交通・機場接送・塞車', news: '旅遊新聞・政策・獲獎' },
  },
  'zh-hk': {
    title: (n) => `峇里島旅遊攻略 ${SEO_YEAR}｜天氣雨季、機票行李、找換上網、安全須知 ${n} 篇專題 - Go Bali Go`,
    h1: (n) => `峇里島旅遊專題 ${SEO_YEAR}｜行前須知、實用攻略同旅遊新聞 ${n} 篇`,
    description: `去峇里島前要知嘅事：幾月去最好、雨季會唔會成日落雨、機票點買、行李同海關禁帶物品、找換同 QRIS 付款、SIM 卡 eSIM、騙案同 Bali Belly 等安全健康須知，再加公眾假期同最新旅遊新聞，${SEO_YEAR} 持續更新。`,
    ogDescription: `天氣雨季、機票行李、海關規定、找換付款、上網、安全健康同假期節慶，峇里島行前須知 ${SEO_YEAR} 完整整理。`,
    pillarSlug: 'bali-travel-faqs-guide',
    pillarEyebrow: '行前必讀 · 41 個常見問題',
    pillarTitle: '嗰啲唔好意思問嘅問題，呢篇都有答案',
    pillarText: '睇「峇里島旅遊 41 個超尷尬問題」→',
    pillarDesc: '飲唔飲得生水、使唔使俾貼士、廁所有冇廁紙、著咩入廟⋯⋯出發前最多人偷偷搜尋嘅問題一次解答。',
    introHtml: '出發去峇里島前，最常卡住嘅往往唔係景點，而係呢啲細節：<strong>幾月去天氣最好</strong>、雨季會唔會成日落雨，<strong>機票幾時買最平</strong>、尿袋同即食麵帶唔帶得，<strong>找換、碌卡、QRIS 掃碼付款</strong>點用，<strong>SIM 卡定 eSIM</strong>，遇到<strong>找換騙案、Bali Belly 肚屙、俾狗咬</strong>點算。下面按主題整理行前準備、天氣、假期節慶、遊客規定、購物手信同最新旅遊新聞；規定同價錢會變，請以文章更新日期為準。',
    relatedTitle: '📚 行前準備實用工具',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 峇里島行程規劃工具', desc: '按日數同興趣整行程' },
      { path: 'bali-budget-calculator/', label: '💰 峇里島預算計算機', desc: '估算 5/7/10 日要幾多錢' },
      { path: 'blog/category/簽證通關/', label: '🛂 簽證通關攻略', desc: '落地簽、電子簽同入境流程' },
      { path: 'blog/category/新手指南/', label: '🔰 峇里島新手指南', desc: '第一次去峇里島由呢度開始' },
    ],
    faqs: [
      { q: '峇里島幾月去最好？', a: '一般建議乾季（約 4～10 月）去，天氣穩定、啱海灘同戶外活動；7～8 月同年尾係旺季，機票住宿最貴。雨季（約 11～3 月）多數係下晝或者傍晚驟雨，唔會成日落，價錢亦比較平，行程將戶外活動排喺上晝就得。' },
      { q: '去峇里島點俾錢？要找換幾多印尼盾？', a: '當地用印尼盾（IDR）。大型餐廳、酒店、商場多數碌得卡，小食檔、街市同的士仍然以現金為主，愈來愈多店舖支援 QRIS 掃碼付款。找換要搵有牌嘅正規找換店，當面點清先走，匯率明顯好過其他店好多嘅通常有古惑。' },
      { q: '峇里島安唔安全？', a: '整體嚟講峇里島對旅客算安全，主要風險係小偷、找換騙案、揸電單車意外，同埋馬騮搶嘢。俾狗或者馬騮咬傷要即刻睇醫生評估狂犬病疫苗；飲樽裝水，減低 Bali Belly（旅行者肚屙）嘅機會。建議出發前買包海外醫療嘅旅遊保險。' },
      { q: '入境峇里島有咩嘢唔帶得？', a: '毒品喺印尼係重罪，絕對唔好掂；處方藥要帶醫生證明同原包裝；攜帶現金等值 1 億印尼盾以上要申報；無人機要事先申請。尿袋只可以手提唔可以寄艙。食物同其他物品嘅詳細規定請睇海關禁帶物品專題。' },
    ],
    names: { start: '新手先睇：常見問題同行前清單', people: '獨遊・親子・帶長輩', safety: '安全・健康・醫療保險', flights: '機票・行李・海關規定', money: '找換・付款・上網・預算', weather: '天氣・雨季・最佳旅遊時間', holidays: '假期・節慶・請假攻略', rules: '遊客規定・禮儀・文化', shopping: '手信・購物・寄送', transport: '交通・機場接送・塞車', news: '旅遊新聞・政策・獲獎' },
  },
  'zh-cn': {
    title: (n) => `巴厘岛旅游攻略 ${SEO_YEAR}｜天气雨季、机票行李、换钱流量卡、安全须知 ${n} 篇专题 - Go Bali Go`,
    h1: (n) => `巴厘岛旅游专题 ${SEO_YEAR}｜行前须知、实用攻略与旅游新闻 ${n} 篇`,
    description: `去巴厘岛前要知道的事：几月去最好、雨季会不会一直下雨、机票怎么买、行李与海关禁带物品、换钱与 QRIS 付款、SIM 卡 eSIM、诈骗与 Bali Belly 等安全健康须知，加上法定假日与最新旅游新闻，${SEO_YEAR} 持续更新。`,
    ogDescription: `天气雨季、机票行李、海关规定、换钱付款、流量卡、安全健康与假期节庆，巴厘岛行前须知 ${SEO_YEAR} 完整整理。`,
    pillarSlug: 'bali-travel-faqs-guide',
    pillarEyebrow: '行前必读 · 41 个常见问题',
    pillarTitle: '那些不好意思问的问题，这篇都有答案',
    pillarText: '读「巴厘岛旅游 41 个超尴尬问题」→',
    pillarDesc: '能不能喝生水、要不要给小费、厕所有没有卫生纸、穿什么进庙……出发前最常偷偷搜索的问题一次解答。',
    introHtml: '出发去巴厘岛前，最常卡住的往往不是景点，而是这些细节：<strong>几月去天气最好</strong>、雨季会不会整天下雨，<strong>机票什么时候买最便宜</strong>、充电宝和泡面能不能带，<strong>换钱、刷卡、QRIS 扫码付款</strong>怎么用，<strong>SIM 卡还是 eSIM</strong>，遇到<strong>换钱诈骗、Bali Belly 拉肚子、被狗咬</strong>怎么办。下面按主题整理行前准备、天气、假期节庆、游客规定、购物伴手礼和最新旅游新闻；规定与价格会变动，请以文章更新日期为准。',
    relatedTitle: '📚 行前准备好用工具',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 巴厘岛行程规划工具', desc: '按天数与兴趣生成行程' },
      { path: 'bali-budget-calculator/', label: '💰 巴厘岛预算计算器', desc: '估算 5/7/10 天要多少钱' },
      { path: 'blog/category/簽證通關/', label: '🛂 签证通关攻略', desc: '落地签、电子签与入境流程' },
      { path: 'blog/category/新手指南/', label: '🔰 巴厘岛新手指南', desc: '第一次去巴厘岛从这里开始' },
    ],
    faqs: [
      { q: '巴厘岛几月去最好？', a: '一般建议旱季（约 4～10 月）去，天气稳定、适合海滩与户外活动；7～8 月和年底是旺季，机票住宿最贵。雨季（约 11～3 月）多是午后或傍晚阵雨，不会整天下，价格也比较便宜，把户外活动安排在上午就好。' },
      { q: '去巴厘岛怎么付钱？要换多少印尼盾？', a: '当地使用印尼盾（IDR）。大型餐厅、酒店、商场大多能刷卡，小吃摊、市场和出租车仍以现金为主，越来越多商家支持 QRIS 扫码付款。换钱请找有执照的正规兑换点，当面点清再离开，汇率明显比别家好很多的通常有诈。' },
      { q: '巴厘岛安全吗？', a: '总体来说巴厘岛对游客算安全，主要风险是小偷、换钱诈骗、骑摩托车的意外，以及猴子抢东西。被狗或猴子咬伤要立刻就医评估狂犬疫苗；喝瓶装水，降低 Bali Belly（旅行者腹泻）的几率。建议出发前买含境外医疗的旅游保险。' },
      { q: '入境巴厘岛有哪些东西不能带？', a: '毒品在印尼是重罪，绝对不要碰；处方药要带医生证明和原包装；携带现金等值 1 亿印尼盾以上需要申报；无人机需要事先申请。充电宝只能随身不能托运。食品和其他物品的详细规定请看海关禁带物品专题。' },
    ],
    names: { start: '新手先看：常见问题与行前清单', people: '独旅・亲子・带长辈', safety: '安全・健康・医疗保险', flights: '机票・行李・海关规定', money: '换钱・支付・流量卡・预算', weather: '天气・雨季・最佳旅游时间', holidays: '假期・节庆・请假攻略', rules: '游客规定・礼仪・文化', shopping: '伴手礼・购物・寄送', transport: '交通・机场接送・堵车', news: '旅游新闻・政策・获奖' },
  },
  'en': {
    title: (n) => `Bali Travel Tips ${SEO_YEAR}: Weather, Flights, Money, SIM Cards & Safety (${n} Guides) - Go Bali Go`,
    h1: (n) => `Bali Travel Tips ${SEO_YEAR}: ${n} Guides to Know Before You Go`,
    description: `What to know before you go to Bali: the best time to visit and the rainy season, booking flights, luggage and customs rules, money, card payments and QRIS, SIM cards and eSIMs, scams, Bali Belly and other safety tips, plus public holidays and the latest travel news. Updated for ${SEO_YEAR}.`,
    ogDescription: `Weather, flights, customs rules, money, SIM cards, safety, holidays and travel news: everything to know before your Bali trip, updated for ${SEO_YEAR}.`,
    pillarSlug: 'bali-travel-faqs-guide',
    pillarEyebrow: 'Read first · 41 common questions',
    pillarTitle: 'The questions you were too shy to ask',
    pillarText: 'Read "41 Awkward Questions About Bali, Answered" →',
    pillarDesc: 'Can you drink the tap water, should you tip, is there toilet paper, what to wear to a temple: the questions people quietly search before they go.',
    introHtml: 'Before a Bali trip, the sticking points are usually the practical ones: <strong>the best month to go</strong> and whether the rainy season means rain all day, <strong>when to book flights</strong> and whether you can pack power banks or instant noodles, how <strong>cash, cards and QRIS payments</strong> work, <strong>SIM card or eSIM</strong>, and what to do about <strong>money-changer scams, Bali Belly or a dog bite</strong>. The guides below are grouped by theme: trip prep, weather, holidays and festivals, visitor rules, shopping and souvenirs, and the latest travel news. Rules and prices change, so check each article’s update date.',
    relatedTitle: '📚 Trip-prep tools',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 Bali Trip Planner', desc: 'An itinerary for your days and interests' },
      { path: 'bali-budget-calculator/', label: '💰 Bali Budget Calculator', desc: 'Estimate a 5/7/10-day trip' },
      { path: `blog/category/${CAT_SLUG_EN['簽證通關']}/`, label: '🛂 Visa & Entry Guides', desc: 'Visa on arrival, e-visa and arrival steps' },
      { path: `blog/category/${CAT_SLUG_EN['新手指南']}/`, label: '🔰 Bali Beginner’s Guide', desc: 'Start here for your first trip' },
    ],
    faqs: [
      { q: 'What is the best time of year to visit Bali?', a: 'The dry season (roughly April to October) has the most settled weather for beaches and outdoor trips; July–August and the end of the year are peak season, with the highest flight and hotel prices. In the rainy season (roughly November to March) rain usually comes as afternoon or evening showers rather than all day, and prices are lower; just plan outdoor activities for the morning.' },
      { q: 'How do I pay in Bali, and how much cash should I bring?', a: 'The currency is the Indonesian rupiah (IDR). Larger restaurants, hotels and malls take cards, while street stalls, markets and taxis still mostly want cash, and more and more shops accept QRIS QR payments. Change money only at licensed money changers and count it before you leave; a rate far better than everyone else’s is usually a scam.' },
      { q: 'Is Bali safe for tourists?', a: 'Overall Bali is safe for visitors. The main risks are petty theft, money-changer scams, scooter accidents and monkeys grabbing belongings. If a dog or monkey bites you, see a doctor straight away about rabies shots; drink bottled water to lower the chance of Bali Belly. Travel insurance with overseas medical cover is strongly recommended.' },
      { q: 'What can’t I bring into Bali?', a: 'Drug offences are punished very severely in Indonesia, so never carry anything illegal. Bring prescriptions and original packaging for medication, declare cash worth IDR 100 million or more, and get a permit before flying a drone. Power banks must go in hand luggage, not checked bags. See the customs guide for food and other items.' },
    ],
    names: { start: 'Start here: common questions & packing list', people: 'Solo, family & travelling with parents', safety: 'Safety, health & insurance', flights: 'Flights, luggage & customs rules', money: 'Money, payments, SIM cards & budget', weather: 'Weather, rainy season & when to go', holidays: 'Holidays, festivals & leave planning', rules: 'Visitor rules, etiquette & culture', shopping: 'Souvenirs, shopping & shipping', transport: 'Transport, airport transfers & traffic', news: 'Travel news, policy & awards' },
  },
  'id': {
    title: (n) => `Tips Wisata Bali ${SEO_YEAR}: Cuaca, Tiket Pesawat, Uang, SIM Card & Keamanan (${n} Panduan) - Go Bali Go`,
    h1: (n) => `Tips Wisata Bali ${SEO_YEAR}: ${n} Panduan Sebelum Berangkat`,
    description: `Yang perlu kamu tahu sebelum ke Bali: waktu terbaik berkunjung dan musim hujan, tiket pesawat, aturan bagasi dan bea cukai, uang, pembayaran kartu dan QRIS, SIM card dan eSIM, penipuan, Bali Belly, dan tips keamanan lain, plus hari libur nasional dan berita wisata terbaru. Diperbarui ${SEO_YEAR}.`,
    ogDescription: `Cuaca, tiket pesawat, aturan bea cukai, uang, SIM card, keamanan, hari libur, dan berita wisata: semua yang perlu diketahui sebelum ke Bali, diperbarui ${SEO_YEAR}.`,
    pillarSlug: 'bali-travel-faqs-guide',
    pillarEyebrow: 'Wajib baca · 41 pertanyaan umum',
    pillarTitle: 'Pertanyaan yang malu kamu tanyakan, semua dijawab di sini',
    pillarText: 'Baca "41 Pertanyaan Canggung Seputar Bali" →',
    pillarDesc: 'Boleh minum air keran? Perlu kasih tip? Ada tisu di toilet? Pakai apa ke pura? Pertanyaan yang diam-diam dicari sebelum berangkat.',
    introHtml: 'Sebelum ke Bali, yang sering bikin bingung biasanya hal praktis: <strong>bulan terbaik untuk berkunjung</strong> dan apakah musim hujan berarti hujan seharian, <strong>kapan beli tiket pesawat</strong> dan boleh bawa power bank atau mi instan, cara pakai <strong>uang tunai, kartu, dan QRIS</strong>, <strong>SIM card atau eSIM</strong>, serta apa yang harus dilakukan soal <strong>penipuan money changer, Bali Belly, atau digigit anjing</strong>. Panduan di bawah dikelompokkan per tema: persiapan, cuaca, hari libur dan festival, aturan wisatawan, oleh-oleh, dan berita wisata terbaru. Aturan dan harga bisa berubah, jadi cek tanggal pembaruan tiap artikel.',
    relatedTitle: '📚 Alat persiapan perjalanan',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 Perencana Perjalanan Bali', desc: 'Itinerary sesuai hari dan minatmu' },
      { path: 'bali-budget-calculator/', label: '💰 Kalkulator Budget Bali', desc: 'Perkirakan biaya 5/7/10 hari' },
      { path: `blog/category/${CAT_SLUG_ID['簽證通關']}/`, label: '🛂 Panduan Visa & Imigrasi', desc: 'Visa on arrival, e-visa, dan proses kedatangan' },
      { path: `blog/category/${CAT_SLUG_ID['新手指南']}/`, label: '🔰 Panduan Pemula Bali', desc: 'Mulai di sini untuk perjalanan pertamamu' },
    ],
    faqs: [
      { q: 'Kapan waktu terbaik berlibur ke Bali?', a: 'Musim kemarau (sekitar April–Oktober) cuacanya paling stabil untuk pantai dan aktivitas luar ruang; Juli–Agustus dan akhir tahun adalah musim ramai dengan harga tiket dan hotel tertinggi. Di musim hujan (sekitar November–Maret) hujan biasanya turun sore atau malam, bukan seharian, dan harga lebih murah; cukup jadwalkan aktivitas luar ruang di pagi hari.' },
      { q: 'Bagaimana cara membayar di Bali?', a: 'Restoran besar, hotel, dan mal menerima kartu, sementara warung, pasar, dan sebagian taksi masih mengutamakan tunai, dan makin banyak toko menerima QRIS. Kalau menukar valuta asing, pakai money changer berizin dan hitung uangnya sebelum pergi; kurs yang jauh lebih bagus dari tempat lain biasanya penipuan.' },
      { q: 'Apakah Bali aman untuk wisatawan?', a: 'Secara umum Bali aman. Risiko utamanya pencurian kecil, penipuan money changer, kecelakaan motor, dan monyet yang merebut barang. Kalau digigit anjing atau monyet, segera ke dokter untuk vaksin rabies; minum air kemasan untuk mengurangi risiko Bali Belly. Asuransi perjalanan dengan perlindungan medis sangat disarankan.' },
      { q: 'Barang apa yang tidak boleh dibawa ke Bali?', a: 'Pelanggaran narkoba dihukum sangat berat di Indonesia. Bawa resep dan kemasan asli untuk obat-obatan, laporkan uang tunai senilai Rp100 juta atau lebih, dan urus izin sebelum menerbangkan drone. Power bank harus di bagasi kabin, bukan bagasi tercatat. Lihat panduan bea cukai untuk makanan dan barang lain.' },
    ],
    names: { start: 'Mulai di sini: pertanyaan umum & daftar bawaan', people: 'Solo, keluarga & bersama orang tua', safety: 'Keamanan, kesehatan & asuransi', flights: 'Tiket pesawat, bagasi & bea cukai', money: 'Uang, pembayaran, SIM card & budget', weather: 'Cuaca, musim hujan & waktu terbaik', holidays: 'Hari libur, festival & cuti', rules: 'Aturan wisatawan, etika & budaya', shopping: 'Oleh-oleh, belanja & pengiriman', transport: 'Transportasi, antar-jemput bandara & macet', news: 'Berita wisata, kebijakan & penghargaan' },
  },
};

// ── 新聞存檔（僅 zh-hk / zh-cn / en / id 有靜態分類頁；繁中是 /news/）─────────
// 依新聞主題分組：用繁中原標題推斷主題（同 /news/category/ 的規則，見 newsTopics.ts），
// 推薦卡自動指向最新一則（使用者指定）。
const NEWS_ORDER = ['簽證', '交通', '天氣', '治安', '景點', '活動', '政策'] as const;
const NEWS_EMOJI: Record<string, string> = { '簽證': '🛂', '交通': '🚗', '天氣': '🌦️', '治安': '🛡️', '景點': '🏝️', '活動': '🎉', '政策': '📜' };

type NewsStrings = Omit<RichStrings, 'pillarSlug'>;
const NEWS: Record<Lang, NewsStrings> = {
  'zh-tw': null as unknown as NewsStrings, // 繁中走 /news/，不會用到
  'zh-hk': {
    title: (n) => `峇里島新聞 ${SEO_YEAR}｜每日最新消息：入境簽證、天氣火山、交通、治安 ${n} 則 - Go Bali Go`,
    h1: (n) => `峇里島新聞｜每日最新消息 ${n} 則`,
    description: `最新更新 {date}。每日整理峇里島最新消息：入境同簽證新規、天氣同火山示警、航班同交通異動、治安提醒、景點收費同節慶活動，由長住印尼嘅團隊彙編，${SEO_YEAR} 持續更新。`,
    ogDescription: `峇里島每日最新消息：入境簽證、天氣火山、交通、治安、景點同活動，${SEO_YEAR} 持續更新。`,
    pillarEyebrow: '最新一則 · 每日更新',
    pillarTitle: '峇里島今日發生咩事？',
    pillarText: '睇最新一則峇里島新聞 →',
    pillarDesc: '每日彙整入境、天氣、交通、治安同活動嘅重點消息，出發前同身喺峇里島都用得着。',
    introHtml: '呢度係<strong>峇里島每日新聞</strong>嘅完整存檔，由長住印尼嘅團隊追蹤當地新聞、政府公告同社群消息整理而成，唔係機器轉載。下面按主題分類：<strong>入境同簽證新規</strong>、<strong>航班同交通異動</strong>、<strong>天氣、海浪同火山示警</strong>、<strong>治安同安全提醒</strong>、<strong>景點收費同開放</strong>、<strong>節慶活動</strong>同<strong>政策法規</strong>，每組由新到舊排列。新聞內容會過時，出發前請以最新一則同官方公告為準。',
    relatedTitle: '📚 長期有效嘅攻略',
    relatedItems: [
      { path: 'blog/category/簽證通關/', label: '🛂 簽證通關攻略', desc: '落地簽、電子簽同入境流程' },
      { path: 'blog/category/旅遊專題/', label: '🧳 行前須知', desc: '天氣、行李、找換同安全' },
      { path: 'blog/category/叫車包車/', label: '🚗 交通攻略', desc: '包車、叫車同機場接送' },
      { path: 'blog/category/新手指南/', label: '🔰 峇里島新手指南', desc: '第一次去峇里島由呢度開始' },
    ],
    faqs: [
      { q: '峇里島新聞幾耐更新一次？', a: '基本上每日更新，重大消息通常喺發生後 24 小時內整理上稿。每篇新聞都會標示日期，同一件事有後續發展會再更新。' },
      { q: '峇里島而家安唔安全？', a: '整體嚟講峇里島對旅客算安全，主要風險係小偷、找換騙案同交通意外。出發前睇吓「治安」分組嘅最新提醒，避開臨時封路或者示警區域。' },
      { q: '峇里島入境規定有冇變？', a: '簽證、旅遊稅同入境卡規定不定期調整。最新消息睇「簽證」分組，完整申請流程請睇簽證通關攻略，出發前 1～2 星期再確認一次。' },
      { q: '新聞內容嚟自邊度？可信嗎？', a: '取材自印尼主要新聞網站、政府同機場公告，由團隊人手整理同翻譯，唔係自動抓取。涉及規定同價錢嘅資訊，請以官方公告為準。' },
    ],
    names: { latest: '最新消息', '簽證': '入境・簽證新規', '交通': '航班・交通異動', '天氣': '天氣・海浪・火山示警', '治安': '治安・安全提醒', '景點': '景點收費・開放消息', '活動': '節慶・活動', '政策': '政策・法規・環境' },
  },
  'zh-cn': {
    title: (n) => `巴厘岛新闻 ${SEO_YEAR}｜每日最新消息：入境签证、天气火山、交通、治安 ${n} 则 - Go Bali Go`,
    h1: (n) => `巴厘岛新闻｜每日最新消息 ${n} 则`,
    description: `最新更新 {date}。每日整理巴厘岛最新消息：入境与签证新规、天气与火山预警、航班与交通变动、治安提醒、景点收费与节庆活动，由长住印尼的团队汇编，${SEO_YEAR} 持续更新。`,
    ogDescription: `巴厘岛每日最新消息：入境签证、天气火山、交通、治安、景点与活动，${SEO_YEAR} 持续更新。`,
    pillarEyebrow: '最新一则 · 每日更新',
    pillarTitle: '巴厘岛今天发生了什么？',
    pillarText: '读最新一则巴厘岛新闻 →',
    pillarDesc: '每日汇总入境、天气、交通、治安和活动的重点消息，出发前和人在巴厘岛都用得上。',
    introHtml: '这里是<strong>巴厘岛每日新闻</strong>的完整存档，由长住印尼的团队追踪当地新闻、政府公告和社群消息整理而成，不是机器转载。下面按主题分类：<strong>入境与签证新规</strong>、<strong>航班与交通变动</strong>、<strong>天气、海浪与火山预警</strong>、<strong>治安与安全提醒</strong>、<strong>景点收费与开放</strong>、<strong>节庆活动</strong>和<strong>政策法规</strong>，每组从新到旧排列。新闻内容会过时，出发前请以最新一则和官方公告为准。',
    relatedTitle: '📚 长期有效的攻略',
    relatedItems: [
      { path: 'blog/category/簽證通關/', label: '🛂 签证通关攻略', desc: '落地签、电子签与入境流程' },
      { path: 'blog/category/旅遊專題/', label: '🧳 行前须知', desc: '天气、行李、换钱与安全' },
      { path: 'blog/category/叫車包車/', label: '🚗 交通攻略', desc: '包车、打车与机场接送' },
      { path: 'blog/category/新手指南/', label: '🔰 巴厘岛新手指南', desc: '第一次去巴厘岛从这里开始' },
    ],
    faqs: [
      { q: '巴厘岛新闻多久更新一次？', a: '基本上每天更新，重大消息通常在发生后 24 小时内整理上线。每篇新闻都标有日期，同一件事有后续进展会再更新。' },
      { q: '巴厘岛现在安全吗？', a: '总体来说巴厘岛对游客算安全，主要风险是小偷、换钱诈骗和交通事故。出发前看看「治安」分组的最新提醒，避开临时封路或预警区域。' },
      { q: '巴厘岛入境规定有变化吗？', a: '签证、旅游税和入境卡规定会不定期调整。最新消息看「签证」分组，完整申请流程请看签证通关攻略，出发前 1～2 周再确认一次。' },
      { q: '新闻内容来自哪里？可信吗？', a: '取材自印尼主要新闻网站、政府和机场公告，由团队人工整理和翻译，不是自动抓取。涉及规定和价格的信息，请以官方公告为准。' },
    ],
    names: { latest: '最新消息', '簽證': '入境・签证新规', '交通': '航班・交通变动', '天氣': '天气・海浪・火山预警', '治安': '治安・安全提醒', '景點': '景点收费・开放消息', '活動': '节庆・活动', '政策': '政策・法规・环境' },
  },
  en: {
    title: (n) => `Bali News Today: Latest Updates for Tourists on Entry Rules, Weather, Volcanoes & Safety - Go Bali Go`,
    h1: (n) => `Bali News Today: Latest Updates for Travellers (${n} Stories)`,
    description: `Updated {date}. Today’s Bali news for travellers: visa and entry rules, weather and volcano alerts, flights and ferries, safety warnings, attraction fees and festivals, compiled by a team living in Indonesia.`,
    ogDescription: `Daily Bali news for travellers: entry rules, weather and volcano alerts, transport, safety, attractions and events — ${SEO_YEAR}.`,
    pillarEyebrow: 'Latest story · Updated daily',
    pillarTitle: 'What’s happening in Bali today?',
    pillarText: 'Read the latest Bali news →',
    pillarDesc: 'A daily round-up of what matters for visitors: entry rules, weather, transport, safety and events.',
    introHtml: 'This is the full archive of our <strong>daily Bali news</strong>, compiled by a team living in Indonesia from local news outlets, government announcements and community reports — not machine-scraped. Stories are grouped by topic: <strong>visa and entry rule changes</strong>, <strong>flights and transport</strong>, <strong>weather, waves and volcano alerts</strong>, <strong>safety warnings</strong>, <strong>attraction fees and openings</strong>, <strong>festivals and events</strong> and <strong>policy</strong>, newest first in each group. News goes out of date, so check the latest story and official announcements before you travel.',
    relatedTitle: '📚 Evergreen guides',
    relatedItems: [
      { path: `blog/category/${CAT_SLUG_EN['簽證通關']}/`, label: '🛂 Visa & Entry Guides', desc: 'Visa on arrival, e-VOA and arrival steps' },
      { path: `blog/category/${CAT_SLUG_EN['旅遊專題']}/`, label: '🧳 Bali Travel Tips', desc: 'Weather, luggage, money and safety' },
      { path: `blog/category/${CAT_SLUG_EN['叫車包車']}/`, label: '🚗 Getting Around Bali', desc: 'Drivers, ride-hailing and airport transfers' },
      { path: `blog/category/${CAT_SLUG_EN['新手指南']}/`, label: '🔰 Bali Beginner’s Guide', desc: 'Start here for your first trip' },
    ],
    faqs: [
      { q: 'How often is the Bali news updated?', a: 'Usually every day, and major stories are typically covered within 24 hours. Every story is dated, and follow-ups are added when a situation develops.' },
      { q: 'Is Bali safe right now?', a: 'Overall Bali is safe for visitors; the main risks are petty theft, money-exchange scams and road accidents. Check the latest stories in the “Safety” group before you go and avoid closed roads or alert zones.' },
      { q: 'Have Bali’s entry rules changed?', a: 'Visa, tourist levy and arrival card rules change from time to time. See the “Visa and entry” group for the latest news and the visa guides for the full process, and check again 1–2 weeks before you fly.' },
      { q: 'Where does the news come from?', a: 'From major Indonesian news outlets and government and airport announcements, summarised and translated by our team rather than scraped automatically. For rules and prices, official announcements take precedence.' },
    ],
    names: { latest: 'Latest Bali news', '簽證': 'Visa and entry rules', '交通': 'Flights and transport', '天氣': 'Weather, waves and volcano alerts', '治安': 'Safety and security', '景點': 'Attractions: fees and openings', '活動': 'Festivals and events', '政策': 'Policy, regulations and environment' },
  },
  id: {
    title: (n) => `Berita Bali Hari Ini: Info Terkini Cuaca, Penyeberangan, Lalu Lintas, Wisata & Keamanan - Go Bali Go`,
    h1: (n) => `Berita Bali Hari Ini: Info Terkini untuk Wisatawan (${n} Berita)`,
    description: `Diperbarui {date}. Berita Bali terkini untuk wisatawan: prakiraan cuaca, gunung api, penerbangan dan feri, lalu lintas, keamanan, tiket objek wisata dan festival, dirangkum tim yang tinggal di Indonesia.`,
    ogDescription: `Berita Bali harian: imigrasi, cuaca dan gunung api, transportasi, keamanan, objek wisata dan acara — ${SEO_YEAR}.`,
    pillarEyebrow: 'Berita terbaru · Diperbarui setiap hari',
    pillarTitle: 'Ada apa di Bali hari ini?',
    pillarText: 'Baca berita Bali terbaru →',
    pillarDesc: 'Rangkuman harian yang penting untuk wisatawan: aturan masuk, cuaca, transportasi, keamanan dan acara.',
    introHtml: 'Ini arsip lengkap <strong>berita Bali harian</strong> kami, dirangkum tim yang tinggal di Indonesia dari media lokal, pengumuman pemerintah dan laporan komunitas — bukan hasil salin otomatis. Berita dikelompokkan per topik: <strong>aturan visa dan kedatangan</strong>, <strong>penerbangan dan transportasi</strong>, <strong>cuaca, gelombang dan peringatan gunung api</strong>, <strong>keamanan</strong>, <strong>tiket dan pembukaan objek wisata</strong>, <strong>festival dan acara</strong> serta <strong>kebijakan</strong>, dari yang terbaru. Berita bisa cepat usang, jadi cek berita terbaru dan pengumuman resmi sebelum berangkat.',
    relatedTitle: '📚 Panduan yang selalu relevan',
    relatedItems: [
      { path: `blog/category/${CAT_SLUG_ID['旅遊專題']}/`, label: '🧳 Tips Wisata Bali', desc: 'Cuaca, bagasi, uang dan keamanan' },
      { path: `blog/category/${CAT_SLUG_ID['叫車包車']}/`, label: '🚗 Transportasi Bali', desc: 'Sewa mobil, ojek online dan antar-jemput bandara' },
      { path: `blog/category/${CAT_SLUG_ID['新手指南']}/`, label: '🔰 Panduan Pemula Bali', desc: 'Mulai di sini untuk perjalanan pertamamu' },
      { path: `blog/category/${CAT_SLUG_ID['美食景點活動']}/`, label: '🏝️ Tempat Wisata & Kuliner', desc: 'Objek wisata, restoran dan aktivitas' },
    ],
    faqs: [
      { q: 'Seberapa sering berita Bali diperbarui?', a: 'Umumnya setiap hari, dan berita penting biasanya dirangkum dalam 24 jam. Setiap berita diberi tanggal, dan perkembangan lanjutan ditambahkan bila ada.' },
      { q: 'Apakah Bali aman saat ini?', a: 'Secara umum Bali aman untuk wisatawan; risiko utamanya pencurian kecil, penipuan penukaran uang dan kecelakaan lalu lintas. Cek berita terbaru di kelompok “Keamanan” sebelum berangkat dan hindari jalan yang ditutup atau zona peringatan.' },
      { q: 'Apakah cuaca dan gunung api di Bali memengaruhi penerbangan?', a: 'Kadang-kadang. Erupsi gunung api atau cuaca buruk bisa menunda atau membatalkan penerbangan dan penyeberangan kapal. Pantau kelompok “Cuaca” dan cek status dengan maskapai atau operator kapal sebelum berangkat.' },
      { q: 'Dari mana sumber beritanya?', a: 'Dari media utama Indonesia serta pengumuman pemerintah dan bandara, dirangkum oleh tim kami, bukan diambil otomatis. Untuk aturan dan harga, pengumuman resmi tetap menjadi acuan.' },
    ],
    names: { latest: 'Berita Bali terkini', '簽證': 'Visa dan aturan kedatangan', '交通': 'Penerbangan dan transportasi', '天氣': 'Cuaca, gelombang dan gunung api', '治安': 'Keamanan', '景點': 'Objek wisata: tiket dan pembukaan', '活動': 'Festival dan acara', '政策': 'Kebijakan, aturan dan lingkungan' },
  },
};

function newsConfig(lang: Lang, count: number, allSlugs: string[], srcPosts: { data: { title: string; newsCategory?: string } }[]): ResolvedConfig {
  const { names, title, h1, ...s } = NEWS[lang];
  const by = new Map<string, string[]>(NEWS_ORDER.map(t => [t, []]));
  allSlugs.forEach((sl, i) => { const t = srcPosts[i] && primaryNewsTopic(srcPosts[i]); if (t) by.get(t)?.push(sl); });
  const groups = NEWS_ORDER.map(t => ({ emoji: NEWS_EMOJI[t], name: names[t], slugs: by.get(t)! })).filter(g => g.slugs.length > 0);
  // 主題分組第一組可能好幾個月沒新消息，最前面先放最新 10 則
  groups.unshift({ emoji: '🆕', name: names.latest, slugs: allSlugs.slice(0, 10) });
  return { ...s, pillarSlug: allSlugs[0] ?? '', title: title(count), h1: h1(count), groups, featuredSlugs: allSlugs.slice(0, 10), isRich: true };
}

// ── 遊記分享：依旅伴與主題自動分組（slug 關鍵字，順序即優先序）＋各語言文案 ─────────
const STORY_GROUP_RULES: { key: string; emoji: string; re: RegExp }[] = [
  { key: 'start', emoji: '🧭', re: /^(rc-is-bali-worth-visiting|bali-travel-review-not-cheap|bali-travel-observations-tourists-culture|first-time-bali-trip|bali-8-day-trip-highlights)$/ },
  { key: 'family', emoji: '👨‍👩‍👧', re: /kids|family|mother-daughter|elderly|pregnan/i },
  { key: 'couple', emoji: '💑', re: /honeymoon|romantic|valentines|birthday/i },
  { key: 'solo', emoji: '🧘', re: /solo|healing|soul|spiritual|girls-trip/i },
  { key: 'islands', emoji: '🏝️', re: /nusa-penida|gili|komodo|lombok|lovina/i },
  { key: 'experiences', emoji: '🐬', re: /safari|marine|coffee|luwak|spa-|surf|parasailing|photography|local-experience|agency|ayana|le-cliff|varuna|things-to-do/i },
  { key: 'budget', emoji: '💸', re: /budget|cash|mistakes|not-cheap|beauty-and-dark|how-to-write|tips-recommendations|trip-review|traffic/i },
  { key: 'itinerary', emoji: '🗓️', re: /\d+-?days?|d4n|itinerary|travelogue|trip|adventure|revisited|kummel|independent|free-travel|hidden-gems|landmarks|scooter|alas-harum/i },
];
const STORY_FEATURED = ['rc-is-bali-worth-visiting', 'bali-9-day-family-trip-driver-villa-seminyak', 'bali-nusa-penida-gili-itinerary', 'bali-10-day-trip-food-shopping-guide', 'bali-solo-travel-tanah-lot-uluwatu-one-day', 'bali-budget-trip-11-days', 'Bali-with-kids-lovina-waterbom', 'bali-travel-review-not-cheap', 'bali-honeymoon-travel-guide', '5d4n-bali-jimbaran-seminyak-ubud'];

const STORY: Record<Lang, RichStrings> = {
  'zh-tw': {
    title: (n) => `峇里島遊記 ${SEO_YEAR}｜自由行行程分享：親子、蜜月、獨旅、跳島 5～12 天真實心得 ${n} 篇 - Go Bali Go`,
    h1: (n) => `峇里島遊記分享 ${SEO_YEAR}｜${n} 篇旅人真實行程與心得`,
    description: `看別人怎麼玩峇里島：親子、家族、蜜月、獨旅的真實遊記，5 天到 12 天的自由行行程、包車與住宿安排、花費公開、踩雷心得，還有佩尼達島、吉利島、科摩多跳島紀錄，${SEO_YEAR} 持續更新。`,
    ogDescription: `親子、蜜月、獨旅、跳島的峇里島真實遊記：行程天數、包車住宿、花費與踩雷心得，${SEO_YEAR} 持續更新。`,
    pillarSlug: 'bali-ultimate-guide-2026',
    pillarEyebrow: '看完遊記 · 開始規劃',
    pillarTitle: '想照著遊記排行程？先看這篇總整理',
    pillarText: `讀「${SEO_YEAR} 峇里島自由行終極指南」→`,
    pillarDesc: '26 項行前準備、現地實用知識、真實踩雷經驗與省錢技巧全收錄。一篇看完，新手變老手。',
    introHtml: '規劃峇里島最好的參考，往往是別人真的走過的行程。這裡收錄旅人的<strong>峇里島自由行遊記</strong>：<strong>帶小孩和長輩的家族旅行</strong>、<strong>蜜月與情侶旅行</strong>、<strong>一個人的獨旅與療癒之旅</strong>，以及<strong>佩尼達島、吉利島、科摩多</strong>的跳島紀錄。每篇都有實際的天數安排、包車或叫車的經驗、住在哪一區，不少還公開了花費和踩雷心得。依旅伴類型找最接近你的那一篇，再按天數往下看。',
    relatedTitle: '📚 看完遊記，開始規劃',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 峇里島行程規劃工具', desc: '依天數與興趣產生行程' },
      { path: 'blog/category/峇里島分區攻略/', label: '🗺️ 峇里島分區攻略', desc: '各區特色與適合誰' },
      { path: 'blog/category/家庭親子/', label: '👨‍👩‍👧 峇里島親子旅遊', desc: '親子飯店、樂園與雨天備案' },
      { path: 'blog/category/住宿推薦/', label: '🏨 峇里島住宿推薦', desc: '8 大區域飯店 Villa 比較' },
    ],
    faqs: [
      { q: '峇里島自由行玩幾天比較剛好？', a: '這裡的遊記多半是 5～10 天。第一次去排 5～7 天，大約能玩南部海灘區加烏布；想加佩尼達島、吉利島或火山日出，就要排到 8～10 天以上。峇里島塞車嚴重，天數太少會把時間花在路上。' },
      { q: '峇里島旅遊大概要花多少錢？', a: '差距主要在住宿等級和交通方式：住平價飯店、多用叫車 App，和住私人泳池 Villa、天天包車，花費可以差好幾倍。想抓預算可以先看公開花費的遊記，再用預算計算機依天數試算。' },
      { q: '帶小孩去峇里島要怎麼安排？', a: '親子遊記多半會選努沙杜瓦、沙努爾或有 Kids Club 的度假村當基地，搭配動物園、海豚、水上樂園，行程排鬆一點、中午回飯店休息。移動建議包車，比叫車方便放推車和行李。' },
      { q: '蜜月去峇里島怎麼排？', a: '常見的安排是前段住烏布的叢林 Villa、後段住烏魯瓦圖或金巴蘭看海和夕陽，加上 SPA、懸崖餐廳和海灘俱樂部。蜜月遊記和浪漫行程整理在上方的「蜜月・情侶」分組。' },
    ],
    names: { start: '先看：值得去嗎？真實心得', family: '親子・家族・帶長輩遊記', couple: '蜜月・情侶・浪漫旅行', solo: '獨旅・療癒・閨蜜之旅', islands: '跳島遊記：佩尼達、吉利、科摩多、羅威納', experiences: '體驗開箱：動物園、海豚、咖啡、衝浪', budget: '花費公開・踩雷・旅後心得', itinerary: '依天數看行程：5～12 天自由行遊記' },
  },
  'zh-hk': {
    title: (n) => `峇里島遊記 ${SEO_YEAR}｜自由行行程分享：親子、蜜月、獨遊、跳島 5～12 日真實心得 ${n} 篇 - Go Bali Go`,
    h1: (n) => `峇里島遊記分享 ${SEO_YEAR}｜${n} 篇旅人真實行程同心得`,
    description: `睇吓人哋點玩峇里島：親子、家族、蜜月、獨遊嘅真實遊記，5 日到 12 日嘅自由行行程、包車同住宿安排、使費公開、中伏心得，仲有佩尼達島、吉利島、科摩多跳島紀錄，${SEO_YEAR} 持續更新。`,
    ogDescription: `親子、蜜月、獨遊、跳島嘅峇里島真實遊記：行程日數、包車住宿、使費同中伏心得，${SEO_YEAR} 持續更新。`,
    pillarSlug: 'bali-ultimate-guide-2026',
    pillarEyebrow: '睇完遊記 · 開始規劃',
    pillarTitle: '想跟住遊記排行程？先睇呢篇總整理',
    pillarText: `睇「${SEO_YEAR} 峇里島自由行終極指南」→`,
    pillarDesc: '26 項行前準備、當地實用知識、真實中伏經驗同慳錢技巧全收錄。一篇睇晒，新手變老手。',
    introHtml: '規劃峇里島最好嘅參考，往往係人哋真係行過嘅行程。呢度收錄旅人嘅<strong>峇里島自由行遊記</strong>：<strong>帶小朋友同長輩嘅家族旅行</strong>、<strong>蜜月同情侶旅行</strong>、<strong>一個人嘅獨遊同療癒之旅</strong>，同埋<strong>佩尼達島、吉利島、科摩多</strong>嘅跳島紀錄。每篇都有實際嘅日數安排、包車或者叫車嘅經驗、住喺邊區，唔少仲公開咗使費同中伏心得。按旅伴類型搵最接近你嗰篇，再按日數往下睇。',
    relatedTitle: '📚 睇完遊記，開始規劃',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 峇里島行程規劃工具', desc: '按日數同興趣整行程' },
      { path: 'blog/category/峇里島分區攻略/', label: '🗺️ 峇里島分區攻略', desc: '各區特色同啱邊類人' },
      { path: 'blog/category/家庭親子/', label: '👨‍👩‍👧 峇里島親子旅遊', desc: '親子酒店、樂園同落雨備案' },
      { path: 'blog/category/住宿推薦/', label: '🏨 峇里島住宿推薦', desc: '8 大區域酒店 Villa 比較' },
    ],
    faqs: [
      { q: '峇里島自由行玩幾多日啱啱好？', a: '呢度嘅遊記多數係 5～10 日。第一次去排 5～7 日，大約玩到南部海灘區加烏布；想加佩尼達島、吉利島或者火山日出，就要排到 8～10 日以上。峇里島塞車好嚴重，日數太少會將時間嘥喺路上。' },
      { q: '去峇里島旅行大概要幾多錢？', a: '差距主要喺住宿級數同交通方式：住平價酒店、多用叫車 App，同住私人泳池 Villa、日日包車，使費可以差好幾倍。想估預算可以先睇公開使費嘅遊記，再用預算計算機按日數試算。' },
      { q: '帶小朋友去峇里島點安排？', a: '親子遊記多數會揀努沙杜瓦、沙努爾或者有 Kids Club 嘅度假村做基地，配合動物園、海豚、水上樂園，行程排鬆啲、中午返酒店休息。移動建議包車，比叫車方便放 BB 車同行李。' },
      { q: '蜜月去峇里島點排？', a: '常見安排係前段住烏布嘅叢林 Villa、後段住烏魯瓦圖或者金巴蘭睇海同日落，加埋 SPA、懸崖餐廳同海灘俱樂部。蜜月遊記同浪漫行程整理喺上面「蜜月・情侶」分組。' },
    ],
    names: { start: '先睇：值唔值得去？真實心得', family: '親子・家族・帶長輩遊記', couple: '蜜月・情侶・浪漫旅行', solo: '獨遊・療癒・姊妹之旅', islands: '跳島遊記：佩尼達、吉利、科摩多、羅威納', experiences: '體驗開箱：動物園、海豚、咖啡、衝浪', budget: '使費公開・中伏・旅後心得', itinerary: '按日數睇行程：5～12 日自由行遊記' },
  },
  'zh-cn': {
    title: (n) => `巴厘岛游记 ${SEO_YEAR}｜自由行行程分享：亲子、蜜月、独旅、跳岛 5～12 天真实心得 ${n} 篇 - Go Bali Go`,
    h1: (n) => `巴厘岛游记分享 ${SEO_YEAR}｜${n} 篇旅人真实行程与心得`,
    description: `看别人怎么玩巴厘岛：亲子、家族、蜜月、独旅的真实游记，5 天到 12 天的自由行行程、包车与住宿安排、花费公开、踩坑心得，还有佩尼达岛、吉利岛、科莫多跳岛记录，${SEO_YEAR} 持续更新。`,
    ogDescription: `亲子、蜜月、独旅、跳岛的巴厘岛真实游记：行程天数、包车住宿、花费与踩坑心得，${SEO_YEAR} 持续更新。`,
    pillarSlug: 'bali-ultimate-guide-2026',
    pillarEyebrow: '看完游记 · 开始规划',
    pillarTitle: '想照着游记排行程？先看这篇总整理',
    pillarText: `读「${SEO_YEAR} 巴厘岛自由行终极指南」→`,
    pillarDesc: '26 项行前准备、当地实用知识、真实踩坑经验与省钱技巧全收录。一篇看完，新手变老手。',
    introHtml: '规划巴厘岛最好的参考，往往是别人真正走过的行程。这里收录旅人的<strong>巴厘岛自由行游记</strong>：<strong>带孩子和老人的家族旅行</strong>、<strong>蜜月与情侣旅行</strong>、<strong>一个人的独旅与疗愈之旅</strong>，以及<strong>佩尼达岛、吉利岛、科莫多</strong>的跳岛记录。每篇都有实际的天数安排、包车或打车的经验、住在哪个区，不少还公开了花费和踩坑心得。按旅伴类型找最接近你的那一篇，再按天数往下看。',
    relatedTitle: '📚 看完游记，开始规划',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 巴厘岛行程规划工具', desc: '按天数与兴趣生成行程' },
      { path: 'blog/category/峇里島分區攻略/', label: '🗺️ 巴厘岛分区攻略', desc: '各区特色与适合谁' },
      { path: 'blog/category/家庭親子/', label: '👨‍👩‍👧 巴厘岛亲子旅游', desc: '亲子酒店、乐园与雨天备案' },
      { path: 'blog/category/住宿推薦/', label: '🏨 巴厘岛住宿推荐', desc: '8 大区域酒店 Villa 比较' },
    ],
    faqs: [
      { q: '巴厘岛自由行玩几天比较合适？', a: '这里的游记大多是 5～10 天。第一次去安排 5～7 天，大约能玩南部海滩区加乌布；想加佩尼达岛、吉利岛或火山日出，就要排到 8～10 天以上。巴厘岛堵车严重，天数太少会把时间花在路上。' },
      { q: '巴厘岛旅游大概要花多少钱？', a: '差距主要在住宿档次和出行方式：住平价酒店、多用打车 App，和住私人泳池 Villa、天天包车，花费可以差好几倍。想估预算可以先看公开花费的游记，再用预算计算器按天数试算。' },
      { q: '带孩子去巴厘岛怎么安排？', a: '亲子游记大多选努沙杜瓦、沙努尔或有 Kids Club 的度假村当基地，搭配动物园、海豚、水上乐园，行程排松一点、中午回酒店休息。出行建议包车，比打车方便放推车和行李。' },
      { q: '蜜月去巴厘岛怎么安排？', a: '常见安排是前段住乌布的丛林 Villa、后段住乌鲁瓦图或金巴兰看海和日落，加上 SPA、悬崖餐厅和海滩俱乐部。蜜月游记和浪漫行程整理在上方「蜜月・情侣」分组。' },
    ],
    names: { start: '先看：值得去吗？真实心得', family: '亲子・家族・带老人游记', couple: '蜜月・情侣・浪漫旅行', solo: '独旅・疗愈・闺蜜之旅', islands: '跳岛游记：佩尼达、吉利、科莫多、罗威纳', experiences: '体验开箱：动物园、海豚、咖啡、冲浪', budget: '花费公开・踩坑・旅后心得', itinerary: '按天数看行程：5～12 天自由行游记' },
  },
  en: {
    title: (n) => `Bali Travel Stories ${SEO_YEAR}: Real Itineraries from Families, Couples & Solo Travellers (5–12 Days) - Go Bali Go`,
    h1: (n) => `Bali Travel Stories ${SEO_YEAR}: ${n} Real Trips and Itineraries`,
    description: `See how other travellers did Bali: real trip reports from families, couples, honeymooners and solo travellers — 5- to 12-day itineraries, drivers and where they stayed, what it cost, what went wrong, plus island-hopping to Nusa Penida, the Gilis and Komodo. Updated for ${SEO_YEAR}.`,
    ogDescription: `Real Bali trip reports from families, couples, solo travellers and island-hoppers: itineraries, where to stay, costs and lessons learned — ${SEO_YEAR}.`,
    pillarSlug: 'bali-ultimate-guide-2026',
    pillarEyebrow: 'From stories to plans',
    pillarTitle: 'Want to plan a trip like these? Start here',
    pillarText: `Read "The Ultimate Bali Travel Guide ${SEO_YEAR}" →`,
    pillarDesc: '26 things to prepare, practical on-the-ground know-how, real mistakes and money-saving tips in one read.',
    introHtml: 'The best way to plan Bali is often to follow a trip someone has actually taken. These are real <strong>Bali trip reports</strong>: <strong>families with kids and grandparents</strong>, <strong>honeymoons and couples’ getaways</strong>, <strong>solo and healing trips</strong>, and <strong>island-hopping to Nusa Penida, the Gili Islands and Komodo</strong>. Each one shows how many days they spent where, how they got around and which area they stayed in, and many share what it cost and what they would do differently. Find the trip closest to yours by who you’re travelling with, then browse by trip length.',
    relatedTitle: '📚 From stories to planning',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 Bali Trip Planner', desc: 'An itinerary for your days and interests' },
      { path: `blog/category/${CAT_SLUG_EN['峇里島分區攻略']}/`, label: '🗺️ Bali Area Guides', desc: 'What each area is like and who it suits' },
      { path: `blog/category/${CAT_SLUG_EN['家庭親子']}/`, label: '👨‍👩‍👧 Bali with Kids', desc: 'Family resorts, attractions and rainy-day ideas' },
      { path: `blog/category/${CAT_SLUG_EN['住宿推薦']}/`, label: '🏨 Where to Stay in Bali', desc: 'Hotels and villas across 8 areas' },
    ],
    faqs: [
      { q: 'How many days are enough for Bali?', a: 'Most trips here run 5–10 days. Five to seven days covers the southern beach areas plus Ubud on a first visit; add Nusa Penida, the Gilis or a volcano sunrise and you need 8–10 days or more. Traffic is heavy, so a very short trip ends up spent on the road.' },
      { q: 'How much does a trip to Bali cost?', a: 'The big differences are where you stay and how you get around: a budget hotel and ride-hailing apps versus a private pool villa and a daily driver can differ several times over. Start with the trip reports that share their spending, then estimate yours with the budget calculator.' },
      { q: 'How should I plan Bali with kids?', a: 'Families here often base themselves in Nusa Dua, Sanur or a resort with a kids club, mix in the zoo, dolphins and a water park, keep days loose and head back to the hotel at midday. A private driver is easier than ride-hailing with a stroller and bags.' },
      { q: 'How should I plan a honeymoon in Bali?', a: 'A popular split is a jungle villa in Ubud first, then Uluwatu or Jimbaran for the sea and sunsets, with spa days, a cliffside dinner and a beach club. Honeymoon trip reports and romantic ideas are grouped under “Honeymoons and couples” above.' },
    ],
    names: { start: 'Start here: is Bali worth it? Honest takes', family: 'Families, kids and grandparents', couple: 'Honeymoons and couples', solo: 'Solo, healing and girls’ trips', islands: 'Island-hopping: Nusa Penida, Gilis, Komodo, Lovina', experiences: 'Experiences: safari, dolphins, coffee, surfing', budget: 'Costs, mistakes and lessons learned', itinerary: 'Itineraries by length: 5 to 12 days' },
  },
  id: {
    title: (n) => `Cerita Liburan ke Bali ${SEO_YEAR}: Itinerary Nyata Keluarga, Pasangan & Solo Traveler (5–12 Hari) - Go Bali Go`,
    h1: (n) => `Cerita Traveling Bali ${SEO_YEAR}: ${n} Kisah dan Itinerary Nyata`,
    description: `Lihat cara wisatawan lain liburan ke Bali: cerita nyata keluarga, pasangan, bulan madu dan solo traveler — itinerary 5 sampai 12 hari, sewa mobil dan area menginap, rincian biaya, pengalaman salah langkah, plus island hopping ke Nusa Penida, Gili dan Komodo. Diperbarui ${SEO_YEAR}.`,
    ogDescription: `Cerita nyata liburan ke Bali dari keluarga, pasangan, solo traveler dan island hopping: itinerary, penginapan, biaya dan pelajaran — ${SEO_YEAR}.`,
    pillarSlug: 'bali-ultimate-guide-2026',
    pillarEyebrow: 'Dari cerita ke rencana',
    pillarTitle: 'Ingin liburan seperti mereka? Mulai dari sini',
    pillarText: `Baca "Panduan Lengkap Liburan ke Bali ${SEO_YEAR}" →`,
    pillarDesc: '26 hal yang perlu disiapkan, tips praktis di lapangan, pengalaman salah langkah dan cara hemat dalam satu artikel.',
    introHtml: 'Referensi terbaik untuk merencanakan liburan ke Bali sering kali adalah perjalanan yang benar-benar dijalani orang lain. Di sini ada <strong>cerita traveling ke Bali</strong>: <strong>liburan keluarga bersama anak dan orang tua</strong>, <strong>bulan madu dan liburan pasangan</strong>, <strong>solo traveling dan perjalanan healing</strong>, serta <strong>island hopping ke Nusa Penida, Gili dan Komodo</strong>. Setiap cerita menunjukkan berapa hari di mana, cara berkeliling dan area menginap, dan banyak yang membagikan biaya serta pelajaran dari perjalanannya. Cari cerita yang paling mirip dengan rencanamu berdasarkan teman perjalanan, lalu lihat berdasarkan lama liburan.',
    relatedTitle: '📚 Dari cerita ke rencana',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 Perencana Itinerary Bali', desc: 'Itinerary sesuai jumlah hari dan minat' },
      { path: `blog/category/${CAT_SLUG_ID['峇里島分區攻略']}/`, label: '🗺️ Panduan Area Bali', desc: 'Karakter tiap area dan cocok untuk siapa' },
      { path: `blog/category/${CAT_SLUG_ID['家庭親子']}/`, label: '👨‍👩‍👧 Liburan Keluarga di Bali', desc: 'Resort keluarga, wahana dan ide saat hujan' },
      { path: `blog/category/${CAT_SLUG_ID['住宿推薦']}/`, label: '🏨 Rekomendasi Penginapan', desc: 'Hotel dan villa di 8 area' },
    ],
    faqs: [
      { q: 'Berapa hari ideal liburan ke Bali?', a: 'Sebagian besar cerita di sini 5–10 hari. Lima sampai tujuh hari cukup untuk area pantai selatan plus Ubud; kalau ingin ke Nusa Penida, Gili atau sunrise di gunung, siapkan 8–10 hari atau lebih. Macet di Bali cukup parah, jadi liburan terlalu singkat banyak habis di jalan.' },
      { q: 'Berapa biaya liburan ke Bali?', a: 'Perbedaan terbesar ada di jenis penginapan dan cara berkeliling: hotel hemat dengan ojek online dibanding villa private pool dengan sewa mobil harian bisa beda berkali-kali lipat. Lihat dulu cerita yang membagikan rincian biaya, lalu hitung perkiraanmu dengan kalkulator budget.' },
      { q: 'Bagaimana mengatur liburan ke Bali bersama anak?', a: 'Keluarga di sini sering memilih Nusa Dua, Sanur atau resort dengan kids club sebagai basis, dipadukan kebun binatang, lumba-lumba dan waterpark, dengan jadwal santai dan istirahat siang di hotel. Sewa mobil plus sopir lebih praktis daripada ojek online kalau membawa stroller dan banyak barang.' },
      { q: 'Bagaimana merencanakan bulan madu di Bali?', a: 'Pembagian yang populer: awal di villa hutan Ubud, lalu Uluwatu atau Jimbaran untuk laut dan sunset, ditambah spa, makan malam di tebing dan beach club. Cerita bulan madu dan ide romantis dikumpulkan di bagian “Bulan madu dan pasangan” di atas.' },
    ],
    names: { start: 'Mulai di sini: apakah Bali layak dikunjungi?', family: 'Keluarga, anak dan orang tua', couple: 'Bulan madu dan pasangan', solo: 'Solo traveling, healing dan girls trip', islands: 'Island hopping: Nusa Penida, Gili, Komodo, Lovina', experiences: 'Pengalaman: safari, lumba-lumba, kopi, surfing', budget: 'Biaya, kesalahan dan pelajaran', itinerary: 'Itinerary berdasarkan lama liburan: 5–12 hari' },
  },
};

// ── 叫車包車：依主題自動分組（slug 關鍵字，順序即優先序）＋各語言文案 ─────────
const TRANSPORT_GROUP_RULES: { key: string; emoji: string; re: RegExp }[] = [
  { key: 'start', emoji: '🧭', re: /^(bali-private-car-hire-guide|bali-transportation-guide-car-rental|bali-transport-quiz|bali-airport-transfer-guide)$/ },
  { key: 'islands', emoji: '🏝️', re: /nusa-penida|lembongan|gili/i },
  { key: 'driver', emoji: '🚐', re: /driver|charter|chinese-tour-guide|Gede-Arimbawa/i },
  { key: 'apps', emoji: '📱', re: /gojek|grab|app-/i },
  { key: 'motorbike', emoji: '🛵', re: /motorbike|scooter/i },
  { key: 'news', emoji: '📰', re: /tram|lrt|mrt|ring-road|water-taxi|goboat|shuttle|toll/i },
];
const TRANSPORT_FEATURED = ['bali-private-car-hire-guide', 'bali-transportation-guide-car-rental', 'bali-private-car-drivers-guide', '2026-03-18-bali-gojek-grab-guide', 'bali-airport-transfer-guide', 'bali-transport-quiz', 'bali-private-driver-comparison', 'bali-chinese-tour-guide', 'bali-motorbike-rental-tips', 'nusa-penida-transport-guide'];

const TRANSPORT: Record<Lang, RichStrings> = {
  'zh-tw': {
    title: (n) => `峇里島交通攻略 ${SEO_YEAR}｜包車費用、司機推薦、Grab／Gojek 叫車、機場接送、租機車 ${n} 篇 - Go Bali Go`,
    h1: (n) => `峇里島叫車包車 ${SEO_YEAR}｜包車司機推薦與交通攻略 ${n} 篇`,
    description: `峇里島沒有方便的大眾運輸，要包車還是叫車？包車一天多少錢、怎麼找可靠司機、中文司機推薦、Grab 和 Gojek 叫車教學與常見套路、機場接送、佩尼達島交通、租機車風險與國際駕照，${SEO_YEAR} 最新整理。`,
    ogDescription: `包車費用與司機推薦、Grab／Gojek 叫車教學、機場接送、佩尼達島交通與租機車須知，峇里島交通 ${SEO_YEAR} 完整攻略。`,
    pillarSlug: 'bali-private-car-hire-guide',
    pillarEyebrow: '包車必讀 · 費用與常見問題',
    pillarTitle: '第一次在峇里島包車？先看這篇',
    pillarText: '讀「峇里島包車攻略：常見問題、費用、預訂方式」→',
    pillarDesc: '包車一天多少錢、怎麼算時數、怎麼預訂、跟叫車比划不划算，第一次包車要知道的事一次整理。',
    introHtml: '峇里島幾乎沒有方便的大眾運輸，移動方式主要有三種：<strong>包車</strong>（按天計價、司機兼導遊，適合跑景點）、<strong>Grab／Gojek 叫車</strong>（短程、價格透明），以及<strong>租機車</strong>（便宜但風險高）。下面先幫你判斷什麼時候該包車、什麼時候叫車，再整理<strong>包車司機推薦</strong>與中文司機、<strong>叫車 App 教學與常見套路</strong>、<strong>機場接送</strong>、<strong>佩尼達島交通</strong>和租機車須知，最後是路面電車、水上計程車等交通新聞。價格會隨季節與油價調整，請以文章更新日期為準。',
    relatedTitle: '📚 規劃移動路線',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 峇里島行程規劃工具', desc: '依區域排行程，少花時間塞車' },
      { path: 'blog/category/峇里島分區攻略/', label: '🗺️ 峇里島分區攻略', desc: '各區特色與交通距離' },
      { path: 'blog/category/新手指南/', label: '🔰 峇里島新手指南', desc: '第一次去峇里島從這裡開始' },
      { path: 'bali-budget-calculator/', label: '💰 峇里島預算計算機', desc: '把包車費用算進預算' },
    ],
    faqs: [
      { q: '峇里島要包車還是叫車？', a: '整天跑景點、帶長輩小孩或要去烏布、北部等遠一點的地方，建議包車，司機會等你、也能順路推薦；只是在同一區短程移動、吃飯逛街，用 Grab 或 Gojek 叫車比較省。部分熱門地區（例如烏布、長谷部分路段）叫車 App 不能上車，要走到指定地點或改搭當地計程車。' },
      { q: '峇里島包車一天多少錢？', a: '以五人座、約 10 小時計，行情大約 Rp 600,000～800,000，依車型、季節和路線遠近調整；景點門票和餐費通常另計，超時要另外加價。預訂前先跟司機確認含哪些費用、幾點開始算時數。' },
      { q: '峇里島機場怎麼去飯店？', a: '可以出發前預約接機（包車司機或飯店接送最省事），或在機場的官方計程車櫃台購票，也可以用 Grab／Gojek 在機場指定的上車區叫車。深夜抵達或行李多，建議提前預約接機。' },
      { q: '在峇里島可以租機車嗎？', a: '可以，但要有含機車類別的國際駕照，沒有的話被警察攔查會被罰款，發生事故保險也通常不賠。峇里島車多路窄、交通混亂，沒有騎車經驗的人不建議租。' },
    ],
    names: { start: '新手先看：包車還是叫車？', islands: '佩尼達島交通與包車', driver: '包車司機推薦・中文司機・包車價格', apps: 'Grab／Gojek 叫車教學與避坑', motorbike: '租機車：價格、駕照與安全', news: '交通新聞：電車、新道路、水上交通' },
  },
  'zh-hk': {
    title: (n) => `峇里島交通攻略 ${SEO_YEAR}｜包車費用、司機推薦、Grab／Gojek 叫車、機場接送、租電單車 ${n} 篇 - Go Bali Go`,
    h1: (n) => `峇里島叫車包車 ${SEO_YEAR}｜包車司機推薦同交通攻略 ${n} 篇`,
    description: `峇里島冇方便嘅公共交通，包車定叫車好？包車一日幾錢、點搵可靠司機、中文司機推薦、Grab 同 Gojek 叫車教學同常見伎倆、機場接送、佩尼達島交通、租電單車風險同國際車牌，${SEO_YEAR} 最新整理。`,
    ogDescription: `包車費用同司機推薦、Grab／Gojek 叫車教學、機場接送、佩尼達島交通同租電單車須知，峇里島交通 ${SEO_YEAR} 完整攻略。`,
    pillarSlug: 'bali-private-car-hire-guide',
    pillarEyebrow: '包車必讀 · 費用同常見問題',
    pillarTitle: '第一次喺峇里島包車？先睇呢篇',
    pillarText: '睇「峇里島包車攻略：常見問題、費用、預訂方式」→',
    pillarDesc: '包車一日幾錢、點計鐘、點預訂、同叫車比抵唔抵，第一次包車要知嘅嘢一次整理。',
    introHtml: '峇里島幾乎冇方便嘅公共交通，移動方式主要有三種：<strong>包車</strong>（按日計、司機兼導遊，啱跑景點）、<strong>Grab／Gojek 叫車</strong>（短途、價錢透明），同<strong>租電單車</strong>（平但風險高）。下面先幫你判斷幾時應該包車、幾時叫車，再整理<strong>包車司機推薦</strong>同中文司機、<strong>叫車 App 教學同常見伎倆</strong>、<strong>機場接送</strong>、<strong>佩尼達島交通</strong>同租電單車須知，最後係路面電車、水上的士等交通新聞。價錢會隨季節同油價調整，請以文章更新日期為準。',
    relatedTitle: '📚 規劃移動路線',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 峇里島行程規劃工具', desc: '按區域排行程，少啲塞車' },
      { path: 'blog/category/峇里島分區攻略/', label: '🗺️ 峇里島分區攻略', desc: '各區特色同交通距離' },
      { path: 'blog/category/新手指南/', label: '🔰 峇里島新手指南', desc: '第一次去峇里島由呢度開始' },
      { path: 'bali-budget-calculator/', label: '💰 峇里島預算計算機', desc: '將包車費用計埋落預算' },
    ],
    faqs: [
      { q: '峇里島包車定叫車好？', a: '成日跑景點、帶長輩小朋友或者要去烏布、北部等遠啲嘅地方，建議包車，司機會等你、亦可以順路推介；只係喺同一區短途移動、食飯行街，用 Grab 或者 Gojek 叫車較慳。部分熱門地區（例如烏布、長谷部分路段）叫車 App 唔可以上車，要行去指定地點或者改搭當地的士。' },
      { q: '峇里島包車一日幾多錢？', a: '以五人車、大約 10 個鐘計，行情大約 Rp 600,000～800,000，按車款、季節同路線遠近調整；景點門票同餐費通常另計，超時要另外加錢。預訂前先同司機確認包咩費用、幾點開始計鐘。' },
      { q: '峇里島機場點去酒店？', a: '可以出發前預約接機（包車司機或者酒店接送最方便），或者喺機場官方的士櫃位買票，亦可以用 Grab／Gojek 喺機場指定上車區叫車。深夜到埗或者行李多，建議預早約好接機。' },
      { q: '喺峇里島可以租電單車嗎？', a: '可以，但要有包電單車類別嘅國際車牌，冇嘅話俾警察截查會罰款，出意外保險通常亦唔賠。峇里島車多路窄、交通混亂，冇揸電單車經驗嘅人唔建議租。' },
    ],
    names: { start: '新手先睇：包車定叫車？', islands: '佩尼達島交通同包車', driver: '包車司機推薦・中文司機・包車價錢', apps: 'Grab／Gojek 叫車教學同避伏', motorbike: '租電單車：價錢、車牌同安全', news: '交通新聞：電車、新道路、水上交通' },
  },
  'zh-cn': {
    title: (n) => `巴厘岛交通攻略 ${SEO_YEAR}｜包车费用、司机推荐、Grab／Gojek 打车、机场接送、租摩托车 ${n} 篇 - Go Bali Go`,
    h1: (n) => `巴厘岛打车包车 ${SEO_YEAR}｜包车司机推荐与交通攻略 ${n} 篇`,
    description: `巴厘岛没有方便的公共交通，包车还是打车？包车一天多少钱、怎么找靠谱司机、中文司机推荐、Grab 和 Gojek 打车教程与常见套路、机场接送、佩尼达岛交通、租摩托车风险与国际驾照，${SEO_YEAR} 最新整理。`,
    ogDescription: `包车费用与司机推荐、Grab／Gojek 打车教程、机场接送、佩尼达岛交通与租摩托车须知，巴厘岛交通 ${SEO_YEAR} 完整攻略。`,
    pillarSlug: 'bali-private-car-hire-guide',
    pillarEyebrow: '包车必读 · 费用与常见问题',
    pillarTitle: '第一次在巴厘岛包车？先看这篇',
    pillarText: '读「巴厘岛包车攻略：常见问题、费用、预订方式」→',
    pillarDesc: '包车一天多少钱、怎么算时长、怎么预订、跟打车比划不划算，第一次包车要知道的事一次整理。',
    introHtml: '巴厘岛几乎没有方便的公共交通，出行方式主要有三种：<strong>包车</strong>（按天计价、司机兼导游，适合跑景点）、<strong>Grab／Gojek 打车</strong>（短途、价格透明），以及<strong>租摩托车</strong>（便宜但风险高）。下面先帮你判断什么时候该包车、什么时候打车，再整理<strong>包车司机推荐</strong>与中文司机、<strong>打车 App 教程与常见套路</strong>、<strong>机场接送</strong>、<strong>佩尼达岛交通</strong>和租摩托车须知，最后是有轨电车、水上出租车等交通新闻。价格会随季节与油价调整，请以文章更新日期为准。',
    relatedTitle: '📚 规划出行路线',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 巴厘岛行程规划工具', desc: '按区域排行程，少花时间堵车' },
      { path: 'blog/category/峇里島分區攻略/', label: '🗺️ 巴厘岛分区攻略', desc: '各区特色与交通距离' },
      { path: 'blog/category/新手指南/', label: '🔰 巴厘岛新手指南', desc: '第一次去巴厘岛从这里开始' },
      { path: 'bali-budget-calculator/', label: '💰 巴厘岛预算计算器', desc: '把包车费用算进预算' },
    ],
    faqs: [
      { q: '巴厘岛包车还是打车？', a: '整天跑景点、带老人小孩或要去乌布、北部等较远的地方，建议包车，司机会等你、也能顺路推荐；只是在同一区短途移动、吃饭逛街，用 Grab 或 Gojek 打车更省。部分热门地区（例如乌布、长谷部分路段）打车 App 不能上车，要走到指定地点或改坐当地出租车。' },
      { q: '巴厘岛包车一天多少钱？', a: '以五座车、约 10 小时计，行情大约 Rp 600,000～800,000，按车型、季节和路线远近调整；景点门票和餐费通常另算，超时要另外加价。预订前先跟司机确认包含哪些费用、几点开始计时。' },
      { q: '巴厘岛机场怎么去酒店？', a: '可以出发前预约接机（包车司机或酒店接送最省事），或在机场官方出租车柜台购票，也可以用 Grab／Gojek 在机场指定上车区打车。深夜抵达或行李多，建议提前预约接机。' },
      { q: '在巴厘岛可以租摩托车吗？', a: '可以，但要有包含摩托车类别的国际驾照，没有的话被警察拦查会被罚款，出事故保险通常也不赔。巴厘岛车多路窄、交通混乱，没有骑车经验的人不建议租。' },
    ],
    names: { start: '新手先看：包车还是打车？', islands: '佩尼达岛交通与包车', driver: '包车司机推荐・中文司机・包车价格', apps: 'Grab／Gojek 打车教程与避坑', motorbike: '租摩托车：价格、驾照与安全', news: '交通新闻：电车、新道路、水上交通' },
  },
  en: {
    title: (n) => `Getting Around Bali ${SEO_YEAR}: Private Driver Prices, Grab & Gojek, Airport Transfers & Scooter Rental - Go Bali Go`,
    h1: (n) => `Bali Transport Guide ${SEO_YEAR}: Private Drivers, Ride-Hailing & ${n} Practical Guides`,
    description: `Bali has almost no practical public transport — so private driver or Grab/Gojek? Daily driver prices, how to find a reliable driver, ride-hailing how-tos and common tricks, airport transfers, getting around Nusa Penida, and scooter rental risks and licence rules, updated for ${SEO_YEAR}.`,
    ogDescription: `Private driver prices and recommendations, Grab/Gojek how-tos, airport transfers, Nusa Penida transport and scooter rental — getting around Bali in ${SEO_YEAR}.`,
    pillarSlug: 'bali-private-car-hire-guide',
    pillarEyebrow: 'Hiring a driver · Prices and FAQ',
    pillarTitle: 'Hiring a driver in Bali for the first time? Start here',
    pillarText: 'Read "Bali Private Car Hire: FAQ, Prices and Booking" →',
    pillarDesc: 'What a day with a driver costs, how hours are counted, how to book, and when it beats ride-hailing.',
    introHtml: 'Bali has almost no practical public transport, so there are three main ways to get around: a <strong>private driver</strong> (priced by the day, often doubling as a guide — best for sightseeing), <strong>Grab or Gojek</strong> (short rides with upfront prices) and a <strong>rented scooter</strong> (cheap but risky). The guides below help you decide when to hire a driver and when to ride-hail, then cover <strong>recommended drivers</strong>, <strong>ride-hailing how-tos and common tricks</strong>, <strong>airport transfers</strong>, <strong>getting around Nusa Penida</strong> and scooter rental, followed by transport news such as the planned tram and water taxis. Prices change with the season and fuel costs, so check each article’s update date.',
    relatedTitle: '📚 Plan your routes',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 Bali Trip Planner', desc: 'Plan by area and spend less time in traffic' },
      { path: `blog/category/${CAT_SLUG_EN['峇里島分區攻略']}/`, label: '🗺️ Bali Area Guides', desc: 'What each area is like and how far apart they are' },
      { path: `blog/category/${CAT_SLUG_EN['新手指南']}/`, label: '🔰 Bali Beginner’s Guide', desc: 'Start here for your first trip' },
      { path: 'bali-budget-calculator/', label: '💰 Bali Budget Calculator', desc: 'Add driver costs to your budget' },
    ],
    faqs: [
      { q: 'Should I hire a private driver or use Grab/Gojek in Bali?', a: 'For a full day of sightseeing, travelling with kids or older relatives, or heading to Ubud and the north, a driver is the easier choice: they wait for you and can suggest stops on the way. For short rides within one area, Grab or Gojek is cheaper. In some busy spots (parts of Ubud and Canggu, for example) ride-hailing pick-ups are not allowed, so you walk to a designated point or take a local taxi.' },
      { q: 'How much does a private driver cost per day in Bali?', a: 'For a five-seater and about 10 hours, expect roughly Rp 600,000–800,000, depending on the car, season and how far you go. Entrance fees and meals are usually extra, and overtime is charged on top. Before booking, confirm what is included and when the hours start.' },
      { q: 'How do I get from Bali airport to my hotel?', a: 'Pre-book an airport pick-up (a driver or your hotel is the easiest), buy a ticket at the official airport taxi counter, or order a Grab/Gojek from the designated pick-up area. If you land late at night or have a lot of luggage, book a pick-up in advance.' },
      { q: 'Can I rent a scooter in Bali?', a: 'Yes, but you need an international driving permit that covers motorcycles. Without one you can be fined at police checks, and travel insurance usually won’t pay out after an accident. Traffic is heavy and roads are narrow, so it is not recommended if you have little riding experience.' },
    ],
    names: { start: 'Start here: driver or ride-hailing?', islands: 'Getting around Nusa Penida', driver: 'Recommended drivers and daily prices', apps: 'Grab and Gojek how-tos and tricks to avoid', motorbike: 'Scooter rental: prices, licences and safety', news: 'Transport news: tram, new roads and water taxis' },
  },
  id: {
    title: (n) => `Transportasi Bali ${SEO_YEAR}: Sewa Mobil + Sopir, Grab & Gojek, Antar-Jemput Bandara & Sewa Motor - Go Bali Go`,
    h1: (n) => `Transportasi Bali ${SEO_YEAR}: Sewa Mobil, Ojek Online & ${n} Panduan Praktis`,
    description: `Keliling Bali tanpa transportasi umum yang praktis: sewa mobil plus sopir atau Grab/Gojek? Harga sewa mobil harian, cara memilih sopir terpercaya, tips ojek online dan modus yang perlu diwaspadai, antar-jemput bandara, transportasi di Nusa Penida, dan sewa motor — diperbarui ${SEO_YEAR}.`,
    ogDescription: `Harga sewa mobil plus sopir, tips Grab/Gojek, antar-jemput bandara, transportasi Nusa Penida dan sewa motor — panduan transportasi Bali ${SEO_YEAR}.`,
    pillarSlug: 'bali-private-car-hire-guide',
    pillarEyebrow: 'Sewa mobil · Harga dan tanya jawab',
    pillarTitle: 'Pertama kali sewa mobil plus sopir di Bali? Mulai dari sini',
    pillarText: 'Baca "Panduan Sewa Mobil di Bali: Harga, Cara Pesan dan Tanya Jawab" →',
    pillarDesc: 'Berapa biaya sewa mobil sehari, cara menghitung jam, cara memesan, dan kapan lebih hemat dibanding ojek online.',
    introHtml: 'Bali hampir tidak punya transportasi umum yang praktis untuk wisatawan, jadi pilihannya ada tiga: <strong>sewa mobil plus sopir</strong> (harian, sopir sekaligus pemandu — cocok untuk keliling objek wisata), <strong>Grab atau Gojek</strong> (jarak dekat, harga jelas di aplikasi) dan <strong>sewa motor</strong> (murah tapi berisiko di jalan ramai). Panduan di bawah membantu memilih kapan sewa mobil dan kapan pesan ojek online, lalu membahas <strong>rekomendasi sopir</strong>, <strong>tips ojek online dan modus yang perlu diwaspadai</strong>, <strong>antar-jemput bandara</strong>, <strong>transportasi di Nusa Penida</strong> dan sewa motor, ditutup berita transportasi seperti rencana trem dan water taxi. Harga bisa berubah mengikuti musim dan harga BBM, jadi cek tanggal pembaruan tiap artikel.',
    relatedTitle: '📚 Rencanakan rute perjalanan',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 Perencana Itinerary Bali', desc: 'Susun rute per area supaya tidak banyak macet' },
      { path: `blog/category/${CAT_SLUG_ID['峇里島分區攻略']}/`, label: '🗺️ Panduan Area Bali', desc: 'Karakter tiap area dan jarak antar-area' },
      { path: `blog/category/${CAT_SLUG_ID['新手指南']}/`, label: '🔰 Panduan Pemula Bali', desc: 'Mulai di sini untuk perjalanan pertamamu' },
      { path: 'bali-budget-calculator/', label: '💰 Kalkulator Budget Bali', desc: 'Masukkan biaya sewa mobil ke budget' },
    ],
    faqs: [
      { q: 'Lebih baik sewa mobil plus sopir atau pakai Grab/Gojek di Bali?', a: 'Untuk keliling objek wisata seharian, liburan bersama anak atau orang tua, atau ke Ubud dan Bali utara, sewa mobil plus sopir lebih praktis karena sopir menunggu dan bisa menyarankan tempat singgah. Untuk jarak dekat di satu area, Grab atau Gojek lebih hemat. Di beberapa titik ramai (misalnya sebagian Ubud dan Canggu) ojek online tidak boleh menjemput, jadi harus jalan ke titik penjemputan atau naik taksi lokal.' },
      { q: 'Berapa harga sewa mobil plus sopir per hari di Bali?', a: 'Untuk mobil lima kursi sekitar 10 jam, kisarannya sekitar Rp 600.000–800.000, tergantung jenis mobil, musim dan jarak tujuan. Tiket masuk dan makan biasanya di luar harga, dan kelebihan jam dikenakan biaya tambahan. Sebelum memesan, pastikan apa saja yang termasuk dan kapan jam mulai dihitung.' },
      { q: 'Bagaimana cara dari Bandara Ngurah Rai ke hotel?', a: 'Pesan penjemputan bandara sebelum berangkat (lewat sopir sewaan atau hotel paling praktis), beli tiket di loket taksi resmi bandara, atau pesan Grab/Gojek dari area penjemputan khusus. Kalau tiba larut malam atau bawa banyak bagasi, sebaiknya pesan penjemputan lebih dulu.' },
      { q: 'Apa yang perlu diperhatikan kalau sewa motor di Bali?', a: 'Bawa SIM C yang masih berlaku, selalu pakai helm, dan periksa kondisi motor serta foto bekas lecet sebelum berangkat. Lalu lintas di area wisata seperti Canggu, Seminyak dan Kuta sangat padat, jadi hindari berkendara malam kalau belum terbiasa.' },
    ],
    names: { start: 'Mulai di sini: sewa mobil atau ojek online?', islands: 'Transportasi di Nusa Penida', driver: 'Rekomendasi sopir dan harga sewa harian', apps: 'Tips Grab dan Gojek serta modus yang perlu dihindari', motorbike: 'Sewa motor: harga, SIM dan keamanan', news: 'Berita transportasi: trem, jalan baru dan water taxi' },
  },
};

// ── 簽證通關：依主題自動分組（slug 關鍵字，順序即優先序）＋各語言文案 ─────────
const VISA_GROUP_RULES: { key: string; emoji: string; re: RegExp }[] = [
  { key: 'start', emoji: '🧭', re: /^(bali-official-visa-guide|bali-entry-requirements|bali-visa-on-arrival-vs-evisa|bali-visa-landing-vs-electronic|bali-30-day-visa-misconceptions|bali-visa-30-60-days|2025-bali-visa-update-faq|indonesia-bali-visa-evoa-faq)$/ },
  { key: 'airport', emoji: '🛬', re: /autogate|automat|fast-track|immigration-process/i },
  { key: 'arrival', emoji: '📝', re: /all-indonesia|entry-system|e-customs|customs-health|e-cd|entry-rules|financial-proof|herbal/i },
  { key: 'evisa', emoji: '💻', re: /evisa|evoa|visa-guide|visa-free|child-visa/i },
  { key: 'tax', emoji: '🎫', re: /tourism-tax|levy/i },
  { key: 'checks', emoji: '👮', re: /immigration-checks|patrol/i },
  { key: 'longstay', emoji: '🏡', re: /nomad|retirement|kitas|long-term|multiple-entry|extension|extent/i },
  { key: 'news', emoji: '📰', re: /updates|visa-rules|fee-changes|visitor-stats/i },
];
const VISA_FEATURED = ['bali-official-visa-guide', 'bali-all-indonesia-arrival-guide', 'bali-visa-on-arrival-vs-evisa', 'bali-evisa-application-guide', 'bali-entry-requirements', '2026-bali-tourism-tax-guide', 'bali-airport-autogate-arrival-guide-2026', 'bali-entry-financial-proof-2026', 'bali-visa-extent-locations', 'bali-digital-nomad-visa-e33g'];

const VISA: Record<Lang, RichStrings> = {
  'zh-tw': {
    title: (n) => `峇里島簽證攻略 ${SEO_YEAR}｜落地簽、電子簽 e-VOA、All Indonesia 入境卡、觀光稅、延簽 ${n} 篇 - Go Bali Go`,
    h1: (n) => `峇里島簽證與入境通關 ${SEO_YEAR}｜${n} 篇申請教學與最新規定`,
    description: `去峇里島要辦什麼簽證？落地簽 VOA 和電子簽 e-VOA 怎麼選、線上申請教學與填錯怎麼改、All Indonesia 入境卡與海關申報、IDR 150,000 觀光稅、機場自動通關、延簽與長住簽證，${SEO_YEAR} 最新規定整理。`,
    ogDescription: `落地簽 vs 電子簽、e-VOA 申請教學、All Indonesia 入境卡、觀光稅、自動通關與延簽，峇里島入境 ${SEO_YEAR} 最新整理。`,
    pillarSlug: 'bali-ultimate-guide-2026',
    pillarEyebrow: '出發前必讀 · 一篇看完',
    pillarTitle: '簽證之外，出發前還要準備什麼？',
    pillarText: `讀「${SEO_YEAR} 峇里島自由行終極指南」→`,
    pillarDesc: '26 項行前準備、現地實用知識、真實踩雷經驗與省錢技巧全收錄。一篇看完，新手變老手。',
    introHtml: '入境峇里島要過的關有好幾道：先決定<strong>落地簽（VOA）還是出發前線上辦電子簽（e-VOA）</strong>，再填 <strong>All Indonesia 電子入境卡</strong>（海關申報已整合在裡面），另外要繳 <strong>IDR 150,000 的峇里島觀光稅</strong>。抵達後有些旅客可以走<strong>自動通關（Autogate）</strong>，待超過 30 天要辦<strong>延簽</strong>，想長住或遠距工作則有<strong>數位遊牧與退休簽證</strong>。下面依流程整理申請教學、常見錯誤和最新規定；簽證費用與規定常有變動，請以印尼移民局官網 evisa.imigrasi.go.id 和文章更新日期為準。',
    relatedTitle: '📚 出發前一起看',
    relatedItems: [
      { path: 'blog/category/新手指南/', label: '🔰 峇里島新手指南', desc: '第一次去峇里島從這裡開始' },
      { path: 'blog/category/旅遊專題/', label: '🧳 行前須知與海關禁帶', desc: '行李、換錢、網卡與安全' },
      { path: 'trip-planner/', label: '🧭 峇里島行程規劃工具', desc: '依天數與興趣產生行程' },
      { path: 'bali-budget-calculator/', label: '💰 峇里島預算計算機', desc: '簽證、觀光稅一起算進預算' },
    ],
    faqs: [
      { q: '去峇里島要辦落地簽還是電子簽？', a: '兩種是同一種簽證（B1 觀光落地簽），停留 30 天、可在當地延長一次 30 天。差別在辦理時間：落地簽（VOA）是抵達後在機場櫃台付費辦理，電子簽（e-VOA）是出發前在印尼移民局官網 evisa.imigrasi.go.id 線上申請，抵達時不用排簽證櫃台，持電子簽的旅客也較有機會走自動通關。' },
      { q: 'All Indonesia 入境卡是什麼？什麼時候填？', a: 'All Indonesia 是印尼的電子入境卡，把入境資料、海關申報和健康聲明整合在同一個表單，抵達前 72 小時內線上填寫，完成後會拿到 QR Code，入境和過海關時出示。' },
      { q: '峇里島觀光稅要繳多少？怎麼繳？', a: '外國旅客每人每次入境峇里島要繳 IDR 150,000 的觀光稅，可以在出發前透過官方 Love Bali 網站或 App 線上繳費，取得電子證明 QR Code。目前在機場與部分景點會抽查，建議出發前就繳好。' },
      { q: '在峇里島待超過 30 天怎麼辦？', a: '落地簽和電子簽都可以在當地延長一次，再多 30 天，最多共 60 天，需在簽證到期前線上申請，部分情況要到移民局報到。逾期停留會被罰款，嚴重時會被遣返並列入黑名單。要待更久或在峇里島遠距工作，請看數位遊牧簽證（E33G）與長期居留簽證的專題。' },
    ],
    names: { start: '新手先看：簽證怎麼選、常見誤區', airport: '機場入境・自動通關', arrival: '入境卡・海關申報・財力證明', evisa: '電子簽 e-VOA 申請教學與疑難排解', tax: '峇里島觀光稅', checks: '移民局盤查・入境文件', longstay: '延簽・長住・數位遊牧簽證', news: '簽證新聞與規定異動' },
  },
  'zh-hk': {
    title: (n) => `峇里島簽證攻略 ${SEO_YEAR}｜落地簽、電子簽 e-VOA、All Indonesia 入境卡、旅遊稅、續簽 ${n} 篇 - Go Bali Go`,
    h1: (n) => `峇里島簽證同入境通關 ${SEO_YEAR}｜${n} 篇申請教學同最新規定`,
    description: `去峇里島要辦咩簽證？落地簽 VOA 同電子簽 e-VOA 點揀、網上申請教學同填錯點改、All Indonesia 入境卡同海關申報、IDR 150,000 旅遊稅、機場自助過關、續簽同長住簽證，${SEO_YEAR} 最新規定整理。`,
    ogDescription: `落地簽 vs 電子簽、e-VOA 申請教學、All Indonesia 入境卡、旅遊稅、自助過關同續簽，峇里島入境 ${SEO_YEAR} 最新整理。`,
    pillarSlug: 'bali-ultimate-guide-2026',
    pillarEyebrow: '出發前必讀 · 一篇睇晒',
    pillarTitle: '簽證以外，出發前仲要準備咩？',
    pillarText: `睇「${SEO_YEAR} 峇里島自由行終極指南」→`,
    pillarDesc: '26 項行前準備、當地實用知識、真實中伏經驗同慳錢技巧全收錄。一篇睇晒，新手變老手。',
    introHtml: '入境峇里島要過幾關：先決定<strong>落地簽（VOA）定出發前網上辦電子簽（e-VOA）</strong>，再填 <strong>All Indonesia 電子入境卡</strong>（海關申報已經整合喺入面），另外要交 <strong>IDR 150,000 嘅峇里島旅遊稅</strong>。到埗後部分旅客可以行<strong>自助過關（Autogate）</strong>，留多過 30 日要辦<strong>續簽</strong>，想長住或者遙距工作就有<strong>數碼遊牧同退休簽證</strong>。下面按流程整理申請教學、常見錯誤同最新規定；簽證費用同規定成日變，請以印尼移民局官網 evisa.imigrasi.go.id 同文章更新日期為準。',
    relatedTitle: '📚 出發前一齊睇',
    relatedItems: [
      { path: 'blog/category/新手指南/', label: '🔰 峇里島新手指南', desc: '第一次去峇里島由呢度開始' },
      { path: 'blog/category/旅遊專題/', label: '🧳 行前須知同海關禁帶', desc: '行李、找換、上網同安全' },
      { path: 'trip-planner/', label: '🧭 峇里島行程規劃工具', desc: '按日數同興趣整行程' },
      { path: 'bali-budget-calculator/', label: '💰 峇里島預算計算機', desc: '簽證、旅遊稅一齊計埋' },
    ],
    faqs: [
      { q: '去峇里島要辦落地簽定電子簽？', a: '兩種係同一種簽證（B1 旅遊落地簽），逗留 30 日、可以喺當地延長一次 30 日。分別在辦理時間：落地簽（VOA）係到埗後喺機場櫃位俾錢辦，電子簽（e-VOA）係出發前喺印尼移民局官網 evisa.imigrasi.go.id 網上申請，到埗唔使排簽證櫃位，持電子簽嘅旅客亦較有機會行自助過關。' },
      { q: 'All Indonesia 入境卡係咩？幾時填？', a: 'All Indonesia 係印尼嘅電子入境卡，將入境資料、海關申報同健康聲明整合喺同一份表格，到埗前 72 小時內網上填寫，完成後會攞到 QR Code，入境同過海關時出示。' },
      { q: '峇里島旅遊稅要俾幾多？點俾？', a: '外國旅客每人每次入境峇里島要交 IDR 150,000 旅遊稅，可以喺出發前經官方 Love Bali 網站或者 App 網上繳費，攞電子證明 QR Code。而家機場同部分景點會抽查，建議出發前就交好。' },
      { q: '喺峇里島留多過 30 日點算？', a: '落地簽同電子簽都可以喺當地延長一次，再多 30 日，最多共 60 日，要喺簽證到期前網上申請，部分情況要去移民局報到。逾期逗留會罰款，嚴重會被遣返兼列入黑名單。想留耐啲或者喺峇里島遙距工作，請睇數碼遊牧簽證（E33G）同長期居留簽證專題。' },
    ],
    names: { start: '新手先睇：簽證點揀、常見誤解', airport: '機場入境・自助過關', arrival: '入境卡・海關申報・財力證明', evisa: '電子簽 e-VOA 申請教學同疑難排解', tax: '峇里島旅遊稅', checks: '移民局盤查・入境文件', longstay: '續簽・長住・數碼遊牧簽證', news: '簽證新聞同規定變動' },
  },
  'zh-cn': {
    title: (n) => `巴厘岛签证攻略 ${SEO_YEAR}｜落地签、电子签 e-VOA、All Indonesia 入境卡、旅游税、续签 ${n} 篇 - Go Bali Go`,
    h1: (n) => `巴厘岛签证与入境通关 ${SEO_YEAR}｜${n} 篇申请教程与最新规定`,
    description: `去巴厘岛要办什么签证？落地签 VOA 和电子签 e-VOA 怎么选、在线申请教程与填错怎么改、All Indonesia 入境卡与海关申报、IDR 150,000 旅游税、机场自助通关、续签与长住签证，${SEO_YEAR} 最新规定整理。`,
    ogDescription: `落地签 vs 电子签、e-VOA 申请教程、All Indonesia 入境卡、旅游税、自助通关与续签，巴厘岛入境 ${SEO_YEAR} 最新整理。`,
    pillarSlug: 'bali-ultimate-guide-2026',
    pillarEyebrow: '出发前必读 · 一篇看完',
    pillarTitle: '签证之外，出发前还要准备什么？',
    pillarText: `读「${SEO_YEAR} 巴厘岛自由行终极指南」→`,
    pillarDesc: '26 项行前准备、当地实用知识、真实踩坑经验与省钱技巧全收录。一篇看完，新手变老手。',
    introHtml: '入境巴厘岛要过好几道关：先决定<strong>落地签（VOA）还是出发前在线办电子签（e-VOA）</strong>，再填 <strong>All Indonesia 电子入境卡</strong>（海关申报已整合在里面），另外要缴 <strong>IDR 150,000 的巴厘岛旅游税</strong>。抵达后部分游客可以走<strong>自助通关（Autogate）</strong>，停留超过 30 天要办<strong>续签</strong>，想长住或远程工作则有<strong>数字游民与退休签证</strong>。下面按流程整理申请教程、常见错误和最新规定；签证费用与规定常有变动，请以印尼移民局官网 evisa.imigrasi.go.id 和文章更新日期为准。',
    relatedTitle: '📚 出发前一起看',
    relatedItems: [
      { path: 'blog/category/新手指南/', label: '🔰 巴厘岛新手指南', desc: '第一次去巴厘岛从这里开始' },
      { path: 'blog/category/旅遊專題/', label: '🧳 行前须知与海关禁带', desc: '行李、换钱、流量卡与安全' },
      { path: 'trip-planner/', label: '🧭 巴厘岛行程规划工具', desc: '按天数与兴趣生成行程' },
      { path: 'bali-budget-calculator/', label: '💰 巴厘岛预算计算器', desc: '签证、旅游税一起算进预算' },
    ],
    faqs: [
      { q: '去巴厘岛办落地签还是电子签？', a: '两种是同一种签证（B1 旅游落地签），停留 30 天、可在当地延长一次 30 天。区别在办理时间：落地签（VOA）是抵达后在机场柜台付费办理，电子签（e-VOA）是出发前在印尼移民局官网 evisa.imigrasi.go.id 在线申请，抵达时不用排签证柜台，持电子签的游客也更有机会走自助通关。' },
      { q: 'All Indonesia 入境卡是什么？什么时候填？', a: 'All Indonesia 是印尼的电子入境卡，把入境信息、海关申报和健康声明整合在同一个表单，抵达前 72 小时内在线填写，完成后会拿到二维码，入境和过海关时出示。' },
      { q: '巴厘岛旅游税要交多少？怎么交？', a: '外国游客每人每次入境巴厘岛要交 IDR 150,000 旅游税，可以在出发前通过官方 Love Bali 网站或 App 在线缴费，获取电子凭证二维码。目前机场和部分景点会抽查，建议出发前就交好。' },
      { q: '在巴厘岛停留超过 30 天怎么办？', a: '落地签和电子签都可以在当地延长一次，再多 30 天，最多共 60 天，需在签证到期前在线申请，部分情况要到移民局报到。逾期停留会被罚款，严重时会被遣返并列入黑名单。要待更久或在巴厘岛远程工作，请看数字游民签证（E33G）与长期居留签证专题。' },
    ],
    names: { start: '新手先看：签证怎么选、常见误区', airport: '机场入境・自助通关', arrival: '入境卡・海关申报・资产证明', evisa: '电子签 e-VOA 申请教程与疑难排解', tax: '巴厘岛旅游税', checks: '移民局盘查・入境文件', longstay: '续签・长住・数字游民签证', news: '签证新闻与规定变动' },
  },
  en: {
    title: (n) => `Bali Visa & Entry ${SEO_YEAR}: Visa on Arrival, e-VOA, All Indonesia Arrival Card, Tourist Levy & Extensions - Go Bali Go`,
    h1: (n) => `Bali Visa & Entry Guide ${SEO_YEAR}: ${n} How-Tos and Latest Rules`,
    description: `Which visa do you need for Bali? Visa on arrival vs e-VOA, how to apply online and fix mistakes, the All Indonesia arrival card and customs declaration, the IDR 150,000 tourist levy, airport autogates, extensions and long-stay visas — updated for ${SEO_YEAR}.`,
    ogDescription: `VOA vs e-VOA, how to apply, the All Indonesia arrival card, tourist levy, autogates and visa extensions — Bali entry rules for ${SEO_YEAR}.`,
    pillarSlug: 'bali-ultimate-guide-2026',
    pillarEyebrow: 'Before you fly · All in one',
    pillarTitle: 'Visa sorted? Here’s everything else to prepare',
    pillarText: `Read "The Ultimate Bali Travel Guide ${SEO_YEAR}" →`,
    pillarDesc: '26 things to prepare, practical on-the-ground know-how, real mistakes and money-saving tips in one read.',
    introHtml: 'Getting into Bali takes a few steps: choose between a <strong>visa on arrival (VOA) or an e-VOA applied for online before you fly</strong>, fill in the <strong>All Indonesia electronic arrival card</strong> (the customs declaration is part of it), and pay the <strong>IDR 150,000 Bali tourist levy</strong>. On arrival some travellers can use the <strong>autogates</strong>; staying longer than 30 days means a <strong>visa extension</strong>, and for long stays or remote work there are <strong>digital nomad and retirement visas</strong>. The guides below follow that order, with how-tos, common mistakes and the latest rule changes. Fees and rules change often, so check the official immigration site evisa.imigrasi.go.id and each article’s update date.',
    relatedTitle: '📚 Read before you go',
    relatedItems: [
      { path: `blog/category/${CAT_SLUG_EN['新手指南']}/`, label: '🔰 Bali Beginner’s Guide', desc: 'Start here for your first trip' },
      { path: `blog/category/${CAT_SLUG_EN['旅遊專題']}/`, label: '🧳 Travel Tips & Customs Rules', desc: 'Luggage, money, SIM cards and safety' },
      { path: 'trip-planner/', label: '🧭 Bali Trip Planner', desc: 'An itinerary for your days and interests' },
      { path: 'bali-budget-calculator/', label: '💰 Bali Budget Calculator', desc: 'Include the visa and levy in your budget' },
    ],
    faqs: [
      { q: 'Should I get a visa on arrival or an e-VOA for Bali?', a: 'They are the same visa (B1 visa on arrival): 30 days, extendable once in Bali for another 30. The difference is timing. A VOA is paid for at the airport counter after landing; an e-VOA is applied for online before the trip on the official site evisa.imigrasi.go.id, so you skip the visa counter, and e-VOA holders are more likely to be able to use the autogates.' },
      { q: 'What is the All Indonesia arrival card and when do I fill it in?', a: 'All Indonesia is Indonesia’s electronic arrival card. It combines arrival details, the customs declaration and the health declaration in one form, filled in online within 72 hours before arrival. You get a QR code to show at immigration and customs.' },
      { q: 'How much is the Bali tourist levy and how do I pay?', a: 'Foreign visitors pay IDR 150,000 per person per entry to Bali. Pay online before the trip through the official Love Bali website or app to get an e-receipt QR code. Spot checks happen at the airport and some attractions, so pay before you fly.' },
      { q: 'What if I want to stay in Bali longer than 30 days?', a: 'Both the VOA and e-VOA can be extended once in Indonesia for another 30 days, 60 days in total. Apply online before your visa expires; in some cases you must visit an immigration office. Overstaying means daily fines and, in serious cases, deportation and a blacklist. For longer stays or remote work, see the digital nomad visa (E33G) and long-stay visa guides.' },
    ],
    names: { start: 'Start here: which visa, common misconceptions', airport: 'Airport arrival and autogates', arrival: 'Arrival card, customs and proof of funds', evisa: 'e-VOA how-tos and troubleshooting', tax: 'Bali tourist levy', checks: 'Immigration checks and documents', longstay: 'Extensions, long stays and nomad visas', news: 'Visa news and rule changes' },
  },
  id: {
    title: (n) => `Visa & Imigrasi Bali ${SEO_YEAR}: VoA, e-VOA, All Indonesia, Pungutan Wisman & Perpanjangan Visa - Go Bali Go`,
    h1: (n) => `Visa & Imigrasi Bali ${SEO_YEAR}: ${n} Panduan dan Aturan Terbaru`,
    description: `Panduan visa dan kedatangan ke Bali: VoA vs e-VOA, cara daftar online dan memperbaiki data yang salah, kartu kedatangan All Indonesia dan deklarasi bea cukai, pungutan wisatawan asing IDR 150.000, autogate bandara, perpanjangan dan visa tinggal lama — aturan terbaru ${SEO_YEAR}.`,
    ogDescription: `VoA vs e-VOA, All Indonesia, pungutan wisatawan asing, autogate dan perpanjangan visa — aturan masuk Bali ${SEO_YEAR}.`,
    pillarSlug: 'bali-ultimate-guide-2026',
    pillarEyebrow: 'Sebelum berangkat · Lengkap dalam satu artikel',
    pillarTitle: 'Selain visa, apa lagi yang perlu disiapkan?',
    pillarText: `Baca "Panduan Lengkap Liburan ke Bali ${SEO_YEAR}" →`,
    pillarDesc: '26 hal yang perlu disiapkan, tips praktis di lapangan, pengalaman salah langkah dan cara hemat dalam satu artikel.',
    introHtml: 'Untuk wisatawan asing — termasuk teman atau keluarga dari luar negeri yang ikut liburan ke Bali — ada beberapa langkah masuk: memilih <strong>Visa on Arrival (VoA) atau e-VOA yang diajukan online sebelum berangkat</strong>, mengisi <strong>kartu kedatangan elektronik All Indonesia</strong> (deklarasi bea cukai sudah termasuk), dan membayar <strong>pungutan wisatawan asing Bali IDR 150.000</strong>. Di bandara sebagian penumpang bisa memakai <strong>autogate</strong>; tinggal lebih dari 30 hari perlu <strong>perpanjangan visa</strong>, dan untuk tinggal lama atau kerja jarak jauh ada <strong>visa digital nomad dan visa lansia</strong>. Biaya dan aturan sering berubah, jadi cek situs resmi imigrasi evisa.imigrasi.go.id dan tanggal pembaruan tiap artikel.',
    relatedTitle: '📚 Baca sebelum berangkat',
    relatedItems: [
      { path: `blog/category/${CAT_SLUG_ID['新手指南']}/`, label: '🔰 Panduan Pemula Bali', desc: 'Mulai di sini untuk perjalanan pertamamu' },
      { path: `blog/category/${CAT_SLUG_ID['旅遊專題']}/`, label: '🧳 Tips Wisata & Aturan Bea Cukai', desc: 'Bagasi, uang, SIM card dan keamanan' },
      { path: 'trip-planner/', label: '🧭 Perencana Itinerary Bali', desc: 'Itinerary sesuai jumlah hari dan minat' },
      { path: 'bali-budget-calculator/', label: '💰 Kalkulator Budget Bali', desc: 'Perkiraan biaya 5/7/10 hari' },
    ],
    faqs: [
      { q: 'Apakah wisatawan domestik (WNI) wajib bayar pungutan wisatawan asing Bali?', a: 'Tidak. Pungutan IDR 150.000 hanya berlaku untuk wisatawan asing yang masuk ke Bali, dibayar per orang per kedatangan lewat situs atau aplikasi resmi Love Bali. Kalau kamu liburan bersama teman atau keluarga berkewarganegaraan asing, ingatkan mereka untuk membayar sebelum berangkat karena ada pemeriksaan acak di bandara dan beberapa objek wisata.' },
      { q: 'VoA atau e-VOA, mana yang lebih baik untuk wisatawan asing?', a: 'Keduanya visa yang sama (B1 Visa on Arrival): berlaku 30 hari dan bisa diperpanjang sekali 30 hari di Indonesia. Bedanya waktu pengurusan: VoA dibayar di loket bandara setelah mendarat, sedangkan e-VOA diajukan online sebelum berangkat di evisa.imigrasi.go.id sehingga tidak perlu antre di loket visa.' },
      { q: 'Apa itu kartu kedatangan All Indonesia?', a: 'All Indonesia adalah kartu kedatangan elektronik yang menggabungkan data kedatangan, deklarasi bea cukai dan deklarasi kesehatan dalam satu formulir. Diisi online paling cepat 72 jam sebelum tiba, lalu QR code-nya ditunjukkan di imigrasi dan bea cukai.' },
      { q: 'Bagaimana kalau wisatawan asing ingin tinggal lebih dari 30 hari?', a: 'VoA dan e-VOA bisa diperpanjang sekali untuk 30 hari lagi, total 60 hari, dengan pengajuan online sebelum visa habis; dalam beberapa kasus harus datang ke kantor imigrasi. Melebihi izin tinggal dikenai denda harian dan bisa berujung deportasi. Untuk tinggal lebih lama atau bekerja jarak jauh ada visa digital nomad (E33G) dan visa tinggal terbatas.' },
    ],
    names: { start: 'Mulai di sini: memilih visa dan salah kaprah umum', airport: 'Kedatangan di bandara dan autogate', arrival: 'Kartu kedatangan, bea cukai dan bukti dana', evisa: 'Panduan e-VOA dan solusi masalah', tax: 'Pungutan wisatawan asing Bali', checks: 'Pemeriksaan imigrasi dan dokumen', longstay: 'Perpanjangan, tinggal lama dan visa digital nomad', news: 'Berita visa dan perubahan aturan' },
  },
};

// ── 新手指南：依主題自動分組（slug 關鍵字，順序即優先序）＋各語言文案 ─────────
const BEGIN_GROUP_RULES: { key: string; emoji: string; re: RegExp }[] = [
  { key: 'start', emoji: '🧭', re: /^(bali-ultimate-guide-2026|first-time-bali-travel-tips|bali-travel-guide-2026|bali-travel-faqs-guide|bali-travel-mistakes-tips)$/ },
  { key: 'entry', emoji: '🛂', re: /arrival|visa|insurance|customs/i },
  { key: 'safety', emoji: '⚠️', re: /scam|safety|water-filter|health/i },
  { key: 'money', emoji: '💳', re: /currency|exchange|sim-|esim|tipping|expense|budget|qris/i },
  { key: 'plan', emoji: '🗺️', re: /planning|independent|weather|seas?on|seanson|h2|accommodation|indoor|offline/i },
  { key: 'transport', emoji: '🚗', re: /car-hire|transport|grab|gojek|driver/i },
  { key: 'activities', emoji: '🌴', re: /hidden-gems|snorkel|outdoor|day-trip/i },
];
const BEGIN_FEATURED = ['bali-ultimate-guide-2026', 'first-time-bali-travel-tips', 'bali-travel-faqs-guide', 'bali-travel-mistakes-tips', 'bali-all-indonesia-arrival-guide', 'bali-currency-exchange-guide', 'bali-sim-card-esim-guide', 'bali-accommodation-area-guide', 'bali-private-car-hire-guide', '2026-bali-trip-planning-guide'];

const BEGIN: Record<Lang, RichStrings> = {
  'zh-tw': {
    title: (n) => `峇里島自由行新手指南 ${SEO_YEAR}｜第一次去必看：入境、換錢、網卡、住宿交通 ${n} 篇 - Go Bali Go`,
    h1: (n) => `峇里島新手指南 ${SEO_YEAR}｜第一次去峇里島必看 ${n} 篇行前攻略`,
    description: `第一次去峇里島？入境卡與簽證、換錢與小費、SIM 卡 eSIM、住哪一區、包車還是叫車、常見詐騙與踩雷清單，${SEO_YEAR} 新手自由行從出發前到抵達後一次搞懂。`,
    ogDescription: `第一次去峇里島必看：入境、換錢、網卡、住宿分區、交通與避雷，${SEO_YEAR} 自由行新手指南。`,
    pillarSlug: 'bali-ultimate-guide-2026',
    pillarEyebrow: '新手必讀 · 一篇看完',
    pillarTitle: '第一次去峇里島？從這篇開始',
    pillarText: `讀「${SEO_YEAR} 峇里島自由行終極指南」→`,
    pillarDesc: '26 項行前準備、現地實用知識、真實踩雷經驗與省錢技巧全收錄。一篇看完，新手變老手。',
    introHtml: '第一次去峇里島，最常問的是這幾件事：<strong>入境要填什麼、簽證怎麼辦</strong>，<strong>現金帶多少、去哪換錢</strong>，<strong>買 SIM 卡還是 eSIM</strong>，<strong>住哪一區</strong>最適合，島上沒有方便的大眾運輸要<strong>包車還是叫 Grab／Gojek</strong>，還有哪些<strong>詐騙和踩雷</strong>要先知道。下面依出發前到抵達後的順序整理，先看「新手先看」那幾篇，再依需要往下讀；規定與價格會變動，請以文章更新日期為準。',
    relatedTitle: '📚 新手好用工具',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 峇里島行程規劃工具', desc: '依天數與興趣產生行程' },
      { path: 'bali-budget-calculator/', label: '💰 峇里島預算計算機', desc: '估算 5/7/10 天要多少錢' },
      { path: 'blog/category/簽證通關/', label: '🛂 簽證通關攻略', desc: '落地簽、電子簽與入境流程' },
      { path: 'blog/category/峇里島分區攻略/', label: '🗺️ 峇里島分區攻略', desc: '各區特色與適合誰' },
    ],
    faqs: [
      { q: '第一次去峇里島要辦簽證嗎？', a: '台灣、香港、馬來西亞等多數旅客可以辦落地簽（VOA），也可以出發前在印尼移民局官網 evisa.imigrasi.go.id 線上申請電子落地簽（e-VOA），抵達時排隊比較快。另外入境前要填 All Indonesia 電子入境卡，海關申報也整合在裡面。' },
      { q: '第一次去峇里島住哪一區好？', a: '第一次去多半建議兩段式：前半段住水明漾或長谷，逛街、海灘俱樂部、餐廳最方便；後半段住烏布，看梯田、叢林與 SPA。帶小孩或長輩可以考慮努沙杜瓦或沙努爾，沙灘平緩、步調慢；預算有限或只過境一晚可以住庫塔，離機場近。' },
      { q: '峇里島要玩幾天？', a: '第一次去建議 5～7 天：南部海灘區 2～3 天、烏布 2 天，想加佩尼達島或火山日出再多排 1～2 天。峇里島塞車嚴重，區域之間移動常要 1～2 小時，天數太少會把時間都花在路上。' },
      { q: '峇里島沒有大眾運輸，要怎麼移動？', a: '短程可以用 Grab 或 Gojek 叫車，價格透明；整天跑景點建議包車，按天計價、司機兼導遊。不建議沒有經驗的人租機車，事故率高，而且沒有國際駕照出事保險通常不賠。' },
    ],
    names: { start: '新手先看：終極指南與踩雷清單', entry: '入境・簽證・旅遊保險', safety: '安全・詐騙・健康', money: '換錢・網卡・小費・預算', plan: '行程規劃・天氣・住宿分區', transport: '交通：包車與機場接送', activities: '新手也能玩的景點活動' },
  },
  'zh-hk': {
    title: (n) => `峇里島自由行新手指南 ${SEO_YEAR}｜第一次去必睇：入境、找換、上網、住宿交通 ${n} 篇 - Go Bali Go`,
    h1: (n) => `峇里島新手指南 ${SEO_YEAR}｜第一次去峇里島必睇 ${n} 篇行前攻略`,
    description: `第一次去峇里島？入境卡同簽證、找換同貼士、SIM 卡 eSIM、住邊區、包車定叫車、常見騙案同伏位清單，${SEO_YEAR} 新手自由行由出發前到抵達後一次搞掂。`,
    ogDescription: `第一次去峇里島必睇：入境、找換、上網、住宿分區、交通同避伏，${SEO_YEAR} 自由行新手指南。`,
    pillarSlug: 'bali-ultimate-guide-2026',
    pillarEyebrow: '新手必讀 · 一篇睇晒',
    pillarTitle: '第一次去峇里島？由呢篇開始',
    pillarText: `睇「${SEO_YEAR} 峇里島自由行終極指南」→`,
    pillarDesc: '26 項行前準備、當地實用知識、真實中伏經驗同慳錢技巧全收錄。一篇睇晒，新手變老手。',
    introHtml: '第一次去峇里島，最多人問嘅係呢幾樣：<strong>入境要填咩、簽證點搞</strong>，<strong>現金帶幾多、去邊度找換</strong>，<strong>買 SIM 卡定 eSIM</strong>，<strong>住邊區</strong>最啱，島上冇方便嘅公共交通要<strong>包車定叫 Grab／Gojek</strong>，仲有邊啲<strong>騙案同伏位</strong>要預先知道。下面按出發前到抵達後嘅次序整理，先睇「新手先睇」嗰幾篇，再按需要往下讀；規定同價錢會變，請以文章更新日期為準。',
    relatedTitle: '📚 新手實用工具',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 峇里島行程規劃工具', desc: '按日數同興趣整行程' },
      { path: 'bali-budget-calculator/', label: '💰 峇里島預算計算機', desc: '估算 5/7/10 日要幾多錢' },
      { path: 'blog/category/簽證通關/', label: '🛂 簽證通關攻略', desc: '落地簽、電子簽同入境流程' },
      { path: 'blog/category/峇里島分區攻略/', label: '🗺️ 峇里島分區攻略', desc: '各區特色同啱邊類人' },
    ],
    faqs: [
      { q: '第一次去峇里島要辦簽證嗎？', a: '香港、台灣、馬來西亞等大部分旅客可以辦落地簽（VOA），亦可以出發前喺印尼移民局官網 evisa.imigrasi.go.id 網上申請電子落地簽（e-VOA），到埗排隊快啲。另外入境前要填 All Indonesia 電子入境卡，海關申報都整合喺入面。' },
      { q: '第一次去峇里島住邊區好？', a: '第一次去多數建議分兩段：前半段住水明漾或者長谷，行街、海灘俱樂部、餐廳最方便；後半段住烏布，睇梯田、叢林同做 SPA。帶小朋友或者長輩可以考慮努沙杜瓦或者沙努爾，沙灘平緩、節奏慢；預算有限或者只係過境一晚可以住庫塔，近機場。' },
      { q: '峇里島要玩幾多日？', a: '第一次去建議 5～7 日：南部海灘區 2～3 日、烏布 2 日，想加佩尼達島或者火山日出就再排多 1～2 日。峇里島塞車好嚴重，區與區之間移動成日要 1～2 個鐘，日數太少會將時間都嘥喺路上。' },
      { q: '峇里島冇公共交通，點樣移動？', a: '短途可以用 Grab 或者 Gojek 叫車，價錢透明；成日跑景點建議包車，按日計、司機兼導遊。唔建議冇經驗嘅人租電單車，意外率高，而且冇國際車牌出事保險通常唔賠。' },
    ],
    names: { start: '新手先睇：終極指南同伏位清單', entry: '入境・簽證・旅遊保險', safety: '安全・騙案・健康', money: '找換・上網・貼士・預算', plan: '行程規劃・天氣・住宿分區', transport: '交通：包車同機場接送', activities: '新手都玩得嘅景點活動' },
  },
  'zh-cn': {
    title: (n) => `巴厘岛自由行新手指南 ${SEO_YEAR}｜第一次去必看：入境、换钱、流量卡、住宿交通 ${n} 篇 - Go Bali Go`,
    h1: (n) => `巴厘岛新手指南 ${SEO_YEAR}｜第一次去巴厘岛必看 ${n} 篇行前攻略`,
    description: `第一次去巴厘岛？入境卡与签证、换钱与小费、SIM 卡 eSIM、住哪个区、包车还是打车、常见诈骗与避坑清单，${SEO_YEAR} 新手自由行从出发前到抵达后一次搞懂。`,
    ogDescription: `第一次去巴厘岛必看：入境、换钱、流量卡、住宿分区、交通与避坑，${SEO_YEAR} 自由行新手指南。`,
    pillarSlug: 'bali-ultimate-guide-2026',
    pillarEyebrow: '新手必读 · 一篇看完',
    pillarTitle: '第一次去巴厘岛？从这篇开始',
    pillarText: `读「${SEO_YEAR} 巴厘岛自由行终极指南」→`,
    pillarDesc: '26 项行前准备、当地实用知识、真实踩坑经验与省钱技巧全收录。一篇看完，新手变老手。',
    introHtml: '第一次去巴厘岛，最常问的是这几件事：<strong>入境要填什么、签证怎么办</strong>，<strong>现金带多少、去哪换钱</strong>，<strong>买 SIM 卡还是 eSIM</strong>，<strong>住哪个区</strong>最合适，岛上没有方便的公共交通要<strong>包车还是叫 Grab／Gojek</strong>，还有哪些<strong>诈骗和坑</strong>要先知道。下面按出发前到抵达后的顺序整理，先看「新手先看」那几篇，再按需要往下读；规定与价格会变动，请以文章更新日期为准。',
    relatedTitle: '📚 新手好用工具',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 巴厘岛行程规划工具', desc: '按天数与兴趣生成行程' },
      { path: 'bali-budget-calculator/', label: '💰 巴厘岛预算计算器', desc: '估算 5/7/10 天要多少钱' },
      { path: 'blog/category/簽證通關/', label: '🛂 签证通关攻略', desc: '落地签、电子签与入境流程' },
      { path: 'blog/category/峇里島分區攻略/', label: '🗺️ 巴厘岛分区攻略', desc: '各区特色与适合谁' },
    ],
    faqs: [
      { q: '第一次去巴厘岛要办签证吗？', a: '中国大陆、港台、马来西亚等多数游客可以办落地签（VOA），也可以出发前在印尼移民局官网 evisa.imigrasi.go.id 在线申请电子落地签（e-VOA），抵达时排队更快。另外入境前要填 All Indonesia 电子入境卡，海关申报也整合在里面。' },
      { q: '第一次去巴厘岛住哪个区好？', a: '第一次去大多建议分两段：前半段住水明漾或长谷，逛街、海滩俱乐部、餐厅最方便；后半段住乌布，看梯田、丛林和做 SPA。带小孩或老人可以考虑努沙杜瓦或沙努尔，沙滩平缓、节奏慢；预算有限或只过境一晚可以住库塔，离机场近。' },
      { q: '巴厘岛要玩几天？', a: '第一次去建议 5～7 天：南部海滩区 2～3 天、乌布 2 天，想加佩尼达岛或火山日出再多排 1～2 天。巴厘岛堵车严重，区域之间移动常要 1～2 小时，天数太少会把时间都花在路上。' },
      { q: '巴厘岛没有公共交通，怎么出行？', a: '短途可以用 Grab 或 Gojek 打车，价格透明；整天跑景点建议包车，按天计价、司机兼导游。不建议没有经验的人租摩托车，事故率高，而且没有国际驾照出事保险通常不赔。' },
    ],
    names: { start: '新手先看：终极指南与避坑清单', entry: '入境・签证・旅游保险', safety: '安全・诈骗・健康', money: '换钱・流量卡・小费・预算', plan: '行程规划・天气・住宿分区', transport: '交通：包车与机场接送', activities: '新手也能玩的景点活动' },
  },
  en: {
    title: (n) => `First Time in Bali ${SEO_YEAR}: Beginner's Guide to Arrival, Money, SIM Cards, Where to Stay & Getting Around - Go Bali Go`,
    h1: (n) => `Bali Beginner's Guide ${SEO_YEAR}: ${n} Must-Reads for Your First Trip`,
    description: `First trip to Bali? Arrival card and visa, cash and tipping, SIM card vs eSIM, which area to stay in, private driver vs Grab/Gojek, and the scams and mistakes to avoid — a ${SEO_YEAR} beginner's guide from planning to landing.`,
    ogDescription: `First time in Bali: arrival, money, SIM cards, where to stay, getting around and mistakes to avoid — ${SEO_YEAR} beginner's guide.`,
    pillarSlug: 'bali-ultimate-guide-2026',
    pillarEyebrow: 'Start here · All in one',
    pillarTitle: 'First time in Bali? Start with this guide',
    pillarText: `Read "The Ultimate Bali Travel Guide ${SEO_YEAR}" →`,
    pillarDesc: '26 things to prepare, practical on-the-ground know-how, real mistakes and money-saving tips in one read.',
    introHtml: 'First-timers in Bali usually ask the same things: <strong>what to fill in on arrival and which visa to get</strong>, <strong>how much cash to bring and where to exchange it</strong>, <strong>SIM card or eSIM</strong>, <strong>which area to stay in</strong>, how to get around an island with almost no public transport — <strong>private driver or Grab/Gojek</strong> — and which <strong>scams and mistakes</strong> to know about. The guides below follow the order of your trip, from before you fly to your first days on the island. Start with the "Start here" section; rules and prices change, so check each article’s update date.',
    relatedTitle: '📚 Handy tools for first-timers',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 Bali Trip Planner', desc: 'An itinerary for your days and interests' },
      { path: 'bali-budget-calculator/', label: '💰 Bali Budget Calculator', desc: 'Estimate a 5/7/10-day trip' },
      { path: `blog/category/${CAT_SLUG_EN['簽證通關']}/`, label: '🛂 Visa & Entry Guides', desc: 'Visa on arrival, e-visa and arrival steps' },
      { path: `blog/category/${CAT_SLUG_EN['峇里島分區攻略']}/`, label: '🗺️ Bali Area Guides', desc: 'What each area is like and who it suits' },
    ],
    faqs: [
      { q: 'Do I need a visa for my first trip to Bali?', a: 'Most visitors can get a visa on arrival (VOA), or apply online before the trip for an e-VOA on the official Indonesian immigration site, evisa.imigrasi.go.id, which makes the arrival queue faster. You also need to fill in the All Indonesia electronic arrival card before landing; the customs declaration is part of it.' },
      { q: 'Where should I stay on my first trip to Bali?', a: 'A common first-trip plan is to split your stay: Seminyak or Canggu first for shopping, beach clubs and restaurants, then Ubud for rice terraces, jungle and spas. With kids or older travellers, Nusa Dua or Sanur have calm beaches and a slower pace; Kuta is the budget pick and closest to the airport for a one-night stopover.' },
      { q: 'How many days do I need in Bali?', a: 'For a first trip, 5–7 days works well: 2–3 days in the southern beach areas and 2 in Ubud, plus 1–2 more if you want Nusa Penida or a volcano sunrise. Traffic is heavy and moving between areas often takes 1–2 hours, so a very short trip ends up spent on the road.' },
      { q: 'How do I get around Bali without public transport?', a: 'Use Grab or Gojek for short rides with upfront prices, and hire a private driver by the day for sightseeing — drivers often double as guides. Renting a scooter is not recommended for inexperienced riders: accidents are common, and without an international driving permit travel insurance usually won’t pay out.' },
    ],
    names: { start: 'Start here: ultimate guide and mistakes to avoid', entry: 'Arrival, visa and travel insurance', safety: 'Safety, scams and health', money: 'Money, SIM cards, tipping and budget', plan: 'Trip planning, weather and where to stay', transport: 'Getting around: drivers and airport transfers', activities: 'Easy activities for first-timers' },
  },
  id: {
    title: (n) => `Pertama Kali ke Bali ${SEO_YEAR}: Panduan Pemula — Kedatangan, Uang, SIM Card, Penginapan & Transportasi - Go Bali Go`,
    h1: (n) => `Panduan Pemula Bali ${SEO_YEAR}: ${n} Artikel Wajib Baca untuk Liburan Pertama`,
    description: `Pertama kali liburan ke Bali? Kartu kedatangan, tukar uang dan tip, SIM card atau eSIM, menginap di area mana, sewa mobil atau Grab/Gojek, serta penipuan dan kesalahan yang perlu dihindari — panduan pemula ${SEO_YEAR}.`,
    ogDescription: `Pertama kali ke Bali: kedatangan, uang, SIM card, area menginap, transportasi dan kesalahan yang perlu dihindari — panduan pemula ${SEO_YEAR}.`,
    pillarSlug: 'bali-ultimate-guide-2026',
    pillarEyebrow: 'Mulai di sini · Lengkap dalam satu artikel',
    pillarTitle: 'Pertama kali ke Bali? Mulai dari panduan ini',
    pillarText: `Baca "Panduan Lengkap Liburan ke Bali ${SEO_YEAR}" →`,
    pillarDesc: '26 hal yang perlu disiapkan, tips praktis di lapangan, pengalaman salah langkah dan cara hemat dalam satu artikel.',
    introHtml: 'Yang pertama kali ke Bali biasanya menanyakan hal yang sama: <strong>tukar uang di mana dan berapa tunai yang perlu dibawa</strong>, <strong>SIM card atau eSIM</strong>, <strong>menginap di area mana</strong>, cara berkeliling pulau yang hampir tanpa transportasi umum — <strong>sewa mobil plus sopir atau Grab/Gojek</strong> — serta <strong>penipuan dan kesalahan</strong> yang sering dialami wisatawan. Panduan di bawah disusun mengikuti urutan perjalanan, dari persiapan sampai hari pertama di Bali. Mulai dari bagian "Mulai di sini"; aturan dan harga bisa berubah, jadi cek tanggal pembaruan tiap artikel.',
    relatedTitle: '📚 Alat bantu untuk pemula',
    relatedItems: [
      { path: 'trip-planner/', label: '🧭 Perencana Itinerary Bali', desc: 'Itinerary sesuai jumlah hari dan minat' },
      { path: 'bali-budget-calculator/', label: '💰 Kalkulator Budget Bali', desc: 'Perkiraan biaya 5/7/10 hari' },
      { path: `blog/category/${CAT_SLUG_ID['峇里島分區攻略']}/`, label: '🗺️ Panduan Area Bali', desc: 'Karakter tiap area dan cocok untuk siapa' },
      { path: `blog/category/${CAT_SLUG_ID['住宿推薦']}/`, label: '🏨 Rekomendasi Penginapan', desc: 'Hotel dan villa per area' },
    ],
    faqs: [
      { q: 'Menginap di area mana untuk liburan pertama ke Bali?', a: 'Banyak yang membagi dua: awal di Seminyak atau Canggu untuk belanja, beach club dan restoran, lalu Ubud untuk sawah, hutan dan spa. Bersama anak atau orang tua, Nusa Dua atau Sanur punya pantai yang tenang; Kuta paling hemat dan dekat bandara untuk transit semalam.' },
      { q: 'Berapa hari ideal liburan ke Bali?', a: 'Untuk pertama kali, 5–7 hari cukup: 2–3 hari di area pantai selatan dan 2 hari di Ubud, tambah 1–2 hari kalau ingin ke Nusa Penida atau sunrise di gunung. Macet di Bali cukup parah dan perpindahan antar-area sering makan 1–2 jam.' },
      { q: 'Bagaimana cara berkeliling Bali tanpa transportasi umum?', a: 'Untuk jarak dekat pakai Grab atau Gojek dengan harga jelas di aplikasi; untuk keliling objek wisata seharian lebih praktis sewa mobil plus sopir harian. Kalau belum terbiasa naik motor di jalan ramai, sebaiknya jangan sewa motor — kecelakaan sering terjadi.' },
      { q: 'Penipuan apa yang perlu diwaspadai di Bali?', a: 'Yang paling sering adalah penukaran uang dengan kurs terlalu bagus lalu uangnya dikurangi diam-diam, sopir tanpa argo yang memasang harga tinggi, dan barang dirampas monyet di area wisata. Tukar uang di money changer resmi, hitung ulang di depan kasir, dan simpan barang dengan aman.' },
    ],
    names: { start: 'Mulai di sini: panduan lengkap dan kesalahan umum', entry: 'Kedatangan, visa dan asuransi perjalanan', safety: 'Keamanan, penipuan dan kesehatan', money: 'Uang, SIM card, tip dan budget', plan: 'Rencana perjalanan, cuaca dan area menginap', transport: 'Transportasi: sopir dan antar-jemput bandara', activities: 'Aktivitas mudah untuk pemula' },
  },
};

/**
 * 取得指定語言＋分類的分類頁設定。
 * - 住宿推薦：富設定（分區＋主題分組、FAQ、精選 schema）
 * - 其餘分類：generic（單一「全部文章」分組，文章 slug 由呼叫端帶入）
 */
export function getCategoryConfig(lang: Lang, cat: string, count: number, allSlugs: string[], srcPosts: { data: { title: string; newsCategory?: string } }[] = []): ResolvedConfig {
  const label = catLabel(lang, cat);

  if (cat === '住宿推薦') {
    const s = ACCOM[lang];
    const names = ACCOM_GROUP_NAMES[lang];
    return {
      ...s,
      groups: ACCOM_GROUP_SLUGS.filter(g => !ACCOM_AUTO_GROUP_KEYS.has(g.key)).map(g => ({ emoji: g.emoji, name: names[g.key], slugs: g.slugs })),
      featuredSlugs: ACCOM_FEATURED,
      areaTable: accomAreaTable(lang),
      isRich: true,
    };
  }

  if (cat === '峇里島分區攻略') return groupedConfig(AREA_GUIDE[lang], AREA_GROUP_RULES, AREA_FEATURED, count, allSlugs);
  if (cat === '家庭親子') return groupedConfig(FAMILY[lang], FAMILY_GROUP_RULES, FAMILY_FEATURED, count, allSlugs);
  if (cat === '美食景點活動') return groupedConfig(FOOD[lang], FOOD_GROUP_RULES, FOOD_FEATURED, count, allSlugs);
  if (cat === '旅遊專題') return groupedConfig(TIPS[lang], TIPS_GROUP_RULES, TIPS_FEATURED, count, allSlugs);
  if (cat === '新手指南') return groupedConfig(BEGIN[lang], BEGIN_GROUP_RULES, BEGIN_FEATURED, count, allSlugs);
  if (cat === '簽證通關') return groupedConfig(VISA[lang], VISA_GROUP_RULES, VISA_FEATURED, count, allSlugs);
  if (cat === '叫車包車') return groupedConfig(TRANSPORT[lang], TRANSPORT_GROUP_RULES, TRANSPORT_FEATURED, count, allSlugs);
  if (cat === '遊記分享') return groupedConfig(STORY[lang], STORY_GROUP_RULES, STORY_FEATURED, count, allSlugs);
  if (cat === '新聞存檔' && lang !== 'zh-tw') return newsConfig(lang, count, allSlugs, srcPosts);

  const g = GENERIC[lang];
  return {
    title: g.title(label, count),
    description: g.description(label, count),
    ogDescription: g.ogDescription(label),
    pillarSlug: 'bali-ultimate-guide-2026',
    pillarEyebrow: g.pillarEyebrow,
    pillarTitle: g.pillarTitle,
    pillarText: g.pillarText,
    pillarDesc: g.pillarDesc,
    introHtml: g.intro(label),
    groups: [{ emoji: '📄', name: UI[lang].allArticles, slugs: allSlugs }],
    relatedTitle: g.relatedTitle,
    relatedItems: g.relatedItems,
    isRich: false,
  };
}
