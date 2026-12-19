'use strict';
const fs=require('fs'),path=require('path'),X=require('../src/predictions/analysis/phaladesh_extended.js');
const G=Object.keys(X.signThemes),C=G.slice(0,7),H=Array.from({length:12},(_,i)=>i+1);
const signs=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const sources={
 PD1:{label:'Phaladeepika ch. 1–2 · sign and planet themes',kind:'thematic adaptation'},
 PD8:{label:'Phaladeepika ch. 8 · house themes',kind:'thematic adaptation'},
 BP24:{label:'BPHS ch. 24 · house-lord results',kind:'thematic adaptation'},
 BP24V10:{label:'BPHS ch. 24 v. 10 · Lagna lord in H10',kind:'source-based condition',url:'https://vedicpupil.in/library/books/brihat-parashara-hora-shastra/chapter-24'},
 PD6:{label:'Phaladeepika ch. 6 · Mahapurusha formation',kind:'source-based condition',url:'https://nithinpalal.com/granthalaya/jyotisha/phaladipika/6'},
 BP36:{label:'BPHS ch. 36 v. 3 · Gajakesari (strict variant)',kind:'source-based condition',url:'https://vedicpupil.in/library/books/brihat-parashara-hora-shastra/chapter-36'},
 PD7:{label:'Phaladeepika ch. 7 v. 26 · angular dispositor cancellation screen',kind:'source-based condition',url:'https://nithinpalal.com/granthalaya/jyotisha/phaladipika/7'},
 BP3:{label:'BPHS ch. 3 · dignity and friendship; app weighting',kind:'app weighting'},
 PD4:{label:'Phaladeepika ch. 4 · planetary condition; app weighting',kind:'app weighting'},
 BP26:{label:'BPHS ch. 26 · sign aspects; app weighting',kind:'app weighting'},
 APP:{label:'App synthesis · not literal classical verse',kind:'app weighting'},
 PRISRI:{label:'@prisri/jyotish 1.1.15 · reviewed yoga condition; ISC',kind:'cross-check',url:'https://github.com/prisriorg/jyotish'}
};
const rules=[],eq=(fact,value)=>({fact,op:'eq',value}),inside=(fact,value)=>({fact,op:'in',value}),all=(...a)=>({all:a}),any=(...a)=>({any:a}),p=(g,k)=>'planets.'+g+'.'+k,h=(i,k)=>'houses.'+i+'.'+k;
function add(id,source,title,condition,text,weight=0,target={},extra={}){rules.push({id,source,title,condition,text,weight,target,...extra});}
for(const g of G)for(const i of H){
 add('SIGN_'+g+'_'+i,'PD1',g+' in '+signs[i-1],eq(p(g,'sign'),i),X.signThemes[g][i-1],0,{planet:g});
 add('HOUSE_'+g+'_'+i,'PD8',g+' in H'+i,eq(p(g,'house'),i),X.houseThemes[g][i-1],0,{houses:[i],planet:g});
}
for(const i of H)for(const j of H)add('LORD_'+i+'_'+j,'BP24','H'+i+' lord in H'+j,eq(h(i,'lordHouse'),j),X.lordThemes[i-1][j-1],0,{houses:[i],lordOf:i});
for(const g of C){
 const t={planet:g}, d=(k,v)=>eq(p(g,k),v);
 add('DIGNITY_GOOD_'+g,'BP3',g+' · own/exalted/Moolatrikona',d('dignified',true),'Traditional placement strength supports the topics linked to this planet.',2,t);
 add('DIGNITY_DEBIL_'+g,'BP3',g+' · debilitated',d('debilitated',true),'Traditional weakness: inspect cancellation and other strength factors.',-2,t);
 for(const [name,w] of [['Friend',1],['Enemy',-1]])add('FRIEND_'+g+'_'+name,'BP3',g+' · '+name+' sign',all(d('dignified',false),d('debilitated',false),d('compoundStatus',name)),'Five-fold friendship modifies sign dignity.',w,t);
 add('COMBUST_'+g,'PD4',g+' · combustion',d('combust',true),'Fixed-orb combustion convention; distinguish from full strength.',-1,t);
 add('NEECHA_'+g,'PD7',g+' · Neechabhanga screen',all(d('debilitated',true),d('cancellationKendra',true)),'An angular dispositor condition is present. This is a mitigating screen, not a guaranteed Raja Yoga.',0,t,{mitigates:'DIGNITY_DEBIL_'+g});
}
for(const g of G)for(const [tone,w] of [['supportive',1],['challenging',-1]])
 add('FUNCTIONAL_'+g+'_'+tone,'APP',g+' · functional '+tone,eq(p(g,'functional'),tone),'House ownership classification; retained separately from natural nature.',w,{planet:g});
for(const i of H)for(const [field,w] of [['beneficAspect',1],['maleficAspect',-1],['beneficOccupant',1],['maleficOccupant',-1]])
 add('H'+i+'_'+field,'BP26','H'+i+' · '+field.replace(/([A-Z])/g,' $1'),eq(h(i,field),true),'Natural '+field.replace(/([A-Z])/g,' $1').toLowerCase()+' present; one contribution per house and factor.',w,{houses:[i]});
add('BPHS_CH24_V10','BP24V10','Lagna lord in H10',eq(h(1,'lordHouse'),10),'Traditional emphasis on profession, responsibility and public recognition.',2,{houses:[1,10],lordOf:1});
for(const [g,n] of [['Mars','Ruchaka'],['Mercury','Bhadra'],['Jupiter','Hamsa'],['Venus','Malavya'],['Saturn','Sasa']])add('MAHAPURUSHA_'+g,'PD6',n+' Yoga',all(inside(p(g,'house'),[1,4,7,10]),any(eq(p(g,'own'),true),eq(p(g,'exalted'),true))),'Structural yoga formation. Dignity, affliction, divisional strength and active periods modify expression.',2,{planet:g},{referenceCheck:'PRISRI'});
add('GAJAKESARI_CANDIDATE','BP36','Gajakesari · angular candidate',any(inside(p('Jupiter','house'),[1,4,7,10]),inside(p('Jupiter','moonHouse'),[1,4,7,10])),'Angular placement is only the initial screen.',0,{planet:'Jupiter'},{participants:['Jupiter','Moon']});
add('GAJAKESARI_STRICT','BP36','Gajakesari · strict conditions',all(any(inside(p('Jupiter','house'),[1,4,7,10]),inside(p('Jupiter','moonHouse'),[1,4,7,10])),eq(p('Jupiter','beneficContact'),true),eq(p('Jupiter','debilitated'),false),eq(p('Jupiter','combust'),false),eq(p('Jupiter','enemyNatural'),false)),'Traditional wisdom, reputation and constructive judgment motifs. Formation is not a guarantee.',2,{planet:'Jupiter'},{participants:['Moon','Jupiter']});
add('PRISRI_CHANDRA_MANGALA','PRISRI','Chandra-Mangala · same-sign screen',eq(p('Mars','moonHouse'),1),'Moon and Mars share a sign. Check dignity and affliction before drawing conclusions.',0,{planet:'Mars'},{participants:['Moon','Mars']});
add('PRISRI_SARASWATI','PRISRI','Saraswati · placement candidate',all(...['Jupiter','Venus','Mercury'].map(g=>inside(p(g,'house'),[1,2,4,5,7,9,10]))),'Placement-only cross-check from the supplied library; not full classical validation.',0,{houses:[2,5,9]},{participants:['Jupiter','Venus','Mercury']});
for(const [i,n] of [[6,'Harsha'],[8,'Sarala'],[12,'Vimala']])add('PRISRI_VIPARITA_'+i,'PRISRI',n+' · dusthana lord screen',inside(h(i,'lordHouse'),[6,8,12]),'Placement candidate only. Do not infer reversal or assured outcomes without additional conditions.',0,{houses:[i],lordOf:i});
const registry={version:'1.0.0',sources,rules},json=JSON.stringify(registry,null,2)+'\n',dir=path.join(__dirname,'../src/data');
fs.writeFileSync(path.join(dir,'shastra_rules.json'),json);
fs.writeFileSync(path.join(dir,'shastra_rules.js'),'/* Generated by tools/build_shastra_rules.js; offline registry mirror. */\n(function(root){const data='+JSON.stringify(registry)+';root.SHASTRA_RULES=data;if(typeof module!=="undefined"&&module.exports)module.exports=data;})(typeof window!=="undefined"?window:globalThis);\n');
console.log(rules.length,'rules');
