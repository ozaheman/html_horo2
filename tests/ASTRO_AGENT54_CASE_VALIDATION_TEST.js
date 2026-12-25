'use strict';
const assert=require('assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
require('../src/predictions/analysis/event_verification.js');require('../src/predictions/analysis/lifetime_timing_overlay.js');
const reg=require('../src/predictions/analysis/public_case_registry.js'),C=require('../src/predictions/analysis/case_validation.js'),UI=require('../src/predictions/ui/case_validation_ui.js');
const archive=require('../src/predictions/analysis/public_case_results.js');
assert.equal(reg.profiles.length,50);assert.equal(new Set(reg.profiles.map(p=>p.id)).size,50);
assert.equal(reg.profiles.flatMap(p=>p.events).length,121);
for(const p of reg.profiles){assert.match(p.birth.source.url,/^https?:\/\//);assert.ok(p.events.length>=2);for(const e of p.events){assert.match(e.source.url,/^https?:\/\//);assert.equal(e.outcome,'occurred');assert.ok(C.civil(e.date));}}
assert.equal(reg.profiles.filter(C.eligible).length,26);assert.equal(C.eligible(reg.profiles[0]),false);
assert.equal(C.civil('2027-02-29'),null);assert.equal(C.civil('2024-02-29').precision,'day');assert.equal(C.civil('2027-13'),null);
const day=C.eventWindow({date:'2020-01-01',outcome:'occurred'});assert.equal(day.end-day.start,50*C.HOUR);assert.equal(C.sampleTimes(day).length,3);
const exact=C.eventWindow({date:'2020-01-01',time:'12:30',offset:5.5,outcome:'occurred'});assert.equal(exact.start,Date.parse('2020-01-01T07:00:00Z'));assert.equal(exact.end-exact.start,1);
assert.ok(C.eventWindow({date:'2020-01-01',outcome:'absent'}).error);
assert.equal(C.sampleTimes(C.eventWindow({date:'2020-01',outcome:'occurred'})).length,0);
const start=Date.UTC(2000,0,1),D=C.DAY,l={start,end:start+3*D,intervals:[{index:0,start,end:start+D,md:'Sun',ad:'Moon',pd:'Mars'},{index:1,start:start+2*D,end:start+3*D,md:'Moon',ad:'Mars',pd:'Jupiter'}]},e={scores:[[80,20,100],[30,20,100]]};
const sc=C.scores(l,e,start,start+3*D);assert.equal(sc.knownMs,2*D);assert.equal(sc.counts.undetermined,D);assert.equal(sc.prediction,null);assert.equal(C.fractions(sc).support,1/3);
assert.equal(C.metrics([{result:'matched',samples:[]}]).falsePositiveRate,null);assert.equal(C.metrics([{result:'falsePositive',samples:[]}]).falsePositiveRate,1);
assert.equal(archive.cases.length,50);const rows=archive.cases.flatMap(c=>c.rows);assert.equal(rows.length,66);assert.equal(archive.summary.counts.matched+archive.summary.counts.missed+archive.summary.counts.indeterminate,66);
for(const r of rows){assert.ok(r.layers);assert.ok(r.exposure.support<=1&&r.exposure.coverage<=1);assert.equal(r.thresholdDiagnostics.length,4);assert.equal(r.thresholdDiagnostics.find(x=>x.threshold===60).observed,r.exposure.support);assert.ok(r.thresholdDiagnostics.every(x=>x.coverage<=1.000001));assert.ok(r.periods.every(w=>w.start>=r.window.start&&w.end<=r.window.end));}
const sum=C.cohort(reg.profiles,archive);assert.equal(sum.calculated,26);assert.equal(sum.excluded,24);assert.equal(sum.falsePositiveRate,null);assert.equal(sum.diagnostics.sweep.length,4);
assert.ok(UI.dashboard(reg.profiles,archive).includes('Threshold sensitivity'));assert.ok(UI.profileHTML(reg.profiles[0],archive.cases[0]).includes('Birth time not eligible')||UI.profileHTML(reg.profiles[0],archive.cases[0]).includes('excluded'));
const good=reg.profiles.find(p=>p.id===archive.cases.find(c=>c.status==='calculated').id),res=archive.cases.find(c=>c.id===good.id).rows[0];assert.ok(UI.eventHTML(good.events[0],res).includes('SSL details'));assert.ok(UI.eventHTML(good.events[0],res).includes('Varshaphala / Mudda'));
const preview=path.join(__dirname,'../docs/validation/ASTRO_AGENT54_CASE_STUDY_PREVIEW.html');if(fs.existsSync(preview)){
 const nodes=new Map(),initial={field:'all',tier:'all',split:'all',case:'p12',event:'p12-e1'};
 const host={isConnected:true,querySelector(sel){const k=sel.slice(9,-1);if(!nodes.has(k))nodes.set(k,{value:initial[k]??'',innerHTML:'',textContent:''});return nodes.get(k)},addEventListener(){}};
 const v={console,document:{body:{querySelector:()=>host}},Date,setTimeout};v.window=v;vm.createContext(v);
 for(const m of fs.readFileSync(preview,'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],v);
 for(const k of ['dashboard','roster','profile','detail','diarylist'])assert.ok(nodes.get(k)?.innerHTML,'Missing preview '+k);
 assert.ok(nodes.get('detail').innerHTML.includes('presidential inauguration'));
}
console.log('AGENT54 CASE REGISTRY PASS: 50 sources, strict date windows, missing time, exact overlaps, archive, route diagnostics, isolated preview boot.');
