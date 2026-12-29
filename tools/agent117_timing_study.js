'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),outDir=process.env.A117_OUTPUT||path.join(dir,'docs','agent117');fs.mkdirSync(outDir,{recursive:true});const source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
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
 const p={name:'Native A',date:'1977-10-07',time:'23:45',utcOff:5.5,lat:19.076,lon:72.8777,city:'Mumbai'},c=ctx(p),r=chart(p);
 const ref=Date.parse('2026-12-29T00:00:00+04:00');r.reference=ref;r.offset=5.5;r.a89.status='calculated';
 r.a99=AV.build({natal:c.natal,birth:c.birth,reference:ref,end:Date.parse('2028-01-01T00:00:00+04:00'),provider:t=>({positions:trans(t),source:'Live Swiss Lahiri (mean nodes)'})});
 r.a82.evidence.status='calculated';r.a82.evidence.prepared={};r.a82.evidence.profile.chara=global.EVENT_VERIFICATION.charaContext(c.natal,{at:c.at,offset:5.5});
 assert.equal(r.a99.status,'calculated');assert.equal(T.compatible(r),true);
 const get=kind=>{const e=M.intents(r).find(x=>x.id===kind),ls=M.compileLanes(r,e);assert.ok(ls.length,kind);const j=global.AGENT106_PROGRESSIVE.defaultLane(e,ls);return {e,lane:ls[j]};};
 const exact=[];for(const p of [{route:'marriage',label:'Court marriage',day:'2010-06-01',hour:'12:00',zone:'+05:30'},{route:'marriage',label:'Wedding ceremony',day:'2010-11-18',hour:'15:00',zone:'+05:30'},{route:'new_vehicle',label:'First car purchase',day:'2013-05-13',hour:'12:00',zone:'+04:00'}]){const {e,lane}=get(p.route),t=Date.parse(p.day+'T'+p.hour+':00'+p.zone),x=T.scoreAt(r,e,lane,t,'SD',{live:true});assert.ok(x&&x.index.score!==null&&x.source,p.label);exact.push({...p,rule:lane.label,x});console.log(p.label,T.fmt(t),x.index.score,x.index.coverage,x.production,x.sbc);}
 const records=[];for(const rr of [{id:'company_registration',label:'First company registration',a:'2025-06-25',b:'2025-06-25'},{id:'job_resignation',label:'Job resignation',a:'2025-07-05',b:'2025-07-05'},{id:'trade_licence',label:'Trade licence (reported interval)',a:'2025-10-07',b:'2025-10-19'},{id:'company_registration',label:'Second company registration',a:'2026-01-26',b:'2026-01-26'}]){const e=M.intents(r).find(e=>e.id===rr.id&&e.kind==='record'),a=Date.parse(rr.a+'T00:00:00+04:00'),b=Date.parse(rr.b+'T00:00:00+04:00')+86400000,z=await T.scoreRecordRange(r,e,a,b,'SD',{live:true});records.push({...rr,z});console.log(rr.label,z.rows.map(x=>[T.date(x.t),Math.round(x.index.score*10)/10,x.index.coverage,x.production]));}
 const jobs=get('job_change'),job=await T.scan(r,jobs.e,jobs.lane,{a:Date.parse('2010-12-01T00:00:00+04:00'),b:Date.parse('2011-01-01T00:00:00+04:00'),ref,level:'SD'},{live:true,step:1});assert.equal(job.asked,31);
 const business=get('staff_recruitment'),future=await T.scan(r,business.e,business.lane,{a:ref,b:Date.parse('2028-01-01T00:00:00+04:00'),ref,level:'SD'},{live:true,step:7});assert.ok(future.groups.length);console.log('Staff scan',future.computed,future.groups.slice(0,3).map(g=>[T.fmt(g.start),T.fmt(g.end),T.fmt(g.best.t),g.best.index.score,g.best.index.coverage,g.best.production]));
 // Illustrative separate checklist, not a recommended date or financial decision. Scan 7 days from strongest sampled staff window.
 const selected=future.groups[0].best.t,day=T.date(selected),start=Date.parse(day+'T00:00:00+04:00'),election=await T.electionScan(r,{start,end:start+7*86400000,step:60,activity:'job',place:{lat:25.2048,lon:55.2708,offset:4}});assert.equal(election.rows.length,168);console.log('Election',election.rows.reduce((m,x)=>(m[x.status]=(m[x.status]??0)+1,m),{}));
 const result={profile:p,reference:ref,policy:T.POLICY,exact,records,job:{rule:jobs.lane.label,scan:job},future:{label:business.e.label,rule:business.lane.label,scan:future},election};fs.writeFileSync(path.join(outDir,'study.json'),JSON.stringify(result,null,2));
 const U=global.AGENT117_TIMING_UI;
 const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
 const report=U.style+'<section class="a117"><h2>Native A · recorded events and illustrative future timing</h2><p>7 Oct 1977, 23:45 IST, Mumbai • Lahiri, mean nodes. Past user-reported dates do not establish an actual event clock. All displays use GST; wedding sample is 15:00 IST (13:30 GST), civil marriage noon IST; car noon GST. Event locations unknown except wedding and Mumbai birth; not inferred.</p><p class="a117note">'+esc(T.POLICY)+'</p>'+exact.map(a=>'<details open><summary>'+esc(a.label+' · '+a.day+' · '+a.hour+' UTC'+a.zone)+'</summary><p>Fixed lane: '+esc(a.rule)+'</p>'+U.pointHTML(a.x)+'</details>').join('')+'<h2>Career history · documented intervals only</h2>'+records.map(a=>'<details><summary>'+esc(a.label+' · '+a.a+' – '+a.b)+'</summary>'+U.recordResults(a.z)+'</details>').join('')+'<h2>Job change · reported December 2010 (exact day unknown)</h2><p>Fixed lane: '+esc(jobs.lane.label)+'</p>'+U.results(job,8)+'<h2>Illustrative future scan · staff recruitment, 29 Dec 2026 – 31 Dec 2027</h2><p>Weekly sampled instants only, no actual occurrence or result prediction. Fixed lane: '+esc(business.lane.label)+'</p>'+U.results(future,12)+'<h2>SBC Muhurta checklist · sample 7 days for joining work</h2><p>Illustrative Dubai location, initial selected day from strongest lower-bound sample. Shared SBC checks only for joining work. Not an instruction to schedule or a forecast.</p>'+U.electionResults(election)+'<h2>Top sorted Muhurta checklist evidence</h2>'+((election.rows[0]?.q?.rules??[]).map(x=>'<p><b>'+esc(x.label)+'</b>: '+esc(x.status)+' · '+esc(x.evidence)+'</p>').join(''))+'<p>Use the full application for interactive date selection, inspection and election scanning. This standalone preview supports static detail inspection below.</p><h2>Highest-ranked future sample detail</h2>'+U.pointHTML(future.groups[0].best)+'</section>';
 // Static report: remove inactive UI controls from the static preview; add actual detailed rows below.
 const bodies=report.replace(/<button[^>]*data-a117-[^>]*>[^<]*<\/button>/g,'—');
 fs.writeFileSync(path.join(outDir,'preview.html'),'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Agent117 · Unified event timing</title><style>body{background:#f2f4f2;color:#183344;font:15px system-ui;margin:0}main{max-width:1200px;margin:24px auto;padding:20px;background:#fff;border-radius:12px}h2{margin-top:28px}summary{padding:8px 0;cursor:pointer}small{color:#526366}button{padding:8px 12px} @media print{button{display:none}main{margin:0}}</style></head><body><main><header><strong>Jyotish Engine v117.0.0</strong> <button onclick="window.print()">Print / Save PDF</button></header>'+bodies+'</main></body></html>');
})().catch(e=>{console.error(e);process.exitCode=1});
