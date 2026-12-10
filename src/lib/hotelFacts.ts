/**
 * Shared hotel data for SEO.astro (JSON-LD) and HotelQuickFacts.astro (visible block),
 * so both always read the cache and judge price freshness the same way.
 *
 * Hotel data comes from src/data/hotel-cache.json (scripts/fetch-hotel-data.mjs).
 * An article's hotels are the Agoda `hid=` links in its body.
 */
import { readFileSync, existsSync } from 'fs';
import { baliAreaFor } from './baliArea';

const CACHE_FILE = './src/data/hotel-cache.json';

export type HotelEntry = {
  id: string; name: string; stars?: number | null;
  rating?: number | null; reviews?: number | null;
  city?: string; lowestRate?: number | null; currency?: string;
  latitude?: number | null; longitude?: number | null;
  /** 快取抓取時間（ms），來自 cache.updatedAt，不在 API 回傳內 */
  fetchedAt?: number;
  /** lowestRate 是抓取日 + daysAhead 天入住的價格；舊快取沒有此欄位，當時固定是 30 */
  daysAhead?: number;
};

// 價格只在抓取後這段天數內才使用；超過就省略，避免把過期價格當現價給搜尋引擎／AI／讀者
export const OFFER_MAX_AGE_DAYS = 30;
// 價格對應的入住日離抓取日太遠（例如補抓用的 60／90 天後）就不當作現價，只保留評分與地址
export const OFFER_MAX_DAYS_AHEAD = 35;
const DAY_MS = 86400000;

let hotelMap: Record<string, HotelEntry> | null = null;
function load(): Record<string, HotelEntry> {
  if (hotelMap) return hotelMap;
  hotelMap = {};
  if (existsSync(CACHE_FILE)) {
    try {
      const raw = JSON.parse(readFileSync(CACHE_FILE, 'utf-8'));
      hotelMap = raw.hotels ?? {};
      for (const [hid, t] of Object.entries(raw.updatedAt ?? {})) {
        if (hotelMap![hid] && typeof t === 'number') hotelMap![hid].fetchedAt = t;
      }
    } catch { /* silently skip */ }
  }
  return hotelMap!;
}

/** Agoda hotel IDs linked in an article body, in order of first appearance. */
export function hotelIdsFromBody(body: string): string[] {
  const ids: string[] = [];
  const re = /agoda\.com[^)'"\s]*[?&]hid=(\d+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(body)) !== null) {
    if (!ids.includes(m[1])) ids.push(m[1]);
  }
  return ids;
}

/** Cached entries for the given IDs (IDs missing from the cache are dropped). */
export function hotelsFor(ids: string[]): HotelEntry[] {
  const map = load();
  return ids.map(id => map[id]).filter(Boolean) as HotelEntry[];
}

/** ISO date until which the cached price may be shown, or undefined if it must not be. */
export function offerValidUntil(h: HotelEntry): string | undefined {
  if (h.lowestRate == null || !h.fetchedAt) return undefined;
  if ((h.daysAhead ?? 30) > OFFER_MAX_DAYS_AHEAD) return undefined;
  const until = h.fetchedAt + OFFER_MAX_AGE_DAYS * DAY_MS;
  return until > Date.now() ? new Date(until).toISOString().slice(0, 10) : undefined;
}

export const checkedDate = (h: HotelEntry): string | undefined =>
  h.fetchedAt ? new Date(h.fetchedAt).toISOString().slice(0, 10) : undefined;

export { baliAreaFor };
