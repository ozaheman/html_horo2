'use strict';
const fs=require('fs'),path=require('path');
const sources={
 marriage:{label:'Supplied @prisri/jyotish v1.1.15 · src/predictions/marriage.ts',kind:'Adapted structural conditions only; not a verified verse'},
 app:{label:'Agent40 · traditional divisional dignity and house-link screening',kind:'App-defined interpretive convention, not a verified verse'},
 jaimini:{label:'Existing app Arudha / seven-karaka conventions',kind:'Configured traditional method; no independent confirmation'}
},rules=[];
const eq=(fact,value)=>({fact,op:'eq',value}),inside=(fact,value)=>({fact,op:'in',value}),any=(...x)=>({any:x}),good=['Own sign','Exalted'];
const add=(id,source,domain,group,weight,title,condition,text)=>rules.push({id,source,domain,group,weight,title,condition,text});
for(const [d,h,domain] of [[1,7,'commitment'],[9,7,'commitment'],[1,2,'family'],[1,4,'home'],[9,4,'home'],[1,5,'children'],[7,5,'children'],[12,4,'parents'],[12,9,'parents']]){
 const group='D'+d+'H'+h, fact='d'+d+'.h'+h+'.dignity';
 add('R_'+group+'_GOOD','app',domain,group,1,group+' lord own or exalted',inside(fact,good),'Traditional dignity support in this chart frame.');
 add('R_'+group+'_LOW','app',domain,group,-1,group+' lord debilitated',eq(fact,'Debilitated'),'Traditional dignity caution; other indications remain separate.');
}
for(const [g,domain] of [['Venus','commitment'],['Jupiter','commitment'],['Moon','home']]){
 add('R_D9_'+g+'_GOOD','app',domain,'d9_'+g,1,g+' own or exalted in D9',inside('d9.planets.'+g+'.dignity',good),'Karaka dignity, not proof of a relationship outcome.');
 add('R_D9_'+g+'_LOW','app',domain,'d9_'+g,-1,g+' debilitated in D9',eq('d9.planets.'+g+'.dignity','Debilitated'),'Karaka dignity caution, not a diagnosis or personality judgment.');
}
add('R_D1L7_D9_GOOD','app','commitment','d1l7_d9',1,'D1 H7 lord own/exalted in D9',inside('d9.d1Lord7Dignity',good),'Cross-chart dignity evidence from the same natal longitude.');
add('R_D1L7_D9_LOW','app','commitment','d1l7_d9',-1,'D1 H7 lord debilitated in D9',eq('d9.d1Lord7Dignity','Debilitated'),'Competing strength context.');
for(const g of ['Jupiter','Venus','Saturn','Mars','Rahu','Sun']){
 const w=['Jupiter','Venus'].includes(g)?1:['Saturn','Mars'].includes(g)?-1:0;
 add('R_H7_'+g,'marriage','commitment','h7_'+g,w,g+' occupies D1 H7',eq('d1.planets.'+g+'.house',7),'Traditional occupation motif; no marriage age, spouse traits, divorce or outcome inferred.');
}
add('R_H7_JUP_ASP','marriage','commitment','h7_Jupiter',1,'Jupiter full aspect on D1 H7',eq('d1.h7.JupiterAspect',true),'Jupiter sign-based 5th/7th/9th aspect, not a guarantee.');
add('R_H7_SAT_ASP','marriage','commitment','h7_Saturn',-1,'Saturn full aspect on D1 H7',eq('d1.h7.SaturnAspect',true),'Saturn sign-based 3rd/7th/10th aspect, not a delay prediction.');
for(const [a,b,dom] of [[5,7,'romance'],[9,7,'family'],[2,7,'family'],[7,11,'commitment'],[4,7,'home']]){
 add('R_LINK_'+a+'_'+b,a===5||a===9||a===2?'marriage':'app',dom,'link_'+a+'_'+b,0,'H'+a+' and H'+b+' lord placement link',any(eq('d1.h'+a+'.lordHouse',b),eq('d1.h'+b+'.lordHouse',a)),'House theme link only; not a claim about marriage type or family consent.');
}
add('R_VEN_MARS','marriage','romance','venus_mars',0,'Venus–Mars same or opposite sign',inside('d1.venusMarsRelative',[1,7]),'One structural contact; not a prediction of attraction or behavior.');
add('R_RAHU_VEN','marriage','romance','rahu_venus',0,'Rahu and Venus share a sign',eq('d1.rahuVenus',true),'Context only; no caste, culture or personal attribute inferred.');
add('R_SAV7_LOW','marriage','commitment','sav7',-1,'D1 H7 SAV below 24',eq('sav.low7',true),'Adapted numerical bindu band, not a compatibility or harmony rating.');
add('R_SAV7_HIGH','marriage','commitment','sav7',1,'D1 H7 SAV at least 28',eq('sav.high7',true),'Adapted bindu band, not a harmony rating.');
add('R_UL2_JV','jaimini','commitment','ul2',0,'Jupiter or Venus in second from Upapada',eq('ul.secondJV',true),'UL context only; examine occupants, lord and full aspects, not duration of marriage.');
add('R_DK_GOOD','jaimini','commitment','dkd9',0,'Darakaraka own/exalted in D9',inside('dk.d9Dignity',good),'Seven-karaka convention; context only.');
add('R_DK_LOW','jaimini','commitment','dkd9',0,'Darakaraka debilitated in D9',eq('dk.d9Dignity','Debilitated'),'Context only; no spouse evaluation.');
add('R_MANGAL','app','commitment','mangal',0,'Mars in H1/2/4/7/8/12 from any of Lagna, Moon, Venus',eq('mangal.any',true),'Explicit placement screen; not a Mangal Dosha verdict or cancellation assessment.');
const registry={version:'1.0.0',sources,rules},dir=path.join(__dirname,'../src/data');
fs.writeFileSync(path.join(dir,'relationship_rules.json'),JSON.stringify(registry,null,2)+'\n');
fs.writeFileSync(path.join(dir,'relationship_rules.js'),'/* Generated offline JSON mirror. */\n(function(root){const data='+JSON.stringify(registry)+';root.RELATIONSHIP_RULES=data;if(typeof module!=="undefined"&&module.exports)module.exports=data;})(typeof window!=="undefined"?window:globalThis);\n');
console.log(rules.length+' relationship rules');
