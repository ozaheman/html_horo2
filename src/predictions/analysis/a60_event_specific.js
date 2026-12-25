/* Agent60: fixed, experimental event specificity lab. No production weights or predictive probabilities. */
(function(root){'use strict';
const F=Number.isFinite,A=()=>root.AGENT58_CALIBRATION,valid=x=>Array.isArray(x)&&x.every(h=>Number.isInteger(h)&&h>=1&&h<=12),uniq=x=>[...new Set(x)].sort((a,b)=>a-b),has=(x,h)=>x.includes(h),all=(x,hs)=>hs.every(h=>has(x,h)),any=(x,hs)=>hs.some(h=>has(x,h)),cover=(x,hs)=>hs.filter(h=>has(x,h)).length/hs.length;
// Core links, differentiating AD house links, topical chart cross-checks. These are research hypotheses, not verified shastra quotations.
const defs=[
['employment','Career','Paid employment',6,[2,6,10],[6],[10,11],[1,9,10]],
['career_entry','Career','Professional debut / career entry',10,[3,6,10],[3,10],[2,11],[1,9,10]],
['promotion','Career','Internal promotion',10,[6,10,11],[10,11],[2],[1,5,10]],
['job_change','Career','Employer / professional role change',10,[3,6,10,12],[3,12],[2,11],[1,9,10]],
['appointment','Career','Formal appointment / leadership',10,[9,10,11],[9,10],[1,6],[1,5,10]],
['business_launch','Enterprise','Business foundation',7,[2,7,10],[7],[3,11],[1,9,10,3]],
['product_launch','Enterprise','Product or service launch / announcement',10,[3,5,7,10],[3,5],[2,11],[1,5,10]],
['business_contract','Enterprise','Commercial contract / rights agreement',7,[3,7,11],[3,7],[2,10],[1,3,10]],
['design_win','Enterprise','Design / tender competition win',11,[5,6,10,11],[6,11],[3,7],[1,5,10,24]],
['project_commission','Enterprise','Project commission / appointment',7,[7,10,11],[7,10],[3,6],[1,9,10]],
['acquisition','Enterprise','Company acquisition / control transfer',8,[7,8,11],[8,7],[2,10],[1,2,10]],
['capital_event','Enterprise','Corporate financing / merger milestone',8,[2,8,11],[8,11],[7,10],[1,2,10]],
['income_contract','Finance','Compensation terms / paid contract',2,[2,6,7],[2,6],[10,11],[1,2,10]],
['earned_income','Finance','Documented earned income or receipt',2,[2,6,11],[2,11],[5,10],[1,2,10]],
['wealth_milestone','Finance','Published accumulated-wealth estimate',2,[2,8,11],[2,8],[10],[1,2]],
['asset_sale','Finance','Asset or equity sale',8,[2,8,11],[8,11],[4,7],[1,2,4]],
['expense','Finance','Documented major expenditure',12,[2,8,12],[8,12],[4,6],[1,2]],
['property_purchase','Property','Property acquisition',4,[2,4,11],[4,11],[7,8],[1,4,16]],
['property_sale','Property','Property disposal',4,[4,8,12],[8,12],[2,11],[1,4,16]],
['construction','Property','Construction commencement / completion',4,[3,4,10],[3,4],[6,11],[1,4,10]],
['relocation','Property','Change of residence',4,[3,4,12],[4,12],[9],[1,4,16]],
['marriage','Family','Marriage / civil union (any ordinal)',7,[2,7,11],[7],[5],[1,7,9]],
['divorce','Family','Documented union dissolution',7,[6,7,12],[6,12],[8],[1,9]],
['children','Family','Documented childbirth / adoption',5,[2,5,11],[5,2],[4,7],[1,7,9]],
['academy_award','Recognition','Nominated Academy Award win',11,[5,10,11],[10,11],[2,9],[1,5,10]],
['nobel_prize','Recognition','Nobel Prize (award or announcement)',11,[5,10,11],[10,11],[2,9],[1,5,10,24]],
['other_award','Recognition','Other formal award / recognition',11,[5,10,11],[10,11],[2,9],[1,5,10]],
['public_honor','Recognition','Public honour / status ceremony',11,[1,10,11],[1,11],[9],[1,5,10]],
['higher_education','Learning','Degree / qualification completion',9,[4,5,9],[5,9],[3,11],[1,9,24]],
['initiation','Spirituality','Formal initiation / vows',9,[5,9,12],[9,12],[1],[1,9,20]],
['spiritual_role','Spirituality','Formal spiritual office / leadership',10,[9,10,11],[9,10],[5],[1,9,20]],
['ashram','Spirituality','Religious institution foundation',9,[4,9,11],[4,9],[7,10],[1,9,20]],
['spiritual_teaching','Spirituality','Spiritual teaching / discourse',9,[3,5,9],[3,9],[10,11],[1,9,20]],
['guru_meeting','Spirituality','Recorded meeting with teacher',9,[5,9],[9],[3,12],[1,9,20]],
['retreat','Spirituality','Spiritual retreat',12,[5,9,12],[9,12],[4],[1,9,20]]
];
const CATALOG=Object.freeze(Object.fromEntries(defs.map(([id,group,name,cusp,core,signature,aux,vargas])=>[id,Object.freeze({id,group,name,cusp,core:Object.freeze(core),signature:Object.freeze(signature),aux:Object.freeze(aux),vargas:Object.freeze(vargas)})])));
const POLICY=Object.freeze({version:'Agent60.1',source:'Fixed exploratory route hypotheses. No optimization on recorded outcomes; existing archive previously inspected.',score:'40% CSL core coverage + 30% AD stellar/SL signature coverage + 20% MD/AD/PD chain core coverage + 10% PD core coverage; descriptive index, not probability.',strict:'CSL contains cusp; MD stellar/SL intersects core; AD stellar/SL contains signature; AD SSL intersects signature; PD stellar/SL intersects core; full core in MD/AD/PD chain.',controls:'Only original documented scoped absences. Rival support on a different event record is NOT a false positive. Lottery and legal outcomes excluded from scoring. Ordinal marriage shares marriage rule.',coverage:'All intervals must tile the event envelope with complete link data; mixed support abstains. Clock range over 0 and ±1,2,5 minutes; any missing scenario withholds range.',gating:'No production promotion; event-specific coverage, independent controls and prospective validation required.'});
// Explicit corrections keyed by original record ID; retain original label, source and subtype.
const corrections=Object.freeze({
'p06-e1':['appointment','Leadership milestone, not company foundation'],
'p18-e2':['appointment','Management role, not verified signed commercial contract'],
'p35-e2':['product_launch','Announcement of network plans, not company formation'],
'p41-e1':['appointment','Astronaut selection, not debut in flight'],
'p48-e1':['product_launch','Platform launch rather than documented incorporation'],
'p95-e1':[null,'Entering university is not qualification completion'],
'p99-e1':[null,'Seeking employment is not documented employment'],
'p20-e3':[null,'Statue unveiling is not personal public honour'],
'p119-e2':['product_launch','Network launch rather than incorporation'],
'p119-e3':['product_launch','Network launch rather than incorporation'],
'p120-e4':['product_launch','Newspaper launch rather than incorporation'],
'p121-e2':[null,'Entered an existing abbey, not founding one']
});
function classify(r){
 if(r.contextOnly||r.subtype==='legal_resolution')return {route:null,reason:'Historical context only; no legal outcome prediction'};
 if(r.category==='Lottery payout opportunity')return {route:null,reason:'Historical lottery draw only; no gambling forecast'};
 if(corrections[r.id]){const [route,reason]=corrections[r.id];return {route,reason};}
 if(r.category==='Major design competition win')return {route:'design_win',reason:'Distinct documented competition win, not contract'};
 if(r.category==='Major project commission')return {route:'project_commission',reason:'Distinct commission, no assumption of payment or project completion'};
 if(r.subtype==='award'){
  if(r.category==='Nobel Prize'||/\bNobel\b/i.test(r.label))return {route:'nobel_prize',reason:'Named Nobel award; announcement/award date as sourced'};
  if(r.opportunity||r.category==='Academy Award'||/\b(?:Academy Award|Oscar|Best Director)\b/i.test(r.label))return {route:'academy_award',reason:'Specific Academy opportunity, original control scope retained'};
  if(/Hall of Fame|inducted/i.test(r.label))return {route:'public_honor',reason:'Induction rather than competitive win'};
  return {route:'other_award',reason:'Other named award'};
 }
 return {route:CATALOG[r.subtype]?r.subtype:null,reason:CATALOG[r.subtype]?'Original scoped route retained':'Outside selected Agent60 taxonomy'};
}
function fromChart(chart,e,w){
 if(!chart||!e||!w)return null;
 const cusp=chart.cusps?.find(c=>c.house===e.cusp),cp=chart.planets?.[cusp?.sub],cs=cp?.combined;
 const parts=['md','ad','pd'].map(l=>{const p=chart.planets?.[w[l]];return p&&valid(p.starHouses)&&valid(p.subHouses)&&valid(p.sslHouses)?{level:l.toUpperCase(),planet:w[l],star:p.star,sl:p.sub,ssl:p.ssl,starHouses:p.starHouses,subHouses:p.subHouses,sslHouses:p.sslHouses,links:uniq([...p.starHouses,...p.subHouses])}:null;});
 if(!valid(cs)||parts.some(p=>!p))return null;
 const [md,ad,pd]=parts,chain=uniq(parts.flatMap(p=>p.links)),anchor=has(cs,e.cusp),signature=all(ad.links,e.signature),adSSL=any(ad.sslHouses,e.signature);
 const coreComplete=all(chain,e.core),mdGate=any(md.links,e.core),pdGate=any(pd.links,e.core);
 const score=40*cover(cs,e.core)+30*cover(ad.links,e.signature)+20*cover(chain,e.core)+10*cover(pd.links,e.core);
 return {score,anchor,signature,adSSL,coreComplete,mdGate,pdGate,broad:anchor&&any(ad.links,e.core),strict:anchor&&signature&&adSSL&&coreComplete&&mdGate&&pdGate,cs,cusp:{house:e.cusp,sub:cusp.sub,star:cusp.star,ssl:cusp.ssl},missingCore:e.core.filter(h=>!chain.includes(h)),parts,chain};
}
function evaluate(chart,periods,e,win,{details=false}={}){
 const empty={score:null,broad:null,strict:null,coverage:0,broadExposure:null,strictExposure:null,periodCount:0,detail:[]};
 if(!chart||!e||!F(win?.start)||!F(win?.end)||win.end<=win.start||!Array.isArray(periods))return empty;
 let t=win.start,total=win.end-win.start,score=0,bs=0,ss=0,n=0,known=0;const detail=[];
 for(const w of periods.filter(w=>w.end>win.start&&w.start<win.end).sort((a,b)=>a.start-b.start)){
  const start=Math.max(win.start,w.start),end=Math.min(win.end,w.end);if(start<t-.01||start>t+.01||end<=start)return empty;
  t=end;const z=fromChart(chart,e,w);if(!z)continue;const dt=end-start;known+=dt;n++;score+=dt*z.score;bs+=dt*Number(z.broad);ss+=dt*Number(z.strict);if(details)detail.push({start,end,md:w.md,ad:w.ad,pd:w.pd,...z});
 }
 const complete=Math.abs(known-total)<.01&&Math.abs(t-win.end)<.01,tri=x=>!complete?null:Math.abs(x-total)<.01?true:x<.01?false:null;
 return {score:complete?score/total:null,broad:tri(bs),strict:tri(ss),coverage:Math.min(1,known/total),broadExposure:complete?bs/total:null,strictExposure:complete?ss/total:null,periodCount:n,detail};
}
const OFF=[-5,-2,-1,0,1,2,5];
function clock(profile,row,e,{details=false}={}){
 const vals=OFF.map(minutes=>{
  const p=profile?.variants?.find(x=>x.minutes===minutes),r=row?.variants?.find(x=>x.minutes===minutes);
  return {minutes,...evaluate(p?.chart,r?.periods,e,row?.window,{details:details&&minutes===0})};
 });
 const nominal=vals.find(x=>x.minutes===0),complete=vals.every(x=>F(x.score)),cons=(k)=>vals.every(x=>x[k]===true)?true:vals.every(x=>x[k]===false)?false:null;
 return {nominal,range:complete?[Math.min(...vals.map(x=>x.score)),Math.max(...vals.map(x=>x.score))]:null,strictConsensus:cons('strict'),broadConsensus:cons('broad'),known:vals.filter(x=>F(x.score)).length,total:OFF.length};
}
const checkMethods=['KP','Parashari','Jaimini','Varshaphala','SBC','Ashtakavarga','LalKitab','Numerology','D1','D2','D3','D4','D5','D7','D9','D10','D16','D20','D24'];
function disposition(v,p){return v==null?'unknown':v===p?'match':'mismatch';}
function counts(rows,key){
 let p=0,n=0,hit=0,miss=0,fp=0,tn=0,abstPos=0,abstNeg=0;
 for(const r of rows){const yes=r.outcome==='occurred',v=r.screens?.[key];if(yes){p++;if(v===true)hit++;else if(v===false)miss++;else abstPos++;}else{n++;if(v===true)fp++;else if(v===false)tn++;else abstNeg++;}}
 return {positive:p,negative:n,hit,miss,fp,tn,abstPos,abstNeg,coverage:p+n?(hit+miss+fp+tn)/(p+n):null,balanced:p&&n?(hit/p+tn/n)/2:null,people:new Set(rows.map(r=>r.person)).size};
}
function contrast(row,e,alternatives){
 const same=row.screens?.strict,score=row.score,rivals=alternatives.filter(x=>x.id!==e.id);if(!F(score)||!rivals.length||rivals.some(x=>!F(x.score)))return {result:'unavailable',supportingRivals:null,delta:null};
 const high=Math.max(...rivals.map(x=>x.score)),delta=score-high;
 return {result:delta>1e-8?'recorded highest':delta< -1e-8?'rival higher':'tie',supportingRivals:rivals.filter(x=>x.strict===true).length,delta};
}
function legacyComparisons(rows){const eligible=rows.filter(r=>r.scored),exact=eligible.filter(r=>r.original===r.route),proxy=eligible.filter(r=>r.original!==r.route),test=rs=>Object.fromEntries(checkMethods.map(k=>[k,counts(rs.map(r=>({...r,screens:{[k]:r.crosschecks?.[k]?.prediction}})),k)]));return {exact:{rows:exact.length,methods:test(exact)},proxy:{rows:proxy.length,methods:test(proxy)}};}
function summarize(rows){const timed=rows.filter(r=>r.scored),positive=timed.filter(r=>r.outcome==='occurred'),cs=positive.filter(r=>r.contrast.result!=='unavailable'),s={recorded:rows.length,timed:timed.length,people:new Set(timed.map(r=>r.person)).size,methods:{},contrast:{available:cs.length,highest:cs.filter(r=>r.contrast.result==='recorded highest').length,tie:cs.filter(r=>r.contrast.result==='tie').length,rivalHigher:cs.filter(r=>r.contrast.result==='rival higher').length,rivalAlsoStrict:cs.filter(r=>r.contrast.supportingRivals>0).length}};
 for(const k of ['broad','strict','strictConsensus'])s.methods[k]=counts(timed,k);return s;}
function archive(cohorts){
 const seen=new Set(),rows=[],profiles=[];
 for(const {name,data} of cohorts){const people=new Map(data.profiles.map(p=>[p.id,p]));for(const p of people.values()){if(seen.has(p.id))throw Error('Person leak '+p.id);seen.add(p.id);profiles.push({id:p.id,name:p.name,rating:p.birth?.rating,cohort:name});}
 for(const r of data.rows){const p=people.get(r.person);if(!p)throw Error('Missing profile '+r.person);const c=classify(r),e=CATALOG[c.route],scored=!!e&&r.status==='calculated'&&(r.outcome==='occurred'||r.outcome==='absent'&&typeof r.controlScope==='string'&&r.controlScope.length>0);
 const z={id:r.id,person:r.person,name:p.name,rating:p.birth?.rating,cohort:name,original:r.subtype,category:r.category??null,ordinal:r.ordinal??null,label:r.label,date:r.date,precision:r.precision,source:r.source,controlScope:r.controlScope??null,outcome:r.outcome,clockStatus:r.status,route:c.route,reason:c.reason,scored,window:r.window};
 if(scored){const a=clock(p,r,e,{details:true}),v=a.nominal,others=Object.values(CATALOG).filter(k=>k.group===e.group).map(k=>{const n=k.id===e.id?v:evaluate(p.variants?.find(x=>x.minutes===0)?.chart,r.variants?.find(x=>x.minutes===0)?.periods,k,r.window);return {id:k.id,score:n.score,broad:n.broad,strict:n.strict};});
 Object.assign(z,{score:v.score,range:a.range,clockKnown:a.known,clockTotal:a.total,screens:{broad:v.broad,strict:v.strict,strictConsensus:a.strictConsensus},exposures:{broad:v.broadExposure,strict:v.strictExposure},details:v.detail,alternatives:others,crosschecks:Object.fromEntries(checkMethods.map(k=>[k,{prediction:r.methods?.[k]?.prediction??null,kind:r.methods?.[k]?.kind??'unavailable'}])),crosscheckScope:'Original route only; not re-evaluated for newly classified route or alternatives'});
 z.contrast=contrast(z,e,others);
 }
 rows.push(z);
 }}
 const stageNames=cohorts.map(x=>x.name),make=rr=>({all:summarize(rr),byRoute:Object.fromEntries(Object.keys(CATALOG).map(k=>{const rs=rr.filter(r=>r.route===k);return [k,{...summarize(rs),legacy:legacyComparisons(rs)}];})),byGroup:Object.fromEntries([...new Set(defs.map(x=>x[1]))].map(k=>[k,summarize(rr.filter(r=>CATALOG[r.route]?.group===k))]))});
 const stages=Object.fromEntries(stageNames.map(n=>[n,make(rows.filter(r=>r.cohort===n))]));
 const ordinals=Object.fromEntries([1,2,3,4].map(n=>[n===4?'4+':String(n),summarize(rows.filter(r=>r.route==='marriage'&&r.ordinal!=null&&(n===4?r.ordinal>=4:r.ordinal===n)))]));
 const totals={people:profiles.length,observations:rows.length,assigned:rows.filter(r=>r.route).length,scored:rows.filter(r=>r.scored).length,unassigned:rows.filter(r=>!r.route).length,excludedUntimedOrUnscoped:rows.filter(r=>r.route&&!r.scored).length,controls:rows.filter(r=>r.scored&&r.outcome==='absent').length};
 return {version:POLICY.version,policy:POLICY,totals,profiles,rows,stages,ordinals,combined:make(rows),corrections:rows.filter(r=>corrections[r.id]).map(r=>({id:r.id,label:r.label,original:r.original,route:r.route,reason:r.reason}))};
}
function csv(a){const q=v=>'"'+String(v??'').replace(/^[=+@-]/,m=>"'"+m).replace(/"/g,'""')+'"';const cols=['Cohort','Person','Date','Original route','Refined route','Recorded label','Outcome','Scored','Reason','Source','Index','Clock min','Clock max','Broad','Strict','Strict clock consensus','Recorded route contrast','Rivals also strict','Control scope'];return [cols,...a.rows.map(r=>[r.cohort,r.name,r.date,r.original,r.route,r.label,r.outcome,r.scored,r.reason,r.source?.url,r.score,r.range?.[0],r.range?.[1],r.screens?.broad,r.screens?.strict,r.screens?.strictConsensus,r.contrast?.result,r.contrast?.supportingRivals,r.controlScope])].map(x=>x.map(q).join(',')).join('\r\n')+'\r\n';}
root.AGENT60_EVENT_SPECIFIC=Object.freeze({CATALOG,POLICY,OFF,corrections,classify,fromChart,evaluate,clock,counts,contrast,summarize,archive,csv});
if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT60_EVENT_SPECIFIC;
})(typeof window!=='undefined'?window:globalThis);
