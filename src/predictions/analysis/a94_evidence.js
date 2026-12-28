/* Agent94: display authority hierarchy and retrospective comparison, not a new predictive score. */
(function(root){'use strict';
const A=()=>root.AGENT89_SIGNIFICATORS,C=()=>root.AGENT82_EVENT_CASCADE,S=()=>root.AGENT83_SYNCED_EVIDENCE,J=()=>root.AGENT92_KP_SBC,T=()=>root.AGENT93_TIMING,D=()=>root.AGENT94_AUDIT;
const HOUR=3600000,N=Number.isFinite,E=x=>String(x??'Unavailable').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const H=a=>Array.isArray(a)?a.length?a.map(h=>'H'+h).join(', '):'None':'Unavailable';
const fmt=(t,r)=>N(t)?new Date(t+Number(r.offset)*HOUR).toISOString().replace('T',' ').slice(0,23):'Unavailable';
const MODES=['formula','route','anchor'],LEVELS=['AD','PD','SD'];
const MODE={formula:'Agent89 strict formula',route:'Agent82 complete route',anchor:'Agent82 exploratory anchor'};
const VS={1:[1,9],2:[1,2,9],3:[1,3,9],4:[1,4,16,9],5:[1,5,24,9],6:[1,9,10],7:[1,9,10],8:[1,30,9],9:[1,9,20,24],10:[1,10,9,3],11:[1,10,2,5],12:[1,9,20]};
const POLICY='The selected KP pathway is the primary rule gate. Same-instant SBC is descriptive corroboration or conflict, not a mandatory gate or override. D1, divisional, BNN, Jaimini, Varshaphala and Ashtakavarga are separate context, not directional votes. Historical ranks are descriptive only, from an identical sampled comparison, not probabilities or validated future-event accuracy. No forecast is made for record-only legal, medical or financial outcomes.';
const BG={good:['#d1fae5','#065f46'],bad:['#fee2e2','#991b1b'],mix:['#fef3c7','#92400e'],neutral:['#e2e8f0','#334155']};
const badge=(tone,s)=>{const c=BG[tone]??BG.neutral;return '<span class="a94badge" style="background:'+c[0]+';color:'+c[1]+'">'+E(s)+'</span>';};
const tri=x=>x===true?'Met':x===false?'Not met':'Unavailable',contact=x=>x===true?'Core contact':x===false?'No core contact':'Unavailable';
const mark=x=>badge(x===true?'good':x===false?'bad':'neutral',tri(x));
const rowContact=x=>badge('neutral',contact(x));
const pct=x=>N(x)?(100*x).toFixed(1)+'%':'—';
const met=(s)=>['supportive','challenging','mixed','neutral','partial','unavailable'].includes(s)?s:'unavailable';
function verdict(gate,j,mode){
 const state=met(j?.state);let tone='neutral',label,reason;
 if(gate===false){tone='bad';label='Selected KP rule not met';reason=state==='supportive'?'Supportive SBC cannot override the blocked KP pathway.':state==='challenging'?'Challenging SBC also observed; this is not a predicted negative event.':'Secondary contact does not establish a missing natal or period rule.';}
 else if(gate!==true){label='Primary evidence unavailable';reason='No event rule result can be established; missing data is not negative evidence.';}
 else if(state==='supportive'){tone='good';label='KP rule + supportive SBC';reason='The selected rule matches and supportive active mapped Vedha is observed at this point. Not a confirmed event.';}
 else if(state==='challenging'){tone='mix';label='KP match with challenging SBC';reason='Directional SBC context conflicts with the selected KP match. Do not promote or cancel the KP rule.';}
 else if(state==='mixed'){tone='mix';label='KP match with mixed SBC';reason='Both supportive and challenging active Vedha are present; no net score.';}
 else if(state==='neutral'){label='KP match · no active mapped Vedha';reason='Neutral contact is not evidence against the event.';}
 else{label='KP match · SBC unconfirmed';reason='Missing or incomplete SBC data is not opposition and is not a supportive confirmation.';}
 if(mode==='anchor'){label='Exploratory · '+label;if(tone==='good')tone='mix';reason='Cusp-anchor pathway only; not a complete natal promise. '+reason;}
 return {label,tone,reason,state,gate,conflict:gate===true&&['challenging','mixed'].includes(state)};
}
function catalog(r,mode){
 if(mode==='formula')return A().catalog(r).filter(x=>x.kind==='timed').map(f=>({id:f.id,label:f.label,source:f.source,required:f.required,cusps:f.cusps,f}));
 return (r.a82?.compiled??[]).filter(c=>!c.recordOnly).map(c=>({id:'route:'+c.route.id,label:c.route.label,required:c.route.core,cusps:[c.route.cusp],source:c.route.source,c}));
}
function pointAt(r,t,w,live){
 const p=T()?.prepared(r).find(q=>q.at===t)??S()?.get(r.a82.evidence,t,live);
 return p?.at===t&&w&&['md','ad','pd','sd'].every(k=>p.period?.[k]===w[k])?p:null;
}
function calculate(r,t,mode='route',level='SD',live=false){
 if(r?.a82?.status!=='calculated'||r?.a89?.status!=='calculated'||!N(t)||!MODES.includes(mode)||!LEVELS.includes(level))return {error:'Complete KP data and valid selected date required.'};
 const w=C().active(r.a82.tree,t);if(!w)return {error:'Selected time is outside the calculated Dasha tree or in an unavailable interval.'};
 const pt=pointAt(r,t,w,live),idx={AD:2,PD:3,SD:4}[level],ff=mode==='formula'?J().calculate(r,t,level,false):null;
 const all=catalog(r,mode).map(item=>{
  let n,gates,raw=null,gate,detail;
  if(mode==='formula'){
   const z=ff?.all?.find(q=>q.f.id===item.id);n=z?.n;gates=[n?.full??null,z?.ad??null,z?.pd??null,z?.sd??null];gate=gates[idx-1];detail=n?.cis?.map(c=>'H'+c.house+' CSL '+c.csl+' → '+H(c.combined)+'; missing '+H(c.missing)).join(' · ')??'Unavailable';
  }else{
   n=item.c.natal;const z=C().evaluate(item.c,w,mode==='route'?'full':'anchor');gates=z.gates;raw=z.raw;gate=gates[idx];detail='H'+n.cusp+' CSL '+n.csl+' → '+H(n.base)+'; missing '+H(n.missing);
  }
  const sbc=J().classify(gate,pt?.sbc??null,item.required),v=verdict(gate,sbc,mode);
  return {...item,n,gates,raw,gate,detail,sbc,v};
 });
 const bounds=level==='AD'?[w.adStart,w.adEnd]:level==='PD'?[w.pdStart,w.pdEnd]:[Math.max(w.sdStart,w.pdStart,r.a82.min),Math.min(w.sdEnd,w.pdEnd,r.a82.max)];
 return {r,t,pt,w,mode,level,bounds,all};
}
function context(x,y){
 if(!x?.w)return [];
 const existing=x.r.a82.compiled.find(c=>!c.recordOnly&&'route:'+c.route.id===y.id);
 const cs=existing?[existing]:y.cusps.map(h=>({route:{id:y.id,cusp:h,core:y.required,vargas:VS[h]??[1,9]}}));
 return cs.map(c=>({h:c.route.cusp,mapped:!existing,v:S().evidence(x.r.a82.evidence,x.pt,c,x.w,x.t)}));
}
const table=(headers,rows)=>'<div class="a94scroll"><table><thead><tr>'+headers.map(h=>'<th>'+E(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
function compact(gate,j,mode){const v=verdict(gate,j,mode);return '<div class="a94verdict" style="padding:10px;border-left:4px solid '+(BG[v.tone]??BG.neutral)[1]+'">'+badge(v.tone,v.label)+'<p>'+E(v.reason)+'</p></div>';}
function sameRule(a,b){const same=(x,y)=>Array.isArray(x)&&Array.isArray(y)&&JSON.stringify([...x].sort((a,b)=>a-b))===JSON.stringify([...y].sort((a,b)=>a-b));return !!a&&!!b&&a.cusp===b.cusp&&same(a.core,b.core)&&same(a.signature,b.signature)&&same(a.vargas,b.vargas);}
function routeStatus(x,y){const a=D(),c=x.r.a82.compiled.find(c=>!c.recordOnly&&'route:'+c.route.id===y.id);if(!c)return 'No identical archived event route. Historical scores cannot be transferred to this source formula.';const m=a?.byRoute?.[c.route.id];if(!m||!sameRule(m.rule,c.route))return 'No identical archived route specification; ranking withheld.';if(x.mode==='formula')return 'Archived A82 route specification matches, but Agent89 gates are different. Do not transfer historical A82 performance to this formula.';return 'Archived A82 route specification matches. '+m.rankStatus;}
function detail(x,y){
 if(!y)return '<p>Select an activity to inspect.</p>';
 const v=y.v,j=y.sbc,labels=x.mode==='formula'?['Natal','AD (incl. MD)','PD','SD']:['Natal','MD','AD','PD','SD'];
 let html='<h3>'+E(y.label)+'</h3>'+compact(y.gate,j,x.mode)+'<p><strong>Selected KP interval:</strong> '+E(fmt(x.bounds[0],x.r)+' → '+fmt(x.bounds[1],x.r))+' (end exclusive); '+E(x.level)+'. Only the selected observation has SBC verification.</p><p>'+E('Required '+H(y.required)+' · '+y.detail+' · '+y.source)+'</p>'+table(['Primary KP gate','Cumulative status'],labels.map((l,i)=>[E(l),mark(y.gates[i])]));
 html+='<h4>Secondary · SBC directional evidence</h4><p>'+E(x.pt?j.positive+' supportive / '+j.negative+' challenging active mapped Vedha. '+(j.complete?'Complete SBC snapshot.':'Incomplete SBC: do not interpret as absence.'):'No exact SBC point. No nearby sample was substituted.')+'</p>'+(j.gaps.length?'<p>'+E(j.gaps.join('; '))+'</p>':'')+table(['Planet','Birth anchor / direction','Nature / Dasha','Mapped houses'],j.rows.map(z=>[E(z.planet),E(z.target+' / '+z.direction),badge(z.nature==='supportive'?'good':z.nature==='challenging'?'bad':'neutral',z.nature)+' '+E(z.dasha),E(H(z.mapped))]));
 html+='<h4>Other evidence · contact only, not favorable/unfavorable votes</h4>';
 for(const a of context(x,y)){
  const q=a.v;if(!q){html+='<p>Focal H'+a.h+' context unavailable.</p>';continue;}
  const d1=q.d1?.[0]?.double??null,div=q.divs&&q.divs.length?q.divs.some(z=>z.double):null,bnn=q.bnn?.contacts==null?null:q.bnn.contacts.some(z=>['Jupiter','Saturn'].includes(z.g)&&z.relation==='Same sign'),kar=q.jaimini?.kar?.tie?null:q.jaimini?.kar?.d9??null;
  html+='<p><strong>Focal H'+a.h+'</strong>'+E(a.mapped?' · symbolic per-cusp mapping':' · existing event route')+'</p>'+table(['Method / defined screen','Contact state','Evidence at selected instant'],[
   ['Parashari-style D1 · Jupiter/Saturn common core',rowContact(d1),E(q.d1?.map(z=>z.g+': '+H(z.lagna)).join(' · ')??'Unavailable')],
   ['Divisional · Jupiter/Saturn occupation in topical varga',rowContact(div),E(q.divs?.map(z=>'D'+z.d+': '+(z.rows.filter(g=>g.supported).map(g=>g.g+' H'+g.h).join(', ')||'No slow contact')).join(' · ')??'Unavailable')],
   ['BNN · Jupiter/Saturn same-sign focal graha',rowContact(bnn),E(q.bnn?.contacts?.filter(z=>['Jupiter','Saturn'].includes(z.g)&&z.relation==='Same sign').map(z=>z.g+' → '+z.h).join(' · ')??'Unavailable')+'<small>Dasha chain: '+E(q.bnn?.lords?.filter(z=>z.hit).map(z=>z.level+' '+z.lord).join(' / ')??'Unavailable')+'</small>'],
   ['Jaimini · AD D9 from Karakamsha',rowContact(kar),E(q.jaimini?.kar?'AK '+q.jaimini.kar.ak+' · AD '+q.jaimini.kar.ad+(q.jaimini.kar.tie?' · karaka tie; abstain':''):'Unavailable')+'<small>'+E(q.jaimini?.chara?'Chara '+q.jaimini.chara.sign+' '+H(q.jaimini.chara.contact):'Chara unavailable')+'</small>'],
   ['Varshaphala / Mudda',badge('neutral','Context only'),E(q.annual?.rows?.map(z=>z.role+' '+z.lord+' H'+z.house+' '+contact(z.hit)).join(' · ')??'Unavailable')],
   ['Ashtakavarga',badge('neutral','Raw bindus'),E(q.av?.core?.map(a=>'H'+a.h+': '+a.sav).join(' · ')??'Unavailable')],
   ['Missing evidence',badge('neutral','Check coverage'),E(q.missing?.join(' · ')||'None flagged')]
  ]);
 }
 html+='<h4>Historical transfer check</h4><p>'+E(routeStatus(x,y))+'</p>';return html;
}
function pairsHTML(s){return table(['KP pathway','Scope','Paired known / total','KP alone','KP + SBC','Lost matches','Gained'],['full','anchor'].flatMap(k=>s.pairs[k].filter(p=>p.n).map(p=>[E(k==='full'?'Complete cascade':'Exploratory anchor'),E(p.scope),E(p.paired+' / '+p.n),E(p.base),E(p.filtered),E(p.lost),E(p.gained)])));}
const ratio=x=>x.n?x.hit+' / '+x.known+(x.known<x.n?' ('+(x.n-x.known)+' unknown)':''):'—';
function historical(which='all'){
 const a=D();if(!a)return '<p>Historical benchmark data unavailable.</p>';const s=which==='all'?a.archive:which==='pilot'?a.pilot:a.byRoute[which];if(!s)return '<p>No archived sample for this activity. No rank inferred.</p>';
 const title=which==='all'?'Previously inspected event archive':which==='pilot'?'Five-person marriage date-window pilot':s.rule?.label??which,ranked=s.ranking?.length>0;
 const ranks=new Map();let prev=null,rank=0;(s.ranking??[]).forEach((z,i)=>{if(prev===null||Math.abs(z.balanced-prev)>1e-12){rank=i+1;prev=z.balanced;}ranks.set(z.key,{...z,rank});});
 const keys=ranked?s.ranking.map(z=>z.key):Object.keys(a.methods);
 return '<h3>'+E(title)+'</h3><p>'+s.rows+' record/day rows · '+s.people+' people · '+s.unavailable+' unavailable rows. '+E(s.rankStatus)+'</p>'+
 table(['Defined screen','Recorded event days selected','Documented controls selected','Unverified comparison dates selected',ranked?'Descriptive common-subset balanced accuracy / rank':'Ranking'],keys.map(k=>{const m=s.methods[k],z=ranks.get(k);return [E(a.methods[k]),E(ratio(m.event)),E(ratio(m.control)),E(ratio(m.comparison)),z?E(pct(z.balanced)+' · #'+z.rank):'Withheld'];}))+
 (ranked?'<p>Common complete subset: '+s.common.p+' event rows and '+s.common.n+' scoped control rows. Balanced accuracy = mean of event selection and control rejection rates; Always/Never included as references. No independent validation or production promotion.</p>':'')+
 '<h4>Paired KP vs KP + SBC</h4>'+pairsHTML(s)+'<p>Both evaluated at identical instants. Added SBC cannot gain a match over KP alone. The archived exploratory KP gate retained 2 of 10 event matches after SBC support filtering, while retaining its one scoped control match. The filter is not promoted to a production requirement.</p><p><small>'+E(a.policy)+'</small></p>';
}
const css='<style>.a94controls{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end}.a94controls label{display:flex;flex-direction:column;font-size:12px;gap:4px}.a94controls select{max-width:300px}.a94scroll{overflow:auto;margin:10px 0;max-width:100%}.a94scroll table{width:100%;border-collapse:collapse;font-size:13px}.a94scroll th,.a94scroll td{padding:8px;text-align:left;border-bottom:1px solid #cbd5e1;vertical-align:top}.a94scroll th{background:#e8eef7;color:#152c4a}.a94scroll small{display:block;margin-top:4px}.a94badge{display:inline-block;padding:4px 8px;font-size:12px;border-radius:6px;font-weight:650}.a94verdict p{margin:5px 0}.a94panel{border:1px solid #bbc7d8;border-radius:8px;margin:12px 0;padding:12px}.a94note{color:#475569;font-size:12px}.a94head{display:flex;flex-wrap:wrap;gap:6px}</style>';
function printReport(r){return '<p>'+E(POLICY)+'</p>'+historical('all');}
function frame(r){
 if(!r?.a82?.tree||r.a89?.status!=='calculated')return '<p>Complete KP chart required.</p>';
 const pts=[...new Set([r.reference,...(T()?.prepared(r)??[]).map(q=>q.at)])].filter(N).sort((a,b)=>a-b);
 const a=D(),audits=[['all','All archived records (not ranked)'],['pilot','Marriage window pilot (not ranked)'],...Object.entries(a?.byRoute??{}).map(([k,q])=>[k,q.rule?.label??k])];
 return '<div data-a94-root>'+css+'<p>'+E(POLICY)+'</p><div class="a94controls"><label>KP pathway<select data-a94="mode">'+MODES.map(k=>'<option value="'+k+'" '+(k==='route'?'selected':'')+'>'+E(MODE[k])+'</option>').join('')+'</select></label><label>Resolution<select data-a94="level">'+LEVELS.map(k=>'<option '+(k==='SD'?'selected':'')+'>'+k+'</option>').join('')+'</select></label><label>Exact prepared time<select data-a94="point">'+pts.map(t=>'<option value="'+t+'" '+(t===r.reference?'selected':'')+'>'+E(fmt(t,r))+'</option>').join('')+'</select></label><label>Custom profile-local time<input type="datetime-local" step="0.001" data-a94="custom"></label><button type="button" data-a94="run">Compare evidence</button></div><p class="a94note">Profile UTC offset '+E(r.offset)+' · '+E(T()?.hasLive(r)?'Custom exact times supported by live ephemeris.':'Standalone: only exact prepared observations have transit context.')+'</p><div data-a94="summary"></div><div class="a94controls"><label>Activity<select data-a94="activity"></select></label><label>Show activity matrix<select data-a94="filter"><option value="all">All timed activities</option><option value="pass">KP gate met</option><option value="conflict">KP match / SBC conflict</option><option value="blocked">KP gate not met</option></select></label></div><div data-a94="detail" class="a94panel"></div><details><summary>All selected activity results</summary><div data-a94="rows"></div></details><div class="a94panel"><h3>Historical comparison · separate from the native chart</h3><label>Benchmark cohort / archived event <select data-a94="audit">'+audits.map(([k,l])=>'<option value="'+E(k)+'">'+E(l)+'</option>').join('')+'</select></label><div data-a94="historical"></div></div></div>';
}
function bind(host,r){
 const box=host.querySelector('[data-a94-root]');if(!box)return;const q=k=>box.querySelector('[data-a94="'+k+'"]');let x=null,chosen=null;
 function history(){q('historical').innerHTML=historical(q('audit').value);}
 function select(){chosen=x?.all?.find(z=>z.id===q('activity').value)??null;q('detail').innerHTML=detail(x,chosen);}
 function rows(){const f=q('filter').value;const a=x?.all?.filter(y=>f==='all'||f==='pass'&&y.gate===true||f==='blocked'&&y.gate===false||f==='conflict'&&y.v.conflict)??[];q('rows').innerHTML=table(['Activity / houses','Primary gate','Joint interpretation'],a.map(y=>['<button type="button" data-a94-item="'+E(y.id)+'">'+E(y.label)+'</button><small>'+E(H(y.required))+'</small>',mark(y.gate),badge(y.v.tone,y.v.label)]));}
 function run(){
  const custom=q('custom').value,t=custom?Date.parse(custom+'Z')-r.offset*HOUR:Number(q('point').value),mode=q('mode').value,level=q('level').value;
  try{x=calculate(r,t,mode,level,true);}catch(err){x={error:String(err.message||err)};}
  if(x.error){q('summary').innerHTML='<p>'+E(x.error)+'</p>';q('detail').innerHTML='';q('rows').innerHTML='';q('activity').innerHTML='';return;}
  const a=x.all,pass=a.filter(y=>y.gate===true),conflict=pass.filter(y=>y.v.conflict),support=pass.filter(y=>y.sbc.state==='supportive'),unknown=a.filter(y=>y.gate==null);
  q('summary').innerHTML='<p><strong>'+E(fmt(x.t,r)+' · '+[x.w.md,x.w.ad,x.w.pd,x.w.sd].join(' / '))+'</strong> · '+E(MODE[x.mode])+' · '+E(x.level)+'</p><div class="a94head">'+badge('neutral',pass.length+' / '+a.length+' primary gates met')+badge(mode==='anchor'?'mix':'good',support.length+' with supportive SBC')+badge('mix',conflict.length+' SBC conflicts/mixed')+badge('neutral',unknown.length+' unknown KP gates')+'</div>'+(x.pt?'':'<p>No exact transit observation. Static context remains separate; missing SBC is not negative evidence.</p>');
  const old=chosen?.id;q('activity').innerHTML=a.map(y=>'<option value="'+E(y.id)+'">'+E(y.label+(y.gate===true?' · rule met':''))+'</option>').join('');q('activity').value=a.some(y=>y.id===old)?old:(pass[0]?.id??a[0]?.id??'');select();rows();
 }
 q('run').onclick=run;q('mode').addEventListener('change',run);q('level').addEventListener('change',run);q('point').addEventListener('change',()=>{q('custom').value='';run();});q('activity').addEventListener('change',select);q('filter').addEventListener('change',rows);q('audit').addEventListener('change',history);
 box.addEventListener('click',ev=>{const b=ev.target.closest('[data-a94-item]');if(b){q('activity').value=b.dataset.a94Item;select();q('detail').scrollIntoView?.({block:'nearest'});}});
 run();history();return {print:()=>q('summary').innerHTML+q('detail').innerHTML+q('historical').innerHTML};
}
root.AGENT94_EVIDENCE=Object.freeze({POLICY,verdict,compact,calculate,context,sameRule,detail,historical,frame,bind,printReport});
})(typeof window!=='undefined'?window:globalThis);
