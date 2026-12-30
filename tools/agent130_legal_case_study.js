'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),outDir=process.env.A130_OUTPUT||path.join(dir,'docs','agent130');fs.mkdirSync(outDir,{recursive:true});const source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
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
 // Historical symbolic comparison only; not legal-outcome forecasting.
 const K=require('../src/predictions/analysis/kundli_report.js'),C=require('../src/predictions/analysis/a82_event_cascade.js'),AV=require('../src/predictions/analysis/a99_ashtakavarga.js');
 const sourceURLs={
 dutt:'https://www.astro.com/astro-databank/Dutt%2C_Sanjay',
 gandhi:'https://www.astro.com/astro-databank/Gandhi%2C_Mohandas',
 nehru:'https://www.astro.com/astro-databank/Nehru%2C_Jawaharlal',
 modi:'https://www.astro.com/astro-databank/Modi%2C_Narendra',
 imran:'https://www.astro.com/astro-databank/Khan%2C_Imran',
 dt:'https://timesofindia.indiatimes.com/Chronology-of-events-leading-to-Dutts-conviction/articleshow/618136.cms',
 d07a:'https://www.oneindia.com/2007/08/23/sanjay-dutt-released-from-yerawada-jail-reaches-home-1187859925.html',
 d07b:'https://timesofindia.indiatimes.com/india/sc-grants-bail-to-sanjay-dutt-5-others/articleshow/2294430.cms',
 d07c:'https://timesofindia.indiatimes.com/india/sanjay-dutt-released-from-pune-jail/articleshow/2580627.cms',
 de:'https://indianexpress.com/article/news-archive/web/1993-serial-blasts-case-sanjay-dutt-surrenders-before-tada-court/',
 dr:'https://indianexpress.com/article/india/india-news-india/sanjay-dutt-released-from-yerawada-jail-pune-mumbai-serial-blasts-case/',
 g:'https://www.gandhi-manibhavan.org/about-gandhi/chrono-arrestsnimprisonments.html',
 n:'https://nehruportal.nic.in/prison',
 n6:'https://nehruportal.nic.in/node/856',
 n7:'https://nehruportal.nic.in/seventh-imprisonment-12-february-1934-%E2%80%93-3-september-1935',
 n8:'https://nehruportal.nic.in/eighth-imprisonment-31-october-1940-3-december-1941',
 n9:'https://nehruportal.nic.in/ninth-imprisonment-9-august-1942-15-june-1945',
 m:'https://www.narendramodi.in/te/categories/timeline',
 ia:'https://www.investing.com/news/world-news/former-pakistan-pm-imran-khan-arrested--geo-tv-3076834',
 ib:'https://cyprus-mail.com/2023/05/12/pakistan-court-orders-imran-khans-release-on-bail-lawyer-says',
 id:'https://www.thedailystar.net/news/asia/south-asia/news/imrans-graft-conviction-suspended-3406436',
 ie:'https://www.reuters.com/world/asia-pacific/pakistan-court-acquits-ex-pm-imran-khan-wife-unlawful-marriage-case-lawyer-says-2024-07-13/',
 ic:'https://www.stabroeknews.com/2023/08/05/news/world/pakistan-former-premier-imran-khan-held-after-court-hands-down-3-year-sentence/'
 };
 const ev=(date,type,url,note='')=>({date,type,source:sourceURLs[url],note});
 const pair=(a,b,url,note='')=>[ev(a,'entry',url,note),ev(b,'release',url,note)];
 const profiles=[
 {id:'dutt',name:'Sanjay Dutt',date:'1959-07-29',time:'14:45:00',utcOff:5.5,lat:18+58/60,lon:72+50/60,quality:'A',eventOff:5.5,events:[ev('1993-04-19','entry','dt','arrest'),ev('1993-05-05','bail','dt','interim bail order'),ev('1994-07-04','entry','dt','bail revoked and rearrest'),ev('1995-09-11','bail_denied','dt','bail refused'),ev('1995-10-16','bail','dt','bail order'),ev('1995-10-18','release','dt','actual physical release on bail'),ev('2007-08-01','entry','d07a','jail admission following July 31 sentence'),ev('2007-08-20','bail','d07b','interim bail order'),ev('2007-08-23','release','d07a','physical release'),ev('2007-10-22','entry','d07c','return to prison'),ev('2007-11-27','bail','d07c','regular bail order'),ev('2007-11-29','release','d07c','physical release'),ev('2013-05-16','entry','de','surrender to serve remaining sentence'),ev('2016-02-25','release','dr','completion with remission')]},
 {id:'gandhi',name:'Mahatma Gandhi',date:'1869-10-02',time:'07:08:12',utcOff:(69+36/60)/15,lat:21+38/60,lon:69+36/60,quality:'C (rectified)',eventOff:5.5,events:[...pair('1919-04-10','1919-04-11','g','brief arrest and release'),...pair('1922-03-10','1924-02-05','g'),...pair('1930-05-05','1931-01-26','g'),...pair('1932-01-04','1933-05-08','g'),...pair('1933-08-01','1933-08-04','g'),...pair('1933-08-04','1933-08-23','g'),...pair('1942-08-09','1944-05-06','g')]},
 {id:'nehru',name:'Jawaharlal Nehru',date:'1889-11-14',time:'23:30:00',utcOff:(80+17/60+30/3600)/15,lat:25+27/60,lon:81+51/60,quality:'A',eventOff:5.5,events:[...pair('1921-12-06','1922-03-03','n'),...pair('1922-05-11','1923-01-31','n'),...pair('1923-09-22','1923-10-04','n'),...pair('1930-04-14','1930-10-11','n'),...pair('1930-10-19','1931-01-26','n'),...pair('1931-12-26','1933-08-30','n6'),...pair('1934-02-12','1935-09-03','n7'),...pair('1940-10-31','1941-12-03','n8'),...pair('1942-08-09','1945-06-15','n9')]},
 {id:'modi',name:'Narendra Modi',date:'1950-09-17',time:'11:00:00',utcOff:5.5,lat:23+47/60,lon:72+38/60,quality:'DD (conflicting)',eventOff:5.5,variants:['09:35:00','11:00:00','12:09:00'],events:[],undated:{year:1971,source:sourceURLs.m,note:'Official biographical claim of brief detention; exact entry/release dates not established.'}},
 {id:'imran',name:'Imran Khan',date:'1952-10-05',time:'11:45:00',utcOff:5,lat:31+35/60,lon:74+18/60,quality:'X (time unknown; 11:45 hypothetical)',eventOff:5,variants:['00:00:00','03:00:00','06:00:00','09:00:00','11:45:00','15:00:00','18:00:00','21:00:00','23:59:00'],events:[ev('2023-05-09','entry','ia'),ev('2023-05-12','bail','ib','protective bail order'),ev('2023-05-12','release','ib','actual physical departure after bail'),ev('2023-08-05','entry','ic'),ev('2023-08-29','bail_no_release','id','sentence suspended, separate detention continued'),ev('2024-07-13','acquittal_no_release','ie','acquittal in one case, remained detained')]}
 ];
 // Predeclared from user's prior KP groupings and Agent85 guide. No new weights.
 const ayan=process.env.A130_AYAN||'lahiri';
 const rules={entryUser:[3,6,8,12],entryGuide:[3,8,12],releaseUser:[1,5,9,11],releaseGuide:[2,4,11],bailUser:[5,9,11],bailGuide:[6,10,11]},DAY=86400000,uniq=a=>[...new Set(a)].sort((a,b)=>a-b),hit=(x,h)=>h.filter(i=>x.includes(i)),all=(x,h)=>hit(x,h).length===h.length;
 const signMap=d=>Object.fromEntries(names.map(g=>[g,{sign:d.planets[g].sign,degree:d.planets[g].deg}]));
 function chart(p,minutes=0,time=p.time){
  const [y,m,d]=p.date.split('-').map(Number),[h,min,s]=time.split(':').map(Number),wall=Date.UTC(y,m-1,d,h,min,s)+minutes*60000,wd=new Date(wall),birth={...p,date:new Date(wd.getUTCFullYear(),wd.getUTCMonth(),wd.getUTCDate(),wd.getUTCHours(),wd.getUTCMinutes(),wd.getUTCSeconds()),ayan,ephem:'swiss'},at=wall-p.utcOff*3600000,j=at/DAY+2440587.5;
  global.BIRTH=birth;
  const natal={asc:f.computeAsc(j,birth.lat,birth.lon,birth.utcOff,birth.ayan,1),planets:f.computeAll(j,birth.ayan,1,'swiss')},kp=K.kpData(natal,birth);
  assert.ok(!kp.error && !kp.warning, p.name+' '+JSON.stringify({error:kp.error,warning:kp.warning}));
  assert.ok(Math.abs(global.KP_PREDICTION_12.getCusps(birth).jd-j)*DAY<2);
  swe.set_sid_mode(ayan==='lahiri'?swe.SE_SIDM_LAHIRI:swe.SE_SIDM_KRISHNAMURTI,0,0);
  const preciseAyan=swe.get_ayanamsa_ut(j),appAyan=f.getAyanamsa(j,ayan),swc=swe.houses_ex(j,swe.SEFLG_SIDEREAL,birth.lat,birth.lon,'P').cusps,appCusps=global.KP_PREDICTION_12.getCusps(birth).cusps;
  const parity={appAyan,preciseAyan,ayanDeltaArcmin:(appAyan-preciseAyan)*60,cuspMaxDiffArcmin:Math.max(...appCusps.map((n,i)=>Math.abs(((n-swc[i+1]+540)%360)-180)*60))};
  const planets=Object.fromEntries(names.map(g=>{const v=K.planetKpProfile(g,kp);return [g,{...v,nlSl:uniq([...v.starHouses,...v.subHouses])}]})),tree=K.dateTree(at,natal.planets.Moon.sid),av=AV.capture(natal);
  const cusps=Object.fromEntries([1,3,6,8,9,11,12].map(h=>{const c=kp.cuspLords.find(x=>x.house===h),z=planets[c.subLord];return [h,{CSL:c.subLord,CSLhouses:z.combined,cuspNL:c.nakLord,cuspNLhouses:planets[c.nakLord].direct,cuspSSL:c.subSubLord,cuspSSLhouses:planets[c.subSubLord].combined,CSL_NL:z.star,CSL_NLhouses:z.starHouses,CSL_SL:z.sub,CSL_SLhouses:z.subHouses,CSL_SSL:z.ssl,CSL_SSLhouses:z.sslHouses}]}));
  return {p,minutes,time,natal,at,planets,tree,av,cusps,parity};
 }
 const test=(w,c,layer,h,dep=4)=>{let u=[],md=false,completeAt=null,steps=[];for(const [i,l] of ['md','ad','pd','sd'].slice(0,dep).entries()){const g=w[l],houses=c.planets[g][layer];if(i===0)md=hit(houses,h).length>0;u=uniq([...u,...houses]);const complete=all(u,h);if(complete&&!completeAt)completeAt=l;steps.push({level:l,g,house:houses,hit:hit(houses,h)});}return {md,complete:md&&all(u,h),coverage:hit(u,h),missing:h.filter(i=>!u.includes(i)),completeAt,steps,union:u};};
 const layers={Combined:'combined',NL:'starHouses',SL:'subHouses',SSL:'sslHouses',NL_SL:'nlSl'};
 function event(c,e,detail=true){
  const a=Date.parse(e.date+'T00:00:00Z')-c.p.eventOff*3600000,t=a+DAY/2,b=a+DAY,w=C.active(c.tree,t),windows=C.partitions(c.tree,a,b);assert.ok(w&&C.coverage(windows,a,b));
  const byRule=Object.fromEntries(Object.entries(rules).map(([key,h])=>[key,Object.fromEntries(Object.entries(layers).map(([label,layer])=>{
   const noon=test(w,c,layer,h),dayComplete=windows.filter(z=>test(z,c,layer,h).complete).reduce((s,z)=>s+z.end-z.start,0)/DAY,dayMD=windows.filter(z=>test(z,c,layer,h).md).reduce((s,z)=>s+z.end-z.start,0)/DAY;
   return [label,{md:noon.md,complete:noon.complete,coverage:noon.coverage,completeAt:noon.completeAt,dayComplete,dayMD,ungatedFull:noon.coverage.length===h.length,...(detail&&label==='SL'?{steps:noon.steps,union:noon.union}:{}),...(!detail?{}:{exposure:C.partitions(c.tree,a-30*DAY,b+30*DAY).filter(z=>test(z,c,layer,h).complete).reduce((s,z)=>s+z.end-z.start,0)/(61*DAY)})}];
  }))]));
  let transit=null;
  if(detail){
    const z=f.computeAll(t/DAY+2440587.5,ayan,1,'swiss'),point=AV.point(c.av,t,z,'Swiss ephemeris, local noon');
    transit=Object.fromEntries(['Jupiter','Saturn','Rahu','Ketu'].map(g=>{const r=AV.row(c.av,g,point)?.transit;return [g,{sign:z[g].sign,house:r?.house,bav:r?.points,sav:r?.sav}]}));
  }
  return {...e,lords:[w.md,w.ad,w.pd,w.sd],dayLords:windows.map(x=>[x.md,x.ad,x.pd,x.sd]),byRule,transit};
 }
 const output={method:'App Swiss WASM tropical positions, app '+ayan+' approximation; mean nodes; Placidus numeric cusps; 365.25-day Vimshottari year; local noon plus exact full-day SD coverage. Retrospective symbolic comparison only; not prediction or legal advice.',rules,profiles:[],sources:sourceURLs};
 for(const p of profiles){
  const c=chart(p);const shifts=p.variants?p.variants.map(t=>chart(p,0,t)):[-15,-5,0,5,15].map(m=>chart(p,m));
  const events=p.events.map(e=>{
    const z=event(c,e),sensitivity=shifts.map(s=>{const v=event(s,e,false);return {time:s.time,minutes:s.minutes,lords:v.lords,byRule:Object.fromEntries(Object.entries(v.byRule).map(([k,l])=>[k,Object.fromEntries(Object.entries(l).map(([label,x])=>[label,{complete:x.complete,dayComplete:x.dayComplete}]))]))};});return {...z,sensitivity};
  });
  const yearMD=p.undated?shifts.map(s=>{const a=Date.UTC(1971,0,1),b=Date.UTC(1972,0,1);return {time:s.time,MDAD:s.tree.flatMap(m=>m.ads.filter(ad=>ad.start<b&&ad.end>a).map(ad=>({md:m.lord,ad:ad.lord,start:new Date(Math.max(ad.start,a)).toISOString().slice(0,10),end:new Date(Math.min(ad.end,b)).toISOString().slice(0,10)})))}}):undefined;
  output.profiles.push({...p,birthSource:sourceURLs[p.id],asc:c.natal.asc.sign,moon:c.natal.planets.Moon.sign,positions:signMap(c.natal),numericalCheck:c.parity,cusps:c.cusps,planets:c.planets,events,scenarios:shifts.map(s=>({time:s.time,minutes:s.minutes,asc:s.natal.asc.sign,cusp12:s.cusps[12]})),yearMD});
  console.log(p.name,c.natal.asc.sign,c.cusps[12].CSL,c.cusps[12].CSLhouses,events.length);
 }
 fs.writeFileSync(path.join(outDir,ayan==='lahiri'?'legal_study.json':'legal_study_'+ayan+'.json'),JSON.stringify(output,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
