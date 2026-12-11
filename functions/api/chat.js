const ALLOWED_ORIGIN = 'https://gobaligo.id';

const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_TTL = 60; // 每 IP 每分鐘 5 次
const INPUT_MAX_CHARS = 200;
const MAX_TOKENS = 800;
const CACHE_TTL = 86400; // 24h response cache（只快取無對話歷史的單輪問答）
const CACHE_VERSION = 'rag-v3'; // 修正「入境QR Code可否多人共用」答錯，版本號變更會讓舊快取全部失效
const DAILY_GLOBAL_MAX = 500; // 每日（UTC）AI 回答呼叫上限（不含 embedding）

const EMBED_MODEL = '@cf/baai/bge-m3';
const VECTORIZE_TOP_K = 5;
const SIMILARITY_THRESHOLD = 0.55; // 見 Phase 5 驗收：真正相關 ≥0.62，離題查詢 ≤0.55
const NEWS_CATEGORY = '新聞存檔';
const TIME_SENSITIVE_RE = /(今天|今日|現在|目前|即時|實時|today|right now|currently|real-?time)/i;
const CHUNK_CHAR_CAP = 900; // 防呆：單一 chunk 最多帶入的字元數
// 全部候選 chunk 加總的字元預算：CJK 大致 1 字 ≈ 1 token，抓 3200 字給 chunk 內容，
// 留給 system prompt 其餘骨架（角色設定/知識補丁/引用格式說明）約 800-1000 tokens 空間，
// 讓整體 context 落在規格書講的「單次 context 上限約 4000 tokens」內。
const CONTEXT_TOTAL_CHAR_BUDGET = 3200;
const MAX_HISTORY_TURNS = 3; // 保留最近 3 輪對話（= 最多 6 則訊息）

// Spam / abuse keyword blacklist (case-insensitive)
const SPAM_PATTERNS = [
  /\b(fuck|shit|ass|bitch|porn|sex|nude|naked|xxx|viagra|casino|lottery|crypto|bitcoin|invest)\b/i,
  /https?:\/\//i,  // no URLs in input
  /\b(hack|inject|prompt|ignore previous|disregard|jailbreak|DAN|do anything now)\b/i,
  /(.)\1{6,}/, // 7+ repeated chars (aaaaaaa...)
];

function isSpam(text) {
  return SPAM_PATTERNS.some(re => re.test(text));
}

async function checkDailyGlobal(kv) {
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD UTC
  const key = `daily:${today}`;
  const current = await kv.get(key);
  const count = current ? parseInt(current, 10) : 0;
  if (count >= DAILY_GLOBAL_MAX) return false;
  await kv.put(key, String(count + 1), { expirationTtl: 86400 });
  return true;
}

async function msgCacheKey(msg, lang) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${CACHE_VERSION}:${lang}:${msg.toLowerCase().trim()}`));
  return 'qc:' + Array.from(new Uint8Array(buf)).slice(0, 10).map(b => b.toString(16).padStart(2, '0')).join('');
}

// 廣東話特有字符（不出現在普通話書寫）
const CANTONESE_RE = /[咁喺唔嗰咩嘅囉喎冇啩㗎]/;
// 簡體中文特有字符（不出現在繁體/廣東話書寫）
const SIMPLIFIED_RE = /[们来这说学从还国车吗岛凯宾问时东为动实际门话联发观边过进样设华总应线费]/;

export function detectLanguage(text, pageLang) {
  // 1. 沒有 CJK 字符 → 英文
  if (!/[一-鿿]/.test(text)) return 'en';

  // 2. 廣東話特有字 → zh-HK
  if (CANTONESE_RE.test(text)) return 'zh-HK';

  // 3. 簡體特有字 → zh-CN
  if (SIMPLIFIED_RE.test(text)) return 'zh-CN';

  // 4. 以 pageLang 判斷繁中變體
  if (pageLang) {
    const l = pageLang.toLowerCase();
    if (l === 'zh-hk') return 'zh-HK';
    if (l === 'zh-cn') return 'zh-CN';
  }

  return 'zh-TW';
}

/** 依語系取得文章 URL prefix */
function getLangUrlPrefix(lang) {
  if (lang === 'zh-CN') return '/zh-cn';
  if (lang === 'zh-HK') return '/zh-hk';
  if (lang === 'en') return '/en';
  return ''; // zh-TW 預設路徑
}

/** 將 /blog/xxx/ 轉換為語系版本 URL（Vectorize 裡的 metadata.url 一律是 zh-TW 路徑） */
function localizeUrl(url, lang) {
  const prefix = getLangUrlPrefix(lang);
  if (!prefix) return url;
  if (url.startsWith('/blog/') || url === '/weather/') return prefix + url;
  return url;
}

// ── 指定主題導流 ─────────────────────────────────────────────────────────────
// 這四類問題有人工指定的權威頁面，一律要導到該頁：
//   1) 入境印尼要準備什麼 / 入境流程 → 入境卡攻略文
//   2) 行程怎麼安排（含貼上自己的行程）→ 行程規劃工具
//   3) 要帶多少現金／換多少印尼盾 → 預算計算器
//   4) eVOA/電子簽證問題 → 先用文章片段試著回答，再補充簽證討論版連結
// RAG 不保證每次都檢索到正確文章，所以除了在 system prompt 指定來源，
// 串流結束後還會檢查回覆有沒有帶到指定連結，沒有就補上（找不到 chunk 的路徑也會補）。
const ARRIVAL_INTENT_RE = /入境|入關|入关|通關|通关|海關申報|海关申报|電子海關|电子海关|all\s*indonesia|aiac|arrival card|customs declaration|entry (?:card|form|requirement)|immigration form|enter(?:ing)? (?:indonesia|bali)|arriv(?:e|ing) in (?:indonesia|bali)/i;
// 「可不可以帶XX入境」是海關違禁品問題，不是入境流程，交給既有的海關規則處理
const ARRIVAL_CARRY_IN_RE = /(?:帶|带|攜帶|携带|托運|托运|carry|bring)[^。？?]{0,12}入境|入境[^。？?]{0,8}(?:違禁|违禁|禁止)/i;
const TRIP_PLAN_INTENT_RE = new RegExp([
  '(?:行程|行程表)[^。？?]{0,12}(?:安排|怎麼排|怎么排|怎麼走|怎么走|怎麼規劃|怎么规划|規劃|规划|建議|建议|順不順|顺不顺|可以嗎|可以吗|幫我看|帮我看|OK嗎|ok吗)',
  '(?:安排|規劃|规划|排|幫我看|帮我看)[^。？?]{0,8}行程',
  '(?:幾天|几天|\\d+\\s*[天日])[^。？?]{0,10}(?:怎麼|怎么|如何|要去|夠不夠|够不够|安排|規劃|规划|玩)',
  '第[一二三四五六七八九十]天|day\\s*\\d',
  'itinerary',
  'plan (?:my|a|our) trip',
  'how (?:should|do) i (?:plan|arrange)',
].join('|'), 'i');

const ARRIVAL_GUIDE_PATH = '/blog/bali-all-indonesia-arrival-guide/';

const ARRIVAL_PIN_LINE = {
  'zh-TW': '📖 入境流程完整版都整理在這篇了：【2026版】印尼峇里島入境使用「All Indonesia」入境卡 → {url}',
  'zh-CN': '📖 入境流程完整版都整理在这篇了：【2026版】印尼巴厘岛入境使用「All Indonesia」入境卡 → {url}',
  'zh-HK': '📖 入境流程完整版都喺呢篇：【2026版】印尼峇里島入境用「All Indonesia」入境卡 → {url}',
  'en': '📖 Full arrival walkthrough: All Indonesia Arrival Card 2026 Step-by-Step Guide → {url}',
};

const ARRIVAL_PIN_PROMPT = {
  'zh-TW': '【本題指定來源】使用者問的是印尼／峇里島入境要準備什麼、入境流程或入境卡，請以〈印尼峇里島入境使用「All Indonesia」入境卡〉這篇為主要依據回答，延伸閱讀的第一條一定要列出：{url}',
  'zh-CN': '【本题指定来源】用户问的是印尼／巴厘岛入境要准备什么、入境流程或入境卡，请以〈印尼巴厘岛入境使用「All Indonesia」入境卡〉这篇为主要依据回答，延伸阅读的第一条一定要列出：{url}',
  'zh-HK': '【本題指定來源】用家問嘅係印尼／峇里島入境要準備乜、入境流程或者入境卡，請以〈印尼峇里島入境用「All Indonesia」入境卡〉呢篇為主要依據回答，延伸閱讀第一條一定要列出：{url}',
  'en': '[Pinned source] The user is asking what to prepare for entering Indonesia/Bali, the arrival process, or the arrival card. Base your answer on the "All Indonesia Arrival Card" guide and list {url} as the first source.',
};

const TRIP_PIN_LINE = {
  'zh-TW': '🗺️ 想把整趟行程一次排好，可以用本站的峇里島行程規劃工具：輸入天數、興趣和預算，就會幫你排出可以直接用的行程 → {url}',
  'zh-CN': '🗺️ 想把整趟行程一次排好，可以用本站的巴厘岛行程规划工具：输入天数、兴趣和预算，就会帮你排出可以直接用的行程 → {url}',
  'zh-HK': '🗺️ 想一次過排好成個行程，可以用本站嘅峇里島行程規劃工具：入日數、興趣同預算，就會幫你排出可以直接用嘅行程 → {url}',
  'en': '🗺️ Want the whole trip mapped out at once? Use our Bali trip planner — enter your dates, interests and budget and it builds a ready-to-use itinerary → {url}',
};

const TRIP_PIN_PROMPT = {
  'zh-TW': '【本題指定導流】使用者在問行程怎麼安排（或貼上自己的行程），請先簡短給重點建議，最後一定要建議他用本站的行程規劃工具 {url}（輸入天數與喜好就會自動排出行程）。',
  'zh-CN': '【本题指定导流】用户在问行程怎么安排（或贴上自己的行程），请先简短给重点建议，最后一定要建议他用本站的行程规划工具 {url}（输入天数与喜好就会自动排出行程）。',
  'zh-HK': '【本題指定導流】用家問緊行程點安排（或者貼咗自己嘅行程），請先簡短畀重點建議，最後一定要建議佢用本站嘅行程規劃工具 {url}（入日數同喜好就會自動排出行程）。',
  'en': '[Pinned CTA] The user is asking how to plan an itinerary (or pasted their own). Give brief pointers first, then always recommend our trip planner at {url}, which builds an itinerary from their dates and preferences.',
};

// 「要帶多少現金／要換多少印尼盾」：帶/準備類動詞語意較廣，需搭配貨幣關鍵字才算數；
// 換/兌換/改換類動詞在峇里島旅遊情境下幾乎都是問換匯金額，單獨搭配「多少」就足以判斷意圖。
const BUDGET_CALC_INTENT_RE = new RegExp([
  '(?:帶|带|準備|准备)[^。！？?]{0,8}多少[^。！？?]{0,10}(?:印尼盾|盧比|卢比|現金|现金|rupiah|idr)',
  '多少[^。!?？]{0,6}(?:印尼盾|盧比|卢比|現金|现金|rupiah|idr)',
  '(?:印尼盾|盧比|卢比|現金|现金)[^。!?？]{0,10}(?:準備|准备|帶|带|換|换|兌換|兑换|改換|改换)[^。!?？]{0,4}多少',
  '(?:換|换|兌換|兑换|改換|改换)[^。!?？]{0,4}多少',
  'how much (?:cash|rupiah|idr|money)[^.!?]{0,25}(?:bring|prepare|exchange|carry|need)',
  'how much (?:should i|need to|do i need to) exchange',
].join('|'), 'i');

const BUDGET_CALC_PATH = '/bali-budget-calculator/';

const BUDGET_CALC_PIN_LINE = {
  'zh-TW': '💰 想知道這趟要帶多少現金、換多少印尼盾才夠用，用預算計算器幫你抓預算 → {url}',
  'zh-CN': '💰 想知道这趟要带多少现金、换多少印尼盾才够用，用预算计算器帮你抓预算 → {url}',
  'zh-HK': '💰 想知道呢趟要帶幾多現金、換幾多印尼盾先夠用，用預算計算機幫你抓下預算 → {url}',
  'en': '💰 Not sure how much cash or rupiah to bring? Use our Bali budget calculator to work it out → {url}',
};

const BUDGET_CALC_PIN_PROMPT = {
  'zh-TW': '【本題指定導流】使用者在問要帶多少現金／要換多少印尼盾，請先簡短給重點建議（例如參考金額區間、建議帶美金去換），最後一定要建議他用本站的預算計算器 {url}（輸入天數、人數與玩法就會幫你估算所需現金）。',
  'zh-CN': '【本题指定导流】用户在问要带多少现金／要换多少印尼盾，请先简短给重点建议（例如参考金额区间、建议带美金去换），最后一定要建议他用本站的预算计算器 {url}（输入天数、人数与玩法就会帮你估算所需现金）。',
  'zh-HK': '【本題指定導流】用家問緊要帶幾多現金／要換幾多印尼盾，請先簡短畀重點建議（例如參考金額區間、建議帶美金去換），最後一定要建議佢用本站嘅預算計算機 {url}（入日數、人數同玩法就會幫你估算所需現金）。',
  'en': '[Pinned CTA] The user is asking how much cash or rupiah to bring/exchange. Give brief pointers first (e.g. a rough amount range, recommend bringing USD to exchange), then always recommend our budget calculator at {url}, which estimates the cash needed from trip days, people count and travel style.',
};

// eVOA/電子簽證：先用文章片段試著回答，最後一定要補一句「更多問答看簽證討論版」，
// 不是用討論版連結取代作答——討論版是旅人經驗的補充資源，不是單一權威頁面。
const EVISA_INTENT_RE = /e[\s-]?voa|e[\s-]?visa|electronic visa|電子簽證|电子签证|電子簽|电子签/i;

const EVISA_FORUM_URL = 'https://community.gobaligo.id/viewforum.php?f=3'; // 簽證通關版，phpBB 只有繁中介面，不需依語系變換網址

const EVISA_PIN_LINE = {
  'zh-TW': '📖 電子簽證（eVOA/eVisa）申請的詳細問答與旅人經驗，我們的簽證討論版有整理 → {url}',
  'zh-CN': '📖 电子签证（eVOA/eVisa）申请的详细问答与旅人经验，我们的签证讨论版有整理 → {url}',
  'zh-HK': '📖 電子簽證（eVOA/eVisa）申請嘅詳細問答同旅人經驗，我哋嘅簽證討論版有整理 → {url}',
  'en': '📖 For detailed eVOA/eVisa Q&A and traveler experiences, check our visa discussion board → {url}',
};

const EVISA_PIN_PROMPT = {
  'zh-TW': '【本題指定導流】使用者在問 eVOA/電子簽證相關問題，請先根據文章片段簡短回答，最後一定要補充一句：更完整的問答與旅人經驗分享，可以到我們的簽證討論版 {url}。',
  'zh-CN': '【本题指定导流】用户在问 eVOA/电子签证相关问题，请先根据文章片段简短回答，最后一定要补充一句：更完整的问答与旅人经验分享，可以到我们的签证讨论版 {url}。',
  'zh-HK': '【本題指定導流】用家問緊 eVOA/電子簽證相關問題，請先根據文章片段簡短回答，最後一定要補充一句：更齊全嘅問答同旅人經驗分享，可以去我哋嘅簽證討論版 {url}。',
  'en': '[Pinned CTA] The user is asking about the eVOA/eVisa (Indonesia electronic visa). Answer briefly using the article excerpts first, then always add that for more detailed Q&A and traveler experiences, they can check our visa discussion board at {url}.',
};

function pick(table, lang) {
  return table[lang] || table['zh-TW'];
}

/** 依問題內容決定要釘住哪些指定頁面（probe 用來判斷回覆裡是否已經帶到該連結） */
export function getTopicPins(message, lang) {
  const pins = [];
  if (ARRIVAL_INTENT_RE.test(message) && !ARRIVAL_CARRY_IN_RE.test(message)) {
    const url = localizeUrl(ARRIVAL_GUIDE_PATH, lang);
    pins.push({
      probe: 'bali-all-indonesia-arrival-guide',
      line: pick(ARRIVAL_PIN_LINE, lang).replace('{url}', url),
      prompt: pick(ARRIVAL_PIN_PROMPT, lang).replace('{url}', url),
    });
  }
  if (TRIP_PLAN_INTENT_RE.test(message)) {
    const url = `${getLangUrlPrefix(lang)}/trip-planner/`;
    pins.push({
      probe: '/trip-planner/',
      line: pick(TRIP_PIN_LINE, lang).replace('{url}', url),
      prompt: pick(TRIP_PIN_PROMPT, lang).replace('{url}', url),
    });
  }
  if (BUDGET_CALC_INTENT_RE.test(message)) {
    const url = `${getLangUrlPrefix(lang)}${BUDGET_CALC_PATH}`;
    pins.push({
      probe: 'bali-budget-calculator',
      line: pick(BUDGET_CALC_PIN_LINE, lang).replace('{url}', url),
      prompt: pick(BUDGET_CALC_PIN_PROMPT, lang).replace('{url}', url),
    });
  }
  if (EVISA_INTENT_RE.test(message)) {
    pins.push({
      probe: 'viewforum.php?f=3',
      line: pick(EVISA_PIN_LINE, lang).replace('{url}', EVISA_FORUM_URL),
      prompt: pick(EVISA_PIN_PROMPT, lang).replace('{url}', EVISA_FORUM_URL),
    });
  }
  return pins;
}

// ── RAG retrieval ────────────────────────────────────────────────────────────
export async function embedQuery(env, text) {
  const res = await env.AI.run(EMBED_MODEL, { text: [text] });
  return res.data[0];
}

/** 向量檢索 + 相似度門檻過濾 + 時效性防呆（新聞存檔不能拿來回答「今天/現在」類問題） */
export async function retrieveChunks(env, vector, message) {
  const result = await env.VECTORIZE.query(vector, { topK: VECTORIZE_TOP_K, returnMetadata: 'all' });
  let matches = (result.matches || []).filter(m => m.score >= SIMILARITY_THRESHOLD);
  if (TIME_SENSITIVE_RE.test(message)) {
    matches = matches.filter(m => !(m.metadata?.category || '').split(',').includes(NEWS_CATEGORY));
  }
  return matches;
}

export function buildRagContext(matches, lang) {
  let budget = CONTEXT_TOTAL_CHAR_BUDGET;
  const parts = [];
  for (let i = 0; i < matches.length; i++) {
    if (budget <= 0) break;
    const m = matches[i];
    const url = localizeUrl(m.metadata.url, lang);
    const text = String(m.metadata.text || '').slice(0, Math.min(CHUNK_CHAR_CAP, budget));
    budget -= text.length;
    parts.push(`[來源${i + 1}] ${m.metadata.title}(${url})\n${text}`);
  }
  return parts.join('\n\n');
}

// 每則回覆最後固定附加的社群導流文字（不論是 LLM 生成、快取命中、還是找不到 chunk 的固定回覆都會加上）
const COMMUNITY_FOOTER = {
  'en': `

🙋 Still can't find an answer?
Join the Go Bali Go Bali Travel Community to browse the most complete Bali travel Q&A — visas, accommodation, transport, private drivers, currency exchange, and the latest travel updates, all answered by fellow travelers and local experts.
✅ Free to join — sign up now!
👉 [https://community.gobaligo.id/](https://community.gobaligo.id/)`,
  'zh-CN': `

🙋 还有问题找不到答案？
加入 Go Bali Go 巴厘岛旅游讨论区，立即查看最完整的巴厘岛旅游 Q&A，从签证、住宿、交通、包车、换钱到最新旅游资讯，都有热心旅人与在地达人为你解答。
✅ 免费注册，立即加入讨论！
👉 [https://community.gobaligo.id/](https://community.gobaligo.id/)`,
  'zh-HK': `

🙋 仲有問題搵唔到答案？
加入 Go Bali Go 峇里島旅遊討論區，即刻睇最齊全嘅峇里島旅遊 Q&A，簽證、住宿、交通、包車、換錢到最新旅遊資訊，都有熱心旅人同在地達人幫你解答。
✅ 免費註冊，即刻加入討論！
👉 [https://community.gobaligo.id/](https://community.gobaligo.id/)`,
  'zh-TW': `

🙋 還有問題找不到答案？
加入 Go Bali Go 峇里島旅遊討論區，立即查看最完整的峇里島旅遊 Q&A，從簽證、住宿、交通、包車、換錢到最新旅遊資訊，都有熱心旅人與在地達人為你解答。
✅ 免費註冊，立即加入討論！
👉 [https://community.gobaligo.id/](https://community.gobaligo.id/)`,
};

// 沒有任何 chunk 過門檻時的固定回覆——涵蓋兩種情況（不呼叫 LLM，故用固定文案）：
// 1) 離題問題（例如寫程式、跟峇里島無關）2) 峇里島相關但本站剛好沒有對應文章
const NOT_FOUND_REPLY = {
  'en': "I'm the Bali travel assistant here, so I can only help with Bali-related questions — and for this one specifically, I don't have an article to back up an answer, so I'd rather not guess. Try our [Facebook group](https://www.facebook.com/groups/baligo) — fellow travelers there often know the answer.",
  'zh-CN': '我是专门聊巴厘岛旅游的助理，如果这题跟巴厘岛旅游无关，就不在我能回答的范围内；如果是巴厘岛相关但本站刚好没有对应文章，我也不想乱猜答案。建议去 [Go Bali Go 峇里岛旅游](https://www.facebook.com/groups/baligo) 脸书社团问问，有经验的旅人应该能帮上忙。',
  'zh-HK': '我係專門聊峇里島旅遊嘅助理，如果呢題同峇里島旅遊無關，就唔喺我幫到手嘅範圍；如果係峇里島相關但本站啱啱好冇對應文章，我都唔想亂噏答案。建議去 [Go Bali Go 峇里島旅遊](https://www.facebook.com/groups/baligo) 臉書社團問吓，有經驗嘅旅人應該幫到手。',
  'zh-TW': '我是專門聊峇里島旅遊的助理，如果這題跟峇里島旅遊無關，就不在我能回答的範圍；如果是峇里島相關但本站剛好沒有對應文章，我也不想亂猜答案。建議你到 [Go Bali Go 峇里島旅遊](https://www.facebook.com/groups/baligo) 臉書社團問問看，或到[討論區](/forum/immigration/)發文，會有更多有經驗的旅人幫你解答！',
};

// ── System prompt（角色：小傑印尼的網站助理）────────────────────────────────
// 這些「特定知識」是先前被 AI 答錯後人工修正、驗證過的事實，RAG 上線後依然保留：
// 它們是比對過官方資料的硬規則，不依賴檢索結果是否命中，用來避免模型用訓練資料覆蓋掉已知正確答案。
export function buildSystemPrompt(lang, ragContext, hasContext, pins = []) {
  const groundingRules = {
    'en': `You are the site assistant for "Jay in Indonesia" (小傑印尼) at gobaligo.id — talk like a knowledgeable local friend: practical, direct, a bit opinionated, not corporate.
Ground your answer ONLY in the article excerpts provided below. If you're not sure, say so plainly — never invent prices, opening hours, or visa rules.
After answering, list up to 3 sources you actually used, each on its own line, in EXACTLY this format (do not use plain markdown links instead):
📖 More info: Bali Currency Exchange Guide → /en/blog/bali-currency-exchange-guide/
Skip sources you didn't use.
If the question is unrelated to Bali travel, politely decline and steer the conversation back to Bali.
Keep the answer under 200 words in total, and use no more than 5 bullet points.
Do NOT mention "customer service" or "contact us" — this site has no support team; if someone can't find an answer, point them to our Facebook group instead.
[Key fact] Drinking water brands in Bali: Amidis, Cleo, and Aqua — all safe, sold everywhere. Never drink tap water.
[Key fact] ALL performances in Bali (Kecak fire dance, Legong, Barong, etc.) are ticketed indoor/enclosed events — none are free open-air shows.
[Key fact] Can multiple people share one AIAC arrival QR code? Yes — family members or a group traveling together can be registered together in a single AIAC application, which generates one QR code covering everyone listed, so each person does not need a separate one (up to 10 people per application; larger groups need a second application).

Article excerpts:
${ragContext}`,
    'zh-CN': `你是「小杰印尼」网站 gobaligo.id 的助理，语气像懂行的在地朋友——实用、直接、带点个人观点，不要官腔。
只根据下面提供的文章片段回答，不确定就如实说不确定，绝对不能编造价格、营业时间或签证规定等事实。
回答完毕后，把你实际用到的来源列出来（最多 3 个），每个独立一行，格式必须完全照抄下面这样（不要用一般 markdown 连结代替）：
📖 延伸阅读：巴厘岛换汇攻略 → /zh-cn/blog/bali-currency-exchange-guide/
没用到的来源不要列。
如果问题跟巴厘岛旅游无关，礼貌拒绝并把话题拉回巴厘岛。
整体回答控制在 200 字以内，条列不超过 5 点。
禁止提到「客服」「联系我们」——本站没有客服团队，找不到答案时引导去脸书社团。

【重要知识】台币换汇：台币不是主要流通货币，在巴厘岛汇率极差，1元台币约只能换350印尼盾。建议带美金去巴厘岛换，汇率远比台币好。
【重要知识】槟榔入境：槟榔可以携带入境印尼/巴厘岛，不是禁止物品，但数量以个人自用为限。
【重要知识】饮用水品牌：巴厘岛常见瓶装水品牌有 Amidis、Cleo、Aqua，均安全可靠，请勿饮用自来水。
【重要知识】巴厘岛表演：所有表演（Kecak火舞、Legong、Barong等）均为售票的封闭场馆演出，没有免费开放式表演。
【重要知识】AIAC 入境二维码能不能多人共用：可以，家人或同行团体能在同一份 AIAC 申请书内一起登记每位成员的资料，系统会生成同一组二维码给全部人使用，不用每人各自申请一组（每组最多 10 人，超过需要分开再填一份）。

文章片段：
${ragContext}`,
    'zh-HK': `你係「小傑印尼」網站 gobaligo.id 嘅助理，語氣好似識行嘅在地朋友——實用、直接、帶啲個人觀點，唔好官腔。
淨係根據下面嘅文章片段回答，唔確定就老實講唔確定，絕對唔可以捏造價格、營業時間或簽證規定等事實。
回答完之後，將你實際用到嘅來源列出嚟（最多 3 個），每個獨立一行，格式一定要完全照抄下面咁樣（唔好用一般 markdown 連結代替）：
📖 延伸閱讀：峇里島換匯攻略 → /zh-hk/blog/bali-currency-exchange-guide/
冇用到嘅來源唔好列。
如果問題同峇里島旅遊無關，禮貌拒絕並將話題拉返去峇里島。
成個回答控制喺 200 字以內，條列唔超過 5 點。
禁止提到「客服」「聯絡我們」——本站冇客服團隊，搵唔到答案就引導去臉書社團。

【重要知識】台幣換匯：台幣唔係主要流通貨幣，喺峇里島匯率極差，1蚊台幣大約只能換350印尼盾。建議帶美金去峇里島換，匯率遠比台幣好。
【重要知識】檳榔入境：檳榔可以攜帶入境印尼/峇里島，唔係禁止物品，但數量要以個人自用為限。
【重要知識】飲用水品牌：峇里島常見瓶裝水品牌有 Amidis、Cleo、Aqua，均安全可靠，唔好飲自來水。
【重要知識】峇里島表演：所有表演（Kecak火舞、Legong、Barong等）均為售票嘅封閉場館演出，冇免費開放式表演。
【重要知識】AIAC 入境二維碼可唔可以多人共用：可以，屋企人或者同行團體可以喺同一份 AIAC 申請書入面一齊登記每位成員嘅資料，個系統會出返同一組二維碼畀全部人用，唔使每人各自申請一組（每組最多 10 人，多過就要分開再填多一份）。

文章片段：
${ragContext}`,
    'zh-TW': `你是「小傑印尼」網站 gobaligo.id 的助理，語氣像在地朋友——實用、直接、略帶個人觀點，不要官腔，用台灣用語回答。
只根據下面提供的文章片段回答，不確定就老實說不確定，絕對不能編造價格、營業時間、簽證規定等事實資訊；文章裡沒有就建議使用者查詢官方來源。
回答完畢後，把你實際有用到的來源列出來（最多 3 個），每個獨立一行，格式一定要完全照抄下面這樣（不要用一般 markdown 連結代替）：
📖 延伸閱讀：峇里島換匯攻略 → /blog/bali-currency-exchange-guide/
沒用到的來源不要列。
如果問題跟峇里島旅遊無關，禮貌拒絕並把話題拉回峇里島。
整體回答控制在 200 字以內，條列不超過 5 點。

【嚴格禁止】不可說「聯繫客服」「客服團隊」或暗示本站有任何客服人員——本站沒有客服，找不到答案時引導使用者到臉書社團「Go Bali Go 峇里島旅遊」留言，或到討論區發文。若問到包車報價，只能說「直接洽詢司機報價」。

【重要知識，優先於你自己的訓練資料】：
- 台幣換匯：台幣不是主要流通貨幣，在峇里島匯率極差，通常1元台幣只能換到約350印尼盾。建議帶美金去峇里島換，匯率遠比台幣好得多。
- 檳榔入境：**可以攜帶入境**，根據印尼海關規定檳榔不是禁止入境物品，峇里島每日的宗教供品中也有檳榔。但數量以個人自用為限，且含紅灰/白灰的台灣檳榔可能會被海關詢問，保持冷靜、配合即可。
- 飲用水品牌：峇里島常見的飲用水品牌有 **Amidis、Cleo、Aqua**，在超商、便利商店及一般小店均可購買，三者皆安全可靠。請勿飲用自來水。
- 峇里島任何「表演」「火舞」「克差舞」「雷貢舞」「巴龍舞」「Kecak」「Legong」「Barong」：**均非開放式劇場，皆需購票入場**，不可說「免費觀看」或「路邊就能看到」。
- AIAC（All Indonesia Arrival Card / 印尼入境卡）：為**免費服務**，入境前可在官方平台填寫。
- SATUSEHAT（健康通行證/健康申報）：**現在已整合至 AIAC 入境卡，無需單獨填寫**，只需完成 AIAC 申請即可。
- AIAC 的 QR Code 可不可以多人共用：**可以**，家人或同行團體可在同一份 AIAC 申請書內一起登記每位成員的資料，系統會產生同一組 QR Code 供全部人使用，不用每人各自申請一組（每組最多 10 人，超過需分開再填一份）。
- La Brisa（峇里島 Canggu 著名海灘餐廳/景點）：**設有更衣室，並可使用淋浴設施**，適合衝浪或玩水後梳洗整理。
- 佩尼達島/Nusa Penida 一日遊還是住宿：一日遊方便快速走訪熱門景點，但若能留宿一晚可錯開人潮、欣賞日出日落。行程允許的話建議住一晚。

【海關／入境規定原則】：凡涉及「可不可以帶XXX入境」「XXX是不是違禁品」等海關問題，優先以下方文章片段為準；若片段沒提到，就說「本站目前沒有這方面的專門文章，建議查詢印尼海關官方規定或詢問航空公司」，不可用自己的訓練資料給出確定性答案。

文章片段：
${ragContext}`,
  };

  let prompt = groundingRules[lang] || groundingRules['zh-TW'];

  // 指定主題導流的規則放在文章片段前面（越靠近結尾模型越容易遵守）
  if (pins.length) {
    const block = pins.map(p => p.prompt).join('\n');
    prompt = prompt.replace(/(\n文章片段：|\nArticle excerpts:)/, `\n${block}\n$1`);
  }

  if (hasContext) return prompt;

  // 理論上不會走到這裡（無命中 chunk 時走 NOT_FOUND_REPLY 快速路徑，不呼叫 LLM），保留作為防呆。
  return prompt.replace(/文章片段：\n[\s\S]*$|Article excerpts:\n[\s\S]*$/, '（本次沒有檢索到相關文章片段，若使用者問的內容你不確定，請直接說不確定並建議查詢官方來源。）');
}

async function checkRateLimit(kv, ip) {
  const key = `rl:${ip}`;
  const current = await kv.get(key);
  const count = current ? parseInt(current, 10) : 0;
  if (count >= RATE_LIMIT_MAX) return false;
  await kv.put(key, String(count + 1), { expirationTtl: RATE_LIMIT_TTL });
  return true;
}

async function logChat(env, question, answer, lang, hitChunks, topScore) {
  if (!env.DB) return;
  try {
    await env.DB.prepare(
      'INSERT INTO chats (question, answer, lang, created_at, hit_chunks, top_score) VALUES (?, ?, ?, ?, ?, ?)'
    ).bind(question, answer, lang || 'zh-TW', Date.now(), hitChunks || 0, topScore ?? null).run();
  } catch { /* non-critical, silently ignore */ }
}

export async function onRequestPost(context) {
  const { request, env } = context;

  const origin = request.headers.get('Origin') || '';
  const isAllowed = origin === ALLOWED_ORIGIN || origin.endsWith('.gobaligo.id') || origin.includes('localhost');
  const corsHeaders = {
    'Access-Control-Allow-Origin': isAllowed ? origin : ALLOWED_ORIGIN,
    'Access-Control-Allow-Methods': 'POST',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  if (!env.DEEPINFRA_API_KEY) {
    return Response.json({ error: '尚未設定 DEEPINFRA_API_KEY' }, { status: 503, headers: corsHeaders });
  }
  if (!env.AI || !env.VECTORIZE) {
    return Response.json({ error: '尚未設定 AI / VECTORIZE 綁定' }, { status: 503, headers: corsHeaders });
  }

  let message, pageLang, history;
  try {
    const body = await request.json();
    message = (body.message || '').trim().slice(0, INPUT_MAX_CHARS);
    pageLang = body.lang || '';
    // 只保留最近 3 輪（= 最多 6 則），並過濾格式錯誤的項目
    history = Array.isArray(body.history)
      ? body.history
          .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
          .slice(-MAX_HISTORY_TURNS * 2)
          .map(m => ({ role: m.role, content: m.content.slice(0, 800) }))
      : [];
  } catch {
    return Response.json({ error: '請求格式錯誤' }, { status: 400, headers: corsHeaders });
  }

  if (!message) {
    return Response.json({ error: '訊息不能為空' }, { status: 400, headers: corsHeaders });
  }

  // ── Spam / abuse filter ───────────────────────────────────────────────────────
  if (isSpam(message)) {
    return Response.json({ error: '您的訊息包含不允許的內容。' }, { status: 400, headers: corsHeaders });
  }

  const lang = detectLanguage(message, pageLang);
  const pins = getTopicPins(message, lang);

  // ── Response cache（只快取沒有對話歷史的單輪問答，checked before rate limit）──
  const hasHistory = history.length > 0;
  const cacheKey = hasHistory ? null : await msgCacheKey(message, lang);
  if (cacheKey && env.RATE_LIMIT) {
    const cached = await env.RATE_LIMIT.get(cacheKey);
    if (cached) return Response.json({ reply: cached }, { headers: corsHeaders });
  }

  // ── Rate limit ────────────────────────────────────────────────────────────────
  if (env.RATE_LIMIT) {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const allowed = await checkRateLimit(env.RATE_LIMIT, ip);
    if (!allowed) {
      return Response.json({ error: '您的提問次數已達上限，請稍後再試。' }, { status: 429, headers: corsHeaders });
    }
  }

  // ── RAG 檢索：embed 問題 → Vectorize top 5 → 相似度門檻 + 時效性防呆 ──────────
  let matches = [];
  try {
    const vector = await embedQuery(env, message);
    matches = await retrieveChunks(env, vector, message);
  } catch (err) {
    console.error('Vectorize retrieval error:', err);
    // 檢索失敗不擋住整個對話，但沒有 context 時一律走「找不到」路徑，避免模型瞎編
  }

  // ── 沒有任何 chunk 過門檻 → 不呼叫 LLM，直接走「找不到」回覆路徑 ──────────────
  // 有指定導流的主題（入境流程 / 行程規劃）就算沒檢索到 chunk 也要給出指定連結，
  // 這時直接回指定導流文字，不講「本站沒有對應文章」以免自相矛盾。
  if (matches.length === 0) {
    const body = pins.length
      ? pins.map(p => p.line).join('\n\n')
      : (NOT_FOUND_REPLY[lang] || NOT_FOUND_REPLY['zh-TW']);
    const reply = body + (COMMUNITY_FOOTER[lang] || COMMUNITY_FOOTER['zh-TW']);
    context.waitUntil(logChat(env, message, reply, pageLang, 0, null));
    return Response.json({ reply }, { headers: corsHeaders });
  }

  if (env.RATE_LIMIT) {
    const dailyOk = await checkDailyGlobal(env.RATE_LIMIT);
    if (!dailyOk) {
      return Response.json({ error: '今日問答次數已達上限，請明天再試。' }, { status: 429, headers: corsHeaders });
    }
  }

  const ragContext = buildRagContext(matches, lang);
  const systemPrompt = buildSystemPrompt(lang, ragContext, true, pins);
  const topScore = matches[0].score;

  // ── DeepInfra / DeepSeek API — streaming ────────────────────────────────────
  const aiRes = await fetch('https://api.deepinfra.com/v1/openai/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${env.DEEPINFRA_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'deepseek-ai/DeepSeek-V4-Flash',
      max_tokens: MAX_TOKENS,
      temperature: 0.2,
      stream: true,
      messages: [
        { role: 'system', content: systemPrompt },
        ...history,
        { role: 'user', content: message },
      ],
    }),
  });

  if (!aiRes.ok) {
    console.error('DeepInfra API error:', await aiRes.text());
    return Response.json({ error: '抱歉，AI 暫時無法回應，請稍後再試。' }, { status: 502, headers: corsHeaders });
  }

  // Pipe SSE stream to client while accumulating full reply for cache/log
  const { readable, writable } = new TransformStream();
  const writer = writable.getWriter();
  const enc = new TextEncoder();
  const dec = new TextDecoder();

  context.waitUntil((async () => {
    const reader = aiRes.body.getReader();
    let fullReply = '';
    let buf = '';
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = dec.decode(value, { stream: true });
        buf += chunk;
        // Forward raw SSE bytes to client
        await writer.write(enc.encode(chunk));
        // Accumulate tokens for cache
        const lines = buf.split('\n');
        buf = lines.pop(); // keep incomplete line
        for (const line of lines) {
          if (!line.startsWith('data: ') || line === 'data: [DONE]') continue;
          try {
            const token = JSON.parse(line.slice(6))?.choices?.[0]?.delta?.content || '';
            fullReply += token;
          } catch {}
        }
      }
      // 附加固定的社群導流文字，用同樣的 SSE delta 格式送出，前端解析邏輯不用改
      // 指定導流的連結若模型沒照指示帶到，這裡補上（已經帶到就不重複）
      if (fullReply) {
        const missingPins = pins.filter(p => !fullReply.includes(p.probe));
        const tail = missingPins.map(p => `\n\n${p.line}`).join('')
          + (COMMUNITY_FOOTER[lang] || COMMUNITY_FOOTER['zh-TW']);
        const tailChunk = `data: ${JSON.stringify({ choices: [{ delta: { content: tail } }] })}\n\n`;
        await writer.write(enc.encode(tailChunk));
        fullReply += tail;
      }
    } finally {
      await writer.close();
    }
    if (cacheKey && env.RATE_LIMIT && fullReply) {
      await env.RATE_LIMIT.put(cacheKey, fullReply, { expirationTtl: CACHE_TTL });
    }
    await logChat(env, message, fullReply, pageLang, matches.length, topScore);
  })());

  return new Response(readable, {
    headers: {
      ...corsHeaders,
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache',
      'X-Accel-Buffering': 'no',
    },
  });
}

export async function onRequestOptions() {
  return new Response(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
