'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),outDir=process.env.A163_OUTPUT||path.join(dir,'docs','agent163');fs.mkdirSync(outDir,{recursive:true});const source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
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
 const Gate=require('../src/predictions/analysis/a162_promise_gate.js'),B163=require('../src/predictions/analysis/a163_business_timing.js'),I=require('../src/core/a163_index_sbc.js'),fresh=require('../docs/agent163/new_cases.json'),prior162=require('../docs/agent162/new_cases.json'),profilesAll=[...fresh.profiles,...prior162.profiles,...p158,...src156.profiles];
 const pCache=new Map();function compact(p){if(pCache.has(p.name))return pCache.get(p.name);const c=ctx(p);global.BIRTH=c.birth;const s=A58.sample(c,0,{extended:true});assert.ok(s.chart,s.error);let d={name:p.name,kp:s.chart,tree:J.compactTree(s.tree),charts:V.build(c.natal).charts,av:AV.capture(c.natal),offset:p.utcOff,at:c.at};pCache.set(p.name,d);return d;}
 // Index charts use the shared Swiss adapter, no guessed positions or price data.
 const archive={policy:'2026 and 2027 fixed 08:00 market-local observations, Swiss Lahiri mean nodes. No live quotes. Assumed foundation times except supplied Nifty convention. Dasha and transit positions precomputed; no interpolation.',contexts:{},transits:{},dashas:{}};const ui=global.SBC_UI;
 for(const id of Object.keys(I.INDEXES)){const c=I.config(id),ctx=I.createContext(c);archive.contexts[id]={config:c,at:ctx.at,natal:Object.fromEntries(names.map(g=>[g,{sid:ctx.natal[g].sid}])),asc:{sid:ctx.asc.sid},birth:ctx.birth,nodeMode:ctx.nodeMode,source:ctx.source};archive.dashas[id]={};archive.transits[c.zone]??={};
  for(let date='2026-01-01';date<='2027-12-31';date=I.shift(date,1)){const t=I.instant(c,date);if(!archive.transits[c.zone][date]){const raw=I.transit(ctx,t);archive.transits[c.zone][date]=Object.fromEntries(names.map(g=>[g,{sid:raw[g].sid,speed:raw[g].speed}]));}archive.dashas[id][date]=ui.getDasha(new Date(t),ctx.birth,ctx.tree,'utc');assert.ok(archive.dashas[id][date].length>=4);}
  console.log('Index',id,'launch moon',I.config(id).date,ctx.natal.Moon.sid,'asc',ctx.asc.sid,'Dasha 2026-08-26',archive.dashas[id]['2026-08-26'].map(x=>x.lord).join('/'));
 }
 fs.writeFileSync(path.join(outDir,'index_archive.json'),JSON.stringify(archive)); const snapshot=[];for(const id of Object.keys(I.INDEXES)){const c=archive.contexts[id],prov=(t,date)=>({raw:archive.transits[c.config.zone][date],dasha:archive.dashas[id][date]});for(const year of ['2026','2027']){const rows=I.daily(c,year+'-01-01',year+'-12-31',prov);assert.equal(rows.length,365);assert.ok(rows.every(x=>x.grade!=='Unavailable'));snapshot.push({id,year,grades:Object.fromEntries([...new Set(rows.map(x=>x.grade))].map(k=>[k,rows.filter(x=>x.grade===k).length])),rows:rows.map(({rows,...r})=>r)});}}
 fs.writeFileSync(path.join(outDir,'index_daily_results.json'),JSON.stringify(snapshot));
 // Record stage and source before scoring. Previously reported user dates remain a separate cohort.
 const userRecords=[
 {name:'Native A',date:'2010-12-01',endExclusive:'2011-01-01',stage:'job_change',label:'Job change, month precision',outcome:true},
 {name:'Native A',date:'2025-06-25',stage:'registration',label:'New company registration',outcome:true},
 {name:'Native A',date:'2025-07-05',stage:'role_exit',label:'Voluntary resignation',outcome:true},
 {name:'Native A',date:'2025-10-07',endExclusive:'2025-10-20',stage:'licence',label:'Trade licence range October 7–19',outcome:true},
 {name:'Native A',date:'2026-01-26',stage:'registration',label:'Second company registration',outcome:true}
 ].map(x=>({...x,zone:'Asia/Kolkata',source:'Previously supplied by user; not independently verified',cohort:'Native A replay'}));
 const cases=[...fresh.records.map(x=>({...x,cohort:x.name==='Michael Bloomberg'?'New-profile pilot':'New corporate and transition endpoints'})),...userRecords],nativeProfiles=require('../docs/agent158/proof_profiles.json'),results=[],tcache=new Map(),provider=t=>{if(!tcache.has(t))tcache.set(t,trans(t));return {positions:tcache.get(t),source:'Swiss Lahiri mean nodes'};};
 for(const r of cases){const p=profilesAll.find(x=>x.name===r.name),d=p?compact(p):nativeProfiles.find(x=>x.name===r.name),start=wall(r.date,r.zone),end=wall(r.endExclusive||shift(r.date,1),r.zone),t=wall(r.date,r.zone,12);assert.ok(d,r.name);const sn=B163.at(d,r.stage,t,provider(t).positions),ex=B163.exact(d,r.stage,start,end),endD=r.endExclusive||shift(r.date,1),times=[];for(let n=-30;n<0;n++)times.push(wall(shift(r.date,n),r.zone,12));for(let n=0;n<30;n++)times.push(wall(shift(endD,n),r.zone,12));const agg=B163.aggregate(B163.snapshots(d,r.stage,times,provider));const actualTimes=[];for(let date=r.date;date<endD;date=shift(date,1))actualTimes.push(wall(date,r.zone,12));const observed=B163.aggregate(B163.snapshots(d,r.stage,actualTimes,provider));const methods=Object.fromEntries(Object.entries(observed).map(([k,v])=>[k,v.hit>0?true:v.known===v.total?false:null]));
 const small={...r,endExclusive:endD,birthSource:p?.birthSource||p?.source,birthRating:p?.rating,methods,observed,near:agg,exact:ex.out,detail:{ps:sn.ps,stage:sn.stage?.state,relaxed:sn.relaxed?.state,combined:sn.combined?.state,natal:sn.stage?.natalCore,md:sn.stage?.mdCore,core:sn.stage?.core,missing:sn.stage?.missing,competing:sn.stage?.op,bnn:sn.tr?.bnn,bav:sn.tr?.avRows?.filter(v=>['Jupiter','Saturn'].includes(v.g)).map(v=>({g:v.g,points:v.points})),double:sn.tr?.shared,d10:sn.tr?.vars}};results.push(small);console.log(r.name,r.date,r.stage,JSON.stringify(methods));}
 const summary=[];for(const cohort of [...new Set(results.map(r=>r.cohort))])for(const method of Object.keys(B163.METHODS)){const list=results.filter(r=>r.cohort===cohort),p=list.filter(r=>r.outcome),n=list.filter(r=>!r.outcome);summary.push({cohort,method,pos:p.length,neg:n.length,posHit:p.filter(r=>r.methods[method]===true).length,negHit:n.filter(r=>r.methods[method]===true).length,unknown:list.filter(r=>r.methods[method]===null).length,nearHit:list.reduce((a,r)=>a+r.near[method].hit,0),nearKnown:list.reduce((a,r)=>a+r.near[method].known,0)});}
 const policy='Retrospective fixed hypotheses. Exact KP interval exposure separately from same-date noon flags. For recorded ranges, any covered local-noon match counts. Adjacent 30 before and 30 after noons are unlabelled exposure, not confirmed negatives. Corporate milestone proxies and known user records are kept separate from a newly introduced profile. One explicit failed delivery is a narrow negative opportunity, not general absence. No first-revenue evidence, no verified event-free intervals, no prospective accuracy or calibrated probabilities. BNN transit contact pairs same/trinal, own BAV >=5, common whole-sign Jupiter/Saturn aspect, D10 core-house transit all implemented independently.';
 const b={policy,results,summary,freshPolicy:fresh.policy,methods:B163.METHODS};fs.writeFileSync(path.join(outDir,'benchmark.json'),JSON.stringify(b,null,2));fs.writeFileSync(path.join(dir,'src/predictions/analysis/a163_business_benchmark_data.js'),'/* Agent163 stage pilot */\n(function(r){r.AGENT163_BUSINESS_BENCHMARK='+JSON.stringify(b)+';})(typeof window!=="undefined"?window:globalThis);\n');console.log('Index samples',snapshot.reduce((a,x)=>a+x.rows.length,0),'business endpoints',results.length,'transit instants',tcache.size);
})().catch(e=>{console.error(e);process.exitCode=1;});
