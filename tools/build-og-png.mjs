// Rasterise assets/og-card.svg to og-card.png with a headless Edge/Chrome.
// Many social platforms (X/Twitter, Facebook) do not accept SVG for og:image,
// so the PNG is what the page actually points at.
//
//   node portfolio-site/tools/build-og-png.mjs
//
// Zero npm dependencies: uses the locally installed browser plus a throwaway
// user-data-dir. Falls back to an error message if no browser is found.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');
const svg = path.join(ROOT, 'assets', 'og-card.svg');
const png = path.join(ROOT, 'assets', 'og-card.png');

const candidates = [
  process.env.BROWSER,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);

const browser = candidates.find((p) => fs.existsSync(p));
if (!browser) {
  console.error('no Chromium/Edge found; install one or set BROWSER=<path>');
  process.exit(1);
}

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'og-png-'));
try {
  const args = [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
    '--window-size=1200,630', `--user-data-dir=${profile}`,
    `--screenshot=${png}`,
    pathToFileURL(svg).href,
  ];
  execFileSync(browser, args, { stdio: 'ignore', timeout: 90_000 });
} finally {
  fs.rmSync(profile, { recursive: true, force: true });
}

const size = fs.statSync(png).size;
console.log(`wrote ${path.relative(process.cwd(), png)} (${size} bytes)`);
