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
 global.window=global;global.swe=swe;global.sweLoaded=true;global.NODE_MODE='mean';
 const globals=`const RAD=Math.PI/180,DEG=180/Math.PI; const SIGNS=${JSON.stringify(signs)}; const PFNS=Object.fromEntries(${JSON.stringify(names)}.map(p=>[p,()=>{throw Error('Unexpected fallback')}]));
 const norm360=n=>((n%360)+360)%360,cosD=n=>Math.cos(n*RAD),sinD=n=>Math.sin(n*RAD);
 ${source.slice(source.indexOf('const AYANAMSA_TABLE ='),source.indexOf('const AYANAMSA_TABLE =')+source.slice(source.indexOf('const AYANAMSA_TABLE =')).indexOf('};')+2)}
 ${source.match(/const SWE_PDB = \{[^\n]+\};/)[0]}
 ${source.match(/const VORD = \[[^\n]+\];/)[0]}${source.match(/const VYRS = \{[^\n]+\};/)[0]}
 ${['getAyanamsa','toSid','jd','calcAscendant','tanD','divLon','isRetrograde','computeAll','computeAsc','birthJD','buildVimsh','getMoonNakLord'].map(extract).join('\n')}
 return {computeAll,computeAsc,birthJD,buildVimsh,getMoonNakLord,VYRS};`;
 const f=new Function(globals)();Object.assign(global,f);
 require('../src/core/jyotish_shared_engine.js');require('../src/core/sarvatobhadra_engine.js');require('../src/predictions/ui/sarvatobhadra_ui.js');
 const UI=global.SBC_UI,E=global.SARVATOBHADRA_ENGINE,profiles=[{name:'KP-MUM-1977',date:new Date(1977,9,7,23,45)},{name:'KP-MUM-1981',date:new Date(1981,8,18,1,20)}],out=[];
 for(const profile of profiles){
  global.BIRTH={...profile,lat:19.076,lon:72.8777,utcOff:5.5,city:'Mumbai',ayan:'lahiri',ephem:'swiss'};
  const j=f.birthJD(),native=f.computeAll(j,'lahiri',1,'swiss'),moon=f.getMoonNakLord(native.Moon.sid);
  global.VIMSH=f.buildVimsh(BIRTH.date,moon.lord,moon.elapsed,f.VYRS[moon.lord]);
  const ctx=UI.natalContext();const time=new Date('2026-12-17T18:00:00Z'),tr=UI.transitAt(time,ctx),report=UI.evaluateAt(time,ctx,{});
  assert.equal(Object.keys(tr).length,9);assert.ok(Object.values(tr).every(p=>Number.isFinite(p.sid)&&Number.isFinite(p.speed)));
  assert.equal(report.points.length,9);assert.equal(report.natalPoints.length,9);assert.ok(report.dasha.length>=3);
  assert.equal(report.status,'partial'); // name anchors are intentionally not inferred.
  assert.equal(E.nak(native.Moon.sid).name,profile.name==='KP-MUM-1977'?'Ashlesha':'Bharani');
  assert.ok(report.evidence.every(e=>e.dasha!=='unknown'));
  const times=[time,new Date(+time+21600000),new Date(+time+43200000)];
  const windows=E.windows(times.map(t=>({at:+t,evidence:UI.evaluateAt(t,ctx,{}).evidence})));
  assert.ok(windows.length>0);
  out.push({profile:profile.name,transitUTC:time.toISOString(),moon:report.moon.name,pada:report.moon.pada,dasha:report.dasha,contactCount:report.evidence.length,activeContacts:report.evidence.filter(e=>e.dasha==='active').length,windows:windows.length,pointCount:report.points.length,ephemeris:ctx.ephemeris,coverage:report.status});
 }
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT15_SBC_SWISS_INTEGRATION.json'),JSON.stringify(out,null,2)+'\n');
 console.log('AGENT 15 SBC SWISS INTEGRATION PASS — real bundled Swiss WASM + production chart and Dasha functions, two documented Mumbai profiles.');console.log(JSON.stringify(out,null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
