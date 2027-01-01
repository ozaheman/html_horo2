'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),outDir=process.env.A156_OUTPUT||path.join(dir,'docs','agent156');fs.mkdirSync(outDir,{recursive:true});const source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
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




 const F=require('../src/predictions/analysis/a155_career_varga.js'),J=require('../src/predictions/analysis/a156_career_validation.js'),roster=JSON.parse(fs.readFileSync(path.join(outDir,'roster.json'))),frozen=hash(JSON.stringify(roster)),ruleHash=hash(fs.readFileSync(path.join(dir,'src/predictions/analysis/a156_career_validation.js')));
 const routeMap={employment:['employment'],promotion:['promotion'],appointment:['appointment'],recognition:['other_award','award'],election:['election_win'],competition:['sports_win','competition_win'],project_award:['project_award','design_win'],contract:['business_contract'],business_launch:['business_launch'],product_launch:['product_launch'],expansion:['business_expansion'],partnership_change:['new_partner'],job_change:['job_change'],exit:['retirement','job_loss'],setback:['job_loss']};
 const cache=new Map(),failures=new Map();
 function getData(p){if(cache.has(p.name))return cache.get(p.name);try{const c=natal(p),r=chart(p);r.charts=V.build(c.natal).charts;r.reference=Date.parse('2027-01-01T08:00:00Z');const base=F.capture(r,{charts:r.charts,tree:r.a82.tree,birth:c.birth,at:c.at,provider:t=>({positions:trans(t),source:'Swiss Ephemeris / Lahiri / mean nodes'})}),d=J.capture({...r,a89:{...r.a89,planets:Object.fromEntries(names.map(g=>[g,{...r.a89.planets[g],sid:c.natal.planets[g].sid}]))}},{charts:r.charts,tree:r.a82.tree,birth:c.birth},base);const v={r,d,p};cache.set(p.name,v);return v;}catch(err){failures.set(p.name,err.message);cache.set(p.name,null);return null;}}
 const users=JSON.parse(fs.readFileSync(path.join(dir,'docs/agent143/new_cases.json'))).userProfiles;
 fs.writeFileSync(path.join(outDir,'proof_profiles.json'),JSON.stringify(users.map(p=>getData(p)?.d).filter(Boolean)));
 const results=[];let i=0;
 for(const e of roster.records){const p=roster.profiles.find(x=>x.name===e.name),b=getData(p),at=wall(e.date,e.zone,12),f=J.get(e.class);let ev=null,prior={},error=null;
  if(b&&f){try{const ps=J.active(b.d.tree,at);if(ps.length!==4)throw Error('Incomplete MD/AD/PD/SD');const tx=trans(at);ev=J.evidence(b.d,f,ps,tx);const intents=M.intents(b.r),route=(routeMap[e.class]||[]).find(r=>intents.some(x=>x.id===r&&!['record','reference'].includes(x.kind)));
  if(route){try{const [ee,ll]=geometry(b.r,{route});const av=AV.point(b.r.a99,at,tx,'Swiss Lahiri');const x=A.observe(b.r,ee,ll,at,'SD',av,true);if(x)prior=x.methods;}catch(err){error='Existing method unavailable: '+err.message;}}
  }catch(err){error=err.message;}}else error=failures.get(e.name)||'No calculated profile';
  const methods=Object.fromEntries(['kpDistributed','kpNatalDistributed','nlUnion','slUnion','sslUnion','d10Union','d10Distinct','d10DoubleFocus','kpPlusD10'].map(k=>['a156_'+k,ev?.checks[k]??null]));for(const k of ['production','kpSL','kpNL','kpSSL','bnn','bav','double','nodes','varga','mudda','kpBav','kpDouble','kpVarga','kpMudda'])methods['prior_'+k]=prior[k]??null;methods.always=true;methods.never=false;
  results.push({...e,at,methods,trace:ev?{lords:ev.levels.map(x=>x.lord),natal:ev.natal,mdGate:ev.mdGate,adGate:ev.adGate,core:ev.coreHits,missing:ev.missing,opposition:ev.opposition}:null,error});
  if(++i%20===0)console.log('Calculated',i,'/',roster.records.length);
 }
 function stats(rows){return Object.keys(results[0].methods).map(method=>{let tp=0,fp=0,pos=0,neg=0,unknown=0;for(const r of rows){const a=r.methods[method];if(a===null){unknown++;continue;}if(r.outcome){pos++;if(a)tp++;}else{neg++;if(a)fp++;}}return {method,tp,fp,pos,neg,unknown,hitRate:pos?tp/pos:null,falsePositiveRate:neg?fp/neg:null};});}
 const groups=[...new Set(results.map(r=>r.class))],summary={positive:results.filter(e=>e.outcome).length,negative:results.filter(e=>!e.outcome).length,people:new Set(results.map(e=>e.name)).size,calculatedPositive:results.filter(e=>e.outcome&&e.trace).length,calculatedNegative:results.filter(e=>!e.outcome&&e.trace).length,newChecked:results.filter(e=>e.cohort.startsWith('new')).length,failedProfiles:[...failures]};

 const fieldMap={'acting':'Design / arts / media','music':'Design / arts / media','film and business':'Design / arts / media','film directing':'Design / arts / media','acting and marriage history':'Design / arts / media','media':'Design / arts / media','media business':'Design / arts / media','media and philanthropy':'Design / arts / media','entertainment business':'Design / arts / media','business and media':'Design / arts / media','politics':'Public administration','politics / public leadership':'Public administration','technology':'Software / data / technology','science':'Research / analytics','Nobel chemistry and peace':'Research / analytics','Nobel physics':'Research / analytics','science / mathematics':'Research / analytics','architecture':'Architecture / urban planning','architecture and professional practice':'Architecture / urban planning','business':'Trade / entrepreneurship','automotive executive':'Management / leadership'};
 const occupationRows=[];for(const p of roster.profiles){const actual=fieldMap[p.field];if(!actual)continue;const b=cache.get(p.name);if(!b)continue;const a=J.industry(b.d);if(!a.length)continue;const ratio=x=>x.max?x.score/x.max:0,topPrior=Math.max(...a.map(ratio)),topNew=Math.max(...a.filter(x=>x.available===6).map(x=>x.matched));occupationRows.push({name:p.name,field:p.field,actual,prior:a.filter(x=>ratio(x)===topPrior).map(x=>x.en),combined:a.filter(x=>x.available===6&&x.matched===topNew).map(x=>x.en)});}
 const industry={note:'Broad registry field mapped to one of 16 editorial sector labels before chart comparison. Unmapped or missing fields excluded; no precise profession truth or universal mode label. Ties retained, and broad top-tier matches not equivalent to unique correct predictions. Replayed profiles, no fit.',rows:occupationRows,metrics:['prior','combined'].map(method=>({method,n:occupationRows.length,unique:occupationRows.filter(x=>x[method].length===1&&x[method][0]===x.actual).length,tied:occupationRows.filter(x=>x[method].includes(x.actual)).length}))};
 const report={summary,industry,policy:'Known positive career milestones and documented specific contest losses (Oscar category, election, sporting contest); no generic event-free assumption. Date-only source reference noon. Registry replays plus newly sourced milestones from known charts, not a prospectively blinded independent holdout. Correlated people/events; no probability, no fitted weights. Corporate and ceremony endpoints are labeled proxies. The prior route may be missing or use a different formula; missing is not false.',rosterHash:frozen,ruleHash,methods:stats(results),byClass:groups.map(c=>{const a=results.filter(r=>r.class===c);return {class:c,positive:a.filter(e=>e.outcome).length,negative:a.filter(e=>!e.outcome).length,methods:stats(a)};}),byCohort:[...new Set(results.map(r=>r.cohort))].map(c=>({cohort:c,methods:stats(results.filter(r=>r.cohort===c))})),results};
 fs.writeFileSync(path.join(outDir,'benchmark.json'),JSON.stringify(report,null,2));fs.writeFileSync(path.join(dir,'src/predictions/analysis/a156_benchmark_data.js'),'/* Frozen replay summary; individual source rows in docs/agent156. */\n(function(root){root.AGENT156_BENCHMARK='+JSON.stringify((( {results,...rest})=>({...rest,ledger:results.map(x=>({name:x.name,date:x.date,label:x.label,class:x.class,outcome:x.outcome,source:x.source,lords:x.trace?.lords}))}))(report)) +';})(globalThis);'); // rewritten below with legal object serialization
 console.log(JSON.stringify(summary),JSON.stringify(report.methods));
})().catch(e=>{console.error(e);process.exitCode=1;});
