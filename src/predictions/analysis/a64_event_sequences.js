/* Agent64: workflow-stage evidence without predicting or inferring sequence completion. */
(function(root){'use strict';
const stage=(id,name,routes=[],observed='')=>Object.freeze({id,name,routes:Object.freeze(routes),observed});
const make=(id,name,stages)=>Object.freeze({id,name,stages:Object.freeze(stages)});
const flows=Object.freeze([
 make('property','Property acquisition',[stage('enquiry','Property enquiry',[],'Dated enquiry or viewing request.'),stage('booking','Booking',['property_booking'],'Dated reservation.'),stage('agreement','Purchase agreement',['purchase_agreement'],'Executed agreement.'),stage('registration','Registration',['property_registration'],'Registry or title transfer record.'),stage('possession','Possession',['property_possession'],'Handover or occupancy record.')]),
 make('business','Business project / fees',[stage('enquiry','Client enquiry',['business_enquiry'],'Dated incoming enquiry.'),stage('proposal','Proposal submission',[],'Dated proposal or tender receipt.'),stage('award','Project award',['project_award'],'Formal notice for this project.'),stage('contract','Signed contract',['business_contract'],'Executed agreement.'),stage('invoice','Invoice issued',[],'Dated invoice reference; not receipt.'),stage('payment','Payment received',['payment_receipt'],'Actual remittance or receipt; not predicted amount.')]),
 make('education','Education / study',[stage('application','Application',['college_application'],'Dated submission.'),stage('admission','Admission offer',['college_admission'],'Dated acceptance/offer.'),stage('enrolment','Enrolment',['college_enrollment'],'Dated registration or matriculation.'),stage('examination','Examination',['examination'],'Dated exam attendance/completion.'),stage('graduation','Degree completion',['higher_education'],'Actual qualification completion.')]),
 make('travel','Travel / visa (visa steps may be unnecessary)',[stage('planning','Travel planning',[],'Dated planned itinerary or booking.'),stage('visa_application','Visa application',['visa_application'],'Dated official submission, if needed.'),stage('visa_approval','Visa decision / approval',['visa_approval'],'Official approval notice, if needed. Symbolic route is not an immigration decision.'),stage('departure','Departure',['short_travel','long_travel','pilgrimage'],'Actual journey commencement; select the appropriate journey type in source.'),stage('return','Return',[],'Actual return or documented journey end.')]),
 make('health','Health observations only',[stage('admission','Hospital admission',[],'Actual admission.'),stage('improvement','Documented improvement',[],'Recorded improvement; no prognosis.'),stage('discharge','Hospital discharge',[],'Actual discharge; not equivalent to recovery.')])
]);
const get=id=>flows.find(x=>x.id===id);
const ISO=/^\d{4}-\d{2}-\d{2}$/;
function dayValid(x){return typeof x==='string'&&ISO.test(x)&&Number.isFinite(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x}
const text=(x,n)=>String(x??'').trim().slice(0,n);
function normalize(x,{today=new Date().toISOString().slice(0,10)}={}){
 const workflow=get(x?.flow),s=workflow?.stages.find(s=>s.id===x?.stage);
 const date=text(x?.date,32),subject=text(x?.subject,120),caseId=text(x?.caseId,120),evidence=text(x?.evidence,500),source=text(x?.source,500);
 if(!workflow||!s||!caseId||!subject||!evidence||!dayValid(date)||date>today)throw Error('Choose an existing workflow/stage and enter case ID, subject, actual date (not future) and observed evidence.');
 return Object.freeze({flow:workflow.id,stage:s.id,caseId,subject,date,evidence,source,provenance:'user-reported, unverified',precision:'day'});
}
function importRecords(raw,now){if(!raw||!Array.isArray(raw.records)||raw.records.length>5000)throw Error('Invalid Agent64 sequence records file.');const records=raw.records.map(x=>normalize(x,now));const keys=new Set();for(const r of records){const k=recordKey(r);if(keys.has(k))throw Error('Duplicate stage observation; import not applied.');keys.add(k)}return records}
const recordKey=r=>JSON.stringify([r.flow,r.caseId,r.subject,r.stage,r.date,r.evidence]);
function auditCase(records,flowId,caseId,subject){
 const f=get(flowId);if(!f)throw Error('Unknown workflow');const local=records.filter(r=>r.flow===flowId&&r.caseId===caseId&&r.subject===subject);
 const stages=f.stages.map(s=>({id:s.id,name:s.name,records:local.filter(r=>r.stage===s.id).sort((a,b)=>a.date.localeCompare(b.date))}));
 const adjacent=[];for(let i=1;i<stages.length;i++){const a=stages[i-1],b=stages[i];let state='not observed at both stages';
 if(a.records.length&&b.records.length){if(a.records.length!==1||b.records.length!==1)state='multiple observations; pairing unresolved';else if(!dayValid(a.records[0].date)||!dayValid(b.records[0].date))state='date precision insufficient';else if(a.records[0].date===b.records[0].date)state='same day; order unresolved';else state=a.records[0].date<b.records[0].date?'observed in listed order':'observed out of listed order';}
 adjacent.push({from:a.id,to:b.id,state});}
 return {flow:flowId,caseId,subject,stages,adjacent,observedStages:stages.filter(s=>s.records.length).length,totalStages:stages.length,note:'Missing is unknown, not failure; ordering alone does not establish causation or completion. Some workflows legitimately skip or repeat stages.'};
}
function inspect(data,flowId,owner){
 const f=get(flowId);if(!f)throw Error('Unknown sequence');
 const rows=(data?.rows??[]).filter(r=>r.owner===owner),stages=f.stages.map(s=>{
 const rs=rows.filter(r=>s.routes.includes(r.id));
 const windows=new Map();for(const r of rs){const k=JSON.stringify([r.start,r.end]),z=windows.get(k)??{start:r.start,end:r.end,rows:[]};z.rows.push(r);windows.set(k,z)}
 const entries=[...windows.values()].sort((a,b)=>a.start-b.start).map(w=>{
 const strict=w.rows.filter(r=>r.kp?.strict===true),broad=w.rows.filter(r=>r.kp?.broad===true),weak=w.rows.filter(r=>r.periodOnly?.weak===true),distinct=strict.filter(r=>r.stageComparison?.distinctiveStrict===true);
 const mode=strict.length?'strict rule pass':broad.length?'broad rule pass':weak.length?'weak AD only':w.rows.some(r=>r.kp?.broad===null||r.kp?.broad===undefined)?'unavailable':'no KP activation';
 return {start:w.start,end:w.end,mode,strict:strict.length>0,broad:broad.length>0,distinct:distinct.length>0,routes:w.rows.map(r=>({id:r.id,md:r.md,ad:r.ad,pd:r.pd,broad:r.kp?.broad??null,strict:r.kp?.strict??null,clock:r.clock?.broad??null,clockOf:r.clock?.of??null,strictRivals:r.stageComparison?.strictRivals??null,compared:r.stageComparison?.compared??null,history:r.historical??null}))};
 });
 return {id:s.id,name:s.name,observed:s.observed,routes:s.routes,mode:s.routes.length?'symbolic existing route':'observed only; no rule',windows:entries.length,entries,broad:entries.filter(w=>w.broad).length,strict:entries.filter(w=>w.strict).length,distinct:entries.filter(w=>w.distinct).length,transit:'No stage-specific transit test; not scored.',validation:'Existing Agent60 route match counts only; workflow order is unvalidated.'};
 });
 // Concurrency and ordered symbolic activations are diagnostic only. Never infer later stages.
 const periods=new Map();for(const s of stages)for(const w of s.entries){const k=JSON.stringify([w.start,w.end]),v=periods.get(k)??{start:w.start,end:w.end,broadStages:[],strictStages:[]};if(w.broad)v.broadStages.push(s.id);if(w.strict)v.strictStages.push(s.id);periods.set(k,v)}
 const matrix=[...periods.values()].sort((a,b)=>a.start-b.start),overlap=matrix.filter(w=>w.broadStages.length>1).length;
 return {flow:flowId,owner,stages,matrix,overlap,note:'Period counts are not probabilities, stage order is a workflow template, and a prior rule pass or observed stage does not predict the next event.'};
}
function quality(archive){
 const a=archive?.combined?.all,m=a?.methods,c=a?.contrast;if(!m||!c)return null;
 const ratio=(v,n)=>n>0?v/n:null;
 return {totals:archive.totals,positive:m.broad.positive,negative:m.broad.negative,metrics:['broad','strict','strictConsensus'].map(id=>({id,hit:m[id].hit,positive:m[id].positive,negative:m[id].negative,tn:m[id].tn,miss:m[id].miss,fp:m[id].fp,abstainPositive:m[id].abstPos,abstainNegative:m[id].abstNeg,recall:ratio(m[id].hit,m[id].positive),specificity:ratio(m[id].tn,m[id].negative),balanced:m[id].balanced,coverage:m[id].coverage})),contrast:{...c,rate:ratio(c.highest,c.available)},routes:Object.entries(archive.combined.byRoute).filter(([,r])=>r.timed).map(([id,r])=>({id,...r.methods.broad,recall:ratio(r.methods.broad.hit,r.methods.broad.positive)})),cohorts:Object.entries(archive.stages).map(([id,r])=>({id,positive:r.all.methods.broad.positive,negative:r.all.methods.broad.negative,hit:r.all.methods.broad.hit,strictHit:r.all.methods.strict.hit,correctTop:r.all.contrast.highest,compared:r.all.contrast.available})),note:'Retrospective, inspected samples; negative controls were scoped to Academy Awards. No independently established personal or workflow prediction accuracy.'};
}
root.AGENT64_EVENT_SEQUENCES=Object.freeze({version:'Agent64.1',flows,get,normalize,importRecords,recordKey,auditCase,inspect,quality});
if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT64_EVENT_SEQUENCES;
})(typeof window!=='undefined'?window:globalThis);
