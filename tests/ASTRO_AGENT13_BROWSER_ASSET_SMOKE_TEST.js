'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const vm = require('vm');
const root = process.argv[2] || 'http://127.0.0.1:8765';
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
const paths = [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/g)].map(m => m[1].split('?')[0])
  .concat([...html.matchAll(/<link[^>]+href=["']([^"']+)["']/g)].map(m => m[1].split('?')[0]))
  .filter(p => p.startsWith('./'));
const eagerCount=paths.length;
const loader=path.join(__dirname,'../src/predictions/db/knowledge_loader.js');
if(fs.existsSync(loader)){
  const context={};context.window=context;vm.createContext(context);
  vm.runInContext(fs.readFileSync(loader,'utf8'),context);
  paths.push(...Object.values(context.KNOWLEDGE_LOADER.paths));
}

if(html.includes('case_validation_ui.js')) paths.push('./src/predictions/analysis/public_case_results.js');
if(html.includes('a55_refinement_ui.js')) paths.push('./src/predictions/analysis/a55_case_results.js');
if(html.includes('a56_methods_ui.js')) paths.push('./src/predictions/analysis/a56_case_results.js');
if(html.includes('a57_unified_ui.js')) paths.push('./src/predictions/analysis/a57_case_results.js');
if(html.includes('a58_calibration_ui.js')) paths.push('./src/predictions/analysis/a58_case_results.js');

if(html.includes('a59_validation_ui.js')) paths.push('./src/predictions/analysis/a59_case_results.js');
if(html.includes('a60_event_specific_ui.js')) paths.push('./src/predictions/analysis/a60_case_results.js');

function get(url) { return new Promise((resolve, reject) => http.get(url, res => { res.resume(); res.on('end', () => resolve(res.statusCode)); }).on('error', reject)); }
(async () => {
  const rootStatus = await get(`${root}/index.html`); assert.strictEqual(rootStatus, 200, 'index.html must be served');
  const results = await Promise.all(paths.map(async p => [p, await get(`${root}/${p.replace(/^\.\//,'')}`)]));
  const missing = results.filter(x => x[1] !== 200);
  assert.deepStrictEqual(missing, [], `missing local assets: ${JSON.stringify(missing)}`);
  console.log(`ASTRO AGENT 13 BROWSER ASSET SMOKE: PASS (${paths.length} local script/style assets returned HTTP 200)`);
  console.log('Eager assets:', eagerCount, 'Deferred assets:', paths.length-eagerCount);
  console.log('Scope: HTTP asset delivery only; not DOM boot, chart calculation or interactive E2E.');
})().catch(e => { console.error(e); process.exitCode = 1; });
