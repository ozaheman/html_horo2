/* Agent108: compare event stages at identical Dasha instants. No output is a probability. */
(function(root){'use strict';
const M=()=>root.AGENT103_FINDER,C=()=>root.AGENT82_EVENT_CASCADE,P=()=>root.AGENT106_PROGRESSIVE,N=()=>root.AGENT107_REQUEST;
const LEVEL={MD:1,AD:2,PD:3,SD:4},keys=['md','ad','pd','sd'],MODES=['progressive','progressiveAnchor','nlLed','nlLedAnchor','full','anchor'];
const F=Number.isFinite,valid=a=>Array.isArray(a)&&a.every(x=>Number.isInteger(x)&&x>=1&&x<=12),uniq=a=>[...new Set(a)].sort((x,y)=>x-y),diff=(a,b)=>a.filter(x=>!b.includes(x)),inter=(a,b)=>a.filter(x=>b.includes(x));
const GROUPS=Object.freeze({
 property:['property_purchase','new_vehicle','office_buy','office_rent','home_rent','property_sale','construction','property_booking','purchase_agreement','property_registration','property_possession','relocation','office_acquisition'],
 career:['employment','promotion','job_change','career_entry','appointment','business_launch','new_partner','staff_recruitment','business_expansion'],
 project:['business_enquiry','design_win','project_award','project_commission','business_contract','income_contract','payment_receipt','earned_income','business_expansion','office_acquisition'],
 resources:['payment_receipt','earned_income','income_contract','business_contract','employment','promotion','property_purchase','office_buy','office_rent'],
 education:['college_application','college_admission','college_enrollment','higher_education','examination'],
 travel:['short_travel','long_travel','foreign_business','visa_application','relocation','permanent_relocation','pilgrimage'],
 family:['marriage','family_ceremony','child_education_milestone'],
 spiritual:['initiation','pilgrimage','spiritual_role','ashram','spiritual_teaching','guru_meeting','retreat'],
 recognition:['design_win','project_award','appointment','promotion','public_honor','other_award','spiritual_role']
});
const alias={home_buy_source:'property_purchase',home_buy_financed:'property_purchase',home_buy_alternative:'property_purchase',home_possession_source:'property_possession',home_sale_source:'property_sale',home_contract_source:'purchase_agreement',home_construction:'construction',marriage_notes:'marriage'};
const canon=id=>alias[id]??id;
// Stage definitions are observation criteria, not asserted astrological effects.
const STAGES=Object.freeze({
 property_purchase:['Ownership transfer / completed purchase','Title or purchase completion; not booking or possession.','Mars, Saturn','Home/land D4; comfort D16'],
 new_vehicle:['Vehicle acquisition','Dated vehicle registration, delivery or invoice as the stated stage.','Venus, Moon, Mars','Conveyance D16; distinguish D4 property'],
 office_buy:['Commercial ownership','Commercial title/purchase; not signing a lease.','Mars, Saturn, Mercury','D4 premises and D10 professional use'],
 office_rent:['Commercial lease','Executed commercial lease or tenancy; not title transfer.','Mercury, Saturn, Venus','D4 premises and D10 professional use'],
 home_rent:['Residential tenancy','Executed residential tenancy; not commercial lease or title.','Moon, Venus','D4 residential premises'],
 property_sale:['Property disposal','Completed documented disposal; not a listing, valuation or proceeds forecast.','Mars, Saturn, Mercury','D4 asset context'],
 construction:['Construction commencement','Dated start or agreed construction milestone, not property purchase.','Mars, Saturn','D4 site and D10 work'],
 property_booking:['Reservation','Dated reservation confirmation.','Venus, Mars, Mercury','D4 home and D3 documentation'],
 purchase_agreement:['Executed agreement','Dated signed purchase agreement, not registration.','Mercury, Venus, Mars','D4 property and D3 communication'],
 property_registration:['Title registration','Registry/title document date, not handover.','Mercury, Mars, Saturn','D4 property and D3 documents'],
 property_possession:['Handover / keys','Dated possession or handover, not title registration.','Moon, Venus, Mars','D4 home and D16 comfort'],
 relocation:['Residence change','Actual residential move, not ownership.','Moon, Rahu, Saturn','D4 home and D9 travel context'],
 office_acquisition:['Premises milestone','Lease or ownership record; this broad route cannot distinguish the legal tenure.','Saturn, Mercury, Mars','D4 premises and D10 profession'],
 employment:['Joining / active service','Dated commencement of employment, not offer alone.','Saturn, Mercury, Jupiter','D10 profession, H6 service'],
 career_entry:['Career entry','First recorded professional appointment.','Saturn, Mercury, Jupiter','D10 professional commencement'],
 appointment:['Formal appointment','Assumption of defined office or responsibility.','Sun, Saturn, Jupiter','D10 role and D5 recognition'],
 promotion:['Increase in grade or responsibility','Formal dated promotion; continued employment or salary receipt alone is not promotion.','Sun, Jupiter, Saturn','D10 responsibility and D5 distinction'],
 job_change:['Employer / role change','Dated transfer, employer switch or role change; not a generic promotion.','Saturn, Moon, Mercury','D10 role and D3 change'],
 business_launch:['Venture commencement','Dated enterprise establishment or start, not a proposed plan.','Saturn, Mercury, Venus','D10 occupation and D9 business context'],
 new_partner:['Partnership commencement','Documented new partnership, not a client contract.','Mercury, Venus, Saturn','D9 partnership, D10 professional'],
 staff_recruitment:['Staff appointment','Accepted appointment or commencement, not job advertisement.','Saturn, Mercury, Jupiter','D10 work and D3 communication'],
 business_expansion:['Operational expansion','Dated new branch or added capacity, not a projected revenue change.','Saturn, Jupiter, Mercury','D10 operations and D2 resources'],
 business_enquiry:['Enquiry received','Dated request from a client, not selection or award.','Mercury, Moon, Venus','D3 communications and D10 work'],
 design_win:['Design selection','Dated selection notice, not a signed commission.','Venus, Mercury, Sun','D5 creativity, D10 profession'],
 project_award:['Project award','Dated award or selection notice, not a signed agreement or payment.','Sun, Jupiter, Saturn','D5 distinction and D10 project'],
 project_commission:['Scope appointment','Dated scope appointment or notice to proceed.','Saturn, Mercury, Mars','D10 performance of work'],
 business_contract:['Signed commercial contract','Executed agreement, not an enquiry, award or cash receipt.','Mercury, Saturn, Venus','D3 documents and D10 work'],
 income_contract:['Compensation agreement','Agreement for compensation, not actual receipt.','Mercury, Saturn, Venus','D2 resource context and D10 work'],
 payment_receipt:['Cash / payment recorded','Dated actual receipt or accounting record; no amount or probability inferred.','Mercury, Venus, Saturn','D2 resource context'],
 earned_income:['Earned remuneration recorded','Dated earned compensation; may overlap receipt. Do not count the same record twice.','Saturn, Venus, Mercury','D2 resources and D10 employment']
});
const ORDER=Object.freeze({
 property:['property_booking','purchase_agreement','property_purchase','property_registration','property_possession'],
 project:['business_enquiry','design_win','project_award','project_commission','business_contract','payment_receipt'],
 career:['career_entry','employment','promotion','job_change'],
 education:['college_application','college_admission','college_enrollment','examination','higher_education']
});
const policy='Fixed selected-geometry comparison. One core-house MD gate and later cumulative coverage remain unchanged. No separate event is deduced just because an adjacent event matches. Competing means another activity rule, not an automatic malefic, loss or denial. Exact durations are rule exposure, not probabilities. Identical timing geometries remain indistinguishable even if their labels differ.';
function config(r,e,lane){
 if(!e||!lane?.c||lane.c.recordOnly||!['timed','variant'].includes(e.kind))return null;
 const id=canon(e.id),groups=Object.entries(GROUPS).filter(([,v])=>v.includes(id)).map(([k])=>k),all=M().intents(r),ids=[...new Set(groups.flatMap(k=>GROUPS[k]).concat(lane.c.route.rivals??[]))].filter(x=>x!==id);
 const rivals=ids.flatMap(i=>{const q=all.find(e=>e.id===i&&['timed','variant'].includes(e.kind));if(!q)return [];const ls=M().compileLanes(r,q),l=ls[P().defaultLane(q,ls)];return l?[{e:q,c:l.c,label:l.label}]:[];});
 // Also include coincident original routes even when the catalogue did not assign a shared group.
 for(const q of all.filter(q=>q.kind==='timed'&&canon(q.id)!==id&&!rivals.some(x=>x.e.id===q.id))){if(q.c?.route.cusp===lane.c.route.cusp&&valid(q.c.route.core)&&uniq(q.c.route.core).join(',')===uniq(lane.c.route.core).join(',')){const ls=M().compileLanes(r,q),l=ls[P().defaultLane(q,ls)];if(l)rivals.push({e:q,c:l.c,label:l.label});}}
 return {e,c:lane.c,label:lane.label,id,groups,rivals};
}
function geometry(c,mode){const r=c.route;return JSON.stringify([r.cusp,uniq(r.core),mode==='full'||mode==='anchor'?uniq(r.signature??[]):null]);}
function detail(c,w,depth,mode){if(!c||c.recordOnly||!w)return {state:null,md:null,covered:null,missing:null,done:null};const n=LEVEL[depth];if(!n||!MODES.includes(mode))throw Error('Invalid comparison depth or pathway.');const x=mode.startsWith('nlLed')?N().timing(c,w,depth,mode.endsWith('Anchor')?'anchor':'full'):mode.startsWith('progressive')?P().evaluate(c,w,depth,mode.endsWith('Anchor')?'anchor':'full'):null;
 if(x)return {state:x.searchMatch,md:x.mdEligible,covered:x.covered,missing:x.missing,done:x.completionDepth};
 const z=C().evaluate(c,w,mode);return {state:z.gates[n]??null,md:z.raw[1]??null,covered:null,missing:null,done:null};
}
const gate=(c,w,d,m)=>detail(c,w,d,m).state;
function stage(e,c){const a=STAGES[canon(e.id)];return {name:a?.[0]??e.label,document:a?.[1]??root.AGENT98_EVENT?.OBS?.[canon(e.id)]??c.route.observed??'Document the actual named activity separately.',karakaNote:a?.[2]??'See natal karaka mapping',vargaNote:a?.[3]??'Selected route divisional charts'};}
function placements(r,e,c){const p=stage(e,c),links=M().links(r,e),names=uniqStrings([...(c.route.karakas??[]),...links.flatMap(x=>x.label.split(' + ')),...(STAGES[canon(e.id)]?.[2]?.split(', ')??[])]),v=[...new Set(c.route.vargas??[])];return {stage:p,links,karakas:names,vargas:v.map(d=>({d,planets:names.map(g=>({g,h:r.vargas?.charts?.[d]?.planets?.[g]?.house??null,relation:r.vargas?.charts?.[d]?.planets?.[g]?.relation??null})),lord:r.vargas?.charts?.[d]?.houses?.find(h=>h.house===c.route.cusp)?.lord??null}))};}
const uniqStrings=a=>[...new Set(a.filter(Boolean))];
function point(r,plan,w,depth='SD',mode='progressive',withContext=true,at=null){if(!plan)return null;const a=detail(plan.c,w,depth,mode),set=uniq(plan.c.route.core),av=withContext&&F(at)?root.AGENT104_HISTORY?.avAt(r,at,false):null,extra=(e,c)=>withContext?{...placements(r,e,c),result:N().analyze(c,w,depth,r.a89)?.summary??null,transit:av?M().bnnObservation(r,e,av):null}:null,items=plan.rivals.map(x=>{const b=detail(x.c,w,depth,mode),core=uniq(x.c.route.core),equivalent=geometry(plan.c,mode)===geometry(x.c,mode);return {id:x.e.id,e:x.e,label:x.label,c:x.c,state:b.state,md:b.md,covered:b.covered,missing:b.missing,done:b.done,shared:inter(set,core),onlySelected:diff(set,core),onlyRival:diff(core,set),equivalent,context:extra(x.e,x.c)};});
 // Unknown rivals must never produce a confident unique result.
 const active=items.filter(x=>x.state===true),unknown=items.filter(x=>x.state==null),state=a.state===null?'unknown':a.state===false?'selected-not-met':active.length?'overlap':unknown.length||!items.length?'unresolved':'selected-only';
 return {selected:a,items,active:active.map(x=>x.id),unknown:unknown.map(x=>x.id),state,depth,mode,context:extra(plan.e,plan.c)};
}
const totals=()=>({selectedOnly:0,both:0,rivalOnly:0,neither:0,unknown:0});
function range(r,plan,start,end,depth='SD',mode='progressive',reference=start){
 if(!plan||!F(start)||!F(end)||end<=start||!LEVEL[depth]||!MODES.includes(mode))return null;
 const parts=C().partitions(r.a82.tree,start,end),pair=plan.rivals.map(x=>({id:x.e.id,label:x.e.label,geometry:x.label,equivalent:geometry(plan.c,mode)===geometry(x.c,mode),...totals()})),joint={selectedOnly:0,overlap:0,unresolved:0,selectedNotMet:0,unknown:0},windows=[],memo=new Map();let covered=0;
 for(const w of parts){const k=keys.slice(0,LEVEL[depth]).map(g=>w[g]).join('|');let z=memo.get(k);if(!z){z=point(r,plan,w,depth,mode,false);memo.set(k,z);}const d=w.end-w.start;covered+=d;const a=z.selected.state;
  for(let i=0;i<pair.length;i++){const b=z.items[i].state,cat=a==null||b==null?'unknown':a&&b?'both':a?'selectedOnly':b?'rivalOnly':'neither';pair[i][cat]+=d;}
  const cat={'selected-only':'selectedOnly',overlap:'overlap',unresolved:'unresolved','selected-not-met':'selectedNotMet',unknown:'unknown'}[z.state];joint[cat]+=d;
  if(a!==true)continue;const labels=z.active.join('|'),p=windows.at(-1);if(p&&p.end===w.start&&p.state===z.state&&p.lords===k&&p.active.join('|')===labels&&p.unknown.join('|')===z.unknown.join('|'))p.end=w.end;else windows.push({start:w.start,end:w.end,state:z.state,lords:k,active:z.active,unknown:z.unknown});}
 const knownGap=Math.max(0,end-start-covered);if(knownGap>.1){joint.unknown+=knownGap;for(const p of pair)p.unknown+=knownGap;}
 return {start,end,depth,mode,reference,covered,joint,pair,windows,comparators:pair.length};
}
function snapshot(r,e,lane,w,depth,mode='progressive'){const p=config(r,e,lane),z=point(r,p,w,depth,mode,false);return z?{version:'108.0',mode,depth,rule:lane.label,selected:z.selected.state,result:z.state,rivals:z.items.map(x=>({id:x.id,geometry:x.label,match:x.state,equivalent:x.equivalent}))}:null;}
function historySummary(records){return Object.fromEntries(['event','control'].map(outcome=>{const a=records.filter(x=>x.outcome===outcome),s={records:a.length,selectedOnly:0,overlap:0,unresolved:0,selectedNotMet:0,unknown:0};for(const x of a){const z=x.differentiation?.version==='108.0'?x.differentiation.result:null;const k={'selected-only':'selectedOnly',overlap:'overlap',unresolved:'unresolved','selected-not-met':'selectedNotMet',unknown:'unknown'}[z]??'unknown';s[k]++;}return [outcome,s];}));}
root.AGENT108_DIFFERENTIATION=Object.freeze({GROUPS,ORDER,STAGES,MODES,policy,config,geometry,point,range,snapshot,historySummary,gate,canon,stage});
if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT108_DIFFERENTIATION;
})(typeof window!=='undefined'?window:globalThis);
