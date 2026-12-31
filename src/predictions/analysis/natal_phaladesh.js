/* Agent 34 · natal classical Phaladesh: source-linked, non-deterministic
 * symbolic interpretations. Separate nature, dignity, motion and strength.
 * No health, mortality, appearance, financial or other outcome forecasts. */
(function(root){
'use strict';
const G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],CLASSIC=G.slice(0,7),WAR=G.slice(2,7);
const SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const LORD=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const RASHI=['initiative, independence and prompt action','continuity, practical resources and persistence','curiosity, exchange and adaptability','care, belonging and preservation','expression, responsibility and recognition','analysis, precision and service','balance, negotiation and cooperation','depth, investigation and transformation','learning, ideals and exploration','organization, endurance and accountability','systems, networks and collective concerns','imagination, compassion and reflection'];
const KARAKA={Sun:'purpose, authority, leadership and responsibility',Moon:'emotional habits, care, receptivity and belonging',Mars:'effort, initiative, assertiveness and technical action',Mercury:'reasoning, speech, learning and negotiation',Jupiter:'guidance, judgment, learning and generous outlook',Venus:'art, enjoyment, agreements and relating',Saturn:'discipline, patience, structure and sustained work',Rahu:'novelty, ambition, unconventional interests and adaptation',Ketu:'release, introspection, discrimination and simplification'};
// Selected source-specific house and two-graha interpretations. Non-literal,
 // non-deterministic adaptations; omitted historical claims are not inferred.
const HOUSE_PHALA={
 Sun:{3:['8.2','initiative and courage in communications; balance assertiveness with kin'],4:['8.2','public duty and domestic commitments may be competing themes'],6:['8.3','assertive engagement with competition and service'],10:['8.4','public responsibility, recognition and judgment'],11:['8.4','leadership within networks and collective aspirations']},
 Moon:{2:['8.5','comfort and reserved speech as family/resource themes'],3:['8.5','courage, siblings and effort']},
 Mars:{1:['8.8','strong or intense assertion; channel effort with care'],3:['8.8','enterprise and courage in personal initiative'],6:['8.9','competitive drive in service and routine'],10:['8.10','decisive public action with a need for restraint'],11:['8.10','courage and constructive group effort']},
 Mercury:{1:['8.11','articulate reasoning and study'],2:['8.11','language, poetry and resource administration'],4:['8.11','learning, courteous exchange and domestic resources'],5:['8.12','study and intellectual creativity'],6:['8.12','argument and problem-solving; consider speech tone'],9:['8.13','learning, expression and principles'],10:['8.13','judgment and skill in professional tasks']},
 Jupiter:{1:['8.14','values, generosity and personal confidence'],2:['8.14','expression and learned judgment in family matters'],4:['8.14','support and domestic community'],5:['8.15','counsel and intellectual activity'],7:['8.15','generosity and partnership'],9:['8.16','advisory roles and values'],10:['8.16','ethical conduct and public standing']},
 Venus:{2:['8.17','poetic expression and the material arts'],3:['8.17','communication and initiative may compete with comfort and ease'],4:['8.17','design, home comforts and adornment'],5:['8.18','creative intelligence'],10:['8.19','social connection and professional expression']},
 Saturn:{3:['8.21','breadth of perspective, with slow or restrained initiative'],6:['8.22','persistence in competition and routine'],10:['8.24','administration and enduring public work'],11:['8.24','steadiness in networks and aspirations']}
};
const PAIR_PHALA={
 'Sun|Moon':['18.1','technical craft and practical fabrication'],
 'Sun|Mercury':['18.1','intellectual and administrative skill'],
 'Sun|Jupiter':['18.1','responsibility for the work of others'],
 'Sun|Venus':['18.1','performance, craft and public expression'],
 'Sun|Saturn':['18.1','materials and skilled fabrication'],
 'Moon|Mercury':['18.2','considered speech and resource organization'],
 'Moon|Jupiter':['18.2','initiative within family and collective responsibilities'],
 'Moon|Venus':['18.2','textile and aesthetic craft'],
 'Mars|Mercury':['18.3','enterprise, practical trade and physical skill'],
 'Mars|Jupiter':['18.3','administration and decisive organizing'],
 'Mercury|Jupiter':['18.4','oratory, performance and learning'],
 'Jupiter|Venus':['18.4','education, cultivation and aesthetic values'],
 'Venus|Saturn':['18.5','books, writing and visual craft']
};
const TOPICS=['identity and initiative','family, speech and resources','communication, effort and short journeys','home, property and foundations','learning, creativity and affection','routine, service and competition','partnerships, clients and agreements','shared resources and transition','values, study and distant connections','profession, duties and public role','networks, aspirations and gains','rest, expenditure and completion'];
const NAK=['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishtha','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
// Brief symbolic associations, not translations or claims about personality.
// The traditional lunar-nakshatra material is extended to other placements
// as an explicitly modern interpretive convention.
const STAR=['skill and swift initiative','resolve and responsibility','clarity and intensity','steadiness and cultivation','inquiry and exploration','change and intensity','renewal and contentment','nurture and learning','subtle observation and boundaries','heritage and stewardship','creativity and enjoyment','agreements and dependability','dexterity and practical skill','craftsmanship and design','independence and flexibility','focus and purposeful effort','friendship and devotion','responsibility and discernment','investigation and roots','conviction and perseverance','principles and persistence','listening and learning','rhythm and collective activity','inquiry and independence','idealism and reflection','depth and restraint','care and completion'];
const ORDER=['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'];
const EX={Sun:[0,10],Moon:[1,3],Mars:[9,28],Mercury:[5,15],Jupiter:[3,5],Venus:[11,27],Saturn:[6,20]};
const MT={Sun:[4,0,20],Moon:[1,3,30],Mars:[0,0,12],Mercury:[5,15,20],Jupiter:[8,0,10],Venus:[6,0,15],Saturn:[10,0,20]};
const FR={Sun:['Moon','Mars','Jupiter'],Moon:['Sun','Mercury'],Mars:['Sun','Moon','Jupiter'],Mercury:['Sun','Venus'],Jupiter:['Sun','Moon','Mars'],Venus:['Mercury','Saturn'],Saturn:['Mercury','Venus']};
const EN={Sun:['Venus','Saturn'],Moon:[],Mars:['Mercury'],Mercury:['Moon'],Jupiter:['Mercury','Venus'],Venus:['Sun','Moon'],Saturn:['Sun','Moon','Mars']};
const AS={Sun:[7],Moon:[7],Mars:[4,7,8],Mercury:[7],Jupiter:[5,7,9],Venus:[7],Saturn:[3,7,10],Rahu:[],Ketu:[]};
const MEAN={Mars:.524,Mercury:.986,Jupiter:.0831,Venus:.986,Saturn:.0335};
const ORB={Moon:12,Mars:17,Mercury:14,Jupiter:11,Venus:10,Saturn:15};
const MIN_DIG={Sun:4,Mars:4,Moon:10,Venus:10,Mercury:7,Jupiter:7,Saturn:1};
const NATURAL=['Saturn','Mars','Mercury','Jupiter','Venus','Moon','Sun'];
const F=Number.isFinite,mod=(n,d)=>{const r=n%d;return r<0?r+d:r===0?0:r;},lon=x=>mod(x,360),dist=(a,b)=>Math.abs(mod(a-b+180,360)-180),sg=x=>Math.floor(lon(x)/30),house=(s,a)=>mod(s-a,12)+1;
// Equal 3°20′ segments; snap only floating-point noise at exact boundaries.
const padaIndex=x=>{const v=lon(x)*3/10,near=Math.round(v);return Math.min(107,Math.floor(Math.abs(v-near)<1e-11?near:v));},d9=x=>padaIndex(x)%12;
const own=(g,a)=>LORD.flatMap((l,s)=>l===g?[house(s,a)]:[]).sort((x,y)=>x-y);
const esc=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const N=x=>F(x)?x.toFixed(2):'—',H=x=>x?.length?x.map(n=>'H'+n).join(', '):'—';
const SOURCES=[
 ['PD1','Phaladeepika · ch. 1','Signs, rulers and dignity','https://nithinpalal.com/granthalaya/jyotisha/phaladipika/1'],
 ['PD2','Phaladeepika · ch. 2','Planetary significations','https://nithinpalal.com/granthalaya/jyotisha/phaladipika/2'],
 ['PD4','Phaladeepika · ch. 4, vv. 2–7','Dignity, motion, obscured rays and strength','https://nithinpalal.com/granthalaya/jyotisha/phaladipika/4'],
 ['PD8','Phaladeepika · ch. 8','Selected house-placement themes','https://nithinpalal.com/granthalaya/jyotisha/phaladipika/8'],
 ['PD9','Phaladeepika · ch. 9','Rising sign; modern sign-theme vocabulary is an interpretation','https://nithinpalal.com/granthalaya/jyotisha/phaladipika/9'],
 ['PD15','Phaladeepika · ch. 15','House judgment in context','https://nithinpalal.com/granthalaya/jyotisha/phaladipika/15'],
 ['PD18','Phaladeepika · ch. 18','Two planets sharing a sign; selected pair themes are adapted; other pairs use original synthesis','https://nithinpalal.com/granthalaya/jyotisha/phaladipika/18'],
 ['BP3','BPHS · ch. 3, vv. 49–58','Exaltation, debility, moolatrikona and friendship','https://vedicpupil.in/library/books/brihat-parashara-hora-shastra/chapter-3'],
 ['BP26','BPHS · ch. 26, v. 4','Full sign aspects; exact aspect strength is separate','https://vedicpupil.in/library/books/brihat-parashara-hora-shastra/chapter-26'],
 ['BP27','BPHS · ch. 27, vv. 1–14, 19–22','Six strengths and selected component formulae','https://vedicpupil.in/library/books/brihat-parashara-hora-shastra/chapter-27'],
 ['BP45','BPHS · ch. 45, v. 3','Baladi degree states','https://www.santkosh.com/library/books/brihat-parashara-hora-shastra/chapter-45'],
 ['BS101','Brihat Samhita · ch. 101 (Iyer 1884)','Traditional natal Moon star descriptions; themes adapted to other planets','https://www.wisdomlib.org/hinduism/book/brihat-samhita/d/doc229365.html'],
 ['BS17','Brihat Samhita · ch. 17, vv. 9–12 (Iyer 1884)','War resolution depends on more than longitude','https://www.wisdomlib.org/hinduism/book/brihat-samhita/d/doc228918.html']
];
function star(x){
 const p=padaIndex(x),i=Math.floor(p/4);return {index:i,name:NAK[i],pada:p%4+1,lord:ORDER[i%9],theme:STAR[i]};
}
function placement(x){
 const s=sg(x),deg=lon(x)%30,phase=Math.min(4,Math.floor(deg/6)),index=s%2?4-phase:phase,n=star(x);
 return {sid:lon(x),sign:s,signName:SIGNS[s],degree:deg,element:['Fire','Earth','Air','Water'][s%4],modality:['Movable','Fixed','Dual'][s%3],rashiTheme:RASHI[s],lord:LORD[s],star:n,navamsa:SIGNS[d9(x)],avastha:['Bala (early)','Kumara (developing)','Yuva (mature)','Vriddha (waning)','Mrita (inactive)'][index],avasthaIndex:index,sandhi:deg<1||deg>=29};
}
function relationship(g,h,p){
 if(!CLASSIC.includes(g)||!CLASSIC.includes(h)||g===h)return {natural:g===h?'Own':'Not standardized',temporary:'—',compound:g===h?'Own':'Not standardized',tone:'neutral'};
 const n=FR[g].includes(h)?1:EN[g].includes(h)?-1:0,signs=F(p[g]?.sid)&&F(p[h]?.sid),relative=signs?house(sg(p[h].sid),sg(p[g].sid)):null;
 const t=signs?([2,3,4,10,11,12].includes(relative)?1:-1):null;
 return {natural:['Enemy','Neutral','Friend'][n+1],temporary:t===null?'Unavailable':t===1?'Friend':'Enemy',compound:t===null?'Unavailable':['Bitter enemy','Enemy','Neutral','Friend','Great friend'][n+t+2],relative,tone:t===null?'undetermined':n+t>0?'supportive':n+t<0?'challenging':'neutral'};
}
function dignity(g,p){
 const x=p[g]?.sid;if(!F(x)||!EX[g])return {label:EX[g]?'Unavailable':'Node dignity convention not assigned',tone:EX[g]?'undetermined':'neutral'};
 const a=placement(x),[es,ed]=EX[g],[ms,mi,ma]=MT[g],isMT=a.sign===ms&&a.degree>=mi&&a.degree<ma,exSign=a.sign===es,debil=a.sign===mod(es+6,12),r=relationship(g,a.lord,p);
 // Keep sign-based exalted label separate from degree-restricted moolatrikona.
 let label=debil?'Debilitated sign':isMT?'Moolatrikona':exSign?'Exalted sign':a.lord===g?'Own sign':r.compound==='Unavailable'?r.natural+' sign (natural only)':r.compound+' sign';
 const tone=debil?'challenging':isMT||exSign||a.lord===g?'supportive':r.tone;
 return {label,tone,exSign,debil,isMT,own:a.lord===g,relation:r,exPoint:es*30+ed,debPoint:mod(es*30+ed+180,360),exDistance:dist(x,es*30+ed),debDistance:dist(x,es*30+ed+180)};
}
function motion(g,speed,source){
 if(!F(speed))return {label:'Speed unavailable',tone:'undetermined',speed:null,source:source||'No measured speed'};
 if(g==='Rahu'||g==='Ketu')return {label:speed<0?'Retrograde node motion':speed>0?'Direct node motion':'Stationary node',tone:'neutral',speed,source};
 if(g==='Sun'||g==='Moon')return {label:speed>0?'Direct luminary motion':'Check luminary speed',tone:speed>0?'neutral':'undetermined',speed,source};
 const ratio=speed/MEAN[g],station=Math.abs(speed)<=.01;
 return {label:station?'Near stationary':speed<0?'Vakri (retrograde)':ratio>=1.5?'Atigami (very fast, app threshold)':ratio>1?'Fast direct':'Direct / slower',tone:'neutral',speed,source,ratio,mean:MEAN[g],retro:speed<-.01};
}
function combust(g,p,m){
 if(!ORB[g])return {label:'Not applicable',tone:'neutral',applicable:false};
 if(!F(p.Sun?.sid)||!F(p[g]?.sid))return {label:'Unavailable',tone:'undetermined',applicable:true};
 const angle=dist(p[g].sid,p.Sun.sid),orb=ORB[g];
 // Match the app's existing common fixed orbs, rather than claiming a
 // universally classical Mercury/Venus speed-dependent convention.
 const active=angle<orb;
 return {label:active?'Astangata (combust)':'Outside combustion orb',tone:active?'challenging':'neutral',applicable:true,active,angle,orb,rule:'Existing app fixed longitude orb; direct/retro-specific variants not applied'};
}
function nature(g,p){
 if(['Sun','Mars','Saturn','Rahu','Ketu'].includes(g))return {label:'Natural malefic',tone:'challenging',reason:'Traditional natural class; not an adverse outcome.'};
 if(['Jupiter','Venus'].includes(g))return {label:'Natural benefic',tone:'supportive',reason:'Traditional natural class; results depend on placement.'};
 if(g==='Moon'){
  if(!F(p.Sun?.sid)||!F(p.Moon?.sid))return {label:'Moon phase unavailable',tone:'undetermined'};
  const e=mod(p.Moon.sid-p.Sun.sid,360),wax=e>0&&e<=180;
  return {label:wax?'Waxing Moon · benefic':'Waning/new Moon · malefic',tone:wax?'supportive':'challenging',elongation:e,reason:'Simple waxing/waning phase convention.'};
 }
 if(!F(p.Mercury?.sid)||G.some(k=>!F(p[k]?.sid)))return {label:'Mercury association incomplete',tone:'undetermined'};
 const co=G.filter(k=>k!=='Mercury'&&sg(p[k].sid)===sg(p.Mercury.sid)),b=co.filter(k=>nature(k,p).tone==='supportive'),m=co.filter(k=>nature(k,p).tone==='challenging');
 return {label:m.length&&b.length?'Mercury · mixed association':m.length?'Mercury · malefic association':'Mercury · benefic / unafflicted',tone:m.length&&b.length?'mixed':m.length?'challenging':'supportive',associations:co,reason:'Conditional Mercury: app same-sign association convention, no degree-weighted affliction.'};
}
function grade(ts){
 const s=ts.includes('supportive')||ts.includes('mixed'),m=ts.includes('challenging')||ts.includes('mixed');
 return s&&m?'mixed':ts.includes('undetermined')?'undetermined':s?'supportive':m?'challenging':'neutral';
}
function conjunct(p){
 const pairs=[];
 for(let i=0;i<G.length;i++)for(let j=i+1;j<G.length;j++){
  const a=G[i],b=G[j];if(!F(p[a]?.sid)||!F(p[b]?.sid))continue;
  const angle=dist(p[a].sid,p[b].sid),same=sg(p[a].sid)===sg(p[b].sid),close=angle<=5,war=WAR.includes(a)&&WAR.includes(b)&&angle<=1;
  if(!same&&!close&&!war)continue;
  const ab=relationship(a,b,p),ba=relationship(b,a,p),rule=same?PAIR_PHALA[a+'|'+b]:null;
  pairs.push({a,b,angle,same,close,war,ab,ba,tone:grade([ab.tone,ba.tone]),classicalRule:rule?{verse:rule[0],theme:rule[1]}:null,theme: (same?'Shared-sign blend: ':'Cross-sign proximity: ')+KARAKA[a]+' alongside '+KARAKA[b],warResult:war?'Unresolved — longitude candidate only; latitude, disc and brightness criteria differ by tradition.':null});
 }
 return pairs;
}
function drishti(p,a){
 const rows=[];
 for(const g of CLASSIC)if(F(p[g]?.sid))for(const n of AS[g]){
  const to=mod(sg(p[g].sid)+n-1,12),h=house(to,a),q=nature(g,p);
  rows.push({planet:g,from:house(sg(p[g].sid),a),house:h,sign:SIGNS[to],distance:n,targets:G.filter(k=>k!==g&&F(p[k]?.sid)&&sg(p[k].sid)===to),nature:q.label,tone:q.tone});
 }
 return rows;
}
// Use the selected D1. Never mix ephemeris times with stored reference
// positions. Swiss speed and ecliptic latitude are accepted only for
// matching longitudes, on computed profiles.
function measurements(natal,birth=root.BIRTH,explicitJD=null){
 const p=natal?.planets||{},out={motion:{},latitude:{},angles:null,source:'Natal placements only',notes:[]};
 for(const g of G)if(F(p[g]?.speed))out.motion[g]={speed:p[g].speed,source:'Stored natal chart speed'};
 if(!birth||birth.useComputed===false||birth.ayan==='tropical'||(!F(explicitJD)&&!root.birthJD))return out;
 let jd;try{jd=F(explicitJD)?explicitJD:root.birthJD();}catch{return out;}
 if(!F(jd))return out;
 const ids={Sun:0,Moon:1,Mercury:2,Venus:3,Mars:4,Jupiter:5,Saturn:6,Rahu:root.NODE_MODE==='true'?11:10,Ketu:root.NODE_MODE==='true'?11:10};
 const ayan=root.getAyanamsa?.(jd,birth.ayan);
 if(birth.ephem==='swiss'&&root.sweLoaded&&root.swe&&F(ayan)){
  for(const g of G)if(F(p[g]?.sid))try{
   const v=root.swe.calc_ut(jd,ids[g],root.swe.SEFLG_SWIEPH|256),x=lon(v[0]-ayan+(g==='Ketu'?180:0));
   if(dist(x,p[g].sid)>.02)continue;
   if(F(v[3]))out.motion[g]={speed:v[3],source:'Swiss natal ecliptic speed'};
   if(F(v[1]))out.latitude[g]=g==='Ketu'?-v[1]:v[1];
  }catch{}
  out.source='Swiss computed profile (matched to D1 longitudes)';
 }else if(birth.ephem&&birth.ephem!=='swiss'&&typeof root.computeAll==='function'){
  try{
   const actual=root.computeAll(jd,birth.ayan,1,birth.ephem),before=root.computeAll(jd-.125,birth.ayan,1,birth.ephem),after=root.computeAll(jd+.125,birth.ayan,1,birth.ephem);
   for(const g of G)if(F(p[g]?.sid)&&F(actual?.[g]?.sid)&&dist(actual[g].sid,p[g].sid)<=.02&&F(before[g]?.sid)&&F(after[g]?.sid))out.motion[g]={speed:mod(after[g].sid-before[g].sid+180,360)-180,source:'Configured approximate ephemeris, 6-hour finite difference'};
   for(const v of Object.values(out.motion))if(v.source.startsWith('Configured'))v.speed/=.25;
   out.source='Configured approximate ephemeris (matched to D1)';
  }catch{}
 }
 // Angle-based Dig Bala from actual sidereal angles; no whole-sign
 // substitution if provider/ascendant cannot be reconciled.
 if(F(ayan)&&F(birth.lat)&&F(birth.lon)&&F(natal.asc?.sid))try{
  const c=root.KP_PLACIDUS?.compute(jd,birth.lat,birth.lon,ayan)?.sid;
  if(c&&[1,4,7,10].every(h=>F(c[h]))&&dist(c[1],natal.asc.sid)<=.05)out.angles={1:c[1],4:c[4],7:c[7],10:c[10],source:'Computed sidereal Asc/IC/Desc/MC, confirmed against D1 Lagna'};
 }catch{}
 return out;
}
function strength(g,p,a,d,m){
 if(!CLASSIC.includes(g)||!F(p[g]?.sid))return null;
 const x=p[g].sid,hs=house(sg(x),a),pos=d.debDistance/3,kendra=[1,4,7,10].includes(hs)?60:[2,5,8,11].includes(hs)?30:15;
 const female=['Moon','Venus'].includes(g),oddEven=(sg(x)%2===(female?1:0)?15:0)+(d9(x)%2===(female?1:0)?15:0);
 const sex=female?2:['Mercury','Saturn'].includes(g)?1:0,drekkana=Math.floor((lon(x)%30)/10)===sex?15:0;
 const dig=F(m.angles?.[MIN_DIG[g]])?dist(x,m.angles[MIN_DIG[g]])/3:null;
 const pakBase=F(p.Sun?.sid)&&F(p.Moon?.sid)?dist(p.Sun.sid,p.Moon.sid)/3:null,pak=F(pakBase)?['Moon','Mercury','Venus','Jupiter'].includes(g)?pakBase:60-pakBase:null;
 const nais=(NATURAL.indexOf(g)+1)*60/7;
 return {uccha:pos,kendra,oddEven,drekkana,sthanaPartial:pos+kendra+oddEven+drekkana,dig,digFrom:MIN_DIG[g],pakshaBase:pak,naisargika:nais,cheshta:null,drik:null,total:null,referenceRatio:F(p[g].sb)?p[g].sb:null,coverage:'Partial classical Shadbala — no full total'};
}
function evidence(g,records,as,pairs){
 const v=records[g];if(!v?.placement)return null;
 const p=v.placement,ins=as.filter(x=>x.targets.includes(g)),ys=pairs.filter(q=>q.same&&(q.a===g||q.b===g)),active=grade([v.dignity.tone,...(v.combust.active?['challenging']:[]),...ins.map(x=>x.tone),...ys.map(x=>x.war?'mixed':x.tone)]);
 return {incoming:ins,outgoing:as.filter(x=>x.planet===g),unions:ys,tone:active};
}
function evaluate(natal,{birth=root.BIRTH,measured=null,dasha=[],birthJD=null}={}){
 if(!F(natal?.asc?.sid)||!natal?.planets)return {status:'unavailable',reason:'D1 ascendant and natal longitudes required.'};
 if(birth?.ayan==='tropical')return {status:'unavailable',reason:'Phaladesh requires sidereal D1. Select an ayanamsa.'};
 const p=natal.planets,a=sg(natal.asc.sid),m=measured||measurements(natal,birth,birthJD),records={},pairs=conjunct(p),as=drishti(p,a),missing=G.filter(g=>!F(p[g]?.sid));
 for(const g of G){
  if(missing.includes(g)){records[g]={planet:g,status:'unavailable',tone:'undetermined'};continue;}
  const q=placement(p[g].sid),n=nature(g,p),md=m.motion?.[g],speed=md?.speed??p[g].speed,mo=motion(g,speed,md?.source||(F(p[g].speed)?'Stored natal chart speed':null)),d=dignity(g,p),co=combust(g,p,mo),hs=house(q.sign,a),owned=own(g,a);
  const f={support:owned.filter(h=>[1,5,9].includes(h)),challenge:owned.filter(h=>[6,8,12].includes(h)),context:owned.filter(h=>![1,5,6,8,9,12].includes(h))};
  const strengthRow=strength(g,p,a,d,m),starLord=p[q.star.lord],ruler=p[q.lord];
  records[g]={planet:g,placement:q,house:hs,housePhala:HOUSE_PHALA[g]?.[hs]??null,owned,karaka:KARAKA[g],nature:n,motion:mo,dignity:d,combust:co,functional:f,strength:strengthRow,
    starLordHouse:F(starLord?.sid)?house(sg(starLord.sid),a):null,rulerHouse:F(ruler?.sid)?house(sg(ruler.sid),a):null,
    activeDasha:dasha.filter(x=>x.lord===g).map(x=>x.level),latitude:F(m.latitude?.[g])?m.latitude[g]:null};
 }
 for(const g of G){const e=evidence(g,records,as,pairs);if(e)Object.assign(records[g],e);}
 const houses=Array.from({length:12},(_,i)=>{
  const h=i+1,s=mod(a+i,12),lord=LORD[s],r=records[lord],occupants=G.filter(g=>records[g]?.house===h),incoming=as.filter(x=>x.house===h),tone=grade([r?.tone??'undetermined',...incoming.map(x=>x.tone),...occupants.map(g=>records[g].nature?.tone??'undetermined')]);
  return {house:h,sign:SIGNS[s],theme:TOPICS[i],rashiTheme:RASHI[s],lord,lordHouse:r?.house??null,lordDignity:r?.dignity?.label,lordConditions:r?.combust?.active?['combust']:[],occupants,incoming,tone,complete:!missing.length};
 });
 for(const pair of pairs)if(pair.war){
  const x=records[pair.a]?.latitude,y=records[pair.b]?.latitude;
  pair.northern=F(x)&&F(y)&&Math.abs(x-y)>1e-8?(x>y?pair.a:pair.b):null;
 }
 const asc=placement(natal.asc.sid);
 return {status:missing.length?'partial':'calculated',asc,records,planets:G.map(g=>records[g]),houses,pairs,as,missing,source:m.source||'Supplied natal placements',angles:m.angles||null,sources:SOURCES};
}
const TONES={supportive:'Supportive',challenging:'Challenging',mixed:'Mixed',neutral:'Context',undetermined:'Incomplete'};
const badge=(t,label)=>'<span class="la-badge" data-la-tone="'+(Object.hasOwn(TONES,t)?t:'undetermined')+'">'+esc(label??TONES[t]??'Incomplete')+'</span>';
const labelHouse=h=>Number.isInteger(h)?'H'+h:'—';
const names=a=>a?.length?a.join(', '):'—';
const row=(a)=>a.map((v,i)=>i===0?'<th scope="row">'+v+'</th>':'<td>'+v+'</td>').join('');
const table=(head,rows,label)=>'<div class="la-scroll" role="region" aria-label="'+esc(label)+'" tabindex="0"><table class="la-table la-kp-table"><thead><tr>'+head.map(v=>'<th scope="col">'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(a=>'<tr>'+row(a)+'</tr>').join('')+'</tbody></table></div>';
const ref=(ids)=>'<span class="ph-ref">'+esc(ids.join(' · '))+'</span>';
function houseNarrative(h,r){
 if(!h)return '';
 const ld=r.records[h.lord],occ=h.occupants.map(g=>g+' ('+KARAKA[g]+')'),b=h.incoming.filter(q=>['supportive','mixed'].includes(q.tone)).map(q=>q.planet),m=h.incoming.filter(q=>['challenging','mixed'].includes(q.tone)).map(q=>q.planet),u=h.incoming.filter(q=>q.tone==='undetermined').map(q=>q.planet);
 const text=h.sign+' places '+h.theme+' in the traditional context of '+h.rashiTheme+'. '+(h.lordHouse?'Its ruler '+h.lord+' is in '+labelHouse(h.lordHouse)+' ('+TOPICS[h.lordHouse-1]+'), with '+h.lordDignity.toLowerCase()+'. ':'Ruler placement is missing. ')+(ld?.combust?.active?'The ruler is within the configured combustion orb; this is a separate caution even if dignified. ':'')+(occ.length?'Occupants bring '+occ.join('; ')+'. ':'The sign is unoccupied; use its ruler and aspects. ')+(b.length?'Shubh links: '+b.join(', ')+'. ':'No supportive full sign aspect recorded. ')+(m.length?'Ashubh links: '+m.join(', ')+'. ':'No challenging full sign aspect recorded. ')+(u.length?'Unresolved aspect nature: '+u.join(', ')+'. ':'')+(!h.complete?'Missing planets may change this reading. ':'')+'These are symbolic themes, not predicted outcomes.';
 return '<div class="ph-house-evidence"><p><b>Classical Phaladesh:</b> '+badge(h.tone)+' '+esc(text)+' '+ref(['PD15','BP26'])+'</p></div>';
}
function planetNarrative(q){
 const a=q.placement,d=q.dignity,m=q.motion;
 const lead=q.planet+' represents '+q.karaka+'. In '+a.signName+' ('+a.element.toLowerCase()+', '+a.modality.toLowerCase()+'), the sign lens emphasizes '+a.rashiTheme+'. Placement in '+labelHouse(q.house)+' brings those themes into '+TOPICS[q.house-1]+'. '+(q.owned.length?'Its D1 ownership links '+q.owned.map(h=>'H'+h+' '+TOPICS[h-1]).join('; ')+'. ':'For nodes, no classical sign ownership assigned; consider the dispositor. ');
 const ruler='The sign ruler is '+a.lord+' in '+labelHouse(q.rulerHouse)+'; '+a.star.name+' pada '+a.star.pada+' ('+a.star.lord+' in '+labelHouse(q.starLordHouse)+') adds the traditional star motif of '+a.star.theme+'. D9 sign: '+a.navamsa+'. ';
 const qual='Degree state: '+a.avastha+'. '+(a.sandhi?'Within 1° of a sign boundary (display caution). ':'')+'Dignity: '+d.label+'. '+(d.exSign&&d.isMT?'This sign is also an exaltation sign; the configured degree segment is moolatrikona. ':'')+(q.combust.active?'Combustion adds a distinct constraint to this strength reading. ':'')+(m.retro?'Retrograde motion is a classical strength consideration; it does not automatically cancel debility or make the planet favorable. ':'')+(m.ratio>=1.5&&!m.retro?'Its measured speed exceeds the app very-fast threshold; this is motion context, not a promise of success. ':'');
 const b=q.incoming.filter(x=>['supportive','mixed'].includes(x.tone)).map(x=>x.planet),mal=q.incoming.filter(x=>['challenging','mixed'].includes(x.tone)).map(x=>x.planet),c=q.unions.map(x=>x.a===q.planet?x.b:x.a);
 const sum=(c.length?'Shared-sign associations: '+c.join(', ')+'. ':'No same-sign conjunction recorded. ')+(b.length?'Shubh drishti from '+b.join(', ')+'. ':'No supportive full aspect recorded. ')+(mal.length?'Ashubh drishti from '+mal.join(', ')+'. ':'No challenging full aspect recorded. ')+(q.activeDasha.length?'Selected Vimshottari activation: '+q.activeDasha.join(', ')+'. ':'')+'Strength, nature and house links remain separate factors; no guaranteed result.';
 return '<p>'+esc(lead)+' '+ref(['PD1','PD2','PD9'])+'</p>'+(q.housePhala?'<p><b>Selected classical house theme:</b> '+esc(q.housePhala[1])+'. '+ref(['PD8 '+q.housePhala[0]])+' (adapted, not literal result).</p>':'<p class="la-muted">No specific PD8 verse-theme is registered for this placement; the house/karaka narrative above is the application synthesis.</p>')+'<p>'+esc(ruler)+' '+ref(['BS101'])+'</p><p>'+esc(qual)+' '+ref(['BP3','BP45','PD4'])+'</p><p>'+esc(sum)+' '+ref(['PD18','BP26'])+'</p>';
}
function details(q,r){
 if(!q.placement)return '<details class="la-domain"><summary>'+esc(q.planet)+' '+badge('undetermined')+'</summary><p>Longitude not available.</p></details>';
 const a=q.placement,d=q.dignity,c=q.combust,m=q.motion,s=q.strength;
 const positions=Object.fromEntries(r.planets.map(y=>[y.planet,{sid:y.placement?.sid}]));
 const all=G.filter(x=>x!==q.planet).map(x=>[x,relationship(q.planet,x,positions)]); // small nine-row trace
 const trace=[
 ['Longitude / sign',N(a.sid)+'° absolute; '+N(a.degree)+'° '+a.signName+' ('+a.element+' / '+a.modality+')','floor(longitude / 30); D1'],
 ['Nakshatra / Navamsa',a.star.name+' P'+a.star.pada+' · '+a.star.lord+' · D9 '+a.navamsa,'27 equal stars, 4 padas each; 108 segments'],
 ['Baladi Avastha',a.avastha, '6° bins; odd signs forward, even signs reverse (BP45). Planet state, not a person’s health or age.'],
 ['Dignity',d.label+(F(d.exDistance)?'; exact exaltation '+SIGNS[sg(d.exPoint)]+' '+N(d.exPoint%30)+'°, distance '+N(d.exDistance)+'°; debility '+SIGNS[sg(d.debPoint)]+' '+N(d.debPoint%30)+'°, distance '+N(d.debDistance)+'°':''),'BP3 49–54; sign flags kept separate from degree segments'],
 ['Dispositor relationship',d.relation?d.relation.natural+' / '+d.relation.temporary+' / '+d.relation.compound:'Node exception or dignity unavailable','BP3 55–58; directed natural, temporary and compound'],
 ['Astangata / combustion',c.label+(F(c.angle)?' · '+N(c.angle)+'° from Sun; orb < '+N(c.orb)+'°':''),c.rule||'Not applied to Sun or nodes'],
 ['Motion',m.label+(F(m.speed)?' · '+m.speed.toFixed(5)+'°/day'+(F(m.ratio)?'; '+m.ratio.toFixed(2)+' × mean':''):''),m.source+'; station ±0.01°/day, very fast ≥1.5× mean (app threshold, not complete Cheshta Bala)'],
 ['Natural nature',q.nature.label,q.nature.reason||'Condition unavailable'],
 ['House ownership',H(q.owned)+'; focal trine/Lagna '+H(q.functional.support)+'; dusthana '+H(q.functional.challenge)+'; other '+H(q.functional.context),'Whole-sign ownership context only; no universal functional benefic/malefic verdict'],
 ['Strength',s?'Uccha '+N(s.uccha)+' virupa; Dig '+N(s.dig)+'; natural '+N(s.naisargika)+'; full total unavailable':'Not calculated for nodes','BP27; see component table'],
 ];
 return '<details class="la-domain ph-planet"><summary><b>'+esc(q.planet)+' · '+esc(a.signName)+' '+N(a.degree)+'° · H'+q.house+'</b>'+badge(q.tone)+'</summary><div class="la-domain-body">'+planetNarrative(q)+
 '<h4>How calculated</h4>'+table(['Factor','Calculation result','Rule / convention'],trace.map(x=>x.map(esc)),'Planet calculation trace')+
 '<h4>Graha Maitri — directed from '+esc(q.planet)+'</h4>'+table(['To planet','Permanent','Temporary','Five-fold'],all.map(([g,x])=>[esc(g),esc(x.natural),esc(x.temporary+(x.relative?' (H'+x.relative+' from planet)':'')),badge(x.tone,x.compound)]),'Planetary friendship')+
 '<h4>Drishti (received / cast)</h4>'+table(['Direction','Planet','Target house / sign','Aspect from source','Nature'],[...q.incoming.map(x=>['Received',x]),...q.outgoing.map(x=>['Cast',x])].map(([k,x])=>[esc(k),esc(x.planet),esc('H'+x.house+' '+x.sign),esc(x.distance+'th sign'),badge(x.tone,x.nature)]),'Full sign aspects')+
 (q.unions.length?'<h4>Shared-sign yuti</h4>'+table(['Other planet','Separation','Pair theme','War screen'],q.unions.map(x=>[esc(x.a===q.planet?x.b:x.a),N(x.angle)+'°',esc(x.theme)+(x.classicalRule?'<span class="la-subline">'+esc('PD18 '+x.classicalRule.verse+' · '+x.classicalRule.theme)+'</span>':''),x.war?badge('mixed','War candidate · unresolved'):'—']),'Same-sign conjunctions'):'')+
 '</div></details>';
}
function render(r,extended=false){
 if(!r||r.status==='unavailable')return '<section class="la-report"><h2>Natal Phaladesh</h2><p>'+badge('undetermined')+' '+esc(r?.reason||'Not calculated.')+'</p></section>';
 const a=r.asc,active=r.planets.filter(q=>q.placement),wars=r.pairs.filter(x=>x.war);
 const grades=[['supportive','Supportive evidence'],['challenging','Challenging evidence'],['mixed','Mixed evidence'],['neutral','Context only'],['undetermined','Unavailable']];
 const srows=active.filter(q=>q.strength).map(q=>{const s=q.strength;return [esc(q.planet),N(s.uccha)+'<span class="la-subline">Known Sthana subtotal '+N(s.sthanaPartial)+'</span>',N(s.dig),N(s.pakshaBase)+'<span class="la-subline">Paksha base only</span>',badge('undetermined','Not complete'),N(s.naisargika),badge('undetermined','Not computed'),badge('undetermined','No total'),F(s.referenceRatio)?N(s.referenceRatio)+'<span class="la-subline">Stored reference value</span>':'—'];});
 return '<section class="la-report la-phala"><h2>Natal Phaladesh · फलादेश</h2><p class="la-intro">D1 natal interpretation using traditional significators and chart evidence. Sign, degree, star, dignity, natural nature, association, motion and strengths are distinct. This is not a verified psychological assessment or forecast of real-life outcomes.</p>'+
 '<div class="la-house-overview"><div><span>Lagna</span><b>'+esc(a.signName)+' '+N(a.degree)+'°</b><small>'+esc(a.element+' · '+a.modality)+'</small></div><div><span>Lagna Nakshatra</span><b>'+esc(a.star.name)+' P'+a.star.pada+'</b><small>Ruler '+esc(a.star.lord)+'</small></div><div><span>Planetary positions</span><b>'+active.length+' / 9</b><small>'+esc(r.source)+'</small></div><div><span>Graha Yuddha candidates</span><b>'+wars.length+'</b><small>Longitude screen only</small></div></div>'+
 '<p><b>Lagna theme:</b> '+esc(a.rashiTheme)+'. '+ref(['PD1','PD9'])+'</p>'+(r.missing.length?'<p class="la-note">Incomplete chart: '+esc(names(r.missing))+'. No missing values are treated as zero.</p>':'')+
 '<div class="la-legend">'+grades.map(([t,l])=>badge(t,l)).join('')+'</div>'+
 '<h3>Planetary Phaladesh at a glance</h3>'+table(['Graha','Rashi / degree / house','Star / pada / D9','Natural nature','Dignity','Astangata / motion','Evidence'],r.planets.map(q=>q.placement?[esc(q.planet),esc(q.placement.signName)+' '+N(q.placement.degree)+'°<span class="la-subline">H'+q.house+' · '+esc(q.placement.avastha)+'</span>',esc(q.placement.star.name)+' P'+q.placement.star.pada+'<span class="la-subline">'+esc(q.placement.star.lord)+' · D9 '+esc(q.placement.navamsa)+'</span>',badge(q.nature.tone,q.nature.label),badge(q.dignity.tone,q.dignity.label),badge(q.combust.tone,q.combust.label)+'<span class="la-subline">'+badge(q.motion.tone,q.motion.label)+'</span>',badge(q.tone)]:[esc(q.planet),badge('undetermined'),'—','—','—','—','—']),'Nine planet natal Phaladesh')+
 '<h3>Individual interpretation and calculation trace</h3>'+r.planets.map(q=>details(q,r)).join('')+
 '<h3>Yuti and Graha Yuddha</h3><p>All same-sign pairs and pairs within 5° are listed. Only the five non-luminary classical planets form the app’s ≤1° longitude war-candidate screen. This is not a declaration of the victor or loser. Opposite-side latitude and disc/brightness rules require a specified complete war method.</p>'+
 (r.pairs.length?table(['Graha pair','Distance / contact','Maitri (A→B / B→A)','Result theme','Graha Yuddha'],r.pairs.map(q=>[esc(q.a+' + '+q.b),N(q.angle)+'°<span class="la-subline">'+esc(q.same?'Same-sign yuti':'Cross-sign proximity')+'</span>',badge(q.ab.tone,q.ab.compound)+' / '+badge(q.ba.tone,q.ba.compound),esc(q.theme)+(q.classicalRule?'<span class="la-subline">'+esc('PD18 '+q.classicalRule.verse+' · '+q.classicalRule.theme)+'</span>':''),q.war?badge('mixed','Candidate · unresolved')+(F(r.records[q.a].latitude)&&F(r.records[q.b].latitude)?'<span class="la-subline">Ecliptic latitudes '+N(r.records[q.a].latitude)+'°, '+N(r.records[q.b].latitude)+'°'+(q.northern?' · northern: '+esc(q.northern):'')+'</span>':'<span class="la-subline">Latitude unavailable</span>'):'—']),'Planetary union and war screen'):'<p class="la-muted">No qualifying pair among the available positions.</p>')+
 '<h3>Shadbala · classical component coverage</h3><p>Values are virupas (60 per rupa), except stored source values which remain unverified and are not used in this calculation. This is deliberately a partial calculation: Uccha, Kendradi, odd/even parity, Drekkana, Dig (when angles are available), base Paksha and Naisargika. '+(extended?'The extended section above calculates Saptavargaja and an exact-aspect screen separately. This original matrix retains only its audited partial components. Complete Kala, Cheshta, Drik and war corrections remain unavailable.':'Saptavargaja, complete Kala, Cheshta, Drik and war corrections are not implemented in this base module; no six-fold total or strength threshold is fabricated.')+'</p>'+
 (srows.length?table(['Graha','Sthana partial / Uccha','Dig','Kala partial','Cheshta','Naisargika','Drik','Shadbala total','Reference value'],srows,'Classical strength component matrix'):'<p class="la-muted">No classical planet longitudes available.</p>')+
 '<details class="la-domain"><summary>Strength calculation evidence and formulae</summary><div class="la-domain-body">'+table(['Graha','Uccha','Kendradi','Odd/even','Drekkana','Known Sthana subtotal','Dig from weakest angle','Base Paksha','Naisargika'],active.filter(q=>q.strength).map(q=>{const s=q.strength;return [esc(q.planet),N(s.uccha),N(s.kendra),N(s.oddEven),N(s.drekkana),N(s.sthanaPartial),N(s.dig)+'<span class="la-subline">'+esc('H'+s.digFrom+' angle')+'</span>',N(s.pakshaBase),N(s.naisargika)];}),'Computed strength evidence')+
 '<p>Uccha = shortest distance from exact debilitation point ÷ 3. Kendradi = 60, 30 or 15 for angular, succeeding or cadent whole-sign houses. Parity adds 15 for each qualifying D1 and D9 sign; Drekkana adds 15 for the corresponding first, second or third 10° segment. Dig = shortest distance from weakest sidereal angle ÷ 3; angles '+esc(r.angles?.source||'unavailable — no replacement with an equal-sign estimate')+'. Base Paksha = Sun–Moon shortest separation ÷ 3 for Moon, Mercury, Jupiter, Venus; complement to 60 for Sun, Mars, Saturn. Base only, before edition-specific Moon/association adjustments. Naisargika = (60/7) × rank from Saturn to Sun. BP27. These values do not determine good/bad results.</p></div></details>'+
 '<h3>Shubh / Ashubh Drishti · 12 houses</h3><p>Whole-sign full Graha Drishti (BP26.4): all seven traditional planets 7th; Mars also 4th/8th; Jupiter 5th/9th; Saturn 3rd/10th. Node drishti is not assigned; disputed variants remain outside this screen. Natural nature is distinct from house ownership and actual results.</p>'+
 table(['House / sign','Ruler in house','Occupants','Incoming Shubh','Incoming Ashubh','Other / incomplete'],r.houses.map(h=>[esc('H'+h.house+' '+h.sign),esc(h.lord+' → '+labelHouse(h.lordHouse)),esc(names(h.occupants)),esc(names(h.incoming.filter(x=>['supportive','mixed'].includes(x.tone)).map(x=>x.planet))),esc(names(h.incoming.filter(x=>['challenging','mixed'].includes(x.tone)).map(x=>x.planet))),esc(names(h.incoming.filter(x=>x.tone==='undetermined').map(x=>x.planet))) ]),'House drishti evidence')+
 '<details class="la-method"><summary>Classical bibliography, source notes and limitations</summary><p>Read the referenced chapters for context; chapter numbering differs by edition. Text below uses original summaries, not purported exact translations. Selected PD8 house and PD18 pair verse-themes are explicitly registered; all other house and pair themes and the sign/star motifs use interpretive application vocabulary. This is not a complete verse-by-verse Phaladeepika or BPHS translation.</p>'+
 SOURCES.map(([id,title,note,url])=>'<p><b>'+esc(id)+'</b> · <a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(title)+'</a> — '+esc(note)+'</p>').join('')+
 '<p><b>BPHS 3.50, Sanskrit:</b> भागा दश त्रयोऽष्टाश्व्यस्तिथ्योऽक्षा भमिता नखाः । उच्चात् सप्तमभं नीचं तैरेवांशैः प्रकीर्तितम् । The exact debilitation point lies opposite the exaltation point.</p><p><b>BPHS 45.3 rule:</b> six-degree intervals reverse their order in even signs. The <i>Mrita</i> label describes a traditional planetary state, not death.</p><p>The overall color combines dignity, combustion, incoming natural aspects and directed same-sign association context. Motion does not automatically change benefic or malefic classification. It is not a classical composite score; mixed and missing evidence remain visible. No astrology-based diagnosis, risk/safety, investment or certainty statements are provided.</p></details></section>';
}
root.NATAL_PHALADESH=Object.freeze({evaluate,render,houseNarrative,placement,relationship,dignity,motion,combust,nature,conjunct,drishti,strength,measurements,sources:SOURCES});
if(typeof module!=='undefined'&&module.exports)module.exports=root.NATAL_PHALADESH;
})(typeof window!=='undefined'?window:globalThis);
