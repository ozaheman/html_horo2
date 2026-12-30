'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),outDir=process.env.A119_OUTPUT||path.join(dir,'docs','agent119');fs.mkdirSync(outDir,{recursive:true});const source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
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

 const U=require('../src/predictions/analysis/a119_method_audit.js');
 const ref=Date.parse('2026-12-30T00:00:00+04:00'), keys=[...Object.keys(T.WEIGHTS),'NL','SL','SSL','production','composite',...Object.keys(U.GROUPS).map(k=>'without_'+k)];
 const cat=route=>route==='marriage'?'Marriage':route==='new_vehicle'?'Vehicle':route==='property_purchase'?'Property':'Career';
 const publicCases=[...JSON.parse(fs.readFileSync(path.join(dir,'src/predictions/analysis/a110_case_registry.json'))).cases,...data.cases];
 const native={name:'Native A',date:'1977-10-07',time:'23:45',utcOff:5.5,lat:19.076,lon:72.8777,city:'Mumbai'};
 const pEv=[
 ['marriage','2010-06-01','Civil marriage','Asia/Kolkata'],
 ['marriage','2010-11-18','Wedding ceremony','Asia/Kolkata'],
 ['new_vehicle','2013-05-13','First car purchase','Asia/Dubai'],
 ['company_registration','2025-06-25','Company registration','Asia/Dubai'],
 ['job_resignation','2025-07-05','Job resignation','Asia/Dubai'],
 ['company_registration','2026-01-26','Second company registration','Asia/Dubai'],
 ['job_change','2010-12-01','Job change (month only)','Asia/Kolkata','2011-01-01'],
 ['trade_licence','2025-10-07','Trade licence (reported range)','Asia/Dubai','2025-10-20']
 ].map(([route,date,description,zone,endExclusive],i)=>({id:'native-'+i,profile:native,cohort:'Personal',event:{route,date,description,zone,endExclusive,source:'User-reported, not independently verified; noon sampling; event zone assumed unless supplied.'}}));
 const cases=[...publicCases.map(p=>({id:p.id,profile:p,cohort:'Public',event:p.event})),{id:'aniston-month',profile:publicCases.find(x=>x.id==='aniston'),cohort:'Public',event:{...data.monthCase,date:data.monthCase.start}},...pEv];
 const rows=[],resultCases=[],errors=[],cache=new Map();
 function init(p){if(cache.has(p.name))return cache.get(p.name);const c=ctx(p),r=chart(p);r.reference=ref;r.offset=p.utcOff;r.a89.status='calculated';r.a99=AV.build({natal:c.natal,birth:c.birth,reference:ref,end:Date.parse('2028-01-01T00:00:00+04:00'),provider:t=>({positions:trans(t),source:'Swiss Lahiri (mean nodes)'})});r.a82.evidence.status='calculated';r.a82.evidence.prepared={};r.a82.evidence.profile.chara=global.EVENT_VERIFICATION.charaContext(c.natal,{at:c.at,offset:p.utcOff});cache.set(p.name,r);return r;}
 for(const c of cases){try{
 const r=init(c.profile);global.BIRTH=ctx(c.profile).birth;
 const ev=c.event;let e=M.intents(r).find(x=>x.id===ev.route),l;if(e?.kind==='record'){const h=T.historicalLane(r,e);if(!h)throw Error('Record-only route not eligible for date scan');e=h.e;l=h.lane;}else [e,l]=geometry(r,ev);
 const exact=!ev.endExclusive,start=ev.date,end=exact?shift(start,1):ev.endExclusive,windowStart=shift(start,-30),windowEnd=shift(end,30),sampleRows=[];
 for(let d=windowStart;d<windowEnd;d=shift(d,1)){const t=wall(d,ev.zone,12);let x=null,z=null;try{const av=AV.point(r.a99,t,trans(t),'Swiss source-local noon');z=A.observe(r,e,l,t,'SD',av,true);x=T.scoreAt(r,e,l,t,'SD',{live:true,av,observed:z});}catch(err){if(!errors.some(z=>z.id===c.id))errors.push({id:c.id,error:String(err)});}sampleRows.push({date:d,inside:d>=start&&d<end,values:{...U.extract(x,T.WEIGHTS),...Object.fromEntries(['NL','SL','SSL'].map(k=>[k,z?.chains?.[k]?.md===false?0:z?.chains?.[k]?.md===true?z.chains[k].activation:null]))},lords:x?.lords??null});}
 const metrics=Object.fromEntries(keys.map(k=>[k,exact?U.rank(sampleRows,k,start):U.interval(sampleRows,k)]));
 resultCases.push({id:c.id,name:c.profile.name,cohort:c.cohort,category:cat(ev.route),route:ev.route,geometry:l.c.route.id,description:ev.description,start,end,exact,zone:ev.zone,source:ev.source,birthSource:c.profile.source??'User-reported',metrics,core:l.c.route.core,signature:l.c.route.signature});
 rows.push(...sampleRows.map(x=>({id:c.id,...x})));console.log(c.id, sampleRows.length,'complete',sampleRows.filter(x=>Number.isFinite(x.values.composite)).length,'rank',metrics.composite.percentile??metrics.composite.delta);
 }catch(err){errors.push({id:c.id,error:String(err.stack??err)});console.error(c.id,String(err));}}
 const exact=resultCases.filter(c=>c.exact),aggregate={};for(const group of ['All','Public','Personal','Marriage','Career','Vehicle','Property']){const a=exact.filter(c=>group==='All'||c.cohort===group||c.category===group);aggregate[group]={n:a.length,methods:U.aggregate(a,keys.filter(k=>!k.startsWith('without_'))),ablation:U.ablate(a)};}
 const childRows=JSON.parse(fs.readFileSync(path.join(dir,'docs/agent113/daily.json'))).filter(x=>x.id==='children');
 const child=[];for(const profile of ['A','B']){const a=childRows.filter(x=>x.profile===profile);const rr=a.map(x=>({date:x.date,values:{...Object.fromEntries(Object.entries(x.groups).map(([k,v])=>[k,typeof v==='boolean'?100*Number(v):null])),union:typeof x.union?.match==='boolean'?100*Number(x.union.match):null,...Object.fromEntries(['NL','SL','SSL'].map(k=>[k,typeof x.chains?.[k]?.match==='boolean'?100*Number(x.chains[k].match):null]))}}));child.push({profile,metrics:Object.fromEntries(Object.keys(rr[0]?.values??{}).map(k=>[k,U.rank(rr,k,'2015-07-13')]))});}
 const report={version:119,policy:'Frozen prior rule geometries, ±30 source-local calendar days, fixed noon, no event time optimization. Nearby days unverified, not controls. Public and personal samples reused, personal events correlated. No calibrated probability, fit, or change of production rules. Complete-case ranks only; all ties included in top fraction. Childbirth comparison uses earlier record-only binary evidence, not comparable to continuous scores.',weights:T.WEIGHTS,labels:{...T.LABELS,NL:'KP · independent NL activation',SL:'KP · independent SL activation',SSL:'KP · independent SSL activation',production:'Original production gate',composite:'Fixed 15-component index'},groups:U.GROUPS,cases:resultCases,aggregate,child,errors,expected:cases.length};
 fs.writeFileSync(path.join(outDir,'study.json'),JSON.stringify(report,null,2));fs.writeFileSync(path.join(outDir,'daily.json'),JSON.stringify(rows));
 console.log('DONE',resultCases.length,rows.length,errors.length);
})().catch(e=>{console.error(e);process.exitCode=1;});
