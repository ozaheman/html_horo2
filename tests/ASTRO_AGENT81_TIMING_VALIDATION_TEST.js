'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path');
const T=require('../src/predictions/analysis/a81_timing_validation');
const D=3600000,lo=Date.UTC(2026,0,1),end=lo+120*D;
const tree=[{lord:'Moon',ads:[{lord:'Mars',pds:[{lord:'Ketu',start:lo+3*D,end:lo+50*D,fullStart:lo,fullEnd:end}]}]}];
const cells=T.cells(tree,lo+3*D,lo+50*D);
assert.ok(cells.length>0);assert.equal(cells[0].sd,'Ketu');assert.equal(cells[0].sdEnd,lo+7*D);assert.equal(cells.find(c=>c.sd==='Venus').start,lo+7*D);assert.equal(cells.at(-1).end,lo+50*D);
for(let i=0;i<cells.length;i++){assert.ok(cells[i].end>cells[i].start);assert.equal(cells[i].at,(cells[i].start+cells[i].end)/2);if(i)assert.equal(cells[i-1].end,cells[i].start);}
const example=cells.map((c,i)=>({...c,methods:Object.fromEntries(T.ALL.map(k=>[k,i===0]))})),s=T.summarize(example,lo+3*D,lo+50*D);
assert.equal(s.coverage,1);assert.equal(s.methods.broad,true);assert.ok(s.exposure.broad>0&&s.exposure.broad<1);
assert.equal(T.summarize(example.slice(1),lo+3*D,lo+50*D).methods.broad,null);
assert.equal(T.summarize([{...example[0],end:lo+10*D},{...example[0],start:lo+9*D,end:lo+49*D}],lo+3*D,lo+50*D).methods.broad,null);
const a={name:'A',byMethod:{broad:[{id:'x',start:0,end:10},{id:'y',start:10,end:20}]}},b={name:'B',byMethod:{broad:[{id:'x',start:5,end:8},{id:'x',start:10,end:12},{id:'z',start:10,end:15}]}};
assert.deepEqual(T.joint(a,b,'broad').map(x=>[x.id,x.start,x.end]),[['x',5,8]]);
const audit=JSON.parse(fs.readFileSync(path.join(__dirname,'../docs/validation/ASTRO_AGENT81_TIMING_AUDIT.json'),'utf8'));
assert.equal(audit.rows.length,130);assert.equal(audit.counts.positive,87);assert.equal(audit.counts.controls,43);assert.equal(audit.counts.people,52);
assert.ok(audit.rows.every(r=>r.positive||r.route==='academy_award'));assert.ok(audit.rows.every(r=>r.source));assert.deepEqual(T.metrics(audit.rows),audit.methods);
for(const r of audit.rows)for(const k of ['SD_SL','SD_SSL','SD_both','SD_vargaMoon','SD_moonKP','SD_bothTransits']){if(r.methods[k]===true)assert.equal(r.methods.broad,true);if(r.exposure[k]!=null)assert.ok(r.exposure[k]<=r.exposure.broad+1e-12);}
assert.equal(audit.methods.broad.tp,22);assert.equal(audit.methods.SD_both.tp,10);assert.equal(audit.methods.SD_bothTransits.tp,5);
if(process.argv[2]){
 const reports=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
 for(const r of reports){const a=r.a81;assert.equal(a.status,'calculated');assert.equal(a.routeCount,37);assert.ok(a.cellCount>0);assert.ok(Object.values(a.routeCoverage).every(v=>v>.999999));assert.ok(r.sections.timing_validation.includes('Retrospective window comparison'));
 const broad=a.byMethod.broad;for(const m of T.CAL.filter(k=>k!=='broad'))for(const x of a.byMethod[m])assert.ok(broad.some(b=>b.id===x.id&&b.start<=x.start&&b.end>=x.end),'Window must be nested: '+m+' '+x.id);
 assert.ok(Object.values(a.byMethod).flat().every(x=>x.id!=='children'&&x.end>x.start));
 const html=T.render(a,reports.filter(q=>q!==r).map(q=>q.a81));assert.match(html,/Historical validation/);assert.match(html,/Same-route overlap/);assert.match(T.csv(T.select(a,[],{method:'broad'}),'broad'),/End UTC exclusive/);
 }
}
console.log('Agent81 exact SD partition, known coverage, retrospective metrics, subset, joint and calendar tests passed.');
// Bind controls without claiming a graphical browser run.
global.AGENT81_TIMING_AUDIT=audit;
const nodes=Object.fromEntries(['view','method','profile','group','search','status','rows','pager','page'].map(k=>[k,{value:k==='view'?'calendar':k==='profile'?'own':'',innerHTML:'',textContent:''}]));
const actions=Object.fromEntries(['prev','next','csv'].map(k=>[k,{}])),handlers={};
const box={querySelector(s){const k=s.match(/data-a81-(k|act)="([^"]+)"/);return k?(k[1]==='k'?nodes[k[2]]:actions[k[2]]):null;},addEventListener(k,v){handlers[k]=v;}};
const windows=Array.from({length:25},(_,i)=>({id:'x'+i,label:'Activity '+i,group:'Career',start:lo+i*D,end:lo+(i+1)*D,md:'Moon',ad:'Mars',pd:'Ketu',sd:'Venus',samples:1,firstSample:lo+i*D+D/2}));
const cal={status:'calculated',name:'Native',groups:['Career'],byMethod:{broad:windows,SD_both:windows.slice(0,2)}};
const bound=T.bind({querySelector:()=>box},cal);
assert.equal(nodes.method.value,'broad');assert.equal(bound.rows.length,25);assert.equal(nodes.page.textContent,'1–12 of 25');
handlers.click({target:{closest:()=>({dataset:{a81Act:'next'}})}});assert.equal(nodes.page.textContent,'13–24 of 25');
nodes.method.value='SD_both';handlers.change({});assert.equal(bound.rows.length,2);
nodes.view.value='audit';handlers.change({});assert.equal(actions.csv.disabled,true);assert.match(nodes.rows.innerHTML,/130 dated records/);
nodes.group.value='academy_award';handlers.change({});assert.match(nodes.rows.innerHTML,/Retrospective window comparison/);
console.log('Agent81 calendar UI binding: default, screen switch, paging, audit filter and CSV disabled in audit PASS (mock DOM).');
