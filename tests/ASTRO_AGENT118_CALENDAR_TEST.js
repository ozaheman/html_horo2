'use strict';
const assert=require('assert/strict'),fs=require('fs'),A=require('../src/predictions/analysis/a118_calendar_timing');
const D=A.DAY,ref=A.wall('2026-12-30',5.5),p=(score,gate=true,coverage=100)=>({index:{score,coverage,low:score*coverage/100,high:score*coverage/100+100-coverage},production:gate});
(async()=>{
 assert.equal(A.wall('2010-02-30',5.5),null);assert.equal(A.date(A.wall('2010-10-01',5.5),5.5),'2010-10-01');
 const b=A.buckets([{a:A.wall('2010-10-01',5.5),b:A.wall('2011-01-01',5.5),phase:'Past'}],'month',5.5);assert.equal(b.length,3);assert.deepEqual(b.map(x=>(x.b-x.a)/D),[31,30,31]);
 assert.equal(A.point(0,[p(80),p(20,false)]).score,50);assert.equal(A.point(0,[p(80),p(20,false)]).gate,false);
 const missing=A.point(0,[p(80),null]);assert.equal(missing.score,null);assert.equal(missing.low,40);assert.equal(missing.high,90);assert.equal(missing.coverage,50);assert.equal(missing.gate,null);
 const a=A.wall('2026-12-28',5.5),end=A.wall('2027-01-03',5.5);
 const z=await A.run({a,b:end,ref,offset:5.5,beam:2,depth:'SD',profiles:[{name:'A'}],score:(q,t)=>p(25)});
 assert.equal(z.counts.asked,6);assert.equal(z.counts.known,6);assert.equal(z.peaks.Past.n,2);assert.equal(z.peaks.Future.n,4);assert.equal(z.peaks.Future.topShare,100);
 assert.equal(z.stages.find(x=>x.unit==='year').rows.length,3);
 const canceled=await A.run({a,b:end,ref,offset:5.5,beam:2,profiles:[{name:'A'}],score:()=>p(100)},{current:()=>false});assert.equal(canceled,null);
 const unknown=await A.run({a,b:end,ref,offset:5.5,beam:1,profiles:[{name:'A'}],score:()=>null});assert.equal(unknown.stages.length,1);assert.equal(unknown.stages[0].selected.length,0);
 const s=JSON.parse(fs.readFileSync(require('path').join(__dirname,'../docs/agent118/study.json')));
 assert.equal(s.quarter.counts.asked,92);assert.equal(s.quarter.peaks.Past.n,7);assert.equal(s.quarter.peaks.Past.ranges[0].from,'2010-11-12');assert.equal(s.quarter.peaks.Past.ranges[0].through,'2010-11-18');assert.equal(s.broad.stages[0].rows[0].rank,1);assert.equal(A.date(s.broad.stages[0].rows[0].a,5.5),'2010-01-01');assert.equal(s.broad.daily.some(x=>A.date(x.t,5.5)==='2010-11-18'),false);
 assert.equal(s.actual.gate,false);assert.equal(s.actual.profiles[1].production,true);assert.equal(s.future.counts.asked,365);
 for(const z of [s.broad,s.quarter,s.future]){assert.equal(z.counts.asked,new Set(z.points.map(x=>x.t)).size);assert.equal(z.counts.errors,0);for(const g of z.stages)for(const x of g.rows){assert.ok(x.a<x.b);assert.ok(x.observed<=x.asked);assert.ok(x.gateMet+x.gateMiss+x.gateUnknown===x.asked);assert.ok(x.coverage>=0&&x.coverage<=100);assert.ok(x.low<=x.high+1e-6);}}
 require('../src/predictions/ui/a118_calendar_timing_ui');const U=global.AGENT118_CALENDAR_UI;assert.match(U.results(s.quarter,{buttons:false}),/2010-11-12 – 2010-11-18/);assert.match(U.results(s.quarter),/data-a118-refine/);assert.match(U.csv(s.quarter),/NOT probability/);
 console.log('Agent118 calendar boundaries, dual-profile aggregation, ties, missing, cancellation, pruning, retrospective miss, future scan and rendering PASS');
})().catch(e=>{console.error(e);process.exitCode=1});
