// Minimal DOM shim to execute app.js and verify it populates mount points.
const elements = {};
for (const id of ['stats', 'flagships', 'suites', 'projects', 'q', 'topic', 'empty']) {
  elements[id] = {
    innerHTML: '', hidden: false, value: '',
    addEventListener() {},
  };
}
globalThis.document = { getElementById: (id) => elements[id] || null };

await import('../app.js');

const checks = [
  ['stats', /<b>/],
  ['flagships', /conf-check/],
  ['suites', /devkit/],
  ['projects', /class="card"/],
];
let ok = 0;
for (const [id, re] of checks) {
  const pass = re.test(elements[id].innerHTML);
  console.log(`${id}: ${pass ? 'OK' : 'FAIL'} (${elements[id].innerHTML.length} chars)`);
  if (pass) ok++;
}
console.log(`rendered ${ok}/${checks.length} sections`);
if (ok !== checks.length) process.exit(1);
