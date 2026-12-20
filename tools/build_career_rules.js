'use strict';
const fs=require('fs'),path=require('path');
const sources={
 career:{label:'@prisri/jyotish v1.1.15 · src/predictions/career.ts',kind:'Imported heuristic, adapted; not a Shastra verse'},
 growth:{label:'@prisri/jyotish v1.1.15 · src/predictions/growth.ts',kind:'Imported heuristic, adapted; not a Shastra verse'},
 app:{label:'Agent38 · D1/D3/D9/D10 and house-link evidence',kind:'App-defined traditional screening convention; not a Shastra verse'}
};
const rules=[];const eq=(fact,value)=>({fact,op:'eq',value}),inside=(fact,value)=>({fact,op:'in',value}),all=(...x)=>({all:x}),any=(...x)=>({any:x}),not=x=>({not:x});
function add(id,source,domain,group,weight,title,condition,text){rules.push({id,source,domain,group,weight,title,condition,text});}
add('C_H7_OVER_H6','career','enterprise','sav_balance',2,'H7 exceeds H6 by more than 3 bindus',eq('sav.enterpriseAdvantage',true),'Client and trade themes have a stronger SAV comparison than service under this convention.');
add('C_H6_OVER_H7','career','employment','sav_balance',2,'H6 exceeds H7 by more than 3 bindus',eq('sav.employmentAdvantage',true),'Service and structured-work themes have a stronger SAV comparison than trade under this convention.');
add('C_H3_SAV','career','enterprise','initiative_sav',1,'H3 SAV at least 30',eq('sav.high3',true),'The imported screen emphasizes initiative and communication.');
add('C_H10_LORD_ENTERPRISE','career','enterprise','lord10_route',2,'H10 lord placed in H1, H3, H7, H10 or H11',inside('d1.h10.lordHouse',[1,3,7,10,11]),'Self-directed work, enterprise, clients, public responsibilities or networks are linked to vocation.');
add('C_H10_LORD_SERVICE','career','employment','lord10_route',1,'H10 lord placed in H6, H8 or H12',inside('d1.h10.lordHouse',[6,8,12]),'Imported service-oriented route; institutional or complex responsibilities are possible themes, not a career prescription.');
add('C_SUN_MARS_H10_JOB','career','employment','authority_h10',1,'Sun or Mars occupies H10',eq('d1.h10.sunMars',true),'Authority, execution and organizational responsibility are traditional motifs.');
add('C_SUN_MARS_H10_BUS','career','enterprise','authority_h10',1,'Sun or Mars occupies H10',eq('d1.h10.sunMars',true),'Independent execution and decision-making are traditional motifs.');
add('C_MERC_RAHU_H10','career','enterprise','commerce_h10',2,'Mercury or Rahu occupies H10',eq('d1.h10.mercRahu',true),'Commerce, systems, innovation or communication are symbolic professional themes.');
add('C_JUP_H10_JOB','career','employment','advisory_h10',1,'Jupiter occupies H10',eq('d1.h10.jupiter',true),'Teaching, advisory or institutional responsibility motifs.');
add('C_JUP_H10_BUS','career','enterprise','advisory_h10',1,'Jupiter occupies H10',eq('d1.h10.jupiter',true),'Advisory and knowledge-based client-service motifs.');
add('C_MARS_RAHU_H3','career','enterprise','initiative_h3',1,'Mars or Rahu occupies H3',eq('d1.h3.marsRahu',true),'Technical initiative or unconventional communication motifs.');
add('G_H10_SAV_HIGH','growth','growth','sav10',2,'H10 SAV at least 32',eq('sav.high10',true),'Higher bindu band for vocation in the imported heuristic.');
add('G_H10_SAV_MID','growth','growth','sav10',1,'H10 SAV 28–31',eq('sav.mid10',true),'Intermediate supportive SAV band.');
add('G_H10_SAV_LOW','growth','growth','sav10',-1,'H10 SAV below 25',eq('sav.low10',true),'Lower SAV band is a caution within this traditional scoring convention.');
add('G_H10_ANG_TRI','growth','growth','lord10_placement',2,'H10 lord occupies an angle, trine or H11',inside('d1.h10.lordHouse',[1,4,5,7,9,10,11]),'Professional role links with foundational, governance or collective themes.');
add('G_H10_DIGNITY','growth','growth','lord10_dignity',2,'H10 lord in own or exalted sign',inside('d1.h10.dignity',['Own sign','Exalted']),'D1 lord-dignity support; not a guarantee of success.');
add('A_H10_DEBIL','app','growth','lord10_dignity',-2,'H10 lord debilitated',eq('d1.h10.dignity','Debilitated'),'Check mitigation and other chart evidence before interpreting a challenge.');
add('G_H11_LORD_H10','growth','growth','career_network',1,'H11 lord in H10 or H10 lord in H11',any(eq('d1.h11.lordHouse',10),eq('d1.h10.lordHouse',11)),'Vocation and network themes are linked; no earnings forecast.');
add('G_AMK_MERC_MARS','growth','enterprise','amatya',1,'Seven-graha Amatyakaraka Mercury or Mars',inside('jaimini.amk',['Mercury','Mars']),'Amatyakaraka commerce or technical/execution motif; Rahu excluded in the app’s seven-graha scheme.');
add('A_H7_DIGNITY_GOOD','app','enterprise','lord7_dignity',1,'D1 H7 lord own or exalted',inside('d1.h7.dignity',['Own sign','Exalted']),'Client, collaboration and agreement themes supported by dignity.');
add('A_H7_DIGNITY_LOW','app','enterprise','lord7_dignity',-1,'D1 H7 lord debilitated',eq('d1.h7.dignity','Debilitated'),'Competing client and agreement themes; not a partnership directive.');
add('A_H6_DIGNITY_GOOD','app','employment','lord6_dignity',1,'D1 H6 lord own or exalted',inside('d1.h6.dignity',['Own sign','Exalted']),'Service and work-routine themes have lord-dignity support.');
add('A_H6_DIGNITY_LOW','app','employment','lord6_dignity',-1,'D1 H6 lord debilitated',eq('d1.h6.dignity','Debilitated'),'Work-routine themes carry a traditional caution.');
add('A_D10_H10_GOOD','app','growth','d10_lord10',2,'D10 H10 lord own or exalted',inside('d10.h10.dignity',['Own sign','Exalted']),'Independent Dashamsha Lagna career-strength screen.');
add('A_D10_H10_LOW','app','growth','d10_lord10',-2,'D10 H10 lord debilitated',eq('d10.h10.dignity','Debilitated'),'Independent Dashamsha caution; retain disagreement with D1.');
add('A_D10_H7_GOOD','app','enterprise','d10_lord7',1,'D10 H7 lord own or exalted',inside('d10.h7.dignity',['Own sign','Exalted']),'Professional clients and external collaboration context.');
add('A_D10_H7_LOW','app','enterprise','d10_lord7',-1,'D10 H7 lord debilitated',eq('d10.h7.dignity','Debilitated'),'Professional client and agreement caution.');
add('A_D10_H6_GOOD','app','employment','d10_lord6',1,'D10 H6 lord own or exalted',inside('d10.h6.dignity',['Own sign','Exalted']),'Professional service and routine context.');
add('A_D10_H6_LOW','app','employment','d10_lord6',-1,'D10 H6 lord debilitated',eq('d10.h6.dignity','Debilitated'),'Professional routine caution.');
add('A_D9_L10_GOOD','app','growth','d9_d1lord10',1,'D1 H10 lord owns or is exalted in its D9 sign',inside('d9.d1Lord10Dignity',['Own sign','Exalted']),'Navamsha sign-dignity cross-check of the natal career lord.');
add('A_D9_L10_LOW','app','growth','d9_d1lord10',-1,'D1 H10 lord debilitated in D9',eq('d9.d1Lord10Dignity','Debilitated'),'Natal career lord has a competing Navamsha dignity indication.');
add('A_D3_H3_GOOD','app','enterprise','d3_lord3',1,'D3 H3 lord own or exalted',inside('d3.h3.dignity',['Own sign','Exalted']),'Drekkana self-effort and communication screen.');
add('A_D3_H3_LOW','app','enterprise','d3_lord3',-1,'D3 H3 lord debilitated',eq('d3.h3.dignity','Debilitated'),'Drekkana competing initiative theme.');
add('A_CONSULT_MERC_JUP','app','consulting','consult_karaka',1,'Mercury or Jupiter linked to H10 by occupation, ownership or full aspect',eq('d1.consultLink10',true),'Knowledge-sharing, communication and advisory role motifs.');
add('A_CONSULT_3_7_10','app','consulting','consult_route',1,'H10 lord in H3 or H7',inside('d1.h10.lordHouse',[3,7]),'Communication or client-facing professional route.');
add('A_CONSULT_D10','app','consulting','consult_d10',1,'Mercury or Jupiter linked to D10 H10',eq('d10.consultLink10',true),'Independent Dashamsha advisory or communication cross-check.');
const registry={version:'1.0.0',sources,rules};const dir=path.join(__dirname,'../src/data');
fs.writeFileSync(path.join(dir,'career_rules.json'),JSON.stringify(registry,null,2)+'\n');
fs.writeFileSync(path.join(dir,'career_rules.js'),'/* Generated by tools/build_career_rules.js; offline JSON mirror. */\n(function(root){const data='+JSON.stringify(registry)+';root.CAREER_RULES=data;if(typeof module!=="undefined"&&module.exports)module.exports=data;})(typeof window!=="undefined"?window:globalThis);\n');
console.log(rules.length+' career rules');
