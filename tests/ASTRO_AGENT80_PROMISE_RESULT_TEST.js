'use strict';
const assert=require('assert/strict'),fs=require('fs'),A=require('../src/predictions/analysis/a80_promise_result.js');
const a={house:10,csl:'Venus',cuspStar:'Saturn',cuspSSL:'Saturn',nl:'Venus',sl:'Mercury',ssl:'Mars',combined:[3,5,12],nlHouses:[3,5,12],slHouses:[1,2,4],sslHouses:[1,6,7,10,11,12]};
const z=A.layerAudit(a,[3,5,11]);assert.deepEqual(z.missing,[11]);assert.deepEqual(z.recoveredSSL,[11]);assert.equal(z.baseComplete,false);assert.equal(z.unionComplete,true);assert.equal(A.routeState(z),'alternate');
assert.equal(A.routeState(A.layerAudit({...a,sslHouses:null},[3,5,11])),'partial');
assert.equal(A.layerAudit({...a,sslHouses:null},[3,5,11]).unionComplete,null);
assert.equal(A.routeState(A.layerAudit(null,[3,5,11])),'incomplete');
assert.equal(A.routeState(A.layerAudit(a,[3,5])),'complete');
const c={house:10,csl:'Venus',star:'Venus',sl:'Mercury',ssl:'Mars',combined:a.combined,starHouses:a.nlHouses,subHouses:a.slHouses,sslHouses:a.sslHouses};
const r={id:'architect',label:'Architect',domain:'profession',source:'source.md',section:'2.7',cusps:[10],houses:[3,5,11],status:'unmatched',tone:'neutral',static:true,cis:[c],checks:[{label:'Mars',pass:true},{label:'Saturn',pass:true}]};
let x=A.sourceRow(r);assert.equal(x.status,'unmatched');assert.equal(x.alternative,true);assert.equal(x.state,'alternate');assert.equal(x.windowCount,null);
assert.equal(A.sourceRow({...r,checks:[{pass:false}]}).alternative,false);
assert.equal(A.sourceRow({...r,checks:[{pass:null}]}).alternative,false);
assert.equal(A.sourceRow({...r,cis:[c,{...c,combined:[3],starHouses:[3],subHouses:[3],sslHouses:[3]}],cusps:[10,7]}).alternative,false);
assert.equal(A.sourceRow({...r,cis:[c,{...c,combined:[3],starHouses:[3],subHouses:[3],sslHouses:[3]}],cusps:[10,7],cuspMode:'any'}).alternative,true);
x=A.sourceRow({...r,id:'legal_release',status:'matched',windows:[{start:1,end:2}]});assert.equal(x.state,'reference');assert.equal(x.layers,undefined);assert.equal(x.windows,undefined);
x=A.sourceRow({...r,id:'children',status:'matched',static:false,windows:[{start:1,end:2}],windowCount:1});assert.equal(x.family,true);assert.equal(x.windows.length,0);assert.equal(x.windowCount,null);
const t=1000,good={start:t,end:t+1000,kp:{strict:true,broad:true},rivalNames:['another'],context:{},clock:{}},broad={start:t-1000,end:t,kp:{strict:false,broad:true}};
const ti=A.routeTiming([broad,good],true,false,t);assert.equal(ti.best.start,t);assert.equal(ti.strict,1);assert.equal(ti.broad,1);assert.equal(ti.current.start,t);assert.equal(A.routeTiming([good],true,true,t).best,null);
if(process.argv[2]){
 const reports=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));for(const p of reports){const q=p.a80;assert.deepEqual(p.errors,{});assert.equal(q.routes.length,38);assert.equal(q.source.length,86);assert.equal(q.records.length,15);assert.equal(new Set(q.routes.map(x=>x.id)).size,38);assert.equal(q.source.filter(x=>x.strict).length,p.source75.counts.matched);
 assert.ok(q.routes.every(x=>x.timing.best===null||x.timing.best.end>x.timing.best.start&&x.timing.best.start>=q.reference&&x.timing.best.end<=q.rangeEnd));assert.ok(q.routes.every(x=>!/(jail|bail|custody|prison|court)/i.test(x.id)));
 assert.equal(q.routes.find(x=>x.id==='children').timing.best,null);assert.ok(q.source.filter(x=>x.id.startsWith('legal_')).every(x=>x.reference&&!x.layers&&!x.windows));assert.equal(q.source.filter(x=>x.alternative).length,q.counts.sourceAlt);
 assert.ok(A.print(q).includes('Actual records only'));assert.ok(!A.print(q).includes('[object Object]'));assert.ok(A.render(q).includes('Event promise &amp; result')||A.render(q).includes('Event promise & result'));
 assert.ok(A.select(q,{mode:'profession',search:'architect'}).some(x=>x.id==='architect'));assert.equal(A.select(q,{mode:'records'}).length,0);
 }const n=reports[0].a80.source.find(x=>x.id==='architect');assert.equal(n.status,'unmatched');assert.equal(n.alternative,true);assert.deepEqual(n.layers[0].missing,[11]);assert.deepEqual(n.layers[0].recoveredSSL,[11]);
 // DOM-shaped event bindings for filtering, paging and mode navigation.
 const report=reports[0].a80,nodes={},actions={},handlers={};
 for(const k of ['mode','group','state','search','extra','status','rows','pager','page'])nodes[k]={value:k==='mode'?'routes':'',innerHTML:'',textContent:''};
 for(const k of ['prev','next'])actions[k]={disabled:false};
 const box={querySelector(s){const m=s.match(/data-a80-(k|act)="([^"]+)"/);return (m[1]==='k'?nodes:actions)[m[2]]},addEventListener(ev,fn){handlers[ev]=fn}};
 const bound=A.bind({querySelector:()=>box},report);assert.equal(bound.rows.length,38);assert.equal(nodes.page.textContent,'1–10 of 38');
 handlers.click({target:{closest:()=>({dataset:{a80Act:'next'}})}});assert.equal(nodes.page.textContent,'11–20 of 38');
 nodes.mode.value='profession';handlers.change({target:nodes.mode});assert.equal(bound.rows.length,35);nodes.search.value='architect';handlers.input({target:nodes.search});assert.ok(bound.rows.some(x=>x.id==='architect'));assert.ok(nodes.rows.innerHTML.includes('Calculation, sources and cross-checks'));
 nodes.mode.value='records';handlers.change({target:nodes.mode});assert.equal(nodes.pager.hidden,true);assert.ok(nodes.extra.innerHTML.includes('Actual records only'));assert.equal(bound.rows.length,0);
}
console.log('Agent80 PASS: separate CSL/NL/SL/SSL, unchanged source formula, missing data, multi-cusp conditions, exact period boundaries, records-only legal, family-only context, actual Swiss profile and UI pagination/filter/mode');
