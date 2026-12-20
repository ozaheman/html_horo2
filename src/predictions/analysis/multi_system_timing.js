/* Agent50: multi-system evidence at actual sampled times. No outcome probabilities. */
(function(root){
'use strict';
const F=Number.isFinite,DAY=86400000,HOUR=3600000,MAX=96,MAX_EVENTS=6,MAX_RECORDS=12,O=()=>root.LIFETIME_TIMING_OVERLAY,A=()=>root.EVENT_ACTIVATION,V=()=>root.EVENT_VERIFICATION,M=()=>root.MULTIYEAR_FORECAST,H=()=>root.HISTORICAL_REFINEMENT,K=()=>root.KUNDLI_REPORT,uniq=a=>[...new Set(a)],valid=t=>['supportive','mixed','challenging','neutral'].includes(t),good=t=>t==='supportive'||t==='mixed',bad=t=>t==='challenging'||t==='mixed';
const SOURCES=Object.freeze({parashari:'lifetime_event_graph.js + event_verification.js (existing D1, Bhavat Bhavam, varga, yoga and direct lord screens)',kpNatal:'kundli_report.js · cuspPromise; KP15 master-guide cross-check where applicable',kpPeriod:'kundli_report.js · exact MD/AD/PD star/sub/SSL gate',sd:'multiyear_forecast.js · proportional Sookshma; kundli_report.js · periodKpCheck',fast:'integrated_event_timing.js · sampled Sun/Moon KP trigger',jaimini:'event_verification.js · configured first-cycle Chara + Rashi Drishti; optional equal-twelfth Chara AD context',annual:'integrated_event_timing.js · solar-return Mudda, year lord, Muntha',sbc:'event_boundary_timeline.js · Rau motion/nature, 28-star grid Vedha on event targets',double:'event_activation.js · Jupiter/Saturn natal whole-sign contacts',av:'ashtakvarga_core.js + event_activation.js · seven-planet SAV and natal BAV at transit sign',divisional:'lifetime_event_graph.js + event_activation.js · D9/D10/topic varga, Rashi Tulya'});
const NAMES={parashari:'Parashari / classical',kpNatal:'KP natal promise',kpPeriod:'KP MD / AD / PD',sd:'Sookshma KP',fast:'Fast KP transit',jaimini:'Jaimini Chara',annual:'Varshaphala',sbc:'SBC Vedha',double:'Jupiter–Saturn double contact',av:'Ashtakavarga',divisional:'Divisional cross-check'};
const tone=(s,c)=>s?c?'mixed':'supportive':c?'challenging':'neutral';
const hs=a=>a?.length?a.map(h=>'H'+h).join(', '):'—';
function noons(start,end,step){
 const last=end-DAY/2,out=[];for(let t=start+DAY/2;t<end;t+=step*DAY)out.push(t);if(out.length&&out.at(-1)!==last)out.push(last);return out;
}
function calendarPlan(life,{from,to,stepDays=7,ids=[]}={}){
 const start=O()?.localDateTime(from,'00:00',life?.offset),last=O()?.localDateTime(to,'00:00',life?.offset),end=F(last)?last+DAY:null,chosen=uniq(ids);
 if(!life||!F(start)||!F(end)||end<=start||start<life.start||end>life.end||end-start>5*366*DAY||![1,7,14,30].includes(stepDays)||!chosen.length||chosen.length>MAX_EVENTS||!chosen.every(id=>life.events.some(e=>e.id===id)))return {error:'Choose a valid calendar range inside the lifetime (up to 5 years), 1–6 tracks, and sample spacing.'};
 if(Math.ceil((end-start)/(stepDays*DAY))+1>MAX+1)return {error:'Sample budget exceeded; increase spacing or narrow range.'};
 const times=noons(start,end,stepDays);if(times.length>MAX)return {error:'Sample budget exceeded; maximum '+MAX+' unique instants.'};
 return {mode:'calendar',from,to,start,end,offset:life.offset,stepDays,ids:chosen,items:times.map(at=>({at,ids:chosen.slice(),records:[]})),records:[]};
}
function historyPlan(life,{records=[],stepDays=7,asOf=Date.now()}={}){
 if(!Array.isArray(records)||!records.length||records.length>MAX_RECORDS||![1,7,14,30].includes(stepDays)||!F(asOf))return {error:'Select 1–12 historical observations and a spacing.'};
 const clean=[],map=new Map();
 for(const raw of records){const r=H().record(life,raw,clean,asOf);if(r.error)return r;clean.push(r);const times=r.precision==='instant'?[r.start]:noons(r.start,r.end,stepDays);
  for(const at of times){if(!map.has(at))map.set(at,{at,ids:[],records:[]});const q=map.get(at);if(!q.ids.includes(r.eventId))q.ids.push(r.eventId);q.records.push(r.id);if(map.size>MAX||q.ids.length>MAX_EVENTS)return {error:'Historical scan exceeds 96 unique instants or 6 activities at one instant; reduce records or increase spacing.'};}
 }
 const items=[...map.values()].sort((a,b)=>a.at-b.at);return {mode:'history',start:Math.min(...clean.map(x=>x.start)),end:Math.max(...clean.map(x=>x.end)),offset:life.offset,stepDays,ids:uniq(clean.map(x=>x.eventId)),items,records:clean,asOf};
}
function method(id,t,detail,extra={}){return {id,name:NAMES[id],tone:valid(t)?t:'undetermined',detail:detail??'Not calculated',source:SOURCES[id],...extra};}
function detailEvent(ctx,p,id,chara,cas){
 const e=p.events?.find(x=>x.id===id),raw=p.inspection?.events?.find(x=>x.id===id),ev=ctx.life.events.find(x=>x.id===id),t=p.at;
 const q=V().crossCheck(ctx.life,chara,t,id,{point:p.inspection}),para=q.methods?.find(x=>x.name==='Parashari / classical'),ja=q.methods?.find(x=>x.name==='Jaimini'),an=q.methods?.find(x=>x.name==='Varshaphala'),sb=q.methods?.find(x=>x.name==='SBC');
 const sd=e?.matrix?.find(x=>x.level==='SD'),div=e?.natal?.divisional??[],ca=M().periodAt(cas,t),cRoute=ca&&F(ctx.natal.asc.sid)&&root.JEMINI_PREDICTION?.aspectedSigns?root.LIFETIME_EVENT_GRAPH.route([ca.signIndex,...root.JEMINI_PREDICTION.aspectedSigns(ca.signIndex)].map(s=>((s-Math.floor(((ctx.natal.asc.sid%360+360)%360)/30))%12+12)%12+1),ev):null;
 const core=e?.sharedCore??[],support=e?.sharedSupport??[],compete=e?.sharedCompeting??[],both=p.dt?.common??null;
 const j=p.planets?.find(x=>x.planet==='Jupiter'),s=p.planets?.find(x=>x.planet==='Saturn'),sav=ev.core.map(h=>({house:h,value:p.houses?.find(x=>x.house===h)?.sav??null})),avT=[A().bvTone(j?.bav),A().bvTone(s?.bav),...sav.map(x=>A().svTone(x.value))];
 const divT=div.map(x=>x.tone),natal=e?.natal?.promise??raw?.promise;
 const methods=[
 method('parashari',para?.tone,para?('Support '+(para.support??'—')+'%, competing '+(para.competing??'—')+'%, known weight '+para.coverage+'%; '+para.detail.map(x=>x.label+': '+x.detail).join('; ')):null),
 method('kpNatal',natal?.status,natal?'Cusp H'+ev.cusp+' · '+(natal.cusp?.subLord??'—')+' · '+(natal.matched?'Promise rule matched':'Promise rule not matched / unavailable')+(natal.guide?' · Linked guide H'+natal.guide.cusp+(natal.guide.cusp!==ev.cusp?' (different cusp; inherited gate retained)':'')+' · '+natal.guide.label:''):null,{matched:natal?.status==='undetermined'?null:natal?.matched??null}),
 method('kpPeriod',raw?.timing?.status,raw?.timing?'Core '+hs(raw.timing.core)+' · support '+hs(raw.timing.support)+' · competing '+hs(raw.timing.competing)+' · strict period gate '+(raw.timing.qualifies?'matched':'not matched'):null,{matched:raw?.timing?.status==='undetermined'?null:raw?.timing?.qualifies??null}),
 method('sd',sd?.check?.status,sd?sd.lord+' · '+(sd.check?.matched?'stellar/sub route matched':'stellar/sub route not matched')+' · SSL '+(sd.ssl??'—'):null),
 method('fast',raw?.fast?.status,raw?.fast?'Matched fast triggers: '+(raw.fast.hits?.join(', ')||'none')+'; Sun/Moon KP subdivisions at this instant.':null,{matched:raw?.fast?.status==='undetermined'?null:raw?.fast?.matched??null}),
 method('jaimini',ja?.tone,ja?(ja.detail+(ca?' · Chara AD equal-12 variant: '+ca.sign+' / core '+hs(cRoute?.core)+' / competing '+hs(cRoute?.competing):'')):null),
 method('annual',an?.tone,an?.detail,{matched:an?.tone==='undetermined'?null:raw?.annual?.matched??null}),
 method('sbc',sb?.tone,sb?.detail),
 method('double',both===null?'undetermined':tone(core.length||support.length||e?.lordDouble,compete.length),'Common '+hs(both)+' · event core '+hs(core)+' · support '+hs(support)+' · competing '+hs(compete)+' · event lord '+(e?.lordDouble==null?'unknown':e.lordDouble?'contacted':'not contacted')),
 method('av',avT.includes('undetermined')?'undetermined':tone(avT.some(good),avT.some(bad)),'Jupiter BAV '+(j?.bav??'—')+'/8 · Saturn BAV '+(s?.bav??'—')+'/8 · core SAV '+sav.map(x=>'H'+x.house+' '+(x.value??'—')).join(', ')),
 method('divisional',!divT.length||divT.includes('undetermined')?'undetermined':tone(divT.some(good),divT.some(bad)),div.length?div.map(x=>'D'+x.div+' '+(x.lord??'—')+' H'+(x.house??'—')+', Rashi Tulya H'+(x.tulyaHouse??'—')+', route '+hs(x.route?.core)+' / competing '+hs(x.route?.competing)).join('; '):null)
 ];
 const known=methods.filter(x=>valid(x.tone)),strictKnown=!!raw?.verdict&&raw.verdict.tone!=='undetermined',strict=strictKnown?!!raw.verdict.qualified:null;
 return {id,name:ev.name,base:e?.base??q.base??null,methods,known:known.length,supporting:known.filter(x=>good(x.tone)).length,caution:known.filter(x=>bad(x.tone)).length,strict,strictKnown,gate:raw?.verdict?.label??'Not established',activation:e?.status??'undetermined',matrix:e?.matrix??[],natal:e?.natal??null,fastRows:raw?.fast?.rows??[],annualRows:raw?.annual?.rows??[],annualYear:raw?.annual?.year??null,sbc:{benefic:e?.benefic??[],malefic:e?.malefic??[],contacts:raw?.sbc?.contacts??[]},av:{jupiter:j?.bav??null,saturn:s?.bav??null,sav},double:{common:both,core,support,competing:compete},strength:e?.natal?.strength??null,source:p.source??'Unavailable'};
}
function summary(es,total){
 const rows=es.filter(Boolean),usable=rows.filter(e=>e.known>0),full=rows.filter(e=>e.known===Object.keys(NAMES).length);
 return {samples:total,available:usable.length,complete:full.length,strictKnown:rows.filter(e=>e.strictKnown).length,strict:rows.filter(e=>e.strict===true).length,mixed:rows.filter(e=>e.supporting>0&&e.caution>0).length,methodCounts:Object.keys(NAMES).map(id=>{const a=rows.map(e=>e.methods.find(m=>m.id===id)).filter(Boolean);return {id,name:NAMES[id],known:a.filter(x=>valid(x.tone)).length,support:a.filter(x=>good(x.tone)).length,caution:a.filter(x=>bad(x.tone)).length};})};
}
function calendar(plan,points,group='month'){
 const bins=new Map();for(const p of points){const d=new Date(p.at+plan.offset*HOUR).toISOString().slice(0,group==='year'?4:7);if(!bins.has(d))bins.set(d,[]);bins.get(d).push(p);}
 return [...bins].map(([period,ps])=>({period,instants:ps.length,activities:plan.ids.map(id=>{const a=ps.filter(p=>p.ids.includes(id));return {id,...summary(a.map(p=>p.events.find(e=>e.id===id)),a.length)};}).filter(x=>x.samples)}));
}
function history(plan,points){return plan.records.map(r=>{const ps=points.filter(p=>p.records.includes(r.id));return {...r,...summary(ps.map(p=>p.events.find(e=>e.id===r.eventId)),ps.length),dates:ps.map(p=>p.at)};});}
async function scan(ctx,opts={}){
 if(!O()?.current(ctx)||!A()?.point||!V()||!M()||!H())return {status:'unavailable',error:'Selected horoscope and timing engines required.'};
 const p=opts.mode==='history'?historyPlan(ctx.life,opts):calendarPlan(ctx.life,opts);if(p.error)return {status:'unavailable',error:p.error};
 const {live=()=>true,onProgress=()=>{},yieldUI=()=>new Promise(r=>setTimeout(r,0)),snapshot=root.YOGA_ACTIVATION_TIMELINE?.snapshot}=opts;
 if(typeof snapshot!=='function')return {status:'unavailable',error:'Astronomical snapshot provider unavailable.'};
 const annual=opts.annual??root.INTEGRATED_EVENT_TIMING?.makeAnnualProvider(ctx.natal,ctx.birth,{maxYears:10,profileScoped:true,birthJD:ctx.at/DAY+2440587.5});
 if(!annual)return {status:'unavailable',error:'Annual provider unavailable.'};
 const avData=A().av(ctx.natal,opts.avProvider),strengthData=A().strength(ctx,opts.strength),sds=M().sookshma(ctx.tree),chara=opts.chara??V().charaContext(ctx.natal,ctx.life),cas=M().charaSubperiods(chara),points=[];
 for(const item of p.items){if(!live()||!O().current(ctx))return {status:'cancelled',points:[]};let pt;try{pt=A().point(ctx,item.at,item.ids,{avData,strengthData,sds,snapshot,annual,includeInspection:true});}catch(e){pt={at:item.at,error:e.message,source:'Unavailable',events:[],snapshotCalls:0};}
  const events=item.ids.map(id=>detailEvent(ctx,pt,id,chara,cas));
  points.push({...item,events,source:pt.source??'Unavailable',error:pt.error??null,snapshotCalls:pt.snapshotCalls??0});
  if(points.length%3===0){onProgress(points.length,p.items.length);await yieldUI();}
 }
 if(!live()||!O().current(ctx))return {status:'cancelled',points:[]};
 return {status:points.some(p=>p.error||p.events.some(e=>e.known<Object.keys(NAMES).length))?'partial':'calculated',name:ctx.life.name,plan:p,points,months:calendar(p,points),years:calendar(p,points,'year'),history:history(p,points),snapshotCount:points.reduce((s,p)=>s+p.snapshotCalls,0),annualCharts:annual.info?.yearCharts??null,sources:SOURCES,methods:Object.keys(NAMES).length};
}
function csv(r){const q=x=>'"'+String(x??'').replace(/^[=+@-]/,m=>"'"+m).replace(/"/g,'""')+'"';return [['UTC sample','Activity','Original support','Original competing','Known methods','Supporting methods','Caution methods','Strict match',...Object.values(NAMES)],...r.points.flatMap(p=>p.events.map(e=>[new Date(p.at).toISOString(),e.name,e.base?.support,e.base?.competing,e.known,e.supporting,e.caution,e.strict===null?'Unknown':e.strict?'Matched':'Not matched',...e.methods.map(m=>m.tone)]))].map(a=>a.map(q).join(',')).join('\r\n');}
const api={calendarPlan,historyPlan,detailEvent,summary,calendar,history,scan,csv,NAMES,SOURCES,MAX,MAX_RECORDS};root.MULTI_SYSTEM_TIMING=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
