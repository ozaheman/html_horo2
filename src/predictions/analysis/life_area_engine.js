/*
 * Unified Life-Area Evidence Engine (Agent 9)
 * Aggregates existing natal-chart facts into domain reports. It does not
 * score outcomes, predict events, or replace KP/Jaimini/divisional engines.
 */
(function(root){
  'use strict';
  const SH = () => root.JYOTISH_SHARED_ENGINE;
  const DOMAINS = [
    {id:'marriage',name:'Marriage & partnership',houses:[2,7,8,11],primary:7,karakas:['Venus'],derived:[1],note:'House set is an application research synthesis; lineage-specific marriage rules remain separate.'},
    {id:'career',name:'Career & profession',houses:[2,6,10,11],primary:10,karakas:['Sun','Saturn','Mercury'],derived:[7],note:'Career evidence is grouped for review; profession-specific rules and D10 must be assessed separately.'},
    {id:'wealth',name:'Wealth & income',houses:[2,5,9,11],primary:2,karakas:['Jupiter','Mercury'],derived:[3],note:'Accumulation, fortune, speculation and gains are displayed as separate house references.'},
    {id:'children',name:'Children & progeny',houses:[2,5,9,11],primary:5,karakas:['Jupiter'],derived:[9],note:'This is not a fertility or medical assessment; Saptamsha and lineage-specific rules are separate.'},
    {id:'property',name:'Property, home & vehicles',houses:[2,4,11,12],primary:4,karakas:['Moon','Mars'],derived:[7],note:'Property ownership and conveyance timing require additional rule and Dasha analysis.'},
    {id:'foreign_travel',name:'Foreign travel & residence',houses:[3,7,9,12],primary:12,karakas:['Rahu','Saturn'],derived:[11],note:'Travel, temporary stay and permanent relocation are distinct outcomes; this panel does not decide between them.'}
  ];
  const mod12=n=>((n%12)+12)%12;
  function normalizePlanet(p){ if(!p)return null; const q={...p}; if(q.sn==null&&q.signIndex!=null)q.sn=Number(q.signIndex); if(q.sid==null&&q.longitude!=null)q.sid=Number(q.longitude); return q; }
  function normalizeAsc(a){ if(typeof a==='number')return {sid:a}; if(!a)return null; const q={...a};if(q.sn==null&&q.signIndex!=null)q.sn=Number(q.signIndex);return q; }
  function analyze(chart){
    const shared=SH();
    if(!shared)return {status:'unavailable',reason:'Shared Jyotish engine is not loaded.',domains:[]};
    const planets={}; Object.keys(chart?.planets||{}).forEach(k=>{planets[k]=normalizePlanet(chart.planets[k]);});
    const asc=normalizeAsc(chart?.asc||chart?.ascendant);
    const a=shared.signIndex(asc);
    if(a<0||!Object.keys(planets).length)return {status:'not_evaluated',reason:'Natal ascendant and planetary positions are required.',domains:[]};
    const planetSign={}; Object.keys(planets).forEach(k=>{planetSign[k]=shared.signIndex(planets[k]);});
    const reports=DOMAINS.map(d=>{
      const evidence=d.houses.map(h=>{
        const sign=mod12(a+h-1), lordInfo=shared.resolveSignLord(sign,planets), lord=lordInfo.status==='resolved'?lordInfo.lord:null;
        const lordSign=lord?planetSign[lord]:-1;
        return {house:h,sign,signName:shared.SIGNS[sign],lord,lordStatus:lordInfo.status,lordReason:lordInfo.reason||'',lordSign:lordSign>=0?lordSign:null,lordHouse:lordSign>=0?mod12(lordSign-a)+1:null,occupants:Object.keys(planets).filter(n=>planetSign[n]===sign)};
      });
      const karakas=d.karakas.map(name=>({planet:name,sign:planetSign[name]>=0?planetSign[name]:null,house:planetSign[name]>=0?mod12(planetSign[name]-a)+1:null,status:planetSign[name]>=0?'calculated':'not_evaluated'}));
      const padaHouse=d.primary; let arudha=null;
      try { if(typeof shared.arudhaPada==='function') arudha=shared.arudhaPada(padaHouse,asc,planets); } catch(e) { arudha={status:'not_evaluated',reason:e.message}; }
      return {...d,evidence,karakas,bhavatBhavam:d.derived.map(h=>({house:h,fromHouse:d.primary,description:`${h}th house reference derived from the ${d.primary}th house (Bhavat Bhavam)`})),arudha,coverage:'partial',
        coverageNote:'Natal Rasi evidence only. No net strength score, event promise, Dasha timing, or divisional-chart verdict is generated.'};
    });
    return {status:'partial',ascendantSign:a,ascendantSignName:shared.SIGNS[a],domains:reports,method:'Evidence aggregation only; source-specific rule engines remain authoritative for their own methods.',limitations:['House combinations are configurable research groupings, not universal classical verdict rules.','No benefic/malefic score or positive/negative conclusion is inferred from house occupancy alone.','No D9/D7/D10, KP cuspal sub-lord, Ashtakavarga, Shadbala, Dasha or transit result is synthesized here.']};
  }
  function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function safeCall(fn){try{return typeof fn==='function'?fn():null;}catch(e){return {error:e&&e.message?e.message:String(e)};}}
  function collectMethodEvidence(chart,opts){
    opts=opts||{}; const out={vargas:[],kp:{status:'not_evaluated'},ashtakavarga:{status:'not_evaluated'},jaimini:{status:'not_evaluated'},dasha:{status:'not_evaluated'}};
    const getDiv=opts.getChartPlanetsForDiv || (typeof root.getChartPlanetsForDiv==='function'?root.getChartPlanetsForDiv:null);
    [7,9,10].forEach(n=>{
      const d=safeCall(()=>getDiv?getDiv(n):null); if(!d||d.error){out.vargas.push({division:n,status:'unavailable',reason:d&&d.error||'Divisional chart provider is not loaded.'});return;}
      const ps=d.planets||d.positions||d; const ascD=d.asc||d.ascendant||d.lagna||null;
      const rows=[]; Object.keys(ps||{}).filter(k=>['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'].includes(k)).forEach(k=>{
        const q=ps[k]; if(!q||typeof q!=='object')return; const si=Number(q.sn??q.signIndex); if(Number.isInteger(si)&&si>=0&&si<12)rows.push({planet:k,sign:si,signName:(SH()?.SIGNS||[])[si]||String(si)});
      });
      const asi=ascD?Number(ascD.sn??ascD.signIndex):Number(d.ascSign??d.ascSignIndex);
      out.vargas.push({division:n,status:rows.length?'calculated':'partial',ascendant:Number.isInteger(asi)&&asi>=0&&asi<12?(SH()?.SIGNS||[])[asi]:null,planets:rows,method:'Existing divisional-chart provider; placement facts only, no varga verdict synthesized.'});
    });
    const kpMod=opts.kpModule||root.KP_PREDICTION_13;
    const kp=safeCall(()=>kpMod&&typeof kpMod.analyzeLive==='function'?kpMod.analyzeLive():null);
    if(kp&&!kp.error){out.kp={status:'partial',method:kp.method||'Existing KP Part 13 Placidus significator engine',warning:kp.warning||null,rows:(kp.rows||[]).map(x=>({planet:x.planet,star:x.star,houses:Array.isArray(x.houses)?x.houses:[]})),events:kp.events||{}};}
    else out.kp={status:kp?'unavailable':'not_evaluated',reason:kp&&kp.error||'KP Part 13 is not loaded.'};
    const av=opts.ashtakavarga||root.ASHTAKVARGA;
    const asc=normalizeAsc(chart?.asc||chart?.ascendant); const ascSign=SH()?.signIndex(asc)??-1;
    if(av&&ascSign>=0&&typeof av.computeAllBAV==='function'&&typeof av.computeSAV==='function'){
      const ascDeg=Number.isFinite(Number(asc.sid))?Number(asc.sid)%30:(Number.isFinite(Number(asc.degree))?Number(asc.degree):0);
      const all=safeCall(()=>av.computeAllBAV(chart.planets,ascSign,ascDeg,false));
      const sav=all&&!all.error?safeCall(()=>av.computeSAV(all)):null;
      if(Array.isArray(sav)&&sav.length===12)out.ashtakavarga={status:'calculated',method:'Existing classical seven-planet BAV → SAV engine; unreduced SAV only.',savBySign:sav,houseValues:Array.from({length:12},(_,i)=>({house:i+1,sign:mod12(ascSign+i),value:sav[mod12(ascSign+i)]})),grandTotal:sav.reduce((a,b)=>a+b,0)};
      else out.ashtakavarga={status:'unavailable',reason:'Existing Ashtakavarga engine could not calculate from the supplied natal positions.'};
    } else out.ashtakavarga={status:'not_evaluated',reason:'Ashtakavarga engine, ascendant or compatible natal positions are unavailable.'};
    const eligible=Object.keys(chart?.planets||{}).filter(k=>!['Rahu','Ketu'].includes(k)).map(k=>({planet:k,p:normalizePlanet(chart.planets[k])})).filter(x=>x.p&&Number.isFinite(Number(x.p.sid))).map(x=>({...x,degree:((Number(x.p.sid)%30)+30)%30})).sort((a,b)=>b.degree-a.degree);
    if(eligible.length>=7)out.jaimini={status:'calculated',method:'Existing AI Prediction seven-Chara-Karaka convention (Rahu/Ketu excluded); degree-within-sign descending.',karakas:eligible.slice(0,7).map((x,i)=>({role:['Atmakaraka','Amatyakaraka','Bhratrikaraka','Matrukaraka','Putrakaraka','Gnatikaraka','Darakaraka'][i],planet:x.planet,degree:x.degree}))};
    else out.jaimini={status:'not_evaluated',reason:'Seven classical graha longitudes are required for the configured seven-karaka scheme.'};
    const di=safeCall(()=>opts.dashaInfo!==undefined?opts.dashaInfo:(root.PREDICTION_FORECASTING&&root.PREDICTION_FORECASTING.getCurrentDashaInfo?root.PREDICTION_FORECASTING.getCurrentDashaInfo(opts.targetDate||new Date()):null));
    if(di&&!di.error)out.dasha={status:'partial',date:di.date||null,periods:[['Mahadasha',di.mahadasha],['Antardasha',di.antardasha],['Pratyantar',di.pratyantar],['Sukshma',di.sukshma]].filter(x=>x[1]).map(x=>({level:x[0],lord:x[1].lord||x[1]})),method:'Existing Vimshottari forecasting engine; active-period labels only. No event timing is inferred.'};
    else out.dasha={status:'not_evaluated',reason:'Vimshottari dasha tree or forecasting engine is unavailable.'};
    return out;
  }
  function render(chart,opts){
    const r=analyze(chart); if(!r.domains.length)return `<section class="la-report la-evidence"><h3>Life-Area Analysis unavailable</h3><p>${esc(r.reason)}</p></section>`;
    const methods=collectMethodEvidence(chart,opts);
    let html=`<section class="la-report la-evidence"><h2>Unified Life-Area Evidence</h2><p><b>Coverage:</b> <span class="la-badge" data-la-tone="undetermined">Partial</span> · Natal Rasi evidence · Ascendant ${esc(r.ascendantSignName)}</p><p class="la-intro">Open each area to review its house lords, occupants, significators and separate supporting methods. This evidence map is not a prediction score.</p>`;
    r.domains.forEach(d=>{
      html+=`<details class="la-domain"><summary><b>${esc(d.name)}</b> <small>Houses ${d.houses.join(', ')} · ${d.coverage}</small></summary><div class="la-domain-body">`;
      html+=`<p>${esc(d.note)}</p><div class="la-scroll" role="region" aria-label="Life-area house evidence" tabindex="0"><table class="la-table"><thead><tr><th scope="col">House</th><th scope="col">Sign</th><th scope="col">Lord</th><th scope="col">Lord placed</th><th scope="col">Occupants</th></tr></thead><tbody>`;
      d.evidence.forEach(e=>{html+=`<tr><th scope="row">H${e.house}</th><td>${esc(e.signName)}</td><td>${esc(e.lord||'Unavailable')}</td><td>${e.lordHouse?`H${e.lordHouse}`:'—'}</td><td>${esc(e.occupants.join(', ')||'None recorded')}</td></tr>`;});
      html+='</tbody></table></div><p><b>Natural significators:</b> '+d.karakas.map(k=>`${esc(k.planet)} (${k.house?'H'+k.house:'position unavailable'})`).join(' · ')+'</p>';
      html+=`<p><b>Bhavat Bhavam references:</b> ${d.derived.map(x=>`H${x.house} from H${x.fromHouse}`).join(', ')}</p>`;
      html+=`<p><b>Arudha:</b> ${d.arudha?.status==='calculated'?`${esc(d.arudha.signName)} (chart H${d.arudha.chartHouse})`:'Not evaluated — '+esc(d.arudha?.reason||'Unavailable')}</p>`;
      const savRows=methods.ashtakavarga.status==='calculated'?d.houses.map(h=>{const x=methods.ashtakavarga.houseValues[h-1];return `H${h}: ${x.value} bindus`;}).join(' · '):'Not evaluated — '+esc(methods.ashtakavarga.reason||'Unavailable');
      html+=`<p><b>Ashtakavarga (unreduced SAV):</b> ${savRows}</p>`;
      const kpRows=(methods.kp.rows||[]).filter(x=>x.houses.some(h=>d.houses.includes(h)));
      methods.kp.events=methods.kp.events||{};
      html+=`<p><b>KP Part 13 significators:</b> ${kpRows.length?kpRows.map(x=>`${esc(x.planet)} → H${x.houses.filter(h=>d.houses.includes(h)).join(', H')}`).join(' · '):'No matching KP significator rows available'} <small>(${esc(methods.kp.status)})</small></p>`;
      const eventKey={marriage:'marriage',wealth:'wealth',foreign_travel:'foreign'}[d.id]; const kpEvent=eventKey&&methods.kp.events[eventKey];
      if(kpEvent)html+=`<p><b>KP event reference:</b> ${esc(kpEvent.label||eventKey)} · ${kpEvent.ruleMatched?'Rule match recorded':'No rule match recorded'} · ${esc((kpEvent.signified||[]).join(', '))}</p>`;
      const dashaLinks=(methods.dasha.periods||[]).map(p=>{const row=(methods.kp.rows||[]).find(x=>x.planet===p.lord);return row?{...p,houses:row.houses.filter(h=>d.houses.includes(h))}:null;}).filter(x=>x&&x.houses.length);
      html+=`<p><b>Current Dasha × KP house links:</b> ${dashaLinks.length?dashaLinks.map(x=>`${esc(x.level)} ${esc(x.lord)} → H${x.houses.join(', H')}`).join(' · '):'No matching current-period KP house links available'}</p>`;
      const v=({marriage:9,career:10,children:7})[d.id]; const vr=v&&methods.vargas.find(x=>x.division===v);
      if(vr)html+=`<p><b>D${v} placement evidence:</b> ${vr.status==='calculated'?vr.planets.map(x=>`${esc(x.planet)} ${esc(x.signName)}`).join(' · '):'Not evaluated — '+esc(vr.reason||'No placements available')}</p>`;
      html+=`<p><small>${esc(d.coverageNote)}</small></p></div></details>`;
    });
    html+='<h3>Cross-method evidence (kept separate)</h3>';
    html+='<details class="la-domain"><summary><b>Divisional charts — D7 / D9 / D10</b></summary><div class="la-domain-body">'+methods.vargas.map(v=>`<p><b>D${v.division}:</b> ${esc(v.status)}${v.ascendant?' · Ascendant '+esc(v.ascendant):''} · ${v.planets?v.planets.map(x=>esc(x.planet)+' '+esc(x.signName)).join(' · '):esc(v.reason||'Unavailable')}</p>`).join('')+'</div></details>';
    html+='<details class="la-domain"><summary><b>Jaimini Chara Karakas</b></summary><div class="la-domain-body"><p>'+ (methods.jaimini.status==='calculated'?methods.jaimini.karakas.map(x=>`${esc(x.role)}: ${esc(x.planet)} (${x.degree.toFixed(2)}°)`).join(' · '):esc(methods.jaimini.reason))+'</p><small>'+esc(methods.jaimini.method||'')+'</small></div></details>';
    html+='<details class="la-domain"><summary><b>KP Part 13 house significators</b></summary><div class="la-domain-body"><p>'+ (methods.kp.status==='partial'?methods.kp.rows.map(x=>`${esc(x.planet)}: H${x.houses.join(', ')}`).join(' · '):esc(methods.kp.reason||'Unavailable'))+'</p><small>'+esc(methods.kp.method||'')+'</small></div></details>';
    html+='<details class="la-domain"><summary><b>Current Vimshottari period</b></summary><div class="la-domain-body"><p>'+ (methods.dasha.status==='partial'?methods.dasha.periods.map(x=>`${esc(x.level)}: ${esc(x.lord)}`).join(' · '):esc(methods.dasha.reason||'Unavailable'))+'</p><small>'+esc(methods.dasha.method||'')+'</small></div></details>';
    html+='<p><b>Ashtakavarga:</b> '+(methods.ashtakavarga.status==='calculated'?`SAV total ${methods.ashtakavarga.grandTotal}; per-sign and domain-house bindus shown above.`:esc(methods.ashtakavarga.reason))+'</p>';
    html+='<h3>Coverage limits</h3><ul>'+r.limitations.concat(['Varga, KP, Jaimini, Ashtakavarga and Dasha evidence are displayed as separate methods; no cross-system vote or averaged score is calculated.','Transit activation and dated event timing remain separate workflows.']).map(x=>`<li>${esc(x)}</li>`).join('')+'</ul></section>';
    if(root.NATAL_HOUSE_SYNTHESIS){const n=root.NATAL_HOUSE_SYNTHESIS;html=n.render(n.evaluate(chart,{dasha:methods.dasha.periods||[]}))+html;}
    return html;
  }
  root.LIFE_AREA_ENGINE={version:'1.1.0',DOMAINS,analyze,collectMethodEvidence,render};
  if(typeof module!=='undefined'&&module.exports)module.exports=root.LIFE_AREA_ENGINE;
})(typeof globalThis!=='undefined'?globalThis:window);
