'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const A=require('../src/predictions/analysis/a85_legal_records'),C=require('../src/predictions/analysis/a82_event_cascade');
require('../src/predictions/analysis/a85_diagnosis_data');const D=require('../src/predictions/analysis/a85_diagnosis');
assert.equal(A.STAGES.length,22);assert.equal(new Set(A.STAGES.map(s=>s.id)).size,22);assert.equal(A.EXAMPLES.length,7);
const r={name:'test',birthLabel:'test date'},p={name:'partner',birthLabel:'test date'},x={case:'<script>test</script>',stage:'bail_granted',date:'2020-05-12',offset:'+04:00',source:'Court record <x>',detail:'test'};
assert(A.add(r,x));assert(!A.add(r,x));assert.equal(A.records(p).length,0);
assert.equal(A.summarize(A.records(r)).physical.length,0);assert.equal(A.summarize(A.records(r)).bail[0].stage,'bail_granted');
A.add(r,{...x,stage:'bail_release'});A.add(r,{...x,stage:'bail_revoked',date:'2020-05-13'});assert.equal(A.summarize(A.records(r)).physical[0].stage,'bail_release');
A.add(r,{...x,stage:'custody_entry',date:'2020-05-13'});A.add(r,{...x,stage:'custody_release',date:'2020-05-13'});assert.equal(A.summarize(A.records(r)).physical.length,2);
assert.throws(()=>A.normalize({...x,stage:'unknown'}));assert.throws(()=>A.normalize({...x,date:'2020-02-30'}));assert.throws(()=>A.normalize({...x,date:'2099-01-01'}));assert.throws(()=>A.normalize({...x,offset:'+14:30'}));assert.throws(()=>A.normalize({...x,source:''}));
assert.throws(()=>A.importData(p,A.exportData(r)));const r2={...r};assert.equal(A.importData(r2,A.exportData(r)),5);assert.equal(A.importData(r2,A.exportData(r)),0);
assert.throws(()=>A.importData(r2,{...A.exportData(r),records:[{...x,date:'2020-05-15'},{...x,date:'invalid'}]}));assert.equal(A.records(r2).length,5);
const html=A.render(r);assert(!html.includes('<script>test</script>'));assert(html.includes('&lt;script&gt;test'));assert(html.includes('data-a85-inspect'));assert(!A.render(r,false).includes('data-a85-inspect'));assert(A.context(r,x).includes('unavailable'));
const d=global.AGENT85_DIAGNOSIS_DATA;assert.equal(d.cases.length,5);assert.equal(d.summary.full.availableScenarios,55);assert.equal(d.summary.anchor.availableScenarios,55);assert.equal(d.summary.full.nominalMatches,0);assert.equal(d.summary.anchor.nominalMatches,0);assert.equal(d.summary.full.shiftedMatches,0);assert.equal(d.summary.anchor.shiftedMatches,3);assert(D.render().includes('55'));
const fixture=process.argv[2];if(fixture){const reports=JSON.parse(fs.readFileSync(fixture,'utf8'));for(const q of reports){assert.equal(q.a82.routeCount,72);assert.equal(q.a82.counts.records,24);assert.equal(q.a82.counts.timed,48);assert.equal(Object.keys(q.sections).length,35);assert(q.sections.legal_records.includes('documented outcomes'));assert(q.a82.compiled.filter(c=>A.STAGES.some(s=>s.id===c.route.id)).every(c=>c.recordOnly));const date=new Date(q.reference+14400000).toISOString().slice(0,10);const y={...x,date};assert(A.context(q,y).includes('UTC interval'));}}
console.log('Agent85 legal record separation, escaping, import, diagnostics, and full fixtures passed');
