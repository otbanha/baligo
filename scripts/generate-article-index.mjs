/**
 * 建置時產生 public/article-index.json
 * 包含所有文章的標題、URL、分類、Tags、描述
 * 繁中為 article-index.json，其他語系為 article-index-<lang>.json（供各語系站內搜尋）
 */
import { readFileSync, readdirSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import matter from 'gray-matter';
import * as OpenCC from 'opencc-js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const contentDir = join(root, 'src/content');
const outputPath = join(root, 'public/article-index.json');

// 與 Astro content collection 的 glob loader 行為一致：
// 無 slug frontmatter 時，實際路由是用 github-slugger 對檔名做小寫化處理，
// 若這裡不做相同轉換，搜尋結果/精選文章列出的 URL 大小寫會跟實際頁面不符，導致點擊後 404。
function slugifyFilename(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

const toList = v => (Array.isArray(v) ? v : [v]).filter(Boolean).map(String);
const privateSlugs = new Set();

// 簡中翻譯常殘留繁體，轉換方式與 localize-zh-cn.mjs 相同
const t2s = OpenCC.Converter({ from: 'tw', to: 'cn' });
const terms = OpenCC.CustomConverter([['峇里', '巴厘']]);
const toCn = s => terms(t2s(s));

function buildIndex(lang) {
  const dir = join(contentDir, lang);
  const prefix = lang === 'blog' ? '' : `/${lang}`;
  const articles = [];
  for (const file of readdirSync(dir).filter(f => f.endsWith('.md') || f.endsWith('.mdx'))) {
    const id = file.replace(/\.mdx?$/, '');
    let data, content;
    try {
      ({ data, content } = matter(readFileSync(join(dir, file), 'utf-8')));
    } catch (e) {
      console.warn(`⚠️ 略過 ${lang}/${file}：${e.message}`);
      continue;
    }

    if (!data.title) continue;
    const slugId = data.slug || slugifyFilename(id);  // 與 Astro 實際路由 slug 規則一致（fm.slug 優先，否則小寫化檔名）
    if (String(data.private) === 'true') privateSlugs.add(slugId);
    if (privateSlugs.has(slugId)) continue;  // 繁中先跑，原文設私密的翻譯版也一併排除

    // 新文章優先（用 pubDate 排序）
    // 維持原本的 YYYY-MM-DD 格式（gray-matter 會解析成 Date）
    const pubDate = data.pubDate instanceof Date
      ? data.pubDate.toISOString().replace('T00:00:00.000Z', '')
      : String(data.pubDate || '2000-01-01');

    // 擷取正文前 300 字作為搜尋用 snippet
    const snippet = content
      .replace(/\{\{block:[^}]+\}\}/g, '')        // 移除 block 語法
      .replace(/!\[.*?\]\(.*?\)/g, '')             // 移除圖片
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')    // 連結保留文字
      .replace(/[#*`>_~\[\]]/g, '')               // 移除 markdown 符號
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 300);

    let tags = toList(data.tags);
    // 翻譯檔的 tags 沿用繁中，英文／印尼文結果不顯示中文標籤
    if (lang === 'en' || lang === 'id') tags = tags.filter(t => !/[\u3400-\u9fff]/.test(t));

    const article = {
      id: slugId,
      title: String(data.title),
      url: `${prefix}/blog/${slugId}/`,
      description: String(data.description || ''),
      heroImage: data.heroImage || '',
      category: toList(data.category),
      tags,
      pubDate,
      snippet,
    };
    if (lang === 'zh-cn') {
      for (const k of ['title', 'description', 'snippet']) article[k] = toCn(article[k]);
      article.tags = article.tags.map(toCn);
    }
    articles.push(article);
  }
  // 新文章優先
  return articles.sort((a, b) => b.pubDate.localeCompare(a.pubDate));
}

const articles = buildIndex('blog');
writeFileSync(outputPath, JSON.stringify(articles, null, 2), 'utf-8');
console.log(`✅ article-index.json 產生完成：${articles.length} 篇文章`);

for (const lang of ['en', 'id', 'zh-cn', 'zh-hk']) {
  const list = buildIndex(lang);
  // 搜尋只要部分欄位，且不縮排以省流量
  const slim = list.map(({ title, url, description, tags, snippet }) => ({ title, url, description, tags, snippet }));
  writeFileSync(join(root, `public/article-index-${lang}.json`), JSON.stringify(slim), 'utf-8');
  console.log(`✅ article-index-${lang}.json 產生完成：${slim.length} 篇文章`);
}

// 生成輕量版 hero-map.json：{id: heroImage}，供前端快速查詢
const heroMapPath = join(root, 'public/hero-map.json');
const heroMap = {};
articles.forEach(a => { if (a.heroImage) heroMap[a.id] = a.heroImage; });
writeFileSync(heroMapPath, JSON.stringify(heroMap), 'utf-8');
console.log(`✅ hero-map.json 產生完成：${Object.keys(heroMap).length} 筆`);
