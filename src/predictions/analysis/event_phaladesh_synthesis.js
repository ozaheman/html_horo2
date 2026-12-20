/* Agent52: event-specific, explainable Phaladesh over exact Dasha windows
 * plus separately sampled contextual methods. No new weighted model. */
(function(root){
'use strict';
const F=Number.isFinite,DAY=86400000,HOUR=3600000,MAX_AGE=121,H=Array.from({length:12},(_,i)=>i+1),G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],V=()=>root.EVENT_VERIFICATION,O=()=>root.LIFETIME_TIMING_OVERLAY,MS=()=>root.MULTI_SYSTEM_TIMING,LF=()=>root.LIFETIME_EVENT_GRAPH,HR=()=>root.HISTORICAL_REFINEMENT,good=t=>t==='supportive'||t==='mixed',bad=t=>t==='challenging'||t==='mixed',known=t=>['supportive','challenging','mixed','neutral'].includes(t),unique=a=>[...new Set(a)],houses=a=>Array.isArray(a)&&a.every(x=>H.includes(x)),hs=a=>a?.length?a.map(h=>'H'+h).join(', '):'—',inter=(a,b)=>a.filter(x=>b.includes(x)),sortH=a=>unique(a).sort((a,b)=>a-b),round=x=>Math.round(x*100)/100;
const GUIDE='docs/kp/kp-astrology-master-guide-v2.md · Complete Event House Groups Dictionary / Quick-Reference Matrix';
const SOURCE='src/predictions/analysis/lifetime_event_graph.js · Agent44 unchanged event-house routes and original 100-point rule scores';
const MAP=Object.freeze({income:[['wealth','direct']],career:[['job','employment-specific']],partnership:[['business','related (commercial activity, not every partnership)']],gain:[['suddenGain','narrow (sudden gain only)']],loss:[['suddenLoss','narrow (sudden loss only)']],routine:[['job','related (service, not daily routine overall)']],promotion:[['promotion','direct']],marriage:[['marriage','direct']],children:[['childbirth','related (family theme only; no fertility or medical inference)']],jobchange:[['job','related (employment continuity, not a job-change rule)']],property:[['property','direct']],business:[['business','direct']],education:[['basicEducation','basic study'],['higherEducation','higher study']],travel:[['foreignTravel','narrow (foreign/away travel only)']],obligations:[['loan','borrowing only'],['repayment','repayment only']]});
const routeTone=(s,c)=>s?c?'mixed':'supportive':c?'challenging':'neutral';
function guideDefs(){const e=root.KP_PREDICTION_15?.EVENTS??{};return Object.fromEntries(Object.entries(e).map(([id,x])=>[id,{id,label:x.label,cusp:x.cusp,positive:x.positive.slice(),negative:x.negative.slice(),promise:(x.promise??x.positive).slice(),note:x.note}]));}
function validCusps(d){return !d?.error&&!d?.warning&&Array.isArray(d?.cuspLords)&&d.cuspLords.length===12&&new Set(d.cuspLords.map(x=>x.house)).size===12&&H.every(h=>d.cuspLords.some(x=>x.house===h&&F(x.sid)&&G.includes(x.subLord)));}
function guideNatal(life,data,p={},defs=guideDefs()){
 const out={};for(const e of life.events){out[e.id]=(MAP[e.id]??[]).map(([id,scope])=>{
  const x=defs[id];if(!x)return {id,scope,status:'undetermined',source:GUIDE,reason:'Configured guide rule is unavailable.'};
  const c=validCusps(data)?data.cuspLords.find(c=>c.house===x.cusp):null,link=p[c?.subLord]?.combined,k=houses(link),hit=k?inter(x.positive,link):[],deny=k?inter(x.negative,link):[],targets=id==='wealth'?[2,6,10]:x.promise;
  // Promotion is an explicitly MD+AD timing rule in the guide; display cusp
  // route as context, not a fabricated prerequisite. Other guide CSL tests
  // are any-of as stated; no all-of wealth threshold invented.
  const contextOnly=id==='promotion',matched=k&&!contextOnly?inter(targets,link).length>0:null;
  return {...x,scope,source:GUIDE,trackCusp:e.cusp,cuspDifferent:e.cusp!==x.cusp,csl:c?.subLord??null,signification:k?link:null,hit,deny,targets,matched,status:!k?'undetermined':contextOnly?'neutral':routeTone(matched,deny.length>0),basis:contextOnly?'Promotion source gate is MD+AD timing; cusp shown as context':id==='wealth'?'Any H2/H6/H10; H11 alone insufficient':'Any listed promise house; caution not automatic cancellation'};
 });}
 return out;
}
function guidePeriod(g,w,p){
 if(!g?.positive||!w)return {status:'undetermined',matched:null};
 const md=p[w.md],ad=p[w.ad],roles=[['MD',w.md,md],['AD',w.ad,ad],['PD',w.pd,p[w.pd]]].map(([level,lord,x])=>({level,lord,stellar:houses(x?.starHouses)?x.starHouses:null,combined:houses(x?.combined)?x.combined:null,sub:houses(x?.subHouses)?x.subHouses:null,ssl:houses(x?.sslHouses)?x.sslHouses:null})),combinedMode=['promotion','suddenGain','suddenLoss'].includes(g.id),field=combinedMode?'combined':'stellar';
 const ok=roles.slice(0,2).every(x=>houses(x[field])),u=ok?sortH(roles.slice(0,2).flatMap(x=>x[field])):null,hit=ok?inter(g.positive,u):[],deny=ok?inter(g.negative,u):[];
 let matched=null,basis=combinedMode?'MD+AD combined significations':'MD+AD direct stellar house overlap (context only; no source-specific complete timing gate)';
 if(ok&&g.id==='promotion'){matched=[10,11].every(h=>u.includes(h));basis+=' · both H10 and H11 required';}
 else if(ok&&g.id==='suddenGain'){matched=u.includes(8)&&[2,6,11].some(h=>u.includes(h));basis+=' · H8 plus any H2/H6/H11';}
 else if(ok&&g.id==='suddenLoss'){matched=u.includes(8)&&u.includes(12);basis+=' · H8 and H12';}
 return {roles,union:u,hit,deny,matched,basis,status:!ok?'undetermined':combinedMode?routeTone(matched,deny.length>0):routeTone(hit.length>0,deny.length>0)};
}
function anniversary(at,offset,age){const t=new Date(at+offset*HOUR),y=t.getUTCFullYear()+age,m=t.getUTCMonth(),d=Math.min(t.getUTCDate(),new Date(Date.UTC(y,m+1,0)).getUTCDate());return Date.UTC(y,m,d,t.getUTCHours(),t.getUTCMinutes(),t.getUTCSeconds(),t.getUTCMilliseconds())-offset*HOUR;}
function bins(life,mode='year'){
 if(!life||!F(life.start)||!F(life.end)||life.start>=life.end||!F(life.at)||!F(life.offset)||Math.abs(life.offset)>14||!['year','age'].includes(mode))return [];
 const lo=new Date(life.start+life.offset*HOUR).getUTCFullYear(),hi=new Date(life.end-1+life.offset*HOUR).getUTCFullYear();if(hi-lo>125)return [];
 let out=[];if(mode==='year'){for(let y=lo;y<=hi;y++){const a=Date.UTC(y,0,1)-life.offset*HOUR,b=Date.UTC(y+1,0,1)-life.offset*HOUR;out.push({key:String(y),label:String(y),start:Math.max(life.start,a),end:Math.min(life.end,b),partial:a<life.start||b>life.end});}}
 else for(let age=0;age<=MAX_AGE;age++){const a=anniversary(life.at,life.offset,age),b=anniversary(life.at,life.offset,age+1);if(a>=life.end)break;if(b<=life.start)continue;out.push({key:String(age),label:'Age '+age,start:Math.max(a,life.start),end:Math.min(b,life.end),partial:a<life.start||b>life.end});}
 return out.filter(x=>x.start<x.end);
}
function selection(life,ids){return Array.isArray(ids)&&Array.isArray(life?.events)?unique(ids).map(id=>life.events.find(e=>e.id===id)).filter(Boolean):[];}
function policy(p){return V()?.policy(p??V()?.DEFAULT)??null;}
function row(e,w,p){
 const s=e.scores?.[w.index]??[],a=s[0],b=s[1],c=s[2],tone=V().tone(a,b,c,p);
 return {id:e.id,name:e.name,support:F(a)?a:null,competing:F(b)?b:null,coverage:F(c)?c:null,tone};
}
function segments(life,{start,end,ids,thresholds}={}){
 const es=selection(life,ids),p=policy(thresholds);if(!p||!es.length||!Array.isArray(life?.intervals)||!F(start)||!F(end)||end<=start||start<life.start||end>life.end)return {status:'unavailable',error:'Select a valid period, activity and evidence thresholds.',windows:[]};
 const out=[];let prior=start;
 for(const w of life.intervals){if(w.end<=start||w.start>=end)continue;const a=Math.max(start,w.start),b=Math.min(end,w.end);if(!F(a)||!F(b)||b<=a||a<prior)return {status:'unavailable',error:'Dasha chronology contains invalid/overlapping intervals.',windows:[]};
  const rows=es.map(e=>row(e,w,p));out.push({index:w.index,start:a,end:b,md:w.md,ad:w.ad,pd:w.pd,rows,supportive:rows.filter(x=>good(x.tone)).map(x=>x.id),clean:rows.filter(x=>x.tone==='supportive').map(x=>x.id),caution:rows.filter(x=>bad(x.tone)).map(x=>x.id)});prior=b;
 }
 const covered=out.reduce((s,w)=>s+w.end-w.start,0);return {status:covered===end-start?'calculated':'partial',windows:out,start,end,covered,ids:es.map(x=>x.id),thresholds:p};
}
function summarize(life,s){
 if(!s?.windows||s.error)return s;
 const duration=s.end-s.start,rows=s.ids.map(id=>{
  const e=life.events.find(x=>x.id===id);let k=0,ss=0,cc=0,sup=0,challenge=0,mix=0,clean=0,peak=null;
  for(const w of s.windows){const x=w.rows.find(r=>r.id===id),d=w.end-w.start;if(!known(x.tone))continue;k+=d;ss+=d*x.support;cc+=d*x.competing;if(good(x.tone))sup+=d;if(bad(x.tone))challenge+=d;if(x.tone==='mixed')mix+=d;if(x.tone==='supportive')clean+=d;if(!peak||x.support>peak.support)peak={...x,index:w.index,start:w.start,end:w.end};}
  const support=k?round(ss/k):null,competing=k?round(cc/k):null;
  return {id,name:e.name,support,competing,knownMs:k,coverage:round(k/duration*100),supportMs:sup,cautionMs:challenge,mixedMs:mix,cleanMs:clean,peak,tone:k!==duration?'undetermined':V().tone(support,competing,100,s.thresholds),source:SOURCE};
 });
 const pairs=new Map();let concurrency=0,cleanConcurrency=0;const episodes=[];
 for(const w of s.windows){const a=w.supportive,d=w.end-w.start;if(a.length<2)continue;concurrency+=d;if(w.clean.length>=2)cleanConcurrency+=d;
  const sig=a.slice().sort().join('|'),last=episodes.at(-1);if(last&&last.end===w.start&&last.signature===sig&&last.caution.join('|')===w.caution.join('|')){last.end=w.end;last.count++;}else episodes.push({start:w.start,end:w.end,signature:sig,ids:a,caution:w.caution,count:1});
  for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const ids=[a[i],a[j]].sort(),key=ids.join('|'),p=pairs.get(key)??{ids,ms:0,cleanMs:0,intervals:0};p.ms+=d;p.intervals++;if(ids.every(x=>w.clean.includes(x)))p.cleanMs+=d;pairs.set(key,p);}
 }
 return {...s,rows,concurrencyMs:concurrency,cleanConcurrencyMs:cleanConcurrency,pairs:[...pairs.values()].sort((a,b)=>b.ms-a.ms),episodes};
}
function report(life,{mode='year',ids,thresholds}={}){
 const groups=bins(life,mode),p=policy(thresholds),es=selection(life,ids);if(!p||!groups.length||!es.length)return {status:'unavailable',error:'Choose at least one activity and valid thresholds.',groups:[]};
 const chosen=es.map(e=>e.id),out=[];for(const g of groups){const s=summarize(life,segments(life,{...g,ids:chosen,thresholds:p}));if(s.error)return {...s,groups:[]};const {windows,...rest}=s;out.push({...g,...rest,evidenceStatus:s.rows.some(x=>x.knownMs!==g.end-g.start)?'partial':s.status,windowCount:windows.length});}
 return {status:out.some(x=>x.evidenceStatus==='partial')?'partial':'calculated',mode,ids:chosen,thresholds:p,groups:out,source:SOURCE};
}
function divisional(e){const n=e.natal,seen=new Set();return [n?.d9,n?.d10,n?.div].filter(x=>x&&!seen.has(x.div)&&seen.add(x.div)).map(x=>({div:x.div,lord:x.lord,house:x.house??null,d1Lord:x.d1Lord,dignity:x.dignity,tulyaHouse:x.tulyaHouse??null,route:x.route??null,tulyaRoute:F(x.tulyaHouse)?LF()?.route([x.tulyaHouse],e)??null:null}));}
function inspect(life,w,id,{guides={},profiles={},legacy=null,sample=null,thresholds}={}){
 const e=life.events.find(x=>x.id===id),p=policy(thresholds);if(!e||!w||!p)return null;const actual=life.intervals.find(x=>x.index===w.index);if(!actual)return null;
 const d=LF()?.details(life,w.index,[id],p.support)?.rows[0],base=row(e,actual,p),g=(guides[id]??[]).map(x=>({natal:x,period:guidePeriod(x,actual,profiles)})),n=e.natal,parts=d?.parts??[],supports=parts.filter(x=>F(x.support)&&x.support>0),competes=parts.filter(x=>F(x.compete)&&x.compete>0),unknown=parts.filter(x=>!F(x.support)||!F(x.compete));
 const usable=sample&&F(sample.at)&&sample.at>=w.start&&sample.at<w.end?sample.events?.find(x=>x.id===id):null;
 const natalTone=n?.promise?.status??'undetermined',kpPeriod=usable?.methods?.find(x=>x.id==='kpPeriod'),strict=usable?.strict??null;
 const phrases=[base.tone==='supportive'?'Original Dasha rule score clears the support threshold without clearing the competing threshold.':base.tone==='mixed'?'Both original support and competing thresholds are met; do not resolve the contradiction by averaging them.':base.tone==='challenging'?'Competing rule evidence clears the threshold; this does not establish an adverse event.':base.tone==='neutral'?'Neither original threshold is met.':'Original Dasha evidence is incomplete.'];
 if(natalTone==='undetermined')phrases.push('KP natal promise is unavailable.');else if(n?.promise?.matched)phrases.push('The inherited KP natal screen matches; this is a symbolic prerequisite, not an occurrence guarantee.');else phrases.push('The inherited KP natal screen does not match.');
 if(usable)phrases.push('At the selected sampled instant, '+usable.supporting+' of '+usable.known+' known method layers have support and '+usable.caution+' have caution (may overlap). '+(strict===true?'Inherited strict gate matched.':strict===false?'Inherited strict gate did not match.':'Strict gate incomplete.')+(kpPeriod?.matched===false&&n?.promise?.matched?' Natal screen matches, but the sampled KP period gate does not; no delay duration is inferred.':''));
 else phrases.push('No multi-system sample inside this selected interval; current transit, SBC and annual alignment are not asserted.');
 const legacyRows=legacy?.rows&&root.KP_REGISTRY_AUDIT?legacy.rows.filter(x=>x.eligible&&x.track===id).map(x=>{const natal=legacy.byId?.[x.id],t=root.KP_REGISTRY_AUDIT.timeline(life,x,natal,profiles,{start:w.start,end:w.end}).rows?.[0];return {id:x.id,name:x.name,cusp:x.cusp,houses:x.houses,planets:x.planets,source:x.source,conflict:!!x.conflict,natal:natal?.status??'unknown',period:t?.status??'unknown',tone:t?.tone??'undetermined',found:t?.found??null,missing:t?.missing??null};}):null;
 const yoga=(d?.yogaIds??[]).map((key,i)=>{const x=life.expanded?.rows?.find(y=>y.id===key);return {id:key,title:d.yogaTitles?.[i]??key,source:x?.source??x?.reference??null};});
 return {id,name:e.name,base,w:{...actual,start:w.start,end:w.end},natal:n,core:e.core,support:e.support,competing:e.competing,cusp:e.cusp,divisions:divisional(e),guide:g,legacy:legacyRows,supports,competes,unknown,parts,ssl:d?.ssl??[],yoga,phrases,sample:usable?{at:sample.at,event:usable,source:sample.source}:null,source:SOURCE};
}
function wholeDays(life,b){const from=Math.ceil((b.start+life.offset*HOUR)/DAY)*DAY-life.offset*HOUR,end=Math.floor((b.end+life.offset*HOUR)/DAY)*DAY-life.offset*HOUR;return end>from?{from:O().fmt(from,life.offset).slice(0,10),to:O().fmt(end-1,life.offset).slice(0,10)}:null;}
async function samplePeriod(ctx,b,ids,opts={}){
 if(!ctx||!O()?.current(ctx)||!MS()||!b||!Array.isArray(ids)||ids.length<1||ids.length>6)return {status:'unavailable',error:'Select 1–6 activities and a valid profile for live samples.'};const d=wholeDays(ctx.life,b);if(!d)return {status:'unavailable',error:'No complete local dates in this period.'};
 return MS().scan(ctx,{...opts,...d,mode:'calendar',ids,stepDays:opts.stepDays??14});
}
function sampleSummary(r,ids,b){
 if(!r?.points?.length)return null;const selected=unique(ids),points=r.points.filter(x=>x.at>=b.start&&x.at<b.end&&x.events.some(e=>selected.includes(e.id))),pairs=new Map();
 const activities=selected.map(id=>{const es=points.flatMap(p=>p.events.filter(x=>x.id===id));return {id,...MS().summary(es,es.length),strictKnown:es.filter(x=>x.strictKnown).length};}).filter(x=>x.samples);
 for(const p of points){const a=p.events.filter(e=>selected.includes(e.id)&&e.strict===true).map(e=>e.id).sort();for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const ids=[a[i],a[j]],key=ids.join('|'),v=pairs.get(key)??{ids,count:0,dates:[]};v.count++;v.dates.push(p.at);pairs.set(key,v);}}
 return {points,activities,pairs:[...pairs.values()].sort((a,b)=>b.count-a.count),instants:points.length,source:'Agent50 multi-system sampled evidence; shared instant strict gates, not duration'};
}
function observations(life,raw,{thresholds,asOf=Date.now()}={}){
 const p=policy(thresholds);if(!p||!HR()||!Array.isArray(raw))return {error:'Historical comparison unavailable.',rows:[]};const accepted=[],rows=[],errors=raw.length>200?['At most 200 records compared; remaining records not evaluated.']:[];
 for(const a of raw.slice(0,200)){const r=HR().record(life,a,accepted,asOf);if(r.error){errors.push(r.error);continue;}accepted.push(r);const s=summarize(life,segments(life,{start:r.start,end:r.end,ids:[r.eventId],thresholds:p}));const x=s.rows?.[0],tones=unique(s.windows?.map(w=>w.rows[0].tone)??[]);rows.push({...r,name:x?.name??r.eventId,coverage:x?.coverage??null,tones,consistent:s.covered===r.end-r.start&&tones.length===1&&known(tones[0])?tones[0]:null,summary:x??null,intervals:s.windows?.length??0});}
 return {rows,errors,source:'Agent49 reported observations, compared with exact original PD overlap only; not a new validation metric'};
}
function csv(r){const q=x=>'"'+String(x??'').replace(/^[=+@-]/,m=>"'"+m).replace(/"/g,'""')+'"';return [['Group','Start UTC','End exclusive UTC','Activity','Original average support','Original average competing','Known duration %','Support days','Competing days','Mixed days','Status'],...r.groups.flatMap(g=>g.rows.map(x=>[g.label,new Date(g.start).toISOString(),new Date(g.end).toISOString(),x.name,x.support,x.competing,x.coverage,round(x.supportMs/DAY),round(x.cautionMs/DAY),round(x.mixedMs/DAY),x.tone]))].map(a=>a.map(q).join(',')).join('\r\n');}
const api={guideDefs,guideNatal,guidePeriod,anniversary,bins,segments,summarize,report,inspect,divisional,wholeDays,samplePeriod,sampleSummary,observations,csv,MAP,SOURCE,GUIDE};root.EVENT_PHALADESH_SYNTHESIS=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
