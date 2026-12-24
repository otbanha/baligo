/**
 * 行程規劃 V3：排程引擎產生的文字（多語系第 0 階段，站長 2026-12-24）
 *
 * 引擎裡的每一站帶一個代碼 key（例如 lunch、checkin）和參數 args（區域、景點、小區的 id），
 * 判斷邏輯一律看 key，不看文字；畫面上的標題由這裡依 key＋args 產生。
 * 目前只有繁中。之後加語言：在 TEXT 加一組，畫面依語言呼叫 itemTitle(key, args, lang)。
 */

export type Lang = 'zh-tw';

/** 行程項目的種類代碼（飯店、餐、車程等非景點項目；景點用 spotId） */
export type ItemKey =
  // 餐
  | 'lunch' | 'dinner'
  // 機場、飯店
  | 'arrive' | 'flightOut' | 'checkin' | 'checkout' | 'checkoutCar' | 'checkoutPort' | 'luggage' | 'rest' | 'restBack'
  // 快艇
  | 'boatBack' | 'checkoutBoatBack'
  // 車程
  | 'toHotel' | 'backHotel' | 'backHotelAny' | 'backHotelRest' | 'backNearHotel' | 'backForLuggage'
  | 'toAirport' | 'toSpot' | 'enRoute' | 'toArea' | 'toMeal' | 'walk' | 'sameZone'
  | 'toShopKuta' | 'checkoutToShopKuta' | 'toSouvenirShop' | 'toSouvenirArea' | 'checkoutToPier' | 'toPierMeet';

export interface ItemArgs {
  /** 住宿大區 id（ubud、seminyak…） */
  region?: string;
  /** 景點 id */
  spot?: string;
  /** 小區 id（ZONES 的 key） */
  zone?: string;
  /** 午餐或晚餐 */
  meal?: 'lunch' | 'dinner';
  /** 沒有 id 可查時直接用的名稱 */
  name?: string;
}

/** 名稱怎麼查：由引擎註冊（避免互相 import） */
interface Resolvers {
  region: (id: string) => string;
  zone: (id: string) => string;
  spot: (id: string) => string | undefined;
}
let names: Resolvers = { region: (id) => id, zone: (id) => id, spot: () => undefined };
export function setNameResolvers(r: Resolvers): void { names = r; }

const R = (a?: ItemArgs) => (a?.region ? names.region(a.region) : '');
const Z = (a?: ItemArgs) => (a?.zone ? names.zone(a.zone) : '');
const S = (a?: ItemArgs) => (a?.spot ? names.spot(a.spot) : undefined) ?? a?.name ?? '';

const TEXT: Record<Lang, Record<ItemKey, (a?: ItemArgs) => string>> = {
  'zh-tw': {
    lunch: () => '午餐',
    dinner: () => '晚餐',
    arrive: () => '抵達峇里島機場',
    flightOut: () => '辦理登機、起飛',
    checkin: (a) => `入住${R(a)}飯店`,
    checkout: (a) => `${R(a)}退房`,
    checkoutCar: () => '退房，行李放車上',
    checkoutPort: () => '退房，到港口報到',
    luggage: (a) => `到${R(a)}飯店寄放行李`,
    rest: () => '飯店休息、泳池時間',
    restBack: () => '回飯店休息',
    boatBack: () => '搭快艇回沙努爾碼頭',
    checkoutBoatBack: () => '退房，搭快艇回沙努爾碼頭',
    toHotel: (a) => `前往${R(a)}飯店`,
    backHotel: (a) => `回${R(a)}飯店`,
    backHotelAny: () => '回飯店',
    backHotelRest: () => '回飯店休息',
    backNearHotel: () => '回飯店附近',
    backForLuggage: () => '回飯店拿行李',
    toAirport: () => '前往機場',
    toSpot: (a) => `前往 ${S(a)}`,
    enRoute: (a) => `順路前往 ${S(a)}`,
    toArea: (a) => `前往 ${Z(a)}`,
    toMeal: (a) => `前往${Z(a)}吃${a?.meal === 'lunch' ? '午餐' : '晚餐'}`,
    walk: () => '步行',
    sameZone: () => '同區移動',
    toShopKuta: () => '前往庫塔買伴手禮',
    checkoutToShopKuta: () => '退房，前往庫塔買伴手禮',
    toSouvenirShop: () => '前往伴手禮店',
    toSouvenirArea: (a) => `前往${Z(a)}買伴手禮`,
    checkoutToPier: () => '退房，前往沙努爾碼頭',
    toPierMeet: () => '前往沙努爾碼頭集合',
  },
};

export function itemTitle(key: ItemKey, args?: ItemArgs, lang: Lang = 'zh-tw'): string {
  return TEXT[lang][key](args);
}

const MEAL_WORD: Record<Lang, Record<'lunch' | 'dinner', string>> = { 'zh-tw': { lunch: '午餐', dinner: '晚餐' } };
/** 「午餐／晚餐」這兩個字（畫面用） */
export function mealWord(m: 'lunch' | 'dinner', lang: Lang = 'zh-tw'): string {
  return MEAL_WORD[lang][m];
}
