/**
 * Build the portfolio site data from _portfolio/audit.json (live GitHub snapshot).
 * Zero dependencies. Output: portfolio-site/data.js as an ES module.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const audit = JSON.parse(fs.readFileSync(path.join(ROOT, '_portfolio', 'audit.json'), 'utf8'));

// Curated highlights — the four projects we actually recommend.
const FLAGSHIPS = [
  {
    name: 'conf-check',
    tagline: '一个命令，检查所有格式的配置',
    detail: 'YAML / TOML / JSON / .env / INI 统一解析；跨格式语义 diff 是独有能力。',
    url: 'https://github.com/JAKE1266/conf-check',
    tests: 97,
    tags: ['配置', 'Node', 'diff'],
  },
  {
    name: 'md-linkcheck',
    tagline: '找出你自己 Markdown 里的死链',
    detail: '本地死链、损坏锚点、未定义引用；代码块内的链接自动跳过。',
    url: 'https://github.com/JAKE1266/md-linkcheck',
    tests: 48,
    tags: ['Markdown', 'Node', '文档'],
  },
  {
    name: 'repo-audit',
    tagline: '发布前仓库体检',
    detail: '只读已跟踪文件，检查密钥、构建产物、大文件、package.json 路径、明文密钥。',
    url: 'https://github.com/JAKE1266/repo-audit',
    tests: 41,
    tags: ['Git', 'Node', 'CI'],
  },
  {
    name: 'agnes-video-studio',
    tagline: '本地 AI 视频生成工作台',
    detail: '双站多 Key、分镜工作流、音乐 MV、配乐合成、字幕烧录。',
    url: 'https://github.com/JAKE1266/agnes-video-studio',
    tests: 230,
    tags: ['AI', 'Node', 'Web'],
  },
];

const SUITES = [
  {
    name: 'devkit',
    tagline: 'Node 开发者工具箱 · 9 个子命令',
    detail: 'norm / diff / config / links / audit / changelog / log / csv / sub',
    url: 'https://github.com/JAKE1266/devkit',
    tests: 305,
    tags: ['套件', 'Node'],
  },
  {
    name: 'pykit',
    tagline: 'Python 工具箱 · 18 个子命令',
    detail: 'codec / unitconv / datecalc / hexview / wordwrap / passgen / namecase / ...',
    url: 'https://github.com/JAKE1266/pykit',
    tests: 345,
    tags: ['套件', 'Python'],
  },
];

// All remaining repos, grouped by rough topic from their description.
// Forks of third-party Awesome lists are PRSubmission vehicles, not our own
// tools — they should not appear as portfolio projects.
const EXCLUDE_FORKS = new Set([
  'Awesome-Tools', 'awesome-cli-apps-in-a-csv', 'awesome-dsh-plugin',
  'awesome-indie-hacker-tools',
]);
const EXCLUDE = new Set([
  'JAKE1266', 'desktop-tutorial', 'devkit', 'pykit',
  ...EXCLUDE_FORKS,
  ...FLAGSHIPS.map((x) => x.name),
]);
// Hand-tuned topic for repos whose description is too generic for topicOf().
// Keys are repo names; everything else is classified from its description.
const TOPIC_OVERRIDES = {
  'dsh-voice-memory': 'DSH 生态',
  'dsh-plugin-devkit': 'DSH 生态',
  'dsh-free-lm-router': 'DSH 生态',
  'dsh-enable-all': 'DSH 生态',
  'portfolio-site': '站点与门户',
  'py-toolbox': 'Python 工具箱',
  'uptime-hud': '网络与服务',
  'ipcalc': '网络与服务',
  'cashbook': '效率与生活',
  'pomo': '效率与生活',
  'stopwatch': '效率与生活',
  'quicktodo': '效率与生活',
  'quickjournal': '效率与生活',
  'batchrename': '文件与系统',
  'filedupe': '文件与系统',
  'filewatch': '文件与系统',
  'subtitle-toolkit': '媒体与文本',
  'srttool': '媒体与文本',
  'text-norm': '文档与文本',
  'codec': '编码与换算',
};
const topicOf = (repo) => {
  if (TOPIC_OVERRIDES[repo.name]) return TOPIC_OVERRIDES[repo.name];
  const d = (repo.desc || '').toLowerCase();
  if (/csv|json|toml|配置|数据/.test(d)) return '数据与配置';
  if (/git|仓库|发布|changelog|ignore/.test(d)) return 'Git 与发布';
  if (/皮肤|插件|dsh|harness/.test(d)) return 'DSH 生态';
  if (/日期|时间|cron|番茄|秒表|待办|日志|记账|预算/.test(d)) return '时间与效率';
  if (/编码|颜色|hex|单位|数字|词频|密码|校验|哈希|sha256|命名/.test(d)) return '编码与换算';
  if (/字幕|图片|水印|敏感词|emoji|中文|对齐/.test(d)) return '媒体与文本';
  if (/markdown|文档|md|diff|文本|换行/.test(d)) return '文档与文本';
  if (/文件|目录|磁盘|重命名|查找|监控|同步|压缩|重复/.test(d)) return '文件与系统';
  if (/http|接口|请求|webhook|子网|网络/.test(d)) return '网络与服务';
  return '其它工具';
};

// Suite repos keep a "已并入" banner, and several of the listed repos are
// thin aliases of a suite subcommand. Rank those behind the standalone tools.
const SUITE_COVERED = new Set([
  'text-norm', 'diff-lab', 'conf-check', 'md-linkcheck', 'repo-audit',
  'git-changelog', 'log-sift', 'csv-lens', 'subtitle-toolkit',
  'codec', 'unitconv', 'datecalc', 'hexview', 'wordwrap', 'passgen',
  'namecase', 'jsonfmt', 'envcheck', 'checksum', 'colortool', 'ipcalc',
  'csv2md', 'zhnum', 'diff-mini', 'cron-mini', 'toml-checker', 'wordfreq',
]);

const projects = audit.rows
  .filter((r) => !EXCLUDE.has(r.name))
  .map((r) => ({
    name: r.name,
    desc: r.desc || '',
    url: `https://github.com/JAKE1266/${r.name}`,
    topic: topicOf(r),
    ci: r.ci,
    branch: r.branch,
    stars: r.stars || 0,
    pushedAt: r.pushedAt || '',
    suiteCovered: SUITE_COVERED.has(r.name),
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

// `+ 1` counted a repo that no longer exists (the old desktop-tutorial
// placeholder). The audit now covers every repo except that one, and the
// current account has no such repo, so the honest number is the audit size.
const stats = {
  repos: audit.rows.length - EXCLUDE_FORKS.size,
  ciOk: audit.rows.filter((r) => r.ci === 'success').length,
  ciRepoCount: audit.rows.filter((r) => r.ci !== 'no-run').length,
  flagships: FLAGSHIPS.length,
  suites: SUITES.length,
  tests: FLAGSHIPS.concat(SUITES).reduce((s, x) => s + x.tests, 0),
  builtAt: new Date().toISOString().slice(0, 10),
};

const out = `// Generated by tools/build-data.mjs — do not edit by hand.\n` +
  `export const stats = ${JSON.stringify(stats, null, 2)};\n` +
  `export const flagships = ${JSON.stringify(FLAGSHIPS, null, 2)};\n` +
  `export const suites = ${JSON.stringify(SUITES, null, 2)};\n` +
  `export const projects = ${JSON.stringify(projects, null, 2)};\n`;

fs.writeFileSync(path.join(ROOT, 'portfolio-site', 'data.js'), out, 'utf8');
console.log(`data.js: ${stats.repos} repos, ${projects.length} listed projects, ${stats.tests} tests`);
