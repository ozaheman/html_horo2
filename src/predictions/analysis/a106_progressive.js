/* Agent106: user-defined minimum-one MD SL gate; cumulative SL coverage.
   A traditional, unvalidated hypothesis. Earlier gates and high-stakes restrictions remain separate. */
(function(root){'use strict';
const LEVELS=['MD','AD','PD','SD'],keys=['md','ad','pd','sd'];
const valid=a=>Array.isArray(a)&&a.every(h=>Number.isInteger(h)&&h>=1&&h<=12),uniq=a=>[...new Set(a)].sort((a,b)=>a-b),AND=(...xs)=>xs.includes(false)?false:xs.every(x=>x===true)?true:null;
const POLICY='MD must signify at least one required core house through its sub-lord. AD, PD and SD contribute missing core houses cumulatively through their own sub-lords. No mandatory fresh contact at each later level, no mandatory NL or SSL contact. Known full coverage can persist. Full natal CSL core is the default; optional natal anchor is an exploratory alternative. Separate variants never share house credit. Not a probability or outcome forecast.';
const status=(gate,complete)=>gate===false?'blocked':gate===null?'unknown':complete===true?'complete':complete===null?'unknown':'pending';
function evaluate(c,w,depth='SD',mode='full'){
 const n=LEVELS.indexOf(depth)+1;
 if(!n||!c||c.recordOnly||!w||!valid(c.route?.core)||!c.route.core.length)return null;
 const core=uniq(c.route.core),natal=c.natal?.[mode]??null,rows=[];
 const mdSL=c.planets?.[w.md]?.slHouses,mdEligible=valid(mdSL)?core.some(h=>mdSL.includes(h)):null;
 const gate=AND(natal,mdEligible);let known=[],unknown=false,completionDepth=null;
 for(let i=0;i<n;i++){
  const g=w[keys[i]],q=c.planets?.[g],sl=valid(q?.slHouses)?uniq(q.slHouses):null;
  const hit=sl===null?null:core.filter(h=>sl.includes(h)),added=hit===null?null:hit.filter(h=>!known.includes(h));
  unknown ||= sl===null;
  if(hit!==null)known=uniq([...known,...hit]);
  const missing=core.filter(h=>!known.includes(h)),coverage=!missing.length?true:unknown?null:false,complete=AND(gate,coverage);
  if(complete===true&&!completionDepth)completionDepth=LEVELS[i];
  rows.push({level:LEVELS[i],lord:g,subLord:q?.sl??null,SL:sl,NL:q?.nlHouses??null,SSL:q?.sslHouses??null,hit,added,covered:[...known],missing,coverage,complete,gate,state:status(gate,complete),unknownSL:unknown});
 }
 const last=rows.at(-1);
 return {depth,mode,core,natal,mdEligible,gate,rows,completionDepth,complete:last.complete,covered:last.covered,missing:last.missing,state:last.state,
 // MD searches eligibility. At finer selected depths require all core houses from observed SL lists.
 searchMatch:n===1?gate:last.complete};
}
function defaultLane(e,lanes){if(!lanes?.length)return 0;const wanted={property_purchase:'home_buy_source',property_possession:'home_possession_source',property_sale:'home_sale_source',purchase_agreement:'home_contract_source'}[e?.id];const i=lanes.findIndex(x=>x.c.route.id===wanted);return i<0?0:i;}
function contrasting(c,w,depth='SD'){if(!['property_purchase','home_buy_source','home_buy_financed','home_buy_alternative','home_possession_source','property_possession','home_contract_source','purchase_agreement','home_construction','construction'].includes(c?.route?.id))return null;
 const n=LEVELS.indexOf(depth)+1,hs=uniq(keys.slice(0,n).flatMap(k=>valid(c.planets?.[w[k]]?.slHouses)?c.planets[w[k]].slHouses:[]));
 return {houses:[3,5,10].filter(h=>hs.includes(h)),complete:[3,5,10].every(h=>hs.includes(h)),missing:[3,5,10].filter(h=>!hs.includes(h)),note:'H3/H5/H10 are a separate sale hypothesis, not an automatic purchase veto.'};}
root.AGENT106_PROGRESSIVE=Object.freeze({POLICY,evaluate,defaultLane,contrasting});
if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT106_PROGRESSIVE;
})(typeof window!=='undefined'?window:globalThis);
