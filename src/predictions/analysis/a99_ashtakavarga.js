/* Agent99: raw natal BAV and exact transit lookup. No changes to original KP/SBC rules.
   Node proxy is opt-in and excluded from the classical SAV total. */
(function(root){'use strict';
const AV=()=>root.ASHTAKVARGA,DAY=86400000,OFF=14400000,MAX_DAYS=91,F=Number.isFinite;
const SIGNS=Object.freeze(['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces']);
const G=Object.freeze(['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn']),NODES=Object.freeze(['Rahu','Ketu']),ALL=Object.freeze([...G,...NODES]),CONTR=Object.freeze([...G,'Ascendant']);
const TOTALS=Object.freeze({Sun:48,Moon:49,Mars:39,Mercury:54,Jupiter:56,Venus:52,Saturn:39}),KAKSHA=Object.freeze(['Saturn','Jupiter','Mars','Sun','Venus','Mercury','Moon','Ascendant']);
const contexts=new WeakMap(),sum=a=>a.reduce((n,x)=>n+x,0),norm=n=>((n%360)+360)%360,sign=n=>Math.floor(norm(n)/30),house=(s,a)=>(s-a+12)%12+1;
function compactPositions(raw){return Object.fromEntries(ALL.map(g=>{const p=raw?.[g];return [g,F(p?.sid)?{sid:norm(p.sid),retro:typeof p.retro==='boolean'?p.retro:null,...(F(p.speed)?{speed:p.speed}:{})}:null];}));}
function capture(natal,existing=null){
 const a=AV();if(!a||!F(natal?.asc?.sid)||!G.every(g=>F(natal?.planets?.[g]?.sid)))return {status:'unavailable',reason:'Complete sidereal natal chart required.'};
 const ns=compactPositions(natal.planets),asc=sign(natal.asc.sid),bav=a.computeAllBAV(natal.planets,asc,norm(natal.asc.sid)%30,false),sav=a.computeSAV(bav);
 for(const g of G){const q=bav[g];if(q.total!==TOTALS[g]||q.bindus.length!==12||q.bindus.some((v,i)=>!Number.isInteger(v)||v<0||v>8||q.contributorsBySign[i].length!==v||new Set(q.contributorsBySign[i]).size!==v))return {status:'unavailable',reason:'BAV contributor or fixed-total invariant failed for '+g};}
 if(sum(sav)!==337||sav.some((v,i)=>v!==sum(G.map(g=>bav[g].bindus[i]))))return {status:'unavailable',reason:'SAV invariant failed.'};
 if(existing&&(!Array.isArray(existing.sav)||existing.total!==337||sav.some((v,i)=>v!==existing.sav[i])||G.some(g=>bav[g].bindus.some((v,i)=>v!==existing.bav?.[g]?.[i]))))return {status:'unavailable',reason:'Existing Report Center BAV/SAV values disagree with raw engine.'};
 return {status:'calculated',asc,natal:ns,bav,sav,total:337,confirmedExisting:!!existing};
}
function point(d,t,raw,source){if(!F(t)||d?.status!=='calculated'||!raw)return null;return {at:t,positions:compactPositions(raw),source:source??'Configured sidereal ephemeris'};}
function build({natal,birth,reference,end,transits,existing,provider}){
 const d=capture(natal,existing);if(d.status!=='calculated')return d;
 d.reference=reference;d.end=end;d.ephemeris=birth?.ephem??'Unspecified';d.ayan=birth?.ayan??'Unspecified';d.nodeMode=root.NODE_MODE??null;d.prepared={};
 if(transits){const p=point(d,reference,transits,'Selected report ephemeris');if(p)d.prepared[String(reference)]=p;}
 if(typeof provider==='function')contexts.set(d,{provider,cache:new Map(),nodeMode:d.nodeMode});
 return d;
}
const live=d=>contexts.has(d);
function get(d,t,allowLive=false){
 if(d?.status!=='calculated'||!F(t))return null;const k=String(t),p=d.prepared?.[k];if(p&&p.at===t)return p;
 const c=contexts.get(d);if(!c)return null;if(c.cache.has(k))return c.cache.get(k);
 if(!allowLive||c.nodeMode!==(root.NODE_MODE??null))return null;
 try{const x=c.provider(t),q=point(d,t,x?.positions??x,x?.source??'Configured sidereal ephemeris');if(!q)return null;c.cache.set(k,q);if(c.cache.size>128)c.cache.delete(c.cache.keys().next().value);return q;}catch(_){return null;}
}
// Exact Dubai-local midnight grid. Each observation is independent; not interpolated.
const midnight=t=>Math.floor((t+OFF)/DAY)*DAY-OFF;
function sampleDays(d,start,days,allowLive=false){if(!F(start)||!Number.isInteger(days)||days<1||days>MAX_DAYS)return [];return Array.from({length:days},(_,i)=>{const t=midnight(start)+i*DAY;return {at:t,point:get(d,t,allowLive)};});}
function prepareDaily(d,start,days=MAX_DAYS){const rows=sampleDays(d,start,days,true);for(const x of rows)if(x.point)d.prepared[String(x.at)]=x.point;return {requested:rows.length,known:rows.filter(x=>x.point).length};}
function band(points,g){if(!Number.isInteger(points)||!G.includes(g))return null;const avg=TOTALS[g]/12;return points>=Math.ceil(avg)+1?'high':points<=Math.floor(avg)-1?'low':'typical';}
function cell(d,g,s,proxy=false){if(d?.status!=='calculated'||!Number.isInteger(s)||s<0||s>11||!ALL.includes(g))return null;const canonical=G.includes(g),basis=canonical?g:proxy?'Mars':null,b=basis?d.bav[basis]:null,v=b?.bindus[s]??null;return {g,sign:s,house:house(s,d.asc),sav:d.sav[s],basis,canonical,points:v,average:basis?TOTALS[basis]/12:null,band:basis?band(v,basis):null,givers:b?.contributorsBySign[s]??null};}
function row(d,g,p,proxy=false){
 if(d?.status!=='calculated'||!ALL.includes(g))return null;const n=d.natal[g],tr=p?.positions?.[g],nc=n?cell(d,g,sign(n.sid),proxy):null;
 if(!tr)return {g,natal:nc,transit:null};
 const s=sign(tr.sid),deg=tr.sid%30,k=Math.min(7,Math.floor(deg/3.75)),c=cell(d,g,s,proxy);
 return {g,natal:nc,transit:{...c,sid:tr.sid,degree:deg,retro:tr.retro,kaksha:KAKSHA[k],kakshaIndex:k,kakshaBindu:c.givers?c.givers.includes(KAKSHA[k]):null,kakshaStart:k*3.75,kakshaEnd:(k+1)*3.75,rekha:c.points===null?null:8-c.points}};
}
function rows(d,p,proxy=false){return ALL.map(g=>row(d,g,p,proxy)).filter(Boolean);}
function individual(d,g,p,proxy=false){const r=row(d,g,p,proxy);if(!r)return null;return {...r,total:r.natal?.basis?TOTALS[r.natal.basis]:null,signs:SIGNS.map((s,i)=>({...cell(d,g,i,proxy),name:s,natal:r.natal?.sign===i,transit:r.transit?.sign===i}))};}
root.AGENT99_AV=Object.freeze({G,NODES,ALL,CONTR,SIGNS,TOTALS,KAKSHA,DAY,OFF,MAX_DAYS,capture,compactPositions,point,build,get,live,midnight,sampleDays,prepareDaily,band,cell,row,rows,individual});
if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT99_AV;
})(typeof window!=='undefined'?window:globalThis);
