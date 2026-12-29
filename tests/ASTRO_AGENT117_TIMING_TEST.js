const assert=require('assert/strict'),fs=require('fs'),path=require('path');
const T=require('../src/predictions/analysis/a117_unified_timing');
const s=JSON.parse(fs.readFileSync(path.join(__dirname,'../docs/agent117/study.json')));
assert.equal(Object.values(T.WEIGHTS).reduce((a,b)=>a+b,0),100);
const p=T.index({kpNatal:{value:100}});assert.equal(p.score,100);assert.equal(p.coverage,12);assert.equal(p.low,12);assert.equal(p.high,100);
assert.equal(T.index({}).score,null);
const day=86400000;assert.equal(T.cadence(0,366*day),1);assert.equal(T.cadence(0,367*day),7);assert.equal(T.cadence(0,367*day,1),null);
const partial=T.electionIndex({rules:[{status:'clear'},{status:'conditional'},{status:'unknown'},{status:'note'}]});assert.equal(partial.score,75);assert.equal(partial.low,50);assert.equal(partial.coverage,100*2/3);
function inspect(x){const i=x.index;assert.equal(i.rows.length,15);assert.equal(i.coverage,100);const total=i.rows.reduce((sum,r)=>sum+r.weight*r.value/100,0);assert.ok(Math.abs(i.score-total)<1e-8);assert.ok(x.start<=x.t&&x.t<x.end);assert.equal(x.production,false);}
for(const x of s.exact)inspect(x.x);
for(const z of s.records)for(const x of z.z.rows)inspect(x);
for(const k of ['job','future']){let a=s[k].scan;assert.equal(a.asked,a.computed);assert.equal(a.samples.length,a.computed);for(const x of a.samples)inspect(x);for(const g of a.groups){assert.ok(g.start<=g.best.t&&g.best.t<g.end);assert.ok(g.samples>=1);}}
assert.equal(s.job.scan.samples.length,31);assert.equal(s.future.scan.samples.length,53);assert.equal(s.election.rows.length,168);
assert.equal(s.election.rows.filter(x=>x.status==='clear').length,14);
for(const e of s.election.rows){if(e.status==='clear')assert.equal(e.index.blocked,0);if(e.status==='blocked')assert.ok(e.index.blocked>0);}
assert.equal(T.HIST.marriage,undefined);assert.equal(T.HIST.hospitalization,undefined);
console.log('Agent117 weights, missing coverage, cadence, actual-date samples, Dasha boundaries, election vetoes and record-only whitelist PASS');
