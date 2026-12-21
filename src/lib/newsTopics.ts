// 新聞主題（/news/category/ 的 7 個主題頁）。
// 2026-09 起編輯沒再填 newsCategory，11/7 CMS 又拿掉了這個欄位，主題頁因此停在 9 月。
// 規則：手填 newsCategory 就只用它；沒填就從標題各段關鍵字判斷，一則每日匯整可以同時屬於多個主題。
// 規則準確度用 scripts/check-news-topics.mjs 對照手填資料驗證。

export const NEWS_TOPICS = ['政策', '交通', '天氣', '景點', '簽證', '治安', '活動'] as const;
export type NewsTopic = (typeof NEWS_TOPICS)[number];

const RULES: [NewsTopic, RegExp][] = [
  ['天氣', /天氣|氣象|雨季|乾季|降雨|豪雨|大雨|暴雨|雷雨|強降雨|海浪|巨浪|浪高|高潮|海水倒灌|火山|高溫|炎熱|乾旱|淹水|土石流|滑坡|強風|煙霾|颱風|地震|停電|能源|電力|火災|UV|紫外線|彩虹雲|氣候/],
  ['交通', /交通|航班|航線|直飛|機場|機票|塞車|車龍|封路|封閉|道路|公車|巴士|電車|捷運|渡輪|停航|快艇|Speedboat|港|加油|燃油|汽油|網約車|Gojek|Grab|車牌|接駁|郵輪|停車|貨車|車輛|地鐵|LRT|水上計程車|工程|堵塞|基礎設施/i],
  ['簽證', /簽證|落地簽|電子簽|入境|出境|遣返|逾期居留|移民|海關|自動通關|Autogate/i],
  ['治安', /詐騙|搶|竊|偷|命案|謀殺|警察|維安|治安|溺|墜落|身亡|喪命|車禍|事故|失蹤|狂犬病|流感|毒品|古柯鹼|犯罪|查獲|獲救|救援|救護|112|賭博|假酒|甲醇|遇害|巡邏|示威|安全/],
  ['活動', /節慶|文化節|藝術節|作家節|文學節|音樂節|祭典|儀式|Fest|展覽|音樂|演唱|煙火|跨年|聖誕|新年|MotoGP|市集|開幕|登場|Penjor|Galungan|Nyepi|寧靜日|路跑|馬拉松|賽|旅遊展|遊行|活動曆|節$/i],
  ['景點', /景點|門票|售票|海灘|Beach|梯田|神廟|廟|寺|電梯|Kelingking|地標|徒步|步道|秘境|瀑布|公園|收費|潛水|浮潛|Jatiluwih|Penglipuran|Tanah Lot/i],
  ['政策', /政策|觀光稅|旅遊稅|觀光費|新規|新法|法規|規定|禁止|禁飛|限流|限制|限購|管制|查核|執法|低排放|承載量|停工|非法|許可|罰|垃圾|掩埋|環境|永續|保育|禁令|治理|行為規範|策略/],
];

/** 標題「｜」或「：」之後按「、，,」切段；只看標題（描述常列出全部主題，會過度歸類） */
function segments(title: string): string[] {
  const m = title.match(/[｜：:]/);
  const body = m ? title.slice((m.index ?? 0) + 1) : title;
  return body.split(/[、，,及與和]/).map(s => s.trim()).filter(Boolean);
}

export function guessNewsTopics(title: string): NewsTopic[] {
  const found = new Set<NewsTopic>();
  for (const seg of segments(title)) {
    for (const [topic, re] of RULES) if (re.test(seg)) found.add(topic);
  }
  return [...found]; // 依標題裡出現的順序，第一個就是主要主題
}

type NewsLike = { data: { title: string; newsCategory?: string } };

/** 這則新聞屬於哪些主題頁 */
export function newsTopicsOf(p: NewsLike): NewsTopic[] {
  const manual = p.data.newsCategory as NewsTopic | undefined;
  if (manual && (NEWS_TOPICS as readonly string[]).includes(manual)) return [manual];
  return guessNewsTopics(p.data.title ?? '');
}

/** 徽章、articleSection 用的單一主題（取第一個） */
export function primaryNewsTopic(p: NewsLike): NewsTopic | undefined {
  return newsTopicsOf(p)[0];
}
