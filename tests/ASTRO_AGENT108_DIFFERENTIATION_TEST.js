'use strict';
const fs=require('fs'),assert=require('assert/strict'),P=require('path').join(__dirname,'../src/predictions/analysis/');
for(const f of ['a56_vargas','a65_varga_transits','a82_event_cascade','a83_synced_evidence','a89_significators','a92_kp_sbc','a99_ashtakavarga','a100_av_phaladesh','a102_event_rank','a95_audit_data','a95_refinement','a103_catalog','a106_progressive','a107_request','a103_event_finder','a104_noon_archive','a104_history','a105_reverse_trace','a108_differentiation','a108_pilot']) require(P+f);
require('../src/predictions/ui/a107_request_ui');require('../src/predictions/ui/a108_differentiation_ui');
const D=global.AGENT108_DIFFERENTIATION,M=global.AGENT103_FINDER,C=global.AGENT82_EVENT_CASCADE,P106=global.AGENT106_PROGRESSIVE,U=global.AGENT108_DIFFERENTIATION_UI;
const w={md:'Jupiter',ad:'Venus',pd:'Mercury',sd:'Saturn'};
function make(id,core,cusp,sl,full=true){return {route:{id,label:id,core,cusp,signature:[core[0]]},natal:{full,anchor:true,base:core,cusp,csl:'Jupiter',cslLayers:{}},planets:Object.fromEntries(Object.values(w).map((g,i)=>[g,{slHouses:sl[i],nlHouses:sl[i],sslHouses:[],links:sl[i]}]))};}
const a=make('a',[4,11,12],4,[[4],[11],[],[12]]),b=make('b',[4,11,12],4,[[4],[11],[],[12]]),c=make('c',[4,9,11],4,[[4],[11],[],[12]]),u=make('u',[4,9,11],4,[[4],[11],[],null]);
const plan=(rivals)=>({c:a,e:{id:'a'},rivals:rivals.map(x=>({e:{id:x.route.id,label:x.route.id},label:'test',c:x}))});
let z=D.point({},plan([b,c]),w,'SD','progressive',false);assert.equal(z.state,'overlap');assert.equal(z.items[0].equivalent,true);assert.deepEqual(z.items[1].onlyRival,[9]);assert.deepEqual(z.items[1].onlySelected,[12]);
assert.equal(D.point({},plan([c]),w,'SD','progressive',false).state,'selected-only');
assert.equal(D.point({},plan([u]),w,'SD','progressive',false).state,'unresolved');
assert.equal(D.point({},plan([]),w,'SD','progressive',false).state,'unresolved');
assert.equal(D.point({},plan([c]),null,'SD','progressive',false).state,'unknown');
assert.equal(D.gate(a,w,'MD','progressive'),true);assert.equal(D.gate(a,w,'AD','progressive'),false);
assert.equal(D.historySummary([{outcome:'event'},{outcome:'event',differentiation:{version:'108.0',result:'overlap'}}]).event.unknown,1);
console.log('Synthetic overlap, same geometry, distinct houses, unknown, no-rival and historical freeze PASS');
for(const r of JSON.parse(fs.readFileSync(process.argv[2]??require('path').join(__dirname,'fixtures','report.json')))){
 let count=0,ids=['property_purchase','new_vehicle','office_buy','office_rent','employment','promotion','job_change','business_launch','business_enquiry','project_award','business_contract','payment_receipt','earned_income'];
 const t=M.parse('2022-06-01'),end=M.parse('2023-06-01'),inst=C.active(r.a82.tree,t),parts=C.partitions(r.a82.tree,t,end);
 for(const id of ids){const e=M.intents(r).find(x=>x.id===id),ls=M.compileLanes(r,e),l=ls[P106.defaultLane(e,ls)],p=D.config(r,e,l);assert.ok(p.rivals.length);assert.ok(p.rivals.every(x=>!x.c.recordOnly));
  for(const depth of ['MD','AD','PD','SD'])for(const mode of ['progressive','nlLed']){const q=D.range(r,p,t,end,depth,mode,t);assert.ok(Math.abs(Object.values(q.joint).reduce((x,y)=>x+y,0)-(end-t))<1);assert.ok(q.pair.every(x=>Math.abs(x.selectedOnly+x.both+x.rivalOnly+x.neither+x.unknown-(end-t))<1));
   const direct=parts.filter(w=>D.gate(l.c,w,depth,mode)===true).reduce((s,w)=>s+w.end-w.start,0);assert.ok(Math.abs(q.joint.selectedOnly+q.joint.overlap+q.joint.unresolved-direct)<1);
   for(const x of q.windows){assert.equal(D.gate(l.c,C.active(r.a82.tree,(x.start+x.end)/2),depth,mode),true);assert.ok(x.end>x.start);}
   count++;
  }
  const h=U.render(r,e,l,t,'SD','progressive');assert.ok(h.includes('Event differentiation')&&h.includes('Alternative activity')&&h.includes('Karaka and divisional'));
  const snap=D.snapshot(r,e,l,inst,'SD');assert.equal(snap.version,'108.0');assert.equal(snap.rivals.length,p.rivals.length);
 }
 const e=M.intents(r).find(x=>x.id==='payment_receipt'),l=M.compileLanes(r,e)[0],p=D.config(r,e,l),z=D.point(r,p,inst);assert.ok(z.items.find(x=>x.id==='earned_income').equivalent);
 for(const id of ['employment','promotion','business_launch','job_change','business_contract']){const e=M.intents(r).find(x=>x.id===id),ls=M.compileLanes(r,e);assert.ok(ls.length>1);assert.equal(P106.defaultLane(e,ls),0);}
 for(const id of ['lottery_win','hospitalization','custody_entry','insurance']){const e=M.intents(r).find(x=>x.id===id);assert.equal(D.config(r,e,M.compileLanes(r,e)[0]),null);}
 console.log(r.name,count+' exact interval exposure / conservation checks PASS');
}
const p=global.AGENT108_PILOT;assert.equal(p.summary.progressive.events.n,5);for(const x of Object.values(p.summary))assert.equal(x.nearby.n,84);assert.ok(U.pilot().includes('not new cases'));
console.log('Historical pilot cohort integrity PASS');
