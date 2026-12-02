# u8961310.github.io — 個人網站

Astro 靜態網站，部署到 GitHub Pages（user site）。

## 技術棧

- **Astro 7.x** 靜態輸出（無 adapter、無 SSR）
- **Tailwind CSS 4.x** 走 `@tailwindcss/vite` plugin（不是舊的 `@astrojs/tailwind` integration）
- Node >= 22.12
- 字型 Noto Sans TC，與 `edtech-portfolio` 一致

## 分支與部署

- **主分支是 `master`**（不是 `main`）—— workflow 的 `on.push.branches` 要對應
- `.github/workflows/deploy.yml` → `withastro/action@v6` + `actions/deploy-pages@v5`
- GitHub Pages Source 設為 **GitHub Actions**

## ⚠️ base path 陷阱

`astro.config.mjs` 的 `base` 必須維持 `'/'`。

這是 user site（`u8961310.github.io`），掛在網域根目錄。
只有 project site 才需要 `'/<repo-name>/'`。
**寫錯時本機 dev 完全正常，只有部署後才整站 404** —— 改這個設定前想清楚。

## CSS 順序

`src/styles/global.css` 裡 `@import url(...)`（Google Fonts）**必須排在 `@import 'tailwindcss'` 之前**。
順序顛倒會觸發 CSS optimizer 警告，字型可能不生效。

## 結構

```
src/
├── layouts/Layout.astro    共用外框（含 nav / footer）
├── pages/
│   ├── index.astro         首頁：雙軌入口
│   ├── teaching.astro      教學軌（P2 建置中）
│   └── dev.astro           技術軌（P1 建置中）
└── styles/global.css       Tailwind + 字型 + 主題 token
```

## 中英雙語（2026-12-02）

- 版面寫在 `src/views/*.astro`（收 `lang`），`src/pages/x.astro` 與 `src/pages/en/x.astro` 只是各帶 `lang` 呼叫同一個 view —— **改版只改 view**，不要在 pages 裡寫內容
- 文字就近寫 `t('中文', 'English')`（`src/lib/i18n.ts`）；站內連結用 `localize(href, lang)`
- 新增有英文版的頁面：建 view＋兩個 page 檔，並把中文路徑加進 `i18n.ts` 的 `TRANSLATED`（hreflang、切換鈕、sitemap 都讀它）
- 單元清單是 build 時解析 edtech-portfolio 的 list.html（中文）；英文靠 `src/i18n/units-en.ts` 依 slug 對照，**對方新增單元要回來補一筆**，沒補英文頁會顯示中文
- 英文頁的字型、字距、兩端對齊在 `global.css` 的 `html:lang(en)` 另設（Noto Sans TC 會把英文引號排成全形）
- 英文名固定用 **Cake Chen**（2026-12-02 使用者決定，不換護照拼音）
- 不裝 `@astrojs/check`（2026-12-02 使用者決定）：`npx astro check` 會停在互動詢問，別用；驗證靠 `npm run build`＋截圖
- SEO 文字（title／description／JSON-LD）只用一般連字號；`K‑12`（U+2011 不斷行）只能用在畫面文字

主題色 token 定義在 `global.css` 的 `@theme`：
`--color-teach-*`（教學軌）、`--color-dev-*`（技術軌）。

## 相關

- 姊妹站 `edtech-portfolio`（純 vanilla，零 build）—— 教學軌會導流過去，**不要把兩邊技術棧混在一起**
- 完整計畫見記憶庫 `project_personal_site_plan.md`（personal 層）
