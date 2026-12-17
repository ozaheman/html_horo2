// Agent 3 — reference-chart calculation validation.
// Uses the D1 longitudes embedded in main.js and attributed there to
// Parashara Light 7.0.1 (7 Oct 1977, 23:45 IST). This verifies the
// application-derived D3/D9/Khara calculations against independent
// test formulas; it does NOT independently certify the source chart data.
// Run: node tests/agent3_reference_chart_validation.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');
const main = fs.readFileSync(path.join(root, 'assets/js/main.js'), 'utf8');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const navSource = fs.readFileSync(path.join(root, 'src/predictions/divisional/navamsha_analysis.js'), 'utf8');

function assert(ok, message) { if (!ok) throw new Error(message); }
function extractObject(source, marker) {
  const start = source.indexOf(marker);
  assert(start >= 0, `Missing ${marker}`);
  const open = source.indexOf('{', start);
  let depth = 0, quote = null, escaped = false;
  for (let i = open; i < source.length; i++) {
    const c = source[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (c === '\\') escaped = true;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') { quote = c; continue; }
    if (c === '{') depth++;
    if (c === '}' && --depth === 0) return source.slice(start, i + 1) + '; globalThis.__fixture = PDF_DATA;';
  }
  throw new Error(`Unclosed object ${marker}`);
}
const ascMatch = main.match(/const PDF_ASC_SN\s*=\s*(\d+)/);
assert(ascMatch, 'PDF_ASC_SN missing');
const ascSign = Number(ascMatch[1]);
const dmsMatch = main.match(/function dms\(d, m, s\)\s*\{[^}]+\}/);
assert(dmsMatch, 'DMS helper missing');
const fixtureContext = { Math };
vm.createContext(fixtureContext);
vm.runInContext(dmsMatch[0] + '\n' + extractObject(main, 'const PDF_DATA ='), fixtureContext);
const data = fixtureContext.__fixture;
assert(data && data.Moon && data.Sun && data.Saturn, 'Reference fixture incomplete');

const signs = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const lords = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const planets = {};
for (const [name, p] of Object.entries(data)) {
  const lon = p.sn * 30 + p.deg;
  planets[name] = { sid: lon, longitude: lon, sn: p.sn, sign: signs[p.sn] };
}
const asc = { sid: ascSign * 30 + (16 + 51/60 + 27/3600), longitude: ascSign * 30 + (16 + 51/60 + 27/3600), sn: ascSign };
const ctx = { ASTRO_CONSTANTS: { SIGNS: signs, SIGN_LORDS: lords, PLANETS: Object.keys(planets) } };
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(navSource, ctx, { filename: 'navamsha_analysis.js' });
const result = ctx.NAVAMSHA_ANALYSIS.calculate(planets, asc);

// Independent textbook-style sign mapping used only as a test oracle.
const norm = x => ((x % 360) + 360) % 360;
const d3 = x => { const n = norm(x), s = Math.floor(n / 30), d = n % 30; return (s + Math.floor(d / 10) * 4) % 12; };
const starts = [0,9,6,3,0,9,6,3,0,9,6,3];
const d9 = x => { const n = norm(x), s = Math.floor(n / 30), d = n % 30; return (starts[s] + Math.min(8, Math.floor(d / (30/9)))) % 12; };
const moonLon = planets.Moon.sid;
const expectedMoon64 = lords[d9(moonLon + 210)];
const expectedAsc64 = lords[d9(asc.sid + 210)];
const expected22 = lords[d3(asc.sid + 210)];
assert(result.Khar64Lord === expectedMoon64, `64th Navamsa lord from Moon mismatch: ${result.Khar64Lord} != ${expectedMoon64}`);
assert(result.Khar64Lord_Asc === expectedAsc64, `64th Navamsa lord from Ascendant mismatch: ${result.Khar64Lord_Asc} != ${expectedAsc64}`);
assert(result.Khar22Lord === expected22, `22nd Drekkana lord mismatch: ${result.Khar22Lord} != ${expected22}`);
for (const row of result.Khar64_AllBodies) {
  const sourceLon = row.name === 'Lagna' ? asc.sid : planets[row.name].sid;
  const expected = lords[d9(sourceLon + 210)];
  assert(row.navamsa64Lord === expected, `${row.name} 64th Navamsa mismatch`);
}

// Startup default must match the visible form's date/time/location profile.
const birthBlock = main.match(/window\.BIRTH\s*=\s*\{[\s\S]*?\n\};/);
assert(birthBlock, 'Default BIRTH object missing');
assert(/new Date\(1950,\s*8,\s*17,\s*11,\s*00,\s*0\)/.test(birthBlock[0]), 'Default BIRTH date is not 17 Sep 1950 11:00 local');
assert(/id="fDate" value="1950-09-17"/.test(index), 'Visible form default date differs from expected 1950-09-17');
assert(/id="fTime" value="11:00"/.test(index), 'Visible form default time differs from expected 11:00');
assert(/id="fUtc"[^>]*value="5\.5"/.test(index), 'Visible form default UTC offset differs from expected +05:30');

// Agent 10: run the same embedded D1 fixture through the shared Jyotish
// evidence helpers. This extends coverage without claiming independent
// validation of the source chart's ephemeris or birth data.
global.ASTRO_CONSTANTS = { SIGNS: signs, SIGN_LORDS: Object.fromEntries(lords.map((lord, i) => [i, lord])) };
global.JYOTISH_SHARED_ENGINE = require('../src/core/jyotish_shared_engine.js');
const shared = global.JYOTISH_SHARED_ENGINE;
assert((shared.signIndex(asc)) === (ascSign), 'Shared engine ascendant normalization mismatch');
assert(shared.allArudhaPadas(asc, planets).length === 12, 'Expected 12 Arudha reference outputs');
const argala = shared.argalaForSign(ascSign, planets);
assert((argala.status) === ('calculated'), 'Reference fixture should support sign-based Argala calculation');
assert((argala.groups.length) === (4), 'Expected four standard Argala/Virodhargala pairs');
const lifeArea = require('../src/predictions/analysis/life_area_engine.js');
const lifeReport = lifeArea.analyze({ asc, planets });
assert(lifeReport.status === 'partial');
assert(lifeReport.domains.length === 6);
assert(lifeReport.domains.every(domain => domain.evidence.length > 0));
const methodReport = lifeArea.collectMethodEvidence({ asc, planets }, {
  getChartPlanetsForDiv: () => null,
  kpModule: null,
  ashtakavarga: null,
  dashaInfo: null
});
assert(methodReport.vargas.every(v => v.status === 'unavailable'));
assert(methodReport.kp.status === 'not_evaluated');
assert(methodReport.ashtakavarga.status === 'not_evaluated');
assert(methodReport.dasha.status === 'not_evaluated');

// Static integration contract for the browser-only Prediction mode.
const ui = fs.readFileSync(path.join(root, 'src/predictions/ui/predictions_ui.js'), 'utf8');
assert(/option value="lifeareas"/.test(index), 'Life-Area Prediction selector option missing');
assert(/if \(mode === 'lifeareas'\)/.test(ui), 'Life-Area UI branch missing');
assert(/window\.LIFE_AREA_ENGINE\.render/.test(ui), 'Life-Area UI render call missing');
assert(index.indexOf('src/core/jyotish_shared_engine.js') < index.indexOf('src/predictions/analysis/life_area_engine.js'), 'Shared engine must load before life-area engine');

console.log('PASS: embedded Parashara Light D1 fixture → D3/D9-derived 22nd Drekkana and 64th Navamsa; shared Arudha/Argala; six life-area evidence domains; optional-engine unavailable states; Prediction UI wiring; startup date/time/UTC form consistency.');
console.log(`Reference fixture: 7 Oct 1977 23:45 IST (as labelled in source); planets=${Object.keys(planets).length}; Khar64 Moon=${result.Khar64Lord}; Khar64 Asc=${result.Khar64Lord_Asc}; Khar22=${result.Khar22Lord}.`);
console.log('LIMIT: source D1 longitudes and chart metadata are embedded project data; independent ephemeris/timezone/ayanamsa verification remains outstanding. No browser automation is installed; UI wiring is statically checked only.');
