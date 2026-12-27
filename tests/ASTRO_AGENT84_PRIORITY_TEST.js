'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path');
require('../src/predictions/analysis/a56_vargas.js');require('../src/predictions/analysis/a65_varga_transits.js');
const A=require('../src/predictions/analysis/a82_event_cascade.js'),X=require('../src/predictions/analysis/a83_synced_evidence.js'),P=require('../src/predictions/analysis/a84_priority.js');
require('../src/predictions/analysis/a84_retrospective.js');require('../src/predictions/analysis/a84_new_pilot.js');
const pilot=global.AGENT84_NEW_PILOT;assert.equal(pilot.results.length,5);assert.equal(pilot.summary.full.observedOverlaps,0);assert.equal(pilot.summary.anchor.observedOverlaps,0);assert.equal(pilot.summary.anchor.knownDays,305);assert.match(P.pilotHTML(),/305/);assert.ok(pilot.results.every(x=>!x.error));
const reports=JSON.parse(fs.readFileSync(process.argv[2]??path.join(__dirname,'../../agent84_report_fixture.json'),'utf8')),result=[];
assert.equal(reports.length,2);assert.deepEqual(P.overlaps([{start:0,end:4},{start:4,end:8}],[{start:4,end:10}]),[{start:4,end:8}]);
assert.deepEqual(P.overlaps([{start:0,end:4}],[{start:4,end:10}]),[]);assert.equal(P.joint(null,null).status,'unavailable');
for(const r of reports){
 const d=r.a82;assert.equal(r.stats.sections,35);assert.equal(r.stats.divisions,23);assert.equal(d.routeCount,72);
 const a=A.summary(d,d.reference,d.start,d.end,'anchor'),f=A.summary(d,d.reference,d.start,d.end,'full'),s=P.build(d,a,'anchor'),strict=P.build(d,f,'full');
 const expected=a.rows.filter(x=>!x.c.recordOnly&&x.s?.matched>0);assert.equal(s.rows.length,expected.length);assert.equal(s.totals.no+s.rows.length,48);assert.equal(s.records.length,24);assert.equal(s.totals.full,strict.rows.length);assert.deepEqual(new Set(strict.rows.map(x=>x.c.route.id)),new Set(s.rows.filter(x=>x.tier===0).map(x=>x.c.route.id)));
 for(const row of s.rows){
  const c=row.c,z=a.rows.find(x=>x.c.route.id===c.route.id);assert.equal(row.selected.length,z.s.matched);assert.equal(row.strict.length,f.rows.find(x=>x.c.route.id===c.route.id).s.matched);
  assert.ok(A.evaluate(c,row.first,'anchor').matched);assert.equal(A.evaluate(c,row.first,'full').matched,row.tier===0);assert.equal(row.first,row.strict[0]??row.selected[0]);assert.equal(row.first.start>=d.start&&row.first.end<=d.end,true);
  for(const rival of row.rivals){const other=s.rows.find(x=>x.c.route.label===rival);assert.ok(other);assert.ok(c.route.rivals?.includes(other.c.route.id)||other.c.route.rivals?.includes(c.route.id));assert.ok(other.selected.some(w=>Math.max(w.start,row.first.start)<Math.min(w.end,row.first.end)));}
 }
 assert.ok(s.rows.every((r,i)=>!i||r.tier>=s.rows[i-1].tier));assert.equal(P.clusters(s.rows).flat().length,s.rows.length);
 const markup=P.shortlist(s);assert.match(markup,/Prioritized event windows/);assert.match(markup,/not event|unvalidated/);assert.ok(markup.includes('data-a84-at'));assert.ok(!markup.includes('custody_release'));assert.match(A.render(d),/data-a84/);assert.match(A.print(d),/Prioritized event windows/);
 const packet=P.freeze(d,s,d.start-3600000);assert.equal(packet.routes.length,48);assert.equal(packet.observations.length,0);assert.ok(!packet.routes.some(r=>r.id==='custody_release'));assert.throws(()=>P.score(packet),/No completed observations/);
 const match=s.rows[0],route=match.c.route.id,w=match.first,t1=w.start,t2=w.end;
 // Freeze records are exact UTC envelopes; choose a millisecond that is inside one matched interval.
 const start=Math.ceil(t1)+1,end=Math.floor(t2)-1;assert.ok(end>start);
 const ob={route,start:new Date(start).toISOString(),end:new Date(end).toISOString(),outcome:'observed',source:'Synthetic test only'};packet.observations=[ob];const scored=P.score(packet,d.end+1);
 assert.equal(scored.all.anchor.tp,1);assert.equal(scored.all.full.tp,match.tier===0?1:0);assert.equal(scored.prospectiveCount,1);assert.match(P.scoreHTML(scored),/not independently verified/);
 packet.observations=[ob,{...ob,outcome:'documented_absent'}];assert.throws(()=>P.score(packet,d.end+1),/Overlapping or duplicate/);
 packet.observations=[{...ob,outcome:'documented_absent'}];assert.equal(P.score(packet,d.end+1).all.anchor.fp,1);assert.throws(()=>P.score(packet,d.start-1),/Invalid observation/);packet.observations=[{...ob,source:''}];assert.throws(()=>P.score(packet,d.end+1),/Invalid observation/);
 packet.observations=[{...ob,route:'custody_release'}];assert.throws(()=>P.score(packet,d.end+1),/Invalid observation/);
 const lifetime=A.summary(d,d.reference,d.min,d.max,'anchor');const life=P.build(d,lifetime,'anchor');assert.equal(life.status,'calculated');assert.throws(()=>P.freeze(d,life),/366 days/);assert.equal(P.build(d,{...a,complete:false}).status,'unavailable');
 console.log(r.name,JSON.stringify(s.totals),'clusters',P.clusters(s.rows).length,'lifetime',life.rows.length);
 result.push(s);
}
const j=P.joint(result[0],result[1]);assert.equal(j.status,'calculated');assert.equal(j.rows.length,4);assert.equal(j.full,0);
for(const r of j.rows){assert.equal(r.c.route.id,r.other.route.id);assert.ok(r.first.end>r.first.start);assert.equal(r.first.start,Math.max(r.first.left.start,r.first.right.start));assert.equal(r.first.end,Math.min(r.first.left.end,r.first.right.end));assert.equal(r.first.full,A.evaluate(r.c,r.first.left,'full').matched&&A.evaluate(r.other,r.first.right,'full').matched);}
assert.match(P.jointHTML(j,'Partner'),/Common windows/);assert.equal(P.joint(result[0],{...result[1],mode:'full'}).status,'unavailable');
// Validation unknowns abstain rather than become negative, including partial exposure.
const d=reports[0].a82,s=result[0],packet=P.freeze(d,s,d.start-1000),rr=packet.routes[0],at=d.start+1000,stop=d.start+2000;
rr.modes.full={matched:[],unknown:[[at,stop]]};rr.modes.anchor={matched:[],unknown:[[at,stop]]};
packet.observations=[{route:rr.id,start:new Date(at).toISOString(),end:new Date(stop).toISOString(),outcome:'observed',source:'Synthetic unknown test'}];assert.equal(P.score(packet,d.end).all.full.abst,1);assert.equal(P.score(packet,d.end).all.full.tp,0);
// Mock DOM: profile loading, status, selected route filtering, frozen packet button state, and print.
const handlers={},make=k=>({value:'',innerHTML:'',textContent:'',hidden:false,disabled:false,addEventListener:(t,f)=>handlers[k+':'+t]=f});
const nodes=Object.fromEntries(['list','other','status','joint','audit','score','import','more','freeze'].map(k=>[k,make(k)]));
const el={querySelector(sel){const act=sel.match(/data-a84-act="([^"]+)"/),k=act?.[1]??sel.match(/data-a84-(\w+)/)?.[1];return nodes[k];}};
const bound=P.bind({querySelector:()=>el},d,{others:[{key:'partner',name:'Partner',data:reports[1].a82}]});
const a=A.summary(d,d.reference,d.start,d.end,'anchor');bound.update(a,'anchor',a.rows);assert.match(nodes.list.innerHTML,/Prioritized event windows/);
nodes.other.value='partner';
(async()=>{await handlers['other:change']();assert.match(nodes.joint.innerHTML,/Common windows with Partner/);assert.equal(bound.joint.rows.length,4);bound.update(a,'anchor',a.rows.filter(x=>x.c.route.id==='family_ceremony'));assert.match(nodes.list.innerHTML,/Family ceremony/i);assert.ok(!nodes.list.innerHTML.includes('payment_receipt'));assert.match(bound.print(),/Common windows/);assert.equal(nodes.freeze.disabled,false);console.log('Agent84 priority tiers, exact same-route joint, no sensitive forecasts, archive, frozen validation, coverage, filters and mock UI: PASS.');})().catch(e=>{console.error(e);process.exitCode=1;});
