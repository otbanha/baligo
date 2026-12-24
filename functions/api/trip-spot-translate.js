// 行程規劃 V3 後台（Atlas → 附近景點）的「自動翻譯」：把繁中景點名稱、備註翻成英文
// POST /api/trip-spot-translate  { name, notes } → { nameEn, notesEn, model }（需要 X-Admin-Token）
// 用 Cloudflare Workers AI；翻好的只是填進表單，站長檢查後按「儲存全部」才會存。

// 依序試：品質較好的先，不能用（下架、逾時）就換下一個
const MODELS = ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/meta/llama-3.1-8b-instruct'];

const SYSTEM = `You translate attraction names and short notes for a Bali trip planner from Traditional Chinese into natural, concise English.
Rules:
- Name: short, like a label on a list (usually under 50 characters). Keep official English names of places and brands (hotels, restaurants, beach clubs, shops) exactly as they are known in Bali. Do not add words like "feast", "experience" or "amazing".
- If the Chinese name already contains the English name, use that English name.
- Notes: one plain sentence or two, practical tone, no marketing.
- Keep Indonesian place names (Ubud, Kuta, Nusa Dua, Jimbaran, Tanjung Benoa…) as they are.
- Reply with JSON only: {"name": "...", "notes": "..."}. If the notes are empty, reply with an empty string for notes.`;

const EXAMPLES = [
  ['水上活動大本營', '建議線上訂購,以免到現場被敲竹槓', 'Tanjung Benoa Watersport', "Book online so you don't get overcharged on site"],
  ['龍蝦先生海鮮大餐', '熱門晚餐時段或多人聚餐建議提前透過 WhatsApp 或 LINE 聯繫預約', 'Mr Lobster seafood', 'For peak dinner times or groups, book ahead on WhatsApp or LINE'],
  ['KOKOLOKO：在庫塔室內環遊 6 大城市', '週末因人潮較多，入場時段多以 2 小時為單位', 'KOKOLOKO: around the world in this indoor playground', 'Weekends are busy, so entry is usually in 2-hour slots'],
  ['The Firefly Garden 螢火蟲花園', '適合在烏布周邊的晚餐時段', 'The Firefly Garden', 'Best around dinner time near Ubud'],
  ['聖猴森林', '', 'Sacred Monkey Forest', ''],
];

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** 從模型回覆裡取出 {"name","notes"} */
function parseReply(text) {
  const t = String(text ?? '').replace(/<think>[\s\S]*?<\/think>/g, '');
  const m = t.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try {
    const j = JSON.parse(m[0]);
    return { name: typeof j.name === 'string' ? j.name : '', notes: typeof j.notes === 'string' ? j.notes : '' };
  } catch { return null; }
}

const tidy = (s, max) => str(s, max).replace(/^["'「]+|["'」]+$/g, '').replace(/\s+/g, ' ');

export async function onRequestPost({ request, env }) {
  const token = request.headers.get('X-Admin-Token') || '';
  if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  if (!env.AI) return Response.json({ error: '沒有設定 Workers AI' }, { status: 500 });
  let body;
  try { body = await request.json(); } catch { return Response.json({ error: '資料格式不對' }, { status: 400 }); }
  const name = str(body?.name, 60);
  const notes = str(body?.notes, 200);
  if (!name) return Response.json({ error: '請先填景點名稱' }, { status: 400 });

  const messages = [{ role: 'system', content: SYSTEM }];
  for (const [zn, zt, en, et] of EXAMPLES) {
    messages.push({ role: 'user', content: JSON.stringify({ name: zn, notes: zt }) });
    messages.push({ role: 'assistant', content: JSON.stringify({ name: en, notes: et }) });
  }
  messages.push({ role: 'user', content: JSON.stringify({ name, notes }) });

  let lastError = '';
  for (const model of MODELS) {
    try {
      const res = await env.AI.run(model, { messages, max_tokens: 400, temperature: 0.2 });
      const out = parseReply(res?.response ?? res?.result?.response ?? (typeof res === 'string' ? res : ''));
      if (!out || !out.name) { lastError = '翻譯結果讀不到'; continue; }
      return Response.json({ nameEn: tidy(out.name, 100), notesEn: notes ? tidy(out.notes, 300) : '', model });
    } catch (e) {
      lastError = e?.message || String(e);
    }
  }
  return Response.json({ error: `自動翻譯失敗：${lastError.slice(0, 200)}` }, { status: 502 });
}
