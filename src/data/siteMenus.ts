// 繁中主選單的單一來源：桌面版 SiteNav.astro 與手機版 MobileNav.astro 共用。
// 要增減或改名，改這裡一次，兩邊都會更新。
export type Item = { label: string; href: string; cat?: string; external?: boolean };
export type Column = { title: string; items: Item[] };
export type Menu = { id: string; label: string; href?: string; external?: boolean; cats?: string[]; columns?: Column[] };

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

/** 依網址與文章分類，判斷目前位在哪一格 */
export function navState(pathname: string, currentCategories: string[] = []) {
  const path = decodeURI(pathname).replace(/\/?$/, '/');
  const isHere = (href: string) => !href.includes('#') && decodeURI(href) === path;

  // 先看網址是否就是選單裡的某一頁；不是的話，才用文章分類判斷所在選單
  const byPath = MENUS.find(m =>
    (m.href && isHere(m.href)) || m.columns?.some(c => c.items.some(i => isHere(i.href))));
  // 子頁（/news/archive/…、/map/ubud/、住宿各區頁）歸到上層那一格
  const under = (href?: string) => !!href && href.startsWith('/') && !href.includes('#') && path.startsWith(decodeURI(href));
  const byParent = MENUS.find(m => under(m.href) || m.columns?.some(c => c.items.some(i => under(i.href))));
  const active = byPath ?? MENUS.find(m => m.cats?.includes(currentCategories[0])) ?? byParent;
  return { path, isHere, active };
}
