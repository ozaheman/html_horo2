'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm'),root=path.join(__dirname,'..');
global.window=global;
const s=fs.readFileSync(path.join(root,'assets/js/main.js'),'utf8'),v=s.slice(s.indexOf('function divLon('),s.indexOf('// ═══════════════════════════════════════════════════════════\n//  RETROGRADE DETECTION'));
const div=new Function('norm360',v+';return divLon;')(x=>((x%360)+360)%360);global.divLon=div;
const ys=fs.readFileSync(path.join(root,'src/features/yogas/yoga_divisional_analysis.js'),'utf8').replace(/\r\n/g,'\n'),get=ys.slice(ys.indexOf('function getVargaData('),ys.indexOf('/**\n * Build full divisional chart'));
const yoga=new Function(get+';return getVargaData;')();
const N=require('../src/predictions/analysis/natal_house_synthesis.js');
assert.deepEqual(Array.from({length:12},(_,i)=>N.bb(i+1)),[1,3,5,7,9,11,1,3,5,7,9,11]);assert.equal(N.bb(0),null);
// BPHS D10 even signs start ninth inclusive (+8). Explicit test at sign start.
assert.equal(div(30,10),270);assert.equal(div(33,10),300);assert.equal(div(60,10),60);
for(const n of [1,2,3,4,7,9,10,12,16,20,24,27])for(const l of [0,1,14.99,15,29.999,30,31,60,92.45,121.9,151.1,210,245.67,359.9]){
 assert.equal(Math.floor(div(l,n)/30),yoga(l,n).sign,'main/yoga D'+n+' / '+l);
}
const names=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const p=Object.fromEntries(names.map((g,i)=>[g,{sid:i*30+7,sn:11}]));
const natal={asc:{sid:66,sn:11},planets:p}; // deliberately conflicting displayed varga sn; natal sid must win.
const r=N.evaluate(natal,{dasha:[{level:'MD',lord:'Mercury'}]});
assert.equal(r.status,'calculated');assert.equal(r.asc,2);assert.equal(r.houses.length,12);assert.ok(r.houses.flatMap(h=>h.topics).length>=38);
assert.equal(r.charts[1].planets.Sun.sign,0);assert.equal(r.charts[10].planets.Moon.sign,Math.floor(div(37,10)/30));
r.houses.forEach(h=>{assert.equal(h.layers.length,5);const [d1,d9,d10,t9,t10]=h.layers;assert.equal(d1.asc,2);assert.equal(t9.asc,2);assert.equal(t10.asc,2);assert.equal(t9.primary.sign,d1.primary.sign);assert.equal(t10.primary.sign,d1.primary.sign);assert.equal(t9.primary.lord,d1.primary.lord);assert.equal(t9.primary.lordHouse,(r.charts[9].planets[d1.primary.lord].sign-2+12)%12+1);assert.equal(d9.primary.sign,(r.charts[9].asc+h.house-1)%12);assert.equal(d10.primary.sign,(r.charts[10].asc+h.house-1)%12);assert.equal(t10.derived.house,N.bb(h.house));assert.equal(t9.primary.occupants.join(','),names.filter(g=>r.charts[9].planets[g].sign===d1.primary.sign).join(','));assert.ok(h.topics.every(t=>t.karakaEvidence.length));});
assert.equal(r.houses[5].topics.find(t=>t.name.startsWith('Disease')).tone,'observation');assert.equal(r.houses[7].topics.find(t=>t.name.startsWith('Accidents')).tone,'observation');
assert.ok(r.houses[6].topics.some(t=>t.name==='Business and partnerships'&&t.extra.some(x=>x.div===10)));
const incomplete=N.evaluate({asc:{sn:0},planets:{Sun:{sn:0}}});assert.equal(incomplete.status,'partial');assert.equal(incomplete.houses[0].tone,'undetermined');assert.equal(incomplete.houses[0].layers[1].tone,'undetermined');assert.equal(N.evaluate({}).status,'unavailable');
const html=N.render(r);for(const k of ['Combined 12-house natal analysis','Rashi Tulya D9','Rashi Tulya D10','Bhavat Bhavam','Physical appearance, Nature and profession','Miseries, sufferings and losses','Supportive','Observation only'])assert.ok(html.includes(k),k);
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');assert.ok(index.indexOf('natal_house_synthesis.js')<index.indexOf('life_area_engine.js'));
global.JYOTISH_SHARED_ENGINE=require('../src/core/jyotish_shared_engine.js');
const E=require('../src/predictions/analysis/life_area_engine.js');assert.ok(E.render({asc:{sn:2,sid:66},planets:p}).includes('Combined 12-house natal analysis'));
assert.ok(s.includes('divLon(sidLon, div)')&&s.includes('divLon(ascSidD1, div)'));
console.log('AGENT29 PASS — 12-house BB rotation, 5 chart perspectives, per-topic extra charts, natal sid authority, D10 ninth inclusive, D16/D24 alignment, missing data, observation-only topics, Dasha context, rendering and life-area integration.');
