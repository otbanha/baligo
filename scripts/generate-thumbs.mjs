// 產生列表縮圖，避免 200px 的格子載入數 MB 的 R2 原圖。網址規則見 src/lib/thumb.ts。
//   public/thumbs/     480px，每篇文章的封面；要 commit
//   public/thumbs/lg/  1200px，只給首頁輪播的最新／最近更新文章；不 commit，每次 build 重產
// 增量：已存在的不重做；失敗只略過（前端會退回原圖），不讓 build 失敗。
// shortcut: CF build 不會把新縮圖 commit 回來，未 commit 的每次 build 重抓；累積到上百張時在本機 build 後 commit public/thumbs
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import matter from 'gray-matter';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const R2 = 'https://images.gobaligo.id/';
const R2_URLS = /https:\/\/images\.gobaligo\.id\/(?:images|vocus)\/[^\s"'`)]+\.(?:jpe?g|png|webp|jfif|avif|gif)/gi;
const read = (p) => readFileSync(join(root, p), 'utf8');
const list = (d) => (existsSync(join(root, d)) ? readdirSync(join(root, d)).map((f) => `${d}/${f}`) : []);

const jobs = new Map(); // 輸出路徑 → { url, width }
const add = (url, size, width) => {
  if (url?.startsWith(R2)) jobs.set(join(root, 'public/thumbs', size, `${decodeURI(url.slice(R2.length))}.webp`), { url, width });
};

const posts = [];
for (const lang of ['blog', 'en', 'id', 'zh-cn', 'zh-hk']) {
  for (const f of list(`src/content/${lang}`).filter((f) => /\.mdx?$/.test(f))) {
    const { data, content } = matter(read(f));
    const url = data.heroImage || content.match(/!\[.*?\]\((https?:\/\/[^)\s]+)\)/)?.[1];
    add(url, '', 480);
    if (lang === 'blog' && url && new Date(data.pubDate) <= Date.now() && !data.private && !String(data.category).includes('新聞存檔')) posts.push({ url, data });
  }
}
// 行程規劃的景點介紹框、下載專區封面、促銷圖
for (const f of ['src/components/TripPlannerContent.astro', 'src/data/tripPlannerSpotPreview.ts', ...list('src/content/downloads'), ...list('src/content/promotions')]) {
  for (const url of read(f).match(R2_URLS) ?? []) add(url, '', 480);
}
for (const n of ['02', '03', '04', '06', '11']) add(`${R2}images/downloads/cover-${n}.webp`, '', 480);

// 輪播取最新 3 篇＋最近更新 7 篇（carouselPosts.ts）；多抓一些涵蓋排除名單
for (const [key, n] of [['pubDate', 15], ['contentUpdatedAt', 25]]) {
  posts.filter((p) => p.data[key])
    .sort((a, b) => new Date(b.data[key]) - new Date(a.data[key]))
    .slice(0, n)
    .forEach((p) => add(p.url, 'lg', 1200));
}

const todo = [...jobs].filter(([out]) => !existsSync(out));
let fail = 0;
await Promise.all(Array.from({ length: 8 }, async () => {
  for (let job; (job = todo.pop()); ) {
    const [out, { url, width }] = job;
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(90_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const webp = await sharp(Buffer.from(await res.arrayBuffer()))
        .rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 70 }).toBuffer();
      mkdirSync(dirname(out), { recursive: true });
      writeFileSync(out, webp);
    } catch (e) {
      fail++;
      console.warn(`⚠️  縮圖產生失敗：${url}（${e.message}）`);
    }
  }
}));
console.log(`✅ thumbs：共 ${jobs.size} 張，失敗 ${fail}`);
