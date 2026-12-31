/* Agent 32: integrated symbolic event timing. Natal promise and MD/AD/PD
 * gates are inherited from KUNDLI_REPORT. Real transit longitudes and exact
 * annual-return intervals are secondary checks, never event guarantees.
 * No medical, financial, legal, safety or private-conduct predictions. */
(function(root){
'use strict';
const K=()=>root.KUNDLI_REPORT,DAY=86400000,JD0=2440587.5,G=['Sun','Moon','Jupiter','Saturn'],FAST=['Sun','Moon'];
const fin=Number.isFinite,jd=ms=>ms/DAY+JD0,ms=j=>Math.round((j-JD0)*DAY);
const unique=a=>[...new Set(a)].sort((x,y)=>x-y),validHouse=h=>Number.isInteger(h)&&h>=1&&h<=12;
const fmt=(v,o)=>K()?.fmt(v,o)||'—',esc=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const houses=a=>a?.length?a.map(h=>'H'+h).join(', '):'—';
const periodLords=p=>(p||[]).map(x=>x.period?.lord??x.lord).filter(Boolean);
const toneNames={supportive:'Supportive match',mixed:'Mixed match',neutral:'No match',challenging:'Competing links',undetermined:'Incomplete'};
const badge=(tone,label)=>'<span class="la-badge" data-la-tone="'+(Object.hasOwn(toneNames,tone)?tone:'undetermined')+'">'+esc(label??toneNames[tone]??'Incomplete')+'</span>';
const tbl=(header,rows,label)=>'<div class="la-scroll" role="region" aria-label="'+esc(label)+'" tabindex="0"><table class="la-table la-kp-table"><thead><tr>'+header.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((x,i)=>i===0?'<th scope="row">'+x+'</th>':'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
function birthKey(b){return [b?.date instanceof Date?+b.date:b?.date,b?.time,b?.lat,b?.lon,b?.utcOff,b?.ayan,b?.ephem,root.NODE_MODE,!!root.sweLoaded].join('|');}
function transitProvider(at,b){
 if(!fin(at)||!b?.ayan||b.ayan==='tropical'||!b.ephem||typeof root.computeAll!=='function')throw Error('Sidereal transit provider unavailable.');
 if(b.ephem==='swiss'&&(!root.sweLoaded||!root.swe))throw Error('Swiss Ephemeris not loaded; no silent fallback.');
 const raw=root.computeAll(jd(at),b.ayan,1,b.ephem);
 if(!raw||!G.every(g=>fin(raw[g]?.sid)))throw Error('Incomplete transit longitude calculation.');
 return {positions:raw,source:b.ephem==='swiss'?'Swiss Ephemeris':'Configured approximate ephemeris'};
}
function transitCheck(raw,profiles,event,lords,lordFn=root.KP_PREDICTION_13?.kplords){
 if(!raw?.positions||typeof lordFn!=='function')return {status:'undetermined',matched:false,rows:[],reason:raw?.error||'Transit calculation unavailable.'};
 const rows=G.map(g=>{
   const x=raw.positions[g];if(!fin(x?.sid))return {planet:g,status:'undetermined',matched:false};
   const l=lordFn(x.sid)||{},star=profiles[l?.nakLord],sub=profiles[l?.subLord],ssl=profiles[l?.subSubLord];
   const s=K().kpImpact(star?.combined??null,event),u=K().kpImpact(sub?.combined??null,event),v=K().kpImpact(ssl?.combined??null,event);
   const missing=[s,u,v].some(x=>x.status==='undetermined');
   const active=[...new Set([l.nakLord,l.subLord].filter(p=>lords.includes(p)))];
   const core=unique([...s.core,...u.core]),support=unique([...s.support,...u.support]),competing=unique([...s.competing,...u.competing,...v.competing]);
   const matched=!missing&&s.relevant&&u.relevant&&active.length>0&&core.length>0;
   const status=missing?'undetermined':matched?(competing.length?'mixed':'supportive'):s.relevant||u.relevant?'mixed':competing.length?'challenging':'neutral';
   return {planet:g,sid:x.sid,star:l.nakLord,sub:l.subLord,ssl:l.subSubLord,starHouses:star?.combined??null,subHouses:sub?.combined??null,sslHouses:ssl?.combined??null,starImpact:s,subImpact:u,sslImpact:v,active,core,support,competing,matched,status,role:FAST.includes(g)?'Fast trigger':'Slow context'};
 });
 const fast=rows.filter(x=>FAST.includes(x.planet)),hits=fast.filter(x=>x.matched);
 const status=fast.some(x=>x.status==='undetermined')?'undetermined':hits.length?hits.some(x=>x.status==='mixed')?'mixed':'supportive':'neutral';
 return {rows,matched:status!=='undetermined'&&hits.length>0,status,hits:hits.map(x=>x.planet),source:raw.source};
}
// Resolve return-to-return year from the profile's fixed offset, NOT the
// civil January boundary and NOT the viewer's current divisional chart.
function makeAnnualProvider(natal,b,{maxYears=10,profileScoped=false,birthJD=null}={}){
 maxYears=fin(maxYears)?Math.max(1,Math.min(10,Math.floor(maxYears))):10;
 const V=root.VARSHAPHALA,returns=new Map(),charts=new Map();
 const natalSun=natal?.planets?.Sun?.sid,off=Number(b?.utcOff),key=birthKey(b);
 const info={returnRoots:0,yearCharts:0,cap:maxYears};
 const ret=y=>{
   if(!returns.has(y)){info.returnRoots++;const r=V.findSolarReturn(y,natalSun,b);returns.set(y,r&&fin(r.jd)?r:null);}
   return returns.get(y);
 };
 function at(t){
   if(!V?.findSolarReturn||!V?.castAnnualChart||!fin(natalSun)||!fin(off)||!fin(t))return {error:'Annual chart provider unavailable.'};
   if(birthKey(profileScoped?b:root.BIRTH)!==key)return {error:'Birth settings changed.'};
   if(b.ephem==='swiss'&&(!root.sweLoaded||!root.swe))return {error:'Swiss Ephemeris not loaded.'};
   const civil=new Date(t+off*3600000).getUTCFullYear();
   if(charts.size>=maxYears&&!charts.has(civil)&&!charts.has(civil-1))return {error:'Annual calculation budget reached; narrow the date range.'};
   const r=ret(civil);
   if(!r)return {error:'Cannot bracket the selected solar return.'};
   const year=t<ms(r.jd)?civil-1:civil,start=year===civil?r:ret(year),end=ret(year+1);
   if(!start||!end||t<ms(start.jd)||t>=ms(end.jd))return {error:'No containing solar-return interval.'};
   if(!charts.has(year)){
     if(charts.size>=maxYears)return {error:'Annual calculation budget reached; narrow the date range.'};
     const v=profileScoped?V.castAnnualChart(year,{birth:b,natal,birthJD,summaryOnly:true}):V.castAnnualChart(year);info.yearCharts++;
     if(!v||!fin(v.varshapraveshJD)||Math.abs(ms(v.varshapraveshJD)-ms(start.jd))>2000){charts.set(year,null);}
     else charts.set(year,{year,start:ms(start.jd),end:ms(end.jd),yearLord:v.yearLord,yearLordHouse:v.yearLordHouse,yearLordMethod:v.yearLordMethod,munthaHouse:v.muntha?.house,munthaLord:v.muntha?.lord,annualChart:v,mudda:K().annualPeriods(v,end.jd,'mudda')});
   }
   const q=charts.get(year);if(!q)return {error:'Annual chart calculation unavailable.'};
   const active=q.mudda.find(p=>t>=p.start&&t<p.end);
   return {...q,active};
 }
 return {at,info};
}
function annualCheck(raw,event){
 if(raw?.error||!raw?.active)return {status:'undetermined',matched:false,reason:raw?.error||'Annual Mudda period unavailable.',rows:[]};
 const rows=[{role:'Mudda Dasha',lord:raw.active.lord,house:raw.active.house,start:raw.active.start,end:raw.active.end},
  {role:'Year lord',lord:raw.yearLord,house:raw.yearLordHouse},{role:'Muntha',lord:raw.munthaLord,house:raw.munthaHouse}].map(x=>({...x,impact:K().kpImpact(validHouse(x.house)?[x.house]:null,event)}));
 // Only Mudda is a period match; other annual factors remain contextual.
 const mudda=rows[0].impact,competing=rows.some(x=>x.impact.competing.length);
 return {year:raw.year,start:raw.start,end:raw.end,rows,matched:mudda.relevant,status:mudda.status==='undetermined'?'undetermined':mudda.relevant?(competing?'mixed':'supportive'):competing?'challenging':'neutral',method:raw.yearLordMethod};
}
function combine(event,timing,transit,annual){
 if(event.promise?.status==='undetermined'||timing?.status==='undetermined')return {label:'Missing natal / Dasha evidence',tone:'undetermined',qualified:false};
 if(!event.promise?.matched)return {label:'Natal promise not matched',tone:'neutral',qualified:false};
 if(!timing?.qualifies)return {label:'Dasha not aligned',tone:timing?.mdMatched?'mixed':'neutral',qualified:false};
 if(transit.status==='undetermined')return {label:'Dasha matches; transit incomplete',tone:'undetermined',qualified:false};
 if(!transit.matched)return {label:'Dasha matches; no fast trigger',tone:'neutral',qualified:false};
 if(annual.status==='undetermined')return {label:'Dasha + transit; annual incomplete',tone:'undetermined',qualified:true};
 if(!annual.matched)return {label:'Dasha + transit; annual period not matched',tone:'mixed',qualified:true};
 const mixed=[timing.status,transit.status,annual.status,event.promise.status].some(x=>x==='mixed'||x==='challenging');
 return {label:mixed?'All checks match · competing links':'All checks match',tone:mixed?'mixed':'supportive',qualified:true};
}
// Integer UTC instants strictly within each half-open candidate interval.
// First/last and evenly distributed interior samples, never a claimed
// continuous transit window. Shared cache bounds provider calls.
function planSamples(events,max=120,maxEach=15){
 const all=events.flatMap(e=>(e.promise?.matched?e.windows||[]:[]).filter(w=>fin(w.start)&&fin(w.end)&&w.end>w.start).map((w,i)=>({eventId:e.id,windowIndex:i,w})));
 if(!all.length)return {tasks:[],windowCount:0,capped:false};
 max=fin(max)?Math.min(120,Math.max(0,Math.floor(max))):120;maxEach=fin(maxEach)?Math.min(15,Math.max(1,Math.floor(maxEach))):15;
 const tasks=[],base=Math.floor(max/all.length),remainder=max%all.length;
 let capped=false;
 all.forEach((x,i)=>{
   const lo=Math.ceil(x.w.start),hi=Math.ceil(x.w.end)-1;if(hi<lo)return;
   const desired=Math.min(maxEach,Math.max(1,Math.ceil((hi-lo)/DAY)+1),hi-lo+1);
   const n=Math.min(desired,base+(i<remainder?1:0));if(n<desired||hi-lo>(maxEach-1)*DAY)capped=true;
   if(!n)return;
   const points=n===1?[lo]:Array.from({length:n},(_,j)=>Math.round(lo+(hi-lo)*j/(n-1)));
   for(const at of [...new Set(points)])tasks.push({...x,at});
 });
 return {tasks,windowCount:all.length,capped};
}
async function evaluate(kp,natal,{birth=root.BIRTH,screen=null,maxSamples=120,maxEach=15,transitAt=transitProvider,annualProvider=null,live=()=>true,onProgress=()=>{},yieldUI=()=>new Promise(r=>setTimeout(r,0)),lordFn=root.KP_PREDICTION_13?.kplords}={}){
 const base={reference:kp?.reference,end:kp?.end,offset:kp?.offset??0,periods:kp?.periods||[],events:[],samples:0,transitCalls:0,annualCalls:0};
 if(!kp?.events?.length||!fin(kp.reference)||!natal)return {...base,status:'unavailable',error:kp?.error||'Natal KP calculation unavailable.'};
 const provider=annualProvider||makeAnnualProvider(natal,birth);
 const cache=new Map(),acache=new Map(),key=birthKey(birth),allow=()=>live()&&(annualProvider||birthKey(root.BIRTH)===key);
 const readTransit=t=>{if(!cache.has(t)){try{cache.set(t,transitAt(t,birth));}catch(e){cache.set(t,{error:e.message});}}return cache.get(t);};
 const readAnnual=t=>{if(!acache.has(t)){try{acache.set(t,provider.at(t));}catch(e){acache.set(t,{error:e.message});}}return acache.get(t);};
 if(!allow())return {...base,status:'cancelled'};
 const rt=readTransit(kp.reference),ra=readAnnual(kp.reference);
 const results=kp.events.map(e=>{
   const trans=transitCheck(rt,kp.profiles,e,periodLords(kp.periods),lordFn),annual=annualCheck(ra,e),summary=combine(e,e.timing,trans,annual),h=screen?.houses?.find(x=>x.house===e.cusp);
   return {id:e.id,cusp:e.cusp,name:e.name,core:e.core,support:e.support,competing:e.competing,promise:e.promise,timing:e.timing,screen:h?{primary:h.tone,crossCheck:h.crossCheck}:null,transit:trans,annual,summary,windowCount:e.windows?.length||0,checked:0,missing:0,matched:0,candidates:[]};
 });
 const map=new Map(results.map(e=>[e.id,e])),sourceMap=new Map(kp.events.map(e=>[e.id,e]));
 const plan=planSamples(kp.events,maxSamples,maxEach);
 let checked=0;
 for(const task of plan.tasks){
   if(!allow())return {...base,status:'cancelled'};
   const e=sourceMap.get(task.eventId),out=map.get(task.eventId),w=task.w;
   const timing={qualifies:true,status:w.status,mdMatched:true};
   const trans=transitCheck(readTransit(task.at),kp.profiles,e,[w.md,w.ad,w.pd],lordFn);
   out.checked++;checked++;if(trans.status==='undetermined')out.missing++;
   if(trans.matched){
     // Compute annual charts only for actual fast-trigger matches (plus selected date).
     const annual=annualCheck(readAnnual(task.at),e),summary=combine(e,timing,trans,annual);
     if(summary.qualified){out.matched++;out.candidates.push({at:task.at,windowIndex:task.windowIndex,windowStart:w.start,windowEnd:w.end,md:w.md,ad:w.ad,pd:w.pd,transit:trans,annual,summary});}
   }
   if(checked%12===0){onProgress(checked,plan.tasks.length);await yieldUI();}
 }
 for(const e of results){
   e.candidates.sort((a,b)=>a.at-b.at);
   // Expose at most three chronological sampled matches; counts retain all.
   e.candidates=e.candidates.slice(0,3);
 }
 return {...base,status:'calculated',events:results,samples:checked,planned:plan.tasks.length,windowCount:plan.windowCount,capped:plan.capped,transitCalls:cache.size,annualCalls:acache.size,yearCharts:provider.info?.yearCharts??null,returnRoots:provider.info?.returnRoots??null,source:rt.source||'Unavailable',annualSource:ra.error||'Exact solar return · Mudda Dasha',validRange:kp.validRange};
}
function renderTransit(t){
 if(!t?.rows?.length)return '<p>'+badge('undetermined')+' '+esc(t?.reason)+'</p>';
 return tbl(['Transit planet','Star / houses','Sub / houses','SSL / houses','Active Dasha link','Event evidence'],t.rows.map(x=>[esc(x.planet)+'<span class="la-subline">'+esc(x.role)+'</span>',esc(x.star)+'<span class="la-subline">'+esc(houses(x.starHouses))+'</span>',esc(x.sub)+'<span class="la-subline">'+esc(houses(x.subHouses))+'</span>',esc(x.ssl)+'<span class="la-subline">'+esc(houses(x.sslHouses))+'</span>',esc((x.active||[]).join(', ')||'—'),badge(x.status,x.matched?'Star + Sub + active lord':undefined)+'<span class="la-subline">Core '+esc(houses(x.core))+' · competing '+esc(houses(x.competing))+'</span>']),'Transit star and sub-lord evidence');
}
function renderAnnual(a,off){
 if(!a?.rows?.length)return '<p>'+badge('undetermined')+' '+esc(a?.reason)+'</p>';
 return '<p><b>Solar-return year '+esc(a.year)+'</b> · '+esc(fmt(a.start,off))+' – '+esc(fmt(a.end,off))+'</p>'+tbl(['Annual factor','Lord','Annual house','Event relation'],a.rows.map(x=>[esc(x.role),esc(x.lord),validHouse(x.house)?'H'+x.house:'—',badge(x.impact.status)]),'Annual chart event checks')+'<p class="la-muted">Year-lord method: '+esc(a.method||'Not available')+'. Annual houses are not natal KP Placidus houses.</p>';
}
function render(r){
 if(r?.status==='cancelled')return '';
 if(r?.status!=='calculated')return '<section class="la-report"><h2>Integrated Event Timing</h2><p>'+badge('undetermined')+' '+esc(r?.error)+'</p></section>';
 const o=r.offset,kpStatus=e=>badge(e.promise.status,e.promise.matched?'Promise matched':'Promise not matched');
 return '<section class="la-report la-integrated"><h2>Integrated Event Timing</h2><p>Selected instant <b>'+esc(fmt(r.reference,o))+'</b> · profile UTC offset '+esc(o)+'h · search end '+esc(fmt(r.end,o))+'.</p><p class="la-intro">Natal promise → MD/AD/PD → Sun/Moon stellar trigger → annual Mudda cross-check. Jupiter/Saturn, year lord, Muntha and divisional dignity remain separate context.</p>'+
 '<div class="la-active-chain" aria-label="Selected Vimshottari periods">'+(r.periods||[]).map(p=>'<div><span>'+esc(p.level)+'</span><b>'+esc(p.period?.lord)+'</b><small>'+esc(fmt(p.period?.start,o))+' – '+esc(fmt(p.period?.end,o))+'</small></div>').join('')+'</div>'+
 '<div class="la-house-overview"><div><span>Promise matches</span><b>'+r.events.filter(e=>e.promise.matched).length+' / '+r.events.length+'</b></div><div><span>Dasha windows checked</span><b>'+r.windowCount+'</b></div><div><span>Checked instants</span><b>'+r.samples+'</b></div><div><span>Transit matches</span><b>'+r.events.reduce((s,e)=>s+e.matched,0)+'</b></div></div>'+
 '<p class="la-muted">'+esc(r.source)+' · '+esc(r.annualSource)+' · '+r.transitCalls+' unique transit evaluations.'+(r.capped?' Sampling budget or per-window cap reached; narrow the date range for denser coverage.':'')+' Only the first three KP windows per event are sampled. Results are instants, not continuous dates or forecasts.</p>'+
 '<h3>Current date and range overview</h3>'+tbl(['Life area','Natal / D1+D9','KP promise','Selected Dasha','Selected transit','Annual Mudda','Current assessment','Range matches'],r.events.map(e=>[esc('H'+e.cusp+' · '+e.name),badge(e.screen?.primary??'undetermined'),kpStatus(e),badge(e.timing.status,e.timing.qualifies?'MD/AD/PD match':e.timing.mdMatched?'MD only':'Not aligned'),badge(e.transit.status,e.transit.status==='undetermined'?'Transit incomplete':e.transit.matched?'Fast trigger matched':'No fast trigger'),badge(e.annual.status,e.annual.status==='undetermined'?'Annual incomplete':e.annual.matched?'Mudda link':'No Mudda link'),badge(e.summary.tone,e.summary.label),esc(e.matched+' / '+e.checked)+(e.candidates.length?'<span class="la-subline">First '+esc(fmt(e.candidates[0].at,o))+'</span>':'')+(e.missing?'<span class="la-subline">'+e.missing+' missing</span>':'')]),'Integrated event timing overview')+
 '<h3>Event details and sampled trigger dates</h3>'+r.events.map(e=>'<details class="la-domain" data-la-event="'+e.id+'"><summary><b>H'+e.cusp+' · '+esc(e.name)+'</b>'+badge(e.summary.tone,e.summary.label)+'</summary><div class="la-domain-body"><p>Core '+esc(houses(e.core))+' · Support '+esc(houses(e.support))+' · Competing '+esc(houses(e.competing))+'</p><p>Natal dignity '+badge(e.screen?.primary??'undetermined')+' · five-chart cross-check '+badge(e.screen?.crossCheck??'undetermined')+' · '+kpStatus(e)+'</p><h4>Selected instant — transit</h4>'+renderTransit(e.transit)+'<h4>Selected instant — annual chart</h4>'+renderAnnual(e.annual,o)+'<h4>Range — sampled matches</h4><p class="la-muted">'+e.matched+' matching instants of '+e.checked+' checked; '+e.windowCount+' eligible KP windows. Showing up to the first three chronological matches.</p>'+(e.candidates.length?e.candidates.map(x=>'<details class="la-domain"><summary><b>'+esc(fmt(x.at,o))+' · '+esc(x.md+' / '+x.ad+' / '+x.pd)+'</b>'+badge(x.summary.tone,x.summary.label)+'</summary><div class="la-domain-body"><p>Parent KP window '+esc(fmt(x.windowStart,o))+' – '+esc(fmt(x.windowEnd,o))+' (exclusive). This is one sampled instant.</p>'+renderTransit(x.transit)+renderAnnual(x.annual,o)+'</div></details>').join(''):'<p class="la-muted">No checked instant satisfied the configured fast-trigger screen. Unsampled instants and future real events cannot be ruled out.</p>')+'</div></details>').join('')+
 '<details class="la-method"><summary>Calculation rules and limitations</summary><p>Fast trigger: actual transit Sun or Moon star and Sub-Lord each signify the event core/support via natal KP four-source houses; their union contains a core house, and at least one is an active MD/AD/PD lord. Transit SSL is a separate refinement; competing links remain mixed. Jupiter/Saturn are context only. A registered natal promise and complete Dasha match are mandatory for a candidate. Annual Mudda activates its occupied annual whole-sign house; year lord and Muntha show context, not an independent vote. A date before the solar return uses the preceding annual chart. The annual year-lord calculation remains the application’s labelled heuristic. Sampling uses at most 120 candidate instants plus the reference, up to 15 per KP window, thins longer intervals, and checks no more than three previously found windows per event. Symbolic association only; it is not a probability, diagnosis, financial or safety decision, or verified event forecast.</p></details></section>';
}
root.INTEGRATED_EVENT_TIMING=Object.freeze({transitProvider,transitCheck,makeAnnualProvider,annualCheck,combine,planSamples,evaluate,render});
if(typeof module!=='undefined'&&module.exports)module.exports=root.INTEGRATED_EVENT_TIMING;
})(typeof window!=='undefined'?window:globalThis);
