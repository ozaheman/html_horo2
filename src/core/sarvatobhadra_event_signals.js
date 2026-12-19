/* Agent 28 — transparent traditional event-theme signals, not event probabilities. */
(function(root){
'use strict';
const E=root.SARVATOBHADRA_ENGINE,F=root.SBC_MUHURTA_FINDER,U=root.SBC_MUHURTA_RULES,X=root.SBC_EXTENDED;
const SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'],LORDS=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const MOD=(a,b)=>(a%b+b)%b,valid=Number.isFinite,sign=s=>valid(s)?Math.floor(MOD(s,360)/30):null;
const distinct=a=>[...new Set(a)],cell=(label,type)=>E.cells.find(c=>c.label===label&&c.type===type)?.id||null;
const A={Jupiter:[1,5,7,9],Saturn:[1,3,7,10],Mars:[1,4,7,8],Sun:[1,7],Moon:[1,7],Mercury:[1,7],Venus:[1,7],Rahu:[1],Ketu:[1]};
const EVENTS=[
 ['receivables','Finance','Invoices / receivables / payment follow-up',[2,6,11],['Mercury','Jupiter','Venus']],
 ['staff','Business','Recruitment / staff / service contracts',[6,10,11],['Mercury','Saturn','Sun']],
 ['authority','Business','Authority meetings / approvals / tenders',[10,6,11],['Sun','Jupiter','Mercury']],
 ['contracts','Business','Proposals / agreements / partnership discussions',[7,10,11],['Mercury','Venus','Jupiter']],
 ['business','Business','Business development / project launch',[7,10,11],['Sun','Mercury','Jupiter']],
 ['asset','Finance','Office assets / vehicle / sale paperwork',[2,4,11],['Venus','Mercury']],
 ['loan','Finance','Funding / loan paperwork / cash-flow planning',[2,6,8,11],['Jupiter','Mercury','Saturn']],
 ['property','Property','Property / home / office arrangements',[4],['Mars','Venus']],
 ['construction','Property','Construction / interiors / renovation / demolition planning',[4,10],['Mars','Venus','Saturn']],
 ['career','Career','Career / professional duties / new responsibilities',[10,6],['Sun','Saturn','Mercury']],
 ['relationship','Relationships','Marriage / engagement / partnership matters',[7,4],['Venus','Jupiter','Moon']],
 ['family','Relationships','Family / home / celebrations / pooja',[2,4,5],['Moon','Venus','Jupiter']],
 ['travel','Travel','Business travel / short journeys',[3,9,12],['Mercury','Moon','Jupiter']],
 ['pilgrimage','Travel','Pilgrimage / holiday / foreign tour',[9,12],['Jupiter','Moon','Venus']],
 ['closure','Caution','Agreement review / concluding commitments / administrative disputes',[6,8,12],['Mars','Saturn','Mercury']],
 ['routine','Caution','Routine / workload / personal administration',[1,6,8],['Sun','Moon','Saturn']]
].map(([id,area,label,houses,karakas])=>({id,area,label,houses,karakas}));
function aspectSigns(planet,lon){
 const s=sign(lon);return s===null?[]:(A[planet]||[1]).map(n=>MOD(s+n-1,12));
}
function evaluate({report,ctx,at,nameKey='',motion='requested'}={}){
 if(!report?.moon||!valid(ctx?.asc?.sid)||!valid(ctx?.natal?.Moon?.sid)||!Array.isArray(report?.anchors)||!Array.isArray(report?.points)||!valid(at))return {status:'unknown',at,events:[],reason:'Complete natal and transit chart required.'};
 const natal=ctx.natal||{},asc=sign(ctx.asc.sid),by=new Map(report.points.map(p=>[p.planet,p])),working=F.motionReport(report,motion),nature=U.planetaryNature(working),rows=U.vedhaRows(working,nature),ready=report.points.length===9&&Object.keys(natal).length>=9&&LORDS.every(l=>valid(natal[l]?.sid))&&nature.ready&&working.points.every(p=>working.allRays.some(r=>r.planet===p.planet));
 const h=s=>s===null?null:MOD(s-asc,12)+1;
 const hs=n=>MOD(asc+n-1,12),hsLord=n=>LORDS[hs(n)];
 const influence=(planet,n)=>{
  const s=aspectSigns(planet,by.get(planet)?.sid),lord=hsLord(n),lordSign=sign(natal[lord]?.sid);
  return {house:s.includes(hs(n)),lord:lordSign!==null&&s.includes(lordSign),lordName:lord};
 };
 const contacts=ids=>[...new Map(rows.filter(q=>ids.has(q.cellId)).map(q=>[q.planet+'|'+q.cellId,q])).values()];
 const chartMoon=E.nak(ctx.natal.Moon?.sid,false),moon=by.get('Moon'),tara=moon&&chartMoon?X.tara(chartMoon.index,E.nak(moon.sid,false).index):null;
 const ascNak=E.nak(ctx.asc.sid,true),selectedName=F.resolveName(report,nameKey?'manual':'birth',nameKey);
 const baseAnchors=[...report.anchors.filter(a=>a.name!=='Akshara'&&a.name!=='Swara'),{name:'Lagna Nakshatra',cell:cell(ascNak?.gridStar,'nakshatra'),label:ascNak?.gridStar},{name:'Name Nakshatra',cell:selectedName?.cell,label:selectedName?.star},{name:'Name consonant',cell:selectedName?.akshara,label:selectedName?.syllable},{name:'Name vowel',cell:selectedName?.swara,label:selectedName?.syllable}].filter(a=>a.cell);
 const anchors=baseAnchors.map(a=>({...a,hits:contacts(new Set([a.cell])),occupants:working.points.filter(p=>p.gridCell===a.cell).map(p=>({planet:p.planet,nature:nature.by[p.planet]?.grade}))}));
 const personalSources=anchors.flatMap(a=>[...a.hits,...a.occupants]),personalBen=distinct(personalSources.filter(q=>q.nature==='supportive').map(q=>q.planet)),personalMal=distinct(personalSources.filter(q=>q.nature==='challenging').map(q=>q.planet));
 const personal={ben:personalBen,mal:personalMal,grade:!ready?'undetermined':personalBen.length&&personalMal.length?'mixed':personalMal.length?'challenging':personalBen.length?'supportive':'neutral'};
 const sensitive=[16,23].map(offset=>{const star=E.nakshatras27[MOD(chartMoon.index+offset-1,27)],id=cell(star,'nakshatra');return {offset,star,hits:contacts(new Set([id])),latta:working.points.map(p=>E.rauLatta(p,p.planet)).filter(x=>x?.name===star)};});
 const allHouses=Array.from({length:12},(_,i)=>{const n=i+1,j=influence('Jupiter',n),s=influence('Saturn',n);return {house:n,sign:SIGNS[hs(n)],lord:hsLord(n),jupiter:j,saturn:s,double:(j.house||j.lord)&&(s.house||s.lord)};});
 const dasha=report.dasha||[],transit=working.points.map(p=>({planet:p.planet,sid:p.sid,sign:SIGNS[sign(p.sid)],house:h(sign(p.sid)),moonHouse:chartMoon?MOD(sign(p.sid)-chartMoon.sign,12)+1:null,star:p.gridStar,pada:p.pada,motion:p.motion,nature:nature.by[p.planet]?.grade}));
 const events=EVENTS.map(def=>{
  const houses=allHouses.filter(q=>def.houses.includes(q.house)),lords=distinct(houses.map(q=>q.lord)),dashaMatches=dasha.filter(d=>lords.includes(d.lord)||def.karakas.includes(d.lord));
  const targets=houses.flatMap(q=>[{label:'Natal H'+q.house+' '+q.sign,id:cell(q.sign,'rashi')},{label:'Natal '+q.lord+' star',id:cell(E.nak(natal[q.lord]?.sid,true)?.gridStar,'nakshatra')}]).filter(q=>q.id);
  const targetContacts=targets.map(t=>({...t,hits:contacts(new Set([t.id]))})),hit=contacts(new Set(targets.map(t=>t.id)));
  const ben=distinct(hit.filter(q=>q.nature==='supportive').map(q=>q.planet)),mal=distinct(hit.filter(q=>q.nature==='challenging').map(q=>q.planet));
  const shared=houses.filter(q=>q.double).map(q=>q.house),jup=houses.filter(q=>q.jupiter.house||q.jupiter.lord).map(q=>q.house),sat=houses.filter(q=>q.saturn.house||q.saturn.lord).map(q=>q.house);
  const fast=distinct(['Sun','Moon',...def.karakas.filter(p=>['Mars','Mercury','Venus'].includes(p))]).flatMap(p=>{const q=houses.filter(x=>{const a=influence(p,x.house);return a.house||a.lord;}).map(x=>x.house);return q.length?[{planet:p,houses:q}]:[];});
  const karaka=def.karakas.filter(p=>hit.some(q=>q.planet===p));
  const grade=!ready?'undetermined':ben.length&&mal.length?'mixed':mal.length?'challenging':ben.length?'supportive':'neutral';
  // Count distinct descriptive checks (some overlap): slow contact, double-transit overlap, Dasha, house Vedha, fast trigger, karaka Vedha.
  const layers=[{label:'Slow Jupiter/Saturn contact',present:!!(jup.length||sat.length)},{label:'Double transit same house/lord',present:shared.length>0},{label:'Dasha lord / karaka match',present:dashaMatches.length>0},{label:'House / lord SBC Vedha',present:hit.length>0},{label:'Fast planet / Moon trigger',present:fast.length>0},{label:'Karaka Vedha',present:karaka.length>0}];
  const rank=layers.filter(x=>x.present).length;
  return {...def,lords,jup,sat,shared,dashaMatches,fast,karaka,ben,mal,grade,rank,layers,targetContacts};
 }).sort((a,b)=>b.rank-a.rank||b.shared.length-a.shared.length||b.dashaMatches.length-a.dashaMatches.length||a.id.localeCompare(b.id));
 return {status:ready?'calculated':'partial',at,asc:SIGNS[asc],janma:chartMoon?.name,moonSign:SIGNS[chartMoon.sign],name:selectedName?.syllable,nameStar:selectedName?.star,moon:moon?.gridStar,tara,transit,dasha,anchors,personal,sensitive,houses:allHouses,events,limitation:'Signal matches are traditional symbolic observations, not probabilities, diagnoses, legal outcomes or financial forecasts. Check practical evidence independently.'};
}
root.SBC_EVENT_SIGNALS=Object.freeze({EVENTS,aspectSigns,evaluate});
})(typeof window!=='undefined'?window:globalThis);
