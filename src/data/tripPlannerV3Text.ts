/**
 * 行程規劃 V3：排程引擎產生的文字（多語系第 0 階段，站長 2026-12-24）
 *
 * 引擎裡的每一站帶一個代碼 key（例如 lunch、checkin）和參數 args（區域、景點、小區的 id），
 * 判斷邏輯一律看 key，不看文字；畫面上的標題由這裡依 key＋args 產生。
 * 文字經過 L()（src/i18n/tp3.ts）：繁中顯示原文，其他語言查對照表。
 */

import { L } from '../i18n/tp3';

/** 行程項目的種類代碼（飯店、餐、車程等非景點項目；景點用 spotId） */
export type ItemKey =
  // 餐
  | 'lunch' | 'dinner'
  // 機場、飯店
  | 'arrive' | 'flightOut' | 'checkin' | 'checkout' | 'checkoutCar' | 'checkoutPort' | 'luggage' | 'rest' | 'restBack' | 'nyepi'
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

const TEXT: Record<ItemKey, (a?: ItemArgs) => string> = {
  lunch: () => L('午餐'),
  dinner: () => L('晚餐'),
  arrive: () => L('抵達峇里島機場'),
  flightOut: () => L('辦理登機、起飛'),
  checkin: (a) => L('入住{region}飯店', { region: R(a) }),
  checkout: (a) => L('{region}退房', { region: R(a) }),
  checkoutCar: () => L('退房，行李放車上'),
  checkoutPort: () => L('退房，到港口報到'),
  luggage: (a) => L('到{region}飯店寄放行李', { region: R(a) }),
  rest: () => L('飯店休息、泳池時間'),
  nyepi: () => L('寧靜日：整天留在飯店'),
  restBack: () => L('回飯店休息'),
  boatBack: () => L('搭快艇回沙努爾碼頭'),
  checkoutBoatBack: () => L('退房，搭快艇回沙努爾碼頭'),
  toHotel: (a) => L('前往{region}飯店', { region: R(a) }),
  backHotel: (a) => L('回{region}飯店', { region: R(a) }),
  backHotelAny: () => L('回飯店'),
  backHotelRest: () => L('回飯店休息'),
  backNearHotel: () => L('回飯店附近'),
  backForLuggage: () => L('回飯店拿行李'),
  toAirport: () => L('前往機場'),
  toSpot: (a) => L('前往 {name}', { name: S(a) }),
  enRoute: (a) => L('順路前往 {name}', { name: S(a) }),
  toArea: (a) => L('前往 {zone}', { zone: Z(a) }),
  toMeal: (a) => (a?.meal === 'lunch' ? L('前往{zone}吃午餐', { zone: Z(a) }) : L('前往{zone}吃晚餐', { zone: Z(a) })),
  walk: () => L('步行'),
  sameZone: () => L('同區移動'),
  toShopKuta: () => L('前往庫塔買伴手禮'),
  checkoutToShopKuta: () => L('退房，前往庫塔買伴手禮'),
  toSouvenirShop: () => L('前往伴手禮店'),
  toSouvenirArea: (a) => L('前往{zone}買伴手禮', { zone: Z(a) }),
  checkoutToPier: () => L('退房，前往沙努爾碼頭'),
  toPierMeet: () => L('前往沙努爾碼頭集合'),
};

export function itemTitle(key: ItemKey, args?: ItemArgs): string {
  return TEXT[key](args);
}

/** 「午餐／晚餐」這兩個字（畫面用） */
export function mealWord(m: 'lunch' | 'dinner'): string {
  return m === 'lunch' ? L('午餐') : L('晚餐');
}
