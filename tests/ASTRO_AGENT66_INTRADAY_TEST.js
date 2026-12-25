'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const V=require('../src/predictions/analysis/a56_vargas'),A=require('../src/predictions/analysis/a65_varga_transits'),X=require('../src/predictions/analysis/a66_intraday_transits');
require('../src/predictions/analysis/a60_event_specific');require('../src/predictions/analysis/a61_life_event_timeline');require('../src/predictions/analysis/a62_family_travel_property');require('../src/predictions/analysis/a63_event_stages');const U=require('../src/predictions/ui/a66_intraday_ui');
(async()=>{
 assert.equal(X.boundaries(30).length,60);assert.deepEqual(X.boundaries(30).slice(0,10),[0,5,10,18,25,30,35,42,50,55]);assert.equal(X.boundaries(144).length,1728);
 assert.deepEqual(X.bracketLevels(359,1,[0,359.5,.5]).map(x=>x.level),[359.5,0,.5]);
 assert.deepEqual(X.bracketLevels(1,359,[0,359.5,.5]).map(x=>x.level),[.5,0,359.5]);
 assert.equal(X.bracketLevels(0.01,.9,X.boundaries(144)).length,4);assert.equal(X.bracketLevels(0,1,[0,1]).length,1);
 const H=X.HOUR,start=0,end=2*H,source=X.liveSource(t=>X.G.map(()=>X.norm(359+t/H)),{start,end});let hs=X.crossing(source,0,H,0,359,0,[359.5,0]);assert.ok(Math.abs(hs[0].at-H/2)<1000);assert.ok(Math.abs(hs[1].at-H)<1000);
 const rev=X.liveSource(t=>X.G.map(()=>X.norm(1-t/H)),{start,end});assert.ok(Math.abs(X.crossing(rev,0,H,0,1,0,[.5])[0].at-H/2)<1000);
 const p={asc:{sid:0},planets:Object.fromEntries(X.G.map((g,i)=>[g,{sid:10+i*30}]))},a={name:'Native',...A.profile(p),asc:0,planets:Object.fromEntries(X.G.map((g,i)=>[g,10+i*30])),cusps:Array.from({length:12},(_,i)=>i*30)};assert.equal(X.coreTargets(a,[4],false).length,21);assert.ok(X.coreTargets(a,[4],true).some(t=>t.label==='KP cusp H4'));assert.ok(X.coreTargets(a,[4],true).some(t=>t.label.includes('Moon')&&t.label.includes('lord')));
 const rows=[{owner:'Native',id:'r',start,end,kp:{broad:true,strict:false},md:'Sun',ad:'Moon',pd:'Mars',routeDefinition:{core:[1,4,7,10],divisional:[1,9,10]}}];
 const z=await X.scan({source,start,end,profiles:[a],rows,route:'r',d:144,planets:['Moon'],onlyCore:false,orb:1});
 assert.ok(z.ingresses.length>=8);assert.ok(z.contacts.some(r=>r.target.label==='KP cusp H1'&&r.exact.length===1));assert.ok(z.contacts.every(r=>r.exit>=r.entry));assert.ok(z.profiles[0].windows.every((r,i,v)=>r.end>r.start&&(!i||v[i-1].end<=r.start)));
 const x={start:1,end:4,detail:{shared:[1]}},y={start:4,end:8,detail:{shared:[1,2]}};assert.deepEqual(X.episodes([x,y]),[{start:1,end:8,maxCore:2,peakStart:4,peakEnd:8}]);assert.equal(X.joint([x],[y]).length,0);assert.equal(X.joint([x,y],[{start:2,end:6,detail:{}}]).length,2);
 const c=Buffer.alloc(2*9*4);for(let i=0;i<9;i++){c.writeUInt32LE(359000000,i*4);c.writeUInt32LE(1000000,(i+9)*4);}const o=X.packedSource({start:0,end:H,step:H,points:2,names:X.G,data:c.toString('base64')});assert.equal(o.at(H/2)[0],0);assert.throws(()=>o.at(-1));assert.throws(()=>X.grid(o,0,2*H));
 assert.ok(U.render().includes('data-a66-act="scan"'));assert.ok(U.exportRows(z).includes('No validated event prediction'));console.log('Agent66 unit: PASS (D30 uneven, D144 multi-crossing, 0° wrap, retrograde, live bisection, contacts, joint intervals, packed source, UI/export)');
})().catch(e=>{console.error(e);process.exitCode=1});
