/* Agent98: discrimination ledger for original timed routes. No production gate changes.
   A distinct stage requires a dated observation; identical KP formulas cannot distinguish stages. */
(function(root){'use strict';
const C=()=>root.AGENT82_EVENT_CASCADE,X=()=>root.AGENT97_UNIFIED,LEVEL={MD:1,AD:2,PD:3,SD:4};
const GROUPS=Object.freeze({
 property:['property_booking','purchase_agreement','property_purchase','property_registration','property_possession','property_sale','construction','relocation','permanent_relocation','office_acquisition'],
 project:['business_enquiry','design_win','project_award','project_commission','business_contract','payment_receipt','income_contract','earned_income','product_launch','business_launch','business_expansion','staff_recruitment','acquisition','office_acquisition'],
 career:['career_entry','employment','appointment','promotion','job_change','staff_recruitment','business_launch','business_expansion','public_honor','other_award','spiritual_role'],
 education:['college_application','college_admission','college_enrollment','higher_education','examination','child_education_milestone'],
 travel:['short_travel','long_travel','visa_application','relocation','permanent_relocation','pilgrimage','retreat'],
 family:['marriage','family_ceremony','child_education_milestone'],
 spiritual:['initiation','pilgrimage','spiritual_role','ashram','spiritual_teaching','guru_meeting','retreat','long_travel'],
 income:['payment_receipt','income_contract','earned_income','business_contract','employment','promotion'],
 recognition:['other_award','public_honor','promotion','appointment','design_win','project_award','spiritual_role']
});
const FAMILY=Object.freeze({property:'Property & occupation of premises',project:'Business / project lifecycle',career:'Career & responsibility',education:'Education stages',travel:'Travel & relocation',family:'Relationship & family',spiritual:'Spiritual activity',income:'Payment & resource administration',recognition:'Recognition & responsibility'});
// Observation criteria deliberately distinguish workflow stages; not new astrological rules.
const OBS=Object.freeze({
 business_launch:'Dated establishment or commencement of the venture; planning alone is not a launch.',
 business_contract:'Executed agreement, not an enquiry, draft or payment.',
 design_win:'Dated selection or design competition notice; not necessarily an executed commission.',
 project_commission:'Formal scope appointment or notice to proceed for the project.',
 employment:'Documented active employment or start of service; not an application or offer.',
 promotion:'Formal increase in responsibility or grade; routine service alone is not promotion.',
 job_change:'Documented transfer, new employer or change of role; not merely discussing it.',
 property_purchase:'Completed acquisition under the relevant transaction evidence; booking and possession are different stages.',
 relocation:'Actual change of residence, not a planned trip.',
 marriage:'Documented ceremony or legal registration as applicable; engagement is distinct.',
 higher_education:'Documented degree/program participation or qualification at the specified milestone.',
 initiation:'Documented initiation ceremony or formal spiritual commitment.',
 college_admission:'Dated offer of admission; not application or actual enrollment.',
 short_travel:'Dated completed short journey, not a booking.',
 long_travel:'Dated completed long-distance journey, not permission or intention.',
 property_sale:'Executed disposal or registered sale, distinguished from a listing.',
 construction:'Dated commencement or stated construction milestone; not purchase or mere design.',
 college_application:'Submitted application confirmation; not offer of admission.',
 college_enrollment:'Dated enrollment or matriculation after admission.',
 examination:'Actual examination date; not a pass, fail or grade prediction.',
 visa_application:'Dated filing or submission receipt; not a visa decision.',
 permanent_relocation:'Documented actual long-term move; not travel or visa approval.',
 property_booking:'Dated reservation or booking confirmation; not a completed purchase.',
 purchase_agreement:'Dated executed purchase agreement; not registration or handover.',
 property_registration:'Dated registry or title transfer record; not possession.',
 property_possession:'Dated handover, key receipt or occupancy record; not registration.',
 business_enquiry:'Dated received enquiry or client request; not award.',
 project_award:'Formal dated award or selection notice; not contract execution.',
 payment_receipt:'Dated receipt or accounting entry, not invoice, contract signature or forecasted amount.',
 office_acquisition:'Dated lease, title or premises agreement; not an office search.',
 staff_recruitment:'Dated accepted appointment or actual commencement; not recruitment advertising.',
 business_expansion:'Dated new branch, operational expansion or documented added capacity.',
 family_ceremony:'Dated ceremony or celebration, not inference of marriage or childbirth.',
 child_education_milestone:'Documented child education milestone; no child health or birth forecast.',
 pilgrimage:'Dated actual pilgrimage, not proposed journey.',
 career_entry:'Documented entry into a profession or first relevant appointment.',
 appointment:'Dated formal appointment or assumption of office; not election results.',
 product_launch:'Dated release or commencement of product availability.',
 acquisition:'Dated completed organizational acquisition, not preliminary announcement.',
 income_contract:'Dated agreement for compensation or paid work; not receipt.',
 earned_income:'Dated actual earned resource or recorded compensation; not an amount forecast.',
 other_award:'Official dated award result; not nomination or guaranteed recognition.',
 public_honor:'Dated documented public honor, distinction or ceremony.',
 spiritual_role:'Dated assumption of a formal spiritual role or responsibility.',
 ashram:'Dated entry, stay or documented involvement in an ashram.',
 spiritual_teaching:'Dated teaching session or formal teaching appointment.',
 guru_meeting:'Dated documented meeting; not an inferred personal relationship.',
 retreat:'Dated actual retreat participation; not illness or isolation diagnosis.'
});
const uniq=a=>[...new Set(a)].sort((a,b)=>a-b),valid=a=>Array.isArray(a)&&a.every(h=>Number.isInteger(h)&&h>=1&&h<=12),diff=(a,b)=>valid(a)&&valid(b)?a.filter(h=>!b.includes(h)):null,inter=(a,b)=>valid(a)&&valid(b)?a.filter(h=>b.includes(h)):null,union=(...a)=>a.every(valid)?uniq(a.flat()):null;
const essential=e=>union([e.cusp],e.signature),fingerprint=e=>JSON.stringify([e.cusp,uniq(e.core),uniq(e.signature)]);
const PERIOD=['md','ad','pd','sd'],KEYS=['natal','MD','AD','PD','SD'];
function catalog(r){return (r?.a82?.compiled??[]).filter(c=>!c.recordOnly&&valid(c.route.core)&&valid(c.route.signature));}
function related(r,id){const cs=catalog(r),c=cs.find(q=>q.route.id===id);if(!c)return [];
 const groups=Object.keys(GROUPS).filter(g=>GROUPS[g].includes(id)),ids=new Set([id,...groups.flatMap(g=>GROUPS[g]),...(c.route.rivals??[])]);
 // Include every formula-equivalent route even if listed under another family.
 for(const q of cs)if(fingerprint(q.route)===fingerprint(c.route))ids.add(q.route.id);
 return cs.filter(q=>ids.has(q.route.id));}
function anatomy(r){const m=new Map();for(const c of catalog(r)){const k=fingerprint(c.route);if(!m.has(k))m.set(k,[]);m.get(k).push(c.route.id);}
 return [...m.entries()].map(([signature,ids])=>({signature,ids}));}
function relation(a,b){const ae=essential(a),be=essential(b);return {same:fingerprint(a)===fingerprint(b),sameEssential:JSON.stringify(ae)===JSON.stringify(be),sharedCore:inter(a.core,b.core),aCore:diff(a.core,b.core),bCore:diff(b.core,a.core),sharedEssential:inter(ae,be),aEssential:diff(ae,be),bEssential:diff(be,ae),sameCusp:a.cusp===b.cusp};}
function assess(c,w,mode,level){const z=C().evaluate(c,w,mode),k=LEVEL[level],v=w?z.gates[k]??null:null;
 return {id:c.route.id,c,z,value:v,block:w?z.gates.slice(0,k+1).findIndex(x=>x!==true):-1,links:w?PERIOD.slice(0,k).map(g=>c.planets?.[w[g]]?.links??null):[],natal:c.natal};}
function point(r,id,t,mode='anchor',level='SD'){
 if(!LEVEL[level]||!['anchor','full'].includes(mode)||!Number.isFinite(t))return null;
 const cs=related(r,id),c=cs.find(c=>c.route.id===id);if(!c)return null;const w=C().active(r.a82.tree,t),a=assess(c,w,mode,level),rows=cs.filter(q=>q!==c).map(q=>{const b=assess(q,w,mode,level),rel=relation(c.route,q.route),aLinks=union(...a.links),bLinks=union(...b.links);
 return {id:q.route.id,b,rel,selectedContact:w?inter(rel.aCore,aLinks):null,rivalContact:w?inter(rel.bCore,bLinks):null};});
 const rivals=rows.filter(q=>q.b.value===true),unknown=rows.filter(q=>q.b.value==null);
 const state=a.value===null?'unavailable':a.value===false?'blocked':rivals.length?'co-matched':unknown.length?'unresolved':'isolated';
 return {r,id,t,mode,level,c,w,a,rows,rivals,unknown,state,groups:Object.keys(GROUPS).filter(g=>GROUPS[g].includes(id)),observed:OBS[id]};
}
function range(r,id,start,end,mode='anchor',level='SD'){
 const cs=related(r,id);if(!cs.length)return {error:'No supported timed activity.'};
 const z=X().scan([r],cs.map(c=>c.route.id),start,end,mode,level);if(z.error)return z;
 const totals={blocked:0,unavailable:0,isolated:0,'co-matched':0,unresolved:0},rows=z.rows.map(w=>{const s=w.states[0],others=s.matched.filter(x=>x!==id),unknown=s.unknown.filter(x=>x!==id),state=s.unknown.includes(id)?'unavailable':!s.matched.includes(id)?'blocked':others.length?'co-matched':unknown.length?'unresolved':'isolated';totals[state]+=w.end-w.start;return {...w,state,others,unknown};});
 return {id,start,end,mode,level,cs,rows,totals};
}
// Exact civil-day screen for retrospective case evaluation; co-matches need same-time presence.
function caseMetrics(z){if(!z||z.error)return null;const t=z.totals,ms=z.end-z.start,selected=t.isolated+t['co-matched']+t.unresolved;return {matched:selected>0?true:t.unavailable>0?null:false,isolated:t.isolated>0,coMatched:t['co-matched']>0,unresolved:t.unresolved>0,selectedDuration:selected,isolatedDuration:t.isolated,coMatchedDuration:t['co-matched'],unknownDuration:t.unavailable,dayDuration:ms,maxCo:Math.max(0,...z.rows.filter(w=>w.state==='co-matched').map(w=>w.others.length))};}
root.AGENT98_EVENT=Object.freeze({GROUPS,FAMILY,OBS,KEYS,LEVEL,catalog,related,anatomy,relation,point,range,caseMetrics,fingerprint,essential});
if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT98_EVENT;
})(typeof window!=='undefined'?window:globalThis);
