/** Zero-dependency rendering + search/filter for the portfolio page. */
import { stats, flagships, suites, projects } from './data.js';

const $ = (id) => document.getElementById(id);

// Escape text that goes into innerHTML (repo descriptions come from GitHub).
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

function renderStats() {
  const rows = [
    [stats.repos, '个仓库'],
    [stats.suites, '个套件'],
    [stats.tests, '项测试'],
    [stats.ciOk + '/' + (stats.ciRepoCount ?? stats.repos - 1), 'CI 通过'],
  ];
  $('stats').innerHTML = rows.map(([n, label]) =>
    `<div class="stat"><b>${n}</b><span>${label}</span></div>`).join('');
}

function renderFlagships() {
  $('flagships').innerHTML = flagships.map((p) => `
    <article class="flag">
      <h3><a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.name)}</a></h3>
      <div class="tagline">${esc(p.tagline)}</div>
      <p>${esc(p.detail)}</p>
      <div class="cmd">${esc(p.name)}</div>
    </article>`).join('');
}

// Live tools that run directly in the browser (GitHub Pages, no install needed).
const LIVE_DEMOS = [
  { name: 'DevBox 前端开发工具箱', desc: 'JSON 格式化、时间戳、Base64/URL 编解码、哈希、颜色换算、UUID —— 点开即用', url: 'https://jake1266.github.io/devbox/' },
];

function renderLiveDemos() {
  const el = $('live-demos');
  if (!el) return;
  el.innerHTML = LIVE_DEMOS.map((d) => `
    <a class="card" href="${esc(d.url)}" target="_blank" rel="noopener">
      <h3>${esc(d.name)} <span class="arrow">↗</span></h3>
      <p>${esc(d.desc)}</p>
      <div class="meta"><span class="pill">在线运行</span>无需安装 · 浏览器本地计算</div>
    </a>`).join('');
}

function renderSuites() {
  $('suites').innerHTML = suites.map((s) => `
    <a class="card" href="${esc(s.url)}" target="_blank" rel="noopener">
      <h3>${esc(s.name)} <span class="arrow">↗</span></h3>
      <p>${esc(s.tagline)}</p>
      <p style="margin-top:6px;font-size:.82rem">${esc(s.detail)}</p>
      <div class="meta">${s.tests} 项测试 · 零依赖</div>
    </a>`).join('');
}

const sortedProjects = [...projects].sort((a, b) =>
  (b.stars || 0) - (a.stars || 0)
  || Number(a.suiteCovered) - Number(b.suiteCovered)
  || String(b.pushedAt).localeCompare(String(a.pushedAt)));

function renderProjects(list) {
  $('projects').innerHTML = list.map((p) => `
    <a class="card" href="${esc(p.url)}" target="_blank" rel="noopener">
      <h3>${esc(p.name)} <span class="arrow">↗</span></h3>
      <p>${esc(p.desc || '零依赖命令行工具')}</p>
      <div class="meta"><span class="pill">${esc(p.topic)}</span>${p.ci === 'success' ? 'CI 通过' : ''}${p.suiteCovered ? ' <span class="pill">已并入套件</span>' : ''}</div>
    </a>`).join('');
  $('empty').hidden = list.length > 0;
  $('result-count').textContent = `显示 ${list.length} / ${projects.length} 个项目`;
}

function initFilters() {
  const topics = [...new Set(projects.map((p) => p.topic))].sort();
  $('topic').innerHTML += topics.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join('');

  const syncUrl = () => {
    const params = new URLSearchParams(location.search);
    if ($('topic').value) params.set('topic', $('topic').value); else params.delete('topic');
    if ($('q').value.trim()) params.set('q', $('q').value.trim()); else params.delete('q');
    const qs = params.toString();
    history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
  };

  const apply = () => {
    const q = $('q').value.trim().toLowerCase();
    const topic = $('topic').value;
    renderProjects(sortedProjects.filter((p) => {
      if (topic && p.topic !== topic) return false;
      if (!q) return true;
      return (p.name + ' ' + p.desc + ' ' + p.topic).toLowerCase().includes(q);
    }));
    if (typeof history !== 'undefined' && history.replaceState) syncUrl();
    if (typeof document !== 'undefined' && typeof document.title === 'string') {
      document.title = (q || topic)
        ? `${[topic, q].filter(Boolean).join(' · ')} — JAKE1266 零依赖开源工具集`
        : 'JAKE1266 · 零依赖开源工具集';
    }
  };
  $('q').addEventListener('input', apply);
  $('topic').addEventListener('change', apply);
  renderProjects(sortedProjects);

  // ?topic=数据与配置 / ?q=json deep links (guarded: render-check runs without location)
  if (typeof location !== 'undefined') {
    const params = new URLSearchParams(location.search);
    const pt = params.get('topic');
    const pq = params.get('q');
    if (pt && topics.includes(pt)) $('topic').value = pt;
    if (pq) $('q').value = pq;
    if (pt || pq) apply();
  }
}

renderStats();
renderFlagships();
renderLiveDemos();
renderSuites();
initFilters();
