(function(root){
'use strict';
const S=root.SBC_EVENT_SIGNALS,F=root.SBC_MUHURTA_FINDER,D=root.SBC_DAILY_UI;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const list=a=>esc((a||[]).join(', ')||'—'),badge=g=>D.badge(g,false);
const p=s=>'<p class="sbc-muted">'+esc(s)+'</p>',t=(h,rs)=>'<div class="sbc-table-wrap"><table class="sbc-table"><thead><tr>'+h.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rs.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const date=at=>new Date(at).toLocaleString();
const h=a=>list((a||[]).map(x=>'H'+x));
function reportHTML(r,area='all'){
 if(r.status==='unknown')return p(r.reason);
 const events=r.events.filter(e=>area==='all'||e.area===area);
 return p('Selected transit: '+date(r.at)+' (browser-local) · '+r.asc+' Lagna · Birth '+r.janma+' · Moon '+r.moon+' / '+(r.tara?.name||'—')+' · Name '+(r.name||'—')+' · '+r.status)+
 '<div class="sbc-election-overview"><div><small>Personal SBC background · Vedha and occupancy</small>'+badge(r.personal.grade)+'<strong>Benefic: '+list(r.personal.ben)+' · Malefic: '+list(r.personal.mal)+'</strong></div></div>'+ '<div class="sbc-election-overview">'+events.slice(0,4).map(e=>'<div><small>'+esc(e.area)+'</small><strong>'+esc(e.label)+'</strong>'+badge(e.grade)+'<small>'+e.rank+'/6 matched layers · '+(e.shared.length?'Double transit '+h(e.shared):'No same-house double transit')+'</small></div>').join('')+'</div>'+
 p('Rank by matched symbolic layers, not likelihood. Contact nature and activation rank are independent; a high-rank red or mixed theme is not a predicted bad event.')+
 t(['Event theme','Houses','Layers','SBC nature','Jupiter / Saturn overlap','Dasha match','Fast trigger','Benefic / Malefic'],events.map(e=>[esc(e.label)+'<details><summary>Evidence</summary>'+p('House lord(s): '+e.lords.join(', '))+p(e.layers.map(x=>(x.present?'✓ ':'— ')+x.label).join(' · '))+t(['Target','Vedha'],e.targetContacts.map(x=>[esc(x.label),x.hits.map(y=>esc(y.planet)+' '+badge(y.nature)).join(' ')||'—']))+'</details>',h(e.houses),esc(e.rank+'/6'),badge(e.grade),h(e.shared)+'<small>J: '+h(e.jup)+' · S: '+h(e.sat)+'</small>',list(e.dashaMatches.map(d=>d.level+' '+d.lord)),list(e.fast.map(f=>f.planet+' '+f.houses.map(n=>'H'+n).join('/'))),list(e.ben)+' / '+list(e.mal)]))+
 '<details class="sbc-details"><summary>Current slow planets and natal sensitive points</summary>'+t(['Planet','Sign / star','Lagna house','Moon house','Nature'],r.transit.map(x=>[esc(x.planet),esc(x.sign+' · '+x.star),esc(x.house),esc(x.moonHouse),badge(x.nature)]))+t(['Natal anchor','Vedha','Occupancy (separate)'],r.anchors.map(x=>[esc(x.name+' · '+x.label),x.hits.map(q=>esc(q.planet)+' '+badge(q.nature)).join(' ')||'—',x.occupants.map(q=>esc(q.planet)+' '+badge(q.nature)).join(' ')||'—']))+t(['Sensitive star','Vedha','Latta'],r.sensitive.map(x=>[esc(x.offset+' · '+x.star),x.hits.map(q=>esc(q.planet)+' '+badge(q.nature)).join(' ')||'—',list(x.latta.map(q=>q.planet))]))+'</details>'+p(r.limitation);
}
function mount(host,{date:at,ctx,report,evaluate,owner,isLive=()=>true}){
 let token=0;
 host.innerHTML='<section class="sbc-election"><h4>Transit event themes · Double transit + SBC + Dasha</h4>'+p('Observe the themes activated by current transits, rather than select a Muhurta. Select a category and optional verified name syllable. This is traditional rule matching, not prediction of actual events.')+
 '<div class="sbc-controls"><label>Life area<select data-signal="area"><option value="all">All areas</option>'+[...new Set(S.EVENTS.map(x=>x.area))].map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join('')+'</select></label><label>Name reference<select data-signal="name"><option value="">Birth-pada sound</option>'+F.candidates.map(x=>'<option value="'+esc(x.key)+'">'+esc(x.syllable+' · '+x.star+' P'+x.pada)+'</option>').join('')+'</select></label><label>Daily samples<select data-signal="days"><option value="7">7 days</option><option value="14">14 days</option><option value="30">30 days</option></select></label></div><div data-signal="result"></div><div class="sbc-actions"><button type="button" class="btn" data-signal="scan">Scan upcoming daily triggers</button><button type="button" class="btn" data-signal="cancel" disabled>Cancel</button></div><div data-signal="timeline"></div></section>';
 const $=k=>host.querySelector('[data-signal="'+k+'"]'),live=id=>id===token&&host.isConnected&&isLive(),calc=(r,date)=>S.evaluate({report:r,ctx,at:date,nameKey:$('name').value});
 function draw(){token++;$('scan').disabled=false;$('cancel').disabled=true;$('timeline').innerHTML='';$('result').innerHTML=reportHTML(calc(report,+at),$('area').value);}
 $('area').addEventListener('change',draw);$('name').addEventListener('change',draw);$('days').addEventListener('change',draw);
 $('cancel').addEventListener('click',()=>{token++;$('scan').disabled=false;$('cancel').disabled=true;$('timeline').textContent='Cancelled.';});
 $('scan').addEventListener('click',async()=>{const id=++token,n=Number($('days').value),target=$('timeline'),rows=[];$('scan').disabled=true;$('cancel').disabled=false;
  try{for(let i=0;i<n;i++){if(!live(id))return;const tick=+at+i*86400000,r=calc(i===0?report:await evaluate(tick,owner),tick),es=r.events.filter(e=>$('area').value==='all'||e.area===$('area').value);
   rows.push([esc(date(tick)),esc(r.moon||'—'),esc(r.tara?.name||'—'),es.slice(0,3).map(e=>esc(e.label)+' '+badge(e.grade)+' ('+e.rank+'/6)').join('<div></div>')]);if(i%3===2){target.textContent='Sampled '+(i+1)+' / '+n;await new Promise(r=>setTimeout(r,0));}}
   if(live(id))target.innerHTML=p('Daily snapshots at the selected time, not exact event dates or continuous intervals.')+t(['Date / time','Moon star','Tara','Top matched themes'],rows);
  }catch(e){if(live(id))target.textContent=e.message;}finally{if(live(id)){$('scan').disabled=false;$('cancel').disabled=true;}}
 });draw();
}
root.SBC_EVENT_SIGNALS_UI=Object.freeze({mount,reportHTML});
})(typeof window!=='undefined'?window:globalThis);
