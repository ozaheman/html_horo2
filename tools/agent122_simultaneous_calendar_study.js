'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),outDir=process.env.A122_OUTPUT||path.join(dir,'docs','agent122');fs.mkdirSync(outDir,{recursive:true});const source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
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


 require('../src/predictions/analysis/a121_event_discrimination.js');const J=require('../src/predictions/analysis/a122_simultaneous_calendar.js');const prior=JSON.parse(fs.readFileSync(path.join(dir,'docs/agent121/study.json'))),cache=new Map(),results=[],raw=[],errors=[],excluded=[];
 for(const q of cases){try{const ev=q.event,old=prior.cases.find(c=>c.id===q.id),{exact,start,end}=old;if(!J.allowed().includes(ev.route)){excluded.push({id:q.id,route:ev.route,reason:'Historical-only or outside permitted ordinary route set'});continue;}let saved=cache.get(q.profile.name);if(!saved){const r=chart(q.profile);saved={r,cat:J.catalog(r)};cache.set(q.profile.name,saved);}const {r,cat}=saved,pl=J.plan(r,null,cat);const selected=pl.items.find(i=>i.id===ev.route);assert.ok(selected,q.id);const previous=old.comparators.find(x=>x.id===ev.route);const geometryParity=JSON.stringify(previous.core)===JSON.stringify(selected.p.core)&&previous.cusp===selected.lane.c.route.cusp;
 const days=[];for(let d=shift(start,-30);d<shift(end,30);d=shift(d,1)){const t=wall(d,ev.zone,12),w=C.active(r.a82.tree,t),layers={};for(const layer of J.LAYERS){const z=J.point(pl,w,'SD',layer),x=z.rows.find(a=>a.id===ev.route);layers[layer]={recordedMatch:x.match,recordedNatal:x.natalFull,production:x.production,matched:z.matched,geometries:z.geometries.length,complementary:z.pairs.complementary,crossGroup:z.pairs.crossGroupComplementary,opposed:z.opposing,unknown:z.unknown.length,selectedHasComplementary:z.matched.includes(ev.route)&&z.rows.some(a=>a.id!==ev.route&&a.match===true&&x.core.some(h=>!a.core.includes(h))&&a.core.some(h=>!x.core.includes(h)))};}days.push({id:q.id,date:d,inside:d>=start&&d<end,layers});}raw.push(...days);const sum=(set,layer)=>{const a=set.map(x=>x.layers[layer]);return {days:a.length,recorded:a.filter(x=>x.recordedMatch===true).length,recordedUnknown:a.filter(x=>x.recordedMatch===null).length,recordedWithComplementary:a.filter(x=>x.selectedHasComplementary).length,multi:a.filter(x=>x.matched.length>=2).length,complementary:a.filter(x=>x.complementary>0).length,crossGroup:a.filter(x=>x.crossGroup>0).length,meanLabels:a.reduce((s,x)=>s+x.matched.length,0)/a.length,meanGeometry:a.reduce((s,x)=>s+x.geometries,0)/a.length};};const statistics=Object.fromEntries(J.LAYERS.map(layer=>[layer,{inside:sum(days.filter(x=>x.inside),layer),nearby:sum(days.filter(x=>!x.inside),layer),actual:exact?days.find(x=>x.inside).layers[layer]:null}]));results.push({id:q.id,name:q.profile.name,route:ev.route,description:old.description,source:old.source,birthSource:old.birthSource,cohort:old.cohort,start,end,zone:ev.zone,exact,geometryParity,core:selected.p.core,selectedGeometry:selected.lane.label,activities:pl.items.map(i=>({id:i.id,label:i.label,core:i.p.core,groups:i.groups})),statistics});console.log(q.id,pl.items.length,geometryParity,statistics.SL.inside.recorded,statistics.SL.inside.complementary);
 }catch(err){errors.push({id:q.id,error:String(err.stack??err)});console.error(q.id,err);}}
 const aggregate={};for(const g of ['All','Reused','New']){const cs=results.filter(c=>c.exact&&(g==='All'||c.cohort===g)),near=raw.filter(x=>cs.some(c=>c.id===x.id)&&!x.inside);aggregate[g]={n:cs.length,layers:Object.fromEntries(J.LAYERS.map(l=>{const a=cs.map(c=>c.statistics[l].actual),b=near.map(x=>x.layers[l]),sum=x=>({n:x.length,recorded:x.filter(y=>y.recordedMatch===true).length,multiple:x.filter(y=>y.matched.length>1).length,complementary:x.filter(y=>y.complementary>0).length,recordedWithComplementary:x.filter(y=>y.selectedHasComplementary).length,meanLabels:x.length?x.reduce((s,y)=>s+y.matched.length,0)/x.length:null});return [l,{events:sum(a),nearby:sum(b)}];}))};}
 const partner={name:'Native B',date:'1981-09-18',time:'01:20',utcOff:5.5,lat:19.076,lon:72.8777,city:'Mumbai'};const profileChecks=[];for(const p of [native,partner]){const r=cache.get(p.name)?.r??chart(p),pl=J.plan(r,null),a=Date.parse('2010-10-01T00:00:00+04:00'),b=Date.parse('2011-01-01T00:00:00+04:00');for(const layer of J.LAYERS){const z=J.scan(r,pl,a,b,{level:'SD',layer});assert.ok(Math.abs(z.summary.duration-(b-a))<.1);profileChecks.push({profile:p.name,layer,activities:z.catalog.length,spans:z.spans.length,summary:z.summary,months:z.months,uniqueTuples:z.uniqueTuples});}}
 const out={version:122,policy:J.POLICY,results,excluded,errors,aggregate,profileChecks};fs.writeFileSync(path.join(outDir,'study.json'),JSON.stringify(out));fs.writeFileSync(path.join(outDir,'daily.json'),JSON.stringify(raw));console.log('DONE',results.length,raw.length,excluded.length,errors.length);if(errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
