'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
const A=require('../src/predictions/analysis/a55_refinement'),V=require('../src/predictions/analysis/a56_vargas'),M=require('../src/predictions/analysis/a56_methods'),R=require('../src/predictions/analysis/a56_case_results'),N=require('../src/predictions/analysis/a56_case_registry'),UI=require('../src/predictions/ui/a56_methods_ui');
assert.equal(V.META.length,23);assert.equal(V.classical.length,16);assert.equal(V.extra.length,4);assert.equal(V.higher.length,3);assert.deepEqual(Object.values(V.GROUPS).map(w=>Object.values(w).reduce((s,x)=>s+x,0)),[20,20,20,20]);
// Reference worked examples / exact boundary checks.
const sg=(x,d)=>V.segment(x,d)?.sign;
assert.equal(sg(71,5),10);assert.equal(sg(229,5),9);assert.equal(sg(71,6),2);assert.equal(sg(229,6),9);
assert.equal(sg(70,8),6);assert.equal(sg(229,8),1);assert.equal(sg(71,11),2);assert.equal(sg(229,11),11);
assert.equal(sg(71,20),11);assert.equal(sg(229,20),8);assert.equal(sg(71,27),3);assert.equal(sg(229,27),([0,3,6,9][7%4]+Math.floor(19*27/30))%12);
assert.equal(sg(222+58/60,60),8);assert.equal(sg(0,30),0);assert.equal(sg(5,30),10);assert.equal(sg(35,30),5);assert.equal(sg(42,30),11);
for(const d of [81,108,144])for(const x of [0,3.1,71.2,180.01,359.999]){const a=V.segment(x,d===144?12:9),b=V.segment(a.lon,d===81?9:12);assert.equal(sg(x,d),b.sign);}
assert.equal(sg(NaN,9),undefined);assert.equal(sg(360,1),0);assert.equal(sg(-1,1),11);
for(const m of V.META)for(let x=0;x<360;x+=.139){const r=V.segment(x,m.d);assert.ok(r.sign>=0&&r.sign<12&&r.degree>=0&&r.degree<30);}
const n=M.numBirth('1977-10-07','Test Name');assert.equal(n.driver,7);assert.equal(n.life,5);assert.equal(n.rawGrid[7],3);assert.equal(n.augmentedGrid[7],4);assert.equal(M.numEvent('1977-10-07','2027-06-02',A.CATALOG.marriage).year,1);
assert.equal(M.numEvent('1977-10-07','2027',A.CATALOG.marriage).month,null);assert.equal(M.numEvent('1977-10-07','2027-06',A.CATALOG.marriage).day,null);
assert.equal(M.grade(.7,.7),null);assert.equal(M.grade(.7,.1),true);assert.equal(M.grade(.2,.1),false);
assert.equal(M.durations([{start:0,end:10,prediction:true}],{start:0,end:10}).prediction,true);assert.equal(M.durations([{start:0,end:5,prediction:true}],{start:0,end:10}).prediction,null);
assert.equal(M.sampleSummary([true,false]).prediction,null);assert.equal(M.sampleSummary([]).prediction,null);
assert.equal(R.profiles.length,106);assert.equal(R.rows.length,287);assert.equal(N.length,6);assert.equal(N.flatMap(p=>p.events).length,23);assert.equal(N.flatMap(p=>p.events).filter(r=>r.outcome==='absent').length,4);
assert.ok(N.every(p=>p.birth.source.url.startsWith('https://')&&p.events.every(r=>r.source.url.startsWith('https://')&&(r.outcome!=='absent'||r.controlScope))));
assert.equal(R.profiles.filter(p=>p.status==='calculated').length,54);assert.equal(R.rows.filter(r=>r.status==='calculated').length,158);assert.equal(R.rows.filter(r=>r.numeric).length,286);
assert.equal(R.rows.filter(r=>r.av?.rows).flatMap(r=>r.av.rows).length,261);
for(const p of R.profiles.filter(p=>p.status==='calculated')){assert.equal(Object.keys(p.vargas.charts).length,23);assert.equal(p.av.sav.reduce((a,b)=>a+b,0),337);assert.deepEqual(Object.values(p.av.totals),[48,49,39,54,56,52,39]);assert.equal(p.sensitivity[60].ascVariants.length,11);for(const g of V.C)for(const w of Object.values(p.vargas.vim[g]))assert.ok(w.total>=5&&w.total<=20);}
assert.ok(R.profiles.every(p=>!p.sensitivity||p.legacyDifferences?.length===23));
for(const r of R.rows.filter(r=>r.status==='calculated')){assert.equal(Object.keys(r.varga.all).length,23);assert.ok(r.av.rows.every(w=>w.at>=r.window.start&&w.at<r.window.end));for(const x of Object.values(r.varga.all))assert.ok(x.coverage>=0&&x.coverage<=1+1e-9);}
assert.equal(R.cohorts['Agent56 new retrospective'].metrics.Agent55.hit,1);assert.equal(R.cohorts['Agent56 new retrospective'].metrics.Agent55.falsePositive,1);
assert.equal(R.timedMetrics.Agent54.hit,10);assert.equal(R.timedMetrics.Agent55.hit,1);assert.equal(R.timedMetrics.VargaTopic.hit,0);assert.equal(R.timedMetrics.D20.abstained,158);
assert.equal(R.timedMetrics.AlwaysOccurs.falsePositive,10);assert.equal(R.timedMetrics.NeverOccurs.miss,148);
const p=R.profiles.find(p=>p.status==='calculated'),r=R.rows.find(r=>r.person===p.id);assert.ok(UI.chartsHTML(p).includes('D144'));assert.ok(UI.profileHTML(p,r).includes('337 bindus'));assert.ok(UI.chartDetail(p,20,r).includes('Clock stable'));assert.ok(UI.metricsHTML(R.rows).includes('FrequencyPrior'));
const html=fs.readFileSync(path.join(__dirname,'../docs/validation/ASTRO_AGENT56_METHOD_PREVIEW.html'),'utf8'),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);const c=vm.createContext({document:{body:{querySelector:()=>null}}});scripts.forEach(s=>vm.runInContext(s,c,{timeout:15000}));assert.equal(c.AGENT56_CASE_RESULTS.rows.length,287);assert.ok(c.AGENT56_METHODS_UI.render({preview:true}).includes('Multi-system'));
const idx=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');assert.ok(idx.includes('a56_vargas.js')&&idx.includes('a56_methods_ui.js')&&!idx.includes('a56_case_results.js"'));
console.log('AGENT56 PASS: 23 charts, 4 exact weights, date-precision gates, Swiss archive, 261 transit samples, control comparison, preview script execution.');
