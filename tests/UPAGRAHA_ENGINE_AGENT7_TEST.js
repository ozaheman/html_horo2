const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync('src/core/upagraha_engine.js','utf8'), context);
const engine = context.window.UPAGRAHA_ENGINE;
assert(engine && engine.version === '1.0.0', 'engine/version missing');
const r = engine.fromSunLongitude(40); // Taurus 10° worked example in BPHS notes
assert.strictEqual(r.status, 'calculated');
const expected = {Dhuma:173+20/60,Vyatipata:186+40/60,Parivesha:6+40/60,Indrachapa:353+20/60,Upaketu:10};
for (const [name, value] of Object.entries(expected)) {
  assert(Math.abs(r.points[name].longitude-value)<1e-8, `${name} formula mismatch`);
  assert.strictEqual(r.points[name].status, 'calculated');
}
assert.strictEqual(r.checks.upaketuReturnsSun, true, 'Upaketu + 30° must return Sun');
assert.strictEqual(engine.fromSunLongitude(null).status, 'not_evaluated');
assert.deepStrictEqual([0,1,2,3,4,5,6].map(d=>engine.phaladeepikaMandiGhati(d,true)),[26,22,18,14,10,6,2]);
assert.deepStrictEqual([0,1,2,3,4,5,6].map(d=>engine.phaladeepikaMandiGhati(d,false)),[10,6,2,26,22,18,14]);
assert.strictEqual(engine.phaladeepikaMandiGhati(null,true),null);
const main = fs.readFileSync('assets/js/main.js','utf8');
assert(main.includes('window.calculateUpagrahas = calculateUpagrahas'), 'canonical chart calculator not exposed');
assert(main.includes('window.UPAGRAHA_ENGINE?.fromSunLongitude'), 'Sun-derived chain not integrated');
for (const point of ['Kaal','Mrityu','Yamaghantaka','Ardhaprahara','MandiPhaladeepika']) assert(main.includes(`${point}:`), `${point} time-based point missing`);
const marriage = fs.readFileSync('src/features/marriage/marriage.js','utf8');
assert(!marriage.includes('(dayIdx * 2) % 12'), 'weekday-only fake marriage calculation remains');
assert(marriage.includes('function getMarriageUpagrahas()'), 'marriage must delegate without shadowing the canonical global calculator');
const ai = fs.readFileSync('src/predictions/analysis/AI_prediction.js','utf8');
assert(!ai.includes('(dayIdx * 2) % 12'), 'weekday-only fake AI calculation remains');
console.log('PASS: BPHS Sun-derived Upagraha chain, inverse check, missing-input state and shared integrations.');
