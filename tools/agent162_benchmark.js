'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),outDir=process.env.A162_OUTPUT||path.join(dir,'docs','agent162');fs.mkdirSync(outDir,{recursive:true});const source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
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
 const G=require('../src/predictions/analysis/a162_promise_gate.js'),prior=require('../docs/agent161/new_cases.json'),fresh=require('../docs/agent162/new_cases.json'),recipes=Object.keys(G.RECIPES);
 for(const [cohort,src] of [['Agent161 new source-linked pilot',prior],['Agent162 new pilot',fresh]])for(const e of src.records)jobs.push({...e,cohort,p:src.profiles.find(p=>p.name===e.name)});
 const dpCache=new Map(),cc=new Map();function compact(p,minutes=0){let k=JSON.stringify([p.name,p.date,p.time,p.lat,p.lon,p.utcOff,p.ayan]);if(dpCache.has(k+'/'+minutes))return dpCache.get(k+'/'+minutes);if(!cc.has(k))cc.set(k,ctx(p));let c=cc.get(k);global.BIRTH=c.birth;let s=A58.sample(c,minutes,{extended:true});assert.ok(s.chart,s.error);let d={name:p.name,kp:s.chart,tree:J.compactTree(s.tree),offset:p.utcOff,at:s.at};dpCache.set(k+'/'+minutes,d);return d;}
 const offsets=[-15,-10,-5,-2,-1,0,1,2,5,10,15],results=[],native=[],skipped=[];let parity=0;
 function run(d,id,start,end){const q=G.scan(d,id,{start,end,level:'SD'},recipes,true),group=A160.registry().groups.find(x=>x.id===id);let direct=0;for(const w of q.rows){const predicted=group.routes.some(r=>U.verdict(d,r,w.lords,'subHouses','anchor').complete===true);assert.equal(['match','mixed'].includes(w.states.baseline),predicted);parity++;if(predicted)direct+=w.end-w.start;}assert.equal(direct,q.out.baseline.hit);for(const r of Object.values(q.out)){assert.equal(Object.values(r.states).reduce((a,b)=>a+b,0),r.covered);assert.ok(r.hit<=r.known&&r.known<=r.covered&&r.covered<=r.total);}return {methods:q.out,total:end-start};}
 for(const j of jobs){if(!A160.registry().groups.some(x=>x.id===j.family)){skipped.push({name:j.name,date:j.date,family:j.family,reason:'No timed family'});continue;}const res={name:j.name,date:j.date,endExclusive:j.endExclusive||shift(j.date,1),zone:j.zone,family:j.family,label:j.label||j.description,source:j.source,birthSource:j.p?.birthSource,birthRating:j.p?.rating,proxy:j.proxy??false,cohort:j.cohort,outcome:j.outcome,error:null};try{const start=wall(j.date,j.zone),end=wall(res.endExclusive,j.zone),d=compact(j.p);Object.assign(res,run(d,j.family,start,end));if(j.cohort==='Agent162 new pilot'){const a=wall(shift(j.date,-30),j.zone),b=wall(shift(j.date,31),j.zone);res.around=G.scan(d,j.family,{start:a,end:b,level:'SD'}).out;const sx=offsets.map(minutes=>{try{const q=G.scan(compact(j.p,minutes),j.family,{start,end,level:'SD'});return {minutes,methods:Object.fromEntries(recipes.map(k=>[k,{hit:q.out[k].hit,known:q.out[k].known,total:q.out[k].total}]))};}catch(e){return {minutes,error:e.message};}});res.sensitivity=Object.fromEntries(recipes.map(k=>{const valid=sx.filter(x=>x.methods?.[k]?.known===x.methods?.[k]?.total&&x.methods);const p=valid.map(x=>x.methods[k].hit/x.methods[k].total);return [k,{valid:valid.length,matching:p.filter(x=>x>0).length,min:p.length?Math.min(...p):null,max:p.length?Math.max(...p):null}];}));res.offsetRows=sx;}}catch(e){res.error=e.message;}results.push(res);}
 const nativeProfiles=require('../docs/agent158/proof_profiles.json'),nativeRecords=require('../docs/agent160/native_records.json');for(const rec of nativeRecords){const d=nativeProfiles.find(x=>x.name===rec.profile);if(!A160.registry().groups.some(x=>x.id===rec.family)){native.push({rec,reason:'Record only; no timed family'});continue;}try{native.push({rec,...run(d,rec.family,wall(rec.from,'Asia/Kolkata'),wall(shift(rec.through||rec.from,1),'Asia/Kolkata'))});}catch(e){native.push({rec,error:e.message});}}
 const summary=[];for(const cohort of [...new Set(results.map(x=>x.cohort))])for(const recipe of recipes){const pool=results.filter(r=>r.cohort===cohort),p=pool.filter(r=>r.outcome===true),n=pool.filter(r=>r.outcome===false);const m=r=>r.methods?.[recipe],yes=r=>m(r)?.hit>0,known=r=>m(r)&&m(r).known===r.total,mean=(rs,fn)=>rs.length?rs.reduce((a,x)=>a+fn(x),0)/rs.length:null,pk=p.filter(known);summary.push({cohort,recipe,pos:p.length,neg:n.length,hits:p.filter(yes).length,negative:n.filter(yes).length,unknown:pool.filter(r=>!known(r)).length,exposure:mean(pk,r=>m(r).hit/r.total),natalBlocked:mean(pk,r=>m(r).states.natal/r.total),mdBlocked:mean(pk,r=>m(r).states.md/r.total),coreIncomplete:mean(pk,r=>m(r).states.partial/r.total),nearbyExposure:mean(pool.filter(r=>r.around?.[recipe]),r=>r.around[recipe].hit/r.around[recipe].total)});}
 const policy='Frozen alternative gate definitions, exact civil-day or explicitly recorded month coverage, MD one-core and cumulative complete core within a single variant. Reused cohorts overlap; never pool as independent cases. Fresh selected endpoints are retrospective, mostly proxies; five stated award non-wins are opportunity-specific, not verified event-free days. Nearby exposure is unlabelled. Birth offsets are sensitivity checks, not rectification. No weights or calibrated probabilities changed.';
 const output={policy,summary,results,native,excluded,skipped,parity,freshPolicy:fresh.policy,recipes:G.RECIPES,offsets};fs.writeFileSync(path.join(outDir,'benchmark.json'),JSON.stringify(output,null,2));const clean=results.filter(r=>!r.error&&r.cohort==='Agent162 new pilot').map(({offsetRows,...rest})=>rest);fs.writeFileSync(path.join(dir,'src/predictions/analysis/a162_benchmark_data.js'),'/* Agent162 frozen gate diagnostics */\n(function(r){r.AGENT162_BENCHMARK='+JSON.stringify({policy,summary,totalRecords:results.length,results:clean,native})+';})(typeof window!=="undefined"?window:globalThis);\n');console.log(JSON.stringify({records:results.length,excluded:excluded.length,skipped,errors:results.filter(r=>r.error).map(r=>[r.name,r.date,r.error]),parity,recipes:recipes.length,summary:summary.filter(r=>['baseline','anyNatal','relaxedBoth','unionOnly','allNL','allSSL'].includes(r.recipe)),native:native.map(x=>[x.rec.profile,x.rec.from,x.methods?.baseline?.hit,x.reason||x.error])}));
})().catch(e=>{console.error(e);process.exitCode=1;});
