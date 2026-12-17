const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const code = fs.readFileSync('src/core/ayurdaya_method_reference.js', 'utf8');
const context = { window: {} };
vm.runInNewContext(code, context);
const api = context.window.JYOTISH_AYURDAYA_METHODS;
assert(api, 'Agent 6 method reference API should be exported');
assert.strictEqual(api.version, '1.0.0');
assert.strictEqual(api.validateCatalog().valid, true);
const catalog = api.getCatalog();
assert.strictEqual(catalog.calculationImplemented, false);
assert.strictEqual(catalog.ageOrLifespanOutputAllowed, false);
assert.strictEqual(catalog.planets.length, 7);
assert.deepStrictEqual(Array.from(catalog.planets, p => p.pindayuYears), [19,25,15,12,15,21,20]);
assert.deepStrictEqual(Array.from(catalog.planets, p => p.nisargayuYears), [20,1,2,9,18,20,50]);
assert.deepStrictEqual(Array.from(catalog.methods, m => m.id), [
  'pindayu-bphs43', 'nisargayu-bphs43-fixed', 'nisargayu-secondary-scaled',
  'amsayu-bphs43', 'amsayu-bphs34-navamsa-fraction'
]);
assert.strictEqual(catalog.methods.find(m => m.id === 'nisargayu-bphs43-fixed').status, 'documented_reference');
assert.strictEqual(catalog.methods.find(m => m.id === 'nisargayu-secondary-scaled').status, 'secondary_variant');
assert.strictEqual(catalog.methods.find(m => m.id === 'amsayu-bphs34-navamsa-fraction').status, 'textual_variant');
assert(!('calculate' in api), 'No lifespan calculator is exposed');
assert(!('calculate' in catalog), 'No calculator is exposed in catalog');
catalog.methods[0].corrections.push('mutated');
assert.strictEqual(api.getCatalog().methods[0].corrections.includes('mutated'), false, 'catalog should be defensively copied');
console.log('Agent 6 Ayurdaya method reference tests passed');
