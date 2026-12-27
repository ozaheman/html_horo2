/* Agent84 — read-only consolidation of the existing Agent82 cascade and Agent83 point evidence.
 * Rank means inspection order, not estimated likelihood. No new astrological rule or threshold. */
(function(root){'use strict';
const A=()=>root.AGENT82_EVENT_CASCADE,X=()=>root.AGENT83_SYNCED_EVIDENCE,F=Number.isFinite,DAY=86400000,OFF=14400000,VERSION='84.1',MAX_FREEZE=366*DAY;
const E=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=t=>F(t)?new Date(t+OFF).toISOString().replace('T',' ').slice(0,23):'—',iso=t=>F(t)?new Date(t).toISOString():null,mid=w=>(w.start+w.end)/2;
const H=a=>Array.isArray(a)?a.length?a.map(x=>'H'+x).join(', '):'None':'Unavailable',pill=(tone,s)=>'<span class="a68badge a68-'+tone+'">'+E(s)+'</span>',p=s=>'<p>'+E(s)+'</p>',small=s=>'<small>'+E(s)+'</small>',win=w=>w?fmt(w.start)+' → '+fmt(w.end):'—',lords=w=>w?[w.md,w.ad,w.pd,w.sd].join(' / '):'—';
const compare=(a,b)=>a.tier-b.tier||a.first.start-b.first.start||a.c.route.id.localeCompare(b.c.route.id);
const overlap=(a,b)=>Math.max(a.start,b.start)<Math.min(a.end,b.end);
function overlaps(a,b,make=(x,y,start,end)=>({start,end})){
 let i=0,j=0,out=[];while(i<a.length&&j<b.length){const x=a[i],y=b[j],start=Math.max(x.start,y.start),end=Math.min(x.end,y.end);if(start<end)out.push(make(x,y,start,end));if(x.end<=y.end)i++;if(y.end<=x.end)j++;}return out;
}
function lists(c,ws,mode){const selected=[],strict=[],unknown=[];for(const w of ws){const z=A().evaluate(c,w,mode);if(z.state==='unknown')unknown.push(w);if(z.matched){selected.push(w);if(mode==='full'||A().evaluate(c,w,'full').matched)strict.push(w);}}return {selected,strict,unknown};}
const rivals=(a,b)=>a.id!==b.id&&(a.rivals?.includes(b.id)||b.rivals?.includes(a.id));
function build(d,s,mode='anchor'){
 if(!s?.complete||!s.ws.length)return {status:'unavailable',reason:'Incomplete scan coverage; no ranking or joint windows.'};
 const all=[],no=[],records=[],map=new Map(),start=s.ws[0].start,end=s.ws.at(-1).end;
 for(const r of s.rows){const c=r.c,e=c.route;if(c.recordOnly){records.push(e);continue;}
  if(!r.s||!r.s.matched){no.push({c,unknown:r.s?.unknown??null,now:r.z});continue;}
  const {selected,strict,unknown}=lists(c,s.ws,mode);if(!selected.length){no.push({c,unknown:unknown.length,now:r.z});continue;}
  const first=strict[0]??selected[0],tier=strict.length?0:1,z=A().evaluate(c,first,mode);
  const result={c,first,earliest:selected[0],tier,now:r.z,selected,strict,unknown:unknown.length,z,sourceMixed:(e.related??[]).filter(x=>['mixed','competing'].includes(x.state)),rivals:[],concurrent:[],context:null};map.set(e.id,result);all.push(result);
 }
 for(const r of all){const w=r.first;for(const q of all){if(q===r)continue;
  // Explicit rival definitions only; other coincident themes are not contradictions.
  const selectedOverlap=q.selected.find(x=>overlap(w,x));if(!selectedOverlap)continue;
  (rivals(r.c.route,q.c.route)?r.rivals:r.concurrent).push(q.c.route.label);
 }r.context=X()&&d.evidence?X().brief(d.evidence,r.c,r.first):'Not prepared';}
 all.sort(compare);return {status:'calculated',start,end,mode,rows:all,no,records,map,totals:{timed:all.length+no.length,full:all.filter(x=>x.tier===0).length,anchor:all.filter(x=>x.tier===1).length,now:all.filter(x=>x.now.matched).length,no:no.length,unknown:no.filter(x=>x.unknown==null||x.unknown>0).length,records:records.length}};
}
function joint(a,b){
 if(a?.status!=='calculated'||b?.status!=='calculated'||a.mode!==b.mode)return {status:'unavailable',reason:'Both charts require a complete scan in the same rule mode.'};
 const start=Math.max(a.start,b.start),end=Math.min(a.end,b.end);
 if(end<=start)return {status:'unavailable',reason:'No common calculated time range.'};
 const rows=[];for(const r of a.rows){const q=b.map.get(r.c.route.id);if(!q)continue;
  const shared=overlaps(r.selected,q.selected,(x,y,start,end)=>({start,end,left:x,right:y,full:A().evaluate(r.c,x,'full').matched&&A().evaluate(q.c,y,'full').matched}));
  if(!shared.length)continue;const first=shared.find(w=>w.full)??shared[0];rows.push({c:r.c,other:q.c,first,earliest:shared[0],tier:first.full?0:1,count:shared.length,left:r,right:q});
 }rows.sort(compare);return {status:'calculated',start,end,rows,full:rows.filter(r=>!r.tier).length,anchor:rows.filter(r=>r.tier).length};
}
const POLICY='Inspection order: full cascade before anchor-only, then earliest matching SD slice within that tier, then stable route ID. Both are unvalidated rule screens. No extra votes from correlated methods. Exact SD slices; transit evidence is sampled at a point only.';
const btn=(r,w,text='Inspect')=>'<button type="button" class="a78link" data-a84-route="'+E(r.c.route.id)+'" data-a84-at="'+E(mid(w))+'">'+E(text)+'</button>';
const badge=r=>r.tier?pill('mixed','Exploratory only'):pill('matched','Full cascade');
const table=(head,rows)=>'<div class="a68table a84table" tabindex="0"><table><thead><tr>'+head.map(h=>'<th scope="col">'+E(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const result=r=>A().result(r.c,r.z);
function card(r,interactive=true){
 const n=r.c.natal,w=r.first;
 return '<article class="a84card"><div class="a84cardtop"><div><h4>'+E(r.c.route.label)+'</h4>'+small(r.c.route.group+' · H'+r.c.route.cusp)+'</div>'+badge(r)+'</div><div class="a84window"><strong>'+E(win(w))+'</strong>'+small('Dubai UTC+4 · end exclusive')+(r.earliest.start<w.start?small('Earlier exploratory slice: '+win(r.earliest)):'')+'</div><div class="a84checks"><span><b>CSL</b> '+E(n.csl)+' · '+E(H(n.matched))+' / '+E(H(n.core))+'</span><span><b>MD / AD / PD / SD</b> '+E(lords(w))+'</span></div><p>'+E(result(r))+'</p><p class="a84context"><strong>Midpoint context</strong> · '+E(r.context)+'</p>'+(r.rivals.length?'<p>'+pill('mixed','Overlapping alternative routes')+' '+E(r.rivals.join(', '))+' (alternative stage labels, not proof of contradiction)</p>':'')+(r.sourceMixed.length?'<p>'+pill('mixed','Mixed source formulas')+' '+E(r.sourceMixed.map(x=>x.label).join(', '))+'</p>':'')+(r.concurrent.length?small('Other overlapping themes: '+r.concurrent.length+' (not competing by default)'):'')+'<div class="a84bottom">'+small(r.selected.length+' SD slices · '+r.strict.length+' full')+(interactive?btn(r,w,'Inspect evidence'):'')+'</div></article>';
}
// Visually consolidate identical first slices in the same tier. Independent route IDs and distinct gates are retained.
function clusters(rows){const groups=new Map();for(const r of rows){const k=[r.tier,r.first.start,r.first.end].join(':');if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);}return [...groups.values()];}
function clusterCard(rows,interactive){
 if(rows.length===1)return card(rows[0],interactive);const r=rows[0],w=r.first;
 return '<article class="a84card a84cluster"><div class="a84cardtop"><h4>'+E(rows.length+' themes share this first slice')+'</h4>'+badge(r)+'</div><div class="a84window"><strong>'+E(win(w))+'</strong>'+small('Dubai UTC+4 · end exclusive · MD / AD / PD / SD '+lords(w))+'</div>'+p('These distinct activity screens use the same selected time slice. The chart cannot distinguish an actual event or assume all will happen.')+table(['Activity / focal house','Natal CSL present / required','Result and alternatives','Evidence'],rows.map(q=>[E(q.c.route.label)+small('H'+q.c.route.cusp+' · '+q.c.route.group),E(q.c.natal.csl+' · '+H(q.c.natal.matched)+' / '+H(q.c.natal.core)),E(result(q))+(q.rivals.length?small('Alternative route overlap: '+q.rivals.join(', ')):'')+(q.sourceMixed.length?small('Mixed source formulas: '+q.sourceMixed.map(x=>x.label).join(', ')):'')+small(q.selected.length+' matching SD slices / '+q.strict.length+' full')+(q.earliest.start<q.first.start?small('Earlier exploratory slice: '+win(q.earliest)):''),E(q.context)+(interactive?'<div>'+btn(q,q.first)+'</div>':'')]))+'</article>';
}
function shortlist(s,{ids=null,limit=6,interactive=true}={}){
 if(s?.status!=='calculated')return p(s?.reason??'Unavailable');
 const rows=ids?s.rows.filter(x=>ids.has(x.c.route.id)):s.rows,full=rows.filter(x=>x.tier===0).length,anchor=rows.length-full;
 const t=s.totals,groups=clusters(rows);
 return '<div class="a84head"><div><h3>Prioritized event windows</h3><p>'+E(win(s))+' · Dubai UTC+4</p></div><div class="a84counts">'+pill('matched',full+' full')+' '+pill('mixed',anchor+' exploratory')+' '+pill('neutral',t.no+' no matching window')+'</div></div>'+pilotNote()+'<p class="a68-note">'+E(POLICY)+' '+t.unknown+' no-match routes include unknown gates; '+t.records+' record-only categories excluded.</p>'+(rows.length?'<div class="a84grid">'+groups.slice(0,limit).map(g=>clusterCard(g,interactive)).join('')+'</div>'+small('Showing '+Math.min(limit,groups.length)+' of '+groups.length+' first-window groups · '+rows.length+' distinct matching routes; '+(ids?'current activity filters applied.':'all activities.')+(groups.length>limit?' Expand the full shortlist or filter below.':'')):'<div class="a84empty"><strong>No matching event windows in this selection</strong>'+p('This does not establish that events are impossible. Check incomplete, record-only and blocked routes in the existing evidence ledger.')+'</div>');
}
function jointHTML(s,other,{limit=12,interactive=true}={}){
 if(!s)return p('Choose a comparison profile. Matching uses the same activity route and exact intersecting SD boundaries, never just matching calendar dates.');
 if(s.status!=='calculated')return p(s.reason);
 return '<h4>Common windows with '+E(other)+'</h4>'+p(win(s)+' · Dubai UTC+4 · '+s.rows.length+' matching routes ('+s.full+' full in both; '+s.anchor+' exploratory in one or both). Simultaneous rule matches do not establish a shared actual event.')+(s.rows.length?table(['Activity','Shared slice · end exclusive','Selected profile periods','Comparison periods','Rule tier','Inspect selected chart'],s.rows.slice(0,limit).map(r=>[E(r.c.route.label)+small(r.count+' overlapping slices'),E(win(r.first)),E(lords(r.first.left)),E(lords(r.first.right)),badge(r),interactive?btn(r,r.first):'—']))+small('Showing '+Math.min(limit,s.rows.length)+' of '+s.rows.length+' routes. Only the selected profile is opened by Inspect.'):'<div class="a84empty">No exact shared route window in the calculated range.</div>');
}
const audit=()=>root.AGENT84_RETROSPECTIVE??null;
const pilot=()=>root.AGENT84_NEW_PILOT??null;
function pilotNote(){const a=pilot();return a?'<p class="a68-note"><strong>Validation warning:</strong> New marriage pilot: '+E(a.summary.full.observedOverlaps+'/'+a.summary.full.caseCount)+' full and '+E(a.summary.anchor.observedOverlaps+'/'+a.summary.anchor.caseCount)+' exploratory documented-day matches. These screens are not validated event forecasts.</p>':'';}
function pilotHTML(){const a=pilot();if(!a)return p('New case pilot not packaged.');
 const link=(url,label)=>typeof url==='string'&&url.startsWith('https://')?'<a href="'+E(url)+'" target="_blank" rel="noopener noreferrer">'+E(label)+'</a>':E(label);
 return '<h4>New-case marriage timing pilot · frozen before calculation</h4>'+p(a.selection)+p(a.method)+table(['Mode','Observed day overlaps','Candidate days / known','Abstentions','Mean time exposure'],['full','anchor'].map(k=>{const m=a.summary[k];return [E(k),E(m.observedOverlaps+'/'+m.caseCount),E(m.candidateDays+'/'+m.knownDays),E(m.abstentions),E(m.meanTimeExposure==null?'—':(100*m.meanTimeExposure).toFixed(2)+'%')];}))+table(['New chart','Documented date','Full / anchor observed day','Anchor candidate days','References'],a.results.map(x=>[E(x.name),E(x.event.date),E(['full','anchor'].map(k=>x.methods?.[k]?.actual?.hit===true?'Met':x.methods?.[k]?.actual?.hit===false?'Not met':'Unavailable').join(' / ')),E((x.methods.anchor?.candidateDays??'—')+'/'+(x.methods.anchor?.known??'—')),link(x.birth.source,'Birth AA')+' · '+link(x.event.source,'Event record')]))+p('The pilot is small and selected for practical availability. It tests the marriage cascade only, not all other life events or techniques, and does not establish calibration. No rule was changed after observing the results.');
}

function auditHTML(s){const a=audit();if(!a)return p('Historical audit unavailable.');
 const routes=s?.rows?.map(x=>x.c.route.id)??[],rows=a.routes.filter(x=>routes.includes(x.id));
 return p('Previously inspected records only: full '+a.methods.full.tp+'/'+a.methods.full.p+' observed overlaps; exploratory '+a.methods.anchor.tp+'/'+a.methods.anchor.p+'. Controls: '+a.methods.full.fp+'/'+a.methods.full.n+' full and '+a.methods.anchor.fp+'/'+a.methods.anchor.n+' exploratory overlaps. '+a.methods.anchor.abst+' abstentions. These records are not an independent holdout; no ranks were fitted.')+(rows.length?table(['Activity','Observed full / all','Observed anchor / all','Controls · anchor / all','Abstentions'],rows.map(x=>[E(x.id),E(x.full.tp+'/'+x.full.p),E(x.anchor.tp+'/'+x.anchor.p),E(x.anchor.fp+'/'+x.anchor.n),E(x.anchor.abst)])):p('No archived day-envelope evidence for the shortlisted route IDs.'))+p('Archive controls are scoped named award non-wins, not event-free intervals for every life activity. Unknowns remain in denominators.')+pilotHTML()+(root.AGENT85_DIAGNOSIS?.render()??'');
}
// A timestamped, local validation packet with exact held-out intervals. Not tamper-proof or independently verified.
function freeze(d,s,created=Date.now()){
 if(s?.status!=='calculated'||!F(created)||s.end-s.start>MAX_FREEZE)throw Error('Choose a complete scan of at most 366 days.');
 const ws=A().partitions(d.tree,s.start,s.end);if(!A().coverage(ws,s.start,s.end))throw Error('Incomplete date coverage');
 const ranges=a=>a.map(w=>[w.start,w.end]);
 const routes=d.compiled.filter(c=>!c.recordOnly).map(c=>{
  const m=Object.fromEntries(['full','anchor'].map(mode=>{const x=lists(c,ws,mode);return [mode,{matched:ranges(x.selected),unknown:ranges(x.unknown)}];}));
  return {id:c.route.id,label:c.route.label,modes:m};
 });
 return {schema:'jyotish-agent84-frozen-validation',version:VERSION,ruleVersion:A().POLICY.version,created:iso(created),profile:d.name,start:s.start,end:s.end,routes,observations:[],instruction:'Retain unchanged packet. After the window, fill observations: {route, start: ISO timestamp with offset, end: ISO timestamp with offset (exclusive), outcome: observed or documented_absent, source: dated record reference}. Do not convert undocumented absence to negative. Import to score overlapping frozen intervals. Independent only if not used to design rules and outcomes verified elsewhere.'};
}
function parseT(x){return typeof x==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d{1,3})?)?(?:Z|[+-]\d\d:\d\d)$/.test(x)?Date.parse(x):NaN;}
function score(file,now=Date.now()){
 if(file?.schema!=='jyotish-agent84-frozen-validation'||file.version!==VERSION||file.ruleVersion!==A().POLICY.version||!F(file.start)||!F(file.end)||file.end<=file.start||file.end-file.start>MAX_FREEZE||!Array.isArray(file.routes)||!Array.isArray(file.observations)||!F(parseT(file.created))||!F(now))throw Error('Invalid or incompatible validation packet.');
 if(!file.observations.length)throw Error('No completed observations in this packet.');
 if(file.observations.length>5000||file.routes.length>100)throw Error('Packet exceeds validation limits.');
 const inRange=(x)=>Array.isArray(x)&&x.length===2&&x.every(F)&&file.start<=x[0]&&x[0]<x[1]&&x[1]<=file.end;
 const routes=new Map();
 for(const r of file.routes){
  if(typeof r.id!=='string'||routes.has(r.id))throw Error('Invalid duplicate route');
  for(const k of ['full','anchor']){
   const m=r.modes?.[k];if(!m||!['matched','unknown'].every(f=>Array.isArray(m[f])&&m[f].every((x,i,a)=>inRange(x)&&(i===0||a[i-1][1]<=x[0]))))throw Error('Invalid frozen intervals for '+r.id);
   if(overlaps(m.matched.map(x=>({start:x[0],end:x[1]})),m.unknown.map(x=>({start:x[0],end:x[1]}))).length)throw Error('Conflicting frozen interval states');
  }
  routes.set(r.id,r);
 }
 const created=parseT(file.created),seen=new Map(),rows=[];
 for(const r of file.observations){
  const start=parseT(r.start),end=parseT(r.end),route=routes.get(r.route);
  if(!route||!F(start)||!F(end)||start<file.start||end>file.end||end<=start||end>now||!['observed','documented_absent'].includes(r.outcome)||typeof r.source!=='string'||!r.source.trim())throw Error('Invalid observation: '+String(r.route)+'; must include a completed in-range interval, explicit UTC offset, factual outcome and source.');
  const prior=seen.get(r.route)??[];if(prior.some(x=>overlap(x,{start,end})))throw Error('Overlapping or duplicate observation for '+r.route);prior.push({start,end});seen.set(r.route,prior);
  const methods={};for(const k of ['full','anchor']){
   const m=route.modes[k],duration=a=>a.reduce((n,x)=>n+Math.max(0,Math.min(end,x[1])-Math.max(start,x[0])),0),matched=duration(m.matched),unknown=duration(m.unknown);
   methods[k]={hit:matched>0?true:unknown>0?null:false,exposure:matched/(end-start),unknown:unknown/(end-start)};
  } rows.push({route:r.route,start,end,positive:r.outcome==='observed',prospective:start>=created,source:r.source,methods});
 }
 const metrics=rs=>Object.fromEntries(['full','anchor'].map(k=>{const p=rs.filter(x=>x.positive),n=rs.filter(x=>!x.positive),known=rs.filter(x=>x.methods[k].hit!==null);return [k,{p:p.length,n:n.length,tp:p.filter(x=>x.methods[k].hit===true).length,fp:n.filter(x=>x.methods[k].hit===true).length,abst:rs.length-known.length,exposure:rs.length?rs.reduce((q,r)=>q+r.methods[k].exposure,0)/rs.length:null}];}));
 return {rows,all:metrics(rows),prospective:metrics(rows.filter(r=>r.prospective)),prospectiveCount:rows.filter(r=>r.prospective).length};
}
function scoreHTML(r){return p(r.rows.length+' supplied observation envelopes · '+r.prospectiveCount+' began after the packet timestamp. Source references are supplied by the user, not independently verified. No accuracy claim.')+table(['Cohort','Rule','Observed overlaps','Control overlaps','Abstentions','Mean matched time fraction'],[['All',r.all],['Post-export',r.prospective]].flatMap(([name,ms])=>['full','anchor'].map(k=>[E(name),E(k),E(ms[k].tp+'/'+ms[k].p),E(ms[k].fp+'/'+ms[k].n),E(ms[k].abst),E(ms[k].exposure===null?'—':(100*ms[k].exposure).toFixed(2)+'%')])))+p('Matched time fraction is window exposure, not chance of event. Keep sources and non-overlapping records; multiple observations of one person are not independent samples.');}
function frame(){return '<section data-a84><div data-a84-list></div><button type="button" data-a84-act="more">Show all matching activities</button><details class="a84fold"><summary>Compare native and partner</summary><div class="a80filters"><label>Comparison profile<select data-a84-other><option value="">Choose profile</option></select></label></div><p role="status" data-a84-status></p><div data-a84-joint></div></details><details class="a84fold"><summary>Historical evidence &amp; independent validation</summary><div data-a84-audit></div><div class="a80filters"><button type="button" data-a84-act="freeze">Export frozen validation packet</button><label>Import completed packet (JSON)<input type="file" accept=".json,application/json" data-a84-import></label></div><div role="status" data-a84-score></div>'+p('Freeze before the outcome is known. Record independently verified observed events and documented absence, then import. The timestamp is local and the packet is not tamper-proof; a completed packet does not by itself establish an independent study.')+'</details></section>';}
function download(obj){const url=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='Agent84_Frozen_Validation.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function bind(box,d,{others=[],load=null,current=()=>true}={}){
 const el=box.querySelector('[data-a84]');if(!el)return null;const q=k=>el.querySelector('[data-a84-'+k+']'),act=k=>el.querySelector('[data-a84-act="'+k+'"]');
 let data=null,cache=null,ids=null,more=false,other=null,otherName='',j=null,seq=0;
 const options=q('other');options.innerHTML='<option value="">Choose profile</option>'+others.map(x=>'<option value="'+E(x.key)+'">'+E(x.name)+'</option>').join('');
 function renderList(){q('list').innerHTML=shortlist(data,{ids,limit:more?100:6});const n=clusters(data?.rows?.filter(x=>!ids||ids.has(x.c.route.id))??[]).length;act('more').hidden=n<=6;act('more').textContent=more?'Show first six groups':'Show all first-window groups';}
 function computeJoint(){j=null; if(other&&data?.status==='calculated'){
  const start=Math.max(data.start,other.min),end=Math.min(data.end,other.max);
  if(end>start){const t=Math.min(Math.max(data.start,other.min),other.max-1),s=A().summary(other,t,start,end,data.mode),o=build(other,s,data.mode);j=joint(data,o);}else j={status:'unavailable',reason:'No common birth-tree date range.'};
 }q('joint').innerHTML=jointHTML(j,otherName);}
 function update(s,mode,filtered){const changed=cache!==s||data?.mode!==mode;ids=filtered?new Set(filtered.map(x=>x.c.route.id)):null;if(changed){cache=s;const sameRange=data?.status==='calculated'&&s.complete&&data.mode===mode&&data.start===s.ws[0]?.start&&data.end===s.ws.at(-1)?.end;if(sameRange){const currentRows=new Map(s.rows.map(r=>[r.c.route.id,r.z]));for(const r of [...data.rows,...data.no])r.now=currentRows.get(r.c.route.id);data.totals.now=data.rows.filter(r=>r.now?.matched).length;}else{data=build(d,s,mode);q('audit').innerHTML=auditHTML(data);computeJoint();act('freeze').disabled=data.status!=='calculated'||data.end-data.start>MAX_FREEZE;}}renderList();}
 options.addEventListener('change',async()=>{const token=++seq,key=options.value,item=others.find(x=>x.key===key);other=null;otherName=item?.name??'';computeJoint();if(!item){q('status').textContent='';return;}q('status').textContent='Preparing comparison profile…';try{const result=item.data??await load?.(key);if(token!==seq||!current())return;if(result?.status!=='calculated')throw Error(result?.reason??'Comparison profile unavailable');other=result;q('status').textContent='';computeJoint();}catch(e){if(token===seq&&current())q('status').textContent=e.message;}});
 act('more').addEventListener('click',()=>{more=!more;renderList();});
 act('freeze').addEventListener('click',()=>{try{download(freeze(d,data));q('score').textContent='Validation packet prepared. Keep the original frozen export.';}catch(e){q('score').textContent=e.message;}});
 q('import').addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f)return;try{if(f.size>8e6)throw Error('Packet too large');const r=score(JSON.parse(await f.text()));if(current())q('score').innerHTML=scoreHTML(r);}catch(e){if(current())q('score').textContent=e.message;}finally{e.target.value='';}});
 return {update,print:()=>shortlist(data,{ids,limit:100,interactive:false})+(j?jointHTML(j,otherName,{limit:100,interactive:false}):'')+auditHTML(data),get result(){return data;},get joint(){return j;}};
}
root.AGENT84_PRIORITY=Object.freeze({VERSION,POLICY,build,overlaps,joint,clusters,shortlist,jointHTML,auditHTML,pilotHTML,freeze,score,scoreHTML,frame,bind});
if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT84_PRIORITY;
})(typeof window!=='undefined'?window:globalThis);
