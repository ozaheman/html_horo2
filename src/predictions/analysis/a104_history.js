/* Agent104: retrospective symbolic rule review on documented date/time.
   No inference of actual outcomes, no interpolation, no calibrated accuracy or personal risk inference. */
(function(root){'use strict';
const M=()=>root.AGENT103_FINDER,C=()=>root.AGENT82_EVENT_CASCADE,A=()=>root.AGENT99_AV,DAY=86400000,OFF=14400000,NOON=43200000,F=Number.isFinite;
const METHODS=Object.freeze({bnn:'BNN natal-chain transit contact',bav:'BNN contact + own BAV ≥5',sav:'BNN contact + SAV ≥28',kaksha:'BNN contact + BAV ≥5 + Kaksha bindu',kpNL:'KP NL-led topic (MD eligibility / deeper coverage)',kpProgressive:'KP progressive SL (MD eligibility / deeper coverage)',kpFull:'KP full route (chosen depth)',kpAnchor:'KP exploratory anchor (chosen depth)',sbc:'SBC supportive at same instant',varga:'Relevant divisional contact'});
let decoded=null;
const allowed=e=>e&&['timed','variant'].includes(e.kind);
function archive(r){const a=root.AGENT104_NOON_ARCHIVE;return a&&r.a99?.status==='calculated'&&r.a99.ayan===a.ayan&&r.a99.nodeMode===a.nodeMode&&r.a99.ephemeris===a.ephemeris?a:null;}
function archivePoint(r,t){const a=archive(r);if(!a||!F(t)||t<a.start||t>a.last||(t-a.start)%DAY!==0)return null;
 if(!decoded){const raw=typeof root.atob==='function'?root.atob(a.data):null;if(raw===null)return null;const b=Uint8Array.from(raw,c=>c.charCodeAt(0));if(b.byteLength!==a.count*a.stride)throw Error('Historical archive size mismatch');decoded=new DataView(b.buffer);}
 const i=(t-a.start)/DAY,offset=i*a.stride,flags=decoded.getUint16(offset+72,true),positions=Object.fromEntries(a.names.map((g,k)=>[g,{sid:decoded.getFloat64(offset+k*8,true),retro:a.nodeMode==='mean'&&['Rahu','Ketu'].includes(g)?true:!!(flags&(1<<k))}]));
 return {at:t,positions,source:a.source,archive:true};
}
function avAt(r,t,live){if(!F(t))return null;let p;try{p=A()?.get(r.a99,t,!!live);}catch(_){}return p?.at===t?p:archivePoint(r,t);}
function parseDay(s){const t=M().parse(s);if(!F(t)||M().date(t)!==s)throw Error('Choose a valid calendar date (GST).');return t;}
function asOf(r,day){const d=day?parseDay(day):parseDay(M().date(r.reference));return Math.min(d+DAY,r.a82.max,Date.now()+1);}
function instant(r,day,time,until){const a=parseDay(day),v=time||'12:00';if(!/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(v))throw Error('Use a valid GST time (HH:MM).');const t=Date.parse(day+'T'+v+(v.length===5?':00':'')+'+04:00');if(t<r.a82.min||t>=r.a82.max)throw Error('Selected observation is outside the calculated natal period.');if(t>=until)throw Error('Choose a date on or before the historical as-of date.');return {t,day,a,b:a+DAY,time:v,assumed:!time};}
const val=(q,i)=>q?.gates?.[i]===true?true:q?.gates?.[i]===false?false:null;
const triOr=a=>a.includes(true)?true:a.includes(null)?null:a.length?false:null;
function bnnMethods(r,e,av){
 const links=M().links(r,e);if(!links.length)return {links,row:null,bnn:null,bav:null,sav:null,kaksha:null};
 const row=av?M().bnnObservation(r,e,av):null;if(!row)return {links,row,bnn:null,bav:null,sav:null,kaksha:null};
 // No full set of natal inputs: a known positive may remain, absence cannot be concluded.
 const known=links.every(x=>x.status!==null),contacts=row.grahas.filter(g=>g.known&&g.contacts.length>0),covered=row.grahas.every(x=>x.known);
 const bnn=contacts.length?true:covered&&known?false:null;
 const test=fn=>{if(bnn===false)return false;if(bnn===null)return null;const a=contacts.map(fn);return a.includes(true)?true:known&&covered&&a.every(x=>x===false)?false:null;};
 return {links,row,bnn,bav:test(g=>F(g.points)?g.points>=5:null),sav:test(g=>F(g.sav)?g.sav>=28:null),kaksha:test(g=>F(g.points)?g.points<5?false:typeof g.bindu==='boolean'?g.bindu:null:null)};
}
function pointEvidence(r,c,w,t,av,live){
 if(!c||!w)return {sbc:null,varga:null,detail:null};
 const E=root.AGENT83_SYNCED_EVIDENCE,V=root.AGENT65_VARGA_TRANSITS;let pt=null;
 try{const p=E?.get(r.a82.evidence,t,!!live);if(p&&Math.abs(p.at-t)<=1)pt=p;}catch(_){}
 // Derive divisional transit projection from exactly sampled longitudes where compatible.
 if(av?.positions&&V&&r.a82.evidence?.profile?.v&&!pt?.transit){try{const transit=V.snapshot(r.a82.evidence.profile.v,av.positions,t);if(transit)pt={...(pt??{}),at:t,transit};}catch(_){}}
 let detail=null;try{if(pt)detail=E?.evidence(r.a82.evidence,pt,c,w,t)??null;}catch(_){}
 const sbc=pt?.sbc?root.AGENT92_KP_SBC?.classify(true,pt.sbc,c.route.core):null;
 return {sbc:sbc?.state==='supportive'?true:sbc&&['challenging','mixed','neutral'].includes(sbc.state)?false:null,varga:Array.isArray(detail?.divs)&&detail.divs.length?detail.divs.some(x=>x.active===true):null,detail,sbcState:sbc?.state??'unavailable'};
}
function inspect(r,e,opt={}){
 const until=asOf(r,opt.asof),i=instant(r,opt.day,opt.time,until),level=opt.level??'SD',n=M().LEVEL[level];if(!n)throw Error('Choose MD, AD, PD or SD.');
 const w=C().active(r.a82.tree,i.t),calendar=C().partitions(r.a82.tree,Math.max(i.a,r.a82.min),Math.min(i.b,r.a82.max,until)),av=avAt(r,i.t,opt.live);
 // The user's record is factual input only: do not associate health, legal, financial etc. with natal outcomes.
 if(!allowed(e))return {e,i,w,calendar,av,lanes:[],methods:null,recordOnly:true,level};
 const lanes=M().compileLanes(r,e),laneIndex=Math.max(0,Math.min(lanes.length-1,Number(opt.lane)||0)),bn=bnnMethods(r,e,av);
 const results=lanes.map(({label,c},idx)=>{const full=w?C().evaluate(c,w,'full'):null,anchor=w?C().evaluate(c,w,'anchor'):null;
  const daily=mode=>{let matched=0,unknown=0,covered=0;for(const z of calendar){const d=z.end-z.start,x=val(C().evaluate(c,z,mode),n);covered+=d;if(x===true)matched+=d;else if(x===null)unknown+=d;}return {matched,unknown,covered};};
  const p=idx===laneIndex?pointEvidence(r,c,w,i.t,av,opt.live):null;
  let layers=null;try{if(w)layers=root.AGENT95_REFINEMENT?.inspect(r.a89,c.route,w,c)?.methods??null;}catch(_){}
  return {label,c,full,anchor,fullDay:daily('full'),anchorDay:daily('anchor'),kpFull:val(full,n),kpAnchor:val(anchor,n),p,layers};
 });
 const lane=results[laneIndex],methods={bnn:bn.bnn,bav:bn.bav,sav:bn.sav,kaksha:bn.kaksha,kpNL:lane&&w?root.AGENT107_REQUEST?.timing(lane.c,w,level)?.searchMatch??null:null,kpProgressive:lane&&w?root.AGENT106_PROGRESSIVE?.evaluate(lane.c,w,level)?.searchMatch??null:null,kpFull:lane?.kpFull??null,kpAnchor:lane?.kpAnchor??null,sbc:lane?.p?.sbc??null,varga:lane?.p?.varga??null};
 return {e,i,w,calendar,av,bn,lanes:results,laneIndex,methods,recordOnly:false,level};
}
function bounds(r,opt){const start=parseDay(opt.start),limit=asOf(r,opt.asof),end=Math.min(parseDay(opt.end)+DAY,limit),step=Number(opt.step);if(![1,7,30].includes(step)||end<=start||start>=limit)throw Error('Choose a valid historical range and cadence.');const a=Math.max(start+NOON,Math.ceil((r.a82.min+OFF-NOON)/DAY)*DAY-OFF+NOON);const n=Math.max(0,Math.ceil((end-a)/(step*DAY)));if(n>2500)throw Error('Choose a shorter date range or a wider sampling cadence (maximum 2,500 observations).');if(opt.live&&!archive(r)&&n>366)throw Error('For a live-only profile limit the scan to 366 observations.');return {a,end,step,n};}
async function scan(r,e,opt,{current=()=>true,progress=()=>{}}={}){
 if(!allowed(e))throw Error('This topic is for documented records only; historical event candidates are not inferred.');
 const o=bounds(r,opt),lanes=M().compileLanes(r,e),lane=lanes[Math.max(0,Math.min(lanes.length-1,Number(opt.lane)||0))],n=M().LEVEL[opt.level??'SD'];if(!n)throw Error('Invalid Dasha depth.');
 const rows=[];let i=0;for(let t=o.a;t<o.end;t+=o.step*DAY){if(!current())return null;const av=archivePoint(r,t)??avAt(r,t,opt.live),bn=bnnMethods(r,e,av),w=C().active(r.a82.tree,t);
  rows.push({t,w,hasAv:!!av,bn,methods:{bnn:bn.bnn,bav:bn.bav,sav:bn.sav,kaksha:bn.kaksha,kpNL:lane&&w?root.AGENT107_REQUEST?.timing(lane.c,w,opt.level??'SD')?.searchMatch??null:null,kpProgressive:lane&&w?root.AGENT106_PROGRESSIVE?.evaluate(lane.c,w,opt.level??'SD')?.searchMatch??null:null,kpFull:lane&&w?val(C().evaluate(lane.c,w,'full'),n):null,kpAnchor:lane&&w?val(C().evaluate(lane.c,w,'anchor'),n):null}});
  if(++i%50===0){progress(i+' / '+o.n+' observations');await new Promise(ok=>setTimeout(ok,0));}}
 return {rows,lane:lane?.label??null,level:opt.level??'SD',cadence:o.step,known:rows.filter(x=>x.hasAv).length};
}
function allAt(r,opt={}){
 const i=instant(r,opt.day,opt.time,asOf(r,opt.asof)),av=avAt(r,i.t,opt.live),w=C().active(r.a82.tree,i.t),n=M().LEVEL[opt.level??'SD'];if(!n)throw Error('Invalid KP depth.');
 const rows=M().intents(r).filter(e=>allowed(e)&&!e.id.startsWith('kp')&&M().links(r,e).length).map(e=>{
 const bn=bnnMethods(r,e,av),lane=M().compileLanes(r,e)[0],kpFull=lane&&w?val(C().evaluate(lane.c,w,'full'),n):null,kpAnchor=lane&&w?val(C().evaluate(lane.c,w,'anchor'),n):null;
 const ls=M().compileLanes(r,e),pl=ls[root.AGENT106_PROGRESSIVE?.defaultLane(e,ls)??0];
 return {id:e.id,label:e.label,rule:lane?.label??null,progressiveRule:pl?.label??null,kpNL:pl&&w?root.AGENT107_REQUEST?.timing(pl.c,w,opt.level??'SD')?.searchMatch??null:null,kpProgressive:pl&&w?root.AGENT106_PROGRESSIVE?.evaluate(pl.c,w,opt.level??'SD')?.searchMatch??null:null,bnn:bn.bnn,bav:bn.bav,sav:bn.sav,kaksha:bn.kaksha,kpFull,kpAnchor};});
 return {i,av,w,rows};}
function summarize(records){const out={};for(const [key,label] of Object.entries(METHODS)){const counts={label,event:{matched:0,known:0,unknown:0},control:{matched:0,known:0,unknown:0}};
 for(const rec of records){const c=counts[rec.outcome==='control'?'control':'event'],v=rec.methods?.[key];if(v===true){c.matched++;c.known++;}else if(v===false)c.known++;else c.unknown++;}out[key]=counts;}return out;}
const note=()=>'<p>Review a documented past event or inspect historical symbolic observations, with BNN + Ashtakavarga before independent KP timing. Use verified event-free dates as controls. The standalone samples 12:00 GST; exact historical time requires the configured live provider. No event occurrence is inferred.</p>';
root.AGENT104_HISTORY=Object.freeze({METHODS,archive,archivePoint,avAt,inspect,scan,allAt,summarize,allowed,note,asOf});
if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT104_HISTORY;
})(typeof window!=='undefined'?window:globalThis);
