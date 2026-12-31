'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),A=require('../src/predictions/analysis/a148_lifetime');
const S=require('../docs/agent148/lifetime_samples.json');
assert.equal(S.length,2);
for(const r of S){
 const m=r.base;assert.equal(m.houses.length,12);assert.equal(m.status,'calculated');
 assert.equal(m.strength.filter(g=>g.applicable).length,7);assert.equal(m.strength.filter(g=>g.status==='partial').length,7);
 for(const g of m.strength.filter(g=>g.applicable)){assert.equal(Object.keys(g.components).length,6);assert.equal(g.fullRatio,null);assert.equal(g.fullTotal,null);assert.ok(Number.isFinite(g.components.sthana));assert.ok(Number.isFinite(g.components.dig));}
 assert.equal(m.events.filter(e=>e.category!=='record').length,48);
 for(const e of m.events.filter(e=>e.category==='record'))assert.equal(e.gate,null);
 assert.equal(m.context.length,6);assert.ok(m.context.filter(e=>e.kind==='record').every(e=>e.current===null));
 for(const h of [3,6,8,12])assert.ok(m.houses[h-1].special);
 assert.equal(r.years.length,120);assert.ok(r.years.every(y=>y.status==='calculated'));
 for(let i=0;i<r.years.length;i++){const y=r.years[i];assert.equal(y.age,i);assert.equal(y.houses.length,12);assert.ok(y.start<y.end);if(i>0)assert.ok(Math.abs(y.start-r.years[i-1].end)<2);for(const h of y.houses){assert.ok(Math.abs(Object.values(h.days).reduce((a,b)=>a+b,0)-(y.end-y.start)/86400000)<1e-4);assert.ok(h.kp?.length);}}
 const html=A.render(m,[r.years[49]]);assert.match(html,/Shadbala/);assert.match(html,/Midpoint KP links/);assert.match(html,/Natal H8 aspects/);assert.match(html,/Full Shadbala total unavailable/);
}
const R=require('../src/predictions/analysis/a68_report'),H=require('../src/predictions/analysis/a101_feature_guide');assert.equal(R.TOPICS.length,57);assert.equal(H.catalog.length,109);assert.ok(R.TOPICS.some(x=>x.id==='consolidated_lifetime'));assert.ok(H.catalog.some(x=>x.id==='consolidated_lifetime'));
const v=require('../docs/agent148/validation/study.json');assert.equal(Object.keys(v.records[0].result).length,16);assert.equal(v.records[0].result.production.hit,false);
console.log('Agent148: both native profiles, six components, 240 solar years, 2,880 house-years, all event contexts, report and guide passed.');
