'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),outDir=process.env.A143_OUTPUT||path.join(dir,'docs','agent143');fs.mkdirSync(outDir,{recursive:true});const source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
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
 function sample(r,e,l,d,zone){const a=wall(d,zone),t=wall(d,zone,12),b=wall(shift(d,1),zone),av=AV.point(r.a99,t,trans(t),'Swiss Lahiri, exact sampled instant'),x=A.observe(r,e,l,t,'SD',av,true);assert.ok(x);const full=S.range(r,l.c,a,b,'SD');return {date:d,at:t,methods:x.methods,weights:Object.fromEntries(Object.entries(x.weights).map(([k,v])=>[k,v.score])),natal:Object.fromEntries(Object.entries(x.weights).map(([k,v])=>[k,v.natal])),layerScores:x.layerScores,cross:x.cross,period:x.lords,prodDay:C.partitions(r.a82.tree,a,b).some(w=>S.evaluate(l.c,w,'SD')?.production===true),researchDay:full.windows.length>0};}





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
 function point(r,t){if(!cache.has(t))cache.set(t,trans(t));return AV.point(r.a99,t,cache.get(t),'Swiss Lahiri / mean nodes, exact sampled instant');}
 require('../src/predictions/analysis/a100_av_phaladesh.js');
 require('../src/predictions/analysis/natal_phaladesh.js');
 const V2=require('../src/predictions/analysis/a126_gochar_v2.js');

 const O=require('../src/predictions/analysis/a127_event_optimizer.js');


 require('../src/predictions/analysis/a128_event_transits.js');

 require('../src/predictions/analysis/a129_adaptive_timing.js');
 require('../src/predictions/analysis/a132_kaksha_timing.js');

 require('../src/predictions/analysis/a133_miss_diagnosis.js');
 require('../src/predictions/analysis/a134_event_rules');

  require('../src/predictions/analysis/a136_reliability');
  require('../src/predictions/analysis/a137_event_refinement');

 require('../src/predictions/analysis/a138_timing_precision');

 const A139=require('../src/predictions/analysis/a139_event_resultant'),U=require('../src/predictions/analysis/a140_milestone_calibration');

 const U143=require('../src/predictions/analysis/a143_event_sensitivity'),X142=require('../src/predictions/analysis/a142_partial_activation'),prior=require('../docs/agent142/study.json'),oldProfiles=[...require('../docs/agent140/frozen_cases.json').profiles,...require('../docs/agent142/frozen_cases.json').profiles],fresh=require('../docs/agent143/new_cases.json'),protocol=require('../docs/agent143/protocol.json'),profiles=[...oldProfiles,...fresh.profiles,...fresh.userProfiles],events=[...prior.records.map(({id,name,route,date,zone,label,source,quality})=>({id,name,route,date,zone,label,source,quality,cohort:'Public replay'})),...fresh.events,...fresh.userEvents],records=[];
 const ctxCache=new Map();let parity=0,conservation=0,scenarioCount=0;
 for(const ev of events){
  if(ev.recordOnly){records.push({...ev,reason:'Record only; kept out of prospective timing and denominators.'});continue;}
  const profile=profiles.find(x=>x.name===ev.name),{r,cat}=chartFor(profile),item=cat.items.find(x=>x.id===ev.route);assert.ok(A139.context(r,item),ev.id);
  if(!ctxCache.has(ev.name))ctxCache.set(ev.name,ctx(profile));
  const c=ctxCache.get(ev.name),other=U143.rival(r,item,cat),ss=U143.scenarios(r,item,other,c),nom=ss.find(s=>s.minutes===0);
  assert.ok(ss.every(s=>s.r),JSON.stringify(ss.filter(s=>!s.r)));scenarioCount+=ss.length;const prev=prior.records.find(x=>x.id===ev.id),rows=[];
  for(let i=-7;i<=7;i++){const date=shift(ev.date,i),t=wall(date,ev.zone,12),pt=point(r,t),layers={};for(const l of U143.LAYERS){const x=U143.sample(ss,t,l,pt),base=prev?.rows.find(a=>a.date===date)?.layers[l];if(base){assert.equal(x.nominal.target,base.flags.full);parity++;}const state=x.radii[15];layers[l]={nominal:x.nominal,consensus:state,offsets:x.variants.map(v=>({minutes:v.minutes,target:v.target,only:v.only,signals:v.signals,rivalSignals:v.rivalSignals})),radii:Object.fromEntries(U143.RADII.map(rad=>[rad,{target:x.radii[rad].target,only:x.radii[rad].only}]))};}rows.push({date,t,layers});}
  const a=wall(ev.date,ev.zone),b=wall(shift(ev.date,1),ev.zone),exact={};
  for(const l of U143.LAYERS){const ex=U143.exact(ss,a,b,l);for(const d of Object.values(ex.duration)){assert.ok(Math.abs(Object.values(d).reduce((a,b)=>a+b,0)-(b-a))<.1);conservation++;}exact[l]={duration:ex.duration,nominal:ex.byOffset.find(x=>x.minutes===0),stableWindows:U143.stableWindows(ex).length};}
  records.push({...ev,birthSource:profile.birthSource,rating:profile.rating,rival:other?.id??null,core:item.p.core,rivalCore:other?.p.core??null,exact,rows});console.log(ev.id,other?.id,ss.length);
 }
 const tally=(rs,l,k,side)=>{const z={nominal:{met:0,not:0,unknown:0},stable:{'all-met':0,'all-not':0,mixed:0,unknown:0},onlyNominal:{met:0,not:0,unknown:0},onlyStable:{'all-met':0,'all-not':0,mixed:0,unknown:0},total:0};for(const r of rs)if(r.rows)for(const row of r.rows){if((row.date===r.date)!==(side==='actual'))continue;const x=row.layers[l],v=x.nominal.signals[k],b=x.nominal.rivalSignals[k],o=!r.rival?null:v===false||b===true?false:v===true&&b===false?true:null;z.nominal[v===true?'met':v===false?'not':'unknown']++;z.stable[x.consensus.screens[k].state]++;z.onlyNominal[o===true?'met':o===false?'not':'unknown']++;z.onlyStable[r.rival?x.consensus.screenOnly[k].state:'unknown']++;z.total++;}return z;};
 const groups={'Public replay':records.filter(r=>r.cohort==='Public replay'),'New profile':records.filter(r=>r.cohort==='New profile'),'Public replay documented/reported':records.filter(r=>r.cohort==='Public replay'&&r.quality!=='proxy'),'Public replay proxies':records.filter(r=>r.cohort==='Public replay'&&r.quality==='proxy'),'User replay':records.filter(r=>r.cohort==='User replay'&&r.rows),'User non-proxy':records.filter(r=>r.cohort==='User replay'&&r.rows&&r.quality!=='proxy'),'User proxy only':records.filter(r=>r.cohort==='User replay'&&r.quality==='proxy')};
 for(const e of [...new Set(records.filter(x=>x.rows).map(x=>x.route))])groups['Public '+e]=records.filter(r=>r.route===e&&r.cohort!=='User replay');
 const metrics=Object.fromEntries(Object.entries(groups).filter(([g,rs])=>rs.length).map(([g,rs])=>[g,Object.fromEntries(U143.LAYERS.map(l=>[l,Object.fromEntries(Object.keys(U143.SCREEN).map(k=>[k,{actual:tally(rs,l,k,'actual'),nearby:tally(rs,l,k,'nearby')}]))]))]));
 const study={protocol,records,metrics,parity,conservation,scenarioCount};fs.writeFileSync(path.join(outDir,'study.json'),JSON.stringify(study,null,2));fs.writeFileSync(path.join(dir,'src/predictions/analysis/a143_sensitivity_audit.js'),'/* Agent143 compact fixed historical study. */\n(function(root){root.AGENT143_AUDIT='+JSON.stringify({protocol,metrics,records:records.map(({rows,...r})=>({...r,nominal:rows?.find(x=>x.date===r.date)?.layers?Object.fromEntries(U143.LAYERS.map(l=>[l,{nominal:rows.find(x=>x.date===r.date).layers[l].nominal.target,stable:rows.find(x=>x.date===r.date).layers[l].consensus.target,only:rows.find(x=>x.date===r.date).layers[l].consensus.only}])):null})),parity,conservation,scenarioCount})+';})(typeof window!==\"undefined\"?window:globalThis);\n');console.log('study complete',records.length,scenarioCount,parity,conservation);
})().catch(e=>{console.error(e);process.exitCode=1;});
