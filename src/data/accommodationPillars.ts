// 住宿推薦：每個區域關鍵字只留一篇「主力文」（pillar）。
//
// 2026-12 Search Console 顯示同一個區域字被好幾篇文章分食，例如「烏布住宿」有
// 4 篇文章在搶，每篇都卡在第二、三頁；水明漾則有 5 篇單間開箱文的標題也掛著
// 「【水明漾住宿推薦】」。分工改成：
//   - 「峇里島住宿推薦」→ 分類頁 /blog/category/住宿推薦/
//   - 「X住宿推薦」      → 下表各區的清單文
//   - 單間飯店開箱文      → 搶飯店名稱，文末用這張表連回所屬區域的主力文
//
// 判斷區域只看 slug 與標題（不看內文，內文常順帶提到別區）。同時命中兩個以上
// 區域的文章（跨區清單）不掛區域連結，避免連錯。

export interface AccommodationPillar {
  slug: string;
  keyword: string;   // 錨文字裡的目標關鍵字
  blurb: string;     // 錨文字後半段的補充說明
  match: RegExp;
}

export const AREA_PILLARS: AccommodationPillar[] = [
  { slug: 'ubud-resorts-guide',                keyword: '烏布住宿推薦',     blurb: '30+ 烏布渡假村完整攻略',          match: /烏布|ubud/i },
  { slug: 'canggu-top-hotels-guide',           keyword: '長谷住宿推薦',     blurb: '20+ Canggu 精選飯店與度假村',      match: /長谷|倉古|canggu|berawa/i },
  { slug: 'seminyak-beach-resorts-guide',      keyword: '水明漾住宿推薦',   blurb: '10+ 濱海一線精品飯店',             match: /水明漾|seminyak/i },
  { slug: 'kuta-beach-hotels',                 keyword: '庫塔住宿推薦',     blurb: '18 間庫塔海灘精選飯店',            match: /庫塔|kuta|legian|雷吉安/i },
  { slug: 'jimbaran-beachfront-hotels-guide',  keyword: '金巴蘭住宿推薦',   blurb: '10+ 無敵海景飯店與 Villa',         match: /金巴蘭|jimbaran/i },
  { slug: 'uluwatu-bali-villas-resorts-guide', keyword: '烏魯瓦圖住宿推薦', blurb: '10+ 無敵海景 Villa 與渡假村',      match: /烏魯瓦圖|uluwatu/i },
  { slug: 'nusa-dua-resorts-guide',            keyword: '努沙杜瓦住宿推薦', blurb: '16 間五星渡假村完整攻略',          match: /努沙杜瓦|nusa[\s-]?dua/i },
  { slug: 'sanur-luxury-budget-resorts',       keyword: '沙努爾住宿推薦',   blurb: '20+ 度假村與 Villa 全攻略',        match: /沙努爾|sanur|sunur/i },
];

/** 沒有落在任何單一區域的親子住宿文，導回親子住宿主力文 */
export const FAMILY_PILLAR: AccommodationPillar = {
  slug: 'bali-family-resorts-kids-club',
  keyword: '峇里島親子飯店推薦',
  blurb: '18 家 Kids Club 度假村分區整理',
  match: /親子|kids\s*club|family/i,
};

/** 回傳這篇住宿文該連回的主力文；本身就是主力文、跨區或無法判斷時回傳 null */
export function getAccommodationPillar(slug: string, title: string): AccommodationPillar | null {
  const hay = `${slug} ${title}`;
  const hits = AREA_PILLARS.filter((p) => p.match.test(hay));
  let pillar: AccommodationPillar | null = null;
  if (hits.length === 1) pillar = hits[0];
  else if (hits.length === 0 && FAMILY_PILLAR.match.test(hay)) pillar = FAMILY_PILLAR;
  if (!pillar || pillar.slug === slug) return null;
  return pillar;
}
