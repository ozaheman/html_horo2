/* Agent88: complete activity directory, 12-house matrix and calendar.
 * No new natal or timing gate, calibrated probability or forecast is introduced. */
(function(root){'use strict';
const C=()=>root.AGENT82_EVENT_CASCADE,R=()=>root.AGENT87_REVERSE,L=()=>root.AGENT85_LEGAL,T=()=>root.AGENT86_TREE,F=Number.isFinite,OFF=14400000,DAY=86400000;
const E=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=t=>F(t)?new Date(t+OFF).toISOString().replace('T',' ').slice(0,19):'—',date=t=>F(t)?new Date(t+OFF).toISOString().slice(0,10):'',utc=t=>F(t)?new Date(t).toISOString():'',chain=w=>w?[w.md,w.ad,w.pd,w.sd].join(' / '):'—',span=w=>fmt(w.start)+' → '+fmt(w.end);
const HOUSES=['Identity, appearance & nature','Wealth, family & speech','Courage, siblings & short journeys','Mother, home, vehicles & property','Children, talents & learning','Work, service, disputes & routine','Marriage, spouse & partnerships','Shared resources, insurance & transitions','Religion, higher study & distant travel','Father, profession & public responsibility','Ambitions, networks & gains','Expenditure, retreat & closure'];
// Display taxonomy only: these items have NO KP gate and cannot enter a reverse scan.
const EXTRA=[
 ['appearance','Physical appearance & constitution','Identity',[1],'context'],['temperament','Nature, personality & self-development','Identity',[1],'context'],['profession_type','Profession / occupation type','Career',[1,10],'context','type_profiles'],['business_type','Business sector / work model','Business',[7,10],'context','business_types'],['spouse_type','Spouse characteristics / relationship style','Family',[7,9],'context','career_refinement'],
 ['speech','Speech & communication style','Family',[2,3],'context'],['eyes','Eyes / sensory topics','Health',[2,12],'context'],['savings','Savings & resource management','Finance',[2,11],'context','wealth_profile'],['siblings','Siblings & sibling relationships','Family',[3],'context'],['mental_strength','Courage & mental resilience','Development',[3,1],'context'],
 ['mother','Mother & maternal relationships','Family',[4,12],'context'],['vehicle_purchase','Vehicle purchase / handover (actual)','Property',[4,11],'record'],['home_entry','Housewarming / entry into new home','Household',[4,9],'record'],['talent','Talent, creativity & artistic expression','Development',[5,3],'context'],['romance','Romance / relationship interests','Family',[5,7],'context'],
 ['daily_routine','Daily routine & service responsibilities','Career',[6],'context'],['uncle','Maternal uncle / extended family','Family',[6],'context'],['illness','Documented diagnosis / illness onset','Health',[6,8],'record'],['second_marriage','Second marriage (documented)','Family',[7,2],'record'],['third_marriage','Third or later marriage (documented)','Family',[7,2],'record'],
 ['domestic_happiness','Domestic relationship dynamics','Family',[7,4],'context','relationship_profile'],['partner_onboarding','Business partnership / partner onboarding (actual)','Business',[7,10],'record'],['insurance_claim','Insurance claim / settlement (actual)','Finance',[8,2],'record'],['dowry','Marriage-related shared resources (context)','Family',[8,7],'context'],['accident','Documented accident / incident','Health',[8],'record'],['inheritance','Inheritance / estate transfer (actual)','Finance',[8,2],'record'],
 ['father','Father & paternal relationships','Family',[10,9],'context'],['mentor','Mentor / teaching relationship','Spirituality',[9,5],'context'],['ambition','Ambitions & aspirations','Development',[11,10],'context'],['lottery','Lottery / prize win (documented)','Finance',[11,5],'record'],['fraud_case','Financial fraud case (documented proceedings)','Legal',[6,8,12],'record'],['investment_gain','Realized investment gain (actual)','Finance',[11,2],'record'],['investment_loss','Realized investment loss (actual)','Finance',[12,8],'record'],
 ['charity','Charity & voluntary giving','Spirituality',[12,9],'context'],['loss','Losses / setbacks (documented)','Finance',[12,8],'record'],['recruitment_exit','Staff departure / termination (actual)','Business',[6,12],'record'],['payment_delay','Delayed payment / receivables (actual)','Business',[2,6,11],'record'],['business_closure','Business closure (documented)','Business',[12,10,7],'record'],
 ['interview','Job interview / application (documented)','Career',[3,6,10],'record'],['graduation_ceremony','Degree award ceremony (actual)','Education',[9,11],'record'],['exam_result','Examination result (documented)','Education',[5,9,11],'record'],['medical_procedure','Medical procedure (documented)','Health',[6,8,12],'record'],['moving_abroad','Actual international arrival / settlement','Travel',[9,12],'record']
].map(([id,label,group,houses,kind,panel])=>({id:'a88_'+id,label,group,houses,primary:houses[0],kind,source:'Additional directory',panel:panel??(kind==='context'?'lifeareas':null),reason:kind==='record'?'Documented event category; no individual timing model.':'Traditional life-area context only; no individual timing model.'}));
const legalH=s=>s.group==='Custody'?[12,6]:s.group==='Release'?[12,11]:[6,8,12],otherH={hospitalization:[6,12],hospital_discharge:[6,12],recovery:[6,11],share_market_gain:[11,2],share_market_loss:[12,8]};
const validH=a=>[...new Set((a??[]).filter(h=>Number.isInteger(h)&&h>=1&&h<=12))];
function catalog(reports){
 const map=new Map(),legal=new Map((L()?.STAGES??[]).map(s=>[s.id,s]));
 // Union by canonical route ID; do not multiply catalog rows by profiles.
 for(const report of reports)for(const c of report.a82?.compiled??[]){
  const r=c.route,s=legal.get(r.id),houses=validH([r.cusp,...(r.core??[])]);if(!houses.length)houses.push(...(s?legalH(s):otherH[r.id]??[]));
  if(!map.has(r.id))map.set(r.id,{id:r.id,label:s?.label??r.label,group:r.group,primary:r.cusp??houses[0]??null,houses,kind:c.recordOnly?'record':'timed',source:'Existing route',reason:r.reason??r.resultant??'',observed:r.observed,legal:!!s});
 }
 for(const s of legal.values())if(!map.has(s.id)){const houses=legalH(s);map.set(s.id,{id:s.id,label:s.label,group:'Legal',primary:houses[0],houses,kind:'record',source:'Legal stage',legal:true,reason:'Actual documented legal stage only; no verdict or date prediction.'});}
 for(const e of EXTRA)if(!map.has(e.id))map.set(e.id,e);
 return [...map.values()].sort((a,b)=>(a.primary??99)-(b.primary??99)||a.group.localeCompare(b.group)||a.label.localeCompare(b.label));
}
function build(reports,start,end,mode='anchor',at=start,reverse=null){
 if(!Array.isArray(reports)||!reports.length||!C()||!R()||!F(at))throw Error('A calculated chart is required.');
 const rev=reverse??R().build(reports,start,end,mode);if(rev.start!==start||rev.end!==end||rev.mode!==mode||rev.profiles.length!==reports.length)throw Error('Mismatched reverse result.');
 const items=catalog(reports),byId=new Map(items.map(e=>[e.id,e]));
 const profiles=rev.profiles.map((p,i)=>{
  const report=reports[i],d=report.a82,compiled=new Map((d?.compiled??[]).map(c=>[c.route.id,c])),scans=new Map(p.routes.map(s=>[s.id,s])),win=Array.isArray(d?.tree)?C().active(d.tree,at):null;
  const rows=new Map(),match=new Map();
  for(const x of p.rows)for(const e of x.events){let a=match.get(e.id);if(!a){a=[];match.set(e.id,a);}a.push({x,tier:e.tier});}
  for(const e of items){const c=compiled.get(e.id),s=scans.get(e.id),a=match.get(e.id)??[],z=e.kind==='timed'&&c&&!c.recordOnly&&win?C().evaluate(c,win,mode):null,full=e.kind==='timed'&&c&&!c.recordOnly&&win?C().evaluate(c,win,'full'):null,anchor=e.kind==='timed'&&c&&!c.recordOnly&&win?C().evaluate(c,win,'anchor'):null;
   rows.set(e.id,{c,s,windows:a,now:z,fullAt:full,anchorAt:anchor,records:e.legal?L()?.records(report).filter(x=>x.stage===e.id)??[]:null});
  }
  return {pi:i,name:p.name,report,data:d,reverse:p,rows,win};
 });
 return {start,end,at,mode,items,byId,profiles,reverse:rev,counts:{timed:items.filter(x=>x.kind==='timed').length,record:items.filter(x=>x.kind==='record').length,context:items.filter(x=>x.kind==='context').length}};
}
function filter(m,{house='',kind='',query='',state='',profile='',group='',activity=''}={}){
 const term=query.trim().toLowerCase(),ps=m.profiles.filter(p=>profile===''||String(p.pi)===String(profile));
 return m.items.filter(e=>(!house||e.houses.includes(+house))&&(!kind||e.kind===kind)&&(!group||e.group===group)&&(!activity||e.id===activity)&&(!term||[e.label,e.group,e.id,...e.houses.map(h=>HOUSES[h-1])].join(' ').toLowerCase().includes(term))&&(!state||e.kind==='timed'&&ps.some(p=>{const a=p.rows.get(e.id);return state==='matched'?a?.s?.matched>0:state==='now'?a?.now?.matched:state==='natal'?a?.c?.natal?.[m.mode]===true:state==='unresolved'?(!a?.s||!a.now||a.s.unknown>0||a.now?.state==='unknown'):state==='unmatched'?a?.s&&a.s.matched===0&&a.s.unknown===0:false;})));
}
function houseStats(m,house,pi){
 const p=m.profiles[pi],items=m.items.filter(e=>e.houses.includes(house)),timed=items.filter(e=>e.kind==='timed'),count=f=>timed.filter(e=>f(p.rows.get(e.id))).length;
 return {total:items.length,primary:items.filter(e=>e.primary===house).length,timed:timed.length,natal:count(a=>a?.c?.natal?.[m.mode]===true),now:count(a=>a?.now?.matched),matched:count(a=>a?.s?.matched>0),records:items.filter(e=>e.kind==='record').length,context:items.filter(e=>e.kind==='context').length};
}
function bins(start,end,unit='month'){
 if(!F(start)||!F(end)||end<=start||!['month','year'].includes(unit))return [];
 const d=new Date(start+OFF),y=d.getUTCFullYear(),mo=unit==='month'?d.getUTCMonth():0;
 let a=Date.UTC(y,mo,1)-OFF,out=[];
 while(a<end){const d=new Date(a+OFF),b=Date.UTC(d.getUTCFullYear()+(unit==='year'?1:0),unit==='year'?0:d.getUTCMonth()+1,1)-OFF;if(!(b>a))break;
  out.push({start:Math.max(a,start),end:Math.min(b,end),label:unit==='year'?String(d.getUTCFullYear()):d.toISOString().slice(0,7)});a=b;
 }
 return out;
}
function cell(m,pi,bin,ids){
 const p=m.profiles[pi],q=p.reverse,lo=Math.max(bin.start,q.lo??Infinity),hi=Math.min(bin.end,q.hi??-Infinity),covered=!q.unavailable&&hi>lo?hi-lo:0,full=new Set(),anchor=new Set();let ms=0,slices=0,unknown=0;
 if(covered)for(const x of q.rows){if(x.w.end<=lo)continue;if(x.w.start>=hi)break;const events=x.events.filter(e=>ids.has(e.id));if(!events.length)continue;slices++;ms+=Math.min(x.w.end,hi)-Math.max(x.w.start,lo);events.forEach(e=>(e.tier==='full'?full:anchor).add(e.id));}
 if(covered){const unresolved=[...ids].map(id=>p.rows.get(id)).filter(a=>a?.s?.unknown>0);if(unresolved.length){const ws=C().partitions(p.data.tree,lo,hi);for(const a of unresolved)for(const w of ws)if(C().evaluate(a.c,w,m.mode).state==='unknown')unknown++;}}
 return {covered,ms,slices,unknown,full:[...full],anchor:[...anchor],unique:new Set([...full,...anchor]).size};
}
function jointCell(m,bin,ids){
 const rows=m.reverse.joint.filter(j=>j.start<bin.end&&bin.start<j.end).map(j=>{const a=j.x.events.filter(e=>ids.has(e.id)),b=j.y.events.filter(e=>ids.has(e.id));return a.length&&b.length?{j,a,b,same:j.same.filter(id=>ids.has(id))}:null;}).filter(Boolean);
 return {total:rows.length,same:rows.filter(x=>x.same.length).length,distinct:rows.filter(x=>!x.same.length).length,rows};
}
const table=(h,rows)=>'<div class="a88scroll"><table><thead><tr>'+h.map(x=>'<th scope="col">'+E(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((x,i)=>i===0?'<th scope="row">'+x+'</th>':'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const opt=(v,l)=>'<option value="'+E(v)+'">'+E(l)+'</option>',chip=(x,kind='neutral')=>'<span class="a88badge a88'+kind+'">'+E(x)+'</span>',tag=v=>v===true?chip('Met','full'):v===false?chip('Not met','bad'):chip('Unavailable');
const htext=e=>e.houses.map(h=>'H'+h+(h===e.primary?'*':'')).join(', ')||'Unmapped';
function statusCell(e,a,m){
 if(e.kind==='context')return chip('Context only');
 if(e.kind==='record')return chip('Records only')+(a?.records?'<small>'+a.records.length+' session record(s), all dates</small>':'');
 if(!a?.c)return chip('KP data unavailable');
 return '<div><small>Natal</small>'+tag(a.c.natal?.[m.mode])+'</div><div><small>Selected time</small>'+ (a.fullAt?.matched?chip('Full','full'):a.anchorAt?.matched?chip(m.mode==='full'?'Anchor only · strict not met':'Anchor','anchor'):a.now?.state==='unknown'||!a.now?chip('Unavailable'):chip('Not met','bad'))+'</div><div><small>Scan</small>'+ (!a.s?chip('Range unavailable'):a.s.matched?chip(a.s.matched+' SD slices',m.mode==='full'?'full':'anchor'):a.s.unknown?chip('Unresolved'):chip('No match','bad'))+(a.s?'<small>Full '+a.s.full+' · Anchor '+a.s.anchor+' · Unknown '+a.s.unknown+'</small>':'')+'</div>';
}
function directory(m,items,profiles=m.profiles){return table(['Activity / associated houses',...profiles.map(p=>p.name),'Category'],items.map(e=>['<button type="button" class="a88link" data-a88-id="'+E(e.id)+'">'+E(e.label)+'</button><small>'+E(e.group+' · '+htext(e))+'</small>',...profiles.map(p=>statusCell(e,p.rows.get(e.id),m)),chip(e.kind==='timed'?'Timed rule':e.kind==='record'?'Record only':'Context only',e.kind==='timed'?'full':'neutral')+'<small>'+E(e.source)+'</small>']));}
function houseHTML(m){return '<div class="a88houses">'+HOUSES.map((label,i)=>'<button type="button" data-a88-house="'+(i+1)+'" class="a88house"><span class="a88hn">H'+(i+1)+'</span><strong>'+E(label)+'</strong>'+m.profiles.map(p=>{const s=houseStats(m,i+1,p.pi);return '<small>'+E(p.name)+': '+s.natal+' natal · '+(p.win?s.now+' active':'instant unavailable')+' · '+(p.reverse.unavailable?'range unavailable':s.matched+' matched / '+s.timed+' timed')+'</small>';}).join('')+'<small>'+houseStats(m,i+1,0).total+' linked activities</small></button>').join('')+'</div>';}
function heatHTML(m,items,ps,periods,house,selected=''){
 const head=['House / profile',...periods.map(b=>b.label)],rows=[];
 const hs=house?[+house]:Array.from({length:12},(_,i)=>i+1);
 for(const h of hs){const ids=new Set(items.filter(e=>e.kind==='timed'&&e.houses.includes(h)).map(e=>e.id));
  for(const p of ps)rows.push([E('H'+h+' · '+p.name),...periods.map((b,i)=>{const v=cell(m,p.pi,b,ids),kind=v.full.length?'full':v.anchor.length?'anchor':v.unknown?'neutral':v.covered?'bad':'neutral';return '<button type="button" class="a88heat a88'+kind+'" data-a88-bin="'+i+'" data-a88-h="'+h+'" data-a88-p="'+p.pi+'" title="'+E(v.covered?Math.round(100*v.ms/v.covered)+'% of covered time has a matching rule (not a probability)':'No covered tree')+'">'+(v.covered?v.unique+' themes':'—')+'<small>'+ (v.covered?v.full.length+' F / '+v.anchor.length+' A'+(v.unknown?' · '+v.unknown+' ?':''):'No coverage')+'</small></button>';})]);
  if(ps.length>1)rows.push([E('H'+h+' · Both profiles'),...periods.map((b,i)=>{const v=jointCell(m,b,ids);return '<button type="button" class="a88heat a88'+(v.total?'blue':'neutral')+'" data-a88-bin="'+i+'" data-a88-h="'+h+'" data-a88-p="joint">'+v.total+' overlaps<small>'+v.same+' common / '+v.distinct+' distinct</small></button>';})]);
 }
 return table(head,rows);
}
function windowRows(m,items,bin,pi){
 const ids=new Set(items.map(e=>e.id));
 if(pi==='joint')return jointCell(m,bin,ids).rows.map(({j,a,b,same})=>({start:Math.max(j.start,bin.start),end:Math.min(j.end,bin.end),a,b,same,j})); 
 return m.profiles[+pi].reverse.rows.filter(x=>x.w.start<bin.end&&bin.start<x.w.end).map(x=>({x,events:x.events.filter(e=>ids.has(e.id)),start:Math.max(x.w.start,bin.start),end:Math.min(x.w.end,bin.end)})).filter(x=>x.events.length);
}
function activityDetail(m,e,{links=true}={}){
 let html='<h3>'+E(e.label)+'</h3><p>'+E(e.group+' · '+htext(e)+' · '+e.source)+'</p><p>'+E(e.reason)+'</p>';
 if(e.kind!=='timed'){
  if(e.observed)html+='<p>Evidence required: '+E(e.observed)+'</p>';
  html+='<p>'+ (e.kind==='record'?'Actual records only. No forecast, date, probability or inference of absence.':'No registered event-timing rule for this topic.')+'</p>';
  if(e.legal){html+=table(['Profile','Actual date','Reference / record'],m.profiles.flatMap(p=>(p.rows.get(e.id)?.records??[]).map(x=>[E(p.name),E(x.date),E(x.source+' · '+x.detail)])))+(links?'<button type="button" data-a78-jump="legal_records">Open legal record management</button>':'<p>Use the Legal stages selector in Event timing explorer to manage actual records.</p>');}
  else if(e.panel&&links)html+='<button type="button" data-a78-jump="'+E(e.panel)+'">Open relevant analysis</button>';
  return html;
 }
 for(const p of m.profiles){const a=p.rows.get(e.id),n=a.c?.natal;html+='<h4>'+E(p.name)+'</h4>';
  if(!n){html+='<p>KP rule data unavailable.</p>';continue;}
  html+='<p>CSL: '+E(n.csl)+' · Required '+E(n.core?.join(', '))+' · Present '+E(n.matched?.join(', '))+' · Missing '+E(n.missing?.join(', '))+'</p>';
  if(p.win&&a.now)html+=table(['Gate','Lord','Full raw','Anchor raw','Selected cumulative'],['Natal','MD','AD','PAD','SD'].map((g,i)=>[E(g),E(i?[p.win.md,p.win.ad,p.win.pd,p.win.sd][i-1]:n.csl),tag(a.fullAt?.raw[i]),tag(a.anchorAt?.raw[i]),tag(a.now.gates[i])]))+'<p>'+E(C().result(a.c,a.now))+'</p>';
  else html+='<p>Selected instant outside available tree.</p>';
  html+='<p>'+E(a.s?a.s.matched+' matched SD slices; '+a.s.unknown+' unresolved.':'Range unavailable.')+'</p>';
  if(a.windows.length){const first=a.windows[0].x;html+='<button type="button" data-a88-windows="'+E(e.id)+'" data-a88-p="'+p.pi+'">Show all '+a.windows.length+' exact windows</button> <button type="button" data-a88-inspect="'+E(e.id)+'" data-a88-p="'+p.pi+'" data-a88-i="'+first.i+'">Inspect first matched point</button>';}
  // Selected-instant point evidence is available even for a failed cascade, when synchronized data exists.
  if(p.win&&p.data?.evidence&&root.AGENT86_EVENT_SHEET){try{const d=root.AGENT86_EVENT_SHEET.build(p.data,a.c,p.win,m.at,a.now,null,m.mode,[],[],false,{live:true});html+='<details><summary>Selected-time synchronized method evidence</summary>'+root.AGENT86_EVENT_SHEET.renderSummary(d)+'</details>';}catch(err){html+='<p>'+E('Cross-check unavailable: '+err.message)+'</p>';}}
 }
 return html;
}
function csv(m){const Q=x=>'"'+String(x??'').replace(/^\s*[=+@-]/,v=>"'"+v).replace(/"/g,'""')+'"',rows=[['Activity ID','Activity','Group','Primary house','Linked houses','Kind','Source','Profile','Selected UTC','Natal full','Natal anchor','At full','At anchor','Full matched slices','Anchor matched slices','Selected matched slices','Unresolved','First matching UTC','Last matching end UTC','Legal session records (all dates)','Interpretation']];
 for(const e of m.items)for(const p of m.profiles){const a=p.rows.get(e.id);rows.push([e.id,e.label,e.group,e.primary,e.houses.join(' '),e.kind,e.source,p.name,utc(m.at),a.c?.natal?.full,a.c?.natal?.anchor,a.fullAt?.matched,a.anchorAt?.matched,a.s?.full,a.s?.anchor,a.s?.matched,a.s?.unknown,utc(a.windows[0]?.x.w.start),utc(a.windows.at(-1)?.x.w.end),a.records?.length,e.reason]);}
 return rows.map(r=>r.map(Q).join(',')).join('\r\n');
}
const css='<style>.a88{color:#203b4d;font:13px/1.5 system-ui,sans-serif}.a88 h3,.a88 h4{margin:16px 0 7px;color:#1d4256}.a88 p{margin:6px 0 10px}.a88bar{display:flex;flex-wrap:wrap;gap:8px;align-items:end;margin:10px 0}.a88bar label{display:flex;flex-direction:column;flex:1;min-width:130px;gap:3px;font-weight:600}.a88 [hidden]{display:none!important}.a88 input,.a88 select,.a88 button{font:inherit;border:1px solid #b8cbd6;border-radius:6px;padding:7px;background:white;color:#193c50;max-width:100%;box-sizing:border-box}.a88 button{cursor:pointer}.a88 button:disabled{opacity:.45;cursor:default}.a88 button.a88primary{background:#1a605f;color:#fff;border-color:#1a605f}.a88scroll{overflow:auto;margin:8px 0;border:1px solid #d7e3e8;border-radius:8px}.a88scroll table{border-collapse:collapse;width:100%;min-width:460px;background:white;color:#203b4d}.a88scroll th,.a88scroll td{text-align:left;vertical-align:top;padding:7px;border-bottom:1px solid #dce6eb}.a88scroll th{background:#edf3f6}.a88scroll th:first-child{position:sticky;left:0;z-index:1;background:#edf3f6;min-width:125px;max-width:290px}.a88 small{display:block;color:#516875;font-size:11px}.a88 .a88badge{display:inline-block;padding:2px 6px;border-radius:4px;font-weight:650;margin:1px 4px 1px 0;font-size:11px}.a88 .a88full{background:#e0f2e7;color:#145c37;border-color:#b6dfc6}.a88 .a88anchor{background:#fff0cf;color:#755009;border-color:#e8d49f}.a88 .a88bad{background:#fbe8ea;color:#8a2e38;border-color:#edccd0}.a88 .a88neutral{background:#e9eff2;color:#4c626f;border-color:#cdd9e0}.a88 .a88blue{background:#e2effb;color:#245b88;border-color:#b8d2eb}.a88houses{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px}.a88 button.a88house{text-align:left;border-radius:9px;padding:10px;min-height:105px;display:flex;flex-direction:column;gap:4px;background:#f6fafb}.a88house:hover,.a88house:focus-visible{border-color:#1b6b70;background:#e6f4f3}.a88hn{font-weight:800;color:#236c71}.a88house strong{font-size:13px}.a88house small{line-height:1.35}.a88 .a88link{border:0;background:none;text-align:left;padding:0;color:#13636d;font-weight:700;text-decoration:underline;text-underline-offset:2px}.a88 .a88heat{padding:6px 8px;min-width:86px;width:100%;font-weight:700;white-space:nowrap;text-align:center}.a88heat small{white-space:nowrap;font-weight:400}.a88 .a88go{margin:2px;padding:4px 6px;text-align:left}.a88pager{display:flex;gap:8px;align-items:center;justify-content:center;margin:8px}.a88detail{border:1px solid #d0e0e5;border-radius:8px;padding:10px;margin:12px 0;background:#f8fbfc}.a88legend{display:flex;flex-wrap:wrap;gap:4px;align-items:center}.a88count{font-weight:700;color:#17465a}.a88note{background:#eef5f6;padding:8px;border-radius:5px}.a88details summary{cursor:pointer;font-weight:700}.a88 .a87table{overflow:auto}.a88 .a87table table{border-collapse:collapse;width:100%;min-width:470px}.a88 .a87table th,.a88 .a87table td{padding:7px;border-bottom:1px solid #dce6eb;vertical-align:top;text-align:left}.a88 .a87table th{background:#edf3f6}.a88 .a87tag{padding:2px 6px;border-radius:4px;font-weight:650;display:inline-block}.a88 .a87full{background:#e0f2e7;color:#145c37}.a88 .a87anchor{background:#fff0cf;color:#755009}.a88 .a87bad{background:#fbe8ea;color:#8a2e38}.a88 .a87unknown{background:#e9eff2;color:#4c626f}@media print{.a88scroll{overflow:visible;border:0}.a88scroll table{min-width:0;font-size:8pt}.a88scroll th:first-child{position:static;min-width:0}.a88scroll tr{break-inside:avoid}.a88 .a88badge{print-color-adjust:exact}.a88 .a88link{font-size:8pt;text-decoration:none}}</style>';
function frame(reports,{embedded=false}={}){
 const d=reports.find(r=>r.a82?.status==='calculated')?.a82;if(!d)return '<p>Complete nominal KP tree unavailable.</p>';const entries=catalog(reports),groups=[...new Set(entries.map(e=>e.group))].sort();
 return css+'<section class="a88" data-a88><h3>12-house activity matrix</h3><p>All registered activities, including unmatched, record-only and context-only topics. Choose a period and inspect the underlying evidence.</p>'+
 (embedded?'':'<div class="a88bar"><label>Selected instant · Dubai<input type="datetime-local" data-a88-k="at" value="'+E(fmt(d.reference).replace(' ','T').slice(0,16))+'"></label><label>Scan from · Dubai<input type="date" data-a88-k="from" value="'+E(date(d.start))+'"></label><label>Scan through · Dubai (inclusive)<input type="date" data-a88-k="to" value="'+E(date(d.end-1))+'"></label><label>Rule mode<select data-a88-k="mode"><option value="anchor">Exploratory anchor</option><option value="full">Full strict cascade</option></select></label><button type="button" data-a88-act="scan" class="a88primary">Calculate matrix</button><button type="button" data-a88-act="life">Full birth trees</button></div>'+(T()?.controls()??''))+
 '<p role="status" data-a88-k="status"></p><div data-a88-k="houses"></div><div class="a88bar"><label>Profile<select data-a88-k="profile">'+opt('','All profiles')+reports.map((r,i)=>opt(i,r.name)).join('')+'</select></label><label>House<select data-a88-k="house">'+opt('','All 12 houses')+HOUSES.map((h,i)=>opt(i+1,'H'+(i+1)+' · '+h)).join('')+'</select></label><label>Activity kind<select data-a88-k="kind">'+opt('','All activities')+opt('timed','Timed symbolic rules')+opt('record','Documented records only')+opt('context','Context only')+'</select></label><label>Evidence filter<select data-a88-k="state">'+opt('','Every status')+opt('now','Active at selected time')+opt('matched','Matched in range')+opt('natal','Natal screen met')+opt('unmatched','No match in range')+opt('unresolved','Unresolved')+'</select></label><label>Life area<select data-a88-k="group">'+opt('','All life areas')+groups.map(g=>opt(g,g)).join('')+'</select></label><label>Individual activity<select data-a88-k="activity">'+opt('','All activities')+entries.slice().sort((a,b)=>a.label.localeCompare(b.label)).map(e=>opt(e.id,e.label)).join('')+'</select></label><label>Find activity<input type="search" data-a88-k="query" placeholder="e.g. office, marriage, bail"></label><button type="button" data-a88-act="export">Export activity matrix CSV</button><button type="button" data-a88-act="intervalcsv">Export exact intervals CSV</button></div>'+
 '<p class="a88legend">'+chip('Full strict','full')+' '+chip('Exploratory','anchor')+' '+chip('Not met','bad')+' '+chip('Unavailable / record / context')+' '+chip('Profile overlap','blue')+' </p><p class="a88note">Colors indicate rule status, not good or bad events. Counts are symbolic matches, not probabilities. * = primary house; additional linked houses may repeat an activity across house cards. Record/context associations are display labels only.</p><div class="a88bar"><h3>All activity categories</h3><label>Rows per page<select data-a88-k="size">'+opt('20','20')+opt('50','50')+opt('all','Show all')+'</select></label></div><div data-a88-k="directory"></div><div class="a88pager"><button type="button" data-a88-act="prev">Previous</button><span data-a88-k="page"></span><button type="button" data-a88-act="next">Next</button></div><section class="a88detail" data-a88-k="detail" hidden aria-live="polite"></section><h3>Activity heatmap</h3><p>Each cell shows unique matched activity themes in the selected mode, plus counts that had full (F) and exploratory-only (A) intervals. The same theme can appear in both counts at different instants. Overlap counts compare exact intervals, not independent confirming methods. Select any cell for its actual windows.</p><div class="a88bar"><label>Calendar scale<select data-a88-k="unit">'+opt('month','Monthly')+opt('year','Yearly')+'</select></label><button type="button" data-a88-act="bprev">Previous period</button><span data-a88-k="bpage"></span><button type="button" data-a88-act="bnext">Next period</button></div><div data-a88-k="heat"></div><section class="a88detail" data-a88-k="drill" hidden></section><section data-a88-k="point" class="a88detail" hidden aria-live="polite"></section></section>';
}
function bind(host,reports,{model=null,embedded=false,initialAt=null,current=()=>true}={}){
 const box=host?.querySelector('[data-a88]');if(!box)return null;const q=k=>box.querySelector('[data-a88-k="'+k+'"]'),b=k=>box.querySelector('[data-a88-act="'+k+'"]');
 let m=model,pg=0,bpg=0,wpg=0,drill=null,periods=[],view=[],ps=[],timer=0;
 const tree=T()?.bind(box,()=>reports,{reference:()=>m?.at??reports.find(r=>r.a82?.status==='calculated').a82.reference,onChange:()=>{if(q('from'))q('from').disabled=q('to').disabled=tree?.mode()==='branch';q('status').textContent='Range changed. Calculate matrix to update.';}});
 const filters=()=>({house:q('house').value,kind:q('kind').value,state:q('state').value,query:q('query').value,profile:q('profile').value,group:q('group').value,activity:q('activity').value});
 const hide=k=>{const el=q(k);if(el){el.hidden=true;el.innerHTML='';}},show=(k,html)=>{const el=q(k);el.hidden=false;el.innerHTML=html;};
 function draw(reset=false){
  if(!m||!current())return;
  if(reset){pg=bpg=0;drill=null;hide('drill');hide('point');hide('detail');}
  const f=filters();view=filter(m,f);ps=m.profiles.filter(p=>!f.profile||String(p.pi)===f.profile);
  const size=q('size').value==='all'?Math.max(1,view.length):+q('size').value||20,pmax=Math.max(0,Math.ceil(view.length/size)-1);pg=Math.max(0,Math.min(pg,pmax));
  q('directory').innerHTML=view.length?directory(m,view.slice(pg*size,(pg+1)*size),ps):'<p>No categories match these filters. Clear filters to restore all activities.</p>';q('page').textContent=view.length?(pg*size+1)+'–'+Math.min(view.length,(pg+1)*size)+' of '+view.length:'0';b('prev').disabled=pg===0;b('next').disabled=pg>=pmax;
  const all=bins(m.start,m.end,q('unit').value||'month'),step=12,bmax=Math.max(0,Math.ceil(all.length/step)-1);bpg=Math.min(bmax,Math.max(0,bpg));periods=all.slice(bpg*step,(bpg+1)*step);
  q('bpage').textContent=periods.length?periods[0].label+' – '+periods.at(-1).label+' ('+(bpg+1)+'/'+(bmax+1)+')':'—';b('bprev').disabled=bpg===0;b('bnext').disabled=bpg===bmax;
  q('heat').innerHTML=heatHTML(m,view,ps,periods,f.house);
 }
 function setModel(value){m=value;q('status').textContent=m.items.length+' unique activities · '+m.counts.timed+' timed · '+m.counts.record+' record-only · '+m.counts.context+' context-only · '+span(m)+' Dubai (end exclusive) · selected instant '+fmt(m.at)+' · '+(m.mode==='full'?'Full strict':'Exploratory anchor');q('houses').innerHTML=houseHTML(m);draw(true);}
 function calculate(life=false){
  const d=reports.find(r=>r.a82?.status==='calculated')?.a82;
  try{let start=Date.parse(q('from').value+'T00:00:00+04:00'),end=Date.parse(q('to').value+'T00:00:00+04:00')+DAY,at=Date.parse(q('at').value+'+04:00'),mode=q('mode').value;
   if(life){tree?.reset();start=Math.min(...reports.filter(r=>r.a82?.status==='calculated').map(r=>r.a82.min));end=Math.max(...reports.filter(r=>r.a82?.status==='calculated').map(r=>r.a82.max));q('from').value=date(start);q('to').value=date(end-1);q('from').disabled=q('to').disabled=false;}
   else if(tree?.mode()==='branch'){const r=tree.value();if(!r)throw Error('Select a Dasha branch.');start=r.start;end=r.end;q('from').value=date(start);q('to').value=date(end-1);}
   if(!F(start)||!F(end)||end<=start||!F(at)||end-start>132*366*DAY)throw Error('Choose a valid range (maximum 132 years) and selected instant.');
   if(m&&m.start===start&&m.end===end&&m.mode===mode){setModel(build(reports,start,end,mode,at,m.reverse));return;}
   q('status').textContent='Calculating all activity intervals…';b('scan').disabled=b('life').disabled=true;
   const run=++timer;setTimeout(()=>{if(!current()||run!==timer||box.isConnected===false)return;try{setModel(build(reports,start,end,mode,at));}catch(e){q('status').textContent=e.message;}finally{b('scan').disabled=b('life').disabled=false;}},0);
  }catch(e){q('status').textContent=e.message;}
 }
 const wbutton=(p,x,e,t)=>'<button type="button" class="a88go a88'+(e.tier==='full'?'full':'anchor')+'" data-a88-inspect="'+E(e.id)+'" data-a88-p="'+p+'" data-a88-i="'+x.i+'" data-a88-at="'+E(t)+'">'+E(m.byId.get(e.id)?.label??e.id)+(e.tier==='full'?' · Full':' · Anchor')+'</button>';
 function drawDrill(){
  if(!drill)return;const rs=windowRows(m,drill.items,drill.bin,drill.pi),size=15,max=Math.max(0,Math.ceil(rs.length/size)-1);wpg=Math.max(0,Math.min(max,wpg));const cut=rs.slice(wpg*size,(wpg+1)*size);
  const rows=cut.map(v=>{const t=(v.start+v.end)/2;if(drill.pi==='joint'){const j=v.j;return [E(span(v)),E(m.profiles[j.p].name+' · '+chain(j.x.w))+'<br>'+v.a.map(e=>wbutton(j.p,j.x,e,t)).join(''),E(m.profiles[j.q].name+' · '+chain(j.y.w))+'<br>'+v.b.map(e=>wbutton(j.q,j.y,e,t)).join(''),E(v.same.map(id=>m.byId.get(id)?.label??id).join('; ')||'Distinct themes')];}return [E(span(v)),E(chain(v.x.w)),v.events.map(e=>wbutton(+drill.pi,v.x,e,t)).join('')];});
  show('drill','<h3>'+E(drill.title)+'</h3><p>'+E(span(drill.bin))+' Dubai · end exclusive. '+rs.length+' exact intersections (clipped to selected range). No event is established by an interval.</p>'+(rs.length?table(drill.pi==='joint'?['Overlap','Profile A','Profile B','Common activities']:['Window','MD / AD / PAD / SD','Inspect activity'],rows):'<p>No matching intervals for the selected themes. This does not establish absence of an event.</p>')+'<div class="a88pager"><button type="button" data-a88-act="wprev" '+(wpg===0?'disabled':'')+'>Previous</button><span>'+ (rs.length?(wpg*size+1)+'–'+Math.min(rs.length,(wpg+1)*size)+' of '+rs.length:0)+'</span><button type="button" data-a88-act="wnext" '+(wpg>=max?'disabled':'')+'>Next</button></div>');
 }
 function download(data,name){const u=URL.createObjectURL(new Blob([data],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
 box.addEventListener('click',ev=>{const el=ev.target.closest('button');if(!el)return;const a=el.dataset;if(a.a88Act==='scan'){calculate();return;}if(a.a88Act==='life'){calculate(true);return;}if(!m)return;
  if(a.a88House){q('house').value=a.a88House;draw(true);q('directory').scrollIntoView?.({block:'start'});}
  if(a.a88Id){show('detail',activityDetail(m,m.byId.get(a.a88Id),{links:!embedded}));q('detail').scrollIntoView?.({block:'nearest'});}
  if(a.a88Bin!==undefined){const bin=periods[+a.a88Bin];if(!bin)return;drill={bin,pi:a.a88P,items:view.filter(e=>e.kind==='timed'&&e.houses.includes(+a.a88H)),title:'H'+a.a88H+' · '+(a.a88P==='joint'?'Profile overlap':m.profiles[+a.a88P].name)+' · '+bin.label};wpg=0;hide('point');drawDrill();q('drill').scrollIntoView?.({block:'nearest'});}
  if(a.a88Windows){drill={bin:{start:m.start,end:m.end},pi:a.a88P,items:[m.byId.get(a.a88Windows)],title:m.byId.get(a.a88Windows).label+' · '+m.profiles[+a.a88P].name};wpg=0;hide('point');drawDrill();q('drill').scrollIntoView?.({block:'nearest'});}
  if(a.a88Inspect){show('point',R().inspect(m.reverse,+a.a88P,+a.a88I,a.a88Inspect,a.a88At===undefined?null:+a.a88At).replace('Shared overlap midpoint','Selected intersection midpoint'));q('point').scrollIntoView?.({block:'nearest'});}
  switch(a.a88Act){case 'prev':pg--;draw();break;case 'next':pg++;draw();break;case 'bprev':bpg--;draw();break;case 'bnext':bpg++;draw();break;case 'wprev':wpg--;drawDrill();break;case 'wnext':wpg++;drawDrill();break;case 'export':download(csv(m),'Agent88_Complete_Activity_Matrix.csv');break;case 'intervalcsv':download(R().csv(m.reverse),'Agent88_Exact_Activity_Intervals.csv');break;}
 });
 box.addEventListener('change',ev=>{if(['profile','house','kind','state','unit','group','activity','size'].some(k=>ev.target===q(k)))draw(true);});
 box.addEventListener('input',ev=>{if(ev.target===q('query'))draw(true);});
 if(model)setModel(model);else{const d=reports.find(r=>r.a82?.status==='calculated')?.a82;try{setModel(build(reports,d.start,d.end,'anchor',initialAt??d.reference));}catch(e){q('status').textContent=e.message;}}
 return {get model(){return m;},draw,calculate,print(){return m?css+'<section class="a88"><h3>Complete activity matrix</h3><p>'+E(span(m))+' Dubai · '+E(m.mode)+' · selected '+E(fmt(m.at))+'</p>'+directory(m,m.items)+'</section>':'';}};
}
function printReport(report){const d=report.a82,m=build([report],d.start,d.end,'anchor',d.reference);return css+'<section class="a88"><p>Complete activity directory · '+E(span(m))+' Dubai · exploratory mode · rule matches only, no forecasts.</p>'+directory(m,m.items)+'</section>';}
root.AGENT88_MATRIX=Object.freeze({HOUSES,EXTRA,catalog,build,filter,houseStats,bins,cell,jointCell,windowRows,directory,heatHTML,activityDetail,csv,frame,bind,printReport});if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT88_MATRIX;
})(typeof window!=='undefined'?window:globalThis);
