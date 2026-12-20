# 個人網站收尾 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 收掉個人網站的建議清單中適合無人值守的 4 項：單元快照可重產（21 → 37）、教學頁年級跳轉列、技能篩選、報表截圖改 WebP。

**Architecture:** 單元解析邏輯從 `src/lib/units.ts` 抽到純 JS 模組 `src/lib/units-parse.mjs`，讓 build 與新腳本 `tools/update-units-snapshot.mjs` 共用、也能用 `node --test` 測。教學頁的跳轉列與篩選都寫在 `src/views/Teaching.astro`（中英共用 view），篩選用一小段 inline vanilla JS，不加任何套件。截圖改用 Astro 內建 `astro:assets` 的 `<Picture>` 在 build 時轉 WebP（`sharp` 已在 node_modules）。

**Tech Stack:** Astro 7 靜態輸出 / Tailwind CSS 4 / Node 24（`node --test`）

**來源：** 記憶庫 `project_personal_site_plan.md`（personal 層）「建議中還沒做」與「units-snapshot.json 還是 9 月的 21 個」兩條；使用者 2026-12-19 核准範圍（深色模式、字型、給老師頁、單元 OG、repo 描述不在本計畫）。

## Global Constraints

- **不加任何 npm 套件**，不動 `package.json`／`package-lock.json`。
- **不動 `astro.config.mjs`**（`base` 必須維持 `'/'`，見 repo `CLAUDE.md`）。
- 版面只改 `src/views/Teaching.astro`，**不要在 `src/pages/` 寫內容**；中英文字一律用 `t('中文', 'English')`。
- 不裝也不跑 `@astrojs/check`／`npx astro check`（會停在互動詢問）。驗證靠 `npm run build` 與 `node --test`。
- 篩選要「漸進增強」：沒有 JavaScript 時所有單元照常顯示，篩選按鈕列整列隱藏（用 `hidden` 屬性，JS 啟動後才移除）。
- 介面文字繁體中文、台灣用語；中英文與數字之間加半形空格。
- 新增顏色沿用 `global.css` 既有 token（`border-line`、`text-muted`、`text-brand-700`、`bg-surface` 等），不寫死色碼；深色模式靠同名變數自動切換。

## 事前已查證的事實

| 事實 | 值 |
|---|---|
| 預設分支 | `master` |
| 單元來源 | `src/lib/units.ts` 的 `SRC`＝`https://raw.githubusercontent.com/u8961310/edtech-portfolio/main/list.html`，`parseUnits(html)`（未 export）、`assertUsable(units)`（未 export）、`fetchUnits()` 失敗回落 `src/data/units-snapshot.json` |
| 快照現況 | `src/data/units-snapshot.json` 21 筆；線上 list.html 目前 37 個單元 |
| `Unit` 欄位 | `slug, grade, gradeClass, title, desc, skill, cover, color`（`src/lib/units.ts` 第 18 行） |
| 教學頁分組 | `Teaching.astro` 第 41 行 `const groups = groupByGrade(units)`；第 281–323 行 `groups.map(({ units: list }) => (<div class="mb-10 last:mb-0"><h3 …>` 渲染各年級 |
| 技能標籤 | 每個單元已有 `u.skillLabel`（已英譯、已清掉編號）；`NOT_SKILL`（第 26 行）是要排除的導覽標籤 |
| 截圖 | `public/img/visits-2026-12-02.png`（1008×737），只在 `Teaching.astro` 第 372 行 `<img src="/img/visits-2026-12-02.png" …>` 用到 |
| 測試框架 | repo 原本沒有；本計畫用 Node 內建 `node --test`，測試檔放 `tests/*.test.mjs` |
| Node | v24.14.1 |

### Task 1: 單元解析抽成共用模組＋快照重產腳本

**Files:**
- Create: `tests/units-parse.test.mjs`
- Create: `src/lib/units-parse.mjs`
- Modify: `src/lib/units.ts`
- Create: `tools/update-units-snapshot.mjs`
- Modify: `src/data/units-snapshot.json`

**Interfaces:**
- Produces: `parseUnits(html: string): Unit[]`、`assertUsable(units: Unit[]): void`、`SRC`（皆從 `src/lib/units-parse.mjs` export）

- [ ] **Step 1: 先寫會失敗的測試（單獨一個 commit）**

Create `tests/units-parse.test.mjs`，用 `node:test` 與 `node:assert/strict`，從 `../src/lib/units-parse.mjs` 匯入 `parseUnits`、`assertUsable`。內含一段 inline 的迷你 list.html fixture（兩個 `<section class="grade-section gmid">`／`<section class="grade-section" style="…">` 區塊、共 3 張 `<a href="./units/<slug>/index.html" class="card" style="--c: #ef4444;">` 卡片，格式照 `units.ts` 現有的 `SECTION_RE`、`CARD_RE`、`TAG_RE`、`COVER_RE`、`TITLE_RE`、`DESC_RE`、`H2_RE`）。測試：

1. 解析出 3 筆，每筆 8 個欄位齊全、`color` 已 trim（fixture 至少一張寫成 `style="--c: #ef4444 ;"`，尾端帶空白才驗得到 trim）
2. 依 `unit(\d+)` 編號排序（例：`unit10-…` 排在 `unit2-…` 後面）
3. h2「🎒 一年級的遊戲」→ `grade` 為「一年級」；h2「🖱️ 滑鼠島：海島尋寶地圖」→「滑鼠島：海島尋寶地圖」
4. `assertUsable` 對少於 5 筆丟錯；對 5 筆以上且都有標題不丟錯；有一筆沒標題時丟錯且訊息含該 slug

```bash
node --test tests/units-parse.test.mjs   # 預期：失敗（模組還不存在）
git add tests/units-parse.test.mjs && git commit -m "test: 單元解析測試（先紅）"
```

- [ ] **Step 2: 建 `src/lib/units-parse.mjs`**

把 `units.ts` 裡的 `SRC`、7 個 regex、`parseUnits`、`assertUsable` **原樣搬過來**（改成 JS、用 JSDoc 標型別，`@typedef` 一個 `Unit` 跟 `units.ts` 的介面同欄位），全部 export。檔頭註解說明「build（units.ts）與 tools/update-units-snapshot.mjs 共用」。

- [ ] **Step 3: `units.ts` 改用共用模組**

刪掉 `units.ts` 裡搬走的程式碼，改成 `import { SRC, parseUnits, assertUsable } from './units-parse.mjs';`。`Unit` 介面、`fetchUnits`、`unitUrl`、`portfolioUrl`、`groupByGrade` 與檔頭的長註解都留在 `units.ts`，行為不變。

- [ ] **Step 4: 快照腳本 `tools/update-units-snapshot.mjs`**

抓 `SRC` → `parseUnits` → `assertUsable` → 以 2 格縮排、結尾換行寫入 `new URL('../src/data/units-snapshot.json', import.meta.url)`（不依 cwd），印出「已寫入 N 筆」。失敗時印出原因、`process.exitCode = 1`，**不覆寫**舊快照。檔頭註解寫用法：`node tools/update-units-snapshot.mjs`。

- [ ] **Step 5: 跑腳本重產快照並驗證**

```bash
node tools/update-units-snapshot.mjs     # 預期：已寫入 37 筆（以線上實際數為準，必須 ≥ 30）
node --test                               # 預期：全部通過
npm run build                             # 預期：成功，log 有「從 edtech-portfolio 解析到 N 個單元」
git add src/lib/units-parse.mjs src/lib/units.ts tools/update-units-snapshot.mjs src/data/units-snapshot.json
git commit -m "feat(units): 解析抽成共用模組，新增快照重產腳本（21 → 37）"
```

### Task 2: 教學頁年級跳轉列

**Files:**
- Modify: `src/views/Teaching.astro`

**Interfaces:**
- Produces: 每個年級分組 `<div>` 有 `id="grade-<n>"`（n 從 1 起依 `groups` 順序）與 `data-grade-group` 屬性；跳轉連結有 `data-jump="grade-<n>"` 與內含 `[data-jump-count]`，供 Task 3 使用

- [ ] **Step 1: 分組加錨點**

第 282 行起 `groups.map(({ units: list }) => (` 改成帶索引 `groups.map(({ units: list }, i) => (`，外層 `<div class="mb-10 last:mb-0">` 加 `id={`grade-${i + 1}`}`、`data-grade-group`、`class` 加 `scroll-mt-24`（跟頁面其他錨點 `#schools`、`#usage` 一致）。

- [ ] **Step 2: 跳轉列**

在「互動單元」標題區 `<div class="mb-6">…</div>`（第 270–279 行）之後、`groups.map` 之前，加一個 `<nav aria-label={t('依年級跳轉', 'Jump to grade')}>`：每個分組一個連結 `href={`#grade-${i + 1}`}`，文字＝該組 `(list[0] as (typeof units)[number]).gradeLabel`（分組物件本身只有中文 `grade`，不能直接用，寫法照第 285 行 h3）＋「 · 」＋單元數（例：「一年級 · 6」），**單元數包在 `<span data-jump-count>` 裡**（Task 3 篩選時要更新它），連結本身加 `data-jump={`grade-${i + 1}`}`。樣式：一排 `flex gap-2`，手機 `overflow-x-auto whitespace-nowrap`（橫向捲動、不換行），每個連結 `rounded-md border border-line px-3 py-1.5 text-sm text-muted hover:border-brand-500 hover:text-brand-700`。不要用 JS。

- [ ] **Step 3: 驗證**

```bash
npm run build
```
build 完檢查 `dist/teaching/index.html` 與 `dist/en/teaching/index.html`：跳轉列連結數 ＝ `data-grade-group` 數，且每個 `href="#grade-N"` 都有對應 `id="grade-N"`（可用 `grep -o` 數）。

```bash
git add src/views/Teaching.astro && git commit -m "feat(teaching): 互動單元加年級跳轉列"
```

### Task 3: 教學頁技能篩選

**Files:**
- Modify: `src/views/Teaching.astro`

**Interfaces:**
- Consumes: Task 2 的 `data-grade-group` 分組容器

- [ ] **Step 1: 篩選按鈕列**

在 Task 2 的跳轉列下方加 `<div data-skill-filter hidden role="group" aria-label={t('依能力篩選', 'Filter by skill')}>`：第一顆「全部」／「All」（預設 `aria-pressed="true"`，加 `data-skill-all`、**不帶** `data-skill`；script 只用 `li[data-skill]` 抓卡片，用 `el.dataset.skill === btn.dataset.skill` 比對，不要用技能字串組 CSS selector），其餘每個不重複的 `skillLabel`（排除空字串與 `NOT_SKILL`，依第一次出現順序）各一顆 `<button type="button" data-skill={label} aria-pressed="false">`。樣式同跳轉列，選中時 `aria-pressed="true"` 用 `border-brand-500 text-brand-700`（用 Tailwind `aria-pressed:` 變體）。

- [ ] **Step 2: 標記卡片**

每個單元 `<li>` 加 `data-skill={u.skillLabel}`；每個年級 `<h3>` 裡顯示單元數的 `<span>` 加 `data-unit-count` 與 `data-total={list.length}`（不要用 `data-count`，那是 `StatTiles` 計數動畫在用的屬性）。

- [ ] **Step 3: inline script（vanilla）**

在 `</section>`（互動單元區塊結尾）前加 `<script is:inline>`：
1. 找到 `[data-skill-filter]`，移除 `hidden`
2. 點按鈕 → 更新所有按鈕的 `aria-pressed`；「全部」顯示所有 `li`，其餘只顯示 `data-skill` 相同的 `li`（用 `hidden` 屬性）
3. 每個 `[data-grade-group]` 算可見 `li` 數：0 就整組 `hidden`；否則更新**該組內**（只在 group 內 `querySelector`，不要查整份 document）`[data-unit-count]` 的文字。中文頁「N 個單元」；英文頁 N 為 1 時「1 unit」、其餘「N units」（跟 build 時第 287 行的規則一致）—— 語言從 `document.documentElement.lang` 判斷（`en` 開頭為英文）
4. 跳轉列：`data-jump` 對應的分組被隱藏時，該連結也加 `hidden`；沒隱藏時把連結內 `[data-jump-count]` 更新成同一個可見數
不得引用外部檔案或套件。

- [ ] **Step 4: 驗證**

```bash
npm run build
```
檢查 `dist/teaching/index.html`：`data-skill-filter` 存在且帶 `hidden`；按鈕數 ＝ 不重複技能數＋1；每個單元 `li` 都有 `data-skill`。

```bash
git add src/views/Teaching.astro && git commit -m "feat(teaching): 互動單元加技能篩選（無 JS 時顯示全部）"
```

### Task 4: 報表截圖改 WebP

**Files:**
- Create: `src/assets/visits-2026-12-02.png`
- Modify: `src/views/Teaching.astro`

- [ ] **Step 1: 複製圖檔**

把 `public/img/visits-2026-12-02.png` **複製**到 `src/assets/visits-2026-12-02.png`。`public/img/` 的原檔**保留不刪**（外部可能已連到這個網址）。

- [ ] **Step 2: 改用 `<Picture>`**

frontmatter 加 `import { Picture } from 'astro:assets';` 與 `import visitsShot from '../assets/visits-2026-12-02.png';`。第 372 行的 `<img src="/img/visits-2026-12-02.png" …>` 換成 `<Picture src={visitsShot} formats={['webp']} …>`，`alt`、`width="1008"`、`height="737"`、`loading="lazy"`、`class` 全部照原樣保留。

- [ ] **Step 3: 驗證**

```bash
npm run build
```
檢查 `dist/teaching/index.html` 有 `<picture>`、`type="image/webp"` 的 `<source>`、以及 PNG 備用 `<img>`；`dist/_astro/` 有對應 `.webp` 檔，且比原 PNG（約 104 KB）小。

```bash
git add src/assets/visits-2026-12-02.png src/views/Teaching.astro && git commit -m "perf(teaching): 報表截圖改 WebP（保留 PNG 備用）"
```
