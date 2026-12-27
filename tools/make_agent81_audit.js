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

 const T=require('../src/predictions/analysis/a81_timing_validation.js'),read=n=>JSON.parse(fs.readFileSync(path.join(dir,'docs/validation',n+'.json'),'utf8'));
 const archive=read('ASTRO_AGENT60_EVENT_RESULTS'),registry=['ASTRO_AGENT58_CALIBRATION_RESULTS','ASTRO_AGENT59_HOLDOUT_RAW','ASTRO_AGENT59_EXTENDED_RAW'].flatMap(n=>read(n).profiles);
 const profiles=new Map(registry.map(p=>[p.id,{...p.birth,utcOff:p.birth.offset,city:p.birth.place,name:p.name}]));
 const excluded=new Set(['children','wealth_milestone','asset_sale','earned_income','expense','income_contract']);
 const selected=archive.rows.filter(r=>r.scored&&r.window?.precision==='day'&&!excluded.has(r.route));
 const candidates=selected.map(r=>({id:r.id,person:r.name,pid:r.person,rating:r.rating,cohort:r.cohort,route:r.route,date:r.date,positive:r.outcome==='occurred',start:r.window.start,end:r.window.end,basis:r.window.basis,source:r.source.url,controlScope:r.controlScope,birth:profiles.get(r.person)}));
 const reg=read('ASTRO_AGENT65_NEW_CASES');
 for(const [i,p] of reg.people.entries())for(const [j,e] of p.events.entries())candidates.push({id:'a65-'+i+'-'+j,person:p.name,pid:'a65-'+i,rating:p.rating,cohort:'Agent65 previously inspected',route:e.route,date:e.date,positive:e.positive,start:Date.parse(e.date+'T00:00:00Z')-e.offset*3600000,end:Date.parse(e.date+'T00:00:00Z')+86400000-e.endOffset*3600000,basis:'Recorded local civil day',source:e.source,controlScope:e.positive?null:'Named Academy Award nominee did not win this ceremony',birth:p});
 const cache=new Map(),rows=[];
 for(const r of candidates){const {birth,...record}=r;let c=cache.get(r.pid);let summary={methods:Object.fromEntries(T.ALL.map(k=>[k,null])),exposure:Object.fromEntries(T.ALL.map(k=>[k,null])),cells:0,coverage:0},reason=null;
 try{if(!['A','AA'].includes(birth?.rating)||!birth?.time)throw Error('Qualifying birth clock unavailable');
 if(!c){const context=ctx(birth);global.BIRTH=context.birth;const sample=A58.sample(context,0);if(!sample.chart)throw Error(sample.error);c={chart:sample.chart,tree:K.dateTree(context.at,context.natal.planets.Moon.sid),natal:context.natal};cache.set(r.pid,c);}
 const route=A60.CATALOG[r.route];if(!route)throw Error('Missing original route');
 const result=T.scan({...c,provider:trans,routes:[route],start:r.start,end:r.end});summary=T.summarize(result.per.get(route.id),r.start,r.end);
 if(summary.coverage<.9999)reason='Incomplete day interval coverage';
 }catch(e){reason=e.message;}
 rows.push({...record,birthSource:typeof birth?.source==='string'?birth.source:birth?.source?.url??null,...summary,reason});}
 const result={version:T.POLICY.version,policy:T.POLICY,counts:{rows:rows.length,positive:rows.filter(x=>x.positive).length,controls:rows.filter(x=>!x.positive).length,people:new Set(rows.map(x=>x.person)).size,excluded:127-selected.length,unavailable:rows.filter(x=>x.reason).length},methods:T.metrics(rows),rows};
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT81_TIMING_AUDIT.json'),JSON.stringify(result,null,2));
 fs.writeFileSync(path.join(dir,'src/predictions/analysis/a81_timing_audit.js'),'(function(root){root.AGENT81_TIMING_AUDIT=Object.freeze('+JSON.stringify(result).replace(/</g,'\\u003c')+');})(typeof window!=="undefined"?window:globalThis);\n');
 console.log(JSON.stringify(result.counts));console.log(JSON.stringify(result.methods));console.log('Unavailable:',rows.filter(x=>x.reason).map(r=>[r.person,r.reason]));
})().catch(e=>{console.error(e);process.exitCode=1});
