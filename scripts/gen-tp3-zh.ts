/**
 * 產生行程規劃 V3、旅遊記帳的簡中、港繁對照表：src/i18n/tp3.zh-cn.ts、src/i18n/tp3.zh-hk.ts
 * 由繁中原文自動轉（OpenCC 轉字＋src/i18n/tp3Zh.ts 的用語表），不用手動翻譯。
 *
 * 用法：npx tsx scripts/gen-tp3-zh.ts          重新產生
 *       npx tsx scripts/gen-tp3-zh.ts --check  只檢查是不是最新（check-tp3-i18n.ts 會呼叫）
 * 改了繁中文字、內建景點名稱或用語表之後重跑。
 */
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import * as OpenCC from 'opencc-js';
import { VOCAB_CN, VOCAB_HK, applyVocab, convertKeepingVars } from '../src/i18n/tp3Zh';
import { tripPlannerSpots } from '../src/data/tripPlannerSpots';

const toCn = OpenCC.Converter({ from: 'tw', to: 'cn' });
const toHk = OpenCC.Converter({ from: 'tw', to: 'hk' });
const CONV = {
  'zh-cn': (s: string) => convertKeepingVars(applyVocab(s, VOCAB_CN), toCn),
  'zh-hk': (s: string) => convertKeepingVars(applyVocab(s, VOCAB_HK), toHk),
} as const;

/** 程式裡所有要翻的繁中文字（和 check-tp3-i18n.ts --json 同一份） */
export function allKeys(): string[] {
  return JSON.parse(execSync('npx tsx scripts/check-tp3-i18n.ts --json', { encoding: 'utf8', maxBuffer: 1 << 26 }));
}

export function build(lang: 'zh-cn' | 'zh-hk', keys: string[]): string {
  const conv = CONV[lang];
  const table = keys.map((k) => [k, conv(k)]).filter(([k, v]) => k !== v);
  const spots = tripPlannerSpots
    .map((s) => {
      const name = conv(s.name);
      const notes = s.notes ? conv(s.notes) : undefined;
      return [s.id, { ...(name !== s.name ? { name } : {}), ...(notes && notes !== s.notes ? { notes } : {}) }] as const;
    })
    .filter(([, v]) => Object.keys(v).length);
  const label = lang === 'zh-cn' ? '簡中' : '港繁';
  return `/** 由 scripts/gen-tp3-zh.ts 產生，不要手改：行程規劃 V3、旅遊記帳的${label}對照表（鍵＝繁中原文；和繁中一樣的不列） */
import type { Table } from './tp3';
import { TP3_ARTICLES } from './tp3Articles';

export const TABLE: Table = {
${table.map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n')}
};

/** 內建景點名稱、備註（後台新增的景點由瀏覽器在頁面上轉） */
export const SPOTS: Record<string, { name?: string; notes?: string }> = {
${spots.map(([id, v]) => `  ${JSON.stringify(id)}: ${JSON.stringify(v)},`).join('\n')}
};

/** 本站文章在這個語言的標題（鍵＝文章 slug），由 scripts/gen-tp3-articles.mjs 產生 */
export const ARTICLES: Record<string, string> = TP3_ARTICLES[${JSON.stringify(lang)}];
`;
}

const keys = allKeys();
let stale = false;
for (const lang of ['zh-cn', 'zh-hk'] as const) {
  const path = `src/i18n/tp3.${lang}.ts`;
  const body = build(lang, keys);
  let cur = '';
  try { cur = readFileSync(path, 'utf8'); } catch { /* 第一次產生 */ }
  if (process.argv.includes('--check')) {
    if (cur !== body) { stale = true; console.log(`${lang}: 對照表不是最新，請跑 npx tsx scripts/gen-tp3-zh.ts`); }
    else console.log(`${lang}: 最新`);
  } else {
    writeFileSync(path, body);
    console.log(`${lang}: 已產生 ${path}`);
  }
}
if (stale) process.exit(1);
