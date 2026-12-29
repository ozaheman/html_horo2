const assert=require('assert/strict'),fs=require('fs'),path=require('path');
const x=JSON.parse(fs.readFileSync(path.join(__dirname,'../docs/agent115/study.json')));
require('../src/predictions/analysis/a115_varga_pilot');require('../src/predictions/ui/a115_varga_pilot_ui');
assert.equal(x.charts[1].asc,2);assert.equal(x.charts[9].asc,11);assert.equal(x.charts[10].asc,7);assert.equal(x.charts[10].planets.Sun.house,1);assert.equal(x.charts[10].planets.Mercury.house,11);assert.equal(x.charts[10].houses[9].lord,'Sun');
for(const e of x.events){assert.equal(e.near.n,60);assert.equal(e.inside.n,e.id==='trade_licence'?13:1);for(const a of e.exact){assert.equal(a.charts[10].d,10);for(const d of ['1','3','9','10']){const q=a.charts[d];const h=g=>q.transit.find(x=>x.g===g);assert.deepEqual(q.aspectCommon,e.core.filter(x=>[h('Jupiter').h,...h('Jupiter').aspect].includes(x)&&[h('Saturn').h,...h('Saturn').aspect].includes(x)));}}}
const r=x.events.find(e=>e.id==='resignation').exact[0];assert.deepEqual(r.charts[10].aspectCommon,[5]);assert.deepEqual(r.charts[10].occSlow,[]);assert.equal(x.events[2].inside.counts.d10OccSlow,13);assert.equal(x.events[3].exact[0].charts[3].natalLordOcc.length,4);
assert.equal(x.sensitivity.length,11);assert.equal(x.sensitivity.find(x=>x.delta===5).asc[10],8);assert.equal(x.sensitivity.find(x=>x.delta===-2).asc[9],10);
for(const q of ['job_resignation','company_registration','trade_licence','business_launch'])assert.ok(global.AGENT115_VARGA_UI.render(q).includes('Varga Kundali historical verification'));assert.equal(global.AGENT115_VARGA_UI.render('marriage'),'');
console.log('Agent115 chart geometry, event links, exposure, sensitivity and report UI PASS');
