'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),outDir=process.env.A136_OUTPUT||path.join(dir,'docs','agent136');fs.mkdirSync(outDir,{recursive:true});const source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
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

 const U=require('../src/predictions/analysis/a136_reliability');
 const all=[131,132,134,135].map(n=>({n,...require('../docs/agent'+n+'/frozen_cases.json')}));
 const records=[],excluded=[],seen=new Set(),sensitivity=[],shiftedCharts=new Map();
 const offsets=[-15,-10,-5,-2,-1,0,1,2,5,10,15];
 for(const f of all)for(const q of f.events){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(q.date??'')||q.recordOnly||q.route==='children'||(f.n===135&&q.cohort!=='AA asset')){excluded.push({id:q.id,reason:q.recordOnly||q.route==='children'?'Historical only':f.n===135?'Proxy / secondary case':'Not exact day'});continue;}
  const signature=q.name+'|'+q.route+'|'+q.date;if(seen.has(signature))continue;seen.add(signature);
  const p=f.profiles.find(x=>x.name===q.name),{r,cat}=chartFor(p),item=cat.items.find(x=>x.id===q.route);if(!item){excluded.push({id:q.id,reason:'No timed route'});continue;}
  const rows=[];for(let i=-30;i<=30;i++){const date=shift(q.date,i),t=wall(date,q.zone,12),v=U.observe(r,item,t,point(r,t),true);rows.push({date,t,flags:v.flags});}
  const t=wall(q.date,q.zone,12),actual=U.observe(r,item,t,point(r,t),true),clock=[];
  for(const minutes of offsets){let rr=r,ii=item;if(minutes){const key=p.name+'|'+minutes;if(!shiftedCharts.has(key)){const d=new Date(Date.parse(p.date+'T'+p.time+':00Z')+minutes*60000).toISOString(),pp={...p,name:p.name+' ('+minutes+' min)',date:d.slice(0,10),time:d.slice(11,16)};const z=chart(pp);z.reference=ref;shiftedCharts.set(key,{r:z,cat:J.catalog(z)});}const z=shiftedCharts.get(key);rr=z.r;ii=z.cat.items.find(x=>x.id===q.route);}
   const v=U.observe(rr,ii,t,point(rr,t),true);clock.push({minutes,flags:v.flags,csl:ii.n?.lords??S.natal(ii.lane.c,ii.p??S.policy(ii.lane.c)).lords,lords:v.stage?.active});}
  const category=q.group??(q.route==='new_vehicle'?'Vehicle':'Property');
  records.push({id:q.id,name:q.name,route:q.route,category,date:q.date,source:q.source,birthSource:p.birthSource,rating:p.rating,origin:f.n,rows,clock});console.log(q.id,actual.flags);
 }
 const summary=U.compare(records),byCategory=Object.fromEntries([...new Set(records.map(r=>r.category))].map(g=>[g,U.compare(records.filter(r=>r.category===g))])),narrowing={bnnToBav:U.pairedNarrowing(records,'bnn','bav'),bavToDouble:U.pairedNarrowing(records,'bav','bavGochar'),slToDouble:U.pairedNarrowing(records,'kpSL','slGochar')};
 const stability=Object.fromEntries(Object.keys(U.METHODS).map(k=>[k,Object.fromEntries([1,2,5,10,15].map(n=>{const rr=records.filter(r=>r.clock.filter(x=>Math.abs(x.minutes)<=n).every(x=>typeof x.flags[k]==='boolean'));return [n,{known:rr.length,stable:rr.filter(r=>r.clock.filter(x=>Math.abs(x.minutes)<=n).every(x=>x.flags[k]===r.clock[5].flags[k])).length}];}))]));
 const z={reused:true,productionChanged:false,calibrated:false,records,excluded,summary,byCategory,narrowing,stability};
 fs.writeFileSync(path.join(outDir,'study.json'),JSON.stringify(z));
 const compact={...z,records:records.map(({rows,clock,...r})=>({...r,actual:rows[30].flags,clock}))};
 fs.writeFileSync(path.join(dir,'src/predictions/analysis/a136_audit_data.js'),'/* Agent136 replay */\n(function(root){root.AGENT136_AUDIT_DATA='+JSON.stringify(compact)+';})(typeof window!=="undefined"?window:globalThis);\n');
 // Recreate the portable fixture consumed by Agents 103–111. Synthetic test report view of the two supplied natal charts.
 const fixtures=[];for(const p of [{name:'Native',date:'1977-10-07',time:'23:45',lat:19.076,lon:72.8777,utcOff:5.5,city:'Mumbai'},{name:'Partner',date:'1981-09-18',time:'01:20',lat:19.076,lon:72.8777,utcOff:5.5,city:'Mumbai'}]){
  const r=chart(p),c=ctx(p);r.reference=Date.parse('2026-12-27T12:00:00+04:00');r.end=r.reference+90*86400000;r.offset=4;r.birthLabel=p.date+' '+p.time;r.a99.prepared={};r.a99.reference=r.reference;r.a99.end=r.end;r.a100=global.AGENT100_AV.build(r.a99);
  for(let i=0;i<91;i++){const t=r.reference+i*86400000;r.a99.prepared[t]=point(r,t);}
  const annualCtx={birth:c.birth,natal:c.natal,birthJD:c.at/86400000+2440587.5,cache:new Map()},years=[];for(let y=+p.date.slice(0,4);y<=2026;y++){const q=R105.yearChart(annualCtx,y);assert.ok(q,'annual '+y);years.push(q);}r.a105Annual={at:r.at,ayan:r.a99.ayan,nodeMode:r.a99.nodeMode,ephemeris:r.a99.ephemeris,location:'Mumbai (fixed)',years};fixtures.push(r);
 }
 fs.writeFileSync(path.join(dir,'tests/fixtures/report.json'),JSON.stringify(fixtures));
 console.log('Records',records.length,'paired noons',records.length*61,'fixtures',fixtures.length,JSON.stringify(narrowing));
})().catch(e=>{console.error(e);process.exitCode=1;});
