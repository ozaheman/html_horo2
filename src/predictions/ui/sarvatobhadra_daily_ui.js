/* Agent 18 — shared daily/commodity workbench mounted inside both SBC locations. */
(function(root){
'use strict';
const M=root.SBC_DAILY_MARKET,K=root.SBC_KP_BRIDGE;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tone=v=>M.tone(v);
const badge=(v,grade=true)=>'<span class="sbc-tone sbc-tone-'+tone(v)+'">'+esc(M.PALETTE[tone(v)][grade?'grade':'label'])+'</span>';
const table=(heads,rows)=>'<div class="sbc-table-wrap"><table class="sbc-table"><thead><tr>'+heads.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const download=(name,text,type)=>{const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
const dateAt=(t,off)=>new Date(t+off*3600000).toISOString().slice(0,10);
const hhmm=(t,off)=>new Date(t+off*3600000).toISOString().slice(11,16);
let sessionQuotes=M?.MARKET_SNAPSHOT.slice()||[],sessionSource='Included dated snapshot, 16–17 December 2026';
const legend=()=>'<div class="sbc-legend sbc-tone-legend" aria-label="Colour legend">'+Object.keys(M.PALETTE).map(x=>badge(x,false)).join('')+'</div>';
function mount(container,{date,contexts,settings,evaluate,transitAt}){
 if(!M||!container||!contexts?.native)return;
 const off=-new Date(date).getTimezoneOffset()/60,initial=dateAt(+date,off);
 const today=dateAt(Date.now(),-new Date().getTimezoneOffset()/60);
 container.innerHTML=`
 <details class="sbc-details sbc-daily-section" open><summary>Daily prediction · business and life themes</summary>
 <p class="sbc-muted">Traditional daily observations of Dasha-active Vedha; not a guaranteed event forecast. All dates use the chosen fixed UTC offset.</p>
 <div class="sbc-controls">
 <label>Civil date<input data-sbc18="date" type="date" value="${initial}"></label>
 <label>UTC offset (hours)<input data-sbc18="offset" type="number" min="-14" max="14" step="0.25" value="${off}"></label>
 <label>Range<select data-sbc18="days"><option value="1">Day · hourly</option><option value="7">7 days · 6-hour samples</option><option value="30">30 days · 6-hour samples</option><option value="365">365 days · daily noon</option></select></label>
 <label>KP event rule<select data-sbc18="event">${(K?.eventKeys()||[]).map(x=>`<option value="${esc(x.id)}"${x.id==='business'?' selected':''}>${esc(x.label)}</option>`).join('')}</select></label>
 </div>
 <div class="sbc-actions"><button type="button" class="btn primary" data-sbc18="dailyRun">Generate daily report</button><button type="button" class="btn" data-sbc18="dailyCancel" disabled>Cancel</button></div>
 ${legend()}<div data-sbc18="dailyResult" aria-live="polite"></div>
 </details>
 <details class="sbc-details sbc-market-section" open><summary>Commodity analysis · market trend and SBC contacts</summary>
 <p class="sbc-muted">Compare dated observed price moves with traditional commodity-star contacts. Market quotes are not live; no price direction is inferred from astrology. Import replaces the quote set until page refresh. No trade recommendations.</p>
 <div class="sbc-controls"><label>Market observation date (as-of day)<input type="date" data-sbc18="marketDate" value="${today}"></label>
 <label>Commodity<select data-sbc18="commodity"><option value="">All commodities</option>${Object.entries(M.COMMODITIES).map(([k,s])=>`<option value="${k}">${esc(s.label)}</option>`).join('')}</select></label><label>Sort market observations<select data-sbc18="marketSort"><option value="magnitude">Largest absolute reported move</option><option value="rising">Largest rise first</option><option value="falling">Largest fall first</option><option value="name">Commodity name</option></select></label></div>
 <div class="sbc-toggle"><label><input type="checkbox" data-sbc18="metalProxy"> Include generic-metal proxy for copper (explicit assumption)</label></div>
 <div class="sbc-actions"><label class="btn">Import updated quote CSV<input type="file" data-sbc18="marketImport" accept=".csv,text/csv"></label><button type="button" class="btn" data-sbc18="csvSample">Download CSV template</button><button type="button" class="btn" data-sbc18="marketReset">Restore included snapshot</button></div>
 <div data-sbc18="marketStatus" role="status" class="sbc-muted"></div><div data-sbc18="marketResult"></div>
 <div class="sbc-actions"><button type="button" class="btn" data-sbc18="commodityDayRun">Generate daily commodity contacts</button><button type="button" class="btn" data-sbc18="commodityDayCancel" disabled>Cancel</button></div><p class="sbc-muted">Uses the civil date and offset selected in the Daily prediction section. The current quote table stays separate.</p><div data-sbc18="commodityDayResult" aria-live="polite"></div>
 <p class="sbc-muted">Mapping source: ${settings.native.motion==='rau'?'Rau &amp; Choudhary, supplied reference p.25 (star occupancy and Vedha)':'<a href="'+M.MAP_SOURCE+'" target="_blank" rel="noopener noreferrer">Agarwal commodity-star table</a>'}. Partial explicit entries only; historical oil and grain terms are not automatically mapped to petroleum, gas, corn or soybeans. A generic metal proxy is optional. Planet nature follows the selected reference motion convention, independent of the natal chart.</p>
 </details>`;
 const $=k=>container.querySelector('[data-sbc18="'+k+'"]');
 let seq=0,commoditySeq=0,marketSeq=0,lastReport=null;
 const dailyResult=$('dailyResult');
 function resetDaily(){seq++;lastReport=null;dailyResult.replaceChildren();$('dailyRun').disabled=false;$('dailyCancel').disabled=true;}
 ['date','offset','days','event'].forEach(k=>$(k).addEventListener('change',resetDaily));
 $('dailyCancel').addEventListener('click',()=>{resetDaily();dailyResult.textContent='Daily analysis cancelled.';});
 $('dailyRun').addEventListener('click',async()=>{
  const token=++seq,current=()=>token===seq&&container.isConnected;
  $('dailyRun').disabled=true;$('dailyCancel').disabled=false;lastReport=null;dailyResult.textContent='Calculating daily observations…';
  try{
   const date=$('date').value,offsetHours=Number($('offset').value),days=Number($('days').value),event=$('event').value;
   if(!$('offset').value.trim())throw Error('Enter a UTC offset.');
   const owners=Object.keys(contexts),kp=Object.fromEntries(owners.map(id=>[id,K?.natalKP(contexts[id])]));
   const report=await M.dailySeries({date,offsetHours,days,owners,evaluate,interpretKP:(r,id)=>K?.crossReference(r,kp[id],event),cancel:()=>!current(),onProgress:p=>{if(current())dailyResult.textContent='Evaluated '+p.done+' / '+p.total+' observations…';}});
   if(!current())return;lastReport={...report,event,settings,profiles:Object.fromEntries(owners.map(id=>[id,contexts[id].birth.name]))};
   const labels=x=>Object.entries(x.count).filter(([,n])=>n).map(([g,n])=>esc(M.PALETTE[g].grade)+' '+n).join(' · ');
   const kpText=x=>'Matched '+x.matched+' / stopped '+x.stopped+' / not matched '+x.notMatched+' / unavailable '+x.unavailable;
   let html='<p class="sbc-muted">'+report.evaluated+' calculated observations · '+report.samplesPerDay+' per owner per day · fixed UTC '+(offsetHours>=0?'+':'')+offsetHours+'. '+esc(report.limitations)+'</p>';
   if(report.rows.some(d=>d.owners.some(o=>o.partialName)))html+='<p class="sbc-muted">Name anchors are incomplete for one or more owners; those contacts remain unevaluated.</p>';
   if(days===1){
    for(const o of report.rows[0].owners){
     html+='<h4>'+esc(contexts[o.owner].birth.name||o.owner)+'</h4>'+badge(o.overall.grade)+' <span class="sbc-muted">'+labels(o.overall)+'</span>';
     html+=table(['Life area','Day classification','Sample counts'],o.areas.map(a=>[esc(a.area),badge(a.grade),labels(a)]));
     html+=table(['Local time','Overall','Career & business','Finance & wealth','Moon','Dasha','KP MD/AD rule'],o.samples.map(s=>[hhmm(s.at,offsetHours),badge(s.overall.grade),badge(s.areas.find(a=>a.area==='Career & business')?.grade),badge(s.areas.find(a=>a.area==='Finance & wealth')?.grade),esc((s.moon||'—')+' P'+(s.moonPada||'—')),esc(s.dasha.map(x=>x.level+' '+x.lord).join(' / ')),esc(s.kp?.timing||'Unavailable')]));
    }
   }else{
    html+=table(['Year / owner','Days sampled','Classified days'],report.yearly.map(y=>[esc(y.year+' · '+(contexts[y.owner].birth.name||y.owner)),String(y.days),labels({count:y.counts})]));
    html+=table(['Date','Owner','Overall','Business','Wealth','KP sampled rule status'],report.rows.flatMap(d=>d.owners.map(o=>[esc(d.date),esc(contexts[o.owner].birth.name||o.owner),badge(o.overall.grade),badge(o.areas.find(a=>a.area==='Career & business')?.grade),badge(o.areas.find(a=>a.area==='Finance & wealth')?.grade),esc(kpText(o.kpCounts))])));
   }
   html+='<button type="button" class="btn" data-sbc18="dailyExport">Export complete daily report (JSON)</button>';
   dailyResult.innerHTML=html;
   $('dailyExport').addEventListener('click',()=>{if(lastReport)download('sbc-daily-'+date+'.json',JSON.stringify(lastReport,null,2),'application/json');});
  }catch(e){if(current())dailyResult.textContent='Daily report unavailable: '+e.message;}finally{if(current()){$('dailyRun').disabled=false;$('dailyCancel').disabled=true;}}
 });
 function drawMarket(){
  try{
   const day=$('marketDate').value,filter=$('commodity').value,transits=transitAt(+date,'native'),symbolic=M.commodityContacts(transits,{...settings.native,metalProxy:$('metalProxy').checked}),market=M.marketView(sessionQuotes,day);
   $('marketStatus').textContent=sessionSource+' · market observation dates and quote types shown; future quotes excluded by date. SBC transit UTC '+new Date(date).toISOString()+'.';
   const sort=$('marketSort').value,quoteOf=x=>market.find(v=>v.symbol===x.symbol),rank=x=>{const v=quoteOf(x);return v.status==='dated observation'?0:v.status==='stale'?1:2;},move=x=>quoteOf(x)?.quote?.changePct??0;
   const selected=symbolic.filter(x=>!filter||x.symbol===filter).sort((a,b)=>sort==='name'?a.label.localeCompare(b.label):rank(a)-rank(b)||(sort==='rising'?move(b)-move(a):sort==='falling'?move(a)-move(b):Math.abs(move(b))-Math.abs(move(a)))||a.label.localeCompare(b.label));
   const actual=market.filter(x=>x.status==='dated observation'&&(!filter||x.symbol===filter));
   const summary='<p class="sbc-muted">Dated observations (≤3 calendar days old): '+actual.filter(x=>x.direction==='rising').length+' rising · '+actual.filter(x=>x.direction==='falling').length+' falling · '+actual.filter(x=>x.direction==='flat').length+' flat. Market moves are historical, not forecasts.</p>';
   const rows=selected.map(x=>{
    const v=market.find(v=>v.symbol===x.symbol),q=v.quote;
    const direction=q?'<span class="sbc-market-direction sbc-market-'+v.direction+'">'+esc(v.direction.toUpperCase()+' '+(q.changePct>=0?'+':'')+q.changePct.toFixed(2)+'%')+'</span>':'—';
    const source=q?.url?'<a href="'+esc(q.url)+'" target="_blank" rel="noopener noreferrer">'+esc(q.source)+'</a>':esc(q?.source||'—');
    return [esc(x.label),q?esc(q.price+' '+q.unit+' · '+q.series):'No observation',direction,q?esc(q.asOf+' · '+q.kind+' · '+v.ageDays+'d old · '+v.status+(v.alternatives>1?' · first of '+v.alternatives+' same-day observations':'') ):'—',v.fiveObservationChange===null||v.fiveObservationChange===undefined?'—':esc(v.fiveObservationChange.toFixed(2)+'%'),source,badge(x.grade),esc(x.stars.join(', ')||'No verified mapping')+'<br>'+esc(x.scope),esc(x.contacts.length+' contacts · Moon '+x.moonContacts.length)];
   });
   $('marketResult').innerHTML=summary+table(['Commodity','Observed price / instrument','Reported move','Observation date / age','5 comparable observations','Source','SBC nature (not price direction)','Reference stars','SBC contacts'],rows)+'<details class="sbc-details"><summary>Individual traditional commodity Vedha paths</summary>'+table(['Commodity','Transit planet','Nature','Direction','From → target'],symbolic.filter(x=>!filter||x.symbol===filter).flatMap(x=>x.contacts.map(c=>[esc(x.label),esc(c.planet),badge(c.nature,false),esc(c.direction),esc(c.source+' → '+c.target)])))+'</details>';
  }catch(e){$('marketStatus').textContent='Market/SBC view unavailable: '+e.message;$('marketResult').replaceChildren();}
 }
 function resetCommodity(){commoditySeq++;$('commodityDayResult').replaceChildren();$('commodityDayRun').disabled=false;$('commodityDayCancel').disabled=true;}
 ['date','offset','commodity','metalProxy'].forEach(k=>$(k).addEventListener('change',resetCommodity));
 ['marketDate','commodity','metalProxy','marketSort'].forEach(k=>$(k).addEventListener('change',drawMarket));
 $('commodityDayCancel').addEventListener('click',()=>{resetCommodity();$('commodityDayResult').textContent='Commodity day analysis cancelled.';});
 $('commodityDayRun').addEventListener('click',async()=>{
  const token=++commoditySeq,current=()=>token===commoditySeq&&container.isConnected,result=$('commodityDayResult');
  $('commodityDayRun').disabled=true;$('commodityDayCancel').disabled=false;result.textContent='Calculating hourly commodity-star contacts…';
  try{
   if(!$('offset').value.trim())throw Error('Enter a UTC offset.');
   const offsetHours=Number($('offset').value),filter=$('commodity').value,cd=await M.commodityDaily({date:$('date').value,offsetHours,...settings.native,metalProxy:$('metalProxy').checked,evaluateSnapshot:at=>transitAt(at,'native'),cancel:()=>!current(),onProgress:p=>{if(current())result.textContent='Calculated '+p.done+' / 24 hourly observations…';}});
   if(!current())return;
   result.innerHTML='<p class="sbc-muted">'+esc(cd.date)+' · UTC '+(offsetHours>=0?'+':'')+offsetHours+' · '+esc(cd.limitations)+'</p>'+table(['Commodity','Day classification','Sample counts','Moon-contact hours','Mapping scope'],cd.summary.filter(c=>!filter||c.symbol===filter).map(c=>[esc(M.COMMODITIES[c.symbol].label),badge(c.grade),Object.entries(c.count).filter(([,n])=>n).map(([g,n])=>esc(M.PALETTE[g].grade)+' '+n).join(' · '),String(c.moonContactSamples),esc(c.scope)]))+
    '<details class="sbc-details"><summary>Hourly evidence</summary>'+table(['Local time','Moon star','Commodity','Nature','Contacts / Moon'],cd.samples.flatMap(s=>s.commodities.filter(c=>!filter||c.symbol===filter).map(c=>[hhmm(s.at,offsetHours),esc(s.moon||'—'),esc(c.label),badge(c.grade),esc(c.contacts.length+' / '+c.moonContacts.length)])))+'</details><button type="button" class="btn" data-sbc18="commodityDayExport">Export commodity day (JSON)</button>';
   $('commodityDayExport').addEventListener('click',()=>download('sbc-commodity-'+cd.date+'.json',JSON.stringify(cd,null,2),'application/json'));
  }catch(e){if(current())result.textContent='Commodity day unavailable: '+e.message;}finally{if(current()){$('commodityDayRun').disabled=false;$('commodityDayCancel').disabled=true;}}
 });
 $('csvSample').addEventListener('click',()=>download('commodity-observation-template.csv',M.csvTemplate(),'text/csv'));
 $('marketReset').addEventListener('click',()=>{marketSeq++;sessionQuotes=M.MARKET_SNAPSHOT.slice();sessionSource='Included dated snapshot, 16–17 December 2026';$('marketImport').value='';drawMarket();});
 $('marketImport').addEventListener('change',async()=>{
  const f=$('marketImport').files?.[0];if(!f)return;const token=++marketSeq;
  try{if(f.size>2000000)throw Error('CSV exceeds 2 MB.');const rows=M.parseMarketCSV(await f.text());if(!container.isConnected||token!==marketSeq)return;sessionQuotes=rows;sessionSource='Imported observations: '+f.name+' ('+rows.length+')';drawMarket();}
  catch(e){if(container.isConnected&&token===marketSeq)$('marketStatus').textContent='Import rejected; previous observations retained. '+e.message;}finally{if(token===marketSeq)$('marketImport').value='';}
 });
 drawMarket();
}
root.SBC_DAILY_UI=Object.freeze({mount,badge,legend});
})(typeof window!=='undefined'?window:globalThis);
