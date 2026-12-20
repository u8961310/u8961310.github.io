/**
 * edtech-portfolio list.html 的單元解析邏輯。
 *
 * build（src/lib/units.ts）與 tools/update-units-snapshot.mjs 共用這一份，
 * 確保快照跟線上解析出來的格式永遠一致。寫成純 JS（JSDoc 標型別），
 * 讓 node 不經編譯就能直接執行快照腳本與 node --test。
 */

/**
 * @typedef {Object} Unit
 * @property {string} slug
 * @property {string} grade
 * @property {string} gradeClass
 * @property {string} title
 * @property {string} desc
 * @property {string} skill
 * @property {string} cover
 * @property {string} color
 */

// 2026-12-02：edtech-portfolio 首頁改成「學習樂園島」插畫頁，單元卡片清單搬到 list.html
export const SRC = 'https://raw.githubusercontent.com/u8961310/edtech-portfolio/main/list.html';

// 2026-12-02 放寬：list.html 有些區塊是 class="grade-section" style="..."（滑鼠島等主題島），沒有第二個 class
export const SECTION_RE = /<section class="grade-section(?: (\w+))?"[^>]*>([\s\S]*?)<\/section>/g;
export const CARD_RE =
  /<a href="\.\/units\/([^/"]+)\/index\.html" class="card"[^>]*?style="--c:\s*([^;"]+);?"[^>]*>([\s\S]*?)<\/a>/g;
export const TAG_RE = /<span class="skill-tag">([^<]*)<\/span>/;
export const COVER_RE = /<div class="card-cover">([^<]*)<\/div>/;
export const TITLE_RE = /<h3 class="card-title">([^<]*)<\/h3>/;
export const DESC_RE = /<p class="card-desc">([^<]*)<\/p>/;
export const H2_RE = /<h2[^>]*>([^<]*)<\/h2>/;

/**
 * @param {string} html
 * @returns {Unit[]}
 */
export function parseUnits(html) {
  /** @type {Unit[]} */
  const units = [];

  for (const [, gradeClass, body] of html.matchAll(SECTION_RE)) {
    const h2 = H2_RE.exec(body);
    // h2 形如「🎒 一年級的遊戲」「🖱️ 滑鼠島：海島尋寶地圖」，只留中文與全形冒號再去掉「的遊戲」
    const grade = h2
      ? h2[1].replace(/[^\u4e00-\u9fff\uff1a]/g, '').replace('的遊戲', '').replace(/^：+/, '') || '未分類'
      : '未分類';

    for (const [, slug, color, inner] of body.matchAll(CARD_RE)) {
      /** @param {RegExp} rx */
      const pick = (rx) => rx.exec(inner)?.[1]?.trim() ?? '';
      units.push({
        slug,
        grade,
        gradeClass: gradeClass ?? '',
        title: pick(TITLE_RE),
        desc: pick(DESC_RE),
        skill: pick(TAG_RE),
        cover: pick(COVER_RE),
        color: color.trim(),
      });
    }
  }

  return units.sort(
    (a, b) => Number(a.slug.match(/^unit(\d+)/)?.[1] ?? 0) - Number(b.slug.match(/^unit(\d+)/)?.[1] ?? 0)
  );
}

/**
 * 防呆：解析結果要「像樣」才採用。
 * 對方改版型時 regex 會靜靜地抓到 0 筆或抓到殘缺資料，
 * 頁面會變成空的而沒有任何人發現——所以這裡直接判失敗、走快照。
 *
 * @param {Unit[]} units
 * @returns {void}
 */
export function assertUsable(units) {
  if (units.length < 5) throw new Error(`只解析到 ${units.length} 個單元，版型可能已改`);
  const noTitle = units.filter((u) => !u.title);
  if (noTitle.length > 0) {
    throw new Error(`${noTitle.length} 個單元沒抓到標題，第一筆：${noTitle[0].slug}`);
  }
}
