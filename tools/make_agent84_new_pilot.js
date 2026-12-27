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



 const C=require('../src/predictions/analysis/a82_event_cascade.js'),crypto=require('crypto');
 const file=path.join(dir,'docs/validation/ASTRO_AGENT84_NEW_MARRIAGE_CASES.json'),raw=fs.readFileSync(file),registry=JSON.parse(raw);
 const hash=crypto.createHash('sha256').update(raw).digest('hex');assert.equal(hash,fs.readFileSync(file.replace('.json','.sha256'),'utf8').trim().split(/\s+/)[0]);
 const oldNames=new Set(['ASTRO_AGENT58_CALIBRATION_RESULTS','ASTRO_AGENT59_HOLDOUT_RAW','ASTRO_AGENT59_EXTENDED_RAW'].flatMap(n=>JSON.parse(fs.readFileSync(path.join(dir,'docs/validation',n+'.json'))).profiles.map(p=>p.name)));for(const p of JSON.parse(fs.readFileSync(path.join(dir,'docs/validation/ASTRO_AGENT65_NEW_CASES.json'))).people)oldNames.add(p.name);
 const e=C.catalog({routes:[]}).find(r=>r.id==='marriage');assert.ok(e&&!e.recordOnly);const results=[];
 for(const person of registry.cases){
  assert.ok(!oldNames.has(person.name));assert.equal(person.birth.rating,'AA');let row={id:person.id,name:person.name,event:person.event,birth:person.birth,methods:{},error:null};
  try{const context=ctx({...person.birth,name:person.name});global.BIRTH=context.birth;const sample=A58.sample(context,0);if(!sample.chart)throw Error(sample.error);const tree=K.dateTree(context.at,context.natal.planets.Moon.sid),c=C.compile(sample.chart,e);
   row.natal={csl:c.natal.csl,core:c.natal.core,houseLinks:c.natal.base,full:c.natal.full,anchor:c.natal.anchor};
   for(const mode of C.MODES){let exposure=0,known=0,hits=0,unknown=0,dur=0,total=0,actual=null;const days=[];
    for(const day of person.days){const ws=C.partitions(tree,day.start,day.end);if(!C.coverage(ws,day.start,day.end))throw Error('Incomplete day coverage');const s=C.scan(c,ws,mode,true),hit=s.matched>0?true:s.unknown?null:false;const t=day.end-day.start,exp=s.exposure??0;days.push({date:day.date,eventDay:day.eventDay,hit,exposure:exp,unknown:s.unknown});total+=t;dur+=exp*t;
     if(hit===null)unknown++;else{known++;hits+=Number(hit);}if(day.eventDay)actual={hit,exposure:exp,first:s.first?{start:s.first.start,end:s.first.end,md:s.first.md,ad:s.first.ad,pd:s.first.pd,sd:s.first.sd}:null};
    }row.methods[mode]={actual,days:days.length,known,unknown,candidateDays:hits,dayFraction:known?hits/known:null,timeExposure:total?dur/total:null,dayResults:days};
   }
  }catch(err){row.error=err.message;}results.push(row);
 }
 const summary=Object.fromEntries(C.MODES.map(k=>{const rr=results.map(r=>r.methods[k]).filter(Boolean);return [k,{caseCount:results.length,observedOverlaps:rr.filter(r=>r.actual.hit===true).length,abstentions:results.length-rr.filter(r=>r.actual.hit!==null).length,candidateDays:rr.reduce((n,r)=>n+r.candidateDays,0),knownDays:rr.reduce((n,r)=>n+r.known,0),totalDays:results.length*61,meanTimeExposure:rr.length?rr.reduce((n,r)=>n+r.timeExposure,0)/rr.length:null}];}));
 const output={version:registry.version,registrySHA256:hash,selection:registry.selection,method:registry.method,route:{id:e.id,cusp:e.cusp,core:e.core,signature:e.signature},summary,results};
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT84_NEW_MARRIAGE_RESULTS.json'),JSON.stringify(output,null,2));
 const compact={...output,results:results.map(r=>({...r,methods:Object.fromEntries(Object.entries(r.methods).map(([k,v])=>{const {dayResults,...rest}=v;return [k,rest];}))}))};
 fs.writeFileSync(path.join(dir,'src/predictions/analysis/a84_new_pilot.js'),'(function(root){root.AGENT84_NEW_PILOT=Object.freeze('+JSON.stringify(compact)+');})(typeof window!=="undefined"?window:globalThis);\n');
 console.log(JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exitCode=1});
