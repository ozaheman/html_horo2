'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),{performance}=require('perf_hooks'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8'),baseline=require('./fixtures/agent19_performance_baseline.json');
function extract(name){let i=source.indexOf('function '+name+'('),b=source.indexOf('{',i),d=0,q=null,e=false;
 for(let k=b;k<source.length;k++){const c=source[k];if(q){if(e)e=false;else if(c==='\\')e=true;else if(c===q)q=null;continue;}if(['"',"'","`"].includes(c)){q=c;continue;}if(c==='{')d++;if(c==='}'&&--d===0)return source.slice(i,k+1);}
 throw Error('missing '+name);}
const names=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu','Uranus','Neptune','Pluto'],signs=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const median=values=>values.slice().sort((a,b)=>a-b)[Math.floor(values.length/2)];
function bench(fn,n=5){const times=[];let result;for(let i=0;i<n;i++){const start=performance.now();result=fn(i);times.push(performance.now()-start);}return {ms:+median(times).toFixed(3),result};}
const divs=[1,2,3,4,7,9,10,12,16,20,24,27,30,40,45,60];
(async()=>{
 const {default:SwissEph}=await import(pathToFileURL(path.join(dir,'src/core/swisseph.js')).href);
 const swe=new SwissEph();await swe.initSwissEph();global.window=global;global.swe=swe;global.sweLoaded=true;global.NODE_MODE='mean';global.BIRTH={ephem:'swiss'};
 const original=swe.calc_ut.bind(swe);let calls=0;swe.calc_ut=(...a)=>{calls++;return original(...a);};
 function helper(old){
  const globals=`const RAD=Math.PI/180,DEG=180/Math.PI; const SIGNS=${JSON.stringify(signs)}; const PFNS=Object.fromEntries(${JSON.stringify(names)}.map((p,i)=>[p,(jd)=>(i*30+jd)%360]));const marsLon=PFNS.Mars,mercuryLon=PFNS.Mercury,jupiterLon=PFNS.Jupiter,venusLon=PFNS.Venus,saturnLon=PFNS.Saturn;
  const norm360=n=>((n%360)+360)%360,cosD=n=>Math.cos(n*RAD),sinD=n=>Math.sin(n*RAD);
  ${source.slice(source.indexOf('const AYANAMSA_TABLE ='),source.indexOf('const AYANAMSA_TABLE =')+source.slice(source.indexOf('const AYANAMSA_TABLE =')).indexOf('};')+2)}
  ${source.match(/const SWE_PDB = \{[^\n]+\};/)[0]}${source.match(/const VORD = \[[^\n]+\];/)[0]}${source.match(/const VYRS = \{[^\n]+\};/)[0]}
  ${['getAyanamsa','toSid','jd','calcAscendant','tanD','divLon','isRetrograde','computeAsc','getMoonNakLord'].map(extract).join('\n')}
  ${old?baseline.computeAll:extract('computeAll')}
  ${old?baseline.buildVimsh:extract('buildVimsh')}
  return {computeAll,computeAsc,buildVimsh,getMoonNakLord,VYRS};`;
  return new Function(globals)();
 }
 const old=helper(true),fast=helper(false),j=2443424.260416667,birth=new Date(1977,9,7,23,45);
 const measureChart=(f)=>{calls=0;if(f.computeAll._rawCache)f.computeAll._rawCache.entries.clear();const r=divs.map(v=>f.computeAll(j,'lahiri',v,'swiss'));return {r,calls};};
 const oldChart=bench(()=>measureChart(old)),newChart=bench(()=>measureChart(fast));
 assert.deepEqual(newChart.result.r,oldChart.result.r);assert.equal(oldChart.result.calls,newChart.result.calls*16);
 for(const mode of ['mean','true'])for(const ayan of ['lahiri','raman','krishnamurti'])for(const jd of [j,j+10000.25]){
  global.NODE_MODE=mode;for(const v of [1,9,30,60])assert.deepEqual(fast.computeAll(jd,ayan,v,'swiss'),old.computeAll(jd,ayan,v,'swiss'));
 }
 global.NODE_MODE='mean';
 const clone=fast.computeAll(j,'lahiri',1,'swiss');clone.Moon.sid=999;assert.notEqual(fast.computeAll(j,'lahiri',1,'swiss').Moon.sid,999);
 global.sweLoaded=false;assert.deepEqual(fast.computeAll(j,'lahiri',1,'swiss'),old.computeAll(j,'lahiri',1,'swiss'));global.sweLoaded=true;
 const info=old.getMoonNakLord(oldChart.result.r[0].Moon.sid),args=[birth,info.lord,info.elapsed,old.VYRS[info.lord]];
 const oldD=bench(()=>old.buildVimsh(...args),5),newD=bench(()=>fast.buildVimsh(...args),5);
 assert.equal(typeof Object.getOwnPropertyDescriptor(newD.result[0],'subs').get,'function');
 const walk=(tree,date)=>{let rows=[],list=tree;while(list&&list.length){const r=list.find(d=>date>=d.start&&date<d.end);if(!r)break;rows.push([r.lord,+r.start,+r.end]);list=r.subs;}return rows;};
 for(let year=1978;year<=2085;year+=1)assert.deepEqual(walk(newD.result,new Date(year,4,16)),walk(oldD.result,new Date(year,4,16)));
 // Fully materialized legacy and optimized trees must be byte-identical including clipped initial MD, all nested bounds and rounding.
 const oldJSON=JSON.stringify(oldD.result),newJSON=JSON.stringify(newD.result);assert.equal(newJSON,oldJSON);
 const html=fs.readFileSync(path.join(dir,'index.html'),'utf8').replace(/<!--[\s\S]*?-->/g,'');
 const scripts=[...html.matchAll(/<script\s+src="([^"]+)"/g)].map(m=>m[1].split('?')[0]).filter(p=>p.startsWith('./'));
 const bytes=scripts.reduce((n,p)=>n+fs.statSync(path.join(dir,p)).size,0);assert.ok(bytes<baseline.initialScriptBytes*.25);
 // Source script reduction is a byte measurement, not page-load time.
 const out={status:'PASS',scope:'Node + bundled real Swiss WASM; median wall time, not browser UI latency.',initialScripts:{before:baseline.initialScriptCount,after:scripts.length,beforeBytes:baseline.initialScriptBytes,afterBytes:bytes},varga16:{beforeMs:oldChart.ms,afterMs:newChart.ms,beforeCalls:oldChart.result.calls,afterCalls:newChart.result.calls,exactEqual:true},dashaTree:{beforeMs:oldD.ms,afterMs:newD.ms,fullyMaterializedExact:true,serializedBytes:Buffer.byteLength(oldJSON),activePathYears:108}};
 fs.writeFileSync(path.join(dir,'ASTRO_AGENT20_PERFORMANCE_RESULTS.json'),JSON.stringify(out,null,2)+'\n');console.log('AGENT 20 PERFORMANCE PASS',JSON.stringify(out));
})().catch(e=>{console.error(e);process.exitCode=1});
