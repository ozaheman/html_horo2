/* Agent 22 — lazy, scoped supplemental SBC and national chart workbenches. */
(function(root){
'use strict';
const E=root.SARVATOBHADRA_ENGINE,X=root.SBC_EXTENDED,M=root.SBC_DAILY_MARKET,D=root.SBC_DAILY_UI;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const badge=g=>D.badge(g);
const table=(headers,rows)=>'<div class="sbc-table-wrap"><table class="sbc-table"><thead><tr>'+headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const t=(headers,rows)=>table(headers,rows.map(row=>row.map(esc)));
const gradeTable=(headers,rows,gradeIdx)=>table(headers,rows.map(row=>row.map((v,i)=>i===gradeIdx?badge(v):esc(v))));
const p=v=>'<p class="sbc-muted">'+esc(v)+'</p>';
const list=a=>(a||[]).join(', ')||'—';
const ids=rows=>list([...new Set((rows||[]).map(x=>x.planet))]);
const cnum=id=>E.cells.find(c=>c.id===id)?.number??'—';
const counts=r=>[r?.count?.supportive||0,r?.count?.challenging||0,r?.total||0].join(' / ');
const fdate=(ms,off=0)=>new Date(ms+off*3600000).toISOString().slice(0,10);
const dateTime=ms=>new Date(ms).toISOString().replace('T',' ').slice(0,16)+' UTC';
const ABB={Sun:'Su',Moon:'Mo',Mars:'Ma',Mercury:'Me',Jupiter:'Ju',Venus:'Ve',Saturn:'Sa',Rahu:'Ra',Ketu:'Ke'};
const detail=(label,html)=>'<details class="sbc-details"><summary>'+esc(label)+'</summary>'+html+'</details>';
const contactRows=rows=>gradeTable(['Graha','Target cell','Direction','Nature'],(rows||[]).map(x=>[x.planet,cnum(x.cellId),x.direction,x.nature]),3);
function themeTable(rows){return gradeTable(['Theme','Houses','Grahas','Nature','Support / caution / total','Dasha active'],rows.map(r=>[r.name,list(r.houses),list(r.planets),r.grade,counts(r),r.active]),3)+detail('Individual theme evidence',t(['Theme','Graha','Contact','Houses','Dasha','Nature'],rows.flatMap(r=>r.rows.map(x=>[r.name,x.planet,x.target,list(x.houses),x.dasha,x.nature]))));}
function mountPersonal(container,{date,contexts,reports,evaluate}){
 if(!container||!contexts?.native||!reports?.native)return;
 const methods=[['themes','Detailed life themes'],['signals','Transit event themes · Double transit + SBC'],['tara','Tara & 120-year star progression'],['nadi','Sapta Nadi'],['saham','Punya / Lakshmi Saham'],['muhurta','Muhurta contact screening (Agarwal)'],['election','Detailed Muhurta · SBC & business Panchanga'],['finder','SBC Muhurta Finder · by event or by date'],['prasna','Prasna / horary'],['commodity','Commodity & sector significators']];
 container.innerHTML='<div class="sbc-actions"><button type="button" class="btn" data-ext="quickSignals">Current transit event themes</button><button type="button" class="btn" data-ext="quickFinder">Find Muhurta · by event / date</button><button type="button" class="btn" data-ext="quickElection">Detailed Muhurta · activity, place &amp; time</button></div><details class="sbc-details" data-ext="panel"><summary>Extended SBC predictions · Agarwal / Part II</summary>'+p('Traditional symbolic observations from supplied references; no guaranteed outcomes, health diagnoses, financial directions or safety decisions.')+'<div class="sbc-controls"><label>Profile<select data-ext="owner">'+Object.keys(contexts).map(id=>'<option value="'+id+'">'+esc(contexts[id].birth.name||id)+'</option>').join('')+'</select></label><label>Method<select data-ext="method">'+methods.map(([id,label])=>'<option value="'+id+'">'+esc(label)+'</option>').join('')+'</select></label></div><div data-ext="body" aria-live="polite"></div></details>';
 const $=id=>container.querySelector('[data-ext="'+id+'"]'),body=$('body');let seq=0;
 const current=()=>{const id=$('owner').value;return {id,ctx:contexts[id],report:reports[id]};};
 function render(){
  seq++;if(!$('panel').open)return;
  const {id,ctx,report}=current(),method=$('method').value;
  try{
   if(method==='signals'){
    if(!root.SBC_EVENT_SIGNALS_UI)throw Error('Event themes module unavailable.');
    const ownerToken=seq;
    root.SBC_EVENT_SIGNALS_UI.mount(body,{date,ctx,report,evaluate,owner:id,isLive:()=>ownerToken===seq&&$('panel').open&&$('method').value==='signals'});
    return;
   }
   if(method==='themes'){body.innerHTML=p('App-defined house and graha intersections with observed Panchka Vedha; not a separate classical probability score. Dasha active shown independently.')+themeTable(X.personal(report));return;}
   if(method==='tara'||method==='nadi'){
    const r=X.taraReport(report,Math.round((ctx.birthJD-2440587.5)*86400000),ctx.birth.utcOff,+date);
    if(!r){body.textContent='Birth star unavailable.';return;}
    const headline='<div class="sbc-meta">Janma · '+esc(r.base)+' · Current Moon: '+esc(r.moon?.tara?.star||'—')+' '+(r.moon?badge(r.moon.tara.grade):'')+'</div>';
    if(method==='tara'){
     const active=r.years?.find(y=>y.active);
     body.innerHTML=headline+root.SBC_REFERENCE_CHART.matrix(report,'agarwal')+p('Agarwal pp.53–54 and Part II pp.3–4. Janma/10/19 shown neutral (Agarwal), five supportive Tara groups and three challenging groups. Ordinary 27-star inclusive count; Abhijit has no separate Tara.')+
      gradeTable(['Transit graha','Ordinary star / pada','Count','Tara','Star nature','Planet nature','Dasha'],r.rows.map(q=>[q.planet,q.star+' P'+q.pada,q.tara.count,q.tara.name,q.tara.grade,q.nature,list(q.dasha)]),4)+
      t(['Active level','Lord','Natal Tara','Transit Tara'],r.dasha.map(d=>[d.level,d.lord,d.natalTara?.name||'—',d.transitTara?.name||'—']))+
      '<h5>Year progression</h5>'+p(active?'Current life year '+active.year+' · '+active.star+' · '+active.name:'Selected instant is outside the 120-year range.')+
      detail('120 civil anniversary years',gradeTable(['Life year','From (birth offset)','Until (exclusive)','Star','Tara','Nature'],(r.years||[]).map(y=>[(y.active?'▶ ':'')+y.year,fdate(y.start,ctx.birth.utcOff),fdate(y.end,ctx.birth.utcOff),y.star,y.name,y.grade]),5))+p('First year begins at birth; each 27th year completes a cycle, year 28 repeats Janma. Gregorian anniversary convention; Feb 29 is clamped in common years. No events inferred from star alone.');
    }else{
     body.innerHTML=headline+'<h5>Birth Nadi · '+esc(r.birthNadi?.name||'Unknown')+'</h5>'+p('Nadi lord '+(r.birthNadi?.lord||'—')+' · '+(r.birthNadi?.theme||'')+' · Part II pp.5–7. The source uses 28 stars here.')+
      t(['Nadi','Lord','Stars','Traditional theme'],X.constants.NADI.map(q=>[q[0],q[1],list(q[2]),q[3]]))+
      t(['Transit graha in birth Nadi','Grid star','Nature'],r.nadiRows.map(q=>[q.planet,q.gridStar,q.nature]))+
      '<div class="sbc-meta">Lunar tithi 6–21 inclusive: '+esc(r.brightWindow===null?'Unknown':r.brightWindow?'Within range':'Outside range')+' · Nadi lord: '+esc(r.nadiLord?.star||'—')+' · '+badge(r.nadiCondition)+'</div>'+t(['Supportive Vedha','Grahas'],[['To Moon star',ids(r.moonVedha)],['To Nadi lord star',ids(r.lordVedha)]])+p('Nadi condition is a conservative conjunction of the Moon/lord being in the birth Nadi, supportive nature, separate supportive Vedha and the stated tithi band; not a claim that the source guarantees an event.');
    }return;
   }
   if(method==='saham'){
    body.innerHTML=p('Part II p.7. Day = Asc + Moon − Sun; night = Asc + Sun − Moon. The source’s trailing double mention of Punya Saham is interpreted as the formula result, not an extra term.')+'<label>Birth phase<select data-ext="phase"><option value="auto">Automatic geometric horizon</option><option value="day">Day birth</option><option value="night">Night birth</option></select></label><div data-ext="saham"></div>';
    function draw(){const s=X.punyaSaham(ctx.natal,ctx.asc,report,$('phase').value);$('saham').innerHTML=s.status!=='calculated'?p(s.reason||'Missing birth longitudes.'):'<div class="sbc-meta">'+esc(s.phase+' · '+s.longitude.toFixed(4)+'° · '+s.sign+' · '+s.star+' P'+s.pada)+'</div>'+t(['Lord','Natal house','Angle / trine'],[[s.lord,s.lordHouse??'—',s.lordInAngleTrine===null?'Unknown':s.lordInAngleTrine?'Yes':'No']])+gradeTable(['Transit graha','Target','Distance °','Nature'],s.contacts.map(c=>[c.planet,c.target,c.orb.toFixed(4),c.nature]),3)+'<div>'+badge(s.grade)+'</div>'+p('Geometric above/below sample, no atmospheric refraction. Contact orb ≤1° is a working convention. Contact with the point and natal lord longitude are shown separately. Not a wealth prediction.');}
    $('phase').addEventListener('change',draw);draw();return;
   }
   if(method==='finder'){
    if(!root.SBC_MUHURTA_FINDER_UI)throw Error('Muhurta Finder module unavailable.');
    const ownerToken=seq;
    root.SBC_MUHURTA_FINDER_UI.mount(body,{date,ctx,report,evaluate,owner:id,isLive:()=>ownerToken===seq&&$('panel').open&&$('method').value==='finder'});
    return;
   }
   if(method==='election'){
    if(!root.SBC_MUHURTA_UI)throw Error('Detailed Muhurta module not loaded.');
    const ownerToken=seq;
    root.SBC_MUHURTA_UI.mount(body,{date,ctx,report,evaluate,owner:id,isLive:()=>ownerToken===seq&&$('panel').open&&$('method').value==='election'});
    return;
   }
   if(method==='muhurta'){
    const m=X.muhurta(report);if(!m){body.textContent='Insufficient data.';return;}
    body.innerHTML='<div class="sbc-meta">At '+esc(dateTime(+date))+' · '+badge(m.grade)+' · Moon Tara '+esc(m.lunarTara?.name||'—')+'</div>'+p(m.limitation)+gradeTable(['Panchka','Mapped value','Cell','Nature','Support / caution / total'],m.anchorRows.map(a=>[a.anchor,a.label||'Unspecified',cnum(a.cell),a.grade,counts(a)]),3)+
      t(['Check','Observation'],[['Moon star contacts',counts(m.moonRows)],['Birth star Latta',list(m.lattaJanma.map(x=>x.planet))],['Current Moon Latta',list(m.lattaMoon.map(x=>x.planet))],['Birth star Upagrahas · 27-star variant',list(m.upaJanma.map(x=>x.name))],['Moon Upagrahas · 27-star variant',list(m.upaMoon.map(x=>x.name))],['Jupiter support on birth star',m.jupiter?'Present':'Not observed'],['Exact front-pada contacts',ids(m.exactPada)],['Solar zone anchors',list(m.solar.filter(x=>x.affected).map(x=>x.anchor))]])+
      p('Agarwal pp.53–55 uses 27-star solar Upagraha counting, distinct from the Rau 28-star main chart. Latta uses graha-derived count without retrograde reversal. For the separate supplied activity/location/Panchanga rules, choose Detailed Muhurta.')+
      '<div class="sbc-actions"><button type="button" class="btn" data-ext="scan">Sample next 24 hours</button><button type="button" class="btn" data-ext="cancel" disabled>Cancel</button></div><div data-ext="scanResult"></div>';
    $('cancel').addEventListener('click',()=>{seq++;$('scan').disabled=false;$('cancel').disabled=true;$('scanResult').textContent='Cancelled.';});
    $('scan').addEventListener('click',async()=>{const token=++seq,target=$('scanResult'),run=$('scan'),cancel=$('cancel'),rows=[];run.disabled=true;cancel.disabled=false;const live=()=>token===seq&&target.isConnected;
     try{for(let h=0;h<24;h++){if(!live())return;const at=+date+h*3600000,r=X.muhurta(await evaluate(at,id));rows.push([dateTime(at),r?.lunarTara?.name||'—',r?.grade||'undetermined',r?.lattaMoon.length??0,r?.upaMoon.length??0]);if(h%4===3){target.textContent='Sampled '+(h+1)+' / 24';await new Promise(r=>setTimeout(r,0));}}if(live())target.innerHTML=p('Discrete hourly observations, not continuous Muhurta windows.')+gradeTable(['Instant','Moon Tara','Contact nature','Moon Latta count','Moon Upagraha count'],rows,2);}catch(e){if(live())target.textContent=e.message;}finally{if(live()){run.disabled=false;cancel.disabled=true;}}
    });return;
   }
   if(method==='prasna'){
    const letters=E.cells.filter(c=>(c.type==='akshara'||c.type==='swara')&&X.prasnaCandidates(c.id).length);
    body.innerHTML=p('Agarwal p.58: select the verified first spoken letter of the question, then the corresponding star/pada. Multiple sounds can use one cell; ambiguous candidates require confirmation. Uses selected transit instant, not natal Dasha or house scoring.')+
      '<div class="sbc-controls"><label>Question initial sound cell<select data-ext="letter"><option value="">Choose sound</option>'+letters.map(c=>'<option value="'+c.id+'">'+esc(c.number+' · '+c.referenceLabel)+'</option>').join('')+'</select></label><label>Confirm star / pada<select data-ext="candidate"><option value="">Choose sound first</option></select></label></div><div data-ext="prasnaResult"></div>';
    function draw(){const r=X.prasna(report,$('letter').value,$('candidate').value);$('prasnaResult').innerHTML=r?'<div class="sbc-meta">'+esc(r.syllable+' · '+r.star+' P'+r.pada+' · '+r.sign+' · '+r.modality)+'</div>'+badge(r.grade)+gradeTable(['Component','Cell','Nature','Support / caution / total'],r.rows.map(q=>[q.label,cnum(q.cell),q.grade,counts(q)]),2)+detail('Individual Vedha & occupancy contacts',contactRows(r.rows.flatMap(x=>x.rows)))+p('Exact mirrored quarter contacts: '+ids(r.quarter)+'. '+r.limitation):p('Select a supported initial sound and confirm its star/pada.');}
    $('letter').addEventListener('change',()=>{$('candidate').innerHTML='<option value="">Confirm candidate</option>'+X.prasnaCandidates($('letter').value).map(q=>'<option value="'+q.key+'">'+esc(q.syllable+' · '+q.star+' P'+q.pada+' · '+q.sign)+'</option>').join('');draw();});$('candidate').addEventListener('change',draw);draw();return;
   }
   if(method==='commodity'){
    const r=X.commodities(report);body.innerHTML=p('Agarwal pp.70–71, independently from the Rau commodity mapping. Contacts are traditional symbolic classifications, not prices or buy/sell signals; sign, star and planet columns are separate.')+
     table(['Commodity','Mapped stars / contact','Mapped signs / contact','Significator grahas'],r.map(q=>[esc(q.name),esc(list(q.stars))+' '+badge(q.starContacts.grade),esc(list(q.signs))+' '+badge(q.signContacts.grade),q.grahas.map(x=>esc(x.planet)+' '+badge(x.nature)).join(' ')||'—']))+
     detail('Source-specific contact evidence',t(['Commodity','Type','Graha','Cell','Nature'],r.flatMap(q=>[['Star',q.starContacts],['Rashi',q.signContacts]].flatMap(([type,x])=>x.rows.map(y=>[q.name,type,y.planet,cnum(y.cellId),y.nature])))));return;
   }
  }catch(e){body.textContent='Extended SBC unavailable: '+e.message;}
 }
 $('quickSignals').addEventListener('click',()=>{$('method').value='signals';if($('panel').open)render();else $('panel').open=true;});
 $('quickFinder').addEventListener('click',()=>{$('method').value='finder';if($('panel').open)render();else $('panel').open=true;});
 $('quickElection').addEventListener('click',()=>{$('method').value='election';if($('panel').open)render();else $('panel').open=true;});
 $('panel').addEventListener('toggle',render);$('owner').addEventListener('change',render);$('method').addEventListener('change',render);
}
function nationalContext(chart){
 if(!chart?.instant||!chart.asc||!chart.planets||!Array.isArray(chart.vimsh))throw Error('National chart data incomplete.');
 const birth={name:chart.countryName,date:chart.meta.date,lat:chart.meta.lat,lon:chart.meta.lon,utcOff:chart.meta.utcOff,ayan:'lahiri',ephem:chart.ephem};
 return {birth,natal:chart.planets,asc:chart.asc,tree:chart.vimsh,treeBasis:'utc',birthJD:chart.jday,provider:root.sweLoaded?'Swiss ready':'Swiss unavailable',nodeMode:root.NODE_MODE};
}
function nationalAt(chart,ctx,at,options={motion:'rau',nature:'rau',anchorBasis:'birth',abhijit:true}){
 if(!Number.isFinite(at)||!ctx||ctx.nodeMode!==root.NODE_MODE||ctx.provider!==(root.sweLoaded?'Swiss ready':'Swiss unavailable'))throw Error('Invalid time or ephemeris settings changed; regenerate national chart.');
 if(at<+chart.instant)throw Error('Selected date precedes the reference founding instant.');
 const U=root.SBC_UI;
 return E.evaluate({natal:ctx.natal,asc:ctx.asc,transits:U.transitAt(new Date(at),ctx),dasha:U.getDasha(new Date(at),ctx.birth,ctx.tree,'utc'),options});
}
function selectedEvent(report,event){
 const rows=(report.evidence||[]).filter(x=>x.mechanism==='Vedha'&&event?.planets.includes(x.planet)&&(x.houses||[]).some(h=>event.houses.includes(h)));
 const unique=[...new Map(rows.map(x=>[x.planet+'|'+x.cellId,x])).values()];
 return {rows:unique,active:report.dasha?.some(x=>x.level==='MD')?unique.filter(x=>x.dasha==='active').length:'—',...M.summarize(unique,X.complete(report))};
}
function mountMundane(container,{countryKey,chartKey,eventKey,at}){
 const MA=root.MUNDANE_ASTROLOGY;const chart=MA.buildNationalChart(countryKey,chartKey),ctx=nationalContext(chart),event=MA.EVENTS[eventKey];
 if(!event)throw Error('Unknown event category.');
 let report,geo,option={motion:'rau',nature:'rau',anchorBasis:'birth',abhijit:true},seq=0;
 const calc=t=>nationalAt(chart,ctx,t,option);
 function run(){report=calc(at);if(report.status==='unavailable')throw Error(report.reason);geo=X.geography(report,countryKey);}
 run();
 container.innerHTML='<section class="sbc-panel sbc-mundane"><header class="sbc-heading"><h3>'+esc(chart.countryName)+' · National SBC</h3>'+p(chart.chartLabel+' · Reference founding instant '+dateTime(+chart.instant)+' · selected '+dateTime(at)+' · Lahiri · '+(ctx.birth.ephem==='swiss'?(root.sweLoaded?'Swiss Ephemeris loaded':'Approximate fallback'):'Approximate ephemeris')+' · '+(ctx.nodeMode==='true'?'True':'Mean')+' node')+p('Existing founding presets are hypotheses, not established national birth times. Historical sign assignments are separate symbolic classifications.')+'</header><div class="sbc-controls"><label>National name basis<select data-mun="basis"><option value="birth">Founding Moon pada (default)</option><option value="manual">Verified name cells</option></select></label><label>Motion convention<select data-mun="motion"><option value="rau">Rau & Choudhary</option><option value="measured">Previous measured speed</option></select></label><label>Swara cell<select data-mun="swara"><option value="">Unspecified</option>'+E.cells.filter(c=>c.type==='swara').map(c=>'<option value="'+c.id+'">'+esc(c.number+' · '+c.referenceLabel)+'</option>').join('')+'</select></label><label>Akshara cell<select data-mun="akshara"><option value="">Unspecified</option>'+E.cells.filter(c=>c.type==='akshara').map(c=>'<option value="'+c.id+'">'+esc(c.number+' · '+c.referenceLabel)+'</option>').join('')+'</select></label></div><button class="btn" type="button" data-mun="update">Recalculate SBC</button><div class="sbc-controls"><label>Chart colours<select data-mun="theme"><option value="reference">Reference · star/sign lords</option><option value="tara">Tara · benefic / malefic</option><option value="contact">Previous · Vedha colours</option></select></label><label>Janma Tara<select data-mun="policy"><option value="table">Your table · caution</option><option value="video">Video · supportive</option><option value="agarwal">Agarwal · neutral</option></select></label><label>Quarter bands<select data-mun="bands"><option value="show">Show outer bands</option><option value="hide">Hide outer bands</option></select></label></div><div data-mun="result" aria-live="polite"></div></section>';
 const $=id=>container.querySelector('[data-mun="'+id+'"]'),res=$('result');
 function draw(){
  seq++;const V=root.SBC_REFERENCE_CHART,theme=$('theme').value,policy=$('policy').value,r=report,sel=selectedEvent(r,event),civic=X.civic(r),contacts=E.chartContacts(r),anchors=new Set(r.anchors.map(x=>x.cell).filter(Boolean)),signs=new Set(geo.signs.map(x=>x.name));
  res.innerHTML='<div class="sbc-meta">Active national Dasha (UTC): '+esc(r.dasha.map(d=>d.level+' '+d.lord).join(' / ')||'Outside calculated tree')+' · Founding Moon '+esc(r.moon.gridStar)+' · '+r.anchors.filter(a=>a.cell).length+'/5 anchors</div>'+p('Selected category: '+event.label+' · contact classification only, not a forecast of actual political, economic, conflict, health or natural events.')+
   '<div class="sbc-stats"><div><span>Symbolic nature</span>'+badge(sel.grade)+'</div><div><span>Distinct qualifying contacts</span><strong>'+sel.total+'</strong></div><div><span>Dasha active</span><strong>'+sel.active+'</strong></div></div>'+D.legend()+
   '<h4>National chart · 81 cells</h4>'+p('EAST top · SOUTH right · WEST bottom · NORTH left. Yellow: founding anchors. Outline: historical country sign. F = founding · T = transit. Click any cell for evidence.')+
   '<div class="sbc-grid-scroll">'+V.frame('<div class="sbc-mundane-grid '+(theme==='contact'?'':'sbc-ref-colors')+'" data-mun="grid" aria-label="National Sarvatobhadra Chakra">'+E.cells.map(c=>{const a=contacts.filter(x=>x.cellId===c.id),g=M.summarize(a,X.complete(r)).grade,nat=r.natalPoints.filter(x=>x.gridCell===c.id),tr=r.points.filter(x=>x.gridCell===c.id);
    return '<button type="button" data-muncell="'+c.id+'" style="--sbc-ref-bg:'+V.color(c,r,theme,policy)+'" class="sbc-mundane-cell sbc-tone-'+g+(anchors.has(c.id)?' is-foundation':'')+(signs.has(c.label)&&c.type==='rashi'?' is-geo':'')+'"><small>'+c.number+'</small><strong>'+V.label(c,theme)+'</strong>'+V.taraBadge(c,r,policy)+(nat.length?'<span>F '+esc(nat.map(x=>ABB[x.planet]+x.pada).join(' '))+'</span>':'')+(tr.length?'<span>T '+esc(tr.map(x=>ABB[x.planet]+x.pada).join(' '))+'</span>':'')+(a.length?badge(g):'')+'</button>';
   }).join('')+'</div>',{bands:$('bands').value!=='hide',reports:[{report:r,tag:'F',kind:'natalPoints'},{report:r,tag:'T',kind:'points'}]})+'</div><div class="sbc-cell-detail" data-mun="cell">Select a cell.</div>'+V.legend()+V.matrix(r,policy)+V.transcript(r)+
   '<h4>Founding Panchka</h4>'+gradeTable(['Component','Value','Cell','Contact nature','Support / caution / total'],r.anchors.map(a=>{const z=X.contactSummary(r,[a.cell]);return [a.name,a.label||'Unspecified',cnum(a.cell),z.grade,counts(z)];}),3)+
   '<h4>National sectors</h4>'+themeTable(civic)+detail('Selected category evidence',t(['Graha','Target','Direction','Linked houses','Dasha','Nature'],sel.rows.map(x=>[x.planet,x.target,x.direction,list(x.houses),x.dasha,x.nature])))+
   (root.AGENT75_KURMA?root.AGENT75_KURMA.render({countryKey,transits:Object.fromEntries(r.points.map(p=>[p.planet,p])),contactFn:stars=>X.contactSummary(r,stars.map(s=>E.cells.find(c=>c.type==='nakshatra'&&c.label.replace('Dhanishta','Dhanishtha')===s)?.id).filter(Boolean))}):'')+
   '<h4>Historical geographic significators</h4>'+p('Agarwal pp.67–69. These are historical astrological assignments, not real administrative boundaries, disaster warnings or travel guidance.')+
   '<label>Additional country reference (independent of national founding chart)<select data-mun="geoCountry">'+Object.keys(X.constants.COUNTRY_SIGNS).map(key=>'<option value="'+key+'"'+(key===countryKey?' selected':'')+'>'+esc(MA.COUNTRIES[key]?.name||key.replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase()))+'</option>').join('')+'</select></label><div data-mun="geoResult">'+(geo.signs.length?gradeTable(['Country Rashi','Scope in source','Contact nature','Support / caution / total'],geo.signs.map(x=>[x.name,x.scope,x.grade,counts(x)]),2):p('No explicit modern country mapping in the supplied source. UAE, Pakistan and Israel are left unmapped rather than inferred from historical regions; use the founding chart above.'))+'</div>'+
   detail('Selected world cities (source reference)',gradeTable(['City','Sign assignment','Contact nature','Support / caution / total'],geo.cities.map(x=>[x.name,list(x.signs),x.grade,counts(x)]),2))+
   detail('Kurm Chakra — nine Indian regions',gradeTable(['Region (historical)','Nakshatra group','Example places','Nature','Support / caution / total'],geo.regions.map(x=>[x.name,list(x.stars),x.examples,x.grade,counts(x)]),3))+
   detail('Planet positions and motion',gradeTable(['Graha','Grid star','Pada','Speed °/day','Motion','Nature'],r.points.map(x=>[x.planet,x.gridStar,x.pada,x.speed===null?'—':x.speed.toFixed(5),x.motion,x.nature]),5))+
   '<h4>National transit observations</h4>'+p('Start at the selected UTC instant. Sample one per hour or per day. This is a contact timeline, not a prediction of real-world event timing.')+'<div class="sbc-actions"><label>Sample range<select data-mun="range"><option value="24">24 hours</option><option value="7">7 days</option><option value="30">30 days</option></select></label><button type="button" class="btn" data-mun="scan">Generate timeline</button><button type="button" class="btn" data-mun="cancel" disabled>Cancel</button></div><div data-mun="timeline"></div>'+p('No operational conflict, health or disaster conclusions. Source limitations: different national founding moments, no verified modern UAE country sign, symbolic regional associations, unvalidated interpretive rules.');
  $('geoCountry').addEventListener('change',()=>{const key=$('geoCountry').value,g=X.geography(r,key);$('geoResult').innerHTML=g.signs.length?gradeTable(['Country Rashi','Scope in source','Contact nature','Support / caution / total'],g.signs.map(x=>[x.name,x.scope,x.grade,counts(x)]),2):p('No explicit country sign in the selected source mapping.');});
  res.querySelectorAll('[data-muncell]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.muncell,c=E.cells.find(x=>x.id===id),rows=contacts.filter(x=>x.cellId===id);$('cell').innerHTML='<strong>'+esc('Cell '+c.number+' · '+c.referenceLabel)+'</strong>'+(c.type==='nakshatra'?'<div>'+V.quarters(c).map(q=>esc(V.quarterLabel(q))).join(' · ')+'</div>':'')+contactRows(rows);}));
  const target=$('timeline'),run=$('scan'),cancel=$('cancel');cancel.addEventListener('click',()=>{seq++;run.disabled=false;cancel.disabled=true;target.textContent='Cancelled.';});
  run.addEventListener('click',async()=>{const token=++seq,n=Number($('range').value),step=n===24?3600000:86400000,rows=[];run.disabled=true;cancel.disabled=false;target.textContent='Calculating…';const live=()=>token===seq&&target.isConnected;
   try{for(let i=0;i<n;i++){if(!live())return;const time=at+i*step,a=calc(time),s=selectedEvent(a,event),moon=a.points.find(p=>p.planet==='Moon'),tara=moon?X.tara(a.moon.index,moon.index):null;rows.push([dateTime(time),moon?.gridStar||'—',tara?.name||'—',s.grade,counts(s),s.active,a.dasha.slice(0,3).map(x=>x.lord).join(' / ')]);if(i%4===3){target.textContent='Sampled '+(i+1)+' / '+n;await new Promise(r=>setTimeout(r,0));}}
    if(live())target.innerHTML=gradeTable(['UTC instant','Moon star','Tara','Contact nature','Support / caution / total','Dasha active','MD / AD / PD'],rows,3);
   }catch(e){if(live())target.textContent=e.message;}finally{if(live()){run.disabled=false;cancel.disabled=true;}}});
 }
 $('update').addEventListener('click',()=>{seq++;try{option={...option,motion:$('motion').value,anchorBasis:$('basis').value,swara:$('swara').value,akshara:$('akshara').value};run();draw();}catch(e){res.textContent=e.message;}});
 for(const k of ['theme','policy','bands'])$(k).addEventListener('change',()=>{if(res.querySelector('[data-mun="grid"]'))draw();});
 for(const k of ['motion','basis','swara','akshara'])$(k).addEventListener('change',()=>{seq++;res.textContent='Settings changed. Recalculate SBC.';});
 draw();
}
root.SBC_EXTENDED_UI=Object.freeze({mountPersonal,mountMundane,nationalContext,nationalAt,selectedEvent});
})(typeof window!=='undefined'?window:globalThis);
