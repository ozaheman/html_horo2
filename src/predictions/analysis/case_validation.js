/* Agent54: source-aware retrospective study. No rectification, weight fitting,
   presumed non-events, or probability claims. Frozen Agent53 thresholds. */
(function(root){
'use strict';
const F=Number.isFinite,DAY=86400000,HOUR=3600000,JD0=2440587.5,V=()=>root.EVENT_VERIFICATION,O=()=>root.LIFETIME_TIMING_OVERLAY,K=()=>root.KUNDLI_REPORT,MS=()=>root.MULTI_SYSTEM_TIMING,A=()=>root.EVENT_ACTIVATION,M=()=>root.MULTIYEAR_FORECAST;
const POLICY=Object.freeze({support:60,competing:60,coverage:70}),VERSION='Agent54.1 / frozen Agent53 rules',STATES=['supportive','mixed','challenging','neutral','undetermined'];
const positive=x=>x==='supportive'||x==='mixed',caution=x=>x==='challenging'||x==='mixed',known=x=>STATES.slice(0,4).includes(x);
const days=x=>Math.round(x/DAY*1000)/1000;
function civil(date){
 if(typeof date!=='string'||!/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(date))return null;
 const [y,m=1,d=1]=date.split('-').map(Number);if(y<1000||y>9998||m<1||m>12||d<1||d>31)return null;
 const start=Date.UTC(y,m-1,d);if(new Date(start).getUTCMonth()!==m-1||new Date(start).getUTCDate()!==d)return null;
 const end=date.length===4?Date.UTC(y+1,0,1):date.length===7?Date.UTC(y,m,1):start+DAY;
 return {start,end,precision:date.length===4?'year':date.length===7?'month':'day'};
}
function eventWindow(e){
 const d=civil(e?.date);if(!d||!['occurred','absent'].includes(e.outcome))return {error:'Invalid event date or outcome.'};
 const o=e.offset,hasOffset=F(o)&&Math.abs(o)<=14;
 if(e.time){if(e.outcome!=='occurred'||d.precision!=='day'||!hasOffset||e.until)return {error:'An exact event time needs an explicit valid event offset and single-day occurrence.'};const t=O().localDateTime(e.date,e.time,o);return F(t)?{start:t,end:t+1,precision:'instant',basis:'Reported local event clock, converted to UTC'}:{error:'Invalid local event time.'};}
 let eEnd=d.end;if(e.until){const z=civil(e.until);if(!z||d.precision!=='day'||z.precision!=='day'||z.end<d.end||z.end-d.start>366*DAY)return {error:'Invalid inclusive end date.'};eEnd=z.end;}
 if(e.outcome==='absent'&&!hasOffset)return {error:'Explicit no-event observation needs known civil-time offset.'};
 return {start:d.start-(hasOffset?o:14)*HOUR,end:eEnd-(hasOffset?o:-12)*HOUR,precision:e.until?'range':d.precision,basis:hasOffset?'Full recorded civil interval at UTC '+o:'Unknown event offset: conservative UTC envelope (UTC+14 to UTC−12)'};
}
function eligible(p){const b=p?.birth;return !!b&&['primary','exploratory'].includes(b.eligible)&&['AA','A','B'].includes(b.rating)&&b.date?.length===10&&/^\d\d:\d\d(:\d\d)?$/.test(b.time??'')&&[b.lat,b.lon,b.offset].every(F)&&Math.abs(b.lat)<90&&Math.abs(b.lon)<=180&&Math.abs(b.offset)<=14;}
function cast(p,{reference=Date.UTC(2026,11,21)}={}){
 if(!eligible(p))return {error:'Birth time not eligible for timed comparison: '+(p?.birth?.note??'missing data')};
 if(!root.sweLoaded||!root.swe||typeof root.computeAll!=='function'||typeof root.computeAsc!=='function'||!O()?.context)return {error:'Swiss Ephemeris must be loaded; no approximation allowed.'};
 try{const b=p.birth,d=civil(b.date),[h,m,s=0]=b.time.split(':').map(Number);if(!d||h>23||m>59||s>59)throw Error('Invalid birth date or clock.');
  const wall=d.start+(h*3600+m*60+s)*1000,at=Math.round(wall-b.offset*HOUR),w=new Date(wall),date=new Date(w.getUTCFullYear(),w.getUTCMonth(),w.getUTCDate(),h,m,s);
  if(date.getFullYear()!==w.getUTCFullYear()||date.getMonth()!==w.getUTCMonth()||date.getDate()!==w.getUTCDate()||date.getHours()!==h||date.getMinutes()!==m||date.getSeconds()!==s)throw Error('Host local wall clock normalization; chart withheld.');
  const birth={name:p.name,date,city:b.place,lat:b.lat,lon:b.lon,utcOff:b.offset,ayan:'lahiri',ephem:'swiss'},jd=at/DAY+JD0,natal={planets:root.computeAll(jd,'lahiri',1,'swiss'),asc:root.computeAsc(jd,b.lat,b.lon,b.offset,'lahiri',1)};
  return O().context(natal,birth,{at,reference});
 }catch(e){return {error:e.message};}
}
function scores(life,e,start,end){
 const ms=end-start,counts=Object.fromEntries(STATES.map(x=>[x,0])),windows=[];let covered=0;
 for(const w of life.intervals){if(w.end<=start||w.start>=end)continue;const s=Math.max(w.start,start),z=Math.min(w.end,end),d=z-s;if(d<=0)continue;const a=e.scores[w.index]??[],tone=V().tone(a[0],a[1],a[2],POLICY);counts[tone]+=d;covered+=d;windows.push({index:w.index,start:s,end:z,md:w.md,ad:w.ad,pd:w.pd,support:a[0]??null,competing:a[1]??null,coverage:a[2]??null,tone});}
 counts.undetermined+=Math.max(0,ms-covered);const knownMs=ms-counts.undetermined,yes=counts.supportive+counts.mixed,no=counts.challenging+counts.neutral;
 const prediction=counts.undetermined>0||yes>0&&no>0?null:yes===ms?true:no===ms?false:null;
 return {ms,counts,knownMs,positiveMs:yes,cautionMs:counts.mixed+counts.challenging,prediction,windows};
}
function fractions(s){return {coverage:s.ms?s.knownMs/s.ms:null,support:s.ms?s.positiveMs/s.ms:null,caution:s.ms?s.cautionMs/s.ms:null,clean:s.ms?s.counts.supportive/s.ms:null,mixed:s.ms?s.counts.mixed/s.ms:null};}
function background(life,e,win){const left=Math.max(life.start,win.start-365*DAY),right=Math.min(life.end,win.end+365*DAY),parts=[];if(left<win.start)parts.push(scores(life,e,left,win.start));if(right>win.end)parts.push(scores(life,e,win.end,right));const n=parts.reduce((v,p)=>v+p.ms,0),k=parts.reduce((v,p)=>v+p.knownMs,0),s=parts.reduce((v,p)=>v+p.positiveMs,0);return {ms:n,knownMs:k,support:n?s/n:null,coverage:n?k/n:null,note:'Adjacent chart time, not recorded absences; descriptive exposure only.'};}
function kpWindow(ctx,e,w,promise){
 const orig=ctx.life.intervals[w.index],p=K().kpTiming(e,promise,ctx.profiles,orig.periods.map(q=>({level:q.level,period:q})));
 return {status:p.status,qualifies:p.status==='undetermined'?null:p.qualifies,core:p.core,support:p.support,competing:p.competing,levels:p.levels.map(x=>({level:x.level,lord:x.period.lord,star:x.profile?.star??null,sub:x.profile?.sub??null,ssl:x.profile?.ssl??null,starHouses:x.profile?.starHouses??null,subHouses:x.profile?.subHouses??null,sslHouses:x.profile?.sslHouses??null,matched:x.check.matched,status:x.check.status}))};
}
function exposureAt(windows,start,end,threshold){
 const total=end-start;let knownMs=0,support=0;
 for(const w of windows){const d=Math.min(w.end,end)-Math.max(w.start,start);if(d<=0||!F(w.support)||!F(w.coverage)||w.coverage<POLICY.coverage)continue;knownMs+=d;if(w.support>=threshold)support+=d;}
 return {support:total?support/total:null,coverage:total?knownMs/total:null,throughout:total&&knownMs>=total-0.001?support>=total-0.001:null};
}
function thresholdDiagnostics(life,e,win,periods){
 const left=Math.max(life.start,win.start-365*DAY),right=Math.min(life.end,win.end+365*DAY),outside=[];
 if(left<win.start)outside.push({start:left,end:win.start,windows:scores(life,e,left,win.start).windows});
 if(right>win.end)outside.push({start:win.end,end:right,windows:scores(life,e,win.end,right).windows});
 return [40,50,60,70].map(threshold=>{const obs=exposureAt(periods,win.start,win.end,threshold),a=outside.map(w=>({...exposureAt(w.windows,w.start,w.end,threshold),ms:w.end-w.start})),ms=a.reduce((n,v)=>n+v.ms,0);return {threshold,observed:obs.support,coverage:obs.coverage,throughout:obs.throughout,adjacent:ms?a.reduce((n,v)=>n+v.ms*v.support,0)/ms:null};});
}
function layerDuration(rows,win){
 const total=win.end-win.start,covered=rows.reduce((s,x)=>s+x.end-x.start,0),knownMs=rows.reduce((s,x)=>s+(known(x.tone)?x.end-x.start:0),0);
 return {rows,coverage:Math.min(1,knownMs/total),support:Math.min(1,rows.reduce((s,x)=>s+(positive(x.tone)?x.end-x.start:0),0)/total),caution:Math.min(1,rows.reduce((s,x)=>s+(caution(x.tone)?x.end-x.start:0),0)/total),uncoveredMs:Math.max(0,total-covered)};
}
function boundedLayers(ctx,e,r,d){
 const L=root.LIFETIME_EVENT_GRAPH,P=root.EVENT_PHALADESH_SYNTHESIS,I=root.INTEGRATED_EVENT_TIMING,win=r.window;
 const para=r.periods.map(w=>{const x=V().crossCheck(ctx.life,d.chara,(w.start+w.end)/2,e.id,{thresholds:POLICY}).methods?.find(x=>x.name==='Parashari / classical');return {start:w.start,end:w.end,tone:x?.tone??'undetermined',support:x?.support??null,competing:x?.competing??null};});
 const ja=(d.chara?.periods??[]).filter(w=>w.end>win.start&&w.start<win.end).map(w=>{const start=Math.max(win.start,w.start),end=Math.min(win.end,w.end),x=V().crossCheck(ctx.life,d.chara,(start+end)/2,e.id,{thresholds:POLICY}).methods?.find(x=>x.name==='Jaimini');return {start,end,tone:x?.tone??'undetermined',sign:w.sign,lord:w.lord,houses:w.houses};});
 const annual=[];let t=win.start;
 for(let i=0;i<24&&t<win.end;i++){const ar=d.annual.at(t),x=I.annualCheck(ar,e);if(!F(ar?.end)||!F(ar?.active?.end)){annual.push({start:t,end:win.end,tone:'undetermined',reason:x.reason});break;}const end=Math.min(win.end,ar.end,ar.active.end);if(end<=t){annual.push({start:t,end:win.end,tone:'undetermined',reason:'Annual boundary unavailable'});break;}annual.push({start:t,end,tone:x.status,year:x.year,mudda:ar.active.lord,yearLord:ar.yearLord,munthaHouse:ar.munthaHouse});t=end;}
 return {parashari:layerDuration(para,win),jaimini:layerDuration(ja,win),annual:layerDuration(annual,win),divisional:P?.divisional(e)??[],note:'Exact available PD / first Chara-cycle / Mudda interval coverage; no exact transit event clock inferred.'};
}
function eventReview(ctx,e){
 const win=eventWindow(e),route=ctx?.life?.events.find(x=>x.id===e.track);
 if(win.error||!route||win.start<ctx.life.start||win.end>ctx.life.end)return {...e,status:'unavailable',reason:win.error??'Outside computed lifetime or no event route.',window:win};
 const s=scores(ctx.life,route,win.start,win.end),promise=ctx.kpComplete?K().cuspPromise(route,ctx.kpData,ctx.profiles):{status:'undetermined',matched:null};
 const periods=s.windows.map(w=>({...w,kp:kpWindow(ctx,route,w,promise)})),strictMs=periods.reduce((v,w)=>v+(w.kp.qualifies===true?w.end-w.start:0),0),kpKnownMs=periods.reduce((v,w)=>v+(w.kp.qualifies!==null?w.end-w.start:0),0);
 const result=s.prediction===null?'indeterminate':e.outcome==='occurred'?s.prediction?'matched':'missed':s.prediction?'falsePositive':'matchedAbsent';
 return {...e,status:'calculated',window:win,result,exposure:fractions(s),background:background(ctx.life,route,win),periods,thresholdDiagnostics:thresholdDiagnostics(ctx.life,route,win,periods),strictKP:{knownFraction:kpKnownMs/s.ms,qualifyingFraction:strictMs/s.ms,natalPromise:promise.status,matched:promise.status==='undetermined'?null:promise.matched,cusp:promise.cusp??null,stellar:promise.stellar??null,sub:promise.sl??null,ssl:promise.ss??null},samples:[]};
}
function sensitivity(ctx,e){
 const route=ctx.life.events.find(x=>x.id===e.track),base=ctx.kpData?.cuspLords?.find(x=>x.house===route?.cusp);
 if(!route||!ctx.kpComplete||!base)return {status:'undetermined',variants:[]};
 const variants=[-5,0,5].map(minutes=>{try{
  if(minutes===0)return {minutes,csl:base.subLord,ssl:base.subSubLord,nak:base.nakLord,asc:ctx.natal.asc.sn};
  const b={...ctx.birth,date:new Date(+ctx.birth.date+minutes*60000)},jd=(ctx.at+minutes*60000)/DAY+JD0,n={asc:root.computeAsc(jd,b.lat,b.lon,b.utcOff,b.ayan,1),planets:root.computeAll(jd,b.ayan,1,b.ephem)},d=K().kpData(n,b),c=d.cuspLords?.find(x=>x.house===route.cusp);return !c||d.warning||d.error?{minutes,error:d.error??d.warning??'Cusp unavailable'}:{minutes,csl:c.subLord,ssl:c.subSubLord,nak:c.nakLord,asc:n.asc.sn};
 }catch(err){return {minutes,error:err.message}}});
 const complete=variants.every(v=>!v.error),stable=complete&&variants.every(v=>v.csl===base.subLord&&v.ssl===base.subSubLord&&v.nak===base.nakLord&&v.asc===ctx.natal.asc.sn);
 return {status:!complete?'undetermined':stable?'stable':'sensitive',variants,note:'±5 minute diagnostic only, not birth-time correction or a bound on true uncertainty.'};
}
function sampleTimes(w){if(w.precision==='instant')return [w.start];if(w.precision==='day')return [.2,.5,.8].map(q=>Math.floor(w.start+(w.end-w.start)*q));return [];}
function prep(ctx){return {avData:A().av(ctx.natal),strengthData:A().strength(ctx),sds:M().sookshma(ctx.tree),chara:V().charaContext(ctx.natal,ctx.life),annual:root.INTEGRATED_EVENT_TIMING.makeAnnualProvider(ctx.natal,ctx.birth,{maxYears:10,profileScoped:true,birthJD:ctx.at/DAY+JD0})};}
function sample(ctx,t,id,d){try{const p=A().point(ctx,t,[id],{avData:d.avData,strengthData:d.strengthData,sds:d.sds,snapshot:root.YOGA_ACTIVATION_TIMELINE.snapshot,annual:d.annual,includeInspection:true}),q=MS().detailEvent(ctx,p,id,d.chara,d.cas??(d.cas=M().charaSubperiods(d.chara)));
 return {at:t,source:p.source,error:p.error??null,methods:q.methods,known:q.known,supporting:q.supporting,caution:q.caution,strict:q.strict,gate:q.gate,matrix:q.matrix.map(x=>({level:x.level,lord:x.lord,star:x.star??null,sub:x.sub??null,ssl:x.ssl??null,status:x.check?.status??'undetermined'})),sbc:{benefic:q.sbc.benefic,malefic:q.sbc.malefic},annualYear:q.annualYear};
 }catch(e){return {at:t,error:e.message,methods:[],known:0,supporting:0,caution:0,strict:null};}}
async function evaluate(ctx,records,{live=()=>true,withSamples=true,yieldUI=()=>new Promise(r=>setTimeout(r,0)),sensitivityCheck=false}={}){
 if(!O()?.current(ctx)||!K()||!MS()||!A()||!M()||!Array.isArray(records)||records.length>30)return {status:'unavailable',error:'Valid chart and up to 30 events required.',rows:[]};
 let d=null;const rows=[];
 for(const e of records){if(!live()||!O().current(ctx))return {status:'cancelled',rows:[]};const r=eventReview(ctx,e);if(r.status==='calculated'){
  if(sensitivityCheck)r.sensitivity=sensitivity(ctx,e);
  try{d??=prep(ctx);r.layers=boundedLayers(ctx,ctx.life.events.find(x=>x.id===e.track),r,d);}catch(err){r.layerError=err.message;}
  r.sampleBasis=r.window.precision==='instant'?'Reported instant':r.window.precision==='day'?'Three illustrative instants within uncertain civil interval; not actual event clock':'No precise transit samples: month/year/range precision is insufficient.';
  if(withSamples&&sampleTimes(r.window).length){try{d??=prep(ctx);for(const t of sampleTimes(r.window))r.samples.push(sample(ctx,t,e.track,d));}catch(err){r.sampleError=err.message;}}
  }rows.push(r);await yieldUI();}
 return {status:'calculated',name:ctx.life.name,rows,summary:metrics(rows),policy:POLICY,version:VERSION};
}
function metrics(rows){
 const counts={matched:0,missed:0,falsePositive:0,matchedAbsent:0,indeterminate:0,unavailable:0},methods={};for(const r of rows){counts[r.result??'unavailable']=(counts[r.result??'unavailable']??0)+1;
 for(const p of r.samples??[])for(const m of p.methods??[]){const x=methods[m.id]??(methods[m.id]={id:m.id,name:m.name,known:0,support:0,caution:0,unknown:0});if(known(m.tone)){x.known++;x.support+=+positive(m.tone);x.caution+=+caution(m.tone);}else x.unknown++;}}
 const pos=counts.matched+counts.missed,neg=counts.falsePositive+counts.matchedAbsent;
 return {counts,events:rows.length,classified:pos+neg,occurredClassified:pos,absentClassified:neg,observedSupportRate:pos?counts.matched/pos:null,falsePositiveRate:neg?counts.falsePositive/neg:null,methods:Object.values(methods)};
}
async function runRegistry(profiles,{live=()=>true,onProgress=()=>{},yieldUI=()=>new Promise(r=>setTimeout(r,0)),withSamples=true}={}){
 if(!Array.isArray(profiles)||profiles.length>50)return {status:'unavailable',cases:[]};const cases=[];
 for(const p of profiles){if(!live())return {status:'cancelled',cases:[]};if(!eligible(p)){cases.push({id:p.id,status:'excluded',reason:p.birth.note,rows:[]});}else{const c=cast(p);if(c.error)cases.push({id:p.id,status:'unavailable',reason:c.error,rows:[]});else{const r=await evaluate(c,p.events,{live,withSamples,yieldUI,sensitivityCheck:true});if(r.status==='cancelled')return {status:'cancelled',cases:[]};cases.push({id:p.id,status:r.status,reason:r.error??null,rows:r.rows,summary:r.summary});}}
 onProgress(cases.length,profiles.length);await yieldUI();}
 return {status:'calculated',version:VERSION,policy:POLICY,cases,summary:metrics(cases.flatMap(c=>c.rows))};
}
function diagnostics(rows){
 const groups={};for(const r of rows.filter(x=>x.status==='calculated')){const x=groups[r.track]??(groups[r.track]={track:r.track,events:0,matched:0,missed:0,indeterminate:0,sensitive:0,strictFull:0,strictSome:0,exposure:0,adjacent:0,adjacentN:0});x.events++;if(['matched','missed','indeterminate'].includes(r.result))x[r.result]++;x.sensitive+=+(r.sensitivity?.status==='sensitive');x.strictSome+=+(r.strictKP?.qualifyingFraction>0);x.strictFull+=+(r.strictKP?.qualifyingFraction>=1-1e-9&&r.strictKP.knownFraction>=1-1e-9);x.exposure+=r.exposure.support??0;if(F(r.background.support)){x.adjacent+=r.background.support;x.adjacentN++;}}
 const tracks=Object.values(groups).map(x=>({...x,meanExposure:x.exposure/x.events,meanAdjacent:x.adjacentN?x.adjacent/x.adjacentN:null}));
 const sweep=[40,50,60,70].map(threshold=>{const a=rows.filter(r=>r.outcome==='occurred').map(r=>r.thresholdDiagnostics?.find(x=>x.threshold===threshold)).filter(Boolean),b=a.filter(x=>F(x.adjacent)),n=a.length;return {threshold,events:n,throughout:a.filter(x=>x.throughout===true).length,meanObserved:n?a.reduce((s,x)=>s+x.observed,0)/n:null,meanAdjacent:b.length?b.reduce((s,x)=>s+x.adjacent,0)/b.length:null};});
 return {tracks,sweep};
}
function cohort(registry,report,{tier='all',split='all'}={}){const ids=new Set(registry.filter(p=>(tier==='all'||p.birth.eligible===tier)&&(split==='all'||p.cohort===split)).map(p=>p.id));const cs=report?.cases?.filter(c=>ids.has(c.id))??[];return {registered:ids.size,calculated:cs.filter(c=>c.status==='calculated').length,excluded:cs.filter(c=>c.status==='excluded').length,unavailable:cs.filter(c=>c.status==='unavailable').length,...metrics(cs.flatMap(c=>c.rows)),diagnostics:diagnostics(cs.flatMap(c=>c.rows))};}
function csv(registry,report){const q=x=>'"'+String(x??'').replace(/^[=+@-]/,m=>"'"+m).replace(/"/g,'""')+'"',rows=[['Person','Field','Birth rating','Tier','Split','Event','Observed date','Precision','Track','Birth source','Event source','Review status','Coverage fraction','Support exposure','Caution exposure','Adjacent exposure','Strict KP fraction','Sensitivity','Sample instants','All layers known samples']];
 for(const p of registry){const c=report?.cases.find(x=>x.id===p.id);for(const e of p.events){const r=c?.rows.find(x=>x.id===e.id);rows.push([p.name,p.field,p.birth.rating,p.birth.eligible,p.cohort,e.label,e.date,e.precision,e.track,p.birth.source.url,e.source.url,r?.result??c?.status??'not calculated',r?.exposure?.coverage,r?.exposure?.support,r?.exposure?.caution,r?.background?.support,r?.strictKP?.qualifyingFraction,r?.sensitivity?.status,r?.samples?.length,r?.samples?.filter(x=>x.known===11).length]);}}
 return rows.map(r=>r.map(q).join(',')).join('\r\n');}
root.CASE_VALIDATION=Object.freeze({VERSION,POLICY,eligible,civil,eventWindow,cast,eventReview,scores,fractions,background,sensitivity,sampleTimes,evaluate,metrics,runRegistry,cohort,diagnostics,boundedLayers,csv,DAY,HOUR});if(typeof module!=='undefined'&&module.exports)module.exports=root.CASE_VALIDATION;
})(typeof window!=='undefined'?window:globalThis);
