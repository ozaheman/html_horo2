/* Agent 17 — explicit profile-scoped SBC / KP / Vimshottari cross-reference.
 * Reuse existing KP Parts 13 and 15; never read display D9 or global KP state.
 * SBC whole-sign and KP Placidus house numbers remain separate systems.
 */
(function(root){
'use strict';
const uniq=a=>[...new Set(a)].sort((a,b)=>a-b);
const arc=(a,b)=>Math.abs(((a-b+540)%360)-180);
const unavailable=reason=>({status:'unavailable',reason});
function natalKP(ctx){
 try{
  if(!ctx||!Number.isFinite(ctx.birthJD)||!Number.isFinite(ctx.asc?.sid)||!ctx.natal||!ctx.birth)return unavailable('Profile D1/UTC birth data unavailable.');
  const ayan=root.getAyanamsa,placidus=root.KP_PLACIDUS,part13=root.KP_PREDICTION_13;
  if(typeof ayan!=='function'||!placidus?.compute||!part13?.analyzeData)return unavailable('Shared KP/Placidus provider not loaded.');
  const a=ayan(ctx.birthJD,ctx.birth.ayan),c=placidus.compute(ctx.birthJD,ctx.birth.lat,ctx.birth.lon,a);
  if(!c||!Number.isFinite(a))return unavailable('Placidus undefined for this location/settings; no equal-house fallback.');
  const houses=c.sid.slice(1);
  if(houses.length!==12||houses.some(h=>!Number.isFinite(h))||Math.abs(houses.reduce((s,h,i)=>s+((houses[(i+1)%12]-h+360)%360),0)-360)>1e-5)return unavailable('Invalid Placidus cusp sequence.');
  const mismatch=arc(ctx.asc.sid,houses[0]);
  if(mismatch>0.5)return unavailable('D1 ascendant and Placidus cusp 1 differ by '+mismatch.toFixed(3)+'°; verify birth settings.');
  const data=part13.analyzeData(ctx.natal,houses);
  return {status:'calculated',profile:ctx.birth.name||'Native',ayanamsa:ctx.birth.ayan,method:data.method,ascDifference:mismatch,data};
 }catch(e){return unavailable(e.message);}
}
function eventKeys(){return Object.entries(root.KP_PREDICTION_15?.EVENTS||{}).map(([id,e])=>({id,label:e.label}));}
function crossReference(report,kp,eventKey='business'){
 if(!report||report.status==='unavailable')return unavailable('SBC report unavailable.');
 if(kp?.status!=='calculated')return unavailable(kp?.reason||'KP context unavailable.');
 const p15=root.KP_PREDICTION_15,event=p15?.EVENTS?.[eventKey];
 if(!event||!p15.getPromise)return unavailable('KP event definition unavailable.');
 const data=kp.data,promise=p15.getPromise(data,event),rows=report.dasha.map(d=>{
  const r=data.byPlanet[d.lord];
  return {level:d.level,lord:d.lord,available:!!r,houses:r?.houses||[],support:(r?.houses||[]).filter(h=>event.positive.includes(h)),caution:(r?.houses||[]).filter(h=>event.negative.includes(h)),star:r?.star||null,sub:data.positions?.[d.lord]?.sub||null};
 });
 const md=rows.find(x=>x.level==='MD'),ad=rows.find(x=>x.level==='AD'),pd=rows.find(x=>x.level==='PD');
 const combined=uniq([...(md?.houses||[]),...(ad?.houses||[])]);
 let timing='unavailable',matched=[];
 if(md?.available&&ad?.available){
  matched=(event.timing||event.required).filter(h=>combined.includes(h));
  let pass=event.timing?event.timing.every(h=>combined.includes(h))&&(!event.timingAny||event.timingAny.some(h=>combined.includes(h))):
   eventKey==='promotion'?event.required.every(h=>combined.includes(h)):
   matched.length>=Math.min(2,event.required.length)&&md.support.length>0&&ad.support.length>0;
  if(event.timingAny)matched=uniq([...matched,...event.timingAny.filter(h=>combined.includes(h))]);
  timing=!promise.passed?'stopped — cusp test not passed':pass?'MD/AD rule matched':'MD/AD rule not matched';
 }
 const contacts=report.evidence.map(e=>{
  const r=data.byPlanet[e.planet],natalPlanet=e.natalPlanet?data.byPlanet[e.natalPlanet]:null;
  const pt=report.points?.find(p=>p.planet===e.planet),live=Number.isFinite(pt?.sid)?root.KP_PREDICTION_13.kplords(pt.sid):null;
  const kpHouses=r?.houses||[],support=kpHouses.filter(h=>event.positive.includes(h)),caution=kpHouses.filter(h=>event.negative.includes(h));
  return {id:e.id,planet:e.planet,mechanism:e.mechanism,target:e.target,dasha:e.dasha,nature:e.nature,sbcHouses:e.houses||[],kpHouses,kpStar:r?.star||null,kpSub:data.positions?.[e.planet]?.sub||null,transitStarLord:live?.nakLord||null,transitSubLord:live?.subLord||null,transitDashaLevels:rows.filter(x=>x.lord===live?.nakLord||x.lord===live?.subLord).map(x=>x.level+' '+x.lord),relatedNatalPlanet:e.natalPlanet||null,relatedKPHouses:natalPlanet?.houses||[],support,caution,sharedHouseNumbers:(e.houses||[]).filter(h=>kpHouses.includes(h)),levels:rows.filter(x=>x.lord===e.planet).map(x=>x.level)};
 });
 return {status:'calculated',eventKey,eventLabel:event.label,profile:kp.profile,method:kp.method,ayanamsa:kp.ayanamsa,cusp: event.cusp,csl:promise.csl, promise:{status:promise.status,passed:promise.passed,positive:promise.positive,negative:promise.negative,signified:promise.signified},timing,matched,pdSupport:pd?.available?pd.support:null,rows,contacts,note:event.note,
 limitations:'Traditional rule cross-reference only. Shared house numbers are not identical cusp geometries or independent evidence; no score, probability, guaranteed outcome or event forecast. KP cusp, MD/AD and PD links are kept separate from SBC contacts.'};
}
root.SBC_KP_BRIDGE=Object.freeze({natalKP,eventKeys,crossReference});
})(typeof window!=='undefined'?window:globalThis);
