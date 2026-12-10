/**
 * 住宿功能（飯店速覽、分類頁依預算／區域、區域獨立頁）的介面文字。
 *
 * 繁中原文只有一份：src/content/blocks/accom-ui.md（一段一個字串，順序固定）。
 * 其他語言（zh-cn / zh-hk / en / id）不在程式裡手寫，全部由每日翻譯流程產生
 * src/content/blocks/<lang>/accom-ui.md；還沒翻譯好（或翻譯結果段數／{佔位符}對不上）
 * 的語言，loadUi() 回傳 null，呼叫端就不顯示這些區塊，等翻譯好下次 build 自然出現。
 */
import { readFileSync, existsSync } from 'node:fs';
import matter from 'gray-matter';
import type { Lang } from './categoryConfig';

// 順序必須和 accom-ui.md 的段落一致
export const KEYS = [
  // 飯店速覽
  'hf.single', 'hf.multi', 'hf.area', 'hf.stars', 'hf.rating', 'hf.price', 'hf.hotel', 'hf.check',
  'hf.reviews', 'hf.night', 'hf.checked', 'hf.note',
  // 分類頁：依預算／依區域
  'br.budgetH', 'br.budgetIntro', 'br.band1', 'br.band2', 'br.band3', 'br.band4',
  'br.areaH', 'br.areaIntro', 'br.multiArea', 'br.hotels', 'br.rating', 'br.note',
  'br.navH', 'br.navArea', 'br.navBudget', 'br.articles', 'br.backToNav', 'br.seeAll', 'br.allInArea',
  // 區域獨立頁
  'ar.title', 'ar.descPrice', 'ar.descRating', 'ar.description', 'ar.h1',
  'ar.introPrice', 'ar.introRating', 'ar.intro', 'ar.articlesH', 'ar.hotelsH', 'ar.hotelsNote',
  'ar.colHotel', 'ar.colStars', 'ar.colRating', 'ar.colPrice', 'ar.colArticle', 'ar.colCheck',
  'ar.viewArticle', 'ar.checkRates', 'ar.guide', 'ar.guideDesc', 'ar.otherAreas', 'ar.backCat',
  'ar.home', 'ar.collection',
  // 區域名稱
  'area.Ubud', 'area.Seminyak', 'area.Canggu', 'area.Seseh', 'area.Kuta', 'area.Jimbaran', 'area.Ungasan',
  'area.Uluwatu', 'area.Nusa Dua', 'area.Sanur', 'area.Nusa Penida', 'area.Nusa Lembongan', 'area.Sidemen',
  'area.Munduk',
] as const;
export type UiKey = typeof KEYS[number];
export type Ui = Record<UiKey, string>;

const SRC = 'src/content/blocks/accom-ui.md';
const FILE = (lang: Lang) => (lang === 'zh-tw' ? SRC : `src/content/blocks/${lang}/accom-ui.md`);

const paragraphs = (body: string) => body.split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);
const placeholders = (s: string) => (s.match(/\{[a-zA-Z]+\}/g) ?? []).sort().join(',');

const cache = new Map<Lang, Ui | null>();

function read(lang: Lang): string[] | null {
  const f = FILE(lang);
  if (!existsSync(f)) return null;
  try { return paragraphs(matter(readFileSync(f, 'utf-8')).content); } catch { return null; }
}

/** UI strings for a language, or null when its translation is missing or malformed. */
export function loadUi(lang: Lang): Ui | null {
  if (cache.has(lang)) return cache.get(lang)!;
  let result: Ui | null = null;
  const src = read('zh-tw');
  if (src && src.length === KEYS.length) {
    const own = lang === 'zh-tw' ? src : read(lang);
    if (own && own.length === KEYS.length) {
      const bad = KEYS.findIndex((_, i) => placeholders(own[i]) !== placeholders(src[i]));
      if (bad === -1) result = Object.fromEntries(KEYS.map((k, i) => [k, own[i]])) as Ui;
      else console.warn(`[accomUi] ${lang}: placeholder mismatch at "${KEYS[bad]}", skipping this language`);
    } else if (own) {
      console.warn(`[accomUi] ${lang}: expected ${KEYS.length} paragraphs, got ${own.length}, skipping this language`);
    }
  } else {
    console.warn(`[accomUi] zh-tw source has ${src?.length ?? 0} paragraphs, expected ${KEYS.length}`);
  }
  cache.set(lang, result);
  return result;
}

/** Fill {name} placeholders. */
export const fmt = (s: string, vars: Record<string, string | number | null | undefined> = {}): string =>
  s.replace(/\{([a-zA-Z]+)\}/g, (m, k) => (vars[k] != null ? String(vars[k]) : ''));

/** Localized area name (falls back to the English name). */
export const areaName = (ui: Ui | null, area: string): string => {
  const v = ui?.[`area.${area}` as UiKey];
  return v ?? area;
};
