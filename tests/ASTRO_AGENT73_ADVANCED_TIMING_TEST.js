'use strict';
const A=require('assert/strict'),T=require('../src/predictions/analysis/a73_advanced_timing'),K=require('../src/predictions/analysis/kundli_report'),V=require('../src/predictions/analysis/a56_vargas');
require('../src/core/sarvatobhadra_engine');
const e=1e-6,eq=(a,b)=>A.ok(Math.abs(a-b)<1e-4, a+' != '+b),at=Date.UTC(1977,9,7),y=T.YEAR;
A.deepEqual(Object.values(T.SYS).map(x=>x.cycle),[120,108,116,112,100,84,72,36]);
for(const [id,s] of Object.entries(T.SYS)){A.equal(s.order.length,s.years.length);A.equal(T.seed(id,(s.seed+.5)*360/27).lord,s.order[0]);}
A.equal(T.gridSpan(276+2/3-e).name,'Uttara Ashadha');A.equal(T.gridSpan(280).name,'Abhijit');A.equal(T.gridSpan(280+53/60+20/3600+e).name,'Shravana');A.equal(T.gridSpan(360).name,'Ashwini');A.equal(T.gridSpan(280,false).name,'Shravana');
const spans=new Set(Array.from({length:3600},(_,i)=>T.gridSpan(i/10).name));A.equal(spans.size,28);
A.equal(T.seed('ashto',6*360/27+1).lord,'Sun');A.equal(T.seed('ashto',280).lord,'Saturn');
A.equal(T.seed('dwad',25.5*360/27).lord,'Jupiter');
for(const key of Object.keys(T.SYS))for(const moon of [0.1,85.2,190.4,280,359.9]){
 const m=T.period(key,moon,at,at,5);A.ok(m);A.equal(m.chain.length,5);A.equal(m.chain[0].start,at);
 for(const age of [0,.1,1,20,40,71,119.99]){const ref=at+age*y,q=T.period(key,moon,at,ref);A.equal(q.chain.length,5);q.chain.forEach((x,i)=>{A.ok(x.start<=ref&&ref<x.end);if(i){A.ok(x.start>=q.chain[i-1].start);A.ok(x.end<=q.chain[i-1].end);}});}
 const w=T.mdWindows(key,moon,at,at,at+120*y);A.ok(w.length);A.equal(w[0].windowStart,at);A.equal(w.at(-1).windowEnd,at+120*y);for(let i=1;i<w.length;i++)A.equal(w[i-1].windowEnd,w[i].windowStart);
 const edge=m.chain[0].end;A.notEqual(T.period(key,moon,at,edge).chain[0].lord,m.chain[0].lord);
}
for(const moon of [0,83.5,218,280,359.9]){const tree=K.dateTree(at,moon);
 for(const age of [0,.12,20,55,119.9]){const ref=at+age*y,md=tree.find(x=>x.start<=ref&&ref<x.end),ad=md.ads.find(x=>x.start<=ref&&ref<x.end),pd=ad.pds.find(x=>x.start<=ref&&ref<x.end),v=T.period('vim',moon,at,ref);[md,ad,pd].forEach((x,i)=>{A.equal(v.chain[i].lord,x.lord);A.ok(Math.abs(v.chain[i].start-x.start)<1);A.ok(Math.abs(v.chain[i].end-x.end)<1);});}}
A.equal(T.tara(359,1).group,2); A.equal(T.tara(1,1).tone,'neutral');A.equal(T.tara(1,6.5*360/27).tone,'competing');
const natal={asc:{sid:1},planets:Object.fromEntries(Object.entries({Sun:100,Moon:130,Mars:190,Mercury:140,Jupiter:250,Venus:1,Saturn:275,Rahu:190,Ketu:10}).map(([g,sid])=>[g,{sid}]))};
const eligibility=()=>Object.fromEntries(T.eligible(natal,V.build(natal).charts).map(x=>[x.key,x.eligible]));
A.equal(eligibility().dwi,true);A.equal(eligibility().ashto,true);natal.planets.Rahu.sid=1;A.equal(eligibility().ashto,false);natal.planets.Rahu.sid=190;
const s=T.psa(natal,at,at,at+40*T.PSYEAR);A.equal(s.current.star,'Uttara Ashadha');A.ok(s.windows.some(x=>x.star==='Abhijit'));A.ok(s.windows.some(x=>x.star==='Ashwini'));A.equal(s.windows[0].from,at);A.equal(s.windows.at(-1).to,at+40*T.PSYEAR);for(let i=1;i<s.windows.length;i++)eq(s.windows[i-1].to,s.windows[i].from);
natal.planets.Rahu.sid=350;natal.planets.Moon.sid=10;const b=T.bb(natal,{Jupiter:{sid:359.5},Saturn:{sid:180.3}});eq(b.longitude,0);eq(b.other,180);A.equal(b.contacts[0].hit,'Conjunction');A.equal(b.contacts[1].hit,'Opposition');
const charts=V.build(natal).charts,transits={Jupiter:{sid:120},Saturn:{sid:165},Rahu:{sid:300},Ketu:{sid:120}},r=T.build(natal,{at,reference:at+50*y,end:at+51*y,charts,transits,eventRows:[{e:{id:7,name:'Marriage and partnership',promise:{matched:true},timing:{qualifies:false}}}],offset:5.5});A.equal(r.active.length,5);A.equal(r.events.length,5);A.equal(r.events[1].linked[0].promise,true);A.equal(r.events[1].linked[0].period,false);A.match(T.render(r),/a68badge/);A.ok(!T.render(r).includes('undefined'));A.ok(r.annualTara.year>=50);
console.log('Agent73 PASS: eight cycle totals and seeds, eligibility, all five tiers, 120-year continuity, existing KP dates, 27/28-star boundaries, PSA wrap, Bindu and varga cross-checks.');
