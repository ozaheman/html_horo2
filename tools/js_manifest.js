#!/usr/bin/env node
/**
 * js_manifest.js — tracks every .js file in the project.
 *
 *   node tools/js_manifest.js           -> writes docs/JS_MANIFEST.md and docs/js_manifest.json
 *   node tools/js_manifest.js --check   -> compares the current load against docs/js_manifest.json
 *                                          and exits 1 if load order, errors or defined globals changed.
 *
 * What it does
 *  1. Reads index.html and lists the classic <script src> files in load order (commented-out tags ignored).
 *  2. Loads those scripts, in that order, inside a stubbed browser (Node vm) and records, per file, the
 *     load error (if any) and the global names the file adds. This is a smoke test, not a browser test.
 *  3. Syntax-checks every .js file and classifies it (loaded / module / worker / tool / test / archive ...).
 *  4. Uses docs/REORG_MAP.json to show the file's previous location.
 */
const fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const CHECK = process.argv.includes('--check');
const SKIP_DIRS = new Set(['node_modules', '.git', 'text']);          // text = transcript .txt sources
const rel = p => path.relative(ROOT, p).split(path.sep).join('/');

function walk(d, out = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out); else if (e.name.endsWith('.js')) out.push(p);
  }
  return out;
}

// ---- 1. load order from index.html -------------------------------------------------------------
const rawHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const html = rawHtml.replace(/<!--[\s\S]*?-->/g, '');
const loadOrder = [...html.matchAll(/<script[^>]*\ssrc="\.\/([^"?]+)[^>]*>/g)].map(m => m[1]);
const moduleImports = [...html.matchAll(/import\s+\w+\s+from\s+'\.\/([^']+)'/g)].map(m => m[1]);
const workers = [...fs.readFileSync(path.join(ROOT, 'assets/js/main.js'), 'utf8').matchAll(/new Worker\('\.\/([^']+)'/g)].map(m => m[1]);

// ---- 2. smoke-load in a stubbed browser --------------------------------------------------------
const mk = () => { const f = function () {}; const p = new Proxy(f, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === 'then' ? undefined : p, apply: () => p, construct: () => p, set: () => true }); return p; };
const sb = { console: { log() {}, warn() {}, error() {}, info() {}, debug() {} }, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0,
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, sessionStorage: { getItem: () => null, setItem() {} }, navigator: { userAgent: 'x', language: 'en' },
  location: { protocol: 'http:', href: 'http://x/', search: '', hash: '' }, document: mk(), Worker: function () {}, fetch: () => Promise.reject(new Error('nofetch')), Image: function () {},
  XMLHttpRequest: function () {}, URL: { createObjectURL: () => '' }, Blob: function () {}, alert() {}, confirm: () => false, prompt: () => null, getComputedStyle: () => mk(),
  addEventListener() {}, removeEventListener() {}, dispatchEvent: () => true, ResizeObserver: function () {}, MutationObserver: function () {}, IntersectionObserver: function () {} };
sb.window = sb.self = sb.globalThis = sb;
const ctx = vm.createContext(sb);
const names = () => vm.runInContext('Object.getOwnPropertyNames(globalThis)', ctx);
const loadInfo = {};
loadOrder.forEach((s, i) => {
  const p = path.join(ROOT, s); let err = null, added = [];
  if (!fs.existsSync(p)) err = 'MISSING FILE';
  else {
    const before = new Set(names());
    try { vm.runInContext(fs.readFileSync(p, 'utf8'), ctx, { filename: s, timeout: 20000 }); } catch (e) { err = String(e && e.message || e).slice(0, 120); }
    added = names().filter(k => !before.has(k)).sort();
  }
  loadInfo[s] = { order: i + 1, err, globals: added };
});

// ---- 3. scan every .js --------------------------------------------------------------------------
let moved = {}; try { const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/REORG_MAP.json'), 'utf8')); for (const [o, n] of Object.entries(m)) moved[n] = o; } catch (e) {}
const all = walk(ROOT).map(rel).sort();
function status(f) {
  if (loadInfo[f]) return 'loaded';
  if (moduleImports.includes(f)) return 'module';
  if (workers.includes(f)) return 'worker';
  if (f.startsWith('archive/')) return 'archived';
  if (f.startsWith('tests/')) return 'test (node)';
  if (f.startsWith('tools/')) return 'tool (node)';
  if (f.startsWith('src/predictions/experimental/')) return 'experimental (not loaded)';
  if (f === 'src/core/swisseph_offline_data.js') return 'generated (imported by swisseph.js)';
  if (f.startsWith('wasm/')) return 'wasm glue';
  return 'NOT LOADED';
}
const files = all.map(f => {
  const buf = fs.readFileSync(path.join(ROOT, f)); const text = buf.toString('utf8');
  let syntax = 'ok';
  if (f !== 'src/core/swisseph_offline_data.js') { try { new vm.Script(text.replace(/^#!.*/, ''), { filename: f }); } catch (e) { syntax = /import|export/.test(String(e.message)) ? 'ok (ES module)' : 'ERROR: ' + String(e.message).slice(0, 60); } }
  const li = loadInfo[f] || {};
  return { path: f, was: moved[f] && moved[f] !== f ? moved[f] : '', status: status(f), order: li.order || null, kb: Math.round(buf.length / 1024), lines: text.split('\n').length,
    syntax, loadError: li.err || '', globals: li.globals || [], md5: crypto.createHash('md5').update(buf).digest('hex').slice(0, 8) };
});

// ---- 4. check mode -------------------------------------------------------------------------------
if (CHECK) {
  const prev = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/js_manifest.json'), 'utf8')).loadSmokeTest;
  const cur = loadOrder.map(s => ({ file: path.basename(s), err: loadInfo[s].err, globals: loadInfo[s].globals }));
  const same = JSON.stringify(prev) === JSON.stringify(cur);
  console.log(same ? 'OK: load order, errors and globals match docs/js_manifest.json' : 'CHANGED: load smoke-test differs from docs/js_manifest.json (re-run without --check after reviewing)');
  process.exit(same ? 0 : 1);
}

// ---- 5. write outputs ------------------------------------------------------------------------------
const loadSmokeTest = loadOrder.map(s => ({ file: path.basename(s), err: loadInfo[s].err, globals: loadInfo[s].globals }));
fs.writeFileSync(path.join(ROOT, 'docs/js_manifest.json'), JSON.stringify({ generated: new Date().toISOString().slice(0, 10), files, loadSmokeTest }, null, 1));
const byStatus = {}; files.forEach(f => byStatus[f.status] = (byStatus[f.status] || 0) + 1);
const g = f => f.globals.length ? f.globals.slice(0, 5).join(', ') + (f.globals.length > 5 ? ` +${f.globals.length - 5}` : '') : '';
const row = f => `| ${f.order || ''} | \`${f.path.split('/').pop()}\` | ${f.status} | ${f.kb} | ${f.lines} | ${f.syntax === 'ok' ? '' : f.syntax} ${f.loadError ? 'LOAD: ' + f.loadError : ''} | ${g(f)} | ${f.was ? '`' + f.was + '`' : ''} |`;
const out = ['# JS manifest', '', `Generated by \`node tools/js_manifest.js\` on ${new Date().toISOString().slice(0, 10)}. Re-run after adding, moving or removing a script.`,
  '`node tools/js_manifest.js --check` verifies that the load order, load errors and defined globals still match `docs/js_manifest.json`.', '',
  `**${files.length} JS files** (transcript .txt sources excluded). Smoke-test: ${loadOrder.length} classic scripts from \`index.html\` loaded in order in a stubbed browser; errors: ${Object.values(loadInfo).filter(x => x.err).length}.`, '',
  '| Status | Files |', '|---|---|', ...Object.entries(byStatus).sort().map(([k, v]) => `| ${k} | ${v} |`), ''];
const folders = [...new Set(files.map(f => path.dirname(f.path)))].sort();
const prio = d => /^src\/core$/.test(d) ? 0 : 1;
for (const d of folders.sort((a, b) => prio(a) - prio(b) || a.localeCompare(b))) {
  const fs_ = files.filter(f => path.dirname(f.path) === d).sort((a, b) => (a.order || 9999) - (b.order || 9999) || a.path.localeCompare(b.path));
  const kb = fs_.reduce((s, f) => s + f.kb, 0);
  out.push(`## ${d}/  (${fs_.length} files, ${kb} KB)`, '', '| Load # | File | Status | KB | Lines | Problems | Globals defined (first 5) | Previous location |', '|---|---|---|---|---|---|---|---|', ...fs_.map(row), '');
}
fs.writeFileSync(path.join(ROOT, 'docs/JS_MANIFEST.md'), out.join('\n'));
console.log('files', files.length, '| loaded', loadOrder.length, '| load errors', Object.values(loadInfo).filter(x => x.err).length, '| syntax errors', files.filter(f => f.syntax.startsWith('ERROR')).length);
