'use strict';
const assert=require('node:assert/strict');
require('../src/core/sarvatobhadra_engine.js');
require('../src/core/sarvatobhadra_refinement.js');
require('../src/core/sarvatobhadra_boundaries.js');
require('../src/core/sarvatobhadra_daily_market.js');
const E=global.SARVATOBHADRA_ENGINE,M=global.SBC_DAILY_MARKET;
const names=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const lon=(star,p=1)=>E.nakshatras27.indexOf(star)*360/27+(p-.5)*360/108;
const planets=(star='Ashwini')=>Object.fromEntries(names.map((p,i)=>[p,{sid:lon(star),speed:i===6?.02:1}]));
const at=(id)=>E.cells.find(c=>c.id===id);
// Printed p.6 full spiral reference.
assert.deepEqual(E.cells.filter(x=>x.r===0).map(x=>x.number),[1,2,3,4,5,6,7,8,9]);
assert.deepEqual(E.cells.filter(x=>x.c===0).map(x=>x.number),[1,32,31,30,29,28,27,26,25]);
assert.equal(at('4:4').number,81);assert.equal(new Set(E.cells.map(x=>x.number)).size,81);
assert.notEqual(at('1:1').referenceLabel,at('1:7').referenceLabel);
assert.notEqual(at('7:1').referenceLabel,at('7:7').referenceLabel);
assert.deepEqual(E.padaNavamsas('Krittika').map(x=>x.sign),[1,2,2,2]);
// Printed p.8 all five exact speed thresholds including equality.
for(const [p,v] of Object.entries(E.constants.RAU_SPEED)){
 assert.deepEqual(E.motion(p,{speed:v},null,'rau').dirs,['Front']);
 assert.deepEqual(E.motion(p,{speed:v+1e-7},null,'rau').dirs,['Vama']);
 assert.deepEqual(E.motion(p,{speed:-v},null,'rau').dirs,['Dakshina']);
}
for(let t=1;t<=30;t++){const tr={Sun:{sid:0},Moon:{sid:(t-.5)*12}};assert.equal(E.rauNature('Moon',tr),t>=5&&t<=25?'supportive':'challenging');assert.equal(E.tithiOf(0,tr.Moon.sid).withinPaksha,(t-1)%15+1);}
let tr=planets();tr.Mercury.sid=lon('Rohini');tr.Mars.sid=lon('Rohini');assert.equal(E.rauNature('Mercury',tr),'challenging');tr.Mars.sid=lon('Rohini',2);assert.equal(E.rauNature('Mercury',tr),'supportive');
// Printed p.9 Panchka example: Purva Phalguni P3, T / short I, 14th tithi, Leo.
const lunar={Moon:{sid:141},Sun:{sid:337}};
const anchors=E.anchors(lunar,{motion:'rau',anchorBasis:'birth'});
assert.equal(anchors.birthSound.syllable,'ṭi');
assert.equal(anchors.anchors.find(a=>a.name==='Akshara').cell,'3:7');
assert.equal(anchors.anchors.find(a=>a.name==='Swara').cell,'8:8');assert.equal(anchors.tithi.number,14);
assert.equal(E.birthSounds(E.nak(278)).akshara,null);
assert.equal(E.anchors({Sun:{sid:0},Moon:{sid:lon('Krittika',1)}},{motion:'rau',anchorBasis:'birth'}).anchors.find(a=>a.name==='Akshara').cell,'0:8');
// Latta p.19: inclusive forward Sun 12, backward Moon 22, and circular wrap.
for(const [p,count] of Object.entries(E.constants.RAU_LATTA)){
 const x=E.rauLatta(E.nak(lon('Ashwini'),false),p);
 assert.equal(x.index,((Math.sign(count)*(Math.abs(count)-1))%27+27)%27);
}
assert.equal(E.rauLatta(E.nak(lon('Uttara Bhadrapada')), 'Sun').name,'Magha');
// p.18 Upagraha example from Purva Phalguni: includes Abhijit before Dhanishta.
const natal=planets('Purva Phalguni');natal.Moon.sid=141;natal.Sun.sid=337;
tr=planets('Krittika');tr.Sun.sid=lon('Purva Phalguni');
const result=E.evaluate({natal,asc:{sid:0},transits:tr,dasha:[{level:'MD',lord:'Sun'}],options:{motion:'rau',nature:'rau',anchorBasis:'birth'}});
assert.deepEqual(result.upagrahas.map(x=>x.star),['Swati','Jyeshtha','Dhanishta','Revati','Krittika','Rohini','Mrigashira','Ardra']);
assert.ok(result.specialContacts.some(x=>x.planet==='Moon'&&x.cellId==='0:0'&&x.direction==='Corner quarter'));
assert.ok(result.specialContacts.some(x=>x.planet==='Moon'&&x.cellId==='4:4'));
assert.ok(result.points.every(p=>p.strength&&[25,50,75,100].includes(p.strength.base)));
assert.ok(result.evidence.filter(x=>x.mechanism==='Latta').every(e=>e.nature==='challenging'));
assert.ok(E.chartContacts(result).every(x=>E.cells.some(c=>c.id===x.cellId)));
assert.ok(result.sensitive.some(x=>x.label==='Desa'&&x.offset===24));
const gold=M.commodityContacts(tr,{motion:'rau'}).find(x=>x.symbol==='GOLD');
assert.deepEqual(gold.stars,['Punarvasu','Pushya','Chitra','Dhanishta']);
assert.deepEqual(M.commodityContacts(tr,{motion:'rau'}).find(x=>x.symbol==='COTTON').stars,['Punarvasu','Mula']);
assert.equal(M.commodityContacts(tr,{motion:'rau'}).find(x=>x.symbol==='WTI').grade,'undetermined');
const symbolic=E.symbolicLayout(result.points,'fortnight');assert.equal(symbolic.points.find(x=>x.planet==='Moon').cellId,symbolic.points.find(x=>x.planet==='Ketu').cellId);assert.equal(symbolic.points.length,9);assert.equal(E.symbolicLayout(result.points,'day').seed,'Moon');assert.equal(E.symbolicLayout(result.points,'invalid'),null);
console.log('AGENT 21 REFERENCE PASS — 81 spiral cells, 5 exact speeds, 30 tithis, Mercury conjunction, Panchka example p.9, 9 Latta directions, Upagraha example p.18, corner Vedha, strength, chart contacts, new commodity mapping.');
