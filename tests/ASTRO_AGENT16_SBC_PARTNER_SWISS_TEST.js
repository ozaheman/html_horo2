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
 require('../src/core/jyotish_shared_engine.js');require('../src/core/sarvatobhadra_engine.js');require('../src/core/sarvatobhadra_refinement.js');require('../src/predictions/ui/sarvatobhadra_ui.js');

 const UI=global.SBC_UI,R=global.SBC_REFINEMENT,now=new Date('2026-12-17T18:00:00Z');
 const primary={name:'Native reference',date:new Date(1977,9,7,23,45),lat:19.076,lon:72.8777,utcOff:5.5,city:'Mumbai',ayan:'lahiri',ephem:'swiss'};
 const partner={name:'Partner reference',date:'1981-09-18',time:'01:20',lat:19.076,lon:72.8777,utcOff:5.5,city:'Mumbai',ayan:'lahiri',ephem:'swiss'};
 const activate=b=>{global.BIRTH=b;const natal=f.computeAll(f.birthJD(),b.ayan,1,b.ephem),moon=f.getMoonNakLord(natal.Moon.sid);global.VIMSH=f.buildVimsh(b.date,moon.lord,moon.elapsed,f.VYRS[moon.lord]);};
 activate(primary);const primaryTree=global.VIMSH,native=UI.natalContext(),pc=UI.partnerContext(partner);
 const nativeReport=UI.evaluateAt(now,native,{}),partnerReport=UI.evaluatePartnerAt(now,pc,{});
 assert.strictEqual(global.BIRTH,primary);assert.strictEqual(global.VIMSH,primaryTree);
 assert.equal(nativeReport.moon.name,'Ashlesha');assert.equal(partnerReport.moon.name,'Bharani');
 assert.ok(partnerReport.dasha.length>=3&&nativeReport.dasha.length>=3);assert.notEqual(nativeReport.dasha[0].lord,partnerReport.dasha[0].lord);
 assert.equal(pc.birthJD,UI.dateJD(new Date('1981-09-17T19:50:00Z')));
 assert.equal(UI.compareReports(nativeReport,partnerReport).length,8);
 assert.ok(UI.compareReports(nativeReport,partnerReport).every(x=>x.partner&&x.partner.area===x.native.area));
 assert.throws(()=>UI.partnerContext({...partner,date:'1981-02-30'}),/calendar/);
 assert.throws(()=>UI.partnerContext({...partner,utcOff:''}),/coordinates/);
 assert.throws(()=>UI.partnerContext({...partner,ayan:'tropical'}),/sidereal/);
 assert.throws(()=>UI.partnerContext({...partner,time:'25:20'}),/Invalid/);
 activate({...partner,date:new Date(1981,8,18,1,20)});
 const independent=UI.evaluateAt(now,UI.natalContext(),{});
 assert.equal(independent.moon.sid,partnerReport.moon.sid);
 assert.deepEqual(independent.dasha,partnerReport.dasha);assert.deepEqual(independent.evidence,partnerReport.evidence);
 global.BIRTH=primary;global.VIMSH=primaryTree;
 const opts={motion:'measured',abhijit:true},start=Date.now();
 const scan=await R.scanRefined({start:+now,end:+now+48*3600000,stepMs:3600000,toleranceMs:60000,evaluate:at=>{
  const a=UI.evaluateAt(new Date(at),native,opts),b=UI.evaluatePartnerAt(new Date(at),pc,opts);
  assert.equal(a.missingTransit.length,0);assert.equal(b.missingTransit.length,0);
  return [...a.evidence.map(e=>({...e,owner:'native'})),...b.evidence.map(e=>({...e,owner:'partner'}))];
 }});
 assert.ok(scan.intervals.some(x=>x.owner==='native')&&scan.intervals.some(x=>x.owner==='partner'));
 assert.ok(scan.intervals.some(x=>x.ingress||x.egress));assert.ok(scan.intervals.every(x=>[x.ingress,x.egress].filter(Boolean).every(b=>b.hi-b.lo<=60000)));
 assert.strictEqual(global.BIRTH,primary);assert.strictEqual(global.VIMSH,primaryTree);
 const output={status:'PASS',utc:now.toISOString(),native:{moon:nativeReport.moon.name,dasha:nativeReport.dasha,contacts:nativeReport.evidence.length},partner:{moon:partnerReport.moon.name,dasha:partnerReport.dasha,contacts:partnerReport.evidence.length},sampleCount:scan.sampleCount,coarseCount:scan.coarseCount,intervalCount:scan.intervals.length,refinedIntervals:scan.intervals.filter(x=>x.ingress||x.egress).length,elapsedMs:Date.now()-start,toleranceMs:60000,scope:'Production Swiss/WASM + main.js calculation functions. Declared 48-hour sampling; not browser E2E or event prediction validity.'};
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT16_SBC_PARTNER_SWISS.json'),JSON.stringify(output,null,2)+'\n');
 console.log('AGENT 16 SBC PARTNER SWISS PASS — independent D1/Dasha, no global profile mutation, both owner timelines.');console.log(JSON.stringify(output,null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
