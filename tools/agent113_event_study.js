'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),outDir=process.env.A113_OUTPUT||path.join(dir,'docs','agent113','recomputed');fs.mkdirSync(outDir,{recursive:true});const source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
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




 // User-supplied observations. No fitting and no inferred actual clock time/location.
 const profiles=[{name:'A',date:'1977-10-07',time:'23:45',utcOff:5.5,lat:19.076,lon:72.8777,city:'Mumbai'},{name:'B',date:'1981-09-18',time:'01:20',utcOff:5.5,lat:19.076,lon:72.8777,city:'Mumbai'}];
 const events=[
 {id:'civil',label:'Court marriage (civil registration)',route:'marriage',start:'2010-06-01',end:'2010-06-01',profiles:['A','B'],precision:'day',note:'Use the original marriage rule and previously published H3/7/11 example separately. No assumption about registration hour.'},
 {id:'job',label:'A — job change',route:'job_change',start:'2010-12-01',end:'2010-12-31',profiles:['A'],precision:'month',note:'Month only; no inferred day or place. Compare original role-change and H3/10/11 transfer geometries independently.'},
 {id:'car',label:'First car purchase',route:'new_vehicle',start:'2013-05-13',end:'2013-05-13',profiles:['A','B'],precision:'day',note:'A primary, B household context only, pending confirmation of purchaser. No inference of financing.'},
 {id:'child',label:'Recorded child birth / family expansion',route:'children',start:'2015-07-13',end:'2015-07-13',profiles:['A','B'],precision:'day',note:'Historical family/caregiving symbolism only. Not a fertility, pregnancy, medical or delivery forecast.'},
 {id:'wedding',label:'Wedding ceremony (prior known case)',route:'marriage',start:'2010-11-18',end:'2010-11-18',profiles:['A','B'],precision:'afternoon',note:'Previously studied, comparison only. Do not count as independent new event.'}];
 const definitions={
  marriage:{karakas:['Jupiter','Venus'],varga:[{d:9,h:[7]}],bnn:[['Jupiter','Venus'],['Venus','Mars']],cusp:7},
  job_change:{karakas:['Saturn','Mercury','Moon'],varga:[{d:10,h:[3,6,10,11,12]},{d:3,h:[3]}],bnn:[['Saturn','Moon'],['Saturn','Mercury']],cusp:10},
  new_vehicle:{karakas:['Venus','Mars','Moon'],varga:[{d:16,h:[4,9,11]},{d:9,h:[4]}],bnn:[['Venus','Moon'],['Venus','Mars']],cusp:4},
  property_purchase:{karakas:['Mars','Saturn'],varga:[{d:4,h:[4,11]},{d:16,h:[4]}],bnn:[['Venus','Mars'],['Mars','Saturn']],cusp:4},
  business_launch:{karakas:['Saturn','Mercury','Venus'],varga:[{d:10,h:[7,10,11]},{d:9,h:[7]}],bnn:[['Saturn','Mercury'],['Saturn','Venus']],cusp:7},
  children:{karakas:['Jupiter'],varga:[{d:7,h:[2,5,11]},{d:9,h:[5]}],bnn:[['Jupiter','Sun'],['Jupiter','Moon'],['Jupiter','Mercury']],cusp:5}
 };
 const day=86400000,zone='Asia/Kolkata',mod=x=>(x%12+12)%12,sign=x=>Math.floor(x/30),house=(s,a)=>mod(s-a)+1,uniq=x=>[...new Set(x)].sort((a,b)=>a-b);
 const rays=(g,s)=>[s,...({Jupiter:[4,6,8],Saturn:[2,6,9],Mars:[3,6,7],Venus:[6],Mercury:[6],Moon:[6],Sun:[6]}[g]||[]).map(x=>mod(s+x))],touch=(g,s,x)=>rays(g,s).includes(x);
 const sbc=global.SARVATOBHADRA_ENGINE;
 function position(t){const z=f.computeAll(t/86400000+2440587.5,'lahiri',1,'swiss'),a=trans(t-300000),b=trans(t+300000);for(const g of names)z[g].speed=(((b[g].sid-a[g].sid+540)%360)-180)*144;return z;}
 const setups=profiles.map(p=>{const c=ctx(p),r=chart(p),v=X.profile(c.natal),a=v.charts[1];return {p,c,r,v,a};});
 function lanes(q,ev){
   if(ev.route==='children'){
    // Historical-only copy of existing H2/5/11 contextual rule. Never register it with forward/timed engine.
    const e={...A60.CATALOG.children,recordOnly:false,label:'Historical family theme',vargas:[1,7,9],karakas:['Jupiter']};
    return [{label:'Historical-only H2/5/11 family theme',c:C.compile(q.r.a89,e),recordOnly:true}];
   }
   const e=M.intents(q.r).find(x=>x.id===ev.route);assert.ok(e,ev.route);
   const ls=M.compileLanes(q.r,e);assert.ok(ls.length);return ls;
 }
 const date=t=>new Date(t+5.5*3600000).toISOString().slice(0,10);
 const exactDay=(s)=>wall(s,zone,0);
 // Explicit exploratory union: each level's NL/SL/SSL sets combined; no gate change.
 const unionChain=(c,w)=>{const core=c.route.core,seen=new Set(),rows=[];for(const k of ['md','ad','pd','sd']){const p=c.planets[w[k]],houses=uniq([...p.nlHouses,...p.slHouses,...p.sslHouses]),added=core.filter(h=>houses.includes(h)&&!seen.has(h));houses.forEach(h=>seen.add(h));rows.push({level:k.toUpperCase(),lord:w[k],houses,added,missing:core.filter(h=>!seen.has(h))});}const md=rows[0].added.length>0,covered=core.filter(h=>seen.has(h)),missing=core.filter(h=>!seen.has(h));return {md,covered,missing,match:md&&!missing.length,rows};};

 const coverage=(q,l,start,end)=>{
   const rows=C.partitions(q.r.a82.tree,start,end), keys=['NL','SL','SSL'],total=end-start, result={hours:total/3600000,knownHours:0,anyHours:0,unionHours:0,productionHours:l.recordOnly?null:0,layerHours:Object.fromEntries(keys.map(k=>[k,0])),parts:[]};
   for(const w of rows){const d=(w.end-w.start)/3600000,ob=Object.fromEntries(keys.map(k=>[k,A.chain(l.c,w,'SD',k)])),valid=keys.every(k=>typeof ob[k]?.match==='boolean'),any=keys.some(k=>ob[k]?.match===true),prod=l.recordOnly?null:S.evaluate(l.c,w,'SD')?.production===true;
    if(valid)result.knownHours+=d;if(any)result.anyHours+=d;if(unionChain(l.c,w).match)result.unionHours+=d;if(prod)result.productionHours+=d;
    for(const k of keys)if(ob[k]?.match)result.layerHours[k]+=d;
    result.parts.push({start:w.start,end:w.end,lords:[w.md,w.ad,w.pd,w.sd],layers:Object.fromEntries(keys.map(k=>[k,ob[k]?.match??null])),production:prod,union:unionChain(l.c,w).match});
   }
   return result;
 };
 function shared(q,ev,t,raw){
   const r=q.r,v=q.v,a=q.a,def=definitions[ev.route],w=C.active(r.a82.tree,t),z=Object.fromEntries(names.map(g=>[g,sign(raw[g].sid)])),dasha=['MD','AD','PD','SD'].map((level,i)=>({level,lord:w[['md','ad','pd','sd'][i]]})),sat=AV.point(r.a99,t,raw,'Swiss Lahiri, 12:00 IST assumed'),av=AV.rows(r.a99,sat),sc=sbc.evaluate({natal:q.c.natal.planets,asc:q.c.natal.asc,transits:raw,dasha,options:{nature:'rau',motion:'rau',abhijit:true}});
   const anchors=sc.evidence.filter(x=>x.mechanism==='Vedha'&&/^(Janma Nakshatra|Rashi|Tithi)/.test(x.target)).map(x=>({planet:x.planet,target:x.target,nature:x.nature,direction:x.direction,dasha:x.dasha,houses:x.houses}));
   const latta=sc.evidence.filter(x=>x.mechanism==='Latta').map(x=>({planet:x.planet,target:x.target}));
   const bnn=def.bnn.map(([k,g])=>({pair:[k,g],distance:mod(a.planets[g]-a.planets[k])+1,formed:[0,4,8].includes(mod(a.planets[g]-a.planets[k]))})),bnnAnchors=[...new Set(bnn.filter(x=>x.formed).flatMap(x=>x.pair))],bnHits=['Jupiter','Saturn'].map(g=>({planet:g,links:bnnAnchors.filter(k=>[0,4,8].includes(mod(z[g]-a.planets[k]))),points:av.find(y=>y.g===g).transit.points,kaksha:av.find(y=>y.g===g).transit.kakshaBindu}));
   const vard=def.varga.map(({d,h})=>{const chart=v.charts[d],target=h.map(x=>mod(chart.asc+x-1)),l=V.L[mod(chart.asc+def.cusp-1)],anchor=[...new Set([l,...def.karakas])],hits=[...new Set(['Jupiter','Saturn','Rahu','Ketu',...def.karakas])].map(g=>{const s=V.segment(raw[g].sid,d).sign;return {planet:g,house:house(s,chart.asc),targetHouses:h.filter(n=>touch(g,s,mod(chart.asc+n-1))),natalTouches:anchor.filter(k=>touch(g,s,chart.planets[k]))};});return {d,h,asc:chart.asc,lord:l,natalLordHouse:house(chart.planets[l],chart.asc),hits};});
   return {r,v,a,def,w,z,dasha,av,sc,anchors,latta,bnn,bnHits,vard};
 }
 function evalLane(q,ev,l,t,raw,sh){
   const {r,v,a,def,w,z,av,sc,anchors,latta,bnn,bnHits,vard}=sh,c=l.c,core=c.route.core,cusp=c.route.cusp,lord=V.L[mod(a.asc+cusp-1)],nk=S.evaluate(c,w,'SD'),chains=Object.fromEntries(['NL','SL','SSL'].map(k=>[k,A.chain(c,w,'SD',k)]));
   const same=rays('Jupiter',z.Jupiter).filter(s=>rays('Saturn',z.Saturn).includes(s)),common=core.filter(h=>same.includes(mod(a.asc+h-1))),anchorsD1=[...new Set([lord,...def.karakas])],extended=anchorsD1.filter(g=>same.includes(a.planets[g]));
   const contacts=[...new Set(['Jupiter','Saturn','Rahu','Ketu',...def.karakas])].map(g=>({planet:g,house:house(z[g],a.asc),houses:core.filter(h=>touch(g,z[g],mod(a.asc+h-1))),natal:anchorsD1.filter(p=>touch(g,z[g],a.planets[p]))}));
   const relevant=av.filter(a=>a.transit?.canonical&&contacts.some(c=>c.planet===a.g&&(c.houses.length||c.natal.length))).map(x=>({g:x.g,sign:x.transit.sign,degree:x.transit.degree,house:x.transit.house,points:x.transit.points,sav:x.transit.sav,kaksha:x.transit.kaksha,kakshaBindu:x.transit.kakshaBindu}));
   const mapped=sc.evidence.filter(x=>x.mechanism==='Vedha'&&x.dasha==='active'&&x.houses?.some(h=>core.includes(h))).map(x=>({planet:x.planet,target:x.target,nature:x.nature,direction:x.direction,houses:x.houses.filter(h=>core.includes(h))}));
   const annual=R105.annualEvidence(r,{i:{t}},c,true),ar=annual.rows.filter(x=>ev.route!=='children'||x.key!=='annualSaham'),annualMudda=ar.find(x=>x.key==='annualMudda')??null;
   const union=unionChain(c,w);const groups={kpAny:Object.values(chains).some(x=>x.match===true),strictDouble:common.length>0,extendedDouble:extended.length>0,karaka:contacts.some(x=>x.natal.length),varga:vard.some(x=>x.hits.some(p=>['Jupiter','Saturn','Rahu','Ketu'].includes(p.planet)&&p.targetHouses.length)),av:relevant.some(x=>x.points>=5&&x.kakshaBindu),sbc:anchors.some(x=>x.nature==='supportive')&&!anchors.some(x=>x.nature==='challenging'&&/^(Janma Nakshatra|Rashi)/.test(x.target))&&!latta.length,mudda:annualMudda?.contact??null,bnn:bnHits.some(x=>x.links.length&&x.points>=5)};
   return {label:l.label,id:c.route.id,cusp,core,recordOnly:l.recordOnly===true,period:[w.md,w.ad,w.pd,w.sd],start:w.start,end:w.end,natal:nk.natal,chains,production:l.recordOnly?null:nk.production,groups,union,common,extended,lord,contacts,transits:Object.fromEntries(names.map(g=>[g,{sid:raw[g].sid,speed:raw[g].speed,sign:z[g]}])),av:relevant,avAll:av.map(x=>({g:x.g,sign:x.transit.sign,degree:x.transit.degree,house:x.transit.house,points:x.transit.points,sav:x.transit.sav,kaksha:x.transit.kaksha,kakshaBindu:x.transit.kakshaBindu})),sav:core.map(h=>({h,points:r.a99.sav[mod(a.asc+h-1)]})),sbc:{anchors,latta,mapped,knownName:false,gaps:sc.gaps},vargas:vard,bnn:{pairs:bnn,transit:bnHits},annual:{year:annual.q?.year??null,rows:ar,mudda:annualMudda},resultant:nk.resultant};
 }
 const result={version:'113.0',profiles,events:[],policy:'User-reported dates, already known before analysis. Compare frozen prior groupings; exploratory contact groups only. Unknown event times: sample 12:00 IST for all and audit full-day or full-month exact Dasha intervals. No event place inferred; annual fixed birth location. No future child prediction. Nearby dates unverified, not controls; no probability.'};
 const compact=(r)=>({label:r.label,id:r.id,cusp:r.cusp,core:r.core,recordOnly:r.recordOnly,period:r.period,production:r.production,groups:r.groups,union:{match:r.union.match,md:r.union.md,covered:r.union.covered,missing:r.union.missing},chains:Object.fromEntries(Object.entries(r.chains).map(([k,v])=>[k,{match:v.match,md:v.md,covered:v.covered,missing:v.missing}])),common:r.common,extended:r.extended,score:Object.values(r.groups).filter(Boolean).length});
 const calendar=(start,end)=>{const a=Date.parse(start+'T00:00:00Z'),b=Date.parse(end+'T00:00:00Z');return Array.from({length:(b-a)/day+1},(_,i)=>new Date(a+i*day).toISOString().slice(0,10));};
 const tall=(a)=>({n:a.length,production:a.filter(x=>x.production===true).length,any:a.filter(x=>x.groups.kpAny).length,union:a.filter(x=>x.union.match).length,groups:Object.fromEntries(Object.keys(a[0].groups).map(k=>[k,a.filter(x=>x.groups[k]===true).length])),layers:Object.fromEntries(['NL','SL','SSL'].map(k=>[k,a.filter(x=>x.chains[k].match).length]))});
 const allRows=[];
 for(const ev of events){
   const record={...ev,observations:[],nearbyStart:shift(ev.start,-30),nearbyEnd:shift(ev.end,30)};
   const dates=calendar(record.nearbyStart,record.nearbyEnd);
   for(const q of setups.filter(q=>ev.profiles.includes(q.p.name))){
    const ls=lanes(q,ev),obs={profile:q.p.name,lanes:[]};
    const buffers=ls.map(l=>({lane:l,days:[],exact:[],range:coverage(q,l,exactDay(ev.start),exactDay(shift(ev.end,1)))}));
    for(const d of dates){const t=wall(d,zone,12),raw=position(t),sh=shared(q,ev,t,raw),inside=d>=ev.start&&d<=ev.end;
     for(let i=0;i<ls.length;i++){const r=evalLane(q,ev,ls[i],t,raw,sh),v={date:d,at:t,inside,...compact(r)};buffers[i].days.push(v);allRows.push({event:ev.id,profile:q.p.name,...v});if(inside&&(ev.precision!=='month'||[ev.start,'2010-12-15',ev.end].includes(d)))buffers[i].exact.push({date:d,at:t,...r});}}
    for(const b of buffers){const inside=b.days.filter(x=>x.inside),near=b.days.filter(x=>!x.inside),ranking=[...inside].sort((a,b)=>Number(b.groups.kpAny)-Number(a.groups.kpAny)||b.score-a.score||a.date.localeCompare(b.date));obs.lanes.push({label:b.lane.label,id:b.lane.c.route.id,cusp:b.lane.c.route.cusp,core:b.lane.c.route.core,recordOnly:!!b.lane.recordOnly,range:b.range,inside:tall(inside),nearby:tall(near),exact:b.exact,days:inside,ranking:ranking.slice(0,7)});}
    if(ev.precision!=='month'){
      obs.clockSamples=[];for(const hour of [0,6,12,15,18,23]){const t=wall(ev.start,zone,hour),raw=position(t),sh=shared(q,ev,t,raw),a=evalLane(q,ev,ls[0],t,raw,sh);obs.clockSamples.push({hour,period:a.period,groups:a.groups,union:a.union.match,production:a.production});}
    }
    record.observations.push(obs);
   }
   result.events.push(record);console.log(ev.label,JSON.stringify(record.observations.map(o=>({p:o.profile,lanes:o.lanes.map(l=>({id:l.id,cusp:l.cusp,core:l.core,inside:l.inside,near:l.nearby.any,hours:l.range.anyHours,prodHours:l.range.productionHours,top:l.ranking[0]}))}))));
 }
 // Rival activity exposure at the three exact new dates and the known wedding date, A profile.
 const rival=[];for(const ev of events.filter(x=>x.precision!=='month')){const q=setups[0],t=wall(ev.start,zone,12),raw=position(t);const row={event:ev.id,date:ev.start,rows:[]};for(const kind of ['marriage','job_change','new_vehicle','children','property_purchase','business_launch']){const e={route:kind};const sh=shared(q,e,t,raw),l=lanes(q,e)[0],r=evalLane(q,e,l,t,raw,sh);row.rows.push({kind,...compact(r)});}rival.push(row);}result.rival=rival;
 fs.writeFileSync(path.join(outDir,'study.json'),JSON.stringify(result,null,2));fs.writeFileSync(path.join(outDir,'daily.json'),JSON.stringify(allRows));
})().catch(e=>{console.error(e);process.exitCode=1});
