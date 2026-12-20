/* Agent43 · natal yoga structural conditions, actual Dasha intervals, and
 * bounded point-in-time KP/Gochar/SBC/Varshaphala cross-checks.
 * Symbolic interpretation only; no scientifically validated event forecast. */
(function(root){
'use strict';
const G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],C=G.slice(0,7),F=Number.isFinite,DAY=86400000,HOUR=3600000,MAX=72,MAX_ANNUAL=10,PAGE=16,MIN_YEAR=1000,MAX_YEAR=9998;
const SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const AS={Sun:[7],Moon:[7],Mars:[4,7,8],Mercury:[7],Jupiter:[5,7,9],Venus:[7],Saturn:[3,7,10]};
const mod=(x,n)=>(x%n+n)%n,sign=x=>F(x)?Math.floor(mod(x,360)/30):null,house=(s,a)=>Number.isInteger(s)&&Number.isInteger(a)?mod(s-a,12)+1:null,validHouse=x=>Number.isInteger(x)&&x>=1&&x<=12;
const unique=a=>[...new Set(a)],hs=a=>unique((a||[]).filter(validHouse)).sort((x,y)=>x-y),triAnd=a=>a.includes(false)?false:a.includes(null)?null:true,triStatus=x=>x===true?'matched':x===false?'unmatched':'incomplete';
const TONES={supportive:'Supportive links',challenging:'Challenging links',mixed:'Mixed links',neutral:'No listed links',undetermined:'Incomplete'};
const tone=t=>Object.hasOwn(TONES,t)?t:'undetermined',grade=(a)=>a.some(x=>tone(x)==='undetermined')?'undetermined':a.some(x=>x==='mixed')||a.includes('supportive')&&a.includes('challenging')?'mixed':a.includes('supportive')?'supportive':a.includes('challenging')?'challenging':'neutral';
const fmt=(x,o=0)=>F(x)&&F(o)?new Date(x+o*HOUR).toISOString().slice(0,19).replace('T',' '):'—',esc=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const birthKey=b=>[b?.date instanceof Date?+b.date:b?.date,b?.time,b?.lat,b?.lon,b?.utcOff,b?.ayan,b?.ephem,b?.useComputed,root.NODE_MODE,!!root.sweLoaded].join('|');
function calendarRange(startDay,endDay,offset){
 if(!F(offset)||Math.abs(offset)>14)return null;
 function day(x){if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x)||+x.slice(0,4)<MIN_YEAR||+x.slice(0,4)>MAX_YEAR)return null;const t=Date.parse(x+'T00:00:00Z');return F(t)&&new Date(t).toISOString().slice(0,10)===x?t-offset*HOUR:null;}
 const start=day(startDay),last=day(endDay);return F(start)&&F(last)&&start<=last?{start,end:last+DAY,offset}:null;
}
// Every complete MD/AD/PD interval retained in chronological order.
// Convert fractional boundaries to integer ms using ceil on BOTH ends.
function flatten(tree,start,end){
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=end||!Array.isArray(tree)||!tree.length)throw Error('Invalid selected range or missing Dasha tree.');
 const out=[],valid=x=>x&&G.includes(x.lord)&&F(x.start)&&F(x.end)&&x.start<x.end;
 for(const m of tree){if(!valid(m)||!Array.isArray(m.ads))throw Error('Invalid MD interval.');
  for(const a of m.ads){if(!valid(a)||a.start<m.start||a.end>m.end||!Array.isArray(a.pds))throw Error('Invalid AD interval.');
   for(const p of a.pds){if(!valid(p)||p.start<a.start||p.end>a.end)throw Error('Invalid PD interval.');
    const lo=Math.ceil(Math.max(start,p.start)),hi=Math.ceil(Math.min(end,p.end));
    if(lo>=hi)continue;
    out.push({start:lo,end:hi,md:m.lord,ad:a.lord,pd:p.lord,rawStart:p.start,rawEnd:p.end,
     periods:[{level:'MD',lord:m.lord,start:m.start,end:m.end},{level:'AD',lord:a.lord,start:a.start,end:a.end},{level:'PD',lord:p.lord,start:p.start,end:p.end}]});
   }
  }
 }
 out.sort((a,b)=>a.start-b.start||a.end-b.end);
 let cursor=start;const gaps=[];
 for(let i=0;i<out.length;i++){const w=out[i];if(w.start<cursor)throw Error('Overlapping Dasha intervals.');if(w.start>cursor)gaps.push({start:cursor,end:w.start});w.index=i;cursor=w.end;}
 if(cursor<end)gaps.push({start:cursor,end});
 return {windows:out,gaps,coveredMs:out.reduce((a,b)=>a+b.end-b.start,0)};
}
const patternID=id=>/^(MAHAPURUSHA_|GAJAKESARI_|PRISRI_(CHANDRA_MANGALA|SARASWATI|VIPARITA_))/.test(id);
function patterns(natal,ph,extended,inference,strength,expanded=null){
 const rows=inference?.rows;if(!Array.isArray(rows)||!ph?.asc)return null;
 const p=natal.planets,records=ph.records,sr=strength?.rows??[],candidates=[];
 function build(id,title,status,participants,rules,kind,explicit=[],related=[]){
  participants=unique(participants.filter(g=>G.includes(g)));
  const planetRows=participants.map(g=>{const q=records[g],s=sr.find(x=>x.planet===g),x=extended?.planets?.find(x=>x.planet===g);
   return {planet:g,house:q?.house??null,owned:q?.owned??[],d1:q?.dignity?.label??null,nature:q?.nature?.tone??null,combust:q?.combust?.active??null,motion:q?.motion?.label??null,
    war:s?.conditions?.war?.length??null,d9:x?.d9??null,d10:x?.d10??null,sthana:s?.sthana??null,fullStrength:null};
  });
  const core=hs(explicit.length?explicit:planetRows.map(x=>x.house)),support=hs(planetRows.flatMap(x=>[x.house,...x.owned])).filter(x=>!core.includes(x));
  const competing=[6,8,12].filter(x=>!core.includes(x)&&!support.includes(x));
  const constraints=planetRows.flatMap(x=>[...(x.combust===true?['Combust '+x.planet]:[]),...(x.d1==='Debilitated sign'?['Debility '+x.planet]:[]),...(x.war>0?['Unresolved war '+x.planet]:[]),...(x.d9?.sign&&x.d9?.house?[]:['D9 unavailable '+x.planet])]);
  return {id,title,status,kind,participants,related,core,support,competing,planetRows,constraints,rules,windows:[],counts:{},route:{core,support,competing},fullStrength:'Not established'};
 }
 const asRule=r=>({id:r.id,title:r.title,status:r.status,source:r.sourceInfo?.label??r.source,text:r.text,trace:r.trace??[]});
 for(const r of rows.filter(x=>patternID(x.id)&&!x.id.startsWith('GAJAKESARI_')&&!(expanded&&x.id.includes('VIPARITA')))){
  const kind=r.id.startsWith('MAHAPURUSHA_')?'Structural formation':'Placement candidate';
  const p=r.participants||[];
  const explicit=hs(r.target?.houses??[]);
  const rules=[asRule(r)];
  if(r.id==='PRISRI_SARASWATI'){
   const j=inference.facts?.planets?.Jupiter,q=records.Jupiter?.dignity?.relation?.natural,qual=j?.own===true||j?.exalted===true||q==='Friend'?true:j?.own==null||j?.exalted==null||!q?null:false;
   const val=triAnd([r.status==='matched'?true:r.status==='unmatched'?false:null,qual]);
   rules.push({id:'SARASWATI_DIGNITY',title:'Jupiter dignity qualifier',status:triStatus(val),source:'Agent41 explicit local qualifier',text:'Placement + Jupiter own/exalted or naturally friendly sign; not complete classical formation.',trace:[{fact:'Jupiter dignity / natural relation',actual:qual,expected:true,result:qual}]});
  }
  candidates.push(build(r.id,r.title,r.status,p,rules,kind,explicit));
 }
 // Candidate and strict Gajakesari checks are one yoga, not two votes.
 const g=rows.filter(r=>r.id==='GAJAKESARI_CANDIDATE'||r.id==='GAJAKESARI_STRICT');
 if(g.length){const candidate=g.find(x=>x.id==='GAJAKESARI_CANDIDATE'),strict=g.find(x=>x.id==='GAJAKESARI_STRICT'),status=strict?.status==='matched'?'matched':candidate?.status??strict?.status??'incomplete';
  candidates.push(build('GAJAKESARI','Gajakesari Yoga',status,['Jupiter','Moon'],g.map(asRule),strict?.status==='matched'?'Strict registry conditions':'Angular candidate'));
 }
 // Preserve Agent41's explicitly labelled local Budha-Aditya screens.
 const sun=sign(p.Sun?.sid),mer=sign(p.Mercury?.sid),same=sun==null||mer==null?null:sun===mer,combust=records.Mercury?.combust?.active??null,strict=triAnd([same,combust==null?null:!combust]);
 candidates.push(build('BUDHA_ADITYA','Budha-Aditya · same-sign screen',triStatus(same),['Sun','Mercury'],[
  {id:'BUDHA_CONTEXT',title:'Same-sign placement',status:triStatus(same),source:'Agent41 local placement screen',text:'Sun and Mercury share a sign.',trace:[{fact:'D1 same sign',actual:same,expected:true,result:same}]},
  {id:'BUDHA_NONCOMBUST',title:'Local non-combust qualifier',status:triStatus(strict),source:'Agent41 local qualifier',text:'Same sign and Mercury outside configured combustion orb; not universally required.',trace:[{fact:'Mercury combustion',actual:combust,expected:false,result:combust==null?null:!combust}]}], 'Placement candidate'));
 // Agent42 mitigation checks retain actual debility; supporting lords
 // are listed separately rather than automatically activating their Dasha.
 for(const c of expanded?[]:strength?.cancellation??[]){
  candidates.push(build('NEECHA_'+c.planet,c.planet+' · Neechabhanga mitigation',triStatus(c.result),[c.planet],
   c.checks.map(k=>({id:k.id,title:k.text,status:triStatus(k.value),source:'Phaladeepika 7.26–30 · Agent42 screen',text:k.text,trace:[{fact:'Condition',actual:k.value,expected:true,result:k.value}]})),
   'Mitigation candidate',[],unique([c.debilityLord,c.exaltationLord])));
 }
 // Expanded Agent44 results: include matched/incomplete primary routes only.
 // Group identical family/planet associations into one track, keeping
 // every contributing house-specific row in the detail trace.
 if(expanded?.rows){
  const grouped=new Map();
  for(const r of expanded.rows.filter(x=>x.status!=='unmatched')){
   const key=r.family+'_'+r.participants.slice().sort().join('_');
   if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(r);
  }
  for(const [key,rr] of grouped){
   const matched=rr.filter(x=>x.status==='matched'),base=matched.length?matched:rr;
   const p=build('X44_'+key,rr[0].family+' · '+rr[0].participants.join(' + '),matched.length?'matched':'incomplete',rr[0].participants,
    rr.map(x=>({id:x.id,title:x.title,status:x.status,source:x.source.label,text:x.kind+' · '+x.theme,trace:x.checks.map(c=>({fact:c.name,actual:c.actual,expected:true,result:typeof c.value==='boolean'?c.value:null}))})),
    'Agent44 relation / mitigation candidate',hs(base.flatMap(x=>x.targets)),unique(base.flatMap(x=>x.related??[])));
   p.constraints=unique([...p.constraints,...base.flatMap(x=>x.cautions??[])]);
   p.expandedCaution=base.some(x=>x.tone==='mixed'||x.tone==='challenging');
   candidates.push(p);
  }
 }
 // D9/D10 are verification context, never added as independent votes.
 return candidates;
}
function periodEvidence(y,w,profiles,K=root.KUNDLI_REPORT,cache=new Map()){
 const levels=w.periods.map(x=>{
  if(!cache.has(x.lord)){
   const p=profiles?.[x.lord]??null,check=y.core.length&&K?.periodKpCheck?K.periodKpCheck(p,y.route):null;
   cache.set(x.lord,{profile:p?{star:p.star,sub:p.sub,ssl:p.ssl,starHouses:p.starHouses,subHouses:p.subHouses,sslHouses:p.sslHouses,combined:p.combined}:null,check});
  }
  return {level:x.level,lord:x.lord,participant:y.participants.includes(x.lord),related:y.related.includes(x.lord),...cache.get(x.lord)};
 });
 const active=levels.filter(l=>l.participant).map(x=>x.level),related=levels.filter(l=>l.related&&!l.participant).map(x=>x.level);
 // Require actual participant's own stellar/sub route for a positive
 // Dasha KP link; expose all other period-lord links for context.
 const direct=levels.filter(x=>x.participant);
 const incomplete=direct.some(x=>!x.check||x.check.status==='undetermined'),positive=direct.some(x=>x.check?.matched),negative=direct.some(x=>['star','sub','ssl'].some(k=>x.check?.[k]?.competing?.length));
 const status=incomplete?'undetermined':positive&&negative?'mixed':positive?'supportive':negative?'challenging':'neutral';
 return {active,related,levels,status,matched:direct.some(x=>x.check?.matched),formation:y.status,eligible:y.status==='matched'&&active.length>0};
}
const evenly=(a,n)=>n<=0||!a.length?[]:n>=a.length?[...a]:n===1?[a[Math.floor((a.length-1)/2)]]:unique(Array.from({length:n},(_,i)=>a[Math.round(i*(a.length-1)/(n-1))]));
function samplePlan(yogas,intervals,max=MAX){
 max=F(max)?Math.min(MAX,Math.max(0,Math.floor(max))):MAX;
 const ids=unique(yogas.flatMap(y=>y.windows.filter(w=>w.eligible).map(w=>w.index))).sort((a,b)=>a-b);
 const chosen=new Set();
 // Reserve one representative interval per matched yoga when feasible,
 // counting shared choices once; fill remaining slots across whole range.
 for(const y of yogas){const all=y.windows.filter(w=>w.eligible).map(w=>w.index);if(!all.length||all.some(i=>chosen.has(i))||chosen.size>=max)continue;chosen.add(all[Math.floor((all.length-1)/2)]);}
 const remaining=ids.filter(i=>!chosen.has(i));for(const i of evenly(remaining,max-chosen.size))chosen.add(i);
 const tasks=[...chosen].sort((a,b)=>a-b).map(index=>{const w=intervals[index];return {index,at:w.start+Math.floor((w.end-w.start-1)/2),start:w.start,end:w.end};});
 return {tasks,eligible:ids.length,capped:tasks.length<ids.length};
}
// One astronomical snapshot per sampled interval, shared across every
// yoga. SBC receives exactly the same transits used for the other checks.
function snapshot(at,natal,birth,periods){
 const I=root.INTEGRATED_EVENT_TIMING,E=root.SARVATOBHADRA_ENGINE,UI=root.SBC_UI;
 if(!birth?.ayan||birth.ayan==='tropical'||!birth.ephem)throw Error('A sidereal ephemeris is required.');
 if(birth.ephem==='swiss'&&(!root.sweLoaded||!root.swe))throw Error('Swiss Ephemeris unavailable; no fallback.');
 const raw=UI?.transitAt?{positions:UI.transitAt(new Date(at),{birth}),source:birth.ephem==='swiss'?'Swiss Ephemeris':'Configured approximate ephemeris'}:I?.transitProvider(at,birth);
 if(!raw?.positions)throw Error('Transit snapshot unavailable.');
 let sbc={error:'Complete Swiss SBC provider unavailable.'};
 if(birth.ephem==='swiss'&&E?.evaluate)try{sbc={report:E.evaluate({natal:natal.planets,asc:natal.asc,transits:raw.positions,dasha:periods.map(x=>({level:x.level,lord:x.lord})),options:{motion:'rau',nature:'rau',abhijit:true,anchorBasis:'birth'}})};}catch(e){sbc={error:e.message};}
 return {...raw,sbc};
}
function gochara(raw,natal,y,P=root.NATAL_PHALADESH){
 const a=sign(natal.asc?.sid),p=raw?.positions,targets=hs([...y.core,...y.support]);
 if(!p||a==null||!P?.nature||!targets.length)return {status:'undetermined',rows:[],reason:'Missing transit, natal target or nature data.'};
 const rows=C.map(g=>{const s=sign(p[g]?.sid),h=house(s,a);
  if(h==null)return {planet:g,status:'undetermined',contacts:[],participantContacts:[]};
  const matches=targets.filter(t=>t===h||AS[g].includes(house(t-1,h-1))),direct=y.planetRows.filter(q=>validHouse(q.house)&&(q.house===h||AS[g].includes(house(q.house-1,h-1)))).map(q=>q.planet);
  const nature=P.nature(g,p),status=matches.length?tone(nature.tone):'neutral';
  return {planet:g,sid:p[g].sid,sign:SIGNS[s],house:h,nature:nature.tone,label:nature.label,contacts:matches,participantContacts:direct,status,role:['Jupiter','Saturn'].includes(g)?'Slow context':'Other classical transit'};
 });
 return {status:grade(rows.map(x=>x.status)),rows,source:raw.source,method:'Occupancy + full classical sign aspects (no node aspects); natural nature, not functional beneficence'};
}
function sbcYoga(raw,natal,y,lords,T=root.EVENT_BOUNDARY_TIMELINE,E=root.SARVATOBHADRA_ENGINE){
 if(!T?.sbcCheck||!E)return {status:'undetermined',reason:'SBC module unavailable.',contacts:[],targets:[]};
 const base=T.sbcCheck(raw?.sbc,natal,y.route,lords);if(base.status==='undetermined')return base;
 const report=raw.sbc.report,map=new Map(base.targets.map(t=>[t.id,{...t,labels:[...t.labels],houses:[...t.houses]}])),contacts=new Map();
 for(const p of y.planetRows){const n=E.nak(natal.planets[p.planet]?.sid,true);if(!n?.gridCell)return {...base,status:'undetermined',reason:'Participant star unavailable.'};
  if(!map.has(n.gridCell))map.set(n.gridCell,{id:n.gridCell,label:p.planet+' natal star',labels:[],houses:[]});
  const q=map.get(n.gridCell);q.labels=unique([...q.labels,p.planet+' · '+n.gridStar]);if(validHouse(p.house))q.houses=hs([...q.houses,p.house]);
 }
 const add=(g,id,dir,kind,nature)=>{const t=map.get(id);if(!t)return;const key=[g,id,dir,kind].join('|');if(!contacts.has(key))contacts.set(key,{planet:g,target:id,labels:t.labels,houses:t.houses,direction:dir,kind,nature,active:lords.includes(g)});};
 for(const ray of report.allRays||[])for(const id of ray.path||[])add(ray.planet,id,ray.direction,'Geometric Vedha',ray.nature);
 for(const c of report.specialContacts||[])if(c.direction!=='Juti')add(c.planet,c.cellId,c.direction,'Special contact',c.nature);
 const rows=[...contacts.values()],benefic=unique(rows.filter(c=>['supportive','mixed'].includes(c.nature)).map(x=>x.planet)),malefic=unique(rows.filter(c=>['challenging','mixed'].includes(c.nature)).map(x=>x.planet));
 return {...base,status:grade(rows.map(x=>x.nature)),targets:[...map.values()],contacts:rows,benefic,malefic,method:'Rau 28-star Vedha + participant natal stars; personal Janma caution separate'};
}
function annualYoga(raw,y,I=root.INTEGRATED_EVENT_TIMING){
 if(!I?.annualCheck)return {status:'undetermined',rows:[],reason:'Annual module unavailable.'};
 const a=I.annualCheck(raw,y.route);
 if(a.status==='undetermined')return a;
 const rows=a.rows.map(x=>({...x,participant:y.participants.includes(x.lord)})),mudda=rows[0];
 if(rows.some(x=>x.impact.status==='undetermined'))return {...a,rows,status:'undetermined',reason:'Incomplete annual house evidence.'};
 // Annual participant and house route are contextual. Only Mudda
 // participant or relevant house supplies the positive annual link.
 const pos=mudda.participant||mudda.impact.relevant,neg=rows.some(x=>x.impact.competing.length);
 return {...a,rows,status:pos&&neg?'mixed':pos?'supportive':neg?'challenging':'neutral',participant:mudda.participant,matched:pos};
}
function sampleTone(y,kp,transitKP,gochar,sbc,annual){
 const layers=[kp,transitKP,gochar,sbc,annual],known=layers.map(x=>tone(x?.status));
 // Unknown input always visible; known positive/negative links retained.
 let status=grade(known),positive=known.some(x=>x==='supportive'||x==='mixed'),negative=known.some(x=>x==='challenging'||x==='mixed');
 const constraint=!!y.expandedCaution||y.constraints.some(x=>/^(Combust|Debility|Unresolved war)/.test(x));
 if(status!=='undetermined'&&positive&&constraint){status='mixed';negative=true;}
 return {status,positive,negative,missing:known.filter(x=>x==='undetermined').length,natalConstraint:constraint};
}
async function evaluate(natal,opts={}){
 const K=root.KUNDLI_REPORT,P=root.NATAL_PHALADESH,E=root.PHALADESH_EXTENDED,SH=root.SHASTRA_INFERENCE,ST=root.STRENGTH_PROFILE,I=root.INTEGRATED_EVENT_TIMING;
 const birth=opts.birth??root.BIRTH,start=opts.start,end=opts.end,offset=opts.offset??birth?.utcOff;
 const empty={start,end,offset,yogas:[],intervals:[],samples:[],status:'unavailable'};
 if(!natal?.planets||!F(natal?.asc?.sid)||birth?.ayan==='tropical'||!K||!P||!E||!SH||!ST||!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=end||Math.max(Math.abs(start),Math.abs(end))>8.64e15-DAY||!F(offset)||Math.abs(offset)>14)return {...empty,error:'Sidereal natal chart, valid range and shared engines are required.'};
 const key=birthKey(birth),ok=()=> (opts.live?.()??true)&&(opts.testProvider===true||birthKey(root.BIRTH)===key),pause=opts.yieldUI??(()=>new Promise(r=>setTimeout(r,0)));
 if(!ok())return {...empty,status:'cancelled'};
 const at=opts.at??K.birthInstant(),tree=opts.tree??K.dateTree(at,natal.planets.Moon?.sid);
 let schedule;try{schedule=flatten(tree,start,end);}catch(e){return {...empty,error:e.message};}
 const ph=opts.phaladesh??P.evaluate(natal,{birth}),ex=opts.extended??E.evaluate(natal,{phaladesh:ph,birth,reference:start}),inf=opts.inference??SH.evaluate(natal,{phaladesh:ph,extended:ex,birth,reference:start}),strength=opts.strength??ST.evaluate(natal,{birth,at,reference:start,phaladesh:ph,extended:ex,inference:inf});
 const expanded=opts.includeExpanded?root.EXPANDED_CLASSICAL_YOGAS?.evaluate(natal,{birth,phaladesh:ph,extended:ex}):null;
 const yogas=patterns(natal,ph,ex,inf,strength,expanded?.rows?.length?expanded:null);if(!yogas)return {...empty,error:'Yoga registry unavailable.'};
 // Directly reuse KP natal profile computation; do NOT run unrelated
 // event cusp promise searches or invent yoga-specific KP cusp promises.
 let data=opts.kpData??K.kpData(natal,birth),profiles={};
 if(!data?.error&&!data?.warning&&data?.byPlanet&&data?.positions)for(const g of G)try{profiles[g]=K.planetKpProfile(g,data);}catch(_){profiles[g]=null;}
 const kpComplete=G.every(g=>profiles[g]),kpReason=data?.error??data?.warning??(!kpComplete?'Some Placidus planet profiles unavailable.':null);
 for(const y of yogas){
  const cache=new Map();y.windows=schedule.windows.map(w=>({index:w.index,start:w.start,end:w.end,...periodEvidence(y,w,profiles,K,cache)}));
  y.counts={intervals:y.windows.length,eligible:y.windows.filter(w=>w.eligible).length,md:y.windows.filter(w=>w.eligible&&w.active.includes('MD')).length,ad:y.windows.filter(w=>w.eligible&&w.active.includes('AD')).length,pd:y.windows.filter(w=>w.eligible&&w.active.includes('PD')).length,sampled:0};
 }
 const plan=samplePlan(yogas,schedule.windows,opts.maxSamples),annualProvider=opts.annualProvider??I?.makeAnnualProvider(natal,birth,{maxYears:MAX_ANNUAL}),snap=opts.snapshot??snapshot;
 // Spread exact annual-return requests evenly over occupied civil years
 // rather than exhausting the cap at the earliest years. Reuse containing
 // return interval and Mudda list for ALL sample points inside it.
 const buckets=new Map();for(const t of plan.tasks){const year=new Date(t.at+offset*HOUR).getUTCFullYear();if(!buckets.has(year))buckets.set(year,[]);buckets.get(year).push(t.at);}
 const annualTasks=buckets.size>MAX_ANNUAL?evenly([...buckets.values()],MAX_ANNUAL).map(a=>a[Math.floor((a.length-1)/2)]):plan.tasks.map(t=>t.at);
 const annualContexts=[],annualErrors=new Map();let annualCalls=0;
 for(const t of annualTasks){if(!ok())return {...empty,status:'cancelled'};if(annualContexts.some(q=>t>=q.start&&t<q.end))continue;if(annualContexts.length>=MAX_ANNUAL)break;
  let q;try{q=annualProvider?.at(t);}catch(e){q={error:e.message};}annualCalls++;
  if(q&&!q.error&&F(q.start)&&F(q.end)&&q.start<=t&&t<q.end&&Array.isArray(q.mudda))annualContexts.push(q);else annualErrors.set(t,q?.error??'Return interval unavailable.');
  if(annualCalls%3===0){opts.onProgress?.({phase:'annual',done:annualCalls,total:annualTasks.length});await pause();}
 }
 const getAnnual=t=>{const q=annualContexts.find(q=>t>=q.start&&t<q.end);return q?{...q,active:q.mudda.find(x=>t>=x.start&&t<x.end)}:{error:annualErrors.get(t)??'Annual interval not sampled or unavailable (10-chart limit).'};};
 const pointRows=[];let calls=0;
 for(const task of plan.tasks){
  if(!ok())return {...empty,status:'cancelled'};
  const w=schedule.windows[task.index],lords=[w.md,w.ad,w.pd];let raw;
  try{raw=snap(task.at,natal,birth,w.periods);}catch(e){raw={error:e.message,sbc:{error:e.message}};}calls++;
  const ann=getAnnual(task.at),entries=[];
  for(const y of yogas){
   const parent=y.windows[task.index];if(!parent?.eligible)continue;
   const kp={status:parent.status,matched:parent.matched},tr=I?.transitCheck(raw,profiles,y.route,lords)??{status:'undetermined',rows:[]};
   // Only Sun/Moon are fast KP trigger screens. Partial overlap is not
   // a positive trigger; competing fields remain a separate warning.
   const fast=tr.rows.filter(x=>x.planet==='Sun'||x.planet==='Moon'),pos=fast.some(x=>x.matched),neg=fast.some(x=>x.competing?.length);
   tr.contextStatus=tr.status;tr.status=fast.length!==2||fast.some(x=>x.status==='undetermined')?'undetermined':pos&&neg?'mixed':pos?'supportive':neg?'challenging':'neutral';
   const go=gochara(raw,natal,y),sbc=sbcYoga(raw,natal,y,lords),annual=annualYoga(ann,y),result=sampleTone(y,kp,tr,go,sbc,annual);
   const s={at:task.at,index:task.index,yoga:y.id,periodKP:kp,transitKP:tr,gochar:go,sbc,annual,...result};
   parent.sample=s;y.counts.sampled++;entries.push({yoga:y.id,status:s.status,missing:s.missing});
  }
  pointRows.push({...task,source:raw?.source??'Unavailable',entries});
  if(calls%4===0){opts.onProgress?.({phase:'samples',done:calls,total:plan.tasks.length});await pause();}
 }
 if(!ok())return {...empty,status:'cancelled'};
 const report={status:'calculated',start,end,offset,at,yogas,intervals:schedule.windows,gaps:schedule.gaps,coveredMs:schedule.coveredMs,samples:pointRows,plan:{eligible:plan.eligible,sampled:plan.tasks.length,capped:plan.capped},calls,annualCalls,annualCharts:annualContexts.length,kpComplete,kpReason,source:pointRows.length?unique(pointRows.map(x=>x.source)).join(' / '):'No eligible samples',ruleCount:yogas.length,formationCounts:{matched:yogas.filter(x=>x.status==='matched').length,unmatched:yogas.filter(x=>x.status==='unmatched').length,incomplete:yogas.filter(x=>x.status==='incomplete').length}};
 if(schedule.gaps.length||!kpComplete||pointRows.some(x=>x.entries.some(s=>s.status==='undetermined'))||plan.capped||report.formationCounts.incomplete)report.status='partial';
 return report;
}

// Original offline UI: structural interval bands and sample markers are
// distinct tracks. No color interpolation between representative instants.
const htext=a=>Array.isArray(a)?a.map(h=>'H'+h).join(', ')||'None':'—',text=a=>a?.length?a.join(', '):'—';
const badge=(t,label)=>'<span class="la-badge" data-la-tone="'+tone(t)+'">'+esc(label??TONES[tone(t)])+'</span>',formation=s=>badge(s==='matched'?'supportive':s==='unmatched'?'neutral':'undetermined',s==='matched'?'Structural match':s==='unmatched'?'Not formed':'Incomplete');
const table=(head,rows,label)=>'<div class="la-scroll" role="region" aria-label="'+esc(label)+'" tabindex="0"><table class="la-table la-kp-table"><thead><tr>'+head.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((x,i)=>i===0?'<th scope="row">'+x+'</th>':'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const det=(title,body)=>'<details class="la-domain"><summary><b>'+esc(title)+'</b></summary><div class="la-domain-body">'+body+'</div></details>',para=(t,v)=>'<p><b>'+esc(t)+':</b> '+esc(v)+'</p>';
const percent=(x,r)=>Math.max(0,Math.min(100,100*(x-r.start)/(r.end-r.start)));
function bands(windows){
 const result=[];for(const w of windows){if(!w.eligible)continue;const last=result.at(-1);if(last&&last.end===w.start)last.end=w.end;else result.push({start:w.start,end:w.end});}return result;
}
function timeline(r,focus=null){
 const ys=focus?[focus]:r.yogas.filter(y=>y.status==='matched');
 const style=w=>'left:'+percent(w.start,r).toFixed(5)+'%;width:'+(percent(w.end,r)-percent(w.start,r)).toFixed(5)+'%';
 const gaps=r.gaps.map(g=>'<i class="yt-gap" style="'+style(g)+'" title="Dasha coverage unavailable"></i>').join('');
 const axis='<div class="yt-axis"><span></span><div>'+[0,.25,.5,.75,1].map(f=>'<span>'+esc(fmt(Math.round(r.start+(r.end-r.start)*f)-(f===1?1:0),r.offset).slice(0,10))+'</span>').join('')+'</div></div>';
 if(!ys.length)return '<p>No structural yoga match in the selected registry; no activation bands drawn.</p>';
 return '<div class="yt-scroll" role="region" tabindex="0" aria-label="Yoga period bands and sample points"><div class="yt-graph">'+axis+ys.map(y=>'<div class="yt-row"><div><b>'+esc(y.title)+'</b><small>'+y.counts.eligible+' eligible · '+y.counts.sampled+' sampled</small></div><div><div class="yt-track" aria-label="Dasha participation">'+gaps+bands(y.windows).map(w=>'<i class="yt-active" style="'+style(w)+'" title="'+esc(fmt(w.start,r.offset)+' – '+fmt(w.end,r.offset)+' · yoga participant active')+'"></i>').join('')+'</div><div class="yt-points" aria-label="Sampled evidence points">'+y.windows.filter(w=>w.sample).map(w=>'<i class="yt-point" data-la-tone="'+tone(w.sample.status)+'" style="left:'+percent(w.sample.at,r).toFixed(5)+'%" title="'+esc(fmt(w.sample.at,r.offset)+' · '+TONES[tone(w.sample.status)])+'"></i>').join('')+'</div></div></div>').join('')+'</div></div><div class="yt-legend"><span><i class="yt-key"></i> Dasha participant</span><span><i class="yt-gap-key"></i> Dasha coverage missing</span><span>Bottom track: sampled instants only</span>'+Object.keys(TONES).map(t=>badge(t)).join('')+'</div>';
}
function ruleDetails(y){
 return y.rules.map(q=>det(q.title+' · '+q.status,para('Source',q.source)+para('Rule',q.text)+table(['Condition','Observed','Required','Check'],q.trace.map(t=>[esc(t.fact),esc(t.actual),esc(JSON.stringify(t.expected)),t.result===true?badge('supportive','Pass'):t.result===false?badge('neutral','No match'):badge('undetermined')]),'Rule predicate trace'))).join('');
}
function profileCell(p,k){return esc(p?.[k])+'<small class="la-subline">'+esc(htext(p?.[k+'Houses']))+'</small>';}
function periodDetail(w,r){
 return table(['Dasha level','Exact interval (clipped lifetime tree)','Participant','Star / houses','Sub / houses','SSL / houses','KP check'],w.levels.map((l,i)=>{
  const p=r.intervals[w.index].periods[i];return [esc(l.level+' '+l.lord),esc(fmt(p.start,r.offset)+' – '+fmt(p.end,r.offset)),badge(l.participant?'supportive':l.related?'mixed':'neutral',l.participant?'Direct':l.related?'Related only':'No'),profileCell(l.profile,'star'),profileCell(l.profile,'sub'),profileCell(l.profile,'ssl'),badge(l.check?.status??'undetermined',l.check?.matched?'Star + Sub route match':undefined)];
 }),'Dasha stellar and sub-lord evidence');
}
function sampleDetail(s,r){
 if(!s)return '<p>Not sampled. No transit, SBC or annual conclusion for this interval.</p>';
 return '<h4>Representative instant '+esc(fmt(s.at,r.offset))+'</h4>'+badge(s.status)+para('Evidence flags','Positive '+(s.positive?'yes':'no')+' · competing '+(s.negative?'yes':'no')+' · incomplete layers '+s.missing+' · natal caution '+(s.natalConstraint?'yes':'no'))+
 '<h4>Transit KP star / sub / SSL</h4>'+table(['Planet','Role','Star / houses','Sub / houses','SSL / houses','Active period ruler','Fast trigger'],(s.transitKP.rows||[]).map(x=>[esc(x.planet),esc(x.role),profileCell(x,'star'),profileCell(x,'sub'),profileCell(x,'ssl'),esc(text(x.active)),badge(x.status,x.matched&&['Sun','Moon'].includes(x.planet)?'Fast match':undefined)]),'Transit KP links')+
 '<h4>Classical Gochara contacts</h4>'+table(['Planet','Sign / house','Nature','Target houses','Natal participants','Indication'],s.gochar.rows.map(x=>[esc(x.planet),esc(x.sign)+' / '+esc(x.house?'H'+x.house:'—'),esc(x.label),esc(htext(x.contacts)),esc(text(x.participantContacts)),badge(x.status)]),'Classical transit occupancy and aspect')+
 '<h4>Varshaphala · actual return-to-return interval</h4>'+(s.annual.rows?.length?para('Annual year',s.annual.year+' · '+fmt(s.annual.start,r.offset)+' – '+fmt(s.annual.end,r.offset))+table(['Annual factor','Lord / house','Yoga participant','Core / support / competing','Indication'],s.annual.rows.map(x=>[esc(x.role),esc(x.lord)+' / '+esc(x.house?'H'+x.house:'—'),esc(x.participant?'Yes':'No'),esc(htext(x.impact.core)+' / '+htext(x.impact.support)+' / '+htext(x.impact.competing)),badge(x.impact.status)]),'Annual context'):para('Coverage',s.annual.reason??'Unavailable'))+
 '<h4>Sarvatobhadra Chakra · Rau Vedha</h4>'+para('Target cells',(s.sbc.targets||[]).map(x=>x.labels?.join(' / ')??x.label).join('; ')||'Unavailable')+para('Benefic / malefic',text(s.sbc.benefic)+' / '+text(s.sbc.malefic))+para('Separate Janma caution',text(s.sbc.challengingJanma))+
 (s.sbc.contacts?.length?table(['Transit graha','Target cell','Direction / mechanism','Nature','Dasha lord'],s.sbc.contacts.map(c=>[esc(c.planet),esc(c.labels.join(' / ')),esc(c.direction+' · '+c.kind),badge(c.nature),esc(c.active?'Yes':'No')]),'SBC target Vedhas'):para('Coverage',s.sbc.reason??'No listed contact'));
}
function selection(r,id,filter='active',page=0){
 const y=r.yogas.find(x=>x.id===id)??r.yogas.find(x=>x.status==='matched')??r.yogas[0];
 if(!y)return {y:null,rows:[],total:0,page:0,pages:1};
 const rows=y.windows.filter(w=>filter==='all'||filter==='active'&&w.eligible||filter==='sampled'&&w.sample||Object.hasOwn(TONES,filter)&&w.sample?.status===filter);
 const pages=Math.max(1,Math.ceil(rows.length/PAGE)),p=Math.max(0,Math.min(pages-1,Number.isInteger(page)?page:0));
 return {y,rows:rows.slice(p*PAGE,(p+1)*PAGE),total:rows.length,page:p,pages};
}
function focusHTML(r,id,filter='active',page=0){
 const v=selection(r,id,filter,page),y=v.y;if(!y)return '<p>No yoga available.</p>';
 const naive=(x)=>x?esc(x.sign)+' H'+esc(x.house)+'<small class="la-subline">Tulya H'+esc(x.tulya)+'</small>':'—';
 const rowStatus=w=>w.formation==='incomplete'?badge('undetermined','Formation incomplete'):w.formation!=='matched'?badge('neutral','Not formed'):w.eligible?badge('supportive',w.active.join(' + ')+' participant'):badge('neutral','No participant');
 return '<h3>'+esc(y.title)+'</h3>'+formation(y.status)+para('Rule class',y.kind)+para('Dasha participants',text(y.participants)+(y.related.length?'; related mitigation lords (not direct): '+text(y.related):''))+para('D1 target houses','Core '+htext(y.core)+' · supporting '+htext(y.support)+' · off-route dusthana context '+htext(y.competing))+para('Natal restrictions',text(y.constraints)+' · full Shadbala not established')+
 table(['Graha','D1 house / dignity','D1 owned houses','D9','D10','Combustion / motion','Sthana (virupa)'],y.planetRows.map(p=>[esc(p.planet),esc(p.house?'H'+p.house:'—')+' · '+esc(p.d1),esc(htext(p.owned)),naive(p.d9),naive(p.d10),esc(p.combust===true?'Combust':p.combust===false?'Outside configured orb':'Unknown / N/A')+' · '+esc(p.motion),F(p.sthana)?p.sthana.toFixed(2):'—']),'Divisional and strength evidence')+
 det('Natal formation conditions and source trace',ruleDetails(y))+
 timeline(r,y)+
 '<h4>Exact Dasha intervals · '+v.total+' matching view filter</h4><div class="yt-nav"><button type="button" data-yt-page="-1" '+(v.page===0?'disabled':'')+'>Previous</button><span>Page '+(v.page+1)+' of '+v.pages+'</span><button type="button" data-yt-page="1" '+(v.page+1>=v.pages?'disabled':'')+'>Next</button></div>'+
 (v.rows.length?table(['MD / AD / PD','Start','End exclusive','Structural activation','Period KP','Sample instant','Transit KP','Gochara','SBC','Annual','Sample tone'],v.rows.map(w=>{const z=r.intervals[w.index],s=w.sample;return [esc(z.md+' / '+z.ad+' / '+z.pd),esc(fmt(w.start,r.offset)),esc(fmt(w.end,r.offset)),rowStatus(w),badge(w.status),s?esc(fmt(s.at,r.offset)):'Not sampled',s?badge(s.transitKP.status):'—',s?badge(s.gochar.status):'—',s?badge(s.sbc.status):'—',s?badge(s.annual.status):'—',s?badge(s.status):'—'];}),'Yoga interval evidence'):'<p>No intervals match this filter.</p>')+
 v.rows.map(w=>det(fmt(w.start,r.offset)+' · '+r.intervals[w.index].md+' / '+r.intervals[w.index].ad+' / '+r.intervals[w.index].pd,periodDetail(w,r)+sampleDetail(w.sample,r))).join('');
}
const CSS='.yt-scroll{overflow:auto;border:1px solid var(--la-line,#d1d5db);border-radius:8px;padding:8px}.yt-graph{min-width:660px}.yt-axis,.yt-row{display:grid;grid-template-columns:190px 1fr;gap:12px;align-items:center}.yt-axis>div{display:flex;justify-content:space-between;font-size:11px;gap:3px}.yt-row{border-top:1px solid var(--la-line,#d1d5db);padding:8px 0}.yt-row>div:first-child{font-size:12px}.yt-row small{display:block;font-weight:400;font-size:11px;opacity:.85}.yt-track,.yt-points{position:relative;height:15px;background:var(--la-line,#e5e7eb);border-radius:3px}.yt-points{height:13px;background:transparent;margin-top:2px}.yt-active,.yt-gap{position:absolute;top:0;bottom:0;background:#2563eb;border-radius:2px}.yt-gap{background:repeating-linear-gradient(135deg,#94a3b8,#94a3b8 3px,#e2e8f0 3px,#e2e8f0 6px)}.yt-point{position:absolute;top:1px;width:8px;height:8px;border-radius:50%;transform:translateX(-50%);background:var(--la-tone-line,#64748b);outline:1px solid var(--la-bg,#fff)}.yt-point[data-la-tone=supportive]{background:#16a34a}.yt-point[data-la-tone=challenging]{background:#dc2626}.yt-point[data-la-tone=mixed]{background:#d97706}.yt-point[data-la-tone=undetermined]{background:#64748b}.yt-point[data-la-tone=neutral]{background:#94a3b8}.yt-legend,.yt-nav,.yt-controls{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0}.yt-legend{font-size:12px}.yt-key,.yt-gap-key{display:inline-block;width:18px;height:10px;background:#2563eb}.yt-gap-key{background:repeating-linear-gradient(135deg,#94a3b8,#94a3b8 3px,#e2e8f0 3px,#e2e8f0 6px)}.yt-controls label{display:flex;gap:4px;align-items:center;flex-wrap:wrap}.yt-controls select{max-width:100%;background:var(--bg2,#fff);color:var(--text,#111827);border:1px solid var(--la-line,#d1d5db);padding:5px;border-radius:5px}.yt-nav button,.yt-controls button{padding:5px 9px;border:1px solid var(--la-line,#d1d5db);border-radius:5px;color:var(--text,#111827);background:var(--bg2,#fff)}.yt-nav button:disabled{opacity:.45}';
function render(r){
 if(!r?.yogas?.length)return '<section class="la-report"><h2>Yoga activation timeline</h2><p>'+esc(r?.error??'Unavailable')+'</p></section>';
 const selected=r.yogas.find(y=>y.status==='matched')??r.yogas[0],filter=selected.status==='matched'?'active':'all';
 return '<section class="la-report la-phala" data-yoga-timeline><style>'+CSS+'</style><h2>Unified yoga activation timeline</h2><p>Selected natal horoscope · '+esc(fmt(r.start,r.offset))+' to '+esc(fmt(r.end-1,r.offset))+' (UTC offset '+esc(r.offset)+'). Yoga formation and Dasha participation are traditional symbolic evidence, not guaranteed events. Sample colours apply only at the displayed instant.</p>'+
 '<div class="la-house-overview"><div><span>Structural matches</span><b>'+r.formationCounts.matched+' / '+r.ruleCount+'</b></div><div><span>Exact PD intervals</span><b>'+r.intervals.length+'</b></div><div><span>Eligible intervals sampled</span><b>'+r.plan.sampled+' / '+r.plan.eligible+'</b></div><div><span>Annual return charts</span><b>'+r.annualCharts+' / '+MAX_ANNUAL+'</b></div></div>'+
 para('Coverage',(r.coveredMs/DAY).toFixed(1)+' days of '+((r.end-r.start)/DAY).toFixed(1)+' selected; '+r.gaps.length+' uncovered span(s). '+r.source+'. '+(r.plan.capped?'Unsampled eligible intervals remain.':''))+para('KP',r.kpComplete?'Complete natal Placidus planet profiles available. No yoga-specific cusp promise inferred.':r.kpReason??'Incomplete natal KP profiles.')+
 '<h3>All matched yoga tracks</h3>'+timeline(r)+
 '<h3>Natal yoga overview</h3>'+table(['Yoga','Formation','Primary planets','Direct Dasha intervals','Sampled','Rule scope'],r.yogas.map(y=>[esc(y.title),formation(y.status),esc(text(y.participants)),esc(y.counts.eligible),esc(y.counts.sampled),esc(y.kind)]),'All selected registry yoga screens')+
 '<div class="yt-controls"><label>Inspect yoga <select data-yt-focus>'+r.yogas.map(y=>'<option value="'+esc(y.id)+'" '+(y.id===selected.id?'selected':'')+'>'+esc(y.title+' · '+y.status)+'</option>').join('')+'</select></label><label>Show <select data-yt-filter>'+[['active','All direct activation intervals'],['all','All Dasha intervals'],['sampled','Sampled instants only'],...Object.keys(TONES).map(t=>[t,TONES[t]])].map(([k,t])=>'<option value="'+k+'" '+(k===filter?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label><button type="button" data-yt-export>Export all intervals CSV</button></div><div data-yt-detail>'+focusHTML(r,selected.id,filter,0)+'</div>'+
 det('How timing is made · conventions and limits','<p>Formation reuses the Agent37–42 structural registry and mitigation checks. When enabled, Agent44 adds grouped Raja, Dhana, exchange and mitigation candidates; related house-pair checks are retained in one family/participant track. The Gajakesari placement and strict variants share one timeline. Budha-Aditya is a labelled local candidate, not a newly verified verse. D1 core comprises explicit rule houses or participant occupancy, support is their other occupied/owned houses, and remaining 6/8/12 are off-route context only. D9/D10 and partial strength are descriptive, never a second independent vote. Direct MD/AD/PD participation means at least one active lord participates in a matched structural condition; related Neechabhanga lords are not direct activation. An unresolved full Shadbala is not silently treated as sufficient.</p><p>KP uses the existing Placidus planet profiles and period star/Sub-Lord overlap screen for direct participants, with separate SSL links. Transit Sun/Moon use Agent32’s active ruler, core and stellar/sub conditions; Jupiter/Saturn stellar context is displayed, but not a fast trigger. Gochara uses classical sign occupancy and full aspects to target houses; natural benefic/malefic convention is the shared Phaladesh convention. SBC uses Rau motion/nature, natal event-house sign and ruler stars plus participant stars; Janma caution separate. Varshaphala uses exact return-to-return intervals, Mudda house or participant link, year lord/Muntha context. None is a yoga-specific KP cusp promise or proven activation event.</p><p>All half-open MD/AD/PD intervals in the selected lifetime tree are clipped to integer milliseconds (ceil at both boundaries). One midpoint per chosen eligible PD interval, max 72 unique snapshots shared by all yogas; one representative per yoga when feasible, then evenly spaced across the remaining range. Up to 10 exact annual return charts, distributed over sampled civil years for long ranges; only points inside returned intervals are covered. No continuous transit boundary search or interpolation. Context shows supportive/challenging/mixed/neutral with missing layers overriding the combined color. Positive and competing flags are retained; no numerical weight, ranking or probability is assigned. Astrology cannot establish real-world outcomes, including health, investment, safety or legal choices.</p>')+'</section>';
}
function csv(r){
 const quote=x=>'"'+String(x??'').replace(/^[=+@-]/,m=>"'"+m).replace(/"/g,'""')+'"';
 const out=[['Yoga','Formation','Rule scope','Start UTC','End exclusive UTC','MD','AD','PD','Direct participants','Related levels','Period KP','Sample UTC','Transit KP','Gochara','SBC','Annual','Sample tone','Missing layers']];
 for(const y of r.yogas)for(const w of y.windows){const z=r.intervals[w.index],s=w.sample;out.push([y.title,y.status,y.kind,new Date(w.start).toISOString(),new Date(w.end).toISOString(),z.md,z.ad,z.pd,w.eligible?w.active.join('|'):'',w.related.join('|'),w.status,s?new Date(s.at).toISOString():'',s?.transitKP.status,s?.gochar.status,s?.sbc.status,s?.annual.status,s?.status,s?.missing]);}
 return out.map(row=>row.map(quote).join(',')).join('\r\n');
}
function bind(container,r,current=()=>true){
 const host=container.querySelector('[data-yoga-timeline]');if(!host)return;
 const focus=host.querySelector('[data-yt-focus]'),filter=host.querySelector('[data-yt-filter]'),detail=host.querySelector('[data-yt-detail]');
 if(!focus||!filter||!detail)return;let page=0;
 const alive=()=>current()&&container.contains(host),update=()=>{if(!alive())return;const v=selection(r,focus.value,filter.value,page);page=v.page;detail.innerHTML=focusHTML(r,focus.value,filter.value,page);};
 focus.addEventListener('change',()=>{if(!alive())return;page=0;filter.value=r.yogas.find(y=>y.id===focus.value)?.status==='matched'?'active':'all';update();});
 filter.addEventListener('change',()=>{page=0;update();});
 host.addEventListener('click',e=>{if(!alive())return;const b=e.target.closest?.('[data-yt-page]');if(b&&!b.disabled){page+=Number(b.dataset.ytPage);update();return;}
  if(e.target.closest?.('[data-yt-export]')){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([csv(r)],{type:'text/csv;charset=utf-8'}));a.href=url;a.download='yoga_activation_timeline.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 });
}
root.YOGA_ACTIVATION_TIMELINE=Object.freeze({evaluate,render,bind,calendarRange,flatten,patterns,periodEvidence,samplePlan,snapshot,gochara,sbcYoga,annualYoga,sampleTone,timeline,selection,focusHTML,csv});
if(typeof module!=='undefined'&&module.exports)module.exports=root.YOGA_ACTIVATION_TIMELINE;
})(typeof window!=='undefined'?window:globalThis);
