'use strict';
(function(root){
 const esc=x=>String(x??'Unavailable').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),H=Array.from({length:12},(_,i)=>i+1),unique=x=>[...new Set(x)],own=(o,k)=>o!=null&&Object.prototype.hasOwnProperty.call(o,k),safe=/^[A-Za-z0-9_]+(?:\.[A-Za-z0-9_]+)*$/;
 function read(o,path){if(typeof path!=='string'||!safe.test(path))return null;for(const k of path.split('.')){if(['__proto__','prototype','constructor'].includes(k)||!own(o,k))return null;o=o[k];}return o??null;}
 function check(c,f,trace){
  if(!c||typeof c!=='object')throw Error('Invalid condition');
  if(c.all||c.any){
   const nodes=c.all||c.any;if(!Array.isArray(nodes)||!nodes.length)throw Error('Empty rule group');
   const v=nodes.map(n=>check(n,f,trace));return c.all?(v.includes(false)?false:v.includes(null)?null:true):(v.includes(true)?true:v.includes(null)?null:false);
  }
  if(c.not){const result=check(c.not,f,trace);return result===null?null:!result;}
  const actual=read(f,c.fact);let result=null;
  if(!['eq','in'].includes(c.op)||!safe.test(c.fact)||c.fact.split('.').some(k=>['__proto__','constructor','prototype'].includes(k)))throw Error('Invalid fact path/operator');
  if(c.op==='in'&&!Array.isArray(c.value))throw Error('in requires array');
  if(actual!==null)result=c.op==='eq'?actual===c.value:c.value.includes(actual);
  trace.push({fact:c.fact,op:c.op,expected:c.value,actual,result});return result;
 }
 function validate(reg){
  if(!reg||!Array.isArray(reg.rules)||!reg.sources)throw Error('Missing registry');
  const ids=new Set();
  for(const r of reg.rules){if(typeof r.id!=='string'||ids.has(r.id)||!own(reg.sources,r.source)||!Number.isInteger(r.weight)||Math.abs(r.weight)>2||typeof r.title!=='string'||typeof r.text!=='string')throw Error('Invalid rule '+r.id);ids.add(r.id);check(r.condition,{},[]);}
  for(const r of reg.rules)if(r.mitigates&&!ids.has(r.mitigates))throw Error('Unknown mitigation target');
  return true;
 }
 function evaluate(natal,options={}){
  const facts=root.SHASTRA_CHART_FACTS.normalize(natal,options);if(facts.status==='unavailable')return facts;
  const registry=options.registry??root.SHASTRA_RULES;validate(registry);
  const reference=options.reference,periods=(options.dasha||[]).filter(d=>Number.isFinite(reference)&&Number.isFinite(d.start)&&Number.isFinite(d.end)&&d.start<=reference&&reference<d.end);
  const rows=registry.rules.map(r=>{
   const trace=[],result=check(r.condition,facts,trace),p=r.target?.planet||facts.houses[r.target?.lordOf]?.lord,participants=unique(r.participants??(p?[p]:[])),targets=unique([...(r.target?.houses??[]),...(r.target?.planet&&!r.target?.houses?[facts.planets[p]?.house,...(facts.planets[p]?.owners??[])]:[])]).filter(h=>H.includes(h)),active=periods.filter(d=>participants.includes(d.lord)).map(d=>d.level+' '+d.lord);
   return {...r,sourceInfo:registry.sources[r.source],status:result===true?'matched':result===false?'unmatched':'incomplete',trace,houses:targets,participants,active,activation:periods.length?(active.length?'active participant':'no active participant'):'timing unavailable',effective:result===true?r.weight:0};
  });
  const matched=rows.filter(r=>r.status==='matched'),mitigated=new Set();
  for(const r of matched.filter(r=>r.mitigates)){const target=matched.find(x=>x.id===r.mitigates);if(target&&target.effective<0&&!mitigated.has(target.id)){target.effective=Math.min(-1,target.effective+1);target.mitigation=r.id;mitigated.add(target.id);}}
  // Structural yoga and its basic dignity factor are displayed, but do not double-weight the same dignity.
  for(const r of matched.filter(r=>r.id.startsWith('MAHAPURUSHA_'))){const base=matched.find(x=>x.id==='DIGNITY_GOOD_'+r.target.planet);if(base){r.effective=0;r.scoreNote='Dignity already counted; yoga retained as separate evidence.';}}
  const houses=H.map(h=>{
   const m=matched.filter(r=>r.houses.includes(h)),pending=rows.filter(r=>r.status==='incomplete'&&r.weight!==0&&r.houses.includes(h)),positive=m.reduce((s,r)=>s+Math.max(0,r.effective),0),negative=m.reduce((s,r)=>s+Math.min(0,r.effective),0),tone=positive&&negative?'mixed':positive?'supportive':negative?'challenging':pending.length?'undetermined':'neutral';
   return {house:h,lord:facts.houses[h].lord,lordHouse:facts.houses[h].lordHouse,positive,negative,net:positive+negative,tone,matched:m.map(r=>r.id),incomplete:pending.map(r=>r.id)};
  });
  return {status:facts.status,version:registry.version,facts,reference,periods,counts:{total:rows.length,matched:matched.length,incomplete:rows.filter(r=>r.status==='incomplete').length,unmatched:rows.filter(r=>r.status==='unmatched').length},houses,rows,fullShadbala:'Unavailable; no strength threshold inferred'};
 }
 const toneName={supportive:'Supportive',challenging:'Challenging',mixed:'Mixed',neutral:'Context',undetermined:'Incomplete'};
 const badge=(tone,label)=>'<span class="la-badge" data-la-tone="'+tone+'">'+esc(label??toneName[tone])+'</span>';
 function render(r){
  if(!r?.rows)return '<section class="la-report"><h3>Shastra inference</h3><p>'+esc(r?.reason||'Unavailable')+'</p></section>';
  const byID=Object.fromEntries(r.rows.map(x=>[x.id,x])),card=x=>'<details class="la-domain"><summary><b>'+esc(x.title)+'</b> '+badge(x.status==='incomplete'?'undetermined':x.effective>0?'supportive':x.effective<0?'challenging':'neutral',x.status+' · '+(x.effective>0?'+':'')+x.effective)+'</summary><p>'+esc(x.text)+'</p><p><b>Source:</b> '+esc(x.sourceInfo.label)+' ('+esc(x.sourceInfo.kind)+') · '+esc(x.referenceCheck?'Independent library condition cross-check':'')+'</p><p>'+esc(x.activation)+' '+esc(x.active.join(', '))+' · '+esc(x.scoreNote||x.mitigation||'Original weight '+x.weight)+'</p><div class="la-table-wrap"><table><thead><tr><th>Fact</th><th>Observed</th><th>Required</th><th>Check</th></tr></thead><tbody>'+x.trace.map(t=>'<tr><td>'+esc(t.fact)+'</td><td>'+esc(t.actual)+'</td><td>'+esc(t.op+' '+JSON.stringify(t.expected))+'</td><td>'+badge(t.result===null?'undetermined':t.result?'supportive':'neutral',t.result===null?'Unknown':t.result?'Pass':'No match')+'</td></tr>').join('')+'</tbody></table></div></details>';
  return '<section class="la-report la-phala"><h2>Shastra rule inference · BPHS &amp; Phaladeepika</h2><p>'+r.counts.total+' rules · '+r.counts.matched+' matched · '+r.counts.incomplete+' incomplete · '+r.counts.unmatched+' unmatched. Whole-sign D1. Scores are app-defined evidence units, not outcome probabilities. Full Shadbala unavailable; no strength gate inferred.</p><p><b>Selected-period participants:</b> '+esc(r.periods.map(p=>p.level+' '+p.lord+' '+new Date(p.start).toISOString().slice(0,10)+' – '+new Date(p.end).toISOString().slice(0,10)+' UTC').join(' · ')||'Unavailable')+'</p><div class="la-table-wrap"><table><thead><tr><th>House</th><th>Lord / placement</th><th>Support</th><th>Challenge</th><th>Assessment</th><th>Incomplete weighted rules</th></tr></thead><tbody>'+r.houses.map(h=>'<tr><td>H'+h.house+'</td><td>'+esc(h.lord)+' / H'+esc(h.lordHouse)+'</td><td>+'+h.positive+'</td><td>'+h.negative+'</td><td>'+badge(h.tone)+'</td><td>'+h.incomplete.length+'</td></tr>').join('')+'</tbody></table></div>'+r.houses.map(h=>'<details class="la-domain"><summary><b>H'+h.house+' · '+esc(h.lord)+'</b> '+badge(h.tone)+' · '+h.matched.length+' matched</summary>'+h.matched.map(id=>card(byID[id])).join('')+'</details>').join('')+'<details class="la-domain"><summary>Missing conditions ('+r.counts.incomplete+')</summary>'+r.rows.filter(x=>x.status==='incomplete'&&x.weight!==0).map(card).join('')+'<p>Context-only incomplete rules are included in counts but not scored.</p></details><p>Imported library conditions are candidates only; the original KP, SBC, divisional, Bhavat Bhavam, Rashi Tulya and transit evidence follows below.</p></section>';
 }
 root.SHASTRA_INFERENCE=Object.freeze({evaluate,render,check,validate});if(typeof module!=='undefined'&&module.exports)module.exports=root.SHASTRA_INFERENCE;
})(typeof window!=='undefined'?window:globalThis);
