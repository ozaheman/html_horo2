'use strict';
const assert=require('assert/strict'),fs=require('fs');
global.window=global;
for(const f of ['a56_vargas','a99_ashtakavarga','a60_event_specific','a62_family_travel_property','a63_event_stages','a61_life_event_timeline','a82_event_cascade','a103_catalog','a155_career_varga','a156_career_validation','a157_business_phaladesh','a158_business_lifecycle','a159_benchmark_data','a159_history_income'])require('../src/predictions/analysis/'+f+'.js');
const U=AGENT159_HISTORY,reg=U.register(),profiles=require('../docs/agent158/proof_profiles.json'),b=require('../docs/agent159/benchmark.json'),archive=require('../docs/agent159/proof_transits.json'),annual=require('../docs/agent159/proof_annual.json');
assert.equal(reg.length,114);assert.equal(reg.filter(r=>!r.recordOnly).length,87);assert.equal(new Set(reg.map(x=>x.id)).size,114);assert.equal(AGENT103_CATALOG.kp.length+AGENT103_CATALOG.bnn.length,1002);
const r=reg.find(r=>r.id==='income:house_buy'),fixture={kp:{cusps:[{house:4,sub:'Venus'}],planets:{Venus:{combined:[4],subHouses:[4]},Mars:{subHouses:[11]},Jupiter:{subHouses:[12,3]},Moon:{subHouses:[2]},Sun:{subHouses:[6]}}}};
let z=U.verdict(fixture,r,['Venus','Mars','Jupiter','Moon'],'subHouses','anchor');assert.deepEqual(z.md,[4]);assert.equal(z.complete,true);assert.deepEqual(z.core,[4,11,12]);assert.deepEqual(z.op,[3]);assert.equal(z.net,2);
assert.equal(U.verdict(fixture,r,['Sun','Mars','Jupiter'],'subHouses','anchor').complete,false);
assert.equal(U.verdict(fixture,r,['Venus','Mars'],'subHouses','anchor').complete,false);
assert.equal(U.verdict(fixture,r,['Venus','Mars','Jupiter'],'subHouses','full').complete,false);
assert.equal(U.verdict(fixture,r,['Venus','Mars','Unknown'],'subHouses','anchor').complete,null);
assert.equal(U.verdict(fixture,reg.find(r=>r.id==='life:children'),['Venus'],'subHouses','anchor').state,'record');
assert.equal(U.verdict(fixture,r,[],'subHouses','anchor').complete,null);
const start=Date.parse('2010-01-01T00:00:00+05:30'),end=Date.parse('2011-01-01T00:00:00+05:30'),o={start,end,offset:5.5,field:'subHouses',mode:'any',level:'SD',grain:'month'};
for(let i=0;i<2;i++){const p=profiles[i];for(const level of U.LEVELS){const s=U.search(p,{...o,level});assert.equal(s.all.length,87);assert.equal(s.rows.reduce((a,x)=>a+x.end-x.start,0),end-start);assert(s.all.every(x=>x.ex.known<=x.ex.total+1));}
const provider=t=>archive[t],annualProvider=t=>{let a=annual[i].find(x=>x.start<=t&&x.end>t),m=a?.mudda.find(x=>x.start<=t&&x.end>t);return m?{year:a.year,lord:m.lord,house:m.house}:null;};
const graph=U.graph(p,o,provider,annualProvider);assert.equal(graph.bs.length,12);assert.equal(graph.series.length,9);assert.equal(graph.samples.filter(x=>x.raw).length,12);assert.equal(graph.samples.filter(x=>x.annual).length,12);assert(U.chartHTML(graph).includes('not event probability'));
let ar=U.search(p,{...o,start:p.tree[0].start,end:p.tree.at(-1).end,level:'SD'});assert(ar.rows.length>5000);assert(ar.all.every(x=>x.ex.fraction===null||x.ex.fraction>=0&&x.ex.fraction<=1));
let date=Date.parse('2010-11-18T12:00:00+05:30'),lords=AGENT156_CAREER.active(p.tree,date).map(x=>x.lord),m=reg.find(x=>x.id==='life:marriage');assert(U.detail(p,m,lords,o,date,provider,annualProvider).includes('Varshaphala / Mudda'));assert(U.related(m).bnn.length>0);
}
assert.equal(b.results.length,12);assert.equal(b.compensation.length,4);assert.equal(b.averages.growth.n,10);assert.equal(b.averages.decline.n,2);assert.equal(Object.keys(archive).length,869);assert(U.benchmarkHTML(b).includes('Separate personal compensation records'));
console.log('Agent159: 114 routes, 1002 reference entries, MD one-hit, cumulative layers, half-open partition, both charts, monthly yearly samples, retrospective and no-data paths verified.');
