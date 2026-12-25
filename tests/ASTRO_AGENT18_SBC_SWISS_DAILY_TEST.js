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
 require('../src/core/constant.js');require('../src/features/ashtakvarga/ashtakvarga_core.js');require('../src/core/jyotish_shared_engine.js');require('../src/core/sarvatobhadra_engine.js');require('../src/core/sarvatobhadra_refinement.js');require('../src/core/sarvatobhadra_boundaries.js');require('../src/predictions/kp/KP_placidus.js');require('../src/predictions/kp/KP_prediction.js');require('../src/predictions/kp/KP_prediction_13.js');require('../src/predictions/kp/KP_fourth_house_transcript.js');require('../src/predictions/kp/KP_prediction_15_significators_timing.js');require('../src/core/sarvatobhadra_kp_bridge.js');require('../src/core/sarvatobhadra_daily_market.js');require('../src/predictions/ui/sarvatobhadra_daily_ui.js');require('../src/predictions/ui/sarvatobhadra_ui.js');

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
 // Agent38: production natal career profile, same Swiss chart and current-date KP evidence.
 require('../src/data/career_rules.js');
 const CE=require('../src/predictions/analysis/career_profile.js'),career=CE.evaluate(natD1,{phaladesh:ph,extended:deep,combined,synthesis:report.natal,kp:kpPromise,dasha:deep.periods,reference:+now,end:kpPromise.end,offset:kpPromise.offset,birth:primary});
 assert.equal(career.counts.total,36);assert.equal(career.model.savStatus,'calculated');assert.equal(career.model.layers.length,6);assert.equal(career.events.length,4);assert.equal(career.active.length,3);
 for(const d of [1,3,9,10]){const pp=f.computeAll(native.birthJD,primary.ayan,d,'swiss'),aa=f.computeAsc(native.birthJD,primary.lat,primary.lon,primary.utcOff,primary.ayan,d);assert.equal(career.model.charts[d].asc,aa.sn);for(const g of names)assert.equal(career.model.charts[d].planets[g].sign,pp[g].sn);}
 for(let i=1;i<=12;i++)assert.equal(career.model.facts.sav.byHouse[i],combined.ashtakvarga.sav[(natD1.asc.sn+i-1)%12]);
 for(const e of career.events)assert.deepEqual(e.windows,kpPromise.events.find(x=>x.id===e.id).windows);
 const careerHtml=CE.render(career);
 assert.ok(careerHtml.includes('Career, business and professional growth')&&careerHtml.includes('Bhavat Bhavam')&&careerHtml.includes('SSL'));
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT38_CAREER_SWISS.json'),JSON.stringify(career,null,2)+'\n');
 const careerPreview=combinedPreview.replace('Combined Natal Phaladesh preview','Career and business preview').replace('Combined Natal Phaladesh · Swiss Ephemeris reference profile','Career and business · Swiss Ephemeris reference profile').replace(combinedHtml,careerHtml);
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT38_CAREER_PREVIEW.html'),careerPreview);
 console.log('AGENT38 SWISS CAREER PASS',JSON.stringify({counts:career.counts,domains:career.domains.map(x=>[x.id,x.positive,x.negative,x.incomplete]),windows:career.events.map(x=>[x.id,x.windows.length])}));
 // Agent39: wealth evidence on the same Swiss-derived natal chart and KP dates.
 require('../src/data/wealth_rules.js');
 const WE=require('../src/predictions/analysis/wealth_profile.js'),wealthTree=KR.dateTree(Math.round((native.birthJD-2440587.5)*86400000),natD1.planets.Moon.sid),wealth=WE.evaluate(natD1,{phaladesh:ph,extended:deep,combined,synthesis:report.natal,kp:kpPromise,dasha:deep.periods,tree:wealthTree,reference:+now,end:kpPromise.end,offset:kpPromise.offset,birth:primary});
 assert.equal(wealth.counts.total,51);assert.equal(wealth.model.savStatus,'calculated');assert.equal(wealth.model.layers.length,7);assert.equal(wealth.events.length,7);assert.equal(wealth.active.length,3);assert.equal(wealth.model.yogaChecks.length,6);
 for(const d of [1,2,4,9,10]){const pp=f.computeAll(native.birthJD,primary.ayan,d,'swiss'),aa=f.computeAsc(native.birthJD,primary.lat,primary.lon,primary.utcOff,primary.ayan,d);assert.equal(wealth.model.charts[d].asc,aa.sn);for(const g of names)assert.equal(wealth.model.charts[d].planets[g].sign,pp[g].sn);}
 const rudra=x=>{const a=((x%360)+360)%360;return ((12-Math.floor(a/30))+Math.min(10,Math.floor((a%30)/(30/11))))%12;};
 assert.equal(wealth.model.charts[11].asc,rudra(natD1.asc.sid));for(const g of names)assert.equal(wealth.model.charts[11].planets[g].sign,rudra(natD1.planets[g].sid));
 for(let i=1;i<=12;i++)assert.equal(wealth.model.facts.sav.byHouse[i],combined.ashtakvarga.sav[(natD1.asc.sn+i-1)%12]);
 for(const e of wealth.events)assert.deepEqual(e.windows,kpPromise.events.find(x=>x.id===e.id).windows);
 assert.ok(wealth.intervals.length);assert.ok(wealth.intervals.every(x=>x.start>=+now&&x.end<=kpPromise.end&&x.end>x.start));
 const wealthHtml=WE.render(wealth);assert.ok(wealthHtml.includes('Wealth, income &amp; property')&&wealthHtml.includes('D2 Hora')&&wealthHtml.includes('Indu Lagna')&&wealthHtml.includes('SSL'));
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT39_WEALTH_SWISS.json'),JSON.stringify(wealth,null,2)+'\n');
 const wealthPreview=combinedPreview.replace('Combined Natal Phaladesh preview','Wealth and property preview').replace('Combined Natal Phaladesh · Swiss Ephemeris reference profile','Wealth and property · Swiss Ephemeris reference profile').replace(combinedHtml,wealthHtml);
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT39_WEALTH_PREVIEW.html'),wealthPreview);
 console.log('AGENT39 SWISS WEALTH PASS',JSON.stringify({counts:wealth.counts,domains:wealth.domains.map(x=>[x.id,x.positive,x.negative,x.incomplete]),windows:wealth.events.map(x=>[x.id,x.windows.length]),intervals:wealth.intervals.length}));
 // Agent40: natal and independent partner relationship chart evidence.
 require('../src/data/relationship_rules.js');
 const RP=require('../src/predictions/analysis/relationship_profile.js');
 const rel=RP.evaluate(natD1,{phaladesh:ph,extended:deep,combined,kp:kpPromise,dasha:deep.periods,tree:wealthTree,reference:+now,end:kpPromise.end,offset:kpPromise.offset,birth:primary});
 assert.equal(rel.counts.total,47);assert.equal(rel.model.savStatus,'calculated');assert.equal(rel.model.layers.length,7);assert.equal(rel.active.length,3);
 for(const d of [1,7,9,10,12]){const pp=f.computeAll(native.birthJD,primary.ayan,d,'swiss'),aa=f.computeAsc(native.birthJD,primary.lat,primary.lon,primary.utcOff,primary.ayan,d);assert.equal(rel.model.charts[d].asc,aa.sn);for(const g of names)assert.equal(rel.model.charts[d].planets[g].sign,pp[g].sn);}
 assert.equal(rel.model.facts.sav.h7,combined.ashtakvarga.sav[(natD1.asc.sn+6)%12]);
 assert.equal(rel.model.arudha[12].sign,combined.jaimini.ul.sign);
 for(const e of rel.events)assert.deepEqual(e.windows,kpPromise.events.find(x=>x.id===e.id).windows);
 const otherBirth={...partner,date:new Date(1981,8,18,1,20)},otherChart={asc:pc.asc,planets:pc.natal};
 const partnerRel=RP.forPerson({birth:otherBirth,natal:{d1:otherChart}},+now,kpPromise.end),currentRel=RP.forPerson({birth:primary,natal:{d1:natD1}},+now,kpPromise.end);
 assert.equal(partnerRel.model.savStatus,'calculated');assert.equal(partnerRel.active.length,3);assert.equal(currentRel.model.facts.sav.h7,rel.model.facts.sav.h7);
 for(const d of [1,7,9,10,12]){const pp=f.computeAll(pc.birthJD,otherBirth.ayan,d,'swiss'),aa=f.computeAsc(pc.birthJD,otherBirth.lat,otherBirth.lon,otherBirth.utcOff,otherBirth.ayan,d);assert.equal(partnerRel.model.charts[d].asc,aa.sn);for(const g of names)assert.equal(partnerRel.model.charts[d].planets[g].sign,pp[g].sn);}
 const independentKP=KR.kpPromiseReport(otherChart,{at:Math.round((pc.birthJD-2440587.5)*86400000),reference:+now,end:kpPromise.end,offset:otherBirth.utcOff,data:KR.kpData(otherChart,otherBirth)});
 for(const e of partnerRel.events)assert.deepEqual(e.windows,independentKP.events.find(x=>x.id===e.id).windows);
 assert.deepEqual(partnerRel.active.map(x=>[x.level,x.lord]),independentKP.periods.map(x=>[x.level,x.period.lord]));
 assert.deepEqual(currentRel.active.map(x=>[x.level,x.lord]),rel.active.map(x=>[x.level,x.lord]));
 const pair=RP.compare(currentRel,partnerRel);assert.equal(pair.status,'calculated');assert.equal(pair.aToB.length,9);assert.equal(pair.bToA.length,9);
 assert.equal(pair.taraAB.count+pair.taraBA.count,29);assert.strictEqual(global.BIRTH,primary);
 const relHtml=RP.render(rel),pairHtml=RP.renderPair(currentRel,partnerRel,['Native reference','Partner reference']);
 assert.ok(relHtml.includes('Upapada')&&relHtml.includes('Bhavat Bhavam')&&relHtml.includes('SSL'));assert.ok(pairHtml.includes('Directional Tara')&&pairHtml.includes('Reciprocal overlays'));
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT40_RELATIONSHIP_SWISS.json'),JSON.stringify({native:rel,partner:partnerRel,pair},null,2)+'\n');
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT40_RELATIONSHIP_PREVIEW.html'),combinedPreview.replace('Combined Natal Phaladesh preview','Relationship Phaladesh preview').replace('Combined Natal Phaladesh · Swiss Ephemeris reference profile','Relationship Phaladesh · Swiss Ephemeris reference profiles').replace(combinedHtml,relHtml+pairHtml));
 console.log('AGENT40 SWISS RELATIONSHIP PASS',JSON.stringify({counts:rel.counts,domains:rel.domains.map(x=>[x.id,x.positive,x.negative,x.incomplete]),windows:rel.events.map(x=>[x.id,x.windows.length]),partnerWindows:partnerRel.events.map(x=>[x.id,x.windows.length]),tara:[pair.taraAB.name,pair.taraBA.name],overlaps:pair.overlaps.length}));
 // Agent41: actual Swiss education chart, opt-in KP15 study screens, and bounded transit samples.
 require('../src/data/education_rules.js');
 const ED=require('../src/predictions/analysis/education_profile.js'),eduData=KR.kpData(natD1,primary);
 const eduKP=KR.kpPromiseReport(natD1,{at:Math.round((native.birthJD-2440587.5)*86400000),tree:wealthTree,reference:+now,end:kpPromise.end,offset:kpPromise.offset,data:eduData,extraEvents:ED.extraEvents()});
 assert.deepEqual(eduKP.events.slice(0,13),kpPromise.events);assert.equal(eduKP.events.length,15);
 for(const e of eduKP.events.slice(13)){const rule=global.KP_PREDICTION_15.EVENTS[e.guideKey];assert.equal(e.promise.guide.passed,global.KP_PREDICTION_15.getPromise(eduData,rule).passed);assert.equal(e.promise.cusp.house,rule.cusp);assert.equal(e.promise.cusp.subSubLord,eduData.cuspLords[rule.cusp-1].subSubLord);}
 const edu=ED.evaluate(natD1,{phaladesh:ph,extended:deep,combined,kp:eduKP,dasha:deep.periods,tree:wealthTree,reference:+now,end:eduKP.end,offset:eduKP.offset,birth:primary});
 assert.equal(edu.counts.total,64);assert.equal(edu.model.savStatus,'calculated');assert.equal(edu.model.layers.length,10);assert.equal(edu.active.length,3);
 for(const d of [1,5,9,10,20,24]){const pp=f.computeAll(native.birthJD,primary.ayan,d,'swiss'),aa=f.computeAsc(native.birthJD,primary.lat,primary.lon,primary.utcOff,primary.ayan,d);assert.equal(edu.model.charts[d].asc,aa.sn);for(const g of names)assert.equal(edu.model.charts[d].planets[g].sign,pp[g].sn);}
 const d5src=x=>{const n=Math.floor(x/30),p=Math.min(4,Math.floor((x%30)/6));return (n%2?[1,3,5,7,9]:[0,10,8,2,6])[p];},d20src=x=>{const n=Math.floor(x/30),p=Math.min(19,Math.floor((x%30)/1.5));return ([0,8,4][n%3]+p)%12;};
 for(const [d,fn] of [['5s',d5src],['20s',d20src]]){assert.equal(edu.model.charts[d].asc,fn(natD1.asc.sid));for(const g of names)assert.equal(edu.model.charts[d].planets[g].sign,fn(natD1.planets[g].sid));}
 for(const h of [3,4,5,6,9,10,11,12])assert.equal(edu.model.facts.sav['h'+h],combined.ashtakvarga.sav[(natD1.asc.sn+h-1)%12]);
 for(const e of edu.events)assert.deepEqual(e.windows,eduKP.events.find(x=>x.id===e.id).windows);
 assert.ok(edu.intervals.length&&edu.intervals.every(x=>x.basicMD&&x.basicAD&&x.higherMD&&x.higherAD&&x.start>=+now&&x.end<=eduKP.end&&x.end>x.start));
 assert.ok(edu.samples.uniqueInstants<=6);for(const x of edu.samples.rows){assert.ok(x.at>=x.start&&x.at<x.end);const pp=f.computeAll(UI.dateJD(new Date(x.at)),primary.ayan,1,'swiss');for(const q of x.contacts)assert.ok(Math.abs(q.longitude-pp[q.planet].sid)<1e-9);}
 const eduHtml=ED.render(edu);assert.ok(eduHtml.includes('Saraswati')&&eduHtml.includes('Budha-Aditya')&&eduHtml.includes('Bhavat Bhavam')&&eduHtml.includes('SSL')&&eduHtml.includes('D20 source modality'));
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT41_EDUCATION_SWISS.json'),JSON.stringify(edu,null,2)+'\n');
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT41_EDUCATION_PREVIEW.html'),combinedPreview.replace('Combined Natal Phaladesh preview','Education Phaladesh preview').replace('Combined Natal Phaladesh · Swiss Ephemeris reference profile','Education Phaladesh · Swiss Ephemeris reference profile').replace(combinedHtml,eduHtml));
 console.log('AGENT41 SWISS EDUCATION PASS',JSON.stringify({counts:edu.counts,domains:edu.domains.map(x=>[x.id,x.positive,x.negative,x.incomplete]),windows:edu.events.map(x=>[x.id,x.windows.length]),samples:edu.samples.uniqueInstants,variants:edu.model.conventions}));
 // Agent42: strength audit with actual Swiss longitudes and matched angles.
 require('../src/core/panchang_engine.js');
 const ST=require('../src/predictions/analysis/strength_profile.js'),strengthAt=Math.round((native.birthJD-2440587.5)*86400000);
 const strength=ST.evaluate(natD1,{birth:primary,at:strengthAt,reference:+now,dasha:deep.periods,phaladesh:ph,extended:deep});
 assert.equal(strength.rows.length,7);assert.equal(strength.houses.length,12);for(const h of strength.houses){const expected=synthesis.houses.find(x=>x.house===h.house);assert.equal(h.bb,expected.bb);assert.equal(h.lord,expected.layers[0].primary.lord);assert.equal(h.bbLord,expected.layers[0].derived.lord);}assert.ok(strength.tropical&&strength.time?.solar&&strength.angles);assert.equal(strength.periods.length,3);
 const exPoints={Sun:10,Moon:33,Mars:298,Mercury:165,Jupiter:95,Venus:357,Saturn:200},minH={Sun:4,Moon:10,Mars:4,Mercury:7,Jupiter:7,Venus:10,Saturn:1},strengthFold=(a,b)=>Math.abs(((a-b+180)%360+360)%360-180),strengthOrder=['Saturn','Mars','Mercury','Jupiter','Venus','Moon','Sun'];
 for(const r of strength.rows){
   const g=r.planet,p=natD1.planets[g];assert.ok(Math.abs(r.sthanaParts.uccha-strengthFold(p.sid,exPoints[g]+180)/3)<1e-9);
   assert.ok(Math.abs(r.dig-strengthFold(p.sid,strength.angles[minH[g]])/3)<1e-9);
   assert.ok(Math.abs(r.naisargika-(strengthOrder.indexOf(g)+1)*60/7)<1e-9);
   assert.ok(Math.abs(r.ayana.longitude-p.trop)<1e-8);
   assert.ok(r.sthana===deep.planets.find(x=>x.planet===g).strength.sthana&&r.fullTotal===null&&r.fullRatio===null);
   for(const d of r.charts){const pp=f.computeAll(native.birthJD,primary.ayan,d.div,'swiss'),a=f.computeAsc(native.birthJD,primary.lat,primary.lon,primary.utcOff,primary.ayan,d.div);assert.equal(d.signIndex,pp[g].sn);assert.equal(d.house,((d.signIndex-a.sn+12)%12)+1);}
   if(r.ray)assert.ok(Math.abs(r.ray.ishta+r.ray.kashta-60)<1e-9);
 }
 assert.equal(strength.rows.filter(x=>x.ray).length,2);assert.equal(strength.rows.filter(x=>x.cheshta!==null).length,2);
 assert.equal(strength.time.solar.daylight,false);assert.equal(strength.time.solar.dayLord,'Venus');
 assert.ok(strength.rows.every(x=>x.kalaKnown===9&&x.kalaComplete));assert.equal(strength.rows.reduce((s,x)=>s+x.kala.varsha,0),15);assert.equal(strength.rows.reduce((s,x)=>s+x.kala.maasa,0),30);assert.equal(strength.rows.reduce((s,x)=>s+x.kala.dina,0),45);assert.equal(strength.rows.reduce((s,x)=>s+x.kala.hora,0),60);assert.ok(strength.time.solar.start<=strengthAt&&strengthAt<strength.time.solar.end);
 const supplied=ST.evaluate(natD1,{birth:primary,at:strengthAt,reference:+now,dasha:deep.periods,phaladesh:ph,extended:deep,kendra:{Mars:{arc:90,source:'Synthetic fixture input only'}}});
 assert.equal(supplied.rows.find(x=>x.planet==='Mars').cheshta,30);
 assert.ok(supplied.rows.find(x=>x.planet==='Mars').ray&&supplied.rows.every(x=>x.fullTotal===null));
 const strengthHTML=ST.render(strength);assert.ok(strengthHTML.includes('Panchadha Maitri')&&strengthHTML.includes('Neechabhanga')&&strengthHTML.includes('Not established'));
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT42_STRENGTH_SWISS.json'),JSON.stringify(strength,null,2)+'\n');
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT42_STRENGTH_PREVIEW.html'),combinedPreview.replace('Combined Natal Phaladesh preview','Planetary strength and yoga validation preview').replace('Combined Natal Phaladesh · Swiss Ephemeris reference profile','Planetary strength &amp; yoga validation · Swiss Ephemeris reference profile').replace(combinedHtml,strengthHTML));
 console.log('AGENT42 SWISS STRENGTH PASS',JSON.stringify({rows:strength.rows.map(x=>[x.planet,x.sthana,x.dig,x.kalaKnown,x.cheshta,x.ray?.ishta??null]),wars:strength.wars.length,cancellation:strength.cancellation.map(x=>[x.planet,x.result]),yogas:strength.patterns.filter(x=>x.status==='matched').map(x=>[x.id,x.active]),solar:strength.time.solar}));

 const YT=require('../src/predictions/analysis/yoga_activation_timeline.js'),yoga=await YT.evaluate(natD1,{birth:primary,at:strengthAt,tree:wealthTree,start:+now,end:+now+Math.round(3*365.25*86400000),offset:primary.utcOff,phaladesh:ph,extended:deep,strength,maxSamples:72,yieldUI:async()=>{}});
 assert.ok(['calculated','partial'].includes(yoga.status),yoga.error);
 assert.ok(yoga.kpComplete,yoga.kpReason);assert.equal(yoga.gaps.length,0);assert.ok(yoga.intervals.length>10);
 assert.equal(yoga.yogas.filter(x=>x.id==='GAJAKESARI').length,1);
 assert.ok(yoga.yogas.some(y=>y.id==='MAHAPURUSHA_Mercury'&&y.status==='matched'));
 assert.ok(yoga.plan.sampled>0&&yoga.plan.sampled===yoga.plan.eligible);assert.equal(yoga.calls,yoga.samples.length);assert.ok(yoga.annualCharts>0&&yoga.annualCharts<=10);
 for(const w of yoga.intervals){const parent=wealthTree.find(m=>m.lord===w.md&&w.start>=m.start&&w.start<m.end);assert.ok(parent);const ad=parent.ads.find(a=>a.lord===w.ad&&w.start>=a.start&&w.start<a.end);assert.ok(ad);const pd=ad.pds.find(p=>p.lord===w.pd&&w.start>=p.start&&w.start<p.end);assert.ok(pd);assert.equal(w.end,Math.ceil(Math.min(yoga.end,pd.end)));}
 for(const y of yoga.yogas)for(const w of y.windows){
  assert.equal(w.eligible,y.status==='matched'&&w.levels.some(l=>y.participants.includes(l.lord)));
  if(w.sample){const z=w.sample;assert.ok(w.eligible&&w.start<=z.at&&z.at<w.end);assert.equal(z.gochar.rows.length,7);assert.ok(z.sbc.targets.length>0,z.sbc.reason);assert.ok(z.annual.start<=z.at&&z.at<z.annual.end,z.annual.reason);assert.ok(z.transitKP.rows.length===4);assert.ok(z.missing===0,'Missing layers '+JSON.stringify({kp:z.periodKP.status,tr:z.transitKP.status,go:z.gochar.status,sbc:z.sbc.status,annual:z.annual.status}));}
 }
 const ys=yoga.samples[0],actual=f.computeAll(ys.at/86400000+2440587.5,primary.ayan,1,'swiss');
 for(const y of yoga.yogas){const w=y.windows[ys.index];if(w.sample){for(const g of w.sample.gochar.rows)assert.ok(Math.abs(g.sid-actual[g.planet].sid)<1e-7);for(const p of w.levels){const k=KR.planetKpProfile(p.lord,eduData);for(const key of ['star','sub','ssl','starHouses','subHouses','sslHouses'])assert.deepEqual(p.profile[key],k[key]);}}}
 const yogaHTML=YT.render(yoga);assert.ok(yogaHTML.includes('Sampled instants only')&&yogaHTML.includes('data-yt-export'));
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT43_YOGA_TIMELINE_SWISS.json'),JSON.stringify(yoga,null,2)+'\n');
 const yoScript=fs.readFileSync(path.join(dir,'src/predictions/analysis/yoga_activation_timeline.js'),'utf8').replace(/<\/script/gi,'<\\/script');
 const yoData=JSON.stringify(yoga).replace(/</g,'\\u003c');
 const yoPreview=combinedPreview.replace('Combined Natal Phaladesh preview','Unified yoga activation · preview').replace('Combined Natal Phaladesh · Swiss Ephemeris reference profile','Unified yoga activation · Swiss Ephemeris reference profile').replace(combinedHtml,yogaHTML).replace('</body>','<script>'+yoScript+'</script><script>YOGA_ACTIVATION_TIMELINE.bind(document.body,'+yoData+');</script></body>');
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT43_YOGA_TIMELINE_PREVIEW.html'),yoPreview);
 console.log('AGENT43 SWISS YOGA PASS',JSON.stringify({status:yoga.status,intervals:yoga.intervals.length,matched:yoga.yogas.filter(x=>x.status==='matched').map(x=>[x.title,x.counts.eligible,x.counts.sampled]),samples:yoga.samples.length,annualCharts:yoga.annualCharts,coverage:yoga.coveredMs,tones:yoga.samples.flatMap(x=>x.entries).reduce((a,x)=>(a[x.status]=(a[x.status]||0)+1,a),{})}));

 const X44=require('../src/predictions/analysis/expanded_classical_yogas.js'),LF=require('../src/predictions/analysis/lifetime_event_graph.js'),lifeStart=Date.now(),expanded=X44.evaluate(natD1,{birth:primary,phaladesh:ph,extended:deep}),life=LF.evaluate(natD1,{birth:primary,at:strengthAt,reference:+now,tree:wealthTree,phaladesh:ph,extended:deep,expanded,kpData:eduData});
 assert.ok(expanded.rows.length>80&&expanded.matched>0);assert.equal(expanded.rows.filter(x=>x.family==='Parivartana').length,66);assert.equal(life.coverage,100);assert.equal(life.events.length,15);assert.equal(life.status,'calculated');assert.ok(life.intervals.length>700);assert.equal(life.intervals[0].start,strengthAt);assert.equal(life.intervals.at(-1).end,strengthAt+120*LF.YEAR);
 for(const e of life.events){assert.equal(e.scores.length,life.intervals.length);assert.ok(e.scores.every(s=>s[0]>=0&&s[0]<=100&&s[1]>=0&&s[1]<=100&&Math.abs(s[2]-100)<1e-6));for(const g of Object.keys(e.byLord)){const pp=e.byLord[g],kp=KR.planetKpProfile(g,eduData);assert.equal(pp.stellar,kp.star);assert.equal(pp.sublord,kp.sub);assert.equal(pp.sslLord,kp.ssl);}}
 const lifeIndex=LF.indexAt(life,+now),lifeDetails=LF.details(life,lifeIndex,life.events.map(e=>e.id),60);assert.ok(lifeIndex>=0);assert.equal(lifeDetails.rows.length,15);assert.equal(lifeDetails.w.md,life.intervals[lifeIndex].md);assert.equal(LF.csv(life).split('\r\n').length,life.events.length*life.intervals.length+1);
 const xt=await YT.evaluate(natD1,{birth:primary,at:strengthAt,tree:wealthTree,start:+now,end:+now+Math.round(3*365.25*86400000),offset:primary.utcOff,phaladesh:ph,extended:deep,strength,includeExpanded:true,maxSamples:3,yieldUI:async()=>{}});
 assert.ok(xt.yogas.some(x=>x.id.startsWith('X44_')&&x.status==='matched'));assert.ok(xt.samples.length<=3);
 const lifeHTML=LF.render(life);assert.ok(lifeHTML.includes('data-lf-chart')&&lifeHTML.includes('data-lf-event="marriage"')&&lifeHTML.includes('not event probabilities'));
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT44_LIFETIME_SWISS.json'),JSON.stringify(life)+'\n');
 const scripts44=['src/predictions/analysis/expanded_classical_yogas.js','src/predictions/analysis/lifetime_event_graph.js'].map(p=>'<script>'+fs.readFileSync(path.join(dir,p),'utf8').replace(/<\/script/gi,'<\\/script')+'</script>').join('');
 const lifeData=JSON.stringify(life).replace(/</g,'\\u003c'),lifePreview=combinedPreview.replace('Combined Natal Phaladesh preview','Lifetime event graph · Agent44').replace('Combined Natal Phaladesh · Swiss Ephemeris reference profile','Lifetime event graph · Swiss Ephemeris reference profile').replace(combinedHtml,lifeHTML).replace('</body>',scripts44+'<script>LIFETIME_EVENT_GRAPH.bind(document.body,'+lifeData+');</script></body>');
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT44_LIFETIME_PREVIEW.html'),lifePreview);
 console.log('AGENT44 SWISS LIFETIME PASS',JSON.stringify({status:life.status,intervals:life.intervals.length,tracks:life.events.length,points:life.intervals.length*life.events.length,expanded:expanded.groups,matched:expanded.matched,distinctGroups:expanded.associationGroups.length,currentDasha:[lifeDetails.w.md,lifeDetails.w.ad,lifeDetails.w.pd],current:lifeDetails.rows.map(x=>[x.event.id,x.score,x.competing,x.coverage]),ms:Date.now()-lifeStart}));

 const O45=require('../src/predictions/analysis/lifetime_timing_overlay.js'),U45=require('../src/predictions/ui/lifetime_timing_overlay_ui.js'),c45=O45.context(natD1,primary,{at:strengthAt,reference:+now,life,tree:wealthTree,phaladesh:ph,extended:deep,kpData:eduData}),p45=O45.partnerContext(partner,{reference:+now});
 assert.ok(!c45.error,c45.error);assert.ok(!p45.error,p45.error);assert.ok(c45.kpComplete&&p45.kpComplete);assert.equal(p45.at,Date.parse('1981-09-17T19:50:00Z'));assert.strictEqual(global.BIRTH,primary);assert.strictEqual(global.VIMSH,primaryTree);
 const s45=O45.localDateTime('2026-12-20','00:00',5.5),e45=s45+7*86400000,ids45=['income','career','partnership','property'];
 const scan45=await O45.scan(c45,{start:s45,end:e45,stepHours:24,ids:ids45,yieldUI:async()=>{}});
 assert.equal(scan45.status,'calculated',JSON.stringify(scan45.points.map(x=>x.events.map(e=>[e.id,e.verdict.tone,e.annual.reason,e.sbc.reason]))));
 assert.equal(scan45.points.length,7);assert.equal(scan45.annualCharts,1);
 for(const p of scan45.points){
  const actual=f.computeAll(p.at/86400000+2440587.5,primary.ayan,1,'swiss');assert.equal(p.slow.length,4);assert.equal(p.events.length,4);
  for(const row of p.slow){assert.ok(Math.abs(row.sid-actual[row.planet].sid)<1e-7);assert.equal(row.house,((actual[row.planet].sn-native.asc.sn+12)%12)+1);}
  for(const v of p.events){assert.ok(v.annual.start<=p.at&&p.at<v.annual.end);assert.equal(v.timing.levels.length,3);assert.ok(v.sbc.targets.length>0);assert.equal(v.fast.rows.length,4);assert.deepEqual(v.base.support,life.events.find(x=>x.id===v.id).scores[p.index][0]);}
 }
 const pa45=O45.inspect(p45,s45,ids45);assert.equal(pa45.events.length,4);assert.ok(pa45.events.every(x=>x.annual.status!=='undetermined'&&x.sbc.status!=='undetermined'),JSON.stringify(pa45.events.map(e=>[e.annual.reason,e.sbc.reason])));
 assert.notEqual(scan45.points[0].events[0].annual.start,pa45.events[0].annual.start);
 const partnerReturn=global.VARSHAPHALA.findSolarReturn(pa45.annualYear,p45.natal.planets.Sun.sid,p45.birth),partnerAnnual=global.VARSHAPHALA.castAnnualChart(pa45.annualYear,{birth:p45.birth,natal:p45.natal,birthJD:p45.at/86400000+2440587.5,summaryOnly:true});
 assert.ok(partnerReturn&&partnerAnnual);assert.ok(Math.abs(partnerAnnual.varshapraveshJD-partnerReturn.jd)<1e-8);assert.equal(partnerAnnual.age,pa45.annualYear-1981);assert.equal(pa45.events[0].annual.rows[1].lord,partnerAnnual.yearLord);assert.ok(Math.abs(f.computeAll(partnerReturn.jd,'lahiri',1,'swiss').Sun.sid-p45.natal.planets.Sun.sid)<.00002);
 const pair45=O45.pair(c45,p45);assert.equal(pair45.status,'calculated');assert.equal(pair45.coverage,100);assert.ok(pair45.windows.length>1300);assert.equal(pair45.start,Math.max(c45.life.start,p45.life.start));
 for(const w of pair45.windows){assert.ok(w.start>=life.intervals[w.a].start&&w.end<=life.intervals[w.a].end);assert.ok(w.start>=p45.life.intervals[w.b].start&&w.end<=p45.life.intervals[w.b].end);}
 const pp45=O45.pairPoint(pair45,'income',s45);assert.equal(pp45.shared,Math.min(pp45.a,pp45.b));assert.equal(O45.pairSeries(pair45,'income').length,pair45.windows.length);
 // Boundary wrapper uses production strict eligibility, including no-match.
 const b45=await O45.boundaries(c45,{start:s45,end:s45+86400000,ids:['income'],options:{yieldUI:async()=>{}}});
 assert.ok(['calculated','partial'].includes(b45.status),b45.error);assert.equal(b45.events.length,1);
 assert.strictEqual(global.BIRTH,primary);assert.strictEqual(global.VIMSH,primaryTree);
 const fixture45={scan:scan45,pair:pair45,partnerPoint:pa45,boundary:b45};
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT45_TIMING_SWISS.json'),JSON.stringify(fixture45)+'\n');
 const overlayScripts=['src/predictions/analysis/lifetime_timing_overlay.js','src/predictions/ui/lifetime_timing_overlay_ui.js'].map(p=>'<script>'+fs.readFileSync(path.join(dir,p),'utf8').replace(/<\/script/gi,'<\\/script')+'</script>').join('');
 const freeze45=JSON.stringify({scan:scan45,pair:pair45}).replace(/</g,'\\u003c');
 const preview45=lifePreview.replace('Lifetime event graph · Agent44','Lifetime timing & partner · Agent45').replace('</main>',U45.render(life,{preview:true})+'</main>').replace('</body>',overlayScripts+'<script>const fixture45='+freeze45+';LIFETIME_TIMING_OVERLAY_UI.bind(document.body,fixture45.pair.a,{preview:true,fixture:fixture45});</script></body>');
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT45_TIMING_PREVIEW.html'),preview45);
 console.log('AGENT45 SWISS OVERLAY PASS',JSON.stringify({status:scan45.status,samples:scan45.points.length,rows:scan45.points.reduce((s,p)=>s+p.events.length,0),annualCharts:scan45.annualCharts,primaryAnnual:scan45.points[0].annualYear,partnerAnnual:pa45.annualYear,pairIntervals:pair45.windows.length,pairCoverage:pair45.coverage,comparison:pp45.shared,boundary:b45.status,boundaryMatches:b45.events[0].matched,tones:scan45.points.flatMap(p=>p.events).reduce((o,x)=>(o[x.verdict.tone]=(o[x.verdict.tone]||0)+1,o),{})}));

 require('../src/predictions/jaimini/jemini_prediction.js');
 const V46=require('../src/predictions/analysis/event_verification.js'),U46=require('../src/predictions/ui/event_verification_ui.js');
 const chara46=V46.charaContext(natD1,life);
 assert.equal(chara46.periods.length,12);assert.equal(chara46.periods[0].start,life.at);
 for(let i=1;i<12;i++)assert.equal(chara46.periods[i].start,chara46.periods[i-1].end);
 const range46=V46.windows(life,{ids:life.events.map(e=>e.id)});
 assert.equal(range46.coverage,100);assert.equal(range46.windows.length,life.intervals.length);
 const annual46=V46.calendar(life,{year:2027,ids:ids45});
 assert.equal(annual46.months.length,12);assert.ok(annual46.months.every(x=>x.coverage===100&&x.rows.length===4));
 assert.ok(Math.abs(annual46.months.reduce((s,m)=>s+m.end-m.start,0)-365*86400000)<1);
 const methods46=V46.crossCheck(life,chara46,s45,'income',{point:scan45.points[0]});
 assert.equal(methods46.methods.length,5);assert.equal(methods46.known,5);assert.equal(methods46.actualSample,true);
 const noSample46=V46.crossCheck(life,chara46,s45+1000,'income',{point:scan45.points[0]});
 assert.equal(noSample46.actualSample,false);assert.equal(noSample46.methods[3].tone,'undetermined');assert.equal(noSample46.methods[4].tone,'undetermined');
 assert.strictEqual(global.BIRTH,primary);assert.strictEqual(global.VIMSH,primaryTree);
 const fixture46={chara:chara46,methods:methods46,summary:{intervals:range46.windows.length,concurrent:range46.concurrent,calendarYear:2027,tracks:life.events.length,methodCounts:[methods46.known,noSample46.known],annualCoverage:annual46.yearSummary.coverage}};
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT46_VERIFICATION_SWISS.json'),JSON.stringify(fixture46)+'\n');
 const newScripts46=['src/predictions/analysis/event_verification.js','src/predictions/ui/event_verification_ui.js'].map(p=>'<script>'+fs.readFileSync(path.join(dir,p),'utf8').replace(/<\/script/gi,'<\\/script')+'</script>').join('');
 const freeze46=JSON.stringify({chara:chara46}).replace(/</g,'\\u003c');
 const preview46=preview45.replace('Lifetime timing & partner · Agent45','Lifetime timing & event verification · Agent46').replace('</main>',U46.render(life,{preview:true})+'</main>').replace('LIFETIME_TIMING_OVERLAY_UI.bind(document.body,fixture45.pair.a,{preview:true,fixture:fixture45});','const binding45=LIFETIME_TIMING_OVERLAY_UI.bind(document.body,fixture45.pair.a,{preview:true,fixture:fixture45});').replace('</body>',newScripts46+'<script>EVENT_VERIFICATION_UI.bind(document.body,fixture45.pair.a,{preview:true,overlayBinding:binding45,fixture:{...fixture45,...'+freeze46+'}});</script></body>');
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT46_VERIFICATION_PREVIEW.html'),preview46);
 console.log('AGENT46 SWISS VERIFICATION PASS',JSON.stringify(fixture46.summary));

 const M47=require('../src/predictions/analysis/multiyear_forecast.js'),U47=require('../src/predictions/ui/multiyear_forecast_ui.js');
 const ids47=['income','career','business','marriage','children','property'],a47=O45.localDateTime('2027-01-01','00:00',5.5),b47=O45.localDateTime('2029-01-01','00:00',5.5);
 const report47=await M47.scan(c45,{start:a47,end:b47,ids:ids47,stepDays:30,refine:6,chara:chara46,yieldUI:async()=>{}});
 assert.ok(['calculated','partial'].includes(report47.status),report47.error);assert.equal(report47.years.length,2);assert.equal(report47.plan.ids.length,6);
 assert.equal(report47.points.length,report47.plan.times.length);assert.equal(report47.points[0].at,a47);assert.equal(report47.points.at(-1).at,b47-1);
 assert.ok(report47.points.every(x=>x.events.length===6&&x.sd?.start<=x.at&&x.at<x.sd?.end&&x.ca?.start<=x.at&&x.at<x.ca?.end));
 assert.ok(report47.annualCharts>=2&&report47.annualCharts<=4);assert.equal(report47.charaADCount,144);
 const sd47=M47.sookshma(c45.tree);assert.ok(sd47.length>6500&&sd47[0].start===life.start&&sd47.at(-1).end===life.end);for(let i=1;i<sd47.length;i++)assert.equal(sd47[i].start,sd47[i-1].end);
 require('../src/core/sarvatobhadra_extended.js');require('../src/core/panchang_engine.js');require('../src/core/sarvatobhadra_muhurta.js');require('../src/core/upagraha_engine.js');require('../src/core/sarvatobhadra_finder.js');
 const el47=report47.episodes.find(x=>M47.ELECTION_MAP[x.id]&&x.peak);
 assert.ok(el47,'Expected at least one mapped reinforced episode for fixture');
 const start47=el47.peak.at,end47=Math.min(start47+6*3600000,el47.end);
 const elect47=await M47.election(c45,el47,{start:start47,end:end47,place:{lat:19.076,lon:72.8777,offset:5.5},stepMinutes:60,yieldUI:async()=>{}});
 assert.ok(['partial','calculated'].includes(elect47.status),elect47.error);assert.ok(elect47.rows.length>0);assert.ok(elect47.rows.every(x=>x.at>=el47.start&&x.at<el47.end&&['clear','conditional','blocked','unknown'].includes(x.status)));
 assert.ok(elect47.rows.some(x=>x.checks.length>0),JSON.stringify(elect47.rows).slice(0,1000));
 assert.strictEqual(global.BIRTH,primary);assert.strictEqual(global.VIMSH,primaryTree);
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT47_MULTIYEAR_SWISS.json'),JSON.stringify({report:report47,election:elect47})+'\n');
 const scripts47=['src/predictions/analysis/multiyear_forecast.js','src/predictions/ui/multiyear_forecast_ui.js'].map(p=>'<script>'+fs.readFileSync(path.join(dir,p),'utf8').replace(/<\/script/gi,'<\\/script')+'</script>').join('');
 const frozen47=JSON.stringify(report47).replace(/</g,'\\u003c'),electFrozen47=JSON.stringify(elect47).replace(/</g,'\\u003c');
 const preview47=preview46.replace('Lifetime timing & event verification · Agent46','Multi-year forecast & event verification · Agent47').replace('</main>',U47.render(life,{preview:true,birth:primary})+'</main>').replace('</body>',scripts47+'<script>const report47='+frozen47+';MULTIYEAR_FORECAST_UI.bind(document.body,fixture45.pair.a,{preview:true,fixture:report47});document.querySelector("[data-mf47-election]").innerHTML=MULTIYEAR_FORECAST_UI.electionHTML('+electFrozen47+');</script></body>');
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT47_MULTIYEAR_PREVIEW.html'),preview47);
 console.log('AGENT47 SWISS MULTIYEAR PASS',JSON.stringify({samples:report47.points.length,coarse:report47.plan.coarseCount,added:report47.plan.refinedCount,years:report47.years.length,activityRows:report47.points.reduce((s,x)=>s+x.events.length,0),refined:report47.plan.candidates.length,eligible:report47.plan.eligible,episodes:report47.episodes.length,reinforced:report47.episodes.filter(x=>x.peak).length,sd:report47.sdCount,charaAD:report47.charaADCount,annual:report47.annualCharts,election:eventSummary47(elect47)}));
 function eventSummary47(r){return {event:r.event,rows:r.rows.length,status:r.status,tones:r.rows.reduce((m,x)=>(m[x.status]=(m[x.status]||0)+1,m),{})};}
 const A48=require('../src/predictions/analysis/event_activation.js'),U48=require('../src/predictions/ui/event_activation_ui.js');
 const report48=await A48.scan(c45,{mode:'year',date:'2027-06-02',ids:ids47,strength,yieldUI:async()=>{}});
 assert.ok(['calculated','partial'].includes(report48.status),report48.error);
 assert.equal(report48.av.status,'calculated',report48.av.reason);assert.equal(report48.av.total,337);assert.equal(report48.av.sav.reduce((a,b)=>a+b,0),337);
 assert.equal(report48.points.length,53);assert.equal(report48.snapshotCount,53);assert.equal(report48.groups.length,12);
 assert.ok(report48.points.every(p=>p.houses.length===12&&p.planets.length===9&&p.periods.length===4&&p.events.length===6&&p.snapshotCalls===1&&p.dt.status==='calculated'));
 assert.ok(report48.points.every(p=>p.houses.filter(h=>h.double).map(h=>h.house).join(',')===p.dt.common.join(',')));
 assert.ok(report48.points.every(p=>p.planets.filter(g=>g.planet==='Rahu'||g.planet==='Ketu').every(g=>g.bav==null&&g.strength==null)));
 assert.ok(report48.points.every(p=>p.events.every(e=>e.matrix.length===4&&e.natal.divisional.length>=2&&e.base&&e.matrix.every(m=>m.start<=p.at&&p.at<m.end))));
 assert.ok(report48.strength.rows.every(x=>x.fullRatio===null&&x.fullTotal===null));
 const point48=report48.points[0];for(const e of point48.events){const original=life.events.find(q=>q.id===e.id),i=global.LIFETIME_EVENT_GRAPH.indexAt(life,point48.at);assert.deepEqual([e.base.support,e.base.competing,e.base.coverage],original.scores[i].slice(0,3));}
 const direct48=await A48.scan(c45,{mode:'day',date:'2027-01-01',ids:[ids47[0]],yieldUI:async()=>{}});
 assert.equal(direct48.points.length,1);assert.equal(direct48.points[0].at,point48.at);assert.equal(direct48.strength.rows.length,7);
 const bad48=await A48.scan(c45,{mode:'day',date:'2027-01-01',ids:[ids47[0]],avProvider:{computeAllBAV:()=>({}),computeSAV:()=>[]},yieldUI:async()=>{}});
 assert.equal(bad48.av.status,'undetermined');assert.equal(bad48.points[0].events[0].status,'undetermined');assert.equal(bad48.points[0].houses[0].sav,null);
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT48_ACTIVATION_SWISS.json'),JSON.stringify(report48)+'\n');
 const scripts48=['src/predictions/analysis/event_activation.js','src/predictions/ui/event_activation_ui.js'].map(p=>'<script>'+fs.readFileSync(path.join(dir,p),'utf8').replace(/<\/script/gi,'<\\/script')+'</script>').join('');
 const frozen48=JSON.stringify(report48).replace(/</g,'\\u003c');
 const preview48=preview47.replace('Multi-year forecast & event verification · Agent47','Event activation & strength verification · Agent48').replace('</main>',U48.render(life,{preview:true})+'</main>').replace(/<\/body><\/html>\s*$/,scripts48+'<script>EVENT_ACTIVATION_UI.bind(document.body,fixture45.pair.a,{preview:true,fixture:'+frozen48+'});</script></body></html>');
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT48_ACTIVATION_PREVIEW.html'),preview48);
 console.log('AGENT48 SWISS ACTIVATION PASS',JSON.stringify({samples:report48.points.length,activityRows:report48.points.reduce((sum,p)=>sum+p.events.length,0),SAV:report48.av.total,annual:report48.annualCharts,strict:report48.points.flatMap(p=>p.events).filter(e=>e.strict).length,contradictions:report48.points.flatMap(p=>p.events).filter(e=>e.contradiction).length,unknown:report48.points.flatMap(p=>p.events).filter(e=>e.status==='undetermined').length}));
 const H49=require('../src/predictions/analysis/historical_refinement.js'),U49=require('../src/predictions/ui/historical_refinement_ui.js'),K49=global.KP_FOURTH_HOUSE_TRANSCRIPT;
 const kp49=K49.evaluate(c45.kpData,K49.chainAt(c45.tree,+now));
 assert.equal(kp49.status,'calculated');assert.equal(kp49.rows.length,6);assert.equal(kp49.csl,c45.kpData.cuspLords[3].subLord);assert.deepEqual(kp49.houses,c45.kpData.byPlanet[kp49.csl].houses);
 assert.equal(kp49.periods.length,2);
 assert.ok(K49.renderResult(kp49).includes('Source-specific checks'));
 assert.ok(global.KUNDLI_REPORT.kpHTML(global.KUNDLI_REPORT.kpReport(natD1,{at:strengthAt,offset:life.offset,reference:+now,data:c45.kpData})).includes('Fourth-house CSL'));
 const graph49=H49.series(life,{start:Date.UTC(2020,0,1),end:Date.UTC(2026,0,1),ids:['income','career','property'],p:H49.DEFAULT});
 assert.equal(graph49.tracks.length,3);for(const t of graph49.tracks)for(const x of t.points)assert.deepEqual([x.baseline.support,x.baseline.competing,x.baseline.coverage],[x.candidate.support,x.candidate.competing,x.candidate.coverage]);
 // Synthetic test labels only. These are not asserted as the native's actual events.
 const records49=[{date:'2010-02-01',until:'2010-02-03',eventId:'income',outcome:'occurred'},{date:'2014-02-01',eventId:'career',outcome:'absent'},{date:'2020-02-01',until:'2020-02-03',eventId:'property',outcome:'occurred'},{date:'2025-03-01',eventId:'income',outcome:'absent'}];
 const opt49={...H49.DEFAULT,split:Date.UTC(2018,0,1),asOf:+now},review49=H49.review(life,records49,opt49),locked49=H49.freeze(life,records49,opt49),later49=H49.reveal(life,locked49);
 assert.equal(review49.rows.length,2);assert.equal(review49.laterCount,2);assert.equal(later49.rows.length,2);assert.deepEqual(review49.baseline,review49.candidate);assert.deepEqual(later49.baseline,later49.candidate);
 assert.ok(H49.record(life,{date:'2028-01-01',eventId:'income',outcome:'occurred'},[],+now).error);
 const custom49={...H49.DEFAULT,weights:{...H49.DEFAULT.weights,cusp:2,md:0.5}},customGraph49=H49.series(life,{start:Date.UTC(2020,0,1),end:Date.UTC(2026,0,1),ids:['income'],p:custom49});
 assert.ok(customGraph49.tracks[0].points.some(x=>x.baseline.support!==x.candidate.support));
 const fixture49={kp:kp49,asOf:+now,graph:graph49,customGraph:customGraph49,syntheticTest:{review:review49,later:later49},syntheticNote:'Synthetic validation labels only; not observed native events.'};
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT49_REFINEMENT_SWISS.json'),JSON.stringify(fixture49)+'\n');
 const scripts49=['src/predictions/kp/KP_fourth_house_transcript.js','src/predictions/analysis/historical_refinement.js','src/predictions/ui/historical_refinement_ui.js'].map(p=>'<script>'+fs.readFileSync(path.join(dir,p),'utf8').replace(/<\/script/gi,'<\\/script')+'</script>').join('');
 const section49=K49.renderResult(kp49)+U49.render(life,{preview:true,asOf:+now});
 const preview49=preview48.replace('Event activation & strength verification · Agent48','KP fourth house & historical refinement · Agent49').replace('</main>',section49+'</main>').replace(/<\/body><\/html>\s*$/,scripts49+'<script>HISTORICAL_REFINEMENT_UI.bind(document.body,fixture45.pair.a,{preview:true,asOf:'+(+now)+'});</script></body></html>');
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT49_REFINEMENT_PREVIEW.html'),preview49);
 console.log('AGENT49 SWISS REFINEMENT PASS',JSON.stringify({csl:kp49.csl,houses:kp49.houses,rows:kp49.rows.map(x=>[x.id,x.tone,x.hit,x.alt]),activePeriods:kp49.periods.map(x=>x.lord),graphTracks:graph49.tracks.length,graphIntervals:graph49.tracks[0].points.length,syntheticReview:review49.rows.length,syntheticLater:later49.rows.length}));
 require('../src/predictions/kp/KP_prediction_8.js');
 const C50=require('../src/predictions/kp/KP_cusp_coverage_audit.js'),M50=require('../src/predictions/analysis/multi_system_timing.js'),U50=require('../src/predictions/ui/multi_system_timing_ui.js');
 const audit50=C50.evaluate(c45.kpData,{chain:K49.chainAt(c45.tree,+now)});
 assert.equal(audit50.calculated,12);assert.equal(audit50.rows.length,12);assert.equal(audit50.totals.topics,13);assert.equal(audit50.totals.guide,14);assert.equal(audit50.totals.fourth,6);
 assert.equal(audit50.rows.reduce((n,x)=>n+x.legacyCount,0),audit50.totals.legacy);
 assert.ok(audit50.rows[6].topics.some(x=>x.alternateGuide?.differentCusp));assert.equal(audit50.rows[3].fourth.csl,kp49.csl);
 assert.equal(C50.evaluate({...c45.kpData,warning:'Synthetic mismatch'}).calculated,0);
 const cal50=await M50.scan(c45,{from:'2026-01-01',to:'2027-12-31',stepDays:14,ids:['income','career','property'],strength,chara:chara46,yieldUI:async()=>{}});
 assert.ok(['calculated','partial'].includes(cal50.status),cal50.error);
 assert.equal(cal50.points.length,54);assert.equal(cal50.snapshotCount,54);assert.equal(cal50.methods,11);assert.equal(cal50.years.length,2);
 assert.ok(cal50.points.every(p=>p.events.length===3&&p.snapshotCalls===1&&p.events.every(e=>e.methods.length===11&&e.matrix.length===4)));
 for(const p of cal50.points)for(const e of p.events){const original=life.events.find(x=>x.id===e.id),i=global.LIFETIME_EVENT_GRAPH.indexAt(life,p.at);assert.deepEqual([e.base.support,e.base.competing,e.base.coverage],original.scores[i].slice(0,3));}
 // Synthetic labels exercise timestamp and range behavior only. Never represented as the native's actual history.
 const hist50=await M50.scan(c45,{mode:'history',stepDays:1,asOf:+now,records:[{id:'test50-a',eventId:'income',date:'2020-02-01',time:'12:00',outcome:'occurred'},{id:'test50-b',eventId:'career',date:'2020-02-01',until:'2020-02-03',outcome:'occurred'},{id:'test50-c',eventId:'property',date:'2025-02-01',outcome:'absent'}],strength,chara:chara46,yieldUI:async()=>{}});
 assert.equal(hist50.points.length,4);assert.equal(hist50.snapshotCount,4);assert.equal(hist50.points[0].events.length,2);assert.equal(hist50.history[0].samples,1);assert.equal(hist50.history[1].samples,3);assert.equal(hist50.history[2].samples,1);
 assert.equal(hist50.points[0].at,Date.UTC(2020,1,1,6,30));
 const missing50=await M50.scan(c45,{from:'2026-01-01',to:'2026-01-01',stepDays:1,ids:['income'],snapshot:()=>{throw Error('Synthetic provider failure');},strength,chara:chara46,yieldUI:async()=>{}});
 assert.equal(missing50.status,'partial');assert.equal(missing50.points[0].events[0].strict,null);assert.equal(missing50.points[0].events[0].methods.find(x=>x.id==='sbc').tone,'undetermined');
 const fixture50={audit:audit50,report:cal50,syntheticHistorySummary:hist50.history,syntheticNote:'Synthetic test labels only; not observed native events.'};
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT50_MULTI_SYSTEM_SWISS.json'),JSON.stringify(fixture50)+'\n');
 const scripts50=['src/predictions/kp/KP_cusp_coverage_audit.js','src/predictions/analysis/multi_system_timing.js','src/predictions/ui/multi_system_timing_ui.js'].map(p=>'<script>'+fs.readFileSync(path.join(dir,p),'utf8').replace(/<\/script/gi,'<\\/script')+'</script>').join('');
 const frozen50=JSON.stringify(cal50).replace(/</g,'\\u003c');
 const preview50=preview49.replace('KP fourth house & historical refinement · Agent49','12-cusp audit & multi-system timing · Agent50').replace('</main>',U50.render(life,{preview:true,audit:audit50})+'</main>').replace(/<\/body><\/html>\s*$/,scripts50+'<script>MULTI_SYSTEM_TIMING_UI.bind(document.body,fixture45.pair.a,{preview:true,fixture:'+frozen50+'});</script></body></html>');
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT50_MULTI_SYSTEM_PREVIEW.html'),preview50);
 console.log('AGENT50 SWISS MULTI SYSTEM PASS',JSON.stringify({cusps:audit50.calculated,coverage:audit50.totals,unmapped:audit50.unmapped,samples:cal50.points.length,activityRows:cal50.points.flatMap(p=>p.events).length,methods:cal50.methods,strict:cal50.points.flatMap(p=>p.events).filter(e=>e.strict===true).length,annualCharts:cal50.annualCharts,complete:cal50.points.flatMap(p=>p.events).filter(e=>e.known===11).length,syntheticHistorical:hist50.history.map(x=>[x.id,x.samples,x.strictKnown])}));

 const R51=require('../src/predictions/kp/KP_registry_audit.js'),UI51=require('../src/predictions/ui/kp_registry_audit_ui.js');
 const a51=R51.evaluate(c45.kpData,c45.profiles);
 assert.equal(a51.totals.registered,406);assert.equal(a51.totals.valid,406);assert.equal(a51.totals.groups,341);assert.equal(a51.totals.conflictGroups,5);assert.equal(a51.totals.conflictingRows,14);assert.ok(a51.houses.every(x=>x.reviewed>0));assert.ok(a51.scored.every(x=>x.status!=='unknown'));
 const reviewed51=a51.rows.filter(x=>x.eligible),selected51=reviewed51.find(x=>a51.byId[x.id].status==='full'&&x.track==='career')??reviewed51.find(x=>a51.byId[x.id].status==='full'&&x.track)??reviewed51.find(x=>a51.byId[x.id].status==='linked'&&x.track==='career')??reviewed51.find(x=>x.track==='career');
 const from51=global.LIFETIME_TIMING_OVERLAY.localDateTime('2026-01-01','00:00',life.offset),to51=global.LIFETIME_TIMING_OVERLAY.localDateTime('2028-01-01','00:00',life.offset);
 const interval51=R51.timeline(life,selected51,a51.byId[selected51.id],c45.profiles,{start:from51,end:to51});
 assert.equal(interval51.coverageMs,to51-from51);assert.ok(interval51.rows.length>0&&interval51.rows.every(w=>w.levels.length===3));
 for(const w of interval51.rows){const score=life.events.find(e=>e.id===selected51.track).scores[w.index];assert.deepEqual([w.baseline.support,w.baseline.competing,w.baseline.coverage],score.slice(0,3));}
 const refined51=await R51.refine(c45,selected51,a51.byId[selected51.id],{day:'2027-06-02',yieldUI:async()=>{}});
 assert.ok(['calculated','partial'].includes(refined51.status),refined51.error);
 assert.equal(refined51.coverageMs+refined51.excludedMs,86400000);assert.ok(refined51.roots.length>0&&refined51.roots.every(q=>q.hi-q.lo<=1000));assert.ok(refined51.rows.every(q=>q.fast.rows.length===2&&q.fast.known));
 const bad51=R51.evaluate({...c45.kpData,warning:'Synthetic cusp mismatch'},c45.profiles);assert.equal(bad51.counts.unknown,bad51.totals.reviewed);
 const slim51={name:life.name,reference:life.reference,offset:life.offset,start:life.start,end:life.end,intervals:life.intervals,events:life.events.map(e=>({id:e.id,name:e.name,scores:e.scores.map(x=>x.slice(0,3))}))};
 const fixture51={audit:a51,profiles:c45.profiles,life:slim51,selected:selected51.id,interval:interval51,boundary:refined51};
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT51_KP_REGISTRY_SWISS.json'),JSON.stringify(fixture51)+'\n');
 const scripts51=['src/predictions/analysis/lifetime_timing_overlay.js','src/predictions/kp/KP_registry_audit.js','src/predictions/ui/kp_registry_audit_ui.js'].map(p=>'<script>'+fs.readFileSync(path.join(dir,p),'utf8').replace(/<\/script/gi,'<\\/script')+'</script>').join('');
 const fixtureText51=JSON.stringify(fixture51).replace(/</g,'\\u003c');
 const preview51='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Agent51 · Advanced KP Rule Review</title><style>body{margin:0;background:#f4f6fb;color:#1e293b;font:15px system-ui,sans-serif}main{max-width:1320px;margin:auto;padding:20px}h1{font-size:25px;margin:0} .kp51{background:white} @media(max-width:600px){main{padding:8px}}</style></head><body><main><h1>Advanced KP registry &amp; timing</h1><p>Swiss natal fixture · 7 Oct 1977, 23:45, Mumbai. Traditional symbolic rule checks only.</p>'+UI51.render(slim51,a51,{preview:true})+'</main>'+scripts51+'<script>const fixture51='+fixtureText51+'; KP_REGISTRY_AUDIT_UI.bind(document.body,fixture51.life,fixture51.audit,{profiles:fixture51.profiles,preview:true,fixture:{id:fixture51.selected,boundary:fixture51.boundary}});</script></body></html>';
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT51_KP_REGISTRY_PREVIEW.html'),preview51);
 console.log('AGENT51 SWISS REGISTRY PASS',JSON.stringify({totals:a51.totals,counts:a51.counts,master:a51.master.status,selected:selected51.name,selectedNatal:a51.byId[selected51.id].status,windows:interval51.rows.length,full:interval51.counts.full,linked:interval51.counts.linked,roots:refined51.roots.length,segments:refined51.rows.length,calls:refined51.calls,excludedMs:refined51.excludedMs}));

 const P52=require('../src/predictions/analysis/event_phaladesh_synthesis.js'),UI52=require('../src/predictions/ui/event_phaladesh_synthesis_ui.js'),ids52=['income','career','promotion','marriage','property','business'],guide52=P52.guideNatal(life,c45.kpData,c45.profiles);
 assert.equal(Object.keys(guide52).length,15);assert.equal(guide52.business[0].cusp,10);assert.equal(guide52.business[0].trackCusp,7);assert.equal(guide52.travel[0].cusp,12);assert.equal(guide52.education.length,2);assert.equal(guide52.obligations.length,2);
 const yr52=P52.report(life,{mode:'year',ids:ids52}),age52=P52.report(life,{mode:'age',ids:ids52});
 assert.ok(yr52.groups.length>=120);assert.ok(age52.groups.length>=120);for(const report of [yr52,age52])assert.equal(report.groups.reduce((s,g)=>s+g.end-g.start,0),life.end-life.start);
 const y52=yr52.groups.find(g=>g.key==='2027');assert.ok(y52&&y52.rows.length===6);assert.ok(y52.pairs.every(p=>p.ms<=y52.end-y52.start&&p.cleanMs<=p.ms));
 const win52=P52.segments(life,{start:y52.start,end:y52.end,ids:ids52});
 assert.equal(win52.covered,y52.end-y52.start);for(const w of win52.windows)for(const x of w.rows){const baseline=life.events.find(e=>e.id===x.id).scores[w.index];assert.deepEqual([x.support,x.competing,x.coverage],baseline.slice(0,3));}
 // Exact period covers whole 2027; Swiss transit samples are distinct.
 const samples52=await P52.samplePeriod(c45,y52,ids52,{stepDays:14,strength,chara:chara46,yieldUI:async()=>{}});
 assert.ok(['calculated','partial'].includes(samples52.status),samples52.error);assert.equal(samples52.points.length,27);assert.equal(samples52.snapshotCount,27);assert.ok(samples52.points.every(x=>x.events.length===6));
 const ss52=P52.sampleSummary(samples52,ids52,y52);assert.equal(ss52.instants,27);assert.equal(ss52.activities.length,6);assert.ok(ss52.activities.every(x=>x.samples===27));
 const p52=ss52.points[0],w52=win52.windows.find(w=>w.start<=p52.at&&p52.at<w.end),ex52=P52.inspect(life,w52,'business',{guides:guide52,profiles:c45.profiles,legacy:a51,sample:p52});
 assert.equal(ex52.sample.event.methods.length,11);assert.equal(ex52.guide[0].natal.cuspDifferent,true);assert.ok(ex52.divisions.some(x=>x.div===9)&&ex52.divisions.some(x=>x.div===10));assert.ok(ex52.parts.length>0);assert.ok(ex52.legacy.length>0&&ex52.legacy.every(x=>x.id.startsWith('KP8-')));assert.equal(P52.inspect(life,w52,'business',{guides:guide52,profiles:c45.profiles,sample:{...p52,at:w52.end}}).sample,null);
 const hist52=P52.observations(life,[{eventId:'income',date:'2020-02-01',time:'12:00',outcome:'occurred'},{eventId:'career',date:'2020-02-01',until:'2020-02-03',outcome:'absent'},{eventId:'career',date:'2020-02-02',outcome:'absent'}],{asOf:+now});
 assert.equal(hist52.rows.length,2);assert.equal(hist52.errors.length,1);assert.equal(hist52.rows[0].precision,'instant');assert.equal(hist52.rows[1].precision,'range');
 const fixture52={life,guides:guide52,profiles:c45.profiles,legacy:a51,ids:ids52,group:'2027',samples:samples52,yearSummary:yr52.groups.map(g=>({key:g.key,start:g.start,end:g.end,rows:g.rows,pairCount:g.pairs.length,concurrencyMs:g.concurrencyMs})),ageSummary:age52.groups.map(g=>({key:g.key,start:g.start,end:g.end,rows:g.rows,pairCount:g.pairs.length})),syntheticHistorySummary:hist52,syntheticNote:'Synthetic test records only; not observed native events.'};
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT52_PHALADESH_SWISS.json'),JSON.stringify(fixture52)+'\n');
 const scripts52=['src/predictions/analysis/lifetime_timing_overlay.js','src/predictions/analysis/lifetime_event_graph.js','src/predictions/analysis/event_verification.js','src/predictions/analysis/multi_system_timing.js','src/predictions/kp/KP_registry_audit.js','src/predictions/analysis/event_phaladesh_synthesis.js','src/predictions/ui/event_phaladesh_synthesis_ui.js'].map(p=>'<script>'+fs.readFileSync(path.join(dir,p),'utf8').replace(/<\/script/gi,'<\\/script')+'</script>').join('');
 const fixtureText52=JSON.stringify({life,guides:guide52,profiles:c45.profiles,legacy:a51,ids:ids52,group:'2027',samples:samples52}).replace(/</g,'\\u003c');
 const preview52='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Agent52 · Event Phaladesh Synthesis</title><style>body{margin:0;background:#f4f6fb;color:#1e293b;font:15px system-ui,sans-serif}main{max-width:1320px;margin:auto;padding:18px}h1{font-size:25px;margin:0}.ps52{background:#fff}@media(max-width:600px){main{padding:8px}}</style></head><body><main><h1>Event Phaladesh · Year and age explorer</h1><p>Swiss natal fixture · 7 Oct 1977, 23:45, Mumbai. Traditional symbolic rule checks only.</p>'+UI52.render(life,{preview:true})+'</main>'+scripts52+'<script>const fixture52='+fixtureText52+';EVENT_PHALADESH_SYNTHESIS_UI.bind(document.body,fixture52.life,{guides:fixture52.guides,profiles:fixture52.profiles,legacy:fixture52.legacy,preview:true,fixture:fixture52});</script></body></html>';
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT52_PHALADESH_PREVIEW.html'),preview52);
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT52_PHALADESH_YEAR_REPORT.csv'),P52.csv(yr52)+'\r\n');
 console.log('AGENT52 SWISS PHALADESH PASS',JSON.stringify({years:yr52.groups.length,ages:age52.groups.length,activities:ids52.length,windows2027:win52.windows.length,pairs2027:y52.pairs.length,concurrentDays:y52.concurrencyMs/86400000,cleanConcurrentDays:y52.cleanConcurrencyMs/86400000,snapshots:samples52.snapshotCount,activityRows:samples52.points.flatMap(x=>x.events).length,strictPairs:ss52.pairs.length,guideVariants:Object.values(guide52).flat().length,syntheticHistory:hist52.rows.length}));

 const J53=require('../src/predictions/analysis/joint_partner_prediction.js'),JU53=require('../src/predictions/ui/joint_partner_prediction_ui.js');
 const joint53=J53.compare(life,p45.life),ids53=['income','career','business','property'];
 assert.equal(joint53.coverage,100);assert.equal(joint53.windows.length,pair45.windows.length);assert.equal(joint53.windows.reduce((n,w)=>n+w.end-w.start,0),joint53.end-joint53.start);
 const years53=J53.groups(joint53),year53=years53.find(x=>x.year===2027),sum53=J53.summarize(joint53,year53,ids53);
 assert.equal(years53.reduce((n,g)=>n+g.end-g.start,0),joint53.end-joint53.start);
 for(const w of J53.slice(joint53,year53.start,year53.end))for(const id of ids53){const r=J53.eventRow(joint53,w,id);assert.deepEqual([r.a.support,r.a.competing,r.a.coverage],life.events.find(e=>e.id===id).scores[w.a].slice(0,3));assert.deepEqual([r.b.support,r.b.competing,r.b.coverage],p45.life.events.find(e=>e.id===id).scores[w.b].slice(0,3));}
 const details53={guidesA:guide52,guidesB:P52.guideNatal(p45.life,p45.kpData,p45.profiles),profilesA:c45.profiles,profilesB:p45.profiles,legacyA:a51,legacyB:R51.evaluate(p45.kpData,p45.profiles)};
 const w53=J53.slice(joint53,year53.start,year53.end)[0],d53=J53.inspect(joint53,w53,'business',details53);assert.equal(d53.aDetail.w.md,life.intervals[w53.a].md);assert.equal(d53.bDetail.w.md,p45.life.intervals[w53.b].md);assert.ok(d53.aDetail.guide.length&&d53.bDetail.guide.length);assert.ok(d53.aDetail.legacy.length&&d53.bDetail.legacy.length);assert.ok(JU53.details(joint53,w53,'business',details53).includes('SSL houses'));
 const from53=O45.localDateTime('2027-06-02','09:00',4),to53=from53+6*3600000,place53={lat:25.2048,lon:55.2708,offset:4};
 const scan53=await J53.scan(c45,p45,{start:from53,end:to53,stepHours:1,ids:ids53,place:place53,electionId:'business',yieldUI:async()=>{}});
 assert.ok(['calculated','partial'].includes(scan53.status),scan53.error);assert.equal(scan53.points.length,6);assert.equal(scan53.snapshotBudget,12);
 for(const p of scan53.points){assert.equal(p.a.at,p.b.at);assert.equal(p.a.at,p.at);assert.ok(p.a.tara&&p.b.tara);assert.equal(p.a.tara.star,p.b.tara.star);assert.notEqual(p.a.tara.count,p.b.tara.count);assert.ok(p.a.election.checks.length&&p.b.election.checks.length);assert.equal(p.election,J53.electionStatus(p.a.election.status,p.b.election.status));assert.ok(p.a.events.every(e=>e.sbc.targets.length)&&p.b.events.every(e=>e.sbc.targets.length));assert.ok(p.a.events.every(e=>e.annual.start<=p.at&&p.at<e.annual.end));assert.ok(p.b.events.every(e=>e.annual.start<=p.at&&p.at<e.annual.end));}
 assert.ok(scan53.points.some(p=>p.a.events[0].annual.start!==p.b.events[0].annual.start));assert.strictEqual(global.BIRTH,primary);assert.strictEqual(global.VIMSH,primaryTree);
 const bad53=await J53.scan(c45,p45,{start:from53,end:to53,stepHours:1,ids:ids53,place:place53,electionId:'medical'});assert.equal(bad53.status,'unavailable');
 const freeze53={a:life,b:p45.life,details:details53,scan:scan53,year:2027};
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT53_JOINT_PARTNER_SWISS.json'),JSON.stringify({...freeze53,yearReport:years53.map(g=>J53.summarize(joint53,g))})+'\n');
 const scripts53=['src/predictions/analysis/lifetime_timing_overlay.js','src/predictions/analysis/lifetime_event_graph.js','src/predictions/analysis/event_verification.js','src/predictions/kp/KP_registry_audit.js','src/predictions/analysis/event_phaladesh_synthesis.js','src/predictions/analysis/joint_partner_prediction.js','src/predictions/ui/joint_partner_prediction_ui.js'].map(p=>'<script>'+fs.readFileSync(path.join(dir,p),'utf8').replace(/<\/script/gi,'<\\/script')+'</script>').join('');
 const txt53=JSON.stringify(freeze53).replace(/</g,'\\u003c');
 const prev53='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Agent53 · Combined Native &amp; Partner Prediction</title><style>body{margin:0;background:#f4f6fb;color:#1e293b;font:15px system-ui,sans-serif}main{max-width:1280px;margin:auto;padding:16px}h1{font-size:26px;margin:0}.jp53{background:white}</style></head><body><main><h1>Combined native &amp; partner prediction</h1><p>Swiss example: 7 Oct 1977, 23:45 Mumbai and 18 Sep 1981, 01:20 Mumbai. Live elections require the full app. Frozen example: 2 Jun 2027, Dubai, six hourly business samples.</p>'+JU53.render(life,{preview:true})+'</main>'+scripts53+'<script>const fixture53='+txt53+';JOINT_PARTNER_PREDICTION_UI.bind(document.body,fixture53.a,{fixture:fixture53,preview:true});</script></body></html>';
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT53_JOINT_PARTNER_PREVIEW.html'),prev53);
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT53_COMBINED_YEARWISE.csv'),J53.csv(joint53)+'\r\n');
 console.log('AGENT53 SWISS JOINT PASS',JSON.stringify({years:years53.length,intervals:joint53.windows.length,tracks:joint53.events.length,coverage:joint53.coverage,windows2027:sum53.windows,coincidences2027:J53.coincidences(joint53,year53,ids53).length,samples:scan53.points.length,status:scan53.status,elections:scan53.points.map(p=>p.election),tara:scan53.points[0].a.tara.name+'/'+scan53.points[0].b.tara.name}));

 const C54=require('../src/predictions/analysis/case_validation.js'),R54=require('../src/predictions/analysis/public_case_registry.js');
 assert.equal(R54.profiles.length,50);assert.equal(R54.profiles.flatMap(p=>p.events).length,121);
 const report54=await C54.runRegistry(R54.profiles,{yieldUI:async()=>{},onProgress:(n,total)=>{if(n%10===0)console.log('AGENT54 progress',n,total);}});
 assert.equal(report54.cases.length,50);assert.equal(report54.cases.filter(c=>c.status==='excluded').length,24);
 const usable54=report54.cases.filter(c=>c.status==='calculated');assert.ok(usable54.length>=20,JSON.stringify(report54.cases.filter(c=>c.status==='unavailable')));
 for(const c of usable54)for(const e of c.rows){if(e.status!=='calculated')continue;assert.ok(e.exposure.coverage>=0&&e.exposure.coverage<=1.000001);assert.ok(e.strictKP.qualifyingFraction<=e.strictKP.knownFraction+1e-8);if(e.precision!=='day')assert.equal(e.samples.length,0);if(e.precision==='day')assert.equal(e.samples.length,3);assert.ok(e.samples.every(s=>s.at>=e.window.start&&s.at<e.window.end));}
 const samples54=usable54.flatMap(c=>c.rows).flatMap(e=>e.samples);assert.ok(samples54.filter(x=>x.known===11).length>=30,JSON.stringify(samples54.filter(x=>x.error).slice(0,3)));assert.strictEqual(global.BIRTH,primary);assert.strictEqual(global.VIMSH,primaryTree);
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT54_PUBLIC_CASE_RESULTS.json'),JSON.stringify(report54)+'\n');
 fs.writeFileSync(path.join(dir,'src/predictions/analysis/public_case_results.js'),'/* Precomputed Swiss Agent54 case results (lazy loaded). */\n(function(root){root.PUBLIC_CASE_RESULTS='+JSON.stringify(report54).replace(/</g,'\\u003c')+';if(typeof module!=="undefined"&&module.exports)module.exports=root.PUBLIC_CASE_RESULTS;})(typeof window!=="undefined"?window:globalThis);\n');
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT54_PUBLIC_CASE_RESULTS.csv'),C54.csv(R54.profiles,report54)+'\r\n');
 const personal54=await C54.evaluate(c45,[{id:'synthetic-native-54',date:'2026-01-14',offset:5.5,track:'career',label:'Synthetic observation (not a user event)',outcome:'absent'}],{yieldUI:async()=>{}});
 const personalP54=await C54.evaluate(p45,[{id:'synthetic-partner-54',date:'2026-01-14',offset:5.5,track:'career',label:'Synthetic observation (not a user event)',outcome:'occurred'}],{yieldUI:async()=>{}});
 assert.equal(personal54.rows[0].window.precision,'day');assert.equal(personalP54.rows[0].samples.length,3);assert.strictEqual(global.BIRTH,primary);
 console.log('AGENT54 SWISS CASE PASS',JSON.stringify({profiles:report54.cases.length,calculated:usable54.length,excluded:report54.cases.filter(c=>c.status==='excluded').length,unavailable:report54.cases.filter(c=>c.status==='unavailable').length,events:usable54.flatMap(c=>c.rows).length,samples:samples54.length,fullSamples:samples54.filter(x=>x.known===11).length,summary:report54.summary.counts}));

 const R55=require('../src/predictions/analysis/a55_case_registry.js'),A55=require('../src/predictions/analysis/a55_refinement.js');
 assert.equal(R55.profiles.length,100);assert.equal(R55.profiles.flatMap(p=>p.events).length,264);
 const report55=await A55.runRegistry(R55.profiles,{oldArchive:report54,yieldUI:async()=>{},onProgress:(n,total)=>{if(n%10===0)console.log('AGENT55 progress',n,total);}});
 assert.equal(report55.cases.length,100);assert.equal(report55.status,'calculated');assert.equal(report55.houses.length,12);
 assert.ok(report55.overall.computed>=110);assert.ok(report55.holdout.computed>=45);
 for(const c of report55.cases)for(const r of c.rows){if(r.status!=='calculated')continue;const x=r.refined;assert.ok(x.exposure.coverage>=0&&x.exposure.coverage<=1+1e-8);assert.ok(x.periods.every(w=>w.parts.reduce((n,x)=>n+x.weight,0)===100));assert.ok(x.context.samples.every(s=>s.at>=r.window.start&&s.at<r.window.end));}
 assert.strictEqual(global.BIRTH,primary);assert.strictEqual(global.VIMSH,primaryTree);
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT55_PUBLIC_CASE_RESULTS.json'),JSON.stringify(report55)+'\n');
 fs.writeFileSync(path.join(dir,'src/predictions/analysis/a55_case_results.js'),'/* Frozen Swiss Agent55 audit, loaded on demand. */\n(function(root){root.AGENT55_CASE_RESULTS='+JSON.stringify(report55).replace(/</g,'\\u003c')+';if(typeof module!=="undefined"&&module.exports)module.exports=root.AGENT55_CASE_RESULTS;})(typeof window!=="undefined"?window:globalThis);\n');
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT55_PUBLIC_CASE_RESULTS.csv'),A55.csv(R55.profiles,report55));
 console.log('AGENT55 SWISS CASE PASS',JSON.stringify({overall:report55.overall,development:report55.development,holdout:report55.holdout,houseCoverage:report55.houses.map(x=>[x.house,x.events,x.computed]),excluded:report55.cases.filter(c=>c.status==='excluded').length,unavailable:report55.cases.filter(c=>c.status==='unavailable').map(c=>[c.id,c.reason])}));

 // Agent56: same archived routes, independently newly sourced cases, 23 vargas and additional systems.
 require('../src/features/lalkitab/lalkitab.js');require('../src/predictions/analysis/a56_vargas.js');
 const A56=require('../src/predictions/analysis/a56_methods.js'),N56=require('../src/predictions/analysis/a56_case_registry.js');
 const new56=await A55.runRegistry(N56,{yieldUI:async()=>{},onProgress:(n,total)=>console.log('AGENT56 new',n,total)});
 const reg56=[...R55.profiles,...N56],combined56={cases:[...report55.cases,...new56.cases]};
 const report56=await A56.run(reg56,combined56,{onProgress:(n,total)=>{if(n%10===0||n===total)console.log('AGENT56 progress',n,total);}});
 assert.equal(report56.profiles.length,106);assert.equal(report56.rows.length,287);assert.ok(report56.profiles.filter(p=>p.status==='calculated').length>=48);
 for(const p of report56.profiles.filter(p=>p.status==='calculated')){assert.equal(Object.keys(p.vargas.charts).length,23);assert.equal(p.av.sav.reduce((a,b)=>a+b,0),337);}
 // Separate native / partner contexts: synthetic date, not actual personal history.
 for(const [cx,bd] of [[c45,'1977-10-07'],[p45,'1981-09-18']]){
  const person={id:'synthetic56',name:'Synthetic test',cohort:'test',birth:{date:bd,rating:'user'}},profile=A56.birthProfile(cx,person);
  const observation={id:'synthetic56-e1',date:'2026-01-14',precision:'day',subtype:'business_launch',outcome:'occurred',label:'Synthetic observation (not a real user event)'};
  const row=A56.scoreRecord(cx,profile,person,observation,null);assert.equal(row.status,'calculated');assert.equal(Object.keys(row.varga.all).length,23);assert.equal(row.av.rows.length,3);
 }
 assert.equal(report56.cohorts['Agent56 new retrospective'].profiles,6);assert.strictEqual(global.BIRTH,primary);assert.strictEqual(global.VIMSH,primaryTree);
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT56_METHOD_RESULTS.json'),JSON.stringify(report56)+'\n');
 fs.writeFileSync(path.join(dir,'src/predictions/analysis/a56_case_results.js'),'/* Frozen Swiss Agent56 multi-system archive, lazy. */\n(function(root){root.AGENT56_CASE_RESULTS='+JSON.stringify(report56).replace(/</g,'\\u003c')+';if(typeof module!=="undefined"&&module.exports)module.exports=root.AGENT56_CASE_RESULTS;})(typeof window!=="undefined"?window:globalThis);\n');
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT56_METHOD_RESULTS.csv'),A56.csv(report56));
 console.log('AGENT56 SWISS METHOD PASS',JSON.stringify({profiles:report56.profiles.length,computed:report56.profiles.filter(p=>p.status==='calculated').length,rows:report56.rows.length,timed:report56.rows.filter(r=>r.status==='calculated').length,newMetrics:report56.cohorts['Agent56 new retrospective'].metrics,shift:report56.diagnostics.shift}));
 // Agent57: strict event-specific rank, same records and birth-time checks.
 const A57=require('../src/predictions/analysis/a57_unified.js');
 const r57=await A57.run(reg56,report56,combined56,{onProgress:(n,total)=>{if(n%20===0||n===total)console.log('AGENT57 progress',n,total);}});
 assert.equal(r57.profiles.length,106);assert.equal(r57.rows.length,287);assert.equal(r57.summary.timed,158);assert.equal(r57.summary.charts,54);
 assert.ok(r57.rows.filter(r=>r.status==='calculated').every(r=>r.periods.length&&r.methods.Ranked));
 assert.ok(r57.rows.filter(r=>r.status!=='calculated').every(r=>!r.methods.Ranked));
 assert.ok(r57.rows.every(r=>r.periods.every(w=>w.kp.gate!==null||w.ranking.prediction===null)));
 for(const [cx,bd] of [[c45,'1977-10-07'],[p45,'1981-09-18']]){
  const pp=A56.birthProfile(cx,{birth:{date:bd},name:'Synthetic'}),rec={date:'2026-01-14',precision:'day',subtype:'business_launch'},rr=A55.review(cx,rec,null);
  const x=A57.evaluate(cx,pp,A57.catalog.business_launch,rr.window,{clock:A57.cuspClock(rr.refined.sensitivity.variants)});
  assert.ok(x.periods.length);assert.strictEqual(global.BIRTH,primary);
 }
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT57_UNIFIED_RESULTS.json'),JSON.stringify(r57)+'\n');
 fs.writeFileSync(path.join(dir,'src/predictions/analysis/a57_case_results.js'),'/* Agent57 frozen audit; lazy. */\n(function(root){root.AGENT57_CASE_RESULTS='+JSON.stringify(r57).replace(/</g,'\\u003c')+';if(typeof module!=="undefined"&&module.exports)module.exports=root.AGENT57_CASE_RESULTS;})(typeof window!=="undefined"?window:globalThis);\n');
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT57_UNIFIED_RESULTS.csv'),A57.csv(r57));
 console.log('AGENT57 SWISS PASS',JSON.stringify(r57.summary.metrics));
 // Agent58: newly researched disjoint retrospective sample + exact birth-clock perturbations.
 const A58=require('../src/predictions/analysis/a58_calibration.js'),N58=require('../src/predictions/analysis/a58_case_registry.js');
 const new58=await A55.runRegistry(N58,{yieldUI:async()=>{},onProgress:(n,t)=>console.log('AGENT58 source cases',n,t)});
 const old56new=await A56.run(N58,new58,{onProgress:(n,t)=>console.log('AGENT58 methods',n,t)});
 // Fixed original development frequency prior; no new outcome labels used for training.
 for(const row of old56new.rows){const z=report56.frequencyPrior[row.subtype];row.methods.FrequencyPrior={prediction:z&&z.yes+z.no>=2?z.yes>=z.no:null,kind:'non-astrological',trainingOccurrences:z?.yes??0,trainingControls:z?.no??0};}
 const new57=await A57.run(N58,old56new,new58);
 const r58=await A58.run([...reg56,...N58],{profiles:[...report56.profiles,...old56new.profiles],rows:[...report56.rows,...old56new.rows]},{rows:[...r57.rows,...new57.rows]},{onProgress:(n,t)=>{if(n%10===0||n===t)console.log('AGENT58 clock audit',n,t);}});
 assert.equal(r58.profiles.length,113);assert.equal(r58.rows.length,314);assert.equal(r58.profiles.filter(p=>p.status==='calculated').length,61);
 assert.equal(r58.rows.filter(r=>r.status==='calculated').length,185);
 assert.ok(r58.profiles.filter(p=>p.status==='calculated').every(p=>p.variants.length===11&&p.variants.every(s=>s.chart?.cusps.length===12&&Object.keys(s.chart.planets).length===9)));
 for(const cx of [c45,p45]){const ss=A58.samples(cx);assert.ok(ss.every(s=>s.chart));const band=A58.yearBands(ss,A57.catalog.business_launch,120,5);assert.equal(band.length,120);assert.ok(band.some(b=>b.strength?.known===7));assert.strictEqual(global.BIRTH,primary);}
 if(process.env.AGENT58_NATIVE_PREVIEW==='1'){
  const ids=['marriage','property_purchase','business_launch','promotion','income_contract','earned_income','business_contract','initiation','higher_education','children'];
  const selected=[['Native reference','1977-10-07 23:45 Mumbai',c45],['Partner reference','1981-09-18 01:20 Mumbai',p45]].map(([name,birth,cx])=>{
   const ss=A58.samples(cx);return {name,birth,variants:ss.map(({intervals,...s})=>s),stability:Object.fromEntries(A58.RADII.map(rad=>[rad,A58.stability(ss,rad)])),events:Object.fromEntries(ids.map(id=>[id,Object.fromEntries(A58.RADII.map(rad=>[rad,A58.yearBands(ss,A57.catalog[id],120,rad)]))]))};
  });
  fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT58_NATIVE_SAMPLE.json'),JSON.stringify({profiles:selected,ids,note:'Private symbolic evidence example for the recorded clocks; no actual personal historical event was asserted. Values are not calibrated event probabilities.'})+'\n');
  console.log('AGENT58 PRIVATE PREVIEW PASS',JSON.stringify({profiles:selected.length,events:ids.length,radii:A58.RADII.length,ages:120}));
 }

 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT58_CALIBRATION_RESULTS.json'),JSON.stringify(r58)+'\n');
 fs.writeFileSync(path.join(dir,'src/predictions/analysis/a58_case_results.js'),'/* Agent58 frozen Swiss audit; lazy. */\n(function(root){root.AGENT58_CASE_RESULTS='+JSON.stringify(r58).replace(/</g,'\\u003c')+';if(typeof module!=="undefined"&&module.exports)module.exports=root.AGENT58_CASE_RESULTS;})(typeof window!=="undefined"?window:globalThis);\n');
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT58_CALIBRATION_RESULTS.csv'),A58.csv(r58));
 console.log('AGENT58 SWISS PASS',JSON.stringify({profiles:r58.profiles.length,timed:r58.rows.filter(r=>r.status==='calculated').length,ranking:r58.rankings.slice(0,12),stability:r58.stability}));

 // Agent59 untouched new-person cohort. No rule or parameter fitting on these outcomes.
 const N59=require('../src/predictions/analysis/a59_case_registry.js');
 assert.equal(N59.length,8);assert.equal(N59.flatMap(p=>p.events).length,61);assert.ok(N59.every(p=>!r58.profiles.some(x=>x.id===p.id||x.name===p.name)));
 const h55=await A55.runRegistry(N59,{yieldUI:async()=>{},onProgress:(n,t)=>console.log('AGENT59 independent source cases',n,t)});
 const h56=await A56.run(N59,h55,{onProgress:(n,t)=>console.log('AGENT59 method comparison',n,t)});
 // Freeze the same original development-only prior used in Agent58.
 for(const row of h56.rows){const z=report56.frequencyPrior[row.subtype];row.methods.FrequencyPrior={prediction:z&&z.yes+z.no>=2?z.yes>=z.no:null,kind:'non-astrological',trainingOccurrences:z?.yes??0,trainingControls:z?.no??0};}
 const h57=await A57.run(N59,h56,h55);
 const h58=await A58.run(N59,h56,h57,{onProgress:(n,t)=>console.log('AGENT59 birth-clock audit',n,t)});
 assert.equal(h58.rows.length,61);assert.equal(h58.profiles.filter(p=>p.status==='calculated').length,8);assert.ok(h58.rows.every(r=>r.status==='calculated'&&r.variants.length===11));
 for(const r of h58.rows){const event=N59.find(p=>p.id===r.person).events.find(e=>e.id===r.id);r.opportunity=event.opportunity??null;r.eventOffset=event.offset??null;}

 // Nominal-clock local timing contrast: full adjacent +/-90-day opportunity band.
 // This is not a verified non-event interval; only the observed nomination outcome is labelled.
 for(const person of N59){
  const cx=global.CASE_VALIDATION.cast(person),sample=A58.sample(cx,0);
  for(const row of h58.rows.filter(r=>r.person===person.id&&r.precision==='day')){
   const win=row.window,route=A57.catalog[row.subtype],day=86400000,wide={start:win.start-90*day,end:win.end+90*day},parts=A58.evaluate(sample,route,wide).periods,near={};
   for(const k of ['ADSL','ADSSL','MDSSL','PDSL','PDSSL','CSL_DashaChain']){
    const active=parts.filter(p=>p.result[k]===true),x=A58.exposure(parts,wide,k),gap=active.length?Math.min(...active.map(p=>Math.max(0,win.start-p.end,p.start-win.end)/day)):null;
    near[k]={nearestGapDays:gap,contextExposure:x.support,contextCoverage:x.coverage};
   }
   row.near=near;
  }
 }
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT59_HOLDOUT_RAW.json'),JSON.stringify(h58)+'\n');
 console.log('AGENT59 SWISS HOLDOUT PASS',JSON.stringify({profiles:h58.profiles.length,rows:h58.rows.length,positives:h58.rows.filter(x=>x.outcome==='occurred').length,controls:h58.rows.filter(x=>x.outcome==='absent').length}));

 // Agent59 targeted extension is kept separate from the disjoint award-opportunity cohort.
 const X59=require('../src/predictions/analysis/a59_extended_registry.js');
 assert.equal(X59.length,14);assert.equal(X59.flatMap(x=>x.events).length,36);
 assert.ok(X59.every(p=>![...r58.profiles,...h58.profiles].some(x=>x.id===p.id||x.name===p.name)));
 const x55=await A55.runRegistry(X59,{yieldUI:async()=>{},onProgress:(n,t)=>console.log('AGENT59 targeted registry',n,t)});
 const x56=await A56.run(X59,x55,{onProgress:(n,t)=>console.log('AGENT59 targeted methods',n,t)});
 for(const row of x56.rows){const z=report56.frequencyPrior[row.subtype];row.methods.FrequencyPrior={prediction:z&&z.yes+z.no>=2?z.yes>=z.no:null,kind:'non-astrological',trainingOccurrences:z?.yes??0,trainingControls:z?.no??0};}
 const x57=await A57.run(X59,x56,x55);
 const x58=await A58.run(X59,x56,x57,{onProgress:(n,t)=>console.log('AGENT59 targeted chart',n,t)});
 for(const row of x58.rows){const event=X59.find(p=>p.id===row.person).events.find(e=>e.id===row.id);for(const key of ['category','ordinal','contextOnly','scope','proxy'])row[key]=event[key]??null;}
 for(const p of x58.profiles){p.history=X59.find(x=>x.id===p.id).history;}
 // Do not cast a made-up natal time for Holmes. Sample positions over the local civil date; no houses or Dasha claims.
 const holmes=X59.find(p=>p.name==='Elizabeth Holmes'),civil=Date.parse(holmes.birth.date+'T00:00:00Z')-holmes.birth.offset*3600000,planetRanges={};
 for(let i=0;i<=24;i++){
  const pos=global.computeAll((civil+i*3600000)/86400000+2440587.5,'lahiri',1,'swiss');
  for(const g of A58.G){const a=pos[g]?.sid;if(Number.isFinite(a)){const l=planetRanges[g]??(planetRanges[g]=[]);l.push({hour:i,longitude:a,sign:Math.floor(((a%360+360)%360)/30)+1,nakshatra:Math.floor(((a%360+360)%360)/(40/3))+1});}}
 }
 assert.ok(Object.values(planetRanges).every(v=>v.length===25));assert.equal(x58.profiles.find(p=>p.name==='Elizabeth Holmes').status,'date-only');
 x58.holmes={birth:holmes.birth,planetRanges,method:'25 hourly samples including following midnight; Lahiri sidereal, mean nodes; discrete samples not exhaustive interval bounds; no assumed Lagna, CSL, Dasha or criminality claims.'};
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT59_EXTENDED_RAW.json'),JSON.stringify(x58)+'\n');
 console.log('AGENT59 EXTENDED PASS',JSON.stringify({profiles:x58.profiles.length,rows:x58.rows.length,timed:x58.rows.filter(x=>x.status==='calculated').length,holmesPlanets:Object.keys(planetRanges).length}));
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
