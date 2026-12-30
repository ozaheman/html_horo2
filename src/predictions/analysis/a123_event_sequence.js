/* Agent123: ordered interval feasibility, not prediction of an occurrence, causal sequence or outcome. */
(function(root){'use strict';
const J=()=>root.AGENT122_CALENDAR,DAY=86400000,F=Number.isFinite;
const s=(id,label,route,record,kind='timed')=>({id,label,route,record,kind:route?kind:'record'}),flow=(id,label,stages)=>({id,label,stages});
const FLOWS=[
flow('property','Property — search to possession',[
s('search','Property search',null,'Actual search or viewing record. No dedicated timing formula.'),
s('booking','Booking / reservation','property_booking','Dated reservation.'),
s('loan','Loan approval (if financed)',null,'Actual approval notice; not inferred from purchase.'),
s('agreement','Purchase agreement','purchase_agreement','Executed purchase agreement.'),
s('registration','Title registration','property_registration','Registry date.'),
s('possession','Possession / keys','property_possession','Actual handover date.')]),
flow('business','Business — development to receipts',[
s('planning','Business planning',null,'Dated planning record.'),
s('registration','Company registration',null,'Actual registration certificate; historical record only.'),
s('licence','Trade licence',null,'Actual licence issuance; historical record only.'),
s('formation','Business foundation theme','business_launch','Actual commencement of operations, not registration.'),
s('award','First project award theme','project_award','First actual award for this venture; the underlying rule is a general award rule.'),
s('receipt','Payment receipt theme','payment_receipt','Actual receipt; not revenue amount or investment advice.')]),
flow('career','Career — application to promotion',[
s('application','Job application',null,'Dated application; no dedicated rule.'),
s('interview','Interview',null,'Actual interview date.'),
s('offer','Job offer',null,'Written offer date; not joining.'),
s('joining','Employment / joining theme','employment','Actual start date; general employment rule.'),
s('promotion','Promotion theme','promotion','Actual formal role change.')]),
flow('marriage','Marriage — introduction to wedding',[
s('introduction','Introduction',null,'Actual introduction.'),
s('engagement','Engagement',null,'Actual engagement; no dedicated Agent122 lane.'),
s('civil','Civil marriage / registration','marriage','Actual civil record. Shared broad marriage rule.','shared'),
s('wedding','Wedding / ceremony','marriage','Actual wedding date. Same broad marriage rule; cannot distinguish it from civil registration.','shared')]),
flow('project','Project — enquiry to payment',[
s('enquiry','Client enquiry','business_enquiry','Dated project lead.'),
s('proposal','Proposal submission',null,'Dated tender or proposal submission.'),
s('award','Project award','project_award','Actual formal award for the same project.'),
s('contract','Contract signing','business_contract','Executed agreement.'),
s('invoice','Invoice issued',null,'Actual invoice; not receipt.'),
s('payment','Payment received','payment_receipt','Actual payment receipt; no amount or outcome forecast.')]),
flow('education','Education — application to graduation',[
s('application','College application','college_application','Submitted application.'),
s('admission','Admission theme','college_admission','Actual offer or admission.'),
s('enrollment','Enrolment','college_enrollment','Actual matriculation.'),
s('exam','Examination','examination','Actual examination attendance, not pass/fail.'),
s('graduation','Degree completion','higher_education','Actual degree completion; not a prediction of exam results.')])
];
const get=id=>FLOWS.find(f=>f.id===id),validRange=(a,b)=>F(a)&&F(b)&&b>a,checkInt=n=>Number.isInteger(n)&&n>=0;
function union(xs){const out=[];for(const w of xs.filter(w=>validRange(w.start,w.end)).map(w=>({start:Math.ceil(w.start),end:Math.ceil(w.end)})).filter(w=>w.end>w.start).sort((a,b)=>a.start-b.start||a.end-b.end)){const p=out.at(-1);if(p&&w.start<=p.end)p.end=Math.max(p.end,w.end);else out.push(w);}return out;}
function intersect(a,b){a=union(a);b=union(b);let i=0,j=0;const out=[];while(i<a.length&&j<b.length){const start=Math.max(a[i].start,b[j].start),end=Math.min(a[i].end,b[j].end);if(end>start)out.push({start,end});if(a[i].end<b[j].end)i++;else j++;}return out;}
const dur=xs=>xs.reduce((n,w)=>n+w.end-w.start,0);
function feasibility(domains,min,max){if(!checkInt(min)||!checkInt(max)||max<min||!domains.length)throw Error('Invalid ordered gap bounds.');const ds=domains.map(union),f=[ds[0]],b=Array(ds.length);for(let i=1;i<ds.length;i++)f[i]=intersect(ds[i],f[i-1].map(w=>({start:w.start+min,end:w.end+max})));b[ds.length-1]=ds.at(-1);for(let i=ds.length-2;i>=0;i--)b[i]=intersect(ds[i],b[i+1].map(w=>({start:w.start-max,end:w.end-min})));const domainsInOrder=f.map((x,i)=>intersect(x,b[i]));const exists=domainsInOrder.every(x=>x.length);let witness=[];if(exists){for(let i=0;i<domainsInOrder.length;i++){const prev=witness.at(-1),lo=i?prev+min:-Infinity,hi=i?prev+max+1:Infinity,x=intersect(domainsInOrder[i],[{start:F(lo)?lo:domainsInOrder[i][0].start,end:F(hi)?hi:domainsInOrder[i].at(-1).end}]);if(!x.length)throw Error('Inconsistent sequence feasibility');witness.push(x[0].start);}}return {exists,domains:domainsInOrder,witness};}
function plan(r,id,cat=J().catalog(r)){const f=get(id);if(!f)throw Error('Unknown workflow.');const by=new Map(cat.items.map(i=>[i.id,i])),stages=f.stages.map(x=>{const q=x.route?by.get(x.route):null;return {...x,available:!!q,core:q?.p.core??null,geometry:q?.lane.label??null,cusp:q?.p.cusp??null,natal:q?.n??null};}),ids=[...new Set(stages.filter(x=>x.available).map(x=>x.route))];if(!ids.length)throw Error('No calculated ordinary workflow rule available.');return {flow:f,stages,pl:J().plan(r,ids,cat)};}
function scan(r,id,start,end,{level='SD',layer='SL',gate='progressive',minDays=1,maxDays=180}={}){
 if(!J().LEVEL.includes(level)||!checkInt(minDays)||!checkInt(maxDays)||maxDays>366||minDays>maxDays)throw Error('Choose valid minimum and maximum gaps (0–366 days).');
 const p=plan(r,id),z=J().scan(r,p.pl,start,end,{level,layer,gate});return analyze(p,z,minDays,maxDays);
}
function analyze(p,z,minDays,maxDays){
 const staged=p.stages.map(st=>{if(!st.available)return {...st,windows:[],unknown:[],feasible:[],possible:[],matchedDuration:null,unknownDuration:null,opposingDuration:null};const ss=z.spans.map(w=>({...w,row:w.point.rows.find(x=>x.id===st.route)}));const windows=union(ss.filter(w=>w.row?.match===true)),unknown=union(ss.filter(w=>w.row?.match==null)),potential=union([...windows,...unknown]),opp=union(ss.filter(w=>w.row?.match===true&&w.row.opposing?.length));return {...st,windows,unknown,potential,matchedDuration:dur(windows),unknownDuration:dur(unknown),opposingDuration:dur(opp)};});
 const active=staged.filter(x=>x.available),min=minDays*DAY,max=maxDays*DAY,known=feasibility(active.map(x=>x.windows),min,max),potential=active.some(x=>x.unknown.length)?feasibility(active.map(x=>x.potential),min,max):known;
 for(let i=0;i<active.length;i++){active[i].feasible=known.domains[i];active[i].possible=potential.domains[i];active[i].witness=known.exists?known.witness[i]:null;}
 const pairs=[];for(let i=1;i<active.length;i++){const a=active[i-1],b=active[i],aa=a.core,bb=b.core,shared=aa.filter(h=>bb.includes(h)),onlyA=aa.filter(h=>!bb.includes(h)),onlyB=bb.filter(h=>!aa.includes(h));pairs.push({a:a.id,b:b.id,type:!onlyA.length&&!onlyB.length?'equivalent':!onlyA.length||!onlyB.length?'nested':'non-nested',shared,onlyA,onlyB,overlap:dur(intersect(a.windows,b.windows)),skipped:staged.slice(staged.indexOf(a)+1,staged.indexOf(b)).map(x=>x.id)});}
 const state=active.length<2?'insufficient':z.level==='MD'?'eligibility-only':known.exists?'ordered-compatible':potential.exists?'unknown-compatible':'no-ordered-rule-path',unmapped=staged.filter(x=>!x.available).length,shared=pairs.filter(x=>x.type!=='non-nested').length;
 return {flow:p.flow.id,label:p.flow.label,start:z.start,end:z.end,layer:z.layer,level:z.level,gate:z.gate,minDays,maxDays,state,unmapped,shared,active:active.length,knownExists:known.exists,possibleExists:potential.exists,stages:staged,pairs,calendar:z};
}
function compareObservation(z,stageId,start,end){const s=z.stages.find(x=>x.id===stageId);if(!s||!validRange(start,end))return null;const r={start,end};if(!s.available||start<z.start||end>z.end)return {state:'unassessed',matched:null,unknown:null,ordered:null,duration:end-start};const matched=dur(intersect(s.windows,[r])),unknown=dur(intersect(s.unknown,[r])),ordered=dur(intersect(s.feasible,[r]));return {state:matched===end-start?'full':matched?'partial':unknown?'unknown':'not-met',matched,unknown,ordered,duration:end-start};}
function documentedOrder(records){const known=records.filter(x=>validRange(x.start,x.end)),edges=[];for(let i=1;i<known.length;i++){const a=known[i-1],b=known[i];edges.push({a:a.id,b:b.id,state:a.end<=b.start?'ordered':b.end<=a.start?'reversed':'unresolved'});}return {known:known.length,edges};}
function csv(z){const safe=v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"',rows=[['Workflow','Stage','Rule','Row type','From GST','Until GST (exclusive)','Core','KP layer','Depth','Gate','Status']];for(const s of z.stages){const types=[['Individual match',s.windows],['Chronologically compatible match',s.feasible],['Unknown evidence',s.unknown]];if(!s.available)rows.push([z.label,s.label,'','Record only','','','',z.layer,z.level,z.gate,'Unassessed']);else{let n=0;for(const [k,ws] of types)for(const w of ws){n++;rows.push([z.label,s.label,s.route,k,J().fmt(w.start),J().fmt(w.end),s.core.join(' '),z.layer,z.level,z.gate,z.state]);}if(!n)rows.push([z.label,s.label,s.route,'No matched or unknown interval','','',s.core.join(' '),z.layer,z.level,z.gate,z.state]);}}return rows.map(a=>a.map(safe).join(',')).join('\r\n');}
const API={FLOWS,get,union,intersect,dur,feasibility,plan,scan,analyze,compareObservation,documentedOrder,csv};root.AGENT123_SEQUENCE=Object.freeze(API);if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
