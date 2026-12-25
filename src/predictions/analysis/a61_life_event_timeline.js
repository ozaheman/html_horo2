/* Agent61: actual Dasha interval candidate timeline, not a calibrated forecast. */
(function(root){'use strict';
const A=()=>root.AGENT60_EVENT_SPECIFIC,F=Number.isFinite,DAY=86400000;
const baseCatalog=Object.freeze([
['business_launch','business','Business development / new venture','Explore business direction, planning or an organisational initiative.','Enterprise'],
['business_contract','partnership','Client / commercial agreement themes','Client discussions, scope negotiation or contractual responsibilities—not a confirmed signed agreement.','Enterprise'],
['design_win','gain','Design competition / recognition themes','Work on submissions, recognition or competition; no assertion of a win.','Enterprise'],
['project_commission','partnership','Project commission / client appointment themes','A potential project-related discussion or professional assignment theme, not a guaranteed award.','Enterprise'],
['employment','routine','Employment / daily work','Workload, routine and service responsibilities.','Career'],
['promotion','promotion','Responsibility / advancement','Professional recognition or a change in responsibility theme; no confirmed promotion.','Career'],
['job_change','jobchange','Professional role change','Reviewing responsibilities, role or work arrangements.','Career'],
['property_purchase','property','Property / premises planning','Home, studio or premises-related discussion and planning—not a purchase forecast.','Household'],
['relocation','travel','Relocation / travel planning','Travel, relocation or changes in living arrangements.','Household'],
['marriage','marriage','Relationship / partnership','Coordination, relationship commitments and shared decisions, not a prediction of marriage or separation.','Family'],
['children','children','Children / family responsibilities','Family responsibilities and creative or educational interests, not a pregnancy forecast.','Family'],
['higher_education','education','Learning / professional development','Learning, training or qualifications under discussion.','Development'],
['initiation','education','Spiritual / personal development','Study, reflection and spiritual interests; legacy education theme is only a broad proxy.','Development']
].map(([id,legacy,name,resultant,group])=>Object.freeze({id,legacy,name,resultant,group})));
const getCatalog=()=>{const b=root.AGENT62_FAMILY_TRAVEL_PROPERTY?.extend(baseCatalog)??baseCatalog;return root.AGENT63_EVENT_STAGES?.extend(b)??b;};
const policy=Object.freeze({version:'Agent63.1',boundary:'Nominal MD/AD/PD UTC period boundaries; dates are symbolic period windows, not exact event dates. End exclusive.',screen:'Agent60 broad nominal and strict; earlier lifetime theme support/competing scores shown separately; >=60 on existing score scale is a theme flag, not probability.',clock:'Seven fixed birth-clock scenarios from -5 to +5 minutes, test entire nominal interval; no probabilistic interpretation.',historical:'Agent60 match counts plus separately identified Agent63 observations; no transferable personal accuracy or production weight promotion.',joint:'Date intersections only; same-route two-layer support in both profiles is co-support, not independence or relationship outcome.',range:'Maximum 10 years per calculation; no medical, crime, mortality, legal, investment or gambling outcome inference.'});
const validPeriod=w=>w&&F(w.start)&&F(w.end)&&w.end>w.start;
function find(l,t){if(!l?.length)return null;let lo=0,hi=l.length-1;while(lo<=hi){let m=(lo+hi)>>1,w=l[m];if(t<w.start)hi=m-1;else if(t>=w.end)lo=m+1;else return w;}return null;}
function legacy(life,event,win){const series=life?.events?.find(x=>x.id===event.legacy);if(!series)return {support:null,competing:null,coverage:null};let t=win.start,ms=win.end-win.start,s=0,c=0,v=0;for(const w of life.intervals.filter(w=>w.end>win.start&&w.start<win.end)){let a=Math.max(win.start,w.start),b=Math.min(win.end,w.end),r=series.scores[w.index];if(Math.abs(t-a)>2||!r||!r.slice(0,3).every(F)||r[2]<70)return {support:null,competing:null,coverage:null};t=b;s+=(b-a)*r[0];c+=(b-a)*r[1];v+=(b-a)*r[2];}if(Math.abs(t-win.end)>2)return {support:null,competing:null,coverage:null};return {support:s/ms,competing:c/ms,coverage:v/ms};}
function resultTone(k,l){const support=F(l.support)&&l.support>=60,compete=F(l.competing)&&l.competing>=60;if(k.broad===true&&support)return compete?'mixed agreement':'two-layer supportive';if(k.broad===true)return compete?'conflicting indicators':'KP support only';if(support)return compete?'mixed broad theme':'broad theme only';if(compete)return 'challenging broad theme';return 'no activated theme';}
function historical(archive,id){const r=archive?.combined?.byRoute?.[id],x=r?.methods?.broad;return x?{positive:x.positive,hit:x.hit,negative:x.negative,fp:x.fp,people:x.people}:null;}
function calculate(profile,win,ids=getCatalog().map(r=>r.id),archive=null){
 if(!F(win?.start)||!F(win?.end)||win.end<=win.start||win.end-win.start>3660*DAY)throw Error('Select a valid range, at most ten years.');
 const samples=profile.samples??[],base=samples.find(x=>x.minutes===0);if(!base?.chart||!base.intervals?.length)throw Error('Nominal Swiss KP chart and Dasha intervals unavailable.');
 if(!base.intervals.every(validPeriod)||base.intervals.some((w,i)=>i&&w.start<base.intervals[i-1].end-.01))throw Error('Invalid Dasha intervals');
 const catalog=getCatalog(),selected=new Set(ids),needed=new Set(ids);for(const r of catalog.filter(x=>selected.has(x.id)))for(const rival of r.rivals??[])needed.add(rival);
 const routes=catalog.filter(x=>needed.has(x.id)),rows=[];for(const w of base.intervals.filter(w=>w.end>win.start&&w.start<win.end)){
  const interval={start:Math.max(win.start,w.start),end:Math.min(win.end,w.end)};for(const r of routes){
   const e=r.rule??root.AGENT62_FAMILY_TRAVEL_PROPERTY?.rule(r)??A().CATALOG[r.id],k=A().evaluate(base.chart,[w],e,interval,{details:true}),l=legacy(profile.life,r,interval),tone=resultTone(k,r.contextOnly?{support:null,competing:null}:l);
   const vals=A().OFF.map(m=>{const s=samples.find(x=>x.minutes===m);return A().evaluate(s?.chart,s?.intervals,e,interval);}),known=vals.filter(v=>v.broad!=null).length,broad=vals.filter(v=>v.broad===true).length,strict=vals.filter(v=>v.strict===true).length;
   const scoreRange=vals.every(v=>F(v.score))?[Math.min(...vals.map(v=>v.score)),Math.max(...vals.map(v=>v.score))]:null;
   rows.push({id:r.id,theme:r.name,group:r.group,resultant:r.resultant,routeDefinition:{cusp:e.cusp,core:e.core,signature:e.signature,divisional:e.vargas,unvalidatedNew:!!r.rule,legacyContextOnly:!!r.contextOnly,observed:r.observed??null,stage:!!r.stage},owner:profile.name,...interval,md:w.md,ad:w.ad,pd:w.pd,tone,kp:{broad:k.broad,strict:k.strict,score:k.score,details:k.detail[0]??null},legacy:l,periodOnly:{signature:k.detail[0]?.signature??null,adSSL:k.detail[0]?.adSSL??null,anchor:k.detail[0]?.anchor??null,weak:k.broad!==true&&k.detail[0]?.signature===true},clock:{known,of:vals.length,broad,strict,scoreRange,stable:known===vals.length&&broad===vals.length},historical:historical(archive,r.id)});
  }
 }return (root.AGENT63_EVENT_STAGES?.rivals(rows,catalog)??root.AGENT62_FAMILY_TRAVEL_PROPERTY?.rivals(rows)??rows).filter(r=>selected.has(r.id));
}
const rank=x=>({'two-layer supportive':0,'mixed agreement':1,'KP support only':2,'conflicting indicators':3,'broad theme only':4,'mixed broad theme':5,'challenging broad theme':6,'no activated theme':7}[x]??8);
function shortlist(rows,{limit=100,tone=null,ids=null,includeWeak=false}={}){return rows.filter(x=>(x.tone!=='no activated theme'||includeWeak&&x.periodOnly?.weak)&&(!tone||x.tone===tone)&&(!ids||ids.includes(x.id))).sort((a,b)=>a.start-b.start||rank(a.tone)-rank(b.tone)||a.id.localeCompare(b.id)).slice(0,limit);}
function joint(a,b){const out=[];for(const c of getCatalog()){
 const aa=a.filter(x=>x.id===c.id),bb=b.filter(x=>x.id===c.id);let i=0,j=0;
 while(i<aa.length&&j<bb.length){const x=aa[i],y=bb[j],start=Math.max(x.start,y.start),end=Math.min(x.end,y.end);
 if(end>start&&x.tone!=='no activated theme'&&y.tone!=='no activated theme'){const tone=x.tone==='two-layer supportive'&&y.tone==='two-layer supportive'?'both two-layer supportive':[x,y].some(v=>/mixed|conflict|challenging/.test(v.tone))?'mixed / conflicting overlap':'related theme overlap';out.push({id:c.id,theme:c.name,start,end,tone,a:x,b:y});}
 if(x.end<=y.end)i++;if(y.end<=x.end)j++;
 }
 }return out.sort((a,b)=>a.start-b.start||a.id.localeCompare(b.id));}
function csv(data){const q=x=>'"'+String(x??'').replace(/^[=+@-]/,m=>"'"+m).replace(/"/g,'""')+'"',date=t=>new Date(t).toISOString(),cols=['Profile','Route','Theme','From UTC','Until UTC exclusive','MD','AD','PD','Traditional resultant','KP broad','KP strict','KP index','AD signature','AD SSL','Natal anchor','Legacy support','Legacy competing','Clock support','Clock known','Historical hits','Historical events','Interpretation','New hypothesis','Legacy context only','Rival route evidence','Ambiguity','Observed stage definition','Compared stages','Broad rival count','Strict rival count','Distinctive strict gate'];
 return [cols,...data.rows.map(r=>[r.owner,r.id,r.theme,date(r.start),date(r.end),r.md,r.ad,r.pd,r.tone,r.kp.broad,r.kp.strict,r.kp.score,r.periodOnly?.signature,r.periodOnly?.adSSL,r.periodOnly?.anchor,r.legacy.support,r.legacy.competing,r.clock.broad,r.clock.known,r.historical?.hit,r.historical?.positive,r.resultant,r.routeDefinition?.unvalidatedNew,r.routeDefinition?.legacyContextOnly,r.rivalEvents?.map(x=>x.id+':'+(x.broad===true?'support':x.broad===false?'no support':'unknown')).join('; '),r.ambiguity,r.routeDefinition?.observed,r.stageComparison?.compared,r.stageComparison?.broadRivals,r.stageComparison?.strictRivals,r.stageComparison?.distinctiveStrict])].map(r=>r.map(q).join(',')).join('\r\n')+'\r\n';
}
root.AGENT61_LIFE_EVENT_TIMELINE=Object.freeze({get catalog(){return getCatalog();},policy,calculate,joint,shortlist,csv,legacy,resultTone});if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT61_LIFE_EVENT_TIMELINE;
})(typeof window!=='undefined'?window:globalThis);
