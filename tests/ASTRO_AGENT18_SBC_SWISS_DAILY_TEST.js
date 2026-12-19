'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
function extract(name){let i=source.indexOf('function '+name+'('),b=source.indexOf('{',i),d=0,q=null,e=false;
 // computeAll's default argument does not contain an object expression.
 for(let k=b;k<source.length;k++){const c=source[k];if(q){if(e)e=false;else if(c==='\\')e=true;else if(c===q)q=null;continue;}if(['"',"'","`"].includes(c)){q=c;continue;}if(c==='{')d++;if(c==='}'&&--d===0)return source.slice(i,k+1);}
 throw Error('missing '+name);}
const names=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],signs=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
(async()=>{
 const {default:SwissEph}=await import(pathToFileURL(path.join(dir,'src/core/swisseph.js')).href);
 const swe=new SwissEph();await swe.initSwissEph();
 global.window=global;global.document={getElementById:()=>null,createElement:()=>({}),head:{appendChild(){}}};global.swe=swe;global.sweLoaded=true;global.NODE_MODE='mean';
 const globals=`const RAD=Math.PI/180,DEG=180/Math.PI; const SIGNS=${JSON.stringify(signs)}; const PFNS=Object.fromEntries(${JSON.stringify(names)}.map(p=>[p,()=>{throw Error('Unexpected fallback')}]));
 const norm360=n=>((n%360)+360)%360,cosD=n=>Math.cos(n*RAD),sinD=n=>Math.sin(n*RAD);
 ${source.slice(source.indexOf('const AYANAMSA_TABLE ='),source.indexOf('const AYANAMSA_TABLE =')+source.slice(source.indexOf('const AYANAMSA_TABLE =')).indexOf('};')+2)}
 ${source.match(/const SWE_PDB = \{[^\n]+\};/)[0]}
 ${source.match(/const VORD = \[[^\n]+\];/)[0]}${source.match(/const VYRS = \{[^\n]+\};/)[0]}
 ${['getAyanamsa','toSid','jd','calcAscendant','tanD','divLon','isRetrograde','computeAll','computeAsc','birthJD','buildVimsh','getMoonNakLord','getKPLords'].map(extract).join('\n')}
 return {computeAll,computeAsc,birthJD,buildVimsh,getMoonNakLord,VYRS,getAyanamsa,getKPLords,divLon,jd,norm360};`;
 const f=new Function(globals)();Object.assign(global,f);
 require('../src/core/constant.js');require('../src/features/ashtakvarga/ashtakvarga_core.js');require('../src/core/jyotish_shared_engine.js');require('../src/core/sarvatobhadra_engine.js');require('../src/core/sarvatobhadra_refinement.js');require('../src/core/sarvatobhadra_boundaries.js');require('../src/predictions/kp/KP_placidus.js');require('../src/predictions/kp/KP_prediction.js');require('../src/predictions/kp/KP_prediction_13.js');require('../src/predictions/kp/KP_prediction_15_significators_timing.js');require('../src/core/sarvatobhadra_kp_bridge.js');require('../src/core/sarvatobhadra_daily_market.js');require('../src/predictions/ui/sarvatobhadra_daily_ui.js');require('../src/predictions/ui/sarvatobhadra_ui.js');

 const UI=global.SBC_UI,R=global.SBC_REFINEMENT,now=new Date('2026-12-17T18:00:00Z');
 const primary={name:'Native reference',date:new Date(1977,9,7,23,45),lat:19.076,lon:72.8777,utcOff:5.5,city:'Mumbai',ayan:'lahiri',ephem:'swiss'};
 const partner={name:'Partner reference',date:'1981-09-18',time:'01:20',lat:19.076,lon:72.8777,utcOff:5.5,city:'Mumbai',ayan:'lahiri',ephem:'swiss'};
 const activate=b=>{global.BIRTH=b;const natal=f.computeAll(f.birthJD(),b.ayan,1,b.ephem),moon=f.getMoonNakLord(natal.Moon.sid);global.VIMSH=f.buildVimsh(b.date,moon.lord,moon.elapsed,f.VYRS[moon.lord]);};
 activate(primary);const primaryTree=global.VIMSH,native=UI.natalContext(),pc=UI.partnerContext(partner);
 const nativeReport=UI.evaluateAt(now,native,{}),partnerReport=UI.evaluatePartnerAt(now,pc,{});
 // Agent 29 Swiss integration: D1 input and independently exposed production D9/D10.
 const NH=require('../src/predictions/analysis/natal_house_synthesis.js');
 const synthesis=NH.evaluate({asc:native.asc,planets:native.natal},{dasha:nativeReport.dasha});
 assert.equal(synthesis.status,'calculated');assert.equal(synthesis.asc,2);assert.equal(synthesis.houses.length,12);
 for(const d of [9,10]){
   const production=f.computeAll(native.birthJD,primary.ayan,d,'swiss'),asc=f.computeAsc(native.birthJD,primary.lat,primary.lon,primary.utcOff,primary.ayan,d);
   assert.equal(synthesis.charts[d].asc,asc.sn);
   for(const g of names)assert.equal(synthesis.charts[d].planets[g].sign,production[g].sn);
 }
 // Validate projections for every planet/house directly against D1 Lagna.
 for(const h of synthesis.houses)for(const d of [9,10]){
   const projected=h.layers.find(x=>x.overlay&&x.div===d);
   assert.deepEqual(projected.primary.occupants,names.filter(g=>((synthesis.charts[d].planets[g].sign-synthesis.asc+12)%12)+1===h.house));
 }
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT29_NATAL_HOUSE_SWISS.json'),JSON.stringify(synthesis,null,2)+'\n');
 // Agent30: real Swiss annual chart, both annual sequences, and KP date table.
 require('../src/predictions/kp/KP_prediction_12.js');
 require('../src/predictions/timing/varshaphala.js');
 const KR=require('../src/predictions/analysis/kundli_report.js');
 const V=global.VARSHAPHALA,oldBP=global.BIRTH_PLANETS,oldBA=global.BIRTH_ASC;
 global.BIRTH_PLANETS=native.natal;global.BIRTH_ASC=native.asc;
 const natD1={planets:native.natal,asc:native.asc};
 const kpDates=KR.kpReport(natD1,{at:Math.round((native.birthJD-2440587.5)*86400000),reference:+now,offset:primary.utcOff});
 assert.equal(kpDates.status,'calculated');assert.equal(kpDates.roles.Sun.length,5);assert.ok(kpDates.mds.length>=9);
 const annual=V.castAnnualChart(2054);assert.ok(annual);const nextAnnual=V.findSolarReturn(2055,annual.natalSunSid,primary);assert.ok(nextAnnual);
 assert.ok(Math.abs(annual.solarResidual)<.00001&&Math.abs(nextAnnual.residual)<.00001);
 const aMudda=KR.annualPeriods(annual,nextAnnual.jd,'mudda'),aMoon=KR.annualPeriods(annual,nextAnnual.jd,'annual-moon');
 assert.equal(aMudda.length,9);assert.ok(aMoon.length===9||aMoon.length===10);
 assert.ok(Math.abs(aMudda.at(-1).end-aMoon.at(-1).end)<1);assert.ok(KR.longitudeRows(annual).some(r=>r.planet==='Muntha'));
 const report={profile:'Reference native',natal:KR.narrative(natD1,nativeReport.dasha),kp:{...kpDates,mds:kpDates.mds.map(m=>({...m,ads:m.ads.map(({pds,...a})=>a)}))},annual:{year:annual.year,age:annual.age,solarResidual:annual.solarResidual,startJD:annual.varshapraveshJD,endJD:nextAnnual.jd,muntha:annual.muntha,yearLord:annual.yearLord,longitudeRows:KR.longitudeRows(annual),mudda:aMudda,annualMoon:aMoon}};
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT30_KUNDLI_REPORT_SWISS.json'),JSON.stringify(report,null,2)+'\n');
 // Self-contained reference HTML for offline review, not the sample PDF's text or layout.
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT30_KUNDLI_REPORT_PREVIEW.html'),'<!doctype html><html><head><meta charset="UTF-8"><title>Reference Kundli report</title><style>body{font:15px system-ui,sans-serif;color:#1f2937;max-width:1150px;margin:auto;padding:20px;line-height:1.55}h2{color:#1d4ed8}details{border:1px solid #d1d5db;border-radius:8px;padding:8px;margin:6px 0}table{border-collapse:collapse}td,th{border-bottom:1px solid #ddd;padding:6px;text-align:left;font-size:12px}summary{cursor:pointer}section{margin:24px 0}</style></head><body><h1>Reference Kundli report</h1><p>Traditional symbolic example; personal chart evidence, not validated predictions.</p>'+KR.narrativeHTML(report.natal)+KR.kpHTML(kpDates)+KR.annualHTML(annual,nextAnnual.jd,primary.utcOff,+now)+'</body></html>');
 // Agent31: actual Swiss KP cusps, planet promises, exact selected-range timing
 // and the two reformatted render paths, without using historical life outcomes.
 const kpPromise=KR.kpPromiseReport(natD1,{at:Math.round((native.birthJD-2440587.5)*86400000),reference:+now,end:+now+5*365.25*86400000,offset:primary.utcOff});
 assert.equal(kpPromise.status,'calculated');assert.equal(kpPromise.events.length,13);assert.equal(kpPromise.periods.length,3);
 assert.ok(kpPromise.events.find(e=>e.name==='Business and clients').promise.guide?.cusp===10);
 assert.ok(kpPromise.events.every(e=>e.promise.matched||!e.windows.length));
 assert.ok(kpPromise.events.flatMap(e=>e.windows).every(w=>w.start>=kpPromise.reference&&w.end<=kpPromise.end&&w.start<w.end));
 const fmtHtml=NH.render(synthesis),kpHtml=KR.narrativeHTML(report.natal,kpPromise);
 assert.ok(fmtHtml.includes('12-house evidence matrix'));assert.ok(kpHtml.includes('Existing KP15 promise cross-check'));assert.ok(kpHtml.includes('SSL result'));
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT31_KP_PROMISE_SWISS.json'),JSON.stringify(kpPromise,null,2)+'\n');
 const css=fs.readFileSync(path.join(dir,'assets/css/main.css'),'utf8').split('/* Agent 31: Unified Life-Area Evidence.')[1];
 const binding=fs.readFileSync(path.join(dir,'src/predictions/analysis/natal_house_synthesis.js'),'utf8');
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT31_LIFE_AREA_KP_PREVIEW.html'),'<!doctype html><html lang="en" class="readable"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Life-area evidence and KP timing preview</title><style>*{box-sizing:border-box}body{margin:0;background:#0b101a;color:#e7eaf1;font:14px system-ui,sans-serif}html.readable body{background:#eef2f7;color:#182435}main{max-width:1220px;margin:auto;padding:16px}h1{font-size:22px;margin:0 0 8px}.preview-nav{display:flex;flex-wrap:wrap;gap:7px;margin:12px 0 16px}.preview-nav button{font:inherit;padding:8px 10px;border:1px solid #64748b;border-radius:6px;color:inherit;background:transparent;cursor:pointer}.preview-nav button[aria-pressed="true"]{background:#334155;color:white}[hidden]{display:none!important}/* Agent 31: Unified Life-Area Evidence.'+css+'</style></head><body><main id="preview"><h1>Life-area evidence &amp; KP timing</h1><p>Reference chart · live report structure with calculated Swiss Ephemeris fixture data. Symbolic chart evidence, not an actual event forecast.</p><nav class="preview-nav" aria-label="Preview view"><button data-view="houses" aria-pressed="true">Unified 12 Houses</button><button data-view="kp" aria-pressed="false">Natal Kundli + KP</button><button id="theme">Switch light / dark</button></nav><div id="houses">'+fmtHtml+'</div><div id="kp" hidden>'+kpHtml+'</div></main><script>'+binding+'\nNATAL_HOUSE_SYNTHESIS.bind(document.getElementById("preview"));document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("[data-view]").forEach(x=>{x.setAttribute("aria-pressed",String(x===b));document.getElementById(x.dataset.view).hidden=x!==b;});}));document.getElementById("theme").addEventListener("click",()=>document.documentElement.classList.toggle("readable"));</script></body></html>');
 // Agent32: actual Swiss transit snapshots and containing solar-return year,
 // using the prior KP promise/MD/AD/PD candidate windows, with bounded work.
 const I=require('../src/predictions/analysis/integrated_event_timing.js');
 const before=Date.now(),integrated=await I.evaluate(kpPromise,natD1,{birth:primary,screen:synthesis,yieldUI:async()=>{}});
 assert.equal(integrated.status,'calculated');assert.equal(integrated.source,'Swiss Ephemeris');
 assert.ok(integrated.samples>0&&integrated.samples<=120&&integrated.transitCalls<=121);
 assert.equal(integrated.events.length,13);
 for(const e of integrated.events){
   assert.ok(e.transit.rows.length===4);assert.equal(e.annual.year,2026);
   assert.ok(e.annual.start<=kpPromise.reference&&kpPromise.reference<e.annual.end);
   const actual=f.computeAll(kpPromise.reference/86400000+2440587.5,primary.ayan,1,primary.ephem);
   for(const p of e.transit.rows)assert.ok(Math.abs(p.sid-actual[p.planet].sid)<1e-8);
   if(!e.promise.matched)assert.equal(e.checked,0);
   for(const c of e.candidates){
     assert.ok(c.at>=kpPromise.reference&&c.at<kpPromise.end&&c.at>=c.windowStart&&c.at<c.windowEnd);
     assert.ok(c.transit.matched&&c.summary.qualified);
     const raw=f.computeAll(c.at/86400000+2440587.5,primary.ayan,1,primary.ephem);
     for(const p of c.transit.rows)assert.ok(Math.abs(p.sid-raw[p.planet].sid)<1e-8);
     if(c.annual.status!=='undetermined')assert.ok(c.annual.start<=c.at&&c.at<c.annual.end);
   }
 }
 integrated.elapsedMs=Date.now()-before;
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT32_INTEGRATED_TIMING_SWISS.json'),JSON.stringify(integrated,null,2)+'\n');
 const integratedHtml=I.render(integrated);
 assert.ok(integratedHtml.includes('Integrated Event Timing')&&integratedHtml.includes('Annual Mudda')&&integratedHtml.includes('sampled trigger dates'));
 const previewCss=fs.readFileSync(path.join(dir,'assets/css/main.css'),'utf8').split('/* Agent 31: Unified Life-Area Evidence.')[1];
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT32_INTEGRATED_TIMING_PREVIEW.html'),'<!doctype html><html lang="en" class="readable"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Integrated event timing preview</title><style>*{box-sizing:border-box}body{margin:0;background:#0b101a;color:#e7eaf1;font:14px system-ui,sans-serif}html.readable body{background:#eef2f7;color:#182435}main{max-width:1220px;margin:auto;padding:16px}.preview-top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 12px}.preview-top p{margin:0;max-width:75ch}.preview-top button{font:inherit;padding:8px 10px;border:1px solid #64748b;border-radius:6px;color:inherit;background:transparent;cursor:pointer}/* Agent 31: Unified Life-Area Evidence.'+previewCss+'</style></head><body><main><div class="preview-top"><p>Reference chart · Swiss Ephemeris calculation fixture. Traditional chart evidence, not a real-world prediction.</p><button type="button" id="theme">Switch light / dark</button></div>'+integratedHtml+'</main><script>document.getElementById("theme").addEventListener("click",()=>document.documentElement.classList.toggle("readable"));</script></body></html>');
 // Agent 33: root-solved Sun/Moon KP boundaries across exact eligible PD intervals.
 const ET=require('../src/predictions/analysis/event_boundary_timeline.js'),exactTree=KR.dateTree(Math.round((native.birthJD-2440587.5)*86400000),native.natal.Moon.sid);
 const refineDays=process.env.ASTRO_BOUNDARY_TEST_DAYS==='7'?7:1;
 const ebefore=Date.now(),boundary=await ET.evaluate(kpPromise,natD1,exactTree,{birth:primary,maxDays:refineDays,yieldUI:async()=>{}});
 assert.equal(boundary.status,'calculated',JSON.stringify(boundary.notes));assert.equal(boundary.coverageMs,refineDays*86400000);assert.ok(boundary.roots>0&&boundary.calls<=12000);assert.ok(boundary.events.some(e=>e.windows.length>3));
 assert.ok(boundary.events.every(e=>e.promise.matched||e.windows.length===0));
 const epCache=new Map(),getAt=t=>{if(!epCache.has(t))epCache.set(t,f.computeAll(t/86400000+2440587.5,primary.ayan,1,primary.ephem));return epCache.get(t);};
 for(const chunk of boundary.chunks)for(const b of chunk.boundaryEvents){
  assert.ok(b.hi-b.lo<=1000);const delta=global.SBC_BOUNDARIES.delta;
  assert.ok(delta(getAt(b.lo)[b.planet].sid,b.level)<=1e-7);assert.ok(delta(getAt(b.hi)[b.planet].sid,b.level)>=-1e-7);
 }
 for(const e of boundary.events){
  assert.ok(e.intervals.every(w=>e.windows.some(p=>p.start<=w.start&&p.end>=w.end)));
  for(const w of e.details){
   assert.ok(w.start<=w.at&&w.at<w.end);assert.notEqual(w.sbc.status,'undetermined',JSON.stringify(w.sbc));assert.notEqual(w.annual.status,'undetermined');
   for(const p of w.transit.rows){
    const actual=global.KP_PREDICTION_13.kplords(getAt(w.at)[p.planet].sid);
    assert.equal(p.star,actual.nakLord);assert.equal(p.sub,actual.subLord);assert.equal(p.ssl,actual.subSubLord);
   }
  }
 }
 assert.ok(boundary.events.some(e=>e.details.length>0));
 boundary.elapsedMs=Date.now()-ebefore;
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT33_EVENT_BOUNDARY_TIMELINE_SWISS.json'),JSON.stringify(boundary,null,2)+'\n');
 const bh=ET.render(boundary),preview=fs.readFileSync(path.join(dir,'docs/validation/ASTRO_AGENT32_INTEGRATED_TIMING_PREVIEW.html'),'utf8').replace('Integrated event timing preview','Event boundary timeline preview').replace('Reference chart · Swiss Ephemeris calculation fixture. Traditional chart evidence, not a real-world prediction.','Reference chart · actual Swiss Ephemeris fixture, '+refineDays+' day(s) of detailed search within the selected five-year range. Traditional symbolic evidence only.').replace(integratedHtml,bh);
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT33_EVENT_BOUNDARY_TIMELINE_PREVIEW.html'),preview);
 console.log('AGENT33 SWISS TIMELINE PASS:',JSON.stringify({coverageDays:boundary.coverageMs/86400000,roots:boundary.roots,transitSnapshots:boundary.calls,crossChecks:boundary.crossChecks,elapsedMs:boundary.elapsedMs,events:boundary.events.map(e=>[e.name,e.windows.length,e.matched,e.details.length])}));
 // Agent 34 actual natal Phaladesh, independent of the visible varga.
 const PH=require('../src/predictions/analysis/natal_phaladesh.js');
 const ph=PH.evaluate(natD1,{birth:primary,dasha:nativeReport.dasha});
 assert.equal(ph.status,'calculated');assert.equal(ph.planets.length,9);assert.equal(ph.houses.length,12);
 assert.ok(ph.angles,JSON.stringify(ph.angles));assert.equal(ph.records.Sun.placement.signName,'Virgo');
 for(const g of names){
  const q=ph.records[g],x=natD1.planets[g].sid,actual=f.getKPLords(x);
  assert.ok(Number.isFinite(q.motion.speed),g);assert.equal(q.motion.source,'Swiss natal ecliptic speed');
  assert.equal(q.placement.star.lord,actual.nakLord);assert.equal(q.placement.navamsa,signs[Math.floor(f.divLon(x,9)/30)]);
  if(!['Rahu','Ketu'].includes(g)){assert.ok(q.strength.uccha>=0&&q.strength.uccha<=60);assert.ok(q.strength.dig>=0&&q.strength.dig<=60);assert.equal(q.strength.total,null);}
 }
 const rawSnap=UI.transitAt(new Date(Math.round((native.birthJD-2440587.5)*86400000)),native);
 for(const g of names)assert.ok(Math.abs(ph.records[g].motion.speed-rawSnap[g].speed)<1e-5,g);
 assert.deepEqual(ph.as.filter(x=>x.planet==='Mars').map(x=>x.distance),[4,7,8]);assert.equal(ph.records.Rahu.strength,null);
 assert.ok(ph.planets.some(q=>q.housePhala));assert.ok(ph.pairs.some(q=>q.classicalRule));
 const original=JSON.stringify(natD1),staticChart={planets:{...natD1.planets,Sun:{...natD1.planets.Sun,speed:.98,sb:.88}},asc:natD1.asc};
 const stored=PH.evaluate(staticChart,{birth:{...primary,useComputed:false}});assert.equal(stored.records.Sun.motion.source,'Stored natal chart speed');assert.equal(stored.records.Sun.strength.referenceRatio,.88);assert.equal(stored.records.Mars.motion.speed,null);assert.equal(stored.angles,null);assert.equal(JSON.stringify(natD1),original);
 const phHtml=KR.narrativeHTML(report.natal,kpPromise,ph);
 assert.ok(phHtml.includes('Natal Phaladesh')&&phHtml.includes('Classical Phaladesh:')&&phHtml.includes('Existing KP15 promise cross-check')&&phHtml.includes('Shadbala total')&&phHtml.includes('No total'));
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT34_NATAL_PHALADESH_SWISS.json'),JSON.stringify(ph,null,2)+'\n');
 const phPreview=fs.readFileSync(path.join(dir,'docs/validation/ASTRO_AGENT32_INTEGRATED_TIMING_PREVIEW.html'),'utf8').replace('Integrated event timing preview','Natal Phaladesh preview').replace('Reference chart · Swiss Ephemeris calculation fixture. Traditional chart evidence, not a real-world prediction.','Natal Phaladesh · bundled Swiss Ephemeris reference profile. Selected classical themes and partial strength evidence; not outcome prediction.').replace(integratedHtml,phHtml);
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT34_NATAL_PHALADESH_PREVIEW.html'),phPreview);
 console.log('AGENT34 SWISS PHALADESH PASS:',JSON.stringify({planets:ph.planets.length,houses:ph.houses.length,source:ph.source,aspects:ph.as.length,unions:ph.pairs.length,warCandidates:ph.pairs.filter(x=>x.war).length,registeredHouseThemes:ph.planets.filter(x=>x.housePhala).length,planetsWithSpeed:ph.planets.filter(x=>Number.isFinite(x.motion.speed)).length,partialStrength:ph.planets.filter(x=>x.strength).length}));
 // Agent35 extended Phaladesh against production Swiss D1 and varga calculations.
 const PHX=require('../src/predictions/analysis/phaladesh_extended.js');
 const deep=PHX.evaluate(natD1,{phaladesh:ph,synthesis:report.natal,kp:kpPromise,reference:+now,birth:primary});
 assert.equal(deep.status,'calculated');assert.equal(deep.planets.length,9);assert.equal(deep.houses.length,12);
 assert.equal(deep.planets.filter(x=>x.strength).length,7);assert.equal(deep.planets.flatMap(x=>x.strength?.values||[]).length,49);
 for(const x of deep.planets){
   for(const d of [9,10])assert.equal(x['d'+d].sign,signs[Math.floor(f.divLon(natD1.planets[x.planet].sid,d)/30)]);
   if(x.strength){assert.ok(Number.isFinite(x.strength.sthana));for(const z of x.strength.values)assert.equal(z.sign,Math.floor(f.divLon(natD1.planets[x.planet].sid,z.div)/30),x.planet+' D'+z.div);}
 }
 assert.ok(deep.houses.every(h=>h.layers.length===5&&h.topics.length>=3));
 assert.equal(deep.periods.length,3);assert.ok(deep.periods.every(p=>p.active&&p.kp&&p.start<=+now&&p.end>+now));
 assert.equal(deep.planets.flatMap(x=>x.aspects).length,42);assert.equal(deep.houses.flatMap(x=>x.aspects).length,84);
 for(const sign of [0,1,10,11])for(const degree of [0,4.999,5,9.999,10,12,18,20,25,29.999])assert.equal(PHX.varga(sign*30+degree,30),Math.floor(f.divLon(sign*30+degree,30)/30));
 assert.equal(deep.fullShadbala,null);assert.equal(deep.fullBhavaBala,null);
 const deepHtml=KR.narrativeHTML(report.natal,kpPromise,ph,deep);
 assert.ok(deepHtml.includes('Extended Natal Phaladesh')&&deepHtml.includes('Saptavargaja')&&deepHtml.includes('Bhava strength evidence')&&deepHtml.includes('Existing KP15 promise cross-check'));
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT35_EXTENDED_PHALADESH_SWISS.json'),JSON.stringify(deep,null,2)+'\n');
 const deepPreview=phPreview.replace('Natal Phaladesh preview','Extended Natal Phaladesh preview').replace('Natal Phaladesh · bundled Swiss Ephemeris reference profile. Selected classical themes and partial strength evidence; not outcome prediction.','Extended Natal Phaladesh · Swiss Ephemeris reference profile, Mumbai (7 Oct 1977, 23:45); Dasha reference 17 Dec 2026. Traditional symbolic evidence, not a real-world prediction.').replace(phHtml,deepHtml);
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT35_EXTENDED_PHALADESH_PREVIEW.html'),deepPreview);
 console.log('AGENT35 SWISS EXTENDED PHALADESH PASS:',JSON.stringify({planets:deep.planets.length,houses:deep.houses.length,vargaEntries:49,planetAspects:42,houseAspects:84,periods:deep.periods.map(p=>[p.level,p.lord]),lifeTopics:deep.houses.reduce((n,h)=>n+h.topics.length,0),exchanges:deep.exchanges}));
 // Agent36: comprehensive natal + selected-date transit synthesis; real Swiss fixture.
 const PX=require('../src/predictions/analysis/phaladesh_synthesis.js');
 const actualTrans=UI.transitAt(now,native);
 const combined=PX.evaluate(natD1,{phaladesh:ph,extended:deep,reference:+now,birth:primary,transits:actualTrans});
 assert.equal(combined.planets.length,9);assert.equal(combined.houses.length,12);assert.equal(combined.houses.flatMap(x=>x.views).length,72);
 assert.equal(combined.ashtakvarga.total,337);assert.ok(combined.ranking.every(x=>x.points>=0&&x.points<=20));assert.equal(combined.ranking.length,7);
 assert.equal(combined.gochara.length,9);assert.ok(combined.gochara.every(x=>x.longitude===actualTrans[x.planet].sid));
 for(const t of combined.gochara){const s=Math.floor(t.longitude/30);assert.equal(t.house,(s-natD1.planets.Moon.sn+12)%12+1);assert.equal(t.sav,combined.ashtakvarga.sav[s]);if(names.slice(0,7).includes(t.planet))assert.equal(t.bav,combined.ashtakvarga.bav[t.planet][s]);else assert.equal(t.bav,null);}
 assert.ok(combined.jaimini.ak&&combined.jaimini.amk);assert.ok(combined.jaimini.al?.status==='calculated'&&combined.jaimini.ul?.status==='calculated');
 assert.ok(combined.houses.every(x=>Number.isFinite(x.dig?.strength)&&x.dig.strength>=0&&x.dig.strength<=60));assert.equal(combined.sbc.anchors.length,5);assert.equal(combined.segments.length,5);assert.equal(combined.dashaPairs.length,3);
 assert.equal(combined.fullShadbala,null);assert.equal(combined.fullBhavaBala,null);
 const auto=PX.evaluate(natD1,{phaladesh:ph,extended:deep,reference:+now,birth:primary});assert.deepEqual(auto.gochara,combined.gochara);
 const combinedHtml=KR.narrativeHTML(report.natal,kpPromise,ph,deep,combined);
 assert.ok(combinedHtml.includes('Combined Phaladesh')&&combinedHtml.includes('Extended Natal Phaladesh')&&combinedHtml.includes('Existing KP15 promise cross-check')&&combinedHtml.includes('Vimsopaka Bala')&&combinedHtml.includes('Sarvatobhadra Chakra'));
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT36_PHALADESH_SYNTHESIS_SWISS.json'),JSON.stringify(combined,null,2)+'\n');
 const combinedPreview=deepPreview.replace('Extended Natal Phaladesh preview','Combined Natal Phaladesh preview').replace('Extended Natal Phaladesh · Swiss Ephemeris reference profile','Combined Natal Phaladesh · Swiss Ephemeris reference profile').replace(deepHtml,combinedHtml);
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT36_PHALADESH_SYNTHESIS_PREVIEW.html'),combinedPreview);
 console.log('AGENT36 SWISS COMBINED PHALADESH PASS:',JSON.stringify({houses:combined.houses.length,frames:72,planets:combined.planets.length,sav:337,ranked:combined.ranking.length,segments:combined.segments.length,transits:combined.gochara.length,sbcAnchors:combined.sbc.anchors.length,sbcContacts:combined.sbc.contacts.length,ak:combined.jaimini.ak,amk:combined.jaimini.amk}));
 // Agent37: declarative inference consumes the original Swiss-derived natal chart.
 require('../src/data/shastra_rules.js');require('../src/core/shastra_chart_facts.js');
 const IE=require('../src/core/shastra_inference.js'),inference=IE.evaluate(natD1,{phaladesh:ph,extended:deep,combined,dasha:deep.periods,reference:+now,birth:primary});
 assert.equal(inference.houses.length,12);assert.equal(inference.counts.total,481);assert.equal(inference.status,'calculated');
 for(const g of names){assert.equal(inference.facts.planets[g].sign,natD1.planets[g].sn+1);assert.equal(inference.facts.planets[g].house,ph.records[g].house);}
 const ruleHtml=KR.narrativeHTML(report.natal,kpPromise,ph,deep,combined,inference);
 assert.ok(ruleHtml.includes('Shastra rule inference')&&ruleHtml.includes('Combined Phaladesh')&&ruleHtml.includes('Existing KP15 promise cross-check'));
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT37_SHASTRA_INFERENCE_SWISS.json'),JSON.stringify(inference,null,2)+'\n');
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT37_SHASTRA_INFERENCE_PREVIEW.html'),combinedPreview.replace('Combined Natal Phaladesh preview','Shastra Inference preview').replace('Combined Natal Phaladesh · Swiss Ephemeris reference profile','Shastra Inference · Swiss Ephemeris reference profile').replace(combinedHtml,ruleHtml));
 console.log('AGENT37 INTEGRATED SWISS PASS',JSON.stringify(inference.counts));
 global.BIRTH_PLANETS=oldBP;global.BIRTH_ASC=oldBA;


 assert.strictEqual(global.BIRTH,primary);assert.strictEqual(global.VIMSH,primaryTree);
 assert.equal(nativeReport.moon.name,'Ashlesha');assert.equal(partnerReport.moon.name,'Bharani');
 assert.ok(partnerReport.dasha.length>=3&&nativeReport.dasha.length>=3);assert.notEqual(nativeReport.dasha[0].lord,partnerReport.dasha[0].lord);
 assert.equal(pc.birthJD,UI.dateJD(new Date('1981-09-17T19:50:00Z')));
 assert.equal(UI.compareReports(nativeReport,partnerReport).length,8);
 assert.ok(UI.compareReports(nativeReport,partnerReport).every(x=>x.partner&&x.partner.area===x.native.area));
 assert.throws(()=>UI.partnerContext({...partner,date:'1981-02-30'}),/calendar/);
 assert.throws(()=>UI.partnerContext({...partner,utcOff:''}),/coordinates/);
 assert.throws(()=>UI.partnerContext({...partner,ayan:'tropical'}),/sidereal/);
 assert.throws(()=>UI.partnerContext({...partner,time:'25:20'}),/Invalid/);
 activate({...partner,date:new Date(1981,8,18,1,20)});
 const independent=UI.evaluateAt(now,UI.natalContext(),{});
 assert.equal(independent.moon.sid,partnerReport.moon.sid);
 assert.deepEqual(independent.dasha,partnerReport.dasha);assert.deepEqual(independent.evidence,partnerReport.evidence);
 global.BIRTH=primary;global.VIMSH=primaryTree;


 const B=global.SBC_BOUNDARIES,K=global.SBC_KP_BRIDGE,M=global.SBC_DAILY_MARKET,order=['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'];
 // Check every sub and sub-sub midpoint against production main.js lord logic.
 for(const depth of [2,3]){
  const levels=B.kpLevels(depth),perStar=depth===2?9:81;
  for(let i=0;i<levels.length;i++){
   const center=(levels[i]+(levels[i+1]??360))/2,nak=Math.floor(i/perStar),j=Math.floor((i%perStar)/(depth===3?9:1)),sl=(nak+j)%9;
   const actual=f.getKPLords(center);assert.equal(actual.nakLord,order[nak%9]);assert.equal(actual.subLord,order[sl]);if(depth===3)assert.equal(actual.subSubLord,order[(sl+i%9)%9]);
  }
 }
 const start=+now,end=start+6*3600000,opt={motion:'measured',abhijit:true,kpDepth:3};
 const solve=await B.findBoundaries({start,end,stepMs:3600000,toleranceMs:1000,owners:[{id:'native',options:opt}],evaluateSnapshot:at=>UI.transitAt(new Date(at),native)});
 const kpRoots=solve.events.filter(e=>e.key.endsWith(':KP-sub-sub'));
 assert.ok(kpRoots.length>=10);
 for(const e of kpRoots){
  const planet=e.key.split(':')[0],a=UI.transitAt(new Date(e.lo),native)[planet].sid,b=UI.transitAt(new Date(e.hi),native)[planet].sid;
  assert.notEqual(B.delta(a,e.level)>=0,B.delta(b,e.level)>=0);
  assert.ok(e.hi-e.lo<=1000);
 }
 const contexts={native,partner:pc},kp={native:K.natalKP(native),partner:K.natalKP(pc)};
 assert.equal(kp.native.status,'calculated');assert.equal(kp.partner.status,'calculated');
 const daily=await M.dailySeries({date:'2026-12-18',offsetHours:4,days:1,owners:['native','partner'],evaluate:(at,id)=>id==='native'?UI.evaluateAt(new Date(at),contexts[id],opt):UI.evaluatePartnerAt(new Date(at),contexts[id],opt),interpretKP:(r,id)=>K.crossReference(r,kp[id],'business')});
 assert.equal(daily.evaluated,48);
 assert.ok(daily.rows[0].owners.every(o=>o.samples.every(x=>x.complete&&x.kp)));
 assert.ok(daily.rows[0].owners.every(o=>o.areas.length===8));
 assert.notDeepEqual(daily.rows[0].owners[0].samples[0].dasha,daily.rows[0].owners[1].samples[0].dasha);
 const commodity=await M.commodityDaily({date:'2026-12-18',offsetHours:4,evaluateSnapshot:at=>UI.transitAt(new Date(at),native)});
 assert.equal(commodity.samples.length,24);assert.equal(commodity.summary.find(c=>c.symbol==='WTI').grade,'undetermined');
 assert.ok(commodity.samples.every(s=>s.moon&&s.commodities.length===11));
 assert.strictEqual(global.BIRTH,primary);assert.strictEqual(global.VIMSH,primaryTree);
 const rau={motion:'rau',nature:'rau',anchorBasis:'birth',abhijit:true};
 const rn=UI.evaluateAt(now,native,rau),rp=UI.evaluatePartnerAt(now,pc,rau);
 assert.equal(rn.anchors.filter(a=>a.cell).length,5);assert.equal(rp.anchors.filter(a=>a.cell).length,5);
 assert.ok(rn.points.every(p=>p.strength));assert.ok(rp.points.every(p=>p.strength));
 const newDay=await M.dailySeries({date:'2026-12-18',offsetHours:4,days:1,owners:['native','partner'],evaluate:(at,id)=>id==='native'?UI.evaluateAt(new Date(at),native,rau):UI.evaluatePartnerAt(new Date(at),pc,rau),interpretKP:(r,id)=>K.crossReference(r,kp[id],'business')});
 assert.equal(newDay.evaluated,48);assert.ok(newDay.rows[0].owners.every(o=>o.samples.every(x=>x.complete&&x.kp)));
 const newCommodity=await M.commodityDaily({date:'2026-12-18',offsetHours:4,motion:'rau',evaluateSnapshot:at=>UI.transitAt(new Date(at),native)});
 assert.equal(newCommodity.samples.length,24);assert.ok(newCommodity.samples.every(x=>x.commodities.find(c=>c.symbol==='GOLD').stars.includes('Dhanishta')));
 // Agent 22 national & supplemental integration using actual bundled Swiss WASM.
 require('../src/core/sarvatobhadra_extended.js');require('../src/predictions/ui/sarvatobhadra_extended_ui.js');
 global.SIGNS=signs;global.LORDS=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
 require('../src/predictions/analysis/mundane_astrology.js');
 const EX=global.SBC_EXTENDED,EU=global.SBC_EXTENDED_UI,MA=global.MUNDANE_ASTROLOGY;
 const uae=MA.buildNationalChart('uae','founding'),india=MA.buildNationalChart('india','independence');
 assert.equal(uae.instant.toISOString(),'1971-12-02T08:00:00.000Z');
 assert.equal(india.instant.toISOString(),'1947-08-14T18:30:00.000Z');
 assert.equal(uae.jday,UI.dateJD(uae.instant));assert.equal(+uae.vimsh[0].start,+uae.instant);
 const nc=EU.nationalContext(uae),nr=EU.nationalAt(uae,nc,+now),ic=EU.nationalContext(india),ir=EU.nationalAt(india,ic,+now);
 assert.ok(EX.complete(nr)&&EX.complete(ir));assert.equal( EX.geography(nr,'uae').signs.length,0);
 assert.notEqual(nr.moon.sid,ir.moon.sid);assert.equal(nr.points.find(p=>p.planet==='Moon').sid,rn.points.find(p=>p.planet==='Moon').sid);
 assert.deepEqual(nr.dasha,UI.getDasha(now,nc.birth,nc.tree,'utc'));assert.ok(nr.dasha.length>=3);
 let nationalSamples=0;for(let i=0;i<24;i++){const r=EU.nationalAt(uae,nc,+now+i*3600000);assert.ok(EX.complete(r));assert.ok(EU.selectedEvent(r,MA.EVENTS.infrastructure).total>=0);nationalSamples++;}
 assert.throws(()=>EU.nationalAt(uae,nc,+uae.instant-1),/precedes/);
 const personal=EX.taraReport(rn,Math.round((native.birthJD-2440587.5)*86400000),native.birth.utcOff,+now);
 assert.equal(personal.rows.length,9);assert.ok(personal.years.find(y=>y.active));
 assert.equal(EX.punyaSaham(native.natal,native.asc,rn).phase,'night');assert.ok(EX.muhurta(rn).ready);
 assert.strictEqual(global.BIRTH,primary);assert.strictEqual(global.VIMSH,primaryTree);
 // Agent 24 actual event-place Lagna and sunrise-based Panchanga. Native and partner
 // are independent; change event location without mutating birth profile.
 require('../src/core/panchang_engine.js');require('../src/core/sarvatobhadra_muhurta.js');
 const MU=global.SBC_MUHURTA_RULES,places=[{lat:25.2048,lon:55.2708,offset:4},{lat:19.076,lon:72.8777,offset:5.5}];
 let muhurtaSamples=0;
 for(const place of places)for(const [owner,context] of Object.entries(contexts))for(let i=0;i<12;i++){
  const at=+now+i*7200000,report=owner==='native'?UI.evaluateAt(new Date(at),context,rau):UI.evaluatePartnerAt(new Date(at),context,rau);
  const eventAsc=f.computeAsc(UI.dateJD(new Date(at)),place.lat,place.lon,place.offset,context.birth.ayan,1);
  const r=MU.evaluate({report,at,place,asc:eventAsc,activity:'business'});
  assert.ok(r.ready);assert.equal(r.components.length,4);assert.equal(r.stars.length,28);assert.ok(r.ascSign);assert.ok(r.panchanga.vara);assert.ok(r.panchanga.yoga);assert.ok(r.panchanga.karana);assert.equal(r.houseRows.length,9);assert.ok(['blocked','conditional','clear'].includes(r.status));muhurtaSamples++;
 }
 assert.strictEqual(global.BIRTH,primary);assert.strictEqual(global.VIMSH,primaryTree);
 // Agent 25: actual bundled Swiss/WASM worked example, no fabricated fixture longitudes.
 require('../src/core/upagraha_engine.js');require('../src/core/sarvatobhadra_finder.js');
 const F=global.SBC_MUHURTA_FINDER,place={lat:25.2048,lon:55.2708,offset:4};
 const plan=F.samplePlan({from:'2027-06-02',to:'2027-06-02',offset:4,step:30});
 assert.equal(plan.times.length,48);
 const rows=[],cache=new Map(),ascAt=t=>f.computeAsc(UI.dateJD(new Date(t)),place.lat,place.lon,place.offset,native.birth.ayan,1);
 for(const at of plan.times){
  const report=UI.evaluateAt(new Date(at),native,rau),asc=ascAt(at);
  for(const event of F.COMPARE){
   const r=F.assess({report,at,place,asc,ascAt,event,nameBasis:'manual',nameKey:'7:2',janmaBasis:'profile',cache});
   assert.ok(r.moon&&r.panchanga);
   if(event==='medical'){assert.equal(r.status,'observation');assert.equal(r.checks.length,0);}
   else{assert.equal(r.name.star,'Pushya');assert.equal(r.name.pada,2);assert.equal(r.pillars.length,10);assert.equal(r.sensitive.length,6);assert.equal(r.latta.length,9);assert.equal(r.solar.length,8);assert.equal(r.timed.status,'calculated');assert.ok(!r.unknown.length,JSON.stringify(r.unknown));}
   rows.push(r);
  }
 }
 const local=at=>MU.localInput(at,4),noon=rows.find(r=>r.event==='business'&&local(r.at).endsWith('T12:00'));
 assert.ok(noon);assert.equal(rows.length,192);assert.strictEqual(global.BIRTH,primary);assert.strictEqual(global.VIMSH,primaryTree);
 const example={date:'2027-06-02',location:'Dubai, UTC+04:00',ayanamsa:'Lahiri',ephemeris:'Bundled Swiss WASM, app mean-node mode',sampleMinutes:30,instants:48,eventRows:192,natalJanma:noon.janmaStar,name:noon.name,noon:{local:local(noon.at),moon:noon.moon,panchanga:noon.panchanga,birthTara:noon.tara,nameTara:noon.nameTara,planets:noon.points.map(p=>({planet:p.planet,sid:p.sid,speed:p.speed,name:p.name,pada:p.pada,motion:p.motion,nature:p.nature})),pillars:noon.pillars,sensitive:noon.sensitive,latta:noon.latta,solar:noon.solar,timed:noon.timed,checks:noon.checks},byEvent:F.COMPARE.map(event=>{const g=F.summarize(rows,event);return {event,counts:g.counts,firstSampledObservations:g.observations.map(x=>({...x,local:local(x.at)})),sampleVerdicts:g.rows.map(x=>({local:local(x.at),status:x.status,moon:x.moon?.name,tithi:x.panchanga?.tithi?.number,blocked:x.blocked?.map(c=>c.label),conditional:x.conditional?.map(c=>c.label)}))};}),scope:'Traditional symbolic rule matching only, not outcome prediction. Medical is astronomical observation only. Changes first observed on the sampling grid, not exact transition times.'};
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT25_2027_06_02_EXAMPLE.json'),JSON.stringify(example,null,2)+'\n');
 console.log('AGENT25 SWISS EXAMPLE PASS:',JSON.stringify({instants:48,eventRows:192,janma:example.natalJanma,name:example.name.syllable,star:example.name.star,counts:example.byEvent.map(x=>[x.event,x.counts]),changes:example.byEvent[0].firstSampledObservations}));
 // Agent 27: run a real house-activity search at each shared Swiss snapshot.
 const selected=['h4_property','h7_business','h10_career','h6_medical'],hp=F.housePlan({from:'2027-06-02',to:'2027-06-03',offset:4,step:120}),hr=[];
 for(const at of hp.times){
  const report=UI.evaluateAt(new Date(at),native,rau),asc=ascAt(at),rs=F.assessHouseActivities({report,at,place,asc,ascAt,natalAsc:native.asc,nameBasis:'manual',nameKey:'7:2',cache},selected);
  assert.equal(rs.length,4);for(const r of rs){assert.equal(r.at,at);if(r.event==='h6_medical'){assert.equal(r.status,'observation');assert.equal(r.checks.length,0);}else{assert.ok(r.houseContext.natal.sign&&r.houseContext.election.sign&&r.houseContext.natalLord&&r.houseContext.eventLord);assert.equal(r.unknown.length,0);assert.ok(Number.isFinite(r.houseScore));assert.ok(r.checks.some(x=>x.group==='House H'+r.houseActivity.house));}}hr.push(...rs);
 }
 assert.equal(hr.length,96);assert.strictEqual(global.BIRTH,primary);assert.strictEqual(global.VIMSH,primaryTree);
 const houseExample={period:'2–3 June 2027',location:'Dubai UTC+4',selected,step:hp.step,instantCount:hp.times.length,activityRows:hr.length,byActivity:selected.map(e=>{const rs=hr.filter(x=>x.event===e),g=F.summarize(hr,e);return {activity:e,house:F.HOUSE_ACTIVITIES[e].house,counts:g.counts,natalLord:rs[0].houseContext?.natalLord,natalSign:rs[0].houseContext?.natal.sign,firstSample:rs[0].houseContext?{eventLord:rs[0].houseContext.eventLord,eventSign:rs[0].houseContext.election.sign,score:rs[0].houseScore}:null};}),commonCount:F.commonHouseSamples(hr,selected).length,scope:'Sampled traditional checklist only; not real-world forecasts or medical/financial advice.'};
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT27_HOUSE_MUHURTA_SWISS.json'),JSON.stringify(houseExample,null,2)+'\n');
 console.log('AGENT27 SWISS HOUSE SEARCH PASS:',JSON.stringify(houseExample));
 // Agent 28: current transit symbolic signal test; no forecast validation.
 require('../src/core/sarvatobhadra_event_signals.js');const SE=global.SBC_EVENT_SIGNALS;
 const eventAt=Date.parse('2026-12-19T08:00Z'),currentReport=UI.evaluateAt(new Date(eventAt),native,rau);
 const signal=SE.evaluate({report:currentReport,ctx:native,at:eventAt,nameKey:'7:2'});
 assert.equal(signal.status,'calculated');assert.equal(signal.events.length,16);assert.equal(signal.houses.length,12);assert.equal(signal.transit.length,9);assert.ok(signal.events.every(x=>x.rank>=0&&x.rank<=6));assert.equal(signal.name,'he');
 assert.strictEqual(global.BIRTH,primary);assert.strictEqual(global.VIMSH,primaryTree);
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT28_CURRENT_EVENT_SIGNALS.json'),JSON.stringify(signal,null,2)+'\n');
 console.log('AGENT28 CURRENT SIGNALS PASS:',JSON.stringify({asc:signal.asc,janma:signal.janma,moon:signal.moon,tara:signal.tara,dasha:signal.dasha,top:signal.events.slice(0,6).map(e=>({label:e.label,rank:e.rank,grade:e.grade,double:e.shared,ben:e.ben,mal:e.mal})),slow:signal.transit.filter(p=>['Jupiter','Saturn','Rahu','Ketu'].includes(p.planet))}));
 const output={eventThemes:signal.events.length,houseActivitySamples:hr.length,finderSamples:rows.length,muhurtaSamples,nationalSamples,nationalProfiles:2,rauDailyObservations:newDay.evaluated,rauCommodityObservations:newCommodity.samples.length,status:'PASS',kpSubMidpoints:243,kpSubSubMidpoints:2187,actualKpSubSubRoots:kpRoots.length,angularRoots:solve.angularCount,providerEvaluations:solve.sampleCount,toleranceMs:solve.toleranceMs,dailyObservations:daily.evaluated,owners:daily.rows[0].owners.map(o=>({owner:o.owner,areas:o.areas.length,samples:o.samples.length})),commodityHourlyObservations:commodity.samples.length,commodityMappingCount:commodity.summary.length,scope:'Swiss/WASM, app D1/Vimshottari/KP production calculations, traditional observations; not financial or event-forecast validation.'};
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT18_SBC_SWISS_DAILY.json'),JSON.stringify(output,null,2)+'\n');console.log('AGENT 18 SWISS DAILY PASS:',JSON.stringify(output));
})().catch(e=>{console.error(e);process.exitCode=1;});
