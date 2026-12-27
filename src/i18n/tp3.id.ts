/** 行程規劃 V3、旅遊記帳：Indonesian 對照表（鍵＝繁中原文）。用 scripts/check-tp3-i18n.ts 找出還沒翻的。 */
import type { Table } from './tp3';
import { TP3_ARTICLES } from './tp3Articles';

export const TABLE: Table = {
  "出發前 1 個月：預訂與確認": "1 bulan sebelumnya: pesan dan periksa",
  "－ 少住一晚": "− Kurangi semalam",
  "取消加入": "Batalkan",
  "已取消加入{region}": "{region} dibatalkan",
  "一日遊・{from}–{to}，加入後會取代這天其他景點（離{fromTitle} {minutes} 分）": "Trip sehari · {from}–{to}; menggantikan tempat lain di hari ini ({minutes} menit dari {fromTitle})",
  "一日遊列在最後，加入後佔掉整個白天。": "Trip sehari ada di urutan terakhir dan memakai sepanjang hari setelah ditambahkan.",
  "情侶・蜜月": "Pasangan / bulan madu",
  "親子": "Keluarga dengan anak",
  "朋友": "Teman",
  "一個人": "Sendiri",
  "帶長輩": "Bersama orang tua lansia",
  "團體": "Rombongan",
  "上午": "Pagi",
  "下午": "Siang",
  "晚上": "Malam",
  "金巴蘭夕陽晚餐": "Makan malam sunset di Jimbaran",
  "🌿 烏布必訪景點": "🌿 Wajib dikunjungi di Ubud",
  "🏖️ 庫塔必訪景點": "🏖️ Wajib dikunjungi di Kuta",
  "💅 水明漾必訪景點": "💅 Wajib dikunjungi di Seminyak",
  "☕ 長谷必訪景點": "☕ Wajib dikunjungi di Canggu",
  "🦞 金巴蘭必訪景點": "🦞 Wajib dikunjungi di Jimbaran",
  "🌅 烏魯瓦圖必訪景點": "🌅 Wajib dikunjungi di Uluwatu",
  "🏨 努沙杜瓦必訪景點": "🏨 Wajib dikunjungi di Nusa Dua",
  "⛵ 沙努爾必訪景點": "⛵ Wajib dikunjungi di Sanur",
  "⛩️ 東部": "⛩️ Bali Timur",
  "🤿 佩尼達島": "🤿 Nusa Penida",
  "🏝️ 藍夢島/金銀島": "🏝️ Nusa Lembongan / Ceningan",
  "🦎 科摩多島": "🦎 Komodo",
  "車程是怎麼算的？": "Bagaimana waktu perjalanan dihitung?",
  "每一區的車程都以當地地標為起訖點計算：庫塔 Beachwalk Shopping Center、水明漾 Seminyak Square、長谷 Love Anchor、烏布 烏布皇宮、東部 Tirta Gangga、北部 Lovina、金巴蘭 GWK、烏魯瓦圖廟、努沙杜瓦 Bali Collection、沙努爾 Icon Bali Mall。住在哪一區就從那區的地標出發，換區、往返機場也是地標到地標。離地標較遠的景點（例如巴杜爾火山）照景點實際位置算。車程用在地常見的實際時間，取偏保守的一端；早上 7–9:30、傍晚 16–19 點出發改用尖峰車程。同一區內的景點之間也會算 10 分鐘移動。實際仍以當天路況與司機建議為準。": "Waktu perjalanan tiap area dihitung dari dan ke landmark setempat: Kuta Beachwalk Shopping Center, Seminyak Square, Canggu Love Anchor, Puri Ubud, Tirta Gangga di Bali Timur, Lovina di utara, GWK di Jimbaran, Pura Uluwatu, Bali Collection di Nusa Dua, dan Icon Bali Mall di Sanur. Kamu berangkat dari landmark area tempat menginap; pindah hotel dan perjalanan ke bandara juga dihitung dari landmark ke landmark. Tempat yang jauh dari landmark-nya (misalnya Gunung Batur) memakai lokasi sebenarnya. Waktu memakai perkiraan lokal yang cenderung aman; berangkat pukul 7–9.30 pagi dan 16–19 memakai waktu jam sibuk. Pindah antartempat di area yang sama dihitung 10 menit. Tetap ikuti kondisi lalu lintas hari itu dan saran sopir.",
  "為什麼「新增附近景點」只看得到一部分？": "Kenapa \"Tambah tempat terdekat\" hanya menampilkan sebagian?",
  "只列出離當天行程或住宿區地標（例如烏布皇宮）60 分鐘車程內的景點，避免同一天南北來回跑。想去更遠的地方，建議排在住那一區的日子，或回上一步調整住宿區域。": "Hanya tempat dalam jarak 60 menit berkendara dari rencana hari itu atau landmark area menginap (misalnya Puri Ubud) yang ditampilkan, supaya kamu tidak bolak-balik utara-selatan dalam sehari. Untuk tempat yang lebih jauh, taruh di hari saat kamu menginap di area itu, atau kembali selangkah dan ubah area menginap.",
  "行程會存在哪裡？要註冊嗎？": "Rencana disimpan di mana? Perlu daftar akun?",
  "不用註冊。行程存在你的瀏覽器，按「分享連結」可以把整份行程傳給旅伴。": "Tidak perlu akun. Rencana disimpan di browser kamu, dan \"Bagikan tautan\" mengirim seluruh rencana ke teman seperjalanan.",
  "峇里島玩幾天比較剛好？": "Berapa hari yang pas untuk Bali?",
  "第一次去建議 5 天 4 夜到 7 天 6 夜：5 天可以玩一區加一個半日；7 天可以住兩區（例如烏布＋海邊），再排一天佩尼達島或藍夢島一日遊。抵達日和回程日扣掉入出境與車程，大約只剩半天能玩。": "Untuk kunjungan pertama, 5 hari 4 malam sampai 7 hari 6 malam: 5 hari cukup untuk satu area plus setengah hari; 7 hari bisa menginap di dua area (misalnya Ubud plus pantai) dan menambah satu hari trip ke Nusa Penida atau Lembongan. Hari tiba dan hari pulang hanya menyisakan sekitar setengah hari setelah imigrasi dan perjalanan.",
  "第一次去峇里島住哪一區？": "Menginap di area mana untuk kunjungan pertama?",
  "想逛街、吃飯、看夕陽選水明漾或庫塔；想看梯田、寺廟、做 SPA 選烏布；想住海景飯店、帶小孩選努沙杜瓦或金巴蘭；喜歡咖啡廳和衝浪選長谷。工具第 2 步會依你勾的興趣和想去的景點，列出每一區離機場多遠、附近有哪些景點，也可以按「幫我建議」自動排。": "Untuk belanja, kuliner, dan sunset pilih Seminyak atau Kuta; untuk sawah, pura, dan spa pilih Ubud; untuk hotel pemandangan laut atau bersama anak pilih Nusa Dua atau Jimbaran; untuk kafe dan surfing pilih Canggu. Langkah 2 menampilkan jarak tiap area dari bandara dan tempat menarik di sekitarnya sesuai minat kamu, atau tekan \"Sarankan untukku\" agar dipilihkan otomatis.",
  "佩尼達島、藍夢島一日遊要怎麼排？": "Bagaimana mengatur trip sehari ke Nusa Penida atau Lembongan?",
  "一日遊固定 09:00 從沙努爾碼頭開船、16:00 左右回來，船班須提早 1 小時到港口報到。住烏布或水明漾的話，當天要很早出門，工具會自動排出出門時間；不知道住哪裡時，會建議前一晚先住沙努爾。": "Trip sehari berangkat dari pelabuhan Sanur pukul 09.00 dan kembali sekitar 16.00; lapor di pelabuhan 1 jam sebelum kapal berangkat. Kalau menginap di Ubud atau Seminyak, kamu harus berangkat sangat pagi, dan perencana akan menghitung jam berangkatnya; kalau belum tahu menginap di mana, perencana menyarankan menginap di Sanur malam sebelumnya.",
  "最後一天要幾點到機場？": "Jam berapa harus tiba di bandara pada hari terakhir?",
  "國際線建議起飛前 3 小時到機場。下午或晚上的班機，工具會把「庫塔購買伴手禮」排成去機場前的最後一站；上午的班機則直接前往機場，伴手禮可以在機場買。": "Tiba di bandara 3 jam sebelum penerbangan internasional. Untuk penerbangan siang atau malam, perencana menjadikan \"Belanja oleh-oleh di Kuta\" sebagai tempat terakhir sebelum ke bandara; untuk penerbangan pagi kamu langsung ke bandara dan bisa membeli oleh-oleh di sana.",
  "步驟": "Langkah",
  "旅行資料": "Info perjalanan",
  "選擇住宿區域": "Pilih area menginap",
  "逐日行程": "Rencana harian",
  "峇里島行程規劃": "Perencana Liburan Bali",
  "先填旅行資料，再自己選要住哪幾區，最後排出每天行程。": "Isi info perjalanan, pilih area menginap, lalu dapatkan rencana untuk setiap hari.",
  "峇里島行程規劃：智慧排程、彈性調整、雨天 Plan B、旅遊記帳": "Perencana liburan Bali: jadwal pintar, mudah diubah, Plan B saat hujan, catatan pengeluaran",
  "快速上手": "Mulai cepat",
  "收起": "Sembunyikan",
  "跟誰去、去幾天": "Pergi dengan siapa, berapa hari",
  "選同行的人、日期和天數。懶得挑景點，按<b>「一鍵建議排程」</b>。": "Pilih siapa yang ikut, tanggal, dan jumlah hari. Malas memilih tempat? Tekan <b>\"Buatkan rencana\"</b>.",
  "住哪幾區": "Menginap di mana",
  "點<b>「新增」</b>加入區域。不會選，按<b>「幫我建議」</b>。": "Tekan <b>\"Tambah\"</b> untuk menambah area. Bingung? Tekan <b>\"Sarankan untukku\"</b>.",
  "每天都排好了": "Semua hari sudah terjadwal",
  "車程、用餐都算好，附雨天 Plan B。可以<b>存成 PDF</b>、<b>加入行事曆</b>。": "Waktu perjalanan dan jam makan sudah dihitung, plus Plan B saat hujan. Bisa <b>simpan sebagai PDF</b> atau <b>tambah ke kalender</b>.",
  "不喜歡就改": "Ubah yang tidak cocok",
  "按那一天的<b>「調整」</b>，刪掉、換順序或移到別天。": "Tekan <b>\"Ubah\"</b> pada suatu hari untuk menghapus, mengatur urutan, atau memindahkan tempat ke hari lain.",
  "記帳": "Catat pengeluaran",
  "根據你的行程開好帳本，按<b>「開始記帳」</b>。事先付、當場付分開記。": "Buka buku catatan dari rencanamu dengan <b>\"Catat pengeluaran\"</b>. Biaya yang sudah dibayar dan yang dibayar di tempat dicatat terpisah.",
  "已經有行程了？直接開空白帳本 →": "Sudah punya rencana? Buka buku catatan kosong →",
  "誰一起去？": "Pergi dengan siapa?",
  "出發日期（選填）": "Tanggal berangkat (opsional)",
  "出發日期已經過了，請選今天以後的日期。": "Tanggal itu sudah lewat. Pilih hari ini atau setelahnya.",
  "總天數（含搭機日）": "Total hari (termasuk hari penerbangan)",
  "少一天": "Kurangi sehari",
  "多一天": "Tambah sehari",
  "5 天 4 夜": "5 hari 4 malam",
  "抵達峇里島時段": "Jam tiba di Bali",
  "回程起飛時段": "Jam penerbangan pulang",
  "想玩什麼？（可複選）": "Mau melakukan apa? (boleh pilih beberapa)",
  "有特定想去的景點嗎？": "Ada tempat yang ingin sekali dikunjungi?",
  "可多選，排行程時會優先排進去": "Boleh pilih beberapa; akan diprioritaskan saat menyusun rencana",
  "🔥 熱門必訪快選": "🔥 Pilihan populer",
  "{id}介紹": "Tentang {id}",
  "展開": "Tampilkan",
  "個景點 ▾": "tempat ▾",
  "收起 ▴": "Sembunyikan ▴",
  "{name}介紹": "Tentang {name}",
  "套用並重新生成行程": "Terapkan dan susun ulang",
  "一鍵建議排程": "Buatkan rencana",
  "指定景點": "Pilih tempat",
  "下一步：自己選住宿區域": "Berikutnya: pilih area menginap",
  "「一鍵建議排程」直接幫你選住宿區域、排好每天行程；想先挑想玩的、想去的景點，按「指定景點」。": "\"Buatkan rencana\" memilihkan area menginap dan menyusun rencana setiap hari. Untuk memilih aktivitas dan tempat dulu, tekan \"Pilih tempat\".",
  "要住哪幾區？": "Mau menginap di area mana?",
  "點「新增」排進右邊的住宿順序。卡片上的車程是從機場到該區地標（例如水明漾 Seminyak Square、烏布皇宮）。": "Tekan \"Tambah\" untuk memasukkan area ke urutan menginap di sebelah kanan. Waktu perjalanan di kartu adalah dari bandara ke landmark area itu (misalnya Seminyak Square atau Puri Ubud).",
  "不知道怎麼選？": "Bingung memilih?",
  "依你的天數、同行者和興趣，幫你排好住宿區域與晚數，之後還能再改。": "Kami pilihkan area dan jumlah malam sesuai jumlah hari, teman perjalanan, dan minatmu. Masih bisa diubah nanti.",
  "我不會選，幫我建議": "Bingung, sarankan untukku",
  "住宿順序": "Urutan menginap",
  "重頭來過": "Mulai dari awal",
  "上一步": "Kembali",
  "排出逐日行程": "Susun rencana harian",
  "重排行程": "Susun ulang",
  "存成 PDF": "Simpan sebagai PDF",
  "加入行事曆": "Tambah ke kalender",
  "開始記帳": "Catat pengeluaran",
  "分享連結": "Bagikan tautan",
  "住宿推薦": "Tempat menginap",
  "gobaligo 整理的各區住宿攻略": "Panduan menginap gobaligo untuk tiap area",
  "一日遊和換區那天，包車最省心": "Untuk trip sehari dan hari pindah hotel, sewa mobil dengan sopir paling praktis",
  "司機全程等你，行李放車上就能邊走邊玩。": "Sopir menunggu sepanjang hari, dan koper tetap di mobil selama kamu jalan-jalan.",
  "閱讀峇里島包車攻略": "Baca panduan sewa mobil dengan sopir di Bali",
  "峇里島行程規劃常見問題": "Tanya jawab perencana liburan Bali",
  "取消": "Batal",
  "確定": "OK",
  "看攻略": "Baca panduan",
  "關閉": "Tutup",
  "午餐": "Makan siang",
  "晚餐": "Makan malam",
  "{startDate}{days} 天 {days2} 夜": "{startDate}{days} hari {days2} malam",
  "{startDate} 出發・": "Berangkat {startDate} · ",
  "{arrival}抵達・{departure}回程": "Tiba {arrival} · pulang {departure}",
  "想玩：{interests}": "Ingin: {interests}",
  "、": ", ",
  "想去：{id}": "Ingin dikunjungi: {id}",
  "{region} {nights} 晚": "{region} {nights} malam",
  "還沒選": "Belum dipilih",
  "① 旅行資料": "① Info perjalanan",
  "修改": "Ubah",
  "② 住宿區域": "② Area menginap",
  "已修改": "Diubah",
  "：第 3 步的逐日行程還是舊的，改好後按「重新生成逐日行程」更新。": ": rencana harian di langkah 3 belum diperbarui. Setelah selesai, tekan \"Susun ulang rencana harian\".",
  "取消修改": "Batalkan perubahan",
  "重新生成逐日行程": "Susun ulang rencana harian",
  "住宿區域或晚數要先調整，才能排行程": "Sesuaikan area atau jumlah malam dulu sebelum menyusun rencana",
  "已依新的資料重新生成行程": "Rencana disusun ulang dengan info baru",
  "峇里島 {days} 天 {nights} 夜": "Bali {days} hari {nights} malam",
  "填好基本資料，": "Isi info dasar,",
  "按「一鍵建議排程」直接排好每天行程，": "tekan \"Buatkan rencana\" untuk menyusun semua hari,",
  "或「指定景點」挑想去的地方。": "atau \"Pilih tempat\" untuk memilih tujuan.",
  "{days} 天要住 {nights} 晚。": "{days} hari berarti {nights} malam.",
  "選好住哪幾區、各住幾晚，": "Pilih area dan berapa malam di tiap area,",
  "不會選再按「幫我建議」。": "atau tekan \"Sarankan untukku\" kalau bingung.",
  "每天的行程都從飯店出發、": "Setiap hari dimulai dari hotel,",
  "算進車程。": "termasuk waktu perjalanan.",
  "你住的飯店以該區地標估算（例如烏布皇宮），": "Lokasi hotel diperkirakan di landmark area (misalnya Puri Ubud).",
  "可以刪除、調整順序，": "Kamu bisa menghapus atau mengatur urutan,",
  "或加入當天附近的景點。": "atau menambah tempat di sekitar rencana hari itu.",
  "{days} 天 {days2} 夜": "{days} hari {days2} malam",
  "已選 {v}": "{v} dipilih",
  "建議：{nights}。依天數、同行者與興趣排的，可以到第 2 步自己調整。": "Saran: {nights}. Berdasarkan jumlah hari, teman perjalanan, dan minat; bisa diubah di langkah 2.",
  "你想去的「{name}」要另外搭機到 Labuan Bajo，建議專程 2 天 1 夜以上，不會排進峇里島的逐日行程。": "\"{name}\" perlu penerbangan terpisah ke Labuan Bajo. Siapkan minimal 2 hari 1 malam; tidak dimasukkan ke rencana Bali.",
  "你想去的「{name}」要搭船或另外安排一日遊，排行程時會列在最上方讓你自己選哪天。": "\"{name}\" perlu naik kapal atau trip sehari terpisah. Akan ditampilkan paling atas agar kamu bisa memilih harinya.",
  "{name}（{t}）": "{name} ({t})",
  "這些想去的景點離你選的住宿區較遠（單程），要排成一日遊：{far}。想輕鬆一點可以加住那一區，或按「幫我建議」。": "Tempat-tempat ini jauh dari area menginapmu (sekali jalan), jadi akan dijadikan trip sehari: {far}. Agar lebih santai, tambah menginap di area itu atau tekan \"Sarankan untukku\".",
  "機場到沙努爾碼頭約 40 分＋快艇": "Sekitar 40 menit dari bandara ke pelabuhan Sanur + kapal cepat",
  "離機場{drive}": "Dari bandara {drive}",
  "經沙努爾碼頭搭快艇": "Kapal cepat lewat pelabuhan Sanur",
  "換區車程{drive}": "Pindah area {drive}",
  "{blurb}。適合：{goodFor}": "{blurb}. Cocok untuk: {goodFor}",
  "你想去的景點在附近（{must}）": "Tempat incaranmu di dekat sini ({must})",
  "符合你的興趣": "Sesuai minatmu",
  "✓ 已加入，住 {nights} 晚": "✓ Ditambahkan, {nights} malam",
  "{region}多住一晚": "Tambah semalam di {region}",
  "＋ 多住一晚": "+ Tambah semalam",
  "新增": "Tambah",
  "{region}住宿推薦": "Tempat menginap di {region}",
  "住宿攻略": "Panduan menginap",
  "機場 → {region}・{replace}": "Bandara → {region} · {replace}",
  "第 {from}{to} 晚{to2}": "Malam ke-{from}{to}{to2}",
  "{region}少住一晚": "Kurangi semalam di {region}",
  "{nights} 晚": "{nights} malam",
  "{region}往前": "Majukan {region}",
  "{region}往後": "Mundurkan {region}",
  "移除{region}": "Hapus {region}",
  "{region} → 機場": "{region} → bandara",
  "<p class=\"tp3-muted\">還沒選。從左邊加入住宿區域。</p>": "<p class=\"tp3-muted\">Belum ada yang dipilih. Tambahkan area dari sebelah kiri.</p>",
  "無法排": "Tidak bisa disusun",
  "注意": "Perhatian",
  "建議": "Saran",
  "攻略": "Panduan",
  "已選 {size} 區・住 {picked}/{total} 晚": "{size} area · {picked}/{total} malam",
  "還沒選・要住 {total} 晚": "Belum dipilih · perlu {total} malam",
  "食": "Makan",
  "船": "Kapal",
  "景": "Tempat",
  "佩尼達島美食": "Panduan kuliner Nusa Penida",
  "藍夢島美食": "Panduan kuliner Nusa Lembongan",
  "{region}飯店": "Hotel di {region}",
  "📍 從{region}飯店出發。車程以": "📍 Berangkat dari hotelmu di {region}. Waktu perjalanan diperkirakan dari ",
  "估算，實際依你的飯店位置": "; waktu sebenarnya tergantung lokasi hotelmu",
  "{time} 自由時間 {t}：{checkoutCar}": "{time} Waktu bebas {t}: {checkoutCar}",
  "找間咖啡店坐坐、自由逛逛": "ngopi atau jalan-jalan santai",
  "回飯店休息、整理行李": "istirahat di hotel dan berkemas",
  "可回飯店休息或自由逛逛": "istirahat di hotel atau jalan-jalan",
  "估算到{toLm}，實際依你的飯店位置": "Diperkirakan sampai {toLm}; waktu sebenarnya tergantung lokasi hotelmu",
  "<span class=\"tp3-peak\">尖峰</span>": "<span class=\"tp3-peak\">Jam sibuk</span>",
  "{time} 到港口報到、等船 {t}：船班須提早 1 小時到港口": "{time} Lapor di pelabuhan dan menunggu {t}: tiba di pelabuhan 1 jam sebelum kapal berangkat",
  "{time} 空檔 {t}：可回飯店休息或自由逛逛": "{time} Waktu kosong {t}: istirahat di hotel atau jalan-jalan",
  "{region}・停留 {t}{mealRoleOf}": "{region} · tinggal {t}{mealRoleOf}",
  "・這一站就是{mealRoleOf}": " · tempat ini sekaligus {mealRoleOf}",
  "看攻略：{foodZone}美食": "Panduan: kuliner di {foodZone}",
  "Klook 票券": "Tiket Klook",
  "移到 D{day}": "Pindah ke D{day}",
  "🕘 調整時段": "🕘 Ubah jam",
  "選一個時段，其他行程的時間和車程會自動重算：": "Pilih slot waktu; jam dan perjalanan lain dihitung ulang:",
  "（目前）": " (sekarang)",
  "這天沒有其他排得進去的時段（要符合{slots}、不影響其他景點）。可以先刪掉別的景點，或移到別天。": "Tidak ada slot lain yang muat di hari ini (harus sesuai {slots} dan tidak mengganggu tempat lain). Hapus tempat lain dulu, atau pindahkan ke hari lain.",
  "營業時間": "jam buka",
  "從 Plan B 刪除{title}": "Hapus {title} dari Plan B",
  "{title}往前": "Majukan {title}",
  "{title}往後": "Mundurkan {title}",
  "把{title}移到別天": "Pindahkan {title} ke hari lain",
  "移到…": "Pindah ke…",
  "刪除{title}": "Hapus {title}",
  "今天坐車合計約 {t}。": "Sekitar {t} di mobil hari ini.",
  "{time} 抵達機場": "{time} tiba di bandara",
  "{time} 回到飯店": "{time} kembali ke hotel",
  "出發前": "Sebelum berangkat",
  "抵達後": "Setelah tiba",
  "排在{region}退房後、出發去{region2}之前": "Setelah check-out di {region} dan sebelum berangkat ke {region2}",
  "排在抵達{region}之後": "Setelah tiba di {region}",
  "列出離這天行程{landmark}": "Tempat di sekitar rencana hari ini{landmark}, dalam ",
  "（含{landmark}）": " (termasuk {landmark})",
  "{NEARBY_MINUTES} 分鐘車程內": "{NEARBY_MINUTES} menit berkendara",
  "、還沒排進去的景點，由近到遠{list}。": " yang belum ada di rencanamu, dari yang terdekat{list}.",
  "，共 {list} 個": " — total {list}",
  "{minutes} 分": "{minutes} menit",
  "{minutes}・停留約 {t}{closeTime}": "{minutes} · tinggal sekitar {t}{closeTime}",
  "就在{fromTitle}": "Tepat di {fromTitle}",
  "離{fromTitle} {minutes} 分": "{minutes} menit dari {fromTitle}",
  "・營業 {openTime}–{closeTime}": " · buka {openTime}–{closeTime}",
  "<p>今天已經排滿了，先刪掉一個景點，這裡就會列出排得進去的。</p>": "<p>Hari ini sudah penuh. Hapus satu tempat dan yang muat akan muncul di sini.</p>",
  "<p>附近沒有還沒排進去的景點了。</p>": "<p>Tidak ada lagi tempat terdekat yang bisa ditambahkan.</p>",
  "已排在其他天的景點": "Tempat yang sudah ada di hari lain",
  "：按「移到這天」會從原本那天拿掉，排到這天。": ": \"Pindah ke hari ini\" menghapusnya dari hari semula dan menambahkannya di sini.",
  "目前在 D{day}": "Sekarang di D{day}",
  "這天排不下（只適合{slots}），先刪掉別的景點才排得進來": "Tidak muat di hari ini (hanya cocok {slots}); hapus tempat lain dulu",
  "移到這天": "Pindah ke hari ini",
  "離島日": "Hari pulau",
  "抵達日": "Hari tiba",
  "換區日": "Pindah hotel",
  "回程日": "Hari pulang",
  "一日遊": "Trip sehari",
  "{dateLabel}{spots} 個景點・{endText}": "{dateLabel}{spots} tempat · {endText}",
  "今天坐車": "Di mobil hari ini",
  "切換 D{day} 行程": "Ganti rencana D{day}",
  "☀️ 正常行程": "☀️ Rencana biasa",
  "D{day} 正常行程": "Rencana biasa D{day}",
  "✓ 調整好了": "✓ Selesai",
  "✏️ 調整這天行程<small>刪除、換順序、移到別天</small>": "✏️ Ubah hari ini<small>hapus, atur urutan, pindah ke hari lain</small>",
  "🔆☔ Plan B：躲太陽/雨天": "🔆☔ Plan B: panas atau hujan",
  "<p class=\"tp3-plan-note\">一日遊、離島日照原定行程；遇到大雨請先和業者確認是否照常出發。</p>": "<p class=\"tp3-plan-note\">Trip sehari dan hari pulau tetap sesuai rencana; saat hujan deras, pastikan ke operator apakah tetap berangkat.</p>",
  "太熱或下雨時，可以把戶外景點換成這些室內行程，由近到遠：": "Kalau terlalu panas atau hujan, ganti tempat luar ruangan dengan tempat dalam ruangan ini, dari yang terdekat:",
  "<p class=\"tp3-plan-note\">這一帶目前沒有適合的躲太陽/雨天景點。</p>": "<p class=\"tp3-plan-note\">Belum ada tempat untuk cuaca panas atau hujan di area ini.</p>",
  "今晚入住{region}": "Menginap di {region} malam ini",
  "・還沒訂飯店？看本站整理的{region}住宿": " · Belum pesan hotel? Lihat panduan menginap {region} kami",
  "離島日依快艇時間安排，不能加景點。": "Hari pulau mengikuti jadwal kapal; tidak bisa menambah tempat.",
  "新增{region}附近景點": "Tambah tempat dekat {region}",
  "{region}或{region2}": "{region} atau {region2}",
  "X-WR-CALNAME:峇里島 {days} 天 {days2} 夜": "X-WR-CALNAME:Bali {days} hari {days2} malam",
  "出發前車程：{title}・{t}{peak}": "Perjalanan sebelumnya: {title} · {t}{peak}",
  "（尖峰）": " (jam sibuk)",
  "攻略：{url}": "Panduan: {url}",
  "地圖：{v}": "Peta: {v}",
  "線上行程（可修改）：{linkNow}": "Rencana online (bisa diubah): {linkNow}",
  "行前 to do": "Persiapan sebelum berangkat",
  "{v} / {keys} 項完成": "{v} / {keys} selesai",
  "看說明": "Detail",
  "{m} / {keys} 項完成": "{m} / {keys} selesai",
  "一日遊、離島日照原定行程；遇到大雨請先和業者確認是否照常出發。": "Trip sehari dan hari pulau tetap sesuai rencana; saat hujan deras, pastikan ke operator apakah tetap berangkat.",
  "這一帶目前沒有適合的躲太陽/雨天景點。": "Belum ada tempat untuk cuaca panas atau hujan di area ini.",
  "坐車 {t}{region}": "Perjalanan {t}{region}",
  "・今晚住{region}": " · malam ini di {region}",
  "📍 Google 地圖路線": "📍 Rute Google Maps",
  "☔ Plan B：躲太陽/雨天": "☔ Plan B: panas atau hujan",
  "Go Bali Go 峇里島旅遊攻略": "Go Bali Go Panduan Wisata Bali",
  "峇里島 {days} 天 {days2} 夜": "Bali {days} hari {days2} malam",
  "住宿": "Menginap",
  "坐車合計": "Total perjalanan",
  "每天左欄是正常行程，右欄 Plan B 是太熱或下雨時可以直接換的室內行程。車程以各區地標估算（例如烏布皇宮），尖峰時段已加計，實際依飯店位置與路況。": "Setiap hari menampilkan rencana biasa di kiri dan Plan B di kanan: tempat dalam ruangan untuk ganti saat terlalu panas atau hujan. Waktu perjalanan diperkirakan dari landmark tiap area (misalnya Puri Ubud), termasuk jam sibuk; waktu sebenarnya tergantung lokasi hotel dan lalu lintas.",
  "藍色景點名稱可以點開攻略；每天的「Google 地圖路線」會從你所在的位置（飯店）帶你依序走完當天景點。": "Nama tempat berwarna biru membuka panduannya; \"Rute Google Maps\" tiap hari membawamu dari posisimu (hotel) ke semua tempat hari itu secara berurutan.",
  "掃描或點這裡": "Pindai atau ketuk di sini",
  "打開線上行程，可以繼續修改": "untuk membuka rencana online dan melanjutkan perubahan",
  "天": "Hari",
  "日期": "Tanggal",
  "行程": "Rencana",
  "今晚住": "Malam ini",
  "住宿、交通、景點、簽證，出發前看這裡": "Penginapan, transportasi, tempat wisata, visa: baca ini sebelum berangkat",
  "回首頁看更多峇里島攻略": "Panduan Bali lainnya di beranda kami",
  "這份行程由 gobaligo.id 峇里島行程規劃工具產生（{getFullYear}/{getMonth}/{getDate}）。想修改行程，到": "Rencana ini dibuat dengan perencana liburan Bali gobaligo.id ({getFullYear}/{getMonth}/{getDate}). Untuk mengubahnya, buka",
  "重新排。": " dan susun ulang.",
  "這份行程坐車合計 {t}": "Total perjalanan rencana ini: {t}",
  "其他": "Lainnya",
  "總覽": "Ringkasan",
  "峇里島住宿區域怎麼選": "Cara memilih area menginap di Bali",
  "包棟 Villa": "Vila pribadi",
  "峇里島包棟 Villa 推薦": "Rekomendasi vila pribadi di Bali",
  "{name}在": "{name} ada di dekat",
  "附近，想排進去可以：": "; untuk memasukkannya kamu bisa:",
  "幫我加一天（變 {days} 天，{stays}）": "Tambahkan sehari ({days} hari, {stays})",
  "換住宿區（{stays}）": "Ganti area menginap ({stays})",
  "你想去、但還沒排進去的景點": "Tempat incaran yang belum masuk rencana",
  "離住宿區太遠或時段排不下。選一天排進去，時間和車程會自動重算；也可以用最下面的按鈕加一天或換住宿區。": "Terlalu jauh dari area menginap atau tidak ada slot waktu. Pilih hari untuk menambahkannya dan jam serta perjalanan akan dihitung ulang, atau gunakan tombol di bawah untuk menambah hari atau ganti area menginap.",
  "・要另外搭機到 Labuan Bajo，建議專程 2 天 1 夜以上": " · perlu penerbangan terpisah ke Labuan Bajo; siapkan minimal 2 hari 1 malam",
  "・一日遊 {from}–{to}，會佔掉那一天": " · trip sehari {from}–{to}, memakan satu hari penuh",
  "・停留約 {t}{isFullDay}{closeTime}": " · tinggal sekitar {t}{isFullDay}{closeTime}",
  "（整天行程）": " (seharian)",
  "把{name}排在哪一天": "Hari untuk {name}",
  "排進去": "Tambahkan",
  "<span class=\"tp3-muted\">沒有完整的一天可以排，可回上一步多住一晚。</span>": "<span class=\"tp3-muted\">Tidak ada hari kosong; kembali selangkah dan tambah semalam.</span>",
  "第 1、2 步改過了，要用新的資料重新生成逐日行程嗎？（你對每天行程的修改會清掉）": "Kamu mengubah langkah 1 atau 2. Susun ulang rencana harian dengan info baru? (Perubahan di tiap hari akan dihapus.)",
  "建議：{nights}。依天數、同行者與興趣排的，可以再自己調整。": "Saran: {nights}. Berdasarkan jumlah hari, teman perjalanan, dan minat; masih bisa diubah.",
  "已取消修改，回到原本的行程": "Perubahan dibatalkan; kembali ke rencana semula",
  "重排會清掉目前的逐日行程，回到第 2 步重新選住宿區域，確定嗎？": "Menyusun ulang akan menghapus rencana harian saat ini dan kembali ke langkah 2 untuk memilih area menginap. Lanjutkan?",
  "已清空逐日行程，選好住宿後按「排出逐日行程」": "Rencana harian dihapus. Pilih area menginap, lalu tekan \"Susun rencana harian\"",
  "重頭來過會清掉目前的旅行資料、住宿區域和行程，確定嗎？": "Mulai dari awal akan menghapus info perjalanan, area menginap, dan rencana. Lanjutkan?",
  "已清空，可以重頭來過": "Sudah dihapus. Silakan mulai dari awal",
  "加入行事曆需要出發日期。要回第 1 步填出發日期嗎？": "Menambah ke kalender perlu tanggal berangkat. Kembali ke langkah 1 untuk mengisinya?",
  "已下載行事曆檔，打開它就能加入手機或電腦的行事曆": "File kalender sudah diunduh. Buka file itu untuk menambahkan perjalanan ke kalender ponsel atau komputer",
  "這個瀏覽器不讓網頁存資料，請先關掉無痕模式": "Browser ini tidak mengizinkan halaman menyimpan data. Matikan mode penyamaran dulu",
  "已複製分享連結（短網址）": "Tautan sudah disalin (tautan pendek)",
  "已複製分享連結": "Tautan sudah disalin",
  "複製這個連結分享給旅伴": "Salin tautan ini untuk dibagikan ke teman seperjalanan",
  "這樣調整時間對不上（營業時間或用餐時間），已維持原本的順序": "Urutan itu tidak cocok dengan jam buka atau jam makan, jadi urutan semula dipertahankan",
  "已加一天，多住{region}一晚，行程重新排好了": "Sehari ditambahkan dengan semalam lagi di {region}; rencana sudah disusun ulang",
  "已改成住{region}，行程重新排好了": "Diganti menginap di {region}; rencana sudah disusun ulang",
  "會依新的天數和住宿重新排行程，你對每天行程的修改會清掉，確定嗎？": "Rencana akan disusun ulang dengan hari dan area menginap baru, dan perubahan di tiap hari akan dihapus. Lanjutkan?",
  "D{di} 排不進 {name}（{di2}），換一天或先刪掉別的景點": "D{di} tidak muat untuk {name} ({di2}). Pilih hari lain atau hapus tempat lain dulu",
  "D{di} 改成 {name}（{from}–{to}）": "D{di} sekarang {name} ({from}–{to})",
  "已把 {name} 排進 D{di}": "{name} ditambahkan ke D{di}",
  "{name}是 {from}–{to} 的一日遊，D{di} 原本的景點會被拿掉，確定嗎？": "{name} adalah trip sehari {from}–{to}; tempat yang sudah ada di D{di} akan dihapus. Lanjutkan?",
  "這天排不進 {name}（{spot}），可以先刪掉別的景點": "{name} tidak muat di hari ini ({spot}). Hapus tempat lain dulu",
  "已把 {name} 從 D{day} 移到 D{day2}": "{name} dipindah dari D{day} ke D{day2}",
  "已加入 {name}": "{name} ditambahkan",
  "已把 {name} 改到 {time}–{time2}": "{name} dipindah ke {time}–{time2}",
  "景點": "tempat",
  "已加入 {name}，可以按「調整時段」換時間": "{name} ditambahkan. Tekan \"Ubah jam\" untuk memilih jam lain",
  "D{day} 排不進 {title}（只適合{slots}）": "D{day} tidak muat untuk {title} (hanya cocok {slots})",
  "已把 {title} 移到 D{day}": "{title} dipindah ke D{day}",
  "這天已經有叢林鞦韆，梯田樂園裡面就有鞦韆": "Hari ini sudah ada ayunan hutan, dan taman sawah itu punya ayunan sendiri",
  "這天已經有 Alas Harum 梯田樂園，裡面就有鞦韆": "Hari ini sudah ada taman sawah Alas Harum, yang punya ayunan sendiri",
  "星期{wd}公休": "tutup hari {wd}",
  "只適合{slots}": "hanya cocok {slots}",
  "找不到這個分享連結，請對方重新分享一次": "Tautan tidak ditemukan. Minta dibagikan ulang",
  "庫塔：Krisna 伴手禮店、Beachwalk、超市": "Kuta: toko oleh-oleh Krisna, Beachwalk, supermarket",
  "超市、Krisna 伴手禮店或飯店附近商店": "Supermarket, toko oleh-oleh Krisna, atau toko di dekat hotel",
  "開車到沙努爾碼頭 {t}＋快艇 {minutes} 分": "Berkendara ke pelabuhan Sanur {t} + kapal cepat {minutes} menit",
  "快艇 {minutes} 分＋沙努爾碼頭開車 {t}": "Kapal cepat {minutes} menit + berkendara dari pelabuhan Sanur {t}",
  "需搭船或飛機": "Perlu kapal atau pesawat",
  "至少選一個住宿區域。": "Pilih minimal satu area menginap.",
  "{days} 天要住 {nights} 晚，目前排了 {total} 晚。": "{days} hari berarti {nights} malam; kamu memilih {total}.",
  "科摩多島要另外搭飛機到 Labuan Bajo，建議另外排 3 天以上，不放在峇里島行程裡。": "Komodo perlu penerbangan terpisah ke Labuan Bajo. Siapkan minimal 3 hari tambahan; tidak termasuk rencana Bali.",
  "{days} 天建議最多換 {maxChanges} 次飯店，目前換 {changes} 次。每換一次大約會用掉半天在退房、搬行李和坐車。": "Untuk {days} hari kami sarankan pindah hotel paling banyak {maxChanges} kali; kamu {changes} kali. Setiap pindah memakan sekitar setengah hari untuk check-out, memindahkan koper, dan perjalanan.",
  "{region}只住 1 晚就換，等於隔天一早又要退房，實際能玩的時間只有半天。": "Menginap hanya 1 malam di {region} berarti harus check-out lagi besok paginya, jadi hanya tersisa setengah hari untuk jalan-jalan.",
  "{region}和{region2}只差 {text}，可以不用換飯店，住一區、另一區當天來回就好。": "{region} dan {region2} hanya berjarak {text}. Tidak perlu pindah hotel: menginap di satu area dan kunjungi yang lain dengan trip sehari.",
  "{region} → {region2} 車程{text}，換區那天幾乎都在車上。": "{region} → {region2} memakan {text}; hari pindah hotel akan banyak dihabiskan di mobil.",
  "{region}不一定要住：參加離島一日團（含飯店接送、來回快艇、島上包車），從南部各區當天來回就能玩到主要景點，不用拖行李搭船，也不怕快艇延誤影響換飯店。想在島上看日出日落、慢慢玩再住。": "Tidak harus menginap di {region}: tur sehari ke pulau (jemput di hotel, kapal cepat pulang-pergi, dan mobil di pulau) memungkinkanmu melihat tempat utama dalam sehari dari mana pun di selatan, tanpa membawa koper naik kapal dan tanpa risiko kapal terlambat saat pindah hotel. Menginaplah kalau ingin menikmati sunrise dan sunset di pulau dengan santai.",
  "下午抵達後還要開{drive}到{region}，帶{elderly}會很累、第一天也玩不到。可以第一晚先住庫塔、金巴蘭或沙努爾，隔天再過去。": "Setelah tiba siang hari, masih ada {drive} ke {region}. Melelahkan bila bersama {elderly}, dan hari pertama tidak banyak yang bisa dilakukan. Pertimbangkan malam pertama di Kuta, Jimbaran, atau Sanur dan lanjut besoknya.",
  "長輩": "orang tua lansia",
  "小孩": "anak-anak",
  "晚上抵達後還要開{drive}到{region}，到飯店會很晚。可以考慮第一晚先住庫塔或金巴蘭。": "Setelah tiba malam hari, masih ada {drive} ke {region}, jadi kamu akan sampai di hotel larut. Pertimbangkan malam pertama di Kuta atau Jimbaran.",
  "第一晚不能住離島，抵達當天來不及搭快艇。": "Malam pertama tidak bisa menginap di pulau; tidak sempat naik kapal di hari tiba.",
  "最後一晚不要住離島：快艇常因海況延誤，回程當天容易趕不上飛機。": "Jangan menginap di pulau pada malam terakhir: kapal cepat sering terlambat karena kondisi laut, dan kamu bisa ketinggalan pesawat.",
  "回程是上午的航班，從{region}到機場要{drive}，得清晨出發。最後一晚建議住離機場近的區域。": "Penerbanganmu pulang pagi dan {region} berjarak {drive} dari bandara, jadi harus berangkat sangat pagi. Pertimbangkan menginap dekat bandara di malam terakhir.",
  "午餐在園區內吃": "Makan siang di dalam taman",
  "在飯店附近吃": "Makan di dekat hotel",
  "在附近吃": "Makan di sekitar",
  "在努沙杜瓦的五星飯店吃晚餐": "Makan malam di hotel bintang lima di Nusa Dua",
  "{m}/{d}（{w}）": "{d}/{m} ({w})",
  "＋": " + ",
  "{area}：{names}": "{area}: {names}",
  "{name}・晚上入住{region}": "{name} · menginap di {region}",
  "入境、領行李、換錢與 SIM 卡約 1 小時": "Imigrasi, bagasi, tukar uang, dan kartu SIM: sekitar 1 jam",
  "晚上才到，今天就好好休息。": "Tiba malam, jadi istirahat saja malam ini.",
  "抵達日・{region}": "Hari tiba · {region}",
  "行李放車上，買完直接去機場": "Koper tetap di mobil; selesai belanja langsung ke bandara",
  "車程{drive}，已用尖峰時間估算": "Perjalanan {drive}, dihitung dengan jam sibuk",
  "包車的話行李整天放車上，最後在庫塔買完伴手禮直接去機場": "Dengan sopir pribadi, koper tetap di mobil seharian; setelah belanja oleh-oleh di Kuta, langsung ke bandara",
  "時間只夠在去機場的路上，到庫塔買個伴手禮。": "Hanya sempat belanja oleh-oleh di Kuta dalam perjalanan ke bandara.",
  "上午的班機，今天直接前往機場；伴手禮可以在機場買。": "Penerbangan pagi: hari ini langsung ke bandara; oleh-oleh bisa dibeli di sana.",
  "國際線建議起飛前 3 小時抵達機場": "Tiba di bandara 3 jam sebelum penerbangan internasional",
  "回程日・{region}出發": "Hari pulang · dari {region}",
  "搭快艇": "Kapal cepat",
  "{port}。海況不好會延誤，快艇票建議買有接駁的套票": "{port}. Kapal bisa terlambat saat laut berombak; beli tiket yang sudah termasuk antar-jemput",
  "海況不好會延誤，快艇票建議買有接駁的套票": "Kapal bisa terlambat saat laut berombak; beli tiket yang sudah termasuk antar-jemput",
  "離島道路顛簸、景點多要走階梯，長輩與小小孩請斟酌體力，可改為在飯店與海灘放鬆。": "Jalan di pulau bergelombang dan banyak tempat wisata punya banyak anak tangga. Lansia dan anak kecil mungkin lebih nyaman bersantai di hotel atau pantai.",
  "住在島上：島上包車或浮潛行程可以請飯店代訂": "Menginap di pulau: hotel bisa memesankan mobil atau trip snorkeling di pulau",
  "換區・{region} → {region2}": "Pindah hotel · {region} → {region2}",
  "一日遊回來，在飯店附近吃": "Pulang dari trip sehari, makan di dekat hotel",
  "今天是一日遊：從飯店到{where}單程{drive}，建議包車。": "Trip sehari hari ini: {drive} sekali jalan dari hotel ke {where}; disarankan sewa mobil dengan sopir.",
  "明天是上午的班機，伴手禮今天先買，或到機場再買。": "Penerbangan pagi besok: beli oleh-oleh hari ini, atau di bandara.",
  "會晚 {t} 到機場（國際線建議起飛前 3 小時報到），請刪掉一個景點。": "Kamu akan tiba di bandara terlambat {t} (tiba 3 jam sebelum penerbangan internasional). Hapus satu tempat.",
  "建議到達庫塔區後，再詢問司機有沒有時間": "Setelah sampai di Kuta, tanyakan ke sopir apakah masih ada waktu",
  "{name}要在 {time} 前到沙努爾碼頭報到（提早 1 小時），現在 {time2} 才到。": "{name}: lapor di pelabuhan Sanur sebelum {time} (1 jam lebih awal), tapi kamu baru tiba {time2}.",
  "{name}是 {from}–{to} 的一日遊，前面排了其他行程會趕不上，請把它排在空的一天。": "{name} adalah trip sehari {from}–{to}; tempat sebelumnya akan membuatmu terlambat. Taruh di hari yang kosong.",
  "{time} 前到沙努爾碼頭報到，{time2} 開船。{note}": "Lapor di pelabuhan Sanur sebelum {time}; kapal berangkat {time2}. {note}",
  "{name}星期{wd}公休，這天去不了，請移到別天或刪掉。": "{name} tutup hari {wd}. Pindahkan ke hari lain atau hapus.",
  "{name}營業時間 {openTime}–{closeTime}，現在 {time} 到、停留到 {time2}，不在營業時間內，請調整或刪掉。": "{name} buka {openTime}–{closeTime}, tapi kamu tiba {time} dan tinggal sampai {time2}, di luar jam buka. Sesuaikan atau hapus.",
  "{name}只適合{slots}，現在 {time} 才到，請往前移或刪掉。": "{name} hanya cocok {slots}, tapi kamu baru tiba {time}. Majukan atau hapus.",
  "飯店多半 15:00 後才能入住，先寄放行李再出門；晚上回來再辦入住": "Kebanyakan hotel baru bisa check-in setelah 15.00, jadi titipkan koper lalu jalan-jalan; check-in saat kembali malam nanti",
  "{closeTime} 關門，停留縮短為 {t}": "Tutup pukul {closeTime}; waktu tinggal dipersingkat menjadi {t}",
  "夕陽位熱門，建議 16:30 前入座；這天到得比較晚，先訂位": "Kursi sunset laris, duduk sebelum 16.30; hari ini kamu tiba lebih lambat, jadi pesan dulu",
  "夕陽位熱門，建議 16:30 前入座": "Kursi sunset laris, duduk sebelum 16.30",
  "建議 {time} 一開門就去排隊；午餐在園區內吃": "Antre saat buka pukul {time}; makan siang di dalam taman",
  "建議 {time} 一開門就去排隊": "Antre saat buka pukul {time}",
  "今天 {time} 才回到飯店，比較累，建議刪掉一個景點。": "Hari ini baru kembali ke hotel pukul {time}, cukup melelahkan. Pertimbangkan menghapus satu tempat.",
  "今天坐車合計約 {t}，建議包車。": "Sekitar {t} di mobil hari ini; disarankan sewa mobil dengan sopir.",
  "一早退房，行李寄放飯店或放包車上，從沙努爾碼頭出發": "Check-out pagi; titipkan koper di hotel atau di mobil, lalu berangkat dari pelabuhan Sanur",
  "一早退房，行李寄放飯店或放包車上。{port}": "Check-out pagi; titipkan koper di hotel atau di mobil. {port}",
  "日出": "sunrise",
  "夕陽": "sunset",
  "上午、下午": "pagi atau siang",
  "{slots}，營業 {openTime}–{closeTime}": "{slots}, buka {openTime}–{closeTime}",
  "訂飯店：{list}": "Pesan hotel: {list}",
  "住宿區域怎麼選": "Cara memilih area menginap",
  "訂快艇船票，當天提早 1 小時到港口": "Pesan tiket kapal cepat; tiba di pelabuhan 1 jam lebih awal",
  "預約一日遊：{name}": "Pesan trip sehari: {name}",
  "訂票": "Pesan",
  "先買票：{name}": "Beli tiket dulu: {name}",
  "先訂位：{name}（夕陽位熱門）": "Reservasi meja: {name} (kursi sunset laris)",
  "先訂位：{name}": "Reservasi meja: {name}",
  "訂位": "Reservasi",
  "約包車司機（每天的車程都以包車估算）": "Pesan mobil dengan sopir (semua waktu perjalanan dihitung dengan sopir)",
  "包車攻略": "Panduan sewa mobil dengan sopir",
  "確認護照效期還有 6 個月以上": "Pastikan paspor masih berlaku minimal 6 bulan",
  "申請電子落地簽 e-VOA（或到機場辦落地簽）": "Ajukan e-VOA visa on arrival online (atau buat di bandara)",
  "簽證攻略": "Panduan visa",
  "線上繳峇里島觀光稅（Love Bali）": "Bayar pungutan wisatawan Bali online (Love Bali)",
  "繳費教學": "Cara membayar",
  "線上填入境卡（All Indonesia）": "Isi kartu kedatangan online (All Indonesia)",
  "填寫教學": "Cara mengisi",
  "準備網卡或 eSIM": "Siapkan kartu SIM atau eSIM",
  "網卡比較": "Perbandingan kartu SIM",
  "換一些印尼盾現金（小店、小費用）": "Tukar sedikit uang tunai rupiah (toko kecil, tip)",
  "換匯攻略": "Panduan tukar uang",
  "進寺廟要穿過膝的長褲或裙子，可以帶紗龍": "Masuk pura wajib memakai celana atau rok di bawah lutut; bisa membawa sarung",
  "山上早晚冷，帶一件薄外套": "Pegunungan dingin di pagi dan malam hari; bawa jaket tipis",
  "泳衣、毛巾、替換衣物": "Baju renang, handuk, dan baju ganti",
  "防曬、防蚊液、轉接頭（兩孔圓形插座）": "Tabir surya, obat nyamuk, dan adaptor colokan (dua kaki bulat)",
  "行程碰到寧靜日（{date}）：全島不能出門、機場關閉，那天請留在飯店": "Perjalananmu bertepatan dengan Nyepi ({date}): semua orang tidak boleh keluar dan bandara tutup, jadi tetap di hotel hari itu",
  "寧靜日攻略": "Panduan Nyepi",
  "⚠️ 要特別注意": "⚠️ Perhatikan",
  "出發前 1 個月：預訂": "1 bulan sebelumnya: pemesanan",
  "出發前 1 週：證件與準備": "1 minggu sebelumnya: dokumen dan persiapan",
  "打包": "Berkemas",
  "抵達峇里島機場": "Tiba di bandara Bali",
  "辦理登機、起飛": "Check-in dan terbang pulang",
  "入住{region}飯店": "Check-in di hotel {region}",
  "{region}退房": "Check-out di {region}",
  "退房，行李放車上": "Check-out, koper di mobil",
  "退房，到港口報到": "Check-out, lapor di pelabuhan",
  "到{region}飯店寄放行李": "Titip koper di hotel {region}",
  "飯店休息、泳池時間": "Waktu santai di hotel dan kolam renang",
  "回飯店休息": "Kembali ke hotel untuk istirahat",
  "搭快艇回沙努爾碼頭": "Kapal cepat kembali ke pelabuhan Sanur",
  "退房，搭快艇回沙努爾碼頭": "Check-out, kapal cepat kembali ke pelabuhan Sanur",
  "前往{region}飯店": "Ke hotel di {region}",
  "回{region}飯店": "Kembali ke hotel di {region}",
  "回飯店": "Kembali ke hotel",
  "回飯店附近": "Kembali ke dekat hotel",
  "回飯店拿行李": "Kembali ke hotel ambil koper",
  "前往機場": "Ke bandara",
  "前往 {name}": "Ke {name}",
  "順路前往 {name}": "Sekalian lewat: {name}",
  "前往 {zone}": "Ke {zone}",
  "前往{zone}吃午餐": "Makan siang di {zone}",
  "前往{zone}吃晚餐": "Makan malam di {zone}",
  "步行": "Jalan kaki",
  "同區移動": "Pindah dekat di area yang sama",
  "前往庫塔買伴手禮": "Ke Kuta beli oleh-oleh",
  "退房，前往庫塔買伴手禮": "Check-out, ke Kuta beli oleh-oleh",
  "前往伴手禮店": "Ke toko oleh-oleh",
  "前往{zone}買伴手禮": "Ke {zone} beli oleh-oleh",
  "退房，前往沙努爾碼頭": "Check-out, ke pelabuhan Sanur",
  "前往沙努爾碼頭集合": "Ke titik kumpul pelabuhan Sanur",
  "{m} 分": "{m} menit",
  "{h} 小時 {r} 分": "{h} jam {r} menit",
  "{h} 小時": "{h} jam",
  "約 {normal}（尖峰 {peak}）": "sekitar {normal} (jam sibuk {peak})",
  "庫塔": "Kuta",
  "離機場最近，購物中心、海灘、平價住宿集中": "Paling dekat bandara; mal, pantai, dan penginapan murah",
  "第一晚/最後一晚、預算型、親子水上樂園": "Malam pertama atau terakhir, liburan hemat, taman air untuk keluarga",
  "水明漾": "Seminyak",
  "時髦餐廳、海灘俱樂部、夕陽與購物": "Restoran trendi, beach club, sunset, dan belanja",
  "情侶、朋友、愛吃愛逛": "Pasangan, teman, pencinta kuliner dan belanja",
  "長谷": "Canggu",
  "衝浪、咖啡廳、數位遊牧氛圍，近海神廟": "Surfing, kafe, suasana digital nomad, dekat Tanah Lot",
  "年輕族群、衝浪、瑜伽": "Anak muda, surfing, yoga",
  "金巴蘭": "Jimbaran",
  "海灘夕陽海鮮、五星海景飯店，離機場近": "Seafood sunset di pantai, hotel bintang lima pemandangan laut, dekat bandara",
  "情侶、家庭、最後一晚": "Pasangan, keluarga, malam terakhir",
  "烏魯瓦圖": "Uluwatu",
  "懸崖海景、秘境沙灘、火舞": "Pemandangan tebing, pantai tersembunyi, tari api Kecak",
  "蜜月、衝浪、海景 Villa": "Bulan madu, surfing, vila pemandangan laut",
  "努沙杜瓦": "Nusa Dua",
  "五星渡假村集中、海灘平緩、安靜安全": "Resor bintang lima, pantai tenang, sepi dan aman",
  "親子、長輩、渡假放空": "Keluarga, lansia, bersantai",
  "沙努爾": "Sanur",
  "悠閒海濱、跳島快艇碼頭所在地": "Pesisir santai, pelabuhan kapal cepat ke pulau-pulau",
  "長輩、親子、要去佩尼達/藍夢島": "Lansia, keluarga, ke Nusa Penida atau Lembongan",
  "烏布": "Ubud",
  "梯田、寺廟、叢林 Villa、SPA 與藝術": "Sawah, pura, vila di hutan, spa, dan seni",
  "第一次來必住、文化、自然": "Wajib untuk kunjungan pertama; budaya dan alam",
  "東部": "Bali Timur",
  "天空之門、恆河聖泉、潛水，離哪裡都遠": "Gerbang Surga, Tirta Gangga, menyelam; jauh dari mana-mana",
  "7 天以上、第二次來": "7 hari atau lebih, kunjungan kedua",
  "佩尼達島": "Nusa Penida",
  "惡魔的眼淚、精靈海灘，需搭快艇": "Angel's Billabong, Pantai Kelingking; perlu kapal cepat",
  "住一晚才玩得從容": "Menginap semalam agar lebih santai",
  "藍夢島/金銀島": "Nusa Lembongan / Ceningan",
  "浮潛、黃橋、悠閒小島，需搭快艇": "Snorkeling, Jembatan Kuning, pulau santai; perlu kapal cepat",
  "浮潛、想遠離人潮": "Snorkeling, menjauh dari keramaian",
  "科摩多島": "Komodo",
  "需另外搭機到 Labuan Bajo": "Perlu penerbangan terpisah ke Labuan Bajo",
  "另外安排 3 天以上": "Siapkan 3 hari tambahan atau lebih",
  "海灘放鬆": "Santai di pantai",
  "衝浪": "Surfing",
  "文化寺廟": "Budaya dan pura",
  "SPA 按摩": "Spa dan pijat",
  "美食探索": "Kuliner",
  "購物": "Belanja",
  "瑜伽靈修": "Yoga dan wellness",
  "夜生活": "Kehidupan malam",
  "親子活動": "Aktivitas anak",
  "浮潛潛水": "Snorkeling dan menyelam",
  "自然健行": "Alam dan hiking",
  "網美打卡": "Spot foto",
  "泛舟": "Arung jeram",
  "ATV 越野": "ATV",
  "海灘俱樂部": "Beach club",
  "火山健行": "Mendaki gunung berapi",
  "沙努爾碼頭 → 佩尼達島快艇": "Pelabuhan Sanur → kapal cepat ke Nusa Penida",
  "沙努爾碼頭 → 藍夢島快艇": "Pelabuhan Sanur → kapal cepat ke Nusa Lembongan",
  "佩尼達島、藍夢島船班：須提早 1 小時到港口報到": "Kapal ke Nusa Penida dan Lembongan: lapor di pelabuhan 1 jam lebih awal",
  "在表演附近吃，吃完走過去": "Makan di dekat lokasi pertunjukan, lalu jalan kaki ke sana",
  "多數飯店 15:00 後才能進房，可先寄放行李": "Kebanyakan hotel baru bisa check-in setelah 15.00; koper bisa dititipkan dulu",
  "日": "Min",
  "一": "Sen",
  "二": "Sel",
  "三": "Rab",
  "四": "Kam",
  "五": "Jum",
  "六": "Sab",
  "2027 年 3 月 8 日 06:00 到 3 月 9 日 06:00": "8 Maret 2027 pukul 06.00 sampai 9 Maret 2027 pukul 06.00",
  "機場": "Bandara",
  "北部": "Bali Utara",
  "烏魯瓦圖廟": "Pura Uluwatu",
  "烏布皇宮": "Puri Ubud",
  "濱海飯店": "Hotel tepi pantai",
  "泳池 Villa": "Vila dengan kolam renang",
  "平價飯店": "Hotel murah",
  "平價 Villa": "Vila murah",
  "美食街": "Pusat kuliner",
  "五星": "Bintang lima",
  "渡假村": "Resor",
  "樹屋竹屋": "Rumah pohon dan rumah bambu",
  "瑜伽": "Yoga",
  "頂級奢華": "Super mewah",
  "新開幕": "Baru dibuka",
  "飯店": "Hotel",
  "海景＋Villa": "Pemandangan laut + vila",
  "Villa＋渡假村": "Vila + resor",
  "懸崖 Villa": "Vila di tebing",
  "海景飯店": "Hotel pemandangan laut",
  "阿雅娜": "AYANA",
  "平價": "Hemat",
  "五星渡假村": "Resor bintang lima",
  "全包式": "All-inclusive",
  "海灘飯店": "Hotel pantai",
  "市區飯店": "Hotel di kota",
  "優缺點": "Kelebihan dan kekurangan",
  "渡假村＋Villa": "Resor + vila",
  "海景平價": "Pemandangan laut hemat",
  "全攻略": "Panduan lengkap",
  "區域攻略": "Panduan area",
  "四人房": "Kamar keluarga (4 orang)",
  "Kids Club": "Kids Club",
  "滑水道": "Seluncuran air",
  "蜜月": "Bulan madu",
  "平價精品": "Butik hemat",
  "文化": "Budaya",
  "市場": "Pasar",
  "寺廟": "Pura",
  "自然": "Alam",
  "景觀": "Pemandangan",
  "打卡": "Spot foto",
  "咖啡": "Kopi",
  "動物園": "Kebun binatang",
  "海洋公園": "Taman laut",
  "表演秀": "Pertunjukan",
  "瀑布": "Air terjun",
  "網美": "Instagramable",
  "泳池": "Kolam renang",
  "探險": "Petualangan",
  "靈修": "Wellness",
  "娛樂": "Hiburan",
  "美食": "Kuliner",
  "SPA": "Spa",
  "村落": "Desa",
  "農場": "Peternakan",
  "漂流": "Tubing",
  "動物": "Hewan",
  "水上樂園": "Taman air",
  "海龜": "Penyu",
  "夜遊": "Wisata malam",
  "主題樂園": "Taman hiburan",
  "VR娛樂": "Permainan VR",
  "下午茶": "Afternoon tea",
  "活動": "Aktivitas",
  "餐廳": "Restoran",
  "摩天輪": "Bianglala",
  "Puppy Yoga": "Puppy Yoga",
  "健身療癒": "Klub wellness",
  "Rock Bar": "Rock Bar",
  "海鮮": "Seafood",
  "Go Kart": "Go-kart",
  "騎駱駝": "Naik unta",
  "火舞": "Tari api",
  "騎行": "Bersepeda",
  "秘境": "Tempat tersembunyi",
  "滑翔翼": "Paralayang",
  "觀光": "Wisata",
  "吃到飽": "Prasmanan",
  "水上活動": "Olahraga air",
  "表演": "Pertunjukan",
  "浮潛": "Snorkeling",
  "自行車": "Bersepeda",
  "釣魚": "Memancing",
  "攀岩": "Panjat tebing",
  "ATV": "ATV",
  "火山": "Gunung berapi",
  // ── 旅遊記帳 ──
  "峇里島旅遊記帳": "Catatan Pengeluaran Liburan Bali",
  "記帳需要開啟瀏覽器的 JavaScript。": "Catatan pengeluaran perlu JavaScript aktif di browser.",
  "雲端的帳本已經被刪除，這台裝置上的還在": "Salinan di cloud sudah dihapus; yang ada di perangkat ini masih ada",
  "同步中…": "Menyinkronkan…",
  "沒有網路，連線後自動同步": "Tidak ada internet; akan disinkronkan saat kembali online",
  "暫時連不上，稍後自動再試": "Tidak bisa terhubung sekarang; akan dicoba lagi sebentar lagi",
  "已同步": "Tersinkron",
  "代碼是 12 個英文字母和數字": "Kodenya 12 huruf dan angka",
  "連不上網路，請稍後再試": "Tidak bisa terhubung. Coba lagi nanti",
  "找不到這個代碼，請再核對一次": "Kode tidak ditemukan. Periksa lagi",
  "暫時連不上，請稍後再試": "Tidak bisa terhubung sekarang. Coba lagi nanti",
  "這本帳的資料讀不出來": "Data buku catatan ini tidak bisa dibaca",
  "已打開同步的帳本": "Buku catatan yang disinkronkan sudah dibuka",
  "會帶入你排好的 {days} 天行程，每個項目填上金額就好。": "Rencana {days} harimu akan dimasukkan; tinggal isi nominalnya.",
  "事先付的、當場付的分開記，自動換算印尼盾。沒有網路也能記。": "Biaya yang dibayar di muka dan di tempat dicatat terpisah dan otomatis dikonversi ke rupiah. Bisa dipakai tanpa internet.",
  "你平常用哪種錢？": "Biasanya pakai mata uang apa?",
  "只用印尼盾，不用換算": "Rupiah saja, tanpa konversi",
  "等於多少印尼盾？": "setara berapa rupiah?",
  "去幾天": "Berapa hari",
  "輸入同步代碼": "Masukkan kode sinkron",
  "先排行程，再帶進來": "Susun rencana dulu, lalu masukkan",
  "<button type=\"button\" class=\"tb-link\" data-act=\"setup-cancel\">取消</button>": "<button type=\"button\" class=\"tb-link\" data-act=\"setup-cancel\">Batal</button>",
  "正在查今天的匯率…": "Mencari kurs hari ini…",
  "{date} 的市場參考匯率。可以改成你實際換到的匯率。": "Kurs acuan pasar tanggal {date}. Ubah ke kurs yang benar-benar kamu dapat.",
  "查不到匯率，請自己填，之後可以改。": "Kurs tidak ditemukan. Isi sendiri; bisa diubah nanti.",
  "<span class=\"a none\">填金額</span>": "<span class=\"a none\">Isi nominal</span>",
  "<span class=\"tb-tag pre\">事先已付</span>": "<span class=\"tb-tag pre\">Sudah dibayar di muka</span>",
  "<span class=\"tb-tag spot\">當場付</span>": "<span class=\"tb-tag spot\">Dibayar di tempat</span>",
  "還要付 {home}": "Masih harus bayar {home}",
  "預估・事先付": "Perkiraan · bayar di muka",
  "預估・當場付": "Perkiraan · bayar di tempat",
  "{title}攻略": "Panduan {title}",
  "<p class=\"tb-empty\">這天還沒有項目</p>": "<p class=\"tb-empty\">Belum ada item di hari ini</p>",
  "<span class=\"d off\">出發前</span><h2>機票、證件、保險</h2>": "<span class=\"d off\">Sebelum berangkat</span><h2>Tiket pesawat, dokumen, asuransi</h2>",
  "今天　": "Hari ini · ",
  "<span class=\"d off\">其他</span><h2>已不在行程裡的帳</h2>": "<span class=\"d off\">Lainnya</span><h2>Sudah tidak ada di rencana</h2>",
  "{days} 天": "{days} hari",
  "設定": "Pengaturan",
  "<button type=\"button\" class=\"tb-sync\" data-act=\"sync-open\"><span>帳只存在這台裝置。開啟同步，換手機也看得到。</span><b>開啟同步</b></button>": "<button type=\"button\" class=\"tb-sync\" data-act=\"sync-open\"><span>Buku ini hanya ada di perangkat ini. Aktifkan sinkron agar bisa dilihat di ponsel baru juga.</span><b>Aktifkan sinkron</b></button>",
  "已經花了": "Sudah dikeluarkan",
  "約 {IDR}": "sekitar {IDR}",
  "加上預估共 {home}": "{home} termasuk perkiraan",
  "事先已付款": "Dibayar di muka",
  "當場付款": "Dibayar di tempat",
  "還要付": "Masih harus bayar",
  "到當地還要付約": "Masih harus dibayar di sana: sekitar",
  "{home}，換錢可以抓這個數。": "{home}, jumlah yang pas untuk ditukar.",
  "（{x}）": " ({x})",
  "只看{rest}": "Hanya {rest}",
  "還要付的": "yang masih harus dibayar",
  "看全部": "Lihat semua",
  "<p class=\"tb-empty\">這裡還沒有帳。</p>": "<p class=\"tb-empty\">Belum ada catatan di sini.</p>",
  "＋ 記一筆": "+ Catat pengeluaran",
  "要把行程帶進哪本帳？": "Rencana ini mau dimasukkan ke buku catatan yang mana?",
  "你剛從行程規劃帶來 {days} 天的行程。更新行程時，已經記過的帳都會留著。": "Kamu baru membawa rencana {days} hari dari perencana liburan. Memperbarui rencana tetap menyimpan semua yang sudah dicatat.",
  "更新「{name}」的行程": "Perbarui rencana di \"{name}\"",
  "開一本新的帳": "Buka buku catatan baru",
  "先不要帶入": "Jangan masukkan dulu",
  "幣別": "Mata uang",
  "補上 000": "Tambah 000",
  "修改這筆付款": "Ubah pembayaran ini",
  "付了多少？": "Berapa yang dibayar?",
  "付款方式": "Cara bayar",
  "誰付的": "Dibayar oleh",
  "可以不填": "Opsional",
  "付款日期": "Tanggal bayar",
  "記一筆": "Catat pengeluaran",
  "項目": "Item",
  "例如：椰子水、小費": "Misalnya: air kelapa, tip",
  "哪一天": "Hari ke berapa",
  "類別": "Kategori",
  "實際付款": "Pembayaran",
  "事先已付": "Sudah dibayar di muka",
  "當場付": "Dibayar di tempat",
  "刪除": "Hapus",
  "＋ 再記一筆付款（尾款、加購）": "+ Catat pembayaran lain (pelunasan, tambahan)",
  "預估金額（還沒付也能先填）": "Perkiraan (bisa diisi sebelum bayar)",
  "預估多少？": "Perkiraan berapa?",
  "打算事先付": "Rencana bayar di muka",
  "打算當場付": "Rencana bayar di tempat",
  "打算什麼時候付": "Kapan rencana bayar?",
  "已經付清，沒有尾款": "Sudah lunas, tidak ada sisa",
  "<button type=\"button\" class=\"tb-btn danger\" data-act=\"item-del\">移除</button>": "<button type=\"button\" class=\"tb-btn danger\" data-act=\"item-del\">Hapus</button>",
  "儲存": "Simpan",
  "看不懂這個金額，請只填數字，例如 350,000": "Nominal tidak terbaca. Isi angka saja, misalnya 350.000",
  "請填金額；要拿掉這筆，請按上面的「刪除」": "Isi nominal; untuk menghapus pembayaran ini, tekan \"Hapus\" di atas",
  "請填金額": "Isi nominal",
  "已記下 {cur}": "Tercatat {cur}",
  "已儲存": "Tersimpan",
  "開啟同步": "Aktifkan sinkron",
  "會產生一組代碼。在另一台手機或電腦輸入代碼，就能打開同一本帳，旅伴也可以一起記。": "Kamu akan mendapat kode. Masukkan di ponsel atau komputer lain untuk membuka buku catatan yang sama; teman seperjalanan juga bisa ikut mencatat.",
  "不用註冊。拿到代碼的人都能看、也能改這本帳，請只給一起旅行的人。帳會存在 gobaligo.id 的伺服器，兩年沒有更新就自動刪除，你也可以隨時刪除。": "Tidak perlu akun. Siapa pun yang punya kode bisa melihat dan mengubah buku ini, jadi bagikan hanya ke teman seperjalanan. Buku disimpan di server gobaligo.id dan otomatis dihapus setelah dua tahun tanpa pembaruan; kamu juga bisa menghapusnya kapan saja.",
  "我已經有代碼": "Saya sudah punya kode",
  "同步代碼": "Kode sinkron",
  "在另一台裝置掃 QR code，或輸入代碼": "Pindai kode QR di perangkat lain, atau masukkan kodenya",
  "複製連結": "Salin tautan",
  "拿到代碼的人都能看、也能改。把代碼存起來，換手機時用得到。": "Siapa pun yang punya kode bisa melihat dan mengubah. Simpan kodenya; diperlukan saat ganti ponsel.",
  "這台裝置停止同步": "Hentikan sinkron di perangkat ini",
  "刪除雲端上的帳本": "Hapus salinan di cloud",
  "兩個動作都會保留這台裝置上的帳。": "Keduanya tetap menyimpan buku catatan di perangkat ini.",
  "12 碼代碼": "Kode 12 karakter",
  "打開帳本": "Buka buku catatan",
  "帳本名稱": "Nama buku",
  "出發日期": "Tanggal berangkat",
  "天數": "Jumlah hari",
  "1 {name}等於多少印尼盾？": "1 {name} setara berapa rupiah?",
  "只影響之後記的帳和預估，已經付的照當時的匯率。": "Hanya berlaku untuk catatan dan perkiraan berikutnya; pembayaran sebelumnya tetap memakai kurs saat itu.",
  "用今天的參考匯率": "Pakai kurs acuan hari ini",
  "儲存設定": "Simpan pengaturan",
  "匯出 Excel 可開的 CSV": "Ekspor CSV (bisa dibuka di Excel)",
  "所有帳本": "Semua buku catatan",
  "（使用中）": " (sedang dipakai)",
  "打開": "Buka",
  "貨幣在開帳本時選定。要換貨幣，請開一本新的。": "Mata uang dipilih saat membuka buku. Untuk menggantinya, buka buku baru.",
  "選錯貨幣？還沒記帳，直接開一本新的就好。": "Salah pilih mata uang? Kamu belum mencatat apa pun, jadi buka buku baru saja.",
  "復原": "Urungkan",
  "已刪除這筆付款": "Pembayaran dihapus",
  "已移除": "Dihapus",
  "查不到匯率，請稍後再試": "Kurs tidak ditemukan. Coba lagi nanti",
  "確定刪除？": "Yakin hapus?",
  "已從這台裝置刪除": "Dihapus dari perangkat ini",
  "行程已更新，記過的帳都還在": "Rencana diperbarui; semua yang sudah dicatat tetap ada",
  "開啟中…": "Mengaktifkan…",
  "暫時開不了，請稍後再試": "Belum bisa diaktifkan sekarang. Coba lagi nanti",
  "現在沒有網路，連線後再開": "Tidak ada internet; aktifkan setelah terhubung",
  "已複製": "Tersalin",
  "複製這個連結": "Salin tautan ini",
  "確定停止？代碼請先存好": "Yakin hentikan? Simpan kodenya dulu",
  "這台裝置已停止同步": "Sinkron di perangkat ini dihentikan",
  "確定刪除？其他裝置會停止同步": "Yakin hapus? Perangkat lain akan berhenti sinkron",
  "已刪除雲端上的帳本": "Salinan di cloud dihapus",
  "刪除失敗，請確認網路後再試一次": "Gagal menghapus. Periksa koneksi lalu coba lagi",
  "請填 1 單位換多少印尼盾": "Isi 1 unit setara berapa rupiah",
  "請填大於 0 的數字": "Isi angka lebih dari 0",
  "{hotelRegion}住宿 {nights} 晚": "Menginap di {hotelRegion}, {nights} malam",
  "交通（包車、叫車）": "Transportasi (sopir pribadi, ojek/taksi online)",
  "船票": "Tiket kapal",
  "機票、船票": "Tiket pesawat dan kapal",
  "機票": "Tiket pesawat",
  "簽證、觀光稅": "Visa dan pungutan wisatawan",
  "網卡": "Kartu SIM",
  "旅遊保險": "Asuransi perjalanan",
  "峇里島旅行": "Liburan Bali",
  "未命名": "Tanpa nama",
  "日程": "Hari",
  "狀態": "Status",
  "金額": "Nominal",
  "折合{name}": "Dalam {name}",
  "匯率": "Kurs",
  "已不在行程裡": "Sudah tidak ada di rencana",
  "已付": "Sudah dibayar",
  "預估未付": "Perkiraan, belum dibayar",
  "事先付": "Bayar di muka",
  "新台幣": "Dolar Taiwan",
  "人民幣": "Yuan Tiongkok",
  "港幣": "Dolar Hong Kong",
  "新加坡幣": "Dolar Singapura",
  "馬來西亞令吉": "Ringgit Malaysia",
  "日圓": "Yen Jepang",
  "澳幣": "Dolar Australia",
  "美元": "Dolar AS",
  "印尼盾": "Rupiah",
  "門票活動": "Tiket dan aktivitas",
  "餐飲": "Makan dan minum",
  "交通": "Transportasi",
  "行前準備": "Persiapan",
  "出發日碰到寧靜日（{date}）：機場關閉，飛機不能降落，請改出發日期。": "Hari kedatangan Anda jatuh pada Nyepi ({date}): bandara tutup dan pesawat tidak bisa mendarat. Silakan ganti tanggal berangkat.",
  "回程日碰到寧靜日（{date}）：機場關閉，飛機不能起飛，請改回程日期。": "Hari kepulangan Anda jatuh pada Nyepi ({date}): bandara tutup dan pesawat tidak bisa terbang. Silakan ganti tanggal pulang.",
  "第 {n} 天寧靜日不能開車換飯店：請調整住宿，讓前一區多住一晚或少住一晚。": "Hari ke-{n} adalah Nyepi, jadi tidak bisa pindah hotel dengan mobil. Atur ulang menginap agar area pertama satu malam lebih lama atau lebih singkat.",
  "第 {n} 天是寧靜日（{date}）：全島停擺，那天會排成整天留在飯店。": "Hari ke-{n} adalah Nyepi ({date}): seluruh pulau berhenti beraktivitas, jadi hari itu direncanakan seharian di hotel.",
  "寧靜日・整天留在飯店": "Nyepi: seharian di hotel",
  "06:00 起 24 小時全島不能出門，飯店可以照常使用，晚上要拉上窗簾、不開大燈": "Mulai pukul 06.00 selama 24 jam tidak boleh keluar. Fasilitas hotel tetap bisa dipakai; malam hari tutup tirai dan jangan nyalakan lampu terang.",
  "在飯店裡吃（寧靜日飯店會供餐）": "Makan di hotel (hotel menyediakan makanan saat Nyepi)",
  "寧靜日（Nyepi）全島停擺：機場關閉、不能上街，也不能開車，請提前把要買的東西買好。": "Saat Nyepi seluruh pulau berhenti: bandara tutup, tidak boleh keluar atau berkendara. Beli semua kebutuhan sebelumnya.",
  "今晚是寧靜日前夕，各村有 Ogoh-ogoh 遊行，值得一看；部分道路管制，車程可能變長。明天整天不能出門，要買的東西今天先買好。": "Malam ini malam Pengerupukan, ada pawai Ogoh-ogoh di tiap desa yang layak ditonton. Beberapa jalan ditutup, jadi perjalanan bisa lebih lama. Besok seharian tidak boleh keluar, jadi beli kebutuhan hari ini.",
  "寧靜日：整天留在飯店": "Nyepi: seharian di hotel",
  "<p class=\"tp3-plan-note\">寧靜日整天留在飯店，不用 Plan B。</p>": "<p class=\"tp3-plan-note\">Saat Nyepi seharian di hotel, jadi tidak perlu Plan B.</p>",
  "寧靜日全島不能出門，這天不能加景點。": "Saat Nyepi tidak boleh keluar, jadi tidak bisa menambah tempat di hari ini.",
  "2028 年 3 月 26 日 06:00 到 3 月 27 日 06:00": "26 Maret 2028 pukul 06.00 sampai 27 Maret 2028 pukul 06.00",
  "2029 年 3 月 15 日 06:00 到 3 月 16 日 06:00": "15 Maret 2029 pukul 06.00 sampai 16 Maret 2029 pukul 06.00",
  "2030 年 3 月 5 日 06:00 到 3 月 6 日 06:00": "5 Maret 2030 pukul 06.00 sampai 6 Maret 2030 pukul 06.00",
  "2031 年 3 月 24 日 06:00 到 3 月 25 日 06:00": "24 Maret 2031 pukul 06.00 sampai 25 Maret 2031 pukul 06.00",
  "2032 年 3 月 12 日 06:00 到 3 月 13 日 06:00": "12 Maret 2032 pukul 06.00 sampai 13 Maret 2032 pukul 06.00",
  "填資料時哪裡卡住、哪個選項看不懂？": "Ada isian yang bikin macet atau pilihan yang membingungkan?",
  "住宿區域好選嗎？車程跟你實際跑過的差多少？": "Mudah memilih area? Apakah waktu tempuhnya sesuai pengalamanmu?",
  "這份行程會不會太趕、順序順不順？": "Apakah rencana ini terlalu padat? Urutannya sudah pas?",
  "公測中，想聽你的意見": "Versi beta: kami ingin dengar pendapatmu",
  "到討論區留言": "Balas di forum kami (berbahasa Mandarin)",
  "大家的公測回饋": "Masukan versi beta",
  "來自峇里島討論區的最新留言，大約每 30 分鐘更新。": "Balasan terbaru dari forum Bali kami, diperbarui sekitar tiap 30 menit.",
  "看整串討論、留言": "Baca diskusi dan balas",
};

/** 景點名稱、備註（鍵＝景點 id，行尾註解是繁中名稱，方便搜尋）。站長手動維護：後台新增景點後補一行；沒翻譯的備註在這個語言不顯示 */
export const SPOTS: Record<string, { name?: string; notes?: string }> = {
  "souvenir": { name: "Belanja oleh-oleh" }, // 伴手禮採買
  "u_palace": { name: "Puri Ubud", notes: "Gratis dikunjungi siang hari; pertunjukan tari tradisional Bali berbayar di malam hari" }, // 烏布皇宮
  "u_market": { name: "Pasar Ubud" }, // 烏布市場 Ubud Art Market
  "u_tirta": { name: "Pura Tirta Empul", notes: "Pura suci dengan kolam penyucian: patuhi aturan berpakaian dan tata krama, dan hati-hati lantai licin di tepi kolam" }, // 聖泉寺
  "u_monkey": { name: "Monkey Forest Ubud", notes: "Banyak monyet berkeliaran bebas. Jangan memberi makan, menyentuh, atau menatap mereka. Pikirkan lagi sebelum membawa anak kecil!" }, // 聖猴森林
  "u_terraces": { name: "Sawah Terasering Ubud" }, // 烏布梯田
  "u_skywalk": { name: "Ubud Skywalk" }, // 烏布天空步道
  "u_coffee": { name: "Kopi pemandangan gunung", notes: "Pegunungan lebih dingin di pagi dan malam hari; bawa jaket tipis dan jaga barang bawaan" }, // 火山咖啡
  "u_zoo": { name: "Taman Safari Bali", notes: "Taman luar ruangan yang luas dengan matahari terik: pakai sepatu nyaman dan baju yang menyerap keringat, gunakan tabir surya dan minum air" }, // 峇里島野生動物園 Taman Safari
  "u_marine": { name: "Marine Safari", notes: "Taman bertema kehidupan laut dan berbagai pengalaman; siapkan setengah hari" }, // 海洋公園 Marine Safari
  "u_varuna": { name: "Teater akuarium Varuna", notes: "Pertunjukan teater bertema bawah laut sekaligus makan malam" }, // Varuna 水族劇場
  "u_waterfall": { name: "Air Terjun Kanto Lampo", notes: "Jalan setapak, tangga, dan batu di sekitar air terjun dan kolam bisa basah atau berlumut" }, // Kanto Lampo 瀑布
  "u_fairy": { name: "Taman Dedari", notes: "Di jam ramai atau untuk makan, pastikan reservasi dan tempat duduk ke pengelola dulu" }, // 仙女園 Taman Dedari
  "u_junglepool": { name: "Wanna Jungle Pool & Bar Ubud", notes: "Pool bar tiga tingkat di dalam resor, dengan kolam berliku, area bersantai, dan makanan ringan; cocok untuk bersantai dengan pemandangan lembah hutan" }, // 烏布叢林泳池俱樂部 Wanna Jungle Pool & Bar
  "u_jeep": { name: "Jip sunrise gunung berapi" }, // 日出火山吉普車
  "u_sunsetjeep": { name: "Jip sunset" }, // 日落吉普車
  "u_singing": { name: "Terapi suara singing bowl", notes: "Sesi singing bowl yang selaras dengan energi alam untuk relaksasi tubuh dan pikiran" }, // 頌缽音療
  "u_swing": { name: "Ayunan hutan" }, // 叢林鞦韆
  "u_mario": { name: "Go-kart hutan" }, // 叢林瑪利歐賽車
  "su_food": { name: "Kuliner Ubud" }, // 想吃烏布美食
  "u_spa": { name: "Spa di Ubud" }, // 烏布SPA
  "u_penglipuran": { name: "Desa adat Penglipuran" }, // Penglipuran 傳統村落
  "u_farmhouse": { name: "Bali Farm House", notes: "Mirip peternakan di pegunungan Alpen" }, // Bali Farm House
  "u_cave_rafting": { name: "River tubing gua", notes: "Aktivitas luar ruangan untuk keluarga dan lansia yang kuat naik tangga" }, // River Tubing 洞穴漂流河
  "su_bird_park": { name: "Bali Bird Park", notes: "Taman burung Bali" }, // Bali Bird Park
  "su_reptile_park": { name: "Bali Reptile Park", notes: "Taman reptil Bali" }, // Bali Reptile Park
  "rafting": { name: "Arung jeram", notes: "Arung jeram" }, // Rafting
  "atv": { name: "ATV", notes: "Off-road menembus hutan" }, // ATV
  "k_surf": { name: "Belajar surfing di Pantai Kuta" }, // 庫塔海灘學衝浪
  "k_waterbom": { name: "Waterbom", notes: "Makanan dan beberapa layanan di dalam dibayar dengan gelang tahan air Splash Band yang diisi saldo; sisa saldo dikembalikan saat keluar. Sewa loker untuk barang berharga." }, // Waterbom 水上樂園
  "k_beachwalk": { name: "Beachwalk", notes: "Jalan di depan satu arah dan macet sejak sore; untuk Grab atau Gojek, gunakan titik jemput resmi mal dan siapkan waktu ekstra." }, // Beachwalk 購物中心
  "k_turtle": { name: "Pusat konservasi penyu" }, // 海龜中心
  "k_beerbus": { name: "Bus bir Kuta", notes: "Minuman sepuasnya dan camilan di bus; minum secukupnya dan ikuti aturan keselamatan dari staf" }, // 庫塔啤酒巴士
  "k_food": { name: "Kuliner Kuta" }, // 庫塔美食
  "k_spa": { name: "Spa dan pijat", notes: "Spa populer perlu reservasi" }, // SPA按摩
  "k_trans": { name: "Trans Studio Bali", notes: "Pertunjukan langsung ada di jam tertentu; cek jadwal hari itu dan wahana yang sedang dirawat saat tiba." }, // Trans Studio Bali
  "k_vr": { name: "Zone Out VR", notes: "Tutup istirahat pukul 14.00–17.00 setiap Sabtu; perhatikan untuk rencana sore akhir pekan" }, // Zone Out VR遊樂場
  "k_azul": { name: "Afternoon tea di Azul Beach Club" }, // Azul Beach Club下午茶
  "se_daytour": { name: "Tur sehari Seminyak", notes: "Jelajahi Seminyak dalam sehari" }, // 水明漾一日遊
  "se_food": { name: "Kuliner Seminyak" }, // 水明漾美食
  "se_club": { name: "5 klub malam terbaik Seminyak" }, // 水明漾五大夜店
  "se_spa": { name: "Spa dan pijat" }, // SPA按摩
  "se_shooter": { name: "Shooter Bali", notes: "Lebih sepi dan santai saat baru buka siang hari, lebih ramai malam dan akhir pekan. Jl. Petitenget padat dari sore sampai larut malam, jadi siapkan waktu ekstra." }, // Shooter Bali
  "se_mookiland": { name: "Mookiland Park", notes: "Tiket biasanya sekali masuk tanpa masuk ulang; anak wajib didampingi orang dewasa dan mengikuti aturan usia serta keselamatan tiap wahana. Jalan Kerobokan ke Seminyak atau Canggu macet di jam sibuk, jadi siapkan waktu ekstra." }, // Mookiland Park
  "se_horse": { name: "Berkuda di pantai", notes: "Kandang kuda tutup setiap Minggu; atur jadwal akhir pekan" }, // 沙灘騎馬
  "se_eatstreet": { name: "Eat Street" }, // 美食一條街
  "se_sunset": { name: "Restoran sunset tepi laut" }, // 夕陽海景餐廳
  "cg_tanah": { name: "Pura Tanah Lot", notes: "Bersiaplah macet pergi-pulang saat sunset" }, // 海神廟（Tanah Lot）
  "cg_labrisa": { name: "Restoran La Brisa", notes: "Beach club yang ramai dengan kolam renang, akses pantai, dan restoran" }, // La Brisa 最美餐廳
  "cg_horse": { name: "Berkuda di pantai", notes: "Pasang WhatsApp sebelum berangkat; operator dan sopir biasanya mengonfirmasi jam jemput dan detail lewat WhatsApp sehari sebelumnya" }, // 沙灘騎馬
  "cg_surf": { name: "Surfing di Canggu", notes: "Pastikan jam sesi dan pasang surut hari itu ke instruktur atau toko surfing sebelumnya" }, // 長谷衝浪
  "cg_spa": { name: "Spa dan pijat", notes: "Reservasi lebih awal saat musim ramai atau malam hari saat hujan" }, // SPA按摩
  "cg_beachclub": { name: "Beach club" }, // 海灘俱樂部
  "cg_market": { name: "Belanja dan pasar akhir pekan", notes: "Harga awal di lapak biasanya tinggi, dan sebagian barang adalah barang grosir umum, bukan merek lokal; bandingkan harga dan tawar sedikit untuk perhiasan atau pakaian" }, // 購物/假日市集
  "cg_wheel": { name: "Bianglala The Wheel", notes: "Ketinggian dan angin laut berpengaruh; bisa ditutup saat hujan atau angin kencang" }, // The Wheel 摩天輪
  "cg_kids": { name: "Mookiland Park untuk anak", notes: "Salah satu taman bermain anak terbesar di Bali. Water Zone baru dibuka pada 2026 dengan tiga area sesuai usia, semua termasuk dalam satu tiket" }, // Mookiland Park 親子樂園
  "cg_food": { name: "Kuliner dan kafe" }, // 美食/咖啡廳
  "cg_spa2": { name: "Spa" }, // 享受SPA
  "cg_puppyyoga": { name: "Puppy Yoga", notes: "Tutup setiap Rabu dan hanya buka sampai 14.00 pada hari Minggu; kuota terbatas, jadi pesan online dan cek jam sesi" }, // Puppy Yoga
  "cg_holywings": { name: "Holywings Wellness Club", notes: "Untuk kelas panas atau area pemulihan panas-dingin, bawa baju ganti, baju renang atau handuk, dan cukup air minum" }, // Holywings Wellness Club
  "ji_gwk": { name: "Taman Budaya GWK", notes: "Taman sangat luas dengan banyak jalan kaki di area terbuka dan matahari terik di siang hari: pakai sepatu nyaman dan baju yang menyerap keringat, bawa tabir surya, topi, perlengkapan hujan, dan air minum (shuttle di dalam taman mungkin tersedia)" }, // 神鷹文化廣場（GWK）
  "ji_rockbar": { name: "Rock Bar (reservasi dulu)", notes: "Di jam ramai bisa antre shuttle atau kereta miring menuju bar; datang lebih awal untuk sunset dan cek akses non-tamu, minimum belanja tempat duduk, dan aturan berpakaian" }, // 預約 Rock Bar
  "ji_seafood": { name: "Restoran seafood sunset", notes: "Datang lebih awal atau reservasi untuk meja depan menghadap laut saat sunset" }, // 夕陽海鮮餐廳
  "ji_shopping": { name: "Belanja di Samasta Lifestyle Village", notes: "Mal semi terbuka yang panas di siang hari dan lebih nyaman di sore-malam; berteduh di toko atau lorong beratap saat hujan badai sore" }, // Samasta Lifestyle Village 逛街
  "ji_annspa": { name: "ANN SPA (ulasan bintang lima, pemilik asal Taiwan)", notes: "Reservasi lebih awal di jam ramai untuk memastikan perawatan dan jamnya, agar tidak menunggu lama atau kehabisan slot" }, // 台灣老闆娘五星好評 ANN SPA
  "ji_spa": { name: "Spa dan pijat lainnya" }, // 其他SPA按摩
  "ji_samasta": { name: "Iga babi Wahaha", notes: "Jaringan restoran iga babi paling terkenal di Bali. Bersiap antre di jam makan ramai (ada pengunjung yang menunggu sekitar 30 menit); hindari jam sibuk atau pastikan tempat duduk lebih dulu" }, // Wahaha 豬肋排用餐
  "ji_gokart": { name: "Go-kart", notes: "Beberapa tikungan bisa licin dan tikungan tajam cukup menantang; jangan melebihi kemampuan dan ikuti instruksi keselamatan staf. Pakai sepatu tertutup dan baju nyaman, gunakan tabir surya dan minum air" }, // 玩Go Cart
  "ji_beachclub": { name: "Azure Beach Club & Restaurant Jimbaran", notes: "Reservasi beach club populer lebih awal untuk sunset atau akhir pekan" }, // Azure beach club & restaurant Jimbaran
  "ji_camel": { name: "Naik kuda atau unta di pantai", notes: "Hanya buka pukul 08.00–11.00 dan 16.00–19.00. Sore hari ada angin laut dan cahaya sunset; pesan lebih awal untuk jam ramai atau rombongan dan pastikan titik kumpulnya" }, // 沙灘騎馬/騎駱駝
  "ji_hightea": { name: "Afternoon tea mewah", notes: "Tempat afternoon tea sering punya aturan berpakaian (misalnya casual chic, tanpa sandal jepit; cek aturan di tempat)" }, // 超五星下午茶
  "ul_temple": { name: "Pura Uluwatu", notes: "Banyak monyet liar di sini yang terkenal suka merebut kacamata hitam, topi, tas, dan barang kecil. Simpan barang bawaan, jangan membawa makanan atau kantong plastik, dan jaga jarak dari monyet" }, // 烏魯瓦圖廟
  "ul_kecak": { name: "Tari api Kecak", notes: "Tiket masuk pura dan tiket pertunjukan Kecak biasanya dijual terpisah; membeli online mengurangi antrean, dan datang lebih awal untuk kursi tengah yang bagus" }, // 震撼火舞（Kecak）
  "ul_oneeighty": { name: "Kolam tebing Oneeighty", notes: "Biasanya perlu reservasi; pesan lebih awal lagi untuk akhir pekan dan jam ramai" }, // Oneeighty 懸崖泳池
  "ul_highway": { name: "Jalan tebing Tanah Barak" }, // 藍色/斷崖公路(Tanah Barak Cliff)
  "ul_beach": { name: "Pantai tersembunyi" }, // 秘境沙灘探索
  "ul_paraglide": { name: "Paralayang", notes: "Paralayang sangat bergantung pada angin dan cuaca, dan bisa ditunda atau dibatalkan saat kondisi buruk" }, // 玩滑翔翼
  "ul_vw": { name: "Tur VW kap terbuka", notes: "Mobil klasik terbuka atau semi terbuka berarti banyak sinar matahari dan angin laut; pakai tabir surya, topi, dan kacamata hitam" }, // VW敞篷車觀光
  "ul_surf": { name: "Kelas surfing" }, // 衝浪課程
  "ul_spa": { name: "Spa dan pijat" }, // SPA按摩
  "ul_beachclub": { name: "Beach club" }, // 海灘俱樂部
  "ul_food": { name: "Rekomendasi kuliner" }, // 美食推薦
  "ul_kidsrest": { name: "Restoran ramah anak" }, // 親子餐廳
  "ul_puppyyoga": { name: "Puppy Yoga" }, // Puppy Yoga
  "nd_buffet": { name: "Prasmanan bintang lima" }, // 五星餐廳吃到飽
  "nd_lobster": { name: "Seafood Mr Lobster", notes: "Untuk jam makan malam ramai atau rombongan, reservasi lebih awal lewat WhatsApp atau LINE; bisa juga tanya menu rahasia, ruang privat ber-AC, serta layanan jemput atau antar makanan di sekitar Nusa Dua dan semenanjung selatan" }, // 龍蝦先生海鮮大餐
  "nd_bali_collection": { name: "Belanja di Bali Collection", notes: "Mal semi terbuka dengan taman, panas dan lembap di jalur luar ruangan pada siang hari; beberapa restoran dan toko bisa antre di jam ramai" }, // Bali Collection 購物
  "nd_watersport": { name: "Benoa Watersport", notes: "Pesan online agar tidak kena harga mahal di lokasi" }, // 南灣水上活動
  "nd_devdan": { name: "Devdan Show", notes: "Pesan kursi lebih awal di tanggal ramai atau saat rombongan agar mendapat pandangan lebih baik" }, // Devdan Show 天譚秀
  "nd_spa": { name: "Spa dan pijat" }, // SPA按摩
  "nd_snorkel": { name: "Snorkeling (anak)" }, // （兒童）浮潛
  "sa_icon": { name: "Icon Bali Mall", notes: "Mal besar yang memadukan belanja, kuliner, dan jalur tepi pantai" }, // Icon Bali 購物中心
  "sa_cycling": { name: "Tur sepeda listrik desa Sanur", notes: "Bersepeda listrik dengan pemandu melewati desa Bali asli dan pasar tradisional" }, // 沙努爾鄉村電動自行車之旅自行車
  "sa_turtle": { name: "Pusat konservasi penyu" }, // 海龜中心
  "sa_fishing": { name: "Memancing di laut" }, // 出海釣魚
  "sa_aerox": { name: "Taman bermain AeroXSpace", notes: "Taman bermain dalam ruangan bertema luar angkasa yang sangat besar" }, // AeroXSpace 室內遊樂場
  "sa_climbing": { name: "Panjat Clip'n'Climb", notes: "Panjat tebing dalam ruangan dan tantangan seru untuk segala usia" }, // Clip'n'Climb 攀岩
  "sa_spa": { name: "Spa dan pijat" }, // SPA按摩
  "sa_snorkel": { name: "Snorkeling lepas pantai", notes: "Spot snorkeling 10 menit naik kapal dari Sanur; 1,5 jam bersama ikan warna-warni, terumbu karang, dan lorong bawah laut" }, // 離岸浮潛
  "sa_marine": { name: "Bali Exotic Marine Park", notes: "Taman laut dekat Sanur, terkenal dengan pengalaman berinteraksi langsung dengan lumba-lumba di air" }, // Bali Exotic Marine Park
  "sa_biggarden": { name: "Big Garden Corner", notes: "Patung batu, taman, spot foto, taman bermain, dan restoran di satu tempat" }, // Big Garden Corner
  "sa_food": { name: "Kuliner Sanur" }, // 沙努爾美食
  "sa_spa2": { name: "Spa di Sanur" }, // 沙努爾SPA
  "sa_sira": { name: "Sira Village Outlet", notes: "Premium outlet baru di Pulau Serangan" }, // Sira Village Outlet
  "np_snorkel": { name: "Trip sehari snorkeling Nusa Penida", notes: "Perlu kapal cepat; siapkan sehari penuh. Lihat panduan island hopping kami" }, // 佩尼達浮潛一日遊
  "np_tour": { name: "Trip sehari wisata Nusa Penida", notes: "Ikut tur sehari ke pulau (jemput di hotel, kapal cepat pulang-pergi, mobil di pulau), jadi tidak perlu beli tiket kapal atau mencari sopir; Angel's Billabong dan Kelingking bisa dikunjungi dalam sehari" }, // 佩尼達景點一日遊
  "nl_tour": { name: "Trip sehari Nusa Lembongan", notes: "Perlu kapal cepat; siapkan sehari penuh" }, // 藍夢島一日遊
  "eb_lempuyang": { name: "Gerbang Surga Lempuyang", notes: "Harus berangkat pagi dan antre lama" }, // 天空之門 Lempuyang
  "eb_tirta": { name: "Taman Tirta Gangga" }, // 恆河聖泉 Tirta Gangga
  "volcano": { name: "Mendaki gunung berapi", notes: "Pendakian sunrise Gunung Batur, berangkat dini hari" }, // 火山健行
  "ko_tour": { name: "Island hopping Komodo", notes: "Terbang ke Labuan Bajo; siapkan perjalanan terpisah 3 hari atau lebih" }, // 科摩多島跳島行程
  "x_mxbaabjn": { name: "Naik kapal dari pelabuhan Sanur" }, // 沙努爾港口搭船
  "x_mxjyd3ek": { name: "Monumen Bom Bali (Ground Zero)" }, // 炸彈紀念碑 (Ground Zero)
  "x_mxjyhk03": { name: "Kelenteng", notes: "Gangnya sempit, jadi mobil mungkin menurunkan di ujung jalan dan kamu berjalan kaki; siapkan waktu ekstra." }, // 中式廟宇
  "x_mxjymhbv": { name: "5GX Bali", notes: "Akselerasi dan gaya G yang kuat tidak cocok untuk ibu hamil, penderita penyakit jantung atau tekanan darah tinggi, epilepsi, masalah leher atau punggung serius, atau yang baru operasi; pertimbangkan baik-baik jika takut ketinggian atau mudah pusing, dan jangan makan terlalu kenyang sebelum naik" }, // 5GX Bali
  "x_mxjyqxgf": { name: "Bali Ice Skating Arena", notes: "Arena es dingin dan lembap: pakai celana panjang, kaus kaki panjang, dan baju hangat (bawa kaus kaki tebal atau jaket tipis) agar tidak kedinginan atau lecet di pergelangan kaki. Pemula dan keluarga perlu memperhatikan jarak dengan pemain lain dan risiko jatuh." }, // Bali Ice Skating Arena 室內溜冰
  "x_mxjyvl57": { name: "KOKOLOKO: keliling dunia di taman bermain dalam ruangan", notes: "Akhir pekan ramai, jadi masuk biasanya per slot 2 jam; bisa membayar untuk menambah waktu sesuai aturan tempat" }, // KOKOLOKO：在庫塔室內環遊 6 大城市
  "x_mxjz9rjb": { name: "Clubbing di Sky Garden", notes: "Jl. Legian masih ramai orang dan kendaraan hingga larut malam" }, // 夜店狂歡 Sky Garden
  "x_mxk01bim": { name: "Pet Nirvana", notes: "Rakun dan hewan lain mungkin punya waktu istirahat setiap 3 jam, jadi hormati jam istirahatnya dan kunjungi area lain; selalu ikuti arahan staf, dan yang alergi hewan sebaiknya tidak masuk area interaksi." }, // Pet Nirvana 寵物天堂與毛小孩療癒互動
  "x_mxk06igk": { name: "Clubbing", notes: "Jam buka tiap klub berbeda" }, // 夜店狂歡
  "x_mxk3tgoo": { name: "Kelas memasak" }, // 美食烹飪課
  "x_mxkil75l": { name: "Galeri seni", notes: "Jaga jarak dari lukisan; kalau ingin membeli, pastikan ukurannya dan cara membawanya pulang" }, // 逛藝廊
  "x_mxkj1ord": { name: "Belanja di Seminyak Square / Seminyak Village", notes: "Jalan utama Seminyak ramai dan macet dari sore sampai malam; siapkan waktu ekstra" }, // 購物 Seminyak Square/Seminyak Village
  "x_mxkjkur2": { name: "Surfing di Seminyak", notes: "Pastikan jam sesi dan pasang surut hari itu ke instruktur atau toko surfing sebelumnya" }, // 水明漾衝浪
  "x_mxkketvz": { name: "Atlas Beach Fest", notes: "Sebagian tiket masuk umum bisa dipakai untuk makanan dan minuman; daybed dan area VIP biasanya ada minimum belanja" }, // Atlas Beach Fest
  "x_mxkki0qd": { name: "Finns Beach Club", notes: "Masuk umum biasanya tanpa biaya tetap, tetapi daybed dan cabana punya minimum belanja yang berbeda menurut musim dan jam; sangat ramai saat sunset dan jam sibuk" }, // Finns Beach Club
  "x_mxkklq25": { name: "Beach club Café del Mar", notes: "Masuk umum dan sebagian area tepi kolam mungkin tanpa biaya atau minimum belanja, tetapi daybed di tepi kolam biasanya ada; cek dan pesan lebih awal" }, // Cafe del Mar 海灘俱樂部
  "x_mxkkqkyz": { name: "Atlas Super Club", notes: "Saat jam klub ada batas usia masuk (21+ untuk sebagian acara atau area); bawa kartu identitas yang berlaku" }, // Atlas Super Club 夜店
  "x_mxkm0354": { name: "Belanja di Canggu", notes: "Beberapa tempat belanja terkenal; ketuk \"Panduan\" untuk detailnya" }, // 長谷購物
  "x_mxkm7d6o": { name: "Kelas yoga", notes: "Matras, alat bantu, air minum, dan handuk disediakan. Bahasa Inggris dasar sudah cukup untuk mengikuti kelas" }, // 瑜珈課程
  "x_mxkmaz22": { name: "Kelas memasak atau kerajinan", notes: "Pastikan jadwal kelas dan pesan lebih awal" }, // 烹飪課/手工藝課
  "x_mxknrstn": { name: "Jagung bakar di Pantai Jimbaran", notes: "Pedagang memanggang dan mengoles bumbu langsung, biasanya manis, gurih, atau pedas; tanyakan rasa dan harga sebelum memesan dan bawa uang rupiah pecahan kecil." }, // 金巴蘭海灘烤玉米
  "x_mxoajaef": { name: "Naik unta di pantai", notes: "Pesan online lebih awal untuk jam ramai dan sesi sunset; kuota terbatas" }, // 沙灘騎駱駝
  "x_mxoao3fk": { name: "Restoran Tionghoa Wanaku", notes: "Di lantai atas mal Sidewalk Jimbaran; setelah makan siang mudah lanjut ke AYANA atau Uluwatu" }, // Wanaku 中式料理
  "x_mxobhj7i": { name: "Pantai Suluban (pantai tersembunyi)", notes: "Harus menuruni banyak anak tangga dan melewati gua batu serta celah sempit di antara batu besar; saat pasang sebagian jalur atau pantai bisa tergenang. Tidak cocok untuk kereta bayi atau yang sulit berjalan" }, // Suluban Beach秘境沙灘
  "x_mxobkxcz": { name: "Pantai Padang Padang (pantai tersembunyi)", notes: "Biasanya dikunjungi siang hari; pantai menyempit saat pasang, jadi datang siang hari dan cek jadwal pasang surut" }, // Padang Padang Beach 秘境沙灘
  "x_mxoboio9": { name: "Pantai Green Bowl (pantai tersembunyi)", notes: "Banyak anak tangga menuruni tebing dan naik lagi saat kembali, cukup berat untuk lutut dan stamina. Tidak cocok untuk kereta bayi atau yang sulit berjalan; pakai sepatu yang kokoh" }, // Green Bowl Beach 秘境沙灘
  "x_mxoc4clp": { name: "Balangan Viewpoint", notes: "Sekitar 30 menit untuk foto dan pemandangan; 1 sampai 1,5 jam jika menunggu sunset atau mampir ke pantai atau kafe di bawah" }, // Balangan Viewpoint
  "x_mxpq99y3": { name: "Beach club Manarai Beach House", notes: "Tempat tepi pantai bernuansa beach club dengan kolam renang dan restoran, cocok untuk menikmati angin laut, minum, makan, atau bersantai di pantai pada siang hari. Untuk tempat duduk tertentu, kursi santai di tepi kolam, atau jam makan ramai, reservasi lewat kanal resmi atau telepon" }, // Manarai Beach House 海灘俱樂部
  "x_mxpqredu": { name: "Golf", notes: "Pesan ruang VIP atau VVIP, kelas, atau jam ramai lebih awal, atau pastikan slot yang tersedia lewat WhatsApp atau kanal resmi" }, // 打高爾夫球
  "x_mxpqx7ab": { name: "Piasan Restaurant", notes: "Restoran modern yang bergaya di Kayu Manis Nusa Dua dengan masakan Italia tradisional; cocok untuk makan siang, makan malam, atau makan bersama di sekitar kawasan resor" }, // Piasan Restaurant
  "x_mxpr35r5": { name: "Prasmanan bintang lima Mulia", notes: "Sering disebut prasmanan sepuasnya terbaik di Bali" }, // Mulia 五星自助餐
  "x_mxpr8eds": { name: "Makan di The Ritz-Carlton", notes: "Tiga pengalaman bersantap berkesan: afternoon tea yang elegan, restoran Bejana di atas tebing, dan restoran panggang di pantai" }, // 五星麗思卡爾頓酒店用餐
  "x_mxprckd1": { name: "Makan malam di gua Samabe", notes: "Kuota tergantung resor dan perlu dipesan lebih awal" }, // 海灘洞穴晚餐 Samabe Cave Dining
  "x_mxpri1vo": { name: "Makan di restoran bawah laut Koral, Kempinski", notes: "Pesan lebih awal dan pastikan menu serta jam makan hari itu" }, // 凱賓斯基飯店 Koral 海底餐廳用餐
  "x_mxprlq5r": { name: "Restoran tebing Canna Bali", notes: "Tempat tepi pantai yang memadukan restoran dengan suasana beach club dan resor" }, // Canna Bali的懸崖餐廳
  "x_mxprqszo": { name: "Kelas memasak Dapur Bali", notes: "Sekolah memasak yang memadukan masakan lokal dan budaya; cocok untuk pengalaman setengah hari di sekitar Nusa Dua atau mengenal kuliner Bali" }, // Dapur Bali 烹飪課程
  "x_mxprud5y": { name: "Kekeb Cooking Class", notes: "Sekolah memasak praktik yang fokus pada masakan lokal; cocok untuk pengalaman budaya setengah hari atau mengenal cita rasa tradisional" }, // Kekeb Cooking Class
  "x_mxpry635": { name: "Canna Beach Club", notes: "Beach club dan restoran untuk menikmati laut, makan, minum, dan bersantai di tepi pantai dari siang hingga malam" }, // Canna Beach Club
  "x_mxps1fn1": { name: "Memancing di laut", notes: "Sewa kapal memancing setengah hari atau sehari penuh; siapkan sekitar 4 sampai 8 jam termasuk naik kapal, menuju spot memancing, dan kembali" }, // 出海釣魚
  "x_mxps573r": { name: "Berenang dengan lumba-lumba di Bali Exotic Marine Park", notes: "Untuk jam ramai atau pengalaman tertentu, hubungi dulu untuk memastikan sesi dan reservasi" }, // Bali Exotic Marine Park 與海豚共舞
  "x_mxps9te2": { name: "Kelas membuat perhiasan perak", notes: "Workshop berjalan per slot waktu yang dipesan; hubungi lebih awal untuk memastikan sesi yang tersedia" }, // 銀飾製作課程
  "x_mxq83vbv": { name: "Pesiar pinisi di Danau Batur", notes: "Pemandangan danau vulkanik, pertunjukan legenda lokal, dan naik kapal sekaligus. Kintamani berada di dataran tinggi dengan angin danau dan cuaca yang mudah berubah" }, // 巴杜爾湖皇家松根遊輪體驗
  "x_mxq89fc6": { name: "Pemandian air panas Danau Batur", notes: "Kolam air panas, glamping, dan aktivitas luar ruangan di suasana tenang dengan pemandangan gunung dan danau." }, // 巴杜爾湖畔泡溫泉
  "x_mxq8h3ee": { name: "Air Terjun Tegenungan", notes: "Air terjun dikelilingi hutan tropis, dicapai dengan menuruni dan menaiki tangga. Ada area dangkal untuk bermain air di bawah air terjun" }, // Tegenungan Waterfall
  "x_mxq8mk2e": { name: "Omma Day Club dengan pemandangan air terjun", notes: "Pemandangan alam dengan suasana day club, cocok untuk bersantai, berenang, dan makan di siang hari. Lansia bisa naik lift sampai ke air terjun" }, // Omma Dayclub賞瀑布
  "x_mxqbezhn": { name: "Air Terjun Tukad Cepung", notes: "Air terjun unik yang dicapai lewat jalan setapak di hutan, dengan air yang mengalir dari celah batu dan mulut gua, sering disinari berkas cahaya matahari" }, // Tukad Cepung 瀑布
  "x_mxqbucyt": { name: "Pura Ulun Danu Beratan", notes: "Jadikan rute sehari tersendiri atau berangkat pagi, dengan waktu perjalanan yang longgar" }, // 水神廟 Ulun Danu Beratan Temple
  "x_mxqc039m": { name: "Pesiar sunset setengah hari", notes: "Pesiar sunset dari sore hingga 20.45 menyusuri pantai Bali; hiburan yang berbeda untuk lansia" }, // 郵輪半日海上行程 Sunset Cruise
  "x_mxr60ier": { name: "Hard Rock Cafe", notes: "Burger dan hidangan klasik Amerika dalam suasana meriah; cocok jika suka tempat bertema musik dan makan santai" }, // Hard Rock Cafe
  "x_mxr63b55": { name: "Bene Italian Kitchen", notes: "Masakan Italia dekat Pantai Kuta; mudah dipadukan dengan jalan-jalan di pantai, belanja, atau malam yang santai" }, // Bene Italian Kitchen
  "x_mxr6akqh": { name: "Bale Udang Mang Engking (saung di kolam)", notes: "Masakan Indonesia disajikan di saung di atas kolam ikan. Anak-anak bisa memberi makan ikan" }, // Bale Udang Mang Engking 發呆亭
  "x_mxr6fq3r": { name: "Bebek Tepi Sawah", notes: "Nasi bebek terkenal di Bali, di lantai dua Beachwalk Shopping Center" }, // Bebek Tepi Sawah
  "x_mxr75d96": { name: "Jamie Oliver Kitchen", notes: "Jaringan restoran Italia milik chef Inggris Jamie Oliver di Indonesia" }, // Jamie Oliver Kitchen
  "x_mxr79teg": { name: "Temple by Ginger Moon", notes: "Restoran tersembunyi di taman pura yang megah, memadukan tradisi dan gaya modern; bukan sekadar tempat makan tetapi juga cara menikmati budaya Bali." }, // Temple by Ginger Moon
  "x_mxr7dlwb": { name: "TAKE Authentic Japanese Cuisine", notes: "Masakan Jepang, sashimi, dan seafood di ruang makan bernuansa bambu" }, // TAKE Authentic Japanese Cuisine
  "x_mxr7mig3": { name: "Jackson Lily's by Ginger Moon", notes: "Masakan rumahan internasional, anggur, dan koktail di ruang bergaya industrial. Chef Dean Keddell terkenal dengan masakan fusion Timur-Barat yang kreatif" }, // Jackson Lily's by Ginger Moon
  "x_mxr7rl6u": { name: "Moonlite Kitchen & Bar", notes: "Tempat di atap dengan suasana santai, cocok untuk sunset, makan, atau minum di Seminyak dari sore hingga malam" }, // Moonlite Kitchen & Bar
  "x_mxr7w22i": { name: "Hinotori All You Can Eat", notes: "90 menit nigiri, sushi roll, dan yakitori sepuasnya" }, // Hinotori All You Can Eat
  "x_mxr8euxa": { name: "Wahaha Pork Ribs", notes: "Iga babi bumbu barbeku, kaki babi, dan aneka panggangan, di Jalan Sunset Road" }, // Wahaha Pork Ribs
  "x_mxr8iejz": { name: "Iga babi Naughty Nuri's", notes: "Terkenal dengan iga babi, koktail, tempat duduk teras, dan interior sederhana" }, // Naughty Nuris豬肋排
  "x_mxr8nqob": { name: "Restoran panggang Shichirin", notes: "Restoran Jepang yang elegan dengan beragam hidangan klasik, dari sushi hingga panggangan" }, // Shichirin 燒烤餐廳
  "x_mxr8qtqc": { name: "Seasalt Seminyak", notes: "Seafood tepi pantai, ditambah afternoon tea, makan saat sunset, dan brunch hari Minggu" }, // Seasalt Seminyak
  "x_mxr8urlo": { name: "Restoran pantai Blue 9 Beach (B9B)", notes: "B9B adalah salah satu bar dan restoran pantai terpopuler di Pantai Seminyak, cocok untuk pencinta sunset dan musik!" }, // Blue 9 Beach（B9B）沙灘餐廳
  "x_mxr8ztni": { name: "Restoran kolam tepi pantai SugarSand", notes: "Bersantai di tepi kolam infinity yang memukau sambil menikmati matahari Bali" }, // SugarSand海濱泳池餐廳
  "x_mxr93nu8": { name: "BKeto Seminyak", notes: "Nikmati hidangan lezat di BKeto Seminyak, dengan kelas membuat kue Bali atau makan malam romantis bersama orang tersayang" }, // BKeto Seminyak
  "x_mxr9f2yz": { name: "The Plantation Grill Seminyak", notes: "The Plantation Grill di hotel mewah Double Six menawarkan pengalaman bersantap berkesan, baik untuk makan malam sunset yang seru maupun fine dining" }, // The Plantation Grill Seminyak
  "x_mxr9jpxx": { name: "Breeze by The Samaya Seminyak", notes: "Di tepi pantai yang menawan dengan pemandangan laut luas dan sunset romantis; cocok untuk kencan dan perayaan istimewa" }, // Breeze by The Samaya Seminyak
  "x_mxrk4n2m": { name: "Makan di Fork Bali", notes: "Steakhouse panggangan kayu 24 jam dengan pemandangan sunset" }, // Fork Bali 用餐
  "x_mxtvz17w": { name: "Pura Taman Saraswati", notes: "Pura yang terkenal dengan jalan setapak di kolam teratai dan arsitektur Hindu berukir halus; mudah dipadukan dengan jalan-jalan di pusat Ubud, pasar, atau afternoon tea" }, // 烏布水皇宮
  "x_mxtw2qnm": { name: "Pertunjukan malam di Pura Taman Saraswati", notes: "Pertunjukan mulai pukul 19.30 setiap malam (Jumat libur); tiket sekitar Rp100.000 di loket" }, // 烏布水皇宮夜間表演
  "x_mxtw6dl2": { name: "Café Lotus, Pura Taman Saraswati", notes: "Tempat singgah untuk makan siang, minum teh, atau makan malam setelah berjalan-jalan di pusat Ubud dan mengunjungi pura" }, // 烏布水皇宮 The Cafe Lotus
  "x_mxu41crs": { name: "Shotgun Social Bali", notes: "Ruang sosial dengan restoran, kafe, taman bermain luar ruangan, dan bar; cocok untuk keluarga dan makan santai" }, // Shotgun Social Bali
  "x_mxu56ado": { name: "Naik unta di Pantai Sanur", notes: "Naik unta menyusuri pantai dan berfoto eksotis bersama unta. Tersedia sesi sunrise dan sunset; cocok untuk pasangan, keluarga, atau yang mencari aktivitas unik" }, // 沙努爾沙灘騎駱駝
  "x_mxu5riym": { name: "Byrd House Bali / Kids Club", notes: "Tempat makan dan bersantai dekat tepi pantai; mudah dipadukan dengan jalan-jalan di pantai, brunch, atau makan malam" }, // Byrd House Bali/Kids Club
  "x_mxu5wlbu": { name: "Lamis Resto", notes: "Seluruh Lamis Resto adalah taman bermain berukuran sedang, dengan banyak wahana dan halaman rumput luas untuk anak-anak" }, // Lamis Resto
  "x_mxu6fc6b": { name: "Cat Cafe & Cat Boarding Sanur", notes: "Kafe kucing dengan layanan penitipan kucing; cocok untuk istirahat sebentar di sela aktivitas pantai atau bersama anak" }, // Cat Cafe & Cat Boarding Sanur
  "x_mxu6iq6j": { name: "Kidz Cafe Sanur", notes: "Restoran dengan area bermain anak; cocok untuk makan, istirahat, atau membiarkan anak bermain di siang hari" }, // Kidz Cafe Sanur
  "x_mxu6nj5y": { name: "Massimo Italian Restaurant", notes: "Restoran Italia yang terkenal dengan antrean gelato, makanannya juga enak dan terjangkau! Pesan lebih awal di jam ramai" }, // Massimo Italian Restaurant
  "x_mxu6uold": { name: "Cheeky Monkeys", notes: "Lebih seperti pusat belajar dan penitipan anak kecil; jika ingin ke sini, perhatikan hanya buka pada siang hari kerja" }, // Cheeky Monkeys
  "x_mxu6zq1p": { name: "COSTA Beach Restaurant", notes: "Restoran populer menghadap laut dengan masakan Mediterania dan Italia: pemandangan luar biasa, piza panggang kayu, dan pasta buatan sendiri, serta terkenal dengan fasilitas bermain yang sangat ramah anak." }, // COSTA Beach Restaurant
  "x_mxu8ydqz": { name: "Makan malam budaya di Tugu Canggu", notes: "Pertunjukan tari budaya Bali di Hotel Tugu Bali setiap Kamis" }, // Tugu Canggu五星飯店文化晚宴
  "x_mxu96lhf": { name: "Berkuda di pantai", notes: "Pengalaman berkuda di sepanjang pantai yang tak terlupakan" }, // 沙灘騎馬
  "x_mxu9d602": { name: "ATV pantai", notes: "Pengalaman naik ATV terbaik di pantai" }, // 海灘ATV
  "x_mxu9naib": { name: "Mai Main Playground", notes: "Ada restoran di dalam taman bermain, jadi orang tua bisa makan dengan nyaman sambil mengawasi anak" }, // Mai Main Playground 親子樂園
  "x_mxu9tkjr": { name: "Magic Garden", notes: "Taman keluarga yang fokus pada edukasi alam; anak-anak bisa mengenal tanaman, serangga, dan tur ekologi berpemandu di siang hari" }, // Magic Garden
  "x_mxu9z3cq": { name: "Aurora Media Park", notes: "Ikon baru yang memadukan alam dan media interaktif di kawasan kreatif Nuanu, Tabanan: jalur hutan terbuka sepanjang 1 km dengan cahaya dan suara imersif berbasis AI" }, // Aurora Media Park
  "x_mxua4f36": { name: "Pacha Alpaca", notes: "Anak-anak bisa berinteraksi dekat dengan alpaka yang jinak dan lucu, serta belajar dari pemandu dan staf; wisata alam yang edukatif" }, // Pacha Alpaca 羊駝互動
  "x_mxuauhmv": { name: "Luna Beach Club", notes: "Bar di tepi tebing dengan kolam infinity bercahaya yang bisa dicapai lewat seluncuran dari kolam atas. Malam hari berubah menjadi tempat hiburan malam yang meriah dengan DJ, koktail, dan angin laut, populer untuk swafoto VIP." }, // Luna Beach Club
  "x_mxub7j1n": { name: "Nuanu Creative City", notes: "Panduan lengkap puluhan tempat di Nuanu Creative City" }, // Nuanu Creative City
  "x_mxuht5v8": { name: "Tari api malam di Puri Ubud", notes: "Hanya satu pertunjukan, setiap Kamis malam" }, // 烏布皇宮夜間火舞表演
  "x_mxuhwn1j": { name: "Belanja di Ubud: 5 pasar seni" },
  "x_mxui3hhh": { name: "Taman sawah Alas Harum", notes: "Ayunan dan foto sawah terasering; wajib dikunjungi di Ubud" }, // Alas Harum 梯田樂園
  "x_mxuikkje": { name: "Ritual penyucian di Air Terjun Taman Beji Griya", notes: "Air terjun suci untuk pengalaman penyucian diri" }, // Taman Beji Griya Waterfall 淨化儀式
  "x_mxuishwv": { name: "Tur bersepeda", notes: "Bersepeda menurun dari Ubud: gunung berapi, sawah terasering, dan hutan" }, // Cycling Tour
  "x_mxv7djp8": { name: "Workshop di Ubud", notes: "Kelas praktik membuat perhiasan perak, batik, keramik, dan ukiran kayu" }, // Ubud Workshop
  "x_mxv7guh5": { name: "Kelas memasak di Ubud", notes: "Kelas memasak di Ubud: belanja di pasar, belajar teknik memasak, praktik langsung, dan mencicipi hasilnya" }, // Ubud Cooking Class
  "x_mxv7kry9": { name: "Yoga retreat", notes: "Ikuti instruktur yoga melalui peregangan dan pernapasan yang tenang; merawat tubuh sekaligus pikiran" }, // Yoga Retreat
  "x_mxv8wqs4": { name: "D'Tukad River Club", notes: "Day club di puncak air terjun" }, // D’Tukad River Club
  "x_mxva1475": { name: "Wanna Gangga Pool & Bar", notes: "Pool club baru dengan pemandangan indah di samping Taman Tirta Gangga, Bali Timur" }, // Wanna Gangga Pool & Bar
  "x_mxva6yfe": { name: "Cretya Ubud", notes: "Day club mewah dengan kolam tiga tingkat yang unik menghadap sawah hijau" }, // Cretya Ubud
  "x_mxvatwl9": { name: "Taman air panas Toya Devasya", notes: "Taman air panas yang terkenal dengan mata air panas alami, seluncuran, dan pemandangan danau" }, // Toya Devasya溫泉水上樂園
  "x_mxvb097x": { name: "Pura Besakih", notes: "Pura Besakih adalah pura Hindu terbesar dan tersuci di Bali, di lereng Gunung Agung" }, // Pura Besakih 百沙基母廟
  "x_mxvb5r0k": { name: "Taman Ujung", notes: "Istana air kuno dengan danau dan pemandangan gunung" }, // Ujung Water Palace 烏戎水宮
  "x_mxvbb6p6": { name: "Spot foto Lahangan Sweet", notes: "Pemandangan 360 derajat, dengan punggungan Gunung Agung sejajar mata" }, // Lahangan Sweet 拍美照
  "x_mxvbj7g8": { name: "Menyelam di Tulamben", notes: "Bangkai kapal USAT Liberty di Tulamben adalah spot menyelam terkenal di dunia, dengan kedalaman sedang dan jarak pandang bagus" }, // 土蘭奔水肺潛水
  "x_mxvbnqd0": { name: "Snorkeling di Amed", notes: "Teluk Jemeluk di Amed adalah spot snorkeling populer: tidak perlu kapal, cukup masuk dari pantai untuk melihat terumbu karang dan ikan tropis" }, // Amed 浮潛
  "x_mxvbxpz4": { name: "Sunset Point Amed Bali", notes: "Tempat terbaik menikmati sunset di balik gunung berapi di pantai timur" }, // Sunset Point Amed Bali
  "x_mxvc119r": { name: "Rekomendasi kuliner Amed", notes: "10 restoran di Amed" }, // Amed 美食推薦
  "x_mxvd2mwk": { name: "Bali Family Hangout", notes: "Taman bermain terbuka yang lengkap: restoran terbuka, menu beragam, area bermain anak, kolam renang, dan bak pasir" }, // Bali Family Hangout 親子同樂
  "x_mxvd9bx8": { name: "Jungle Fish Pool & Restaurant", notes: "Ambil foto layak Instagram di kolam infinity yang ikonis" }, // Jungle Fish Pool & Restaurant 親子同樂
  "x_mxvde90w": { name: "Titi Batu Ubud Club", notes: "Tempat ramah keluarga dengan beragam aktivitas luar ruangan" }, // Titi Batu Ubud Club
  "x_mxveqen3": { name: "Ubud Puppy Yoga", notes: "Kelas yoga yang menghangatkan hati dikelilingi anak anjing yang lucu dan aktif!" }, // Ubud Puppy Yoga 小狗瑜珈
  "x_mxveuuye": { name: "Hidden Mini Zoo Bali", notes: "Hampir 4.000 ulasan Google dengan bintang 4,8: apa yang membuat pengunjung begitu menyukai kebun binatang mini ini?" }, // Hidden Mini Zoo Bali 迷你動物園
  "x_mxvf2krj": { name: "Makan romantis berdua di atas perahu", notes: "Pesta untuk indra yang memadukan keindahan alam, hidangan istimewa, dan suasana romantis" }, // 浪漫雙人船上用餐
  "x_mxvf7tbl": { name: "Sesi foto pasangan atau keluarga", notes: "Fotografer profesional mengabadikan liburan Bali-mu menjadi kenangan sempurna" }, // 情侶/家庭旅拍紀念
  "x_mxw0bdx0": { name: "Afternoon tea di Selasar Deli, Kempinski" }, // 凱賓斯基下午茶 Selasar Deli
  "x_mxw14tot": { name: "Afternoon tea di Alila Villas Uluwatu" }, // Alila Villas Uluwatu 下午茶
  "x_mxw1djv5": { name: "Afternoon tea di Alila Seminyak" }, // Alila Seminyak 下午茶
  "x_mxw1qe4q": { name: "Makan siang di Sundara, Four Seasons" }, // Four Seasons Resort Sundara 餐廳午餐
  "x_mxw2v8bd": { name: "Afternoon tea dan pengalaman kuliner di Tanah Gajah" }, // Tanah Gajah 下午茶/文化美食體驗
  "x_mxw31qir": { name: "Sarapan terapung, afternoon tea, atau makan malam di Amateras Ubud", notes: "Pemandangan luar biasa" }, // Amateras Restaurant Ubud 漂浮早餐/下午茶/晚餐
  "x_my05skw9": { name: "Sweet Orange Walk Trail", notes: "Jalur tersembunyi 10 menit jalan kaki dari Puri Ubud" }, // Sweet Orange Walk Trail
  "x_my0whuf8": { name: "Wisata Kayu Putih Bayan" }, // Wisata Kayu Putih Bayan 神木風景區
  "x_my0wo0ai": { name: "The Firefly Garden", notes: "Paling cocok di sekitar jam makan malam di dekat Ubud" }, // The Firefly Garden 螢火蟲花園
  "x_my0wvigl": { name: "The Grand Lagunas, taman hutan Kintamani", notes: "Tutupnya lebih awal, jadi jika digabung dengan rute dataran tinggi, datanglah antara pagi dan sekitar siang dan sisakan waktu untuk perjalanan turun" }, // The Grand Lagunas 金塔瑪尼山林遊樂場
  "x_my0x65qz": { name: "UTV off-road berdua", notes: "Sangat cocok untuk yang pertama kali ke Ubud atau yang ingin mencoba beberapa aktivitas sekaligus" }, // UTV 雙人越野車
};

/** 本站文章在這個語言的標題（鍵＝文章 slug），由 scripts/gen-tp3-articles.mjs 產生 */
export const ARTICLES: Record<string, string> = TP3_ARTICLES.id;
