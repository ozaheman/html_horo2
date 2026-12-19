/* Agent 25 — date-first comparison and event-first search, lazy and cancellable. */
(function(root){
'use strict';
const F=root.SBC_MUHURTA_FINDER,U=root.SBC_MUHURTA_RULES,E=root.SARVATOBHADRA_ENGINE,V=root.SBC_REFERENCE_CHART;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={...F.VERDICTS,note:'Preference',supportive:'Benefic',challenging:'Malefic',mixed:'Mixed',neutral:'Neutral',undetermined:'Unknown'};
const checkLabels={...labels,clear:'Pass',blocked:'Rule veto',conditional:'Caution'};
const badge=s=>'<span class="sbc-election-badge sbc-election-'+esc(s)+'">'+esc(checkLabels[s]||s)+'</span>';
const verdictBadge=s=>'<span class="sbc-election-badge sbc-verdict-badge sbc-election-'+esc(s)+'">'+esc(F.VERDICTS[s]||'Incomplete')+'</span>';
const isMedical=e=>e==='medical'||F.HOUSE_ACTIVITIES[e]?.base==='medical';
const eventNames=a=>(a||[]).map(F.eventLabel);
const legend=()=>'<div class="sbc-verdict-legend" aria-label="Muhurta colour legend">'+['clear','blocked','conditional','unknown','observation'].map(verdictBadge).join('')+'<span class="sbc-election-badge sbc-election-neutral">Neutral contact</span></div>';
function alternativeHTML(a){
 if(!a)return '—';
 const row=(kind,items,label)=>items?.length?'<span class="sbc-election-badge sbc-election-'+kind+'">'+esc(label+': '+eventNames(items).join(', '))+'</span>':'';
 return '<div class="sbc-alternative-list">'+row('clear',a.good,'Good for')+row('conditional',a.mixed,'Mixed for')+row('blocked',a.bad,'Bad for')+row('unknown',a.unknown,'Incomplete for')+(!a.good?.length?'<small>No other tested event fully passes.</small>':'')+'</div>';
}
function simpleVerdictHTML(r,alt){
 if(!r||r.status==='observation')return '';
 const event=F.eventLabel(r.event);
 const line=r.status==='clear'?'Good for '+event:r.status==='blocked'?'Not good for '+event:r.status==='conditional'?'Mixed for '+event:'Insufficient information for '+event;
 const contact=F.contactTone(r);
 const primary=r.status==='blocked'?r.blocked:r.status==='conditional'?r.conditional:r.status==='unknown'?r.unknown:[];
 return '<div class="sbc-verdict-card sbc-election-'+esc(r.status)+'" role="status">'+verdictBadge(r.status)+'<strong>'+esc(line)+'</strong><small>'+esc(r.place&&Number.isFinite(r.at)?time(r.at,r.place)+' · UTC'+(r.place.offset>=0?'+':'')+r.place.offset:'')+'</small><div>Contact nature: '+badge(contact)+'</div>'+ (primary?.length?'<small>'+esc(primary.slice(0,2).map(x=>x.label).join(' · '))+(primary.length>2?' · +'+(primary.length-2)+' more below':'')+'</small>':'')+(!alt?'':alternativeHTML(alt))+'</div>';
}
const p=x=>'<p class="sbc-muted">'+esc(x)+'</p>',list=a=>esc([...new Set(a||[])].join(', ')||'—'),time=(at,place)=>U.localInput(at,place.offset).replace('T',' ');
const table=(h,rows)=>'<div class="sbc-table-wrap"><table class="sbc-table"><thead><tr>'+h.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const detail=(label,html,open=false)=>'<details class="sbc-details"'+(open?' open':'')+'><summary>'+esc(label)+'</summary>'+html+'</details>';
function targetTable(rows){return table(['Role','Value / cell','Status','Adverse grahas','Supportive grahas','Vedha direction / weight'],rows.map(c=>[esc(c.role),esc(c.value)+(c.cell?' · #'+E.cells.find(x=>x.id===c.cell)?.number:''),badge(c.status),list(c.malefics),list(c.benefics),list(c.hits.map(h=>h.planet+' '+h.direction+' ('+h.weight+'×)'))]));}
function panchHTML(r){const pc=r.panchanga;return pc?'<div class="sbc-election-panchang">'+[['Lagna',r.ascSign],['Nakshatra',r.moon?.name+' P'+r.moon?.pada],['Vara',pc.vara?.name],['Yoga',pc.yoga?.name],['Tithi',pc.tithi?.paksha+' '+pc.tithi?.withinPaksha],['Karana',pc.karana?.name],['Moon Rashi',r.moon?.rashi],['Moon Navamsa',r.moon?.navamsa]].map(([k,v])=>'<div><small>'+esc(k)+'</small><strong>'+esc(v||'Unavailable')+'</strong></div>').join('')+'</div>':'';}
function finderChart(r){
 if(!V||!r.base)return '';
 const marks=[...r.pillars,...r.sensitive],base=r.base;
 return detail('81-cell SBC chart · protected roles, sensitive stars and nine transits','<div class="sbc-grid-scroll"><div class="sbc-grid sbc-finder-grid">'+E.cells.map(c=>{
  const roles=marks.filter(x=>x.cell===c.id),star=base.stars.find(s=>s.cell===c.id),bad=roles.some(s=>s.status==='blocked')||star?.blocked,support=roles.some(s=>s.benefics.length),grade=bad?'blocked':roles.some(x=>x.status==='unknown')?'unknown':support?'clear':'neutral';
  const occ=r.points.filter(p=>p.gridCell===c.id),mixed=roles.some(s=>s.malefics.length)&&support;
  return '<div class="sbc-finder-cell sbc-finder-'+grade+(roles.length?' is-protected':'')+(r.moon.name===c.label?' is-moon':'')+'" title="'+esc(c.referenceLabel+' · '+roles.map(x=>x.role).join(' / '))+'"><small class="sbc-election-chart-number">'+c.number+'</small><span>'+V.label(c)+'</span>'+(occ.length?'<strong>'+esc(occ.map(x=>x.planet.slice(0,2)+' P'+x.pada).join(' '))+'</strong>':'')+(mixed?badge('mixed'):'')+(roles.length?'<small>'+list(roles.map(x=>x.role))+'</small>':'')+(star?.states.length?'<small>'+list(star.states)+'</small>':'')+'</div>';
 }).join('')+'</div></div>'+p('Blue inset = protected role; yellow outline = current Moon; red = observed adverse contact or star exclusion; green = observed support without adverse contact. A Mixed badge indicates simultaneous benefic and malefic contacts; the red veto background is retained. Other cells use neutral/unknown. The Vedha table identifies each responsible graha and direction.'));
}
function reportHTML(r,alt){
 if(!r?.panchanga)return (r?simpleVerdictHTML(r,alt):'')+p(r?.reason||'Incomplete calculation.');
 const header='<div class="sbc-election-overview"><div><small>Event</small><strong>'+esc(F.eventLabel(r.event))+'</strong></div><div><small>Event local time · UTC'+(r.place.offset>=0?'+':'')+esc(r.place.offset)+'</small><strong>'+esc(time(r.at,r.place))+'</strong></div><div><small>Screen status</small>'+badge(r.status)+'</div></div>'+panchHTML(r);
 if(r.medical)return header+p(r.reason)+detail('Astronomical planetary longitudes',table(['Graha','Sidereal longitude','Star / pada'],r.points.map(q=>[esc(q.planet),esc(q.sid.toFixed(4)+'°'),esc(q.gridStar+' P'+q.pada)])));
 const targetRows=targetTable(r.pillars),sensitiveRows=targetTable(r.sensitive);
 const name=r.name?esc(r.name.syllable+' · '+r.name.star+' P'+r.name.pada+' · '+r.name.rashi):'Not confirmed';
 const graha=r.points.map(q=>{const n=r.base.planetNature.find(x=>x.planet===q.planet),dirs=q.dirs||[...new Set(r.base.rows.filter(x=>x.planet===q.planet).map(x=>x.direction))];return [esc(q.planet),esc(q.sid.toFixed(4)+'°'),esc(q.gridStar+' P'+q.pada),esc(Number.isFinite(q.speed)?q.speed.toFixed(5):'—'),esc(q.motion),list(dirs),badge(n?.grade||'undetermined'),esc(F.strength(q,n?.grade)+'×')];});
 const hc=r.houseContext,houseInfo=hc?'<div class="sbc-house-context"><strong>H'+hc.house+' · '+esc(r.houseActivity?.title)+'</strong><div>Natal sign / lord: '+esc((hc.natal.sign||'—')+' / '+(hc.natalLord||'—'))+' '+badge(hc.natal.status)+' · Event sign / lord: '+esc((hc.election.sign||'—')+' / '+(hc.eventLord||'—'))+' '+badge(hc.election.status)+'</div><div>Event lord: '+esc((hc.lordHouse?'H'+hc.lordHouse:'—')+' · '+hc.dignity)+' · House ranking weight: '+esc(hc.score)+' '+badge(hc.nature)+'</div><small>Birth house lord Dasha: '+esc(hc.activation.map(x=>x.level+' '+x.lord).join(' · ')||'No matching active level recorded')+'</small></div>':'';
 return simpleVerdictHTML(r,alt)+houseInfo+detail('Full calculation and rule evidence',header+'<div class="sbc-election-overview"><div><small>Birth Janma</small><strong>'+esc(r.janmaStar||'Unspecified')+'</strong></div><div><small>Verified name mapping</small><strong>'+name+'</strong></div><div><small>Birth Tara / Name Tara</small><strong>'+esc((r.tara?.name||'—')+' / '+(r.nameTara?.name||'—'))+'</strong></div><div><small>Adverse intensity / supportive contacts</small><strong>'+r.intensity.adverse+' / '+r.intensity.support+'</strong></div></div>'+p(r.reason)+
 '<h5>Event-specific verdict and instructions</h5>'+p('Inspect all veto and incomplete rules before treating an instant as a traditional candidate. Conditional samples need separate review; supportive contacts never cancel a veto.')+
 table(['Rule group','Check','Status','Reason / evidence'],r.checks.map(q=>[esc(q.group),esc(q.label),badge(q.status),esc(q.evidence)]))+
 finderChart(r)+'<h5>Protected Panchanga and natal/name pillars</h5>'+targetRows+p('Vara and Tithi use their corresponding inner SBC group cells. D1/D9 and other roles may share a cell. Birth Moon, name Nakshatra, name consonant and vowel are not interchangeable.')+
 detail('Sensitive Nakshatras · six specified natal offsets',sensitiveRows,true)+
 detail('All nine grahas · motion, direction and intensity',table(['Graha','Sidereal °','Star / pada','°/day','Motion','Vedha directions','Effective nature','Weight'],graha)+p((r.motion==='requested'?'Requested motion variant: luminaries forward, nodes right; other grahas use actual speed and Rau fast cutoffs. Extra corner/linked special Vedha omitted in this variant.':'Existing main chart directions and special Vedha retained.')+' Adverse retrograde 2×, exalted classical graha 3×, higher of both if combined. Same graha/target cell counted once in total; no probability scale.'),true)+
 detail('Latta · graha-origin directions and targets',table(['Graha','Count / direction','Target Nakshatra','Protected role'],r.latta.map(x=>[esc(x.planet),esc(x.offset+' '+x.direction),esc(x.name),list(x.targets)])),true)+
 detail('Solar Upagrahas · '+r.solarCycle+'-star convention',table(['Name','Inclusive offset','Target star','Protected role'],r.solar.map(x=>[esc(x.name),esc(x.offset),esc(x.star),list(x.targets)])),true)+
 detail('Gulika and Mandi · event-local time points',table(['Point','Local reference instant','Method','Star / pada','Selected rule','Protected role'],r.timed.points.map(x=>[esc(x.name),finite(x.at)?esc(time(x.at,r.place)):'—',esc(x.method),esc((x.star||'—')+' P'+(x.pada??'—')),esc(x.selected?'Yes':'Comparison only'),list(x.targets)]))+p(r.timed.reason+' Occupancy is checked, no assumed geometric rays for mathematical points.'),true)+
 p('Traditional symbolic interpretation only. A rule veto is not a prediction of financial loss, relationship failure, danger or illness. Do not schedule or postpone medical care using astrology.'));
}
const finite=Number.isFinite;
function compact(r){return {event:r.event,houseActivity:r.houseActivity,houseScore:r.houseScore,houseContext:r.houseContext?{house:r.houseContext.house,natalLord:r.houseContext.natalLord,eventLord:r.houseContext.eventLord,score:r.houseContext.score,nature:r.houseContext.nature}:null,at:r.at,place:r.place,status:r.status,reason:r.reason,ascSign:r.ascSign,moon:r.moon,panchanga:r.panchanga,tara:r.tara,nameTara:r.nameTara,intensity:r.intensity||{adverse:0,support:0},blocked:(r.blocked||[]).map(x=>({label:x.label})),conditional:(r.conditional||[]).map(x=>({label:x.label})),unknown:(r.unknown||[]).map(x=>({label:x.label}))};}
function mount(host,{date,ctx,report,evaluate,owner='native',isLive=()=>true}={}){
 if(!host||!ctx)return;
 const b=ctx.birth,dubai={lat:25.2048,lon:55.2708,offset:4},initial=U.localInput(+date,dubai.offset).slice(0,10);
 let token=0,lastRows=[],lastSettings=null,lastSummaries=[],currentCache=null;
 const opts=(items,selected)=>items.map(([k,v])=>'<option value="'+esc(k)+'"'+(String(k)===String(selected)?' selected':'')+'>'+esc(v)+'</option>').join('');
 const allNames=F.candidates.map(n=>[n.key,n.syllable+' · '+n.star+' P'+n.pada+' · '+n.rashi]);
 host.innerHTML='<section class="sbc-election sbc-finder"><h4>SBC Muhurta Finder</h4>'+p('1. Choose automatic house/activity search, event-first search or date-first comparison. 2. Confirm birth and name reference independently. 3. Set event location, local dates and rule conventions. 4. Run search, inspect evidence and any veto. Example date 02-06-2027 means 2 June 2027 (DD-MM-YYYY).')+
 '<div class="sbc-controls"><label>Search mode<select data-finder="mode">'+opts([['event','By event · search a date range'],['date','By date · compare events'],['houses','Auto-find by horoscope house / activities']],'houses')+'</select></label><label>Event<select data-finder="event">'+opts(Object.entries(F.EVENTS),'business')+'</select></label><label>Event place<select data-finder="place">'+opts([['dubai','Dubai, UAE'],['mumbai','Mumbai, India'],['birth','Profile birth place'],['custom','Custom coordinates']],'dubai')+'</select></label><label>Latitude<input type="number" data-finder="lat" value="'+dubai.lat+'" step="any"></label><label>Longitude<input type="number" data-finder="lon" value="'+dubai.lon+'" step="any"></label><label>UTC offset (hours)<input type="number" data-finder="offset" value="4" step=".25"></label><label>Local date / first date<input type="date" data-finder="from" value="'+initial+'"></label><label data-finder="endLabel">Last date (inclusive)<input type="date" data-finder="to" value="'+initial+'"></label><label>Daily time range<select data-finder="hours">'+opts([['0:24','Full local day'],['6:22','06:00–22:00'],['8:18','08:00–18:00'],['6:12','06:00–12:00']],'0:24')+'</select></label><label>Sample interval<select data-finder="step">'+opts([[15,'15 min'],[30,'30 min'],[60,'1 hour'],[120,'2 hours'],[240,'4 hours']],60)+'</select></label></div>'+
 '<div data-finder="housePanel" class="sbc-house-panel" hidden><h5>Choose horoscope house activities</h5>'+p('Select one or more activities from the 12 whole-sign houses. Search independently and compare common passing timestamps. Automatic range: 1–366 days, up to 744 sampled instants; step increases for long ranges.')+'<div class="sbc-actions"><button type="button" class="btn" data-finder="housePreset">Property + business + career</button><button type="button" class="btn" data-finder="houseClear">Clear selection</button></div><div class="sbc-house-grid">'+F.HOUSE_GROUPS.map(g=>'<fieldset class="sbc-house-group"><legend>H'+g.house+' · '+esc(g.title)+'</legend>'+g.activities.map(([id,label])=>'<label><input type="checkbox" data-finder="activity-'+id+'"> '+esc(label)+'</label>').join('')+'</fieldset>').join('')+'</div>'+p('House sign Vedha and house-lord placement are an explicit symbolic screening convention. Existing SBC vetoes remain. Medical is observation only; no health or financial outcome advice.')+'</div>'+
 '<h5>Birth and name reference</h5><div class="sbc-controls"><label>Janma Nakshatra basis<select data-finder="janmaBasis">'+opts([['profile','Calculated birth Moon · selected profile'],['manual','Verified Janma Nakshatra'],['unknown','Name only · Janma unknown']],'profile')+'</select></label><label>Verified Janma (manual)<select data-finder="janmaIndex">'+opts([['','Select if manual'],...E.nakshatras27.map((x,i)=>[i,x])],'')+'</select></label><label>Name Nakshatra basis<select data-finder="nameBasis">'+opts([['birth','Birth-pada sound reference'],['manual','Confirmed first spoken syllable'],['unknown','Name not confirmed']],'birth')+'</select></label><label>First spoken syllable<input data-finder="sound" placeholder="He / हे"></label><button class="btn" type="button" data-finder="match">Find matching name padas</button><label>Confirm name pada<select data-finder="nameKey">'+opts([['','Select confirmed candidate'],...allNames],'')+'</select></label></div><div data-finder="nameHint" role="status"></div>'+
 '<h5>Rule conventions</h5><div class="sbc-controls"><label>Vedha direction<select data-finder="motion">'+opts([['requested','Supplied rule · luminaries forward, nodes right'],['main','Existing SBC chart motion and special contacts']],'requested')+'</select></label><label>Solar Upagraha counting<select data-finder="solarCycle">'+opts([[27,'27 ordinary stars'],[28,'28 SBC stars']],27)+'</select></label><label>Mandi convention<select data-finder="mandi">'+opts([['phaladeepika','Phaladeepika scaled ghati'],['midpoint','Saturn segment midpoint']],'phaladeepika')+'</select></label><label>Travel direction (symbolic Dishashoola)<select data-finder="dir">'+opts([['unspecified','Not specified'],['north','North'],['east','East'],['south','South'],['west','West']],'unspecified')+'</select></label></div><div class="sbc-toggle"><label><input type="checkbox" data-finder="tuesday"> Tuesday Triyodashi exception</label><label><input type="checkbox" data-finder="yoga"> Adverse Yoga after first quarter exception</label></div>'+
 '<div class="sbc-actions"><button class="btn" type="button" data-finder="example">Load example · He · 02 Jun 2027</button><button class="btn" type="button" data-finder="run">Find / compare Muhurtas</button><button class="btn" type="button" data-finder="cancel" disabled>Cancel</button><button class="btn" type="button" data-finder="export" disabled>Export sample CSV</button></div><div data-finder="status" role="status"></div><div data-finder="summary"></div><div data-finder="results"></div><div data-finder="detail"></div>'+
 detail('Source convention and scope',p('This independent method encodes the rules supplied in the conversation. The cited bibliography identifies traditional sources for study, but the exact chapter attribution and completeness of the user-provided synthesis have not been independently verified. The existing Rau, Agarwal and business Panchanga engines remain separately selectable. Birth-to-transit Tara uses inclusive 27-star count; name-only does not establish actual Janma. Full marriage and travel elections require further classical rules, and medical timing must be decided clinically.'))+'</section>';
 const $=k=>host.querySelector('[data-finder="'+k+'"]'),status=$('status'),summary=$('summary'),results=$('results'),out=$('detail');
 const live=id=>id===token&&host.isConnected&&isLive();
 const n=k=>String($(k).value).trim()===''?NaN:Number($(k).value);
 function invalidate(message='Settings changed. Run a new search.'){token++;$('run').disabled=false;$('cancel').disabled=true;$('export').disabled=true;status.textContent=message;summary.innerHTML='';results.innerHTML='';out.innerHTML='';lastRows=[];lastSettings=null;lastSummaries=[];}
 function nameHint(){
  const basis=$('nameBasis').value,key=$('nameKey').value,name=F.resolveName(report,basis,key);
  $('nameHint').textContent=name?'Name reference: '+name.syllable+' → '+name.star+' P'+name.pada+' · '+name.rashi+'; separate from natal Moon '+report.moon.name+'.':'Name not mapped. Unconfirmed protected name pillars remain incomplete.';
 }
 const defaultHouses=['h4_property','h7_business','h10_career'];
 const houseIds=Object.keys(F.HOUSE_ACTIVITIES),setHouseSelection=ids=>houseIds.forEach(id=>{$('activity-'+id).checked=ids.includes(id);});
 setHouseSelection(defaultHouses);
 $('housePreset').addEventListener('click',()=>{setHouseSelection(defaultHouses);invalidate();});
 $('houseClear').addEventListener('click',()=>{setHouseSelection([]);invalidate();});
 houseIds.forEach(id=>$('activity-'+id).addEventListener('change',()=>invalidate()));
 function toggle(){const mode=$('mode').value;$('endLabel').hidden=mode==='date';$('event').disabled=mode!=='event';$('housePanel').hidden=mode!=='houses';}
 function place(v){const q=v==='dubai'?dubai:v==='mumbai'?{lat:19.076,lon:72.8777,offset:5.5}:v==='birth'?{lat:b.lat,lon:b.lon,offset:b.utcOff}:null;if(q){$('lat').value=q.lat;$('lon').value=q.lon;$('offset').value=q.offset;}}
 $('place').addEventListener('change',()=>{place($('place').value);invalidate();});
 $('match').addEventListener('click',()=>{const matches=F.nameMatches($('sound').value);$('nameBasis').value='manual';$('nameKey').innerHTML=opts([['','Select confirmed candidate'],...(matches.length?matches.map(x=>[x.key,x.syllable+' · '+x.star+' P'+x.pada+' · '+x.rashi]):allNames)],'');invalidate();$('nameHint').textContent=matches.length?matches.length+' exact candidate(s). Select the verified pronunciation match in the list.':'No exact match. Choose the verified sound/pada manually.';});
 $('example').addEventListener('click',()=>{$('mode').value='date';$('from').value='2027-06-02';$('to').value='2027-06-02';$('place').value='dubai';place('dubai');$('step').value='30';$('hours').value='0:24';$('nameBasis').value='manual';$('sound').value='He';const hit=F.nameMatches('He')[0];$('nameKey').innerHTML=opts([['','Select confirmed candidate'],...allNames],hit.key);$('nameKey').value=hit.key;$('janmaBasis').value='profile';toggle();invalidate('Example loaded: 2 June 2027, Dubai, He. Run comparison.');nameHint();});
 for(const k of ['mode','event','lat','lon','offset','from','to','hours','step','janmaBasis','janmaIndex','nameBasis','nameKey','motion','solarCycle','mandi','dir','tuesday','yoga'])$(k).addEventListener('change',()=>{if(['lat','lon','offset'].includes(k))$('place').value='custom';toggle();invalidate();nameHint();});
 function settings(){
  const place={lat:n('lat'),lon:n('lon'),offset:n('offset')},mode=$('mode').value;
  if(!U.validPlace(place))throw Error('Valid event coordinates and fixed UTC offset required.');
  const from=$('from').value,to=mode==='date'?from:$('to').value,[startHour,endHour]=$('hours').value.split(':').map(Number);
  const events=mode==='houses'?houseIds.filter(id=>$('activity-'+id).checked):mode==='date'?F.COMPARE:[$('event').value];
  if(!events.length)throw Error('Select at least one house activity.');
  const plan=(mode==='houses'?F.housePlan:F.samplePlan)({from,to,offset:place.offset,step:n('step'),startHour,endHour});
  if(plan.error)throw Error(plan.error);
  return {place,mode,events,plan,nameBasis:$('nameBasis').value,nameKey:$('nameKey').value,janmaBasis:$('janmaBasis').value,janmaIndex:n('janmaIndex'),motion:$('motion').value,solarCycle:n('solarCycle'),mandi:$('mandi').value,direction:$('dir').value,allowTuesday:$('tuesday').checked,allowYoga:$('yoga').checked};
 }
 function getAsc(s,at){return typeof root.computeAsc==='function'?root.computeAsc(at/86400000+2440587.5,s.place.lat,s.place.lon,s.place.offset,b.ayan,1):null;}
 async function snapshot(s,at){const rep=at===+date?report:await evaluate(at,owner);return {report:rep,at,natalAsc:ctx.asc,asc:getAsc(s,at),ascAt:t=>getAsc(s,t),cache:currentCache,...s};}
 function inspect(at,event){const id=++token,s=lastSettings;if(!s)return;out.textContent='Calculating detailed evidence…';snapshot(s,at).then(x=>{if(live(id)){out.innerHTML=reportHTML(s.mode==='houses'?F.assessHouseActivities(x,[event])[0]:F.assess({...x,event}),lastRows.find(r=>r.at===at&&r.event===event)?.alternatives);out.scrollIntoView?.({block:'nearest'});}}).catch(e=>{if(live(id))out.textContent=e.message;});}

 function renderHouseResults(s,rows,sums){
  const inspectButton=r=>'<button class="sbc-find-result sbc-election-'+esc(r.status)+'" type="button" data-find-at="'+r.at+'" data-find-event="'+esc(r.event)+'">'+esc(time(r.at,s.place))+' · '+esc(labels[r.status])+'</button>';
  const commonInspect=r=>'<button class="sbc-find-result sbc-election-'+esc(r.status)+'" type="button" data-find-at="'+r.at+'" data-find-event="'+esc(r.event)+'">'+esc(F.eventLabel(r.event))+'</button>';
  const ranked=s.events.map(id=>({id,rank:F.rankHouseSamples(rows,id),s:sums.find(x=>x.event===id)}));
  const common=F.commonHouseSamples(rows,s.events),goodCommon=common.filter(x=>x.status==='clear'),mixedCommon=common.filter(x=>x.status==='conditional');
  const shortlists=ranked.map(({id,rank,s:stats})=>{
   const good=rank.filter(r=>r.status==='clear'),mixed=rank.filter(r=>r.status==='conditional'),c=stats.counts;
   return '<div class="sbc-house-result"><strong>'+esc(F.eventLabel(id))+'</strong>'+ (isMedical(id)?p('Astronomy only · '+c.observation+' samples; no timing ranking.'):
    '<div class="sbc-verdict-legend">'+verdictBadge('clear')+' '+c.clear+' · '+verdictBadge('conditional')+' '+c.conditional+' · '+verdictBadge('blocked')+' '+c.blocked+' · '+verdictBadge('unknown')+' '+c.unknown+'</div>'+
    (good.length?'<div><b>Top good sampled times</b></div>'+good.slice(0,5).map(inspectButton).join(''):p('No good sampled time found in this range.')+(mixed.length?'<div><b>Mixed times for review only</b></div>'+mixed.slice(0,3).map(inspectButton).join(''):'')))+'</div>';
  }).join('');
  summary.innerHTML=legend()+p('Scanned '+s.plan.days+' day(s) · '+s.plan.times.length+' sampled instants · '+s.plan.step+' minute step · UTC'+(s.place.offset>=0?'+':'')+s.place.offset+(s.plan.adaptive?' · Sample spacing automatically increased from '+s.plan.requestedStep+' minutes to fit search limit.':'')+' Good means no implemented rule veto or caution; sampled instants are not continuous windows.')+
   '<div class="sbc-house-results">'+shortlists+'</div>'+
   (s.events.filter(e=>!isMedical(e)).length>1?'<div class="sbc-house-result"><strong>Common time for all selected non-medical activities</strong>'+p(goodCommon.length+' good · '+mixedCommon.length+' mixed common samples')+(goodCommon.length?goodCommon.slice(0,5).map(x=>'<div class="sbc-common-row">'+esc(time(x.at,s.place))+' '+verdictBadge('clear')+' '+x.rows.map(commonInspect).join('')+'</div>').join(''):p('No common good sampled time found.'))+(mixedCommon.length?mixedCommon.slice(0,3).map(x=>'<div class="sbc-common-row">'+esc(time(x.at,s.place))+' '+verdictBadge('conditional')+' '+x.rows.map(commonInspect).join('')+'</div>').join(''):'')+'</div>':'');
  results.innerHTML='<div class="sbc-controls"><label>Activity<select data-finder="activityFilter">'+opts([['all','All selected activities'],...s.events.map(id=>[id,F.eventLabel(id)])],'all')+'</select></label><label>Filter status<select data-finder="filter">'+opts([['clear','Good Muhurta'],['conditional','Mixed Muhurta'],['candidates','Good / mixed'],['all','All'],['blocked','Bad Muhurta'],['unknown','Incomplete'],['observation','Astronomy only']],s.events.every(isMedical)?'observation':'clear')+'</select></label></div><div data-finder="rows"></div>';
  function draw(){
   const f=$('filter').value,e=$('activityFilter').value,pass=r=>(e==='all'||r.event===e)&&(f==='all'||f==='candidates'&&['clear','conditional'].includes(r.status)||r.status===f);
   const chosen=rows.filter(pass),sorted=chosen.slice().sort((a,b)=>(a.status==='clear'?0:a.status==='conditional'?1:2)-(b.status==='clear'?0:b.status==='conditional'?1:2)||(b.houseScore??-999)-(a.houseScore??-999)||a.at-b.at);
   $('rows').innerHTML=p('Showing '+Math.min(200,chosen.length)+' of '+chosen.length+' matching activity/time samples. Export CSV for all.')+(chosen.length?table(['Activity / house','Local date and time','Muhurta','SBC nature','House indicators','House weight','Key reason'],sorted.slice(0,200).map(r=>[esc(F.eventLabel(r.event)),esc(time(r.at,s.place)),inspectButton(r),isMedical(r.event)?'—':badge(F.contactTone(r)),isMedical(r.event)?'—':badge(r.houseContext?.nature||'undetermined'),isMedical(r.event)?'—':esc(r.houseScore??'—'),list((r.blocked.length?r.blocked:r.conditional.length?r.conditional:r.unknown).slice(0,3).map(x=>x.label))])):p('No matching samples. Change the filter, dates or activities.'));
   $('rows').querySelectorAll('[data-find-at]').forEach(btn=>btn.addEventListener('click',()=>inspect(Number(btn.dataset.findAt),btn.dataset.findEvent)));
  }
  $('filter').addEventListener('change',draw);$('activityFilter').addEventListener('change',draw);draw();
  summary.querySelectorAll('[data-find-at]').forEach(btn=>btn.addEventListener('click',()=>inspect(Number(btn.dataset.findAt),btn.dataset.findEvent)));
 }
 function renderResults(){
  const s=lastSettings,rows=lastRows;if(!s)return;
  const sums=lastSummaries;
  if(s.mode==='houses'){renderHouseResults(s,rows,sums);return;}

  summary.innerHTML=legend()+'<div class="sbc-election-overview">'+sums.map(x=>{const c=x.counts,first=x.candidates[0];return '<div><small>'+esc(F.EVENTS[x.event])+'</small><strong>'+esc(x.event==='medical'?'Astronomy only':c.clear+' good · '+c.conditional+' mixed')+'</strong><small>'+esc(x.event==='medical'?c.observation+' astronomical observations':c.blocked+' bad · '+c.unknown+' incomplete')+'</small>'+(first?'<button class="btn" type="button" data-find-at="'+first.at+'" data-find-event="'+x.event+'">Inspect '+esc(time(first.at,s.place))+'</button>':p(x.event==='medical'?'No timing recommendation.':'No good or mixed sample in this search.'))+'</div>';}).join('')+'</div>'+p('Local dates · UTC'+(s.place.offset>=0?'+':'')+s.place.offset+' · '+s.plan.times.length+' sampled instants. A candidate is a symbolic checklist result, not a recommendation or continuous interval. Alternatives use the same timestamp, location and profile; only marriage, business and travel are compared independently. Medical is observation only.')+
   detail('Observed Moon / Tithi changes (sample brackets, not exact ingress)',table(['First sampled local instant','Moon Nakshatra','Tithi number'],(sums[0]?.observations||[]).map(x=>[esc(time(x.at,s.place)),esc(x.star),esc(x.tithi)])),true);
  const filter='<div class="sbc-controls"><label>Filter status<select data-finder="filter">'+opts([['all','All'],['candidates','Good / mixed'],['clear','Good Muhurta'],['conditional','Mixed Muhurta'],['blocked','Bad Muhurta'],['unknown','Incomplete'],['observation','Astronomy only']],'all')+'</select></label></div><div data-finder="rows"></div>';
  results.innerHTML=filter;
  function button(r){return '<button class="sbc-find-result sbc-election-'+esc(r.status)+'" type="button" data-find-at="'+r.at+'" data-find-event="'+esc(r.event)+'" title="'+esc((r.blocked||[]).map(x=>x.label).join('; ')||r.reason)+'">'+esc(labels[r.status])+'</button>';}
  function draw(){
   const f=$('filter').value,pass=r=>f==='all'||f==='candidates'&&['clear','conditional'].includes(r.status)||r.status===f;
   if(s.mode==='date'){
    const by=new Map();for(const r of rows){if(!by.has(r.at))by.set(r.at,[]);by.get(r.at).push(r);}
    $('rows').innerHTML=table(['Event local time','Moon / tithi / Lagna',...s.events.map(e=>F.EVENTS[e]),'Vedha nature'],[...by.entries()].filter(([_,rs])=>rs.some(pass)).map(([at,rs])=>[esc(time(at,s.place)),esc((rs[0].moon?.name||'—')+' · '+(rs[0].panchanga?.tithi?.withinPaksha??'—')+' · '+(rs[0].ascSign||'—')),...s.events.map(e=>{const r=rs.find(x=>x.event===e);return r?button(r):'—';}),badge(F.contactTone(rs.find(r=>r.event!=='medical'&&F.contactTone(r)!=='undetermined')||rs.find(r=>r.event!=='medical'))) ]));
   }else{
    $('rows').innerHTML=table(['Event local time','Moon / Tara','Lagna','Muhurta','Vedha nature','Other evaluated events','Reason'],rows.filter(pass).map(r=>[esc(time(r.at,s.place)),esc((r.moon?.name||'—')+' / '+(r.tara?.name||'—')),esc(r.ascSign||'—'),button(r),r.event==='medical'?'—':badge(F.contactTone(r)),r.event==='medical'?'—':alternativeHTML(r.alternatives),list((r.blocked.length?r.blocked:r.conditional.length?r.conditional:r.unknown).map(x=>x.label))]));
   }
   $('rows').querySelectorAll('[data-find-at]').forEach(btn=>btn.addEventListener('click',()=>inspect(Number(btn.dataset.findAt),btn.dataset.findEvent)));
  }
  $('filter').addEventListener('change',draw);draw();
  summary.querySelectorAll('[data-find-at]').forEach(btn=>btn.addEventListener('click',()=>inspect(Number(btn.dataset.findAt),btn.dataset.findEvent)));
 }
 $('cancel').addEventListener('click',()=>invalidate('Cancelled. Incomplete scan discarded.'));
 $('run').addEventListener('click',async()=>{
  let s;try{s=settings();}catch(e){invalidate(e.message);return;}
  const id=++token;lastRows=[];lastSettings=null;lastSummaries=[];currentCache=new Map();summary.innerHTML='';results.innerHTML='';out.innerHTML='';$('run').disabled=true;$('cancel').disabled=false;$('export').disabled=true;status.textContent='Calculating…';
  try{const rows=[];for(let i=0;i<s.plan.times.length;i++){
   if(!live(id))return;const at=s.plan.times[i],snap=await snapshot(s,at);
   const evaluated=s.mode==='houses'?F.assessHouseActivities(snap,s.events).map(compact):F.comparisonEvents(s.events).map(event=>compact(F.assess({...snap,event})));
   for(const event of s.events){const r=evaluated.find(x=>x.event===event);rows.push({...r,alternatives:s.mode==='houses'?null:F.alternatives(evaluated,event)});}
   if(i%4===3){status.textContent='Sampled '+(i+1)+' / '+s.plan.times.length;await new Promise(r=>setTimeout(r,0));}
  }if(!live(id))return;lastRows=rows;lastSettings=s;lastSummaries=s.events.map(event=>F.summarize(rows,event));renderResults();status.textContent='Search complete. Select any result to see its simple verdict, other evaluated events and full evidence.';$('export').disabled=false;
  }catch(e){if(live(id)){status.textContent='Search incomplete: '+e.message;lastRows=[];}}finally{if(live(id)){$('run').disabled=false;$('cancel').disabled=true;}}
 });
 $('export').addEventListener('click',()=>{if(!lastSettings)return;const csv=v=>'"'+String(v??'').replaceAll('"','""')+'"',s=lastSettings;const rows=[['Event','House','House rank weight','House indicators','Local time','UTC offset','Moon star','Tithi','Lagna','Birth Tara','Name Tara','Status','Vedha nature','Good alternative events','Mixed alternative events','Bad alternative events','Veto / caution'],...lastRows.map(r=>[F.eventLabel(r.event),r.houseActivity?.house,r.houseScore,labels[r.houseContext?.nature]||'',time(r.at,s.place),s.place.offset,r.moon?.name,r.panchanga?.tithi?.number,r.ascSign,r.tara?.name,r.nameTara?.name,labels[r.status],labels[F.contactTone(r)],eventNames(r.alternatives?.good).join('; '),eventNames(r.alternatives?.mixed).join('; '),eventNames(r.alternatives?.bad).join('; '),(r.blocked.length?r.blocked:r.conditional).map(x=>x.label).join('; ')])];const url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(csv).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='SBC_Muhurta_Samples.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),500);});
 toggle();nameHint();
}
root.SBC_MUHURTA_FINDER_UI=Object.freeze({mount,reportHTML,compact,simpleVerdictHTML,alternativeHTML});
})(typeof window!=='undefined'?window:globalThis);
