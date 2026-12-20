import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const src = readFileSync(new URL('../src/views/Teaching.astro', import.meta.url), 'utf8');

const has = (re: RegExp) => assert.ok(re.test(src), `Teaching.astro 缺少 ${re}`);

test('報表截圖放進 src/assets 讓 Astro 處理，public 原檔保留', () => {
  assert.ok(existsSync(new URL('../src/assets/visits-2026-12-02.png', import.meta.url)), '缺 src/assets/visits-2026-12-02.png');
  assert.ok(existsSync(new URL('../public/img/visits-2026-12-02.png', import.meta.url)), 'public/img 原檔不可刪');
});

test('Teaching.astro 用 <Picture> 輸出 WebP', () => {
  has(/import \{ Picture \} from 'astro:assets';/);
  has(/import visitsShot from '\.\.\/assets\/visits-2026-12-02\.png';/);
  has(/<Picture\s+src=\{visitsShot\}\s+formats=\{\['webp'\]\}/);
  assert.ok(!src.includes('src="/img/visits-2026-12-02.png"'), '不應再直接引用 /img/visits-2026-12-02.png');
});

test('<Picture> 保留原本的尺寸、lazy 與 class', () => {
  const start = src.indexOf('<Picture');
  assert.ok(start > -1, '找不到 <Picture');
  const tag = src.slice(start, src.indexOf('/>', start));
  for (const attr of ['width="1008"', 'height="737"', 'loading="lazy"', 'class="w-full rounded-xl border border-line shadow-sm"']) {
    assert.ok(tag.includes(attr), `<Picture> 缺少 ${attr}`);
  }
  assert.ok(/alt=\{t\(\s*'造訪來源報表/.test(tag), '<Picture> 缺少 alt={t(\'造訪來源報表…\')}');
});
