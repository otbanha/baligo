/**
 * 行程規劃 V3 的「住宿推薦」：各區的站內住宿文章，依主題分（飯店、Villa、平價、親子…）。
 * 只連本站文章，不連 Agoda。第一篇是該區主力文（與 accommodationPillars.ts 一致）。
 * 新增文章：在對應區域加一行 { tag, title, slug }，slug 是文章 frontmatter 的 slug。
 */
import type { Audience, RegionId } from './tripPlannerSpots';

export interface AccommodationGuide {
  /** 主題標籤：飯店、Villa、平價、親子… */
  tag: string;
  title: string;
  slug: string;
}

export const ACCOMMODATION_GUIDES: Partial<Record<RegionId, AccommodationGuide[]>> = {
  seminyak: [
    { tag: '濱海飯店', title: '水明漾住宿推薦：10+ 濱海一線精品飯店', slug: 'seminyak-beach-resorts-guide' },
    { tag: '泳池 Villa', title: '水明漾 Villa 推薦：20+ 私密泳池別墅', slug: 'seminyak-private-villas-guide' },
    { tag: '平價飯店', title: '水明漾平價住宿：10+ 高 CP 值好評飯店', slug: 'seminyak-budget-hotels-guide' },
    { tag: '平價 Villa', title: '水明漾 100 美元以內的平價 Villa', slug: 'seminyak-budget-villas-guide' },
    { tag: '美食街', title: '水明漾 Eat Street 走路就到的 8 間住宿', slug: 'seminyak-eat-street-hotels-villas' },
    { tag: '五星', title: 'Hotel Indigo Bali Seminyak 濱海五星渡假村', slug: 'hotel-indigo-seminyak-review' },
  ],
  ubud: [
    { tag: '渡假村', title: '烏布住宿推薦：30+ 烏布渡假村完整攻略', slug: 'ubud-resorts-guide' },
    { tag: '泳池 Villa', title: '烏布 Villa 推薦：20+ 夢幻泳池別墅', slug: 'ubud-villa-pool-guide' },
    { tag: '樹屋竹屋', title: '烏布 10+ 樹屋、竹屋別墅', slug: 'ubud-treehouse-bamboo-villa-stays' },
    { tag: '瑜伽', title: '烏布瑜伽住宿推薦 10 間', slug: 'ubud-yoga-retreats-bali' },
    { tag: '頂級奢華', title: '嘉佩樂烏布 Capella Ubud', slug: 'capella-ubud-luxury-resort' },
    { tag: '新開幕', title: 'Hiliwatu 萬豪精選酒店：烏布新地標', slug: 'hiliwatu-marriott-ubud' },
  ],
  canggu: [
    { tag: '飯店', title: '長谷住宿推薦：20+ Canggu 精選飯店與度假村', slug: 'canggu-top-hotels-guide' },
    { tag: '泳池 Villa', title: '長谷 Villa 推薦：10+ 私人泳池別墅', slug: 'canggu-villas-guide' },
    { tag: 'Berawa', title: 'Canggu Berawa 住宿推薦 10 間', slug: 'best-hotels-berawa-canggu' },
    { tag: '親子', title: 'Holiday Inn Resort Bali Canggu 長谷假日酒店', slug: 'holiday-inn-bali-canggu' },
    { tag: '頂級奢華', title: '麗晶峇里島長谷 Regent Bali Canggu', slug: 'regent-bali-canggu' },
  ],
  uluwatu: [
    { tag: 'Villa＋渡假村', title: '烏魯瓦圖住宿推薦：10+ 無敵海景 Villa 與渡假村', slug: 'uluwatu-bali-villas-resorts-guide' },
    { tag: '懸崖 Villa', title: 'Le Cliff Bali：懸崖海景第一排蜜月 Villa', slug: 'le-cliff-bali-uluwatu' },
    { tag: '頂級奢華', title: '六善 Six Senses Uluwatu 開箱', slug: 'six-senses-uluwatu-review' },
    { tag: '親子', title: '烏魯瓦圖萬麗度假村 Renaissance Bali Uluwatu', slug: 'renaissance-bali-uluwatu-resort' },
    { tag: '五星', title: 'Radisson Blu Bali Uluwatu 懸崖飯店', slug: 'radisson-blu-bali-uluwatu' },
  ],
  jimbaran: [
    { tag: '海景飯店', title: '金巴蘭住宿推薦：10+ 無敵海景飯店與 Villa', slug: 'jimbaran-beachfront-hotels-guide' },
    { tag: '阿雅娜', title: 'AYANA Resort Bali 完整攻略：4 個區域比較', slug: 'ayana-resort-bali-guide' },
    { tag: '頂級奢華', title: '金巴蘭四季酒店 Four Seasons 開箱', slug: 'four-seasons-bali-jimbaran-bay' },
    { tag: '平價', title: 'Platinum Hotel Jimbaran Beach：USD 70 起', slug: 'platinum-hotel-jimbaran-beach' },
  ],
  'nusa-dua': [
    { tag: '五星渡假村', title: '努沙杜瓦住宿推薦：16 間五星渡假村', slug: 'nusa-dua-resorts-guide' },
    { tag: '親子', title: 'The Westin Resort Nusa Dua 親子兒童俱樂部', slug: 'westin-nusa-dua-family-kids-club' },
    { tag: '全包式', title: 'Paradisus by Meliá Bali 全包式度假村', slug: 'Paradisus-by-Melia-Bali' },
    { tag: '頂級奢華', title: 'Mulia Resort 豪華度假村', slug: 'mulia-resort-bali-luxury' },
    { tag: '頂級奢華', title: 'Apurva Kempinski 凱賓斯基完整攻略', slug: 'apurva-kempinski-bali-nusa-dua' },
  ],
  kuta: [
    { tag: '海灘飯店', title: '庫塔住宿推薦：18 間庫塔海灘精選飯店', slug: 'kuta-beach-hotels' },
    { tag: '市區飯店', title: '庫塔市區飯店 12 間：購物、機場過境', slug: 'best-kuta-hotels-list' },
    { tag: '優缺點', title: '庫塔住宿最方便，為什麼卻最不推薦？', slug: 'kuta-bali-accommodation-pros-cons' },
  ],
  sanur: [
    { tag: '渡假村＋Villa', title: '沙努爾住宿推薦：20+ 度假村與 Villa', slug: 'sanur-luxury-budget-resorts' },
    { tag: '五星', title: 'The Meru Sanur 全套房海景五星度假村', slug: 'the-meru-sanur' },
    { tag: '海景平價', title: 'Bali Beach Hotel：台幣 4000 住海景第一排', slug: 'bali-beach-hotel-sunur-review' },
    { tag: '親子', title: '沙努爾親子旅遊全攻略', slug: 'sanur-family-travel-guide-2' },
  ],
  'nusa-penida': [
    { tag: '全攻略', title: '佩尼達島住宿推薦：15 間奢華到平價', slug: 'nusa-penida-hotels-guide' },
  ],
  lembongan: [
    { tag: '全攻略', title: '藍夢島與金銀島六大區域住宿指南', slug: 'nusa-lembongan-ceningan-accommodation-guide' },
  ],
  'east-bali': [
    { tag: '區域攻略', title: '東峇里島一日遊與住宿區域攻略', slug: 'bali-east-tour-guide' },
  ],
};

/** 不分區、依同行者的住宿主題文 */
export const COMPANION_GUIDES: Partial<Record<Audience, AccommodationGuide[]>> = {
  family: [
    { tag: '四人房', title: '13 間有四人房的親子度假村', slug: 'bali-family-room-resorts' },
    { tag: 'Kids Club', title: '18 家 Kids Club 親子度假村', slug: 'bali-family-resorts-kids-club' },
    { tag: '滑水道', title: '15 家有滑水道的親子渡假村', slug: 'bali-family-resorts-water-slides' },
  ],
  couple: [{ tag: '蜜月', title: '峇里島蜜月住宿推薦：20 間浪漫 Villa 與度假村', slug: 'bali-honeymoon-resorts-guide' }],
  group: [{ tag: '包棟 Villa', title: '三房到六房以上的包棟 Villa', slug: 'bali-group-villa-stay' }],
  friends: [{ tag: '包棟 Villa', title: '三房到六房以上的包棟 Villa', slug: 'bali-group-villa-stay' }],
  elderly: [{ tag: '四人房', title: '13 間有四人房的度假村（全家同住）', slug: 'bali-family-room-resorts' }],
  solo: [{ tag: '平價精品', title: '不到美金 30 元的 11 間精品酒店', slug: 'bali-boutique-hotels-under-30' }],
};

export const guideUrl = (g: AccommodationGuide) => `/blog/${g.slug}/`;
