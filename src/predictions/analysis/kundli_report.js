/* Agent 30. Original explanatory report inspired by the supplied report structure.
 * All computations use the selected profile; sample person's data is not embedded.
 * Traditional symbolic assessments are not validated outcome forecasts. */
(function(root){
'use strict';
const G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],ORDER=['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'],Y=[7,20,6,10,7,18,16,19,17],SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'],L=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const NAK=['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishtha','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
const DAY=86400000,YEAR=365.25*DAY,MS=jd=>Math.round((jd-2440587.5)*DAY),mod=(x,n)=>(x%n+n)%n,fin=Number.isFinite,sign=x=>Math.floor(mod(x,360)/30),h=(s,a)=>mod(s-a,12)+1;
const esc=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const list=a=>a?.length?a.join(', '):'—',fmt=(at,off=0)=>fin(at)&&fin(off)?new Date(at+off*3600000).toISOString().slice(0,16).replace('T',' '):'—';
const offLabel=o=>'UTC'+(o>=0?'+':'−')+String(Math.floor(Math.abs(o))).padStart(2,'0')+':'+String(Math.round(Math.abs(o)%1*60)).padStart(2,'0');
const THEMES=['Self, identity and personal initiative','Family, resources and speech','Communication, initiative and short journeys','Home, property and domestic arrangements','Creativity, learning and affection','Service, competition and routine','Partnerships, clients and agreements','Shared resources and administrative changes','Learning, values and distant connections','Professional responsibilities and public standing','Networks, aspirations and gains','Expenditure, retreat and completion'];
const PLANET_THEME={Sun:'leadership and responsibility',Moon:'domestic and emotional themes',Mars:'initiative and effort',Mercury:'information, communication and planning',Jupiter:'learning and support',Venus:'relationships and creative interests',Saturn:'discipline and sustained effort',Rahu:'unfamiliar or changing circumstances',Ketu:'review and detachment'};
const nak=x=>{const q=mod(x,360)/(360/27),i=Math.min(26,Math.floor(q));return {idx:i,name:NAK[i],pada:Math.floor((q-i)*4)+1,lord:ORDER[i%9],fraction:q-i};};
const tone={supportive:['Supportive','#166534','#dcfce7'],challenging:['Challenging','#991b1b','#fee2e2'],mixed:['Mixed','#92400e','#fef3c7'],neutral:['Neutral','#374151','#e5e7eb'],undetermined:['Incomplete','#374151','#e5e7eb'],observation:['Observation only','#374151','#e5e7eb']};
const badge=t=>{const [n,c,b]=tone[t]||tone.undetermined;return '<span style="display:inline-block;border-radius:8px;padding:2px 7px;font-weight:600;color:'+c+';background:'+b+'">'+n+'</span>';};
const table=(headers,rows)=>'<div style="overflow:auto"><table class="pred-table" style="min-width:680px;width:100%"><thead><tr>'+headers.map(k=>'<th>'+esc(k)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
function selectedNatal(){
 try{const d=typeof root.getChartPlanetsForDiv==='function'?root.getChartPlanetsForDiv(1):null;return d?.planets&&d?.asc?d:root.BIRTH_PLANETS&&root.BIRTH_ASC?{planets:root.BIRTH_PLANETS,asc:root.BIRTH_ASC}:null;}catch(_){return null;}
}
function birthInstant(){try{const jd=root.birthJD?.();return fin(jd)?MS(jd):null;}catch(_){return null;}}
function dateTree(at,moonSid){
 if(!fin(at)||!fin(moonSid))return [];
 const a=nak(moonSid),idx=ORDER.indexOf(a.lord),endLimit=at+120*YEAR,all=[];
 let start=at-a.fraction*Y[idx]*YEAR;
 function subs(from,to,lord,clipStart,clipEnd){
  const j=ORDER.indexOf(lord);if(j<0)return [];
  let acc=0;const rows=[];
  for(let i=0;i<9;i++){
   const k=(j+i)%9,fullStart=from+(to-from)*acc/120;acc+=Y[k];const fullEnd=i===8?to:from+(to-from)*acc/120;
   const start=Math.max(fullStart,clipStart),end=Math.min(fullEnd,clipEnd);
   if(end>start)rows.push({lord:ORDER[k],start,end,fullStart,fullEnd,elapsedClipped:start!==fullStart});
  }return rows;
 }
 for(let n=0;n<12 && start<endLimit;n++){
  const k=(idx+n)%9,end=start+Y[k]*YEAR,st=Math.max(start,at),en=Math.min(end,endLimit);
  if(en>st){const md={lord:ORDER[k],start:st,end:en,elapsedClipped:st!==start,ads:subs(start,end,ORDER[k],st,en)};md.ads.forEach(ad=>{ad.pds=subs(ad.fullStart,ad.fullEnd,ad.lord,ad.start,ad.end);});all.push(md);}
  start=end;
 }return all;
}
function kpData(natal,birth=root.BIRTH){
 try{const K=root.KP_PREDICTION_13,c=root.KP_PREDICTION_12?.getCusps(birth);
  if(!K||!c?.cusps||!natal?.planets)return {error:'Placidus cusps or natal positions unavailable; no equal-house substitution.'};
  const d=K.analyzeData(natal.planets,c.cusps),delta=Math.abs(mod(natal.asc.sid-c.cusps[0]+180,360)-180);
  d.warning=fin(delta)&&delta>.5?'Natal ascendant and Placidus cusp 1 differ by '+delta.toFixed(2)+'°. Verify birth and ayanamsa settings.':null;
  return d;
 }catch(e){return {error:e.message};}
}
function kpRoles(lord,d,lordFn=root.KP_PREDICTION_13?.kplords){
 if(!d?.positions?.[lord]||typeof lordFn!=='function')return [];
 const q=d.positions[lord],l=lordFn(q.sid),subStar=l.subLord&&d.positions[l.subLord]?lordFn(d.positions[l.subLord].sid).nakLord:null;
 // Sub-Star in the sample is the star lord of the planet acting as sub-lord,
 // not the original planet's sub-sub lord. These are explicitly separate.
 const refs=[['Planet',lord],['Star',l.nakLord],['Sub',l.subLord],['Sub-Star',subStar],['Sub-sub',l.subSubLord]];
 return refs.map(([role,p])=>{
  const n=d.positions[p],own=d.owners.flatMap((o,i)=>o===p?[i+1]:[]),proxy=n&&['Rahu','Ketu'].includes(p)?L[sign(n.sid)]:null;
  return {role,planet:p,occupied:n?.house??null,owned:own,proxy,proxyHouses:proxy?d.owners.flatMap((o,i)=>o===proxy?[i+1]:[]):[]};
 });
}
function kpReport(natal,{at=birthInstant(),offset=Number(root.BIRTH?.utcOff),reference=Date.now(),data=kpData(natal),lordFn=root.KP_PREDICTION_13?.kplords}={}){
 const moon=natal?.planets?.Moon?.sid,mds=dateTree(at,moon),roles=Object.fromEntries(G.map(g=>[g,kpRoles(g,data,lordFn)]));
 if(!fin(offset))offset=0;
 const fourthHouse=root.KP_FOURTH_HOUSE_TRANSCRIPT?.evaluate(data,root.KP_FOURTH_HOUSE_TRANSCRIPT.chainAt(mds,reference));
 return {fourthHouse,status:mds.length?(data.error?'partial':'calculated'):'unavailable',mds,roles,offset,reference,warning:data.warning,error:data.error,method:'KP Placidus; occupied house and cusp-sign ownership are separate; node sign-lord proxy is explicitly labeled. 365.25-day Vimshottari year; first period uses the remaining natal Moon Nakshatra fraction; exact UTC boundaries displayed in the profile fixed offset.'};
}
function kpHTML(r){
 if(!r.mds.length)return '<p>KP Dasha dates unavailable: birth instant and Moon longitude required.</p>';
 const headers=['Dasha','Start','End (exclusive)','Planet: In / Own','Star: In / Own','Sub: In / Own','Sub-Star: In / Own','Sub-sub: In / Own'];
 const row=(p,level)=>{const roles=r.roles[p.lord]||[],active=r.reference>=p.start&&r.reference<p.end;return [
 '<b>'+esc(level+' '+p.lord)+'</b>'+(active?' <span style="color:var(--green)">Current</span>':''),
 esc(fmt(p.start,r.offset)),esc(fmt(p.end,r.offset)),
 ...['Planet','Star','Sub','Sub-Star','Sub-sub'].map(k=>{const x=roles.find(q=>q.role===k);return x?esc(x.planet)+'<br>In '+esc(x.occupied)+' · Own '+esc(list(x.owned))+(x.proxy?' <br><small>Proxy '+esc(x.proxy)+': '+esc(list(x.proxyHouses))+'</small>':''):'—';})];};
 const active=r.mds.find(m=>r.reference>=m.start&&r.reference<m.end),ad=active?.ads.find(a=>r.reference>=a.start&&r.reference<a.end);
 return '<section class="pred-item"><h2>KP Vimshottari Dasha dates · 120 years</h2><p>'+esc(r.method)+' Dates: '+esc(offLabel(r.offset))+'. End times are exclusive. Change the prediction From date to display the selected Antardasha’s Pratyantardasha (PD) table.</p>'+(r.warning?'<p>'+esc(r.warning)+'</p>':'')+(r.error?'<p>House evidence incomplete: '+esc(r.error)+'</p>':'')+
 (active&&ad?'<p><b>Active:</b> '+esc(active.lord)+' MD / '+esc(ad.lord)+' AD.</p><h3>Pratyantardasha (selected Antardasha)</h3>'+table(headers,ad.pds.map(p=>row(p,'PD'))):'')+
 r.mds.map(m=>'<details class="pred-item" '+(m===active?'open':'')+'><summary><b>'+esc(m.lord)+' Mahadasha</b> · '+esc(fmt(m.start,r.offset))+' – '+esc(fmt(m.end,r.offset))+'</summary>'+table(headers,[row(m,'MD'),...m.ads.map(a=>row(a,'AD'))])+'</details>').join('')+(r.fourthHouse&&root.KP_FOURTH_HOUSE_TRANSCRIPT?root.KP_FOURTH_HOUSE_TRANSCRIPT.renderResult(r.fourthHouse):'')+'</section>';
}
// Agent 31: configurable KP event-house overlap screen, using the production
// Placidus KP13 four-source significations. No actual event is guaranteed.
// A stellar lord supplies its own occupation/ownership; sub and sub-sub
// each expose their own four-source significifications, separately.
const KP_EVENTS=[
 [1,'Personal initiative',[1],[3,10,11],[8,12]],
 [2,'Wealth and income',[2],[6,10,11],[5,8,9,12]],
 [3,'Communication and short journeys',[3],[9,11],[8,12]],
 [4,'Home, property and vehicles',[4],[11,12],[3,8,10]],
 [5,'Creative or learning projects',[5],[3,9,11],[8,12]],
 [6,'Service and work routine',[6],[2,10,11],[5,9]],
 [7,'Marriage and partnership',[7],[2,11],[1,6,8,9,10,12]],
 [7,'Business and clients',[7],[2,10,11],[5,6,8,9,12]],
 [8,'Shared resources and administration',[8],[2,11],[6,12]],
 [9,'Study and distant journeys',[9],[3,12],[6,8]],
 [10,'Career and professional role',[10],[2,6,11],[5,9]],
 [11,'Networks and fulfilment',[11],[2,10],[8,12]],
 [12,'Foreign connections and completion',[12],[3,9],[2,4,11]]
].map(([cusp,name,core,support,competing],i)=>({id:i+1,cusp,name,core,support,competing,guideKey:({2:'wealth',4:'property',6:'job',7:'marriage',8:'business',11:'job',13:'foreignTravel'})[i+1]||null}));
const houseSet=a=>[...new Set((a||[]).filter(x=>Number.isInteger(x)&&x>=1&&x<=12))].sort((a,b)=>a-b);
const houseList=a=>a?.length?a.map(h=>'H'+h).join(', '):'—';
function directHouses(g,d){const q=d.positions?.[g];return q?houseSet([q.house,...d.owners.flatMap((o,i)=>o===g?[i+1]:[])]):null;}
function planetKpProfile(g,d,lordFn=root.KP_PREDICTION_13?.kplords){
 const q=d?.positions?.[g],base=d?.byPlanet?.[g];if(!q||!base||!fin(q.sid)||typeof lordFn!=='function')return null;
 const l=lordFn(q.sid),star=l.nakLord,sub=l.subLord,ssl=l.subSubLord;
 const select=p=>Array.isArray(d.byPlanet?.[p]?.houses)?houseSet(d.byPlanet[p].houses):null;
 return {planet:g,nakshatra:nak(q.sid).name,star,sub,ssl,direct:directHouses(g,d),starHouses:directHouses(star,d),
   combined:houseSet(base.houses),subHouses:select(sub),sslHouses:select(ssl),sources:base.sources,
   subStar:d.positions?.[sub]?lordFn(d.positions[sub].sid).nakLord:null};
}
function kpImpact(houses,event){
 if(!Array.isArray(houses))return {status:'undetermined',core:[],support:[],competing:[],relevant:false};
 const core=event.core.filter(h=>houses.includes(h)),support=event.support.filter(h=>houses.includes(h)),competing=event.competing.filter(h=>houses.includes(h));
 const relevant=!!(core.length||support.length),status=relevant?(competing.length?'mixed':'supportive'):competing.length?'challenging':'neutral';
 return {status,core,support,competing,relevant};
}
function periodKpCheck(p,event){
 if(!p)return {star:kpImpact(null,event),sub:kpImpact(null,event),ssl:kpImpact(null,event),matched:false,status:'undetermined'};
 const star=kpImpact(p.starHouses,event),sub=kpImpact(p.subHouses,event),ssl=kpImpact(p.sslHouses,event);
 const incomplete=[star,sub,ssl].some(x=>x.status==='undetermined'),matched=!incomplete&&star.relevant&&sub.relevant;
 const competing=[star,sub,ssl].some(x=>x.competing.length);
 return {star,sub,ssl,matched,status:incomplete?'undetermined':matched?(competing?'mixed':'supportive'):star.relevant||sub.relevant?'mixed':competing?'challenging':'neutral'};
}
function cuspPromise(event,d,profiles){
 const c=d.cuspLords?.find(x=>x.house===event.cusp);if(!c)return {status:'undetermined',matched:false};
 const star=profiles[c.nakLord],sub=profiles[c.subLord],ssl=profiles[c.subSubLord];
 const stellar=kpImpact(star?.direct??null,event),sl=kpImpact(sub?.combined??null,event),ss=kpImpact(ssl?.combined??null,event);
 const guideModule=root.KP_PREDICTION_15,guideRule=event.guideKey&&guideModule?.EVENTS?.[event.guideKey];
 let guide=null;if(guideRule&&typeof guideModule.getPromise==='function'){const g=guideModule.getPromise(d,guideRule);guide={label:guideRule.label,cusp:guideRule.cusp,csl:g.csl,passed:g.passed===true,positive:g.positive||[],negative:g.negative||[],rule:guideRule.note};}
 const incomplete=[stellar,sl,ss].some(x=>x.status==='undetermined')||(event.requireGuide===true&&!guide),coreMatched=sl.core.length>0,matched=!incomplete&&(guide?guide.passed:coreMatched);
 const competing=[stellar,sl,ss].some(x=>x.competing.length)||!!guide?.negative?.length||!!(guide&&guide.passed&&!coreMatched);
 return {cusp:c,stellar,sl,ss,starHouses:star?.direct??null,subHouses:sub?.combined??null,sslHouses:ssl?.combined??null,guide,coreMatched,
  matched,status:incomplete?'undetermined':matched?(competing?'mixed':'supportive'):sl.relevant?'mixed':competing?'challenging':'neutral'};
}
function kpTiming(event,promise,profiles,periods){
 const levels=periods.map(({level,period})=>({level,period:{lord:period.lord,start:period.start,end:period.end},profile:profiles[period.lord],check:periodKpCheck(profiles[period.lord],event)}));
 const md=levels.find(x=>x.level==='MD'),ad=levels.find(x=>x.level==='AD'),pd=levels.find(x=>x.level==='PD');
 const core=houseSet(levels.flatMap(x=>[...x.check.star.core,...x.check.sub.core]));
 const support=houseSet(levels.flatMap(x=>[...x.check.star.support,...x.check.sub.support]));
 const competing=houseSet(levels.flatMap(x=>[...x.check.star.competing,...x.check.sub.competing,...x.check.ssl.competing]));
 const qualifies=!!(promise.matched&&md?.check.matched&&ad?.check.matched&&pd?.check.matched&&core.length&&(!event.support.length||support.length));
 const incomplete=promise.status==='undetermined'||levels.length!==3||levels.some(x=>x.check.status==='undetermined');
 const status=incomplete?'undetermined':qualifies?(competing.length||promise.status==='mixed'?'mixed':'supportive'):promise.matched&&md?.check.matched?'mixed':competing.length?'challenging':'neutral';
 return {levels,mdMatched:!!md?.check.matched,qualifies,status,core,support,competing};
}
function kpPromiseReport(natal,{at=birthInstant(),reference=Date.now(),end=reference+90*DAY,offset=Number(root.BIRTH?.utcOff),data=kpData(natal),tree=dateTree(at,natal?.planets?.Moon?.sid),lordFn=root.KP_PREDICTION_13?.kplords,extraEvents=[]}={}){
 const base={reference,end,offset:fin(offset)?offset:0,warning:data?.warning,events:[],periods:[],profiles:{}};
 if(data?.error||!data?.cuspLords||!data?.byPlanet||typeof lordFn!=='function')return {...base,status:'unavailable',error:data?.error||'KP Placidus data unavailable.'};
 const profiles=Object.fromEntries(G.map(g=>[g,planetKpProfile(g,data,lordFn)]));
 const active=tree.find(m=>reference>=m.start&&reference<m.end),ad=active?.ads.find(a=>reference>=a.start&&reference<a.end),pd=ad?.pds.find(p=>reference>=p.start&&reference<p.end);
 const periods=[['MD',active],['AD',ad],['PD',pd]].filter(x=>x[1]).map(([level,period])=>({level,period:{lord:period.lord,start:period.start,end:period.end}}));
 const validRange=fin(reference)&&fin(end)&&end>reference;
 // Opt-in domain screens. The existing thirteen events and IDs remain unchanged.
 const seen=new Set(KP_EVENTS.map(e=>e.id)),validHouse=h=>Number.isInteger(h)&&h>=1&&h<=12;
 if(!Array.isArray(extraEvents)||extraEvents.length>12)throw Error('Invalid extra KP event definitions');
 for(const e of extraEvents){if(!e||typeof e.id!=='string'||seen.has(e.id)||typeof e.name!=='string'||!validHouse(e.cusp)||!['core','support','competing'].every(k=>Array.isArray(e[k])&&e[k].every(validHouse))||!e.core.length)throw Error('Invalid extra KP event definition');seen.add(e.id);}
 const events=[...KP_EVENTS,...extraEvents].map(event=>{
   const promise=cuspPromise(event,data,profiles),timing=kpTiming(event,promise,profiles,periods),windows=[],mdWindows=[];
   // Only dates inside the user's selected range are searched; no arbitrary
   // age assumptions. Use exact parent/child boundaries, cap the display at 3.
   if(validRange&&promise.matched){
    for(const md of tree){
     if(md.end<=reference||md.start>=end)continue;
     const profile=profiles[md.lord],check=periodKpCheck(profile,event);if(!check.matched)continue;
     mdWindows.push({lord:md.lord,start:Math.max(reference,md.start),end:Math.min(end,md.end),rawStart:md.start,rawEnd:md.end,status:check.status,sub:profile.sub,ssl:profile.ssl,starHouses:profile.starHouses,subHouses:profile.subHouses,sslHouses:profile.sslHouses});
     if(mdWindows.length>=3)break;
    }
    outer:for(const md of tree){if(md.end<=reference||md.start>=end||!periodKpCheck(profiles[md.lord],event).matched)continue;
     for(const ad of md.ads){if(ad.end<=reference||ad.start>=end||!periodKpCheck(profiles[ad.lord],event).matched)continue;
      for(const pd of ad.pds){if(pd.end<=reference||pd.start>=end)continue;
       const check=kpTiming(event,promise,profiles,[{level:'MD',period:md},{level:'AD',period:ad},{level:'PD',period:pd}]);
       if(check.qualifies){windows.push({md:md.lord,ad:ad.lord,pd:pd.lord,start:Math.max(reference,pd.start),end:Math.min(end,pd.end),rawStart:pd.start,rawEnd:pd.end,status:check.status,core:check.core,support:check.support,competing:check.competing,mdSub:profiles[md.lord]?.sub,mdSSL:profiles[md.lord]?.ssl});if(windows.length>=3)break outer;}
      }
     }
    }
   }
   return {...event,promise,timing,mdWindows,windows};
 });
 return {...base,status:periods.length===3&&Object.values(profiles).every(Boolean)?'calculated':'partial',profiles,periods,events,validRange};
}
const laBadge=(t,label)=>'<span class="la-badge" data-la-tone="'+(Object.hasOwn(tone,t)?t:'undetermined')+'">'+esc(label??tone[t]?.[0]??'Incomplete')+'</span>';
const laTable=(headers,rows,label)=>'<div class="la-scroll" role="region" aria-label="'+esc(label)+'" tabindex="0"><table class="la-table la-kp-table"><thead><tr>'+headers.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((x,i)=>i===0?'<th scope="row">'+x+'</th>':'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
function impactHTML(x,houses){return laBadge(x.status)+'<span class="la-subline">Signifies '+esc(houseList(houses))+'</span><span class="la-subline">Core '+esc(houseList(x.core))+' · Support '+esc(houseList(x.support))+'</span>'+(x.competing.length?'<span class="la-subline">Competing '+esc(houseList(x.competing))+'</span>':'');}
function promiseLabel(p){return p.status==='undetermined'?'Incomplete':p.guide?(p.matched?'Registered promise matched':'KP15 rule not matched'):(p.matched?'Core cusp promise matched':'Core promise not matched');}
function timingLabel(t){return t.status==='undetermined'?'Timing unavailable':t.qualifies?'MD/AD/PD match':t.mdMatched?'MD match; subperiod / promise not aligned':'MD not aligned';}
function kpPromiseHTML(r){
 if(!r)return '';
 if(r.status==='unavailable')return '<section class="la-report la-kp"><h2>KP Nakshatra promise and Dasha timing</h2><p>'+laBadge('undetermined')+' '+esc(r.error)+'</p></section>';
 const periodRows=r.periods.map(({level,period:p})=>{const q=r.profiles[p.lord];return [esc(level+' · '+p.lord),esc(fmt(p.start,r.offset))+'<span class="la-subline">to '+esc(fmt(p.end,r.offset))+'</span>',q?esc(q.star)+' · '+esc(houseList(q.starHouses)):'—',q?esc(q.sub)+' · '+esc(houseList(q.subHouses)):'—',q?esc(q.ssl)+' · '+esc(houseList(q.sslHouses)):'—'];});
 return '<section class="la-report la-kp"><h2>KP Nakshatra promise and Dasha timing</h2><p>Selected date: <b>'+esc(fmt(r.reference,r.offset))+'</b> · '+esc(offLabel(r.offset))+' · range to '+esc(fmt(r.end,r.offset))+'.</p>'+(r.warning?'<p class="la-note">'+esc(r.warning)+'</p>':'')+
 '<p class="la-intro">Nakshatra lord supplies stellar house themes; the planet’s Sub-Lord and Sub-Sub-Lord (SSL) provide distinct supporting or competing house indications. The cusp Sub-Lord screens the natal promise. These are configured symbolic event-house matches, not verified event probabilities.</p>'+
 '<h3>Selected MD · AD · PD</h3>'+(periodRows.length?laTable(['Period','Start / end (exclusive)','Nakshatra lord / houses','Sub-Lord / houses','SSL / houses'],periodRows,'Selected KP Dasha lords'):'<p>'+laBadge('undetermined','Selected date outside Dasha timeline')+'</p>')+
 '<details class="la-domain"><summary><b>All nine natal planets · Nakshatra, Sub-Lord and SSL promises</b></summary><div class="la-domain-body">'+laTable(['Planet / Nakshatra','Own occupation / ownership','Nakshatra lord / houses','Combined stellar houses','Sub-Lord / houses','SSL / houses'],G.map(g=>{const q=r.profiles[g];return [esc(g)+'<span class="la-subline">'+esc(q?.nakshatra)+'</span>',esc(houseList(q?.direct)),esc(q?.star)+'<span class="la-subline">'+esc(houseList(q?.starHouses))+'</span>',esc(houseList(q?.combined)),esc(q?.sub)+'<span class="la-subline">'+esc(houseList(q?.subHouses))+'</span>',esc(q?.ssl)+'<span class="la-subline">'+esc(houseList(q?.sslHouses))+'</span>'];}),'All natal KP planet promises')+'</div></details>'+
 '<h3>Event promise and timing overview</h3>'+laTable(['Event / cusp','Natal cusp promise','Selected MD','MD / AD / PD','Candidate windows'],r.events.map(e=>[esc('H'+e.cusp+' · '+e.name),laBadge(e.promise.status,promiseLabel(e.promise)),laBadge(e.timing.levels[0]?.check.status??'undetermined',e.timing.mdMatched?'Star + Sub match':'No MD match'),laBadge(e.timing.status,timingLabel(e.timing)),r.validRange?esc('MD '+e.mdWindows.length+(e.mdWindows.length===3?'+':'')+' · refined '+e.windows.length+(e.windows.length===3?'+':''))+(e.windows.length?'<span class="la-subline">'+esc(fmt(e.windows[0].start,r.offset))+'</span>':e.mdWindows.length?'<span class="la-subline">'+esc(fmt(e.mdWindows[0].start,r.offset))+'</span>':''):esc('Invalid range')]),'Event promise and timing overview')+
 '<details class="la-method"><summary>KP rule and timing convention</summary><p>Core = event cusp. Support and competing houses are explicit application research groups, not universal KP doctrine. For events with a corresponding KP15 registered rule, that rule controls the promise; the topic cusp’s four-source core match is shown separately. For other topics the cusp Sub-Lord must signify the core house. MD, AD and PD each require a relevant star and Sub-Lord result. Together they must cover the core plus a support house. SSL is a refinement, not an independent event trigger; competing results remain mixed. MD-compatible windows are shown separately from stricter MD/AD/PD matches. The displayed windows are intersections with the chosen range (first three of each only), not guaranteed event dates, and no assumed age suitability is imposed. Change From/To and Analyze to evaluate another period.</p></details></section>';
}
function kpEventHTML(e,r){
 const p=e.promise,c=p.cusp,t=e.timing;
 const rows=t.levels.map(x=>{const q=x.profile;return [esc(x.level+' · '+x.period.lord),esc(fmt(x.period.start,r.offset))+'<span class="la-subline">to '+esc(fmt(x.period.end,r.offset))+'</span>',
  esc(q?.star)+'<span class="la-subline">'+impactHTML(x.check.star,q?.starHouses)+'</span>',
  esc(q?.sub)+'<span class="la-subline">'+impactHTML(x.check.sub,q?.subHouses)+'</span>',
  esc(q?.ssl)+'<span class="la-subline">'+impactHTML(x.check.ssl,q?.sslHouses)+'</span>'];});
 const resultRows=[['Cusp Nakshatra lord',c?.nakLord,p.stellar,p.starHouses],['Cusp Sub-Lord',c?.subLord,p.sl,p.subHouses],['Cusp SSL',c?.subSubLord,p.ss,p.sslHouses]];
 return '<details class="la-domain"><summary><b>KP · '+esc(e.name)+'</b>'+laBadge(t.status,timingLabel(t))+'</summary><div class="la-domain-body"><p><b>Event rule:</b> Core '+esc(houseList(e.core))+' · supportive '+esc(houseList(e.support))+' · competing '+esc(houseList(e.competing))+'. '+laBadge(p.status,promiseLabel(p))+'</p>'+
 (p.guide?'<p><b>Existing KP15 promise cross-check:</b> H'+esc(p.guide.cusp)+' CSL '+esc(p.guide.csl)+' · '+laBadge(p.guide.passed?(p.guide.negative.length?'mixed':'supportive'):'neutral',p.guide.passed?'Registered rule matched':'Registered rule not matched')+' · topic cusp core '+(p.coreMatched?'matched':'not matched')+' · support '+esc(houseList(p.guide.positive))+' · caution '+esc(houseList(p.guide.negative))+'<span class="la-subline">'+esc(p.guide.rule)+'</span></p>':'')+
 (c?laTable(['Promise layer','Lord','House matches'],resultRows.map(([label,g,x,hs])=>[esc(label),esc(g),impactHTML(x,hs)]),'Cusp promise evidence'):'<p>KP cusp unavailable.</p>')+
 (rows.length?laTable(['Period','Dates','Stellar promise','Sub-Lord result','SSL result'],rows,'Dasha timing evidence'):'<p>No active MD/AD/PD for the selected date.</p>')+
 (p.matched&&t.mdMatched?'<div class="la-kp-results"><h4>Sub-Lord and SSL result interpretation</h4>'+t.levels.map(x=>{const q=x.profile;if(!q)return '';const describe=(g,v)=>{const match=houseSet([...v.core,...v.support]);return esc(g+' — '+(match.length?match.map(h=>'H'+h+' '+THEMES[h-1].toLowerCase()).join('; '):'no configured event-house link')+(v.competing.length?'; competing '+v.competing.map(h=>'H'+h+' '+THEMES[h-1].toLowerCase()).join('; '):'.'));};return '<p><b>'+esc(x.level+' '+x.period.lord)+' Sub-Lord:</b> '+describe(q.sub,x.check.sub)+'<br><b>'+esc(x.level+' '+x.period.lord)+' SSL:</b> '+describe(q.ssl,x.check.ssl)+'</p>';}).join('')+'</div>':'')+
 (t.qualifies?'<p><b>Matched result themes:</b> '+esc(houseSet([...t.core,...t.support]).map(h=>'H'+h+' '+THEMES[h-1].toLowerCase()).join('; '))+'. Review the Sub-Lord and SSL columns for refinement; these do not establish actual outcomes.</p>':'')+
 '<p><b>Interpretation:</b> '+esc(!p.matched?'The configured natal promise was not matched; do not infer a promised event.':!t.mdMatched?'The natal cusp promise matches, but the selected Mahadasha’s star and Sub-Lord do not both align.':!t.qualifies?'The Mahadasha aligns with the event-house theme, but the full MD/AD/PD rule is not matched.':'The natal promise and selected MD/AD/PD pass the configured house-overlap rule. '+(t.competing.length?'Competing houses '+houseList(t.competing)+' remain visible; this is mixed evidence.':'No competing period-house match was recorded.'))+'</p>'+
 '<h4>Mahadasha-compatible periods in selected range</h4>'+(e.mdWindows.length?laTable(['Mahadasha','Window start','Window end','Star / Sub / SSL house results','MD screen'],e.mdWindows.map(w=>[esc(w.lord),esc(fmt(w.start,r.offset)),esc(fmt(w.end,r.offset)),esc(houseList(w.starHouses))+'<span class="la-subline">Sub '+esc(w.sub)+' · '+esc(houseList(w.subHouses))+'</span><span class="la-subline">SSL '+esc(w.ssl)+' · '+esc(houseList(w.sslHouses))+'</span>',laBadge(w.status,w.status==='mixed'?'Mixed MD match':'MD match')]),'Compatible Mahadasha periods'):'<p class="la-muted">No Mahadasha-compatible interval in range.</p>')+
 '<h4>Candidate windows in selected range</h4>'+(e.windows.length?laTable(['MD / AD / PD','Window start','Window end','MD Sub / SSL','Dignity-independent match'],e.windows.map(w=>[esc(w.md+' / '+w.ad+' / '+w.pd),esc(fmt(w.start,r.offset)),esc(fmt(w.end,r.offset)),esc(w.mdSub+' / '+w.mdSSL),laBadge(w.status,w.status==='mixed'?'Mixed match':'Rule match')+'<span class="la-subline">Core '+esc(houseList(w.core))+' · support '+esc(houseList(w.support))+'</span>']),'Candidate event windows'):'<p class="la-muted">No matching window found in the chosen range. This is not evidence that an event cannot occur.</p>')+
 '</div></details>';
}
function narrative(natal,dasha=[]){
 const N=root.NATAL_HOUSE_SYNTHESIS;if(!N||!natal)return null;
 const report=N.evaluate(natal,{dasha});return report;
}
function narrativeHTML(r,kp,phaladesh,extended,combined,inference){
 if(!r?.houses?.length)return '<p>Natal report unavailable.</p>';
 const say=x=>tone[x]?.[0]||'Incomplete',pos=x=>x?'H'+x:'an unavailable house';
 const title=x=>x.replace(/\(traditional topic only\)|\(historical topic only\)/g,'').trim();
 return (inference&&root.SHASTRA_INFERENCE?root.SHASTRA_INFERENCE.render(inference):'')+(combined&&root.PHALADESH_SYNTHESIS?root.PHALADESH_SYNTHESIS.render(combined):'')+(extended&&root.PHALADESH_EXTENDED?root.PHALADESH_EXTENDED.render(extended):'')+(phaladesh&&root.NATAL_PHALADESH?root.NATAL_PHALADESH.render(phaladesh,!!extended&&extended.status!=='unavailable'):'')+kpPromiseHTML(kp)+'<section class="la-report la-narrative"><h2>Explanatory natal prediction report</h2><p>Original, chart-derived narrative. Read the main house, its lord, Bhavat Bhavam, D9/D10 and projected cross-checks before interpreting a topic. Symbolic only; no conclusion about physical appearance, disease, accidents, finances or legal outcomes is established.</p>'+
 r.houses.map(house=>{
  const [a,b,c,t9,t10]=house.layers,p=a.primary,bb=a.derived;
  const lead='In the natal whole-sign chart, H'+house.house+' is '+p.signName+', governed by '+p.lord+'. The house lord occupies '+pos(p.lordHouse)+' in '+(p.lordSignName||'an unavailable sign')+' ('+p.dignity+'). '+(p.occupants.length?'Occupants '+list(p.occupants)+' add the traditional themes of '+p.occupants.map(g=>PLANET_THEME[g]||g).join('; ')+'. ':'No planet occupies this house; inspect its ruler and aspects. ')+(p.aspects.length?'Sign-based aspects: '+list(p.aspects)+'. ':'');
  const explain='Counting H'+house.house+' from itself leads to H'+house.bb+' ('+bb.signName+'), linking '+THEMES[house.house-1].toLowerCase()+' with '+THEMES[house.bb-1].toLowerCase()+'. The D1/D9 dignity comparison is '+say(house.tone).toLowerCase()+'. D10 provides professional context; its indication is '+say(c.tone).toLowerCase()+'.';
  const cross='In Rashi Tulya D9, the natal lord occupies '+pos(t9.primary.lordHouse)+'; in Rashi Tulya D10 it occupies '+pos(t10.primary.lordHouse)+'. A difference between these placements is retained rather than averaged away.';
  return '<details class="la-domain"><summary><b>H'+house.house+' · '+esc(house.title)+'</b> '+laBadge(house.tone)+'</summary><div class="la-domain-body"><p>'+esc(lead)+'</p><p>'+esc(explain)+'</p><p>'+esc(cross)+'</p>'+
  (phaladesh?.houses?.length&&root.NATAL_PHALADESH?root.NATAL_PHALADESH.houseNarrative(phaladesh.houses.find(h=>h.house===house.house),phaladesh):'')+
  house.topics.map(t=>'<p><b>'+esc(title(t.name))+':</b> '+(t.observationOnly?'Reference topic only; no outcome inferred.':esc('Review '+t.karakas.join(' and ')+' as selected significators. The configured chart-lord screen is '+say(t.tone).toLowerCase()+'. '+(t.extra.length?'Additional chart evidence: '+t.extra.map(e=>e.label+' '+say(e.tone)).join('; ')+'. ':'No additional divisional rule is configured. ')+(t.dashaMatches.length?'Active Dasha lord matches '+t.dashaMatches.map(d=>d.level+' '+d.lord).join(', ')+'.':'No matching active Dasha was recorded.')))+'</p>').join('')+
  '<details class="la-domain"><summary><b>How this interpretation was made · calculation trace</b></summary><div class="la-domain-body">'+laTable(['Rule / chart','Primary H / lord','Bhavat Bhavam / lord','Disposition'],house.layers.map(x=>[esc(x.label),esc('H'+x.primary.house+' '+x.primary.signName+' / '+x.primary.lord+' → '+pos(x.primary.lordHouse)),esc('H'+x.derived.house+' '+x.derived.signName+' / '+x.derived.lord+' → '+pos(x.derived.lordHouse)),laBadge(x.tone)]),'Calculation trace')+'<p>Rule 1: D1 whole-sign house; Rule 2: BB(h)=((2h−2) mod 12)+1; Rule 3: independent D9/D10 Lagna; Rule 4: D9/D10 sign projected onto D1 Lagna; Rule 5: dignity of primary and derived rulers; Rule 6: topic-specific Karaka and Dasha evidence. This is a source-labeled application heuristic, not a verified Sanskrit verse.</p></div></details>'+(kp?.events||[]).filter(e=>e.cusp===house.house).map(e=>kpEventHTML(e,kp)).join('')+'</div></details>';
 }).join('')+'</section>';
}
function annualPeriods(v,endJD,method='mudda'){
 const begin=MS(v?.varshapraveshJD),end=MS(endJD),span=end-begin;
 if(!fin(begin)||!fin(end)||span<=0||span>370*DAY||span<360*DAY)return [];
 let i0,f=0;
 if(method==='mudda'){
  if(!fin(v.natalMoonSid)||!Number.isInteger(v.age)||v.age<0)return [];
  // Remainder 1=Sun ... 8=Ketu, 0=Venus, per K.S. Charak.
  const remainder=mod(v.age+nak(v.natalMoonSid).idx+1-2,9);
  i0=ORDER.indexOf(['Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury','Ketu'][remainder]);
 }else if(method==='annual-moon'){
  if(!fin(v.planets?.Moon?.sid))return [];
  const a=nak(v.planets.Moon.sid);i0=ORDER.indexOf(a.lord);f=a.fraction;
 }else return [];
 let weight=0;const parts=[];
 for(let n=0;n<9+(f>1e-10?1:0);n++){
  const i=(i0+n)%9,part=n===0?Y[i]*(1-f):n===9?Y[i]*f:Y[i];
  const left=begin+span*weight/120;weight+=part;const right=n===8+(f>1e-10?1:0)?end:begin+span*weight/120;
  const lord=ORDER[i],p=v.planets?.[lord],house=Number.isInteger(p?.house)?p.house:null,dig=p&&fin(p.sid)?root.NATAL_HOUSE_SYNTHESIS?.dignity(lord,sign(p.sid)):'Undetermined';
  const tone=['Own sign','Exalted'].includes(dig)?'supportive':dig==='Debilitated'?'challenging':dig==='Undetermined'?'undetermined':'neutral';
  if(right>left)parts.push({lord,start:left,end:right,house,dignity:dig,tone,theme:house?THEMES[house-1]:null});
 }return parts;
}
function longitudeRows(v,lordFn=root.getKPLords){
 const names=['Lagna',...G,...['Uranus','Neptune','Pluto','Mandi'].filter(g=>v.planets?.[g])];
 const p={...v.planets,Lagna:v.asc};
 if(Number.isInteger(v.muntha?.sn)&&fin(v.natalAscSid)){p.Muntha={sid:v.muntha.sn*30+mod(v.natalAscSid,30),house:v.muntha.house};names.push('Muntha');}
 return names.map(g=>{const x=p[g];if(!fin(x?.sid))return {planet:g};const s=sign(x.sid),a=nak(x.sid),k=typeof lordFn==='function'?lordFn(x.sid):{},d=mod(x.sid,30),idx=Math.min(4,Math.floor(d/6)),av=['Bala','Kumara','Yuva','Vriddha','Mrita'][s%2?4-idx:idx];return {planet:g,sign:SIGNS[s],degree:d,house:g==='Lagna'?1:x.house??(fin(v.asc?.sid)?h(s,sign(v.asc.sid)):null),motion:['Lagna','Muntha','Mandi'].includes(g)?'—':x.retro===true?'Retrograde':x.retro===false?'Direct':'Unknown',star:a.name,pada:a.pada,rashiLord:L[s],starLord:a.lord,subLord:k.subLord,avastha:['Lagna','Muntha','Mandi'].includes(g)?'—':av};});
}
function annualHTML(v,endJD,offset=0,reference=Date.now()){
 if(!v||!fin(endJD))return '<section class="pred-item"><h2>Varshaphal annual period report</h2><p>Solar-return boundary unavailable. Check the selected birth date and year.</p></section>';
 const body=method=>{
  const rows=annualPeriods(v,endJD,method);
  if(!rows.length)return '<p>Annual Dasha sequence unavailable.</p>';
  return table(['Planet','Start','End (exclusive)','Annual house','Dignity','Theme'],rows.map(x=>[esc(x.lord)+(reference>=x.start&&reference<x.end?' · Current':''),esc(fmt(x.start,offset)),esc(fmt(x.end,offset)),esc(x.house),badge(x.tone)+' '+esc(x.dignity),esc(x.theme)]))+rows.map(x=>'<p><b>'+esc(x.lord)+' · '+esc(fmt(x.start,offset))+' – '+esc(fmt(x.end,offset))+'</b>. '+esc(x.house?'In annual H'+x.house+', the period highlights '+x.theme.toLowerCase()+'. '+(PLANET_THEME[x.lord]||'')+' is the planet’s traditional theme. Dignity screen: '+x.dignity+'.':'Annual house unavailable.')+'</p>').join('');
 };
 const dms=d=>{const s=Math.min(107999,Math.round(d*3600)),deg=Math.floor(s/3600),m=Math.floor(s/60)%60;return [deg,m,s%60].map(x=>String(x).padStart(2,'0')).join(':');};
 return '<section class="pred-item"><h2>Varshaphal '+esc(v.year)+' · planetary longitudes and annual Dasha</h2><p>Exact solar return '+esc(fmt(MS(v.varshapraveshJD),offset))+' – '+esc(fmt(MS(endJD),offset))+' ('+esc(offLabel(offset))+'). Muntha H'+esc(v.muntha?.house)+' · '+esc(v.muntha?.sign)+' · lord '+esc(v.muntha?.lord)+'.</p><p>Year lord '+esc(v.yearLord)+' · '+esc(v.yearLordMethod)+'. Muntha degree uses the natal Lagna degree by display convention. Sign-based Baladi Avastha is a five-part display.</p>'+
 table(['Planet','Sign / longitude','House','Motion','Nakshatra / Pada','R.L.','N.L.','S.L.','Avastha'],longitudeRows(v).map(x=>[esc(x.planet),esc(x.sign)+(fin(x.degree)?' '+esc(dms(x.degree)):''),esc(x.house),esc(x.motion),esc(x.star)+' · '+esc(x.pada),esc(x.rashiLord),esc(x.starLord),esc(x.subLord),esc(x.avastha)]))+
 '<details open><summary><b>Mudda Vimshottari · classical age / birth star start</b></summary><p>Start lord from completed age plus birth Nakshatra number minus two, modulo nine. Duration is proportional to the exact return-to-return year, using the 120-year Vimshottari weights. Reference: K.S. Charak, A Textbook of Varshaphala, Mudda Dasha.</p>'+body('mudda')+'</details>'+
 '<details><summary><b>Annual-Moon balance · sample-style alternative (exploratory)</b></summary><p>Uses annual Moon Nakshatra and elapsed fraction; the first lord can recur at the end. This is not the same as classical age-based Mudda, and the sample’s exact calculation convention is not established.</p>'+body('annual-moon')+'</details></section>';
}
root.KUNDLI_REPORT=Object.freeze({EVENT_TOPICS:Object.freeze(KP_EVENTS.map(x=>Object.freeze({...x,core:Object.freeze(x.core.slice()),support:Object.freeze(x.support.slice()),competing:Object.freeze(x.competing.slice())}))),selectedNatal,birthInstant,dateTree,kpData,kpRoles,kpReport,kpHTML,planetKpProfile,kpImpact,periodKpCheck,cuspPromise,kpTiming,kpPromiseReport,kpPromiseHTML,narrative,narrativeHTML,annualPeriods,longitudeRows,annualHTML,fmt});
if(typeof module!=='undefined'&&module.exports)module.exports=root.KUNDLI_REPORT;
})(typeof window!=='undefined'?window:globalThis);
