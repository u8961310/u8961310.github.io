import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/views/Teaching.astro', import.meta.url), 'utf8');

// 只印出缺的 pattern，不把整份原始碼倒出來
const has = (re: RegExp) => assert.ok(re.test(src), `Teaching.astro 缺少 ${re}`);

test('年級分組帶索引、id 錨點與 data-grade-group', () => {
  has(/groups\.map\(\(\{\s*units:\s*list\s*\},\s*i\)\s*=>/);
  has(/id=\{`grade-\$\{i \+ 1\}`\}/);
  has(/data-grade-group/);
  has(/scroll-mt-24/);
});

test('互動單元區有年級跳轉列 nav', () => {
  has(/<nav[^>]*aria-label=\{t\('依年級跳轉', 'Jump to grade'\)\}/);
  has(/href=\{`#grade-\$\{i \+ 1\}`\}/);
  has(/data-jump=\{`grade-\$\{i \+ 1\}`\}/);
  has(/<span data-jump-count>/);
});

test('跳轉列放在互動單元標題之後、分組之前', () => {
  const heading = src.indexOf('id="units"');
  const nav = src.indexOf("t('依年級跳轉'");
  const group = src.indexOf('data-grade-group');
  assert.ok(heading > -1 && nav > heading, '跳轉列應在標題之後');
  assert.ok(group > nav, '跳轉列應在分組之前');
});
