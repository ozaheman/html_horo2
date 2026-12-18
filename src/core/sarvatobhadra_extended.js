/* Agent 22 — source-separated supplemental SBC interpretation.
 * Part II pp.3–7; Agarwal, Mystics of SBC (2012 ed.), pp.42–55, 58, 67–71, 76–77.
 * Traditional symbolic contacts only; not medical, disaster, political or financial forecasts.
 */
(function(root){
'use strict';
const E=root.SARVATOBHADRA_ENGINE,M=root.SBC_DAILY_MARKET;
const G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const LORDS=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const mod=(n,m)=>((n%m)+m)%m, finite=Number.isFinite;
const cell=(label,type)=>E.cells.find(c=>c.label===label&&c.type===type)?.id||null;
const TARA=[
 ['Janma','neutral','Personal priorities and adjustment'],['Sampat','supportive','Resources and opportunity'],
 ['Vipat','challenging','Obstacles and extra review'],['Kshema','supportive','Stability and family support'],
 ['Pratyari','challenging','Competition and indirect setbacks'],['Sadhaka','supportive','Effort and completion'],
 ['Naidhana','challenging','Caution and unresolved commitments'],['Maitra','supportive','Cooperation and networks'],
 ['Parama Maitra','supportive','Support through people and organizations']
];
function tara(base,target){
 if(!Number.isInteger(base)||base<0||base>26||!Number.isInteger(target)||target<0||target>26)return null;
 const count=mod(target-base,27)+1,i=(count-1)%9;return {count,cycle:Math.floor((count-1)/9)+1,star:E.nakshatras27[target],name:TARA[i][0],grade:TARA[i][1],theme:TARA[i][2]};
}
const NADI=[
 ['Prachanda','Saturn',['Krittika','Vishakha','Anuradha','Bharani'],'Intense effort and change'],
 ['Pavana','Sun',['Rohini','Swati','Jyeshtha','Ashwini'],'Mobility and faster developments'],
 ['Dahana','Mars',['Mrigashira','Chitra','Mula','Revati'],'Effort, friction and patience'],
 ['Sodhya / Sobhaya','Jupiter',['Ardra','Hasta','Purva Ashadha','Uttara Bhadrapada'],'Learning and development'],
 ['Neera','Venus',['Punarvasu','Uttara Phalguni','Uttara Ashadha','Purva Bhadrapada'],'Uncertainty and sustained effort'],
 ['Jala','Mercury',['Pushya','Purva Phalguni','Abhijit','Shatabhisha'],'Longer-lasting themes'],
 ['Amrita','Moon',['Ashlesha','Magha','Shravana','Dhanishta'],'Continuity and support']
];
function nadiFor(star){const n=NADI.find(x=>x[2].includes(star));return n?{name:n[0],lord:n[1],stars:[...n[2]],theme:n[3]}:null;}
function ageYears(birthInstant,offset,base,at,count=120){
 if(!finite(birthInstant)||!finite(at)||!finite(offset)||Math.abs(offset)>14||!Number.isInteger(count)||count<1||count>360||!tara(base,base))return null;
 const local=new Date(birthInstant+offset*3600000),y=local.getUTCFullYear(),m=local.getUTCMonth(),d=local.getUTCDate();
 const anniversary=i=>Date.UTC(y+i,m,Math.min(d,new Date(Date.UTC(y+i,m+1,0)).getUTCDate()),local.getUTCHours(),local.getUTCMinutes(),local.getUTCSeconds(),local.getUTCMilliseconds())-offset*3600000;
 return Array.from({length:count},(_,i)=>{const start=anniversary(i),end=anniversary(i+1);return {year:i+1,completedAge:i,start,end,active:at>=start&&at<end,...tara(base,mod(base+i,27))};});
}
function complete(report){return !!report&&report.status!=='unavailable'&&G.every(p=>report.points?.some(x=>x.planet===p&&finite(x.sid)&&finite(x.speed)&&x.nature!=='undetermined'&&x.motion!=='Unknown speed'&&x.motion!=='Solar longitude unavailable'));}
function unique(rows){return [...new Map(rows.map(r=>[[r.planet,r.cellId,r.direction,r.mechanism].join('|'),r])).values()];}
function contactSummary(report,ids){
 const wanted=new Set(ids.filter(Boolean)),rows=unique(E.chartContacts(report).filter(x=>wanted.has(x.cellId)));
 return {rows,...M.summarize(rows,complete(report)&&wanted.size>0)};
}
function taraReport(report,birthInstant,offset,at){
 if(!report?.moon||report.status==='unavailable')return null;
 const base=report.moon.index, birthNadi=nadiFor(report.moon.gridStar);
 const rows=report.points.map(p=>({planet:p.planet,star:p.name,gridStar:p.gridStar,pada:p.pada,nature:p.nature,tara:tara(base,p.index),nadi:nadiFor(p.gridStar),dasha:report.dasha.filter(d=>d.lord===p.planet).map(d=>d.level)}));
 const dasha=report.dasha.map(d=>{const n=report.natalPoints.find(p=>p.planet===d.lord);return {...d,natalTara:n?tara(base,n.index):null,transitTara:rows.find(p=>p.planet===d.lord)?.tara||null};});
 const moon=rows.find(x=>x.planet==='Moon'),t=E.tithiOf(report.points.find(x=>x.planet==='Sun')?.sid,report.points.find(x=>x.planet==='Moon')?.sid);
 const nadiRows=rows.filter(x=>x.nadi?.name===birthNadi?.name), lord=rows.find(x=>x.planet===birthNadi?.lord),window=!!t&&t.number>=6&&t.number<=21;
 const geometric=E.chartContacts(report).filter(x=>x.mechanism==='Vedha'&&x.nature==='supportive');
 const aspectsOf=p=>p?geometric.filter(x=>x.planet!==p.planet&&x.cellId===cell(p.gridStar,'nakshatra')):[];
 const moonVedha=aspectsOf(moon),lordVedha=aspectsOf(lord);
 return {base:E.nakshatras27[base],rows,dasha,moon,birthNadi,nadiRows,nadiLord:lord,brightWindow:t?window:null,moonVedha,lordVedha,nadiCondition:!t||!moon||!lord||!complete(report)?'undetermined':window&&moon.nadi?.name===birthNadi.name&&lord.nadi?.name===birthNadi.name&&moon.nature==='supportive'&&lord.nature==='supportive'&&moonVedha.length>0&&lordVedha.length>0?'supportive':'conditional',years:ageYears(birthInstant,offset,base,at)};
}
function punyaSaham(natal,asc,report,mode='auto',orb=1){
 const sun=natal?.Sun?.sid,moon=natal?.Moon?.sid,lagna=asc?.sid;
 if(![sun,moon,lagna].every(finite)||!finite(orb)||orb<=0||orb>5)return {status:'unavailable'};
 const elong=mod(sun-lagna,360),near=Math.min(elong,Math.abs(elong-180),360-elong)<.01;
 const phase=mode==='day'||mode==='night'?mode:near?null:elong>180?'day':'night';
 if(!phase)return {status:'unavailable',reason:'Sun is near the geometric horizon; select day/night explicitly.'};
 const longitude=mod(lagna+(phase==='day'?moon-sun:sun-moon),360),sign=Math.floor(longitude/30),lord=LORDS[sign],n=E.nak(longitude,false);
 const lordLon=natal[lord]?.sid,lordHouse=finite(lordLon)?mod(Math.floor(lordLon/30)-Math.floor(mod(lagna,360)/30),12)+1:null;
 const dist=(a,b)=>Math.abs(mod(a-b+180,360)-180);
 const contacts=(report?.points||[]).flatMap(p=>[['Saham',longitude],['Natal Saham lord',lordLon]].flatMap(([target,value])=>finite(value)&&dist(p.sid,value)<=orb?[{planet:p.planet,nature:p.nature,target,orb:dist(p.sid,value)}]:[]));
 return {status:'calculated',phase,longitude,sign:SIGNS[sign],star:n.name,pada:n.pada,lord,lordHouse,lordInAngleTrine:lordHouse===null?null:[1,4,7,10,5,9].includes(lordHouse),orb,contacts,...M.summarize(contacts,complete(report))};
}
function muhurta(report){
 if(!report?.moon||report.status==='unavailable')return null;
 const janma=report.moon,moon=report.points.find(p=>p.planet==='Moon'),sun=report.points.find(p=>p.planet==='Sun');
 const lunarTara=moon?tara(janma.index,moon.index):null,anchors=report.anchors.filter(a=>a.cell);
 const anchorRows=report.anchors.map(a=>({anchor:a.name,label:a.label,cell:a.cell,...contactSummary(report,[a.cell])}));
 const moonRows=moon?contactSummary(report,[moon.gridCell]):null;
 // Agarwal p.54 explicitly counts Upagrahas without Abhijit. Keep independent
 // from the Rau 28-star list in the existing report.
 const upa=sun?Object.entries(E.constants.UPA).map(([n,name])=>({name,star:E.nakshatras27[mod(sun.index+Number(n)-1,27)]})):[],upaMoon=moon?upa.filter(x=>x.star===moon.name):[],upaJanma=upa.filter(x=>x.star===janma.name);
 const latta=report.points.map(p=>E.rauLatta(p,p.planet)).filter(Boolean),lattaJanma=latta.filter(x=>x.name===janma.name),lattaMoon=moon?latta.filter(x=>x.name===moon.name):[];
 const exactPada=(report.allRays||[]).filter(r=>r.frontPada?.status==='calculated'&&r.frontPada.targetIndex===janma.index&&r.frontPada.targetPada===janma.pada);
 const a=anchorRows.find(x=>x.anchor==='Janma Nakshatra'),jupiter=!!a?.rows.some(x=>x.planet==='Jupiter'&&x.nature==='supportive');
 const challenging=anchorRows.some(x=>x.count.challenging)||!!moonRows?.count.challenging||lunarTara?.grade==='challenging'||lattaJanma.length>0||lattaMoon.length>0||upaJanma.length>0||upaMoon.length>0;
 const supportive=anchorRows.some(x=>x.count.supportive)||!!moonRows?.count.supportive||lunarTara?.grade==='supportive';
 const ready=complete(report)&&anchors.length===5&&!!moon&&!!sun;
 return {grade:!ready?'undetermined':challenging&&supportive?'mixed':challenging?'challenging':supportive?'supportive':'neutral',ready,lunarTara,anchorRows,moonRows,upaMoon,upaJanma,lattaJanma,lattaMoon,exactPada,jupiter,solar:report.asta,limitation:'Conservative symbolic screening, no probabilities or guaranteed outcomes. Other activity-specific Muhurta rules are outside this check.'};
}
// Explicit user-selected sound/pada only; no ambiguous first-letter guesses.
function prasnaCandidates(akshara){
 const out=[];for(let i=0;i<27;i++)for(let p=1;p<=4;p++){
  const n=E.nak((i*4+p-.5)*360/108,false),a=E.birthSounds(n);
  if(a.akshara===akshara)out.push({key:i+':'+p,star:n.name,pada:p,sign:SIGNS[n.sign],syllable:a.syllable,swara:a.swara,cell:n.gridCell});
 }return out;
}
function prasna(report,akshara,key){
 const q=prasnaCandidates(akshara).find(x=>x.key===key);if(!q)return null;
 const sign=SIGNS.indexOf(q.sign),targets=[['Question letter',akshara],['Question vowel',q.swara],['Question star',q.cell],['Question Rashi',cell(q.sign,'rashi')]];
 const rows=targets.map(([label,id])=>({label,cell:id,...contactSummary(report,[id])}));
 const [i,p]=key.split(':').map(Number),quarter=(report.allRays||[]).filter(x=>x.frontPada?.status==='calculated'&&x.frontPada.targetIndex===i&&x.frontPada.targetPada===p);
 const summary=contactSummary(report,targets.map(x=>x[1]));if(targets.some(x=>!x[1]))summary.grade='undetermined';
 return {...q,modality:['Movable','Fixed','Dual'][sign%3],...summary,contacts:summary.rows,rows,quarter,limitation:'Horary symbolic contact reading only; not a yes/no guarantee.'};
}
// Historical symbolic assignments, not modern boundaries, national facts or forecasts.
// Explicit country matches from Agarwal pp.67–68; partial assignments remain partial.
const COUNTRY_SIGNS={
 india:[['Aries','part'],['Virgo','part'],['Libra','part'],['Capricorn','part']],
 usa:[['Gemini','listed'],['Libra','part']],uk:[['Aries','England'],['Gemini','western England'],['Cancer','Scotland']],
 germany:[['Aries','listed'],['Gemini','part']],france:[['Leo','listed'],['Gemini','part'],['Sagittarius','part']],
 china:[['Virgo','part'],['Libra','north']],japan:[['Aries','listed'],['Libra','part']],
 russia:[['Taurus','south'],['Cancer','former USSR (part)'],['Aquarius','historical Red Russia']],
 brazil:[['Virgo','listed'],['Scorpio','part']],uae:[],pakistan:[],israel:[],
 saudi_arabia:[['Sagittarius','listed']],
 iran:[['Taurus','Persia (historical)'],['Scorpio','listed']],egypt:[['Gemini','lower Egypt'],['Libra','north'],['Pisces','part']],
 australia:[['Sagittarius','listed']],canada:[['Gemini','listed'],['Virgo','part']],
 turkey:[['Virgo','listed']],bangladesh:[['Capricorn','listed']],sri_lanka:[['Pisces','listed']],afghanistan:[['Capricorn','part']],
 italy:[['Leo','listed'],['Sagittarius','part']],spain:[['Sagittarius','listed']],portugal:[['Pisces','listed']],
 ireland:[['Taurus','listed']],switzerland:[['Taurus','listed'],['Virgo','part']],
 netherlands:[['Taurus','Holland'],['Cancer','part']],belgium:[['Gemini','listed']],
 sweden:[['Scorpio','listed'],['Aquarius','part']],norway:[['Scorpio','listed']],denmark:[['Aries','listed']],
 poland:[['Aries','part'],['Taurus','part'],['Aquarius','part']],mexico:[['Capricorn','listed']],
 argentina:[['Libra','listed']],peru:[['Aries','listed']],chile:[['Taurus','listed']],
 new_zealand:[['Cancer','listed']],lebanon:[['Aries','listed']],syria:[['Aries','listed'],['Scorpio','north'],['Capricorn','part']],
 morocco:[['Scorpio','listed']],algeria:[['Scorpio','listed']],greece:[['Virgo','part'],['Capricorn','part']]
};
const CITIES=[
 ['Mumbai','Leo'],['Delhi','Taurus'],['Chennai','Aries','Scorpio'],['Pune','Virgo'],['Hyderabad','Scorpio','Sagittarius'],
 ['London','Gemini'],['New York','Cancer'],['Washington','Scorpio'],['Los Angeles','Virgo'],['Paris','Virgo'],['Moscow','Capricorn'],
 ['Tokyo','Capricorn'],['Beijing (Peking)','Sagittarius'],['Jerusalem','Virgo'],['Dubai'],['Abu Dhabi'],['Karachi']
];
const KURM=[
 ['Central India',['Krittika','Rohini','Mrigashira'],'Jaipur, Ujjain, Mathura'],
 ['East India',['Ardra','Punarvasu','Pushya'],'Patna, Puri, Varanasi'],
 ['South-east India / Delhi',['Ashlesha','Magha','Purva Phalguni'],'Delhi, Gwalior'],
 ['South India',['Uttara Phalguni','Hasta','Chitra'],'Chennai, Bengaluru, Kochi'],
 ['South-west India',['Swati','Vishakha','Anuradha'],'Mumbai, Surat, Ahmedabad'],
 ['West India',['Jyeshtha','Mula','Purva Ashadha'],'Amritsar, Jodhpur, Bhuj'],
 ['North-west India',['Uttara Ashadha','Shravana','Dhanishta'],'Srinagar, Jammu, Manali'],
 ['North India',['Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada'],'Nainital, Kedarnath'],
 ['North-east India',['Revati','Ashwini','Bharani'],'Assam, Sikkim, Arunachal']
];
function geography(report,countryKey){
 const signs=(COUNTRY_SIGNS[countryKey]||[]).map(([name,scope])=>({name,scope,...contactSummary(report,[cell(name,'rashi')])}));
 const cities=CITIES.map(([name,...s])=>({name,signs:s,...contactSummary(report,s.map(x=>cell(x,'rashi')))}));
 const regions=KURM.map(([name,stars,examples])=>({name,stars,examples,...contactSummary(report,stars.map(x=>cell(x,'nakshatra')))}));
 return {signs,cities,regions};
}
const CIVIC=[
 ['Government and administration',[1,10,11],['Sun','Saturn','Jupiter']],
 ['Public finance and economy',[2,5,11,12],['Jupiter','Venus','Mercury','Saturn']],
 ['Infrastructure and property',[4,10,11],['Mars','Saturn','Venus']],
 ['Transport and communication',[3,9],['Mercury','Moon']],
 ['Education and innovation',[5,9],['Mercury','Jupiter']],
 ['Diplomacy and institutions',[7,9,11],['Venus','Jupiter','Mercury']],
 ['Employment and public services',[6,10],['Saturn','Mercury','Sun']],
 ['Community and social conditions',[1,4,5],['Moon','Venus']]
];
const PERSONAL=[
 ['Career and promotion',[2,6,10,11],['Sun','Saturn','Mercury','Jupiter']],
 ['Business and contracts',[2,3,7,10,11],['Mercury','Jupiter','Venus','Saturn']],
 ['Staff, recruitment and work routines',[3,6,10,11],['Mercury','Saturn','Sun']],
 ['Income and savings',[2,11],['Jupiter','Venus','Mercury']],
 ['Property, office and vehicles',[4,10,11],['Mars','Saturn','Venus']],
 ['Family and relationships',[2,4,5,7],['Moon','Venus','Jupiter']],
 ['Learning and mentors',[5,9,11],['Mercury','Jupiter']],
 ['Travel and relocation',[3,9,12],['Moon','Mercury','Jupiter']],
 ['Personal stability and routines',[1,4,6],['Moon','Sun','Saturn']]
];
function personal(report){return themes(report,PERSONAL);}
function civic(report){return themes(report,CIVIC);}
function themes(report,definitions){
 const valid=complete(report);
 return definitions.map(([name,houses,planets])=>{
  // Existing engine evidence is indexed by natal/transit graha relationships;
  // no arbitrary probability scale or outcome forecast.
  const rows=(report?.evidence||[]).filter(x=>x.mechanism==='Vedha'&&(x.houses||[]).some(h=>houses.includes(h))&&planets.includes(x.planet));
  const uniqueRows=[...new Map(rows.map(x=>[x.planet+'|'+x.cellId,x])).values()];
  return {name,houses,planets,rows:uniqueRows,active:report?.dasha?.some(x=>x.level==='MD')?uniqueRows.filter(x=>x.dasha==='active').length:'—',...M.summarize(uniqueRows,valid)};
 });
}
const AGARWAL_COMMODITY={
 Gold:{stars:['Krittika','Pushya','Chitra','Dhanishta'],signs:['Aries','Leo','Capricorn'],lords:['Sun','Mars','Jupiter']},
 Silver:{stars:['Krittika','Pushya','Purva Phalguni','Dhanishta'],signs:['Cancer'],lords:['Moon','Jupiter','Venus']},
 Copper:{stars:['Uttara Ashadha'],signs:['Aries','Capricorn'],lords:['Sun','Mars','Mercury','Venus','Saturn']},
 Steel:{stars:['Uttara Ashadha'],signs:[],lords:['Mars','Saturn']},
 Wheat:{stars:['Bharani','Ashlesha','Vishakha'],signs:['Aries','Taurus','Virgo','Libra'],lords:['Moon','Mercury','Venus']},
 Cotton:{stars:['Punarvasu','Mula'],signs:['Aries','Taurus','Gemini','Libra'],lords:['Sun','Mercury','Venus']},
 Rice:{stars:['Ashwini','Bharani','Krittika','Pushya','Ashlesha','Uttara Phalguni','Vishakha','Anuradha'],signs:['Aries','Taurus','Leo','Virgo','Libra'],lords:['Sun','Moon','Mars','Venus']},
 Sugar:{stars:['Shravana','Uttara Bhadrapada'],signs:['Aries','Taurus','Leo','Virgo','Scorpio'],lords:['Mercury','Venus']},
 Cement:{stars:[],signs:[],lords:['Saturn']},
 Coal:{stars:[],signs:['Capricorn','Aquarius'],lords:['Saturn']}
};
function commodities(report){
 return Object.entries(AGARWAL_COMMODITY).map(([name,x])=>({name,...x,starContacts:contactSummary(report,x.stars.map(s=>cell(s,'nakshatra'))),signContacts:contactSummary(report,x.signs.map(s=>cell(s,'rashi'))),grahas:(report?.points||[]).filter(p=>x.lords.includes(p.planet)).map(p=>({planet:p.planet,nature:p.nature,star:p.gridStar}))}));
}
root.SBC_EXTENDED=Object.freeze({tara,nadiFor,ageYears,taraReport,punyaSaham,muhurta,prasnaCandidates,prasna,complete,contactSummary,geography,civic,personal,commodities,constants:{TARA,NADI,COUNTRY_SIGNS,CITIES,KURM,AGARWAL_COMMODITY}});
})(typeof window!=='undefined'?window:globalThis);
