/* Agent62: distinguish candidate event routes, without claiming actual event predictions. */
(function(root){'use strict';
const A=()=>root.AGENT60_EVENT_SPECIFIC;
const make=(id,name,group,cusp,core,signature,aux,vargas)=>Object.freeze({id,name,group,cusp,core:Object.freeze(core),signature:Object.freeze(signature),aux:Object.freeze(aux),vargas:Object.freeze(vargas)});
const NEW=Object.freeze({
 college_admission:make('college_admission','College / university admission','Learning',9,[4,9,11],[4,11],[3,5],[1,9,24]),
 short_travel:make('short_travel','Short journey / local travel','Travel',3,[3,11,12],[3,11],[4,6],[1,3,9]),
 long_travel:make('long_travel','Long-distance journey / travel abroad','Travel',9,[3,9,12],[9,12],[4,11],[1,9,12])
});
const routes=[
 {id:'college_admission',legacy:'education',name:'College / university admission',group:'Development',resultant:'Applications, admissions, enrolment or family education planning themes. Admission is not guaranteed; a child’s own chart is not calculated.',rule:NEW.college_admission,contextOnly:true,rivals:['higher_education']},
 {id:'short_travel',legacy:'travel',name:'Short travel / local journey',group:'Travel',resultant:'Local visits, short journeys or travel arrangements; no dated actual journey is established.',rule:NEW.short_travel,contextOnly:true,rivals:['long_travel','relocation']},
 {id:'long_travel',legacy:'travel',name:'Long-distance / overseas travel',group:'Travel',resultant:'Long-distance trips or overseas travel planning; no journey, visa, or relocation outcome is established.',rule:NEW.long_travel,contextOnly:true,rivals:['short_travel','relocation']},
 {id:'property_sale',legacy:'property',name:'Property sale / disposal',group:'Household',resultant:'Property disposal, sale discussions or transfer of ownership theme; not a forecast of sale, timing, price or proceeds.',contextOnly:true,rivals:['property_purchase','construction','relocation']},
 {id:'construction',legacy:'property',name:'Home construction / renovation',group:'Household',resultant:'Construction, renovation or premises-improvement discussions; commencement or completion is not established.',contextOnly:true,rivals:['property_purchase','property_sale','relocation']}
];
const updates=Object.freeze({
 property_purchase:{name:'New home buying / property acquisition',resultant:'Home purchase or property acquisition theme; the screen cannot distinguish a new home from another property or premises, and does not predict a transaction.',rivals:['property_sale','construction','relocation']},
 relocation:{name:'Moving home / relocation',resultant:'Considering a move or changes to living arrangements; a short trip and a relocation are different candidate routes, not assured events.',rivals:['short_travel','long_travel','property_purchase','property_sale','construction']},
 marriage:{name:'Marriage ceremony / relationship commitments',resultant:'Marriage or existing relationship commitments and family arrangements; no prediction of remarriage, divorce, or marriage date. For a child’s marriage, this is parental context only.'},
 children:{name:'Childbirth / family expansion — family theme only',resultant:'Historical childbirth/adoption route used only to describe general children and family responsibilities; cannot determine pregnancy, conception, childbirth, fertility, delivery or their dates. Medical care and confirmed due dates take precedence.'},
 higher_education:{name:'Degree / qualification completion',resultant:'Study, exams, qualifications or graduation planning; not an admissions prediction or guaranteed degree.',rivals:['college_admission']}
});
function extend(base){return Object.freeze([...base.map(r=>Object.freeze({...r,...updates[r.id]})),...routes.map(r=>Object.freeze(r))]);}
function rule(r){return r.rule??A().CATALOG[r.id];}
function rivals(rows){const index=new Map(rows.map(r=>[[r.id,r.start,r.end].join('|'),r]));return rows.map(r=>{
 const defs=updates[r.id]?.rivals??routes.find(x=>x.id===r.id)?.rivals??[];
 const others=defs.map(id=>index.get([id,r.start,r.end].join('|'))).filter(Boolean).map(x=>({id:x.id,theme:x.theme,broad:x.kp.broad,strict:x.kp.strict,score:x.kp.score,tone:x.tone}));
 const supported=others.filter(x=>x.broad===true).length;
 return {...r,rivalEvents:others,ambiguity:r.kp.broad===true&&supported>0?'More than one candidate route has nominal KP support; event identity remains unresolved.':r.kp.broad!==true&&supported>0?'A competing route has nominal KP support; no confirmed event.':others.length?'No rival broad support in this interval; this does not validate the selected event.':null};
 });}
root.AGENT62_FAMILY_TRAVEL_PROPERTY=Object.freeze({version:'Agent62.1',NEW,extend,rule,rivals});if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT62_FAMILY_TRAVEL_PROPERTY;
})(typeof window!=='undefined'?window:globalThis);
