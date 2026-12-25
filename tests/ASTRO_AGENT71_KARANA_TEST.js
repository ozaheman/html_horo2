'use strict';
const A=require('assert/strict'),fs=require('fs'),path=require('path');
global.window=global;global.addEventListener=()=>{};global.document={readyState:'complete',getElementById:()=>null,addEventListener(){}};
const K=require('../src/core/janma_karana'),P=require('../src/core/panchang_engine'),M=require('../src/core/muhurta_panchanga');
const names=['Kimstughna',...Array.from({length:8},()=>['Bava','Balava','Kaulava','Taitila','Gara','Vanija','Vishti']).flat(),'Shakuni','Chatushpada','Naga'];
const counts={};
for(let i=0;i<60;i++){
 for(const delta of [0,0.01,3,5.9999]){
  const k=K.calculate(0,6*i+delta);
  A.equal(k.name,names[i]);A.equal(k.index,i);A.equal(k.position,i+1);A.equal(k.tithi,Math.floor(i/2)+1);A.equal(k.half,i%2?'Second':'First');
  A.equal(P.getKarana(0,6*i+delta).name,k.name);A.equal(M.karanaInfo(0,6*i+delta).name,k.name);
 }
 counts[names[i]]=(counts[names[i]]||0)+1;
 // Ayanamsa cancellation exercise within interval.
 A.equal(K.calculate(123,123+6*i+3).name,names[i]);
 A.equal(K.calculate(-45,6*i+3-45).name,names[i]);
}
A.equal(Object.keys(counts).length,11);for(const [n,c] of Object.entries(counts))A.equal(c,['Kimstughna','Shakuni','Chatushpada','Naga'].includes(n)?1:8);
A.equal(K.calculate(350,2).name,'Balava');
A.equal(K.calculate(0,360).name,'Kimstughna');A.equal(K.calculate(0,-0.01).name,'Naga');
A.equal(K.calculate(NaN,5),null);A.equal(K.calculate(null,5),null);A.equal(K.calculate(0,undefined),null);
const r=K.evaluate(0,42,{planets:{Saturn:{sid:33}},asc:{sid:300},dasha:[{level:'AD',lord:'Saturn'}]});
A.equal(r.name,'Vishti');A.equal(r.placement.house,4);A.equal(r.vishtiHouseRule,'Not matched');A.deepEqual(r.active,['AD']);
const html=K.render(r,{selected:K.calculate(0,6)});A.match(html,/Janma Karana · Vishti/);A.match(html,/Bava · Shukla/);A.match(html,/Not matched/);A.match(html,/scientifically validated/);
for(const n of Object.keys(K.CATALOG)){const i=names.indexOf(n);A.ok(K.render(K.evaluate(0,6*i+3)).includes('Janma Karana · '+n));}
const ix=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),main=fs.readFileSync(path.join(__dirname,'../assets/js/main.js'),'utf8'),s2s=fs.readFileSync(path.join(__dirname,'../src/core/step2step_panchang.js'),'utf8');
A.ok(ix.indexOf('janma_karana.js')<ix.indexOf('step2step_panchang.js'));A.match(main,/JANMA_KARANA\.calculate\(p\.Sun\.sid, p\.Moon\.sid\)/);A.match(s2s,/JANMA_KARANA\?\.evaluate\(sunLon, moonLon/);
console.log('PASS: all 60 interval boundaries + midpoint / wrap, parity across 3 engines, all 11 interpretations, D1 and Dasha links, UI integration checks.');
