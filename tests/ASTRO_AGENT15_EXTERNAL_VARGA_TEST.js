'use strict';
// Diagnostic, not an acceptance gate for an incomplete public sample.
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{pathToFileURL}=require('url');
const dir=path.resolve(__dirname,'..'),source=JSON.parse(fs.readFileSync(path.join(dir,'docs/validation/ASTRO_AGENT13_REFERENCE_FIXTURES.json'),'utf8')).fixtures.find(x=>x.id==='ASTRORASA-1985-EXAMPLE');
const signs=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const norm=n=>((n%360)+360)%360, sign=n=>signs[Math.floor(norm(n)/30)];
// Use production divLon to compare the external table with app convention.
const code=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
function extractFunction(name){const start=code.indexOf('function '+name+'(');const brace=code.indexOf('{',start);let depth=0,quote=null,esc=false;for(let i=brace;i<code.length;i++){const c=code[i];if(quote){if(esc)esc=false;else if(c==='\\')esc=true;else if(c===quote)quote=null;continue;}if(['"',"'","`"].includes(c)){quote=c;continue;}if(c==='{')depth++;if(c==='}'&&--depth===0)return code.slice(start,i+1);}throw Error('Function not found');}
const divLon=new Function('norm360',extractFunction('divLon')+';return divLon;')(norm);
(async()=>{
 assert.ok(source&&source.status==='partial_metadata');assert.equal(source.calculation.node_mode,null);assert.equal(source.calculation.ephemeris,null);
 const names=Object.keys(source.d1_longitudes),sourceInternal=[];
 for(const d of [7,9,10])for(const p of names){
  const expected=source.placements['D'+d][p],actual=sign(divLon(source.d1_longitudes[p],d));
  sourceInternal.push({division:d,planet:p,source:expected,fromPrintedD1:actual,match:actual===expected});
 }
 const {default:SwissEph}=await import(pathToFileURL(path.join(dir,'src/core/swisseph.js')).href);
 const swe=new SwissEph();await swe.initSwissEph();const jd=swe.julday(1985,6,15,9),ayan=23.85709235+((jd-2451545)/36525)*50.2879*100/3600;
 const ids={Sun:0,Moon:1,Mercury:2,Venus:3,Mars:4,Jupiter:5,Saturn:6,Rahu:10,Ketu:10};
 const rows=[];
 for(const mode of ['mean','true']){
  for(const p of names){
   const pid=['Rahu','Ketu'].includes(p)?(mode==='true'?11:10):ids[p];
   const v=swe.calc_ut(jd,pid,swe.SEFLG_SWIEPH),sid=norm(v[0]-ayan+(p==='Ketu'?180:0));
   const computed={D1:sign(sid),D7:sign(divLon(sid,7)),D9:sign(divLon(sid,9)),D10:sign(divLon(sid,10))};
   const ref=Object.fromEntries([1,7,9,10].map(d=>['D'+d,source.placements['D'+d][p]]));
   rows.push({mode,planet:p,computed,reference:ref,matches:Object.keys(computed).filter(k=>computed[k]===ref[k])});
  }
 }
 const diagnostic={status:'NOT_ACCEPTED_INCOMPLETE_SOURCE_CONVENTIONS',source:source.id,sourceMetadata:source.calculation,birth:source.birth,jd,appAyanamsa:ayan,internalPlacementsMatched:sourceInternal.filter(x=>x.match).length,internalPlacementCount:sourceInternal.length,sourceInternal,appComparison:rows,appMatchCounts:Object.fromEntries(['mean','true'].map(m=>[m,rows.filter(r=>r.mode===m).reduce((n,r)=>n+r.matches.length,0)])),note:'Comparisons under explicitly assumed application Lahiri and both node variants are for diagnosis only; not independent agreement or acceptance. Public sample may be illustrative rather than astronomical.'};
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT15_EXTERNAL_VARGA_DIAGNOSTIC.json'),JSON.stringify(diagnostic,null,2)+'\n');
 assert.equal(sourceInternal.length,27);assert.equal(rows.length,18);
 console.log('AGENT 15 EXTERNAL VARGA INTAKE: 27 source placements; printed-D1 consistency under app conventions '+diagnostic.internalPlacementsMatched+'/27; Swiss diagnostic matches (D1/D7/D9/D10) '+JSON.stringify(diagnostic.appMatchCounts)+' /36 each. Source settings incomplete; not accepted.');
})().catch(e=>{console.error(e);process.exitCode=1;});
