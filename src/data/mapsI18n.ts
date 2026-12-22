/**
 * /map/ 攻略地圖的多語系文字
 *
 * - zh-tw：原文（maps.ts 本身）
 * - zh-cn：build 時用 opencc tw→cn 轉換＋「峇里→巴厘」（跟 scripts/localize-zh-cn.mjs 同一套規則）
 * - zh-hk：build 時用 opencc tw→hk 轉換
 * - en / id：下面 MAP_TEXT 人工翻譯
 *
 * 新增地圖時：maps.ts 加完資料後，記得在 MAP_TEXT 補 en / id，否則該語系會退回英文 nameEn。
 * KML 裡的地點名稱與圖層名稱來自 Google My Maps，不在這裡翻譯。
 */
// @ts-ignore opencc-js 沒有型別宣告
import * as OpenCC from 'opencc-js';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { MapArea } from './maps';

export type MapLang = 'zh-tw' | 'zh-hk' | 'zh-cn' | 'en' | 'id';
export const MAP_LANGS: MapLang[] = ['zh-tw', 'zh-hk', 'zh-cn', 'en', 'id'];

const twToCn = OpenCC.Converter({ from: 'tw', to: 'cn' });
const twToHk = OpenCC.Converter({ from: 'tw', to: 'hk' });
export const toCn = (s: string) => twToCn(s).replace(/峇里/g, '巴厘');
export const toHk = (s: string) => twToHk(s);

/** 語系路徑前綴：zh-tw 為空字串，其他為 /en 之類 */
export const mapPrefix = (lang: MapLang) => (lang === 'zh-tw' ? '' : `/${lang}`);

export const MAP_HTML_LANG: Record<MapLang, string> = {
  'zh-tw': 'zh-TW', 'zh-hk': 'zh-HK', 'zh-cn': 'zh-CN', en: 'en', id: 'id',
};

/** 給 BaseHead 的 hreflang 互連。subPath 例：'map/'、'map/kuta/' */
export function mapHreflangs(subPath: string) {
  const site = 'https://gobaligo.id';
  return [
    { hreflang: 'x-default', href: `${site}/${subPath}` },
    ...MAP_LANGS.map(l => ({ hreflang: MAP_HTML_LANG[l], href: `${site}${mapPrefix(l)}/${subPath}` })),
  ];
}

/** 翻譯版部落格文章是否存在（不存在就連回繁中原文，避免 404） */
export function localizedBlogUrl(lang: MapLang, blogPath: string): string {
  // blogPath 例：'/blog/kuta-guide/' 或 'https://gobaligo.id/blog/kuta-guide/'
  const m = blogPath.match(/^(https:\/\/gobaligo\.id)?\/blog\/([^/]+)\/?$/);
  if (!m || lang === 'zh-tw') return blogPath;
  const slug = m[2];
  const dir = join(process.cwd(), 'src/content', lang);
  if (!existsSync(join(dir, `${slug}.md`)) && !existsSync(join(dir, `${slug}.mdx`))) return blogPath;
  return `${m[1] ?? ''}/${lang}/blog/${slug}/`;
}

// ── 地圖資料翻譯（en / id）──────────────────────────────────────────────
interface MapText { name: string; description: string; seoDescription: string; seoTitle?: string; }

const MAP_TEXT: Record<string, { en: MapText; id: MapText }> = {
  kuta: {
    en: { name: 'Kuta', description: "Bali's liveliest tourist hub for shopping, nightlife and surfing", seoDescription: "Bali's busiest tourist area: Discovery Mall shopping, nightlife bars and beach surfing all in one. The classic first stop for independent travelers." },
    id: { name: 'Kuta', description: 'Kawasan wisata paling ramai di Bali untuk belanja, hiburan malam, dan selancar', seoDescription: 'Kawasan wisata tersibuk di Bali: belanja di Discovery Mall, bar malam, dan selancar di pantai. Titik awal favorit untuk wisatawan mandiri.' },
  },
  seminyak: {
    en: { name: 'Seminyak', description: 'Home to chic bars, stylish restaurants and luxury villas', seoDescription: 'Chic bars, Ku De Ta sunsets and the Eat Street dining strip, plus luxury villas and trendy restaurants for a stylish Bali trip.' },
    id: { name: 'Seminyak', description: 'Pusat bar butik, restoran trendi, dan vila mewah', seoDescription: 'Bar butik, sunset di Ku De Ta, dan deretan kuliner Eat Street, ditambah vila mewah dan restoran kekinian untuk liburan bergaya di Bali.' },
  },
  canggu: {
    en: { name: 'Canggu', description: 'A haven for surfers and digital nomads, where cafés meet rice fields', seoDescription: "Loved by surfers and digital nomads: Old Man's, rice-field cafés and ocean sunsets make Canggu a place people keep coming back to." },
    id: { name: 'Canggu', description: 'Surganya peselancar dan digital nomad, kafe berdampingan dengan sawah', seoDescription: "Favorit peselancar dan digital nomad: Old Man's, kafe di tengah sawah, dan sunset di pantai membuat orang betah berlama-lama di Canggu." },
  },
  nuanu: {
    en: { name: 'Nuanu Creative City', description: 'A new creative district in Bali blending art, tech and sustainable living', seoDescription: 'Bali’s new art and sustainability hub with contemporary installations, eco restaurants and creative spaces, ideal for off-the-beaten-path travelers.' },
    id: { name: 'Nuanu Creative City', description: 'Kawasan kreatif baru di Bali yang memadukan seni, teknologi, dan hidup berkelanjutan', seoDescription: 'Kawasan seni dan keberlanjutan baru di Bali dengan instalasi seni kontemporer, restoran ramah lingkungan, dan ruang kreatif untuk wisatawan yang ingin sesuatu yang berbeda.' },
  },
  ubud: {
    en: { name: 'Ubud', description: 'Bali’s capital of art and culture: rice terraces, temples and traditional crafts', seoDescription: 'Bali’s cultural heart: Tegalalang rice terraces, holy spring temples, craft markets and private-pool villas. The top pick for a culture-focused trip.' },
    id: { name: 'Ubud', description: 'Pusat seni dan budaya Bali: sawah terasering, pura, dan kerajinan tradisional', seoDescription: 'Jantung budaya Bali: sawah terasering Tegalalang, pura mata air suci, pasar kerajinan, dan vila dengan kolam pribadi. Pilihan utama untuk wisata budaya.' },
  },
  jimbaran: {
    en: { name: 'Jimbaran', description: 'A calm bay famous for seafood BBQ dinners and stunning sunsets', seoDescription: 'Sunset with freshly grilled seafood is Bali’s classic romantic experience. Calm waters and upscale resorts make Jimbaran Bay a must for couples and honeymooners.' },
    id: { name: 'Jimbaran', description: 'Teluk tenang yang terkenal dengan makan malam seafood bakar dan sunset indah', seoDescription: 'Sunset sambil menyantap seafood bakar adalah pengalaman romantis khas Bali. Air laut tenang dan resor kelas atas menjadikan Teluk Jimbaran wajib bagi pasangan dan bulan madu.' },
  },
  uluwatu: {
    en: { name: 'Uluwatu', description: 'Clifftop temples, world-class surf breaks and infinity pools', seoDescription: 'A clifftop temple above the Indian Ocean, world-class surf breaks and infinity pools make Uluwatu Bali’s most dramatic destination.' },
    id: { name: 'Uluwatu', description: 'Pura di atas tebing, spot selancar kelas dunia, dan infinity pool', seoDescription: 'Pura di atas tebing menghadap Samudra Hindia, spot selancar kelas dunia, dan infinity pool menjadikan Uluwatu destinasi paling spektakuler di Bali.' },
  },
  'nusa-dua': {
    en: { name: 'Nusa Dua', description: 'An upscale enclave of five-star resorts with clear, calm water', seoDescription: 'An upscale area of five-star resorts with clear, calm, safe water. Ideal for honeymooners and families traveling with kids.' },
    id: { name: 'Nusa Dua', description: 'Kawasan elite resor bintang lima dengan air laut jernih dan tenang', seoDescription: 'Kawasan elite resor bintang lima dengan air laut jernih, tenang, dan aman. Cocok untuk bulan madu dan liburan keluarga bersama anak.' },
  },
  sanur: {
    en: { name: 'Sanur', description: 'Bali’s laid-back original resort town with beautiful sunrises', seoDescription: 'Bali’s first resort area: a sunrise beach path, old-town cafés and an unhurried pace for travelers who want to slow down.' },
    id: { name: 'Sanur', description: 'Kawasan wisata tertua di Bali yang santai dengan sunrise memukau', seoDescription: 'Kawasan wisata pertama di Bali: jalur pantai untuk menikmati sunrise, kafe di kota lama, dan suasana santai bagi yang ingin melambat.' },
  },
  amed: {
    en: { name: 'Amed / Tulamben', description: 'East Bali’s diving paradise with coral reefs and a famous shipwreck', seoDescription: 'East Bali’s diving paradise: the WWII USAT Liberty wreck at Tulamben and rich coral reefs right off the shore. A must for divers.' },
    id: { name: 'Amed / Tulamben', description: 'Surga menyelam di Bali Timur dengan terumbu karang dan kapal karam terkenal', seoDescription: 'Surga menyelam di Bali Timur: bangkai kapal USAT Liberty dari Perang Dunia II di Tulamben dan terumbu karang kaya tepat di dekat pantai. Wajib bagi penyelam.' },
  },
  'nusa-penida': {
    en: { name: 'Nusa Penida', description: 'Instagram-famous cliffs and manta ray diving', seoDescription: "Kelingking cliff, Angel's Billabong and manta ray dives make Nusa Penida the most spectacular island-hopping trip from Bali." },
    id: { name: 'Nusa Penida', description: 'Tebing ikonik untuk foto dan menyelam bersama pari manta', seoDescription: "Tebing Kelingking, Angel's Billabong, dan menyelam bersama pari manta menjadikan Nusa Penida destinasi island hopping paling spektakuler dari Bali." },
  },
  lembongan: {
    en: { name: 'Nusa Lembongan & Ceningan', description: 'Relaxed little islands near Bali packed with water activities', seoDescription: 'Snorkeling, stand-up paddling and a cliff swing: easygoing Lembongan and Ceningan are the most popular island escape near Bali.' },
    id: { name: 'Nusa Lembongan & Ceningan', description: 'Pulau kecil yang santai dekat Bali dengan banyak aktivitas air', seoDescription: 'Snorkeling, stand-up paddle, dan ayunan tebing: Lembongan dan Ceningan yang santai adalah pulau favorit untuk island hopping dekat Bali.' },
  },
  denpasar: {
    en: { name: 'Denpasar', description: 'Bali’s capital: local markets, traditional food and real Balinese culture', seoDescription: 'Everyday life in Bali’s capital: Pasar Badung market, local warung food and cultural centers. See Bali beyond the tourist trail.' },
    id: { name: 'Denpasar', description: 'Ibu kota Bali: pasar lokal, kuliner tradisional, dan budaya Bali yang autentik', seoDescription: 'Keseharian di ibu kota Bali: Pasar Badung, kuliner warung lokal, dan pusat budaya. Rasakan Bali dari sudut pandang warga lokal.' },
  },
  komodo: {
    en: { name: 'Komodo Island / Labuan Bajo', description: 'Komodo National Park, Komodo dragons, Pink Beach and world-class diving', seoDescription: 'Komodo National Park map: dragon habitats on Rinca and Komodo, Pink Beach, Manta Point dive site and Labuan Bajo town. Essential for planning your trip.' },
    id: { name: 'Pulau Komodo / Labuan Bajo', description: 'Taman Nasional Komodo, habitat komodo, Pantai Pink, dan spot selam kelas dunia', seoDescription: 'Peta Taman Nasional Komodo: habitat komodo di Pulau Rinca dan Komodo, Pantai Pink, spot selam Manta Point, dan kota Labuan Bajo. Wajib untuk merencanakan perjalanan.' },
  },
  kintamani: {
    en: { name: 'Kintamani / Mount Batur', description: 'Mount Batur and the Kintamani highlands: sea-of-clouds cafés, lake cruises and water temples', seoDescription: 'Mount Batur and Kintamani highlands map: sea-of-clouds cafés, Lake Batur boat trips, volcanic hot springs and the water temple. A must in central Bali.' },
    id: { name: 'Kintamani / Gunung Batur', description: 'Gunung Batur dan dataran tinggi Kintamani: kafe lautan awan, perahu danau, dan pura air', seoDescription: 'Peta Gunung Batur dan dataran tinggi Kintamani: kafe dengan pemandangan lautan awan, perahu di Danau Batur, pemandian air panas, dan pura air. Wajib dikunjungi di Bali tengah.' },
  },
  'money-changer': {
    en: { name: 'Licensed Money Changers', description: 'Bank Indonesia’s official list of 568 licensed money changers to avoid scams', seoDescription: 'All 568 money changers licensed by Bank Indonesia on one map, so you can spot legitimate exchangers and avoid currency scams.' },
    id: { name: 'Money Changer Berizin', description: 'Daftar resmi 568 money changer berizin Bank Indonesia, hindari penipuan', seoDescription: '568 money changer berizin resmi Bank Indonesia dalam satu peta, agar mudah mengenali penukaran uang yang sah dan terhindar dari penipuan.' },
  },
  atm: {
    en: { name: 'ATMs in Bali', description: '521 ATMs across Bali including BCA, Mandiri, BNI and BRI. Data from OpenStreetMap', seoDescription: 'Map of 521 ATMs in Bali from major banks like BCA, Mandiri, BNI and BRI, sourced from OpenStreetMap. Never hunt for cash again.' },
    id: { name: 'ATM di Bali', description: '521 lokasi ATM di Bali termasuk BCA, Mandiri, BNI, dan BRI. Data dari OpenStreetMap', seoDescription: 'Peta 521 ATM di Bali dari bank besar seperti BCA, Mandiri, BNI, dan BRI, bersumber dari OpenStreetMap. Tarik tunai tanpa repot.' },
  },
  supermarket: {
    en: { name: 'Supermarkets in Bali', description: 'Mid-to-large supermarkets such as Bintang, Pepito, Grand Lucky and Coco (no convenience stores)', seoDescription: 'Full map of Bintang, Pepito, Grand Lucky and Coco supermarkets (convenience stores excluded) for groceries and supplies.' },
    id: { name: 'Supermarket di Bali', description: 'Supermarket menengah dan besar seperti Bintang, Pepito, Grand Lucky, dan Coco (tanpa minimarket)', seoDescription: 'Peta lengkap supermarket Bintang, Pepito, Grand Lucky, dan Coco (tanpa minimarket) untuk belanja kebutuhan dan bahan segar.' },
  },
  'sim-card': {
    en: { name: 'SIM Card Stores in Bali', description: 'Official stores of Telkomsel, XL/AXIS, Indosat IM3 and Tri, plus airport counters, with hours and plans', seoDescription: 'Official Telkomsel, XL/AXIS, Indosat IM3 and Tri stores including airport counters, with opening hours. Get online as soon as you land in Bali.' },
    id: { name: 'Toko Kartu SIM di Bali', description: 'Gerai resmi Telkomsel, XL/AXIS, Indosat IM3, dan Tri serta konter bandara, lengkap dengan jam buka dan paket', seoDescription: 'Gerai resmi Telkomsel, XL/AXIS, Indosat IM3, dan Tri termasuk konter di bandara, lengkap dengan jam buka. Langsung online begitu tiba di Bali.' },
  },
  'motorbike-rental': {
    en: { name: 'Motorbike Rental in Bali', description: 'Scooter rental shops in popular areas, with daily rates (about Rp 60,000–100,000), models and tips', seoDescription: 'Scooter rental shops across Bali’s tourist areas, about Rp 60,000–100,000 per day, with bike models and safety tips. The cheapest way to get around.' },
    id: { name: 'Sewa Motor di Bali', description: 'Tempat sewa motor di kawasan wisata populer, dengan harga harian (sekitar Rp 60.000–100.000), jenis motor, dan tips', seoDescription: 'Tempat sewa motor di kawasan wisata Bali, sekitar Rp 60.000–100.000 per hari, lengkap dengan jenis motor dan tips. Cara paling hemat untuk berkeliling.' },
  },
  'tourist-police': {
    en: { name: 'Tourist Police in Bali', description: 'Tourist police posts and police stations for theft, accidents or lost passports; some speak English', seoDescription: 'Map of tourist police posts and police stations in Bali. Quickly find help for theft, accidents or a lost passport; some posts offer English service.' },
    id: { name: 'Polisi Pariwisata di Bali', description: 'Pos polisi pariwisata dan kantor polisi untuk kasus pencurian, kecelakaan, atau paspor hilang', seoDescription: 'Peta pos polisi pariwisata dan kantor polisi di Bali. Cepat temukan bantuan saat kecurian, kecelakaan, atau kehilangan paspor; sebagian melayani dalam bahasa Inggris.' },
  },
  hospital: {
    en: { name: 'Hospitals & Clinics in Bali', description: '211 medical facilities including BIMC, Siloam and Kasih Ibu international hospitals and 24h ERs', seoDescription: 'Map of 211 medical facilities in Bali, including BIMC, Siloam and Kasih Ibu international hospitals and 24-hour emergency rooms.' },
    id: { name: 'Rumah Sakit & Klinik di Bali', description: '211 fasilitas kesehatan termasuk RS internasional BIMC, Siloam, Kasih Ibu, dan IGD 24 jam', seoDescription: 'Peta 211 fasilitas kesehatan di Bali, termasuk rumah sakit internasional BIMC, Siloam, Kasih Ibu, dan IGD 24 jam.' },
  },
  'canggu-hotel': {
    en: { name: 'Best Hotels in Canggu', description: 'Hand-picked beach resorts, boutique hotels and villas in Canggu, on the map', seoDescription: 'Hand-picked Canggu beach resorts, boutique hotels and private-pool villas on one map, in the area surfers and digital nomads love.' },
    id: { name: 'Rekomendasi Hotel di Canggu', description: 'Pilihan resor pantai, hotel butik, dan vila di Canggu, lengkap di peta', seoDescription: 'Pilihan resor pantai, hotel butik, dan vila kolam pribadi di Canggu dalam satu peta, kawasan favorit peselancar dan digital nomad.' },
  },
  'seminyak-hotel': {
    en: { name: 'Best Hotels in Seminyak', description: 'Hand-picked beachfront hotels, boutique villas and resorts in Seminyak, on the map', seoDescription: 'Hand-picked Seminyak beachfront hotels, boutique villas and resorts within walking distance of Eat Street and chic bars.' },
    id: { name: 'Rekomendasi Hotel di Seminyak', description: 'Pilihan hotel tepi pantai, vila butik, dan resor di Seminyak, lengkap di peta', seoDescription: 'Pilihan hotel tepi pantai, vila butik, dan resor di Seminyak, cukup jalan kaki ke Eat Street dan bar-bar butik.' },
  },
  'seminyak-eat-street': {
    en: { name: 'Seminyak Eat Street Guide', description: 'The best restaurants on Seminyak’s food street, from brunch to dinner', seoDescription: 'Map of the best restaurants on Seminyak’s Eat Street, from brunch cafés to seafood dinners, in Bali’s densest dining strip.' },
    id: { name: 'Panduan Eat Street Seminyak', description: 'Restoran terbaik di jalan kuliner Seminyak, dari brunch hingga makan malam', seoDescription: 'Peta restoran terbaik di Eat Street Seminyak, dari kafe brunch hingga makan malam seafood, di pusat kuliner terpadat di Bali.' },
  },
  'ubud-villa': {
    en: { name: 'Best Villas in Ubud', description: 'Hand-picked private-pool villas in Ubud, with locations and details', seoDescription: 'Hand-picked Ubud private-pool villas with jungle and rice-terrace views, all on one map. Dream stays for honeymoons and culture trips.' },
    id: { name: 'Rekomendasi Vila di Ubud', description: 'Pilihan vila kolam pribadi di Ubud, lengkap dengan lokasi dan ulasan', seoDescription: 'Pilihan vila kolam pribadi di Ubud dengan pemandangan hutan dan sawah terasering, semuanya dalam satu peta. Cocok untuk bulan madu dan wisata budaya.' },
  },
  vegetarian: {
    en: { name: 'Top 30+ Vegetarian Restaurants in Bali', description: '30+ vegetarian-friendly restaurants across Bali’s popular areas', seoDescription: '30+ vegetarian-friendly restaurants across Ubud, Canggu, Kuta and other popular areas, all on the map. Eating meat-free in Bali made easy.' },
    id: { name: '30+ Restoran Vegetarian Terbaik di Bali', description: 'Lebih dari 30 restoran ramah vegetarian di kawasan populer Bali', seoDescription: 'Lebih dari 30 restoran ramah vegetarian di Ubud, Canggu, Kuta, dan kawasan populer lainnya, semuanya di peta. Makan tanpa daging di Bali jadi mudah.' },
  },
  'day-club': {
    en: { name: 'Affordable Day Clubs in Bali', description: '10+ budget-friendly day clubs with pools, food and sunset views, no hotel stay needed', seoDescription: '10+ affordable day clubs in Bali with pools, food and sunset views. Enjoy the resort vibe without booking a room, with locations and prices.' },
    id: { name: 'Day Club Terjangkau di Bali', description: 'Lebih dari 10 day club terjangkau dengan kolam renang, makanan, dan pemandangan sunset', seoDescription: 'Lebih dari 10 day club terjangkau di Bali dengan kolam renang, makanan, dan sunset. Nikmati suasana resor tanpa menginap, lengkap dengan lokasi dan harga.' },
  },
  'handicraft-shopping': {
    en: { name: 'Handicraft Shopping: Ubud & Seminyak', description: 'Two local craft streets, Jl. Raya Andong (Ubud) and Jl. Gn. Athena (Seminyak): woven lamps, baskets and wood carvings at half tourist prices', seoDescription: 'Two handicraft shopping streets, Jl. Raya Andong in Ubud and Jl. Gn. Athena in Seminyak, with every shop on the map. Woven lamps, baskets and shell lamps at half the tourist-area price.' },
    id: { name: 'Belanja Kerajinan: Ubud & Seminyak', description: 'Dua jalur belanja kerajinan lokal, Jl. Raya Andong (Ubud) dan Jl. Gn. Athena (Seminyak): lampu anyaman, keranjang, dan ukiran kayu', seoDescription: 'Dua jalur belanja kerajinan, Jl. Raya Andong di Ubud dan Jl. Gn. Athena di Seminyak, dengan semua toko di peta. Lampu anyaman, keranjang, dan lampu kerang dengan harga setengah dari kawasan wisata.' },
  },
  'family-parks': {
    en: { name: 'Top 10 Family Parks in Bali', description: 'Bali’s 10 best family attractions: water parks, zoos and cultural experiences', seoDescription: 'Bali’s 10 best family parks, including water parks, zoos and cultural experience parks, all on the map for easy family trip planning.' },
    id: { name: '10 Taman Rekreasi Keluarga Terbaik di Bali', description: '10 tempat wisata keluarga terbaik di Bali: taman air, kebun binatang, dan wisata budaya', seoDescription: '10 taman rekreasi keluarga terbaik di Bali, termasuk taman air, kebun binatang, dan taman wisata budaya, semuanya di peta untuk liburan keluarga.' },
  },
};

/** 取得某語系版本的地圖資料（name / description / seoTitle / seoDescription 換成該語系） */
export function localizeMap(area: MapArea, lang: MapLang): MapArea {
  if (lang === 'zh-tw') return area;
  if (lang === 'zh-cn' || lang === 'zh-hk') {
    const conv = lang === 'zh-cn' ? toCn : toHk;
    return {
      ...area,
      name: conv(area.name),
      description: conv(area.description),
      seoTitle: conv(area.seoTitle),
      seoDescription: conv(area.seoDescription),
      places: area.places?.map(p => ({ ...p, name: conv(p.name) })),
    };
  }
  const t = MAP_TEXT[area.slug]?.[lang];
  const name = t?.name ?? area.nameEn;
  const description = t?.description ?? area.nameEn;
  const seoDescription = t?.seoDescription ?? description;
  const seoTitle = t?.seoTitle ?? (area.isThematic
    ? (lang === 'en' ? `${name} Map | Go Bali Go` : `Peta ${name} | Go Bali Go`)
    : (lang === 'en' ? `${name} Travel Map | Things to Do, Food & Stays | Go Bali Go`
                     : `Peta Wisata ${name} | Tempat Wisata, Kuliner & Penginapan | Go Bali Go`));
  return {
    ...area, name, description, seoTitle, seoDescription,
    // family-parks 的地點 chip 裡有一個中文名
    places: area.places?.map(p => ({ ...p, name: p.name === '峇里島野生動物園' ? 'Bali Safari Park' : p.name })),
  };
}

// ── 介面文字 ────────────────────────────────────────────────────────────
// 用 {n} / {name} 當佔位符，前端腳本也能直接用（define:vars 傳不了函式）。
const UI_TW = {
  // 共用
  home: '首頁',
  mapsHub: '攻略地圖',
  bali: '峇里島',
  areaMapTitle: '{name}攻略地圖',
  viewOnMap: '在地圖上看',
  goToMaps: '前往攻略地圖',
  loading: '載入中…',
  spotsCount: '共 {n} 個景點',
  // index
  indexTitle: '峇里島地圖 {year}｜旅遊景點分區地圖、美食、換匯、超市、ATM 一次看 | Go Bali Go',
  indexDesc: '峇里島旅遊地圖：{area} 個分區 + {theme} 張主題互動地圖，標出 {spots}+ 個地點，包含景點、美食、住宿、換匯所、ATM、超市與醫院。可用手機定位找附近地點，一鍵開 Google Maps 導航。',
  indexH1: '峇里島地圖：{total} 張景點、美食與實用互動地圖',
  heroAlt: '峇里島旅遊地圖 — 探索峇里島的每一個角落',
  favTitle: '我的收藏',
  favSub: '查看已收藏的景點',
  favCount: '已收藏 {n} 個景點',
  itinTitle: '行程規劃',
  itinSub: '規劃並分享你的行程',
  itinCount: '已加入 {n} 個景點',
  sectionArea: '峇里島分區地圖：各區景點、美食與住宿',
  overviewH2: '峇里島全島地圖：各區在哪裡？',
  overviewSub: '點選區域名稱，直接開啟該區的互動地圖。',
  openMap: '開啟地圖',
  grpEssentials: '實用地圖：換匯、ATM、超市、SIM 卡與叫車',
  grpSafety: '醫院與旅遊警察地圖',
  grpStay: '住宿地圖',
  grpExplore: '美食、購物與玩樂地圖',
  faqH2: '峇里島地圖常見問題',
  indexFaqs: [ // 問、答交錯
    '峇里島各區的位置怎麼分？',
    '機場位於南部，庫塔就在機場旁，往北沿西海岸依序是水明漾與長谷；機場以南是金巴蘭、烏魯瓦圖與努沙杜瓦所在的武吉半島；沙努爾在東南海岸。烏布位於中部內陸，再往北是金塔瑪尼火山區，Amed 與 Tulamben 在東北海岸。佩尼達島、藍夢島與金銀島在峇里島東南外海，需搭船前往。',
    '這些峇里島地圖可以用 Google Maps 導航嗎？',
    '可以。打開任一張地圖、點選地點後，按「使用 Google Maps 導航」就會開啟 Google Maps 路線。',
    '可以找離我最近的換匯所、ATM 或超市嗎？',
    '可以。打開對應的主題地圖並允許定位，就能篩選 1、2 或 3 公里內的地點。',
    '可以把地圖上的景點排成行程嗎？',
    '可以。在地圖上點選地點後加入行程，再到「行程規劃」頁面依天數分組、拖曳排序，並產生連結分享給朋友。不需要註冊，資料存在你的瀏覽器裡。',
  ],
  gojekName: 'Gojek 費用查詢',
  gojekDesc: '查詢峇里島各區域間的預估車資，含 GoCar / GoRide 切換、尖峰加成、禁區提醒',
  workCafeSeminyak: '水明漾適合工作咖啡廳',
  workCafeSeminyakDesc: '網速穩、插座多、冷氣舒適，水明漾數位游牧與遠端工作者的咖啡廳推薦',
  workCafeSanur: '沙努爾適合工作咖啡廳',
  workCafeSanurDesc: '悠閒氛圍、環境安靜，沙努爾適合久坐辦公的咖啡廳推薦',
  // area page
  back: '‹ 返回',
  guideBtn: '📖 攻略',
  guideAria: '閱讀旅遊攻略',
  itinAria: '行程規劃',
  darkAria: '深色模式',
  gpsAria: '定位到我的位置',
  gpsLabel: '我的位置',
  gpsUnsupported: '不支援定位',
  gpsLocating: '定位中…',
  gpsTimeout: '逾時',
  gpsDone: '已定位',
  gpsDenied: '無權限',
  gpsDeniedToast: '請在瀏覽器設定中開啟定位權限，或重新整理後再試',
  gpsTimeoutToast: '定位逾時，請確認 GPS 已開啟後再試',
  gpsFailed: '定位失敗',
  gpsFailedToast: '無法取得位置，請確認 GPS 已開啟',
  seoAria: '地圖資訊',
  breadcrumbAria: '麵包屑導覽',
  placesSummary: '主要地點（{n} 筆）',
  relatedMaps: '相關地圖',
  // MapView
  mapLoading: '載入地圖中…',
  nearby: '附近景點',
  layers: '圖層',
  layersAria: '地圖圖層',
  layersClose: '關閉圖層面板',
  showAll: '全部顯示',
  hideAll: '全部隱藏',
  searchPh: '搜尋景點名稱…',
  searchAria: '搜尋景點',
  searchClear: '清除搜尋',
  navigate: '🧭 使用 Google Maps 導航',
  details: '查看詳情 →',
  fav: '收藏',
  addItin: '加入行程',
  catOther: '其他',
  catDefault: '景點',
  catAll: '全部',
  catShow: '顯示{name}',
  catExpand: '展開{name}的地點清單',
  // RecommendForm
  recTitle: '推薦景點',
  close: '關閉',
  recName: '景點名稱',
  recNamePh: '例：Warung Babi Guling Pak Malen',
  recType: '類別',
  recTypeChoose: '請選擇類別',
  recTypes: ['美食餐廳', '咖啡廳', '景點活動', '購物市集', '住宿', '水上活動', '寺廟文化', '其他'],
  recGmaps: 'Google Maps 連結',
  recNote: '說明（選填）',
  recNotePh: '推薦理由、開放時間、注意事項…',
  recSubmit: '送出推薦',
  recHint: '感謝你的貢獻！景點經審核後會加入地圖 🙌',
  recThanks: '已收到，謝謝！',
  recThanksSub: '我們會盡快審核並加入地圖',
  recNotConfigured: '表單尚未設定，請聯絡管理員',
  recSending: '送出中…',
  recFailed: '送出失敗，請稍後再試',
  // favorites
  favPageTitle: '我的收藏景點｜峇里島攻略地圖',
  favPageDesc: '你收藏的峇里島景點清單',
  favH1: '❤️ 我的收藏',
  favClearAll: '清除所有收藏',
  favEmpty: '尚無收藏',
  favEmptyMsg: '還沒有收藏任何景點<br>去地圖上點 🤍 開始收藏吧',
  favUnfav: '取消收藏',
  favConfirmClear: '確定要清除所有收藏嗎？',
  // itinerary
  itinPageTitle: '我的行程規劃｜峇里島攻略地圖',
  itinPageDesc: '規劃你的峇里島行程，地理自動分組、車程估算、拖拉排序、一鍵分享',
  itinH1: '📋 我的行程規劃',
  itinShare: '🔗 分享行程',
  itinPrint: '🖨️ 列印 / PDF',
  itinAddMore: '➕ 繼續新增景點',
  itinRegroup: '🔄 重新分組',
  itinClear: '🗑️ 清除行程',
  itinImportTitle: '📩 收到分享的行程',
  itinImportSub: '共 {n} 個景點，是否匯入？',
  itinImportSubFull: '共 {n} 個景點，是否匯入到你的行程？',
  itinImport: '匯入行程',
  itinDismiss: '忽略',
  itinShareTitle: '🔗 分享行程連結',
  itinShareDesc: '將以下連結傳送給朋友，對方可查看你的行程規劃',
  itinCopy: '複製連結',
  itinCopied: '✅ 已複製！',
  itinEmpty: '尚無景點',
  itinEmptyMsg: '還沒有加入任何景點<br>去地圖上點 📋 開始規劃吧',
  itinPrevDay: '移到前一天',
  itinNextDay: '移到後一天',
  itinRemove: '移除',
  itinDrag: '拖曳排序',
  itinNav: '導航',
  itinDay: '第 {n} 天',
  itinDaySpots: '{n} 個景點',
  itinRoute: '🗺️ 一鍵路線',
  itinDrop: '拖曳景點到此加入第 {n} 天',
  itinConfirmClear: '確定要清除整個行程嗎？',
  itinEmptyAlert: '行程是空的，請先加入景點',
};

export type MapUI = typeof UI_TW;

const UI_EN: MapUI = {
  home: 'Home',
  mapsHub: 'Bali Maps',
  bali: 'Bali',
  areaMapTitle: '{name} Travel Map',
  viewOnMap: 'View on map',
  goToMaps: 'Go to Bali Maps',
  loading: 'Loading…',
  spotsCount: '{n} places',
  indexTitle: 'Bali Map {year}: Tourist Attractions by Area, Food, Money Changers & ATMs | Go Bali Go',
  indexDesc: 'Interactive Bali tourist maps: {area} areas plus {theme} themed maps with {spots}+ places, from attractions, food and hotels to money changers, ATMs, supermarkets and hospitals. Find what is near you and navigate with Google Maps.',
  indexH1: 'Bali Map: {total} Interactive Maps of Attractions, Food and Essentials',
  heroAlt: 'Bali travel map: explore every corner of Bali',
  favTitle: 'My Favorites',
  favSub: 'See your saved places',
  favCount: '{n} places saved',
  itinTitle: 'Trip Planner',
  itinSub: 'Plan and share your itinerary',
  itinCount: '{n} places added',
  sectionArea: 'Bali Area Maps: Attractions, Food and Stays',
  overviewH2: 'Map of Bali: Where Is Each Area?',
  overviewSub: 'Tap an area name to open its interactive map.',
  openMap: 'Open map',
  grpEssentials: 'Essentials: Money Changers, ATMs, Supermarkets, SIM Cards and Rides',
  grpSafety: 'Hospitals and Tourist Police',
  grpStay: 'Where to Stay',
  grpExplore: 'Food, Shopping and Things to Do',
  faqH2: 'Bali Map FAQ',
  indexFaqs: [ // 問、答交錯
    'Where are the main areas of Bali on the map?',
    'The airport is in the south, right next to Kuta. Seminyak and Canggu follow northwards along the west coast. South of the airport is the Bukit Peninsula with Jimbaran, Uluwatu and Nusa Dua, and Sanur is on the southeast coast. Ubud is inland in the centre, with the Kintamani volcano area further north and Amed and Tulamben on the northeast coast. Nusa Penida, Nusa Lembongan and Nusa Ceningan lie off the southeast coast and are reached by boat.',
    'Can I navigate with Google Maps from these Bali maps?',
    'Yes. Open any map, tap a place and choose the navigation button to open the route in Google Maps.',
    'Can I find the nearest money changer, ATM or supermarket?',
    'Yes. Open the relevant themed map, allow location access, and filter places within 1, 2 or 3 km of you.',
    'Can I turn places on the map into an itinerary?',
    'Yes. Tap a place, add it to your trip, then open the Trip Planner page to group places by day, drag to reorder and share a link with friends. No sign-up is needed; your data stays in your browser.',
  ],
  gojekName: 'Gojek Fare Calculator',
  gojekDesc: 'Estimated fares between Bali areas, with GoCar / GoRide, peak surcharges and no-Gojek zone alerts',
  workCafeSeminyak: 'Work-Friendly Cafés in Seminyak',
  workCafeSeminyakDesc: 'Stable Wi-Fi, plenty of outlets and good AC: Seminyak cafés for digital nomads and remote workers',
  workCafeSanur: 'Work-Friendly Cafés in Sanur',
  workCafeSanurDesc: 'Relaxed and quiet Sanur cafés where you can work for hours',
  back: '‹ Back',
  guideBtn: '📖 Guide',
  guideAria: 'Read the travel guide',
  itinAria: 'Trip planner',
  darkAria: 'Dark mode',
  gpsAria: 'Show my location',
  gpsLabel: 'My location',
  gpsUnsupported: 'Not supported',
  gpsLocating: 'Locating…',
  gpsTimeout: 'Timed out',
  gpsDone: 'Located',
  gpsDenied: 'No permission',
  gpsDeniedToast: 'Please allow location access in your browser settings, or reload and try again',
  gpsTimeoutToast: 'Location timed out. Make sure GPS is on and try again',
  gpsFailed: 'Failed',
  gpsFailedToast: 'Couldn’t get your location. Make sure GPS is on',
  seoAria: 'Map information',
  breadcrumbAria: 'Breadcrumb',
  placesSummary: 'Key places ({n})',
  relatedMaps: 'Related maps',
  mapLoading: 'Loading map…',
  nearby: 'Nearby',
  layers: 'Layers',
  layersAria: 'Map layers',
  layersClose: 'Close layers panel',
  showAll: 'Show all',
  hideAll: 'Hide all',
  searchPh: 'Search places…',
  searchAria: 'Search places',
  searchClear: 'Clear search',
  navigate: '🧭 Navigate with Google Maps',
  details: 'Details →',
  fav: 'Save',
  addItin: 'Add to trip',
  catOther: 'Other',
  catDefault: 'Places',
  catAll: 'All',
  catShow: 'Show {name}',
  catExpand: 'Expand places in {name}',
  recTitle: 'Suggest a Place',
  close: 'Close',
  recName: 'Place name',
  recNamePh: 'e.g. Warung Babi Guling Pak Malen',
  recType: 'Category',
  recTypeChoose: 'Choose a category',
  recTypes: ['Restaurant', 'Café', 'Attraction / Activity', 'Shopping / Market', 'Accommodation', 'Water activity', 'Temple / Culture', 'Other'],
  recGmaps: 'Google Maps link',
  recNote: 'Notes (optional)',
  recNotePh: 'Why you recommend it, opening hours, tips…',
  recSubmit: 'Send suggestion',
  recHint: 'Thanks for contributing! Places are added to the map after review 🙌',
  recThanks: 'Got it, thank you!',
  recThanksSub: 'We’ll review it and add it to the map soon',
  recNotConfigured: 'The form isn’t set up yet. Please contact the site admin',
  recSending: 'Sending…',
  recFailed: 'Sending failed. Please try again later',
  favPageTitle: 'My Saved Places | Bali Travel Maps',
  favPageDesc: 'Your saved places in Bali',
  favH1: '❤️ My Favorites',
  favClearAll: 'Clear all favorites',
  favEmpty: 'No favorites yet',
  favEmptyMsg: 'You haven’t saved any places yet<br>Tap 🤍 on the map to start',
  favUnfav: 'Remove from favorites',
  favConfirmClear: 'Clear all favorites?',
  itinPageTitle: 'My Trip Planner | Bali Travel Maps',
  itinPageDesc: 'Plan your Bali trip with automatic area grouping, drive-time estimates, drag-and-drop ordering and one-tap sharing',
  itinH1: '📋 My Trip Planner',
  itinShare: '🔗 Share trip',
  itinPrint: '🖨️ Print / PDF',
  itinAddMore: '➕ Add more places',
  itinRegroup: '🔄 Regroup',
  itinClear: '🗑️ Clear trip',
  itinImportTitle: '📩 Shared trip received',
  itinImportSub: '{n} places. Import them?',
  itinImportSubFull: '{n} places. Import them into your trip?',
  itinImport: 'Import trip',
  itinDismiss: 'Ignore',
  itinShareTitle: '🔗 Share trip link',
  itinShareDesc: 'Send this link to friends so they can see your trip plan',
  itinCopy: 'Copy link',
  itinCopied: '✅ Copied!',
  itinEmpty: 'No places yet',
  itinEmptyMsg: 'You haven’t added any places yet<br>Tap 📋 on the map to start planning',
  itinPrevDay: 'Move to previous day',
  itinNextDay: 'Move to next day',
  itinRemove: 'Remove',
  itinDrag: 'Drag to reorder',
  itinNav: 'Directions',
  itinDay: 'Day {n}',
  itinDaySpots: '{n} places',
  itinRoute: '🗺️ Full route',
  itinDrop: 'Drag places here to add them to day {n}',
  itinConfirmClear: 'Clear the whole trip?',
  itinEmptyAlert: 'Your trip is empty. Add some places first',
};

const UI_ID: MapUI = {
  home: 'Beranda',
  mapsHub: 'Peta Bali',
  bali: 'Bali',
  areaMapTitle: 'Peta Wisata {name}',
  viewOnMap: 'Lihat di peta',
  goToMaps: 'Ke Peta Bali',
  loading: 'Memuat…',
  spotsCount: '{n} tempat',
  indexTitle: 'Peta Wisata Bali {year}: Tempat Wisata per Kawasan, Kuliner, Money Changer & ATM | Go Bali Go',
  indexDesc: 'Peta wisata Bali interaktif: {area} kawasan plus {theme} peta tematik dengan {spots}+ lokasi, dari tempat wisata, kuliner, dan penginapan sampai money changer, ATM, supermarket, dan rumah sakit. Cari yang terdekat dan navigasi lewat Google Maps.',
  indexH1: 'Peta Wisata Bali: {total} Peta Interaktif Tempat Wisata, Kuliner, dan Fasilitas',
  heroAlt: 'Peta wisata Bali: jelajahi setiap sudut Bali',
  favTitle: 'Favorit Saya',
  favSub: 'Lihat tempat yang disimpan',
  favCount: '{n} tempat disimpan',
  itinTitle: 'Rencana Perjalanan',
  itinSub: 'Rencanakan dan bagikan itinerary Anda',
  itinCount: '{n} tempat ditambahkan',
  sectionArea: 'Peta Kawasan Bali: Tempat Wisata, Kuliner, dan Penginapan',
  overviewH2: 'Peta Pulau Bali: Di Mana Letak Setiap Kawasan?',
  overviewSub: 'Ketuk nama kawasan untuk membuka peta interaktifnya.',
  openMap: 'Buka peta',
  grpEssentials: 'Peta Kebutuhan: Money Changer, ATM, Supermarket, SIM Card, dan Transportasi',
  grpSafety: 'Rumah Sakit dan Polisi Pariwisata',
  grpStay: 'Peta Penginapan',
  grpExplore: 'Kuliner, Belanja, dan Aktivitas',
  faqH2: 'Pertanyaan Umum Peta Bali',
  indexFaqs: [ // 問、答交錯
    'Di mana letak kawasan wisata utama di Bali?',
    'Bandara berada di selatan, tepat di sebelah Kuta. Ke arah utara di pesisir barat ada Seminyak lalu Canggu. Di selatan bandara ada Semenanjung Bukit dengan Jimbaran, Uluwatu, dan Nusa Dua, sedangkan Sanur di pesisir tenggara. Ubud berada di tengah pulau, kawasan gunung api Kintamani lebih ke utara, dan Amed serta Tulamben di pesisir timur laut. Nusa Penida, Nusa Lembongan, dan Nusa Ceningan ada di lepas pantai tenggara dan dicapai dengan kapal.',
    'Apakah peta ini bisa dipakai untuk navigasi Google Maps?',
    'Bisa. Buka salah satu peta, ketuk lokasinya, lalu pilih tombol navigasi untuk membuka rute di Google Maps.',
    'Bisakah mencari money changer, ATM, atau supermarket terdekat?',
    'Bisa. Buka peta tematik yang sesuai, izinkan akses lokasi, lalu saring tempat dalam radius 1, 2, atau 3 km.',
    'Bisakah lokasi di peta dijadikan itinerary?',
    'Bisa. Ketuk lokasi, tambahkan ke rencana perjalanan, lalu buka halaman Rencana Perjalanan untuk mengelompokkan per hari, mengatur urutan, dan membagikan tautan ke teman. Tidak perlu mendaftar; data tersimpan di browser Anda.',
  ],
  gojekName: 'Kalkulator Tarif Gojek',
  gojekDesc: 'Perkiraan tarif antarkawasan di Bali, dengan GoCar / GoRide, tarif jam sibuk, dan peringatan zona larangan Gojek',
  workCafeSeminyak: 'Kafe untuk Kerja di Seminyak',
  workCafeSeminyakDesc: 'Wi-Fi stabil, banyak colokan, dan AC sejuk: kafe Seminyak untuk digital nomad dan pekerja remote',
  workCafeSanur: 'Kafe untuk Kerja di Sanur',
  workCafeSanurDesc: 'Kafe di Sanur yang santai dan tenang untuk bekerja berjam-jam',
  back: '‹ Kembali',
  guideBtn: '📖 Panduan',
  guideAria: 'Baca panduan wisata',
  itinAria: 'Rencana perjalanan',
  darkAria: 'Mode gelap',
  gpsAria: 'Tampilkan lokasi saya',
  gpsLabel: 'Lokasi saya',
  gpsUnsupported: 'Tidak didukung',
  gpsLocating: 'Mencari lokasi…',
  gpsTimeout: 'Waktu habis',
  gpsDone: 'Ditemukan',
  gpsDenied: 'Tanpa izin',
  gpsDeniedToast: 'Izinkan akses lokasi di pengaturan browser, atau muat ulang lalu coba lagi',
  gpsTimeoutToast: 'Waktu pencarian lokasi habis. Pastikan GPS aktif lalu coba lagi',
  gpsFailed: 'Gagal',
  gpsFailedToast: 'Tidak dapat menemukan lokasi Anda. Pastikan GPS aktif',
  seoAria: 'Informasi peta',
  breadcrumbAria: 'Navigasi breadcrumb',
  placesSummary: 'Tempat utama ({n})',
  relatedMaps: 'Peta terkait',
  mapLoading: 'Memuat peta…',
  nearby: 'Sekitar',
  layers: 'Lapisan',
  layersAria: 'Lapisan peta',
  layersClose: 'Tutup panel lapisan',
  showAll: 'Tampilkan semua',
  hideAll: 'Sembunyikan semua',
  searchPh: 'Cari tempat…',
  searchAria: 'Cari tempat',
  searchClear: 'Hapus pencarian',
  navigate: '🧭 Navigasi dengan Google Maps',
  details: 'Detail →',
  fav: 'Simpan',
  addItin: 'Tambah ke rencana',
  catOther: 'Lainnya',
  catDefault: 'Tempat',
  catAll: 'Semua',
  catShow: 'Tampilkan {name}',
  catExpand: 'Buka daftar tempat {name}',
  recTitle: 'Usulkan Tempat',
  close: 'Tutup',
  recName: 'Nama tempat',
  recNamePh: 'cth. Warung Babi Guling Pak Malen',
  recType: 'Kategori',
  recTypeChoose: 'Pilih kategori',
  recTypes: ['Restoran', 'Kafe', 'Wisata / Aktivitas', 'Belanja / Pasar', 'Penginapan', 'Aktivitas air', 'Pura / Budaya', 'Lainnya'],
  recGmaps: 'Tautan Google Maps',
  recNote: 'Catatan (opsional)',
  recNotePh: 'Alasan rekomendasi, jam buka, tips…',
  recSubmit: 'Kirim usulan',
  recHint: 'Terima kasih atas kontribusinya! Tempat akan ditambahkan ke peta setelah ditinjau 🙌',
  recThanks: 'Sudah diterima, terima kasih!',
  recThanksSub: 'Kami akan segera meninjau dan menambahkannya ke peta',
  recNotConfigured: 'Formulir belum diatur. Silakan hubungi admin',
  recSending: 'Mengirim…',
  recFailed: 'Gagal mengirim. Silakan coba lagi nanti',
  favPageTitle: 'Tempat Favorit Saya | Peta Wisata Bali',
  favPageDesc: 'Daftar tempat favorit Anda di Bali',
  favH1: '❤️ Favorit Saya',
  favClearAll: 'Hapus semua favorit',
  favEmpty: 'Belum ada favorit',
  favEmptyMsg: 'Anda belum menyimpan tempat apa pun<br>Ketuk 🤍 di peta untuk mulai',
  favUnfav: 'Hapus dari favorit',
  favConfirmClear: 'Hapus semua favorit?',
  itinPageTitle: 'Rencana Perjalanan Saya | Peta Wisata Bali',
  itinPageDesc: 'Rencanakan liburan ke Bali dengan pengelompokan kawasan otomatis, perkiraan waktu tempuh, urutan seret-dan-lepas, dan berbagi sekali ketuk',
  itinH1: '📋 Rencana Perjalanan Saya',
  itinShare: '🔗 Bagikan rencana',
  itinPrint: '🖨️ Cetak / PDF',
  itinAddMore: '➕ Tambah tempat lagi',
  itinRegroup: '🔄 Kelompokkan ulang',
  itinClear: '🗑️ Hapus rencana',
  itinImportTitle: '📩 Rencana perjalanan dibagikan',
  itinImportSub: '{n} tempat. Impor?',
  itinImportSubFull: '{n} tempat. Impor ke rencana Anda?',
  itinImport: 'Impor rencana',
  itinDismiss: 'Abaikan',
  itinShareTitle: '🔗 Bagikan tautan rencana',
  itinShareDesc: 'Kirim tautan ini ke teman agar mereka bisa melihat rencana perjalanan Anda',
  itinCopy: 'Salin tautan',
  itinCopied: '✅ Tersalin!',
  itinEmpty: 'Belum ada tempat',
  itinEmptyMsg: 'Anda belum menambahkan tempat apa pun<br>Ketuk 📋 di peta untuk mulai merencanakan',
  itinPrevDay: 'Pindah ke hari sebelumnya',
  itinNextDay: 'Pindah ke hari berikutnya',
  itinRemove: 'Hapus',
  itinDrag: 'Seret untuk mengurutkan',
  itinNav: 'Rute',
  itinDay: 'Hari {n}',
  itinDaySpots: '{n} tempat',
  itinRoute: '🗺️ Rute lengkap',
  itinDrop: 'Seret tempat ke sini untuk menambahkannya ke hari {n}',
  itinConfirmClear: 'Hapus seluruh rencana perjalanan?',
  itinEmptyAlert: 'Rencana masih kosong. Tambahkan tempat terlebih dahulu',
};

function convertUI(ui: MapUI, conv: (s: string) => string): MapUI {
  const out: any = {};
  for (const [k, v] of Object.entries(ui)) out[k] = Array.isArray(v) ? v.map(conv) : conv(v as string);
  return out;
}

const UI: Record<MapLang, MapUI> = {
  'zh-tw': UI_TW,
  'zh-hk': convertUI(UI_TW, toHk),
  'zh-cn': convertUI(UI_TW, toCn),
  en: UI_EN,
  id: UI_ID,
};

export const mapUI = (lang: MapLang): MapUI => UI[lang];

/** 套用 {n} / {name} 等佔位符 */
export const fmt = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

/** 推薦表單的類別：送出的值維持繁中（後台試算表沿用），顯示文字換成該語系 */
export const REC_TYPE_VALUES = UI_TW.recTypes;
