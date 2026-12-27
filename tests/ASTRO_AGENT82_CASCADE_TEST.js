'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),C=require('../src/predictions/analysis/a82_event_cascade.js');
const P=['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'];
const e={id:'sample',label:'Sample route',group:'Career',cusp:10,core:[2,6,10],signature:[6],aux:[11],resultant:'Example theme',observed:'Documented stage'};
const p=(nl=[2,6],sl=[10,6],ssl=[6],combined=[2,6,10])=>({star:'Sun',sub:'Moon',ssl:'Mars',starHouses:nl,subHouses:sl,sslHouses:ssl,combined});
const chart={cusps:[{house:10,sub:'Sun',star:'Moon',ssl:'Mars'}],planets:Object.fromEntries(P.map(g=>[g,p()]))};
const c=C.compile(chart,e),w={md:'Ketu',ad:'Venus',pd:'Sun',sd:'Moon'};
assert.equal(C.evaluate(c,w,'full').matched,true);assert.deepEqual(C.evaluate(c,w,'full').gates,[true,true,true,true,true]);
const broken=structuredClone(chart);broken.planets.Ketu=p([1],[3],[6]);const b=C.compile(broken,e),z=C.evaluate(b,w,'full');
assert.equal(z.first,'MD');assert.deepEqual(z.raw,[true,false,true,true,true]);assert.deepEqual(z.gates,[true,false,false,false,false]);
const ad=structuredClone(chart);ad.planets.Venus=p([2],[10],[6]);assert.equal(C.evaluate(C.compile(ad,e),w,'full').first,'AD');assert.equal(C.evaluate(C.compile(ad,e),w,'anchor').matched,true);
const sd=structuredClone(chart);sd.planets.Moon=p([6],[6],[1]);assert.equal(C.evaluate(C.compile(sd,e),w,'full').first,'SD');
const partial=structuredClone(chart);partial.planets.Sun.combined=[10];assert.equal(C.evaluate(C.compile(partial,e),w,'full').first,'natal');assert.equal(C.evaluate(C.compile(partial,e),w,'anchor').matched,true);
const missing=structuredClone(chart);missing.planets.Moon.sslHouses=null;assert.equal(C.evaluate(C.compile(missing,e),w,'full').state,'unknown');assert.equal(C.evaluate(C.compile(missing,e),w,'full').first,'SD');
assert.equal(C.evaluate(C.compile(chart,{...e,recordOnly:true}),w,'full').state,'record');
const H=3600000,lo=Date.UTC(2026,0,1),end=lo+120*H;
const tree=[{lord:'Moon',start:lo+3*H,end:lo+50*H,ads:[{lord:'Mars',start:lo+3*H,end:lo+50*H,pds:[{lord:'Ketu',start:lo+3*H,end:lo+50*H,fullStart:lo,fullEnd:end}]}]}];
const ws=C.partitions(tree,lo+3*H,lo+50*H);
assert.equal(ws[0].sd,'Ketu');assert.equal(ws[0].sdStart,lo);assert.equal(ws[0].end,lo+7*H);assert.equal(ws[1].sd,'Venus');assert.equal(C.active(tree,lo+7*H).sd,'Venus');assert.ok(C.coverage(ws,lo+3*H,lo+50*H));assert.equal(C.active(tree,lo+50*H),null);assert.equal(C.coverage(ws.slice(1),lo+3*H,lo+50*H),false);
const all=C.scan(c,ws,'full',true);assert.equal(all.matched,ws.length);assert.equal(all.exposure,1);assert.equal(all.counts[0],1);assert.equal(all.counts[3],ws.length);assert.equal(C.scan(b,ws,'full').matched,0); // Ketu is PD in this tree and misses core
const audit=JSON.parse(fs.readFileSync(path.join(__dirname,'../docs/validation/ASTRO_AGENT82_CASCADE_AUDIT.json'),'utf8'));
assert.equal(audit.rows.length,130);assert.equal(audit.methods.full.tp,0);assert.equal(audit.methods.anchor.tp,10);assert.equal(audit.methods.anchor.fp,1);assert.ok(audit.rows.every(r=>r.positive||r.route==='academy_award'));
assert.ok(audit.rows.every(r=>r.methods.full!==true||r.methods.anchor===true));
global.AGENT82_CASCADE_AUDIT=audit;
if(process.argv[2]){
 const reports=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
 for(const r of reports){const d=r.a82;assert.equal(d.status,'calculated');assert.equal(d.routeCount,72);assert.equal(d.counts.timed,48);assert.equal(d.counts.records,24);assert.equal(new Set(d.compiled.map(x=>x.route.id)).size,72);assert.ok(d.compiled.filter(x=>x.recordOnly).some(x=>x.route.id==='custody_release'));assert.equal(d.compiled.find(x=>x.route.id==='children').recordOnly,true);assert.ok(d.compiled.some(x=>x.route.id==='business_enquiry'));
 const a=C.summary(d,d.reference,d.start,d.end,'anchor'),f=C.summary(d,d.reference,d.start,d.end,'full');assert.ok(a.complete&&f.complete);assert.ok(a.rows.every((x,i)=>!f.rows[i].z.matched||x.z.matched));assert.ok(a.rows.every((x,i)=>(f.rows[i].s?.matched??0)<=(x.s?.matched??0)));assert.ok(a.rows.filter(x=>x.c.recordOnly).every(x=>!x.z.matched&&x.s.windows.length===0));
 const lifetime=C.summary(d,d.reference,d.min,d.max,'anchor');assert.ok(lifetime.complete);assert.ok(lifetime.ws.length>6000);assert.ok(lifetime.ws.every((x,i)=>i===0||Math.abs(lifetime.ws[i-1].end-x.start)<.1));
 const html=C.render(d);assert.match(html,/Full natal core/);assert.match(html,/Scan full birth tree/);assert.match(html,/Inspect individual activity/);assert.match(C.print(d),/Cusp anchor/);assert.match(C.csv(d,[],'anchor'),/End UTC exclusive/);
 // UI control smoke with simulated DOM.
 const input=t=>new Date(t+14400000).toISOString().slice(0,16);
 const nodes=Object.fromEntries(['mode','at','start','end','group','filter','search','status','rows','page','route','detail','windows','wpage','audit'].map(k=>[k,{value:k==='at'?input(d.reference):k==='start'?input(d.start):k==='end'?input(d.end):k==='filter'?'all':k==='route'?d.compiled.find(x=>!x.recordOnly).route.id:'',innerHTML:'',textContent:''}]));
 const actions=Object.fromEntries(['scan','lifetime','prev','next','csv','wprev','wnext'].map(k=>[k,{}])),handlers={};
 const box={querySelector(s){const m=s.match(/data-a82-(k|act)="([^"]+)"/);return m?(m[1]==='k'?nodes[m[2]]:actions[m[2]]):null;},addEventListener(k,v){handlers[k]=v;}};
 const bound=C.bind({querySelector:()=>box},d);assert.equal(nodes.mode.value,'anchor');assert.ok(bound.cache.complete);assert.match(nodes.page.textContent,/of 72/);
 nodes.filter.value='record';handlers.change({target:nodes.filter});assert.match(nodes.page.textContent,/of 24/);
 nodes.filter.value='all';nodes.search.value='business enquiry';handlers.input({target:nodes.search});assert.match(nodes.rows.innerHTML,/Business enquiry/);
 nodes.search.value='';nodes.mode.value='full';handlers.change({target:nodes.mode});assert.ok(bound.cache.complete);
 handlers.click({target:{closest:()=>({dataset:{a82Act:'lifetime'}})}});assert.ok(bound.cache.complete);assert.ok(bound.cache.ws.length>6000);
 nodes.route.value='custody_release';handlers.change({target:nodes.route});assert.equal(bound.windows.length,0);assert.equal(actions.csv.disabled,true);assert.match(nodes.detail.innerHTML,/no person-specific outcome/);
 }
}
console.log('Agent82 cascade: natal/MD/AD/PD/SD independent + cumulative, clipped exact SD, records-only, 72 routes, both Swiss profiles, lifetime coverage, retrospective checks and mock UI PASS.');
