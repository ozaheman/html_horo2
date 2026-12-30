/* Agent135: pairwise exact-window audit. No change to production rules. */
(function(root){'use strict';
const S=()=>root.AGENT110_SCORE,A=()=>root.AGENT111_CALIBRATION,J=()=>root.AGENT122_CALENDAR,Q=()=>root.AGENT129_TIMING,R=()=>root.AGENT134_RULES,D=()=>root.AGENT133_DIAGNOSIS;
const DAY=86400000,F=Number.isFinite,LAYERS=['SL','NL','SSL'],DEPTHS=['MD','AD','PD','SD'],NATAL=['CSL','NL','SL','SSL'],STATES=['a-only','b-only','both','neither','unknown'],GATES=Object.freeze({none:'No natal veto',...Object.fromEntries(NATAL.flatMap(l=>[[l+'Any',l+' ≥1 core'],[l+'Full',l+' full core']]))});
const POLICY='Research comparison of two explicit activities on the same exact Dasha intervals. MD needs one core link; later levels cumulatively cover the chosen core. MD alone is eligibility. Same or nested groups cannot establish an exclusive event. An exclusive rule match is not an exclusive real-world event. Context is a checklist, never inferred. Natal gates, competing houses and sampled transit checks remain independent. No medical/legal outcome forecasts, occurrence probabilities or production rule changes.';
const GROUPS=Object.freeze({
 property:['property_purchase','new_vehicle','office_buy','office_rent','home_rent','property_sale','construction','property_booking','purchase_agreement','property_registration','property_possession','relocation','office_acquisition'],
 career:['career_entry','employment','appointment','promotion','job_change','business_launch','business_expansion','staff_recruitment','product_launch'],
 project:['business_enquiry','design_win','project_award','project_commission','business_contract','income_contract','payment_receipt','earned_income','new_partner','business_expansion','office_acquisition','product_launch'],
 family:['marriage','family_ceremony'],
 travel:['short_travel','long_travel','foreign_business','visa_application','relocation','permanent_relocation','pilgrimage'],
 education:['college_application','college_admission','college_enrollment','examination','higher_education'],
 spiritual:['initiation','pilgrimage','spiritual_role','ashram','spiritual_teaching','guru_meeting','retreat']
});
// Context questions are deliberately factual and not scored. No inference of ownership, contract, payment, etc.
const CHECKS=Object.freeze({
 property_purchase:'Residential title or purchase completion? Distinguish buying, booking, registration and occupancy.',
 new_vehicle:'Vehicle sale invoice or confirmed purchase/delivery? Is it new, used, or a gift? D16 and Venus are traditional cross-checks.',
 office_buy:'Commercial ownership transfer? Is the property for work or a residence? D4 and D10 are useful traditional cross-checks.',
 office_rent:'Signed commercial lease, no ownership transfer? Separate occupancy date from lease signing.',
 home_rent:'Residential lease rather than purchase? Confirm agreement and move-in separately.',
 property_sale:'Disposal or sale of owned property? Distinguish contract from title transfer.',
 construction:'Actual construction start, not design appointment or permit issue?',
 property_booking:'Reservation or deposit date, not completed ownership?',
 purchase_agreement:'Date contract is signed by the buyer, not booking, registration or possession?',
 property_registration:'Registered title/deed date, not just agreement?',
 property_possession:'Keys or actual possession? First occupancy is a proxy, not necessarily title date.',
 relocation:'Actual move to a different residence, not purchase or lease signature?',
 office_acquisition:'Actual access/occupation of office? Determine purchase vs lease from documentation.',
 employment:'New salaried employment or agreement? Offer, joining and first salary are separate.',
 career_entry:'First professional engagement? Distinguish first job from career transition.',
 appointment:'Appointment or assumption of a formal role? Distinguish election, offer and taking office.',
 promotion:'Actual change in grade/role? Pay increase alone is not necessarily promotion.',
 job_change:'Change of employer/role? Termination and joining are separate milestones.',
 business_launch:'First operations or commercial launch? Incorporation/license is a different recorded milestone.',
 business_expansion:'New operation or actual scale expansion, not just a plan?',
 staff_recruitment:'Signed employment agreement or staff actually starts?',
 product_launch:'Product/service made publicly available? Announcement alone is not delivery.',
 business_enquiry:'Incoming request or lead without signed award?',
 design_win:'Design selection/competition award, not signed project contract?',
 project_award:'Formal award letter or notice? Distinguish signed agreement and receipts.',
 project_commission:'Commission or engagement effective date?',
 business_contract:'Executed commercial agreement, not proposal/award/payment?',
 income_contract:'Signed fee or earnings commitment, not payment received?',
 payment_receipt:'Bank credit/receipt of payment, not invoice or contract?',
 earned_income:'Earnings actually received/recognized? Check wages, fees and payment receipt separately.',
 new_partner:'Executed partnership/joint venture agreement?',
 marriage:'Legal registration or ceremony? They may occur on different days.',
 family_ceremony:'Ceremony/celebration, not necessarily legal marriage.'
});
const EXTRA=Object.freeze({
 office_buy:[['user','Commercial purchase · user group',[4,7,10,11,12]]],
 office_rent:[['user','Commercial lease · user group',[3,4,9,10,11]]],
 home_rent:[['user','Home lease · user group',[3,4,9,11]]],
 property_booking:[['user','Deposit / reservation · exploratory',[3,4,11,12]]],
 purchase_agreement:[['user','Property agreement · exploratory',[3,4,9,11]]],
 property_registration:[['user','Title registration · user group',[3,4,9,11,12]]],
 property_possession:[['user','Taking keys · user group',[4,9,11]]],
 property_sale:[['user','Disposal · user group',[3,5,10]]],
 construction:[['user','Construction · user group',[4,8,11,12]]]
});
const tri=x=>typeof x==='boolean'?x:null,and=(a,b)=>a===false||b===false?false:a===true&&b===true?true:null,uniq=x=>[...new Set(x)].sort((a,b)=>a-b),diff=(a,b)=>a.filter(h=>!b.includes(h)),inter=(a,b)=>a.filter(h=>b.includes(h)),valid=x=>Array.isArray(x)&&x.every(h=>Number.isInteger(h)&&h>=1&&h<=12);
function ordinary(item){return item&&['timed','variant'].includes(item.e?.kind)&&!item.e?.historicalOnly&&!item.lane?.c?.recordOnly&&!!S().policy(item.lane?.c)&&Object.values(GROUPS).some(g=>g.includes(item.id));}
function rivals(cat,id){const ids=new Set(Object.values(GROUPS).filter(g=>g.includes(id)).flat());return cat.items.filter(i=>i.id!==id&&ids.has(i.id)&&ordinary(i));}
function variants(item){if(!ordinary(item))return [];const raw=[['baseline','Existing selected core',item.p?.core??item.lane.c.route.core,'Original route'],...(R()?.FORMULAS?.[item.id]??[]),...(EXTRA[item.id]??[])],out=[];for(const [id,label,h,source] of raw){const core=uniq(h);if(out.some(x=>x.core.join()===core.join()))continue;out.push({id,label,core,source:source??'User-supplied or explicitly exploratory grouping; research only'});}return out;}
function build(item,id){const v=variants(item).find(x=>x.id===id);if(!v)return null;const c={...item.lane.c,route:{...item.lane.c.route,core:v.core}},p=S().policy(c),n=S().natal(c,p);const natal=Object.fromEntries(NATAL.map(l=>{const h=n.sets[l],ok=valid(h),hit=ok?inter(v.core,h):null;return [l,{lord:n.lords[l]??null,houses:ok?h:null,covered:hit,any:ok?hit.length>0:null,full:ok?hit.length===v.core.length:null}];}));return {id:item.id,label:item.label,variant:v,c,p,n,natal,item,context:CHECKS[item.id]??'Confirm the event date and stage with a dated record.'};}
function plan(r,a,b,va='baseline',vb='baseline'){if(!ordinary(a)||!ordinary(b)||a.id===b.id||!Object.values(GROUPS).some(g=>g.includes(a.id)&&g.includes(b.id)))throw Error('Select two different supported activities in a shared category. Historical-only routes are excluded.');const x=build(a,va),y=build(b,vb);if(!x||!y)throw Error('Unknown comparison formula.');const shared=inter(x.p.core,y.p.core),onlyA=diff(x.p.core,y.p.core),onlyB=diff(y.p.core,x.p.core),geometry=!onlyA.length&&!onlyB.length?'identical':!onlyA.length||!onlyB.length?'nested':'distinct';return {r,a:x,b:y,shared,onlyA,onlyB,geometry};}
function gate(x,g){if(g==='none')return true;const m=/^(CSL|NL|SL|SSL)(Any|Full)$/.exec(g);return m?tri(x.natal[m[1]][m[2].toLowerCase()]):null;}
function one(x,w,layer,depth,g){const chain=w?A().chain(x.c,w,depth,layer):null;return {matched:and(tri(chain?.match),gate(x,g)),raw:tri(chain?.match),md:tri(chain?.md),covered:chain?.covered??null,missing:chain?.missing??null,opposing:x.p.direction&&chain?.resultant?.known?chain.resultant.negative:null,steps:chain?.rows??[],natalGate:gate(x,g)};}
function point(pl,w,l='SL',d='SD',g='none'){const a=one(pl.a,w,l,d,g),b=one(pl.b,w,l,d,g),state=a.matched===null||b.matched===null?'unknown':a.matched?(b.matched?'both':'a-only'):(b.matched?'b-only':'neither');return {state,a,b,lords:w?DEPTHS.slice(0,DEPTHS.indexOf(d)+1).map(k=>w[k.toLowerCase()]??null):[],uniqueA:a.covered?inter(a.covered,pl.onlyA):null,uniqueB:b.covered?inter(b.covered,pl.onlyB):null};}
const empty=()=>Object.fromEntries(STATES.map(s=>[s,0]));
function scan(pl,start,end,{layer='SL',depth='SD',gate:g='none'}={}){if(!pl||!LAYERS.includes(layer)||!DEPTHS.includes(depth)||!Object.hasOwn(GATES,g)||!F(start)||!F(end)||end<=start||end-start>366*DAY)throw Error('Choose a valid date range up to 366 days and a supported layer/depth.');const totals=empty(),spans=[],memo=new Map();for(const z of Q().partitions(pl.r,start,end)){const k=z.w?DEPTHS.slice(0,DEPTHS.indexOf(depth)+1).map(l=>z.w[l.toLowerCase()]).join('|'):'gap';let p=memo.get(k);if(!p){p=point(pl,z.w,layer,depth,g);memo.set(k,p);}const dt=z.end-z.start;totals[p.state]+=dt;const prev=spans.at(-1);if(prev?.key===k&&Math.abs(prev.end-z.start)<.01)prev.end=z.end;else spans.push({start:z.start,end:z.end,key:k,...p});}return {start,end,layer,depth,gate:g,pl,totals,spans,geometry:pl.geometry};}
function slice(z,start,end){const t=empty(),side={a:{met:0,unknown:0},b:{met:0,unknown:0}};for(const p of z.spans){const dt=Math.min(end,p.end)-Math.max(start,p.start);if(dt<=0)continue;t[p.state]+=dt;for(const k of ['a','b'])if(p[k].matched===true)side[k].met+=dt;else if(p[k].matched===null)side[k].unknown+=dt;}const any=k=>side[k].met>0?true:side[k].unknown>0?null:false;return {durations:t,side,aAny:any('a'),bAny:any('b'),aOnly:t['a-only']>0,bOnly:t['b-only']>0,overlap:t.both>0,separatedSameDay:t['a-only']>0&&t['b-only']>0&&t.both===0&&t.unknown===0};}
const methods=['jupiter','saturn','js','karaka','vJ','vS','bnn','av','avK','mudda'];
function sample(pl,t,p,live=false){const result={};for(const key of ['a','b']){const x=pl[key];let s=null;try{const c=D().context(pl.r,x.item);if(c)s=D().sample(c,t,p,live);}catch(_){}result[key]={flags:Object.fromEntries(methods.map(k=>[k,tri(s?.flags?.[k])])),varga:s?.varga??null,karakas:s?.karakas??[],source:s?.source??null};}return {...result,t,distinct:Object.fromEntries(methods.map(k=>[k,result.a.flags[k]===null||result.b.flags[k]===null?'unknown':result.a.flags[k]?(result.b.flags[k]?'both':'a-only'):(result.b.flags[k]?'b-only':'neither')]))};}
function csv(z){const q=v=>'"'+String(v??'Unknown').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';return [['Start UTC','End UTC','A','B','A core','B core','Geometry','Layer','Depth','Natal gate','State','Active lords','A core covered','B core covered','A opposing','B opposing'],...z.spans.map(p=>[new Date(p.start).toISOString(),new Date(p.end).toISOString(),z.pl.a.label,z.pl.b.label,z.pl.a.p.core.join('/'),z.pl.b.p.core.join('/'),z.geometry,z.layer,z.depth,z.gate,p.state,p.lords.join('/'),p.a.covered?.join('/'),p.b.covered?.join('/'),p.a.opposing?.join('/'),p.b.opposing?.join('/')])].map(a=>a.map(q).join(',')).join('\r\n');}
const api={POLICY,GROUPS,CHECKS,LAYERS,DEPTHS,NATAL,GATES,STATES,EXTRA,methods,ordinary,rivals,variants,build,plan,gate,point,scan,slice,sample,csv};root.AGENT135_PAIRS=Object.freeze(api);if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
