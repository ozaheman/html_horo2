/* Agent109: gate diagnosis and fixed comparative hypotheses. Not calibrated predictions. */
(function(root){'use strict';
const levels=['MD','AD','PD','SD'],keys=['md','ad','pd','sd'],valid=a=>Array.isArray(a)&&a.every(h=>Number.isInteger(h)&&h>=1&&h<=12),uniq=a=>[...new Set(a)].sort((a,b)=>a-b),hits=(a,b)=>valid(a)?b.filter(x=>a.includes(x)):null,any=(a,b)=>valid(a)?b.some(x=>a.includes(x)):null,and=(...a)=>a.includes(false)?false:a.every(x=>x===true)?true:null;
const METHODS=Object.freeze({
 progressive:['Production progressive SL · full CSL','full','SL'],
 progressiveAnchor:['Progressive SL · primary-cusp CSL','anchor','SL'],
 nlLed:['NL topic · full CSL','full','NL'],
 nlLedAnchor:['NL topic · primary-cusp CSL','anchor','NL'],
 full:['Original strict cascade','legacy','legacy'],
 anchor:['Original anchor cascade','legacy','legacy'],
 fullUnion:['Research: full CSL + cumulative NL/SL','full','union'],
 anchorUnion:['Research: primary-cusp CSL + cumulative NL/SL','anchor','union'],
 anySL:['Research: any core in CSL + cumulative SL','any','SL'],
 anyUnion:['Research: any core in CSL + cumulative NL/SL','any','union'],
 rawUnion:['Diagnostic only: no natal gate + cumulative NL/SL','none','union']
});
const POLICY='Fixed research screens; never replace production or imply actual event likelihood. MD requires one core contact in the selected layer; at AD/PD/SD complete cumulative core coverage. NL/SL union is a new research hypothesis, not extra credit in the original SL pathway. Any-core CSL is deliberately weaker than full or primary-cusp CSL. No-natal screen is a diagnostic ceiling, not a prediction. SSL evidence remains separate. Unknown is not failure.';
function layer(q,kind){const nl=valid(q?.nlHouses)?q.nlHouses:null,sl=valid(q?.slHouses)?q.slHouses:null;return kind==='NL'?{known:nl??[],unknown:nl===null}:kind==='SL'?{known:sl??[],unknown:sl===null}:{known:uniq([...(nl??[]),...(sl??[])]),unknown:nl===null||sl===null};}
function progressive(c,w,depth,mode){
 const n=levels.indexOf(depth)+1,m=METHODS[mode];if(!n||!m||m[1]==='legacy'||!c||c.recordOnly||!w||!valid(c.route?.core)||!c.route.core.length)return null;
 const core=uniq(c.route.core),natal=m[1]==='none'?true:m[1]==='any'?any(c.natal?.base,core):c.natal?.[m[1]]??null,md=layer(c.planets?.[w.md],m[2]),mdMatch=core.some(x=>md.known.includes(x))?true:md.unknown?null:false,gate=and(natal,mdMatch);
 let known=[],unknown=false,firstComplete=null;const rows=[];
 for(let i=0;i<n;i++){const q=c.planets?.[w[keys[i]]],l=layer(q,m[2]),hit=core.filter(h=>l.known.includes(h)),added=hit.filter(h=>!known.includes(h));known=uniq([...known,...hit]);unknown||=l.unknown;const missing=core.filter(h=>!known.includes(h)),coverage=!missing.length?true:unknown?null:false,complete=and(gate,coverage);if(complete===true&&!firstComplete)firstComplete=levels[i];rows.push({level:levels[i],lord:w[keys[i]],hit,added,covered:[...known],missing,coverage,unknown,complete});}
 const last=rows.at(-1),match=n===1?gate:last.complete,block=natal!==true?(natal===false?'Natal CSL gate':'Natal CSL unavailable'):mdMatch!==true?(mdMatch===false?'MD has no core contact':'MD evidence unavailable'):n===1||last.coverage===true?'None':last.coverage===null?'Incomplete '+depth+' evidence':'Missing cumulative core by '+depth;
 return {mode,natal,mdMatch,gate,match,firstComplete,block,rows,covered:last.covered,missing:last.missing};
}
function audit(c,w,depth='SD'){
 if(!c||c.recordOnly||!w||!valid(c.route?.core)||!c.route.core.length||!levels.includes(depth))return null;
 const core=uniq(c.route.core),n=c.natal??{},layerHits=Object.fromEntries(['nlHouses','slHouses','sslHouses'].map(k=>[k,hits(n.cslLayers?.[k],core)])),rows=[];
 for(const [i,k] of keys.slice(0,levels.indexOf(depth)+1).entries()){const q=c.planets?.[w[k]];rows.push({level:levels[i],lord:w[k],nl:q?.nl??null,sl:q?.sl??null,ssl:q?.ssl??null,NL:hits(q?.nlHouses,core),SL:hits(q?.slHouses,core),SSL:hits(q?.sslHouses,core)});}
 const methods=Object.fromEntries(Object.keys(METHODS).map(k=>{if(METHODS[k][1]!=='legacy')return [k,progressive(c,w,depth,k)];const q=root.AGENT82_EVENT_CASCADE.evaluate(c,w,k),i=levels.indexOf(depth)+1,j=q.gates.slice(0,i+1).findIndex(x=>x!==true);return [k,{match:q.gates[i]??null,block:j<0?'None':(j===0?'Natal CSL':levels[j-1])+(q.gates[j]===null?' unavailable':' gate'),natal:q.raw[0],mdMatch:q.raw[1],covered:null,missing:null}];}));
 return {depth,core,natal:{cusp:n.cusp,csl:n.csl,base:n.base,full:n.full??null,anchor:n.anchor??null,any:any(n.base,core),hits:hits(n.base,core),missing:valid(n.base)?core.filter(h=>!n.base.includes(h)):null,layers:layerHits},rows,methods};
}
function range(r,c,start,end,depth='SD',reference=start){
 if(!c||c.recordOnly||!Number.isFinite(start)||!Number.isFinite(end)||end<=start||!levels.includes(depth))return null;
 const parts=root.AGENT82_EVENT_CASCADE.partitions(r.a82.tree,start,end),result=Object.fromEntries(Object.keys(METHODS).map(k=>[k,{matched:0,notMet:0,unknown:0,windows:[],blocks:{}}])),memo=new Map();let covered=0;
 for(const w of parts){const k=keys.slice(0,levels.indexOf(depth)+1).map(x=>w[x]).join('|');let a=memo.get(k);if(!a){a=audit(c,w,depth);memo.set(k,a);}if(!a)continue;const d=w.end-w.start;covered+=d;
 for(const [key,z] of Object.entries(a.methods)){const p=result[key],status=z.match===true?'matched':z.match===false?'notMet':'unknown';p[status]+=d;p.blocks[z.block]=(p.blocks[z.block]??0)+d;if(z.match===true){const last=p.windows.at(-1);if(last&&last.end===w.start&&last.lords===k)last.end=w.end;else p.windows.push({start:w.start,end:w.end,lords:k});}}}
 for(const p of Object.values(result)){p.unknown+=Math.max(0,end-start-covered);p.dayMatch=p.matched>0?true:p.unknown>.1?null:false;p.count=p.windows.length;}
 return {start,end,reference,depth,covered,methods:result};
}
function snapshot(c,w,depth){const a=audit(c,w,depth);return a?{version:'109.0',depth,core:a.core,natal:a.natal,methods:Object.fromEntries(Object.entries(a.methods).map(([k,v])=>[k,{match:v.match,block:v.block,md:v.mdMatch,missing:v.missing}])),rows:a.rows}:null;}
root.AGENT109_DIAGNOSTICS=Object.freeze({METHODS,POLICY,audit,range,snapshot,progressive});
if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT109_DIAGNOSTICS;
})(typeof window!=='undefined'?window:globalThis);
