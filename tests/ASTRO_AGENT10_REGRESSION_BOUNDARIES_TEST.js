'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.resolve(__dirname, '..');

// Isolated browser-like context for source-bounded reference modules.
const ctx = { console, Date, Math, Number, Object, Array, String, Map, Set };
ctx.window = ctx; ctx.globalThis = ctx; ctx.self = ctx;
vm.createContext(ctx);
for (const file of [
  'src/core/kalachakra_engine.js',
  'src/core/sarvatobhadra_reference.js',
  'src/core/upagraha_engine.js',
  'src/core/ayurdaya_method_reference.js'
]) vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), ctx, { filename: file });

// Missing, invalid and deliberately unsupported inputs must not become a
// calculated result or a negative astrological finding.
assert.equal(ctx.KALACHAKRA_ENGINE.calculate(null).status, 'unavailable');
assert.equal(ctx.KALACHAKRA_ENGINE.calculate('not-a-longitude').status, 'unavailable');
assert.equal(ctx.KALACHAKRA_ENGINE.calculate(360 / 27 * 2.1).status, 'not_evaluated'); // Krittika unsupported
assert.equal(ctx.SARVATOBHADRA_REFERENCE.build(-1).status, 'unavailable');
assert.equal(ctx.SARVATOBHADRA_REFERENCE.build(28).status, 'unavailable');
assert.equal(ctx.UPAGRAHA_ENGINE.fromSunLongitude(undefined).status, 'not_evaluated');
assert.equal(ctx.UPAGRAHA_ENGINE.fromSunLongitude('x').status, 'not_evaluated');
assert.equal(ctx.UPAGRAHA_ENGINE.phaladeepikaMandiGhati(null, true), null);

// Valid reference points remain calculable and preserve explicit scope limits.
const up = ctx.UPAGRAHA_ENGINE.fromSunLongitude(0);
assert.equal(up.status, 'calculated');
assert.deepEqual(Object.keys(up.points), ['Dhuma', 'Vyatipata', 'Parivesha', 'Indrachapa', 'Upaketu']);
assert.equal(up.checks.upaketuReturnsSun, true);
const sb = ctx.SARVATOBHADRA_REFERENCE.build(0);
assert.equal(sb.status, 'calculated');
assert.equal(sb.vedhaStatus, 'not_evaluated');
assert.equal(ctx.JYOTISH_AYURDAYA_METHODS.validateCatalog().valid, true);
const ayu = ctx.JYOTISH_AYURDAYA_METHODS.getCatalog();
assert.equal(ayu.calculationImplemented, false);
assert.equal(ayu.ageOrLifespanOutputAllowed, false);
assert.equal(typeof ayu.calculate, 'undefined');

// Isolated life-area engine: absent optional providers are explicit statuses.
global.ASTRO_CONSTANTS = {
  SIGNS: ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'],
  SIGN_LORDS: {0:'Mars',1:'Venus',2:'Mercury',3:'Moon',4:'Sun',5:'Mercury',6:'Venus',7:'Mars',8:'Jupiter',9:'Saturn',10:'Saturn',11:'Jupiter'}
};
global.JYOTISH_SHARED_ENGINE = require('../src/core/jyotish_shared_engine.js');
const life = require('../src/predictions/analysis/life_area_engine.js');
const missing = life.analyze({});
assert.equal(missing.status, 'not_evaluated');
assert.equal(missing.domains.length, 0);
const sparse = life.analyze({ asc: { sn: 0 }, planets: { Sun: { sn: 4, sid: 130 } } });
assert.equal(sparse.status, 'partial');
assert.equal(sparse.domains.length, 6);
assert(sparse.domains.every(d => d.coverage === 'partial'));
assert(sparse.domains.every(d => d.karakas.some(k => k.status === 'not_evaluated')));

const noMethods = life.collectMethodEvidence({});
assert(noMethods.vargas.every(v => v.status === 'unavailable'));
assert.equal(noMethods.kp.status, 'not_evaluated');
assert.equal(noMethods.ashtakavarga.status, 'not_evaluated');
assert.equal(noMethods.jaimini.status, 'not_evaluated');
assert.equal(noMethods.dasha.status, 'not_evaluated');

global.PREDICTION_FORECASTING = { getCurrentDashaInfo: () => { throw new Error('Dasha fixture failure'); } };
const throwing = life.collectMethodEvidence({ asc: { sn: 0 }, planets: {} }, {
  getChartPlanetsForDiv: () => { throw new Error('fixture provider failure'); },
  kpModule: { analyzeLive: () => { throw new Error('KP fixture failure'); } }
});
assert(throwing.vargas.every(v => v.status === 'unavailable'));
assert.equal(throwing.kp.status, 'unavailable');
assert.equal(throwing.dasha.status, 'not_evaluated');

console.log('ASTRO AGENT 10 REGRESSION BOUNDARIES: PASS');
console.log('Verified: invalid/unsupported input statuses, source-scope flags, sparse natal chart handling, absent optional engines, and throwing provider isolation.');
