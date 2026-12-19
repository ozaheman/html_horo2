'use strict';
(function(root){
 const G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],C=G.slice(0,7),L=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'],EX={Sun:1,Moon:2,Mars:10,Mercury:6,Jupiter:4,Venus:12,Saturn:7},K=[1,4,7,10],A={Sun:[7],Moon:[7],Mars:[4,7,8],Mercury:[7],Jupiter:[5,7,9],Venus:[7],Saturn:[3,7,10],Rahu:[],Ketu:[]};
 const valid=x=>Number.isInteger(x)&&x>=1&&x<=12,sign=x=>Number.isFinite(x)?Math.floor(((x%360+360)%360)/30)+1:null,relative=(s,r)=>valid(s)&&valid(r)?((s-r+12)%12)+1:null;
 const includes=(list,x)=>x==null?null:list.includes(x);
 function normalize(natal,{phaladesh:ph,extended,combined,birth}={}){
  if(birth?.ayan==='tropical')return {status:'unavailable',reason:'Sidereal D1 is required'};
  const asc=sign(natal?.asc?.sid)??(valid(natal?.lagnaSign)?natal.lagnaSign:null);
  if(!asc)return {status:'unavailable',reason:'No valid D1 ascendant'};
  const planets={},houses={},warnings=[],raw=natal.planets||{};
  const P=root.NATAL_PHALADESH;
  const positions=Object.fromEntries(G.map(g=>[g,{sid:sign(raw[g]?.sid)!=null?raw[g].sid:valid(raw[g]?.sign)?(raw[g].sign-1)*30:null}]));
  for(const g of G){
   const q=raw[g],s=sign(q?.sid)??(valid(q?.sign)?q.sign:null),house=relative(s,asc),r=ph?.records?.[g],classical=C.includes(g),own=classical&&s!=null?L[s-1]===g:null,exalted=classical&&s!=null?EX[g]===s:null,debilitated=classical&&s!=null?relative(s,EX[g])===7:null;
   if(valid(q?.house)&&house!=null&&q.house!==house)warnings.push(g+': supplied house ignored; derived whole-sign house '+house);
   if(Number.isFinite(q?.sid)&&valid(q?.sign)&&q.sign!==s)warnings.push(g+': supplied sign disagrees with longitude');
   const rel=classical&&s!=null&&P?P.relationship(g,L[s-1],positions):null;
   const natural=s==null?null:r?.nature?.tone??(['Jupiter','Venus'].includes(g)?'supportive':['Sun','Mars','Saturn','Rahu','Ketu'].includes(g)?'challenging':null);
   const owners=L.flatMap((l,i)=>l===g?[relative(i+1,asc)]:[]),sup=owners.some(h=>[1,5,9].includes(h)),bad=owners.some(h=>[6,8,12].includes(h));
   const functional=s==null||!classical?null:combined?.planets?.find(p=>p.planet===g)?.functional?.tone??(sup&&bad?'mixed':sup?'supportive':bad?'challenging':'neutral');
   planets[g]={sign:s,house,longitude:Number.isFinite(q?.sid)?q.sid:null,own,exalted,debilitated,dignified:own==null||exalted==null?null:own||exalted||!!r?.dignity?.isMT,compoundStatus:rel?.compound?.includes('Friend')||rel?.compound?.includes('friend')?'Friend':rel?.compound?.toLowerCase().includes('enemy')?'Enemy':rel?.compound==='Neutral'?'Neutral':null,enemyNatural:rel?(!own&&!exalted&&rel.natural==='Enemy'):null,combust:['Sun','Rahu','Ketu'].includes(g)?false:r?.combust?.active??null,natural:natural==='undetermined'?null:natural,functional,owners,moonHouse:relative(s,sign(raw.Moon?.sid)??raw.Moon?.sign),fullShadbala:null,sthana:extended?.planets?.find(p=>p.planet===g)?.strength?.sthana??null};
  }
  const contacts=(target,check,tone,exclude)=>{let missing=false;for(const g of G){if(g===exclude)continue;const p=planets[g];if(p.sign==null){missing=true;continue;}if(!check(p,g,target))continue;if(p.natural===tone||p.natural==='mixed'&&!exclude)return true;if(p.natural==null||p.natural==='mixed')missing=true;}return missing?null:false;};
  for(const g of G){
   const x=planets[g];x.cancellationKendra=null;x.beneficContact=null;
   if(x.sign==null)continue;
   if(C.includes(g)){
    const rulers=[L[x.sign-1],L[EX[g]-1]],a=rulers.flatMap(r=>[includes(K,planets[r].house),includes(K,planets[r].moonHouse)]);
    x.cancellationKendra=a.includes(true)?true:a.includes(null)?null:false;
   }
   x.beneficContact=contacts(x.sign,(p,k,t)=>p.sign===t||A[k].includes(relative(t,p.sign)),'supportive',g);
  }
  for(let i=1;i<=12;i++){
   const s=((asc+i-2)%12)+1,lord=L[s-1],occ=(p,g,t)=>p.sign===t,asp=(p,g,t)=>A[g].includes(relative(t,p.sign));
   houses[i]={sign:s,lord,lordHouse:planets[lord].house,beneficAspect:contacts(s,asp,'supportive'),maleficAspect:contacts(s,asp,'challenging'),beneficOccupant:contacts(s,occ,'supportive'),maleficOccupant:contacts(s,occ,'challenging')};
  }
  return {status:G.every(g=>planets[g].longitude!=null)?'calculated':'partial',chart:{ascSign:asc},planets,houses,warnings};
 }
 root.SHASTRA_CHART_FACTS=Object.freeze({normalize});if(typeof module!=='undefined'&&module.exports)module.exports=root.SHASTRA_CHART_FACTS;
})(typeof window!=='undefined'?window:globalThis);
