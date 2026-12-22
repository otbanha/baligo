// /weather/ 五個語言版本的頁面文案。
//
// 版面與樣式在 src/components/WeatherPageBody.astro，五種語言共用一份 markup；
// 這裡只放文字，避免 5 個 page 檔各自複製 500 行後漸漸走鐘。
// FAQ 的答案是純文字（沒有標籤），因為同一份內容要餵給 FAQPage JSON-LD。

import type { WeatherLang } from './baliClimate';
import { BEST_MONTHS, WORST_MONTH, WORST_SCORE } from './baliClimate';
import { SEO_YEAR } from '../lib/categoryConfig';

export interface FaqItem {
  q: string;
  a: string;
}

export interface RelatedLink {
  slug: string;
  text: string;
}

export interface WeatherCopy {
  htmlLang: string;
  inLanguage: string;
  /** 這個語言版的頁面路徑 */
  path: string;
  homePath: string;
  /** 內文連結的部落格前綴，例如 '/zh-cn/blog' */
  blogPrefix: string;
  breadcrumbHome: string;
  breadcrumbSelf: string;
  placeName: string;
  title: string;
  description: string;
  h1: string;
  subtitle: string;
  /** 導言，含 <strong> 標記，以 set:html 輸出 */
  ledeHtml: string;

  /** 「未來 30 天」段落，數值由 WeatherPageBody 帶入本月與下月 */
  outlookH2: string;
  outlookIntro: string;

  monthNames: string[];
  monthlyH2: string;
  monthlyIntro: string;
  tableHint: string;
  tableCaption: string;
  th: {
    month: string;
    season: string;
    rainChance: string;
    rainDays: string;
    temp: string;
    score: string;
    advice: string;
  };
  /** 降雨天數欄位的單位，接在數字後面（英文/印尼文為 ' days' / ' hari'） */
  daysUnit: string;

  seasonsH2: string;
  seasonsIntroHtml: string;
  dryTitle: string;
  dryPoints: string[];
  wetTitle: string;
  wetPoints: string[];
  seasonsOutroHtml: string;

  wearH2: string;
  wearPointsHtml: string[];

  regionsH2: string;
  regionPointsHtml: string[];

  faqH2: string;
  faqs: FaqItem[];

  camsH2: string;
  camsIntro: string;
  camLabels: [string, string];
  playAria: (label: string) => string;

  readMoreH2: string;
  bannerAlt: string;
  links: RelatedLink[];
}

const BEST = BEST_MONTHS;

// 中文版文案直接講「6 月與 9 月」讀起來自然，英文／印尼文的散文段落講
// "months 6 and 9" 就很生硬，所以另外備一份完整月份名給那兩個語言的內文用。
const EN_MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const ID_MONTHS_LONG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

const EN_BEST = BEST.map((m) => EN_MONTHS_LONG[m - 1]).join(' and ');
const EN_WORST = EN_MONTHS_LONG[WORST_MONTH - 1];
const ID_BEST = BEST.map((m) => ID_MONTHS_LONG[m - 1]).join(' dan ');
const ID_WORST = ID_MONTHS_LONG[WORST_MONTH - 1];

const COPY: Record<WeatherLang, WeatherCopy> = {
  // ─────────────────────────────────────────────────────────── 繁體中文（台灣）
  'zh-tw': {
    htmlLang: 'zh-TW',
    inLanguage: 'zh-TW',
    path: '/weather/',
    homePath: '/',
    blogPrefix: '/blog',
    breadcrumbHome: '首頁',
    breadcrumbSelf: '峇里島天氣',
    placeName: '峇里島',
    title: `峇里島天氣預報 15 天｜即時氣溫、10 天預報、穿著與 ${SEO_YEAR} 逐月雨季指南 - Go Bali Go`,
    description: `峇里島即時天氣與 15 天預報（庫塔、烏布、努沙杜瓦），並附逐月對照表，包括降雨機率、降雨日數、平均氣溫與適合旅遊指數。${BEST.join('、')} 月指數最高，${WORST_MONTH} 月最需要備案；另有乾季與雨季比較、最佳旅遊月份與穿著建議。`,
    h1: '峇里島天氣預報：即時氣溫與未來 15 天',
    subtitle: '即時氣溫・相對濕度・降雨・紫外線指數・未來 15 天預報，資料來源 Open-Meteo，每 10 分鐘更新',
    ledeHtml: `<strong>簡短結論：</strong>峇里島全年氣溫維持在 <strong>24–32°C</strong>，季節差異主要在降雨，而非氣溫。<strong>乾季（4–10 月）</strong>晴朗少雨；<strong>雨季（11–3 月）</strong>多為午後短時間陣雨，很少整天下雨。綜合降雨機率與舒適度，<strong>${BEST.join(' 月與 ')} 月指數最高</strong>（100%），<strong>${WORST_MONTH} 月最低</strong>（${WORST_SCORE}%，雨量最多，又逢假期旺季）。以下為逐月對照表與即時天氣。`,

    outlookH2: '峇里島 30 天天氣預報：本月與下個月會怎樣？',
    outlookIntro: '沒有任何預報能準確到 30 天後的某一天。超過 15 天，看歷年月平均比看逐日預報可靠：',

    monthNames: ['1 月', '2 月', '3 月', '4 月', '5 月', '6 月', '7 月', '8 月', '9 月', '10 月', '11 月', '12 月'],
    monthlyH2: '峇里島逐月天氣一覽：降雨機率、降雨日數、氣溫與適合旅遊指數',
    monthlyIntro: '「峇里島哪個月去最好？」只看乾季與雨季很難回答：7、8 月雖然乾燥，但正值暑假人潮；6 月與 9 月同樣乾燥，遊客卻少得多。下表將降雨機率、實際降雨日數、平均氣溫與適合旅遊指數並列，讓你可以直接選月份。',
    tableHint: '← 表格可左右滑動查看完整欄位 →',
    tableCaption: '峇里島逐月氣候與適合旅遊指數對照表。降雨日數為全島平均值；山區、東部與北部的降雨量持續高於南部平地。適合旅遊指數由 Go Bali Go 綜合降雨、舒適度與人潮狀況評估。',
    th: { month: '月份', season: '季節', rainChance: '平均降雨機率', rainDays: '降雨日數', temp: '平均氣溫', score: '適合旅遊指數', advice: '旅遊建議' },
    daysUnit: ' 天',

    seasonsH2: '峇里島乾季與雨季有什麼差別？',
    seasonsIntroHtml: '峇里島位於南緯 8 度，靠近赤道，沒有四季，只分乾季與雨季。兩者的氣溫幾乎相同（月平均氣溫相差不到 2°C），真正改變的是<strong>相對濕度、降雨頻率與遊客人數</strong>。',
    dryTitle: '乾季（4–10 月）',
    dryPoints: [
      '以晴天為主，相對濕度較低、風較乾爽',
      '海況平穩，最適合浮潛、潛水與跳島',
      '7–8 月為暑假旺季，房價與人潮最高',
      '6 月、9 月同樣乾燥，但遊客明顯較少',
    ],
    wetTitle: '雨季（11–3 月）',
    wetPoints: [
      '多為午後或傍晚的短時間強降雨，通常一小時內結束',
      '早晚較涼爽，正午日曬不如乾季強烈',
      '機票與住宿明顯較便宜，遊客較少',
      '梯田與瀑布水量最充沛，景色最翠綠',
    ],
    seasonsOutroHtml: '常被忽略的一點是：<strong>峇里島很少全島同時下雨</strong>。中部山區、東部與北部的降雨量遠多於南部平地，庫塔下雨時，努沙杜瓦可能仍是晴天。所以看到「峇里島在下雨」的資訊時，請先確認是哪一區。',

    wearH2: '峇里島天氣穿著：該穿什麼、帶什麼？',
    wearPointsHtml: [
      '<strong>白天海邊</strong>：T 恤、短褲與涼鞋即可；務必擦防曬（SPF 50+），紫外線指數常超過 10，中午盡量找遮蔭',
      '<strong>烏布與山區</strong>：比海邊低 2–4°C，早晚建議帶一件薄外套',
      '<strong>參觀寺廟</strong>：肩膀與膝蓋必須遮蓋，多數寺廟入口可租借紗籠（Sarong）',
      '<strong>雨季（11–3 月）</strong>：陣雨短而猛，一把摺疊傘或輕便雨衣就夠，不需要雨鞋',
      '<strong>冷氣與夜間</strong>：餐廳與車內冷氣通常很強，隨身帶一件薄外套會舒服許多',
      '<strong>火山日出健行</strong>：巴杜爾火山（Batur）山頂在日出前僅約 10–15°C，需帶外套與長褲',
    ],

    regionsH2: '峇里島各區的天氣差異',
    regionPointsHtml: [
      '<strong>庫塔 / 水明漾 / 金巴蘭</strong>：海岸氣候，日照強、紫外線指數高，是全島最乾燥的地區',
      '<strong>烏布與山區</strong>：海拔較高，氣溫比海邊低 2–4°C，清晨偏涼，午後對流雨比南部多',
      '<strong>努沙杜瓦</strong>：位於南端半島，海面風浪較小，適合浮潛與水上活動',
      '<strong>金塔馬尼 / 巴杜爾火山</strong>：海拔 1,500 公尺以上，日出前可降至 10°C 上下',
      '<strong>北部（羅威那）與東部（艾湄灣）</strong>：位於山脈另一側，降雨經常與南部不同步',
    ],

    faqH2: '峇里島天氣常見問題',
    faqs: [
      { q: '峇里島現在天氣如何？', a: '本頁上方的即時天氣區塊會顯示庫塔、烏布與努沙杜瓦三區的目前氣溫、體感溫度、相對濕度、降雨與紫外線指數。資料來自 Open-Meteo，每 10 分鐘更新一次，並提供未來 15 天預報。' },
      { q: '峇里島 10 天、15 天天氣預報準嗎？', a: '前 3 天最可靠，第 4 到 7 天可參考，第 8 到 15 天只能看趨勢。熱帶的雨多半是局部午後對流，很難提前精準預測。本頁的 15 天預報會隨時更新，建議出發前 2 到 3 天再看一次，決定哪天排戶外行程。' },
      { q: '為什麼峇里島天氣預報每天都顯示下雨？', a: '降雨機率指的是當天任一時段下雨的可能性，不是整天下雨。雨季時預報常連續多天顯示 80% 以上，實際上多半是一場短暫的午後陣雨。不必因為看到連續的雨圖示就取消行程，把戶外活動排在上午即可。' },
      { q: '12 月和 1 月的峇里島天氣如何？', a: '這兩個月都在雨季，平均降雨機率 60–80%，每月約 10 到 15 個雨天，氣溫 24–31°C。多為短時間強降雨，建議上午安排戶外、下午保留室內備案。' },
      { q: '峇里島幾月去最好？', a: `綜合降雨機率、降雨日數與舒適度，${BEST.join(' 月與 ')} 月的適合旅遊指數達 100%：乾燥少雨，且遊客比 7、8 月暑假旺季少。5 月（95%）以及 4 月、10 月（85%）也很適合。${WORST_MONTH} 月指數最低（${WORST_SCORE}%），是雨量最多的月份，也恰逢聖誕與跨年旺季。` },
      { q: '峇里島乾季與雨季分別是幾月？', a: '乾季大約為 4 月至 10 月，以晴天為主、相對濕度較低；雨季大約為 11 月至隔年 3 月，以午後雷陣雨為主。4 月與 10 月為過渡月份，天氣介於兩者之間。' },
      { q: '峇里島雨季會整天下雨嗎？', a: '通常不會。雨季的典型模式是午後或傍晚的短時間強降雨，通常一小時內停止，早上與夜間多半晴朗。全島同時下雨的情況也很少見——山區、東部與北部比南部平地更容易下雨，南部海岸下雨時，烏布或努沙杜瓦不一定也在下雨。' },
      { q: '去峇里島該帶什麼衣物？', a: '全年都是 T 恤、短褲與涼鞋的天氣。海邊日照強，紫外線指數常超過 10，必須使用 SPF 50+ 防曬。烏布等山區比海邊低 2–4°C，早晚建議帶一件薄外套。參觀寺廟必須遮住肩膀與膝蓋，多數寺廟入口可租借紗籠（Sarong）。餐廳與車內冷氣通常很強，隨身帶一件薄外套很實用。' },
      { q: '峇里島一年之中氣溫變化大嗎？', a: '變化很小。峇里島接近赤道，全年平均氣溫維持在 24–32°C，各月平均氣溫相差不到 2°C。真正的季節變化在於相對濕度與降雨量，而非氣溫，因此行李幾乎不需隨季節調整，差別只在於是否多帶一把摺疊傘。' },
      { q: '雨季到峇里島旅遊有什麼好處？', a: '雨季遊客較少，機票與住宿價格明顯較低，正午也不像乾季那麼炎熱，梯田與瀑布則最翠綠、水量最充沛。只要行程中安排室內備案（SPA、咖啡廳、購物中心、博物館），雨季同樣適合旅遊。' },
    ],

    camsH2: '峇里島即時攝影機',
    camsIntro: '想立即看看現在的天空？點選縮圖即可載入 YouTube 即時直播。',
    camLabels: ['峇里島南部（庫塔 / 水明漾一帶）', '印尼各地'],
    playAria: (l) => `播放${l}即時直播`,

    readMoreH2: '延伸閱讀：峇里島天氣與雨季攻略',
    bannerAlt: '峇里島 1–12 月適合旅遊指數一覽',
    links: [
      { slug: 'bali-rainy-season-forecast-2026-2027', text: '峇里島 2026–2027 雨季預測｜11 月、12 月會一直下雨嗎？' },
      { slug: 'bali-december-rainy-season', text: '峇里島雨季 12 月–2 月攻略' },
      { slug: 'bali-weather-tips', text: '為什麼別再問峇里島的天氣？下雨又如何？' },
      { slug: 'bali-best-time-to-visit', text: '峇里島最佳旅遊時間？深入了解乾季、雨季／優缺點解析' },
      { slug: 'bali-south-rainy-season', text: '峇里島雨季降雨分析 - 南部地區的雨季體驗' },
      { slug: 'bali-rainy-season-travel-guide', text: '峇里島雨季月份／降雨機率／降雨天數／平均氣溫／適合旅遊指數…大解析' },
      { slug: 'bali-weather-myths-explained', text: '峇里島的天氣怎麼看？會不會下雨？旅人常見誤解一次破解' },
      { slug: '2026-bali-indoor-activities', text: '峇里島雨季：碰到下雨天怎麼辦？60 個室內備案攻略' },
    ],
  },

  // ─────────────────────────────────────────────────────────── 简体中文
  'zh-cn': {
    htmlLang: 'zh-CN',
    inLanguage: 'zh-CN',
    path: '/zh-cn/weather/',
    homePath: '/zh-cn/blog/',
    blogPrefix: '/zh-cn/blog',
    breadcrumbHome: '首页',
    breadcrumbSelf: '巴厘岛天气',
    placeName: '巴厘岛',
    title: `巴厘岛天气预报 15 天｜实时气温、10 天预报、穿衣与 ${SEO_YEAR} 逐月雨季指南 - Go Bali Go`,
    description: `巴厘岛实时天气与 15 天预报（库塔、乌布、努沙杜瓦），并附逐月对照表，包括降水概率、降水天数、平均气温与适合旅游指数。${BEST.join('、')} 月指数最高，${WORST_MONTH} 月最需要备选方案；另有旱季与雨季比较、最佳旅游月份与穿衣建议。`,
    h1: '巴厘岛天气预报：实时气温与未来 15 天',
    subtitle: '实时气温・相对湿度・降水・紫外线指数・未来 15 天预报，数据来源 Open-Meteo，每 10 分钟更新',
    ledeHtml: `<strong>简短结论：</strong>巴厘岛全年气温维持在 <strong>24–32°C</strong>，季节差异主要体现在降水，而非气温。<strong>旱季（4–10 月）</strong>晴朗少雨；<strong>雨季（11–3 月）</strong>多为午后短时阵雨，很少整天下雨。综合降水概率与舒适度，<strong>${BEST.join(' 月与 ')} 月指数最高</strong>（100%），<strong>${WORST_MONTH} 月最低</strong>（${WORST_SCORE}%，降水最多，又逢假期旺季）。下方为逐月对照表与实时天气。`,

    outlookH2: '巴厘岛 30 天天气预报：本月与下个月会怎样？',
    outlookIntro: '没有任何预报能准确到 30 天后的某一天。超过 15 天，看历年月平均比看逐日预报可靠：',

    monthNames: ['1 月', '2 月', '3 月', '4 月', '5 月', '6 月', '7 月', '8 月', '9 月', '10 月', '11 月', '12 月'],
    monthlyH2: '巴厘岛逐月天气一览：降水概率、降水天数、气温与适合旅游指数',
    monthlyIntro: '“巴厘岛几月去最好？”只看旱季和雨季很难回答：7、8 月虽然干燥，但正值暑假人潮；6 月和 9 月同样干燥，游客却少得多。下表将降水概率、实际降水天数、平均气温与适合旅游指数并列，方便你直接选择月份。',
    tableHint: '← 表格可左右滑动查看完整栏目 →',
    tableCaption: '巴厘岛逐月气候与适合旅游指数对照表。降水天数为全岛平均值；山区、东部与北部的降水量通常高于南部低地。适合旅游指数由 Go Bali Go 综合降水、舒适度与人流量评估。',
    th: { month: '月份', season: '季节', rainChance: '平均降水概率', rainDays: '降水天数', temp: '平均气温', score: '适合旅游指数', advice: '旅游建议' },
    daysUnit: ' 天',

    seasonsH2: '巴厘岛旱季与雨季有什么区别？',
    seasonsIntroHtml: '巴厘岛位于南纬 8 度，靠近赤道，没有四季，只分旱季和雨季。两者气温几乎相同（月平均气温相差不到 2°C），真正改变的是<strong>相对湿度、降水频率与游客人数</strong>。',
    dryTitle: '旱季（4–10 月）',
    dryPoints: [
      '以晴天为主，相对湿度较低、风较干爽',
      '海况平稳，最适合浮潜、潜水与跳岛',
      '7–8 月是暑假旺季，房价与人流量最高',
      '6 月、9 月同样干燥，但游客明显更少',
    ],
    wetTitle: '雨季（11–3 月）',
    wetPoints: [
      '多为午后或傍晚的短时强降水，通常一小时内结束',
      '早晚凉爽，正午日晒不如旱季强烈',
      '机票与住宿明显更便宜，游客较少',
      '梯田与瀑布水量最充沛，景色最翠绿',
    ],
    seasonsOutroHtml: '一个常被忽略的要点：<strong>巴厘岛很少全岛同时下雨</strong>。中部山区、东部和北部的降水量远多于南部低地，库塔下雨时，努沙杜瓦可能仍是晴天。所以看到“巴厘岛在下雨”的消息时，要先确认是哪一个区域。',

    wearH2: '巴厘岛天气穿衣指南：该穿什么、带什么？',
    wearPointsHtml: [
      '<strong>白天海边</strong>：T 恤、短裤加凉鞋即可；务必涂抹 SPF 50+ 防晒霜，紫外线指数常超过 10，中午尽量找阴凉处',
      '<strong>乌布与山区</strong>：比海边低 2–4°C，早晚建议带一件薄外套',
      '<strong>参观寺庙</strong>：必须遮住肩膀与膝盖，多数寺庙入口可租借纱笼（Sarong）',
      '<strong>雨季（11–3 月）</strong>：阵雨短而猛，带把轻便折伞或雨衣即可，无需雨靴',
      '<strong>空调与夜间</strong>：餐厅和车内空调通常开得很足，带件薄外套会舒服很多',
      '<strong>火山日出徒步</strong>：巴图尔火山（Batur）山顶在日出前仅 10–15°C，需带外套和长裤',
    ],

    regionsH2: '巴厘岛各区天气差异',
    regionPointsHtml: [
      '<strong>库塔 / 水明漾 / 金巴兰</strong>：海岸气候，日照强、紫外线指数高，是全岛最干燥的地区',
      '<strong>乌布与山区</strong>：海拔较高，气温比海边低 2–4°C，早晨偏凉，午后对流雨比南部多',
      '<strong>努沙杜瓦</strong>：位于南端半岛，海面风浪较小，适合浮潜与水上活动',
      '<strong>金塔马尼 / 巴图尔火山</strong>：海拔 1,500 米以上，日出前可降至 10°C 左右',
      '<strong>北部（罗威那）与东部（艾湄湾）</strong>：位于山脉另一侧，降水情况常与南部不同步',
    ],

    faqH2: '巴厘岛天气常见问题',
    faqs: [
      { q: '巴厘岛现在天气如何？', a: '本页上方的实时天气区块会显示库塔、乌布和努沙杜瓦三个区域的当前气温、体感温度、相对湿度、降水与紫外线指数。数据来自 Open-Meteo，每 10 分钟更新一次，并提供未来 15 天预报。' },
      { q: '巴厘岛 10 天、15 天天气预报准吗？', a: '前 3 天最可靠，第 4 到 7 天可参考，第 8 到 15 天只能看趋势。热带的雨多半是局部午后对流，很难提前精准预测。本页的 15 天预报会随时更新，建议出发前 2 到 3 天再看一次，决定哪天安排户外行程。' },
      { q: '为什么巴厘岛天气预报每天都显示下雨？', a: '降水概率指的是当天任一时段下雨的可能性，不是整天下雨。雨季时预报常连续多天显示 80% 以上，实际上多半是一场短暂的午后阵雨。不必因为看到连续的雨图标就取消行程，把户外活动安排在上午即可。' },
      { q: '12 月和 1 月的巴厘岛天气如何？', a: '这两个月都在雨季，平均降水概率 60–80%，每月约 10 到 15 个雨天，气温 24–31°C。多为短时强降水，建议上午安排户外、下午保留室内备选。' },
      { q: '巴厘岛几月去最好？', a: `综合降水概率、降水天数与舒适度，${BEST.join(' 月与 ')} 月的适合旅游指数达到 100%：干燥少雨，且游客比 7、8 月暑假旺季少。5 月（95%）以及 4 月、10 月（85%）也很适合。${WORST_MONTH} 月指数最低（${WORST_SCORE}%），是降水最多的月份，也正逢圣诞与新年旺季。` },
      { q: '巴厘岛旱季和雨季分别是几月？', a: '旱季大约为 4 月至 10 月，以晴天为主、相对湿度较低；雨季大约为 11 月至次年 3 月，以午后雷阵雨为主。4 月和 10 月为过渡月份，天气介于两者之间。' },
      { q: '巴厘岛雨季会整天下雨吗？', a: '通常不会。雨季的典型情况是午后或傍晚的短时强降水，一般一小时内停止，早晨和夜间多为晴朗。全岛同时下雨的情况也很少见——山区、东部和北部比南部低地更容易降水，南部海岸下雨时，乌布或努沙杜瓦不一定在下雨。' },
      { q: '去巴厘岛该带什么衣服？', a: '全年都是 T 恤、短裤加凉鞋的天气。海边日照强，紫外线指数常超过 10，必须使用 SPF 50+ 防晒霜。乌布等山区比海边低 2–4°C，早晚建议带一件薄外套。参观寺庙必须遮住肩膀与膝盖，多数寺庙入口可租借纱笼（Sarong）。餐厅和车内空调通常很足，随身带一件薄外套很实用。' },
      { q: '巴厘岛全年气温变化大吗？', a: '变化很小。巴厘岛接近赤道，全年平均气温保持在 24–32°C，各月平均气温相差不到 2°C。真正的季节变化在于相对湿度与降水，而非气温，因此行李几乎无需随季节调整，区别只在于是否多带一把折伞。' },
      { q: '雨季到巴厘岛旅游有什么好处？', a: '雨季游客较少，机票与住宿价格明显更低，正午也不像旱季那么炎热，梯田与瀑布则最翠绿、水量最充沛。只要行程中安排室内备选（SPA、咖啡厅、购物中心、博物馆），雨季同样适合出游。' },
    ],

    camsH2: '巴厘岛实时摄像头',
    camsIntro: '想立刻看看现在的天空？点击缩略图即可加载 YouTube 实时直播。',
    camLabels: ['巴厘岛南部（库塔 / 水明漾一带）', '印尼各地'],
    playAria: (l) => `播放${l}实时直播`,

    readMoreH2: '延伸阅读：巴厘岛天气与雨季攻略',
    bannerAlt: '巴厘岛 1–12 月适合旅游指数一览',
    links: [
      { slug: 'bali-rainy-season-forecast-2026-2027', text: '巴厘岛 2026–2027 雨季预测｜11 月、12 月会一直下雨吗？' },
      { slug: 'bali-december-rainy-season', text: '巴厘岛雨季 12 月–2 月攻略' },
      { slug: 'bali-weather-tips', text: '为什么别再问巴厘岛的天气？下雨又如何？' },
      { slug: 'bali-best-time-to-visit', text: '巴厘岛最佳旅游时间？深入了解干季、雨季／优缺点解析' },
      { slug: 'bali-south-rainy-season', text: '巴厘岛雨季降雨分析 - 南部地区的雨季体验' },
      { slug: 'bali-rainy-season-travel-guide', text: '巴厘岛雨季月份／降雨概率／降雨天数／平均气温／适合旅游指数…大解析' },
      { slug: 'bali-weather-myths-explained', text: '巴厘岛的天气怎么看？会不会下雨？旅人常见误解一次破解' },
      { slug: '2026-bali-indoor-activities', text: '巴厘岛雨季：碰到下雨天怎么办？60 个室内备选攻略' },
    ],
  },

  // ─────────────────────────────────────────────────────────── 繁體中文（香港）
  'zh-hk': {
    htmlLang: 'zh-HK',
    inLanguage: 'zh-HK',
    path: '/zh-hk/weather/',
    homePath: '/zh-hk/blog/',
    blogPrefix: '/zh-hk/blog',
    breadcrumbHome: '首頁',
    breadcrumbSelf: '峇里島天氣',
    placeName: '峇里島',
    title: `峇里島天氣預報 15 天｜即時氣溫、10 天預報、衣著與 ${SEO_YEAR} 逐月雨季指南 - Go Bali Go`,
    description: `峇里島即時天氣及 15 天預報（庫塔、烏布、努沙杜瓦），並附逐月對照表，包括降雨機率、有雨日數、平均氣溫及適合旅遊指數。${BEST.join('、')} 月指數最高，${WORST_MONTH} 月最需要後備方案；另載乾季與雨季分別、最佳旅遊月份及穿衣建議。`,
    h1: '峇里島天氣預報：即時氣溫及未來 15 天',
    subtitle: '即時氣溫・相對濕度・降雨・紫外線指數・未來 15 天預報，資料來源 Open-Meteo，每 10 分鐘更新',
    ledeHtml: `<strong>先說結論：</strong>峇里島全年氣溫維持在 <strong>24–32°C</strong>，季節差異主要在雨量，而非氣溫。<strong>乾季（4–10 月）</strong>天晴少雨；<strong>雨季（11–3 月）</strong>以午後短暫驟雨為主，很少整日下雨。綜合降雨機率與舒適度，<strong>${BEST.join(' 月及 ')} 月指數最高</strong>（100%），<strong>${WORST_MONTH} 月最低</strong>（${WORST_SCORE}%，雨量最多，又正值假期旺季）。以下為逐月對照表及即時天氣。`,

    outlookH2: '峇里島 30 天天氣預報：本月及下個月會怎樣？',
    outlookIntro: '沒有任何預報能準確到 30 天後的某一天。超過 15 天，參考歷年月平均比逐日預報可靠：',

    monthNames: ['1 月', '2 月', '3 月', '4 月', '5 月', '6 月', '7 月', '8 月', '9 月', '10 月', '11 月', '12 月'],
    monthlyH2: '峇里島逐月天氣一覽：降雨機率、有雨日數、氣溫及適合旅遊指數',
    monthlyIntro: '「峇里島幾月去最好？」單看乾季與雨季並不足夠：7、8 月雖然乾爽，但正值暑假人潮；6 月及 9 月同樣乾爽，遊客卻明顯較少。下表將降雨機率、實際有雨日數、平均氣溫及適合旅遊指數並列，方便你直接選擇月份。',
    tableHint: '← 表格可左右滑動查看完整欄位 →',
    tableCaption: '峇里島逐月氣候及適合旅遊指數對照表。有雨日數為全島平均值；山區、東部及北部的雨量通常高於南部平地。適合旅遊指數由 Go Bali Go 綜合降雨、舒適度及遊客量評估。',
    th: { month: '月份', season: '季節', rainChance: '平均降雨機率', rainDays: '有雨日數', temp: '平均氣溫', score: '適合旅遊指數', advice: '旅遊建議' },
    daysUnit: ' 日',

    seasonsH2: '峇里島乾季與雨季有何分別？',
    seasonsIntroHtml: '峇里島位於南緯 8 度，接近赤道，沒有四季，只分乾季與雨季。兩者氣溫幾乎相同（月平均氣溫相差不足 2°C），真正的分別在於<strong>相對濕度、降雨頻率及遊客人數</strong>。',
    dryTitle: '乾季（4–10 月）',
    dryPoints: [
      '以天晴為主，相對濕度較低，風較乾爽',
      '海面平靜，最適合浮潛、潛水及跳島',
      '7–8 月為暑假旺季，房價及人流量最高',
      '6 月、9 月同樣乾爽，但遊客明顯較少',
    ],
    wetTitle: '雨季（11–3 月）',
    wetPoints: [
      '主要為午後或傍晚的短暫驟雨，多數一小時內停止',
      '早晚較涼爽，正午日曬不及乾季猛烈',
      '機票及住宿明顯較便宜，遊客較少',
      '梯田及瀑布水量最充沛，景色最翠綠',
    ],
    seasonsOutroHtml: '另一個常被忽略的重點：<strong>峇里島很少全島同時下雨</strong>。中部山區、東部及北部的雨量遠多於南部平地，庫塔下雨時，努沙杜瓦可能仍然天晴。因此看到「峇里島在下雨」的消息，應先確認是哪一區。',

    wearH2: '峇里島天氣衣著：應該穿什麼、帶什麼？',
    wearPointsHtml: [
      '<strong>日間海邊</strong>：T 恤、短褲加涼鞋即可；必須使用 SPF 50+ 防曬產品，紫外線指數經常超過 10，午間宜盡量找陰涼處',
      '<strong>烏布及山區</strong>：較海邊低 2–4°C，早晚建議帶一件薄外套',
      '<strong>參觀寺廟</strong>：須遮蓋肩膊及膝蓋，多數寺廟入口可租借紗籠（Sarong）',
      '<strong>雨季（11–3 月）</strong>：陣雨短而猛烈，帶一把摺疊傘或輕便雨衣已足夠，無須雨靴',
      '<strong>冷氣及夜間</strong>：餐廳及車內冷氣通常很強，隨身帶一件薄外套會舒適很多',
      '<strong>火山日出行程</strong>：巴杜爾火山（Batur）山頂在日出前只有 10–15°C，須帶外套及長褲',
    ],

    regionsH2: '峇里島各區天氣差異',
    regionPointsHtml: [
      '<strong>庫塔 / 水明漾 / 金巴蘭</strong>：海岸氣候，日照強、紫外線指數高，是全島雨量最少的地區',
      '<strong>烏布及山區</strong>：海拔較高，氣溫較海邊低 2–4°C，早晨偏涼，午後對流雨多於南部',
      '<strong>努沙杜瓦</strong>：位於南端半島，海面風浪較細，適合浮潛及水上活動',
      '<strong>金塔馬尼 / 巴杜爾火山</strong>：海拔 1,500 米以上，日出前可降至 10°C 左右',
      '<strong>北部（羅威那）及東部（艾湄灣）</strong>：位於山脈另一邊，雨勢與南部經常不同步',
    ],

    faqH2: '峇里島天氣常見問題',
    faqs: [
      { q: '峇里島而家天氣如何？', a: '本頁上方的即時天氣區塊會顯示庫塔、烏布及努沙杜瓦三區的現時氣溫、體感溫度、相對濕度、降雨及紫外線指數。資料來自 Open-Meteo，每 10 分鐘更新一次，並提供未來 15 天預報。' },
      { q: '峇里島 10 天、15 天天氣預報準確嗎？', a: '首 3 天最可靠，第 4 至 7 天可作參考，第 8 至 15 天只能看趨勢。熱帶的雨多屬局部午後對流，很難提前準確預測。本頁的 15 天預報會隨時更新，建議出發前 2 至 3 天再看一次，決定哪天安排戶外行程。' },
      { q: '為什麼峇里島天氣預報每天都顯示下雨？', a: '降雨機率是指當日任何時段下雨的可能性，並非整日下雨。雨季時預報經常連續多天顯示 80% 以上，實際上多數只是一場短暫的午後驟雨。毋須因為看到連續的下雨圖示而取消行程，把戶外活動安排在上午即可。' },
      { q: '12 月及 1 月的峇里島天氣如何？', a: '這兩個月都在雨季，平均降雨機率 60–80%，每月約 10 至 15 日有雨，氣溫 24–31°C。以短暫大驟雨為主，建議上午安排戶外、下午預留室內後備方案。' },
      { q: '峇里島幾月去最好？', a: `綜合降雨機率、有雨日數及舒適度，${BEST.join(' 月及 ')} 月的適合旅遊指數達 100%：乾爽少雨，而且遊客比 7、8 月暑假旺季少。5 月（95%）及 4 月、10 月（85%）亦十分適合。${WORST_MONTH} 月指數最低（${WORST_SCORE}%），是雨量最多的月份，亦正值聖誕及新年旺季。` },
      { q: '峇里島乾季與雨季分別是幾月？', a: '乾季約為 4 月至 10 月，以天晴為主、相對濕度較低；雨季約為 11 月至翌年 3 月，主要為午後雷暴。4 月及 10 月屬過渡期，天氣介乎兩者之間。' },
      { q: '峇里島雨季會整日下雨嗎？', a: '通常不會。雨季的典型情況是午後或傍晚的短暫驟雨，多數一小時內停止，早上及夜間經常天晴。全島同時下雨的情況亦很少見——山區、東部及北部比南部平地更易下雨，南部海岸下雨時，烏布或努沙杜瓦未必下雨。' },
      { q: '去峇里島應該帶什麼衣物？', a: '全年都是 T 恤、短褲加涼鞋的天氣。海邊日照強，紫外線指數經常超過 10，必須使用 SPF 50+ 防曬產品。烏布等山區較海邊低 2–4°C，早晚建議帶一件薄外套。參觀寺廟須遮蓋肩膊及膝蓋，多數寺廟入口可租借紗籠（Sarong）。餐廳及車內冷氣通常很強，隨身帶一件薄外套十分實用。' },
      { q: '峇里島全年氣溫變化大嗎？', a: '變化很小。峇里島接近赤道，全年平均氣溫維持在 24–32°C，各月平均氣溫相差不足 2°C。真正的季節變化在於相對濕度與降雨，而非氣溫，因此行李幾乎無須隨季節調整，分別只在於是否多帶一把摺疊傘。' },
      { q: '雨季到峇里島旅遊有什麼好處？', a: '雨季遊客較少，機票及住宿價格明顯較低，正午也不像乾季般炎熱，梯田及瀑布則最翠綠、水量最充沛。只要行程中預留室內後備方案（SPA、咖啡店、商場、博物館），雨季同樣適合出遊。' },
    ],

    camsH2: '峇里島即時攝影機',
    camsIntro: '想即時看看現在的天色？按下縮圖即可載入 YouTube 即時直播。',
    camLabels: ['峇里島南部（庫塔 / 水明漾一帶）', '印尼各地'],
    playAria: (l) => `播放${l}即時直播`,

    readMoreH2: '延伸閱讀：峇里島天氣及雨季攻略',
    bannerAlt: '峇里島 1–12 月適合旅遊指數一覽',
    links: [
      { slug: 'bali-rainy-season-forecast-2026-2027', text: '峇里島 2026–2027 雨季預測｜11 月、12 月會一直下雨嗎？' },
      { slug: 'bali-december-rainy-season', text: '峇里島雨季 12 月–2 月攻略' },
      { slug: 'bali-weather-tips', text: '為咩唔好再問峇里島嘅天氣？落雨又點？' },
      { slug: 'bali-best-time-to-visit', text: '峇里島最佳旅遊時間？旱季、雨季深入了解／優缺點解析' },
      { slug: 'bali-south-rainy-season', text: '峇里島雨季降雨分析 - 南部地區嘅雨季體驗' },
      { slug: 'bali-rainy-season-travel-guide', text: '峇里島雨季月份／降雨機率／降雨天數／平均氣溫／適合旅遊指數…大解析' },
      { slug: 'bali-weather-myths-explained', text: '峇里島嘅天氣點睇？會唔會落雨？旅人常見誤解一次破解' },
      { slug: '2026-bali-indoor-activities', text: '峇里島雨季：遇到落雨點算？60 個室內後備方案攻略' },
    ],
  },

  // ─────────────────────────────────────────────────────────── English
  'en': {
    htmlLang: 'en',
    inLanguage: 'en',
    path: '/en/weather/',
    homePath: '/en/blog/',
    blogPrefix: '/en/blog',
    breadcrumbHome: 'Home',
    breadcrumbSelf: 'Bali Weather',
    placeName: 'Bali',
    title: `Bali Weather Forecast: Live Now, 10 & 15-Day Outlook + ${SEO_YEAR} Rainy Season by Month - Go Bali Go`,
    description: `Live Bali weather and 15-day forecast for Kuta, Ubud and Nusa Dua, plus a month-by-month table of rain probability, rainy days, average temperature and travel-suitability index. ${EN_BEST} score highest; ${EN_WORST} needs the most backup plans. Includes dry vs wet season, best time to visit and what to wear.`,
    h1: 'Bali Weather Forecast: Live Now and Next 15 Days',
    subtitle: 'Live temperature · humidity · rain · UV index · 15-day forecast. Data from Open-Meteo, updated every 10 minutes.',
    ledeHtml: `<strong>Short answer:</strong> Bali sits at <strong>24–32°C</strong> all year — the seasons differ in rain, not temperature. The <strong>dry season (April–October)</strong> is sunny with little rain; the <strong>wet season (November–March)</strong> brings short afternoon downpours that rarely last all day. Weighing rain probability against comfort, <strong>${EN_BEST} score highest</strong> (100%), while <strong>${EN_WORST} scores lowest</strong> (${WORST_SCORE}% — wettest, and peak holiday season). The month-by-month table and live conditions are below.`,

    outlookH2: 'Bali 30-Day Weather Outlook: This Month and Next',
    outlookIntro: 'No forecast can tell you what one particular day will be like 30 days out. Beyond 15 days, long-term monthly averages are a better guide than any day-by-day forecast:',

    monthNames: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    monthlyH2: 'Bali Weather by Month: Rain Probability, Rainy Days, Temperature and Travel Index',
    monthlyIntro: '"When is the best time to visit Bali?" is hard to answer with just "dry season" — July and August are dry but packed with summer crowds, while June and September are just as dry and far quieter. The table below puts rain probability, actual rainy days, average temperature and our travel-suitability index side by side so you can pick a month directly.',
    tableHint: '← Scroll the table sideways to see every column →',
    tableCaption: 'Bali climate and travel-suitability index by month. Rainy days are an island-wide average; the highlands, east and north are consistently wetter than the southern lowlands. The travel index is a Go Bali Go assessment combining rainfall, comfort and crowd levels.',
    th: { month: 'Month', season: 'Season', rainChance: 'Rain probability', rainDays: 'Rainy days', temp: 'Avg. temperature', score: 'Travel index', advice: 'Notes' },
    daysUnit: ' days',

    seasonsH2: 'Dry Season vs Wet Season in Bali',
    seasonsIntroHtml: 'Bali sits 8 degrees south of the equator, so there are no four seasons — only dry and wet. Temperatures are near identical between them (under 2°C difference in monthly means); what actually changes is <strong>humidity, how often it rains, and how many people are there</strong>.',
    dryTitle: 'Dry season (April–October)',
    dryPoints: [
      'Mostly sunny, lower humidity, drier breeze',
      'Calm seas — best for snorkelling, diving and island hopping',
      'July–August is the summer peak: highest prices and crowds',
      'June and September are just as dry but much quieter',
    ],
    wetTitle: 'Wet season (November–March)',
    wetPoints: [
      'Short, heavy afternoon or evening downpours, usually over within an hour',
      'Cooler mornings and evenings; midday is less punishing than in the dry season',
      'Noticeably cheaper flights and hotels, fewer tourists',
      'Rice terraces and waterfalls at their greenest and fullest',
    ],
    seasonsOutroHtml: 'One thing people routinely miss: <strong>it rarely rains across the whole island at once</strong>. The central highlands, east and north get far more rain than the southern lowlands — it can be pouring in Kuta while Nusa Dua stays sunny. So when you read "it is raining in Bali", check which part.',

    wearH2: 'What to Wear and Pack for Bali’s Weather',
    wearPointsHtml: [
      '<strong>Beaches during the day</strong>: T-shirt, shorts and sandals; SPF 50+ is essential — the UV index regularly passes 10, so find shade around midday',
      '<strong>Ubud and the highlands</strong>: 2–4°C cooler than the coast; bring a light layer for mornings and evenings',
      '<strong>Temple visits</strong>: shoulders and knees must be covered; most temples rent sarongs at the entrance',
      '<strong>Wet season (November–March)</strong>: downpours are short and heavy — a compact umbrella or rain jacket is enough, you do not need rain boots',
      '<strong>Air conditioning and evenings</strong>: restaurants and cars run the AC hard; a light jacket makes a real difference',
      '<strong>Volcano sunrise treks</strong>: the summit of Mount Batur is only 10–15°C before dawn — bring a jacket and long trousers',
    ],

    regionsH2: 'How Weather Varies Across Bali',
    regionPointsHtml: [
      '<strong>Kuta / Seminyak / Jimbaran</strong>: coastal, strong sun and high UV; the driest part of the island',
      '<strong>Ubud and the highlands</strong>: higher elevation, 2–4°C cooler, cool mornings and more afternoon convective rain than the south',
      '<strong>Nusa Dua</strong>: on the southern peninsula, calmer water, good for snorkelling and water sports',
      '<strong>Kintamani / Mount Batur</strong>: above 1,500 m, can drop to around 10°C before dawn',
      '<strong>North (Lovina) and east (Amed)</strong>: the far side of the mountains — rain there often has nothing to do with the south',
    ],

    faqH2: 'Bali Weather FAQ',
    faqs: [
      { q: 'What is the weather in Bali right now?', a: 'The live panel at the top of this page shows current temperature, feels-like, humidity, rain and UV index for Kuta, Ubud and Nusa Dua. Data comes from Open-Meteo, refreshes every 10 minutes, and includes a 15-day forecast.' },
      { q: 'How accurate is a 10-day or 15-day Bali weather forecast?', a: 'The first 3 days are the most reliable, days 4–7 are a useful guide, and days 8–15 only show the trend. Tropical rain mostly comes from local afternoon storms that are hard to pin down early. The 15-day forecast on this page keeps updating, so check it again 2–3 days before you go and then choose your outdoor days.' },
      { q: 'Why does the Bali forecast show rain every day?', a: 'The rain percentage is the chance of rain at any time that day, not rain all day. In the wet season forecasts often show 80% or more for days in a row, yet most of it falls as one short afternoon shower. There is no need to cancel plans over a row of rain icons — schedule outdoor activities for the morning.' },
      { q: 'What is the weather like in Bali in December and January?', a: 'Both months are in the wet season: an average rain probability of 60–80%, around 10–15 rainy days a month and 24–31°C. Rain tends to come in short, heavy bursts, so plan outdoor activities for the morning and keep an indoor option for the afternoon.' },
      { q: 'What is the best month to visit Bali?', a: `Weighing rain probability, rainy days and overall comfort, ${EN_BEST} score 100% on our travel index: dry, comfortable, and quieter than the July–August summer peak. May (95%), plus April and October (85%), are also strong. ${EN_WORST} scores lowest at ${WORST_SCORE}% — the wettest month, and it coincides with Christmas and New Year crowds.` },
      { q: 'When exactly are the wet and dry seasons in Bali?', a: 'The dry season runs roughly April to October, mostly sunny with lower humidity. The wet season runs roughly November to March, dominated by afternoon thunderstorms. April and October are shoulder months that sit between the two.' },
      { q: 'Does it rain all day during Bali’s wet season?', a: 'Usually not. The typical pattern is a short, heavy downpour in the afternoon or evening that clears within an hour, with sunny mornings and nights. It also rarely rains island-wide at once — the highlands, east and north are wetter than the southern lowlands, so rain on the south coast does not mean rain in Ubud or Nusa Dua.' },
      { q: 'What should I pack for Bali?', a: 'It is T-shirt, shorts and sandals weather all year. Sun on the coast is strong and the UV index regularly passes 10, so SPF 50+ is essential. Ubud and the highlands run 2–4°C cooler, so bring a light layer for mornings and evenings. Temples require covered shoulders and knees, and most rent sarongs at the entrance. Restaurants and cars run the air conditioning hard, so a light jacket is worth carrying.' },
      { q: 'How much does the temperature vary through the year in Bali?', a: 'Very little. Bali is close to the equator and the annual average stays between 24 and 32°C, with less than 2°C difference between monthly means. The real seasonal change is humidity and rainfall, not temperature — which is why your packing list barely changes by season; only whether you add a folding umbrella.' },
      { q: 'Is there any upside to visiting Bali in the wet season?', a: 'Yes. There are fewer tourists, flights and hotels are noticeably cheaper, midday is less brutally hot than in the dry season, and the rice terraces and waterfalls are at their greenest and fullest. As long as your itinerary keeps indoor backups (spas, cafés, malls, museums), the wet season works well.' },
    ],

    camsH2: 'Bali Live Cams',
    camsIntro: 'Want to see the sky right now? Click a thumbnail to load the YouTube live stream.',
    camLabels: ['South Bali (Kuta / Seminyak area)', 'Across Indonesia'],
    playAria: (l) => `Play the ${l} live stream`,

    readMoreH2: 'Further Reading: Bali Weather and Wet Season Guides',
    bannerAlt: 'Bali travel-suitability index by month, January to December',
    links: [
      { slug: 'bali-rainy-season-forecast-2026-2027', text: 'Bali 2026–2027 Rainy Season Forecast: Will It Rain Nonstop in November and December?' },
      { slug: 'bali-december-rainy-season', text: 'Bali Rainy Season Guide: December to February' },
      { slug: 'bali-weather-tips', text: "Why Stop Worrying About Bali's Weather? Rain or Shine, Bali is Worth It" },
      { slug: 'bali-best-time-to-visit', text: 'Best Time to Visit Bali? Dry Season vs Wet Season Explained' },
      { slug: 'bali-south-rainy-season', text: 'Bali Wet Season Rainfall Analysis — South Bali Experience' },
      { slug: 'bali-rainy-season-travel-guide', text: 'Bali Wet Season: Rainfall Probability, Rainy Days & Travel Index by Month' },
      { slug: 'bali-weather-myths-explained', text: "How to Read Bali's Weather Forecast? Debunking Common Traveller Misconceptions" },
      { slug: '2026-bali-indoor-activities', text: 'Bali Rainy Season: 60 Backup Plans for Rainy Days in Bali' },
    ],
  },

  // ─────────────────────────────────────────────────────────── Bahasa Indonesia
  'id': {
    htmlLang: 'id',
    inLanguage: 'id',
    path: '/id/weather/',
    homePath: '/id/blog/',
    blogPrefix: '/id/blog',
    breadcrumbHome: 'Beranda',
    breadcrumbSelf: 'Cuaca Bali',
    placeName: 'Bali',
    title: `Prakiraan Cuaca Bali Hari Ini & 15 Hari ke Depan, Plus Musim Hujan ${SEO_YEAR} per Bulan - Go Bali Go`,
    description: `Cuaca Bali terkini dan prakiraan 15 hari untuk Kuta, Ubud, dan Nusa Dua, lengkap dengan tabel bulanan: peluang hujan, hari hujan, suhu rata-rata, dan indeks kelayakan wisata. ${ID_BEST} paling ideal; ${ID_WORST} paling butuh rencana cadangan. Termasuk beda musim kemarau dan hujan serta panduan pakaian.`,
    h1: 'Prakiraan Cuaca Bali: Hari Ini dan 15 Hari ke Depan',
    subtitle: 'Suhu terkini · kelembaban · hujan · indeks UV · prakiraan 15 hari. Data dari Open-Meteo, diperbarui setiap 10 menit.',
    ledeHtml: `<strong>Ringkasnya:</strong> suhu Bali sepanjang tahun ada di <strong>24–32°C</strong> — yang berbeda antar musim adalah hujannya, bukan suhunya. <strong>Musim kemarau (April–Oktober)</strong> cerah dan minim hujan; <strong>musim hujan (November–Maret)</strong> didominasi hujan deras singkat di sore hari yang jarang berlangsung seharian. Dari peluang hujan dan kenyamanan, <strong>${ID_BEST} paling ideal</strong> (indeks 100%), sedangkan <strong>${ID_WORST} paling rendah</strong> (${WORST_SCORE}% — paling basah dan bertepatan dengan puncak liburan). Tabel bulanan dan kondisi terkini ada di bawah.`,

    outlookH2: 'Cuaca Bali 30 Hari ke Depan: Bulan Ini dan Bulan Depan',
    outlookIntro: 'Tidak ada prakiraan yang bisa memastikan cuaca pada satu hari tertentu 30 hari ke depan. Lewat dari 15 hari, rata-rata bulanan lebih bisa diandalkan daripada prakiraan harian:',

    monthNames: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
    monthlyH2: 'Cuaca Bali per Bulan: Peluang Hujan, Hari Hujan, Suhu, dan Indeks Wisata',
    monthlyIntro: 'Pertanyaan "kapan waktu terbaik ke Bali?" tidak cukup dijawab dengan "musim kemarau" — Juli dan Agustus memang kering tapi padat wisatawan liburan, sementara Juni dan September sama keringnya dan jauh lebih sepi. Tabel di bawah menyatukan peluang hujan, jumlah hari hujan, suhu rata-rata, dan indeks kelayakan wisata supaya kamu bisa langsung memilih bulan.',
    tableHint: '← Geser tabel ke samping untuk melihat semua kolom →',
    tableCaption: 'Iklim Bali dan indeks kelayakan wisata per bulan. Hari hujan adalah rata-rata seluruh pulau; daerah pegunungan, timur, dan utara umumnya lebih basah daripada dataran selatan. Indeks kelayakan wisata disusun Go Bali Go dengan mempertimbangkan curah hujan, kenyamanan, dan kepadatan wisatawan.',
    th: { month: 'Bulan', season: 'Musim', rainChance: 'Peluang hujan', rainDays: 'Hari hujan', temp: 'Suhu rata-rata', score: 'Indeks wisata', advice: 'Catatan' },
    daysUnit: ' hari',

    seasonsH2: 'Beda Musim Kemarau dan Musim Hujan di Bali',
    seasonsIntroHtml: 'Bali berada di 8 derajat lintang selatan, jadi tidak ada empat musim — hanya kemarau dan hujan. Suhunya nyaris sama (selisih rata-rata bulanan di bawah 2°C); yang benar-benar berubah adalah <strong>kelembaban, frekuensi hujan, dan jumlah wisatawan</strong>.',
    dryTitle: 'Musim kemarau (April–Oktober)',
    dryPoints: [
      'Umumnya cerah, kelembaban lebih rendah, angin lebih kering',
      'Laut lebih tenang — paling pas untuk snorkeling, diving, dan island hopping',
      'Juli–Agustus puncak liburan: harga dan keramaian tertinggi',
      'Juni dan September sama keringnya tapi jauh lebih sepi',
    ],
    wetTitle: 'Musim hujan (November–Maret)',
    wetPoints: [
      'Hujan deras singkat sore atau petang, biasanya reda dalam sejam',
      'Pagi dan malam lebih sejuk; siang tidak sepanas musim kemarau',
      'Tiket pesawat dan penginapan jauh lebih murah, wisatawan lebih sedikit',
      'Sawah terasering dan air terjun paling hijau dan paling deras',
    ],
    seasonsOutroHtml: 'Satu hal yang sering terlewat: <strong>jarang sekali seluruh Bali hujan bersamaan</strong>. Pegunungan tengah, timur, dan utara jauh lebih basah daripada dataran selatan — Kuta bisa hujan deras sementara Nusa Dua tetap cerah. Jadi kalau membaca "Bali sedang hujan", pastikan dulu daerah mana yang dimaksud.',

    wearH2: 'Pakaian untuk Cuaca Bali: Pakai Apa dan Bawa Apa?',
    wearPointsHtml: [
      '<strong>Pantai di siang hari</strong>: kaus, celana pendek, sandal; SPF 50+ wajib — indeks UV sering menembus 10, cari tempat teduh saat tengah hari',
      '<strong>Ubud dan pegunungan</strong>: 2–4°C lebih sejuk dari pesisir; bawa lapisan tipis untuk pagi dan malam',
      '<strong>Kunjungan ke pura</strong>: bahu dan lutut wajib tertutup; sebagian besar pura menyewakan sarung di pintu masuk',
      '<strong>Musim hujan (November–Maret)</strong>: hujannya deras tapi singkat — payung lipat atau jas hujan sudah cukup, tidak perlu sepatu boot',
      '<strong>AC dan malam hari</strong>: AC restoran dan mobil biasanya sangat dingin; jaket tipis sangat membantu',
      '<strong>Trekking sunrise gunung</strong>: puncak Gunung Batur hanya 10–15°C sebelum fajar — bawa jaket dan celana panjang',
    ],

    regionsH2: 'Perbedaan Cuaca Antar Wilayah di Bali',
    regionPointsHtml: [
      '<strong>Kuta / Seminyak / Jimbaran</strong>: iklim pesisir, matahari terik dan UV tinggi; wilayah paling kering di Bali',
      '<strong>Ubud dan pegunungan</strong>: lebih tinggi, 2–4°C lebih sejuk, pagi dingin, hujan konvektif sore lebih sering daripada di selatan',
      '<strong>Nusa Dua</strong>: di semenanjung selatan, ombak lebih tenang, cocok untuk snorkeling dan olahraga air',
      '<strong>Kintamani / Gunung Batur</strong>: di atas 1.500 m, bisa turun sampai sekitar 10°C menjelang fajar',
      '<strong>Utara (Lovina) dan timur (Amed)</strong>: di balik pegunungan — hujannya sering sama sekali tidak sejalan dengan selatan',
    ],

    faqH2: 'Pertanyaan Umum soal Cuaca Bali',
    faqs: [
      { q: 'Bagaimana cuaca Bali sekarang?', a: 'Panel cuaca terkini di bagian atas halaman ini menampilkan suhu, suhu terasa, kelembaban, hujan, dan indeks UV untuk Kuta, Ubud, dan Nusa Dua. Datanya dari Open-Meteo, diperbarui setiap 10 menit, lengkap dengan prakiraan 15 hari.' },
      { q: 'Seberapa akurat prakiraan cuaca Bali 10 atau 15 hari?', a: 'Tiga hari pertama paling bisa diandalkan, hari ke-4 sampai ke-7 cukup untuk acuan, dan hari ke-8 sampai ke-15 hanya menunjukkan tren. Hujan tropis umumnya berasal dari awan lokal di sore hari yang sulit diprediksi jauh hari. Prakiraan 15 hari di halaman ini terus diperbarui, jadi cek lagi 2–3 hari sebelum berangkat.' },
      { q: 'Kenapa prakiraan cuaca Bali menunjukkan hujan setiap hari?', a: 'Persentase hujan adalah peluang hujan kapan saja di hari itu, bukan hujan seharian. Saat musim hujan, prakiraan sering menunjukkan 80% lebih selama beberapa hari berturut-turut, padahal umumnya hanya hujan singkat di sore hari. Tidak perlu membatalkan rencana, cukup jadwalkan aktivitas outdoor di pagi hari.' },
      { q: 'Bagaimana cuaca Bali di bulan Desember dan Januari?', a: 'Keduanya masuk musim hujan: peluang hujan rata-rata 60–80%, sekitar 10–15 hari hujan per bulan, dan suhu 24–31°C. Hujannya umumnya deras tetapi singkat, jadi jadwalkan aktivitas outdoor di pagi hari dan siapkan pilihan indoor untuk sore.' },
      { q: 'Bulan terbaik untuk ke Bali?', a: `Dengan mempertimbangkan peluang hujan, jumlah hari hujan, dan kenyamanan, ${ID_BEST} meraih indeks 100%: kering, nyaman, dan lebih sepi dibanding puncak liburan Juli–Agustus. Mei (95%) serta April dan Oktober (85%) juga bagus. ${ID_WORST} paling rendah di ${WORST_SCORE}% — paling basah sekaligus bertepatan dengan liburan Natal dan Tahun Baru.` },
      { q: 'Kapan tepatnya musim hujan dan kemarau di Bali?', a: 'Musim kemarau kira-kira April sampai Oktober, umumnya cerah dengan kelembaban lebih rendah. Musim hujan kira-kira November sampai Maret, didominasi hujan petir sore hari. April dan Oktober adalah bulan peralihan di antara keduanya.' },
      { q: 'Apakah musim hujan di Bali hujan seharian?', a: 'Umumnya tidak. Polanya adalah hujan deras singkat pada sore atau petang yang reda dalam sejam, dengan pagi dan malam yang sering cerah. Selain itu jarang sekali hujan merata di seluruh pulau — pegunungan, timur, dan utara lebih basah daripada dataran selatan, jadi hujan di pesisir selatan tidak berarti Ubud atau Nusa Dua ikut hujan.' },
      { q: 'Apa yang perlu dibawa ke Bali?', a: 'Sepanjang tahun cukup kaus, celana pendek, dan sandal. Matahari di pesisir terik dan indeks UV sering menembus 10, jadi SPF 50+ wajib. Ubud dan pegunungan 2–4°C lebih sejuk, bawa lapisan tipis untuk pagi dan malam. Pura mewajibkan bahu dan lutut tertutup, dan sebagian besar menyewakan sarung di pintu masuk. AC restoran dan mobil biasanya sangat dingin, jadi jaket tipis layak dibawa.' },
      { q: 'Seberapa besar perubahan suhu Bali sepanjang tahun?', a: 'Sangat kecil. Bali dekat khatulistiwa dan rata-rata tahunannya tetap di 24–32°C, dengan selisih rata-rata bulanan di bawah 2°C. Perubahan musim yang sebenarnya ada pada kelembaban dan curah hujan, bukan suhu — itulah kenapa daftar bawaan nyaris tidak berubah antar musim, yang berubah hanya perlu tidaknya payung lipat.' },
      { q: 'Adakah keuntungan ke Bali saat musim hujan?', a: 'Ada. Wisatawan lebih sedikit, tiket dan penginapan jauh lebih murah, siang hari tidak seterik musim kemarau, dan sawah terasering serta air terjun sedang paling hijau dan paling deras. Selama itinerary menyediakan rencana cadangan indoor (spa, kafe, mal, museum), musim hujan tetap menyenangkan.' },
    ],

    camsH2: 'Bali Live Cam',
    camsIntro: 'Ingin langsung melihat kondisi langit sekarang? Klik gambarnya untuk memuat siaran langsung YouTube.',
    camLabels: ['Bali Selatan (area Kuta / Seminyak)', 'Seluruh Indonesia'],
    playAria: (l) => `Putar siaran langsung ${l}`,

    readMoreH2: 'Bacaan Lanjutan: Cuaca dan Musim Hujan Bali',
    bannerAlt: 'Indeks kelayakan wisata Bali per bulan, Januari sampai Desember',
    links: [
      { slug: 'bali-rainy-season-forecast-2026-2027', text: 'Prediksi Musim Hujan Bali 2026–2027' },
      { slug: 'bali-december-rainy-season', text: 'Panduan Musim Hujan Bali (Desember–Februari)' },
      { slug: 'bali-weather-tips', text: 'Kenapa Tidak Perlu Khawatir Soal Cuaca Bali? Hujan atau Cerah, Bali Tetap Seru' },
      { slug: 'bali-best-time-to-visit', text: 'Kapan Waktu Terbaik ke Bali? Musim Kemarau vs Musim Hujan' },
      { slug: 'bali-south-rainy-season', text: 'Analisis Curah Hujan Musim Hujan Bali — Pengalaman Bali Selatan' },
      { slug: 'bali-rainy-season-travel-guide', text: 'Musim Hujan Bali: Curah Hujan Bulanan, Peluang Hujan & Indeks Wisata' },
      { slug: 'bali-weather-myths-explained', text: 'Gimana Cara Lihat Cuaca di Bali? Bongkar Mitos yang Sering Bikin Bingung' },
      { slug: '2026-bali-indoor-activities', text: 'Musim Hujan Bali: 60 Aktivitas Indoor untuk Hari Hujan' },
    ],
  },
};

export function getWeatherCopy(lang: WeatherLang): WeatherCopy {
  return COPY[lang] ?? COPY['zh-tw'];
}

export default COPY;

/**
 * 五個語言版 /weather/ 共用的 hreflang 叢集。
 * 之前各 page 檔各寫一份，結果 4 個版本漏掉 id、與 sitemap 宣告的 6 種語言
 * 不一致，互指破損；集中在這裡就不會再漂移。
 */
export const WEATHER_HREFLANGS = [
  { hreflang: 'zh-TW',     href: 'https://gobaligo.id/weather/' },
  { hreflang: 'zh-CN',     href: 'https://gobaligo.id/zh-cn/weather/' },
  { hreflang: 'zh-HK',     href: 'https://gobaligo.id/zh-hk/weather/' },
  { hreflang: 'en',        href: 'https://gobaligo.id/en/weather/' },
  { hreflang: 'id',        href: 'https://gobaligo.id/id/weather/' },
  { hreflang: 'x-default', href: 'https://gobaligo.id/weather/' },
];
