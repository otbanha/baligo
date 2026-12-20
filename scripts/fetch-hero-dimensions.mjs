// 抓文章 heroImage 的原始寬高，寫進 src/data/hero-dimensions.json，
// 讓 BlogPost 的 hero <img> 帶 width/height（避免圖載入後把標題往下推的 CLS）。
// 增量：清單裡已有的不再抓；抓失敗只略過，不讓 build 失敗。
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outPath = join(root, 'src/data/hero-dimensions.json');
const LANG_DIRS = ['blog', 'en', 'id', 'zh-cn', 'zh-hk'];

const dims = existsSync(outPath) ? JSON.parse(readFileSync(outPath, 'utf8')) : {};

const urls = new Set();
for (const d of LANG_DIRS) {
  const dir = join(root, 'src/content', d);
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir)) {
    if (!/\.mdx?$/.test(f)) continue;
    const m = readFileSync(join(dir, f), 'utf8').match(/^heroImage:\s*["']?(https?:\/\/[^"'\s]+)/m);
    if (m) urls.add(m[1]);
  }
}

async function probe(url) {
  // 先抓前 256KB（JPEG/PNG/WebP 的尺寸都在檔頭），讀不出來再抓整檔
  for (const range of ['bytes=0-262143', null]) {
    const res = await fetch(url, range ? { headers: { Range: range } } : {});
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    try {
      const { width, height } = await sharp(Buffer.from(await res.arrayBuffer())).metadata();
      if (width && height) return [width, height];
    } catch { /* 截斷的檔頭讀不出來，改抓整檔 */ }
  }
  throw new Error('no dimensions');
}

const todo = [...urls].filter((u) => !dims[u]);
let ok = 0, fail = 0;
for (let i = 0; i < todo.length; i += 8) {
  await Promise.all(todo.slice(i, i + 8).map(async (u) => {
    try { dims[u] = await probe(u); ok++; }
    catch (e) { fail++; console.warn(`⚠️  hero 尺寸抓不到：${u}（${e.message}）`); }
  }));
}

const sorted = Object.fromEntries(Object.keys(dims).sort().map((k) => [k, dims[k]]));
writeFileSync(outPath, JSON.stringify(sorted, null, 0) + '\n');
console.log(`✅ hero-dimensions.json：共 ${Object.keys(sorted).length} 筆（新增 ${ok}，失敗 ${fail}）`);
