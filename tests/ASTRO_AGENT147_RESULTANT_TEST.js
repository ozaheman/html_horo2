'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path');
const V=require('../src/predictions/analysis/a56_vargas'),A=require('../src/predictions/analysis/a147_resultant');
const audit=A.audit();assert.equal(audit.map.length,16);assert.equal(audit.map.reduce((a,b)=>a+b.total,0),10260);assert.ok(audit.map.every(x=>x.fail===0));assert.equal(audit.rules.length,16);
assert.deepEqual(A.d60(31.25),{santhanam:3,subbarao:9,rayudu:11});assert.equal(V.segment(31.25,60).sign,3);
assert.equal(V.segment(30+13+20/60+.0001,9).sign,1);
assert.equal(V.segment(30+16+40/60-.0001,9).sign,1);
assert.equal(A.build({}).status,'unavailable');
const data=require('../docs/agent147/annual_samples.json');assert.equal(data.length,2);
for(const p of data){assert.equal(p.base.areas.length,5);for(const y of [...p.years,...(p.referenceComparison?[p.referenceComparison]:[])]){assert.equal(y.status,'calculated');assert.ok(y.points.every(x=>x.areas.length===5));assert.ok(y.mudda.length===9||y.method==='annual-moon'&&y.mudda.length===10);assert.ok(Math.abs(y.points[0].start-y.start)<1);for(let i=1;i<y.points.length;i++)assert.ok(Math.abs(y.points[i].start-y.points[i-1].end)<1);assert.ok(Math.abs(y.end-y.points.at(-1).end)<1);for(const w of y.points){assert.ok(w.t>w.start&&w.t<w.end);for(const g of w.gochar){if(['Rahu','Ketu'].includes(g.g))assert.equal(g.bav,null);else assert.ok(g.bav>=0&&g.bav<=8);assert.ok(Number.isInteger(g.sav));}for(const a of w.areas)if(a.route){if(a.route.md===false||a.route.strict===false)assert.equal(a.route.production,false);assert.ok(a.route.covered.every(h=>a.route.core.includes(h)));}}}
const html=A.render(p.base,[p.years[0]]);assert.ok(html.includes('Method audit')&&html.includes('Classical text anchors'));assert.ok(!html.includes('undefined'));assert.ok(html.includes('BAV /8'));}
assert.equal(data[0].years[0].muntha.house,12);assert.equal(data[0].years[0].mudda[0].lord,'Mars');assert.equal(data[0].referenceComparison.mudda[0].lord,'Sun');assert.equal(data[0].referenceComparison.mudda.at(-1).lord,'Sun');
const R=require('../src/predictions/analysis/a68_report'),H=require('../src/predictions/analysis/a101_feature_guide');assert.equal(R.TOPICS.length,56);assert.equal(H.catalog.length,108);assert.ok(R.TOPICS.some(a=>a.id==='resultant_phaladesh'));assert.ok(H.catalog.some(a=>a.id==='resultant_phaladesh'));
const s=require('../docs/agent147/validation/study.json');assert.equal(s.records[0].result.SLvarga.hit,true);assert.equal(s.records[0].result.production.hit,false);assert.equal(s.records[1].kind,'comparison');
console.log('Agent147: 10,260 method samples, D60 alternatives, 17 solar years, annual-Moon comparison, period continuity, raw BAV/SAV, independent route gate, validation replay, report registration.');
