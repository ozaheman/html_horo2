/* Agent97: shared chronological display of existing KP route gates.
   Never alters classical rules, predicts an outcome, or treats coverage as probability. */
(function(root){'use strict';
const C=()=>root.AGENT82_EVENT_CASCADE,DAY=86400000,YEAR=365.25*DAY,MAX=5*366*DAY,LEVEL={MD:1,AD:2,PD:3,SD:4},LORDS=['md','ad','pd','sd'];
const GROUP={Enterprise:'Business',Business:'Business',Career:'Career',Household:'Property & home',Property:'Property & home',Family:'Relationships & family',Development:'Education & development',Education:'Education & development',Travel:'Travel & relocation',Finance:'Income & resources',Recognition:'Recognition',Spiritual:'Spirituality',Spirituality:'Spirituality',Legal:'Legal records',Health:'Health records',Market:'Market records'};
const group=e=>e.id==='initiation'?'Spirituality':e.id==='relocation'?'Travel & relocation':GROUP[e.group]??e.group??'Other';
function catalog(reports){const m=new Map();for(const r of reports)for(const c of r?.a82?.compiled??[])if(!m.has(c.route.id))m.set(c.route.id,{...c.route,recordOnly:!!c.recordOnly,displayGroup:group(c.route)});return [...m.values()];}
const ready=r=>r?.a82?.status==='calculated',lookup=r=>new Map((r?.a82?.compiled??[]).filter(c=>!c.recordOnly).map(c=>[c.route.id,c]));
const valid=(start,end)=>Number.isFinite(start)&&Number.isFinite(end)&&end>start;
function profileState(r,cs,ids,w,mode,level){
 const l=LEVEL[level],period=w?LORDS.slice(0,l).map(k=>w[k]):[],matched=[],unknown=[],blocked=[];
 for(const id of ids){const c=cs.get(id),v=w&&c?C().evaluate(c,w,mode).gates[l]:null;(v===true?matched:v===false?blocked:unknown).push(id);}
 return {period,matched,unknown,blocked,covered:!!w};
}
function point(r,t,ids,mode,level){return profileState(r,lookup(r),ids,ready(r)?C().active(r.a82.tree,t):null,mode,level);}
function spans(r,ids,start,end,mode,level){
 const cs=lookup(r),rows=ready(r)?C().partitions(r.a82.tree,start,end):[],out=[],memo=new Map();let cursor=start;
 const add=(a,b,s)=>{if(b>a)out.push({start:a,end:b,s});};
 const missing=profileState(r,cs,ids,null,mode,level);
 for(const w of rows){
  if(w.start>cursor)add(cursor,w.start,missing);
  const k=LORDS.slice(0,LEVEL[level]).map(l=>w[l]).join('|');
  if(!memo.has(k))memo.set(k,profileState(r,cs,ids,w,mode,level));
  const s=memo.get(k),a=Math.max(cursor,w.start,start),b=Math.min(w.end,end),last=out.at(-1);
  if(b>a){if(last&&last.end===a&&last.s===s)last.end=b;else add(a,b,s);cursor=b;}
 }
 if(cursor<end)add(cursor,end,missing);
 return out;
}
function scan(reports,ids,start,end,mode='full',level='AD',{uncapped=false}={}){
 if(!reports.length||!valid(start,end)||(!uncapped&&end-start>MAX)||!['full','anchor'].includes(mode)||!LEVEL[level])return {error:'Select a valid range of up to five years and a KP level.'};
 const available=new Set(catalog(reports).filter(c=>!c.recordOnly).map(c=>c.id));
 ids=[...new Set(ids)].filter(id=>available.has(id));if(!ids.length)return {error:'Select at least one timed activity.'};
 const arr=reports.map(r=>spans(r,ids,start,end,mode,level)),cuts=[...new Set([start,end,...arr.flatMap(a=>a.flatMap(w=>[w.start,w.end]))])].sort((a,b)=>a-b),i=reports.map(()=>0),rows=[],totals=reports.map(()=>({matched:0,unknown:0,none:0,byRoute:Object.fromEntries(ids.map(id=>[id,{matched:0,unknown:0}]))}));let overlap=0;
 for(let k=0;k<cuts.length-1;k++){const a=cuts[k],b=cuts[k+1],duration=b-a;if(duration<=0)continue;
  const states=arr.map((ss,j)=>{while(i[j]<ss.length&&ss[i[j]].end<=a)i[j]++;return ss[i[j]]?.s??profileState(reports[j],lookup(reports[j]),ids,null,mode,level);});
  const common=reports.length>1?states[0].matched.filter(id=>states.every(s=>s.matched.includes(id))):[];
  if(reports.length>1&&states.every(s=>s.matched.length))overlap+=duration;
  states.forEach((s,j)=>{let t=totals[j];t[s.matched.length?'matched':s.unknown.length?'unknown':'none']+=duration;for(const id of s.matched)t.byRoute[id].matched+=duration;for(const id of s.unknown)t.byRoute[id].unknown+=duration;});
  const last=rows.at(-1);if(last&&last.end===a&&last.states.every((s,j)=>s===states[j]))last.end=b;else rows.push({start:a,end:b,states,common});
 }
 return {start,end,mode,level,ids,rows,totals,overlap};
}
function lifetime(r,ids,mode,level){
 if(!Number.isFinite(r.at))return [];
 const z=scan([r],ids,r.at,r.at+120*YEAR,mode,level,{uncapped:true});if(z.error)return [];
 const bands=Array.from({length:120},(_,age)=>({age,matched:0,unknown:0,none:0}));
 for(const w of z.rows){const s=w.states[0],k=s.matched.length?'matched':s.unknown.length?'unknown':'none';for(let a=Math.max(0,Math.floor((w.start-r.at)/YEAR));a<120&&r.at+a*YEAR<w.end;a++){bands[a][k]+=Math.max(0,Math.min(w.end,r.at+(a+1)*YEAR)-Math.max(w.start,r.at+a*YEAR));}}
 return bands.map(b=>({...b,matched:b.matched/YEAR,unknown:b.unknown/YEAR,none:b.none/YEAR}));
}
root.AGENT97_UNIFIED=Object.freeze({DAY,YEAR,MAX,LEVEL,group,catalog,point,spans,scan,lifetime});
if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT97_UNIFIED;
})(typeof window!=='undefined'?window:globalThis);
