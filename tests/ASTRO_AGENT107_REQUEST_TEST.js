'use strict';
const fs=require('fs'),assert=require('assert/strict'),path=require('path'),P=path.join(__dirname,'../src/predictions/analysis/');
for(const f of ['a56_vargas','a65_varga_transits','a82_event_cascade','a83_synced_evidence','a89_significators','a92_kp_sbc','a99_ashtakavarga','a100_av_phaladesh','a102_event_rank','a95_audit_data','a95_refinement','a103_catalog','a106_progressive','a107_request','a103_event_finder','a104_noon_archive','a104_history','a105_reverse_trace'])require(P+f);
require('../src/predictions/ui/a107_request_ui');
const A=global.AGENT107_REQUEST,M=global.AGENT103_FINDER,P106=global.AGENT106_PROGRESSIVE,C=global.AGENT82_EVENT_CASCADE,H=global.AGENT104_HISTORY,R=global.AGENT105_REVERSE,U=global.AGENT107_REQUEST_UI;
const w={md:'Jupiter',ad:'Venus',pd:'Mercury',sd:'Saturn'};
function fixture(id,core,NL,SL,natal=true){return {route:{id,core,cusp:id==='marriage'?7:4},natal:{full:natal,anchor:true,base:core,cusp:id==='marriage'?7:4,csl:'Jupiter',cslLayers:{}},planets:Object.fromEntries(Object.values(w).map((g,i)=>[g,{nlHouses:NL[i],slHouses:SL[i],sslHouses:[],nl:'Saturn',sl:'Mercury',ssl:'Venus',links:NL[i]??[]}]))};}
let c=fixture('home_buy_source',[4,11,12],[[4],[11],[],[12]],[[3],[],[8],[12]]);
let q=A.analyze(c,w,'SD');assert.equal(q.nlf.complete,true);assert.equal(q.slf.mdEligible,false);assert.equal(q.slf.complete,false);assert.equal(q.rows[0].resultant.status,'challenging');assert.deepEqual(q.summary.challenge,[3,8]);assert.deepEqual(q.summary.overlap,[12]);assert.equal(q.summary.status,'mixed');
assert.equal(A.timing(c,w,'MD').searchMatch,true);assert.equal(A.timing(c,w,'MD').complete,false);assert.equal(A.timing(c,w,'PD').searchMatch,false);assert.equal(A.timing({...c,recordOnly:true},w),null);
c=fixture('home_buy_source',[4,11,12],[[6],[4,11,12],[],[]],[[4],[11],[],[12]]);q=A.analyze(c,w);assert.equal(q.slf.complete,true);assert.equal(q.nlf.complete,false);
c=fixture('home_buy_source',[4,11,12],[[4],null,[11],[12]],[[4],[11],[],[12]]);assert.equal(A.timing(c,w).complete,true);assert.equal(A.timing(c,w,'PD').complete,null);
c=fixture('home_buy_source',[4,11,12],[null,[4,11,12],[],[]],[[4],[11],[],[12]]);assert.equal(A.timing(c,w).complete,null);
c=fixture('home_buy_source',[4,11,12],[[4,11,12],[],[],[]],[[4],[11],[],[12]],false);assert.equal(A.timing(c,w).complete,false);assert.equal(A.timing(c,w,'SD','anchor').complete,true);
c=fixture('employment',[2,6,10],[[2],[6],[10],[]],[[2],[6],[10],[8]]);assert.equal(A.analyze(c,w).summary.status,'support-unqualified');assert.equal(A.policy(c).challenging,null);
assert.equal(A.resultant([7,8],A.policy(fixture('marriage',[2,7,11],[],[]))).status,'mixed');assert.equal(A.resultant([12],A.policy(fixture('property_purchase',[2,4,11],[],[]))).status,'mixed');
console.log('NL and SL independence, notes adverse context, H12 dual role, MD gate, missing data, CSL, restricted routes PASS');
for(const r of JSON.parse(fs.readFileSync(process.argv[2]??require('path').join(__dirname,'fixtures','report.json')))){
 let e=M.resolve(r,'marriage')[0],ls=M.compileLanes(r,e);assert.deepEqual(ls[0].c.route.core,[2,7,11]);assert.deepEqual(ls.at(-1).c.route.core,[3,7,11]);assert.equal(ls.at(-1).c.route.id,'marriage_notes');
 let n=0,checked=0;
 for(const id of ['marriage','property_purchase','employment','office_buy','office_rent','staff_recruitment','new_vehicle','property_sale','college_admission','pilgrimage']){
  e=M.intents(r).find(x=>x.id===id);
  for(const depth of ['MD','AD','PD','SD']){
   const z=M.search(r,e,{...M.defaults(r),start:'2020-01-01',end:'2023-12-31',ref:'2022-01-01',level:depth});
   for(const l of z.lanes)for(const [k,mode] of [['nlLed','full'],['nlLedAnchor','anchor']]){
    const scan=l[k],ps=C.partitions(r.a82.tree,z.o.a,z.o.b),ms=ps.filter(w=>A.timing(l.c,w,depth,mode).searchMatch===true).reduce((s,w)=>s+w.end-w.start,0);assert.ok(Math.abs(ms-scan.duration)<1);
    for(const v of scan.rows){let x=A.timing(l.c,C.active(r.a82.tree,(v.start+v.end)/2),depth,mode);assert.equal(x.searchMatch,true);assert.deepEqual(v.coveredCore,x.covered);n++;}
   }
   const l=z.lanes[P106.defaultLane(e,z.lanes)],html=U.summary(r,z,l,'When can I '+e.label+'?');assert.ok(html.includes('Answer to the native'));assert.ok(html.includes('NL-led topic'));assert.ok(html.includes('Nearest matching rule intervals'));assert.ok(html.includes('Resultant'));
   const history=H.inspect(r,e,{day:'2020-06-01',level:depth,lane:P106.defaultLane(e,z.lanes)}),trace=R.trace(r,history);assert.equal(trace.methods.nlLed,trace.s.request.nlf.searchMatch);assert.equal(history.methods.kpNL,trace.methods.nlLed);checked++;
  }
 }
 e=M.resolve(r,'property purchase')[0];const h=H.inspect(r,e,{day:'2020-06-01',level:'SD'});const sc=R.scan(r,h,{start:'2020-01-01',end:'2023-12-31',depth:'SD',method:'nlLedAnchor'});for(const v of sc.rows){let x=A.timing(h.lanes[h.laneIndex].c,C.active(r.a82.tree,(v.start+v.end)/2),'SD','anchor');assert.equal(x.searchMatch,true);assert.deepEqual(v.houses,x.covered);}
 for(const s of ['getting bail','hospitalization','winning lottery','getting insurance money'])assert.equal(M.search(r,M.resolve(r,s)[0]).lanes.length,0);
 console.log(r.name,checked+' request / historical views and '+n+' exact NL windows verified');
}
const summary=R.summarize([{outcome:'event',reverse:{version:'106.0',methods:{progressiveSL:true}}},{outcome:'event',reverse:{version:'107.0',methods:{nlLed:true}}}]);assert.equal(summary.nlLed.event.known,1);assert.equal(summary.nlLed.event.unknown,1);
console.log('Original frozen record compatibility PASS');
