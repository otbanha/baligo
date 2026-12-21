// 驗證 src/lib/newsTopics.ts 的關鍵字規則：拿編輯手填過 newsCategory 的新聞當標準答案，
// 看「手填主題」有沒有出現在規則猜的主題裡（召回率），以及平均猜幾個主題。
// 用法：node --experimental-strip-types scripts/check-news-topics.mjs
import { readFileSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { guessNewsTopics } from '../src/lib/newsTopics.ts';

const dir = join(dirname(fileURLToPath(import.meta.url)), '../src/content/blog');
let total = 0, hit = 0, sumTopics = 0, untagged = 0, empty = 0;
const misses = [];
for (const f of readdirSync(dir)) {
  const fm = readFileSync(join(dir, f), 'utf8').split('---')[1] ?? '';
  if (!fm.includes('新聞存檔')) continue;
  const title = (fm.match(/^title:\s*(.*)$/m)?.[1] ?? '').replace(/^["']|["']$/g, '');
  const manual = fm.match(/^newsCategory:\s*([^\s'"]+)/m)?.[1];
  const guess = guessNewsTopics(title);
  if (!manual) { untagged++; if (!guess.length) empty++; continue; }
  total++; sumTopics += guess.length;
  if (guess.includes(manual)) hit++; else misses.push(`${manual} ← [${guess}] ${title.slice(0, 50)}`);
}
console.log(`手填 ${total} 篇：召回 ${(100 * hit / total).toFixed(1)}%，平均猜 ${(sumTopics / total).toFixed(2)} 個主題`);
console.log(`未填 ${untagged} 篇：其中 ${empty} 篇猜不出任何主題`);
console.log(misses.slice(0, 25).join('\n'));
if (hit / total < 0.8) { console.error('❌ 召回率低於 80%'); process.exit(1); }
