/* Agent48 · explainable event activation. Independent symbolic checks, NOT likelihoods. */
(function(root){
'use strict';
const F=Number.isFinite,DAY=86400000,HOUR=3600000,G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'],P=[...G,'Rahu','Ketu'],L=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'],SIG=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'],EXPECTED=[48,49,39,54,56,52,39],mod=(n,m=12)=>(n%m+m)%m,sign=x=>F(x)?Math.floor(mod(x,360)/30):null,house=(s,a)=>s==null||a==null?null:mod(s-a)+1,unique=a=>[...new Set(a)],O=()=>root.LIFETIME_TIMING_OVERLAY,K=()=>root.KUNDLI_REPORT,MF=()=>root.MULTIYEAR_FORECAST;
const bvTone=n=>!F(n)?'undetermined':n>=5?'supportive':n<=3?'challenging':'neutral',svTone=n=>!F(n)?'undetermined':n>=30?'supportive':n<=25?'challenging':'neutral';
const impact=(r)=>!r?'undetermined':r.core?.length||r.supportHouses?.length?r.competing?.length?'mixed':'supportive':r.competing?.length?'challenging':'neutral';
function av(natal,provider=root.ASHTAKVARGA){
 const a=sign(natal?.asc?.sid);if(a==null||!G.every(g=>F(natal?.planets?.[g]?.sid))||!provider?.computeAllBAV||!provider?.computeSAV)return {status:'undetermined',reason:'Complete natal seven-planet/Ascendant chart and AV provider required.'};
 try{
  const b=provider.computeAllBAV(natal.planets,a,mod(natal.asc.sid,30),false);
  if(!G.every((g,i)=>b[g]?.bindus?.length===12&&b[g].bindus.every(v=>Number.isInteger(v)&&v>=0&&v<=8)&&b[g].bindus.reduce((s,v)=>s+v,0)===EXPECTED[i]))throw Error('Classical BAV totals or range did not validate.');
  const sav=provider.computeSAV(b);if(sav?.length!==12||!sav.every((v,i)=>v===G.reduce((s,g)=>s+b[g].bindus[i],0))||sav.reduce((s,v)=>s+v,0)!==337)throw Error('Seven-planet SAV total did not validate.');
  return {status:'calculated',bav:Object.fromEntries(G.map(g=>[g,b[g].bindus.slice()])),sav:sav.slice(),total:337};
 }catch(e){return {status:'undetermined',reason:e.message};}
}
function contact(raw,a,g){
 const s=sign(raw?.positions?.[g]?.sid),h=house(s,a),offsets=g==='Jupiter'?[5,7,9]:[3,7,10];
 return {planet:g,sign:s,house:h,houses:h==null?null:[h,...offsets.map(x=>mod(h+x-2)+1)],sid:s==null?null:raw.positions[g].sid};
}
function doubleTransit(raw,natal){
 const a=sign(natal?.asc?.sid),j=contact(raw,a,'Jupiter'),s=contact(raw,a,'Saturn');
 return {status:j.houses&&s.houses?'calculated':'undetermined',jupiter:j,saturn:s,common:j.houses&&s.houses?j.houses.filter(h=>s.houses.includes(h)).sort((x,y)=>x-y):null};
}
function strength(ctx,provided){
 let r=provided;try{if(!r)r=root.STRENGTH_PROFILE?.evaluate(ctx.natal,{birth:ctx.birth,at:ctx.at,reference:ctx.life.reference});}catch(e){return {status:'undetermined',reason:e.message,rows:[]};}
 return {status:r?.rows?.length?'partial':'undetermined',rows:(r?.rows??[]).filter(x=>G.includes(x.planet)).map(x=>({planet:x.planet,sthana:F(x.sthana)?x.sthana:null,dig:F(x.dig)?x.dig:null,kalaSubtotal:F(x.kalaSubtotal)?x.kalaSubtotal:null,kalaKnown:x.kalaKnown??null,cheshta:F(x.cheshta)?x.cheshta:null,required:x.required??null,fullRatio:F(x.fullRatio)?x.fullRatio:null,fullTotal:F(x.fullTotal)?x.fullTotal:null}))};
}
function plan(ctx,{date,mode='day',ids=[]}={}){
 const life=ctx?.life,o=life?.offset,valid=['day','month','year'].includes(mode),t=valid&&O()?.localDateTime(date,'00:00',o),chosen=unique(ids);
 if(!life||!valid||!F(t)||!chosen.length||chosen.length>6||!chosen.every(id=>life.events.some(e=>e.id===id)))return {error:'Choose a date, mode and 1–6 activities.'};
 const d=new Date(t+o*HOUR),y=d.getUTCFullYear(),m=d.getUTCMonth(),start=mode==='day'?t:Date.UTC(y,mode==='year'?0:m,1)-o*HOUR,end=mode==='day'?t+DAY:Date.UTC(y+(mode==='year'?1:0),mode==='year'?0:m+1,1)-o*HOUR,step=mode==='year'?7:1;
 if(start<life.start||end>life.end)return {error:'Selected period must be wholly within computed lifetime.'};
 // Sample at local noon; each sample is an instant, not a day-long verdict.
 const times=[];for(let a=start;a<end;a+=step*DAY)times.push(a+12*HOUR);
 return {mode,date,start,end,offset:o,ids:chosen,stepDays:step,times};
}
const routesFor=(p,e)=>({direct:root.LIFETIME_EVENT_GRAPH.route(p?.direct,e),star:root.LIFETIME_EVENT_GRAPH.route(p?.starHouses,e),sub:root.LIFETIME_EVENT_GRAPH.route(p?.subHouses,e),ssl:root.LIFETIME_EVENT_GRAPH.route(p?.sslHouses,e)});
function summarize(ctx,e,x,periods,dt,planetRows,sv){
 const core=e.core,sup=e.support,opp=e.competing,common=dt.common,sharedCore=common?.filter(h=>core.includes(h))??[],sharedSupport=common?.filter(h=>sup.includes(h))??[],sharedCompeting=common?.filter(h=>opp.includes(h))??[];
 const matrix=periods.map(p=>{const profile=ctx.profiles?.[p.lord],q=planetRows.find(x=>x.planet===p.lord);return {...p,star:profile?.star??null,sub:profile?.sub??null,ssl:profile?.ssl??null,routes:routesFor(profile,e),check:K().periodKpCheck(profile,e),bav:q?.bav??null,strength:q?.strength??null};});
 const lord=e.natal?.lord,lordHouse=house(sign(ctx.natal.planets?.[lord]?.sid),sign(ctx.natal.asc.sid)),lordDouble=common&&lordHouse!=null?common.includes(lordHouse):null;
 const divisional=unique([9,10,e.div]).map(d=>{const v=d===9?e.natal?.d9:d===10?e.natal?.d10:e.natal?.div;return {div:d,lord:v?.lord??null,house:v?.house??null,dignity:v?.dignity??null,tulyaHouse:v?.tulyaHouse??null,route:v?.route??null,tone:impact(v?.route)};});
 const natal={promise:x?.promise??{status:'undetermined',matched:false},lord,house:lordHouse,bhavatBhavam:e.natal?.bb??null,bhavatLord:e.natal?.bbLord??null,components:e.natal?.components??[],divisional,strength:planetRows.find(x=>x.planet===lord)?.strength??null};
 const j=planetRows.find(x=>x.planet==='Jupiter'),s=planetRows.find(x=>x.planet==='Saturn'),sav=core.map(h=>({house:h,value:sv.find(x=>x.house===h)?.sav??null}));
 const support=[],caution=[],unknown=[];
 if(natal.promise.status==='undetermined')unknown.push('Natal KP promise');else if(natal.promise.matched)support.push('Natal KP promise');else caution.push('Natal KP promise not matched');
 if(!x?.timing||x.timing.status==='undetermined')unknown.push('MD/AD/PD KP gate');else if(x.timing.qualifies)support.push('MD/AD/PD KP gate');else caution.push('MD/AD/PD gate not matched');
 for(const [label,v] of [['Fast KP',x?.fast?.status],['Annual Mudda',x?.annual?.rows?.some(r=>r.impact?.status==='undetermined')?'undetermined':x?.annual?.status],['SBC',x?.sbc?.status],['Sookshma KP',matrix.find(x=>x.level==='SD')?.check?.status]]){if(!v||v==='undetermined')unknown.push(label);else {if(['mixed','supportive'].includes(v))support.push(label);if(['mixed','challenging'].includes(v))caution.push(label);}}
 if(!common)unknown.push('Double transit');else{if(sharedCore.length||sharedSupport.length||lordDouble)support.push('Double-transit event contact');if(sharedCompeting.length)caution.push('Double transit also contacts competing houses');}
 for(const q of [j,s]){if(q?.bav==null)unknown.push((q?.planet??'Planet')+' BAV');else if(bvTone(q.bav)==='supportive')support.push(q.planet+' BAV');else if(bvTone(q.bav)==='challenging')caution.push(q.planet+' BAV');}
 if(sav.some(x=>x.value==null))unknown.push('Core house SAV');else{if(sav.some(x=>svTone(x.value)==='supportive'))support.push('Core-house SAV (at least one high)');if(sav.some(x=>svTone(x.value)==='challenging'))caution.push('Core-house SAV (at least one low)');}
 for(const v of divisional){if(v.tone==='undetermined')unknown.push('D'+v.div);else{if(['supportive','mixed'].includes(v.tone))support.push('D'+v.div+' house route');if(['challenging','mixed'].includes(v.tone))caution.push('D'+v.div+' house route');}}
 // Strength is documented, not turned into a fabricated complete score or a gate.
 const strict=!!(natal.promise.matched&&x?.timing?.qualifies&&x?.fast?.matched&&x?.annual?.matched&&x?.verdict?.qualified);
 const delayWatch=!!(dt.saturn.houses?.some(h=>core.includes(h))&&(dt.saturn.houses.some(h=>opp.includes(h))||bvTone(s?.bav)==='challenging'));
 if(delayWatch)caution.push('Saturn core contact + competing contact or low BAV (delay theme)');
 const contradiction=support.length>0&&caution.length>0;
 const status=unknown.length?'undetermined':!natal.promise.matched?'promise-unmatched':!x?.timing?.qualifies?'period-unmatched':!strict?'timing-unconfirmed':contradiction?'mixed':'supportive';
 return {id:e.id,name:e.name,base:x?.base??null,natal,matrix,sharedCore,sharedSupport,sharedCompeting,lordDouble,strict,status,contradiction,delayWatch,support,caution,unknown,fast:x?.fast?.status??'undetermined',annual:x?.annual?.status??'undetermined',sbc:x?.sbc?.status??'undetermined',benefic:x?.sbc?.benefic??[],malefic:x?.sbc?.malefic??[]};
}
function point(ctx,t,ids,{avData,strengthData,sds,snapshot,annual,includeInspection=false}){
 let raw,calls=0;const inspect=O().inspect(ctx,t,ids,{annual,snapshot:(...a)=>{calls++;return raw=snapshot(...a);}});
 const a=sign(ctx.natal.asc.sid),dt=doubleTransit(raw,ctx.natal),sd=MF().periodAt(sds,t),w=O().periodAt(ctx,t),periods=[...(w?.periods??[]).map(x=>({level:x.level,lord:x.lord,start:x.start,end:x.end})),...(sd?[{level:'SD',lord:sd.lord,start:sd.start,end:sd.end}]:[])];
 const planets=P.map(g=>{const sid=raw?.positions?.[g]?.sid,s=sign(sid),p=ctx.profiles?.[g];return {planet:g,sid:s==null?null:sid,sign:s==null?null:SIG[s],house:house(s,a),bav:s==null?null:avData.bav?.[g]?.[s]??null,strength:strengthData.rows.find(x=>x.planet===g)??null,star:p?.star??null,sub:p?.sub??null,ssl:p?.ssl??null};});
 const houses=Array.from({length:12},(_,i)=>{const h=i+1,s=mod(a+i),lord=L[s],links=periods.map(p=>{const kp=ctx.profiles?.[p.lord],routes=[['direct',kp?.direct],['star',kp?.starHouses],['sub',kp?.subHouses],['SSL',kp?.sslHouses]].filter(([,x])=>x?.includes(h)).map(([k])=>k);return {level:p.level,lord:p.lord,routes,known:!!kp&&[kp.direct,kp.starHouses,kp.subHouses,kp.sslHouses].every(Array.isArray)};});return {house:h,sign:SIG[s],lord,sav:avData.sav?.[s]??null,jupiter:dt.jupiter.houses?dt.jupiter.houses.includes(h):null,saturn:dt.saturn.houses?dt.saturn.houses.includes(h):null,double:dt.common?dt.common.includes(h):null,links,active:links.filter(x=>x.routes.length).length,strength:strengthData.rows.find(x=>x.planet===lord)??null};});
 return {at:t,source:inspect.source,error:inspect.error??null,...(includeInspection?{inspection:inspect}:{}),snapshotCalls:calls,periods,dt,planets,houses,events:ctx.life.events.filter(e=>ids.includes(e.id)).map(e=>summarize(ctx,e,inspect.events.find(x=>x.id===e.id),periods,dt,planets,houses))};
}
function groups(plan,points){
 const bins=new Map();for(const p of points){const d=new Date(p.at+plan.offset*HOUR).toISOString(),k=plan.mode==='year'?d.slice(0,7):d.slice(0,10);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(p);}
 return [...bins].map(([key,ps])=>({key,samples:ps.length,events:plan.ids.map(id=>{const es=ps.map(p=>p.events.find(e=>e.id===id)).filter(Boolean);return {id,known:es.filter(e=>e.status!=='undetermined').length,strict:es.filter(e=>e.strict).length,mixed:es.filter(e=>e.contradiction).length,statuses:Object.fromEntries(unique(es.map(e=>e.status)).map(k=>[k,es.filter(e=>e.status===k).length]))};})}));
}
async function scan(ctx,opts={}){
 if(!O()?.current(ctx)||!MF()||!K())return {status:'unavailable',error:'Active profile or event engine unavailable.'};
 const p=plan(ctx,opts);if(p.error)return {status:'unavailable',error:p.error};
 const {live=()=>true,onProgress=()=>{},yieldUI=()=>new Promise(r=>setTimeout(r,0)),snapshot=root.YOGA_ACTIVATION_TIMELINE?.snapshot,annual=root.INTEGRATED_EVENT_TIMING.makeAnnualProvider(ctx.natal,ctx.birth,{maxYears:3,profileScoped:true,birthJD:ctx.at/DAY+2440587.5})}=opts;
 if(typeof snapshot!=='function')return {status:'unavailable',error:'Snapshot provider unavailable.'};
 const avData=av(ctx.natal,opts.avProvider),strengthData=strength(ctx,opts.strength),sds=MF().sookshma(ctx.tree),points=[];
 for(const t of p.times){if(!live()||!O().current(ctx))return {status:'cancelled',points:[]};points.push(point(ctx,t,p.ids,{avData,strengthData,sds,snapshot,annual}));if(points.length%3===0){onProgress(points.length,p.times.length);await yieldUI();}}
 if(!live()||!O().current(ctx))return {status:'cancelled',points:[]};
 return {status:points.some(p=>p.error||p.events.some(e=>e.status==='undetermined'))?'partial':'calculated',name:ctx.life.name,plan:p,av:avData,strength:strengthData,points,groups:groups(p,points),snapshotCount:points.reduce((s,p)=>s+p.snapshotCalls,0),annualCharts:annual.info?.yearCharts??null};
}
function csv(r){const q=x=>'"'+String(x??'').replace(/^[=+@-]/,m=>"'"+m).replace(/"/g,'""')+'"';return [['UTC','Activity','Activation status','Strict KP','Original support','Original competing','Double core','Double support','Double competing','Support reasons','Caution reasons','Unknown'],...r.points.flatMap(p=>p.events.map(e=>[new Date(p.at).toISOString(),e.name,e.status,e.strict,e.base?.support,e.base?.competing,e.sharedCore.join('/'),e.sharedSupport.join('/'),e.sharedCompeting.join('/'),e.support.join('; '),e.caution.join('; '),e.unknown.join('; ')]))].map(a=>a.map(q).join(',')).join('\r\n');}
const api={av,bvTone,svTone,doubleTransit,strength,plan,groups,point,scan,csv};root.EVENT_ACTIVATION=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
