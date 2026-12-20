/* KP Part 15 — detailed significators, event promise, Dasha hierarchy and timing.
 * Source rules: uploaded KP Astrology Master Guide. This module keeps source-derived
 * rules visible and does not treat one teacher's wealth weighting as universal.
 */
(function () {
  'use strict';
  const PLANETS=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
  const EVENTS={
    wealth:{label:'General wealth / money',cusp:2,positive:[2,6,10,11],negative:[5,8,9,12],required:[2,6,10,11],note:'11th alone is not treated as sufficient; the guide emphasizes links with 2, 6 and/or 10.'},
    job:{label:'Employment / service',cusp:10,positive:[2,6,10,11],negative:[5,9],required:[2,6,10,11],promise:[6],note:'10th CSL → 6th supports service; 5th/9th are shown as the guide’s job-disruption factors.'},
    business:{label:'Independent business / commerce',cusp:10,positive:[2,7,10,11],negative:[6,5,8,9,12],required:[2,7,10,11],promise:[7],note:'10th CSL → 7th supports trade; 6th is shown as the 12th-from-7th counter-factor.'},
    promotion:{label:'Job promotion',cusp:10,positive:[10,11],negative:[],required:[10,11],promise:[10,11],promiseAll:true,note:'The guide requires 10 (status) and 11 (gain/desire) to activate across MD + AD.'},
    marriage:{label:'Marriage',cusp:7,positive:[2,7,11],negative:[1,6,8,9,10,12],required:[2,7,11],note:'7th CSL should connect to 2, 7 or 11; negative links are shown separately, not treated as automatic denial.'},
    childbirth:{label:'Childbirth',cusp:5,positive:[2,5,11],negative:[1,4,8,9,10,12],required:[2,5,11],note:'5th CSL should connect to 2, 5 or 11.'},
    basicEducation:{label:'Basic education',cusp:4,positive:[4,9,11],negative:[3,8,12],required:[4,9,11],note:'4th CSL is the primary promise cusp in the guide.'},
    higherEducation:{label:'Higher education',cusp:9,positive:[4,9,11],negative:[3,8,12],required:[4,9,11],note:'9th CSL is the primary promise cusp in the guide.'},
    property:{label:'Property / vehicle purchase',cusp:4,positive:[4,11,12],negative:[3,8,10],required:[4,11,12],note:'12 is treated as purchase expenditure/investment; 4 is the asset.'},
    foreignTravel:{label:'Foreign travel / away from home',cusp:12,positive:[3,9,12],negative:[2,4,11],required:[3,9,12],note:'3 = departure, 9 = long travel, 12 = foreign land.'},
    loan:{label:'Obtaining a loan',cusp:6,positive:[2,6,11],negative:[5,12],required:[2,6,11],note:'2/6/11 describe funds, borrowing and fulfillment.'},
    repayment:{label:'Loan repayment / EMI',cusp:6,positive:[5,12],negative:[8],required:[5,12],note:'5 (12th from 6) and 12 are treated as reduction/outflow; 8 is debt-trap caution.'},
    suddenGain:{label:'Sudden financial gain',cusp:8,positive:[2,6,11],negative:[12],required:[8,2,6,11],timing:[8],timingAny:[2,6,11],note:'8th CSL must connect to 2/6/11; timing combines 8 with one gain house.'},
    suddenLoss:{label:'Sudden financial loss',cusp:8,positive:[12],negative:[2,6,11],required:[8,12],timing:[8,12],note:'8 + 12 in MD/AD is the guide’s sudden-loss combination.'}
  };
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const uniq=a=>Array.from(new Set(a||[])).sort((x,y)=>x-y);
  const fmt=d=>{const x=new Date(d);return Number.isFinite(x.getTime())?x.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}):'date unavailable';};
  const dateVal=d=>new Date(d).getTime();
  function splitSources(row){
    const strongOcc=[],strongOwn=[],weakOcc=[],weakOwn=[];
    Object.entries(row.sources||{}).forEach(([h,tags])=>tags.forEach(tag=>{
      const n=Number(h); if(tag.startsWith('star-lord ')&&tag.includes('occupation'))strongOcc.push(n);
      else if(tag.startsWith('star-lord '))strongOwn.push(n);
      else if(tag.includes('occupation'))weakOcc.push(n); else weakOwn.push(n);
    }));
    return {strongOcc:uniq(strongOcc),strongOwn:uniq(strongOwn),weakOcc:uniq(weakOcc),weakOwn:uniq(weakOwn)};
  }
  function getPromise(data,event){
    const cusp=data.cuspLords[event.cusp-1], csl=cusp&&cusp.subLord, row=data.byPlanet[csl];
    if(!row)return {status:'Insufficient data',passed:false,cusp,csl,signified:[],positive:[],negative:[]};
    const promiseHouses=event.promise||event.positive;
    const positive=row.houses.filter(h=>promiseHouses.includes(h));
    const negative=row.houses.filter(h=>event.negative.includes(h));
    const passed=event.promiseAll?event.promise.every(h=>positive.includes(h)):positive.length>0;
    let status=passed?(negative.length?'Mixed — supporting and caution links':'Supported by this guide’s CSL test'):(negative.length?'No supporting link found; caution links present':'No required link found');
    return {status,passed,cusp,csl,row,signified:row.houses,positive,negative,starLord:row.star,subLord:row.sub};
  }
  function planetInfo(data,lord){return data.byPlanet[lord]||null;}
  function getChain(tree,ref){
    const out=[];let list=Array.isArray(tree)?tree:[];
    for(let i=0;i<5;i++){
      const hit=list.find(x=>dateVal(x.start)<=ref.getTime()&&ref.getTime()<dateVal(x.end));
      if(!hit)break;out.push(hit);list=hit.subs||[];
    }
    return out;
  }
  function periodRows(data,event,tree,now,limit=8){
    const rows=[]; if(!Array.isArray(tree)||!getPromise(data,event).passed)return rows;
    const future=tree.filter(md=>dateVal(md.end)>now.getTime());
    future.forEach(md=>{
      const mi=planetInfo(data,md.lord);if(!mi)return;
      (md.subs||[]).forEach(ad=>{
        if(dateVal(ad.end)<=now.getTime())return;
        const ai=planetInfo(data,ad.lord);if(!ai)return;
        const mdPos=mi.houses.filter(h=>event.positive.includes(h));
        const adPos=ai.houses.filter(h=>event.positive.includes(h));
        const combined=uniq([...mi.houses,...ai.houses]);
        let covered, activation;
        if(event.timing){covered=event.timing.filter(h=>combined.includes(h));activation=event.timing.every(h=>covered.includes(h))&&(!event.timingAny||event.timingAny.some(h=>combined.includes(h)));if(event.timingAny)covered=uniq([...covered,...event.timingAny.filter(h=>combined.includes(h))]);}
        else {covered=event.required.filter(h=>combined.includes(h));activation=event.key==='promotion'?event.required.every(h=>covered.includes(h)):covered.length>=Math.min(2,event.required.length)&&mdPos.length>0&&adPos.length>0;}
        const pdCandidates=(ad.subs||[]).filter(pd=>dateVal(pd.end)>now.getTime()).map(pd=>{
          const pi=planetInfo(data,pd.lord);return {period:pd,info:pi,hit:!!pi&&pi.houses.some(h=>event.positive.includes(h))};
        });
        rows.push({md,ad,mi,ai,mdPos,adPos,covered,activation,pdCandidates});
      });
    });
    return rows.sort((a,b)=>dateVal(a.ad.start)-dateVal(b.ad.start)).slice(0,limit);
  }
  function renderSignificators(data){
    let s='<details class="kp15-details"><summary>Planet significators — strong star-lord links and weak planet links</summary><div class="kp15-scroll"><table class="kp15-table"><thead><tr><th>Planet</th><th>Star lord</th><th>Strong · star-lord occupied</th><th>Strong · star-lord owned</th><th>Weak · planet occupied</th><th>Weak · planet owned</th><th>Sub lord</th></tr></thead><tbody>';
    PLANETS.forEach(p=>{const r=data.byPlanet[p];if(!r)return;const z=splitSources(r);s+='<tr><td><b>'+p+'</b></td><td>'+esc(r.star)+'</td><td>'+z.strongOcc.join(', ')+'</td><td>'+z.strongOwn.join(', ')+'</td><td>'+z.weakOcc.join(', ')+'</td><td>'+z.weakOwn.join(', ')+'</td><td>'+esc(r.sub)+'</td></tr>';});
    return s+'</tbody></table></div><p class="kp15-note">Guide hierarchy: the planet’s Nakshatra lord gives the strong signification; the planet’s own occupied/owned houses are weak. Within the star-lord links, occupied house outranks owned house. These are kept separate to avoid double-counting.</p></details>';
  }
  function renderPromise(data,key,event){
    const p=getPromise(data,event);const starRow=p.starLord&&data.byPlanet[p.starLord];
    let s='<div class="kp15-promise"><b>'+esc(event.label)+'</b><span class="kp15-status">'+esc(p.status)+'</span>';
    s+='<div>Primary cusp: <b>H'+event.cusp+'</b> · cusp sign lord: <b>'+esc(p.cusp&&p.cusp.rasLord||'—')+'</b> · cusp star lord: <b>'+esc(p.cusp&&p.cusp.nakLord||'—')+'</b> · CSL: <b>'+esc(p.csl||'—')+'</b> · CSL star lord: <b>'+esc(p.starLord||'—')+'</b> · CSL sub lord: <b>'+esc(p.subLord||'—')+'</b> · CSL sub-sub: <b>'+esc(p.cusp&&p.cusp.subSubLord||'—')+'</b></div>';
    s+='<div>CSL significations: '+(p.signified||[]).join(', ')+' · Supporting match: <b>'+((p.positive||[]).join(', ')||'none')+'</b> · Caution match: <b>'+((p.negative||[]).join(', ')||'none')+'</b></div>';
    if(p.row){const z=splitSources(p.row);s+='<div>CSL strong links — star-lord occupied: '+(z.strongOcc.join(', ')||'—')+'; star-lord owned: '+(z.strongOwn.join(', ')||'—')+'. Weak links — CSL occupied: '+(z.weakOcc.join(', ')||'—')+'; CSL owned: '+(z.weakOwn.join(', ')||'—')+'.</div>'; }
    if(starRow)s+='<div>CSL star-lord ('+esc(p.starLord)+') full significations: '+starRow.houses.join(', ')+'</div>'; 
    s+='<div class="kp15-note">'+esc(event.note)+'</div></div>';
    return s;
  }
  function renderDasha(data,key,event,tree,now,transitPlanets){
    const promise=getPromise(data,event),chain=getChain(tree,now);
    let s='<div class="kp15-subhead">Dasha status and event activation</div>';
    if(chain.length){s+='<div class="kp15-chain">';chain.forEach((x,i)=>{const r=planetInfo(data,x.lord);s+='<div><b>'+['MD','AD','PD','Sookshma','Prana'][i]+'</b> '+esc(x.lord)+' <span>'+fmt(x.start)+' – '+fmt(x.end)+'</span><small> Houses: '+(r?r.houses.join(', '):'not calculated')+' · event links: '+(r?r.houses.filter(h=>event.positive.includes(h)).join(', ')||'none':'not calculated')+'</small></div>';});s+='</div>';}
    else s+='<p class="kp15-note">No active Vimshottari period found for the selected reference date.</p>';
    if(!promise.passed)s+='<p class="kp15-warning">The primary-cusp promise test has not passed. Following the guide, Dasha timing is stopped for this event; no period is promoted as a delivery window.</p>'; 
    const rows=periodRows(data,{...event,key},tree,now,6);
    s+='<div class="kp15-subhead">Upcoming MD → AD windows</div>';
    if(!rows.length)s+='<p class="kp15-note">'+(promise.passed?'No future MD/AD periods could be evaluated from the available Vimshottari tree.':'Timing not evaluated because the primary-cusp promise test did not pass.')+'</p>'; 
    rows.forEach(r=>{
      const status=r.activation?'Combination covered':(r.mdPos.length&&r.adPos.length?'Partial activation':'Weak / incomplete activation');
      s+='<div class="kp15-period"><b>'+esc(r.md.lord)+' MD → '+esc(r.ad.lord)+' AD</b><span>'+fmt(r.ad.start)+' – '+fmt(r.ad.end)+'</span><em>'+status+'</em><small>MD supporting houses: '+(r.mdPos.join(', ')||'none')+' · AD supporting houses: '+(r.adPos.join(', ')||'none')+' · combined required houses: '+(r.covered.join(', ')||'none')+'</small>';
      if(r.pdCandidates.length)s+='<details><summary>Pratyantardasha → Sookshma → Prana refinement</summary>'+r.pdCandidates.slice(0,8).map(pd=>'<div><b>PD '+esc(pd.period.lord)+'</b> · '+fmt(pd.period.start)+' – '+fmt(pd.period.end)+' · '+(pd.hit?'supports event houses':'no direct supporting-house link')+(pd.period.subs||[]).slice(0,6).map(sd=>'<div style="padding-left:12px">Sookshma '+esc(sd.lord)+' · '+fmt(sd.start)+' – '+fmt(sd.end)+(sd.subs||[]).slice(0,6).map(pr=>'<div style="padding-left:12px">Prana '+esc(pr.lord)+' · '+fmt(pr.start)+' – '+fmt(pr.end)+'</div>').join('')+'</div>').join('')+'</div>').join('')+'</details>'; 
      s+='</div>';
    });
    const sun=transitPlanets&&transitPlanets.Sun;const sunSid=sun&&(typeof sun==='number'?sun:Number(sun.sid));
    s+='<div class="kp15-subhead">Sun transit trigger check</div>';
    if(Number.isFinite(sunSid)){
      const kp=window.KP_PREDICTION_15.kplords(sunSid);const target=PLANETS.filter(pl=>{const row=data.byPlanet[pl];return row&&row.houses.some(h=>event.positive.includes(h));});
      const matches=target.filter(pl=>kp.nakLord===pl||kp.subLord===pl);
      s+='<p class="kp15-note">Transit Sun KP star lord: <b>'+esc(kp.nakLord)+'</b>; sub lord: <b>'+esc(kp.subLord)+'</b>. Event significator planets checked: '+(target.join(', ')||'none');
      s+=' · matching planet links: <b>'+(matches.join(', ')||'none on this date')+'</b>. Transit data is evaluated for the supplied target date; it is a secondary trigger, not a substitute for promise/Dasha.</p>';
    } else s+='<p class="kp15-note">Transit Sun trigger not calculated: target-date transit longitude was not supplied. Natal Sun is not reused as a transit.</p>';
    return s;
  }
  function renderEvent(data,key,tree,now,transitPlanets){const event=EVENTS[key];return renderPromise(data,key,event)+renderDasha(data,key,event,tree,now,transitPlanets);}
  const RELATIONSHIPS={
    sibling:{label:'Younger siblings / neighbours',house:3},
    mother:{label:'Mother',house:4},
    love:{label:'Love partner / first child',house:5},
    service:{label:'Servants / maternal-uncle family',house:6},
    spouse:{label:'Spouse / business partner',house:7},
    inlaws:{label:'In-laws',house:8},
    father:{label:'Father / teacher / guru',house:9},
    colleagues:{label:'Workplace colleagues',house:10},
    friends:{label:'Elder siblings / friends',house:11}
  };
  function relationshipHousePeople(h){return Object.values(RELATIONSHIPS).filter(x=>x.house===h).map(x=>x.label);}
  function renderRelationshipAnalysis(data,tree,now){
    const keys=Object.keys(RELATIONSHIPS), allyCusp=data.cuspLords[10], allyCsl=allyCusp&&allyCusp.subLord, allyRow=data.byPlanet[allyCsl];
    let s='<section class="kp15-relationship" id="kp15Relationship"><div class="kp15-subhead">Relationships & betrayal analysis — all indications at a glance · Video 18</div>';
    s+='<p class="kp15-note">This combined table evaluates every mapped relationship together. “H8 caution” means the relationship-house CSL signifies house 8 under the Video 18 rule. “11th CSL ally” means the 11th-house CSL signifies that relationship house. These are traditional astrological indications only—not proof of betrayal, loyalty, or a person’s character.</p>';
    s+='<div class="kp15-scroll"><table class="kp15-table kp15-rel-summary"><thead><tr><th>Relationship</th><th>House / CSL</th><th>CSL significations</th><th>Betrayal check</th><th>Trusted-ally check</th><th>Combined reading</th></tr></thead><tbody>';
    keys.forEach(k=>{
      const rel=RELATIONSHIPS[k], cusp=data.cuspLords[rel.house-1], csl=cusp&&cusp.subLord, row=data.byPlanet[csl];
      if(!row){s+='<tr><td>'+esc(rel.label)+'</td><td>H'+rel.house+' / unavailable</td><td>—</td><td>Not calculated</td><td>'+(allyRow?(allyRow.houses.includes(rel.house)?'11th CSL link present':'No 11th CSL link'):'Not calculated')+'</td><td>Insufficient relationship CSL data</td></tr>';return;}
      const h8=row.houses.includes(8), ally=!!(allyRow&&allyRow.houses.includes(rel.house));
      const risk=h8?'<span class="kp15-tag kp15-tag-warn">H8 caution</span>':'<span class="kp15-tag kp15-tag-muted">No H8 flag</span>';
      const support=ally?'<span class="kp15-tag kp15-tag-good">11th CSL ally</span>':'<span class="kp15-tag kp15-tag-muted">No ally link</span>';
      const combined=h8&&ally?'Mixed: ally link + H8 caution':h8?'Caution indication':ally?'Supportive ally indication':'No specific flag from these two checks';
      s+='<tr><td><b>'+esc(rel.label)+'</b></td><td>H'+rel.house+' / '+esc(csl)+'</td><td>'+row.houses.join(', ')+'</td><td>'+risk+'</td><td>'+support+'</td><td>'+combined+'</td></tr>';
    });
    s+='</tbody></table></div>';
    s+='<p class="kp15-note">11th-house CSL: <b>'+esc(allyCsl||'unavailable')+'</b> · Significations: <b>'+(allyRow?allyRow.houses.join(', '):'unavailable')+'</b>. The ally column is derived by matching these houses to the relationship-house map. A row with no H8 flag is not a guarantee of safety; a row with H8 is not an accusation.</p>';
    s+='<label class="kp15-rel-label">Inspect one relationship in detail <select class="kp15-select" id="kp15RelationshipSelect" onchange="window.KP15_selectRelationship(this.value)">';
    keys.forEach(k=>s+='<option value="'+k+'"'+(k==='spouse'?' selected':'')+'>'+esc(RELATIONSHIPS[k].label)+' · H'+RELATIONSHIPS[k].house+'</option>');
    s+='</select></label><div id="kp15RelationshipDetail">'+renderRelationshipDetail(data,'spouse',tree,now)+'</div></section>';
    return s;
  }
  function renderRelationshipDetail(data,key,tree,now){
    const rel=RELATIONSHIPS[key]||RELATIONSHIPS.spouse, cusp=data.cuspLords[rel.house-1], csl=cusp&&cusp.subLord, row=data.byPlanet[csl];
    const allyCusp=data.cuspLords[10], allyCsl=allyCusp&&allyCusp.subLord, allyRow=data.byPlanet[allyCsl];
    let s='<div class="kp15-promise"><b>'+esc(rel.label)+' · H'+rel.house+' CSL</b>';
    if(!row){s+='<p class="kp15-note">Insufficient data: the H'+rel.house+' cusp sub-lord or its significations are unavailable. No conclusion is made.</p></div>';}
    else {
      const has8=row.houses.includes(8), houseHits=row.houses.filter(h=>h===8||h===rel.house);
      s+='<p>CSL: <b>'+esc(csl)+'</b> · Star lord: '+esc(row.star||'not available')+' · Sub lord: '+esc(row.sub||'not available')+'</p>';
      s+='<p>Signified houses: <b>'+row.houses.join(', ')+'</b></p>';
      s+='<p class="'+(has8?'kp15-warning':'kp15-note')+'">'+(has8?'Video 18 flag: house 8 appears in this relationship CSL’s significations. Treat this as a caution / betrayal-risk indication for further examination, not a factual accusation.':'Video 18 rule: house 8 is not present in the available relationship CSL significations; this specific betrayal flag is not triggered.')+'</p>';
      s+='<p class="kp15-note">Relevant links: '+(houseHits.join(', ')||'none of H'+rel.house+' or H8')+'. A missing or incomplete significator set is not interpreted as a negative result.</p></div>';
      const active=(tree||[]).flatMap(md=>(md.subs||[]).map(ad=>({md,ad}))).filter(x=>dateVal(x.ad.end)>now.getTime()).slice(0,12);
      s+='<div class="kp15-subhead">Dasha activation check (MD → AD)</div>';
      if(!has8)s+='<p class="kp15-note">No betrayal-risk Dasha windows are ranked because the relationship CSL does not show the Video 18 house-8 flag.</p>';
      else if(!active.length)s+='<p class="kp15-note">No future MD/AD periods are available in the supplied Vimshottari tree.</p>';
      else {s+='<div class="kp15-scroll"><table class="kp15-table"><thead><tr><th>Period</th><th>Dates</th><th>House-8 activation</th></tr></thead><tbody>';
        active.forEach(x=>{const mr=data.byPlanet[x.md.lord], ar=data.byPlanet[x.ad.lord], mh=mr&&mr.houses.includes(8), ah=ar&&ar.houses.includes(8);s+='<tr><td>'+esc(x.md.lord)+' MD → '+esc(x.ad.lord)+' AD</td><td>'+fmt(x.ad.start)+' – '+fmt(x.ad.end)+'</td><td>'+(mh&&ah?'Both MD and AD signify 8':mh?'MD signifies 8':ah?'AD signifies 8':'No H8 link in available MD/AD data')+'</td></tr>';});
        s+='</tbody></table></div><p class="kp15-note">These are activation checks only; they do not establish an event or identify a person. The source notes state that timing is checked separately through MD/AD.</p>';}
    }
    s+='<div class="kp15-subhead">Trusted allies · 11th-house CSL</div>';
    if(!allyRow)s+='<p class="kp15-note">11th CSL significations unavailable; trusted-allies mapping not calculated.</p>';
    else {
      const people=uniq(allyRow.houses).flatMap(h=>relationshipHousePeople(h).map(label=>({h,label})));
      s+='<p>11th CSL: <b>'+esc(allyCsl)+'</b> · Star lord: '+esc(allyRow.star||'not available')+' · Signified houses: <b>'+allyRow.houses.join(', ')+'</b></p>';
      s+='<p class="kp15-note">People categories associated with the 11th CSL’s house links: '+(people.length?people.map(x=>'H'+x.h+' '+esc(x.label)).join('; '):'no mapped relationship categories among H3–H11')+'. This is the Video 18 ally-indication convention, not a guarantee of loyalty.</p>';
    }
    return s;
  }
  function renderForPanel(ctx){
    ctx=ctx||{};const data=window.KP_PREDICTION_13&&window.KP_PREDICTION_13.analyzeLive();
    if(!data||data.error)return '<section class="kp15-panel"><b>KP · Significators, Dasha and Event Timing</b><p>'+esc(data&&data.error||'KP significator engine unavailable. Calculate a D1 chart first.')+'</p></section>';
    const now=ctx.now instanceof Date?ctx.now:new Date(ctx.now||Date.now());const tree=ctx.vimsh||window.VIMSH||[];const transit=ctx.transitPlanets||null;
    const keys=Object.keys(EVENTS);let html='<section class="kp15-panel" id="kp15Panel"><div class="kp15-title">KP · SIGNIFICATORS, DASHA AND EVENT TIMING</div>';
    html+='<p class="kp15-note">Source workflow: (1) event promise from primary cusp CSL; (2) Mahadasha theme; (3) Antardasha completes/activates the event combination; (4) Pratyantardasha and Sun transit refine timing. The guide’s MD 100% / AD ~50% wealth weighting is shown as a source-specific teaching, not a universal score.</p>';
    html+='<div class="kp15-meta">House system: '+esc(data.method)+' · Ayanamsha: '+esc(data.ayanamsa||'not recorded')+' · Reference date: '+fmt(now)+(data.warning?' · ⚠ '+esc(data.warning):'')+'</div>';
    html+=renderSignificators(data);
    if(window.KP_FOURTH_HOUSE_TRANSCRIPT)html+=window.KP_FOURTH_HOUSE_TRANSCRIPT.render(data,tree,now);
    if(window.KP_CUSP_COVERAGE_AUDIT)html+=window.KP_CUSP_COVERAGE_AUDIT.render(window.KP_CUSP_COVERAGE_AUDIT.evaluate(data,{chain:window.KP_FOURTH_HOUSE_TRANSCRIPT?.chainAt(tree,+now)}));
    if(window.KP_REGISTRY_AUDIT&&window.KP_REGISTRY_AUDIT_UI)html+=window.KP_REGISTRY_AUDIT_UI.renderSummary(window.KP_REGISTRY_AUDIT.evaluate(data));
    html+=renderRelationshipAnalysis(data,tree,now);
    html+='<div class="kp15-subhead">Select life event</div><select class="kp15-select" aria-label="Select KP event" onchange="window.KP15_selectEvent(this.value)">';
    keys.forEach(k=>html+='<option value="'+k+'"'+(k==='job'?' selected':'')+'>'+esc(EVENTS[k].label)+'</option>');html+='</select>';
    html+='<div id="kp15EventDetail">'+renderEvent(data,'job',tree,now,transit)+'</div>';
    html+='<details class="kp15-details"><summary>Event house reference — supporting and caution groups</summary><div class="kp15-scroll"><table class="kp15-table"><thead><tr><th>Event</th><th>Primary CSL</th><th>Supporting</th><th>Caution / denying</th></tr></thead><tbody>';
    keys.forEach(k=>{const e=EVENTS[k];html+='<tr><td>'+esc(e.label)+'</td><td>H'+e.cusp+'</td><td>'+e.positive.join(', ')+'</td><td>'+e.negative.join(', ')||'—'+'</td></tr>';});
    html+='</tbody></table></div><p class="kp15-note">House groups follow the uploaded master guide and are presented as that guide’s conventions, not as universally agreed KP rules.</p></details>';
    html+='<p class="kp15-note">Data limitations: only calculated D1 sidereal positions, Placidus cusps and the existing Vimshottari tree are used. Missing PD/transit levels are labelled unavailable; no dates or transits are invented. This is a traditional interpretive system, not a scientifically validated forecast.</p></section>';
    window.KP15_STATE={data,tree,now,transit};return html;
  }
  window.KP_PREDICTION_15={EVENTS,RELATIONSHIPS,splitSources,getPromise,getChain,periodRows,renderForPanel,kplords:function(lon){return window.KP_PREDICTION&&window.KP_PREDICTION._getKPLords?window.KP_PREDICTION._getKPLords(lon):{nakLord:'unavailable',subLord:'unavailable'};}};
  window.KP15_selectRelationship=function(key){const st=window.KP15_STATE,el=document.getElementById('kp15RelationshipDetail');if(!st||!el||!RELATIONSHIPS[key])return;el.innerHTML=renderRelationshipDetail(st.data,key,st.tree,st.now);};
  window.KP15_selectEvent=function(key){const st=window.KP15_STATE,el=document.getElementById('kp15EventDetail');if(!st||!el||!EVENTS[key])return;el.innerHTML=renderEvent(st.data,key,st.tree,st.now,st.transit);};
  const css='.kp15-panel{margin:12px 0;padding:10px;border:1px solid var(--border);border-radius:8px;font-size:10px;line-height:1.5}.kp15-title{font-size:12px;font-weight:800;letter-spacing:.04em;color:var(--gold,#daba73)}.kp15-note,.kp15-meta{font-size:9px;color:var(--muted);margin:6px 0}.kp15-subhead{font-weight:750;margin:10px 0 5px;color:var(--gold,#daba73)}.kp15-details{margin:8px 0;border:1px solid var(--border);border-radius:6px;padding:7px}.kp15-details summary{cursor:pointer;font-weight:700}.kp15-scroll{overflow-x:auto}.kp15-table{border-collapse:collapse;width:100%;font-size:9px;min-width:650px}.kp15-table th,.kp15-table td{padding:5px;border-bottom:1px solid var(--border);text-align:left;vertical-align:top}.kp15-select{max-width:100%;padding:6px;border:1px solid var(--border);border-radius:5px;background:var(--surface,#171717);color:var(--text);font:inherit}.kp15-promise,.kp15-period{border:1px solid var(--border);border-radius:6px;padding:7px;margin:6px 0}.kp15-status{float:right;color:var(--gold,#daba73);font-weight:700}.kp15-chain{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:5px}.kp15-chain>div{border:1px solid var(--border);border-radius:5px;padding:6px}.kp15-chain span,.kp15-period span{display:block;color:var(--muted);font-size:9px}.kp15-chain small,.kp15-period small{display:block;color:var(--muted);font-size:9px}.kp15-period em{display:block;font-style:normal;color:var(--gold,#daba73);font-weight:700}.kp15-tag{display:inline-block;padding:2px 5px;border-radius:4px;font-weight:700;white-space:nowrap}.kp15-tag-warn{color:#b96b20;background:rgba(215,160,94,.13)}.kp15-tag-good{color:#27845a;background:rgba(39,132,90,.12)}.kp15-tag-muted{color:var(--muted);background:rgba(128,128,128,.10)}.kp15-rel-summary{min-width:900px}.kp15-warning{padding:7px;border-left:3px solid #d7a05e;background:rgba(215,160,94,.08)}.kp15-rel-label{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:10px}.kp15-relationship{margin:14px 0;padding-top:8px;border-top:1px solid var(--border)}';
  if(!document.getElementById('kp15Styles')){const st=document.createElement('style');st.id='kp15Styles';st.textContent=css;document.head.appendChild(st);}
}());
