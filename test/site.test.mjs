/** Portfolio site tests — zero dependencies, run with node --test. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

test('generated data exists and has live GitHub numbers', () => {
  const data = read('data.js');
  assert.match(data, /export const stats/);
  assert.match(data, /export const flagships/);
  assert.match(data, /export const suites/);
  assert.match(data, /export const projects/);
  // 87 own repos (91 in the live audit minus profile, tutorial, 4 awesome-list forks).
  assert.match(data, /"repos": 87/);
});

test('data has 4 flagships and 2 suites', () => {
  const data = read('data.js');
  const flagshipBlock = data.split('export const flagships = ')[1].split('export const suites')[0];
  assert.equal((flagshipBlock.match(/"name":/g) || []).length, 4);
  const suiteBlock = data.split('export const suites = ')[1].split('export const projects')[0];
  assert.equal((suiteBlock.match(/"name":/g) || []).length, 2);
});

test('every flagship and suite links to a real repo URL', () => {
  const data = read('data.js');
  const urls = [...data.matchAll(/"url": "(https:\/\/github\.com\/JAKE1266\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(urls.length >= 6);
  assert.ok(urls.every((u) => u.startsWith('https://github.com/JAKE1266/')));
});

test('HTML has SEO meta, noscript fallback, and mount points', () => {
  const html = read('index.html');
  assert.match(html, /<html lang="zh-CN">/);
  assert.match(html, /<meta name="description"/);
  assert.match(html, /<meta property="og:title"/);
  assert.match(html, /<link rel="canonical"/);
  assert.match(html, /<noscript>/);
  for (const id of ['stats', 'flagships', 'suites', 'projects', 'q', 'topic', 'empty', 'result-count', 'live-demos']) {
    assert.ok(html.includes(`id="${id}"`), `missing mount point #${id}`);
  }
});

test('app.js has no third-party imports and implements search + filter', () => {
  const app = read('app.js');
  const imports = [...app.matchAll(/from ['"]([^'"]+)['"]/g)].map((m) => m[1]);
  assert.deepEqual(imports, ['./data.js']);
  assert.match(app, /addEventListener\('input'/);
  assert.match(app, /addEventListener\('change'/);
  assert.match(app, /toLowerCase\(\)/);
});

test('no external script/CDN references anywhere', () => {
  const html = read('index.html');
  assert.doesNotMatch(html, /<script[^>]+src="https?:/);
  assert.doesNotMatch(html, /<link[^>]+href="https?:\/\/[^"]*\.css/);
  assert.doesNotMatch(html, /cdn\.|unpkg|jsdelivr/i);
});

test('no project falls into the catch-all bucket', () => {
  const data = read('data.js');
  const projects = JSON.parse(data.match(/export const projects = (\[[\s\S]*?\]);/)[1]);
  assert.ok(projects.length >= 70, `expected 70+ listed projects, got ${projects.length}`);
  const stray = projects.filter((p) => p.topic === '其它工具');
  assert.deepEqual(stray.map((p) => p.name), [], 'unclassified projects left in 其它工具');
  const topics = new Set(projects.map((p) => p.topic));
  assert.ok(topics.size >= 8, `expected 8+ topic buckets, got ${topics.size}`);
});

test('every innerHTML interpolation is escaped', () => {
  const app = read('app.js');
  // `${esc(...)}` or a numeric field is fine; a bare string field is not
  const bad = [...app.matchAll(/\$\{\s*([^}]+?)\s*\}/g)]
    .map((m) => m[1])
    .filter((expr) => !/^esc\(/.test(expr)
      && !/^(s|p)\.(tests|stars)$/.test(expr)
      && !/^n$/.test(expr)
      && !/^label$/.test(expr)
      && !/^qs$/.test(expr) // history.replaceState URL, never innerHTML
      && !/^(list|projects)\.length$/.test(expr) // result-count textContent, numeric
      && !/^\[topic, q\]/.test(expr) // document.title assignment, never innerHTML
      && !/ternary|p\.ci ===|p\.suiteCovered/.test(expr));
  assert.deepEqual(bad, [], `unescaped interpolations: ${bad.join(' | ')}`);
  assert.match(app, /const esc = /);
});

test('app supports ?topic= and ?q= deep links', () => {
  const app = read('app.js');
  assert.match(app, /new URLSearchParams\(location\.search\)/);
  assert.match(app, /params\.get\('topic'\)/);
  assert.match(app, /params\.get\('q'\)/);
  // render-check runs app.js without a location object: must not throw
  assert.match(app, /typeof location !== 'undefined'/);
});

test('README explains deployment and regeneration', () => {
  const readme = read('README.md');
  assert.match(readme, /GitHub Pages/);
  assert.match(readme, /build-data\.mjs/);
  assert.match(readme, /零依赖/);
});

test('llms.txt is generated and describes the full collection', () => {
  const llms = read('llms.txt');
  assert.match(llms, /^# JAKE1266 /);
  assert.match(llms, /https:\/\/jake1266\.github\.io\/devbox\//);
  assert.match(llms, /## Recommended entry points/);
  assert.match(llms, /\[devkit\]/);
  assert.match(llms, /\[pykit\]/);
  assert.ok(llms.includes('?topic='));
});

test('SEO files exist and point to the root domain', () => {
  const html = read('index.html');
  assert.match(html, /<meta name="theme-color" content="#0d1117">/);
  assert.match(html, /<link rel="icon" type="image\/svg\+xml" href="assets\/favicon\.svg">/);
  const robots = read('robots.txt');
  assert.match(robots, /Sitemap: https:\/\/jake1266\.github\.io\/sitemap\.xml/);
  const sitemap = read('sitemap.xml');
  assert.match(sitemap, /<loc>https:\/\/jake1266\.github\.io\/<\/loc>/);
  assert.match(sitemap, /\?topic=/);
  assert.ok(read('assets/favicon.svg').includes('<svg '));
});

test('social card is generated and wired into og/twitter meta', () => {
  const html = read('index.html');
  const svg = read('assets/og-card.svg');
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="1200" height="630"/);
  assert.match(svg, /JAKE1266/);
  assert.match(svg, /conf-check/);
  assert.match(html, /property="og:image" content="https:\/\/jake1266\.github\.io\/assets\/og-card\.png"/);
  assert.match(html, /property="og:image:type" content="image\/png"/);
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
  assert.ok(html.includes(`<meta name="twitter:image" content="https://jake1266.github.io/assets/og-card.png">`));
  // PNG must exist and be a 1200x630 PNG (X/Facebook do not accept SVG)
  const png = fs.readFileSync(path.join(ROOT, 'assets', 'og-card.png'));
  assert.deepEqual([...png.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  // the card's numbers must track data.js, not a stale hand-written copy
  const data = read('data.js');
  const repos = data.match(/"repos": (\d+)/)[1];
  const tests = data.match(/"tests": (\d+)/)[1];
  assert.ok(svg.includes(`>${repos}</text>`), 'og card repos number out of sync with data.js');
  assert.ok(svg.includes(`>${tests}</text>`), 'og card tests number out of sync with data.js');
});
