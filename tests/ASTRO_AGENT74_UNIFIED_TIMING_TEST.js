'use strict';
const A=require('assert/strict'),V=require('../src/predictions/analysis/a56_vargas'),P=require('../src/predictions/analysis/a73_advanced_timing'),T=require('../src/predictions/analysis/a74_unified_timing');
require('../src/core/sarvatobhadra_engine');
const H=3600000,D=24*H,at=Date.UTC(2000,0,1),G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],mod=x=>(x%360+360)%360;
const near=(a,b,tol=1000)=>A.ok(Math.abs(a-b)<=tol, a+' != '+b);
const n={asc:{sid:10},planets:Object.fromEntries(G.map((g,i)=>[g,{sid:[100,10,180,30,40,50,60,350,170][i]}]))};
const dc=T.divClocks(n,at,at+20*365.25*D);A.equal(dc.length,6);for(const d of dc){A.equal(d.rows.length,7);A.equal(d.vim.length,3);A.equal(d.moon,V.segment(n.planets.Moon.sid,d.d).lon);for(const q of d.rows)A.equal(q.chain.length,q.eligible?3:0);}
const r=T.roots(t=>mod(359+2*(t-at)/H),at,at+H,[0],H);A.equal(r.length,1);A.equal(r[0].dir,1);near(r[0].at,at+H/2);
const retro=T.roots(t=>mod(1-2*(t-at)/H),at,at+H,[0],H);A.equal(retro[0].dir,-1);near(retro[0].at,at+H/2);
const pos=t=>Object.fromEntries(G.map(g=>[g,{sid:g==='Mars'?mod(358+(t-at)/H):90,retro:false}]));
const bb=T.binduWindows(n,at,at+5*H,pos);const c=bb.windows.find(x=>x.planet==='Mars'&&x.type==='Conjunction');A.ok(c);near(c.start,at+H);near(c.exact[0],at+2*H);near(c.end,at+3*H);A.equal(c.startClipped,false);A.equal(c.endClipped,false);
const k=T.kota(n,pos(at));A.equal(k.cells.length,28);A.equal(new Set(k.cells.map(x=>x.star)).size,28);A.equal(k.cells[0].star,'Ashwini');A.deepEqual(k.cells.filter(x=>x.ring==='Stambha').map(x=>x.count),[4,11,18,25]);A.equal(k.planets.length,9);
A.deepEqual(T.sanghattaPairs(0),[17,26]);A.deepEqual(T.sanghattaPairs(9),[8,26]);A.deepEqual(T.sanghattaPairs(18),[8,17]);for(let i=0;i<27;i++){A.equal(T.sanghattaPairs(i).length,2);for(const j of T.sanghattaPairs(i))A.ok(T.sanghattaPairs(j).includes(i));}
const f=t=>{const days=(t-at)/D,sun=mod(100+360*days/365.2422),moon=mod(sun+150+360*days/29.53059);return Object.fromEntries(G.map((g,i)=>[g,{sid:g==='Sun'?sun:g==='Moon'?moon:i*30,trop:g==='Sun'?mod(sun+24):i*30}]));};
const natal={asc:{sid:26},planets:f(at)},ref=at+20*365.2422*D+60*D,tp=T.tithiReturns(natal,at,ref,ref+90*D,T.cacheProvider(f),()=>({sid:45}));A.ok(tp.current);A.ok(tp.current.phaseError<.001);A.ok(tp.current.at<=ref&&tp.current.end>ref);A.ok(tp.returns.every(r=>r.month.sign===tp.birthMonth.sign));const a=T.annualPeriod(tp,ref,9);A.equal(a.chain.length,3);A.ok(a.chain.every(x=>x.start<=ref&&ref<x.end));
A.match(T.render({reference:at,end:at+D,requestedEnd:at+D,offset:0,div:dc,bb,kota:k,sanghatta:T.sanghatta(n,pos(at)),errors:{},timeline:{summary:[],rows:[]}}),/Bhrigu Bindu/);
console.log('Agent74 PASS: six projected clocks; circular direct and retrograde roots; exact Bindu orb entry and exit; 28-star Kota; symmetric 27-star mirrors; annual Tithi phase and compressed period containment.');
