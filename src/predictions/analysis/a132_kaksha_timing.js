/* Agent132: independent BAV / Kaksha filter comparison. Research, not event probabilities. */
(function(root){'use strict';
const AV=()=>root.AGENT99_AV,T=()=>root.AGENT128_TRANSITS,O=()=>root.AGENT127_OPTIMIZER,A=()=>root.AGENT111_CALIBRATION,C=()=>root.AGENT82_EVENT_CASCADE,F=Number.isFinite,DAY=86400000,OFF=14400000;
const tri=x=>typeof x==='boolean'?x:null,all=a=>a.includes(false)?false:a.length&&a.every(x=>x===true)?true:null,any=a=>a.includes(true)?true:a.length&&a.every(x=>x===false)?false:null;
const PRECISE={
 karakaBav:'Event karaka BAV ≥5',karakaKaksha:'Event karaka BAV ≥5 + donating Kaksha',
 jsOneBav:'Same D1 anchor Jupiter/Saturn + at least one BAV ≥5',jsBothBav:'Same D1 anchor Jupiter/Saturn + both BAV ≥5',
 jsBothKaksha:'Same D1 anchor Jupiter/Saturn + both BAV ≥5 and both Kakshas donating',
 jsKaraka:'Same D1 anchor Jupiter/Saturn + event karaka BAV ≥5 and donating Kaksha'
};
const RECIPES={
 kp:{label:'KP cumulative chain (baseline)',terms:['kp']},bnn:{label:'BNN only',terms:['bnn']},av:{label:'Event karaka BAV alone',terms:['karakaBav']},avK:{label:'Event karaka BAV + Kaksha',terms:['karakaKaksha']},bnnAV:{label:'BNN + event karaka BAV',terms:['bnn','karakaBav']},bnnAVGochar:{label:'BNN + event karaka BAV + Gochar',terms:['bnn','karakaBav','gochar']},gochar:{label:'Gochar double (v2)',terms:['gochar']},varga:{label:'Divisional transit (existing)',terms:['varga']},js:{label:'Same-anchor Jupiter/Saturn',terms:['js']},jsOne:{label:'Same anchor + one high BAV',terms:['jsOneBav']},jsBoth:{label:'Same anchor + both high BAV',terms:['jsBothBav']},jsBothK:{label:'Same anchor + both high BAV and Kaksha',terms:['jsBothKaksha']},kpAV:{label:'KP + event karaka BAV',terms:['kp','karakaBav']},kpAVK:{label:'KP + event karaka BAV + Kaksha',terms:['kp','karakaKaksha']},kpJS:{label:'KP + same-anchor Jupiter/Saturn',terms:['kp','js']},kpJSOne:{label:'KP + same anchor + one high BAV',terms:['kp','jsOneBav']},kpJSBoth:{label:'KP + same anchor + both high BAV',terms:['kp','jsBothBav']},kpJSK:{label:'KP + same anchor + both high BAV and Kaksha',terms:['kp','jsBothKaksha']},kpJSAVK:{label:'KP + same anchor + event karaka BAV/Kaksha',terms:['kp','jsKaraka']}
};
const POLICY='Fixed comparison, no fitting. KP chosen layer and depth remain independent; 5 bindus is a common illustrative threshold, not a validated cutoff. Same-anchor means both Jupiter and Saturn contact the identical D1 focal-house sign or its natal lord sign. Only own-planet BAV is used; no nodes or SAV substitution. First karaka in the existing Agent128 event-specific profile is used. A donating Kaksha is a separate filter, never a production veto. Observations at GST noon are not continuous intervals. Missing exact data remains unknown.';
function profile(id){const cfg=T()?.profile(id),g=cfg?.karaka?.[0];return cfg&&AV()?.G.includes(g)?{...cfg,primaryKaraka:g}:null;}
function read(r,p,t,g,tracked){const exact=p?.at===t&&tracked.includes(g)?p:null,q=exact?AV()?.row(r.a99,g,exact,false)?.transit:null;
 return {g,points:Number.isInteger(q?.points)?q.points:null,sign:q?.sign??null,degree:q?.degree??null,kaksha:q?.kaksha??null,donor:tri(q?.kakshaBindu),sav:q?.sav??null,high:Number.isInteger(q?.points)?q.points>=5:null};
}
function transit(r,cfg,t,p,tracked=['Jupiter','Saturn',cfg?.primaryKaraka].filter(Boolean),opt={}){
 const empty=Object.fromEntries([...Object.keys(PRECISE),'js'].map(k=>[k,null]));
 if(!cfg||!F(t)||p?.at!==t||r?.a99?.status!=='calculated')return {flags:empty,rows:[],anchors:[],source:null};
 const rows=[...new Set(['Jupiter','Saturn',cfg.primaryKaraka])].map(g=>read(r,p,t,g,tracked)),[j,s]=rows,ka=rows.find(x=>x.g===cfg.primaryKaraka);
 const evidence=T().evaluate(r,cfg,t,p,{tracked,nodeMode:opt.nodeMode??'occupancy',orb:opt.orb??3}),js=tri(evidence?.flags?.js),kh=all([ka.high,ka.donor]),one=any([j.high,s.high]),both=all([j.high,s.high]);
 return {flags:{js,karakaBav:ka.high,karakaKaksha:kh,jsOneBav:all([js,one]),jsBothBav:all([js,both]),jsBothKaksha:all([js,both,j.donor,s.donor]),jsKaraka:all([js,kh])},rows,anchors:evidence?.anchorRows??[],source:p.source??null};
}
function precise(ctx,t,p){const z=transit(ctx.r,profile(ctx.item.id),t,p,ctx.tracked,ctx);return Object.fromEntries(Object.keys(PRECISE).map(k=>['e132_'+k,z.flags[k]]));}
function observe(r,item,t,p,{layer='SL',depth='SD',live=false}={}){
 const cfg=profile(item?.id);if(!cfg||!['SL','NL','SSL'].includes(layer)||!['MD','AD','PD','SD'].includes(depth)||!O()?.context(r,item)||!F(t))return null;
 const w=C().active(r.a82.tree,t),chain=w?A().chain(item.lane.c,w,depth,layer):null,md=w?A().chain(item.lane.c,w,'MD',layer):null;
 const exact=p?.at===t?p:null,o=O().observe(r,item,t,exact,live),z=transit(r,cfg,t,exact);
 return {t,flags:{kp:tri(chain?.match),bnn:tri(o?.flags?.bnn),gochar:tri(o?.flags?.gochar),varga:tri(o?.flags?.varga),...z.flags},rows:z.rows,anchors:z.anchors,source:z.source,production:tri(o?.production),md:tri(md?.match),core:chain?.covered??null,missing:chain?.missing??null,lords:w?['md','ad','pd','sd'].map(k=>w[k]):[]};
}
function match(x,id){const r=RECIPES[id];if(!r)throw Error('Unknown recipe');return all(r.terms.map(k=>tri(x?.flags?.[k])));}
function tally(rows,id){const q=rows.map(x=>match(x,id));return {n:q.length,met:q.filter(x=>x===true).length,notMet:q.filter(x=>x===false).length,unknown:q.filter(x=>x===null).length};}
function paired(rows,id,base='kp'){const b=rows.map(x=>[match(x,base),match(x,id)]);return {n:b.length,retained:b.filter(x=>x[0]===true&&x[1]===true).length,excluded:b.filter(x=>x[0]===true&&x[1]===false).length,unknown:b.filter(x=>x[0]===true&&x[1]===null).length,added:b.filter(x=>x[0]===false&&x[1]===true).length,baseMet:b.filter(x=>x[0]===true).length,baseUnknown:b.filter(x=>x[0]===null).length};}
function compare(rows){return Object.fromEntries(Object.keys(RECIPES).map(k=>[k,{...paired(rows,k),...tally(rows,k),kpUnknown:paired(rows,k).unknown}]));}
const noon=t=>Math.floor((t+OFF)/DAY)*DAY-OFF+DAY/2;
async function scan(r,item,a,b,{layer='SL',depth='SD',live=false,provider=null,cancel=()=>false,progress=()=>{}}={}){
 if(!profile(item?.id)||!O()?.context(r,item)||!F(a)||!F(b)||b<=a||b-a>366*DAY||!['SL','NL','SSL'].includes(layer)||!['MD','AD','PD','SD'].includes(depth))throw Error('Select a mapped activity, valid Dasha level and up to 366 days.');
 const get=provider??(t=>A().pointAt(r,t,live)),rows=[];for(let t=noon(a)<a?noon(a)+DAY:noon(a);t<b;t+=DAY){if(cancel())throw Error('Scan stopped');let p=null;try{p=await get(t);}catch(_){}const x=observe(r,item,t,p,{layer,depth,live});if(x)rows.push(x);if(rows.length%8===0){progress(rows.length);await new Promise(r=>setTimeout(r,0));}}
 return {start:a,end:b,route:item.id,layer,depth,karaka:profile(item.id).primaryKaraka,rows,summary:compare(rows),policy:POLICY};
}
function runs(rows,id){const out=[];for(const x of rows){const state=match(x,id),p=out.at(-1);if(p&&p.state===state&&x.t-p.end===DAY){p.end=x.t;p.n++;}else out.push({start:x.t,end:x.t,n:1,state});}return out;}
const date=t=>new Date(t+OFF).toISOString().slice(0,10);
function handoff(x,z){const t=x?.t;if(!F(t))return null;return {route:z.route,start:date(t-DAY),end:date(t+2*DAY),layer:z.layer,depth:z.depth,agent132:true};}
function csv(z){const q=x=>'"'+String(x??'Unknown').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';return [['GST noon','Dasha MD AD PD SD','MD eligibility','Core covered','Core missing','Source',...Object.keys(RECIPES),...['Jupiter','Saturn',z.karaka].flatMap(g=>[g+' BAV',g+' Kaksha',g+' donor'])],...z.rows.map(x=>[date(x.t),x.lords.join('/'),x.md,x.core?.join(','),x.missing?.join(','),x.source,...Object.keys(RECIPES).map(k=>match(x,k)),...['Jupiter','Saturn',z.karaka].flatMap(g=>{const y=x.rows.find(p=>p.g===g);return [y?.points,y?.kaksha,y?.donor];})])].map(xs=>xs.map(q).join(',')).join('\r\n');}
root.AGENT132_TIMING=Object.freeze({PRECISE,RECIPES,POLICY,profile,transit,precise,observe,match,tally,paired,compare,scan,runs,handoff,csv});if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT132_TIMING;
})(typeof window!=='undefined'?window:globalThis);
