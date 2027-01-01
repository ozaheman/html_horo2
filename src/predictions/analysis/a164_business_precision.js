/* Agent164: stage-specific hypotheses and explicitly labelled opportunity audit. */
(function(root){'use strict';
const B=root.AGENT163_BUSINESS;
const make=(id,label,anchor,core,competing,parent,transitId,description)=>({id,label,anchor,core,competing,parent,transitId,description,recordOnly:false});
const STAGES=Object.freeze({...B.STAGES,
 tender:make('tender','Tender submission / proposal sent',3,[3,7,10,11],[5,8,12],'business_contract','contract','Submission is not an award or client acceptance.'),
 shortlist:make('shortlist','Tender shortlist / prequalification',11,[3,6,10,11],[5,8,12],'shortlist','shortlist','Qualified or shortlisted for a named opportunity.'),
 award:make('award','Project award / selected bid',10,[6,7,10,11],[5,8,12],'project_award','award','Award announcement for a named opportunity; does not imply payment.'),
 signed:make('signed','Contract signed / agreement executed',7,[3,7,9,11],[5,8,12],'business_contract','contract','Executed agreement, distinct from award announcement.'),
 invoice:make('invoice','Invoice raised / payment claim submitted',2,[2,3,7,10,11],[8,12],'payment_receipt','receipt','Documented invoicing, not money received.'),
 paid:make('paid','Actual customer payment received',2,[2,6,7,11],[8,12],'payment_receipt','receipt','Receipt or ledger evidence required to validate.'),
 recovery:make('recovery','Overdue receivable recovery',11,[2,5,6,11],[8,12],'payment_receipt','receipt','Named overdue debt settlement, not an assumed cash inflow.')
});
function confusion(results,methods=Object.keys(B.METHODS)){return methods.map(method=>{let tp=0,fp=0,tn=0,fn=0,unknown=0;for(const x of results){const v=x.methods[method];if(v!==true&&v!==false){unknown++;continue;}if(x.outcome){v?tp++:fn++;}else{v?fp++:tn++;}}return{method,tp,fp,tn,fn,unknown};});}
const esc=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function audit(a){if(!a)return '';const tab=(h,rs)=>'<div style="overflow:auto"><table style="width:100%;font-size:12px"><thead><tr>'+h.map(x=>'<th style="text-align:left;padding:6px">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rs.map(r=>'<tr>'+r.map(x=>'<td style="padding:6px;border-bottom:1px solid #8884">'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';return '<details open><summary>Agent164 · named tender opportunity audit</summary><p>'+esc(a.policy)+'</p>'+tab(['Method','TP','FN','FP','TN','Unknown','FP / known negatives'],a.confusion.map(x=>[esc(B.METHODS[x.method]),x.tp,x.fn,x.fp,x.tn,x.unknown,x.fp+x.tn?x.fp+'/'+(x.fp+x.tn):'—']))+tab(['Date','Stage','Documented outcome','Source'],a.results.map(x=>[esc(x.date),esc(x.label),x.outcome?'Occurred':'Named bid unsuccessful','<a href="'+esc(x.source)+'" target="_blank" rel="noopener">Record</a>']))+'<p>Positive/negative denominator is only the named project opportunities; no general event-free periods or calibrated probabilities. The signing is related to the 2014 award and not a second independent award.</p></details>';}
function mount(host,profiles){return B.mount(host,profiles,{stages:STAGES,version:164,auditHTML:audit(root.AGENT164_BUSINESS_DATA)});}
root.AGENT164_BUSINESS=Object.freeze({STAGES,confusion,audit,mount});if(typeof module!=='undefined')module.exports=root.AGENT164_BUSINESS;
})(typeof window!=='undefined'?window:globalThis);
