/** 行程規劃 V3、旅遊記帳：en 對照表（鍵＝繁中原文）。用 scripts/check-tp3-i18n.ts 找出還沒翻的。 */
import type { Table } from './tp3';

export const TABLE: Table = {};

/** 景點名稱、備註（鍵＝景點 id） */
export const SPOTS: Record<string, { name?: string; notes?: string }> = {};

/** 本站文章在這個語言的標題（鍵＝文章 slug） */
export const ARTICLES: Record<string, string> = {};
