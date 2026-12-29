'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),outDir=process.env.A116_OUTPUT||path.join(dir,'docs','agent116');fs.mkdirSync(outDir,{recursive:true});const source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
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
 require('../src/core/constant.js');require('../src/features/ashtakvarga/ashtakvarga_core.js');
 const AV=require('../src/predictions/analysis/a99_ashtakavarga.js');
 require('../src/predictions/bnn/a69_bnn_catalog.js');const B=require('../src/predictions/bnn/a69_bnn_report.js');
 const at=Date.UTC(1977,9,7,18,15),j=at/86400000+2440587.5;
 const natal={asc:f.computeAsc(j,19.076,72.8777,5.5,'lahiri',1),planets:f.computeAll(j,'lahiri',1,'swiss')};
 const av=AV.capture(natal);assert.equal(av.status,'calculated');const n=B.positions(natal);
 const mod=x=>(x%12+12)%12,delta=(a,b)=>mod(b.sign-a.sign),isCore=(a,b)=>[0,4,8].includes(delta(a,b)),isAdj=(a,b)=>[1,11].includes(delta(a,b)),sep=(a,b)=>Math.abs(((b.lon-a.lon+540)%360)-180);
 const days=86400000,ym=t=>new Date(t).toISOString().slice(0,10),date=d=>Date.parse(d+'T08:00:00Z'),span=(s,e)=>Array.from({length:(date(e)-date(s))/days+1},(_,i)=>ym(date(s)+i*days));
 // Fixed Agent114 pairs. Adjacent links and node/opposition context are separate diagnostics, never added to the strict gate.
 const groups={registration:[['Saturn','Mercury'],['Saturn','Venus'],['Mercury','Sun']],resignation:[['Saturn','Ketu'],['Saturn','Moon'],['Saturn','Mercury']],employment:[['Saturn','Mercury'],['Saturn','Jupiter']]};
 const rules=Object.fromEntries(Object.entries(groups).map(([k,p])=>[k,p.map(([a,b])=>({a,b,relation:B.relation(n[a],n[b])??'Other sign',distance:delta(n[a],n[b])+1,core:isCore(n[a],n[b]),adjacent:isAdj(n[a],n[b]),separation:sep(n[a],n[b])}))]));
 const role=['Jupiter','Saturn','Rahu','Ketu'],contexts=['Saturn','Venus','Mercury','Sun','Moon','Jupiter','Mars','Ketu','Rahu'];
 const events=[{id:'first_registration',label:'First company registration',kind:'registration',start:'2025-06-25',end:'2025-06-25'},
 {id:'resignation',label:'Job resignation',kind:'resignation',start:'2025-07-05',end:'2025-07-05'},
 {id:'trade_licence',label:'Trade licence (reported range)',kind:'registration',start:'2025-10-07',end:'2025-10-19'},
 {id:'second_registration',label:'Second company registration',kind:'registration',start:'2026-01-26',end:'2026-01-26'}];
 const cache=new Map();
 function daily(t){if(cache.has(t))return cache.get(t);const raw=f.computeAll(t/86400000+2440587.5,'lahiri',1,'swiss'),z=B.positions(raw),rows=AV.rows(av,AV.point(av,t,raw,'Swiss Lahiri GST noon')).map(({g,transit})=>({g,...transit}));const by=Object.fromEntries(rows.map(x=>[x.g,x]));const contacts=role.flatMap(g=>contexts.map(h=>({g,h,relation:B.relation(n[h],z[g]),separation:sep(n[h],z[g]),core:isCore(n[h],z[g]),adjacent:isAdj(n[h],z[g]),opposition:delta(n[h],z[g])===6,exactOrb:Math.abs(sep(n[h],z[g])-(delta(n[h],z[g])===6?180:0))})).filter(r=>r.relation!==null));
 const screens=Object.fromEntries(Object.entries(rules).map(([kind,pairs])=>{const core=[...new Set(pairs.filter(x=>x.core).flatMap(x=>[x.a,x.b]))],adj=[...new Set(pairs.filter(x=>x.adjacent).flatMap(x=>[x.a,x.b]))],strict=contacts.filter(x=>['Jupiter','Saturn'].includes(x.g)&&x.core&&core.includes(x.h)),adjacent=contacts.filter(x=>['Jupiter','Saturn'].includes(x.g)&&x.core&&adj.includes(x.h)),node=contacts.filter(x=>['Rahu','Ketu'].includes(x.g)&&x.relation==='Same sign'&&[...core,...adj].includes(x.h)),opposition=contacts.filter(x=>['Jupiter','Saturn'].includes(x.g)&&x.opposition&&[...core,...adj].includes(x.h));
 return [kind,{strict,adjacent,node,opposition,strictBav:strict.some(x=>by[x.g].points>=5),strictKaksha:strict.some(x=>by[x.g].points>=5&&by[x.g].kakshaBindu===true),adjacentBav:adjacent.some(x=>by[x.g].points>=5),adjacentKaksha:adjacent.some(x=>by[x.g].points>=5&&by[x.g].kakshaBindu===true),nodeSame:node.length>0,opposite:opposition.length>0}];}));
 const o={date:ym(t),at:t,rows,contacts,screens,degreeContacts:['Jupiter','Saturn','Ketu','Rahu','Sun','Mercury','Venus'].flatMap(g=>contexts.map(h=>({g,h,separation:sep(n[h],z[g]),relation:B.relation(n[h],z[g])})).filter(x=>x.separation<=5))};cache.set(t,o);return o;}
 const flags=['strictBav','strictKaksha','adjacentBav','adjacentKaksha','nodeSame','opposite'];
 const tally=(a,k)=>({n:a.length,...Object.fromEntries(flags.map(f=>[f,a.filter(x=>x.screens[k][f]).length])),jHigh:a.filter(x=>x.rows.find(r=>r.g==='Jupiter').points>=5).length,sHigh:a.filter(x=>x.rows.find(r=>r.g==='Saturn').points>=5).length,jBindu:a.filter(x=>x.rows.find(r=>r.g==='Jupiter').kakshaBindu).length,sBindu:a.filter(x=>x.rows.find(r=>r.g==='Saturn').kakshaBindu).length,closeJupiterNatalJupiter:a.filter(x=>x.degreeContacts.some(c=>c.g==='Jupiter'&&c.h==='Jupiter'&&c.separation<=3)).length,closeJupiterNatalMars:a.filter(x=>x.degreeContacts.some(c=>c.g==='Jupiter'&&c.h==='Mars'&&c.separation<=3)).length,closeKetuNatalVenus:a.filter(x=>x.degreeContacts.some(c=>c.g==='Ketu'&&c.h==='Venus'&&c.separation<=3)).length});
 for(const e of events){const inside=span(e.start,e.end).map(d=>daily(date(d))),near=[...span(ym(date(e.start)-30*days),ym(date(e.start)-days)),...span(ym(date(e.end)+days),ym(date(e.end)+30*days))].map(d=>daily(date(d)));e.inside=tally(inside,e.kind);e.near=tally(near,e.kind);e.timeline=inside;e.nearDays=near.map(x=>({date:x.date,flags:x.screens[e.kind],j:x.rows.find(r=>r.g==='Jupiter'),s:x.rows.find(r=>r.g==='Saturn'),degreeContacts:x.degreeContacts}));console.log(e.label,e.inside,e.near);}
 const data={version:'116',profile:{birth:'1977-10-07 23:45 IST',place:'Mumbai',ayanamsa:'Lahiri',nodes:'mean',asc:natal.asc.sid},policy:'Previously known user-reported historical events. Swiss Ephemeris. GST noon assumption; actual event clock/location unknown. Core 1/5/9 links, directional adjacent 2/12, node same-sign and 7th opposition displayed separately. Fixed Agent114 event-pair hypotheses. BAV >=5 good, 4 mixed, <=3 low by supplied guide; no classical node BAV. 60 nearby dates per event unverified, not controls. No forecast probability.',natal:n,paths:Object.fromEntries(names.map(g=>[g,B.path(n,g)])),rules,ashtakavarga:{total:av.total,sav:av.sav,bav:av.bav,asc:av.asc},events};
 fs.writeFileSync(path.join(outDir,'study.json'),JSON.stringify(data,null,2));
 const compact={...data,events:events.map(({nearDays,...e})=>e)};
 fs.writeFileSync(path.join(dir,'src/predictions/analysis/a116_bnn_av_pilot.js'),'(function(root){root.AGENT116_BNN_AV='+JSON.stringify(compact)+';})(typeof window!=="undefined"?window:globalThis);\n');
})().catch(e=>{console.error(e);process.exitCode=1});
