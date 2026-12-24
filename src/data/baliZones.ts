/**
 * Trip Planner V3 — 峇里島「小區」座標與車程估算
 *
 * 為什麼需要小區：舊版只用 12 個大區（RegionId）算車程，同一大區一律當 0 分鐘，
 * 但「烏布」底下的景點其實散在聖泉寺（Tampaksiring）、德格拉朗、金塔瑪尼、
 * 峇里島動物園（Singapadu）……彼此開車 30–75 分鐘，排出來的行程根本跑不完。
 *
 * 做法：每個景點掛一個小區（ZoneId）。小區之間的車程以「在地常見車程表」為準
 * （KNOWN_NORMAL），表上沒有的組合才用座標距離估算。數字取常見區間偏高的一端：
 * 寧可排鬆，不要讓旅客整天在車上趕。尖峰（傍晚）再乘上塞車係數。
 *
 * 地標（站長 2026-12-05）：每個大區的車程一律以當地地標為起訖點計算，
 * 住在那一區＝從地標出發；換區、往返機場、區與區之間也都是地標到地標。
 *   庫塔 Beachwalk Shopping Center、水明漾 Seminyak Square、長谷 Love Anchor、
 *   烏布 烏布皇宮、東部 Tirta Gangga、北部 Lovina、金巴蘭 GWK、
 *   烏魯瓦圖廟、努沙杜瓦 Bali Collection、沙努爾 Icon Bali Mall
 * 離地標很遠的景點（例如巴杜爾火山、Bali Farm House）仍用自己的小區算實際車程。
 *
 * 跳島（佩尼達/藍夢/科摩多）不走公路，不在這裡算，交給行程演算法當整天行程處理。
 */

import { L } from '../i18n/tp3';
import type { RegionId } from './tripPlannerSpots';

export type ZoneId =
  | 'airport'
  | 'kuta'
  | 'denpasar'
  | 'seminyak'
  | 'canggu'
  | 'tanah-lot'
  | 'jimbaran'
  | 'gwk'
  | 'uluwatu'
  | 'nusa-dua'
  | 'benoa'
  | 'sanur'
  | 'ubud'
  | 'ubud-west'
  | 'ubud-south'
  | 'tegallalang'
  | 'tampaksiring'
  | 'gianyar-coast'
  | 'bangli'
  | 'kintamani'
  | 'bedugul'
  | 'karangasem'
  | 'north';

/**
 * 路況等級：
 * - city：南部市區（庫塔/水明漾/長谷/沙努爾…），塞車嚴重
 * - town：烏布市中心、半島（金巴蘭以南），中等
 * - rural：烏布周邊鄉間
 * - mountain：山區/東部/北部，路窄彎多但車少
 */
type RoadClass = 'city' | 'town' | 'rural' | 'mountain';

export interface Zone {
  /** 大區的計算地標（只有代表大區的小區才有） */
  landmark?: string;
  /** 後台選位置用的說明（前台一律只顯示 label：網站用的大區名） */
  detail: string;
  id: ZoneId;
  label: string;
  lat: number;
  lng: number;
  road: RoadClass;
  /** 這個小區屬於哪個住宿大區（住宿只能選大區） */
  region: RegionId | null;
}

export const ZONES: Record<ZoneId, Zone> = {
  airport:        { id: 'airport',       label: '機場', detail: '機場',                lat: -8.748, lng: 115.167, road: 'city',     region: null },
  kuta:           { landmark: 'Beachwalk Shopping Center', id: 'kuta',          label: '庫塔', detail: '庫塔（地標：Beachwalk Shopping Center）',         lat: -8.7178, lng: 115.1686, road: 'city',     region: 'kuta' },
  denpasar:       { id: 'denpasar',      label: '庫塔', detail: '庫塔（往登巴薩市區方向）',              lat: -8.680, lng: 115.205, road: 'city',     region: 'kuta' },
  seminyak:       { landmark: 'Seminyak Square', id: 'seminyak',      label: '水明漾', detail: '水明漾（地標：Seminyak Square）',              lat: -8.6905, lng: 115.1586, road: 'city',     region: 'seminyak' },
  canggu:         { landmark: 'Love Anchor', id: 'canggu',        label: '長谷', detail: '長谷（地標：Love Anchor）',         lat: -8.6493, lng: 115.132, road: 'city',     region: 'canggu' },
  'tanah-lot':    { id: 'tanah-lot',     label: '長谷', detail: '長谷（海神廟一帶）',        lat: -8.622, lng: 115.092, road: 'rural',    region: 'canggu' },
  jimbaran:       { id: 'jimbaran',      label: '金巴蘭', detail: '金巴蘭（海灘、海鮮餐廳一帶）',              lat: -8.775, lng: 115.165, road: 'city',     region: 'jimbaran' },
  gwk:            { landmark: 'GWK', id: 'gwk',           label: '金巴蘭', detail: '金巴蘭（地標：GWK 文化公園）',         lat: -8.8104, lng: 115.1676, road: 'town',     region: 'jimbaran' },
  uluwatu:        { landmark: '烏魯瓦圖廟', id: 'uluwatu',       label: '烏魯瓦圖', detail: '烏魯瓦圖（地標：烏魯瓦圖廟）',            lat: -8.812, lng: 115.106, road: 'town',     region: 'uluwatu' },
  'nusa-dua':     { landmark: 'Bali Collection', id: 'nusa-dua',      label: '努沙杜瓦', detail: '努沙杜瓦（地標：Bali Collection）',            lat: -8.7983, lng: 115.229, road: 'town',     region: 'nusa-dua' },
  benoa:          { id: 'benoa',         label: '努沙杜瓦', detail: '努沙杜瓦（水上活動、海龜島碼頭一帶）',          lat: -8.765, lng: 115.222, road: 'city',     region: 'nusa-dua' },
  sanur:          { landmark: 'Icon Bali Mall', id: 'sanur',         label: '沙努爾', detail: '沙努爾（地標：Icon Bali Mall）',              lat: -8.6905, lng: 115.2622, road: 'city',     region: 'sanur' },
  ubud:           { landmark: '烏布皇宮', id: 'ubud',          label: '烏布', detail: '烏布（地標：烏布皇宮；市區、市場）',            lat: -8.5069, lng: 115.2625, road: 'town',     region: 'ubud' },
  'ubud-west':    { id: 'ubud-west',     label: '烏布', detail: '烏布（西側：仙女園、叢林泳池、泛舟）',   lat: -8.470, lng: 115.240, road: 'rural',    region: 'ubud' },
  'ubud-south':   { id: 'ubud-south',    label: '烏布', detail: '烏布（南側：動物園、鳥園、瀑布）',  lat: -8.585, lng: 115.255, road: 'rural',    region: 'ubud' },
  tegallalang:    { id: 'tegallalang',   label: '烏布', detail: '烏布（北側：梯田、叢林鞦韆）',            lat: -8.432, lng: 115.279, road: 'rural',    region: 'ubud' },
  tampaksiring:   { id: 'tampaksiring',  label: '烏布', detail: '烏布（聖泉寺一帶）',        lat: -8.415, lng: 115.315, road: 'rural',    region: 'ubud' },
  'gianyar-coast':{ id: 'gianyar-coast', label: '烏布', detail: '烏布（東南海岸：Bali Safari、Varuna）',          lat: -8.582, lng: 115.355, road: 'rural',    region: 'ubud' },
  bangli:         { id: 'bangli',        label: '烏布', detail: '烏布（東側：Penglipuran 傳統村落）',              lat: -8.422, lng: 115.359, road: 'mountain', region: null },
  kintamani:      { id: 'kintamani',     label: '烏布', detail: '烏布（巴杜爾火山、巴杜爾湖，離市區 1 小時多）',lat: -8.262, lng: 115.360, road: 'mountain', region: null },
  bedugul:        { id: 'bedugul',       label: '烏布', detail: '烏布（中部山區：Bedugul、Bali Farm House 一帶）', lat: -8.265, lng: 115.165, road: 'mountain', region: null },
  karangasem:     { landmark: 'Tirta Gangga', id: 'karangasem',    label: '東部', detail: '東部（地標：Tirta Gangga 恆河聖泉；天空之門也在這區）',    lat: -8.4121, lng: 115.5872, road: 'mountain', region: 'east-bali' },
  north:          { landmark: 'Lovina', id: 'north',         label: '北部', detail: '北部（地標：Lovina；只有沿海）',      lat: -8.1595, lng: 115.026, road: 'mountain', region: null },
};

/** 大區 → 計算車程用的地標小區（住宿、換區、機場接送都從這裡算） */
export const REGION_HOME_ZONE: Partial<Record<RegionId, ZoneId>> = {
  kuta: 'kuta',
  seminyak: 'seminyak',
  canggu: 'canggu',
  jimbaran: 'gwk',
  uluwatu: 'uluwatu',
  'nusa-dua': 'nusa-dua',
  sanur: 'sanur',
  ubud: 'ubud',
  'east-bali': 'karangasem',
};

/**
 * 在地常見離峰車程（分鐘，取常見區間偏高的一端：寧可排鬆）。
 * 依包車司機與實際走過的經驗整理；有列在這裡的組合一律以此為準，
 * 沒列到的才用下方公式估。新增/校正請直接改這張表。
 */
const KNOWN_NORMAL: [ZoneId, ZoneId, number][] = [
  ['airport', 'kuta', 25], ['airport', 'denpasar', 35], ['airport', 'seminyak', 45],
  ['airport', 'canggu', 70], ['airport', 'tanah-lot', 90], ['airport', 'jimbaran', 25],
  ['airport', 'gwk', 35], ['airport', 'uluwatu', 70], ['airport', 'nusa-dua', 35],
  ['airport', 'benoa', 30], ['airport', 'sanur', 35], ['airport', 'ubud', 100],
  ['kuta', 'denpasar', 30], ['kuta', 'seminyak', 35], ['kuta', 'canggu', 60],
  ['kuta', 'tanah-lot', 80], ['kuta', 'jimbaran', 30], ['kuta', 'gwk', 40],
  ['kuta', 'uluwatu', 80], ['kuta', 'nusa-dua', 40], ['kuta', 'benoa', 35],
  ['kuta', 'sanur', 45], ['kuta', 'ubud', 105],
  ['denpasar', 'seminyak', 35], ['denpasar', 'sanur', 30], ['denpasar', 'ubud', 75],
  ['seminyak', 'canggu', 40], ['seminyak', 'tanah-lot', 65], ['seminyak', 'jimbaran', 45],
  ['seminyak', 'gwk', 55], ['seminyak', 'uluwatu', 100], ['seminyak', 'nusa-dua', 55],
  ['seminyak', 'benoa', 50], ['seminyak', 'sanur', 50], ['seminyak', 'ubud', 105],
  ['canggu', 'tanah-lot', 35], ['canggu', 'jimbaran', 70], ['canggu', 'gwk', 80],
  ['canggu', 'uluwatu', 125], ['canggu', 'nusa-dua', 80], ['canggu', 'benoa', 75],
  ['canggu', 'sanur', 70], ['canggu', 'ubud', 105],
  ['tanah-lot', 'ubud', 95], ['tanah-lot', 'uluwatu', 140],
  ['jimbaran', 'gwk', 20], ['jimbaran', 'uluwatu', 50], ['jimbaran', 'nusa-dua', 30],
  ['jimbaran', 'benoa', 30], ['jimbaran', 'sanur', 45], ['jimbaran', 'ubud', 110],
  ['gwk', 'uluwatu', 40], ['gwk', 'nusa-dua', 25], ['gwk', 'benoa', 30],
  ['gwk', 'sanur', 45], ['gwk', 'ubud', 115],
  ['uluwatu', 'nusa-dua', 50], ['uluwatu', 'benoa', 55], ['uluwatu', 'sanur', 70],
  ['uluwatu', 'ubud', 145],
  ['nusa-dua', 'benoa', 15], ['nusa-dua', 'sanur', 35], ['nusa-dua', 'ubud', 105],
  ['benoa', 'sanur', 30], ['benoa', 'ubud', 100],
  ['sanur', 'ubud', 70], ['sanur', 'ubud-south', 50], ['sanur', 'gianyar-coast', 50],
  ['sanur', 'karangasem', 120], ['sanur', 'kintamani', 110],
  ['ubud', 'ubud-west', 30], ['ubud', 'ubud-south', 35], ['ubud', 'tegallalang', 30],
  ['ubud', 'tampaksiring', 40], ['ubud', 'gianyar-coast', 45], ['ubud', 'bangli', 55],
  ['ubud', 'kintamani', 75], ['ubud', 'karangasem', 110], ['ubud', 'north', 150],
  ['tegallalang', 'tampaksiring', 20], ['tegallalang', 'kintamani', 50],
  ['tampaksiring', 'kintamani', 45], ['tampaksiring', 'bangli', 30],
  ['bangli', 'kintamani', 45], ['karangasem', 'kintamani', 120],
  ['seminyak', 'karangasem', 165], ['seminyak', 'kintamani', 150], ['seminyak', 'north', 180],
  ['canggu', 'north', 165], ['kuta', 'karangasem', 155], ['kuta', 'kintamani', 150],
  ['uluwatu', 'karangasem', 180],
  // Bedugul 中部山區（Bali Farm House）：網站歸在烏布
  ['ubud', 'bedugul', 95], ['ubud-west', 'bedugul', 85], ['seminyak', 'bedugul', 120], ['canggu', 'bedugul', 105],
  ['tanah-lot', 'bedugul', 80], ['kuta', 'bedugul', 125], ['airport', 'bedugul', 130], ['sanur', 'bedugul', 120],
  ['jimbaran', 'bedugul', 140], ['nusa-dua', 'bedugul', 145], ['uluwatu', 'bedugul', 165], ['north', 'bedugul', 60],
  ['kintamani', 'bedugul', 110],
  // 地標到地標（2026-12-05 起所有大區車程以地標計）：補齊 GWK、Tirta Gangga、Lovina 的組合
  ['gwk', 'canggu', 80], ['gwk', 'karangasem', 160], ['gwk', 'north', 190], ['gwk', 'kintamani', 150],
  ['gwk', 'bedugul', 145], ['gwk', 'tanah-lot', 100], ['gwk', 'ubud-south', 85], ['gwk', 'gianyar-coast', 80],
  ['karangasem', 'airport', 145], ['karangasem', 'canggu', 170], ['karangasem', 'nusa-dua', 150],
  ['karangasem', 'north', 180], ['karangasem', 'gianyar-coast', 75], ['karangasem', 'bangli', 80],
  ['north', 'airport', 185], ['north', 'kuta', 180], ['north', 'sanur', 180], ['north', 'nusa-dua', 195],
  ['north', 'uluwatu', 220], ['north', 'kintamani', 90], ['north', 'tanah-lot', 150], ['north', 'tegallalang', 140],
];

/** 公式備援：每「直線公里」要花的分鐘數，依兩端路況平均 */
const PACE: Record<RoadClass, number> = { city: 3.4, town: 2.8, rural: 2.4, mountain: 2.3 };
/** 每段固定加上的上下車、找停車位、走到入口的時間 */
const OVERHEAD_MIN = 10;
/** 同小區內移動 */
const SAME_ZONE_MIN = 15;

function haversineKm(a: Zone, b: Zone): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export interface DriveTime {
  /** 離峰車程（分鐘） */
  normal: number;
  /** 尖峰車程（分鐘，平日 7–9 點、16–19 點） */
  peak: number;
}

const pairKey = (a: ZoneId, b: ZoneId) => (a < b ? `${a}|${b}` : `${b}|${a}`);
const known = new Map<string, number>(KNOWN_NORMAL.map(([a, b, m]) => [pairKey(a, b), m]));
const cache = new Map<string, DriveTime>();

function roundTo5(n: number): number {
  return Math.max(5, Math.round(n / 5) * 5);
}

/** 只用公式估（給檢查腳本對照用；行程請用 driveTime） */
export function estimateMinutes(from: ZoneId, to: ZoneId): number {
  const a = ZONES[from];
  const b = ZONES[to];
  const pace = (PACE[a.road] + PACE[b.road]) / 2;
  return roundTo5(OVERHEAD_MIN + haversineKm(a, b) * pace);
}

/** 兩個小區之間的車程（對稱） */
export function driveTime(from: ZoneId, to: ZoneId): DriveTime {
  if (from === to) return { normal: SAME_ZONE_MIN, peak: SAME_ZONE_MIN + 5 };
  const key = pairKey(from, to);
  const hit = cache.get(key);
  if (hit) return hit;
  const a = ZONES[from];
  const b = ZONES[to];
  const normal = known.get(key) ?? estimateMinutes(from, to);
  // 只要有一端在南部市區，尖峰就會明顯塞車
  const peakFactor = a.road === 'city' || b.road === 'city' ? 1.45 : 1.2;
  const result = { normal, peak: roundTo5(normal * peakFactor) };
  cache.set(key, result);
  return result;
}

/** 進出長谷（一端在長谷、另一端在其他區域）：尖峰時間一律是平常車程 ×2（站長 2026-12-22） */
export function crossCanggu(from: ZoneId, to: ZoneId): boolean {
  return (ZONES[to]?.region === 'canggu') !== (ZONES[from]?.region === 'canggu');
}
/** 車程（含進出長谷的尖峰 ×2） */
export function driveTimeTo(from: ZoneId, to: ZoneId): DriveTime {
  const t = driveTime(from, to);
  return crossCanggu(from, to) ? { normal: t.normal, peak: Math.max(t.normal * 2, t.peak) } : t;
}

/** 住宿大區之間的車程（以飯店所在小區計） */
export function regionDriveTime(from: RegionId, to: RegionId): DriveTime | null {
  const a = REGION_HOME_ZONE[from];
  const b = REGION_HOME_ZONE[to];
  if (!a || !b) return null;
  return driveTime(a, b);
}

/** 各大區的地標小區（後台手動填車程用） */
export const LANDMARK_ZONES: ZoneId[] = (Object.keys(ZONES) as ZoneId[]).filter((z) => ZONES[z].landmark);

/**
 * 後台手動填的車程（站長 2026-12-06）：某個景點離各區地標幾分鐘。
 * 為這個景點建一個專屬小區：位置沿用選的「實際位置」，填了的地標組合一律用手動的分鐘數，
 * 沒填的照原本方式估算。回傳新小區的 id，景點的 zone 改成它。
 */
export function registerCustomZone(id: string, base: ZoneId, minutes: Partial<Record<string, number>>): ZoneId {
  const b = ZONES[base];
  if (!b) return base;
  const zid = id as ZoneId;
  (ZONES as Record<string, Zone>)[zid] = { ...b, id: zid, landmark: undefined };
  for (const [z, m] of Object.entries(minutes)) {
    if (ZONES[z as ZoneId] && typeof m === 'number' && m > 0) known.set(pairKey(zid, z as ZoneId), Math.round(m));
  }
  cache.clear();
  return zid;
}

/** 直接設定兩個小區之間的平常車程（景點座標換算用，見 spotGeo.ts） */
export function setPairMinutes(a: string, b: string, minutes: number): void {
  known.set(pairKey(a as ZoneId, b as ZoneId), Math.max(5, Math.round(minutes)));
  cache.clear();
}
/** 改一個（自訂）小區的座標：沒有直接車程資料時，估算才會用到實際位置 */
export function setZoneCoords(id: string, lat: number, lng: number): void {
  const z = (ZONES as Record<string, Zone>)[id];
  if (z) { z.lat = lat; z.lng = lng; cache.clear(); }
}
/** 同一小區內移動的分鐘數 */
export const SAME_ZONE_MINUTES = SAME_ZONE_MIN;

/** 105 → 「1 小時 45 分」 */
export function formatMinutes(m: number): string {
  if (m < 60) return L('{m} 分', { m });
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? L('{h} 小時 {r} 分', { h, r }) : L('{h} 小時', { h });
}

/** 「約 1 小時 45 分（尖峰 2 小時 30 分）」 */
export function formatDrive(t: DriveTime): string {
  return L('約 {normal}（尖峰 {peak}）', { normal: formatMinutes(t.normal), peak: formatMinutes(t.peak) });
}
