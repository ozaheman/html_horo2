/* Agent 15: SBC grid + current transit evidence.
 * Sources: supplied SK Anil guide §§2–5 and screenshot (grid literal labels);
 * https://ayurastro.com/assets/sarvatobhadra-chakra-guide.pdf (Abhijit bounds);
 * https://www.panchang.now/guides/sarvatobhadra-chakra (tithi/vara grouping).
 * Astrological traditions, not empirically validated predictions.
 */
(function(root){
'use strict';
const MOD=(n,m)=>((n%m)+m)%m, valid=x=>typeof x==='number'&&Number.isFinite(x);
const SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const LORDS=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const PLANETS=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const N27=['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
const N28=[...N27.slice(0,21),'Abhijit',...N27.slice(21)];
const TITHI=[['Nanda','Sun, Tue',[1,6,11]],['Bhadra','Mon, Wed',[2,7,12]],['Jaya','Thu',[3,8,13]],['Rikta','Fri',[4,9,14]],['Purna','Sat',[5,10,15,30]]];
const GRID=[
['A','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','AA'],
['Bharani','oo','A','Va/Ba','Ka','Ha','Da','oo','Magha'],
['Ashwini','La','Lri','Taurus','Gemini','Cancer','Lree','Ma','Purva Phalguni'],
['Revati','Cha','Aries','O','Nanda','OU','Leo','Ta','Uttara Phalguni'],
['Uttara Bhadrapada','Dha','Pisces','Rikta','Purna','Bhadra','Virgo','Pa/Sha/Na','Hasta'],
['Purva Bhadrapada','Sa','Aquarius','Aha','Jaya','Am','Libra','Ra','Chitra'],
['Shatabhisha','Ga','Aei','Capricorn','Sagittarius','Scorpio','Ae','Ta','Swati'],
['Dhanishta','Ree','Kha','Ja','Bh','Ya','Na','Ree','Vishakha'],
['EE','Shravana','Abhijit','Uttara Ashadha','Purva Ashadha','Mula','Jyeshtha','Anuradha','E']
];
const VOWELS=new Set(['0:0','0:8','8:0','8:8','1:1','1:7','7:1','7:7','2:2','2:6','6:2','6:6','3:3','3:5','5:3','5:5']);
const CELLS=Object.freeze(GRID.flatMap((row,r)=>row.map((label,c)=>{
 const id=r+':'+c, side=r===0?'East':c===8?'South':r===8?'West':c===0?'North':null;
 const type=N28.includes(label)?'nakshatra':SIGNS.includes(label)?'rashi':TITHI.some(t=>t[0]===label)?'tithi':VOWELS.has(id)?'swara':'akshara';
 return Object.freeze({id,r,c,label,type,side:type==='nakshatra'?side:null});
})));
const cell=id=>CELLS.find(x=>x.id===id), byLabel=(label,type)=>CELLS.find(x=>x.label===label&&(!type||type===x.type));
const LATTA={Venus:5,Mercury:7,Rahu:9,Ketu:9,Sun:17,Saturn:21,Moon:22,Jupiter:23,Mars:26};
const SENSITIVE={1:'Janma',10:'Karma',16:'Sanghatika',18:'Samudayika',19:'Adhana',23:'Vinasa',25:'Organization / family',26:'Jati',27:'Desa'};
const UPA={5:'Vidyumukha',8:'Shula',14:'Sannipata',18:'Ketu (Upagraha)',21:'Ulka',22:'Kampa',23:'Vajra',24:'Nirghata'};
const SMT={Sun:[['Rahu',9],['Ketu',9],['Ketu',15]],Moon:[['Mars',7],['Sun',12]],Mars:[['Mercury',4],['Moon',12]],Mercury:[['Jupiter',5],['Saturn',17]],Jupiter:[['Venus',6],['Rahu',12]],Venus:[['Saturn',8],['Mercury',18]],Saturn:[['Sun',9],['Jupiter',12]],Rahu:[['Moon',9],['Mars',13]],Ketu:[['Moon',9],['Mars',13]]};
const MEAN={Mars:0.524,Mercury:0.986,Jupiter:0.0831,Venus:0.986,Saturn:0.0335};
const EXALT={Sun:0,Moon:1,Mars:9,Mercury:5,Jupiter:3,Venus:11,Saturn:6};
const AREAS={1:['Wellbeing'],2:['Finance & wealth','Family'],3:['Travel & relocation','Career & business'],4:['Property & vehicles','Family','Education'],5:['Education','Family'],6:['Career & business','Wellbeing'],7:['Marriage & relationships','Career & business'],8:['Finance & wealth','Wellbeing'],9:['Education','Travel & relocation'],10:['Career & business'],11:['Finance & wealth','Career & business'],12:['Travel & relocation','Finance & wealth']};
function nak(lon,abhijit=true){
 if(!valid(lon))return null;
 const sid=MOD(lon,360), arc=360/27, index=Math.min(26,Math.floor(sid/arc)), pada=Math.min(4,Math.floor((sid-index*arc)/(360/108))+1);
 const gridStar=abhijit&&sid>=276+2/3&&sid<280+53/60+20/3600?'Abhijit':N27[index];
 return {sid,index,name:N27[index],pada,gridStar,gridCell:byLabel(gridStar,'nakshatra').id,sign:Math.floor(sid/30)};
}
const offset=(index,count)=>Number.isInteger(index)&&index>=0&&index<27&&Number.isInteger(count)&&count>=1?MOD(index+count-1,27):null;
function padaNavamsas(star){
 const i=N27.indexOf(star);if(i<0)return [];
 return Array.from({length:4},(_,p)=>({pada:p+1,navamsa:MOD(i*4+p,12)+1}));
}
function pada88(n){if(!n)return null;const p=MOD(n.index*4+n.pada-1+87,108);return {index:Math.floor(p/4),name:N27[Math.floor(p/4)],pada:p%4+1};}
function rays(from,dir){
 const x=typeof from==='string'?cell(from):from;if(!x||x.type!=='nakshatra')return [];
 // Clockwise from this edge: front = inward; forward = clockwise tangent.
 const inward={East:[1,0],South:[0,-1],West:[-1,0],North:[0,1]}[x.side];
 const tang={East:[0,1],South:[1,0],West:[0,-1],North:[-1,0]}[x.side];
 if(!inward||!['Front','Vama','Dakshina'].includes(dir))return [];
 const k=dir==='Vama'?1:dir==='Dakshina'?-1:0, dr=inward[0]+k*tang[0], dc=inward[1]+k*tang[1];
 const path=[];for(let r=x.r+dr,c=x.c+dc;r>=0&&r<9&&c>=0&&c<9;r+=dr,c+=dc)path.push(cell(r+':'+c));
 // Guide §3: Front only hits opposite nakshatra; diagonals hit all traversed cells.
 return dir==='Front'?path.filter(t=>t.type==='nakshatra'):path;
}
// M.K. Agarwal, Mystics of Sarvatobhadra Chakra, Navamsa Vedha p.35:
// opposite star's mirrored quarter (1→4, 2→3). Do not extrapolate
// four equal Abhijit padas into the ordinary 27-star longitude system.
function frontPada(n,abhijit=true){
 if(!n||!Number.isInteger(n.pada)||n.pada<1||n.pada>4||n.gridStar!==n.name)return {status:'unavailable',reason:'Source is not an ordinary grid-star quarter.'};
 const z=rays(n.gridCell,'Front')[0];if(!z||z.label==='Abhijit')return {status:'unavailable',reason:'Opposite grid cell is Abhijit or missing; four ordinary padas are undefined.'};
 const i=N27.indexOf(z.label),p=5-n.pada;if(i<0)return {status:'unavailable',reason:'Target ordinary star unavailable.'};
 const start=(i*4+p-1)*360/108,end=start+360/108;
 if(abhijit&&start<280+53/60+20/3600&&end>276+2/3)return {status:'unavailable',reason:'Target quarter overlaps the separate Abhijit grid span.'};
 return {status:'calculated',targetIndex:i,targetStar:z.label,targetPada:p,cellId:z.id,sourcePada:n.pada,targetSign:Math.floor((start+end)/2/30),navamsa:MOD(i*4+p-1,12)+1,rule:'Agarwal p.35 opposite quarter mirror (P1↔P4, P2↔P3); ordinary 27-star padas only'};
}
function motion(name,pos,sun,mode='measured'){
 if(['Sun','Moon','Rahu','Ketu'].includes(name))return {label:'All three',dirs:['Front','Vama','Dakshina']};
 if(!valid(pos?.speed))return {label:'Unknown speed',dirs:[]};
 if(pos.speed<0)return {label:'Retrograde',dirs:['Dakshina']};
 if(pos.speed===0)return {label:'Stationary (front convention)',dirs:['Front']};
 if(mode==='front')return {label:'Direct (front only)',dirs:['Front']};
 if(mode==='lecture'&&!valid(sun?.sid))return {label:'Solar longitude unavailable',dirs:[]};
 const fast=mode==='lecture'?Math.abs(MOD(pos.sid-sun.sid+180,360)-180)<=60:pos.speed>MEAN[name];
 return {label:fast?'Fast (convention)':'Direct',dirs:[fast?'Vama':'Front']};
}
function tithiOf(sun,moon){
 if(!valid(sun)||!valid(moon))return null;
 const n=Math.floor(MOD(moon-sun,360)/12)+1, group=TITHI[(n-1)%5];
 return {number:n,paksha:n<=15?'Shukla':'Krishna',group:group[0],weekday:group[1],cell:byLabel(group[0],'tithi').id};
}
function anchors(natal,options={}){
 const moon=nak(natal?.Moon?.sid,options.abhijit!==false), tithi=tithiOf(natal?.Sun?.sid,natal?.Moon?.sid);
 const a=[{name:'Janma Nakshatra',cell:moon?.gridCell||null,label:moon?.gridStar||null},{name:'Rashi (Moon sign)',cell:moon?byLabel(SIGNS[moon.sign],'rashi').id:null,label:moon?SIGNS[moon.sign]:null},{name:'Tithi',cell:tithi?.cell||null,label:tithi?`${tithi.paksha} ${tithi.number} · ${tithi.group}`:null}];
 for(const [key,type,name] of [['swara','swara','Swara'],['akshara','akshara','Akshara']]){
  const c=cell(options[key]);a.push({name,cell:c?.type===type?c.id:null,label:c?.type===type?c.label:null});
 }
 return {moon,tithi,anchors:a};
}
function houseForSign(asc,sign){
 if(!Number.isInteger(asc)||asc<0||asc>11||!Number.isInteger(sign)||sign<0||sign>11)return null;
 const shared=root.JYOTISH_SHARED_ENGINE;
 return shared?.houseFromAsc?.({asc:{sn:asc}},{sn:sign})??MOD(sign-asc,12)+1;
}
function houseInfo(name,natal,asc){
 const sign=valid(natal?.[name]?.sid)?Math.floor(MOD(natal[name].sid,360)/30):null;
 const placement=houseForSign(asc,sign);
 const owned=LORDS.flatMap((lord,s)=>lord===name?[houseForSign(asc,s)]:[]).filter(Boolean);
 return {placement,owned,areas:[...new Set([placement,...owned].flatMap(h=>AREAS[h]||[]))]};
}
function starSigns(index){if(!Number.isInteger(index))return [];const begin=index*360/27,end=(index+1)*360/27-1e-7;return [...new Set([Math.floor(begin/30),Math.floor(end/30)])];}
function natural(name,transits){
 if(['Jupiter','Venus'].includes(name))return 'supportive';
 if(['Sun','Mars','Saturn','Rahu','Ketu'].includes(name))return 'challenging';
 if(name==='Moon'){
  const elong=valid(transits.Sun?.sid)&&valid(transits.Moon?.sid)?MOD(transits.Moon.sid-transits.Sun.sid,360):null;
  return elong===null?'undetermined':elong<180?'supportive':'challenging'; // phase-based convention, not strength score
 }
 return 'conditional'; // Mercury needs association/aspect convention, not assumed.
}
function nature(name,transits,info,mode){
 const base=natural(name,transits);if(mode!=='functional')return {nature:base,rule:'Natural/phase convention; Mercury conditional'};
 const h=info.owned, judgments=[];
 if(h.includes(1)||h.some(x=>[5,9].includes(x)))judgments.push('supportive');
 if(h.some(x=>[3,6,8,11].includes(x)))judgments.push('challenging');
 if(h.some(x=>[4,7,10].includes(x))&&['supportive','challenging'].includes(base))judgments.push(base==='supportive'?'challenging':'supportive');
 const unique=[...new Set(judgments)];
 return {nature:unique.length>1?'mixed':unique[0]||(h.length&&h.every(x=>[2,12].includes(x))?'neutral':base),rule:'Guide §3 functional lordship; conflicting ownership left mixed; node/dispositor and Mercury aspect conditions not evaluated'};
}
function evaluate(ctx={}){
 const natal=ctx.natal||{}, transits=ctx.transits||{}, options=ctx.options||{}, a=anchors(natal,options), asc=valid(ctx.asc?.sid)?Math.floor(MOD(ctx.asc.sid,360)/30):null, activeDasha=Array.isArray(ctx.dasha)?ctx.dasha.filter(x=>PLANETS.includes(x.lord)):[];
 const dashaKnown=activeDasha.some(x=>x.level==='MD'), active=new Set(activeDasha.map(x=>x.lord));
 const missingNatal=PLANETS.filter(p=>!nak(natal[p]?.sid,options.abhijit!==false)),missingTransit=PLANETS.filter(p=>!nak(transits[p]?.sid,options.abhijit!==false));
 if(!a.moon||!a.tithi||asc===null)return {status:'unavailable',reason:'Natal D1 Ascendant and both luminary longitudes are required.',anchors:a.anchors,missingNatal,missingTransit};
 const janma=a.moon.index, sensitive=Object.entries(SENSITIVE).map(([n,label])=>({offset:+n,label,index:offset(janma,+n),name:N27[offset(janma,+n)]})),
 latta=PLANETS.map(p=>({planet:p,offset:LATTA[p],index:offset(janma,LATTA[p]),name:N27[offset(janma,LATTA[p])]})), p88=pada88(a.moon);
 const sun=nak(transits.Sun?.sid,options.abhijit!==false);
 const upagrahas=sun?Object.entries(UPA).map(([off,name])=>({name,offset:+off,index:offset(sun.index,+off),star:N27[offset(sun.index,+off)]})):[];
 const points=[], natalPoints=[], allRays=[], evidence=[];
 const push=(p,mechanism,target,meta={})=>{
  const info=houseInfo(p,natal,asc), related=meta.natalPlanet?houseInfo(meta.natalPlanet,natal,asc):null;
  const dasha=dashaKnown?(active.has(p)&&(!meta.natalPlanet||active.has(meta.natalPlanet))?'active':active.has(p)||meta.natalPlanet&&active.has(meta.natalPlanet)?'partial':'background'):'unknown';
  const signs=meta.targetSigns??(Number.isInteger(meta.targetIndex)?starSigns(meta.targetIndex):[]), targetHouses=signs.map(s=>houseForSign(asc,s)).filter(Boolean);
  const houses=[...new Set([...targetHouses,info.placement,...info.owned,related?.placement,...(related?.owned||[])].filter(Boolean))].sort((a,b)=>a-b);
  const areas=[...new Set(houses.flatMap(h=>AREAS[h]||[]))], n=nature(p,transits,info,options.nature);
  const point=points.find(q=>q.planet===p);
  evidence.push({id:[p,mechanism,target,meta.direction||'',meta.natalPlanet||''].join('|'),planet:p,mechanism,target,...meta,transitStar:point?.name||null,transitPada:point?.pada??null,transitGrid:point?.gridStar||null,dasha,houses,houseLords:houses.map(h=>`H${h} ${LORDS[MOD(asc+h-1,12)]}`),areas,planetHouse:info.placement,ownedHouses:info.owned,nature:n.nature,natureRule:n.rule,
  interpretation:mechanism==='Vedha'?(n.nature==='supportive'?'Traditional support signal; consider constructive action.':n.nature==='challenging'?'Traditional friction signal; review commitments and allow flexibility.':'Traditional mixed or conditional contact; no directional claim.'):'Traditional attention indicator; review the relevant life themes without treating it as an event forecast.'});
 };
 for(const p of PLANETS){const n=nak(natal[p]?.sid,options.abhijit!==false);if(n)natalPoints.push({planet:p,...n,nature:nature(p,natal,houseInfo(p,natal,asc),options.nature).nature});}
 for(const p of PLANETS){
  const pos=transits[p], n=nak(pos?.sid,options.abhijit!==false);if(!n)continue;
  const m=motion(p,pos,transits.Sun,options.motion||'measured'), info=houseInfo(p,natal,asc), ntr=nature(p,transits,info,options.nature);
  const ex=EXALT[p], dignity=ex===undefined?'unrated':n.sign===ex?'exalted':n.sign===MOD(ex+6,12)?'debilitated':'normal';
  const multiplier=dignity==='exalted'?3:dignity==='debilitated'?0.5:m.label==='Retrograde'?2:1;
  points.push({planet:p,...n,speed:valid(pos.speed)?pos.speed:null,motion:m.label,nature:ntr.nature,dignity,multiplier});
  for(const dir of m.dirs){
   const path=rays(n.gridCell,dir);if(!path.length)continue;
   const fp=dir==='Front'?frontPada(n,options.abhijit!==false):null;
   allRays.push({planet:p,direction:dir,from:n.gridCell,path:path.map(x=>x.id),nature:ntr.nature,frontPada:fp,quarterCoverage:dir==='Front'?fp:{status:'star-level-only',reason:'Agarwal Navamsa Vedha is explicitly front-direction only. No diagonal quarter refinement in this convention.'}});
   if(fp?.status==='calculated'){
    const hit=(target)=>fp.targetIndex===target.index&&fp.targetPada===target.pada;
    if(hit(a.moon))push(p,'Birth Pada front Vedha',fp.targetStar+' P'+fp.targetPada,{direction:dir,cellId:fp.cellId,targetIndex:fp.targetIndex,targetPada:fp.targetPada,targetSigns:[fp.targetSign],navamsa:fp.navamsa,precision:'quarter',rule:fp.rule});
    if(hit(p88))push(p,'88th Pada front Vedha',fp.targetStar+' P'+fp.targetPada,{direction:dir,cellId:fp.cellId,targetIndex:fp.targetIndex,targetPada:fp.targetPada,targetSigns:[fp.targetSign],navamsa:fp.navamsa,precision:'quarter',rule:fp.rule});
   }
   for(const anchor of a.anchors.filter(x=>x.cell&&path.some(c=>c.id===x.cell))){
    const target=cell(anchor.cell),meta={direction:dir,cellId:anchor.cell,rule:'Guide §3/4A; screenshot ray geometry'};
    if(target.type==='rashi')meta.targetSigns=[SIGNS.indexOf(target.label)];
    if(target.type==='nakshatra')meta.targetIndex=janma;
    push(p,'Vedha',anchor.name+' · '+anchor.label,meta);
   }
   // Sensitive-star ray hits (not an exact pada ray): distinct from anchor hits.
   for(const s of sensitive.filter(s=>s.offset!==1&&path.some(c=>c.label===s.name)))push(p,'Sensitive Vedha',s.name,{direction:dir,cellId:byLabel(s.name,'nakshatra').id,targetIndex:s.index,offset:s.offset,rule:'Guide §4F; star-level only'});
   if(path.some(c=>c.label===p88.name))push(p,'88th Pada star Vedha',p88.name+' (star only)',{direction:dir,cellId:byLabel(p88.name,'nakshatra').id,targetIndex:p88.index,rule:'Guide §4C; star-level ray, quarter refinement is listed separately where established'});
   for(const u of upagrahas.filter(u=>path.some(c=>c.label===u.star)))push(p,'Upagraha Vedha',u.name+' · '+u.star,{direction:dir,offset:u.offset,targetIndex:u.index,cellId:byLabel(u.star,'nakshatra').id,rule:'Guide §4D; star-level ray contact'});

  }
  const l=latta.find(x=>x.planet===p);if(n.index===l.index)push(p,'Latta',l.name,{offset:l.offset,targetIndex:l.index,cellId:n.gridCell,rule:'Guide §4B, inclusive 27-star count from Janma'});
  if(n.index===janma&&n.pada===a.moon.pada)push(p,'Birth Pada transit',n.name+' P'+n.pada,{targetIndex:n.index,cellId:n.gridCell,rule:'Guide §4F; exact 27-star birth pada occupancy, not exact pada Vedha'});
  if(n.index===p88.index&&n.pada===p88.pada)push(p,'88th Pada',p88.name+' P'+p88.pada,{targetIndex:p88.index,cellId:n.gridCell,rule:'Guide §4C, 88th inclusive pada of 108'});
  for(const s of sensitive.filter(s=>s.index===n.index))push(p,'Sensitive transit',s.name,{offset:s.offset,targetIndex:s.index,cellId:n.gridCell,rule:'Guide §4F, inclusive 27-star count'});
  for(const u of upagrahas.filter(u=>u.index===n.index))push(p,'Upagraha contact',u.name+' · '+u.star,{offset:u.offset,targetIndex:u.index,cellId:n.gridCell,rule:'Guide §4D; direct occupancy only; compound confirmation below'});
  for(const [np,specs] of Object.entries(SMT)){
   const nn=nak(natal[np]?.sid,false);if(!nn)continue;
   for(const [tp,count] of specs)if(tp===p&&n.index===offset(nn.index,count))push(p,'SMT',np+' · '+n.name,{natalPlanet:np,offset:count,targetIndex:n.index,cellId:n.gridCell,rule:'Guide §4E; both natal and transit lords must be active'});
  }
 }
 const challengingJanma=new Set(evidence.filter(e=>e.mechanism==='Vedha'&&e.target.startsWith('Janma Nakshatra')&&e.nature==='challenging').map(e=>e.planet));
 for(const e of evidence.filter(e=>e.mechanism==='Upagraha contact'||e.mechanism==='Upagraha Vedha')){
  e.compound=challengingJanma.size>=2&&(e.nature==='challenging'||active.has(e.planet))?'two challenging Janma Vedha contacts + challenging/active occupant':'single contact; compound rule not confirmed';
 }
 const sunSide=sun?cell(sun.gridCell).side:null;
 const sideSigns={East:['Taurus','Gemini','Cancer'],South:['Leo','Virgo','Libra'],West:['Scorpio','Sagittarius','Capricorn'],North:['Aquarius','Pisces','Aries']};
 const sideTithi={East:'Nanda',South:'Bhadra',West:'Jaya',North:'Rikta'};
 const asta=a.anchors.map(x=>{
  const c=cell(x.cell);let affected=null;
  if(c&&sunSide){if(c.type==='nakshatra')affected=c.side===sunSide;else if(c.type==='rashi')affected=sideSigns[sunSide].includes(c.label);else if(c.type==='tithi')affected=sideTithi[sunSide]===c.label;}
  return {anchor:x.name,affected}; // name-letter directional zones not inferred.
 });
 const unknownMotion=points.filter(x=>x.motion==='Unknown speed'||x.motion==='Solar longitude unavailable').map(x=>x.planet);
 const themes=Object.values(AREAS).flat().filter((x,i,arr)=>arr.indexOf(x)===i).map(area=>{
  const rows=evidence.filter(e=>e.areas.includes(area)), confirmed=rows.filter(e=>e.dasha==='active');
  const support=confirmed.filter(e=>e.mechanism==='Vedha'&&e.nature==='supportive').length, friction=confirmed.filter(e=>e.mechanism==='Vedha'&&e.nature==='challenging').length;
  return {area,contacts:rows.length,active:confirmed.length,support,friction,summary:support&&friction?'Mixed traditional contacts':support?'Supportive Vedha contacts':friction?'Challenging Vedha contacts':confirmed.length?'Active traditional attention indicators':rows.length?'Background / unconfirmed contacts':'No sampled contact; not a prediction of absence'};
 });
 const gaps=[];if(missingNatal.length)gaps.push('Missing natal planets: '+missingNatal.join(', '));if(missingTransit.length)gaps.push('Missing transit planets: '+missingTransit.join(', '));if(unknownMotion.length)gaps.push('Speed unavailable: '+unknownMotion.join(', '));if(a.anchors.some(x=>!x.cell))gaps.push('Select verified name swara/akshara to evaluate all five anchors.');if(!dashaKnown)gaps.push('No active MD in shared Vimshottari tree; Dasha confirmation unavailable.');
 return {status:gaps.length?'partial':'calculated',convention:{grid:'Screenshot east-top clockwise',counts:'27-star inclusive offsets; Abhijit used only for grid placement',motion:options.motion||'measured',nature:options.nature||'natural'},anchors:a.anchors,moon:a.moon,tithi:a.tithi,natalPoints,points,allRays,evidence,sensitive,latta,p88,upagrahas,asta,sunSide,challengingJanma:[...challengingJanma],themes,dasha:activeDasha,gaps,missingNatal,missingTransit,limits:['Exact front-quarter Vedha uses the mirrored ordinary pada convention; diagonal paths remain star-level under the documented front-only Navamsa rule; Abhijit quarter assignment remains unverified.','Upagraha star-level Vedha is evaluated; other aspect traditions and Graha Yuddha are not evaluated. Direct/ray contacts are distinct from compound confirmation.','No guaranteed events, financial, health or mortality outcomes. Dignity multipliers are descriptive, not probabilities.']};
}
// Collect discrete observed intervals; does not fabricate precise ingress/egress time.
function windows(samples){
 const out=[],open=new Map();
 for(const sample of samples){
  const present=new Map((sample.evidence||[]).map(e=>[e.id+'|'+e.dasha,e]));
  for(const [id,w] of open){if(!present.has(id)){w.nextAbsent=sample.at;out.push(w);open.delete(id);}}
  for(const [id,e] of present){if(open.has(id)){open.get(id).lastSeen=sample.at;}else open.set(id,{id,planet:e.planet,mechanism:e.mechanism,target:e.target,dasha:e.dasha,firstSeen:sample.at,lastSeen:sample.at,nextAbsent:null});}
 }
 return out.concat([...open.values()]).sort((a,b)=>a.firstSeen-b.firstSeen||a.planet.localeCompare(b.planet));
}
root.SARVATOBHADRA_ENGINE=Object.freeze({version:'1.3.0-agent18',cells:CELLS,nakshatras27:Object.freeze(N27),nakshatras28:Object.freeze(N28),nak,offset,padaNavamsas,pada88,rays,frontPada,motion,naturalNature:natural,tithiOf,anchors,evaluate,windows,constants:Object.freeze({LATTA,SENSITIVE,UPA,SMT,MEAN})});
})(typeof window!=='undefined'?window:globalThis);
