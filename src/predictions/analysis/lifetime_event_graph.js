/* Agent44: 120-year symbolic evidence graph, not a probability model.
   No forecast of income amounts, loss amounts, or actual life events. */
(function(root){
'use strict';
const F=Number.isFinite,YEAR=365.25*86400000,G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],L=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'],EX={Sun:0,Moon:1,Mars:9,Mercury:5,Jupiter:3,Venus:11,Saturn:6},mod=(x,n=12)=>(x%n+n)%n,sg=x=>F(x)?Math.floor(mod(x,360)/30):null,rel=(s,a)=>Number.isInteger(s)&&Number.isInteger(a)?mod(s-a)+1:null,unique=a=>[...new Set(a)],esc=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),fmt=(t,o=0)=>F(t)?new Date(t+o*3600000).toISOString().slice(0,16).replace('T',' '):'—',pct=x=>F(x)?x+'%':'—',htext=a=>a?.length?a.map(x=>'H'+x).join(', '):'—';
const EVENTS=[
 ['income','Income / earnings',2,[2,11],[6,10,7],[8,12],2,'wealth','#16a34a'],
 ['career','Career / professional role',10,[10],[2,6,11],[8,12],10,'job','#2563eb'],
 ['partnership','Partnership / clients',7,[7],[2,10,11],[6,8,12],10,'business','#9333ea'],
 ['gain','Gains / fulfilment',11,[11],[2,5,9,10],[8,12],2,null,'#0891b2'],
 ['loss','Expense / loss themes',12,[12],[6,8],[2,11],2,null,'#dc2626'],
 ['routine','Daily work / routine',6,[6],[2,3,10,11],[8,12],3,'job','#64748b'],
 ['promotion','Promotion / responsibility',10,[10,11],[2,6],[8,12],10,'job','#0f766e'],
 ['marriage','Marriage / partnership event',7,[7,2],[11],[6,8,12],9,'marriage','#db2777'],
 ['children','Children / family expansion',5,[5],[2,11],[6,8,12],7,null,'#ea580c'],
 ['jobchange','Job change / new role',10,[6,10],[3,11,12],[8],10,null,'#4f46e5'],
 ['property','Property purchase / premises',4,[4],[2,11,12],[8],4,'property','#a16207'],
 ['business','Business launch / trade',7,[7,10],[2,3,11],[6,8,12],10,'business','#7c3aed'],
 ['education','Education / training',9,[5,9],[2,3,11],[8,12],9,null,'#0284c7'],
 ['travel','Travel / relocation themes',9,[3,9,12],[4,11],[6,8],3,'foreignTravel','#0d9488'],
 ['obligations','Debt / shared obligations',8,[6,8],[12],[2,11],2,null,'#b45309']
].map(([id,name,cusp,core,support,competing,div,guideKey,color])=>({id,name,cusp,core,support,competing,div,guideKey,color}));
Object.freeze(EVENTS);const knownHouse=x=>Number.isInteger(x)&&x>=1&&x<=12;
const route=(arr,e)=>{if(!Array.isArray(arr))return null;const core=e.core.filter(h=>arr.includes(h)),support=e.support.filter(h=>arr.includes(h)),competing=e.competing.filter(h=>arr.includes(h));return {support:core.length?.5+.5*core.length/e.core.length:support.length?.35:0,compete:competing.length?1:0,core,supportHouses:support,competing};};
const component=(id,label,weight,support,compete,detail)=>({id,label,weight,support:F(support)?Math.max(0,Math.min(1,support)):null,compete:F(compete)?Math.max(0,Math.min(1,compete)):null,detail});
const asComponent=(id,label,w,r,detail)=>component(id,label,w,r?.support,r?.compete,detail??(r?'Core '+htext(r.core)+' · supporting '+htext(r.supportHouses)+' · competing '+htext(r.competing):'Unavailable'));
function combine(components){
 const known=components.filter(x=>F(x.support)&&F(x.compete)),coverage=known.reduce((s,x)=>s+x.weight,0),support=known.reduce((s,x)=>s+x.weight*x.support,0),competing=known.reduce((s,x)=>s+x.weight*x.compete,0);
 return {support:coverage>=70-1e-8?Math.round(100*support/coverage):null,competing:coverage>=70-1e-8?Math.round(100*competing/coverage):null,coverage:Math.round(coverage*100)/100,knownSupport:Math.round(support*10)/10,knownCompeting:Math.round(competing*10)/10};
}
const varga=(x,d)=>d===4?(F(x)?mod(sg(x)+3*Math.min(3,Math.floor(mod(x,30)/7.5))):null):root.PHALADESH_EXTENDED?.varga(x,d)??null;
function divContext(natal,e,d){
 const a=varga(natal.asc.sid,d);if(!Number.isInteger(a))return null;
 const lord=L[mod(a+e.cusp-1)],s=varga(natal.planets[lord]?.sid,d),h=rel(s,a),d1a=sg(natal.asc.sid),d1Lord=L[mod(d1a+e.cusp-1)],ds=varga(natal.planets[d1Lord]?.sid,d);
 return {div:d,lord,house:h,d1Lord,d1LordSign:ds,dignity:ds==null?null:EX[d1Lord]===ds?'Exalted':mod(EX[d1Lord]+6)===ds?'Debilitated':L[ds]===d1Lord?'Own':'Other',tulyaHouse:rel(ds,d1a),route:knownHouse(h)?route([h],e):null};
}
function natalContext(natal,e,facts,ph,kpData,profiles,K){
 const lord=facts.houses[e.cusp].lord,q=facts.planets[lord],bb=mod(2*(e.cusp-1))+1,bbLord=facts.houses[bb].lord,bh=facts.planets[bbLord].house,d9=divContext(natal,e,9),div=divContext(natal,e,e.div),d10=divContext(natal,e,10);
 const dign=q.dignified==null||q.debilitated==null||q.combust==null?null:{support:q.dignified?1:0,compete:q.debilitated||q.combust||ph.pairs?.some(p=>p.war&&(p.a===lord||p.b===lord))?1:0};
 let promise=null;try{if(kpData&&!kpData.error&&!kpData.warning&&kpData.cuspLords&&profiles)promise=K.cuspPromise(e,kpData,profiles);}catch(_){}
 const promiseKnown=promise&&promise.status!=='undetermined';
 const components=[
 asComponent('d1','D1 event lord placement',10,knownHouse(q.house)?route([q.house],e):null,lord+' in H'+(q.house??'—')),
 component('dignity','D1 dignity and restrictions',5,dign?.support,dign?.compete,(ph.records[lord]?.dignity?.label??'—')+'; combustion '+String(q.combust)),
 asComponent('bb','Bhavat Bhavam lord placement',5,knownHouse(bh)?route([bh],e):null,'H'+bb+' lord '+bbLord+' in H'+(bh??'—')),
 ...(e.div===9?[asComponent('varga','D9 event lord (single divisional vote)',10,d9?.route,'D9 H'+e.cusp+' lord '+d9?.lord+' in H'+(d9?.house??'—'))]:[
 component('d9','D1 event lord dignity in D9',5,d9?.dignity==null?null:['Own','Exalted'].includes(d9.dignity)?1:0,d9?.dignity==null?null:d9.dignity==='Debilitated'?1:0,lord+' D9 '+(d9?.dignity??'—')),
 asComponent('varga','D'+e.div+' event lord placement',5,div?.route,'D'+e.div+' H'+e.cusp+' lord '+div?.lord+' in H'+(div?.house??'—'))]),
 component('cusp','KP selected cusp promise',15,promiseKnown?promise.matched?1:0:null,promiseKnown?promise.status==='mixed'||promise.status==='challenging'?1:0:null,promiseKnown?'CSL '+promise.cusp?.subLord+' · star '+promise.cusp?.nakLord+' · SSL '+promise.cusp?.subSubLord+' · '+promise.status:'KP Placidus cusp data incomplete')
 ];
 return {lord,bb,bbLord,d9,d10,div,promise,components};
}
function periodContext(g,e,facts,profiles){
 const q=facts.planets[g],p=profiles?.[g],houses=knownHouse(q?.house)?unique([q.house,...q.owners]):null;
 const a=route(houses,e),b=route(p?.starHouses,e),c=route(p?.subHouses,e),ssl=route(p?.sslHouses,e),all=[a,b,c];
 // An unavailable KP sub-check cannot be silently imputed. Split each
 // period weight into direct/stellar/sub equal denominators.
 return {planet:g,direct:a,star:b,sub:c,ssl,stellar:p?.star??null,sublord:p?.sub??null,sslLord:p?.ssl??null,house:q?.house,owned:q?.owners??[],kpMissing:!p};
}
function periodComponents(level,w,p){
 return [['direct','D1 occupied/owned'],['star','KP star'],['sub','KP sub']].map(([key,label])=>asComponent(level+'_'+key,level+' '+p.planet+' · '+label,w/3,p[key],p[key]?'Core '+htext(p[key].core)+'; support '+htext(p[key].supportHouses)+'; competing '+htext(p[key].competing):'Unavailable'));
}
function yogaContext(e,yogas,lords){
 const rows=yogas.filter(y=>y.targets.some(h=>e.core.includes(h))&&y.participants.some(g=>lords.includes(g))),active=rows.filter(x=>x.status==='matched'),positive=active.some(x=>x.polarity!=='challenging'),negative=active.some(x=>x.tone==='mixed'||x.tone==='challenging');
 const missing=rows.some(x=>x.status==='incomplete');
 return {ids:active.map(x=>x.id),titles:active.map(x=>x.title),component:component('yoga','Active classical yoga context (max one vote)',10,missing&&!positive?null:positive?1:0,missing&&!negative?null:negative?1:0,active.map(x=>x.title).join('; ')||'No matched direct participant in relevant yoga')};
}
function evaluate(natal,opts={}){
 const K=root.KUNDLI_REPORT,Y=root.YOGA_ACTIVATION_TIMELINE,P=root.NATAL_PHALADESH,E=root.PHALADESH_EXTENDED,X=root.EXPANDED_CLASSICAL_YOGAS,SH=root.SHASTRA_CHART_FACTS;
 const at=opts.at??K?.birthInstant(),birth=opts.birth??root.BIRTH,offset=Number(birth?.utcOff);
 if(!K||!Y||!P||!E||!X||!SH||!F(at)||!natal?.planets||!F(natal?.asc?.sid)||birth?.ayan==='tropical'||birth?.utcOff==null||birth.utcOff===''||!F(offset)||Math.abs(offset)>14)return {status:'unavailable',reason:'Valid selected sidereal horoscope, birth time, offset and engines required.'};
 const tree=opts.tree??K.dateTree(at,natal.planets.Moon?.sid),start=Math.ceil(at),end=Math.ceil(at+120*YEAR);let flat;
 try{flat=Y.flatten(tree,start,end);}catch(e){return {status:'unavailable',reason:e.message};}
 const ph=opts.phaladesh??P.evaluate(natal,{birth}),ex=opts.extended??E.evaluate(natal,{birth,phaladesh:ph}),facts=SH.normalize(natal,{birth,phaladesh:ph,extended:ex}),expanded=opts.expanded??X.evaluate(natal,{birth,phaladesh:ph,extended:ex});
 if(!facts.houses||!expanded.rows)return {status:'unavailable',reason:'Natal/expanded yoga data unavailable.'};
 // Reuse original registry candidates, excluding expanded duplicate
 // Viparita and Neechabhanga families. No double voting in yoga component.
 const inf=opts.inference??root.SHASTRA_INFERENCE?.evaluate(natal,{birth,phaladesh:ph,extended:ex}),original=inf?Y.patterns(natal,ph,ex,inf,null)??[]:[],old=original.filter(x=>!x.id.includes('VIPARITA')&&!x.id.startsWith('NEECHA')).map(x=>({id:x.id,title:x.title,participants:x.participants,targets:x.core.length?x.core:x.support,status:x.status,tone:x.constraints.length?'mixed':'supportive',polarity:'supportive'}));
 const yogas=[...expanded.rows,...old],data=opts.kpData??K.kpData(natal,birth),profiles={};if(data&&!data.error&&!data.warning)for(const g of G)try{profiles[g]=K.planetKpProfile(g,data);}catch(_){profiles[g]=null;}
 const events=EVENTS.map(e=>{
  const n=natalContext(natal,e,facts,ph,data,profiles,K),byLord=Object.fromEntries(G.map(g=>[g,periodContext(g,e,facts,profiles)])),cache=new Map(),scores=[];
  for(const w of flat.windows){const key=[w.md,w.ad,w.pd].join('|');if(!cache.has(key)){
    const yc=yogaContext(e,yogas,[w.md,w.ad,w.pd]),parts=[...n.components,...periodComponents('MD',20,byLord[w.md]),...periodComponents('AD',15,byLord[w.ad]),...periodComponents('PD',10,byLord[w.pd]),yc.component],total=combine(parts);
    cache.set(key,{...total,yogaIds:yc.ids,yogaTitles:yc.titles,yoga:yc.component});
   }const x=cache.get(key);scores.push([x.support,x.competing,x.coverage,x.yogaIds,x.yogaTitles,x.yoga.support,x.yoga.compete]);
  }return {...e,natal:n,byLord,scores};
 });
 return {status:flat.gaps.length||events.some(e=>e.scores.some(s=>s[2]<99.99))?'partial':'calculated',at,start,end,offset,reference:F(opts.reference)?opts.reference:Date.now(),name:String(birth?.name??birth?.label??'Selected native'),intervals:flat.windows.map(w=>({index:w.index,start:w.start,end:w.end,md:w.md,ad:w.ad,pd:w.pd,periods:w.periods})),gaps:flat.gaps,events,expanded,coverage:Math.round(100*flat.coveredMs/(end-start)*100)/100,kpReason:data?.error??data?.warning??null};
}
function details(r,index,ids,threshold=60){
 const w=r.intervals[index];if(!w)return null;
 const rows=r.events.filter(e=>ids.includes(e.id)).map(e=>{const z=e.scores[index],yc=component('yoga','Active classical yoga context (max one vote)',10,z[5],z[6],z[4].join('; ')||'No listed match');
 // Display the exact component flags retained at evaluation; no inferred probability.
 return {event:e,w,score:z[0],competing:z[1],coverage:z[2],yogaIds:z[3],yogaTitles:z[4],parts:[...e.natal.components,...periodComponents('MD',20,e.byLord[w.md]),...periodComponents('AD',15,e.byLord[w.ad]),...periodComponents('PD',10,e.byLord[w.pd]),yc],ssl:[e.byLord[w.md],e.byLord[w.ad],e.byLord[w.pd]].map(x=>({planet:x.planet,lord:x.sslLord,route:x.ssl}))};}).sort((a,b)=>(b.score??-1)-(a.score??-1));
 return {w,rows,overlap:rows.filter(x=>x.score!=null&&x.score>=threshold),at:w.start};
}
function indexAt(r,t){let lo=0,hi=r.intervals.length-1;while(lo<=hi){const m=(lo+hi)>>1,w=r.intervals[m];if(t<w.start)hi=m-1;else if(t>=w.end)lo=m+1;else return m;}return -1;}
const csv=r=>{const q=x=>'"'+String(x??'').replace(/^[=+@-]/,m=>"'"+m).replace(/"/g,'""')+'"',lines=[['Event','Start UTC','End exclusive UTC','Age at start (365.25d years)','MD','AD','PD','Support match %','Competing match %','Available weight %','Active yoga screens']];for(const w of r.intervals)for(const e of r.events){const x=e.scores[w.index];lines.push([e.name,new Date(w.start).toISOString(),new Date(w.end).toISOString(),((w.start-r.at)/YEAR).toFixed(4),w.md,w.ad,w.pd,x[0],x[1],x[2],x[4].join('; ')]);}return lines.map(a=>a.map(q).join(',')).join('\r\n');};
const STYLE='.lf-wrap{max-width:100%;overflow:hidden}.lf-toolbar,.lf-controls,.lf-legend{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}.lf-controls label,.lf-legend label{display:flex;align-items:center;gap:5px;font-size:12px}.lf-legend label{padding:5px 9px;border:1px solid var(--la-line,#cbd5e1);border-radius:6px}.lf-toolbar button,.lf-controls button,.lf-controls input,.lf-controls select{color:var(--text,#111827);background:var(--bg2,#fff);border:1px solid var(--la-line,#cbd5e1);border-radius:6px;padding:5px 7px}.lf-dot{width:10px;height:10px;border-radius:50%;display:inline-block}.lf-canvas{width:100%;height:390px;display:block;background:var(--la-bg,#fff);border:1px solid var(--la-line,#cbd5e1);border-radius:8px;touch-action:pan-y}.lf-age{flex:1;min-width:100px}.lf-overlap{padding:10px;border:1px solid var(--la-line,#cbd5e1);border-radius:8px}.lf-meter{display:inline-block;width:72px;height:8px;border-radius:4px;background:#cbd5e1;overflow:hidden;vertical-align:middle;margin-left:5px}.lf-meter i{display:block;height:100%;background:#16a34a}.lf-meter.c i{background:#dc2626}.lf-scroll{overflow:auto}.lf-table{width:100%;min-width:690px;border-collapse:collapse}.lf-table th,.lf-table td{padding:5px;border-bottom:1px solid var(--la-line,#cbd5e1);text-align:left}.lf-table small{display:block}.lf-age-label{font-variant-numeric:tabular-nums;font-weight:bold}';
const INITIAL=['income','career','partnership','gain','loss','routine','promotion','marriage','children','jobchange','property'];
function render(r){if(!r?.intervals?.length)return '<section class="la-report"><h2>Lifetime event evidence</h2><p>'+esc(r?.reason??'No computed Dasha intervals.')+'</p></section>';
 return '<section class="la-report la-phala lf-wrap" data-lifetime><style>'+STYLE+'</style><h2>Lifetime event &amp; life-area graph</h2><p>'+esc(r.name)+' · Age 0–120 (365.25-day Dasha years) · '+esc(fmt(r.start,r.offset))+' – '+esc(fmt(r.end-1,r.offset))+' · UTC offset '+esc(r.offset)+'. Coverage '+r.coverage+'% of Dasha chronology. Percentages are rule-match strength indicators, <b>not event probabilities</b> or money amounts. A high expense score denotes expense-theme linkage, not certain loss.</p>'+
 '<div class="lf-toolbar"><button type="button" data-lf-select="all">Select all</button><button type="button" data-lf-select="none">Clear all</button><button type="button" data-lf-select="core">Life-area graphs</button><button type="button" data-lf-select="events">Event graphs</button><button type="button" data-lf-export>Export all CSV</button></div>'+
 '<div class="lf-legend">'+r.events.map(e=>'<label><input type="checkbox" data-lf-event="'+e.id+'" '+(INITIAL.includes(e.id)?'checked':'')+'><span class="lf-dot" style="background:'+e.color+'"></span>'+esc(e.name)+'</label>').join('')+'</div>'+
 '<div class="lf-controls"><label>From age <input data-lf-from type="number" min="0" max="119.9" step="0.1" value="0" style="width:62px"></label><label>To age <input data-lf-to type="number" min="0.1" max="120" step="0.1" value="120" style="width:62px"></label><button type="button" data-lf-zoom>Apply range</button><button type="button" data-lf-reset>Full lifetime</button><label>Graph <select data-lf-mode><option value="support">Support / activity match</option><option value="competing">Competing evidence</option><option value="both">Both (dashed = competing)</option></select></label><label>Overlap threshold <input data-lf-threshold type="number" min="0" max="100" step="5" value="60" style="width:60px">%</label></div>'+
 '<canvas class="lf-canvas" data-lf-chart width="1000" height="390" role="img" aria-label="Stepped rule-match strength by age for selected event tracks. Use age slider or previous and next Dasha controls for exact data."></canvas><div class="lf-controls"><button type="button" data-lf-prev>Previous PD</button><input type="range" min="0" max="120" step=".01" value="0" class="lf-age" data-lf-age aria-label="Inspect age"><button type="button" data-lf-next>Next PD</button><span class="lf-age-label" data-lf-age-label></span></div><div data-lf-detail></div><details class="la-domain"><summary>Search concurrent selected themes over the viewed age range</summary><div data-lf-overlaps></div></details>'+
 '<details class="la-domain"><summary>Calculation and score limitations</summary><p>For each event route, the app allocates weights: D1 placement 10; dignity/restrictions 5; Bhavat Bhavam 5; D9 and topic divisional chart 10 together; KP cusp 15; MD 20, AD 15 and PD 10 (each split equally among direct placement/ownership, KP star and KP sub); active yoga context 10. Rashi Tulya D9/D10 and SSL are disclosed as context, not extra votes. The graph uses whole-sign D1 and Placidus KP independently.</p><p>For a relevant house set, any core hit scores 0.5 + 0.5 × proportion of core houses hit; support-only scores 0.35. Competing links are displayed separately, not subtracted. Dignity uses own/exalted/moolatrikona support and combustion/debility/unresolved war caution. The yoga contribution is capped at one per route. Missing checks are excluded from the available weight, and scores are blank below 70% coverage. Support and competing strengths are independent; neither is a probability and they need not sum to 100. The overlap threshold only filters the current interval. No age-dependent event assumptions, exact transit scan, annual return, statistical calibration or financial forecasting is applied to this lifetime view.</p><p>Travel, children, promotion, marriage, property and similar tracks describe symbolic associations only. They do not establish that an event occurs, or whether anyone is healthy, fertile or financially secure.</p></details>'+
 '<details class="la-domain"><summary>Expanded natal yogas &amp; combined Phaladesh</summary>'+root.EXPANDED_CLASSICAL_YOGAS?.render(r.expanded)+'</details></section>';
}
const meter=(x,c='')=>F(x)?pct(x)+'<span class="lf-meter '+c+'"><i style="width:'+x+'%"></i></span>':'—';
function overlapWindows(r,ids,threshold,from=0,to=120){
 const selected=r.events.filter(e=>ids.includes(e.id)),lo=r.at+from*YEAR,hi=r.at+to*YEAR;
 return r.intervals.filter(w=>w.end>lo&&w.start<hi).map(w=>({index:w.index,start:Math.max(w.start,lo),end:Math.min(w.end,hi),themes:selected.filter(e=>F(e.scores[w.index]?.[0])&&e.scores[w.index][0]>=threshold).map(e=>({id:e.id,title:e.name,score:e.scores[w.index][0],coverage:e.scores[w.index][2]}))})).filter(w=>w.themes.length>=2);
}
function overlapHTML(r,rows,page){
 const pages=Math.max(1,Math.ceil(rows.length/16)),p=Math.max(0,Math.min(pages-1,page));
 return '<p>'+rows.length+' intervals with at least two selected themes at the threshold. These are correlated rule links, not joint-event probabilities.</p><div class="lf-toolbar"><button type="button" data-lf-over-page="-1" '+(p===0?'disabled':'')+'>Previous</button><span>Page '+(p+1)+' / '+pages+'</span><button type="button" data-lf-over-page="1" '+(p+1===pages?'disabled':'')+'>Next</button></div>'+
 '<div class="lf-scroll"><table class="lf-table"><thead><tr><th>Age / dates</th><th>Concurrent themes</th><th>Inspect</th></tr></thead><tbody>'+rows.slice(p*16,p*16+16).map(w=>'<tr><td>'+((w.start-r.at)/YEAR).toFixed(2)+'–'+((w.end-r.at)/YEAR).toFixed(2)+'<small>'+fmt(w.start,r.offset)+' – '+fmt(w.end,r.offset)+'</small></td><td>'+esc(w.themes.map(x=>x.title+' '+x.score+'%'+(x.coverage<99.99?' (partial)':'')).join(' + '))+'</td><td><button type="button" data-lf-inspect="'+w.index+'">Inspect</button></td></tr>').join('')+'</tbody></table></div>';
}
function detailHTML(r,idx,ids,threshold){
 const d=details(r,idx,ids,threshold);if(!d)return '<p>No Dasha data at this age (coverage gap).</p>';
 const w=d.w,age=((w.start-r.at)/YEAR).toFixed(2),endAge=((w.end-r.at)/YEAR).toFixed(2);
 return '<h3>Selected Dasha interval · age '+age+'–'+endAge+'</h3><p><b>'+esc(w.md+' MD / '+w.ad+' AD / '+w.pd+' PD')+'</b> · '+esc(fmt(w.start,r.offset))+' – '+esc(fmt(w.end,r.offset))+' (end exclusive)</p>'+
 '<div class="lf-overlap"><b>Concurrent selected themes at ≥'+threshold+'% rule match:</b> '+esc(d.overlap.map(x=>x.event.name+' '+x.score+'%'+(x.coverage<99.99?' (partial)':'')).join(' + ')||'None reaches this display threshold.')+'<p>Shared Dasha / natal links are correlated; these are not simultaneous predicted events.</p></div>'+
 '<div class="lf-scroll"><table class="lf-table"><thead><tr><th>Selected track</th><th>Support / activity</th><th>Competing</th><th>Known weight</th><th>Active yoga candidates</th></tr></thead><tbody>'+d.rows.map(x=>'<tr><th><span class="lf-dot" style="background:'+x.event.color+'"></span> '+esc(x.event.name)+'</th><td>'+meter(x.score)+'</td><td>'+meter(x.competing,'c')+'</td><td>'+pct(x.coverage)+'</td><td>'+esc(x.yogaTitles.join('; ')||'None')+'</td></tr>').join('')+'</tbody></table></div>'+
 d.rows.map(x=>'<details class="la-domain"><summary>'+esc(x.event.name)+' · '+pct(x.score)+' evidence · '+pct(x.competing)+' competing</summary><p>Core '+htext(x.event.core)+' · supporting '+htext(x.event.support)+' · competing '+htext(x.event.competing)+'</p><p>D1 lord '+esc(x.event.natal.lord)+'; Bhavat Bhavam H'+x.event.natal.bb+' / '+esc(x.event.natal.bbLord)+'; Rashi Tulya D9 H'+esc(x.event.natal.d9?.tulyaHouse)+'; D10 H'+esc(x.event.natal.d10?.tulyaHouse)+'.</p><div class="lf-scroll"><table class="lf-table"><thead><tr><th>Check</th><th>Weight</th><th>Support points</th><th>Competing points</th><th>Evidence</th></tr></thead><tbody>'+x.parts.map(c=>'<tr><td>'+esc(c.label)+'</td><td>'+c.weight.toFixed(2)+'</td><td>'+ (F(c.support)?(c.support*c.weight).toFixed(2):'—')+'</td><td>'+(F(c.compete)?(c.compete*c.weight).toFixed(2):'—')+'</td><td>'+esc(c.detail)+'</td></tr>').join('')+'</tbody></table></div><p>Active yoga context (10-weight cap): '+esc(x.yogaTitles.join('; ')||'None')+'. SSL context: '+esc(x.ssl.map(z=>z.planet+' → '+(z.lord??'unknown')+'; '+htext(z.route?.core)+' core / '+htext(z.route?.competing)+' competing').join(' · '))+'</p></details>').join('');
}
function draw(canvas,r,ids,mode,from,to,age){
 const c=canvas.getContext('2d');if(!c)return;const rect=canvas.getBoundingClientRect(),w=Math.max(280,Math.floor(rect.width||1000)),h=390,ratio=root.devicePixelRatio||1;if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);}c.setTransform(ratio,0,0,ratio,0,0);
 const x0=45,x1=w-16,y0=20,y1=h-41,xx=a=>x0+(a-from)/(to-from)*(x1-x0),yy=v=>y1-(v/100)*(y1-y0),a0=(r.at+from*YEAR),a1=(r.at+to*YEAR);
 const css=typeof root.getComputedStyle==='function'?root.getComputedStyle(canvas):null,fg=css?.color||'#334155';
 c.clearRect(0,0,w,h);c.font='11px system-ui';c.textAlign='right';c.strokeStyle='#94a3b855';c.fillStyle=fg;
 for(let v=0;v<=100;v+=25){const y=yy(v);c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke();c.fillText(v+'%',x0-5,y+4);}
 c.textAlign='center';const span=to-from,step=span>80?20:span>40?10:span>20?5:span>8?2:span>2?1:.5;
 for(let a=Math.ceil(from/step)*step;a<=to+.0001;a+=step){const x=xx(a);c.beginPath();c.moveTo(x,y0);c.lineTo(x,y1);c.stroke();c.fillText(Number(a.toFixed(1)),x,y1+16);}
 c.fillText('Age · 365.25-day years',(x0+x1)/2,h-7);
 c.save();c.beginPath();c.rect(x0,y0,x1-x0,y1-y0);c.clip();
 for(const gap of r.gaps){const l=Math.max(from,(gap.start-r.at)/YEAR),z=Math.min(to,(gap.end-r.at)/YEAR);if(l<z){c.fillStyle='#94a3b833';c.fillRect(xx(l),y0,xx(z)-xx(l),y1-y0);}}
 for(const e of r.events.filter(e=>ids.includes(e.id)))for(const col of mode==='both'?[0,1]:mode==='competing'?[1]:[0]){
  c.strokeStyle=e.color;c.lineWidth=col===1?1.6:2;c.setLineDash(col===1?[5,4]:[]);c.beginPath();let prev=null,prevEnd=null;
  for(const p of r.intervals){if(p.end<=a0||p.start>=a1)continue;const v=e.scores[p.index]?.[col];if(!F(v)){prev=null;prevEnd=null;continue;}const l=xx(Math.max(from,(p.start-r.at)/YEAR)),rr=xx(Math.min(to,(p.end-r.at)/YEAR)),y=yy(v);
   if(prev==null||p.start!==prevEnd)c.moveTo(l,y);else c.lineTo(l,y);c.lineTo(rr,y);prev=v;prevEnd=p.end;
  }c.stroke();
 }
 c.setLineDash([3,3]);c.strokeStyle=fg;c.lineWidth=1.3;if(age>=from&&age<=to){c.beginPath();c.moveTo(xx(age),y0);c.lineTo(xx(age),y1);c.stroke();}c.restore();c.setLineDash([]);
 return {left:x0,right:x1,width:w,from,to};
}
function bind(container,r,current=()=>true){
 const host=container.querySelector('[data-lifetime]');if(!host||!r?.intervals?.length)return null;
 const q=s=>host.querySelector(s),boxes=[...host.querySelectorAll('[data-lf-event]')],canvas=q('[data-lf-chart]'),slider=q('[data-lf-age]'),target=q('[data-lf-detail]'),label=q('[data-lf-age-label]'),fromInput=q('[data-lf-from]'),toInput=q('[data-lf-to]'),mode=q('[data-lf-mode]'),thresholdInput=q('[data-lf-threshold]'),overlaps=q('[data-lf-overlaps]');
 if(!canvas||!slider||!target)return null;
 let from=0,to=120,age=Math.max(0,Math.min(120-1e-7,(r.reference-r.at)/YEAR)),idx=indexAt(r,Math.min(r.end-1,Math.max(r.start,Math.floor(r.at+age*YEAR)))),layout=null,overPage=0,overRows=[];
 const alive=()=>current()&&container.contains(host),ids=()=>boxes.filter(x=>x.checked).map(x=>x.dataset.lfEvent),threshold=()=>{const x=Number(thresholdInput.value);return F(x)?Math.max(0,Math.min(100,x)):60;};
 function refreshOverlap(reset=true){if(!alive()||!overlaps)return;if(reset){overRows=overlapWindows(r,ids(),threshold(),from,to);overPage=0;}overPage=Math.max(0,Math.min(Math.max(0,Math.ceil(overRows.length/16)-1),overPage));overlaps.innerHTML=overlapHTML(r,overRows,overPage);}
 function update(rebuild=true){if(!alive())return;slider.min=String(from);slider.max=String(to);slider.value=String(age);label.textContent='Age '+age.toFixed(2)+' · '+fmt(Math.min(r.end-1,r.at+age*YEAR),r.offset);layout=draw(canvas,r,ids(),mode.value,from,to,age);if(rebuild)target.innerHTML=detailHTML(r,idx,ids(),threshold());}
 function choose(a){const prev=idx;age=Math.max(from,Math.min(to,Math.min(120-1e-7,a)));idx=indexAt(r,Math.max(r.start,Math.min(r.end-1,Math.floor(r.at+age*YEAR))));update(idx!==prev);}
 function period(delta){const id=idx<0?0:Math.max(0,Math.min(r.intervals.length-1,idx+delta)),w=r.intervals[id];let changed=false;const a=((w.start+w.end)/2-r.at)/YEAR;if(a<from||a>to){const span=to-from;from=Math.max(0,Math.min(120-span,a-span/2));to=from+span;fromInput.value=from.toFixed(2);toInput.value=to.toFixed(2);changed=true;}choose(a);if(changed)refreshOverlap();}
 boxes.forEach(b=>b.addEventListener('change',()=>{update();refreshOverlap();}));slider.addEventListener('input',()=>choose(Number(slider.value)));mode.addEventListener('change',()=>update(false));thresholdInput.addEventListener('change',()=>{update();refreshOverlap();});
 canvas.addEventListener('click',e=>{if(!layout)return;const x=e.clientX-canvas.getBoundingClientRect().left;choose(from+(to-from)*Math.max(0,Math.min(1,(x-layout.left)/(layout.right-layout.left))));});
 host.addEventListener('click',e=>{if(!alive())return;const b=e.target.closest?.('button');if(!b)return;const d=b.dataset;
  if(d.lfSelect){boxes.forEach((z,i)=>{z.checked=d.lfSelect==='all'||d.lfSelect==='core'&&i<6||d.lfSelect==='events'&&i>=6;});update();refreshOverlap();}
  else if(Object.hasOwn(d,'lfOverPage')){overPage+=Number(d.lfOverPage);refreshOverlap(false);}
  else if(Object.hasOwn(d,'lfInspect')){const z=r.intervals[Number(d.lfInspect)];if(z){const a=Math.max(from,(z.start-r.at)/YEAR),b=Math.min(to,(z.end-r.at)/YEAR);choose((a+b)/2);}}
  else if(Object.hasOwn(d,'lfPrev'))period(-1);else if(Object.hasOwn(d,'lfNext'))period(1);
  else if(Object.hasOwn(d,'lfZoom')){const a=Number(fromInput.value),z=Number(toInput.value);if(F(a)&&F(z)&&a>=0&&z<=120&&z-a>=.1){from=a;to=z;choose(Math.max(from,Math.min(to,age)));refreshOverlap();}else{label.textContent='Enter a valid age range (0–120; minimum 0.1 year).';}}
  else if(Object.hasOwn(d,'lfReset')){from=0;to=120;fromInput.value='0';toInput.value='120';update();refreshOverlap();}
  else if(Object.hasOwn(d,'lfExport')){const url=URL.createObjectURL(new Blob([csv(r)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='lifetime_event_evidence.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 });
 const ro=typeof root.ResizeObserver==='function'?new root.ResizeObserver(()=>{if(alive())update(false);else ro.disconnect();}):null;ro?.observe(canvas);
 update();refreshOverlap();return {update,choose,period,getState:()=>({from,to,age,idx,ids:ids()})};
}
root.LIFETIME_EVENT_GRAPH=Object.freeze({evaluate,render,bind,draw,details,detailHTML,overlapWindows,overlapHTML,indexAt,combine,route,periodContext,periodComponents,csv,EVENTS,YEAR});if(typeof module!=='undefined'&&module.exports)module.exports=root.LIFETIME_EVENT_GRAPH;
})(typeof window!=='undefined'?window:globalThis);
