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


 const C=require('../src/predictions/analysis/a82_event_cascade.js'),read=n=>JSON.parse(fs.readFileSync(path.join(dir,'docs/validation',n+'.json'),'utf8'));
 const prior=read('ASTRO_AGENT81_TIMING_AUDIT'),registry=['ASTRO_AGENT58_CALIBRATION_RESULTS','ASTRO_AGENT59_HOLDOUT_RAW','ASTRO_AGENT59_EXTENDED_RAW'].flatMap(n=>read(n).profiles);
 const profiles=new Map(registry.map(p=>[p.id,{...p.birth,utcOff:p.birth.offset,city:p.birth.place,name:p.name}]));
 for(const [i,p] of read('ASTRO_AGENT65_NEW_CASES').people.entries())profiles.set('a65-'+i,p);
 const cache=new Map(),rows=[];
 for(const r of prior.rows){let methods={},exposure={},why=null,first={};
 try{const birth=profiles.get(r.pid);if(!['A','AA'].includes(birth?.rating)||!birth?.time)throw Error('Qualifying birth clock unavailable');let c=cache.get(r.pid);if(!c){const context=ctx(birth);global.BIRTH=context.birth;const sample=A58.sample(context,0);if(!sample.chart)throw Error(sample.error);c={chart:sample.chart,tree:K.dateTree(context.at,context.natal.planets.Moon.sid)};cache.set(r.pid,c);}
 const e=A60.CATALOG[r.route];if(!e)throw Error('Missing archived route');const w=C.partitions(c.tree,r.start,r.end);if(!C.coverage(w,r.start,r.end))throw Error('Incomplete day envelope');const z=C.compile(c.chart,e);
 for(const mode of C.MODES){const s=C.scan(z,w,mode);methods[mode]=s.unknown?null:s.matched>0;exposure[mode]=s.unknown?null:s.exposure;first[mode]=s.first?C.evaluate(z,s.first,mode).first:null;}
 }catch(e){why=e.message;for(const mode of C.MODES){methods[mode]=null;exposure[mode]=null;}}
 rows.push({id:r.id,person:r.person,route:r.route,date:r.date,positive:r.positive,start:r.start,end:r.end,source:r.source,methods,exposure,why});}
 const methods=Object.fromEntries(C.MODES.map(k=>{let p=0,n=0,tp=0,fp=0,abst=0,known=0,exp=0;for(const r of rows){if(r.positive)p++;else n++;const x=r.methods[k];if(x==null){abst++;continue;}known++;if(x&&r.positive)tp++;if(x&&!r.positive)fp++;exp+=r.exposure[k]??0;}return [k,{p,n,tp,fp,abst,exposure:known?exp/known:null}];}));
 const result={version:'82.1-retrospective',policy:'Same previously inspected Agent81 day envelopes. Raw historical route formulas only; award non-wins preserved as scoped historical controls, even though named prize/other sensitive outcomes are not shown as personal forecasts. No tuning, no prospective validation. SD intervals are exact mathematical fractions; any overlap counts, not event time.',counts:prior.counts,methods,rows};
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT82_CASCADE_AUDIT.json'),JSON.stringify(result,null,2));
 fs.writeFileSync(path.join(dir,'src/predictions/analysis/a82_cascade_audit.js'),'(function(root){root.AGENT82_CASCADE_AUDIT=Object.freeze('+JSON.stringify({version:result.version,policy:result.policy,counts:result.counts,methods:result.methods})+');})(typeof window!=="undefined"?window:globalThis);\n');console.log(JSON.stringify(methods));
})().catch(e=>{console.error(e);process.exitCode=1});
