/**
 * faqSchema.ts — 從文章 Markdown 擷取 FAQPage 問答（SEO.astro 使用）
 *
 * 問答來源（所有分類適用）：
 *   1. 「常見問題／FAQ／Pertanyaan Umum」H2 區塊內的每一題，支援這幾種寫法：
 *        ### 問題？            ### **問題？**          ### Q1：問題
 *        **問題？**（下一行是答案）    **Q：問題？** 答案寫在同一行
 *        1. **問題？**（縮排的下一行是答案）        Q：問題 / A：答案
 *   2. 問句式 H2（以？結尾、含 怎麼／如何／多少／哪／嗎…，或英文/印尼文疑問詞開頭），
 *      答案取 H2 底下第一個段落或清單。
 *   新手指南／旅遊專題維持舊行為：所有 H2 都視為問題（includeAllH2）。
 *
 * 只收得到真實答案（≥12 字）的題目，避免空答案佔位字（Google 會判定為無效 FAQ）。
 */

export type Heading = { depth: number; slug: string; text: string };
export type FaqItem = { question: string; answer: string; anchor?: string };

const MIN_ANSWER = 12;
const MAX_ITEMS = 20;
const MAX_H2_ITEMS = 10;
const ANSWER_LIMIT = 300;

// ── 文字工具 ─────────────────────────────────────────────────────────────────

export const stripInline = (s: string): string =>
  s
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')       // 圖片
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')    // 連結 → 純文字
    .replace(/\{\{[^}]*\}\}/g, '')              // remark {{block}} 指令
    .replace(/[*_~`#>]+/g, '')                  // 強調/程式碼/標題/引用符號
    .replace(/<[^>]+>/g, '')                    // 內嵌 HTML
    .replace(/\s+/g, ' ')
    .trim();

export const normalizeHeading = (s: string): string =>
  s.replace(/\s+/g, '').replace(/[！！?？。．，、：；｜|~～\-—–*_`]/gu, '').toLowerCase();

const isHeading   = (l: string): boolean => /^#{1,6}\s/.test(l);
const isListItem  = (l: string): boolean => /^\s*([-*+]|\d+\.)\s+/.test(l);
const isBareUrl   = (l: string): boolean => /^https?:\/\/\S+$/.test(l.trim());
const isImageOnly = (l: string): boolean => /^!\[[^\]]*\]\([^)]*\)\s*$/.test(l.trim());
const isRule      = (l: string): boolean => /^(-{3,}|\*{3,}|_{3,})$/.test(l.trim());
const isQuote     = (l: string): boolean => /^>/.test(l.trim());

// ── 問句判斷 ─────────────────────────────────────────────────────────────────

const ZH_QUESTION = /(怎|如何|多少|哪|什麼|什么|嗎|吗|是否|值不值得|要不要|能不能|可不可以|有沒有|有没有|好不好|幾(點|天|歲|晚|個月|个月|小時|小时|號|号))/;
const EN_QUESTION = /^(how|what|where|when|why|which|who|is|are|can|could|should|will|was|does|do(?!'))\b/i;
const ID_QUESTION = /^(apa|apakah|bagaimana|berapa|kapan|di ?mana|mengapa|kenapa|bisakah|haruskah|siapa)\b/i;

export const isQuestionLike = (s: string): boolean => {
  const t = stripInline(s);
  return /[?？]\s*$/.test(t) || ZH_QUESTION.test(t) || EN_QUESTION.test(t) || ID_QUESTION.test(t);
};

const FAQ_SECTION = /(常見問題|常见问题|常見問答|常见问答|FAQ|Q\s*&\s*A|Pertanyaan|Tanya Jawab|Frequently Asked)/i;
export const isFaqSectionHeading = (s: string): boolean => FAQ_SECTION.test(stripInline(s));

// ── 答案擷取 ─────────────────────────────────────────────────────────────────

// 從給定行中取出第一個有意義的段落或清單
export function firstAnswerBlock(lines: string[]): string {
  let i = 0;
  while (i < lines.length) {
    const t = lines[i].trim();
    if (!t || isImageOnly(t) || isBareUrl(t) || isRule(t)) { i++; continue; }
    break;
  }
  if (i >= lines.length) return '';

  const parts: string[] = [];
  const startIsList  = isListItem(lines[i]);
  const startIsQuote = isQuote(lines[i]);
  for (; i < lines.length; i++) {
    const raw = lines[i];
    const t = raw.trim();
    if (!t) break;                                   // 空行 → 區塊結束
    if (isHeading(t) || isRule(t)) break;            // 下個標題／分隔線 → 結束
    if (startIsList && !isListItem(raw)) break;      // 清單結束
    if (!startIsQuote && isQuote(t)) break;          // 段落後接的引用區塊（推廣 callout）不算答案
    const cleaned = stripInline(raw.replace(/^\s*([-*+]|\d+\.)\s+/, ''));
    if (cleaned) parts.push(cleaned);
  }
  let text = parts.join(startIsList ? '；' : ' ').replace(/\s+/g, ' ').trim();

  // 段落以「：」結尾（例：「有幾個優勢：」）→ 答案在下一個區塊（清單或段落），一併收進來
  if (!startIsList && /[：:]$/.test(text)) {
    while (i < lines.length && (!lines[i].trim() || isImageOnly(lines[i]))) i++;
    const next = lines[i]?.trim() ?? '';
    if (next && !isHeading(next) && !isRule(next) && !next.startsWith('|')) {
      const more = firstAnswerBlock(lines.slice(i));
      if (more) text = `${text}${more}`;
    }
  }

  if (text.length > ANSWER_LIMIT) {
    const cut = text.slice(0, ANSWER_LIMIT);
    const stop = Math.max(
      cut.lastIndexOf('。'), cut.lastIndexOf('！'),
      cut.lastIndexOf('？'), cut.lastIndexOf('.'),
    );
    text = stop > 120 ? cut.slice(0, stop + 1) : cut.trim() + '…';
  }
  return text;
}

// 「H2 標題文字 → 首段答案」對照表
export function buildAnswerMap(md: string): Map<string, string> {
  const map = new Map<string, string>();
  const lines = md.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const m = /^##\s+(.+?)\s*$/.exec(lines[i]);  // 只吃 H2（### 不符 ^##\s）
    if (!m) continue;
    const key = stripInline(m[1]);
    const buf: string[] = [];
    for (let j = i + 1; j < lines.length && !isHeading(lines[j]); j++) buf.push(lines[j]);
    const answer = firstAnswerBlock(buf);
    if (key && answer.length >= MIN_ANSWER && !map.has(key)) map.set(key, answer);
  }
  return map;
}

// ── 常見問題區塊 ─────────────────────────────────────────────────────────────

// 開頭的 emoji／符號（❓ ⏰ ✅ 📌 等）不屬於問題本身
const stripLeadingSymbols = (s: string): string =>
  s.replace(/^[\p{Extended_Pictographic}\p{So}\uFE0F\u200D\s]+/u, '').trim();

const cleanQuestion = (s: string): string =>
  stripLeadingSymbols(stripInline(s))
    .replace(/^(Q\s*\d*|問題?\s*\d*|问题?\s*\d*)\s*[：:.、．)）]\s*/i, '')
    .replace(/^\d+\s*[.、．)）]\s*/, '')
    .trim();

const cleanAnswer = (s: string): string =>
  s.replace(/^(A\s*\d*|答|Jawab(an)?)\s*[：:.、．]\s*/i, '').trim();

// 判斷一行是否為 FAQ 區塊內的「題目行」；是則回傳題目與同一行的答案
function parseQuestionLine(raw: string): { q: string; rest: string; isHeading: boolean } | null {
  const t = raw.trim();
  const hm = /^#{3,6}\s+(.+?)\s*$/.exec(t);
  if (hm) return isQuestionLike(hm[1]) ? { q: hm[1], rest: '', isHeading: true } : null;

  const bm = /^\s*(?:(?:[-*+]|\d+[.)])\s+)?\*\*(.+?)\*\*\s*(.*)$/.exec(raw);
  if (bm) {
    const plain = stripInline(bm[1]);
    if (/[?？]\s*$/.test(plain) || /^Q\s*\d*\s*[：:.]/i.test(plain)) {
      return { q: bm[1], rest: bm[2], isHeading: false };
    }
    return null;
  }

  const qm = /^\s*(?:(?:[-*+]|\d+[.)])\s+)?Q\s*\d*\s*[：:.]\s*(.+)$/i.exec(raw);
  if (qm) return { q: qm[1], rest: '', isHeading: false };
  return null;
}

function extractFaqSection(md: string): { question: string; raw: string; answer: string; isHeading: boolean; section: string }[] {
  const lines = md.split(/\r?\n/);
  const out: { question: string; raw: string; answer: string; isHeading: boolean; section: string }[] = [];
  let section: string | null = null;
  let inCode = false;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    if (/^\s*```/.test(raw)) { inCode = !inCode; continue; }
    if (inCode) continue;

    const h2 = /^##\s+(.+?)\s*$/.exec(raw);
    if (h2) { section = isFaqSectionHeading(h2[1]) ? h2[1] : null; continue; }
    if (section === null || /^#\s/.test(raw)) continue;

    const parsed = parseQuestionLine(raw);
    if (!parsed) continue;

    const question = cleanQuestion(parsed.q);
    if (!question) continue;

    let answer = cleanAnswer(stripInline(parsed.rest));
    if (answer.length < MIN_ANSWER) {
      // 答案在下面幾行：收到下一題或下一個標題為止
      let end = i + 1;
      while (end < lines.length && !isHeading(lines[end]) && !parseQuestionLine(lines[end])) end++;
      const block = lines.slice(i + 1, end).map(l => l.replace(/^\s{2,}/, ''));
      answer = cleanAnswer(firstAnswerBlock(block));
    }
    if (answer.length >= MIN_ANSWER) out.push({ question, raw: parsed.q, answer, isHeading: parsed.isHeading, section });
  }
  return out;
}

// ── 對外：組合 FAQ 題目 ──────────────────────────────────────────────────────

export function buildFaqItems(opts: {
  body: string;
  headings: Heading[];
  title?: string;
  includeAllH2?: boolean;
}): FaqItem[] {
  const { body, headings, title = '', includeAllH2 = false } = opts;
  const titleKey = normalizeHeading(title);
  // depth 2 → 找 H2；depth 3 → 找 H3 以下
  const slugFor = (text: string, depth: 2 | 3): string | undefined => {
    const key = normalizeHeading(stripInline(text));
    return headings.find(h => (depth === 2 ? h.depth === 2 : h.depth >= 3)
      && normalizeHeading(h.text ?? '') === key)?.slug;
  };

  const items: FaqItem[] = [];
  const seen = new Set<string>();
  const add = (it: FaqItem) => {
    const key = normalizeHeading(it.question);
    if (!key || seen.has(key) || items.length >= MAX_ITEMS) return;
    seen.add(key);
    items.push(it);
  };

  // 1) H2：問句式（或舊分類的全部 H2），排除與文章標題相同者與 FAQ 區塊標題本身
  const answerMap = buildAnswerMap(body);
  headings
    .filter(h => h.depth === 2 && h.text?.trim())
    .filter(h => !titleKey || normalizeHeading(h.text) !== titleKey)
    .filter(h => !isFaqSectionHeading(h.text))
    .filter(h => includeAllH2 || isQuestionLike(h.text))
    .slice(0, MAX_H2_ITEMS)
    .forEach(h => {
      const answer = answerMap.get(stripInline(h.text));
      if (answer) add({ question: stripLeadingSymbols(h.text), answer, anchor: h.slug });
    });

  // 2) 常見問題區塊
  for (const q of extractFaqSection(body)) {
    add({
      question: q.question,
      answer: q.answer,
      anchor: (q.isHeading ? slugFor(q.raw, 3) : undefined) ?? slugFor(q.section, 2),
    });
  }

  return items;
}
