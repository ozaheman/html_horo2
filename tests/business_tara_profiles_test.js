const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const ctx = { window: {}, console, Date };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../src/predictions/logic/business_tarachakra.js'), 'utf8'), ctx);
for (const [target, name] of [[1, 'Sampat'], [3, 'Kshem'], [8, 'Ati-Mitra'], [26, 'Ati-Mitra'], [0, 'Janma']]) {
  assert.strictEqual(ctx.taraProfileRelation(0, target).name, name);
}
assert.strictEqual(ctx.taraProfileRelation(26, 0).name, 'Sampat');
assert.strictEqual(ctx.taraProfileRelation(0, 27), null);
const results = ctx.renderTaraProfileResults(0, [{name:'<Alice>'}, {name:'Missing'}], p => p.name === 'Missing' ? null : 1);
assert.ok(results.includes('&lt;Alice&gt;'));
assert.ok(results.includes('Sampat (2) — Favorable / friendly'));
assert.ok(results.includes('Ati-Mitra (9)'));
assert.ok(results.includes('Missing</b> — unavailable'));
assert.ok(ctx.renderTaraProfileResults(0, [], () => 0).includes('No saved birth profiles'));
ctx.jd = (y, m, d, h) => h;
ctx.computeAll = (j, ayan, div, ephem) => { assert.strictEqual(j, 4.5); assert.strictEqual(ayan, 'lahiri'); assert.strictEqual(ephem, 'swiss'); return {Moon:{sid: 30}}; };
assert.strictEqual(ctx.taraSavedProfileMoon({date:'2000-01-01',time:'10:00',utcOff:5.5}), 2);
assert.throws(() => ctx.taraSavedProfileMoon({date:'2000-02-30',time:'10:00',utcOff:0}));
assert.throws(() => ctx.taraSavedProfileMoon({date:'2000-01-01',utcOff:0}));
const html = ctx.renderTaraChakra(0);
assert.ok(html.indexOf('Check saved profiles — Tara Chakra') < html.indexOf('Planetary Birth Stars'));
console.log('Business Tara profile tests passed');