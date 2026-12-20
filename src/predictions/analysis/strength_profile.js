/* Agent42: source-linked strength and yoga audit. No invented Shadbala total,
 * no astrology outcome probabilities. Components are virupas (60 = 1 rupa).
 * BPHS 27–28 and Phaladeepika 7; explicitly named calculation conventions. */
(function(root){
'use strict';
const C=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'],W=C.slice(2),S=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'],L=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'],EX={Sun:0,Moon:1,Mars:9,Mercury:5,Jupiter:3,Venus:11,Saturn:6};
const REQ={Sun:390,Moon:360,Mars:300,Mercury:420,Jupiter:390,Venus:330,Saturn:300};
const K=[1,4,7,10],DOW=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'],HORA=['Sun','Venus','Mercury','Moon','Saturn','Jupiter','Mars'],DAY=86400000,HOUR=3600000,F=Number.isFinite,mod=(x,n=360)=>(x%n+n)%n,arc=(a,b)=>F(a)&&F(b)?Math.abs(mod(a-b+180)-180):null,sign=x=>F(x)?Math.floor(mod(x)/30):null,rel=(s,a)=>Number.isInteger(s)&&Number.isInteger(a)?mod(s-a,12)+1:null,kendra=h=>h==null?null:K.includes(h);
const triOr=a=>a.includes(true)?true:a.includes(null)?null:false,triAnd=a=>a.includes(false)?false:a.includes(null)?null:true;
const sum=a=>a.every(F)?a.reduce((t,v)=>t+v,0):null,validArc=x=>F(x)&&x>=0&&x<=180,validBala=x=>F(x)&&x>=0&&x<=60;
const SRC={b27:'https://vedicpupil.in/library/books/brihat-parashara-hora-shastra/chapter-27',b28:'https://vedicpupil.in/library/books/brihat-parashara-hora-shastra/chapter-28',santanam:'https://vedic-astro.s3.amazonaws.com/books/bhrihat_parasara_hora_shastra.pdf#page=40',pd7:'https://www.siva.sh/phaladeepika/7/26-30'};
// BPHS 27.15–17: tropical longitude, three 30-degree quadrant segments
// 45, 33, 12. This is the longitude-based variant, not declination-based.
function ayana(g,trop){
 if(!C.includes(g)||!F(trop))return null;
 const x=mod(trop),fold=Math.min(x%180,180-x%180),i=Math.min(2,Math.floor(fold/30)),weights=[45,33,12],q=weights.slice(0,i).reduce((a,b)=>a+b,0)+weights[i]*(fold-i*30)/30;
 const north=x<180,positive=g==='Mercury'||(['Moon','Saturn'].includes(g)?!north:north);
 return {longitude:x,quadrantArc:fold,khanda:q,north,base:(90+(positive?q:-q))/3};
}
// Mean and true longitudes must be in one coordinate frame, with a
// wrap-aware midpoint. Only explicitly attributed inputs are accepted.
function classicalKendra(mean,trueLon,apex){
 if(![mean,trueLon,apex].every(F))return null;
 const delta=mod(trueLon-mean+180)-180;if(Math.abs(delta)===180)return null;
 return arc(apex,mean+delta/2);
}
// BPHS 28.2–6: continuous 1–7 ray convention; alternative geometric
// formula exposed separately, never mixed with the complementary formula.
function ishtaKashta(uccha,kendra){
 if(!validBala(uccha)||!validArc(kendra))return null;
 const uR=1+uccha/10,cR=1+kendra/30,ishta=5*(uR+cR-2);
 return {ucchaRasmi:uR,cheshtaRasmi:cR,shubha:(uR+cR)/2,ashubha:8-(uR+cR)/2,ishta,kashta:60-ishta};
}
function geometric(uccha,cheshta){
 return validBala(uccha)&&validBala(cheshta)?{ishta:Math.sqrt(uccha*cheshta),kashta:Math.sqrt((60-uccha)*(60-cheshta))}:null;
}
// Santanam commentary anchor + a 360-day Savana year and 30-day month.
// The PDF's printed divisor '60' for Varsha conflicts with its ×3
// weekday advance (360 mod 7 = 3). Use a named 360-day convention,
// verify its weekday against the sunrise-based civil date.
function calendarLords(vedicSunrise,offset){
 if(!F(vedicSunrise)||!F(offset))return null;
 const t=new Date(vedicSunrise+offset*HOUR),civil=Date.UTC(t.getUTCFullYear(),t.getUTCMonth(),t.getUTCDate()),anchor=Date.UTC(1860,0,1),ahargana=714404108573+(civil-anchor)/DAY;
 if(!Number.isSafeInteger(ahargana)||ahargana<=0)return null;
 const dayLord=DOW[mod(ahargana-1,7)];
 if(dayLord!==DOW[t.getUTCDay()])return null;
 return {ahargana,dayLord,varshaLord:DOW[mod(Math.floor(ahargana/360)*3,7)],maasaLord:DOW[mod(Math.floor(ahargana/30)*2,7)],method:'Santanam anchor 1860-01-01; configured Savana 360-day year / 30-day month'};
}
function localTimeContext(at,birth,provider){
 const off=birth?.utcOff,lat=birth?.lat,lon=birth?.lon;
 if(!F(at)||!F(off)||Math.abs(off)>14||!F(lat)||Math.abs(lat)>=90||!F(lon)||Math.abs(lon)>180)return null;
 const localMeanHour=mod(at/HOUR+lon/15,24),nata=60-5*Math.min(localMeanHour,24-localMeanHour); // noon 0, midnight 60
 const result={at,offset:off,localMeanHour,nata,solar:null};
 if(typeof provider!=='function')return result;
 const get=d=>{const t=new Date(d+off*HOUR);let r;try{r=provider({getFullYear:()=>t.getUTCFullYear(),getMonth:()=>t.getUTCMonth(),getDate:()=>t.getUTCDate()},lat,lon,off);}catch{return null;}
  const rise=r?.sunrise==null?null:+r.sunrise,set=r?.sunset==null?null:+r.sunset;return F(rise)&&F(set)&&rise<set&&set-rise<DAY?{rise,set,weekday:t.getUTCDay()}:null;};
 const today=get(at);if(!today)return result;
 let vedic=today,daylight=at>=today.rise&&at<today.set,start,end;
 if(at<today.rise){vedic=get(at-DAY);if(!vedic)return result;start=vedic.set;end=today.rise;}
 else if(daylight){start=today.rise;end=today.set;}
 else {const next=get(at+DAY);if(!next)return result;start=today.set;end=next.rise;}
 if(!F(start)||!F(end)||end<=start||at<start||at>=end)return result;
 const part=Math.min(2,Math.floor((at-start)*3/(end-start))),dayLord=DOW[vedic.weekday],hour=Math.floor((at-vedic.rise)/HOUR);
 if(hour<0||hour>24)return result;
 result.solar={daylight,start,end,part,calendar:calendarLords(vedic.rise,off),thirdLord:(daylight?['Mercury','Sun','Saturn']:['Moon','Venus','Mars'])[part],vedicSunrise:vedic.rise,dayLord,hourIndex:hour,horaLord:HORA[mod(HORA.indexOf(dayLord)+hour,7)],method:'NOAA sunrise/sunset; fixed 60-minute Hora from sunrise (Santanam note).'};
 return result;
}
function tropicalFor(natal,birth,ph,at){
 // No mixing stored reference longitudes and unrelated ephemeris/clock.
 if(!birth||birth.useComputed===false||!F(at)||!ph?.angles||typeof root.getAyanamsa!=='function')return null;
 let ay;try{ay=root.getAyanamsa(at/DAY+2440587.5,birth.ayan);}catch{return null;}
 if(!F(ay))return null;
 const raw=natal.planets,planets={};
 for(const g of C){const p=raw[g];if(!F(p?.sid)||!F(p.trop)||arc(p.trop,p.sid+ay)>.02)continue;planets[g]=mod(p.trop);}
 return F(planets.Sun)?{ayanamsa:ay,planets,source:'Selected computed D1 Sayana positions, checked against sidereal longitude and ayanamsa'}:null;
}
function cancellation(natal,ph){
 const p=natal.planets,a=ph.asc.sign,moon=sign(p.Moon?.sid);
 return C.filter(g=>ph.records[g]?.dignity?.debil).map(g=>{
  const r=ph.records[g],dl=L[r.placement.sign],el=L[EX[g]],d=sign(p[dl]?.sid),e=sign(p[el]?.sid);
  const k=(s)=>triOr([kendra(rel(s,a)),kendra(rel(s,moon))]);
  const aspect=d==null?null:!!ph.as.find(v=>v.planet===dl&&v.targets.includes(g));
  const checks=[{id:'PD7.26/29/30',text:'Debility lord or exaltation lord angular from Lagna or Moon',value:triOr([k(d),k(e)])},{id:'PD7.27',text:'Debility lord and exaltation lord mutually angular',value:kendra(rel(d,e))},{id:'PD7.28',text:'Debilitated planet receives full sign aspect from its sign lord',value:aspect}];
  return {planet:g,debilityLord:dl,exaltationLord:el,positions:{debilityLagna:rel(d,a),debilityMoon:rel(d,moon),exaltationLagna:rel(e,a),exaltationMoon:rel(e,moon),mutual:rel(d,e)},checks,result:triOr(checks.map(x=>x.value)),dignityRetained:r.dignity.label};
 });
}
function wars(natal,ph){
 return ph.pairs.filter(q=>q.war).map(q=>{
  const x=ph.records[q.a]?.latitude,y=ph.records[q.b]?.latitude;let separation=null;
  if(F(x)&&F(y)){const R=Math.PI/180;const c=Math.sin(x*R)*Math.sin(y*R)+Math.cos(x*R)*Math.cos(y*R)*Math.cos(q.angle*R);separation=Math.acos(Math.max(-1,Math.min(1,c)))/R;}
  return {a:q.a,b:q.b,longitudeGap:q.angle,latA:x??null,latB:y??null,angularSeparation:separation,northern:F(x)&&F(y)&&Math.abs(x-y)>1e-8?(x>y?q.a:q.b):null,winner:null,correction:null,status:'Unresolved; latitude comparison is evidence, not a winner rule'};
 });
}
function vargaPlacement(g,div,natal){
 const V=root.PHALADESH_EXTENDED,p=natal.planets,v=V?.varga(p[g]?.sid,div),a=V?.varga(natal.asc?.sid,div);
 if(!Number.isInteger(v)||!Number.isInteger(a))return null;
 const label=v===EX[g]?'Exalted sign':v===mod(EX[g]+6,12)?'Debilitated sign':L[v]===g?'Own sign':'Other sign';
 return {div,sign:S[v],signIndex:v,house:rel(v,a),tulya:rel(v,sign(natal.asc.sid)),label};
}
function evaluate(natal,opts={}){
 const P=root.NATAL_PHALADESH,E=root.PHALADESH_EXTENDED;
 const ph=opts.phaladesh??P?.evaluate(natal,{birth:opts.birth,dasha:opts.dasha??[]});
 if(!ph?.asc||!natal?.planets||!E||opts.birth?.ayan==='tropical')return {status:'unavailable',reason:'Selected sidereal natal chart or shared classical engine unavailable.'};
 const ex=opts.extended??E.evaluate(natal,{phaladesh:ph,birth:opts.birth,dasha:opts.dasha??[]}),reference=opts.reference,periods=(opts.dasha??[]).filter(x=>F(reference)&&F(x.start)&&F(x.end)&&x.start<=reference&&reference<x.end),at=opts.at??root.KUNDLI_REPORT?.birthInstant(),trop=tropicalFor(natal,opts.birth,ph,at),p=natal.planets;
 const tc=trop?localTimeContext(at,opts.birth,opts.sunriseProvider??root.PANCHANG_ENGINE?.getSunriseSunset?.bind(root.PANCHANG_ENGINE)):null,w= wars(natal,ph),cancel=cancellation(natal,ph);
 const pairComplete=W.every(g=>F(p[g]?.sid)),moonArc=arc(p.Moon?.sid,p.Sun?.sid);
 const rows=C.map(g=>{
  const r=ph.records[g],e=ex.planets?.find(x=>x.planet===g);
  if(!r?.strength)return {planet:g,status:'unavailable',required:REQ[g],fullTotal:null};
  const s=r.strength,a=ayana(g,trop?.planets[g]),nat=g==='Mercury'?60:tc?['Moon','Mars','Saturn'].includes(g)?tc.nata:60-tc.nata:null,sol=tc?.solar;
  const trib=g==='Jupiter'?60:sol?sol.thirdLord===g?60:0:null,dina=sol?sol.dayLord===g?45:0:null,hora=sol?sol.horaLord===g?60:0:null;
  const kala={natonnata:nat,paksha:s.pakshaBase,tribhaga:trib,dina,hora,ayana:a?.base??null,varsha:sol?.calendar?sol.calendar.varshaLord===g?15:0:null,maasa:sol?.calendar?sol.calendar.maasaLord===g?30:0:null,yuddha:!W.includes(g)||pairComplete&&!w.some(x=>x.a===g||x.b===g)?0:null};
  // Only the selected calendar convention is calculated; no fabricated war correction.
  const kalaKnown=Object.values(kala).filter(F),kalaSubtotal=sum(kalaKnown);
  const supplied=opts.kendra?.[g];
  const input=W.includes(g)&&supplied&&typeof supplied.source==='string'&&supplied.source.trim()&&validArc(supplied.arc)?supplied:null;
  const ck=g==='Sun'?arc(trop?.planets.Sun,270):g==='Moon'?moonArc:input?.arc??null;
  const cm=g==='Sun'?a?.base??null:g==='Moon'?F(moonArc)?moonArc/3:null:F(ck)?ck/3:null;
  const ray=ishtaKashta(s.uccha,ck),geo=geometric(s.uccha,cm);
  // Chapter 27.19 signed quarter screen; full aspects of Jupiter/Mercury
  // are separately displayed as a sensitivity variant. Not certified Drik.
  const aspects=e?.aspects??[],drik=e?.drikScreen??null,variant=aspects.length?sum(aspects.map(x=>x.source==='Jupiter'||x.source==='Mercury'?F(x.value)?x.value:null:x.signed)):null;
  const conditions={dignity:r.dignity.label,nature:r.nature.label,functional:r.functional,combust:r.combust, motion:r.motion,avastha:r.placement.avastha,maitri:r.dignity.relation,war:w.filter(x=>x.a===g||x.b===g),mitigation:cancel.find(x=>x.planet===g)??null};
  const st=e?.strength?.sthana??null;
  return {planet:g,status:'partial',required:REQ[g],fullTotal:null,fullRatio:null,sthana:st,sthanaParts:{uccha:s.uccha,kendra:s.kendra,oddEven:s.oddEven,drekkana:s.drekkana,saptavargaja:e?.strength?.total??null,vargas:e?.strength?.values??[]},dig:s.dig,digFrom:s.digFrom,naisargika:s.naisargika,kala,kalaSubtotal,kalaKnown:kalaKnown.length,kalaComplete:kalaKnown.length===9,ayana:a,cheshta:cm,cheshtaKendra:ck,cheshtaSource:g==='Sun'?'BPHS 27.18 un-doubled Ayana base; BPHS 28 solar Kendra separately':g==='Moon'?'BPHS 27.18 elongation-based Paksha, un-doubled':input?'Externally supplied Cheshta Kendra: '+input.source:'Classical mean / true / fast-apex Kendra unavailable',ray,geometric:geo,drik,drikVariant:variant,aspects,conditions,charts:[1,9,10].map(div=>vargaPlacement(g,div,natal)),active:periods.filter(x=>x.lord===g)};
 });
 // Bhavat Bhavam and Rashi Tulya: lord-level evidence, not Bhava Bala.
 const houses=Array.from({length:12},(_,i)=>{
  const house=i+1,bb=mod(2*i,12)+1,lord=L[mod(ph.asc.sign+i,12)],bbLord=L[mod(ph.asc.sign+bb-1,12)],q=rows.find(x=>x.planet===lord),b=rows.find(x=>x.planet===bbLord);
  return {house,bb,lord,bbLord,lordHouse:ph.records[lord]?.house??null,bbLordHouse:ph.records[bbLord]?.house??null,d9Tulya:q?.charts?.[1]?.tulya??null,d10Tulya:q?.charts?.[2]?.tulya??null,bbD9Tulya:b?.charts?.[1]?.tulya??null,bbD10Tulya:b?.charts?.[2]?.tulya??null,lordSthana:q?.sthana??null,bbLordSthana:b?.sthana??null,active:periods.filter(p=>p.lord===lord||p.lord===bbLord).map(p=>p.level+' '+p.lord),fullBhavaBala:null};
 });
 const matrix=C.map(g=>({planet:g,cells:C.map(h=>g===h?null:P.relationship(g,h,p))}));
 const inference=opts.inference??root.SHASTRA_INFERENCE?.evaluate(natal,{phaladesh:ph,extended:ex,reference,dasha:opts.dasha??[],birth:opts.birth});
 const patterns=(inference?.rows??[]).filter(r=>/^(MAHAPURUSHA_|GAJAKESARI_|PRISRI_(CHANDRA_MANGALA|SARASWATI|VIPARITA_))/.test(r.id)).map(r=>{
  const participants=r.participants.map(g=>rows.find(x=>x.planet===g)).filter(Boolean),constraints=participants.flatMap(x=>x.conditions?[...(x.conditions.combust?.active?['Combust '+x.planet]:[]),...(x.conditions.war.length?['War unresolved '+x.planet]:[]),...(x.conditions.dignity==='Debilitated sign'?['Debility '+x.planet]:[])]:[]);
  return {id:r.id,title:r.title,status:r.status,source:r.sourceInfo?.label,trace:r.trace,participants:r.participants,active:r.active,activation:r.activation,constraints,fullStrength:'Not established',divisional:participants.map(x=>({planet:x.planet,charts:x.charts}))};
 });
 return {status:'partial',reference,at:F(at)?at:null,offset:opts.birth?.utcOff??0,time:tc,tropical:trop,angles:ph.angles,rows,houses,matrix,wars:w,warComplete:pairComplete,cancellation:cancel,patterns,periods,sources:SRC};
}
const esc=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),n=x=>F(x)?x.toFixed(2):'—',h=x=>Number.isInteger(x)?'H'+x:'—',badge=(tone,label)=>'<span class="la-badge" data-la-tone="'+tone+'">'+esc(label)+'</span>',check=x=>badge(x===true?'supportive':x===false?'neutral':'undetermined',x===true?'Matched':x===false?'Not matched':'Undetermined'),det=(t,b)=>'<details class="la-domain"><summary><b>'+esc(t)+'</b></summary><div class="la-domain-body">'+b+'</div></details>',para=(t,v)=>'<p><b>'+esc(t)+':</b> '+esc(v)+'</p>',table=(heads,rows,label)=>'<div class="la-scroll" role="region" aria-label="'+esc(label)+'" tabindex="0"><table class="la-table la-kp-table"><thead><tr>'+heads.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((x,i)=>i===0?'<th scope="row">'+x+'</th>':'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const chart=x=>x?esc('D'+x.div+' '+x.sign+' '+h(x.house))+' '+badge(x.label==='Debilitated sign'?'challenging':['Exalted sign','Own sign'].includes(x.label)?'supportive':'neutral',x.label)+'<small class="la-subline">Rashi Tulya '+h(x.tulya)+'</small>':'—',date=(x,off)=>F(x)&&F(off)?new Date(x+off*HOUR).toISOString().slice(0,16).replace('T',' '):'—';
function render(r){
 if(!r?.rows)return '<section class="la-report"><h2>Planetary strength &amp; yoga validation</h2><p>'+esc(r?.reason??'Unavailable')+'</p></section>';
 const valid=r.rows.filter(x=>x.conditions),t=r.time,s=t?.solar,fmt=x=>date(x,r.offset),cNames={natonnata:'Natonnata (mean local time)',paksha:'Paksha',tribhaga:'Tribhaga',dina:'Dina',hora:'Hora',ayana:'Ayana (base)',varsha:'Varsha',maasa:'Maasa',yuddha:'Yuddha correction'};
 const detail=x=>det(x.planet+' · '+x.conditions.dignity,para('Nature and motion',x.conditions.nature+'; '+x.conditions.motion.label+'; speed '+n(x.conditions.motion.speed)+'°/day; '+x.conditions.avastha)+para('Combustion',x.conditions.combust.label+'; '+n(x.conditions.combust.angle)+'° / configured '+n(x.conditions.combust.orb)+'°')+para('Functional houses','Trines / Lagna '+(x.conditions.functional.support.join(', ')||'—')+'; dusthanas '+(x.conditions.functional.challenge.join(', ')||'—')+'; context '+(x.conditions.functional.context.join(', ')||'—'))+table(['Varga','Sign','Relationship','Virupa'],x.sthanaParts.vargas.map(v=>['D'+v.div,esc(v.signName),esc(v.relation),n(v.points)]),'Saptavargaja')+para('Sthana formula',Object.entries(x.sthanaParts).filter(([k])=>k!=='vargas').map(([k,v])=>k+' '+n(v)).join(' + ')+' = '+n(x.sthana))+table(['Kala component','Virupa'],Object.entries(x.kala).map(([k,v])=>[esc(cNames[k]),n(v)]),'Kala component audit')+para('Configured Kala subtotal',n(x.kalaSubtotal)+' ('+x.kalaKnown+'/9; '+(x.kalaComplete?'all configured components':'incomplete')+')')+para('Cheshta input',x.cheshtaSource+'; Kendra '+n(x.cheshtaKendra)+'°')+table(['Source','Arc','Aspect virupa','Nature','Signed quarter'],x.aspects.map(a=>[esc(a.source),n(a.arc),n(a.value),esc(a.nature),n(a.signed)]),'Drik screen')+para('Drik variants','Quarter screen '+n(x.drik)+'; full Jupiter/Mercury replacement sensitivity '+n(x.drikVariant)+'. Neither is certified total Drik.'));
 return '<section class="la-report la-phala"><h2>Planetary strength &amp; yoga validation · ग्रह बल</h2><p>Classical-component evidence for the selected natal horoscope. Strength, functional role, natural nature and timing are distinct. Values in virupas (60 = 1 rupa). No complete six-fold total or required-strength ratio is inferred.</p>'+
 '<h3>Six-fold strength coverage</h3>'+table(['Graha','Sthana (configured)','Dig','Kala known subtotal','Cheshta','Naisargika','Drik screen','Required (virupa)','Full total'],r.rows.map(x=>[esc(x.planet),n(x.sthana),n(x.dig),n(x.kalaSubtotal)+(x.status==='partial'?'<small class="la-subline">'+x.kalaKnown+'/9 parts</small>':''),n(x.cheshta),n(x.naisargika),n(x.drik),n(x.required),badge('undetermined','Not established')]),'Six strength components')+
 para('Birth time basis',t?fmt(t.at)+' UTC offset '+r.offset+' · mean local hour '+n(t.localMeanHour)+(s?' · '+(s.daylight?'day':'night')+' third '+(s.part+1)+' · Vara '+s.dayLord+' · Hora '+s.horaLord+(s.calendar?' · Varsha '+s.calendar.varshaLord+' · Maasa '+s.calendar.maasaLord:''):' · solar events unavailable'):'Unavailable: natal positions, time or provider not confirmed against computed profile')+
 '<h3>Ishta / Kashta · two distinct conventions</h3><p>BPHS ch. 28 continuous 1–7 ray interpretation: Ishta = 5 × (Uchcha Rasmi + Cheshta Rasmi − 2), Kashta = 60 − Ishta. The separate geometric-mean comparison uses Uchcha and Cheshta Bala, not the chapter 28 ray formula. No result is a real-world success percentage.</p>'+table(['Graha','Uchcha ray','Cheshta ray','Ishta','Kashta','Geometric Ishta / Kashta','Kendra basis'],valid.map(x=>[esc(x.planet),n(x.ray?.ucchaRasmi),n(x.ray?.cheshtaRasmi),x.ray?badge(x.ray.ishta>x.ray.kashta?'supportive':'neutral',n(x.ray.ishta)):'—',x.ray?badge(x.ray.kashta>x.ray.ishta?'challenging':'neutral',n(x.ray.kashta)):'—',n(x.geometric?.ishta)+' / '+n(x.geometric?.kashta),esc(x.cheshtaSource)]),'Ishta and Kashta')+
 '<h3>Planetary condition and divisional confirmation</h3>'+table(['Graha','D1','D9','D10 (career lens)','Natural nature','Combustion','Motion'],valid.map(x=>[esc(x.planet),...x.charts.map(chart),esc(x.conditions.nature),badge(x.conditions.combust.active?'challenging':x.conditions.combust.active===false||!x.conditions.combust.applicable?'neutral':'undetermined',x.conditions.combust.label),esc(x.conditions.motion.label)]),'Planet conditions')+valid.map(detail).join('')+
 '<h3>12 houses · lord strength and Bhavat Bhavam</h3><p>The D1 house lord and derived house lord are evaluated separately. D9/D10 signs are projected onto D1 Lagna. Repeated lords do not count twice and full Bhava Bala is not established.</p>'+table(['House','Lord / D1 house','Bhavat Bhavam / lord','D9 & D10 Tulya (lord)','D9 & D10 Tulya (derived lord)','Sthana (lord / derived)','Dasha links'],r.houses.map(x=>[h(x.house),esc(x.lord)+' / '+h(x.lordHouse),h(x.bb)+' · '+esc(x.bbLord)+' / '+h(x.bbLordHouse),h(x.d9Tulya)+' / '+h(x.d10Tulya),h(x.bbD9Tulya)+' / '+h(x.bbD10Tulya),n(x.lordSthana)+' / '+n(x.bbLordSthana),esc(x.active.join(', ')||'—')]),'Bhavat Bhavam lord evidence')+
 '<h3>Panchadha Maitri · directional fivefold relationship</h3>'+table(['From → to',...C],r.matrix.map(x=>[esc(x.planet),...x.cells.map(c=>c?badge(c.tone,c.compound)+'<small class="la-subline">'+esc(c.natural+' / '+c.temporary)+'</small>':'—')]),'Five-fold friendship matrix')+
 '<h3>Graha Yuddha · longitude candidates</h3>'+(r.wars.length?table(['Pair','Longitude gap','Latitudes','Angular separation','Northern planet','Resolution'],r.wars.map(w=>[esc(w.a+' + '+w.b),n(w.longitudeGap)+'°',n(w.latA)+'° / '+n(w.latB)+'°',n(w.angularSeparation)+'°',esc(w.northern),badge('undetermined','Unresolved')]),'Planetary war candidates'):'<p>'+ (r.warComplete?'No ≤1° longitude candidate among the five star planets.':'Incomplete star-planet positions; absence cannot be established.')+'</p>')+
 '<h3>Neechabhanga · debility mitigation</h3><p>Phaladeepika 7.26–30: lord angularity, mutual angularity and sign-lord aspect screens. A matched condition is traditionally interpreted as mitigation; original debility remains visible and no degree or strength value is overwritten.</p>'+
 '<blockquote lang="sa">स चन्द्रलग्नाद्यदि केन्द्रवर्ती</blockquote><p><a href="'+SRC.pd7+'" target="_blank" rel="noopener noreferrer">Phaladeepika 7.26 (excerpt, linked online edition)</a> · If a debilitated planet’s dispositor or exaltation-sign lord occupies an angle from Lagna or Moon, the classical mitigation criterion is met.</p>'+
 (r.cancellation.length?r.cancellation.map(x=>det(x.planet+' · '+x.dignityRetained,para('Debility / exaltation lords',x.debilityLord+' / '+x.exaltationLord)+para('Relative houses',Object.entries(x.positions).map(([k,v])=>k+' '+h(v)).join('; '))+table(['Verse','Structural check','Status'],x.checks.map(c=>[esc(c.id),esc(c.text),check(c.value)]),'Neechabhanga conditions')+para('Synthesis',x.result===true?'At least one mitigation candidate; debility retained.':x.result===false?'No selected mitigation condition matched.':'Insufficient data.'))).join(''):'<p>No debilitated classical planet recorded among available positions.</p>')+
 '<h3>Yoga formation versus activation</h3><p>Existing shastra registry conditions are reused, not rescored. D1 structural formation, D9/D10 evidence, restrictions and selected Dasha participants remain separate. Full-strength activation cannot be validated.</p>'+
 (r.patterns.length?r.patterns.map(y=>det(y.title+' · '+y.status,check(y.status==='matched'?true:y.status==='unmatched'?false:null)+para('Source',y.source)+para('Participants',y.participants.join(', '))+para('Constraints',y.constraints.join('; ')||'No listed combustion, debility or war restriction recorded on available classical participants')+para('Dasha',y.activation+' · '+(y.active.join(', ')||'—'))+table(['Planet','D1','D9','D10'],y.divisional.map(d=>[esc(d.planet),...(d.charts??[]).map(chart)]),'Yoga divisional evidence')+table(['Fact','Observed','Required','Status'],y.trace.map(t=>[esc(t.fact),esc(t.actual),esc(JSON.stringify(t.expected)),check(t.result)]),'Yoga conditions'))).join(''):'<p>Yoga registry unavailable.</p>')+
 '<h3>Selected Vimshottari periods</h3>'+table(['Level','Lord','Start (birth offset)','End (birth offset)','Ishta / Kashta (ray)','Full strength'],r.periods.map(p=>{const x=valid.find(v=>v.planet===p.lord);return [esc(p.level),esc(p.lord),esc(fmt(p.start)),esc(fmt(p.end)),n(x?.ray?.ishta)+' / '+n(x?.ray?.kashta),badge('undetermined','Not established')];}),'Dasha activation')+
 det('Sources, methods and unavailable components','<p><a href="'+SRC.b27+'" target="_blank" rel="noopener noreferrer">BPHS ch. 27</a> · <a href="'+SRC.santanam+'" target="_blank" rel="noopener noreferrer">Santanam translation, chapters 27–28</a> · <a href="'+SRC.b28+'" target="_blank" rel="noopener noreferrer">BPHS ch. 28</a>. Sthana reuses seven-varga and D1-derived friendship configuration; Dig uses matched Asc/IC/Desc/MC. Natonnata uses mean local civil solar hour, not exact apparent solar transit; Tribhaga/Dina/Hora use approximate solar boundaries, fixed-hour Hora. Ayana uses tropical quadrant segments, undoubled base; Moon Paksha undoubled. Edition/lineage variants exist. For Ch. 28 Sun Kendra this report follows the Santanam +90° reading; another online translation uses −90°. Five-planet Cheshta Kendra requires independently attributed source data and is not inferred from retrograde speed. Varsha/Maasa use the explicitly configured 360-day Savana year, 30-day month and Santanam 1860-01-01 Ahargana anchor. The printed Varsha divisor 60 is inconsistent with its ×3 weekday advance; this report uses 360 as an explicit interpretation (360 mod 7 = 3), not a claim of edition unanimity. War corrections remain unresolved for candidates; the signed aspect screens are not certified Drik. No total, ranking against Shadbala thresholds, or guaranteed outcome.</p>')+'</section>';
}
// Optional externally calculated Kendra inputs: never persist or treat
// an anonymous entered number as an ephemeris-derived value.
function inputHTML(r){
 if(!r?.rows)return '';
 return '<details class="la-domain"><summary><b>Optional: enter externally calculated Cheshta Kendra</b></summary><p>For the five non-luminary planets, enter the folded 0–180° Kendra from a reference calculation for this displayed natal chart. This enables attributed Ishta/Kashta and Cheshta entries only. Leave blank if unknown.</p><form data-strength-input><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:end">'+W.map(g=>'<label>'+g+'<br><input type="number" min="0" max="180" step="any" name="'+g+'" placeholder="Unknown" style="width:85px"></label>').join('')+'<label>Calculation source / convention<br><input type="text" name="source" maxlength="200" placeholder="Reference or method"></label><button type="submit">Apply supplied values</button></div><p data-strength-input-status role="status"></p></form></details>';
}
function bindInputs(container,natal,options,current=()=>true){
 const form=container.querySelector('[data-strength-input]'),target=container.querySelector('[data-strength-result]'),status=form?.querySelector('[data-strength-input-status]');
 if(!form||!target||!status)return;
 form.addEventListener('submit',event=>{
  event.preventDefault();if(!current()||!container.contains(form))return;
  const source=form.elements.namedItem('source').value.trim(),kendra={};
  for(const g of W){const value=form.elements.namedItem(g).value.trim();if(!value)continue;const v=Number(value);
   if(!source||!validArc(v)){status.textContent='Enter a calculation source and a valid 0–180° arc for each supplied planet.';return;}
   kendra[g]={arc:v,source};}
  try{target.innerHTML=render(evaluate(natal,{...options,kendra}));status.textContent=Object.keys(kendra).length?'Applied '+Object.keys(kendra).length+' supplied values to this displayed chart; not Swiss-derived.':'Cleared external values.';}
  catch(e){status.textContent='Could not apply reference values. '+String(e.message??e);}
 });
}
function summaryHTML(r){
 if(!r?.rows)return '';
 return '<section class="la-report la-phala">'+det('Planetary strength audit · Shadbala & Ishta/Kashta', '<p>See Predictions → Planetary strength for detailed component traces, yoga mitigation and optional external Kendra inputs. No complete six-fold total is established.</p>'+table(['Planet','Sthana','Dig','Known Kala','Cheshta','Ishta / Kashta (rays)','Full strength'],r.rows.map(x=>[esc(x.planet),n(x.sthana),n(x.dig),n(x.kalaSubtotal),n(x.cheshta),n(x.ray?.ishta)+' / '+n(x.ray?.kashta),badge('undetermined','Incomplete')]),'Natal strength summary'))+'</section>';
}
root.STRENGTH_PROFILE=Object.freeze({evaluate,render,inputHTML,bindInputs,summaryHTML,ayana,classicalKendra,ishtaKashta,geometric,localTimeContext,calendarLords,cancellation,wars});

if(typeof module!=='undefined'&&module.exports)module.exports=root.STRENGTH_PROFILE;
})(typeof window!=='undefined'?window:globalThis);
