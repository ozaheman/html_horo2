/* Agent92 — exact-instant joint KP/SBC screen. No new event probabilities or gates. */
(function(root){'use strict';
const A=()=>root.AGENT89_SIGNIFICATORS,C=()=>root.AGENT82_EVENT_CASCADE,S=()=>root.AGENT83_SYNCED_EVIDENCE;
const E=x=>String(x??'Unavailable').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const H=a=>Array.isArray(a)?a.length?a.map(h=>'H'+h).join(', '):'None':'Unavailable';
const valid=a=>Array.isArray(a)&&a.length>0&&a.every(h=>Number.isInteger(h)&&h>=1&&h<=12);
const fmt=(t,r)=>Number.isFinite(t)?new Date(t+Number(r.offset)*3600000).toISOString().slice(0,23).replace('T',' '):'Unavailable';
const POLICY='This screen uses the strict Agent89 source-specific natal CSL + Dasha rules; the original A82 route and alternate screens remain separate. KP determines whether the selected natal and Dasha rule gates pass. SBC adds same-instant, mapped natal-anchor Vedha context using the existing Rau motion/nature convention and MD/AD/PD activation (not SD). It does not change KP gates. Counts are unique Vedha contacts, not independent votes or probabilities. No continuous-window conclusion or guaranteed outcome.';
function classify(kp,sbc,required){
 const rows=[],seen=new Set();
 if(valid(required)&&Array.isArray(sbc?.rows))for(const x of sbc.rows){
  const houses=Array.isArray(x.houses)?x.houses.filter(h=>required.includes(h)):[];
  if(!houses.length)continue;
  const key=x.id??[x.planet,x.target,x.direction,x.nature].join('|');
  if(seen.has(key))continue;seen.add(key);rows.push({...x,mapped:houses});
 }
 const active=rows.filter(x=>x.dasha==='active'),positive=active.filter(x=>x.nature==='supportive').length,negative=active.filter(x=>x.nature==='challenging').length;
 const unknown=active.length-positive-negative;
 const gaps=Array.isArray(sbc?.gaps)?sbc.gaps:[],complete=!!(valid(required)&&Array.isArray(sbc?.rows)&&sbc.status==='calculated'&&!gaps.length&&!unknown);
 const state=!sbc||!Array.isArray(sbc.rows)||!valid(required)?'unavailable':!complete?'partial':positive&&negative?'mixed':negative?'challenging':positive?'supportive':'neutral';
 const sbcLabel={unavailable:'SBC unavailable',partial:'SBC incomplete',mixed:'SBC mixed',challenging:'SBC challenging',supportive:'SBC supportive',neutral:'No active mapped Vedha'}[state];
 const label=kp===true?'KP passes · '+sbcLabel:kp===false?'KP blocked · '+sbcLabel:'KP unknown · '+sbcLabel;
 const tone=kp===false?'bad':kp!==true?'neutral':state==='supportive'?'good':state==='challenging'?'bad':['mixed','partial'].includes(state)?'mix':'neutral';
 return {kp,state,label,tone,positive,negative,unknown,rows,active,complete,gaps};
}
const badge=(tone,s)=>'<span class="a92badge" style="display:inline-block;padding:4px 8px;border-radius:6px;background:'+({good:'#d1fae5',bad:'#fee2e2',mix:'#fef3c7',neutral:'#e2e8f0'}[tone]??'#e2e8f0')+';color:'+({good:'#065f46',bad:'#991b1b',mix:'#92400e',neutral:'#334155'}[tone]??'#334155')+';font-size:12px;font-weight:650">'+E(s)+'</span>';
function jointHTML(kp,sbc,required){const v=classify(kp,sbc,required);return badge(v.tone,v.label)+'<small style="display:block">'+v.positive+' supportive / '+v.negative+' challenging active Vedhas'+(v.state==='unavailable'?' (not evaluated)':v.state==='partial'?' (partial observations only)':'')+'</small>';}
function calculate(r,t,level='SD',live=false){
 if(!['AD','PD','SD'].includes(level)||!Number.isFinite(t)||r?.a89?.status!=='calculated'||r?.a82?.status!=='calculated')return {error:'KP or selected instant unavailable.'};
 const w=C()?.active(r.a82.tree,t);if(!w)return {error:'Selected instant is outside the calculated Dasha tree.'};
 const win=A().ads(r.a82.tree,t,t+1).find(x=>x.md===w.md&&x.ad===w.ad);
 if(!win)return {error:'No exact AD at this instant.'};
 // Retain the complete raw AD's boundaries when refining: an SD tree must not be re-anchored at the selected point.
 win.start=win.rawStart;win.end=win.rawEnd;
 const pt=S()?.get(r.a82.evidence,t,live),sbc=pt?.sbc??null;
 const all=A().catalog(r).filter(f=>f.kind==='timed').map(f=>{
  const n=A().natal(r.a89,f),z=A().evaluateAD(r.a89,f,n,win),ad=!!(z.strict||z.distributed);
  const p=ad?A().refine(r.a89,f,n,win).find(x=>x.start<=t&&t<x.end):null;
  const sd=p?.sd?.find(x=>x.start<=t&&t<x.end);
  const pd=ad?(p?!!p.pass:null):false, fine=pd===true?(sd?!!sd.pass:null):pd;
  const gate=level==='AD'?ad:level==='PD'?pd:fine;
  const j=classify(gate,sbc,f.required);
  return {f,n,z,ad,pd,sd:fine,j};
 });
 return {t,level,w,pt,all};
}
const table=(heads,rows)=>'<div style="overflow:auto;max-width:100%;margin:10px 0"><table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr>'+heads.map(h=>'<th style="text-align:left;background:#e8eef7;color:#152c4a;padding:8px">'+E(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td style="vertical-align:top;padding:8px;border-bottom:1px solid #cbd5e1">'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const mark=x=>badge(x===true?'good':x===false?'bad':'neutral',x===true?'Pass':x===false?'Not met':'Unknown');
function resultHTML(x,r,filter='all'){
 if(x.error)return '<p>'+E(x.error)+'</p>';
 const pass=x.all.filter(y=>y.j.kp===true),sup=pass.filter(y=>y.j.state==='supportive'),caution=pass.filter(y=>['challenging','mixed'].includes(y.j.state));
 const rows=x.all.filter(y=>filter==='all'||filter==='pass'&&y.j.kp===true||filter==='caution'&&['challenging','mixed'].includes(y.j.state)||filter==='blocked'&&y.j.kp===false).sort((a,b)=>Number(b.j.kp===true)-Number(a.j.kp===true));
 return '<p><strong>'+E(fmt(x.t,r))+'</strong> · UTC'+(r.offset>=0?'+':'')+E(r.offset)+' · '+E([x.w.md,x.w.ad,x.w.pd,x.w.sd].join(' / '))+' · '+(x.pt?'Exact transit sample':'No exact sample; SBC not evaluated')+'</p><p>'+badge('good',sup.length+' KP pass + SBC support')+' '+badge('mix',caution.length+' KP pass + SBC caution/mixed')+' '+badge('neutral',pass.length+' / '+x.all.length+' KP gates pass at '+x.level)+' '+badge('neutral',rows.length+' visible formulas')+' '+badge('neutral',x.all.filter(y=>y.j.kp===false&&y.j.state==='supportive').length+' SBC supportive but KP blocked')+'</p>'+table(['Activity / formula','Required houses & natal CSL','AD / PD / SD','Joint result','SBC evidence'],rows.map(y=>[E(y.f.label)+'<small style="display:block">'+E(y.f.source)+'</small>',E(H(y.f.required))+'<details><summary>Natal CSL '+(y.n.full?'met':'not met')+'</summary>'+y.n.cis.map(c=>'<div>H'+E(c.house)+' '+E(c.csl)+' → '+E(H(c.combined))+'; missing '+E(H(c.missing))+'</div>').join('')+'</details>',mark(y.ad)+' '+mark(y.pd)+' '+mark(y.sd),badge(y.j.tone,y.j.label),'<details><summary>'+E(y.j.state==='unavailable'?'Not evaluated':y.j.positive+' supportive / '+y.j.negative+' challenging')+'</summary>'+(y.j.gaps.length?'<p>'+E(y.j.gaps.join('; '))+'</p>':'')+(!y.j.rows.length?'<p>'+E(y.j.state==='unavailable'?'Unavailable':'No mapped contacts at this point')+'</p>':table(['Planet','Target / direction','Nature / activation','Matched houses'],y.j.rows.map(z=>[E(z.planet),E(z.target+' / '+z.direction),badge(z.nature==='supportive'?'good':z.nature==='challenging'?'bad':'neutral',z.nature)+' '+E(z.dasha),E(H(z.mapped))])))+'</details>']));
}
function printReport(r){return '<p>'+E(POLICY)+'</p>'+resultHTML(calculate(r,r.reference,'SD',false),r);}
function frame(r){
 if(r?.a89?.status!=='calculated'||r?.a82?.status!=='calculated')return '<p>KP or timing tree unavailable.</p>';
 const points=Object.values(r.a82.evidence?.prepared??{}).map(x=>x.at).filter(Number.isFinite).sort((a,b)=>a-b);
 const opts=[...new Set([r.reference,...points])].filter(Number.isFinite);
 return '<div data-a92-root><p>'+E(POLICY)+'</p><div style="display:flex;flex-wrap:wrap;align-items:end;gap:10px"><label>Exact prepared time<select style="display:block;max-width:280px" data-a92="point">'+opts.map(t=>'<option value="'+t+'">'+E(fmt(t,r))+'</option>').join('')+'</select></label><label>Custom local time<input style="display:block" type="datetime-local" step="0.001" data-a92="custom"></label><label>KP resolution<select style="display:block" data-a92="level"><option>AD</option><option>PD</option><option selected>SD</option></select></label><label>Show<select style="display:block" data-a92="filter"><option value="all">All timed activities</option><option value="pass">KP passes</option><option value="caution">SBC caution / mixed</option><option value="blocked">KP blocked</option></select></label><button type="button" data-a92="run">Compare selected instant</button></div><p><small>Custom times require live ephemeris in the full app unless the exact instant is already prepared. The standalone has sampled dates only. Time shown in profile UTC offset.</small></p><div data-a92="result"></div></div>';
}
function bind(host,r){
 const b=host.querySelector('[data-a92-root]');if(!b)return;const q=k=>b.querySelector('[data-a92="'+k+'"]');let x=null;
 function paint(){q('result').innerHTML=resultHTML(x,r,q('filter').value);}
 function run(){const c=q('custom').value,t=c?Date.parse(c+'Z')-Number(r.offset)*3600000:Number(q('point').value);x=calculate(r,t,q('level').value,true);paint();}
 q('point').addEventListener('change',()=>{q('custom').value='';run();});q('level').addEventListener('change',run);q('filter').addEventListener('change',paint);q('run').onclick=run;run();return {print:()=>'<p>'+E(POLICY)+'</p>'+resultHTML(x,r,q('filter').value)};
}
root.AGENT92_KP_SBC=Object.freeze({classify,jointHTML,calculate,printReport,frame,bind,POLICY});
})(typeof window!=='undefined'?window:globalThis);
