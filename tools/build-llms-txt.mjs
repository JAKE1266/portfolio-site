/**
 * Generate llms.txt — a concise, machine-readable index of the portfolio for
 * LLM-based search and coding assistants. Derived from data.js so numbers and
 * URLs never drift from the live site.
 *
 * Run: node portfolio-site/tools/build-llms-txt.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');
const SITE = 'https://jake1266.github.io/';
const { stats, flagships, suites, projects } = await import(pathToFileURL(path.join(ROOT, 'data.js')).href);

const lines = [
  `# JAKE1266 — Zero-Dependency Open-Source Tool Collection`,
  '',
  `> ${stats.repos} public repositories, ${stats.tests} unit tests across the two suites, ${stats.ciOk}/${stats.ciRepoCount ?? stats.repos - 1} latest CI runs passing. All tools use only Node.js or Python standard libraries, are test-driven, have Chinese documentation and MIT license. Live searchable index: ${SITE}`,
  '',
  `## Recommended entry points`,
  '',
  ...suites.map((s) => `- [${s.name}](${s.url}): ${s.tagline} — ${s.detail} (${s.tests} tests).`),
  '',
  `## Flagship projects`,
  '',
  ...flagships.map((p) => `- [${p.name}](${p.url}): ${p.tagline} — ${p.detail} (${p.tests} tests).`),
  '',
  `## Live demos (no install)`,
  '',
  `- [DevBox](${SITE}devbox/): browser-based JSON formatter, timestamp converter, Base64/URL codec, hash, color converter and UUID generator.`,
  '',
  `## All tools by topic`,
  '',
];

const byTopic = new Map();
for (const p of projects) {
  if (!byTopic.has(p.topic)) byTopic.set(p.topic, []);
  byTopic.get(p.topic).push(p);
}
for (const [topic, list] of [...byTopic.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  lines.push(`### ${topic}`, '');
  for (const p of list) {
    const suffix = p.suiteCovered ? ' (merged into a suite; historical reference)' : '';
    lines.push(`- [${p.name}](${p.url}): ${p.desc || 'Zero-dependency CLI tool'}${suffix}.`);
  }
  lines.push('');
}

lines.push(`## Notes`, '',
  `- Filtered views: ${SITE}?topic=<topic>&q=<query>`,
  `- Source of truth: GitHub API audit snapshot (${stats.builtAt}); see ${SITE}sitemap.xml.`,
  '');

const out = path.join(ROOT, 'llms.txt');
fs.writeFileSync(out, lines.join('\n'));
console.log(`llms.txt: ${lines.length} lines, ${projects.length} tools, ${byTopic.size} topics`);
