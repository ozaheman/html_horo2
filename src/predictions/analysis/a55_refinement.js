/* Agent55.1: frozen, event-specific research hypotheses; independent of Agent54.
   No event outcome enters the scorer. No fitting on the new-person cohort. */
(function(root){
'use strict';
const F=Number.isFinite,H=Array.from({length:12},(_,i)=>i+1),DAY=86400000,L=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'],mod=(x,n=12)=>(x%n+n)%n,sg=x=>F(x)?Math.floor(mod(x,360)/30):null,rel=(s,a)=>Number.isInteger(s)&&Number.isInteger(a)?mod(s-a)+1:null,unique=x=>[...new Set(x)].sort((a,b)=>a-b),valid=x=>Array.isArray(x)&&x.every(v=>H.includes(v)),inter=(a,b)=>a.filter(x=>b.includes(x)),round=x=>Math.round(x*100)/100;
const THEMES=['Identity, appearance, personal direction','Family, earnings, accumulated assets, speech','Skills, writing, communication, siblings, short trips','Home, mother, residence, property and vehicles','Children, creativity, talent, romance and learning','Service, employment, competition and disputes','Marriage, contracts, clients and business partners','Joint assets, inheritance, restructuring and settlements','Mentors, higher learning, faith, teaching and long journeys','Career, promotion, appointment, authority and status','Awards, gains, recognition, networks and fulfilment','Retirement, retreat, relocation abroad and expenditure'];
// core houses are explicitly distinct from support and caution houses;
// required is conjunctive over the union of MD+AD+PD stellar/sub links.
// Anchor is the selected cusp, not any generic relevant house.
const defs=[
 ['identity_change',1,'Public identity / name change',[1,3],[2,9,10],[8,12],[1],9,null],
 ['family_change',2,'Family responsibility / family reunion',[2,4],[5,7,11],[8,12],[2],12,'children'],
 ['income_contract',2,'Paid contract / salary terms',[2,6],[7,10,11],[8,12],[2,6],2,'income'],
 ['earned_income',2,'Recorded receipt / prize earnings',[2,11],[5,6,10],[8,12],[2,11],2,'income'],
 ['wealth_milestone',2,'Reported accumulated wealth milestone',[2,11],[8,10],[6,12],[2,11],2,'gain'],
 ['speech',2,'Recorded speech / vocal performance',[2,3],[5,9,10],[6,12],[2,3],3,'career'],
 ['publication',3,'Book / research publication',[3,5],[2,9,11],[6,12],[3,5],24,'career'],
 ['public_speech',3,'Public address / lecture',[3,2],[9,10,11],[6,12],[3,2],3,'career'],
 ['public_campaign',3,'Public campaign / organised march',[3,11],[6,9,10],[8,12],[3],3,'travel'],
 ['siblings',3,'Documented sibling event',[3,2],[4,11],[6,8,12],[3],3,null],
 ['short_travel',3,'Short journey',[3,4],[9,11],[6,8],[3],3,'travel'],
 ['relocation',4,'Change of residence',[4,12],[3,9],[6,8],[4],4,'travel'],
 ['property_purchase',4,'Home or premises acquisition',[4,11],[2,7,12],[6,8],[4,11],4,'property'],
 ['vehicle',4,'Vehicle acquisition',[4,11],[2,3,7],[6,8],[4],4,'property'],
 ['school_foundation',4,'Education institution established',[4,9],[5,10,11],[6,12],[4,9],24,'career'],
 ['children',5,'Documented childbirth / adoption',[5,2],[4,7,11],[6,8,12],[5,2],7,'children'],
 ['creative_release',5,'Creative work released / exhibited',[5,3],[2,10,11],[6,12],[5,3],9,'career'],
 ['invention',5,'Invention / documented research breakthrough',[5,9],[3,10,11],[6,12],[5,9],24,'career'],
 ['romance',5,'Documented relationship beginning',[5,7],[2,11],[6,8,12],[5,7],9,'marriage'],
 ['employment',6,'Paid service / new employment',[6,10],[2,3,11],[8,12],[6,10],10,'routine'],
 ['legal_resolution',6,'Documented dispute resolution',[6,11],[3,8,10],[12],[6,11],3,'routine'],
 ['competition',6,'Documented competition participation',[6,3],[5,10,11],[8,12],[6],3,'routine'],
 ['marriage',7,'Marriage / civil union',[7,2],[5,11],[6,8,12],[7,2],9,'marriage'],
 ['business_launch',7,'Business formation / launch',[7,10],[2,3,11],[6,8,12],[7,10],10,'business'],
 ['business_contract',7,'Commercial contract / professional partnership',[7,3],[2,10,11],[6,8,12],[7,3],10,'partnership'],
 ['divorce',7,'Documented divorce / dissolution',[7,12],[6,8],[2,11],[7,12],9,'marriage'],
 ['capital_event',8,'Company capital / public offering milestone',[8,11],[2,7,10],[6,12],[8,11],2,'obligations'],
 ['asset_sale',8,'Equity sale / asset realisation announcement',[8,11],[2,7,10],[6,12],[8,11],2,'gain'],
 ['acquisition',8,'Corporate acquisition / control transfer',[8,7],[2,10,11],[6,12],[8,7],10,'business'],
 ['shared_finance',8,'Documented shared-asset settlement',[8,7],[2,6,11],[12],[8,7],2,'obligations'],
 ['inheritance',8,'Recorded inheritance / transfer of estate',[8,2],[4,11],[6,12],[8,2],12,'obligations'],
 ['higher_education',9,'Degree / higher study completion',[9,5],[3,4,11],[6,12],[9,5],24,'education'],
 ['guru_meeting',9,'Documented meeting with spiritual mentor',[9,5],[1,3,12],[6,8],[9],20,null],
 ['initiation',9,'Diksha / ordination / formal vows',[9,12],[1,5],[6,8],[9,12],20,'education'],
 ['spiritual_teaching',9,'Spiritual teaching / public discourse',[9,3],[2,5,10,11],[6,8],[9,3],20,'career'],
 ['ashram',9,'Ashram / religious community foundation',[9,4],[7,10,11],[6,8],[9,4],20,'career'],
 ['consecration',9,'Temple consecration ceremony',[9,4],[5,11],[6,8],[9,4],20,'career'],
 ['pilgrimage',9,'Pilgrimage / sacred journey',[9,12],[3,4],[6,8],[9],20,'travel'],
 ['foreign_travel',9,'Long distance / foreign travel',[9,12],[3,10,11],[6,8],[9],9,'travel'],
 ['spiritual_role',10,'Formal religious leadership appointment',[10,9],[1,5,11],[6,8],[10,9],20,'promotion'],
 ['appointment',10,'Appointment / taking office',[10,11],[2,6,9],[8,12],[10,11],10,'promotion'],
 ['promotion',10,'Internal promotion / higher responsibility',[10,11],[2,6],[8,12],[10,11],10,'promotion'],
 ['career_entry',10,'Professional debut / new career',[10,6],[2,3,11],[8,12],[10,6],10,'career'],
 ['job_change',10,'Change of employer / role',[10,6],[3,11,12],[8],[10,6],10,'jobchange'],
 ['product_launch',10,'Commercial product launch',[10,7],[3,5,11],[6,8,12],[10,7],10,'business'],
 ['professional_membership',11,'Professional guild / network membership',[11,10],[3,7,9],[8,12],[11,10],10,'gain'],
 ['award',11,'Award / prize / formal recognition',[11,10],[2,5,9],[8,12],[11,10],10,'gain'],
 ['public_honor',11,'Public honour / status ceremony',[11,10],[1,9],[8,12],[11,10],10,'gain'],
 ['fame_milestone',11,'Documented public exposure / media recognition milestone',[11,3],[1,5,10],[6,12],[11,3],10,'gain'], // Prospective route only; no observed records classified here in the frozen evaluation.
 ['sports_win',11,'Competitive title / contest win',[11,6],[3,5,10],[8,12],[11,6],3,'gain'],
 ['election_win',11,'Win named election / electoral contest',[11,10],[3,6,7],[8,12],[11,10],10,'promotion'],
 ['charity_foundation',11,'Charitable institution / network founded',[11,9],[7,10,12],[6,8],[11,9],9,'gain'],
 ['foreign_relocation',12,'Long-term foreign relocation',[12,9],[3,4,10],[6,8],[12,9],4,'travel'],
 ['retreat',12,'Spiritual retreat / renunciation',[12,9],[1,4,5],[6,8],[12,9],20,'travel'],
 ['retirement',12,'Retirement / leaving active office',[12,10],[4,8,9],[2,11],[12,10],10,'jobchange'],
 ['organizational_exit',12,'Exit / dissolution of institutional role',[12,10],[3,8,9],[2,11],[12,10],10,'jobchange'],
 ['expense',12,'Documented major expenditure',[12,8],[4,6,7],[2,11],[12],2,'loss']
];
const CATALOG=Object.freeze(Object.fromEntries(defs.map(([id,cusp,name,core,support,competing,required,div,baseline])=>[id,Object.freeze({id,cusp,name,core:Object.freeze(core),support:Object.freeze(support),competing:Object.freeze(competing),required:Object.freeze(required),div,baseline,source:'Agent55 transparent house-route hypothesis; KP house-link convention and chart-specific cross-check, not a direct classical verse.'})])));
const POLICY=Object.freeze({version:'Agent55.1 fixed route hypotheses',support:60,caution:60,coverage:70,weights:'D1 10; Bhavat Bhavam 5; D9 + topic varga 10; cusp star/sub/SSL 20; MD/AD/PD 45; active yoga 10',contradiction:'Mixed evidence abstains; incomplete anchor abstains; below threshold or failed gate is no support. No outcome labels used to calculate scores.'});
const VARGA_SOURCE='https://www.horasad.com/download/ebooks/BRIHAT_PARASHARA_HORA_SHASTRA_1.pdf#page=76';
function varga(x,d){if(!F(x))return null;const s=sg(x),r=mod(x,30),part=n=>Math.min(n-1,Math.floor(r*n/30+1e-10));
 if(d===4)return mod(s+3*part(4)); if(d===20)return mod([0,8,4][s%3]+part(20));if(d===24)return mod((s%2===0?4:3)+part(24));
 return root.PHALADESH_EXTENDED?.varga(x,d)??null;}
function d1Houses(natal,g){const as=sg(natal?.asc?.sid),p=sg(natal?.planets?.[g]?.sid);if(as==null||p==null)return null;return unique([rel(p,as),...H.filter(h=>L[mod(as+h-1)]===g)]);}
function lordContext(natal,h,d=1){const a=varga(natal?.asc?.sid,d);if(a==null)return null;const lord=L[mod(a+h-1)],s=varga(natal?.planets?.[lord]?.sid,d);return s==null?null:{div:d,asc:a,lord,house:rel(s,a),sign:s};}
function impact(houses,e){if(!valid(houses))return {known:false,s:null,c:null,core:[],support:[],competing:[],houses:null};
 const core=inter(e.core,houses),support=inter(e.support,houses),competing=inter(e.competing,houses);
 // Primary cusp is weighted within the core; non-core hits alone cannot satisfy gate.
 const s=core.includes(e.cusp)?0.65+0.35*core.length/e.core.length:core.length?0.35+0.35*core.length/e.core.length:support.length?0.2*Math.min(1,support.length/e.support.length):0;
 return {known:true,s,c:competing.length?competing.length/e.competing.length:0,core,support,competing,houses:unique(houses)};
}
function part(id,weight,houses,e,meta={}){return {id,weight,...impact(houses,e),...meta};}
function buildNatal(ctx,e){
 const n=ctx.natal,k=ctx.kpData,c=ctx.kpComplete?k?.cuspLords?.find(x=>x.house===e.cusp):null,profiles=ctx.profiles??{},d1=lordContext(n,e.cusp),bbHouse=mod(2*(e.cusp-1))+1,bb=lordContext(n,bbHouse),d9=lordContext(n,e.cusp,9),dv=lordContext(n,e.cusp,e.div);
 const topic=e.div===9?[]:[part('divisional_D'+e.div,5,dv?[dv.house]:null,e,{lord:dv?.lord})];
 const a=sg(n.asc.sid),tl=d=>{const s=varga(n.planets[d1?.lord]?.sid,d);return {div:d,planet:d1?.lord,house:rel(s,a)};};
 const rows=[part('D1_lord',10,d1?[d1.house]:null,e,{lord:d1?.lord}),part('Bhavat_Bhavam',5,bb?[bb.house]:null,e,{lord:bb?.lord,bhavatHouse:bbHouse}),part('D9_lord',e.div===9?10:5,d9?[d9.house]:null,e,{lord:d9?.lord}),...topic,
 part('CSL_star',5,profiles[c?.nakLord]?.direct??null,e,{lord:c?.nakLord}),part('CSL_sub',10,profiles[c?.subLord]?.combined??null,e,{lord:c?.subLord}),part('CSL_SSL',5,profiles[c?.subSubLord]?.combined??null,e,{lord:c?.subSubLord})];
 return {rows,cusp:c?{house:c.house,sid:c.sid,star:c.nakLord,sub:c.subLord,ssl:c.subSubLord}:null,d1,bb,d9,topic:dv,tulya:[tl(9),tl(10)],cp:rows.find(x=>x.id==='CSL_sub'),event:e.id};
}
function periodParts(ctx,w,e){
 return ['MD','AD','PD'].flatMap(level=>{const g=w[level.toLowerCase()],p=ctx.profiles?.[g];return [part(level+'_direct',3,d1Houses(ctx.natal,g),e,{level,planet:g}),part(level+'_star',4,p?.starHouses??null,e,{level,planet:g,lord:p?.star}),part(level+'_sub',5,p?.subHouses??null,e,{level,planet:g,lord:p?.sub}),part(level+'_SSL',3,p?.sslHouses??null,e,{level,planet:g,lord:p?.ssl})];});
}
function yogaPart(ctx,w,e){
 const ys=ctx.life?.expanded?.rows;if(!Array.isArray(ys))return {id:'active_yoga',weight:10,known:false,s:null,c:null,core:[],support:[],competing:[],houses:null};
 const active=ys.filter(y=>y.status==='matched'&&y.targets?.some(h=>e.core.includes(h))&&y.participants?.some(g=>[w.md,w.ad,w.pd].includes(g))),positive=active.some(x=>x.polarity!=='challenging'),negative=active.some(x=>x.tone==='mixed'||x.tone==='challenging'||x.polarity==='challenging');
 return {id:'active_yoga',weight:10,known:true,s:positive?1:0,c:negative?1:0,core:[],support:[],competing:[],houses:[],yogas:active.map(x=>x.id)};
}
function combine(rows){
 const known=rows.filter(x=>x.known&&F(x.s)&&F(x.c)),coverage=known.reduce((s,x)=>s+x.weight,0),total=rows.reduce((s,x)=>s+x.weight,0);
 return {coverage:total?round(100*coverage/total):0,support:coverage?round(100*known.reduce((s,x)=>s+x.weight*x.s,0)/coverage):null,caution:coverage?round(100*known.reduce((s,x)=>s+x.weight*x.c,0)/coverage):null};
}
function score(ctx,w,e,n=buildNatal(ctx,e)){
 const period=periodParts(ctx,w,e),parts=[...n.rows,...period,yogaPart(ctx,w,e)],r=combine(parts),gateRows=period.filter(x=>/_(star|sub)$/.test(x.id)),chain=unique(gateRows.flatMap(x=>x.houses??[])),anchor=n.cp?.known?n.cp.houses.includes(e.cusp):null,levelGates=['MD','AD','PD'].map(level=>{const a=gateRows.filter(x=>x.level===level);return {level,match:a.every(x=>x.known)?a.some(x=>x.core.length>0):null,core:unique(a.flatMap(x=>x.core))};}),required=e.required.filter(h=>chain.includes(h)),gateKnown=anchor!==null&&levelGates.every(x=>x.match!==null),gate=gateKnown?anchor&&required.length===e.required.length&&levelGates.every(x=>x.match):null;
 const raw=r.coverage>=POLICY.coverage?r.support>=POLICY.support:null;
 const mixed=raw===true&&r.caution>=POLICY.caution;
 const prediction=raw===null||gate===null||mixed?null:raw&&gate;
 return {...r,raw,prediction,gate,anchor,required,chain,levelGates,mixed,parts,tone:r.coverage<POLICY.coverage||gate===null?'undetermined':mixed?'mixed':prediction?'supportive':r.caution>=POLICY.caution?'challenging':'neutral',reason:r.coverage<POLICY.coverage?'insufficient evidence':gate===null?'missing cusp/period gate':mixed?'support and contradiction coexist':!raw?'below support threshold':!anchor?'cusp sub-lord lacks anchor':required.length<e.required.length?'required house conjunction missing':!gate?'one or more MD/AD/PD levels lack core':'support + anchor + exact period gate'};
}
function windowFor(e){if(e.outcome==='absent'&&!e.controlScope)return {error:'Explicit non-event observation requires defined scope.'};
 // Date envelope for documented contest loss; no fictitious UTC offset.
 return root.CASE_VALIDATION.eventWindow({...e,outcome:'occurred'});}
function result(pred,out){return pred==null?'indeterminate':out==='occurred'?(pred?'matched':'missed'):(pred?'falsePositive':'matchedAbsent');}
function exposure(windows,win,which='prediction'){
 const ms=win.end-win.start,states={yes:0,no:0,unknown:0};let covered=0;
 for(const w of windows){const d=Math.min(w.end,win.end)-Math.max(w.start,win.start);if(d<=0)continue;covered+=d;states[w[which]===true?'yes':w[which]===false?'no':'unknown']+=d;}
 states.unknown+=Math.max(0,ms-covered);
 return {coverage:(ms-states.unknown)/ms,support:states.yes/ms,unknown:states.unknown/ms,prediction:states.unknown>0||states.yes>0&&states.no>0?null:states.yes===ms?true:states.no===ms?false:null};
}
function scoreWindow(ctx,e,win,n=buildNatal(ctx,e),cache=new Map(),details=true){
 const ws=[];for(const w of ctx.life.intervals){if(w.end<=win.start||w.start>=win.end)continue;
  const key=[w.md,w.ad,w.pd].join('|');let sc=cache.get(key);if(!sc){sc=score(ctx,w,e,n);cache.set(key,sc);}const {parts,...summary}=sc;
  ws.push({start:Math.max(w.start,win.start),end:Math.min(w.end,win.end),md:w.md,ad:w.ad,pd:w.pd,...summary,...(details?{parts}: {})});
 }return ws;
}
function layerWindows(ctx,e,win,providers){
 const ja=(providers.chara?.periods??[]).filter(w=>w.end>win.start&&w.start<win.end).map(w=>({start:Math.max(w.start,win.start),end:Math.min(w.end,win.end),sign:w.sign,lord:w.lord,...impact(w.houses,e)}));
 const a=[];let t=win.start;for(let i=0;i<30&&t<win.end;i++){const raw=providers.annual.at(t),x=root.INTEGRATED_EVENT_TIMING.annualCheck(raw,e);const end=Math.min(win.end,raw?.end??NaN,raw?.active?.end??NaN);if(!F(end)||end<=t)break;a.push({start:t,end,year:x.year,mudda:raw.active.lord,status:x.status,matched:x.matched,rows:x.rows});t=end;}
 const samples=[];for(const t of root.CASE_VALIDATION.sampleTimes(win)){try{const w=root.LIFETIME_TIMING_OVERLAY.periodAt(ctx,t);if(!w)throw Error('outside periods');const raw=root.YOGA_ACTIVATION_TIMELINE.snapshot(t,ctx.natal,ctx.birth,w.periods),lords=[w.md,w.ad,w.pd],fast=root.INTEGRATED_EVENT_TIMING.transitCheck(raw,ctx.profiles,e,lords),sbc=root.EVENT_BOUNDARY_TIMELINE.sbcCheck(raw.sbc,ctx.natal,e,lords),slow=root.LIFETIME_TIMING_OVERLAY.slowRows(raw,ctx.natal,e);samples.push({at:t,fast:fast.status,sbc:sbc.status,benefic:sbc.benefic,malefic:sbc.malefic,slow:slow.status,source:raw.source});}catch(err){samples.push({at:t,error:err.message});}}
 return {jaimini:ja,jaiminiCoverage:ja.reduce((s,w)=>s+(w.known?w.end-w.start:0),0)/(win.end-win.start),annual:a,annualCoverage:a.reduce((s,w)=>s+(w.status!=='undetermined'?w.end-w.start:0),0)/(win.end-win.start),samples,note:'Independent contextual checks; day-level sample times are illustrative; no event clock inferred; not extra votes in the frozen score.'};
}
function prep(ctx){return {chara:root.EVENT_VERIFICATION.charaContext(ctx.natal,ctx.life),annual:root.INTEGRATED_EVENT_TIMING.makeAnnualProvider(ctx.natal,ctx.birth,{maxYears:10,profileScoped:true,birthJD:ctx.at/DAY+2440587.5})};}
function baselineResult(b,e){if(!b||b.status!=='calculated')return {status:'unavailable',route:e.agent54Track??CATALOG[e.subtype]?.baseline??null,result:'unavailable'};
 const pred=b.result==='matched'?true:b.result==='missed'?false:null;
 return {status:'calculated',route:b.track,result:result(pred,e.outcome),prediction:pred,exposure:b.exposure,background:b.background,strictKP:b.strictKP,layers:b.layers?{parashari:b.layers.parashari.coverage,jaimini:b.layers.jaimini.coverage,annual:b.layers.annual.coverage}:null,samples:b.samples?.map(s=>({at:s.at,methods:s.methods?.map(x=>({id:x.id,tone:x.tone})),known:s.known,supporting:s.supporting,caution:s.caution}))??[],scope:'Original Agent54 broad route; new event subtypes use a declared proxy, not a new baseline rule.'};
}
function review(ctx,record,b,providers=null){
 const e=CATALOG[record.subtype],win=windowFor(record);if(!e||win.error||win.start<ctx.life.start||win.end>ctx.life.end)return {...record,status:'unavailable',reason:win.error??'No route or outside computed lifetime',baseline:baselineResult(b,record)};
 const n=buildNatal(ctx,e),cache=new Map(),ws=scoreWindow(ctx,e,win,n,cache),ex=exposure(ws,win),raw=exposure(ws,win,'raw'),before={start:Math.max(ctx.life.start,win.start-365*DAY),end:win.start},after={start:win.end,end:Math.min(ctx.life.end,win.end+365*DAY)},bgWindows=[before,after].filter(w=>w.start<w.end).map(w=>({w,x:exposure(scoreWindow(ctx,e,w,n,cache,false),w)})),bgms=bgWindows.reduce((s,x)=>s+x.w.end-x.w.start,0),background={support:bgms?bgWindows.reduce((s,o)=>s+o.x.support*(o.w.end-o.w.start),0)/bgms:null,coverage:bgms?bgWindows.reduce((s,o)=>s+o.x.coverage*(o.w.end-o.w.start),0)/bgms:null,note:'Adjacent exposure only; never counted as absent.'};
 let context=null;try{context=layerWindows(ctx,e,win,providers??prep(ctx));}catch(err){context={error:err.message};}
 // Event-specific birth-clock perturbation. No rectification or changed score.
 let sensitivity=null;try{const kin=root.KUNDLI_REPORT,b=ctx.birth,variants=[-5,0,5].map(minutes=>{try{
 const jd=(ctx.at+minutes*60000)/DAY+2440587.5,nb={...b,date:new Date(+b.date+minutes*60000)},natal=minutes===0?ctx.natal:{asc:root.computeAsc(jd,b.lat,b.lon,b.utcOff,b.ayan,1),planets:root.computeAll(jd,b.ayan,1,b.ephem)};
 const kd=minutes===0?ctx.kpData:kin.kpData(natal,nb),c=kd?.cuspLords?.find(q=>q.house===e.cusp);if(!c||kd.error||kd.warning)return {minutes,error:'Cusp data unavailable'};
 return {minutes,star:c.nakLord,sub:c.subLord,ssl:c.subSubLord,asc:sg(natal.asc.sid),topicVargaAsc:varga(natal.asc.sid,e.div)};
 }catch(err){return {minutes,error:err.message}}});const base=variants[1],complete=variants.every(v=>!v.error);
 sensitivity={status:!complete?'undetermined':variants.every(v=>['star','sub','ssl','asc','topicVargaAsc'].every(k=>v[k]===base[k]))?'stable':'sensitive',variants,note:'±5 minute cusp, Ascendant and topic-varga diagnostic; not rectification or a full uncertainty bound.'};
 }catch(err){sensitivity={status:'undetermined',error:err.message};}
 return {...record,status:'calculated',house:e.cusp,window:win,baseline:baselineResult(b,record),refined:{result:result(ex.prediction,record.outcome),prediction:ex.prediction,exposure:ex,raw,background,periods:ws,natal:n,context,sensitivity}};
}
function metrics(rows,key){const cnt={matched:0,missed:0,falsePositive:0,matchedAbsent:0,indeterminate:0,unavailable:0};for(const r of rows){const k=r[key]?.result??'unavailable';cnt[k]++;}const pos=cnt.matched+cnt.missed,neg=cnt.falsePositive+cnt.matchedAbsent;return {...cnt,n:rows.length,classified:pos+neg,observedSupport:pos?cnt.matched/pos:null,falsePositiveRate:neg?cnt.falsePositive/neg:null,balancedAccuracy:pos&&neg?(cnt.matched/pos+cnt.matchedAbsent/neg)/2:null};}
function comparison(rows){const paired=rows.filter(r=>r.baseline?.status==='calculated'&&r.status==='calculated'),both=paired.filter(r=>r.baseline.prediction!=null&&r.refined.prediction!=null);return {baseline:metrics(rows,'baseline'),refined:metrics(rows,'refined'),pairedCount:paired.length,bothClassified:both.length,pairedBaseline:metrics(both,'baseline'),pairedRefined:metrics(both,'refined')};}
function summary(registry,cases,filters={}){const selected=registry.filter(p=>(!filters.cohort||p.cohort===filters.cohort)&&(!filters.tier||p.birth.eligible===filters.tier)&&(!filters.field||p.field===filters.field)),ids=new Set(selected.map(p=>p.id)),actual=cases.filter(c=>ids.has(c.id)),rows=actual.flatMap(c=>c.rows).filter(r=>!filters.house||CATALOG[r.subtype]?.cusp===filters.house).filter(r=>!filters.subtype||r.subtype===filters.subtype);const enrolled=selected.flatMap(p=>p.events).filter(r=>!filters.house||CATALOG[r.subtype]?.cusp===filters.house).filter(r=>!filters.subtype||r.subtype===filters.subtype);
 return {people:selected.length,eligible:actual.filter(c=>c.status==='calculated').length,events:enrolled.length,occurrences:enrolled.filter(x=>x.outcome==='occurred').length,controls:enrolled.filter(x=>x.outcome==='absent').length,computed:rows.filter(r=>r.status==='calculated').length,comparisons:comparison(rows)};
}
function patterns(rows){
 // Count a planet/house pattern once per event, not per repeated PD sample.
 const by={};for(const r of rows.filter(r=>r.status==='calculated')){
  const keys=new Set();for(const w of r.refined.periods){for(const g of ['md','ad','pd'])keys.add(g.toUpperCase()+':'+w[g]);for(const p of w.parts.filter(x=>x.known&&x.core?.length&&x.level))for(const h of p.core)keys.add(p.level+'|'+p.planet+'|H'+h+'|'+p.id.split('_').at(-1));}
  for(const k of keys){const v=by[k]??(by[k]={pattern:k,observations:0,occurrences:0,controls:0,matched:0,missed:0,indeterminate:0,falsePositive:0,matchedAbsent:0});v.observations++;v[r.outcome==='occurred'?'occurrences':'controls']++;v[r.refined.result]++;}
 }return Object.values(by).sort((a,b)=>b.observations-a.observations||a.pattern.localeCompare(b.pattern));
}
function diagnostics(rows){
 const usable=rows.filter(r=>r.status==='calculated'),groups={},components={},failures={};let proxyCount=0,proxyErrors=0,jaimini=0,annual=0,sensitive=0;
 for(const r of usable){const e=CATALOG[r.subtype],x=r.refined,w=x.periods,total=r.window.end-r.window.start;const g=groups[e.id]??(groups[e.id]={id:e.id,house:e.cusp,events:0,occurrences:0,controls:0,rawThroughout:0,gateThroughout:0,refinedMatched:0,refinedMissed:0,refinedIndeterminate:0,baselineMatched:0,rawExposure:0,acceptedExposure:0,adjacentExposure:0,adjacentN:0});g.events++;g.occurrences+=+(r.outcome==='occurred');g.controls+=+(r.outcome==='absent');g.rawThroughout+=+(x.raw.prediction===true);g.gateThroughout+=+(w.length>0&&w.every(q=>q.gate===true));g.refinedMatched+=+(x.result==='matched');g.refinedMissed+=+(x.result==='missed');g.refinedIndeterminate+=+(x.result==='indeterminate');g.baselineMatched+=+(r.baseline?.result==='matched');g.rawExposure+=x.raw.support;g.acceptedExposure+=x.exposure.support;if(F(x.background.support)){g.adjacentExposure+=x.background.support;g.adjacentN++;}
 sensitive+=+(x.sensitivity?.status==='sensitive');proxyCount+=x.context?.samples?.length??0;proxyErrors+=x.context?.samples?.filter(s=>s.error).length??0;jaimini+=+(x.context?.jaiminiCoverage>=0.999999);annual+=+(x.context?.annualCoverage>=0.999999);
 for(const reason of new Set(w.map(q=>q.reason)))failures[reason]=(failures[reason]??0)+1;
 const local={};for(const q of w){const share=(q.end-q.start)/total;for(const p of q.parts){const z=local[p.id]??(local[p.id]={known:0,support:0,caution:0});if(p.known){z.known+=share;z.support+=share*p.s;z.caution+=share*p.c;}}}
 for(const [id,z] of Object.entries(local)){const a=components[id]??(components[id]={id,events:0,known:0,support:0,caution:0});a.events++;a.known+=z.known;a.support+=z.support;a.caution+=z.caution;}
 }
 return {computed:usable.length,rawResults:metrics(usable.map(r=>({raw:{result:result(r.refined.raw.prediction,r.outcome)}})),'raw'),sensitive,proxyCount,proxyErrors,jaimini,annual,failures:Object.entries(failures).sort((a,b)=>b[1]-a[1]),routes:Object.values(groups).map(g=>({...g,meanRaw:g.rawExposure/g.events,meanAccepted:g.acceptedExposure/g.events,meanAdjacent:g.adjacentN?g.adjacentExposure/g.adjacentN:null})).sort((a,b)=>a.house-b.house||a.id.localeCompare(b.id)),components:Object.values(components).map(x=>({...x,meanCoverage:x.known/x.events,meanSupport:x.known?x.support/x.known:null,meanCaution:x.known?x.caution/x.known:null})),note:'Observed time fractions and descriptive pattern counts, not effects, probabilities, or statistical significance. Raw is an ablation diagnostic, not a promoted model.'};
}
async function runRegistry(registry,{oldArchive=null,live=()=>true,onProgress=()=>{},yieldUI=()=>new Promise(r=>setTimeout(r,0))}={}){
 if(!Array.isArray(registry)||registry.length>100)return {status:'unavailable',cases:[]};const cases=[];
 for(const p of registry){if(!live())return {status:'cancelled',cases:[]};const C=root.CASE_VALIDATION;
 if(!C.eligible(p)){cases.push({id:p.id,status:'excluded',reason:p.birth.note,rows:[]});}
 else{const ctx=C.cast(p);if(ctx.error)cases.push({id:p.id,status:'unavailable',reason:ctx.error,rows:[]});else{
  const archive=oldArchive?.cases?.find(x=>x.id===p.id),bmap=new Map((archive?.rows??[]).map(x=>[x.id,x]));
  const pending=p.events.filter(e=>!bmap.has(e.id)&&(e.agent54Track??CATALOG[e.subtype]?.baseline)).map(e=>({...e,track:e.agent54Track??CATALOG[e.subtype].baseline,outcome:'occurred'}));
  if(pending.length){const br=await C.evaluate(ctx,pending,{live,withSamples:true,yieldUI,sensitivityCheck:false});if(br.status==='cancelled')return {status:'cancelled',cases:[]};for(const x of br.rows??[])bmap.set(x.id,x);}
  const providers=prep(ctx),rows=[];for(const e of p.events){if(!live())return {status:'cancelled',cases:[]};rows.push(review(ctx,e,bmap.get(e.id),providers));await yieldUI();}
  cases.push({id:p.id,status:'calculated',rows});}}
 onProgress(cases.length,registry.length);await yieldUI();}
 const rows=cases.flatMap(c=>c.rows);return {status:'calculated',version:POLICY.version,policy:POLICY,cases,overall:summary(registry,cases),development:summary(registry,cases,{cohort:'development'}),holdout:summary(registry,cases,{cohort:'new holdout'}),houses:H.map(h=>({house:h,...summary(registry,cases,{house:h})})),diagnostics:diagnostics(rows),patterns:{development:patterns(rows.filter(r=>+r.id.slice(1).split('-')[0]<=50)),holdout:patterns(rows.filter(r=>+r.id.slice(1).split('-')[0]>50))},note:'New-person holdout from curated historical biographies, not prospective or statistically independent blinded validation.'};
}
function csv(registry,report){const q=v=>'"'+String(v??'').replace(/^[=+@-]/,m=>"'"+m).replace(/"/g,'""')+'"',rows=[['Person','Field','Birth rating','Tier','Cohort','House','Event subtype','Observed date','Precision','Outcome','Event description','Birth URL','Event URL','Status','Baseline broad route','Agent54 result','Agent55 result','Refined raw support fraction','Refined accepted support fraction','Refined classified coverage','Adjacent accepted support exposure','Dasha chains','Support score range','Caution score range','Gate issues','Control scope']];
 for(const p of registry){const c=report?.cases?.find(x=>x.id===p.id);for(const e of p.events){const r=c?.rows?.find(x=>x.id===e.id),w=r?.refined?.periods??[],s=w.filter(x=>F(x.support)).map(x=>x.support),a=w.filter(x=>F(x.caution)).map(x=>x.caution);rows.push([p.name,p.field,p.birth.rating,p.birth.eligible,p.cohort,CATALOG[e.subtype]?.cusp,e.subtype,e.date,e.precision,e.outcome,e.label,p.birth.source.url,e.source.url,r?.status??c?.status??'not calculated',r?.baseline?.route,r?.baseline?.result,r?.refined?.result,r?.refined?.raw?.support,r?.refined?.exposure?.support,r?.refined?.exposure?.coverage,r?.refined?.background?.support,[...new Set(w.map(x=>[x.md,x.ad,x.pd].join('/')))].join('; '),s.length?Math.min(...s)+'–'+Math.max(...s):'',a.length?Math.min(...a)+'–'+Math.max(...a):'',[...new Set(w.map(x=>x.reason))].join('; '),e.controlScope]);}}
 return rows.map(r=>r.map(q).join(',')).join('\r\n')+'\r\n';}
root.AGENT55_REFINEMENT=Object.freeze({CATALOG,THEMES,POLICY,VARGA_SOURCE,varga,impact,buildNatal,periodParts,combine,score,exposure,windowFor,result,comparison,summary,patterns,diagnostics,review,runRegistry,csv});if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT55_REFINEMENT;
})(typeof window!=='undefined'?window:globalThis);
