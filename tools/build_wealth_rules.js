'use strict';
const fs=require('fs'),path=require('path');
const sources={
 wealth:{label:'@prisri/jyotish v1.1.15 · src/predictions/wealth.ts',kind:'Imported heuristic, adapted; not a verified classical verse'},
 growth:{label:'@prisri/jyotish v1.1.15 · src/predictions/growth.ts',kind:'Imported heuristic, adapted; not a verified classical verse'},
 shastra:{label:'Agent37 Shastra registry · structural candidate checks',kind:'Existing traditional screening convention; not an independent confirmation'},
 app:{label:'Agent39 · house / divisional cross-check',kind:'App-defined traditional evidence convention'}
};
const rules=[],eq=(fact,value)=>({fact,op:'eq',value}),inside=(fact,value)=>({fact,op:'in',value}),all=(...x)=>({all:x}),any=(...x)=>({any:x});
function add(id,source,domain,group,weight,title,condition,text){rules.push({id,source,domain,group,weight,title,condition,text});}
const good=['Own sign','Exalted'],f=(d,h)=>'d'+d+'.h'+h+'.dignity';
for(const [id,w,label] of [['high11',2,'H11 SAV ≥35'],['mid11',1,'H11 SAV 30–34'],['base11',1,'H11 SAV 28–29'],['low11',-1,'H11 SAV below 28']])
 add('W_SAV_'+id,'wealth','income','sav11',w,label,eq('sav.'+id,true),'H11 bindu band only; no monetary magnitude inferred.');
add('W_SAV_BIG','wealth','retention','sav_gap',2,'H11 − H12 ≥5 and H11 ≥32',eq('sav.bigGap',true),'Source Mahadhan numerical screen; not an established Dhana Yoga or real cash surplus.');
add('W_SAV_POS','wealth','retention','sav_gap',1,'H11 exceeds H12',eq('sav.positiveGap',true),'Positive traditional bindu difference only.');
add('W_SAV_NEG','wealth','retention','sav_gap',-1,'H11 below H12',eq('sav.negativeGap',true),'Negative bindu difference only; not actual expenditure.');
add('W_SAV_SAVE','wealth','retention','sav_gap',1,'H11 − H12 ≥4 and H2 ≥25',eq('sav.savingScreen',true),'Source retention screen overlaps other gap rules and is not added twice.');
add('W_SAV_H2_LOW','wealth','retention','sav2',-1,'H2 SAV below 26',eq('sav.low2',true),'Traditional H2 resource caution.');
add('G_H2_HIGH','growth','retention','sav2',1,'H2 SAV at least 30',eq('sav.high2',true),'Traditional resource emphasis.');
add('W_EXALTED_H2','wealth','retention','h2_exalt',2,'Classical exalted planet occupies H2',eq('d1.exalted2',true),'Structural exaltation/occupation candidate.');
add('W_L11_ANG_TRI','wealth','income','lord11_route',2,'H11 lord in H1, H4, H5, H7, H9, H10 or H11',inside('d1.h11.lordHouse',[1,4,5,7,9,10,11]),'Network and gain symbolism linked to angular or trinal roles.');
add('G_L2L11','growth','income','resource_link',2,'H2 lord in H11 or H11 lord in H2',any(eq('d1.h2.lordHouse',11),eq('d1.h11.lordHouse',2)),'Resource/network linkage; exchange shown independently if both hold.');
add('G_L10L11','growth','business','profession_link',2,'H10 lord in H11 or H11 lord in H10',any(eq('d1.h10.lordHouse',11),eq('d1.h11.lordHouse',10)),'Vocation/network linkage; not a revenue prediction.');
add('G_L11_OCC','growth','income','h11_occupation',1,'Planet occupies H11',eq('d1.occupied11',true),'Occupancy is a motif without a universal benefic classification.');
add('G_L7_SERVICE','app','business','client_route',1,'H7 lord in H2, H10 or H11',inside('d1.h7.lordHouse',[2,10,11]),'Client, resources and professional-network connection.');
add('G_L2_VOCATION','app','business','resource_vocation',1,'H2 lord in H6, H7 or H10',inside('d1.h2.lordHouse',[6,7,10]),'Resource themes linked with work, clients or profession.');
add('W_MARS_PROP','wealth','property','mars_place',1,'Mars occupies H1, H4, H9, H10 or H11',inside('d1.planetHouse.Mars',[1,4,9,10,11]),'Traditional Mars/property motif, not property value or purchase timing.');
add('W_SAT_PROP','wealth','property','sat_place',1,'Saturn occupies H1, H4, H10 or H11',inside('d1.planetHouse.Saturn',[1,4,10,11]),'Traditional maintenance, structure and responsibility motif.');
add('W_MARS_VENUS4','wealth','property','occupancy4',1,'Mars or Venus in H4',eq('d1.marsVenus4',true),'Property and built-environment symbolism.');
for(const [d,h,dom] of [[1,2,'retention'],[1,11,'income'],[1,7,'business'],[1,4,'property'],[4,4,'property'],[10,10,'business'],[10,11,'business'],[9,2,'retention'],[9,11,'income']]){
 add('A_D'+d+'_H'+h+'_GOOD','app',dom,'d'+d+' lord'+h,1,'D'+d+' H'+h+' lord own or exalted',inside(f(d,h),good),'Divisional lord-dignity support; symbolic only.');
 add('A_D'+d+'_H'+h+'_LOW','app',dom,'d'+d+' lord'+h,-1,'D'+d+' H'+h+' lord debilitated',eq(f(d,h),'Debilitated'),'Divisional caution; check other evidence and mitigation.');
}
for(const h of [2,11]){
 add('A_D9_D1L'+h+'_GOOD','app',h===2?'retention':'income','d9 natal lord'+h,1,'D1 H'+h+' lord own or exalted in D9',inside('d9.d1Lord'+h+'Dignity',good),'Independent sign-dignity comparison, not an independent validation.');
 add('A_D9_D1L'+h+'_LOW','app',h===2?'retention':'income','d9 natal lord'+h,-1,'D1 H'+h+' lord debilitated in D9',eq('d9.d1Lord'+h+'Dignity','Debilitated'),'Competing sign-dignity indication.');
}
for(const h of [6,8,12])add('W_DUSTHANA_'+h,'shastra','obligations','dusthana'+h,0,'H'+h+' lord placed in H6, H8 or H12',inside('d1.h'+h+'.lordHouse',[6,8,12]),'Placement-only Viparita candidate. No cancellation or protection against losses established.');
add('W_GAJA','shastra','income','yoga_gaja',0,'Jupiter angular from Moon',inside('d1.jupiterFromMoon',[1,4,7,10]),'Angular candidate; stricter Gajakesari formation is evaluated in Agent37, not assumed here.');
add('W_CHANDRA_MANGALA','wealth','business','yoga_moonmars',0,'Moon–Mars conjunction or opposition (sign-based)',inside('d1.marsFromMoon',[1,7]),'Variant from source; not a claim of full classical yoga or financial acumen.');
add('W_BUDHADITYA','wealth','business','yoga_sunmercury',0,'Sun and Mercury share a sign',eq('d1.sunMercury',true),'Structural candidate; combustion, degree and dignity require separate verification.');
add('A_INDU_BENEFIC','wealth','income','indu_occupancy',0,'Jupiter or Venus occupies Indu Lagna',eq('indu.jupiterVenus',true),'Indu Lagna occupation context only. No claim of wealth magnitude.');
add('A_D11_H11','app','income','d11_context',0,'D11 H11 lord own or exalted',inside('d11.h11.dignity',good),'Imported reverse-start D11 convention shown descriptively; variants differ, not scored.');
add('A_D2_LORD2','app','retention','d2_context',0,'D1 H2 lord own or exalted in D2',inside('d2.d1Lord2Dignity',good),'Parashari Cancer/Leo Hora context; not a full twelve-sign wealth chart.');
const registry={version:'1.0.0',sources,rules},dir=path.join(__dirname,'../src/data');
fs.writeFileSync(path.join(dir,'wealth_rules.json'),JSON.stringify(registry,null,2)+'\n');
fs.writeFileSync(path.join(dir,'wealth_rules.js'),'/* Generated offline JSON mirror. */\n(function(root){const data='+JSON.stringify(registry)+';root.WEALTH_RULES=data;if(typeof module!=="undefined"&&module.exports)module.exports=data;})(typeof window!=="undefined"?window:globalThis);\n');
console.log(rules.length+' wealth rules');
