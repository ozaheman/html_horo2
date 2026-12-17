'use strict';
// Agent 11: compare the embedded Parashara Light D1 planetary longitudes
// with a fresh Swiss Ephemeris WASM calculation. The source record supplies
// date/time but no birthplace; therefore this test checks geocentric
// planetary longitudes only, not Ascendant, houses or house cusps.
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { pathToFileURL } = require('url');

(async () => {
  const root = path.resolve(__dirname, '..');
  const main = fs.readFileSync(path.join(root, 'assets/js/main.js'), 'utf8');
  const asc = main.match(/const PDF_ASC_SN\s*=\s*(\d+)/);
  assert(asc, 'PDF_ASC_SN fixture marker missing');
  const marker = 'const PDF_DATA =';
  const start = main.indexOf(marker);
  assert(start >= 0, 'PDF_DATA fixture missing');
  const open = main.indexOf('{', start);
  let depth = 0, quote = null, escaped = false, end = -1;
  for (let i = open; i < main.length; i++) {
    const c = main[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (c === '\\') escaped = true;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') { quote = c; continue; }
    if (c === '{') depth++;
    if (c === '}' && --depth === 0) { end = i; break; }
  }
  assert(end > open, 'Could not parse PDF_DATA fixture');
  const fixtureContext = { dms: (d,m,s) => d + m/60 + s/3600 };
  vm.createContext(fixtureContext);
  vm.runInContext(main.slice(start, end + 1).replace('const PDF_DATA =', 'globalThis.PDF_DATA ='), fixtureContext);
  const fixture = fixtureContext.PDF_DATA;
  assert(fixture && fixture.Moon && fixture.Saturn, 'Incomplete source chart fixture');

  const SwissEph = (await import(pathToFileURL(path.join(root, 'src/core/swisseph.js')).href)).default;
  const swe = new SwissEph();
  await swe.initSwissEph();
  swe.set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0);
  // 7 Oct 1977 23:45 IST = 18:15 UT. Source comment in main.js.
  const jd = swe.julday(1977, 10, 7, 18.25);
  const flags = swe.SEFLG_SWIEPH + swe.SEFLG_SIDEREAL + swe.SEFLG_SPEED;
  const ids = {
    Sun: swe.SE_SUN, Moon: swe.SE_MOON, Mars: swe.SE_MARS,
    Mercury: swe.SE_MERCURY, Jupiter: swe.SE_JUPITER,
    Venus: swe.SE_VENUS, Saturn: swe.SE_SATURN, Rahu: swe.SE_MEAN_NODE
  };
  const norm = x => ((x % 360) + 360) % 360;
  const signedDiff = (a,b) => ((a-b+540)%360)-180;
  const toleranceDeg = 0.25;
  const rows = [];
  for (const [name, id] of Object.entries(ids)) {
    const calculated = swe.calc_ut(jd, id, flags)[0];
    const source = norm(Number(fixture[name].sn) * 30 + Number(fixture[name].deg));
    const delta = signedDiff(source, calculated);
    rows.push({name, source, calculated, delta});
    assert(Math.abs(delta) <= toleranceDeg,
      `${name} differs by ${delta.toFixed(4)}° (tolerance ${toleranceDeg}°)`);
  }
  const ketu = norm(swe.calc_ut(jd, swe.SE_MEAN_NODE, flags)[0] + 180);
  const ketuSource = norm(Number(fixture.Ketu.sn) * 30 + Number(fixture.Ketu.deg));
  const ketuDelta = signedDiff(ketuSource, ketu);
  rows.push({name:'Ketu (opposite mean node)', source:ketuSource, calculated:ketu, delta:ketuDelta});
  assert(Math.abs(ketuDelta) <= toleranceDeg, `Ketu differs by ${ketuDelta.toFixed(4)}°`);

  console.log('ASTRO AGENT 11 SWISS EPHEMERIS REFERENCE CHECK: PASS');
  console.log(`Reference: Parashara Light 7.0.1 · 7 Oct 1977 23:45 IST; Lahiri assumed; tolerance ±${toleranceDeg}°.`);
  console.log('Scope: geocentric sidereal planetary longitudes only; birthplace absent, so no Ascendant/house validation.');
  for (const r of rows) console.log(`${r.name}: source=${r.source.toFixed(6)}° SwissEph=${r.calculated.toFixed(6)}° delta=${r.delta.toFixed(6)}°`);
})().catch(err => { console.error(err); process.exitCode = 1; });
