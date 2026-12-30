'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),outDir=process.env.A124_OUTPUT||path.join(dir,'docs','agent124');fs.mkdirSync(outDir,{recursive:true});const source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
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

 require('../src/predictions/analysis/a121_event_discrimination.js');
 const J=require('../src/predictions/analysis/a122_simultaneous_calendar.js'),Q=require('../src/predictions/analysis/a123_event_sequence.js');
 const partner={name:'Native B',date:'1981-09-18',time:'01:20',utcOff:5.5,lat:19.076,lon:72.8777,city:'Mumbai'};

 const G124=require('../src/predictions/analysis/a124_gochar_refinement.js'),prior=JSON.parse(fs.readFileSync(path.join(dir,'docs/agent122/study.json'))),caseInputs=[...past.cases.map(c=>({id:c.id,profile:c.cohort==='Personal'?native:oldPeople.find(p=>p.name===c.name),event:{route:c.route,date:c.start,zone:c.zone}})),...frozen.cases.map(p=>({id:p.id,profile:p,event:p.event}))];
 const cache=new Map(),planetCache=new Map(),raw=[],cases=[],errors=[],parity={kp:0,nav:0,nak:0};
 function getChart(p){let x=cache.get(p.name);if(!x){const r=chart(p);r.reference=ref;x={r,cat:J.catalog(r)};cache.set(p.name,x);}return x;}
 function planets(t){let x=planetCache.get(t);if(!x){x=trans(t);planetCache.set(t,x);}return x;}
 function evaluate(p,route,t,layer='SL'){const {r,cat}=getChart(p),item=cat.items.find(q=>q.id===route);assert.ok(item);const point=AV.point(r.a99,t,planets(t),'Swiss Lahiri / mean nodes • calculated exact local-noon sample');const z=G124.evaluate(r,item,t,point,{layer,level:'SD',nodeMode:'occupancy',live:true,sbc:true});assert.ok(z);const w=C.active(r.a82.tree,t),old=A.chain(item.lane.c,w,'SD',layer);assert.equal(z.kp,old.match);parity.kp++;for(const x of z.passes){const k=f.getKPLords(x.sid);assert.equal(x.nak.nl,k.nakLord);assert.equal(x.nak.sl,k.subLord);assert.equal(x.nak.ssl,k.subSubLord);parity.nak+=3;assert.equal(x.push.d9,Math.floor(f.divLon(x.sid,9)/30));parity.nav++;}return {t,layer,kp:z.kp,flags:z.flags,ad:z.active[1],lord:z.lord,focal:z.focal};}
 const chosen=prior.results.filter(x=>x.exact);
 for(const q of chosen){try{const x=caseInputs.find(x=>x.id===q.id);assert.ok(x?.profile);const rows=[];for(let d=shift(q.start,-30);d<shift(q.end,30);d=shift(d,1)){const t=wall(d,x.event.zone,12),z=evaluate(x.profile,q.route,t,'SL');rows.push({date:d,inside:d===q.start,...z});}raw.push(...rows.map(z=>({id:q.id,...z})));cases.push({id:q.id,name:q.name,route:q.route,label:q.description,date:q.start,source:q.source,birthSource:q.birthSource,zone:x.event.zone,actual:rows.find(x=>x.inside),geometryParity:q.geometryParity});}catch(e){errors.push({id:q.id,error:String(e)});console.error(q.id,e);}}
 const meth={};const event=raw.filter(x=>x.inside),near=raw.filter(x=>!x.inside);for(const k of ['kp',...Object.keys(G124.RULES)]){const v=x=>k==='kp'?x.kp:x.flags[k],tally=rows=>({total:rows.length,known:rows.filter(x=>typeof v(x)==='boolean').length,met:rows.filter(x=>v(x)===true).length,kpKnown:rows.filter(x=>x.kp===true&&typeof v(x)==='boolean').length,kpMet:rows.filter(x=>x.kp===true&&v(x)===true).length});meth[k]={event:tally(event),nearby:tally(near)};}
 const marriage=[];for(const p of [native,partner]){const layer=p===native?'SSL':'SL',rows=[];for(let d='2010-05-01';d<'2011-01-01';d=shift(d,1)){const t=wall(d,'Asia/Kolkata',12),z=evaluate(p,'marriage',t,layer);rows.push({date:d,...z});}const data={profile:p.name,layer,total:rows.length,baseline:rows.filter(x=>x.kp===true).length,actual:rows.filter(x=>['2010-06-01','2010-11-18'].includes(x.date)),methods:Object.fromEntries(Object.keys(G124.RULES).map(k=>[k,{matched:rows.filter(x=>x.kp===true&&x.flags[k]===true).length,unknown:rows.filter(x=>x.kp===true&&x.flags[k]==null).length,dates:rows.filter(x=>['2010-06-01','2010-11-18'].includes(x.date)).map(x=>x.flags[k])}]))};marriage.push(data);fs.writeFileSync(path.join(outDir,p===native?'marriage_native_a.json':'marriage_native_b.json'),JSON.stringify(rows));}
 const egAt=wall('2024-05-22','Asia/Kolkata',12),eg=planets(egAt),example={at:egAt,source:'Swiss Lahiri, mean nodes; assumed 12:00 IST because guide gives date only',ascAssumed:'Aquarius',positions:Object.fromEntries(G124.G.map(g=>[g,{sid:eg[g].sid,sign:G124.SIGNS[G124.sign(eg[g].sid)],house:G124.house(G124.sign(eg[g].sid),10),retro:eg[g].retro}])),checks:{marsRahuPisces:G124.sign(eg.Mars.sid)===11&&G124.sign(eg.Rahu.sid)===11,jupiterTaurus:G124.sign(eg.Jupiter.sid)===1,saturnAquarius:G124.sign(eg.Saturn.sid)===10,jupiterContacts:G124.contactSigns('Jupiter',eg.Jupiter).map(s=>G124.house(s,10)),marsContacts:G124.contactSigns('Mars',eg.Mars).map(s=>G124.house(s,10))}};
 const motion={mean:0,trueDirect:0,trueRetrograde:0,checked:0};for(let i=0;i<90;i++){const t=egAt+i*86400000,jd=t/86400000+2440587.5;global.NODE_MODE='mean';let a=trans(t);assert.equal(a.Rahu.retro,true);assert.equal(a.Ketu.retro,true);motion.mean++;global.NODE_MODE='true';a=trans(t);const v=swe.calc_ut(jd,11,swe.SEFLG_SWIEPH|256)[3];assert.equal(a.Rahu.retro,v<0);assert.equal(a.Ketu.retro,v<0);if(v<0)motion.trueRetrograde++;else motion.trueDirect++;motion.checked++;}global.NODE_MODE='mean';
 const out={version:124,motion,source:'User-provided gochar-transit-analysis-guide.md',policy:'Retrospective symbolic rule observations at source-local noon; previously recorded cases, nearby dates unverified, no new independent cases, no calibrated probabilities. Default Agent122 route used, one geometry differs from older selected route. Fixed SL baseline; added comparison of the two previously matching marriage layers. Whole-sign focal house is separate from KP cusp geometry. Node occupation-only convention; no production changes.',example,parity,errors,cases,methods:meth,marriage,sampleCount:raw.length};
 fs.writeFileSync(path.join(outDir,'study.json'),JSON.stringify(out));fs.writeFileSync(path.join(outDir,'daily.json'),JSON.stringify(raw));fs.writeFileSync(path.join(dir,'src/predictions/analysis/a124_audit_data.js'),'/* Agent124 guide audit. */\n(function(root){root.AGENT124_AUDIT_DATA='+JSON.stringify(out)+';})(typeof window!=="undefined"?window:globalThis);\n');
 console.log('DONE',cases.length,raw.length,errors.length,parity,example.checks,marriage.map(x=>({profile:x.profile,baseline:x.baseline})));if(errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
