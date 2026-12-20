/* Agent45: bounded timing overlays on the lifetime Dasha chart.
 * Astronomical instants + traditional rule links, never outcome probabilities. */
(function(root){
'use strict';
const F=Number.isFinite,DAY=86400000,HOUR=3600000,JD0=2440587.5,MAX=64,MAX_EVENTS=4,SLOW=['Jupiter','Saturn','Rahu','Ketu'],AS={Jupiter:[5,7,9],Saturn:[3,7,10],Rahu:[],Ketu:[]},G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const mod=(x,n=12)=>(x%n+n)%n,sign=x=>F(x)?Math.floor(mod(x,360)/30):null,house=(s,a)=>Number.isInteger(s)&&Number.isInteger(a)?mod(s-a)+1:null,unique=x=>[...new Set(x)],key=b=>[b?.date instanceof Date?+b.date:b?.date,b?.name,b?.lat,b?.lon,b?.utcOff,b?.ayan,b?.ephem,root.NODE_MODE,!!root.sweLoaded].join('|');
const fmt=(t,o=0)=>F(t)&&F(o)&&Math.abs(t+o*HOUR)<8.64e15?new Date(t+o*HOUR).toISOString().slice(0,19).replace('T',' '):'—';
function localDateTime(date,time,offset){
 if(!F(offset)||Math.abs(offset)>14||typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||typeof time!=='string'||!/^\d{2}:\d{2}(:\d{2})?$/.test(time))return null;
 const hh=+time.slice(0,2),mm=+time.slice(3,5),ss=time.length===8?+time.slice(6,8):0;
 if(hh>23||mm>59||ss>59||+date.slice(0,4)<1000||+date.slice(0,4)>9998)return null;
 const t=Date.parse(date+'T'+time.slice(0,5)+':'+String(ss).padStart(2,'0')+'Z');if(!F(t)||new Date(t).toISOString().slice(0,10)!==date)return null;
 return t-offset*HOUR;
}
function birthInstant(b){const d=b?.date;if(!(d instanceof Date)||!F(+d)||b.utcOff==null||b.utcOff===''||!F(Number(b.utcOff)))return null;return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate(),d.getHours(),d.getMinutes(),d.getSeconds(),d.getMilliseconds())-Number(b.utcOff)*HOUR;}
function context(natal,birth,opts={}){
 const K=root.KUNDLI_REPORT,P=root.NATAL_PHALADESH,E=root.PHALADESH_EXTENDED,LF=root.LIFETIME_EVENT_GRAPH;
 const b={...birth,date:birth?.date instanceof Date?new Date(+birth.date):birth?.date},at=opts.at??birthInstant(b);
 if(!K||!P||!E||!LF||!F(at)||!F(natal?.asc?.sid)||!G.every(g=>F(natal?.planets?.[g]?.sid))||!b.ayan||b.ayan==='tropical'||!b.ephem||b.utcOff==null||b.utcOff===''||!F(Number(b.utcOff))||Math.abs(Number(b.utcOff))>14)return {error:'Valid sidereal birth chart, UTC offset and timing modules required.'};
 if(b.ephem==='swiss'&&(!root.sweLoaded||!root.swe)&&!opts.testProvider)return {error:'Swiss Ephemeris unavailable. No fallback to a different ephemeris.'};
 b.utcOff=Number(b.utcOff);
 const ph=opts.phaladesh??P.evaluate(natal,{birth:b,measured:P.measurements(natal,b,at/DAY+JD0)}),ex=opts.extended??E.evaluate(natal,{birth:b,phaladesh:ph}),kpData=opts.kpData??K.kpData(natal,b),profiles={};
 if(kpData&&!kpData.error&&!kpData.warning)for(const g of G)try{profiles[g]=K.planetKpProfile(g,kpData);}catch(_){profiles[g]=null;}
 const tree=opts.tree??K.dateTree(at,natal.planets.Moon.sid),life=opts.life??LF.evaluate(natal,{birth:b,at,tree,reference:opts.reference,phaladesh:ph,extended:ex,kpData});
 if(!life?.intervals?.length)return {error:life?.reason??'Lifetime chronology unavailable.'};
 return {birth:b,natal,at,tree,life,kpData,profiles,profileKey:key(b),primaryKey:key(root.BIRTH),kpComplete:G.every(g=>profiles[g]),testProvider:!!opts.testProvider};
}
function partnerContext(profile,options={}){
 const U=root.SBC_UI;
 if(!U?.partnerContext)return {error:'Saved-profile calculation module unavailable.'};
 if(profile?.ephem==='swiss'&&(!root.sweLoaded||!root.swe)&&!options.testProvider)return {error:'Swiss Ephemeris unavailable for partner.'};
 try{const c=U.partnerContext(profile);return context({asc:c.asc,planets:c.natal},c.birth,{...options,at:Math.round((c.birthJD-JD0)*DAY)});}catch(e){return {error:e.message};}
}
const current=ctx=>ctx&&!ctx.error&&(ctx.testProvider||key(ctx.birth)===ctx.profileKey&&key(root.BIRTH)===ctx.primaryKey);
function plan(start,end,stepHours=24){
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=end||!F(stepHours)||stepHours<1||stepHours>168||!Number.isSafeInteger(stepHours*HOUR)||end-start>366*DAY)return {error:'Select a valid range (up to 366 days) and 1–168 hour step.'};
 const count=Math.ceil((end-start)/(stepHours*HOUR));if(count>MAX)return {error:'This search would require '+count+' samples; maximum '+MAX+'. Narrow dates or increase step.',count};
 return {start,end,stepHours,times:Array.from({length:count},(_,i)=>start+i*stepHours*HOUR),count};
}
function slowRows(raw,natal,event){
 const a=sign(natal?.asc?.sid),rows=SLOW.map(g=>{const p=raw?.positions?.[g],h=house(sign(p?.sid),a);if(h==null)return {planet:g,status:'undetermined',house:null,sid:null};
  const seen=unique([h,...AS[g].map(x=>mod(h+x-2)+1)]),targets=unique([...event.core,...event.support]).filter(x=>seen.includes(x)),competing=event.competing.filter(x=>seen.includes(x));
  const nature=g==='Jupiter'?'supportive':'challenging',status=targets.length?(competing.length&&nature==='supportive'?'mixed':nature):competing.length?'mixed':'neutral';
  return {planet:g,sid:p.sid,sign:SIGNS[sign(p.sid)],house:h,speed:F(p.speed)?p.speed:null,motion:F(p.speed)?p.speed<0?'Retrograde':p.speed===0?'Stationary':'Direct':'Unknown speed',nature,status,targets,competing,method:['Rahu','Ketu'].includes(g)?'Occupancy only':'Occupancy + full classical sign aspects'};
 });
 return {rows,status:rows.some(x=>x.status==='undetermined')?'undetermined':rows.some(x=>x.status==='mixed')||rows.some(x=>x.status==='supportive')&&rows.some(x=>x.status==='challenging')?'mixed':rows.some(x=>x.status==='challenging')?'challenging':rows.some(x=>x.status==='supportive')?'supportive':'neutral'};
}
function promise(ctx,e){try{return ctx.kpComplete?root.KUNDLI_REPORT.cuspPromise(e,ctx.kpData,ctx.profiles):{matched:false,status:'undetermined'};}catch(_){return {matched:false,status:'undetermined'};}}
function combined(p,t,fast,annual,sbc,slow){
 const grades=[p.status,t.status,fast.status,annual.rows?.some(x=>x.impact?.status==='undetermined')?'undetermined':annual.status,sbc.status,slow.status],knownPositive=grades.some(x=>x==='supportive'||x==='mixed'),knownCaution=grades.some(x=>x==='challenging'||x==='mixed');
 if(grades.includes('undetermined'))return {tone:'undetermined',label:'Incomplete cross-check',knownPositive,knownCaution,qualified:false};
 if(!p.matched||!t.qualifies)return {tone:knownCaution?'mixed':'neutral',label:'Strict natal / Dasha KP gate not matched',knownPositive,knownCaution,qualified:false};
 if(!fast.matched)return {tone:knownCaution?'mixed':'neutral',label:'Dasha gate matched; no fast KP trigger',knownPositive,knownCaution,qualified:false};
 if(!annual.matched)return {tone:'mixed',label:'Fast trigger matched; annual Mudda not aligned',knownPositive,knownCaution,qualified:false};
 return {tone:knownCaution?'mixed':'supportive',label:knownCaution?'KP + annual aligned; competing context':'KP + annual aligned; no listed competing context',knownPositive,knownCaution,qualified:true};
}
function periodAt(ctx,t){const i=root.LIFETIME_EVENT_GRAPH.indexAt(ctx.life,t);return i<0?null:ctx.life.intervals[i];}
function annualProvider(ctx){return root.INTEGRATED_EVENT_TIMING.makeAnnualProvider(ctx.natal,ctx.birth,{maxYears:10,profileScoped:true,birthJD:ctx.at/DAY+JD0});}
function inspect(ctx,t,ids,{snapshot=root.YOGA_ACTIVATION_TIMELINE?.snapshot,annual=null}={}){
 const I=root.INTEGRATED_EVENT_TIMING,T=root.EVENT_BOUNDARY_TIMELINE,K=root.KUNDLI_REPORT;
 if(!current(ctx)||!F(t)||!I||!T||!K||typeof snapshot!=='function')return {at:t,error:'Selected profile or timing module unavailable.',events:[],slow:[]};
 const w=periodAt(ctx,t);if(!w)return {at:t,error:'Outside computed Dasha chronology.',events:[],slow:[]};
 const es=ctx.life.events.filter(e=>ids.includes(e.id)),lords=[w.md,w.ad,w.pd],periods=w.periods.map(p=>({level:p.level,lord:p.lord,start:p.start,end:p.end}));
 let raw,ar;try{raw=snapshot(t,ctx.natal,ctx.birth,periods);}catch(e){raw={error:e.message,sbc:{error:e.message}};}
 try{ar=(annual??annualProvider(ctx)).at(t);}catch(e){ar={error:e.message};}
 const events=es.map(e=>{
  const p=promise(ctx,e),timing=K.kpTiming(e,p,ctx.profiles,periods.map(q=>({level:q.level,period:q}))),fast=I.transitCheck(raw,ctx.profiles,e,lords),an=I.annualCheck(ar,e),sbc=T.sbcCheck(raw?.sbc,ctx.natal,e,lords),slow=slowRows(raw,ctx.natal,e),base=e.scores[w.index];
  // All actual planets share the same astronomical instant. Preserve each
  // layer separately rather than adding them to the Agent44 100-point model.
  return {id:e.id,name:e.name,base:{support:base[0],competing:base[1],coverage:base[2]},promise:{matched:p.matched,status:p.status,cusp:p.cusp??null},timing:{...timing,levels:timing.levels.map(x=>({level:x.level,period:x.period,check:x.check,star:x.profile?.star,sub:x.profile?.sub,ssl:x.profile?.ssl}))},fast,annual:an,sbc,slow,verdict:combined(p,timing,fast,an,sbc,slow)};
 });
 const slow=slowRows(raw,ctx.natal,{core:[],support:[],competing:[]}).rows;
 return {at:t,index:w.index,md:w.md,ad:w.ad,pd:w.pd,source:raw?.source??'Unavailable',error:raw?.error??null,slow,events,annualYear:ar?.year??null};
}
async function scan(ctx,{start,end,stepHours=24,ids=[],live=()=>true,onProgress=()=>{},yieldUI=()=>new Promise(r=>setTimeout(r,0)),snapshot,annual}={}){
 const p=plan(start,end,stepHours),selected=unique(ids).filter(id=>ctx?.life?.events.some(e=>e.id===id));
 if(p.error)return {status:'unavailable',error:p.error,points:[]};
 if(!current(ctx)||!selected.length||selected.length>MAX_EVENTS)return {status:'unavailable',error:'Select 1–4 event tracks and a valid profile.',points:[]};
 const a=annual??annualProvider(ctx),points=[];
 for(const t of p.times){if(!live()||!current(ctx))return {status:'cancelled',points:[]};points.push(inspect(ctx,t,selected,{snapshot,annual:a}));if(points.length%4===0){onProgress(points.length,p.count);await yieldUI();}}
 if(!live()||!current(ctx))return {status:'cancelled',points:[]};
 return {status:points.some(x=>x.error||x.events.length!==selected.length||x.events.some(e=>e.verdict.tone==='undetermined'))?'partial':'calculated',start,end,stepHours,offset:ctx.life.offset,ids:selected,name:ctx.life.name,points,annualCharts:a.info?.yearCharts??null,snapshotCount:points.length};
}
async function boundaries(ctx,{start,end,ids,live=()=>true,onProgress=()=>{},options={}}={}){
 const T=root.EVENT_BOUNDARY_TIMELINE;
 if(!current(ctx)||!T||!ctx.kpComplete||!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||end<=start||end-start>7*DAY||!Array.isArray(ids))return {status:'unavailable',error:'Boundary search needs full KP data and a range of 1 ms–7 days.'};
 const selected=ctx.life.events.filter(e=>ids.includes(e.id));if(!selected.length||selected.length>4)return {status:'unavailable',error:'Select 1–4 event routes.'};
 const kp={reference:start,end,offset:ctx.life.offset,events:selected.map(e=>({...e,promise:promise(ctx,e)})),profiles:ctx.profiles};
 return T.evaluate(kp,ctx.natal,ctx.tree,{birth:ctx.birth,maxDays:Math.min(7,(end-start)/DAY),maxCalls:12000,annualProvider:annualProvider(ctx),live:()=>live()&&current(ctx),onProgress,...options});
}
// Calendar-aligned merger preserving both exact half-open interval trees.
function pair(a,b){
 const A=a?.life??a,B=b?.life??b;
 if(!A?.intervals?.length||!B?.intervals?.length)return {status:'unavailable',error:'Two valid lifetime reports required.'};
 const start=Math.max(A.start,B.start),end=Math.min(A.end,B.end),windows=[];if(end<=start)return {status:'unavailable',error:'No shared calendar-date coverage.'};
 let i=0,j=0;while(i<A.intervals.length&&j<B.intervals.length){const x=A.intervals[i],y=B.intervals[j],s=Math.max(x.start,y.start,start),e=Math.min(x.end,y.end,end);if(s<e)windows.push({start:s,end:e,a:x.index,b:y.index});if(x.end<=y.end)i++;if(y.end<=x.end)j++;}
 return {status:windows.length?'calculated':'unavailable',start,end,windows,a:A,b:B,coverage:Math.round(10000*windows.reduce((s,w)=>s+w.end-w.start,0)/(end-start))/100,method:'Same UTC time; independent natal/Dasha scores. Shared minimum is a rule-link indicator, not a joint probability.'};
}
function pairPoint(p,id,t){
 const a=p.a.events.find(x=>x.id===id),b=p.b.events.find(x=>x.id===id);if(!a||!b)return null;
 const ia=root.LIFETIME_EVENT_GRAPH.indexAt(p.a,t),ib=root.LIFETIME_EVENT_GRAPH.indexAt(p.b,t);if(ia<0||ib<0)return null;
 const x=a.scores[ia],y=b.scores[ib];return {a:x[0],b:y[0],aCompeting:x[1],bCompeting:y[1],coverageA:x[2],coverageB:y[2],shared:F(x[0])&&F(y[0])?Math.min(x[0],y[0]):null,sharedCaution:F(x[1])&&F(y[1])?Math.max(x[1],y[1]):null,periodA:p.a.intervals[ia],periodB:p.b.intervals[ib]};
}
function pairSeries(p,id,start=p.start,end=p.end,threshold=60){
 const a=p.a.events.find(x=>x.id===id),b=p.b.events.find(x=>x.id===id);if(!a||!b||start>=end)return [];
 return p.windows.filter(w=>w.end>start&&w.start<end).map(w=>{const x=a.scores[w.a],y=b.scores[w.b],s=F(x[0])&&F(y[0])?Math.min(x[0],y[0]):null;return {...w,start:Math.max(w.start,start),end:Math.min(w.end,end),aScore:x[0],bScore:y[0],shared:s,compA:x[1],compB:y[1],both:F(s)&&s>=threshold};});
}
function historyRecord(record,offset,events){
 const e=events.find(x=>x.id===record?.eventId),date=record?.date,time=record?.time??'',title=String(record?.title??'').trim().slice(0,160);
 if(!e||typeof date!=='string'||typeof time!=='string')return {error:'Choose an event and date.'};
 const start=localDateTime(date,time||'00:00',offset);if(start==null)return {error:'Invalid recorded local date/time.'};
 return {id:String(record.id??Math.random().toString(36).slice(2)).slice(0,80),date,time,title,eventId:e.id,start,end:start+(time?1:DAY),precision:time?'instant':'day'};
}
function historyCompare(life,record){
 const e=life.events.find(x=>x.id===record.eventId);if(!e)return {error:'Event route unavailable.'};
 const intervals=life.intervals.filter(w=>w.end>record.start&&w.start<record.end),scores=intervals.map(w=>e.scores[w.index]),a=scores.map(x=>x[0]).filter(F),b=scores.map(x=>x[1]).filter(F),coverage=intervals.reduce((s,w)=>s+Math.min(w.end,record.end)-Math.max(w.start,record.start),0)/(record.end-record.start),range=x=>x.length?[Math.min(...x),Math.max(...x)]:null;
 return {support:range(a),competing:range(b),coverage:Math.round(coverage*10000)/100,known:scores.length&&scores.every(s=>F(s[0])&&F(s[1])),periods:intervals.map(w=>({index:w.index,start:w.start,end:w.end,lords:[w.md,w.ad,w.pd],support:e.scores[w.index][0],competing:e.scores[w.index][1]})),precision:record.precision};
}
function csv(r){
 const q=x=>'"'+String(x??'').replace(/^[=+@-]/,m=>"'"+m).replace(/"/g,'""')+'"',rows=[['UTC instant','Track','MD','AD','PD','Lifetime support %','Lifetime competing %','Known weight %','KP promise','Period KP','Fast transit KP','Slow Gochara','Annual Mudda','SBC Vedha','Cross-check','Benefic SBC','Malefic SBC']];
 for(const p of r.points??[]){if(!p.events.length)rows.push([new Date(p.at).toISOString(),'Unavailable',p.md,p.ad,p.pd,'','','','','','','','','',p.error]);for(const e of p.events)rows.push([new Date(p.at).toISOString(),e.name,p.md,p.ad,p.pd,e.base.support,e.base.competing,e.base.coverage,e.promise.status,e.timing.status,e.fast.status,e.slow.status,e.annual.status,e.sbc.status,e.verdict.tone,e.sbc.benefic?.join('; '),e.sbc.malefic?.join('; ')]);}
 return rows.map(x=>x.map(q).join(',')).join('\r\n');
}
root.LIFETIME_TIMING_OVERLAY=Object.freeze({context,partnerContext,current,birthInstant,localDateTime,plan,inspect,scan,boundaries,slowRows,combined,periodAt,pair,pairPoint,pairSeries,historyRecord,historyCompare,csv,fmt,MAX,MAX_EVENTS,SLOW,DAY,HOUR});if(typeof module!=='undefined'&&module.exports)module.exports=root.LIFETIME_TIMING_OVERLAY;
})(typeof window!=='undefined'?window:globalThis);
