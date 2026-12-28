/* Agent90 — simultaneous KP formula screening. Preserves Agent89 natal and period gates.
   Combinations are explicitly authored hypotheses, not learned probabilities or actual outcomes. */
(function(root){'use strict';
const A=()=>root.AGENT89_SIGNIFICATORS,C=()=>root.AGENT82_EVENT_CASCADE,S=()=>root.AGENT83_SYNCED_EVIDENCE;
const DAY=86400000,uniq=a=>[...new Set(a)].sort((a,b)=>a-b),inter=(a,b)=>a.filter(x=>b.includes(x)),valid=a=>Array.isArray(a)&&a.length>0&&a.every(x=>Number.isInteger(x)&&x>=1&&x<=12);
const E=x=>String(x??'Unavailable').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),H=a=>Array.isArray(a)?a.length?a.map(h=>'H'+h).join(', '):'None':'Unavailable';
const POL='Each component retains its own Agent89 cusp, source qualifiers, MD and AD conditions. Full combined screen requires EVERY component to pass its own natal→MD→AD gate in the same exact AD. Shared MD+AD is distinguished from complete AD. Partial and raw house contacts are not confirmed events. Common houses, lords and context are not independent corroboration. PD/SD require exact common intersections, not merely separate matches somewhere in the same AD. Point evidence and competing indicators never override an earlier gate.';
const R=(id,label,items,rivals,reading)=>({id,label,items,rivals,reading});
const RECIPES=[
 R('career_transition','Career opportunity + change',['source:job_good','source:job_change'],['source:job_break','source:job_problems'],'Employment opportunity and change-of-work themes overlap; this does not distinguish an offer, transfer or actual resignation.'),
 R('business_premises','Business development + residential/property planning',['route:business_expansion','custom:purchase'],['source:biz_interrupt','source:biz_turbulence'],'Enterprise development and residential/property planning share the period; not proof of a purchase or business deal.'),
 R('marriage_home','Marriage / relationship + home planning',['route:marriage','custom:purchase'],['source:conflict','source:marriage_delay'],'Relationship commitment and residential planning themes coincide; no guarantee of marriage or a bought home.'),
 R('service_business','Service transition + business development',['source:job_break','route:business_expansion'],['source:job_good','source:job_switch'],'Work-transition and enterprise themes coexist. A service interruption or business outcome is not established.'),
 R('office_business','Business foundation + office planning',['route:business_launch','route:office_acquisition'],['source:biz_interrupt','source:biz_no_improve'],'Enterprise initiation and premises arrangements share the period.'),
 R('projects_office','Project assignment + office planning',['route:project_commission','route:office_acquisition'],['source:biz_interrupt'],'Client/project responsibility and premises arrangements overlap.'),
 R('jobs_promotion','Employment + career responsibility',['route:employment','route:promotion'],['source:job_break','source:job_problems'],'Employment and advancement-related activities share the period; no actual promotion is predicted.'),
 R('project_recruitment','Project development + staff activity',['route:project_award','route:staff_recruitment'],['source:biz_sluggish','source:biz_interrupt'],'Project and team-management themes coincide; not an award or hiring guarantee.'),
 R('property_relocation','Property planning + relocation',['route:property_purchase','route:relocation'],[],'Home planning and relocation context overlap; an actual transaction or move is not assured.'),
 R('property_construction','Property planning + construction',['route:property_purchase','route:construction'],[],'Property and construction activity themes coincide.'),
 R('marriage_property_office','Relationship + property + office planning',['route:marriage','route:property_purchase','route:office_acquisition'],['source:conflict'],'Relationship, property and office themes coincide as a three-component screen, not three events.'),
 R('education_travel','Education + longer journey planning',['route:college_admission','route:long_travel'],[],'Educational and longer journey arrangements share the period.'),
 R('education_assessment','Education + examination activity',['route:higher_education','route:examination'],[],'Learning and assessment themes coincide; no admission or examination result predicted.'),
 R('travel_spiritual','Long journey + pilgrimage planning',['route:long_travel','route:pilgrimage'],[],'Long travel and pilgrimage context overlap.'),
 R('family_education','Family activity + education milestone',['route:family_ceremony','route:child_education_milestone'],[],'Family and education-related activities coincide, not a childbirth or medical prediction.'),
 R('recognition_work','Career responsibility + recognition theme',['route:appointment','route:public_honor'],['source:job_problems'],'Career responsibility and public-recognition themes overlap, not a specific award result.')
];
const SIGNATURE=f=>uniq(f.required).join('/')+'@'+uniq(f.cusps).join('/');
const catalog=r=>A().catalog(r).filter(f=>f.kind==='timed'&&valid(f.required)&&valid(f.cusps));
function resolve(r,ids){
 if(!Array.isArray(ids)||ids.length<2||ids.length>3||new Set(ids).size!==ids.length)return {error:'Select two or three distinct timing formulas.'};
 const map=new Map(catalog(r).map(f=>[f.id,f])),forms=ids.map(id=>map.get(id));
 if(forms.some(f=>!f))return {error:'A component is unavailable, reference-only or not eligible for timing.'};
 if(new Set(forms.map(SIGNATURE)).size!==forms.length)return {error:'These formulas repeat the same required houses and cusp anchor. Choose distinct formula signatures.'};
 return {forms};
}
function structure(forms){
 const union=uniq(forms.flatMap(f=>f.required)),common=union.filter(h=>forms.filter(f=>f.required.includes(h)).length>1);
 return {union,common,per:forms.map(f=>({id:f.id,unique:f.required.filter(h=>forms.filter(q=>q.required.includes(h)).length===1),shared:inter(f.required,common)})),sameHouseSets:new Set(forms.map(f=>uniq(f.required).join('/'))).size<forms.length,sameCusps:new Set(forms.flatMap(f=>f.cusps)).size<forms.flatMap(f=>f.cusps).length};
}
const passes=z=>!!(z?.strict||z?.distributed);
function component(r,f,w,n=A().natal(r.a89,f)){
 const z=A().evaluateAD(r.a89,f,n,w);
 return {f,n,z,missing:n.cis?.map(c=>({cusp:c.house,csl:c.csl,missing:c.missing,combined:c.combined}))??[]};
}
function prepare(r,recipe){
 const q=resolve(r,recipe.items);if(q.error)return q;
 const map=new Map(catalog(r).map(f=>[f.id,f]));
 return {forms:q.forms.map(f=>({f,n:A().natal(r.a89,f)})),shape:structure(q.forms),rivals:[...new Set(recipe.rivals??[])].filter(id=>!recipe.items.includes(id)&&map.has(id)).map(id=>{const f=map.get(id);return {f,n:A().natal(r.a89,f)};})};
}
function evaluate(r,recipe,w,plan=prepare(r,recipe)){
 if(plan.error)return plan;
 const parts=plan.forms.map(p=>component(r,p.f,w,p.n)),shape=plan.shape;
 const passed=parts.filter(p=>passes(p.z)).length,strict=parts.filter(p=>p.z.strict).length,raw=parts.filter(p=>p.z.shared?.full&&p.z.md?.hits.length&&p.z.ad?.hits.length).length,contacts=parts.filter(p=>p.z.ad?.hits.length).length,natal=parts.filter(p=>p.n.full).length;
 const state=strict===parts.length?'all-full':passed===parts.length?'all-shared':passed?'mixed-gates':raw===parts.length?'raw-only':contacts?'contact-only':'no-contact';
 const rivals=plan.rivals.map(p=>component(r,p.f,w,p.n));
 return {recipe,w,parts,shape,passed,strict,raw,contacts,natal,state,cumulative:passed===parts.length,rivals,activeRivals:rivals.filter(p=>passes(p.z)).length,rawRivals:rivals.filter(p=>!passes(p.z)&&p.z.shared?.full&&p.z.md?.hits.length&&p.z.ad?.hits.length).length};
}
function coincident(r,w){
 const groups=new Map();
 for(const f of catalog(r)){
  const p=component(r,f,w),sig=SIGNATURE(f);if(!groups.has(sig))groups.set(sig,{signature:sig,required:f.required,cusps:f.cusps,parts:[]});groups.get(sig).parts.push(p);
 }
 return [...groups.values()].map(g=>({...g,pass:g.parts.some(p=>passes(p.z)),raw:g.parts.some(p=>p.z.shared?.full&&p.z.md?.hits.length&&p.z.ad?.hits.length),contact:g.parts.some(p=>p.z.ad?.hits.length)})).sort((a,b)=>Number(b.pass)-Number(a.pass)||Number(b.raw)-Number(a.raw)||Number(b.contact)-Number(a.contact)||a.signature.localeCompare(b.signature));
}
function scan(r,recipe,start,end){
 if(r?.a89?.status!=='calculated'||r?.a82?.status!=='calculated')return {error:'KP or period tree unavailable.'};
 const plan=prepare(r,recipe);if(plan.error)return plan;
 const lo=Math.max(start,r.a82.min),hi=Math.min(end,r.a82.max);if(!Number.isFinite(lo)||!Number.isFinite(hi)||hi<=lo)return {error:'Select a valid range within the calculated life.'};
 const rows=A().ads(r.a82.tree,lo,hi).map(w=>evaluate(r,recipe,w,plan));
 return {rows,start:lo,end:hi,shape:plan.shape,matches:rows.filter(x=>x.cumulative),contacts:rows.filter(x=>x.contacts).length};
}
// Input rows are the same clipped AD, exact mathematical subdivisions. Use real intersections,
// retaining lord identity and component gates; never stitch disjoint periods into a conjunction.
function overlap(lists,lord){
 if(!lists.length||lists.some(x=>!x.length))return [];
 let out=lists[0].map(x=>({start:x.start,end:x.end,[lord]:x[lord]}));
 for(const list of lists.slice(1)){const next=[];for(const a of out)for(const b of list){const start=Math.max(a.start,b.start),end=Math.min(a.end,b.end);if(a[lord]===b[lord]&&end>start)next.push({start,end,[lord]:a[lord]});}out=next;}
 return out.sort((a,b)=>a.start-b.start);
}
function refine(r,x){
 if(!x?.cumulative)return {pd:[],sd:[],reason:'At least one natal/MD/AD gate did not pass.'};
 const individual=x.parts.map(p=>A().refine(r.a89,p.f,p.n,x.w));
 const pd=overlap(individual.map(a=>a.filter(p=>p.pass)),'pd');
 const sd=overlap(individual.map(a=>a.filter(p=>p.pass).flatMap(p=>p.sd.filter(s=>s.pass).map(s=>({...s,pd:p.pd,chain:p.pd+'/'+s.sd})))),'chain').map(s=>({...s,pd:s.chain.split('/')[0],sd:s.chain.split('/')[1]}));
 return {pd,sd,individual,reason:pd.length?sd.length?'Shared PD and SD intervals exist.':'Shared PD exists, but no simultaneous SD passes.':'No shared PD passes every component.'};
}
const vargas={1:[1,9],2:[1,2,9],3:[1,3,9],4:[1,4,16,9],5:[1,5,24,9],6:[1,9,10],7:[1,9,10],8:[1,30,9],9:[1,9,20,24],10:[1,10,9,3],11:[1,10,2,5],12:[1,9,20]};
function routeFor(r,f){
 const c=r.a82.compiled.find(c=>!c.recordOnly&&'route:'+c.route.id===f.id);
 if(c)return [{compiled:c,anchor:c.route.cusp,mapped:false}];
 // Explicit per-cusp symbolic mapping, not a previously validated A82 route.
 return f.cusps.map(h=>({anchor:h,mapped:true,compiled:{route:{id:f.id,core:f.required,cusp:h,vargas:vargas[h],label:f.label}}}));
}
function contextAt(r,x,t,live=false){
 if(!x||t<x.w.start||t>=x.w.end||!Number.isFinite(t))return {error:'Choose an instant within the selected AD.'};
 const w=C()?.active(r.a82.tree,t);if(!w||w.md!==x.w.md||w.ad!==x.w.ad)return {error:'Period at this instant does not match the selected AD.'};
 const d=r.a82.evidence,s=S();if(!d?.profile||!s)return {at:t,error:'Synchronized evidence unavailable.'};
 const pt=s.get(d,t,live);
 const parts=x.parts.map(p=>({id:p.f.id,label:p.f.label,kp:passes(p.z),rows:routeFor(r,p.f).map(m=>({anchor:m.anchor,mapped:m.mapped,vargas:m.compiled.route.vargas,required:m.compiled.route.core,natalContext:m.compiled.route.context??null,evidence:s.evidence(d,pt,m.compiled,w,t)}))}));
 return {at:t,point:!!pt,period:w,parts};
}
const fmt=(t,r)=>Number.isFinite(t)?new Date(t+Number(r.offset)*3600000).toISOString().slice(0,19).replace('T',' '):'Unavailable',date=(t,r)=>fmt(t,r).slice(0,10),parse=(s,r)=>/^\d{4}-\d{2}-\d{2}$/.test(s)?Date.parse(s+'T00:00:00Z')-Number(r.offset)*3600000:NaN;
const label={ 'all-full':'All components: full AD', 'all-shared':'All components: cumulative MD/AD', 'mixed-gates':'Some components pass', 'raw-only':'Raw coverage only — gates blocked', 'contact-only':'Partial AD contact only', 'no-contact':'No AD contact'};
const colors={'all-full':'green','all-shared':'green','mixed-gates':'amber','raw-only':'amber','contact-only':'amber','no-contact':'grey'};
const badge=(tone,t)=>'<span class="a90badge a90-'+tone+'">'+E(t)+'</span>',status=s=>badge(colors[s]??'grey',label[s]??s),count=x=>x.passed+'/'+x.parts.length,tab=(heads,rows)=>'<div class="a90scroll"><table><thead><tr>'+heads.map(h=>'<th>'+E(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>',select=(key,opts)=>'<select data-a90="'+key+'">'+opts.map(([v,l])=>'<option value="'+E(v)+'">'+E(l)+'</option>').join('')+'</select>';
const gate=p=>passes(p.z)?badge('green',p.z.strict?'Full AD':'Shared MD+AD'):badge(p.z.ad?.hits.length?'amber':'grey',p.n.full?'Period gate blocked':'Natal gate blocked');
const list=a=>Array.isArray(a)?a.length?a.join(', '):'None':'Unavailable';
function coincidentHTML(r,w){
 const groups=coincident(r,w),active=groups.filter(g=>g.pass),raw=groups.filter(g=>!g.pass&&g.raw),contacts=groups.filter(g=>!g.pass&&!g.raw&&g.contact);
 const rows=a=>tab(['Formula group','Required / CSL','Source-specific results'],a.map(g=>[E(g.parts.map(p=>p.f.label).join(' / ')),H(g.required)+' / '+H(g.cusps),g.parts.map(p=>'<div>'+E(p.f.id)+' '+gate(p)+'</div>').join('')]));
 return '<h4>All other registered activities during this AD</h4><p>'+active.length+' distinct cumulative formula groups · '+raw.length+' raw-complete groups · '+contacts.length+' partial-contact groups. '+groups.length+' unique house-and-cusp signatures from '+catalog(r).length+' timed formulas. Equal signatures are grouped, not counted as independent events.</p>'+(active.length?rows(active):'<p>No group passes its cumulative gate.</p>')+'<details><summary>Raw complete house combinations ('+raw.length+')</summary>'+rows(raw)+'</details><details><summary>Partial AD contacts ('+contacts.length+')</summary>'+rows(contacts)+'</details>';
}
function details(x,r){
 return '<div class="a90card"><h3>'+E(x.recipe.label)+' '+status(x.state)+'</h3><p>'+E(x.recipe.reading??'Custom combination. No specific combined life event is inferred.')+'</p><p><strong>'+E(x.w.md+' / '+x.w.ad)+'</strong> · '+E(fmt(x.w.start,r)+' → '+fmt(x.w.end,r))+' (end exclusive). Natal '+x.natal+'/'+x.parts.length+' · cumulative AD '+count(x)+' · raw complete MD+AD '+x.raw+'/'+x.parts.length+'</p><p>Shared houses: <strong>'+H(x.shape.common)+'</strong> · union: '+H(x.shape.union)+(x.shape.sameHouseSets?' · identical required house sets':'')+(x.shape.sameCusps?' · reused cusp anchor':'')+'. These overlaps are not independent evidence.</p>'+tab(['Component / source','Required / unique','Natal CSL & missing','MD / AD hits & missing','AD NL / SL / SSL hits','Gate'],x.parts.map(p=>{const u=x.shape.per.find(v=>v.id===p.f.id);return [E(p.f.label)+'<small>'+E(p.f.source)+'</small>',H(p.f.required)+'<small>Unique: '+H(u.unique)+'</small>',E(p.missing.map(c=>'H'+c.cusp+' '+c.csl+' → '+H(c.combined)+'; missing '+H(c.missing)).join(' | '))+'<small>'+E(p.n.status)+'</small>'+p.n.checks.map(c=>'<small>'+E(c.label)+': '+E(c.pass===true?'Met':c.pass===false?'Not met':'Unknown')+'</small>').join(''),H(p.z.md?.hits)+' / '+H(p.z.ad?.hits)+'<small>AD missing: '+H(p.z.ad?.missing)+'; MD+AD missing: '+H(p.z.shared?.missing)+'</small>',H(p.z.nl?.hits)+' / '+H(p.z.sl?.hits)+' / '+H(p.z.ssl?.hits),gate(p)];}))+ '<h4>Competing or alternate indications</h4>'+ (x.rivals.length?tab(['Competing formula','Houses','Natal','AD / shared contact','Gate'],x.rivals.map(p=>[E(p.f.label),H(p.f.required),E(p.n.status),H(p.z.ad?.hits)+' / '+H(p.z.shared?.hits),gate(p)])):'<p>No explicit competing formula registered for this combination. This is not evidence that none exists.</p>')+'<p class="a90note">Competing formulas are separate screens; '+x.activeRivals+' cumulative, '+x.rawRivals+' raw complete. Their presence does not cancel or guarantee an event.</p></div>';
}
function crossHTML(c,r){
 if(c.error)return '<p>'+E(c.error)+'</p>';
 return '<p><strong>Same instant: '+E(fmt(c.at,r))+'</strong> · '+E([c.period.md,c.period.ad,c.period.pd,c.period.sd].join(' / '))+' · '+(c.point?'Exact ephemeris sample available':'No exact sample — static references only')+'. No nearest-date substitution.</p>'+c.parts.map(p=>'<details open><summary>'+E(p.label)+'</summary>'+p.rows.map(q=>{const v=q.evidence;if(!v)return '<p>Evidence unavailable.</p>';return '<p>H'+q.anchor+' · '+(q.mapped?'exploratory mapping for source formula':'existing route')+' · divisions '+E(list(q.vargas?.map(d=>'D'+d)))+'</p>'+tab(['Method','Same-formula contacts / context'],[
 ['Jupiter, Saturn, Rahu, Ketu (D1)',E(v.d1?list(v.d1.map(g=>g.g+': Lagna '+H(g.lagna)+'; Moon '+H(g.moon))):'Unavailable')],
 ['Divisional transit',E(v.divs?list(v.divs.map(d=>'D'+d.d+': '+list(d.rows.filter(g=>g.supported).map(g=>g.g+' H'+g.h)))):'Unavailable')],
 ['BNN chain',E(v.bnn?list(v.bnn.lords.filter(l=>l.hit).map(l=>l.level+' '+l.lord))+'; main Jupiter/Saturn contacts '+(v.bnn.contacts==null?'Unavailable':v.bnn.contacts.filter(x=>['Jupiter','Saturn'].includes(x.g)&&x.relation==='Same sign').length):'Unavailable')],
 ['Jaimini / Karakamsha',E(v.jaimini?.chara?'Chara '+H(v.jaimini.chara.contact):'Chara unavailable')+'; AD D9 '+E(v.jaimini?.kar?.d9??'Unavailable')+'; D1 projection '+E(v.jaimini?.kar?.projected??'Unavailable')],
 ['Varshaphala / Mudda',E(v.annual?list(v.annual.rows.map(a=>a.role+' '+a.lord+' H'+a.house+' '+(a.hit?'contact':'no contact'))):'Unavailable')],
 ['Ashtakavarga',E(v.av?list(v.av.core.map(h=>'H'+h.h+': '+h.sav)):'Unavailable')],
 ['Natal chart context',q.natalContext?E('Support: '+list(q.natalContext.support)+'; competing: '+list(q.natalContext.caution)+'; divisions: '+list(q.natalContext.vargas?.map(y=>'D'+y.d+' H'+y.lordHouse+' '+y.lord))):'No exact pre-existing route-specific natal context; mapped cusp evidence only'],
 ['KP + SBC joint result',root.AGENT92_KP_SBC?.jointHTML(p.kp,v.sbc,q.required)??'Unavailable'],
 ['SBC Vedha',v.sbc?badge(v.sbc.negative?'amber':'grey',v.sbc.positive+' supportive / '+v.sbc.negative+' challenging')+' '+E(v.sbc.status)+'<small>'+E(list(v.sbc.rows.filter(y=>y.dasha==='active'&&['supportive','challenging'].includes(y.nature)).map(y=>y.planet+' '+y.nature+' '+H(inter(y.houses??[],q.required??[])))))+'</small>':'Unavailable'],
 ['Missing or partial',E(list(v.missing))]
 ])}).join('')+'</details>').join('')+'<p class="a90note">Transit and natal cross-checks can reuse the same planets/houses; they are not separate statistical votes.</p>';
}
function currentRows(r){
 if(r?.a89?.status!=='calculated'||r?.a82?.status!=='calculated')return [];
 const w=A().ads(r.a82.tree,r.a82.min,r.a82.max).find(w=>w.start<=r.reference&&w.end>r.reference);if(!w)return [];
 return RECIPES.map(recipe=>evaluate(r,recipe,w)).filter(x=>!x.error);
}
function summaryTable(rows,buttons=false){return tab(['Combined theme','Natal','Cumulative AD','Shared houses','Competing cumulative','Result'],rows.map(x=>[buttons?'<button type="button" data-a90-preset="'+E(x.recipe.id)+'">'+E(x.recipe.label)+'</button>':E(x.recipe.label),x.natal+'/'+x.parts.length,count(x),H(x.shape.common),x.activeRivals,status(x.state)]));}
function printReport(r){const rows=currentRows(r);return '<p>'+E(POL)+'</p>'+(rows.length?'<p>'+E(r.name+' · '+rows[0].w.md+' / '+rows[0].w.ad+' at '+fmt(r.reference,r))+'</p>'+summaryTable(rows):'<p>Complete KP and period data required.</p>');}
function frame(r){
 if(r?.a89?.status!=='calculated'||r?.a82?.status!=='calculated')return '<p>Complete KP and period data required.</p>';
 const forms=catalog(r),opts=[['','Select activity'],...forms.map(f=>[f.id,f.label+' · '+H(f.required)+' / CSL '+H(f.cusps)])],rows=currentRows(r);
 return '<div data-a90-root><style>.a90scroll{overflow:auto;max-width:100%;margin:9px 0}.a90scroll table{width:100%;border-collapse:collapse;font-size:13px}.a90scroll td,.a90scroll th{padding:8px;text-align:left;vertical-align:top;border-bottom:1px solid #cbd5e1}.a90scroll th{background:#e8eef7;color:#152c4a;white-space:nowrap}.a90scroll small{display:block;opacity:.9;margin-top:3px}.a90badge{padding:4px 7px;border-radius:6px;display:inline-block;font-size:12px;font-weight:650}.a90-green{background:#d1fae5;color:#065f46}.a90-amber{background:#fef3c7;color:#92400e}.a90-grey{background:#e2e8f0;color:#334155}.a90-red{background:#fee2e2;color:#991b1b}.a90card{border:1px solid #94a3b8;border-radius:8px;padding:12px;margin:12px 0}.a90controls{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin:10px 0}.a90controls label{min-width:155px;flex:1;display:grid;gap:4px}.a90controls select,.a90controls input{width:100%;box-sizing:border-box;padding:8px;color:#172554;background:#fff;border:1px solid #94a3b8;border-radius:6px;font:inherit}.a90note{font-size:13px}.a90scroll button{cursor:pointer;text-align:left}</style><p class="a90note">Compare simultaneous formula screens for '+E(r.name)+'. Green = every cumulative gate met, amber = partial/raw contact, grey = no contact. These are astrological rule matches, not predictions of actual events.</p><h3>1. Combined themes in the reference AD</h3>'+(rows.length?'<p>'+E(rows[0].w.md+' / '+rows[0].w.ad+' · '+fmt(r.reference,r))+' — '+rows.filter(x=>x.cumulative).length+' of '+rows.length+' cumulative matches.</p>'+summaryTable(rows,true):'<p>No reference AD.</p>')+'<h3>2. Find combined timing windows</h3><div class="a90controls"><label>Combination'+select('recipe',[...RECIPES.map(x=>[x.id,x.label]),['custom','Custom 2 or 3 activities']])+'</label><label>From date<input type="date" data-a90="from" value="'+date(r.reference,r)+'"></label><label>Through date (inclusive)<input type="date" data-a90="to" value="'+date(r.end-1,r)+'"></label><label>Show'+select('view',[['all','All AD rows'],['cumulative','All components pass'],['raw','Raw complete or cumulative'],['contact','Any contact']])+'</label></div><div data-a90="custom" hidden><div class="a90controls"><label>Activity 1'+select('f1',opts)+'</label><label>Activity 2'+select('f2',opts)+'</label><label>Activity 3 (optional)'+select('f3',opts)+'</label></div></div><button type="button" data-a90="life">Full calculated life</button> <button type="button" data-a90="export">Export visible AD rows</button><div data-a90="list"></div><h3>3. Inspect one exact AD</h3><div data-a90="detail"></div><div data-a90="refine"></div><h3>4. Synchronized evidence</h3><div data-a90="points"></div><div data-a90="cross"></div><details><summary>Rule and evidence limits</summary><p>'+E(POL)+'</p><p>Recipes are newly authored combinations of existing formulas; they are not sourced as classical combined rules or calibrated on historical outcomes. Custom combinations do not invent a combined resultant. Legal, health, fertility and other non-timed reference items are excluded. Full chart calculations can request a point on demand; standalone stores only prepared reference-period samples. Time display uses profile UTC offset. Source-formula divisional mappings are explicit contextual assumptions.</p></details></div>';
}
function bind(host,r){
 const box=host.querySelector('[data-a90-root]');if(!box)return null;
 const q=k=>box.querySelector('[data-a90="'+k+'"]');let selected=null,shown=[],result=null,points=[];
 function recipe(){if(q('recipe').value==='custom')return {id:'custom',label:'Custom formula combination',items:[q('f1').value,q('f2').value,q('f3').value].filter(Boolean),rivals:[]};return RECIPES.find(x=>x.id===q('recipe').value);}
 function cross(){if(!selected)return;const t=points[Number(q('point').value)];if(!Number.isFinite(t))return;q('cross').innerHTML=crossHTML(contextAt(r,selected,t,true),r);}
 function inspect(x){
  selected=x;q('detail').innerHTML=details(x,r)+coincidentHTML(r,x.w);const y=refine(r,x);
  q('refine').innerHTML='<h4>Shared PD / SD refinement</h4><p>'+E(y.reason)+' · '+y.pd.length+' shared PD · '+y.sd.length+' shared SD</p>'+ (y.pd.length?tab(['PD','Start → End exclusive'],y.pd.map(p=>[E(p.pd),E(fmt(p.start,r)+' → '+fmt(p.end,r))])):'')+(y.sd.length?'<details><summary>Exact common SD windows ('+y.sd.length+')</summary>'+tab(['PD / SD','Start → End exclusive'],y.sd.map(p=>[E(p.pd+' / '+p.sd),E(fmt(p.start,r)+' → '+fmt(p.end,r))]))+'</details>':'');
  const prepared=Object.values(r.a82.evidence?.prepared??{}).map(p=>p.at).filter(t=>t>=x.w.start&&t<x.w.end);
  points=[...new Set([...(r.reference>=x.w.start&&r.reference<x.w.end?[r.reference]:[]),...prepared,...y.sd.map(s=>(s.start+s.end)/2),(x.w.start+x.w.end)/2])].sort((a,b)=>a-b);
  const opts=points.map((t,i)=>[i,fmt(t,r)+(prepared.some(p=>Math.abs(p-t)<=1)?' · prepared':y.sd.some(s=>t>=s.start&&t<s.end)?' · common SD':' · selected AD')]);
  q('points').innerHTML='<div class="a90controls"><label>Evidence instant'+select('point',opts)+'</label><button type="button" data-a90="check">Inspect point</button></div>';
  const best=points.findIndex(t=>t===r.reference),cached=points.findIndex(t=>prepared.some(p=>Math.abs(p-t)<=1));q('point').value=String(best>=0?best:cached>=0?cached:0);q('check').onclick=cross;q('cross').innerHTML='<p>Choose an exact instant and inspect. Full application calculates missing samples on demand.</p>';
 }
 function update(){
  q('custom').hidden=q('recipe').value!=='custom';selected=null;shown=[];q('detail').innerHTML='';q('refine').innerHTML='';q('cross').innerHTML='';q('points').innerHTML='';
  const rec=recipe();result=rec?scan(r,rec,parse(q('from').value,r),parse(q('to').value,r)+DAY):{error:'Choose combination.'};if(result.error){q('list').innerHTML='<p>'+E(result.error)+'</p>';return;}
  shown=result.rows.filter(x=>q('view').value==='all'||q('view').value==='cumulative'&&x.cumulative||q('view').value==='raw'&&(x.cumulative||x.raw===x.parts.length)||q('view').value==='contact'&&x.contacts>0);
  q('list').innerHTML='<p>'+result.matches.length+' / '+result.rows.length+' ADs meet every component · '+shown.length+' shown · '+E(fmt(result.start,r)+' → '+fmt(result.end,r))+' (end exclusive)</p>'+tab(['MD / AD','Date interval (end exclusive)','Natal / cumulative','Raw complete','Competing','Result'],shown.map((x,i)=>['<button type="button" data-a90-row="'+i+'">'+E(x.w.md+' / '+x.w.ad)+'</button>',E(fmt(x.w.start,r)+' → '+fmt(x.w.end,r)),x.natal+'/'+x.parts.length+' · '+count(x),x.raw+'/'+x.parts.length,x.activeRivals+' cumulative / '+x.rawRivals+' raw',status(x.state)]));
  const x=shown.find(x=>x.w.start<=r.reference&&r.reference<x.w.end)??shown.find(x=>x.cumulative)??shown[0];if(x)inspect(x);
 }
 for(const k of ['recipe','from','to','view','f1','f2','f3'])q(k).addEventListener('change',update);
 q('life').onclick=()=>{q('from').value=date(r.a82.min,r);q('to').value=date(r.a82.max-1,r);update();};
 q('export').onclick=()=>{if(!shown.length)return;const quote=v=>'"'+String(v??'').replace(/"/g,'""')+'"',rows=[['Combination','MD','AD','Start UTC','End UTC exclusive','State','Natal count','Cumulative count','Raw count','Components','Shared houses','Competing cumulative','Competing raw'],...shown.map(x=>[x.recipe.label,x.w.md,x.w.ad,new Date(x.w.start).toISOString(),new Date(x.w.end).toISOString(),x.state,x.natal,x.passed,x.raw,x.parts.map(p=>p.f.id+':'+p.z.state).join(' | '),x.shape.common.join(' '),x.activeRivals,x.rawRivals])],url=URL.createObjectURL(new Blob([rows.map(r=>r.map(quote).join(',')).join('\r\n')],{type:'text/csv'})),el=document.createElement('a');el.href=url;el.download='KP_combined_AD_windows.csv';el.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 box.addEventListener('click',e=>{const p=e.target.closest('[data-a90-preset]'),w=e.target.closest('[data-a90-row]');if(p){q('recipe').value=p.dataset.a90Preset;update();q('recipe').scrollIntoView?.({block:'center'});}if(w&&shown[+w.dataset.a90Row]){inspect(shown[+w.dataset.a90Row]);q('detail').scrollIntoView?.({block:'start'});}});
 update();return {print:()=>printReport(r)};
}
root.AGENT90_RESULTANT=Object.freeze({RECIPES,POL,catalog,resolve,structure,evaluate,coincident,scan,refine,overlap,contextAt,currentRows,printReport,frame,bind});
})(typeof window!=='undefined'?window:globalThis);
