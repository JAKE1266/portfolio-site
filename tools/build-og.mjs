/**
 * Regenerate portfolio-site/assets/og-card.svg from portfolio-site/data.js.
 * Zero dependencies — run: node portfolio-site/tools/build-og.mjs
 *
 * GitHub Pages serves SVG as image/svg+xml, which is valid for og:image.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');
const data = await import(pathToFileURL(path.join(ROOT, 'data.js')).href);
const { stats, flagships, suites } = data;

const W = 1200, H = 630;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const cards = [];
const cardW = 520, cardH = 104, gap = 20, left = 64, top = 238;
flagships.slice(0, 2).forEach((f, i) => {
  const x = left + i * (cardW + gap);
  cards.push(`  <rect x="${x}" y="${top}" width="${cardW}" height="${cardH}" rx="14" fill="#161b22" stroke="#30363d"/>
  <rect x="${x}" y="${top}" width="6" height="${cardH}" rx="3" fill="#58a6ff"/>
  <text x="${x + 28}" y="${top + 42}" font-size="28" font-weight="700" fill="#e6edf3">${esc(f.name)}</text>
  <text x="${x + 28}" y="${top + 76}" font-size="19" fill="#8b949e">${esc(f.tagline)}</text>`);
});
suites.slice(0, 2).forEach((s, i) => {
  const x = left + i * (cardW + gap), y = top + cardH + gap;
  cards.push(`  <rect x="${x}" y="${y}" width="${cardW}" height="72" rx="14" fill="#161b22" stroke="#30363d"/>
  <text x="${x + 28}" y="${y + 32}" font-size="24" font-weight="700" fill="#e6edf3">${esc(s.name)}</text>
  <text x="${x + 28}" y="${y + 58}" font-size="17" fill="#8b949e">${esc(s.tagline)}</text>`);
});

const statItems = [
  [`${stats.repos}`, '个仓库'],
  [`${stats.tests}`, '项测试'],
  ['0', '第三方依赖'],
];
// Fixed-width slots so the label starts at the same x regardless of the number.
const statsSvg = statItems.map(([num, label], i) => {
  const x = left + i * 250;
  return `  <text x="${x}" y="192" font-size="46" font-weight="800" fill="#58a6ff">${esc(num)}</text>
  <text x="${x + 120}" y="192" font-size="19" fill="#8b949e">${esc(label)}</text>`;
}).join('\n');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="JAKE1266 零依赖开源工具集">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0d1117"/>
      <stop offset="1" stop-color="#161b22"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect x="0" y="0" width="${W}" height="6" fill="#58a6ff"/>
  <text x="${left}" y="92" font-size="46" font-weight="800" fill="#e6edf3">JAKE1266 · 零依赖开源工具集</text>
  <text x="${left}" y="128" font-size="21" fill="#8b949e">命令行工具与库 · 测试驱动 · 中文文档 · 跨平台 CI</text>
${statsSvg}
${cards.join('\n')}
  <text x="${left}" y="${H - 44}" font-size="20" fill="#8b949e">jake1266.github.io/portfolio-site</text>
  <text x="${W - 64}" y="${H - 44}" font-size="20" text-anchor="end" fill="#3fb950">${esc(stats.builtAt)}</text>
</svg>
`;

const out = path.join(ROOT, 'assets', 'og-card.svg');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, svg);
console.log(`wrote ${path.relative(process.cwd(), out)} (${svg.length} bytes)`);
