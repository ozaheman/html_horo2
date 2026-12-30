'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),outDir=process.env.A118_OUTPUT||path.join(dir,'docs','agent118');fs.mkdirSync(outDir,{recursive:true});const source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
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

 const C118=require('../src/predictions/analysis/a118_calendar_timing.js');require('../src/predictions/ui/a118_calendar_timing_ui.js');
 const reference='2026-12-30';
 const profiles=[];
 for(const birth of [{name:'Native A',date:'1977-10-07',time:'23:45'},{name:'Native B',date:'1981-09-18',time:'01:20'}]){
 const p={...birth,utcOff:5.5,lat:19.076,lon:72.8777,city:'Mumbai'},c=ctx(p),r=chart(p),ref=C118.wall(reference,4);
 r.reference=ref;r.offset=5.5;r.a89.status='calculated';
 r.a99=AV.build({natal:c.natal,birth:c.birth,reference:ref,end:Date.parse('2028-01-01T00:00:00+04:00'),provider:t=>({positions:trans(t),source:'Live Swiss Lahiri (mean nodes)'})});
 r.a82.evidence.status='calculated';r.a82.evidence.prepared={};r.a82.evidence.profile.chara=global.EVENT_VERIFICATION.charaContext(c.natal,{at:c.at,offset:5.5});
 assert.equal(T.compatible(r),true);const e=M.intents(r).find(x=>x.id==='marriage'),ls=M.compileLanes(r,e),lane=ls[global.AGENT106_PROGRESSIVE.defaultLane(e,ls)];
 profiles.push({r,e,lane,name:p.name,birth:p});
 }
 function opts(a,b,offset,beam=2){return {a:C118.wall(a,offset),b:C118.wall(b,offset),ref:C118.wall(reference,offset),offset,beam,depth:'SD'};}
 const quarter=await C118.scan(profiles,opts('2010-10-01','2011-01-01',5.5),{live:true});
 const actual=C118.point(Date.parse('2010-11-18T15:00:00+05:30'),profiles.map(p=>T.scoreAt(p.r,p.e,p.lane,Date.parse('2010-11-18T15:00:00+05:30'),'SD',{live:true})));
 assert.equal(quarter.counts.asked,92);assert.equal(quarter.counts.known,92);assert.ok(Math.abs(actual.profiles[0].index.score-40.453968253968256)<1e-8);assert.ok(Math.abs(actual.profiles[1].index.score-30.68888888888889)<1e-8);
 console.log('Quarter',quarter.peaks.Past,actual.score);
 const broad=await C118.scan(profiles,opts('2009-01-01','2013-01-01',5.5),{live:true});console.log('Broad',broad.peaks.Past,broad.counts,broad.stages.map(x=>[x.unit,x.rows.length,x.selected.length]));
 const p=profiles[0],e=M.intents(p.r).find(x=>x.id==='staff_recruitment'),ls=M.compileLanes(p.r,e),lane=ls[global.AGENT106_PROGRESSIVE.defaultLane(e,ls)];
 const future=await C118.scan([{...p,e,lane}],opts('2027-01-01','2028-01-01',4),{live:true});console.log('Future',future.peaks.Future,future.counts);
 const U=global.AGENT118_CALENDAR_UI;
 const slim=z=>({...z,points:z.points.map(p=>({t:p.t,score:p.score,low:p.low,high:p.high,coverage:p.coverage,gate:p.gate,profiles:p.profiles.map(x=>x&&({score:x.index.score,coverage:x.index.coverage,production:x.production,lords:x.lords}))})),daily:z.daily.map(p=>({t:p.t,score:p.score,low:p.low,high:p.high,coverage:p.coverage,gate:p.gate}))});
 const result={profiles:profiles.map(p=>p.birth),actual,quarter:slim(quarter),broad:slim(broad),future:slim(future),note:'Retrospective examples and exploratory future rule-strength screening. No probabilities or calibrated performance.'};
 fs.writeFileSync(path.join(outDir,'study.json'),JSON.stringify(result));
 const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
 const report='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Agent118 · Calendar event timing</title><style>body{margin:0;background:#eff4f1;color:#243c42;font:15px system-ui}main{max-width:1240px;margin:20px auto;padding:16px}h1{font-size:28px}button{padding:8px}header{display:flex;justify-content:space-between;align-items:center}@media print{button{display:none}main{margin:0}}</style>'+U.style+global.AGENT117_TIMING_UI.style+'</head><body><main><header><strong>Jyotish Engine 118.0.0</strong><button onclick="window.print()">Print / Save PDF</button></header><h1>Progressive event timing</h1><p>Native A (7 Oct 1977, 23:45 Mumbai) and Native B (18 Sep 1981, 01:20 Mumbai). Fixed Lahiri / mean nodes; Swiss ephemeris. These are descriptions of the implemented astrological rules, not statistical event forecasts.</p><section class="a118"><h3>Marriage · 1 October – 31 December 2010 (IST)</h3><p>Reported wedding: 18 November 2010 afternoon. Noon samples for searching; assumed 15:00 IST for event inspection.</p>'+U.results(quarter,{buttons:false})+'</section><section class="a118"><h3>Actual reported wedding day · evidence at assumed time</h3><p>Joint known-rule strength '+actual.score.toFixed(2)+'%; average of two separate profiles, no calibrated probability. Original gates: '+actual.profiles.map(x=>x.production?'met':'not met').join(' / ')+'.</p>'+actual.profiles.map((p,i)=>'<details><summary>'+esc(profiles[i].name)+' · '+p.index.score.toFixed(2)+'%</summary><div class="a117">'+global.AGENT117_TIMING_UI.pointHTML(p)+'</div></details>').join('')+'</section><section class="a118"><h3>Wider marriage research screen · 2009–2012 (IST)</h3><p>Same weights, two branches per phase. The year 2010 ranks first, but the top two quarters omit October–December. November 18 was not sampled during daily refinement. The broad run is a timing miss, not an accuracy success.</p>'+U.results(broad,{buttons:false})+'</section><section class="a118"><h3>Illustrative future screen · staff recruitment themes, 2027 (GST)</h3><p>Native A, not a hiring assessment or advice. No actual event outcome is predicted.</p>'+U.results(future,{buttons:false})+'</section></main></body></html>';
 fs.writeFileSync(path.join(outDir,'preview.html'),report);
})().catch(e=>{console.error(e);process.exitCode=1});
