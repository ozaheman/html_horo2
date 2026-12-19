/* Agent 29: natal house-by-house synthesis. The D9/D10 sign overlays use
   natal D1 Lagna, not the independent divisional Lagna. Rule-based symbolic
   evidence only; no outcome probability, diagnosis, injury or financial forecast. */
(function(root){
'use strict';
const G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const LORD=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'],EX={Sun:0,Moon:1,Mars:9,Mercury:5,Jupiter:3,Venus:11,Saturn:6},AS={Sun:[7],Moon:[7],Mars:[4,7,8],Mercury:[7],Jupiter:[5,7,9],Venus:[7],Saturn:[3,7,10],Rahu:[],Ketu:[]};
const mod=(n,d=12)=>(n%d+d)%d,valid=n=>typeof n==='number'&&Number.isFinite(n),num=n=>typeof n==='number'||typeof n==='string'&&n.trim()!==''?Number(n):NaN,sign=n=>Math.floor(mod(n,360)/30);
const bb=h=>Number.isInteger(h)&&h>=1&&h<=12?mod(2*(h-1))+1:null;
const uniq=a=>[...new Set(a)],hFrom=(s,a)=>mod(s-a)+1;
const topics=[
 ['Physical appearance, Nature and profession',[['Physical appearance',['Sun','Moon'],[]],['Nature',['Moon','Mercury'],[[27,1]]],['Profession',['Sun','Saturn','Mercury'],[[10,10]]]]],
 ['Wealth, family, eyes and speech',[['Wealth',['Jupiter','Mercury'],[[2,2]]],['Family',['Moon','Jupiter'],[[12,2]]],['Eyes',['Sun','Moon'],[]],['Speech',['Mercury'],[]]]],
 ['Courage, mental strength and short journeys',[['Courage',['Mars'],[[3,3],[27,3]]],['Mental strength',['Moon','Mars'],[[27,1]]],['Short journeys',['Mercury'],[[3,3]]]]],
 ['Mother, vehicles and property',[['Mother',['Moon'],[[12,4]]],['Vehicles',['Venus'],[[16,4]]],['Property',['Mars','Moon'],[[4,4]]]]],
 ['Children, talent and love',[['Children',['Jupiter'],[[7,5]]],['Talent',['Mercury','Venus'],[[24,5]]],['Love',['Venus'],[[9,5]]]]],
 ['Enemies, disease and uncle',[['Enemies',['Mars','Saturn'],[]],['Disease (traditional topic only)',['Sun','Saturn'],[]],['Uncle',['Mercury'],[[12,6]]]]],
 ['Marriage, married life and domestic happiness',[['Marriage',['Venus','Jupiter'],[[9,7]]],['Married life',['Venus','Moon'],[[9,7]]],['Domestic happiness',['Moon','Venus'],[[4,4],[9,4]]],['Business and partnerships',['Mercury','Jupiter','Venus'],[[10,7],[10,10],[3,3],[2,2]]]]],
 ['Dowry, insurance and accidents',[['Dowry (historical topic only)',['Venus'],[[9,8]]],['Insurance',['Saturn','Jupiter'],[[2,8]]],['Accidents (traditional topic only)',['Mars','Saturn'],[]]]],
 ['Religion, philosophy and distant travels',[['Religion',['Jupiter'],[[20,9]]],['Philosophy',['Jupiter','Mercury'],[[24,9],[20,9]]],['Distant travels',['Jupiter','Rahu'],[]]]],
 ['Father, honour, trade and respect',[['Father',['Sun'],[[12,9]]],['Honour',['Sun','Jupiter'],[[10,10]]],['Trade',['Mercury','Venus'],[[10,7],[2,2],[3,3]]],['Respect',['Sun','Saturn'],[[10,10]]]]],
 ['Ambitions, aspirations and fulfilments',[['Ambitions',['Saturn','Sun'],[[10,11]]],['Aspirations',['Jupiter'],[[10,11]]],['Fulfilments',['Jupiter','Mercury'],[[2,11]]]]],
 ['Miseries, sufferings and losses',[['Miseries (traditional topic only)',['Saturn'],[]],['Sufferings (traditional topic only)',['Saturn','Ketu'],[]],['Losses / expenditure',['Saturn','Ketu'],[[2,12]]]]]
].map(([title,sub],i)=>({house:i+1,title,topics:sub.map(([name,karakas,additional])=>({name,karakas,additional}))}));
const constrained=new Set(['Eyes','Disease (traditional topic only)','Dowry (historical topic only)','Accidents (traditional topic only)','Miseries (traditional topic only)','Sufferings (traditional topic only)']);
function read(p){
 if(typeof p==='number'&&valid(p))return {sign:sign(p),lon:mod(p,360)};
 if(!p)return null;
 // The host retains the D1 sid field even when a varga is selected.
 const l=num(p.sid??p.longitude);
 if(valid(l))return {sign:sign(l),lon:mod(l,360)};
 const s=num(p.sn??p.signIndex),d=num(p.deg??p.degree);
 if(!Number.isInteger(s)||s<0||s>11)return null;
 return {sign:s,lon:valid(d)&&d>=0&&d<30?s*30+d:null};
}
function build(input,div=1,provider=root.divLon){
 const convert=p=>{
  const x=read(p);if(!x)return null;
  if(div===1)return x;
  if(x.lon===null||typeof provider!=='function')return null;
  try{const v=provider(x.lon,div),s=typeof v==='object'?v.sign:valid(v)?sign(v):null;return Number.isInteger(s)&&s>=0&&s<12?{sign:s,lon:typeof v==='object'?v.longitude:v}:null;}catch(_){return null;}
 };
 const asc=convert(input?.asc??input?.ascendant),planets={};
 G.forEach(g=>{const p=convert(input?.planets?.[g]);if(p)planets[g]=p;});
 return {div,asc:asc?.sign??null,planets,ready:asc!==null&&G.every(g=>planets[g]),status:asc!==null&&G.every(g=>planets[g])?'calculated':asc||Object.keys(planets).length?'partial':'unavailable'};
}
function dignity(g,s){
 if(!Number.isInteger(s)||!Object.hasOwn(EX,g))return 'Undetermined';
 if(EX[g]===s)return 'Exalted';if(mod(EX[g]+6)===s)return 'Debilitated';
 return LORD[s]===g?'Own sign':'Other sign';
}
function houseEvidence(c,h){
 if(!Number.isInteger(c?.asc))return {house:h,status:'unavailable',sign:null,lord:null,lordHouse:null,dignity:'Undetermined',occupants:[],aspects:[]};
 const s=mod(c.asc+h-1),l=LORD[s],lp=c.planets[l],occupants=G.filter(g=>c.planets[g]?.sign===s);
 const aspects=G.filter(g=>c.planets[g]&&AS[g].some(n=>mod(c.planets[g].sign+n-1)===s));
 return {house:h,status:c.ready?'calculated':'partial',sign:s,signName:SIGNS[s],lord:l,lordSign:lp?.sign??null,lordSignName:lp?SIGNS[lp.sign]:null,lordHouse:lp?hFrom(lp.sign,c.asc):null,dignity:dignity(l,lp?.sign),occupants,aspects};
}
function layer(c,h,label,overlay=false){
 const primary=houseEvidence(c,h),derived=houseEvidence(c,bb(h)),unique=[...new Map([primary,derived].filter(x=>x.lord).map(x=>[x.lord,x])).values()];
 const supportive=unique.filter(x=>['Own sign','Exalted'].includes(x.dignity)).map(x=>x.lord),challenging=unique.filter(x=>x.dignity==='Debilitated').map(x=>x.lord);
 const tone=!c?.ready||unique.some(x=>x.dignity==='Undetermined')?'undetermined':supportive.length&&challenging.length?'mixed':supportive.length?'supportive':challenging.length?'challenging':'neutral';
 return {label,div:c.div,overlay,asc:c.asc,ascName:SIGNS[c.asc]||null,primary,derived,supportive,challenging,tone,status:c.status};
}
const merge=layers=>{
 const ready=layers.every(x=>x.tone!=='undetermined');
 const b=layers.some(x=>['supportive','mixed'].includes(x.tone)),m=layers.some(x=>['challenging','mixed'].includes(x.tone));
 // Show incomplete first; do not treat a missing chart as neutral or adverse.
 return !ready?'undetermined':b&&m?'mixed':b?'supportive':m?'challenging':'neutral';
};
function evaluate(input,{provider=root.divLon,dasha=[]}={}){
 const charts={};const allDivs=uniq([1,9,10,...topics.flatMap(h=>h.topics.flatMap(t=>t.additional.map(a=>a[0])))]);
 allDivs.forEach(n=>charts[n]=build(input,n,provider));
 const d1=charts[1];
 if(d1.asc===null)return {status:'unavailable',houses:[],reason:'Natal D1 Lagna required.'};
 const rt9={...charts[9],asc:d1.asc,ready:d1.asc!==null&&charts[9].ready},rt10={...charts[10],asc:d1.asc,ready:d1.asc!==null&&charts[10].ready};
 const houses=topics.map(h=>{
  const n=h.house,base=[layer(d1,n,'D1 natal'),layer(charts[9],n,'D9 own Lagna'),layer(charts[10],n,'D10 own Lagna'),layer(rt9,n,'Rashi Tulya D9',true),layer(rt10,n,'Rashi Tulya D10',true)];
  const lord=base[0].primary.lord,derivedLord=base[0].derived.lord;
  const cases=h.topics.map(t=>{
   // Compare the selected area chart with its own subject house, rather than blindly
   // reusing the D1 house number. Duplicate same div/house rows are not added twice.
   const extra=t.additional.filter(([v,k])=>!([9,10].includes(v)&&k===n)).map(([v,k])=>layer(charts[v],k,'D'+v+' topic H'+k));
   const karakas=t.karakas.map(g=>({planet:g,placements:[1,9,10].map(v=>{const c=charts[v],p=c.planets[g];return {div:v,sign:p?.sign??null,house:p&&c.asc!==null?hFrom(p.sign,c.asc):null,dignity:dignity(g,p?.sign)};}),tulya9:rt9.planets[g]?hFrom(rt9.planets[g].sign,d1.asc):null,tulya10:rt10.planets[g]?hFrom(rt10.planets[g].sign,d1.asc):null}));
   const matches=dasha.filter(x=>[lord,derivedLord,...t.karakas].includes(x.lord));
   const primaryLayers=[...base.filter(x=>!x.overlay&&(x.div!==10||t.additional.some(([v])=>v===10))),...extra]; // D10 is a domain-specific verdict input only.
   return {...t,extra,karakaEvidence:karakas,dashaMatches:matches,tone:constrained.has(t.name)?'observation':merge(primaryLayers),observationOnly:constrained.has(t.name)};
  });
  return {...h,bb:bb(n),layers:base,topics:cases,tone:merge(base.filter(x=>!x.overlay&&x.div!==10)),crossCheck:merge(base)};
 });
 return {status:houses.every(h=>h.crossCheck!=='undetermined'&&h.topics.every(t=>t.tone!=='undetermined'&&t.extra.every(e=>e.tone!=='undetermined')))?'calculated':'partial',asc:d1.asc,charts,houses,limitations:'Traditional symbolic lord-dignity screening, not a validated prediction. Cross-check differences are not independent confirmations. D10 is career-specific and is included for comparison in other areas as requested. No diagnosis, accident, dowry, financial or safety outcome is predicted.'};
}
const esc=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Agent 31: presentation only. The rule engine above is unchanged.
const toneNames={supportive:'Supportive',challenging:'Challenging',mixed:'Mixed',neutral:'Neutral',undetermined:'Incomplete',observation:'Observation only'};
const tones=Object.keys(toneNames);
const toneKey=t=>Object.hasOwn(toneNames,t)?t:'undetermined';
const toneTitle=t=>toneNames[toneKey(t)];
function badge(t,label){const k=toneKey(t);return '<span class="la-badge" data-la-tone="'+k+'">'+esc(label??toneTitle(k))+'</span>';}
const dignityTone=d=>['Own sign','Exalted'].includes(d)?'supportive':d==='Debilitated'?'challenging':d==='Other sign'?'neutral':'undetermined';
const dignityBadge=d=>badge(dignityTone(d),d||'Undetermined');
const list=x=>esc(x?.join(', ')||'—');
const houseLabel=h=>Number.isInteger(h)&&h>=1&&h<=12?'H'+h:'—';
function cell(e){return '<div class="la-position"><b>'+houseLabel(e.house)+' · '+esc(e.signName)+'</b><span>Lord '+esc(e.lord)+' → '+houseLabel(e.lordHouse)+'</span>'+dignityBadge(e.dignity)+'</div><dl class="la-facts"><div><dt>Occupants</dt><dd>'+list(e.occupants)+'</dd></div><div><dt>Aspects</dt><dd>'+list(e.aspects)+'</dd></div></dl>';}
const table=ls=>'<div class="la-scroll" role="region" aria-label="House lord evidence table" tabindex="0"><table class="la-table la-detail-table"><thead><tr><th scope="col">Chart / Lagna</th><th scope="col">Primary house</th><th scope="col">Bhavat Bhavam</th><th scope="col">Dignity screen</th></tr></thead><tbody>'+ls.map(x=>'<tr><th scope="row"><b>'+esc(x.label)+'</b><span class="la-subline">'+esc(x.ascName)+'</span></th><td>'+cell(x.primary)+'</td><td>'+cell(x.derived)+'</td><td>'+badge(x.tone)+'</td></tr>').join('')+'</tbody></table></div>';
const statusCell=t=>'<td class="la-status-cell" data-la-tone="'+toneKey(t)+'">'+badge(t)+'</td>';
const legend=()=>'<div class="la-legend" aria-label="Colour legend">'+tones.map(t=>badge(t)).join('')+'</div>';
function render(r){
 if(!r?.houses?.length)return '<section class="la-report"><h2>Combined 12-house natal analysis</h2><p>'+badge('undetermined')+' '+esc(r?.reason||'Natal chart unavailable.')+'</p></section>';
 const counts=Object.fromEntries(tones.map(t=>[t,r.houses.filter(h=>h.tone===t).length]));
 return '<section class="la-report la-synthesis"><header class="la-report-head"><div><h2>Combined 12-house natal analysis</h2><p>Natal Lagna: <b>'+esc(SIGNS[r.asc])+'</b> · '+(r.status==='calculated'?'<span class="la-coverage">All chart data calculated</span>':badge('undetermined','Partial chart data'))+'</p></div></header>'+
 '<p class="la-intro">D1 and D9 form the primary dignity screen. D10 and Rashi Tulya D9/D10 are separate cross-checks. Bhavat Bhavam counts each house inclusively from itself.</p>'+
 '<div class="la-totals" aria-label="D1 and D9 summary across the twelve houses">'+tones.filter(t=>t!=='observation').map(t=>'<div class="la-total" data-la-tone="'+t+'"><strong>'+counts[t]+'</strong><span>'+toneTitle(t)+'</span></div>').join('')+'</div><p class="la-muted">House totals refer to D1 + D9 only; they are not event probabilities or independent votes.</p>'+
 '<div class="la-section-head"><h3>12-house evidence matrix</h3></div>'+legend()+
 '<div class="la-scroll la-matrix-scroll" role="region" aria-label="Twelve-house evidence matrix, horizontally scrollable on smaller screens" tabindex="0"><table class="la-table la-matrix"><thead><tr><th scope="col" class="la-sticky">House / life topics</th><th scope="col">BB</th><th scope="col">D1</th><th scope="col">D9</th><th scope="col">D10</th><th scope="col">Tulya D9</th><th scope="col">Tulya D10</th><th scope="col">D1 + D9</th><th scope="col">All 5 views</th></tr></thead><tbody>'+r.houses.map(h=>'<tr><th scope="row" class="la-sticky"><button type="button" class="la-house-link" data-la-action="jump" data-la-target="'+h.house+'"><span class="la-house-no">H'+h.house+'</span><span>'+esc(h.title)+'</span><span class="la-link-arrow" aria-hidden="true">›</span></button></th><td class="la-bb">'+houseLabel(h.bb)+'</td>'+h.layers.map(x=>statusCell(x.tone)).join('')+statusCell(h.tone)+statusCell(h.crossCheck)+'</tr>').join('')+'</tbody></table></div>'+
 '<div class="la-section-head"><h3>House-by-house details</h3><div class="la-actions"><button type="button" data-la-action="expand">Expand houses</button><button type="button" data-la-action="collapse">Collapse all</button></div></div>'+
 r.houses.map(h=>'<details class="la-house" data-la-house="'+h.house+'" data-la-tone="'+toneKey(h.tone)+'"><summary><span class="la-house-no">H'+h.house+'</span><span class="la-summary-main"><b>'+esc(h.title)+'</b><small>Bhavat Bhavam '+houseLabel(h.bb)+' · D1 lord '+esc(h.layers[0].primary.lord)+'</small></span>'+badge(h.tone)+'</summary><div class="la-house-body"><div class="la-house-overview"><div><span>Primary D1 lord</span><b>'+esc(h.layers[0].primary.lord)+' → '+houseLabel(h.layers[0].primary.lordHouse)+'</b>'+dignityBadge(h.layers[0].primary.dignity)+'</div><div><span>Bhavat Bhavam</span><b>H'+h.house+' → '+houseLabel(h.bb)+'</b><small>Lord '+esc(h.layers[0].derived.lord)+'</small></div><div><span>D1 + D9</span>'+badge(h.tone)+'</div><div><span>All five perspectives</span>'+badge(h.crossCheck)+'</div></div>'+table(h.layers)+
 '<h4>Individual life topics</h4><div class="la-topics">'+h.topics.map(t=>'<details class="la-topic" data-la-tone="'+toneKey(t.tone)+'"><summary><span>'+esc(t.name)+'</span>'+badge(t.tone)+'</summary><div class="la-topic-body">'+(t.observationOnly?'<p class="la-note">Traditional topic label only. No prediction of diagnosis, injury, dowry or suffering.</p>':'')+(t.extra.length?table(t.extra):'<p class="la-muted">Uses the five chart views above; no additional topic chart selected.</p>')+
 '<div class="la-scroll" role="region" aria-label="Karaka placement evidence" tabindex="0"><table class="la-table la-karaka-table"><thead><tr><th scope="col">Karaka</th><th scope="col">D1</th><th scope="col">D9</th><th scope="col">D10</th><th scope="col">Tulya D9 / D10</th></tr></thead><tbody>'+t.karakaEvidence.map(k=>'<tr><th scope="row">'+esc(k.planet)+'</th>'+k.placements.map(p=>'<td>'+(p.house?'<b>'+houseLabel(p.house)+' · '+esc(SIGNS[p.sign])+'</b><span class="la-subline">'+dignityBadge(p.dignity)+'</span>':badge('undetermined','Unavailable'))+'</td>').join('')+'<td>'+houseLabel(k.tulya9)+' / '+houseLabel(k.tulya10)+'</td></tr>').join('')+'</tbody></table></div><div class="la-dasha"><b>Selected Dasha lord matches</b>'+ (t.dashaMatches.length?'<div class="la-dasha-links">'+t.dashaMatches.map(d=>'<span>'+esc(d.level)+' · '+esc(d.lord)+'</span>').join('')+'</div>':'<span class="la-muted">None recorded</span>')+'<small>Contextual activation only; not a forecast.</small></div></div></details>').join('')+'</div></div></details>').join('')+
 '<details class="la-method"><summary>Method and interpretation limits</summary><p>'+esc(r.limitations)+' House topics and additional chart selections are application conventions; source/verse validation is not complete.</p><p>Green = exalted or own sign. Red = debilitated. Amber = both indications present. Gray = other sign/no dignity flag. Blue = missing data. Purple = observation only. This is not a functional benefic/malefic classification or a good/bad life outcome.</p></details></section>';
}
// Delegate only inside each rendered report; safe across re-rendering and master panel.
const bound=new WeakSet();
function bind(container){
 if(!container||typeof container.addEventListener!=='function'||bound.has(container))return;
 bound.add(container);
 container.addEventListener('click',event=>{
  const btn=event.target?.closest?.('button[data-la-action]'),report=btn?.closest?.('.la-synthesis');
  if(!report||!container.contains(report))return;
  const action=btn.dataset.laAction;
  if(action==='jump'){
   const h=Number(btn.dataset.laTarget);if(!Number.isInteger(h)||h<1||h>12)return;
   const d=report.querySelector('details[data-la-house="'+h+'"]');if(!d)return;
   d.open=true;d.scrollIntoView?.({block:'start',behavior:'auto'});d.querySelector('summary')?.focus?.({preventScroll:true});
  }else if(action==='expand'||action==='collapse'){
   report.querySelectorAll(action==='collapse'?'details.la-house, details.la-topic':'details.la-house').forEach(d=>{d.open=action==='expand';});
  }
 });
}
root.NATAL_HOUSE_SYNTHESIS=Object.freeze({topics,bb,build,dignity,houseEvidence,layer,evaluate,render,bind});
if(typeof module!=='undefined'&&module.exports)module.exports=root.NATAL_HOUSE_SYNTHESIS;
})(typeof window!=='undefined'?window:globalThis);
