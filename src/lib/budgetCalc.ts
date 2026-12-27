/**
 * 旅費預算計算器：項目資料＋計算（沒有畫面，方便單獨測試）
 * 畫面在 src/components/BudgetCalculator.astro，文案在 src/i18n/budgetCalc.ts
 * 測試：node scripts/check-budget-calc.ts
 * 金額一律是「每人美元」的 [最低, 最高]。
 */
export type Range = [number, number];
export type Transport = 'van5' | 'van10' | 'scooter' | 'grab' | 'unsure';
export type Meal = 'luxury' | 'balanced' | 'local';
export type Kind = 'transport' | 'tickets' | 'activities' | 'food' | 'tips';

export interface Item {
  id: string;
  /** 繁中（台、港）／簡中／英文／印尼文 */
  name: [string, string, string, string];
  /** 名稱以外的補充（多半是當地寫法），與名稱重複時畫面不顯示 */
  note?: string;
  /** 站內文章 slug（五個語言共用）或完整網址 */
  link?: string;
  /** 現場票價（印尼盾），依當天匯率換算 */
  idr?: Range;
  /** 每人美元；整團計價的項目依人數計算 */
  usd?: Range | ((people: number) => number);
}

/** 抓不到即時匯率時使用 */
export const DEFAULT_RATE = 17000;
export const LIMITS = { days: [2, 30], people: [1, 20], times: [0, 20] } as const;

const klook = (adid: number, path: string) =>
  `https://affiliate.klook.com/redirect?aid=116349&aff_adid=${adid}&k_site=${encodeURIComponent(`https://www.klook.com/zh-TW/activity/${path}/`)}`;

export const ATTRACTIONS: Item[] = [
  { id: 'palace', name: ['烏布皇宮', '乌布皇宫', 'Ubud Palace', 'Puri Ubud'], note: 'Ubud Palace', idr: [0, 0], link: 'ubud-royal-palace-tour-guide' },
  { id: 'market', name: ['烏布藝術市場', '乌布艺术市场', 'Ubud Art Market', 'Pasar Seni Ubud'], note: 'Ubud Art Market', idr: [0, 0], link: 'ubud-art-markets-guide' },
  { id: 'water-palace', name: ['烏布水皇宮', '乌布水皇宫', 'Ubud Water Palace', 'Puri Air Ubud'], note: 'Ubud Water Palace', idr: [60000, 60000] },
  { id: 'penida-boat', name: ['佩尼達/藍夢島來回船票', '佩尼达/蓝梦岛来回船票', 'Nusa Penida/Lembongan boat', 'Kapal cepat Nusa Penida/Lembongan'], note: 'Fast boat', usd: [12, 20], link: 'https://www.klook.com/zh-TW/destination/p50308327-nusa-penida/' },
  { id: 'tanah-lot', name: ['海神廟', '海神庙', 'Tanah Lot Temple', 'Pura Tanah Lot'], note: 'Tanah Lot', idr: [75000, 75000], link: 'bali-tanah-lot-guide' },
  { id: 'uluwatu', name: ['烏魯瓦圖廟', '乌鲁瓦图庙', 'Uluwatu Temple', 'Pura Uluwatu'], note: 'Uluwatu', idr: [50000, 50000], link: 'uluwatu-temple-travel-guide' },
  { id: 'tirta-empul', name: ['聖泉寺', '圣泉寺', 'Tirta Empul Temple', 'Tirta Empul'], note: 'Tirta Empul', idr: [75000, 75000], link: 'tirta-empul-temple-guide' },
  { id: 'ulun-danu', name: ['水神廟', '水神庙', 'Ulun Danu Beratan', 'Pura Ulun Danu Beratan'], note: 'Ulun Danu Beratan', idr: [75000, 75000] },
  { id: 'penglipuran', name: ['彭麗普蘭村', '彭利普兰村', 'Penglipuran Village', 'Desa Penglipuran'], note: 'Penglipuran', idr: [50000, 50000], link: 'penglipuran-village-bali-experience' },
  { id: 'gwk', name: ['神鷹文化公園', '神鹰文化公园', 'GWK Cultural Park', 'GWK Cultural Park'], note: 'GWK', idr: [150000, 150000], link: 'gwk-cultural-park-bali' },
  { id: 'monkey', name: ['聖猴森林', '圣猴森林', 'Sacred Monkey Forest', 'Sacred Monkey Forest'], note: 'Monkey Forest', idr: [100000, 120000], link: 'bali-monkey-safety-tips' },
  { id: 'terrace', name: ['烏布梯田', '乌布梯田', 'Ubud Rice Terraces', 'Sawah Terasering Ubud'], note: 'Alas Harum', idr: [63000, 63000], link: 'bali-rice-terraces-comparison' },
  { id: 'swing', name: ['烏布叢林鞦韆', '乌布丛林秋千', 'Ubud Jungle Swing', 'Jungle Swing Ubud'], idr: [200000, 500000], link: 'ubud-jungle-swings-photo-guide' },
  { id: 'dedari', name: ['仙女園', '仙女园', 'Taman Dedari', 'Taman Dedari'], note: 'Taman Dedari', idr: [50000, 50000], link: 'taman-dedari-ubud-food-scenery' },
  { id: 'waterfall', name: ['瀑布探秘', '瀑布探秘', 'Waterfalls', 'Air Terjun'], note: 'Tegenungan', idr: [20000, 50000], link: 'ubud-waterfalls-guide' },
  { id: 'kecak', name: ['烏魯瓦圖火舞', '乌鲁瓦图火舞', 'Uluwatu Kecak Fire Dance', 'Tari Kecak Api Uluwatu'], note: 'Kecak', idr: [150000, 150000], link: 'kecak-fire-dance-bali' },
  { id: 'devdan', name: ['天壇秀', '天坛秀', 'Devdan Show', 'Devdan Show'], note: 'Devdan Show', idr: [300000, 1300000], link: 'devdan-show-nusa-dua' },
  { id: 'cliff-road', name: ['藍色斷崖公路', '蓝色断崖公路', 'Blue Cliffside Road', 'Jalan Tebing Biru'], note: 'Tanah Barak', idr: [8000, 8000], link: 'batu-barak-cliff-road' },
  { id: 'beach', name: ['秘境沙灘', '秘境沙滩', 'Hidden Beach', 'Pantai Tersembunyi'], note: 'Uluwatu', idr: [5000, 15000], link: 'bali-hidden-beaches-guide' },
  { id: 'nuanu', name: ['Nuanu Creative City', 'Nuanu Creative City', 'Nuanu Creative City', 'Nuanu Creative City'], idr: [50000, 75000], link: 'nuanu-creative-city-luna-guide' },
];

export const ACTIVITIES: Item[] = [
  { id: 'surf', name: ['衝浪（1 對 1，1 小時）', '冲浪（1 对 1，1 小时）', 'Surfing (1-on-1, 1 hr)', 'Surfing (1-on-1, 1 jam)'], usd: [20, 20], link: '2026-bali-water-activities' },
  { id: 'penida-snorkel', name: ['佩尼達島浮潛', '佩尼达岛浮潜', 'Nusa Penida Snorkeling', 'Snorkeling Nusa Penida'], usd: (n) => 150 / n },
  { id: 'sanur-snorkel', name: ['沙努爾外海浮潛', '沙努尔外海浮潜', 'Sanur Snorkeling', 'Snorkeling Sanur'], usd: [20, 20], link: klook(1068751, '134495-snorkeling-experience-in-sanur-coastal') },
  { id: 'waterbom', name: ['Waterbom 水上樂園', 'Waterbom 水上乐园', 'Waterbom Water Park', 'Waterbom Water Park'], usd: [36, 36], link: 'waterbom-bali-water-park-guide' },
  { id: 'kintamani', name: ['金塔瑪尼火山日出', '金塔玛尼火山日出', 'Kintamani Volcano Sunrise', 'Sunrise Gunung Kintamani'], usd: (n) => (n === 1 ? 100 : 50), link: 'batur-volcano-jeep-sunrise-tour' },
  { id: 'atv', name: ['玩 ATV', '玩 ATV', 'ATV Ride', 'Naik ATV'], usd: [70, 70] },
  { id: 'rafting', name: ['泛舟', '泛舟', 'White-water Rafting', 'Arung Jeram'], usd: (n) => 100 / n },
  { id: 'safari', name: ['Bali Safari Park', 'Bali Safari Park', 'Bali Safari Park', 'Bali Safari Park'], usd: [36, 36] },
  { id: 'cooking', name: ['烏布烹飪課程', '乌布烹饪课程', 'Ubud Cooking Class', 'Kelas Memasak Ubud'], usd: [20, 20] },
  { id: 'jimbaran', name: ['金巴蘭晚餐', '金巴兰晚餐', 'Jimbaran Seafood Dinner', 'Makan Malam Seafood Jimbaran'], usd: [15, 60], link: 'jimbaran-seafood-restaurants-list' },
  { id: 'tubing', name: ['洞穴漂流河', '洞穴漂流', 'Cave Tubing', 'Cave Tubing'], usd: (n) => (n === 1 ? 50 : n === 2 ? 32 : n <= 4 ? 25 : 21) },
  { id: 'kart', name: ['叢林馬利歐賽車', '丛林马里奥赛车', 'Jungle Kart', 'Jungle Kart'], note: 'Jungle Kart', usd: [23, 23], link: 'ubud-jungle-cart-adventure' },
  { id: 'singing-bowl', name: ['頌缽音療', '颂钵音疗', 'Singing Bowl Sound Bath', 'Singing Bowl Sound Bath'], note: 'Singing Bowl', usd: [90, 90], link: 'ubud-sound-healing' },
  { id: 'benoa', name: ['南灣水上活動', '南湾水上活动', 'Tanjung Benoa Water Sports', 'Olahraga Air Tanjung Benoa'], usd: [12, 90], link: 'tanjung-benoa-water-activities' },
  { id: 'vw', name: ['VW 敞篷車遊覽', 'VW 敞篷车游览', 'VW Safari Tour', 'VW Safari Tour'], usd: [120, 120], link: klook(849197, '74691-vw-safari-tour-uluwatu-bali') },
  { id: 'paragliding', name: ['滑翔翼', '滑翔伞', 'Paragliding', 'Paralayang'], usd: [100, 100], link: 'uluwatu-paragliding-ocean-view' },
  { id: 'turtle', name: ['海龜島＋玻璃船', '海龟岛＋玻璃船', 'Turtle Island + Glass Boat', 'Pulau Penyu + Perahu Kaca'], usd: [60, 60], link: klook(1248772, '59606-turtle-island-glass-bottom-boat-mangrove-cruise-bali') },
  { id: 'fishing', name: ['出海釣魚', '出海钓鱼', 'Deep Sea Fishing', 'Memancing di Laut'], usd: [250, 250], link: klook(804752, '57653-bali-fishing-trip') },
];

export const SPA: Range = [30, 100];
export const CLUB: Range = [20, 40];
export const MEALS: Record<Meal, Range> = { luxury: [100, 200], balanced: [30, 60], local: [10, 20] };
export const TIPS_PER_DAY = 20;
/** 每台車的日租美元與可載人數；不確定時以 5 人座估算 */
export const VEHICLES: Record<Transport, { price: number; seats: number; byDay?: true }> = {
  van5: { price: 40, seats: 5, byDay: true },
  van10: { price: 90, seats: 10, byDay: true },
  scooter: { price: 6, seats: 2 },
  grab: { price: 15, seats: 5 },
  unsure: { price: 40, seats: 5, byDay: true },
};

export function itemCost(item: Item, people: number, rate: number): Range {
  if (item.idr) return [item.idr[0] / rate, item.idr[1] / rate];
  if (typeof item.usd === 'function') { const v = item.usd(people); return [v, v]; }
  return item.usd!;
}

export interface Input {
  days: number; people: number; transport: Transport; vanDays: number; meal: Meal;
  /** 已勾選的景點、活動 id */
  picked: Set<string>;
  spa: number; club: number; rate: number;
}

const sum = (xs: Range[]): Range => xs.reduce<Range>((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]);
const times = (r: Range, n: number): Range => [r[0] * n, r[1] * n];

export function estimate(i: Input) {
  const v = VEHICLES[i.transport];
  const vehicles = Math.ceil(i.people / v.seats);
  const rideDays = v.byDay ? Math.min(i.vanDays, i.days) : i.days;
  const ride = (v.price * rideDays * vehicles) / i.people;
  const cost = (list: Item[]) => list.filter((x) => i.picked.has(x.id)).map((x) => itemCost(x, i.people, i.rate));
  const parts: Record<Kind, Range> = {
    transport: [ride, ride],
    tickets: sum(cost(ATTRACTIONS)),
    activities: sum([...cost(ACTIVITIES), times(SPA, i.spa), times(CLUB, i.club)]),
    // 沿用舊版規則：餐飲以天數減 1 計算
    food: times(MEALS[i.meal], i.days - 1),
    tips: times([TIPS_PER_DAY, TIPS_PER_DAY], i.days),
  };
  return { parts, total: sum(Object.values(parts)), vehicles, rideDays };
}
