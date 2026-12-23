/**
 * Generate SEO artefacts from portfolio-site/data.js:
 *   robots.txt, sitemap.xml, and (theme-color already in index.html)
 * Zero dependencies. Run: node portfolio-site/tools/build-seo.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');
const SITE = 'https://jake1266.github.io/';
const data = await import(pathToFileURL(path.join(ROOT, 'data.js')).href);

const topics = [...new Set(data.projects.map((p) => p.topic))];
const urls = [
  { loc: SITE, priority: '1.0', changefreq: 'weekly' },
  { loc: SITE + '?topic=DSH%20%E7%94%9F%E6%80%81', priority: '0.6', changefreq: 'monthly' },
  ...topics.map((t) => ({
    loc: SITE + '?topic=' + encodeURIComponent(t),
    priority: '0.6',
    changefreq: 'monthly',
  })),
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`).join('\n')}
</urlset>
`;

const robots = `User-agent: *
Allow: /

Sitemap: ${SITE}sitemap.xml
`;

fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), robots);
console.log(`SEO: sitemap.xml (${urls.length} URLs), robots.txt`);
