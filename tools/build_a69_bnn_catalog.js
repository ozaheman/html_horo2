'use strict';
// Compile only rule identifiers and topics; the supplied source text remains in bnn_prediction.js.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const input=process.argv[2]||path.join(__dirname,'../src/predictions/bnn/bnn_prediction.js');
const src=fs.readFileSync(input,'utf8');
const code='\nJSON.stringify({pairs:bnnCombinationPredictions,combos:bnnProfessionSpecificCombos,rounds:bnnProgressionJupiter.rounds})';
const data=JSON.parse(vm.runInNewContext(src+code));
const tags={Career:/career|profession|employment|\bjob\b|promotion|business|authority|workplace|engineering|architecture/i,Resources:/wealth|income|money|finance|property|asset|vehicle|land|comfort/i,Relationships:/marriage|relationship|spouse|partner|husband|wife|family/i,Learning:/education|learning|study|knowledge|intelligence|research|skill/i,Travel:/travel|foreign|relocat|journey|residence/i,Spirituality:/spiritual|devotion|religio|philosophy|dharma|meditat/i};
const pairs=Object.fromEntries(Object.entries(data.pairs).map(([key,v])=>[key,{entries:v.en?.length??0,topics:Object.entries(tags).filter(([k,re])=>v.en?.some(x=>re.test(x))).map(([k])=>k)}]));
const rules=Object.entries(data.combos).flatMap(([category,values])=>Object.entries(values).map(([expression])=>({category,expression})));
assert.equal(Object.keys(pairs).length,70);
const out={pairs,rules,rounds:data.rounds.map(x=>({years:x.years,house:x.house}))};
fs.writeFileSync(path.join(__dirname,'../src/predictions/bnn/a69_bnn_catalog.js'),'(function(root){root.A69_BNN_CATALOG='+JSON.stringify(out)+';if(typeof module!==\'undefined\'&&module.exports)module.exports=root.A69_BNN_CATALOG;})(typeof window!==\'undefined\'?window:globalThis);\n');
console.log('Catalog',Object.keys(pairs).length,'ordered source keys,',rules.length,'career expressions');
