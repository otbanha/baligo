/**
 * 產生 src/i18n/tp3Articles.ts：行程規劃 V3 用到的本站文章，在英文、印尼文的標題。
 * 有這篇翻譯，英文／印尼文頁面的連結才會換成 /en/blog/…、/id/blog/…，標題也用翻譯版。
 *
 * 用法：node scripts/gen-tp3-articles.mjs [後台景點 JSON 檔]
 *   後台景點：curl -s "https://gobaligo.id/api/trip-planner-spots" > /tmp/spots.json
 *   新增景點或改了攻略連結後重跑一次。
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import yaml from 'js-yaml';
import * as OpenCC from 'opencc-js';

const SOURCES = [
  'src/components/TripPlannerV3.astro', 'src/data/tripPlannerV3.ts', 'src/data/tripPlannerSpots.ts',
  'src/data/accommodationGuides.ts', 'src/data/accommodationPillars.ts', 'src/components/TripBudget.astro',
];
const slugs = new Set();
const add = (text) => { for (const m of text.matchAll(/\/blog\/([^/'"#?\s)`]+)/g)) slugs.add(decodeURIComponent(m[1])); };
for (const f of SOURCES) { try { add(readFileSync(f, 'utf8')); } catch { /* 沒有這個檔 */ } }
// accommodationPillars 只存 slug
try { for (const m of readFileSync('src/data/accommodationPillars.ts', 'utf8').matchAll(/slug: '([^']+)'/g)) slugs.add(m[1]); } catch { /* */ }
try { for (const m of readFileSync('src/data/accommodationGuides.ts', 'utf8').matchAll(/slug: '([^']+)'/g)) slugs.add(m[1]); } catch { /* */ }
if (process.argv[2]) add(readFileSync(process.argv[2], 'utf8'));

function titles(dir) {
  const out = {};
  for (const f of readdirSync(dir)) {
    if (!/\.mdx?$/.test(f)) continue;
    const raw = readFileSync(join(dir, f), 'utf8');
    const m = raw.match(/^---\n([\s\S]*?)\n---/);
    if (!m) continue;
    let fm;
    try { fm = yaml.load(m[1]); } catch { continue; }
    // slug 空白時網站用檔名（小寫）當網址，例如 Ann-Spa-Jimbaran.md → /en/blog/ann-spa-jimbaran/
    const slug = fm?.slug || f.replace(/\.mdx?$/, '').toLowerCase();
    if (slugs.has(slug) && fm?.title) out[slug] = String(fm.title).replace(/\s+/g, ' ').trim();
  }
  return out;
}

// 簡中文章標題偶爾殘留繁體或「峇里」：和 localize-zh-cn.mjs 一樣轉一次
const toCn = OpenCC.Converter({ from: 'tw', to: 'cn' });
const cnTitles = Object.fromEntries(Object.entries(titles('src/content/zh-cn')).map(([k, v]) => [k, toCn(v.split('峇里').join('巴厘'))]));
const data = { en: titles('src/content/en'), id: titles('src/content/id'), 'zh-cn': cnTitles, 'zh-hk': titles('src/content/zh-hk') };
const body = `/** 由 scripts/gen-tp3-articles.mjs 產生，不要手改。行程規劃 V3 用到的文章在英文、印尼文的標題（slug → 標題） */
export const TP3_ARTICLES: Record<'en' | 'id' | 'zh-cn' | 'zh-hk', Record<string, string>> = ${JSON.stringify(data, null, 1)};
`;
writeFileSync('src/i18n/tp3Articles.ts', body);
console.log(`slugs ${slugs.size}; ` + Object.entries(data).map(([k, v]) => `${k} ${Object.keys(v).length}`).join('; '));
