/* Agent102: automatic evidence review order. Exact KP gates are unchanged;
   sampled observations are never expanded into continuous event predictions. */
(function(root){'use strict';
const U=()=>root.AGENT97_UNIFIED,C=()=>root.AGENT82_EVENT_CASCADE,S=()=>root.AGENT83_SYNCED_EVIDENCE,J=()=>root.AGENT92_KP_SBC,A=()=>root.AGENT99_AV,X=()=>root.AGENT100_AV,T=()=>root.AGENT93_TIMING;
const DAY=86400000,OFF=14400000,F=Number.isFinite,LEVEL={MD:1,AD:2,PD:3,SD:4},LORDS=['md','ad','pd','sd'],MAX=366*DAY,VERSION='102.0.0';
const TIERS=[
 {id:'same_point',label:'Supportive SBC + shared core contact',tone:'matched',reason:'At least one exact sample has complete supportive SBC and a Jupiter/Saturn common core-house contact; no challenging mapped Vedha was observed in the available samples.'},
 {id:'supportive',label:'Supportive SBC observed',tone:'matched',reason:'At least one complete supportive mapped SBC sample; no sampled challenge. A common house contact was not established at that same sample.'},
 {id:'neutral',label:'KP match · neutral SBC observed',tone:'neutral',reason:'At least one complete neutral SBC sample; no supportive or challenging sample. Neutral does not mean unfavorable.'},
 {id:'missing',label:'KP match · SBC unconfirmed',tone:'undetermined',reason:'No complete supportive or neutral SBC sample and no sampled challenge. Missing/partial evidence is not negative.'},
 {id:'conflict',label:'KP match · competing SBC observed',tone:'mixed',reason:'At least one exact sample reports challenging mapped active Vedha (including partial samples). Other signals can still support the rule. No cancellation or event prediction.'}
];
const fmt=t=>F(t)?new Date(Math.floor(t)+OFF).toISOString().slice(0,23).replace('T',' '):'Unavailable';
const date=t=>F(t)?new Date(t+OFF).toISOString().slice(0,10):'';
const defaults=r=>{const start=Math.floor((r.reference+OFF)/DAY)*DAY-OFF;return {start,end:Math.max(start+DAY,Math.min(start+90*DAY,r.end??start+90*DAY)),mode:'full',level:'SD',live:false};};
function validate(rr,o){if(!rr?.length||rr.length>2||rr.some(r=>r?.a82?.status!=='calculated'))throw Error('Select one calculated profile or two loaded profiles.');if(!F(o.start)||!F(o.end)||o.end<=o.start||o.end-o.start>MAX||!LEVEL[o.level]||!['full','anchor'].includes(o.mode))throw Error('Use a valid 1–366 day range and KP pathway/level.');if(o.live&&o.end-o.start>91*DAY)throw Error('Live daily observations are limited to 91 days; use prepared-only for longer ranges.');}
function catalog(rr){return U().catalog(rr).filter(x=>!x.recordOnly);}
function routeMap(r){return new Map((r.a82?.compiled??[]).filter(c=>!c.recordOnly).map(c=>[c.route.id,c]));}
const periodSame=(p,w)=>!!p&&!!w&&LORDS.every(k=>p.period?.[k]===w[k]);
function prepareMap(r,o){const m=new Map();const add=(at,which,v)=>{if(!F(at)||at<o.start||at>=o.end)return;const z=m.get(at)??{at,pt:null,av:null};z[which]=v;m.set(at,z);};
 for(const p of [...Object.values(r.a82.evidence?.prepared??{}),...Object.values(r.a93?.points??{})])add(p.at,'pt',p);
 for(const p of Object.values(r.a99?.prepared??{}))add(p.at,'av',p);
 return {m,add};
}
function buildSamples(r,m){return [...m.values()].sort((a,b)=>a.at-b.at).map(q=>{const w=C().active(r.a82.tree,q.at),pt=q.pt?.at===q.at&&periodSame(q.pt,w)?q.pt:null,av=q.av?.at===q.at?q.av:null;
 const grahas=av&&r.a100?.status==='calculated'?X().transit(r.a99,r.a100,av):[];
 return {at:q.at,w,pt,av,grahas};});}
async function prepare(r,o,{current=()=>true,progress=()=>{}}={}){const {m,add}=prepareMap(r,o);if(o.live){const n=Math.ceil((o.end-o.start)/DAY);let i=0;for(let t=o.start;t<o.end;t+=DAY){if(!current())return null;const old=m.get(t);if(!old?.av){const p=A()?.get(r.a99,t,true);if(p)add(t,'av',p);}if(!old?.pt){const p=S()?.get(r.a82.evidence,t,true);if(p)add(t,'pt',p);}i++;if(i%2===0||i===n){progress(r.name+' · exact daily samples '+i+'/'+n);await new Promise(ok=>setTimeout(ok,0));}}}return buildSamples(r,m);}
function sampleContext(r,c,q,mode){const core=c.route.core,pt=q.pt,sbc=J().classify(true,pt?.sbc??null,core),j=pt?.transit?.d1?.Jupiter?.lagna?.houses,s=pt?.transit?.d1?.Saturn?.lagna?.houses;
 const sync=Array.isArray(j)&&Array.isArray(s)?core.filter(h=>j.includes(h)&&s.includes(h)):null;
 const k=q.av&&q.grahas.length?X().period(r,q.at,q.grahas,mode,c.route.id):null;
 const a=k?.slow?.find(x=>x.g==='Jupiter')?.hit,b=k?.slow?.find(x=>x.g==='Saturn')?.hit,avShared=Array.isArray(a)&&Array.isArray(b)?core.filter(h=>a.includes(h)&&b.includes(h)):null;
 return {at:q.at,sbc,shared:sync??avShared,sharedSource:sync!==null?'synchronized D1':avShared!==null?'Ashtakavarga transit positions':null,paired:sync!==null&&sync.length>0&&sbc.state==='supportive',bav:q.av?{lord:k?.lord??null,points:k?.points??null,qualified:k?.qualified??null,core:k?.core??[],factors:k?.factors??[],slow:k?.slow??[]}:null,hasD1:sync!==null,hasPoint:!!pt,raw:q};
}
function rankContexts(samples){const complete=samples.filter(x=>x.sbc.complete),support=complete.filter(x=>x.sbc.state==='supportive'),risk=samples.filter(x=>x.sbc.negative>0),paired=support.filter(x=>x.paired);
 const tier=risk.length?4:paired.length?0:support.length?1:complete.some(x=>x.sbc.state==='neutral')?2:3;
 // For an inspection example choose a real timestamp only. A competing sample takes precedence.
 const exemplar=(risk[0]??paired[0]??support[0]??complete[0]??samples.find(x=>x.bav)??samples[0])?.at??null;
 return {tier,exemplar,observations:samples.length,complete:complete.length,support:support.length,conflicts:risk.length,paired:paired.length,bav:samples.filter(x=>x.bav).length,shared:samples.filter(x=>x.shared?.length).length,partial:samples.filter(x=>x.sbc.state==='partial').length,unavailable:samples.filter(x=>x.sbc.state==='unavailable').length};
}
const lowerBound=(a,t)=>{let lo=0,hi=a.length;while(lo<hi){const m=(lo+hi)>>1;if(a[m].at<t)lo=m+1;else hi=m;}return lo;};
function decorate(r,c,w,samples,o){const lo=lowerBound(samples,w.start),hi=lowerBound(samples,w.end),ctx=samples.slice(lo,hi).map(q=>sampleContext(r,c,q,o.mode));return {...w,...rankContexts(ctx),contexts:ctx};}
function profile(r,ids,o,samples){const cs=routeMap(r),ss=U().spans(r,ids,o.start,o.end,o.mode,o.level),by=new Map(ids.map(id=>[id,{id,c:cs.get(id),windows:[],unknown:[],blocked:0,covered:0,matched:0,gap:0}]));
 for(const span of ss){const d=span.end-span.start;for(const id of ids){const z=by.get(id);if(span.s.covered)z.covered+=d;else z.gap+=d;
  if(span.s.matched.includes(id)){z.matched+=d;const last=z.windows.at(-1),period=span.s.period.join(' / ');if(last&&last.end===span.start&&last.period===period)last.end=span.end;else z.windows.push({id,start:span.start,end:span.end,period});}
  else if(span.s.unknown.includes(id)){const prev=z.unknown.at(-1);if(prev&&prev[1]===span.start)prev[1]=span.end;else z.unknown.push([span.start,span.end]);}
  else z.blocked+=d;}}
 const rows=[];for(const z of by.values()){z.windows=z.windows.map(w=>decorate(r,z.c,w,samples,o));rows.push(...z.windows);z.unknownDuration=z.unknown.reduce((n,[a,b])=>n+b-a,0);}
 return {name:r.name,r,by,rows,coverage:ss.filter(w=>w.s.covered).reduce((n,w)=>n+w.end-w.start,0),sampleCount:samples.length};
}
function joint(left,right,o){const out=[];for(const [id,a] of left.by){const b=right.by.get(id);if(!b)continue;let i=0,j=0;while(i<a.windows.length&&j<b.windows.length){const x=a.windows[i],y=b.windows[j],start=Math.max(x.start,y.start),end=Math.min(x.end,y.end);if(start<end){const lc=x.contexts.filter(q=>q.at>=start&&q.at<end),rc=y.contexts.filter(q=>q.at>=start&&q.at<end),l=rankContexts(lc),r=rankContexts(rc),rTimes=new Set(rc.filter(q=>q.sbc.state==='supportive').map(q=>q.at)),paired=lc.filter(q=>q.sbc.state==='supportive'&&rTimes.has(q.at)).map(q=>q.at);out.push({id,start,end,left:{period:x.period,...l},right:{period:y.period,...r},paired,rank:l.conflicts||r.conflicts?2:paired.length?0:1});}if(x.end<=y.end)i++;if(y.end<=x.end)j++;}}
 return out.sort((a,b)=>a.start-b.start||a.id.localeCompare(b.id));}
function finish(rr,o,samples){const cat=catalog(rr),ids=cat.map(x=>x.id),profiles=rr.map((r,i)=>profile(r,ids,o,samples[i]));return {options:{...o},catalog:cat,profiles,joint:profiles.length===2?joint(profiles[0],profiles[1],o):[]};}
const reviewSort=(a,b)=>a.tier-b.tier||a.start-b.start||a.end-b.end||a.id.localeCompare(b.id),chronoSort=(a,b)=>a.start-b.start||a.end-b.end||a.id.localeCompare(b.id);
function scan(rr,o){validate(rr,o);if(o.live)throw Error('Use asynchronous scan for live data.');return finish(rr,o,rr.map(r=>buildSamples(r,prepareMap(r,o).m)));}
async function scanAsync(rr,o,opts={}){validate(rr,o);const samples=[];for(const r of rr){if(opts.current&&!opts.current())return null;opts.progress?.('Preparing '+r.name);const q=await prepare(r,o,opts);if(q===null)return null;samples.push(q);await new Promise(ok=>setTimeout(ok,0));}if(opts.current&&!opts.current())return null;return finish(rr,o,samples);}
function archive(c,mode,level){const a=root.AGENT94_AUDIT?.byRoute?.[c?.route?.id],e=c?.route,b=a?.rule;const eq=(x,y)=>Array.isArray(x)&&Array.isArray(y)&&[...x].sort((a,b)=>a-b).join() === [...y].sort((a,b)=>a-b).join();if(!a||!b||!e||b.cusp!==e.cusp||!['core','signature','vargas'].every(k=>eq(b[k],e[k])))return null;
 // Source audit used SD; do not transfer rankings to shallower levels.
 if(level!=='SD')return {comparable:false,rows:a.rows,people:a.people};const k=mode==='full'?'kp_full':'kp_anchor',f=mode==='full'?'full_sbc':'anchor_sbc';return {comparable:true,rows:a.rows,people:a.people,base:a.methods[k],filtered:a.methods[f],rankStatus:a.rankStatus};}
const csvCell=x=>{let v=String(x??'');if(typeof x==='string'&&/^[=+@\-\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';};
function csv(z){const header=['Profile / view','Event route','Event label','From GST','Until GST exclusive','Start UTC ms','End UTC ms','KP mode','KP level','Period','Review tier','SBC complete samples','Supportive samples','Challenging samples','Same-point shared house + support','BAV samples','Example exact GST'];const rows=z.profiles.flatMap(p=>p.rows.slice().sort(reviewSort).map(w=>[p.name,w.id,p.by.get(w.id).c?.route.label,fmt(w.start),fmt(w.end),w.start,w.end,z.options.mode,z.options.level,w.period,TIERS[w.tier].label,w.complete,w.support,w.conflicts,w.paired,w.bav,fmt(w.exemplar)]));
 return [header,...rows,...z.joint.map(w=>['Shared',w.id,z.catalog.find(e=>e.id===w.id)?.label,fmt(w.start),fmt(w.end),w.start,w.end,z.options.mode,z.options.level,w.left.period+' | '+w.right.period,w.paired.length?'Both supportive at same point':'Separate KP overlap',null,null,w.left.conflicts+w.right.conflicts,w.paired.length,null,fmt(w.paired[0])])].map(row=>row.map(csvCell).join(',')).join('\r\n');}
const note=()=>'<p>Run the automatic event window review for the selected range, profile, KP level and pathway. All timed routes are screened; no record-only topic receives a forecast. Review order is based on observed SBC status and same-instant common Jupiter/Saturn core-house contact. It is not a validated ranking of event probability. No exact sample is substituted by a nearby one. See the historical benchmark and frozen outcome review for evidence limitations.</p>';
root.AGENT102_RANK=Object.freeze({VERSION,DAY,OFF,MAX,LEVEL,TIERS,fmt,date,defaults,validate,catalog,rankContexts,scan,scanAsync,reviewSort,chronoSort,archive,csv,note});
if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT102_RANK;
})(typeof window!=='undefined'?window:globalThis);
