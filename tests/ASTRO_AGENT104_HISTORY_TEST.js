'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),P=path.join(__dirname,'../src/predictions/analysis/');
for(const f of ['a56_vargas','a65_varga_transits','a82_event_cascade','a83_synced_evidence','a89_significators','a92_kp_sbc','a99_ashtakavarga','a100_av_phaladesh','a102_event_rank','a95_audit_data','a95_refinement','a103_catalog','a106_progressive','a107_request','a103_event_finder','a104_noon_archive','a104_history','a101_feature_guide','a68_report'])require(P+f);
const C=global.AGENT82_EVENT_CASCADE,H=global.AGENT104_HISTORY,M=global.AGENT103_FINDER,A=global.AGENT99_AV,rs=JSON.parse(fs.readFileSync(process.argv[2]??require('path').join(__dirname,'fixtures','report.json'),'utf8'));
(async()=>{
 assert.equal(global.AGENT104_NOON_ARCHIVE.count,17979);assert.equal(global.AGENT68_REPORT.TOPICS.length,56);assert.equal(global.AGENT101_HELP.catalog.length,108);
 for(const r of rs){
  const a=H.archive(r);assert.ok(a);assert.ok(!H.archive({...r,a99:{...r.a99,ayan:'raman'}}));assert.ok(!H.archive({...r,a99:{...r.a99,nodeMode:'true'}}));assert.equal(H.archivePoint(r,a.start-86400000),null);assert.equal(H.archivePoint(r,a.start+1),null);
  for(const day of ['1998-01-01','2005-06-15','2015-12-31','2025-09-10']){
   for(const id of ['marriage','property_purchase','new_vehicle','office_buy','office_rent','employment','foreign_business']){
    const e=M.intents(r).find(x=>x.id===id),z=H.inspect(r,e,{day,level:'SD'});assert.equal(z.i.assumed,true);assert.equal(z.av.at,z.i.t);assert.equal(z.av.archive,true);assert.ok(z.w);assert.deepEqual(z.calendar.map(x=>x.start),C.partitions(r.a82.tree,z.i.a,z.i.b).map(x=>x.start));
    for(const l of z.lanes){assert.equal(l.kpFull,C.evaluate(l.c,z.w,'full').gates[4]);assert.equal(l.kpAnchor,C.evaluate(l.c,z.w,'anchor').gates[4]);assert.ok(l.fullDay.matched<=l.fullDay.covered);assert.ok(l.anchorDay.matched<=l.anchorDay.covered);}
    for(const g of z.bn.row.grahas){let rec=A.row(r.a99,g.g,z.av).transit;assert.equal(g.points,rec.points);assert.equal(g.sav,rec.sav);assert.equal(g.bindu,rec.kakshaBindu);}
    assert.equal(z.lanes[0].p.sbc,null);
   }
  }
  const e=M.resolve(r,'my marriage')[0],knownTime=H.inspect(r,e,{day:'2010-06-01',time:'09:18:00',level:'AD'});assert.ok(knownTime.w);assert.equal(knownTime.av,null);assert.equal(knownTime.methods.bnn,null);assert.equal(knownTime.i.assumed,false);
  const record=H.inspect(r,M.resolve(r,'winning lottery')[0],{day:'2005-03-10'});assert.equal(record.recordOnly,true);assert.equal(record.methods,null);assert.equal(record.lanes.length,0);
  assert.throws(()=>H.inspect(r,e,{day:'2027-01-01'}));assert.throws(()=>H.inspect(r,e,{day:'2025-02-30'}));
  const all=H.allAt(r,{day:'2010-06-01'});assert.equal(all.rows.length,61);assert.ok(!all.rows.find(x=>x.id==='hospitalization'));assert.ok(!all.rows.find(x=>x.id==='lottery_win'));
  const z=await H.scan(r,e,{start:'2000-01-01',end:'2020-01-01',step:30,level:'SD'});assert.ok(z.rows.length>200);assert.equal(z.known,z.rows.length);assert.ok(z.rows.every((x,i)=>i===0||x.t-z.rows[i-1].t===30*86400000));
  for(const x of z.rows){assert.equal(x.methods.kpFull,C.evaluate(e.c,x.w,'full').gates[4]);assert.equal(x.methods.kpAnchor,C.evaluate(e.c,x.w,'anchor').gates[4]);}
  await assert.rejects(H.scan(r,M.resolve(r,'getting bail')[0],{start:'2000-01-01',end:'2020-01-01',step:30}));
  console.log(r.name,'exact historical date/AV/KP comparison, 56 routes, 20-year sampled search PASS',z.rows.length);
 }
 const stats=H.summarize([{outcome:'event',methods:{bnn:true}},{outcome:'control',methods:{bnn:true}},{outcome:'event',methods:{bnn:null}},{outcome:'control',methods:{bnn:false}}]);assert.deepEqual(stats.bnn.event,{matched:1,known:1,unknown:1});assert.deepEqual(stats.bnn.control,{matched:1,known:2,unknown:0});
 console.log('PASS archive configuration guard, historical scan, record-only restrictions and explicit control counts');
})().catch(e=>{console.error(e);process.exit(1)});
