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


 const D=require('../src/predictions/analysis/a109_diagnostics.js'),S=require('../src/predictions/analysis/a110_score.js'),M=global.AGENT103_FINDER,registry=C.catalog(),data=JSON.parse(fs.readFileSync(path.join(dir,'src/predictions/analysis/a110_case_registry.json')));
 const crypto=require('crypto'),digest=crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex'),ruleDigest=crypto.createHash('sha256').update(fs.readFileSync(path.join(dir,'src/predictions/analysis/a110_score.js'))).digest('hex');
 function chart(p){const c=ctx(p);global.BIRTH=c.birth;const s=A58.sample(c,0);assert.ok(s.chart);for(const g of names){const q=s.chart.planets[g],v=c.profiles[g];for(const key of ['combined','starHouses','subHouses','sslHouses'])assert.deepEqual(q[key],v[key],p.name+' '+g+' '+key);}const tree=K.dateTree(c.at,c.natal.planets.Moon.sid),compiled=registry.map(e=>C.compile(s.chart,e));return {name:p.name,at:c.at,a89:s.chart,a82:{status:'calculated',min:tree[0].start,max:tree.at(-1).end,tree,compiled}};}
 function wall(date,zone,h=0){const a=Date.parse(date+'T00:00:00Z')+h*3600000,f=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});let t=a;for(let i=0;i<4;i++){const parts=Object.fromEntries(f.formatToParts(new Date(t)).map(x=>[x.type,x.value])),local=Date.UTC(+parts.year,+parts.month-1,+parts.day,+parts.hour,+parts.minute,+parts.second);t+=a-local;}return t;}
 const shift=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
 const rows=[];
 for(const p of data.cases){const r=chart(p),ev=p.event,e=M.intents(r).find(x=>x.id===ev.route),ls=M.compileLanes(r,e),l=ls[global.AGENT106_PROGRESSIVE.defaultLane(e,ls)];assert.ok(l);const samples=[];
  for(let i=-30;i<=30;i++){const d=shift(ev.date,i),a=wall(d,ev.zone),b=wall(shift(d,1),ev.zone),z=S.range(r,l.c,a,b,'SD'),old=D.range(r,l.c,a,b,'SD');assert.ok(Math.abs(z.rankable+z.blocked+z.unknown-(b-a))<1);const row={date:d,delta:i,days:(b-a)/86400000,prod:old.methods.progressive.dayMatch,anchor:old.methods.progressiveAnchor.dayMatch,any:old.methods.anySL.dayMatch,rankable:z.windows.length>0,score:z.windows.length?Math.max(...z.windows.map(x=>x.score)):null,unknown:z.unknown,exposure:z.rankable,threshold50:z.windows.filter(w=>w.score>=50).reduce((s,w)=>s+w.end-w.start,0),threshold70:z.windows.filter(w=>w.score>=70).reduce((s,w)=>s+w.end-w.start,0)};samples.push(row);}
 const event=samples.find(x=>x.delta===0),nearby=samples.filter(x=>x.delta!==0),w=C.active(r.a82.tree,wall(ev.date,ev.zone,12)),noon=S.snapshot(l.c,w,'SD');rows.push({person:p.name,id:p.id,route:ev.route,geometry:l.label,event,nearby,noon});
 }
 const days=(arr)=>({n:arr.length,production:arr.filter(x=>x.prod===true).length,anchor:arr.filter(x=>x.anchor===true).length,any:arr.filter(x=>x.any===true).length,rankable:arr.filter(x=>x.rankable).length,ge50:arr.filter(x=>x.threshold50>0).length,ge70:arr.filter(x=>x.threshold70>0).length,exposure:arr.reduce((s,x)=>s+x.exposure,0),total:arr.reduce((s,x)=>s+x.days*86400000,0),unknown:arr.reduce((s,x)=>s+x.unknown,0)});
 const summary={events:days(rows.map(x=>x.event)),nearby:days(rows.flatMap(x=>x.nearby))};
 const out={...data,digest,ruleDigest,summary,rows:rows.map(x=>({...x,nearby:days(x.nearby)}))};fs.writeFileSync(path.join(dir,'src/predictions/analysis/a110_pilot.js'),'(function(root){root.AGENT110_PILOT=Object.freeze('+JSON.stringify(out).replace(/</g,'\\u003c')+');})(typeof window!=="undefined"?window:globalThis);\n');
 console.log(JSON.stringify(summary));for(const x of out.rows)console.log(x.person,x.event,x.nearby);console.log('Frozen cohort and score hashes',digest,ruleDigest);
})().catch(e=>{console.error(e);process.exitCode=1});
