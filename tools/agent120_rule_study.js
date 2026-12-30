'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),outDir=process.env.A120_OUTPUT||path.join(dir,'docs','agent120');fs.mkdirSync(outDir,{recursive:true});const source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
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

 const U=require('../src/predictions/analysis/a119_method_audit.js'), E=require('../src/predictions/analysis/a120_rule_discrimination.js');
 const past=JSON.parse(fs.readFileSync(path.join(dir,'docs/agent119/study.json'))),oldRows=JSON.parse(fs.readFileSync(path.join(dir,'docs/agent119/daily.json')));
 const frozen=JSON.parse(fs.readFileSync(path.join(dir,'src/predictions/analysis/a120_case_registry.json'))),ref=Date.parse('2026-12-30T00:00:00+04:00');
 const oldPeople=[...JSON.parse(fs.readFileSync(path.join(dir,'src/predictions/analysis/a110_case_registry.json'))).cases,...data.cases];
 const native={name:'Native A',date:'1977-10-07',time:'23:45',utcOff:5.5,lat:19.076,lon:72.8777,city:'Mumbai'};
 const cases=[...past.cases.map(c=>({id:c.id,profile:c.cohort==='Personal'?native:oldPeople.find(p=>p.name===c.name),cohort:'Reused',prior:c,event:{route:c.route,geometry:c.geometry,date:c.start,endExclusive:c.exact?undefined:c.end,zone:c.zone,description:c.description,source:c.source}})),...frozen.cases.map(p=>({id:p.id,profile:p,cohort:'New',event:p.event}))];
 const chartCache=new Map(),birthCache=new Map(),results=[],raw=[],errors=[],transitKeys=['kpNatal','kpActivation','kpResultant','NL','SL','SSL','bnn','bav','kaksha','double','nodes','varga','karakamsha','chara','mudda','yearLord','muntha','sbc','production','composite'];
 const cat=route=>route==='marriage'?'Marriage':route==='new_vehicle'?'Vehicle':route==='property_purchase'?'Property':'Career';
 function getChart(p,newCase){if(chartCache.has(p.name))return chartCache.get(p.name);const c=ctx(p),r=chart(p);global.BIRTH=c.birth;r.reference=ref;r.offset=p.utcOff;r.a89.status='calculated';
 if(newCase){r.a99=AV.build({natal:c.natal,birth:c.birth,reference:ref,end:Date.parse('2028-01-01T00:00:00+04:00'),provider:t=>({positions:trans(t),source:'Swiss Lahiri mean nodes'})});r.a82.evidence.status='calculated';r.a82.evidence.prepared={};r.a82.evidence.profile.chara=global.EVENT_VERIFICATION.charaContext(c.natal,{at:c.at,offset:p.utcOff});}
 chartCache.set(p.name,{c,r});return {c,r};}
 function getPerturbed(p,mins){const k=p.name+'|'+mins;if(birthCache.has(k))return birthCache.get(k);const c=ctx(p),s=A58.sample(c,mins);if(!s.chart)throw Error(s.error);const z=natal(p,mins),tree=K.dateTree(z.at,z.natal.planets.Moon.sid),v={chart:s.chart,tree};birthCache.set(k,v);return v;}
 function scan(tree,c,days){return days.map(d=>{const w=C.active(tree,d.t),x=E.evaluate(c,w);return {date:d.date,inside:d.inside,values:x?.values??{},lords:x?.lords??null};});}
 for(const q of cases){try{const ev=q.event,exact=!ev.endExclusive,start=ev.date,end=exact?shift(start,1):ev.endExclusive,first=shift(start,-30),last=shift(end,30),days=[];
 const {r,c}=getChart(q.profile,q.cohort==='New');global.BIRTH=c.birth;let e=M.intents(r).find(x=>x.id===ev.route),lane;if(e?.kind==='record'){const h=T.historicalLane(r,e);if(!h)throw Error('Not a retained career history route');e=h.e;lane=h.lane;}else [e,lane]=geometry(r,ev);
 // Confirm previously frozen core; route ids alone may have more than one variant.
 if(q.prior&&JSON.stringify(lane.c.route.core)!==JSON.stringify(q.prior.core))throw Error('Prior geometry changed');
 for(let date=first;date<last;date=shift(date,1))days.push({date,t:wall(date,ev.zone,12),inside:date>=start&&date<end});
 const variants=[];for(const g of E.geometries(e,lane.c)){const comp=g.id==='base'?lane.c:C.compile(r.a89,g.route),rr=scan(r.a82.tree,comp,days),metrics=Object.fromEntries(E.metricKeys.map(k=>[k,E.score(rr,k,start,exact)]));const event=exact?E.evaluate(comp,C.active(r.a82.tree,days[30].t)):null;variants.push({id:g.id,label:g.label,core:g.route.core,cusp:g.route.cusp,signature:g.route.signature,metrics,event});raw.push(...rr.map(z=>({id:q.id,variant:g.id,...z}))); }
 const sensitivity=[];if(exact)for(const offset of E.OFFSETS){const s=getPerturbed(q.profile,offset),comp=C.compile(s.chart,lane.c.route),rr=scan(s.tree,comp,days),evt=E.evaluate(comp,C.active(s.tree,days[30].t));sensitivity.push({offset,csl:evt.natal.csl,full:evt.natal.full,anchor:evt.natal.anchor,anyCore:evt.natal.anyCore,lords:evt.lords,SL:E.score(rr,'SL_SD',start),NL:E.score(rr,'NL_SD',start),SSL:E.score(rr,'SSL_SD',start),strict:E.score(rr,'strictSD',start)});}
 let baseTransit;if(q.prior){const rr=oldRows.filter(x=>x.id===q.id);assert.equal(rr.length,days.length);assert.deepEqual(rr.map(x=>x.date),days.map(x=>x.date));baseTransit=Object.fromEntries(transitKeys.map(k=>[k,exact?U.rank(rr,k,start):U.interval(rr,k)]));}
 else{const rr=days.map(d=>{const av=AV.point(r.a99,d.t,trans(d.t),'Swiss source-local noon'),z=A.observe(r,e,lane,d.t,'SD',av,true),x=T.scoreAt(r,e,lane,d.t,'SD',{live:true,av,observed:z});const values={...U.extract(x,T.WEIGHTS),...Object.fromEntries(['NL','SL','SSL'].map(k=>[k,z?.chains?.[k]?.md===false?0:z?.chains?.[k]?.md===true?z.chains[k].activation:null]))};return {id:q.id,variant:'transit',date:d.date,inside:d.inside,values};});baseTransit=Object.fromEntries(transitKeys.map(k=>[k,U.rank(rr,k,start)]));raw.push(...rr);}
 const result={id:q.id,name:q.profile.name,cohort:q.cohort,rating:q.profile.rating??(q.cohort==='New'?'Unknown':'Prior source'),category:cat(ev.route),route:ev.route,description:ev.description,source:ev.source,birthSource:q.profile.source??'User-reported',zone:ev.zone,start,end,exact,controlScope:ev.controlScope??null,variants,sensitivity,baseTransit};results.push(result);console.log(q.id,variants.length,days.length,variants[0].metrics.SL_SD.percentile??variants[0].metrics.SL_SD.delta,baseTransit.composite.percentile??baseTransit.composite.delta);
 }catch(err){errors.push({id:q.id,error:String(err.stack??err)});console.error(q.id,err);}}
 const summary={};
 for(const cohort of ['Reused','New','New AA','All','Marriage','Career','Vehicle','Property']){const cs=results.filter(c=>cohort==='All'||cohort==='New AA'&&c.cohort==='New'&&c.rating==='AA'||c.cohort===cohort||c.category===cohort);summary[cohort]={n:cs.filter(c=>c.exact).length,range:cs.filter(c=>!c.exact).length,methods:E.summarize(cs),paired:Object.fromEntries(['alternative','signature'].map(v=>[v,Object.fromEntries(['NL_SD','SL_SD','SSL_SD'].map(k=>[k,E.paired(cs,v,k)]))])),transit:U.aggregate(cs.filter(c=>c.exact).map(c=>({...c,metrics:c.baseTransit})),transitKeys)};}
 const scoped=results.filter(c=>c.controlScope).map(c=>{const rr=raw.filter(x=>x.id===c.id&&x.variant==='base'),event=rr.find(x=>x.inside),nearby=rr.filter(x=>!x.inside);return {id:c.id,name:c.name,scope:c.controlScope,source:c.source,days:nearby.length,methods:Object.fromEntries(['NL_SD_match','SL_SD_match','SSL_SD_match','strictSD','anchorSD','anyNatalSD'].map(k=>[k,{event:event.values[k]===100,nearby:nearby.filter(x=>x.values[k]===100).length,known:nearby.filter(x=>Number.isFinite(x.values[k])).length}]))};});
 const result={version:120,scoped,policy:'Frozen geometries and nine symmetric birth-minute offsets before calculation, no refit; 61 local-noon dates around each exact event, interval comparisons kept separate; nearby days are not verified general non-event controls. KP variants compare coverage and gates; transit methods are fixed baseline geometry only. No probability or consequential outcome forecasting.',registry:frozen,keys:E.metricKeys,labels:E.labels,transitKeys,transitLabels:{...T.LABELS,NL:'Independent NL',SL:'Independent SL',SSL:'Independent SSL',production:'Original production gate',composite:'Original Agent117 combined index'},summary,cases:results,errors};
 fs.writeFileSync(path.join(outDir,'study.json'),JSON.stringify(result));fs.writeFileSync(path.join(outDir,'daily.json'),JSON.stringify(raw));console.log('DONE',results.length,raw.length,errors.length);
 if(errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
