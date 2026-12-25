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
 const args=process.argv.slice(2),input=JSON.parse(fs.readFileSync(args[0],'utf8')),reg=JSON.parse(fs.readFileSync(args[1],'utf8')),archive=JSON.parse(fs.readFileSync(path.join(dir,'docs/validation/ASTRO_AGENT60_EVENT_RESULTS.json'),'utf8'));
 const natal=(p,shift=0)=>{const parts=p.date.split('-').map(Number),hm=p.time.split(':').map(Number),birth={...p,date:new Date(parts[0],parts[1]-1,parts[2],hm[0],hm[1]),ayan:'lahiri',ephem:'swiss'},at=Date.UTC(parts[0],parts[1]-1,parts[2],hm[0],hm[1])-birth.utcOff*3600000+shift*60000,j=at/86400000+2440587.5;return {birth,at,natal:{asc:f.computeAsc(j,birth.lat,birth.lon,birth.utcOff,birth.ayan,1),planets:f.computeAll(j,birth.ayan,1,'swiss')}};};
 function ctx(p){const c=natal(p);c.kpData=K.kpData(c.natal,c.birth);c.profiles=Object.fromEntries(names.map(g=>[g,K.planetKpProfile(g,c.kpData)]));return c;}
 const trans=at=>{const z=f.computeAll(at/86400000+2440587.5,'lahiri',1,'swiss');return Object.fromEntries(names.map(g=>[g,{sid:z[g].sid,retro:z[g].retro}]));};
 const build=p=>{const c=ctx(p),a=X.profile(c.natal),clock=Object.fromEntries(V.META.map(m=>[m.d,[]])),planetClock=Object.fromEntries(V.META.map(m=>[m.d,Object.fromEntries(names.map(g=>[g,[]]))])),kClock=[];for(const shift of [-15,-10,-5,-2,-1,0,1,2,5,10,15]){const b=natal(p,shift);const k=X.karakamsha(b.natal);kClock.push({shift,ak:k.ak,k:k.k});for(const m of V.META){clock[m.d].push(V.segment(b.natal.asc.sid,m.d).sign);for(const g of names)planetClock[m.d][g].push(V.segment(b.natal.planets[g].sid,m.d).sign);}}a.clock=clock;a.planetClock=planetClock;a.kClock=kClock;return {c,a};};
 const rows=[],people=[];for(const p of reg.people){assert.ok(!archive.profiles.some(a=>a.name.toLowerCase()===p.name.toLowerCase()));const {c,a}=build(p),base=A58.sample(c,0);assert.ok(base.chart&&base.intervals.length);people.push({name:p.name,birth:p.source,ak:a.k.ak,k:a.k.k,clock:a.clock});
 for(const e of p.events){const start=Date.parse(e.date+'T00:00:00Z')-e.offset*3600000,end=Date.parse(e.date+'T00:00:00Z')+86400000-e.endOffset*3600000,mid=Date.parse(e.date+'T12:00:00Z')-e.noonOffset*3600000,route=A60.CATALOG[e.route],w=base.intervals.find(x=>x.start<=mid&&x.end>mid);assert.ok(w&&route);const kp=A60.evaluate(base.chart,base.intervals,route,{start,end},{details:true}),s=X.snapshot(a,trans(mid),mid),v=X.evaluate(a,s,route,w.ad);
 const train=archive.rows.filter(r=>r.scored&&r.route===e.route&&r.cohort.startsWith('Development'));const prior=train.length?train.filter(r=>r.outcome==='occurred').length/train.length:null;
 rows.push({person:p.name,date:e.date,route:e.route,label:e.label,source:e.source,positive:e.positive,controlScope:e.positive?null:'Named individual acting nominee did not win at this ceremony, not a general no-event period',md:w.md,ad:w.ad,pd:w.pd,methods:{...X.kpAlternatives(kp,route),...v.methods,Always:true,Never:false,Development_majority:prior==null?null:prior>=.5},prior,detail:v});}}
 const keys=Object.keys(rows[0].methods),methods=X.rank(rows,keys),byRoute=Object.fromEntries([...new Set(rows.map(r=>r.route))].map(k=>[k,X.rank(rows.filter(r=>r.route===k),keys)]));
 const relevant=['marriage','property_purchase','property_sale','business_launch','business_contract','employment','promotion','job_change','higher_education','academy_award','nobel_prize'],previous={};
 for(const k of relevant){const rs=archive.rows.filter(r=>r.scored&&r.route===k&&r.original===k),m=['KP','Parashari','Jaimini','SBC','Varshaphala','Ashtakavarga','D1','D2','D3','D4','D5','D7','D9','D10','D16','D20','D24'],rr=rs.map(r=>({positive:r.outcome==='occurred',methods:Object.fromEntries(m.map(x=>[x,r.crosschecks?.[x]?.prediction??null]))}));previous[k]={people:new Set(rs.map(r=>r.person)).size,rows:rs.length,methods:X.rank(rr,m)};}
 const result={version:X.POLICY.version,policy:X.POLICY,people,rows,methods,byRoute,previous,archive:archive.totals,limitations:'No independent prospective validation, no broad event-free controls, only award opportunities. Public historical cases known before evaluation; rules frozen, no performance tuning. Previous archive descriptive only.'};fs.writeFileSync(args[2],JSON.stringify(result,null,2));
 console.log('Historical',rows.length,people.length,JSON.stringify(byRoute.academy_award?.KP_broad));
 const privateData={version:X.POLICY.version,policy:X.POLICY,profiles:[],samples:[]};for(const p of input.profiles){const {a}=build(p);privateData.profiles.push({name:p.name,...a});}
 const from=Date.parse(input.start),to=Date.parse(input.end);for(let at=from+43200000;at<to;at+=86400000){privateData.samples.push({at,planets:trans(at)});}fs.writeFileSync(args[3],JSON.stringify(privateData));console.log('Private samples',privateData.samples.length,privateData.profiles.map(p=>[p.name,p.k.ak,V.S[p.k.k]]));
})().catch(e=>{console.error(e);process.exitCode=1});
