'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
global.window=global;
require('../src/core/panchang_engine.js');
require('../src/core/sarvatobhadra_engine.js');require('../src/core/sarvatobhadra_daily_market.js');require('../src/core/sarvatobhadra_extended.js');
require('../src/predictions/ui/sarvatobhadra_chart_ui.js');require('../src/core/sarvatobhadra_muhurta.js');require('../src/predictions/ui/sarvatobhadra_muhurta_ui.js');
const E=global.SARVATOBHADRA_ENGINE,U=global.SBC_MUHURTA_RULES,UI=global.SBC_MUHURTA_UI,P=global.PANCHANG_ENGINE;
const G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const c=(label,type)=>E.cells.find(x=>x.label===label&&x.type===type).id;
const at=Date.parse('2026-12-18T08:00:00Z'),place={lat:25.2048,lon:55.2708,offset:4};
const pt=(planet,sid)=>({planet,...E.nak(sid,true),motion:'Direct',speed:.2,nature:'supportive'});
function fixture(coords={},moonBirth=40){
 const pos={Sun:10,Moon:48,Mars:125,Mercury:75,Jupiter:165,Venus:195,Saturn:235,Rahu:265,Ketu:345,...coords};
 const points=G.map(p=>pt(p,pos[p]));
 return {status:'calculated',moon:E.nak(moonBirth,true),points,anchors:[{name:'Janma Nakshatra',label:'Rohini',cell:c('Rohini','nakshatra')},{name:'Rashi (Moon sign)',label:'Taurus',cell:c('Taurus','rashi')},{name:'Tithi',label:'Nanda',cell:c('Nanda','tithi')},{name:'Swara',label:'a',cell:'0:0'},{name:'Akshara',label:'Ka',cell:'1:4'}],allRays:points.map(p=>({planet:p.planet,direction:'Front',path:[],nature:'supportive'})),specialContacts:[]};
}
const evalR=(report,over={})=>U.evaluate({report,at,place,asc:{sid:15},activity:'business',panchang:P,...over}),rule=(r,label)=>r.rules.find(x=>x.label===label);
assert.equal(U.wallInstant('2026-12-18T12:00',4),at);assert.equal(U.localInput(at,4),'2026-12-18T12:00');
assert.equal(U.wallInstant('2026-02-30T12:00',4),null);assert.equal(U.wallInstant('2026-12-18T25:00',4),null);assert.equal(U.wallInstant('2026-12-18T00:00',-5),Date.parse('2026-12-18T05:00Z'));
const day=U.weekday(at,place);assert.equal(day.name,'Friday');assert.ok(U.localInput(day.sunrise,4).match(/2026-12-18T0[67]:/),U.localInput(day.sunrise,4));
assert.equal(U.weekday(Date.parse('2026-12-18T01:00Z'),place).name,'Thursday');assert.equal(U.weekday(Date.parse('2026-12-18T01:00Z'),place).beforeSunrise,true);
assert.equal(U.weekday(at,place,()=>({sunrise:null})),null);
let r=fixture({Sun:45,Moon:48,Mars:45.2,Jupiter:45.3,Venus:45.4,Mercury:45.5});
let n=U.planetaryNature(r);
for(const g of ['Jupiter','Venus','Mercury']){assert.equal(n.by[g].grade,'challenging');assert.ok(n.by[g].associated.includes('Mars'));}
assert.equal(n.phaseName,'Waxing');assert.equal(U.planetaryNature(fixture({Sun:90,Moon:48})).phaseName,'Waning');
assert.equal(U.planetaryNature(fixture()).by.Mercury.grade,'supportive');
assert.equal(U.planetaryNature({points:[pt('Sun',20),pt('Moon',50)]}).ready,false);
r=fixture();
const initial=evalR(r);assert.equal(initial.components.length,4);assert.equal(initial.stars.length,28);assert.equal(initial.birthComponents.length,5);assert.equal(initial.moon.rashi,'Taurus');assert.equal(initial.moon.navamsa,'Gemini');assert.equal(initial.panchanga.vara.name,'Friday');
assert.equal(initial.badFour,0);assert.equal(initial.rows.length,0); // occupancy is not Vedha
assert.equal(rule(initial,'Birth-relative Navatara exclusion').status,'blocked'); // Janma same birth Rohini
const ids=initial.components.map(a=>a.cell);r.allRays.find(x=>x.planet==='Mars').path=ids;
const four=evalR(r);assert.equal(four.badFour,4);assert.equal(rule(four,'Malefic Vedha on all four components').status,'blocked');assert.equal(four.status,'blocked');
assert.ok(four.components.every(x=>x.malefics.includes('Mars')));assert.ok(four.birthCount>=1);
r=fixture();r.allRays.find(x=>x.planet==='Saturn').frontPada={status:'calculated',targetIndex:r.points[1].index,targetPada:r.points[1].pada};
const exact=evalR(r);assert.equal(exact.exact.length,1);assert.ok(exact.components.find(x=>x.name==='Navamsa').malefics.includes('Saturn'));assert.equal(exact.components.find(x=>x.name==='Rashi').malefics.length,0);
r=fixture({Mars:278,Sun:10,Moon:285});let adj=evalR(r,{cycle:28,activity:'general'});
assert.ok(adj.stars.find(s=>s.star==='Abhijit').occupancies.some(o=>o.planet==='Mars'&&o.label==='Akrant'));
assert.ok(adj.stars.find(s=>s.star==='Uttara Ashadha').occupancies.some(o=>o.planet==='Mars'&&o.label==='Bhukta'));
assert.ok(adj.stars.find(s=>s.star==='Shravana').occupancies.some(o=>o.planet==='Mars'&&o.label==='Bhogya'));
r.allRays.find(x=>x.planet==='Saturn').path=[c('Shravana','nakshatra')];adj=evalR(r,{cycle:28,activity:'general'});assert.ok(adj.stars.find(s=>s.star==='Shravana').vedhaStates.includes('Dhoomit'));
assert.equal(rule(adj,'Current Moon star excluded').status,'blocked');assert.ok(adj.rules.every(q=>q.group==='SBC'));
assert.equal(evalR(r,{cycle:27}).stars.length,28);
r=fixture({Sun:90,Moon:48});const excl=evalR(r,{includeLunarSelf:false}),incl=evalR(r,{includeLunarSelf:true});assert.ok(!excl.stars.some(s=>s.occupancies.some(x=>x.planet==='Moon')));assert.ok(incl.stars.some(s=>s.occupancies.some(x=>x.planet==='Moon')));
r=fixture({Mars:150});assert.equal(rule(evalR(r),'No planets in houses 6, 8 or 12').status,'blocked');assert.equal(rule(evalR(r,{asc:{sid:310}}),'Aquarius ascendant excluded').status,'blocked');
const tue=Date.parse('2026-12-22T08:00Z');r=fixture({Sun:10,Moon:155});
assert.equal(E.tithiOf(10,155).withinPaksha,13);
assert.equal(rule(evalR(r,{at:tue}),'Tuesday excluded unless explicit Triyodashi exception').status,'blocked');
assert.equal(rule(evalR(r,{at:tue,allowTuesday:true}),'Tuesday excluded unless explicit Triyodashi exception').status,'conditional');
const badP={getKarana:()=>({name:'Vishti'}),getYoga:()=>({name:'Atiganda',nature:'bad'})};
r=fixture({Sun:0,Moon:2});assert.equal(rule(evalR(r,{panchang:badP,allowYoga:true}),'Adverse yoga excluded').status,'blocked');
r=fixture({Sun:0,Moon:4});assert.equal(rule(evalR(r,{panchang:badP,allowYoga:true}),'Adverse yoga excluded').status,'conditional');
assert.equal(rule(evalR(r,{panchang:badP}),'Adverse yoga excluded').status,'blocked');
assert.equal(rule(evalR(r,{panchang:badP}),'Vishti and four fixed Karanas excluded').status,'blocked');
r=fixture({Sun:0,Moon:38});assert.equal(rule(evalR(r),'Rikta tithi excluded').status,'blocked');
r=fixture({Sun:0,Moon:3});assert.equal(rule(evalR(r),'Vishti and four fixed Karanas excluded').status,'blocked');
r=fixture();r.points=r.points.filter(x=>x.planet!=='Mercury');assert.notEqual(evalR(r).status,'clear');
assert.equal(U.evaluate({}).status,'unknown');
assert.ok(UI.reportHTML(four).includes('4 / 4'));assert.equal([...UI.reportHTML(four).matchAll(/class="sbc-election-chart-cell /g)].length,81);assert.ok(UI.reportHTML(four).includes('Akrant'));assert.ok(UI.reportHTML(four).includes('same-pada'));assert.ok(UI.reportHTML(four).includes('Rule veto'));
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');assert.ok(html.indexOf('sarvatobhadra_muhurta.js')<html.indexOf('sarvatobhadra_muhurta_ui.js'));assert.ok(html.indexOf('sarvatobhadra_muhurta_ui.js')<html.indexOf('sarvatobhadra_extended_ui.js'));
console.log('AGENT24 MUHURTA PASS — location/UTC/sunrise, waxing/waning, same-pada override, four component Vedha, 28/27 adjacency & labels, business chart rules, exceptions and partial data.');
// Rendering/handler contract with no real browser: captures dynamic DOM and events.
class Node{
 constructor(attrs={},tag='div'){this.attrs=attrs;this.tag=tag;this.children=[];this.handlers={};this.dataset={sample:attrs['data-sample']};this.value=attrs.value||'';this.checked=false;this.isConnected=true;this._html='';}
 set innerHTML(h){this._html=h;this.children=[];for(const m of h.matchAll(/<(select|div|button|input|section)\b([^>]*\bdata-(?:election|sample)="[^"]+"[^>]*)>/g)){const a=Object.fromEntries([...m[2].matchAll(/([\w-]+)="([^"]*)"/g)].map(x=>[x[1],x[2]])),child=new Node(a,m[1]);if(m[1]==='select'){const opts=h.slice(m.index+m[0].length).split('</select>')[0];child.value=(opts.match(/<option value="([^"]*)" selected>/)||opts.match(/<option value="([^"]*)"/))?.[1]||'';}this.children.push(child);}}
 get innerHTML(){return this._html;}set textContent(x){this.innerHTML=x;}get textContent(){return this._html;}
 addEventListener(e,f){(this.handlers[e]??=[]).push(f);}async fire(e){for(const fn of this.handlers[e]||[])await fn();}
 querySelectorAll(s){const m=/^\[([^=\]]+)(?:="([^"]+)")?\]$/.exec(s);return this.children.flatMap(c=>[...(Object.hasOwn(c.attrs,m[1])&&(m[2]===undefined||c.attrs[m[1]]===m[2])?[c]:[]),...c.querySelectorAll(s)]);}
 querySelector(s){return this.querySelectorAll(s)[0]||null;}
}
(async()=>{
 global.computeAsc=()=>({sid:15});const node=new Node(),date=new Date(at),report=fixture(),ctx={birth:{lat:19.076,lon:72.8777,utcOff:5.5,ayan:'lahiri'}};
 UI.mount(node,{date,ctx,report,evaluate:async()=>report});
 const $=k=>node.querySelector('[data-election="'+k+'"]');await new Promise(r=>setTimeout(r,0));assert.ok($('result').innerHTML.includes('Four event components'));
 $('preset').value='birth';await $('preset').fire('change');assert.equal(Number($('offset').value),5.5);assert.equal($('at').value,'2026-12-18T13:30');await $('run').fire('click');assert.ok($('result').innerHTML.includes('13:30'));
 $('range').value='24';$('step').value='120';await $('scan').fire('click');assert.ok($('timeline').innerHTML.includes('12 samples'));assert.equal(node.querySelectorAll('[data-sample]').length,12);
 $('filter').value='blocked';await $('filter').fire('change');assert.ok(node.querySelectorAll('[data-sample]').length>0);await node.querySelectorAll('[data-sample]')[0].fire('click');assert.ok($('result').innerHTML.includes('Rule-by-rule checklist'));
 await $('cancel').fire('click');assert.equal($('timeline').innerHTML,'');
 console.log('AGENT24 MUHURTA UI CONTRACT PASS — evaluation, location preserve instant, scan, filter, inspect and cancel.');
})().catch(e=>{console.error(e);process.exitCode=1;});
