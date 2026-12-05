# Trip Planner 2.0 — 需求規格（2026-12-05 確認）

新版 `/trip-planner/` 全部重做。這份文件是與站長逐項確認後的結論，下一個開發 session 從這裡接手。

畫面稿（問卷／AI 行程編輯／手機版，可互動）：https://claude.ai/artifact/FazRykD45MzbZmMEh7JEgb
（目前為網站原本的深咖啡＋金色風格；站長打算安裝 ui-ux-pro-max skill 後重新設計視覺。）

## 定位與目標
- AI 先生成行程，使用者再編輯。
- 商業目標：導流到站內攻略文章、聯盟行銷轉換（Klook／KKday、Agoda）、導向包車。

## 語言
- 繁中＋英文。簡中、港繁、印尼文暫時保留舊版 `TripPlannerContent.astro`。

## 流程
1. 問卷（3 步驟）
   - 旅行風格：同行者、天數、興趣（可多選）、預算
   - 日期與航班：出發／回程日期、去程抵達時段、回程起飛時段（AI 依此安排首末日，並考慮雨季、節慶如靜居日）
   - 特別需求：自由輸入（交給 AI）
2. AI 生成：Claude API，經 Cloudflare Pages Functions 呼叫，key 只在伺服器端。
   - 景點**只能**從站內景點庫 `src/data/tripPlannerSpots.ts` 挑選（AI 回傳 spot id，不可自創景點）。
   - 車程用 `src/data/regionTravelMatrix.ts`；天氣用 `src/data/baliClimate.ts`。
3. 編輯
   - 拖拉景點換順序／換天（時間與車程自動重算）
   - 刪除、從景點庫搜尋新增
   - 單天請 AI 重排（預設選項＋自由輸入）
   - 地圖：Leaflet＋OpenStreetMap，車程用區域車程表估算

## 結果頁轉換入口
- 每個景點連到站內攻略（`blogUrl`）
- 需要票券的景點放 Klook／KKday 聯盟連結（`src/data/tickets.js`）
- 依住宿區域推薦飯店（`src/data/hotel-cache.json`，Agoda 聯盟連結）
- 包車：連到 `/blog/bali-private-car-drivers-guide/`（英文版連對應英文文章）。不放 LINE／WhatsApp。

## 儲存
- 存在瀏覽器（localStorage）＋分享連結，不需登入。

## 保留舊功能
- 存成 PDF、FAQ 區塊（SEO）、規劃前必讀文章、後台 `src/pages/admin/trip-planner.astro`。

## AI 設定
- Cloudflare Pages 專案：`baligo2`
- Secret：`ANTHROPIC_API_KEY`（已由站長設定為 Secret）
- 限制：每個 IP 每小時最多 20 次（完整生成＋單天重排合併計算），沿用既有 KV `UNFURL_RATELIMIT`，key 加專用前綴。
- 做一個 `/api/trip-planner/health` 只回報 key 是否已設定（不回傳內容）。

## 發布
- 推到 `claude/` 分支，於 Cloudflare 預覽網址測試後再合併。
