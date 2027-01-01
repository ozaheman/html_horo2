/* Agent 25 — event/date SBC election finder, separate source profile.
   Traditional symbolic constraints, not evidence of success, safety, or financial return. */
(function(root){
'use strict';
const E=root.SARVATOBHADRA_ENGINE,X=root.SBC_EXTENDED,U=root.SBC_MUHURTA_RULES;
const G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const EXALT={Sun:0,Moon:1,Mars:9,Mercury:5,Jupiter:3,Venus:11,Saturn:6};
const SENSITIVE={1:'Janma',10:'Karma',16:'Sanghatika',18:'Samudayika',23:'Vainashika',25:'Manas'};
const EVENTS={marriage:'Marriage / wedding',business:'Business launch',travel:'Travel departure',medical:'Medical procedure · astronomy only',trade:'Commercial activity',job:'Joining work',house:'House / office entry',loan:'Agreement / loan',sale:'Buying / selling (symbolic)',general:'Other event'};
const COMPARE=['marriage','business','travel','medical'];
// Agent 27: explicit whole-sign activity taxonomy and configurable symbolic house overlay.
// Activity association is a user-editable design convention, not an exhaustive classical election text.
const LORDS=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const HOUSE_GROUPS=[
 {house:1,title:'Self / personal initiatives',activities:[['h1_start','Personal initiative','general']]},
 {house:2,title:'Family / resources',activities:[['h2_family','Family event','general'],['h2_accounts','Household accounts / records','general']]},
 {house:3,title:'Communication / short journeys',activities:[['h3_communication','Communication / document signing','general'],['h3_business_meeting','Business meeting / client briefing','general'],['h3_tender','Tender / fee proposal submission','general'],['h3_travel','Short journey','travel']]},
 {house:4,title:'Property / home / vehicle',activities:[['h4_property','Property / home entry','house'],['h4_vehicle','Vehicle-related activity','general']]},
 {house:5,title:'Learning / creativity',activities:[['h5_education','Education / creative project','general']]},
 {house:6,title:'Service / routine work',activities:[['h6_service','Service / routine employment','job'],['h6_medical','Medical procedure · observation only','medical']]},
 {house:7,title:'Business / marriage / partnership',activities:[['h7_business','Business launch','business'],['h7_marriage','Marriage / wedding','marriage'],['h7_partnership','Partnership formation','business'],['h7_contract_sign','Business contract signing','business']]},
 {house:8,title:'Research / documents',activities:[['h8_research','Research / investigation','general'],['h8_documents','Legacy documentation','general']]},
 {house:9,title:'Higher education / long journeys',activities:[['h9_study','Higher education','general'],['h9_travel','Long journey','travel']]},
 {house:10,title:'Career / profession',activities:[['h10_career','Career / joining a job','job'],['h10_work','Professional project launch','general'],['h10_commence','Commercial commencement / mobilisation','business']]},
 {house:11,title:'Associations / networks',activities:[['h11_network','Networking / association','general']]},
 {house:12,title:'Retreat / foreign travel',activities:[['h12_retreat','Retreat / contemplation','general'],['h12_travel','Foreign journey','travel']]}
];
const HOUSE_ACTIVITIES=Object.freeze(Object.fromEntries(HOUSE_GROUPS.flatMap(g=>g.activities.map(([id,label,base])=>[id,Object.freeze({id,label,base,house:g.house,title:g.title})]))));
const eventLabel=e=>HOUSE_ACTIVITIES[e]?'H'+HOUSE_ACTIVITIES[e].house+' · '+HOUSE_ACTIVITIES[e].label:EVENTS[e]||e;

// Same table as bundled muhurta_panchanga.js; that optional module is not
// eagerly loaded by this application's index. No new script side effects.
const TRAVEL_BAN=['west','east','north','north','south','west','east'],TRAVEL_LIFT=[15,8,12,12,22,15,8];
const mod=(a,b)=>(a%b+b)%b,finite=Number.isFinite,cell=(label,type)=>E.cells.find(c=>c.label===label&&c.type===type)?.id||null;
const uniq=a=>[...new Set(a)],short=a=>uniq(a).join(', ')||'—';
function sounds(){
 return E.nakshatras27.flatMap((star,index)=>[1,2,3,4].map(pada=>{
  const n=E.nak((index*4+pada-.5)*360/108,false),s=E.birthSounds(n);
  return {key:index+':'+pada,index,pada,star,rashi:SIGNS[n.sign],cell:cell(star,'nakshatra'),syllable:s.syllable,swara:s.swara,akshara:s.akshara};
 }));
}
const candidates=sounds(),namesByKey=new Map(candidates.map(x=>[x.key,x]));
function nameMatches(value){
 const s=String(value||'').trim().normalize('NFC').toLowerCase(),v=s==='हे'?'he':s;
 return candidates.filter(x=>x.syllable?.normalize('NFC').toLowerCase()===v);
}
function resolveName(report,basis='birth',key=''){
 if(basis==='manual')return namesByKey.get(key)||null;
 if(basis!=='birth')return null;
 return report?.moon&&report.moon.gridStar===report.moon.name?namesByKey.get(report.moon.index+':'+report.moon.pada)||null:null;
}
function motionReport(report,mode='requested'){
 if(mode==='main')return report;
 const points=report.points.map(p=>{
  let dirs=[],motion;
  if(['Sun','Moon'].includes(p.planet)){dirs=['Front'];motion='Forward · luminary';}
  else if(['Rahu','Ketu'].includes(p.planet)){dirs=['Dakshina'];motion='Right · node convention';}
  else if(!finite(p.speed)){motion='Unknown speed';}
  else if(p.speed<0){dirs=['Dakshina'];motion='Retrograde';}
  else if(p.speed>E.constants.RAU_SPEED[p.planet]){dirs=['Vama'];motion='Fast (Rau cutoff)';}
  else{dirs=['Front'];motion=p.speed===0?'Stationary (front convention)':'Direct';}
  return {...p,motion,dirs};
 });
 const allRays=points.flatMap(p=>p.dirs.flatMap(direction=>{
  const path=E.rays(p.gridCell,direction);return path.length?[{planet:p.planet,direction,from:p.gridCell,path:path.map(c=>c.id),nature:p.nature,frontPada:direction==='Front'?E.frontPada(p,report.convention?.abhijit!==false):null}]:[];
 }));
 return {...report,points,allRays,specialContacts:[]};
}
function strength(p,nature){
 if(nature!=='challenging'||!p)return 1;
 if(EXALT[p.planet]!==undefined&&Math.floor(mod(p.sid,360)/30)===EXALT[p.planet])return 3;
 if(finite(p.speed)&&p.speed<0)return 2;
 return 1;
}
function solarFor(at,place,provider){
 const local=new Date(at+place.offset*3600000);
 return provider({getFullYear:()=>local.getUTCFullYear(),getMonth:()=>local.getUTCMonth(),getDate:()=>local.getUTCDate()},place.lat,place.lon,place.offset);
}
function timePoints(at,place,ascAt,{cache,sunriseProvider=root.PANCHANG_ENGINE?.getSunriseSunset?.bind(root.PANCHANG_ENGINE),mandi='phaladeepika'}={}){
 if(!finite(at)||!U.validPlace(place)||typeof ascAt!=='function'||typeof sunriseProvider!=='function')return {status:'unknown',points:[],reason:'Event location/ascendant or solar provider unavailable'};
 const get=d=>{const key=U.localInput(d,place.offset).slice(0,10)+'|'+place.lat+'|'+place.lon+'|'+place.offset;if(cache?.has(key))return cache.get(key);const r=solarFor(d,place,sunriseProvider);cache?.set(key,r);return r;};
 const today=get(at),rise=+today?.sunrise,set=+today?.sunset;
 if(!today?.sunrise||!today?.sunset||!finite(rise)||!finite(set))return {status:'unknown',points:[],reason:'Sunrise/sunset unavailable'};
 const weekday=new Date(at+place.offset*3600000).getUTCDay(),day=at>=rise&&at<set;
 let start=rise,end=set,w=weekday;
 if(at<rise){const prior=get(at-86400000);start=prior?.sunset?+prior.sunset:NaN;end=rise;w=mod(w-1,7);}
 else if(at>=set){const next=get(at+86400000);start=set;end=next?.sunrise?+next.sunrise:NaN;}
 if(!finite(start)||!finite(end)||end<=start)return {status:'unknown',points:[],reason:'Invalid sunrise/night interval'};
 const cacheKey='up|'+start+'|'+end+'|'+place.lat+'|'+place.lon+'|'+place.offset+'|'+mandi;
 if(cache?.has(cacheKey))return cache.get(cacheKey);
 const part=mod(6-(day?w:mod(w+4,7)),7),span=(end-start)/8,gulika=start+part*span,mid=gulika+span/2;
 const ghati=root.UPAGRAHA_ENGINE?.phaladeepikaMandiGhati(w,day),ph=finite(ghati)?start+(ghati/30)*(end-start):null;
 const points=[['Gulika',gulika,'Saturn eighth start',true],['Mandi (midpoint)',mid,'Saturn eighth midpoint',mandi==='midpoint'],['Mandi (Phaladeepika)',ph,'Scaled ghati table',mandi==='phaladeepika']].map(([name,t,method,selected])=>{
  const a=finite(t)?ascAt(t):null,n=finite(a?.sid)?E.nak(a.sid,true):null;
  return {name,at:t,method,selected,sid:n?.sid??null,star:n?.gridStar||null,ordinary:n?.name||null,pada:n?.pada??null};
 });
 const r={status:points.filter(x=>x.selected).every(x=>x.star)?'calculated':'unknown',points,day,weekday:w,start,end,reason:'Event-local day/night segments; selected Mandi convention is separate from Gulika.'};cache?.set(cacheKey,r);return r;
}
function assess({report,at,place,asc,ascAt,event='business',motion='requested',nameBasis='birth',nameKey='',janmaBasis='profile',janmaIndex,solarCycle=27,mandi='phaladeepika',direction='unspecified',cache,sunriseProvider,...switches}={}){
 if(!report?.moon||!U.validPlace(place)||!finite(at))return {status:'unknown',reason:'Select a valid profile, event location and time.',at,event,checks:[]};
 const moon=report.points?.find(p=>p.planet==='Moon'),sun=report.points?.find(p=>p.planet==='Sun');
 if(!finite(moon?.sid)||!finite(sun?.sid))return {status:'unknown',reason:'Sun/Moon data unavailable.',at,event,checks:[]};
 const medical=event==='medical';
 const working=motionReport(report,motion),base=U.evaluate({report:working,at,place,asc,activity:medical?'general':event,cycle:28,sunriseProvider,...switches});
 if(!base.moon)return {...base,event,checks:[]};
 if(medical)return {status:'observation',event,at,place,medical:true,panchanga:base.panchanga,moon:base.moon,ascSign:base.ascSign,points:working.points,checks:[],reason:'Astronomical observations only. Medical procedures must be scheduled according to clinical urgency, clinician advice and practical constraints; no astrology-based timing verdict.'};
 const janma=janmaBasis==='profile'?report.moon.index:janmaBasis==='manual'&&Number.isInteger(janmaIndex)&&janmaIndex>=0&&janmaIndex<27?janmaIndex:null;
 const name=resolveName(report,nameBasis,nameKey),janmaStar=janma===null?null:E.nakshatras27[janma],janmaGrid=janmaBasis==='profile'?report.moon.gridStar:janmaStar;
 const nature=U.planetaryNature(working),by=new Map(working.points.map(p=>[p.planet,p]));
 const rows=U.vedhaRows(working,nature).map(r=>({...r,weight:strength(by.get(r.planet),r.nature)}));
 const target=(role,value,id,extras=[])=>{
  const hits=[...new Map([...rows.filter(r=>id&&r.cellId===id),...extras.map(r=>({...r,weight:strength(by.get(r.planet),r.nature)}))].map(r=>[r.planet+'|'+r.cellId+'|'+r.direction,r])).values()];
  const mal=hits.filter(r=>r.nature==='challenging'),ben=hits.filter(r=>r.nature==='supportive');
  return {role,value,cell:id,hits,malefics:uniq(mal.map(h=>h.planet)),benefics:uniq(ben.map(h=>h.planet)),status:mal.length?'blocked':!id||!base.ready||hits.some(h=>h.nature==='undetermined')?'unknown':'clear'};
 };
 const tithi=base.panchanga.tithi,vara=base.panchanga.vara;
 const varaGroup=vara?['Nanda','Bhadra','Nanda','Bhadra','Jaya','Rikta','Purna'][vara.index]:null;
 const pillars=[target('Event Nakshatra',base.moon.name,cell(moon.gridStar,'nakshatra')),target('Event Tithi',tithi.paksha+' '+tithi.withinPaksha+' · '+tithi.group,tithi.cell),target('Event Vara',vara?vara.name+' · '+varaGroup:'Unavailable',cell(varaGroup,'tithi')),target('Event Rashi',base.moon.rashi,cell(base.moon.rashi,'rashi')),target('Event Navamsa',base.moon.navamsa,cell(base.moon.navamsa,'rashi'),base.exact),target('Birth Janma Nakshatra',janmaGrid||'Not specified',cell(janmaGrid,'nakshatra')),target('Name Nakshatra',name?name.star+' P'+name.pada:'Not confirmed',name?.cell),target('Name Rashi (mapped)',name?.rashi||'Unmapped',cell(name?.rashi,'rashi')),target('Name consonant',name?.akshara?E.cells.find(c=>c.id===name.akshara)?.referenceLabel:'Unmapped',name?.akshara),target('Name vowel',name?.swara?E.cells.find(c=>c.id===name.swara)?.referenceLabel:'Unmapped',name?.swara)];
 const sensitive=Object.entries(SENSITIVE).map(([n,label])=>{const star=janma===null?null:E.nakshatras27[mod(janma+Number(n)-1,27)];return {...target(label+' ('+n+')',star||'Janma unknown',cell(star,'nakshatra')),offset:Number(n)};});
 const ordinary=E.nak(moon.sid,false),quarterTargets=[{role:'Event Moon pada',target:{...ordinary,gridStar:moon.gridStar}},{role:'Birth Janma pada',target:janmaBasis==='profile'?report.moon:null},{role:'Verified name pada',target:name?{index:name.index,name:name.star,pada:name.pada,gridStar:name.star}:null},{role:'88th birth pada',target:janmaBasis==='profile'?E.pada88(report.moon):null}].map(x=>({role:x.role,...E.padaAudit(working,x.target,nature.by)})),tara=janma===null?null:X.tara(janma,ordinary.index),nameTara=name?X.tara(name.index,ordinary.index):null;
 const excludedTara=t=>t&&[0,2,4,6].includes((t.count-1)%9);
 const watched=[{role:'Event Moon',star:base.moon.name,ordinary:ordinary.name},...(janmaStar?[{role:'Janma',star:janmaGrid,ordinary:janmaStar}]:[]),...(name?[{role:'Name',star:name.star,ordinary:name.star}]:[])];
 const hitRoles=(star,ordinaryStar=star)=>watched.filter(w=>w.star===star||w.ordinary===ordinaryStar).map(w=>w.role);
 const latta=working.points.map(p=>E.rauLatta(p,p.planet)).filter(Boolean).map(p=>({...p,targets:watched.filter(w=>w.ordinary===p.name).map(w=>w.role)}));
 const naks=solarCycle===28?E.nakshatras28:E.nakshatras27,sunIndex=naks.indexOf(solarCycle===28?sun.gridStar:sun.name);
 const solar=sunIndex<0?[]:Object.entries(E.constants.UPA).map(([n,label])=>{const star=naks[mod(sunIndex+Number(n)-1,naks.length)];return {name:label,offset:Number(n),star,targets:watched.filter(w=>(solarCycle===28?w.star:w.ordinary)===star).map(w=>w.role)};});
 const timedBase=timePoints(at,place,ascAt,{cache,sunriseProvider,mandi});const timed={...timedBase,points:timedBase.points.map(x=>({...x,targets:x.star?hitRoles(x.star,x.ordinary):[]}))};
 const checks=[];const add=(group,label,status,evidence)=>checks.push({group,label,status,evidence});
 for(const c of pillars)add('Protected pillars',c.role,c.status,c.value+' · adverse: '+short(c.malefics)+' · supportive: '+short(c.benefics));
 for(const q of quarterTargets){const status=q.role==='88th birth pada'?q.status==='blocked'?'conditional':q.status==='unknown'?'note':'clear':q.status==='unknown'?'conditional':q.status;
  add('Pada Vedha',q.role,status,(q.targetStar||'Unspecified')+' P'+(q.targetPada??'—')+' · exact: '+short(q.exact.map(x=>x.planet+' '+x.nature))+' · other quarters: '+short(q.otherQuarter.map(x=>x.planet+' P'+x.targetPada))+' · unresolved star-only: '+short(q.starOnly.map(x=>x.planet+' '+x.direction))+' · '+q.coverage);}

 // Use six specified offsets (27 ordinary count from Janma), not a reversed count or 28-star variant.
 for(const c of sensitive)add('Sensitive stars',c.role,c.status,c.value+' · adverse: '+short(c.malefics)+' · supportive: '+short(c.benefics));
 add('Tara','Birth → event Moon',!tara?'unknown':excludedTara(tara)?'blocked':'clear',tara?tara.name+' · count '+tara.count:'Confirmed birth Nakshatra required');
 if(nameTara)add('Tara','Name → event Moon (secondary, not Janma)',excludedTara(nameTara)?(nameBasis==='manual'?'blocked':'conditional'):'clear',nameTara.name+' · count '+nameTara.count);
 const lhit=latta.filter(x=>x.targets.length),shit=solar.filter(x=>x.targets.length),thit=timed.points.filter(x=>x.selected&&x.targets.length);
 add('Latta','Directional graha Latta (27 stars)',lhit.length?'blocked':latta.length===9?'clear':'unknown',short(lhit.map(x=>x.planet+' → '+x.name+' ('+x.targets.join('/')+')')));
 add('Upagraha','Solar sensitive offsets ('+solarCycle+' stars)',shit.length?'blocked':solar.length===8?'clear':'unknown',short(shit.map(x=>x.name+' → '+x.star+' ('+x.targets.join('/')+')')));
 add('Upagraha','Event Gulika and selected Mandi star occupancy',thit.length?'blocked':timed.status==='calculated'?'clear':'unknown',thit.length?short(thit.map(x=>x.name+' → '+x.star+' ('+x.targets.join('/')+')')):timed.reason);
 for(const r of base.rules)if(r.group!=='SBC'&&r.group!=='Pada Vedha'&&r.label!=='Birth-relative Navatara exclusion')add(r.group,r.label,r.status,r.evidence);
 const exclusion=base.rules.find(r=>r.label==='Current Moon star excluded');if(exclusion)add('SBC','Akrant / Bhukta / Bhogya & adverse star Vedha',exclusion.status,exclusion.evidence);
 if(event==='marriage'){
  add('Marriage','Bharani exclusion (supplied example)',base.moon.name==='Bharani'?'blocked':'clear',base.moon.name);
  add('Marriage','Waxing Moon preference (supplied example)',base.phase==='Waxing'?'clear':'conditional',base.phase+'; symbolic preference only');
 }else if(event==='travel'){
  add('Travel','Bharani exclusion (supplied example)',base.moon.name==='Bharani'?'blocked':'clear',base.moon.name);
  add('Travel','Ashwini preference for short travel (supplied example)',base.moon.name==='Ashwini'?'clear':'note',base.moon.name+'; not a safety finding');
  const ban=TRAVEL_BAN[vara?.index],lift=TRAVEL_LIFT[vara?.index];
  let since=vara?(at-vara.sunrise)/60000:null;
  // Before today's sunrise, use the previous day's sunrise for the prior Vedic day.
  if(vara?.beforeSunrise&&typeof (sunriseProvider||root.PANCHANG_ENGINE?.getSunriseSunset)==='function'){
   const prev=solarFor(at-86400000,place,sunriseProvider||root.PANCHANG_ENGINE.getSunriseSunset.bind(root.PANCHANG_ENGINE));since=prev?.sunrise?(at-(+prev.sunrise))/60000:null;
  }
  const known=ban&&finite(since)&&finite(lift)&&['north','east','south','west'].includes(direction);
  add('Travel','Traditional Dishashoola direction (local table)',!known?'conditional':direction===ban&&since<lift*24?'blocked':'clear',ban?ban+' · selected '+direction+' · '+lift+' ghati after sunrise (24 min/ghati working convention)':'Direction rule unavailable; no route or safety advice');
 }
 const protectedCells=new Set([...pillars,...sensitive].map(x=>x.cell).filter(Boolean));
 // Dedupe the same graha / target cell across roles and paths; exact front quarter remains explicit evidence.
 const intensity=[...new Map([...pillars,...sensitive].flatMap(x=>x.hits).map(h=>[h.planet+'|'+h.cellId,h])).values()];
 const adverse=intensity.filter(h=>h.nature==='challenging').reduce((s,h)=>s+h.weight,0),support=intensity.filter(h=>h.nature==='supportive').length;
 const blocked=checks.filter(x=>x.status==='blocked'),unknown=checks.filter(x=>x.status==='unknown'),conditional=checks.filter(x=>x.status==='conditional');
 const status=blocked.length?'blocked':unknown.length||!base.ready?'unknown':conditional.length?'conditional':'clear';
 return {status,event,at,place,base,panchanga:base.panchanga,moon:base.moon,ascSign:base.ascSign,janmaStar,janmaGrid,name,tara,nameTara,pillars,quarterTargets,sensitive,latta,solar,timed,checks,blocked,unknown,conditional,intensity:{adverse,support,unique:intensity.length},motion,solarCycle,points:working.points,protectedCells:[...protectedCells],reason:'Traditional rule screen only; no listed veto means no implemented veto was detected, not guaranteed outcome.'};
}

// Calculate house-specific contacts from already computed SBC rows. Birth and event
// Ascendants are separate. Dasha matches are contextual activation, not proof of success.
function houseOverlay(r,activity,natalAsc,report){
 const a=HOUSE_ACTIVITIES[activity];if(!a)throw Error('Unknown house activity');
 if(a.base==='medical')return {...r,event:activity,houseActivity:a,medical:true};
 const house=a.house,na=finite(natalAsc?.sid)?Math.floor(mod(natalAsc.sid,360)/30):null,ea=SIGNS.indexOf(r.ascSign);
 const nat=na===null?null:mod(na+house-1,12),evt=ea<0?null:mod(ea+house-1,12);
 const extra=[],add=(label,status,evidence)=>extra.push({group:'House H'+house,label,status,evidence});
 const hits=(label,sign)=>{
  const id=sign===null?null:cell(SIGNS[sign],'rashi');
  const rows=(r.base?.rows||[]).filter(q=>id&&q.cellId===id);
  const adverse=uniq(rows.filter(q=>q.nature==='challenging').map(q=>q.planet)),support=uniq(rows.filter(q=>q.nature==='supportive').map(q=>q.planet));
  const status=adverse.length?'blocked':!id||!r.base?.ready||rows.some(q=>q.nature==='undetermined')?'unknown':'clear';
  add(label,status,(sign===null?'Unavailable':SIGNS[sign])+' · adverse: '+short(adverse)+' · supportive: '+short(support));
  return {label,sign:sign===null?null:SIGNS[sign],cell:id,adverse,support,status};
 };
 const natal=hits('Natal H'+house+' sign Vedha',nat),election=hits('Event H'+house+' sign Vedha',evt);
 const natalLord=nat===null?null:LORDS[nat],eventLord=evt===null?null:LORDS[evt];
 const lord=eventLord?r.base?.houseRows?.find(x=>x.planet===eventLord):null;
 const lordPos=eventLord?r.points?.find(x=>x.planet===eventLord):null;
 const sign=finite(lordPos?.sid)?Math.floor(mod(lordPos.sid,360)/30):null;
 const dignity=sign===null?'Unknown':LORDS[sign]===eventLord?'Own sign':EXALT[eventLord]===sign?'Exalted':EXALT[eventLord]!==undefined&&mod(EXALT[eventLord]+6,12)===sign?'Debilitated':'Other sign';
 const lordHits=(r.base?.rows||[]).filter(q=>lordPos?.gridCell&&q.cellId===lordPos.gridCell),lordAdverse=uniq(lordHits.filter(q=>q.nature==='challenging').map(q=>q.planet)),lordSupport=uniq(lordHits.filter(q=>q.nature==='supportive').map(q=>q.planet));
 add('Event house lord '+(eventLord||'unavailable')+' · star Vedha',!lordPos||!r.base?.ready?'unknown':lordAdverse.length?'conditional':'clear',(lordPos?.gridStar||'—')+' · adverse: '+short(lordAdverse)+' · supportive: '+short(lordSupport));
 const favoredHouse=lord&&([1,4,5,7,9,10,11].includes(lord.house)||lord.house===house);
 add('Event house lord placement and dignity',!lord||sign===null?'unknown':dignity==='Debilitated'||(!favoredHouse&&[6,8,12].includes(lord.house))?'conditional':'note',(eventLord||'—')+' in H'+(lord?.house??'—')+' · '+dignity);
 const occupants=(r.base?.houseRows||[]).filter(x=>x.house===house),occupantBen=occupants.filter(x=>x.nature==='supportive').map(x=>x.planet),occupantMal=occupants.filter(x=>x.nature==='challenging').map(x=>x.planet);
 add('Event H'+house+' occupants',evt===null||!r.base?.ready?'unknown':occupantMal.length?'conditional':'note','Benefic: '+short(occupantBen)+' · malefic: '+short(occupantMal));
 const activation=(report?.dasha||[]).filter(d=>d.lord===natalLord);
 add('Natal house lord Dasha activation','note',activation.length?activation.map(d=>d.level+' '+d.lord).join(' · '):(natalLord||'Unknown lord')+' · no matching active level recorded; not a veto');
 const support=uniq([...natal.support,...election.support,...lordSupport,...occupantBen]).length;
 const adverse=uniq([...natal.adverse,...election.adverse,...lordAdverse,...occupantMal]).length;
 const houseNature=!r.base?.ready||evt===null||nat===null?'undetermined':support&&adverse?'mixed':adverse?'challenging':support?'supportive':'neutral';
 const score=support*2+(['Own sign','Exalted'].includes(dignity)?2:0)+(favoredHouse?1:0)+(activation.length?1:0)-adverse*2-(dignity==='Debilitated'?2:0);
 add('House-specific supportive evidence',!r.base?.ready||evt===null||nat===null?'unknown':support||['Own sign','Exalted'].includes(dignity)||favoredHouse?'note':'conditional','Distinct supportive grahas: '+support+' · ranking weight '+score+' (not a probability)');
 const checks=[...(r.checks||[]),...extra],blocked=checks.filter(x=>x.status==='blocked'),unknown=checks.filter(x=>x.status==='unknown'),conditional=checks.filter(x=>x.status==='conditional');
 const status=r.status==='blocked'||blocked.length?'blocked':r.status==='unknown'||unknown.length||!r.base?.ready?'unknown':r.status==='conditional'||conditional.length?'conditional':'clear';
 return {...r,event:activity,houseActivity:a,houseContext:{house,natal,election,natalLord,eventLord,lordHouse:lord?.house??null,dignity,lordAdverse,lordSupport,occupants,activation,score,nature:houseNature},houseScore:score,checks,blocked,unknown,conditional,status,reason:'SBC vetoes plus an explicit whole-sign house screening convention; house score ranks matching samples only, not predicted outcomes.'};
}
function assessHouseActivities(snap,activities){
 const baseResults=new Map();
 return activities.map(id=>{
  const a=HOUSE_ACTIVITIES[id];if(!a)throw Error('Unknown activity '+id);
  if(!baseResults.has(a.base))baseResults.set(a.base,assess({...snap,event:a.base}));
  return houseOverlay(baseResults.get(a.base),id,snap.natalAsc,snap.report);
 });
}
const AUTO_STEPS=[15,30,60,120,240,360,720,1440];
function housePlan({from,to,offset,step=60,startHour=0,endHour=24,limit=744}={}){
 if(!/^\d{4}-\d\d-\d\d$/.test(from||'')||!/^\d{4}-\d\d-\d\d$/.test(to||'')||!AUTO_STEPS.includes(step)||!Number.isInteger(startHour)||!Number.isInteger(endHour)||startHour<0||endHour>24||startHour>=endHour)return {error:'Invalid date range, sampling step or daily hours.'};
 const a=U.wallInstant(from+'T00:00',offset),b=U.wallInstant(to+'T00:00',offset);
 if(a===null||b===null||b<a||b-a>365*86400000)return {error:'Choose an inclusive range of 1–366 calendar days.'};
 const days=Math.round((b-a)/86400000)+1,minutes=(endHour-startHour)*60;
 const actual=AUTO_STEPS.find(n=>n>=step&&days*Math.ceil(minutes/n)<=limit);
 if(!actual)return {error:'Search exceeds the sample budget; shorten the date range.'};
 const times=[];for(let d=a;d<=b;d+=86400000)for(let m=startHour*60;m<endHour*60;m+=actual)times.push(d+m*60000);
 return {times,days,step:actual,requestedStep:step,adaptive:actual!==step};
}
function rankHouseSamples(rows,id){
 // Do not promote a veto or incomplete assessment. Favor clear first, then fewer
 // cautions; positive house/Dasha context is a tie-breaker, not a probability.
 const candidates=rows.filter(r=>r.event===id&&['clear','conditional'].includes(r.status)).sort((a,b)=>
  (a.status==='clear'?0:1)-(b.status==='clear'?0:1)||(a.conditional?.length||0)-(b.conditional?.length||0)||(b.houseScore??0)-(a.houseScore??0)||(a.intensity?.adverse||0)-(b.intensity?.adverse||0)||(b.intensity?.support||0)-(a.intensity?.support||0)||a.at-b.at);
 return candidates;
}
function commonHouseSamples(rows,events){
 const selected=events.filter(e=>HOUSE_ACTIVITIES[e]?.base!=='medical');
 if(selected.length<2)return [];
 const groups=new Map();
 for(const r of rows)if(selected.includes(r.event)){if(!groups.has(r.at))groups.set(r.at,new Map());groups.get(r.at).set(r.event,r);}
 return [...groups].flatMap(([at,rs])=>selected.every(e=>['clear','conditional'].includes(rs.get(e)?.status))?[{at,status:selected.every(e=>rs.get(e).status==='clear')?'clear':'conditional',rows:selected.map(e=>rs.get(e)),score:selected.reduce((n,e)=>n+(rs.get(e).houseScore||0),0)}]:[]).sort((a,b)=>(a.status==='clear'?0:1)-(b.status==='clear'?0:1)||b.score-a.score||a.at-b.at);
}
function samplePlan({from,to,offset,step=60,startHour=0,endHour=24,limit=744}={}){
 if(!/^\d{4}-\d\d-\d\d$/.test(from||'')||!/^\d{4}-\d\d-\d\d$/.test(to||'')||![15,30,60,120,240].includes(step)||!Number.isInteger(startHour)||!Number.isInteger(endHour)||startHour<0||endHour>24||startHour>=endHour)return {error:'Invalid date range, sampling step or daily hours.'};
 const a=U.wallInstant(from+'T00:00',offset),b=U.wallInstant(to+'T00:00',offset);
 if(a===null||b===null||b<a||b-a>30*86400000)return {error:'Choose an inclusive range of 1–31 valid calendar days.'};
 const times=[];for(let d=a;d<=b;d+=86400000)for(let m=startHour*60;m<endHour*60;m+=step){times.push(d+m*60000);if(times.length>limit)return {error:'Too many samples; increase step or shorten time range (maximum '+limit+').'};}
 return {times,days:Math.round((b-a)/86400000)+1};
}
// Keep a simple election verdict separate from the observed contact nature.
const VERDICTS=Object.freeze({clear:'Good Muhurta',blocked:'Bad Muhurta',conditional:'Mixed Muhurta',unknown:'Incomplete',observation:'Astronomy only'});
function contactTone(r){
 if(!r||r.status==='observation'||!r.intensity||r.status==='unknown'||r.unknown?.length)return 'undetermined';
 return r.intensity.adverse>0&&r.intensity.support>0?'mixed':r.intensity.adverse>0?'challenging':r.intensity.support>0?'supportive':'neutral';
}
function alternatives(rows,event){
 if(event==='medical')return {good:[],mixed:[],bad:[],unknown:[]};
 const other=rows.filter(r=>r.event!==event&&r.event!=='medical'&&['marriage','business','travel'].includes(r.event));
 return {good:other.filter(r=>r.status==='clear').map(r=>r.event),mixed:other.filter(r=>r.status==='conditional').map(r=>r.event),bad:other.filter(r=>r.status==='blocked').map(r=>r.event),unknown:other.filter(r=>r.status==='unknown').map(r=>r.event)};
}
function comparisonEvents(events){
 return events.every(e=>e==='medical')?events:[...new Set([...events,...COMPARE.filter(e=>e!=='medical')])];
}
function summarize(samples,event){
 const rows=samples.filter(r=>r.event===event),counts={clear:0,conditional:0,blocked:0,unknown:0,observation:0};for(const r of rows)counts[r.status]=(counts[r.status]||0)+1;
 // Only clear/conditional symbolic candidates; never promote veto/unknown to a favourable result.
 const candidates=rows.filter(r=>['clear','conditional'].includes(r.status)).sort((a,b)=>(a.status==='clear'?0:1)-(b.status==='clear'?0:1)||a.conditional.length-b.conditional.length||a.intensity.adverse-b.intensity.adverse||b.intensity.support-a.intensity.support||a.at-b.at);
 const obs=[];for(const r of rows){const prev=obs.at(-1),key=r.moon?.name+'|'+r.panchanga?.tithi?.number;if(!prev||prev.key!==key)obs.push({key,at:r.at,star:r.moon?.name||'—',tithi:r.panchanga?.tithi?.number??'—'});}
 return {event,counts,candidates,observations:obs,rows};
}
root.SBC_MUHURTA_FINDER=Object.freeze({EVENTS,COMPARE,HOUSE_GROUPS,HOUSE_ACTIVITIES,eventLabel,assessHouseActivities,houseOverlay,housePlan,rankHouseSamples,commonHouseSamples,SENSITIVE,VERDICTS,contactTone,alternatives,comparisonEvents,candidates,nameMatches,resolveName,motionReport,strength,timePoints,assess,samplePlan,summarize});
})(typeof window!=='undefined'?window:globalThis);
