'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),outDir=process.env.A135_OUTPUT||path.join(dir,'docs','agent135');fs.mkdirSync(outDir,{recursive:true});const source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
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


 require('../src/predictions/kp/KP_prediction_12.js');
 const K=require('../src/predictions/analysis/kundli_report.js'),A58=require('../src/predictions/analysis/a58_calibration.js'),A60=require('../src/predictions/analysis/a60_event_specific.js'),A61=require('../src/predictions/analysis/a61_life_event_timeline.js');
 const V=require('../src/predictions/analysis/a56_vargas.js'),X=require('../src/predictions/analysis/a65_varga_transits.js');
 const natal=(p,shift=0)=>{const parts=p.date.split('-').map(Number),hm=p.time.split(':').map(Number),birth={...p,date:new Date(parts[0],parts[1]-1,parts[2],hm[0],hm[1]),ayan:p.ayan||'lahiri',ephem:'swiss'},at=Date.UTC(parts[0],parts[1]-1,parts[2],hm[0],hm[1])-birth.utcOff*3600000+shift*60000,j=at/86400000+2440587.5;return {birth,at,natal:{asc:f.computeAsc(j,birth.lat,birth.lon,birth.utcOff,birth.ayan,1),planets:f.computeAll(j,birth.ayan,1,'swiss')}};};
 function ctx(p){const c=natal(p);c.kpData=K.kpData(c.natal,c.birth);c.profiles=Object.fromEntries(names.map(g=>[g,K.planetKpProfile(g,c.kpData)]));return c;}
 const trans=(at,ayan='lahiri')=>{const z=f.computeAll(at/86400000+2440587.5,ayan,1,'swiss');return Object.fromEntries(names.map(g=>[g,{sid:z[g].sid,retro:z[g].retro}]));};




 const C=require('../src/predictions/analysis/a82_event_cascade.js');
 require('../src/predictions/analysis/a62_family_travel_property.js');require('../src/predictions/analysis/a63_event_stages.js');
 require('../src/predictions/analysis/a97_unified.js');const R=require('../src/predictions/analysis/a98_event_specific.js');

 require('../src/predictions/analysis/a98_case_data.js');
 for(const name of ['a103_catalog','a106_progressive','a107_request','a103_event_finder','a108_differentiation'])require('../src/predictions/analysis/'+name+'.js');



 const S=require('../src/predictions/analysis/a110_score.js'),A=require('../src/predictions/analysis/a111_calibration.js'),AV=require('../src/predictions/analysis/a99_ashtakavarga.js'),M=global.AGENT103_FINDER,registry=C.catalog();
 require('../src/predictions/analysis/natal_house_synthesis');require('../src/predictions/timing/varshaphala');require('../src/predictions/analysis/a105_reverse_trace');const R105=global.AGENT105_REVERSE;
 const data=JSON.parse(fs.readFileSync(path.join(dir,'src/predictions/analysis/a111_case_registry.json'))),crypto=require('crypto'),hash=x=>crypto.createHash('sha256').update(x).digest('hex'),digest=hash(JSON.stringify(data)),ruleDigest=hash(fs.readFileSync(path.join(dir,'src/predictions/analysis/a111_calibration.js')));
 function chart(p){const c=ctx(p);global.BIRTH=c.birth;const s=A58.sample(c,0);assert.ok(s.chart);for(const g of names){const q=s.chart.planets[g],v=c.profiles[g];for(const k of ['combined','starHouses','subHouses','sslHouses'])assert.deepEqual(q[k],v[k]);}const tree=K.dateTree(c.at,c.natal.planets.Moon.sid),compiled=registry.map(e=>C.compile(s.chart,e)),a99=AV.capture(c.natal);assert.equal(a99.status,'calculated');Object.assign(a99,{ayan:p.ayan||'lahiri',nodeMode:'mean',ephemeris:'swiss'});const r={name:p.name,at:c.at,a89:s.chart,a99,bnn:{positions:Object.fromEntries(names.map(g=>[g,{sign:Math.floor(c.natal.planets[g].sid/30)}]))},a82:{status:'calculated',min:tree[0].start,max:tree.at(-1).end,tree,compiled,evidence:{profile:{v:X.profile(c.natal)}}}};R105.capture(r,c.natal,c.birth,c.at);return r;}
 function wall(date,zone,h=0){const a=Date.parse(date+'T00:00:00Z')+h*3600000,fmt=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});let t=a;for(let i=0;i<4;i++){const q=Object.fromEntries(fmt.formatToParts(new Date(t)).map(x=>[x.type,x.value])),u=Date.UTC(+q.year,+q.month-1,+q.day,+q.hour,+q.minute,+q.second);t+=a-u;}return t;}
 const shift=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
 function geometry(r,ev){const e=M.intents(r).find(x=>x.id===ev.route),ls=M.compileLanes(r,e),l=ev.geometry?ls.find(x=>x.c.route.id===ev.geometry):ls[global.AGENT106_PROGRESSIVE.defaultLane(e,ls)];assert.ok(l);return [e,l];}
 function sample(r,e,l,d,zone){const a=wall(d,zone),t=wall(d,zone,12),b=wall(shift(d,1),zone),av=AV.point(r.a99,t,trans(t),'Swiss Lahiri, exact source-local noon'),x=A.observe(r,e,l,t,'SD',av,true);assert.ok(x);const full=S.range(r,l.c,a,b,'SD');return {date:d,at:t,methods:x.methods,weights:Object.fromEntries(Object.entries(x.weights).map(([k,v])=>[k,v.score])),natal:Object.fromEntries(Object.entries(x.weights).map(([k,v])=>[k,v.natal])),layerScores:x.layerScores,cross:x.cross,period:x.lords,prodDay:C.partitions(r.a82.tree,a,b).some(w=>S.evaluate(l.c,w,'SD')?.production===true),researchDay:full.windows.length>0};}





 require('../src/core/sarvatobhadra_extended.js');require('../src/core/panchang_engine.js');require('../src/core/sarvatobhadra_muhurta.js');require('../src/predictions/analysis/a92_kp_sbc.js');
 require('../src/predictions/analysis/a104_history.js');
 require('../src/predictions/jaimini/jemini_prediction.js');require('../src/predictions/analysis/event_verification.js');
 const T=require('../src/predictions/analysis/a117_unified_timing.js');
 require('../src/predictions/ui/a117_unified_timing_ui.js');

 const ref=Date.parse('2026-12-30T00:00:00+04:00');
 require('../src/predictions/analysis/a121_event_discrimination.js');
 const J=require('../src/predictions/analysis/a122_simultaneous_calendar.js');
 require('../src/predictions/analysis/a124_gochar_refinement.js');
 require('../src/predictions/analysis/a125_precise_transits.js');
 const charts=new Map(),cache=new Map();
 function chartFor(p){if(!charts.has(p.name)){const r=chart(p);r.reference=ref;charts.set(p.name,{r,cat:J.catalog(r)});}return charts.get(p.name);}
 function point(r,t){if(!cache.has(t))cache.set(t,trans(t));return AV.point(r.a99,t,cache.get(t),'Swiss Lahiri / mean nodes, exact source-local noon');}
 require('../src/predictions/analysis/a100_av_phaladesh.js');
 require('../src/predictions/analysis/natal_phaladesh.js');
 const V2=require('../src/predictions/analysis/a126_gochar_v2.js');

 const O=require('../src/predictions/analysis/a127_event_optimizer.js');


 require('../src/predictions/analysis/a128_event_transits.js');

 require('../src/predictions/analysis/a129_adaptive_timing.js');
 require('../src/predictions/analysis/a132_kaksha_timing.js');

 require('../src/predictions/analysis/a133_miss_diagnosis.js');
 require('../src/predictions/analysis/a134_event_rules');
 const P135=require('../src/predictions/analysis/a135_event_pairs'),frozen=require('../docs/agent135/frozen_cases.json'),previous=require('../docs/agent134/frozen_cases.json'),records=[];
 const inputs=['src/predictions/analysis/a135_event_pairs.js','docs/agent135/frozen_cases.json'];const hashes=Object.fromEntries(inputs.map(p=>[p,hash(fs.readFileSync(path.join(dir,p)))]));const seal=fs.readFileSync(path.join(outDir,'freeze.sha256'),'utf8');for(const [p,h] of Object.entries(hashes))assert.ok(seal.includes(h+'  '+p));
 const shiftBirth=(p,n)=>{const dt=new Date(Date.parse(p.date+'T'+p.time+':00Z')+n*60000).toISOString();return {...p,name:p.name+' ('+n+' min)',date:dt.slice(0,10),time:dt.slice(11,16)};};
 const pair=(r,cat,q,variant)=>{const a=cat.items.find(x=>x.id===q.route),b=cat.items.find(x=>x.id===q.rival);assert.ok(a&&b,q.id+' missing route');const choose=x=>variant==='alternate'&&P135.variants(x).some(v=>v.id===frozen.alternatives[x.id])?frozen.alternatives[x.id]:'baseline';return P135.plan(r,a,b,choose(a),choose(b));};
 const read=(pl,q,variant)=>{const a=wall(shift(q.date,-30),q.zone),b=wall(shift(q.date,31),q.zone),actual=wall(q.date,q.zone),end=wall(shift(q.date,1),q.zone),t=wall(q.date,q.zone,12);
  const modes={};for(const layer of P135.LAYERS)for(const depth of P135.DEPTHS)for(const gate of ['none','CSLAny','CSLFull']){
   const z=P135.scan(pl,a,b,{layer,depth,gate}),k=layer+depth+'_'+gate;const days=Array.from({length:61},(_,i)=>{const date=shift(q.date,i-30);return {date,...P135.slice(z,wall(date,q.zone),wall(shift(date,1),q.zone))};});
   const d=days[30],near=days.filter((_,i)=>i!==30);modes[k]={actual:d,near:{n:near.length,aAny:near.filter(x=>x.aAny===true).length,bAny:near.filter(x=>x.bAny===true).length,aOnly:near.filter(x=>x.aOnly).length,bOnly:near.filter(x=>x.bOnly).length,overlap:near.filter(x=>x.overlap).length,unknown:near.filter(x=>x.aAny===null||x.bAny===null).length},totals:z.totals};
   assert.ok(Math.abs(Object.values(z.totals).reduce((n,v)=>n+v,0)-(b-a))<1);
  }
  const z=P135.scan(pl,actual,end),p=point(pl.r,t),trans=P135.sample(pl,t,p,true);return {variant,geometry:pl.geometry,coreA:pl.a.p.core,coreB:pl.b.p.core,onlyA:pl.onlyA,onlyB:pl.onlyB,natalA:pl.a.natal,natalB:pl.b.natal,modes,trans,recordSpans:z.spans};
 };
 for(const q of [...frozen.events,...previous.events.map(e=>({...e,cohort:'Agent134 replay',rival:e.route==='marriage'?'family_ceremony':e.route==='appointment'?'promotion':'employment'}))]){
  const p=[...frozen.profiles,...previous.profiles].find(x=>x.name===q.name),{r,cat}=chartFor(p);
  const result=['baseline','alternate'].map(v=>read(pair(r,cat,q,v),q,v)),sensitivity=[];
  const basePlan=pair(r,cat,q,'baseline'),dailyTransits=Array.from({length:61},(_,i)=>{const date=shift(q.date,i-30),t=wall(date,q.zone,12);const s=P135.sample(basePlan,t,point(r,t),true);return {date,flagsA:s.a.flags,flagsB:s.b.flags,distinct:s.distinct};});
  const transitSummary=Object.fromEntries(P135.methods.map(k=>[k,{actual:dailyTransits[30].distinct[k],nearby:Object.fromEntries(P135.STATES.map(state=>[state,dailyTransits.filter((x,i)=>i!==30&&x.distinct[k]===state).length]))}]));
  // Genuine birth-time perturbation: re-calculate ascendant, natal cusps, planet layers and Dasha boundaries.
  if(q.cohort!=='Agent134 replay')for(const minutes of [-15,-10,-5,-2,-1,0,1,2,5,10,15]){
   const shifted=minutes?chart(shiftBirth(p,minutes)):r,cat2=minutes?J.catalog(shifted):cat,a=wall(q.date,q.zone),b=wall(shift(q.date,1),q.zone),t=wall(q.date,q.zone,12);
   const cases=['baseline','alternate'].map(v=>{const pl=pair(shifted,cat2,q,v);return {variant:v,gateA:Object.fromEntries(P135.NATAL.map(l=>[l,pl.a.natal[l].houses])),gateB:Object.fromEntries(P135.NATAL.map(l=>[l,pl.b.natal[l].houses])),cslA:pl.a.natal.CSL.lord,cslB:pl.b.natal.CSL.lord,results:Object.fromEntries(P135.LAYERS.map(layer=>[layer,P135.slice(P135.scan(pl,a,b,{layer,depth:'SD'}),a,b)])),noonLords:P135.point(pl,C.active(shifted.a82.tree,t)).lords};});sensitivity.push({minutes,cases});
  }
  records.push({...q,rating:p.rating,birthSource:p.birthSource,prior:p.prior??'Agent134 replay',result,sensitivity,dailyTransits,transitSummary});console.log(q.id,q.cohort,result.map(v=>[v.geometry,v.coreA.join('/'),v.coreB.join('/'),v.modes.SLSD_none.actual.aAny,v.modes.SLSD_none.actual.bAny,v.modes.SLSD_none.actual.aOnly]));
 }
 const summary=[];for(const cohort of [...new Set(records.map(q=>q.cohort))])for(const variant of ['baseline','alternate'])for(const mode of Object.keys(records[0].result[0].modes)){const rr=records.filter(r=>r.cohort===cohort),s=rr.map(r=>r.result.find(v=>v.variant===variant).modes[mode]);summary.push({cohort,variant,mode,events:s.length,people:new Set(rr.map(x=>x.name)).size,actualA:s.filter(x=>x.actual.aAny===true).length,actualB:s.filter(x=>x.actual.bAny===true).length,actualAOnly:s.filter(x=>x.actual.aOnly).length,actualBOnly:s.filter(x=>x.actual.bOnly).length,actualBoth:s.filter(x=>x.actual.overlap).length,actualUnknown:s.filter(x=>x.actual.aAny===null||x.actual.bAny===null).length,nearby:s.reduce((n,x)=>n+x.near.n,0),nearA:s.reduce((n,x)=>n+x.near.aAny,0),nearB:s.reduce((n,x)=>n+x.near.bAny,0),nearAOnly:s.reduce((n,x)=>n+x.near.aOnly,0),nearOverlap:s.reduce((n,x)=>n+x.near.overlap,0)});}
 const smoke=[];for(const p of [{name:'Native A',date:'1977-10-07',time:'23:45',lat:19.076,lon:72.8777,utcOff:5.5},{name:'Native B',date:'1981-09-18',time:'01:20',lat:19.076,lon:72.8777,utcOff:5.5}]){
  const {r,cat}=chartFor(p);for(const [route,rival,date] of [['property_purchase','new_vehicle','2013-05-13'],['office_buy','office_rent','2027-01-03'],['property_booking','property_registration','2027-01-03'],['employment','business_launch','2010-12-15'],['promotion','employment','2027-01-03'],['project_award','business_contract','2027-01-03'],['business_contract','payment_receipt','2027-01-03']]){
   const a=wall(date,'Asia/Kolkata'),b=wall(shift(date,1),'Asia/Kolkata'),q={route,rival,id:route},pl=pair(r,cat,q,'baseline'),z=P135.scan(pl,a,b);assert.ok(Math.abs(Object.values(z.totals).reduce((n,v)=>n+v,0)-(b-a))<1);smoke.push({name:p.name,route,rival,date,geometry:pl.geometry,totals:z.totals});
 }}
 const out={policy:P135.POLICY,hashes,productionChanged:false,calibrated:false,records,summary,smoke};fs.writeFileSync(path.join(outDir,'study.json'),JSON.stringify(out));
 const compact={...out,records:records.map(({dailyTransits,...x})=>({...x,result:x.result.map(({recordSpans,modes,...v})=>({...v,modes:Object.fromEntries(Object.entries(modes).filter(([k])=>/SD_none$/.test(k)))})),sensitivity:x.sensitivity.map(({minutes,cases})=>({minutes,cases:cases.map(({gateA,gateB,...v})=>v)}))}))};
 fs.writeFileSync(path.join(dir,'src/predictions/analysis/a135_audit_data.js'),'/* Agent135 fixed pair study */\n(function(root){root.AGENT135_AUDIT_DATA='+JSON.stringify(compact)+';})(typeof window!=="undefined"?window:globalThis);\n');
 console.log('Cases',records.length,'observations',records.length*61,'native smoke',smoke.length);
})().catch(e=>{console.error(e);process.exitCode=1;});
