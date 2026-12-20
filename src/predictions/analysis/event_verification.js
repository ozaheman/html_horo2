/* Agent46: exact Dasha-window exploration, transparent system cross-checks,
   and descriptive historical verification. No probabilistic calibration. */
(function(root){
'use strict';
const F=Number.isFinite,DAY=86400000,HOUR=3600000,mod=(x,n=12)=>(x%n+n)%n,round=x=>Math.round(x*100)/100,validPct=x=>F(x)&&x>=0&&x<=100;
const DEFAULT=Object.freeze({support:60,competing:60,coverage:70});
const labels={supportive:'Supportive',challenging:'Challenging',mixed:'Mixed',neutral:'Below thresholds',undetermined:'Incomplete'};
const lf=()=>root.LIFETIME_EVENT_GRAPH,overlay=()=>root.LIFETIME_TIMING_OVERLAY;
function policy(p=DEFAULT){
 const out={support:p.support??60,competing:p.competing??60,coverage:p.coverage??70};
 return Object.values(out).every(validPct)&&out.coverage>=70&&out.support>0&&out.competing>0?out:null;
}
function tone(s,c,k,p=DEFAULT){
 p=policy(p);if(!p||!validPct(s)||!validPct(c)||!validPct(k)||k<p.coverage)return 'undetermined';
 return s>=p.support?c>=p.competing?'mixed':'supportive':c>=p.competing?'challenging':'neutral';
}
const positive=x=>x==='supportive'||x==='mixed';
const range=(life,start,end)=>F(start)&&F(end)&&start<end?{start:Math.max(life.start,start),end:Math.min(life.end,end)}:null;
function selection(life,ids){return life.events.filter(e=>ids.includes(e.id));}
function row(e,w,p){const s=e.scores[w.index]??[];return {id:e.id,name:e.name,support:s[0]??null,competing:s[1]??null,coverage:s[2]??null,tone:tone(s[0],s[1],s[2],p)};}
// Preserve exact, half-open PD boundaries. Do not invent continuity across gaps.
function windows(life,{start=life.start,end=life.end,ids=life.events.map(e=>e.id),thresholds=DEFAULT}={}){
 const r=range(life,start,end),p=policy(thresholds),es=selection(life,ids);
 if(!r||r.end<=r.start||!p||!es.length)return {error:'Select a valid lifetime range, thresholds and activity tracks.',windows:[]};
 const list=life.intervals.filter(w=>w.end>r.start&&w.start<r.end).map(w=>{
  const rows=es.map(e=>row(e,w,p)),supportive=rows.filter(x=>positive(x.tone)).sort((a,b)=>b.support-a.support),challenging=rows.filter(x=>x.tone==='challenging'||x.tone==='mixed').sort((a,b)=>b.competing-a.competing);
  return {index:w.index,start:Math.max(w.start,r.start),end:Math.min(w.end,r.end),md:w.md,ad:w.ad,pd:w.pd,rows,supportive,challenging,concurrent:supportive.length>=2};
 });
 return {...r,thresholds:p,ids:es.map(e=>e.id),windows:list,coverage:round(100*list.reduce((s,w)=>s+w.end-w.start,0)/(r.end-r.start)),concurrent:list.filter(w=>w.concurrent).length};
}
function summarize(life,start,end,ids,thresholds=DEFAULT){
 const r=windows(life,{start,end,ids,thresholds});if(r.error)return r;
 const duration=r.end-r.start,es=selection(life,r.ids);
 const rows=es.map(e=>{
  let known=0,ss=0,cc=0,weight=0,flagged=0,caution=0,mixed=0,peak=null;
  for(const w of r.windows){const x=w.rows.find(v=>v.id===e.id),dt=w.end-w.start;if(F(x.coverage))weight+=x.coverage*dt;
   if(x.tone==='undetermined')continue;known+=dt;ss+=x.support*dt;cc+=x.competing*dt;
   if(positive(x.tone))flagged+=dt;if(x.tone==='mixed'||x.tone==='challenging')caution+=dt;if(x.tone==='mixed')mixed+=dt;
   if(!peak||x.support>peak.support)peak={...x,start:w.start,end:w.end};
  }
  // Duration coverage is distinct from underlying available weight.
  const support=known?round(ss/known):null,competing=known?round(cc/known):null,coverage=round(100*known/duration),knownWeight=round(weight/duration);
  return {id:e.id,name:e.name,support,competing,coverage,knownWeight,flagged:round(100*flagged/duration),caution:round(100*caution/duration),mixed:round(100*mixed/duration),peak,tone:coverage<100?'undetermined':tone(support,competing,knownWeight,r.thresholds)};
 });
 return {...r,rows,concurrentShare:round(100*r.windows.filter(w=>w.concurrent).reduce((s,w)=>s+w.end-w.start,0)/duration)};
}
const localYear=(t,o)=>new Date(t+o*HOUR).getUTCFullYear();
const monthBoundary=(y,m,o)=>Date.UTC(y,m,1)-o*HOUR;
function calendar(life,{year,ids,thresholds=DEFAULT}={}){
 if(!Number.isInteger(year)||year<localYear(life.start,life.offset)||year>localYear(life.end-1,life.offset))return {error:'Year outside lifetime chronology.'};
 ids=ids??life.events.map(e=>e.id);
 const months=Array.from({length:12},(_,m)=>{const start=monthBoundary(year,m,life.offset),end=monthBoundary(year,m+1,life.offset),s=summarize(life,start,end,ids,thresholds);return s.error?{month:m+1,start,end,rows:[],outside:true}:{month:m+1,...s};});
 return {year,months,yearSummary:summarize(life,monthBoundary(year,0,life.offset),monthBoundary(year+1,0,life.offset),ids,thresholds)};
}
function years(life,ids,thresholds=DEFAULT){
 const lo=localYear(life.start,life.offset),hi=localYear(life.end-1,life.offset);
 if(hi-lo>130)return [];
 return Array.from({length:hi-lo+1},(_,i)=>{const year=lo+i,s=summarize(life,monthBoundary(year,0,life.offset),monthBoundary(year+1,0,life.offset),ids,thresholds);return {year,start:s.start,end:s.end,coverage:s.coverage,concurrentShare:s.concurrentShare,rows:s.rows??[]};});
}
function subset(parts,name,p){
 const total=parts.reduce((s,x)=>s+x.weight,0),known=parts.filter(x=>F(x.support)&&F(x.compete)),w=known.reduce((s,x)=>s+x.weight,0),coverage=total?round(w/total*100):0;
 const a=w&&coverage>=p.coverage?round(100*known.reduce((s,x)=>s+x.weight*x.support,0)/w):null,b=w&&coverage>=p.coverage?round(100*known.reduce((s,x)=>s+x.weight*x.compete,0)/w):null;
 return {name,support:a,competing:b,coverage,tone:tone(a,b,coverage,p),detail:parts.map(x=>({label:x.label,detail:x.detail,support:x.support,competing:x.compete,weight:x.weight}))};
}
// Reuse the app's configured Chara Dasha variant. Map integer ages to local
// calendar anniversaries, including a Feb-29 clamp. Do not repeat its first cycle.
function anniversary(at,offset,age){
 const d=new Date(at+offset*HOUR),y=d.getUTCFullYear()+age,m=d.getUTCMonth(),day=Math.min(d.getUTCDate(),new Date(Date.UTC(y,m+1,0)).getUTCDate());
 return Date.UTC(y,m,day,d.getUTCHours(),d.getUTCMinutes(),d.getUTCSeconds(),d.getUTCMilliseconds())-offset*HOUR;
}
function charaContext(natal,life){
 const j=root.JEMINI_PREDICTION,g=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
 if(!j||!F(natal?.asc?.sid)||!g.every(x=>F(natal.planets?.[x]?.sid)))return {error:'Jaimini natal data or module unavailable.',periods:[]};
 try{
  const asc=Math.floor(mod(natal.asc.sid,360)/30),c=j.calculateCharaDasha(asc,natal.planets,null);
  if(!Array.isArray(c.dashaSequence)||c.dashaSequence.length!==12)return {error:'Chara sequence unavailable.',periods:[]};
  const periods=c.dashaSequence.map(x=>({sign:x.sign,signIndex:x.signIndex,lord:x.lord,start:anniversary(life.at,life.offset,x.startAge),end:anniversary(life.at,life.offset,x.endAge),houses:[x.signIndex,...j.aspectedSigns(x.signIndex)].map(s=>mod(s-asc)+1),startAge:x.startAge,endAge:x.endAge}));
  return {periods,direction:c.direction,cycle:c.totalCycle,method:'Existing app Chara Dasha variant; active sign and Jaimini Rashi Drishti to natal houses. First cycle only; no Chara antardasha inferred.'};
 }catch(e){return {error:e.message,periods:[]};}
}
function jaimini(chara,e,t,p){
 const w=chara?.periods?.find(x=>x.start<=t&&t<x.end),missing={name:'Jaimini',tone:'undetermined',support:null,competing:null,coverage:0,detail:chara?.error??'Outside calculated first Chara cycle'};
 if(!w)return missing;const r=lf().route(w.houses,e);const a=round(r.support*100),b=round(r.compete*100);
 return {name:'Jaimini',tone:tone(a,b,100,p),support:a,competing:b,coverage:100,detail:w.sign+' · '+w.lord+' · H'+w.houses.join(', H')+' · core '+r.core.join(', ')+' · competing '+r.competing.join(', '),period:w};
}
function crossCheck(life,chara,t,id,{thresholds=DEFAULT,point=null}={}){
 const p=policy(thresholds),i=F(t)?lf().indexAt(life,t):-1,e=life.events.find(x=>x.id===id);
 if(!p||i<0||!e)return {error:'Selected time, thresholds or activity unavailable.'};
 const z=lf().details(life,i,[id],p.support).rows[0],kp=x=>x.id==='cusp'||/_(star|sub)$/.test(x.id),
   para=subset(z.parts.filter(x=>!kp(x)),'Parashari / classical',p),k=subset(z.parts.filter(kp),'KP thematic',p),j=jaimini(chara,e,t,p);
 const v=point?.at===t&&!point.error?point.events?.find(x=>x.id===id):null;
 const observed=(name,src,detail)=>({name,tone:Object.hasOwn(labels,src?.status)?src.status:'undetermined',support:null,competing:null,coverage:src&&Object.hasOwn(labels,src.status)&&src.status!=='undetermined'&&!(src.rows??[]).some(r=>r.impact?.status==='undetermined')?100:0,detail:src?detail:'Not calculated at this exact instant'});
 const annual=observed('Varshaphala',v?.annual,v?'Solar return '+v.annual.year+' · Mudda: '+(v.annual.rows??[]).map(x=>x.role+' '+x.lord+' ('+x.impact?.status+')').join('; '):'');
 const sbc=observed('SBC',v?.sbc,v?'Benefic: '+(v.sbc.benefic??[]).join(', ')+'; malefic: '+(v.sbc.malefic??[]).join(', '):'');
 for(const x of [annual,sbc])if(x.coverage===0)x.tone='undetermined';
 if(v){k.detail.push({label:'Strict KP gate',detail:v.verdict.label+'; cusp '+v.promise.status+'; period '+v.timing.status+'; fast '+v.fast.status});}
 const methods=[para,k,j,annual,sbc],known=methods.filter(x=>x.tone!=='undetermined'),supports=known.filter(x=>positive(x.tone)),cautions=known.filter(x=>x.tone==='mixed'||x.tone==='challenging');
 return {at:t,id,name:e.name,w:z.w,base:{support:z.score,competing:z.competing,coverage:z.coverage,tone:tone(z.score,z.competing,z.coverage,p)},methods,known:known.length,agreement:supports.length,cautions:cautions.length,strictKP:v?{promise:v.promise.matched,period:v.timing.qualifies,fast:v.fast.matched,label:v.verdict.label}:null,actualSample:!!v};
}
function record(life,input,existing=[]){
 if(!['occurred','absent'].includes(input?.outcome))return {error:'Choose observed event or confirmed no event.'};
 if(input.outcome==='absent'&&input.time)return {error:'No-event evidence must cover an entire recorded local day.'};
 const r=overlay().historyRecord(input,life.offset,life.events);
 if(r.error)return r;
 if(r.start<life.start||r.end>life.end)return {error:'Record is outside full lifetime chronology.'};
 if(existing.some(x=>x.id===r.id))return {error:'Duplicate observation ID.'};
 if(existing.some(x=>x.eventId===r.eventId&&x.start<r.end&&x.end>r.start))return {error:'Overlapping record for this activity. Remove it before replacement.'};
 return {...r,outcome:input.outcome};
}
// Backtest labels never change thresholds. No-event days require explicit input.
// A date-only mixed binary prediction, missing score or chronology gap is unknown.
function classify(life,r,p){
 const e=life.events.find(x=>x.id===r.eventId);if(!e)return {prediction:null,reason:'Unknown event track'};
 const intervals=life.intervals.filter(w=>w.end>r.start&&w.start<r.end);
 const covered=intervals.reduce((s,w)=>s+Math.min(w.end,r.end)-Math.max(w.start,r.start),0);
 const values=intervals.map(w=>row(e,w,p)),tones=values.map(x=>x.tone),set=new Set(tones.map(x=>x==='undetermined'?null:positive(x)));
 const known=covered===r.end-r.start&&set.size===1&&!set.has(null),prediction=known?[...set][0]:null;
 return {prediction,reason:known?'All overlapping intervals agree':covered!==r.end-r.start?'Incomplete Dasha coverage':set.has(null)?'Missing evidence':'Threshold crossed within recorded day',support:values.length?values.every(x=>F(x.support))?[Math.min(...values.map(x=>x.support)),Math.max(...values.map(x=>x.support))]:null:null,competing:values.length?values.every(x=>F(x.competing))?[Math.min(...values.map(x=>x.competing)),Math.max(...values.map(x=>x.competing))]:null:null,tones:[...new Set(tones)]};
}
function metrics(rows){
 const n={tp:0,fp:0,tn:0,fn:0,unknown:0,total:rows.length};for(const r of rows){if(r.prediction===null){n.unknown++;continue;}const a=r.outcome==='occurred';n[r.prediction?a?'tp':'fp':a?'fn':'tn']++;}
 const d=n.tp+n.fp+n.tn+n.fn,ratio=(x,y)=>y?round(x/y*100):null;
 return {...n,evaluated:d,precision:ratio(n.tp,n.tp+n.fp),recall:ratio(n.tp,n.tp+n.fn),falsePositiveRate:ratio(n.fp,n.fp+n.tn),agreement:ratio(n.tp+n.tn,d),prevalence:ratio(n.tp+n.fn,d),sampleCoverage:ratio(d,n.total)};
}
function backtest(life,records,{thresholds=DEFAULT,split=null}={}){
 const p=policy(thresholds);if(!Array.isArray(records)||records.length>200||!p||!F(split))return {error:'Choose valid thresholds and a chronological split date.'};
 const clean=[];for(const src of records){const r=record(life,src,clean);if(r.error)return {error:r.error};clean.push(r);}
 const rows=clean.sort((a,b)=>a.start-b.start).map(r=>({...r,...classify(life,r,p),group:r.end<=split?'Review period':r.start>=split?'Later check':'Crosses split'}));
 return {thresholds:p,split,rows,review:metrics(rows.filter(r=>r.group==='Review period')),later:metrics(rows.filter(r=>r.group==='Later check')),excluded:rows.filter(r=>r.group==='Crosses split').length};
}
function csv(report){const q=x=>'"'+String(x??'').replace(/^[=+@-]/,m=>"'"+m).replace(/"/g,'""')+'"';const h=['UTC start','UTC end exclusive','Activity','Support %','Competing %','Evidence weight %','Tone','MD','AD','PD'];return [h,...report.windows.flatMap(w=>w.rows.map(x=>[new Date(w.start).toISOString(),new Date(w.end).toISOString(),x.name,x.support,x.competing,x.coverage,x.tone,w.md,w.ad,w.pd]))].map(a=>a.map(q).join(',')).join('\r\n');}
root.EVENT_VERIFICATION=Object.freeze({DEFAULT,labels,policy,tone,positive,windows,summarize,calendar,years,charaContext,crossCheck,record,classify,metrics,backtest,csv,anniversary,localYear,monthBoundary});
if(typeof module!=='undefined'&&module.exports)module.exports=root.EVENT_VERIFICATION;
})(typeof window!=='undefined'?window:globalThis);
