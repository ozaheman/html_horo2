'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),outDir=process.env.A112_OUTPUT||path.join(dir,'docs','agent112','recomputed');fs.mkdirSync(outDir,{recursive:true});const source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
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
 const natal=(p,shift=0)=>{const parts=p.date.split('-').map(Number),hm=p.time.split(':').map(Number),birth={...p,date:new Date(parts[0],parts[1]-1,parts[2],hm[0],hm[1]),ayan:p.ayan||'lahiri',ephem:'swiss'},at=Date.UTC(parts[0],parts[1]-1,parts[2],hm[0],hm[1])-birth.utcOff*3600000+shift*60000,j=at/86400000+2440587.5;return {birth,at,natal:{asc:f.computeAsc(j,birth.lat,birth.lon,birth.utcOff,birth.ayan,1),planets:f.computeAll(j,birth.ayan,1,'swiss')}};};
 function ctx(p){const c=natal(p);c.kpData=K.kpData(c.natal,c.birth);c.profiles=Object.fromEntries(names.map(g=>[g,K.planetKpProfile(g,c.kpData)]));return c;}
 const trans=(at,ayan='lahiri')=>{const z=f.computeAll(at/86400000+2440587.5,ayan,1,'swiss');return Object.fromEntries(names.map(g=>[g,{sid:z[g].sid,retro:z[g].retro}]));};




 const C=require('../src/predictions/analysis/a82_event_cascade.js');
 require('../src/predictions/analysis/a62_family_travel_property.js');require('../src/predictions/analysis/a63_event_stages.js');
 require('../src/predictions/analysis/a97_unified.js');const R=require('../src/predictions/analysis/a98_event_specific.js');

 require('../src/predictions/analysis/a98_case_data.js');
 for(const name of ['a103_catalog','a106_progressive','a107_request','a103_event_finder','a108_differentiation'])require('../src/predictions/analysis/'+name+'.js');



 const S=require('../src/predictions/analysis/a110_score.js'),A=require('../src/predictions/analysis/a111_calibration.js'),AV=require('../src/predictions/analysis/a99_ashtakavarga.js'),M=global.AGENT103_FINDER,registry=C.catalog();
 require('../src/predictions/analysis/natal_house_synthesis');require('../src/predictions/timing/varshaphala');require('../src/predictions/analysis/a105_reverse_trace');const R105=global.AGENT105_REVERSE;
 const data=JSON.parse(fs.readFileSync(path.join(dir,'src/predictions/analysis/a111_case_registry.json'))),crypto=require('crypto'),hash=x=>crypto.createHash('sha256').update(x).digest('hex'),digest=hash(JSON.stringify(data)),ruleDigest=hash(fs.readFileSync(path.join(dir,'src/predictions/analysis/a111_calibration.js')));
 function chart(p){const c=ctx(p);global.BIRTH=c.birth;const s=A58.sample(c,0);assert.ok(s.chart);for(const g of names){const q=s.chart.planets[g],v=c.profiles[g];for(const k of ['combined','starHouses','subHouses','sslHouses'])assert.deepEqual(q[k],v[k]);}const tree=K.dateTree(c.at,c.natal.planets.Moon.sid),compiled=registry.map(e=>C.compile(s.chart,e)),a99=AV.capture(c.natal);assert.equal(a99.status,'calculated');Object.assign(a99,{ayan:p.ayan||'lahiri',nodeMode:'mean',ephemeris:'swiss'});const r={name:p.name,at:c.at,a89:s.chart,a99,bnn:{positions:Object.fromEntries(names.map(g=>[g,{sign:Math.floor(c.natal.planets[g].sid/30)}]))},a82:{status:'calculated',min:tree[0].start,max:tree.at(-1).end,tree,compiled,evidence:{profile:{v:X.profile(c.natal)}}}};R105.capture(r,c.natal,c.birth,c.at);return r;}
 function wall(date,zone,h=0){const a=Date.parse(date+'T00:00:00Z')+h*3600000,fmt=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});let t=a;for(let i=0;i<4;i++){const q=Object.fromEntries(fmt.formatToParts(new Date(t)).map(x=>[x.type,x.value])),u=Date.UTC(+q.year,+q.month-1,+q.day,+q.hour,+q.minute,+q.second);t+=a-u;}return t;}
 const shift=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
 function geometry(r,ev){const e=M.intents(r).find(x=>x.id===ev.route),ls=M.compileLanes(r,e),l=ev.geometry?ls.find(x=>x.c.route.id===ev.geometry):ls[global.AGENT106_PROGRESSIVE.defaultLane(e,ls)];assert.ok(l);return [e,l];}
 function sample(r,e,l,d,zone){const a=wall(d,zone),t=wall(d,zone,12),b=wall(shift(d,1),zone),av=AV.point(r.a99,t,trans(t),'Swiss Lahiri, exact source-local noon'),x=A.observe(r,e,l,t,'SD',av,true);assert.ok(x);const full=S.range(r,l.c,a,b,'SD');return {date:d,at:t,methods:x.methods,weights:Object.fromEntries(Object.entries(x.weights).map(([k,v])=>[k,v.score])),natal:Object.fromEntries(Object.entries(x.weights).map(([k,v])=>[k,v.natal])),layerScores:x.layerScores,cross:x.cross,period:x.lords,prodDay:C.partitions(r.a82.tree,a,b).some(w=>S.evaluate(l.c,w,'SD')?.production===true),researchDay:full.windows.length>0};}



 const people=[{name:'A',date:'1977-10-07',time:'23:45',utcOff:5.5,lat:19.076,lon:72.8777,city:'Mumbai'},{name:'B',date:'1981-09-18',time:'01:20',utcOff:5.5,lat:19.076,lon:72.8777,city:'Mumbai'}];
 const mod=x=>(x%12+12)%12,sign=x=>Math.floor(x/30),house=(s,a)=>mod(s-a)+1,drishti=(g,s)=>[s,...({Jupiter:[4,6,8],Saturn:[2,6,9],Venus:[6]}[g]||[]).map(x=>mod(s+x))],aspect=(g,s,t)=>drishti(g,s).includes(t),ja=(a,b)=>a!==b&&(a%3===2?b%3===2:a%3===0?b%3===1&&b!==mod(a+1):b%3===0&&b!==mod(a-1));
 const sbc=global.SARVATOBHADRA_ENGINE;
 function setup(p){const c=ctx(p),r=chart(p),[e,l]=geometry(r,{route:'marriage'}),v=X.profile(c.natal),a=v.charts[1],b=v.charts[9],dk=[...v.k.ranks].at(-1).planet;return {p,c,r,e,l,a,b,dk,l7:V.L[mod(a.asc+6)],l9:V.L[mod(b.asc+6)]};}
 const setups=people.map(setup);
 function position(t){const z=f.computeAll(t/86400000+2440587.5,'lahiri',1,'swiss'),a=trans(t-300000),b=trans(t+300000);for(const g of names)z[g].speed=(((b[g].sid-a[g].sid+540)%360)-180)*144;return z;}
 function evalOne(q,t,raw){
  const {r,e,l,a,b,dk,l7,l9,c}=q, w=C.active(r.a82.tree,t);if(!w)return null;
  const kp=Object.fromEntries(['NL','SL','SSL'].map(k=>[k,A.chain(l.c,w,'SD',k)?.match===true]));
  const strict=S.evaluate(l.c,w,'SD')?.production===true, kpAny=Object.values(kp).some(Boolean);
  const z=Object.fromEntries(names.map(g=>[g,sign(raw[g].sid)])),d=Object.fromEntries(names.map(g=>[g,V.segment(raw[g].sid,9).sign]));
  const targets=[a.planets.Venus,a.planets[l7],a.planets[dk]],j=drishti('Jupiter',z.Jupiter),sa=drishti('Saturn',z.Saturn),both=j.filter(s=>sa.includes(s));
  const strictDouble=both.some(s=>[2,7,11].includes(house(s,a.asc))),extendedDouble=both.some(s=>targets.includes(s));
  const venusJupiter=aspect('Jupiter',z.Jupiter,a.planets.Venus),dkActive=['Jupiter','Saturn'].some(g=>aspect(g,z[g],a.planets[dk]))||z.Venus===a.planets[dk]||ja(z.Venus,a.planets[dk]);
  const lordActive=['Jupiter','Saturn'].some(g=>aspect(g,z[g],a.planets[l7]));
  const venusTransit=z.Venus===a.planets.Venus||ja(z.Venus,a.planets.Venus);
  const d9Jupiter=aspect('Jupiter',d.Jupiter,mod(b.asc+6))||aspect('Jupiter',d.Jupiter,b.planets[l9]);
  const d9Venus=d.Venus===b.planets.Venus||aspect('Venus',d.Venus,b.planets[dk])||ja(d.Venus,b.planets[dk])||ja(d.Venus,b.planets[l9]);
  const nodes=z.Rahu===mod(a.asc+6)||z.Ketu===mod(a.asc+6);
  const av=AV.rows(r.a99,AV.point(r.a99,t,raw,'Swiss exact sample')).filter(x=>['Jupiter','Saturn','Venus'].includes(x.g));
  const relevant=av.filter(x=>x.g==='Venus'?venusTransit||d9Venus:targets.some(s=>aspect(x.g,z[x.g],s)));
  const avSupport=relevant.some(x=>x.transit.points>=5&&x.transit.kakshaBindu===true),avFriction=relevant.some(x=>x.transit.points<=3);
  const dasha=['MD','AD','PD','SD'].map((level,i)=>({level,lord:w[['md','ad','pd','sd'][i]]}));
  const sc=sbc.evaluate({natal:c.natal.planets,asc:c.natal.asc,transits:raw,dasha,options:{nature:'rau',motion:'rau',abhijit:true}});
  const anchors=sc.evidence.filter(x=>x.mechanism==='Vedha'&&/^(Janma Nakshatra|Rashi|Tithi)/.test(x.target)),sbcSupport=anchors.some(x=>x.nature==='supportive'),sbcFriction=anchors.some(x=>x.nature==='challenging'),sbcProtected=!anchors.some(x=>x.nature==='challenging'&&/^(Janma Nakshatra|Rashi)/.test(x.target))&&!sc.evidence.some(x=>x.mechanism==='Latta');
  const flags={strictDouble,extendedDouble,venusJupiter,dkActive,lordActive,venusTransit,d9Jupiter,d9Venus,nodes,avSupport,sbcSupport,sbcProtected};
  // No probabilities. Correlated flags are grouped rather than added individually.
  const groups={geometry:venusJupiter&&dkActive&&lordActive,navamsa:d9Jupiter||d9Venus,slowTransit:strictDouble||extendedDouble||nodes,av:avSupport,sbc:sbcSupport&&sbcProtected};
  return {strict,kp,kpAny,flags,groups,groupCount:Object.values(groups).filter(Boolean).length,avFriction,sbcFriction,lords:dasha.map(x=>x.lord)};
 }
 const start=Date.parse('1999-09-18T15:00:00+05:30'),end=Date.parse('2026-12-29T15:00:00+05:30'),day=86400000,actual=Date.parse('2010-11-18T15:00:00+05:30'),rows=[];
 function date(t){return new Date(t).toISOString().slice(0,10)}
 function pair(t){
  const raw=position(t),a=evalOne(setups[0],t,raw),b=evalOne(setups[1],t,raw);
  const kp=a.kpAny&&b.kpAny,slssl=a.kp.SSL&&b.kp.SL,geometry=a.groups.geometry&&b.groups.geometry,navamsa=a.groups.navamsa&&b.groups.navamsa,slow=a.groups.slowTransit&&b.groups.slowTransit,av=a.groups.av&&b.groups.av,protectedOK=a.flags.sbcProtected&&b.flags.sbcProtected,sbc=a.groups.sbc&&b.groups.sbc;
  return {date:date(t),t,a,b,strict:a.strict&&b.strict,kp,slssl,geometry,navamsa,slow,av,protected:protectedOK,sbc,total:a.groupCount+b.groupCount};
 }
 // All calendar days, not exclusively favourable dates.
 for(let t=start;t<=end;t+=day){rows.push(pair(t));if(rows.length%1000===0)console.log('days',rows.length)}
 const stages={all:r=>true,strict:r=>r.strict,kp:r=>r.kp,geometry:r=>r.kp&&r.geometry,navamsa:r=>r.kp&&r.geometry&&r.navamsa,slow:r=>r.kp&&r.geometry&&r.navamsa&&r.slow,av:r=>r.kp&&r.geometry&&r.navamsa&&r.slow&&r.av,protected:r=>r.kp&&r.geometry&&r.navamsa&&r.slow&&r.av&&r.protected,sbc:r=>r.kp&&r.geometry&&r.navamsa&&r.slow&&r.av&&r.sbc,posthocLayer:r=>r.slssl&&r.geometry&&r.navamsa&&r.slow&&r.av};
 const act=rows.find(r=>r.t===actual);
 const tally=arr=>Object.fromEntries(Object.entries(stages).map(([k,f])=>[k,{n:arr.filter(f).length,hit: f(act)}]));
 const cand=rows.filter(stages.slow),best=cand.filter(x=>x.total>act.total),equal=cand.filter(x=>x.total===act.total);
 function windows(arr){const a=[];for(const x of arr){const l=a.at(-1);if(l&&x.t===l.end+day){l.end=x.t;l.n++;}else a.push({start:x.t,end:x.t,n:1});}return a.map(x=>({start:date(x.start),end:date(x.end),days:x.n}))}
 const caseRegistry=require('../src/predictions/analysis/a111_case_registry.json');
 const cases=[];
 for(const p of caseRegistry.cases.filter(p=>p.event.route==='marriage')){
  const q=setup(p),t=wall(p.event.date,p.event.zone,12);
  const observations=Array.from({length:61},(_,i)=>{const at=wall(shift(p.event.date,i-30),p.event.zone,12);return evalOne(q,at,position(at))});
  const x=observations[30],neighbors=observations.filter((_,i)=>i!==30);
  const gates={kp:r=>r.kpAny,kg:r=>r.kpAny&&r.groups.geometry,kgn:r=>r.kpAny&&r.groups.geometry&&r.groups.navamsa,kgns:r=>r.kpAny&&r.groups.geometry&&r.groups.navamsa&&r.groups.slowTransit,kgnsa:r=>r.kpAny&&r.groups.geometry&&r.groups.navamsa&&r.groups.slowTransit&&r.groups.av,kgnsap:r=>r.kpAny&&r.groups.geometry&&r.groups.navamsa&&r.groups.slowTransit&&r.groups.av&&r.flags.sbcProtected};
  cases.push({name:p.name,date:p.event.date,actual:x,comparison:Object.fromEntries(Object.entries(gates).map(([k,f])=>[k,{hit:f(x),nearby:neighbors.filter(f).length}]))});
 }
 const report={act,whole:tally(rows),year:tally(rows.filter(r=>r.date.startsWith('2010-'))),near:tally(rows.filter(r=>Math.abs(r.t-actual)<=30*day)),rank:{candidates:cand.length,greater:best.length,equal:equal.length,score:act.total},windows:windows(cand),avWindows:windows(rows.filter(stages.av)),protectedWindows:windows(rows.filter(stages.protected)),cases};
 fs.writeFileSync(path.join(outDir,'agent112_marriage_scan.json'),JSON.stringify(report,null,2));fs.writeFileSync(path.join(outDir,'agent112_marriage_days.json'),JSON.stringify(rows));console.log(JSON.stringify(report));
})().catch(e=>{console.error(e);process.exitCode=1});
