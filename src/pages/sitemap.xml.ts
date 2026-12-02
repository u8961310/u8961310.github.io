import type { APIRoute } from 'astro';
import { TRANSLATED, zhPath, localize } from '../lib/i18n';

/**
 * 手寫 sitemap 端點，不裝 @astrojs/sitemap —— 這站只有幾頁，
 * 為此多一個相依不划算。
 *
 * 路由用 glob 從檔案系統推導，之後新增頁面不必回來改這裡。
 */
const EXCLUDE = new Set(['404']);

function routeOf(file: string) {
  // './teaching.astro' -> 'teaching'；'./index.astro' -> ''
  return file
    .replace(/^\.\//, '')
    .replace(/\.astro$/, '')
    .replace(/(^|\/)index$/, '');
}

export const GET: APIRoute = ({ site }) => {
  if (!site) throw new Error('astro.config.mjs 缺少 site 設定，sitemap 無法產生絕對網址');

  const lastmod = new Date().toISOString().slice(0, 10);

  const routes = Object.keys(import.meta.glob('./**/*.astro'))
    .map(routeOf)
    .filter((r) => !EXCLUDE.has(r))
    .sort();

  // 中英對應頁互相標註 hreflang（2026-12-02 加英文版）
  const urls = routes
    .map((r) => {
      const path = r ? `/${r}/` : '/';
      const loc = new URL(path, site).href;
      const zh = zhPath(path);
      const alts = TRANSLATED.has(zh)
        ? [
            ['zh-Hant-TW', zh],
            ['en', localize(zh, 'en')],
            ['x-default', zh],
          ]
            .map(([hl, p]) => `\n    <xhtml:link rel="alternate" hreflang="${hl}" href="${new URL(p, site).href}"/>`)
            .join('')
        : '';
      return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>${alts}\n  </url>`;
    })
    .join('\n');

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
  );
};
