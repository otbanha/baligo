/**
 * Cloudflare Pages Functions Middleware
 * 語言自動偵測：進入任何頁面時，根據 Accept-Language 自動跳轉
 * - 使用 cookie 記憶使用者選擇，避免每次強制跳轉
 * - 已在翻譯語系路徑下則不重複跳轉
 */

import redirectMap from './redirect-map.json';
import redirectHexMap from './redirect-hex-map.json';
import {
  prefersMarkdown,
  stripMdSuffix,
  isConvertible,
  respondWithMarkdown,
} from './lib/markdown-negotiation.js';
import { serveWellKnown } from './lib/agent-discovery.js';

const LANG_COOKIE = 'gobaligo_lang';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 年

// 分類縮圖：用於社群分享 OG image
const CATEGORY_OG = {
  '新手指南':       '/cat_pix/1.jpg',
  '住宿推薦':       '/cat_pix/2.jpg',
  '峇里島分區攻略': '/cat_pix/3.jpg',
  '簽證通關':       '/cat_pix/4.jpg',
  '叫車包車':       '/cat_pix/5.jpg',
  '家庭親子':       '/cat_pix/6.jpg',
  '遊記分享':       '/cat_pix/7.jpg',
  '美食景點活動':   '/cat_pix/8.jpg',
  '旅遊專題':       '/cat_pix/9.jpg',
};

/**
 * 舊網址尾端的 vocus 24 碼 hex → 目前的 slug。
 *
 * redirect-map.json 只涵蓋「檔名仍是舊格式」的文章；檔案一旦改名成語意 slug，
 * 舊的 /blog/YYYY-MM-DD-<hex>/ 就查無對應而變成 404。這裡改用 hex 當鍵，
 * 日期前綴是什麼都能對上。
 */
function lookupByVocusHex(pathname) {
  const m = pathname.match(/^(\/(?:en\/|zh-cn\/|zh-hk\/|id\/)?blog\/).*?([a-f0-9]{24})\/?$/);
  if (!m) return undefined;
  const slug = redirectHexMap[m[1]]?.[m[2]];
  if (!slug) return undefined;
  const target = `${m[1]}${slug}/`;
  return target === pathname ? undefined : target;   // 已經在正確網址就別再跳
}

/**
 * 從 Accept-Language 判斷語系
 * 回傳 'zh-tw' | 'zh-cn' | 'zh-hk' | 'en' | 'id'
 */
function detectLang(acceptLang) {
  const primary = (acceptLang ?? '')
    .toLowerCase()
    .split(',')[0]
    .split(';')[0]
    .trim();

  if (/^zh-(hk|mo)|^yue/.test(primary)) return 'zh-hk';
  if (/^zh-(cn|sg|hans)/.test(primary)) return 'zh-cn';
  if (/^zh/.test(primary)) return 'zh-tw'; // zh-tw, zh-hant, zh 都算繁中
  // 印尼文（in 是舊代碼）。原本落到下面的 'en'，印尼使用者第一次進站會被導到英文版。
  if (/^(id|in)(-|$)/.test(primary)) return 'id';
  if (primary) return 'en';
  return 'zh-tw';
}

/**
 * 根據語系和當前路徑，建立目標 URL
 */
function buildRedirectUrl(lang, pathname) {
  // 根路徑
  if (pathname === '/') {
    if (lang === 'zh-tw') return '/blog/';
    return `/${lang}/blog/`;
  }

  // /blog/ 列表頁 → 跳轉至對應語系列表頁
  if (pathname === '/blog/' || pathname === '/blog') {
    if (lang === 'zh-tw') return null;
    return `/${lang}/blog/`;
  }

  // /blog/xxx/ 文章頁 → 跳轉至對應翻譯語系
  const articleMatch = pathname.match(/^\/blog\/(.+)$/);
  if (articleMatch) {
    if (lang === 'zh-tw') return null; // 已在正確語系
    return `/${lang}/blog/${articleMatch[1]}`;
  }

  return null;
}

/**
 * 是否為站內導覽：Sec-Fetch-Site（現代瀏覽器都會送）優先，Referer 為後備。
 * Referrer-Policy 是 strict-origin-when-cross-origin，同源導覽會帶完整 Referer。
 */
function isSameSiteNavigation(request, url) {
  const site = request.headers.get('sec-fetch-site');
  if (site === 'same-origin') return true;
  if (site) return false; // cross-site / none（網址列直接輸入、書籤）→ 視為站外
  const referer = request.headers.get('referer');
  if (!referer) return false;
  try {
    return new URL(referer).host === url.host;
  } catch {
    return false;
  }
}

export async function onRequest({ request, next }) {
  const url = new URL(request.url);
  const pathname = url.pathname;

  // 日期碼舊網址 → 語意 slug 301（改放 middleware 查表：public/_redirects 有
  // 2,000 條靜態規則上限，超過的會被 Cloudflare Pages 靜默丟棄）。
  // 必須放在 isBot 放行之前，搜尋引擎爬蟲也要吃到 301。
  //
  // 查表前先把重複斜線收斂成一個：外部連結常出現 /blog/<slug>// 這種形式，
  // 原本會因為多一個斜線查不到轉址而變 404（2026-09 GSC 報表中有 8 個）。
  // 有對應轉址就直接跳最終目標（只跳一次）；沒有的話再把網址導回正規形式。
  const normalizedPath = pathname.replace(/\/{2,}/g, '/');

  // 分類「旅行技巧」改名為「旅遊專題」：舊的 ?cat=旅行技巧 篩選連結 301 到新分類。
  // _redirects 無法比對 query string，所以放在這裡。
  if (url.searchParams.get('cat') === '旅行技巧') {
    const target = new URL(url);
    target.searchParams.set('cat', '旅遊專題');
    return new Response(null, { status: 301, headers: { 'Location': target.toString() } });
  }
  const redirectTarget =
    redirectMap[normalizedPath] ??
    (normalizedPath.endsWith('/') ? undefined : redirectMap[normalizedPath + '/']) ??
    lookupByVocusHex(normalizedPath);
  if (redirectTarget) {
    return new Response(null, {
      status: 301,
      headers: { 'Location': `${url.origin}${redirectTarget}${url.search}` },
    });
  }
  if (normalizedPath !== pathname) {
    return new Response(null, {
      status: 301,
      headers: { 'Location': `${url.origin}${normalizedPath}${url.search}` },
    });
  }

  // /en/、/zh-cn/、/zh-hk/、/id/ 只是轉到各語言部落格首頁的空殼頁（原本靠 JS
  // location.replace），搜尋引擎會把它當成另一個薄內容頁、分散首頁訊號。
  // 改成伺服器端 301，爬蟲與使用者都直接到 /xx/blog/。同樣放在 isBot 放行之前。
  const langRoot = normalizedPath.match(/^\/(en|zh-cn|zh-hk|id)\/?$/);
  if (langRoot) {
    return new Response(null, {
      status: 301,
      headers: { 'Location': `${url.origin}/${langRoot[1]}/blog/${url.search}` },
    });
  }

  // Agent 探索用的 well-known 文件（副檔名不是 .json，靠靜態檔給不了正確
  // 的 application/linkset+json，所以在這裡直接回）
  const wellKnown = serveWellKnown(pathname, url.origin);
  if (wellKnown) return wellKnown;

  // Markdown for Agents：Accept: text/markdown（或 text/*）、或網址加 .md 後綴，
  // 都回同一頁的 markdown 版本。一般瀏覽器送 */* 不受影響，仍然拿到 HTML。
  if (request.method === 'GET' || request.method === 'HEAD') {
    const mdPath = stripMdSuffix(pathname);
    const wantsMarkdown = mdPath !== null || prefersMarkdown(request.headers.get('accept'));
    const htmlPath = mdPath ?? pathname;
    if (wantsMarkdown && isConvertible(htmlPath)) {
      return respondWithMarkdown(request, next, url, htmlPath, mdPath !== null);
    }
  }

  // 爬蟲/社群媒體抓取器
  const ua = request.headers.get('user-agent') ?? '';
  // 中國搜尋引擎爬蟲（百度／360／搜狗／神馬／頭條）也要放行：它們多半帶 zh-CN 的
  // Accept-Language，沒放行的話會被 302 導到 /zh-cn/，繁中頁就收錄不到、網址也會亂掉。
  const isBot = /facebookexternalhit|facebot|twitterbot|linkedinbot|slackbot|telegrambot|whatsapp|discordbot|applebot|googlebot|bingbot|yandex|baiduspider|360spider|haosouspider|sogou[\w ]*spider|yisouspider|bytespider|gptbot|oai-searchbot|chatgpt-user|claudebot|claude-user|claude-searchbot|perplexitybot|perplexity-user|google-extended|ccbot|curl|wget/i.test(ua);

  // Forum share 頁面：讓 bot 直接通過，由 route function 處理 OG
  if (pathname.startsWith('/forum/immigration/p/')) {
    return next();
  }

  // 社群分享分類頁：直接回傳含分類 OG 的輕量 HTML
  if (isBot && (pathname === '/blog' || pathname === '/blog/')) {
    const cat = url.searchParams.get('cat');
    const ogImagePath = cat ? CATEGORY_OG[cat] : null;
    if (ogImagePath) {
      const imageUrl = `https://gobaligo.id${ogImagePath}`;
      const catUrl = url.href; // 使用當前請求的完整 URL，避免 Facebook 追蹤 og:url 跑到別頁
      const catTitle = `${cat} | Go Bali Go 峇里島旅遊攻略`;
      const ogHtml = `<!DOCTYPE html><html lang="zh-TW"><head>
<meta charset="utf-8">
<meta property="og:type" content="website">
<meta property="og:url" content="${catUrl}">
<meta property="og:site_name" content="Go Bali Go 峇里島旅遊攻略">
<meta property="og:title" content="${catTitle}">
<meta property="og:description" content="峇里島旅遊攻略 — ${cat}分類精選文章">
<meta property="og:image" content="${imageUrl}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="twitter:card" content="summary_large_image">
<meta property="twitter:url" content="${catUrl}">
<meta property="twitter:title" content="${catTitle}">
<meta property="twitter:image" content="${imageUrl}">
</head><body></body></html>`;
      return new Response(ogHtml, {
        status: 200,
        headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
      });
    }
  }

  if (isBot) return next();

  // 已在翻譯語系路徑下，設定 cookie 記憶後直接放行
  // id 原本不在清單內：進 /id/ 頁面會落到最後的「zh-tw 路徑」分支，被寫入 zh-tw cookie
  const translatedMatch = pathname.match(/^\/(zh-cn|zh-hk|en|id)(\/|$)/);
  if (translatedMatch) {
    try {
      const response = await next();
      const res = new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: new Headers(response.headers),
      });
      res.headers.append(
        'Set-Cookie',
        `${LANG_COOKIE}=${translatedMatch[1]}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax`
      );
      return res;
    } catch {
      return next();
    }
  }

  // API、靜態資源、admin、工具頁等不處理
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_astro/') ||
    pathname.startsWith('/admin/') ||
    pathname.startsWith('/atlas') ||
    pathname.startsWith('/index-all') ||
    pathname.startsWith('/pagefind/') ||
    pathname.startsWith('/share') ||
    pathname.startsWith('/t/') ||        // 行程分享短網址
    pathname.startsWith('/tools/') ||
    pathname.includes('.')  // 有副檔名的靜態檔案
  ) {
    return next();
  }

  // 站內點擊（Header logo、麵包屑「首頁」、分類清單、內文連結……）一律照連結走，不做語言導向。
  // 原本只要 cookie 曾被寫成 zh-cn（看過任何一頁簡中就會寫入），在繁中文章點 logo
  // 連到 /blog/ 就會被 302 到 /zh-cn/blog/：使用者人在繁中頁，卻被丟進簡中首頁。
  // 語言導向只該發生在「從站外進來」的第一跳；站內導覽則把 cookie 改記成目前語系（見最後分支）。
  const internalNav = isSameSiteNavigation(request, url);

  // ?lang=tw：使用者主動選擇繁中（見 blog/index.astro 同款邏輯），略過 cookie／Accept-Language 導向
  const forceZhTw = internalNav || url.searchParams.get('lang') === 'tw';

  // 已有語言 cookie → 尊重使用者選擇
  const cookies = request.headers.get('cookie') ?? '';
  const cookieMatch = cookies.match(new RegExp(`${LANG_COOKIE}=([^;]+)`));
  if (!forceZhTw && cookieMatch) {
    const savedLang = cookieMatch[1];
    // 對 /blog/ 列表頁：非繁中使用者導向對應語系列表頁
    if (savedLang !== 'zh-tw' && (pathname === '/blog/' || pathname === '/blog')) {
      return new Response(null, {
        status: 302,
        headers: { 'Location': `/${savedLang}/blog/`, 'Cache-Control': 'no-store' },
      });
    }
    return next(); // 已選過語言，不強制跳轉
  }

  // 第一次造訪：根據 Accept-Language 自動跳轉
  if (!forceZhTw) {
    const acceptLang = request.headers.get('accept-language') ?? '';
    const detectedLang = detectLang(acceptLang);

    const redirectTo = buildRedirectUrl(detectedLang, pathname);

    if (redirectTo) {
      return new Response(null, {
        status: 302,
        headers: {
          'Location': redirectTo,
          'Cache-Control': 'no-store',
          'Set-Cookie': `${LANG_COOKIE}=${detectedLang}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax`,
        },
      });
    }
  }

  // 站內導覽到語系共用頁（/map/、/forum/ 等不分語系的頁面）：不改寫使用者原本的語言 cookie
  if (internalNav && cookieMatch && !/^\/blog(\/|$)/.test(pathname)) {
    return next();
  }

  // zh-tw 路徑：設定 cookie 並放行
  const response = await next();
  const res = new Response(response.body, response);
  res.headers.append(
    'Set-Cookie',
    `${LANG_COOKIE}=zh-tw; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax`
  );
  return res;
}
