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




 const C=require('../src/predictions/analysis/a82_event_cascade.js');
 require('../src/predictions/analysis/a62_family_travel_property.js');require('../src/predictions/analysis/a63_event_stages.js');
 require('../src/predictions/analysis/a97_unified.js');const R=require('../src/predictions/analysis/a98_event_specific.js');

 require('../src/predictions/analysis/a98_case_data.js');
 for(const name of ['a103_catalog','a106_progressive','a107_request','a103_event_finder','a108_differentiation'])require('../src/predictions/analysis/'+name+'.js');
 const D=global.AGENT108_DIFFERENTIATION,M=global.AGENT103_FINDER,prior=global.AGENT98_CASES,registry=C.catalog(),modes=['progressive','progressiveAnchor','nlLed','nlLedAnchor','full','anchor'];
 assert.equal(registry.filter(e=>!e.recordOnly).length,48);
 function chart(p){const c=ctx(p);global.BIRTH=c.birth;const s=A58.sample(c,0);assert.ok(s.chart);const tree=K.dateTree(c.at,c.natal.planets.Moon.sid),compiled=registry.map(e=>C.compile(s.chart,e));return {name:p.name,at:c.at,a89:s.chart,a82:{status:'calculated',min:tree[0].start,max:tree.at(-1).end,tree,compiled}};}
 const rmap=new Map(prior.people.map(p=>[p.id,chart(p)]));
 function midnight(date,zone){const a=Date.parse(date+'T00:00:00Z'),f=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});let t=a;for(let i=0;i<4;i++){const parts=Object.fromEntries(f.formatToParts(new Date(t)).map(x=>[x.type,x.value])),wall=Date.UTC(+parts.year,+parts.month-1,+parts.day,+parts.hour,+parts.minute,+parts.second);t+=a-wall;}return t;}
 const shift=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*86400000).toISOString().slice(0,10),rows=[];
 for(const ev of prior.events){const r=rmap.get(ev.pid),e=M.intents(r).find(x=>x.id===ev.route),ls=M.compileLanes(r,e),l=ls[global.AGENT106_PROGRESSIVE.defaultLane(e,ls)];const plan=D.config(r,e,l);assert.ok(plan);for(let n=-7;n<=7;n++){const date=shift(ev.date,n),kind=n===0?(ev.alternates?'date-conflicted':'event'):'nearby',a=midnight(date,ev.tz),b=midnight(shift(date,1),ev.tz);for(const mode of modes){const z=D.range(r,plan,a,b,'SD',mode,a),j=z.joint;assert.ok(Math.abs(Object.values(j).reduce((s,x)=>s+x,0)-(b-a))<1);const matched=j.selectedOnly+j.overlap+j.unresolved>0?true:j.unknown>0?null:false,isolated=j.selectedOnly>0,overlap=j.overlap>0;rows.push({person:r.name,route:e.id,date,kind,mode,geometry:l.label,source:ev.source,basis:ev.basis,matched,isolated,overlap,joint:j,comparators:z.comparators});}}}
 const stats=a=>({n:a.length,known:a.filter(x=>x.matched!==null).length,matched:a.filter(x=>x.matched===true).length,isolated:a.filter(x=>x.isolated).length,overlap:a.filter(x=>x.overlap).length});
 const summary=Object.fromEntries(modes.map(m=>{const a=rows.filter(x=>x.mode===m);return [m,{events:stats(a.filter(x=>x.kind==='event')),conflicted:stats(a.filter(x=>x.kind==='date-conflicted')),nearby:stats(a.filter(x=>x.kind==='nearby'))}];}));
 const out={version:'108.0',policy:'Reanalysis of the already inspected Agent98 six-event cohort on four people, fixed original/default geometries, same SD depth and civil-day timezone. Five unconflicted event-days; one date-conflicted case excluded from event totals. Six timing pathways compared; no new independent cases, no tuning and no event-free controls. Nearby +/-7 dates are unverified comparison dates, not negatives. Day can contain both selected-only and overlap instants.',summary,rows:rows.filter(x=>x.kind!=='nearby'),people:prior.people,events:prior.events};
 fs.writeFileSync(path.join(dir,'src/predictions/analysis/a108_pilot.js'),'(function(root){root.AGENT108_PILOT=Object.freeze('+JSON.stringify(out).replace(/</g,'\\u003c')+');})(typeof window!=="undefined"?window:globalThis);\n');
 console.log(JSON.stringify(summary));console.log('PASS reanalysis of fixed source cohort, same civil days, no new controls');
})().catch(e=>{console.error(e);process.exitCode=1});
