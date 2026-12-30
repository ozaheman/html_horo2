/* Agent103 — local natural-language intent routing, separate user-source research variants,
 reference bank and exact KP boundaries. No production gates or probabilities changed. */
(function(root){'use strict';
const C=()=>root.AGENT82_EVENT_CASCADE,R=()=>root.AGENT102_RANK,D=()=>root.AGENT103_CATALOG;
const P=()=>root.AGENT106_PROGRESSIVE,A=()=>root.AGENT107_REQUEST;
const DAY=86400000, OFF=14400000, F=Number.isFinite,G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const norm=s=>String(s??'').toLowerCase().normalize('NFKD').replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const clean=s=>norm(s).replace(/^(when (will|can|could|did|would) (i|we|my|the native) |when is |when will |when did |can i |will i |what are the chances of |chances of |find timing (for|of) |find |my )/,'').trim();
const H=a=>Array.isArray(a)?a.map(x=>'H'+x).join(', ')||'None':'Unavailable';
const date=t=>F(t)?new Date(t+OFF).toISOString().slice(0,10):'';
const parse=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)?Date.parse(s+'T00:00:00+04:00'):NaN;
const fmt=t=>F(t)?new Date(Math.floor(t)+OFF).toISOString().slice(0,19).replace('T',' '):'Unavailable';
const AL={
 marriage:'my marriage|marriage|marry|get married|getting married|wedding|marriage ceremony',
 employment:'getting job|getting a job|get job|get a job|job|new job|job offer|getting employment',
 promotion:'promotion|salary hike|job promotion|getting promotion',job_change:'job change|switch job|changing jobs',
 property_purchase:'buying new house|buying a new house|buying new home|buying a house|buy new house|buy a new house|buy a house|buy a new home|home purchase|property purchase|buy property',
 construction:'starting new construction for home|start construction|construct home|constructing new house|building a house|home construction|home renovation',
 property_sale:'selling house|sell house|property sell|property sale|sell property',
 property_booking:'book property|property booking',purchase_agreement:'home purchase agreement|property agreement',property_registration:'property registration|registration of house',property_possession:'possession of home|get keys|property possession',
 relocation:'move house|moving home|relocation|change residence|residential relocation|moving residence|moving to new home|moving to another city|relocate|change of residence',business_launch:'starting business|start business|business launch|new business',
 business_contract:'sign contract|sign agreement|business deal|business contract|commercial agreement',
 project_award:'get project|winning big project|project award|tender award|getting project',project_commission:'client appointment|project commission',
 staff_recruitment:'hiring staff|recruit staff|staff recruitment|hire employees|getting staff',
 business_enquiry:'business enquiry|client enquiry|new enquiry',business_expansion:'business expansion|expand business',
 office_acquisition:'office acquisition|office setup|new office',payment_receipt:'payment receipt|invoice receipt|business fee receipt',
 short_travel:'short travel|short trip|domestic trip|short journey|short travel with positive result',
 long_travel:'long travel|long trip|long journey|foreign travel|international trip|long travel with positive result',
 pilgrimage:'going to pilgrimage|go on pilgrimage|pilgrimage|visit temple|tirtha yatra',
 initiation:'diksha|spiritual initiation',guru_meeting:'meeting guru|find mentor|meeting mentor|spiritual mentor',
 college_admission:'college admission|school admission|university admission|get admission',college_application:'college application|apply to college',
 college_enrollment:'college enrollment|college enrolment',examination:'exam|examination|sit exam|taking exam',higher_education:'graduation|degree completion|higher education',
 children:'child birth|childbirth|birth of child|have a baby|have a child|getting pregnant|pregnancy|conception',
 hospitalization:'hospitalization|hospitalisation|hospital admission|being hospitalized|be hospitalized|going to hospital',
 recovery:'getting recovery coming from hospital|recovery|recover from illness|recovery from hospital|medical recovery|hospitalization recovery|hospitalisation recovery|post hospitalization recovery|recovery after hospitalization|hospital recovery|recovery from hospitalization',
 hospital_discharge:'hospital discharge|getting discharged|return home from hospital|getting out of hospital',
 custody_entry:'going to jail|go to jail|jail|prison|arrest|imprisonment|going to prison|jail admission|custody entry|jail entry|prison entry',custody_release:'getting out of jail|get out of jail|jail release|prison release|release from prison',
 bail_granted:'getting bail|get bail|bail|bail granted',bail_application:'bail application|apply for bail',bail_release:'release on bail',bail_refused:'bail refused|bail denied',bail_revoked:'bail revoked',
 court_win:'winning court case|win court case|court win|winning a court case|court case winning|court case win|favorable ruling',court_loss:'losing court case|lose court case|court loss|losing a court case|court case losing|court case loosing|court case loss|adverse ruling|loosing court case',court_mixed:'court case mixed|mixed court ruling|partial court victory|mixed ruling',
 share_market_gain:'share market gain|stock profit|sharemarket gain|stock market gain',share_market_loss:'sharemarket loss|share market loss|stock market loss',
 divorce:'divorce|separation from spouse',visa_approval:'visa approval|get visa|visa approved',visa_application:'visa application|visa paperwork',
 permanent_relocation:'move abroad|settlement planning|permanent relocation|overseas relocation|permanent settlement|international relocation',other_award:'award|recognition',family_ceremony:'family function|family ceremony'
};
// Additional user-sourced variants: compare strict and anchor screens using unchanged A82 gate algorithm.
// Core/signature choices are explicit implementation assumptions, not classical proof.
const VR=[
 {id:'new_vehicle',label:'Buying new vehicle',cusp:4,core:[4,9,11,12],alt:[[4,9,10,11]],signature:[4,9],vargas:[1,16,9],karakas:['Venus','Moon','Mars'],aliases:'buying new vehicle|buy a new vehicle|buying a new vehicle|buy new car|buying a car|buy a new car|buying new car|buy vehicle|new vehicle|new car|vehicle purchase'},
 {id:'office_buy',label:'Buying commercial office',cusp:4,core:[4,7,10,11,12],alt:[[4,10,11,12],[4,7,11,12]],signature:[4,10],vargas:[1,4,10,9],karakas:['Mars','Saturn','Mercury'],aliases:'buying office|buying an office|buy office|buying office space|buy an office|buying office places|office purchase|buy office space|buying commercial office|buying commercial office or shop'},
 {id:'office_rent',label:'Renting / leasing office',cusp:4,altCusps:[3],core:[3,4,9,10,11],alt:[[3,6,9,11],[3,10,11]],signature:[3,10],vargas:[1,4,10],karakas:['Venus','Mercury','Saturn'],aliases:'renting office|rent an office|rent office|leasing office|lease office|renting office space|renting office places|office rent|office lease|renting leasing office'},
 {id:'home_rent',label:'Renting a residential home',cusp:4,altCusps:[3],core:[3,4,9,11],signature:[3,4],vargas:[1,4,9],karakas:['Moon','Venus'],aliases:'rent house|renting house|rent home|rent apartment|renting residential apartment|residential lease'},
 {id:'foreign_business',label:'Foreign business travel',cusp:9,core:[3,7,9,10,11,12],signature:[9,12],vargas:[1,9,10],karakas:['Moon','Rahu','Mercury','Saturn'],aliases:'foreign business travel|business travel abroad|international business trip|foreign business trip|foreign travel for work'},
 {id:'new_partner',label:'Starting a business partnership',cusp:7,core:[2,7,10,11],signature:[7,10],vargas:[1,9,10],karakas:['Mercury','Saturn','Venus'],aliases:'getting new partners|get new partners|getting new partner|new business partner|new partners|business partnership|starting a business partnership'},
 {id:'home_construction',label:'Starting home construction',cusp:4,core:[4,8,11,12],signature:[4,8],vargas:[1,4,9],karakas:['Mars','Saturn','Venus'],aliases:'starting construction of home|new home construction|starting house construction'},
 {id:'home_buy_source',label:'Buying house · source variants',cusp:4,core:[4,11,12],alt:[[2,4,11,12]],signature:[4,11],vargas:[1,4,9],karakas:['Mars','Saturn','Venus'],aliases:'home purchase formula|property purchase formula|residential purchase source'},
 {id:'home_buy_financed',label:'Financed residential purchase',cusp:4,core:[4,6,11,12],signature:[4,11],vargas:[1,4,9],karakas:['Mars','Saturn','Venus'],aliases:'buy house with mortgage|buy house with home loan|buying house with home loan|financed home purchase|financed residential purchase'},
 {id:'home_buy_alternative',label:'Residential purchase · alternative source group',cusp:4,core:[1,4,6,9,12],signature:[4,9],vargas:[1,4,9],karakas:['Mars','Saturn','Venus'],aliases:'alternative home purchase formula'},
 {id:'home_possession_source',label:'Residential possession · source group',cusp:4,core:[4,9,11],signature:[4,9],vargas:[1,4,9],karakas:['Mars','Moon','Venus'],aliases:'possession formula|home possession formula'},
 {id:'home_sale_source',label:'Residential sale · source group',cusp:4,core:[3,5,10],signature:[3,10],vargas:[1,4,9],karakas:['Mars','Saturn','Mercury'],aliases:'property sale formula|house sale formula'},
 {id:'home_contract_source',label:'Residential purchase contract · source group',cusp:4,core:[3,6,9,11],signature:[3,9],vargas:[1,4,9],karakas:['Mercury','Mars','Saturn'],aliases:'property contract formula|home contract formula'}
];
const RECORD=[
 ['job_resignation','Job resignation (past record)','job resignation|resignation|resign|resigned from job|quitting job|quit job|leaving employment',null],
 ['company_registration','Company registration (past record)','company registration|business registration|new company registration|second company registration|opening new business registration|business incorporation|company incorporation',null],
 ['trade_licence','Trade licence (past record)','trade licence|trade license|business licence|business license|commercial licence|commercial license|trade licence issuance',null],
 ['theft','Theft at home','theft in house|theft at home|theft|burglary|chances of theft in house','kp06-38'],
 ['recovery_item','Recovery of lost/stolen item','getting item back|get item back|recover lost item|getting stolen items back|recover stolen property|recovering lost item','kp06-39'],
 ['exam_result','Examination result / pass','passing exam|pass exam|pass my exam|passing my exam|exam pass|exam result|passing examination','kp06-18'],
 ['death','Family member demise','some one demise at home|someone demise at home|death at home|family death|death|demise|pass away','kp08-09'],
 ['insurance','Insurance payout','getting insurance money|insurance money|insurance payout|insurance claim','kp08-04'],
 ['money_recovery','Recovery of lost or owed money','getting lost amount|getting recovery money|get my money back|recover lost money|recover money|getting back lent money|recovery of money','kp02-60'],
 ['lottery_win','Lottery win','winning lottery|win lottery|winning a lottery|lottery win|jackpot|lottery','kp05-18'],
 ['lottery_loss','Lottery loss','loosing lottery|losing lottery|lose lottery|lottery loss|gambling loss','kp05-20'],
 ['investment_gain','Investment/trade gain','doing good investment trade deals|good investment|good trade deals|investment gain|trading profit|investment profit','kp02-62'],
 ['investment_loss','Investment/trade loss','getting bad investment trade deals|bad investment|bad trade deals|investment loss|trading loss|bad investments','kp02-63'],
 ['breakup','Relationship breakup','love break|love breakup|break up|breakup|relationship breakup','kp05-13'],
 ['surgery','Surgery','surgery|operation|medical procedure','kp01-06'],
 ['loan','Loan approval','loan|home loan|mortgage|loan approval|auto loan','kp06-08']
];
const ACTIVITY_IDS=new Set(('01-11 01-19 01-28 01-32 02-12 02-13 02-15 02-64 02-68 02-70 03-05 03-08 03-14 03-16 03-21 03-23 03-24 03-26 03-27 03-28 03-33 03-35 03-38 04-01 04-03 04-04 04-05 04-08 04-14 04-15 04-16 04-17 04-18 04-29 04-32 04-33 04-40 05-12 05-14 05-23 05-24 05-26 05-27 05-37 06-01 06-02 06-06 06-30 06-34 07-01 07-04 07-06 07-19 07-23 07-25 07-35 08-15 08-16 08-17 08-18 08-35 08-40 09-08 09-11 09-12 09-13 09-16 09-17 09-19 09-20 09-23 09-33 09-34 09-36 09-40 10-01 10-02 10-04 10-06 10-07 10-09 10-10 10-11 10-15 10-23 10-24 10-25 10-26 10-27 10-28 10-29 10-35 10-36 10-37 11-06 11-08 11-18 11-19 11-33 11-34 11-36 12-15 12-16 12-17 12-18 12-19 12-20 12-31 12-38 12-39').split(' ').map(x=>'kp'+x));
const VARGA_MAP={1:[1,9],2:[1,2],3:[1,3,9],4:[1,4,16],5:[1,5,24],6:[1,10],7:[1,9,10],8:[1,9],9:[1,9,20,24],10:[1,10,9],11:[1,10],12:[1,9,20]};
const aliases=s=>String(s??'').split('|').filter(Boolean).map(norm);
function intents(r){
 const routes=(r.a82?.compiled??[]).map(c=>({id:c.route.id,label:c.route.label,cusp:c.route.cusp,kind:c.recordOnly?'record':'timed',c,aliases:aliases((AL[c.route.id]??'')+'|'+c.route.label)}));
 return [...routes,...VR.map(v=>({...v,kind:'variant',aliases:aliases(v.aliases+'|'+v.label)})),...RECORD.map(([id,label,a,ref])=>({id,label,aliases:aliases(a+'|'+label),kind:'record',ref})),...(D()?.kp??[]).map(q=>({...q,kind:ACTIVITY_IDS.has(q.id)?'variant':'reference',core:q.houses,signature:q.houses.includes(q.cusp)?[q.cusp]:[q.houses[0]],vargas:VARGA_MAP[q.cusp],aliases:[norm(q.label)]}))];
}
const risk=/\b(hospital|hospitalization|hospitalized|hospitalisation|hospitalised|illness|disease|surgery|jail|prison|arrest|bail|court|death|demise|die|suicide|self harm|childbirth|child birth|pregnancy|fertility|miscarriage|lottery|gambling|investment|stock|forex|insurance|theft|stolen|fraud|visa approval|loan approval|mortgage|pass exam|passing exam|bankruptcy)\b/;
function resolve(r,s){
 const term=clean(s);if(!term)return [];const list=intents(r);
 let found=list.filter(e=>!e.id.startsWith('kp')&&e.kind!=='reference'&&e.aliases.includes(term));if(found.length)return found;
 found=list.filter(e=>e.id.startsWith('kp')&&e.aliases.includes(term));if(found.length)return found;
 // Only complete aliases embedded in the query; never silently choose a shorter broad event
 const records=list.filter(e=>e.kind==='record'&&e.aliases.some(a=>a.length>=4&&(' '+term+' ').includes(' '+a+' ')));
 if(risk.test(term)){if(records.length)return records;return list.filter(e=>e.kind==='reference'&&e.aliases.some(a=>a.includes(term)||term.includes(a))).slice(0,25);}
 const partial=list.filter(e=>!e.id.startsWith('kp')&&e.kind!=='reference'&&e.aliases.some(a=>a.length>=4&&(' '+term+' ').includes(' '+a+' ')));
 if(partial.length){const n=Math.max(...partial.map(e=>Math.max(...e.aliases.filter(a=>(' '+term+' ').includes(' '+a+' ')).map(a=>a.length))));return partial.filter(e=>e.aliases.some(a=>a.length===n&&(' '+term+' ').includes(' '+a+' ')));}
 return list.filter(e=>e.aliases.some(a=>a.includes(term))).slice(0,30);
}
const defaults=r=>({start:date(r.a82.min),end:date(Math.min(r.a82.max,r.reference+3652.5*DAY)),ref:date(r.reference),level:'SD'});
const LEVEL={MD:1,AD:2,PD:3,SD:4};
function range(r,opt){const a=Math.max(r.a82.min,parse(opt.start)),b=Math.min(r.a82.max,parse(opt.end)+DAY),ref=parse(opt.ref);if(!F(a)||!F(b)||!F(ref)||b<=a||!LEVEL[opt.level])throw Error('Choose valid date range and Dasha level, within the calculated birth-to-age-120 calendar.');return {a,b,ref,level:opt.level};}
// Agent108: source alternatives are distinct lanes, not pooled signatures.
const MORE={
 employment:{id:'employment_source',label:'Employment · source full group',cusp:6,core:[2,6,10,11],signature:[6,10],vargas:[1,9,10],karakas:['Saturn','Mercury','Jupiter']},
 promotion:{id:'promotion_source',label:'Promotion · source full group',cusp:10,core:[2,6,10,11],signature:[10,11],vargas:[1,5,10],karakas:['Sun','Jupiter','Saturn']},
 job_change:{id:'job_change_source',label:'Job change · source transfer group',cusp:10,altCusps:[3],core:[3,10,11],signature:[3,10],vargas:[1,3,10],karakas:['Saturn','Moon','Mercury']},
 business_launch:{id:'business_launch_source',label:'Business launch · source full group',cusp:7,altCusps:[10],core:[2,7,10,11],signature:[7,10],vargas:[1,9,10,3],karakas:['Saturn','Mercury','Venus']},
 business_contract:{id:'business_contract_source',label:'Commercial contract · source group',cusp:3,core:[3,6,9,11],signature:[3,11],vargas:[1,3,9,10],karakas:['Mercury','Saturn','Venus']}
};
function variants(r,e){
 let vv=e.id==='marriage'?[{id:'marriage_notes',label:'Marriage · transcript example (not universal)',cusp:7,core:[3,7,11],signature:[7,11],vargas:[1,9],karakas:['Jupiter','Venus'],source:'KP_Sub_Lord_Notes.md §10: example CSL Jupiter signifying H3,H7,H11'}]:e.id==='property_purchase'||e.id==='home_buy_source'?VR.filter(v=>['home_buy_source','home_buy_financed','home_buy_alternative'].includes(v.id)):e.id==='property_possession'?[VR.find(v=>v.id==='home_possession_source')]:e.id==='property_sale'?[VR.find(v=>v.id==='home_sale_source')]:e.id==='purchase_agreement'?[VR.find(v=>v.id==='home_contract_source')]:e.id==='construction'?[VR.find(v=>v.id==='home_construction')]:MORE[e.id]?[{...MORE[e.id],source:'User-supplied KP activity grouping (Agent108 separate research hypothesis)'}]:e.kind==='variant'?[e]:[];
 return vv.flatMap(v=>[v.core,...v.alt??[]].flatMap((core,i)=>[v.cusp,...v.altCusps??[]].map(cusp=>({label:v.label+' · H'+cusp+' / '+H(core),c:C().compile(r.a89,{id:v.id,group:'User source',label:v.label,cusp,core,signature:v.signature.filter(h=>core.includes(h)).length?v.signature.filter(h=>core.includes(h)):[core[0]],vargas:v.vargas,karakas:v.karakas,source:v.source??'User-supplied 2026-12-28; exploratory A82 geometry',resultant:'Traditional rule context, not an event or financial decision.'})}))));
}
function exactPoints(r){const m=new Map();for(const p of [...Object.values(r.a82.evidence?.prepared??{}),...Object.values(r.a93?.points??{})])if(F(p.at))m.set(p.at,{...(m.get(p.at)??{}),pt:p,at:p.at});for(const av of Object.values(r.a99?.prepared??{}))if(F(av.at))m.set(av.at,{...(m.get(av.at)??{}),av,at:av.at});return [...m.values()].sort((a,b)=>a.at-b.at);}
const lower=(a,t)=>{let l=0,h=a.length;while(l<h){const m=(l+h)>>1;if(a[m].at<t)l=m+1;else h=m;}return l;};
function pointContext(r,c,p,mode){const actual=C().active(r.a82.tree,p.at);const pt=p.pt?.at===p.at&&['md','ad','pd','sd'].every(k=>p.pt.period?.[k]===actual?.[k])?p.pt:null;
 const sbc=root.AGENT92_KP_SBC.classify(true,pt?.sbc,c.route.core),j=pt?.transit?.d1?.Jupiter?.lagna?.houses,s=pt?.transit?.d1?.Saturn?.lagna?.houses,shared=Array.isArray(j)&&Array.isArray(s)?c.route.core.filter(h=>j.includes(h)&&s.includes(h)):null;
 const bav=p.av&&r.a100?.status==='calculated'?root.AGENT100_AV?.transit(r.a99,r.a100,p.av):null;
 return {at:p.at,sbc,shared,paired:sbc.state==='supportive'&&!!shared?.length,bav,pt};
}
function scan(r,c,o,parts,points,mode){
 const rows=[];let duration=0,unknown=0,covered=0,mdEligibleMs=0,mdUnknownMs=0;const n=LEVEL[o.level],keys=['md','ad','pd','sd'].slice(0,n);
 for(const w of parts){covered+=w.end-w.start;const modern=mode.startsWith('progressive')||mode.startsWith('nlLed'),prog=mode.startsWith('nlLed')?A()?.timing(c,w,o.level,mode==='nlLedAnchor'?'anchor':'full'):mode.startsWith('progressive')?P()?.evaluate(c,w,o.level,mode==='progressiveAnchor'?'anchor':'full'):null,gate=modern?prog?.searchMatch??null:C().evaluate(c,w,mode).gates[n];if(prog?.mdEligible===true)mdEligibleMs+=w.end-w.start;else if(prog&&prog.mdEligible===null)mdUnknownMs+=w.end-w.start;if(gate===null){unknown+=w.end-w.start;continue;}if(gate!==true)continue;duration+=w.end-w.start;
  const period=keys.map(k=>w[k]).join(' / '),prev=rows.at(-1);if(prev?.end===w.start&&prev.period===period){prev.end=w.end;}else rows.push({start:w.start,end:w.end,period,coveredCore:prog?.covered??null,missingCore:prog?.missing??null,completionDepth:prog?.completionDepth??null});}
 for(const w of rows){const p=points.slice(lower(points,w.start),lower(points,w.end)).map(p=>pointContext(r,c,p,mode));w.contexts=p;Object.assign(w,R().rankContexts(p));w.phase=w.end<=o.ref?'Past':w.start<=o.ref?'Ongoing':'Upcoming';}
 return {c,mode,rows,duration,unknown,covered,mdEligibleMs,mdUnknownMs};
}
function compileLanes(r,e){return ['record','reference'].includes(e.kind)?[]:[...(e.c&&!e.c.recordOnly?[{label:'Original route',c:e.c}]:[]),...variants(r,e)];}
function search(r,e,opt=defaults(r)){const o=range(r,opt);if(['record','reference'].includes(e.kind))return {e,o,lanes:[],referenceOnly:true};const parts=C().partitions(r.a82.tree,o.a,o.b),points=exactPoints(r);
 const cc=compileLanes(r,e);
 return {e,o,lanes:cc.map(({label,c})=>({label,c,full:scan(r,c,o,parts,points,'full'),anchor:scan(r,c,o,parts,points,'anchor'),progressive:scan(r,c,o,parts,points,'progressive'),progressiveAnchor:scan(r,c,o,parts,points,'progressiveAnchor'),nlLed:scan(r,c,o,parts,points,'nlLed'),nlLedAnchor:scan(r,c,o,parts,points,'nlLedAnchor')}))};
}
function at(r,day){const a=parse(day);if(!F(a))throw Error('Enter an actual date.');return C().partitions(r.a82.tree,a,a+DAY).map(x=>({...x}));}
function detail(r,c,t,mode,depth='SD'){const w=C().active(r.a82.tree,t);if(!w)return null;const z=C().evaluate(c,w,mode==='anchor'||mode==='progressiveAnchor'||mode==='nlLedAnchor'?'anchor':'full'),p=exactPoints(r).find(p=>p.at===t);
 let divs=null;try{divs=root.AGENT83_SYNCED_EVIDENCE?.evidence(r.a82.evidence,p?.pt??null,c,w,t)?.divs??null;}catch(_){}
 return {w,z,request:A()?.analyze(c,w,depth,r.a89)??null,progressive:P()?.evaluate(c,w,depth,mode==='progressiveAnchor'?'anchor':'full')??null,contrasting:P()?.contrasting(c,w,depth)??null,context:p?pointContext(r,c,p,mode):null,methods:root.AGENT95_REFINEMENT?.inspect(r.a89,c.route,w,c)?.methods??null,divs};
}
const PLAN={Su:'Sun',Mo:'Moon',Ma:'Mars',Me:'Mercury',Ju:'Jupiter',Ve:'Venus',Sa:'Saturn',Ra:'Rahu',Ke:'Ketu'},SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const THEMES={Sun:'authority, father, recognition',Moon:'home, mother, movement',Mars:'land, machinery, initiative',Mercury:'learning, communications, commerce',Jupiter:'guidance, knowledge, expansion',Venus:'comfort, design, conveyance, relationships',Saturn:'work, structures, long-term duties',Rahu:'foreign / unconventional themes',Ketu:'research, spiritual themes, closure'};
function bnn(r,row){let a=PLAN[row.anchor],sign=Number(row.anchor)-1,pattern=row.pattern,ps=(pattern.match(/[A-Z][a-z]/g)??[]).map(x=>PLAN[x]),positions=r.bnn?.positions??{},anchor=a?positions[a]?.sign:sign;
 const geometry=/^!/.test(pattern)?'Special (axis, dignity or undefined support)':pattern.includes('/')?'Adjacent sandwich (either order)':pattern[0]==='>'?'2nd sign':pattern[0]==='<'?'12th sign':pattern[0]==='~'?'5th or 9th sign':a?'Same sign / 5th / 9th from karaka':'Natural sign or directional trines (not natal house)';
 const distances=ps.map(p=>Number.isInteger(positions[p]?.sign)&&Number.isInteger(anchor)?(positions[p].sign-anchor+12)%12:null);
 let status=null;if(Number.isInteger(anchor)&&distances.every(x=>x!==null)){
 if(pattern[0]==='!'){if(pattern==='!Ra+Ke')status=distances.includes(0)&&distances.includes(6);else if(row.anchor==='Sa'&&pattern==='!Ju+Ve')status=[6,9,10].includes(anchor)&&distances.every(x=>[0,4,8].includes(x));}
 else if(pattern.includes('/'))status=distances.includes(1)&&distances.includes(11);
 else if(pattern[0]==='>')status=distances.every(x=>x===1);
 else if(pattern[0]==='<')status=distances.every(x=>x===11);
 else if(pattern[0]==='~')status=distances.every(x=>[4,8].includes(x));
 else status=distances.every(x=>[0,4,8].includes(x));}
 const planets=[...new Set([a,...ps].filter(Boolean))],label=(a??'Natural sign '+SIGNS[sign])+' + '+ps.join(' + ');
 return {...row,label,geometry,status,planets,distances,theme:planets.map(p=>p+': '+THEMES[p]).join(' · ')};
}
const eventBNN={company_registration:['Saturn+Mercury','Saturn+Venus','Mercury+Sun'],trade_licence:['Saturn+Mercury','Saturn+Venus','Mercury+Sun'],job_resignation:['Saturn+Ketu','Saturn+Moon','Saturn+Mercury'],business_contract:['Mercury+Saturn','Mercury+Venus'],design_win:['Venus+Mercury','Venus+Sun'],project_commission:['Saturn+Mercury','Saturn+Mars'],job_change:['Saturn+Moon','Saturn+Mercury'],relocation:['Moon+Rahu','Moon+Saturn'],higher_education:['Jupiter+Mercury','Mercury+Sun'],initiation:['Jupiter+Ketu','Saturn+Ketu'],property_sale:['Mars+Saturn','Mercury+Venus'],college_application:['Mercury+Jupiter','Mercury+Moon'],college_enrollment:['Mercury+Jupiter','Mercury+Saturn'],visa_application:['Mercury+Rahu','Moon+Rahu'],permanent_relocation:['Moon+Rahu','Moon+Saturn'],property_booking:['Venus+Mars','Mercury+Venus'],purchase_agreement:['Mercury+Venus','Mars+Saturn'],property_registration:['Mercury+Mars','Mercury+Saturn'],property_possession:['Venus+Mars','Venus+Moon'],business_enquiry:['Mercury+Moon','Mercury+Venus'],project_award:['Saturn+Sun','Saturn+Jupiter'],payment_receipt:['Mercury+Venus','Saturn+Venus'],office_acquisition:['Saturn+Mars','Venus+Saturn'],staff_recruitment:['Saturn+Mercury','Saturn+Jupiter'],business_expansion:['Saturn+Jupiter','Saturn+Mercury'],family_ceremony:['Jupiter+Venus','Moon+Venus'],child_education_milestone:['Jupiter+Mercury','Jupiter+Sun'],career_entry:['Saturn+Mercury','Saturn+Jupiter'],appointment:['Saturn+Sun','Saturn+Jupiter'],product_launch:['Mercury+Venus','Mercury+Sun'],acquisition:['Saturn+Mercury','Mars+Saturn'],income_contract:['Mercury+Saturn','Venus+Saturn'],earned_income:['Saturn+Venus','Mercury+Venus'],other_award:['Sun+Jupiter','Sun+Mercury'],public_honor:['Sun+Jupiter','Sun+Saturn'],spiritual_role:['Jupiter+Ketu','Jupiter+Sun'],ashram:['Jupiter+Ketu','Saturn+Ketu'],spiritual_teaching:['Jupiter+Mercury','Jupiter+Ketu'],guru_meeting:['Jupiter+Ketu','Jupiter+Sun'],retreat:['Moon+Ketu','Jupiter+Ketu'],home_rent:['Venus+Moon','Mercury+Venus'],property_purchase:['Venus+Mars','Mars+Saturn','Venus+Jupiter'],home_buy_source:['Venus+Mars','Mars+Saturn'],home_buy_financed:['Venus+Mars','Mars+Saturn'],home_buy_alternative:['Venus+Mars','Mars+Saturn'],home_possession_source:['Venus+Mars','Venus+Moon'],home_sale_source:['Mars+Saturn','Mercury+Venus'],home_contract_source:['Mercury+Venus','Mars+Saturn'],new_vehicle:['Venus+Moon','Venus+Mars'],office_buy:['Saturn+Mars','Venus+Saturn','Saturn+Mercury'],office_rent:['Saturn+Mercury','Venus+Moon'],construction:['Mars+Saturn','Venus+Mars'],home_construction:['Mars+Saturn','Venus+Mars'],marriage:['Jupiter+Venus','Venus+Mars'],employment:['Saturn+Jupiter','Saturn+Mercury'],promotion:['Saturn+Sun','Saturn+Jupiter'],business_launch:['Saturn+Mercury','Mercury+Venus'],new_partner:['Mercury+Venus','Saturn+Mercury'],foreign_business:['Moon+Rahu','Saturn+Rahu','Mercury+Rahu'],short_travel:['Moon+Mercury'],long_travel:['Moon+Rahu'],pilgrimage:['Jupiter+Ketu','Moon+Ketu'],college_admission:['Jupiter+Mercury'],examination:['Jupiter+Mercury']};
function links(r,e){if(!['variant','timed'].includes(e.kind))return [];return (eventBNN[e.id]??[]).map(s=>{const [a,p]=s.split('+'),x=positions(r,a),y=positions(r,p),d=F(x)&&F(y)?(y-x+12)%12:null;return {label:s.replace('+',' + '),status:d===null?null:[0,4,8].includes(d),distance:d===null?null:d+1};});}
const positions=(r,g)=>r.bnn?.positions?.[g]?.sign;
// D1-only BNN + Ashtakavarga, independently of KP boundaries. One row per exact observation.
function bnnObservation(r,e,av){
 if(!av||!F(av.at)||!av.positions)return null;
 const chains=links(r,e).filter(x=>x.status===true),anchors=[...new Set(chains.flatMap(x=>x.label.split(' + ')))];
 const grahas=['Jupiter','Saturn'].map(g=>{const v=root.AGENT99_AV.row(r.a99,g,av)?.transit;if(!v)return {g,contacts:[],known:false};
 const contacts=anchors.map(p=>({p,d:(v.sign-positions(r,p)+12)%12})).filter(z=>[0,4,8].includes(z.d)).map(z=>({p:z.p,relation:z.d===0?'Same sign':z.d===4?'5th':'9th'}));
 return {g,known:true,sign:v.sign,contacts,points:v.points,sav:v.sav,kaksha:v.kaksha,bindu:v.kakshaBindu,retro:v.retro,band:v.points==null?'unknown':v.points>=5?'higher':v.points===4?'mixed':'lower'};});
 const contact=grahas.filter(g=>g.contacts.length),support=contact.filter(g=>g.points>=5),low=contact.filter(g=>g.points<4),complete=grahas.every(g=>g.known&&Number.isInteger(g.points));
 return {at:av.at,grahas,chainCount:chains.length,complete,contact:contact.length,support:support.length,low:low.length,source:av.source};
}
function bnnScan(r,e,opt,extra=[]){if(!['timed','variant'].includes(e.kind))return {links:[],rows:[],count:0};const o=range(r,opt),chain=links(r,e),M=new Map();
 for(const p of [...Object.values(r.a99?.prepared??{}),...extra])if(F(p?.at)&&p.at>=o.a&&p.at<o.b)M.set(p.at,p);
 return {links:chain,rows:[...M.values()].sort((a,b)=>a.at-b.at).map(p=>bnnObservation(r,e,p)).filter(Boolean),count:M.size};}
async function bnnLive(r,e,opt,{current=()=>true,progress=()=>{}}={}){const o=range(r,opt),step=30*DAY;if(o.b-o.a>3660*DAY)throw Error('Choose at most ten years for 30-day live sampling. The standalone has prepared samples only.');const result=[];const a=Math.max(o.a,Math.ceil((o.a+OFF)/DAY)*DAY-OFF);for(let t=a;t<o.b;t+=step){if(!current())return null;const av=root.AGENT99_AV.get(r.a99,t,true);if(av)result.push(av);if(result.length%4===0){progress(result.length+' exact observations collected');await new Promise(ok=>setTimeout(ok,0));}}return bnnScan(r,e,opt,result);}
const note=()=>'<p>Type an event to look up original KP gates and separate proposed rules, or search 480 KP questions plus 522 BNN combinations. Results are traditional rule matches, not empirically validated forecasts. High-stakes topics are historical records or source reference only. All time windows are exact Dasha intervals, displayed in Dubai time.</p>';
root.AGENT103_FINDER=Object.freeze({intents,resolve,defaults,search,compileLanes,at,detail,bnn,links,bnnObservation,bnnScan,bnnLive,note,fmt,date,parse,H,LEVEL,VR,RECORD,norm});
if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT103_FINDER;
})(typeof window!=='undefined'?window:globalThis);
