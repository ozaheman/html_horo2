/* Agent 15 — dedicated offline SBC UI / shared application calculator adapter. */
(function(root){
'use strict';
const E=root.SARVATOBHADRA_ENGINE;
const R=root.SBC_REFINEMENT;
const B=root.SBC_BOUNDARIES,K=root.SBC_KP_BRIDGE,M=root.SBC_DAILY_MARKET,D=root.SBC_DAILY_UI;
const V=root.SBC_REFERENCE_CHART;
const G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const ABB={Sun:'Su',Moon:'Mo',Mars:'Ma',Mercury:'Me',Jupiter:'Ju',Venus:'Ve',Saturn:'Sa',Rahu:'Ra',Ketu:'Ke'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=d=>new Date(d).toLocaleString(undefined,{year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',timeZoneName:'short'});
const localInput=d=>{const x=new Date(d);return new Date(x.getTime()-x.getTimezoneOffset()*60000).toISOString().slice(0,19);};
const dateJD=d=>d.getTime()/86400000+2440587.5;
const keyFor=b=>[b.name,b.date?.getTime(),b.lat,b.lon,b.utcOff,b.ayan,b.ephem,root.NODE_MODE,!!root.sweLoaded].join('|');
function getDasha(date,birth,tree=root.VIMSH,basis='birthWall'){
 // Shared tree is stored as birth-local wall-clock Dates. Convert the actual
 // selected instant to the same wall-clock convention before looking it up.
 if(!Array.isArray(tree)||!birth||!Number.isFinite(birth.utcOff))return [];
 const shifted=new Date(date.getTime()+birth.utcOff*3600000);
 const wall=basis==='utc'?date:new Date(shifted.getUTCFullYear(),shifted.getUTCMonth(),shifted.getUTCDate(),shifted.getUTCHours(),shifted.getUTCMinutes(),shifted.getUTCSeconds(),shifted.getUTCMilliseconds());
 const result=[];let list=tree;
 for(const level of ['MD','AD','PD','SD','Prana']){
  const item=list?.find(d=>wall>=new Date(d.start)&&wall<new Date(d.end));
  if(!item||!G.includes(item.lord))break;
  result.push({level,lord:item.lord});list=item.subs;
 }
 return result;
}
function natalContext(){
 const b=root.BIRTH;
 if(!b||!(b.date instanceof Date)||!Number.isFinite(b.date.getTime())||![b.lat,b.lon,b.utcOff].every(Number.isFinite)||Math.abs(b.lat)>90||Math.abs(b.lon)>180||Math.abs(b.utcOff)>14||!b.ayan||!b.ephem||b.ayan==='tropical')throw Error('Complete sidereal birth profile, coordinates, UTC offset and calculation settings are required.');
 if(typeof root.computeAll!=='function'||typeof root.computeAsc!=='function'||typeof root.birthJD!=='function')throw Error('Shared chart provider not loaded.');
 // Never use BIRTH_PLANETS display chart: it may currently be D9, D10 or Arudha.
 const j=root.birthJD(), natal=root.computeAll(j,b.ayan,1,b.ephem), asc=root.computeAsc(j,b.lat,b.lon,b.utcOff,b.ayan,1);
 const moon=root.getMoonNakLord?.(natal.Moon.sid),years=root.VYRS?.[moon?.lord];const utcTree=typeof root.buildVimsh==='function'&&Number.isFinite(moon?.elapsed)&&Number.isFinite(years)?root.buildVimsh(new Date(Math.round((j-2440587.5)*86400000)),moon.lord,moon.elapsed,years):null;
 return {birth:{...b},natal,asc,key:keyFor(b),tree:utcTree||root.VIMSH,treeBasis:utcTree?'utc':'birthWall',ephemeris:b.ephem==='swiss'?(root.sweLoaded?'Swiss Ephemeris (shared provider)':'Approximate fallback: Swiss not loaded'):'Approximate ephemeris (shared provider)',nodeMode:root.NODE_MODE==='true'?'True':'Mean',birthJD:j};
}
function partnerContext(profile){
 if(!profile||typeof profile.date!=='string'||typeof profile.time!=='string')throw Error('Partner birth date and time are required.');
 const dateMatch=/^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(profile.date), timeMatch=/^([0-9]{2}):([0-9]{2})(?::([0-9]{2}))?$/.exec(profile.time);
 if(!dateMatch||!timeMatch)throw Error('Partner birth date/time must be a complete saved profile.');
 const [y,m,d]=dateMatch.slice(1).map(Number),[hh,mm,ss=0]=timeMatch.slice(1).filter(x=>x!==undefined).map(Number);
 if(y<1900||y>2100||m<1||m>12||d<1||d>31||hh>23||mm>59||ss>59)throw Error('Invalid partner birth date/time.');
 const wallUTC=new Date(Date.UTC(y,m-1,d,hh,mm,ss));
 if(wallUTC.getUTCFullYear()!==y||wallUTC.getUTCMonth()!==m-1||wallUTC.getUTCDate()!==d)throw Error('Invalid partner birth calendar date.');
 const values=['lat','lon','utcOff'].map(k=>profile[k]===null||profile[k]===undefined||String(profile[k]).trim()===''?NaN:Number(profile[k]));
 const [lat,lon,utcOff]=values;
 if(!values.every(Number.isFinite)||Math.abs(lat)>90||Math.abs(lon)>180||Math.abs(utcOff)>14||!profile.ayan||profile.ayan==='tropical'||!profile.ephem)throw Error('Partner coordinates, offset and sidereal settings are required.');
 if(typeof root.computeAll!=='function'||typeof root.computeAsc!=='function'||typeof root.getMoonNakLord!=='function'||typeof root.buildVimsh!=='function')throw Error('Shared partner chart/Dasha provider unavailable.');
 const instant=new Date(wallUTC.getTime()-utcOff*3600000), j=dateJD(instant);
 const b={name:profile.name||'Partner',date:new Date(y,m-1,d,hh,mm,ss),lat,lon,utcOff,city:profile.city||'',ayan:profile.ayan,ephem:profile.ephem};
 const natal=root.computeAll(j,b.ayan,1,b.ephem),asc=root.computeAsc(j,b.lat,b.lon,b.utcOff,b.ayan,1);
 if(!Number.isFinite(natal?.Moon?.sid)||!Number.isFinite(asc?.sid))throw Error('Partner D1 calculation unavailable.');
 const moon=root.getMoonNakLord(natal.Moon.sid),years=root.VYRS?.[moon?.lord];
 if(!Number.isFinite(years)||!Number.isFinite(moon?.elapsed))throw Error('Partner Vimshottari seed unavailable.');
 const tree=root.buildVimsh(instant,moon.lord,moon.elapsed,years);
 return {birth:b,natal,asc,tree,treeBasis:'utc',partner:true,key:keyFor(b),primaryKey:keyFor(root.BIRTH),birthJD:j,localBirthLabel:profile.date+' '+profile.time,ephemeris:b.ephem==='swiss'?(root.sweLoaded?'Swiss Ephemeris (shared provider)':'Approximate fallback: Swiss not loaded'):'Approximate ephemeris (shared provider)',nodeMode:root.NODE_MODE==='true'?'True':'Mean'};
}
function evaluatePartnerAt(date,ctx,options){
 if(!ctx?.partner||ctx.key!==keyFor(ctx.birth)||ctx.primaryKey!==keyFor(root.BIRTH))throw Error('Profile or ephemeris settings changed. Reanalyze transit.');
 return E.evaluate({natal:ctx.natal,asc:ctx.asc,transits:transitAt(date,ctx),dasha:getDasha(date,ctx.birth,ctx.tree,'utc'),options});
}
function compareReports(a,b){
 if(!a||!b||a.status==='unavailable'||b.status==='unavailable')return [];
 return a.themes.map(x=>{const y=b.themes.find(t=>t.area===x.area);return {area:x.area,native:x,partner:y||null};});
}
function transitAt(date,ctx){
 const j=dateJD(date),b=ctx.birth,raw=root.computeAll(j,b.ayan,1,b.ephem),result={};
 // Shared calculation provider for longitudes. Swiss speed requested directly
 // from the SAME loaded ephemeris; fallback uses measured finite difference,
 // not the Sun-distance proxy. Nodes use the configured mean/true mode.
 let past=null,future=null;
 const ids={Sun:0,Moon:1,Mercury:2,Venus:3,Mars:4,Jupiter:5,Saturn:6,Rahu:root.NODE_MODE==='true'?11:10,Ketu:root.NODE_MODE==='true'?11:10};
 for(const p of G){
  if(!Number.isFinite(raw[p]?.sid))continue;
  let speed=null,speedSource='unavailable';
  if(b.ephem==='swiss'&&root.sweLoaded){
   try{const v=root.swe.calc_ut(j,ids[p],root.swe.SEFLG_SWIEPH|256);if(Number.isFinite(v?.[3])){speed=v[3];speedSource='Swiss longitude speed (deg/day)';}}catch(_){}
  }
  if(speed===null){
   try{past??=root.computeAll(j-0.125,b.ayan,1,b.ephem);future??=root.computeAll(j+0.125,b.ayan,1,b.ephem);
    if(Number.isFinite(past[p]?.sid)&&Number.isFinite(future[p]?.sid)){speed=((future[p].sid-past[p].sid+540)%360-180)/0.25;speedSource='Shared longitude difference over 6h';}
   }catch(_){}
  }
  result[p]={...raw[p],speed,speedSource};
 }
 return result;
}
function evaluateAt(date,ctx,options){
 if(keyFor(root.BIRTH)!==ctx.key)throw Error('Birth profile or ephemeris settings changed. Reopen SBC to recalculate.');
 return E.evaluate({natal:ctx.natal,asc:ctx.asc,transits:transitAt(date,ctx),dasha:getDasha(date,ctx.birth,ctx.tree,ctx.treeBasis||'birthWall'),options});
}
const timelineNature=w=>M?.tone(w.nature)||'undetermined';
function timelineSelection(wins,filter='all',limit=250){
 const sorted=[...wins.filter(w=>w.dasha==='active'),...wins.filter(w=>w.dasha!=='active')];
 const matches=sorted.filter(w=>filter==='all'||timelineNature(w)===filter);
 return {total:matches.length,rows:matches.slice(0,limit)};
}
const table=(heads,rows)=>'<div class="sbc-table-wrap"><table class="sbc-table"><thead><tr>'+heads.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+((M&&D&&Object.hasOwn(M.PALETTE,x))?D.badge(x,false):esc(x))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const selectOptions=(type)=>'<option value="">Not specified</option>'+E.cells.filter(c=>c.type===type).map(c=>{const aliases=Object.entries(type==='swara'?R?.swaraMap||{}:R?.aksharaMap||{}).filter(([,id])=>id===c.id).map(([sound])=>sound).join('/');return `<option value="${c.id}">${esc(aliases?aliases+' · '+c.referenceLabel:c.referenceLabel)} (R${c.r+1}, C${c.c+1})</option>`;}).join('');
function savedProfiles(){try{const p=root.getSavedProfiles?.();return Array.isArray(p)?p.filter(x=>x&&typeof x==='object'):[];}catch(_){return [];}}
function nameOptions(name,id){return '<label>Spoken name (Devanagari or IAST)<input id="'+id+'Name" value="'+esc(name||'')+'" placeholder="Name or exact pronunciation"></label><label>Transcription<select id="'+id+'Scheme"><option value="auto">Auto / Latin candidates</option><option value="iast">Explicit IAST (short / long vowels)</option></select></label><div class="sbc-actions sbc-name-action"><button class="btn" id="'+id+'Suggest" type="button">Map name sounds</button><span class="sbc-muted" id="'+id+'NameHint" role="status"></span></div>';}
function shell(targetDate,profiles){
 return `<section class="sbc-panel" id="sbcPanel">
 <header class="sbc-heading"><h3>Sarvatobhadra Chakra</h3><p>Current transit contacts with natal D1, Panchka and Vimshottari Dasha.</p></header>
 <details class="sbc-details" id="sbcIndexDetails"><summary>Global market indices · Nifty / Sensex / Dow / S&amp;P 500 / Nasdaq</summary><div id="sbcIndexHost"></div></details>
 <div class="sbc-controls">
 <label>Transit date & time (browser local)<input id="sbcDateTime" step="1" type="datetime-local" value="${localInput(targetDate)}"></label>
 <label>Vedha speed convention<select id="sbcMotion"><option value="rau">Rau &amp; Choudhary reference (pp. 7–11)</option><option value="measured">Previous guide · mean-speed convention</option><option value="lecture">Guide ±60° direct-motion variant</option><option value="front">Direct front only (conservative)</option></select></label>
 ${nameOptions(root.BIRTH?.name,'sbc')}
 <label>Panchka name basis<select id="sbcAnchorBasis"><option value="birth">Birth nakshatra pada (Appendix A/B)</option><option value="manual">Verified spoken name / manual</option></select></label><label>Swara — verified name vowel<select id="sbcSwara">${selectOptions('swara')}</select></label>
 <label>Akshara — verified name consonant<select id="sbcAkshara">${selectOptions('akshara')}</select></label>
 <label>Nature convention<select id="sbcNature"><option value="rau">Reference · Moon tithi + Mercury association</option><option value="natural">Previous natural + Moon phase</option><option value="functional">SBC functional lordship (partial)</option></select></label>
 <label>Star placement<select id="sbcAbhijit"><option value="yes">28-star grid · Abhijit span</option><option value="no">27-star placement · Abhijit empty</option></select></label>
 </div>
 <details class="sbc-details"><summary>Partner SBC comparison</summary><label>Saved partner birth profile<select id="sbcPartner"><option value="">No partner</option>${profiles.map((p,i)=>'<option value="'+i+'">'+esc(p.name||'Saved native')+' · '+esc(p.date||'')+'</option>').join('')}</select></label>
 <div id="sbcPartnerSettings" hidden><div class="sbc-controls">${nameOptions('','sbcPartner')}
 <label>Partner name basis<select id="sbcPartnerAnchorBasis"><option value="birth">Birth nakshatra pada</option><option value="manual">Verified spoken name / manual</option></select></label><label>Partner Swara<select id="sbcPartnerSwara">${selectOptions('swara')}</select></label><label>Partner Akshara<select id="sbcPartnerAkshara">${selectOptions('akshara')}</select></label></div></div>
 <p class="sbc-muted">Both charts use the same UTC transit instant, but each profile retains its own D1, ayanamsa, ephemeris, house links and Dasha. Select a partner and analyze.</p></details>
 <div class="sbc-actions"><button class="btn primary" id="sbcRecalculate" type="button">Analyze transit</button><button class="btn" id="sbcNow" type="button">Now</button></div>
 <div id="sbcStatus" class="sbc-muted" role="status"></div>
 <div id="sbcResult"><div id="sbcChartTop"></div><div id="sbcDashaScrubber" hidden></div><div id="sbcChartBottom"></div></div>
 </section>`;
}
function scopedIds(html,scope=''){
 if(!/^[a-z-]*$/.test(scope))throw Error('Invalid SBC scope.');
 return scope?html.replace(/id="(sbc[A-Za-z0-9]+)"/g,'id="'+scope+'$1"'):html;
}
function mount(container,{targetDate=new Date(),endDate=null,scope='',mode='predictions'}={}){
 // Business and Predictions may coexist; each instance has unique IDs and
 // container-scoped listeners. Keep legacy IDs unchanged in Predictions.
 if(!/^[a-z-]*$/.test(scope))throw Error('Invalid SBC scope.');
 const scopeMarkup=html=>scopedIds(html,scope);
 if(!E||!container)return;
 let initial=new Date(targetDate);
 const now=new Date();
 if(initial.toDateString()===now.toDateString())initial=now;
 else initial.setHours(12,0,0,0);
 if(!Number.isFinite(initial.getTime()))initial=now;
 const profiles=savedProfiles();
 container.innerHTML=scopeMarkup(shell(initial,profiles));
 const $=id=>container.querySelector('#'+scope+id), status=$('sbcStatus'), result=$('sbcResult');
 let ctx=null,data=null,partnerCtx=null,partnerData=null,seq=0,scrubTimer=null,renderedAt=null,selectedInstant=null;
 if(root.AGENT163_INDEX_UI){const indexDetails=$('sbcIndexDetails'),indexHost=$('sbcIndexHost');indexDetails?.addEventListener?.('toggle',()=>{if(indexDetails.open&&!indexHost.dataset.indexMounted){root.AGENT163_INDEX_UI.mount(indexHost);indexHost.dataset.indexMounted='1';}});}
 function syncScrubber(){const nav=$('sbcDashaScrubber');if(nav)nav.hidden=!ctx?.tree?.length;root.AGENT154_SCRUBBER?.mount($('sbcDashaScrubber'),{ctx,at:date(),onSelect:(t,preview)=>{clearTimeout(scrubTimer);selectedInstant=+t;$('sbcDateTime').value=localInput(t);seq++;status.textContent='Updating SBC for selected Dasha time…';$('sbcChartTop').style.opacity='.45';if(preview){scrubTimer=setTimeout(()=>{if(container.isConnected)render();},300);}else if(renderedAt!==+date())render();else{$('sbcChartTop').style.opacity='';status.textContent='Chart contacts calculated under the selected convention.';}},onRange:(b,level)=>{clearTimeout(scrubTimer);if(renderedAt!==+date())render();if(!result.querySelector('[data-finder="from"]'))result.querySelector('[data-ext="quickFinder"]')?.click();const requested=+date();setTimeout(()=>{if(!container.isConnected||+date()!==requested)return;const from=result.querySelector('[data-finder="from"]'),to=result.querySelector('[data-finder="to"]'),offset=result.querySelector('[data-finder="offset"]'),mode=result.querySelector('[data-finder="mode"]');const note=$('sbcDashaScrubber')?.querySelector('[data-a154-note]');if(!from||!to||!offset||!mode){if(note)note.textContent='Open Muhurta finder first.';return;}const o=Number(offset.value),f=root.AGENT154_SCRUBBER.localDate(b.first,o),t=root.AGENT154_SCRUBBER.localDate(b.last,o);if((Date.parse(t)-Date.parse(f))/86400000>=(mode.value==='houses'?366:31)){if(note)note.textContent=level+' exceeds the current search mode limit (366 dates for house activities, 31 for single event). Choose a shorter sub-period or range.';return;}if(mode.value==='date'){mode.value='event';mode.dispatchEvent(new Event('change',{bubbles:true}));}from.value=f;to.value=t;from.dispatchEvent(new Event('change',{bubbles:true}));to.dispatchEvent(new Event('change',{bubbles:true}));const finder=from.closest('[data-a154-finder]');finder?.dispatchEvent(new CustomEvent('a154-range',{detail:{start:b.start,end:b.end,level}}));from.scrollIntoView?.({block:'center',behavior:'smooth'});if(note)note.textContent=level+' exact UTC period sent to finder. Choose activities and run the search.';},80);return 'Opening Muhurta finder…';}});}
 const panel=container.closest('#predictionsPanel');
 panel?.classList.add('sbc-expanded');
 const options=()=>({motion:$('sbcMotion').value,nature:$('sbcNature').value,anchorBasis:$('sbcAnchorBasis').value,swara:$('sbcSwara').value,akshara:$('sbcAkshara').value,abhijit:$('sbcAbhijit').value==='yes'});
 const date=()=>selectedInstant===null?new Date($('sbcDateTime').value):new Date(selectedInstant);
 const partnerOptions=()=>({...options(),anchorBasis:$('sbcPartnerAnchorBasis').value,swara:$('sbcPartnerSwara').value,akshara:$('sbcPartnerAkshara').value});
 const selectedProfile=()=> $('sbcPartner').value===''?null:profiles[Number($('sbcPartner').value)];
 function clearResult(){ $('sbcChartTop').replaceChildren();$('sbcChartBottom').replaceChildren();$('sbcDashaScrubber').hidden=true;}
 function stale(){clearTimeout(scrubTimer);renderedAt=null;seq++;clearResult();status.textContent='Settings changed. Select Analyze transit to update.';}
 function suggest(prefix){
  if(!R)return;
  $(prefix+'AnchorBasis').value='manual';
  const v=R.nameAnchors($(prefix+'Name').value,$(prefix+'Scheme').value);
  const sw=$(prefix+'Swara'),ak=$(prefix+'Akshara');
  // Explicit button action populates only unique cells; ambiguous candidates
  // are highlighted and left unselected for explicit manual verification.
  const show=(el,candidates)=>{
   for(const o of el.options){o.textContent=o.textContent.replace(/^★ /,'');if(candidates.some(c=>c.cell===o.value))o.textContent='★ '+o.textContent;}
   if(candidates.length===1)el.value=candidates[0].cell;else el.value='';
  };
  show(sw,v.swara);show(ak,v.akshara);
  $(prefix+'NameHint').textContent=[v.source,'Vowel: '+(v.swara.map(x=>x.sounds.join('/')+' → '+x.label).join('; ')||'no candidate'),'Letter: '+(v.akshara.map(x=>x.sounds.join('/')+' → '+x.label).join('; ')||'no candidate'),...v.notes,'★ marks candidate cells; verify the pronunciation.'].join(' · ');
  stale();
 }
 $('sbcSuggest').addEventListener('click',()=>suggest('sbc'));
 $('sbcPartnerSuggest').addEventListener('click',()=>suggest('sbcPartner'));
 function resetName(prefix){for(const field of ['Swara','Akshara']){const el=$(prefix+field);el.value='';for(const o of el.options)o.textContent=o.textContent.replace(/^★ /,'');}$(prefix+'NameHint').textContent='Name changed. Map sounds or select cells manually.';stale();}
 for(const prefix of ['sbc','sbcPartner']){for(const suffix of ['Name','Scheme'])$(prefix+suffix).addEventListener('change',()=>resetName(prefix));}

 $('sbcPartner').addEventListener('change',()=>{
  const p=selectedProfile();$('sbcPartnerSettings').hidden=!p;$('sbcPartnerName').value=p?.name||'';resetName('sbcPartner');
 });

 function render(){
  clearTimeout(scrubTimer);seq++;$('sbcChartTop').style.opacity='';
  try{
   if(!Number.isFinite(date().getTime()))throw Error('Select a valid transit date and time.');
   if(!ctx||ctx.key!==keyFor(root.BIRTH))ctx=natalContext();data=evaluateAt(date(),ctx,options());partnerCtx=null;partnerData=null;
   const p=selectedProfile();
   if(p){if(!savedProfiles().some(x=>JSON.stringify(x)===JSON.stringify(p)))throw Error('Saved partner profile changed; reopen SBC.');partnerCtx=partnerContext(p);partnerData=evaluatePartnerAt(date(),partnerCtx,partnerOptions());if(partnerData.status==='unavailable')throw Error('Partner SBC unavailable: '+partnerData.reason);}
   status.textContent='';
   if(data.status==='unavailable'){clearResult();$('sbcChartTop').textContent=data.reason;return;}
   status.textContent=data.status==='partial'?'Partial coverage — review the notes below.':'Chart contacts calculated under the selected convention.';
   buildResult();renderedAt=+date();syncScrubber();
  }catch(e){status.textContent='SBC unavailable: '+e.message;clearResult();}
 }
 function buildResult(){
  const d=data, b=ctx.birth;
  const savedControls=new Map(['sbcPlanet','sbcShowRays','sbcShowNature','sbcShowSensitive','sbcShowNatal','sbcShowTransit','sbcShowPada','sbcShowNumbers','sbcShowTara','sbcChartTheme','sbcTaraPolicy','sbcShowPartner','sbcActiveOnly','sbcMechanism','sbcNatureFilter','sbcKPEvent'].flatMap(id=>{const el=$(id);return el?[[id,el.type==='checkbox'?el.checked:el.value]]:[];}));const kpWasOpen=!!$('sbcKPSection')?.open;
  const active=d.evidence.filter(e=>e.dasha==='active').length, pd=partnerData, areaTones=M?.dailyAreas(d).areas||[];
  $('sbcChartTop').innerHTML=scopeMarkup(`
  <div class="sbc-meta"><strong>${esc(b.name||'Selected native')}</strong> · ${esc(b.city||'birth location')} · ${esc(b.date.toLocaleString())} (UTC offset ${esc(b.utcOff)})<br>Birth coordinates ${esc(b.lat)}, ${esc(b.lon)} · ${esc(b.ayan)} · ${esc(ctx.ephemeris)} · ${esc(ctx.nodeMode)} node · whole-sign D1 houses<br>Transit UTC: ${esc(date().toISOString())}<br>Vimshottari: ${esc(d.dasha.map(x=>x.level+' '+x.lord).join(' / ')||'Unavailable')}</div>
  <div class="sbc-stats"><div><span>Mapped anchors</span><strong>${d.anchors.filter(a=>a.cell).length}/5</strong></div><div><span>Transit contacts</span><strong>${d.evidence.length}</strong></div><div><span>Dasha active</span><strong>${active}</strong></div></div>
  ${mode==='business'?'<div id="sbcDailyMarketHost"></div>':''}
  <div class="sbc-section-head"><h4>9 × 9 Sarvatobhadra Chakra · 81 cells</h4><label>Planet rays <select id="sbcPlanet"><option value="">All</option>${d.points.map(p=>`<option>${esc(p.planet)}</option>`).join('')}</select></label></div>
  <div class="sbc-legend"><span class="sbc-anchor-mark">Natal anchor</span><span class="sbc-sensitive-mark">Sensitive star</span><span class="sbc-hit-mark">Contact</span><span>Natal / transit markers retain their row identity; uncoloured mode uses original blue/orange and green/violet owner colours. N/P mark owner contact badges. L: Latta · U: solar Upagraha; outer ruler shows sign, pada and navamsa. Cell badges summarize all observed Vedha and occupancy; yellow fill marks Panchka anchors. Solid native and dashed partner rays.</span></div>${D?.legend()||''}
  <div class="sbc-toggle"><label><input id="sbcShowRays" type="checkbox" checked> Rays</label><label><input id="sbcShowNumbers" type="checkbox" checked> Reference cell numbers</label><label><input id="sbcShowNature" type="checkbox" checked> Colour by benefic / malefic nature</label><label><input id="sbcShowSensitive" type="checkbox" checked> Sensitive / Latta / Upagraha</label><label><input id="sbcShowTara" type="checkbox"> Nadi labels</label><label><input id="sbcShowNatal" type="checkbox" checked> Natal</label><label><input id="sbcShowTransit" type="checkbox" checked> Transit</label><label><input id="sbcShowPada" type="checkbox" checked> Outer Pada / Navamsa / sound</label>${pd?'<label><input id="sbcShowPartner" type="checkbox" checked> Partner overlay</label>':''}</div>
  <div class="sbc-controls">${V.controls()}</div>${V.legend()}
  <div class="sbc-grid-scroll"><div class="sbc-grid-caption">EAST · NE upper left / SE upper right · clockwise nakshatra sequence</div><div id="sbcFrame"></div><div class="sbc-grid-caption">WEST · NW lower left / SW lower right · North left / South right</div></div>
  <p class="sbc-muted">Outer bands: D1 Rashi number, D9 Navamsa sign number, Pada (1–4), name syllable; tags N/T/PN/PT show occupied quarters. Lord colours are independent of benefic/malefic Tara and current contact badges. Yellow inset = birth Panchka.</p>
  `);
  $('sbcChartBottom').innerHTML=scopeMarkup(`
  <div id="sbcTaraMatrix"></div>
  <div id="sbcVideoCheck">${V.transcript(d)}</div>
  <div id="sbcCellDetail" class="sbc-cell-detail" role="status">Select a cell to inspect its contacts and planetary placements.</div>
  ${pd?`<h4>Partner comparison — ${esc(partnerCtx.birth.name)}</h4><div class="sbc-meta">${esc(partnerCtx.localBirthLabel)} · UTC offset ${esc(partnerCtx.birth.utcOff)} · ${esc(partnerCtx.birth.city)} · ${esc(partnerCtx.birth.ayan)} · ${esc(partnerCtx.ephemeris)}<br>Partner Dasha: ${esc(pd.dasha.map(x=>x.level+' '+x.lord).join(' / ')||'Unavailable')}<br>Partner anchors ${pd.anchors.filter(a=>a.cell).length}/5 · Contacts ${pd.evidence.length} · Active ${pd.evidence.filter(e=>e.dasha==='active').length} · ${esc(pd.status)}</div>
  ${table(['Theme','Native active / total','Native nature','Partner active / total','Partner nature'],compareReports(d,pd).map(x=>[x.area,x.native.active+' / '+x.native.contacts,areaTones.find(a=>a.area===x.area)?.grade||'undetermined',x.partner?x.partner.active+' / '+x.partner.contacts:'Unavailable',M?.dailyAreas(pd).areas.find(a=>a.area===x.area)?.grade||'undetermined']))}
  <details class="sbc-details"><summary>Partner anchors and transit evidence</summary>${table(['Anchor','Cell'],pd.anchors.map(x=>[x.name,x.label||'Not specified']))}${table(['Planet / mechanism','Target','Dasha','Houses','Nature'],pd.evidence.map(e=>[e.planet+' · '+e.mechanism,e.target,e.dasha,e.houseLords.join(', '),e.nature]))}<p>${esc(pd.gaps.join(' · '))}</p></details>`:' '}
  <details class="sbc-details" id="sbcKPSection"><summary>SBC · KP · Vimshottari cross-reference</summary>
  <p class="sbc-muted">Select a traditional KP life-event rule to inspect the cusp test, active Dasha links and SBC contacts separately. KP uses unequal Placidus houses; SBC uses whole signs. Matching house numbers do not imply identical geometry or independent verification.</p>
  <label>KP rule <select id="sbcKPEvent">${(K?.eventKeys()||[]).map(x=>`<option value="${esc(x.id)}"${x.id==='business'?' selected':''}>${esc(x.label)}</option>`).join('')}</select></label><div id="sbcKPResult" aria-live="polite"></div></details>
  <h4>Panchka — five birth-sensitive anchors</h4>
  <p class="sbc-muted">Selected rule: ${esc(d.convention.motion==='rau'?'Rau & Choudhary (printed pp. 5–11, 18–20, 31–32)':'Previous guide')} · ${esc(d.convention.counts)}. Birth-pada sound: <strong>${esc(d.birthSound?.syllable||'Not resolved')}</strong>. ${esc(d.birthSound?.reason||'')}</p>
  ${table(['Panchka','Cell no.','Benefic planets','Malefic planets','Observed contact nature'],d.anchors.map(a=>{const rows=E.chartContacts(d).filter(x=>x.cellId===a.cell);return [a.name,E.cells.find(c=>c.id===a.cell)?.number??'—',[...new Set(rows.filter(x=>x.nature==='supportive').map(x=>x.planet))].join(', ')||'—',[...new Set(rows.filter(x=>x.nature==='challenging').map(x=>x.planet))].join(', ')||'—',M?.summarize(rows,!!a.cell&&!d.missingTransit.length).grade||'undetermined'];}))}
  ${table(['Anchor','Mapped cell','Asta (solar direction zone)'],d.anchors.map((a,i)=>[a.name,a.label||'Not specified',d.asta[i].affected===null?'Not evaluated':d.asta[i].affected?'Within solar zone':'Outside solar zone']))}
  <h4>Current traditional themes</h4>
  <div class="sbc-themes">${d.themes.map(t=>{const tone=areaTones.find(a=>a.area===t.area)?.grade;return `<article class="sbc-tone-border sbc-tone-${M?.tone(tone)||'undetermined'}"><strong>${esc(t.area)}</strong><p>${D?.badge(tone)||''}</p><p>${esc(t.summary)}</p><small>${t.active} Dasha-active / ${t.contacts} contacts</small></article>`;}).join('')}</div>
  <p class="sbc-muted">These are traditional astrology associations, not verified event forecasts. Contact counts do not imply odds or severity. Do not use them as health, financial or safety advice.</p>
  <div class="sbc-section-head"><h4>Transit evidence</h4><label><input type="checkbox" id="sbcActiveOnly"> Dasha-active only</label></div>
  <label class="sbc-filter-label">Nature <select id="sbcNatureFilter"><option value="">All natures</option>${Object.entries(M?.PALETTE||{}).map(([k,v])=>`<option value="${esc(k)}">${esc(v.label)}</option>`).join('')}</select></label>
  <label class="sbc-filter-label">Mechanism <select id="sbcMechanism"><option value="">All mechanisms</option>${[...new Set(d.evidence.map(e=>e.mechanism))].map(m=>`<option>${esc(m)}</option>`).join('')}</select></label>
  <div id="sbcEvidence"></div>
  <details class="sbc-details"><summary>Planetary positions, motion and dignity</summary>${table(['Planet','Sidereal °','Star / pada','Navamsa (D9)','Grid star','Speed °/day','Vedha motion','Nature','Dignity','Sign relation / Bala','Traditional effect units'],d.points.map(p=>[p.planet,p.sid.toFixed(4),p.name+' P'+p.pada,E.padaNavamsas(p.name)[p.pada-1]?.navamsa||'—',p.gridStar,p.speed===null?'Unavailable':p.speed.toFixed(4),p.motion,p.nature,p.dignity+' ×'+p.multiplier,p.strength?p.strength.relation+' / '+p.strength.base+'%':'—',p.strength?.weighted??'—']))}</details>
  <h4>Exact Pada Vedha · target audit</h4>
  <p class="sbc-muted">Front-only mirrored quarters (P1↔P4, P2↔P3). Star-level diagonal contacts and occupancy are separate. Unresolved does not mean safe.</p>
  ${table(['Target','Quarter','D9 sign no.','Nature','Exact front ray','Different quarter','Unresolved star-only','Same-quarter occupancy','Coverage'],[{role:'Birth Janma',target:d.moon},{role:'88th birth quarter',target:d.p88},{role:'Transit Moon',target:d.points.find(x=>x.planet==='Moon')},...d.natalPoints.map(p=>({role:'Natal '+p.planet,target:p}))].map(({role,target})=>{const q=E.padaAudit(d,target);return [role,(q.targetStar||'—')+' P'+(q.targetPada??'—'),q.navamsa??'—',q.grade,q.exact.map(r=>r.planet+' '+r.nature).join(', ')||'—',q.otherQuarter.map(r=>r.planet+' P'+r.targetPada).join(', ')||'—',q.starOnly.map(r=>r.planet+' '+r.direction).join(', ')||'—',q.occupancy.map(r=>r.planet).join(', ')||'—',q.coverage];}))}
  <details class="sbc-details"><summary>Exact front-quarter paths</summary>${table(['Planet','Target star','Target Pada','Navamsa sign no.','Status'],d.allRays.filter(x=>x.direction==='Front').map(x=>[x.planet,x.frontPada?.targetStar||'—',x.frontPada?.targetPada||'—',x.frontPada?.navamsa||'—',x.frontPada?.status==='calculated'?'Mirrored ordinary quarter':x.frontPada?.reason||'Not evaluated']))}<p>Front-quarter contacts refine star-level contacts, rather than independent confirmations. The cited Navamsa rule is front-only; diagonal contacts are star-level. The overlapping Abhijit span has no verified four-quarter degree mapping.</p></details>
  <details class="sbc-details"><summary>Latta, 88th Pada, sensitive stars and Sun Upagrahas</summary><p>Latta target is counted from each transit graha in the reference convention; earlier guide uses the equivalent Janma-based transit trigger. Reference Upagrahas use 28 stars per printed p.18 worked example. 88th pada: <strong>${esc(d.p88.name)} · P${d.p88.pada}</strong> (27-star inclusive count)</p>${table(['Latta planet','From star','Count / direction','Target star'],d.latta.map(x=>[x.planet,x.from||'Janma',x.offset+' '+(x.direction||'forward'),x.name]))}${table(['Sensitive point','Offset','Star'],d.sensitive.map(x=>[x.label,x.offset,x.name]))}${table(['Upagraha','Sun offset','Star'],d.upagrahas.map(x=>[x.name,x.offset,x.star]))}</details>
  <details class="sbc-details" id="sbcSymbolicSection"><summary>Reference Paksha / daily / moment symbolic chakra (Chapter 5)</summary><p class="sbc-muted">Separate traditional offset method: positions other than the selected Sun or Moon are symbolic, not Swiss Ephemeris transits. For fortnight mode select the first instant of the intended fortnight manually. This chart never contributes to actual transit, KP, daily or commodity calculations.</p><label>Symbolic chart <select id="sbcSymbolicKind"><option value="day">Daily · Moon seed (Table IX)</option><option value="fortnight">Fortnight · Sun seed (Table VIII)</option><option value="moment">Moment · Sun seed (Table X)</option></select></label><div id="sbcSymbolicResult"></div></details>
  <details class="sbc-details"><summary>Special Malefic Transit (SMT) reference matrix</summary>${table(['Natal planet','Transit planet / offset'],Object.entries(E.constants.SMT).map(([p,s])=>[p,s.map(([t,n])=>t+' '+n).join(' · ')]))}</details>
  <details class="sbc-details"><summary>Quarter coverage — diagonal and Abhijit</summary>${table(['Planet','Direction','Scope','Reason'],d.allRays.map(r=>[r.planet,r.direction,r.quarterCoverage?.status||'unavailable',r.quarterCoverage?.reason||r.frontPada?.rule||'—']))}<p>Abhijit is an overlapping interval of 276°40′–280°53′20″, not four ordinary 3°20′ padas. No invented equal-quarter mapping is applied. The planet positions retain the ordinary 27-star pada separately from the 28-star grid placement.</p></details>
  ${mode!=='business'?'<div id="sbcDailyMarketHost"></div>':''}
  <div id="sbcExtendedHost"></div>
  <h4>Transit timeline</h4>
  <p class="sbc-muted">Boundary-assisted mode solves longitude/pada, Abhijit, Moon phase, speed and configured solar-elongation crossings plus stored Dasha changes. It samples between roots. Observed numerical brackets target ≤1 second; repeated unseen reversals and near-simultaneous boundaries may still be missed. Optional KP sub/sub-sub roots and lord-state intervals use the same Vimshottari proportions as the app's KP calculator (up to 7 days). Legacy sampled mode remains available.</p>
  <div class="sbc-actions"><label>Until <input id="sbcTimelineEnd" type="date" value="${localInput(Math.min((endDate&&Number.isFinite(new Date(endDate).getTime()))?new Date(endDate).getTime():date().getTime()+7*86400000,date().getTime()+30*86400000)).slice(0,10)}"></label><label>Timing method <select id="sbcTimelineMode"><option value="boundaries">Boundary-assisted (1 sec brackets)</option><option value="sampled">Sampled (1 min brackets)</option></select></label><label>KP longitude boundaries <select id="sbcKPDepth"><option value="0">Off · SBC only</option><option value="2">KP sub-lord</option><option value="3">KP sub-sub-lord</option></select></label><label>Coarse step <select id="sbcTimelineStep"><option value="3600000">1 hour</option><option value="900000">15 minutes</option><option value="21600000">6 hours</option></select></label><button id="sbcTimelineRun" class="btn" type="button">Refine timeline</button><button id="sbcTimelineCancel" class="btn" type="button" disabled>Cancel</button></div><div id="sbcTimeline" aria-live="polite"></div>
  <details class="sbc-details"><summary>Source conventions and coverage (Rau & Choudhary / previous guide)</summary><ul>${[...d.gaps,...d.limits,'Abhijit grid span 276°40′ to 280°53′20″; offsets and padas use ordinary 27-star zodiac.','Name suggestions use explicit Devanagari/IAST and candidate Latin transliteration. Confirm the suggested grid cells; ambiguous name sounds are not assigned automatically.','Rau mode: Mars 46′11″, Mercury 113′32″, Jupiter 14′04″, Venus 75′42″, Saturn 7′45″ per day, strict greater-than. Moon is benefic on tithi 5–25 inclusive; Mercury is malefic with a malefic in the same ordinary pada.','Printed chart I weekday placement is used; printed prose table is inconsistent. No weekday is counted as Panchka.','Special corner and linked-letter Vedha are listed as separate contacts; strength units are not percentages of likelihood.','Measured convention uses direct speed above nominal mean (Mars 0.524, Mercury/Venus 0.986, Jupiter 0.0831, Saturn 0.0335 °/day). This threshold is an explicit working assumption, not a universally verified SBC rule.','Front ray hits opposite star only; fast/retro rays traverse diagonal cells. Luminaries/nodes cast all three.','Dignity uses sign-level exaltation/debilitation and retrograde multipliers descriptively.'].map(x=>'<li>'+esc(x)+'</li>').join('')}</ul><p>Sources: N.N. Krishna Rau &amp; V.B. Choudhary, <em>Sarvatobhadra Chakra</em>, 1962; 2013 edited version supplied by user (printed pp. 5–11, 18–20, 25, 31–32); supplied guide §§2–5 and screenshot; <a href="https://ayurastro.com/assets/sarvatobhadra-chakra-guide.pdf" target="_blank" rel="noopener">Abhijit placement convention</a>; <a href="https://www.panchang.now/guides/sarvatobhadra-chakra" target="_blank" rel="noopener">tithi/weekday mapping</a>; <a href="https://www.scribd.com/document/651620255/Mystics-of-Sarvatobhadra-Chakra-and-Astrological-Predictions-MK-Agarwal-Chi" target="_blank" rel="noopener">Agarwal p.35 front-quarter convention</a>.</p></details>`);
  const controls=['sbcPlanet','sbcShowRays','sbcShowNature','sbcShowSensitive','sbcShowNatal','sbcShowTransit','sbcShowPada','sbcShowNumbers','sbcShowTara','sbcChartTheme','sbcTaraPolicy'];
  for(const [id,value] of savedControls){const el=$(id);if(!el)continue;if(el.type==='checkbox')el.checked=value;else if(Array.from(el.options||[]).some(o=>o.value===value))el.value=value;}if(kpWasOpen)$('sbcKPSection').open=true;
  controls.forEach(id=>$(id).addEventListener('change',drawGrid));$('sbcShowPartner')?.addEventListener('change',drawGrid);
  $('sbcActiveOnly').addEventListener('change',drawEvidence);$('sbcMechanism').addEventListener('change',drawEvidence);$('sbcNatureFilter').addEventListener('change',drawEvidence);
  $('sbcTimelineRun').addEventListener('click',scan);$('sbcTimelineCancel').addEventListener('click',()=>{seq++;$('sbcTimeline').textContent='Scan cancelled.';$('sbcTimelineRun').disabled=false;$('sbcTimelineCancel').disabled=true;});
  $('sbcKPEvent').addEventListener('change',drawKP);
  $('sbcKPSection').addEventListener('toggle',()=>{if($('sbcKPSection').open)drawKP();});
  $('sbcSymbolicKind').addEventListener('change',drawSymbolic);
  $('sbcSymbolicSection').addEventListener('toggle',()=>{if($('sbcSymbolicSection').open)drawSymbolic();});
  drawGrid();drawEvidence();
  if(root.SBC_EXTENDED_UI){
   const cs={native:ctx,...(partnerCtx?{partner:partnerCtx}:{})},os={native:options(),...(partnerCtx?{partner:partnerOptions()}:{})};
   root.SBC_EXTENDED_UI.mountPersonal($('sbcExtendedHost'),{date:date(),contexts:cs,reports:{native:data,...(partnerData?{partner:partnerData}:{})},evaluate:(at,id)=>id==='native'?evaluateAt(new Date(at),cs.native,os.native):evaluatePartnerAt(new Date(at),cs.partner,os.partner)});
  }
  if(D){
   const cs={native:ctx,...(partnerCtx?{partner:partnerCtx}:{})},os={native:options(),...(partnerCtx?{partner:partnerOptions()}:{})};
   D.mount($('sbcDailyMarketHost'),{date:date(),contexts:cs,settings:os,evaluate:(at,id)=>id==='native'?evaluateAt(new Date(at),cs.native,os.native):evaluatePartnerAt(new Date(at),cs.partner,os.partner),transitAt:(at,id)=>transitAt(new Date(at),cs[id])});
  }
 }
 function drawSymbolic(){
  const result=$('sbcSymbolicResult'),x=E.symbolicLayout(data.points,$('sbcSymbolicKind').value);
  if(!x){result.textContent='Seed longitude unavailable.';return;}
  result.innerHTML='<p><strong>Seed: '+esc(x.seed+' · '+x.seedStar)+'</strong> · inclusive 28-star offsets. No astronomical positions inferred.</p><div class="sbc-grid-scroll"><div class="sbc-symbolic-grid" aria-label="Symbolic 81 cell chakra">'+E.cells.map(c=>'<div class="sbc-symbolic-cell '+(c.type==='nakshatra'?'sbc-symbolic-star':'')+'"><small>'+c.number+'</small><span>'+esc(c.referenceLabel)+'</span><strong>'+esc(x.points.filter(p=>p.cellId===c.id).map(p=>ABB[p.planet]).join(' '))+'</strong></div>').join('')+'</div></div>'+table(['Graha','Inclusive offset','Symbolic nakshatra'],x.points.map(p=>[p.planet,p.offset,p.star]));
 }
 function drawKP(){
  const el=$('sbcKPResult'),key=$('sbcKPEvent').value;
  if(!K||!key){el.textContent='KP bridge/provider unavailable.';return;}
  const report=(r,c)=>{
   const kp=K.crossReference(r,K.natalKP(c),key);
   if(kp.status!=='calculated')return '<h5>'+esc(c.birth.name||'Native')+'</h5><p>'+esc(kp.reason)+'</p>';
   const h=a=>a.length?a.join(', '):'—';
   return '<section class="sbc-kp-profile"><h5>'+esc(kp.profile)+' · '+esc(kp.eventLabel)+'</h5><p class="sbc-muted">Ayanamsa '+esc(kp.ayanamsa)+' · '+esc(kp.method)+'</p>'+
    table(['KP rule stage','Result'],[['Cusp '+kp.cusp+' sub-lord',kp.csl||'Unavailable'],['Natal cusp rule',kp.promise.status],['Cusp support / caution',h(kp.promise.positive)+' / '+h(kp.promise.negative)],['MD/AD rule',kp.timing],['MD/AD matched houses',h(kp.matched)],['PD support',kp.pdSupport?h(kp.pdSupport):'Unavailable']])+
    table(['Dasha level','Lord','Star / sub','KP houses','Rule support','Rule caution'],kp.rows.map(x=>[x.level,x.lord,(x.star||'—')+' / '+(x.sub||'—'),h(x.houses),h(x.support),h(x.caution)]))+
    '<details class="sbc-details"><summary>Individual SBC contacts with KP significators ('+kp.contacts.length+')</summary>'+table(['Planet / contact','Target','SBC Dasha','SBC whole-sign','KP Placidus','KP support / caution','Transit NL / SL','Transit Dasha lord matches','Contact planet Dasha levels'],kp.contacts.map(e=>[e.planet+' · '+e.mechanism,e.target,e.dasha,h(e.sbcHouses),h(e.kpHouses),h(e.support)+' / '+h(e.caution),(e.transitStarLord||'—')+' / '+(e.transitSubLord||'—'),h(e.transitDashaLevels),h(e.levels)]))+'</details><p class="sbc-muted">'+esc(kp.note)+'</p></section>';
  };
  el.innerHTML=report(data,ctx)+(partnerData?report(partnerData,partnerCtx):'')+'<p class="sbc-muted">A failed KP cusp rule stops KP timing promotion; SBC evidence remains visible. These are traditional calculations, not event likelihoods or financial, health or safety guidance.</p>';
 }

 function drawGrid(){
  const d=data,filter=$('sbcPlanet').value, natureColor=$('sbcShowNature').checked, showRays=$('sbcShowRays').checked,showSensitive=$('sbcShowSensitive').checked,showNatal=$('sbcShowNatal').checked,showTransit=$('sbcShowTransit').checked,showPada=$('sbcShowPada').checked,showNumbers=$('sbcShowNumbers').checked,showTara=$('sbcShowTara').checked;
  const sensitive=new Set(d.sensitive.map(x=>x.name)),anchors=new Set(d.anchors.map(a=>a.cell).filter(Boolean)),hits=new Set(d.evidence.filter(e=>!filter||e.planet===filter).map(e=>e.cellId));
  const theme=$('sbcChartTheme').value,policy=$('sbcTaraPolicy').value,pd=$('sbcShowPartner')?.checked?partnerData:null,partnerAnchors=new Set(pd?.anchors.map(a=>a.cell).filter(Boolean)||[]),partnerHits=new Set(pd?.evidence.filter(e=>!filter||e.planet===filter).map(e=>e.cellId)||[]);
  const bandReports=[...(showNatal?[{report:d,tag:'N',kind:'natalPoints'},...(pd?[{report:pd,tag:'PN',kind:'natalPoints'}]:[])]:[]),...(showTransit?[{report:d,tag:'T',kind:'points'},...(pd?[{report:pd,tag:'PT',kind:'points'}]:[])]:[])].map(x=>filter&&x.kind==='points'?{...x,report:{...x.report,points:x.report.points.filter(p=>p.planet===filter)}}:x);
  $('sbcFrame').innerHTML=scopeMarkup(V.frame('<div id="sbcGrid" class="sbc-grid '+(theme==='contact'?'':'sbc-ref-colors')+'" aria-label="Sarvatobhadra 81-cell grid"></div>',{bands:showPada,reports:bandReports}));
  $('sbcTaraMatrix').innerHTML=V.matrix(d,policy)+(pd?'<details class="sbc-details"><summary>Partner Navatara matrix</summary>'+V.matrix(pd,policy)+'</details>':'');
  const grid=$('sbcGrid'),nativeContacts=E.chartContacts(d),partnerContacts=E.chartContacts(pd||{});
  const marker=(p)=>natureColor&&M?'<span class="sbc-tone sbc-tone-'+M.tone(p.nature)+'" title="'+esc(M.PALETTE[M.tone(p.nature)].label+' · D9 '+(E.padaNavamsas(p.name)[p.pada-1]?.navamsa||'—'))+'">'+ABB[p.planet]+p.pada+'</span>':ABB[p.planet]+p.pada;
  const cellTone=(report,id,tag)=>{
   const rows=(report===d?nativeContacts:report===pd?partnerContacts:[]).filter(e=>e.cellId===id&&(!filter||e.planet===filter));
   if(!natureColor||!M||!rows.length)return '';
   const grade=M.summarize(rows,true).grade;
   return '<span class="sbc-tone sbc-cell-contact sbc-tone-'+grade+'" title="'+esc(tag+' · '+M.PALETTE[grade].label)+'">'+tag+' '+esc({supportive:'+',challenging:'−',mixed:'±',neutral:'0',conditional:'?',undetermined:'?'}[grade])+'</span>';
  };
  grid.innerHTML=E.cells.map(c=>{
   const nat=showNatal?d.natalPoints.filter(p=>p.gridCell===c.id):[],tr=showTransit?d.points.filter(p=>p.gridCell===c.id&&(!filter||p.planet===filter)):[];
   const pnatal=showNatal&&pd?pd.natalPoints.filter(p=>p.gridCell===c.id):[], ptr=showTransit&&pd?pd.points.filter(p=>p.gridCell===c.id&&(!filter||p.planet===filter)):[];
   const contacts=nativeContacts.filter(e=>e.cellId===c.id&&(!filter||e.planet===filter)),grade=contacts.length&&natureColor&&M?M.summarize(contacts,true).grade:null;
   const cls=['sbc-cell',grade?'sbc-contact-'+grade:'','sbc-'+c.type,anchors.has(c.id)?'is-anchor':'',showSensitive&&sensitive.has(c.label)?'is-sensitive':'',hits.has(c.id)?'is-hit':'',partnerAnchors.has(c.id)?'is-partner-anchor':'',partnerHits.has(c.id)?'is-partner-hit':''].join(' ');
   const labels=showSensitive&&c.type==='nakshatra'?[...d.sensitive.filter(x=>x.name===c.label).map(x=>x.label),...d.latta.filter(x=>x.name===c.label).map(x=>'L:'+ABB[x.planet]),...d.upagrahas.filter(x=>x.star===c.label).map(x=>'U:'+x.name)]:[];
   const nadi=showTara&&c.type==='nakshatra'?root.SBC_EXTENDED?.nadiFor(c.label):null;
   const extra=nadi?'<small title="'+esc(nadi.name+' · '+nadi.lord)+'">'+esc(nadi.name+' · '+nadi.lord)+'</small>':'';
   const ruler=V.taraBadge(c,d,policy),bg=V.color(c,d,theme,policy);
   const t=c.type==='tithi'?({Nanda:'1, 6, 11 · Su/Tu',Bhadra:'2, 7, 12 · Mo/We',Jaya:'3, 8, 13 · Th',Rikta:'4, 9, 14 · Fr',Purna:'5, 10, 15, 30 · Sa'})[c.label]:'';
   return `<button type="button" class="${cls}"${bg?' style="--sbc-ref-bg:'+bg+'"':''} data-cell="${c.id}" aria-label="${esc(c.label)} row ${c.r+1} column ${c.c+1}" title="Cell ${c.number} · ${esc(c.referenceLabel)}">${showNumbers?'<small class="sbc-cell-number">'+c.number+'</small>':''}<span class="sbc-cell-label">${V.label(c,theme)}</span>${t?'<small>'+t+'</small>':''}${ruler}${extra}${labels.length?'<small class="sbc-sensitive-label" title="'+esc(labels.join(' · '))+'">'+esc(labels.join(' · '))+'</small>':''}<span class="sbc-natal" title="Native natal">${nat.length&&natureColor?'N: ':''}${nat.map(marker).join(' ')}</span><span class="sbc-transit" title="Native transit">${tr.length&&natureColor?'T: ':''}${tr.map(marker).join(' ')}</span><span class="sbc-partner-natal" title="Partner natal">${pnatal.length&&natureColor?'PN: ':''}${pnatal.map(marker).join(' ')}</span><span class="sbc-partner-transit" title="Partner transit">${ptr.length&&natureColor?'PT: ':''}${ptr.map(marker).join(' ')}</span><span class="sbc-cell-contact-row">${cellTone(d,c.id,'N')}${cellTone(pd,c.id,'P')}</span></button>`;
  }).join('');
  if(showRays){
   const colors={Front:'#97a7b8',Vama:'#51d4b0',Dakshina:'#fa8090'};
   const lines=[...d.allRays.map(r=>({...r,partner:false})),...(pd?.allRays||[]).map(r=>({...r,partner:true}))].filter(r=>!filter||r.planet===filter).map(r=>{
    const a=E.cells.find(c=>c.id===r.from),z=E.cells.find(c=>c.id===r.path.at(-1));if(!z)return '';
    const point=(c,p)=>{const f=(p-.5)/4;return c.side==='East'?[c.c+f,c.r+.5]:c.side==='West'?[c.c+1-f,c.r+.5]:c.side==='South'?[c.c+.5,c.r+f]:[c.c+.5,c.r+1-f];};
    const fp=r.frontPada?.status==='calculated'?r.frontPada:null,xy=fp?point(a,fp.sourcePada):[a.c+.5,a.r+.5],uv=fp?point(z,fp.targetPada):[z.c+.5,z.r+.5];
    return `<line x1="${xy[0]}" y1="${xy[1]}" x2="${uv[0]}" y2="${uv[1]}" stroke="${natureColor&&M?M.PALETTE[M.tone(r.nature)].ray:r.partner?'#d9b5ff':colors[r.direction]}" stroke-width=".035" stroke-dasharray="${r.partner?'0.12 0.07':natureColor?'none':r.direction==='Front'?'0.08 0.08':'none'}" opacity="${filter?.length?'.95':'.26'}"/>`;
   }).join('');
   grid.insertAdjacentHTML('beforeend','<svg class="sbc-rays" viewBox="0 0 9 9" preserveAspectRatio="none" aria-hidden="true">'+lines+'</svg>');
  }
  grid.querySelectorAll('[data-cell]').forEach(btn=>btn.addEventListener('click',()=>{
   grid.querySelectorAll('.is-selected').forEach(x=>x.classList.remove('is-selected'));btn.classList.add('is-selected');
   const id=btn.dataset.cell,c=E.cells.find(x=>x.id===id);
   const anchors=d.anchors.filter(a=>a.cell===id).map(a=>a.name),natal=d.natalPoints.filter(p=>p.gridCell===id).map(p=>p.planet+' P'+p.pada),transit=d.points.filter(p=>p.gridCell===id).map(p=>p.planet+' P'+p.pada),rays=d.allRays.filter(r=>r.path.includes(id)).map(r=>r.planet+' '+r.direction+(r.frontPada?.status==='calculated'?' P'+r.frontPada.targetPada:''));
   $('sbcCellDetail').innerHTML='<strong>'+'Cell '+c.number+' · '+esc(c.referenceLabel)+' · '+esc(c.type)+'</strong>'+ (c.type==='nakshatra'?'<div>'+V.quarters(c).map(q=>esc(V.quarterLabel(q))).join(' · ')+(c.label==='Abhijit'?'Abhijit overlap · ordinary padas not assigned':'')+'</div>':'')+'<br>'+esc(['All contacts: '+(nativeContacts.filter(x=>x.cellId===id).map(x=>x.planet+' '+x.direction+' ('+x.nature+')').join(', ')||'none'),'Anchors: '+(anchors.join(', ')||'none'),'Natal: '+(natal.join(', ')||'none'),'Transit: '+(transit.join(', ')||'none'),'Vedha paths: '+(rays.join(', ')||'none'),...(pd?['Partner anchors: '+(pd.anchors.filter(a=>a.cell===id).map(a=>a.name).join(', ')||'none'),'Partner natal: '+(pd.natalPoints.filter(p=>p.gridCell===id).map(p=>p.planet+' P'+p.pada).join(', ')||'none'),'Partner transit: '+(pd.points.filter(p=>p.gridCell===id).map(p=>p.planet+' P'+p.pada).join(', ')||'none'),'Partner rays: '+(pd.allRays.filter(r=>r.path.includes(id)).map(r=>r.planet+' '+r.direction+(r.frontPada?.status==='calculated'?' P'+r.frontPada.targetPada:'')).join(', ')||'none')]:[])].join(' | '));
  }));
 }
 function drawEvidence(){
  const filter=$('sbcMechanism').value,active=$('sbcActiveOnly').checked,nature=$('sbcNatureFilter').value;
  const ev=data.evidence.filter(e=>(!filter||e.mechanism===filter)&&(!active||e.dasha==='active')&&(!nature||e.nature===nature)).sort((a,b)=>(b.dasha==='active')-(a.dasha==='active'));
  $('sbcEvidence').innerHTML=ev.length?ev.map(e=>`<article class="sbc-evidence sbc-tone-border sbc-tone-${M?.tone(e.nature)||'undetermined'}"><div class="sbc-evidence-top"><strong>${esc(e.planet)} · ${esc(e.mechanism)}</strong>${D?.badge(e.nature,false)||''}<span class="sbc-dasha ${e.dasha==='active'?'active':''}">${esc(e.dasha)}</span></div><div>${esc(e.transitStar||'')} P${esc(e.transitPada||'')} → ${esc(e.target)} ${e.direction?' · '+esc(e.direction):''}</div><p>${esc(e.interpretation)}</p><small>${esc(e.houseLords.join(' · '))} · ${esc(e.areas.join(', '))}</small><details><summary>Rule evidence</summary><small>${esc(e.rule)}; ${esc(e.natureRule)}${e.compound?' · '+esc(e.compound):''}.</small></details></article>`).join(''):'<p class="sbc-muted">No contacts match this filter. This is not a forecast of absence.</p>';
 }
 async function scan(){
  const target=$('sbcTimeline'),button=$('sbcTimelineRun'),cancelButton=$('sbcTimelineCancel'),my=++seq,start=date(),finish=new Date($('sbcTimelineEnd').value+'T23:59:59'),opt=options(),context=ctx,pc=partnerCtx,popt=partnerOptions();
  const span=finish-start;
  if(!Number.isFinite(span)||span<0||span>31*86400000){target.textContent='Choose an end date within 30 calendar days.';return;}
  if(!R){target.textContent='Refinement engine not loaded.';return;}
  button.disabled=true;cancelButton.disabled=false;target.textContent='Scanning and refining observed changes…';
  const current=()=>seq===my&&target.isConnected;
  try{
   const boundaryMode=$('sbcTimelineMode').value==='boundaries', stepMs=Number($('sbcTimelineStep').value),kpDepth=Number($('sbcKPDepth').value);
   if(kpDepth&&!boundaryMode)throw Error('Select boundary-assisted mode for KP subdivision roots.');
   if(kpDepth&&!root.KP_PREDICTION_13?.kplords)throw Error('KP lord calculator unavailable.');
   if(kpDepth&&span>7*86400000)throw Error('KP subdivision root scans are limited to 7 days. Shorten the end date.');
   opt.kpDepth=kpDepth;popt.kpDepth=kpDepth;
   const kpRows=(report,owner)=>!kpDepth?[]:report.points.map(p=>{
    const l=root.KP_PREDICTION_13.kplords(p.sid),lords=[l.nakLord,l.subLord,...(kpDepth===3?[l.subSubLord]:[])],chain=report.dasha.filter(d=>lords.includes(d.lord));
    const target=lords.join(' / ');
    return {id:'KP|'+p.planet+'|'+target,owner,planet:p.planet,mechanism:kpDepth===3?'KP NL/SL/SSL':'KP NL/SL',target,dasha:chain.length?'KP lord match':'KP no match',nature:'conditional',compound:chain.map(d=>d.level+' '+d.lord).join(' / ')};
   });
   if(boundaryMode&&!B)throw Error('Boundary solver not loaded.');
   const owner=(id,c,o)=>({id,options:o,dashaTimes:B?.dashaCuts({tree:c.tree,birth:c.birth,basis:c.treeBasis||'birthWall',start:+start,end:+finish})||[]});
   const owners=[owner('native',context,opt),...(pc?[owner('partner',pc,popt)]:[])];
   const runner=boundaryMode?B.scanBoundaryAssisted:R.scanRefined;
   const scanned=await runner({start:+start,end:+finish,stepMs,toleranceMs:boundaryMode?1000:60000,owners,evaluateSnapshot:(at,id)=>transitAt(new Date(at),id==='partner'?pc:context),cancel:()=>!current(),onProgress:p=>{if(current())target.textContent=(p.phase==='boundaries'?'Solving individual boundaries: ':'Evaluating evidence: ')+p.samples+' instants…';},evaluate:at=>{
    const rows=[], x=evaluateAt(new Date(at),context,opt);
    if(x.status==='unavailable'||x.missingTransit.length||x.points.some(p=>p.speed===null))throw Error('Incomplete transit sample; no continuous interval inferred.');
    rows.push(...x.evidence.map(e=>({...e,owner:'native'})),...kpRows(x,'native'));
    if(pc){const y=evaluatePartnerAt(new Date(at),pc,popt);if(y.status==='unavailable'||y.missingTransit.length||y.points.some(p=>p.speed===null))throw Error('Incomplete partner sample.');rows.push(...y.evidence.map(e=>({...e,owner:'partner'})),...kpRows(y,'partner'));}
    return rows;
   }});
   if(!current())return;
   const wins=scanned.intervals,active=wins.filter(w=>w.dasha==='active');
   const bound=(b,clipped)=>b?fmt(b.lo)+' — '+fmt(b.hi):clipped;
   const duration=Math.max(1,scanned.end-scanned.start),pct=n=>Math.min(100,Math.max(0,100*(n-scanned.start)/duration));
   const tones=Object.keys(M.PALETTE),counts=Object.fromEntries(tones.map(t=>[t,wins.filter(w=>timelineNature(w)===t).length]));
   const chartFor=rows=>{
    const chartRows=rows.slice(0,60).map(w=>{const left=pct(w.ingress?.hi??scanned.start),right=pct(w.egress?.lo??scanned.end),nature=timelineNature(w);return '<div class="sbc-timeline-row"><span title="'+esc(w.target)+'">'+esc(w.owner==='partner'?'P':'N')+' · '+esc(w.planet)+' · '+esc(w.mechanism)+'</span><span class="sbc-timeline-nature">'+D.badge(nature,false)+'</span><div class="sbc-timeline-track"><i class="'+(w.owner==='partner'?'partner ':'')+(w.dasha==='active'?'active ':'')+'sbc-tone-'+nature+'" style="left:'+left.toFixed(4)+'%;width:'+Math.max(.25,right-left).toFixed(4)+'%" title="'+esc(w.target)+' · '+esc(M.PALETTE[nature].label)+' · '+esc(w.dasha)+'"></i></div></div>';}).join('');
    return '<div class="sbc-timeline-chart"><div class="sbc-timeline-axis"><span>'+esc(fmt(scanned.start))+'</span><span>'+esc(fmt(scanned.end))+'</span></div>'+chartRows+'<p class="sbc-muted">N native · P partner · colour denotes traditional contact nature; bright Dasha-active, muted background. First '+Math.min(60,rows.length)+' displayed; narrow bars may be visually widened.</p></div>';
   };
   const roots=scanned.boundaryEvents||[];
   const rootTable=boundaryMode?'<details class="sbc-details"><summary>Individual boundary evidence ('+roots.length+')</summary><p class="sbc-muted">'+scanned.angularCount+' angular · '+scanned.scalarCount+' speed · '+scanned.dashaCount+' stored tree boundaries; '+scanned.boundarySampleCount+' provider evaluations. Values use sidereal degrees or °/day; Dasha is the stored tree time. First '+Math.min(250,roots.length)+' displayed.</p>'+table(['Owner','Boundary','Value','Direction','UTC lower','UTC upper'],roots.slice(0,250).map(x=>[x.owner,x.key,x.level===null?'—':x.level.toFixed(6),x.direction,new Date(x.lo).toISOString(),new Date(x.hi).toISOString()]))+'</details>':'';
   target.innerHTML='<p class="sbc-muted">'+scanned.sampleCount+' evaluated instants · '+wins.length+' refined observed intervals · '+active.length+' Dasha-active. Brackets ≤ '+(boundaryMode?'1 second':'1 minute')+'; times are browser-local. '+esc(scanned.limitations)+'</p><div class="sbc-timeline-legend" aria-label="Transit contact nature totals">'+tones.map(t=>'<span>'+D.badge(t,false)+' <b>'+counts[t]+'</b></span>').join('')+'</div><div class="sbc-controls"><label>Contact nature<select id="'+scope+'sbcTimelineNatureFilter"><option value="all">All contacts</option>'+tones.map(t=>'<option value="'+t+'">'+esc(M.PALETTE[t].label)+' ('+counts[t]+')</option>').join('')+'</select></label></div><div id="'+scope+'sbcTimelineFiltered"></div>'+rootTable+'<button type="button" class="btn" id="'+scope+'sbcExportTimeline">Export all intervals and boundaries (JSON)</button>';
   const draw=()=>{const {rows,total}=timelineSelection(wins,$('sbcTimelineNatureFilter').value);
    $('sbcTimelineFiltered').innerHTML='<p class="sbc-muted">Showing '+rows.length+' of '+total+' matching intervals.</p>'+chartFor(rows)+table(['Native / partner','Planet / mechanism','Target','Dasha','Nature','Rule detail','Ingress bracket','Egress bracket'],rows.map(w=>[w.owner,w.planet+' · '+w.mechanism,w.target,w.dasha,timelineNature(w),w.compound||'—',bound(w.ingress,'Present at scan start'),bound(w.egress,'Present at scan end')]));
   };
   $('sbcTimelineNatureFilter').addEventListener('change',draw);draw();
   $('sbcExportTimeline').addEventListener('click',()=>{
    const blob=new Blob([JSON.stringify({method:boundaryMode?'boundary-assisted':'sampled',timeBasis:'UTC epoch milliseconds',native:context.birth.name,partner:pc?.birth.name||null,settings:opt,partnerSettings:pc?popt:null,...scanned},null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='sbc-timeline-'+new Date(scanned.start).toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
   });
  }catch(e){if(current())target.textContent='Timeline unavailable: '+e.message;}finally{if(current()){button.disabled=false;cancelButton.disabled=true;}}
 }
 $('sbcRecalculate').addEventListener('click',render);$('sbcNow').addEventListener('click',()=>{selectedInstant=null;$('sbcDateTime').value=localInput(new Date());render();});
 $('sbcDateTime').addEventListener('change',()=>{selectedInstant=null;ctx&&syncScrubber();});
 // Changes require analysis; mark existing results stale and hide them rather than silently displaying outdated data.
 ['sbcDateTime','sbcMotion','sbcAnchorBasis','sbcPartnerAnchorBasis','sbcSwara','sbcAkshara','sbcNature','sbcAbhijit','sbcPartnerSwara','sbcPartnerAkshara'].forEach(id=>$(id).addEventListener('change',stale));
 render();
}
root.SBC_UI=Object.freeze({timelineNature,timelineSelection,mount,scopedIds,natalContext,partnerContext,transitAt,getDasha,evaluateAt,evaluatePartnerAt,compareReports,dateJD});
})(typeof window!=='undefined'?window:globalThis);
