/* Agent 24 — location-aware, lazy Muhurta checklist with cancellable sample scan. */
(function(root){
'use strict';
const U=root.SBC_MUHURTA_RULES;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const statusLabels={blocked:'Rule veto',conditional:'Caution / exception',unknown:'Incomplete',clear:'No listed veto',note:'Preference'};
const verdictLabels={clear:'Good Muhurta',blocked:'Bad Muhurta',conditional:'Mixed Muhurta',unknown:'Incomplete'};
const simpleBadge=s=>'<span class="sbc-election-badge sbc-verdict-badge sbc-election-'+esc(s)+'">'+esc(verdictLabels[s]||'Incomplete')+'</span>';
const natureLabels={supportive:'Benefic',challenging:'Malefic',mixed:'Mixed',neutral:'Neutral',undetermined:'Unknown'};
const badge=(s,nature=false)=>'<span class="sbc-election-badge sbc-election-'+esc(s)+'">'+esc((nature?natureLabels:statusLabels)[s]||s)+'</span>';
const t=(heads,rows)=>'<div class="sbc-table-wrap"><table class="sbc-table"><thead><tr>'+heads.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const p=x=>'<p class="sbc-muted">'+esc(x)+'</p>',list=x=>esc([...new Set(x||[])].join(', ')||'—');
const detail=(title,html,open=false)=>'<details class="sbc-details"'+(open?' open':'')+'><summary>'+esc(title)+'</summary>'+html+'</details>';
const natureRows=(rows)=>t(['Component','Value','Contact nature','Malefic grahas','Benefic grahas','Vedha details'],rows.map(x=>[esc(x.name),esc(x.value),badge(x.grade,true),list(x.malefics),list(x.benefics),list(x.hits.map(h=>h.planet+' '+h.direction))]));
function electionChart(r){
 const E=root.SARVATOBHADRA_ENGINE,V=root.SBC_REFERENCE_CHART;
 if(!E||!V)return '';
 const boxes=E.cells.map(c=>{
  const st=r.stars.find(s=>s.cell===c.id),roles=r.components.filter(x=>x.cell===c.id),active=roles.length>0,block=st?.blocked||roles.some(x=>x.malefics.length),known=st?st.status!=='unknown':r.ready;
  const tag=block?'blocked':known?'clear':'unknown';
  return '<div class="sbc-election-chart-cell sbc-election-chart-'+tag+(active?' is-role':'')+(r.moon.name===c.label?' is-moon':'')+'" title="'+esc(c.referenceLabel+' · '+(st?.occupancies||[]).map(x=>x.label+' '+x.planet).join(', ')+' · '+roles.map(x=>x.name+' '+x.grade).join(', '))+'"><small class="sbc-election-chart-number">'+c.number+'</small><span>'+V.label(c)+'</span>'+(st?.states.length?'<small>'+esc(st.states.join(' / '))+'</small>':'')+(st?.vedha.length?'<small>Vedha: '+list(st.vedha.map(x=>x.planet))+'</small>':'')+(active?'<small>'+list(roles.map(x=>x.name))+'</small>':'')+'</div>';
 }).join('');
 return detail('81-cell election chart · exclusions and event roles','<div class="sbc-grid-scroll"><div class="sbc-election-chart">'+boxes+'</div></div>'+p('Red = adverse contact or star exclusion; grey = incomplete; green = no displayed exclusion. Blue inset = event component; yellow outline = current Moon star. This is a symbolic checklist, not a forecast.'));
}
function reportHTML(r){
 if(!r?.moon)return p(r?.reason||'Insufficient report.');
 const pch=r.panchanga,local=U.localInput(r.at,r.place.offset).replace('T',' '),sunrise=pch.vara?U.localInput(pch.vara.sunrise,r.place.offset).replace('T',' '):'—';
 const sign=r.ascSign||'Unavailable';
 const stats='<div class="sbc-election-overview"><div><small>Selected event local time</small><strong>'+esc(local)+' · UTC'+(r.place.offset>=0?'+':'')+esc(r.place.offset)+'</strong></div><div><small>Traditional screen</small>'+badge(r.status)+'</div><div><small>Malefic Vedha · roles</small><strong>'+r.badFour+' / 4</strong></div><div><small>Birth Panchka roles</small><strong>'+r.birthCount+' / 5</strong></div></div>';
 const panch='<div class="sbc-election-panchang">'+[['Lagna',sign],['Nakshatra',r.moon.name+' P'+r.moon.pada],['Vara',pch.vara?.name||'Unknown'],['Yoga',pch.yoga?.name||'Unknown'],['Tithi',pch.tithi.paksha+' '+pch.tithi.withinPaksha],['Karana',pch.karana?.name||'Unknown']].map(([k,v])=>'<div><small>'+esc(k)+'</small><strong>'+esc(v)+'</strong></div>').join('')+'</div>';
 const starGrid='<div class="sbc-election-star-grid">'+r.stars.map(s=>'<div class="sbc-election-star sbc-election-star-'+s.status+(r.moon.name===s.star?' is-moon':'')+'"><strong>'+esc(s.star)+'</strong><small>'+esc(s.states.join(' / ')||'—')+'</small><small>'+esc(s.vedhaStates.join(' / '))+'</small>'+(s.vedha.length?'<small>Vedha: '+list(s.vedha.map(v=>v.planet))+'</small>':'')+(s.occupancies.length?'<small>'+list(s.occupancies.map(v=>v.label+' '+v.planet))+'</small>':'')+'</div>').join('')+'</div>';
 return '<div class="sbc-verdict-card sbc-election-'+esc(r.status)+'">'+simpleBadge(r.status)+'<strong>'+esc(U.ACTIVITY[r.activity]||r.activity)+'</strong><small>'+esc(r.status==='clear'?'No listed rule veto found.':r.status==='blocked'?'Not good for this event under the selected traditional rules.':r.status==='conditional'?'Mixed or conditional under the selected rules.':'Required information is missing.')+'</small></div>'+stats+p(r.limitation)+panch+p('Moon: '+r.phase+' · '+r.moon.rashi+' · D9 '+r.moon.navamsa+' · Birth Tara '+(r.tara?.name||'—')+' · Local sunrise '+sunrise+(pch.vara?.beforeSunrise?' (previous sunrise-based weekday)':''))+
 '<h5>Rule-by-rule checklist</h5>'+t(['Priority / group','Rule','Status','Evidence'],r.rules.map(x=>[esc((x.priority?x.priority+' · ':'')+x.group),esc(x.label),badge(x.status),esc(x.evidence)]))+
 (!r.business?p('Only shared SBC rules apply to this activity. The supplied text specifies detailed Lagna and Panchanga checks for new business or commercial trading, not a full activity-specific marriage/travel/property election.'):p('Business priority: Lagna → Nakshatra → Vara → Yoga → Tithi → Karana. House 6 is mentioned as ideal for malefics but the stricter ban on any planet in H6/8/12 takes precedence. All four fixed Karanas are disallowed, including Kimstughna at the first waxing half-tithi.'))+
 '<h5>Four event components · Vedha only</h5>'+natureRows(r.components)+p('Navamsa is the Moon’s ordinary D9 sign cell plus any calculated exact mirrored front-quarter Vedha. Diagonal quarter precision is not asserted. The same sign cell can represent both D1 and D9; roles are not independent causal events. Occupancy is excluded here and checked separately below.')+
 detail('Exact Pada Vedha',t(['Role / quarter','D9','Nature','Exact front','Other quarter','Star-level only','Occupancy (separate)','Coverage'],(r.quarterTargets||[]).map(q=>[esc(q.role+' · '+q.targetStar+' P'+q.targetPada),esc(q.navamsa??'—'),badge(q.grade,true),list(q.exact.map(x=>x.planet+' '+x.nature)),list(q.otherQuarter.map(x=>x.planet+' P'+x.targetPada)),list(q.starOnly.map(x=>x.planet+' '+x.direction)),list(q.occupancy.map(x=>x.planet)),esc(q.coverage)])),true)+
 electionChart(r)+'<h5>Akrant · Bhukta · Bhogya</h5>'+p('Akrant = occupied by an effective malefic; Bhukta = preceding star; Bhogya = following star. When those areas also receive adverse Vedha, Jwalit / Dagdha / Dhoomit respectively appear. Red = traditional exclusion; green = no such observed exclusion; grey = insufficient evidence. Recomputed at every sampled instant. Lunar self-source '+(r.includeLunarSelf?'included':'excluded')+'; adjacency cycle '+r.cycle+' stars. Actual grid Vedha remains 28-cell based.')+starGrid+
 detail('Birth Panchka — distinct roles and observed contacts',natureRows(r.birthComponents)+p('Count '+r.birthCount+' of five distinct mapped birth roles receiving adverse Vedha. A missing vowel/letter remains unknown. Historical escalating war, mortality and disease interpretations are not implemented as forecasts.'),true)+
 detail('Graha nature and same-pada associations',t(['Graha','Star / pada','Base nature','Effective nature','Same ordinary pada with malefic','Motion','Traditional theme'],r.planetNature.map(x=>[esc(x.planet),esc((x.star||'—')+' P'+(x.pada??'—')),badge(x.base,true),badge(x.grade,true),list(x.associated),esc(x.motion),esc(x.theme)]))+p('Waxing Moon = benefic, waning Moon = malefic. Mercury alone is benefic; conjunction in the same ordinary quarter with a base malefic makes any benefic adverse in this separate screen. Nature overrides are not propagated into the main SBC chart. No medical prognosis.'))+
 detail('Event whole-sign houses (not birth houses)',t(['Graha','Rashi','House','Effective nature'],r.houseRows.map(x=>[esc(x.planet),esc(x.sign),esc(x.house??'—'),badge(x.nature,true)])))+
 p('Symbolic election only. Do not use the checklist to diagnose illness, estimate mortality or accidents, or make financial, legal, health or other consequential decisions.');
}
function mount(host,{date,ctx,report,evaluate,owner='native',defaultActivity='business',isLive=()=>true}={}){
 if(!host||!ctx||!U)return;
 let token=0,lastAt=+date;
 const b=ctx.birth,initialPlace={lat:25.2048,lon:55.2708,offset:4};
 const placeDefault='dubai';
 host.innerHTML='<section class="sbc-election"><h4>Detailed Muhurta · supplied activity rules</h4>'+p('Current location of the event, not the birth chart location. Starting preset: Dubai. Change coordinates and UTC offset for the actual event. The existing SBC motion convention remains selected in the main panel.')+
 '<div class="sbc-controls"><label>Activity<select data-election="activity">'+Object.entries(U.ACTIVITY).map(([k,v])=>'<option value="'+k+'"'+(k===defaultActivity?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label><label>Event location preset<select data-election="preset"><option value="dubai">Dubai, UAE</option><option value="birth">Selected profile birth location</option><option value="mumbai">Mumbai, India</option><option value="custom">Custom coordinates</option></select></label><label>Latitude<input data-election="lat" type="number" min="-89.99" max="89.99" step="any" value="'+initialPlace.lat+'"></label><label>Longitude<input data-election="lon" type="number" min="-180" max="180" step="any" value="'+initialPlace.lon+'"></label><label>UTC offset hours (include seasonal offset)<input data-election="offset" type="number" min="-14" max="14" step=".25" value="'+initialPlace.offset+'"></label><label>Event local date & time<input type="datetime-local" data-election="at" value="'+U.localInput(+date,initialPlace.offset)+'"></label><label>Adjacent-star counting<select data-election="cycle"><option value="28">28-star SBC grid (default)</option><option value="27">27 ordinary nakshatras</option></select></label><label>Lunar self-source in exclusions<select data-election="self"><option value="exclude">Exclude Moon from its own adjacency</option><option value="include">Include waning Moon (literal variant)</option></select></label></div>'+
 '<div class="sbc-toggle"><label><input data-election="tuesday" type="checkbox"> Allow Tuesday only on Triyodashi (exception)</label><label><input data-election="yoga" type="checkbox"> Allow adverse yoga after first quarter (exception)</label></div><div class="sbc-actions"><button type="button" class="btn" data-election="run">Evaluate selected instant</button><label>Scan range<select data-election="range"><option value="24">24 hours</option><option value="72">3 days</option><option value="168">7 days</option></select></label><label>Sample step<select data-election="step"><option value="30">30 min</option><option value="60">60 min</option><option value="120">2 hours</option><option value="15">15 min (24h / 3d)</option></select></label><button type="button" class="btn" data-election="scan">Scan symbolic time samples</button><button type="button" class="btn" data-election="cancel" disabled>Cancel</button></div><div data-election="status" role="status"></div><div data-election="result"></div><div data-election="timeline"></div></section>';
 const $=k=>host.querySelector('[data-election="'+k+'"]'),result=$('result'),timeline=$('timeline'),status=$('status');
 const num=k=>{const v=$(k).value;return String(v).trim()===''?NaN:Number(v);};
 function settings(){
  const place={lat:num('lat'),lon:num('lon'),offset:num('offset')},at=U.wallInstant($('at').value,place.offset);
  if(!U.validPlace(place)||at===null)throw Error('Enter valid event coordinates, UTC offset and local date/time.');
  return {place,at,activity:$('activity').value,cycle:Number($('cycle').value),includeLunarSelf:$('self').value==='include',allowTuesday:$('tuesday').checked,allowYoga:$('yoga').checked};
 }
 const live=id=>id===token&&host.isConnected&&isLive();
 function invalidate(msg='Settings changed. Evaluate or scan again.'){token++;$('scan').disabled=false;$('run').disabled=false;$('cancel').disabled=true;result.innerHTML='';timeline.innerHTML='';status.textContent=msg;}
 async function compute(s,at){
  const r=at===+date?report:await evaluate(at,owner);
  const asc=typeof root.computeAsc==='function'?root.computeAsc(at/86400000+2440587.5,s.place.lat,s.place.lon,s.place.offset,b.ayan,1):null;
  return U.evaluate({...s,report:r,at,asc});
 }
 async function run(){let s;try{s=settings();lastAt=s.at;}catch(e){invalidate(e.message);return;}const id=++token;status.textContent='Calculating selected instant…';timeline.innerHTML='';$('run').disabled=true;$('scan').disabled=true;$('cancel').disabled=false;
  try{const r=await compute(s,s.at);if(live(id)){result.innerHTML=reportHTML(r);status.textContent='Selected instant evaluated.';}}
  catch(e){if(live(id)){result.textContent=e.message;status.textContent='Calculation incomplete.';}}
  finally{if(live(id)){$('run').disabled=false;$('scan').disabled=false;$('cancel').disabled=true;}}
 }
 $('preset').addEventListener('change',()=>{const v=$('preset').value,preset=v==='dubai'?initialPlace:v==='mumbai'?{lat:19.076,lon:72.8777,offset:5.5}:v==='birth'?{lat:b.lat,lon:b.lon,offset:b.utcOff}:null;const old=U.wallInstant($('at').value,num('offset'));if(preset){$('lat').value=preset.lat;$('lon').value=preset.lon;$('offset').value=preset.offset;$('at').value=U.localInput(old??lastAt,preset.offset);}invalidate();});
 for(const k of ['lat','lon','offset','at','activity','cycle','self','tuesday','yoga','range','step'])$(k).addEventListener('change',()=>{if(['lat','lon','offset'].includes(k))$('preset').value='custom';invalidate();});
 $('run').addEventListener('click',run);
 $('cancel').addEventListener('click',()=>invalidate('Cancelled. No incomplete scan is shown as a result.'));
 $('scan').addEventListener('click',async()=>{
  let s;try{s=settings();lastAt=s.at;}catch(e){invalidate(e.message);return;}
  const hours=Number($('range').value),step=Number($('step').value),n=Math.ceil(hours*60/step);
  if(![24,72,168].includes(hours)||![15,30,60,120].includes(step)||n>336){invalidate('Choose a scan of at most 336 samples.');return;}
  const id=++token,rows=[];result.innerHTML='';timeline.textContent='Starting scan…';status.textContent='Calculating discrete samples…';$('scan').disabled=true;$('run').disabled=true;$('cancel').disabled=false;
  try{
   for(let i=0;i<n;i++){if(!live(id))return;const at=s.at+i*step*60000,r=await compute(s,at);rows.push(r);if(i%4===3){timeline.textContent='Sampled '+(i+1)+' / '+n;await new Promise(r=>setTimeout(r,0));}}
   if(!live(id))return;
   const counts=Object.fromEntries(['clear','conditional','blocked','unknown'].map(k=>[k,rows.filter(x=>x.status===k).length]));
   timeline.innerHTML='<h5>Symbolic scan · '+n+' samples</h5>'+p(Object.entries(counts).map(([k,v])=>verdictLabels[k]+': '+v).join(' · ')+' · Discrete instants only; not continuous intervals or a recommended start time.')+'<label>Filter samples<select data-election="filter"><option value="all">All statuses</option>'+Object.keys(counts).map(k=>'<option value="'+k+'">'+verdictLabels[k]+'</option>').join('')+'</select></label><div data-election="samples"></div>';
   function draw(){const f=$('filter').value;const filtered=rows.map((r,i)=>({r,i})).filter(x=>f==='all'||x.r.status===f);$('samples').innerHTML=t(['Event local time','Lagna','Moon / Tara','Muhurta','Vedha nature','Veto evidence','Inspect'],filtered.map(({r,i})=>[esc(U.localInput(r.at??(s.at+i*step*60000),s.place.offset).replace('T',' ')),esc(r.ascSign||'—'),esc((r.moon?.name||'—')+' / '+(r.tara?.name||'—')),simpleBadge(r.status),badge(r.components?.some(x=>x.malefics.length)&&r.components?.some(x=>x.benefics.length)?'mixed':r.components?.some(x=>x.malefics.length)?'challenging':!r.ready?'undetermined':r.components?.some(x=>x.benefics.length)?'supportive':'neutral',true),esc((r.blocked||[]).map(x=>x.label).join(' · ')||r.reason||'—'),'<button class="btn" type="button" data-sample="'+i+'">Details</button>']));$('samples').querySelectorAll('[data-sample]').forEach(btn=>btn.addEventListener('click',()=>{const r=rows[Number(btn.dataset.sample)];if(r){result.innerHTML=reportHTML(r);result.scrollIntoView?.({block:'nearest'});}}));}
   $('filter').addEventListener('change',draw);draw();status.textContent='Scan complete.';
  }catch(e){if(live(id)){timeline.textContent=e.message;status.textContent='Scan incomplete.';}}
  finally{if(live(id)){$('scan').disabled=false;$('run').disabled=false;$('cancel').disabled=true;}}
 });
 run();
}
root.SBC_MUHURTA_UI=Object.freeze({mount,reportHTML});
})(typeof window!=='undefined'?window:globalThis);
