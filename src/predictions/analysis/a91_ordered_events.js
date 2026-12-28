/* Agent91: ordered workflow-stage rule windows, not event occurrence/causation.
   Retains Agent64 observed records, Agent89 gates, Agent90 simultaneous comparisons. */
(function(root){'use strict';
const A=()=>root.AGENT89_SIGNIFICATORS,B=()=>root.AGENT90_RESULTANT;
const DAY=86400000,MAX_STAGES=6,DEFAULT_GAP=730,MODES=['AD','PD','SD'];
const E=x=>String(x??'Unavailable').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const H=a=>Array.isArray(a)?a.length?a.map(h=>'H'+h).join(', '):'None':'Unavailable';
const sig=f=>[...f.required].sort((a,b)=>a-b).join('/')+'@'+[...f.cusps].sort((a,b)=>a-b).join('/');
const POL='Ordered rule-window screening, not a prediction of life events. Each stage keeps its original natal CSL, qualifiers, MD and AD gate. PD/SD modes additionally require that stage\'s own refinement. Every linked interval must end at or before the next begins, with a user-selected maximum gap. Overlaps alone do not establish order. No inferred dates for observed-only stages, no skipped failed timed stages, and no completion or causal claim. A representative path per reachable terminal window is shown; counts are not probabilities.';
const st=(id,label,formula,record)=>({id,label,formula:formula??null,record});
const F=(id,label,stages)=>({id,label,stages});
const FLOWS=[
 F('business_milestones','Business — enquiry to fee administration',[
  st('enquiry','Business enquiry','route:business_enquiry','Dated client enquiry.'),
  st('award','Project award theme','route:project_award','Formal award notice for that project.'),
  st('contract','Contract signing theme','route:business_contract','Executed agreement for that project.'),
  st('payment','Payment receipt theme','route:payment_receipt','Actual receipt, not an invoice.')]),
 F('business_complete','Business — detailed workflow with observed-only steps',[
  st('enquiry','Business enquiry','route:business_enquiry','Dated client enquiry.'),
  st('proposal','Proposal submitted',null,'Dated proposal submission or tender receipt.'),
  st('award','Project award theme','route:project_award','Formal award notice.'),
  st('contract','Contract signing theme','route:business_contract','Executed agreement.'),
  st('invoice','Invoice issued',null,'Actual dated invoice (not payment).'),
  st('payment','Payment receipt theme','route:payment_receipt','Actual receipt.')]),
 F('property','Property — booking to possession',[
  st('booking','Booking / reservation','route:property_booking','Dated reservation.'),
  st('agreement','Purchase agreement','route:purchase_agreement','Executed agreement.'),
  st('registration','Registration / title transfer','route:property_registration','Registry record.'),
  st('possession','Possession / key handover','route:property_possession','Actual handover.')]),
 F('employment','Employment — opportunity to advancement',[
  st('opportunity','Job opportunity','source:job_good','Job offer or opportunity record.'),
  st('interview','Interview',null,'Dated interview; no dedicated timing formula.'),
  st('appointment','Appointment','route:appointment','Formal appointment record.'),
  st('promotion','Responsibility / advancement','route:promotion','Formal role or responsibility change.')]),
 F('career_progress','Career — entry and advancement',[
  st('entry','Professional entry','route:career_entry','Actual start date.'),
  st('employment','Employment / daily work','route:employment','Employment record.'),
  st('promotion','Responsibility / advancement','route:promotion','Formal role change.')]),
 F('marriage','Relationship — proposal to commitment',[
  st('proposal','Marriage proposal',null,'Actual proposal; no dedicated formula for proposal.'),
  st('engagement','Engagement / agreement','source:engagement','Dated engagement or agreement.'),
  st('ceremony','Marriage / commitment theme','route:marriage','Actual ceremony or relationship commitment.')]),
 F('career_enterprise','Career change — enterprise and team',[
  st('change','Professional change','source:job_change','Actual work change.'),
  st('venture','Business foundation theme','route:business_launch','Business establishment record.'),
  st('office','Office arrangements','route:office_acquisition','Actual premises arrangement.'),
  st('staff','Recruitment / onboarding','route:staff_recruitment','Actual onboarding.')]),
 F('venture_office','Business foundation — office arrangements',[
  st('venture','Business foundation theme','route:business_launch','Business foundation record.'),
  st('office','Office arrangements','route:office_acquisition','Actual premises arrangement.')]),
 F('commission_office','Project commission — office arrangements',[
  st('commission','Project commission theme','route:project_commission','Actual client/project appointment.'),
  st('office','Office arrangements','route:office_acquisition','Actual premises arrangement.')]),
 F('education','Education — application to completion',[
  st('application','College application','route:college_application','Dated application.'),
  st('admission','Admission theme','route:college_admission','Actual admission result.'),
  st('enrolment','Enrolment','route:college_enrollment','Matriculation record.'),
  st('examination','Examination','route:examination','Exam attendance or record.'),
  st('completion','Degree completion theme','route:higher_education','Actual qualification completion.')]),
 F('travel','Travel — paperwork and settlement planning',[
  st('application','Travel paperwork','route:visa_application','Actual paperwork submission.'),
  st('decision','Visa decision (if needed)',null,'Official decision, not astrological timing.'),
  st('settlement','Settlement planning theme','route:permanent_relocation','Actual relocation record, if applicable.')]),
 F('house_move','Property planning — relocation',[
  st('purchase','Residential property acquisition theme','route:property_purchase','Actual property transaction.'),
  st('move','Moving / relocation','route:relocation','Actual moving date.')])
];
const catalog=r=>B().catalog(r);
function resolve(r,flow){
 if(!flow||!Array.isArray(flow.stages)||flow.stages.length<2||flow.stages.length>MAX_STAGES||new Set(flow.stages.map(s=>s.id)).size!==flow.stages.length)return {error:'Select two to six distinct stages.'};
 const map=new Map(catalog(r).map(f=>[f.id,f])),seen=new Set(),stages=[];
 for(const s of flow.stages){
  if(s.formula==null){stages.push({...s,f:null,n:null});continue;}
  const f=map.get(s.formula);if(!f)return {error:'Unavailable or non-timed formula: '+s.label};
  const key=sig(f);if(seen.has(key))return {error:'Repeated house/cusp signature. Choose distinct stage formulas.'};seen.add(key);
  stages.push({...s,f,n:A().natal(r.a89,f)});
 }
 if(stages.filter(s=>s.f).length<2)return {error:'At least two independently timed stages are needed.'};
 return {stages};
}
function custom(r,ids){
 if(!Array.isArray(ids)||ids.length<2||ids.length>MAX_STAGES)return null;
 const map=new Map(catalog(r).map(f=>[f.id,f]));
 return F('custom','Custom ordered sequence',ids.map((id,i)=>st('custom'+i,map.get(id)?.label??'Unavailable',id,'Document the actual activity independently.')));
}
const ok=z=>!!(z?.strict||z?.distributed);
function stageScan(r,s,ads,mode){
 if(!s.f)return {...s,windows:[],adPassed:0,rawAD:0,contactAD:0,observedOnly:true,state:'observed-only'};
 const windows=[];let adPassed=0,rawAD=0,contactAD=0;
 for(const w of ads){
  const z=A().evaluateAD(r.a89,s.f,s.n,w);
  if(z.ad?.hits.length)contactAD++;
  if(z.shared?.full&&z.md?.hits.length&&z.ad?.hits.length)rawAD++;
  if(!ok(z))continue;
  adPassed++;
  const base={md:w.md,ad:w.ad,adWindow:w,z};
  if(mode==='AD'){windows.push({...base,start:w.start,end:w.end,pd:null,sd:null});continue;}
  const ref=A().refine(r.a89,s.f,s.n,w);
  for(const p of ref.filter(p=>p.pass)){
   if(mode==='PD')windows.push({...base,start:p.start,end:p.end,pd:p.pd,sd:null});
   else for(const q of p.sd.filter(q=>q.pass))windows.push({...base,start:q.start,end:q.end,pd:p.pd,sd:q.sd});
  }
 }
 windows.sort((a,b)=>a.start-b.start||a.end-b.end);
 return {...s,windows,adPassed,rawAD,contactAD,observedOnly:false,state:!s.n.full?'natal-blocked':!adPassed?'ad-blocked':!windows.length?'refinement-blocked':'windows'};
}
// Exact layered reachability. For each target use the latest ending eligible *reachable*
// predecessor, maintaining a monotone pointer. This is not greedy forward selection:
// all reachable windows remain eligible, so a later prefix is not silently discarded.
function linkLayers(layers,gap){
 if(!Number.isFinite(gap)||gap<0||!Array.isArray(layers)||!layers.length)return {counts:[],nodes:[],terminals:[],prefix:0};
 const nodes=[];
 for(let i=0;i<layers.length;i++){
  const current=layers[i].filter(w=>Number.isFinite(w.start)&&Number.isFinite(w.end)&&w.end>w.start).slice().sort((a,b)=>a.start-b.start||a.end-b.end);
  if(!i){nodes.push(current.map(w=>({w,prev:null})));continue;}
  const p=nodes[i-1].slice().sort((a,b)=>a.w.end-b.w.end||a.w.start-b.w.start),next=[];
  let j=-1;
  for(const w of current){
   while(j+1<p.length&&p[j+1].w.end<=w.start)j++;
   if(j>=0&&w.start-p[j].w.end<=gap)next.push({w,prev:p[j]});
  }
  nodes.push(next);
 }
 const counts=nodes.map(a=>a.length),prefix=counts.findIndex(n=>!n);
 return {counts,nodes,terminals:nodes.at(-1)??[],prefix:prefix<0?nodes.length:prefix};
}
// Each layer consists of non-overlapping Dasha partitions. Count adjacent overlap
// pairs for diagnostic purposes only; an overlap never creates a sequential edge.
function overlapCount(a,b){
 let i=0,j=0,count=0;
 while(i<a.length&&j<b.length){
  if(Math.max(a[i].start,b[j].start)<Math.min(a[i].end,b[j].end))count++;
  if(a[i].end===b[j].end){i++;j++;}else if(a[i].end<b[j].end)i++;else j++;
 }
 return count;
}
function path(node){
 const arr=[];for(let x=node;x;x=x.prev)arr.push(x.w);return arr.reverse();
}
function scan(r,flow,start,end,{mode='AD',maxGapDays=DEFAULT_GAP,projection=false}={}){
 if(r?.a89?.status!=='calculated'||r?.a82?.status!=='calculated')return {error:'Complete KP and period tree required.'};
 if(!MODES.includes(mode)||!Number.isFinite(maxGapDays)||maxGapDays<0||maxGapDays>43830)return {error:'Select AD, PD or SD and a maximum gap of 0–43,830 days.'};
 const lo=Math.max(start,r.a82.min),hi=Math.min(end,r.a82.max);
 if(!Number.isFinite(lo)||!Number.isFinite(hi)||hi<=lo)return {error:'Select valid dates within the calculated life.'};
 const q=resolve(r,flow);if(q.error)return q;
 const ads=A().ads(r.a82.tree,lo,hi),stages=q.stages.map((s,i)=>({...stageScan(r,s,ads,mode),index:i})),unknown=stages.filter(s=>s.observedOnly);
 const used=projection?stages.filter(s=>!s.observedOnly):stages;
 const links=linkLayers(used.map(s=>s.windows),maxGapDays*DAY);
 const counts=Object.fromEntries(used.map((s,i)=>[s.id,links.counts[i]]));
 const full=!unknown.length&&links.terminals.length>0,projected=unknown.length>0&&projection&&links.terminals.length>0;
 const prefixNodes=links.prefix?links.nodes[links.prefix-1]:[];
 const adjacent=stages.slice(1).map((s,i)=>({from:stages[i].label,to:s.label,overlap:overlapCount(stages[i].windows,s.windows),unresolved:s.observedOnly||stages[i].observedOnly}));
 return {flow,start:lo,end:hi,mode,maxGapDays,projection,ads:ads.length,stages,used,unknown,links,counts,full,projected,prefixNodes,adjacent,state:full?'complete-rule-chain':projected?'timed-only-projection':unknown.length&&!projection?'observed-gap':links.prefix?'partial-prefix':'no-ordered-chain'};
}
function choices(x){
 if(x.error)return [];
 const nodes=x.links.terminals.length?x.links.terminals:x.prefixNodes;
 return nodes.map(n=>({node:n,path:path(n),last:n.w}));
}
function exactContext(r,stage,w,t,live=false){
 if(!stage?.f||!w||!Number.isFinite(t)||t<w.start||t>=w.end)return {error:'Select an exact instant inside a stage window.'};
 return B().contextAt(r,{w:{...w.adWindow,start:w.start,end:w.end},parts:[{f:stage.f,n:stage.n,z:w.z}]},t,live);
}
const fmt=(t,r)=>Number.isFinite(t)?new Date(t+Number(r.offset)*3600000).toISOString().replace('T',' ').slice(0,19):'Unavailable';
const date=(t,r)=>fmt(t,r).slice(0,10),parse=(s,r)=>/^\d{4}-\d{2}-\d{2}$/.test(s)?Date.parse(s+'T00:00:00Z')-Number(r.offset)*3600000:NaN;
const label={'complete-rule-chain':'Ordered rule windows found','timed-only-projection':'Timed-only projection (observed stages unresolved)','observed-gap':'Observed-only stage prevents complete chain','partial-prefix':'Partial prefix only','no-ordered-chain':'No ordered prefix'};
const stageLabel={'observed-only':'Observed record only','natal-blocked':'Natal gate not met','ad-blocked':'No cumulative AD match','refinement-blocked':'No selected-level refinement','windows':'Independent rule windows'};
const badge=(tone,t)=>'<span class="a91badge a91-'+tone+'">'+E(t)+'</span>',status=x=>badge(x.full?'green':x.projected||x.links.prefix?'amber':'grey',label[x.state]);
const tab=(h,rows)=>'<div class="a91scroll"><table><thead><tr>'+h.map(x=>'<th>'+E(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const sel=(k,opts)=>'<select data-a91="'+k+'">'+opts.map(([v,l])=>'<option value="'+E(v)+'">'+E(l)+'</option>').join('')+'</select>';
const period=w=>[w.md,w.ad,w.pd,w.sd].filter(Boolean).join(' / '),text=a=>Array.isArray(a)?a.length?a.join(', '):'None':'Unavailable';
function stageTable(x){
 return tab(['Stage / evidence needed','Formula / CSL','Natal condition','AD rule counts','Independent windows','Ordered reachable'],x.stages.map(s=>[E((s.index+1)+'. '+s.label)+'<small>'+E(s.record)+'</small>',s.f?H(s.f.required)+' · CSL '+H(s.f.cusps)+'<small>'+E(s.f.source)+'</small>':'No dedicated timed formula',s.f?badge(s.n.full?'green':'grey',s.n.status):badge('grey','Observed-only'),s.f?s.adPassed+' cumulative / '+s.rawAD+' raw-complete / '+s.contactAD+' contact':'—',s.f?'<strong>'+s.windows.length+'</strong> '+E(stageLabel[s.state]):'Not timed',s.observedOnly&&x.projection?'Excluded from projection':(x.counts[s.id]??0)]));
}
function adjacentTable(x){return '<details><summary>Simultaneous vs ordered evidence</summary>'+tab(['Adjacent stages','Overlapping windows (not ordered)'],x.adjacent.map(a=>[E(a.from+' → '+a.to),a.unresolved?'Observed-only gap':a.overlap]))+'<p>Overlaps are independent of the selected maximum gap and cannot count as an ordered link.</p></details>';}
function pathway(r,x,arr){
 if(!arr.length)return '<p>No ordered prefix under these settings. Independent stages can still be inspected below.</p>';
 const first=arr[0].start,last=arr.at(-1).end,duration=last-first;
 const graph='<div class="a91timeline">'+arr.map((w,i)=>{const s=x.used[i],left=100*(w.start-first)/duration,width=100*(w.end-w.start)/duration;return '<div class="a91track"><span>'+E(s.label)+'</span><div><i style="left:'+left.toFixed(4)+'%;width:'+width.toFixed(4)+'%"></i></div></div>'}).join('')+'</div>';
 return '<p>'+E(x.links.terminals.length?'Representative path to selected terminal window':'Representative longest reachable prefix')+' · '+arr.length+'/'+x.used.length+' included stages · '+E(fmt(first,r)+' → '+fmt(last,r))+'</p>'+graph+tab(['Stage','Exact rule-window (end exclusive)','MD / AD / PD / SD','Gap from previous end'],arr.map((w,i)=>[E(x.used[i].label),E(fmt(w.start,r)+' → '+fmt(w.end,r)),E(period(w)),i?((w.start-arr[i-1].end)/DAY).toFixed(2)+' days':'—']))+
 (x.unknown.length?'<p>Unresolved observed-only stages: '+E(x.unknown.map(s=>s.label).join(', '))+'. No dates are inferred for them.</p>':'');
}
function alternateHTML(r,s,w){
 const cr=r.a82.compiled.find(c=>'route:'+c.route.id===s.f.id),map=new Map(catalog(r).map(f=>[f.id,f]));
 const rows=(cr?.route?.rivals??[]).map(id=>map.get('route:'+id)).filter(Boolean).map(f=>{const n=A().natal(r.a89,f),z=A().evaluateAD(r.a89,f,n,w.adWindow);return {f,n,z};});
 return '<details><summary>Existing alternative routes in this AD</summary>'+(rows.length?tab(['Alternative formula','Required','Natal','AD gate'],rows.map(x=>[E(x.f.label),H(x.f.required),E(x.n.status),E(x.z.state)])):'<p>No registered alternate route mapping. This is not evidence of absence.</p>')+'<p>Alternative route matches are not confirmed or competing real events.</p></details>';
}
function stageDetail(r,s,w){
 if(!s.f)return '<p>'+E(s.record)+' No timed formula; enter real dated records in the existing Agent64 workflow audit.</p>';
 const headers=['Anchor cusp','Actual CSL','Combined houses','Missing houses'];
 const rows=s.n.cis.map(c=>['H'+E(c.house),E(c.csl),H(c.combined),H(c.missing)]);
 let out='<h4>'+E(s.label)+'</h4><p>'+E(s.f.source)+' · required '+H(s.f.required)+' · '+E(s.n.status)+'</p>'+tab(headers,rows);
 if(s.n.checks.length)out+='<p>'+E(s.n.checks.map(c=>c.label+': '+(c.pass===true?'Met':c.pass===false?'Not met':'Unknown')).join(' | '))+'</p>';
 if(!w)return out+'<p>No passing selected-level window. Raw AD contacts ('+s.contactAD+') are not promoted into a stage match.</p>';
 const z=w.z;return out+'<p><strong>'+E(period(w))+'</strong> · '+E(fmt(w.start,r)+' → '+fmt(w.end,r))+'</p>'+tab(['MD hits','AD hits','AD NL / SL / SSL','Coverage / missing'],[[H(z.md?.hits),H(z.ad?.hits),H(z.nl?.hits)+' / '+H(z.sl?.hits)+' / '+H(z.ssl?.hits),E(z.state)+' · missing '+H(z.shared?.missing)]])+'<p>Window passed every gate at the selected resolution. Not evidence that the stage happened.</p>'+alternateHTML(r,s,w);
}
function crossHTML(c,r){
 if(c.error)return '<p>'+E(c.error)+'</p>';
 return '<p><strong>Same-window evidence at '+E(fmt(c.at,r))+'</strong> · '+(c.point?'Exact ephemeris sample':'No exact ephemeris sample; static context only')+'.</p>'+c.parts.map(p=>p.rows.map(q=>{const v=q.evidence;if(!v)return '<p>Evidence unavailable.</p>';return '<p>H'+E(q.anchor)+' · '+(q.mapped?'exploratory source-formula mapping':'existing route')+'</p>'+tab(['Method','Contact / context'],[
 ['D1 slow transits',E(v.d1?text(v.d1.map(g=>g.g+': '+H(g.lagna))):'Unavailable')],
 ['Divisional charts',E(v.divs?text(v.divs.map(d=>'D'+d.d+': '+text(d.rows.filter(g=>g.supported).map(g=>g.g+' H'+g.h)))):'Unavailable')],
 ['BNN',E(v.bnn?text(v.bnn.lords.filter(l=>l.hit).map(l=>l.level+' '+l.lord)):'Unavailable')],
 ['Jaimini / Karakamsha',E(v.jaimini?.chara?'Chara '+H(v.jaimini.chara.contact):'Chara unavailable')+' · AD D9 '+E(v.jaimini?.kar?.d9??'Unavailable')],
 ['Varshaphala / Mudda',E(v.annual?text(v.annual.rows.map(a=>a.role+' '+a.lord+' H'+a.house)):'Unavailable')],
 ['Ashtakavarga',E(v.av?text(v.av.core.map(h=>'H'+h.h+': '+h.sav)):'Unavailable')],
 ['KP + SBC joint stage result',root.AGENT92_KP_SBC?.jointHTML(true,v.sbc,q.required)??'Unavailable'],
 ['SBC active Vedha',v.sbc?badge(v.sbc.negative?'amber':'grey',v.sbc.positive+' supportive / '+v.sbc.negative+' challenging')+' '+E(v.sbc.status):'Unavailable'],
 ['Missing / partial',E(text(v.missing))]
 ])}).join('')).join('')+'<p>These cross-checks are contextual and cannot establish workflow completion or override the selected timing gates.</p>';
}
function printReport(r){
 if(r?.a89?.status!=='calculated'||r?.a82?.status!=='calculated')return '<p>KP and period tree unavailable.</p>';
 const rows=FLOWS.map(f=>scan(r,f,r.reference,r.end,{mode:'AD',maxGapDays:DEFAULT_GAP})).filter(x=>!x.error);
 return '<p>'+E(POL)+'</p><p>Saved report range · AD · max gap '+DEFAULT_GAP+' days.</p>'+tab(['Workflow','Timed stages','Observed only','Reachable prefix','Result'],rows.map(x=>[E(x.flow.label),x.stages.length-x.unknown.length,x.unknown.length,x.links.prefix+'/'+x.used.length,status(x)]));
}
function frame(r){
 if(r?.a89?.status!=='calculated'||r?.a82?.status!=='calculated')return '<p>Complete KP and period data required.</p>';
 const opts=[['','Not selected'],...catalog(r).map(f=>[f.id,f.label+' · '+H(f.required)+' / CSL '+H(f.cusps)])];
 return '<div data-a91-root><style>.a91scroll{overflow:auto;max-width:100%;margin:9px 0}.a91scroll table{width:100%;border-collapse:collapse;font-size:13px}.a91scroll td,.a91scroll th{padding:8px;text-align:left;vertical-align:top;border-bottom:1px solid #cbd5e1}.a91scroll th{background:#e8eef7;color:#152c4a;white-space:nowrap}.a91scroll small{display:block;opacity:.9;margin-top:3px}.a91badge{padding:4px 7px;border-radius:6px;display:inline-block;font-size:12px;font-weight:650}.a91-green{background:#d1fae5;color:#065f46}.a91-amber{background:#fef3c7;color:#92400e}.a91-grey{background:#e2e8f0;color:#334155}.a91controls{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin:10px 0}.a91controls label{min-width:160px;flex:1;display:grid;gap:4px}.a91controls select,.a91controls input:not([type=checkbox]){width:100%;box-sizing:border-box;padding:8px;color:#172554;background:#fff;border:1px solid #94a3b8;border-radius:6px;font:inherit}.a91note{font-size:13px}.a91track{display:grid;grid-template-columns:minmax(115px,26%) 1fr;gap:8px;align-items:center;margin:5px 0;font-size:12px}.a91track>div{height:16px;background:#e2e8f0;position:relative;border-radius:4px}.a91track i{position:absolute;top:0;bottom:0;background:#16805d;border-radius:4px;min-width:2px}.a91timeline{border:1px solid #cbd5e1;padding:10px;border-radius:8px;margin:12px 0}.a91controls button{cursor:pointer}</style><p class="a91note">Ordered workflow rule windows for '+E(r.name)+'. Green means all stage gates and timing order passed; amber means a partial prefix or an explicitly incomplete projection. These are not validated event forecasts.</p><h3>1. Sequence and timing settings</h3><div class="a91controls"><label>Workflow'+sel('flow',[...FLOWS.map(f=>[f.id,f.label]),['custom','Custom ordered stages']])+'</label><label>From date<input type="date" data-a91="from" value="'+date(r.reference,r)+'"></label><label>Through date (inclusive)<input type="date" data-a91="to" value="'+date(r.end-1,r)+'"></label><label>Timing resolution'+sel('mode',[['AD','AD · broad cumulative windows'],['PD','PAD · refined windows'],['SD','SD · refined windows']])+'</label><label>Maximum gap (days)<input type="number" data-a91="gap" min="0" max="43830" step="1" value="'+DEFAULT_GAP+'"></label></div><div data-a91="custom" hidden><div class="a91controls">'+Array.from({length:MAX_STAGES},(_,i)=>'<label>Stage '+(i+1)+sel('f'+i,opts)+'</label>').join('')+'</div></div><p><label><input type="checkbox" data-a91="projection"> Allow timed-only projection if an observed-only stage lacks a formula (never marks it complete)</label></p><button type="button" data-a91="scan">Scan ordered windows</button> <button type="button" data-a91="life">Full calculated life</button> <button type="button" data-a91="all">Compare all workflows</button> <button type="button" data-a91="export">Export stage windows and reachability</button> <button type="button" data-a91="exportpath">Export selected path</button><div data-a91="summary"></div><div data-a91="allresults"></div><h3>2. Ordered timing path</h3><div data-a91="choose"></div><div data-a91="path"></div><h3>3. Inspect an individual stage</h3><div data-a91="stagechoose"></div><div data-a91="windowchoose"></div><div data-a91="detail"></div><div data-a91="points"></div><div data-a91="cross"></div><details><summary>Method limits</summary><p>'+E(POL)+'</p><p>Gap is the distance from the prior rule-window end to the next start, not the elapsed time between actual events. This is intentionally stricter than possible event ordering inside overlapping windows. Every timed stage must pass; optional observed-only projections exclude only stages with no formula, never failed timing stages. Multiple windows may reach the same endpoint; one representative path per terminal is shown. Templates are authored workflow hypotheses, and custom stages do not establish a real causal sequence. For actual records use Agent64. Full app can calculate requested context; offline HTML uses prepared points only. Time display uses the profile offset; CSV uses UTC.</p></details></div>';
}
function bind(host,r){
 const box=host.querySelector('[data-a91-root]');if(!box)return null;
 const q=k=>box.querySelector('[data-a91="'+k+'"]');
 let result=null,paths=[],selectedStage=null,win=null,points=[];
 function workflow(){if(q('flow').value!=='custom')return FLOWS.find(f=>f.id===q('flow').value);return custom(r,Array.from({length:MAX_STAGES},(_,i)=>q('f'+i).value).filter(Boolean));}
 function inspectPoint(){if(!selectedStage||!win)return;const t=points[Number(q('point').value)];q('cross').innerHTML=crossHTML(exactContext(r,selectedStage,win,t,true),r);}
 function inspectWindow(){
  win=selectedStage?.windows[Number(q('window')?.value)]??null;q('detail').innerHTML=selectedStage?stageDetail(r,selectedStage,win):'';q('points').innerHTML='';q('cross').innerHTML='';if(!win)return;
  const prepared=Object.values(r.a82.evidence?.prepared??{}).map(p=>p.at).filter(t=>t>=win.start&&t<win.end);
  points=[...new Set([...prepared,(win.start+win.end)/2])].sort((a,b)=>a-b);
  q('points').innerHTML='<div class="a91controls"><label>Exact instant'+sel('point',points.map((t,i)=>[i,fmt(t,r)+(prepared.includes(t)?' · prepared':' · midpoint')]))+'</label><button type="button" data-a91="pointcheck">Inspect synchronized evidence</button></div>';
  q('point').value=String(Math.max(0,points.findIndex(t=>prepared.includes(t))));q('pointcheck').onclick=inspectPoint;
 }
 function inspectStage(){
  selectedStage=result?.stages[Number(q('stage')?.value)]??null;q('windowchoose').innerHTML='';
  if(!selectedStage){q('detail').innerHTML='';q('points').innerHTML='';q('cross').innerHTML='';return;}
  if(selectedStage.windows.length){q('windowchoose').innerHTML='<label>Independent window '+sel('window',selectedStage.windows.map((w,i)=>[i,period(w)+' · '+fmt(w.start,r)+' → '+fmt(w.end,r)]))+'</label>';q('window').value='0';q('window').addEventListener('change',inspectWindow);}
  inspectWindow();
 }
 function renderPath(){const p=paths[Number(q('pathsel')?.value)]?.path??[];q('path').innerHTML=pathway(r,result,p);}
 function update(){
  q('custom').hidden=q('flow').value!=='custom';result=null;paths=[];selectedStage=null;win=null;
  for(const k of ['choose','path','stagechoose','windowchoose','detail','points','cross','allresults'])q(k).innerHTML='';
  const f=workflow();if(!f){q('summary').innerHTML='<p>Choose at least two custom stages.</p>';return;}
  const raw=q('gap').value,gap=raw===''?NaN:Number(raw);
  result=scan(r,f,parse(q('from').value,r),parse(q('to').value,r)+DAY,{mode:q('mode').value,maxGapDays:gap,projection:q('projection').checked});
  if(result.error){q('summary').innerHTML='<p>'+E(result.error)+'</p>';return;}
  const x=result;paths=choices(x);
  q('summary').innerHTML='<p>'+status(x)+' · '+x.ads+' AD periods examined · '+x.links.terminals.length+' reachable terminal windows · longest reachable prefix '+x.links.prefix+'/'+x.used.length+' · '+E(fmt(x.start,r)+' → '+fmt(x.end,r))+' (end exclusive)</p>'+stageTable(x)+adjacentTable(x);
  if(paths.length){q('choose').innerHTML='<label>Select '+(x.links.terminals.length?'reachable terminal':'prefix')+' window '+sel('pathsel',paths.map((p,i)=>[i,period(p.last)+' · '+fmt(p.last.start,r)+' → '+fmt(p.last.end,r)]))+'</label>';q('pathsel').value='0';q('pathsel').addEventListener('change',renderPath);}
  renderPath();
  q('stagechoose').innerHTML='<label>Stage '+sel('stage',x.stages.map((s,i)=>[i,(i+1)+'. '+s.label]))+'</label>';q('stage').value='0';q('stage').addEventListener('change',inspectStage);inspectStage();
 }
 q('flow').addEventListener('change',update);q('scan').onclick=update;
 for(const k of ['mode','projection',...Array.from({length:MAX_STAGES},(_,i)=>'f'+i)])q(k).addEventListener('change',update);
 q('all').onclick=()=>{
  const raw=q('gap').value,gap=raw===''?NaN:Number(raw),cfg={mode:q('mode').value,maxGapDays:gap,projection:q('projection').checked};
  const rows=FLOWS.map(f=>scan(r,f,parse(q('from').value,r),parse(q('to').value,r)+DAY,cfg));
  q('allresults').innerHTML='<h4>All predefined workflows — selected settings</h4>'+tab(['Workflow','Independent stage windows','Reachable prefix','Terminal windows','Result'],rows.map((x,i)=>x.error?[E(FLOWS[i].label),'—','—','—',E(x.error)]:[E(x.flow.label),E(x.stages.map(s=>s.observedOnly?'Observed':s.windows.length).join(' → ')),x.links.prefix+'/'+x.used.length,x.links.terminals.length,status(x)]));
 };
 q('life').onclick=()=>{q('from').value=date(r.a82.min,r);q('to').value=date(r.a82.max-1,r);update();};
 function download(rows,name){const quote=v=>'"'+String(v??'').replace(/"/g,'""')+'"',url=URL.createObjectURL(new Blob([rows.map(a=>a.map(quote).join(',')).join('\r\n')],{type:'text/csv'})),el=document.createElement('a');el.href=url;el.download=name;el.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 q('exportpath').onclick=()=>{if(!result||result.error)return;const chosen=paths[Number(q('pathsel')?.value)];if(chosen)download(pathRows(r,result,chosen.path,Number(q('pathsel').value)+1),'KP_ordered_selected_path.csv');};
 q('export').onclick=()=>{if(!result||result.error)return;download(csvRows(r,result),'KP_ordered_stage_windows.csv');};
 update();return {print:()=>printReport(r)};
}
function csvRows(r,x,header=true){
 const rows=header?[['Profile','Workflow','Resolution','Max gap days','Projection','Stage','Formula','Natal status','Stage state','Cumulative AD count','Raw coverage AD count','AD contact count','Window start UTC','Window end UTC exclusive','MD','AD','PD','SD','Reachable from first stage','Reachable terminal','Sequence result']]:[];
 const reachable=new Map(x.used.map((s,i)=>[s.id,new Set(x.links.nodes[i]?.map(n=>n.w)??[])]));
 for(const s of x.stages){
  const base=[r.name,x.flow.label,x.mode,x.maxGapDays,x.projection,s.label,s.formula??'',s.n?.status??'observed-only',s.state,s.adPassed,s.rawAD,s.contactAD],last=x.used.at(-1)?.id===s.id;
  if(!s.windows.length){rows.push([...base,'','','','','','','false','false',x.state]);continue;}
  for(const w of s.windows){const reach=reachable.get(s.id)?.has(w)??false;rows.push([...base,new Date(w.start).toISOString(),new Date(w.end).toISOString(),w.md,w.ad,w.pd??'',w.sd??'',String(reach),String(last&&reach),x.state]);}
 }
 return rows;
}
function pathRows(r,x,arr,index=1,header=true){
 const rows=header?[['Profile','Workflow','Resolution','Maximum gap days','Sequence result','Representative path','Stage position','Stage','Formula','Start UTC','End UTC exclusive','MD','AD','PD','SD','Gap days','Unresolved observed-only stages']]:[];
 arr.forEach((w,i)=>rows.push([r.name,x.flow.label,x.mode,x.maxGapDays,x.state,index,x.used[i].index+1,x.used[i].label,x.used[i].formula,new Date(w.start).toISOString(),new Date(w.end).toISOString(),w.md,w.ad,w.pd??'',w.sd??'',i?((w.start-arr[i-1].end)/DAY).toFixed(6):'',x.unknown.map(s=>s.label).join(' | ')]));return rows;
}
root.AGENT91_ORDERED=Object.freeze({FLOWS,MODES,POL,DEFAULT_GAP,catalog,resolve,custom,stageScan,linkLayers,overlapCount,path,scan,choices,exactContext,csvRows,pathRows,printReport,frame,bind});
})(typeof window!=='undefined'?window:globalThis);
