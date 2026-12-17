'use strict';
// Agent 12: documented Mumbai birth profiles, independent Swiss Placidus
// comparison, varga boundary oracle, and incomplete-input guards.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

function norm(x) { return ((x % 360) + 360) % 360; }
function signedDiff(a, b) { return ((a - b + 540) % 360) - 180; }
function close(a, b, tol, label) {
  const d = Math.abs(signedDiff(a, b));
  assert(d <= tol, `${label}: ${d.toFixed(6)}° > ${tol}°`);
  return d;
}
function extractFunction(source, name) {
  const marker = `function ${name}(`;
  const start = source.indexOf(marker);
  assert(start >= 0, `${name} function missing`);
  const brace = source.indexOf('{', start);
  let depth = 0, quote = null, esc = false;
  for (let i = brace; i < source.length; i++) {
    const c = source[i];
    if (quote) {
      if (esc) esc = false;
      else if (c === '\\') esc = true;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') { quote = c; continue; }
    if (c === '{') depth++;
    if (c === '}' && --depth === 0) return source.slice(start, i + 1);
  }
  throw new Error(`Could not extract ${name}`);
}

// Independent test oracle: standard sign-start and part-count mapping for
// D7/D9/D10; output longitude preserves the within-varga degree.
function oracleVarga(sid, div) {
  const s = Math.floor(norm(sid) / 30), p = norm(sid) % 30;
  let start;
  if (div === 1) return norm(sid);
  if (div === 7) start = s % 2 === 0 ? s : (s + 6) % 12;
  else if (div === 9) start = [0,9,6,3,0,9,6,3,0,9,6,3][s];
  else if (div === 10) start = s % 2 === 0 ? s : (s + 9) % 12;
  else throw new Error(`Unsupported oracle division ${div}`);
  const part = Math.min(div - 1, Math.floor(p / (30 / div)));
  return norm(((start + part) % 12) * 30 + (p * div) % 30);
}

(async () => {
  const root = path.resolve(__dirname, '..');
  const main = fs.readFileSync(path.join(root, 'assets/js/main.js'), 'utf8');
  const divLonSource = extractFunction(main, 'divLon');
  const divLon = new Function('norm360', `${divLonSource}; return divLon;`)(norm);
  const testLongitudes = [];
  for (let sign = 0; sign < 12; sign++) {
    for (const deg of [0, 0.000001, 4.285714, 8.571428, 10, 14.999999, 15, 19.999999, 20, 24.999999, 29.999999]) {
      testLongitudes.push(sign * 30 + deg);
    }
  }
  let vargaCases = 0;
  for (const div of [1, 7, 9, 10]) for (const lon of testLongitudes) {
    close(divLon(lon, div), oracleVarga(lon, div), 1e-7, `D${div} longitude ${lon}`);
    vargaCases++;
  }

  const AYAN = (jd) => 23.76024004 + ((jd - 2451545.0) / 36525.0) * 50.2333 * 100 / 3600;
  const ctx = { Math, Date, Number, Array, Object, String, console };
  ctx.window = ctx;
  ctx.getAyanamsa = (jd, model) => model === 'krishnamurti' ? AYAN(jd) : 23.85709235 + ((jd - 2451545) / 36525) * 50.2879 * 100 / 3600;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'src/predictions/kp/KP_prediction_12.js'), 'utf8'), ctx, { filename: 'KP_prediction_12.js' });
  const kp = ctx.KP_PREDICTION_12;
  assert(kp && typeof kp.getCusps === 'function', 'KP Part 12 cusp API missing');

  const { default: SwissEph } = await import(pathToFileURL(path.join(root, 'src/core/swisseph.js')).href);
  const swe = new SwissEph();
  await swe.initSwissEph();
  const fixtures = [
    { id: 'KP-MUM-1981', date: [1981, 8, 18, 1, 20], jd: [1981, 9, 17, 19 + 50/60], source: 'KP13 validation notes; 18 Sep 1981 01:20 IST, Mumbai', lat: 19.076, lon: 72.8777, utcOff: 5.5 },
    { id: 'KP-MUM-1977', date: [1977, 9, 7, 23, 45], jd: [1977, 10, 7, 18.25], source: 'KP13 validation notes; 7 Oct 1977 23:45 IST, Mumbai', lat: 19.076, lon: 72.8777, utcOff: 5.5 }
  ];
  const fixtureResults = [];
  for (const f of fixtures) {
    const [y, m, d, hh, mm] = f.date;
    const birth = { date: new Date(y, m, d, hh, mm), lat: f.lat, lon: f.lon, utcOff: f.utcOff, ayan: 'krishnamurti' };
    const got = kp.getCusps(birth);
    assert(got && got.cusps.length === 12 && got.cusps.every(Number.isFinite), `${f.id}: KP cusp output incomplete`);
    const jd = swe.julday(...f.jd);
    const swissTropical = swe.houses_ex(jd, 0, f.lat, f.lon, 'P').cusps;
    const ayan = AYAN(jd);
    const diffs = [];
    for (let i = 1; i <= 12; i++) {
      const swissSid = norm(swissTropical[i] - ayan);
      diffs.push(close(got.cusps[i - 1], swissSid, 0.03, `${f.id} cusp ${i}`));
    }
    // Opposite cusps must be 180 degrees apart; Placidus cusp sequence is cyclic.
    for (let i = 0; i < 6; i++) close(got.cusps[i + 6], got.cusps[i] + 180, 1e-8, `${f.id} opposite cusp ${i+1}`);
    fixtureResults.push({ id: f.id, maxDiff: Math.max(...diffs), jd, ayan });
  }

  assert.strictEqual(kp.getCusps({ date: new Date(1981, 8, 18, 1, 20), utcOff: 5.5, lon: 72.8777, ayan: 'krishnamurti' }), null, 'Missing latitude must not produce KP cusps');
  assert.strictEqual(kp.getCusps({ date: new Date(1981, 8, 18, 1, 20), utcOff: 5.5, lat: 19.076, ayan: 'krishnamurti' }), null, 'Missing longitude must not produce KP cusps');
  assert.strictEqual(kp.getCusps({ date: new Date(1981, 8, 18, 1, 20), utcOff: 5.5, lat: 70, lon: 72.8777, ayan: 'krishnamurti' }), null, 'Polar latitude outside Placidus domain must not produce cusps');

  console.log('ASTRO AGENT 12 MULTI-CHART / KP REFERENCE TEST: PASS');
  console.log(`Varga mappings: ${vargaCases} independent D1/D7/D9/D10 boundary cases passed.`);
  for (const r of fixtureResults) console.log(`${r.id}: 12/12 Placidus cusps within 0.03° of Swiss Ephemeris; max delta=${r.maxDiff.toFixed(6)}°; JD=${r.jd.toFixed(8)}; KP ayanamsa=${r.ayan.toFixed(6)}°`);
  console.log('Missing latitude, missing longitude, and unsupported polar Placidus inputs correctly return null.');
  console.log('Scope: KP cusp solver is independently cross-checked against Swiss Ephemeris Placidus with the application ayanamsa applied to Swiss tropical cusps; reference chart birth records are taken from existing project documentation.');
})().catch(err => { console.error(err); process.exitCode = 1; });
