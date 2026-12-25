/* Agent57. Event-specific, frozen research screens; no outcome or cohort in scoring. */
(function(root){
'use strict';
const A=()=>root.AGENT55_REFINEMENT,M=()=>root.AGENT56_METHODS,F=Number.isFinite,U=a=>[...new Set(a)].sort((a,b)=>a-b),H=a=>Array.isArray(a)&&a.every(h=>Number.isInteger(h)&&h>=1&&h<=12),mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null,frac=(a,b)=>b.length?a.filter(x=>b.includes(x)).length/b.length:0,has=(a,b)=>a.some(x=>b.includes(x)),round=x=>Math.round(x*1000)/1000;
const spiritual=['guru_meeting','initiation','spiritual_teaching','ashram','consecration','pilgrimage','spiritual_role','retreat'];
const overrides={
 marriage:{core:[2,7,11],divs:[1,9],kp:60,karaka:['Venus'],checks:['SBC','Varshaphala']},
 property_purchase:{core:[4,11],divs:[1,4,16],kp:55,karaka:['Mars'],checks:['Ashtakavarga','Varshaphala']},
 business_launch:{core:[2,7,10,11],divs:[1,9,10],kp:65,karaka:['Jupiter'],checks:['Ashtakavarga','Jaimini']},
 promotion:{core:[2,6,10,11],divs:[1,5,10],kp:55,karaka:['Sun','Saturn'],checks:['Jaimini','Varshaphala']},
 higher_education:{divs:[1,5,24],kp:45,karaka:['Mercury','Jupiter'],checks:['Varshaphala','Jaimini']},
 business_contract:{core:[2,3,7,11],divs:[1,9,10],kp:60,karaka:['Mercury','Jupiter'],checks:['Ashtakavarga','Jaimini']},
 school_foundation:{divs:[1,4,24],kp:50,karaka:['Mercury','Jupiter'],checks:['Varshaphala','Jaimini']},
 award:{divs:[1,5,10],karaka:['Sun','Jupiter']},fame_milestone:{divs:[1,5,10],karaka:['Sun']},
 vehicle:{divs:[1,4,16],karaka:['Venus','Mars'],checks:['Ashtakavarga','Varshaphala']},
 children:{divs:[1,7,9],karaka:['Jupiter']},
 earned_income:{divs:[1,2,10],karaka:['Jupiter','Mercury'],checks:['Ashtakavarga','Varshaphala']},
 wealth_milestone:{divs:[1,2,9],karaka:['Jupiter','Venus'],checks:['Ashtakavarga','Varshaphala']}
};
const karakas=[['Sun'],['Jupiter','Mercury'],['Mars','Mercury'],['Moon','Mars'],['Jupiter'],['Mars','Saturn'],['Venus','Mercury'],['Saturn'],['Jupiter'],['Sun','Saturn'],['Jupiter'],['Saturn','Ketu']];
const catalog=Object.freeze(Object.fromEntries(Object.values(A().CATALOG).map(e=>{
 const o=overrides[e.id]??{},sp=spiritual.includes(e.id),core=U(o.core??(sp?[...e.core,5,9,12]:e.core)),required=U(o.core??e.required),kp=sp?35:o.kp??50;
 return [e.id,Object.freeze({...e,core,required,support:e.support.filter(h=>!core.includes(h)),competing:e.competing.filter(h=>!core.includes(h)),divs:U(sp?[1,9,20]:o.divs??[1,9,e.div]),kp,varga:100-kp,karaka:sp?['Jupiter','Ketu']:o.karaka??karakas[e.cusp-1],checks:o.checks??(sp?['Jaimini','SBC']:['Jaimini','Varshaphala']),group:sp?'spirituality':e.id})];
})));
const POLICY=Object.freeze({version:'Agent57.1 frozen event relevance hypotheses',support:.60,caution:.60,chartCoverage:2/3,clockMinutes:5,
 note:'KP and one grouped varga family only. Fixed role weights are research assumptions, not learned accuracy. Natal cusp promise and MD/AD/PD star/sub chain required; SSL traced separately. Context never compensates for failed or unavailable primary evidence. No prospective evaluation.'});
function cuspClock(variants){
 const v=variants??[];if(v.length!==3||v.some(x=>x.error||!x.star||!x.sub||!x.ssl||!Number.isInteger(x.asc)))return null;
 return v.every(x=>['star','sub','ssl','asc'].every(k=>x[k]===v[1][k]));
}
function kp(ctx,e,w,clock){
 const cusp=ctx?.kpComplete?ctx.kpData?.cuspLords?.find(x=>x.house===e.cusp):null,pr=ctx?.profiles??{},cp=pr[cusp?.subLord]?.combined,cs=pr[cusp?.subSubLord]?.combined,levels=[w.md,w.ad,w.pd].map(g=>({g,star:pr[g]?.star,sub:pr[g]?.sub,ssl:pr[g]?.ssl,direct:pr[g]?.direct,starHouses:pr[g]?.starHouses,subHouses:pr[g]?.subHouses,sslHouses:pr[g]?.sslHouses}));
 const base={cusp:cusp?{h:e.cusp,star:cusp.nakLord,sub:cusp.subLord,ssl:cusp.subSubLord,links:cp,sslLinks:cs}:null,levels,clock};
 if(!H(cp)||!H(cs)||levels.some(p=>!H(p.starHouses)||!H(p.subHouses)||!H(p.sslHouses)))return {...base,s:null,c:null,gate:null,reason:'incomplete cusp or MD/AD/PD links'};
 const sets=levels.map(p=>U([...p.starHouses,...p.subHouses])),chain=U(sets.flat()),anchor=cp.includes(e.cusp),required=e.required.every(h=>chain.includes(h)),contacts=sets.filter(x=>has(x,e.core)).length,
 s=.4*frac(cp,e.core)+.4*frac(chain,e.core)+.2*contacts/3,c=.4*frac(cp,e.competing)+.6*frac(chain,e.competing);
 const rawGate=anchor&&required&&contacts===3;
 return {...base,chain,anchor,required,missing:e.required.filter(h=>!chain.includes(h)),contacts,s,c,rawGate,gate:clock===true?rawGate:null,reason:clock!==true?'cusp clock sensitivity / untested':!anchor?'cusp sub-lord does not link anchor':!required?'required chain houses missing':contacts!==3?'inactive period level':'strict links present'};
}
function link(c,g){const p=c?.planets?.[g];return p&&H([p.house])&&Array.isArray(c.houses)?U([p.house,...c.houses.filter(x=>x.lord===g).map(x=>x.house)]):null;}
function vargas(p,e,w){
 const gs=[w.md,w.ad,w.pd],rows=e.divs.map(d=>{
 const c=p?.vargas?.charts?.[d],sen=p?.sensitivity?.[d],links=gs.map(g=>link(c,g)),n=c?.houses?.find(h=>h.house===e.cusp),natal=n?link(c,n.lord):null,stable=sen?.ascStable===true&&[...gs,n?.lord].every(g=>sen?.planetsStable?.[g]===true);
 if(!H(natal)||!links.every(H))return {d,stable:false,s:null,c:null,reason:'unavailable chart links',links,natal};
 const a=U(links.flat()),contacts=links.filter(x=>has(x,e.core)).length,s=.3*frac(natal,e.core)+.5*frac(a,e.core)+.2*contacts/3,caution=.3*frac(natal,e.competing)+.7*frac(a,e.competing);
 return {d,stable,s,c:caution,links,natal,lord:n.lord,reason:stable?'clock samples stable':'clock-sensitive chart or active lord'};
 });
 const eligible=rows.filter(r=>r.stable&&F(r.s)&&F(r.c)),coverage=eligible.length/rows.length,known=coverage+1e-9>=POLICY.chartCoverage&&eligible.some(r=>r.d!==1)&&eligible.some(r=>r.d===1);
 return {rows,coverage,known,s:known?mean(eligible.map(r=>r.s)):null,c:known?mean(eligible.map(r=>r.c)):null};
}
function classify(k,v,weight,raw=false){
 if(!F(k.s)||!F(k.c)||!v.known||(!raw&&k.gate===null))return {prediction:null,score:null,caution:null,reason:'Insufficient stable primary evidence'};
 const score=(weight*k.s+(100-weight)*v.s)/100,caution=(weight*k.c+(100-weight)*v.c)/100,gate=raw?k.rawGate:k.gate;
 let prediction=null,reason='Conflicting support and caution';
 if(!gate){prediction=false;reason=!k.anchor?'Cusp sub-lord does not link anchor':!k.required?'Required chain houses missing':'Inactive period level';}
 else if(score<POLICY.support){prediction=false;reason='Below predeclared support threshold';}
 else if(caution<POLICY.caution){prediction=true;reason=raw?'Nominal-clock primary links qualify (not clock-robust)':'Both primary families qualify';}
 return {prediction,score,caution,reason};
}
function evaluate(ctx,p,e,win,{clock=null,legacy={}}={}){
 if(!e||!win||win.error||!ctx?.life?.intervals||win.start<ctx.life.start||win.end>ctx.life.end)return {periods:[],prediction:null,reason:'Missing chart, route or valid lifetime window',methods:{}};
 const intervals=ctx.life.intervals.filter(w=>w.start<win.end&&w.end>win.start).map(w=>({start:Math.max(w.start,win.start),end:Math.min(w.end,win.end),md:w.md,ad:w.ad,pd:w.pd}));
 const periods=intervals.map(w=>{const k=kp(ctx,e,w,clock),v=vargas(p,e,w),ranking=classify(k,v,e.kp),equal=classify(k,v,50);
 // Recorded-clock diagnostic only: same links, threshold and weights, no stability gate.
 const rawRows=v.rows.filter(r=>F(r.s)&&F(r.c)),rawV={known:rawRows.length===v.rows.length,s:mean(rawRows.map(r=>r.s)),c:mean(rawRows.map(r=>r.c))},recorded=classify(k,rawV,e.kp,true),recordedEqual=classify(k,rawV,50,true);
 return {...w,kp:k,varga:v,ranking,equal,recorded,recordedEqual,karaka:e.karaka.map(g=>({g,active:[w.md,w.ad,w.pd].includes(g),d1:link(p?.vargas?.charts?.[1],g)}))};});
 const duration=key=>M().durations(periods.map(w=>({...w,prediction:w[key].prediction})),win),rank=duration('ranking'),eq=duration('equal');
 const methods={RecordedClock:{...duration('recorded'),kind:'nominal-clock diagnostic'},RecordedEqual:{...duration('recordedEqual'),kind:'nominal-clock diagnostic'},Ranked:{...rank,kind:'interval'},EqualFamilies:{...eq,kind:'interval'},KPRevised:{...M().durations(periods.map(w=>({...w,prediction:w.kp.gate===null?null:w.kp.rawGate&&w.kp.s>=POLICY.support?(w.kp.c>=POLICY.caution?null:true):false})),win),kind:'interval'},TopicVargas:{...M().durations(periods.map(w=>({...w,prediction:w.varga.known?(w.varga.s>=POLICY.support?(w.varga.c>=POLICY.caution?null:true):false):null})),win),kind:'interval'}};
 const context=e.checks.map(k=>({method:k,prediction:legacy[k]?.prediction??null,kind:legacy[k]?.kind??'unavailable',coverage:legacy[k]?.coverage??null,basis:'Legacy Agent56 event route; separate window evidence, not a primary vote'}));
 const sav=p?.av?.houseSAV?e.core.map(h=>({house:h,bindus:p.av.houseSAV[h-1]})):null;
 return {periods,prediction:rank.prediction,rank,eq,methods,context,sav,clock,reason:rank.prediction===null?'Mixed intervals or unavailable primary evidence':rank.prediction?'Whole recorded window supportive':'Whole recorded window not supportive'};
}
function chartStats(rows,key){const dimension=new Map();for(const r of rows){let v=dimension.get(r.person);if(!v){v={occ:0,hit:0,classified:0};dimension.set(r.person,v);}const p=r.methods[key]?.prediction;if(r.outcome==='occurred'){v.occ++;v.hit+=+(p===true);v.classified+=+(p!=null);}}const vs=[...dimension.values()].filter(x=>x.occ);return {charts:dimension.size,chartsWithOccurrence:vs.length,hitCharts:vs.filter(x=>x.hit>0).length,allOccurrenceCharts:vs.filter(x=>x.hit===x.occ).length,classifiedCharts:vs.filter(x=>x.classified>0).length};}
const keys=['Ranked','EqualFamilies','RecordedClock','RecordedEqual','KPRevised','TopicVargas','Agent54','Agent55','KP','Parashari','Jaimini','Varshaphala','VargaTopic','Ashtakavarga','SBC','Numerology','LalKitab','AlwaysOccurs','NeverOccurs','FrequencyPrior'];
function summary(rows){return Object.fromEntries(keys.map(k=>[k,{...M().tally(rows,k),...chartStats(rows,k)}]));}
function aggregate(rows){const timed=rows.filter(r=>r.status==='calculated'),groups={};for(const e of Object.values(catalog)){(groups[e.group]??=[]).push(e.id);}
 return {timed:timed.length,charts:new Set(timed.map(r=>r.person)).size,metrics:summary(timed),cohorts:Object.fromEntries([...new Set(rows.map(r=>r.cohort))].map(c=>[c,summary(timed.filter(r=>r.cohort===c))])),
 byRoute:Object.fromEntries(Object.values(catalog).map(e=>[e.id,summary(timed.filter(r=>r.subtype===e.id))])),
 byGroup:Object.fromEntries(Object.entries(groups).map(([g,ids])=>[g,{ids,all:summary(timed.filter(r=>ids.includes(r.subtype))),development:summary(timed.filter(r=>ids.includes(r.subtype)&&r.cohort==='development')),retrospective:summary(timed.filter(r=>ids.includes(r.subtype)&&r.cohort!=='development'))}]))};
}
async function run(registry,old,review,{onProgress=()=>{}}={}){
 const profiles=old.profiles.map(({id,name,field,birth,cohort,status,reason})=>({id,name,field,birth,cohort,status,reason})),rows=[];
 for(const person of registry){
 const p=old.profiles.find(p=>p.id===person.id),r0=old.rows.filter(r=>r.person===person.id),c0=review?.cases.find(c=>c.id===person.id),ctx=p?.status==='calculated'?root.CASE_VALIDATION.cast(person):null;
 for(const r of r0){const e=catalog[r.subtype],prior=c0?.rows.find(x=>x.id===r.id),clock=cuspClock(prior?.refined?.sensitivity?.variants),base={id:r.id,person:r.person,cohort:r.cohort,birthRating:r.birthRating,subtype:r.subtype,house:r.house,date:r.date,precision:r.precision,label:r.label,outcome:r.outcome,source:r.source,routeScope:r.routeScope,status:r.status,window:r.window,methods:Object.fromEntries(keys.filter(k=>r.methods[k]).map(k=>[k,r.methods[k]]))};
 const x=r.status==='calculated'&&ctx&&!ctx.error?evaluate(ctx,p,e,r.window,{clock,legacy:r.methods}):{periods:[],methods:{},prediction:null,reason:'Birth clock not usable'};
 rows.push({...base,...x,methods:{...base.methods,...x.methods}});}
 onProgress(profiles.findIndex(x=>x.id===person.id)+1,profiles.length);}
 return {version:POLICY.version,policy:POLICY,profiles,rows,summary:aggregate(rows),note:'All cohorts previously exposed; no independent or prospective validation. Same event windows, strict whole-window verdict. Missing evidence abstains. Controls are narrowly documented non-wins only. Scores are symbolic evidence, not probability.'};
}
function csv(a){const q=x=>'"'+String(x??'').replace(/^[=+@-]/,m=>"'"+m).replace(/"/g,'""')+'"',fmt=x=>x===true?'supportive':x===false?'not supportive':'abstained';
 return [['Person','Cohort','Event','House','Date','Precision','Outcome','Chart status','Source','KP clock stable','Reason',...keys].map(q).join(','),...a.rows.map(r=>[a.profiles.find(p=>p.id===r.person)?.name,r.cohort,r.label,r.house,r.date,r.precision,r.outcome,r.status,r.source?.url,r.clock,r.reason,...keys.map(k=>r.methods[k]?fmt(r.methods[k].prediction):'unavailable')].map(q).join(','))].join('\r\n')+'\r\n';}
root.AGENT57_UNIFIED=Object.freeze({catalog,POLICY,cuspClock,kp,vargas,classify,evaluate,chartStats,summary,aggregate,run,csv,keys});if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT57_UNIFIED;
})(typeof window!=='undefined'?window:globalThis);
