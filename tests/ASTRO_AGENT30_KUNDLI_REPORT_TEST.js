'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
global.window=global;
const dir=path.join(__dirname,'..'),main=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
function extract(n){const i=main.indexOf('function '+n+'('),b=main.indexOf('{',i);let d=0,q=null,e=false;for(let k=b;k<main.length;k++){const c=main[k];if(q){if(e)e=false;else if(c==='\\')e=true;else if(c===q)q=null;continue;}if(['"',"'","\x60"].includes(c)){q=c;continue;}if(c==='{')d++;if(c==='}'&&--d===0)return main.slice(i,k+1);}throw Error(n);}
global.divLon=new Function('norm360',extract('divLon')+';return divLon;')(x=>(x%360+360)%360);
require('../src/predictions/analysis/natal_house_synthesis.js');require('../src/predictions/kp/KP_prediction_13.js');require('../src/predictions/timing/varshaphala.js');
const K=require('../src/predictions/analysis/kundli_report.js'),V=global.VARSHAPHALA;
const day=86400000,year=365.25*day,t=Date.parse('1981-09-17T19:50Z'),names=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
function contiguous(x,start,end){assert.ok(x.length);assert.ok(Math.abs(x[0].start-start)<1);assert.ok(Math.abs(x.at(-1).end-end)<1);for(let i=1;i<x.length;i++)assert.ok(Math.abs(x[i-1].end-x[i].start)<1);}
const tree=K.dateTree(t,21.5);assert.equal(tree[0].lord,'Venus');assert.equal(tree[0].elapsedClipped,true);contiguous(tree,t,t+120*year);
for(const m of tree){contiguous(m.ads,m.start,m.end);for(const a of m.ads)contiguous(a.pds,a.start,a.end);}
assert.equal(K.dateTree(t,NaN).length,0);
const natal={asc:{sid:65},planets:Object.fromEntries(names.map((n,i)=>[n,{sid:10+i*31.7}]))},cusps=Array.from({length:12},(_,i)=>(65+i*30)%360);
const data=global.KP_PREDICTION_13.analyzeData(natal.planets,cusps),r=K.kpReport(natal,{at:t,offset:5.5,reference:t+10*year,data});assert.equal(r.status,'calculated');
for(const g of names){const roles=r.roles[g],sub=roles.find(x=>x.role==='Sub').planet,ss=roles.find(x=>x.role==='Sub-Star').planet;assert.equal(ss,global.KP_PREDICTION_13.kplords(data.positions[sub].sid).nakLord);assert.equal(roles[0].occupied,data.positions[g].house);assert.equal(roles[0].proxy!==null,['Rahu','Ketu'].includes(g));}
assert.equal(K.kpReport(natal,{at:t,data:{error:'no cusps'}}).status,'partial');assert.ok(K.kpHTML(r).includes('Sub-Star: In / Own'));assert.ok(K.kpHTML(r).includes('Pratyantardasha'));
const nh=K.narrative(natal);assert.equal(nh.houses.length,12);const html=K.narrativeHTML(nh);assert.ok(html.includes('How this interpretation was made'));assert.ok(html.includes('No outcome inferred')||html.includes('no outcome inferred'));assert.ok(html.includes('Rashi Tulya D10'));
const v={year:2054,age:73,varshapraveshJD:2471528.5,natalMoonSid:20,natalAscSid:65,asc:{sid:329.52},planets:Object.fromEntries(names.map((g,i)=>[g,{sid:g==='Moon'?347.525:90+i*23,house:(i+3)%12+1,retro:false}])),muntha:{sn:3,sign:'Cancer',house:6,lord:'Moon'}},end=v.varshapraveshJD+365.25,A=K.annualPeriods(v,end,'mudda'),S=K.annualPeriods(v,end,'annual-moon');
assert.equal(A[0].lord,'Sun');assert.equal(A.length,9);assert.equal(S[0].lord,'Mercury');assert.equal(S.at(-1).lord,'Mercury');assert.equal(S.length,10);
const startMs=(v.varshapraveshJD-2440587.5)*day,endMs=(end-2440587.5)*day;contiguous(A,startMs,endMs);contiguous(S,startMs,endMs);
assert.equal(K.annualPeriods(v,end+20,'mudda').length,0);assert.ok(K.annualHTML(v,end,4,startMs).includes('Annual-Moon balance'));assert.ok(K.annualHTML(v,end,4,startMs).includes('Mudda Vimshottari'));
global.jd=(y,m,d)=>Date.UTC(y,m-1,d)/day+2440587.5;const b={date:new Date(1981,8,18),ayan:'lahiri'};const root=global.jd(2054,9,18)+.33;global.computeAll=j=>({Sun:{sid:(180+(j-root)+360)%360}});const solution=V.findSolarReturn(2054,180,b);assert.ok(Math.abs(solution.jd-root)<1e-5);assert.equal(V.findSolarReturn(2054,200,b),null);
const index=fs.readFileSync(path.join(dir,'index.html'),'utf8'),ui=fs.readFileSync(path.join(dir,'src/predictions/ui/predictions_ui.js'),'utf8');for(const mode of ['kundli_report','kp_dates','annual_report'])assert.ok(index.includes('value="'+mode+'"')&&ui.includes(mode));
console.log('AGENT30 PASS — full 120-year MD/AD/PD boundaries, first balance, KP five independent lord columns and node proxy, original narrative, all 12 topics, classical Mudda and sample-style annual Moon sequences, solar-return bracket and mode wiring.');
