/* Agent49: descriptive historical comparison; never learns occurrence probability.
   Independent candidate score; original lifetime scores are immutable. */
(function(root){
'use strict';
const F=Number.isFinite,DAY=86400000,MAX=200,VERSION='agent49-weight-v1',LF=()=>root.LIFETIME_EVENT_GRAPH,V=()=>root.EVENT_VERIFICATION,O=()=>root.LIFETIME_TIMING_OVERLAY;
const GROUPS=Object.freeze({natal:'D1, dignity, Bhavat Bhavam, vargas',cusp:'KP natal cusp',md:'Mahadasha',ad:'Antardasha',pd:'Pratyantardasha',yoga:'Classical yoga context'}),keys=Object.keys(GROUPS);
const DEFAULT=Object.freeze({support:60,competing:60,coverage:70,weights:Object.freeze(Object.fromEntries(keys.map(k=>[k,1])))});
const group=id=>id==='cusp'?'cusp':id==='yoga'?'yoga':/^MD_/.test(id)?'md':/^AD_/.test(id)?'ad':/^PD_/.test(id)?'pd':'natal';
function policy(input=DEFAULT){
 if(!input||typeof input!=='object')return null;
 const p=V().policy(input),w=input.weights??DEFAULT.weights;
 if(!p||!w||!keys.every(k=>F(w[k])&&w[k]>=0&&w[k]<=3)||keys.every(k=>!w[k]))return null;
 return {...p,weights:Object.fromEntries(keys.map(k=>[k,w[k]])),version:VERSION};
}
function fromParts(parts,p){
 if(!p||!Array.isArray(parts)||parts.some(x=>!F(x.weight)||x.weight<0))return null;
 const rows=parts.map(x=>({...x,group:group(x.id),effective:x.weight*p.weights[group(x.id)]})),total=rows.reduce((s,x)=>s+x.effective,0),known=rows.filter(x=>x.effective>0&&F(x.support)&&F(x.compete)),weight=known.reduce((s,x)=>s+x.effective,0),coverage=total?Math.min(100,100*weight/total):0;
 if(!weight||coverage+1e-8<p.coverage)return {support:null,competing:null,coverage:Math.round(coverage*100)/100,tone:'undetermined',parts:rows};
 const support=Math.round(100*known.reduce((s,x)=>s+x.support*x.effective,0)/weight),competing=Math.round(100*known.reduce((s,x)=>s+x.compete*x.effective,0)/weight);
 return {support,competing,coverage:Math.round(coverage*100)/100,tone:V().tone(support,competing,Math.round(coverage*100)/100,p),parts:rows};
}
function score(life,i,id,p=DEFAULT){
 const q=policy(p),e=life.events.find(x=>x.id===id),w=life.intervals[i],z=w&&e?.scores[w.index];
 if(!q||!e||!w||!z)return null;
 const row=LF().details(life,i,[id],q.support)?.rows[0];if(!row)return null;
 const base={support:z[0],competing:z[1],coverage:z[2],tone:V().tone(z[0],z[1],z[2],q)};
 return {id,name:e.name,index:i,start:w.start,end:w.end,md:w.md,ad:w.ad,pd:w.pd,base,candidate:fromParts(row.parts,q)};
}
function record(life,input,existing=[],asOf=Date.now()){
 if(!input||typeof input!=='object'||!['occurred','absent'].includes(input.outcome)||!life.events.some(e=>e.id===input.eventId))return {error:'Choose activity and observed/confirmed absent outcome.'};
 const date=input.date,until=input.until||date,time=input.time||'',o=life.offset;
 if(typeof date!=='string'||typeof until!=='string'||typeof time!=='string'||(time&&(until!==date||input.outcome==='absent')))return {error:'An exact time is only allowed for a single-day occurrence.'};
 const start=O().localDateTime(date,time||'00:00',o),last=O().localDateTime(until,'00:00',o),end=last==null?null:time?start+1:last+DAY;
 if(!F(start)||!F(end)||end<=start||end-start>366*DAY||start<life.start||end>life.end||end>asOf)return {error:'Use a valid completed historical interval (up to 366 days) inside the lifetime chronology.'};
 const id=String(input.id??Math.random().toString(36).slice(2)).slice(0,80),title=String(input.title??'').trim().slice(0,160);
 if(existing.some(x=>x.id===id||x.eventId===input.eventId&&x.start<end&&x.end>start))return {error:'Duplicate or overlapping observation for the same activity.'};
 return {id,title,eventId:input.eventId,date,until,time,outcome:input.outcome,start,end,precision:time?'instant':date===until?'day':'range'};
}
function clean(life,records,asOf){
 if(!Array.isArray(records)||records.length>MAX)return {error:'At most 200 observations allowed.'};
 const rs=[];for(const raw of records){const x=record(life,raw,rs,asOf);if(x.error)return x;rs.push(x);}return rs.sort((a,b)=>a.start-b.start||a.id.localeCompare(b.id));
}
const range=a=>a.length&&a.every(F)?[Math.min(...a),Math.max(...a)]:null;
function classify(life,r,p,cache=new Map()){
 const indices=life.intervals.map((w,i)=>({w,i})).filter(({w})=>w.end>r.start&&w.start<r.end),covered=indices.reduce((s,{w})=>s+Math.min(w.end,r.end)-Math.max(w.start,r.start),0);
 const rows=indices.map(({i})=>{const k=r.eventId+'|'+i;if(!cache.has(k))cache.set(k,score(life,i,r.eventId,p));return cache.get(k);});
 const summarize=key=>{
  const a=rows.map(x=>x?.[key]),tones=a.map(x=>x?.tone??'undetermined'),set=new Set(tones.map(x=>x==='undetermined'?null:V().positive(x)));
  const known=covered===r.end-r.start&&set.size===1&&!set.has(null);
  return {prediction:known?[...set][0]:null,reason:known?'Every overlapping PD agrees':covered!==r.end-r.start?'Incomplete chronology':set.has(null)?'Missing rule data / coverage':'Threshold changes within observation window',support:range(a.map(x=>x?.support)),competing:range(a.map(x=>x?.competing)),coverage:range(a.map(x=>x?.coverage)),tones:[...new Set(tones)]};
 };
 return {...r,baseline:summarize('base'),candidate:summarize('candidate'),intervals:rows.filter(Boolean).map(x=>({index:x.index,start:x.start,end:x.end,md:x.md,ad:x.ad,pd:x.pd,baseline:x.base,candidate:{support:x.candidate?.support,competing:x.candidate?.competing,coverage:x.candidate?.coverage,tone:x.candidate?.tone}}))};
}
function metrics(rows,key){return V().metrics(rows.map(r=>({...r,prediction:r[key]?.prediction??null})));}
function partition(life,records,{weights=DEFAULT.weights,support=60,competing=60,coverage=70,split,asOf=Date.now()}={}){
 const p=policy({weights,support,competing,coverage});if(!p||!F(split)||split<=life.start||split>=asOf||split>=life.end)return {error:'Valid weights, thresholds and a past split inside the chart lifetime required.'};
 const rs=clean(life,records,asOf);if(rs.error)return rs;
 const review=rs.filter(r=>r.end<=split),later=rs.filter(r=>r.start>=split),excluded=rs.length-review.length-later.length;
 return {policy:p,split,asOf,review,later,excluded};
}
function evaluateGroup(life,records,p){const cache=new Map(),rows=records.map(r=>classify(life,r,p,cache));return {rows,baseline:metrics(rows,'baseline'),candidate:metrics(rows,'candidate'),byActivity:life.events.filter(e=>rows.some(r=>r.eventId===e.id)).map(e=>{const a=rows.filter(r=>r.eventId===e.id);return {id:e.id,name:e.name,baseline:metrics(a,'baseline'),candidate:metrics(a,'candidate')};})};}
function review(life,records,opts){const g=partition(life,records,opts);if(g.error)return g;return {policy:g.policy,split:g.split,asOf:g.asOf,excluded:g.excluded,laterCount:g.later.length,...evaluateGroup(life,g.review,g.policy)};}
function profile(life){return JSON.stringify([life.at,life.offset,life.name,life.intervals.length,life.events.map(e=>[e.id,e.natal?.lord,e.natal?.promise?.cusp?.sid??null,e.scores[0]?.slice(0,3)])]);}
function freeze(life,records,opts){
 const g=partition(life,records,opts);if(g.error)return g;if(!g.review.length||!g.later.length)return {error:'Record at least one review and one later observation before locking.'};
 // Snapshot policy and observations; reveal uses these copies, never edited live values.
 return {version:VERSION,profile:profile(life),policy:{...g.policy,weights:{...g.policy.weights}},split:g.split,asOf:g.asOf,review:g.review.map(x=>({...x})),later:g.later.map(x=>({...x})),excluded:g.excluded};
}
function reveal(life,locked){
 if(locked?.version!==VERSION||locked.profile!==profile(life)||!policy(locked.policy)||!Array.isArray(locked.review)||!Array.isArray(locked.later))return {error:'Lock a policy for the selected profile first.'};
 const p=partition(life,[...locked.review,...locked.later],{...locked.policy,split:locked.split,asOf:locked.asOf});if(p.error)return p;
 return {policy:p.policy,split:p.split,...evaluateGroup(life,p.later,p.policy),excluded:locked.excluded};
}
function series(life,{start,end,ids,p=DEFAULT}){
 const po=policy(p),chosen=[...new Set(ids??[])];if(!po||!F(start)||!F(end)||end<=start||chosen.length<1||chosen.length>6||!chosen.every(id=>life.events.some(e=>e.id===id)))return {error:'Choose a valid date range and 1–6 tracks.'};
 start=Math.max(start,life.start);end=Math.min(end,life.end);if(end<=start)return {error:'No lifetime overlap.'};
 const tracks=chosen.map(id=>({id,name:life.events.find(x=>x.id===id).name,color:life.events.find(x=>x.id===id).color,points:life.intervals.map((w,i)=>({w,i})).filter(({w})=>w.end>start&&w.start<end).map(({w,i})=>{const x=score(life,i,id,po);return {index:i,start:Math.max(start,w.start),end:Math.min(end,w.end),baseline:x?.base??null,candidate:x?.candidate?{support:x.candidate.support,competing:x.candidate.competing,coverage:x.candidate.coverage,tone:x.candidate.tone}:null};})}));
 return {start,end,tracks,policy:po};
}
function csv(report){const q=x=>'"'+String(x??'').replace(/^[=+@-]/,m=>"'"+m).replace(/"/g,'""')+'"',f=x=>x==null?'Unknown':x?'Threshold matched':'Below threshold';return [['Activity','Start UTC','End UTC exclusive','Observed label','Original rule','Candidate rule','Original support range','Candidate support range','Original reason','Candidate reason'],...(report?.rows??[]).map(r=>[r.eventId,new Date(r.start).toISOString(),new Date(r.end).toISOString(),r.outcome,f(r.baseline.prediction),f(r.candidate.prediction),r.baseline.support?.join('–'),r.candidate.support?.join('–'),r.baseline.reason,r.candidate.reason])].map(row=>row.map(q).join(',')).join('\r\n');}
const api={VERSION,GROUPS,DEFAULT,policy,group,fromParts,score,record,profile,partition,review,freeze,reveal,series,csv};root.HISTORICAL_REFINEMENT=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
