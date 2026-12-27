'use strict';
const assert=require('assert/strict'),fs=require('fs'),A=require('../src/predictions/analysis/a79_chronological.js');
const t=Date.UTC(2026,11,27),mk=(id,start,end,broad,strict=false)=>({id,theme:id,group:'Career',owner:'N',start,end,kp:{broad,strict},signal:strict?'strict':broad?'broad':'none',routeDefinition:{core:[2,10,11],cusp:10,signature:[10],divisional:[1,9,10]},legacy:{support:0,competing:0},md:'Sun',ad:'Moon',pd:'Mars',clock:{known:7,of:7,broad:7,strict:0}});
assert.equal(A.evidence({...mk('a',0,1,true),rivalEvents:[{broad:true,theme:'other'}]}).ambiguous,true);
assert.equal(A.evidence({...mk('a',0,1,false),legacy:{support:90},routeDefinition:{legacyContextOnly:true}}).signal,'none');
assert.equal(A.evidence({...mk('a',0,1,false),legacy:{competing:90}}).signal,'competing');
assert.equal(A.evidence(mk('a',0,1,null)).signal,'unavailable');
const s={status:'calculated',name:'Native',rows:[mk('a',t,t+2000,true),mk('b',t,t+1000,true,true)]},p={status:'calculated',name:'Partner',rows:[mk('a',t+1000,t+3000,true),mk('b',t+1000,t+2000,true),mk('c',t,t+500,true)]};
const j=A.joint(s,p);assert.equal(j.length,1);assert.equal(j[0].start,t+1000);assert.equal(j[0].end,t+2000);assert.equal(j[0].id,'a');
assert.equal(A.select(s,{signal:'strict'}).length,1);assert.equal(A.select(s,{search:'b',signal:'all'}).length,1);assert.equal(A.select(s,{other:p,signal:'kp'}).length,1);assert.equal(A.select(s,{other:p,signal:'strict'}).length,0);
assert.ok(A.csv([{...s.rows[0],owner:'=SUM(1,2)'}]).includes('"\'=SUM(1,2)"'));
if(process.argv[2]){
 const reports=JSON.parse(fs.readFileSync(process.argv[2]));for(const {chronological:r,errors} of reports){assert.deepEqual(errors,{});assert.equal(r.routeCount,38);assert.equal(r.clockKnown,7);assert.equal(r.coverage,1);assert.equal(r.rows.length%38,0);assert.equal(new Set(r.rows.map(x=>[x.id,x.start,x.end].join('|'))).size,r.rows.length);assert.ok(r.rows.every(x=>x.end>x.start&&x.start>=r.start&&x.end<=r.end));assert.ok(r.rows.every(x=>x.signal!=='strict'||x.kp.strict===true));assert.ok(r.rows.filter(x=>x.context).every(x=>x.context.at>=x.start&&x.context.at<x.end));assert.ok(r.rows.every(x=>!/(jail|bail|custody|prison|court)/i.test(x.id)));assert.ok(A.render(r).includes('Export CSV'));assert.ok(A.print(r).includes('Calculation &amp; evidence'));assert.ok(!A.print(r).includes('[object Object]'));}
 const both=A.joint(...reports.map(r=>r.chronological));assert.ok(both.every(x=>x.a.id===x.b.id&&x.start>=x.a.start&&x.start>=x.b.start&&x.end<=x.a.end&&x.end<=x.b.end));console.log('Actual Swiss report overlap rows:',both.length,'unique themes:',[...new Set(both.map(x=>x.id))].join(', '));
}
console.log('Agent79 PASS: stable route identity, clipped date boundaries, same-route profile intersection, competing evidence, filters, CSV safety and Swiss fixture');
// Exercise the actual binding logic using a minimal DOM-shaped fixture.
const many=Array.from({length:25},(_,i)=>mk('activity-'+i,t+i*1000,t+i*1000+1000,true));
const model={...s,rows:many},nodes={},acts={},handlers={};
for(const k of ['group','signal','search','compare','status','rows','page'])nodes[k]={value:k==='signal'?'active':'',innerHTML:'',textContent:''};
for(const k of ['prev','next','csv'])acts[k]={disabled:false};
const box={querySelector(sel){const m=sel.match(/data-a79-(k|act)="([^"]+)"/);return (m[1]==='k'?nodes:acts)[m[2]];},addEventListener(ev,fn){handlers[ev]=fn;}};
const bound=A.bind({querySelector:()=>box},model,[p]);
assert.equal(bound.rows.length,25);assert.equal(nodes.page.textContent,'1–12 of 25');assert.equal(acts.prev.disabled,true);
handlers.click({target:{closest:()=>({dataset:{a79Act:'next'}})}});assert.equal(nodes.page.textContent,'13–24 of 25');
nodes.search.value='activity-24';handlers.input({target:nodes.search});assert.equal(bound.rows.length,1);assert.equal(nodes.page.textContent,'1–1 of 1');
nodes.search.value='';nodes.compare.value='0';handlers.change({target:nodes.compare});assert.equal(bound.rows.length,0);assert.equal(acts.csv.disabled,true);
console.log('Agent79 UI binding PASS: pagination, search, compare reset and empty state');
