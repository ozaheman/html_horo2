'use strict';
const assert=require('assert/strict'),fs=require('fs');
require('../src/predictions/analysis/a56_vargas.js');
require('../src/predictions/analysis/a155_career_varga.js');
const J=require('../src/predictions/analysis/a156_career_validation.js');
require('../src/predictions/analysis/a156_benchmark_data.js');
const profiles=require('../docs/agent156/proof_profiles.json'),b=require('../docs/agent156/benchmark.json'),r=require('../docs/agent156/roster.json');
assert.equal(J.MODES.length,4);assert.equal(J.EVENTS.length,15);assert.equal(b.results.length,133);
assert.equal(b.summary.positive,89);assert.equal(b.summary.negative,44);assert.equal(b.summary.people,54);assert.equal(r.records.length,133);
assert.ok(b.results.every(x=>x.source.startsWith('https://')&&x.error==null));
for(const x of b.methods){assert.equal(x.pos+x.neg+x.unknown,133);assert.ok(x.tp<=x.pos&&x.fp<=x.neg);}
for(const p of profiles){assert.equal(J.work(p).length,4);assert.equal(J.industry(p).length,16);assert.ok(J.kk(p.charts,p.kp));assert.equal(J.active(p.tree,p.at).length,4);
 const start=p.at-86400000,end=p.at+86400000;
 for(const lvl of ['AD','PD','SD']){const rows=J.candidates(p,J.get('promotion'),start,end,lvl);assert.ok(rows.length);assert.equal(rows[0].start,start);assert.equal(rows.at(-1).end,end);for(let i=1;i<rows.length;i++)assert.ok(Math.abs(rows[i-1].end-rows[i].start)<1);assert.ok(rows.every(x=>x.ps.length===({AD:2,PD:3,SD:4})[lvl]));}
 const output=J.render(p,{event:'promotion',level:'SD',start,end});assert.ok(output.includes('Historical career validation'));assert.ok(output.includes('Occupation-label replay'));assert.ok(output.includes('source ledger'));assert.ok(output.includes('MD one-hit'));
 const no=J.evidence({...p,kp:null},J.get('promotion'),J.active(p.tree,p.at));assert.equal(no.checks.kpDistributed,null);assert.equal(no.checks.sslUnion,null);
 const nodes={}; const host={innerHTML:'',querySelector:q=>{const k=q.match(/"([^"]+)"/)[1];return nodes[k]??=( {value:({event:'promotion',level:'AD',order:'chronology',from:'2027-01-01',to:'2027-02-01',at:'2027-01-01'})[k]||'',innerHTML:'',textContent:'',addEventListener(type,fn){this[type]=fn;}});}};
 J.mount(host,null,null,{data:p});assert.ok(nodes.result.innerHTML.includes('Promotion'));nodes.event.value='expansion';nodes.event.change();assert.ok(nodes.result.innerHTML.includes('Business expansion'));
}
assert.ok(fs.readFileSync(require('path').join(__dirname,'../src/predictions/ui/a68_report_ui.js'),'utf8').includes('AGENT156_CAREER.mount'));
console.log('Agent156: 133 observed endpoints, 54 profiles, 2 real chart snapshots; 4 work modes, 16 sectors, 15 event rules, AD/PD/SD exact overlaps, unavailable handling and mount events verified.');
