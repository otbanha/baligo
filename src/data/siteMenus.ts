// 主選單的單一來源：桌面版 SiteNav.astro 與手機版 MobileNav.astro 共用，五個語言都在這裡。
// 要增減或改名，改 MENUS 一次，全部都會更新；其他語言的文字在下面的 LABELS，沒填的會顯示繁中。
import { type Lang, catLabel, catUrlSlug } from '../lib/categoryConfig';

export type Item = { label: string; short?: string; href: string; cat?: string; external?: boolean };
export type Column = { title: string; items: Item[] };
export type Menu = { id: string; label: string; href?: string; external?: boolean; cats?: string[]; columns?: Column[]; short?: string };

const catHref = (cat: string) => `/blog/category/${encodeURIComponent(cat)}/`;
const cat = (name: string, label = name): Item => ({ label, href: catHref(name), cat: name });
// 旅遊專題分類頁的分組錨點，id 對應 categoryConfig.ts 的 TIPS_GROUP_RULES key
const topic = (key: string, label: string): Item => ({ label, href: `${catHref('旅遊專題')}#${key}` });

export const MENUS: Menu[] = [
  {
    id: 'prepare', label: '行前準備', cats: ['新手指南', '簽證通關', '旅遊專題'],
    columns: [
      { title: '直接使用', items: [
        { label: '機票', href: '/blog/ticket/' },
        { label: '入境卡（All Indonesia）', href: '/blog/bali-all-indonesia-arrival-guide/' },
        { label: '換匯攻略', href: '/blog/bali-currency-exchange-guide/' },
        { label: 'SIM 卡', href: '/blog/bali-sim-card-esim-guide/' },
        { label: 'QRIS 支付', href: '/blog/indonesia-bali-electronic-payment-qris-gopay-guide/' },
        { label: '簽證討論區', href: 'https://community.gobaligo.id/viewforum.php?f=3', external: true },
      ] },
      { title: '熱門主題', items: [
        topic('flights', '機票・行李・海關'),
        topic('money', '換錢・支付・網卡'),
        topic('weather', '天氣・雨季'),
        topic('holidays', '假期・節慶'),
      ] },
      { title: '文章分類', items: [
        cat('新手指南'), cat('簽證通關'), cat('旅遊專題', '全部旅遊專題'),
      ] },
    ],
  },
  {
    id: 'plan', label: '排行程', cats: ['套裝行程', '遊記分享', '家庭親子'],
    columns: [
      { title: '直接使用', items: [
        { label: '行程規劃', href: '/trip-planner/' },
        { label: '預算計算', href: '/bali-budget-calculator/' },
        { label: '攻略地圖', href: '/map/' },
      ] },
      { title: '文章分類', items: [cat('套裝行程'), cat('遊記分享'), cat('家庭親子')] },
    ],
  },
  { id: 'area', label: '分區攻略', href: catHref('峇里島分區攻略'), cats: ['峇里島分區攻略'] },
  { id: 'stay', label: '住宿', href: catHref('住宿推薦'), cats: ['住宿推薦'] },
  {
    id: 'explore', label: '吃喝玩樂', cats: ['美食景點活動', '購物指南'],
    columns: [
      { title: '直接使用', items: [{ label: 'SPA 推薦', href: '/blog/spa/' }] },
      { title: '文章分類', items: [cat('美食景點活動'), cat('購物指南')] },
    ],
  },
  {
    id: 'transport', label: '交通', cats: ['叫車包車'],
    columns: [
      { title: '直接使用', items: [
        { label: '交通選擇', href: '/blog/bali-transport-quiz/' },
        { label: '車資計算', href: '/map/gojek-fare/' },
        { label: '司機推薦', href: '/blog/bali-private-car-drivers-guide/' },
      ] },
      { title: '文章分類', items: [cat('叫車包車')] },
    ],
  },
  {
    id: 'onsite', label: '人在峇里島',
    columns: [
      { title: '直接使用', items: [
        { label: '峇里島天氣', href: '/weather/' },
        { label: '救急資訊', href: '/blog/bali-emergency-guide/' },
        { label: '急救診所', href: '/blog/bali-doctor-on-call-unicare-clinic/' },
      ] },
      { title: '熱門主題', items: [
        topic('safety', '安全・健康・保險'),
        topic('rules', '遊客規定・禮儀'),
      ] },
    ],
  },
  { id: 'news', label: '新聞', href: '/news/', cats: ['新聞存檔'] },
  { id: 'forum', label: '討論區', href: 'https://community.gobaligo.id/', external: true },
  { id: 'downloads', label: '下載', href: '/downloads/' },
];
// 右側獨立按鈕（行程規劃在「排行程」選單裡也保留一份）
export const PLANNER: Item = { label: '行程規劃', href: '/trip-planner/' };
export const DEAL: Item = { label: '票券優惠', href: '/tickets/' };


// ── 其他語言 ──────────────────────────────────────────────
// key 是上面的繁中文字；文章分類的名稱與網址直接取 categoryConfig.ts，不用寫在這裡
type Tr = Partial<Record<Lang, string>>;
const LABELS: Record<string, Tr> = {
  '行前準備': { 'zh-cn': '行前准备', en: 'Before you go', id: 'Persiapan' },
  '排行程': { 'zh-cn': '排行程', en: 'Plan your trip', id: 'Susun itinerary' },
  '分區攻略': { 'zh-cn': '分区攻略', en: 'Area guides', id: 'Panduan area' },
  '住宿': { en: 'Where to stay', id: 'Akomodasi' },
  '吃喝玩樂': { 'zh-cn': '吃喝玩乐', en: 'Food & things to do', id: 'Kuliner & aktivitas' },
  '交通': { en: 'Getting around', id: 'Transportasi' },
  '人在峇里島': { 'zh-cn': '人在巴厘岛', en: 'While in Bali', id: 'Selama di Bali' },
  '新聞': { 'zh-cn': '新闻', en: 'News', id: 'Berita' },
  '討論區': { 'zh-cn': '讨论区', en: 'Forum (in Chinese)', id: 'Forum (bahasa Mandarin)' },
  '下載': { 'zh-cn': '下载' },

  '直接使用': { en: 'Tools & quick guides', id: 'Alat & panduan cepat' },
  '熱門主題': { 'zh-hk': '熱門主題', 'zh-cn': '热门主题', en: 'Popular topics', id: 'Topik populer' },
  '文章分類': { 'zh-cn': '文章分类', en: 'Articles', id: 'Artikel' },

  '機票': { 'zh-cn': '机票', en: 'Flights', id: 'Tiket pesawat' },
  '入境卡（All Indonesia）': { 'zh-cn': '入境卡（All Indonesia）', en: 'Arrival card (All Indonesia)', id: 'Kartu kedatangan (All Indonesia)' },
  '換匯攻略': { 'zh-hk': '找換攻略', 'zh-cn': '换汇攻略', en: 'Money exchange', id: 'Tukar uang' },
  'SIM 卡': { en: 'SIM & eSIM', id: 'SIM & eSIM' },
  'QRIS 支付': { en: 'QRIS payment', id: 'Pembayaran QRIS' },
  '簽證討論區': { 'zh-cn': '签证讨论区', en: 'Visa forum (in Chinese)', id: 'Forum visa (bahasa Mandarin)' },
  '行程規劃': { 'zh-cn': '行程规划', en: 'Trip planner', id: 'Perencana perjalanan' },
  '預算計算': { 'zh-cn': '预算计算', en: 'Budget calculator', id: 'Kalkulator budget' },
  '攻略地圖': { 'zh-cn': '攻略地图', en: 'Bali maps', id: 'Peta Bali' },
  'SPA 推薦': { 'zh-cn': 'SPA 推荐', en: 'Spas', id: 'Spa' },
  '交通選擇': { 'zh-cn': '交通选择', en: 'Which transport?', id: 'Pilih transportasi' },
  '車資計算': { 'zh-cn': '车资计算', en: 'Fare calculator', id: 'Hitung tarif' },
  '司機推薦': { 'zh-cn': '司机推荐', en: 'Private drivers', id: 'Sopir pribadi' },
  '峇里島天氣': { 'zh-cn': '巴厘岛天气', en: 'Bali weather', id: 'Cuaca Bali' },
  '救急資訊': { 'zh-cn': '紧急信息', en: 'Emergency info', id: 'Info darurat' },
  '急救診所': { 'zh-cn': '急救诊所', en: 'Clinic & doctor', id: 'Klinik & dokter' },
  '票券優惠': { 'zh-cn': '票券优惠', en: 'Tickets & deals', id: 'Tiket & promo' },

  '機票・行李・海關': { 'zh-cn': '机票・行李・海关', en: 'Flights, luggage & customs', id: 'Pesawat, bagasi & bea cukai' },
  '換錢・支付・網卡': { 'zh-hk': '找換・付款・上網', 'zh-cn': '换钱・支付・流量卡', en: 'Money, payments & SIM', id: 'Uang, pembayaran & SIM' },
  '天氣・雨季': { 'zh-cn': '天气・雨季', en: 'Weather & rainy season', id: 'Cuaca & musim hujan' },
  '假期・節慶': { 'zh-cn': '假期・节庆', en: 'Holidays & festivals', id: 'Hari libur & festival' },
  '安全・健康・保險': { 'zh-cn': '安全・健康・保险', en: 'Safety, health & insurance', id: 'Keamanan, kesehatan & asuransi' },
  '遊客規定・禮儀': { 'zh-cn': '游客规定・礼仪', en: 'Rules & etiquette', id: 'Aturan & etika' },
  '全部旅遊專題': { 'zh-cn': '全部旅游专题', en: 'All travel tips', id: 'Semua tips traveling' },
};
// 桌面版主選單排成一列，英文與印尼文用較短的名稱才放得下（手機版用上面的完整名稱）
const SHORT: Record<string, Tr> = {
  '排行程': { en: 'Plan', id: 'Itinerary' },
  '分區攻略': { en: 'Areas', id: 'Area' },
  '住宿': { en: 'Stays' },
  '吃喝玩樂': { en: 'Food & fun', id: 'Kuliner & wisata' },
  '交通': { en: 'Transport' },
  '人在峇里島': { en: 'In Bali', id: 'Di Bali' },
  '討論區': { en: 'Forum', id: 'Forum' },
  '行程規劃': { id: 'Buat itinerary' },
  '票券優惠': { en: 'Tickets', id: 'Tiket' },
};
// 只有中文內容的項目，英文與印尼文選單不列
const ZH_ONLY = new Set(['downloads']);

const tr = (lang: Lang, zh: string) => LABELS[zh]?.[lang] ?? zh;
const trShort = (lang: Lang, zh: string) => SHORT[zh]?.[lang] ?? tr(lang, zh);

/** 把繁中網址換成該語言的網址；分類頁的 slug 依語言不同，下載與站外連結不變 */
function localHref(lang: Lang, href: string): string {
  if (lang === 'zh-tw' || !href.startsWith('/') || href === '/downloads/') return href;
  if (href === '/news/') href = catHref('新聞存檔'); // /news/ 只有繁中，其他語言用新聞分類頁
  const m = href.match(/^\/blog\/category\/([^/]+)\/(.*)$/);
  if (m) return `/${lang}/blog/category/${encodeURIComponent(catUrlSlug(lang, decodeURIComponent(m[1])))}/${m[2]}`;
  return `/${lang}${href}`;
}

const localItem = (lang: Lang, i: Item): Item => ({
  ...i,
  label: i.cat && i.label === i.cat ? catLabel(lang, i.cat) : tr(lang, i.label),
  href: localHref(lang, i.href),
});

export function getNav(lang: Lang = 'zh-tw') {
  const zh = lang.startsWith('zh');
  return {
    menus: MENUS.filter(m => zh || !ZH_ONLY.has(m.id)).map(m => ({
      ...m,
      label: tr(lang, m.label),
      short: trShort(lang, m.label),
      href: m.href && localHref(lang, m.href),
      columns: m.columns?.map(c => ({ title: tr(lang, c.title), items: c.items.map(i => localItem(lang, i)) })),
    })) as Menu[],
    planner: { ...localItem(lang, PLANNER), short: trShort(lang, PLANNER.label) },
    deal: { ...localItem(lang, DEAL), short: trShort(lang, DEAL.label) },
    home: localHref(lang, '/blog/'),
  };
}

/** 依網址與文章分類，判斷目前位在哪一格 */
export function navState(pathname: string, currentCategories: string[] = [], menus: Menu[] = MENUS) {
  const path = decodeURI(pathname).replace(/\/?$/, '/');
  const isHere = (href: string) => !href.includes('#') && decodeURI(href) === path;

  // 先看網址是否就是選單裡的某一頁；不是的話，才用文章分類判斷所在選單
  const byPath = menus.find(m =>
    (m.href && isHere(m.href)) || m.columns?.some(c => c.items.some(i => isHere(i.href))));
  // 子頁（/news/archive/…、/map/ubud/、住宿各區頁）歸到上層那一格
  const under = (href?: string) => !!href && href.startsWith('/') && !href.includes('#') && path.startsWith(decodeURI(href));
  const byParent = menus.find(m => under(m.href) || m.columns?.some(c => c.items.some(i => under(i.href))));
  const active = byPath ?? menus.find(m => m.cats?.includes(currentCategories[0])) ?? byParent;
  return { path, isHere, active };
}
