# 旅遊記帳規格（/trip-budget/）

站長 2026-12-24：把行程規劃 V3 最後的逐日行程變成記帳工具，分「事先已付款／當場付款」，輸入後可以儲存。
目前是預覽：noindex、不進 sitemap，入口只有 V3 第 3 步的「開始記帳」。

## 站長決定
- 不做分帳，只留「誰付的」欄位。
- 可以先填預估，再加上實際付款（一個項目可以有多筆，例如訂金＋尾款）。
- 開帳本時選定自己的貨幣（TWD／CNY／HKD／SGD／MYR／JPY／AUD／USD）＋印尼盾；另有「只用印尼盾」，不出現任何換算。
- 用代碼跨裝置同步、沒網路也能記。

## 檔案
| 檔案 | 用途 |
|---|---|
| `src/lib/tripBudget.ts` | 資料格式、換算、加總、合併、行程轉換、CSV（沒有畫面） |
| `src/components/TripBudget.astro` | 畫面與操作 |
| `src/pages/trip-budget.astro` | 頁面 |
| `functions/api/trip-budget.js` | 同步 API（D1 `DB`，資料表 `trip_budgets` 第一次開啟同步時自動建立） |
| `functions/api/trip-budget-rate.js` | 參考匯率（市場中間價） |
| `public/trip-budget/sw.js` | 離線用，範圍只有 `/trip-budget/` |

## 規則
- V3 按「開始記帳」把行程寫到 localStorage `gobaligo.tripBudget.plan`，記帳頁讀完就刪。
- 住宿連續同一區算一筆，記在入住日；交通每天一筆，不逐段記。
- 項目用固定 id 對應（`s:景點id`、`h:區域`、`m:天:餐`、`d:天`）。行程更新時付過錢的一定留下，不在新行程裡就移到「已不在行程裡的帳」。
- 金額存原幣，每筆付款存當時匯率 `r`（1 自己的貨幣 = 幾印尼盾）。改匯率只影響預估和之後的帳。
- 不共用 `/api/exchange-rate`：那是換匯所買入價、新台幣是固定值、沒有日圓。
- 同步：版本號對了才寫入，過期回 409 由前端合併。項目以較晚修改的為準，付款逐筆合併。
- 拿到代碼就能看能改。資料庫只存代碼的雜湊；代碼放 header 或 `#`，不放 query string。兩年沒動自動刪除。
- 改 `sw.js` 的快取規則時，把 `CACHE` 版本號加一。

## 轉正式時要做
1. 拿掉 `trip-budget.astro` 的 noindex 與 `astro.config.mjs` 的 sitemap 排除。
2. 英文 `/en/trip-budget/`、印尼文 `/id/trip-budget/` 已做（文字在 `src/i18n/tp3.en.ts`、`tp3.id.ts`，和行程規劃 V3 共用）；轉正式時一起拿掉 noindex。離線（sw.js）目前只涵蓋繁中 `/trip-budget/`。
