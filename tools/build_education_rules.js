'use strict';
const fs=require('fs'),path=require('path');
const sources={
 edu:{label:'Supplied @prisri/jyotish v1.1.15 · src/predictions/education.ts',kind:'Adapted structural condition; no imported aptitude/success estimates'},
 app:{label:'Agent41 · traditional divisional and house-link screens',kind:'App-defined interpretive convention, not a verified classical verse'},
 yoga:{label:'Existing Agent37 Shastra registry / local yoga data',kind:'Traditional placement/condition screen, not a newly verified Sanskrit verse'},
 varga:{label:'Supplied @prisri/jyotish v1.1.15 · src/kundli/vargas.ts',kind:'Imported D5 and D20 conventions, contextual only'}
},rules=[];
const eq=(fact,value)=>({fact,op:'eq',value}),inside=(fact,value)=>({fact,op:'in',value}),any=(...x)=>({any:x}),all=(...x)=>({all:x}),good=['Own sign','Exalted'],angular=[1,4,5,9,10,11];
const add=(id,source,domain,group,weight,title,condition,text)=>rules.push({id,source,domain,group,weight,title,condition,text});
for(const [h,domain] of [[4,'foundations'],[5,'learning'],[9,'higher']]){
 const path='d1.h'+h+'.lordHouse';
 add('E_L'+h+'_ROUTE','edu',domain,'d1L'+h,1,'D1 H'+h+' lord in H1/4/5/9/10/11',inside(path,angular),'Imported symbolic house placement screen; not academic attainment.');
 if(h!==9)add('E_L'+h+'_DUSTHANA','edu',domain,'d1L'+h,-1,'D1 H'+h+' lord in H6/8/12',inside(path,[6,8,12]),'Competing house placement theme, not educational failure.');
}
for(const [d,h,domain] of [[1,4,'foundations'],[1,5,'learning'],[1,9,'higher'],[1,3,'creative'],[9,5,'learning'],[9,9,'higher'],[24,1,'foundations'],[24,4,'foundations'],[24,5,'learning'],[24,9,'higher'],[10,10,'specialization'],[1,12,'spiritual']]){
 const group='d'+d+'h'+h+'dignity',fact='d'+d+'.h'+h+'.dignity';
 add('E_'+group+'_GOOD','app',domain,group,1,'D'+d+' H'+h+' lord own/exalted',inside(fact,good),'Traditional lord dignity support in this frame; no ability or outcome inferred.');
 add('E_'+group+'_LOW','app',domain,group,-1,'D'+d+' H'+h+' lord debilitated',eq(fact,'Debilitated'),'Traditional lord dignity caution, not a limitation on real potential.');
}
for(const [g,domain] of [['Mercury','learning'],['Jupiter','higher']]){
 add('E_'+g+'_ROUTE','edu',domain,'route'+g,1,g+' in D1 H1/4/5/9/10/11',inside('d1.planets.'+g+'.house',angular),'Traditional significator placement.');
 for(const d of [1,9,24]){
  const group='d'+d+g,fact='d'+d+'.planets.'+g+'.dignity';
  add('E_'+group+'_GOOD','app',domain,group,1,g+' own/exalted in D'+d,inside(fact,good),'Sign dignity from the same natal longitudes.');
  add('E_'+group+'_LOW','app',domain,group,-1,g+' debilitated in D'+d,eq(fact,'Debilitated'),'Dignity caution; not a cognitive or educational rating.');
 }
}
for(const [h,dom] of [[4,'foundations'],[5,'learning']])add('E_SAV'+h,'edu',dom,'sav'+h,1,'D1 H'+h+' SAV at least 30',eq('sav.high'+h,true),'Adapted bindu threshold; no default or success estimate.');
add('E_H5_JUP','app','higher','jup5contact',1,'Jupiter occupies or fully aspects D1 H5',eq('d1.h5.JupiterContact',true),'Sign-based full aspect or occupation; grouped contact, not a guaranteed result.');
add('E_H5_MER','app','learning','mer5contact',1,'Mercury occupies or fully aspects D1 H5',eq('d1.h5.MercuryContact',true),'Sign-based full aspect or occupation.');
add('E_H5_VEN','edu','creative','creative',0,'Venus or Moon in D1 H5, or Venus in H4',any(inside('d1.planets.Venus.house',[4,5]),eq('d1.planets.Moon.house',5)),'Creative/artistic symbolism; no talent assessment.');
add('E_H5_TECH','edu','specialization','tech',0,'Mars, Mercury or Rahu in D1 H5',any(...['Mars','Mercury','Rahu'].map(g=>eq('d1.planets.'+g+'.house',5))),'Technical, analytical or unconventional study theme only.');
add('E_TECH_LINK','edu','specialization','tech',0,'Mars and Mercury in listed technical houses',all(inside('d1.planets.Mars.house',[1,4,5,10]),inside('d1.planets.Mercury.house',[1,5,10])),'Source technical theme; not a career recommendation.');
add('E_COMMERCE','edu','specialization','commerce',0,'Mercury or Jupiter connects to H2/H5',any(inside('d1.planets.Mercury.house',[2,5]),eq('d1.planets.Jupiter.house',5)),'Commercial and analytical study motif; not a suitability rank.');
add('E_GOV','edu','specialization','governance',0,'Sun or Jupiter in H5 or Sun in H10',any(inside('d1.planets.Sun.house',[5,10]),eq('d1.planets.Jupiter.house',5)),'Law/public administration study motif only.');
add('E_LIFE_SCI','edu','specialization','life_science',0,'Sun or Mars in H5 or Sun in H6',any(inside('d1.planets.Sun.house',[5,6]),eq('d1.planets.Mars.house',5)),'Life science study motif; not medical or career advice.');
add('E_EXAM_H6','edu','exams','exam6',0,'Mars, Sun or Saturn in D1 H6',any(...['Mars','Sun','Saturn'].map(g=>eq('d1.planets.'+g+'.house',6))),'Traditional competition theme; no exam result or likelihood.');
add('E_EXAM_MARS','edu','exams','examMars',0,'Mars in H1/6/10/11',inside('d1.planets.Mars.house',[1,6,10,11]),'Source preparation/effort theme.');
add('E_EXAM_SUN','edu','exams','examSun',0,'Sun in H1/10',inside('d1.planets.Sun.house',[1,10]),'Source authority and activity theme.');
add('E_FOREIGN_RAHU','edu','overseas','foreignRahu',0,'Rahu in H9/H12',inside('d1.planets.Rahu.house',[9,12]),'Travel or unfamiliar settings symbolism; no visa, admission or relocation prediction.');
add('E_FOREIGN_LORD','edu','overseas','foreignLord',0,'H9 or H12 lord in H9/H12',any(inside('d1.h9.lordHouse',[9,12]),inside('d1.h12.lordHouse',[9,12])),'Higher study / distant settings house connection.');
add('E_FOREIGN_MOVABLE','edu','overseas','foreignMovable',0,'D1 H9 or H12 in movable sign',any(inside('d1.h9.sign',[0,3,6,9]),inside('d1.h12.sign',[0,3,6,9])),'Source mobility motif, not actual travel.');
add('E_SPIRIT_LINK','app','spiritual','spiritlink',0,'H9 lord in H12 or H12 lord in H9',any(eq('d1.h9.lordHouse',12),eq('d1.h12.lordHouse',9)),'Philosophy, retreat and contemplative themes; no spiritual attainment claim.');
add('E_D20_H9','varga','spiritual','d20context',0,'Imported D20 H9 lord own/exalted',inside('d20s.h9.dignity',good),'Source modality mapping only; shown beside host D20, never counted as independent proof.');
add('E_D5_H5','varga','creative','d5context',0,'Imported D5 H5 lord own/exalted',inside('d5s.h5.dignity',good),'Source Panchamsha authority/creative symbolism only; not an education chart or success score.');
add('E_SARASWATI_CONTEXT','yoga','learning','saraswati',0,'Jupiter, Venus and Mercury in angular/trinal/second houses',all(...['Jupiter','Venus','Mercury'].map(g=>inside('d1.planets.'+g+'.house',[1,2,4,5,7,9,10]))),'Saraswati placement candidate, strength conditions checked separately.');
add('E_BUDHA_CONTEXT','yoga','learning','budha',0,'Sun and Mercury same sign',eq('d1.sunMercury',true),'Budha-Aditya candidate; combustion condition distinct.');
const registry={version:'1.0.0',sources,rules},dir=path.join(__dirname,'../src/data');
fs.writeFileSync(path.join(dir,'education_rules.json'),JSON.stringify(registry,null,2)+'\n');
fs.writeFileSync(path.join(dir,'education_rules.js'),'/* Generated offline JSON mirror. */\n(function(root){const data='+JSON.stringify(registry)+';root.EDUCATION_RULES=data;if(typeof module!=="undefined"&&module.exports)module.exports=data;})(typeof window!=="undefined"?window:globalThis);\n');
console.log(rules.length+' education rules');
