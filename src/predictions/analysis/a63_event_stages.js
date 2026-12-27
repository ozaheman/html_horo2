/* Agent63: exploratory stage-specific symbolic screens; high-stakes outcome labels are observed-record only. */
(function(root){'use strict';
const base=()=>root.AGENT62_FAMILY_TRAVEL_PROPERTY;
const definitions=[
 // id, label, group, legacy context, cusp, core, AD signature, auxiliary, proposed vargas, evidence of observed stage, related routes family.
 ['college_application','College application / submission','Education','education',9,[3,4,9],[3,9],[11],[1,9,24],'Submitted application or dated receipt; enquiry is not submission.','education'],
 ['college_enrollment','College enrolment / matriculation','Education','education',4,[4,9,11],[4,9],[3],[1,9,24],'Actual enrolment or matriculation record; offer is not enrolment.','education'],
 ['examination','Examination / assessment','Education','education',5,[3,5,6,9],[5,6],[4,11],[1,5,24],'Dated attendance or completion of exam, not a score or pass.','education'],
 ['visa_application','Visa / travel paperwork','Travel','travel',9,[3,9,12],[3,9],[6,11],[1,3,9,12],'Application receipt; filing is not approval.','travel'],
 ['visa_approval','Visa approval / immigration administration theme','Travel','travel',9,[6,9,11,12],[9,11],[3],[1,9,12],'Official approval notice with decision date; no prediction of an immigration decision.','travel'],
 ['permanent_relocation','Permanent relocation / settlement planning','Travel','travel',4,[4,9,12],[4,12],[3,11],[1,4,9,16],'Documented change in principal residence; trip is not settlement.','travel'],
 ['property_booking','Property booking / reservation','Property','property',4,[2,3,4],[3,4],[7,11],[1,4,16],'Dated written reservation or booking; does not establish purchase.','property'],
 ['purchase_agreement','Property purchase agreement / signing','Property','property',7,[3,4,7],[3,7],[2,11],[1,4,16],'Executed agreement date; separate from registration and possession.','property'],
 ['property_registration','Property registration / title transfer','Property','property',4,[4,8,11],[4,8],[3,7],[1,4,16],'Official title or registry transaction date; not agreement date.','property'],
 ['property_possession','Property possession / key handover','Property','property',4,[3,4,11],[4,11],[2,7],[1,4,16],'Dated handover or occupancy evidence; not assumed from registration.','property'],
 ['business_enquiry','Business enquiry / client lead','Business','partnership',3,[3,7,11],[3,7],[10],[1,3,9,10],'Dated enquiry or invitation; not an award or agreement.','business'],
 ['project_award','Project / tender award notice','Business','gain',11,[6,7,10,11],[7,11],[3],[1,5,10],'Formal project award notice, separate from design competition, appointment and contract.','business'],
 ['payment_receipt','Business payment receipt / fee administration theme','Business','income',2,[2,6,11],[2,11],[7,10],[1,2,10],'Bank receipt or remittance confirmation; invoice is not payment, do not infer amount.','business'],
 ['office_acquisition','Office acquisition / premises arrangements','Business','property',4,[4,7,10],[4,10],[2,11],[1,4,10,16],'Documented office purchase or lease; distinguish from residential property.','property'],
 ['staff_recruitment','Staff recruitment / onboarding','Business','business',6,[6,7,10,11],[6,10],[3],[1,3,10],'Signed offer or start date, explicitly identify which; vacancy or interview is not a hire.','business'],
 ['business_expansion','Business expansion / new operation','Business','business',10,[2,7,10,11],[10,11],[3,4],[1,2,9,10],'Dated opening/expansion evidence; announcement alone is not implementation.','business'],
 ['family_ceremony','Family ceremony / celebration','Family','children',2,[2,5,9,11],[2,9],[4,7],[1,7,9],'Dated ceremony or celebration; no prediction of marriage or childbirth.','family'],
 ['child_education_milestone','Child’s education / parental planning','Family','children',5,[4,5,9,11],[5,9],[3],[1,7,24],'Child’s documented milestone; parent chart only contextual, not their result.','family'],
 ['pilgrimage','Pilgrimage / religious journey','Spiritual','travel',9,[5,9,12],[9,12],[3],[1,9,20],'Documented start of pilgrimage or participation; not general tourism.','travel']
];
const historicalDefs=[
 ['custody_entry','Actual custody entry / remand or imprisonment','Legal','Record actual custody entry and legal status; do not infer conviction.'],
 ['bail_application','Bail application filed','Legal','Record filing, not a decision.'],
 ['bail_granted','Bail granted / order issued','Legal','Record court order, not physical release.'],
 ['bail_refused','Bail refused','Legal','Record actual decision and date.'],
 ['bail_release','Actual release on bail','Legal','Record actual physical release; an order alone does not establish release.'],
 ['bail_revoked','Bail revoked / remand order','Legal','Record the order; actual custody entry is separate.'],
 ['custody_release','Actual release from jail / prison','Legal','Record physical release and known status; do not infer acquittal or completed sentence.'],
 ['court_win','Court case — favorable ruling','Legal','Record the party, date, court and scope of a favorable ruling; not a prediction of legal success.'],
 ['court_loss','Court case — adverse ruling','Legal','Record the party, date, court and scope of an adverse ruling; no forecast of litigation.'],
 ['court_mixed','Court case — mixed / partial ruling','Legal','Record distinct resolved claims or partial relief; do not collapse into a full win or loss.'],
 ['hospitalization','Hospital admission / hospitalization','Health','Observed admission date from a reliable record, not a diagnosis or forecast.'],
 ['hospital_discharge','Hospital discharge','Health','Observed discharge date; discharge does not establish recovery.'],
 ['recovery','Documented recovery / improvement milestone','Health','Clinician-documented or confirmed improvement/recovery milestone; specify the scope, not a medical prognosis.'],
 ['share_market_gain','Share-market realized gain','Market','Documented net realized gain with transaction or accounting period, costs and currency; price movement or proceeds alone are insufficient.'],
 ['share_market_loss','Share-market realized loss','Market','Documented net realized loss with transaction or accounting period, costs and currency; not a future investment recommendation.']
];
const baseFamilies={
 college_admission:'education',higher_education:'education',short_travel:'travel',long_travel:'travel',relocation:'travel',
 property_purchase:'property',property_sale:'property',construction:'property',business_launch:'business',business_contract:'business',design_win:'business',project_commission:'business',employment:'business',job_change:'business',promotion:'business',marriage:'family',children:'family',initiation:'travel'
};
const labelUpdates={
 college_admission:{name:'College admission / acceptance theme',observed:'Admission or offer date, not enrolment or graduation.'},
 higher_education:{name:'Graduation / degree completion theme',observed:'Dated degree completion; commencement ceremony separately if known.'},
 short_travel:{name:'Domestic / short travel theme',observed:'Documented domestic or local journey start; not international travel.'},
 long_travel:{name:'International / long-distance travel theme',observed:'Documented journey start; not visa approval or settlement.'},
 property_purchase:{observed:'Documented acquisition, exact stage explicitly noted; do not impute registration or possession.'},
 property_sale:{observed:'Documented disposal or transfer stage; gross proceeds are not gains.'},
 business_contract:{name:'Signed commercial contract / agreement theme',observed:'Dated executed agreement; negotiation or an award notice does not prove signing.'},
 design_win:{observed:'Dated design competition result; separate from project commission, award notice and signature.'},
 project_commission:{observed:'Documented client appointment; not necessarily execution of contract or payment.'}
};
const symbolicNew=Object.freeze(definitions.map(([id,name,group,legacy,cusp,core,signature,aux,vargas,observed,family])=>Object.freeze({id,name,group,legacy,contextOnly:true,stage:true,family,observed,resultant:'Exploratory planning or activity theme only. '+observed+' No actual event or outcome is established.',rule:Object.freeze({id,name,group,cusp,core:Object.freeze(core),signature:Object.freeze(signature),aux:Object.freeze(aux),vargas:Object.freeze(vargas)})})));
const historyOnly=Object.freeze(historicalDefs.map(([id,name,group,observed])=>Object.freeze({id,name,group,observed,mode:'observed-only',resultant:'Recorded outcomes only. No date, forecast, rule index, or color-coded prediction.'})));
function extend(list){
 const all=[...list.map(r=>({...r,...labelUpdates[r.id],family:baseFamilies[r.id]??null})),...symbolicNew];
 return Object.freeze(all.map(r=>Object.freeze({...r,rivals:Object.freeze([...new Set([...(r.rivals??[]),...all.filter(x=>x.id!==r.id&&r.family&&x.family===r.family).map(x=>x.id)])])})));
}
function rivals(rows,catalog){
 const idx=new Map(rows.map(r=>[[r.id,r.start,r.end].join('|'),r])),defs=new Map(catalog.map(r=>[r.id,r]));
 return rows.map(r=>{const competitors=(defs.get(r.id)?.rivals??[]).map(id=>idx.get([id,r.start,r.end].join('|'))).filter(Boolean).map(x=>({id:x.id,theme:x.theme,broad:x.kp.broad,strict:x.kp.strict,score:x.kp.score,tone:x.tone}));
 const supported=competitors.filter(x=>x.broad===true),strictRivals=competitors.filter(x=>x.strict===true),same=r.kp.broad===true;
 return {...r,rivalEvents:competitors,ambiguity:same&&supported.length?'Multiple candidate stages have nominal KP support; event identity is unresolved.':!same&&supported.length?'Related stage has nominal KP support; actual outcome is not established.':competitors.length?'No competing broad support in evaluated stages; this does not validate the event.':null,stageComparison:{compared:competitors.length,broadRivals:supported.length,strictRivals:strictRivals.length,distinctiveStrict:r.kp.strict===true&&competitors.length>0&&competitors.every(x=>x.strict===false)}};});
}
function findObserved(catalog,id){return [...catalog,...historyOnly].find(r=>r.id===id);}
function validateRecord(r,catalog){
 const route=findObserved(catalog,r?.route),date=String(r?.date??''),today=new Date().toISOString().slice(0,10);
 if(!route||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date+'T00:00:00Z'))||new Date(date+'T00:00:00Z').toISOString().slice(0,10)!==date||date>today)throw Error('Select a recorded event and a valid past or current date.');
 const subject=String(r.subject??'').trim().slice(0,120),evidence=String(r.evidence??'').trim().slice(0,500),source=String(r.source??'').trim().slice(0,500);
 if(!subject||!evidence)throw Error('Enter subject and actual observed evidence. No future predictions are stored.');
 return {route:r.route,date,subject,evidence,source,mode:route.mode??'observed-stage',status:'user-reported; not independently verified'};
}
root.AGENT63_EVENT_STAGES=Object.freeze({version:'Agent63.2',symbolicNew,historyOnly,extend,rivals,findObserved,validateRecord});
if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT63_EVENT_STAGES;
})(typeof window!=='undefined'?window:globalThis);
