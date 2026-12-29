'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),outDir=process.env.A115_OUTPUT||path.join(dir,'docs','agent115','recomputed');fs.mkdirSync(outDir,{recursive:true});const source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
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





 // Career-varga audit. Fixed prior event groups, no omitted or added event days.
 const p={name:'A',date:'1977-10-07',time:'23:45',utcOff:5.5,lat:19.076,lon:72.8777,city:'Mumbai'};
 const c=ctx(p),r=chart(p),birthChart=V.build(c.natal),profile=X.profile(c.natal),day=86400000,zone='Asia/Dubai';
 const mod=(x,n=12)=>(x%n+n)%n,absSign=x=>Math.floor(x/30),house=(s,a)=>mod(s-a)+1;
 const gs=names,slow=['Jupiter','Saturn','Rahu','Ketu'],rays=(g,s)=>[s,...({Jupiter:[4,6,8],Saturn:[2,6,9],Mars:[3,6,7],Venus:[6],Mercury:[6],Moon:[6],Sun:[6]}[g]||[]).map(x=>mod(s+x))];
 const exalt={Sun:0,Moon:1,Mars:9,Mercury:5,Jupiter:3,Venus:11,Saturn:6};
 const dignity=(g,s)=>g==='Rahu'||g==='Ketu'?'Node (not graded)':exalt[g]===s?'Exaltation sign':mod(exalt[g]+6)===s?'Debilitation sign':V.L[s]===g?'Own sign':'Other sign';
 const ds=[1,2,3,5,9,10,30];
 const base=JSON.parse(fs.readFileSync(path.join(dir,'docs/agent114/study.json'))),chosen={first_registration:'business_full',resignation:'service_break',trade_licence:'licence_business',second_registration:'business_full'};
 const events=base.events.map(e=>{const l=e.observations[0].lanes.find(l=>l.id===chosen[e.id]);return {id:e.id,label:e.label,start:e.start,end:e.end,core:l.core,prior:l.inside,nearbyPrior:l.nearby,priorRange:l.range,doc:e.note}});
 const calendar=(a,b)=>Array.from({length:(Date.parse(b)-Date.parse(a))/day+1},(_,i)=>shift(a,i));
 const wAt=(tree,t)=>{const w=C.active(tree,t);return [w.md,w.ad,w.pd,w.sd];};
 const rows=(chart,planets,core)=>planets.map((g,i)=>{const z=chart.planets[g],own=chart.houses.filter(x=>x.lord===g).map(x=>x.house),asp=rays(g,z.sign).slice(1).map(s=>house(s,chart.asc));return {level:['MD','AD','PD','SD'][i],g,sign:z.sign,house:z.house,lord:V.L[z.sign],dignity:dignity(g,z.sign),rules:own,aspect:asp,inCore:core.includes(z.house),lordCore:own.filter(h=>core.includes(h)),aspectCore:asp.filter(h=>core.includes(h))};});
 const make=(ch)=>({d:ch.d,asc:ch.asc,ascPart:ch.ascPart,planets:Object.fromEntries(gs.map(g=>[g,{sign:ch.planets[g].sign,house:ch.planets[g].house,dignity:dignity(g,ch.planets[g].sign),ruler:ch.planets[g].ruler,part:ch.planets[g].part}])),houses:ch.houses});
 const checks=(ch,raw,core)=>gs.map(g=>{const s=V.segment(raw[g].sid,ch.d).sign,h=house(s,ch.asc),d1=absSign(raw[g].sid),d1h=house(d1,ch.asc),asp=rays(g,s).slice(1).map(a=>house(a,ch.asc));return {g,sign:s,h,aspect:asp,target:core.includes(h),aspectCore:asp.filter(a=>core.includes(a)),sameNatal:gs.filter(n=>ch.planets[n].sign===s),d1Sign:d1,d1ProjectedHouse:d1h,d1ProjectedTarget:core.includes(d1h),d1ProjectedAspect:rays(g,d1).slice(1).map(a=>house(a,ch.asc)).filter(a=>core.includes(a))};});
 const sig=(chart,period,raw,core)=>{const tr=checks(chart,raw,core),j=tr.find(x=>x.g==='Jupiter'),sa=tr.find(x=>x.g==='Saturn'),nat=rows(chart,period,core),J=[j.h,...j.aspect],S=[sa.h,...sa.aspect];return {d:chart.d,natal:nat,transit:tr,occSlow:tr.filter(a=>slow.includes(a.g)&&a.target).map(a=>a.g),occJS:[j,sa].filter(a=>a.target).map(a=>a.g),aspectCommon:core.filter(h=>J.includes(h)&&S.includes(h)),natalOcc:core.filter(h=>nat.some(a=>a.house===h)),natalLordOcc:core.filter(h=>nat.some(a=>a.inCore&&a.house===h||a.lordCore.includes(h))),natalAll:core.filter(h=>nat.some(a=>a.house===h||a.lordCore.includes(h)||a.aspectCore.includes(h)))};};
 const rawAt=t=>f.computeAll(t/86400000+2440587.5,'lahiri',1,'swiss');
 const cache=new Map();function raw(t){if(!cache.has(t))cache.set(t,rawAt(t));return cache.get(t);}
 const checkAt=(e,t,charts=birthChart.charts,tree=r.a82.tree)=>{const pp=wAt(tree,t),q=raw(t);return {at:t,period:pp,charts:Object.fromEntries(ds.filter(d=>d!==2).map(d=>[d,sig(charts[d],pp,q,e.core)])),hora:gs.map(g=>({g,natal:charts[2].planets[g].sign,transit:V.segment(q[g].sid,2).sign})),d1Longitudes:Object.fromEntries(gs.map(g=>[g,q[g].sid]))};};
 const tests=(z,e)=>{const a=z.charts[10],n=z.charts[9],t=z.charts[3];return {d10OccSlow:a.occSlow.length>0,d10OccJS:a.occJS.length>0,d10BothJS:a.occJS.length===2,d10CommonAspect:a.aspectCommon.length>0,d9OccSlow:n.occSlow.length>0,d3OccSlow:t.occSlow.length>0,d10NatalFull:a.natalLordOcc.length===e.core.length,d10NatalWithAspect:a.natalAll.length===e.core.length,d10NatalAndTransit:a.natalLordOcc.length===e.core.length&&a.occSlow.length>0,d1Double:z.charts[1].aspectCommon.length>0};};
 const tally=a=>({n:a.length,counts:Object.fromEntries(Object.keys(a[0].flags).map(k=>[k,a.filter(x=>x.flags[k]).length]))});
 for(const e of events){e.exact=[];e.samples=[];for(const d of calendar(shift(e.start,-30),shift(e.end,30))){const t=wall(d,zone,12),z=checkAt(e,t),inside=d>=e.start&&d<=e.end,flags=tests(z,e);e.samples.push({date:d,inside,period:z.period,flags});if(inside)e.exact.push({date:d,...z,flags});}e.inside=tally(e.samples.filter(x=>x.inside));e.near=tally(e.samples.filter(x=>!x.inside));}
 // sensitivity to input clock; identical reported sample instants for all shifted births.
 const sensitivity=[];for(const delta of [-15,-10,-5,-2,-1,0,1,2,5,10,15]){
  const n=natal(p,delta),charts=V.build(n.natal).charts,tree=K.dateTree(n.at,n.natal.planets.Moon.sid);const q={delta,ascDegrees:n.natal.asc.sid,asc:Object.fromEntries(ds.map(d=>[d,charts[d].asc])),d10Planets:Object.fromEntries(gs.map(g=>[g,charts[10].planets[g].house])),cases:[]};
  for(const e of events){const samples=e.exact.map(z=>{const a=checkAt(e,z.at,charts,tree);return {date:z.date,period:a.period,flags:tests(a,e)};});q.cases.push({event:e.id,counts:tally(samples),periodAtFirst:samples[0].period});}sensitivity.push(q);
 }
 const tulya=Object.fromEntries([9,10].map(d=>[d,gs.map(g=>({g,sign:birthChart.charts[d].planets[g].sign,houseFromD1:house(birthChart.charts[d].planets[g].sign,birthChart.charts[1].asc)}))]));
 const result={version:'115',policy:'Native A, Swiss Lahiri, mean nodes, whole-sign fixed natal varga ascendant. Separate projected varga occupation, optional Parashari aspects, D1 projected onto varga Lagna, and reverse Rashi Tulya projection. Historical only; chart symbolism not outcome validation. GST noon, inclusive known licence envelope; nearby 30+30 dates unverified. D2 Hora Sun/Moon partitions shown sign-only. No event or birth-time claims from fitting.',native:p,natalLongitudes:Object.fromEntries(gs.map(g=>[g,c.natal.planets[g].sid])),asc:c.natal.asc.sid,charts:Object.fromEntries(ds.map(d=>[d,make(birthChart.charts[d])])),karakamsha:profile.k,tulya,events,sensitivity};
 fs.writeFileSync(path.join(outDir,'study.json'),JSON.stringify(result,null,2));console.log('Agent115 study',events.map(e=>[e.id,e.inside,e.near]),'natal D10',result.charts[10].asc,result.charts[10].planets);
})().catch(e=>{console.error(e);process.exitCode=1});
