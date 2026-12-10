/**
 * Maps coordinates to a Bali tourist area name (for schema.org addressLocality).
 * Nearest-centroid lookup; falls back to "Bali" when no centroid is within MAX_KM.
 * Centroids are approximate area centres, not administrative boundaries.
 */
const AREAS: { name: string; lat: number; lng: number; km?: number }[] = [
  { name: 'Ubud', lat: -8.507, lng: 115.263, km: 15 }, // 含北邊 Tegallalang / Payangan，這些飯店也自稱 Ubud
  { name: 'Seminyak', lat: -8.691, lng: 115.168 },
  { name: 'Canggu', lat: -8.648, lng: 115.138 },
  { name: 'Seseh', lat: -8.615, lng: 115.095 },
  { name: 'Kuta', lat: -8.718, lng: 115.169 },
  { name: 'Jimbaran', lat: -8.790, lng: 115.165 },
  // Bukit 半島南段（Karma Kandara、Umana、Bali Bio Villas 等），離 Jimbaran 中心 4–6 公里
  { name: 'Ungasan', lat: -8.836, lng: 115.158, km: 2.2 },
  { name: 'Ungasan', lat: -8.841, lng: 115.190, km: 2.5 }, // Pandawa／Kutuh 一帶
  { name: 'Uluwatu', lat: -8.829, lng: 115.088 },
  { name: 'Nusa Dua', lat: -8.801, lng: 115.231 },
  { name: 'Sanur', lat: -8.690, lng: 115.263 },
  { name: 'Sidemen', lat: -8.470, lng: 115.440 },
  { name: 'Candidasa', lat: -8.510, lng: 115.570 },
  { name: 'Amed', lat: -8.347, lng: 115.659 },
  { name: 'Nusa Penida', lat: -8.727, lng: 115.544 },
  { name: 'Nusa Lembongan', lat: -8.676, lng: 115.455 },
  { name: 'Munduk', lat: -8.263, lng: 115.065 },
  { name: 'Bedugul', lat: -8.275, lng: 115.168 },
  { name: 'Lovina', lat: -8.160, lng: 115.025 },
  { name: 'Pemuteran', lat: -8.140, lng: 114.660 },
];

const DEFAULT_KM = 8;
const FAR_KM = 80;

function km(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const r = Math.PI / 180;
  const a =
    Math.sin(((lat2 - lat1) * r) / 2) ** 2 +
    Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lng2 - lng1) * r) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}

export function baliAreaFor(lat?: number | null, lng?: number | null): string | null {
  if (typeof lat !== 'number' || typeof lng !== 'number') return 'Bali';
  let best: string | null = null;
  let bestD = Infinity;
  let nearest = Infinity;
  for (const a of AREAS) {
    const d = km(lat, lng, a.lat, a.lng);
    nearest = Math.min(nearest, d);
    if (d <= (a.km ?? DEFAULT_KM) && d < bestD) { bestD = d; best = a.name; }
  }
  if (best) return best;
  return nearest > FAR_KM ? null : 'Bali';
}
