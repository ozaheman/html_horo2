'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const base=path.join(__dirname,'../docs/validation/');
const r=JSON.parse(fs.readFileSync(base+'ASTRO_AGENT59_VALIDATION_RESULTS.json'));
const ext=r.extended;
assert.equal(r.totalPeople,135);assert.equal(r.totalObservations,411);
assert.deepEqual(r.stages.holdout,{observations:61,positive:30,negative:31,people:8});
assert.equal(ext.summary.timedRows,28);assert.equal(ext.summary.timedPeople,10);
assert.equal(r.holdoutRows.length,61);
const ids=new Set(r.holdoutProfiles.map(p=>p.id));assert.ok(ext.profiles.every(p=>!ids.has(p.id)));
assert.ok(r.holdoutRows.every(e=>ids.has(e.person)));
for(const m of r.holdoutRank){
 assert.equal(m.positive,30);assert.equal(m.negative,31);
 assert.equal(m.hit+m.miss+m.abstPos,30);assert.equal(m.fp+m.tn+m.abstNeg,31);
 if(m.balanced!==null)assert.ok(m.balanced>=0&&m.balanced<=1);
}
const ad=r.holdoutRank.find(m=>m.method==='ADSL');assert.equal(ad.hit,23);assert.equal(ad.fp,19);
assert.equal(ext.categories['Fraud conviction'].scoreable,0);assert.equal(ext.categories['Sentencing'].scoreable,0);assert.equal(ext.categories['Custody entry'].scoreable,0);
for(const c of Object.values(ext.categories))assert.ok(c.ranking.every(m=>m.negative===0&&!m.eligible));
const holmes=ext.profiles.find(p=>p.id==='p122');assert.equal(holmes.birth.time,null);assert.equal(holmes.status,'date-only');
assert.ok(ext.rows.filter(e=>e.person==='p122').every(e=>e.status==='date-only'));
assert.equal(Object.keys(ext.holmes.planetRanges).length,9);
assert.ok(Object.values(ext.holmes.planetRanges).every(x=>x.length===25));
assert.deepEqual([...new Set(ext.holmes.planetRanges.Moon.map(x=>x.nakshatra))],[23,24]);
assert.deepEqual(ext.rows.filter(e=>e.person==='p129'&&e.ordinal).map(e=>e.ordinal).sort((a,b)=>a-b),[1,2,3,4,5,6,7,8]);
assert.ok(r.policy.freeze.includes('unchanged'));
assert.equal(r.routes.award.holdout.negative,31);assert.equal(r.routes.award.holdout.positive,7);
const html=fs.readFileSync(base+'ASTRO_AGENT59_VALIDATION_PREVIEW.html','utf8');
let count=0;for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)){new vm.Script(m[1]);count++}
assert.ok(count>3);
assert.ok(!/<script[^>]+src=/.test(html));console.log('AGENT59 VALIDATION PASS; inline scripts parsed:',count);
