/**
 * 用 OpenStreetMap 的 OSRM 路線服務，算出「各小區中心＋有座標的景點」兩兩之間的道路車程（沒有塞車的理想時間）。
 *
 *   npx tsx scripts/build-spot-drive.ts
 *
 * 讀 src/data/spotCoords.json（景點座標），寫 src/data/spotDrive.json。
 * 這裡存的是 OSRM 的原始分鐘數；行程規劃再拿它跟手調的區對區車程表合併（見 src/data/spotGeo.ts），
 * 塞車的部分還是照表。新增或修正景點座標後重跑一次就好。
 *
 * OSRM 公開服務只適合少量使用：一次最多 100 個點、每次請求間隔 1 秒以上。
 */
import { writeFileSync, readFileSync } from 'node:fs';
import { ZONES } from '../src/data/baliZones';

const coords: Record<string, { lat: number; lng: number }> = JSON.parse(readFileSync(new URL('../src/data/spotCoords.json', import.meta.url), 'utf8'));

const points: { id: string; lat: number; lng: number }[] = [
  ...Object.values(ZONES).map((z) => ({ id: z.id, lat: z.lat, lng: z.lng })),
  ...Object.entries(coords).map(([id, c]) => ({ id, lat: c.lat, lng: c.lng })),
];
const n = points.length;
const CHUNK = 50;
const m: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

for (let i = 0; i < n; i += CHUNK) {
  for (let k = 0; k < n; k += CHUNK) {
    const src = points.slice(i, i + CHUNK);
    const dst = points.slice(k, k + CHUNK);
    const all = [...src, ...dst];
    const url = `https://router.project-osrm.org/table/v1/driving/${all.map((p) => `${p.lng},${p.lat}`).join(';')}`
      + `?sources=${src.map((_, j) => j).join(';')}&destinations=${dst.map((_, j) => src.length + j).join(';')}&annotations=duration`;
    const res = await fetch(url, { headers: { 'User-Agent': 'gobaligo-trip-planner/1.0 (drive-time batch)' } });
    const j = (await res.json()) as { code: string; durations: (number | null)[][] };
    if (j.code !== 'Ok') throw new Error(`OSRM: ${j.code}`);
    j.durations.forEach((row, a) => row.forEach((sec, b) => { m[i + a][k + b] = sec == null ? -1 : Math.round(sec / 6) / 10; }));
    console.log(`rows ${i}–${i + src.length - 1} × cols ${k}–${k + dst.length - 1} ok`);
    await sleep(1100);
  }
}
// 來回取平均（單行道會讓 A→B 和 B→A 不一樣，行程規劃用對稱的車程）
for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
  const v = m[a][b] < 0 || m[b][a] < 0 ? -1 : Math.round(((m[a][b] + m[b][a]) / 2) * 10) / 10;
  m[a][b] = m[b][a] = v;
}
writeFileSync(new URL('../src/data/spotDrive.json', import.meta.url), JSON.stringify({ generated: new Date().toISOString().slice(0, 10), ids: points.map((p) => p.id), m }));
console.log(`${n} points written`);
