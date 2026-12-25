/* Agent56.1 diagnostic only. Fixed models, never feed outcomes into astrological scores. */
(function(root){
'use strict';
const V=()=>root.AGENT56_VARGAS,A=()=>root.AGENT55_REFINEMENT,F=Number.isFinite,DAY=86400000,JD0=2440587.5,
unique=x=>[...new Set(x)],mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null,mod=(x,n=12)=>(x%n+n)%n;
const POLICY=Object.freeze({version:'Agent56.1 frozen diagnostic routes',threshold:0.6,caution:0.6,yearShiftDays:365,clockShiftMinutes:5,
 note:'Independent screens use fixed thresholds, not calibrated forecasts. Exact interval and sampled evidence are kept separate. Mixed or unavailable values abstain. No retrospective tuning. Higher vargas are diagnostic only, never added as independent votes.'});
const SOURCES={av:'https://storage.yandexcloud.net/j108/library/lww9wzia/C.S._Patel_-_Ashtakavarga.pdf',numerology:'https://www.worldnumerology.com/do-your-own-reading/',lal:'https://www.astrosage.com/lalkitab/default.asp',lalRules:'https://www.astrosage.com/lalkitab/lalkitab.pdf',pakkaExample:'https://itbix.com/Content/samples/lalkitab.pdf#page=6',bphs:V()?.refs?.bphs??'https://www.horasad.com/download/ebooks/BRIHAT_PARASHARA_HORA_SHASTRA_1.pdf'};
const LF={Sun:[1],Moon:[4],Mars:[3,8],Mercury:[6,7],Jupiter:[2,5,9,12],Venus:[7],Saturn:[8,10,11],Rahu:[],Ketu:[6]};
const NUM={1:[1],2:[6,8],3:[3,5],4:[4,6],5:[3,6],6:[4,8],7:[2,6],8:[5,8,9],9:[7,9],10:[1,8],11:[3,8],12:[5,9]};
const digit=n=>n>0?(n-1)%9+1:0;
function numBirth(b,name){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(b??''))return null;
 const [y,m,d]=b.split('-').map(Number),grid=Object.fromEntries(Array.from({length:9},(_,i)=>[i+1,0]));for(const c of b.replace(/-/g,''))if(+c)grid[c]++;
 const driver=digit(d),life=digit(y+m+d),augmented={...grid};augmented[driver]++;augmented[life]++;
 const ascii=(name??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z]/g,''),sum=[...ascii].reduce((s,c)=>s+(c.charCodeAt(0)-65)%9+1,0);
 return {date:b,driver,life,rawGrid:grid,augmentedGrid:augmented,nameNumber:sum?digit(sum):null,nameBasis:name?'Registry display spelling only, not verified legal/birth name.':'Unavailable',note:'Single-digit system with no retained master numbers; name not used in timing scores.'};
}
function numEvent(b,date,e){
 const n=numBirth(b);if(!n||!/^\d{4}(?:-\d{2})?(?:-\d{2})?$/.test(date??''))return null;
 const [,bm,bd]=b.split('-').map(Number),[y,m,d]=date.split('-').map(Number),py=digit(bm+bd+y),pm=m?digit(py+m):null,pd=d?digit(pm+d):null,targets=NUM[e.cusp]??[];
 return {year:py,month:pm,day:pd,targets,prediction:targets.includes(py),basis:'Personal year only; month/day descriptive when recorded. Fixed event-house numbers are Agent56 hypotheses, not canonical correspondences.'};
}
function grade(s,c=0){return !F(s)||!F(c)?null:s>=POLICY.threshold&&c>=POLICY.caution?null:s>=POLICY.threshold;}
function tone(t){return t==='supportive'?true:t==='challenging'||t==='neutral'?false:null;}
function durations(rows,win){
 if(!rows?.length||!win||!(win.end>win.start))return {prediction:null,coverage:0,support:null,unknown:1,rows:0};
 let yes=0,no=0,unknown=0,covered=0;
 for(const w of rows){const z=Math.max(0,Math.min(win.end,w.end)-Math.max(win.start,w.start));if(!z)continue;covered+=z;if(w.prediction===true)yes+=z;else if(w.prediction===false)no+=z;else unknown+=z;}
 const total=win.end-win.start;unknown+=Math.max(0,total-covered);return {prediction:unknown>0||yes>0&&no>0?null:yes>0?true:no>0?false:null,coverage:(yes+no)/total,support:yes/total,unknown:unknown/total,rows:rows.length};
}
function sampleSummary(rows){
 if(!rows?.length)return {prediction:null,coverage:0,support:null,unknown:1,rows:0};
 const counts=rows.reduce((s,r)=>(s[r===true?'yes':r===false?'no':'unknown']++,s),{yes:0,no:0,unknown:0}),n=rows.length;
 return {prediction:counts.unknown||counts.yes&&counts.no?null:counts.yes===n,coverage:(counts.yes+counts.no)/n,support:counts.yes/n,unknown:counts.unknown/n,rows:n};
}
function method(pred,kind='context',more={}){return {prediction:pred,kind,...more};}
function intervals(ctx,win){return ctx.life.intervals.filter(w=>w.start<win.end&&w.end>win.start).map(w=>({start:Math.max(w.start,win.start),end:Math.min(w.end,win.end),md:w.md,ad:w.ad,pd:w.pd}));}
function chartLink(c,g){const p=c?.planets[g];return p?unique([p.house,...c.houses.filter(h=>h.lord===g).map(h=>h.house)]):null;}
function vargaParts(c,sen,w,e){
 const lords=[w.md,w.ad,w.pd],links=lords.map(g=>chartLink(c,g)),imp=links.map(h=>A().impact(h,e)),stable=!!sen?.ascStable&&lords.every(g=>sen.planetsStable[g]===true);
 const s=mean(imp.map(i=>i.s).filter(F)),caution=mean(imp.map(i=>i.c).filter(F)),raw=imp.every(i=>i.known)?grade(s,caution):null;
 return {lords,links,imp,s,c:caution,stable,raw,prediction:stable?raw:null};
}
function vargaWindows(ctx,profile,e,win){
 const ws=intervals(ctx,win),all={};
 for(const m of V().META){const chart=profile.vargas.charts[m.d],sen=profile.sensitivity?.[m.d],parts=ws.map(w=>({...w,...vargaParts(chart,sen,w,e)}));all[m.d]={...durations(parts,win),raw:durations(parts.map(w=>({...w,prediction:w.raw})),win),parts:parts.map(({imp,...q})=>q),topic:m.houses.includes(e.cusp),ascStable:sen?.ascStable??null};}
 const allowed=V().classical.filter(d=>d<40),topic=unique([1,9,e.div,...V().META.filter(m=>allowed.includes(m.d)&&m.houses.includes(e.cusp)).map(m=>m.d)]).filter(d=>allowed.includes(d));
 const merged=ws.map((w,i)=>{const d=topic.map(d=>all[d].parts[i]).filter(p=>p?.stable&&F(p.s)&&F(p.c)),s=mean(d.map(p=>p.s)),c=mean(d.map(p=>p.c));return {...w,s,c,known:d.length,total:topic.length,prediction:d.length/topic.length>=.7?grade(s,c):null};});
 return {all,ensemble:{...durations(merged,win),topic,parts:merged}};
}
function avProfile(ctx){const v=root.ASHTAKVARGA,asc=V().sign(ctx.natal.asc.sid);if(!v||!V().C.every(g=>F(ctx.natal.planets[g]?.sid)))return null;const bav=v.computeAllBAV(ctx.natal.planets,asc,ctx.natal.asc.sid%30,false),sav=v.computeSAV(bav),totals=Object.fromEntries(V().C.map(g=>[g,bav[g].total]));if(sav.reduce((x,y)=>x+y,0)!==337||V().C.some(g=>totals[g]!==v.BAV_TOTALS[g]))return null;const occupied=unique(V().C.map(g=>V().sign(ctx.natal.planets[g].sid))),reductions=Object.fromEntries(V().C.map(g=>[g,v.computeReducedBAV(bav[g].bindus,occupied)]));return {bav,sav,totals,asc,reductions,rekha:v.savToRekha(sav),houseSAV:Array.from({length:12},(_,i)=>sav[mod(asc+i)])};}
function avEvent(ctx,p,e,win){
 if(!p.av)return {prediction:null,kind:'sample',rows:[]};const rootAV=root.ASHTAKVARGA,focus=unique(['Jupiter','Saturn',V().L[mod(p.av.asc+e.cusp-1)]]).filter(g=>V().C.includes(g)),rows=[];
 for(const at of root.CASE_VALIDATION.sampleTimes(win))try{
 const planets=root.computeAll(at/DAY+JD0,ctx.birth.ayan,1,ctx.birth.ephem),ps=focus.map(g=>{const x=planets[g]?.sid;if(!F(x))return {g,known:false};const sign=V().sign(x),house=V().house(sign,p.av.asc),bav=p.av.bav[g],bindu=bav.bindus[sign],avg=bav.total/12,kaksha=rootAV.getKaksha(x%30),grant=rootAV.kakshaGrantsBindu(bav,sign,kaksha.lord);return {g,known:true,sign,house,bindu,avg,kaksha:kaksha.lord,grant,sav:p.av.sav[sign],core:e.core.includes(house),competing:e.competing.includes(house),support:e.core.includes(house)&&bindu>=avg&&grant,caution:e.competing.includes(house)&&bindu<avg};});
 const yes=ps.some(q=>q.support),no=ps.some(q=>q.caution);rows.push({at,planets:ps,prediction:ps.some(q=>!q.known)||yes&&no?null:yes});
 }catch(err){rows.push({at,error:err.message,prediction:null});}
 return {...sampleSummary(rows.map(w=>w.prediction)),kind:'sample',rows,focus,coreSAV:e.core.map(h=>({house:h,bindus:p.av.houseSAV[h-1]})),note:'Classical seven BAVs/SAV; own-planet mean and kaksha grant; not a verified event forecast.'};
}
function lalProfile(chart){
 const natal=chart?.charts?.[1];if(!natal)return null;
 const rows=V().G.map(g=>{const h=natal.planets[g].house;return {planet:g,house:h,pakka:(LF[g]??[]).includes(h),pakkaHouses:LF[g]??[],fixedSign:V().S[h-1],generalStatus:root.LAL_KITAB?.VARSHPHAL_RULES?.[g]?.good.includes(h)?'supportive':root.LAL_KITAB?.VARSHPHAL_RULES?.[g]?.bad.includes(h)?'challenging':'unknown'};});
 return {rows,note:'Whole-sign natal houses relabelled fixed Aries–Pisces. Pakka table from the application research convention; annual house lookup applied to natal house only as a proxy, not a reconstructed Lal Kitab annual chart.'};
}
function ageOn(b,t){const [y,m,d]=b.split('-').map(Number),z=new Date(t);let age=z.getUTCFullYear()-y;if(z.getUTCMonth()+1<m||z.getUTCMonth()+1===m&&z.getUTCDate()<d)age--;return age;}
function lalEvent(profile,b,e,win){
 if(!profile.lal||!root.LAL_KITAB||!b||!win)return {prediction:null,kind:'proxy',rows:[]};const [y,m,d]=b.split('-').map(Number),bounds=[win.start];for(let yr=new Date(win.start).getUTCFullYear();yr<=new Date(win.end).getUTCFullYear();yr++){const v=Date.UTC(yr,m-1,d);if(v>win.start&&v<win.end)bounds.push(v);}bounds.push(win.end);
 const rows=bounds.slice(0,-1).map((start,i)=>{const age=ageOn(b,start),cycle=age<0?null:root.LAL_KITAB.get35YearCycle(age+1),r=profile.lal.rows.find(r=>r.planet===cycle?.planet),core=r&&e.core.includes(r.house),caution=r&&e.competing.includes(r.house)&&r.generalStatus==='challenging';return {start,end:bounds[i+1],age,cycleLord:cycle?.planet,house:r?.house,status:r?.generalStatus,prediction:r?core&&caution?null:!!(core&&r.generalStatus==='supportive'):null};});
 return {...durations(rows,win),kind:'proxy',rows,note:'Existing 35-year cycle + natal house proxy; age uses civil birth-date anniversary in UTC, not full Lal Kitab Varshphal.'};
}
function layers(row,win){
 if(!row?.refined)return {};
 const x=row.refined,ps=x.periods,base=row.baseline,ctx=x.context??{};
 const exact=(list,fn)=>method(durations((list??[]).map(w=>({...w,prediction:fn(w)})),win).prediction,'interval',{...durations((list??[]).map(w=>({...w,prediction:fn(w)})),win)});
 const sampled=(list,fn)=>method(sampleSummary((list??[]).map(fn)).prediction,'sample',sampleSummary((list??[]).map(fn)));
 const route=base?.samples??[];
 const out={Agent54:method(base?.prediction??null,'interval'),Agent55:method(x.prediction??null,'interval'),
 KP:exact(ps,w=>w.gate??null),Parashari:exact(ps,w=>{const p=(w.parts??[]).filter(p=>['D1_lord','Bhavat_Bhavam','MD_direct','AD_direct','PD_direct','active_yoga'].includes(p.id));return p.length&&p.every(p=>p.known)?grade(mean(p.map(x=>x.s)),mean(p.map(x=>x.c))):null;}),
 Jaimini:exact(ctx.jaimini,w=>w.known?grade(w.s,w.c):null),Varshaphala:exact(ctx.annual,w=>tone(w.status)),SBC:sampled(ctx.samples,w=>tone(w.sbc)),FastTransit:sampled(ctx.samples,w=>tone(w.fast)),SlowTransit:sampled(ctx.samples,w=>tone(w.slow))};
 for(const id of ['kpNatal','kpPeriod','sd','double','av','divisional'])out['Agent54_'+id]=sampled(route,w=>tone(w.methods?.find(m=>m.id===id)?.tone));
 return out;
}
function birthProfile(ctx,p){
 const vargas=V().build(ctx.natal);if(!vargas)return null;const av=avProfile(ctx),sensitivity=V().clockSensitivity(ctx);return {vargas,av,sensitivity,lal:lalProfile(vargas),numerology:numBirth(p.birth.date,p.name),
 d1:ctx.natal.asc.sid,legacyDifferences:typeof root.divLon==='function'?V().META.map(m=>({d:m.d,asc:V().sign(root.divLon(ctx.natal.asc.sid,m.d))!==vargas.charts[m.d].asc,planets:V().G.filter(g=>V().sign(root.divLon(ctx.natal.planets[g].sid,m.d))!==vargas.charts[m.d].planets[g].sign)})):null};
}
function shifted(ctx,p,e,win,ensemble){
 const shift=POLICY.yearShiftDays*DAY,rows=[];for(const delta of [-shift,shift]){const w={...win,start:win.start+delta,end:win.end+delta};if(w.start<ctx.life.start||w.end>ctx.life.end)continue;
  // Only the same predeclared topic ensemble and same duration are evaluated.
  const s=intervals(ctx,w),parts=s.map(w=>{const q=ensemble.topic.map(d=>vargaParts(p.vargas.charts[d],p.sensitivity?.[d],w,e)).filter(x=>x.stable&&F(x.s)&&F(x.c));return {...w,prediction:q.length/ensemble.topic.length>=.7?grade(mean(q.map(x=>x.s)),mean(q.map(x=>x.c))):null};});rows.push({days:delta/DAY,...durations(parts,w)});
 }return rows;
}
function scoreRecord(ctx,p,person,record,old){
 const e=A().CATALOG[record.subtype],win=A().windowFor(record),numeric=e?numEvent(person.birth.date,record.date,e):null,methods={Numerology:method(numeric?.prediction??null,'civil-year'),AlwaysOccurs:method(true,'non-astrological'),NeverOccurs:method(false,'non-astrological')};
 const ret={...record,person:person.id,cohort:person.cohort,birthRating:person.birth.rating,house:e?.cusp??null,numeric,methods,status:'date-only',window:win.error?null:win};
 if(!ctx||!p||!e||win.error||win.start<ctx.life.start||win.end>ctx.life.end)return ret;
 const varga=vargaWindows(ctx,p,e,win),av=avEvent(ctx,p,e,win),lal=lalEvent(p,person.birth.date,e,win);
 Object.assign(methods,layers(old,win),{VargaTopic:method(varga.ensemble.prediction,'interval',{...varga.ensemble,parts:undefined}),Ashtakavarga:method(av.prediction,'sample',{coverage:av.coverage,support:av.support,rows:av.rows?.length}),LalKitab:method(lal.prediction,'proxy',{coverage:lal.coverage,support:lal.support})});
 for(const m of V().META){const x=varga.all[m.d];methods['D'+m.d]=method(x.prediction,'interval',{coverage:x.coverage,support:x.support,raw:x.raw.prediction,stable:x.ascStable,topic:x.topic});}
 return {...ret,status:'calculated',varga,av,lal,shift:shifted(ctx,p,e,win,varga.ensemble),agent55:old?.refined?{baseline:old.baseline?.result,refined:old.refined.result,periods:old.refined.periods.map(w=>({start:w.start,end:w.end,md:w.md,ad:w.ad,pd:w.pd,gate:w.gate,reason:w.reason,anchor:w.anchor,required:w.required,chain:w.chain,levelGates:w.levelGates,support:w.support,caution:w.caution,coverage:w.coverage,cusp:old.refined.natal.cusp,parts:w.parts.map(p=>({id:p.id,known:p.known,s:p.s,c:p.c,core:p.core,competing:p.competing,planet:p.planet,lord:p.lord}))}))}:null};
}
function tally(rows,key){const m={hit:0,miss:0,falsePositive:0,negative:0,abstained:0,unavailable:0,events:rows.length};for(const r of rows){const x=r.methods[key];if(!x){m.unavailable++;continue;}if(x.prediction==null){m.abstained++;continue;}if(r.outcome==='occurred')m[x.prediction?'hit':'miss']++;else m[x.prediction?'falsePositive':'negative']++;}const p=m.hit+m.miss,n=m.falsePositive+m.negative;m.occurrenceRate=p?m.hit/p:null;m.controlFP=n?m.falsePositive/n:null;m.coverage=rows.length?(p+n)/rows.length:0;return m;}
function metrics(rows){const keys=unique(rows.flatMap(r=>Object.keys(r.methods)));return Object.fromEntries(keys.map(key=>[key,{...tally(rows,key),kind:rows.find(r=>r.methods[key])?.methods[key]?.kind}]));}
function prior(rows){
 const counts={};for(const r of rows.filter(r=>r.cohort==='development')){const z=counts[r.subtype]??(counts[r.subtype]={yes:0,no:0});z[r.outcome==='occurred'?'yes':'no']++;}
 for(const r of rows){const z=counts[r.subtype]; // No training-row self-fit: leave-one-out for development only.
 const y=z?z.yes-(r.cohort==='development'&&r.outcome==='occurred'?1:0):0,n=z?z.no-(r.cohort==='development'&&r.outcome==='absent'?1:0):0;
 r.methods.FrequencyPrior=method(y+n>=2?y>=n:null,'non-astrological',{trainingOccurrences:y,trainingControls:n});}
 return counts;
}
function diagnostics(rows){
 const failures={},chains={},combinations={},byRoute={},paired={};
 for(const r of rows.filter(r=>r.status==='calculated')){
  const rr=byRoute[r.subtype]??(byRoute[r.subtype]={events:0,occurrences:0,controls:0,gateMiss:0,below:0});rr.events++;rr[r.outcome==='occurred'?'occurrences':'controls']++;
  const ps=r.agent55?.periods??[],reasons=unique(ps.map(w=>w.reason));for(const x of reasons)failures[x]=(failures[x]??0)+1;rr.gateMiss+=+ps.some(w=>w.gate===false);rr.below+=+ps.some(w=>w.reason==='below support threshold');
  for(const k of unique(ps.map(w=>[w.md,w.ad,w.pd].join('/')))){const z=chains[k]??(chains[k]={events:0,occurred:0,controls:0,baselineHit:0,strictHit:0});z.events++;z[r.outcome==='occurred'?'occurred':'controls']++;z.baselineHit+=+(r.outcome==='occurred'&&r.methods.Agent54?.prediction===true);z.strictHit+=+(r.outcome==='occurred'&&r.methods.Agent55?.prediction===true);}
  for(const k of unique(ps.flatMap(w=>w.parts.filter(p=>p.known&&p.core?.length&&p.planet).flatMap(p=>p.core.map(h=>p.id+':'+p.planet+':H'+h))))){const z=combinations[k]??(combinations[k]={events:0,occurred:0,control:0,strictHit:0});z.events++;z[r.outcome==='occurred'?'occurred':'control']++;z.strictHit+=+(r.outcome==='occurred'&&r.methods.Agent55?.prediction===true);}
  for(const [k,m] of Object.entries(r.methods)){if(k==='Agent55'||m.prediction==null||r.methods.Agent55?.prediction==null)continue;const z=paired[k]??(paired[k]=[]);z.push(r);}
 }
 const pairedMetrics=Object.fromEntries(Object.entries(paired).map(([k,r])=>[k,{n:r.length,method:tally(r,k),Agent55:tally(r,'Agent55')}]));
 const shiftRows=rows.filter(r=>r.shift?.length&&r.outcome==='occurred'),observed=shiftRows.filter(r=>F(r.methods.VargaTopic?.support)),obs=mean(observed.map(r=>r.methods.VargaTopic.support)),bg=mean(observed.map(r=>mean(r.shift.map(w=>w.support).filter(F))).filter(F));
 return {failures:Object.entries(failures).sort((a,b)=>b[1]-a[1]),chains:Object.entries(chains).sort((a,b)=>b[1].events-a[1].events),combinations:Object.entries(combinations).sort((a,b)=>b[1].events-a[1].events),byRoute,pairedMetrics,shift:{events:observed.length,observedExposure:obs,shiftedExposure:bg,note:'±365 day same-duration comparison, not confirmed non-events, not causal/statistical evidence.'}};
}
async function run(registry,oldReport,{onProgress=()=>{},yieldUI=async()=>{}}={}){
 const profiles=[],rows=[];
 for(const person of registry){const can=root.CASE_VALIDATION.eligible(person),ctx=can?root.CASE_VALIDATION.cast(person):null,profile=ctx&&!ctx.error?birthProfile(ctx,person):null,old=oldReport?.cases.find(c=>c.id===person.id);
  profiles.push({id:person.id,name:person.name,field:person.field,birth:person.birth,cohort:person.cohort,status:profile?'calculated':'date-only',reason:profile?null:ctx?.error??person.birth.note,numerology:numBirth(person.birth.date,person.name),...profile});
  for(const e of person.events)rows.push(scoreRecord(profile?ctx:null,profile,person,e,old?.rows.find(r=>r.id===e.id)));
  onProgress(profiles.length,registry.length);await yieldUI();}
 const freq=prior(rows),cohorts=Object.fromEntries(unique(registry.map(p=>p.cohort)).map(c=>[c,{profiles:profiles.filter(p=>p.cohort===c).length,calculated:profiles.filter(p=>p.cohort===c&&p.status==='calculated').length,metrics:metrics(rows.filter(r=>r.cohort===c)),diagnostics:diagnostics(rows.filter(r=>r.cohort===c))}]));
 return {version:POLICY.version,policy:POLICY,sources:SOURCES,profiles,rows,metrics:metrics(rows),timedMetrics:metrics(rows.filter(r=>r.status==='calculated')),cohorts,diagnostics:diagnostics(rows),frequencyPrior:freq,note:'Historical, non-random cohorts; original 50 development, next 50 already inspected, new profiles are disjoint retrospective evaluation, not prospective/blinded. Numerology uses available recorded dates even without birth clock. No production model promotion.'};
}
function csv(r){const keys=unique(r.rows.flatMap(x=>Object.keys(x.methods))),q=v=>'"'+String(v??'').replace(/^[=+@-]/,m=>"'"+m).replace(/"/g,'""')+'"';return [['Person','Cohort','Birth rating','Event','House','Date','Precision','Outcome','Source','Chart status',...keys].map(q).join(','),...r.rows.map(row=>[r.profiles.find(p=>p.id===row.person)?.name,row.cohort,row.birthRating,row.label,row.house,row.date,row.precision,row.outcome,row.source?.url,row.status,...keys.map(k=>!row.methods[k]?'unavailable':row.methods[k].prediction===true?'supportive':row.methods[k].prediction===false?'not supportive':'abstained')].map(q).join(','))].join('\r\n')+'\r\n';}
root.AGENT56_METHODS=Object.freeze({POLICY,SOURCES,LF,NUM,numBirth,numEvent,grade,tone,durations,sampleSummary,vargaParts,vargaWindows,avProfile,avEvent,lalProfile,lalEvent,birthProfile,scoreRecord,tally,metrics,diagnostics,run,csv});if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT56_METHODS;
})(typeof window!=='undefined'?window:globalThis);
