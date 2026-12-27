// 把文章內文／hero 用到、超過 150KB 的 R2 圖壓成 1000px WebP，上傳到 R2 的 w1000/<原路徑>.webp（原圖不動），
// 並把完成的路徑寫進 src/data/body-images.json；BlogPost.astro 只對清單內的圖改用壓縮版。
// 手動執行（需要本機 wrangler 已登入）：node scripts/generate-body-images.mjs [最多幾張]
// 增量且可中斷續跑：清單內的不重做，已壓好未上傳的留在 node_modules/.cache/body-images。
// 不放進 build：CF build 沒有 R2 寫入權限，而且全部約 4,000 張，放 public/ 會超過 Pages 2 萬檔上限。
import { execFileSync } from 'child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cache = join(root, 'node_modules/.cache/body-images');
const manifest = join(root, 'src/data/body-images.json');
const R2 = 'https://images.gobaligo.id/';
const URLS = /https:\/\/images\.gobaligo\.id\/((?:images|vocus)\/[^\s"'`)<>]+?\.(?:jpe?g|png|webp|jfif|avif))/gi;
const MIN_BYTES = 150 * 1024;

const done = new Set(existsSync(manifest) ? JSON.parse(readFileSync(manifest, 'utf8')) : []);
const paths = new Set();
for (const f of readdirSync(join(root, 'src/content'), { recursive: true })) {
  if (/\.mdx?$/.test(f)) for (const m of readFileSync(join(root, 'src/content', f), 'utf8').matchAll(URLS)) paths.add(m[1]);
}
const todo = [...paths].filter((p) => !done.has(p)).slice(0, Number(process.argv[2]) || undefined);
console.log(`共 ${paths.size} 張，待檢查 ${todo.length} 張`);

const ready = [];
let small = 0, fail = 0, n = 0, before = 0, after = 0;
await Promise.all(Array.from({ length: 10 }, async () => {
  for (let p; (p = todo.pop()); ) {
    const out = join(cache, `${decodeURI(p)}.webp`);
    try {
      if (!existsSync(out)) {
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 120_000);
        try {
          const res = await fetch(R2 + p, { signal: ctl.signal });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          if (Number(res.headers.get('content-length')) < MIN_BYTES) { small++; ctl.abort(); continue; }
          const src = Buffer.from(await res.arrayBuffer());
          const webp = await sharp(src).rotate().resize({ width: 1000, withoutEnlargement: true }).webp({ quality: 72 }).toBuffer();
          if (webp.length > src.length * 0.7) { small++; continue; } // 省不到三成就維持原圖
          before += src.length; after += webp.length;
          mkdirSync(dirname(out), { recursive: true });
          writeFileSync(out, webp);
        } finally { clearTimeout(timer); }
      }
      ready.push(p);
    } catch (e) { fail++; console.warn(`⚠️  ${p}（${e.message}）`); }
    if (++n % 200 === 0) console.log(`…已壓 ${n}，剩 ${todo.length}`);
  }
}));
console.log(`壓好 ${ready.length}（${(before / 1048576).toFixed(0)}MB → ${(after / 1048576).toFixed(0)}MB），略過 ${small}，失敗 ${fail}`);

// 分批上傳，每批成功才記進清單：清單裡的路徑一定已在 R2 上
for (let i = 0; i < ready.length; i += 500) {
  if (i) await new Promise((r) => setTimeout(r, 130_000)); // Cloudflare API 上限 5 分鐘 1,200 次，超過會 429
  const batch = ready.slice(i, i + 500);
  const listFile = join(cache, 'batch.json');
  writeFileSync(listFile, JSON.stringify(batch.map((p) => ({ key: `w1000/${decodeURI(p)}.webp`, file: join(cache, `${decodeURI(p)}.webp`) }))));
  execFileSync('npx', ['wrangler', 'r2', 'bulk', 'put', 'baligo-image', '--remote', '--force', '-f', listFile,
    '--content-type', 'image/webp', '--cache-control', 'public, max-age=2592000'], { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] });
  batch.forEach((p) => done.add(p));
  writeFileSync(manifest, JSON.stringify([...done].sort(), null, 0) + '\n');
  console.log(`已上傳 ${Math.min(i + 500, ready.length)}/${ready.length}`);
}
