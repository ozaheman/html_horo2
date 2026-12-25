/* Agent59: frozen, outcome-independent rule screens; scoring of documented holdout only. */
(function(root){
'use strict';
const A=()=>root.AGENT58_CALIBRATION,F=Number.isFinite,DAY=86400000;
const COMPONENTS=['CSLAnchor','MDSL','ADSL','PDSL','ADSSL'];
const SPEC=Object.freeze({
 A59_Full:COMPONENTS,
 A59_NoCSL:COMPONENTS.filter(x=>x!=='CSLAnchor'),
 A59_NoMD:COMPONENTS.filter(x=>x!=='MDSL'),
 A59_NoAD:COMPONENTS.filter(x=>x!=='ADSL'),
 A59_NoPD:COMPONENTS.filter(x=>x!=='PDSL'),
 A59_NoADSSL:COMPONENTS.filter(x=>x!=='ADSSL'),
 A59_AD_SL_SSL:['ADSL','ADSSL'],
 A59_AD_SL_CSL:['ADSL','CSLAnchor'],
 A59_AD_Star_SL:['ADStar','ADSL']
});
const POLICY={version:'Agent59.1',freeze:'Agent58 rules and thresholds unchanged; new methods are fixed screening contrasts, not fitted weights.',bootstrap:600,bootstrapUnit:'person; deterministic percentile interval, descriptive and not corrected for multiple tests',min:'At least 5 positive and 5 negative opportunities and 5 people for exploratory two-class rank eligibility; never automatically promote.',scope:'Selected new-person retrospective, not prospective or blinded; award controls are specific nominated awards. Different event routes are not interchangeable.'};
function all(xs){return xs.some(x=>x==null)?null:xs.every(x=>x===true);}
function consensus(xs){return xs.length&&xs.every(x=>x===true)?true:xs.length&&xs.every(x=>x===false)?false:null;}
function ageOf(r,p){const b=Date.parse(p?.birth?.date??''),s=r.window?.start;return F(b)&&F(s)?Math.floor((s-b)/DAY/365.2425):null;}
const bin=a=>a==null?'unknown':a<20?'0-19':a<40?'20-39':a<60?'40-59':'60+';
function learn(rows,profiles){
 const map=new Map(profiles.map(p=>[p.id,p])),route={},age={},global={yes:0,no:0};
 const add=(obj,k,yes)=>{const n=obj[k]??(obj[k]={yes:0,no:0});n[yes?'yes':'no']++;};
 for(const r of rows){const yes=r.outcome==='occurred';global[yes?'yes':'no']++;add(route,r.subtype,yes);add(age,r.subtype+'|'+bin(ageOf(r,map.get(r.person))),yes);}
 return {route,age,global,rule:'Laplace-smoothed (yes+1)/(N+2), age-route only with >=5 training observations; fallback to route with >=5, otherwise global; >=.5 positive. Fit only Agent58 timed development rows.'};
}
function baseline(r,p,prior){
 const age=ageOf(r,p),k=r.subtype+'|'+bin(age),a=prior.age[k],b=prior.route[r.subtype],enough=x=>x&&x.yes+x.no>=5,z=enough(a)?a:enough(b)?b:prior.global,scope=enough(a)?'route-age':enough(b)?'route':'global',rate=(z.yes+1)/(z.yes+z.no+2);
 return {prediction:rate>=.5,kind:'non-astrological fixed historical age/event-frequency baseline',scope,trainingN:z.yes+z.no,trainingRate:rate};
}
function combination(v,k,keys,win){
 if(!v?.periods?.length||!win)return {prediction:null,coverage:0,support:null};
 const parts=v.periods.map(w=>({...w,result:{[k]:all(keys.map(t=>t==='CSLAnchor'?v.natal?.results?.CSLAnchor:w.result[t]))}}));
 return {...A().exposure(parts,win,k),kind:'fixed interval component ablation'};
}
function augment(r,p,prior,{development=false}={}){
 const variants=r.variants??[],zero=variants.find(v=>v.minutes===0),m={...r.methods};
 for(const [k,keys] of Object.entries(SPEC))m[k]=combination(zero,k,keys,r.window);
 for(const k of ['ADSL','ADSSL','MDSL','MDSSL','PDSL','PDSSL','A59_Full','A59_AD_SL_SSL']){
  const vs=variants.filter(v=>Math.abs(v.minutes)<=5),values=vs.map(v=>SPEC[k]?combination(v,k,SPEC[k],r.window).prediction:v.methods[k]?.prediction);
  m[k+'@5m_A59']={prediction:consensus(values),kind:'five-minute symmetric clock scenario consensus',known:values.filter(x=>x!=null).length,total:vs.length};
 }
 // Development age-prior evaluation is deliberately withheld rather than score fitted training rows.
 if(!development)m.A59_AgePrior=baseline(r,p,prior);
 m.A59_AwardNever={prediction:r.subtype==='award'?false:null,kind:'non-astrological no-win baseline for award opportunities'};
 return {...r,age:ageOf(r,p),birthRating:p?.birth?.rating,methods:m};
}
function summary(rows,k){return A().count(rows,k);}
function keys(rows){return [...new Set(rows.flatMap(r=>Object.keys(r.methods??{})))].sort();}
function ci(values){const x=values.filter(F).sort((a,b)=>a-b);return x.length?{low:x[Math.floor((x.length-1)*.025)],high:x[Math.ceil((x.length-1)*.975)],replicates:x.length}:null;}
function rng(seed){let x=seed>>>0;return()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296;};}
function grouped(rows){const m=new Map();for(const r of rows){const l=m.get(r.person)??[];l.push(r);m.set(r.person,l);}return [...m.values()];}
function plan(rows,n=POLICY.bootstrap){const g=grouped(rows),rnd=rng(59021),out=[];if(g.length<5)return out;for(let i=0;i<n;i++){const a=[];for(let j=0;j<g.length;j++)a.push(...g[Math.floor(rnd()*g.length)]);if(a.some(r=>r.outcome==='occurred')&&a.some(r=>r.outcome==='absent'))out.push(a);}return out;}
function rank(rows,{bootstrap=false}={}){
 const m=keys(rows),p=rows.filter(r=>r.outcome==='occurred').length,n=rows.length-p,people=new Set(rows.map(r=>r.person)).size,eligible=p>=5&&n>=5&&people>=5,rep=bootstrap&&eligible?plan(rows):[];
 return m.map(k=>{const x=summary(rows,k),kind=rows.find(r=>r.methods?.[k])?.methods[k]?.kind??'unknown',bs=[],delta=[];
 for(const s of rep){const v=summary(s,k).balanced,b=summary(s,'A59_AgePrior').balanced;bs.push(v);if(F(v)&&F(b))delta.push(v-b);}
 const out={...x,kind,eligible,ci:ci(bs),deltaVsAgePrior:ci(delta),deltaPoint:F(x.balanced)&&rows.every(r=>r.methods.A59_AgePrior)?x.balanced-summary(rows,'A59_AgePrior').balanced:null};
 return out;
 }).sort((a,b)=>(b.balanced??-1)-(a.balanced??-1)||(b.coverage??-1)-(a.coverage??-1)||a.method.localeCompare(b.method));
}
function stats(rows){return {observations:rows.length,positive:rows.filter(r=>r.outcome==='occurred').length,negative:rows.filter(r=>r.outcome==='absent').length,people:new Set(rows.map(r=>r.person)).size};}
function timings(rows){const out={};for(const k of ['ADSL','ADSSL','MDSSL','PDSL','PDSSL','CSL_DashaChain']){const rr=rows.filter(r=>r.outcome==='occurred'&&r.near?.[k]?.contextCoverage>=1-1e-9),v=rr.map(r=>r.near[k]),g=v.map(x=>x.nearestGapDays).filter(F).sort((a,b)=>a-b);out[k]={records:rr.length,withinWindow:g.filter(x=>x===0).length,within7:g.filter(x=>x<=7).length,noNearby:rr.length-g.length,medianGap:g.length?(g[Math.floor((g.length-1)/2)]+g[Math.floor(g.length/2)])/2:null,meanBackgroundExposure:v.length?v.reduce((s,x)=>s+x.contextExposure,0)/v.length:null};}return out;}
function run(previous,holdout,extended=null){
 const dp=previous.profiles, hp=holdout.profiles,oldIds=new Set(dp.map(p=>p.id));if(hp.some(p=>oldIds.has(p.id)||dp.some(q=>q.name===p.name)))throw Error('Development/holdout person leak');
 const devRaw=previous.rows.filter(r=>r.status==='calculated'),testRaw=holdout.rows.filter(r=>r.status==='calculated'),prior=learn(devRaw,dp),map=new Map([...dp,...hp].map(p=>[p.id,p]));
 const dev=devRaw.map(r=>augment(r,map.get(r.person),prior,{development:true})),test=testRaw.map(r=>augment(r,map.get(r.person),prior));
 const routeIds=[...new Set([...dev,...test].map(r=>r.subtype))].sort(),routes=Object.fromEntries(routeIds.map(k=>{const a=dev.filter(r=>r.subtype===k),b=test.filter(r=>r.subtype===k);return [k,{development:stats(a),holdout:stats(b),developmentRank:rank(a),holdoutRank:rank(b,{bootstrap:true}),timing:timings(b)}];}));
 const houses=Object.fromEntries(Array.from({length:12},(_,i)=>i+1).map(h=>{const a=dev.filter(r=>r.house===h),b=test.filter(r=>r.house===h);return [h,{development:stats(a),holdout:stats(b),developmentRank:rank(a),holdoutRank:rank(b)}];}));
 const ratings=Object.fromEntries(['AA','A','B'].map(r=>{const a=test.filter(x=>x.birthRating===r);return [r,{...stats(a),ranking:rank(a)}];}));
 const stages={development:stats(dev),holdout:stats(test),combined:stats([...dev,...test])};
 const extProfiles=extended?.profiles??[],extRows=extended?.rows??[];if(extProfiles.some(p=>[...dp,...hp].some(q=>q.id===p.id||q.name===p.name)))throw Error('Targeted cohort overlap');
 const extMap=new Map(extProfiles.map(p=>[p.id,p])),ext=extRows.map(r=>r.status==='calculated'?augment(r,extMap.get(r.person),prior):({...r,birthRating:extMap.get(r.person)?.birth?.rating}));
 const categories=Object.fromEntries([...new Set(ext.map(r=>r.category).filter(Boolean))].sort().map(k=>{const rows=ext.filter(r=>r.category===k),timed=rows.filter(r=>r.status==='calculated'),scored=timed.filter(r=>r.subtype!=='legal_resolution'&&!r.contextOnly);return [k,{recorded:rows.length,timed:timed.length,people:new Set(rows.map(r=>r.person)).size,scoreable:scored.length,ranking:rank(scored),note:k.includes('conviction')||k==='Custody entry'||k==='Sentencing'||k==='Civil enforcement'||k==='Criminal charge'?'Historical legal record; no guilt or future custody classifier.':'Positive-only targeted screen; no accuracy rank.'}];}));
 const devRank=rank(dev),testRank=rank(test,{bootstrap:true}),ablation=Object.keys(SPEC).map(k=>{const d=devRank.find(x=>x.method===k),h=testRank.find(x=>x.method===k),full=testRank.find(x=>x.method==='A59_Full');return {method:k,components:SPEC[k],development:d,holdout:h,deltaFromFull:F(h?.balanced)&&F(full?.balanced)?h.balanced-full.balanced:null};});
 return {version:POLICY.version,policy:POLICY,stages,totalPeople:dp.length+hp.length+extProfiles.length,totalObservations:previous.rows.length+holdout.rows.length+ext.length,extended:{profiles:extProfiles,rows:ext,categories,holmes:extended?.holmes??null,summary:{people:extProfiles.length,records:ext.length,timedPeople:extProfiles.filter(p=>p.status==='calculated').length,timedRows:ext.filter(r=>r.status==='calculated').length},note:'Targeted outcome-selected case studies, excluded from holdout and rule ranking.'},prior,developmentRank:devRank,holdoutRank:testRank,routes,houses,ratings,ablation,holdoutProfiles:hp,holdoutRows:test,timing:timings(test),note:'No revised rule promoted. Evidence strength and interval exposure are not calibrated probabilities; no medical or financial decisions from symbolic signals.'};
}
function csv(r){const cols=['scope','event','method','kind','people','positive','negative','hits','misses','false_positive','true_negative','abstain_positive','abstain_negative','coverage','balanced','CI_low','CI_high','delta_vs_age','delta_CI_low','delta_CI_high','eligible'];
 const q=x=>'"'+String(x??'').replace(/^[=+@-]/,m=>"'"+m).replace(/"/g,'""')+'"';
 const lines=[cols];function add(scope,event,rows){for(const m of rows)lines.push([scope,event,m.method,m.kind,m.charts,m.positive,m.negative,m.hit,m.miss,m.fp,m.tn,m.abstPos,m.abstNeg,m.coverage,m.balanced,m.ci?.low,m.ci?.high,m.deltaPoint,m.deltaVsAgePrior?.low,m.deltaVsAgePrior?.high,m.eligible]);}
 add('development','all',r.developmentRank);add('holdout','all',r.holdoutRank);for(const [k,o] of Object.entries(r.routes)){add('development',k,o.developmentRank);add('holdout',k,o.holdoutRank);}for(const [k,o] of Object.entries(r.houses)){add('development','H'+k,o.developmentRank);add('holdout','H'+k,o.holdoutRank);}for(const [k,o] of Object.entries(r.ratings))add('holdout','birth rating '+k,o.ranking);for(const [k,o] of Object.entries(r.extended?.categories??{}))add('targeted positive-only',k,o.ranking);
 return lines.map(x=>x.map(q).join(',')).join('\r\n')+'\r\n';
}
root.AGENT59_VALIDATION=Object.freeze({POLICY,SPEC,all,consensus,ageOf,bin,learn,baseline,combination,augment,stats,rank,timings,run,csv});
if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT59_VALIDATION;
})(typeof window!=='undefined'?window:globalThis);
