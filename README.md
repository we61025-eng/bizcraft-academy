# 商研所 BizCraft — 商業、金融、財務與職場技能互動教學平台

專為初學者到中階學習者打造的動態互動教學網站，採用 **Next.js (App Router) + TypeScript + Tailwind CSS + Supabase + Drizzle ORM**，完美相容 **Vercel + Supabase 免費方案（$0/月）**。

## 核心功能

- **5 層動態課程架構**：`領域（8 大商管領域） → 課程 → 章節 → 單元 → 測驗`
- **3 大商管金融互動模擬器**（可內嵌於任意單元並自訂商業情境數值）：
  1. 複利與定期定額投資模擬器（堆疊成長曲線 + 72 法則）
  2. 損益兩平與定價利潤模擬器（營收/成本交叉圖 + 安全邊際）
  3. 財務比率互動體檢器（毛利率、淨利率、ROE、流動比率、負債權益比 + 杜邦分析拆解）
- **5 種題型即時批改與錯題複習系統**：
  - 支援**單選、多選、是非、填空、數值計算題（支援容許誤差 ± 與單位顯示）**
  - 記錄**每一次歷史作答**並自動收錄答錯題目至**錯題複習本**（`/dashboard/mistakes`）
- **內建管理後台（`/admin`）**：
  - 完整管理領域、課程、章節、單元與題庫
  - **Markdown 工具列 + LaTeX 財務公式即時雙欄預覽** + 圖片上傳（Supabase Storage）
  - 儲存後即時同步前台，無需重新部署
- **明快互動視覺設計**：支援淺色／深色主題切換與進度追蹤儀表板。

---

## 快速啟動（免設定本機示範模式）

```bash
npm install
npm run dev
```

開啟 http://localhost:3000 即可立即體驗完整網站！
> 在尚未填入 `.env.local` 前，系統會自動啟用**示範模式**（資料保存於 `.demo-data/store.json`），你可在 `/auth/login` 點選「一鍵以示範管理員登入」直接體驗 `/admin` 後台與錯題複習本。

---

## 串接 Supabase（免費方案）並部署至 Vercel

### 1. 建立免費 Supabase 專案
1. 前往 https://supabase.com 建立免費專案。
2. 打開 **SQL Editor**，貼上並執行本專案的 `supabase/init.sql`（建立全部 11 張資料表、自動建立 Profile Trigger 與 `course-assets` 圖片儲存桶）。
3. 啟用登入方式：
   - **Authentication → Providers → Email**（預設已開啟）
   - **Authentication → Providers → Google**（填入 Google Cloud OAuth Client ID & Secret）
   - **Authentication → URL Configuration**：將 `Redirect URLs` 加入 `http://localhost:3000/auth/callback` 與你的 Vercel 網址 `https://你的網域.vercel.app/auth/callback`。

### 2. 設定環境變數與匯入示範課程
複製 `.env.example` 為 `.env.local` 並填入：
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `DATABASE_URL`（於 Supabase Settings → Database 複製 Transaction/Session Pooler 連線字串）
- `ADMIN_EMAILS`（填入你的管理員 Email，登入時會自動賦予後台權限）

接著執行 Seed 寫入 8 大領域與 4 門示範課程：

```bash
npm run db:seed
```

### 3. 一鍵部署至 Vercel
1. 將本專案推送至 GitHub Repository。
2. 前往 https://vercel.com 點選 **Add New Project** 匯入該 Repo。
3. 在 **Environment Variables** 貼上上述 4 個環境變數（並將 `NEXT_PUBLIC_SITE_URL` 設為你的 Vercel 網址）。
4. 點擊 **Deploy** 即可正式上線！

---

## 常用指令

- `npm run dev` — 啟動開發伺服器
- `npm run test` — 執行財務模擬器與 5 題型批改引擎單元測試
- `npm run typecheck` — TypeScript 嚴格型別檢查
- `npm run build` — 建置 Vercel Production 版本
- `npm run db:seed` — 匯入預設 8 大領域與示範課程資料至 PostgreSQL
