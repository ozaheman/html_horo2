/* Agent47: bounded multi-year astronomical sampling and finer symbolic timing.
   No claims of observed events, continuous transit windows or probabilities. */
(function(root){
'use strict';
const F=Number.isFinite,DAY=86400000,HOUR=3600000,ORDER=['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'],Y=[7,20,6,10,7,18,16,19,17],MAX_COARSE=300,MAX_REFINE=12,MAX_POINTS=420,MAX_EVENTS=6,mod=(x,n=12)=>(x%n+n)%n;
const O=()=>root.LIFETIME_TIMING_OVERLAY,V=()=>root.EVENT_VERIFICATION,K=()=>root.KUNDLI_REPORT,LF=()=>root.LIFETIME_EVENT_GRAPH;
const good=x=>x==='supportive'||x==='mixed',caution=x=>x==='challenging'||x==='mixed',valid=x=>['supportive','mixed','challenging','neutral'].includes(x);
const year=(t,o)=>new Date(t+o*HOUR).getUTCFullYear(),uniq=x=>[...new Set(x)];
const ELECTION_MAP=Object.freeze({business:'business',career:'job',jobchange:'job',marriage:'marriage',property:'house',travel:'travel',partnership:'general',education:'general'});
function subdivide(pd){
 if(!pd||!F(pd.fullStart)||!F(pd.fullEnd)||!F(pd.start)||!F(pd.end)||pd.fullEnd<=pd.fullStart||pd.start<pd.fullStart||pd.end>pd.fullEnd||pd.end<=pd.start||!ORDER.includes(pd.lord))return [];
 const n=ORDER.indexOf(pd.lord),d=pd.fullEnd-pd.fullStart;let acc=0;
 return Array.from({length:9},(_,i)=>{const k=(n+i)%9,a=pd.fullStart+d*acc/120;acc+=Y[k];const b=i===8?pd.fullEnd:pd.fullStart+d*acc/120;return {lord:ORDER[k],start:Math.ceil(Math.max(a,pd.start)),end:Math.ceil(Math.min(b,pd.end)),fullStart:a,fullEnd:b};}).filter(x=>x.start<x.end);
}
function sookshma(tree){
 const out=[];for(const m of tree??[])for(const a of m.ads??[])for(const p of a.pds??[])for(const s of subdivide(p))out.push({...s,md:m.lord,ad:a.lord,pd:p.lord});return out.sort((a,b)=>a.start-b.start);
}
function periodAt(periods,t){let lo=0,hi=(periods?.length??0)-1;while(lo<=hi){const i=(lo+hi)>>1,p=periods[i];if(t<p.start)hi=i-1;else if(t>=p.end)lo=i+1;else return p;}return null;}
// Explicit equal 12-part experimental convention, not a claimed universal Jaimini rule.
function charaSubperiods(chara){
 const reverse=/reverse/i.test(chara?.direction??''),out=[];
 for(const m of chara?.periods??[]){if(!F(m.start)||!F(m.end)||!Number.isInteger(m.signIndex))continue;const d=m.end-m.start;
  for(let i=0;i<12;i++){const signIndex=mod(m.signIndex+(reverse?-i:i)),start=Math.ceil(m.start+d*i/12),end=i===11?m.end:Math.ceil(m.start+d*(i+1)/12);
   out.push({md:m.sign,signIndex,sign:root.JEMINI_PREDICTION?.SIGNS?.[signIndex]??['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'][signIndex],start,end,mdStart:m.start,mdEnd:m.end});}
 }return out;
}
function plan(life,{start,end,stepDays=14,ids=[],thresholds=V().DEFAULT,refine=MAX_REFINE}={}){
 const p=V().policy(thresholds),chosen=uniq(ids).filter(id=>life.events.some(e=>e.id===id));
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=end||start<life.start||end>life.end||end-start>5*366*DAY||year(end-1,life.offset)-year(start,life.offset)>5||!Number.isInteger(stepDays)||stepDays<7||stepDays>90||!Number.isInteger(refine)||refine<0||refine>MAX_REFINE||!chosen.length||chosen.length>MAX_EVENTS||!p)return {error:'Select a range wholly within lifetime (up to five years), 7–90 day spacing, 1–6 activities and valid thresholds.'};
 const count=Math.ceil((end-start)/(stepDays*DAY));if(count>MAX_COARSE)return {error:'Coarse sample budget exceeded.'};
 const regular=Array.from({length:count},(_,i)=>start+i*stepDays*DAY);
 if(regular.at(-1)!==end-1)regular.push(end-1);
 const w=V().windows(life,{start,end,ids:chosen,thresholds:p});
 if(w.error)return w;
 const candidates=w.windows.filter(x=>x.supportive.length).map(x=>({index:x.index,start:x.start,end:x.end,md:x.md,ad:x.ad,pd:x.pd,tracks:x.supportive.map(y=>({id:y.id,name:y.name,support:y.support,competing:y.competing,coverage:y.coverage})),peak:Math.max(...x.supportive.map(y=>y.support))})).sort((a,b)=>b.peak-a.peak||b.tracks.length-a.tracks.length||a.start-b.start);
 const selected=candidates.slice(0,refine),additional=new Set();
 for(const c of selected){const n=Math.min(9,Math.max(2,Math.ceil((c.end-c.start)/(2*DAY))+1));for(let i=0;i<n;i++)additional.add(c.start+Math.floor((c.end-1-c.start)*i/(n-1)));}
 const base=new Set(regular),times=uniq([...regular,...additional]).sort((a,b)=>a-b).map(at=>({at,phase:base.has(at)?additional.has(at)?'coarse + refined':'coarse':'refined'}));
 if(times.length>MAX_POINTS)return {error:'Total sample budget exceeded.'};
 return {start,end,offset:life.offset,ids:chosen,thresholds:p,stepDays,coarseCount:regular.length,refinedCount:times.length-regular.length,times,candidates:selected,eligible:candidates.length,chronologyCoverage:w.coverage};
}
function summarizeEvidence(e,sd,ca,ctx,ev,p){
 const r=e.base??{},baseTone=V().tone(r.support,r.competing,r.coverage,p);
 const a=e.annual?.rows?.some(x=>x.impact?.status==='undetermined')?'undetermined':e.annual?.status;
 const layers={fastKP:e.fast?.status??'undetermined',slow:e.slow?.status??'undetermined',annual:a??'undetermined',sbc:e.sbc?.status??'undetermined'};
 const values=Object.values(layers),known=values.filter(valid).length,reinforcing=values.filter(good).length,competing=values.filter(caution).length;
 const strict=!!(e.promise?.matched&&e.timing?.qualifies&&e.fast?.matched&&e.annual?.matched&&known===4);
 let fine=null;if(sd&&ctx?.profiles&&K()?.periodKpCheck)fine=K().periodKpCheck(ctx.profiles[sd.lord],ev);
 let chara=null;if(ca&&F(ctx?.natal?.asc?.sid)&&root.JEMINI_PREDICTION?.aspectedSigns){const asc=Math.floor(mod(ctx.natal.asc.sid,360)/30),hs=[ca.signIndex,...root.JEMINI_PREDICTION.aspectedSigns(ca.signIndex)].map(s=>mod(s-asc)+1),q=LF().route(hs,ev);chara={houses:hs,core:q.core,support:q.supportHouses,competing:q.competing,tone:V().tone(Math.round(q.support*100),q.compete*100,100,p)};}
 const candidate=V().positive(baseTone),tone=baseTone==='undetermined'||known!==4?'undetermined':candidate&&reinforcing>=2?(competing||baseTone==='mixed'?'mixed':'supportive'):competing?'challenging':'neutral';
 return {id:e.id,name:e.name,base:r,baseTone,layers,known,reinforcing,competing,candidate,reinforced:candidate&&known===4&&reinforcing>=2,strict,tone,fine:fine?{status:fine.status,matched:fine.matched,star:fine.star,sub:fine.sub,ssl:fine.ssl}:null,chara,annualYear:e.annual?.year??null,benefic:e.sbc?.benefic??[],malefic:e.sbc?.malefic??[],gate:e.verdict?.label??'Unknown'};
}
const rank=(a,b)=>Number(b.event.strict)-Number(a.event.strict)||b.event.reinforcing-a.event.reinforcing||a.event.competing-b.event.competing||(b.event.base.support??-1)-(a.event.base.support??-1)||a.at-b.at;
function episodes(p,points){
 const out=[];
 for(const c of p.candidates)for(const t of c.tracks){
  const samples=points.filter(x=>x.at>=c.start&&x.at<c.end).flatMap(x=>{const e=x.events.find(y=>y.id===t.id);return e?[{at:x.at,event:e,sd:x.sd,ca:x.ca}]:[];});
  const qualified=samples.filter(x=>x.event.reinforced),peak=[...qualified].sort(rank)[0]??null;
  const later=peak?samples.find(x=>x.at>peak.at&&x.event.known===4&&(!x.event.reinforced||rank(peak,x)<0&&(x.event.reinforcing<peak.event.reinforcing||x.event.competing>peak.event.competing||peak.event.strict&&!x.event.strict))):null;
  out.push({...c,id:t.id,name:t.name,base:t,samples:samples.length,known:samples.filter(x=>x.event.known===4).length,reinforced:qualified.length,first:qualified[0]?.at??null,peak:peak?{at:peak.at,event:peak.event,sd:peak.sd,ca:peak.ca}:null,last:qualified.at(-1)?.at??null,weakened:later?.at??null});
 }
 return out.sort((a,b)=>Number(!!b.peak)-Number(!!a.peak)||(b.peak&&a.peak?rank(a.peak,b.peak):0)||b.base.support-a.base.support||a.start-b.start);
}
function reportYears(p,points,life){
 const lo=year(p.start,p.offset),hi=year(p.end-1,p.offset);
 return Array.from({length:hi-lo+1},(_,i)=>{const y=lo+i,all=points.filter(x=>year(x.at,p.offset)===y);
  const rows=p.ids.map(id=>{const event=life.events.find(e=>e.id===id),rs=all.flatMap(x=>{const e=x.events.find(q=>q.id===id);return e?[{at:x.at,event:e,sd:x.sd,ca:x.ca}]:[];}),known=rs.filter(x=>x.event.known===4&&x.event.baseTone!=='undetermined'),reinforced=known.filter(x=>x.event.reinforced),peak=[...reinforced].sort(rank)[0]??null;
   return {id,name:event.name,samples:all.length,known:known.length,reinforced:reinforced.length,strict:known.filter(x=>x.event.strict).length,mixed:known.filter(x=>x.event.tone==='mixed').length,challenging:known.filter(x=>x.event.tone==='challenging').length,peak};});
  return {year:y,samples:all.length,rows};
 });
}
async function scan(ctx,opts={}){
 if(!ctx?.life||!O().current(ctx))return {status:'unavailable',error:'Active profile or timing provider unavailable.'};
 const {live=()=>true,onProgress=()=>{},yieldUI=()=>new Promise(r=>setTimeout(r,0)),inspect=O().inspect,annual=null}=opts,p=plan(ctx.life,opts);
 if(p.error)return {status:'unavailable',error:p.error};
 const sds=sookshma(ctx.tree),chara=opts.chara??V().charaContext(ctx.natal,ctx.life),cas=charaSubperiods(chara),points=[],a=annual??root.INTEGRATED_EVENT_TIMING?.makeAnnualProvider(ctx.natal,ctx.birth,{maxYears:8,profileScoped:true,birthJD:ctx.at/DAY+2440587.5});
 for(const t of p.times){
  if(!live()||!O().current(ctx))return {status:'cancelled',points:[]};
  const sd=periodAt(sds,t.at),ca=periodAt(cas,t.at);
  let raw;try{raw=await inspect(ctx,t.at,p.ids,{annual:a});}catch(e){raw={error:e.message,events:[]};}
  const events=(raw?.events??[]).map(e=>summarizeEvidence(e,sd,ca,ctx,ctx.life.events.find(x=>x.id===e.id),p.thresholds));
  points.push({...t,sd,ca,md:raw?.md??null,ad:raw?.ad??null,pd:raw?.pd??null,source:raw?.source??'Unavailable',error:raw?.error??null,events});
  if(points.length%4===0){onProgress(points.length,p.times.length);await yieldUI();}
 }
 if(!live()||!O().current(ctx))return {status:'cancelled',points:[]};
 return {status:points.some(x=>x.error||!x.sd||!x.ca||x.events.length!==p.ids.length||x.events.some(e=>e.tone==='undetermined'||!e.fine||e.fine.status==='undetermined'))?'partial':'calculated',plan:p,points,episodes:episodes(p,points),years:reportYears(p,points,ctx.life),annualCharts:a?.info?.yearCharts??null,sdCount:sds.length,charaADCount:cas.length};
}
// Narrow event-election search inside a qualifying Dasha window. Explicit
// action map; no health, conception or financial-return election.
async function election(ctx,c,{start,end,place,stepMinutes=60,live=()=>true,onProgress=()=>{},yieldUI=()=>new Promise(r=>setTimeout(r,0)),snapshot=root.YOGA_ACTIVATION_TIMELINE?.snapshot,assess=root.SBC_MUHURTA_FINDER?.assess,ascAt=null}={}){
 const mapped=ELECTION_MAP[c?.id],U=root.SBC_MUHURTA_RULES,validPlace=U?.validPlace;
 if(!O().current(ctx)||!mapped||!c?.peak||!F(c.start)||!F(c.end)||!validPlace?.(place)||!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||end<=start||end-start>3*DAY||start<c.start||end>c.end||![30,60,120].includes(stepMinutes)||typeof assess!=='function'||typeof snapshot!=='function')return {status:'unavailable',error:'Select a reinforced mapped activity, valid location and up to 3 days inside its Dasha window.'};
 const n=Math.ceil((end-start)/(stepMinutes*60000));if(n>72)return {status:'unavailable',error:'Election sample budget 72; narrow dates or increase spacing.'};
 const asc=ascAt??(t=>root.computeAsc(t/DAY+2440587.5,place.lat,place.lon,place.offset,ctx.birth.ayan,1)),cache=new Map(),rows=[];
 for(let i=0;i<n;i++){if(!live()||!O().current(ctx))return {status:'cancelled',rows:[]};const at=start+i*stepMinutes*60000,idx=LF().indexAt(ctx.life,at),w=ctx.life.intervals[idx];
  try{const v=await snapshot(at,ctx.natal,ctx.birth,w.periods);const r=assess({report:v.sbc?.report,at,place,asc:asc(at),ascAt:asc,natalAsc:ctx.natal.asc,event:mapped,cache,nameBasis:'birth',janmaBasis:'profile',motion:'requested',solarCycle:27,mandi:'phaladeepika',allowTuesday:false,allowYoga:false});rows.push({at,status:r.status,moon:r.moon?.name,lagna:r.ascSign,reason:r.reason,blocked:(r.blocked??[]).map(x=>x.label),conditional:(r.conditional??[]).map(x=>x.label),unknown:(r.unknown??[]).map(x=>x.label),checks:r.checks??[]});}
  catch(e){rows.push({at,status:'unknown',reason:e.message,checks:[]});}
  if((i+1)%4===0){onProgress(i+1,n);await yieldUI();}
 }
 if(!live()||!O().current(ctx))return {status:'cancelled',rows:[]};
 return {status:rows.some(x=>x.status==='unknown')?'partial':'calculated',event:mapped,activity:c.name,place,start,end,stepMinutes,rows};
}
function csv(r){const q=x=>'"'+String(x??'').replace(/^[=+@-]/,m=>"'"+m).replace(/"/g,'""')+'"';return [['UTC sample','Phase','Activity','Support %','Competing %','Known weight %','MD','AD','PD','Sookshma','Sookshma KP','Chara MD','Chara AD variant','Fast KP','Slow','Annual','SBC','Known layers','Reinforcing layers','Competing layers','Strict match','Tone'],...r.points.flatMap(x=>x.events.map(e=>[new Date(x.at).toISOString(),x.phase,e.name,e.base.support,e.base.competing,e.base.coverage,x.md,x.ad,x.pd,x.sd?.lord,e.fine?.status,x.ca?.md,x.ca?.sign,e.layers.fastKP,e.layers.slow,e.layers.annual,e.layers.sbc,e.known,e.reinforcing,e.competing,e.strict,e.tone]))].map(a=>a.map(q).join(',')).join('\r\n');}
root.MULTIYEAR_FORECAST=Object.freeze({plan,subdivide,sookshma,periodAt,charaSubperiods,summarizeEvidence,episodes,reportYears,scan,election,csv,ELECTION_MAP,MAX_EVENTS,MAX_POINTS,MAX_REFINE});
if(typeof module!=='undefined'&&module.exports)module.exports=root.MULTIYEAR_FORECAST;
})(typeof window!=='undefined'?window:globalThis);
