'use strict';
// Static integration contract paired with the Agent 11 real Chromium DOM
// smoke run. This test guards the shipped browser wiring without pretending
// to launch a full browser from Node's dependency-free test suite.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const ui = fs.readFileSync(path.join(root, 'src/predictions/ui/predictions_ui.js'), 'utf8');
const engine = fs.readFileSync(path.join(root, 'src/predictions/analysis/life_area_engine.js'), 'utf8');
assert(/id="predictionModeSel"/.test(html), 'Prediction mode selector missing');
assert(/option value="lifeareas"/.test(html), 'Unified Life-Area option missing');
assert(/id="predictionsContent"/.test(html), 'Prediction content target missing');
assert(html.indexOf('src/core/jyotish_shared_engine.js') < html.indexOf('src/predictions/analysis/life_area_engine.js'), 'Shared engine must load before Life-Area Engine');
assert(/if \(mode === 'lifeareas'\)/.test(ui), 'Life-Area UI branch missing');
assert(/window\.LIFE_AREA_ENGINE\.render\(/.test(ui), 'UI branch does not call Life-Area render');
assert(/root\.LIFE_AREA_ENGINE=\{version:'1\.1\.0'/.test(engine), 'Expected Life-Area Engine version missing');
for (const label of ['Marriage & partnership','Career & profession','Wealth & income','Children & progeny','Property, home & vehicles','Foreign travel & residence']) {
  assert(engine.includes(label), `Life-area domain missing: ${label}`);
}
assert(/not a prediction score/.test(engine), 'Evidence report must retain no-score disclaimer');
assert(/Coverage limits/.test(engine), 'Evidence report must expose coverage limits');
console.log('ASTRO AGENT 11 BROWSER CONTRACT: PASS');
console.log('Verified selector, content target, script order, Life-Area UI branch, six domains, and scope disclaimers.');
