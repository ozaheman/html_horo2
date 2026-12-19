'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path');
const PH=require('../src/predictions/analysis/natal_phaladesh.js'),X=require('../src/predictions/analysis/phaladesh_extended.js');
const gs=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
for(const g of gs){assert.equal(X.signThemes[g].length,12,g);assert.equal(X.houseThemes[g].length,12,g);assert.equal(new Set(X.signThemes[g]).size,12);assert.equal(new Set(X.houseThemes[g]).size,12);}
assert.equal(X.lordThemes.length,12);assert.ok(X.lordThemes.every(x=>x.length===12));
for(const [x,s] of [[0,0],[4.999,0],[5,10],[10,8],[18,2],[25,6],[29.999,6],[30,1],[34.999,1],[35,5],[42,11],[50,9],[55,7],[359.999,7],[360,0],[-1,7]])assert.equal(X.varga(x,30),s,x);
for(const [x,d,s] of [[0,2,4],[15,2,3],[30,2,3],[45,2,4],[10,3,4],[20,3,8],[30,7,7],[0,9,0],[30,9,9],[60,9,6],[9.9999,9,2],[10,9,3],[30,10,9],[30,12,1],[32.5,12,2]])assert.equal(X.varga(x,d),s,[x,d,s].join('/'));
for(const [a,v] of [[0,0],[30,0],[60,15],[90,45],[120,30],[150,0],[180,60],[210,45],[240,30],[270,15],[300,0],[350,0],[-180,60]])assert.equal(X.aspect('Sun',a).value,v,a);
for(const [g,a,v] of [['Saturn',60,60],['Saturn',270,60],['Saturn',45,30],['Mars',90,60],['Mars',200,60],['Mars',210,60],['Jupiter',120,60],['Jupiter',240,60],['Jupiter',255,30],['Jupiter',270,15]])assert.equal(X.aspect(g,a).value,v,g+' '+a);
for(const g of gs.slice(0,7))for(let i=-720;i<=720;i+=.5){const a=X.aspect(g,i);assert.ok(a.value>=0&&a.value<=60);}
assert.equal(X.aspect('Rahu',180),null);
const p=Object.fromEntries(gs.map((g,i)=>[g,{sid:[10,35,44,62,125,4,275,190,10][i],speed:1}]));
const natal={asc:{sid:0},planets:p},snap=JSON.stringify(natal),base=PH.evaluate(natal,{birth:{useComputed:false}});
const dasha=[{level:'MD',lord:'Mars',start:100,end:200},{level:'AD',lord:'Mercury',start:120,end:180},{level:'PD',lord:'Venus',start:140,end:160}];
const r=X.evaluate(natal,{phaladesh:base,dasha,reference:150});
assert.equal(JSON.stringify(natal),snap);assert.equal(r.planets.length,9);assert.equal(r.houses.length,12);assert.equal(r.exchanges.length,1);assert.deepEqual(r.exchanges[0],['Mars','Venus']);assert.equal(r.planets.find(x=>x.planet==='Mars').dispositor.status,'cycle');
assert.equal(r.planets.find(x=>x.planet==='Mercury').dispositor.status,'own sign');
assert.equal(r.planets.filter(x=>x.strength).length,7);assert.equal(r.planets.flatMap(x=>x.strength?.values||[]).length,49);assert.ok(r.planets.filter(x=>x.strength).every(x=>x.strength.sthana===x.strength.total+x.strength.previousSubtotal));assert.equal(r.fullShadbala,null);assert.equal(r.fullBhavaBala,null);
assert.equal(r.planets.flatMap(x=>x.aspects||[]).length,42);assert.equal(r.houses.flatMap(x=>x.aspects).length,84);
assert.ok(r.periods.every(x=>x.active&&x.links.includes(x.occupied)));
const absent={...natal,planets:{...p,Mercury:{}}},a=X.evaluate(absent,{birth:{useComputed:false}});
assert.equal(a.planets.find(x=>x.planet==='Mercury').status,'unavailable');assert.ok(a.planets.some(x=>x.strength?.total===null));assert.ok(a.houses.every(x=>x.aspectScreen===null));
assert.equal(X.aspectSum([{signed:0},{signed:null}]),null);
assert.ok(X.render(r).includes('Vimshottari Dasha')&&X.render(r).includes('not complete classical Drik Bala')&&X.render(r).includes('144 lord-placement'));
const dir=path.resolve(__dirname,'..');assert.ok(fs.readFileSync(path.join(dir,'index.html'),'utf8').includes('phaladesh_extended.js'));assert.ok(fs.readFileSync(path.join(dir,'src/predictions/ui/predictions_ui.js'),'utf8').includes('PHALADESH_EXTENDED?.evaluate(natal'));
console.log('AGENT35 EXTENDED PHALADESH PASS: 360 motifs, seven vargas, boundary aspects, dispositor and exchange, dated Dasha, missing-data handling');
