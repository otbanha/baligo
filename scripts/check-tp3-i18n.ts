/**
 * 行程規劃 V3、旅遊記帳的翻譯檢查：列出程式裡用到、但英文／印尼文對照表還沒翻的文字。
 * 用法：npx tsx scripts/check-tp3-i18n.ts          列出缺的
 *       npx tsx scripts/check-tp3-i18n.ts --json   輸出全部鍵值（JSON）
 *       npx tsx scripts/check-tp3-i18n.ts --spots /tmp/spots.json
 *         列出後台景點還沒有英文／印尼文名稱或備註的（JSON 用 curl -s "https://gobaligo.id/api/trip-planner-spots" > /tmp/spots.json 取得）
 */
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import * as EN from '../src/i18n/tp3.en';
import * as ID from '../src/i18n/tp3.id';

const FILES = [
  'src/components/TripPlannerV3.astro',
  'src/data/tripPlannerV3.ts',
  'src/data/tripPlannerV3Text.ts',
  'src/data/baliZones.ts',
  'src/components/TripBudget.astro',
  'src/lib/tripBudget.ts',
];

/** 抓 L('…')、t('…')、Lx(lang, '…') 的第一個字串參數 */
function keysIn(src: string): string[] {
  const out: string[] = [];
  const re = /\b(?:L|t|tb)\(\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")|\bLx\([^,]+,\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")/g;
  for (const m of src.matchAll(re)) {
    const lit = m[1] ?? m[2];
    // eslint-disable-next-line no-new-func
    out.push(new Function(`return ${lit}`)() as string);
  }
  return out;
}

const keys = [...new Set(FILES.flatMap((f) => { try { return keysIn(readFileSync(f, 'utf8')); } catch { return []; } }))]
  .filter((k) => /[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/.test(k));
// 資料表裡的中文（區域、興趣、小區名稱…）也要翻：由 L() 在讀取時查表
const DATA_KEYS: string[] = (() => {
  const s = readFileSync('src/data/tripPlannerV3.ts', 'utf8');
  const ks: string[] = [];
  const region = s.slice(s.indexOf('export const REGION_INFO'), s.indexOf('const REGION_LABEL_ZH'));
  for (const m of region.matchAll(/(?:label|blurb|goodFor): '([^']+)'/g)) ks.push(m[1]);
  const interest = s.slice(s.indexOf('export const INTEREST_LABEL'), s.indexOf('export const INTEREST_SPOTS'));
  for (const m of interest.matchAll(/: '([^']+)'/g)) ks.push(m[1]);
  const boat = s.slice(s.indexOf('const BOAT:'), s.indexOf('// ── 住宿推薦'));
  for (const m of boat.matchAll(/label: '([^']+)'/g)) ks.push(m[1]);
  for (const m of s.matchAll(/const (?:PORT_NOTE|SHOW_DINNER_NOTE|CHECKIN_NOTE) = '([^']+)'/g)) ks.push(m[1]);
  for (const m of s.matchAll(/const WEEKDAY = \[([^\]]+)\]/g)) for (const w of m[1].matchAll(/'([^']+)'/g)) ks.push(w[1]);
  for (const m of s.matchAll(/label: '(\d{4} 年[^']+)'/g)) ks.push(m[1]);
  const z = readFileSync('src/data/baliZones.ts', 'utf8');
  for (const m of z.matchAll(/label: '([^']+)'/g)) ks.push(m[1]);
  for (const m of z.matchAll(/landmark: '([^']+)'/g)) if (/[\u4e00-\u9fff]/.test(m[1])) ks.push(m[1]);
  const g = readFileSync('src/data/accommodationGuides.ts', 'utf8');
  for (const m of g.matchAll(/tag: '([^']+)'/g)) ks.push(m[1]);
  const tb = readFileSync('src/lib/tripBudget.ts', 'utf8');
  for (const m of tb.slice(tb.indexOf('export const CURRENCY'), tb.indexOf('export interface Pay')).matchAll(/(?:name|stay|fun|food|move|shop|prep|other): '([^']+)'/g)) ks.push(m[1]);
  const p = readFileSync('src/data/tripPlannerSpotPreview.ts', 'utf8');
  for (const m of p.matchAll(/"tag":"([^"]+)"/g)) ks.push(m[1]);
  return ks;
})();
const all = [...new Set([...keys, ...DATA_KEYS])];

// --spots <後台景點 JSON>：列出沒有英文／印尼文名稱、或有備註但沒翻譯的景點（站長手動維護 SPOTS 用）
const spotsArg = process.argv.indexOf('--spots');
if (spotsArg > 0) {
  const { registerExtraSpots } = await import('../src/data/tripPlannerV3');
  const { tripPlannerSpots } = await import('../src/data/tripPlannerSpots');
  const raw = JSON.parse(readFileSync(process.argv[spotsArg + 1], 'utf8'));
  registerExtraSpots(raw);
  // 後台填的英文（英文、印尼文共用，優先於翻譯檔）
  const admin: Record<string, { name?: string; notes?: string }> = {};
  for (const [id, o] of [...(raw.spots ?? []).map((x: { id: string }) => [x.id, x]), ...Object.entries(raw.overrides ?? {})] as [string, { nameEn?: string; notesEn?: string }][]) {
    if (o.nameEn || o.notesEn) admin[id] = { name: o.nameEn, notes: o.notesEn };
  }
  let miss = 0;
  for (const [lang, S] of [['en', EN.SPOTS], ['id', ID.SPOTS]] as const) {
    const name = (id: string) => admin[id]?.name || S[id]?.name;
    const notes = (id: string) => admin[id]?.notes || S[id]?.notes;
    const rows = tripPlannerSpots.filter((x) => !name(x.id) || (x.notes && !notes(x.id)));
    miss += rows.length;
    console.log(`${lang}: ${rows.length} 個景點要補（後台「附近景點」填英文名稱、英文備註）`);
    for (const x of rows) console.log(`  ${x.id}  ${x.name}${!name(x.id) ? '（缺名稱）' : ''}${x.notes && !notes(x.id) ? `（缺備註：${x.notes.slice(0, 30)}…）` : ''}`);
  }
  process.exit(miss ? 1 : 0);
}

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(all, null, 1));
} else {
  let bad = 0;
  for (const [lang, T] of [['en', EN.TABLE], ['id', ID.TABLE]] as const) {
    const miss = all.filter((k) => !(k in T));
    bad += miss.length;
    console.log(`${lang}: ${all.length - miss.length}/${all.length} 已翻譯`);
    for (const k of miss.slice(0, 40)) console.log('  -', k);
    if (miss.length > 40) console.log(`  …還有 ${miss.length - 40} 條`);
  }
  // 簡中、港繁是自動轉的：檢查對照表是不是最新
  let zhStale = false;
  try { execSync('npx tsx scripts/gen-tp3-zh.ts --check', { stdio: 'inherit' }); } catch { zhStale = true; }
  process.exit(bad || zhStale ? 1 : 0);
}
