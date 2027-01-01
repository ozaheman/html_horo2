/* Agent161: experimental, context-separated event differentiation. No production weight edits. */
(function(root){'use strict';
const A=()=>root.AGENT160_RECON,H=()=>root.AGENT159_HISTORY,V=()=>root.AGENT155_CAREER,J=()=>root.AGENT156_CAREER;
const E=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), DAY=86400000, HOUR=3600000, uniq=x=>[...new Set(x)], intersection=(a,b)=>a.filter(x=>b.includes(x)), houses=x=>Array.isArray(x)?x.map(h=>'H'+h).join(', ')||'None':'Unavailable';
const CLUSTERS={
 assets:{label:'Home / vehicle / commercial premises',ids:['house_buy','home_loan','vehicle_buy','vehicle_loan','office_buy','office_lease','office_acquisition','property_possession','property_sale','construction']},
 employment:{label:'Employment / consultancy / ownership / advancement',ids:['employment','career_entry','consultancy','business_launch','promotion','appointment','job_change','staff_recruitment','salary_growth','business_expansion']},
 exit:{label:'Career transition / exit / closure',ids:['job_change','setback','closure','contract_cancel']},
 project:{label:'Project / contract / delivery stages',ids:['business_enquiry','meeting','proposal','shortlist','project_award','business_contract','mobilisation','milestone','handover','invoice','payment_receipt','receivable','contract_cancel','design_win','recognition']},
 relationships:{label:'Marriage / partnership / ceremony',ids:['marriage','partner','business_contract','family_ceremony']},
 wealth:{label:'Salary / fees / turnover / personal resources',ids:['earned_income','income_contract','salary_growth','consultancy','turnover','wealth','cash_pressure','invoice','receivable','payment_receipt']},
 education:{label:'Education / application / admission / assessment',ids:['college_application','college_admission','college_enrollment','higher_education','examination','child_education_milestone']},
 travel:{label:'Journey / relocation / paperwork',ids:['short_travel','long_travel','visa_application','relocation','permanent_relocation','pilgrimage']},
 enterprise:{label:'Business formation / project / ownership changes',ids:['business_launch','product_launch','business_expansion','acquisition','partner','project_award','business_contract','closure']}
};
// Focus houses and relevant divisional chart are explicitly editorial hypotheses, not statistically estimated.
const raw={
 house_buy:[[4,12],4,'Purchase deed or completed sale agreement; permanent residential title.'],
 home_loan:[[4,6],4,'Mortgage approval or disbursement plus acquisition records; a loan is distinct from title transfer.'],
 vehicle_buy:[[4,9],16,'Vehicle invoice and registration; distinguish mobility asset from land.'],
 vehicle_loan:[[6,9],16,'Auto finance and vehicle documentation. Financing cannot be inferred from H6 alone.'],
 office_buy:[[4,10],4,'Commercial title and documented business use, not simply premises occupation.'],
 office_lease:[[3,10],10,'Executed lease, term, rent and workplace use.'],
 office_acquisition:[[4,10],10,'Workplace arrangement; tenure not specified by this broad route.'],
 property_possession:[[4,9],4,'Handover / keys / possession; may not coincide with title or payment.'],
 property_sale:[[3,10],4,'Disposal deed; H3/H10 are an alternate traditional contrast, not a replacement of the existing core.'],
 construction:[[4,10],4,'Notice to proceed, contractor commencement or site record.'],
 employment:[[6,10],10,'Offer, joining date or payroll record; distinguish employment from invoices.'],
 career_entry:[[3,10],10,'First credited work or first employment; evidence of actual starting status.'],
 consultancy:[[3,7],10,'Independent fee agreement and services invoice; not a payroll salary.'],
 business_launch:[[7,10],10,'Company formation, licence or recorded start; separate formation from operating revenue.'],
 promotion:[[6,11],10,'Change of grade, pay or authority within existing role.'],
 appointment:[[9,10],10,'Formal appointment order or office commencement.'],
 job_change:[[3,12],10,'Exit and new-employer records; a change is not necessarily a setback.'],
 staff_recruitment:[[6,7],10,'Employer-side hire, signed offer, joining; shared H6 with employee-side employment.'],
 salary_growth:[[2,6],2,'Salary revision or payroll data; no prediction of amount.'],
 business_expansion:[[7,11],10,'New branch, added capacity or staff; revenue growth is not necessarily expansion.'],
 setback:[[5,9],10,'Recorded exit or disruption. Voluntary resignation and dismissal require external context.'],
 closure:[[5,12],10,'Business ceased operations or deregistered; not equivalent to job exit.'],
 contract_cancel:[[5,8],10,'Cancellation or withdrawal notice for named agreement.'],
 business_enquiry:[[3,7],3,'Lead, initial client enquiry; not an award.'],
 meeting:[[3,10],3,'Meeting or briefing record; not necessarily a tender.'],
 proposal:[[3,6],10,'Submitted bid/proposal; no implication of selection.'],
 shortlist:[[6,11],10,'Published named shortlist; distinct from award.'],
 project_award:[[7,11],10,'Client award notice or appointment; does not prove signed contract or payment.'],
 business_contract:[[3,7],10,'Executed agreement with identified parties.'],
 mobilisation:[[4,6],4,'Mobilisation or commencement record, not just the signed agreement.'],
 milestone:[[6,11],10,'Approved progress stage or certificate.'],
 handover:[[4,11],4,'Completion or handover certificate; not necessarily final payment.'],
 invoice:[[2,3],2,'Issued invoice; no confirmation that funds were received.'],
 payment_receipt:[[2,11],2,'Bank receipt or actual collection; distinct from invoice.'],
 receivable:[[5,6],2,'Outstanding balance and subsequent collection or follow-up.'],
 design_win:[[5,6],5,'Named winning design; selective competition evidence.'],
 recognition:[[5,11],5,'Named award or public honour; no automatic project appointment.'],
 marriage:[[2,7],9,'Marriage registration or ceremony; a business partnership is a different relationship.'],
 partner:[[7,10],10,'Business ownership, partnership agreement or share register.'],
 family_ceremony:[[2,5],9,'Recorded celebration; cannot establish which relative or event from chart.'],
 earned_income:[[2,6],2,'Payslip or earned income records.'],
 income_contract:[[6,7],2,'Signed compensation agreement; not yet receipt.'],
 turnover:[[7,10],10,'Company accounts show sales; not net profit or owner income.'],
 wealth:[[2,11],2,'Net assets less liabilities require balance-sheet evidence.'],
 cash_pressure:[[6,12],2,'Cash-flow/obligation review; not a loss forecast.'],
 college_application:[[3,9],24,'Application submission receipt.'],
 college_admission:[[4,11],24,'Admission decision.'],
 college_enrollment:[[4,9],24,'Enrolment record or tuition registration.'],
 higher_education:[[5,9],24,'Degree or course milestone; graduation date separately documented.'],
 examination:[[5,6],24,'Exam or result record; no guarantee of passing.'],
 child_education_milestone:[[5,9],7,'Child-specific recorded milestone.'],
 short_travel:[[3,11],3,'Travel itinerary; domestic or short-range context.'],
 long_travel:[[9,12],12,'Travel itinerary; distinguish foreign from domestic travel.' ],
 visa_application:[[3,12],12,'Submission record; not approval.'],
 relocation:[[3,4],4,'New address and actual move.'],
 permanent_relocation:[[4,12],4,'Residence and immigration documentation; permanence not inferred.'],
 pilgrimage:[[5,9],20,'Itinerary or purpose of trip; not all long travel is pilgrimage.'],
 product_launch:[[3,5],10,'Actual public launch or release.'],
 acquisition:[[7,8],10,'Executed transfer or ownership change, not simply an announcement.']
};
const FOCUS=Object.fromEntries(Object.entries(raw).map(([id,[focus,d,context]])=>[id,{focus,d,context}]));
const RECIPES={baseline:{label:'KP baseline · v160 tier',keys:[]},focus:{label:'KP + focal CSL / period + selected Varga',keys:['clear','csl','period','varga']},bnn:{label:'Focus + natal BNN',keys:['clear','csl','period','varga','bnn']},transit:{label:'BNN + Jupiter/Saturn BAV + double transit',keys:['clear','csl','period','varga','bnn','bav','double']},annual:{label:'Transit + selected Varga transit + Mudda',keys:['clear','csl','period','varga','bnn','bav','double','vTransit','mudda']}};
const tri=(a,f)=>Array.isArray(a)?a.some(f):null;
function getGroup(id){return A().registry().groups.find(g=>g.id===id);}
function bits(data,r,s,lords,o,positions,annual,extended=true){
 const h=H(),c=A().candidate(data,r,lords,o),n=h.natal(data,r),sets=n.sets,focus=s.focus;
 const u=lords.length&&lords.every(g=>Array.isArray(data.kp?.planets?.[g]?.[o.field]))?uniq(lords.flatMap(g=>data.kp.planets[g][o.field])):null;
 const csl=tri(sets[o.field],x=>focus.includes(x)),period=tri(u,x=>focus.includes(x)),links=lords.map(g=>V().links(data.charts?.[s.d],g));
 const varga=links.length&&links.every(x=>x&&Number.isInteger(x.house)&&Array.isArray(x.owned))?links.some(x=>[x.house,...x.owned].some(h=>focus.includes(h))):null;
 const bn=h.bnn(data,r),bnn=bn?.core??null;let tr=null,t=null,bav=null,double=null,vTransit=null;
 if(extended&&positions){tr=h.trace(data,r,lords,positions,annual);t=tr.transit;
 if(t?.length===2&&t.every(x=>Array.isArray(x.contacts)&&Number.isFinite(x.points)))bav=t.some(x=>x.contacts.length&&x.points>=5);
 if(t?.length===2&&t.every(x=>Array.isArray(x.aspect)))double=t[0].aspect.some(x=>t[1].aspect.includes(x)&&focus.includes(x));
 const vr=V().transit(data.charts,positions,s.d,focus);if(vr?.some(x=>x.g==='Jupiter')&&vr.some(x=>x.g==='Saturn'))vTransit=vr.some(x=>['Jupiter','Saturn'].includes(x.g)&&x.focus);}
 const mudda=Number.isInteger(annual?.house)?focus.includes(annual.house):null;
 return {id:r.id,route:r,c,n,union:u,links,bn,t,focus,d:s.d,flags:{clear:Array.isArray(c.op)?c.op.length===0:null,csl,period,varga,bnn,bav,double,vTransit,mudda}};
}
function dominates(a,b,keys){return keys.every(k=>typeof a.flags[k]==='boolean'&&typeof b.flags[k]==='boolean'&&Number(a.flags[k])>=Number(b.flags[k]))&&keys.some(k=>Number(a.flags[k])>Number(b.flags[k]));}
function rank(rows,recipe){const def=RECIPES[recipe];if(!def)throw Error('Unknown comparison recipe');const yes=rows.flatMap(x=>x.variants.filter(v=>v.c.hit===true).map(v=>({...v,family:x.id}))),unknown=rows.some(x=>x.variants.some(v=>v.c.hit===null));if(unknown)return {front:[],eligible:uniq(yes.map(x=>x.family)),status:'incomplete KP data',unresolved:true};if(!yes.length)return {front:[],eligible:[],status:'no complete KP candidate',unresolved:false};
 let front;if(recipe==='baseline'){let best=Math.max(...yes.map(x=>x.c.tier));front=yes.filter(x=>x.c.tier===best);}
 else{if(yes.some(x=>def.keys.some(k=>typeof x.flags[k]!=='boolean')))return {front:[],eligible:uniq(yes.map(x=>x.family)),status:'missing comparison evidence',unresolved:true};front=yes.filter(x=>!yes.some(y=>dominates(y,x,def.keys)));}
 const ids=uniq(front.map(x=>x.family)),eligible=uniq(yes.map(x=>x.family));return {front:ids,eligible,variantFront:front.map(x=>x.id),status:ids.length===1?(eligible.length===1?'single KP candidate':'distinctive within comparison'):'unresolved alternatives',unresolved:ids.length>1};}
function compare(data,cluster,lords,o,positions=null,annual=null,extended=true){
 const def=CLUSTERS[cluster];if(!def)throw Error('Unknown event group');
 const reg=A().registry(),rows=def.ids.map(id=>{let g=reg.groups.find(x=>x.id===id),s=FOCUS[id];if(!g||!s)throw Error('Missing rule '+id);return {...g,...s,variants:g.routes.map(r=>bits(data,r,s,lords,o,positions,annual,extended))};});
 return {cluster,lords,rows,results:Object.fromEntries(Object.keys(RECIPES).map(k=>[k,rank(rows,k)]))};
}
function groupsFor(id){return Object.keys(CLUSTERS).filter(k=>CLUSTERS[k].ids.includes(id));}
function inspect(data,cluster,at,o,provider,annualProvider){const lords=J().active(data.tree,at).slice(0,H().LEVELS.indexOf(o.level)+1).map(x=>x.lord);if(lords.length!==H().LEVELS.indexOf(o.level)+1)return null;let raw=null,annual=null;try{raw=provider?.(at)||null;}catch(_){}try{annual=annualProvider?.(at)||null;}catch(_){}return {...compare(data,cluster,lords,o,raw?.positions,annual),at,source:raw?.source??null,annual};}
// Exact Dasha-only screening. No transit is imputed or propagated through intervals.
function scan(data,cluster,o,recipe='focus'){if(!['baseline','focus','bnn'].includes(recipe))throw Error('Range scan uses natal/Dasha evidence only; inspect an actual instant for transit.');if(!Number.isFinite(o.start)||!Number.isFinite(o.end)||o.end<=o.start||o.end-o.start>121*366*DAY||!H().LEVELS.includes(o.level)||!H().FIELDS[o.field]||!['anchor','full','any'].includes(o.mode))throw Error('Invalid range or rule');if(o.level==='MD')throw Error('MD alone is eligibility. Choose AD, PD or SD for comparison.');const memo=new Map(),rows=H().partitions(data.tree,o.start,o.end,o.level).map(w=>{let key=w.lords.join('/');if(!memo.has(key))memo.set(key,compare(data,cluster,w.lords,o,null,null,false).results[recipe]);return {...w,rank:memo.get(key)};});let totals=Object.fromEntries(CLUSTERS[cluster].ids.map(id=>[id,{eligible:0,front:0,sole:0}])),known=0,tie=0,covered=0;for(const w of rows){let dt=w.end-w.start;covered+=dt;if(!w.rank.unresolved||w.rank.status==='unresolved alternatives')known+=dt;if(w.rank.front.length>1)tie+=dt;for(const id of w.rank.eligible)totals[id].eligible+=dt;for(const id of w.rank.front)totals[id].front+=dt;if(w.rank.front.length===1)totals[w.rank.front[0]].sole+=dt;}
 return {rows,totals,known,tie,covered,total:o.end-o.start,recipe,cluster,o};}
const fmt=(t,off)=>new Date(t+off*HOUR).toISOString().slice(0,16).replace('T',' '),pct=(v,d)=>d>0?(v/d*100).toFixed(1)+'%':'—',label=id=>A().GROUPS.find(g=>g.id===id)?.label||id;
const tag=(x)=>x===null?'<span class="a161-neutral">Unavailable</span>':x?'<span class="a161-good">Supports</span>':'<span class="a161-neutral">No match</span>';
const statusTag=x=>'<strong class="'+(x==='distinctive within comparison'||x==='single KP candidate'?'a161-good':x==='unresolved alternatives'?'a161-mixed':x==='no complete KP candidate'?'a161-bad':'a161-neutral')+'">'+E(x)+'</strong>';
function table(head,rows){return '<div class="a161-scroll"><table><thead><tr>'+head.map(h=>'<th>'+E(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';}
const names={clear:'No listed opposition',csl:'Focal CSL layer',period:'Focal period union',varga:'Focal Varga',bnn:'Natal BNN',bav:'BNN contact + BAV ≥5',double:'Double aspect',vTransit:'Varga transit',mudda:'Mudda house'};
function render(x,off){if(!x)return '<p>No Dasha coverage at selected instant.</p>';const r=x.results,front=id=>id.length?E(id.map(label).join(' · ')):'—';return '<h3>'+E(fmt(x.at,off))+' · '+E(x.lords.join(' / '))+'</h3><p>Transit source: '+E(x.source||'unavailable at this instant')+' · Annual: '+E(x.annual?x.annual.year+' / '+x.annual.lord+' H'+x.annual.house:'unavailable')+'</p>'+table(['Comparison','Highest non-dominated alternatives','Status'],Object.entries(r).map(([k,v])=>[E(RECIPES[k].label),front(v.front),statusTag(v.status)]))+'<details open><summary>Why each candidate differs — variant-level evidence</summary>'+table(['Event / variant','Core / missing','Primary cusp / CSL · independent layers','Competing overlap','Focus / Varga',...Object.values(names)],x.rows.flatMap(g=>g.variants.map(v=>[E(g.label)+'<br><small>'+E(v.id)+'</small>',E(houses(v.route.core))+' / '+E(houses(v.c.missing))+'<br>'+tag(v.c.hit),E('H'+v.route.anchor+' / '+(v.n.csl||'—'))+'<br><small>'+Object.entries(v.n.sets).map(([k,z])=>E(H().FIELDS[k]+': '+houses(z))).join('<br>')+'</small>',(v.c.op?.length?'<span class="a161-mixed">'+E(houses(v.c.op))+'</span>':E(houses(v.c.op))),E(houses(v.focus)+' / D'+v.d)+'<br><small>'+E(v.links.map(l=>l?l.g+' H'+l.house+' owns '+houses(l.owned):'Unavailable').join('; '))+'</small>',...Object.keys(names).map(k=>tag(v.flags[k])+(k==='bnn'&&v.bn?'<br><small>'+E(v.bn.a+' + '+v.bn.b+' · '+v.bn.kind)+'</small>':k==='bav'&&v.t?'<br><small>'+E(v.t.map(t=>t.g+': '+(t.points??'—')+'/8 · '+(t.contacts?.join('/')||'no contact')).join('; '))+'</small>':k==='double'&&v.t?'<br><small>'+E(v.t.map(t=>t.g+' '+houses(t.aspect)).join('; '))+'</small>':''))])))+'</details>'+table(['Variant-specific context (not used to rank)','Evidence needed to identify actual event'],x.rows.map(g=>[E(g.label),E(g.context)]))+'<p>Green = matching symbolic evidence; amber = competing or tied; red = no complete candidate; gray = missing/no match. All equal/incomparable variants remain tied. Unknown signals prevent ranking under a recipe. Core completion is necessary under these experimental pathways; focus, BNN and transit checks are not independent statistical evidence.</p>';}
function download(heading,rows){const csv=[heading,...rows].map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n'),a=document.createElement('a'),u=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.href=u;a.download='Agent161_event_differentiation.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
function mount(host,profiles){if(!profiles?.length){host.textContent='Calculate a chart first.';return;}let off=profiles[0].data.offset||0,now=profiles[0].data.at||Date.now(),di=t=>fmt(t,off).slice(0,10),last=null,filtered=[],page=0;
 host.innerHTML='<style>.a161{border:1px solid var(--border,#b8bfc5);border-radius:12px;padding:16px;margin:16px 0;color:inherit}.a161-tools{display:flex;flex-wrap:wrap;gap:12px;align-items:end}.a161 label{display:flex;flex-direction:column;gap:4px;font-size:13px}.a161-scroll{overflow:auto;margin:10px 0}.a161 table{border-collapse:collapse;width:100%;font-size:12px}.a161 td,.a161 th{border-bottom:1px solid var(--border,#b8bfc5);padding:7px;text-align:left;vertical-align:top;min-width:85px}.a161 th{font-weight:700}.a161-good{color:#168050;font-weight:bold}.a161-neutral{opacity:.85}.a161-mixed{color:#b47812;font-weight:bold}.a161-bad{color:#b45545;font-weight:bold}.a161-summary{border:1px solid var(--border,#b8bfc5);padding:10px;border-radius:8px}</style><section class="a161"><h2>Event differentiation · Agent161</h2><p>Compare rival activities at identical Dasha boundaries. Supporting indications are hypotheses, not event probabilities. Use transaction, employer or family records to confirm which event actually happened.</p><div class="a161-tools"><label>Profile<select data-a161="profile">'+profiles.map((p,i)=>'<option value="'+i+'">'+E(p.data.name)+'</option>').join('')+'</select></label><label>Compare events<select data-a161="cluster">'+Object.entries(CLUSTERS).map(([k,v])=>'<option value="'+k+'">'+E(v.label)+'</option>').join('')+'</select></label><label>Natal gate<select data-a161="mode"><option value="anchor">Primary anchor</option><option value="any">Any core (exploratory)</option><option value="full">Full core</option></select></label><label>Period layer<select data-a161="field">'+Object.entries(H().FIELDS).map(([k,v])=>'<option value="'+k+'" '+(k==='subHouses'?'selected':'')+'>'+E(v)+'</option>').join('')+'</select></label><label>Depth<select data-a161="level"><option>AD</option><option>PD</option><option selected>SD</option></select></label><label>From<input data-a161="from" type="date" value="'+di(now-365*DAY)+'"></label><label>Through<input data-a161="to" type="date" value="'+di(now+365*DAY)+'"></label><label>Range recipe<select data-a161="recipe">'+Object.entries(RECIPES).slice(0,3).map(([k,v])=>'<option value="'+k+'" '+(k==='focus'?'selected':'')+'>'+E(v.label)+'</option>').join('')+'</select></label><button data-a161="run">Compare date range</button><button data-a161="csv">Export intervals</button></div><div data-a161="summary" role="status"></div><div class="a161-tools"><label>Interval filter<select data-a161="filter"><option value="all">All</option><option value="solo">Single top family</option><option value="tie">Unresolved ties</option><option value="none">No candidate / missing</option></select></label><button data-a161="prev">Previous</button><button data-a161="next">Next</button><span data-a161="page"></span></div><div data-a161="windows"></div><hr><div class="a161-tools"><label>Inspection date<input type="date" data-a161="date" value="'+di(now)+'"></label><label>Local time<input type="time" data-a161="time" value="12:00"></label><button data-a161="inspect">Inspect all evidence</button><button data-a161="archive">Nearest available archived instant in range</button></div><div data-a161="detail"></div><div data-a161="benchmark"></div></section>';
 const q=k=>host.querySelector('[data-a161="'+k+'"]'),p=()=>profiles[+q('profile').value],parse=(d,t='00:00')=>{let s=d+'T'+t+':00Z',v=Date.parse(s);return Number.isFinite(v)&&new Date(v).toISOString().slice(0,16)===s.slice(0,16)?v-(p().data.offset||0)*HOUR:NaN;},opts=()=>({start:parse(q('from').value),end:parse(q('to').value)+DAY,mode:q('mode').value,field:q('field').value,level:q('level').value});
 function pageView(){if(!last)return;const f=q('filter').value;filtered=last.rows.filter(w=>f==='all'||f==='solo'&&w.rank.front.length===1||f==='tie'&&w.rank.front.length>1||f==='none'&&!w.rank.front.length);page=Math.max(0,Math.min(page,Math.ceil(filtered.length/40)-1));q('windows').innerHTML=table(['Local start → end','MD/AD/PD/SD','Top alternatives','Eligible families','Status'],filtered.slice(page*40,(page+1)*40).map(w=>['<button data-a161-at="'+Math.round(w.start+(w.end-w.start)/2)+'">'+E(fmt(w.start,off)+' → '+fmt(w.end,off))+'</button>',E(w.lords.join('/')),E(w.rank.front.map(label).join(' · ')||'—'),E(w.rank.eligible.map(label).join(' · ')||'—'),statusTag(w.rank.status)]));q('page').textContent=(filtered.length?page*40+1:0)+'–'+Math.min((page+1)*40,filtered.length)+' / '+filtered.length;}
 function invalidate(){last=null;filtered=[];q('windows').innerHTML='';q('summary').textContent='Rebuild comparison for the selected inputs.';q('detail').innerHTML='';}
 for(const k of ['profile','cluster','mode','field','level','from','to','recipe'])q(k).onchange=invalidate;
 q('run').onclick=()=>{try{off=p().data.offset||0;last=scan(p().data,q('cluster').value,opts(),q('recipe').value);page=0;q('summary').innerHTML='<div class="a161-summary">'+E(last.rows.length)+' exact Dasha intervals · '+pct(last.covered,last.total)+' Dasha coverage · '+pct(last.known,last.total)+' comparison coverage · '+pct(last.tie,last.total)+' tied exposure (not probability)</div>'+table(['Family','KP-eligible exposure','Top-tier exposure incl. ties','Sole top exposure'],Object.entries(last.totals).map(([id,v])=>[E(label(id)),pct(v.eligible,last.total),pct(v.front,last.total),pct(v.sole,last.total)]));pageView();}catch(e){invalidate();q('summary').textContent=e.message;}};
 q('filter').onchange=()=>{page=0;pageView();};q('prev').onclick=()=>{page--;pageView();};q('next').onclick=()=>{page++;pageView();};q('csv').onclick=()=>{if(last)download(['Start UTC','End UTC exclusive','Lords','Cluster','Recipe','Eligible','Top','Status'],filtered.map(w=>[new Date(w.start).toISOString(),new Date(w.end).toISOString(),w.lords.join('/'),last.cluster,last.recipe,w.rank.eligible.join('|'),w.rank.front.join('|'),w.rank.status]));};
 function show(t){if(!Number.isFinite(t)){q('detail').textContent='Choose valid date/time.';return;}off=p().data.offset||0;q('detail').innerHTML=render(inspect(p().data,q('cluster').value,t,opts(),p().provider,p().annual),off);}
 q('inspect').onclick=()=>show(parse(q('date').value,q('time').value));q('archive').onclick=()=>{const o=opts(),t=parse(q('date').value,q('time').value),ts=(p().sampleTimes||[]).filter(x=>x>=o.start&&x<o.end).sort((a,b)=>Math.abs(a-t)-Math.abs(b-t));if(ts.length)show(ts[0]);else q('detail').textContent='No archived instant within range; use exact date/time for live provider.';};
 host.addEventListener('click',ev=>{const b=ev.target.closest('button');if(b?.dataset.a161At!==undefined){show(+b.dataset.a161At);}});
 if(root.AGENT161_BENCHMARK)q('benchmark').innerHTML=benchmarkHTML(root.AGENT161_BENCHMARK);q('summary').textContent='Select a comparison and date range.';
}
function benchmarkHTML(b){return '<details><summary>Historical comparison · '+E(b.results.length)+' event/cluster endpoints</summary><p>'+E(b.policy)+'</p>'+table(['Cohort / recipe','Positive target in top / all records','Sole target / all positive','Any top / all positive','Specific negative target top / all','Unknown'],b.summary.map(s=>[E(s.cohort+' / '+s.recipe),E(s.target+'/'+s.pos),E(s.sole+'/'+s.pos),E(s.any+'/'+s.pos),E(s.negTarget+'/'+s.neg),E(s.unknown)]))+'<h4>New source-linked pilot · exact civil-day coverage</h4>'+table(['Record','Strict focal coverage','Any-core SL','Anchor NL','Anchor SSL','Anchor combined'],b.results.filter(r=>r.alternativePaths).map(r=>[E(r.name+' / '+r.date+' / '+r.label),...['anchorSL','anySL','anchorNL','anchorSSL','anchorCombined'].map(k=>E(pct(r.alternativePaths[k].target.front,r.alternativePaths[k].total)))]))+'<details><summary>Source ledger</summary>'+table(['Name','Date','Recorded outcome','Cluster','Status','Source'],b.results.map(r=>[E(r.name),E(r.date),E(r.label),E(r.cluster),E(r.error||r.methods?.focus?.status||'—'),/^https:\/\//.test(r.source||'')?'<a target="_blank" rel="noopener" href="'+E(r.source)+'">Source</a>':'—']))+'</details></details>';}
root.AGENT161_DISCRIM=Object.freeze({CLUSTERS,FOCUS,RECIPES,groupsFor,getGroup,bits,dominates,rank,compare,scan,inspect,render,mount,benchmarkHTML});if(typeof module!=='undefined')module.exports=root.AGENT161_DISCRIM;
})(typeof window!=='undefined'?window:globalThis);
