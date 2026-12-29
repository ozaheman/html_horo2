/* Agent107 — separate natal promise, NL topic, SL direction, SSL refinement.
   Transcript-based comparative hypotheses, not empirical predictions. */
(function(root){'use strict';
const L=['MD','AD','PD','SD'],K=['md','ad','pd','sd'],valid=a=>Array.isArray(a)&&a.every(h=>Number.isInteger(h)&&h>=1&&h<=12),unique=a=>[...new Set(a)].sort((a,b)=>a-b),hit=(a,b)=>valid(a)?b.filter(h=>a.includes(h)):null,and=(a,b)=>a===false||b===false?false:a===true&&b===true?true:null;
const POLICY='The notes identify the NL as an event-topic carrier and SL as resultant context. To test that distinction, Agent107 adds an explicitly proposed NL-only cumulative timing screen (one MD NL core house; full cumulative NL core by selected deeper level). Agent106 SL timing is unchanged. Both use independent natal CSL full/anchor screens. Neither screen establishes an event, likelihood, success, causation or safety. SSL is a displayed refinement, not a veto. No unsupported adverse-house formula is invented.';
const marriageIDs=new Set(['marriage','marriage_notes','kp07-01','kp07-04','kp05-14','kp07-06','kp07-02']);
const propertyIDs=new Set(['property_purchase','home_buy_source','home_buy_financed','home_buy_alternative','kp04-01','kp04-03','kp04-02']);
const H=['identity / initiative','resources / family','communication / agreements','home / property / comfort','learning / creativity','service / obligations','partnership / dealings','shared resources / transitions','higher learning / travel','profession / responsibility','gains / networks','outlay / retreat / closure'];
const themes=hs=>valid(hs)?hs.map(h=>'H'+h+' '+H[h-1]):null;
function policy(c){
 const id=c.route.id,core=unique(c.route.core),raw=marriageIDs.has(id)?[1,6,8,10,12]:propertyIDs.has(id)?[3,8,12]:null;
 return {source:raw?'KP_Sub_Lord_Notes.md §'+(marriageIDs.has(id)?'10 (14:06–16:45)':'11.2 (16:46–20:08)'):'No event-specific adverse group in the supplied notes',core,challenging:raw?.filter(h=>!core.includes(h)&&!(propertyIDs.has(id)&&h===12))??null,overlap:raw?.filter(h=>core.includes(h)||(propertyIDs.has(id)&&h===12))??[],raw,example:id==='marriage_notes'};
}
function resultant(houses,p){
 const support=hit(houses,p.core),challenge=p.challenging===null?null:hit(houses,p.challenging),overlap=hit(houses,p.overlap);
 let status='unavailable';if(support!==null){if(challenge===null)status=support.length?'support-unqualified':'direction-unassessed';
 else if(overlap?.length||support.length&&challenge.length)status='mixed';else if(challenge.length)status='challenging';else if(support.length)status='supportive';else status='neutral';}
 return {houses,support,challenge,overlap,status};
}
function timing(c,w,depth='SD',mode='full'){
 const n=L.indexOf(depth)+1;if(!n||!c||c.recordOnly||!w||!valid(c.route?.core)||!c.route.core.length)return null;
 const core=unique(c.route.core),natal=c.natal?.[mode]??null,first=hit(c.planets?.[w.md]?.nlHouses,core),mdEligible=first===null?null:first.length>0,gate=and(natal,mdEligible);
 let covered=[],unknown=false,completionDepth=null;const rows=[];
 for(let i=0;i<n;i++){const g=w[K[i]],q=c.planets?.[g],own=hit(q?.nlHouses,core),added=own===null?null:own.filter(h=>!covered.includes(h));
  unknown ||= own===null; if(own!==null)covered=unique([...covered,...own]);const missing=core.filter(h=>!covered.includes(h)),coverage=!missing.length?true:unknown?null:false,complete=and(gate,coverage);
  if(complete===true&&!completionDepth)completionDepth=L[i];
  rows.push({level:L[i],lord:g,nl:q?.nl??null,hit:own,added,covered:[...covered],missing,complete});}
 const last=rows.at(-1);return {depth,mode,core,natal,mdEligible,gate,rows,completionDepth,complete:last.complete,covered:last.covered,missing:last.missing,searchMatch:n===1?gate:last.complete};
}
function analyze(c,w,depth='SD',chart=null){
 if(!c||c.recordOnly||!valid(c.route?.core)||!c.route.core.length)return null;
 const p=policy(c),n=c.natal,base=valid(n.base)?n.base:null,cs=hit(base,p.core),csl=chart?.planets?.[n.csl],cusp=chart?.cusps?.find(q=>q.house===n.cusp);
 const natal={cusp:n.cusp,csl:n.csl,cuspNL:n.cuspNL,cuspSSL:n.cuspSSL,degree:cusp?.sid??null,base,covered:cs,missing:cs===null?null:p.core.filter(h=>!cs.includes(h)),full:n.full,anchor:n.anchor,resultant:resultant(base,p),layers:n.cslLayers,occupied:csl?.occupied??null,owned:csl?.owned??null};
 const nlf=timing(c,w,depth,'full'),nla=timing(c,w,depth,'anchor'),slf=root.AGENT106_PROGRESSIVE?.evaluate(c,w,depth,'full')??null,sla=root.AGENT106_PROGRESSIVE?.evaluate(c,w,depth,'anchor')??null;
 let covered=[],unknown=false;const rows=nlf?.rows.map((x,i)=>{const q=c.planets?.[x.lord],sl=valid(q?.slHouses)?q.slHouses:null;unknown ||= sl===null;if(sl!==null)covered=unique([...covered,...sl]);return {...x,start:w[K[i]+'Start']??null,end:w[K[i]+'End']??null,planet:chart?.planets?.[x.lord]??null,NL:valid(q?.nlHouses)?q.nlHouses:null,sl:q?.sl??null,SL:sl,ssl:q?.ssl??null,SSL:valid(q?.sslHouses)?q.sslHouses:null,sslHit:hit(q?.sslHouses,p.core),resultant:resultant(sl,p),slCovered:slf?.rows[i].covered??null,slMissing:slf?.rows[i].missing??null};})??[];
 const summary=resultant(rows.length?covered:null,p);summary.incomplete=unknown;
 return {p,natal,depth,nlf,nla,slf,sla,rows,summary,topic:themes(p.core),w};
}
function rivals(r,c,w,depth){
 if(!c||c.recordOnly||!w)return [];
 const ids=c.route.rivals??[],extra=propertyIDs.has(c.route.id)?['property_sale','property_booking','purchase_agreement','property_registration','property_possession','construction','relocation','office_acquisition']:marriageIDs.has(c.route.id)?['family_ceremony']:[],routes=r.a82?.compiled??[];
 const intents=root.AGENT103_FINDER?.intents(r)??[];
 return [...new Set([...ids,...extra])].flatMap(id=>{const q=routes.find(x=>x.route.id===id);if(!q||q.recordOnly||q.route.id===c.route.id)return [];const e=intents.find(x=>x.id===id),ls=e?root.AGENT103_FINDER.compileLanes(r,e):[],selected=ls[root.AGENT106_PROGRESSIVE?.defaultLane(e,ls)??0];const candidates=[{c:q,label:q.route.label||q.route.id}];if(selected&&selected.c.route.id!==q.route.id)candidates.push({c:selected.c,label:selected.label});return candidates.map(({c:alt,label})=>({label,core:alt.route.core,nl:timing(alt,w,depth,'full')?.searchMatch??null,sl:root.AGENT106_PROGRESSIVE?.evaluate(alt,w,depth,'full')?.searchMatch??null}));});}
root.AGENT107_REQUEST=Object.freeze({POLICY,policy,resultant,timing,analyze,rivals,themes});
if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT107_REQUEST;
})(typeof window!=='undefined'?window:globalThis);
