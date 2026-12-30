'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),outDir=process.env.A126_OUTPUT||path.join(dir,'docs','agent126');fs.mkdirSync(outDir,{recursive:true});const source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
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

 const U=require('../src/predictions/analysis/a119_method_audit.js'), E=require('../src/predictions/analysis/a120_rule_discrimination.js');
 const past=JSON.parse(fs.readFileSync(path.join(dir,'docs/agent119/study.json'))),oldRows=JSON.parse(fs.readFileSync(path.join(dir,'docs/agent119/daily.json')));
 const frozen=JSON.parse(fs.readFileSync(path.join(dir,'src/predictions/analysis/a120_case_registry.json'))),ref=Date.parse('2026-12-30T00:00:00+04:00');
 const oldPeople=[...JSON.parse(fs.readFileSync(path.join(dir,'src/predictions/analysis/a110_case_registry.json'))).cases,...data.cases];
 const native={name:'Native A',date:'1977-10-07',time:'23:45',utcOff:5.5,lat:19.076,lon:72.8777,city:'Mumbai'};

 require('../src/predictions/analysis/a121_event_discrimination.js');
 const J=require('../src/predictions/analysis/a122_simultaneous_calendar.js'),Q=require('../src/predictions/analysis/a123_event_sequence.js');
 const partner={name:'Native B',date:'1981-09-18',time:'01:20',utcOff:5.5,lat:19.076,lon:72.8777,city:'Mumbai'};


 const G124=require('../src/predictions/analysis/a124_gochar_refinement.js'),P=require('../src/predictions/analysis/a125_precise_transits.js'),prior=require('../docs/agent124/study.json'),caseInputs=[...past.cases.map(c=>({id:c.id,profile:c.cohort==='Personal'?native:oldPeople.find(p=>p.name===c.name),event:{route:c.route,date:c.start,zone:c.zone}})),...frozen.cases.map(p=>({id:p.id,profile:p,event:p.event}))];
 const charts=new Map(),cache=new Map(),results=[],errors=[],raw=[],parity={points:0,flags:0,skippedBrackets:0,mismatches:0};const config={planets:['Jupiter','Saturn','Venus'],orb:3,layer:'SL',level:'SD',gate:'progressive',nodeMode:'occupancy'};
 function chartFor(p){if(!charts.has(p.name)) {const r=chart(p);r.reference=ref;charts.set(p.name,{r,cat:J.catalog(r)});}return charts.get(p.name);}
 function point(r,t){if(!cache.has(t)){cache.set(t,trans(t));if(cache.size>40000)cache.delete(cache.keys().next().value);}return AV.point(r.a99,t,cache.get(t),'Swiss Lahiri / mean nodes, exact instant');}
 const shapes=[...prior.cases.map(q=>({...q,p:caseInputs.find(x=>x.id===q.id)?.profile,layer:'SL'})),...prior.cases.filter(q=>q.name==='Native A'&&q.route==='marriage').map(q=>({...q,id:q.id+'-B',name:'Native B',p:partner,layer:'SL'}))];

 require('../src/predictions/analysis/a100_av_phaladesh.js');
 require('../src/predictions/analysis/natal_phaladesh.js');
 const V2=require('../src/predictions/analysis/a126_gochar_v2.js');
 // Pre-specified (not selected after seeing outcome): all profiles SL / SD and occupancy.
 for(const q of shapes){try{
  const {r,cat}=chartFor(q.p),item=cat.items.find(i=>i.id===q.route),c=P.context(r,item,config);assert.ok(c);
  const rows=[];for(let i=-3;i<=3;i++){const date=shift(q.date,i),t=wall(date,q.zone,12),p=point(r,t),v=V2.evaluate(c,t,p);
   assert.equal(v.comp.bav.value,v.comp.rows.reduce((n,x)=>n+x.bav,0));
   assert.equal(v.comp.sav.value,v.comp.rows.reduce((n,x)=>n+x.sav,0));
   assert.equal(v.comp.kaksha.value,v.comp.rows.filter(x=>x.bindu).length);
   assert.equal(v.kp,P.inspect(c,t,p).kp);
   rows.push({date,t,inside:i===0,kp:v.kp,flags:v.flags,composite:[v.comp.kaksha.value,v.comp.bav.value,v.comp.sav.value],periods:v.periods.map(x=>({g:x.g,n:x.natal,t:x.transit})),pinda:v.ps.map(x=>({g:x.g,star:x.star,stars:x.stars,met:x.met}))});
  }
  results.push({id:q.id,name:q.name,route:q.route,date:q.date,zone:q.zone,rows});console.log(q.id,q.name,rows[3].composite.join('/'));
 }catch(e){errors.push({id:q.id,error:String(e)});console.error(q.id,e);}}
 const methods={};
 for(const k of ['kp',...Object.keys(V2.RULES).flatMap(x=>[x,x+'+kp'])]){
  const get=x=>k==='kp'?x.kp:V2.selection(x,[k.replace(/\+kp$/,'')],k.endsWith('+kp'));
  const count=rs=>({met:rs.filter(x=>get(x)===true).length,known:rs.filter(x=>get(x)!=null).length,total:rs.length});
  const rs=results.flatMap(x=>x.rows);methods[k]={actual:count(rs.filter(x=>x.inside)),nearby:count(rs.filter(x=>!x.inside))};
 }
 const historicalOnly=[];
 for (const e of [
  {route:'Recorded childbirth / family expansion',date:'2015-07-13',h:5,karaka:['Jupiter'],profiles:[native,partner]},
  {route:'First company registration',date:'2025-06-25',h:7,karaka:['Mercury','Saturn'],profiles:[native]},
  {route:'Job resignation',date:'2025-07-05',h:10,karaka:['Saturn'],profiles:[native]},
  {route:'Second company registration',date:'2026-01-26',h:7,karaka:['Mercury','Saturn'],profiles:[native]}
 ])for(const profile of e.profiles){const {r}=chartFor(profile),c={r,h:e.h,target:(r.a99.asc+e.h-1)%12,karaka:e.karaka,nodeMode:'occupancy',historicalOnly:true};
  const t=wall(e.date,'Asia/Kolkata',12),v=V2.evaluate(c,t,point(r,t));historicalOnly.push({name:profile.name,route:e.route,date:e.date,h:e.h,karaka:e.karaka,kp:null,flags:v.flags,composite:[v.comp.kaksha.value,v.comp.bav.value,v.comp.sav.value]});}
 const out={version:126,historicalOnly,policy:'Reused recorded dates, exact source-local noon ±3 days, same SL/SD progressive gate for all profiles. Adjacent dates are not verified controls; Native B observations are related, not independent. No calibrated probabilities or production weights.',results,errors,methods};
 fs.writeFileSync(path.join(outDir,'study.json'),JSON.stringify(out,null,2));
 fs.writeFileSync(path.join(dir,'src/predictions/analysis/a126_audit_data.js'),'/* Agent126 audit. */\n(function(root){root.AGENT126_AUDIT_DATA='+JSON.stringify(out)+';})(typeof window!=="undefined"?window:globalThis);\n');
 console.log('DONE',results.length,errors.length);if(errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
