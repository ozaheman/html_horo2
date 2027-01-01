'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');
global.window=global;
require('../src/core/constant.js');
require('../src/features/ashtakvarga/ashtakvarga_core.js');
require('../src/predictions/analysis/a56_vargas.js');
require('../src/predictions/analysis/a99_ashtakavarga.js');
require('../src/predictions/analysis/a155_career_varga.js');
require('../src/predictions/analysis/a156_career_validation.js');
require('../src/predictions/analysis/a157_business_phaladesh.js');
const L=require('../src/predictions/analysis/a158_business_lifecycle.js'),J=global.AGENT156_CAREER,Q=global.AGENT157_BUSINESS;
const profiles=require('../docs/agent158/proof_profiles.json'),archive=require('../docs/agent158/proof_transits.json'),b=require('../docs/agent158/benchmark.json'),roster=require('../docs/agent158/roster.json');
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
assert.equal(hash(fs.readFileSync(path.join(__dirname,'../src/predictions/analysis/a158_business_lifecycle.js'))),b.hash);
assert.equal(hash(JSON.stringify(roster)),b.rosterHash);assert.equal(b.results.length,37);assert(b.results.every(x=>!x.error&&x.trace&&Object.values(x.methods).every(v=>typeof v==='boolean')));
const group=b.groups[0];assert(group.methods.every(x=>x.pos===10&&x.neg===2&&x.knownNoons===180));assert.equal(b.groups[1].methods[0].pos,21);assert.equal(b.groups[2].methods[0].pos,1);
assert.equal(L.get('proposal').id,'proposal');assert.notEqual(L.get('meeting').label,L.get('award').label);
assert.equal(Object.keys(archive).length,592);const day=86400000;
const utc=x=>Date.parse(x+'T00:00:00+04:00');
assert.equal(L.sampleTimes(utc('2027-02-01'),utc('2027-03-01'),4).length,4);
assert.equal(L.sampleTimes(utc('2028-02-01'),utc('2028-03-01'),4).length,5);
const bounds=L.monthBounds(utc('2027-01-26'),utc('2027-03-02'),4);assert.equal(bounds.length,3);assert.equal(bounds[0].start,utc('2027-01-26'));assert.equal(bounds[2].end,utc('2027-03-02'));assert.equal(bounds.reduce((a,x)=>a+x.end-x.start,0),35*day);
const good=(s,t)=>({start:s,end:t,ps:['Mars','Venus'],s:{methods:{distributed:true},coverage:[3,7],opposition:[]}});
const seq=L.ordered(['enquiry','meeting','award'],{enquiry:[good(10,20)],meeting:[good(5,9),good(15,30)],award:[good(24,40)]},0,50,'distributed',-1,0);assert.deepEqual(seq.map(x=>x.window.start),[10,15,24]);assert.equal(L.ordered(['enquiry','award'],{award:[good(10,20)]},0,50,'distributed')[1].state,'blocked-by-earlier-stage');assert.equal(L.ordered(['enquiry','award'],{award:[good(10,20)]},0,50,'distributed',0,0)[1].window.start,10);
const provider=t=>archive[t],options={start:utc('2027-01-01'),end:utc('2028-01-01'),offset:4,level:'PD',method:'distributed',workflow:'milestone',completedThrough:-1,focus:'award',gap:1};
for(const p of profiles){assert.equal(p.av.total,337);const r=L.run(p,options,provider);assert.equal(r.months.length,12);assert.equal(r.transitCount,59);for(const id of r.ids){const total=r.months.reduce((a,m)=>a+m.cells[id].ex.covered,0);assert.equal(total,options.end-options.start);for(const m of r.months){const c=m.cells[id];assert(c.ex.matched<=c.ex.known&&c.ex.known<=c.ex.total);assert.equal(c.obs.length,m.samples);for(const x of c.obs){assert(x.tr&&x.tr.avRows.length===4);assert.equal(x.tr.avRows.find(z=>z.g==='Rahu').points,null);assert(x.methods.kpBav!==true||x.methods.distributed&&x.methods.bav);assert.deepEqual(x.ps,J.active(p.tree,x.at).slice(0,3).map(y=>y.lord));}}}
for(const method of L.KP_METHODS){const m={...options,method,start:utc('2027-02-01'),end:utc('2027-03-01'),level:'SD',workflow:'final',focus:'receipt'};const q=L.run(p,m,provider);const expected=Q.exposure(Q.scan(p,L.get('receipt'),m.start,m.end,'SD'),m.start,m.end,method);assert.deepEqual(q.months[0].cells.receipt.ex,expected);}
const missing=L.run({...p,av:null},{...options,end:utc('2027-02-01')},()=>null);assert.equal(missing.transitCount,0);assert.equal(missing.months[0].cells.award.counts.bav.known,0);assert.equal(missing.months[0].cells.award.counts.kpBav.known,0);
const x=L.checkDate(p,'award',L.sampleTimes(options.start,options.end,4)[0],provider);assert(x.tr);assert(L.dateHTML(x,4,'occurred').includes('User reports occurred'));assert(L.render(p,r).includes('Profit — record only'));assert(L.render(p,r).includes('not occurrence probabilities'));
const els={};const host={innerHTML:'',querySelector(sel){const k=sel.match(/"([^"]+)"/)[1];return els[k]??=( {value:{workflow:'milestone',completed:'-1',from:'2027-01-01',to:'2027-01-31',offset:'4',level:'PD',method:'distributed',gap:'1',focus:'award',past:'2027-01-01',actual:'occurred'}[k]||'',innerHTML:'',textContent:'',events:{},addEventListener(n,f){this.events[n]=f;}} );}};
L.mount(host,null,null,{data:p,provider});els.run.events.click();assert(els.results.innerHTML.includes('Monthly business calendar'));els.check.events.click();assert(els.record.innerHTML.includes('User reports occurred'));els.gap.value='-1';els.run.events.click();assert(els.status.textContent.includes('Gap must'));
}
assert.throws(()=>L.run(profiles[0],{...options,end:options.start+1101*day},provider),/1,100/);
console.log('Agent158: 37 historical endpoints, two real charts, 592 archived samples, exact month splits, 4 depth methods, blocked ordering, date replay, missing data and mount interactions verified.');
