'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path');
require('../src/predictions/analysis/natal_phaladesh.js');require('../src/predictions/analysis/natal_house_synthesis.js');require('../src/data/shastra_rules.js');require('../src/core/shastra_chart_facts.js');require('../src/core/shastra_inference.js');require('../src/core/jyotish_shared_engine.js');
const reg=require('../src/data/relationship_rules.js'),R=require('../src/predictions/analysis/relationship_profile.js');
assert.equal(reg.rules.length,47);assert.deepEqual(reg,require('../src/data/relationship_rules.json'));assert.equal(global.SHASTRA_INFERENCE.validate(reg),true);
// Aries natal ascendant, Jupiter in H1 7th aspects H7, Saturn in H5 3rd aspects H7.
const chart={asc:{sid:1},planets:{Sun:{sid:273},Moon:{sid:92},Mars:{sid:280},Mercury:{sid:64},Jupiter:{sid:4},Venus:{sid:182},Saturn:{sid:123},Rahu:{sid:65},Ketu:{sid:245}}};
const sav=[28,28,31,28,28,22,34,28,28,32,32,18],row=(r,id)=>r.rows.find(x=>x.id===id);
const dasha=[{level:'MD',lord:'Saturn',start:0,end:100},{level:'MD',lord:'Venus',start:100,end:200}];
const tree=[{lord:'Venus',start:100,end:300,ads:[{lord:'Moon',start:100,end:150},{lord:'Mars',start:150,end:200},{lord:'Rahu',start:200,end:300},{lord:'Sun',start:250,end:301}]}];
const e={id:7,name:'Marriage and partnership',timing:{status:'mixed',levels:[]},promise:{matched:true,status:'mixed',cusp:{house:7,nakLord:'Moon',subLord:'Venus',subSubLord:'Mars'},starHouses:[7],subHouses:[2,11],sslHouses:[8]},windows:[{start:99,end:110},{start:110,end:150,md:'Venus',ad:'Moon',pd:'Mars',status:'mixed'},{start:150,end:191},{start:160,end:160}]};
const r=R.evaluate(chart,{sav,dasha,tree,kp:{events:[e]},reference:100,end:190,birth:{ayan:'lahiri'}});
assert.equal(r.counts.total,47);assert.equal(r.model.facts.sav.h7,34);assert.equal(row(r,'R_SAV7_HIGH').status,'matched');
assert.equal(row(r,'R_H7_JUP_ASP').status,'matched');assert.equal(row(r,'R_H7_SAT_ASP').status,'matched');assert.equal(r.domains[0].tone,'mixed');assert.equal(r.model.layers.length,7);assert.ok(r.model.classical.some(x=>x.id==='LORD_7_7'&&x.status==='matched'));assert.equal(r.model.connections.length,5);assert.equal(r.model.mangal.length,3);
assert.equal(r.model.dk.status,'tie');assert.equal(r.model.dk.planet,null); // Moon and Venus both 2°
const unique={...chart,planets:{...chart.planets,Venus:{sid:182.01}}};assert.equal(R.darakaraka(unique).planet,'Moon');
assert.equal(r.active.length,1);assert.equal(r.active[0].lord,'Venus');assert.equal(r.intervals.length,2);assert.equal(r.intervals[1].end,190);assert.equal(r.events.find(x=>x.id===7).windows.length,1);assert.ok(r.activities.find(x=>x.name.includes('Children')).kpId===null);
assert.equal(R.varga(0,7),0);assert.equal(R.varga(30,7),7);assert.equal(R.varga(30+30/7+0.0001,7),8);assert.equal(R.varga(30,12),1);assert.equal(R.varga(32.5,12),2);assert.equal(R.varga(60,9),6);assert.equal(R.varga(null,7),null);
const missing=R.evaluate({lagnaSign:1,planets:{Mars:{sign:10}}},{sav:Array(12).fill(28)});assert.equal(missing.model.savStatus,'unavailable');assert.equal(row(missing,'R_SAV7_HIGH').status,'incomplete');assert.equal(missing.model.charts[7].asc,null);assert.equal(missing.model.dk.planet,null);assert.equal(missing.model.ulSecond,null);assert.equal(missing.model.facts.mangal.any,null); // H10 from Lagna, other references unknown
assert.equal(R.evaluate(chart,{birth:{ayan:'tropical'}}).status,'unavailable');
assert.equal(R.tara(0,80.01).count,7);assert.equal(R.tara(80.01,0).count,22);assert.equal(R.tara(null,15),null);assert.equal(R.tara(350,0).count,2);
const other=R.evaluate({...unique,asc:{sid:31}},{sav,reference:100,end:190,kp:{events:[{...e,windows:[{start:120,end:180,md:'Moon',ad:'Venus',pd:'Sun',status:'supportive'}]}]},birth:{ayan:'lahiri'}});
const pair=R.compare(r,other);assert.equal(pair.aToB.length,9);assert.equal(pair.bToA.length,9);assert.equal(pair.aToB.find(x=>x.planet==='Venus').d1,6);assert.equal(pair.overlaps.length,1);assert.equal(pair.overlaps[0].start,120);assert.equal(pair.overlaps[0].end,150);assert.equal(pair.overlaps[0].tone,'mixed');
assert.equal(R.compare(r,R.evaluate(unique,{birth:{ayan:'raman'}})).status,'unavailable');
const html=R.render(r);for(const t of ['Upapada','Darakaraka','Bhavat Bhavam','Rashi Tulya D10','SSL','MD / AD chronology','not a Dosha verdict'])assert.ok(html.includes(t),t);
const pairHtml=R.renderPair(r,other,['<img src=x>','Partner']);assert.ok(!pairHtml.includes('<img src=x>'));assert.ok(pairHtml.includes('&lt;img'));assert.ok(pairHtml.includes('Overlaps of returned'));
const dup={...reg,rules:[...reg.rules,{...reg.rules.find(x=>x.id==='R_H7_JUP_ASP'),id:'DUPE'}]};assert.equal(R.evaluate(chart,{sav,registry:dup}).domains[0].positive,r.domains[0].positive);
const base=path.resolve(__dirname,'..'),index=fs.readFileSync(path.join(base,'index.html'),'utf8'),ui=fs.readFileSync(path.join(base,'src/predictions/ui/predictions_ui.js'),'utf8'),main=fs.readFileSync(path.join(base,'assets/js/main.js'),'utf8');
assert.ok(index.includes('value="relationship_profile"')&&index.includes('id="btnCompareRelationship"'));assert.ok(ui.includes('R.evaluate(natal,{phaladesh,extended,combined,synthesis,kp,dasha,tree,reference:'));assert.ok(main.includes('R.forPerson(people[0], ref, end)')&&main.includes('R.forPerson(selected, ref, end)'));
console.log('AGENT40 RELATIONSHIP PASS: 47 rules, dignity, aspects, missing/tie data, five divisional charts, Tara directions, capped window intersection, pair and UI contracts');
