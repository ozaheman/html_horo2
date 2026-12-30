'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),outDir=process.env.A128_OUTPUT||path.join(dir,'docs','agent128');fs.mkdirSync(outDir,{recursive:true});const source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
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

 const O=require('../src/predictions/analysis/a127_event_optimizer.js');
 // Freeze cohort membership using metadata before any calculations: exact-day,
 // recorded outcome, A/AA birth rating, finite offset, named timed subtype,
 // event URL distinct from astrology databank; no Agent126 profile overlap.
 for(const f of ['a55','a56','a58','a59'])require('../src/predictions/analysis/'+f+'_case_registry.js');
 const registry2=[...global.AGENT55_CASE_REGISTRY.profiles,...global.AGENT56_NEW_CASES,...global.AGENT58_NEW_CASES,...global.AGENT59_NEW_CASES];
 const devNames=new Set(shapes.map(q=>q.name)),seen=new Set(),holdShapes=[];
 const types=['marriage','appointment','business_launch','job_change','promotion','career_entry','earned_income','income_contract'];
 const cluster=name=>/^Native [AB]$/.test(name)?'Native family':/^(Indira|Rajiv|Rahul) Gandhi$/.test(name)?'Gandhi family':/Queen Elizabeth II|Princess Diana/.test(name)?'British royal family':name;
 for(const q of registry2){const birth=q.birth;if(devNames.has(q.name)||!['AA','A'].includes(birth?.rating)||!Number.isFinite(birth.offset)||!birth.date||!birth.time||!Number.isFinite(birth.lat)||!Number.isFinite(birth.lon))continue;
 for(const e of q.events??[]){if(e.precision!=='day'||e.outcome!=='occurred'||!types.includes(e.subtype)||!e.source?.url||/astro\.com|astrodatabank/i.test(e.source.url)||!/^\d{4}-\d{2}-\d{2}$/.test(e.date))continue;const key=[q.name,e.subtype,e.date].join('|');if(seen.has(key))continue;seen.add(key);
 holdShapes.push({id:'hold-'+q.id+'-'+e.id,name:q.name,route:e.subtype,date:e.date,p:{name:q.name,date:birth.date,time:birth.time,utcOff:birth.offset,lat:birth.lat,lon:birth.lon,city:birth.place},source:e.source.url,birthSource:birth.source?.url,rating:birth.rating,label:e.label});}}
 const E128=require('../src/predictions/analysis/a128_event_transits.js');
 const previous=require('../docs/agent127/study.json');
 assert.deepEqual(shapes.map(x=>x.id),previous.development.map(x=>x.id));
 assert.deepEqual(holdShapes.map(x=>x.id),previous.holdout.map(x=>x.id));
 const rows=[],exact=[],historical=[],par={samples:0,comparisons:0,mismatches:0};
 for(const q of [...shapes,...holdShapes]){
  try{
   const {r,cat}=chartFor(q.p),item=cat.items.find(x=>x.id===q.route),cfg=E128.profile(q.route);assert.ok(item&&cfg);
   const c=P.context(r,item,{...config,event128:true,planets:E128.recommended(q.route),varga:cfg.d});
   assert.ok(c);const days=[];
   for(let i=-3;i<=3;i++){const date=shift(q.date,i),t=Date.parse(date+'T12:00:00Z'),pt=point(r,t),z=E128.observe(c,t,pt),w=C.active(r.a82.tree,t);
    assert.ok(z);const kp=global.AGENT111_CALIBRATION.chain(item.lane.c,w,'SD','SL')?.match??null;
    days.push({date,t,inside:i===0,kp,flags:z.flags});
   }
   rows.push({id:q.id,name:q.name,route:q.route,group:O.group(q.route),cluster:cluster(q.name),date:q.date,cohort:q.id.startsWith('hold-')?'reserved archive':'development',days});
   // Every case: resolve a seven-day interval, then clip at UTC day boundaries.
   const a=Date.parse(shift(q.date,-3)+'T00:00:00Z'),b=a+7*86400000,scan=await P.scan(c,a,b,t=>point(r,t),{yieldEvery:0});
   const daily=[];
   for(let i=0;i<7;i++){const lo=a+i*86400000,hi=lo+86400000,parts=scan.rows.filter(x=>x.start<hi&&x.end>lo).map(x=>({...x,start:Math.max(lo,x.start),end:Math.min(hi,x.end)})),stats=E128.summaries({rows:parts});
    for(const x of Object.values(stats))assert.equal(x.met+x.notMet+x.unknown,hi-lo);
    daily.push({date:shift(q.date,i-3),inside:i===3,stats});
   }
   // Direct two-hour observations outside unresolved brackets.
   for(let t=a+3600000;t<b;t+=7200000){const x=scan.rows.find(x=>x.start<=t&&t<x.end);if(!x||x.uncertain)continue;const z=E128.preciseFlags(c,t,point(r,t));par.samples++;for(const k in z){par.comparisons++;if(z[k]!==x.flags[k])par.mismatches++;}}
   exact.push({id:q.id,name:q.name,route:q.route,date:q.date,group:O.group(q.route),cohort:q.id.startsWith('hold-')?'reserved archive':'development',daily,crossings:scan.events.length,calls:scan.calls,gaps:scan.gaps.length,parts:scan.rows.length});

  }catch(e){errors.push({id:q.id,error:String(e)});console.error(q.name,e.stack);}
 }
 // Report recorded childbirth D7 only. Never add a prospective route.
 for(const q of [native,partner]){
  const {r}=chartFor(q),t=Date.parse('2015-07-13T12:00:00Z'),z=E128.evaluate(r,E128.child,t,point(r,t),{tracked:[...E128.SLOW,'Moon']});
  historical.push({name:q.name,date:'2015-07-13',flags:z.flags,anchors:z.anchorRows,varga:z.vRows,context:'Recorded family event; no KP timing or clinical inference.'});
 }
 const rangeCases=[];
 for(const id of ['aniston-month','native-6']){
  const q=past.cases.find(c=>c.id===id),input=caseInputs.find(c=>c.id===id);
  const {r,cat}=chartFor(input.profile),item=cat.items.find(x=>x.id===q.route),cfg=E128.profile(q.route),c=P.context(r,item,{...config,event128:true,planets:E128.recommended(q.route),varga:cfg.d});
  const a=wall(q.start,q.zone),b=wall(q.end,q.zone),scan=await P.scan(c,a,b,t=>point(r,t),{yieldEvery:0});
  const stats=E128.summaries(scan);for(const x of Object.values(stats))assert.equal(x.met+x.notMet+x.unknown,b-a);
  rangeCases.push({id,name:q.name,route:q.route,start:q.start,end:q.end,zone:q.zone,source:q.source,stats,depths:E128.depthStats(scan,['js','primary']),crossings:scan.events.length,calls:scan.calls,gaps:scan.gaps.length,parts:scan.rows.length});
 }
 const groups=['marriage','property','vehicle','career','business','other'];
 const summary=Object.fromEntries(groups.map(g=>[g,Object.fromEntries(['development','reserved archive'].map(cohort=>{
  const rs=rows.filter(x=>x.group===g&&x.cohort===cohort), methods=Object.fromEntries(['kp',...Object.keys(E128.RULES)].map(k=>{
   const tally={eventHits:0,eventKnown:0,nearHits:0,nearKnown:0,baseEventHits:0,baseNearHits:0,pairedCases:0};
   for(const r of rs){const states=r.days.map(d=>({d,x:k==='kp'?d.kp:E128.all([d.kp,d.flags[k]])}));if(states.some(o=>o.x===null||o.d.kp===null))continue;tally.pairedCases++;
    for(const {d,x} of states){if(d.inside){tally.eventKnown++;if(x)tally.eventHits++;if(d.kp)tally.baseEventHits++;}else{tally.nearKnown++;if(x)tally.nearHits++;if(d.kp)tally.baseNearHits++;}}
   }return[k,tally];
  }));return[cohort,{cases:rs.length,methods}];
 }))]));
 const duration=Object.fromEntries(groups.map(g=>[g,Object.fromEntries(['development','reserved archive'].map(cohort=>{
  const rs=exact.filter(x=>x.group===g&&x.cohort===cohort),methods={};
  for(const key of ['kp',...Object.keys(E128.RULES)]){const v={eventDays:0,eventHitDays:0,eventUnknownDays:0,nearDays:0,nearHitDays:0,nearUnknownDays:0,eventHours:0,nearHours:0,eventUnknownHours:0,nearUnknownHours:0};
  for(const r of rs)for(const d of r.daily){const x=d.stats[key],p=d.inside?'event':'near';v[p+'Days']++;if(x.met>0)v[p+'HitDays']++;if(x.unknown>0)v[p+'UnknownDays']++;v[p+'Hours']+=x.met/3600000;v[p+'UnknownHours']+=x.unknown/3600000;}
  methods[key]=v;}return[cohort,{cases:rs.length,methods}];
 }))]));
 const out={version:128,policy:'Same 53 Agent127 records reused, not a fresh holdout. Exact Swiss Lahiri/mean nodes, seven UTC-noon samples per record. Each extra screen AND KP SL/SD; paired case requires all seven states known. Adjacent dates unverified, not controls. All cases also use exact crossing brackets across seven UTC days; recorded-day and nearby matched time measured on common partitions. No predictive accuracy or probability.',rows,summary,duration,exact,historical,rangeCases,parity:par,errors,newIndependentCases:0,productionWeightsChanged:false};
 fs.writeFileSync(path.join(outDir,'study.json'),JSON.stringify(out,null,2));
 fs.writeFileSync(path.join(dir,'src/predictions/analysis/a128_audit_data.js'),'/* Agent128 reused archive audit. */\n(function(root){root.AGENT128_AUDIT_DATA='+JSON.stringify({...out,rows:undefined,exact:exact.map(({daily,...x})=>({...x,event:daily.find(d=>d.inside)?.stats}))})+';})(typeof window!=="undefined"?window:globalThis);\n');
 console.log('DONE',rows.length,exact.length,errors.length,par);
})().catch(e=>{console.error(e);process.exitCode=1;});
