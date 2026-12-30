/* Agent133: fixed research diagnostics. No production changes, no occurrence probabilities. */
(function(root){'use strict';
const A=()=>root.AGENT111_CALIBRATION,S=()=>root.AGENT110_SCORE,Q=()=>root.AGENT129_TIMING,O=()=>root.AGENT127_OPTIMIZER,T=()=>root.AGENT128_TRANSITS,Z=()=>root.AGENT132_TIMING,DAY=86400000,OFF=14400000,F=Number.isFinite;
const LEVELS=['MD','AD','PD','SD'],LAYERS=['SL','NL','SSL'],NATAL=['CSL','NL','SL','SSL'];
const tri=x=>typeof x==='boolean'?x:null,all=(...a)=>a.includes(false)?false:a.every(x=>x===true)?true:null,any=a=>a.includes(true)?true:a.length&&a.every(x=>x===false)?false:null;
const METHODS=Object.freeze({production:'Original production gate',...Object.fromEntries(LAYERS.flatMap(l=>LEVELS.map(d=>[l+d,l+' '+d+(d==='MD'?' · eligibility':' · cumulative core')]))),SLAnchor:'SL MD eligible + cusp anchor and ≥2 distinct core houses by SD',SLAny2:'SL MD eligible + ≥2 distinct core houses by SD',SLFullAnchorNatal:'SL full SD + natal CSL cusp anchor',SLFullAnyNatal:'SL full SD + any natal CSL core',SLFullNoOpposition:'SL full SD + no explicit competing house'});
const TRANSITS=Object.freeze({jupiter:'Jupiter focal contact',saturn:'Saturn focal contact',eitherSlow:'Jupiter OR Saturn',js:'Same-anchor Jupiter AND Saturn',karaka:'Slow graha aspect to event karaka',vJ:'Jupiter primary varga',vS:'Saturn primary varga',primary:'Either primary varga contact',bnn:'BNN natal chain + slow contact',av:'Primary karaka BAV ≥5',avK:'Primary karaka BAV ≥5 + donating Kaksha',mudda:'Annual Mudda contact'});
const POLICY='Retrospective diagnosis only. All alternatives are fixed before the replay; chosen core remains unchanged, MD needs at least one core house in its selected layer. Full-core production stays in force. Relaxed rules are separate experiments, not recommendations. Calendar-day exposure is exact Dasha interval duration; transit/annual indicators are single specified samples. Nearby dates are not general event-free controls. No fitted weights or occurrence probabilities.';
function context(r,item){if(!O()?.context(r,item)||item?.e?.historicalOnly||item?.lane?.c?.recordOnly)return null;const c=item.lane.c,p=S().policy(c),n=S().natal(c,p);return p&&n?{r,item,c,p,n}:null;}
function describe(ctx,w){
 const flags=Object.fromEntries(Object.keys(METHODS).map(k=>[k,null]));const n=ctx.n,p=ctx.p;
 const natal=NATAL.map(k=>({layer:k,lord:n.lords[k],houses:n.sets[k],covered:n.layers[k]?.core,missing:n.layers[k]?.missing,competing:p.direction?n.layers[k]?.negative:null,net:p.direction?n.layers[k]?.net:null}));
 if(!w)return {flags,natal,chains:{},blocker:n.full===false?'Natal full CSL': 'Dasha unavailable',lords:[]};
 const chains=Object.fromEntries(LAYERS.map(l=>[l,Object.fromEntries(LEVELS.map(d=>[d,A().chain(ctx.c,w,d,l)]))]));
 for(const l of LAYERS)for(const d of LEVELS)flags[l+d]=tri(chains[l][d]?.match);
 const s=chains.SL.SD,z=S().evaluate(ctx.c,w,'SD',p,n),known=F(s?.activation),atLeast2=known?s.covered.length>=2:null,anchor=p.core.includes(ctx.c.route.cusp)?known?s.covered.includes(ctx.c.route.cusp):null:null;
 flags.production=tri(z?.production);
 flags.SLAnchor=all(tri(s?.md),atLeast2,anchor);
 flags.SLAny2=all(tri(s?.md),atLeast2);
 flags.SLFullAnchorNatal=all(tri(s?.match),tri(n.anchor));flags.SLFullAnyNatal=all(tri(s?.match),tri(n.anyCore));
 flags.SLFullNoOpposition=all(tri(s?.match),p.direction&&s?.resultant?.known?s.resultant.negative.length===0:null);
 const blocker=n.full===false?'Natal full CSL':n.full!==true?'Natal CSL unknown':s?.md===false?'MD lacks core':s?.md!==true?'MD unknown':s?.match===false?'Incomplete AD/PD/SD core':s?.match!==true?'Dasha evidence unknown':'None';
 return {flags,natal,chains,blocker,lords:LEVELS.map(d=>w[d.toLowerCase()])};
}
function sample(ctx,t,point,live=false){
 const empty=Object.fromEntries(Object.keys(TRANSITS).map(k=>[k,null]));
 if(point?.at!==t)return {flags:empty,source:null};
 const cfg=T()?.profile(ctx.item.id),tracked=cfg?[...new Set([...T().recommended(ctx.item.id),...cfg.karaka])]:[],g=cfg?T().evaluate(ctx.r,cfg,t,point,{tracked}):null;
 const az=Z()?.profile(ctx.item.id),z=az?Z().transit(ctx.r,az,t,point):null,o=O().observe(ctx.r,ctx.item,t,point,live);
 return {flags:{...empty,jupiter:tri(g?.flags.jupiter),saturn:tri(g?.flags.saturn),eitherSlow:any([tri(g?.flags.jupiter),tri(g?.flags.saturn)]),js:tri(g?.flags.js),karaka:tri(g?.flags.karaka),vJ:any((g?.vRows??[]).map(x=>tri(x.Jupiter))),vS:any((g?.vRows??[]).map(x=>tri(x.Saturn))),primary:tri(g?.flags.primary),bnn:tri(o?.flags.bnn),av:tri(z?.flags.karakaBav),avK:tri(z?.flags.karakaKaksha),mudda:tri(o?.flags.mudda)},source:point.source??null,anchors:g?.anchorRows??[],varga:cfg?.d??null,karakas:cfg?.karaka??[],karakaRows:g?.karakaRows??[]};
}
function day(ctx,a,b,t=(a+b)/2,point=null,live=false){
 if(!F(a)||!F(b)||!F(t)||a>=b||t<a||t>=b||b-a>26*3600000)throw Error('Specify one calendar day and a sample inside it.');
 const parts=Q().partitions(ctx.r,a,b).map(x=>({start:x.start,end:x.end,...describe(ctx,x.w)}));
 const stats=Object.fromEntries(Object.keys(METHODS).map(k=>{let met=0,unknown=0,notMet=0;for(const q of parts){const d=q.end-q.start,v=q.flags[k];if(v===true)met+=d;else if(v===false)notMet+=d;else unknown+=d;}return [k,{met,unknown,notMet,any:met>0?true:unknown>0?null:false,noon:tri(parts.find(x=>t>=x.start&&t<x.end)?.flags[k])}];}));
 return {a,b,t,stats,parts,transit:sample(ctx,t,point,live)};
}
function summarize(rows){return Object.fromEntries(Object.keys(METHODS).map(k=>{let met=0,unknown=0,notMet=0,hits=0,misses=0,unknownDays=0,noon=0;for(const x of rows){const s=x.stats[k];met+=s.met;unknown+=s.unknown;notMet+=s.notMet;if(s.any===true)hits++;else if(s.any===false)misses++;else unknownDays++;if(s.noon===true)noon++;}return [k,{n:rows.length,hits,misses,unknownDays,noon,met,unknown,notMet,exposure:met+notMet?met/(met+notMet):null}];}));}
function uniformBaseline(records){const out={};for(const k of Object.keys(METHODS)){let n=0,actual=0,expected=0;for(const rec of records){const hit=rec.rows.find(x=>x.state==='record'),comparison=rec.rows.filter(x=>x.state==='instance-control'||x.state==='unverified');if(!hit||!comparison.length||hit.stats[k].any===null||comparison.some(x=>x.stats[k].any===null))continue;n++;actual+=Number(hit.stats[k].any);expected+=comparison.filter(x=>x.stats[k].any===true).length/comparison.length;}out[k]={paired:n,actual,expected};}return out;}
function transitSummary(rows){return Object.fromEntries(Object.keys(TRANSITS).map(k=>{const v=rows.map(x=>x.transit.flags[k]);return [k,{n:v.length,hits:v.filter(x=>x===true).length,unknown:v.filter(x=>x===null).length}];}));}
async function scan(r,item,a,b,{live=false,provider=null,cancel=()=>false,progress=()=>{}}={}){
 const ctx=context(r,item);if(!ctx||!F(a)||!F(b)||b<=a||b-a>366*DAY||(a+OFF)%DAY!==0||(b+OFF)%DAY!==0)throw Error('Select an ordinary mapped activity and up to 366 complete GST days.');
 const rows=[],get=provider??(t=>A().pointAt(r,t,live));for(let d=a;d<b;d+=DAY){if(cancel())throw Error('Scan stopped');const t=d+DAY/2,point=await get(t);if(cancel())throw Error('Scan stopped');rows.push(day(ctx,d,d+DAY,t,point,live));if(rows.length%4===0){progress(rows.length);await new Promise(ok=>setTimeout(ok,0));}}
 return {route:item.id,label:item.label,core:ctx.p.core,natal:describe(ctx,null).natal,rows,summary:summarize(rows),transits:transitSummary(rows)};
}
function csv(z){const q=x=>'"'+String(x??'Unknown').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';return [['GST date','UTC sample','Route','Method','Any time on date','Noon','Matched hours','Unknown hours','Not met hours'],...z.rows.flatMap(r=>Object.entries(r.stats).map(([k,s])=>[new Date(r.a+OFF).toISOString().slice(0,10),new Date(r.t).toISOString(),z.route,k,s.any,s.noon,s.met/3600000,s.unknown/3600000,s.notMet/3600000]))].map(r=>r.map(q).join(',')).join('\r\n');}
root.AGENT133_DIAGNOSIS=Object.freeze({METHODS,TRANSITS,POLICY,context,describe,sample,day,summarize,uniformBaseline,transitSummary,scan,csv});if(typeof module!=='undefined')module.exports=root.AGENT133_DIAGNOSIS;
})(typeof window!=='undefined'?window:globalThis);
