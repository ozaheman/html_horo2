const assert=require('assert/strict'),fs=require('fs'),path=require('path');
require('../src/predictions/analysis/a113_event_pilot');require('../src/predictions/ui/a113_event_pilot_ui');
const data=JSON.parse(fs.readFileSync(path.join(__dirname,'../docs/agent113/study.json')));
const find=(id,p)=>data.events.find(e=>e.id===id).observations.find(o=>o.profile===p).lanes[0];
assert.equal(data.events.length,5);assert.equal(data.events.reduce((n,e)=>n+e.observations.length,0),9);
for(const e of data.events)for(const o of e.observations)for(const l of o.lanes){
 assert.equal(l.nearby.n,60);assert.ok(l.range.unionHours>=l.range.anyHours);assert.equal(l.inside.n,e.precision==='month'?31:1);
 for(const r of l.exact){let covered=new Set();for(const z of r.union.rows){for(const h of z.houses)if(l.core.includes(h))covered.add(h);assert.deepEqual(z.missing,l.core.filter(h=>!covered.has(h)));}assert.equal(r.union.match,r.union.md&&l.core.every(h=>covered.has(h)));}
}
const job=find('job','A');assert.equal(job.inside.any,9);assert.equal(job.nearby.any,0);assert.equal(job.nearby.union,60);assert.ok(Math.abs(job.range.anyHours-204.54)<.01);
const car=find('car','A');assert.equal(car.range.anyHours,0);assert.equal(car.range.unionHours,24);assert.equal(car.nearby.union,60);
const child=find('child','B');assert.equal(child.range.productionHours,null);assert.deepEqual(child.exact[0].union.rows[3].added,[5]);assert.equal(child.exact[0].avAll.find(p=>p.g==='Jupiter').points,6);
for(const route of ['marriage','job_change','new_vehicle','children'])assert.ok(global.AGENT113_EVENT_PILOT_UI.render(route).includes('Historical event validation'));
assert.equal(global.AGENT113_EVENT_PILOT_UI.render('unrelated'),'');assert.ok(global.AGENT113_EVENT_PILOT_UI.render().includes('Not applicable'));
console.log('Agent113 event coverage, union invariants, record-only gating, rendering PASS');
