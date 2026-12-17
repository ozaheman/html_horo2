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
 ${['getAyanamsa','toSid','jd','calcAscendant','tanD','divLon','isRetrograde','computeAll','computeAsc','birthJD','buildVimsh','getMoonNakLord','getKPLords','hitBirthKey'].map(extract).join('\n')}
 return {computeAll,computeAsc,birthJD,buildVimsh,getMoonNakLord,VYRS,getAyanamsa,getKPLords};`;
 const f=new Function(globals)();Object.assign(global,f);

 require('../src/core/sarvatobhadra_engine.js');require('../src/predictions/ui/sarvatobhadra_ui.js');
 const E=require('../src/predictions/analysis/hit_astrology.js'),UI=require('../src/predictions/ui/hit_astrology_ui.js');
 const birth={name:'Native reference',date:new Date(1977,9,7,23,45),lat:19.076,lon:72.8777,utcOff:5.5,city:'Mumbai',ayan:'lahiri',ephem:'swiss',useComputed:true};
 global.BIRTH=birth;
 const natal=f.computeAll(f.birthJD(),birth.ayan,1,birth.ephem),moon=f.getMoonNakLord(natal.Moon.sid);
 global.VIMSH=f.buildVimsh(birth.date,moon.lord,moon.elapsed,f.VYRS[moon.lord]);const savedTree=global.VIMSH;
 // Production HIT context, with real D1 provider; displayed chart intentionally incompatible.
 global.BIRTH_ASC={sid:999,sn:9};global.BIRTH_PLANETS={Moon:{sid:999,house:99}};
 const displayed=global.BIRTH_PLANETS;
 const productionContext=new Function('VYRS','return ('+extract('hitNatalContext')+')')(f.VYRS);
 const c=productionContext();
 assert.equal(c.natal.Moon.sid,natal.Moon.sid);assert.notEqual(c.natal.Moon.sid,displayed.Moon.sid);
 const off=4,start=UI.parseInstant('2026-12-18T00:00',off),reports=[];
 for(let i=0;i<24;i++){
  const at=new Date(start+i*3600000),t=f.computeAll(global.SBC_UI.dateJD(at),c.birth.ayan,1,c.birth.ephem);
  const dasha=global.SBC_UI.getDasha(at,c.birth,c.tree);
  const r=E.analyze(c.natal,c.asc,t,at,{...c.meta,dasha});
  assert.equal(r.complete,true);assert.equal(r.planets.length,9);assert.equal(r.houses.length,12);assert.equal(r.areas.length,8);assert.ok(r.dasha.length>=3);
  for(const p of r.planets){assert.equal(p.transit.house,(Math.floor(p.transit.sid/30)-Math.floor(c.asc.sid/30)+12)%12+1);assert.ok(Math.abs(p.transit.sid-t[p.planet].sid)<1e-9);}
  assert.equal(r.hits.reduce((n,h)=>n+h.score,0),r.overall.score);
  reports.push(r);
 }
 assert.notEqual(reports[0].planets[1].transit.sid,reports[23].planets[1].transit.sid);
 assert.ok(E.renderSeries(reports,off).includes('24 hourly samples'));assert.ok(E.render(reports[12]).includes('Exact contact evidence'));
 assert.strictEqual(global.BIRTH,birth);assert.strictEqual(global.BIRTH_PLANETS,displayed);assert.strictEqual(global.VIMSH,savedTree);
 console.log('AGENT 19 SWISS HIT PASS '+JSON.stringify({hours:reports.length,planetSamples:reports.length*9,houseSamples:reports.length*12,areas:reports[0].areas.length,contactCounts:reports.map(x=>x.hits.length),dasha:reports[0].dasha.slice(0,3),natalAsc:reports[0].ascSign,scope:'Real bundled Swiss WASM; production D1 context; display/global state untouched. No predictive-outcome validation.'}));
})().catch(e=>{console.error(e);process.exitCode=1});
