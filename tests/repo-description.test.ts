import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// github.ts 開頭 import 了 JSON 快照，node --test 直接載入會失敗，
// 所以只抽出 pickDescription 函式本體來測。
const src = readFileSync(new URL('../src/lib/github.ts', import.meta.url), 'utf8');
const body = src.slice(src.indexOf('export function pickDescription'), src.indexOf('function normalize'));
const js = body
  .replace('export function', 'function')
  .replace(/\(desc: string \| null, lang: 'zh' \| 'en'\): string \| null/, '(desc, lang)');
const pickDescription = new Function(`${js}; return pickDescription;`)() as (d: string | null, l: 'zh' | 'en') => string | null;

test('雙語描述：中文頁取右半、英文頁取左半', () => {
  const d = 'Offline PDF toolbox｜離線 PDF 工具箱';
  assert.equal(pickDescription(d, 'zh'), '離線 PDF 工具箱');
  assert.equal(pickDescription(d, 'en'), 'Offline PDF toolbox');
});

test('沒有分隔符或空描述時原樣回傳', () => {
  assert.equal(pickDescription('oit talk share', 'en'), 'oit talk share');
  assert.equal(pickDescription('oit talk share', 'zh'), 'oit talk share');
  assert.equal(pickDescription(null, 'zh'), null);
});

test('技術頁兩處描述都經過 pickDescription', () => {
  const dev = readFileSync(new URL('../src/views/Dev.astro', import.meta.url), 'utf8');
  assert.ok(!/\{r\.description\}/.test(dev), 'Dev.astro 不應直接輸出 r.description');
  assert.equal((dev.match(/pickDescription\(r\.description, lang\)/g) ?? []).length, 2);
});
