'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path');
require('../src/predictions/analysis/a56_vargas.js');
const V=require('../src/predictions/analysis/a65_varga_transits.js'),A=require('../src/predictions/analysis/a82_event_cascade.js'),X=require('../src/predictions/analysis/a83_synced_evidence.js');
const reports=JSON.parse(fs.readFileSync(process.argv[2]??path.join(__dirname,'../../agent83_report_fixture.json'),'utf8'));
for(const r of reports){
 const a=r.a82,d=a.evidence,pts=Object.values(d.prepared);assert.equal(a.routeCount,72);assert.equal(r.stats.sections,35);assert.equal(d.status,'calculated');assert.ok(pts.length>0&&pts.length<=96);assert.deepEqual(d.counts,{points:pts.length,transit:pts.length,bnn:pts.length,annual:pts.length,sbc:pts.length});
 const w=A.active(a.tree,a.reference),p=X.get(d,a.reference);assert.ok(p);assert.deepEqual(p.period,{md:w.md,ad:w.ad,pd:w.pd,sd:w.sd});
 const unprepared=pts[0].at+12345;assert.equal(X.get(d,unprepared),null);assert.equal(X.get(d,unprepared,true),null); // serialized data cannot silently calculate other times
 const s=A.summary(a,a.reference,a.start,a.end,'anchor'),original=JSON.stringify(s.rows.map(x=>x.z));
 let verified=0;
 for(const pt of pts){const current=A.active(a.tree,pt.at);assert.ok(current);assert.ok(pt.annual.start<=pt.at&&pt.at<pt.annual.end);assert.ok(pt.annual.active.start<=pt.at&&pt.at<pt.annual.active.end);
  for(const c of a.compiled){if(c.recordOnly){assert.deepEqual(X.evidence(d,pt,c,current),{recordOnly:true});assert.equal(X.render(d,c,current,pt.at,{},'anchor'),'');continue;}
   const e=X.evidence(d,pt,c,current),old=V.evaluate(d.profile.v,pt.transit,c.route,current.ad);assert.equal(e.at,pt.at);assert.ok(e.d1&&e.divs&&e.bnn&&e.av&&e.sbc);
   assert.deepEqual(e.divs.map(y=>y.d),old.vargas.map(y=>y.d));assert.deepEqual(e.divs.map(y=>y.active),old.vargas.map(y=>y.active));
   assert.deepEqual(e.d1.map(y=>!!y.lagna.length),['Jupiter','Saturn','Rahu','Ketu'].map(g=>old.d1[g+'_lagna']));
   assert.equal(e.jaimini.kar.d9,old.methods.Karakamsha_D9_AD);
   assert.equal(e.sbc.positive,e.sbc.rows.filter(y=>y.dasha==='active'&&y.nature==='supportive').length);
   assert.equal(e.sbc.negative,e.sbc.rows.filter(y=>y.dasha==='active'&&y.nature==='challenging').length);
   assert.ok(e.sbc.rows.every(y=>y.houses.some(h=>c.route.core.includes(h))));
   assert.ok(e.av.core.every(y=>y.sav===d.profile.av.sav[y.sign]));
   assert.ok(e.bnn.contacts.every(y=>e.bnn.anchors.includes(y.h)));
   verified++;
  }
 }
 assert.equal(JSON.stringify(A.summary(a,a.reference,a.start,a.end,'anchor').rows.map(x=>x.z)),original);
 const example=s.rows.find(x=>x.z.matched)??s.rows.find(x=>!x.c.recordOnly),html=X.render(d,example.c,w,a.reference,example.z,'anchor');for(const label of ['D1 slow planets','Topical divisional transits','BNN','Jaimini / Karakamsha','Varshaphala / Mudda','Ashtakavarga','SBC','Missing or partial evidence'])assert.ok(html.includes(label),label);
 const absent=X.render(d,example.c,w,unprepared,example.z,'anchor');assert.match(absent,/No exact ephemeris snapshot/);
 for(const row of s.rows.filter(x=>!x.c.recordOnly&&x.s?.matched>0)){const windows=A.scan(row.c,s.ws,'anchor',true).windows;for(const window of windows){assert.ok(X.get(d,(window.start+window.end)/2));assert.match(X.brief(d,row.c,window),/D1 .*Varga .*Mudda .*SBC /);}}
 console.log(r.name+' '+verified+' route-point pairs; existing gates unchanged; exact-point/annual/BNN/SBC/varga/SAV parity passed.');
}
// Live cache and standalone separation. Swiss provider replaced only within this test.
const a=reports[0].a82,old=global.AGENT65_VARGA_TRANSITS,st=a.evidence.profile,stored=Object.values(a.evidence.prepared)[0];
let calls=0;global.AGENT65_VARGA_TRANSITS={profile:()=>st.v,snapshot:(_p,_t,at)=>({...stored.transit,at})};
const live=X.build({a82:a,natal:{},provider:()=>{calls++;return {};},annualAt:()=>({error:'test unavailable'})});
assert.ok(live.counts.points>0);const initial=calls,t=a.reference+12345;assert.equal(X.get(live,t),null);assert.equal(calls,initial);const v=X.get(live,t,true);assert.equal(calls,initial+1);assert.equal(v.at,t);assert.equal(X.get(live,t,true),v);assert.equal(calls,initial+1);
global.AGENT65_VARGA_TRANSITS=old;
console.log('Agent83 point cache, missing-data abstention, no hidden ephemeris in standalone PASS.');
