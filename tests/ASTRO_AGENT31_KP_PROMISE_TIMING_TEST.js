'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
global.window=global;
require('../src/predictions/kp/KP_prediction_13.js');
const K=require('../src/predictions/analysis/kundli_report.js'),KP=global.KP_PREDICTION_13;
const names=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const birth=Date.parse('1977-10-07T18:15:00Z'),year=365.25*86400000;
const natal={asc:{sid:65},planets:Object.fromEntries(names.map((n,i)=>[n,{sid:10+i*31.7}]))};
const cusps=[65,92,119,149,180,212,245,272,299,329,0,32];
const data=KP.analyzeData(natal.planets,cusps),tree=K.dateTree(birth,natal.planets.Moon.sid),reference=birth+42*year,end=reference+10*year;
const r=K.kpPromiseReport(natal,{at:birth,reference,end,offset:5.5,data,tree});
assert.equal(r.status,'calculated');assert.equal(r.events.length,13);assert.equal(r.periods.length,3);assert.equal(new Set(r.events.map(e=>e.cusp)).size,12);
for(const [g,p] of Object.entries(r.profiles)){
 const l=KP.kplords(data.positions[g].sid);assert.equal(p.star,l.nakLord);assert.equal(p.sub,l.subLord);assert.equal(p.ssl,l.subSubLord);
 assert.deepEqual(p.subHouses,data.byPlanet[l.subLord].houses);assert.deepEqual(p.sslHouses,data.byPlanet[l.subSubLord].houses);
 assert.deepEqual(p.starHouses,[...new Set([data.positions[l.nakLord].house,...data.owners.flatMap((o,i)=>o===l.nakLord?[i+1]:[])])].sort((a,b)=>a-b));
}
assert.ok(Object.values(r.profiles).some(p=>p.sub!==p.ssl),'SSL must not be silently replaced by the Sub-Lord');
assert.ok(Object.values(r.profiles).some(p=>p.ssl!==p.subStar),'SSL differs from star of Sub-Lord');
for(const e of r.events){
 const cusp=data.cuspLords[e.cusp-1];assert.equal(e.promise.cusp.subLord,cusp.subLord);
 assert.equal(e.promise.matched,data.byPlanet[cusp.subLord].houses.includes(e.cusp));
 assert.ok(e.windows.length<=3);for(const w of e.windows){assert.ok(w.start>=reference&&w.end<=end&&w.start<w.end);assert.ok(w.rawStart<=w.start&&w.rawEnd>=w.end);assert.ok(w.core.includes(e.cusp)&&w.support.length);}
 if(!e.promise.matched)assert.equal(e.windows.length,0);
}
const e={core:[7],support:[2,11],competing:[6,8]},A={starHouses:[7],subHouses:[2],sslHouses:[11]},B={starHouses:[11],subHouses:[7],sslHouses:[8]},C={starHouses:[2],subHouses:[7],sslHouses:[7]};
const profiles={A,B,C},periods=['MD','AD','PD'].map((level,i)=>({level,period:{lord:['A','B','C'][i],start:reference,end}}));
assert.equal(K.periodKpCheck(A,e).matched,true);assert.equal(K.periodKpCheck({...A,starHouses:[6]},e).matched,false);
const yes=K.kpTiming(e,{matched:true,status:'supportive'},profiles,periods);
assert.equal(yes.qualifies,true);assert.equal(yes.status,'mixed');assert.ok(yes.competing.includes(8));
assert.equal(K.kpTiming(e,{matched:false,status:'neutral'},profiles,periods).qualifies,false);
assert.equal(K.kpTiming(e,{matched:true,status:'supportive'},profiles,periods.slice(0,2)).qualifies,false);
assert.equal(K.kpTiming(e,{matched:true,status:'supportive'}, {...profiles,B:{...B,starHouses:[6]}},periods).qualifies,false);
assert.equal(K.kpTiming(e,{matched:true,status:'supportive'}, {...profiles,B:{...B,sslHouses:null}},periods).status,'undetermined');
const missing=K.kpPromiseReport(natal,{data:{error:'No Placidus cusps'},at:birth,reference,end,tree});assert.equal(missing.status,'unavailable');assert.ok(K.kpPromiseHTML(missing).includes('No Placidus cusps'));
const badRange=K.kpPromiseReport(natal,{at:birth,reference,end:reference,data,tree});assert.equal(badRange.validRange,false);assert.ok(badRange.events.every(e=>e.windows.length===0));
const html=K.kpPromiseHTML(r);for(const s of ['KP Nakshatra promise and Dasha timing','All nine natal planets','Sub-Lord','SSL','Core cusp promise','Candidate windows','Event promise and timing overview'])assert.ok(html.includes(s),s);
const root=path.join(__dirname,'..'),UI=fs.readFileSync(path.join(root,'src/predictions/ui/predictions_ui.js'),'utf8');
assert.ok(UI.includes('K.kpPromiseReport(natal,{at,tree,reference:+targetDate,end:'));
assert.ok(UI.includes('K.narrativeHTML(synthesis,kp,phaladesh,extended,combined,inference)'));
console.log('AGENT31 KP PASS — 13 event profiles; direct star vs Sub and independent SSL, cusp promise gating, MD/AD/PD overlap, mixed evidence, no false timing with missing data, exact range bounds and UI route.');
