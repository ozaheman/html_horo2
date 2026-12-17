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
 ${['getAyanamsa','toSid','jd','calcAscendant','tanD','divLon','isRetrograde','computeAll','computeAsc','birthJD','buildVimsh','getMoonNakLord'].map(extract).join('\n')}
 return {computeAll,computeAsc,birthJD,buildVimsh,getMoonNakLord,VYRS,getAyanamsa};`;
 const f=new Function(globals)();Object.assign(global,f);
 require('../src/core/jyotish_shared_engine.js');require('../src/core/sarvatobhadra_engine.js');require('../src/core/sarvatobhadra_refinement.js');require('../src/core/sarvatobhadra_boundaries.js');require('../src/predictions/kp/KP_placidus.js');require('../src/predictions/kp/KP_prediction.js');require('../src/predictions/kp/KP_prediction_13.js');require('../src/predictions/kp/KP_prediction_15_significators_timing.js');require('../src/core/sarvatobhadra_kp_bridge.js');require('../src/predictions/ui/sarvatobhadra_ui.js');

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

 const B=global.SBC_BOUNDARIES,K=global.SBC_KP_BRIDGE;
 const nativeKP=K.natalKP(native),partnerKP=K.natalKP(pc);
 assert.equal(nativeKP.status,'calculated',nativeKP.reason);assert.equal(partnerKP.status,'calculated',partnerKP.reason);
 assert.ok(nativeKP.data.cusps.length===12&&partnerKP.data.cusps.length===12);
 assert.notDeepEqual(nativeKP.data.cusps,partnerKP.data.cusps);
 assert.ok(nativeKP.ascDifference<.01&&partnerKP.ascDifference<.01);
 const swissCuspDifference=(ctx,kp)=>{
  const c=swe.houses_ex(ctx.birthJD,0,ctx.birth.lat,ctx.birth.lon,'P').cusps;
  const ay=f.getAyanamsa(ctx.birthJD,ctx.birth.ayan);
  return Math.max(...kp.data.cusps.map((v,i)=>Math.abs(((v-(c[i+1]-ay)+540)%360)-180)));
 };
 const swissNative=swissCuspDifference(native,nativeKP),swissPartner=swissCuspDifference(pc,partnerKP);
 assert.ok(swissNative<.02&&swissPartner<.02,'Direct Swiss Placidus reference: '+swissNative+', '+swissPartner);
 assert.ok(K.eventKeys().length>=10);
 const results={};
 for(const [id,report,kp] of [['native',nativeReport,nativeKP],['partner',partnerReport,partnerKP]]){
  results[id]={};
  for(const ev of K.eventKeys()){
   const linked=K.crossReference(report,kp,ev.id);assert.equal(linked.status,'calculated');
   assert.equal(linked.contacts.length,report.evidence.length);
   assert.equal(linked.rows.length,report.dasha.length);
   for(const c of linked.contacts){
    assert.deepEqual(c.kpHouses,kp.data.byPlanet[c.planet].houses);
    const ref=report.evidence.find(e=>e.id===c.id);assert.deepEqual(c.sbcHouses,ref.houses);
    assert.deepEqual(c.levels,report.dasha.filter(x=>x.lord===c.planet).map(x=>x.level));
    const pt=report.points.find(p=>p.planet===c.planet);const live=global.KP_PREDICTION_13.kplords(pt.sid);
    assert.equal(c.transitStarLord,live.nakLord);assert.equal(c.transitSubLord,live.subLord);
    assert.deepEqual(c.transitDashaLevels,report.dasha.filter(x=>x.lord===live.nakLord||x.lord===live.subLord).map(x=>x.level+' '+x.lord));
   }
   if(!linked.promise.passed)assert.match(linked.timing,/stopped/);
   results[id][ev.id]={csl:linked.csl,promise:linked.promise.passed,timing:linked.timing};
  }
 }
 assert.equal(K.natalKP({...native,birth:{...native.birth,lat:80}}).status,'unavailable');
 assert.equal(K.natalKP({...native,asc:{sid:native.asc.sid+20}}).status,'unavailable');
 assert.equal(K.crossReference(nativeReport,nativeKP,'invalid').status,'unavailable');
 assert.strictEqual(global.BIRTH,primary);assert.strictEqual(global.VIMSH,primaryTree);
 const opts={motion:'measured',abhijit:true},start=+now,end=start+48*3600000;
 const owners=[['native',native],['partner',pc]].map(([id,c])=>({id,options:opts,dashaTimes:B.dashaCuts({tree:c.tree,birth:c.birth,basis:c.treeBasis||'birthWall',start,end})}));
 const ctxFor=id=>id==='native'?native:pc;
 const solve=await B.scanBoundaryAssisted({start,end,stepMs:3600000,toleranceMs:1000,owners,evaluateSnapshot:(at,id)=>UI.transitAt(new Date(at),ctxFor(id)),evaluate:at=>{
  const a=UI.evaluateAt(new Date(at),native,opts),b=UI.evaluatePartnerAt(new Date(at),pc,opts);
  return [...a.evidence.map(e=>({...e,owner:'native'})),...b.evidence.map(e=>({...e,owner:'partner'}))];
 }});
 assert.ok(solve.angularCount>0&&solve.dashaCount>0&&solve.intervals.length>0);
 assert.ok(solve.boundaryEvents.every(e=>e.hi-e.lo<=1000));
 assert.ok(solve.intervals.every(i=>[i.ingress,i.egress].filter(Boolean).every(b=>b.hi-b.lo<=1000)));
 // Check sign-changing angular brackets with production ephemeris at either end.
 for(const event of solve.boundaryEvents.filter(e=>e.kind==='angular')){
  const spec=B.makeSpecs(opts).find(s=>s.key===event.key),a=spec.value(UI.transitAt(new Date(event.lo),ctxFor(event.owner))),b=spec.value(UI.transitAt(new Date(event.hi),ctxFor(event.owner)));
  assert.notEqual(B.delta(a,event.level)>=0,B.delta(b,event.level)>=0,event.key+' '+event.level);
 }
 // Independent 5-minute pointwise oracle: do not infer a missing contact
 // from a continuous-looking chart. A point inside a root uncertainty bracket
 // is checked only for possible inclusion, rather than forced exact equality.
 const eventKey=global.SBC_REFINEMENT.eventKey,byKey=new Map();
 for(const w of solve.intervals){const list=byKey.get(w.key)||[];list.push(w);byKey.set(w.key,list);}
 let oraclePoints=0,oracleContacts=0;
 for(let at=start;at<=end;at+=5*60000){
  const actual=new Set();
  for(const [owner,c] of [['native',native],['partner',pc]]){
   const r=owner==='native'?UI.evaluateAt(new Date(at),c,opts):UI.evaluatePartnerAt(new Date(at),c,opts);
   for(const e of r.evidence)actual.add(eventKey({...e,owner}));
  }
  for(const k of actual){assert.ok((byKey.get(k)||[]).some(w=>at>=(w.ingress?.lo??start)&&at<=(w.egress?.hi??end)),'Uncovered sampled contact '+k+' at '+at);oracleContacts++;}
  for(const [k,ws] of byKey)if(ws.some(w=>at>=(w.ingress?.hi??start)&&at<=(w.egress?.lo??end)))assert.ok(actual.has(k),'False interval inclusion '+k+' at '+at);
  oraclePoints++;
 }
 assert.strictEqual(global.BIRTH,primary);assert.strictEqual(global.VIMSH,primaryTree);
 const output={status:'PASS',utc:now.toISOString(),nativeCuspDifference:nativeKP.ascDifference,partnerCuspDifference:partnerKP.ascDifference,swissNativeMaxCuspDifference:swissNative,swissPartnerMaxCuspDifference:swissPartner,kpEventRules:K.eventKeys().length,angularBoundaries:solve.angularCount,speedBoundaries:solve.scalarCount,dashaBoundaries:solve.dashaCount,providerEvaluations:solve.boundarySampleCount,evidenceEvaluations:solve.sampleCount,oraclePoints,oracleContacts,intervals:solve.intervals.length,toleranceMs:solve.toleranceMs,results,scope:'Production Swiss calculation + app KP/Placidus, source-rule overlap and observed boundary brackets, not validated event forecasts or browser E2E.'};
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT17_SBC_SWISS_KP.json'),JSON.stringify(output,null,2)+'\n');
 console.log('AGENT 17 SWISS KP PASS:',JSON.stringify({...output,results:undefined}));
})().catch(e=>{console.error(e);process.exitCode=1;});
