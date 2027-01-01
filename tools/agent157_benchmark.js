'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),outDir=process.env.A157_OUTPUT||path.join(dir,'docs','agent157');fs.mkdirSync(outDir,{recursive:true});const source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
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




 const F=require('../src/predictions/analysis/a155_career_varga.js'),J=require('../src/predictions/analysis/a156_career_validation.js'),Q=require('../src/predictions/analysis/a157_business_phaladesh.js'),roster=JSON.parse(fs.readFileSync(path.join(outDir,'roster.json'))),frozen=hash(JSON.stringify(roster)),ruleHash=hash(fs.readFileSync(path.join(dir,'src/predictions/analysis/a157_business_phaladesh.js')));
 // Reuse identical native calculator and KP tables as Agent156; positions and Dasha computed from birth inputs.
 const cache=new Map(),errors=[];
 function getData(p){if(cache.has(p.name))return cache.get(p.name);try{const c=natal(p),r=chart(p);r.charts=V.build(c.natal).charts;r.reference=Date.parse('2027-01-01T08:00:00Z');const base=F.capture(r,{charts:r.charts,tree:r.a82.tree,birth:c.birth,at:c.at,provider:t=>({positions:trans(t),source:'Swiss Ephemeris / Lahiri / mean nodes'})});const d=J.capture({...r,a89:{...r.a89,planets:Object.fromEntries(names.map(g=>[g,{...r.a89.planets[g],sid:c.natal.planets[g].sid}]))}},{charts:r.charts,tree:r.a82.tree,birth:c.birth},base);cache.set(p.name,d);return d;}catch(e){errors.push({name:p.name,error:e.message});cache.set(p.name,null);return null;}}
 const results=[];let n=0;for(const e of roster.records){const p=roster.profiles.find(x=>x.name===e.name),d=getData(p),f=Q.get(e.id),at=Number.isFinite(e.manualOffset)?Date.parse(e.date+'T12:00:00Z')-e.manualOffset*3600000:wall(e.date,e.zone,12);let ev=null,ex=null,err=null;
 try{if(!d)throw Error('Chart unavailable');const ps=J.active(d.tree,at);if(ps.length!==4)throw Error('Dasha depth unavailable');ev=Q.evidence(d,f,ps,trans(at));const s=at-15*86400000-43200000,t=at+15*86400000+43200000,rows=Q.scan(d,f,s,t,'SD');ex=Object.fromEntries(Object.keys(ev.methods).map(k=>[k,Q.exposure(rows,s,t,k)]));}catch(x){err=x.message;}
 const methods=Object.fromEntries(['mdOne','distributed','distinct','contextualVarga','sslUnion','slUnion','nlUnion','natalAndDistributed','d10Two','always','never'].map(k=>[k,ev?.methods[k]??(k==='always'?true:k==='never'?false:null)]));
 results.push({...e,opportunity:e.exposure??null,at,methods,exposure:ex,trace:ev?{period:ev.ev.levels.map(x=>x.lord),coverage:ev.coverage,distinguishing:ev.diff,competing:ev.opposition,vargas:ev.v,mdOne:ev.one,adParticipation:ev.adParticipation}:null,error:err});console.log(++n,roster.records.length,e.name,e.id,err||'OK');}
 function stats(rows){return Object.keys(results[0].methods).map(method=>{let tp=0,fp=0,pos=0,neg=0,unknown=0,knownDur=0,matchedDur=0;for(const r of rows){const a=r.methods[method];if(a===null){unknown++;continue;}if(r.outcome){pos++;if(a)tp++;}else{neg++;if(a)fp++;}const ex=r.exposure?.[method];if(ex){knownDur+=ex.known;matchedDur+=ex.matched;}}return {method,tp,fp,pos,neg,unknown,hitRate:pos?tp/pos:null,falsePositiveRate:neg?fp/neg:null,referenceExposure:knownDur?matchedDur/knownDur:null};});}
 const groups=[{name:'All endpoints',methods:stats(results)},...['fresh person','known-person replay'].map(c=>({name:c,methods:stats(results.filter(x=>x.cohort===c))}))],byEvent=[...new Set(results.map(x=>x.id))].map(id=>({id,methods:stats(results.filter(x=>x.id===id))}));
 const roleRows=[];for(const p of roster.profiles){const d=getData(p);if(!d)continue;const r=Q.roles(d).filter(x=>x.available===6),max=Math.max(...r.map(x=>x.matched));roleRows.push({name:p.name,actual:p.role,cohort:p.cohort,tops:r.filter(x=>x.matched===max).map(x=>x.id),cues:r.map(x=>({id:x.id,matched:x.matched,available:x.available}))});}
 const roleMetrics=['fresh person','known-person replay','all'].map(cohort=>{const a=roleRows.filter(x=>cohort==='all'||x.cohort===cohort);return {cohort,n:a.length,unique:a.filter(x=>x.tops.length===1&&x.tops[0]===x.actual).length,tied:a.filter(x=>x.tops.includes(x.actual)).length,baseline:a.filter(x=>x.actual==='architect').length};});
 const report={summary:{people:roster.profiles.length,peopleWithEndpoints:new Set(results.map(x=>x.name)).size,freshPeople:roster.profiles.filter(x=>x.cohort==='fresh person').length,positive:results.filter(x=>x.outcome).length,negative:results.filter(x=>!x.outcome).length,freshPositive:results.filter(x=>x.outcome&&x.cohort==='fresh person').length,freshNegative:results.filter(x=>!x.outcome&&x.cohort==='fresh person').length,calculated:results.filter(x=>x.trace).length,errors},policy:'New person records separated from known-profile replays. Source-documented outcomes are not prospectively blinded. Corporate, ceremony, operational stage and opening proxies explicitly marked. No verified fee receipts, staff recruitment or office leases; no calibration or production changes. Exact SD duration in ±15.5-day reference exposure is a coverage diagnostic, not event-free evidence. The same transaction and same-person events may be correlated. Local civil noon used, not actual event clock.',rosterHash:frozen,ruleHash,groups,byEvent,roles:{note:'Frozen six-label research comparator; actual labels editorial and broad. Majority baseline always labels architect, chosen because the benchmark is architecture-heavy; it is not a prospective prediction. No independent contractor or manager labels, and no fresh developer/other controls.',metrics:roleMetrics,rows:roleRows},results};
 fs.writeFileSync(path.join(outDir,'benchmark.json'),JSON.stringify(report,null,2));
 fs.writeFileSync(path.join(dir,'src/predictions/analysis/a157_benchmark_data.js'),'/* Frozen Agent157 source ledger and summary */\n(function(root){root.AGENT157_BENCHMARK='+JSON.stringify({...report,results:undefined,ledger:results.map(x=>({name:x.name,date:x.date,label:x.label,id:x.id,outcome:x.outcome,source:x.source,support:x.support,proxy:x.proxy,opportunity:x.opportunity}))})+';})(globalThis);');
 console.log(JSON.stringify(report.summary),JSON.stringify(report.groups),JSON.stringify(roleMetrics));
})().catch(e=>{console.error(e);process.exitCode=1;});
