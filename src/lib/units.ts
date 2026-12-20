import snapshot from '../data/units-snapshot.json';
import { SRC, parseUnits, assertUsable } from './units-parse.mjs';

/**
 * 教材單元清單的來源是姊妹站 edtech-portfolio 的首頁。
 *
 * 為什麼用「抓 HTML 再解析」而不是手動維護一份清單：
 * 手動清單一定會跟不上——他在那邊新增單元時不會記得回來改這裡。
 * 解析 HTML 確實脆弱（對方改版型就會壞），所以配一份 committed 快照，
 * 解析失敗或結果不合理時自動回落，網站顯示稍舊的清單而不是整個 build 掛掉。
 *
 * 長期更穩的做法是請 edtech-portfolio 自己輸出 units.json manifest，
 * 那是跨 repo 改動，要另外提案。
 */
// 解析邏輯（SRC、regex、parseUnits、assertUsable）在 units-parse.mjs，與 tools/update-units-snapshot.mjs 共用；
// 快照重產：node tools/update-units-snapshot.mjs
const SITE = 'https://u8961310.github.io/edtech-portfolio';

export interface Unit {
  slug: string;
  grade: string;
  gradeClass: string;
  title: string;
  desc: string;
  skill: string;
  cover: string;
  color: string;
}

export async function fetchUnits(): Promise<{ units: Unit[]; source: 'live' | 'snapshot' }> {
  try {
    const res = await fetch(SRC);
    if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);

    const units: Unit[] = parseUnits(await res.text());
    assertUsable(units);

    console.log(`[units] 從 edtech-portfolio 解析到 ${units.length} 個單元`);
    return { units, source: 'live' };
  } catch (err) {
    console.warn(
      `[units] 解析失敗，改用 src/data/units-snapshot.json：${
        err instanceof Error ? err.message : String(err)
      }`
    );
    return { units: snapshot as Unit[], source: 'snapshot' };
  }
}

export const unitUrl = (slug: string) => `${SITE}/units/${slug}/index.html`;
export const portfolioUrl = `${SITE}/`;

/** 依年級分組，維持 index.html 上的出現順序（一年級在前、中年級在後） */
export function groupByGrade(units: Unit[]) {
  const order: string[] = [];
  const map = new Map<string, Unit[]>();

  for (const u of units) {
    if (!map.has(u.grade)) {
      map.set(u.grade, []);
      order.push(u.grade);
    }
    map.get(u.grade)!.push(u);
  }

  // 一年級固定排前面（解析順序已是如此，這裡只是保險）
  order.sort((a, b) => (a === '一年級' ? -1 : b === '一年級' ? 1 : 0));

  return order.map((grade) => ({ grade, units: map.get(grade)! }));
}
