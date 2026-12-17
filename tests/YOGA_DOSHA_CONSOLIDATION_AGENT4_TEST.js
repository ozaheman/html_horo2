const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');
const context = {console,Math,Number,String,Array,Object,Set,Map,RegExp,Date};
context.window=context; context.self=context; context.globalThis=context;
vm.createContext(context);
const load = file => vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
load('src/core/constant.js');
load('src/core/jyotish_shared_engine.js');
load('src/data/yogas_data.js');
load('src/features/yogas/yoga_engine.js');
load('src/features/yogas/yoga_implementations.js');
load('src/features/yogas/jh_reference_yogas.js');
load('src/core/jyotish_rule_registry.js');

const E=context.JYOTISH_SHARED_ENGINE;
assert.equal(E.version,'1.2.0');
assert.equal(E.sameSign({sn:2},{sign:'Gemini'}),true);
assert.equal(E.conjunction({sn:1},{sn:1}),true);
assert.deepEqual(Array.from(E.planetsInHouse({asc:{sn:0},planets:{Mars:{sn:3},Moon:{sn:1}}},2)),['Moon']);

// The existing base evaluator remains distinct from the JH reference variant.
const base=context.YOGAS_DATA.find(x=>x.name==='Vosi/Vasi Yoga');
const ref=context.JH_REFERENCE_YOGA_INVENTORY.find(x=>x.name==='Vosi Yoga');
assert(base && ref && Array.isArray(base.sourceVariants) && base.sourceVariants.length>0);
assert.notEqual(base.evaluate.toString(),base.sourceVariants[0].evaluate.toString(),
  'JH reference variant must not overwrite the pre-existing evaluator');

const registry=context.JYOTISH_RULE_REGISTRY;
const modalSource=fs.readFileSync(path.join(root,'src/features/yogas/yoga_display.js'),'utf8');
assert(modalSource.includes('Independent source-variant outcomes'),'Yoga detail modal must expose independent source-variant outcomes');
assert(registry.getAll({family:'yoga_variant'}).length===context.JH_REFERENCE_YOGA_INVENTORY.length,
  'Every JH Yoga reference row must be retained as a separate registry variant');
assert(registry.getAll({family:'dosha'}).length===8);
assert.equal(registry.summary().duplicateIds,0);

const chart={
  asc:{sn:0,sign:'Aries'},
  planets:{
    Sun:{sn:0,deg:4,sid:4},Moon:{sn:2,deg:12,sid:72,nak:'Ashwini'},
    Mars:{sn:4,deg:2,sid:122},Mercury:{sn:5,deg:18,sid:168},
    Jupiter:{sn:8,deg:8,sid:248},Venus:{sn:6,deg:9,sid:189},
    Saturn:{sn:10,deg:21,sid:321},Rahu:{sn:1,deg:15,sid:45},Ketu:{sn:7,deg:15,sid:225}
  }
};
const yogas=context.detectAllYogasInChart(chart,'D1');
assert(yogas.length>0);
assert.equal(new Set(yogas.map(x=>x.ruleId)).size,yogas.length,'Yoga rows must be unique');
assert(yogas.every(x=>['calculated','partial','not_evaluated','unavailable'].includes(x.implementationStatus)));
const vasi=yogas.find(x=>x.name==='Vosi/Vasi Yoga');
assert(vasi && vasi.sourceVariantResults.length>0,'JH source-specific variant result should be attached to canonical yoga row');
assert(vasi.sourceVariantResults.every(x=>['calculated','partial','not_evaluated','unavailable'].includes(x.implementationStatus)));

const doshas=context.detectAllDoshasInChart(chart);
assert.equal(doshas.length,8);
assert.equal(new Set(doshas.map(x=>x.ruleId)).size,8);
assert(doshas.every(x=>typeof x.detected==='boolean'));
assert(doshas.every(x=>['calculated','partial','not_evaluated','unavailable'].includes(x.implementationStatus)));
const incomplete=context.detectAllDoshasInChart({planets:{}});
assert(incomplete.some(x=>x.coverageStatus==='not_evaluated'));
const combined=context.detectAllJyotishRules(chart,'D1');
assert.equal(combined.yogas.length,yogas.length);
assert.equal(combined.doshas.length,8);
console.log(`Agent 4 Yoga/Dosha consolidation tests passed: ${yogas.length} unique Yoga rows, ${doshas.length} Dosha rows, ${registry.getAll({family:'yoga_variant'}).length} source-specific Yoga variants.`);
