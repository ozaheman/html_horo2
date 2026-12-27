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
 require('../src/predictions/analysis/a62_family_travel_property.js');require('../src/predictions/analysis/a63_event_stages.js');
 const file=path.join(dir,'docs/validation/ASTRO_AGENT84_NEW_MARRIAGE_CASES.json'),raw=fs.readFileSync(file),registry=JSON.parse(raw);
 const hash=crypto.createHash('sha256').update(raw).digest('hex');assert.equal(hash,fs.readFileSync(file.replace('.json','.sha256'),'utf8').trim().split(/\s+/)[0]);
 const e=C.catalog({routes:[]}).find(r=>r.id==='marriage');assert.ok(e&&!e.recordOnly);
 const offsets=[-15,-10,-5,-2,-1,0,1,2,5,10,15],cases=[];
 for(const person of registry.cases){
  const context=ctx({...person.birth,name:person.name});global.BIRTH=context.birth;const day=person.days.find(d=>d.eventDay),scenarios=[];
  for(const min of offsets){try{
   const sample=A58.sample(context,min);if(!sample.chart)throw Error(sample.error);
   const shifted=natal(person.birth,min),tree=K.dateTree(sample.at,shifted.natal.planets.Moon.sid),c=C.compile(sample.chart,e),ws=C.partitions(tree,day.start,day.end);if(!C.coverage(ws,day.start,day.end))throw Error('Incomplete event day');
   const modes=Object.fromEntries(C.MODES.map(mode=>{const zs=ws.map(w=>C.evaluate(c,w,mode));return [mode,{hit:zs.some(z=>z.matched)?true:zs.some(z=>z.state==='unknown')?null:false,first:[...new Set(zs.map(z=>z.first??'matched'))],raw:C.LEVELS.map((l,i)=>({level:l,values:[...new Set(zs.map(z=>z.raw[i]))]}))}]}));
   const mid=(day.start+day.end)/2,w=C.active(tree,mid),prof=X.profile(shifted.natal),snapshot=X.snapshot(prof,trans(mid),mid),cross=X.evaluate(prof,snapshot,{...e,vargas:[9]},w?.ad);
   scenarios.push({min,csl:c.natal.csl,base:c.natal.base,full:c.natal.full,anchor:c.natal.anchor,layers:c.natal.cslLayers,modes,chains:ws.map(w=>[w.md,w.ad,w.pd,w.sd]),transits:cross?{doubleLagna:cross.methods.Double_lagna,doubleMoon:cross.methods.Double_moon,karakamshaAD:cross.methods.Karakamsha_D9_AD,d9:cross.methods.Varga_any}:null});
  }catch(err){scenarios.push({min,error:err.message});}}
  cases.push({name:person.name,date:day.date,scenarios});
 }
 const summary=Object.fromEntries(C.MODES.map(mode=>{const nominal=cases.map(c=>c.scenarios.find(s=>s.min===0)),all=cases.flatMap(c=>c.scenarios),counts={};for(const s of nominal)for(const f of s.modes?.[mode]?.first??['unavailable'])counts[f]=(counts[f]??0)+1;return [mode,{nominalMatches:nominal.filter(s=>s.modes?.[mode]?.hit===true).length,nominalFirstStops:counts,shiftedMatches:all.filter(s=>s.modes?.[mode]?.hit===true).length,availableScenarios:all.filter(s=>s.modes?.[mode]?.hit!=null).length,casesWithAnyShift:cases.filter(c=>c.scenarios.some(s=>s.modes?.[mode]?.hit===true)).length}];}));
 const out={version:'85.1-diagnostic',registrySHA256:hash,route:e.id,core:e.core,offsets,cases,summary};
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT85_MISSED_TIMING_DIAGNOSIS.json'),JSON.stringify(out,null,2));
 fs.writeFileSync(path.join(dir,'src/predictions/analysis/a85_diagnosis_data.js'),'(function(root){root.AGENT85_DIAGNOSIS_DATA=Object.freeze('+JSON.stringify(out)+');})(typeof window!=="undefined"?window:globalThis);\n');
 console.log(JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exitCode=1});
