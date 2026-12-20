/* Agent38: occupation, enterprise, advisory and professional-growth evidence.
 * Uses the selected sidereal natal chart; no duplicate ephemeris or fabricated SAV.
 * Conditions adapted from @prisri/jyotish v1.1.15 under ISC (see docs/third-party).
 */
(function(root){
'use strict';
const G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],C=G.slice(0,7),S=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'],F=Number.isFinite,H=[1,2,3,4,6,7,9,10,11,12],L=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'],mod=(x,n)=>((x%n)+n)%n,uniq=a=>[...new Set(a)],finHouse=h=>Number.isInteger(h)&&h>=1&&h<=12;
const DOM={employment:'Employment / operations',enterprise:'Enterprise / business',consulting:'Consulting / specialist',growth:'Professional growth'},TN={supportive:'Supportive',challenging:'Challenging',mixed:'Mixed',neutral:'Neutral',undetermined:'Incomplete'};
const THEMES={1:'Self-direction',2:'Resources / communication',3:'Initiative / skills',4:'Office / premises',6:'Service / staff / routines',7:'Clients / contracts',9:'Mentors / principles',10:'Profession / responsibilities',11:'Networks / objectives',12:'Expenditure / closure'};
const ACT=[['Staff, recruitment & work systems',[6,10,11],6],['Office premises & organizational base',[4,10,12],null],['New clients & agreements',[3,7,10,11],8],['Professional projects & delivery',[3,6,10],11],['Mentor, training & advisory support',[9,10,11],null],['Receivables & resource administration',[2,6,11],12],['Independent business development',[3,7,10,11],8],['Service role & professional responsibilities',[6,10,11],6]];
const ROLE={Sun:'Leadership, administration and public accountability',Moon:'Public-facing coordination, hospitality and responsive services',Mars:'Engineering, construction, technical execution and project delivery',Mercury:'Design documentation, analysis, trade and communication',Jupiter:'Consultancy, teaching, strategic planning and institutional work',Venus:'Architecture, aesthetics, design and creative industries',Saturn:'Structures, infrastructure, organization and long-duration projects',Rahu:'Technology, unconventional methods and unfamiliar markets',Ketu:'Research, focused specialist work and review'};
const AS={Sun:[7],Moon:[7],Mars:[4,7,8],Mercury:[7],Jupiter:[5,7,9],Venus:[7],Saturn:[3,7,10],Rahu:[],Ketu:[]};
const esc=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),ls=a=>a?.length?a.join(', '):'—',hs=a=>ls(a?.map(x=>'H'+x)),h=x=>finHouse(x)?'H'+x:'—';
const grade=(p,n,u)=>u?'undetermined':p&&n?'mixed':p?'supportive':n?'challenging':'neutral';
const badge=(tone,label)=>'<span class="la-badge" data-la-tone="'+(Object.hasOwn(TN,tone)?tone:'undetermined')+'">'+esc(label??TN[tone]??'Incomplete')+'</span>';
const table=(headers,rows,label)=>'<div class="la-scroll" role="region" aria-label="'+esc(label)+'" tabindex="0"><table class="la-table"><thead><tr>'+headers.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((x,i)=>i===0?'<th scope="row">'+x+'</th>':'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const det=(title,html)=>'<details class="la-domain"><summary><b>'+esc(title)+'</b></summary><div class="la-domain-body">'+html+'</div></details>';
const bht=x=>finHouse(x)?mod(2*x-2,12)+1:null;
const date=(x,offset)=>F(x)&&F(offset)?new Date(x+offset*3600000).toISOString().slice(0,16).replace('T',' '):'—';
const dTone=d=>['Own sign','Exalted'].includes(d)?'supportive':d==='Debilitated'?'challenging':d==='Other sign'?'neutral':'undetermined';
function charts(natal,norm){
 const X=root.PHALADESH_EXTENDED,out={};
 for(const d of [1,3,9,10]){
  const asc=d===1?norm.chart.ascSign-1:X?.varga(natal?.asc?.sid,d),planets={};
  for(const g of G){const s=d===1?(norm.planets[g].sign==null?null:norm.planets[g].sign-1):X?.varga(natal?.planets?.[g]?.sid,d);if(Number.isInteger(s)&&s>=0&&s<12)planets[g]={sign:s};}
  out[d]={div:d,asc:Number.isInteger(asc)?asc:null,planets,ready:Number.isInteger(asc)&&G.every(g=>planets[g]),status:Number.isInteger(asc)&&G.every(g=>planets[g])?'calculated':Number.isInteger(asc)?'partial':'unavailable'};
 }
 return out;
}
function hitAny(chart,h,keys){
 if(!Number.isInteger(chart.asc))return null;
 const s=mod(chart.asc+h-1,12),test=g=>chart.planets[g]?chart.planets[g].sign===s:null;
 const a=keys.map(test);return a.includes(true)?true:a.includes(null)?null:false;
}
function contact(chart,h,keys){
 if(!Number.isInteger(chart.asc))return null;
 const sign=mod(chart.asc+h-1,12),a=keys.map(g=>L[sign]===g?true:chart.planets[g]?(chart.planets[g].sign===sign||AS[g].some(o=>mod(chart.planets[g].sign+o-1,12)===sign)):null);
 return a.includes(true)?true:a.includes(null)?null:false;
}
function extract(natal,options){
 const n=root.SHASTRA_CHART_FACTS?.normalize(natal,options);
 if(!n||n.status==='unavailable')return {status:'unavailable',reason:n?.reason||'Selected sidereal D1 unavailable'};
 const N=root.NATAL_HOUSE_SYNTHESIS;if(!N)return {status:'unavailable',reason:'House evidence module unavailable'};
 const c=charts(natal,n),{combined,phaladesh:ph}=options;
 // Validated SAV by RASHI (0..11), never default 28; convert to D1 houses.
 const raw=combined?.ashtakvarga?.sav,validSAV=Array.isArray(raw)&&raw.length===12&&raw.every(v=>Number.isInteger(v)&&v>=0&&v<=56)&&raw.reduce((s,v)=>s+v,0)===337;
 const byHouse=Object.fromEntries(Array.from({length:12},(_,i)=>[i+1,validSAV?raw[mod(c[1].asc+i,12)]:null])),val=i=>byHouse[i],threshold=(i,fn)=>val(i)==null?null:fn(val(i)),balance=validSAV?val(7)-val(6):null;
 const facts={sav:{byHouse,enterpriseAdvantage:balance==null?null:balance>3,employmentAdvantage:balance==null?null:balance< -3,high3:threshold(3,x=>x>=30),high10:threshold(10,x=>x>=32),mid10:threshold(10,x=>x>=28&&x<32),low10:threshold(10,x=>x<25),balance,networkExpenseDifference:validSAV?val(11)-val(12):null},jaimini:{amk:C.includes(combined?.jaimini?.amk)?combined.jaimini.amk:null}};
 for(const d of [1,3,9,10]){
  const q=c[d];facts['d'+d]={consultLink10:contact(q,10,['Mercury','Jupiter'])};
  for(const i of Array.from({length:12},(_,i)=>i+1)){const v=N.houseEvidence(q,i),dignity=v.dignity==='Undetermined'?null:v.dignity;
   facts['d'+d]['h'+i]={...v,dignity,sunMars:hitAny(q,i,['Sun','Mars']),mercRahu:hitAny(q,i,['Mercury','Rahu']),jupiter:hitAny(q,i,['Jupiter']),marsRahu:hitAny(q,i,['Mars','Rahu'])};}
 }
 const l10=facts.d1.h10.lord,n9=c[9].planets[l10]?.sign;
 const d9N=N.dignity(l10,n9);facts.d9.d1Lord10Dignity=d9N==='Undetermined'?null:d9N;
 const layers=[1,3,9,10].map(d=>({name:'D'+d+' own Lagna',chart:c[d]})).concat([9,10].map(d=>({name:'Rashi Tulya D'+d,chart:{...c[d],asc:c[1].asc,ready:c[d].ready&&Number.isInteger(c[1].asc)},overlay:true})));
 const cross=layers.map(({name,chart,overlay})=>({name,overlay:!!overlay,asc:Number.isInteger(chart.asc)?S[chart.asc]:null,status:chart.ready?'calculated':chart.status,houses:[3,6,7,10,11].map(i=>{const m=N.houseEvidence(chart,i),b=N.houseEvidence(chart,bht(i));return {house:i,primary:m,bhavat:b,tone:!chart.ready?'undetermined':grade([m,b].some(x=>dTone(x.dignity)==='supportive'),[m,b].some(x=>dTone(x.dignity)==='challenging'),[m,b].some(x=>dTone(x.dignity)==='undetermined'))};})}));
 const directions=G.map(g=>{
  const routes=[];for(const [d,i] of [[1,10],[10,10]]){const ch=c[d],row=facts['d'+d].h10;if(ch.planets[g]&&row.occupants.includes(g))routes.push('D'+d+' H10 occupation');if(row.lord===g)routes.push('D'+d+' H10 lord');if(row.aspects.includes(g))routes.push('D'+d+' full aspect H10');}
  if(facts.jaimini.amk===g)routes.push('Seven-graha AmK');
  return {planet:g,theme:ROLE[g],routes};
 }).filter(x=>x.routes.length);
 const arudha=(()=>{try{if(!root.JYOTISH_SHARED_ENGINE||!C.every(g=>F(natal?.planets?.[g]?.sid)))return null;const p=Object.fromEntries(G.filter(g=>F(natal.planets[g]?.sid)).map(g=>[g,{...natal.planets[g],sn:c[1].planets[g].sign,deg:mod(natal.planets[g].sid,30)}]));return root.JYOTISH_SHARED_ENGINE.arudhaPada(10,c[1].asc,p);}catch{return null;}})();
 const r10=ph?.records?.[l10],strength=combined?.planets?.find(p=>p.planet===l10);
 const condition=l10?{lord:l10,d1: r10?.dignity?.label??facts.d1.h10.dignity,combust:r10?.combust?.label??null,avastha:r10?.placement?.avastha??null,sapt:strength?.sapt?.total??null,sthana:strength?.sth??null,fullShadbala:null}:null;
 return {status:n.status,normalization:n,charts:c,facts,layers:cross,directions,arudha,condition,savStatus:validSAV?'calculated':'unavailable'};
}
function evaluate(natal,opts={}){
 const model=extract(natal,opts);if(model.status==='unavailable')return model;
 const registry=opts.registry??root.CAREER_RULES,engine=root.SHASTRA_INFERENCE;
 if(!engine||!registry)return {status:'unavailable',reason:'Career rule registry or evaluator unavailable'};
 engine.validate(registry);
 const rows=registry.rules.map(r=>{if(!Object.hasOwn(DOM,r.domain)||typeof r.group!=='string')throw Error('Invalid career rule group');const trace=[],result=engine.check(r.condition,model.facts,trace);return {...r,sourceInfo:registry.sources[r.source],status:result===true?'matched':result===false?'unmatched':'incomplete',trace,effective:0};});
 const domains=Object.keys(DOM).map(id=>{
  const selected=rows.filter(r=>r.domain===id),groups=uniq(selected.map(r=>r.group)),groupRows=groups.map(g=>{
   const rr=selected.filter(r=>r.group===g),m=rr.filter(r=>r.status==='matched'),partial=rr.some(r=>r.status==='incomplete');
   // Within a group, retain strongest supportive and strongest challenging rule, never sum overlapping variants.
   const pos=m.filter(r=>r.weight>0).sort((a,b)=>b.weight-a.weight)[0],neg=m.filter(r=>r.weight<0).sort((a,b)=>a.weight-b.weight)[0];
   if(pos)pos.effective=pos.weight;if(neg)neg.effective=neg.weight;
   return {group:g,positive:pos?.weight??0,negative:neg?.weight??0,complete:!partial,matched:m.map(r=>r.id)};
  });
  const positive=groupRows.reduce((s,r)=>s+r.positive,0),negative=groupRows.reduce((s,r)=>s+r.negative,0),incomplete=groupRows.filter(r=>!r.complete).length;
  return {id,title:DOM[id],positive,negative,net:positive+negative,groups:groupRows.length,incomplete,tone:grade(positive,negative,incomplete),matched:selected.filter(r=>r.status==='matched').length,groupRows};
 });
 const reference=opts.reference,end=opts.end,offset=F(opts.offset)?opts.offset:F(opts.kp?.offset)?opts.kp.offset:0;
 const kp=opts.kp,events=[6,8,11,12].map(id=>({id,event:kp?.events?.find(e=>e.id===id)})).map(({id,event})=>({id,name:event?.name??({6:'Service and work routine',8:'Business and clients',11:'Career and professional role',12:'Networks and fulfilment'}[id]),status:event?.timing?.status??'undetermined',promise:event?.promise??null,timing:event?.timing??null,windows:(event?.windows??[]).filter(w=>F(w.start)&&F(w.end)&&F(reference)&&F(end)&&w.start>=reference&&w.end<=end&&w.end>w.start),mdWindows:(event?.mdWindows??[]).filter(w=>F(w.start)&&F(w.end)&&F(reference)&&F(end)&&w.start>=reference&&w.end<=end&&w.end>w.start)}));
 const active=(opts.dasha?.length?opts.dasha:kp?.periods?.map(x=>({level:x.level,...x.period}))??[]).filter(x=>F(reference)&&F(x.start)&&F(x.end)&&x.start<=reference&&reference<x.end).map(x=>{
  const p=model.normalization.planets[x.lord],q=opts.combined?.periods?.find(z=>z.level===x.level&&z.lord===x.lord),occupation=p?.house??null,owned=p?.owners??[],direct=uniq([occupation,...owned].filter(finHouse)),links=uniq([...direct,...(q?.links??[])].filter(finHouse)).sort((a,b)=>a-b);
  return {...x,occupation,owned,direct,links,professional:links.filter(i=>[3,6,7,9,10,11].includes(i))};
 });
 const activities=ACT.map(([name,houses,kpId])=>({name,houses,kpId,houseEvidence:houses.map(i=>({house:i,lord:model.facts.d1['h'+i].lord,dignity:model.facts.d1['h'+i].dignity,sav:model.facts.sav.byHouse[i]})),active:active.map(x=>({level:x.level,lord:x.lord,direct:x.direct.filter(i=>houses.includes(i)),extended:x.links.filter(i=>houses.includes(i)&&!x.direct.includes(i))})).filter(x=>x.direct.length||x.extended.length),kpContext:kpId?events.find(e=>e.id===kpId)?.status??'undetermined':null}));
 const transits=(opts.combined?.gochara??[]).filter(z=>[3,6,7,9,10,11].includes(z.natalHouse)||active.some(x=>x.lord===z.planet)).map(z=>({planet:z.planet,house:z.natalHouse,moonHouse:z.house,tone:z.tone,bav:z.bav,sav:z.sav}));
 return {status:model.status==='calculated'&&domains.every(d=>!d.incomplete)&&events.every(e=>e.status!=='undetermined')?'calculated':'partial',version:registry.version,model,domains,rows,reference,end,offset,events,active,activities,transits,kpStatus:kp?.status??'unavailable',counts:{total:rows.length,matched:rows.filter(r=>r.status==='matched').length,incomplete:rows.filter(r=>r.status==='incomplete').length,unmatched:rows.filter(r=>r.status==='unmatched').length}};
}
function render(r){
 if(!r?.domains)return '<section class="la-report"><h2>Career, business and professional growth</h2><p>'+esc(r?.reason||'Calculation unavailable')+'</p></section>';
 const m=r.model,f=m.facts;
 const houseRow=i=>{const q=f.d1['h'+i],b=f.d1['h'+bht(i)];return [esc(h(i)+' · '+THEMES[i]),esc(q.signName),esc(q.lord)+' / '+esc(h(q.lordHouse)),badge(dTone(q.dignity),q.dignity),esc(ls(q.occupants)),esc(ls(q.aspects)),esc(f.sav.byHouse[i]),esc(h(bht(i))+' · '+b.lord+' / '+h(b.lordHouse))];};
 const scoreTable=table(['Work theme','Support','Challenge','Matched','Unknown groups','Evidence'],r.domains.map(d=>[esc(d.title),'+'+d.positive,String(d.negative),String(d.matched),d.incomplete+' / '+d.groups,badge(d.tone)]),'Professional evidence summary');
 const ruleTable=table(['Rule / origin','Condition trace','Status','Units'],r.rows.map(x=>[esc(x.title)+'<span class="la-subline">'+esc(x.id+' · '+x.sourceInfo.label)+'</span>',x.trace.map(t=>esc(t.fact+' = '+JSON.stringify(t.actual)+' · '+t.op+' '+JSON.stringify(t.expected))+' '+badge(t.result===null?'undetermined':t.result?'supportive':'neutral',t.result===null?'Unknown':t.result?'Match':'No match')).join('<br>'),badge(x.status==='incomplete'?'undetermined':x.effective>0?'supportive':x.effective<0?'challenging':'neutral',x.status),esc(x.effective)]),'Rule audit');
 const cross=table(['Chart reference','House','Lord / placement','Dignity','Bhavat Bhavam','Comparison'],m.layers.flatMap(l=>l.houses.map(x=>[esc(l.name+' · '+(l.asc??'—')),esc(h(x.house)),esc(x.primary.lord)+' / '+esc(h(x.primary.lordHouse)),badge(dTone(x.primary.dignity),x.primary.dignity),esc(h(x.bhavat.house)+' · '+x.bhavat.lord+' / '+h(x.bhavat.lordHouse))+' '+badge(dTone(x.bhavat.dignity),x.bhavat.dignity),badge(x.tone)])),'Divisional career cross-check');
 const p=m.condition,cond=p?'<p><b>Career lord '+esc(p.lord)+':</b> '+esc(p.d1)+' · '+esc(p.combust)+' · '+esc(p.avastha)+' · Saptavarga Vimsopaka '+esc(F(p.sapt)?p.sapt.toFixed(2):null)+' / 20 · partial Sthana '+esc(F(p.sthana)?p.sthana.toFixed(2):null)+'. Complete Shadbala is unavailable.</p>':'';
 const activityTable=table(['Activity / houses','Natal lords · dignity · SAV','Current period links','Related broad KP screen'],r.activities.map(a=>[esc(a.name)+'<span class="la-subline">'+esc(hs(a.houses))+'</span>',a.houseEvidence.map(x=>esc(h(x.house)+' '+x.lord+' · '+(x.dignity??'Unknown')+' · SAV '+(x.sav??'—'))).join('<br>'),a.active.length?a.active.map(x=>esc(x.level+' '+x.lord+' · direct '+hs(x.direct)+' · additional '+hs(x.extended))).join('<br>'):'No recorded period link',a.kpContext?badge(a.kpContext):'No specific KP rule']),'Professional activity evidence');
 const timing=r.events.map(e=>{const c=e.promise?.cusp,t=e.timing;return det(e.name+' · '+(TN[e.status]??'Incomplete'),'<p>'+badge(e.promise?.status??'undetermined',e.promise?.matched?'Natal KP promise matched':e.promise?.status==='undetermined'||!e.promise?'KP promise incomplete':'Configured promise not matched')+' '+badge(e.status)+'</p>'+
 (c?'<p><b>Cusp H'+esc(c.house)+':</b> Star '+esc(c.nakLord)+' · '+esc(hs(e.promise.starHouses))+'; Sub '+esc(c.subLord)+' · '+esc(hs(e.promise.subHouses))+'; SSL '+esc(c.subSubLord)+' · '+esc(hs(e.promise.sslHouses))+'</p>':'<p>KP cusp unavailable.</p>')+
 (t?.levels?.length?table(['Period','Start / end','Nakshatra lord / houses','Sub lord / houses','SSL / houses','Check'],t.levels.map(z=>[esc(z.level+' '+z.period.lord),esc(date(z.period.start,r.offset))+'<br>'+esc(date(z.period.end,r.offset)),esc(z.profile?.star)+' · '+esc(hs(z.profile?.starHouses)),esc(z.profile?.sub)+' · '+esc(hs(z.profile?.subHouses)),esc(z.profile?.ssl)+' · '+esc(hs(z.profile?.sslHouses)),badge(z.check.status)]),'Current KP period evidence'):'<p>Active KP timing unavailable.</p>')+
 '<h4>Compatible Mahadasha windows</h4>'+(e.mdWindows.length?table(['MD lord','Start inclusive','End exclusive','Star / Sub / SSL houses','Result'],e.mdWindows.map(w=>[esc(w.lord),esc(date(w.start,r.offset)),esc(date(w.end,r.offset)),esc(hs(w.starHouses)+' / '+hs(w.subHouses)+' / '+hs(w.sslHouses)),badge(w.status)]),'Compatible MD windows'):'<p>No compatible Mahadasha interval returned in range.</p>')+
 '<h4>Candidate MD / AD / PD windows</h4>'+(e.windows.length?table(['Lords','Start inclusive','End exclusive','Core / support / competing','Result'],e.windows.map(w=>[esc(w.md+' / '+w.ad+' / '+w.pd),esc(date(w.start,r.offset)),esc(date(w.end,r.offset)),esc(hs(w.core)+' / '+hs(w.support)+' / '+hs(w.competing)),badge(w.status)]),'KP candidate windows'):'<p>No matching window returned in the selected range (or KP data incomplete). This does not rule out events.</p>'));}).join('');
 return '<section class="la-report la-career"><h2>Career, business and professional growth</h2><p>Traditional evidence, not a prediction of earnings, promotions, hiring success or a recommendation to change jobs. Each score is an app-defined sum of grouped support or challenge units; domains have different rule counts and are not directly comparable probabilities.</p>'+scoreTable+
 '<p><b>Rule audit:</b> '+r.counts.total+' entries · '+r.counts.matched+' matched · '+r.counts.incomplete+' incomplete · '+r.counts.unmatched+' unmatched. SAV H7 − H6: '+esc(f.sav.balance)+' bindus; H11 − H12: '+esc(f.sav.networkExpenseDifference)+' bindus (context only, not actual income or expenditure). '+(r.model.savStatus==='unavailable'?'Validated SAV not available; no default score inserted.':'Actual 337-bindu SAV, indexed from D1 Lagna.')+'</p>'+
 '<h3>H10 and related natal houses</h3>'+cond+table(['House / theme','Sign','Lord / placement','Dignity','Occupants','Full aspects','SAV','Bhavat Bhavam'],H.map(houseRow),'D1 career house evidence')+
 '<h3>Professional field motifs</h3><p>Amatyakaraka: '+esc(f.jaimini.amk)+' (seven-graha convention). A10: '+esc(m.arudha?.status==='calculated'&&Number.isInteger(m.arudha.sign)?S[m.arudha.sign]:null)+'. Field motifs below are not suitability guarantees.</p>'+table(['Planet','Traditional role motif','Actual connection'],m.directions.map(x=>[esc(x.planet),esc(x.theme),esc(ls(x.routes))]),'Professional field connections')+
 det('D1 / D3 / D9 / D10 · Bhavat Bhavam and Rashi Tulya',cross+'<p>Tulya overlays use D1 Lagna; divisional charts use their own Lagna. These are related views, not independent statistical validation.</p>')+
 '<h3>Selected date and range</h3><p>'+esc(date(r.reference,r.offset))+' to '+esc(date(r.end,r.offset))+' · natal profile UTC offset '+esc(r.offset)+'. Exact existing Vimshottari boundary instants, displayed to minute precision. Natal evidence is not reweighted by current timing.</p>'+
 (r.active.length?table(['Level / lord','Start / end','Occupation / ownership','Additional house links','Professional links'],r.active.map(x=>[esc(x.level+' '+x.lord),esc(date(x.start,r.offset))+'<br>'+esc(date(x.end,r.offset)),esc(h(x.occupation)+' / '+hs(x.owned)),esc(hs(x.links)),esc(hs(x.professional))]),'Dasha connection evidence'):'<p>No active selected-date Dasha available.</p>')+
 '<h3>Business activity signals</h3><p>House links indicate symbolic themes only. Broad KP screens are not event-specific hiring, lease, collection or mentor forecasts.</p>'+activityTable+timing+det('Gochara context · active lords and professional houses',r.transits.length?table(['Planet','Natal house','Moon house','Existing transit tone','BAV / SAV'],r.transits.map(z=>[esc(z.planet),esc(h(z.house)),esc(h(z.moonHouse)),badge(z.tone),esc(z.bav)+' / '+esc(z.sav)]),'Transit context'):'<p>Selected-instant transit positions unavailable.</p>')+det('All career rules · sources, conditions and weights',ruleTable)+'</section>';
}
root.CAREER_PROFILE=Object.freeze({evaluate,render,extract});
if(typeof module!=='undefined'&&module.exports)module.exports=root.CAREER_PROFILE;
})(typeof window!=='undefined'?window:globalThis);
