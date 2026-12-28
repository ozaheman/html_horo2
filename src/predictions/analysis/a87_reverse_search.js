/* Agent87: reverse Dasha search. Reuses A82 gates without modifying their meaning.
 * All periods are half-open. Joint windows are overlaps of symbolic screens, not joint predictions. */
(function(root){'use strict';
const C=()=>root.AGENT82_EVENT_CASCADE,F=Number.isFinite,OFF=14400000;
const E=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=t=>F(t)?new Date(t+OFF).toISOString().replace('T',' ').slice(0,23):'—',span=w=>fmt(w.start)+' → '+fmt(w.end),chain=w=>[w.md,w.ad,w.pd,w.sd].join(' / ');
const table=(h,rows)=>'<div class="a87table"><table><thead><tr>'+h.map(x=>'<th scope="col">'+E(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const options=(arr)=>arr.map(([v,l])=>'<option value="'+E(v)+'">'+E(l)+'</option>').join('');
const chip=(t,k)=>'<span class="a87tag a87'+k+'">'+E(t)+'</span>';
function build(reports,start,end,mode='anchor'){
 if(!C()||!F(start)||!F(end)||end<=start||!['anchor','full'].includes(mode))throw Error('Choose a valid Dasha range and rule mode.');
 const profiles=(reports??[]).map((r,pi)=>{
  const d=r.a82,base={name:r.name??d?.name??'Profile',pi,data:d,rows:[],routes:[],total:0,recordOnly:0,lo:null,hi:null,unknown:0,unavailable:null};
  if(d?.status!=='calculated'||!Array.isArray(d.compiled)||!F(d.min)||!F(d.max)){base.unavailable='Complete natal Dasha tree unavailable.';return base;}
  const lo=Math.max(start,d.min),hi=Math.min(end,d.max),ws=C().partitions(d.tree,lo,hi);
  base.lo=lo;base.hi=hi;base.recordOnly=d.compiled.filter(c=>c.recordOnly).length;
  if(!C().coverage(ws,lo,hi)){base.unavailable='No completely covered part of the selected range.';return base;}
  base.total=ws.length;const slices=ws.map(w=>({w,events:[]}));
  for(const c of d.compiled){
   if(c.recordOnly)continue;
   const s={id:c.route.id,c,full:0,anchor:0,matched:0,unknown:0,first:null,last:null};
   // Both modes stopped at natal; nothing can pass a later cumulative gate.
   if(c.natal?.full===false&&c.natal?.anchor===false){base.routes.push(s);continue;}
   // Same lord combination => same gate vector within this nominal birth chart.
   const memo=new Map();
   for(let i=0;i<ws.length;i++){
    const w=ws[i],key=chain(w);let z=memo.get(key);
    if(!z){z={full:C().evaluate(c,w,'full'),anchor:C().evaluate(c,w,'anchor')};memo.set(key,z);}
    if(z.full.matched)s.full++;if(z.anchor.matched)s.anchor++;
    if(z[mode].state==='unknown')s.unknown++;
    if(!z[mode].matched)continue;
    s.matched++;s.first??=i;s.last=i;slices[i].events.push({id:s.id,tier:z.full.matched?'full':'anchor'});
   }
   base.unknown+=s.unknown;base.routes.push(s);
  }
  base.rows=slices.flatMap((x,i)=>x.events.length?[{...x,i}]:[]);
  base.routes.sort((a,b)=>(b.matched>0)-(a.matched>0)||(a.first??Infinity)-(b.first??Infinity)||b.full-a.full||a.c.route.label.localeCompare(b.c.route.label));
  return base;
 });
 const joint=[];
 for(let p=0;p<profiles.length;p++)for(let q=p+1;q<profiles.length;q++){
  const a=profiles[p],b=profiles[q];let i=0,j=0;
  while(i<a.rows.length&&j<b.rows.length){
   const x=a.rows[i],y=b.rows[j],start=Math.max(x.w.start,y.w.start),end=Math.min(x.w.end,y.w.end);
   if(start<end){const ids=new Set(y.events.map(e=>e.id)),same=x.events.map(e=>e.id).filter(id=>ids.has(id));joint.push({start,end,p,q,x,y,same});}
   if(x.w.end<=y.w.end)i++;if(y.w.end<=x.w.end)j++;
  }
 }
 joint.sort((a,b)=>a.start-b.start||a.p-b.p||a.q-b.q);
 return {kind:'reverse',start,end,mode,profiles,joint};
}
const routeFor=(p,id)=>p.routes.find(s=>s.id===id),label=(p,id)=>routeFor(p,id)?.c.route.label??id,chosen=(p,x,filter)=>x.events.filter(e=>!filter||filter===e.id);
function inspect(r,pi,i,id,selectedAt=null){
 const p=r.profiles[pi],x=p?.rows.find(x=>x.i===i),c=routeFor(p??{routes:[]},id)?.c;if(!x||!c||!x.events.some(e=>e.id===id))return '<p>Choose a matching activity interval.</p>';
 const w=x.w,inOverlap=F(selectedAt)&&selectedAt>=w.start&&selectedAt<w.end,t=inOverlap?selectedAt:(w.start+w.end)/2,full=C().evaluate(c,w,'full'),anchor=C().evaluate(c,w,'anchor'),gate=x=>x===true?chip('Met','full'):x===false?chip('Not met','bad'):chip('Unavailable','unknown'),levels=['Natal CSL','MD','AD','PAD','SD'];
 const rls=x.events.filter(e=>e.id!==id&&(c.route.rivals?.includes(e.id)||routeFor(p,e.id)?.c.route.rivals?.includes(id))).map(e=>label(p,e.id)),related=(c.route.related??[]).filter(x=>['mixed','competing'].includes(x.state)).map(x=>x.label);
 let pt=null,ev=null,error=null;try{const X=root.AGENT83_SYNCED_EVIDENCE;if(p.data.evidence&&X){pt=X.get(p.data.evidence,t,true);ev=X.evidence(p.data.evidence,pt,c,w,t);}}catch(e){error=e.message;}
 const checks=root.AGENT86_EVENT_SHEET?.checks(ev)??[],tone={contact:'full',challenge:'bad',mixed:'anchor',partial:'anchor',unknown:'unknown',context:'unknown',none:'unknown'};
 const h=a=>Array.isArray(a)?a.length?a.map(i=>'H'+i).join(', '):'None':'Unavailable';
 return '<article class="a87inspect"><h3>'+E(p.name+' · '+c.route.label)+'</h3><p>'+E(span(w))+' Dubai · '+E(chain(w))+' · end exclusive</p>'+chip(full.matched?'Full strict cascade':'Exploratory cascade',full.matched?'full':'anchor')+'<p><b>Symbolic resultant:</b> '+E(c.route.resultant)+'</p><p><b>Natal CSL:</b> '+E(c.natal.csl)+' · required '+E(h(c.natal.core))+' · present '+E(h(c.natal.matched))+' · missing '+E(h(c.natal.missing))+'</p>'+table(['Gate','Lord','Full · raw','Anchor · raw'],levels.map((l,j)=>[E(l),E(j?[w.md,w.ad,w.pd,w.sd][j-1]:c.natal.csl),gate(full.raw[j]),gate(anchor.raw[j])]))+'<p>Full chain: '+E(full.matched?'met':'stops at '+full.first)+' · anchor chain: '+E(anchor.matched?'met':'stops at '+anchor.first)+'. Raw gates are not cumulative.</p><h4>Same-instant cross-checks</h4><p>'+(inOverlap?'Shared overlap midpoint ':'SD midpoint ')+E(fmt(t))+' Dubai. '+E(pt?'Exact point available; not whole-window confirmation.':'No exact ephemeris point available; static context only where prepared. No nearby-date substitution.')+'</p>'+(checks.length?table(['Method','State','Evidence'],checks.map(k=>[E(k.label),chip(k.state,tone[k.state]??'unknown'),E(k.detail)])):'<p>Cross-method context not prepared here. Open the main report’s selected activity evidence for live calculation, when available.</p>')+'<p><b>Related concurrent routes:</b> '+E(rls.join('; ')||'None marked')+' · <b>Mixed/competing source rules:</b> '+E(related.join('; ')||'None marked')+'</p><p><b>Missing:</b> '+E([...(ev?.missing??(checks.length?[]:['Synchronized context unavailable'])),...(error?[error]:[])].join('; ')||'No reported missing context')+'</p><p><b>Actual record required:</b> '+E(c.route.observed)+'. No prediction probability or confirmed outcome.</p></article>';
}
function render(r){
 const routes=new Map();for(const p of r.profiles)for(const s of p.routes)if(s.matched)routes.set(s.id,s.c.route.label);
 const group=[...new Set(r.profiles.flatMap(p=>p.routes.filter(s=>s.matched).map(s=>s.c.route.group)))].sort();
 return '<section class="a87"><style>.a87{color:#19384a;font-size:13px}.a87 h3,.a87 h4{color:#173d52;margin:12px 0 6px}.a87 p{margin:6px 0;line-height:1.55}.a87bar{display:flex;flex-wrap:wrap;gap:9px;align-items:end;margin:12px 0}.a87bar label{display:flex;flex-direction:column;gap:4px;flex:1;min-width:135px;font-weight:600}.a87 select,.a87 button{font:inherit;color:#19384a;background:#fff;border:1px solid #b8cbd6;border-radius:6px;padding:7px;max-width:100%}.a87 button{cursor:pointer}.a87 button:disabled{opacity:.5;cursor:default}.a87table{overflow:auto;margin:8px 0}.a87table table{border-collapse:collapse;width:100%;min-width:540px;color:#19384a;background:white}.a87table th,.a87table td{border-bottom:1px solid #dce6ea;padding:8px;text-align:left;vertical-align:top}.a87table th{background:#edf3f6}.a87tag{display:inline-block;margin:2px;padding:3px 6px;border-radius:5px;font-size:12px;font-weight:600}.a87 .a87full{background:#def2e6;color:#145b36}.a87 .a87anchor{background:#fff0cc;color:#76510a}.a87 .a87bad{background:#fce3e5;color:#8c2933}.a87 .a87unknown{background:#e7edf1;color:#485865}.a87cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px}.a87cards article,.a87inspect{border:1px solid #cddce4;border-radius:8px;padding:10px;background:#f8fafb}.a87cards strong{font-size:17px}.a87go{display:inline-block;margin:2px;padding:3px 6px!important;text-align:left}.a87pager{display:flex;gap:10px;align-items:center;justify-content:center;margin:8px}.a87 [hidden]{display:none!important}</style><h3>Reverse search · all activity windows</h3><p>'+E(span(r))+' Dubai UTC+4 (end exclusive) · '+E(r.mode==='full'?'Full strict cascade':'Exploratory anchor cascade')+'. All matched activities shown together. These are nominal rule contacts, not event dates or probabilities.</p><div class="a87cards">'+r.profiles.map(p=>'<article><b>'+E(p.name)+'</b><p>'+E(p.unavailable??(span({start:p.lo,end:p.hi})+' · '+p.total+' exact SD slices scanned'))+'</p><strong>'+p.routes.filter(s=>s.matched).length+' activity themes</strong><p>'+p.rows.length+' matching intervals · '+p.unknown+' unresolved route/slice checks · '+p.recordOnly+' record-only routes excluded.</p></article>').join('')+'</div><p>'+chip('Full strict gates','full')+' '+chip('Exploratory only','anchor')+' '+chip('Unresolved / context','unknown')+' · A green tag means the strict rule conditions were met, not that an event will be good. No matches does not establish event absence.</p><div class="a87bar"><label>View<select data-a87-k="view">'+options([['routes','Activity summary'],['timeline','Chronological intervals'],...(r.profiles.length>1?[['joint','Native / partner overlap']]:[])])+'</select></label><label>Profile<select data-a87-k="profile">'+options([['','All profiles'],...r.profiles.map(p=>[p.pi,p.name])])+'</select></label><label>Life area<select data-a87-k="group">'+options([['','All life areas'],...group.map(g=>[g,g])])+'</select></label><label>Activity<select data-a87-k="route">'+options([['','All matching activities'],...[...routes].sort((a,b)=>a[1].localeCompare(b[1]))])+'</select></label><button data-a87-act="export" type="button">Export all intervals CSV</button></div><div data-a87-k="rows"></div><div class="a87pager"><button data-a87-act="prev" type="button">Previous</button><span data-a87-k="page"></span><button data-a87-act="next" type="button">Next</button></div><div data-a87-k="detail" aria-live="polite"></div></section>';
}
function viewRows(r,{view='routes',profile='',group='',route=''}={}){
 const ok=(p,e)=>{const s=routeFor(p,e.id);return (!route||e.id===route)&&(!group||s?.c.route.group===group);};
 const ps=r.profiles.filter(p=>!profile||String(p.pi)===profile);
 if(view==='routes')return ps.flatMap(p=>p.routes.filter(s=>s.matched&&ok(p,s)).map(s=>({p,s}))).sort((a,b)=>a.p.rows.find(x=>x.i===a.s.first).w.start-b.p.rows.find(x=>x.i===b.s.first).w.start||a.p.pi-b.p.pi);
 if(view==='joint')return r.joint.flatMap(j=>{if(profile&&String(j.p)!==profile&&String(j.q)!==profile)return [];const p=r.profiles[j.p],q=r.profiles[j.q],xe=j.x.events.filter(e=>ok(p,e)),ye=j.y.events.filter(e=>ok(q,e));return xe.length||ye.length?[{...j,xe,ye}]:[];});
 return ps.flatMap(p=>p.rows.flatMap(x=>{const events=x.events.filter(e=>ok(p,e));return events.length?[{p,x,events}]:[];})).sort((a,b)=>a.x.w.start-b.x.w.start||a.p.pi-b.p.pi);
}
const go=(p,x,e,at=null)=>'<button type="button" class="a87go a87tag a87'+e.tier+'" data-a87-p="'+p.pi+'" data-a87-i="'+x.i+'" data-a87-id="'+E(e.id)+'"'+(F(at)?' data-a87-at="'+E(at)+'"':'')+'>'+E(label(p,e.id)+' · '+(e.tier==='full'?'Full':'Anchor'))+'</button>';
function rowsHTML(r,view,rs){
 if(!rs.length)return '<p>No matching rows for this view. Change filters or range; no event absence is inferred.</p>';
 if(view==='routes')return table(['Profile / activity','First interval · Dubai','Full / anchor counts','Selected mode / unresolved','Symbolic resultant'],rs.map(({p,s})=>{const x=p.rows.find(x=>x.i===s.first),e=x.events.find(e=>e.id===s.id);return [E(p.name)+'<br>'+go(p,x,e),E(span(x.w))+'<br>'+E(chain(x.w)),E(s.full+' / '+s.anchor),E(s.matched+' / '+s.unknown),E(s.c.route.resultant)];}));
 if(view==='joint')return table(['Overlap · Dubai','Profile activities','Other profile activities','Same-route overlap (all themes)'],rs.map(j=>{const p=r.profiles[j.p],q=r.profiles[j.q];return [E(span(j)),E(p.name+' · '+chain(j.x.w))+'<br>'+j.xe.map(e=>go(p,j.x,e,(j.start+j.end)/2)).join('')+(j.xe.length?'':'No theme in selected filter'),E(q.name+' · '+chain(j.y.w))+'<br>'+j.ye.map(e=>go(q,j.y,e,(j.start+j.end)/2)).join('')+(j.ye.length?'':'No theme in selected filter'),E(j.same.map(id=>label(p,id)).join('; ')||'Distinct concurrent themes only')];}));
 return table(['Exact interval · Dubai','Profile / chain','Active symbolic themes (inspect any)'],rs.map(({p,x,events})=>[E(span(x.w)),E(p.name)+'<br>'+E(chain(x.w)),events.map(e=>go(p,x,e)).join('')]));
}
function csv(r){
 const q=x=>'"'+String(x??'').replace(/^\s*[=+@-]/,m=>"'"+m).replace(/"/g,'""')+'"',iso=t=>new Date(t).toISOString(),names=(p,x,t)=>x.events.filter(e=>e.tier===t).map(e=>e.id+' · '+label(p,e.id)).join('; ');
 const out=[['Type','Profile','Other profile','Start UTC','End UTC exclusive','MD / AD / PAD / SD','Other MD / AD / PAD / SD','Full strict','Exploratory only','Other full strict','Other exploratory only','Same route IDs','Mode']];
 for(const p of r.profiles)for(const x of p.rows)out.push(['Individual',p.name,'',iso(x.w.start),iso(x.w.end),chain(x.w),'',names(p,x,'full'),names(p,x,'anchor'),'','','',r.mode]);
 for(const j of r.joint){const p=r.profiles[j.p],b=r.profiles[j.q];out.push(['Overlap',p.name,b.name,iso(j.start),iso(j.end),chain(j.x.w),chain(j.y.w),names(p,j.x,'full'),names(p,j.x,'anchor'),names(b,j.y,'full'),names(b,j.y,'anchor'),j.same.join('; '),r.mode]);}
 return out.map(a=>a.map(q).join(',')).join('\r\n');
}
function download(r){const url=URL.createObjectURL(new Blob([csv(r)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='Agent87_Reverse_Event_Intervals.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function bind(host,r){
 const box=host?.querySelector('.a87');if(!box)return null;
 const q=k=>box.querySelector('[data-a87-k="'+k+'"]'),b=k=>box.querySelector('[data-a87-act="'+k+'"]');let page=0;const size=20;
 function draw(){const st={view:q('view').value||'routes',profile:q('profile').value,group:q('group').value,route:q('route').value},rs=viewRows(r,st);page=Math.max(0,Math.min(page,Math.ceil(rs.length/size)-1));const part=rs.slice(page*size,(page+1)*size);q('rows').innerHTML=rowsHTML(r,st.view,part);q('page').textContent=rs.length?(page*size+1)+'–'+(page*size+part.length)+' of '+rs.length:'0';b('prev').disabled=page===0;b('next').disabled=(page+1)*size>=rs.length;}
 box.addEventListener('change',e=>{if(e.target.dataset.a87K){page=0;q('detail').innerHTML='';draw();}});
 box.addEventListener('click',e=>{const el=e.target.closest('button');if(!el)return;const a=el.dataset.a87Act;if(a==='prev'){page--;draw();}if(a==='next'){page++;draw();}if(a==='export')download(r);if(el.dataset.a87Id){q('detail').innerHTML=inspect(r,+el.dataset.a87P,+el.dataset.a87I,el.dataset.a87Id,el.dataset.a87At===undefined?null:+el.dataset.a87At);q('detail').scrollIntoView?.({block:'nearest'});}});
 draw();return {draw};
}
root.AGENT87_REVERSE=Object.freeze({build,render,bind,inspect,viewRows,rowsHTML,csv,download});if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT87_REVERSE;
})(typeof window!=='undefined'?window:globalThis);
