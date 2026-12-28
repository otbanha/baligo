import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const prerender = true;

function getPublishTime(p: any): Date {
  const d = new Date(p.data.pubDate);
  if (p.data.pubHour != null) {
    d.setTime(d.getTime() + (p.data.pubHour - 8) * 3600 * 1000);
  }
  return d;
}

function getCategories(c: any): string[] {
  return Array.isArray(c) ? c : (c ? [c] : []);
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async () => {
  const now = new Date();
  const cutoff = new Date(now.getTime() - 48 * 3600 * 1000);

  const allPosts = await getCollection('blog');
  const recentNews = allPosts
    .filter(p => {
      const pubTime = getPublishTime(p);
      return (
        p.data.pubDate &&
        !p.data.private &&
        pubTime <= now &&
        pubTime >= cutoff &&
        getCategories(p.data.category).includes('新聞存檔')
      );
    })
    .sort((a, b) => getPublishTime(b).valueOf() - getPublishTime(a).valueOf());

  // 翻譯版一併推給 Google News；還沒翻好的語言不列（那些頁面是 noindex 的繁中複製頁）。
  // Google News 的語言碼沒有 zh-hk，繁體一律用 zh-tw。
  const editions = [
    { col: 'zh-hk', lang: 'zh-tw' },
    { col: 'zh-cn', lang: 'zh-cn' },
    { col: 'en', lang: 'en' },
    { col: 'id', lang: 'id' },
  ] as const;
  const translations = await Promise.all(editions.map(async e =>
    new Map((await getCollection(e.col)).map((p: any) => [p.data.slug || p.id, p.data.title]))));

  const entry = (path: string, language: string, date: string, title: string) => `  <url>
    <loc>${escapeXml(`https://gobaligo.id${path}`)}</loc>
    <news:news>
      <news:publication>
        <news:name>Go Bali Go 峇里島旅遊攻略</news:name>
        <news:language>${language}</news:language>
      </news:publication>
      <news:publication_date>${date}</news:publication_date>
      <news:title>${escapeXml(title)}</news:title>
    </news:news>
  </url>`;

  const urls = recentNews.flatMap(p => {
    const slug = p.data.slug || p.id;
    const date = getPublishTime(p).toISOString();
    return [
      entry(`/blog/${slug}/`, 'zh-tw', date, p.data.title),
      ...editions.flatMap((e, i) => {
        const title = translations[i].get(slug);
        return title ? [entry(`/${e.col}/blog/${slug}/`, e.lang, date, String(title))] : [];
      }),
    ];
  }).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urls}
</urlset>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
