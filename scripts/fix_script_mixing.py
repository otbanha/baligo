#!/usr/bin/env python3
"""
fix_script_mixing.py — 修正翻譯版的簡繁字混用。

  zh-cn 版：把殘留的「繁體專有字」轉成簡體（逐字，t2s）。
  zh-hk 版：把殘留的「簡體專有字」轉成繁體。「簡體專有字」＝OpenCC 認為是簡體、
            而且完全沒出現在繁中原稿（src/content/blog）裡的字；像「里」「后」這種
            繁體也合法的字不會動。

只處理 title / description 與內文。標題行（# …）也不動：網站用標題文字產生段落錨點，
轉字會讓其他文章指向它的 #錨點 連結失效。frontmatter 其他欄位（category、tags、slug…）不動，
因為程式用 category 做比對；網址、{{block:…}}、HTML 屬性、程式碼區塊也不動。

用法：
  python3 scripts/fix_script_mixing.py            # 只報告
  python3 scripts/fix_script_mixing.py --apply    # 寫回檔案

需要：pip install opencc-python-reimplemented
"""
import re, sys, collections
from pathlib import Path
import opencc

ROOT = Path(__file__).resolve().parent.parent / 'src/content'
APPLY = '--apply' in sys.argv
t2s = opencc.OpenCC('t2s')
s2t = opencc.OpenCC('s2t')

# 不能動的片段：markdown 連結目標、網址、{{block}}、HTML 標籤（含屬性）、行內程式碼
PROTECT = re.compile(r'(\]\([^)]*\)|https?://\S+|\{\{[^}]*\}\}|<[^>\n]+>|`[^`\n]*`)')
FENCE = re.compile(r'^```')
CJK = re.compile(r'[㐀-鿿]+')

def tw_chars():
    s = set()
    for p in (ROOT / 'blog').glob('*.md'):
        s.update(re.findall(r'[㐀-鿿]', p.read_text(encoding='utf-8')))
    return s
TW = tw_chars()

# 繁體本來就合法、只是不在繁中原稿出現的字（例：辟邪）。OpenCC 會誤轉成「闢」。
KEEP_HK = set('辟')

def conv_char(c, lang):
    if lang == 'zh-cn':
        r = t2s.convert(c)
        return r if len(r) == 1 else c
    # zh-hk：只動「簡體專有字」
    if c in TW or c in KEEP_HK:
        return c
    r = s2t.convert(c)
    return r if (len(r) == 1 and r != c) else c

def conv_text(s, lang, stats):
    out = []
    for part in PROTECT.split(s):
        if PROTECT.fullmatch(part):
            out.append(part); continue
        def rep(m):
            run = m.group(0)
            if lang == 'zh-cn':
                r = t2s.convert(run)
                if len(r) == len(run):
                    for a, b in zip(run, r):
                        if a != b: stats[(a, b)] += 1
                    return r
            res = []
            for c in m.group(0):
                n = conv_char(c, lang)
                if n != c: stats[(c, n)] += 1
                res.append(n)
            return ''.join(res)
        out.append(CJK.sub(rep, part))
    return ''.join(out)

def process(path, lang, stats):
    text = path.read_text(encoding='utf-8')
    m = re.match(r'^---\n(.*?\n)---\n?', text, re.S)
    if not m: return None
    fm, body = m.group(1), text[m.end():]
    new_fm = []
    for line in fm.split('\n'):
        if re.match(r'^(title|description):', line):
            k, v = line.split(':', 1)
            line = k + ':' + conv_text(v, lang, stats)
        new_fm.append(line)
    new_fm = '\n'.join(new_fm)
    lines, infence, out = body.split('\n'), False, []
    for ln in lines:
        if FENCE.match(ln.strip()): infence = not infence; out.append(ln); continue
        if infence or re.match(r'^#{1,6}\s', ln):
            if not infence and any(conv_char(c, lang) != c for c in ln if '\u3400' <= c <= '\u9fff'): HEADINGS[lang] += 1
            out.append(ln)
        else:
            out.append(conv_text(ln, lang, stats))
    new = '---\n' + new_fm + '---\n' + '\n'.join(out)
    return new if new != text else None

HEADINGS = collections.Counter()
total = {}
for lang in ('zh-cn', 'zh-hk'):
    stats = collections.Counter(); files = 0
    for p in sorted((ROOT / lang).glob('*.md')):
        s = collections.Counter()
        new = process(p, lang, s)
        if new is not None:
            files += 1; stats.update(s)
            if APPLY: p.write_text(new, encoding='utf-8')
    print(f'\n== {lang}: {files} 個檔案有變動，共 {sum(stats.values())} 個字')
    for (a, b), n in stats.most_common(None if '--all' in sys.argv else 25): print(f'   {a}→{b} ×{n}')
print('\n跳過的標題行（仍含另一種字體，需人工或另案處理）：', dict(HEADINGS))
print('\n(已寫回)' if APPLY else '\n(試跑：沒有改任何檔案；加 --apply 才寫回)')
