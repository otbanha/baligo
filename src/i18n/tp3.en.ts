/** 行程規劃 V3、旅遊記帳：English 對照表（鍵＝繁中原文）。用 scripts/check-tp3-i18n.ts 找出還沒翻的。 */
import type { Table } from './tp3';
import { TP3_ARTICLES } from './tp3Articles';

export const TABLE: Table = {
  "出發前 1 個月：預訂與確認": "1 month before: book and check",
  "－ 少住一晚": "− One night less",
  "取消加入": "Remove",
  "已取消加入{region}": "{region} removed",
  "一日遊・{from}–{to}，加入後會取代這天其他景點（離{fromTitle} {minutes} 分）": "Day trip · {from}–{to}; replaces the other spots on this day ({minutes} min from {fromTitle})",
  "一日遊列在最後，加入後佔掉整個白天。": "Day trips are listed last and take up the whole day once added.",
  "情侶・蜜月": "Couple / honeymoon",
  "親子": "Family with kids",
  "朋友": "Friends",
  "一個人": "Solo",
  "帶長輩": "With elderly parents",
  "團體": "Group",
  "上午": "Morning",
  "下午": "Afternoon",
  "晚上": "Evening",
  "金巴蘭夕陽晚餐": "Jimbaran sunset dinner",
  "🌿 烏布必訪景點": "🌿 Ubud must-sees",
  "🏖️ 庫塔必訪景點": "🏖️ Kuta must-sees",
  "💅 水明漾必訪景點": "💅 Seminyak must-sees",
  "☕ 長谷必訪景點": "☕ Canggu must-sees",
  "🦞 金巴蘭必訪景點": "🦞 Jimbaran must-sees",
  "🌅 烏魯瓦圖必訪景點": "🌅 Uluwatu must-sees",
  "🏨 努沙杜瓦必訪景點": "🏨 Nusa Dua must-sees",
  "⛵ 沙努爾必訪景點": "⛵ Sanur must-sees",
  "⛩️ 東部": "⛩️ East Bali",
  "🤿 佩尼達島": "🤿 Nusa Penida",
  "🏝️ 藍夢島/金銀島": "🏝️ Nusa Lembongan / Ceningan",
  "🦎 科摩多島": "🦎 Komodo",
  "車程是怎麼算的？": "How are drive times calculated?",
  "每一區的車程都以當地地標為起訖點計算：庫塔 Beachwalk Shopping Center、水明漾 Seminyak Square、長谷 Love Anchor、烏布 烏布皇宮、東部 Tirta Gangga、北部 Lovina、金巴蘭 GWK、烏魯瓦圖廟、努沙杜瓦 Bali Collection、沙努爾 Icon Bali Mall。住在哪一區就從那區的地標出發，換區、往返機場也是地標到地標。離地標較遠的景點（例如巴杜爾火山）照景點實際位置算。車程用在地常見的實際時間，取偏保守的一端；早上 7–9:30、傍晚 16–19 點出發改用尖峰車程。同一區內的景點之間也會算 10 分鐘移動。實際仍以當天路況與司機建議為準。": "Each area's drive times start and end at a local landmark: Kuta Beachwalk Shopping Center, Seminyak Square, Canggu Love Anchor, Ubud Palace, Tirta Gangga in East Bali, Lovina in the north, GWK in Jimbaran, Uluwatu Temple, Bali Collection in Nusa Dua and Icon Bali Mall in Sanur. You start from the landmark of the area you stay in; changing hotels and airport runs are landmark to landmark too. Spots far from their landmark (such as Mount Batur) use their actual location. Times are typical local drive times, on the conservative side; departures at 7–9:30 am and 4–7 pm use rush-hour times. Moving between two spots in the same area counts as 10 minutes. Always follow the traffic on the day and your driver's advice.",
  "為什麼「新增附近景點」只看得到一部分？": "Why does \"Add nearby spots\" show only some spots?",
  "只列出離當天行程或住宿區地標（例如烏布皇宮）60 分鐘車程內的景點，避免同一天南北來回跑。想去更遠的地方，建議排在住那一區的日子，或回上一步調整住宿區域。": "It lists only spots within a 60-minute drive of that day's stops or your area's landmark (such as Ubud Palace), so you don't zigzag across the island in one day. For places farther away, put them on a day you stay in that area, or go back a step and change where you stay.",
  "行程會存在哪裡？要註冊嗎？": "Where is my plan saved? Do I need an account?",
  "不用註冊。行程存在你的瀏覽器，按「分享連結」可以把整份行程傳給旅伴。": "No account needed. Your plan is saved in your browser, and \"Share link\" sends the whole plan to your travel companions.",
  "峇里島玩幾天比較剛好？": "How many days are right for Bali?",
  "第一次去建議 5 天 4 夜到 7 天 6 夜：5 天可以玩一區加一個半日；7 天可以住兩區（例如烏布＋海邊），再排一天佩尼達島或藍夢島一日遊。抵達日和回程日扣掉入出境與車程，大約只剩半天能玩。": "For a first trip, 5 days 4 nights to 7 days 6 nights: 5 days covers one area plus a half day; 7 days lets you stay in two areas (for example Ubud plus the beach) and add a day trip to Nusa Penida or Lembongan. Arrival and departure days leave only about half a day once immigration and driving are counted.",
  "第一次去峇里島住哪一區？": "Which area should I stay in on my first trip?",
  "想逛街、吃飯、看夕陽選水明漾或庫塔；想看梯田、寺廟、做 SPA 選烏布；想住海景飯店、帶小孩選努沙杜瓦或金巴蘭；喜歡咖啡廳和衝浪選長谷。工具第 2 步會依你勾的興趣和想去的景點，列出每一區離機場多遠、附近有哪些景點，也可以按「幫我建議」自動排。": "For shopping, dining and sunsets choose Seminyak or Kuta; for rice terraces, temples and spas choose Ubud; for sea-view hotels or kids choose Nusa Dua or Jimbaran; for cafés and surfing choose Canggu. Step 2 shows how far each area is from the airport and what's nearby based on your interests and must-see spots, or press \"Suggest for me\" to pick automatically.",
  "佩尼達島、藍夢島一日遊要怎麼排？": "How do I plan a Nusa Penida or Lembongan day trip?",
  "一日遊固定 09:00 從沙努爾碼頭開船、16:00 左右回來，船班須提早 1 小時到港口報到。住烏布或水明漾的話，當天要很早出門，工具會自動排出出門時間；不知道住哪裡時，會建議前一晚先住沙努爾。": "Day trips leave Sanur harbour at 09:00 and return around 16:00; check in at the harbour 1 hour before the boat. If you stay in Ubud or Seminyak you'll leave very early, and the planner works out the departure time for you; if you haven't decided where to stay, it suggests a night in Sanur the evening before.",
  "最後一天要幾點到機場？": "What time should I get to the airport on the last day?",
  "國際線建議起飛前 3 小時到機場。下午或晚上的班機，工具會把「庫塔購買伴手禮」排成去機場前的最後一站；上午的班機則直接前往機場，伴手禮可以在機場買。": "Be at the airport 3 hours before an international flight. For afternoon or evening flights, the planner makes \"Souvenir shopping in Kuta\" the last stop before the airport; for morning flights you go straight to the airport and can buy souvenirs there.",
  "步驟": "Steps",
  "旅行資料": "Trip details",
  "選擇住宿區域": "Choose where to stay",
  "逐日行程": "Day-by-day plan",
  "峇里島行程規劃": "Bali Trip Planner",
  "先填旅行資料，再自己選要住哪幾區，最後排出每天行程。": "Fill in your trip details, choose where to stay, then get a plan for every day.",
  "峇里島行程規劃：智慧排程、彈性調整、雨天 Plan B、旅遊記帳": "Bali trip planner: smart itinerary, flexible edits, rainy-day Plan B, budget tracker",
  "快速上手": "Quick start",
  "收起": "Hide",
  "跟誰去、去幾天": "Who's going, how many days",
  "選同行的人、日期和天數。懶得挑景點，按<b>「一鍵建議排程」</b>。": "Choose who's coming, dates and number of days. Don't want to pick spots? Press <b>\"Plan it for me\"</b>.",
  "住哪幾區": "Where to stay",
  "點<b>「新增」</b>加入區域。不會選，按<b>「幫我建議」</b>。": "Press <b>\"Add\"</b> to add an area. Not sure? Press <b>\"Suggest for me\"</b>.",
  "每天都排好了": "Every day planned",
  "車程、用餐都算好，附雨天 Plan B。可以<b>存成 PDF</b>、<b>加入行事曆</b>。": "Drive times and meals are worked out, with a rainy-day Plan B. You can <b>save as PDF</b> or <b>add to calendar</b>.",
  "不喜歡就改": "Change what you don't like",
  "按那一天的<b>「調整」</b>，刪掉、換順序或移到別天。": "Press <b>\"Edit\"</b> on a day to delete, reorder or move stops to another day.",
  "記帳": "Track spending",
  "根據你的行程開好帳本，按<b>「開始記帳」</b>。事先付、當場付分開記。": "Open a budget book from your plan with <b>\"Track spending\"</b>. Prepaid and pay-on-the-day costs are kept separate.",
  "已經有行程了？直接開空白帳本 →": "Already have a plan? Open a blank budget book →",
  "誰一起去？": "Who's going?",
  "出發日期（選填）": "Departure date (optional)",
  "出發日期已經過了，請選今天以後的日期。": "That date has passed. Please choose today or a later date.",
  "總天數（含搭機日）": "Total days (incl. flight days)",
  "少一天": "One day less",
  "多一天": "One day more",
  "5 天 4 夜": "5 days 4 nights",
  "抵達峇里島時段": "Arrival time in Bali",
  "回程起飛時段": "Return flight time",
  "想玩什麼？（可複選）": "What do you want to do? (choose any)",
  "有特定想去的景點嗎？": "Any spots you really want to visit?",
  "可多選，排行程時會優先排進去": "Choose any; they get priority when planning",
  "🔥 熱門必訪快選": "🔥 Popular picks",
  "{id}介紹": "About {id}",
  "展開": "Show",
  "個景點 ▾": "spots ▾",
  "收起 ▴": "Hide ▴",
  "{name}介紹": "About {name}",
  "套用並重新生成行程": "Apply and re-plan",
  "一鍵建議排程": "Plan it for me",
  "指定景點": "Pick spots",
  "下一步：自己選住宿區域": "Next: choose where to stay",
  "「一鍵建議排程」直接幫你選住宿區域、排好每天行程；想先挑想玩的、想去的景點，按「指定景點」。": "\"Plan it for me\" picks where to stay and plans every day for you. To choose activities and spots first, press \"Pick spots\".",
  "要住哪幾區？": "Where do you want to stay?",
  "點「新增」排進右邊的住宿順序。卡片上的車程是從機場到該區地標（例如水明漾 Seminyak Square、烏布皇宮）。": "Press \"Add\" to put an area in your stay order on the right. Drive times on the cards are from the airport to the area's landmark (for example Seminyak Square or Ubud Palace).",
  "不知道怎麼選？": "Not sure how to choose?",
  "依你的天數、同行者和興趣，幫你排好住宿區域與晚數，之後還能再改。": "We'll pick areas and nights from your days, companions and interests. You can still change them.",
  "我不會選，幫我建議": "I'm not sure, suggest for me",
  "住宿順序": "Stay order",
  "重頭來過": "Start over",
  "上一步": "Back",
  "排出逐日行程": "Plan my days",
  "重排行程": "Re-plan",
  "存成 PDF": "Save as PDF",
  "加入行事曆": "Add to calendar",
  "開始記帳": "Track spending",
  "分享連結": "Share link",
  "住宿推薦": "Where to stay",
  "gobaligo 整理的各區住宿攻略": "gobaligo's stay guides for each area",
  "一日遊和換區那天，包車最省心": "For day trips and hotel-change days, a private driver is easiest",
  "司機全程等你，行李放車上就能邊走邊玩。": "Your driver waits the whole time, and your luggage stays in the car while you sightsee.",
  "閱讀峇里島包車攻略": "Read our Bali private driver guide",
  "峇里島行程規劃常見問題": "Bali trip planner FAQ",
  "取消": "Cancel",
  "確定": "OK",
  "看攻略": "Read guide",
  "關閉": "Close",
  "午餐": "Lunch",
  "晚餐": "Dinner",
  "{startDate}{days} 天 {days2} 夜": "{startDate}{days} days {days2} nights",
  "{startDate} 出發・": "Departing {startDate} · ",
  "{arrival}抵達・{departure}回程": "Arrive {arrival} · return {departure}",
  "想玩：{interests}": "Want to do: {interests}",
  "、": ", ",
  "想去：{id}": "Want to visit: {id}",
  "{region} {nights} 晚": "{region} {nights} nights",
  "還沒選": "Not chosen yet",
  "① 旅行資料": "① Trip details",
  "修改": "Edit",
  "② 住宿區域": "② Where to stay",
  "已修改": "Changed",
  "：第 3 步的逐日行程還是舊的，改好後按「重新生成逐日行程」更新。": ": the day-by-day plan in step 3 is out of date. When you're done, press \"Re-plan my days\" to update it.",
  "取消修改": "Undo changes",
  "重新生成逐日行程": "Re-plan my days",
  "住宿區域或晚數要先調整，才能排行程": "Adjust your areas or nights before planning",
  "已依新的資料重新生成行程": "Re-planned with your new details",
  "峇里島 {days} 天 {nights} 夜": "Bali {days} days {nights} nights",
  "填好基本資料，": "Fill in the basics,",
  "按「一鍵建議排程」直接排好每天行程，": "press \"Plan it for me\" to plan every day,",
  "或「指定景點」挑想去的地方。": "or \"Pick spots\" to choose where you want to go.",
  "{days} 天要住 {nights} 晚。": "{days} days means {nights} nights.",
  "選好住哪幾區、各住幾晚，": "Choose which areas and how many nights,",
  "不會選再按「幫我建議」。": "or press \"Suggest for me\" if you're not sure.",
  "每天的行程都從飯店出發、": "Every day starts from your hotel,",
  "算進車程。": "with drive times included.",
  "你住的飯店以該區地標估算（例如烏布皇宮），": "Your hotel is estimated at the area's landmark (for example Ubud Palace).",
  "可以刪除、調整順序，": "You can delete or reorder stops,",
  "或加入當天附近的景點。": "or add spots near that day's plan.",
  "{days} 天 {days2} 夜": "{days} days {days2} nights",
  "已選 {v}": "{v} selected",
  "建議：{nights}。依天數、同行者與興趣排的，可以到第 2 步自己調整。": "Suggested: {nights}. Based on your days, companions and interests; you can change it in step 2.",
  "你想去的「{name}」要另外搭機到 Labuan Bajo，建議專程 2 天 1 夜以上，不會排進峇里島的逐日行程。": "\"{name}\" needs a separate flight to Labuan Bajo. Plan at least 2 days 1 night for it; it won't be added to your Bali plan.",
  "你想去的「{name}」要搭船或另外安排一日遊，排行程時會列在最上方讓你自己選哪天。": "\"{name}\" needs a boat or a separate day trip. It will be listed at the top so you can choose the day.",
  "{name}（{t}）": "{name} ({t})",
  "這些想去的景點離你選的住宿區較遠（單程），要排成一日遊：{far}。想輕鬆一點可以加住那一區，或按「幫我建議」。": "These spots are far from where you're staying (one way), so they'll be day trips: {far}. For an easier trip, add a stay in that area or press \"Suggest for me\".",
  "機場到沙努爾碼頭約 40 分＋快艇": "About 40 min from the airport to Sanur harbour + fast boat",
  "離機場{drive}": "From the airport {drive}",
  "經沙努爾碼頭搭快艇": "Fast boat via Sanur harbour",
  "換區車程{drive}": "Transfer {drive}",
  "{blurb}。適合：{goodFor}": "{blurb}. Good for: {goodFor}",
  "你想去的景點在附近（{must}）": "Your must-see spots nearby ({must})",
  "符合你的興趣": "Matches your interests",
  "✓ 已加入，住 {nights} 晚": "✓ Added, {nights} nights",
  "{region}多住一晚": "One more night in {region}",
  "＋ 多住一晚": "+ One more night",
  "新增": "Add",
  "{region}住宿推薦": "Where to stay in {region}",
  "住宿攻略": "Stay guide",
  "機場 → {region}・{replace}": "Airport → {region} · {replace}",
  "第 {from}{to} 晚{to2}": "Night {from}{to}{to2}",
  "{region}少住一晚": "One night less in {region}",
  "{nights} 晚": "{nights} nights",
  "{region}往前": "Move {region} earlier",
  "{region}往後": "Move {region} later",
  "移除{region}": "Remove {region}",
  "{region} → 機場": "{region} → airport",
  "<p class=\"tp3-muted\">還沒選。從左邊加入住宿區域。</p>": "<p class=\"tp3-muted\">Nothing chosen yet. Add areas from the left.</p>",
  "無法排": "Can't plan",
  "注意": "Note",
  "建議": "Tip",
  "攻略": "Guide",
  "已選 {size} 區・住 {picked}/{total} 晚": "{size} areas · {picked}/{total} nights",
  "還沒選・要住 {total} 晚": "Nothing chosen · {total} nights to fill",
  "食": "Meal",
  "船": "Boat",
  "景": "Spot",
  "佩尼達島美食": "Nusa Penida food guide",
  "藍夢島美食": "Nusa Lembongan food guide",
  "{region}飯店": "{region} hotel",
  "📍 從{region}飯店出發。車程以": "📍 Starting from your {region} hotel. Drive times are estimated from ",
  "估算，實際依你的飯店位置": "; actual times depend on your hotel's location",
  "{time} 自由時間 {t}：{checkoutCar}": "{time} Free time {t}: {checkoutCar}",
  "找間咖啡店坐坐、自由逛逛": "grab a coffee or wander around",
  "回飯店休息、整理行李": "rest at the hotel and pack",
  "可回飯店休息或自由逛逛": "rest at the hotel or explore",
  "估算到{toLm}，實際依你的飯店位置": "Estimated to {toLm}; actual time depends on your hotel's location",
  "<span class=\"tp3-peak\">尖峰</span>": "<span class=\"tp3-peak\">Rush hour</span>",
  "{time} 到港口報到、等船 {t}：船班須提早 1 小時到港口": "{time} Harbour check-in and wait {t}: be at the harbour 1 hour before the boat",
  "{time} 空檔 {t}：可回飯店休息或自由逛逛": "{time} Gap of {t}: rest at the hotel or explore",
  "{region}・停留 {t}{mealRoleOf}": "{region} · stay {t}{mealRoleOf}",
  "・這一站就是{mealRoleOf}": " · this stop is your {mealRoleOf}",
  "看攻略：{foodZone}美食": "Guide: food in {foodZone}",
  "Klook 票券": "Klook tickets",
  "移到 D{day}": "Move to D{day}",
  "🕘 調整時段": "🕘 Change time",
  "選一個時段，其他行程的時間和車程會自動重算：": "Pick a time slot; other times and drives are recalculated:",
  "（目前）": " (current)",
  "這天沒有其他排得進去的時段（要符合{slots}、不影響其他景點）。可以先刪掉別的景點，或移到別天。": "No other slot fits this day (it must suit {slots} and not affect other spots). Delete another spot first, or move it to another day.",
  "營業時間": "opening hours",
  "從 Plan B 刪除{title}": "Delete {title} from Plan B",
  "{title}往前": "Move {title} earlier",
  "{title}往後": "Move {title} later",
  "把{title}移到別天": "Move {title} to another day",
  "移到…": "Move to…",
  "刪除{title}": "Delete {title}",
  "今天坐車合計約 {t}。": "About {t} in the car today.",
  "{time} 抵達機場": "{time} arrive at the airport",
  "{time} 回到飯店": "{time} back at the hotel",
  "出發前": "Before leaving",
  "抵達後": "After arriving",
  "排在{region}退房後、出發去{region2}之前": "Fits after checking out of {region} and before heading to {region2}",
  "排在抵達{region}之後": "Fits after arriving in {region}",
  "列出離這天行程{landmark}": "Spots near today's plan{landmark}, within ",
  "（含{landmark}）": " (incl. {landmark})",
  "{NEARBY_MINUTES} 分鐘車程內": "{NEARBY_MINUTES} minutes' drive",
  "、還沒排進去的景點，由近到遠{list}。": " and not in your plan yet, nearest first{list}.",
  "，共 {list} 個": " — {list} in total",
  "{minutes} 分": "{minutes} min",
  "{minutes}・停留約 {t}{closeTime}": "{minutes} · stay about {t}{closeTime}",
  "就在{fromTitle}": "Right at {fromTitle}",
  "離{fromTitle} {minutes} 分": "{minutes} min from {fromTitle}",
  "・營業 {openTime}–{closeTime}": " · open {openTime}–{closeTime}",
  "<p>今天已經排滿了，先刪掉一個景點，這裡就會列出排得進去的。</p>": "<p>This day is full. Delete a spot and the ones that fit will be listed here.</p>",
  "<p>附近沒有還沒排進去的景點了。</p>": "<p>No more nearby spots left to add.</p>",
  "已排在其他天的景點": "Spots already on other days",
  "：按「移到這天」會從原本那天拿掉，排到這天。": ": \"Move to this day\" takes it off its current day and adds it here.",
  "目前在 D{day}": "Now on D{day}",
  "這天排不下（只適合{slots}），先刪掉別的景點才排得進來": "Doesn't fit this day (only suits {slots}); delete another spot first",
  "移到這天": "Move to this day",
  "離島日": "Island day",
  "抵達日": "Arrival day",
  "換區日": "Hotel change",
  "回程日": "Departure day",
  "一日遊": "Day trip",
  "{dateLabel}{spots} 個景點・{endText}": "{dateLabel}{spots} spots · {endText}",
  "今天坐車": "In the car today",
  "切換 D{day} 行程": "Switch D{day} plan",
  "☀️ 正常行程": "☀️ Regular plan",
  "D{day} 正常行程": "D{day} regular plan",
  "✓ 調整好了": "✓ Done",
  "✏️ 調整這天行程<small>刪除、換順序、移到別天</small>": "✏️ Edit this day<small>delete, reorder, move to another day</small>",
  "🔆☔ Plan B：躲太陽/雨天": "🔆☔ Plan B: hot or rainy day",
  "<p class=\"tp3-plan-note\">一日遊、離島日照原定行程；遇到大雨請先和業者確認是否照常出發。</p>": "<p class=\"tp3-plan-note\">Day trips and island days keep their plan; in heavy rain, check with the operator that it's still running.</p>",
  "太熱或下雨時，可以把戶外景點換成這些室內行程，由近到遠：": "If it's too hot or raining, swap outdoor spots for these indoor ones, nearest first:",
  "<p class=\"tp3-plan-note\">這一帶目前沒有適合的躲太陽/雨天景點。</p>": "<p class=\"tp3-plan-note\">No suitable hot- or rainy-day spots in this area yet.</p>",
  "今晚入住{region}": "Staying in {region} tonight",
  "・還沒訂飯店？看本站整理的{region}住宿": " · No hotel yet? See our {region} stay guides",
  "離島日依快艇時間安排，不能加景點。": "Island days follow the boat times; spots can't be added.",
  "新增{region}附近景點": "Add spots near {region}",
  "{region}或{region2}": "{region} or {region2}",
  "X-WR-CALNAME:峇里島 {days} 天 {days2} 夜": "X-WR-CALNAME:Bali {days} days {days2} nights",
  "出發前車程：{title}・{t}{peak}": "Drive before: {title} · {t}{peak}",
  "（尖峰）": " (rush hour)",
  "攻略：{url}": "Guide: {url}",
  "地圖：{v}": "Map: {v}",
  "線上行程（可修改）：{linkNow}": "Online plan (editable): {linkNow}",
  "行前 to do": "Before you go",
  "{v} / {keys} 項完成": "{v} / {keys} done",
  "看說明": "Details",
  "{m} / {keys} 項完成": "{m} / {keys} done",
  "一日遊、離島日照原定行程；遇到大雨請先和業者確認是否照常出發。": "Day trips and island days keep their plan; in heavy rain, check with the operator that it's still running.",
  "這一帶目前沒有適合的躲太陽/雨天景點。": "No suitable hot- or rainy-day spots in this area yet.",
  "坐車 {t}{region}": "Drive {t}{region}",
  "・今晚住{region}": " · tonight in {region}",
  "📍 Google 地圖路線": "📍 Google Maps route",
  "☔ Plan B：躲太陽/雨天": "☔ Plan B: hot or rainy day",
  "Go Bali Go 峇里島旅遊攻略": "Go Bali Go Bali Travel Guide",
  "峇里島 {days} 天 {days2} 夜": "Bali {days} days {days2} nights",
  "住宿": "Stay",
  "坐車合計": "Total drive",
  "每天左欄是正常行程，右欄 Plan B 是太熱或下雨時可以直接換的室內行程。車程以各區地標估算（例如烏布皇宮），尖峰時段已加計，實際依飯店位置與路況。": "Each day shows the regular plan on the left and Plan B on the right: indoor spots to switch to when it's too hot or raining. Drive times are estimated from each area's landmark (such as Ubud Palace), with rush hour included; actual times depend on your hotel and traffic.",
  "藍色景點名稱可以點開攻略；每天的「Google 地圖路線」會從你所在的位置（飯店）帶你依序走完當天景點。": "Blue spot names open their guides; each day's \"Google Maps route\" takes you from where you are (your hotel) through that day's spots in order.",
  "掃描或點這裡": "Scan or tap here",
  "打開線上行程，可以繼續修改": "to open the online plan and keep editing",
  "天": "Day",
  "日期": "Date",
  "行程": "Plan",
  "今晚住": "Tonight",
  "住宿、交通、景點、簽證，出發前看這裡": "Stays, transport, sights and visas: read this before you go",
  "回首頁看更多峇里島攻略": "More Bali guides on our home page",
  "這份行程由 gobaligo.id 峇里島行程規劃工具產生（{getFullYear}/{getMonth}/{getDate}）。想修改行程，到": "This plan was made with the gobaligo.id Bali trip planner ({getFullYear}/{getMonth}/{getDate}). To change it, go to",
  "重新排。": " and plan again.",
  "這份行程坐車合計 {t}": "Total drive for this plan: {t}",
  "其他": "Other",
  "總覽": "Overview",
  "峇里島住宿區域怎麼選": "How to choose where to stay in Bali",
  "包棟 Villa": "Private villa",
  "峇里島包棟 Villa 推薦": "Bali private villa picks",
  "{name}在": "{name} is near",
  "附近，想排進去可以：": "; to fit it in you can:",
  "幫我加一天（變 {days} 天，{stays}）": "Add a day for me ({days} days, {stays})",
  "換住宿區（{stays}）": "Change where you stay ({stays})",
  "你想去、但還沒排進去的景點": "Must-see spots not in your plan yet",
  "離住宿區太遠或時段排不下。選一天排進去，時間和車程會自動重算；也可以用最下面的按鈕加一天或換住宿區。": "Too far from where you stay, or no time slot left. Choose a day to add them and times and drives are recalculated, or use the buttons below to add a day or change where you stay.",
  "・要另外搭機到 Labuan Bajo，建議專程 2 天 1 夜以上": " · needs a separate flight to Labuan Bajo; plan at least 2 days 1 night",
  "・一日遊 {from}–{to}，會佔掉那一天": " · day trip {from}–{to}, takes the whole day",
  "・停留約 {t}{isFullDay}{closeTime}": " · stay about {t}{isFullDay}{closeTime}",
  "（整天行程）": " (full day)",
  "把{name}排在哪一天": "Which day for {name}",
  "排進去": "Add",
  "<span class=\"tp3-muted\">沒有完整的一天可以排，可回上一步多住一晚。</span>": "<span class=\"tp3-muted\">No full day available; go back a step and add a night.</span>",
  "第 1、2 步改過了，要用新的資料重新生成逐日行程嗎？（你對每天行程的修改會清掉）": "You changed steps 1 or 2. Re-plan your days with the new details? (Your edits to each day will be cleared.)",
  "建議：{nights}。依天數、同行者與興趣排的，可以再自己調整。": "Suggested: {nights}. Based on your days, companions and interests; you can still change it.",
  "已取消修改，回到原本的行程": "Changes undone; back to your original plan",
  "重排會清掉目前的逐日行程，回到第 2 步重新選住宿區域，確定嗎？": "Re-planning clears your current day-by-day plan and takes you back to step 2 to choose where to stay. Continue?",
  "已清空逐日行程，選好住宿後按「排出逐日行程」": "Day-by-day plan cleared. Choose where to stay, then press \"Plan my days\"",
  "重頭來過會清掉目前的旅行資料、住宿區域和行程，確定嗎？": "Starting over clears your trip details, stays and plan. Continue?",
  "已清空，可以重頭來過": "Cleared. You can start over",
  "加入行事曆需要出發日期。要回第 1 步填出發日期嗎？": "Adding to your calendar needs a departure date. Go back to step 1 to add it?",
  "已下載行事曆檔，打開它就能加入手機或電腦的行事曆": "Calendar file downloaded. Open it to add the trip to your phone or computer calendar",
  "這個瀏覽器不讓網頁存資料，請先關掉無痕模式": "This browser won't let the page save data. Please turn off private browsing",
  "已複製分享連結（短網址）": "Share link copied (short link)",
  "已複製分享連結": "Share link copied",
  "複製這個連結分享給旅伴": "Copy this link to share with your travel companions",
  "這樣調整時間對不上（營業時間或用餐時間），已維持原本的順序": "That order doesn't work with opening or meal times, so the original order was kept",
  "已加一天，多住{region}一晚，行程重新排好了": "Added a day with one more night in {region}; your plan has been redone",
  "已改成住{region}，行程重新排好了": "Changed to stay in {region}; your plan has been redone",
  "會依新的天數和住宿重新排行程，你對每天行程的修改會清掉，確定嗎？": "This re-plans with the new days and stays, and your edits to each day will be cleared. Continue?",
  "D{di} 排不進 {name}（{di2}），換一天或先刪掉別的景點": "D{di} can't fit {name} ({di2}). Choose another day or delete another spot first",
  "D{di} 改成 {name}（{from}–{to}）": "D{di} is now {name} ({from}–{to})",
  "已把 {name} 排進 D{di}": "Added {name} to D{di}",
  "{name}是 {from}–{to} 的一日遊，D{di} 原本的景點會被拿掉，確定嗎？": "{name} is a {from}–{to} day trip; the spots already on D{di} will be removed. Continue?",
  "這天排不進 {name}（{spot}），可以先刪掉別的景點": "{name} doesn't fit this day ({spot}). Delete another spot first",
  "已把 {name} 從 D{day} 移到 D{day2}": "Moved {name} from D{day} to D{day2}",
  "已加入 {name}": "Added {name}",
  "已把 {name} 改到 {time}–{time2}": "Moved {name} to {time}–{time2}",
  "景點": "spot",
  "已加入 {name}，可以按「調整時段」換時間": "Added {name}. Press \"Change time\" to pick another time",
  "D{day} 排不進 {title}（只適合{slots}）": "D{day} can't fit {title} (only suits {slots})",
  "已把 {title} 移到 D{day}": "Moved {title} to D{day}",
  "這天已經有叢林鞦韆，梯田樂園裡面就有鞦韆": "This day already has the jungle swing, and the rice terrace park has swings of its own",
  "這天已經有 Alas Harum 梯田樂園，裡面就有鞦韆": "This day already has Alas Harum rice terrace park, which has swings of its own",
  "星期{wd}公休": "closed on {wd}",
  "只適合{slots}": "only suits {slots}",
  "找不到這個分享連結，請對方重新分享一次": "Share link not found. Please ask for it to be shared again",
  "庫塔：Krisna 伴手禮店、Beachwalk、超市": "Kuta: Krisna souvenir shop, Beachwalk, supermarkets",
  "超市、Krisna 伴手禮店或飯店附近商店": "Supermarkets, Krisna souvenir shop or shops near your hotel",
  "開車到沙努爾碼頭 {t}＋快艇 {minutes} 分": "Drive to Sanur harbour {t} + fast boat {minutes} min",
  "快艇 {minutes} 分＋沙努爾碼頭開車 {t}": "Fast boat {minutes} min + drive from Sanur harbour {t}",
  "需搭船或飛機": "Needs a boat or flight",
  "至少選一個住宿區域。": "Choose at least one area to stay in.",
  "{days} 天要住 {nights} 晚，目前排了 {total} 晚。": "{days} days means {nights} nights; you've chosen {total}.",
  "科摩多島要另外搭飛機到 Labuan Bajo，建議另外排 3 天以上，不放在峇里島行程裡。": "Komodo needs a separate flight to Labuan Bajo. Plan at least 3 extra days for it; it isn't part of the Bali plan.",
  "{days} 天建議最多換 {maxChanges} 次飯店，目前換 {changes} 次。每換一次大約會用掉半天在退房、搬行李和坐車。": "For {days} days we suggest changing hotels at most {maxChanges} times; you have {changes}. Each change takes about half a day to check out, move luggage and drive.",
  "{region}只住 1 晚就換，等於隔天一早又要退房，實際能玩的時間只有半天。": "Staying only 1 night in {region} means checking out again the next morning, leaving just half a day to explore.",
  "{region}和{region2}只差 {text}，可以不用換飯店，住一區、另一區當天來回就好。": "{region} and {region2} are only {text} apart. You don't need to change hotels: stay in one and visit the other on a day trip.",
  "{region} → {region2} 車程{text}，換區那天幾乎都在車上。": "{region} → {region2} takes {text}; you'll spend most of the transfer day in the car.",
  "{region}不一定要住：參加離島一日團（含飯店接送、來回快艇、島上包車），從南部各區當天來回就能玩到主要景點，不用拖行李搭船，也不怕快艇延誤影響換飯店。想在島上看日出日落、慢慢玩再住。": "You don't have to stay in {region}: island day tours (hotel pick-up, return fast boat and a driver on the island) let you see the main sights in a day from anywhere in the south, with no luggage on boats and no risk of boat delays affecting a hotel change. Stay over if you want sunrise and sunset on the island at a slower pace.",
  "下午抵達後還要開{drive}到{region}，帶{elderly}會很累、第一天也玩不到。可以第一晚先住庫塔、金巴蘭或沙努爾，隔天再過去。": "After an afternoon arrival you still have {drive} to {region}. That's tiring with {elderly}, and you won't see much on day one. Consider a first night in Kuta, Jimbaran or Sanur and go the next day.",
  "長輩": "elderly parents",
  "小孩": "kids",
  "晚上抵達後還要開{drive}到{region}，到飯店會很晚。可以考慮第一晚先住庫塔或金巴蘭。": "After an evening arrival you still have {drive} to {region}, so you'll reach the hotel late. Consider a first night in Kuta or Jimbaran.",
  "第一晚不能住離島，抵達當天來不及搭快艇。": "You can't stay on an island the first night; there's no time to catch a boat on arrival day.",
  "最後一晚不要住離島：快艇常因海況延誤，回程當天容易趕不上飛機。": "Don't stay on an island the last night: fast boats are often delayed by sea conditions, and you could miss your flight.",
  "回程是上午的航班，從{region}到機場要{drive}，得清晨出發。最後一晚建議住離機場近的區域。": "Your return flight is in the morning and {region} is {drive} from the airport, so you'll leave very early. Consider staying near the airport the last night.",
  "午餐在園區內吃": "Lunch inside the park",
  "在飯店附近吃": "Eat near the hotel",
  "在附近吃": "Eat nearby",
  "在努沙杜瓦的五星飯店吃晚餐": "Dinner at a five-star hotel in Nusa Dua",
  "{m}/{d}（{w}）": "{m}/{d} ({w})",
  "＋": " + ",
  "{area}：{names}": "{area}: {names}",
  "{name}・晚上入住{region}": "{name} · overnight in {region}",
  "入境、領行李、換錢與 SIM 卡約 1 小時": "Immigration, luggage, money exchange and SIM card: about 1 hour",
  "晚上才到，今天就好好休息。": "Late arrival, so just rest tonight.",
  "抵達日・{region}": "Arrival · {region}",
  "行李放車上，買完直接去機場": "Luggage stays in the car; go straight to the airport after shopping",
  "車程{drive}，已用尖峰時間估算": "Drive {drive}, estimated with rush-hour traffic",
  "包車的話行李整天放車上，最後在庫塔買完伴手禮直接去機場": "With a private driver your luggage stays in the car all day; after souvenir shopping in Kuta, go straight to the airport",
  "時間只夠在去機場的路上，到庫塔買個伴手禮。": "Only time for souvenir shopping in Kuta on the way to the airport.",
  "上午的班機，今天直接前往機場；伴手禮可以在機場買。": "Morning flight: go straight to the airport today; you can buy souvenirs there.",
  "國際線建議起飛前 3 小時抵達機場": "Be at the airport 3 hours before an international flight",
  "回程日・{region}出發": "Departure · from {region}",
  "搭快艇": "Fast boat",
  "{port}。海況不好會延誤，快艇票建議買有接駁的套票": "{port}. Boats can be delayed in rough seas; buy a ticket that includes transfers",
  "海況不好會延誤，快艇票建議買有接駁的套票": "Boats can be delayed in rough seas; buy a ticket that includes transfers",
  "離島道路顛簸、景點多要走階梯，長輩與小小孩請斟酌體力，可改為在飯店與海灘放鬆。": "Island roads are bumpy and many sights have lots of steps. Elderly travellers and small children may prefer to relax at the hotel or on the beach.",
  "住在島上：島上包車或浮潛行程可以請飯店代訂": "Staying on the island: your hotel can book an island driver or snorkelling trip",
  "換區・{region} → {region2}": "Hotel change · {region} → {region2}",
  "一日遊回來，在飯店附近吃": "Back from the day trip, eat near the hotel",
  "今天是一日遊：從飯店到{where}單程{drive}，建議包車。": "Day trip today: {drive} one way from your hotel to {where}; a private driver is recommended.",
  "明天是上午的班機，伴手禮今天先買，或到機場再買。": "Morning flight tomorrow: buy souvenirs today, or at the airport.",
  "會晚 {t} 到機場（國際線建議起飛前 3 小時報到），請刪掉一個景點。": "You'll reach the airport {t} late (be there 3 hours before an international flight). Please delete a spot.",
  "建議到達庫塔區後，再詢問司機有沒有時間": "Once you reach Kuta, ask your driver whether there's time",
  "{name}要在 {time} 前到沙努爾碼頭報到（提早 1 小時），現在 {time2} 才到。": "{name}: check in at Sanur harbour by {time} (1 hour early), but you only get there at {time2}.",
  "{name}是 {from}–{to} 的一日遊，前面排了其他行程會趕不上，請把它排在空的一天。": "{name} is a {from}–{to} day trip; earlier stops will make you miss it. Put it on an empty day.",
  "{time} 前到沙努爾碼頭報到，{time2} 開船。{note}": "Check in at Sanur harbour by {time}; the boat leaves at {time2}. {note}",
  "{name}星期{wd}公休，這天去不了，請移到別天或刪掉。": "{name} is closed on {wd}. Move it to another day or delete it.",
  "{name}營業時間 {openTime}–{closeTime}，現在 {time} 到、停留到 {time2}，不在營業時間內，請調整或刪掉。": "{name} is open {openTime}–{closeTime}, but you'd arrive at {time} and stay until {time2}, outside opening hours. Adjust or delete it.",
  "{name}只適合{slots}，現在 {time} 才到，請往前移或刪掉。": "{name} only suits {slots}, but you'd arrive at {time}. Move it earlier or delete it.",
  "飯店多半 15:00 後才能入住，先寄放行李再出門；晚上回來再辦入住": "Most hotels only let you check in after 15:00, so drop your luggage and head out; check in when you're back tonight",
  "{closeTime} 關門，停留縮短為 {t}": "Closes at {closeTime}; stay shortened to {t}",
  "夕陽位熱門，建議 16:30 前入座；這天到得比較晚，先訂位": "Sunset seats are popular, be seated by 16:30; you arrive later today, so book ahead",
  "夕陽位熱門，建議 16:30 前入座": "Sunset seats are popular, be seated by 16:30",
  "建議 {time} 一開門就去排隊；午餐在園區內吃": "Queue when it opens at {time}; have lunch inside the park",
  "建議 {time} 一開門就去排隊": "Queue when it opens at {time}",
  "今天 {time} 才回到飯店，比較累，建議刪掉一個景點。": "Back at the hotel only at {time} today, which is tiring. Consider deleting a spot.",
  "今天坐車合計約 {t}，建議包車。": "About {t} in the car today; a private driver is recommended.",
  "一早退房，行李寄放飯店或放包車上，從沙努爾碼頭出發": "Early check-out; leave your luggage at the hotel or in the car, and set off from Sanur harbour",
  "一早退房，行李寄放飯店或放包車上。{port}": "Early check-out; leave your luggage at the hotel or in the car. {port}",
  "日出": "sunrise",
  "夕陽": "sunset",
  "上午、下午": "morning or afternoon",
  "{slots}，營業 {openTime}–{closeTime}": "{slots}, open {openTime}–{closeTime}",
  "訂飯店：{list}": "Book hotels: {list}",
  "住宿區域怎麼選": "How to choose where to stay",
  "訂快艇船票，當天提早 1 小時到港口": "Book fast boat tickets; be at the harbour 1 hour early on the day",
  "預約一日遊：{name}": "Book the day trip: {name}",
  "訂票": "Book",
  "先買票：{name}": "Buy tickets first: {name}",
  "先訂位：{name}（夕陽位熱門）": "Reserve a table: {name} (sunset seats are popular)",
  "先訂位：{name}": "Reserve a table: {name}",
  "訂位": "Reserve",
  "約包車司機（每天的車程都以包車估算）": "Book a private driver (all drive times assume one)",
  "包車攻略": "Private driver guide",
  "確認護照效期還有 6 個月以上": "Check your passport is valid for at least 6 more months",
  "申請電子落地簽 e-VOA（或到機場辦落地簽）": "Apply for an e-VOA visa on arrival online (or get one at the airport)",
  "簽證攻略": "Visa guide",
  "線上繳峇里島觀光稅（Love Bali）": "Pay the Bali tourist levy online (Love Bali)",
  "繳費教學": "How to pay",
  "線上填入境卡（All Indonesia）": "Fill in the arrival card online (All Indonesia)",
  "填寫教學": "How to fill it in",
  "準備網卡或 eSIM": "Get a SIM card or eSIM",
  "網卡比較": "SIM card comparison",
  "換一些印尼盾現金（小店、小費用）": "Exchange some rupiah cash (small shops, tips)",
  "換匯攻略": "Money exchange guide",
  "進寺廟要穿過膝的長褲或裙子，可以帶紗龍": "Temples need trousers or skirts below the knee; you can bring a sarong",
  "山上早晚冷，帶一件薄外套": "Mountains are cold in the morning and evening; bring a light jacket",
  "泳衣、毛巾、替換衣物": "Swimwear, towel and a change of clothes",
  "防曬、防蚊液、轉接頭（兩孔圓形插座）": "Sunscreen, insect repellent and a plug adapter (two round pins)",
  "行程碰到寧靜日（{date}）：全島不能出門、機場關閉，那天請留在飯店": "Your trip includes Nyepi, the Day of Silence ({date}): nobody may go out and the airport is closed, so stay at your hotel that day",
  "寧靜日攻略": "Nyepi guide",
  "⚠️ 要特別注意": "⚠️ Please note",
  "出發前 1 個月：預訂": "1 month before: bookings",
  "出發前 1 週：證件與準備": "1 week before: documents and prep",
  "打包": "Packing",
  "抵達峇里島機場": "Arrive at Bali airport",
  "辦理登機、起飛": "Check in and fly home",
  "入住{region}飯店": "Check in at your {region} hotel",
  "{region}退房": "Check out in {region}",
  "退房，行李放車上": "Check out, luggage in the car",
  "退房，到港口報到": "Check out, check in at the harbour",
  "到{region}飯店寄放行李": "Drop luggage at your {region} hotel",
  "飯店休息、泳池時間": "Hotel and pool time",
  "回飯店休息": "Back to the hotel to rest",
  "搭快艇回沙努爾碼頭": "Fast boat back to Sanur harbour",
  "退房，搭快艇回沙努爾碼頭": "Check out, fast boat back to Sanur harbour",
  "前往{region}飯店": "To your {region} hotel",
  "回{region}飯店": "Back to your {region} hotel",
  "回飯店": "Back to the hotel",
  "回飯店附近": "Back near the hotel",
  "回飯店拿行李": "Back to the hotel for luggage",
  "前往機場": "To the airport",
  "前往 {name}": "To {name}",
  "順路前往 {name}": "On the way: {name}",
  "前往 {zone}": "To {zone}",
  "前往{zone}吃午餐": "Lunch in {zone}",
  "前往{zone}吃晚餐": "Dinner in {zone}",
  "步行": "Walk",
  "同區移動": "Short ride in the same area",
  "前往庫塔買伴手禮": "To Kuta for souvenirs",
  "退房，前往庫塔買伴手禮": "Check out, to Kuta for souvenirs",
  "前往伴手禮店": "To the souvenir shop",
  "前往{zone}買伴手禮": "To {zone} for souvenirs",
  "退房，前往沙努爾碼頭": "Check out, to Sanur harbour",
  "前往沙努爾碼頭集合": "To Sanur harbour meeting point",
  "{m} 分": "{m} min",
  "{h} 小時 {r} 分": "{h} hr {r} min",
  "{h} 小時": "{h} hr",
  "約 {normal}（尖峰 {peak}）": "about {normal} (rush hour {peak})",
  "庫塔": "Kuta",
  "離機場最近，購物中心、海灘、平價住宿集中": "Closest to the airport; malls, beaches and budget stays",
  "第一晚/最後一晚、預算型、親子水上樂園": "First or last night, budget trips, family water parks",
  "水明漾": "Seminyak",
  "時髦餐廳、海灘俱樂部、夕陽與購物": "Trendy restaurants, beach clubs, sunsets and shopping",
  "情侶、朋友、愛吃愛逛": "Couples, friends, foodies and shoppers",
  "長谷": "Canggu",
  "衝浪、咖啡廳、數位遊牧氛圍，近海神廟": "Surfing, cafés and a digital-nomad vibe, near Tanah Lot",
  "年輕族群、衝浪、瑜伽": "Young travellers, surfing, yoga",
  "金巴蘭": "Jimbaran",
  "海灘夕陽海鮮、五星海景飯店，離機場近": "Sunset seafood on the beach, five-star sea-view hotels, near the airport",
  "情侶、家庭、最後一晚": "Couples, families, last night",
  "烏魯瓦圖": "Uluwatu",
  "懸崖海景、秘境沙灘、火舞": "Cliff-top sea views, hidden beaches, Kecak fire dance",
  "蜜月、衝浪、海景 Villa": "Honeymoons, surfing, sea-view villas",
  "努沙杜瓦": "Nusa Dua",
  "五星渡假村集中、海灘平緩、安靜安全": "Five-star resorts, calm beaches, quiet and safe",
  "親子、長輩、渡假放空": "Families, elderly travellers, pure relaxation",
  "沙努爾": "Sanur",
  "悠閒海濱、跳島快艇碼頭所在地": "Laid-back seafront, fast-boat harbour for the islands",
  "長輩、親子、要去佩尼達/藍夢島": "Elderly travellers, families, trips to Nusa Penida or Lembongan",
  "烏布": "Ubud",
  "梯田、寺廟、叢林 Villa、SPA 與藝術": "Rice terraces, temples, jungle villas, spas and art",
  "第一次來必住、文化、自然": "A must on a first trip; culture and nature",
  "東部": "East Bali",
  "天空之門、恆河聖泉、潛水，離哪裡都遠": "Gates of Heaven, Tirta Gangga water palace, diving; far from everywhere",
  "7 天以上、第二次來": "7 days or more, second visits",
  "佩尼達島": "Nusa Penida",
  "惡魔的眼淚、精靈海灘，需搭快艇": "Angel's Billabong, Kelingking Beach; fast boat needed",
  "住一晚才玩得從容": "Stay a night to enjoy it slowly",
  "藍夢島/金銀島": "Nusa Lembongan / Ceningan",
  "浮潛、黃橋、悠閒小島，需搭快艇": "Snorkelling, Yellow Bridge, laid-back island; fast boat needed",
  "浮潛、想遠離人潮": "Snorkelling, getting away from crowds",
  "科摩多島": "Komodo",
  "需另外搭機到 Labuan Bajo": "Needs a separate flight to Labuan Bajo",
  "另外安排 3 天以上": "Plan 3 or more extra days",
  "海灘放鬆": "Beach time",
  "衝浪": "Surfing",
  "文化寺廟": "Culture and temples",
  "SPA 按摩": "Spa and massage",
  "美食探索": "Food",
  "購物": "Shopping",
  "瑜伽靈修": "Yoga and wellness",
  "夜生活": "Nightlife",
  "親子活動": "Kids' activities",
  "浮潛潛水": "Snorkelling and diving",
  "自然健行": "Nature and hiking",
  "網美打卡": "Instagram spots",
  "泛舟": "Rafting",
  "ATV 越野": "ATV",
  "海灘俱樂部": "Beach clubs",
  "火山健行": "Volcano hiking",
  "沙努爾碼頭 → 佩尼達島快艇": "Sanur harbour → Nusa Penida fast boat",
  "沙努爾碼頭 → 藍夢島快艇": "Sanur harbour → Nusa Lembongan fast boat",
  "佩尼達島、藍夢島船班：須提早 1 小時到港口報到": "Nusa Penida and Lembongan boats: check in at the harbour 1 hour early",
  "在表演附近吃，吃完走過去": "Eat near the show, then walk over",
  "多數飯店 15:00 後才能進房，可先寄放行李": "Most hotels let you in after 15:00; you can drop your luggage first",
  "日": "Sun",
  "一": "Mon",
  "二": "Tue",
  "三": "Wed",
  "四": "Thu",
  "五": "Fri",
  "六": "Sat",
  "2027 年 3 月 8 日 06:00 到 3 月 9 日 06:00": "06:00 on 8 March 2027 to 06:00 on 9 March 2027",
  "機場": "Airport",
  "北部": "North Bali",
  "烏魯瓦圖廟": "Uluwatu Temple",
  "烏布皇宮": "Ubud Palace",
  "濱海飯店": "Beachfront hotels",
  "泳池 Villa": "Pool villas",
  "平價飯店": "Budget hotels",
  "平價 Villa": "Budget villas",
  "美食街": "Food streets",
  "五星": "Five-star",
  "渡假村": "Resorts",
  "樹屋竹屋": "Treehouses and bamboo houses",
  "瑜伽": "Yoga",
  "頂級奢華": "Top luxury",
  "新開幕": "Newly opened",
  "飯店": "Hotels",
  "海景＋Villa": "Sea view + villas",
  "Villa＋渡假村": "Villas + resorts",
  "懸崖 Villa": "Cliff-top villas",
  "海景飯店": "Sea-view hotels",
  "阿雅娜": "AYANA",
  "平價": "Budget",
  "五星渡假村": "Five-star resorts",
  "全包式": "All-inclusive",
  "海灘飯店": "Beach hotels",
  "市區飯店": "Town hotels",
  "優缺點": "Pros and cons",
  "渡假村＋Villa": "Resorts + villas",
  "海景平價": "Budget sea view",
  "全攻略": "Full guide",
  "區域攻略": "Area guide",
  "四人房": "Family rooms (4 people)",
  "Kids Club": "Kids Club",
  "滑水道": "Waterslides",
  "蜜月": "Honeymoon",
  "平價精品": "Budget boutique",
  "文化": "Culture",
  "市場": "Market",
  "寺廟": "Temple",
  "自然": "Nature",
  "景觀": "Scenery",
  "打卡": "Photo spot",
  "咖啡": "Coffee",
  "動物園": "Zoo",
  "海洋公園": "Marine park",
  "表演秀": "Show",
  "瀑布": "Waterfall",
  "網美": "Instagram",
  "泳池": "Pool",
  "探險": "Adventure",
  "靈修": "Wellness",
  "娛樂": "Entertainment",
  "美食": "Food",
  "SPA": "Spa",
  "村落": "Village",
  "農場": "Farm",
  "漂流": "Tubing",
  "動物": "Animals",
  "水上樂園": "Water park",
  "海龜": "Turtles",
  "夜遊": "Night out",
  "主題樂園": "Theme park",
  "VR娛樂": "VR games",
  "下午茶": "Afternoon tea",
  "活動": "Activity",
  "餐廳": "Restaurant",
  "摩天輪": "Ferris wheel",
  "Puppy Yoga": "Puppy Yoga",
  "健身療癒": "Wellness club",
  "Rock Bar": "Rock Bar",
  "海鮮": "Seafood",
  "Go Kart": "Go-kart",
  "騎駱駝": "Camel ride",
  "火舞": "Fire dance",
  "騎行": "Cycling",
  "秘境": "Hidden spot",
  "滑翔翼": "Paragliding",
  "觀光": "Sightseeing",
  "吃到飽": "Buffet",
  "水上活動": "Water sports",
  "表演": "Show",
  "浮潛": "Snorkelling",
  "自行車": "Cycling",
  "釣魚": "Fishing",
  "攀岩": "Climbing",
  "ATV": "ATV",
  "火山": "Volcano",
  // ── 旅遊記帳 ──
  "峇里島旅遊記帳": "Bali Trip Budget Tracker",
  "記帳需要開啟瀏覽器的 JavaScript。": "The budget tracker needs JavaScript turned on in your browser.",
  "雲端的帳本已經被刪除，這台裝置上的還在": "The cloud copy was deleted; the one on this device is still here",
  "同步中…": "Syncing…",
  "沒有網路，連線後自動同步": "Offline; will sync when you're back online",
  "暫時連不上，稍後自動再試": "Can't connect right now; will try again shortly",
  "已同步": "Synced",
  "代碼是 12 個英文字母和數字": "The code is 12 letters and numbers",
  "連不上網路，請稍後再試": "Can't connect. Please try again later",
  "找不到這個代碼，請再核對一次": "Code not found. Please check it again",
  "暫時連不上，請稍後再試": "Can't connect right now. Please try again later",
  "這本帳的資料讀不出來": "This budget book's data can't be read",
  "已打開同步的帳本": "Opened the synced budget book",
  "會帶入你排好的 {days} 天行程，每個項目填上金額就好。": "Your {days}-day plan will be brought in; just fill in the amounts.",
  "事先付的、當場付的分開記，自動換算印尼盾。沒有網路也能記。": "Prepaid and pay-on-the-day costs are kept separate and converted to rupiah automatically. Works offline too.",
  "你平常用哪種錢？": "Which currency do you usually use?",
  "只用印尼盾，不用換算": "Rupiah only, no conversion",
  "等於多少印尼盾？": "equals how many rupiah?",
  "去幾天": "How many days",
  "輸入同步代碼": "Enter a sync code",
  "先排行程，再帶進來": "Plan your trip first, then bring it in",
  "<button type=\"button\" class=\"tb-link\" data-act=\"setup-cancel\">取消</button>": "<button type=\"button\" class=\"tb-link\" data-act=\"setup-cancel\">Cancel</button>",
  "正在查今天的匯率…": "Looking up today's rate…",
  "{date} 的市場參考匯率。可以改成你實際換到的匯率。": "Market reference rate for {date}. Change it to the rate you actually got.",
  "查不到匯率，請自己填，之後可以改。": "Couldn't find a rate. Enter one yourself; you can change it later.",
  "<span class=\"a none\">填金額</span>": "<span class=\"a none\">Add amount</span>",
  "<span class=\"tb-tag pre\">事先已付</span>": "<span class=\"tb-tag pre\">Prepaid</span>",
  "<span class=\"tb-tag spot\">當場付</span>": "<span class=\"tb-tag spot\">Paid on the day</span>",
  "還要付 {home}": "{home} still to pay",
  "預估・事先付": "Estimate · prepay",
  "預估・當場付": "Estimate · pay on the day",
  "{title}攻略": "Guide for {title}",
  "<p class=\"tb-empty\">這天還沒有項目</p>": "<p class=\"tb-empty\">Nothing on this day yet</p>",
  "<span class=\"d off\">出發前</span><h2>機票、證件、保險</h2>": "<span class=\"d off\">Before you go</span><h2>Flights, documents, insurance</h2>",
  "今天　": "Today · ",
  "<span class=\"d off\">其他</span><h2>已不在行程裡的帳</h2>": "<span class=\"d off\">Other</span><h2>No longer in your plan</h2>",
  "{days} 天": "{days} days",
  "設定": "Settings",
  "<button type=\"button\" class=\"tb-sync\" data-act=\"sync-open\"><span>帳只存在這台裝置。開啟同步，換手機也看得到。</span><b>開啟同步</b></button>": "<button type=\"button\" class=\"tb-sync\" data-act=\"sync-open\"><span>This book is only on this device. Turn on sync to see it on your new phone too.</span><b>Turn on sync</b></button>",
  "已經花了": "Spent so far",
  "約 {IDR}": "about {IDR}",
  "加上預估共 {home}": "{home} including estimates",
  "事先已付款": "Prepaid",
  "當場付款": "Paid on the day",
  "還要付": "Still to pay",
  "到當地還要付約": "Still to pay locally: about",
  "{home}，換錢可以抓這個數。": "{home}, a good amount to exchange.",
  "（{x}）": " ({x})",
  "只看{rest}": "Only {rest}",
  "還要付的": "still to pay",
  "看全部": "Show all",
  "<p class=\"tb-empty\">這裡還沒有帳。</p>": "<p class=\"tb-empty\">Nothing recorded here yet.</p>",
  "＋ 記一筆": "+ Add expense",
  "要把行程帶進哪本帳？": "Which budget book should this plan go into?",
  "你剛從行程規劃帶來 {days} 天的行程。更新行程時，已經記過的帳都會留著。": "You just brought a {days}-day plan from the trip planner. Updating the plan keeps everything you've already recorded.",
  "更新「{name}」的行程": "Update the plan in \"{name}\"",
  "開一本新的帳": "Open a new budget book",
  "先不要帶入": "Don't bring it in yet",
  "幣別": "Currency",
  "補上 000": "Add 000",
  "修改這筆付款": "Edit this payment",
  "付了多少？": "How much did you pay?",
  "付款方式": "Payment type",
  "誰付的": "Paid by",
  "可以不填": "Optional",
  "付款日期": "Payment date",
  "記一筆": "Add expense",
  "項目": "Item",
  "例如：椰子水、小費": "For example: coconut water, tips",
  "哪一天": "Which day",
  "類別": "Category",
  "實際付款": "Payments",
  "事先已付": "Prepaid",
  "當場付": "Paid on the day",
  "刪除": "Delete",
  "＋ 再記一筆付款（尾款、加購）": "+ Add another payment (balance, extras)",
  "預估金額（還沒付也能先填）": "Estimate (fill in before you pay)",
  "預估多少？": "Estimated amount?",
  "打算事先付": "Plan to prepay",
  "打算當場付": "Plan to pay on the day",
  "打算什麼時候付": "When do you plan to pay?",
  "已經付清，沒有尾款": "Fully paid, nothing left to pay",
  "<button type=\"button\" class=\"tb-btn danger\" data-act=\"item-del\">移除</button>": "<button type=\"button\" class=\"tb-btn danger\" data-act=\"item-del\">Remove</button>",
  "儲存": "Save",
  "看不懂這個金額，請只填數字，例如 350,000": "That amount doesn't look right. Use numbers only, for example 350,000",
  "請填金額；要拿掉這筆，請按上面的「刪除」": "Enter an amount; to remove this payment, press \"Delete\" above",
  "請填金額": "Enter an amount",
  "已記下 {cur}": "Recorded {cur}",
  "已儲存": "Saved",
  "開啟同步": "Turn on sync",
  "會產生一組代碼。在另一台手機或電腦輸入代碼，就能打開同一本帳，旅伴也可以一起記。": "You'll get a code. Enter it on another phone or computer to open the same budget book; your travel companions can add expenses too.",
  "不用註冊。拿到代碼的人都能看、也能改這本帳，請只給一起旅行的人。帳會存在 gobaligo.id 的伺服器，兩年沒有更新就自動刪除，你也可以隨時刪除。": "No account needed. Anyone with the code can see and edit this book, so only share it with the people you travel with. The book is stored on the gobaligo.id server and deleted automatically after two years without updates; you can delete it any time.",
  "我已經有代碼": "I already have a code",
  "同步代碼": "Sync code",
  "在另一台裝置掃 QR code，或輸入代碼": "Scan the QR code on another device, or enter the code",
  "複製連結": "Copy link",
  "拿到代碼的人都能看、也能改。把代碼存起來，換手機時用得到。": "Anyone with the code can see and edit. Keep the code; you'll need it if you change phones.",
  "這台裝置停止同步": "Stop syncing on this device",
  "刪除雲端上的帳本": "Delete the cloud copy",
  "兩個動作都會保留這台裝置上的帳。": "Both keep the budget book on this device.",
  "12 碼代碼": "12-character code",
  "打開帳本": "Open budget book",
  "帳本名稱": "Book name",
  "出發日期": "Departure date",
  "天數": "Days",
  "1 {name}等於多少印尼盾？": "1 {name} equals how many rupiah?",
  "只影響之後記的帳和預估，已經付的照當時的匯率。": "Only affects new entries and estimates; past payments keep the rate at the time.",
  "用今天的參考匯率": "Use today's reference rate",
  "儲存設定": "Save settings",
  "匯出 Excel 可開的 CSV": "Export CSV (opens in Excel)",
  "所有帳本": "All budget books",
  "（使用中）": " (in use)",
  "打開": "Open",
  "貨幣在開帳本時選定。要換貨幣，請開一本新的。": "The currency is set when you open a book. To change it, open a new book.",
  "選錯貨幣？還沒記帳，直接開一本新的就好。": "Chose the wrong currency? You haven't recorded anything yet, so just open a new book.",
  "復原": "Undo",
  "已刪除這筆付款": "Payment deleted",
  "已移除": "Removed",
  "查不到匯率，請稍後再試": "Couldn't find a rate. Please try again later",
  "確定刪除？": "Delete for sure?",
  "已從這台裝置刪除": "Deleted from this device",
  "行程已更新，記過的帳都還在": "Plan updated; everything you recorded is still there",
  "開啟中…": "Turning on…",
  "暫時開不了，請稍後再試": "Can't turn it on right now. Please try again later",
  "現在沒有網路，連線後再開": "You're offline; turn it on once you're connected",
  "已複製": "Copied",
  "複製這個連結": "Copy this link",
  "確定停止？代碼請先存好": "Stop for sure? Save the code first",
  "這台裝置已停止同步": "Sync stopped on this device",
  "確定刪除？其他裝置會停止同步": "Delete for sure? Other devices will stop syncing",
  "已刪除雲端上的帳本": "Cloud copy deleted",
  "刪除失敗，請確認網路後再試一次": "Delete failed. Check your connection and try again",
  "請填 1 單位換多少印尼盾": "Enter how many rupiah 1 unit buys",
  "請填大於 0 的數字": "Enter a number greater than 0",
  "{hotelRegion}住宿 {nights} 晚": "{hotelRegion} stay, {nights} nights",
  "交通（包車、叫車）": "Transport (private driver, ride-hailing)",
  "船票": "Boat tickets",
  "機票、船票": "Flights and boat tickets",
  "機票": "Flights",
  "簽證、觀光稅": "Visa and tourist levy",
  "網卡": "SIM card",
  "旅遊保險": "Travel insurance",
  "峇里島旅行": "Bali trip",
  "未命名": "Untitled",
  "日程": "Day",
  "狀態": "Status",
  "金額": "Amount",
  "折合{name}": "In {name}",
  "匯率": "Rate",
  "已不在行程裡": "No longer in your plan",
  "已付": "Paid",
  "預估未付": "Estimated, not paid",
  "事先付": "Prepay",
  "新台幣": "New Taiwan dollar",
  "人民幣": "Chinese yuan",
  "港幣": "Hong Kong dollar",
  "新加坡幣": "Singapore dollar",
  "馬來西亞令吉": "Malaysian ringgit",
  "日圓": "Japanese yen",
  "澳幣": "Australian dollar",
  "美元": "US dollar",
  "印尼盾": "Indonesian rupiah",
  "門票活動": "Tickets and activities",
  "餐飲": "Food and drink",
  "交通": "Transport",
  "行前準備": "Pre-trip",
  "出發日碰到寧靜日（{date}）：機場關閉，飛機不能降落，請改出發日期。": "Your arrival day falls on Nyepi ({date}): the airport is closed and no flights can land. Please change your start date.",
  "回程日碰到寧靜日（{date}）：機場關閉，飛機不能起飛，請改回程日期。": "Your departure day falls on Nyepi ({date}): the airport is closed and no flights can take off. Please change your return date.",
  "第 {n} 天寧靜日不能開車換飯店：請調整住宿，讓前一區多住一晚或少住一晚。": "Day {n} is Nyepi, so you can't drive to a new hotel that day. Adjust your stays so the first area has one night more or one night fewer.",
  "第 {n} 天是寧靜日（{date}）：全島停擺，那天會排成整天留在飯店。": "Day {n} is Nyepi ({date}): the whole island shuts down, so that day is planned as a full day at your hotel.",
  "寧靜日・整天留在飯店": "Nyepi: a full day at the hotel",
  "06:00 起 24 小時全島不能出門，飯店可以照常使用，晚上要拉上窗簾、不開大燈": "From 06:00, nobody may go outside for 24 hours. Hotel facilities stay open; at night keep the curtains closed and the lights low.",
  "在飯店裡吃（寧靜日飯店會供餐）": "Eat at the hotel (hotels serve meals on Nyepi)",
  "寧靜日（Nyepi）全島停擺：機場關閉、不能上街，也不能開車，請提前把要買的東西買好。": "Nyepi shuts the whole island down: the airport is closed and nobody may go out or drive. Buy anything you need beforehand.",
  "今晚是寧靜日前夕，各村有 Ogoh-ogoh 遊行，值得一看；部分道路管制，車程可能變長。明天整天不能出門，要買的東西今天先買好。": "Tonight is the eve of Nyepi, with Ogoh-ogoh parades in every village, well worth seeing. Some roads are closed, so drives may take longer. Tomorrow you can't go out at all, so buy what you need today.",
  "寧靜日：整天留在飯店": "Nyepi: stay at the hotel all day",
  "<p class=\"tp3-plan-note\">寧靜日整天留在飯店，不用 Plan B。</p>": "<p class=\"tp3-plan-note\">Nyepi is a full day at the hotel, so no Plan B is needed.</p>",
  "寧靜日全島不能出門，這天不能加景點。": "Nobody may go out on Nyepi, so you can't add places to this day.",
  "2028 年 3 月 26 日 06:00 到 3 月 27 日 06:00": "06:00 on 26 March 2028 to 06:00 on 27 March 2028",
  "2029 年 3 月 15 日 06:00 到 3 月 16 日 06:00": "06:00 on 15 March 2029 to 06:00 on 16 March 2029",
  "2030 年 3 月 5 日 06:00 到 3 月 6 日 06:00": "06:00 on 5 March 2030 to 06:00 on 6 March 2030",
  "2031 年 3 月 24 日 06:00 到 3 月 25 日 06:00": "06:00 on 24 March 2031 to 06:00 on 25 March 2031",
  "2032 年 3 月 12 日 06:00 到 3 月 13 日 06:00": "06:00 on 12 March 2032 to 06:00 on 13 March 2032",
  "填資料時哪裡卡住、哪個選項看不懂？": "Got stuck on a field, or found an option confusing?",
  "住宿區域好選嗎？車程跟你實際跑過的差多少？": "Was it easy to pick areas? Do the drive times match what you've experienced?",
  "這份行程會不會太趕、順序順不順？": "Is this plan too rushed? Does the order make sense?",
  "公測中，想聽你的意見": "Public beta: tell us what you think",
  "到討論區留言": "Reply on our forum (in Chinese)",
  "大家的公測回饋": "Beta feedback",
  "來自峇里島討論區的最新留言，大約每 30 分鐘更新。": "Latest replies from our Bali forum, updated about every 30 minutes.",
  "看整串討論、留言": "Read the thread and reply",
};

/** 景點名稱、備註（鍵＝景點 id，行尾註解是繁中名稱，方便搜尋）。站長手動維護：後台新增景點後補一行；沒翻譯的備註在這個語言不顯示 */
export const SPOTS: Record<string, { name?: string; notes?: string }> = {
  "souvenir": { name: "Souvenir shopping" }, // 伴手禮採買
  "u_palace": { name: "Ubud Palace", notes: "Free to visit by day; paid traditional Balinese dance shows in the evening" }, // 烏布皇宮
  "u_market": { name: "Ubud Market" }, // 烏布市場 Ubud Art Market
  "u_tirta": { name: "Tirta Empul Temple", notes: "A sacred temple with holy purification pools: follow the dress code and etiquette, and watch your step on the wet floor by the pools" }, // 聖泉寺
  "u_monkey": { name: "Sacred Monkey Forest", notes: "Lots of macaques roam freely. Don't feed, touch or stare at them. Think twice before bringing small children!" }, // 聖猴森林
  "u_terraces": { name: "Ubud Rice Terraces" }, // 烏布梯田
  "u_skywalk": { name: "Ubud Skywalk" }, // 烏布天空步道
  "u_coffee": { name: "Volcano-view coffee", notes: "It's cooler up in the mountains morning and evening; bring a light jacket and keep an eye on your belongings" }, // 火山咖啡
  "u_zoo": { name: "Bali Safari Park (Taman Safari)", notes: "A big outdoor park with strong sun: wear comfortable shoes and breathable clothes, use sunscreen and drink water" }, // 峇里島野生動物園 Taman Safari
  "u_marine": { name: "Marine Safari", notes: "A park focused on marine life and experiences; plan half a day" }, // 海洋公園 Marine Safari
  "u_varuna": { name: "Varuna aquarium theatre", notes: "An underwater-themed theatre show combined with dinner" }, // Varuna 水族劇場
  "u_waterfall": { name: "Kanto Lampo Waterfall", notes: "The forest paths, steps and rocks around the waterfall and pool can be wet or mossy" }, // Kanto Lampo 瀑布
  "u_fairy": { name: "Taman Dedari", notes: "At busy times or for meals, check bookings and seating with the venue first" }, // 仙女園 Taman Dedari
  "u_junglepool": { name: "Wanna Jungle Pool & Bar, Ubud", notes: "A three-level pool bar inside a resort, with winding pools, lounge seating and light meals; good for relaxing by the pool with jungle valley views" }, // 烏布叢林泳池俱樂部 Wanna Jungle Pool & Bar
  "u_jeep": { name: "Sunrise volcano jeep" }, // 日出火山吉普車
  "u_sunsetjeep": { name: "Sunset jeep" }, // 日落吉普車
  "u_singing": { name: "Sound bowl healing", notes: "A singing bowl session that resonates with nature's energy for full body-and-mind relaxation" }, // 頌缽音療
  "u_swing": { name: "Jungle swing" }, // 叢林鞦韆
  "u_mario": { name: "Jungle go-kart" }, // 叢林瑪利歐賽車
  "su_food": { name: "Ubud food" }, // 想吃烏布美食
  "u_spa": { name: "Ubud spa" }, // 烏布SPA
  "u_penglipuran": { name: "Penglipuran traditional village" }, // Penglipuran 傳統村落
  "u_farmhouse": { name: "Bali Farm House", notes: "Looks just like an Alpine farm" }, // Bali Farm House
  "u_cave_rafting": { name: "River tubing through caves", notes: "Outdoor fun for families and elderly travellers who can manage stairs" }, // River Tubing 洞穴漂流河
  "su_bird_park": { name: "Bali Bird Park", notes: "Bali Bird Park" }, // Bali Bird Park
  "su_reptile_park": { name: "Bali Reptile Park", notes: "Bali Reptile Park" }, // Bali Reptile Park
  "rafting": { name: "Rafting", notes: "White-water rafting" }, // Rafting
  "atv": { name: "ATV", notes: "Off-road through the jungle" }, // ATV
  "k_surf": { name: "Surf lesson on Kuta Beach" }, // 庫塔海灘學衝浪
  "k_waterbom": { name: "Waterbom water park", notes: "Food and some services inside are paid with a waterproof Splash Band you top up; unused credit is refunded when you leave. Rent a locker for valuables." }, // Waterbom 水上樂園
  "k_beachwalk": { name: "Beachwalk mall", notes: "The road outside is one-way and jams from late afternoon; for Grab or Gojek, use the mall's designated pick-up point and allow extra time." }, // Beachwalk 購物中心
  "k_turtle": { name: "Turtle conservation centre" }, // 海龜中心
  "k_beerbus": { name: "Kuta beer bus", notes: "Free-flow drinks and snacks on board; drink responsibly and follow the staff's safety rules" }, // 庫塔啤酒巴士
  "k_food": { name: "Kuta food" }, // 庫塔美食
  "k_spa": { name: "Spa and massage", notes: "Popular spas need booking" }, // SPA按摩
  "k_trans": { name: "Trans Studio Bali", notes: "Live shows run at set times; check the day's showtimes and any rides under maintenance when you arrive." }, // Trans Studio Bali
  "k_vr": { name: "Zone Out VR park", notes: "Closed for a break 14:00–17:00 on Saturdays; keep this in mind for weekend afternoons" }, // Zone Out VR遊樂場
  "k_azul": { name: "Azul Beach Club afternoon tea" }, // Azul Beach Club下午茶
  "se_daytour": { name: "Seminyak day tour", notes: "See all of Seminyak in a day" }, // 水明漾一日遊
  "se_food": { name: "Seminyak food" }, // 水明漾美食
  "se_club": { name: "Seminyak's top 5 clubs" }, // 水明漾五大夜店
  "se_spa": { name: "Spa and massage" }, // SPA按摩
  "se_shooter": { name: "Shooter Bali", notes: "Quieter and more relaxed right after opening at noon, busier at night and weekends. Jl. Petitenget gets heavy traffic from late afternoon to late night, so allow extra time." }, // Shooter Bali
  "se_mookiland": { name: "Mookiland Park", notes: "Tickets are usually single entry with no re-entry; children must be with an adult and follow each ride's age and safety rules. Roads between Kerobokan and Seminyak or Canggu jam at rush hour, so allow extra time." }, // Mookiland Park
  "se_horse": { name: "Horse riding on the beach", notes: "The stables are closed on Sundays; plan around them at weekends" }, // 沙灘騎馬
  "se_eatstreet": { name: "Eat Street" }, // 美食一條街
  "se_sunset": { name: "Sunset sea-view restaurant" }, // 夕陽海景餐廳
  "cg_tanah": { name: "Tanah Lot Temple", notes: "Expect traffic both ways at sunset" }, // 海神廟（Tanah Lot）
  "cg_labrisa": { name: "La Brisa restaurant", notes: "A lively beach club with pools, beach access and dining" }, // La Brisa 最美餐廳
  "cg_horse": { name: "Horse riding on the beach", notes: "Install WhatsApp before you go; operators and drivers usually confirm pick-up times and details on WhatsApp the day before" }, // 沙灘騎馬
  "cg_surf": { name: "Surfing in Canggu", notes: "Check the day's session time and tide with your instructor or surf shop in advance" }, // 長谷衝浪
  "cg_spa": { name: "Spa and massage", notes: "Book early in high season or on rainy evenings" }, // SPA按摩
  "cg_beachclub": { name: "Beach club" }, // 海灘俱樂部
  "cg_market": { name: "Shopping and weekend markets", notes: "Stalls usually start with high prices, and some items are generic wholesale rather than local brands; compare prices and bargain a little for jewellery or clothes" }, // 購物/假日市集
  "cg_wheel": { name: "The Wheel ferris wheel", notes: "Height and sea winds make a difference; it may close in rain or strong wind" }, // The Wheel 摩天輪
  "cg_kids": { name: "Mookiland Park for kids", notes: "One of Bali's biggest children's play parks. A new Water Zone opened in 2026 with three areas by age, all included in one ticket" }, // Mookiland Park 親子樂園
  "cg_food": { name: "Food and cafés" }, // 美食/咖啡廳
  "cg_spa2": { name: "Spa treatment" }, // 享受SPA
  "cg_puppyyoga": { name: "Puppy Yoga", notes: "Closed on Wednesdays and open only until 14:00 on Sundays; places are limited, so book online and check the session time" }, // Puppy Yoga
  "cg_holywings": { name: "Holywings Wellness Club", notes: "For hot classes or the hot-and-cold recovery area, bring a change of clothes, swimwear or a towel, and plenty of water" }, // Holywings Wellness Club
  "ji_gwk": { name: "GWK Cultural Park", notes: "A huge park with lots of walking in the open and strong sun by day: wear comfortable shoes and breathable clothes and bring sunscreen, a hat, rain gear and water (park shuttles may be available)" }, // 神鷹文化廣場（GWK）
  "ji_rockbar": { name: "Rock Bar (book ahead)", notes: "At busy times there can be a queue for the resort shuttle or inclinator to the bar; arrive early for sunset and check non-guest access, seating minimum spends and the dress code" }, // 預約 Rock Bar
  "ji_seafood": { name: "Sunset seafood restaurant", notes: "Arrive early or book for a front-row sea-view table at sunset" }, // 夕陽海鮮餐廳
  "ji_shopping": { name: "Shopping at Samasta Lifestyle Village", notes: "A semi-open-air mall that's hot and sunny by day and more pleasant in the evening; shelter in shops or covered walkways during afternoon storms" }, // Samasta Lifestyle Village 逛街
  "ji_annspa": { name: "ANN SPA (five-star reviews, Taiwanese owner)", notes: "Book ahead at busy times to confirm your treatment and time, so you don't wait long or find it fully booked" }, // 台灣老闆娘五星好評 ANN SPA
  "ji_spa": { name: "Other spas and massage" }, // 其他SPA按摩
  "ji_samasta": { name: "Wahaha pork ribs", notes: "Bali's best-known pork rib chain. Expect to wait at peak meal times (some visitors waited about 30 minutes); avoid the rush or check seating in advance" }, // Wahaha 豬肋排用餐
  "ji_gokart": { name: "Go-kart", notes: "Some corners can be slippery and tight bends are challenging; don't overestimate your speed and follow the staff's safety instructions. Wear closed shoes and comfortable clothes, and use sunscreen and drink water" }, // 玩Go Cart
  "ji_beachclub": { name: "Azure Beach Club & Restaurant Jimbaran", notes: "Book popular beach clubs ahead for sunset or weekends" }, // Azure beach club & restaurant Jimbaran
  "ji_camel": { name: "Horse or camel ride on the beach", notes: "Open only 08:00–11:00 and 16:00–19:00. Late afternoon brings sea breeze and sunset light; book ahead for busy times or groups and confirm the meeting point" }, // 沙灘騎馬/騎駱駝
  "ji_hightea": { name: "Luxury afternoon tea", notes: "Afternoon tea venues often have a dress code (for example casual chic, no flip-flops; check the venue's rules)" }, // 超五星下午茶
  "ul_temple": { name: "Uluwatu Temple", notes: "Lots of wild macaques here, known for grabbing sunglasses, hats, bags and small items. Put your things away, don't carry food or plastic bags, and keep your distance from the monkeys" }, // 烏魯瓦圖廟
  "ul_kecak": { name: "Kecak fire dance", notes: "The temple entry ticket and the Kecak show ticket are usually sold separately; buying online cuts queueing, and arrive early for good central seats" }, // 震撼火舞（Kecak）
  "ul_oneeighty": { name: "Oneeighty cliff pool", notes: "Usually needs booking; book even earlier for weekends and busy times" }, // Oneeighty 懸崖泳池
  "ul_highway": { name: "Blue cliff road (Tanah Barak Cliff)" }, // 藍色/斷崖公路(Tanah Barak Cliff)
  "ul_beach": { name: "Hidden beaches" }, // 秘境沙灘探索
  "ul_paraglide": { name: "Paragliding", notes: "Paragliding depends heavily on wind and weather and may be delayed or cancelled in poor conditions" }, // 玩滑翔翼
  "ul_vw": { name: "VW convertible tour", notes: "Open or semi-open classic cars mean lots of sun and sea wind; wear sunscreen, a hat and sunglasses" }, // VW敞篷車觀光
  "ul_surf": { name: "Surf lessons" }, // 衝浪課程
  "ul_spa": { name: "Spa and massage" }, // SPA按摩
  "ul_beachclub": { name: "Beach club" }, // 海灘俱樂部
  "ul_food": { name: "Food picks" }, // 美食推薦
  "ul_kidsrest": { name: "Family-friendly restaurant" }, // 親子餐廳
  "ul_puppyyoga": { name: "Puppy Yoga" }, // Puppy Yoga
  "nd_buffet": { name: "Five-star buffet" }, // 五星餐廳吃到飽
  "nd_lobster": { name: "Mr Lobster seafood", notes: "For peak dinner times or groups, book ahead on WhatsApp or LINE; you can also ask about the hidden menu, air-conditioned private rooms, and pick-up or delivery around Nusa Dua and the southern peninsula" }, // 龍蝦先生海鮮大餐
  "nd_bali_collection": { name: "Shopping at Bali Collection", notes: "A semi-open mall with garden courtyards, sunny and humid in the outdoor walkways by day; some restaurants and shops may have queues at peak times" }, // Bali Collection 購物
  "nd_watersport": { name: "Benoa Watersport", notes: "Book online so you don't get overcharged on site" }, // 南灣水上活動
  "nd_devdan": { name: "Devdan Show", notes: "Book seats ahead on busy dates or with a group to get a better view" }, // Devdan Show 天譚秀
  "nd_spa": { name: "Spa and massage" }, // SPA按摩
  "nd_snorkel": { name: "Snorkelling (kids)" }, // （兒童）浮潛
  "sa_icon": { name: "Icon Bali Mall", notes: "A large mall combining shopping, dining and the seafront promenade" }, // Icon Bali 購物中心
  "sa_cycling": { name: "Sanur village e-bike tour", notes: "A guided e-bike ride through authentic Balinese villages and a traditional local market" }, // 沙努爾鄉村電動自行車之旅自行車
  "sa_turtle": { name: "Turtle conservation centre" }, // 海龜中心
  "sa_fishing": { name: "Sea fishing trip" }, // 出海釣魚
  "sa_aerox": { name: "AeroXSpace indoor playground", notes: "A huge indoor space-themed playground" }, // AeroXSpace 室內遊樂場
  "sa_climbing": { name: "Clip'n'Climb climbing", notes: "Indoor climbing and fun challenges for all ages to burn off energy" }, // Clip'n'Climb 攀岩
  "sa_spa": { name: "Spa and massage" }, // SPA按摩
  "sa_snorkel": { name: "Offshore snorkelling", notes: "A snorkelling spot 10 minutes by boat from Sanur; 1.5 hours among colourful fish, coral reefs and underwater passages" }, // 離岸浮潛
  "sa_marine": { name: "Bali Exotic Marine Park", notes: "A marine park near Sanur, known for close-up in-water encounters with dolphins" }, // Bali Exotic Marine Park
  "sa_biggarden": { name: "Big Garden Corner", notes: "Stone carvings, gardens and photo spots, a playground and a restaurant in one place" }, // Big Garden Corner
  "sa_food": { name: "Sanur food" }, // 沙努爾美食
  "sa_spa2": { name: "Sanur spa" }, // 沙努爾SPA
  "sa_sira": { name: "Sira Village Outlet", notes: "A new premium outlet on Serangan (Turtle Island)" }, // Sira Village Outlet
  "np_snorkel": { name: "Nusa Penida snorkelling day trip", notes: "Fast boat needed; plan a full day. See our island-hopping guide" }, // 佩尼達浮潛一日遊
  "np_tour": { name: "Nusa Penida sightseeing day trip", notes: "Join an island day tour (hotel pick-up, return fast boat, island driver), so there's no need to buy boat tickets or find a driver; you can see Angel's Billabong and Kelingking in a day" }, // 佩尼達景點一日遊
  "nl_tour": { name: "Nusa Lembongan day trip", notes: "Fast boat needed; plan a full day" }, // 藍夢島一日遊
  "eb_lempuyang": { name: "Gates of Heaven, Lempuyang", notes: "Early start and long queues" }, // 天空之門 Lempuyang
  "eb_tirta": { name: "Tirta Gangga water palace" }, // 恆河聖泉 Tirta Gangga
  "volcano": { name: "Volcano hike", notes: "Mount Batur sunrise hike, leaving in the small hours" }, // 火山健行
  "ko_tour": { name: "Komodo island hopping", notes: "Fly to Labuan Bajo; plan a separate trip of 3 days or more" }, // 科摩多島跳島行程
  "x_mxbaabjn": { name: "Boat from Sanur harbour" }, // 沙努爾港口搭船
  "x_mxjyd3ek": { name: "Bali Bombing Memorial (Ground Zero)" }, // 炸彈紀念碑 (Ground Zero)
  "x_mxjyhk03": { name: "Chinese temple", notes: "The lanes are narrow, so cars may drop you at the corner to walk in; allow extra time." }, // 中式廟宇
  "x_mxjymhbv": { name: "5GX Bali", notes: "The strong acceleration and G-forces aren't suitable for pregnant women, people with heart conditions or high blood pressure, epilepsy, serious neck or back problems or recent surgery; think carefully if you fear heights or get dizzy, and don't eat a big meal before riding" }, // 5GX Bali
  "x_mxjyqxgf": { name: "Bali Ice Skating Arena", notes: "The rink is cold and damp: wear trousers, long socks and warm layers (bring thick socks or a light jacket) to avoid chills and sore ankles. Beginners and families should mind other skaters and the risk of falls." }, // Bali Ice Skating Arena 室內溜冰
  "x_mxjyvl57": { name: "KOKOLOKO: around the world in this indoor playground", notes: "Weekends are busy, so entry is usually in 2-hour slots; you can pay to extend according to the venue's rules" }, // KOKOLOKO：在庫塔室內環遊 6 大城市
  "x_mxjz9rjb": { name: "Clubbing at Sky Garden", notes: "Jl. Legian is still busy with people and traffic late at night" }, // 夜店狂歡 Sky Garden
  "x_mxk01bim": { name: "Pet Nirvana pet café", notes: "Raccoons and other animals may have set rest times every 3 hours, so respect their breaks and visit other areas; always follow staff instructions, and people with animal allergies shouldn't enter the interaction areas." }, // Pet Nirvana 寵物天堂與毛小孩療癒互動
  "x_mxk06igk": { name: "Clubbing", notes: "Opening hours vary from club to club" }, // 夜店狂歡
  "x_mxk3tgoo": { name: "Cooking class" }, // 美食烹飪課
  "x_mxkil75l": { name: "Art galleries", notes: "Keep a respectful distance from the paintings; if you plan to buy one, check its size and how to carry it home" }, // 逛藝廊
  "x_mxkj1ord": { name: "Shopping at Seminyak Square / Seminyak Village", notes: "Seminyak's main street is busy and jammed from late afternoon into the evening; allow extra time" }, // 購物 Seminyak Square/Seminyak Village
  "x_mxkjkur2": { name: "Surfing in Seminyak", notes: "Check the day's session time and tide with your instructor or surf shop in advance" }, // 水明漾衝浪
  "x_mxkketvz": { name: "Atlas Beach Fest", notes: "Part of the general entry fee can be used for food and drinks; daybeds and VIP areas usually have minimum spends" }, // Atlas Beach Fest
  "x_mxkki0qd": { name: "Finns Beach Club", notes: "General entry usually has no fixed fee, but daybeds and cabanas have minimum spends that vary by season and time; it's very busy at sunset and peak times" }, // Finns Beach Club
  "x_mxkklq25": { name: "Café del Mar beach club", notes: "General entry and some poolside areas may have no fee or minimum spend, but poolside daybeds usually do; check and book in advance" }, // Cafe del Mar 海灘俱樂部
  "x_mxkkqkyz": { name: "Atlas Super Club", notes: "At club times there's a legal minimum entry age (21+ for some events or areas); bring valid ID" }, // Atlas Super Club 夜店
  "x_mxkm0354": { name: "Shopping in Canggu", notes: "Several well-known shopping spots; tap \"Guide\" for details" }, // 長谷購物
  "x_mxkm7d6o": { name: "Yoga class", notes: "Mats, props, drinking water and towels are provided. Basic English is enough for the class" }, // 瑜珈課程
  "x_mxkmaz22": { name: "Cooking or craft class", notes: "Check class times and book in advance" }, // 烹飪課/手工藝課
  "x_mxknrstn": { name: "Grilled corn on Jimbaran Beach", notes: "Vendors grill and brush on sauce to order, usually sweet, savoury or spicy; check the flavour and price before ordering and bring small rupiah notes for change." }, // 金巴蘭海灘烤玉米
  "x_mxoajaef": { name: "Camel ride on the beach", notes: "Book busy times and sunset rides online in advance; places are limited" }, // 沙灘騎駱駝
  "x_mxoao3fk": { name: "Wanaku Chinese restaurant", notes: "Upstairs in Sidewalk Jimbaran mall; after lunch it's easy to continue to AYANA or Uluwatu" }, // Wanaku 中式料理
  "x_mxobhj7i": { name: "Suluban Beach (hidden beach)", notes: "You walk down many steps and through narrow rock caves and gaps between boulders; at high tide parts of the path or beach can flood. Not suitable for strollers or limited mobility" }, // Suluban Beach秘境沙灘
  "x_mxobkxcz": { name: "Padang Padang Beach (hidden beach)", notes: "Usually visited by day; the beach shrinks at high tide, so go in daylight and check the tide times" }, // Padang Padang Beach 秘境沙灘
  "x_mxoboio9": { name: "Green Bowl Beach (hidden beach)", notes: "Lots of steps down the cliff and back up again, which is hard on knees and stamina. Not suitable for strollers or limited mobility; wear sturdy shoes" }, // Green Bowl Beach 秘境沙灘
  "x_mxoc4clp": { name: "Balangan Viewpoint", notes: "About 30 minutes for photos and views; 1 to 1.5 hours if you stay for sunset or visit the beach or cafés below" }, // Balangan Viewpoint
  "x_mxpq99y3": { name: "Manarai Beach House beach club", notes: "A seafront spot with a beach club vibe, pool and dining, good for sea breezes, drinks, meals or beach time by day. For specific seating, poolside loungers or peak dining times, book through official channels or by phone" }, // Manarai Beach House 海灘俱樂部
  "x_mxpqredu": { name: "Golf", notes: "Book VIP or VVIP rooms, lessons or peak times in advance, or confirm available slots on WhatsApp or official channels" }, // 打高爾夫球
  "x_mxpqx7ab": { name: "Piasan Restaurant", notes: "A stylish modern restaurant in Kayu Manis Nusa Dua serving traditional Italian food; good for lunch, dinner or a meal around the resort area" }, // Piasan Restaurant
  "x_mxpr35r5": { name: "Mulia five-star buffet", notes: "Often called the best all-you-can-eat buffet in Bali" }, // Mulia 五星自助餐
  "x_mxpr8eds": { name: "Dining at The Ritz-Carlton", notes: "Three memorable dining experiences: refined afternoon tea, the cliff-top Bejana restaurant and a beach grill" }, // 五星麗思卡爾頓酒店用餐
  "x_mxprckd1": { name: "Samabe Cave Dining", notes: "Places depend on the resort and need booking in advance" }, // 海灘洞穴晚餐 Samabe Cave Dining
  "x_mxpri1vo": { name: "Underwater dining at Koral, Kempinski", notes: "Book ahead and check the day's menu and seating times" }, // 凱賓斯基飯店 Koral 海底餐廳用餐
  "x_mxprlq5r": { name: "Canna Bali cliff restaurant", notes: "A seafront spot combining dining with a beach and resort club atmosphere" }, // Canna Bali的懸崖餐廳
  "x_mxprqszo": { name: "Dapur Bali cooking class", notes: "A cooking school combining local dishes and culture; good for a half-day experience around Nusa Dua or learning about Balinese food" }, // Dapur Bali 烹飪課程
  "x_mxprud5y": { name: "Kekeb Cooking Class", notes: "A hands-on cooking school focused on local dishes; good for a half-day cultural experience or learning traditional flavours" }, // Kekeb Cooking Class
  "x_mxpry635": { name: "Canna Beach Club", notes: "A beach club and dining space for sea views, meals, drinks and relaxing by the beach from day to evening" }, // Canna Beach Club
  "x_mxps1fn1": { name: "Sea fishing trip", notes: "Fishing charters are half-day or full-day; allow about 4 to 8 hours including boarding, getting to the fishing spots and returning" }, // 出海釣魚
  "x_mxps573r": { name: "Swim with dolphins at Bali Exotic Marine Park", notes: "For busy times or specific encounters, contact them first to confirm sessions and bookings" }, // Bali Exotic Marine Park 與海豚共舞
  "x_mxps9te2": { name: "Silver jewellery class", notes: "Workshops run in booked time slots; contact them in advance to confirm available sessions" }, // 銀飾製作課程
  "x_mxq83vbv": { name: "Royal pinisi cruise on Lake Batur", notes: "Volcanic lake views, a local legend performance and a boat ride in one. Kintamani is high up, with changeable lake winds and sun" }, // 巴杜爾湖皇家松根遊輪體驗
  "x_mxq89fc6": { name: "Hot springs by Lake Batur", notes: "Hot spring pools, glamping and outdoor activities in a quiet setting with mountain and lake views." }, // 巴杜爾湖畔泡溫泉
  "x_mxq8h3ee": { name: "Tegenungan Waterfall", notes: "A waterfall surrounded by tropical jungle, reached by steps down and back up. There's a shallow area for paddling below the falls" }, // Tegenungan Waterfall
  "x_mxq8mk2e": { name: "Omma Day Club waterfall views", notes: "Natural scenery with a day-club pool vibe, good for relaxing, swimming and a meal by day. Elderly visitors can take a lift down to the waterfall" }, // Omma Dayclub賞瀑布
  "x_mxqbezhn": { name: "Tukad Cepung Waterfall", notes: "A distinctive waterfall reached by a forest path, where water pours through rock clefts and a cave opening, often lit by beams of sunlight" }, // Tukad Cepung 瀑布
  "x_mxqbucyt": { name: "Ulun Danu Beratan Temple", notes: "Plan it as a separate day route or leave early, with plenty of travel buffer" }, // 水神廟 Ulun Danu Beratan Temple
  "x_mxqc039m": { name: "Half-day sunset cruise", notes: "A sunset cruise from the afternoon until 20:45 along Bali's coast; a different kind of treat for elderly travellers" }, // 郵輪半日海上行程 Sunset Cruise
  "x_mxr60ier": { name: "Hard Rock Cafe", notes: "Burgers and American classics in a lively setting; good if you like music-themed venues and a relaxed meal" }, // Hard Rock Cafe
  "x_mxr63b55": { name: "Bene Italian Kitchen", notes: "Italian food near Kuta Beach; easy to pair with a beach walk, shopping or a relaxed evening" }, // Bene Italian Kitchen
  "x_mxr6akqh": { name: "Bale Udang Mang Engking (lake huts)", notes: "Indonesian dishes served in huts over fish ponds. Kids can feed the fish" }, // Bale Udang Mang Engking 發呆亭
  "x_mxr6fq3r": { name: "Bebek Tepi Sawah", notes: "Bali's famous crispy duck rice, on the second floor of Beachwalk Shopping Center" }, // Bebek Tepi Sawah
  "x_mxr75d96": { name: "Jamie Oliver Kitchen", notes: "British chef Jamie Oliver's Italian restaurant chain in Indonesia" }, // Jamie Oliver Kitchen
  "x_mxr79teg": { name: "Temple by Ginger Moon", notes: "A restaurant hidden in a magnificent temple garden that blends tradition and modern style; as much a way to experience Balinese culture as a place to eat." }, // Temple by Ginger Moon
  "x_mxr7dlwb": { name: "TAKE Authentic Japanese Cuisine", notes: "Japanese food, sashimi and seafood in a dining room with bamboo touches" }, // TAKE Authentic Japanese Cuisine
  "x_mxr7mig3": { name: "Jackson Lily's by Ginger Moon", notes: "International home-style dishes, wine and cocktails in a stylish industrial space. Chef Dean Keddell is known for creative East-meets-West cooking" }, // Jackson Lily's by Ginger Moon
  "x_mxr7rl6u": { name: "Moonlite Kitchen & Bar", notes: "A rooftop spot with a relaxed vibe, good for sunset, a meal or drinks in Seminyak from afternoon to evening" }, // Moonlite Kitchen & Bar
  "x_mxr7w22i": { name: "Hinotori All You Can Eat", notes: "90 minutes of unlimited nigiri, sushi rolls and yakitori" }, // Hinotori All You Can Eat
  "x_mxr8euxa": { name: "Wahaha Pork Ribs", notes: "Barbecue-glazed pork ribs, pork knuckle and grills, on Sunset Road" }, // Wahaha Pork Ribs
  "x_mxr8iejz": { name: "Naughty Nuri's pork ribs", notes: "Known for pork ribs, cocktails, terrace seating and a low-key interior" }, // Naughty Nuris豬肋排
  "x_mxr8nqob": { name: "Shichirin grill restaurant", notes: "A refined Japanese restaurant with a wide range of classics, from sushi to grills" }, // Shichirin 燒烤餐廳
  "x_mxr8qtqc": { name: "Seasalt Seminyak", notes: "Beachfront seafood, plus afternoon tea, sunset dining and Sunday brunch" }, // Seasalt Seminyak
  "x_mxr8urlo": { name: "Blue 9 Beach (B9B) beach restaurant", notes: "B9B is one of Seminyak Beach's most popular beach bars and restaurants, great for sunsets and music lovers!" }, // Blue 9 Beach（B9B）沙灘餐廳
  "x_mxr8ztni": { name: "SugarSand beachfront pool restaurant", notes: "Lounge by a breathtaking infinity pool and soak up the Bali sunshine" }, // SugarSand海濱泳池餐廳
  "x_mxr93nu8": { name: "BKeto Seminyak", notes: "Enjoy great food at BKeto Seminyak, with a Balinese cake-making class or a romantic dinner with loved ones" }, // BKeto Seminyak
  "x_mxr9f2yz": { name: "The Plantation Grill Seminyak", notes: "The Plantation Grill at the Double Six luxury hotel offers a memorable meal, whether you want a fun sunset dinner or fine dining" }, // The Plantation Grill Seminyak
  "x_mxr9jpxx": { name: "Breeze by The Samaya Seminyak", notes: "On a charming seafront with sweeping sea views and romantic sunsets; ideal for dates and special celebrations" }, // Breeze by The Samaya Seminyak
  "x_mxrk4n2m": { name: "Dining at Fork Bali", notes: "A 24-hour wood-fired steakhouse with sunset views" }, // Fork Bali 用餐
  "x_mxtvz17w": { name: "Ubud Water Palace", notes: "A temple known for its lotus-pond walkway and finely carved Hindu architecture; easy to pair with a walk in central Ubud, the market or afternoon tea" }, // 烏布水皇宮
  "x_mxtw2qnm": { name: "Ubud Water Palace evening show", notes: "Shows start at 19:30 every night (closed Fridays); tickets about IDR 100,000 at the box office" }, // 烏布水皇宮夜間表演
  "x_mxtw6dl2": { name: "Café Lotus, Ubud Water Palace", notes: "A good lunch, tea or dinner stop after walking around central Ubud and visiting the water palace" }, // 烏布水皇宮 The Cafe Lotus
  "x_mxu41crs": { name: "Shotgun Social Bali", notes: "A social space with a restaurant, café, outdoor playground and bar; good for families and relaxed meals" }, // Shotgun Social Bali
  "x_mxu56ado": { name: "Camel ride on Sanur beach", notes: "Ride along the coast and take exotic photos with the camels. Sunrise and sunset rides available; good for couples, families or anyone after something different" }, // 沙努爾沙灘騎駱駝
  "x_mxu5riym": { name: "Byrd House Bali / Kids Club", notes: "A dining and leisure spot near the seafront; easy to pair with a beach walk, brunch or dinner" }, // Byrd House Bali/Kids Club
  "x_mxu5wlbu": { name: "Lamis Resto", notes: "The whole of Lamis Resto is a mid-sized playground, with lots of play equipment and a big lawn for kids to run around" }, // Lamis Resto
  "x_mxu6fc6b": { name: "Cat Cafe & Cat Boarding Sanur", notes: "A cat café with cat boarding; good for a short break between beach activities or with kids" }, // Cat Cafe & Cat Boarding Sanur
  "x_mxu6iq6j": { name: "Kidz Cafe Sanur", notes: "Dining plus a play area for kids; good for a meal, a rest or letting children burn off energy during the day" }, // Kidz Cafe Sanur
  "x_mxu6nj5y": { name: "Massimo Italian Restaurant", notes: "An Italian restaurant famous for queues at its gelato counter, with good-value, tasty food too! Book ahead at busy times" }, // Massimo Italian Restaurant
  "x_mxu6uold": { name: "Cheeky Monkeys", notes: "More of a learning and childcare centre for young children; if you plan to go, note it's open only on weekday daytimes" }, // Cheeky Monkeys
  "x_mxu6zq1p": { name: "COSTA Beach Restaurant", notes: "A popular sea-view restaurant serving Mediterranean and Italian food: unbeatable views, wood-fired pizza and handmade pasta, and famous for its very family-friendly play facilities." }, // COSTA Beach Restaurant
  "x_mxu8ydqz": { name: "Cultural dinner at Tugu Canggu", notes: "Balinese cultural dance performance at Hotel Tugu Bali every Thursday" }, // Tugu Canggu五星飯店文化晚宴
  "x_mxu96lhf": { name: "Horse riding on the beach", notes: "A one-of-a-kind horse ride along the beach" }, // 沙灘騎馬
  "x_mxu9d602": { name: "Beach ATV", notes: "The best ATV ride on the beach" }, // 海灘ATV
  "x_mxu9naib": { name: "Mai Main Playground", notes: "There's a restaurant inside the playground, so parents can eat comfortably while keeping an eye on the kids" }, // Mai Main Playground 親子樂園
  "x_mxu9tkjr": { name: "Magic Garden", notes: "A family park focused on nature education; kids can explore plants, insects and guided eco-tours during the day" }, // Magic Garden
  "x_mxu9z3cq": { name: "Aurora Media Park", notes: "A new landmark mixing nature and interactive media in the Nuanu creative district, Tabanan: a 1 km open forest trail with immersive AI-driven light and sound" }, // Aurora Media Park
  "x_mxua4f36": { name: "Pacha Alpaca", notes: "Kids get close to gentle, cute alpacas and learn about them from guides and staff; an educational nature outing" }, // Pacha Alpaca 羊駝互動
  "x_mxuauhmv": { name: "Luna Beach Club", notes: "A cliff-edge bar with a glowing infinity pool you can reach by waterslide from the upper pool. At night it becomes a lively nightlife spot with DJs, cocktails and sea breezes, popular for VIP selfies." }, // Luna Beach Club
  "x_mxub7j1n": { name: "Nuanu Creative City", notes: "Our full guide to dozens of spots in Nuanu Creative City" }, // Nuanu Creative City
  "x_mxuht5v8": { name: "Evening fire dance at Ubud Palace", notes: "Only one show, on Thursday evenings" }, // 烏布皇宮夜間火舞表演
  "x_mxuhwn1j": { name: "Ubud shopping: 5 art markets" },
  "x_mxui3hhh": { name: "Alas Harum rice terrace park", notes: "Swings and rice terrace photos; a must in Ubud" }, // Alas Harum 梯田樂園
  "x_mxuikkje": { name: "Taman Beji Griya Waterfall purification", notes: "A sacred waterfall for a spiritual purification experience" }, // Taman Beji Griya Waterfall 淨化儀式
  "x_mxuishwv": { name: "Cycling tour", notes: "Downhill bike ride from Ubud: volcano, rice terraces and jungle" }, // Cycling Tour
  "x_mxv7djp8": { name: "Ubud workshop", notes: "Hands-on classes in silver jewellery, batik, pottery and wood carving" }, // Ubud Workshop
  "x_mxv7guh5": { name: "Ubud cooking class", notes: "Ubud cooking class: market shopping, cooking techniques, hands-on cooking and tasting what you made" }, // Ubud Cooking Class
  "x_mxv7kry9": { name: "Yoga retreat", notes: "Follow a yoga teacher through stretches and calm breathing; care for both body and mind" }, // Yoga Retreat
  "x_mxv8wqs4": { name: "D'Tukad River Club", notes: "A day club at the top of a waterfall" }, // D’Tukad River Club
  "x_mxva1475": { name: "Wanna Gangga Pool & Bar", notes: "A new pool club with great views next to the Tirta Gangga water garden in East Bali" }, // Wanna Gangga Pool & Bar
  "x_mxva6yfe": { name: "Cretya Ubud", notes: "A luxury day club with distinctive three-tier pools facing lush green rice fields" }, // Cretya Ubud
  "x_mxvatwl9": { name: "Toya Devasya hot spring water park", notes: "A hot spring water park known for its natural hot springs, slides and lake views" }, // Toya Devasya溫泉水上樂園
  "x_mxvb097x": { name: "Besakih Mother Temple", notes: "Pura Besakih is Bali's largest and holiest Hindu temple, on the slopes of Mount Agung" }, // Pura Besakih 百沙基母廟
  "x_mxvb5r0k": { name: "Ujung Water Palace", notes: "An old water palace with lakes and mountain scenery" }, // Ujung Water Palace 烏戎水宮
  "x_mxvbb6p6": { name: "Lahangan Sweet photo spot", notes: "360-degree views, with Mount Agung's ridges right at eye level" }, // Lahangan Sweet 拍美照
  "x_mxvbj7g8": { name: "Scuba diving in Tulamben", notes: "Tulamben's USAT Liberty wreck is a world-famous dive site, with moderate depth and great visibility" }, // 土蘭奔水肺潛水
  "x_mxvbnqd0": { name: "Snorkelling in Amed", notes: "Jemeluk Bay in Amed is a popular snorkelling spot: no boat needed, just walk in from the shore to see coral and tropical fish" }, // Amed 浮潛
  "x_mxvbxpz4": { name: "Sunset Point Amed Bali", notes: "A superb spot to watch the sun set behind the volcano on the east coast" }, // Sunset Point Amed Bali
  "x_mxvc119r": { name: "Amed food picks", notes: "10 restaurants in Amed" }, // Amed 美食推薦
  "x_mxvd2mwk": { name: "Bali Family Hangout", notes: "An open-air playground with everything: an open restaurant, a varied menu, kids' play area, pool and sandpit" }, // Bali Family Hangout 親子同樂
  "x_mxvd9bx8": { name: "Jungle Fish Pool & Restaurant", notes: "Take Instagram-worthy photos in the iconic infinity pool" }, // Jungle Fish Pool & Restaurant 親子同樂
  "x_mxvde90w": { name: "Titi Batu Ubud Club", notes: "A family-friendly venue with a range of outdoor activities for families" }, // Titi Batu Ubud Club
  "x_mxveqen3": { name: "Ubud Puppy Yoga", notes: "A heartwarming yoga class surrounded by playful, adorable puppies!" }, // Ubud Puppy Yoga 小狗瑜珈
  "x_mxveuuye": { name: "Hidden Mini Zoo Bali", notes: "Nearly 4,000 Google reviews at 4.8 stars: what makes visitors love this mini zoo so much?" }, // Hidden Mini Zoo Bali 迷你動物園
  "x_mxvf2krj": { name: "Romantic boat meal for two", notes: "A feast for the senses blending natural beauty, fine food and romance" }, // 浪漫雙人船上用餐
  "x_mxvf7tbl": { name: "Couple or family photo shoot", notes: "A professional photographer captures your Bali trip as the perfect memory" }, // 情侶/家庭旅拍紀念
  "x_mxw0bdx0": { name: "Afternoon tea at Selasar Deli, Kempinski" }, // 凱賓斯基下午茶 Selasar Deli
  "x_mxw14tot": { name: "Afternoon tea at Alila Villas Uluwatu" }, // Alila Villas Uluwatu 下午茶
  "x_mxw1djv5": { name: "Afternoon tea at Alila Seminyak" }, // Alila Seminyak 下午茶
  "x_mxw1qe4q": { name: "Lunch at Four Seasons Resort Sundara" }, // Four Seasons Resort Sundara 餐廳午餐
  "x_mxw2v8bd": { name: "Afternoon tea and culinary experience at Tanah Gajah" }, // Tanah Gajah 下午茶/文化美食體驗
  "x_mxw31qir": { name: "Amateras Restaurant Ubud floating breakfast, tea or dinner", notes: "Incredible views" }, // Amateras Restaurant Ubud 漂浮早餐/下午茶/晚餐
  "x_my05skw9": { name: "Sweet Orange Walk Trail", notes: "A hidden trail a 10-minute walk from Ubud Palace" }, // Sweet Orange Walk Trail
  "x_my0whuf8": { name: "Kayu Putih Bayan sacred tree" }, // Wisata Kayu Putih Bayan 神木風景區
  "x_my0wo0ai": { name: "The Firefly Garden", notes: "Best around dinner time near Ubud" }, // The Firefly Garden 螢火蟲花園
  "x_my0wvigl": { name: "The Grand Lagunas, Kintamani forest park", notes: "It closes early, so if you combine it with the highlands, arrive between morning and around noon and leave time for the drive back down" }, // The Grand Lagunas 金塔瑪尼山林遊樂場
  "x_my0x65qz": { name: "Two-seater UTV off-road ride", notes: "Especially good for first-time visitors to Ubud or anyone wanting several activities in one go" }, // UTV 雙人越野車
};

/** 本站文章在這個語言的標題（鍵＝文章 slug），由 scripts/gen-tp3-articles.mjs 產生 */
export const ARTICLES: Record<string, string> = TP3_ARTICLES.en;
