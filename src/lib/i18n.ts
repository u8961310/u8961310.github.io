/**
 * 中英雙語（2026-12-02）。
 *
 * 做法：每頁的版面寫成 src/views/*.astro，收 lang 參數；
 * src/pages/xxx.astro（中文）與 src/pages/en/xxx.astro（英文）只是薄薄一層，各自帶 lang 呼叫同一個 view。
 * 這樣兩種語言共用同一份版面，改版不會兩邊漂移。
 *
 * 文字就近寫在 view 裡：t('中文', 'English')。
 */
export type Lang = 'zh' | 'en';

export const LANGS: Record<Lang, { html: string; og: string; label: string; switchLabel: string }> = {
  zh: { html: 'zh-Hant-TW', og: 'zh_TW', label: '中文', switchLabel: 'EN' },
  en: { html: 'en', og: 'en_US', label: 'English', switchLabel: '中文' },
};

/** 有英文版的頁面（中文路徑）；不在這裡的頁面不出 hreflang、語言切換鈕回首頁 */
export const TRANSLATED = new Set(['/', '/teaching/', '/dev/']);

export const makeT =
  (lang: Lang) =>
  <T>(zh: T, en: T): T =>
    lang === 'en' ? en : zh;

const withSlash = (p: string) => (p.endsWith('/') ? p : `${p}/`);

/** 目前路徑 → 判斷語言 */
export const langOf = (path: string): Lang => (withSlash(path).startsWith('/en/') ? 'en' : 'zh');

/** 任一路徑 → 中文版路徑（去掉 /en 前綴） */
export const zhPath = (path: string) => {
  const p = withSlash(path);
  return p.startsWith('/en/') ? p.slice(3) || '/' : p;
};

/** 站內連結依語言加前綴：localize('/teaching/', 'en') → '/en/teaching/' */
export const localize = (href: string, lang: Lang) =>
  lang === 'en' && href.startsWith('/') && !href.startsWith('/en/') ? `/en${href}` : href;

/** 另一種語言的對應路徑；沒有翻譯的頁面回對方語言首頁 */
export const altPath = (path: string) => {
  const zh = zhPath(path);
  const target: Lang = langOf(path) === 'en' ? 'zh' : 'en';
  return TRANSLATED.has(zh) ? localize(zh, target) : localize('/', target);
};
