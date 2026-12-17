const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');
const context = { console, Math, Number, String, Array, Object, Set, Map, RegExp, Date };
context.window = context; context.self = context; context.globalThis = context;
vm.createContext(context);
const load = file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, {filename:file});
load('src/core/constant.js');
load('src/core/jyotish_shared_engine.js');
load('src/data/yogas_data.js');
load('src/features/yogas/yoga_engine.js');
load('src/features/yogas/yoga_implementations.js');
load('src/features/yogas/jh_reference_yogas.js');
load('src/core/jyotish_rule_registry.js');
const registry = context.JYOTISH_RULE_REGISTRY;
function assert(ok, message) { if (!ok) throw new Error(message); }
const all = registry.getAll();
assert(registry.version === '1.1.0', 'registry version must be exposed');
assert(all.length > 0, 'registry must contain rules');
const keys = all.map(x => x.id);
assert(new Set(keys).size === keys.length, 'rule IDs must be unique');
for (const item of all) {
  for (const key of ['ruleId','name','family','source','provenanceStatus','sourceTradition','formula','dependencies','exceptions','supportedChartTypes','implementationStatus','coverageNote','testFixture']) {
    assert(Object.prototype.hasOwnProperty.call(item, key), `${item.name}: missing ${key} metadata field`);
  }
  assert(['calculated','partial','not_evaluated','unavailable'].includes(item.implementationStatus), `${item.name}: invalid status`);
  assert(Array.isArray(item.dependencies), `${item.name}: dependencies must be an array`);
  assert(Array.isArray(item.supportedChartTypes), `${item.name}: supportedChartTypes must be an array`);
}
assert(registry.get('Bhava Arudha Padas (A1–A12)', 'arudha'), 'Arudha rule must be registered');
assert(registry.get('Graha Arudhas (nine grahas)', 'arudha'), 'Graha Arudha rule must be registered');
assert(registry.get('Argala / Virodhargala', 'argala'), 'Argala rule must be registered');
assert(registry.getAll({family:'dosha'}).length === 8, 'All eight supplied Dosha checks must be registered');
assert(registry.getAll({family:'yoga_variant'}).length === 33, 'JH Yoga source variants must be registered independently');
assert(registry.summary().duplicateIds === 0, 'summary must report no duplicate IDs');
const missing = registry.getAll().filter(x => x.provenanceStatus === 'missing');
console.log(`PASS: ${all.length} unique registry rules; ${registry.summary().calculated} calculated, ${registry.summary().partial} partial, ${registry.summary().not_evaluated} not evaluated, ${missing.length} with missing source metadata explicitly flagged.`);
