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
 const X66=require('../src/predictions/analysis/a66_intraday_transits.js'),args=process.argv.slice(2);
 const p=JSON.parse(fs.readFileSync(args[0],'utf8')),offline=X66.packedSource(p),checks=[];
 const get=t=>{const q=f.computeAll(t/86400000+2440587.5,'lahiri',1,'swiss');return names.map(g=>q[g].sid);};
 for(const spec of [{day:'2027-01-01',d:9},{day:'2027-07-01',d:10},{day:'2028-05-01',d:30},{day:'2029-03-01',d:144}]){
 const start=Date.parse(spec.day+'T00:00:00+04:00'),end=start+3*86400000,live=X66.liveSource(get,{start,end}),times=X66.grid(live,start,end),ls=X66.boundaries(spec.d);let n=0,max=0,missing=0,direct=0,retro=0,angular=0;
 for(let i=1;i<times.length;i++){const a=times[i-1],b=times[i],x=live.at(a),y=live.at(b),u=offline.at(a),v=offline.at(b);for(let g=0;g<names.length;g++){const exact=X66.crossing(live,a,b,g,x[g],y[g],ls),estimate=X66.crossing(offline,a,b,g,u[g],v[g],ls);if(exact.length!==estimate.length){missing+=Math.abs(exact.length-estimate.length);continue;}for(let j=0;j<exact.length;j++){if(Math.abs(X66.delta(exact[j].level,estimate[j].level))>1e-6){missing++;continue;}n++;if(exact[j].direction===1)direct++;else retro++;max=Math.max(max,Math.abs(exact[j].at-estimate[j].at));angular=Math.max(angular,Math.abs(X66.delta(live.at(exact[j].at)[g],exact[j].level)));}}}
 checks.push({...spec,grid:times.length,matchedCrossings:n,direct,retro,unmatched:missing,maximumObservedTimingDifferenceSeconds:max/1000,maximumObservedRootAngularResidualDegrees:angular});}
 const out={checks,disclaimer:'Sampled bracket checks only. No bound on stationary recrossings, no claim of life-event timing accuracy; pre-specified four chart/date examples.'};fs.writeFileSync(args[1],JSON.stringify(out,null,2));console.log(out);
})().catch(e=>{console.error(e);process.exitCode=1});
