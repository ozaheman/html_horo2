/* Agent96 frozen research hypotheses. Nothing here changes existing production KP or SBC gates. */
(function(root){'use strict';
const C=()=>root.AGENT82_EVENT_CASCADE,K=()=>root.KUNDLI_REPORT,A=()=>root.AGENT58_CALIBRATION;
const MIN=60000,DAY=86400000,OFFSETS=Object.freeze([-15,-10,-5,-2,-1,0,1,2,5,10,15]),RADII=Object.freeze([0,1,2,5,10,15]);
const METHODS=Object.freeze({strict:'Existing full SD',anchor:'Existing anchor SD',natal_csl:'Single CSL covers essential houses (natal only)',natal_csl_nl:'CSL anchor + CSL and cusp NL direct cover essential (natal only)',natal_csl_ssl:'CSL anchor + CSL and cusp SSL combined cover essential (natal only)',single_ad:'Tiered natal + MD contact + AD NL/SL alone covers essentials',distributed_ad:'Tiered natal + MD/AD contacts + shared NL/SL essential coverage',distributed_pd:'Tiered natal + MD/AD/PD contacts + shared NL/SL essential coverage',csl_pd:'Single-CSL essentials + distributed PD chain',sd_either:'Distributed PD + SD SL or SSL essential contact',sd_both:'Distributed PD + SD SL and SSL essential contact'});
const PRIMARY='sd_both',POLICY='Fixed experimental rule, not an empirically validated prediction. Essential houses = focal cusp plus existing route signature; remaining core houses = supporting; existing auxiliary houses are context; rival-exclusive essentials are differentiators, not automatically adverse. Same-time Dasha screen and birth-time perturbation test only; SBC/divisional contact remains independent. No legal, medical or financial outcome prediction. Production gates are untouched.';
const valid=x=>Array.isArray(x)&&x.every(h=>Number.isInteger(h)&&h>=1&&h<=12),uniq=x=>[...new Set(x)].sort((a,b)=>a-b),union=(...a)=>a.every(valid)?uniq(a.flat()):null,inter=(a,b)=>valid(a)&&valid(b)?b.filter(h=>a.includes(h)):null,miss=(a,b)=>valid(a)&&valid(b)?b.filter(h=>!a.includes(h)):null,any=(a,b)=>valid(a)&&valid(b)?b.some(h=>a.includes(h)):null,all=(a,b)=>valid(a)&&valid(b)?b.every(h=>a.includes(h)):null,and=(...v)=>v.includes(false)?false:v.every(x=>x===true)?true:null,or=(...v)=>v.includes(true)?true:v.every(x=>x===false)?false:null;
function spec(e){if(!e||!valid(e.core)||!e.core.length||!valid(e.signature)||!e.signature.length||!Number.isInteger(e.cusp)||!e.core.includes(e.cusp))return null;const essential=uniq([e.cusp,...e.signature]);if(!essential.every(h=>e.core.includes(h)))return null;return {id:e.id,cusp:e.cusp,essential,supporting:miss(essential,e.core),auxiliary:valid(e.aux)?uniq(e.aux):[],core:uniq(e.core)};}
function compile(chart,e){
 const s=spec(e);if(!s||!chart)return null;const p=chart.planets??{},cusp=chart.cusps?.find(c=>c.house===s.cusp),csl=p[cusp?.sub],nl=p[cusp?.star],ssl=p[cusp?.ssl],base=csl?.combined??null,nld=nl?.direct??null,sslc=ssl?.combined??null,anchor=any(base,[s.cusp]),n1=all(base,s.essential),n2=and(anchor,all(union(base,nld),s.essential)),n3=and(anchor,all(union(base,sslc),s.essential));
 return {s,e,cusp,natal:{anchor,csl:n1,cslNL:n2,cslSSL:n3,base,nld,sslc,missing:miss(base,s.essential),missingTier:miss(union(base,sslc),s.essential)},original:C().compile(chart,{...e,recordOnly:false}),planets:Object.fromEntries(Object.entries(p).map(([g,q])=>[g,{nl:q.starHouses??null,sl:q.subHouses??null,ssl:q.sslHouses??null,link:union(q.starHouses,q.subHouses)}]))};
}
function evaluate(c,w){
 if(!c||!w)return null;
 const {s,natal:n}=c,p=c.planets,d=[w.md,w.ad,w.pd,w.sd].map(g=>p[g]),links=d.map(q=>q?.link??null),md=any(links[0],s.core),ad=any(links[1],s.essential),pd=any(links[2],s.essential),sharedAD=union(...links.slice(0,2)),sharedPD=union(...links.slice(0,3)),adFull=all(links[1],s.essential),adShared=all(sharedAD,s.essential),pdShared=all(sharedPD,s.essential),sl=any(d[3]?.sl,s.essential),ssl=any(d[3]?.ssl,s.essential),base=and(n.cslSSL,md,ad),pGate=and(base,pd,pdShared);
 return {methods:{strict:C().evaluate(c.original,w,'full').gates[4],anchor:C().evaluate(c.original,w,'anchor').gates[4],natal_csl:n.csl,natal_csl_nl:n.cslNL,natal_csl_ssl:n.cslSSL,single_ad:and(base,adFull),distributed_ad:and(base,adShared),distributed_pd:pGate,csl_pd:and(n.csl,md,ad,pd,pdShared),sd_either:and(pGate,or(sl,ssl)),sd_both:and(pGate,sl,ssl)},checks:{md,ad,pd,adFull,adShared,pdShared,sl,ssl},links,sharedAD,sharedPD,missingPD:miss(sharedPD,s.essential),supporting:inter(sharedPD,s.supporting),auxiliary:inter(sharedPD,s.auxiliary),w,c};
}
// Use the identical A58 Swiss/cusp computation. Recreate the full Vimsottari tree from each shifted Moon,
// preserving the original un-clipped PD fractions, not flattened PD lists.
function scenarios(ctx,nominalChart=null,nominalTree=null){
 return OFFSETS.map(minutes=>{try{
  if(minutes===0&&nominalChart?.status==='calculated'&&Array.isArray(nominalTree)&&nominalTree.length)return {minutes,chart:{cusps:nominalChart.cusps,planets:nominalChart.planets},tree:nominalTree};
  const z=A()?.sample(ctx,minutes);if(!z?.chart)throw Error(z?.error??'Swiss shifted chart unavailable');
  const at=ctx.at+minutes*MIN,mo=root.computeAll(at/DAY+2440587.5,ctx.birth.ayan,1,'swiss')?.Moon?.sid;if(!Number.isFinite(mo))throw Error('Shifted Moon unavailable');
  const tree=K().dateTree(at,mo);if(!tree?.length)throw Error('Shifted Dasha tree unavailable');return {minutes,chart:z.chart,tree};
 }catch(e){return {minutes,error:String(e.message||e),chart:null,tree:null};}});
}
function compileScenarios(ss,e,radius){if(!RADII.includes(radius))return [];return OFFSETS.filter(m=>Math.abs(m)<=radius).map(minutes=>{const z=ss?.find(q=>q.minutes===minutes);return {minutes,tree:z?.tree??null,c:compile(z?.chart,e),error:z?.error??null};});}
function status(v){const yes=v.filter(q=>q.value===true).length,no=v.filter(q=>q.value===false).length,unknown=v.length-yes-no;return {yes,no,unknown,total:v.length,all:and(...v.map(q=>q.value)),any:or(...v.map(q=>q.value)),nominal:v.find(q=>q.minutes===0)?.value??null};}
function point(compiled,t,method=PRIMARY){if(!Object.hasOwn(METHODS,method)||!Number.isFinite(t)||!compiled.length)return null;const rows=compiled.map(q=>{const w=C().active(q.tree,t),z=evaluate(q.c,w);return {minutes:q.minutes,value:z?.methods[method]??null,w,z};});return {...status(rows),rows};}
function scan(compiled,start,end,method=PRIMARY){
 if(!Object.hasOwn(METHODS,method)||!Number.isFinite(start)||!Number.isFinite(end)||!(start<end)||!compiled.length)return null;
 // All scenario boundaries are used, so common-time overlap is mathematically exact within this fixed set.
 // Missing portions stay unknown (not selected and not rejected).
 const segments=compiled.map(q=>C().partitions(q.tree,start,end)),cuts=uniqTimes([start,end,...segments.flatMap(s=>s.flatMap(w=>[w.start,w.end]))]),idx=segments.map(()=>0),windows=[],totals={nominal:0,common:0,any:0,unknown:0,nominalUnknown:0,commonUnknown:0,anyUnknown:0,duration:end-start};
 const same=(a,b)=>['yes','no','unknown','nominal','all','any'].every(k=>a[k]===b[k]);
 for(let i=0;i<cuts.length-1;i++){const a=cuts[i],b=cuts[i+1];if(b<=a)continue;const t=a+(b-a)/2,v=compiled.map((q,j)=>{const s=segments[j];while(idx[j]<s.length&&s[idx[j]].end<=t)idx[j]++;const w=s[idx[j]],z=w&&w.start<=t&&t<w.end?evaluate(q.c,w):null;return {minutes:q.minutes,value:z?.methods[method]??null};}),st=status(v),dur=b-a;
  if(st.nominal===true)totals.nominal+=dur;if(st.all===true)totals.common+=dur;if(st.any===true)totals.any+=dur;if(st.unknown)totals.unknown+=dur;if(st.nominal===null)totals.nominalUnknown+=dur;if(st.all===null)totals.commonUnknown+=dur;if(st.any===null)totals.anyUnknown+=dur;
  const p=windows.at(-1);if(p&&p.end===a&&same(p,st))p.end=b;else windows.push({start:a,end:b,...st});
 }
 return {windows,totals,cells:cuts.length-1};
}
function uniqTimes(a){return [...new Set(a.filter(Number.isFinite))].sort((a,b)=>a-b);}
function dayState(scan,key){if(!scan)return null;const v=scan.windows.map(w=>w[key]);return or(...v);}
function distinguish(e,routes,z){if(!z)return [];const s=spec(e);return (e.rivals??[]).map(id=>routes.find(q=>q.id===id)).filter(Boolean).flatMap(q=>{const x=spec(q);return x?[{id:q.id,label:q.label??q.name??q.id,exclusive:miss(s.essential,x.essential),contact:inter(z.sharedPD,miss(s.essential,x.essential)),shared:inter(s.essential,x.essential)}]:[];});}
root.AGENT96_PROMISE=Object.freeze({METHODS,PRIMARY,POLICY,OFFSETS,RADII,spec,compile,evaluate,scenarios,compileScenarios,point,scan,dayState,distinguish});
})(typeof window!=='undefined'?window:globalThis);
