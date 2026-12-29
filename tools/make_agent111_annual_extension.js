'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),dir=path.join(__dirname,'..'),source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8'),[fixture,input,out]=process.argv.slice(2),reports=JSON.parse(fs.readFileSync(fixture)),profiles=JSON.parse(fs.readFileSync(input)).profiles;
const names=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
function extract(name){let i=source.indexOf('function '+name+'('),c=source.indexOf('{',i),d=0,q=null,e=false;for(let k=c;k<source.length;k++){const x=source[k];if(q){if(e)e=false;else if(x==='\\')e=true;else if(x===q)q=null;continue;}if(['"',"'",'`'].includes(x)){q=x;continue;}if(x==='{')d++;if(x==='}'&&--d===0)return source.slice(i,k+1);}throw Error('missing '+name);}
(async()=>{
 const {default:SwissEph}=await import(pathToFileURL(path.join(dir,'src/core/swisseph.js')).href);const swe=new SwissEph();await swe.initSwissEph();global.window=global;global.swe=swe;global.sweLoaded=true;global.NODE_MODE='mean';
 require('../src/core/constant');require('../src/predictions/analysis/natal_house_synthesis');require('../src/predictions/analysis/kundli_report');require('../src/predictions/timing/varshaphala');const R=require('../src/predictions/analysis/a105_reverse_trace');
 const code=`const RAD=Math.PI/180,DEG=180/Math.PI;const norm360=n=>((n%360)+360)%360;const SIGNS=global.ASTRO_CONSTANTS.SIGNS;const PFNS=Object.fromEntries(${JSON.stringify(names)}.map(p=>[p,()=>{throw Error('Unexpected fallback')}]));
 ${source.slice(source.indexOf('const AYANAMSA_TABLE ='),source.indexOf('const AYANAMSA_TABLE =')+source.slice(source.indexOf('const AYANAMSA_TABLE =')).indexOf('};')+2)}
 ${source.match(/const SWE_PDB = \{[^\n]+\};/)[0]}
 ${['jd','sinD','cosD','tanD','getAyanamsa','toSid','isRetrograde','computeAll','calcAscendant','computeAsc'].map(extract).join('\n')} return {computeAll,computeAsc,jd,norm360};`;
 Object.assign(global,new Function(code)());
 for(const r of reports){
  const p=profiles.find(x=>x.name===r.name);assert.ok(p);const date=new Date(p.date+'T'+p.time+':00'),birth={...p,date,ayan:r.a99.ayan,ephem:r.a99.ephemeris},j=r.at/86400000+2440587.5;
  const natal={planets:global.computeAll(j,birth.ayan,1,birth.ephem),asc:global.computeAsc(j,birth.lat,birth.lon,birth.utcOff,birth.ayan,1)};
  assert.equal(natal.asc.sn,r.a99.asc);for(const g of names)assert.ok(Math.abs(natal.planets[g].sid-r.a99.natal[g].sid)<1e-8);
  const ctx={birth,natal,birthJD:j,cache:new Map()},years=[];
  for(let y=2026;y<=2030;y++){const v=R.yearChart(ctx,y);assert.ok(v,'Annual chart missing '+y);if(years.length)assert.ok(Math.abs(years.at(-1).end-v.start)<=1,'Return continuity '+y);assert.ok(Math.abs(v.residual)<1e-5);assert.equal(v.mudda.length,9);years.push(v);}
  const prev=r.a105Annual.years.at(-1);assert.equal(prev.year,2026);assert.equal(prev.start,years[0].start);assert.equal(prev.end,years[0].end);assert.ok(Math.abs(prev.asc-years[0].asc)<1e-8);assert.deepEqual(prev.mudda,years[0].mudda);r.a105Annual.years.push(...years.slice(1));
  console.log(r.name,years.length,'annual charts',years[0].year,years.at(-1).year,'9 exact Mudda partitions each');
 }
 fs.writeFileSync(out,JSON.stringify(reports.map(r=>({name:r.name,at:r.at,a105Annual:r.a105Annual}))));
})().catch(e=>{console.error(e);process.exit(1)});
