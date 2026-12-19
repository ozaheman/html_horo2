'use strict';
// Static application contract: ensures the production D1/D7/D9/D10 provider
// and KP Placidus module remain wired into the page without claiming a live UI run.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const main = fs.readFileSync(path.join(root, 'assets/js/main.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const kp12 = fs.readFileSync(path.join(root, 'src/predictions/kp/KP_prediction_12.js'), 'utf8');
function block(source, marker) {
  const s = source.indexOf(marker); assert(s >= 0, `Missing ${marker}`);
  const b = source.indexOf('{', s); let depth = 0, quote = null, esc = false;
  for (let i = b; i < source.length; i++) {
    const c = source[i];
    if (quote) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'" || c === '`') { quote = c; continue; }
    if (c === '{') depth++;
    if (c === '}' && --depth === 0) return source.slice(s, i + 1);
  }
  throw new Error(`Unclosed ${marker}`);
}
const provider = block(main, 'function getChartPlanetsForDiv(div)');
for (const div of [1, 7, 9, 10]) assert(provider.includes(`computeAll(BIRTH_JD, BIRTH.ayan, div)`) || provider.includes('computeAll(BIRTH_JD, BIRTH.ayan, div'), `Divisional provider no longer calls computeAll for D${div}`);
assert(provider.includes('computeAsc(BIRTH_JD, BIRTH.lat, BIRTH.lon, BIRTH.utcOff, BIRTH.ayan, div)'), 'Divisional Ascendant provider missing');
assert(provider.includes('divLon(sidLon, div)') && provider.includes('divLon(ascSidD1, div)'), 'PDF fixture varga conversion missing');
assert(/function divLon\(siderealLon, div\)/.test(main), 'Production varga longitude function missing');
assert(/div === 7/.test(main) && /div === 9/.test(main) && /div === 10/.test(main), 'Production D7/D9/D10 branches missing');
assert(/function getCusps\(b\)/.test(kp12) && /placidusTropical\(jd, Number\(b\.lat\), Number\(b\.lon\)\)/.test(kp12), 'KP Part 12 must require real Placidus inputs');
assert(/if \(!trop\) return null/.test(kp12), 'KP cusp solver must preserve unavailable state when Placidus fails');
const kpScript = html.indexOf('src/predictions/kp/KP_prediction_12.js');
const mainScript = html.indexOf('assets/js/main.js');
assert(kpScript >= 0 && mainScript > kpScript, 'KP Part 12 must load before the main application bootstrap');
console.log('ASTRO AGENT 12 APP CONTRACT: PASS');
console.log('Verified production D1/D7/D9/D10 provider branches, divisional Ascendant path, Placidus prerequisite/failure state, and KP/main script order. This is static wiring validation, not live browser E2E.');
