/**
 * 行程規劃 V3、旅遊記帳的多語系（站長 2026-12-24）
 *
 * 用法：L('今天坐車合計約 {t}。', { t: '3 小時' })
 * - 鍵值就是繁中原文：繁中頁面直接顯示原文；其他語言查對照表，查不到就顯示原文。
 * - 瀏覽器裡一個頁面只有一種語言：頁面啟動時 setLang() 一次。
 * - 伺服器端（Astro 產生 HTML）不要用全域語言，用 Lx(lang, ...)。
 * - 新增文字：直接寫 L('中文')，再到 tp3.en.ts／tp3.id.ts 補翻譯；
 *   `npx tsx scripts/check-tp3-i18n.ts` 會列出還沒翻的。
 */

export type Lang = 'zh-tw' | 'zh-cn' | 'zh-hk' | 'en' | 'id';
export const LANGS: Lang[] = ['zh-tw', 'zh-cn', 'zh-hk', 'en', 'id'];
/** 中文（繁中、簡中、港繁）：字和字之間不用空格 */
export const isZh = (lang: Lang) => lang.startsWith('zh');

export type Table = Record<string, string>;
const tables: Partial<Record<Lang, Table>> = {};
let cur: Lang = 'zh-tw';

export function setLang(lang: Lang): void { cur = lang; }
export function getLang(): Lang { return cur; }
export function registerTable(lang: Lang, t: Table): void { tables[lang] = { ...(tables[lang] ?? {}), ...t }; }

function fill(text: string, vars?: Record<string, string | number | undefined>): string {
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k] ?? "") : m)) : text;
}

/** 對照表沒有的文字：簡中、港繁可以用轉換器當場轉（瀏覽器載入 opencc 後註冊） */
const converters: Partial<Record<Lang, (s: string) => string>> = {};
const memo = new Map<string, string>();
export function registerConverter(lang: Lang, fn: (s: string) => string): void { converters[lang] = fn; memo.clear(); }

/** 指定語言翻譯（伺服器端用） */
export function Lx(lang: Lang, src: string, vars?: Record<string, string | number | undefined>): string {
  if (lang === 'zh-tw') return fill(src, vars);
  let text = tables[lang]?.[src];
  if (text === undefined && converters[lang]) {
    const k = lang + '\u0000' + src;
    text = memo.get(k);
    if (text === undefined) { text = converters[lang]!(src); memo.set(k, text); }
  }
  return fill(text ?? src, vars);
}

/** 目前語言翻譯（瀏覽器端用） */
export function L(src: string, vars?: Record<string, string | number | undefined>): string {
  return Lx(cur, src, vars);
}

/** 物件裡的字串欄位改成「讀的時候才翻譯」（資料表在載入時就建好，語言之後才決定） */
export function lazyFields<T extends object>(obj: T, fields: (keyof T)[]): T {
  const raw = { ...obj } as Record<string, unknown>;
  for (const f of fields) {
    const v = raw[f as string];
    if (typeof v !== 'string') continue;
    Object.defineProperty(obj, f, { get: () => L(v), enumerable: true, configurable: true });
  }
  return obj;
}

/** 字串表（Record<key, 中文>）改成讀的時候才翻譯 */
export function lazyRecord<K extends string>(rec: Record<K, string>): Record<K, string> {
  const out = {} as Record<K, string>;
  for (const k of Object.keys(rec) as K[]) Object.defineProperty(out, k, { get: () => L(rec[k]), enumerable: true });
  return out;
}

/** 本站文章網址：英文、印尼文頁面連到同一篇的翻譯版（/blog/x/ → /en/blog/x/） */
export function blogHref(url: string | undefined, lang: Lang = cur): string | undefined {
  if (!url || lang === 'zh-tw') return url;
  const m = url.match(/^(?:https:\/\/gobaligo\.id)?(\/blog\/.*)$/);
  return m ? `/${lang}${m[1]}` : url;
}
