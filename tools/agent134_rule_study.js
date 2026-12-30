'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),outDir=process.env.A134_OUTPUT||path.join(dir,'docs','agent134');fs.mkdirSync(outDir,{recursive:true});const source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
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
 const M134=require('../src/predictions/analysis/a134_event_rules.js'),fresh=require('../docs/agent134/frozen_cases.json'),prev=require('../docs/agent133/study.json'),p131=require('../docs/agent131/frozen_cases.json'),p132=require('../docs/agent132/frozen_cases.json');
 const frozenHash=hash(fs.readFileSync(path.join(dir,'docs/agent134/frozen_cases.json'))),methodHash=hash(fs.readFileSync(path.join(dir,'src/predictions/analysis/a134_event_rules.js')));
 const spec=fs.readFileSync(path.join(dir,'docs/agent134/freeze.sha256'),'utf8');assert.ok(spec.includes(frozenHash)&&spec.includes(methodHash),'Frozen inputs changed');
 const profiles=[...fresh.profiles,...p131.profiles,...p132.profiles],records=[];let parity=0;
 function obs(q,cohort,dates){
  const p=profiles.find(p=>p.name===q.name),{r,cat}=chartFor(p),item=cat.items.find(x=>x.id===q.route),ctx=M134.context(r,item);assert.ok(ctx,q.id);
  const variants=ctx.variants.map(({id,label,core,source,natal})=>({id,label,core,source,natal}));
  const rows=dates.map(({date,state,old})=>{
   const a=wall(date,q.zone),b=wall(shift(date,1),q.zone),t=wall(date,q.zone,12),d=M134.day(ctx,a,b,t,point(r,t),true);
   const measures=Object.fromEntries(variants.map(v=>[v.id,Object.fromEntries(M134.RULES.map(k=>{const [layer,depth,g]=k.includes('_')?['SL','SD',k.split('_')[0]]:[k.slice(0,-2),k.slice(-2),'none'];const x=M134.stats(d,v,layer,depth,g);assert.ok(Math.abs(x.met+x.unknown+x.notMet-(b-a))<.1);return [k,x];}))]));
   if(old){for(const l of M134.LAYERS)for(const depth of M134.DEPTHS)assert.deepEqual(measures.baseline[l+depth],old.stats[l+depth],q.id+' '+date+' '+l+depth);const noon=d.parts.find(x=>t>=x.start&&t<x.end)?.production??null;assert.equal(noon,old.stats.production.noon);parity++;}
   const production=d.parts.some(x=>x.production===true)?true:d.parts.some(x=>x.production===null)?null:false;
   return {date,state,a,b,t,production,measures,transits:Object.fromEntries(variants.map(v=>[v.id,M134.transitFlags(d,v)])),...state==='record'?{parts:d.parts,transit:d.transit}:{}};
  });
  console.log(cohort,q.id,rows.length,variants.map(v=>v.id+':'+v.core.join('/')).join(' '));
  return {...q,cohort,rating:p.rating,birthSource:p.birthSource,variants,rows};
 }
 for(const q of fresh.events){const dates=Array.from({length:61},(_,i)=>({date:shift(q.date,i-30),state:i===30?'record':i<30?'instance-control':'unverified'}));records.push(obs(q,'new Agent134',dates));}
 for(const q of prev.records){if(q.recordOnly){records.push({...q,rows:[]});continue;}const {rows,...meta}=q;records.push(obs(meta,'replay Agent133 / '+q.cohort,rows.map(old=>({date:old.date,state:old.state,old}))));}
 const summary=[];for(const cohort of [...new Set(records.map(q=>q.cohort))])for(const route of [...new Set(records.filter(q=>q.cohort===cohort&&!q.recordOnly).map(q=>q.route))]){
  const rr=records.filter(x=>x.cohort===cohort&&x.route===route&&!x.recordOnly);
  for(const v of rr[0].variants){
   const selected=rr.filter(q=>q.variants.some(x=>x.id===v.id&&x.core.join()===v.core.join())),rows=selected.flatMap(q=>q.rows);
   const metrics={};for(const k of M134.RULES){const sets={};for(const st of ['record','instance-control','unverified','range']){const ss=rows.filter(x=>x.state===st).map(x=>x.measures[v.id][k]);const met=ss.reduce((n,x)=>n+x.met,0),known=ss.reduce((n,x)=>n+x.met+x.notMet,0);sets[st]={n:ss.length,hits:ss.filter(x=>x.any===true).length,unknown:ss.filter(x=>x.any===null).length,noon:ss.filter(x=>x.noon===true).length,metHours:met/3600000,exposure:known?met/known:null};}
    let paired=0,hits=0,expected=0;for(const q of selected){const actual=q.rows.find(x=>x.state==='record'),cmp=q.rows.filter(x=>['instance-control','unverified'].includes(x.state));if(!actual||!cmp.length||actual.measures[v.id][k].any===null||cmp.some(x=>x.measures[v.id][k].any===null))continue;paired++;hits+=Number(actual.measures[v.id][k].any);expected+=cmp.filter(x=>x.measures[v.id][k].any===true).length/cmp.length;}
    metrics[k]={...sets,uniform:{paired,hits,expected}};
   }
   const transit={};for(const key of Object.keys(rows[0]?.transits[v.id]??{})){transit[key]={};for(const st of ['record','instance-control','unverified','range']){const a=rows.filter(x=>x.state===st).map(x=>x.transits[v.id][key]);transit[key][st]={n:a.length,hits:a.filter(x=>x===true).length,unknown:a.filter(x=>x===null).length};}}
   summary.push({cohort,route,variant:v.id,core:v.core,label:v.label,source:v.source,people:[...new Set(selected.map(x=>x.name))].length,metrics,transit});
  }
 }
 const smoke=[];for(const p of [{name:'Native A',date:'1977-10-07',time:'23:45',lat:19.076,lon:72.8777,utcOff:5.5},{name:'Native B',date:'1981-09-18',time:'01:20',lat:19.076,lon:72.8777,utcOff:5.5}]){
  const {r,cat}=chartFor(p);for(const [route,date] of [['marriage','2010-11-18'],['property_purchase','2027-01-03'],['new_vehicle','2013-05-13'],['job_change','2025-07-05'],['business_launch','2025-06-25'],['promotion','2027-01-03'],['employment','2027-01-03'],['appointment','2027-01-03']]){
   const item=cat.items.find(x=>x.id===route),ctx=M134.context(r,item);assert.ok(ctx,route);const a=wall(date,'Asia/Kolkata'),b=wall(shift(date,1),'Asia/Kolkata'),t=wall(date,'Asia/Kolkata',12),d=M134.day(ctx,a,b,t,point(r,t),true);assert.ok(d.parts.length);smoke.push({name:p.name,route,date,variants:ctx.variants.map(v=>({id:v.id,core:v.core,sl:M134.stats(d,v,'SL','SD'),ssl:M134.stats(d,v,'SSL','SD')}))});
  }
 }
 const out={policy:M134.POLICY,methodHash,frozenHash,parity,productionChanged:false,calibrated:false,freshProfiles:fresh.profiles.length,freshEvents:fresh.events.length,summary,records,smoke};
 fs.writeFileSync(path.join(outDir,'study.json'),JSON.stringify(out));
 const compact={...out,records:records.map(({rows,...q})=>({...q,actual:rows.find(x=>x.state==='record')?{date:rows.find(x=>x.state==='record').date,production:rows.find(x=>x.state==='record').production,measures:rows.find(x=>x.state==='record').measures,transits:rows.find(x=>x.state==='record').transits}:null})),smoke};
 fs.writeFileSync(path.join(dir,'src/predictions/analysis/a134_audit_data.js'),'/* Agent134 fixed alternative-rule comparison */\n(function(root){root.AGENT134_AUDIT_DATA='+JSON.stringify(compact)+';})(typeof window!=="undefined"?window:globalThis);\n');
 console.log('Baseline parity days',parity,'native checks',smoke.length);
})().catch(e=>{console.error(e);process.exitCode=1;});
