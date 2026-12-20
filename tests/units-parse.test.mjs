import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseUnits, assertUsable } from '../src/lib/units-parse.mjs';

// 迷你版 list.html：一個一般年級區塊（有第二個 class）＋一個主題島區塊（只有 style）
const FIXTURE = `
<main>
  <section class="grade-section gmid">
    <h2 class="grade-title">🎒 一年級的遊戲</h2>
    <div class="cards">
      <a href="./units/unit10-boss/index.html" class="card" style="--c: #ef4444 ;">
        <div class="card-cover">🐲</div>
        <span class="skill-tag">注音打字</span>
        <h3 class="card-title">魔王關卡</h3>
        <p class="card-desc">打倒最後的魔王。</p>
      </a>
      <a href="./units/unit2-mouse/index.html" class="card" style="--c: #22c55e;">
        <div class="card-cover">🐰</div>
        <span class="skill-tag">滑鼠操作</span>
        <h3 class="card-title">小兔勇者</h3>
        <p class="card-desc">用滑鼠打敗壞蛋。</p>
      </a>
    </div>
  </section>
  <section class="grade-section" style="--bg: #fef3c7;">
    <h2>🖱️ 滑鼠島：海島尋寶地圖</h2>
    <a href="./units/unit5-island/index.html" class="card" style="--c: #3b82f6;">
      <div class="card-cover">🏝️</div>
      <span class="skill-tag">拖曳</span>
      <h3 class="card-title">海島尋寶</h3>
      <p class="card-desc">拖曳地圖找寶藏。</p>
    </a>
  </section>
</main>
`;

const FIELDS = ['slug', 'grade', 'gradeClass', 'title', 'desc', 'skill', 'cover', 'color'];

test('解析出 3 筆，8 個欄位齊全，color 已 trim', () => {
  const units = parseUnits(FIXTURE);
  assert.equal(units.length, 3);
  for (const u of units) {
    assert.deepEqual(Object.keys(u).sort(), [...FIELDS].sort());
    for (const f of FIELDS) {
      if (f === 'gradeClass') continue; // 主題島沒有第二個 class，允許空字串
      assert.ok(u[f], `${u.slug} 的 ${f} 是空的`);
    }
  }
  const boss = units.find((u) => u.slug === 'unit10-boss');
  assert.equal(boss.color, '#ef4444');
  assert.equal(boss.gradeClass, 'gmid');
  assert.equal(boss.title, '魔王關卡');
  assert.equal(boss.desc, '打倒最後的魔王。');
  assert.equal(boss.skill, '注音打字');
  assert.equal(boss.cover, '🐲');
});

test('依 unit 編號數字排序（unit10 排在 unit2 後面）', () => {
  const slugs = parseUnits(FIXTURE).map((u) => u.slug);
  assert.deepEqual(slugs, ['unit2-mouse', 'unit5-island', 'unit10-boss']);
});

test('h2 轉成 grade：去掉 emoji 與「的遊戲」', () => {
  const units = parseUnits(FIXTURE);
  assert.equal(units.find((u) => u.slug === 'unit2-mouse').grade, '一年級');
  const island = units.find((u) => u.slug === 'unit5-island');
  assert.equal(island.grade, '滑鼠島：海島尋寶地圖');
  assert.equal(island.gradeClass, '');
});

const mk = (n, title = '標題') =>
  Array.from({ length: n }, (_, i) => ({
    slug: `unit${i + 1}-x`,
    grade: '一年級',
    gradeClass: 'g1',
    title,
    desc: 'd',
    skill: 's',
    cover: 'c',
    color: '#000',
  }));

test('assertUsable：少於 5 筆丟錯', () => {
  assert.throws(() => assertUsable(mk(4)));
  assert.throws(() => assertUsable([]));
});

test('assertUsable：5 筆以上且都有標題不丟錯', () => {
  assert.doesNotThrow(() => assertUsable(mk(5)));
  assert.doesNotThrow(() => assertUsable(mk(30)));
});

test('assertUsable：有一筆沒標題時丟錯，訊息含該 slug', () => {
  const units = mk(6);
  units[3] = { ...units[3], slug: 'unit99-notitle', title: '' };
  assert.throws(() => assertUsable(units), /unit99-notitle/);
});
