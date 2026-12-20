import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/views/Teaching.astro', import.meta.url), 'utf8');

// 只印出缺的 pattern，不把整份原始碼倒出來
const has = (re: RegExp) => assert.ok(re.test(src), `Teaching.astro 缺少 ${re}`);
const lacks = (re: RegExp) => assert.ok(!re.test(src), `Teaching.astro 不該有 ${re}`);

test('技能篩選列：預設 hidden、role=group、雙語 aria-label', () => {
  has(/<div[^>]*data-skill-filter[^>]*hidden[^>]*role="group"[^>]*aria-label=\{t\('依能力篩選', 'Filter by skill'\)\}/);
});

test('「全部」按鈕帶 data-skill-all、預設按下、不帶 data-skill', () => {
  has(/<button[^>]*type="button"[^>]*data-skill-all[^>]*aria-pressed="true"/);
  has(/t\('全部', 'All'\)/);
  lacks(/data-skill-all[^>]*data-skill=/);
});

test('每個技能一顆按鈕，排除空字串與 NOT_SKILL', () => {
  has(/<button[^>]*type="button"[^>]*data-skill=\{[a-zA-Z]+\}[^>]*aria-pressed="false"/);
  has(/aria-pressed:border-brand-500/);
  has(/aria-pressed:text-brand-700/);
  has(/filter\(\(s\) => s && !NOT_SKILL\.has\(s\)\)/);
});

test('篩選列在跳轉列之後、分組之前', () => {
  const nav = src.indexOf("t('依年級跳轉'");
  const filter = src.indexOf('data-skill-filter');
  const group = src.indexOf('data-grade-group class');
  assert.ok(nav > -1 && filter > nav, '篩選列應在跳轉列之後');
  assert.ok(group > filter, '篩選列應在分組之前');
});

test('卡片與單元數標記', () => {
  has(/<li data-skill=\{u\.skillLabel\}>/);
  has(/<span[^>]*data-unit-count[^>]*data-total=\{list\.length\}/);
});

test('inline script：漸進增強、只查分組內、用 dataset 比對', () => {
  has(/<script is:inline>/);
  const script = src.slice(src.indexOf('<script is:inline>'));
  assert.ok(script.indexOf('</script>') > -1, '缺 </script>');
  const body = script.slice(0, script.indexOf('</script>'));
  assert.ok(src.indexOf('<script is:inline>') < src.indexOf('涵蓋能力 ──'), 'script 應在互動單元區塊內');
  assert.match(body, /\[data-skill-filter\]/);
  assert.match(body, /\.hidden = false|removeAttribute\('hidden'\)/);
  assert.match(body, /li\[data-skill\]/);
  assert.match(body, /dataset\.skill === /);
  assert.match(body, /\[data-grade-group\]/);
  assert.match(body, /group\.querySelector\('\[data-unit-count\]'\)/);
  assert.match(body, /\[data-jump-count\]/);
  assert.match(body, /document\.documentElement\.lang/);
  assert.match(body, /aria-pressed/);
  assert.doesNotMatch(body, /\bimport\b|\bsrc=/);
});

test('inline script 行為：篩選、隱藏空分組、更新數字與跳轉列', () => {
  const start = src.indexOf('<script is:inline>') + '<script is:inline>'.length;
  const code = src.slice(start, src.indexOf('</script>', start));

  // 極簡假 DOM
  class El {
    hidden = false;
    dataset: Record<string, string> = {};
    attrs: Record<string, string> = {};
    textContent = '';
    children: El[] = [];
    listeners: Record<string, ((e: unknown) => void)[]> = {};
    sel: string[] = [];
    constructor(sel: string[] = [], dataset: Record<string, string> = {}) {
      this.sel = sel;
      this.dataset = dataset;
    }
    add(...c: El[]) { this.children.push(...c); return this; }
    all(): El[] { return this.children.flatMap((c) => [c, ...c.all()]); }
    querySelectorAll(s: string) { return this.all().filter((e) => e.sel.includes(s)); }
    querySelector(s: string) { return this.querySelectorAll(s)[0] ?? null; }
    setAttribute(k: string, v: string) { this.attrs[k] = v; if (k === 'hidden') this.hidden = true; }
    getAttribute(k: string) { return this.attrs[k] ?? null; }
    removeAttribute(k: string) { delete this.attrs[k]; if (k === 'hidden') this.hidden = false; }
    hasAttribute(k: string) { return k in this.attrs; }
    toggleAttribute(k: string, force?: boolean) { const on = force ?? !this.hasAttribute(k); if (on) this.setAttribute(k, ''); else this.removeAttribute(k); return on; }
    addEventListener(ev: string, fn: (e: unknown) => void) { (this.listeners[ev] ||= []).push(fn); }
    closest(s: string): El | null { return this.sel.includes(s) ? this : null; }
    click() { for (const fn of this.listeners.click ?? []) fn({ currentTarget: this, target: this }); }
  }

  const btn = (skill?: string) => {
    const b = new El(skill ? ['button', '[data-skill]'] : ['button', '[data-skill-all]'], skill ? { skill } : {});
    b.attrs['aria-pressed'] = skill ? 'false' : 'true';
    if (skill) b.attrs['data-skill'] = skill;
    else b.attrs['data-skill-all'] = '';
    return b;
  };
  const all = btn();
  const bA = btn('滑鼠');
  const bB = btn('打字');
  const filter = new El(['[data-skill-filter]']).add(all, bA, bB);
  filter.setAttribute('hidden', '');

  const li = (skill: string) => new El(['li', 'li[data-skill]', '[data-skill]'], { skill });
  const count1 = new El(['[data-unit-count]']);
  const count2 = new El(['[data-unit-count]']);
  const g1 = new El(['[data-grade-group]'], {}).add(count1, li('滑鼠'), li('滑鼠'), li('打字'));
  g1.attrs.id = 'grade-1';
  (g1 as unknown as { id: string }).id = 'grade-1';
  const g2 = new El(['[data-grade-group]'], {}).add(count2, li('打字'));
  (g2 as unknown as { id: string }).id = 'grade-2';
  const jc1 = new El(['[data-jump-count]']);
  const jc2 = new El(['[data-jump-count]']);
  const j1 = new El(['[data-jump]'], { jump: 'grade-1' }).add(jc1);
  const j2 = new El(['[data-jump]'], { jump: 'grade-2' }).add(jc2);
  j1.attrs['data-jump'] = 'grade-1';
  j2.attrs['data-jump'] = 'grade-2';
  const root = new El().add(filter, j1, j2, g1, g2);

  const document = {
    documentElement: { lang: 'en' },
    querySelector: (s: string) => root.querySelector(s),
    querySelectorAll: (s: string) => root.querySelectorAll(s),
    getElementById: (id: string) => [g1, g2].find((g) => (g as unknown as { id: string }).id === id) ?? null,
  };
  new Function('document', code)(document);

  assert.equal(filter.hidden, false, 'JS 啟動後要移除 hidden');

  bA.click();
  assert.equal(bA.getAttribute('aria-pressed'), 'true');
  assert.equal(all.getAttribute('aria-pressed'), 'false');
  assert.equal(bB.getAttribute('aria-pressed'), 'false');
  const g1lis = g1.querySelectorAll('li[data-skill]');
  assert.deepEqual(g1lis.map((l) => l.hidden), [false, false, true]);
  assert.equal(g2.hidden, true, '沒有可見單元的分組要隱藏');
  assert.equal(j2.hidden, true, '分組隱藏時跳轉連結也隱藏');
  assert.equal(count1.textContent, '2 units');
  assert.equal(jc1.textContent, '2');

  bB.click();
  assert.equal(g2.hidden, false);
  assert.equal(j2.hidden, false);
  assert.equal(count1.textContent, '1 unit');
  assert.equal(count2.textContent, '1 unit');

  all.click();
  assert.equal(all.getAttribute('aria-pressed'), 'true');
  assert.deepEqual(g1lis.map((l) => l.hidden), [false, false, false]);
  assert.equal(count1.textContent, '3 units');
  assert.equal(jc1.textContent, '3');
});
