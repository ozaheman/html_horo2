/* Agent53: independent natal evidence on one UTC calendar. Scores are rule
 * linkage, not observed probabilities. No combined success score. */
(function(root){
'use strict';
const F=Number.isFinite,DAY=86400000,HOUR=3600000,V=()=>root.EVENT_VERIFICATION,O=()=>root.LIFETIME_TIMING_OVERLAY;
const LABELS={both:'Both supportive',mixed:'Shared support with caution',opposed:'Conflicting indications',challenging:'Both challenging',oneSupport:'One supportive (may be mixed)',oneCaution:'One challenging',neutral:'Neither threshold',unknown:'Incomplete'};
const positive=x=>x==='supportive'||x==='mixed',negative=x=>x==='challenging'||x==='mixed';
function jointTone(a,b){
 if(!['supportive','mixed','challenging','neutral'].includes(a)||!['supportive','mixed','challenging','neutral'].includes(b))return 'unknown';
 if(positive(a)&&positive(b))return negative(a)||negative(b)?'mixed':'both';
 if(positive(a)&&negative(b)||positive(b)&&negative(a))return 'opposed';
 if(negative(a)&&negative(b))return 'challenging';
 if(positive(a)||positive(b))return 'oneSupport';
 if(negative(a)||negative(b))return 'oneCaution';
 return 'neutral';
}
function valid(l){return l&&F(l.start)&&F(l.end)&&l.start<l.end&&l.end-l.start<=125*366*DAY&&Array.isArray(l.events)&&l.intervals?.length&&l.intervals.every((w,i)=>w.index===i&&F(w.start)&&F(w.end)&&w.start>=l.start&&w.end<=l.end&&w.start<w.end&&(!i||l.intervals[i-1].end<=w.start));}
function compare(a,b,{offset=a?.offset,thresholds=V()?.DEFAULT}={}){
 const p=V()?.policy(thresholds);
 if(!valid(a)||!valid(b)||!F(offset)||Math.abs(offset)>14||!p)return {error:'Two valid independent lifetimes, calendar offset and thresholds required.'};
 const start=Math.max(a.start,b.start),end=Math.min(a.end,b.end);
 if(end<=start)return {error:'No overlapping lifetime chronology.'};
 const events=a.events.filter(e=>b.events.some(q=>q.id===e.id)).map(e=>({id:e.id,name:e.name,color:e.color,a:e,b:b.events.find(q=>q.id===e.id)}));
 if(!events.length)return {error:'No common activity definitions.'};
 const cuts=[...new Set([start,end,...[...a.intervals,...b.intervals].flatMap(w=>[w.start,w.end]).filter(t=>t>start&&t<end)])].sort((x,y)=>x-y);
 let i=0,j=0;
 const windows=cuts.slice(0,-1).map((s,k)=>{const e=cuts[k+1];while(i<a.intervals.length&&a.intervals[i].end<=s)i++;while(j<b.intervals.length&&b.intervals[j].end<=s)j++;return {start:s,end:e,a:a.intervals[i]?.start<=s?i:null,b:b.intervals[j]?.start<=s?j:null};});
 return {a,b,events,offset,thresholds:p,start,end,windows,coverage:100*windows.reduce((n,w)=>n+(w.a!==null&&w.b!==null?w.end-w.start:0),0)/(end-start)};
}
function score(e,i,p){const r=i===null?[]:e?.scores?.[i]??[];return {support:r[0]??null,competing:r[1]??null,coverage:r[2]??null,tone:V().tone(r[0],r[1],r[2],p)};}
function eventRow(c,w,id){const e=c.events.find(e=>e.id===id);if(!e)return null;const a=score(e.a,w.a,c.thresholds),b=score(e.b,w.b,c.thresholds);return {id,name:e.name,a,b,status:jointTone(a.tone,b.tone)};}
function slice(c,start=c.start,end=c.end){if(!F(start)||!F(end)||start>=end)return [];return c.windows.filter(w=>w.end>start&&w.start<end).map(w=>({...w,start:Math.max(w.start,start),end:Math.min(w.end,end)}));}
function groups(c){
 if(c.error)return [];
 const out=[];let t=c.start;
 while(t<c.end){const y=new Date(t+c.offset*HOUR).getUTCFullYear(),end=Math.min(c.end,Date.UTC(y+1,0,1)-c.offset*HOUR);if(end<=t)throw Error('Invalid calendar boundary');out.push({year:y,start:t,end});t=end;}
 return out;
}
function summarize(c,g,ids=c.events.map(e=>e.id)){
 const ws=slice(c,g.start,g.end),ms=g.end-g.start;
 const rows=c.events.filter(e=>ids.includes(e.id)).map(e=>{
  const durations=Object.fromEntries(Object.keys(LABELS).map(k=>[k,0])),av={a:{support:0,competing:0,known:0},b:{support:0,competing:0,known:0}};
  for(const w of ws){const r=eventRow(c,w,e.id),d=w.end-w.start;durations[r.status]+=d;for(const k of ['a','b'])if(r[k].tone!=='undetermined'){av[k].known+=d;av[k].support+=r[k].support*d;av[k].competing+=r[k].competing*d;}}
  for(const x of Object.values(av)){x.support=x.known?x.support/x.known:null;x.competing=x.known?x.competing/x.known:null;}
  return {id:e.id,name:e.name,durations,...av,ms};
 });
 return {...g,rows,windows:ws.length};
}
function coincidences(c,g,ids){
 const es=c.events.filter(e=>ids.includes(e.id)),out=[];
 for(const w of slice(c,g.start,g.end)){
  const r=es.map(e=>eventRow(c,w,e.id)),a=r.filter(e=>positive(e.a.tone)).map(x=>x.name),b=r.filter(e=>positive(e.b.tone)).map(x=>x.name),shared=r.filter(e=>['both','mixed'].includes(e.status)).map(x=>x.name),conflicts=r.filter(e=>['opposed','mixed','challenging'].includes(e.status)).map(x=>x.name);
  if(a.length&&b.length)out.push({...w,aActivities:a,bActivities:b,shared,conflicts});
 }
 return out;
}
function inspect(c,w,id,{guidesA={},guidesB={},profilesA={},profilesB={},legacyA=null,legacyB=null}={}){
 const row=eventRow(c,w,id),P=root.EVENT_PHALADESH_SYNTHESIS;if(!row||!P)return null;
 const detail=(l,k,g,p,legacy)=>w[k]===null?null:P.inspect(l,{...w,index:w[k]},id,{guides:g,profiles:p,legacy,thresholds:c.thresholds});
 return {...row,aDetail:detail(c.a,'a',guidesA,profilesA,legacyA),bDetail:detail(c.b,'b',guidesB,profilesB,legacyB)};
}
function csv(c,ids){const q=x=>'"'+String(x??'').replace(/^[=+@-]/,m=>"'"+m).replace(/"/g,'""')+'"',rows=[['Calendar year','Fixed UTC offset','Activity','UTC from inclusive','UTC until exclusive','Native mean support score','Native mean competing score','Partner mean support score','Partner mean competing score','Native known days','Partner known days',...Object.values(LABELS).map(x=>x+' days')]];
 for(const g of groups(c))for(const r of summarize(c,g,ids).rows)rows.push([g.year,c.offset,r.name,new Date(g.start).toISOString(),new Date(g.end).toISOString(),r.a.support?.toFixed(2),r.a.competing?.toFixed(2),r.b.support?.toFixed(2),r.b.competing?.toFixed(2),(r.a.known/DAY).toFixed(4),(r.b.known/DAY).toFixed(4),...Object.keys(LABELS).map(k=>(r.durations[k]/DAY).toFixed(4))]);
 return rows.map(r=>r.map(q).join(',')).join('\r\n');
}
const ELECTION_MAP=Object.freeze({business:'business',marriage:'marriage',property:'house',career:'job',jobchange:'job',travel:'travel',partnership:'general',education:'general'});
function tara(raw){const r=raw?.sbc?.report,E=root.SARVATOBHADRA_ENGINE,X=root.SBC_EXTENDED,m=r?.points?.find(x=>x.planet==='Moon');if(!E||!X||!Number.isInteger(r?.moon?.index)||!F(m?.sid))return null;return X.tara(r.moon.index,E.nak(m.sid,false).index);}
function electionStatus(a,b){if(a==='blocked'||b==='blocked')return 'blocked';if(!['clear','conditional'].includes(a)||!['clear','conditional'].includes(b))return 'unknown';return a==='clear'&&b==='clear'?'clear':'conditional';}
async function scan(a,b,{start,end,stepHours=24,ids=['business'],place=null,electionId=null,live=()=>true,onProgress=()=>{},yieldUI=()=>new Promise(r=>setTimeout(r,0)),snapshot=root.YOGA_ACTIVATION_TIMELINE?.snapshot}={}){
 const o=O(),map=ELECTION_MAP[electionId],finder=root.SBC_MUHURTA_FINDER,U=root.SBC_MUHURTA_RULES,c=compare(a?.life,b?.life);
 if(!o?.current(a)||!o.current(b)||c.error||!F(start)||!F(end)||start<c.start||end>c.end||end<=start||!F(stepHours)||stepHours<.5||stepHours>168||!Number.isInteger(stepHours*HOUR)||!Array.isArray(ids)||!ids.length||ids.length>4||new Set(ids).size!==ids.length||ids.some(id=>!c.events.some(e=>e.id===id))||typeof snapshot!=='function')return {status:'unavailable',error:'Select 1–4 common activities and a valid shared date range.',points:[]};
 const n=Math.ceil((end-start)/(stepHours*HOUR));
 if(n>48)return {status:'unavailable',error:'Maximum 48 shared instants (96 independent natal snapshots). Increase spacing or narrow your search.',points:[]};
 if(electionId&&(!map||!finder?.assess||!U?.validPlace(place)||a.birth.ayan!==b.birth.ayan||a.birth.ephem!=='swiss'||b.birth.ephem!=='swiss'||end-start>3*DAY||![.5,1,2].includes(stepHours)))return {status:'unavailable',error:'Joint Muhurta needs a supported non-medical activity, shared event coordinates, matching Swiss sidereal settings, at most 3 days, and 30–120 minute spacing.',points:[]};
 const make=ctx=>root.INTEGRATED_EVENT_TIMING?.makeAnnualProvider(ctx.natal,ctx.birth,{maxYears:10,profileScoped:true,birthJD:ctx.at/DAY+2440587.5}),aa=make(a),ab=make(b),cacheA=new Map(),cacheB=new Map(),points=[];
 const ascAt=t=>root.computeAsc(t/DAY+2440587.5,place.lat,place.lon,place.offset,a.birth.ayan,1);
 const check=(ctx,t,annual,cache)=>{let raw=null;const point=o.inspect(ctx,t,ids,{annual,snapshot:(...args)=>(raw=snapshot(...args))});let election=null;if(electionId)try{const e=finder.assess({report:raw?.sbc?.report,at:t,place,asc:ascAt(t),ascAt,natalAsc:ctx.natal.asc,event:map,cache,nameBasis:'birth',janmaBasis:'profile',motion:'requested',solarCycle:27,mandi:'phaladeepika',allowTuesday:false,allowYoga:false});election={status:e.status,reason:e.reason,moon:e.moon?.name,lagna:e.ascSign,panchanga:e.panchanga,checks:e.checks??[],blocked:(e.blocked??[]).map(x=>x.label),conditional:(e.conditional??[]).map(x=>x.label),unknown:(e.unknown??[]).map(x=>x.label)};}catch(e){election={status:'unknown',reason:e.message,checks:[]};}return {...point,tara:tara(raw),election};};
 for(let i=0;i<n;i++){if(!live()||!o.current(a)||!o.current(b))return {status:'cancelled',points:[]};const at=start+i*stepHours*HOUR,A=check(a,at,aa,cacheA),B=check(b,at,ab,cacheB);
  points.push({at,a:A,b:B,election:electionId?electionStatus(A.election?.status,B.election?.status):null,events:ids.map(id=>{const x=A.events.find(e=>e.id===id),y=B.events.find(e=>e.id===id);return {id,a:x?.verdict?.tone??'undetermined',b:y?.verdict?.tone??'undetermined',status:jointTone(x?.verdict?.tone,y?.verdict?.tone),strictBoth:x?.verdict?.qualified===true&&y?.verdict?.qualified===true};})});
  if((i+1)%4===0){onProgress(i+1,n);await yieldUI();}
 }
 if(!live()||!o.current(a)||!o.current(b))return {status:'cancelled',points:[]};
 return {status:points.some(p=>p.a.error||p.b.error||p.events.some(e=>e.status==='unknown')||p.election==='unknown')?'partial':'calculated',points,electionId,place,start,end,stepHours,snapshotBudget:2*n};
}
root.JOINT_PARTNER_PREDICTION=Object.freeze({LABELS,ELECTION_MAP,jointTone,compare,eventRow,slice,groups,summarize,coincidences,inspect,csv,scan,electionStatus,tara,DAY,HOUR});
if(typeof module!=='undefined'&&module.exports)module.exports=root.JOINT_PARTNER_PREDICTION;
})(typeof window!=='undefined'?window:globalThis);
