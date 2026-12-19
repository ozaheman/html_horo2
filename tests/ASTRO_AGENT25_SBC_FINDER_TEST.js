'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');global.window=global;
require('../src/core/panchang_engine.js');require('../src/core/upagraha_engine.js');require('../src/core/sarvatobhadra_engine.js');require('../src/core/sarvatobhadra_daily_market.js');require('../src/core/sarvatobhadra_extended.js');require('../src/core/sarvatobhadra_muhurta.js');require('../src/predictions/ui/sarvatobhadra_chart_ui.js');require('../src/core/sarvatobhadra_finder.js');require('../src/predictions/ui/sarvatobhadra_finder_ui.js');
const E=global.SARVATOBHADRA_ENGINE,F=global.SBC_MUHURTA_FINDER,U=global.SBC_MUHURTA_RULES,UI=global.SBC_MUHURTA_FINDER_UI;
const G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],at=Date.parse('2027-06-02T08:00Z'),place={lat:25.2048,lon:55.2708,offset:4};
const cell=(name,type)=>E.cells.find(c=>c.label===name&&c.type===type).id;
const positions={Sun:40,Moon:12,Mars:271,Mercury:75,Jupiter:165,Venus:195,Saturn:235,Rahu:265,Ketu:345};
function fixture(coords={},moonBirth=110){
 const tr=Object.fromEntries(G.map(p=>[p,{sid:({...positions,...coords})[p],speed:p==='Mars'?-.6:p==='Mercury'?2:p==='Rahu'||p==='Ketu'?-.05:.2}]));
 const natal={...tr,Moon:{sid:moonBirth,speed:1}};
 return E.evaluate({natal,transits:tr,asc:{sid:20},dasha:[],options:{motion:'rau',nature:'rau',anchorBasis:'birth'}});
}
const name=F.nameMatches('He');assert.equal(name.length,1);assert.equal(F.nameMatches('हे')[0].key,name[0].key);assert.equal(name[0].star,'Pushya');assert.equal(name[0].pada,2);assert.equal(name[0].rashi,'Cancer');assert.equal(name[0].swara,'6:6');assert.equal(name[0].akshara,'1:5');assert.equal(F.candidates.length,108);
const r=fixture(),report=F.motionReport(r,'requested');assert.strictEqual(F.motionReport(r,'main'),r);
for(const [p,dir] of [['Sun','Front'],['Moon','Front'],['Rahu','Dakshina'],['Ketu','Dakshina'],['Mars','Dakshina'],['Mercury','Vama']])assert.deepEqual(report.points.find(x=>x.planet===p).dirs,[dir]);
assert.ok(report.allRays.every(x=>x.path.length&&x.path.every(id=>E.cells.some(c=>c.id===id))));
assert.equal(F.strength({planet:'Mars',sid:271,speed:-1},'challenging'),3);assert.equal(F.strength({planet:'Saturn',sid:50,speed:-1},'challenging'),2);assert.equal(F.strength({planet:'Mars',sid:271,speed:-1},'supportive'),1);
const ascAt=t=>({sid:((t/60000)%360+360)%360}),cache=new Map();
const day=F.timePoints(at,place,ascAt,{cache});assert.equal(day.status,'calculated');assert.equal(day.points.length,3);assert.equal(day.points.filter(x=>x.selected).length,2);assert.ok(day.day);assert.strictEqual(F.timePoints(at+60000,place,ascAt,{cache}),day);
const night=F.timePoints(Date.parse('2027-06-02T00:00Z'),place,ascAt,{cache});assert.equal(night.status,'calculated');assert.equal(night.day,false);assert.ok(night.start<night.end);
assert.equal(F.timePoints(at,place,ascAt,{sunriseProvider:()=>({sunrise:null,sunset:null})}).status,'unknown');
const args={report:r,at,place,asc:{sid:10},ascAt,nameBasis:'manual',nameKey:name[0].key,cache};const a=F.assess({...args,event:'business'});
assert.equal(a.pillars.length,10);assert.equal(a.sensitive.length,6);assert.equal(a.sensitive.find(x=>x.offset===25).role,'Manas (25)');assert.equal(a.name.star,'Pushya');assert.equal(a.janmaStar,r.moon.name);assert.equal(a.tara.count,(r.points.find(p=>p.planet==='Moon').index-r.moon.index+27)%27+1);
assert.equal(a.nameTara.count,(r.points.find(p=>p.planet==='Moon').index-name[0].index+27)%27+1);assert.equal(a.latta.length,9);assert.equal(a.solar.length,8);assert.equal(a.timed.points.length,3);assert.equal(a.pillars.find(x=>x.role==='Event Vara').cell,cell('Bhadra','tithi'));
assert.ok(a.checks.some(x=>x.group==='Lagna'));
const m=F.assess({...args,event:'medical'});assert.equal(m.status,'observation');assert.equal(m.medical,true);assert.equal(m.checks.length,0);assert.ok(!m.intensity);assert.ok(UI.reportHTML(m).includes('clinician'));
const tr=F.assess({...args,event:'travel',at:Date.parse('2027-06-02T03:00Z'),direction:'north'});assert.equal(tr.checks.find(x=>x.label.includes('Dishashoola')).status,'blocked');
const mar=F.assess({...args,event:'marriage'});assert.ok(mar.checks.some(x=>x.group==='Marriage'));assert.ok(!mar.checks.some(x=>x.group==='Lagna'));
const unknown=F.assess({...args,janmaBasis:'unknown',nameBasis:'unknown'});assert.equal(unknown.janmaStar,null);assert.ok(unknown.sensitive.every(x=>x.status==='unknown'));assert.notEqual(unknown.status,'clear');
const manual=F.assess({...args,janmaBasis:'manual',janmaIndex:0});assert.equal(manual.janmaStar,'Ashwini');
assert.equal(F.samplePlan({from:'2027-06-02',to:'2027-06-02',offset:4,step:30}).times.length,48);assert.equal(F.samplePlan({from:'2027-06-02',to:'2027-06-08',offset:4,step:60}).times.length,168);assert.ok(F.samplePlan({from:'2027-06-02',to:'2027-07-02',offset:4,step:15}).error);assert.ok(F.samplePlan({from:'2027-02-30',to:'2027-02-30',offset:4}).error);
const fake=(status,at,adverse=0,support=0,cond=[])=>({event:'business',status,at,intensity:{adverse,support},conditional:cond,moon:{name:'A'},panchanga:{tithi:{number:1}}});
const sum=F.summarize([fake('blocked',0),fake('unknown',1),fake('conditional',2,0,0,[{}]),fake('clear',4,0,1),fake('clear',3,0,2)],'business');assert.deepEqual(sum.candidates.map(x=>x.at),[3,4,2]);assert.equal(sum.counts.blocked,1);
const h=UI.reportHTML(a);assert.equal([...h.matchAll(/class="sbc-finder-cell /g)].length,81);assert.ok(h.includes('Gulika and Mandi'));assert.ok(h.includes('Pushya P2'));
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');assert.ok(html.indexOf('sarvatobhadra_finder.js')<html.indexOf('sarvatobhadra_finder_ui.js'));assert.ok(html.indexOf('sarvatobhadra_finder_ui.js')<html.indexOf('sarvatobhadra_extended_ui.js'));
console.log('AGENT25 FINDER PASS — 108 sounds, He/Pushya correction, direction variants, intensity, event local Upagrahas, protected roles, six sensitive stars, name/Janma separation, event rules, medical observations, bounded search and sorting.');
// Minimal DOM contract for event/date modes, example, result inspection and cancellation.
class Node{
 constructor(attrs={},tag='div'){this.attrs=attrs;this.tag=tag;this.children=[];this.handlers={};this.dataset={findAt:attrs['data-find-at'],findEvent:attrs['data-find-event']};this.value=attrs.value||'';this.checked=false;this.isConnected=true;this._html='';}
 set innerHTML(h){this._html=h;this.children=[];for(const m of h.matchAll(/<(select|div|button|input|section|label)\b([^>]*\bdata-(?:finder|find-at)="[^"]+"[^>]*)>/g)){const a=Object.fromEntries([...m[2].matchAll(/([\w-]+)="([^"]*)"/g)].map(x=>[x[1],x[2]])),child=new Node(a,m[1]);if(m[1]==='select'){const o=h.slice(m.index+m[0].length).split('</select>')[0];child.value=(o.match(/<option value="([^"]*)" selected>/)||o.match(/<option value="([^"]*)"/))?.[1]||'';}this.children.push(child);}}
 get innerHTML(){return this._html;}set textContent(x){this.innerHTML=x;}get textContent(){return this._html;}
 addEventListener(e,f){(this.handlers[e]??=[]).push(f);}async fire(e){for(const fn of this.handlers[e]||[])await fn();}
 querySelectorAll(s){const m=/^\[([^=\]]+)(?:="([^"]+)")?\]$/.exec(s);return this.children.flatMap(c=>[...(Object.hasOwn(c.attrs,m[1])&&(m[2]===undefined||c.attrs[m[1]]===m[2])?[c]:[]),...c.querySelectorAll(s)]);}
 querySelector(s){return this.querySelectorAll(s)[0]||null;}
}
(async()=>{
 global.computeAsc=(jd)=>({sid:((jd*360)%360+360)%360});const node=new Node(),ctx={birth:{lat:19.076,lon:72.8777,utcOff:5.5,ayan:'lahiri'},asc:{sid:40}};
 let count=0;UI.mount(node,{date:new Date(at),ctx,report:r,evaluate:async()=>{count++;return r;}});
 const $=k=>node.querySelector('[data-finder="'+k+'"]');
 await $('example').fire('click');assert.equal($('mode').value,'date');assert.equal($('from').value,'2027-06-02');assert.equal($('nameKey').value,name[0].key);assert.ok($('nameHint').textContent.includes('Pushya'));
 $('step').value='240';await $('run').fire('click');assert.ok($('summary').innerHTML.includes('6 sampled instants'));assert.equal($('rows').querySelectorAll('[data-find-at]').length,24);assert.ok(count<=6);assert.ok($('rows').innerHTML.includes('Bad Muhurta'));assert.ok($('summary').innerHTML.includes('Good Muhurta'));assert.ok($('rows').innerHTML.includes('Vedha nature'));
 const medical=$('rows').querySelectorAll('[data-find-at]').find(x=>x.dataset.findEvent==='medical');await medical.fire('click');await new Promise(r=>setTimeout(r,0));assert.ok($('detail').innerHTML.includes('clinician'));assert.ok(!$('detail').innerHTML.includes('Event-specific verdict'));
 const business=$('rows').querySelectorAll('[data-find-at]').find(x=>x.dataset.findEvent==='business');await business.fire('click');await new Promise(r=>setTimeout(r,0));assert.ok($('detail').innerHTML.includes('Protected Panchanga'));assert.ok($('detail').innerHTML.includes('Not good for Business launch'));assert.ok($('detail').innerHTML.includes('sbc-verdict-card'));assert.ok($('detail').innerHTML.includes('Travel departure'));
 $('mode').value='event';await $('mode').fire('change');$('event').value='marriage';$('to').value='2027-06-03';await $('run').fire('click');assert.ok($('summary').innerHTML.includes('12 sampled instants'));assert.equal($('rows').querySelectorAll('[data-find-at]').length,12);assert.ok($('rows').innerHTML.includes('Other evaluated events'));assert.ok($('rows').innerHTML.includes('Business launch'));assert.ok($('rows').innerHTML.includes('No other tested event fully passes'));
 // Agent 27: select house activities, automatically scan, inspect house detail and alternate filters.
 await $('mode').fire('change');$('mode').value='houses';await $('mode').fire('change');
 assert.ok(!$('housePanel').hidden);assert.ok($('activity-h4_property').checked&&$('activity-h7_business').checked&&$('activity-h10_career').checked);
 $('to').value='2027-06-03';const before=count;await $('run').fire('click');
 assert.ok(count-before<=12);assert.ok($('summary').innerHTML.includes('H4 · Property / home entry'));assert.ok($('summary').innerHTML.includes('H7 · Business launch'));assert.ok($('summary').innerHTML.includes('H10 · Career / joining a job'));assert.ok($('summary').innerHTML.includes('Common time for all selected'));
 $('filter').value='all';await $('filter').fire('change');assert.equal($('rows').querySelectorAll('[data-find-at]').length,36);
 $('activityFilter').value='h4_property';await $('activityFilter').fire('change');assert.equal($('rows').querySelectorAll('[data-find-at]').length,12);
 await $('rows').querySelectorAll('[data-find-at]')[0].fire('click');await new Promise(r=>setTimeout(r,0));assert.ok($('detail').innerHTML.includes('Natal sign / lord'));assert.ok($('detail').innerHTML.includes('House ranking weight'));
 await $('houseClear').fire('click');await $('run').fire('click');assert.ok($('status').textContent.includes('Select at least one'));
 await $('housePreset').fire('click');assert.ok($('activity-h7_business').checked);
 await $('cancel').fire('click');assert.equal($('results').innerHTML,'');
 console.log('AGENT25 UI CONTRACT PASS — example, 4-event date comparison, one ephemeris snapshot per instant, business/medical details, date-range search and cancellation.');
})().catch(e=>{console.error(e);process.exitCode=1;});
