/**
 * Trip Planner V3 自我檢查：車程對照表＋範例行程。
 * 執行：
 *   npx esbuild scripts/check-trip-planner-v3.ts --bundle --platform=node --outfile=/tmp/check-tp.mjs --format=esm && node /tmp/check-tp.mjs
 */
import { driveTime, estimateMinutes, formatDrive, ZONES, type ZoneId } from '../src/data/baliZones';
import {
  buildItinerary, initSpotGeo, checkStays, suggestStays, nearbySpots, formatClock,
  type TripInput, type Stay,
} from '../src/data/tripPlannerV3';

// 在地常見車程（離峰，分鐘下限–上限）。模型的 normal 必須落在區間內或偏高一點。
const REFERENCE: [ZoneId, ZoneId, number, number][] = [
  ['airport', 'kuta', 15, 30],
  ['airport', 'seminyak', 30, 50],
  ['airport', 'canggu', 50, 75],
  ['airport', 'ubud', 75, 110],
  ['airport', 'uluwatu', 45, 70],
  ['airport', 'nusa-dua', 25, 40],
  ['airport', 'sanur', 25, 40],
  ['airport', 'jimbaran', 15, 30],
  // 地標：金巴蘭以 GWK 計
  ['airport', 'gwk', 25, 40],
  ['kuta', 'gwk', 30, 45],
  ['gwk', 'uluwatu', 20, 35],
  ['gwk', 'nusa-dua', 15, 30],
  ['gwk', 'ubud', 95, 125],
  ['sanur', 'karangasem', 100, 130],
  ['seminyak', 'north', 150, 190],
  ['kuta', 'seminyak', 20, 40],
  ['seminyak', 'canggu', 25, 45],
  ['kuta', 'canggu', 40, 65],
  ['seminyak', 'ubud', 80, 110],
  ['canggu', 'ubud', 80, 110],
  ['kuta', 'ubud', 80, 110],
  ['sanur', 'ubud', 50, 75],
  ['nusa-dua', 'ubud', 80, 115],
  ['uluwatu', 'ubud', 105, 140],
  ['kuta', 'jimbaran', 20, 35],
  ['jimbaran', 'uluwatu', 30, 45],
  ['jimbaran', 'nusa-dua', 20, 35],
  ['uluwatu', 'nusa-dua', 30, 45],
  ['seminyak', 'uluwatu', 65, 95],
  ['canggu', 'uluwatu', 85, 125],
  ['sanur', 'nusa-dua', 25, 40],
  ['sanur', 'seminyak', 35, 55],
  ['sanur', 'canggu', 50, 75],
  ['seminyak', 'tanah-lot', 45, 70],
  ['canggu', 'tanah-lot', 25, 40],
  ['ubud', 'tegallalang', 20, 35],
  ['ubud', 'tampaksiring', 30, 45],
  ['ubud', 'kintamani', 60, 80],
  ['ubud', 'bangli', 45, 65],
  ['ubud', 'karangasem', 100, 140],
  ['ubud', 'ubud-south', 25, 40],
  ['ubud', 'gianyar-coast', 35, 55],
  ['ubud', 'tanah-lot', 75, 100],
  ['ubud', 'north', 110, 160],
  ['seminyak', 'karangasem', 130, 180],
];

let bad = 0;
console.log('起點 → 終點'.padEnd(28), '模型(離峰/尖峰)', '  參考區間');
for (const [a, b, lo, hi] of REFERENCE) {
  const t = driveTime(a, b);
  const ok = t.normal >= lo && t.normal <= hi + 10;
  if (!ok) bad++;
  console.log(
    `${ok ? '  ' : '✗ '}${a} → ${b}`.padEnd(28),
    `${String(t.normal).padStart(4)} / ${String(t.peak).padStart(4)}  ${formatDrive(t).padEnd(14)}`,
    `${lo}–${hi}`,
  );
}
console.log(bad ? `\n${bad} 筆不在區間內` : '\n全部落在參考區間');

// 公式備援的誤差（只用來確認沒列進車程表的組合不會離譜）
let worst = 0;
for (const [a, b, lo, hi] of REFERENCE) {
  const e = estimateMinutes(a, b);
  const mid = (lo + hi) / 2;
  worst = Math.max(worst, Math.abs(e - mid) / mid);
  if (Math.abs(e - mid) / mid > 0.35) console.log(`  公式偏差大：${a} → ${b} 公式 ${e}，參考 ${lo}–${hi}`);
}
console.log(`公式備援最大偏差 ${(worst * 100).toFixed(0)}%`);
void ZONES;


// ── 範例行程 ──
initSpotGeo();
function show(label: string, input: TripInput, stays: Stay[]) {
  console.log(`\n════ ${label} ════`);
  console.log('住宿：' + stays.map((s) => `${s.region}×${s.nights}`).join(' → '));
  for (const w of checkStays(input, stays)) console.log(`  [${w.level}] ${w.message}`);
  const days = buildItinerary(input, stays);
  for (const d of days) {
    console.log(`\nD${d.dayNumber} ${d.dateLabel ?? ''} ${d.title}（坐車 ${d.totalDriveMinutes} 分）`);
    for (const it of d.items) {
      const tag = it.kind === 'drive' ? '🚗' : it.kind === 'spot' ? '📍' : it.kind === 'meal' ? '🍽' : it.kind === 'boat' ? '⛴' : it.kind === 'flight' ? '✈' : '🏨';
      console.log(`  ${formatClock(it.start)}–${formatClock(it.end)} ${tag} ${it.title}${it.peak && it.kind === 'drive' ? '（尖峰）' : ''}`);
    }
    for (const n of d.notes) console.log(`  ※ ${n}`);
    if (d.accommodation) console.log(`  🏨 住宿推薦 → ${d.accommodation.url}`);
    const near = nearbySpots(d, days, input).slice(0, 6);
    if (near.length) console.log('  ＋可加：' + near.map((n) => `${n.spot.name}(${n.minutes}分)`).join('、'));
  }
}

const couple: TripInput = { companion: 'couple', days: 5, arrival: 'pm', departure: 'eve', interests: ['culture', 'spa', 'food', 'photo'], startDate: '2027-01-18' };
show('情侶 5 天（AI 建議區域）', couple, suggestStays(couple));
show('情侶 5 天（使用者自選：水明漾 2 + 烏布 2）', couple, [{ region: 'seminyak', nights: 2 }, { region: 'ubud', nights: 2 }]);
const family: TripInput = { companion: 'family', days: 8, arrival: 'eve', departure: 'am', interests: ['kids', 'beach', 'snorkel'] };
show('親子 8 天（AI 建議區域）', family, suggestStays(family));
show('親子 8 天（錯誤示範：烏布 1 + 長谷 1 + 烏魯瓦圖 5）', family, [{ region: 'ubud', nights: 1 }, { region: 'canggu', nights: 1 }, { region: 'uluwatu', nights: 5 }]);
const elder: TripInput = { companion: 'elderly', days: 6, arrival: 'am', departure: 'pm', interests: ['culture', 'spa'] };
show('長輩 6 天（含佩尼達住一晚）', elder, [{ region: 'sanur', nights: 2 }, { region: 'nusa-penida', nights: 1 }, { region: 'nusa-dua', nights: 2 }]);
