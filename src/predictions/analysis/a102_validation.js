/* Freeze review policy before outcomes are recorded. No fitted ranking weights. */
(function(root){'use strict';
const M=()=>root.AGENT102_RANK,C=()=>root.AGENT82_EVENT_CASCADE,F=Number.isFinite,SCHEMA='jyotish-agent102-review-v1',iso=t=>new Date(t).toISOString(),parse=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d{1,3})?)?(?:Z|[+-]\d\d:\d\d)$/.test(s)?Date.parse(s):NaN;
function freeze(z,index=0,now=Date.now()){
 const p=z?.profiles?.[index],o=z?.options;if(!p||!F(now)||!o||o.end<=o.start||o.end-o.start>M().MAX)throw Error('Scan a valid profile/range first.');
 return {schema:SCHEMA,version:M().VERSION,ruleVersion:C().POLICY.version,created:iso(now),profile:p.name,start:o.start,end:o.end,mode:o.mode,level:o.level,policy:'Priority review = tiers 0 or 1. A selected KP interval is a review window, not continuous transit support. Tier 3 abstains for priority. Unknown KP is unknown for both. No new thresholds fitted. No claim of independent verification. Preserve the packet unchanged except observations; it is not tamper-proof.',routes:[...p.by.values()].map(z=>({id:z.id,label:z.c?.route?.label??z.id,matched:z.windows.map(w=>[w.start,w.end,w.tier]),unknown:z.unknown})),observations:[],instructions:'After the window, enter independently documented outcomes in observations: {route: route ID, start: ISO date-time with UTC offset, end: ISO date-time with UTC offset (exclusive), outcome: observed or documented_absent, source: specific factual record reference}. Keep exact activity definitions; do not treat unverified nearby dates as negatives.'};
}
const total=(a,b,x)=>x.reduce((n,w)=>n+Math.max(0,Math.min(b,w[1])-Math.max(a,w[0])),0);
function score(p,now=Date.now()){
 if(p?.schema!==SCHEMA||p.version!==M().VERSION||p.ruleVersion!==C().POLICY.version||!F(p.start)||!F(p.end)||p.end<=p.start||p.end-p.start>M().MAX||!F(parse(p.created))||!F(now)||!M().LEVEL[p.level]||!['full','anchor'].includes(p.mode)||!Array.isArray(p.routes)||p.routes.length>100||!Array.isArray(p.observations)||!p.observations.length||p.observations.length>5000)throw Error('Invalid, incompatible or empty observation packet.');
 const dict=new Map(),ok=(a,n)=>Array.isArray(a)&&a.length===n&&F(a[0])&&F(a[1])&&p.start<=a[0]&&a[0]<a[1]&&a[1]<=p.end,overlap=(a,b)=>a[0]<b[1]&&b[0]<a[1];
 for(const r of p.routes){if(typeof r.id!=='string'||dict.has(r.id)||!Array.isArray(r.matched)||!Array.isArray(r.unknown)||r.matched.length>10000||r.unknown.length>10000||!r.matched.every(w=>ok(w,3)&&Number.isInteger(w[2])&&w[2]>=0&&w[2]<M().TIERS.length)||!r.unknown.every(w=>ok(w,2)))throw Error('Invalid frozen route or interval.');
 const all=[...r.matched,...r.unknown].sort((a,b)=>a[0]-b[0]);if(all.some((w,i)=>i&&overlap(w,all[i-1])))throw Error('Overlapping frozen intervals.');dict.set(r.id,r);}
 const seen=new Map(),rows=[],created=parse(p.created);
 for(const v of p.observations){const a=parse(v.start),b=parse(v.end),r=dict.get(v.route);if(!r||!F(a)||!F(b)||a<p.start||b>p.end||a>=b||b>now||!['observed','documented_absent'].includes(v.outcome)||typeof v.source!=='string'||!v.source.trim())throw Error('Observation must use a completed in-range interval, explicit timezone, route, factual status and source.');
 const prev=seen.get(v.route)??[];if(prev.some(x=>overlap(x,[a,b])))throw Error('Duplicate/overlapping observation for route '+v.route);prev.push([a,b]);seen.set(v.route,prev);
 const kp=total(a,b,r.matched),unknown=total(a,b,r.unknown),priority=total(a,b,r.matched.filter(x=>x[2]<=1)),rankUnknown=unknown+total(a,b,r.matched.filter(x=>x[2]===3));const method=(selected,unavailable)=>({hit:selected>0?true:unavailable>0?null:false,exposure:selected/(b-a),unknown:unavailable/(b-a)});
 rows.push({route:v.route,start:a,end:b,positive:v.outcome==='observed',source:v.source,prospective:a>=created,kp:method(kp,unknown),priority:method(priority,rankUnknown)});
 }
 const summarize=rs=>Object.fromEntries(['kp','priority'].map(k=>{const pos=rs.filter(x=>x.positive),neg=rs.filter(x=>!x.positive),known=rs.filter(x=>x[k].hit!==null);return [k,{events:pos.length,controls:neg.length,eventHits:pos.filter(x=>x[k].hit===true).length,controlHits:neg.filter(x=>x[k].hit===true).length,unknown:rs.length-known.length,meanExposure:rs.length?rs.reduce((n,x)=>n+x[k].exposure,0)/rs.length:null}];}));
 return {rows,all:summarize(rows),prospective:summarize(rows.filter(x=>x.prospective)),prospectiveCount:rows.filter(x=>x.prospective).length};
}
root.AGENT102_VALIDATION=Object.freeze({SCHEMA,freeze,score});if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT102_VALIDATION;
})(typeof window!=='undefined'?window:globalThis);
