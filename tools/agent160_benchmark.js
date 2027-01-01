'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),outDir=process.env.A160_OUTPUT||path.join(dir,'docs','agent160');fs.mkdirSync(outDir,{recursive:true});const source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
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





 const F=require('../src/predictions/analysis/a155_career_varga.js'),J=require('../src/predictions/analysis/a156_career_validation.js'),Q=require('../src/predictions/analysis/a157_business_phaladesh.js'),L=require('../src/predictions/analysis/a158_business_lifecycle.js'),roster=JSON.parse(fs.readFileSync(path.join(dir,'docs','agent158','roster.json')));
 const cache=new Map();
 function getData(p){if(cache.has(p.name))return cache.get(p.name);const c=natal(p),r=chart(p);r.charts=V.build(c.natal).charts;r.reference=Date.parse('2027-01-01T08:00:00Z');const base=F.capture(r,{charts:r.charts,tree:r.a82.tree,birth:c.birth,at:r.reference,provider:t=>({positions:trans(t),source:'Swiss Ephemeris / Lahiri / mean nodes'})});const d=J.capture({...r,a89:{...r.a89,planets:Object.fromEntries(names.map(g=>[g,{...r.a89.planets[g],sid:c.natal.planets[g].sid}]))}},{charts:r.charts,tree:r.a82.tree,birth:c.birth},base);d.av=r.a99;cache.set(p.name,d);return d;}
 const U=require('../src/predictions/analysis/a159_history_income.js'),A160=require('../src/predictions/analysis/a160_life_reconstruction.js');
 const src156=require('../docs/agent156/roster.json'),src158=require('../docs/agent158/benchmark.json'),src111=require('../src/predictions/analysis/a111_case_registry.json'),p158=[...roster.profiles,...require('../docs/agent157/roster.json').profiles];
 const map156={appointment:'appointment',business_launch:'business_launch',recognition:'recognition',exit:'setback',job_change:'job_change',competition:'recognition',product_launch:'product_launch',employment:'employment',promotion:'promotion',contract:'business_contract',project_award:'project_award',expansion:'business_expansion',partnership_change:'partner'};
 const map158={shortlist:'shortlist',award:'project_award',mobilisation:'mobilisation',handover:'handover',contract:'business_contract',acquisition:'acquisition',contract_cancel:'contract_cancel',recognition:'recognition',closure:'closure',expansion:'business_expansion'};
 const map111={appointment:'appointment',business_launch:'business_launch',marriage:'marriage',property_purchase:'house_buy'};
 const excluded=[],jobs=[];
 for(const x of src156.records){if(!map156[x.class]){excluded.push({...x,reason:'No matching timed event family (election outcome not inferred)'});continue;}jobs.push({...x,cohort:'Agent156 career replay',family:map156[x.class],proxy:['recognition','competition','exit','partnership_change'].includes(x.class),p:src156.profiles.find(y=>y.name===x.name)});}
 for(const x of src158.results){if(x.cohort.includes('conflict')||!map158[x.id]){excluded.push({...x,reason:'Source date conflict or no route'});continue;}jobs.push({...x,cohort:'Agent158 project replay',family:map158[x.id],proxy:true,p:p158.find(y=>y.name===x.name)});}
 for(const p of src111.cases){let x=p.event;jobs.push({name:p.name,cohort:'Agent111 life-event replay',date:x.date,zone:x.zone,label:x.description,source:x.source,outcome:true,family:map111[x.route],p,proxy:false});}
 const month=src111.monthCase,mp=src111.cases.find(x=>x.id===month.id);jobs.push({name:mp.name,cohort:'Agent111 life-event replay',date:month.start,endExclusive:month.endExclusive,zone:month.zone,label:month.description,source:month.source,outcome:true,family:map111[month.route],p:mp,proxy:false,precision:'month'});
 // Do not reuse the name alone when profile versions differ.
 const dpCache=new Map();function compact(p){let k=JSON.stringify([p.name,p.date,p.time,p.lat,p.lon,p.utcOff,p.ayan]);if(dpCache.has(k))return dpCache.get(k);let c=ctx(p);global.BIRTH=c.birth;let s=A58.sample(c,0);assert.ok(s.chart);const tree=J.compactTree(K.dateTree(c.at,c.natal.planets.Moon.sid));let d={name:p.name,kp:s.chart,tree,charts:V.build(c.natal).charts,av:AV.capture(c.natal),offset:p.utcOff,at:c.at};dpCache.set(k,d);return d;}
 const results=[],reg=A160.registry();for(const j of jobs){const res={name:j.name,date:j.date,precision:j.precision||'day',zone:j.zone,label:j.label,source:j.source,outcome:j.outcome,family:j.family,cohort:j.cohort,proxy:j.proxy,birthSource:j.p?.birthSource||j.p?.source,birthRating:j.p?.rating,methods:{},snapshot:null,error:null};try{if(!j.p)throw Error('Missing source birth chart');const d=compact(j.p),a=wall(j.date,j.zone),b=wall(j.endExclusive||shift(j.date,1),j.zone),rec={profile:j.name,family:j.family,from:j.date,through:j.endExclusive?shift(j.endExclusive,-1):j.date,start:a,end:b,outcome:j.outcome?'occurred':'not',description:j.label};const o={offset:j.p.utcOff,level:'SD',mode:'anchor',field:'subHouses',domains:[],ageFilter:false};
 for(const [key,m] of Object.entries(A160.METHODS)){let x=A160.record(d,rec,{...o,...m});res.methods[key]={status:x.status,known:x.known,total:x.total,matched:x.matched,top:x.top,topSolo:x.topSolo,alternatives:x.alternatives?.length,otherAny:x.otherAny};}
 if(!j.endExclusive){const t=wall(j.date,j.zone,12),ps=J.active(d.tree,t).map(x=>x.lord),group=reg.groups.find(x=>x.id===j.family),vs=group.routes.map(r=>{let c=A160.candidate(d,r,ps,o),tr=U.trace(d,r,ps,trans(t),null);let bnn=tr.transit?.some(x=>x.contacts?.length)??null,bav=tr.transit?.every(x=>x.points!==null)?tr.transit.some(x=>x.contacts?.length&&x.points>=5):null,db=tr.transit?.every(x=>Array.isArray(x.aspect))?tr.transit[0].aspect.some(h=>tr.transit[1].aspect.includes(h)&&r.core.includes(h)):null,d10=tr.vargas.find(x=>x.d===10)?.transit?.some(x=>['Saturn','Jupiter'].includes(x.g)&&x.focus)??null;return {route:r.id,kp:c.hit,bnn,bav,double:db,d10};});const any=k=>vs.some(x=>x[k]===true)?true:vs.every(x=>x[k]!==null)?false:null,combo=k=>vs.some(x=>x.kp===true&&x[k]===true)?true:vs.some(x=>x.kp!==false&&x[k]!==false&&(x.kp===null||x[k]===null))?null:false;res.snapshot={at:t,lords:ps,variants:vs,kp:any('kp'),bnn:any('bnn'),bav:any('bav'),double:any('double'),d10:any('d10'),kpBnn:combo('bnn'),kpBav:combo('bav'),kpDouble:combo('double'),kpD10:combo('d10')};}
 }catch(e){res.error=e.message;}results.push(res);}
 const summary=[];for(const cohort of [...new Set(results.map(x=>x.cohort))])for(const method of Object.keys(A160.METHODS)){let pool=results.filter(x=>x.cohort===cohort&&!x.error&&x.methods[method]?.known>=x.methods[method]?.total-1),p=pool.filter(x=>x.outcome),n=pool.filter(x=>!x.outcome);summary.push({cohort,method,pos:p.length,neg:n.length,posHit:p.filter(x=>x.methods[method].matched>0).length,topHit:p.filter(x=>x.methods[method].top>0).length,soloTop:p.filter(x=>x.methods[method].topSolo>0).length,negHit:n.filter(x=>x.methods[method].matched>0).length,meanAlternatives:pool.length?pool.reduce((a,x)=>a+x.methods[method].alternatives,0)/pool.length:null});}
 let snapshots=[];for(const cohort of [...new Set(results.map(x=>x.cohort))])for(const method of ['kp','bnn','bav','double','d10','kpBnn','kpBav','kpDouble','kpD10']){let pool=results.filter(x=>x.cohort===cohort&&typeof x.snapshot?.[method]==='boolean'),p=pool.filter(x=>x.outcome),n=pool.filter(x=>!x.outcome);snapshots.push({cohort,method,pos:p.length,posHit:p.filter(x=>x.snapshot[method]).length,neg:n.length,negHit:n.filter(x=>x.snapshot[method]).length});}
 const policy='Replay of existing source-linked records, not new independent people. Six fixed KP pathways: exact civil-day or reported month range; any positive-duration target match / top tie is a flag, not occurrence. Negative labels are specific opportunity failures, not verified general event-free periods. Career/recognition/project outcomes often only proxies for a broader symbolic family. No outcome adjudication or causal validation. Cohorts overlap, never pool them. At civil noon only, additional BNN/BAV/double/D10 conditions remain separate; month-precision records omitted from noon comparison. Age restriction disabled for comparison; no weights changed.';
 const out={policy,groups:A160.GROUPS.length,results,excluded:excluded.map(x=>({name:x.name,date:x.date,label:x.label,reason:x.reason})),summary,snapshots};
 fs.writeFileSync(path.join(outDir,'benchmark.json'),JSON.stringify(out,null,2));
 // Embedded compact report keeps detailed JSON in docs.
 const compactOut={policy,summary,snapshots,results:results.map(r=>({name:r.name,date:r.date,precision:r.precision,label:r.label,source:r.source,outcome:r.outcome,family:r.family,cohort:r.cohort,proxy:r.proxy,error:r.error,methods:Object.fromEntries(Object.entries(r.methods).map(([k,m])=>[k,{status:m.status,matched:m.matched,total:m.total}]))}))};fs.writeFileSync(path.join(dir,'src/predictions/analysis/a160_benchmark_data.js'),'/* Agent160 replay ledger */\n(function(root){root.AGENT160_BENCHMARK='+JSON.stringify(compactOut)+';})(typeof window!=="undefined"?window:globalThis);\n');
 const actual=[
 {profile:'Native A',family:'marriage',from:'2010-06-01',through:'2010-06-01',description:'Court marriage',outcome:'occurred'},
 {profile:'Native A',family:'marriage',from:'2010-11-18',through:'2010-11-18',description:'Wedding, afternoon; exact hour not supplied',outcome:'occurred'},
 {profile:'Native A',family:'job_change',from:'2010-12-01',through:'2010-12-31',description:'Job change; month precision',outcome:'occurred'},
 {profile:'Native A',family:'vehicle_buy',from:'2013-05-13',through:'2013-05-13',description:'First car purchase',outcome:'occurred'},
 {profile:'Native A',family:'life:children',from:'2015-07-13',through:'2015-07-13',description:'Childbirth; record only',outcome:'occurred'},
 {profile:'Native A',family:'business_launch',from:'2025-06-25',through:'2025-06-25',description:'New business registration (formation proxy)',outcome:'occurred'},
 {profile:'Native A',family:'setback',from:'2025-07-05',through:'2025-07-05',description:'Voluntary job resignation; broad professional exit proxy, not a finding of adversity',outcome:'occurred'},
 {profile:'Native A',family:'business_launch',from:'2025-10-07',through:'2025-10-19',description:'Trade licence range; formation proxy',outcome:'occurred'},
 {profile:'Native A',family:'business_launch',from:'2026-01-26',through:'2026-01-26',description:'Second company registration (formation proxy)',outcome:'occurred'},
 {profile:'Native B',family:'marriage',from:'2010-06-01',through:'2010-06-01',description:'Court marriage',outcome:'occurred'},
 {profile:'Native B',family:'marriage',from:'2010-11-18',through:'2010-11-18',description:'Wedding, afternoon; exact hour not supplied',outcome:'occurred'},
 {profile:'Native B',family:'life:children',from:'2015-07-13',through:'2015-07-13',description:'Childbirth; record only',outcome:'occurred'}
 ].map(x=>({...x,provenance:'Previously supplied by user; not independently verified'}));
 const nativeProfiles=require('../docs/agent158/proof_profiles.json'),nativeReplay=actual.map(rec=>({rec,methods:A160.audit(nativeProfiles.find(x=>x.name===rec.profile),rec,{offset:5.5,level:'SD',mode:'anchor',field:'subHouses',domains:[],ageFilter:false})}));
 fs.writeFileSync(path.join(outDir,'native_records.json'),JSON.stringify(actual,null,2));fs.writeFileSync(path.join(outDir,'native_replay.json'),JSON.stringify(nativeReplay,null,2));
 console.log(JSON.stringify({results:results.length,errors:results.filter(x=>x.error).map(x=>[x.name,x.error]),excluded:excluded.length,profiles:dpCache.size,summary,native:actual.length}));
})().catch(e=>{console.error(e);process.exitCode=1;});
