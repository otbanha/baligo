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

function osrm(a: string, b: string): number | null {
  const i = idx.get(a), j = idx.get(b);
  if (i === undefined || j === undefined) return null;
  const v = m[i][j];
  return v < 0 ? null : v;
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

export function hasCoords(id: string): boolean {
  return id in (coords as Record<string, unknown>);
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
    const c = (coords as Record<string, { lat: number; lng: number }>)[s.id];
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
      const sx = osrm(s.id, x), zx = osrm(base, x);
      const t = driveTime(base, x).normal;
      setPairMinutes(zid, x, sx === null || zx === null ? t : Math.max(5, round5(t + f * (sx - zx))));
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
        const zz = osrm(a.base, b.base);
        const t = driveTime(a.base, b.base).normal;
        v = zz === null ? t : Math.max(5, round5(t + f * (ab - zz)));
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
