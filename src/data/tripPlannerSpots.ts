/**
 * Trip Planner — 景點主資料 (Spot[])
 *
 * 涵蓋 TripPlannerContent.astro 中 ALL_SPOTS_DATA / i18n spot 標籤所列的約 80 個景點。
 * 每個景點的 id 對應原本 chip 的 data-val（例如 u_palace、k_surf、ji_gwk…），
 * 讓 generateItinerary() 可以直接吃使用者勾選的 spotIds。
 *
 * ⚠️ 注意：durationHours / bestTime / audience / intensity 目前皆為「合理預設值」，
 *    係依景點性質估算，尚未經人工逐筆審核。後續可由在地編輯校正。
 *    travel/交通時間請見 regionTravelMatrix.ts。
 *
 * name 採用 zh-TW 既有標籤（與 TripPlannerContent.astro 的 i18n 標籤一致）。
 * blogUrl 取自 ALL_SPOTS_DATA[key].url（站內 /blog/ 連結或 YouTube/Klook 外連）。
 */

import type { ZoneId } from './baliZones';

export type RegionId =
  | 'ubud'
  | 'kuta'
  | 'seminyak'
  | 'canggu'
  | 'jimbaran'
  | 'uluwatu'
  | 'nusa-dua'
  | 'sanur'
  | 'nusa-penida'
  | 'lembongan'
  | 'east-bali'
  | 'komodo';

export type Audience = 'solo' | 'couple' | 'family' | 'friends' | 'elderly' | 'group';

export type SlotTime = 'sunrise' | 'morning' | 'afternoon' | 'sunset' | 'evening';

export interface Spot {
  /** 對應 TripPlannerContent.astro chip 的 data-val（如 u_palace、k_surf） */
  id: string;
  /** zh-TW 顯示名稱 */
  name: string;
  region: RegionId;
  /**
   * 景點實際所在的小區（車程用）。同一個大區底下的景點可能相距很遠，
   * 例如「烏布」的聖泉寺、金塔瑪尼火山、峇里島動物園。跳島景點不設。
   */
  zone?: ZoneId;
  /** 預估停留時數（估算值，含景點本身體驗，不含區間交通） */
  durationHours: number;
  /** 最適合的時段 */
  bestTime: SlotTime | 'any';
  /** 適合的同行對象 */
  audience: Audience[];
  /** 強度：1 輕鬆、2 中等、3 高強度（長輩不排 3） */
  intensity: 1 | 2 | 3;
  /** 是否為整天行程（佩尼達/藍夢/科摩多跳島、火山日出等） */
  isFullDay?: boolean;
  /**
   * 限定可排入的時段（例如日出限定、日落限定、晚上才開放等）。
   * 若有設定，景點只會被排進這些時段；若這些時段當天都已被佔用，則該景點不排入。
   * 未設定者視為彈性景點，可排入 bestTime 或任一剩餘時段。
   */
  allowedTimes?: SlotTime[];
  /** 營業時間（"HH:MM"，選填）。關門早於開門＝營業到隔天凌晨。排程時整段停留都要在營業時間內 */
  openTime?: string;
  closeTime?: string;
  /** 公休日：0＝星期日 … 6＝星期六（後台設定） */
  closedDays?: number[];
  /** 雨天備案：勾了會列在住這區那幾天的「雨天備案」（後台 Atlas → 附近景點） */
  rainy?: boolean;
  /** 用餐：勾了當成一餐（午餐／晚餐的參考），後台 Atlas → 附近景點可勾；沒設定時由 id 判斷 */
  meal?: boolean;
  /** 優先推薦（權重最高的一級；後台勾） */
  featured?: boolean;
  /** 站內深入攻略連結（部分為 YouTube / Klook 外連） */
  blogUrl?: string;
  /** Klook 搜尋關鍵字（預留欄位，目前多為空） */
  klookKeyword?: string;
  notes?: string;
}

/**
 * 約 80 個景點。durationHours/bestTime/audience/intensity 為估算預設值。
 */
export const tripPlannerSpots: Spot[] = [
  // ── Ubud ──────────────────────────────────────────────────────────
  { id: 'u_palace', name: '烏布皇宮', region: 'ubud', zone: 'ubud', durationHours: 1, bestTime: 'morning', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/ubud-royal-palace-tour-guide/' },
  { id: 'u_market', name: '烏布市場', region: 'ubud', zone: 'ubud', durationHours: 1, bestTime: 'morning', audience: ['solo', 'couple', 'friends', 'family', 'group'], intensity: 1, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/ubud-art-markets-guide/' },
  { id: 'u_tirta', name: '聖泉寺', region: 'ubud', zone: 'tampaksiring', durationHours: 2, bestTime: 'morning', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 2, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/tirta-empul-temple-guide/' },
  { id: 'u_monkey', name: '聖猴森林', region: 'ubud', zone: 'ubud', durationHours: 1.5, bestTime: 'morning', audience: ['solo', 'couple', 'family', 'friends', 'group'], intensity: 2, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/bali-monkey-safety-tips/' },
  { id: 'u_terraces', name: '烏布梯田', region: 'ubud', zone: 'tegallalang', durationHours: 1.5, bestTime: 'morning', audience: ['solo', 'couple', 'family', 'friends', 'group'], intensity: 2, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/bali-rice-terraces-comparison/' },
  { id: 'u_skywalk', name: '烏布天空步道', region: 'ubud', zone: 'ubud', durationHours: 2, bestTime: 'sunrise', audience: ['solo', 'couple', 'friends', 'group'], intensity: 2, allowedTimes: ['sunrise', 'morning'], blogUrl: '/blog/ubud-campuhan-ridge-walk/' },
  { id: 'u_coffee', name: '火山咖啡', region: 'ubud', zone: 'kintamani', durationHours: 1, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/batur-lake-volcano-guide/' },
  { id: 'u_zoo', name: '峇里島野生動物園', region: 'ubud', zone: 'ubud-south', durationHours: 4, bestTime: 'morning', audience: ['family', 'friends', 'group'], intensity: 2, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/bali-safari-night-experience/' },
  { id: 'u_marine', name: '海洋公園', region: 'ubud', zone: 'gianyar-coast', durationHours: 3, bestTime: 'morning', audience: ['solo', 'couple', 'family', 'friends', 'group'], intensity: 1, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/marine-safari-bali-guide/' },
  { id: 'u_varuna', name: 'Varuna 水族劇場', region: 'ubud', zone: 'gianyar-coast', durationHours: 1.5, bestTime: 'evening', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['evening'], blogUrl: '/blog/varuna-devdan-kecak-show-in-bali/' },
  { id: 'u_waterfall', name: '瀑布探秘', region: 'ubud', zone: 'ubud-south', durationHours: 3, bestTime: 'morning', audience: ['solo', 'couple', 'friends', 'group'], intensity: 3, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/ubud-waterfalls-guide/' },
  { id: 'u_fairy', name: '仙女園', region: 'ubud', zone: 'ubud-west', durationHours: 1.5, bestTime: 'morning', audience: ['couple', 'friends', 'group', 'solo'], intensity: 1, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/taman-dedari-ubud-food-scenery/' },
  { id: 'u_junglepool', name: '烏布叢林泳池俱樂部', region: 'ubud', zone: 'ubud-west', durationHours: 3, bestTime: 'afternoon', audience: ['couple', 'friends', 'group'], intensity: 2, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/wanna-jungle-pool-club-ubud/' },
  { id: 'u_jeep', name: '日出火山吉普車', region: 'ubud', zone: 'kintamani', durationHours: 6, bestTime: 'sunrise', audience: ['solo', 'couple', 'friends', 'group'], intensity: 3, isFullDay: true, allowedTimes: ['sunrise'], blogUrl: '/blog/batur-volcano-jeep-sunrise-tour/' },
  { id: 'u_sunsetjeep', name: '日落吉普車', region: 'ubud', zone: 'kintamani', durationHours: 6, bestTime: 'afternoon', audience: ['solo', 'couple', 'friends', 'group'], intensity: 3, isFullDay: true, allowedTimes: ['afternoon'], blogUrl: '/blog/batur-volcano-sunset-jeep-tour/' },
  { id: 'u_singing', name: '頌缽音療', region: 'ubud', zone: 'ubud', durationHours: 1.5, bestTime: 'afternoon', audience: ['solo', 'couple', 'elderly'], intensity: 1, allowedTimes: ['afternoon'], blogUrl: '/blog/ubud-sound-healing/' },
  { id: 'u_swing', name: '叢林鞦韆', region: 'ubud', zone: 'tegallalang', durationHours: 1.5, bestTime: 'morning', audience: ['couple', 'friends', 'group', 'solo'], intensity: 2, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/ubud-jungle-swings-photo-guide/' },
  { id: 'u_mario', name: '叢林瑪利歐賽車', region: 'ubud', zone: 'ubud-west', durationHours: 1.5, bestTime: 'afternoon', audience: ['friends', 'family', 'group'], intensity: 2, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/ubud-jungle-cart-adventure/' },
  { id: 'su_food', name: '想吃烏布美食', region: 'ubud', zone: 'ubud', durationHours: 1.5, bestTime: 'evening', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, blogUrl: '/blog/ubud-food-guide/', klookKeyword: 'ubud food' },
  { id: 'u_spa', name: '烏布SPA', region: 'ubud', zone: 'ubud', durationHours: 2, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['afternoon', 'evening'], blogUrl: '/blog/spa/' },
  { id: 'u_penglipuran', name: 'Penglipuran 傳統村落', region: 'ubud', zone: 'bangli', durationHours: 2, bestTime: 'morning', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 2, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/penglipuran-village-bali-experience/' },
  { id: 'u_farmhouse', name: 'Bali Farm House', region: 'ubud', zone: 'bedugul', durationHours: 2, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/Bali-Farm-House/' },
  { id: 'u_cave_rafting', name: '洞穴漂流河', region: 'ubud', zone: 'ubud-south', durationHours: 3, bestTime: 'morning', audience: ['friends', 'group', 'solo'], intensity: 3, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/nukuwera-river-tubing-adventure/' },
  { id: 'su_bird_park', name: '峇里島鳥園', region: 'ubud', zone: 'ubud-south', durationHours: 3, bestTime: 'morning', audience: ['family', 'friends', 'group'], intensity: 1, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/bali-bird-park-guide/' },
  { id: 'su_reptile_park', name: '峇里島爬蟲公園', region: 'ubud', zone: 'ubud-south', durationHours: 2, bestTime: 'morning', audience: ['family', 'friends', 'group'], intensity: 1, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/Bali-Reptile-Park/' },
  { id: 'rafting', name: '泛舟激流', region: 'ubud', zone: 'ubud-west', durationHours: 4, bestTime: 'morning', audience: ['friends', 'group', 'solo', 'couple'], intensity: 3, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/bali-rafting-ayung-telaga-waja/' },
  { id: 'atv', name: 'ATV叢林越野', region: 'ubud', zone: 'ubud-west', durationHours: 3, bestTime: 'morning', audience: ['friends', 'group', 'solo', 'couple'], intensity: 3, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/bali-atv-adventure-guide/' },

  // ── Kuta ──────────────────────────────────────────────────────────
  { id: 'k_surf', name: '庫塔海灘學衝浪', region: 'kuta', zone: 'kuta', durationHours: 2, bestTime: 'morning', audience: ['solo', 'couple', 'friends', 'group'], intensity: 3, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/2026-bali-water-activities/' },
  { id: 'k_waterbom', name: 'Waterbom 水上樂園', region: 'kuta', zone: 'kuta', durationHours: 5, bestTime: 'morning', audience: ['family', 'friends', 'group', 'couple'], intensity: 2, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/waterbom-bali-water-park-guide/' },
  { id: 'k_beachwalk', name: 'Beachwalk 購物中心', region: 'kuta', zone: 'kuta', durationHours: 2, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['morning', 'afternoon'], blogUrl: 'https://youtu.be/IReL1ztxL7c' },
  { id: 'k_turtle', name: '海龜中心', region: 'kuta', zone: 'kuta', durationHours: 1, bestTime: 'morning', audience: ['family', 'friends', 'group', 'couple'], intensity: 1, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/bali-turtle-watching-guide/' },
  { id: 'k_beerbus', name: '庫塔啤酒巴士', region: 'kuta', zone: 'kuta', durationHours: 2, bestTime: 'evening', audience: ['friends', 'group'], intensity: 2, allowedTimes: ['evening'], blogUrl: '/blog/kuta-beer-on-wheels-bali/' },
  { id: 'k_food', name: '庫塔美食', region: 'kuta', zone: 'kuta', durationHours: 1.5, bestTime: 'evening', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, blogUrl: '/blog/kuta-best-food-guide/' },
  { id: 'k_spa', name: 'SPA按摩', region: 'kuta', zone: 'kuta', durationHours: 2, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['afternoon', 'evening'], blogUrl: '/blog/spa/' },
  { id: 'k_trans', name: 'Trans Studio Bali', region: 'kuta', zone: 'denpasar', durationHours: 6, bestTime: 'morning', audience: ['family', 'friends', 'group'], intensity: 2, allowedTimes: ['morning'], blogUrl: '/blog/trans-studio-bali/' },
  { id: 'k_vr', name: 'Zone Out VR遊樂場', region: 'kuta', zone: 'kuta', durationHours: 1.5, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'group'], intensity: 2, allowedTimes: ['morning', 'afternoon', 'evening'], blogUrl: '/blog/zone-out-bali-vr-adventure/' },
  { id: 'k_azul', name: 'Azul Beach Club下午茶', region: 'kuta', zone: 'kuta', durationHours: 2, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'group'], intensity: 1, allowedTimes: ['afternoon'], blogUrl: '/blog/kuta-guide/#azul-beach-club%E4%B8%8B%E5%8D%88%E8%8C%B6-%E5%9C%B0%E5%9C%96%E5%BA%AB%E5%A1%94%E6%B4%BB%E5%8B%95' },

  // ── Seminyak ──────────────────────────────────────────────────────
  { id: 'se_daytour', name: '水明漾一日遊', region: 'seminyak', zone: 'seminyak', durationHours: 6, bestTime: 'morning', audience: ['solo', 'couple', 'friends', 'group'], intensity: 2, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/seminyak-day-trip-guide/' },
  { id: 'se_surf', name: '水明漾衝浪', region: 'seminyak', zone: 'seminyak', durationHours: 2, bestTime: 'morning', audience: ['solo', 'couple', 'friends', 'group'], intensity: 3, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/bali-surf-beaches-guide/' },
  { id: 'se_food', name: '水明漾美食', region: 'seminyak', zone: 'seminyak', durationHours: 1.5, bestTime: 'evening', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, blogUrl: '/blog/seminyak-restaurants-food-guide/' },
  { id: 'se_club', name: '水明漾五大夜店', region: 'seminyak', zone: 'seminyak', durationHours: 3, bestTime: 'evening', audience: ['friends', 'group', 'couple', 'solo'], intensity: 2, allowedTimes: ['evening'], blogUrl: '/blog/seminyak-nightclubs-guide/' },
  { id: 'se_spa', name: 'SPA按摩', region: 'seminyak', zone: 'seminyak', durationHours: 2, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['afternoon', 'evening'], blogUrl: '/blog/spa/' },
  { id: 'se_sugarsand', name: 'SugarSand泳池餐廳', region: 'seminyak', zone: 'seminyak', durationHours: 2, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'group'], intensity: 1, allowedTimes: ['afternoon'], blogUrl: 'https://affiliate.klook.com/redirect?aid=116349&aff_adid=1304016&k_site=https%3A%2F%2Fwww.klook.com%2Fzh-TW%2Factivity%2F61915-sugarsand-bali%2F%3Fspm%3DActivity.SearchSuggest_LIST%26clickId%3Db65c22b4b4' },
  { id: 'se_shooter', name: 'Shooter Bali', region: 'seminyak', zone: 'seminyak', durationHours: 2, bestTime: 'afternoon', audience: ['family', 'friends', 'group'], intensity: 2, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/seminyak-guide/#shooter-bali%E4%BA%AB%E5%8F%97%E5%85%A8%E5%AE%B6%E7%9A%84%E6%AD%A1%E6%A8%82%E6%99%82%E5%85%89%E5%9C%B0%E5%9C%96%E6%8C%87%E5%8D%97%EF%B8%8F' },
  { id: 'se_mookiland', name: 'Mookiland Park', region: 'seminyak', zone: 'seminyak', durationHours: 3, bestTime: 'morning', audience: ['family', 'friends', 'group'], intensity: 2, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/mookiland-park-bali-family/' },
  { id: 'se_horse', name: '沙灘騎馬', region: 'seminyak', zone: 'seminyak', durationHours: 1, bestTime: 'sunset', audience: ['couple', 'family', 'friends', 'group'], intensity: 2, allowedTimes: ['afternoon', 'sunset'], blogUrl: 'https://affiliate.klook.com/redirect?aid=116349&aff_adid=1304016&k_site=https%3A%2F%2Fwww.klook.com%2Fzh-TW%2Factivity%2F110050-beach-horse-riding-experience-seminyak-beach-bali%2F%3FclickId%3Dc5c582e18b%26spm%3DSearchResult.SearchResult_LIST%26utm_medium%3Daffiliate-alwayson%26utm_source%3Dnetwork%26utm_campaign%3D13694%26utm_term%3D654252%26utm_content%3D' },
  { id: 'se_eatstreet', name: '美食一條街', region: 'seminyak', zone: 'seminyak', durationHours: 1.5, bestTime: 'evening', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, blogUrl: '/blog/seminyak-eat-street-guide/' },
  { id: 'se_sunset', name: '夕陽海景餐廳', region: 'seminyak', zone: 'seminyak', durationHours: 2, bestTime: 'sunset', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['sunset'], blogUrl: '/blog/seminyak-sunset-restaurants-guide/' },

  // ── Canggu ────────────────────────────────────────────────────────
  { id: 'cg_tanah', name: '海神廟（Tanah Lot）', region: 'canggu', zone: 'tanah-lot', durationHours: 2, bestTime: 'morning', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 2, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/bali-tanah-lot-guide/' },
  { id: 'cg_labrisa', name: 'La Brisa 最美餐廳', region: 'canggu', zone: 'canggu', durationHours: 2, bestTime: 'sunset', audience: ['couple', 'friends', 'group', 'solo'], intensity: 1, allowedTimes: ['sunset'], blogUrl: '/blog/canggu-la-brisa-restaurant-guide/' },
  { id: 'cg_horse', name: '沙灘騎馬', region: 'canggu', zone: 'canggu', durationHours: 1, bestTime: 'sunset', audience: ['couple', 'family', 'friends', 'group'], intensity: 2, allowedTimes: ['afternoon', 'sunset'], blogUrl: 'https://www.klook.com/zh-TW/activity/77068-horse-riding-combo-experience-bali-trip-premium/' },
  { id: 'cg_nuanu', name: 'Nuanu Creative City', region: 'canggu', zone: 'tanah-lot', durationHours: 3, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'group'], intensity: 2, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/nuanu-creative-city-luna-guide/' },
  { id: 'cg_surf', name: '長谷衝浪', region: 'canggu', zone: 'canggu', durationHours: 2, bestTime: 'morning', audience: ['solo', 'couple', 'friends', 'group'], intensity: 3, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/bali-surf-beaches-guide/' },
  { id: 'cg_spa', name: 'SPA按摩', region: 'canggu', zone: 'canggu', durationHours: 2, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['afternoon', 'evening'], blogUrl: '/blog/spa/' },
  { id: 'cg_beachclub', name: '海灘俱樂部', region: 'canggu', zone: 'canggu', durationHours: 2, bestTime: 'sunset', audience: ['solo', 'couple', 'friends', 'group'], intensity: 1, allowedTimes: ['afternoon', 'sunset'], blogUrl: '/blog/canggu-guide/#%E6%B2%89%E6%B5%B8%E5%9C%A8%E6%B5%B7%E7%81%98%E4%BF%B1%E6%A8%82%E9%83%A8%E7%9A%84%E6%A8%82%E8%B6%A3%E4%B8%AD%E5%9C%B0%E5%9C%96%E9%95%B7%E8%B0%B7%E5%BF%85%E8%A8%AA%E6%99%AF%E9%BB%9E' },
  { id: 'cg_market', name: '購物/假日市集', region: 'canggu', zone: 'canggu', durationHours: 2, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/canggu-guide/#canggu%E8%B3%BC%E7%89%A9%E5%9C%B0%E5%9C%96%E9%95%B7%E8%B0%B7%E5%BF%85%E8%A8%AA%E6%99%AF%E9%BB%9E' },
  { id: 'cg_atv', name: '沙灘ATV', region: 'canggu', zone: 'tanah-lot', durationHours: 2, bestTime: 'morning', audience: ['friends', 'group', 'family'], intensity: 3, allowedTimes: ['morning', 'afternoon'], blogUrl: 'https://affiliate.klook.com/redirect?aid=116349&aff_adid=1304016&k_site=https%3A%2F%2Fwww.klook.com%2Fzh-TW%2Factivity%2F94062-atv-ride-experience-on-beach-bali-tabanan-bali-indonesia%2F%3FclickId%3D7d8ce84cbf%26spm%3DSearchResult.SearchResult_LIST%26utm_medium%3Daffiliate-alwayson%26utm_source%3Dnetwork%26utm_campaign%3D13694%26utm_term%3D654252%26utm_content%3D' },
  { id: 'cg_wheel', name: 'The Wheel 摩天輪', region: 'canggu', zone: 'canggu', durationHours: 1, bestTime: 'sunset', audience: ['solo', 'couple', 'family', 'friends', 'group'], intensity: 1, allowedTimes: ['afternoon', 'sunset'], blogUrl: '/blog/canggu-guide/#the-wheel-%E6%91%A9%E5%A4%A9%E8%BC%AA%E5%9C%B0%E5%9C%96%E9%95%B7%E8%B0%B7%E5%BF%85%E8%A8%AA%E6%99%AF%E9%BB%9E' },
  { id: 'cg_kids', name: '親子樂園', region: 'canggu', zone: 'canggu', durationHours: 3, bestTime: 'morning', audience: ['family', 'friends', 'group'], intensity: 2, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/canggu-guide/#%E8%A6%AA%E5%AD%90%E6%A8%82%E5%9C%92-%E5%9C%B0%E5%9C%96%E9%95%B7%E8%B0%B7%E5%BF%85%E8%A8%AA%E6%99%AF%E9%BB%9E' },
  { id: 'cg_food', name: '美食/咖啡廳', region: 'canggu', zone: 'canggu', durationHours: 1.5, bestTime: 'evening', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, blogUrl: '/blog/canggu-guide/#%E5%92%96%E5%95%A1%E5%BB%B3%E7%BE%8E%E9%A3%9F%E6%8E%A2%E9%9A%AA%E4%B9%8B%E6%97%85%E5%9C%B0%E5%9C%96%E9%95%B7%E8%B0%B7%E9%A3%B2%E9%A3%9F%E5%92%96%E5%95%A1%E5%BB%B3%E6%8E%A8%E8%96%A6canggu-cafe--restaurants' },
  { id: 'cg_spa2', name: '享受SPA', region: 'canggu', zone: 'canggu', durationHours: 2, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['afternoon', 'evening'], blogUrl: '/blog/canggu-guide/#%E4%BA%AB%E5%8F%97%E6%B0%B4%E7%99%82spa' },
  { id: 'cg_puppyyoga', name: 'Puppy Yoga', region: 'canggu', zone: 'canggu', durationHours: 1.5, bestTime: 'morning', audience: ['solo', 'couple', 'friends', 'group'], intensity: 1, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/Puppy-Yoga-Bali/' },
  { id: 'cg_holywings', name: 'Holywings 健身療癒', region: 'canggu', zone: 'canggu', durationHours: 2, bestTime: 'morning', audience: ['solo', 'couple', 'friends', 'group'], intensity: 2, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/holywings-wellness-club-bali/' },

  // ── Jimbaran ──────────────────────────────────────────────────────
  { id: 'ji_gwk', name: '神鷹文化廣場（GWK）', region: 'jimbaran', zone: 'gwk', durationHours: 2.5, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 2, allowedTimes: ['morning', 'afternoon', 'sunset'], blogUrl: '/blog/gwk-cultural-park-bali/' },
  { id: 'ji_rockbar', name: '預約 Rock Bar', region: 'jimbaran', zone: 'jimbaran', durationHours: 2, bestTime: 'sunset', audience: ['couple', 'friends', 'group', 'solo'], intensity: 1, allowedTimes: ['sunset'], blogUrl: '/blog/bali-rock-bar-reservation-guide/' },
  { id: 'ji_seafood', name: '夕陽海鮮餐廳', region: 'jimbaran', zone: 'jimbaran', durationHours: 2, bestTime: 'sunset', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['sunset'], blogUrl: '/blog/jimbaran-seafood-restaurants-list/' },
  { id: 'ji_shopping', name: '金巴蘭逛街', region: 'jimbaran', zone: 'jimbaran', durationHours: 1.5, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['morning', 'afternoon'], blogUrl: 'https://youtu.be/RodQvCZKwD0' },
  { id: 'ji_annspa', name: '台灣老闆娘五星SPA', region: 'jimbaran', zone: 'jimbaran', durationHours: 2, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['afternoon', 'evening'], blogUrl: '/blog/ann-spa-jimbaran/' },
  { id: 'ji_spa', name: 'SPA按摩', region: 'jimbaran', zone: 'jimbaran', durationHours: 2, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['afternoon', 'evening'], blogUrl: '/blog/spa/' },
  { id: 'ji_samasta', name: '購物用餐天堂', region: 'jimbaran', zone: 'jimbaran', durationHours: 2, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/jimbaran-guide/#%E8%B3%BC%E7%89%A9%E5%92%8C%E7%94%A8%E9%A4%90%E7%9A%84%E5%A4%A9%E5%A0%82samasta-lifestyle-village%E5%9C%B0%E5%9C%96%E9%87%91%E5%B7%B4%E8%98%AD%E5%BF%85%E8%A8%AA%E6%99%AF%E9%BB%9E' },
  { id: 'ji_gokart', name: '玩Go Cart', region: 'jimbaran', zone: 'jimbaran', durationHours: 1.5, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'group'], intensity: 2, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/jimbaran-guide/#%E9%AB%94%E9%A9%97%E5%88%BA%E6%BF%80%E7%9A%84go-kart%E6%AF%94%E8%B3%BD%E5%9C%B0%E5%9C%96%E9%87%91%E5%B7%B4%E8%98%AD%E5%BF%85%E8%A8%AA%E6%99%AF%E9%BB%9E' },
  { id: 'ji_beachclub', name: '海灘俱樂部', region: 'jimbaran', zone: 'jimbaran', durationHours: 2, bestTime: 'sunset', audience: ['solo', 'couple', 'friends', 'group'], intensity: 1, allowedTimes: ['afternoon', 'sunset'], blogUrl: '/blog/jimbaran-guide/#%E5%9C%A8%E6%B5%B7%E7%81%98%E4%BF%B1%E6%A8%82%E9%83%A8%E5%BA%A6%E9%81%8E%E4%B8%80%E5%A4%A9%E5%9C%B0%E5%9C%96%E9%87%91%E5%B7%B4%E8%98%AD%E5%BF%85%E8%A8%AA%E6%99%AF%E9%BB%9E' },
  { id: 'ji_camel', name: '沙灘騎駱駝', region: 'jimbaran', zone: 'jimbaran', durationHours: 1, bestTime: 'sunset', audience: ['couple', 'family', 'friends', 'group'], intensity: 1, allowedTimes: ['afternoon', 'sunset'], blogUrl: '/blog/jimbaran-guide/#%E9%A8%8E%E9%A7%B1%E9%A7%9D%E7%9C%8B%E6%B5%B7%E6%99%AF%E4%BA%AB%E5%8F%97%E6%82%A0%E9%96%92%E6%99%82%E5%85%89%E5%9C%B0%E5%9C%96%E9%87%91%E5%B7%B4%E8%98%AD%E5%BF%85%E8%A8%AA%E6%99%AF%E9%BB%9E' },
  { id: 'ji_hightea', name: '超五星下午茶/用餐', region: 'jimbaran', zone: 'jimbaran', durationHours: 2, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['afternoon'], blogUrl: '/blog/jimbaran-guide/#%E4%BA%94%E6%98%9F%E4%B8%8B%E5%8D%88%E8%8C%B6%E7%94%A8%E9%A4%90' },

  // ── Uluwatu ───────────────────────────────────────────────────────
  { id: 'ul_temple', name: '烏魯瓦圖廟', region: 'uluwatu', zone: 'uluwatu', durationHours: 2, bestTime: 'sunset', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 2, allowedTimes: ['afternoon', 'sunset'], blogUrl: '/blog/uluwatu-temple-travel-guide/' },
  { id: 'ul_kecak', name: '震撼火舞（Kecak）', region: 'uluwatu', zone: 'uluwatu', durationHours: 1.5, bestTime: 'sunset', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['sunset'], blogUrl: '/blog/kecak-fire-dance-bali/' },
  { id: 'ul_oneeighty', name: 'Oneeighty 懸崖泳池', region: 'uluwatu', zone: 'uluwatu', durationHours: 3, bestTime: 'afternoon', audience: ['couple', 'friends', 'group', 'solo'], intensity: 2, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/oneeighty-dayclub-uluwatu-pool/' },
  { id: 'ul_highway', name: '藍色/斷崖公路', region: 'uluwatu', zone: 'uluwatu', durationHours: 1.5, bestTime: 'afternoon', audience: ['solo', 'couple', 'friends', 'group'], intensity: 2, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/batu-barak-cliff-road/' },
  { id: 'ul_beach', name: '秘境沙灘探索', region: 'uluwatu', zone: 'uluwatu', durationHours: 3, bestTime: 'afternoon', audience: ['solo', 'couple', 'friends', 'group'], intensity: 3, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/bali-hidden-beaches-guide/' },
  { id: 'ul_paraglide', name: '玩滑翔翼', region: 'uluwatu', zone: 'uluwatu', durationHours: 1, bestTime: 'afternoon', audience: ['friends', 'group', 'solo', 'couple'], intensity: 3, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/uluwatu-paragliding-ocean-view/' },
  { id: 'ul_vw', name: 'VW敞篷車觀光', region: 'uluwatu', zone: 'uluwatu', durationHours: 2, bestTime: 'afternoon', audience: ['couple', 'friends', 'group', 'family'], intensity: 1, allowedTimes: ['morning', 'afternoon'], blogUrl: 'https://www.klook.com/zh-TW/activity/74691-vw-safari-tour-uluwatu-bali/' },
  { id: 'ul_surf', name: '衝浪課程', region: 'uluwatu', zone: 'uluwatu', durationHours: 2, bestTime: 'morning', audience: ['solo', 'friends', 'group'], intensity: 3, allowedTimes: ['morning', 'afternoon'], blogUrl: 'https://www.klook.com/zh-TW/activity/105831-surfing-lesson-cakrawala-asia-uluwatu-bali/' },
  { id: 'ul_spa', name: 'SPA按摩', region: 'uluwatu', zone: 'uluwatu', durationHours: 2, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['afternoon', 'evening'], blogUrl: '/blog/spa/' },
  { id: 'ul_beachclub', name: '海灘俱樂部', region: 'uluwatu', zone: 'uluwatu', durationHours: 2, bestTime: 'sunset', audience: ['solo', 'couple', 'friends', 'group'], intensity: 1, allowedTimes: ['afternoon', 'sunset'], blogUrl: '/blog/uluwatu-guide/#%E6%B5%B7%E7%81%98%E4%BF%B1%E6%A8%82%E9%83%A8-%E4%BD%8D%E7%BD%AE%E5%9C%B0%E5%9C%96' },
  { id: 'ul_food', name: '美食推薦', region: 'uluwatu', zone: 'uluwatu', durationHours: 1.5, bestTime: 'evening', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, blogUrl: '/blog/uluwatu-guide/#20%E5%80%8B%E7%83%8F%E9%AD%AF%E7%93%A6%E5%9C%96%E7%BE%8E%E9%A3%9F%E6%8E%A8%E8%96%A6-%E4%BD%8D%E7%BD%AE%E5%9C%B0%E5%9C%96%E5%8F%8A%E8%A9%B3%E7%B4%B0%E4%BB%8B%E7%B4%B9' },
  { id: 'ul_kidsrest', name: '親子餐廳', region: 'uluwatu', zone: 'uluwatu', durationHours: 1.5, bestTime: 'evening', audience: ['family', 'friends', 'group'], intensity: 1, allowedTimes: ['afternoon', 'evening'], blogUrl: '/blog/uluwatu-guide/#%E7%83%8F%E9%AD%AF%E7%93%A6%E5%9C%96%E8%A6%AA%E5%AD%90%E9%A4%90%E5%BB%B3-%E4%BD%8D%E7%BD%AE%E5%9C%B0%E5%9C%96%E5%8F%8A%E8%A9%B3%E7%B4%B0%E4%BB%8B%E7%B4%B9' },
  { id: 'ul_puppyyoga', name: 'Puppy Yoga', region: 'uluwatu', zone: 'uluwatu', durationHours: 1.5, bestTime: 'morning', audience: ['solo', 'couple', 'friends', 'group'], intensity: 1, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/Puppy-Yoga-Bali/' },

  // ── Nusa Dua ──────────────────────────────────────────────────────
  { id: 'nd_buffet', name: '五星餐廳吃到飽', region: 'nusa-dua', zone: 'nusa-dua', durationHours: 2, bestTime: 'evening', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['evening'], blogUrl: '/blog/nusa-dua-guide/' },
  { id: 'nd_lobster', name: '龍蝦先生海鮮大餐', region: 'nusa-dua', zone: 'nusa-dua', durationHours: 2, bestTime: 'evening', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['evening'], blogUrl: '/blog/mr-lobster-seafood-restaurant-bali/' },
  { id: 'nd_bali_collection', name: 'Bali Collection 購物', region: 'nusa-dua', zone: 'nusa-dua', durationHours: 2, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['morning', 'afternoon'], blogUrl: 'https://youtu.be/3AqPucmnSLE' },
  { id: 'nd_watersport', name: '水上活動大本營', region: 'nusa-dua', zone: 'benoa', durationHours: 4, bestTime: 'morning', audience: ['family', 'friends', 'group', 'couple'], intensity: 3, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/tanjung-benoa-water-activities/' },
  { id: 'nd_devdan', name: 'Devdan Show 天譚秀', region: 'nusa-dua', zone: 'nusa-dua', durationHours: 2, bestTime: 'evening', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['evening'], blogUrl: '/blog/devdan-show-nusa-dua/' },
  { id: 'nd_turtle_island', name: '海龜島+玻璃船', region: 'nusa-dua', zone: 'benoa', durationHours: 3, bestTime: 'morning', audience: ['family', 'friends', 'group', 'couple'], intensity: 2, allowedTimes: ['morning', 'afternoon'], blogUrl: 'https://www.klook.com/zh-TW/activity/59606-turtle-island-glass-bottom-boat-mangrove-cruise-bali/' },
  { id: 'nd_spa', name: 'SPA按摩', region: 'nusa-dua', zone: 'nusa-dua', durationHours: 2, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['afternoon', 'evening'], blogUrl: '/blog/spa/' },
  { id: 'nd_snorkel', name: '（兒童）浮潛', region: 'nusa-dua', zone: 'nusa-dua', durationHours: 2, bestTime: 'morning', audience: ['family', 'friends', 'group'], intensity: 2, allowedTimes: ['morning', 'afternoon'], blogUrl: 'https://www.klook.com/zh-TW/activity/53090-snorkeling-nusa-dua-bali/' },

  // ── Sanur ─────────────────────────────────────────────────────────
  { id: 'sa_icon', name: 'Icon Bali 購物中心', region: 'sanur', zone: 'sanur', durationHours: 2, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/icon-bali-shopping-mall-sanur/' },
  { id: 'sa_cycling', name: '海灘日出自行車', region: 'sanur', zone: 'sanur', durationHours: 3, bestTime: 'sunrise', audience: ['solo', 'couple', 'family', 'friends', 'group'], intensity: 2, allowedTimes: ['sunrise'], blogUrl: 'https://www.klook.com/zh-TW/activity/72445-bali-sanur-beach-sunrise-half-day-trip/' },
  { id: 'sa_turtle', name: '海龜中心', region: 'sanur', zone: 'sanur', durationHours: 1, bestTime: 'morning', audience: ['family', 'friends', 'group', 'couple'], intensity: 1, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/bali-turtle-watching-guide/' },
  { id: 'sa_fishing', name: '出海釣魚', region: 'sanur', zone: 'sanur', durationHours: 4, bestTime: 'morning', audience: ['friends', 'group', 'family'], intensity: 2, allowedTimes: ['sunrise', 'morning'], blogUrl: 'https://www.klook.com/zh-TW/activity/57653-bali-fishing-trip/' },
  { id: 'sa_aerox', name: 'AeroXSpace 室內遊樂場', region: 'sanur', zone: 'sanur', durationHours: 3, bestTime: 'afternoon', audience: ['family', 'friends', 'group'], intensity: 2, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/aeroxspace-sanur-indoor-playground/' },
  { id: 'sa_climbing', name: "Clip'n'Climb 攀岩", region: 'sanur', zone: 'sanur', durationHours: 2, bestTime: 'afternoon', audience: ['family', 'friends', 'group'], intensity: 2, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/clip-n-climb-sanur-bali/' },
  { id: 'sa_spa', name: 'SPA按摩', region: 'sanur', zone: 'sanur', durationHours: 2, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['afternoon', 'evening'], blogUrl: '/blog/spa/' },
  { id: 'sa_snorkel', name: '離岸浮潛', region: 'sanur', zone: 'sanur', durationHours: 3, bestTime: 'morning', audience: ['friends', 'group', 'couple', 'solo'], intensity: 2, allowedTimes: ['morning', 'afternoon'], blogUrl: 'https://www.klook.com/zh-TW/activity/134495-snorkeling-experience-in-sanur-coastal/' },
  { id: 'sa_marine', name: 'Bali Exotic Marine Park', region: 'sanur', zone: 'benoa', durationHours: 2, bestTime: 'morning', audience: ['family', 'friends', 'group'], intensity: 1, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/Bali-Exotic-Marine-Park/' },
  { id: 'sa_biggarden', name: 'Big Garden Corner', region: 'sanur', zone: 'sanur', durationHours: 1, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/sanur-guide/#big-garden-corner-bali%E5%9C%B0%E5%9C%96' },
  { id: 'sa_food', name: '沙努爾美食', region: 'sanur', zone: 'sanur', durationHours: 2, bestTime: 'evening', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['afternoon', 'evening'], blogUrl: '/blog/sanur-guide/#%E6%B2%99%E5%8A%AA%E7%88%BE%E7%9A%84%E7%BE%8E%E9%A3%9F' },
  { id: 'sa_spa2', name: '沙努爾SPA', region: 'sanur', zone: 'sanur', durationHours: 2, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['afternoon', 'evening'], blogUrl: '/blog/sanur-guide/#sanur-%E4%BA%AB%E5%8F%97-spa' },
  { id: 'sa_sira', name: 'Sira Village Outlet', region: 'sanur', zone: 'sanur', durationHours: 2.5, bestTime: 'afternoon', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1, allowedTimes: ['morning', 'afternoon', 'sunset'], blogUrl: '/blog/sira-village-grand-outlet-bali/' },

  // ── Nusa Penida（整天跳島） ────────────────────────────────────────
  { id: 'np_snorkel', name: '佩尼達浮潛一日遊', region: 'nusa-penida', durationHours: 9, bestTime: 'morning', audience: ['solo', 'couple', 'friends', 'group'], intensity: 3, isFullDay: true, blogUrl: '/blog/nusa-penida-snorkeling-guide/', notes: '建議參加離島一日團（含飯店接送、來回快艇、島上包車），不用自己買船票、找島上司機；浮潛裝備通常也包含' },
  { id: 'np_tour', name: '佩尼達景點一日遊', region: 'nusa-penida', durationHours: 9, bestTime: 'morning', audience: ['solo', 'couple', 'family', 'friends', 'group'], intensity: 3, isFullDay: true, blogUrl: '/blog/nusa-penida-guide/', notes: '建議參加離島一日團（含飯店接送、來回快艇、島上包車），不用自己買船票、找島上司機；惡魔的眼淚、Kelingking 一天跑得完' },

  // ── Nusa Lembongan（整天跳島） ────────────────────────────────────
  { id: 'nl_tour', name: '藍夢島一日遊', region: 'lembongan', durationHours: 9, bestTime: 'morning', audience: ['solo', 'couple', 'family', 'friends', 'group'], intensity: 2, isFullDay: true, blogUrl: '/blog/nusa-lembongan-ceningan-guide/', notes: '建議參加離島一日團（含飯店接送、來回快艇、島上包車），不用自己買船票、找島上司機，常見行程含浮潛、黃橋、惡魔的眼淚' },

  // ── East Bali（多為一日遊，車程遠） ───────────────────────────────
  { id: 'eb_lempuyang', name: '天空之門 Lempuyang', region: 'east-bali', zone: 'karangasem', durationHours: 2, bestTime: 'morning', audience: ['solo', 'couple', 'family', 'friends', 'group'], intensity: 3, allowedTimes: ['sunrise', 'morning'], blogUrl: '/blog/lempuyang-temple-gate-of-heaven/', notes: '需早起，排隊久' },
  { id: 'eb_tirta', name: '恆河聖泉 Tirta Gangga', region: 'east-bali', zone: 'karangasem', durationHours: 2, bestTime: 'morning', audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 2, allowedTimes: ['morning', 'afternoon'], blogUrl: '/blog/bali-tirta-gangga-empul/' },
  { id: 'volcano', name: '火山健行', region: 'east-bali', zone: 'kintamani', durationHours: 7, bestTime: 'sunrise', audience: ['solo', 'couple', 'friends', 'group'], intensity: 3, isFullDay: true, allowedTimes: ['sunrise'], blogUrl: '/blog/batur-lake-volcano-guide/', notes: '巴杜爾火山日出登山，凌晨出發' },

  // ── Komodo（多日專程） ────────────────────────────────────────────
  { id: 'ko_tour', name: '科摩多島跳島行程', region: 'komodo', durationHours: 9, bestTime: 'morning', audience: ['solo', 'couple', 'friends', 'group'], intensity: 3, isFullDay: true, blogUrl: '/blog/komodo-island-labuan-bajo-travel/', notes: '需飛 Labuan Bajo，建議專程 3 天以上' },
];

/** 依 id 快速查表 */
export const spotById: Record<string, Spot> = Object.fromEntries(
  tripPlannerSpots.map((s) => [s.id, s]),
);

/** 取得某區所有景點 */
export function spotsByRegion(region: RegionId): Spot[] {
  return tripPlannerSpots.filter((s) => s.region === region);
}
