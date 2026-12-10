/**
 * 集合式文章（一篇介紹多間飯店）的段落錨點。
 *
 * 區域頁、分類頁的「看評測」連結若指向清單文，要直接跳到那間飯店的段落，而不是文章開頭。
 * 做法：找出該飯店的 Agoda 連結（hid=）在內文的位置，取它前面最近的標題，
 * 再用和 Astro 相同的 github-slugger 規則算出標題 id（含重複標題的 -1、-2 後綴）。
 * 標題文字要用「該語言版本」的內文算，因為翻譯後標題不同、id 也不同。
 */
import GithubSlugger from 'github-slugger';

// 去掉 markdown 行內語法，只留標題的純文字（和 mdast-util-to-string 的結果一致）
function plainText(s: string): string {
  return s
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/(\*\*|__|\*|_|~~)/g, '')
    .replace(/\\([\\`*{}\[\]()#+\-.!_>])/g, '$1')
    .trim();
}

type Heading = { line: number; slug: string; depth: number; base: string };

function headingsOf(body: string): { lines: string[]; headings: Heading[] } {
  const lines = body.split('\n');
  const slugger = new GithubSlugger();
  const baseSlugger = (t: string) => new GithubSlugger().slug(t);
  const headings: Heading[] = [];
  let fence: string | null = null;
  lines.forEach((raw, i) => {
    const line = raw.trimEnd();
    const f = line.match(/^\s{0,3}(`{3,}|~{3,})/);
    if (f) {
      if (!fence) fence = f[1][0];
      else if (f[1][0] === fence) fence = null;
      return;
    }
    if (fence) return;
    const m = line.match(/^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/);
    if (m && plainText(m[2])) {
      const text = plainText(m[2]);
      headings.push({ line: i, slug: slugger.slug(text), depth: m[1].length, base: baseSlugger(text) });
    }
  });
  return { lines, headings };
}

/**
 * Anchor (heading id) of the section that contains the Agoda link for `hid`,
 * or null when the link has no heading above it.
 */
export function hotelAnchor(body: string, hid: string): string | null {
  const { lines, headings } = headingsOf(body);
  const re = new RegExp(`agoda\\.com[^)'"\\s]*[?&]hid=${hid}(?!\\d)`);
  const at = lines.findIndex(l => re.test(l));
  if (at === -1) return null;
  let idx = -1;
  headings.forEach((h, i) => { if (h.line <= at) idx = i; });
  if (idx === -1) return null;
  // 連結正下方若是「房價參考」「地圖位置」這類在文章裡重複出現的小標題，id 帶 -1、-2，
  // 跳過去會落在一堆長得一樣的段落中間；改往上找比它高一層的標題（通常就是那間飯店的標題）
  const count = new Map<string, number>();
  for (const h of headings) count.set(h.base, (count.get(h.base) ?? 0) + 1);
  while (idx > 0 && (count.get(headings[idx].base) ?? 0) > 1) {
    let parent = -1;
    for (let j = idx - 1; j >= 0; j--) if (headings[j].depth < headings[idx].depth) { parent = j; break; }
    if (parent === -1) break;
    idx = parent;
  }
  return headings[idx].slug;
}
