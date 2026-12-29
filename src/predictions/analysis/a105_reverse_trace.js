/* Agent105 — independent, fixed reverse-trace hypotheses; traditional symbolic context only.
   No change to production gates, no inference of an undocumented event. */
(function(root){'use strict';
const C=()=>root.AGENT82_EVENT_CASCADE, M=()=>root.AGENT103_FINDER, H=()=>root.AGENT104_HISTORY;
const F=Number.isFinite,DAY=86400000,LEVELS=['MD','AD','PD','SD'],keys=['md','ad','pd','sd'],G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],lords=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const valid=a=>Array.isArray(a)&&a.every(h=>Number.isInteger(h)&&h>=1&&h<=12),uniq=a=>[...new Set(a)].sort((a,b)=>a-b),union=(...a)=>a.every(valid)?uniq(a.flat()):null,hit=(a,b)=>valid(a)&&valid(b)?b.filter(h=>a.includes(h)):null,missing=(a,b)=>valid(a)&&valid(b)?b.filter(h=>!a.includes(h)):null,has=(a,b)=>valid(a)&&valid(b)?b.some(h=>a.includes(h)):null,all=(a,b)=>valid(a)&&valid(b)?b.every(h=>a.includes(h)):null,and=(...a)=>a.includes(false)?false:a.every(v=>v===true)?true:null;
const P=()=>root.AGENT106_PROGRESSIVE,A=()=>root.AGENT107_REQUEST;
const POLICY='105.0 fixed legacy; Agent106 progressive SL is a distinct user-defined hypothesis.  NL+SL means union of compiled starHouses and subHouses. Each-level-full and distributed alternatives use the same layer convention. The latter requires a natal CSL gate, contact at every included period, full accumulated core by the selected depth, and both SD SL and SSL signature contact at SD. Anchor alternative relaxes only the natal gate. Annual house contacts and same-sign/trine observations are independent symbolic context, not causal evidence.';
const METHODS=Object.freeze({nlLed:'NL-led topic · full CSL',nlLedAnchor:'NL-led topic · anchor CSL',progressiveSL:'Progressive SL · one MD core match · full CSL',progressiveAnchor:'Progressive SL · one MD core match · anchor CSL',strict:'A82 full cascade',anchor:'A82 anchor cascade',each:'Full CSL + every included lord covers entire core',distributed:'Full CSL + distributed NL/SL core',distributedAnchor:'Anchor CSL + distributed NL/SL core',annualMudda:'Mudda lord occupies core house (annual chart)',annualYearLord:'Year lord occupies core house (annual chart)',annualMuntha:'Muntha occupies core house (annual chart)',annualCusp:'Annual cusp lord occupies core house',annualSaham:'Topic Saham occupies core house'});
function layer(rows,g,c,chart,level,w){const q=c.planets?.[g],p=chart?.planets?.[g];return {level,g,nl:q?.nl??null,sl:q?.sl??null,ssl:q?.ssl??null,NL:q?.nlHouses??null,SL:q?.slHouses??null,SSL:q?.sslHouses??null,combined:p?.combined??null,links:q?.links??null,occupied:p?.occupied??null,owned:p?.owned??null,start:w?.[level.toLowerCase()+'Start']??null,end:w?.[level.toLowerCase()+'End']??null};}
function stage(c,w,depth='SD',chart=null){
 const n=M().LEVEL[depth];if(!n||!w||!c||c.recordOnly)return null;
 const req=c.route.core,sig=c.route.signature,full=C().evaluate(c,w,'full'),anchor=C().evaluate(c,w,'anchor'),periods=keys.map((k,i)=>layer(null,w[k],c,chart,LEVELS[i],w));
 const rows=periods.map((q,i)=>{const cur=periods.slice(0,i+1),acc=union(...cur.map(p=>p.links)),sd=i===3?and(has(q.SL,sig),has(q.SSL,sig)):true,contact=and(...cur.map(p=>has(p.links,req))),each=and(c.natal.full,...cur.map(p=>all(p.links,req)),sd),dist=and(c.natal.full,contact,all(acc,req),sd),distAnchor=and(c.natal.anchor,contact,all(acc,req),sd);
  return {...q,coreHit:hit(q.links,req),coreMissing:missing(q.links,req),acc,accHit:hit(acc,req),accMissing:missing(acc,req),added:i?valid(acc)&&valid(union(...cur.slice(0,-1).map(p=>p.links)))?acc.filter(h=>!union(...cur.slice(0,-1).map(p=>p.links)).includes(h)):null:acc,contact:has(q.links,req),ownFull:all(q.links,req),strictRaw:full.raw[i+1],strict:full.gates[i+1],anchor:anchor.gates[i+1],each,distributed:dist,distributedAnchor:distAnchor,sd};});
 const last=rows[n-1],request=A()?.analyze(c,w,depth,chart)??null,progressive=P()?.evaluate(c,w,depth,'full')??null,progressiveAnchor=P()?.evaluate(c,w,depth,'anchor')??null;
 const natal=c.natal;return {depth,n,route:c.route,natal,rows,full,anchor,request,progressive,progressiveAnchor,contrasting:P()?.contrasting(c,w,depth)??null,methods:{nlLed:request?.nlf?.searchMatch??null,nlLedAnchor:request?.nla?.searchMatch??null,progressiveSL:progressive?.searchMatch??null,progressiveAnchor:progressiveAnchor?.searchMatch??null,strict:last.strict,anchor:last.anchor,each:last.each,distributed:last.distributed,distributedAnchor:last.distributedAnchor},firstFull:full.first,firstAnchor:anchor.first,natalCuspLayers:[{role:'Cusp NL',g:natal.cuspNL,houses:chart?.planets?.[natal.cuspNL]?.combined??null},{role:'Cusp CSL',g:natal.csl,houses:natal.base},{role:'Cusp SSL',g:natal.cuspSSL,houses:chart?.planets?.[natal.cuspSSL]?.combined??null}],csl:natal.cslLayers,missingAtDepth:last.accMissing};
}
const contexts=new WeakMap();
function capture(r,natal,birth,at){if(!r||!birth?.date||!natal?.planets?.Sun||!natal?.asc)return;contexts.set(r,{birth:{...birth,date:new Date(+birth.date)},natal,birthJD:at/DAY+2440587.5,cache:new Map()});}
function yearChart(ctx,year){
 if(ctx.cache.has(year))return ctx.cache.get(year);const V=root.VARSHAPHALA,K=root.KUNDLI_REPORT,b=ctx.birth,n=ctx.natal;
 if(!V||!K||b.ephem==='swiss'&&(!root.sweLoaded||!root.swe))return null;
 const v=V.castAnnualChart(year,{birth:b,natal:n,birthJD:ctx.birthJD,summaryOnly:true}),end=V.findSolarReturn(year+1,n.planets.Sun.sid,b);
 if(!v||!end||!F(v.varshapraveshJD)||!F(end.jd)||!F(v.solarResidual)||Math.abs(v.solarResidual)>1e-5)return null;
 const start=Math.round((v.varshapraveshJD-2440587.5)*DAY),endMs=Math.round((end.jd-2440587.5)*DAY),mudda=K.annualPeriods(v,end.jd,'mudda');
 if(!mudda.length||mudda[0].start!==start||mudda.at(-1).end!==endMs)return null;
 const q={year,start,end:endMs,age:v.age,residual:v.solarResidual,asc:v.asc?.sid,ascSign:v.asc?.sn,yearLord:v.yearLord,yearLordHouse:v.yearLordHouse,yearLordMethod:v.yearLordMethod,munthaHouse:v.muntha?.house,munthaLord:v.muntha?.lord,planets:Object.fromEntries(G.map(g=>[g,{house:v.planets[g]?.house,sid:v.planets[g]?.sid}])),sahams:Object.fromEntries(Object.entries(v.sahams??{}).map(([k,x])=>[k,{house:x.house,lon:x.lon}])),yogas:(v.tajikaYogas??[]).map(y=>({name:y.name,quality:y.quality})),mudda,source:'Existing Swiss sidereal solar-return root; annual houses at configured birth location; existing heuristic Tajika / Mudda engine'};
 ctx.cache.set(year,q);if(ctx.cache.size>140)ctx.cache.delete(ctx.cache.keys().next().value);return q;
}
function annualAt(r,t,live=false){
 const prepared=r.a105Annual;
 // Profile archive is embedded only in that standalone report; no date substitution.
 if(prepared?.at===r.at&&prepared.ayan===r.a99?.ayan&&prepared.nodeMode===r.a99?.nodeMode&&prepared.ephemeris===r.a99?.ephemeris){const q=prepared.years.find(y=>y.start<=t&&t<y.end);if(q)return {...q,active:q.mudda.find(m=>m.start<=t&&t<m.end),prepared:true,location:prepared.location};}
 if(live&&contexts.has(r)){const ctx=contexts.get(r),b=ctx.birth,civil=new Date(t+b.utcOff*3600000).getUTCFullYear();if(root.NODE_MODE&&r.a99?.nodeMode&&root.NODE_MODE!==r.a99.nodeMode)return null;
  for(const y of [civil,civil-1]){if(y<b.date.getFullYear())continue;try{const q=yearChart(ctx,y);if(q&&q.start<=t&&t<q.end)return {...q,active:q.mudda.find(m=>m.start<=t&&t<m.end),location:b.city??'Configured birth location'};}catch(_){}}
 }
 return null;
}
function annualEvidence(r,z,c,live){
 const q=annualAt(r,z.i.t,live),core=c.route.core,cusp=c.route.cusp;if(!q?.active)return {q:null,rows:[],methods:Object.fromEntries(Object.keys(METHODS).filter(k=>k.startsWith('annual')).map(k=>[k,null]))};
 const cuspLord=Number.isInteger(q.ascSign)?lords[(q.ascSign+cusp-1)%12]:null,sahamName=cusp===7?'Vivaha':cusp===10||cusp===6?'Karma':cusp===4||cusp===2||cusp===11?'Artha':cusp===5||cusp===9?'Vidya':null;
 const row=(key,label,g,house)=>({key,label,g,house,contact:Number.isInteger(house)?core.includes(house):null});
 const rows=[row('annualMudda','Active Mudda',q.active.lord,q.active.house),row('annualYearLord','Varsheshvara',q.yearLord,q.yearLordHouse),row('annualMuntha','Muntha position',q.munthaLord,q.munthaHouse),row('annualCusp','Annual H'+cusp+' lord',cuspLord,q.planets?.[cuspLord]?.house),row('annualSaham','Topic Saham (heuristic mapping)',sahamName,q.sahams?.[sahamName]?.house)];
 return {q,rows,methods:Object.fromEntries(rows.map(x=>[x.key,x.contact]))};
}
function trace(r,z,live=false){if(!z||z.recordOnly)return null;const lane=z.lanes[z.laneIndex];if(!lane||!z.w)return null;const s=stage(lane.c,z.w,z.level,r.a89),annual=annualEvidence(r,z,lane.c,live);
 const methods={...s.methods,...annual.methods},p=lane.p?.detail??root.AGENT83_SYNCED_EVIDENCE?.evidence(r.a82.evidence,null,lane.c,z.w,z.i.t);
 const v=r.a82?.evidence?.profile?.v?.charts??{},natals=[...new Set([1,...(s.route.vargas??[])])].map(d=>{const q=v[d];if(!q||!Number.isInteger(q.asc))return {d,missing:true};const sign=(q.asc+s.route.cusp-1)%12,lord=lords[sign],lp=q.planets?.[lord];return {d,lord,lordHouse:Number.isInteger(lp)?(lp-q.asc+12)%12+1:null,occupants:G.filter(g=>q.planets?.[g]===sign)};});s.natalVargas=natals;
 const contextual={d1:p?.d1??null,jaimini:p?.jaimini??null,bnn:z.bn??null,varga:p?.divs??null,sbc:lane.p?.sbcState??'unavailable',av:z.av?.source??null};
 return {version:'107.0',s,annual,methods,contextual,lane:lane.label,at:z.i.t,assumed:z.i.assumed};
}
function scan(r,z,opt){
 if(!z||z.recordOnly||!z.w)throw Error('Select a mapped activity and check a date first.');
 const a=M().parse(opt.start),b=M().parse(opt.end)+DAY,depth=opt.depth??z.level,method=opt.method??'progressiveSL',n=M().LEVEL[depth];if(!F(a)||!F(b)||M().date(a)!==opt.start||M().date(b-DAY)!==opt.end||b<=a||!n||!['nlLed','nlLedAnchor','progressiveSL','progressiveAnchor','strict','anchor','each','distributed','distributedAnchor','sameLords'].includes(method))throw Error('Choose a valid GST date range, depth and comparison.');
 const begin=Math.max(a,r.a82.min),end=Math.min(b,r.a82.max);if(end<=begin)throw Error('Range is outside calculated lifetime.');
 const c=z.lanes[z.laneIndex].c,isProgressive=method.startsWith('progressive'),isNL=method.startsWith('nlLed'),parts=C().partitions(r.a82.tree,begin,end),rows=[];let known=0,matched=0,unknown=0,covered=0;
 for(const w of parts){const t=stage(c,w,depth),pass=method==='sameLords'?keys.slice(0,n).every(k=>w[k]===z.w[k]):t?.methods[method]??null,d=w.end-w.start;if(pass===null)unknown+=d;else known+=d;if(pass===true)matched+=d;covered+=d;
  if(pass!==true)continue;const k=keys.slice(0,n).map(k=>w[k]).join('|'),prev=rows.at(-1);if(prev&&prev.key===k&&Math.abs(prev.end-w.start)<1){prev.end=w.end;continue;}rows.push({key:k,start:w.start,end:w.end,lords:keys.slice(0,n).map(k=>w[k]),houses:isNL?(method==='nlLedAnchor'?t?.request?.nla?.covered:t?.request?.nlf?.covered):isProgressive?(method==='progressiveAnchor'?t?.progressiveAnchor?.covered:t?.progressive?.covered):t?.rows[n-1].acc,missing:isNL?(method==='nlLedAnchor'?t?.request?.nla?.missing:t?.request?.nlf?.missing):isProgressive?(method==='progressiveAnchor'?t?.progressiveAnchor?.missing:t?.progressive?.missing):t?.rows[n-1].accMissing});}
 return {depth,method,begin,end,rows,covered,known,matched,unknown,referenceMatch:method==='sameLords'?true:stage(c,z.w,depth)?.methods[method]??null,selected:z.i.t};
}
function summarize(records){const result={};for(const [k,label] of Object.entries(METHODS)){const count=(o)=>{const rs=records.filter(r=>r.outcome===o),vals=rs.map(r=>['105.0','106.0','107.0'].includes(r.reverse?.version)?r.reverse.methods?.[k]:null);return {n:rs.length,known:vals.filter(x=>typeof x==='boolean').length,matched:vals.filter(x=>x===true).length,unknown:vals.filter(x=>typeof x!=='boolean').length};};result[k]={label,event:count('event'),control:count('control')};}return result;}
root.AGENT105_REVERSE=Object.freeze({POLICY,METHODS,stage,capture,yearChart,annualAt,annualEvidence,trace,scan,summarize});
if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT105_REVERSE;
})(typeof window!=='undefined'?window:globalThis);
