/** Zero-dependency rendering + search/filter for the portfolio page. */
import { stats, flagships, suites, projects } from './data.js';

const $ = (id) => document.getElementById(id);

function renderStats() {
  const rows = [
    [stats.repos, '个仓库'],
    [stats.suites, '个套件'],
    [stats.tests, '项测试'],
    [stats.ciOk + '/' + (stats.repos - 1), 'CI 通过'],
  ];
  $('stats').innerHTML = rows.map(([n, label]) =>
    `<div class="stat"><b>${n}</b><span>${label}</span></div>`).join('');
}

function renderFlagships() {
  $('flagships').innerHTML = flagships.map((p) => `
    <article class="flag">
      <h3><a href="${p.url}" target="_blank" rel="noopener">${p.name}</a></h3>
      <div class="tagline">${p.tagline}</div>
      <p>${p.detail}</p>
      <div class="cmd">${p.name}</div>
    </article>`).join('');
}

function renderSuites() {
  $('suites').innerHTML = suites.map((s) => `
    <a class="card" href="${s.url}" target="_blank" rel="noopener">
      <h3>${s.name} <span class="arrow">↗</span></h3>
      <p>${s.tagline}</p>
      <p style="margin-top:6px;font-size:.82rem">${s.detail}</p>
      <div class="meta">${s.tests} 项测试 · 零依赖</div>
    </a>`).join('');
}

function renderProjects(list) {
  $('projects').innerHTML = list.map((p) => `
    <a class="card" href="${p.url}" target="_blank" rel="noopener">
      <h3>${p.name} <span class="arrow">↗</span></h3>
      <p>${p.desc || '零依赖命令行工具'}</p>
      <div class="meta"><span class="pill">${p.topic}</span>${p.ci === 'success' ? 'CI 通过' : ''}</div>
    </a>`).join('');
  $('empty').hidden = list.length > 0;
}

function initFilters() {
  const topics = [...new Set(projects.map((p) => p.topic))].sort();
  $('topic').innerHTML += topics.map((t) => `<option value="${t}">${t}</option>`).join('');

  const apply = () => {
    const q = $('q').value.trim().toLowerCase();
    const topic = $('topic').value;
    renderProjects(projects.filter((p) => {
      if (topic && p.topic !== topic) return false;
      if (!q) return true;
      return (p.name + ' ' + p.desc).toLowerCase().includes(q);
    }));
  };
  $('q').addEventListener('input', apply);
  $('topic').addEventListener('change', apply);
  renderProjects(projects);
}

renderStats();
renderFlagships();
renderSuites();
initFilters();
