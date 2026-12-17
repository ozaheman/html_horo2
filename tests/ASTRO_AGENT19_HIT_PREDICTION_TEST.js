'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm'),root=path.join(__dirname,'..');
const E=require('../src/predictions/analysis/hit_astrology.js'),UI=require('../src/predictions/ui/hit_astrology_ui.js');
const date=new Date('2026-12-18T08:00:00Z'),PL=E.PLANETS;
const natal=Object.fromEntries(PL.map((p,i)=>[p,{sid:i*36,house:99,sn:99}]));
const transit=Object.fromEntries(PL.map((p,i)=>[p,{sid:(i*36+358)%360,house:99,sn:99}]));
natal.Uranus={sid:10};transit.Uranus={sid:10};natal.Pluto={sid:200}; // old engine crashed on these or missing transit.
const asc={sid:60,sn:11},options={dasha:[{level:'MD',lord:'Sun'},{level:'AD',lord:'Moon'}],profile:'<img src=x onerror=alert(1)>'};
const a=E.analyze(natal,asc,transit,date,options);
assert.equal(a.planets.length,9);assert.equal(a.houses.length,12);assert.equal(a.areas.length,8);assert.equal(a.ascSign,'Gemini');assert.equal(a.complete,true);
assert.ok(a.hits.every(x=>PL.includes(x.transitPlanet)&&PL.includes(x.natalPlanet)&&x.houseHit>=1&&x.houseHit<=12));
const sun=a.hits.find(x=>x.transitPlanet==='Sun'&&x.natalPlanet==='Sun');assert.equal(sun.orb,2);assert.equal(sun.score,2);assert.equal(sun.houseHit,11);assert.equal(sun.transitHouse,10);assert.deepEqual(sun.dasha,['MD Sun']);
assert.equal(a.overall.score,a.hits.reduce((s,h)=>s+h.score,0));assert.equal(a.overall.count,a.hits.length);
assert.equal(a.houses.reduce((s,h)=>s+h.score,0),a.overall.score);
assert.equal(a.overall.grade,'mixed');assert.ok(a.overall.supportive&&a.overall.challenging);
const html=E.render(a);assert.ok(html.includes('9 × 9')&&html.includes('Life-area predictions')&&html.includes('MD Sun / AD Moon')&&html.includes('Vastu correspondence'));
assert.ok(!html.includes('<img src=x'));assert.ok(!html.includes('undefined'));assert.ok(html.includes('&lt;img'));
const partial=E.analyze(natal,asc,{Sun:{sid:5}},date);
assert.equal(partial.overall.grade,'undetermined');assert.ok(partial.missing.includes('Transit Moon'));assert.ok(partial.areas.every(x=>x.grade==='undetermined'));assert.ok(E.render(partial).includes('Missing longitude'));
assert.throws(()=>E.analyze(natal,{sn:1},transit,date),/ascendant/);
assert.throws(()=>E.analyze(natal,asc,transit,'not a date'),/date/);
const separated=Object.fromEntries(PL.map(p=>[p,{sid:45}]));const neutral=E.analyze(Object.fromEntries(PL.map(p=>[p,{sid:0}])),asc,separated,date);
assert.equal(neutral.overall.grade,'neutral');assert.equal(neutral.overall.count,0);
assert.equal(E.summarizeSamples([a,partial]).overall.grade,'undetermined');
assert.equal(UI.parseInstant('2026-12-18T12:00',4),+date);assert.throws(()=>UI.parseInstant('2026-02-30T12:00',4),/calendar/);assert.throws(()=>UI.parseInstant('2026-12-18T12:00',15),/offset/);
// Worker isolation — no ASTRO_CONSTANTS, outer planets present and missing outer transit.
const contexts={console,Date,Math,Number,String,Array,Object,Set,Map,JSON};contexts.window=contexts.self=contexts.globalThis=contexts;let messages=[];
contexts.postMessage=m=>messages.push(m);
vm.createContext(contexts);contexts.importScripts=(...files)=>files.forEach(f=>vm.runInContext(fs.readFileSync(path.resolve(root,'src/predictions/ui',f),'utf8'),contexts));
vm.runInContext(fs.readFileSync(path.join(root,'src/predictions/ui/panel_worker.js'),'utf8'),contexts);
contexts.onmessage({data:{action:'hit_astrology',payload:{natalPlanets:natal,ascendant:asc,transitPlanets:transit,currentDate:date,options}}});
assert.equal(messages[0].action,'hit_astrology_done');assert.ok(messages[0].html.includes('9 × 9')&&messages[0].html.includes('Conjunction'));
assert.ok(!contexts.ASTRO_CONSTANTS);
// DOM-level controller logic with mock event targets; not a browser visual test.
class Element{
 constructor(){this.value='';this.style={};this.disabled=false;this.innerHTML='';this.textContent='';this.handlers={};}
 addEventListener(k,f){this.handlers[k]=f;}
 replaceChildren(){this.innerHTML='';}
 fire(k='click'){return this.handlers[k]();}
}
(async()=>{
 const markup=fs.readFileSync(path.join(root,'index.html'),'utf8');const ids=['hitPanel','hitContent','hitStatus','btnGenerateHitReport','hitCancel','hitExport','hitDateTime','hitUtcOffset','hitMode','hitNow','hitChartDate','btnHitAstrology','closeHit'];
 const el=Object.fromEntries(ids.map(id=>{assert.equal((markup.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id);return[id,new Element()];}));
 let key='A',fail=false;const controller=UI.mount({doc:{getElementById:id=>el[id]},getContext:()=>{if(fail)throw Error('Calculation unavailable');return {natal,asc,meta:{profile:'Test profile'}};},getTransit:()=>transit,getDasha:()=>options.dasha,getKey:()=>key,getChartDate:()=>date});
 await el.btnHitAstrology.fire();assert.ok(el.hitContent.innerHTML.includes('Life-area predictions'));assert.equal(el.hitExport.disabled,false);assert.equal(controller.getReport().selected.at,+date);
 el.hitUtcOffset.value='4';el.hitDateTime.value='2026-12-18T12:00';el.hitMode.value='daily';el.hitMode.fire('change');assert.equal(el.hitContent.innerHTML,'');assert.equal(el.hitExport.disabled,true);
 await el.btnGenerateHitReport.fire();const r=controller.getReport();assert.equal(r.samples.length,24);assert.equal(r.samples[0].at,Date.parse('2026-12-17T20:00Z'));assert.equal(r.samples[23].at-r.samples[0].at,23*3600000);assert.ok(el.hitContent.innerHTML.includes('Daily HIT prediction'));
 key='B';controller.invalidateIfChanged();assert.equal(controller.getReport(),null);assert.ok(el.hitStatus.textContent.includes('changed'));
 const running=controller.generate();el.hitCancel.fire();await running;assert.equal(controller.getReport(),null);assert.equal(el.hitStatus.textContent,'Calculation cancelled.');
 fail=true;await controller.generate();assert.ok(el.hitStatus.textContent.includes('Calculation unavailable'));assert.equal(el.btnGenerateHitReport.disabled,false);
 el.closeHit.fire();assert.equal(el.hitPanel.style.transform,'translateX(100%)');
 console.log('AGENT 19 HIT PASS: nine-planet matrix without worker constants, outer-planet exclusion, wraparound, actual D1 houses, mixed and unknown vs neutral, escaped content, worker compatibility, UI open/generate/daily/cancel/stale/error/close.');
})().catch(e=>{console.error(e);process.exitCode=1});
