/* Agent58 frozen diagnostics. All decisions derive from astronomical links, not outcome labels. */
(function(root){
'use strict';
const A=()=>root.AGENT57_UNIFIED,M=()=>root.AGENT56_METHODS,K=()=>root.KUNDLI_REPORT,F=Number.isFinite,DAY=86400000,JD=2440587.5;
const OFFSETS=[-15,-10,-5,-2,-1,0,1,2,5,10,15],RADII=[1,2,5,10,15],G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],LEVELS=['MD','AD','PD'];
const uniq=x=>[...new Set(x)].sort((a,b)=>a-b),valid=x=>Array.isArray(x)&&x.every(h=>Number.isInteger(h)&&h>=1&&h<=12),some=(a,b)=>a.some(h=>b.includes(h)),all=(a,b)=>b.every(h=>a.includes(h)),frac=(a,b)=>b.length?b.filter(h=>a.includes(h)).length/b.length:0,mean=x=>x.length?x.reduce((a,b)=>a+b,0)/x.length:null;
const POLICY=Object.freeze({version:'Agent58.1 frozen component and clock audit',offsets:OFFSETS,radii:RADII,note:'Birth-time perturbations are symmetric discrete scenarios, not probabilities or exhaustive interval bounds. Timing evidence is a symbolic house-link screen. No outcome-driven fitting or automatic production replacement.'});
const NATAL=['CSLAnchor','CSLRequired','CuspStarAnchor','CuspSSLAnchor','CSLStellarAnchor','CSLCleanAnchor','CuspSL_SSLAnchor'];
const TIMING=[...LEVELS.flatMap(l=>[l+'Star',l+'SL',l+'SSL']), 'AllStar','AllSL','AllSSL','StarSLChain','CSL_DashaChain','CSL_DashaSL','CSL_DashaSL_SSL','CSL_DashaClean'];
const GUARD=['CSLAnchor','CuspSSLAnchor','CSL_DashaChain','CSL_DashaSL','CSL_DashaSL_SSL'];
const sourceFields=['star','sub','ssl','direct','starHouses','subHouses','sslHouses','combined','subStar'];
function compact(data,prof,asc){
 if(!data?.cuspLords||data.error||data.warning||data.cuspLords.length!==12||G.some(g=>!prof[g]))return null;
 return {asc:Math.floor(((asc%360+360)%360)/30)+1,cusps:data.cuspLords.map(c=>({house:c.house,sid:c.sid,star:c.nakLord,sub:c.subLord,ssl:c.subSubLord})),planets:Object.fromEntries(G.map(g=>[g,Object.fromEntries(sourceFields.map(k=>[k,prof[g][k]??null]))]))};
}
function wallShift(b,minutes){
 const d=b.date;if(!(d instanceof Date)||!F(+d))throw Error('Invalid birth wall clock');
 const w=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate(),d.getHours(),d.getMinutes(),d.getSeconds(),d.getMilliseconds())+minutes*60000),date=new Date(w.getUTCFullYear(),w.getUTCMonth(),w.getUTCDate(),w.getUTCHours(),w.getUTCMinutes(),w.getUTCSeconds(),w.getUTCMilliseconds());
 if(date.getHours()!==w.getUTCHours()||date.getDate()!==w.getUTCDate())throw Error('Local wall clock normalization');
 return {...b,date};
}
function flatten(tree){return tree.flatMap(m=>m.ads.flatMap(a=>a.pds.map(p=>({start:p.start,end:p.end,md:m.lord,ad:a.lord,pd:p.lord}))));}
function sample(ctx,minutes,{extended=false}={}){
 try{
 if(!ctx?.birth||!F(ctx.at)||ctx.birth.ephem!=='swiss'||!root.sweLoaded||!root.swe)throw Error('Swiss ephemeris required');
 const at=ctx.at+minutes*60000,b=wallShift(ctx.birth,minutes),jd=at/DAY+JD,d=minutes===0?ctx.natal:{asc:root.computeAsc(jd,b.lat,b.lon,b.utcOff,b.ayan,1),planets:root.computeAll(jd,b.ayan,1,'swiss')};
 const cusps=root.KP_PREDICTION_12.getCusps(b);if(!F(cusps?.jd)||Math.abs(cusps.jd-jd)*DAY>2)throw Error('Cusp wall clock JD mismatch');
 const kpData=minutes===0?ctx.kpData:K().kpData(d,b),prof=minutes===0?ctx.profiles:Object.fromEntries(G.map(g=>[g,K().planetKpProfile(g,kpData)])),chart=compact(kpData,prof,d.asc.sid);
 if(!chart)throw Error(kpData?.warning??kpData?.error??'Incomplete KP house links');
 const tree=K().dateTree(at,d.planets.Moon.sid);return {minutes,at,chart,intervals:flatten(tree),...(extended?{tree,natal:d,birth:b}:{})};
 }catch(e){return {minutes,error:e.message,chart:null,intervals:[]};}
}
const samples=ctx=>OFFSETS.map(m=>sample(ctx,m));
function predicate(links,b,mode='any'){return valid(links)?mode==='all'?all(links,b):some(links,b):null;}
const and=x=>x.some(v=>v===null||v===undefined)?null:x.every(v=>v===true);
function clean(v,links,c){return v===true&&valid(links)&&some(links,c)?null:v;}
function natal(chart,e){
 const c=chart?.cusps.find(x=>x.house===e.cusp),p=chart?.planets??{},sl=p[c?.sub]?.combined,ss=p[c?.ssl]?.combined,st=p[c?.star]?.direct,slStar=p[c?.sub]?.starHouses;
 const anchor=predicate(sl,[e.cusp]),ssl=predicate(ss,[e.cusp]),results={CSLAnchor:anchor,CSLRequired:predicate(sl,e.required,'all'),CuspStarAnchor:predicate(st,[e.cusp]),CuspSSLAnchor:ssl,CSLStellarAnchor:predicate(slStar,[e.cusp]),CSLCleanAnchor:clean(anchor,sl,e.competing),CuspSL_SSLAnchor:and([anchor,ssl])};
 return {cusp:c??null,sl:sl??null,ssl:ss??null,stellar:st??null,slStar:slStar??null,results};
}
function period(chart,e,w,n=natal(chart,e)){
 const result={},parts=LEVELS.map(l=>{const g=w[l.toLowerCase()],p=chart?.planets?.[g],links={star:p?.starHouses??null,sl:p?.subHouses??null,ssl:p?.sslHouses??null};
 result[l+'Star']=predicate(links.star,e.core);result[l+'SL']=predicate(links.sl,e.core);result[l+'SSL']=predicate(links.ssl,e.core);
 return {level:l,g,star:p?.star,sub:p?.sub,ssl:p?.ssl,links};});
 const allLinks=parts.flatMap(x=>[x.links.star,x.links.sl]),complete=allLinks.every(valid),chain=complete?uniq(allLinks.flat()):null;
 result.AllStar=and(LEVELS.map(l=>result[l+'Star']));result.AllSL=and(LEVELS.map(l=>result[l+'SL']));result.AllSSL=and(LEVELS.map(l=>result[l+'SSL']));
 result.StarSLChain=complete?all(chain,e.required)&&parts.every(x=>some([...x.links.star,...x.links.sl],e.core)):null;
 result.CSL_DashaChain=and([n.results.CSLAnchor,result.StarSLChain]);
 result.CSL_DashaSL=and([n.results.CSLAnchor,result.AllSL]);
 result.CSL_DashaSL_SSL=and([n.results.CSLAnchor,n.results.CuspSSLAnchor,result.AllSL,result.AllSSL]);
 result.CSL_DashaClean=clean(result.CSL_DashaChain,complete&&valid(n.sl)?uniq([...chain,...n.sl]):null,e.competing);
 const strength=complete&&valid(n.sl)?(.5*frac(n.sl,e.core)+.5*mean(parts.map(x=>frac(uniq([...x.links.star,...x.links.sl]),e.core)))):null;
 return {start:w.start,end:w.end,md:w.md,ad:w.ad,pd:w.pd,chain,parts,result,strength,caution:complete&&valid(n.sl)?frac(uniq([...chain,...n.sl]),e.competing):null};
}
function exposure(periods,win,k){
 const total=win?.end-win?.start;if(!(total>0)||!periods.length)return {prediction:null,coverage:0,support:null};
 let yes=0,no=0,unknown=0,covered=0;
 for(const w of periods){const d=Math.max(0,Math.min(w.end,win.end)-Math.max(w.start,win.start));if(!d)continue;covered+=d;const v=w.result[k];if(v===true)yes+=d;else if(v===false)no+=d;else unknown+=d;}
 unknown+=Math.max(0,total-covered);const epsilon=.01;return {prediction:unknown>epsilon||yes>epsilon&&no>epsilon?null:yes>epsilon?true:no>epsilon?false:null,coverage:Math.min(1,(yes+no)/total),support:Math.min(1,yes/total)};
}
function evaluate(s,e,win,{detail=true}={}){
 const n=natal(s?.chart,e),periods=s?.chart&&win&&!win.error?s.intervals.filter(w=>w.start<win.end&&w.end>win.start).map(w=>period(s.chart,e,{...w,start:Math.max(w.start,win.start),end:Math.min(w.end,win.end)},n)):[];
 const m=Object.fromEntries(NATAL.map(k=>[k,{prediction:n.results[k],kind:'natal-only diagnostic'}]));
 for(const k of TIMING)m[k]={...exposure(periods,win,k),kind:'exact MD/AD/PD interval'};
 const ms=win?.end-win?.start,known=periods.filter(w=>F(w.strength)),duration=known.reduce((a,w)=>a+w.end-w.start,0),strength=ms>0&&Math.abs(duration-ms)<.01?known.reduce((a,w)=>a+w.strength*(w.end-w.start),0)/ms:null,caution=F(strength)?known.reduce((a,w)=>a+w.caution*(w.end-w.start),0)/ms:null;
 return {minutes:s?.minutes,methods:m,strength,caution,natal:detail?n:undefined,periods:detail?periods:undefined,error:s?.error};
}
function consensus(v){return v.length&&v.every(x=>x===true)?true:v.length&&v.every(x=>x===false)?false:null;}
function range(x){const v=x.filter(F);return v.length?{min:Math.min(...v),max:Math.max(...v),known:v.length,total:x.length}:null;}
function compare(samples,e,win,{detail=true}={}){
 const variants=samples.map(s=>evaluate(s,e,win,{detail})),zero=variants.find(x=>x.minutes===0),methods={...zero?.methods},radii={};
 for(const rad of RADII){const vs=variants.filter(x=>Math.abs(x.minutes)<=rad);
  radii[rad]={strength:range(vs.map(x=>x.strength)),caution:range(vs.map(x=>x.caution)),exposure:range(vs.map(x=>x.methods.CSL_DashaChain.support)),promises:Object.fromEntries(NATAL.map(k=>[k,consensus(vs.map(x=>x.methods[k]?.prediction))]))};
  for(const k of GUARD){const z=vs.map(v=>v.methods[k]?.prediction),prediction=consensus(z);methods[k+'@'+rad+'m']={prediction,kind:'clock consensus '+(NATAL.includes(k)?'natal':'interval'),known:z.filter(x=>x!=null).length,total:z.length};}
 }
 return {methods,variants,radii};
}
function signature(p){return valid(p)?JSON.stringify(uniq(p)):null;}
function stable(values){return values.length&&values.every(v=>v!=null)?new Set(values).size===1:null;}
function stability(samples,radius){
 const selected=samples.filter(s=>Math.abs(s.minutes)<=radius),get=(fn)=>stable(selected.map(s=>s.chart?fn(s.chart):null));
 return {cusps:Array.from({length:12},(_,i)=>{
 const c=x=>x.cusps.find(y=>y.house===i+1),links=(x,k)=>signature(x.planets[c(x)?.[k]]?.combined);
 return {house:i+1,star:get(x=>c(x)?.star),sub:get(x=>c(x)?.sub),ssl:get(x=>c(x)?.ssl),slLinks:get(x=>links(x,'sub')),sslLinks:get(x=>links(x,'ssl'))};}),
 planets:G.map(g=>({g,star:get(x=>x.planets[g].star),sub:get(x=>x.planets[g].sub),ssl:get(x=>x.planets[g].ssl),slLinks:get(x=>signature(x.planets[g].subHouses)),sslLinks:get(x=>signature(x.planets[g].sslHouses))})),asc:get(x=>x.asc)};
}
function count(rows,key){let hit=0,miss=0,fp=0,tn=0,abstPos=0,abstNeg=0,unavailable=0,positive=0,negative=0;const chartHits=new Set(),chartSet=new Set();
 for(const r of rows){const p=r.methods?.[key]?.prediction,yes=r.outcome==='occurred';chartSet.add(r.person);if(yes)positive++;else negative++;if(!r.methods?.[key])unavailable++;if(p==null){if(yes)abstPos++;else abstNeg++;}else if(yes){if(p){hit++;chartHits.add(r.person);}else miss++;}else if(p)fp++;else tn++;}
 return {method:key,n:rows.length,positive,negative,hit,miss,fp,tn,abstPos,abstNeg,unavailable,coverage:rows.length?(hit+miss+fp+tn)/rows.length:null,hitRate:positive?hit/positive:null,falsePositiveRate:negative?fp/negative:null,rejectionRate:negative?tn/negative:null,balanced:positive&&negative?(hit/positive+tn/negative)/2:null,conditionalBalanced:hit+miss&&fp+tn?(hit/(hit+miss)+tn/(fp+tn))/2:null,chartHits:chartHits.size,charts:chartSet.size};
}
function rankings(rows){
 const ks=[...new Set(rows.flatMap(r=>Object.keys(r.methods??{})))],m=ks.map(k=>({...count(rows,k),kind:rows.find(r=>r.methods?.[k])?.methods[k].kind??'unknown'}));
 return m.sort((a,b)=>(b.balanced??-1)-(a.balanced??-1)||(b.coverage??-1)-(a.coverage??-1)||a.method.localeCompare(b.method));
}
function stabilityStats(profiles){const ps=profiles.filter(p=>p.status==='calculated');return Object.fromEntries(RADII.map(rad=>{
 const sum=(l,k)=>({stable:l.filter(x=>x[k]===true).length,changed:l.filter(x=>x[k]===false).length,unknown:l.filter(x=>x[k]==null).length,total:l.length});
 const cs=ps.flatMap(p=>p.stability[rad].cusps),gs=ps.flatMap(p=>p.stability[rad].planets);return [rad,{cusps:Object.fromEntries(['star','sub','ssl','slLinks','sslLinks'].map(k=>[k,sum(cs,k)])),planets:Object.fromEntries(['star','sub','ssl','slLinks','sslLinks'].map(k=>[k,sum(gs,k)]))}];}));}
async function run(registry,legacy56,legacy57,{onProgress=()=>{}}={}){
 const profiles=[],rows=[];
 for(const p of registry){
  const old=legacy56.profiles.find(x=>x.id===p.id),ctx=old?.status==='calculated'?root.CASE_VALIDATION.cast(p):null,ss=ctx&&!ctx.error?samples(ctx):[],base=ss.find(x=>x.minutes===0),status=base?.chart?'calculated':'date-only';
  const out={id:p.id,name:p.name,field:p.field,birth:p.birth,cohort:p.cohort,status,reason:status==='calculated'?null:base?.error??ctx?.error??old?.reason??p.birth.note,variants:ss.map(({intervals,...s})=>s),stability:status==='calculated'?Object.fromEntries(RADII.map(r=>[r,stability(ss,r)])):null};
  profiles.push(out);
  for(const r of legacy56.rows.filter(r=>r.person===p.id)){const old57=legacy57.rows.find(x=>x.person===p.id&&x.id===r.id),e=A().catalog[r.subtype],m={...r.methods,...old57?.methods},rec={id:r.id,person:r.person,cohort:p.cohort,subtype:r.subtype,house:r.house,date:r.date,precision:r.precision,label:r.label,outcome:r.outcome,source:r.source,controlScope:r.controlScope,status:r.status==='calculated'&&status==='calculated'?'calculated':'date-only',window:r.window};
   const comparison=rec.status==='calculated'&&e&&r.window?compare(ss,e,r.window):null;rows.push({...rec,methods:{...m,...comparison?.methods},variants:comparison?.variants??[],radii:comparison?.radii??{}});
  }
  onProgress(profiles.length,registry.length);
 }
 const timed=rows.filter(r=>r.status==='calculated'),newRows=timed.filter(r=>r.cohort==='Agent58 new retrospective');
 return {version:POLICY.version,policy:POLICY,profiles,rows,rankings:rankings(timed),newRankings:rankings(newRows),oldRankings:rankings(timed.filter(r=>r.cohort!=='Agent58 new retrospective')),stability:stabilityStats(profiles),note:'Rank by balanced observed match (abstentions penalized in both classes), only where both classes exist. All controls are scoped documented non-wins. Natal-only, sampled, proxy and interval screens are explicitly labelled; no probability, causal inference or automatic selection. New cases are disjoint persons but retrospective.'};
}
function yearBands(ss,e,years=120,radius=5){
 const base=ss.find(s=>s.minutes===0),at=base?.at;if(!F(at))return [];const selected=ss.filter(s=>Math.abs(s.minutes)<=radius),end=at+years*365.25*DAY,rows=[];
 for(let age=0;age<years;age++){const start=at+age*365.25*DAY,win={start,end:Math.min(end,start+365.25*DAY)},v=selected.map(s=>evaluate(s,e,win,{detail:false})),n=v.find(x=>x.minutes===0);
 const full=k=>range(v.map(x=>x.methods[k].coverage>=1-1e-9?x.methods[k].support:null));
 rows.push({age,start,end:win.end,strength:range(v.map(x=>x.strength)),caution:range(v.map(x=>x.caution)),exposure:full('CSL_DashaChain'),adSL:full('ADSL'),adSSL:full('ADSSL'),mdSL:full('MDSL'),mdSSL:full('MDSSL'),pdSL:full('PDSL'),pdSSL:full('PDSSL'),base:n?.strength??null,consensus:consensus(v.map(x=>x.methods.CSL_DashaChain.prediction))});}
 return rows;
}
function csv(a){const q=x=>'"'+String(x??'').replace(/^[=+@-]/,m=>"'"+m).replace(/"/g,'""')+'"',keys=[...new Set(a.rows.flatMap(r=>Object.keys(r.methods)))],txt=x=>x===true?'supportive':x===false?'not supportive':'abstained';
 return [['Person','Cohort','Event','House','Date','Outcome','Status','Observation source','Control scope',...keys].map(q).join(','),...a.rows.map(r=>[a.profiles.find(p=>p.id===r.person)?.name,r.cohort,r.label,r.house,r.date,r.outcome,r.status,r.source?.url,r.controlScope,...keys.map(k=>r.methods[k]?txt(r.methods[k].prediction):'unavailable')].map(q).join(','))].join('\r\n')+'\r\n';}
root.AGENT58_CALIBRATION=Object.freeze({OFFSETS,RADII,G,NATAL,TIMING,GUARD,POLICY,compact,flatten,sample,samples,natal,period,exposure,evaluate,compare,consensus,range,stability,stabilityStats,count,rankings,run,yearBands,csv});if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT58_CALIBRATION;
})(typeof window!=='undefined'?window:globalThis);
