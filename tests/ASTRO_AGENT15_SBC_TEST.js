'use strict';
const assert=require('assert/strict'), fs=require('fs'),path=require('path');
require('../src/core/jyotish_shared_engine.js');
require('../src/core/sarvatobhadra_engine.js');
const E=global.SARVATOBHADRA_ENGINE, dir=path.join(__dirname,'..');
const counts={};for(const c of E.cells)counts[c.type]=(counts[c.type]||0)+1;
assert.deepEqual(counts,{swara:16,nakshatra:28,akshara:20,rashi:12,tithi:5});
assert.equal(new Set(E.cells.map(c=>c.id)).size,81);
assert.deepEqual(E.cells.filter(c=>c.r===0&&c.type==='nakshatra').map(c=>c.label),['Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha']);
const stars=(r,d)=>E.rays(r,d).map(c=>c.label);
assert.deepEqual(stars('0:4','Front'),['Purva Ashadha']);
assert.deepEqual(stars('0:4','Vama'),['Ha','Lree','Ta','Hasta']);
assert.deepEqual(stars('0:4','Dakshina'),['Va/Ba','Lri','Cha','Uttara Bhadrapada']);
assert.deepEqual(stars('2:8','Front'),['Ashwini']);
assert.deepEqual(stars('3:8','Front'),['Revati']);
for(const c of E.cells.filter(c=>c.type==='nakshatra')){
 assert.equal(E.rays(c,'Front').length,1);
 const opp=E.rays(c,'Front')[0];assert.equal(E.rays(opp,'Front')[0].id,c.id);
 for(const d of ['Vama','Dakshina']){
  const ray=E.rays(c,d);assert.ok(ray.length>=1);let prev=c;
  for(const hit of ray){assert.equal(Math.abs(hit.r-prev.r),1);assert.equal(Math.abs(hit.c-prev.c),1);prev=hit;}
  assert.equal(ray.at(-1).type,'nakshatra');
 }
}
assert.equal(E.nak(276+2/3-1e-7).gridStar,'Uttara Ashadha');
assert.equal(E.nak(276+2/3+1e-7).gridStar,'Abhijit');
assert.equal(E.nak(280+53/60+20/3600-1e-7).gridStar,'Abhijit');
assert.equal(E.nak(280+53/60+20/3600+1e-7).gridStar,'Shravana');
assert.equal(E.nak(278,false).gridStar,'Uttara Ashadha');
assert.deepEqual(E.padaNavamsas('Krittika').map(x=>x.navamsa),[9,10,11,12]);
assert.equal(E.padaNavamsas('Abhijit').length,0);
for(let i=0;i<27;i++)for(let p=1;p<=4;p++){
 const n=E.nak((i*4+p-.5)*360/108),x=E.pada88(n);
 assert.equal(n.index,i);assert.equal(n.pada,p);
 assert.equal(x.index, (i+(p===1?21:22))%27);
 assert.equal(x.pada,p===1?4:p-1);
}
assert.equal(E.nak(null),null);assert.equal(E.offset(-1,1),null);
assert.equal(E.offset(26,2),0);
for(let t=1;t<=30;t++){let x=E.tithiOf(0,(t-.5)*12);assert.equal(x.number,t);assert.equal(x.group,['Nanda','Bhadra','Jaya','Rikta','Purna'][(t-1)%5]);}
assert.equal(E.tithiOf(null,0),null);
assert.deepEqual(E.motion('Sun',{},{}).dirs,['Front','Vama','Dakshina']);
assert.deepEqual(E.motion('Saturn',{speed:-.01},{}).dirs,['Dakshina']);
assert.deepEqual(E.motion('Saturn',{speed:.04},{}).dirs,['Vama']);
assert.deepEqual(E.motion('Saturn',{speed:.01},{}).dirs,['Front']);
assert.deepEqual(E.motion('Saturn',{speed:null},{}).dirs,[]);
assert.deepEqual(E.motion('Saturn',{sid:20,speed:.01},{sid:30},'lecture').dirs,['Vama']);
assert.deepEqual(E.motion('Saturn',{sid:20,speed:.1},{sid:30},'front').dirs,['Front']);
const lon=(i,p=1)=>i*360/27+(p-.5)*360/108;
const names=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const natal=Object.fromEntries(names.map(p=>[p,{sid:lon(2)}]));
const transits=Object.fromEntries(names.map(p=>[p,{sid:lon(0),speed:.1}]));
for(const [p,offset] of Object.entries(E.constants.LATTA))transits[p]={sid:lon(E.offset(2,offset),p==='Moon'?4:1),speed:.1};
const res=E.evaluate({natal,asc:{sid:62},transits,options:{swara:'1:1',akshara:'1:3'},dasha:[{level:'MD',lord:'Sun'},{level:'AD',lord:'Rahu'}]});
assert.equal(res.status,'calculated');
assert.equal(res.anchors.length,5);assert.ok(res.anchors.every(x=>x.cell));
assert.equal(res.latta.length,9);assert.equal(res.upagrahas.length,8);
assert.equal(res.sensitive.length,9);assert.equal(res.p88.pada,4);
assert.equal(res.evidence.filter(x=>x.mechanism==='Latta').length,9);
assert.ok(res.evidence.some(x=>x.mechanism==='88th Pada'&&x.planet==='Moon'));
assert.ok(res.evidence.some(x=>x.mechanism==='SMT'&&x.planet==='Rahu'&&x.natalPlanet==='Sun'&&x.dasha==='active'));
assert.ok(res.evidence.every(x=>x.houses.every(h=>h>=1&&h<=12)));
assert.ok(res.evidence.some(x=>x.dasha==='background'));
assert.ok(res.evidence.every(x=>x.rule&&x.interpretation));
assert.equal(E.evaluate({natal:{},transits,asc:{sid:0}}).status,'unavailable');
const partial=E.evaluate({natal,asc:{sid:62},transits:{Sun:{sid:5}},options:{}});
assert.equal(partial.status,'partial');assert.equal(partial.missingTransit.length,8);
assert.equal(partial.anchors.filter(a=>!a.cell).length,2);
const w=E.windows([{at:0,evidence:[{id:'a',planet:'Sun',mechanism:'Latta',target:'X',dasha:'active'}]},{at:6,evidence:[{id:'a',planet:'Sun',mechanism:'Latta',target:'X',dasha:'active'}]},{at:12,evidence:[]}]);
assert.deepEqual([w[0].firstSeen,w[0].lastSeen,w[0].nextAbsent],[0,6,12]);
// UI adapter integrates the existing providers, uses D1 regardless of displayed varga,
// uses UTC JD and actual measured speeds; no generated natal dates/longitudes.
require('../src/predictions/ui/sarvatobhadra_ui.js');
const UI=global.SBC_UI;
global.BIRTH={name:'Test',date:new Date(1977,9,7,23,45),lat:19.076,lon:72.8777,utcOff:5.5,ayan:'lahiri',ephem:'swiss'};
global.NODE_MODE='mean';global.sweLoaded=true;global.birthJD=()=>2443424.2604166665;
let calls=[];global.computeAll=(j,a,d,e)=>{calls.push([j,a,d,e]);return natal;};global.computeAsc=()=>({sid:62});
global.swe={SEFLG_SWIEPH:2,calc_ut:(j,p,f)=>[0,0,0,p===6?-.03:.17]};
global.VIMSH=[{lord:'Sun',start:new Date(2020,0,1),end:new Date(2030,0,1),subs:[{lord:'Moon',start:new Date(2020,0,1),end:new Date(2030,0,1)}]}];
const ctx=UI.natalContext(),instant=new Date('2026-12-17T18:00:00Z');const tr=UI.transitAt(instant,ctx);
assert.equal(calls.every(c=>c[2]===1),true);assert.equal(tr.Saturn.speed,-.03);assert.equal(tr.Saturn.speedSource,'Swiss longitude speed (deg/day)');
assert.equal(UI.dateJD(new Date('2000-01-01T12:00:00Z')),2451545);
assert.deepEqual(UI.getDasha(instant,ctx.birth,ctx.tree).map(x=>x.lord),['Sun','Moon']);
assert.equal(UI.getDasha(new Date('2032-01-01'),ctx.birth,ctx.tree).length,0);
global.SBC_UI.evaluateAt(instant,ctx,{});
global.NODE_MODE='true';assert.throws(()=>UI.evaluateAt(instant,ctx,{}),/changed/);
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8'),ui=fs.readFileSync(path.join(dir,'src/predictions/ui/predictions_ui.js'),'utf8');
assert.ok(html.includes('value="sbc"'));assert.ok(html.indexOf('sarvatobhadra_engine.js')<html.indexOf('sarvatobhadra_ui.js'));
assert.ok(ui.includes("mode === 'sbc'")&&ui.includes('window.SBC_UI.mount'));
console.log('AGENT 15 SBC PASS: 81 cells; 28 front and 56 diagonal ray paths; 108 birth-pada/88th-pada cases; 30 tithis; Latta/SMT/Upagraha; missing inputs; D1/shared transit adapter and timeline windows.');
