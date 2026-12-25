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
 const input=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),fixture=JSON.parse(fs.readFileSync(process.argv[3],'utf8')),archive=JSON.parse(fs.readFileSync(path.join(dir,'docs/validation/ASTRO_AGENT60_EVENT_RESULTS.json'),'utf8'));
 require('../src/predictions/analysis/a62_family_travel_property.js');require('../src/predictions/analysis/a63_event_stages.js');
 const win={start:Date.parse(input.start),end:Date.parse(input.end)},profiles=[];
 for(let i=0;i<input.profiles.length;i++){
  const p=input.profiles[i],parts=p.date.split('-').map(Number),hm=p.time.split(':').map(Number),birth={...p,date:new Date(parts[0],parts[1]-1,parts[2],hm[0],hm[1]),ayan:'lahiri',ephem:'swiss'},at=Date.UTC(parts[0],parts[1]-1,parts[2],hm[0],hm[1])-birth.utcOff*3600000;
  const j=at/86400000+2440587.5,natal={asc:f.computeAsc(j,birth.lat,birth.lon,birth.utcOff,birth.ayan,1),planets:f.computeAll(j,birth.ayan,1,'swiss')};
  const kpData=K.kpData(natal,birth),prof=Object.fromEntries(names.map(g=>[g,K.planetKpProfile(g,kpData)]));
  const ctx={birth,at,natal,kpData,profiles:prof},samples=A60.OFF.map(m=>A58.sample(ctx,m));
  assert.ok(samples.every(s=>s.chart&&s.intervals.length),JSON.stringify(samples.filter(s=>!s.chart)));
  const life=fixture[i===0?'a':'b'];assert.equal(life.at,at);
  const base=samples.find(x=>x.minutes===0),actual=base.intervals.filter(w=>w.end>win.start&&w.start<win.end),prior=life.intervals.filter(w=>w.end>win.start&&w.start<win.end);
  assert.equal(actual.length,prior.length);for(let k=0;k<actual.length;k++){assert.deepEqual([actual[k].md,actual[k].ad,actual[k].pd],[prior[k].md,prior[k].ad,prior[k].pd]);assert.ok(Math.abs(actual[k].start-prior[k].start)<2&&Math.abs(actual[k].end-prior[k].end)<2);}
  const rows=A61.calculate({name:p.name,life,samples},win,undefined,archive);
  profiles.push({name:p.name,birth:p.date+' '+p.time+' '+p.city,at,moon:natal.planets.Moon.sid,asc:natal.asc.sid,rows,periods:actual.map(w=>({...w,start:Math.max(win.start,w.start),end:Math.min(win.end,w.end)}))});
  console.log(p.name,'Swiss chart',natal.asc.sign,'periods',actual.length,'rows',rows.length, 'active',A61.shortlist(rows,{limit:10000}).length,'two-layer',rows.filter(r=>r.tone==='two-layer supportive').length);
 }
 const data={version:'Agent63.1',policy:A61.policy,window:win,profiles,rows:profiles.flatMap(p=>p.rows),joint:A61.joint(profiles[0].rows,profiles[1].rows),note:'Private reference birth charts; dates are symbolic period boundaries, not predicted event dates. No personal outcome data was used.'};
 fs.writeFileSync(process.argv[4],JSON.stringify(data));console.log('joint',data.joint.length,'both',data.joint.filter(x=>x.tone==='both two-layer supportive').length);console.log('AGENT63 SWISS TIMELINE PASS');
})().catch(e=>{console.error(e);process.exitCode=1});
