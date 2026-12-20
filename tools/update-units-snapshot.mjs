/**
 * 重產 src/data/units-snapshot.json（build 抓不到 edtech-portfolio 時的回落清單）。
 *
 * 用法：node tools/update-units-snapshot.mjs
 *
 * 抓 list.html → parseUnits → assertUsable → 寫入快照。
 * 任何一步失敗都不覆寫舊快照，只印原因並以 exit code 1 結束。
 */
import { writeFile } from 'node:fs/promises';
import { SRC, parseUnits, assertUsable } from '../src/lib/units-parse.mjs';

const OUT = new URL('../src/data/units-snapshot.json', import.meta.url);

try {
  const res = await fetch(SRC);
  if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);

  const units = parseUnits(await res.text());
  assertUsable(units);

  await writeFile(OUT, JSON.stringify(units, null, 2) + '\n', 'utf8');
  console.log(`已寫入 ${units.length} 筆 → src/data/units-snapshot.json`);
} catch (err) {
  console.error(`快照未更新：${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
}
