/* Agent 17 — boundary-assisted SBC timeline.
 * Root-find individual longitude, elongation and speed transitions rather than
 * requiring a change in the entire evidence set at regular sample points.
 * Numerical brackets, not an exhaustive astronomical ephemeris or event forecast.
 */
(function(root){
'use strict';
const E=root.SARVATOBHADRA_ENGINE,R=root.SBC_REFINEMENT;
const G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const DAY=86400000, norm=x=>((x%360)+360)%360, delta=(a,b)=>norm(a-b+180)-180;
const MEAN=E.constants.MEAN;
const ABH=[276+2/3,280+53/60+20/3600];
const PADA=Array.from({length:108},(_,i)=>i*360/108);
const KP_YEARS=[7,20,6,10,7,18,16,19,17];
function kpLevels(depth){
 if(depth!==2&&depth!==3)return [];
 const out=[],size=360/27;
 for(let n=0;n<27;n++){
  let subStart=n*size;
  for(let j=0;j<9;j++){
   const sl=(n+j)%9,subSize=KP_YEARS[sl]*size/120;
   if(depth===2)out.push(subStart);
   else{let ss=subStart;for(let k=0;k<9;k++){out.push(ss);ss+=KP_YEARS[(sl+k)%9]*subSize/120;}}
   subStart+=subSize;
  }
 }
 return out;
}
// Sorted cuts in the actual unwrapped segment, instead of scanning all 2187
// KP sub-sub subdivisions for every planet at every step.
function angularCuts(levels,a,b){
 const low=Math.min(a,b),high=Math.max(a,b),result=[];
 if(low===high)return result;
 for(const shift of [-360,0,360]){
  let lo=0,hi=levels.length;
  while(lo<hi){const mid=(lo+hi)>>1;if(levels[mid]+shift<=low)lo=mid+1;else hi=mid;}
  for(let i=lo;i<levels.length;i++){const x=levels[i]+shift;if(x>high)break;result.push({base:levels[i],level:x});}
 }
 return result;
}
const finite=x=>typeof x==='number'&&Number.isFinite(x);
function makeSpecs(options={}){
 const specs=[];
 for(const p of G){
  specs.push({key:p+':longitude',planet:p,kind:'angular',value:x=>x[p].sid,
   derivative:x=>x[p].speed,levels:options.abhijit===false?PADA:[...PADA,...ABH].sort((a,b)=>a-b)});
  if([2,3].includes(options.kpDepth))specs.push({key:p+(options.kpDepth===3?':KP-sub-sub':':KP-sub'),planet:p,kind:'angular',value:x=>x[p].sid,derivative:x=>x[p].speed,levels:kpLevels(options.kpDepth)});
  // Stations split longitude intervals even for the four planets that cast all rays.
  const levels=[0];if(options.motion!=='front'&&options.motion!=='lecture'&&MEAN[p])levels.push(options.motion==='rau'?E.constants.RAU_SPEED[p]:MEAN[p]);
  specs.push({key:p+':speed',planet:p,kind:'scalar',value:x=>x[p].speed,levels});
 }
 specs.push({key:'Moon-Sun:phase',kind:'angular',value:x=>norm(x.Moon.sid-x.Sun.sid), derivative:x=>x.Moon.speed-x.Sun.speed,levels:options.nature==='rau'?Array.from({length:30},(_,i)=>i*12):[0,180]});
 if(options.motion==='lecture')for(const p of Object.keys(MEAN)){
  specs.push({key:p+'-Sun:elongation',kind:'angular',value:x=>norm(x[p].sid-x.Sun.sid),derivative:x=>x[p].speed-x.Sun.speed,levels:[60,300]});
 }
 return specs;
}
function validateSnapshot(x){
 if(!x||G.some(p=>!finite(x[p]?.sid)||!finite(x[p]?.speed)))throw Error('Incomplete longitude/speed snapshot; boundary-assisted scan stopped.');
 return x;
}
// Exact stored start/end times in the same UTC or birth-wall basis used by getDasha.
// Visit only overlapping branches; include the ends of children (the legacy tree
// can contain millisecond gaps from Date truncation), never silently fill a gap.
function dashaCuts({tree,birth,basis='birthWall',start,end}){
 const values=new Set();
 const instant=d=>{
  const x=new Date(d);
  if(basis==='utc')return +x;
  return Date.UTC(x.getFullYear(),x.getMonth(),x.getDate(),x.getHours(),x.getMinutes(),x.getSeconds(),x.getMilliseconds())-birth.utcOff*3600000;
 };
 if(!Array.isArray(tree)||!finite(start)||!finite(end)||!finite(birth?.utcOff))return [];
 function visit(list,depth){
  if(depth>5||!Array.isArray(list))return;
  for(const n of list){const a=instant(n.start),b=instant(n.end);if(!finite(a)||!finite(b)||a>b)throw Error('Invalid Dasha tree boundary.');
   if(b<start||a>end)continue;
   if(a>start&&a<end)values.add(a);if(b>start&&b<end)values.add(b);visit(n.subs,depth+1);
  }
 }
 visit(tree,1);return [...values].sort((a,b)=>a-b);
}
async function findBoundaries({start,end,stepMs=3600000,toleranceMs=1000,owners,evaluateSnapshot,cancel=()=>false,onProgress=()=>{},maxSamples=70000}={}){
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||end<start||end-start>31*DAY||![900000,3600000,21600000].includes(stepMs)||!Number.isSafeInteger(toleranceMs)||toleranceMs<100||toleranceMs>60000||!Array.isArray(owners)||!owners.length||owners.length>2||owners.some(o=>!o||typeof o.id!=='string'||!o.id.trim())||new Set(owners.map(x=>x.id)).size!==owners.length||typeof evaluateSnapshot!=='function')throw Error('Invalid boundary scan settings.');
 const cache=new Map(),events=[],times=new Set([start,end]);let sampleCount=0,angularCount=0,scalarCount=0;
 function check(){if(cancel())throw Error('Boundary scan cancelled.');}
 async function get(t,owner){
  check();const key=owner.id+'|'+t;if(cache.has(key))return cache.get(key);
  if(++sampleCount>maxSamples)throw Error('Boundary sample safety limit reached; reduce the range.');
  const x=validateSnapshot(await evaluateSnapshot(t,owner.id));cache.set(key,x);
  if(sampleCount%48===0){onProgress({phase:'boundaries',samples:sampleCount,at:t});await new Promise(r=>setTimeout(r,0));check();}
  return x;
 }
 async function bracket(a,b,read,level,va){
  const first=va>=level;
  while(b-a>toleranceMs){const m=Math.floor((a+b)/2);if((await read(m)>=level)===first)a=m;else b=m;}
  return {lo:a,hi:b};
 }
 function add(owner,spec,level,b,direction,kind=spec.kind){
  events.push({owner:owner.id,key:spec.key,kind,level,lo:b.lo,hi:b.hi,direction});
  times.add(b.lo);times.add(b.hi);
  if(kind==='angular')angularCount++;else if(kind!=='dasha')scalarCount++;
 }
 for(const owner of owners){
  check();const specs=makeSpecs(owner.options);
  // Schedule exact tree boundaries and inspect both sides, even across 1 ms gaps.
  for(const t of owner.dashaTimes||[]){if(!Number.isSafeInteger(t)||t<=start||t>=end)continue;add(owner,{key:'Vimshottari'},null,{lo:t-1,hi:t},'change','dasha');}
  let a=start;
  while(a<end){
   const b=Math.min(end,a+stepMs),m=Math.floor((a+b)/2);
   times.add(a);times.add(m);times.add(b);
   for(const [lo,hi] of [[a,m],[m,b]]){
    if(lo===hi)continue;
    const x=await get(lo,owner),y=await get(hi,owner);
    for(const spec of specs){
     if(spec.kind==='scalar'){
      const va=spec.value(x),vb=spec.value(y);
      for(const level of spec.levels)if((va>=level)!==(vb>=level)){
       const r=await bracket(lo,hi,async t=>spec.value(await get(t,owner)),level,va);
       add(owner,spec,level,r,vb>va?'increasing':'decreasing');
      }
      continue;
     }
     // A direction reversal can hide two crossings despite equal endpoint categories.
     // Split at the observed derivative zero; sample both bracket endpoints.
     // Swiss speeds are the shared provider convention (including tropical speed
     // in the existing adapter), not a proof of monotonic sidereal longitude.
     const da=spec.derivative(x),db=spec.derivative(y),split=[lo,hi];
     if((da>=0)!==(db>=0)){
      const r=await bracket(lo,hi,async t=>spec.derivative(await get(t,owner)),0,da);
      split.push(r.lo,r.hi);times.add(r.lo);times.add(r.hi);
     }
     const cuts=[...new Set(split)].sort((a,b)=>a-b);
     for(let i=1;i<cuts.length;i++){
      const l=cuts[i-1],h=cuts[i],v0=norm(spec.value(await get(l,owner))),v1=v0+delta(spec.value(await get(h,owner)),v0);
      // Half-step unwrapping is valid for ordinary planetary motions. Fail
      // explicitly on implausibly large shortest-arc deltas.
      if(Math.abs(v1-v0)>90)throw Error('Angular motion exceeds safe unwrapping range.');
      for(const {base,level} of angularCuts(spec.levels,v0,v1)){
       const r=await bracket(l,h,async t=>v0+delta(spec.value(await get(t,owner)),v0),level,v0);
       add(owner,spec,base,r,v1>v0?'direct':'reverse');
      }
     }
    }
   }
   a=b;cache.clear(); // keep memory bounded by one coarse interval per owner
  }
 }
 const sorted=[...times].sort((a,b)=>a-b);
 // Evaluate between different boundaries as well as either side, so a brief
 // contact between nearby independently solved roots is not skipped.
 for(let i=1;i<sorted.length;i++)if(sorted[i]-sorted[i-1]>1)times.add(Math.floor((sorted[i]+sorted[i-1])/2));
 const timelineTimes=[...times].sort((a,b)=>a-b);
 if(timelineTimes.length>maxSamples)throw Error('Boundary schedule too large; reduce the date range.');
 return {start,end,events:events.sort((a,b)=>a.hi-b.hi||a.key.localeCompare(b.key)),sampleTimes:timelineTimes,sampleCount,angularCount,scalarCount,dashaCount:events.filter(e=>e.kind==='dasha').length,toleranceMs,stepMs,
 limitations:'Root brackets locate sign-changing longitude, speed, elongation and stored Dasha boundaries. A reversal is split if sampled speed changes sign. Multiple unseen reversals, tangencies, near-simultaneous roots within tolerance, or inaccurate provider speeds can still escape detection; no exhaustive coverage is claimed.'};
}
async function scanBoundaryAssisted(opts){
 const solved=await findBoundaries(opts);
 const scan=await R.scanRefined({start:opts.start,end:opts.end,stepMs:opts.stepMs??3600000,toleranceMs:Math.max(1000,opts.toleranceMs??1000),sampleTimes:solved.sampleTimes,evaluate:opts.evaluate,cancel:opts.cancel,onProgress:p=>opts.onProgress?.({...p,phase:'evidence'}),maxSamples:opts.maxSamples??70000});
 return {...scan,boundaryEvents:solved.events,boundarySampleCount:solved.sampleCount,angularCount:solved.angularCount,scalarCount:solved.scalarCount,dashaCount:solved.dashaCount,limitations:solved.limitations};
}
root.SBC_BOUNDARIES=Object.freeze({findBoundaries,scanBoundaryAssisted,dashaCuts,makeSpecs,kpLevels,angularCuts,delta,abhijitBounds:Object.freeze(ABH)});
})(typeof window!=='undefined'?window:globalThis);
