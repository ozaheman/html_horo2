/* Agent128: explicit event geometry; experimental timing screens, not outcome forecasts. */
(function(root){'use strict';
const G=()=>root.AGENT124_GOCHAR,V=()=>root.AGENT56_VARGAS,P=()=>root.AGENT125_PRECISE,F=Number.isFinite,DAY=86400000,SLOW=['Jupiter','Saturn','Rahu','Ketu'],mod=x=>((x%12)+12)%12;
const RULES=Object.freeze({jupiter:'Jupiter → focal house or focal lord',saturn:'Saturn → focal house or focal lord',rahu:'Rahu → focal house or focal lord',ketu:'Ketu → focal house or focal lord',js:'Jupiter + Saturn on same D1 anchor',jNode:'Jupiter + node axis on same D1 anchor',sNode:'Saturn + node axis on same D1 anchor',triple:'Jupiter + Saturn + node axis on same D1 anchor',trigger:'Event-specific transit trigger to secondary house',karaka:'Slow graha degree-aspect to natal event karaka',primary:'Relevant varga: Jupiter or Saturn occupies focal/lord sign',secondary:'Relevant varga: event trigger occupies secondary house',jsVarga:'Jupiter + Saturn D1 and relevant varga',jsTrigger:'Jupiter + Saturn D1 and event trigger',jsVargaTrigger:'Jupiter + Saturn D1, relevant varga and trigger'});
// Event profiles are fixed hypotheses, not claims of canonical uniform house combinations.
const profiles={
 marriage:{name:'Marriage',d:9,h:7,secondary:[2,11],vh:[7],vs:[2,11],karaka:['Venus','Jupiter'],trigger:['Venus']},
 property_purchase:{name:'Property purchase',d:4,h:4,secondary:[11,12],vh:[4],vs:[11],karaka:['Mars','Saturn'],trigger:['Mars']},
 property_registration:{name:'Property registration',d:4,h:4,secondary:[3,9,11],vh:[4],vs:[3,11],karaka:['Mars','Mercury'],trigger:['Mercury']},
 property_possession:{name:'Property possession',d:4,h:4,secondary:[9,11],vh:[4],vs:[9,11],karaka:['Mars','Moon'],trigger:['Moon']},
 property_booking:{name:'Property booking',d:4,h:4,secondary:[3,11,12],vh:[4],vs:[3,11],karaka:['Mars','Mercury'],trigger:['Mercury']},
 office_buy:{name:'Office purchase',d:4,h:4,secondary:[7,10,11],vh:[4],vs:[7,10],karaka:['Mars','Saturn'],trigger:['Mars','Mercury']},
 office_rent:{name:'Office lease',d:4,h:4,secondary:[3,9,10],vh:[4],vs:[3,10],karaka:['Mercury','Saturn'],trigger:['Mercury']},
 home_rent:{name:'Home lease',d:4,h:4,secondary:[3,9,11],vh:[4],vs:[3,11],karaka:['Moon','Mercury'],trigger:['Mercury']},
 new_vehicle:{name:'Vehicle purchase',d:16,h:4,secondary:[9,11,12],vh:[4],vs:[9,11],karaka:['Venus','Mars'],trigger:['Venus']},
 employment:{name:'Employment',d:10,h:10,secondary:[2,6,11],vh:[10],vs:[6,11],karaka:['Saturn','Mercury'],trigger:['Mercury']},
 job_change:{name:'Job change',d:10,h:10,secondary:[3,6,11],vh:[10],vs:[3,6],karaka:['Saturn','Mercury'],trigger:['Mercury']},
 promotion:{name:'Promotion',d:10,h:10,secondary:[2,6,11],vh:[10],vs:[2,11],karaka:['Sun','Jupiter'],trigger:['Sun']},
 appointment:{name:'Appointment',d:10,h:10,secondary:[2,6,11],vh:[10],vs:[6,11],karaka:['Sun','Saturn'],trigger:['Sun']},
 career_entry:{name:'Career entry',d:10,h:10,secondary:[2,6,11],vh:[10],vs:[6,11],karaka:['Saturn','Mercury'],trigger:['Mercury']},
 business_launch:{name:'Business launch',d:10,h:7,secondary:[2,10,11],vh:[7,10],vs:[2,11],karaka:['Mercury','Saturn'],trigger:['Mercury']},
 product_launch:{name:'Product launch',d:10,h:10,secondary:[3,5,11],vh:[10],vs:[3,11],karaka:['Mercury','Sun'],trigger:['Mercury']},
 business_expansion:{name:'Business expansion',d:10,h:10,secondary:[2,7,11],vh:[10],vs:[7,11],karaka:['Jupiter','Mercury'],trigger:['Mercury']},
 business_contract:{name:'Business contract',d:10,h:7,secondary:[3,10,11],vh:[7,10],vs:[3,11],karaka:['Mercury','Jupiter'],trigger:['Mercury']},
 new_partner:{name:'Business partnership',d:10,h:7,secondary:[2,10,11],vh:[7],vs:[10,11],karaka:['Mercury','Venus'],trigger:['Mercury']},
 project_award:{name:'Project award',d:10,h:10,secondary:[3,7,11],vh:[10],vs:[3,11],karaka:['Mercury','Jupiter'],trigger:['Mercury']},
 income_contract:{name:'Income contract',d:10,h:10,secondary:[2,3,11],vh:[10],vs:[2,11],karaka:['Mercury','Jupiter'],trigger:['Mercury']},
 earned_income:{name:'Earned income',d:10,h:10,secondary:[2,6,11],vh:[10],vs:[2,11],karaka:['Saturn','Mercury'],trigger:['Mercury']}
};
const child={name:'Recorded childbirth (historical only)',d:7,h:5,secondary:[2,11],vh:[5],vs:[2,11],karaka:['Jupiter'],trigger:['Moon']};
const profile=id=>Object.hasOwn(profiles,id)?profiles[id]:null;
const tri=x=>typeof x==='boolean'?x:null,all=a=>a.includes(false)?false:a.length&&a.every(x=>x===true)?true:null,any=a=>a.includes(true)?true:a.length&&a.every(x=>x===false)?false:null;
const numSign=x=>Number.isInteger(x)&&x>=0&&x<12?x:null;
const own=(g,p)=>p?.[g],valid=p=>F(p?.sid);
function recommended(id){const x=profile(id);return x?[...new Set([...SLOW,...x.trigger])]:[];}
function vargaChart(r,d){return r?.a82?.evidence?.profile?.v?.charts?.[d]??null;}
function anchors(a,h,natal){const focal=Number.isInteger(a)?mod(a+h-1):null,lord=focal===null?null:G().LORDS[focal],lp=lord?natal?.[lord]:null,ls=valid(lp)?G().sign(lp.sid):null;return [{label:'H'+h,sign:focal},{label:'Natal '+(lord??'unknown')+' (H'+h+' lord)',sign:ls}];}
function vargaAnchors(v,hs){return hs.flatMap(h=>{const s=Number.isInteger(v?.asc)?mod(v.asc+h-1):null,lord=s===null?null:G().LORDS[s],p=lord?v.planets?.[lord]:null;return [{label:'H'+h,sign:s},{label:'Natal '+(lord??'unknown')+' (H'+h+' lord)',sign:numSign(typeof p==='object'?p?.sign:p)}];});}
function evaluate(r,cfg,t,p,{tracked=SLOW.concat(cfg?.trigger??[]),nodeMode='occupancy',orb=3}={}){
 if(!cfg||!r?.a99||!F(t))return null;
 const n=r.a99.natal??{},a=r.a99.asc,pos=p?.at===t?p.positions??{}:{},available=g=>tracked.includes(g)?pos[g]:null,as=anchors(a,cfg.h,n),v=vargaChart(r,cfg.d),va=vargaAnchors(v,cfg.vh),secondary=cfg.secondary.map(h=>({label:'H'+h,sign:Number.isInteger(a)?mod(a+h-1):null})),vs=cfg.vs.map(h=>({label:'H'+h,sign:Number.isInteger(v?.asc)?mod(v.asc+h-1):null}));
 const contact=(g,x)=>{const z=G().rel(g,available(g),x.sign,nodeMode);return z===null?null:!!z;},project=(g,x)=>{const z=available(g);if(!valid(z)||x.sign===null)return null;const q=V()?.segment(z.sid,cfg.d);return q?numSign(q.sign)===x.sign:null;};
 const anchorRows=as.map(x=>{const hits=Object.fromEntries(SLOW.map(g=>[g,contact(g,x)])),node=any([hits.Rahu,hits.Ketu]);return {...x,hits,node,js:all([hits.Jupiter,hits.Saturn]),jNode:all([hits.Jupiter,node]),sNode:all([hits.Saturn,node]),triple:all([hits.Jupiter,hits.Saturn,node])};});
 const triggerRows=cfg.trigger.map(g=>({g,d1:secondary.map(x=>({...x,met:contact(g,x)})),varga:vs.map(x=>({...x,met:project(g,x)}))}));
 const vRows=va.map(x=>({...x,Jupiter:project('Jupiter',x),Saturn:project('Saturn',x)}));
 const karakaRows=SLOW.flatMap(g=>cfg.karaka.map(k=>({g,k,...(P()?.aspect(g,available(g),n[k],{nodeMode,orb})??{met:null,orb:null,offset:null})})));
 const flags={jupiter:any(anchorRows.map(x=>x.hits.Jupiter)),saturn:any(anchorRows.map(x=>x.hits.Saturn)),rahu:any(anchorRows.map(x=>x.hits.Rahu)),ketu:any(anchorRows.map(x=>x.hits.Ketu)),js:any(anchorRows.map(x=>x.js)),jNode:any(anchorRows.map(x=>x.jNode)),sNode:any(anchorRows.map(x=>x.sNode)),triple:any(anchorRows.map(x=>x.triple)),trigger:any(triggerRows.flatMap(x=>x.d1.map(y=>y.met))),karaka:any(karakaRows.map(x=>tri(x.met))),primary:any(vRows.flatMap(x=>[x.Jupiter,x.Saturn])),secondary:any(triggerRows.flatMap(x=>x.varga.map(y=>y.met)))};
 flags.jsVarga=all([flags.js,flags.primary]);flags.jsTrigger=all([flags.js,flags.trigger]);flags.jsVargaTrigger=all([flags.js,flags.primary,flags.trigger]);
 return {t,flags,config:cfg,anchorRows,vRows,triggerRows,karakaRows,source:p?.at===t?p.source:null};
}
function observe(ctx,t,p){return evaluate(ctx.r,profile(ctx.item.id),t,p,{tracked:ctx.tracked,nodeMode:ctx.nodeMode,orb:ctx.orb});}
function extraTargets(ctx,g){const cfg=profile(ctx.item.id);if(!cfg)return [];const out=[],add=(deg,kind)=>out.push({deg:((deg%360)+360)%360,kind});
 if(SLOW.includes(g)||cfg.trigger.includes(g))for(let i=0;i<12*cfg.d;i++)add(i*30/cfg.d,'Event D'+cfg.d);
 if(SLOW.includes(g))for(const k of cfg.karaka){const lon=ctx.n[k]?.sid;if(!F(lon))continue;for(const h of [1,...G().aspectOffsets(g,ctx.nodeMode)]){add(lon-(h-1)*30-ctx.orb,'Event '+k+' aspect entry/exit');add(lon-(h-1)*30+ctx.orb,'Event '+k+' aspect entry/exit');}}
 return out;
}
function preciseFlags(ctx,t,p){const z=observe(ctx,t,p);return Object.fromEntries(Object.keys(RULES).map(k=>['e128_'+k,z?.flags[k]??null]));}
function tally(rows,keys,base){const z={met:0,notMet:0,unknown:0,total:0,baselineMetExcluded:0,baselineMetUnknown:0};for(const x of rows){const d=x.end-x.start;if(d<=0)continue;const b=x.uncertain?null:tri(base(x)),a=x.uncertain?null:all([b,...keys.map(k=>tri(x.flags?.['e128_'+k]))]);z[a===true?'met':a===false?'notMet':'unknown']+=d;z.total+=d;if(b===true&&a===false)z.baselineMetExcluded+=d;if(b===true&&a===null)z.baselineMetUnknown+=d;}return z;}
function stats(rows,k,requireKP=true){return tally(rows,k?[k]:[],x=>requireKP?x.kp:true);}
function depths(ctx,w){return Object.fromEntries(['MD','AD','PD','SD'].map(k=>{const m=root.AGENT111_CALIBRATION?.chain(ctx.c,w,k,ctx.layer)?.match??null;return [k,ctx.gate==='natal-full'?all([tri(m),tri(ctx.item.n?.full)]):tri(m)];}));}
function depthStats(z,keys){if(keys.some(x=>!Object.hasOwn(RULES,x)))throw Error('Unknown event screen');return Object.fromEntries(['MD','AD','PD','SD'].map(k=>[k,{base:tally(z.rows,[],x=>x.kpDepths?.[k]),selected:tally(z.rows,keys,x=>x.kpDepths?.[k])}]));}
function summaries(z){return Object.fromEntries([['kp',stats(z.rows,null)],...Object.keys(RULES).map(k=>[k,stats(z.rows,k)])]);}
const API={RULES,SLOW,profile,recommended,child,evaluate,observe,extraTargets,preciseFlags,stats,summaries,depths,depthStats,all,any};
root.AGENT128_TRANSITS=Object.freeze(API);if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
