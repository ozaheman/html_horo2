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
 const args=process.argv.slice(2),input=JSON.parse(fs.readFileSync(args[0],'utf8')),prev=JSON.parse(fs.readFileSync(args[1],'utf8')),from=Date.parse(input.start),to=Date.parse(input.end),step=3600000,points=Math.round((to-from)/step)+1;
 const profiles=input.profiles.map(p=>{const parts=p.date.split('-').map(Number),hm=p.time.split(':').map(Number),birth={...p,date:new Date(parts[0],parts[1]-1,parts[2],hm[0],hm[1]),ayan:'lahiri',ephem:'swiss'},at=Date.UTC(parts[0],parts[1]-1,parts[2],hm[0],hm[1])-birth.utcOff*3600000,j=at/86400000+2440587.5,natal={asc:f.computeAsc(j,birth.lat,birth.lon,birth.utcOff,birth.ayan,1),planets:f.computeAll(j,birth.ayan,1,'swiss')},kp=K.kpData(natal,birth);assert.equal(kp.cusps.length,12);assert.ok(kp.cusps.every(Number.isFinite));return {name:p.name,asc:natal.asc.sid,planets:Object.fromEntries(names.map(g=>[g,natal.planets[g].sid])),cusps:kp.cusps};});
 const pid={Sun:0,Moon:1,Mars:4,Mercury:2,Jupiter:5,Venus:3,Saturn:6,Rahu:10,Ketu:10};
 const norm=x=>(x%360+360)%360,at=stamp=>{const j=stamp/86400000+2440587.5,a=f.getAyanamsa(j,'lahiri');let node;return names.map(g=>{if(g==='Ketu')return norm(node+180);const x=norm(swe.calc_ut(j,pid[g],swe.SEFLG_SWIEPH)[0]-a);if(g==='Rahu')node=x;return x;});};
 const buf=Buffer.alloc(points*names.length*4);let max=0,checks=0;
 for(let i=0;i<points;i++){const t=from+i*step,lon=at(t);for(let g=0;g<names.length;g++){assert.ok(Number.isFinite(lon[g]));buf.writeUInt32LE(Math.round(lon[g]*1000000)%360000000,(i*names.length+g)*4);}
 if(i%240===0||i===points-1){const p=f.computeAll(t/86400000+2440587.5,'lahiri',1,'swiss');for(let g=0;g<names.length;g++){let diff=Math.abs(norm(lon[g]-p[names[g]].sid+180)-180);max=Math.max(max,diff);assert.ok(diff<1e-7);}checks++;}
 }
 let daily=0;for(const s of prev.samples){const i=(s.at-from)/step;if(!Number.isInteger(i)||i<0||i>=points)continue;for(let g=0;g<names.length;g++)assert.ok(Math.abs(norm(buf.readUInt32LE((i*names.length+g)*4)/1e6-s.planets[names[g]].sid+180)-180)<.0000011);daily++;}
 // Test the midpoint interpolation independently on off-grid ephemeris queries.
 const errors=Object.fromEntries(names.map(g=>[g,0]));let midpointChecks=0;
 for(let i=0;i<points-1;i+=127){for(const frac of [.25,.5,.75]){const actual=at(from+(i+frac)*step);for(let g=0;g<names.length;g++){const x=buf.readUInt32LE((i*names.length+g)*4)/1e6,y=buf.readUInt32LE(((i+1)*names.length+g)*4)/1e6,pred=norm(x+frac*(norm(y-x+180)-180));errors[names[g]]=Math.max(errors[names[g]],Math.abs(norm(pred-actual[g]+180)-180));}midpointChecks++;}}
 const result={version:'66.1',start:from,end:to,step,points,names,profiles,ayan:'lahiri',node:'mean',data:buf.toString('base64'),verification:{productionGridChecks:checks,maximumProductionDifferenceDegrees:max,agent65NoonChecks:daily,offGridChecks:midpointChecks,observedInterpolationMaxErrorDegrees:errors,note:'Sampled check, not a global error bound; interpolation may miss sub-hour stationary recrossings.'}};
 fs.writeFileSync(args[2],JSON.stringify(result));console.log('Swiss hourly',points,'production comparisons',checks,'Agent65 noon',daily,'interpolation checks',midpointChecks,errors);
})().catch(e=>{console.error(e);process.exitCode=1});
