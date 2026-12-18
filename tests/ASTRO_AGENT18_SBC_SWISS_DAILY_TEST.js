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
 return {computeAll,computeAsc,birthJD,buildVimsh,getMoonNakLord,VYRS,getAyanamsa,getKPLords};`;
 const f=new Function(globals)();Object.assign(global,f);
 require('../src/core/jyotish_shared_engine.js');require('../src/core/sarvatobhadra_engine.js');require('../src/core/sarvatobhadra_refinement.js');require('../src/core/sarvatobhadra_boundaries.js');require('../src/predictions/kp/KP_placidus.js');require('../src/predictions/kp/KP_prediction.js');require('../src/predictions/kp/KP_prediction_13.js');require('../src/predictions/kp/KP_prediction_15_significators_timing.js');require('../src/core/sarvatobhadra_kp_bridge.js');require('../src/core/sarvatobhadra_daily_market.js');require('../src/predictions/ui/sarvatobhadra_daily_ui.js');require('../src/predictions/ui/sarvatobhadra_ui.js');

 const UI=global.SBC_UI,R=global.SBC_REFINEMENT,now=new Date('2026-12-17T18:00:00Z');
 const primary={name:'Native reference',date:new Date(1977,9,7,23,45),lat:19.076,lon:72.8777,utcOff:5.5,city:'Mumbai',ayan:'lahiri',ephem:'swiss'};
 const partner={name:'Partner reference',date:'1981-09-18',time:'01:20',lat:19.076,lon:72.8777,utcOff:5.5,city:'Mumbai',ayan:'lahiri',ephem:'swiss'};
 const activate=b=>{global.BIRTH=b;const natal=f.computeAll(f.birthJD(),b.ayan,1,b.ephem),moon=f.getMoonNakLord(natal.Moon.sid);global.VIMSH=f.buildVimsh(b.date,moon.lord,moon.elapsed,f.VYRS[moon.lord]);};
 activate(primary);const primaryTree=global.VIMSH,native=UI.natalContext(),pc=UI.partnerContext(partner);
 const nativeReport=UI.evaluateAt(now,native,{}),partnerReport=UI.evaluatePartnerAt(now,pc,{});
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
 const output={nationalSamples,nationalProfiles:2,rauDailyObservations:newDay.evaluated,rauCommodityObservations:newCommodity.samples.length,status:'PASS',kpSubMidpoints:243,kpSubSubMidpoints:2187,actualKpSubSubRoots:kpRoots.length,angularRoots:solve.angularCount,providerEvaluations:solve.sampleCount,toleranceMs:solve.toleranceMs,dailyObservations:daily.evaluated,owners:daily.rows[0].owners.map(o=>({owner:o.owner,areas:o.areas.length,samples:o.samples.length})),commodityHourlyObservations:commodity.samples.length,commodityMappingCount:commodity.summary.length,scope:'Swiss/WASM, app D1/Vimshottari/KP production calculations, traditional observations; not financial or event-forecast validation.'};
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT18_SBC_SWISS_DAILY.json'),JSON.stringify(output,null,2)+'\n');console.log('AGENT 18 SWISS DAILY PASS:',JSON.stringify(output));
})().catch(e=>{console.error(e);process.exitCode=1;});
