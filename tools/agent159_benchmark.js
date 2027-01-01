'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),outDir=process.env.A159_OUTPUT||path.join(dir,'docs','agent159');fs.mkdirSync(outDir,{recursive:true});const source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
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





 const F=require('../src/predictions/analysis/a155_career_varga.js'),J=require('../src/predictions/analysis/a156_career_validation.js'),Q=require('../src/predictions/analysis/a157_business_phaladesh.js'),L=require('../src/predictions/analysis/a158_business_lifecycle.js'),roster=JSON.parse(fs.readFileSync(path.join(dir,'docs','agent158','roster.json')));
 const cache=new Map();
 function getData(p){if(cache.has(p.name))return cache.get(p.name);const c=natal(p),r=chart(p);r.charts=V.build(c.natal).charts;r.reference=Date.parse('2027-01-01T08:00:00Z');const base=F.capture(r,{charts:r.charts,tree:r.a82.tree,birth:c.birth,at:r.reference,provider:t=>({positions:trans(t),source:'Swiss Ephemeris / Lahiri / mean nodes'})});const d=J.capture({...r,a89:{...r.a89,planets:Object.fromEntries(names.map(g=>[g,{...r.a89.planets[g],sid:c.natal.planets[g].sid}]))}},{charts:r.charts,tree:r.a82.tree,birth:c.birth},base);d.av=r.a99;cache.set(p.name,d);return d;}
 const U=require('../src/predictions/analysis/a159_history_income.js'),profiles=[...require('../docs/agent157/roster.json').profiles,...roster.profiles];
 const defs=[
 {name:'Steve Jobs',company:'Apple',source:'https://d1lge852tjjqow.cloudfront.net/CIK-0000320193/fe679759-28ea-4242-a079-5acbe17ef360.pdf#page=38',points:[['1998-09-26',5941],['1999-09-25',6134],['2000-09-30',7983]]},
 {name:'Steve Jobs',company:'Apple',source:'https://d1lge852tjjqow.cloudfront.net/CIK-0000320193/b0b7d71b-26ce-46b6-a84d-30b07944baa9.pdf#page=26',points:[['2000-09-30',7983],['2001-09-29',5363],['2002-09-28',5742],['2003-09-27',6207],['2004-09-25',8279]]},
 {name:'Warren Buffett',company:'Berkshire Hathaway',source:'https://www.berkshirehathaway.com/2004ar/2004ar.pdf#page=31',points:[['2002-12-31',42235],['2003-12-31',63859],['2004-12-31',74382]]},
 {name:'Warren Buffett',company:'Berkshire Hathaway',source:'https://www.berkshirehathaway.com/2010ar/2010ar.pdf#page=29',points:[['2006-12-31',98539],['2007-12-31',118245],['2008-12-31',107786],['2009-12-31',112493],['2010-12-31',136185]]}
 ];
 const route=U.register().find(x=>x.id==='income:turnover'),results=[];
 for(const d of defs){const p=profiles.find(x=>x.name===d.name),data=getData(p);for(let i=1;i<d.points.length;i++){const [prev,previous]=d.points[i-1],[end,revenue]=d.points[i],a=Date.parse(prev+'T00:00:00Z')+86400000,b=Date.parse(end+'T00:00:00Z')+86400000,rows=U.partitions(data.tree,a,b,'SD'),rec={company:d.company,name:d.name,start:new Date(a).toISOString().slice(0,10),end,revenue,previous,source:d.source,birthSource:p.birthSource,birthRating:p.rating};
 for(const [k,field]of [['SL','subHouses'],['NL','starHouses'],['SSL','sslHouses'],['CSL','combined']]){rec[k]=U.exposure(U.matches(data,route,rows,field,'any'),a,b).fraction;}
 let obs=0,bnn=0,bav=0,double=0,d10=0;for(let t=a+15*86400000;t<b;t+=30*86400000){const l=J.active(data.tree,t).map(x=>x.lord),z=U.trace(data,route,l,trans(t),null);if(z.transit?.every(x=>x.contacts&&x.points!==null)){obs++;if(z.transit.some(x=>x.contacts.length))bnn++;if(z.transit.some(x=>x.contacts.length&&x.points>=5))bav++;if(z.transit[0].aspect.some(h=>z.transit[1].aspect.includes(h)&&route.core.includes(h)))double++;if(z.vargas.find(x=>x.d===10)?.transit?.some(x=>['Saturn','Jupiter'].includes(x.g)&&x.focus))d10++;}}
 rec.samples={obs,bnn,bav,double,d10};results.push(rec);}}
 const groups={growth:results.filter(x=>x.revenue>x.previous),decline:results.filter(x=>x.revenue<x.previous)};
 const averages=Object.fromEntries(Object.entries(groups).map(([k,a])=>[k,{n:a.length,...Object.fromEntries(['SL','NL','SSL','CSL'].map(f=>[f,a.every(x=>x[f]!==null)?a.reduce((v,x)=>v+x[f],0)/a.length:null])),...Object.fromEntries(['bnn','bav','double','d10'].map(f=>[f,a.reduce((v,x)=>v+x.samples[f],0)/a.reduce((v,x)=>v+x.samples.obs,0)]))}]));
 const compensation=[];const job=getData(profiles.find(x=>x.name==='Steve Jobs')),compRoute=U.register().find(x=>x.id==='income:salary_growth'),announcement=wall('2000-01-19','America/Los_Angeles',12),lords=J.active(job.tree,announcement).map(x=>x.lord);compensation.push({name:'Steve Jobs',period:'2000-01-19 announcement',observed:'Equity option award and aircraft grant announced; $1 annual salary unchanged. Announcement not actual payment or vesting.',source:'https://www.apple.com/newsroom/2000/01/19Apple-Board-of-Directors-Announces-CEO-Compensation/',lords,detail:Object.fromEntries(Object.entries(U.FIELDS).map(([f,n])=>[n,U.verdict(job,compRoute,lords,f,'any').complete]))});const buff=getData(profiles.find(x=>x.name==='Warren Buffett'));for(const y of [2006,2007,2008]){const a=Date.UTC(y,0,1),b=Date.UTC(y+1,0,1),rows=U.partitions(buff.tree,a,b,'SD');compensation.push({name:'Warren Buffett',period:String(y),observed:'Annual salary USD 100,000, unchanged across three years; no dated payroll endpoint.',source:'https://www.sec.gov/Archives/edgar/data/1067983/000119312509052444/ddef14a.htm',exposure:U.exposure(U.matches(buff,compRoute,rows,'subHouses','any'),a,b).fraction});}
 const benchmark={compensation,policy:'Exploratory independent financial statements, previously used birth charts (not unseen people). Twelve fiscal-period observations, corporate revenue proxy only, not individual income; fiscal date boundaries UTC calendar convention. No selection or tuning after evaluation. Any-core natal gate, fixed one-hit MD and cumulative SD; fixed 30-day transit samples with own BAV ≥5. Revenue decline is not an event-free control; annual totals are not transactions. No weights or probabilities calibrated.',results,averages,summary:'Growth '+groups.growth.length+' / decline '+groups.decline.length+'. Always-growth baseline '+(100*groups.growth.length/results.length).toFixed(1)+'%; no classification threshold fit. The tiny, correlated sample cannot establish model accuracy or causation. Company revenue differs from income, profit and wealth.'};
 fs.writeFileSync(path.join(outDir,'benchmark.json'),JSON.stringify(benchmark,null,2));fs.writeFileSync(path.join(dir,'src/predictions/analysis/a159_benchmark_data.js'),'/* Frozen fiscal-period ledger */\n(function(root){root.AGENT159_BENCHMARK='+JSON.stringify(benchmark)+';})(typeof window!=="undefined"?window:globalThis);\n');
 // Add past event, month-midpoint and annual midpoint transits. No interpolation.
 const archive=require('../docs/agent158/proof_transits.json'),nativeProfiles=require('../docs/agent158/proof_profiles.json');
 const records=[['2010-06-01','life:marriage'],['2010-11-18','life:marriage'],['2010-12-01','life:job_change'],['2013-05-13','income:vehicle_buy'],['2015-07-13','life:children'],['2025-06-25','life:business_launch'],['2025-07-05','life:job_change'],['2025-10-07','life:business_launch'],['2026-01-26','life:business_launch']];
 function add(t){archive[t]??={positions:trans(t),source:'Swiss Ephemeris / Lahiri / mean nodes archived instant'};}
 for(let y=2009;y<=2029;y++){let s=Date.UTC(y,0,1)-5.5*3600000,e=Date.UTC(y+1,0,1)-5.5*3600000;for(let [a,b]of [[s,e],...Array.from({length:12},(_,m)=>[Date.UTC(y,m,1)-5.5*3600000,Date.UTC(y,m+1,1)-5.5*3600000])]){let d=new Date((a+b)/2+5.5*3600000);add(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),12)-5.5*3600000);}}
 for(const [d]of records)add(Date.parse(d+'T12:00:00Z')-5.5*3600000);
 const natives=[{name:'Native A',date:'1977-10-07',time:'23:45',utcOff:5.5,lat:19.076,lon:72.8777,city:'Mumbai'},{name:'Native B',date:'1981-09-18',time:'01:20',utcOff:5.5,lat:19.076,lon:72.8777,city:'Mumbai'}],annual=[];
 for(const p of natives){const c=natal(p),ar=[];for(let y=2008;y<=2029;y++){try{const a=global.VARSHAPHALA.castAnnualChart(y,{birth:c.birth,natal:c.natal,birthJD:c.at/86400000+2440587.5,summaryOnly:true}),end=global.VARSHAPHALA.findSolarReturn(y+1,c.natal.planets.Sun.sid,c.birth);if(a&&end)ar.push({year:y,start:(a.varshapraveshJD-2440587.5)*86400000,end:(end.jd-2440587.5)*86400000,yearLord:a.yearLord,muntha:a.muntha,mudda:K.annualPeriods(a,end.jd,'mudda')});}catch(e){console.warn('Annual archive unavailable',p.name,y,e.message);}}annual.push(ar);}
 fs.writeFileSync(path.join(outDir,'proof_transits.json'),JSON.stringify(archive));fs.writeFileSync(path.join(outDir,'proof_annual.json'),JSON.stringify(annual));
 const hist=[];for(let i=0;i<2;i++){const p=nativeProfiles[i];for(const [date,id]of records){if(i===1&&!['life:marriage','life:children'].includes(id))continue;const at=Date.parse(date+'T12:00:00Z')-5.5*3600000,r=U.register().find(x=>x.id===id),lords=J.active(p.tree,at).map(x=>x.lord);hist.push({profile:p.name,date,id,label:r.label,lords,status:id==='life:children'?'record only':date==='2010-12-01'?'month precision only — illustrative sample':date==='2025-10-07'?'start of user-reported license range — illustrative sample':'user-reported, not externally verified',rules:Object.fromEntries(['anchor','full','any'].map(mode=>[mode,U.verdict(p,r,lords,'subHouses',mode)]))});}}
 fs.writeFileSync(path.join(outDir,'native_replay.json'),JSON.stringify(hist,null,2));
 console.log(JSON.stringify({results:results.length,averages,archive:Object.keys(archive).length,annual:annual.map(x=>x.length),hist:hist.length}));
})().catch(e=>{console.error(e);process.exitCode=1;});
