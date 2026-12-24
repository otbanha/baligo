import { defineConfig } from 'astro/config';
import { remarkBlocks } from './src/remark-blocks.mjs';
import { rehypeImages } from './src/rehype-images.mjs';
import { rehypeAffiliateLinks } from './src/rehype-affiliate-links.mjs';
import { rehypeExternalLinks } from './src/rehype-external-links.mjs';
import { rehypeInternalLinks } from './src/rehype-internal-links.mjs';
import { rehypeDemoteH1 } from './src/rehype-demote-h1.mjs';
import { CAT_SLUG_EN, CAT_SLUG_ID } from './src/lib/categorySlugs.mjs';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import matter from 'gray-matter';

// 讀取預先計算的 URL priority（由 fetch-hotel-data.mjs 產生）
let urlPriorities = {};
const PRIORITY_FILE = './src/data/sitemap-priorities.json';
if (existsSync(PRIORITY_FILE)) {
  try { urlPriorities = JSON.parse(readFileSync(PRIORITY_FILE, 'utf-8')); } catch {}
}


// 分類頁網址 slug（en / id 用各自語言的 slug），單一來源在 src/lib/categorySlugs.mjs。
const CAT_FROM_SLUG_EN = Object.fromEntries(
  Object.entries(CAT_SLUG_EN).map(([zh, en]) => [en, zh])
);
const CAT_FROM_SLUG_ID = Object.fromEntries(
  Object.entries(CAT_SLUG_ID).map(([zh, id]) => [id, zh])
);
// 讀取地圖 lastmod（從 maps.ts 的 lastmod 欄位，以 JSON 快取）
const MAP_LASTMOD_FILE = './src/data/maps-lastmod.json';
let mapLastmod = {};
if (existsSync(MAP_LASTMOD_FILE)) {
  try { mapLastmod = JSON.parse(readFileSync(MAP_LASTMOD_FILE, 'utf-8')); } catch {}
}

// 從 blog content 取得 lastmod（優先 updatedDate，其次舊版 update 字串，最後 fallback pubDate）
function getBlogLastmod(slug) {
  const dirs = ['blog', 'en', 'zh-cn', 'zh-hk', 'id'];
  for (const dir of dirs) {
    const p = join(process.cwd(), 'src/content', dir, `${slug}.md`);
    if (existsSync(p)) {
      try {
        const { data } = matter(readFileSync(p, 'utf-8'));
        if (data.updatedDate) return new Date(data.updatedDate).toISOString().split('T')[0];
        if (data.update) return data.update.replace(/\//g, '-');
        if (data.pubDate) return new Date(data.pubDate).toISOString().split('T')[0];
      } catch {}
      break;
    }
  }
  return undefined;
}

// 分類頁 lastmod：取該分類底下最新一篇文章的日期。
// 分類頁原本整批沒有 lastmod（2026-09 查 sitemap：4,072 個 URL 裡 3,916 個有，
// 缺的正好是分類頁這批），等於 Google 少了判斷「這頁值不值得重爬」的主要依據，
// 分類頁改版後要等很久才會被回來看一眼。未來日期（排程發佈）會被夾到今天為止，
// 避免送出一個還沒發生的 lastmod。
const catLastmod = (() => {
  const out = {};
  const today = new Date().toISOString().split('T')[0];
  const base = join(process.cwd(), 'src/content/blog');
  try {
    for (const f of readdirSync(base).filter(f => /\.mdx?$/.test(f))) {
      try {
        const { data } = matter(readFileSync(join(base, f), 'utf-8'));
        if (data.private) continue;
        let iso;
        if (data.updatedDate) iso = new Date(data.updatedDate).toISOString().split('T')[0];
        else if (data.update) iso = String(data.update).replace(/\//g, '-');
        else if (data.pubDate) iso = new Date(data.pubDate).toISOString().split('T')[0];
        if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) continue;
        if (iso > today) iso = today;
        const cats = Array.isArray(data.category) ? data.category : (data.category ? [data.category] : []);
        for (const c of cats) {
          if (!out[c] || iso > out[c]) out[c] = iso;
        }
      } catch {}
    }
  } catch {}
  return out;
})();

// 每月新聞彙整頁的 lastmod：該月最後一篇新聞的日期
const newsArchiveMonthLastmod = (() => {
  const out = {};
  const base = join(process.cwd(), 'src/content/blog');
  const today = new Date().toISOString().split('T')[0];
  try {
    for (const f of readdirSync(base).filter(f => /\.mdx?$/.test(f))) {
      try {
        const { data } = matter(readFileSync(join(base, f), 'utf-8'));
        if (data.private || !data.pubDate) continue;
        const cats = Array.isArray(data.category) ? data.category : (data.category ? [data.category] : []);
        if (!cats.includes('新聞存檔')) continue;
        const iso = new Date(data.pubDate).toISOString().split('T')[0];
        if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso > today) continue;
        const mo = iso.slice(0, 7);
        if (!out[mo] || iso > out[mo]) out[mo] = iso;
      } catch {}
    }
  } catch {}
  return out;
})();

// 各語言部落格首頁（/blog/、/en/blog/ …）的 lastmod：全站最新一篇文章的日期。
const blogIndexLastmod = Object.values(catLastmod).sort().at(-1);

// 每日新聞存檔文章：3 天後排除於 sitemap 外（原本是 45 天），改由 /news/ 首頁與
// /news/archive/YYYY-MM/ 每月彙整頁承接排名，避免 211 篇（五語系合計約 1,055 頁）
// 薄內容稀釋全站品質信號。窗口與 BlogPost 的 NEWS_INDEX_DAYS 一致，並刻意覆蓋
// news-sitemap.xml 的 48 小時範圍（見 BlogPost 的說明）。
const NEWS_INDEX_DAYS = 3;
function isStaleNewsArchive(slug) {
  const dirs = ['blog', 'en', 'zh-cn', 'zh-hk', 'id'];
  for (const dir of dirs) {
    const p = join(process.cwd(), 'src/content', dir, `${slug}.md`);
    if (existsSync(p)) {
      try {
        const { data } = matter(readFileSync(p, 'utf-8'));
        const cats = Array.isArray(data.category) ? data.category : (data.category ? [data.category] : []);
        if (!cats.includes('新聞存檔') || !data.pubDate) return false;
        return (Date.now() - new Date(data.pubDate).getTime()) / 86400000 > NEWS_INDEX_DAYS;
      } catch {}
      break;
    }
  }
  return false;
}

// 計算每個 slug 實際存在哪些語言版本（給 sitemap hreflang 用，避免指向 404）
import { readdirSync } from 'fs';
const LANG_DIRS = { 'zh-tw': 'blog', 'zh-hk': 'zh-hk', 'zh-cn': 'zh-cn', 'en': 'en', 'id': 'id' };
const slugLangs = new Map(); // slug -> Set<lang>
for (const [lang, dir] of Object.entries(LANG_DIRS)) {
  const base = join(process.cwd(), 'src/content', dir);
  try {
    for (const f of readdirSync(base).filter(f => /\.mdx?$/.test(f))) {
      try {
        const { data } = matter(readFileSync(join(base, f), 'utf-8'));
        const slug = data.slug || f.replace(/\.(md|mdx)$/, '');
        if (!slugLangs.has(slug)) slugLangs.set(slug, new Set());
        slugLangs.get(slug).add(lang);
      } catch {}
    }
  } catch {}
}

export default defineConfig({
  site: 'https://gobaligo.id',
  integrations: [
    mdx(),
    sitemap({
      // 排除不需要 Google 收錄的頁面
      filter(page) {
        if (
          !page.includes('/admin/') &&
          !page.includes('/go/') &&
          !page.includes('/bookmarks') &&
          !page.includes('/index-all') &&
          // 地圖收藏／行程頁是 localStorage 個人頁（noindex）
          !/\/map\/(favorites|itinerary)\/$/.test(page) &&
          // 行程規劃 V3 預覽頁（noindex），確認後才取代 /trip-planner/
          !page.includes('/trip-planner-v3') &&
          // 旅遊記帳：預覽中（noindex）
          !page.includes('/trip-budget') &&
          !page.endsWith('/news-sitemap.xml') &&
          !page.endsWith('/news/rss.xml') &&
          // /news/2/ 以後的分頁已 noindex，交給 /news/archive/YYYY-MM/
          !/\/news\/\d+\/?$/.test(page)
        ) {
          const path = new URL(page).pathname;
          // /en/、/zh-cn/、/zh-hk/、/id/ 在 functions/_middleware.js 301 到 /xx/blog/，不能放進 sitemap
          if (/^\/(en|zh-cn|zh-hk|id)\/?$/.test(path)) return false;
          const blogMatch = path.match(/^(?:\/(en|zh-cn|zh-hk|id))?\/blog\/([^/]+)\/?$/);
          if (blogMatch && isStaleNewsArchive(blogMatch[2])) return false;
          // 還沒翻譯好的語言版本：該語言的路由會退回繁中原文（見各語言
          // [...slug].astro），頁面本身已經是 noindex，sitemap 不該再推它。
          if (blogMatch && blogMatch[1] && !(slugLangs.get(blogMatch[2])?.has(blogMatch[1]))) return false;
          return true;
        }
        return false;
      },
      serialize(item) {
        const path = new URL(item.url).pathname;
        item.priority = urlPriorities[path] ?? 0.7;
        item.changefreq = item.priority >= 1.0 ? 'weekly' : 'monthly';

        // lastmod：blog 讀 update/pubDate，地圖讀 maps-lastmod.json
        const blogLastmodMatch = path.match(/^(?:\/(en|zh-cn|zh-hk|id))?\/blog\/([^/]+)\/?$/);
        if (blogLastmodMatch) {
          const lastmod = getBlogLastmod(blogLastmodMatch[2]);
          if (lastmod) item.lastmod = lastmod;
        }
        const mapLastmodMatch = path.match(/^(?:\/(?:en|zh-cn|zh-hk|id))?\/map\/([^/]+)\/?$/);
        if (mapLastmodMatch) {
          const lm = mapLastmod[mapLastmodMatch[1]];
          if (lm) item.lastmod = lm;
        }

        // hreflang for /map/ 攻略地圖（2026-12 起五個語系都有：首頁、各區／主題地圖、gojek-fare）
        const mapHreflangMatch = path.match(/^(?:\/(en|zh-cn|zh-hk|id))?\/map\/(?:([^/]+)\/)?$/);
        if (mapHreflangMatch) {
          const sub = mapHreflangMatch[2] ? `map/${mapHreflangMatch[2]}/` : 'map/';
          item.links = [
            { lang: 'x-default', url: `https://gobaligo.id/${sub}` },
            { lang: 'zh-TW',     url: `https://gobaligo.id/${sub}` },
            { lang: 'zh-HK',     url: `https://gobaligo.id/zh-hk/${sub}` },
            { lang: 'zh-CN',     url: `https://gobaligo.id/zh-cn/${sub}` },
            { lang: 'en',        url: `https://gobaligo.id/en/${sub}` },
            { lang: 'id',        url: `https://gobaligo.id/id/${sub}` },
          ];
        }

        // 加入 hreflang 互連，幫助 Google 理解多語言版本關係
        // 比對 /blog/SLUG/ 或 /en/blog/SLUG/ 等格式
        const articleMatch = path.match(/^(?:\/(en|zh-cn|zh-hk|id))?\/blog\/([^/]+)\/?$/);
        if (articleMatch) {
          const slug = articleMatch[2];
          const langs = slugLangs.get(slug) ?? new Set(['zh-tw', 'zh-hk', 'zh-cn', 'en', 'id']);
          const urls = {
            'zh-tw': `https://gobaligo.id/blog/${slug}/`,
            'zh-hk': `https://gobaligo.id/zh-hk/blog/${slug}/`,
            'zh-cn': `https://gobaligo.id/zh-cn/blog/${slug}/`,
            'en':    `https://gobaligo.id/en/blog/${slug}/`,
            'id':    `https://gobaligo.id/id/blog/${slug}/`,
          };
          // x-default 指向最佳可用版本（zh-tw → en → zh-hk → zh-cn → id）
          const xDefault = ['zh-tw', 'en', 'zh-hk', 'zh-cn', 'id'].find(l => langs.has(l)) ?? 'zh-tw';
          const tags = [['zh-TW', 'zh-tw'], ['zh-HK', 'zh-hk'], ['zh-CN', 'zh-cn'], ['en', 'en'], ['id', 'id']];
          item.links = [
            { lang: 'x-default', url: urls[xDefault] },
            ...tags.filter(([, l]) => langs.has(l)).map(([tag, l]) => ({ lang: tag, url: urls[l] })),
          ];
        }

        // 根路徑 /（各語言根路徑 /en/ 等已 301，不在 sitemap 內）
        // 其他語言版本指向實際內容所在的 /xx/blog/，不指向會轉址的網址
        if (path === '/') {
          item.priority = 1.0;
          item.changefreq = 'daily';
          item.links = [
            { lang: 'x-default', url: 'https://gobaligo.id/' },
            { lang: 'zh-TW',     url: 'https://gobaligo.id/' },
            { lang: 'zh-HK',     url: 'https://gobaligo.id/zh-hk/blog/' },
            { lang: 'zh-CN',     url: 'https://gobaligo.id/zh-cn/blog/' },
            { lang: 'en',        url: 'https://gobaligo.id/en/blog/' },
            { lang: 'id',        url: 'https://gobaligo.id/id/blog/' },
          ];
        }

        // 各語言部落格首頁（/blog/、/en/blog/ …）：根路徑 / 與 /en/ 等都只是轉址，
        // 這幾頁才是實際的首頁內容，但原本落在預設的 0.7 / monthly，也沒有 lastmod 與 hreflang。
        const blogIndexMatch = path.match(/^(?:\/(en|zh-cn|zh-hk|id))?\/blog\/?$/);
        if (blogIndexMatch) {
          item.priority = 1.0;
          item.changefreq = 'daily';
          if (blogIndexLastmod) item.lastmod = blogIndexLastmod;
          item.links = [
            { lang: 'x-default', url: 'https://gobaligo.id/blog/' },
            { lang: 'zh-TW',     url: 'https://gobaligo.id/blog/' },
            { lang: 'zh-HK',     url: 'https://gobaligo.id/zh-hk/blog/' },
            { lang: 'zh-CN',     url: 'https://gobaligo.id/zh-cn/blog/' },
            { lang: 'en',        url: 'https://gobaligo.id/en/blog/' },
            { lang: 'id',        url: 'https://gobaligo.id/id/blog/' },
          ];
        }

        // /news/ hub 與 /news/category/ — 僅 zh-TW，無 hreflang。
        // /news/2/ 之後的分頁已改 noindex（內容與月彙整頁重疊），不放進 sitemap。
        const newsHubMatch = path.match(/^\/news(?:\/(\d+))?\/?$/);
        if (newsHubMatch) {
          item.priority = 0.9;
          item.changefreq = 'daily';
          // 首頁與 4 語言的新聞分類頁互為 hreflang（2026-12 起其他語言才有可索引的新聞頁）
          if (!newsHubMatch[1]) {
            item.links = [
              { lang: 'x-default', url: 'https://gobaligo.id/news/' },
              { lang: 'zh-TW',     url: 'https://gobaligo.id/news/' },
              { lang: 'zh-HK',     url: `https://gobaligo.id/zh-hk/blog/category/${encodeURIComponent('新聞存檔')}/` },
              { lang: 'zh-CN',     url: `https://gobaligo.id/zh-cn/blog/category/${encodeURIComponent('新聞存檔')}/` },
              { lang: 'id',        url: `https://gobaligo.id/id/blog/category/${CAT_SLUG_ID['新聞存檔']}/` },
              { lang: 'en',        url: `https://gobaligo.id/en/blog/category/${CAT_SLUG_EN['新聞存檔']}/` },
            ];
          }
        }
        // 每月新聞彙整：取代每日新聞成為可長期索引的穩定頁面
        const newsArchiveMatch = path.match(/^\/news\/archive\/(\d{4}-\d{2})\/?$/);
        if (newsArchiveMatch) {
          item.priority = 0.8;
          item.changefreq = 'monthly';
          item.lastmod = newsArchiveMonthLastmod[newsArchiveMatch[1]] ?? undefined;
        }
        const newsCatMatch = path.match(/^\/news\/category\/([^/]+)\/?$/);
        if (newsCatMatch) {
          item.priority = 0.7;
          item.changefreq = 'daily';
        }

        // hreflang for /tickets/ pages
        const ticketsMatch = path.match(/^(?:\/(en|zh-cn|zh-hk|id))?\/tickets\/?$/);
        if (ticketsMatch) {
          item.priority = 0.9;
          item.changefreq = 'weekly';
          item.links = [
            { lang: 'x-default', url: 'https://gobaligo.id/tickets/' },
            { lang: 'zh-TW',     url: 'https://gobaligo.id/tickets/' },
            { lang: 'zh-HK',     url: 'https://gobaligo.id/zh-hk/tickets/' },
            { lang: 'zh-CN',     url: 'https://gobaligo.id/zh-cn/tickets/' },
            { lang: 'en',        url: 'https://gobaligo.id/en/tickets/' },
            { lang: 'id',        url: 'https://gobaligo.id/id/tickets/' },
          ];
        }

        // hreflang for /blog/category/{cat}/ pages
        // 注意：en / id 的分類頁網址是各自語言的 slug，其餘語言是繁中分類值原文，所以不能把
        // 同一個網址片段直接套到 5 種語言——那會讓 sitemap 自己宣告 45 個 404
        // （2026-09 由 GSC 涵蓋範圍報表查出：90 個分類 hreflang 有一半是死的）。
        // 先把片段還原成繁中分類值，再依語言組出正確 slug；非標準分類不輸出 hreflang。
        const categoryMatch = path.match(/^(?:\/(en|zh-cn|zh-hk|id))?\/blog\/category\/([^/]+)\/?$/);
        if (categoryMatch) {
          const seg = decodeURIComponent(categoryMatch[2]);
          const cat = CAT_FROM_SLUG_EN[seg] ?? CAT_FROM_SLUG_ID[seg] ?? seg;
          const enSlug = CAT_SLUG_EN[cat];
          const idSlug = CAT_SLUG_ID[cat];
          item.priority = 0.8;
          item.changefreq = 'weekly';
          if (catLastmod[cat]) item.lastmod = catLastmod[cat];
          if (enSlug) {
            const zhUrl = (prefix) =>
              `https://gobaligo.id${prefix}/blog/category/${encodeURIComponent(cat)}/`;
            const zhTw = cat === '新聞存檔' ? 'https://gobaligo.id/news/' : zhUrl(''); // 繁中無新聞分類頁
            item.links = [
              { lang: 'x-default', url: zhTw },
              { lang: 'zh-TW',     url: zhTw },
              { lang: 'zh-HK',     url: zhUrl('/zh-hk') },
              { lang: 'zh-CN',     url: zhUrl('/zh-cn') },
              { lang: 'id',        url: `https://gobaligo.id/id/blog/category/${idSlug}/` },
              { lang: 'en',        url: `https://gobaligo.id/en/blog/category/${enSlug}/` },
            ];
          }
        }

        // hreflang for /about/（五語言各一頁，作者／編輯部實體頁）
        const aboutMatch = path.match(/^(?:\/(en|zh-cn|zh-hk|id))?\/about\/?$/);
        if (aboutMatch) {
          item.priority = 0.8;
          item.changefreq = 'monthly';
          item.links = [
            { lang: 'x-default', url: 'https://gobaligo.id/about/' },
            { lang: 'zh-TW',     url: 'https://gobaligo.id/about/' },
            { lang: 'zh-HK',     url: 'https://gobaligo.id/zh-hk/about/' },
            { lang: 'zh-CN',     url: 'https://gobaligo.id/zh-cn/about/' },
            { lang: 'en',        url: 'https://gobaligo.id/en/about/' },
            { lang: 'id',        url: 'https://gobaligo.id/id/about/' },
          ];
        }

        // hreflang for 5 語言皆有的工具頁（trip-planner / 預算計算機 / 天氣）
        const toolMatch = path.match(/^(?:\/(en|zh-cn|zh-hk|id))?\/(trip-planner|bali-budget-calculator|weather)\/?$/);
        if (toolMatch) {
          const tool = toolMatch[2];
          // /weather/ 是即時資料頁（每 10 分鐘更新）兼天氣主題的 hub，
          // 用 monthly / 0.7 會低估它的更新頻率與站內重要性。
          const isWeather = tool === 'weather';
          item.priority = isWeather ? 0.9 : 0.7;
          item.changefreq = isWeather ? 'daily' : 'monthly';
          item.links = [
            { lang: 'x-default', url: `https://gobaligo.id/${tool}/` },
            { lang: 'zh-TW',     url: `https://gobaligo.id/${tool}/` },
            { lang: 'zh-HK',     url: `https://gobaligo.id/zh-hk/${tool}/` },
            { lang: 'zh-CN',     url: `https://gobaligo.id/zh-cn/${tool}/` },
            { lang: 'en',        url: `https://gobaligo.id/en/${tool}/` },
            { lang: 'id',        url: `https://gobaligo.id/id/${tool}/` },
          ];
        }

        return item;
      },
    }),
  ],
  markdown: {
    remarkPlugins: [[remarkBlocks, {}]],
    // rehypeInternalLinks 的 cacheVersion：改了該外掛邏輯就加 1，讓 content layer 快取失效（見該檔說明）
    rehypePlugins: [[rehypeInternalLinks, { cacheVersion: 3 }], rehypeDemoteH1, rehypeImages, rehypeAffiliateLinks, rehypeExternalLinks],
  },
  build: {
    format: 'directory'
  },
  output: 'static',
  vite: {
    plugins: [
      {
        name: 'spa-links-save-api',
        configureServer(server) {
          server.middlewares.use('/api/save-spa-links', (req, res) => {
            if (req.method !== 'POST') { res.writeHead(405); res.end(); return; }
            let body = '';
            req.on('data', chunk => { body += chunk; });
            req.on('end', () => {
              try {
                const data = JSON.parse(body);
                writeFileSync(
                  join(process.cwd(), 'src/data/spa-list.json'),
                  JSON.stringify(data, null, 2),
                  'utf-8'
                );
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ ok: true }));
              } catch (e) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ ok: false, error: String(e) }));
              }
            });
          });
        }
      }
    ],
    server: {
      proxy: {
        '/api/kml': {
          target: 'https://www.google.com',
          changeOrigin: true,
          rewrite: (path) => {
            const u = new URL(path, 'http://localhost');
            return `/maps/d/kml?mid=${u.searchParams.get('mid')}&forcekml=1`;
          },
        },
      },
    },
  },
});
