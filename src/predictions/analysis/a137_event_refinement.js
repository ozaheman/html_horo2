/* Agent137 — fixed event-specific screens, separate natal and timing blockers. */
(function(root){'use strict';
const DAY=86400000,OFF=14400000,F=Number.isFinite,O=()=>root.AGENT127_OPTIMIZER,R=()=>root.AGENT136_RELIABILITY,T=()=>root.AGENT128_TRANSITS,V=()=>root.AGENT132_TIMING,A=()=>root.AGENT111_CALIBRATION,S=()=>root.AGENT110_SCORE,Q=()=>root.AGENT129_TIMING;
const tri=x=>typeof x==='boolean'?x:null,and=(...a)=>a.includes(false)?false:a.every(x=>x===true)?true:null,or=(...a)=>a.includes(true)?true:a.every(x=>x===false)?false:null;
const labels={partialSL:'Partial SL · MD ≥1, focal + ≥2 core by SD',natalAnySL:'Any natal CSL core + full SL',jupiter:'Jupiter · focal D1',saturn:'Saturn · focal D1',rahu:'Rahu · focal D1 occupancy',ketu:'Ketu · focal D1 occupancy',js:'Jupiter + Saturn · same anchor',jNode:'Jupiter + node · same anchor',sNode:'Saturn + node · same anchor',triple:'Jupiter + Saturn + node · same anchor',focusVarga:'Relevant varga · focal/lord occupation',av4:'Own event-karaka BAV ≥4',av5:'Own event-karaka BAV ≥5',av6:'Own event-karaka BAV ≥6',avK:'Own BAV ≥5 + donating Kaksha',slEither:'Full SL + either Jupiter or Saturn',slNode:'Full SL + slow/node same anchor',sslJS:'Full SSL + same-anchor double',partialFocus:'Partial SL + relevant varga',slFocus:'Full SL + relevant varga',slAV4:'Full SL + BAV ≥4',slAV5:'Full SL + BAV ≥5',slAV6:'Full SL + BAV ≥6'};
function methods(){return {...R().METHODS,...labels};}
function partial(chain,core,focal){if(!chain||!core?.includes(focal))return null;const ok=chain.covered.includes(focal)&&chain.covered.length>=2;return and(tri(chain.md),ok?true:chain.activation===null?null:false);}
function blocker(c){return !c?'Unknown Dasha':c.md===false?'No MD core':c.md===null?'Unknown MD':c.complete===false?'Incomplete cumulative core':c.complete===null?'Unknown sub-period links':'Complete';}
function context(r,item){return O()?.context(r,item)&&T()?.profile(item.id)?true:false;}
function observe(r,item,t,p,live=false){
 if(!context(r,item)||!F(t))return null;
 const z=O().observe(r,item,t,p,live,true),stage=z?.stage,cfg=T().profile(item.id),n=stage?.natal??item.n??S().natal(item.lane.c,item.p),chain=stage?.chains?.SL;
 const transit=T().evaluate(r,cfg,t,p),v=V().transit(r,V().profile(item.id),t,p),karaka=v.rows.find(x=>x.g===cfg.karaka[0]);
 const flags={...R().flags(z),partialSL:partial(chain,stage?.core??item.p?.core,cfg.h),natalAnySL:and(tri(n?.anyCore),tri(chain?.match))};
 for(const k of ['jupiter','saturn','rahu','ketu','js','jNode','sNode','triple'])flags[k]=tri(transit?.flags?.[k]);
 flags.focusVarga=tri(transit?.flags?.primary);
 for(const threshold of [4,5,6])flags['av'+threshold]=Number.isInteger(karaka?.points)?karaka.points>=threshold:null;
 flags.avK=tri(v.flags.karakaKaksha);
 Object.assign(flags,{slEither:and(flags.kpSL,or(flags.jupiter,flags.saturn)),slNode:and(flags.kpSL,or(flags.jNode,flags.sNode)),sslJS:and(flags.kpSSL,flags.js),partialFocus:and(flags.partialSL,flags.focusVarga),slFocus:and(flags.kpSL,flags.focusVarga),slAV4:and(flags.kpSL,flags.av4),slAV5:and(flags.kpSL,flags.av5),slAV6:and(flags.kpSL,flags.av6)});
 const blockers={natalFull:n?.full===true?'Complete':n?.full===false?'Full CSL gate not met':'Unknown natal CSL',natalAny:n?.anyCore===true?'At least one core':n?.anyCore===false?'No core':'Unknown natal CSL',...Object.fromEntries(['NL','SL','SSL'].map(k=>[k,blocker(stage?.chains?.[k])]))};
 return {t,flags,stage,natal:n,blockers,geometry:{d:cfg.d,h:cfg.h,karaka:cfg.karaka[0],points:karaka?.points??null,donor:karaka?.donor??null,anchors:transit?.anchorRows??[],varga:transit?.vRows??[]},source:z?.source??null};
}
function dayActivation(r,item,a,b){const out=Object.fromEntries(['production','kpNL','kpSL','kpSSL','partialSL'].map(k=>[k,{met:0,notMet:0,unknown:0}]));const cfg=T().profile(item.id),c=item.lane.c,p=item.p??S().policy(c);
 for(const x of Q().partitions(r,a,b)){const w=x.w,d=x.end-x.start,cs=Object.fromEntries(['NL','SL','SSL'].map(k=>[k,w?A().chain(c,w,'SD',k):null])),f={production:w?S().evaluate(c,w,'SD')?.production:null,kpNL:cs.NL?.match,kpSL:cs.SL?.match,kpSSL:cs.SSL?.match,partialSL:partial(cs.SL,p.core,cfg.h)};for(const k in out)out[k][f[k]===true?'met':f[k]===false?'notMet':'unknown']+=d;}
 return out;
}
function compare(records){const m=methods(),out={};for(const k of Object.keys(m)){let hits=0,expected=0,paired=0,nearMet=0,nearKnown=0,people=new Set();for(const r of records){const actual=r.rows.find(x=>x.date===r.date),near=r.rows.filter(x=>x.date!==r.date);if(typeof actual?.flags[k]!=='boolean'||!near.length||near.some(x=>typeof x.flags[k]!=='boolean'))continue;const n=near.filter(x=>x.flags[k]).length;paired++;hits+=Number(actual.flags[k]);nearMet+=n;nearKnown+=near.length;expected+=n/near.length;people.add(r.name);}out[k]={paired,records:records.length,hits,nearMet,nearKnown,expected,people:people.size};}return out;}
function blockers(records){const out={};for(const r of records)for(const [k,v] of Object.entries(r.actual.blockers)){out[k]??={};out[k][v]=(out[k][v]??0)+1;}return out;}
function evidence(x){const a=[['Natal CSL core',tri(x.natal?.anyCore)],['Full cumulative SL',x.flags.kpSL],['BNN directional contact',x.flags.bnn],['Same-anchor double transit',x.flags.js],['Focal divisional transit',x.flags.focusVarga],['Own BAV ≥5',x.flags.av5],['Annual Mudda',x.flags.mudda]];return a;}
async function scan(r,item,a,b,{live=false,provider=null,cancel=()=>false,progress=()=>{}}={}){if(!context(r,item)||!F(a)||!F(b)||b<=a||b-a>366*DAY||(a+OFF)%DAY!==0||(b+OFF)%DAY!==0)throw Error('Select a supported ordinary activity and 1–366 complete GST days.');const rows=[],get=provider??(t=>A().pointAt(r,t,live));for(let d=a;d<b;d+=DAY){if(cancel())throw Error('Stopped');const t=d+DAY/2,p=await get(t);if(cancel())throw Error('Stopped');rows.push({date:new Date(d+OFF).toISOString().slice(0,10),...observe(r,item,t,p,live)});if(rows.length%4===0){progress(rows.length);await new Promise(ok=>setTimeout(ok,0));}}return {label:item.label,route:item.id,rows,summary:Object.fromEntries(Object.keys(methods()).map(k=>[k,R().counts(rows,k)]))};}
root.AGENT137_REFINEMENT=Object.freeze({methods,labels,partial,blocker,context,observe,dayActivation,compare,blockers,evidence,scan,and,or});if(typeof module!=='undefined')module.exports=root.AGENT137_REFINEMENT;
})(typeof window!=='undefined'?window:globalThis);
