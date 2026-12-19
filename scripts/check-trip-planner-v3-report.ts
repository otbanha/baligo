/**
 * 重跑 2026-12-19 實測報告的 10 組條件，並自動檢查硬限制（用線上後台景點資料）。
 * 執行：
 *   curl -s https://gobaligo.id/api/trip-planner-spots -o /tmp/tp-spots.json
 *   npx esbuild scripts/check-trip-planner-v3-report.ts --bundle --platform=node --outfile=/tmp/tp-report.mjs --format=esm && node /tmp/tp-report.mjs /tmp/tp-spots.json [-v]
 */
import { readFileSync } from 'node:fs';
import { driveTime, ZONES, type ZoneId } from '../src/data/baliZones';
import {
  buildItinerary, checkStays, suggestStays, formatClock, registerExtraSpots, retimeDay, spotById, isMealSpot,
  addDayFor, switchStayFor, nearestStayRegion,
  type TripInput, type Stay, type PlannedDay,
} from '../src/data/tripPlannerV3';

const file = process.argv[2];
if (file) registerExtraSpots(JSON.parse(readFileSync(file, 'utf8')));
const verbose = process.argv.includes('-v');

type Case = [string, TripInput, Stay[] | null];
const CASES: Case[] = [
  ['1 情侶5天', { companion: 'couple', days: 5, arrival: 'pm', departure: 'pm', interests: [] }, null],
  ['2 親子4天', { companion: 'family', days: 4, arrival: 'am', departure: 'eve', interests: ['kids', 'beach'], mustSpotIds: ['k_waterbom', 'u_marine', 'u_zoo'] }, null],
  ['3 長輩6天', { companion: 'elderly', days: 6, arrival: 'pm', departure: 'am', interests: ['culture', 'spa'], mustSpotIds: ['u_palace', 'u_tirta', 'u_terraces'] }, [{ region: 'ubud', nights: 3 }, { region: 'nusa-dua', nights: 2 }]],
  ['4 一人3天', { companion: 'solo', days: 3, arrival: 'eve', departure: 'am', interests: ['surf', 'night'] }, [{ region: 'canggu', nights: 2 }]],
  ['5 朋友7天', { companion: 'friends', days: 7, arrival: 'am', departure: 'pm', interests: ['surf', 'beachclub', 'night', 'atv'], mustSpotIds: ['atv', 'rafting', 'u_jeep'] }, null],
  ['6 團體10天', { companion: 'group', days: 10, arrival: 'pm', departure: 'pm', interests: ['culture', 'food', 'spa', 'photo'] }, [{ region: 'ubud', nights: 4 }, { region: 'uluwatu', nights: 3 }, { region: 'seminyak', nights: 2 }]],
  ['7 情侶2天', { companion: 'couple', days: 2, arrival: 'am', departure: 'eve', interests: ['beach', 'spa'], mustSpotIds: ['u_palace', 'ji_seafood'] }, null],
  ['8 朋友14天', { companion: 'friends', days: 14, arrival: 'eve', departure: 'am', interests: [] }, null],
  ['9 情侶5天', { companion: 'couple', days: 5, arrival: 'pm', departure: 'pm', interests: ['photo', 'snorkel'], mustSpotIds: ['eb_lempuyang', 'np_snorkel', 'ko_tour', 'nl_tour'] }, null],
  ['10 情侶4天', { companion: 'couple', days: 4, arrival: 'am', departure: 'pm', interests: [], mustSpotIds: ['u_palace', 'u_tirta', 'u_terraces', 'u_monkey', 'u_swing', 'cg_tanah', 'ul_temple', 'ul_kecak', 'ji_gwk', 'ji_seafood', 'k_waterbom', 'se_sunset', 'cg_beachclub', 'eb_lempuyang', 'atv', 'rafting', 'u_jeep', 'k_azul'] }, [{ region: 'seminyak', nights: 3 }]],
  ['11 親子5天 （烏布日別跑去沙努爾看海龜）', { companion: 'family', days: 5, arrival: 'pm', departure: 'pm', interests: [], mustSpotIds: ['k_trans'] }, [{ region: 'ubud', nights: 2 }, { region: 'kuta', nights: 2 }]],
];

const fail: string[] = [];
const venue = (name: string) => name.replace(/\s.*$|夜間表演$/, '');
for (const [label, input, manual] of CASES) {
  const stays = manual ?? suggestStays(input);
  const days = buildItinerary(input, stays);
  const total = days.reduce((n, d) => n + d.totalDriveMinutes, 0);
  const placed = new Set(days.flatMap((d) => d.items.map((i) => i.spotId)));
  const missing = (input.mustSpotIds ?? []).filter((id) => !placed.has(id)).map((id) => spotById[id]?.name ?? id);
  console.log(`\n■ ${label}｜${stays.map((s) => `${s.region}${s.nights}`).join('→')}｜總車程 ${Math.floor(total / 60)}h${total % 60}${missing.length ? `｜沒排：${missing.join('、')}` : ''}`);
  for (const w of checkStays(input, stays)) if (verbose) console.log(`  [${w.level}] ${w.message}`);
  for (const d of days) {
    const r = retimeDay(d, days, input);
    const spots = d.items.filter((i) => i.kind === 'spot' && !(i.spotId && spotById[i.spotId] && isMealSpot(spotById[i.spotId])));
    const back = d.items.length ? d.items[d.items.length - 1].end : 0;
    console.log(`  D${d.dayNumber} ${d.type.padEnd(9)} ${d.title}｜${spots.length} 景點｜車 ${d.totalDriveMinutes} 分｜結束 ${formatClock(back)}`);
    if (verbose) for (const it of d.items) console.log(`      ${formatClock(it.start)}–${formatClock(it.end)} ${it.kind} ${it.title}`);
    const err = (m: string) => fail.push(`${label} D${d.dayNumber}：${m}`);
    for (const a of r.alerts) if (a.level === 'error') err(a.message);
    const names = d.items.filter((i) => i.kind === 'spot').map((i) => venue(i.title));
    const dup = names.filter((n, k) => names.indexOf(n) !== k);
    if (dup.length > 1) err(`同場地排太多次：${dup.join('、')}`);
    if (d.totalDriveMinutes > 240 && d.type === 'normal') err(`車程 ${d.totalDriveMinutes} 分`);
    const lunch = d.items.find((i) => i.kind === 'meal' && i.title === '午餐');
    if (lunch && lunch.start > 14 * 60) err(`午餐 ${formatClock(lunch.start)}`);
  }
}
// 車程表三角不等式：A→C 比繞 B 還久 15 分以上，表裡某一格可能填錯
const zs = Object.keys(ZONES) as ZoneId[];
for (const a of zs) for (const c of zs) {
  if (a >= c) continue;
  const ac = driveTime(a, c).normal;
  const via = zs.find((b) => b !== a && b !== c && ac > driveTime(a, b).normal + driveTime(b, c).normal + 15);
  if (via) console.log(`  車程表：${a}→${c} ${ac} 分，繞 ${via} 只要 ${driveTime(a, via).normal + driveTime(via, c).normal} 分`);
}
console.log(fail.length ? `\n✗ ${fail.length} 個問題\n${fail.join('\n')}` : '\n✓ 硬限制都過了');

// ── 加一天／換住宿區：用第 10 組（住水明漾 3 晚、烏布景點排不進） ──
{
  const [, input, stays] = CASES[9];
  const add = addDayFor(input, stays!, 'u_monkey');
  const sw = switchStayFor(input, stays!, 'u_monkey');
  const fmt = (s: Stay[]) => s.map((x) => `${x.region}${x.nights}`).join('→');
  console.log(`\n加一天：${add && `${add.days} 天 ${fmt(add.stays)}`}｜換住宿區：${sw && fmt(sw.stays)}`);
  console.assert(add && add.days === 5 && add.stays.reduce((n, s) => n + s.nights, 0) === 4 && add.region === 'ubud', 'addDayFor');
  console.assert(sw && sw.stays.reduce((n, s) => n + s.nights, 0) === 3 && sw.stays.some((s) => s.region === 'ubud'), 'switchStayFor');
  for (const [label, s, inp] of [['加一天', add!.stays, { ...input, days: add!.days }], ['換住宿區', sw!.stays, input]] as const) {
    const days = buildItinerary(inp, s);
    const placed = new Set(days.flatMap((d) => d.items.map((i) => i.spotId)));
    console.log(`  ${label}後，烏布的指定景點排進 ${['u_palace', 'u_tirta', 'u_terraces', 'u_monkey', 'u_swing'].filter((id) => placed.has(id)).length}/5`);
  }
  console.assert(addDayFor({ ...input, days: 14 }, stays!, 'u_monkey') === null, '14 天上限');
  console.assert(nearestStayRegion(spotById.ko_tour) === null, '科摩多');
  // 建議的做法一定要真的排得進去
  const in5 = { ...input, days: add!.days };
  const lemp = switchStayFor(in5, add!.stays, 'eb_lempuyang');
  const lempAdd = addDayFor(in5, add!.stays, 'eb_lempuyang');
  console.log(`  再排天空之門：換住宿區 ${lemp ? fmt(lemp.stays) : '排不進，不顯示'}｜加一天 ${lempAdd ? fmt(lempAdd.stays) : '排不進，不顯示'}`);
  if (lemp) console.assert(buildItinerary(in5, lemp.stays).some((d) => d.items.some((i) => i.spotId === 'eb_lempuyang')), 'lempuyang placed');
}
