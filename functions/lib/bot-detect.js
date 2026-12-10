// Crawler / automation detection by User-Agent, for analytics endpoints that should
// count people only (e.g. /api/pageview).
//
// 為什麼需要：搜尋引擎與 AI 爬蟲會用無頭瀏覽器渲染頁面並執行 JavaScript，
// 頁面裡的瀏覽數回報就會被它們觸發，灌進「熱門文章」排行。
// 這是靠 UA 的尽力過濾，擋不到偽裝成一般瀏覽器的程式，也不是安全機制。

// 明確點名的爬蟲／工具。不以單純的 "bot" 子字串判斷，避免誤殺 Cubot 這類手機品牌。
const NAMED =
  /googlebot|google-inspectiontool|googleother|storebot-google|adsbot|apis-google|mediapartners|bingbot|bingpreview|adidxbot|msnbot|yandex|baiduspider|sogou|360spider|bytespider|petalbot|applebot|duckduckbot|duckassistbot|slurp|facebookexternalhit|facebot|meta-externalagent|meta-externalfetcher|twitterbot|linkedinbot|slackbot|telegrambot|whatsapp|discordbot|pinterest|gptbot|oai-searchbot|chatgpt-user|claudebot|claude-user|claude-searchbot|anthropic|perplexity|mistralai|amazonbot|ccbot|cohere|diffbot|ahrefs|semrush|mj12bot|dotbot|seokicks|screaming frog|lighthouse|pagespeed|gtmetrix|uptimerobot|pingdom|headlesschrome|phantomjs|puppeteer|playwright|selenium|python-requests|python-urllib|aiohttp|httpx|go-http-client|java\/|libwww|curl\/|wget\/|scrapy|node-fetch|axios\/|okhttp-bot/i;

// 一般性的爬蟲字眼，排除 Cubot 手機（UA 為 "CUBOT_X30" 或 "Cubot P50"）。
const GENERIC = /(?<!cu)bot\b|crawler|spider|crawl\b/i;

export function isBotUserAgent(ua) {
  if (!ua || typeof ua !== 'string') return true; // 沒有 UA 的不是正常瀏覽器
  if (ua.length < 20) return true;                // 真瀏覽器的 UA 都很長
  return NAMED.test(ua) || GENERIC.test(ua);
}
