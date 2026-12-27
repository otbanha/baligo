/**
 * Trip Planner V3 — 行程邏輯（純資料/演算法，不含 UI）
 *
 * 流程（2026-12-05 站長重新確認）：
 *   1. 旅行資料：同行者、天數、航班抵達/起飛時段、興趣、預算
 *   2. 選擇住宿區域：使用者自己挑「住哪幾區、各住幾晚」。
 *      不會選的人按「幫我建議」才由 AI 介入；AI 失敗或沒設定 key 時用 suggestStays() 規則版。
 *      checkStays() 即時提醒：換太多次飯店、只住一晚、區間車程太長、深夜抵達還要開很遠…
 *   3. 產生逐日行程 buildItinerary()：每一段都算真實車程（飯店出發、景點之間、回飯店），
 *      早上/傍晚尖峰用尖峰車程，排不下就不排。
 *   4. 編輯：每天的「新增景點」只列 nearbySpots()——離當天行程 60 分鐘車程內的景點。
 *
 * 住宿推薦一律連到站內住宿攻略（accommodationArticle），不連 Agoda。
 */

import type { Audience, RegionId, SlotTime, Spot } from './tripPlannerSpots';
import { tripPlannerSpots, spotById } from './tripPlannerSpots';
import { AREA_PILLARS } from './accommodationPillars';
import { ZONES, REGION_HOME_ZONE, driveTime, driveTimeTo, formatDrive, formatMinutes, type ZoneId } from './baliZones';
import { applySpotGeo, setManualDrive, setAdminCoords, hasCoords, baseZoneOf } from './spotGeo';
import { itemTitle, setNameResolvers, type ItemKey, type ItemArgs } from './tripPlannerV3Text';
import { L, getLang, isZh, lazyFields, lazyRecord } from '../i18n/tp3';
export type { ItemKey, ItemArgs } from './tripPlannerV3Text';

// ── 型別 ────────────────────────────────────────────────────────────

export type FlightTime = 'am' | 'pm' | 'eve';

export type InterestId =
  | 'beach' | 'surf' | 'culture' | 'spa' | 'food' | 'shop' | 'yoga' | 'night'
  | 'kids' | 'snorkel' | 'nature' | 'photo' | 'rafting' | 'atv' | 'beachclub' | 'volcano';

export interface TripInput {
  companion: Audience;
  /** 總天數（含抵達日與回程日），例如 5 天 4 夜 = 5 */
  days: number;
  /** 去程航班抵達峇里島的時段 */
  arrival: FlightTime;
  /** 回程航班起飛的時段 */
  departure: FlightTime;
  interests: InterestId[];
  /** 出發日期 YYYY-MM-DD（選填，用來標日期與星期） */
  startDate?: string;
  /** 使用者在步驟 2 指定一定要去的景點 id（選填） */
  mustSpotIds?: string[];
}

/** 步驟 2 的結果：住哪一區、住幾晚（依入住順序） */
export interface Stay {
  region: RegionId;
  nights: number;
}

export interface TimelineItem {
  kind: 'flight' | 'drive' | 'boat' | 'spot' | 'meal' | 'hotel';
  /** 最早幾點開始（Plan B 的晚餐不能被往前拉到下午） */
  minStart?: number;
  /** 從午夜起算的分鐘數 */
  start: number;
  end: number;
  /** 畫面上的文字（由 key＋args 產生）；判斷邏輯不要看它，看 key 或 spotId */
  title: string;
  /** 非景點項目的種類代碼（午餐、入住、前往機場…），見 tripPlannerV3Text.ts */
  key?: ItemKey;
  args?: ItemArgs;
  /** 備註的種類（排程邏輯會用到的那幾種） */
  noteKey?: 'showDinner' | 'nearHotel' | 'checkinEarly';
  spotId?: string;
  zone?: ZoneId;
  blogUrl?: string;
  /** kind = drive：這段是否落在尖峰 */
  peak?: boolean;
  note?: string;
  /** 前面要提早到港口報到（佩尼達島、藍夢島船班） */
  portEarly?: boolean;
}

export interface AccommodationLink {
  title: string;
  url: string;
}

export interface PlannedDay {
  dayNumber: number;
  /** 2027-01-18（一），有填出發日期才有 */
  dateLabel?: string;
  type: 'arrival' | 'move' | 'normal' | 'island' | 'departure';
  title: string;
  /** 當晚住宿區（回程日為 undefined） */
  hotelRegion?: RegionId;
  /** 換區日：前一晚住哪 */
  fromRegion?: RegionId;
  /** 當天主要活動小區（用來找「附近景點」） */
  focusZone: ZoneId;
  items: TimelineItem[];
  totalDriveMinutes: number;
  /** 當晚住新的區域時，連到該區的站內住宿攻略 */
  accommodation?: AccommodationLink;
  notes: string[];
}

export interface StayWarning {
  level: 'error' | 'warn' | 'info';
  message: string;
  /** 附在訊息後的攻略連結 */
  url?: string;
  /** 住幾區、換幾次飯店這類建議：只在使用者按「幫我建議」後顯示，自己選時不顯示（站長 2026-12-20） */
  advice?: boolean;
  /** 排程邏輯要認的提醒種類（不要比對 message 文字） */
  code?: 'lateAirport';
}

// ── 區域資料（步驟 2 選區卡片用） ───────────────────────────────────

export interface RegionInfo {
  id: RegionId;
  label: string;
  blurb: string;
  goodFor: string;
  /** 可以當住宿區嗎（科摩多需要另外搭飛機，不當一般住宿選項） */
  stayable: boolean;
}

export const REGION_INFO: Record<RegionId, RegionInfo> = {
  kuta:          { id: 'kuta', label: '庫塔', blurb: '離機場最近，購物中心、海灘、平價住宿集中', goodFor: '第一晚/最後一晚、預算型、親子水上樂園', stayable: true },
  seminyak:      { id: 'seminyak', label: '水明漾', blurb: '時髦餐廳、海灘俱樂部、夕陽與購物', goodFor: '情侶、朋友、愛吃愛逛', stayable: true },
  canggu:        { id: 'canggu', label: '長谷', blurb: '衝浪、咖啡廳、數位遊牧氛圍，近海神廟', goodFor: '年輕族群、衝浪、瑜伽', stayable: true },
  jimbaran:      { id: 'jimbaran', label: '金巴蘭', blurb: '海灘夕陽海鮮、五星海景飯店，離機場近', goodFor: '情侶、家庭、最後一晚', stayable: true },
  uluwatu:       { id: 'uluwatu', label: '烏魯瓦圖', blurb: '懸崖海景、秘境沙灘、火舞', goodFor: '蜜月、衝浪、海景 Villa', stayable: true },
  'nusa-dua':    { id: 'nusa-dua', label: '努沙杜瓦', blurb: '五星渡假村集中、海灘平緩、安靜安全', goodFor: '親子、長輩、渡假放空', stayable: true },
  sanur:         { id: 'sanur', label: '沙努爾', blurb: '悠閒海濱、跳島快艇碼頭所在地', goodFor: '長輩、親子、要去佩尼達/藍夢島', stayable: true },
  ubud:          { id: 'ubud', label: '烏布', blurb: '梯田、寺廟、叢林 Villa、SPA 與藝術', goodFor: '第一次來必住、文化、自然', stayable: true },
  'east-bali':   { id: 'east-bali', label: '東部', blurb: '天空之門、恆河聖泉、潛水，離哪裡都遠', goodFor: '7 天以上、第二次來', stayable: true },
  'nusa-penida': { id: 'nusa-penida', label: '佩尼達島', blurb: '惡魔的眼淚、精靈海灘，需搭快艇', goodFor: '住一晚才玩得從容', stayable: true },
  lembongan:     { id: 'lembongan', label: '藍夢島/金銀島', blurb: '浮潛、黃橋、悠閒小島，需搭快艇', goodFor: '浮潛、想遠離人潮', stayable: true },
  komodo:        { id: 'komodo', label: '科摩多島', blurb: '需另外搭機到 Labuan Bajo', goodFor: '另外安排 3 天以上', stayable: false },
};
/** 區域的繁中名稱（比對文章用；畫面顯示用 REGION_INFO[r].label，會依語言翻譯） */
const REGION_LABEL_ZH = Object.fromEntries(Object.values(REGION_INFO).map((r) => [r.id, r.label])) as Record<RegionId, string>;
for (const r of Object.values(REGION_INFO)) lazyFields(r, ['label', 'blurb', 'goodFor']);

/** 非景點項目：代碼＋參數＋文字（判斷看 key，畫面看 title） */
const T = (key: ItemKey, args?: ItemArgs) => ({ key, ...(args ? { args } : {}), title: itemTitle(key, args) });
type Lbl = ReturnType<typeof T>;
export const isLunch = (i: TimelineItem) => i.kind === 'meal' && i.key === 'lunch';
export const isDinner = (i: TimelineItem) => i.kind === 'meal' && i.key === 'dinner';
const isCheckin = (i: TimelineItem) => i.kind === 'hotel' && i.key === 'checkin';
/** 同一個項目：景點看 id，其他看種類＋代碼 */
const sameItem = (a: TimelineItem, b: TimelineItem) => (a.spotId ? b.spotId === a.spotId : b.kind === a.kind && b.key === a.key && b.title === a.title);
/** 景點名稱、備註的翻譯（英文、印尼文頁面註冊；繁中不用）。排程邏輯一律用 spotById 的繁中名稱 */
let spotText: Record<string, { name?: string; notes?: string }> = {};
export function registerSpotText(m: Record<string, { name?: string; notes?: string }>): void { spotText = m; }
/** 後台填的英文名稱、備註（英文、印尼文頁面共用，優先於程式內建翻譯；站長 2026-12-24） */
let adminEnText: Record<string, { name?: string; notes?: string }> = {};
const adminEn = (id: string): { name?: string; notes?: string } | undefined => {
  const l = getLang();
  return l === 'en' || l === 'id' ? adminEnText[id] : undefined;
};
/** 本站文章在目前語言的標題（slug → 標題；繁中不用） */
let articleTitles: Record<string, string> = {};
export function registerArticleTitles(m: Record<string, string>): void { articleTitles = m; }
/** 文章標題：有翻譯就用翻譯，沒有就用繁中（經過 L） */
export const articleTitle = (url: string, zh: string): string => {
  const slug = url.match(/\/blog\/([^/#?]+)/)?.[1];
  return (slug && articleTitles[decodeURIComponent(slug)]) || L(zh);
};
/** 景點顯示名稱 */
export const spotLabel = (id: string | undefined, fallback = ''): string => (id ? adminEn(id)?.name ?? spotText[id]?.name ?? spotById[id]?.name : undefined) ?? fallback;
/** 行程項目顯示名稱：景點用翻譯，其他就是 title */
export const itemLabel = (it: TimelineItem): string => (it.spotId && (adminEn(it.spotId)?.name || spotText[it.spotId]?.name)) || it.title;
/** 景點的後台備註（依語言；英文、印尼文沒翻譯就不顯示，不顯示中文） */
export const spotNotes = (id: string | undefined): string | undefined => (!id ? undefined : getLang() === 'zh-tw' ? spotById[id]?.notes : adminEn(id)?.notes ?? spotText[id]?.notes ?? (isZh(getLang()) ? spotById[id]?.notes : undefined));
/** 行程項目的備註：是後台填的那段就換成翻譯 */
export const itemNote = (it: TimelineItem): string | undefined => (it.note && it.spotId && spotById[it.spotId]?.notes === it.note ? spotNotes(it.spotId) : it.note);
/** 小區名稱（依語言） */
export const zoneLabel = (z: ZoneId | string): string => L(ZONES[z as ZoneId]?.label ?? String(z));
setNameResolvers({
  region: (id) => REGION_INFO[id as RegionId]?.label ?? id,
  zone: (id) => zoneLabel(id),
  spot: (id) => spotLabel(id) || undefined,
});

const OFFSHORE: Set<RegionId> = new Set(['nusa-penida', 'lembongan', 'komodo']);

/** 跳島區由哪個碼頭出發、快艇時間 */
/**
 * 硬規則（站長 2026-12-10）：去佩尼達島一律提早 1 小時抵達港口報到。
 * 適用：沙努爾碼頭出發的船、佩尼達一日遊（09:00 開船 → 08:00 前到碼頭）、從佩尼達回程的船。
 */
export const PORT_EARLY_MIN = 60;
const portEarly = (r?: RegionId) => r === 'nusa-penida' || r === 'lembongan';
const PORT_NOTE = '佩尼達島、藍夢島船班：須提早 1 小時到港口報到';

const BOAT: Partial<Record<RegionId, { minutes: number; label: string }>> = {
  'nusa-penida': { minutes: 45, label: '沙努爾碼頭 → 佩尼達島快艇' },
  lembongan: { minutes: 35, label: '沙努爾碼頭 → 藍夢島快艇' },
};

// ── 住宿推薦：站內文章 ──────────────────────────────────────────────

const EXTRA_ACCOMMODATION: Partial<Record<RegionId, AccommodationLink>> = {
  'nusa-penida': { title: '佩尼達島住宿推薦：14 間從奢華到平價的好評住宿', url: '/blog/nusa-penida-hotels-guide/' },
  lembongan: { title: '藍夢島＋金銀島攻略（含住宿區域建議）', url: '/blog/nusa-lembongan-ceningan-guide/' },
  'east-bali': { title: '東峇里島一日遊與住宿區域攻略', url: '/blog/bali-east-tour-guide/' },
};

/** 某住宿區的站內住宿攻略（只連本站文章，不連 Agoda） */
export function accommodationArticle(region: RegionId): AccommodationLink {
  const pillar = AREA_PILLARS.find((p) => p.match.test(region) || p.match.test(REGION_LABEL_ZH[region]));
  const link = pillar ? { title: `${pillar.keyword}｜${pillar.blurb}`, url: `/blog/${pillar.slug}/` } : EXTRA_ACCOMMODATION[region] ?? { title: '峇里島住宿區域怎麼選', url: '/blog/bali-accommodation-area-guide/' };
  return { ...link, title: articleTitle(link.url, link.title) };
}

// ── 興趣 → 景點 ─────────────────────────────────────────────────────

export const INTEREST_LABEL: Record<InterestId, string> = lazyRecord({
  beach: '海灘放鬆', surf: '衝浪', culture: '文化寺廟', spa: 'SPA 按摩', food: '美食探索', shop: '購物',
  yoga: '瑜伽靈修', night: '夜生活', kids: '親子活動', snorkel: '浮潛潛水', nature: '自然健行',
  photo: '網美打卡', rafting: '泛舟', atv: 'ATV 越野', beachclub: '海灘俱樂部', volcano: '火山健行',
});

export const INTEREST_SPOTS: Record<InterestId, string[]> = {
  beach: ['k_azul', 'se_sunset', 'cg_beachclub', 'ji_beachclub', 'ul_beach', 'ul_beachclub', 'se_horse', 'cg_horse', 'ji_camel', 'sa_cycling', 'ji_seafood'],
  surf: ['k_surf', 'x_mxkjkur2', 'cg_surf', 'ul_surf'],
  culture: ['u_palace', 'u_tirta', 'u_penglipuran', 'cg_tanah', 'ul_temple', 'ul_kecak', 'ji_gwk', 'eb_lempuyang', 'eb_tirta', 'u_market', 'nd_devdan', 'u_varuna'],
  spa: ['u_spa', 'k_spa', 'se_spa', 'cg_spa', 'cg_spa2', 'ji_annspa', 'ji_spa', 'ul_spa', 'nd_spa', 'sa_spa', 'sa_spa2', 'u_singing'],
  food: ['su_food', 'k_food', 'se_food', 'se_eatstreet', 'cg_food', 'ul_food', 'ji_seafood', 'nd_buffet', 'nd_lobster', 'sa_food', 'ji_hightea', 'cg_labrisa', 'u_fairy'],
  shop: ['k_beachwalk', 'ji_shopping', 'ji_samasta', 'nd_bali_collection', 'sa_icon', 'sa_sira', 'cg_market', 'u_market'],
  yoga: ['cg_puppyyoga', 'ul_puppyyoga', 'cg_holywings', 'u_singing'],
  night: ['se_club', 'k_beerbus', 'ji_rockbar', 'cg_beachclub'],
  kids: ['u_zoo', 'u_marine', 'k_waterbom', 'k_turtle', 'k_trans', 'k_vr', 'se_mookiland', 'se_shooter', 'cg_kids', 'sa_aerox', 'sa_climbing', 'sa_marine', 'sa_turtle', 'su_bird_park', 'su_reptile_park', 'u_mario', 'nd_snorkel'],
  snorkel: ['nd_snorkel', 'sa_snorkel', 'np_snorkel', 'nl_tour'],
  nature: ['u_terraces', 'u_waterfall', 'u_skywalk', 'u_monkey', 'ul_highway', 'eb_tirta', 'u_coffee'],
  photo: ['u_swing', 'u_terraces', 'eb_lempuyang', 'u_fairy', 'cg_labrisa', 'ul_highway', 'cg_wheel', 'u_junglepool', 'ul_oneeighty', 'x_mxub7j1n'],
  rafting: ['rafting', 'u_cave_rafting'],
  atv: ['atv', 'x_mxu9d602'],
  beachclub: ['cg_beachclub', 'ji_beachclub', 'ul_beachclub', 'ul_oneeighty', 'k_azul', 'x_mxr8ztni'],
  volcano: ['u_jeep', 'volcano', 'u_sunsetjeep', 'u_coffee'],
};

/** 「招牌」景點：沒有特別興趣時也值得排 */
const SIGNATURE = new Set(['u_terraces', 'u_tirta', 'u_monkey', 'u_palace', 'cg_tanah', 'ul_temple', 'ul_kecak', 'ji_seafood', 'se_sunset', 'u_swing', 'ji_gwk']);

// ── 伴手禮採買：回程日一律排入（站長 2026-12-05） ────────────────────

export const SOUVENIR_ID = 'souvenir';
const SOUVENIR_MINUTES = 60;
export const SOUVENIR_URL = '/blog/bali-souvenirs-gift-guide/';
spotById[SOUVENIR_ID] = {
  id: SOUVENIR_ID, name: '伴手禮採買', region: 'kuta', durationHours: SOUVENIR_MINUTES / 60, bestTime: 'any',
  audience: ['solo', 'couple', 'family', 'friends', 'elderly', 'group'], intensity: 1,
  allowedTimes: ['morning', 'afternoon', 'sunset', 'evening'], blogUrl: SOUVENIR_URL,
};
/** 最後一天的伴手禮在庫塔（Beachwalk 一帶、Krisna、超市），買完直接去機場 */
export const SOUVENIR_ZONE: ZoneId = 'kuta';
export const isSouvenir = (i: TimelineItem) => i.spotId === SOUVENIR_ID;
/** 伴手禮項目：在飯店附近買，不另外算車程 */
export function souvenirItem(zone: ZoneId, start: number): TimelineItem {
  const s = spotById[SOUVENIR_ID];
  return {
    kind: 'spot', start, end: start + souvenirMinutes(), title: s.name, spotId: SOUVENIR_ID, zone, blogUrl: s.blogUrl || SOUVENIR_URL,
    note: s.notes || (zone === SOUVENIR_ZONE ? L('庫塔：Krisna 伴手禮店、Beachwalk、超市') : L('超市、Krisna 伴手禮店或飯店附近商店')),
  };
}
const souvenirMinutes = () => Math.round((spotById[SOUVENIR_ID].durationHours || SOUVENIR_MINUTES / 60) * 60);
/**
 * 後台新增、名稱含「伴手禮」的景點（例如「庫塔購買伴手禮」）：當成最後一天的伴手禮站，
 * 一律排在回程日去機場前（站長 2026-12-12），不會被排到別天、也不列在附近景點。
 */
const isSouvenirName = (name: string) => name.includes('伴手禮');

/** 本身就是一餐的景點（排了就不再另外排晚餐） */
const MEAL_SPOTS = new Set(['cg_labrisa', 'se_sunset', 'ji_hightea', 'x_mxr8ztni']);
const isMeal = (s: Spot) => (s.meal ?? (MEAL_SPOTS.has(s.id) || /food|eatstreet|buffet|lobster|seafood|kidsrest/.test(s.id))) || /用餐|餐廳/.test(s.name);
/** 給後台頁面：這個景點目前算不算「用餐」 */
export const isMealSpot = isMeal;
const isSpa = (s: Spot) => /spa/.test(s.id);
/** 多個大區都有的同類 SPA，只當補位，不要每天都排 */
const GENERIC_SPA = new Set(['k_spa', 'se_spa', 'cg_spa', 'ji_spa', 'ul_spa', 'nd_spa', 'sa_spa']);

/**
 * 站長指定優先排入推薦行程的店家（站長 2026-12-06）：
 * 龍蝦先生海鮮大餐（努沙杜瓦晚餐）、台灣老闆娘五星 SPA（Ann Spa，金巴蘭）。
 * 分數高於一般興趣、低於使用者自己勾的必去景點；附近有排到那一帶就會優先放進去。
 */
const FEATURED = new Set(['nd_lobster', 'ji_annspa']);
/** 自動排行程時要盡量排進去的（站長 2026-12-22：兩家都要九成以上的行程有）：排完還沒有，就找一天補進去 */
const ALWAYS_TRY = ['ji_annspa', 'nd_lobster'];
/** 算「同一帶」的車程上限：Ann Spa 配金巴蘭、龍蝦先生配努沙杜瓦 */
const AREA_MIN = 20;
/** 住的地方離那家店多遠以內，才專門排一天去那一帶 */
const ANCHOR_REACH = 60;
/** 權重調低：可以手動加，自動排很少排到 */
const LOW_PRIORITY = /炸彈紀念碑/;
/** 完全不自動排：勾成必去或自己從「新增附近景點」加才會有（炸彈紀念碑，站長 2026-12-21） */
const NO_AUTO = /炸彈紀念碑/;
/** 後台可以勾「⭐ 優先推薦」（站長 2026-12-20）；沒存過這個欄位的內建景點照上面的預設 */
export const isFeatured = (s: Spot) => s.featured ?? FEATURED.has(s.id);

function interestScore(spot: Spot, input: TripInput): number {
  let score = 0;
  for (const i of input.interests) if (INTEREST_SPOTS[i]?.includes(spot.id)) score += 3;
  // 勾了 SPA／購物興趣：同類型的景點都算（不只清單裡那幾個）
  const k = kindOf(spot);
  if (k && input.interests.includes(k) && !INTEREST_SPOTS[k]?.includes(spot.id)) score += 2;
  if (SIGNATURE.has(spot.id)) score += 1.5;
  if (isFeatured(spot)) score += 8; // 權重最高一級，只低於使用者自己勾的必去（+10）
  if (input.mustSpotIds?.includes(spot.id)) score += 10;
  if (GENERIC_SPA.has(spot.id)) score -= 1;
  if (LOW_PRIORITY.test(spot.name)) score -= 6;
  return score;
}

function suitable(spot: Spot, input: TripInput): boolean {
  if (input.mustSpotIds?.includes(spot.id)) return true;
  if (!spot.audience.includes(input.companion)) return false;
  if (input.companion === 'elderly' && spot.intensity === 3) return false;
  // 後台新增時「適合誰」沒勾＝全部；夜生活類的不推給親子、長輩，除非後台明確只勾了他們
  if ((input.companion === 'family' || input.companion === 'elderly') && spot.audience.length >= 6 && NIGHTLIFE.test(spot.name)) return false;
  return true;
}
const NIGHTLIFE = /夜店|酒吧|夜生活|狂歡|派對|club|\bbar\b|pub|holywings/i;

// ── 時間 ────────────────────────────────────────────────────────────

const hm = (h: number, m = 0) => h * 60 + m;

/** 景點可以「開始」的時間窗 */
const SLOT_WINDOW: Record<SlotTime, [number, number]> = {
  sunrise: [hm(4), hm(6, 30)],
  morning: [hm(8), hm(11, 30)],
  afternoon: [hm(12), hm(16, 30)],
  sunset: [hm(16, 30), hm(18)],
  evening: [hm(18, 30), hm(20, 30)],
};

const parseHM = (s?: string) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(s ?? '');
  return m && +m[1] < 24 && +m[2] < 60 ? hm(+m[1], +m[2]) : null;
};

/** 營業時間 [開門, 最晚離開]（分鐘）；關門早於開門＝營業到隔天。沒填回傳 null */
export function hoursOf(spot: Spot): [number, number] | null {
  const o = parseHM(spot.openTime);
  const c = parseHM(spot.closeTime);
  if (o === null || c === null || o === c) return null;
  return [o, c > o ? c : c + 24 * 60];
}

/** 時間窗（可以開始的時間範圍）再扣掉營業時間：整段停留都要在營業時間內 */
/** 最晚幾點要到（站長 2026-12-22：烏布天空步道 16:00 前到） */
const LATEST_START: [RegExp, number][] = [[/烏布天空步道/, hm(16)]];
const latestStart = (s: Spot) => LATEST_START.find(([re]) => re.test(s.name))?.[1];
/** 雖然營業到晚上，但盡量排白天：不拿來當傍晚的主行程，手動加入也優先放白天（站長 2026-12-22） */
const PREFER_DAY = /Holywings|ANN SPA/i;

function clipToHours(spot: Spot, wins0: [number, number][]): [number, number][] {
  const late = latestStart(spot);
  const wins = late === undefined ? wins0 : wins0.map(([lo, hi]): [number, number] => [lo, Math.min(hi, late)]).filter(([lo, hi]) => lo <= hi);
  const h = hoursOf(spot);
  if (!h) return wins;
  const lastStart = h[1] - Math.min(Math.round(spot.durationHours * 60), h[1] - h[0]);
  return wins.map(([lo, hi]): [number, number] => [Math.max(lo, h[0]), Math.min(hi, lastStart)]).filter(([lo, hi]) => lo <= hi);
}

function windowsOf(spot: Spot): [number, number][] {
  if (spot.allowedTimes?.length) {
    // 有最晚抵達時間、又勾了夕陽的（天空步道）：夕陽時段改成下午、最晚那個時間前到
    const extra: [number, number][] = latestStart(spot) !== undefined && spot.allowedTimes.includes('sunset') && !spot.allowedTimes.includes('afternoon') ? [SLOT_WINDOW.afternoon] : [];
    return clipToHours(spot, [...spot.allowedTimes.map((t) => SLOT_WINDOW[t]), ...extra]);
  }
  if (isMeal(spot)) return clipToHours(spot, [SLOT_WINDOW.evening]);
  const day = clipToHours(spot, [SLOT_WINDOW.morning, SLOT_WINDOW.afternoon]);
  // 沒勾時段、但只有傍晚以後才營業（例如夜市）：照營業時間排到傍晚／晚上
  return day.length ? day : clipToHours(spot, [SLOT_WINDOW.sunset, SLOT_WINDOW.evening]);
}

/** 傍晚/晚上的時間窗（夕陽景點、晚餐、表演）；營業時間對不上回傳 null */
function eveningWindowOf(spot: Spot): [number, number] | null {
  const w = spot.allowedTimes?.includes('sunset') ? SLOT_WINDOW.sunset : SLOT_WINDOW.evening;
  return clipToHours(spot, [w])[0] ?? null;
}

/** 最多願意等景點開門/等時段的分鐘數，再久就不排這一站 */
const MAX_WAIT = 45;

/** 最早能開始的時間（含等開門），不在任何時間窗內回傳 null */
function startTimeFor(spot: Spot, arrive: number): number | null {
  for (const [lo, hi] of windowsOf(spot)) {
    if (arrive <= hi) return Math.max(arrive, lo);
  }
  return null;
}

/** 尖峰時段：早上 07:00–09:30、傍晚 16:00–20:00（站長 2026-12-22 傍晚延長到 20:00） */
function isPeak(t: number): boolean {
  return (t >= hm(7) && t < hm(9, 30)) || (t >= hm(16) && t < hm(20));
}

/** 海神廟一帶（含座標在那附近的景點） */
const isTanahLot = (z: ZoneId) => z === 'tanah-lot' || (ZONES[z]?.detail === ZONES['tanah-lot'].detail);
/** 海神廟傍晚回南部塞車嚴重：16:30–19:00 出發，平常車程 ×2（站長 2026-12-20） */
const TANAH_JAM_REGIONS = new Set<string>(['canggu', 'seminyak', 'kuta', 'jimbaran', 'uluwatu', 'nusa-dua', 'sanur']);
function tanahLotJam(from: ZoneId, to: ZoneId, at: number): number | null {
  if (!isTanahLot(from) || isTanahLot(to) || to === from) return null;
  if (at < hm(16, 30) || at >= hm(19)) return null;
  if (to !== AIRPORT && !TANAH_JAM_REGIONS.has(ZONES[to]?.region ?? '')) return null;
  const t = driveTime(from, to);
  return Math.max(t.normal * 2, t.peak);
}

/** 尖峰車程（進出長谷 ×2，見 driveTimeTo） */
const peakMinutes = (from: ZoneId, to: ZoneId): number => driveTimeTo(from, to).peak;
/**
 * 保守用尖峰估的路段（例如去機場）：進出長谷 ×2 只在出發時間真的落在尖峰時段時才算，
 * 清晨 04:40 出發不算（站長 2026-12-22）
 */
function peakAt(from: ZoneId, to: ZoneId, departAt: number): number {
  return isPeak(departAt) ? driveTimeTo(from, to).peak : driveTime(from, to).peak;
}
/** 同上，但知道的是最晚抵達時間：倒推出發時間落在尖峰才 ×2 */
function peakBefore(from: ZoneId, to: ZoneId, arriveBy: number): number {
  const base = driveTime(from, to).peak, full = driveTimeTo(from, to).peak;
  return full > base && (isPeak(arriveBy - full) || isPeak(arriveBy - base)) ? full : base;
}

function drive(from: ZoneId, to: ZoneId, at: number): { minutes: number; peak: boolean } {
  const t = driveTime(from, to);
  const jam = tanahLotJam(from, to, at);
  if (jam !== null) return { minutes: jam, peak: true };
  const peak = isPeak(at);
  return { minutes: from === to ? 10 : peak ? peakMinutes(from, to) : t.normal, peak };
}

/** 回程日去庫塔買伴手禮的尖峰車程：從長谷出發 2 小時、從水明漾出發 1.5 小時（站長 2026-12-20） */
const SOUVENIR_LEG_PEAK: Record<string, number> = { canggu: 120, seminyak: 90 };
const SOUVENIR_LEG_CAP: Record<string, number> = { jimbaran: 30 };
function souvenirLegPeak(from: ZoneId, to: ZoneId): number {
  const p = driveTimeTo(from, to).peak;
  const fixed = to === SOUVENIR_ZONE ? SOUVENIR_LEG_PEAK[ZONES[from]?.region ?? ''] : undefined;
  if (fixed) return Math.max(fixed, p);
  // 上限：金巴蘭到庫塔頂多 30 分（站長 2026-12-21）
  const cap = to === SOUVENIR_ZONE ? SOUVENIR_LEG_CAP[ZONES[from]?.region ?? ''] : undefined;
  return cap ? Math.min(cap, p) : p;
}

export function formatClock(m: number): string {
  const h = Math.floor(m / 60) % 24;
  return `${String(h).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

// ── 每日節奏（依同行者） ────────────────────────────────────────────

interface Pace {
  start: number;
  /** 最晚回到飯店 */
  end: number;
  maxStops: number;
  /** 單日車程上限（分鐘） */
  maxDrive: number;
  /** 一日遊最遠可以開多遠（單程，分鐘） */
  maxReach: number;
  /** 晚餐開始時間：長輩、親子早一點吃，早點回飯店 */
  dinner: number;
}

function paceOf(companion: Audience): Pace {
  switch (companion) {
    case 'elderly':
      return { start: hm(9, 30), end: hm(19), maxStops: 2, maxDrive: 150, maxReach: 75, dinner: hm(17, 30) };
    case 'family':
      return { start: hm(9), end: hm(19, 30), maxStops: 3, maxDrive: 180, maxReach: 90, dinner: hm(18) };
    case 'group':
      return { start: hm(8, 30), end: hm(21), maxStops: 4, maxDrive: 210, maxReach: 90, dinner: hm(18, 30) };
    default:
      // 單日車程上限含回飯店那段（實測報告 2026-12-19：超過 4 小時的日子要拆）
      return { start: hm(8, 30), end: hm(21, 30), maxStops: 4, maxDrive: 240, maxReach: 95, dinner: hm(18, 30) };
  }
}

// ── 步驟 2：檢查使用者選的住宿區 ────────────────────────────────────

const AIRPORT: ZoneId = 'airport';

function homeZone(region: RegionId): ZoneId {
  return REGION_HOME_ZONE[region] ?? 'sanur';
}

/** 從某住宿區到另一住宿區的移動（含跳島快艇） */
function transfer(from: RegionId, to: RegionId): { minutes: number; text: string } {
  if (BOAT[to] && !OFFSHORE.has(from)) {
    const d = driveTime(homeZone(from), 'sanur').normal;
    return { minutes: d + BOAT[to]!.minutes + 30, text: L('開車到沙努爾碼頭 {t}＋快艇 {minutes} 分', { t: formatMinutes(d), minutes: BOAT[to]!.minutes }) };
  }
  if (BOAT[from] && !OFFSHORE.has(to)) {
    const d = driveTime('sanur', homeZone(to)).normal;
    return { minutes: d + BOAT[from]!.minutes + 30, text: L('快艇 {minutes} 分＋沙努爾碼頭開車 {t}', { minutes: BOAT[from]!.minutes, t: formatMinutes(d) }) };
  }
  if (OFFSHORE.has(from) || OFFSHORE.has(to)) return { minutes: 999, text: L('需搭船或飛機') };
  const t = driveTime(homeZone(from), homeZone(to));
  return { minutes: t.normal, text: formatDrive(t) };
}

export function checkStays(input: TripInput, stays: Stay[]): StayWarning[] {
  const w: StayWarning[] = [];
  const nights = input.days - 1;
  const total = stays.reduce((n, s) => n + s.nights, 0);
  if (stays.length === 0) return [{ level: 'error', message: L('至少選一個住宿區域。') }];
  if (total !== nights) {
    w.push({ level: 'error', message: L('{days} 天要住 {nights} 晚，目前排了 {total} 晚。', { days: input.days, nights, total }) });
  }

  for (const s of stays) {
    if (s.region === 'komodo') {
      w.push({ level: 'error', message: L('科摩多島要另外搭飛機到 Labuan Bajo，建議另外排 3 天以上，不放在峇里島行程裡。') });
    }
  }

  const changes = stays.length - 1 - stays.filter((s, i) => i > 0 && i < stays.length - 1 && isIslandStopover(input, s)).length;
  const maxChanges = Math.max(0, Math.floor((nights - 1) / 2));
  if (changes > maxChanges) {
    w.push({
      level: 'warn',
      advice: true,
      message: L('{days} 天建議最多換 {maxChanges} 次飯店，目前換 {changes} 次。每換一次大約會用掉半天在退房、搬行李和坐車。', { days: input.days, maxChanges, changes }),
    });
  }

  stays.forEach((s, i) => {
    const middle = i > 0 && i < stays.length - 1;
    if (s.nights === 1 && middle && !OFFSHORE.has(s.region) && !isIslandStopover(input, s)) {
      w.push({ level: 'warn', advice: true, message: L('{region}只住 1 晚就換，等於隔天一早又要退房，實際能玩的時間只有半天。', { region: REGION_INFO[s.region].label }) });
    }
  });

  for (let i = 1; i < stays.length; i++) {
    const a = stays[i - 1].region;
    const b = stays[i].region;
    if (a === b) continue;
    const t = transfer(a, b);
    const near = !OFFSHORE.has(a) && !OFFSHORE.has(b) && driveTime(homeZone(a), homeZone(b)).normal <= 40;
    if (near) {
      w.push({
        level: 'info',
        advice: true,
        message: L('{region}和{region2}只差 {text}，可以不用換飯店，住一區、另一區當天來回就好。', { region: REGION_INFO[a].label, region2: REGION_INFO[b].label, text: t.text }),
      });
    } else if (t.minutes >= 140 && t.minutes < 999) {
      w.push({ level: 'warn', message: L('{region} → {region2} 車程{text}，換區那天幾乎都在車上。', { region: REGION_INFO[a].label, region2: REGION_INFO[b].label, text: t.text }) });
    }
  }

  // 選了住離島：大多數人參加一日團就夠，不用拖行李搭船
  for (const r of new Set(stays.map((s) => s.region))) {
    if (r !== 'nusa-penida' && r !== 'lembongan') continue;
    w.push({
      level: 'info',
      message: L('{region}不一定要住：參加離島一日團（含飯店接送、來回快艇、島上包車），從南部各區當天來回就能玩到主要景點，不用拖行李搭船，也不怕快艇延誤影響換飯店。想在島上看日出日落、慢慢玩再住。', { region: REGION_INFO[r].label }),
      url: spotById[r === 'lembongan' ? 'nl_tour' : 'np_tour']?.blogUrl,
    });
  }

  const first = stays[0].region;
  if (!OFFSHORE.has(first)) {
    const toFirst = driveTime(AIRPORT, homeZone(first));
    const gentle = input.companion === 'elderly' || input.companion === 'family';
    if (gentle && input.arrival === 'pm' && toFirst.normal >= 75) {
      w.push({
        level: 'warn',
        message: L('下午抵達後還要開{drive}到{region}，帶{elderly}會很累、第一天也玩不到。可以第一晚先住庫塔、金巴蘭或沙努爾，隔天再過去。', { drive: formatDrive(toFirst), region: REGION_INFO[first].label, elderly: input.companion === 'elderly' ? L('長輩') : L('小孩') }),
      });
    }
    if (input.arrival === 'eve' && toFirst.normal >= 75) {
      w.push({
        level: 'warn',
        message: L('晚上抵達後還要開{drive}到{region}，到飯店會很晚。可以考慮第一晚先住庫塔或金巴蘭。', { drive: formatDrive(toFirst), region: REGION_INFO[first].label }),
      });
    }
  } else {
    w.push({ level: 'error', message: L('第一晚不能住離島，抵達當天來不及搭快艇。') });
  }

  const last = stays[stays.length - 1].region;
  if (OFFSHORE.has(last)) {
    w.push({ level: 'error', message: L('最後一晚不要住離島：快艇常因海況延誤，回程當天容易趕不上飛機。') });
  } else {
    const toAirport = driveTimeTo(homeZone(last), AIRPORT);
    if (input.departure === 'am' && toAirport.normal >= 75) {
      w.push({
        level: 'warn',
        message: L('回程是上午的航班，從{region}到機場要{drive}，得清晨出發。最後一晚建議住離機場近的區域。', { region: REGION_INFO[last].label, drive: formatDrive(toAirport) }),
      });
    }
  }

  // 寧靜日：機場關閉、不能開車（站長 2026-12-24）
  const ny = nyepiDayNumber(input);
  if (ny) {
    const date = NYEPI_LABEL(input);
    if (ny === 1) w.push({ level: 'error', message: L('出發日碰到寧靜日（{date}）：機場關閉，飛機不能降落，請改出發日期。', { date }), url: NYEPI_URL });
    else if (ny === input.days) w.push({ level: 'error', message: L('回程日碰到寧靜日（{date}）：機場關閉，飛機不能起飛，請改回程日期。', { date }), url: NYEPI_URL });
    else {
      let acc = 0;
      for (const s of stays.slice(0, -1)) { acc += s.nights; if (acc + 1 === ny) w.push({ level: 'error', message: L('第 {n} 天寧靜日不能開車換飯店：請調整住宿，讓前一區多住一晚或少住一晚。', { n: ny }), url: NYEPI_URL }); }
      w.push({ level: 'info', message: L('第 {n} 天是寧靜日（{date}）：全島停擺，那天會排成整天留在飯店。', { n: ny, date }), url: NYEPI_URL });
    }
  }
  return w;
}

// ── 步驟 2：「幫我建議」規則版（AI 失敗時的備援） ────────────────────

/** 依興趣與同行者，替各區打分數 */
function regionScores(input: TripInput): Map<RegionId, number> {
  const scores = new Map<RegionId, number>();
  for (const spot of tripPlannerSpots) {
    if (!spot.zone || OFFSHORE.has(spot.region) || !suitable(spot, input)) continue;
    const home = ZONES[spot.zone].region;
    if (!home) continue;
    // 指定景點另外算（下面依車程給附近每一區加分），這裡只算興趣
    const s = interestScore(spot, input) - (input.mustSpotIds?.includes(spot.id) ? 10 : 0);
    if (s > 0) scores.set(home, (scores.get(home) ?? 0) + s);
  }
  // 指定景點：離哪一區近就替哪一區加分（例：Waterbom＋野生動物園＋海洋公園 → 沙努爾比烏布順，實測報告 2026-12-19）
  for (const id of input.mustSpotIds ?? []) {
    const spot = spotById[id];
    if (!spot?.zone || OFFSHORE.has(spot.region) || !suitable(spot, input)) continue;
    for (const [r, z] of Object.entries(REGION_HOME_ZONE) as [RegionId, ZoneId][]) {
      const m = driveTime(z, spot.zone).normal;
      const add = m <= 45 ? 10 : m <= 75 ? 5 : 0;
      if (add) scores.set(r, (scores.get(r) ?? 0) + add);
    }
  }
  const bonus: Partial<Record<Audience, Partial<Record<RegionId, number>>>> = {
    family: { 'nusa-dua': 6, sanur: 4, kuta: 2 },
    elderly: { 'nusa-dua': 6, sanur: 6, jimbaran: 3 },
    couple: { uluwatu: 5, seminyak: 4, jimbaran: 3 },
    friends: { seminyak: 4, canggu: 4 },
    solo: { canggu: 4, ubud: 2 },
    group: { seminyak: 3, kuta: 3, 'nusa-dua': 2 },
  };
  for (const [r, b] of Object.entries(bonus[input.companion] ?? {})) {
    scores.set(r as RegionId, (scores.get(r as RegionId) ?? 0) + (b ?? 0));
  }
  return scores;
}

/** 規則版住宿建議：烏布＋一到兩個海邊區，最後一晚靠機場 */
/**
 * 幫我建議：勾了離島一日遊（佩尼達、藍夢島），又沒排離島住宿 → 一日遊前一晚住沙努爾（碼頭在沙努爾）。
 * 沙努爾那晚放在最後一區之前（只有一區就放第一晚），隔天早上從碼頭出發，回來再去下一區。
 */
/** 幫我建議的住宿：換區那天碰到寧靜日（不能開車），前後挪一晚 */
export function suggestStays(input: TripInput): Stay[] {
  const st = suggestStaysRaw(input).map((s) => ({ ...s }));
  const ny = nyepiDayNumber(input);
  if (!ny) return st;
  let acc = 0;
  for (let i = 0; i < st.length - 1; i++) {
    acc += st[i].nights;
    if (acc + 1 !== ny) continue;
    if (st[i + 1].nights > 1) { st[i].nights++; st[i + 1].nights--; } else if (st[i].nights > 1) { st[i].nights--; st[i + 1].nights++; }
    break;
  }
  return st;
}
function suggestStaysRaw(input: TripInput): Stay[] {
  const base = suggestStaysBase(input);
  const nights = base.reduce((n, s) => n + s.nights, 0);
  if (!wantsIslandTour(input) || nights < 2 || base.some((s) => s.region === 'sanur')) return base;
  // 已經住在沙努爾附近（努沙杜瓦、庫塔…）：當天去碼頭就好，不用為了搭船多換一次飯店
  if (base.some((s) => nearPort(s.region))) return base;
  const out = base.map((s) => ({ ...s }));
  // 天數短：不要為了搭船多換一次飯店（會變成各住 1 晚），直接把海邊那區換成沙努爾
  const beach = out.findIndex((s) => s.region !== 'ubud');
  if (beach >= 0 && out[beach].nights <= 2 && out.length > 1) {
    out[beach].region = 'sanur';
    return out;
  }
  const donor = out[out.length - 1].nights > 1 ? out.length - 1 : out.reduce((bi, s, i) => (s.nights > out[bi].nights ? i : bi), 0);
  out[donor].nights--;
  out.splice(out.length === 1 ? 0 : out.length - 1, 0, { region: 'sanur', nights: 1 });
  return out.filter((s) => s.nights > 0);
}
// ── 指定景點排不進去：幫你加一天／換住宿區（實測報告 2026-12-19） ──────

/** 離這個景點最近的住宿區（離島一日遊從沙努爾碼頭出發） */
export function nearestStayRegion(spot: Spot): RegionId | null {
  if (spot.region === 'komodo') return null;
  const zone = spot.zone ?? (isIslandTour(spot) ? 'sanur' : REGION_HOME_ZONE[spot.region]);
  if (!zone) return null;
  let best: { r: RegionId; m: number } | null = null;
  for (const [r, z] of Object.entries(REGION_HOME_ZONE) as [RegionId, ZoneId][]) {
    if (OFFSHORE.has(r) || !REGION_INFO[r].stayable) continue;
    const m = driveTime(z, zone).normal;
    if (!best || m < best.m) best = { r, m };
  }
  return best?.r ?? null;
}

/** 把新的住宿區插在「機場 → 各區 → 機場」總車程最短的位置；一樣短就讓最後一晚靠機場 */
function insertStay(stays: Stay[], add: Stay): Stay[] {
  const z = (s: Stay) => homeZone(s.region);
  const cost = (list: Stay[]) => list.reduce((n, s, i) => n + driveTime(i ? z(list[i - 1]) : AIRPORT, z(s)).normal, 0) + 1.5 * driveTime(z(list[list.length - 1]), AIRPORT).normal;
  let best: Stay[] = [...stays, add];
  for (let i = 0; i < stays.length; i++) {
    const cand = [...stays.slice(0, i), add, ...stays.slice(i)];
    if (cost(cand) < cost(best)) best = cand;
  }
  return best;
}

/** 照新的天數／住宿試排一次，確定這個景點真的排得進去才建議（不然按了也白按） */
function placesSpot(input: TripInput, stays: Stay[], spotId: string): boolean {
  return buildItinerary(input, stays).some((d) => d.items.some((i) => i.spotId === spotId));
}

/** 多玩一天：多的那晚住離景點最近的區（已經有住就多住一晚，沒住就新增）。超過 14 天或試排還是排不進回傳 null */
export function addDayFor(input: TripInput, stays: Stay[], spotId: string): { days: number; stays: Stay[]; region: RegionId } | null {
  const spot = spotById[spotId];
  const region = spot && nearestStayRegion(spot);
  if (!region || input.days >= 14) return null;
  const out = stays.map((s) => ({ ...s }));
  const at = out.findIndex((s) => s.region === region);
  let next: Stay[];
  if (at >= 0) {
    out[at].nights++;
    next = out;
  } else {
    // 新的區至少住 2 晚：住最久的那區有 3 晚以上就挪 1 晚過來，免得只住 1 晚就換
    const big = out.reduce((bi, s, i) => (s.nights > out[bi].nights ? i : bi), 0);
    const borrow = out[big].nights >= 3 ? 1 : 0;
    out[big].nights -= borrow;
    next = insertStay(out, { region, nights: 1 + borrow });
  }
  const days = input.days + 1;
  return placesSpot({ ...input, days }, next, spotId) ? { days, stays: next, region } : null;
}

/** 天數不變、改住離景點近的區：從住最久的那區挪最多 2 晚過去。已經住那區或挪不出來回傳 null */
export function switchStayFor(input: TripInput, stays: Stay[], spotId: string): { stays: Stay[]; region: RegionId } | null {
  const spot = spotById[spotId];
  const region = spot && nearestStayRegion(spot);
  if (!region || stays.some((s) => s.region === region)) return null;
  const out = stays.map((s) => ({ ...s }));
  const big = out.reduce((bi, s, i) => (s.nights > out[bi].nights ? i : bi), 0);
  if (out[big].nights < 2) return null;
  const move = Math.min(2, out[big].nights - 1);
  out[big].nights -= move;
  const next = insertStay(out, { region, nights: move });
  return placesSpot(input, next, spotId) ? { stays: next, region } : null;
}

/** 住這區，早上直接去沙努爾碼頭搭船（45 分內） */
function nearPort(r: RegionId): boolean {
  const z = REGION_HOME_ZONE[r];
  return !!z && driveTime(z, 'sanur').normal <= 45;
}
function wantsIslandTour(input: TripInput): boolean {
  return (input.mustSpotIds ?? []).some((id) => isIslandTour(spotById[id]));
}
/** 沙努爾住 1 晚、隔天搭船去離島一日遊：不算一般的「只住一晚就換」 */
function isIslandStopover(input: TripInput, s: Stay): boolean {
  return s.region === 'sanur' && s.nights === 1 && wantsIslandTour(input);
}

function suggestStaysBase(input: TripInput): Stay[] {
  const nights = Math.max(1, input.days - 1);
  const scores = regionScores(input);
  const beachRegions: RegionId[] = ['seminyak', 'canggu', 'kuta', 'jimbaran', 'uluwatu', 'nusa-dua', 'sanur'];
  const rankedBeach = beachRegions
    .map((r) => ({ r, s: scores.get(r) ?? 0 }))
    .sort((a, b) => b.s - a.s)
    .map((x) => x.r);

  if (nights <= 3) {
    // 天數短：只住一區，不換飯店
    const ubudFirst = (scores.get('ubud') ?? 0) > (scores.get(rankedBeach[0]) ?? 0) * 1.5 && input.departure !== 'am';
    return [{ region: ubudFirst ? 'ubud' : rankedBeach[0], nights }];
  }

  const ubudNights = nights <= 5 ? 2 : 3;
  if (nights <= 6) {
    return [
      { region: 'ubud', nights: ubudNights },
      { region: rankedBeach[0], nights: nights - ubudNights },
    ];
  }

  // 7 晚以上：海邊 A → 烏布 → 海邊 B（B 選和 A 不在同一帶、且離機場近的）
  const westCoast = new Set<RegionId>(['seminyak', 'canggu', 'kuta']);
  const a = rankedBeach[0];
  const b =
    rankedBeach.find((r) => r !== a && westCoast.has(r) !== westCoast.has(a) && driveTime(homeZone(r), AIRPORT).normal <= 60) ??
    rankedBeach.find((r) => r !== a)!;
  const rest = nights - ubudNights;
  const aNights = Math.floor(rest / 2);
  return [
    { region: a, nights: aNights },
    { region: 'ubud', nights: ubudNights },
    { region: b, nights: rest - aNights },
  ];
}

// ── 步驟 3：逐日行程 ────────────────────────────────────────────────

interface DayCtx {
  input: TripInput;
  pace: Pace;
  used: Set<string>;
  /** 整趟已排的同類型次數（SPA、購物）：沒勾那個興趣就別一直排 */
  kinds?: Record<string, number>;
  /** 這天星期幾（0＝日）；沒填出發日就不知道 */
  weekday?: number;
  /** 這天開始前已經排過的景點 */
  usedBefore?: Set<string>;
  /** 已經當過哪天重點的必去景點 */
  focusTried?: Set<string>;
}

/** 第 n 天（1 起算）是星期幾：沒填出發日回 undefined */
/** 第幾天（1 起算）是寧靜日：全島停擺、機場關閉 24 小時（站長 2026-12-24） */
export function nyepiDayNumber(input: TripInput): number | undefined {
  if (!input.startDate) return undefined;
  const start = new Date(`${input.startDate}T00:00:00`);
  if (Number.isNaN(start.getTime())) return undefined;
  for (const n of NYEPI) {
    const k = Math.round((new Date(`${n.day}T00:00:00`).getTime() - start.getTime()) / 864e5) + 1;
    if (k >= 1 && k <= input.days) return k;
  }
  return undefined;
}
export const isNyepiDay = (day: PlannedDay) => day.items.some((i) => i.key === 'nyepi');

export function weekdayOf(input: TripInput, dayNumber: number): number | undefined {
  if (!input.startDate) return undefined;
  const d = new Date(`${input.startDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return undefined;
  d.setDate(d.getDate() + dayNumber - 1);
  return d.getDay();
}
/** 這天公休 */
export function closedOn(s: Spot | undefined, weekday: number | undefined): boolean {
  return !!s && weekday !== undefined && !!s.closedDays?.includes(weekday);
}

/** 景點類型：SPA、購物、衝浪（其他不分類）；同類型一天只排一次 */
type Kind = 'spa' | 'shop' | 'surf' | '';
function kindOf(s: Spot): Kind {
  if (isSpa(s) || /SPA|按摩/i.test(s.name)) return 'spa';
  if (/衝浪/.test(s.name) || /surf/.test(s.id)) return 'surf';
  if (/購物|逛街|商場|Outlet|Mall|Beachwalk|Collection|天堂/i.test(s.name)) return 'shop';
  return '';
}
/** 這類型整趟最多幾次：有勾對應興趣 2 次，沒勾 1 次 */
function kindCap(kind: Kind, input: TripInput): number {
  if (!kind) return Infinity;
  return input.interests.includes(kind) ? 2 : 1;
}
function kindFull(s: Spot, ctx: DayCtx): boolean {
  const k = kindOf(s);
  return !!k && (ctx.kinds?.[k] ?? 0) >= kindCap(k, ctx.input) && !ctx.input.mustSpotIds?.includes(s.id);
}
function countKind(s: Spot, ctx: DayCtx): void {
  const k = kindOf(s);
  if (!k) return;
  ctx.kinds = ctx.kinds ?? {};
  ctx.kinds[k] = (ctx.kinds[k] ?? 0) + 1;
}
/** 勾了的興趣整趟還沒排到 → 加分，讓每個興趣至少排到一次 */
function coverBonus(s: Spot, ctx: DayCtx): number {
  const picked = ctx.input.interests.filter((i) => INTEREST_SPOTS[i]?.includes(s.id));
  if (!picked.length) return 0;
  const done = new Set([...ctx.used].flatMap((id) => ctx.input.interests.filter((i) => INTEREST_SPOTS[i]?.includes(id))));
  return picked.some((i) => !done.has(i)) ? 2 : 0;
}

function eveningValue(s: Spot, input: TripInput): number {
  const daytimeOk = s.allowedTimes?.some((x) => x === 'morning' || x === 'afternoon') ?? false;
  // 勾了夜生活：晚上優先排夜店、酒吧（不然常被夕陽海灘俱樂部搶走）
  return interestScore(s, input) + (daytimeOk ? 0 : 1.5) + (lateNight(s, input) ? 2 : 0);
}

/** 同性質的景點，一趟旅程只排一個（站長 2026-12-22：Alas Harum 梯田樂園／烏布梯田；各個秘境沙灘；2026-12-23：兩區都列的 Mookiland、海洋公園、出海釣魚；2026-12-24：金巴蘭、水明漾兩家 Wahaha 豬肋排） */
const ONE_PER_TRIP: RegExp[] = [/Alas Harum|^烏布梯田$/, /秘境沙灘/, /Mookiland/i, /Bali Exotic Marine Park/i, /^出海釣魚$/, /Wahaha/i];
export function sameKindTaken(s: Spot, usedIds: Iterable<string>): boolean {
  const re = ONE_PER_TRIP.find((x) => x.test(s.name));
  if (!re) return false;
  for (const id of usedIds) if (id !== s.id && spotById[id] && re.test(spotById[id].name)) return true;
  return false;
}

/** 不排在同一天的景點組（站長 2026-12-22：Alas Harum 梯田樂園裡面就有鞦韆，不再另外排叢林鞦韆） */
const NOT_SAME_DAY: [RegExp, RegExp][] = [[/Alas Harum/, /^叢林鞦韆$/]];
export function sameDayClash(s: Spot, dayIds: Iterable<string>): boolean {
  const pairs = NOT_SAME_DAY.filter(([a, b]) => a.test(s.name) || b.test(s.name));
  if (!pairs.length) return false;
  for (const id of dayIds) {
    const o = spotById[id];
    if (!o || id === s.id) continue;
    if (pairs.some(([a, b]) => (a.test(s.name) && b.test(o.name)) || (b.test(s.name) && a.test(o.name)))) return true;
  }
  return false;
}

/** 同名的已經排過（庫塔、沙努爾各有一間「海龜中心」）：一趟只去一次 */
function usedName(s: Spot, ctx: DayCtx): boolean {
  for (const id of ctx.used) if (id !== s.id && spotById[id]?.name === s.name) return true;
  if (!ctx.input.mustSpotIds?.includes(s.id) && sameKindTaken(s, ctx.used)) return true;
  // 同一個場地（烏布水皇宮的白天參觀、Cafe Lotus、夜間表演）：前幾天去過，就不再排到別天（站長 2026-12-22）
  if (ctx.usedBefore) for (const id of ctx.usedBefore) { const o = spotById[id]; if (o && sameVenue(o, s)) return true; }
  // 這天已經排了同組的（Alas Harum／叢林鞦韆）
  if (sameDayClash(s, [...ctx.used].filter((id) => !ctx.usedBefore?.has(id)))) return true;
  return false;
}

/** 某小區附近（車程 maxMinutes 內）可排的景點 */
function poolNear(zone: ZoneId, maxMinutes: number, ctx: DayCtx, opts: { allowFullDay?: boolean } = {}): Spot[] {
  return tripPlannerSpots.filter(
    (s) =>
      !!s.zone &&
      !ctx.used.has(s.id) &&
      !usedName(s, ctx) &&
      !closedOn(s, ctx.weekday) &&
      (opts.allowFullDay || (!s.isFullDay && !isDayTour(s))) &&
      suitable(s, ctx.input) &&
      // 不自動排的：勾成必去才排（可以從「新增附近景點」手動加）
      (!NO_AUTO.test(s.name) || !!ctx.input.mustSpotIds?.includes(s.id)) &&
      driveTime(zone, s.zone).normal <= maxMinutes,
  );
}

/**
 * 從 startZone、時間 t 出發，盡量排景點，最後回 hotelZone 不能超過 pace.end。
 * 傍晚優先留給夕陽/晚餐。回傳排好的 items（不含回飯店那段）。
 */
function routeDay(
  ctx: DayCtx,
  opts: {
    startZone: ZoneId;
    hotelZone: ZoneId;
    t: number;
    /** 整天都在重點那一帶，不加飯店附近的景點（Ann Spa／龍蝦先生日） */
    stayInArea?: boolean;
    /** 這段不用排午餐（已經吃過或另外排） */
    noLunch?: boolean;
    /** 當天景點只能在這些小區附近（中心點, 半徑分鐘） */
    focus: ZoneId;
    radius: number;
    maxStops: number;
    /** 最晚要離開最後一站的時間（回程日用） */
    hardEnd?: number;
    endZone?: ZoneId;
    skipDinner?: boolean;
    /** 晚餐在飯店附近簡單吃（一日遊回來的親子、長輩） */
    simpleDinner?: boolean;
    /** 別晚住的區：放寬範圍時也不跑回去 */
    away?: Set<RegionId>;
    /** 換區日入住後：只排新住宿區的景點（或離飯店 20 分內），不往回跑（站長 2026-12-21：到金巴蘭又跑回庫塔） */
    keepRegion?: RegionId;
  },
): { items: TimelineItem[]; zone: ZoneId; t: number; drive: number } {
  const items: TimelineItem[] = [];
  let zone = opts.startZone;
  let t = opts.t;
  let driveTotal = 0;
  let stops = 0;
  let hadLunch = !!opts.noLunch || t >= hm(14);
  const endZone = opts.endZone ?? opts.hotelZone;
  const limit = opts.hardEnd ?? ctx.pace.end;
  // 去別區玩的日子，也把飯店附近的景點放進來（下午回到住的區玩，不要整天都在外面）
  const near = opts.focus !== opts.hotelZone && !opts.stayInArea ? poolNear(opts.hotelZone, 20, ctx) : [];
  // 站長勾「⭐ 優先推薦」的：離住的地方 60 分鐘內（餐廳 30 分鐘內）就一起考慮，不限今天的重點小區
  const away0 = opts.away ?? new Set<RegionId>();
  const featured = (opts.stayInArea ? [] : poolNear(opts.hotelZone, Math.min(60, ctx.pace.maxReach), ctx))
    // 餐廳只在 30 分鐘內才拉進來：不要為了一頓飯晚上開一小時車
    .filter((s) => isFeatured(s) && (!isMeal(s) || driveTime(opts.hotelZone, s.zone!).normal <= 30) && !away0.has(s.region)
      // Ann Spa、龍蝦先生：只在今天本來就在那一帶時才排，不專程跨區（站長 2026-12-22）
      && (!ALWAYS_TRY.includes(s.id) || driveTime(opts.focus, s.zone!).normal <= AREA_MIN) && !(s.zone && ZONES[s.zone].region && away0.has(ZONES[s.zone].region!)));
  const inKeep = (s: Spot) => !opts.keepRegion || s.region === opts.keepRegion || (!!s.zone && driveTime(opts.hotelZone, s.zone).normal <= 20);
  const pool = [...new Set([...poolNear(opts.focus, opts.radius, ctx), ...near, ...featured])].filter((s) => !kindFull(s, ctx) && inKeep(s));
  const nearHotel = (s: Spot) => opts.focus !== opts.hotelZone && driveTime(opts.hotelZone, s.zone!).normal <= 20;

  // 白天會逛到的那一組（烏布皇宮一帶）：晚上的表演、餐廳也優先排同一組
  const walkBonus = (s: Spot) => {
    const g = walkGroup(s);
    return g >= 0 && pool.some((x) => x !== s && walkGroup(x) === g && isWalkSight(x)) ? 2 : 0;
  };
  // 必去的晚上行程優先；綁定的「前一站」（烏魯瓦圖廟）讓給它的主角（火舞），白天先去
  const evBoost = (s: Spot) => (ctx.input.mustSpotIds?.includes(s.id) ? 20 : 0) + (PAIRED[s.id] ? 5 : 0) - (Object.values(PAIRED).includes(s.id) && pool.some((x) => PAIRED[x.id] === s.id) ? 20 : 0);
  // 傍晚主角：夕陽景點或晚餐（含表演）
  let eveningPick = opts.skipDinner || opts.simpleDinner
    ? undefined
    : pool
        .filter((s) => (s.allowedTimes?.some((x) => x === 'sunset' || x === 'evening') ?? false) || isMeal(s))
        .filter((s) => eveningWindowOf(s) !== null)
        .filter((s) => !PREFER_DAY.test(s.name) || !!ctx.input.mustSpotIds?.includes(s.id) && !s.allowedTimes?.some((x) => x === 'morning' || x === 'afternoon'))
        // 傍晚去會太晚回飯店（例：親子住庫塔，海神廟看完夕陽塞車回來 20:30）：白天能去的就留給白天
        .filter((s) => isMeal(s) || lateNight(s, ctx.input) || !s.allowedTimes?.some((x) => x === 'morning' || x === 'afternoon')
          || eveningWindowOf(s)![0] + s.durationHours * 60 + peakMinutes(s.zone!, endZone) <= limit + 30)
        .filter((s) => isFeatured(s) || !s.allowedTimes?.includes('afternoon') || s.allowedTimes.includes('sunset'))
        // 只能傍晚去的（火舞、夕陽餐廳）優先：白天能去的留給白天
        .sort((a, b) => evBoost(b) + eveningValue(b, ctx.input) + (nearHotel(b) ? 1 : 0) + walkBonus(b) - evBoost(a) - eveningValue(a, ctx.input) - (nearHotel(a) ? 1 : 0) - walkBonus(a))[0];

  // 景點到景點的車程，跟時間表（retimeDay）算法一致：同區 10 分；其中一個沒座標一律 30 分
  const legMin = (to: ZoneId, toSpot?: Spot): number => {
    const last = [...items].reverse().find((i) => i.kind !== 'drive');
    const prev = last?.kind === 'spot' && last.spotId ? spotById[last.spotId] : undefined;
    const base = to === zone ? (prev && toSpot ? 10 : 0) : drive(zone, to, t).minutes;
    if (prev && toSpot && !isSouvenir({ kind: 'spot', start: 0, end: 0, title: toSpot.name, spotId: toSpot.id }) && (!hasCoords(prev.id) || !hasCoords(toSpot.id))) return Math.max(base, NO_COORD_MIN);
    return base;
  };
  const pushDrive = (to: ZoneId, label: Lbl, toSpot?: Spot) => {
    const m = legMin(to, toSpot);
    if (to === zone && !m) return;
    const d = drive(zone, to, t);
    items.push({ kind: 'drive', start: t, end: t + m, ...label, peak: d.peak, zone: to });
    t += m;
    driveTotal += m;
    zone = to;
  };

  // 傍晚主角有綁定的景點（火舞 ← 烏魯瓦圖廟）：留到傍晚前一站，接著看
  const preId = eveningPick ? PAIRED[eveningPick.id] : undefined;
  const pre = preId && !ctx.used.has(preId) && spotById[preId]?.zone && suitable(spotById[preId], ctx.input) ? spotById[preId] : undefined;
  const preMinutes = pre ? pre.durationHours * 60 + driveTime(pre.zone!, eveningPick!.zone!).normal : 0;
  const daytimeOf = (list: Spot[]) => list
    .filter((s) => s !== pre)
    // 晚上要去同一個場地（水皇宮夜間表演）：白天就不再另外參觀一次
    .filter((s) => !(eveningPick && sameVenue(s, eveningPick)))
    .filter((s) => s !== eveningPick && (!isMeal(s) || DAY_MEAL.test(s.name)) && !s.allowedTimes?.every((x) => x === 'evening' || x === 'sunset'))
    .filter((s) => !s.allowedTimes?.includes('sunrise') || s.allowedTimes.includes('morning'));
  let daytime = daytimeOf(pool);
  // 附近的景點都排過了：放寬範圍、也不限 SPA／購物次數，別讓整天只剩「飯店休息」
  let relaxed = false;

  const kindsToday = new Set<Kind>();
  const dayTrip = opts.focus !== opts.hotelZone && driveTime(opts.hotelZone, opts.focus).normal > opts.radius;
  // 一日遊：來回那段躲不掉，上限是「來回＋當地移動 75 分」，不讓去程尖峰把當地景點吃光
  const driveCap = dayTrip ? Math.max(ctx.pace.maxDrive, peakMinutes(opts.hotelZone, opts.focus) + driveTime(opts.focus, opts.hotelZone).normal + 75) : ctx.pace.maxDrive;
  while (stops < opts.maxStops) {
    // 傍晚主角需要的出發時間
    const eveningStart = eveningPick ? eveningWindowOf(eveningPick)![0] : limit;
    // 晚上 7 點以後的表演：前面要留吃晚餐的時間
    const showDinner = eveningPick && !isMeal(eveningPick) && eveningStart >= hm(19) ? 100 : 0; // 晚餐 90 分＋走到表演 10 分

    let best: { s: Spot; start: number; value: number } | null = null;
    for (const s of daytime) {
      if (ctx.used.has(s.id) || usedName(s, ctx) || (!relaxed && kindFull(s, ctx))) continue;
      if (kindOf(s) && kindsToday.has(kindOf(s))) continue;
      const d = legMin(s.zone!, s);
      const start = startTimeFor(s, t + d);
      if (start === null || start - (t + d) > MAX_WAIT) continue;
      // 盡量白天的（Holywings）：17:00 以後就不排，留到別天白天
      if (PREFER_DAY.test(s.name) && start >= hm(17)) continue;
      const end = start + stayMin(s, ctx.input);
      // 只為了一個短景點跨區（例：水明漾去庫塔看 30 分鐘的炸彈紀念碑）不划算：車程比停留還久就不排（站長 2026-12-21）
      if (d >= 25 && s.durationHours * 60 < d * 1.5 && !ctx.input.mustSpotIds?.includes(s.id)) continue;
      // 排完這站還要趕得上傍晚主角／最後回飯店
      const next = pre ? pre.zone! : eveningPick ? eveningPick.zone! : endZone;
      const after = end + driveTime(s.zone!, next).normal;
      // 必去景點優先於傍晚主角：趕不上傍晚那站就不去那站，改在附近吃晚餐
      const mustHere = !!ctx.input.mustSpotIds?.includes(s.id) && !(dayTrip && driveTime(opts.focus, s.zone!).normal > opts.radius);
      if (mustHere ? end + driveTime(s.zone!, endZone).normal > limit + 60 : after > (eveningPick ? (showDinner ? eveningStart - showDinner : eveningStart + 15) - preMinutes - companionMinutes(eveningPick) : limit)) continue;
      // 單日車程上限：含排完這站回飯店那段
      // 傍晚主角在別的地方（例：海神廟看夕陽）：要算上去那裡、再回飯店的車程，免得白天跑太遠、傍晚去不了
      if (driveTotal + d + (next === endZone ? driveTime(s.zone!, endZone).normal : driveTime(s.zone!, next).normal + peakMinutes(next, endZone)) > driveCap) continue;
      // 一日遊那天：指定景點只在目的地那一帶才優先，別先在飯店附近把時間用掉
      const mustElsewhere = dayTrip && ctx.input.mustSpotIds?.includes(s.id) && driveTime(opts.focus, s.zone!).normal > opts.radius ? 10 : 0;
      // 使用者勾的必去景點：一定比「⭐ 優先推薦」優先，車程遠一點也先排（站長 2026-12-21：勾了火山咖啡卻沒排）
      const mustBoost = ctx.input.mustSpotIds?.includes(s.id) && !mustElsewhere ? 10 : 0;
      const value = interestScore(s, ctx.input) + mustBoost - mustElsewhere + coverBonus(s, ctx) + (nearHotel(s) ? 0.8 : 0) + 1 - d / 25 - (start - t - d) / 60;
      if (!best || value > best.value) best = { s, start, value };
    }
    if (!best) {
      if (stops === 0 && !relaxed && !opts.hardEnd) {
        relaxed = true;
        const away = opts.away ?? new Set<RegionId>();
        daytime = daytimeOf(poolNear(opts.hotelZone, ctx.pace.maxReach, ctx)
          .filter((s) => inKeep(s) && !away.has(s.region) && !(s.zone && ZONES[s.zone].region && away.has(ZONES[s.zone].region!))));
        continue;
      }
      break;
    }

    // 中午 12:00 之後才到下一站、還沒吃午餐 → 先吃
    if (!hadLunch && best.start >= hm(12)) {
      items.push({ kind: 'meal', start: t, end: t + 60, ...T('lunch'), zone });
      t += 60;
      hadLunch = true;
      continue;
    }

    // 長輩去京打馬尼（三個景點一整組）：早一小時出發，才不會太晚回飯店（站長 2026-12-22）
    if (stops === 0 && bundleOf(best.s) && t === ctx.pace.start && t > BUNDLE_EARLY_START && !items.some((i) => i.kind === 'spot')) {
      t = BUNDLE_EARLY_START;
      best.start = startTimeFor(best.s, t + legMin(best.s.zone!, best.s)) ?? best.start;
    }
    pushDrive(best.s.zone!, T('toSpot', { spot: best.s.id }), best.s);
    const start = Math.max(t, best.start);
    const end = start + stayMin(best.s, ctx.input);
    items.push({ kind: 'spot', start, end, title: best.s.name, spotId: best.s.id, zone: best.s.zone, blogUrl: best.s.blogUrl });
    ctx.used.add(best.s.id);
    countKind(best.s, ctx);
    kindsToday.add(kindOf(best.s));
    // 動物園、水上樂園這種一待好幾小時、跨過中午的：午餐在園區裡吃
    if (!hadLunch && start <= hm(12) && end >= hm(13, 30)) {
      hadLunch = true;
      items[items.length - 1].note = L('午餐在園區內吃');
    }
    t = end;
    // 走路就到的同一組：接著排（整組算一站）
    const g = walkGroup(best.s);
    if (g >= 0) {
      for (const m of daytime.filter((x) => walkGroup(x) === g && isWalkSight(x) && !ctx.used.has(x.id))) {
        let st = startTimeFor(m, t + WALK_MINUTES);
        if (st === null || st - (t + WALK_MINUTES) > 90) continue;
        // 要等到下午才開放：先在附近吃午餐
        if (st - (t + WALK_MINUTES) > MAX_WAIT || (!hadLunch && st >= hm(12))) {
          if (hadLunch || st < hm(12)) continue;
          items.push({ kind: 'meal', start: t, end: t + 60, ...T('lunch'), zone });
          t += 60;
          hadLunch = true;
          st = startTimeFor(m, t + WALK_MINUTES);
          if (st === null) continue;
        }
        const e = st + m.durationHours * 60;
        const next = pre ? pre.zone! : eveningPick ? eveningPick.zone! : endZone;
        if (e + driveTime(m.zone!, next).normal > (eveningPick ? (showDinner ? eveningStart - showDinner : eveningStart + 15) - preMinutes - companionMinutes(eveningPick) : limit)) continue;
        items.push({ kind: 'spot', start: st, end: e, title: m.name, spotId: m.id, zone: m.zone, blogUrl: m.blogUrl });
        ctx.used.add(m.id);
        zone = m.zone!;
        t = e;
      }
    }
    // 綁在一起的（火山咖啡＋松根遊輪＋溫泉樂園）：接著排，整組算一站
    // 京打馬尼來回遠，三個排完已經傍晚：那天晚上改在飯店附近簡單吃，不再排表演或夕陽餐廳（勾成必去的除外）
    if (g < 0 && bundleOf(best.s) && eveningPick && !ctx.input.mustSpotIds?.includes(eveningPick.id)) eveningPick = undefined;
    for (const m of g >= 0 ? [] : bundleMates(best.s)) {
      if (ctx.used.has(m.id) || !suitable(m, ctx.input) || closedOn(m, ctx.weekday)) continue;
      const d = legMin(m.zone!, m);
      let st = startTimeFor(m, t + d);
      if (st === null || st - (t + d) > MAX_WAIT) continue;
      if (!hadLunch && st >= hm(12)) {
        items.push({ kind: 'meal', start: t, end: t + 60, ...T('lunch'), zone });
        t += 60;
        hadLunch = true;
        st = startTimeFor(m, t + d);
        if (st === null) continue;
      }
      const e = st + stayMin(m, ctx.input);
      const next = pre ? pre.zone! : eveningPick ? eveningPick.zone! : endZone;
      if (e + driveTime(m.zone!, next).normal > (eveningPick ? (showDinner ? eveningStart - showDinner : eveningStart + 15) - preMinutes - companionMinutes(eveningPick) : limit + 60)) continue;
      if (driveTotal + d + driveTime(m.zone!, endZone).normal > driveCap + 30) continue;
      pushDrive(m.zone!, T('toSpot', { spot: m.id }), m);
      const s2 = Math.max(t, st);
      items.push({ kind: 'spot', start: s2, end: s2 + stayMin(m, ctx.input), title: m.name, spotId: m.id, zone: m.zone, blogUrl: m.blogUrl });
      ctx.used.add(m.id);
      countKind(m, ctx);
      t = s2 + stayMin(m, ctx.input);
    }
    // 白天跑到夕陽餐廳附近了（例：去金巴蘭做 SPA）：傍晚就在那裡吃夕陽晚餐（站長 2026-12-21）
    if (!pre && !(eveningPick && (isSunsetMeal(eveningPick) || ctx.input.mustSpotIds?.includes(eveningPick.id)))) {
      const sm = tripPlannerSpots.find((x) => isSunsetMeal(x) && !!x.zone && !ctx.used.has(x.id) && suitable(x, ctx.input) && !closedOn(x, ctx.weekday)
        && driveTime(zone, x.zone).normal <= 20 && t + driveTime(zone, x.zone).normal <= SUNSET_SEAT_BY);
      if (sm) eveningPick = sm;
    }
    // 親子、長輩：3 小時以上的大景點（動物園、水上樂園）算兩站，一天別塞太滿
    stops += (ctx.input.companion === 'family' || ctx.input.companion === 'elderly') && best.s.durationHours >= 3 ? 2 : 1;
  }

  if (!hadLunch && t >= hm(12) && t < hm(15)) {
    items.push({ kind: 'meal', start: t, end: t + 60, ...T('lunch'), zone });
    t += 60;
  }

  // 白天排完離傍晚還很久、又不在飯店附近：先回飯店休息
  const restUntil = pre
    ? eveningWindowOf(eveningPick!)![0] - preMinutes - driveTime(opts.hotelZone, pre.zone!).normal
    : eveningPick ? eveningWindowOf(eveningPick)![0] - driveTime(opts.hotelZone, eveningPick.zone!).normal - (!isMeal(eveningPick) && eveningWindowOf(eveningPick)![0] >= hm(19) ? 90 : 0) : ctx.pace.dinner;
  // 傍晚要去的地方跟飯店不同方向（例：庫塔 → 回水明漾飯店 → 金巴蘭）：不回頭，直接往下一站（站長 2026-12-21）
  const nextZone = pre ? pre.zone! : eveningPick ? eveningPick.zone! : opts.hotelZone;
  const detour = nextZone === opts.hotelZone ? 0 : driveTime(zone, opts.hotelZone).normal + driveTime(opts.hotelZone, nextZone).normal - driveTime(zone, nextZone).normal;
  if (!opts.skipDinner && !opts.hardEnd && detour <= 25 && restUntil - t - (zone === opts.hotelZone ? 0 : driveTime(zone, opts.hotelZone).normal) >= 90) {
    pushDrive(opts.hotelZone, T('backHotelRest'));
    items.push({ kind: 'hotel', start: t, end: Math.max(t, restUntil), ...T('rest'), zone: opts.hotelZone });
    t = Math.max(t, restUntil);
  }

  if (pre) {
    // 綁定的前一站：抓好時間，結束後剛好接傍晚主角
    const d = drive(zone, pre.zone!, t).minutes;
    const s0 = Math.max(t + d, eveningWindowOf(eveningPick!)![0] - preMinutes);
    if (startTimeFor(pre, s0) !== null) {
      pushDrive(pre.zone!, T('toSpot', { spot: pre.id }), pre);
      const s = Math.max(t, s0);
      items.push({ kind: 'spot', start: s, end: s + pre.durationHours * 60, title: pre.name, spotId: pre.id, zone: pre.zone, blogUrl: pre.blogUrl });
      ctx.used.add(pre.id);
      t = s + pre.durationHours * 60;
    }
  }

  // 夕陽餐廳 16:30 前要入座：趕不到（例如下午才抵達）就不排，改在附近吃晚餐（站長 2026-12-21）
  if (eveningPick && isSunsetMeal(eveningPick) && t + driveTime(zone, eveningPick.zone!).normal > SUNSET_SEAT_BY + 30) eveningPick = undefined;
  if (eveningPick) {
    const d = { ...drive(zone, eveningPick.zone!, t), minutes: legMin(eveningPick.zone!, eveningPick) };
    const [lo, hi] = eveningWindowOf(eveningPick)!;
    const arrive = t + d.minutes;
    const start = arrive <= hi ? Math.max(arrive, lo) : null;
    const back = peakMinutes(eveningPick.zone!, endZone);
    // 晚餐類（例如龍蝦先生）本來就吃到 20 點多，回飯店時間放寬一點
    // 晚上 7 點以後的表演要先吃晚餐：來不及吃（例如 19:00 才入住）就不排表演
    const showNeedsDinner = start !== null && !isMeal(eveningPick) && start >= hm(19);
    // 勾了夜生活：夜店、酒吧可以玩到午夜
    // 必去的晚上行程（例：火舞）：回飯店晚一點也排，頁面會提醒比較累
    const latest = lateNight(eveningPick, ctx.input) ? hm(24) : limit + (ctx.input.mustSpotIds?.includes(eveningPick.id) ? 120 : isMeal(eveningPick) ? 90 : 30);
    const tooMuchDriving = driveTotal + d.minutes + back > driveCap + 30;
    if (start !== null && !tooMuchDriving && start + eveningPick.durationHours * 60 + back <= latest && !(showNeedsDinner && start - t < 75)) {
      // 晚上 7 點以後的表演：先吃晚餐（同一組有餐廳就吃那裡）
      if (!isMeal(eveningPick) && start >= hm(19) && start - t >= 75) {
        const g = walkGroup(eveningPick);
        // 同組的餐廳要能在開演前吃完、走過去
        const cafeStart = (x: Spot) => startTimeFor(x, Math.max(t, start - x.durationHours * 60 - WALK_MINUTES));
        const cafe = g >= 0
          ? tripPlannerSpots.find((x) => walkGroup(x) === g && isMeal(x) && !!x.zone && !ctx.used.has(x.id) && !usedName(x, ctx) && suitable(x, ctx.input) && !closedOn(x, ctx.weekday) && (cafeStart(x) ?? Infinity) + 75 + WALK_MINUTES <= start)
          : undefined;
        const ms = cafe ? cafeStart(cafe)! : Math.max(t, start - 75 - 15);
        if (cafe) {
          pushDrive(cafe.zone!, T('toSpot', { spot: cafe.id }));
          // 時間緊就吃短一點（至少 75 分），一定要趕上開演
          const len = Math.min(cafe.durationHours * 60, start - WALK_MINUTES - ms);
          items.push({ kind: 'spot', start: ms, end: ms + len, title: cafe.name, spotId: cafe.id, zone: cafe.zone, blogUrl: cafe.blogUrl });
          ctx.used.add(cafe.id);
          t = ms + len;
        } else {
          // 先到表演附近再吃，免得吃完塞車趕不上開演
          pushDrive(eveningPick.zone!, T('toArea', { zone: eveningPick.zone! }));
          const s2 = Math.max(t, ms);
          items.push({ kind: 'meal', start: s2, end: s2 + 75, ...T('dinner'), zone, note: L(SHOW_DINNER_NOTE), noteKey: 'showDinner' });
          t = s2 + 75;
        }
      }
      pushDrive(eveningPick.zone!, T('toSpot', { spot: eveningPick.id }), eveningPick);
      const s = Math.max(t, start);
      const e = s + eveningPick.durationHours * 60;
      items.push({ kind: 'spot', start: s, end: e, title: eveningPick.name, spotId: eveningPick.id, zone: eveningPick.zone, blogUrl: eveningPick.blogUrl });
      ctx.used.add(eveningPick.id);
      countKind(eveningPick, ctx);
      t = e;
      if (!isMeal(eveningPick) && t < hm(20)) {
        items.push({ kind: 'meal', start: t, end: t + 75, ...T('dinner'), zone });
        t += 75;
      }
    } else if (t <= hm(20, 30)) {
      // 傍晚主角排不進（例如晚上才入住）：還是要吃晚餐，在附近吃
      const s = Math.max(t, ctx.pace.dinner);
      items.push({ kind: 'meal', start: s, end: s + 75, ...T('dinner'), zone, note: zone === opts.hotelZone ? L('在飯店附近吃') : L('在附近吃'), ...(zone === opts.hotelZone ? { noteKey: 'nearHotel' as const } : {}) });
      t = s + 75;
    }
  } else if (!opts.skipDinner && t <= hm(20, 30)) {
    // 京打馬尼那一組玩完還不到晚餐時間：先回飯店那一帶再吃，不在山上等到 17:30（站長 2026-12-22）
    const farBundle = items.some((i) => i.kind === 'spot' && i.spotId && bundleOf(spotById[i.spotId])) && zone !== opts.hotelZone
      && t + driveTime(zone, opts.hotelZone).normal <= hm(19, 30) && t < hm(17, 30);
    if (farBundle) pushDrive(opts.hotelZone, T('backNearHotel'));
    items.push({ kind: 'meal', start: Math.max(t, ctx.pace.dinner), end: Math.max(t, ctx.pace.dinner) + 75, ...T('dinner'), zone, ...(farBundle ? { note: L('在飯店附近吃'), noteKey: 'nearHotel' as const } : {}) });
    t = Math.max(t, ctx.pace.dinner) + 75;
  }

  return { items, zone, t, drive: driveTotal };
}

/**
 * 專程去 Ann Spa／龍蝦先生那一帶的一天（站長 2026-12-22），整天都在那一帶：
 * 龍蝦先生：早上附近景點 → 11:30 龍蝦先生當午餐 → 下午附近景點 → 晚餐在努沙杜瓦（五星大餐）
 * Ann Spa：早上附近景點 → 午餐 → 13:00 左右做 SPA → 夕陽 Rock Bar／金巴蘭海鮮
 */
function anchorDayRoute(ctx: DayCtx, a: Spot, hotel: ZoneId, away: Set<RegionId>): { items: TimelineItem[]; zone: ZoneId; t: number; drive: number } {
  const focus = a.zone!;
  const base = { hotelZone: hotel, focus, radius: AREA_MIN, stayInArea: true, away, noLunch: true } as const;
  // 後台設成只能晚上去的餐廳：白天在那一帶玩，晚餐吃它
  if (isMeal(a) && !fitsSlot(a, hm(11, 30))) {
    const r = routeDay(ctx, { ...base, noLunch: false, startZone: hotel, t: ctx.pace.start, maxStops: ctx.pace.maxStops, skipDinner: true, hardEnd: hm(17, 30) });
    const items = [...r.items];
    let zone = r.zone, t = r.t, driveTotal = r.drive;
    if (zone !== focus) {
      const d = drive(zone, focus, t);
      items.push({ kind: 'drive', start: t, end: t + d.minutes, ...T('toSpot', { spot: a.id }), peak: d.peak, zone: focus });
      t += d.minutes; driveTotal += d.minutes; zone = focus;
    }
    const start = Math.max(t, hm(18));
    items.push({ kind: 'spot', start, end: start + stayMin(a, ctx.input), title: a.name, spotId: a.id, zone: focus, blogUrl: a.blogUrl, note: a.notes });
    ctx.used.add(a.id);
    return { items, zone, t: start + stayMin(a, ctx.input), drive: driveTotal };
  }
  const lunchSpot = isMeal(a);
  // 早上：附近玩到中午前（超過的、順手排的餐都不要）
  const cutoff = lunchSpot ? hm(11, 30) : hm(12);
  const m = routeDay(ctx, { ...base, startZone: hotel, t: ctx.pace.start, maxStops: 2, hardEnd: cutoff - 15, skipDinner: true });
  const items: TimelineItem[] = [];
  let zone = hotel, t = ctx.pace.start, driveTotal = 0;
  let pending: TimelineItem[] = [];
  for (const it of m.items) {
    if (it.kind === 'drive') { pending.push(it); continue; }
    if (it.kind !== 'spot' || it.end > cutoff + 15) { if (it.spotId) ctx.used.delete(it.spotId); pending = []; continue; }
    items.push(...pending, it);
    driveTotal += pending.reduce((n, x) => n + x.end - x.start, 0);
    pending = [];
    zone = it.zone ?? zone; t = it.end;
  }
  const leg = (to: ZoneId, label: Lbl) => {
    if (to === zone) return;
    const d = drive(zone, to, t);
    items.push({ kind: 'drive', start: t, end: t + d.minutes, ...label, peak: d.peak, zone: to });
    t += d.minutes; driveTotal += d.minutes; zone = to;
  };
  if (!lunchSpot) {
    leg(focus, T('toMeal', { zone: focus, meal: 'lunch' }));
    const ls = Math.max(t, hm(11, 45));
    items.push({ kind: 'meal', start: ls, end: ls + 60, ...T('lunch'), zone });
    t = ls + 60;
  }
  leg(focus, T('toSpot', { spot: a.id }));
  const open = a.openTime ? hm(Number(a.openTime.slice(0, 2)), Number(a.openTime.slice(3, 5))) : 0;
  const start = Math.max(t, lunchSpot ? hm(11, 30) : t, open);
  const len = stayMin(a, ctx.input);
  items.push({ kind: 'spot', start, end: start + len, title: a.name, spotId: a.id, zone: focus, blogUrl: a.blogUrl, note: a.notes });
  ctx.used.add(a.id);
  t = start + len;
  const r = routeDay(ctx, { ...base, startZone: zone, t, maxStops: lunchSpot ? 1 : 0, skipDinner: lunchSpot });
  if (!lunchSpot) return { items: [...items, ...r.items], zone: r.zone, t: r.t, drive: driveTotal + r.drive };
  // 龍蝦先生日的晚餐：留在努沙杜瓦吃五星大餐（站長 2026-12-22）
  items.push(...r.items);
  zone = r.zone; t = r.t; driveTotal += r.drive;
  const dinner = tripPlannerSpots
    .filter((x) => x.zone && isMeal(x) && x.id !== a.id && !ALWAYS_TRY.includes(x.id) && !DAY_MEAL.test(x.name) && !ctx.used.has(x.id) && !hiddenNearby.has(x.id) && suitable(x, ctx.input) && !closedOn(x, ctx.weekday)
      && driveTime(focus, x.zone).normal <= AREA_MIN && (x.allowedTimes?.includes('evening') ?? true))
    .sort((x, y) => Number(isFeatured(y)) - Number(isFeatured(x)) || interestScore(y, ctx.input) - interestScore(x, ctx.input))[0];
  const dz = dinner?.zone ?? focus;
  leg(dz, dinner ? T('toSpot', { spot: dinner.id }) : T('toMeal', { zone: dz, meal: 'dinner' }));
  const ds = Math.max(t, hm(18));
  if (dinner) {
    items.push({ kind: 'spot', start: ds, end: ds + stayMin(dinner, ctx.input), title: dinner.name, spotId: dinner.id, zone: dz, blogUrl: dinner.blogUrl, note: dinner.notes });
    ctx.used.add(dinner.id);
    t = ds + stayMin(dinner, ctx.input);
  } else {
    items.push({ kind: 'meal', start: ds, end: ds + 90, ...T('dinner'), zone: dz, note: L('在努沙杜瓦的五星飯店吃晚餐') });
    t = ds + 90;
  }
  return { items, zone, t, drive: driveTotal };
}

/** 一日遊要去哪：在可達範圍內，挑「附近好景點最多」的小區 */
function pickFocusZone(ctx: DayCtx, hotelZone: ZoneId, otherStays: Set<RegionId>): ZoneId {
  // 別晚會住的區，留到住那裡的日子玩，不要從這區專程跑回去（例：烏布 → 長谷，住長谷那天不排回烏布）
  const elsewhere = (s: Spot) => otherStays.has(s.region) || (!!s.zone && !!ZONES[s.zone].region && otherStays.has(ZONES[s.zone].region!));
  // 使用者勾的景點還沒排：優先去那裡（單程上限放寬 20 分）
  const cands = (ctx.input.mustSpotIds ?? [])
    .map((id) => spotById[id])
    .filter((s): s is Spot => !!s && !!s.zone && !s.isFullDay && !isDayTour(s) && !ctx.used.has(s.id) && suitable(s, ctx.input) && !elsewhere(s) && !closedOn(s, ctx.weekday))
    // 已經專程去過一次還是排不進的，不要每天都往那裡跑，把日子讓給其他必去景點
    .filter((s) => !ctx.focusTried?.has(s.id))
    .map((s) => ({ s, m: driveTime(hotelZone, s.zone!).normal }))
    // 使用者勾的必去：再遠（例：庫塔去京打馬尼 2 小時）也專程排一天
    .filter((x) => x.m <= ctx.pace.maxReach + 60);
  // 先去「指定景點最多」的那一帶（例：住水明漾、勾了一堆烏布景點 → 整天排烏布），同樣多再挑近的
  const cluster = (x: { s: Spot }) => cands.filter((y) => driveTime(x.s.zone!, y.s.zone!).normal <= 35).length;
  const must = cands.sort((x, y) => cluster(y) - cluster(x) || x.m - y.m)[0];
  if (must) { (ctx.focusTried ??= new Set()).add(must.s.id); return must.s.zone!; }
  // Ann Spa、龍蝦先生還沒排：今天就到那一帶玩（之後會住那一帶的話留到那幾天），整天排在附近（站長 2026-12-22）
  const anchor = ALWAYS_TRY.map((id) => spotById[id])
    .filter((s): s is Spot => !!s && !!s.zone && !ctx.used.has(s.id) && !hiddenNearby.has(s.id) && suitable(s, ctx.input) && !elsewhere(s) && !closedOn(s, ctx.weekday) && !ctx.focusTried?.has(s.id))
    .map((s) => ({ s, m: driveTime(hotelZone, s.zone!).normal }))
    .filter((x) => x.m <= ANCHOR_REACH)
    // 別晚住的區離那家店更近（住水明漾、之後住金巴蘭）：留到住那裡的日子
    .filter((x) => ![...otherStays].some((rg) => driveTime(homeZone(rg), x.s.zone!).normal + 10 < x.m))
    .sort((a, b) => a.m - b.m)[0];
  if (anchor) { (ctx.focusTried ??= new Set()).add(anchor.s.id); return anchor.s.zone!; }
  // 住的地方附近還有夠多可玩的：就在附近玩，不為了填一站專程跑去別區（烏布日跑去沙努爾看海龜）
  if (poolNear(hotelZone, 35, ctx).filter((s) => !isMeal(s) && !elsewhere(s)).length >= ctx.pace.maxStops + 2) return hotelZone;
  let best: { z: ZoneId; v: number } = { z: hotelZone, v: -Infinity };
  for (const z of Object.keys(ZONES) as ZoneId[]) {
    if (z === 'airport' || z.includes(':')) continue;
    const zr = ZONES[z].region;
    if (zr && otherStays.has(zr)) continue;
    const reach = driveTime(hotelZone, z).normal;
    if (z !== hotelZone && reach > ctx.pace.maxReach) continue;
    const top = poolNear(z, 35, ctx)
      .filter((s) => !isMeal(s))
      .map((s) => interestScore(s, ctx.input))
      .sort((a, b) => b - a)
      .slice(0, 3);
    if (top.length === 0) continue;
    // 來回車程越長扣越多：寧可在住宿附近玩
    const v = top.reduce((a, b) => a + b, 0) - (z === hotelZone ? 0 : reach / 12);
    if (v > best.v) best = { z, v };
  }
  return best.z;
}

const WEEKDAY = ['日', '一', '二', '三', '四', '五', '六'];

function dateLabel(start: string | undefined, offset: number): string | undefined {
  if (!start) return undefined;
  const d = new Date(`${start}T00:00:00`);
  if (Number.isNaN(d.getTime())) return undefined;
  d.setDate(d.getDate() + offset);
  return L('{m}/{d}（{w}）', { m: d.getMonth() + 1, d: d.getDate(), w: L(WEEKDAY[d.getDay()]) });
}

const ARRIVAL_LAND: Record<FlightTime, number> = { am: hm(10, 30), pm: hm(15), eve: hm(20) };
const DEPARTURE_FLY: Record<FlightTime, number> = { am: hm(10), pm: hm(15), eve: hm(21) };

function sumDrive(items: TimelineItem[]): number {
  return items.filter((i) => i.kind === 'drive').reduce((n, i) => n + (i.end - i.start), 0);
}

function backToHotel(items: TimelineItem[], from: ZoneId, hotel: ZoneId, t: number, region: RegionId): void {
  if (from === hotel) return;
  const d = drive(from, hotel, t);
  items.push({ kind: 'drive', start: t, end: t + d.minutes, ...T('backHotel', { region }), peak: d.peak, zone: hotel });
}

function dayTitle(items: TimelineItem[], fallback: string): string {
  // 地名只用大區（label）；同一區就補上前兩個景點名
  const spots = items.filter((i) => i.kind === 'spot' && i.zone);
  const areas = [...new Set(spots.map((i) => zoneLabel(i.zone!)))].slice(0, 2);
  if (!areas.length) return fallback;
  if (areas.length > 1) return areas.join(L('＋'));
  const names = spots.map(itemLabel).slice(0, 2).join(L('、'));
  return L('{area}：{names}', { area: areas[0], names });
}

/**
 * 目前的標題：使用者刪除、加入、移動景點後要跟著變。
 * 一般日依現在的景點重算；排了一日遊就用一日遊的名稱；抵達、換區、回程、離島日維持原標題。
 */
export function currentDayTitle(day: PlannedDay): string {
  if (isNyepiDay(day)) return L('寧靜日・整天留在飯店');
  if (day.type === 'move' && day.hotelRegion) {
    const t = day.items.find((i) => i.kind === 'spot' && isDayTour(i.spotId ? spotById[i.spotId] : undefined));
    if (t) return L('{name}・晚上入住{region}', { name: itemLabel(t), region: REGION_INFO[day.hotelRegion].label });
  }
  if (day.type !== 'normal') return day.title;
  const tour = day.items.find((i) => i.kind === 'spot' && isDayTour(i.spotId ? spotById[i.spotId] : undefined));
  if (tour) return tour.title;
  const region = day.hotelRegion ? REGION_INFO[day.hotelRegion].label : day.title;
  return dayTitle(day.items.filter((i) => !i.spotId || !isSouvenir(i)), region);
}

/** 走路就到的一組（烏布皇宮、烏布市場、烏布水皇宮彼此步行 10 分內，站長 2026-12-19）：排到其中一個，其他的接著走過去 */
const WALK_GROUPS: RegExp[] = [/^烏布(皇宮|市場|水皇宮)/, /^(夕陽海鮮餐廳|金巴蘭海灘烤玉米)$/];
const WALK_MINUTES = 10;
const SHOW_DINNER_NOTE = '在表演附近吃，吃完走過去';
function walkGroup(s?: Spot): number {
  return s ? WALK_GROUPS.findIndex((re) => re.test(s.name)) : -1;
}
/** 同一個場地的不同體驗（白天參觀、園內餐廳、夜間表演）：一天只去一趟（實測報告 2026-12-19） */
const VENUES: RegExp[] = [/^烏布水皇宮/];
const sameVenue = (a: Spot, b: Spot) => VENUES.some((re) => re.test(a.name) && re.test(b.name));
/** 勾了夜生活：夜店、酒吧排在晚上，可以晚回飯店 */
const lateNight = (s: Spot, input: TripInput) => input.interests.includes('night') && NIGHTLIFE.test(s.name) && !PREFER_DAY.test(s.name);
/** 同組裡白天參觀的（不含用餐、夜間表演） */
const isWalkSight = (s: Spot) => walkGroup(s) >= 0 && !isMeal(s) && !s.allowedTimes?.every((x) => x === 'evening' || x === 'sunset');

/** 綁在一起排的景點：下午先去前一個，傍晚接著看後一個（烏魯瓦圖廟 → 火舞，站長 2026-12-19） */
const PAIRED: Record<string, string> = { ul_kecak: 'ul_temple' };
/** 停留分鐘數；長輩的火山咖啡只待 1 小時，京打馬尼那天才不會太晚回飯店（站長 2026-12-22） */
function stayMin(s: Spot, input?: TripInput): number {
  if (input?.companion === 'elderly' && /^火山咖啡$/.test(s.name)) return Math.min(60, Math.round(s.durationHours * 60));
  return Math.round(s.durationHours * 60);
}
/** 京打馬尼一整組那天最晚幾點出發（長輩平常 09:30 才出門） */
const BUNDLE_EARLY_START = hm(8, 30);
/** 同一趟一起去的（京打馬尼：松根遊輪＋火山咖啡＋溫泉樂園，排到任何一個，另外兩個也一起排，站長 2026-12-22） */
const BUNDLES: { together: RegExp[]; ifTime: RegExp[] }[] = [
  { together: [/^火山咖啡$/, /松根遊輪/, /溫泉(水上)?樂園/], ifTime: [] },
];
function bundleOf(s?: Spot) {
  return s ? BUNDLES.find((b) => [...b.together, ...b.ifTime].some((re) => re.test(s.name))) : undefined;
}
/** 同一組的其他景點（先必去的、再有時間才去的） */
function bundleMates(s: Spot): Spot[] {
  const b = bundleOf(s);
  if (!b) return [];
  const find = (re: RegExp) => tripPlannerSpots.find((x) => x !== s && re.test(x.name) && !!x.zone);
  // 先去比較早關門的（溫泉樂園 18:00 關，火山咖啡沒有關門時間）：才排得完一整組
  const lastStart = (x: Spot) => Math.max(...windowsOf(x).map(([, hi]) => hi), 0);
  const together = b.together.filter((re) => !re.test(s.name)).map(find).filter((x): x is Spot => !!x).sort((x, y) => lastStart(x) - lastStart(y));
  return [...together, ...b.ifTime.map(find).filter((x): x is Spot => !!x)];
}
/** 排到 A 就順便排 B，算步行（金巴蘭夕陽海鮮餐廳 → 海灘烤玉米，站長 2026-12-21） */
const COMPANIONS: [RegExp, RegExp][] = [[/^夕陽海鮮餐廳$/, /^金巴蘭海灘烤玉米$/]];
/** 晚上那站綁了 B：白天要先留 B 的時間（停留＋步行），夕陽位才趕得上 */
function companionMinutes(s?: Spot | null): number {
  const pair = s ? COMPANIONS.find(([a]) => a.test(s.name)) : undefined;
  const mate = pair ? tripPlannerSpots.find((x) => pair[1].test(x.name) && !!x.zone) : undefined;
  return mate ? Math.round(mate.durationHours * 60) + WALK_MINUTES : 0;
}
/** 這天有 A、還沒有 B：把 B 插在 A 前面或後面，選提醒最少的；兩邊都會多出提醒就不加 */
export function attachCompanions(day: PlannedDay, allDays: PlannedDay[], input: TripInput): PlannedDay {
  let out = day;
  for (const [a, b] of COMPANIONS) {
    const at = out.items.findIndex((i) => i.kind === 'spot' && !!i.spotId && a.test(spotById[i.spotId]?.name ?? ''));
    if (at < 0) continue;
    const mate = tripPlannerSpots.find((x) => b.test(x.name) && !!x.zone);
    if (!mate || !suitable(mate, input) || closedOn(mate, weekdayOf(input, out.dayNumber))) continue;
    if (allDays.some((d) => d.items.some((i) => i.spotId === mate.id)) || out.items.some((i) => i.spotId === mate.id)) continue;
    const item: TimelineItem = { kind: 'spot', start: 0, end: Math.round(mate.durationHours * 60), title: mate.name, spotId: mate.id, zone: mate.zone, blogUrl: mate.blogUrl };
    const warn = (d: PlannedDay) => retimeDay(d, allDays, input).alerts.filter((x) => x.level !== 'info').length;
    const base = warn(out);
    const tries = [at, at + 1].map((k) => { const items = [...out.items]; items.splice(k, 0, item); const cand = { ...out, items }; return { cand, w: warn(cand) }; })
      .filter((x) => { const it = retimeDay(x.cand, allDays, input).items.find((i) => i.spotId === mate.id); return !!it && fitsSlot(mate, it.start); })
      .sort((x, y) => x.w - y.w);
    if (tries[0] && tries[0].w <= base) out = tries[0].cand;
  }
  return out;
}
const PAIR_OF: Record<string, string> = Object.fromEntries(Object.entries(PAIRED).flatMap(([a, b]) => [[a, b], [b, a]]));

export function buildItinerary(input: TripInput, stays: Stay[]): PlannedDay[] {
  // 「享受SPA」是泛指做 SPA：沒住長谷就換成住的區的 SPA，不專程跑去長谷（站長 2026-12-21）
  if (input.mustSpotIds?.includes('cg_spa2') && !stays.some((s) => s.region === 'canggu')) {
    const regions = new Set(stays.map((s) => s.region));
    const spa = INTEREST_SPOTS.spa!.map((id) => spotById[id]).filter((s): s is Spot => !!s && regions.has(s.region) && s.id !== 'u_singing' && suitable(s, input))
      .sort((x, y) => Number(isFeatured(y)) - Number(isFeatured(x)))[0];
    input = { ...input, mustSpotIds: input.mustSpotIds.filter((id) => id !== 'cg_spa2').concat(spa && !input.mustSpotIds.includes(spa.id) ? [spa.id] : []) };
  }
  // 勾了其中一個，另一個也一起排
  const must = input.mustSpotIds ?? [];
  const bundled = must.flatMap((id) => { const s = spotById[id]; const b = bundleOf(s); return s && b ? tripPlannerSpots.filter((x) => x !== s && b.together.some((re) => re.test(x.name)) && suitable(x, input)).map((x) => x.id) : []; });
  const extra = [...must.map((id) => PAIR_OF[id]), ...bundled].filter((id, k, a) => id && !must.includes(id) && spotById[id] && a.indexOf(id) === k);
  if (extra.length) input = { ...input, mustSpotIds: [...must, ...extra] };
  const ctx: DayCtx = { input, pace: paceOf(input.companion), used: new Set() };
  // 每晚住哪
  const nightRegion: RegionId[] = stays.flatMap((s) => Array(s.nights).fill(s.region));
  const days: PlannedDay[] = [];

  for (let i = 0; i < input.days; i++) {
    const dayNumber = i + 1;
    ctx.weekday = weekdayOf(input, dayNumber);
    ctx.usedBefore = new Set(ctx.used);
    const tonight = nightRegion[i];
    const lastNight = i > 0 ? nightRegion[i - 1] : undefined;
    const items: TimelineItem[] = [];
    const notes: string[] = [];
    let type: PlannedDay['type'] = 'normal';
    let focus: ZoneId;
    let title: string;

    if (i === 0) {
      // ── 抵達日 ──
      type = 'arrival';
      const hotel = homeZone(tonight);
      const land = ARRIVAL_LAND[input.arrival];
      items.push({ kind: 'flight', start: land, end: land + 60, ...T('arrive'), note: L('入境、領行李、換錢與 SIM 卡約 1 小時') });
      let t = land + 60;
      const d = drive(AIRPORT, hotel, t);
      items.push({ kind: 'drive', start: t, end: t + d.minutes, ...T('toHotel', { region: tonight }), peak: d.peak, zone: hotel });
      t += d.minutes;
      items.push({ kind: 'hotel', start: t, end: t + 45, ...T('checkin', { region: tonight }), zone: hotel, note: L(CHECKIN_NOTE), noteKey: 'checkinEarly' });
      t += 45;
      focus = hotel;
      if (t < hm(20)) {
        const r = routeDay(ctx, { startZone: hotel, hotelZone: hotel, t, focus: hotel, radius: 25, maxStops: t < hm(14) ? 2 : 1 });
        items.push(...r.items);
        if (r.items.some((x) => x.kind === 'drive')) backToHotel(items, r.zone, hotel, r.t, tonight);
      } else {
        notes.push(L('晚上才到，今天就好好休息。'));
      }
      title = L('抵達日・{region}', { region: REGION_INFO[tonight].label });
    } else if (i === input.days - 1) {
      // ── 回程日 ──
      type = 'departure';
      const region = lastNight!;
      const hotel = homeZone(region);
      const fly = DEPARTURE_FLY[input.departure];
      const toAirport = driveTimeTo(hotel, AIRPORT);
      // 國際線建議起飛前 3 小時到機場；路上用尖峰車程估，保守（進出長谷 ×2 只在尖峰時段出發才算）
      const airportMin = peakBefore(hotel, AIRPORT, fly - 180);
      const leaveHotel = fly - 180 - airportMin;
      focus = hotel;
      let t = paceOf(input.companion).start;
      const SHOP = souvenirMinutes();
      // 最後一天的伴手禮一律在庫塔買（站長 2026-12-05）：飯店 → 庫塔 → 機場，行李放車上
      const toShop = hotel === SOUVENIR_ZONE ? 0 : souvenirLegPeak(hotel, SOUVENIR_ZONE);
      const shopToAirport = driveTime(SOUVENIR_ZONE, AIRPORT).peak;
      const shopStart = fly - 180 - shopToAirport - SHOP;
      const leaveForShop = shopStart - toShop;
      const goShop = () => {
        if (toShop) items.push({ kind: 'drive', start: leaveForShop, end: shopStart, ...T(items.some((i) => i.kind === 'hotel') ? 'toShopKuta' : 'checkoutToShopKuta'), peak: true, zone: SOUVENIR_ZONE, note: L('行李放車上，買完直接去機場') });
        items.push(souvenirItem(SOUVENIR_ZONE, shopStart));
        items.push({ kind: 'drive', start: shopStart + SHOP, end: shopStart + SHOP + shopToAirport, ...T('toAirport'), peak: true, zone: AIRPORT, note: L('車程{drive}，已用尖峰時間估算', { drive: formatDrive(driveTime(SOUVENIR_ZONE, AIRPORT)) }) });
      };
      let shopped = false;
      if (leaveForShop - t >= 150) {
        items.push({ kind: 'hotel', start: t - 30, end: t, ...T('checkoutCar'), zone: hotel, note: L('包車的話行李整天放車上，最後在庫塔買完伴手禮直接去機場') });
        // 還有指定景點沒排、在飯店 60 分內：回程日也去（之後趕不上飛機會自動拿掉）
        const mustNear = (input.mustSpotIds ?? []).some((id) => !ctx.used.has(id) && spotById[id]?.zone && driveTime(hotel, spotById[id].zone!).normal <= 60);
        const r = routeDay(ctx, {
          startZone: hotel, hotelZone: hotel, t, focus: hotel, radius: mustNear ? 60 : 25,
          maxStops: leaveForShop - t >= 300 ? 2 : 1, hardEnd: leaveForShop - 15, skipDinner: true,
        });
        items.push(...r.items);
        t = r.t;
        // 回程日也要吃午餐：景點早早結束就在附近吃完再去庫塔
        if (!items.some((i) => isLunch(i)) && leaveForShop - Math.max(t, hm(11, 30)) >= 60) {
          const s = Math.max(t, hm(11, 30));
          items.push({ kind: 'meal', start: s, end: s + 60, ...T('lunch'), zone: r.zone });
          t = s + 60;
        }
        goShop();
        shopped = true;
      } else if (input.departure !== 'am') {
        // 伴手禮一律排在回程日、去機場前的最後一站（站長 2026-12-12）
        goShop();
        shopped = true;
        notes.push(L('時間只夠在去機場的路上，到庫塔買個伴手禮。'));
      } else {
        // 上午的班機：直接去機場，不排伴手禮（站長 2026-12-13）
        notes.push(L('上午的班機，今天直接前往機場；伴手禮可以在機場買。'));
      }
      if (!shopped) {
        const start = Math.max(leaveHotel, hm(4));
        items.push({ kind: 'drive', start, end: start + airportMin, ...T('toAirport'), peak: true, zone: AIRPORT, note: L('車程{drive}，已用尖峰時間估算', { drive: formatDrive(toAirport) }) });
      }
      items.push({ kind: 'flight', start: fly - 180, end: fly, ...T('flightOut'), note: L('國際線建議起飛前 3 小時抵達機場') });
      // 硬限制：重算後趕不上起飛前 3 小時，就從最後一個景點開始拿掉（實測報告 2026-12-19）
      for (let trimmed = false; ;) {
        const probe: PlannedDay = { dayNumber, type, title: '', focusZone: hotel, items, totalDriveMinutes: 0, notes: [] };
        const r = retimeDay(probe, [...days, probe], input);
        const late = r.alerts.some((a) => a.code === 'lateAirport');
        const k = items.map((x) => x.kind === 'spot' && !isSouvenir(x)).lastIndexOf(true);
        if (!late || k < 0) {
          if (trimmed) items.splice(0, items.length, ...r.items);
          break;
        }
        ctx.used.delete(items[k].spotId!);
        items.splice(k, 1);
        trimmed = true;
      }
      title = L('回程日・{region}出發', { region: REGION_INFO[region].label });
    } else if (OFFSHORE.has(tonight) || (lastNight && OFFSHORE.has(lastNight) && lastNight === tonight)) {
      // ── 離島 ──
      type = 'island';
      const boat = BOAT[tonight];
      let t = hm(7, 30);
      if (lastNight !== tonight) {
        const d = drive(homeZone(lastNight!), 'sanur', t);
        items.push({ kind: 'drive', start: t, end: t + d.minutes, ...T('checkoutToPier'), peak: d.peak });
        t += d.minutes + (portEarly(tonight) ? PORT_EARLY_MIN : 20);
        items.push({ kind: 'boat', start: t, end: t + (boat?.minutes ?? 45), title: boat ? L(boat.label) : L('搭快艇'), note: portEarly(tonight) ? L('{port}。海況不好會延誤，快艇票建議買有接駁的套票', { port: L(PORT_NOTE) }) : L('海況不好會延誤，快艇票建議買有接駁的套票'), portEarly: portEarly(tonight) });
        t += (boat?.minutes ?? 45);
      } else {
        t = hm(8, 30);
      }
      const onIsland = tripPlannerSpots.filter((s) => s.region === tonight && !ctx.used.has(s.id));
      // 使用者自己選了住離島，同行者標籤不合也要排；長輩則提醒行程較累
      const spot = onIsland.find((s) => suitable(s, input)) ?? onIsland[0];
      if (spot && !suitable(spot, input)) notes.push(L('離島道路顛簸、景點多要走階梯，長輩與小小孩請斟酌體力，可改為在飯店與海灘放鬆。'));
      if (spot) {
        items.push({ kind: 'spot', start: t + 15, end: t + 15 + Math.min(spot.durationHours, 7) * 60, title: spot.name, spotId: spot.id, blogUrl: spot.blogUrl, note: isIslandTour(spot) ? L('住在島上：島上包車或浮潛行程可以請飯店代訂') : spot.notes });
        ctx.used.add(spot.id);
      }
      focus = 'sanur';
      title = `${REGION_INFO[tonight].label}`;
    } else {
      const hotel = homeZone(tonight);
      if (lastNight && lastNight !== tonight) {
        // ── 換區日 ──
        type = 'move';
        let t = hm(10);
        let from: ZoneId = homeZone(lastNight);
        if (OFFSHORE.has(lastNight)) {
          const boat = BOAT[lastNight];
          if (portEarly(lastNight)) items.push({ kind: 'hotel', start: t - PORT_EARLY_MIN, end: t, ...T('checkoutPort'), zone: 'sanur', note: L(PORT_NOTE) });
          items.push({ kind: 'boat', start: t, end: t + (boat?.minutes ?? 45), ...T(portEarly(lastNight) ? 'boatBack' : 'checkoutBoatBack') });
          t += (boat?.minutes ?? 45) + 20;
          from = 'sanur';
        } else {
          items.push({ kind: 'hotel', start: t - 30, end: t, ...T('checkout', { region: lastNight }), zone: from });
        }
        // 順路景點：繞路不超過 30 分
        const direct = driveTime(from, hotel).normal;
        const moveFrom = from;
        const canStartSoon = (s: Spot) => {
          const arrive = t + driveTime(moveFrom, s.zone!).normal;
          const st = startTimeFor(s, arrive);
          return st !== null && st - arrive <= MAX_WAIT;
        };
        // 使用者勾的景點還沒排、又在剛離開的這區：換區當天上午先去（繞路 60 分內），免得之後要專程跑回來
        const detour = (s: Spot) => driveTime(moveFrom, s.zone!).normal + driveTime(s.zone!, hotel).normal - direct;
        const mustOnTheWay = (input.mustSpotIds ?? [])
          .map((id) => spotById[id])
          .filter((s): s is Spot => !!s && !!s.zone && !s.isFullDay && !isDayTour(s) && !ctx.used.has(s.id) && suitable(s, input) && !closedOn(s, ctx.weekday))
          .filter((s) => s.zone !== hotel && detour(s) <= 60 && canStartSoon(s))
          // 離新飯店越遠的越要今天去（例：東部 → 烏布，先去天空之門；聖泉寺住烏布時再去）
          .sort((a, b) => driveTime(b.zone!, hotel).normal - driveTime(a.zone!, hotel).normal || detour(a) - detour(b))[0];
        // 從沙努爾換區、又勾了離島一日遊：早上退房從碼頭出發，16:00 回來再去新飯店
        const islandTour = lastNight === 'sanur'
          ? (input.mustSpotIds ?? []).map((id) => spotById[id]).find((s) => isIslandTour(s) && !ctx.used.has(s.id) && !nightRegion.includes(s!.region))
          : undefined;
        if (islandTour) {
          items[items.length - 1] = { ...items[items.length - 1], ...earlyCheckout(islandTour) };
          items.push({ kind: 'spot', start: DAY_TOUR_START, end: DAY_TOUR_END, title: islandTour.name, spotId: islandTour.id, zone: 'sanur', blogUrl: islandTour.blogUrl, note: islandTour.notes });
          ctx.used.add(islandTour.id);
          t = DAY_TOUR_END;
        }
        const enRoute = islandTour ? undefined : mustOnTheWay ?? tripPlannerSpots
          .filter((s) => s.zone && !s.isFullDay && !isDayTour(s) && !isMeal(s) && !ctx.used.has(s.id) && suitable(s, input) && !kindFull(s, ctx) && !closedOn(s, ctx.weekday))
          .filter((s) => driveTime(from, s.zone!).normal + driveTime(s.zone!, hotel).normal <= direct + 30)
          .filter((s) => s.zone !== hotel && s.zone !== from)
          .filter((s) => {
            // 順路景點要能馬上玩：等開門（或等傍晚時段）超過 45 分就不排
            const arrive = t + driveTime(from, s.zone!).normal;
            const st = startTimeFor(s, arrive);
            return st !== null && st - arrive <= MAX_WAIT;
          })
          .sort((a, b) => interestScore(b, input) - interestScore(a, input))[0];
        if (enRoute && (enRoute === mustOnTheWay || interestScore(enRoute, input) > 0)) {
          const d1 = drive(from, enRoute.zone!, t);
          items.push({ kind: 'drive', start: t, end: t + d1.minutes, ...T('enRoute', { spot: enRoute.id }), peak: d1.peak, zone: enRoute.zone });
          t += d1.minutes;
          const st = startTimeFor(enRoute, t)!;
          items.push({ kind: 'spot', start: st, end: st + enRoute.durationHours * 60, title: enRoute.name, spotId: enRoute.id, zone: enRoute.zone, blogUrl: enRoute.blogUrl });
          ctx.used.add(enRoute.id);
          countKind(enRoute, ctx);
          t = st + enRoute.durationHours * 60;
          from = enRoute.zone!;
        }
        const d2 = drive(from, hotel, t);
        items.push({ kind: 'drive', start: t, end: t + d2.minutes, ...T('toHotel', { region: tonight }), peak: d2.peak, zone: hotel, note: L('換區車程{drive}', { drive: formatDrive(driveTimeTo(from, hotel)) }) });
        t += d2.minutes;
        items.push({ kind: 'hotel', start: t, end: t + 45, ...T('checkin', { region: tonight }), zone: hotel });
        t += 45;
        // 先只排新飯店同一小區（同區移動 10–15 分）；排不出任何景點才放寬到 30 分，免得換到庫塔卻跑去金巴蘭
        // 一日遊回來（一早 7 點多就出門）：親子、長輩晚上在飯店附近吃就好，不再加景點
        const tired = !!islandTour && (input.companion === 'family' || input.companion === 'elderly');
        let r = routeDay(ctx, { startZone: hotel, hotelZone: hotel, t, focus: hotel, radius: 15, maxStops: tired ? 0 : 2, simpleDinner: tired, keepRegion: tonight });
        if (!tired && !r.items.some((x) => x.kind === 'spot')) r = routeDay(ctx, { startZone: hotel, hotelZone: hotel, t, focus: hotel, radius: 30, maxStops: 2, keepRegion: tonight });
        items.push(...r.items);
        if (r.items.some((x) => x.kind === 'drive')) backToHotel(items, r.zone, hotel, r.t, tonight);
        focus = hotel;
        title = L('換區・{region} → {region2}', { region: REGION_INFO[lastNight].label, region2: REGION_INFO[tonight].label });
      } else {
        // ── 一般日 ──
        const away = new Set(nightRegion.filter((x) => x !== tonight));
        // 勾了離島一日遊、住的地方離沙努爾碼頭近：直接排這天（09:00–16:00），晚上在飯店附近吃
        const island = nearPort(tonight)
          ? (input.mustSpotIds ?? []).map((id) => spotById[id]).find((s) => isIslandTour(s) && !ctx.used.has(s!.id) && !nightRegion.includes(s!.region))
          : undefined;
        if (island) {
          items.push({ kind: 'spot', start: DAY_TOUR_START, end: DAY_TOUR_END, title: island.name, spotId: island.id, zone: 'sanur', blogUrl: island.blogUrl, note: island.notes });
          ctx.used.add(island.id);
          backToHotel(items, 'sanur', hotel, DAY_TOUR_END, tonight);
          const back = DAY_TOUR_END + driveTime('sanur', hotel).normal;
          const s = Math.max(back + 30, hm(18, 30));
          items.push({ kind: 'hotel', start: back, end: s - 15, ...T('restBack'), zone: hotel });
          items.push({ kind: 'meal', start: s, end: s + 75, ...T('dinner'), zone: hotel, note: L('一日遊回來，在飯店附近吃') });
          title = spotLabel(island.id, island.name);
        } else {
        focus = pickFocusZone(ctx, hotel, away);
        const reach = driveTime(hotel, focus).normal;
        // 專程去 Ann Spa／龍蝦先生那一帶的日子：就在那一帶玩、吃（努沙杜瓦日不再跑金巴蘭）
        const anchorId = ALWAYS_TRY.find((id) => spotById[id]?.zone === focus && !ctx.used.has(id));
        const r = anchorId
          ? anchorDayRoute(ctx, spotById[anchorId], hotel, away)
          : routeDay(ctx, {
              startZone: hotel, hotelZone: hotel, t: ctx.pace.start, focus, radius: 35, maxStops: ctx.pace.maxStops, away,
            });
        items.push(...r.items);
        backToHotel(items, r.zone, hotel, r.t, tonight);
        if (focus !== hotel && reach >= 60) {
          const firstItem = items.find((i) => i.kind === 'spot' && i.zone === focus);
          const where = firstItem ? itemLabel(firstItem) : zoneLabel(focus);
          notes.push(L('今天是一日遊：從飯店到{where}單程{drive}，建議包車。', { where, drive: formatDrive(driveTime(hotel, focus)) }));
        }
        title = dayTitle(items, REGION_INFO[tonight].label);
        }
      }
    }

    const totalDriveMinutes = sumDrive(items);
    if (totalDriveMinutes >= 180) notes.push(L('今天坐車合計約 {t}。', { t: formatMinutes(totalDriveMinutes) }));

    days.push({
      dayNumber,
      dateLabel: dateLabel(input.startDate, i),
      type,
      title,
      hotelRegion: tonight,
      fromRegion: type === 'move' ? lastNight : undefined,
      focusZone: focus,
      items,
      totalDriveMinutes,
      accommodation: tonight && tonight !== lastNight ? accommodationArticle(tonight) : undefined,
      notes,
    });
  }
  // 回程日排不下伴手禮：排到前一天（離島日除外）
  const last = days[days.length - 1];
  const prev = days[days.length - 2];
  if (last && prev && input.departure !== 'am' && !last.items.some(isSouvenir) && prev.hotelRegion && !prev.items.some((i) => i.kind === 'boat')) {
    const stops = prev.items.filter((i) => i.kind !== 'drive');
    const dinner = stops.findIndex((i) => isDinner(i));
    stops.splice(dinner >= 0 ? dinner : stops.length, 0, souvenirItem(homeZone(prev.hotelRegion), 0));
    const r = retimeDay({ ...prev, items: stops }, days, input);
    days[days.length - 2] = { ...prev, items: r.items, totalDriveMinutes: r.totalDriveMinutes };
  }
  // 上午的班機：回程日不排伴手禮，前一天先提醒
  if (last && prev && input.departure === 'am') {
    days[days.length - 2] = { ...prev, notes: [...(prev.notes ?? []), L('明天是上午的班機，伴手禮今天先買，或到機場再買。')] };
  }
  days.forEach((d, k) => { const x = attachCompanions(d, days, input); if (x !== d) { const rr = retimeDay(x, days, input); days[k] = { ...x, items: rr.items, totalDriveMinutes: rr.totalDriveMinutes }; } });
  for (const id of ALWAYS_TRY) fillAlwaysTry(days, id, input);
  preferRealMeals(days, input);
  applyNyepi(days, input);
  return days;
}

// ── 午餐、晚餐優先排真的餐廳（站長 2026-12-24）─────────────────────
// 泛用的「午餐／晚餐」和「庫塔美食」這類沒有地點的一餐：換成後台有座標、離上一站 25 分鐘內的餐廳（2026-12-24 由 30 改 25）。
// 找不到符合的（太遠、沒開、會讓那天太晚或多出警告）：用泛用的「午餐／晚餐」格子，「XX 美食」也換成泛用格子。
/** 沒有單一地點的「XX 美食」 */
const GENERIC_FOOD = /美食(推薦|\/咖啡廳)?$/;
/** 後台勾了「用餐」但其實是活動（樂園、購物、泳池、課程、海灘俱樂部…）：不拿來當一餐 */
const NOT_RESTAURANT = /動物園|Safari|水族|仙女園|泳池|Pool|Farm House|Bird Park|樂園|Park|Playground|GWK|神鷹|購物|Collection|Outlet|Mall|遊樂場|攀岩|Climb|高爾夫|課|Class|Cruise|郵輪|下午茶|Beach Club|海灘俱樂部|Dayclub|Kids Club|Cat Cafe|Social|Creative City|Fest|美食/i;
export const REAL_MEAL_MINUTES = 25;
/** 名稱寫明是餐廳的，就算也有「下午茶」「Pool」這類字也算 */
const RESTAURANT_WORD = /Restaurant|Resto\b|Kitchen|餐廳|料理|Cuisine|Grill/i;
const isRestaurant = (s: Spot) => isMeal(s) && !!s.zone && hasCoords(s.id) && !s.isFullDay && !isDayTour(s) && !isSunsetMeal(s)
  && s.durationHours <= 2.5 && (RESTAURANT_WORD.test(s.name) || !NOT_RESTAURANT.test(s.name)) && !/Cat Cafe|美食/i.test(s.name) && s.id !== SOUVENIR_ID;
/** 可以換成餐廳的一餐：泛用午餐、晚餐（看表演的晚餐、努沙杜瓦五星晚餐這種有特別安排的不動），或「XX 美食」 */
function genericMealRole(it: TimelineItem, input: TripInput): 'lunch' | 'dinner' | null {
  if (it.kind === 'meal' && (it.key === 'lunch' || it.key === 'dinner')) {
    if (it.noteKey === 'showDinner' || (it.note && it.noteKey !== 'nearHotel' && it.note !== L('在附近吃') && it.note !== L('一日遊回來，在飯店附近吃'))) return null;
    return it.key;
  }
  const s = it.kind === 'spot' && it.spotId ? spotById[it.spotId] : undefined;
  if (s && isMeal(s) && GENERIC_FOOD.test(s.name) && !input.mustSpotIds?.includes(s.id)) return mealRoleOf(it);
  return null;
}
function preferRealMeals(days: PlannedDay[], input: TripInput): void {
  const restaurants = tripPlannerSpots.filter((s) => isRestaurant(s) && !hiddenNearby.has(s.id) && suitable(s, input));
  if (!restaurants.length) return;
  const used = new Set(days.flatMap((d) => d.items.map((i) => i.spotId).filter(Boolean) as string[]));
  const bad = (r: RetimeResult) => r.alerts.filter((a) => a.level !== 'info').length;
  days.forEach((day, k) => {
    if (day.type === 'island' || day.items.some((i) => i.kind === 'boat')) return;
    const weekday = weekdayOf(input, day.dayNumber);
    // 畫面上會再理順一次午晚餐（normalizeMeals），用理順後的結果比較，才不會換了之後別的景點被擠到關門後
    const view = (d: PlannedDay) => retimeDay(normalizeMeals(d, days, input), days, input);
    const base = view(day);
    const baseEnd = base.items[base.items.length - 1]?.end ?? 0;
    let cur = day;
    for (let guard = 0; guard < 8; guard++) {
      const stops = cur.items.filter((i) => i.kind !== 'drive');
      const before = view(cur);
      let changed = false;
      for (let j = 0; j < stops.length && !changed; j++) {
        const it = stops[j];
        const role = genericMealRole(it, input);
        if (!role) continue;
        // 上一站在哪（第一站就從飯店算）
        const prevZone = stops.slice(0, j).reverse().find((x) => x.zone && x.kind !== 'flight')?.zone
          ?? (day.type === 'departure' ? (days[k - 1]?.hotelRegion ? homeZone(days[k - 1].hotelRegion!) : undefined) : day.hotelRegion ? homeZone(day.hotelRegion) : undefined);
        if (!prevZone) continue;
        const dayIds = stops.map((x) => x.spotId ?? '');
        const cands = restaurants
          .filter((s) => !used.has(s.id) && !closedOn(s, weekday) && !sameKindTaken(s, used) && !sameDayClash(s, dayIds))
          .map((s) => ({ s, m: driveTime(prevZone, s.zone!).normal }))
          .filter((c) => c.m <= REAL_MEAL_MINUTES)
          .sort((a, b) => Number(isFeatured(b.s)) - Number(isFeatured(a.s)) || a.m - b.m || interestScore(b.s, input) - interestScore(a.s, input) || a.s.id.localeCompare(b.s.id));
        for (const { s } of cands.slice(0, 8)) {
          const spotIt: TimelineItem = { kind: 'spot', start: it.start, end: it.start + stayMin(s, input), title: s.name, spotId: s.id, zone: s.zone, blogUrl: s.blogUrl };
          const next = { ...cur, items: stops.map((x) => (x === it ? spotIt : x)) };
          const rr = retimeDay(next, days, input);
          const stored = { ...next, items: rr.items, totalDriveMinutes: rr.totalDriveMinutes };
          const r = view(stored);
          const placed = r.items.find((x) => x.spotId === s.id);
          if (!placed || mealRoleOf(placed) !== role || !windowsOf(s).some(([lo, hi]) => placed.start >= lo && placed.start <= hi)) continue;
          // 真的在吃飯的時間：午餐 11:00–14:00 開始、晚餐 17:00 以後開始
          if (role === 'lunch' ? placed.start < hm(11) || placed.start > hm(14) : placed.start < hm(17)) continue;
          const end = r.items[r.items.length - 1]?.end ?? 0;
          // 不能讓那天太累：警告不能變多、回飯店不晚於 21:30（或不比原本晚）、來回多的車程不超過 75 分、全天坐車不超過 4.5 小時、晚餐不晚於 19:30
          if (bad(r) > bad(base) || (end > hm(21, 30) && end > baseEnd) || r.totalDriveMinutes - before.totalDriveMinutes > 75
            || (r.totalDriveMinutes > 270 && r.totalDriveMinutes > before.totalDriveMinutes) || mealPenalty(r.items) - mealPenalty(before.items) > 300) continue;
          cur = stored;
          used.add(s.id);
          changed = true;
          break;
        }
        // 25 分鐘內沒有餐廳：「XX 美食」改成泛用的午餐／晚餐格子（區域照原本那一區，畫面上會連到那一區的美食攻略）
        if (!changed && it.kind === 'spot' && it.spotId) {
          const sp = spotById[it.spotId];
          const zone = (sp && baseZoneOf(sp)) ?? it.zone;
          const meal: TimelineItem = { kind: 'meal', start: it.start, end: it.start + (role === 'lunch' ? 60 : 75), ...T(role), zone };
          const next = { ...cur, items: stops.map((x) => (x === it ? meal : x)) };
          const rr = retimeDay(next, days, input);
          const stored = { ...next, items: rr.items, totalDriveMinutes: rr.totalDriveMinutes };
          if (bad(view(stored)) <= bad(base)) { cur = stored; changed = true; }
        }
      }
      if (!changed) break;
    }
    if (cur !== day) days[k] = cur;
  });
}

/** 寧靜日的固定行程：整天在飯店，午晚餐在飯店吃 */
function nyepiItems(z: ZoneId): TimelineItem[] {
  return [
    { kind: 'hotel', start: hm(8), end: hm(12), ...T('nyepi'), zone: z, note: L('06:00 起 24 小時全島不能出門，飯店可以照常使用，晚上要拉上窗簾、不開大燈') },
    { kind: 'meal', start: hm(12), end: hm(13), ...T('lunch'), zone: z, note: L('在飯店裡吃（寧靜日飯店會供餐）') },
    { kind: 'hotel', start: hm(13), end: hm(18, 30), ...T('nyepi'), zone: z },
    { kind: 'meal', start: hm(18, 30), end: hm(19, 45), ...T('dinner'), zone: z, note: L('在飯店裡吃（寧靜日飯店會供餐）') },
  ];
}

/** 寧靜日那天整天留在飯店（飯店會供餐）；前一晚有 Ogoh-ogoh 遊行。換區、抵達、回程碰到寧靜日在第 2 步就會警告 */
function applyNyepi(days: PlannedDay[], input: TripInput) {
  const n = nyepiDayNumber(input);
  if (!n) return;
  const k = n - 1, d = days[k];
  if (!d) return;
  if ((d.type === 'normal' || d.type === 'island') && d.hotelRegion) {
    const z = homeZone(d.hotelRegion);
    const items = nyepiItems(z);
    days[k] = { ...d, type: 'normal', title: L('寧靜日・整天留在飯店'), focusZone: z, items, totalDriveMinutes: 0, notes: [...d.notes, L('寧靜日（Nyepi）全島停擺：機場關閉、不能上街，也不能開車，請提前把要買的東西買好。')] };
  }
  const prev = days[k - 1];
  if (prev && prev.type !== 'departure') days[k - 1] = { ...prev, notes: [...prev.notes, L('今晚是寧靜日前夕，各村有 Ogoh-ogoh 遊行，值得一看；部分道路管制，車程可能變長。明天整天不能出門，要買的東西今天先買好。')] };
}

/** ALWAYS_TRY 的店家還沒排到：找一天補進去（離那天住的飯店近的先試，警告不能變多） */
function fillAlwaysTry(days: PlannedDay[], id: string, input: TripInput): void {
  const spot = spotById[id];
  if (!spot?.zone || hiddenNearby.has(id) || !suitable(spot, input)) return;
  if (days.some((d) => d.items.some((i) => i.spotId === id))) return;
  const bad = (d: PlannedDay) => retimeDay(d, days, input).alerts.filter((a) => a.level !== 'info').length;
  const endOf = (d: PlannedDay) => { const r = retimeDay(d, days, input); return { end: r.items[r.items.length - 1]?.end ?? 0, drive: r.totalDriveMinutes }; };
  // 這天原本有的午餐、晚餐（泛用格子或用餐景點）
  const meals = (d: PlannedDay) => new Set(retimeDay(d, days, input).items.flatMap((i) => (isLunch(i) ? ['lunch'] : isDinner(i) ? ['dinner'] : mealRoleOf(i) ? [mealRoleOf(i)!] : [])));
  // 補進去不能讓那天太累：回飯店晚於 21:30（而且比原本晚）、或坐車多超過 2.5 小時都不要；也不能把那天的午餐或晚餐擠掉
  const ok = (before: PlannedDay, after: PlannedDay) => {
    if (bad(after) > bad(before)) return false;
    const m0 = meals(before), m1 = meals(after);
    if ([...m0].some((x) => !m1.has(x))) return false;
    const a = endOf(before), b = endOf(after);
    return !(b.end > hm(21, 30) && b.end > a.end) && b.drive - a.drive <= 150 && b.drive <= 270;
  };
  const rank = (d: PlannedDay) => (d.type === 'arrival' || d.type === 'departure' ? 1000 : 0);
  // 只補在本來就在那一帶的日子（住那附近，或當天已經有附近的景點）：不專程跨區
  const inArea = (d: PlannedDay) => driveTime(homeZone(d.hotelRegion!), spot.zone!).normal <= 40
    || d.items.some((i) => i.kind === 'spot' && i.zone && i.spotId !== id && driveTime(i.zone, spot.zone!).normal <= AREA_MIN);
  // 已經排了另一家（Ann Spa 日）的那天不塞：只有一個完整天時優先 Ann Spa，不在同一天跨區吃龍蝦（站長 2026-12-26）
  const order = days.map((d, k) => ({ d, k }))
    .filter(({ d }) => d.hotelRegion && inArea(d) && !d.items.some((i) => i.kind === 'boat' || (i.spotId && i.spotId !== id && ALWAYS_TRY.includes(i.spotId)) || (i.kind === 'spot' && isDayTour(i.spotId ? spotById[i.spotId] : undefined))))
    .sort((a, b) => rank(a.d) + driveTime(homeZone(a.d.hotelRegion!), spot.zone!).normal - rank(b.d) - driveTime(homeZone(b.d.hotelRegion!), spot.zone!).normal);
  const put = (k: number, placed: PlannedDay) => { const rr = retimeDay(placed, days, input); days[k] = { ...placed, items: rr.items, totalDriveMinutes: rr.totalDriveMinutes }; };
  const near = { spot, minutes: 0, fromTitle: '' };
  for (const { d, k } of order) {
    const placed = placeSpot(d, near, days, input);
    if (placed && ok(d, placed)) { put(k, placed); return; }
  }
  // 每天都排滿了：拿掉一個一般景點讓位（不動必去、一日遊、伴手禮、另一家 ALWAYS_TRY），近的那天先試
  const keep = new Set([...(input.mustSpotIds ?? []), ...ALWAYS_TRY]);
  for (const { d, k } of order) {
    const stops = d.items.filter((i) => i.kind !== 'drive');
    const removable = stops.filter((i) => i.kind === 'spot' && i.spotId && !keep.has(i.spotId) && !isSouvenir(i) && !isDayTour(spotById[i.spotId]));
    for (const rm of removable) {
      const without = { ...d, items: stops.filter((x) => x !== rm) };
      const placed = placeSpot(without, near, days, input);
      if (placed && ok(d, placed)) { put(k, placed); return; }
    }
  }
}

// ── 步驟 4：每天「新增景點」只列附近的 ────────────────────────────

/** 「加入附近景點」的範圍：離當天任何一站（含飯店）幾分鐘車程內（站長 2026-12-05 由 40 改 60） */
export const NEARBY_MINUTES = 60;

export interface NearbySpot {
  spot: Spot;
  /** 從當天行程最近一站（或飯店）過去的離峰車程 */
  minutes: number;
  /** 最近的是哪一站（飯店以該區地標顯示，例如「烏布皇宮」） */
  fromTitle: string;
  /** 最近的那一站是景點的話：它的 id（插入位置看這個，不看名稱） */
  fromId?: string;
  /** 換區日：排在出發前（舊區）還是抵達後（新區） */
  side?: MoveSide;
  /** 一日遊：加入後佔掉整個白天（取代這天其他景點），minutes 是從飯店到目的地（離島是沙努爾碼頭） */
  tour?: boolean;
}
/** 一日遊列在「新增附近景點」的範圍：從飯店到目的地單程幾分鐘內（站長 2026-12-26） */
export const NEARBY_TOUR_MINUTES = 150;
export type MoveSide = 'from' | 'to';

/**
 * 換區日哪些位置算「出發前」、哪些算「抵達後」（站長 2026-12-22）：
 * 出發前＝退房之後、第一個新區行程（新區景點或入住）之前；抵達後＝最後一個舊區景點之後。
 * 回傳 base（不含車程）裡可以插入的位置範圍 [lo, hi]。
 */
export function moveSideRange(day: PlannedDay, side: MoveSide): [number, number] | null {
  if (day.type !== 'move' || !day.fromRegion) return null;
  const base = day.items.filter((i) => i.kind !== 'drive');
  const regionOf = (i: TimelineItem) => (i.spotId ? spotById[i.spotId]?.region : undefined);
  const checkout = base.findIndex((i) => i.kind === 'hotel');
  const lo0 = checkout >= 0 ? checkout + 1 : 0;
  const firstTo = base.findIndex((i, k) => k >= lo0 && ((i.kind === 'hotel' && k !== checkout) || (i.kind === 'spot' && regionOf(i) && regionOf(i) !== day.fromRegion)));
  let lastFrom = checkout;
  base.forEach((i, k) => { if (i.kind === 'spot' && regionOf(i) === day.fromRegion) lastFrom = Math.max(lastFrom, k); });
  return side === 'from' ? [lo0, firstTo >= 0 ? firstTo : base.length] : [lastFrom + 1, base.length];
}

/**
 * 當天可以加的景點：離當天任何一站（含飯店）車程 maxMinutes 內，且還沒排進行程。
 * 依車程由近到遠排序。回程日只列飯店附近。
 */
/**
 * 雨天備案：這天住的區（回程日用前一晚的區），後台勾了「雨天備案」的景點，
 * 依離該區地標的車程由近到遠。當天已經排了的不列。
 */
const RAINY_MINUTES = 40;
export function rainyPlans(day: PlannedDay, allDays: PlannedDay[], input: TripInput): (NearbySpot & { onDay?: number })[] {
  if (day.type === 'island') return [];
  const region = day.type === 'departure' ? allDays[day.dayNumber - 2]?.hotelRegion : day.hotelRegion;
  const home = region ? REGION_HOME_ZONE[region] : undefined;
  if (!region || !home) return [];
  const here = new Set(day.items.map((i) => i.spotId).filter(Boolean));
  // 距離以「當天行程裡最近的一站或住宿區地標」計（實測報告 2026-12-19：不要拿當天沒去的 GWK 當基準）
  const anchors = [
    { zone: home, title: ZONES[home].landmark ?? L('{region}飯店', { region: REGION_INFO[region].label }) },
    ...(day.type === 'departure' ? [] : day.items.filter((i) => i.kind === 'spot' && i.zone && !isSouvenir(i)).map((i) => ({ zone: i.zone!, title: i.title }))),
  ];
  const span = daySpan(day, allDays, input);
  return tripPlannerSpots
    .filter((s) => s.rainy && s.zone && !here.has(s.id) && !isDayTour(s) && s.id !== SOUVENIR_ID && suitable(s, input) && !closedOn(s, weekdayOf(input, day.dayNumber)))
    .map((s) => {
      const other = allDays.find((d) => d !== day && d.items.some((i) => i.spotId === s.id));
      const near = anchors
        .map((a) => ({ a, m: a.zone === s.zone ? 10 : driveTime(a.zone, s.zone!).normal }))
        .reduce((x, y) => (y.m < x.m ? y : x));
      return { spot: s, minutes: near.m, fromTitle: near.a.title, onDay: other?.dayNumber };
    })
    // 同一區的，或離這區地標 40 分鐘內的（例如住水明漾也列庫塔的室內景點）
    .filter((n) => n.spot.region === region || n.minutes <= RAINY_MINUTES)
    // 營業時間要對得上這天能玩的時段（例如抵達日傍晚才入住，下午就關門的不列）
    .filter((n) => openDuring(n.spot, span, n.minutes))
    .sort((a, b) => a.minutes - b.minutes);
}

/** 這天能出門玩的時段 */
function daySpan(day: PlannedDay, allDays: PlannedDay[], input: TripInput): [number, number] {
  const items = retimeDay(day, allDays, input).items.filter((i) => i.kind !== 'flight');
  const pace = paceOf(input.companion);
  if (!items.length) return [pace.start, pace.end];
  const first = Math.min(...items.map((i) => i.start));
  const last = Math.max(...items.map((i) => i.end));
  // 抵達日從入住後算、回程日到去機場前；其他天照作息（晚上的備案也能取代晚餐後的空檔）
  return [day.type === 'arrival' ? first : Math.min(first, pace.start), day.type === 'departure' ? last : Math.max(last, pace.end)];
}

/** 營業時間（和適合的時段）內，有沒有辦法在這天的時段裡待完整段停留；來回車程也算進去 */
function openDuring(spot: Spot, [from, to]: [number, number], minutes: number): boolean {
  const dur = Math.round(spot.durationHours * 60);
  const earliest = from + minutes;
  const latest = to - minutes - dur;
  return windowsOf(spot).some(([lo, hi]) => Math.max(lo, earliest) <= Math.min(hi, latest));
}

export function nearbySpots(
  day: PlannedDay,
  allDays: PlannedDay[],
  input: TripInput,
  maxMinutes = NEARBY_MINUTES,
  side?: MoveSide,
): NearbySpot[] {
  if (day.type === 'island' || isNyepiDay(day)) return [];
  const used = new Set(allDays.flatMap((d) => d.items.map((i) => i.spotId).filter(Boolean) as string[]));
  const anchors: { zone: ZoneId; title: string; id?: string }[] = [];
  const moveSide = day.type === 'move' && day.fromRegion ? side ?? 'to' : undefined;
  const hotelRegion = moveSide === 'from' ? day.fromRegion : day.type === 'departure' ? allDays[day.dayNumber - 2]?.hotelRegion : day.hotelRegion;
  if (hotelRegion && REGION_HOME_ZONE[hotelRegion]) {
    anchors.push({ zone: REGION_HOME_ZONE[hotelRegion]!, title: ZONES[REGION_HOME_ZONE[hotelRegion]!].landmark ?? L('{region}飯店', { region: REGION_INFO[hotelRegion].label }) });
    // 不知道旅客住哪間飯店：以該區地標（例如烏布皇宮）計
  }
  if (day.type !== 'departure') {
    for (const it of day.items) {
      if (it.kind !== 'spot' || !it.zone) continue;
      // 換區日：只拿同一邊（舊區或新區）的景點當起點
      const rg = it.spotId ? spotById[it.spotId]?.region : undefined;
      if (moveSide && rg && (moveSide === 'from') !== (rg === day.fromRegion)) continue;
      anchors.push({ zone: it.zone, title: it.title, id: it.spotId });
    }
  }

  const out: NearbySpot[] = [];
  for (const s of tripPlannerSpots) {
    if (!s.zone || s.isFullDay || isDayTour(s) || used.has(s.id) || hiddenNearby.has(s.id) || sameKindTaken(s, used) || sameDayClash(s, day.items.map((i) => i.spotId ?? '')) || !suitable(s, input) || closedOn(s, weekdayOf(input, day.dayNumber))) continue;
    let best: NearbySpot | null = null;
    for (const a of anchors) {
      const m = a.zone === s.zone ? 10 : driveTime(a.zone, s.zone).normal;
      if (m <= maxMinutes && (!best || m < best.minutes)) best = { spot: s, minutes: m, fromTitle: a.title, ...(a.id ? { fromId: a.id } : {}) };
    }
    if (best) out.push(moveSide ? { ...best, side: moveSide } : best);
  }
  out.sort((a, b) => a.minutes - b.minutes || interestScore(b.spot, input) - interestScore(a.spot, input));
  // 一日遊也列進來（排在最後）：這天可以排一日遊、還沒排別的一日遊；加入後會取代這天其他景點（站長 2026-12-26）
  const hz = hotelRegion ? REGION_HOME_ZONE[hotelRegion] : undefined;
  if (hz && !day.items.some((i) => i.kind === 'spot' && isDayTour(i.spotId ? spotById[i.spotId] : undefined))) {
    const tours: NearbySpot[] = [];
    for (const s of tripPlannerSpots) {
      if (!isDayTour(s) || used.has(s.id) || hiddenNearby.has(s.id) || sameKindTaken(s, used) || !suitable(s, input) || closedOn(s, weekdayOf(input, day.dayNumber)) || !canHostDayTour(day, s)) continue;
      const dest = (s.zone ?? (isIslandTour(s) ? 'sanur' : REGION_HOME_ZONE[s.region])) as ZoneId | undefined;
      if (!dest) continue;
      const m = dest === hz ? 10 : driveTime(hz, dest).normal;
      if (m <= NEARBY_TOUR_MINUTES) tours.push({ spot: s, minutes: m, fromTitle: ZONES[hz].landmark ?? L('{region}飯店', { region: REGION_INFO[hotelRegion!].label }), tour: true });
    }
    tours.sort((a, b) => a.minutes - b.minutes || interestScore(b.spot, input) - interestScore(a.spot, input));
    out.push(...tours);
  }
  // 各區都有的「SPA按摩」之類同名項目，只留最近的一個
  const seen = new Set<string>();
  // 只列排得進去的：加進來時段合（沒勾晚上就不排晚上）、也不會把別的景點擠出時段
  const named = out.filter((n) => (seen.has(n.spot.name) ? false : (seen.add(n.spot.name), true)));
  nearbyFullCount = named.length;
  return named.filter((n) => placeSpot(day, n, allDays, input) !== null);
}
/** 最近一次 nearbySpots 篩「排不排得進」之前有幾個：清單空了才知道是「附近沒景點」還是「今天排滿了」 */
export let nearbyFullCount = 0;

export { spotById };

// ── 步驟 4：編輯後重算整天時間 ──────────────────────────────────────

/** 使用者可以拖拉、刪除的項目 */
export function isEditable(it: TimelineItem): boolean {
  return it.kind === 'spot' || it.kind === 'meal';
}

/** 這天的起點：抵達日從機場，其他天從前一晚的飯店 */
export function dayStartZone(day: PlannedDay, allDays: PlannedDay[]): ZoneId {
  if (day.type === 'arrival') return AIRPORT;
  const prev = allDays[day.dayNumber - 2]?.hotelRegion;
  return prev ? homeZone(prev) : AIRPORT;
}

export interface RetimeResult {
  items: TimelineItem[];
  totalDriveMinutes: number;
  /** 回到飯店（回程日：抵達機場）的時間 */
  endTime: number;
  /** 編輯後才出現的問題：會遲到、太晚回飯店 */
  alerts: StayWarning[];
}

/**
 * 依目前順序重算整天：保留非車程的項目（航班、飯店、景點、餐），車程全部重算。
 * 景點的時段窗只在「排不進去就提醒」時使用，不會自動刪除使用者加的景點。
 * 離島日（含快艇）不重算，原樣回傳。
 */
/** 夕陽用餐：16:30 前入座 */
const SUNSET_SEAT_BY = hm(16, 30);
// 夕陽餐廳：看的是「最佳時段＝夕陽」或名字有夕陽，不是後台勾了夕陽時段就算（站長 2026-12-21：Cafe Lotus 不是夕陽餐廳）
const isSunsetMeal = (s: Spot) => isMeal(s) && (s.bestTime === 'sunset' || /夕陽|sunset/i.test(s.name));
/** 白天去比較好的用餐景點 */
const DAY_MEAL = /Titi Batu|Alas Harum/i;
/** 景點到景點：其中一個沒有座標，就不知道實際多遠，一律算 30 分（站長 2026-12-21） */
const NO_COORD_MIN = 30;
/** 晚餐最晚 19:00 開始 */
const DINNER_LATEST = hm(19);
/** 晚餐最早 17:30 開始 */
const DINNER_EARLIEST = hm(17, 30);

/** 多數飯店的入住時間 */
export const CHECK_IN_TIME = hm(15);
const CHECKIN_NOTE = '多數飯店 15:00 後才能進房，可先寄放行李';

/** 換區日最晚 11:00 退房 */
const LATEST_CHECKOUT = hm(11);

export function retimeDay(day: PlannedDay, allDays: PlannedDay[], input: TripInput): RetimeResult {
  if (isNyepiDay(day)) return { items: nyepiItems(day.focusZone), totalDriveMinutes: 0, endTime: hm(19, 45), alerts: [] };
  const r = retimeCore(day, allDays, input, 0);
  // 換區日退房後到下一個行程（景點、午餐、入住）之間空太久：晚一點退房，最晚 11:00（站長 2026-12-21）
  const co = r.items[0];
  if (day.type !== 'move' || !co || co.kind !== 'hotel' || co.key !== 'checkout') return r;
  let prevEnd = co.end;
  let idle = 0;
  for (const it of r.items.slice(1)) {
    idle += Math.max(0, it.start - prevEnd);
    if (it.kind !== 'drive' && !(it.kind === 'hotel' && it.key === 'luggage')) break;
    prevEnd = it.end;
  }
  const shift = Math.min(idle, LATEST_CHECKOUT - co.start);
  if (shift >= 30) return retimeCore(day, allDays, input, shift);
  // 第一站是要一開門就排隊的景點（Trans Studio）：提早退房，剛好開門時到（最早 08:00）
  const firstStop = r.items.slice(1).find((i) => i.kind !== 'drive');
  const rush = firstStop?.spotId ? OPEN_RUSH[firstStop.spotId] : undefined;
  if (rush !== undefined && firstStop!.start > rush + 5) {
    const back = Math.min(firstStop!.start - rush, co.start - hm(8));
    if (back > 0) return retimeCore(day, allDays, input, -back);
  }
  return r;
}

function retimeCore(day: PlannedDay, allDays: PlannedDay[], input: TripInput, startShift: number): RetimeResult {
  if (day.items.some((i) => i.kind === 'boat')) {
    const end = day.items.length ? day.items[day.items.length - 1].end : 0;
    return { items: day.items, totalDriveMinutes: sumDrive(day.items), endTime: end, alerts: [] };
  }
  const stops = day.items.filter((i) => i.kind !== 'drive');
  const out: TimelineItem[] = [];
  const alerts: StayWarning[] = [];
  const pace = paceOf(input.companion);
  let zone = dayStartZone(day, allDays);
  const first = stops[0];
  let t = first && (first.kind === 'hotel' || (first.kind === 'flight' && day.type === 'arrival'))
    ? first.start + (first.kind === 'hotel' ? startShift : 0)
    : first?.kind === 'flight' ? hm(4) : day.type === 'departure' && first && isSouvenir(first) ? hm(2)
    // 第一站是京打馬尼那一組：早一點出發（長輩 09:30 → 08:30）
    : first?.kind === 'spot' && first.spotId && bundleOf(spotById[first.spotId]) ? Math.min(pace.start, BUNDLE_EARLY_START) : pace.start;
  let driveTotal = 0;
  const hotelZone = day.hotelRegion ? homeZone(day.hotelRegion) : zone;

  const goTo = (to: ZoneId, label: Lbl, forcePeak = false, fixed?: number) => {
    if (to === zone) return;
    const d = drive(zone, to, t);
    const minutes = fixed ?? (forcePeak ? peakAt(zone, to, t) : d.minutes);
    out.push({ kind: 'drive', start: t, end: t + minutes, ...label, peak: forcePeak || d.peak, zone: to });
    t += minutes;
    driveTotal += minutes;
    zone = to;
  };

  stops.forEach((st, idx) => {
    const len = st.end - st.start;
    if (st.kind === 'flight' && day.type !== 'arrival') {
      // 回程：起飛前 3 小時到機場，用尖峰車程估；沒事做就在飯店等
      // 剛在庫塔買完伴手禮：行李在車上，直接去機場
      if (!(idx > 0 && isSouvenir(stops[idx - 1]))) goTo(hotelZone, T('backForLuggage'));
      const toAir = peakBefore(zone, AIRPORT, st.start);
      // 照時間出發就用倒推的車程；已經晚了就看實際出發時間是不是尖峰
      const onTime = t <= st.start - toAir;
      t = Math.max(t, st.start - toAir);
      goTo(AIRPORT, T('toAirport'), true, zone === AIRPORT ? undefined : onTime ? toAir : undefined);
      if (t > st.start) alerts.push({ level: 'error', code: 'lateAirport', message: L('會晚 {t} 到機場（國際線建議起飛前 3 小時報到），請刪掉一個景點。', { t: formatMinutes(t - st.start) }) });
      out.push({ ...st, start: Math.max(t, st.start), end: Math.max(t, st.start) + len });
      t = Math.max(t, st.start) + len;
      return;
    }
    if (st.kind === 'flight') {
      out.push({ ...st });
      t = st.end;
      zone = AIRPORT;
      return;
    }
    // 餐在當下所在的區吃；飯店、景點各有自己的位置
    // 晚餐一般在當下的位置吃；表演前的晚餐要先到表演那裡（吃完走過去）
    // 剛退房要換區：午餐在目的地吃，不要在原本那區等中午
    const nextZone = stops.slice(idx + 1).find((x) => x.zone)?.zone;
    const mealAt = isLunch(st) && idx > 0 && stops[idx - 1].kind === 'hotel' && !isCheckin(stops[idx - 1]) && nextZone ? nextZone : zone;
    const target = st.kind === 'meal' ? ((st.noteKey === 'showDinner' || st.noteKey === 'nearHotel') && st.zone ? st.zone : mealAt) : st.zone ?? (st.kind === 'hotel' ? hotelZone : zone);
    const label: Lbl = st.kind === 'hotel'
      ? ((st.key === 'checkin' || st.key === 'luggage') && st.args?.region ? T('toHotel', { region: st.args.region }) : T('backHotelAny'))
      : st.kind === 'meal' ? T('toMeal', { zone: target, meal: isLunch(st) ? 'lunch' : 'dinner' })
      : st.spotId ? T('toSpot', { spot: st.spotId }) : T('toSpot', { name: itemLabel(st) });
    const spotDef = st.spotId ? spotById[st.spotId] : undefined;
    const nextStop = stops[idx + 1];
    if (isSouvenir(st) && day.type === 'departure' && nextStop?.kind === 'flight') {
      const startZone = zone;
      // 回程日的伴手禮：盡量晚一點去庫塔，買完直接去機場
      const latest = nextStop.start - peakBefore(target, AIRPORT, nextStop.start - len) - len;
      const leg = target === zone ? 0 : souvenirLegPeak(zone, target);
      t = Math.max(t, latest - leg);
      goTo(target, target === hotelZone ? T('toSouvenirShop') : T('toSouvenirArea', { zone: target }), true, leg || undefined);
      const start = Math.max(t, Math.min(latest, t));
      // 從烏布（或更遠）出發：路上塞車很難說，到了庫塔再看時間夠不夠
      const far = startZone !== target && peakMinutes(startZone, target) >= peakMinutes(homeZone('ubud'), target) - 5;
      const farNote = L('建議到達庫塔區後，再詢問司機有沒有時間');
      out.push({ ...st, zone: target, start, end: start + len, note: far ? `${farNote}。${st.note ?? ''}` : st.note });
      t = start + len;
      return;
    }
    if (isDayTour(spotDef)) {
      // 一日遊：09:00 開始、16:00 結束；離島的從沙努爾碼頭集合
      const early = portEarly(spotDef!.region) ? PORT_EARLY_MIN : 0;
      const [tStart, tEnd] = tourWindow(spotDef);
      const arriveBy = tStart - early;
      // 先用尖峰估，再用那個出門時間的實際車程修正，到港口時間剛好
      let lead = arriveBy - (target === zone ? 0 : peakMinutes(zone, target));
      if (target !== zone) {
        const later = arriveBy - drive(zone, target, lead).minutes;
        if (later + drive(zone, target, later).minutes <= arriveBy) lead = later;
      }
      // 一日遊前沒有其他景點：準時 09:00 開始（佩尼達 08:00 前到碼頭），需要的話提早出門
      t = out.some((o) => o.kind !== 'drive') ? Math.max(t, lead) : lead;
      goTo(target, spotDef!.zone ? label : T('toPierMeet'));
      if (early && t > tStart - early) alerts.push({ level: 'error', message: L('{name}要在 {time} 前到沙努爾碼頭報到（提早 1 小時），現在 {time2} 才到。', { name: itemLabel(st), time: formatClock(tStart - early), time2: formatClock(t) }) });
      if (t > tStart) alerts.push({ level: 'error', message: L('{name}是 {from}–{to} 的一日遊，前面排了其他行程會趕不上，請把它排在空的一天。', { name: itemLabel(st), from: formatClock(tStart), to: formatClock(tEnd) }) });
      const start = Math.max(t, tStart);
      out.push({ ...st, zone: target, start, end: start + (tEnd - tStart), portEarly: !!early, note: early ? L('{time} 前到沙努爾碼頭報到，{time2} 開船。{note}', { time: formatClock(tStart - early), time2: formatClock(tStart), note: st.note ?? '' }) : st.note });
      t = start + (tEnd - tStart);
      return;
    }
    // 上一個景點（中間只隔一頓飯也算）跟這個同一組：走路過去
    const prevStop = idx > 0 && stops[idx - 1].kind === 'meal' ? stops[idx - 2] : stops[idx - 1];
    const prevDef = prevStop?.spotId ? spotById[prevStop.spotId] : undefined;
    const prevItem = idx > 0 ? stops[idx - 1] : undefined;
    const uncoord = st.kind === 'spot' && !!st.spotId && prevItem?.kind === 'spot' && !!prevItem.spotId && !isSouvenir(st) && !isSouvenir(prevItem)
      && (!hasCoords(st.spotId) || !hasCoords(prevItem.spotId));
    if (idx > 0 && st.kind === 'spot' && walkGroup(spotDef) >= 0 && walkGroup(spotDef) === walkGroup(prevDef)) {
      out.push({ kind: 'drive', start: t, end: t + WALK_MINUTES, ...T('walk'), peak: false, zone: target });
      t += WALK_MINUTES;
      zone = target;
    } else if (uncoord && target === zone) {
      out.push({ kind: 'drive', start: t, end: t + NO_COORD_MIN, ...label, peak: false, zone: target });
      t += NO_COORD_MIN;
      driveTotal += NO_COORD_MIN;
    } else if (target === zone && idx > 0 && st.kind === 'spot' && stops[idx - 1].kind === 'spot') {
      out.push({ kind: 'drive', start: t, end: t + 10, ...T('sameZone'), peak: false, zone: target });
      t += 10;
      driveTotal += 10;
    } else if (uncoord) {
      goTo(target, label, false, Math.max(drive(zone, target, t).minutes, NO_COORD_MIN));
    } else {
      goTo(target, label);
    }
    let start = t;
    let sunsetSeat = false;
    let closeTrim: number | undefined;
    const spot = st.spotId ? spotById[st.spotId] : undefined;
    if (spot) {
      const wd = weekdayOf(input, day.dayNumber);
      if (closedOn(spot, wd)) alerts.push({ level: 'error', message: L('{name}星期{wd}公休，這天去不了，請移到別天或刪掉。', { name: itemLabel(st), wd: L(WEEKDAY[wd!]) }) });
      const s = startTimeFor(spot, t);
      const lastStart = Math.max(...windowsOf(spot).map((w) => w[1]));
      const h = hoursOf(spot);
      // 晚餐類、只能傍晚／晚上去的：一律等到那個時段（不要被往前拉到早上）
      const eveningOnly = isMeal(spot) || windowsOf(spot).every(([lo]) => lo >= SLOT_WINDOW.sunset[0]);
      if (s !== null && (s - t <= 150 || eveningOnly)) start = s; // 等開門／等傍晚時段
      // 晚餐不早於 17:30（站長 2026-12-21）：下午 3 點半以後的用餐景點就是晚餐；
      // 例外：後台有勾「夕陽」的用餐景點，夕陽位熱門，16:30 前入座
      // 夕陽餐廳排在下午（例：La Brisa 14:00）：等到 16:00 再去，一路待到看完夕陽、吃完晚餐（站長 2026-12-21）
      if (isSunsetMeal(spot) && start < hm(15, 30) && start >= hm(12)) start = hm(16);
      if (isMeal(spot) && start >= hm(15, 30)) {
        if (isSunsetMeal(spot)) { start = Math.max(t, Math.min(start, SUNSET_SEAT_BY)); sunsetSeat = true; }
        else if (start < DINNER_EARLIEST) start = DINNER_EARLIEST;
      }
      // 只差一點就關門（例：烏布市場 15:40 到、17:00 關門）：停留縮短到關門，不用整站刪掉
      else if (h && s === null && h[1] > h[0] && t >= h[0] && h[1] - t >= Math.min(len, Math.max(45, len * 0.6))) closeTrim = h[1] - t;
      else if (h && (s === null || s - t > 150)) alerts.push({ level: 'warn', message: L('{name}營業時間 {openTime}–{closeTime}，現在 {time} 到、停留到 {time2}，不在營業時間內，請調整或刪掉。', { name: itemLabel(st), openTime: spot.openTime, closeTime: spot.closeTime, time: formatClock(t), time2: formatClock(t + len) }) });
      else if (s === null && t > lastStart + 30) alerts.push({ level: 'warn', message: L('{name}只適合{slots}，現在 {time} 才到，請往前移或刪掉。', { name: itemLabel(st), slots: slotText(spot), time: formatClock(t) }) });
    } else if (isLunch(st)) {
      start = Math.max(t, hm(11, 30));
    } else if (isDinner(st)) {
      // 表演前的晚餐 18:00 開始，吃完剛好走去看 19:30 的表演
      const dinnerAt = st.noteKey === 'showDinner' ? hm(18) : pace.dinner;
      start = Math.max(t < dinnerAt - 60 ? dinnerAt : t, DINNER_EARLIEST);
    } else if (st.kind === 'hotel' && st.end > t && !isCheckin(st) && idx > 0) {
      start = t; // 飯店休息：延長到原本的結束時間
      out.push({ ...st, zone: target, start, end: Math.max(st.end, t + 30) });
      t = Math.max(st.end, t + 30);
      return;
    }
    // 飯店多半 15:00 才能入住（站長 2026-12-20）：太早到就改成寄放行李，繼續玩
    if (isCheckin(st) && start < CHECK_IN_TIME) {
      out.push({ ...st, zone: st.zone ?? target, start, end: start + 20, ...T('luggage', st.args), note: L('飯店多半 15:00 後才能入住，先寄放行李再出門；晚上回來再辦入住') });
      t = start + 20;
      return;
    }
    // 表演前同一組的餐廳：吃短一點（至少 60 分），走過去剛好趕上開演
    if (st.minStart !== undefined && start < st.minStart) start = st.minStart;
    let useLen = closeTrim !== undefined && start === t ? Math.min(len, closeTrim) : len;
    const trimNote = useLen < len && closeTrim !== undefined ? L('{closeTime} 關門，停留縮短為 {t}', { closeTime: spot!.closeTime, t: formatMinutes(useLen) }) : undefined;
    const nextDef = stops[idx + 1]?.spotId ? spotById[stops[idx + 1].spotId!] : undefined;
    if (spot && isMeal(spot) && nextDef && walkGroup(nextDef) >= 0 && walkGroup(nextDef) === walkGroup(spot)) {
      const open = hoursOf(nextDef)?.[0];
      if (open !== undefined && open >= hm(19) && start + len + WALK_MINUTES > open) useLen = Math.max(60, open - WALK_MINUTES - start);
    }
    out.push({ ...st, zone: st.kind === 'meal' ? target : st.zone ?? target, start, end: start + useLen, ...(trimNote ? { note: trimNote } : {}), ...(sunsetSeat ? { note: start > SUNSET_SEAT_BY ? L('夕陽位熱門，建議 16:30 前入座；這天到得比較晚，先訂位') : L('夕陽位熱門，建議 16:30 前入座') } : {}), ...(spot && OPEN_RUSH[spot.id] !== undefined ? { note: (start + useLen >= hm(13, 30) && start <= hm(12) ? L('建議 {time} 一開門就去排隊；午餐在園區內吃', { time: formatClock(OPEN_RUSH[spot.id]) }) : L('建議 {time} 一開門就去排隊', { time: formatClock(OPEN_RUSH[spot.id]) })) } : {}) });
    t = start + useLen;
  });

  if (day.type !== 'departure' && day.hotelRegion) {
    goTo(hotelZone, T('backHotel', { region: day.hotelRegion }));
    const night = stops.some((x) => x.spotId && spotById[x.spotId] && lateNight(spotById[x.spotId], input));
    if (day.type !== 'arrival' && !night && t > pace.end + 60) alerts.push({ level: 'warn', message: L('今天 {time} 才回到飯店，比較累，建議刪掉一個景點。', { time: formatClock(t) }) });
  }
  if (driveTotal >= 180) alerts.push({ level: 'info', message: L('今天坐車合計約 {t}，建議包車。', { t: formatMinutes(driveTotal) }) });
  const endTime = day.type === 'departure' ? (stops.find((s) => s.kind === 'flight')?.start ?? t) : t;
  // 15:00 以後才入住：不用再提醒「15:00 後才能進房」（站長 2026-12-22）
  const items = out.map((i) => (isCheckin(i) && i.noteKey === 'checkinEarly' && i.start >= CHECK_IN_TIME ? { ...i, note: undefined, noteKey: undefined } : i));
  return { items, totalDriveMinutes: driveTotal, endTime, alerts };
}

/** 一日遊（站長 2026-12-05）：一律 09:00 開始、16:00 結束，整天就是這一個行程 */
export const DAY_TOUR_START = hm(9);
export const DAY_TOUR_END = hm(16);
export function isDayTour(s?: Spot): boolean {
  // 科摩多要搭飛機、至少 2 天 1 夜，不是一日遊
  return !!s && s.region !== 'komodo' && (!!s.dayTour || s.name.includes('一日遊') || (!!s.isFullDay && !s.zone));
}
/** 一日遊幾點開始、幾點結束：後台勾「一日遊」又填了營業時間的照營業時間，其他 09:00–16:00（站長 2026-12-26） */
export function tourWindow(s?: Spot): [number, number] {
  const h = s?.dayTour && !isIslandTour(s) ? hoursOf(s) : null;
  return h ? h : [DAY_TOUR_START, DAY_TOUR_END];
}
/** 離島一日遊（佩尼達、藍夢島…）：從沙努爾碼頭出發 */
export function isIslandTour(s?: Spot): boolean {
  return !!s && isDayTour(s) && !s.zone && (s.region === 'nusa-penida' || s.region === 'lembongan');
}
/**
 * 一日遊能排在哪天：一般日都可以；
 * 離島一日遊也可以排在「從沙努爾換區」那天（早上退房、行李寄放，從碼頭出發，16:00 回來再去新飯店）。
 */
export function canHostDayTour(day: PlannedDay, spot?: Spot): boolean {
  if (day.type === 'normal') return true;
  return day.type === 'move' && day.fromRegion === 'sanur' && isIslandTour(spot);
}
const EARLY_CHECKOUT = () => ({ start: hm(8, 15), end: hm(8, 45), note: L('一早退房，行李寄放飯店或放包車上，從沙努爾碼頭出發') });
/** 離島一日遊那天從沙努爾退房：佩尼達要提早 1 小時到碼頭，退房也跟著提早 */
const earlyCheckout = (s?: Spot) => (s && portEarly(s.region)
  ? { start: hm(7, 15), end: hm(7, 45), note: L('一早退房，行李寄放飯店或放包車上。{port}', { port: L(PORT_NOTE) }) }
  : EARLY_CHECKOUT());

/** 加入附近景點：插在最近那一站後面；離飯店最近就排在當天最後（回程日排在去機場前） */
export function insertSpot(day: PlannedDay, near: NearbySpot): PlannedDay {
  const s = near.spot;
  // 跳島一日遊沒有 zone：從沙努爾碼頭出發
  const item: TimelineItem = { kind: 'spot', start: 0, end: s.durationHours * 60, title: s.name, spotId: s.id, zone: s.zone ?? REGION_HOME_ZONE[s.region] ?? 'sanur', blogUrl: s.blogUrl };
  if (isDayTour(s)) {
    // 一日遊佔掉整個白天：拿掉這天其他景點和午餐（含在一日遊裡），只留飯店、晚餐等
    [item.start, item.end] = tourWindow(s);
    const keep = day.items
      .filter((i) => i.kind !== 'drive' && i.kind !== 'spot' && !(isLunch(i)))
      .map((i) => (day.type === 'move' && i.kind === 'hotel' && !isCheckin(i) ? { ...i, ...earlyCheckout(s) } : i));
    const at = keep.findIndex((i) => i.kind !== 'hotel' || isCheckin(i) || (day.type !== 'move' && i.start >= item.start));
    keep.splice(at < 0 ? keep.length : at, 0, item);
    return { ...day, items: keep };
  }
  const items = day.items.filter((i) => i.kind !== 'drive');
  let idx = items.findIndex((i) => i.kind === 'spot' && (near.fromId ? i.spotId === near.fromId : i.title === near.fromTitle));
  if (idx >= 0) idx += 1;
  else {
    const flight = day.type === 'departure' ? items.findIndex((i) => i.kind === 'flight') : -1;
    const dinner = items.findIndex((i) => isDinner(i));
    idx = flight >= 0 ? flight : dinner >= 0 ? dinner : items.length;
  }
  items.splice(idx, 0, item);
  return { ...day, items };
}

/** 這個景點排在 start 開始，符不符合後台設定的時段（沒勾「晚上」就不能排到晚上） */
export function fitsSlot(spot: Spot, start: number): boolean {
  if (isDayTour(spot) || spot.id === SOUVENIR_ID) return true;
  return windowsOf(spot).some(([lo, hi]) => start >= lo && start <= hi);
}

/**
 * 加入景點並找一個合時段的位置：先試 insertSpot 建議的位置，再試當天其他空檔，
 * 都排不進允許的時段就回傳 null（例如只能下午／夕陽的沙灘騎馬，不會被排到晚上）。
 */
/**
 * Plan B（躲太陽/雨天）：同一天的戶外景點換成室內備案，其他（飯店、航班、用餐、伴手禮、已是室內的）不動。
 * 一日遊、離島日不做（遇雨通常照常出團或改期）。這天本來就沒有戶外景點就回傳 null。
 */
export function isOutdoorStop(i: TimelineItem): boolean {
  if (i.kind !== 'spot' || !i.spotId || isSouvenir(i)) return false;
  const s = spotById[i.spotId];
  // 夕陽餐廳在海邊、看的就是夕陽：下雨不適合，Plan B 換成一般晚餐（站長 2026-12-21：La Brisa 不適合當 Plan B）
  return !!s && !s.rainy && (!isMealSpot(s) || isSunsetMeal(s));
}
export function buildPlanB(day: PlannedDay, allDays: PlannedDay[], input: TripInput, avoid: Set<string> = new Set()): PlannedDay | null {
  if (day.type === 'island' || day.items.some((i) => i.kind === 'boat')) return null;
  if (day.items.some((i) => i.kind === 'spot' && isDayTour(i.spotId ? spotById[i.spotId] : undefined))) return null;
  const outdoor = day.items.filter(isOutdoorStop);
  if (!outdoor.length) return null;
  let b: PlannedDay = { ...day, items: day.items.filter((i) => i.kind !== 'drive' && !isOutdoorStop(i)) };
  let added = 0;
  // 先挑別天沒排過的，再由近到遠
  // 補的是戶外景點的空位：只補活動，不補餐廳（不會吃完夕陽海鮮又去吃中式料理）
  const cands = rainyPlans(b, allDays, input).filter((n) => !avoid.has(n.spot.id) && !isMeal(n.spot) && !/下午茶|high tea|afternoon tea/i.test(n.spot.name)).sort((x, y) => Number(!!x.onDay) - Number(!!y.onDay) || x.minutes - y.minutes);
  // Plan B 不要比正常行程晚太多結束（站長 2026-12-21：長輩 21:00 才吃晚餐不行）
  const aEnd = Math.max(retimeDay(day, allDays, input).endTime, paceOf(input.companion).end - 60);
  for (const n of cands) {
    if (added >= outdoor.length) break;
    const placed = placeSpot(b, n, allDays, input);
    if (placed && retimeDay(normalizeMeals(placed, allDays, input), allDays, input).endTime <= aEnd + 30) { b = placed; added++; }
  }
  // 正常行程裡的晚餐在 Plan B 也要是晚餐：戶外景點拿掉後，晚餐餐廳不能被往前拉到早上；沒有晚餐就補一格
  const aTimed = retimeDay(day, allDays, input).items;
  const aDinner = aTimed.find((i) => mealRoleOf(i) === 'dinner');
  if (aDinner) {
    let items = b.items.filter((i) => i.kind !== 'drive');
    const same = (x: TimelineItem) => sameItem(aDinner, x);
    let it = items.find(same);
    if (!it) { it = { kind: 'meal', start: 0, end: 60, ...T('dinner') }; items = [...items, it]; }
    const at = retimeDay({ ...b, items }, allDays, input).items.find(same);
    if (!at || mealRoleOf(at) !== 'dinner') {
      const sunset = !!it.spotId && isSunsetMeal(spotById[it.spotId]);
      items = reposition(b, items, it, sunset ? hm(15, 30) : DINNER_EARLIEST, sunset ? SUNSET_SEAT_BY : DINNER_LATEST, sunset ? SUNSET_SEAT_BY : paceOf(input.companion).dinner, allDays, input);
      // 前面排不滿：晚餐照樣等到晚餐時間，中間是空檔
      const at2 = retimeDay({ ...b, items }, allDays, input).items.find(same);
      if (!at2 || mealRoleOf(at2) !== 'dinner') {
        const rest = items.filter((x) => x !== it);
        const flightAt = b.type === 'departure' ? rest.findIndex((x) => x.kind === 'flight') : -1;
        const dinner = { ...it, minStart: sunset ? hm(15, 30) : DINNER_EARLIEST };
        rest.splice(flightAt >= 0 ? flightAt : rest.length, 0, dinner);
        items = rest;
      }
    }
    b = { ...b, items };
  }
  return normalizeMeals(b, allDays, input);
}

export function placeSpot(day: PlannedDay, near: NearbySpot, allDays: PlannedDay[], input: TripInput): PlannedDay | null {
  if (closedOn(near.spot, weekdayOf(input, day.dayNumber))) return null;
  if (sameDayClash(near.spot, day.items.map((i) => i.spotId ?? ''))) return null;
  const first = insertSpot(day, near);
  if (isDayTour(near.spot)) return first;
  const base = day.items.filter((i) => i.kind !== 'drive');
  const item = first.items.find((i) => i.spotId === near.spot.id && !base.includes(i))!;
  item.end = item.start + stayMin(near.spot, input);
  const firstIdx = first.items.indexOf(item);
  // 可以插的位置：第一個非飯店／航班項目之後都行，但不能排在回程航班後面
  const flightIdx = base.findIndex((i) => i.kind === 'flight' && day.type === 'departure');
  const lastOk = flightIdx >= 0 ? flightIdx : base.length;
  const firstOk = Math.max(0, base.findIndex((i) => i.kind !== 'hotel' && i.kind !== 'flight'));
  const range = near.side ? moveSideRange(day, near.side) : null;
  const positions = [firstIdx, ...Array.from({ length: lastOk - Math.min(firstOk, lastOk) + 1 }, (_, k) => Math.min(firstOk, lastOk) + k)]
    .filter((v, i, a) => a.indexOf(v) === i)
    .filter((v) => !range || (v >= range[0] && v <= range[1]));
  // 原本就不在時段內的景點不算；新加的景點不能把別的景點擠出它們的時段
  const outOfSlot = (items: TimelineItem[]) => new Set(items.filter((i) => i.kind === 'spot' && i.spotId && spotById[i.spotId] && !fitsSlot(spotById[i.spotId], i.start)).map((i) => i.spotId!));
  const before = outOfSlot(retimeDay(day, allDays, input).items);
  let best: { day: PlannedDay; alerts: number; dist: number; start: number } | null = null;
  for (const pos of positions) {
    const items = [...base];
    items.splice(pos, 0, item);
    if (day.type === 'arrival' && items.findIndex((i) => i.kind === 'hotel') > pos) continue;
    const cand = { ...day, items };
    const r = retimeDay(cand, allDays, input);
    const placed = r.items.find((i) => i === item || (i.spotId === item.spotId && i.title === item.title));
    if (!placed || !fitsSlot(near.spot, placed.start)) continue;
    if ([...outOfSlot(r.items)].some((id) => id !== near.spot.id && !before.has(id))) continue;
    // 盡量白天的（Holywings）：排到 17:00 以後算多一個提醒，有白天的位置就選白天
    const alerts = r.alerts.filter((a) => a.level !== 'info').length + (PREFER_DAY.test(near.spot.name) && placed.start >= hm(17) ? 1 : 0);
    const dist = Math.abs(pos - firstIdx);
    if (!best || alerts < best.alerts || (alerts === best.alerts && dist < best.dist)) best = { day: cand, alerts, dist, start: placed.start };
  }
  if (!best) return null;
  // 勾了「用餐」的景點本身就是一餐：拿掉同時段那一格泛用的「午餐／晚餐」，不會一天吃兩次
  if (isMeal(near.spot)) {
    const lunchTime = best.start < hm(15, 30);
    const at = best.day.items.findIndex((i) => (lunchTime ? isLunch(i) : isDinner(i)));
    if (at >= 0) return attachCompanions({ ...best.day, items: best.day.items.filter((_, k) => k !== at) }, allDays, input);
  }
  return attachCompanions(best.day, allDays, input);
}

/** 「調整時段」的一個選項：這個景點改排在這個位置後的整天行程與它的時間 */
export interface SlotOption { day: PlannedDay; start: number; end: number; current: boolean }

/**
 * 新增的景點可以改排的時段（站長 2026-12-22）：和 placeSpot 同一套規則——
 * 落在景點適合的時段、不把別的景點擠出它們的時段、警告不比現在多；時間差不到 15 分鐘的只留一個
 */
export function slotOptions(day: PlannedDay, spotId: string, allDays: PlannedDay[], input: TripInput): SlotOption[] {
  const spot = spotById[spotId];
  const base = day.items.filter((i) => i.kind !== 'drive');
  const it = base.find((i) => i.kind === 'spot' && i.spotId === spotId);
  if (!spot || !it || isDayTour(spot) || day.items.some((i) => i.kind === 'boat')) return [];
  const rest = base.filter((x) => x !== it);
  const flightIdx = rest.findIndex((i) => i.kind === 'flight' && day.type === 'departure');
  const lastOk = flightIdx >= 0 ? flightIdx : rest.length;
  const firstOk = Math.min(lastOk, Math.max(0, rest.findIndex((i) => i.kind !== 'hotel' && i.kind !== 'flight')));
  const arrivalHotel = day.type === 'arrival' ? rest.findIndex((i) => i.kind === 'hotel') : -1;
  const outOfSlot = (items: TimelineItem[]) => new Set(items.filter((i) => i.kind === 'spot' && i.spotId && i.spotId !== spotId && spotById[i.spotId] && !fitsSlot(spotById[i.spotId], i.start)).map((i) => i.spotId!));
  const evalDay = (d: PlannedDay) => {
    const nd = normalizeMeals(d, allDays, input);
    const r = retimeDay(nd, allDays, input);
    const at = r.items.find((i) => i.kind === 'spot' && i.spotId === spotId);
    return { nd, r, at };
  };
  const now = evalDay(day);
  if (!now.at) return [];
  const nowAlerts = now.r.alerts.filter((a) => a.level !== 'info').length;
  const nowOut = outOfSlot(now.r.items);
  const out: SlotOption[] = [{ day, start: now.at.start, end: now.at.end, current: true }];
  for (let pos = firstOk; pos <= lastOk; pos++) {
    if (arrivalHotel >= 0 && pos <= arrivalHotel) continue;
    const items = [...rest];
    items.splice(pos, 0, it);
    const { nd, r, at } = evalDay({ ...day, items });
    // 和已有選項差不到 15 分鐘的不另外列（只是前後挪一點）
    if (!at || !fitsSlot(spot, at.start) || out.some((o) => Math.abs(o.start - at.start) < 15)) continue;
    if (r.alerts.filter((a) => a.level !== 'info').length > nowAlerts) continue;
    if ([...outOfSlot(r.items)].some((id) => !nowOut.has(id))) continue;
    // 畫面每次都會再理順一次午晚餐：理順後時間會變的位置不列（不然按了跟顯示的不一樣）
    if (evalDay(nd).at?.start !== at.start) continue;
    out.push({ day: nd, start: at.start, end: at.end, current: false });
  }
  return out.sort((a, b) => a.start - b.start);
}

/** 用餐景點落在這段時間就算午餐 */
const LUNCH_COVER: [number, number] = [hm(11), hm(14, 30)];
/** 午餐希望開始的時段 */
const LUNCH_OK: [number, number] = [hm(11, 30), hm(14)];

/** 這個用餐景點當天算午餐還是晚餐（給畫面標示） */
export function mealRoleOf(it: TimelineItem): 'lunch' | 'dinner' | null {
  const s = it.kind === 'spot' && it.spotId ? spotById[it.spotId] : undefined;
  if (!s || !isMeal(s) || isSouvenir(it)) return null;
  if (isSunsetMeal(s) && it.start >= hm(15)) return 'dinner';
  if (it.start < LUNCH_COVER[1] && it.end > LUNCH_COVER[0]) return 'lunch';
  if (it.start >= hm(16, 30)) return 'dinner';
  return null;
}

/**
 * 一天裡哪一站算午餐、哪一站算晚餐（給畫面標示「這一站就是午餐」）：
 * 同一餐有兩個以上用餐景點時，有座標或勾「優先推薦」的先；都有（或都沒有）就取時間早的。其他的不標（站長 2026-12-26）
 */
export function mealRolesOfDay(items: TimelineItem[]): Map<TimelineItem, 'lunch' | 'dinner'> {
  const out = new Map<TimelineItem, 'lunch' | 'dinner'>();
  for (const role of ['lunch', 'dinner'] as const) {
    const cands = items.filter((i) => mealRoleOf(i) === role).sort((a, b) => a.start - b.start);
    const strong = (i: TimelineItem) => !!i.spotId && (hasCoords(i.spotId) || isFeatured(spotById[i.spotId]));
    const pick = cands.find(strong) ?? cands[0];
    if (pick) out.set(pick, role);
  }
  return out;
}

/**
 * 一天的午餐、晚餐理順（站長 2026-12-21）：
 * 用餐景點已經是那一餐就拿掉泛用的「午餐／晚餐」；午餐要在 11:30–14:00 之間開始，
 * 跨過中午的日子沒有午餐就補一格。一日遊、離島、回程日照原本的安排。
 */
/** 一開門就去排隊的景點（站長 2026-12-21） */
const OPEN_RUSH: Record<string, number> = { k_trans: hm(11) };

/** 夕陽用餐晚於 16:30、晚餐晚於 19:00 的扣分（挪午餐、挪景點時不要把它們往後推） */
function mealPenalty(items: TimelineItem[]): number {
  let p = 0;
  for (const i of items) {
    const s = i.kind === 'spot' && i.spotId ? spotById[i.spotId] : undefined;
    if (s && isSunsetMeal(s) && i.start > SUNSET_SEAT_BY) p += (i.start - SUNSET_SEAT_BY) * 10;
    else if (((isDinner(i)) || (s && isMeal(s) && i.start >= hm(15, 30))) && i.start > DINNER_LATEST) p += (i.start - DINNER_LATEST) * 10;
  }
  return p;
}

/** 把某一站移到時間最合適的位置：開始時間落在 [lo, hi]、警告最少、最接近 ideal */
function reposition(day: PlannedDay, items: TimelineItem[], it: TimelineItem, lo: number, hi: number, ideal: number, allDays: PlannedDay[], input: TripInput): TimelineItem[] {
  const rest = items.filter((x) => x !== it);
  const firstOk = Math.max(0, rest.findIndex((i) => i.kind !== 'hotel' && i.kind !== 'flight'));
  const arrivalHotel = day.type === 'arrival' ? rest.findIndex((i) => i.kind === 'hotel') : -1;
  const same = (x: TimelineItem) => sameItem(it, x);
  let best: { items: TimelineItem[]; score: number } | null = null;
  for (let pos = Math.min(firstOk, rest.length); pos <= rest.length; pos++) {
    if (arrivalHotel >= 0 && pos <= arrivalHotel) continue;
    const cand = [...rest];
    cand.splice(pos, 0, it);
    const r = retimeDay({ ...day, items: cand }, allDays, input);
    const at = r.items.find(same);
    if (!at) continue;
    const off = at.start < lo ? lo - at.start : at.start > hi ? at.start - hi : 0;
    const score = r.alerts.filter((a) => a.level !== 'info').length * 1000 + off * 10 + Math.abs(at.start - ideal) + mealPenalty(r.items.filter((x) => !same(x)));
    if (!best || score < best.score) best = { items: cand, score };
  }
  return best ? best.items : items;
}

/**
 * 夕陽用餐要 16:30 前入座：挪動它的位置；挪了之後別的景點跑出它的時段，就把那個景點也挪一下
 * （例如下午的景點改到早上），去夕陽餐廳是為了看夕陽，不能排到晚上（站長 2026-12-21）
 */
function placeSunset(day: PlannedDay, items: TimelineItem[], it: TimelineItem, allDays: PlannedDay[], input: TripInput): TimelineItem[] {
  const count = (x: TimelineItem[]) => retimeDay({ ...day, items: x }, allDays, input).alerts.filter((a) => a.level !== 'info').length;
  const startOf = (x: TimelineItem[], o: TimelineItem) => retimeDay({ ...day, items: x }, allDays, input).items.find((y) => sameItem(o, y))?.start;
  const rest = items.filter((x) => x !== it);
  const firstOk = Math.max(0, rest.findIndex((i) => i.kind !== 'hotel' && i.kind !== 'flight'));
  const arrivalHotel = day.type === 'arrival' ? rest.findIndex((i) => i.kind === 'hotel') : -1;
  const before = count(items);
  let best: { items: TimelineItem[]; score: number } | null = null;
  for (let pos = Math.min(firstOk, rest.length); pos <= rest.length; pos++) {
    if (arrivalHotel >= 0 && pos <= arrivalHotel) continue;
    let c = [...rest];
    c.splice(pos, 0, it);
    let alerts = count(c);
    if (alerts > before) {
      const seat = startOf(c, it) ?? hm(24);
      for (const o of c.filter((x) => x.kind === 'spot' && x !== it && !(x.spotId && isMeal(spotById[x.spotId])))) {
        const c2 = reposition(day, c, o, 0, hm(24), startOf(c, o) ?? 0, allDays, input);
        const a2 = count(c2);
        // 挪別的景點時不能把夕陽用餐又往後推
        if (a2 < alerts && (startOf(c2, it) ?? hm(24)) <= Math.max(seat, SUNSET_SEAT_BY)) { c = c2; alerts = a2; }
        if (alerts <= before) break;
      }
    }
    const s = startOf(c, it);
    if (s === undefined) continue;
    const off = s > SUNSET_SEAT_BY ? s - SUNSET_SEAT_BY : s < hm(15) ? hm(15) - s : 0;
    const score = alerts * 1000 + off * 10 + Math.abs(s - SUNSET_SEAT_BY);
    if (!best || score < best.score) best = { items: c, score };
  }
  return best ? best.items : items;
}

export function normalizeMeals(day: PlannedDay, allDays: PlannedDay[], input: TripInput): PlannedDay {
  if (day.type === 'island' || day.type === 'departure' || day.items.some((i) => i.kind === 'boat')) return day;
  if (day.items.some((i) => i.kind === 'spot' && isDayTour(i.spotId ? spotById[i.spotId] : undefined))) return day;
  const orig = day.items.filter((i) => i.kind !== 'drive');
  let work = orig;
  const timeOf = (items: TimelineItem[], it: TimelineItem) => retimeDay({ ...day, items }, allDays, input).items.find((x) => sameItem(it, x));
  // 0. 白天去比較好的用餐景點（Titi Batu Ubud Club）：被排成晚餐、這天又有泛用的午餐，就對調成午餐（站長 2026-12-21）
  for (const it of work.filter((i) => i.kind === 'spot' && i.spotId && spotById[i.spotId] && DAY_MEAL.test(spotById[i.spotId].name))) {
    const at = timeOf(work, it);
    const lunch = work.find((i) => isLunch(i));
    if (!at || at.start < hm(15) || !lunch) continue;
    const cand = work.map((i) => (i === lunch ? it : i === it ? ({ kind: 'meal', start: 0, end: 75, ...T('dinner') } as TimelineItem) : i));
    // 「盡量」：對調後不能讓別的景點排不進（警告變多就維持原樣）
    const warns = (items: TimelineItem[]) => retimeDay({ ...day, items }, allDays, input).alerts.filter((a) => a.level !== 'info').length;
    if (warns(cand) <= warns(work)) work = cand;
  }
  // 1. 一開門就去排隊的景點（Trans Studio 11:00）
  for (const it of work.filter((i) => i.spotId && OPEN_RUSH[i.spotId] !== undefined)) {
    const at = timeOf(work, it);
    const open = OPEN_RUSH[it.spotId!];
    if (at && Math.abs(at.start - open) > 15) work = reposition(day, work, it, open, open + 15, open, allDays, input);
  }
  // 2. 夕陽用餐 16:30 前入座；晚餐 17:30–19:00 開始（站長 2026-12-21）
  for (const it of work.filter((i) => i.kind === 'spot' && i.spotId && spotById[i.spotId] && isSunsetMeal(spotById[i.spotId]))) {
    const at = timeOf(work, it);
    if (at && at.start >= hm(15, 30) && at.start > SUNSET_SEAT_BY) work = placeSunset(day, work, it, allDays, input);
  }
  for (const it of work.filter((i) => (isDinner(i)) || (i.kind === 'spot' && i.spotId && spotById[i.spotId] && isMeal(spotById[i.spotId]) && !isSunsetMeal(spotById[i.spotId])))) {
    const at = timeOf(work, it);
    if (at && at.start > DINNER_LATEST && (it.kind === 'meal' || at.start >= hm(15, 30))) work = reposition(day, work, it, DINNER_EARLIEST, DINNER_LATEST, paceOf(input.companion).dinner, allDays, input);
  }
  // 傍晚的「飯店休息」被擠到晚餐後面（例：La Brisa 待到 19:00）：拿掉
  {
    const tm = retimeDay({ ...day, items: work }, allDays, input).items;
    const late = new Set(work.filter((i) => i.kind === 'hotel' && i.key === 'rest' && (tm.find((x) => sameItem(i, x))?.start ?? 0) >= hm(18)));
    if (late.size) work = work.filter((i) => !late.has(i));
  }
  const base = work;
  const timed = retimeDay({ ...day, items: base }, allDays, input).items.filter((i) => i.kind !== 'drive');
  const roles = timed.map(mealRoleOf);
  // 長時間的園區（例如 Trans Studio 11:00–17:00）中午在裡面吃
  const parkLunch = timed.some((i) => i.kind === 'spot' && i.end - i.start >= 240 && i.start <= hm(12) && i.end >= hm(13, 30));
  const lunchCovered = roles.includes('lunch') || parkLunch;
  const dinnerCovered = roles.includes('dinner');
  const lunchItem = base.find((i) => isLunch(i));
  let items = base.filter((i) => !(isLunch(i)));
  // 晚餐：用餐景點就是晚餐時拿掉泛用的；重複的只留一格
  let seenDinner = false;
  items = items.filter((i) => {
    if (!(isDinner(i))) return true;
    if (dinnerCovered || seenDinner) return false;
    seenDinner = true;
    return true;
  });
  const busy = timed.filter((i) => i.kind !== 'flight');
  const spansNoon = busy.some((i) => i.start < hm(12)) && busy.some((i) => i.end > hm(13, 30));
  const same = (x: TimelineItem[]) => x.length === orig.length && x.every((v, k) => v === orig[k]);
  if (lunchCovered || (!lunchItem && !spansNoon)) return same(items) ? day : { ...day, items };
  const lunch: TimelineItem = lunchItem ?? { kind: 'meal', start: 0, end: 60, ...T('lunch') };
  // 午餐放哪一格：開始時間在 11:30–14:00 之間、警告最少、最接近 12:00（站長 2026-12-26：中午到了就先吃飯，不要先玩再吃）
  // 泛用午餐可以在前一站附近吃，也可以先開到下一站附近再吃（例：逛完市場 11:10，開到叢林鞦韆附近 11:40 吃飯，再去盪鞦韆）
  const firstOk = Math.max(0, items.findIndex((i) => i.kind !== 'hotel' && i.kind !== 'flight'));
  const arrivalHotel = day.type === 'arrival' ? items.findIndex((i) => i.kind === 'hotel') : -1;
  let best: { items: TimelineItem[]; score: number } | null = null;
  for (let pos = Math.min(firstOk, items.length); pos <= items.length; pos++) {
    if (arrivalHotel >= 0 && pos <= arrivalHotel) continue;
    const nextZone = lunch.kind === 'meal' && items[pos]?.kind === 'spot' ? items[pos].zone : undefined;
    for (const z of nextZone && nextZone !== lunch.zone ? [lunch.zone, nextZone] : [lunch.zone]) {
    const cand = [...items];
    cand.splice(pos, 0, z === lunch.zone ? lunch : { ...lunch, zone: z });
    const r = retimeDay({ ...day, items: cand }, allDays, input);
    const at = r.items.find((i) => isLunch(i));
    if (!at) continue;
    const off = at.start < LUNCH_OK[0] ? LUNCH_OK[0] - at.start : at.start > LUNCH_OK[1] ? at.start - LUNCH_OK[1] : 0;
    // 同分時選結束得早的（午餐不要排在早上第一站、白白空等到 11:30）
    const dayEnd = Math.max(0, ...r.items.filter((i) => i.kind === 'spot').map((i) => i.end));
    const score = r.alerts.filter((a) => a.level !== 'info').length * 1000 + off * 10 + Math.abs(at.start - hm(12)) + mealPenalty(r.items) + dayEnd * 0.2;
    if (!best || score < best.score) best = { items: cand, score };
    }
  }
  if (!best) return same(items) ? day : { ...day, items };
  return same(best.items) ? day : { ...day, items: best.items };
}

/** 「沙灘騎馬只適合下午、夕陽」這類說明 */
export function slotText(spot: Spot): string {
  const W: Record<SlotTime, string> = { sunrise: L('日出'), morning: L('上午'), afternoon: L('下午'), sunset: L('夕陽'), evening: L('晚上') };
  const slots = spot.allowedTimes?.length ? spot.allowedTimes.map((x) => W[x]).join(L('、')) : L('上午、下午');
  return hoursOf(spot) ? L('{slots}，營業 {openTime}–{closeTime}', { slots, openTime: spot.openTime, closeTime: spot.closeTime }) : slots;
}

// ── 後台手動新增的景點（Atlas → 附近景點，/api/trip-planner-spots） ────

export interface ExtraSpot {
  id: string;
  name: string;
  region: RegionId;
  zone: ZoneId;
  durationHours: number;
  allowedTimes?: SlotTime[];
  audience?: Audience[];
  blogUrl?: string;
  notes?: string;
  /** 後台填的英文名稱、備註（英文、印尼文頁面用） */
  nameEn?: string;
  notesEn?: string;
  openTime?: string;
  closeTime?: string;
  closedDays?: number[];
  rainy?: boolean;
  meal?: boolean;
  /** 後台勾「⭐ 優先推薦」 */
  featured?: boolean;
  dayTour?: boolean;
  enabled?: boolean;
  /** 後台手動填的車程：離各區地標幾分鐘（key 是地標小區 id） */
  drive?: Record<string, number>;
  /** 後台貼的實際座標 */
  lat?: number;
  lng?: number;
}

/** 後台設定「不要出現在附近景點」的內建景點 */
const hiddenNearby = new Set<string>();

/** 把後台的景點加進景點庫：之後的「加入附近景點」、排行程都會用到 */
/** 後台修改內建景點的欄位（整筆覆蓋） */
export interface SpotOverride {
  name: string;
  region: RegionId;
  zone?: ZoneId | '';
  durationHours: number;
  allowedTimes?: SlotTime[];
  audience?: Audience[];
  blogUrl?: string;
  notes?: string;
  nameEn?: string;
  notesEn?: string;
  openTime?: string;
  closeTime?: string;
  closedDays?: number[];
  rainy?: boolean;
  meal?: boolean;
  /** 後台勾「⭐ 優先推薦」 */
  featured?: boolean;
  dayTour?: boolean;
  drive?: Record<string, number>;
  /** 後台貼的實際座標 */
  lat?: number;
  lng?: number;
}

const hasDrive = (d?: Record<string, number>) => !!d && Object.values(d).some((m) => typeof m === 'number' && m > 0);

/** 依景點實際座標修正車程（前台呼叫；後台頁面不要呼叫，它要顯示原本選的小區） */
export function initSpotGeo(): void {
  applySpotGeo(tripPlannerSpots);
}

export function registerExtraSpots(data: { spots?: ExtraSpot[]; hidden?: string[]; overrides?: Record<string, SpotOverride> }): void {
  for (const h of data.hidden ?? []) hiddenNearby.add(h);
  const setEn = (id: string, o: { nameEn?: string; notesEn?: string }) => {
    if (o.nameEn || o.notesEn) adminEnText[id] = { ...(o.nameEn ? { name: o.nameEn } : {}), ...(o.notesEn ? { notes: o.notesEn } : {}) };
  };
  // 內建景點的修改：直接改景點庫裡那一筆（tripPlannerSpots 與 spotById 是同一個物件）
  for (const [id, o] of Object.entries(data.overrides ?? {})) {
    const s = spotById[id];
    if (!s || id === SOUVENIR_ID || !o?.name || !REGION_INFO[o.region]) continue;
    if (o.zone && !ZONES[o.zone]) continue;
    setEn(id, o);
    s.name = o.name;
    s.region = o.region;
    s.zone = o.zone || undefined;
    setManualDrive(id, hasDrive(o.drive) ? o.drive : undefined);
    setAdminCoords(id, o.lat, o.lng);
    s.durationHours = o.durationHours || s.durationHours;
    s.allowedTimes = o.allowedTimes?.length ? o.allowedTimes : undefined;
    if (o.audience?.length) s.audience = o.audience;
    s.blogUrl = o.blogUrl || undefined;
    s.notes = o.notes || undefined;
    s.openTime = o.openTime || undefined;
    s.closedDays = o.closedDays?.length ? o.closedDays : undefined;
    s.closeTime = o.closeTime || undefined;
    s.rainy = !!o.rainy || undefined;
    // 內建景點：後台有明確勾或不勾就照後台；沒存過 meal 欄位就維持內建判斷
    if (typeof o.meal === 'boolean') s.meal = o.meal;
    if (typeof o.featured === 'boolean') s.featured = o.featured;
    if (typeof o.dayTour === 'boolean') s.dayTour = o.dayTour || undefined;
  }
  for (const x of data.spots ?? []) {
    if (x.enabled !== false && x.name && isSouvenirName(x.name)) {
      const s = spotById[SOUVENIR_ID];
      s.name = x.name;
      if (x.durationHours) s.durationHours = Math.min(3, Math.max(0.5, x.durationHours));
      s.blogUrl = x.blogUrl || SOUVENIR_URL;
      s.notes = x.notes || undefined;
      setEn(SOUVENIR_ID, x);
      continue;
    }
    if (x.enabled === false || !x.name || !ZONES[x.zone] || !REGION_INFO[x.region] || spotById[x.id]) continue;
    const spot: Spot = {
      id: x.id, name: x.name, region: x.region, zone: x.zone,
      durationHours: x.durationHours || 1.5, bestTime: 'any',
      audience: x.audience?.length ? x.audience : ['solo', 'couple', 'family', 'friends', 'elderly', 'group'],
      intensity: 1,
      allowedTimes: x.allowedTimes?.length ? x.allowedTimes : undefined,
      blogUrl: x.blogUrl || undefined, notes: x.notes || undefined,
      openTime: x.openTime || undefined, closeTime: x.closeTime || undefined,
      closedDays: x.closedDays?.length ? x.closedDays : undefined,
      rainy: !!x.rainy || undefined,
      meal: x.meal === true || undefined,
      featured: x.featured === true || undefined,
      dayTour: x.dayTour === true || undefined,
    };
    setManualDrive(spot.id, hasDrive(x.drive) ? x.drive : undefined);
    setAdminCoords(spot.id, x.lat, x.lng);
    setEn(spot.id, x);
    tripPlannerSpots.push(spot);
    spotById[spot.id] = spot;
  }
  // 火舞是傍晚的表演：不管後台勾了哪些時段，一律只排傍晚（站長 2026-12-19）
  for (const s of tripPlannerSpots) if (SUNSET_ONLY.test(s.name)) s.allowedTimes = ['sunset'];
  // 白天去比較好的用餐景點：後台沒勾時段就當白天（午餐）
  // 白天的用餐景點（Titi Batu、Alas Harum）：只排上午、下午，不當晚餐（站長 2026-12-21）
  for (const s of tripPlannerSpots) if (DAY_MEAL.test(s.name)) { const day = (s.allowedTimes ?? []).filter((x) => x === 'morning' || x === 'afternoon'); s.allowedTimes = day.length ? day : ['morning', 'afternoon']; }
  applySpotGeo(tripPlannerSpots);
}
const SUNSET_ONLY = /火舞|kecak/i;

// ───────── 行前 to do（站長 2026-12-24）：照排好的行程產生，在瀏覽器裡算，不呼叫 AI 也不連伺服器 ─────────
export interface TodoItem { key: string; text: string; days?: string; url?: string; linkText?: string }
export interface TodoGroup { title: string; items: TodoItem[]; warn?: boolean }

/** 寧靜日（全島停擺 24 小時）：日期每年不同，有公告的才列 */
const NYEPI: { day: string; label: string }[] = [
  { day: '2027-03-08', label: '2027 年 3 月 8 日 06:00 到 3 月 9 日 06:00' },
  { day: '2028-03-26', label: '2028 年 3 月 26 日 06:00 到 3 月 27 日 06:00' },
  { day: '2029-03-15', label: '2029 年 3 月 15 日 06:00 到 3 月 16 日 06:00' },
  { day: '2030-03-05', label: '2030 年 3 月 5 日 06:00 到 3 月 6 日 06:00' },
  { day: '2031-03-24', label: '2031 年 3 月 24 日 06:00 到 3 月 25 日 06:00' },
  { day: '2032-03-12', label: '2032 年 3 月 12 日 06:00 到 3 月 13 日 06:00' },
];
const NYEPI_URL = '/blog/Nyepi-ogoh-ogoh-2027/';
/** 行程碰到的寧靜日日期文字 */
const NYEPI_LABEL = (input: TripInput) => { const k = nyepiDayNumber(input); if (!k) return ''; const d = new Date(`${input.startDate}T00:00:00`); d.setDate(d.getDate() + k - 1); const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; return L(NYEPI.find((n) => n.day === day)?.label ?? ''); };

/** 看名稱是餐廳（要訂位）；景點只是勾了「用餐」的（例：GWK 園區內可吃）不算 */
const RESTAURANT = /餐|晚宴|下午茶|吃到飽|自助|龍蝦|海鮮|Cafe|Café|Restaurant|Grill|Kitchen|Bistro|Dining|Lotus|Titi Batu|Wahaha/i;

export function buildTodos(days: PlannedDay[], input: TripInput): TodoGroup[] {
  const book: TodoItem[] = [], docs: TodoItem[] = [], pack: TodoItem[] = [], warn: TodoItem[] = [];
  const dayList = (ns: number[]) => [...new Set(ns)].map((n) => `D${n}`).join('、');
  // 景點 → 第幾天
  const seen = new Map<string, { s: Spot; days: number[] }>();
  for (const d of days) for (const i of d.items) {
    if (i.kind !== 'spot' || !i.spotId || isSouvenir(i)) continue;
    const s = spotById[i.spotId]; if (!s) continue;
    const e = seen.get(s.id) ?? { s, days: [] }; e.days.push(d.dayNumber); seen.set(s.id, e);
  }
  const spots = [...seen.values()];
  // 護照效期：要換發得提早，放在 1 個月前（站長 2026-12-27）
  book.push({ key: 'passport', text: L('確認護照效期還有 6 個月以上') });
  // 住宿
  const stays: { region: RegionId; nights: number }[] = [];
  for (const d of days) if (d.hotelRegion) { const last = stays.at(-1); if (last && last.region === d.hotelRegion) last.nights++; else stays.push({ region: d.hotelRegion, nights: 1 }); }
  if (stays.length) book.push({ key: 'hotel', text: L('訂飯店：{list}', { list: stays.map((s) => L('{region} {nights} 晚', { region: REGION_INFO[s.region].label, nights: s.nights })).join(L('、')) }), url: '/blog/bali-accommodation-area-guide/', linkText: L('住宿區域怎麼選') });
  // 離島船票
  const boatDays = days.filter((d) => d.type === 'island' || d.items.some((i) => i.kind === 'boat')).map((d) => d.dayNumber);
  if (boatDays.length) book.push({ key: 'boat', text: L('訂快艇船票，當天提早 1 小時到港口'), days: dayList(boatDays) });
  // 一日遊
  for (const { s, days: ds } of spots.filter((x) => isDayTour(x.s))) book.push({ key: `tour:${s.id}`, text: L('預約一日遊：{name}', { name: spotLabel(s.id, s.name) }), days: dayList(ds), url: s.blogUrl, linkText: /klook/i.test(s.blogUrl ?? '') ? L('訂票') : L('攻略') });
  // 要先買票的（有 Klook 連結）
  for (const { s, days: ds } of spots.filter((x) => !isDayTour(x.s) && !isMeal(x.s) && /klook/i.test(x.s.blogUrl ?? ''))) book.push({ key: `ticket:${s.id}`, text: L('先買票：{name}', { name: spotLabel(s.id, s.name) }), days: dayList(ds), url: s.blogUrl, linkText: L('訂票') });
  // 要訂位的餐廳（有實際地點的用餐景點、夕陽餐廳）
  for (const { s, days: ds } of spots.filter((x) => isMeal(x.s) && !isDayTour(x.s) && (isSunsetMeal(x.s) || (hasCoords(x.s.id) && RESTAURANT.test(x.s.name))))) book.push({ key: `table:${s.id}`, text: (isSunsetMeal(s) ? L('先訂位：{name}（夕陽位熱門）', { name: spotLabel(s.id, s.name) }) : L('先訂位：{name}', { name: spotLabel(s.id, s.name) })), days: dayList(ds), url: s.blogUrl, linkText: /klook/i.test(s.blogUrl ?? '') ? L('訂位') : L('攻略') });
  // 包車：每天都有車程
  // 分享連結打開時還沒算車程（沒有 drive），所以有兩天以上就提醒
  if (days.length > 1) book.push({ key: 'car', text: L('約包車司機（每天的車程都以包車估算）'), url: '/blog/bali-private-car-hire-guide/', linkText: L('包車攻略') });

  docs.push({ key: 'visa', text: L('申請電子落地簽 e-VOA（或到機場辦落地簽）'), url: '/blog/bali-visa-on-arrival-vs-evisa/', linkText: L('簽證攻略') });
  docs.push({ key: 'levy', text: L('線上繳峇里島觀光稅（Love Bali）'), url: '/blog/2026-bali-tourism-tax-guide/', linkText: L('繳費教學') });
  docs.push({ key: 'arrival', text: L('線上填入境卡（All Indonesia）'), url: '/blog/bali-all-indonesia-arrival-guide/', linkText: L('填寫教學') });
  docs.push({ key: 'sim', text: L('準備網卡或 eSIM'), url: '/blog/bali-sim-card-esim-guide/', linkText: L('網卡比較') });
  docs.push({ key: 'cash', text: L('換一些印尼盾現金（小店、小費用）'), url: '/blog/bali-currency-exchange-guide/', linkText: L('換匯攻略') });

  const has = (re: RegExp) => spots.filter((x) => re.test(x.s.name) || (re.test(x.s.zone ?? '')));
  const temple = has(/廟|寺|聖泉|Pura|Temple/i);
  if (temple.length) pack.push({ key: 'sarong', text: L('進寺廟要穿過膝的長褲或裙子，可以帶紗龍'), days: dayList(temple.flatMap((x) => x.days)) });
  const cold = has(/kintamani|京打馬尼|火山|日出|巴杜爾/i);
  if (cold.length) pack.push({ key: 'jacket', text: L('山上早晚冷，帶一件薄外套'), days: dayList(cold.flatMap((x) => x.days)) });
  const water = has(/水上樂園|Waterbom|浮潛|潛水|泳池|溫泉|衝浪|泛舟|Rafting|Tubing|Holywings|海灘俱樂部|Beach Club/i);
  if (water.length || boatDays.length) pack.push({ key: 'swim', text: L('泳衣、毛巾、替換衣物'), days: dayList([...water.flatMap((x) => x.days), ...boatDays]) });
  pack.push({ key: 'sun', text: L('防曬、防蚊液、轉接頭（兩孔圓形插座）') });

  // 寧靜日
  if (input.startDate) {
    const start = new Date(input.startDate + 'T00:00:00');
    const end = new Date(start); end.setDate(end.getDate() + input.days - 1);
    for (const n of NYEPI) { const t = new Date(n.day + 'T00:00:00'); if (t >= start && t <= end) warn.push({ key: `nyepi:${n.day}`, text: L('行程碰到寧靜日（{date}）：全島不能出門、機場關閉，那天請留在飯店', { date: L(n.label) }), days: `D${Math.round((t.getTime() - start.getTime()) / 864e5) + 1}`, url: NYEPI_URL, linkText: L('寧靜日攻略') }); }
  }
  return [
    ...(warn.length ? [{ title: L('⚠️ 要特別注意'), items: warn, warn: true }] : []),
    { title: L('出發前 1 個月：預訂與確認'), items: book },
    { title: L('出發前 1 週：證件與準備'), items: docs },
    { title: L('打包'), items: pack },
  ].filter((g) => g.items.length);
}
