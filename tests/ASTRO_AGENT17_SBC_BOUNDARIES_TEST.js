'use strict';
const assert=require('assert/strict');
require('../src/core/sarvatobhadra_engine.js');
require('../src/core/sarvatobhadra_refinement.js');
require('../src/core/sarvatobhadra_boundaries.js');
const E=global.SARVATOBHADRA_ENGINE,R=global.SBC_REFINEMENT,B=global.SBC_BOUNDARIES;
const H=3600000,M=60000,DAY=24*H,planetNames=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const base=()=>Object.fromEntries(planetNames.map((p,i)=>[p,{sid:30+i*11.11,speed:0.01}]));
const norm=x=>((x%360)+360)%360;
const row=(owner='native',dasha='active')=>({owner,id:'Mars|brief',planet:'Mars',mechanism:'test',target:'brief',dasha,nature:'supportive'});
(async()=>{
 // Two ordinary quarter crossings 2 minutes apart, with endpoints in the same
 // evidence state. Neither half-hour nor 1h sampling observes the compound.
 const snapshot=t=>{
  const x=base();x.Mars={sid:100+(t-7*M)/DAY*.5,speed:.5};x.Venus={sid:200+(t-9*M)/DAY*.7,speed:.7};return x;
 };
 const evalAt=t=>t>=7*M&&t<9*M?[row()]:[];
 const coarse=await R.scanRefined({start:0,end:H,stepMs:H,evaluate:evalAt});
 assert.equal(coarse.intervals.length,0);
 const timing=await B.scanBoundaryAssisted({start:0,end:H,stepMs:H,owners:[{id:'native',options:{motion:'front',abhijit:false}}],evaluateSnapshot:snapshot,evaluate:evalAt});
 assert.equal(timing.intervals.length,1);const w=timing.intervals[0];
 assert.ok(w.ingress.lo<7*M&&w.ingress.hi>=7*M);assert.ok(w.egress.lo<9*M&&w.egress.hi>=9*M);
 assert.ok(w.ingress.hi-w.ingress.lo<=1000&&w.egress.hi-w.egress.lo<=1000);
 assert.ok(timing.boundaryEvents.some(e=>e.key==='Mars:longitude'&&e.level===100));
 assert.ok(timing.boundaryEvents.some(e=>e.key==='Venus:longitude'&&e.level===200));
 // Forward/reverse zodiac wrap via the 0-degree boundary.
 for(const d of [-1,1]){
  const r=await B.findBoundaries({start:0,end:H,stepMs:H,owners:[{id:'native',options:{abhijit:false}}],evaluateSnapshot:t=>{
   const x=base();x.Moon={sid:norm(d*(t-15*M)/DAY*13),speed:d*13};return x;}});
  const e=r.events.find(e=>e.key==='Moon:longitude'&&e.level===0);assert.ok(e&&e.lo<=15*M&&e.hi>=15*M);assert.equal(e.direction,d===1?'direct':'reverse');
 }
 // Reversal within a half-step, both endpoint longitudes in same pada.
 const peak=10*M,k=.0000000000000005;
 const reversal=await B.findBoundaries({start:0,end:H,stepMs:H,owners:[{id:'native',options:{abhijit:false}}],evaluateSnapshot:t=>{
  const x=base();x.Mars={sid:100+0.00003-k*(t-peak)**2,speed:-2*k*(t-peak)*DAY};return x;
 }});
 const crosses=reversal.events.filter(x=>x.key==='Mars:longitude'&&x.level===100);
 assert.equal(crosses.length,2);assert.deepEqual(crosses.map(x=>x.direction),['direct','reverse']);
 assert.ok(reversal.events.some(e=>e.key==='Mars:speed'&&e.level===0&&e.lo<=peak&&e.hi>=peak));
 // Abhijit end is not an ordinary pada boundary, solved independently.
 const endAb=B.abhijitBounds[1];
 const ar=await B.findBoundaries({start:0,end:H,stepMs:H,owners:[{id:'native',options:{abhijit:true}},{id:'partner',options:{abhijit:false}}],evaluateSnapshot:t=>{
  const x=base();x.Moon={sid:endAb+(t-10*M)/DAY*13,speed:13};return x;}});
 const ab=ar.events.filter(e=>e.key==='Moon:longitude'&&Math.abs(e.level-endAb)<1e-8);
 assert.equal(ab.length,1);assert.equal(ab[0].owner,'native');assert.ok(ab[0].lo<=10*M&&ab[0].hi>=10*M);
 // Dasha gap boundaries must not be silently filled.
 const tree=[{lord:'Sun',start:new Date(0),end:new Date(H),subs:[{lord:'Moon',start:new Date(0),end:new Date(5*M)},{lord:'Mars',start:new Date(5*M+2),end:new Date(H)}]}];
 const cuts=B.dashaCuts({start:0,end:H,tree,birth:{utcOff:5.5},basis:'utc'});
 assert.deepEqual(cuts,[5*M,5*M+2]);
 const ds=await B.scanBoundaryAssisted({start:0,end:H,stepMs:H,owners:[{id:'native',dashaTimes:cuts}],evaluateSnapshot:()=>base(),evaluate:t=>t>=5*M&&t<5*M+2?[row()]:[]});
 assert.equal(ds.intervals.length,1);assert.equal(ds.dashaCount,2);assert.ok(ds.intervals[0].ingress.hi-ds.intervals[0].ingress.lo<=1000);
 // Measured and guide speed/elongation thresholds.
 const speed=await B.findBoundaries({start:0,end:H,stepMs:H,owners:[{id:'native',options:{motion:'measured'}},{id:'partner',options:{motion:'lecture'}}],evaluateSnapshot:t=>{
  const x=base();x.Sun.sid=0;x.Mars.sid=60+(t-12*M)/DAY;x.Mars.speed=.524+(t-18*M)/DAY;return x;}});
 assert.ok(speed.events.some(e=>e.owner==='native'&&e.key==='Mars:speed'&&e.level===.524));
 assert.ok(speed.events.some(e=>e.owner==='partner'&&e.key==='Mars-Sun:elongation'&&e.level===60));
 await assert.rejects(()=>B.findBoundaries({start:0,end:H,owners:[{id:'native'}],evaluateSnapshot:()=>({})}),/Incomplete/);
 await assert.rejects(()=>B.findBoundaries({start:0,end:H,owners:[{id:'native'}],evaluateSnapshot:()=>base(),cancel:()=>true}),/cancelled/);
 console.log('AGENT 17 BOUNDARY PASS — brief compound contact missed by coarse scans, degree wrap, station reversal, Abhijit owner difference, exact Dasha gap, motion thresholds and cancellation.');
})().catch(e=>{console.error(e);process.exitCode=1;});
