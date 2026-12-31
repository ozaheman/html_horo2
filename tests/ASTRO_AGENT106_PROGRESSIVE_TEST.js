'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),P=path.join(__dirname,'../src/predictions/analysis/');
for(const f of ['a82_event_cascade','a83_synced_evidence','a89_significators','a92_kp_sbc','a99_ashtakavarga','a100_av_phaladesh','a102_event_rank','a95_audit_data','a95_refinement','a103_catalog','a106_progressive','a107_request','a103_event_finder','a104_noon_archive','a104_history','a105_reverse_trace'])require(P+f);
const A=global.AGENT106_PROGRESSIVE,M=global.AGENT103_FINDER,C=global.AGENT82_EVENT_CASCADE,R=global.AGENT105_REVERSE,H=global.AGENT104_HISTORY;
const w={md:'Mars',ad:'Venus',pd:'Mercury',sd:'Jupiter'};
function make(sl,core=[4,11,12],natal=true){
 return {route:{core,cusp:4,id:'home_buy_source'},natal:{full:natal,anchor:true},planets:Object.fromEntries(Object.values(w).map((g,i)=>[g,{slHouses:sl[i],nlHouses:[4,11,12],sslHouses:[],links:[4,11,12]}]))};
}
const x=(sl,d='SD',core,natal)=>A.evaluate(make(sl,core,natal),w,d);
let q=x([[4],[11],[],[12]]);assert.equal(q.mdEligible,true);assert.equal(q.complete,true);assert.equal(q.completionDepth,'SD');assert.deepEqual(q.rows.map(r=>r.added),[[4],[11],[],[12]]);
assert.equal(x([[4],[11],[],[12]],'MD').searchMatch,true);assert.equal(x([[4],[11],[],[12]],'MD').complete,false);assert.equal(x([[4],[11],[],[12]],'AD').searchMatch,false);
q=x([[6,11],[12],[4],[]]);assert.equal(q.complete,true);assert.equal(q.completionDepth,'PD');
assert.equal(x([[4,11,12],[],[],[]]).completionDepth,'MD');
assert.equal(x([[12],[4,11],[],[]]).completionDepth,'AD');
assert.equal(x([[6],[4],[11],[12]]).complete,false);
assert.equal(x([[6],[4],[11],[12]],'SD',[4,6,11,12]).complete,true);
assert.equal(x([[],[4,11,12],[],[]]).complete,false);
assert.equal(x([null,[4,11,12],[],[]]).complete,null);
assert.equal(x([[4],null,[11],[12]]).complete,true);
assert.equal(x([[4],null,[11],[]]).complete,null);
assert.equal(x([[4],[11],[],[12]],'SD',[4,11,12],false).complete,false);
assert.equal(A.evaluate(make([[4],[11],[],[12]],[4,11,12],false),w,'SD','anchor').complete,true);
assert.equal(A.evaluate({...make([[4],[11],[],[12]]),recordOnly:true},w),null);
assert.equal(A.contrasting(make([[4,3],[11,5],[],[12,10]]),w).complete,true);
assert.equal(x([[4,3],[11,5],[],[12,10]]).complete,true);
console.log('Synthetic regression: MD H4, H6+H11, H12, full MD, financing H6, absent MD, missing SL, CSL, contrast, no forced SSL/contact PASS');
const rs=JSON.parse(fs.readFileSync(process.argv[2]??require('path').join(__dirname,'fixtures','report.json')));
for(const r of rs){
 const property=M.resolve(r,'buying a new house')[0],ls=M.compileLanes(r,property),std=ls[A.defaultLane(property,ls)];
 assert.deepEqual(std.c.route.core,[4,11,12]);assert.ok(ls.some(l=>JSON.stringify(l.c.route.core)==='[4,6,11,12]'));assert.ok(ls.some(l=>JSON.stringify(l.c.route.core)==='[1,4,6,9,12]'));
 for(const [id,core] of [['property_possession',[4,9,11]],['property_sale',[3,5,10]],['purchase_agreement',[3,6,9,11]]]){const e=M.intents(r).find(x=>x.id===id),ls=M.compileLanes(r,e);assert.deepEqual(ls[A.defaultLane(e,ls)].c.route.core,core);}
 let inspected=0,windows=0;
 for(const id of ['marriage','property_purchase','new_vehicle','office_buy','office_rent','employment','foreign_business','property_possession','purchase_agreement','property_sale']){
  const e=M.intents(r).find(x=>x.id===id);for(const depth of ['MD','AD','PD','SD']){
   const opt={...M.defaults(r),start:'2000-01-01',end:'2002-01-01',level:depth},s=M.search(r,e,opt);
   for(const lane of s.lanes)for(const mode of ['progressive','progressiveAnchor']){
    const scan=lane[mode],n=M.LEVEL[depth],ps=C.partitions(r.a82.tree,s.o.a,s.o.b);
    const expected=ps.filter(t=>A.evaluate(lane.c,t,depth,mode==='progressiveAnchor'?'anchor':'full').searchMatch===true).reduce((sum,t)=>sum+t.end-t.start,0);
    assert.ok(Math.abs(scan.duration-expected)<1);
    for(const a of scan.rows){const p=C.active(r.a82.tree,(a.start+a.end)/2),b=A.evaluate(lane.c,p,depth,mode==='progressiveAnchor'?'anchor':'full');assert.equal(b.searchMatch,true);assert.equal(b.mdEligible,true);if(n>1)assert.equal(b.complete,true);assert.deepEqual(a.coveredCore,b.covered);assert.deepEqual(a.missingCore,b.missing);windows++;}
   }
   const z=H.inspect(r,e,{day:'2010-06-01',level:depth,lane:A.defaultLane(e,s.lanes)}),t=R.trace(r,z);assert.ok(t);assert.equal(t.methods.progressiveSL,t.s.progressive.searchMatch);assert.equal(z.methods.kpProgressive,t.methods.progressiveSL);inspected++;
  }
 }
 const z=H.inspect(r,property,{day:'2010-06-01',level:'SD',lane:A.defaultLane(property,ls)}),s=R.scan(r,z,{start:'2000-01-01',end:'2035-12-31',depth:'SD',method:'progressiveSL'});
 assert.ok(Math.abs(s.known+s.unknown-s.covered)<1);
 for(const a of s.rows){let b=A.evaluate(std.c,C.active(r.a82.tree,(a.start+a.end)/2),'SD');assert.equal(b.complete,true);assert.deepEqual(a.houses,b.covered);}
 assert.equal(M.search(r,M.resolve(r,'getting bail')[0]).lanes.length,0);
 console.log(r.name,inspected+' historical route-depth checks, '+windows+' verified search windows, '+s.rows.length+' similar property windows PASS');
}
const stats=R.summarize([{outcome:'event',reverse:{version:'105.0',methods:{strict:true}}},{outcome:'event',reverse:{version:'106.0',methods:{strict:false,progressiveSL:true}}}]);
assert.equal(stats.progressiveSL.event.known,1);assert.equal(stats.progressiveSL.event.unknown,1);assert.equal(stats.strict.event.known,2);
console.log('Frozen records compatibility PASS');
