/* Exact MD→AD→PD→SD branch selection and recorded legal-event lookup.
 * Reuse the immutable nominal A82 tree. Date-only record overlap is not an event-time determination. */
(function(root){'use strict';
const C=()=>root.AGENT82_EVENT_CASCADE,Legal=()=>root.AGENT85_LEGAL,F=Number.isFinite,OFF=14400000,DAY=86400000;
const E=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),fmt=t=>F(t)?new Date(t+OFF).toISOString().replace('T',' ').slice(0,23):'—',range=w=>fmt(w.start)+' → '+fmt(w.end),opt=(v,l)=>'<option value="'+E(v)+'">'+E(l)+'</option>';
const levels=['md','ad','pd','sd'],labels=['Mahadasha (MD)','Antardasha (AD)','Pratyantar / PAD (PD)','Sookshma Dasha (SD)'];
const valid=w=>w&&F(w.start)&&F(w.end)&&w.start<w.end,whole=t=>Array.isArray(t)&&t.length?{start:t[0].start,end:t.at(-1).end}:null;
function children(tree,path=[]){
 if(!Array.isArray(tree))return [];
 if(!path.length)return tree;
 const m=tree[path[0]];if(!m)return [];
 if(path.length===1)return m.ads??[];
 const a=m.ads?.[path[1]];if(!a)return [];
 if(path.length===2)return a.pds??[];
 const p=a.pds?.[path[2]];if(!valid(p)||!C())return [];
 return C().partitions([{...m,ads:[{...a,pds:[p]}]}],p.start,p.end).map(w=>({...w,lord:w.sd}));
}
function branch(tree,path){
 if(!path.length)return null;
 if(path.length>4||path.some(i=>!Number.isInteger(i)||i<0))return null;
 const w=children(tree,path.slice(0,-1))[path.at(-1)];return valid(w)?{start:w.start,end:w.end,level:levels[path.length-1],lord:w.lord,path:[...path]}:null;
}
function controls(){return '<div data-a86-range class="a86range"><style>.a86range{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;padding:11px;background:#eef4f6;border:1px solid #cadce2;border-radius:8px;margin:9px 0}.a86range label{font-size:12px;font-weight:600;min-width:0;display:flex;flex-direction:column;gap:4px}.a86range select{max-width:100%;width:100%;min-width:0;background:white;color:#193b50;border:1px solid #b3c7d0;border-radius:6px;padding:7px}.a86range [data-a86-k="notice"]{grid-column:1/-1;margin:3px 0;color:#29485a;font-size:12px}.a86range [hidden]{display:none!important}.a67 [data-a85-form]{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px}.a67 .a85actions{margin:8px 0}.a67 .a85summary article{border:1px solid #d6e1e6;border-radius:8px;padding:9px}.a67 .a85badge{padding:3px 5px;border-radius:4px}.a67 .a85good{color:#17633f;background:#dff3e5}.a67 .a85bad{color:#8e2839;background:#fde2e8}.a67 .a85neutral{color:#745010;background:#fff0ce}</style><label>Search range<select data-a86-k="mode"><option value="date">Custom dates</option><option value="branch">Dasha tree branch</option></select></label><label data-a86-field="ref" hidden>Tree reference<select data-a86-k="ref"></select></label>'+levels.map((k,i)=>'<label data-a86-field="'+k+'" hidden>'+E(labels[i])+'<select data-a86-k="'+k+'" disabled></select></label>').join('')+'<p data-a86-k="notice">Search the selected custom dates.</p></div>';}
function bind(host,getProfiles,{reference=()=>Date.now(),onChange=()=>{}}={}){
 const box=host.querySelector('[data-a86-range]');if(!box)return null;const q=k=>box.querySelector('[data-a86-k="'+k+'"]'),fld=k=>box.querySelector('[data-a86-field="'+k+'"]');
 let ps=[],tree=[],path=[],err=null;
 function redraw(reset=false){const mode=q('mode').value==='branch';for(const k of ['ref',...levels])fld(k).hidden=!mode;if(!mode){q('notice').textContent='Search the selected custom dates.';return;}
  if(reset){try{const prev=q('ref').value;ps=getProfiles()??[];q('ref').innerHTML=ps.map((r,i)=>opt(i,r.name)).join('');q('ref').value=prev!==''&&ps[+prev]?prev:'0';tree=ps[+q('ref').value]?.a82?.tree??[];err=null;}catch(e){err=e.message;tree=[];path=[];}}
  if(!tree.length){path=[];for(const k of levels){q(k).innerHTML=opt('','Unavailable');q(k).disabled=true;}q('notice').textContent=err??'No complete Dasha tree for this profile.';return;}
  if(reset||!path.length){const i=tree.findIndex(w=>w.start<=reference()&&reference()<w.end);path=[i>=0?i:0];}
  for(let i=0;i<levels.length;i++){const a=path.length>=i?children(tree,path.slice(0,i)):[],k=levels[i],selected=path.length>i?String(path[i]):'';q(k).innerHTML=(i?opt('','Entire '+['','MD','AD','PD'][i]):'')+a.map((w,j)=>opt(j,w.lord+' · '+range(w))).join('');q(k).value=selected;q(k).disabled=!a.length;}
  const w=branch(tree,path);q('notice').textContent=w?ps[+q('ref').value].name+' · '+w.level.toUpperCase()+' '+w.lord+' · '+range(w)+' Dubai UTC+4 (end exclusive). Exact stored boundaries, not rounded calendar dates.':'Select a complete branch.';
 }
 box.addEventListener('change',e=>{const k=e.target.dataset.a86K;if(k==='mode'){redraw(true);}else if(k==='ref'){tree=ps[+q('ref').value]?.a82?.tree??[];path=[];redraw();}else if(levels.includes(k)){const i=levels.indexOf(k);path=path.slice(0,i);if(e.target.value!=='')path.push(+e.target.value);redraw();}onChange();});
 redraw();return {refresh(){if(q('mode').value==='branch')redraw(true);},value:()=>q('mode').value==='branch'?branch(tree,path):null,mode:()=>q('mode').value,reset(){q('mode').value='date';redraw();}};
}
function search(reports,route,start,end,mode='anchor'){
 if(!C()||!F(start)||!F(end)||end<=start)throw Error('Choose a valid Dasha branch.');
 const rows=[];for(const r of reports){const d=r.a82,c=d?.compiled?.find(x=>x.route.id===route);
  if(!c||c.recordOnly||d.status!=='calculated'){rows.push({name:r.name,unavailable:'No timed route for this profile.',windows:[]});continue;}
  const lo=Math.max(start,d.min),hi=Math.min(end,d.max),ws=hi>lo?C().partitions(d.tree,lo,hi):[];
  if(!C().coverage(ws,lo,hi)){rows.push({name:r.name,unavailable:'No complete branch coverage for this profile.',windows:[]});continue;}
  const z=C().scan(c,ws,mode,true);rows.push({name:r.name,route:c.route.label,lo,hi,windows:z.windows,unknown:z.unknown,full:C().scan(c,ws,'full',false).matched,anchor:C().scan(c,ws,'anchor',false).matched});
 }
 return {kind:'branch',route,start,end,mode,rows};
}
function legalLookup(reports,stage,start,end){
 if(!Legal()||!F(start)||!F(end)||end<=start)throw Error('Choose a valid record search range.');
 const rows=[];for(const report of reports){const d=report.a82;for(const r of Legal().records(report)){
  if(stage!=='all_legal'&&r.stage!==stage)continue;
  const a=Date.parse(r.date+'T00:00:00'+r.offset),b=a+DAY;if(a>=end||b<=start)continue;
  const w=d?.tree&&C()?C().partitions(d.tree,a,b):[],known=C()?.coverage(w,a,b);
  rows.push({profile:report.name,case:r.case,stage:r.stage,date:r.date,offset:r.offset,detail:r.detail,source:r.source,partial:a<start||b>end,chains:known?[...new Set(w.map(x=>[x.md,x.ad,x.pd,x.sd].join(' / ')))]:null});
 }}
 return {kind:'legal',route:stage,start,end,rows};
}
const table=(h,r)=>'<div class="a67table"><table><thead><tr>'+h.map(v=>'<th>'+E(v)+'</th>').join('')+'</tr></thead><tbody>'+r.map(x=>'<tr>'+x.map(v=>'<td>'+E(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
function render(r){
 if(r.kind==='legal')return '<h3>Documented legal results</h3><p>Record-day overlap only: '+E(range(r))+' Dubai (end exclusive). Actual event hour is unknown; an overlapping day does not establish that the event fell within an SD branch. No future legal verdict or risk prediction.</p>'+(r.rows.length?table(['Profile / case','Actual date','Recorded outcome','Source / notes','Possible Dasha chains that day','Range overlap'],r.rows.map(x=>[x.profile+' / '+x.case,x.date+' '+x.offset,Legal().STAGES.find(s=>s.id===x.stage)?.label??x.stage,x.source+' · '+x.detail,x.chains?.join('; ')??'Unavailable',x.partial?'Part of recorded day':'Full recorded day'])):'<p>No matching documented session records. Add or import records below; no outcome is inferred.</p>');
 return '<h3>Exact Dasha branch search · '+E(r.mode==='full'?'Full strict cascade':'Exploratory anchor cascade')+'</h3><p>'+E(range(r))+' Dubai UTC+4 (end exclusive). These are exact stored period-rule intervals, not confirmed event dates. No whole-branch transit calculation assumed.</p>'+r.rows.map(x=>'<h4>'+E(x.name+' · '+(x.route??r.route))+'</h4>'+(x.unavailable?'<p>'+E(x.unavailable)+'</p>':'<p>'+E(range({start:x.lo,end:x.hi}))+' · '+E(x.windows.length)+' matches in selected mode; '+E(x.full)+' full / '+E(x.anchor)+' anchor; '+E(x.unknown)+' unresolved slices.</p>'+(x.windows.length?table(['Start Dubai','End exclusive Dubai','MD / AD / PAD / SD'],x.windows.slice(0,30).map(w=>[fmt(w.start),fmt(w.end),[w.md,w.ad,w.pd,w.sd].join(' / ')]))+'<p>Showing first '+Math.min(x.windows.length,30)+' of '+x.windows.length+'; export all matches.</p>':'<p>No matching Dasha slices in this branch. Event absence is not inferred.</p>'))).join('');
}
function csv(r){const q=x=>'"'+String(x??'').replace(/^\s*[=+@-]/,m=>"'"+m).replace(/"/g,'""')+'"';const rows=r.kind==='legal'?[['Profile','Case','Stage','Actual date','Historical UTC offset','Source','Notes','Possible MD/AD/PD/SD','Partial day'],...r.rows.map(x=>[x.profile,x.case,x.stage,x.date,x.offset,x.source,x.detail,x.chains?.join('; '),x.partial])]:[['Profile','Route','Mode','Start UTC','End UTC exclusive','MD','AD','PAD','SD'],...r.rows.flatMap(x=>x.windows.map(w=>[x.name,r.route,r.mode,new Date(w.start).toISOString(),new Date(w.end).toISOString(),w.md,w.ad,w.pd,w.sd]))];return rows.map(a=>a.map(q).join(',')).join('\r\n');}
function fromContext(name,cx){
 if(!cx||cx.error||!Array.isArray(cx.tree)||!cx.tree.length||!C())throw Error(cx?.error??'Birth tree unavailable.');
 const chart=root.AGENT58_CALIBRATION?.compact(cx.kpData,cx.profiles,cx.natal.asc.sid);if(!chart)throw Error('KP chart unavailable.');
 const tree=cx.tree,compiled=C().catalog({routes:[]}).map(e=>C().compile(chart,e)),birthLabel=new Date(cx.at+Number(cx.birth.utcOff)*3600000).toISOString().slice(0,16).replace('T',' ')+' · '+(cx.birth.city??'');
 return {name,birthLabel,a82:{status:'calculated',name,tree,compiled,min:tree[0].start,max:tree.at(-1).end}};
}
root.AGENT86_TREE=Object.freeze({children,branch,controls,bind,search,legalLookup,render,csv,fromContext});if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT86_TREE;
})(typeof window!=='undefined'?window:globalThis);
