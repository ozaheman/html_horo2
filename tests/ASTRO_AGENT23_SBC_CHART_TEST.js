'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
require('../src/core/sarvatobhadra_engine.js');
require('../src/core/sarvatobhadra_daily_market.js');
require('../src/core/sarvatobhadra_extended.js');
require('../src/predictions/ui/sarvatobhadra_chart_ui.js');
const E=global.SARVATOBHADRA_ENGINE,V=global.SBC_REFERENCE_CHART,X=global.SBC_EXTENDED;
assert.equal(E.cells.length,81);
for(const [type,count] of [['nakshatra',28],['rashi',12],['tithi',5],['swara',16],['akshara',20]])assert.equal(E.cells.filter(c=>c.type===type).length,count);
const all=E.cells.filter(c=>c.type==='nakshatra').flatMap(c=>V.quarters(c));
assert.equal(all.length,108);assert.equal(new Set(all.map(q=>q.index+':'+q.pada)).size,108);
for(const q of all){
 const n=q.index*4+q.pada-1;
 assert.equal(q.navamsa,n%12+1);assert.equal(q.sign,Math.floor(n/9)+1);
 assert.equal(E.nak((n+.5)*360/108,false).pada,q.pada);
 assert.ok(q.syllable);assert.ok(V.quarterLabel(q).includes('D9'));
}
for(const c of E.cells.filter(c=>c.type==='nakshatra'&&c.label!=='Abhijit'))assert.deepEqual(V.quarters(c).map(q=>q.pada),['North','West'].includes(c.side)?[4,3,2,1]:[1,2,3,4]);
assert.deepEqual(V.quarters(E.cells.find(c=>c.label==='Krittika')).map(q=>q.navamsa),[9,10,11,12]);
assert.deepEqual(V.quarters(E.cells.find(c=>c.label==='Bharani')).map(q=>q.navamsa),[8,7,6,5]);
assert.equal(V.quarters(E.cells.find(c=>c.label==='Abhijit')).length,0);
for(let b=0;b<27;b++)for(let i=0;i<27;i++)for(const policy of ['table','video','agarwal']){
 const t=V.tara(b,(b+i)%27,policy);assert.equal(t.count,i+1);
 assert.equal(t.cycle,Math.floor(i/9)+1);
 const expected=[1,3,5,7,8].includes(i%9)?'supportive':i%9===0?{table:'challenging',video:'supportive',agarwal:'neutral'}[policy]:'challenging';
 assert.equal(t.grade,expected);assert.equal(X.tara(b,(b+i)%27).grade,i%9===0?'neutral':expected);
}
assert.equal(V.tara(0,-1),null);
const planets=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const natal=Object.fromEntries(planets.map((p,i)=>[p,{sid:((i*38+32)%360),speed:.2}]));
const tr=Object.fromEntries(planets.map((p,i)=>[p,{sid:((i*42+29)%360),speed:i===3?1.71:i===2?.66:i===6?-.02:.1}]));
const r=E.evaluate({natal,transits:tr,asc:{sid:20},dasha:[],options:{motion:'rau',nature:'rau',anchorBasis:'birth'}});
const frame=V.frame('<div id="testcore"></div>',{reports:[{report:r,tag:'N',kind:'natalPoints'},{report:r,tag:'T',kind:'points'}]});
assert.equal([...frame.matchAll(/data-quarter="([^"]+)"/g)].length,108);
assert.equal(new Set([...frame.matchAll(/data-quarter="([^"]+)"/g)].map(m=>m[1])).size,108);
assert.equal([...frame.matchAll(/class="sbc-quarter-marker"/g)].length,18);
assert.equal([...frame.matchAll(/sbc-band-abhijit/g)].length,1);
assert.ok(frame.includes('Abhijit · overlap'));assert.ok(frame.includes('id="testcore"'));
assert.equal([...V.frame('x',{bands:false}).matchAll(/data-quarter=/g)].length,0);
for(const policy of ['table','video','agarwal']){
 const matrix=V.matrix(r,policy);assert.equal([...matrix.matchAll(/<tr>/g)].length,10);assert.equal([...matrix.matchAll(/<b>\d+<\/b>/g)].length,27);
 for(const star of E.nakshatras27)assert.ok(matrix.includes(star),star);
 assert.ok(matrix.includes('Mortality symbolism (not literal)'));
}
assert.ok(V.transcript(r).includes('Video 28-star count'));assert.ok(V.transcript(r).includes('Video 27 stars'));assert.ok(V.transcript(r).includes('1.70000'));assert.ok(V.transcript(r).includes('Fast · left'));
assert.equal(V.starInfo(E.cells.find(c=>c.label==='Krittika')).lord,'Sun');
assert.equal(V.color(E.cells.find(c=>c.label==='Krittika'),r,'reference'),V.palette.Sun);
assert.equal(V.color(E.cells.find(c=>c.label==='Krittika'),r,'contact'),'');
assert.ok(V.label(E.cells.find(c=>c.label==='Krittika')).includes('कृत्तिका'));
const base=path.join(__dirname,'..'),html=fs.readFileSync(path.join(base,'index.html'),'utf8'),ui=fs.readFileSync(path.join(base,'src/predictions/ui/sarvatobhadra_ui.js'),'utf8'),css=fs.readFileSync(path.join(base,'assets/css/main.css'),'utf8');
assert.ok(html.indexOf('sarvatobhadra_extended.js')<html.indexOf('sarvatobhadra_chart_ui.js'));
assert.ok(html.indexOf('sarvatobhadra_chart_ui.js')<html.indexOf('sarvatobhadra_extended_ui.js'));
assert.ok(ui.includes('scopeMarkup(V.frame'));assert.ok(ui.includes('V.matrix(pd,policy)'));assert.ok(ui.includes('sbcChartTheme'));assert.ok(ui.includes('sbcTaraPolicy'));assert.ok(ui.includes('showNatal?[{report:d'));assert.ok(css.includes('sbc-band-north'));
console.log('AGENT 23 CHART PASS: 81 cells, 108 ordinary quarters, four orientations, 2,187 Tara/policy cases, occupancy markers, bilingual labels, transcript offsets and scoped rendering.');
