'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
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
 const natal=(p,shift=0)=>{const parts=p.date.split('-').map(Number),hm=p.time.split(':').map(Number),birth={...p,date:new Date(parts[0],parts[1]-1,parts[2],hm[0],hm[1]),ayan:'lahiri',ephem:'swiss'},at=Date.UTC(parts[0],parts[1]-1,parts[2],hm[0],hm[1])-birth.utcOff*3600000+shift*60000,j=at/86400000+2440587.5;return {birth,at,natal:{asc:f.computeAsc(j,birth.lat,birth.lon,birth.utcOff,birth.ayan,1),planets:f.computeAll(j,birth.ayan,1,'swiss')}};};
 function ctx(p){const c=natal(p);c.kpData=K.kpData(c.natal,c.birth);c.profiles=Object.fromEntries(names.map(g=>[g,K.planetKpProfile(g,c.kpData)]));return c;}
 const trans=at=>{const z=f.computeAll(at/86400000+2440587.5,'lahiri',1,'swiss');return Object.fromEntries(names.map(g=>[g,{sid:z[g].sid,retro:z[g].retro}]));};




 const C=require('../src/predictions/analysis/a82_event_cascade.js');
 require('../src/predictions/analysis/a62_family_travel_property.js');require('../src/predictions/analysis/a63_event_stages.js');
 require('../src/predictions/analysis/a97_unified.js');const R=require('../src/predictions/analysis/a98_event_specific.js');

 require('../src/predictions/analysis/a98_case_data.js');
 for(const name of ['a103_catalog','a106_progressive','a107_request','a103_event_finder','a108_differentiation'])require('../src/predictions/analysis/'+name+'.js');

 const D=require('../src/predictions/analysis/a109_diagnostics.js'),M=global.AGENT103_FINDER,prior=global.AGENT98_CASES,registry=C.catalog(),AV=require('../src/predictions/analysis/a99_ashtakavarga.js');
 require('../src/predictions/analysis/a84_new_pilot.js');
 const cohort2=global.AGENT84_NEW_PILOT.results;
 function chart(p){const c=ctx(p);global.BIRTH=c.birth;const s=A58.sample(c,0);assert.ok(s.chart);for(const g of names){const q=s.chart.planets[g],v=c.profiles[g];for(const key of ['combined','starHouses','subHouses','sslHouses'])assert.deepEqual(q[key],v[key],p.name+' '+g+' '+key);}const tree=K.dateTree(c.at,c.natal.planets.Moon.sid),compiled=registry.map(e=>C.compile(s.chart,e));return {name:p.name,at:c.at,a89:s.chart,bnn:{positions:Object.fromEntries(names.map(g=>[g,{sign:Math.floor(c.natal.planets[g].sid/30)}]))},a99:AV.capture(c.natal),a82:{status:'calculated',min:tree[0].start,max:tree.at(-1).end,tree,compiled}};}
 const charts=new Map([...prior.people.map(p=>[p.id,chart(p)]),...cohort2.map(p=>['old-'+p.id,chart({...p.birth,name:p.name})])]);
 function wall(date,zone,h=0){const a=Date.parse(date+'T00:00:00Z')+h*3600000,f=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});let t=a;for(let i=0;i<4;i++){const parts=Object.fromEntries(f.formatToParts(new Date(t)).map(x=>[x.type,x.value])),local=Date.UTC(+parts.year,+parts.month-1,+parts.day,+parts.hour,+parts.minute,+parts.second);t+=a-local;}return t;}
 const shift=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
 const events=[...prior.events.map(e=>({...e,cohort:'Agent98'})),...cohort2.map(p=>({pid:'old-'+p.id,route:p.event.route,date:p.event.date,tz:p.event.zone,source:p.event.source,basis:p.event.description,cohort:'Agent84'}))],rows=[];
 for(const ev of events){const r=charts.get(ev.pid),e=M.intents(r).find(x=>x.id===ev.route),ls=M.compileLanes(r,e),l=ls[global.AGENT106_PROGRESSIVE.defaultLane(e,ls)];assert.ok(l);for(let n=-7;n<=7;n++){const date=shift(ev.date,n),kind=n===0?(ev.alternates?'date-conflicted':'event'):'nearby',a=wall(date,ev.tz),b=wall(shift(date,1),ev.tz),t=wall(date,ev.tz,12),z=D.range(r,l.c,a,b,'SD'),w=C.active(r.a82.tree,t),audit=D.audit(l.c,w),av=AV.point(r.a99,t,trans(t),'Swiss ephemeris at civil noon'),bnn=M.bnnObservation(r,e,av);const methods=Object.fromEntries(Object.entries(z.methods).map(([k,m])=>{assert.ok(Math.abs(m.matched+m.notMet+m.unknown-(b-a))<1);return [k,{match:m.dayMatch,matched:m.matched,unknown:m.unknown,blocks:m.blocks}]}));rows.push({person:r.name,cohort:ev.cohort,route:e.id,date,kind,source:ev.source,basis:ev.basis,geometry:l.label,duration:b-a,methods,audit:kind==='nearby'?null:audit,bnn:bnn?{contact:bnn.contact,support:bnn.support,low:bnn.low,complete:bnn.complete,grahas:bnn.grahas.map(g=>({g:g.g,points:g.points,contacts:g.contacts}))}:null});}}
 const stats=(a,k)=>({n:a.length,known:a.filter(x=>x.methods[k].match!==null).length,matched:a.filter(x=>x.methods[k].match===true).length,exposure:a.reduce((s,x)=>s+x.methods[k].matched,0),duration:a.reduce((s,x)=>s+x.duration,0),unknown:a.reduce((s,x)=>s+x.methods[k].unknown,0),blocks:a.reduce((s,x)=>{for(const [b,d] of Object.entries(x.methods[k].blocks))s[b]=(s[b]??0)+d;return s;},{})});
 const obs=a=>({n:a.length,known:a.filter(x=>x.bnn?.complete).length,contact:a.filter(x=>x.bnn?.complete&&x.bnn.contact>0).length,support:a.filter(x=>x.bnn?.complete&&x.bnn.support>0).length});
 const summary=Object.fromEntries(['Agent98','Agent84'].map(cohort=>{const a=rows.filter(x=>x.cohort===cohort),groups=Object.fromEntries(['event','date-conflicted','nearby'].map(g=>[g,a.filter(x=>x.kind===g)]));return [cohort,{methods:Object.fromEntries(Object.keys(D.METHODS).map(k=>[k,Object.fromEntries(Object.entries(groups).map(([g,a])=>[g,stats(a,k)]))])),bnn:Object.fromEntries(Object.entries(groups).map(([g,a])=>[g,obs(a)]))}]}));
 const out={version:'109.0',policy:'Previously inspected cohorts, not new independent test cases. Agent98: same six events including one conflicting date; Agent84: five prior wedding cases. ±7 unverified nearby days are comparison dates, not true negatives. Same default geometry and exact local day; match means any overlap, exposure is matched duration. Independent BNN/BAV observations at local noon, not actual event time. No source re-verification or rule tuning.',summary,rows:rows.filter(x=>x.kind!=='nearby')};
 fs.writeFileSync(path.join(dir,'src/predictions/analysis/a109_pilot.js'),'(function(root){root.AGENT109_PILOT=Object.freeze('+JSON.stringify(out).replace(/</g,'\\u003c')+');})(typeof window!=="undefined"?window:globalThis);\n');
 console.log(JSON.stringify(Object.fromEntries(Object.entries(summary).map(([c,x])=>[c,{methods:Object.fromEntries(Object.entries(x.methods).map(([k,m])=>[k,[m.event.matched,m.event.n,m.nearby.matched,m.nearby.n,+(m.nearby.exposure/m.nearby.duration*100).toFixed(1)]])),bnn:x.bnn}]))));console.log('PASS exact civil-day partition and compact/production planet-layer parity');
})().catch(e=>{console.error(e);process.exitCode=1});
