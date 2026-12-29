const assert=require('assert/strict'),fs=require('fs'),path=require('path');
require('../src/predictions/analysis/a114_career_pilot');require('../src/predictions/ui/a114_career_pilot_ui');
const x=JSON.parse(fs.readFileSync(path.join(__dirname,'../docs/agent114/study.json'))), get=(id,lane)=>x.events.find(e=>e.id===id).observations[0].lanes.find(l=>l.id===lane);
assert.equal(x.events.length,4);assert.equal(x.rival.length,16);
for(const e of x.events)for(const o of e.observations)for(const l of o.lanes){
 assert.equal(l.recordOnly,true);assert.equal(l.range.productionHours,null);assert.equal(l.nearby.n,60);assert.equal(l.inside.n,e.precision==='range'?13:1);assert.ok(l.range.unionHours+1e-8>=l.range.anyHours);
 for(const row of l.exact){assert.equal(row.production,null);assert.ok(!row.annual.rows.some(x=>x.key==='annualSaham'));const seen=new Set();for(const q of row.union.rows){q.houses.forEach(h=>seen.add(h));assert.deepEqual(q.missing,l.core.filter(h=>!seen.has(h)));}assert.equal(row.union.match,row.union.md&&l.core.every(h=>seen.has(h)));}
}
const r=get('resignation','service_break');assert.equal(r.inside.any,1);assert.equal(r.exact[0].chains.SL.match,true);assert.deepEqual(r.exact[0].union.rows[3].added,[8,9]);assert.ok(Math.abs(r.range.anyHours-15.42)<.01);assert.equal(r.nearby.any,10);
const rv=get('resignation','voluntary_departure');assert.equal(rv.range.anyHours,0);assert.ok(rv.range.unionHours>15);
for(const e of ['first_registration','second_registration']){const l=get(e,'business_full');assert.equal(l.range.anyHours,24);assert.ok(l.exact[0].chains.SSL.match);}
const l=get('trade_licence','licence_business');assert.equal(l.inside.any,10);assert.equal(l.nearby.any,36);assert.equal(l.range.hours,312);assert.ok(Math.abs(l.range.anyHours-247.67)<.01);
assert.equal(get('trade_licence','licence_documents').range.anyHours,0);
for(const q of ['job_resignation','trade_licence','company_registration','business_launch','job_change'])assert.ok(global.AGENT114_CAREER_PILOT_UI.render(q).includes('Agent114 · Career transition'));
assert.equal(global.AGENT114_CAREER_PILOT_UI.render('marriage'),'');
const index=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');assert.ok(index.indexOf('a114_career_pilot.js')<index.indexOf('a114_career_pilot_ui.js'));assert.ok(index.indexOf('a114_career_pilot_ui.js')<index.indexOf('a103_event_finder_ui.js'));
console.log('Agent114 GST intervals, source lanes, comparison samples, historical-only and UI PASS');
