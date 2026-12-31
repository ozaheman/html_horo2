'use strict';
const fs=require('fs'),assert=require('assert/strict'),path=require('path'),P=path.join(__dirname,'../src/predictions/analysis/');
for(const f of ['a56_vargas','a65_varga_transits','a82_event_cascade','a83_synced_evidence','a89_significators','a92_kp_sbc','a99_ashtakavarga','a100_av_phaladesh','a102_event_rank','a95_audit_data','a95_refinement','a103_catalog','a106_progressive','a107_request','a103_event_finder','a104_noon_archive','a104_history','a105_reverse_trace'])require(P+f);
require('../src/predictions/ui/a107_request_ui');require('../src/predictions/ui/a105_reverse_ui');require('../src/predictions/ui/a104_history_ui');
const R=global.AGENT105_REVERSE,H=global.AGENT104_HISTORY,M=global.AGENT103_FINDER,C=global.AGENT82_EVENT_CASCADE,U=global.AGENT105_REVERSE_UI,rs=JSON.parse(fs.readFileSync(process.argv[2]??require('path').join(__dirname,'fixtures','report.json')));
const day=86400000;
for(const r of rs){
 const annual=r.a105Annual.years;assert.equal(annual.length,r.name==='Native'?50:46);
 for(let i=0;i<annual.length;i++){const a=annual[i];assert.equal(a.mudda.length,9);assert.ok(Math.abs(a.residual)<1e-5);assert.ok(a.end-a.start>=360*day&&a.end-a.start<=370*day);assert.equal(a.mudda[0].start,a.start);assert.equal(a.mudda.at(-1).end,a.end);
 for(let j=0;j<a.mudda.length;j++){const p=a.mudda[j];assert.ok(p.end>p.start);if(j)assert.equal(a.mudda[j-1].end,p.start);assert.equal(R.annualAt(r,p.start).active.lord,p.lord);}
 if(i){assert.ok(Math.abs(annual[i-1].end-a.start)<=1);assert.equal(R.annualAt(r,a.start-1000).year,a.year-1);assert.equal(R.annualAt(r,a.start).year,a.year);}
 }
 assert.equal(R.annualAt({...r,a99:{...r.a99,ayan:'other'}},annual[10].start),null);
 for(const event of ['marriage','property_purchase','new_vehicle','office_buy','office_rent','employment','foreign_business']){
  const e=M.intents(r).find(x=>x.id===event);
  for(const lev of ['MD','AD','PD','SD']){const z=H.inspect(r,e,{day:'2010-06-01',level:lev}),x=R.trace(r,z),c=z.lanes[z.laneIndex].c,n=M.LEVEL[lev];assert.ok(x?.annual.q);assert.equal(x.annual.q.year,2009);assert.equal(x.methods.strict,C.evaluate(c,z.w,'full').gates[n]);assert.equal(x.methods.anchor,C.evaluate(c,z.w,'anchor').gates[n]);for(let i=0;i<4;i++){const q=x.s.rows[i],expected=[...new Set(x.s.rows.slice(0,i+1).flatMap(v=>v.links))].sort((a,b)=>a-b);assert.deepEqual(q.acc,expected);assert.deepEqual(q.accMissing,c.route.core.filter(h=>!expected.includes(h)));}assert.equal(x.methods.annualMudda,c.route.core.includes(x.annual.q.active.house));assert.ok(U.render(r,z,x).includes('Historical Varshaphala'));}
 }
 const e=M.resolve(r,'my marriage')[0],z=H.inspect(r,e,{day:'2010-06-01',level:'SD'});
 for(const method of ['strict','anchor','each','distributed','distributedAnchor','sameLords']){const scan=R.scan(r,z,{start:'2000-01-01',end:'2035-12-31',depth:'SD',method});assert.ok(Math.abs(scan.covered-(scan.end-scan.begin))<1);assert.ok(Math.abs(scan.known+scan.unknown-scan.covered)<1);assert.ok(Math.abs(scan.rows.reduce((s,w)=>s+w.end-w.start,0)-scan.matched)<1);for(const w of scan.rows){assert.ok(w.end>w.start);const active=C.active(r.a82.tree,(w.start+w.end)/2);if(method==='sameLords')assert.deepEqual(w.lords,[active.md,active.ad,active.pd,active.sd]);else assert.equal(R.stage(z.lanes[z.laneIndex].c,active,'SD').methods[method],true);}}
 const restricted=H.inspect(r,M.resolve(r,'getting bail')[0],{day:'2010-06-01'});assert.equal(R.trace(r,restricted),null);assert.throws(()=>R.scan(r,restricted,{start:'2000-01-01',end:'2020-01-01'}));
 const noTime=H.inspect(r,e,{day:'2010-06-01',time:'09:25',level:'AD'});assert.equal(noTime.av,null);assert.ok(R.trace(r,noTime).annual.q); // annual return is not a point-transit substitute
 console.log(r.name,'annual roots / 9 Mudda partitions / birthday boundary / 7 event routes × 4 depths / six interval tests / record-only PASS');
}
const rec=[{outcome:'event',reverse:{version:'105.0',methods:{strict:true}}},{outcome:'control',reverse:{version:'105.0',methods:{strict:false}}},{outcome:'event',version:'104.0.0'}];assert.deepEqual(R.summarize(rec).strict.event,{n:2,known:1,matched:1,unknown:1});assert.deepEqual(R.summarize(rec).strict.control,{n:1,known:1,matched:0,unknown:0});
console.log('Frozen old-record unknowns / control separation PASS');
