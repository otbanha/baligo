// 排程抓 phpBB 的 Atom feed，產生靜態 forum-latest.json 放到 R2，
// 前端（src/components/ForumLatestTopics.astro）直接讀，不經過 Pages Functions。
//
// 輸出：{ updatedAt, site: [{title,url}], boards: { "3": [...], ... }, thread: [{author,date,url,text}] }
// thread 是行程規劃公測串的回覆（新到舊），給 src/components/TripPlannerV3.astro 顯示
//
// 抓取失敗時保留舊資料：全站 feed 失敗就整份不上傳；單一版面或公測串失敗沿用舊檔中那一份。
//
// 用 /app.php/feed（全部貼文）而不是 search.php?search_id=active_topics：
// 「回覆才能看內容」外掛會打亂後者的排序。去重同時比對 post id：回覆的標題在發文
// 當下就固定了，主題改名後字串會對不上。回覆的 post id 通常是原文 id + 1，但 id 是
// 全站共用的，所以只有 id-1 那篇本身是原文時才採信這個配對。

const OBJECT_KEY = 'data/forum-latest.json';
// 要跟 BlogPost.astro 的 CATEGORY_FORUM_ID / SCAM_FORUM_ID 一致
const BOARD_IDS = [3, 4, 5, 6, 7, 8];
// 行程規劃公測串；firstPost 是主文，不列入回覆
const THREAD = { topic: 84, firstPost: 147 };
const THREAD_LIMIT = 5;
const THREAD_TEXT_MAX = 200;
const SITE_LIMIT = 12;
const BOARD_LIMIT = 5;
const FORUM_BASE = 'https://community.gobaligo.id/';
const ENTRY_RE = /<link href="([^"]+)"\/>\s*<title type="html"><!\[CDATA\[([\s\S]*?)\]\]><\/title>/g;
const POST_ID_RE = /[?&]p=(\d+)/;

function parseEntry(url, rawTitle) {
  // rawTitle looks like "ForumName • Re: Topic Title" or "ForumName • Topic Title"
  const parts = rawTitle.split(' • ');
  const subject = parts.length > 1 ? parts.slice(1).join(' • ') : rawTitle;
  const isReply = /^Re:\s*/.test(subject);
  const title = subject.replace(/^Re:\s*/, '').trim();
  const postIdMatch = url.match(POST_ID_RE);
  const postId = postIdMatch ? Number(postIdMatch[1]) : null;
  return { url, title, isReply, postId };
}

// Use matchAll (not ENTRY_RE.exec in a loop): matchAll clones the regex
// internally, so the module-level ENTRY_RE.lastIndex is never mutated.
// Sharing a stateful /g regex across Worker requests (same reused isolate)
// would leave lastIndex mid-feed after the early break and make the next
// request parse only the tail — returning fewer topics than asked for.
// (POST_ID_RE has no /g flag, so url.match() has no equivalent risk.)
async function fetchFeed(feedPath) {
  const res = await fetch(`${FORUM_BASE}${feedPath}`, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; GobaligoForumWidget/1.0)' },
  });
  if (!res.ok) throw new Error(`${feedPath} → HTTP ${res.status}`);
  const xml = await res.text();
  // 主機偶爾會回 200 的錯誤頁，不能把它當成「沒有文章」
  if (!xml.includes('<feed')) throw new Error(`${feedPath} → not an Atom feed`);
  return xml;
}

async function fetchEntries(feedPath) {
  const xml = await fetchFeed(feedPath);
  const entries = Array.from(xml.matchAll(ENTRY_RE), (m) => parseEntry(m[1], m[2]));
  if (entries.length === 0 && xml.includes('<entry')) throw new Error(`${feedPath} → parse failed`);
  return entries;
}

function collectTopics(entries, limit) {
  const byPostId = new Map(entries.map((e) => [e.postId, e]));

  const topics = [];
  const seenTitles = new Set();
  const usedPostIds = new Set();
  for (const entry of entries) {
    if (topics.length >= limit) break;
    if (entry.postId !== null && usedPostIds.has(entry.postId)) continue;

    const candidate = entry.isReply && entry.postId !== null ? byPostId.get(entry.postId - 1) : null;
    const op = candidate && !candidate.isReply ? candidate : null;
    const canonical = op ?? entry;

    if (entry.postId !== null) usedPostIds.add(entry.postId);
    if (op) usedPostIds.add(op.postId);

    if (seenTitles.has(canonical.title)) continue;
    seenTitles.add(canonical.title);
    topics.push({ title: canonical.title, url: canonical.url });
  }
  return topics;
}

async function fetchSite() {
  const entries = await fetchEntries('app.php/feed');
  let topics = collectTopics(entries, SITE_LIMIT);
  // 全部貼文的 feed 只有約 15 筆，回覆合併後可能不足，用「新主題」feed 補齊
  if (topics.length < SITE_LIMIT) {
    try {
      topics = collectTopics(entries.concat(await fetchEntries('app.php/feed/topics')), SITE_LIMIT);
    } catch {
      // 保留主 feed 的結果
    }
  }
  if (topics.length === 0) throw new Error('site feed is empty');
  return topics;
}

// 貼文 HTML → 純文字：拿掉引用別人的段落和 feed 附的「統計資料」，表情圖換回 emoji
function postText(html) {
  let s = html.replace(/<p>統計資料[\s\S]*$/, '');
  for (let prev; prev !== s;) {
    prev = s;
    s = s.replace(/<blockquote(?:(?!<blockquote)[\s\S])*?<\/blockquote>/g, '');
  }
  s = s
    .replace(/<img[^>]*\balt="([^"]*)"[^>]*class="[^"]*smilies[^>]*>/g, '$1')
    .replace(/<br\s*\/?>|<\/(?:p|li|div)>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
  const chars = Array.from(s);
  return chars.length > THREAD_TEXT_MAX ? `${chars.slice(0, THREAD_TEXT_MAX).join('').trim()}…` : s;
}

export function parseThread(xml) {
  return Array.from(xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g), ([, e]) => {
    const url = e.match(/<link href="([^"]+)"/)?.[1] ?? '';
    return {
      id: Number(url.match(POST_ID_RE)?.[1]),
      author: e.match(/<name><!\[CDATA\[([\s\S]*?)\]\]>/)?.[1] ?? '',
      date: e.match(/<published>(\d{4}-\d\d-\d\d)/)?.[1] ?? '',
      url,
      text: postText(e.match(/<content[^>]*><!\[CDATA\[([\s\S]*?)\]\]><\/content>/)?.[1] ?? ''),
    };
  })
    // 只有截圖沒有文字的回覆不列
    .filter((p) => p.id && p.id !== THREAD.firstPost && p.url.startsWith(FORUM_BASE) && p.text)
    .sort((a, b) => b.id - a.id)
    .slice(0, THREAD_LIMIT)
    .map(({ id, ...p }) => p);
}

export async function update(env) {
  // 讀舊檔失敗會直接丟錯、這次不上傳，避免在看不到舊資料時覆蓋它
  const previous = await env.R2_BUCKET.get(OBJECT_KEY);
  const old = previous ? await previous.json() : null;

  const site = await fetchSite(); // 失敗就丟錯，舊檔原封不動

  // 逐一抓，避免同時打論壇的共享主機觸發 429
  const boards = {};
  for (const id of BOARD_IDS) {
    try {
      boards[id] = collectTopics(await fetchEntries(`app.php/feed/forum/${id}`), BOARD_LIMIT);
    } catch (err) {
      console.error('[forum-latest]', err.message);
      if (old?.boards?.[id]) boards[id] = old.boards[id];
    }
  }

  let thread = old?.thread ?? [];
  try {
    thread = parseThread(await fetchFeed(`app.php/feed/topic/${THREAD.topic}`));
  } catch (err) {
    console.error('[forum-latest]', err.message);
  }

  await env.R2_BUCKET.put(OBJECT_KEY, JSON.stringify({ updatedAt: new Date().toISOString(), site, boards, thread }), {
    httpMetadata: {
      contentType: 'application/json; charset=utf-8',
      cacheControl: 'public, max-age=300',
    },
  });
}

export default {
  async scheduled(event, env) {
    await update(env);
  },
};
