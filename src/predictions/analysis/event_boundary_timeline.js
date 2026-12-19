/* Agent 33: selected-range (up to lifetime) natal/Dasha eligibility timeline,
 * bounded Sun/Moon KP subdivision roots, and representative SBC + annual
 * cross-checks. Traditional symbolic evidence, not a validated event forecast. */
(function(root){
'use strict';
const K=()=>root.KUNDLI_REPORT,I=()=>root.INTEGRATED_EVENT_TIMING,B=()=>root.SBC_BOUNDARIES,E=()=>root.SARVATOBHADRA_ENGINE;
const DAY=86400000,HOUR=3600000,MAX_DAYS=7,MAX_CALLS=12000,MAX_DETAILS=8,MAX_CHUNKS=40;
const FIN=Number.isFinite,G=['Sun','Moon'],SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'],LORDS=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const mod=(x,d)=>(x%d+d)%d,sign=x=>Math.floor(mod(x,360)/30),uniq=a=>[...new Set(a)],esc=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toneName={supportive:'Supportive',mixed:'Mixed',neutral:'Neutral',challenging:'Challenging',undetermined:'Incomplete'};
const badge=(t,l)=>'<span class="la-badge" data-la-tone="'+(Object.hasOwn(toneName,t)?t:'undetermined')+'">'+esc(l??toneName[t]??'Incomplete')+'</span>';
const fmt=(t,o=0)=>FIN(t)&&FIN(o)?new Date(t+o*HOUR).toISOString().slice(0,19).replace('T',' '):'—';
const houseText=a=>a?.length?a.map(h=>'H'+h).join(', '):'—';
const tbl=(h,rows,label)=>'<div class="la-scroll" role="region" aria-label="'+esc(label)+'" tabindex="0"><table class="la-table la-kp-table"><thead><tr>'+h.map(s=>'<th scope="col">'+esc(s)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((c,i)=>i===0?'<th scope="row">'+c+'</th>':'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const birthKey=b=>[b?.date instanceof Date?+b.date:b?.date,b?.time,b?.lat,b?.lon,b?.utcOff,b?.ayan,b?.ephem,root.NODE_MODE,!!root.sweLoaded].join('|');
// Full eligibility, not Agent31's first-three display. Reuse same rule and
// preserve every exact MD/AD/PD boundary. No new scoring or age assumptions.
function collectWindows(kp,tree){
 if(!kp?.events?.length||!Array.isArray(tree)||!FIN(kp.reference)||!FIN(kp.end)||kp.reference>=kp.end)return [];
 return kp.events.map(e=>{
  const windows=[];
  if(e.promise?.matched){
   const checks=Object.fromEntries(Object.entries(kp.profiles).map(([g,p])=>[g,K().periodKpCheck(p,e)]));
   for(const md of tree){
    if(md.end<=kp.reference||md.start>=kp.end||!checks[md.lord]?.matched)continue;
    for(const ad of md.ads||[]){
     if(ad.end<=kp.reference||ad.start>=kp.end||!checks[ad.lord]?.matched)continue;
     for(const pd of ad.pds||[]){
      if(pd.end<=kp.reference||pd.start>=kp.end||!checks[pd.lord]?.matched)continue;
      const t=K().kpTiming(e,e.promise,kp.profiles,[{level:'MD',period:md},{level:'AD',period:ad},{level:'PD',period:pd}]);
      if(!t.qualifies)continue;
      const start=Math.ceil(Math.max(kp.reference,pd.start)),end=Math.ceil(Math.min(kp.end,pd.end));
      if(start<end)windows.push({start,end,rawStart:pd.start,rawEnd:pd.end,md:md.lord,ad:ad.lord,pd:pd.lord,status:t.status,core:t.core,support:t.support,competing:t.competing});
     }
    }
   }
  }
  return {id:e.id,cusp:e.cusp,name:e.name,promise:e.promise,core:e.core,support:e.support,competing:e.competing,windows};
 });
}
// Every event refers to the same Vimshottari tree. Identical PD intervals
// share a root search. Non-identical overlapping intervals indicate invalid
// data; fail explicitly rather than double counting coverage.
function makePlan(events,maxDays=MAX_DAYS,maxChunks=MAX_CHUNKS){
 maxDays=FIN(maxDays)?Math.min(MAX_DAYS,Math.max(0,maxDays)):MAX_DAYS;
 maxChunks=FIN(maxChunks)?Math.min(MAX_CHUNKS,Math.max(0,Math.floor(maxChunks))):MAX_CHUNKS;
 const grouped=new Map();
 for(const e of events)for(const w of e.windows||[]){
  const key=[w.start,w.end,w.md,w.ad,w.pd].join('|');
  if(!grouped.has(key))grouped.set(key,{start:w.start,end:w.end,md:w.md,ad:w.ad,pd:w.pd,members:[]});
  grouped.get(key).members.push({eventId:e.id,window:w});
 }
 const groups=[...grouped.values()].sort((a,b)=>a.start-b.start||a.end-b.end);
 for(let i=1;i<groups.length;i++)if(groups[i].start<groups[i-1].end)throw Error('Overlapping Dasha intervals from different period keys.');
 const eligibleMs=groups.reduce((s,x)=>s+x.end-x.start,0),chunks=[];
 let remaining=Math.floor(maxDays*DAY);
 for(const x of groups){
  let t=x.start;
  while(t<x.end&&remaining>0&&chunks.length<maxChunks){
   const end=Math.min(x.end,t+DAY,t+remaining);
   if(end<=t)break;
   chunks.push({...x,start:t,end});remaining-=end-t;t=end;
  }
  if(remaining<=0||chunks.length>=maxChunks)break;
 }
 const plannedMs=chunks.reduce((s,x)=>s+x.end-x.start,0);
 return {chunks,eligibleMs,plannedMs,groupCount:groups.length,truncated:plannedMs<eligibleMs};
}
// Specialist direct-motion luminary root solver. Reuses the production
// KP-sub-sub angular cuts. Each 30 min bracket is split at a midpoint;
// no unseen reversals/tangencies are claimed excluded. Discard bracket
// uncertainty (rather than presenting approximate endpoints as exact).
async function scanChunk({start,end,read,levels=B()?.kpLevels(3),tolerance=1000,step=30*60000}={}){
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||end<=start||end-start>DAY||!Array.isArray(levels)||!levels.length||typeof read!=='function'||!B()?.angularCuts||!B()?.delta)throw Error('Invalid luminary root settings.');
 tolerance=Math.min(1000,Math.max(100,Math.floor(tolerance)));step=Math.min(30*60000,Math.max(60000,Math.floor(step)));
 const roots=[];
 const value=(q,g)=>{const v=q?.positions?.[g]?.sid;if(!FIN(v))throw Error('Missing '+g+' sidereal longitude.');return mod(v,360);};
 const delta=B().delta,origin=await read(start),anchor=Object.fromEntries(G.map(g=>[g,value(origin,g)]));
 // Use a single unwrapping origin throughout the chunk. Adjacent endpoints
 // then compare identically even when a cut lands exactly on a probe.
 const unwrap=(q,g)=>anchor[g]+delta(value(q,g),anchor[g]);
 // End is exclusive: root brackets may use the end instant as a probe only.
 for(let a=start;a<end;){
  const b=Math.min(end,a+step),m=Math.floor((a+b)/2);
  for(const [lo,hi] of [[a,m],[m,b]]){
   if(lo>=hi)continue;
   const x=await read(lo),y=await read(hi);
   for(const g of G){
    const v0=unwrap(x,g),v1=unwrap(y,g);
    if(v1<v0-1e-8||v1-v0>5)throw Error(g+' motion outside safe direct unwrapping bound; chunk not certified.');
    for(const cut of B().angularCuts(levels,v0,v1)){
     let l=lo,h=hi;
     while(h-l>tolerance){
      const mid=Math.floor((l+h)/2),v=unwrap(await read(mid),g);
      if(v>=cut.level)h=mid;else l=mid;
     }
     roots.push({planet:g,level:cut.base,lo:l,hi:h});
    }
   }
  }
  a=b;
 }
 roots.sort((a,b)=>a.lo-b.lo||a.hi-b.hi||a.planet.localeCompare(b.planet));
 const gaps=[];
 for(const r of roots){
  // Add one millisecond beyond the bracket's high end, so no uncertain
  // classification at its last instant is attributed to a clear interval.
  const a=Math.max(start,r.lo),b=Math.min(end,r.hi+1);
  if(b<=a)continue;
  const last=gaps.at(-1);if(last&&a<=last.end)last.end=Math.max(last.end,b);else gaps.push({start:a,end:b});
 }
 const segments=[];let t=start;
 for(const q of gaps){if(t<q.start)segments.push({start:t,end:q.start,at:Math.floor((t+q.start-1)/2)});t=Math.max(t,q.end);}
 if(t<end)segments.push({start:t,end,at:Math.floor((t+end-1)/2)});
 return {roots,segments,gaps,excludedMs:gaps.reduce((s,q)=>s+q.end-q.start,0),tolerance,step};
}
// Single representative-time SBC event context. Actual whole-sign target
// cells (event houses and their natal house-lord stars); no KP cusp geometry
// conflation, no assumed name-letter match. Personal Janma is separate.
function sbcSnapshot(at,natal,birth,lords){
 const engine=E(),UI=root.SBC_UI;
 if(!engine?.evaluate||!UI?.transitAt||!natal?.planets||!FIN(natal.asc?.sid))return {error:'SBC provider or natal D1 unavailable.'};
 if(birth?.ephem!=='swiss'||!root.sweLoaded||!root.swe)return {error:'Swiss Ephemeris is needed for this boundary cross-check.'};
 const trans=UI.transitAt(new Date(at),{birth});
 const report=engine.evaluate({natal:natal.planets,asc:natal.asc,transits:trans,dasha:['MD','AD','PD'].map((level,i)=>({level,lord:lords[i]})),options:{motion:'rau',nature:'rau',abhijit:true,anchorBasis:'birth'}});
 return {report};
}
function sbcCheck(snapshot,natal,event,lords){
 const engine=E(),r=snapshot?.report;
 if(snapshot?.error||!engine?.cells||!r||r.points?.length!==9||r.missingNatal?.length||r.missingTransit?.length||r.points.some(p=>p.motion==='Unknown speed'||!['supportive','challenging','mixed','neutral'].includes(p.nature))||!r.allRays?.length||!r.points.every(p=>r.allRays.some(ray=>ray.planet===p.planet))||!FIN(natal?.asc?.sid))return {status:'undetermined',reason:snapshot?.error||'Complete SBC rays and natal positions required.',contacts:[],targets:[]};
 const targets=new Map(),asc=sign(natal.asc.sid);
 const add=(id,label,h)=>{if(!id)return false;if(!targets.has(id))targets.set(id,{id,label,labels:[],houses:[]});const q=targets.get(id);q.labels=uniq([...q.labels,label]);q.houses=uniq([...q.houses,h]);return true;};
 for(const h of uniq([...event.core,...event.support])){
  const s=mod(asc+h-1,12),l=LORDS[s],sCell=engine.cells.find(c=>c.type==='rashi'&&c.label===SIGNS[s]);
  const n=engine.nak(natal.planets[l]?.sid,true);
  if(!add(sCell?.id,'H'+h+' '+SIGNS[s],h)||!add(n?.gridCell,'H'+h+' lord '+l+' · '+n?.gridStar,h))return {status:'undetermined',reason:'Natal target cell missing.',contacts:[],targets:[]};
 }
 const contacts=new Map();
 const put=(p,id,dir,kind,nature)=>{
  const t=targets.get(id);if(!t)return;
  const key=[p,id,dir,kind].join('|');
  if(!contacts.has(key))contacts.set(key,{planet:p,target:id,labels:t.labels,houses:t.houses,direction:dir,kind,nature,active:lords.includes(p)});
 };
 for(const ray of r.allRays)for(const id of ray.path||[])put(ray.planet,id,ray.direction,'Geometric Vedha',ray.nature);
 for(const c of r.specialContacts||[])if(c.direction!=='Juti')put(c.planet,c.cellId,c.direction,'Special contact',c.nature);
 const rows=[...contacts.values()],ben=uniq(rows.filter(c=>c.nature==='supportive'||c.nature==='mixed').map(c=>c.planet)),mal=uniq(rows.filter(c=>c.nature==='challenging'||c.nature==='mixed').map(c=>c.planet));
 const unknown=rows.some(c=>!['supportive','challenging','mixed','neutral'].includes(c.nature));
 const janma=uniq((r.evidence||[]).filter(c=>c.mechanism==='Vedha'&&String(c.target).startsWith('Janma Nakshatra')&&c.nature==='challenging').map(c=>c.planet));
 return {status:unknown?'undetermined':ben.length&&mal.length?'mixed':mal.length?'challenging':ben.length?'supportive':'neutral',targets:[...targets.values()],contacts:rows,benefic:ben,malefic:mal,challengingJanma:janma,convention:'Rau motion/nature · 28-star grid; personal Janma separate'};
}
const statusFor=(w,t)=>w.status==='mixed'||t.status==='mixed'?'mixed':'supportive';
async function evaluate(kp,natal,tree,{birth=root.BIRTH,maxDays=MAX_DAYS,maxCalls=MAX_CALLS,maxChunks=MAX_CHUNKS,transitAt=I()?.transitProvider,sbcAt=sbcSnapshot,annualProvider=null,lordFn=root.KP_PREDICTION_13?.kplords,live=()=>true,onProgress=()=>{},yieldUI=()=>new Promise(r=>setTimeout(r,0)),testProvider=false}={}){
 const base={start:kp?.reference,end:kp?.end,offset:kp?.offset??0,events:[],chunks:[],calls:0,roots:0,coverageMs:0,excludedMs:0};
 if(!kp?.events?.length||!natal||!FIN(kp.reference)||!FIN(kp.end)||kp.end<=kp.reference||!Array.isArray(tree)||!tree.length||!I()||!B()||typeof transitAt!=='function')return {...base,status:'unavailable',error:kp?.error||'Natal KP, range or boundary module unavailable.'};
 let events,plan;try{events=collectWindows(kp,tree);plan=makePlan(events,maxDays,maxChunks);}catch(e){return {...base,status:'unavailable',error:e.message};}
 const result={...base,status:'calculated',events:events.map(e=>({...e,matched:0,intervals:[],details:[],checkedSegments:0,missingSegments:0})),eligibleMs:plan.eligibleMs,plannedMs:plan.plannedMs,groupCount:plan.groupCount,truncated:plan.truncated,notes:[],source:birth?.ephem==='swiss'?'Swiss Ephemeris':'Not scanned'};
 if(kp.reference<tree[0].start||kp.end>tree.at(-1).end){result.status='partial';result.notes.push('Part of the selected range lies outside the computed birth-to-120-year Dasha tree ('+fmt(tree[0].start,result.offset)+' – '+fmt(tree.at(-1).end,result.offset)+'). No eligibility statement is made outside that tree.');}
 if(!testProvider&&(birth?.ephem!=='swiss'||!root.sweLoaded||!root.swe)){result.status='partial';result.notes.push('Boundary refinement requires Swiss Ephemeris. Broad Dasha eligibility is shown; no approximate roots calculated.');return result;}
 maxCalls=FIN(maxCalls)?Math.min(MAX_CALLS,Math.max(0,Math.floor(maxCalls))):MAX_CALLS;
 const annual=annualProvider||I().makeAnnualProvider(natal,birth),key=birthKey(birth),eMap=new Map(kp.events.map(e=>[e.id,e])),outMap=new Map(result.events.map(e=>[e.id,e]));
 const ok=()=>live()&&(testProvider||birthKey(root.BIRTH)===key);
 const check=()=>{if(!ok())throw Error('Cancelled');};
 const brief=t=>({planet:t.planet,star:t.star,sub:t.sub,ssl:t.ssl,starHouses:t.starHouses,subHouses:t.subHouses,sslHouses:t.sslHouses,active:t.active,core:t.core,competing:t.competing,status:t.status,matched:t.matched});
 let crossChecks=0;
 for(const chunk of plan.chunks){
  if(!ok())return {...base,status:'cancelled'};
  const cache=new Map();
  async function read(t){
    check();if(cache.has(t))return cache.get(t);
    if(result.calls>=maxCalls)throw Error('Transit evaluation budget reached; reduce selected range.');
    result.calls++;
    const snapshot=transitAt(t,birth);if(!snapshot?.positions)throw Error('Transit snapshot unavailable.');
    cache.set(t,snapshot);
    if(result.calls%64===0){onProgress({calls:result.calls,coverageMs:result.coverageMs,plannedMs:result.plannedMs});await yieldUI();check();}
    return snapshot;
  }
  try{
   // Do not commit a chunk until all root solves and interval midpoints
   // finish; a budget stop cannot manufacture partially covered evidence.
   const solved=await scanChunk({start:chunk.start,end:chunk.end,read}),local=new Map(chunk.members.map(m=>[m.eventId,{matching:[],checked:0,missing:0}]));
   for(const seg of solved.segments){
    const raw=await read(seg.at);
    for(const member of chunk.members){
     const e=eMap.get(member.eventId),t=I().transitCheck(raw,kp.profiles,e,[chunk.md,chunk.ad,chunk.pd],lordFn),a=local.get(e.id);
     a.checked++;if(t.status==='undetermined')a.missing++;
     if(t.matched)a.matching.push({...seg,status:statusFor(member.window,t),md:chunk.md,ad:chunk.ad,pd:chunk.pd,fast:t.hits,transit:{status:t.status,matched:t.matched,hits:t.hits,rows:t.rows.map(brief)},parentStatus:member.window.status});
    }
   }
   // Complete KP boundary chunk. Context checks only for first eight
   // chronological matches per event, and only at their midpoint.
   const context=new Map();
   for(const member of chunk.members){
    const out=outMap.get(member.eventId),e=eMap.get(member.eventId),a=local.get(e.id);
    for(const w of a.matching){
     if(out.details.length+((a.details||[]).length)>=MAX_DETAILS)break;
     check();
     const lords=[w.md,w.ad,w.pd];let cx=context.get(w.at);
     if(!cx){
      let s,ann;try{s=sbcAt(w.at,natal,birth,lords);}catch(err){s={error:err.message};}
      try{ann=annual.at(w.at);}catch(err){ann={error:err.message};}
      cx={s,ann};context.set(w.at,cx);crossChecks++;
     }
     const sbc=sbcCheck(cx.s,natal,e,lords),ann=I().annualCheck(cx.ann,e);
     const combined=I().combine(e,{qualifies:true,status:w.parentStatus,mdMatched:true},w.transit,ann);
     const adverse=sbc.status==='mixed'||sbc.status==='challenging';
     const crossTone=sbc.status==='undetermined'||combined.tone==='undetermined'?'undetermined':adverse||combined.tone==='mixed'?'mixed':combined.tone;
     (a.details??=[]).push({...w,sbc,annual:ann,combined,crossTone});
    }
   }
   check();
   for(const [id,a] of local){
    const out=outMap.get(id);out.checkedSegments+=a.checked;out.missingSegments+=a.missing;out.matched+=a.matching.length;
    out.intervals.push(...a.matching.map(({transit,...x})=>x));out.details.push(...(a.details||[]));
   }
   result.chunks.push({start:chunk.start,end:chunk.end,members:chunk.members.map(m=>m.eventId),rootCount:solved.roots.length,boundaryEvents:solved.roots,segmentCount:solved.segments.length,excludedMs:solved.excludedMs});
   result.roots+=solved.roots.length;result.coverageMs+=chunk.end-chunk.start;result.excludedMs+=solved.excludedMs;
  }catch(err){
   if(!ok()||err.message==='Cancelled')return {...base,status:'cancelled'};
   result.status='partial';result.notes.push('Stopped before completing interval '+fmt(chunk.start,result.offset)+': '+err.message);break;
  }
 }
 result.crossChecks=crossChecks;result.annualCharts=annual.info?.yearCharts??null;
 if(result.coverageMs<result.eligibleMs){result.truncated=true;result.notes.push('Detailed transit coverage is limited to the earliest completed candidate intervals. Later eligible periods remain unrefined.');}
 return result;
}
function bands(windows){
 const result=[];for(const w of windows){const last=result.at(-1);if(last&&last.end===w.start&&last.status===w.status)last.end=w.end;else result.push({start:w.start,end:w.end,status:w.status});}return result;
}
const percent=(t,a,b)=>Math.max(0,Math.min(100,(t-a)/(b-a)*100));
function timeline(r){
 const widths=(w,a,b)=>{const l=percent(w.start,a,b),z=percent(w.end,a,b);return 'left:'+l.toFixed(5)+'%;width:'+Math.max(0,z-l).toFixed(5)+'%';};
 const marks=(ws,cls,a,b)=>bands(ws).map(w=>'<span class="et-bar '+cls+'" data-la-tone="'+(toneName[w.status]?w.status:'undetermined')+'" style="'+widths(w,a,b)+'" title="'+esc(fmt(w.start,r.offset)+' – '+fmt(w.end,r.offset)+' · '+toneName[w.status])+'"></span>').join('');
 const tick=(a,b)=>'<div class="et-axis">'+[0,.25,.5,.75,1].map(f=>'<span>'+esc(fmt(a+(b-a)*f,r.offset).slice(0,10))+'</span>').join('')+'</div>';
 const track=(label,a,b,ws,cls)=>'<div class="et-track-row"><span>'+esc(label)+'</span><div class="et-track">'+marks(ws,cls,a,b)+'</div></div>';
 const pointTrack=(label,a,b,ws)=>'<div class="et-track-row"><span>'+esc(label)+'</span><div class="et-track">'+ws.map(w=>'<span class="et-point" data-la-tone="'+(toneName[w.sbc.status]?w.sbc.status:'undetermined')+'" style="left:'+percent(w.at,a,b).toFixed(5)+'%" title="'+esc(fmt(w.at,r.offset)+' · SBC '+toneName[w.sbc.status])+'"></span>').join('')+'</div></div>';
 const first=r.chunks[0]?.start,last=r.chunks.at(-1)?.end;
 const broad='<div class="et-scroll" tabindex="0" role="region" aria-label="Selected range Dasha timeline"><div class="et-timeline">'+tick(r.start,r.end)+r.events.map(e=>track('H'+e.cusp+' · '+e.name,r.start,r.end,e.windows,'et-dasha')).join('')+'</div></div>';
 const refined=FIN(first)&&FIN(last)&&last>first?'<div class="et-scroll" tabindex="0" role="region" aria-label="Refined transit timeline"><div class="et-timeline">'+tick(first,last)+track('Scanned coverage',first,last,r.chunks.map(x=>({...x,status:'neutral'})),'et-coverage')+r.events.filter(e=>e.intervals.length).map(e=>track('H'+e.cusp+' · '+e.name,first,last,e.intervals,'et-refined')+(e.details.length?pointTrack('H'+e.cusp+' · SBC midpoints',first,last,e.details):'')).join('')+'</div></div>':'<p class="la-muted">No completed transit-search interval.</p>';
 return '<h3>Dasha eligibility — entire selected range</h3><p class="la-muted">Bars show the full computed MD/AD/PD eligibility set, not event certainty. Use a lifetime range to inspect long-term periods.</p>'+broad+'<h3>Refined Sun/Moon intervals — covered subset</h3><p class="la-muted">Gray coverage marks show which candidate periods were searched. Colored bars show KP interior matches; separate colored dots show SBC benefic, malefic, mixed or neutral contacts only at sampled midpoints. Uncovered gaps are not evaluated.</p>'+refined;
}
function details(w,o){
 const t=w.transit,s=w.sbc,a=w.annual;
 return '<details class="la-domain"><summary><b>'+esc(fmt(w.start,o)+' – '+fmt(w.end,o))+'</b>'+badge(w.crossTone,'Midpoint · '+toneName[w.crossTone])+'</summary><div class="la-domain-body"><p>MD/AD/PD '+esc(w.md+' / '+w.ad+' / '+w.pd)+' · midpoint '+esc(fmt(w.at,o))+' · '+badge(w.status,'KP interval match')+'</p>'+
 tbl(['Transit','Nakshatra lord','Sub-Lord','SSL','Event evidence'],t.rows.map(p=>[esc(p.planet),esc(p.star)+' · '+esc(houseText(p.starHouses)),esc(p.sub)+' · '+esc(houseText(p.subHouses)),esc(p.ssl)+' · '+esc(houseText(p.sslHouses)),badge(p.status,p.matched?'Matched':'Context / no trigger')]),'Midpoint KP evidence')+
 '<h4>SBC event Vedha at midpoint</h4><p>'+badge(s.status)+' '+esc(s.reason||s.convention)+' · benefic / supportive '+esc(s.benefic?.join(', ')||'—')+' · malefic / challenging '+esc(s.malefic?.join(', ')||'—')+'</p>'+
 (s.contacts.length?tbl(['Planet','Natal D1 target','Direction / kind','Nature','Active period lord'],s.contacts.map(c=>[esc(c.planet),esc(c.labels.join(' / ')),esc(c.direction+' · '+c.kind),badge(c.nature),c.active?'Yes':'No']),'SBC whole-sign event targets'):'<p class="la-muted">No event-target contact recorded or SBC unavailable.</p>')+
 '<p>Challenging Janma contacts, separately: '+esc(s.challengingJanma?.join(', ')||'—')+'.</p><h4>Annual Mudda at midpoint</h4><p>'+badge(a.status)+' '+esc(a.reason||('Solar-return year '+a.year))+'</p>'+
 (a.rows?.length?tbl(['Annual factor','Lord','House','Relation'],a.rows.map(x=>[esc(x.role),esc(x.lord),esc(x.house?'H'+x.house:'—'),badge(x.impact.status)]),'Annual midpoint evidence'):'')+
 '<p class="la-muted">SBC and annual checks apply only to this midpoint. Their boundaries are not solved by the Sun/Moon KP search.</p></div></details>';
}
function render(r){
 if(r?.status==='cancelled')return '';
 if(!r?.events?.length)return '<section class="la-report"><h2>Event Timeline · KP boundaries + SBC</h2><p>'+badge('undetermined')+' '+esc(r?.error||'No valid date range.')+'</p></section>';
 return '<section class="la-report la-boundary"><h2>Event Timeline · KP boundaries + SBC</h2><p>Selected range '+esc(fmt(r.start,r.offset))+' – '+esc(fmt(r.end,r.offset))+' · profile UTC offset '+esc(r.offset)+'h.</p><p class="la-intro">Natal promise and full Dasha eligibility are screened over your entire selected range. The refinement searches the earliest eligible intervals for Sun/Moon KP subdivisions; SBC and Varshaphal are midpoint context.</p>'+
 '<div class="la-house-overview"><div><span>Eligible Dasha intervals</span><b>'+r.events.reduce((s,e)=>s+e.windows.length,0)+'</b></div><div><span>Detailed coverage</span><b>'+(r.coverageMs/DAY).toFixed(2)+' days</b></div><div><span>KP boundary roots</span><b>'+r.roots+'</b></div><div><span>Matched event intervals</span><b>'+r.events.reduce((s,e)=>s+e.matched,0)+'</b></div></div>'+
 '<p class="la-muted">'+esc(r.source)+' · '+r.calls+' transit snapshots · '+(r.excludedMs/1000).toFixed(1)+' seconds of uncertainty margins excluded. Roots bracketed to within one second. '+(r.truncated?'Detailed coverage is incomplete; choose a shorter focused date range.':'All planned eligible coverage completed.')+'</p>'+r.notes.map(n=>'<p class="la-note">'+esc(n)+'</p>').join('')+
 '<div class="la-legend">'+badge('supportive')+badge('mixed')+badge('challenging','Malefic / challenging')+badge('neutral','Scanned coverage')+badge('undetermined','Missing')+'</div>'+timeline(r)+
 '<h3>Event verification and date windows</h3>'+tbl(['Event','Natal promise','Eligible PD intervals','Refined matches','Midpoint details'],r.events.map(e=>[esc('H'+e.cusp+' · '+e.name),badge(e.promise.status,e.promise.matched?'Matched':'Not matched'),esc(e.windows.length),esc(e.matched)+(e.missingSegments?' · '+e.missingSegments+' incomplete':''),esc(e.details.length)]),'Event verification summary')+
 r.events.map(e=>'<details class="la-domain"><summary><b>H'+e.cusp+' · '+esc(e.name)+'</b>'+badge(e.promise.status,e.promise.matched?'Promise matched':'Promise not matched')+'</summary><div class="la-domain-body"><h4>Broad Dasha eligibility</h4><p>All '+e.windows.length+' intervals included in the full-range timeline; first 20 shown below.</p>'+(e.windows.length?tbl(['MD / AD / PD','Start','End (exclusive)','Rule indication'],e.windows.slice(0,20).map(w=>[esc(w.md+' / '+w.ad+' / '+w.pd),esc(fmt(w.start,r.offset)),esc(fmt(w.end,r.offset)),badge(w.status)]),'Broad Dasha intervals'):'<p class="la-muted">No eligible interval under the configured promise and Dasha screen.</p>')+
 '<h4>Refined intervals with midpoint cross-checks</h4><p>'+e.matched+' matching intervals across '+e.checkedSegments+' evaluated subdivision segments. Up to '+MAX_DETAILS+' earliest detailed matches shown.</p>'+e.details.map(w=>details(w,r.offset)).join('')+(!e.details.length?'<p class="la-muted">No completed matching interval shown. Unsearched periods cannot be ruled out.</p>':'')+'</div></details>').join('')+
 '<details class="la-method"><summary>Numerical convention and limits</summary><p>Full-range eligibility reuses the previous natal KP promise and MD/AD/PD house-overlap conditions. Only Sun and Moon subdivisions are root-solved: the 2187 KP Sub-Sub-Lord cuts include star and Sub-Lord boundaries. Direct longitude motion is checked at half-step endpoints, with at most 30-minute steps and one-second root brackets. Bracket uncertainty is excluded; unseen reversals, provider precision, tangencies and extremely close roots may limit detection. The detailed scan spends at most seven days inside the earliest eligible intervals (maximum 40 daily chunks, 12,000 snapshots). Each completed interior is tested at its midpoint; Sun/Moon subdivisions are stable between detected roots under the direct-motion assumption, not a guarantee of real events. SBC event sign and house-lord star cells use natal D1 whole-sign houses with Rau geometry/nature and special contacts; Janma caution is separate. Year lord, Mudda and SBC are sampled only at selected interval midpoints, not continuous conditions. No medical, investment, safety or legal decisions should rely on these symbolic associations.</p></details></section>';
}
root.EVENT_BOUNDARY_TIMELINE=Object.freeze({collectWindows,makePlan,scanChunk,sbcSnapshot,sbcCheck,evaluate,timeline,render});
if(typeof module!=='undefined'&&module.exports)module.exports=root.EVENT_BOUNDARY_TIMELINE;
})(typeof window!=='undefined'?window:globalThis);
