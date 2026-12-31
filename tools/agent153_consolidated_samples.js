'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),outDir=process.env.A153_OUTPUT||path.join(dir,'docs','agent153');fs.mkdirSync(outDir,{recursive:true});const source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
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

 const ref=Date.parse('2026-12-31T12:00:00+04:00');
 require('../src/predictions/analysis/a121_event_discrimination.js');
 const J=require('../src/predictions/analysis/a122_simultaneous_calendar.js');
 require('../src/predictions/analysis/a124_gochar_refinement.js');
 require('../src/predictions/analysis/a125_precise_transits.js');
 const charts=new Map(),cache=new Map();
 function chartFor(p){if(!charts.has(p.name)){const r=chart(p);r.reference=ref;charts.set(p.name,{r,cat:J.catalog(r)});}return charts.get(p.name);}
 function point(r,t){if(!cache.has(t))cache.set(t,trans(t));return AV.point(r.a99,t,cache.get(t),'Swiss Lahiri / mean nodes, exact sampled instant');}
 require('../src/predictions/analysis/a100_av_phaladesh.js');
 require('../src/predictions/analysis/natal_phaladesh.js');
 const V2=require('../src/predictions/analysis/a126_gochar_v2.js');

 const O=require('../src/predictions/analysis/a127_event_optimizer.js');


 require('../src/predictions/analysis/a128_event_transits.js');

 require('../src/predictions/analysis/a129_adaptive_timing.js');
 require('../src/predictions/analysis/a132_kaksha_timing.js');

 require('../src/predictions/analysis/a133_miss_diagnosis.js');
 require('../src/predictions/analysis/a134_event_rules');

  require('../src/predictions/analysis/a136_reliability');
  require('../src/predictions/analysis/a137_event_refinement');

 require('../src/predictions/analysis/a138_timing_precision');

 const A139=require('../src/predictions/analysis/a139_event_resultant'),U=require('../src/predictions/analysis/a140_milestone_calibration');




 const Life=require('../src/predictions/analysis/a145_life_phaladesh'),Types=require('../src/predictions/analysis/a76_type_profiles'),N=require('../src/predictions/analysis/a146_narrative');
 require('../src/core/shastra_chart_facts');require('../src/predictions/analysis/phaladesh_extended');const Y=require('../src/predictions/analysis/expanded_classical_yogas');
 require('../src/predictions/bnn/a69_bnn_catalog');const B=require('../src/predictions/bnn/a69_bnn_report');const E=require('../src/predictions/analysis/a83_synced_evidence'),I=require('../src/predictions/analysis/integrated_event_timing');
 const beatrice={name:'Princess Beatrice',date:'1988-08-08',time:'20:18',utcOff:1,lat:51.5,lon:-1/6,city:'London, England',rating:'A (news report)',birthSource:'https://www.astro.com/astro-databank/Beatrice%2C_Princess_of_York',eventSource:'https://uk.investing.com/news/world-news/buckingham-palace-release-details-of-princess-beatrices-secret-wedding-2165223'};
 const profiles=[...require('../docs/agent143/new_cases.json').userProfiles,beatrice],prepared=[];
 for(const p of profiles){const {r}=chartFor(p),cx=ctx(p);global.BIRTH=cx.birth;const ph=global.NATAL_PHALADESH.evaluate(cx.natal,{birth:cx.birth,birthJD:cx.at/86400000+2440587.5}),houseSynthesis=global.NATAL_HOUSE_SYNTHESIS.evaluate(cx.natal),charts=V.build(cx.natal).charts;
 const typeProfile=Types.build(cx.natal,{charts,data:cx.kpData,kp:{profiles:cx.profiles}});
 const A78=require('../src/predictions/analysis/a78_dashboard');const businessProfile=A78.business(charts,cx.kpData,{profiles:cx.profiles},typeProfile,null,null);
 const z=Life.build({ph,houseSynthesis,businessProfile,charts,typeProfile,tree:r.a82.tree,kp:{profiles:cx.profiles},cusps:r.a89.cusps,compiled:r.a82.compiled,av:r.a99,at:cx.at,reference:ref,offset:cx.birth.utcOff});

 const A149=require('../src/predictions/analysis/a149_age_phaladesh');
 const R148=require('../src/predictions/analysis/a148_lifetime');
 const ph2=global.NATAL_PHALADESH.evaluate(cx.natal,{birth:cx.birth,birthJD:cx.at/86400000+2440587.5});
 require('../src/predictions/analysis/strength_profile');
 const expanded=Y.evaluate(cx.natal,{birth:cx.birth,phaladesh:ph2});
 const strength=global.STRENGTH_PROFILE.evaluate(cx.natal,{birth:cx.birth,at:cx.at,reference:ref,phaladesh:ph2,extended:global.PHALADESH_EXTENDED.evaluate(cx.natal,{birth:cx.birth,phaladesh:ph2})});
 const chara=global.EVENT_VERIFICATION.charaContext(cx.natal,{at:cx.at,offset:cx.birth.utcOff});
 const cx148={life:z,ph:ph2,charts,tree:r.a82.tree,compiled:r.a82.compiled,kp:{profiles:cx.profiles},natal:cx.natal,birth:cx.birth,at:cx.at,av:r.a99,reference:ref,expanded,strength,chara,provider:t=>trans(t,cx.birth.ayan)};
 const base=R148.build(cx148);assert.equal(base.status,'calculated');assert.equal(base.houses.length,12);
 const narrative=N.build({life:z,ph:ph2,tree:cx148.tree,compiled:cx148.compiled,expanded,reference:ref,offset:cx.birth.utcOff});R148.attachNarrative(narrative,base);
 const html=R148.render(base);assert.match(html,/Shadbala/);assert.match(N.render(narrative),/Shadbala component audit/);

 const A150=require('../src/predictions/analysis/a150_tajika'),R147=require('../src/predictions/analysis/a147_resultant'),b147=R147.build(cx148);
 cx148.report=r;const A151=require('../src/predictions/analysis/a151_annual_events');
 r.a147=b147;prepared.push({report:r,ctx:cx148,profile:p});
 }
 const A153=require('../src/predictions/analysis/a153_consolidated_events'),results=[];
 const style='<!doctype html><meta charset="utf-8"><style>body{font:15px system-ui;color:#24364a;max-width:1150px;margin:30px auto;padding:16px}table{border-collapse:collapse;width:100%;font-size:13px}td,th{border:1px solid #cbd5e1;padding:8px;text-align:left}th{background:#edf3fa}details{border:1px solid #d2dce6;padding:13px;margin:10px 0;border-radius:6px}summary{cursor:pointer;font-weight:650}p{line-height:1.55}@media print{details{break-inside:auto}h4{break-after:avoid}}</style>';
 for(let i=0;i<2;i++){const {report:r,ctx}=prepared[i],partner=prepared[1-i];global.BIRTH=ctx.birth;const m=await A153.build(r,ctx,'2027-01-01','2027-03-31',{partner,detailLimit:12});assert.ok(m.routes.length>=30);assert.ok(m.detailCount>0);assert.ok(m.routes.some(q=>q.partner));assert.ok(m.routes.some(q=>q.candidates.some(w=>w.context?.source)));assert.ok(m.routes.some(q=>q.candidates.some(w=>w.context?.annual)));fs.writeFileSync(path.join(outDir,r.name.replace(/ /g,'_')+'_consolidated.html'),style+A153.render(m));results.push(m);console.log(r.name,m.routes.length,'routes',m.detailCount,'contexts',m.routes.filter(q=>q.candidates.length).length,'candidate routes');}
 const propertyCompare=await A153.exact(prepared[1].report,A153.range('2027-01-01','2027-03-31',5.5),['property_purchase'],{geometry:'original'}),originalProperty=propertyCompare.routes[0];console.log('Native B original property',originalProperty.core,originalProperty.strict.met/86400000);
 const replayRange=A153.range('2010-10-01','2010-12-31',5.5),weddingAt=wall('2010-11-18','Asia/Kolkata',12),aReplay=await A153.exact(prepared[0].report,replayRange,['marriage']),bReplay=await A153.exact(prepared[1].report,replayRange,['marriage']),ar=aReplay.routes[0],br=bReplay.routes[0],userMarriage={date:'2010-11-18',reportedTime:'afternoon (exact time unknown)',sample:weddingAt,a:ar.rows.find(w=>w.start<=weddingAt&&weddingAt<w.end),b:br.rows.find(w=>w.start<=weddingAt&&weddingAt<w.end),overlap:A153.overlap(ar.rows,br.rows,replayRange.start,replayRange.end),strictA:ar.strict,strictB:br.strict,progressiveA:ar.progressive,progressiveB:br.progressive};console.log('User wedding',JSON.stringify({a:userMarriage.a?.progressive,b:userMarriage.b?.progressive,sharedDays:userMarriage.overlap.progressive/86400000}));
 const {report:r,ctx:bc}=prepared[2];global.BIRTH=bc.birth;
 const rg=A153.range('2020-01-01','2020-12-31',1),ex=await A153.exact(r,rg,['marriage']),row=ex.routes[0],t=wall('2020-07-17','Europe/London',12),actual=row.rows.find(w=>w.start<=t&&t<w.end);assert.ok(actual);const midpoints=[];for(let d=Date.parse('2020-01-01');d<=Date.parse('2020-12-31');d+=86400000){const date=new Date(d).toISOString().slice(0,10),tt=wall(date,'Europe/London',12),w=row.rows.find(x=>x.start<=tt&&tt<x.end);midpoints.push({date,strict:w?.strict??null,progressive:w?.progressive??null});}
 const historical={profile:beatrice,date:'2020-07-17',event:'marriage',sample:t,actual,strict:row.strict,progressive:row.progressive,ranked:row.candidates,midpoints};const model=await A153.build(r,bc,'2020-01-01','2020-12-31',{ids:['marriage'],detailLimit:3});results.push(model);console.log('New public record',JSON.stringify({actual:{strict:actual.strict,progressive:actual.progressive,score:actual.score},strict:row.strict,progressive:row.progressive,top3:row.candidates.some(x=>x.start<=t&&t<x.end),noons:midpoints.filter(x=>x.progressive===true).length}));
 fs.writeFileSync(path.join(outDir,'consolidated_samples.json'),JSON.stringify({results,historical,userMarriage,originalProperty}));
})().catch(e=>{console.error(e);process.exitCode=1;});
