/**
 * 景點實際位置 → 車程修正（OpenStreetMap 座標 + OSRM 道路車程，離線算好存在 spotDrive.json）。
 *
 * 原則（2026-12 站長同意的做法）：
 * - 區到區的車程表（baliZones 的手調表）不動，裡面已含峇里島塞車。
 * - OSRM 只拿來量「景點離它所在小區中心多遠、往哪個方向」，再乘倍數（OSRM 是不塞車的理論值）。
 *   景點 S（所在小區 Z）到小區 X：T(Z,X) + f ×（OSRM(S,X) − OSRM(Z,X)）
 *   f 照所在小區的路況：市區 2.27（整體比對算出來的）、小鎮 2.0、鄉間 1.8、山區 1.6
 * - 後台手動填的分鐘數一律優先。
 * - 只在行程規劃前台呼叫（不要在模組載入時改 spot.zone：後台頁面也會讀景點庫）。
 */
import coords from './spotCoords.json';
import matrix from './spotDrive.json';
import { ZONES, driveTime, registerCustomZone, setPairMinutes, setZoneCoords, SAME_ZONE_MINUTES, type ZoneId } from './baliZones';
import type { Spot } from './tripPlannerSpots';

const FACTOR: Record<string, number> = { city: 2.27, town: 2.0, rural: 1.8, mountain: 1.6 };
const factorOf = (z: ZoneId) => FACTOR[ZONES[z].road] ?? 2;
const idx = new Map<string, number>((matrix as { ids: string[] }).ids.map((id, i) => [id, i]));
const m = (matrix as { m: number[][] }).m;
const baseZones = (matrix as { ids: string[] }).ids.filter((id) => id in ZONES && !id.includes(':')) as ZoneId[];

/** 後台貼的座標（優先於 spotCoords.json；改過座標的景點不用預先算好的 OSRM 車程） */
const jsonCoords = coords as Record<string, { lat: number; lng: number }>;
const adminCoords = new Map<string, { lat: number; lng: number }>();
export function setAdminCoords(id: string, lat?: number, lng?: number): void {
  const j = jsonCoords[id];
  // 後台座標和算 OSRM 時用的一樣（例：從 Excel 匯入後重算過），就照道路車程，不用直線估
  if (typeof lat === 'number' && typeof lng === 'number' && isFinite(lat) && isFinite(lng) && !(j && Math.abs(j.lat - lat) < 2e-5 && Math.abs(j.lng - lng) < 2e-5)) adminCoords.set(id, { lat, lng });
  else adminCoords.delete(id);
}
function coordsOf(id: string): { lat: number; lng: number } | undefined {
  if (adminCoords.has(id)) return adminCoords.get(id);
  if (jsonCoords[id]) return jsonCoords[id];
  const z = (ZONES as Record<string, { lat: number; lng: number }>)[id];
  return z && !id.includes(':') ? { lat: z.lat, lng: z.lng } : undefined;
}
function km(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const rad = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
/** 沒有預先算好的 OSRM 車程時，用直線距離估不塞車的分鐘數（照 5,000 組 OSRM 結果擬合） */
const freeFlow = (d: number) => 1.5 + 1.1 * d + 5 * (1 - Math.exp(-d / 4));

/** est＝true：一律用直線距離估（跟估算的那一邊比，才不會一邊實際道路、一邊估算而算偏） */
function osrm(a: string, b: string, est = false): number | null {
  const i = idx.get(a), j = idx.get(b);
  if (!est && i !== undefined && j !== undefined && !adminCoords.has(a) && !adminCoords.has(b)) {
    const v = m[i][j];
    if (v >= 0) return v;
  }
  const ca = coordsOf(a), cb = coordsOf(b);
  return ca && cb ? freeFlow(km(ca, cb)) : null;
}
const round5 = (x: number) => Math.round(x / 5) * 5;

/** 景點原本（後台選的）所在小區；套用後 spot.zone 會變成 g:/c: 開頭的自訂小區 */
const baseOf = new Map<string, ZoneId>();
/** 後台手動填的車程（到各地標小區） */
const manualOf = new Map<string, Record<string, number>>();

export function setManualDrive(id: string, drive?: Record<string, number>): void {
  const d = Object.fromEntries(Object.entries(drive ?? {}).filter(([z, v]) => z in ZONES && typeof v === 'number' && v > 0));
  if (Object.keys(d).length) manualOf.set(id, d); else manualOf.delete(id);
}

/** 景點座標（後台填的優先，再來是自動找到的）；給 Google 地圖路線用 */
export function spotLatLng(id: string): { lat: number; lng: number } | undefined {
  return adminCoords.get(id) ?? jsonCoords[id];
}
export function hasCoords(id: string): boolean {
  return adminCoords.has(id) || id in jsonCoords;
}
/** 自動找到的座標（OpenStreetMap），給後台顯示 */
export function autoCoordsOf(id: string): { lat: number; lng: number } | undefined {
  return jsonCoords[id];
}

/**
 * 依座標替景點建立自己的小區。可以重複呼叫（後台修改載入後再呼叫一次）。
 * spots：整個景點庫（內建＋後台新增）。
 */
export function applySpotGeo(spots: Spot[]): void {
  const geo: { s: Spot; base: ZoneId }[] = [];
  for (const s of spots) {
    if (!s.zone) continue;
    const base = (s.zone.includes(':') ? baseOf.get(s.id) : s.zone) as ZoneId | undefined;
    if (!base || !ZONES[base] || base.includes(':')) continue;
    baseOf.set(s.id, base);
    const c = adminCoords.get(s.id) ?? jsonCoords[s.id];
    const own = osrm(s.id, base);
    const manual = manualOf.get(s.id);
    // 沒座標、或就在小區中心（例：烏布皇宮＝烏布的地標）：照小區算，有手動車程才建自訂小區
    if (!c || own === null || own <= 1) {
      s.zone = manual ? registerCustomZone(`c:${s.id}`, base, manual) : base;
      continue;
    }
    const f = factorOf(base);
    const zid = registerCustomZone(`g:${s.id}`, base, {});
    setZoneCoords(zid, c.lat, c.lng);
    for (const x of baseZones) {
      if (x === base) { setPairMinutes(zid, x, Math.max(10, round5(5 + f * own))); continue; }
      const sx = osrm(s.id, x), zx = osrm(base, x, adminCoords.has(s.id));
      const t = driveTime(base, x).normal;
      // 下限：景點自己到那裡的道路車程 × 路況倍數（小區中心的 OSRM 路線繞遠時，相減會算得太短，例：仙女園到烏布皇宮變 5 分）
      setPairMinutes(zid, x, sx === null || zx === null ? t : Math.max(10, round5(f * sx), round5(t + f * (sx - zx))));
    }
    for (const [z, v] of Object.entries(manual ?? {})) setPairMinutes(zid, z, v);
    s.zone = zid;
    geo.push({ s, base });
  }
  // 有座標的景點之間
  for (let i = 0; i < geo.length; i++) {
    for (let j = i + 1; j < geo.length; j++) {
      const a = geo[i], b = geo[j];
      const ab = osrm(a.s.id, b.s.id);
      if (ab === null) continue;
      let v: number;
      const f = (factorOf(a.base) + factorOf(b.base)) / 2;
      if (a.base === b.base) v = Math.max(10, round5(5 + f * ab));
      else {
        const zz = osrm(a.base, b.base, adminCoords.has(a.s.id) || adminCoords.has(b.s.id));
        const t = driveTime(a.base, b.base).normal;
        v = zz === null ? t : Math.max(10, round5(f * ab), round5(t + f * (ab - zz)));
      }
      setPairMinutes(a.s.zone!, b.s.zone!, v);
    }
  }
}

/** 景點後台選的小區（套用座標前） */
export function baseZoneOf(s: Spot): ZoneId | undefined {
  return s.zone?.includes(':') ? baseOf.get(s.id) : s.zone;
}

export { SAME_ZONE_MINUTES };
