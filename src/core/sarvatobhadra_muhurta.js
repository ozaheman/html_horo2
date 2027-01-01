/* Agent 24 — supplied Muhurta/Nakshatra rules as an independent symbolic screen.
   No health, injury, mortality, financial-return, travel-safety or other factual
   predictions. Existing SBC contact nature, Dasha and geometry are not modified. */
(function(root){
'use strict';
const E=root.SARVATOBHADRA_ENGINE,X=root.SBC_EXTENDED;
const G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const MAL=['Sun','Mars','Saturn','Rahu','Ketu'];
const SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const LORDS=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const WEEK=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const STAR_GROUPS={Mitra:['Krittika','Vishakha'],Dhruva:['Rohini','Uttara Phalguni','Uttara Ashadha','Uttara Bhadrapada'],Kshipra:['Ashwini','Pushya','Hasta','Abhijit']};
const ACTIVITY={business:'Starting business / association',trade:'Commercial trading activity',job:'Joining a job / starting work',marriage:'Marriage',house:'Entering a house / property',travel:'Journey',loan:'Loan / agreement',sale:'Buying or selling',general:'Other activity'};
const mod=(a,b)=>(a%b+b)%b,fin=Number.isFinite;
const cell=(name,type)=>E.cells.find(c=>c.label===name&&c.type===type)?.id||null;
const brief=a=>[...new Set(a)].join(', ')||'—';
const P_NOTE={Sun:'Mind / attention',Mars:'Conflict / assertiveness',Saturn:'Delay / strain',Rahu:'Unexpected complications',Ketu:'Disruption / detachment',Mercury:'Intellect / communication',Jupiter:'Prosperity symbolism / support',Venus:'Harmony / cooperation',Moon:'Lunar phase / receptivity'};
function validPlace(p){return !!p&&[p.lat,p.lon,p.offset].every(fin)&&Math.abs(p.lat)<90&&Math.abs(p.lon)<=180&&Math.abs(p.offset)<=14;}
function wallInstant(value,offset){
 const m=/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)(?::(\d\d))?$/.exec(value||'');if(!m||!fin(offset)||Math.abs(offset)>14)return null;
 const [y,mo,d,h,min,s=0]=m.slice(1).filter(x=>x!==undefined).map(Number);
 const a=Date.UTC(y,mo-1,d,h,min,s),q=new Date(a);
 return y>=1900&&y<=2100&&q.getUTCFullYear()===y&&q.getUTCMonth()===mo-1&&q.getUTCDate()===d&&q.getUTCHours()===h&&q.getUTCMinutes()===min&&q.getUTCSeconds()===s?a-offset*3600000:null;
}
function localInput(at,offset){return fin(at)&&fin(offset)?new Date(at+offset*3600000).toISOString().slice(0,16):'';}
function weekday(at,place,sunriseProvider=root.PANCHANG_ENGINE?.getSunriseSunset?.bind(root.PANCHANG_ENGINE)){
 if(!fin(at)||!validPlace(place)||typeof sunriseProvider!=='function')return null;
 const local=new Date(at+place.offset*3600000),ymd={getFullYear:()=>local.getUTCFullYear(),getMonth:()=>local.getUTCMonth(),getDate:()=>local.getUTCDate()};
 const res=sunriseProvider(ymd,place.lat,place.lon,place.offset),rise=res?.sunrise?.getTime();
 if(!fin(rise))return null;
 const dow=mod(local.getUTCDay()-(at<rise?1:0),7);
 return {index:dow,name:WEEK[dow],sunrise:rise,beforeSunrise:at<rise,localDate:local.toISOString().slice(0,10)};
}
function planetaryNature(report){
 const all=report?.points||[],by=new Map(all.map(p=>[p.planet,p])),sun=by.get('Sun'),moon=by.get('Moon');
 const phase=fin(sun?.sid)&&fin(moon?.sid)?mod(moon.sid-sun.sid,360):null;
 const base=p=>MAL.includes(p)?'challenging':p==='Moon'?phase===null?'undetermined':phase<180?'supportive':'challenging':'supportive';
 const q=p=>{const n=fin(p?.sid)?E.nak(p.sid,false):null;return n?n.index*4+n.pada-1:null;};
 const rows=G.map(planet=>{
  const pos=by.get(planet),b=base(planet),quarter=q(pos);
  const associated=b==='supportive'&&quarter!==null?G.filter(p=>p!==planet&&base(p)==='challenging'&&q(by.get(p))===quarter):[];
  const ready=G.every(p=>q(by.get(p))!==null)&&phase!==null;
  return {planet,base:b,grade:quarter===null?'undetermined':associated.length?'challenging':b==='supportive'&&!ready?'undetermined':b,associated,quarter,star:pos?.gridStar||null,pada:pos?.pada??null,speed:pos?.speed??null,motion:pos?.motion||'Unknown',theme:P_NOTE[planet]};
 });
 return {rows,phase,phaseName:phase===null?'Unknown':phase<180?'Waxing':'Waning',by:Object.fromEntries(rows.map(p=>[p.planet,p])),ready:rows.every(x=>x.grade!=='undetermined')};
}
function vedhaRows(report,nature){
 const rows=[];
 for(const ray of report?.allRays||[])for(const id of ray.path||[])rows.push({planet:ray.planet,cellId:id,direction:ray.direction,nature:nature.by[ray.planet]?.grade||'undetermined',mechanism:'Geometric Vedha'});
 for(const r of report?.specialContacts||[])if(r.direction!=='Juti'&&r.cellId)rows.push({planet:r.planet,cellId:r.cellId,direction:r.direction,nature:nature.by[r.planet]?.grade||'undetermined',mechanism:'Special Vedha'});
 return [...new Map(rows.map(r=>[[r.planet,r.cellId,r.direction].join('|'),r])).values()];
}
function grade(rows,ready=true){if(rows.some(x=>x.nature==='challenging'))return rows.some(x=>x.nature==='supportive')?'mixed':'challenging';if(!ready||rows.some(x=>x.nature==='undetermined'))return 'undetermined';return rows.some(x=>x.nature==='supportive')?'supportive':'neutral';}
function target(name,value,id,rows,ready,extra=[]){
 const hits=[...new Map([...rows.filter(r=>id&&r.cellId===id),...extra].map(r=>[[r.planet,r.cellId,r.direction].join('|'),r])).values()];
 return {name,value,cell:id,grade:grade(hits,ready&&!!id),malefics:[...new Set(hits.filter(r=>r.nature==='challenging').map(r=>r.planet))],benefics:[...new Set(hits.filter(r=>r.nature==='supportive').map(r=>r.planet))],hits};
}
function starScreen(report,nature,rows,cycle=28,includeLunarSelf=false,ready=true){
 const stars=cycle===27?E.nakshatras27:E.nakshatras28;
 const result=E.nakshatras28.map(star=>({star,cell:cell(star,'nakshatra'),occupancies:[],vedha:[],states:[]}));
 const by=new Map(result.map(q=>[q.star,q]));
 for(const p of report?.points||[]){
  if(nature.by[p.planet]?.grade!=='challenging'||(!includeLunarSelf&&p.planet==='Moon'))continue;
  const star=cycle===27?p.name:p.gridStar,i=stars.indexOf(star);if(i<0)continue;
  [[0,'Akrant','Jwalit'],[-1,'Bhukta','Dagdha'],[1,'Bhogya','Dhoomit']].forEach(([delta,label,vedhaLabel])=>{const q=by.get(stars[mod(i+delta,stars.length)]);q.occupancies.push({planet:p.planet,origin:star,label,vedhaLabel});});
 }
 for(const q of result){
  q.vedha=rows.filter(r=>r.cellId===q.cell&&r.nature==='challenging');
  q.states=[...new Set(q.occupancies.map(x=>x.label))];
  q.vedhaStates=q.vedha.length?[...new Set(q.occupancies.map(x=>x.vedhaLabel))]:[];
  q.blocked=q.occupancies.length>0||q.vedha.length>0;
  q.status=q.blocked?'blocked':ready?'clear':'unknown';
 }
 return result;
}
function evaluate({report,at,place,asc,activity='business',cycle=28,includeLunarSelf=false,allowTuesday=false,allowYoga=false,sunriseProvider,panchang=root.PANCHANG_ENGINE}={}){
 const points=report?.points||[],sun=points.find(p=>p.planet==='Sun'),moon=points.find(p=>p.planet==='Moon');
 if(!report?.moon||report.status==='unavailable'||!fin(sun?.sid)||!fin(moon?.sid)||!fin(at)||!validPlace(place))return {status:'unknown',reason:'Birth Moon, selected transit Sun/Moon, event instant and valid location are required.',rules:[],components:[],stars:[],planetNature:[],birthComponents:[]};
 const nature=planetaryNature(report),rows=vedhaRows(report,nature);
 const geometryReady=G.every(g=>points.some(p=>p.planet===g&&fin(p.sid)&&!['Unknown speed','Solar longitude unavailable'].includes(p.motion))&&(report.allRays||[]).some(r=>r.planet===g));
 const ready=nature.ready&&geometryReady;
 const ordinary=E.nak(moon.sid,false),grid=E.nak(moon.sid,true),tithi=E.tithiOf(sun.sid,moon.sid),d1=ordinary.sign,d9=(ordinary.index*4+ordinary.pada-1)%12;
 const moonGrid=cycle===27?ordinary.name:moon.gridStar||grid.gridStar;
 const exact=(report.allRays||[]).filter(r=>r.frontPada?.status==='calculated'&&r.frontPada.targetIndex===ordinary.index&&r.frontPada.targetPada===ordinary.pada).map(r=>({planet:r.planet,cellId:cell(moon.gridStar,'nakshatra'),direction:'Exact front-pada',nature:nature.by[r.planet]?.grade||'undetermined',mechanism:'Mirrored ordinary quarter'}));
 const components=[
  target('Tithi',tithi.paksha+' '+tithi.withinPaksha+' · '+tithi.group,tithi.cell,rows,ready),
  target('Rashi',SIGNS[d1],cell(SIGNS[d1],'rashi'),rows,ready),
  target('Navamsa',SIGNS[d9]+' (D9) · P'+ordinary.pada,cell(SIGNS[d9],'rashi'),rows,ready,exact),
  target('Nakshatra',moon.gridStar||grid.gridStar,cell(moon.gridStar||grid.gridStar,'nakshatra'),rows,ready)
 ];
 const quarterTargets=[{role:"Event Moon pada",...E.padaAudit(report,{...ordinary,gridStar:moon.gridStar},nature.by)},{role:"Birth Janma pada",...E.padaAudit(report,report.moon,nature.by)},{role:"88th birth pada",...E.padaAudit(report,E.pada88(report.moon),nature.by)}];
 const birthComponents=(report.anchors||[]).map(a=>target(a.name,a.label||'Unspecified',a.cell,rows,ready));
 const birthCount=birthComponents.filter(a=>a.malefics.length).length,badFour=components.filter(a=>a.malefics.length).length;
 const stars=starScreen(report,nature,rows,cycle,includeLunarSelf,ready),baseMoonStar=stars.find(s=>s.star===moonGrid);
 const overlay=cycle===27&&moon.gridStar==='Abhijit'?stars.find(s=>s.star==='Abhijit'):null;
 const moonStar=baseMoonStar&&overlay?{...baseMoonStar,star:baseMoonStar.star+' / Abhijit grid',vedha:[...baseMoonStar.vedha,...overlay.vedha],blocked:baseMoonStar.blocked||overlay.blocked}:baseMoonStar;
 const tata=X.tara(report.moon.index,ordinary.index); // supplied Janma exclusion, distinct from Agarwal-neutral visual convention.
 const tara=tata?{...tata,grade:((tata.count-1)%9===0?'challenging':tata.grade)}:null;
 const vara=weekday(at,place,sunriseProvider),karana=panchang?.getKarana?.(sun.sid,moon.sid)||null,yoga=panchang?.getYoga?.(sun.sid,moon.sid)||null;
 const yogaFraction=mod(sun.sid+moon.sid,360)/(360/27)%1;
 const ascSign=fin(asc?.sid)?Math.floor(mod(asc.sid,360)/30):null;
 const houseRows=points.filter(p=>fin(p.sid)).map(p=>({planet:p.planet,sign:SIGNS[Math.floor(mod(p.sid,360)/30)],house:ascSign===null?null:mod(Math.floor(mod(p.sid,360)/30)-ascSign,12)+1,nature:nature.by[p.planet]?.grade,base:nature.by[p.planet]?.base}));
 const business=activity==='business'||activity==='trade',rules=[];
 function rule(group,label,status,evidence,priority){rules.push({group,label,status,evidence,priority:priority??null});}
 rule('SBC','Malefic Vedha on all four components',badFour===4?'blocked':ready?'clear':'unknown',badFour+' / 4 affected · '+brief(components.filter(c=>c.malefics.length).map(c=>c.name)));
 rule('SBC','Current Moon star excluded',moonStar?.blocked?'blocked':ready&&moonStar?'clear':'unknown',moonStar?moonStar.star+' · '+brief([...moonStar.occupancies.map(x=>x.label+' '+x.planet),...moonStar.vedha.map(x=>'Vedha '+x.planet)]):'Star unavailable');
 for(const q of quarterTargets)rule('Pada Vedha',q.role,q.role==='88th birth pada'?(q.status==='blocked'?'conditional':'note'):(q.status==='unknown'?'conditional':q.status), (q.targetStar||'Unspecified')+' P'+(q.targetPada??'—')+' · '+brief(q.exact.map(x=>x.planet+' '+x.nature))+' · '+q.coverage);
 rule('SBC','Individual election component cautions',badFour>0&&badFour<4?'conditional':badFour===4?'blocked':ready?'clear':'unknown',badFour+' / 4 roles affected; D1/D9 may share one sign cell.');
 if(business){
  const lagnaKnown=ascSign!==null,forbidden=houseRows.filter(h=>[6,8,12].includes(h.house)),venus=houseRows.find(h=>h.planet==='Venus'),lmoon=houseRows.find(h=>h.planet==='Moon');
  const venusSupport=lagnaKnown&&venus?.nature==='supportive'&&([1,7].includes(venus.house)||LORDS[ascSign]==='Venus');
  const benefits=houseRows.filter(h=>!['Venus','Moon'].includes(h.planet)&&h.base==='supportive'),badBenefics=benefits.filter(h=>![1,4,5,7,9,10,11].includes(h.house)||h.nature!=='supportive');
  const mal=houseRows.filter(h=>h.base==='challenging'),badMal=mal.filter(h=>![3,6,11].includes(h.house));
  rule('Lagna','Aquarius ascendant excluded',!lagnaKnown?'unknown':ascSign===10?'blocked':'clear',lagnaKnown?SIGNS[ascSign]:'Lagna unavailable',1);
  rule('Lagna','No planets in houses 6, 8 or 12',!lagnaKnown?'unknown':forbidden.length?'blocked':ready?'clear':'unknown',brief(forbidden.map(h=>h.planet+' H'+h.house)),1);
  rule('Lagna','Venus influence on ascendant',!lagnaKnown||!venus||!ready?'unknown':venusSupport?'clear':'conditional',venus? 'Venus H'+venus.house+' · '+venus.nature+'; occupancy, seventh aspect or ascendant lordship':'Venus unavailable',1);
  rule('Lagna','Supportive Moon in ascendant',!lagnaKnown||!lmoon||!ready?'unknown':'note',lmoon?'Moon H'+lmoon.house+' · '+lmoon.nature+(lmoon.house===1&&lmoon.nature==='supportive'?' · preferred placement':' · preference only'):'Moon unavailable',1);
  rule('Lagna','Other natural benefics in angles/trines/H11',!lagnaKnown||!ready?'unknown':badBenefics.length?'conditional':'clear',badBenefics.length?brief(badBenefics.map(h=>h.planet+' H'+h.house+' '+h.nature)):'Preference met',1);
  rule('Lagna','Natural malefics ideally H3/H6/H11',!lagnaKnown||!ready?'unknown':badMal.length?'conditional':'clear',badMal.length?brief(badMal.map(h=>h.planet+' H'+h.house)):'Preference met; H6 still fails stricter no-planet rule',1);
  const klass=Object.entries(STAR_GROUPS).find(([_,ss])=>ss.includes(moon.gridStar||grid.gridStar))?.[0]||null;
  rule('Nakshatra','Permitted Mitra / fixed / light star',klass?'clear':'blocked',(moon.gridStar||grid.gridStar)+' · '+(klass||'outside supplied list'),2);
  rule('Nakshatra','Birth-relative Navatara exclusion',!tara?'unknown':tara.grade==='challenging'?'blocked':'clear',tara?tara.name+' · count '+tara.count:'Birth star unavailable',2);
  const tue=vara?.index===2,exception=tue&&allowTuesday&&tithi.withinPaksha===13;
  rule('Vara','Tuesday excluded unless explicit Triyodashi exception',!vara?'unknown':tue?(exception?'conditional':'blocked'):'clear',vara?vara.name+(exception?' · exception selected':''):'Local sunrise unavailable',3);
  const badYoga=yoga&&yoga.nature!=='good',yogaExcept=badYoga&&allowYoga&&yogaFraction>=.25;
  rule('Yoga','Adverse yoga excluded',!yoga?'unknown':badYoga?(yogaExcept?'conditional':'blocked'):'clear',yoga?yoga.name+' · '+(yogaFraction*100).toFixed(1)+'% complete'+(yogaExcept?' · first-quarter exception selected':''):'Yoga unavailable',4);
  rule('Tithi','Rikta tithi excluded',[4,9,14].includes(tithi.withinPaksha)?'blocked':'clear',tithi.paksha+' '+tithi.withinPaksha+' · '+tithi.group,5);
  const badK=['Vishti','Shakuni','Chatushpada','Naga','Kimstughna'];
  rule('Karana','Vishti and four fixed Karanas excluded',!karana?'unknown':badK.includes(karana.name)?'blocked':'clear',karana?.name||'Karana unavailable',6);
 }
 const blocked=rules.filter(r=>r.status==='blocked'),conditional=rules.filter(r=>r.status==='conditional'),unknown=rules.filter(r=>r.status==='unknown');
 const status=blocked.length?'blocked':unknown.length||!ready?'unknown':conditional.length?'conditional':'clear';
 return {status,activity,business,at,place,cycle,includeLunarSelf,ready,phase:nature.phaseName,components,quarterTargets,birthComponents,birthCount,badFour,stars,moonStar,moon:{name:moon.gridStar||grid.gridStar,ordinary:ordinary.name,pada:ordinary.pada,rashi:SIGNS[d1],navamsa:SIGNS[d9]},tara,planetNature:nature.rows,rows,exact,ascSign:ascSign===null?null:SIGNS[ascSign],houseRows,panchanga:{tithi,vara,karana,yoga,yogaFraction},rules,blocked,conditional,unknown,limitation:'Source-specific traditional checklist only. Clear means none of the implemented rules triggered a veto; not a prediction of success or an instruction to act.'};
}
root.SBC_MUHURTA_RULES=Object.freeze({evaluate,planetaryNature,vedhaRows,starScreen,weekday,wallInstant,localInput,validPlace,ACTIVITY,STAR_GROUPS});
})(typeof window!=='undefined'?window:globalThis);
