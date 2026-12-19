/* Agent36 — supplied comprehensive horoscope-analysis guide, applied as a
 * source-labelled, non-deterministic interpretation framework. No event
 * probabilities, medical, mortality, safety or investment forecasts. */
(function(root){
'use strict';
const G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],C=G.slice(0,7);
const S=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'],L=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const MT={Mars:0,Mercury:5,Jupiter:8,Venus:6,Saturn:10},K=[1,4,7,10],T=[1,5,9],TR=[3,6,11],D=[6,8,12];
const ORDER=['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'],Y=[7,20,6,10,7,18,16,19,17];
const TOP=['identity and initiative','family, speech and resources','communication and enterprise','home, property and foundations','learning and creative pursuits','service, routines and competition','marriage, clients and agreements','shared resources and research','values, mentors and distant journeys','profession and responsibility','networks and aspirations','retreat, expenditure and completion'];
const KAR=['Sun','Jupiter','Mars','Moon','Jupiter','Mars','Venus','Saturn','Jupiter','Mercury','Jupiter','Saturn'];
const AS={Sun:[7],Moon:[7],Mars:[4,7,8],Mercury:[7],Jupiter:[5,7,9],Venus:[7],Saturn:[3,7,10],Rahu:[],Ketu:[]};
const F=Number.isFinite,mod=(x,n)=>((x%n)+n)%n,lon=x=>mod(x,360),sg=x=>F(x)?Math.floor(lon(x)/30):null,house=(s,a)=>Number.isInteger(s)&&Number.isInteger(a)?mod(s-a,12)+1:null,arc=(x,y)=>Math.abs(mod(x-y+180,360)-180);
const pos=(p,g)=>sg(p?.[g]?.sid),owned=(g,a)=>L.flatMap((x,i)=>x===g?[house(i,a)]:[]).sort((x,y)=>x-y);
const union=a=>[...new Set(a)],toneNames={supportive:'Supportive',challenging:'Challenging',mixed:'Mixed',neutral:'Context / neutral',undetermined:'Incomplete'};
function grade(ts){
 const a=ts.includes('supportive')||ts.includes('mixed'),b=ts.includes('challenging')||ts.includes('mixed');
 return ts.includes('undetermined')?'undetermined':a&&b?'mixed':a?'supportive':b?'challenging':'neutral';
}
function dms(x){
 if(!F(x))return '—';
 const sec=Math.floor(lon(x)%30*3600+1e-7);
 return Math.floor(sec/3600)+'° '+String(Math.floor(sec/60)%60).padStart(2,'0')+'′ '+String(sec%60).padStart(2,'0')+'″';
}
function signTraits(x){
 if(!F(x))return null;
 const s=sg(x),d=lon(x)%30,day=[4,5,6,7,10].includes(s),both=s===11,head=day||s===2;
 const form=[2,5,6,10].includes(s)||s===8&&d<15?'Human':[0,1,4].includes(s)||s===8&&d>=15||s===9&&d<15?'Quadruped':s===7?'Insect':'Watery';
 return {sign:s,name:S[s],degree:d,dms:dms(x),parity:s%2?'Even':'Odd',element:['Fire','Earth','Air','Water'][s%4],modality:['Movable','Fixed','Dual'][s%3],rising:both?'Ubhayodaya':head?'Sirodaya':'Prushtodaya',timeStrength:both?'Day and night':day?'Day':'Night (Gemini exception)',voice:[2,5,10].includes(s)||s===8&&d<15,form,traditionalGrowth:[3,7,11].includes(s)?'Fruitful': [2,4,5].includes(s)?'Barren':'Other',ascensionNorthern:[3,4,5,6,7,8].includes(s)?'Long (northern convention)':'Short (northern convention)'};
}
function houseClass(h,g,nature){
 if(T.includes(h))return {tone:'supportive',label:h===1?'Lagna / Trikona':h===9?'Trikona · 9th':'Trikona · 5th'};
 if(TR.includes(h))return {tone:'challenging',label:'Trishadaya · '+h};
 if(h===8)return {tone:['Sun','Moon'].includes(g)?'neutral':'challenging',label:'8th · '+(['Sun','Moon'].includes(g)?'luminary exception':'change / obligations')};
 if(K.includes(h))return {tone:'neutral',label:nature==='supportive'?'Kendra · Kendradhipatya caution':'Kendra · neutral ownership'};
 return {tone:'neutral',label:'H'+h+' · association-dependent'};
}
function functional(p,a,ph){
 const result={};
 for(const g of C){
  const ns=ph.records[g]?.nature?.tone??'undetermined',houses=owned(g,a),items=houses.map(h=>({house:h,...houseClass(h,g,ns)})),mt=MT[g]===undefined?null:house(MT[g],a);
  const yoga=houses.some(h=>[4,7,10].includes(h))&&houses.some(h=>[5,9].includes(h)),lagna=houses.includes(1),primary=items.find(x=>x.house===mt);
  const raw=grade(items.map(x=>x.tone));
  // Moolatrikona dominance is a guide convention, applied to portfolios
  // rather than conditional placement. Preserve the unweighted conflict.
  const dominant=yoga||lagna?'supportive':primary&&primary.tone!=='neutral'?primary.tone:raw;
  const neutralKendra=items.some(x=>[4,7,10].includes(x.house))&&ns==='supportive';
  result[g]={planet:g,houses,items,moolatrikonaSign:MT[g]===undefined?null:S[MT[g]],moolatrikonaHouse:mt,raw,tone:dominant,yogakaraka:yoga,lagnaLord:lagna,kendradhipatyaCaution:neutralKendra,traditional27:houses.filter(h=>h===2||h===7),natural:ns,reason:yoga?'Owns a Kendra and distinct Trikona':lagna?'Lagna ownership retained; secondary ownership still shown':primary&&primary.tone!=='neutral'?'Guide convention: Moolatrikona portfolio prioritized': 'Association-dependent ownership'};
 }
 for(const g of ['Rahu','Ketu']){
  const s=pos(p,g),h=house(s,a),r=s===null?null:L[s],co=s===null?[]:G.filter(v=>v!==g&&pos(p,v)===s),place=T.includes(h)?'supportive':TR.includes(h)||h===8?'challenging':h===null?'undetermined':'neutral';
  const assoc=co.filter(v=>C.includes(v)).map(v=>({planet:v,tone:result[v].tone}));
  const yoga=(K.includes(h)||T.includes(h))&&assoc.some(v=>result[v.planet].houses.some(i=>K.includes(i)||T.includes(i)));
  result[g]={planet:g,houses:[],items:[],moolatrikonaSign:null,moolatrikonaHouse:null,raw:place,tone:grade([place,result[r]?.tone??'undetermined',...assoc.map(v=>v.tone)]),yogakaraka:false,nodeYogaAssociation:yoga,lagnaLord:false,kendradhipatyaCaution:false,traditional27:[2,7].includes(h)?[h]:[],natural:ph.records[g]?.nature?.tone??'undetermined',dispositor:r,placement:h,associations:assoc,reason:'Node agency: placement, classical sign ruler and conjunctions; no disputed sign ownership assigned'};
 }
 return result;
}
const SW={1:6,2:2,3:4,9:5,12:2,30:1},SP={1:5,2:2,3:3,7:2.5,9:4.5,12:2,30:1},VP={Own:20,Moolatrikona:20,'Great friend':18,Friend:15,Neutral:10,Enemy:7,'Bitter enemy':5};
function vimsopaka(values,weights){
 if(!Array.isArray(values))return {total:null,entries:[]};
 const entries=Object.entries(weights).map(([d,w])=>{const v=values.find(x=>x.div===+d),pts=VP[v?.relation]??null;return {div:+d,weight:w,sign:v?.signName??null,relation:v?.relation??'Unavailable',points:pts,contribution:F(pts)?w*pts/20:null};});
 return {total:entries.every(x=>F(x.contribution))?entries.reduce((a,x)=>a+x.contribution,0):null,entries};
}
function sensitive(x,div,count){
 if(!F(x))return null;const units=12*div,v=lon(x)*div/30,nearest=Math.round(v),i=mod(Math.abs(v-nearest)<1e-10?nearest:Math.floor(v),units),target=mod(i+count-1,units),start=target*30/div,end=(target+1)*30/div;
 return {index:target+1,start,end,sign:S[sg(start+.00000001)],division:div,count};
}
function hits(segment,p){
 if(!segment)return [];
 return G.filter(g=>{const x=p?.[g]?.sid;if(!F(x))return false;return sensitive(x,segment.division,1)?.index===segment.index;});
}
function arudha(natal,p,a){
 const J=root.JYOTISH_SHARED_ENGINE;
 if(!J||!C.every(g=>F(p[g]?.sid)))return null;
 const norm=Object.fromEntries(G.filter(g=>F(p[g]?.sid)).map(g=>[g,{...p[g],sn:pos(p,g),deg:lon(p[g].sid)%30}]));
 try{return {al:J.arudhaPada(1,a,norm),ul:J.arudhaPada(12,a,norm)};}catch{return null;}
}
function jaimini(natal,p,a,X){
 const ranks=C.filter(g=>F(p[g]?.sid)).map(g=>({planet:g,degree:lon(p[g].sid)%30})).sort((a,b)=>b.degree-a.degree);
 const complete=ranks.length===7,ak=complete&&Math.abs(ranks[0].degree-ranks[1].degree)>1e-8?ranks[0].planet:null,amk=ak&&Math.abs(ranks[1].degree-ranks[2].degree)>1e-8?ranks[1].planet:null;
 const karakamsa=ak?X.varga(p[ak].sid,9):null,ar=arudha(natal,p,a);
 return {ak,amk,ranks,karakamsa,al:ar?.al??null,ul:ar?.ul??null,relative:ak?G.map(g=>{const h=house(pos(p,g),pos(p,ak));return {planet:g,house:h,capacity:h===null?null:K.includes(h)?100:[2,5,8,11].includes(h)?50:25};}):[],method:'Seven-graha advancement scheme; exact unresolved ties left incomplete; Karakamsa sign projected onto D1 as a separate lens'};
}
const PAIRS={
 Sun:{3:9,6:12,10:4,11:5},Moon:{1:5,3:9,6:12,7:2,10:4,11:8},Mars:{3:12,6:9,11:5},Mercury:{2:5,4:3,6:9,8:1,10:8,11:12},Jupiter:{2:12,5:4,7:3,9:10,11:8},Venus:{1:8,2:7,3:1,4:10,5:9,8:5,9:11,11:3,12:6},Saturn:{3:12,6:9,11:5},Rahu:{3:12,6:9,10:null,11:5},Ketu:{3:12,6:9,10:null,11:5}
};
function except(g,b){return g==='Sun'&&b==='Saturn'||g==='Saturn'&&b==='Sun'||g==='Moon'&&b==='Mercury'||g==='Mercury'&&b==='Moon'||g==='Venus'&&b==='Sun';}
function gochara(transits,moon,a,av){
 const rows=G.map(g=>{
  const x=transits?.[g]?.sid,s=sg(x),h=house(s,moon),natalHouse=house(s,a),pairs=PAIRS[g],known=h!==null,fav=known&&Object.hasOwn(pairs,h),blockedHouse=fav?pairs[h]:null;
  const incomplete=G.filter(v=>v!==g&&!except(g,v)&&!F(transits?.[v]?.sid));
  const inHouse=h=>G.filter(v=>v!==g&&!except(g,v)&&house(pos(transits,v),moon)===h);
  const blockers=known&&fav&&blockedHouse!==null?inHouse(blockedHouse):[],reverseH=known&&!fav?Object.entries(pairs).filter(([_,b])=>b===h).map(([f])=>+f):[],mitigators=union(reverseH.flatMap(inHouse));
  const verdict=!known||incomplete.length||fav&&blockedHouse===null?'undetermined':fav?blockers.length?'mixed':'supportive':mitigators.length?'mixed':'challenging';
  const bv=av?.bav?.[g],i=F(x)?Math.min(7,Math.floor((lon(x)%30)/3.75)):null,k=i===null?null:['Saturn','Jupiter','Mars','Sun','Venus','Mercury','Moon','Ascendant'][i],bindu=bv&&s!==null?bv.bindus[s]:null,contributors=bv&&s!==null?bv.contributorsBySign[s]:null;
  return {planet:g,longitude:F(x)?x:null,sign:s===null?null:S[s],house:h,natalHouse,base:known?(fav?'supportive':'challenging'):'undetermined',tone:verdict,blockedHouse,blockers,reverseH,mitigators,incomplete,unmapped:fav&&blockedHouse===null,bav:bindu,sav:av&&s!==null?av.sav[s]:null,kakshya:k,kakshyaIndex:i===null?null:i+1,binduGiven:contributors&&k?contributors.includes(k):null,contributors,average:bv?bv.total/12:null};
 });
 return rows;
}
function avData(p,a,natal){
 const AV=root.ASHTAKVARGA;if(!AV||!C.every(g=>F(p[g]?.sid)))return null;
 try{
  const bav=AV.computeAllBAV(p,a,lon(natal.asc.sid)%30,false),sav=AV.computeSAV(bav);
  if(C.some(g=>bav[g]?.total!==AV.BAV_TOTALS[g])||sav.reduce((x,y)=>x+y,0)!==337)return null;
  return {bav,sav,total:337};
 }catch{return null;}
}
function transitSnapshot(birth,reference){
 if(!F(reference)||!birth?.ayan||birth.ayan==='tropical'||!birth.ephem||!root.SBC_UI?.transitAt||birth.ephem==='swiss'&&!root.sweLoaded)return null;
 try{return root.SBC_UI.transitAt(new Date(reference),{birth});}catch{return null;}
}
function tara(index,base){
 const count=mod(index-base,27)+1,t=mod(count-1,9),name=['Janma','Sampat','Vipat','Kshema','Pratyari','Sadhaka','Naidhana','Mitra','Parama Mitra'][t];
 return {count,tara:name,tone:[2,4,6].includes(t)?'challenging':t===0?'neutral':'supportive'};
}
function dashaPairs(periods,p,ph,func){
 const md=periods.find(x=>x.level==='MD'),ad=periods.find(x=>x.level==='AD'),pd=periods.find(x=>x.level==='PD'),mn=ph.records.Moon?.placement?.star;
 return [[md,ad],[ad,pd],[md,pd]].filter(([a,b])=>a&&b).map(([x,y])=>{
  const a=x.lord,b=y.lord,qa=ph.records[a],qb=ph.records[b],r=house(pos(p,b),pos(p,a)),rev=house(pos(p,a),pos(p,b)),relations=[];
  if(a===b)relations.push('Swabhukti / same lord');
  if(r===1&&a!==b)relations.push('Same sign');
  if(qa?.placement?.lord===b||qb?.placement?.lord===a)relations.push('Rashi dispositor');
  if(qa?.placement?.star?.lord===b||qb?.placement?.star?.lord===a)relations.push('Nakshatra dispositor');
  const ab=ph.as.some(z=>z.planet===a&&z.targets.includes(b)),ba=ph.as.some(z=>z.planet===b&&z.targets.includes(a));
  if(ab||ba)relations.push(ab&&ba?'Mutual full aspect':'One-way full aspect');
  const f=func[a],g=func[b],comb=f?.houses.some(h=>[4,7,10].includes(h))&&g?.houses.some(h=>T.includes(h))||g?.houses.some(h=>[4,7,10].includes(h))&&f?.houses.some(h=>T.includes(h));
  if(comb&&a!==b)relations.push('Kendra–Trikona lordship pairing');
  const friction=[2,6,8,12].includes(r),bt=mn&&qb?.placement?.star?tara(qb.placement.star.index,mn.index):null,orderIndex=mn?ORDER.indexOf(mn.lord):-1,bi=ORDER.indexOf(b);
  return {pair:x.level+'–'+y.level,lords:[a,b],relative:r,reverse:rev,relations,friction,placementTara:bt,lordTara:orderIndex>=0&&bi>=0?tara(mod(bi-orderIndex,9),0):null,tone:r===null?'undetermined':friction&&relations.length?'mixed':friction?'challenging':comb||relations.length&&a!==b?'supportive':'neutral'};
 });
}
function frame(p,ph,ref,h){
 if(!Number.isInteger(ref))return {status:'unavailable',tone:'undetermined'};
 const s=mod(ref+h-1,12),r=L[s],q=ph.records[r],occupants=G.filter(g=>pos(p,g)===s),aspectors=C.filter(g=>AS[g].some(o=>house(s,pos(p,g))===o)),evidence=[];
 const fn=functional(p,ref,ph)[r];
 if(!q?.placement)evidence.push({planet:r,via:'Lord',tone:'undetermined'});
 else {evidence.push({planet:r,via:'Lordship',tone:fn.tone},{planet:r,via:'Dignity',tone:q.dignity.tone});if(q.combust.active)evidence.push({planet:r,via:'Combustion',tone:'challenging'});}
 for(const g of occupants)evidence.push({planet:g,via:'Occupant · natural',tone:ph.records[g]?.nature?.tone??'undetermined'});
 for(const g of aspectors)evidence.push({planet:g,via:'Full aspect · natural',tone:ph.records[g]?.nature?.tone??'undetermined'});
 const raw=grade(evidence.map(x=>x.tone));
 return {status:'calculated',sign:S[s],signIndex:s,lord:r,lordHouse:house(pos(p,r),ref),lordDignity:q?.dignity?.label??'Unavailable',rashiLord:q?.placement?.lord??null,navamsaLord:q?.placement?L[S.indexOf(q.placement.navamsa)]:null,starLord:q?.placement?.star?.lord??null,occupants,aspectors,evidence,tone:ph.missing.length?'undetermined':raw};
}
function majority(rows){
 if(rows.some(x=>x.tone==='undetermined'))return 'undetermined';
 const a=rows.filter(x=>x.tone==='supportive').length,b=rows.filter(x=>x.tone==='challenging').length;
 return a>=2?'supportive':b>=2?'challenging':rows.some(x=>x.tone==='mixed')||a&&b?'mixed':'neutral';
}
function bhavaCusps(natal,birth,ph){
 if(!ph.angles||birth?.useComputed===false||!root.KP_PLACIDUS||!root.birthJD||!root.getAyanamsa)return null;
 try{
  const jd=root.birthJD(),ayan=root.getAyanamsa(jd,birth.ayan),c=root.KP_PLACIDUS.compute(jd,birth.lat,birth.lon,ayan)?.sid;
  if(!c||![1,2,3,4,5,6,7,8,9,10,11,12].every(h=>F(c[h]))||arc(c[1],natal.asc.sid)>.05)return null;
  return c;
 }catch{return null;}
}
function bhavaDig(x,c){
 if(!F(x)||!c)return null;const s=sg(x),d=lon(x)%30;
 const zero=[2,5,6,10].includes(s)||s===8&&d<15?7:[0,1,4].includes(s)||s===9&&d<15||s===8&&d>=15?4:[3,7].includes(s)?1:10;
 return F(c[zero])?{zero,zeroLongitude:c[zero],strength:arc(x,c[zero])/3}:null;
}
// Selected non-deterministic motifs from provided guide §5.2, plus actual
// conditions. The original 144 generic lord placements stay in Agent35.
const H_RULES=[
 [[1,4,5,7,9,10],'Angular/trinal Lagna lord connects identity with self-direction, responsibility and development'],[[4,9,10],'Resource lord links family values with foundations, learning or professional responsibility'],[[3,6,11],'Effort lord emphasizes communication, practice and networks'],[[6,7],'Domestic lord links home and property themes to obligations or agreements'],[[5,6],'Learning lord emphasizes creative work or service routines'],[[6,7],'Service lord links routines with competition or partnership boundaries'],[[7,8],'Partnership lord highlights agreements or shared arrangements'],[[8,12],'Shared-resource lord links research, transition and completion'],[[1,9],'Mentor and principle themes connect strongly with personal outlook or study'],[[10,7,11],'Career lord emphasizes public duty, clients or collective objectives'],[[1,4,5,7,9,10],'Network lord connects group goals with angular/trinal activities'],[[6,8],'12th lord in another dusthana is a Vipareeta candidate only; full other conditions not evaluated']
];
// Rule-specific checks from the supplied guide §5.2. These are
// independent evidence patterns; no promised event or blanket cancellation.
function houseChecks(h,ph,a){
 const lord=i=>L[mod(a+i-1,12)],r=i=>ph.records[lord(i)],at=(i,j)=>r(i)?.house===j,
  dh=i=>r(i)?.dignity?.tone==='supportive',co=(x,y)=>ph.records[x]?.placement?.sign!==undefined&&ph.records[x]?.placement?.sign===ph.records[y]?.placement?.sign,
  q=r(h),beneficCo=g=>G.some(v=>v!==g&&co(g,v)&&ph.records[v]?.nature?.tone==='supportive'),
  maleficCo=g=>G.some(v=>v!==g&&co(g,v)&&ph.records[v]?.nature?.tone==='challenging'),
  beneficAspect=g=>ph.as.some(z=>z.targets.includes(g)&&z.tone==='supportive'),
  records=[];
 const add=(label,condition,theme)=>records.push({label,status:ph.missing.length?'undetermined':condition?'matched':'not matched',theme});
 if(h===1){add('Lagna lord dignified in angular/trinal house',dh(1)&&union([...K,...T]).includes(q?.house),'Traditional emphasis on self-direction and development');add('Lagna lord in 10th',at(1,10),'Identity and public responsibilities are connected');}
 if(h===2){add('2nd lord in 4th, exalted and with Jupiter',at(2,4)&&q?.dignity?.exSign&&co(lord(2),'Jupiter'),'Resource and domestic foundations are linked');add('2nd lord in 10th',at(2,10),'Resource administration and professional responsibilities are connected');}
 if(h===3){add('2nd lord in 3rd with natural malefic',at(2,3)&&maleficCo(lord(2)),'Communication and family-resource obligations may be competing themes');add('3rd lord dignified',dh(3),'Traditional emphasis on practical skills and self-effort');}
 if(h===4){add('4th lord dignified or benefic occupying H4',dh(4)||G.some(g=>ph.records[g]?.house===4&&ph.records[g]?.nature?.tone==='supportive'),'Home foundations and stewardship are emphasized');add('4th lord in H6 or H7',at(4,6)||at(4,7),'Domestic themes connect with service obligations or agreements');}
 if(h===5){add('5th lord in own H5',at(5,5),'Learning, creative work and teaching are highlighted');add('5th lord conjoined with distinct Kendra lord',K.some(i=>lord(i)!==lord(5)&&co(lord(i),lord(5))),'Kendra–Trikona connection candidate only, full Yoga conditions not established');}
 if(h===6){add('6th lord in H6',at(6,6),'Service and routine responsibilities are central');add('6th and 8th lords in Lagna',at(6,1)&&at(8,1),'Self-direction, service and shared obligations are linked; no health result inferred');}
 if(h===7){add('7th lord dignified with benefic association or aspect',dh(7)&&(beneficCo(lord(7))||beneficAspect(lord(7))),'Partnership and agreement themes carry traditional supportive evidence');add('7th lord combust or debilitated',q?.combust?.active||q?.dignity?.debil,'Review competing relationship and contract themes');}
 if(h===8){add('8th lord in its own H8',at(8,8),'Shared commitments and complex administrative duties are central; no complete cancellation claim');add('8th lord in H12 with malefic',at(8,12)&&maleficCo(lord(8)),'Shared obligations and completion themes intersect');}
 if(h===9){add('9th lord in Lagna',at(9,1),'Education, values and mentorship connect with personal direction');add('12th lord in H9',at(12,9),'Study and distant contexts connect with expenditure or completion');}
 if(h===10){add('10th lord dignified',dh(10),'Traditional professional capacity screen');const role={Sun:'leadership',Mercury:'commerce and communication',Venus:'design and aesthetics',Jupiter:'advisory and institutional work',Saturn:'technical and organizational work',Mars:'execution and technical initiatives',Moon:'care and responsive public work',Rahu:'innovation and unconventional projects',Ketu:'research and specialized work'};
  for(const g of G.filter(g=>ph.records[g]?.house===10))add(g+' occupies H10',true,'Professional motif: '+role[g]);add('12th lord in H10',at(12,10),'Public responsibilities and expenditure/completion intersect');}
 if(h===11){add('11th lord with benefic in angular/trinal house',union([...K,...T]).includes(q?.house)&&beneficCo(lord(11)),'Network and collective objectives receive association-based support');add('Jupiter H11, Moon H2, Venus H9',ph.records.Jupiter?.house===11&&ph.records.Moon?.house===2&&ph.records.Venus?.house===9,'Traditional multi-house resources, values and networks pattern; no income forecast');}
 if(h===12){add('12th lord in H6 or H8',at(12,6)||at(12,8),'Vipareeta Rajayoga candidate; full conditions and cancellation not established');add('12th lord in H9 or H10',at(12,9)||at(12,10),'Expenditure and closure themes connect with study or public duty');}
 return records;
}
function evaluate(natal,{phaladesh:ph,extended,reference,birth,dasha=[],transits}={}){
 if(!ph?.asc||!extended||extended.status==='unavailable'||!natal?.planets)return {status:'unavailable',reason:'Natal D1 and extended chart evidence required.'};
 const X=root.PHALADESH_EXTENDED,p=natal.planets,a=ph.asc.sign,func=functional(p,a,ph),j=jaimini(natal,p,a,X),av=avData(p,a,natal),moon=pos(p,'Moon'),sun=pos(p,'Sun');
 const periods=extended.periods.map(z=>{
  const q=ph.records[z.lord],nav=q?.placement?L[S.indexOf(q.placement.navamsa)]:null,additional=[];
  const navHouse=ph.records[nav]?.house;if(Number.isInteger(navHouse))additional.push({house:navHouse,reason:'Navamsa dispositor '+nav+' D1 occupation'});
  const stellarClients=G.filter(g=>g!==z.lord&&ph.records[g]?.placement?.star?.lord===z.lord);
  for(const g of stellarClients){const rec=ph.records[g];for(const h of union([rec.house,...rec.owned]))if(Number.isInteger(h))additional.push({house:h,reason:'Nakshatra lord of '+g+' ('+h+' occupation/ownership)' });}
  return {...z,additional,stellarClients,links:union([...z.links,...additional.map(v=>v.house)]).sort((a,b)=>a-b)};
 });
 const md=periods.find(x=>x.level==='MD');
 const tr=transits??transitSnapshot(birth,reference),go=gochara(tr,moon,a,av),cusps=bhavaCusps(natal,birth,ph);
 const refs=[['D1 Lagna',a],['Chandra Lagna',moon],['Surya Lagna',sun],['Karakamsa · D1 projection',j.karakamsa],['Arudha Lagna',j.al?.status==='calculated'?j.al.sign:null],['MD lord Lagna',md?pos(p,md.lord):null]];
 const segs=[['64th Navamsa · Lagna',natal.asc.sid,9,64],['64th Navamsa · Moon',p.Moon?.sid,9,64],['22nd Drekkana · Lagna',natal.asc.sid,3,22],['22nd Drekkana · Moon',p.Moon?.sid,3,22],['88th Pada · Moon',p.Moon?.sid,9,88]].map(([name,x,d,c])=>{const segment=sensitive(x,d,c);return {name,segment,natalHits:hits(segment,p),transitHits:tr?hits(segment,tr):null};});
 let sbc=null;
 if(tr&&root.SARVATOBHADRA_ENGINE)try{
  const e=root.SARVATOBHADRA_ENGINE.evaluate({natal:p,asc:natal.asc,transits:tr,dasha:periods,options:{motion:'rau',nature:'rau',anchorBasis:'birth'}});
  if(e.evidence)sbc={status:e.status,anchors:e.anchors,gaps:e.gaps,contacts:e.evidence.filter(x=>x.mechanism==='Vedha'&&e.anchors.some(z=>z.cell===x.cellId)).map(x=>({planet:x.planet,target:x.target,tone:x.nature,direction:x.direction,houses:x.houses})),p88:e.p88};
 }catch{}
 const planets=extended.planets.map(x=>{
  const g=x.planet,q=x.record;
  if(!q)return {planet:g,status:'unavailable',functional:func[g]};
  const navLord=L[S.indexOf(x.d9.sign)],disp=[['Rashi',q.placement.lord],['Navamsa',navLord],['Nakshatra',q.placement.star.lord]].map(([basis,lord])=>({basis,lord,house:ph.records[lord]?.house??null,dignity:ph.records[lord]?.dignity?.label??'Unavailable',functional:func[lord]?.tone??'undetermined',owned:func[lord]?.houses??[]}));
  const v=x.strength,shad=vimsopaka(v?.values,SW),sapt=vimsopaka(v?.values,SP),t=signTraits(q.placement.sid);
  const near=cusps?Array.from({length:12},(_,i)=>({house:i+1,distance:arc(q.placement.sid,cusps[i+1])})).sort((a,b)=>a.distance-b.distance)[0]:null;
  const phase=g==='Moon'&&F(p.Sun?.sid)?Math.min(30,Math.floor(mod(p.Moon.sid-p.Sun.sid,360)/12)+1):null;
  const phaseVariant=phase===null?null:{tithi:phase,tone:phase>=8&&phase<=22?'supportive':'challenging'};
  return {planet:g,traits:t,functional:func[g],dispositors:disp,avastha:q.placement.avastha,capacity:['Budding','Developing','Full traditional expression','Reduced','Dormant traditional state'][q.placement.avasthaIndex],dignity:q.dignity.label,natural:q.nature.label,combust:q.combust.label,shad,sapt,sth:v?.sthana??null,drik:x.drikScreen??null,natalBav:av?.bav?.[g]?.bindus[t.sign]??null,natalSav:av?.sav[t.sign]??null,cuspProximity:near,phaseVariant};
 });
 const houses=extended.houses.map(x=>{
  const h=x.house,f=func[x.lord],views=refs.map(([name,ref])=>({name,...frame(p,ph,ref,h)})),tri=views.slice(0,3),major=majority(tri),q=ph.records[x.lord],support=[],caution=[],info=[];
  if(f?.tone==='supportive')support.push(x.lord+' functional lordship supportive');if(f?.tone==='challenging')caution.push(x.lord+' functional lordship challenging');if(f?.raw==='mixed')info.push('Competing ownership portfolios retained');
  if(q?.dignity?.tone==='supportive')support.push(x.lord+' '+q.dignity.label);if(q?.dignity?.tone==='challenging')caution.push(x.lord+' '+q.dignity.label);
  if(q?.combust?.active)caution.push(x.lord+' combust');
  if(q?.placement?.avasthaIndex===2)support.push(x.lord+' Yuva degree state');if([3,4].includes(q?.placement?.avasthaIndex))caution.push(x.lord+' '+q.placement.avastha);
  const primary=views[0];for(const e of primary.evidence||[]){if(e.via==='Occupant · natural'||e.via==='Full aspect · natural'){if(e.tone==='supportive')support.push(e.planet+' '+e.via);if(e.tone==='challenging')caution.push(e.planet+' '+e.via);}}
  const active=periods.filter(p=>p.links.includes(h)).map(p=>({level:p.level,lord:p.lord,routes:[p.occupied===h?'occupation':null,p.owned.includes(h)?'ownership':null,p.dispositor===h?'Rashi dispositor':null,p.star===h?'Nakshatra dispositor':null,p.aspected.includes(h)?'aspect':null,...p.additional.filter(v=>v.house===h).map(v=>v.reason)].filter(Boolean)}));
  const kph=periods.map(z=>({level:z.level,lord:z.lord,star:z.kp?.starHouses?.includes(h)??null,sub:z.kp?.subHouses?.includes(h)??null,ssl:z.kp?.sslHouses?.includes(h)??null})).filter(z=>z.star||z.sub||z.ssl);
  const trans=go.filter(z=>z.natalHouse===h),relatedSbc=sbc?.contacts.filter(z=>z.houses.includes(h))??null,sav=av?.sav[mod(a+h-1,12)]??null;
  // Timing is reported separately from the permanent natal screen. Direct
  // period routes allow an inspection; transit and SAV cannot prove an event.
  const activeLords=union(active.map(z=>z.lord)),timingTrans=go.filter(z=>z.natalHouse===h||activeLords.includes(z.planet));
  const timingEvidence=[];
  for(const z of timingTrans){
   timingEvidence.push({source:z.planet+' Gochara'+(activeLords.includes(z.planet)?' · active lord':''),tone:z.tone});
   if(F(z.bav)&&F(z.average))timingEvidence.push({source:z.planet+' BAV '+z.bav+' vs own mean '+z.average.toFixed(2),tone:z.bav>z.average?'supportive':z.bav<z.average?'challenging':'neutral'});
   if(z.binduGiven!==null)timingEvidence.push({source:z.planet+' Kakshya '+z.kakshya,tone:z.binduGiven?'supportive':'challenging'});
  }
  if(F(sav)&&sav<25)timingEvidence.push({source:'Natal-area SAV below guide threshold (25)',tone:'challenging'});
  for(const z of relatedSbc??[])if(activeLords.includes(z.planet))timingEvidence.push({source:z.planet+' SBC · '+z.target,tone:toneNames[z.tone]?z.tone:'undetermined'});
  const timingTone=periods.length<3?'undetermined':!active.length?'neutral':!tr||!timingTrans.length||!av||!sbc||sbc.status!=='calculated'?'undetermined':grade(timingEvidence.map(z=>z.tone));
  const degree=cusps?bhavaDig(cusps[h],cusps):null;
  const motif=H_RULES[h-1][0].includes(x.lordHouse)?H_RULES[h-1][1]:null;
  return {house:h,topic:TOP[h-1],karaka:KAR[h-1],lord:x.lord,lordHouse:x.lordHouse,views,majority:major,support,caution,info,motif,rules:houseChecks(h,ph,a),active,kph,trans,timingEvidence,timingTone,sbcContacts:relatedSbc,sav,bb:mod(2*h-2,12)+1,dig:degree,cusp:cusps?.[h]??null,sthana:x.lordStrength,fullBhavaBala:null,tone:ph.missing.length?'undetermined':grade([major,support.length?'supportive':'neutral',caution.length?'challenging':'neutral'])};
 });
 const m=ph.records.Moon?.placement?.star,ix=m?ORDER.indexOf(m.lord):-1,elapsed=F(p.Moon?.sid)&&m?Math.max(0,Math.min(1,lon(p.Moon.sid)/(40/3)-m.index)):null;
 const balance=ix>=0&&F(elapsed)?{lord:m.lord,elapsed,remaining:1-elapsed,totalYears:Y[ix],years:(1-elapsed)*Y[ix]}:null;
 const ranking=planets.filter(x=>F(x.sapt?.total)).map(x=>({planet:x.planet,points:x.sapt.total,sthana:x.sth})).sort((x,y)=>y.points-x.points);
 return {status:!ph.missing.length&&tr&&go.every(x=>x.tone!=='undetermined')&&av?'calculated':'partial',reference,offset:extended.offset,asc:signTraits(natal.asc.sid),planets,houses,jaimini:j,segments:segs,gochara:go,ashtakvarga:av?{sav:av.sav,total:av.total,bav:Object.fromEntries(C.map(g=>[g,av.bav[g].bindus]))}:null,transitSource:tr?(transits?'Supplied selected-instant transit positions':birth.ephem==='swiss'?'Swiss Ephemeris shared provider':'Configured approximate provider'):'Transit positions unavailable',sbc,balance,periods,dashaPairs:dashaPairs(periods,p,ph,func),ranking,fullShadbala:null,fullBhavaBala:null};
}
const esc=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),num=x=>F(x)?x.toFixed(2):'—',h=x=>Number.isInteger(x)?'H'+x:'—',hl=x=>x?.length?x.map(h).join(', '):'—',ls=x=>x?.length?x.join(', '):'—',b=(t,label)=>'<span class="la-badge" data-la-tone="'+(Object.hasOwn(toneNames,t)?t:'undetermined')+'">'+esc(label??toneNames[t]??'Incomplete')+'</span>';
const table=(head,rows,label)=>'<div class="la-scroll" role="region" aria-label="'+esc(label)+'" tabindex="0"><table class="la-table la-kp-table"><thead><tr>'+head.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(x=>'<tr>'+x.map((v,i)=>i===0?'<th scope="row">'+v+'</th>':'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const para=(title,txt)=>'<p><b>'+esc(title)+':</b> '+esc(txt)+'</p>',det=(title,html,t)=>'<details class="la-domain"><summary><b>'+esc(title)+'</b>'+ (t?b(t):'')+'</summary><div class="la-domain-body">'+html+'</div></details>';
const line=x=>'<span class="la-subline">'+esc(x)+'</span>';
function funcText(f){
 if(!f)return 'Unavailable';
 return f.reason+(f.houses.length?'; '+f.items.map(i=>h(i.house)+' '+i.label).join('; '):'; '+h(f.placement)+' · '+(f.dispositor??'—'))+(f.raw==='mixed'?'; conflicting portfolios':'')+(f.kendradhipatyaCaution?'; natural benefic Kendra caution':'')+(f.nodeYogaAssociation?'; node Kendra/Trikona association candidate':'')+(f.traditional27.length?'; H2/H7 traditional association only (no mortality judgment)':'');
}
function renderHouse(x){
 const gradeText=x.tone==='mixed'?'Both supporting and demanding indications appear in the natal framework.':x.tone==='supportive'?'The selected traditional rules lean supportive.':x.tone==='challenging'?'The selected traditional rules emphasize competing obligations or adjustments.':x.tone==='undetermined'?'Missing evidence prevents a complete reading.':'No dominant interpretation from these selected rules.';
 const timing=x.active.length?x.active.map(z=>z.level+' '+z.lord+' ('+ls(z.routes)+')').join('; '):'No direct selected-period house route';
 return det('H'+x.house+' · '+x.topic,
 para('Combined natal Phaladesh',gradeText+' '+(x.motif?x.motif+'. ':'')+'Lord '+x.lord+' → '+h(x.lordHouse)+'. Karaka '+x.karaka+'. Bhavat Bhavam '+h(x.bb)+'.')+
 para('Supporting factors',ls(x.support))+para('Challenging factors',ls(x.caution))+'<h4>Guide-specific house rules · actual chart checks</h4>'+table(['Condition','Match','Traditional interpretation'],x.rules.map(z=>[esc(z.label),b(z.status==='matched'?'neutral':z.status==='undetermined'?'undetermined':'neutral',z.status),z.status==='matched'?esc(z.theme):'—']),'Guide-specific house conditions')+(x.info.length?para('Important context',ls(x.info)):'')+
 '<h4>Six reference frames · first three form Sudarshana</h4>'+table(['Reference','House sign / ruler','Ruler in','Rashi / Navamsa / star dispositors','Occupants / aspects','Screen'],x.views.map(v=>[esc(v.name),esc(v.sign)+' / '+esc(v.lord),h(v.lordHouse)+line(v.lordDignity??'—'),esc(v.rashiLord)+' / '+esc(v.navamsaLord)+' / '+esc(v.starLord),esc(ls(v.occupants))+line('Aspect: '+ls(v.aspectors)),b(v.tone)]),'House reference cross-check')+
 para('Sudarshana result','Lagna, Moon and Sun are counted once each. '+toneNames[x.majority]+'. Other frames are secondary context; independent predictive confidence is not inferred.')+
 para('Classical Dasha routes',timing)+para('Selected timing screen',toneNames[x.timingTone]+(x.active.length?' · active route recorded; transit filters remain a separate context.':' · no direct active period route.'))+(x.timingEvidence.length&&x.active.length?table(['Timing factor','Evidence'],x.timingEvidence.map(z=>[esc(z.source),b(z.tone)]),'Dasha and transit factor trace'):'')+para('KP stellar / Sub / SSL',x.kph.length?x.kph.map(k=>k.level+' '+k.lord+' · '+[k.star?'Star':null,k.sub?'Sub':null,k.ssl?'SSL':null].filter(Boolean).join('/')).join('; '):'No selected overlap or profile unavailable')+
 para('Selected transit context',x.trans.length?x.trans.map(t=>t.planet+' · Moon '+h(t.house)+' · '+toneNames[t.tone]).join('; '):'No transiting graha in this D1 sign, or positions unavailable')+
 para('SBC Vedha contacts',x.sbcContacts===null?'Unavailable':x.sbcContacts.length?x.sbcContacts.map(v=>v.planet+' · '+v.target+' · '+v.tone).join('; '):'No recorded contact for this house')+
 para('Ashtakavarga and Bhava Bala','SAV '+(x.sav??'—')+'; ruler configured Sthana '+num(x.sthana)+' virupa; separate Placidus cusp lens '+num(x.cusp)+'°; '+(x.dig?'Bhava directional component '+num(x.dig.strength)+' virupa (zero H'+x.dig.zero+', '+num(x.dig.zeroLongitude)+'°). ':'Bhava directional component unavailable. ')+'Full Bhava Bala not calculated.'),x.tone);
}
function render(r){
 if(!r||r.status==='unavailable')return '<section class="la-report"><h2>Comprehensive Phaladesh</h2><p>'+esc(r?.reason||'Unavailable')+'</p></section>';
 const fmt=x=>root.KUNDLI_REPORT?.fmt&&F(x)?root.KUNDLI_REPORT.fmt(x,r.offset):F(x)?new Date(x).toISOString():'—';
 const j=r.jaimini,ar=x=>x?.status==='calculated'?x.signName:'Unresolved',date=fmt(r.reference);
 return '<section class="la-report la-phala"><h2>Combined Phaladesh · समग्र फलादेश</h2><p class="la-intro">Natal promise, functional ownership, divisional consistency, Dasha and selected transit evidence. Traditional interpretive framework based on the supplied Comprehensive Horoscope Analysis guide; colors describe rule evidence, not actual outcomes.</p>'+
 '<div class="la-house-overview"><div><span>Lagna</span><b>'+esc(r.asc.name)+' '+esc(r.asc.dms)+'</b><small>'+esc(r.asc.modality+' · '+r.asc.element)+'</small></div><div><span>Atmakaraka / Amatyakaraka</span><b>'+esc(j.ak)+' / '+esc(j.amk)+'</b><small>Seven-graha scheme</small></div><div><span>Karakamsa / AL / UL</span><b>'+esc(S[j.karakamsa])+' / '+esc(ar(j.al))+' / '+esc(ar(j.ul))+'</b><small>Secondary reference signs</small></div><div><span>Selected transit</span><b>'+esc(date)+'</b><small>'+esc(r.transitSource)+'</small></div></div>'+
 '<h3>Final house-wise evidence</h3><p>Open a house for the six reference frames, supporting/challenging factors, Dasha routes, KP links and transit filters. The timing grade uses only houses with a selected Dasha route; relevant Gochara, BAV relative mean, Kakshya and active-lord SBC contacts are retained as separate factors. No direct route is neutral context rather than a predicted absence.</p>'+
 table(['Life area','Natal lord','Natal evidence','Sudarshana','SAV','Active period links','Timing evidence'],r.houses.map(x=>[esc(h(x.house)+' · '+x.topic),esc(x.lord)+' → '+h(x.lordHouse),b(x.tone),b(x.majority),x.sav===null?'—':b(x.sav<25?'challenging':'neutral',x.sav+' bindus'),esc(x.active.length?x.active.map(v=>v.level+' '+v.lord).join(', '):'No direct link'),b(x.timingTone)+line(x.trans.length?x.trans.map(v=>v.planet).join(', '):'No occupant')]),'All twelve combined life areas')+r.houses.map(renderHouse).join('')+
 '<h3>Functional planetary lordship</h3><p>All owned houses are retained; the guide’s Moolatrikona priority is a labeled convention. Natural nature is not interchangeable with functional nature.</p>'+
 table(['Graha / exact degree','Natural nature','House portfolios','Moolatrikona','Functional verdict','Sign / degree state'],r.planets.map(x=>[esc(x.planet)+line(x.traits?x.traits.name+' '+x.traits.dms:'Unavailable'),esc(x.natural),esc(hl(x.functional?.houses))+line(x.functional?.items.map(i=>h(i.house)+' '+i.label).join('; ')||'Node agency'),esc(x.functional?.moolatrikonaSign)+(x.functional?.moolatrikonaHouse?line(h(x.functional.moolatrikonaHouse)):''),b(x.functional?.tone,x.functional?.yogakaraka?'Yogakaraka':undefined)+line(funcText(x.functional)),esc(x.avastha)+line(x.capacity??'Unavailable')]),'Natural and functional graha classification')+
 '<h3>Three dispositors and exact-degree sign properties</h3>'+
 r.planets.map(x=>det(x.planet+' · '+(x.traits?x.traits.name+' '+x.traits.dms:'Unavailable'),x.traits?para('Sign classification',[x.traits.modality,x.traits.parity,x.traits.element,x.traits.rising,x.traits.timeStrength,x.traits.form,x.traits.voice?'Voice sign':'Other voice classification',x.traits.ascensionNorthern,'Traditional growth category: '+x.traits.traditionalGrowth].join(' · '))+para('Planet state',x.dignity+'; '+x.avastha+'; '+x.combust+'. Traditional form/growth classifications are symbolic, not anatomical or fertility assessments.')+table(['Dispositor','Lord','Natal house','Dignity','Functional nature / owned houses'],x.dispositors.map(d=>[esc(d.basis),esc(d.lord),h(d.house),esc(d.dignity),b(d.functional)+line(hl(d.owned))]),'Three dispositors')+para('Natal Ashtakavarga','Own classical BAV '+(x.natalBav??'—')+' · SAV '+(x.natalSav??'—'))+para('Cusp proximity',x.cuspProximity?'Nearest sidereal Placidus cusp '+h(x.cuspProximity.house)+' · '+num(x.cuspProximity.distance)+'°; '+(x.cuspProximity.distance<=1?'within configured 1° proximity screen.':'outside 1° screen.')+' Not a classical Sripati Bhava Sandhi calculation.':'Unavailable · no matched computed cusps')+(x.phaseVariant?para('Moon phase variant','Tithi '+x.phaseVariant.tithi+' · '+toneNames[x.phaseVariant.tone]+' under the guide’s Shukla 8 through Krishna 7 window; Agent34 waxing/waning nature is retained separately.'):''):'<p>Longitude unavailable.</p>',x.traits?x.functional?.tone:'undetermined')).join('')+
 '<h3>Vimsopaka Bala · divisional consistency</h3><p>Shadvarga and Saptavarga scores are separately calculated on a 20-point scale. The ranking is by Saptavarga Vimsopaka, not by complete Shadbala.</p>'+
 table(['Rank / Graha','Saptavarga /20','Shadvarga /20','Configured Sthana','Drishti screen'],r.ranking.map((v,i)=>{const x=r.planets.find(z=>z.planet===v.planet);return [String(i+1)+' · '+esc(v.planet),num(v.points),num(x.shad.total),num(x.sth),num(x.drik)];}),'Vimsopaka strength ranking')+
 det('Varga-by-varga calculation',r.planets.filter(x=>x.sapt?.entries.length&&Number.isFinite(x.sapt.total)).map(x=>'<h4>'+esc(x.planet)+'</h4>'+table(['Varga','Sign / relationship','Saptavarga weight','Relation points','Weighted points'],x.sapt.entries.map(z=>['D'+z.div,esc(z.sign)+' / '+esc(z.relation),num(z.weight),num(z.points),num(z.contribution)]),'Vimsopaka calculation')).join(''))+
 det('Jaimini reference details',para('Atmakaraka / Amatyakaraka',j.ak+' / '+j.amk+'; '+j.method)+table(['Graha','D1 degree in sign','House from AK','Traditional relative capacity (%)'],j.ranks.map(x=>{const a=j.relative.find(v=>v.planet===x.planet);return [esc(x.planet),num(x.degree),h(a?.house),a?.capacity??'—'];}),'Jaimini degree order')+para('Arudha Lagna',ar(j.al)+(j.al?.exception?' · '+j.al.exception:''))+para('Upapada Lagna',ar(j.ul)+(j.ul?.exception?' · '+j.ul.exception:'')))+
 '<h3>Dasha Phaladesh · relationships and timing</h3>'+(r.balance?para('Birth Dasha balance',r.balance.lord+' · remaining '+num(r.balance.remaining*100)+'% × '+r.balance.totalYears+' years = '+num(r.balance.years)+' years (before calendar-model conversion)'):'<p>Birth Dasha balance unavailable.</p>')+
 table(['Active period','Exact interval','Functional nature','Current Gochara','Classical links'],r.periods.map(x=>{const p=r.planets.find(v=>v.planet===x.lord),g=r.gochara.find(v=>v.planet===x.lord);return [esc(x.level+' '+x.lord),esc(fmt(x.start))+line('to '+fmt(x.end)),b(p?.functional?.tone),b(g?.tone)+line('Moon '+h(g?.house)),esc(hl(x.links))+line('Stellar clients: '+ls(x.stellarClients))];}),'Active Vimshottari evidence')+
 table(['Pair','Relative houses','Sambandha','Tara from placement / ruled star index','Evidence'],r.dashaPairs.map(x=>[esc(x.pair+' '+x.lords.join(' / ')),h(x.relative)+' / '+h(x.reverse)+line(x.friction?'2/12 or 6/8 tension convention':''),esc(ls(x.relations)),esc(x.placementTara?.tara)+' / '+esc(x.lordTara?.tara),b(x.tone)]),'Dasha relationships')+
 '<h3>Gochara Vedha · selected transit instant</h3><p>Moon-relative base houses, blocker and reverse blocker checks. A blocked favorable transit or mitigated challenging transit is shown as mixed, not guaranteed cancellation. The supplied node H10 pairing is missing and remains incomplete.</p>'+
 table(['Planet / sign','From Moon / D1','Base','Vedha / reverse Vedha','BAV / SAV','Kakshya / bindu','Result'],r.gochara.map(x=>[esc(x.planet)+' / '+esc(x.sign),h(x.house)+' / '+h(x.natalHouse),b(x.base),esc(x.unmapped?'No H10 node blocker specified':x.blockers.length?'Blocked by '+ls(x.blockers)+' ('+h(x.blockedHouse)+')':x.mitigators.length?'Reverse contact '+ls(x.mitigators)+' in '+hl(x.reverseH):x.blockedHouse?'No recorded blocker at '+h(x.blockedHouse):'No paired reverse contact'),esc((x.bav??'—')+' / '+(x.sav??'—'))+(F(x.average)?line('Own BAV average '+num(x.average)):''),esc(x.kakshya)+line(x.binduGiven===true?'Contributor bindu present':x.binduGiven===false?'Contributor bindu absent':'Unrated'),b(x.tone)]),'Selected Gochar and Kakshya evidence')+
 (r.ashtakvarga?det('Ashtakavarga bindu matrix · classical total 337',table(['Graha / sign',...S],Object.entries(r.ashtakvarga.bav).map(([g,v])=>[esc(g),...v.map(String)]).concat([['SAV',...r.ashtakvarga.sav.map(v=>b(v<25?'challenging':'neutral',String(v)))]]),'Unreduced BAV and SAV matrix')):'<p>Ashtakavarga unavailable: complete classical natal positions and provider required.</p>')+
 '<h3>Degree markers · reference geometry only</h3><p>Inclusive counting: 64th and 88th equal Navamsa/Pada segments, and 22nd ten-degree Drekkana. Contact does not imply death, disease, danger or an actual event.</p>'+
 table(['Marker','Zodiac segment','Exact longitude range','Natal contacts','Selected transit contacts'],r.segments.map(x=>[esc(x.name),esc(x.segment?.index)+' · '+esc(x.segment?.sign),x.segment?num(x.segment.start)+'° – '+num(x.segment.end)+'° (end exclusive)':'—',esc(ls(x.natalHits)),esc(x.transitHits===null?'Unavailable':ls(x.transitHits))]),'Sensitive segment geometry')+
 (r.sbc?det('Sarvatobhadra Chakra · natal anchor overlay',para('Anchor basis','Birth-pada sound proxy, not a verified spoken name. Natal weekday is not an independent grid Vedha anchor in the current engine.')+table(['Anchor / cell','Value','Vedha contacts'],r.sbc.anchors.map(x=>[esc(x.name)+' · '+esc(x.cell),esc(x.label),esc(ls(r.sbc.contacts.filter(v=>v.target.startsWith(x.name+' ·')).map(v=>v.planet+' ('+v.tone+')')))]),'SBC natal anchors')+(r.sbc.gaps?.length?para('Coverage',ls(r.sbc.gaps)):'')+table(['Planet','Target','Direction','Nature'],r.sbc.contacts.map(v=>[esc(v.planet),esc(v.target),esc(v.direction),b(v.tone)]),'SBC classified Vedha contacts')):'<p>SBC overlay unavailable for this selected date.</p>')+
 det('Source, conventions and coverage','<p>Supplied <i>Comprehensive Horoscope Analysis: Method, Signs, Planets, Degrees, and House-by-House Predictions</i>, sections 1–6. Added rule labels and original neutral phrasing. <a href="https://www.horasad.com/download/ebooks/BRIHAT_PARASHARA_HORA_SHASTRA_1.pdf#page=95" target="_blank" rel="noopener noreferrer">BPHS Vimsopaka reference</a> (20/18/15/10/7/5; D1 five-fold relationships across vargas as in Agent35, Moolatrikona treated as own sign). <a href="https://www.panchanga.lv/wp-content/uploads/2020/06/Phaladipika_Shri-Mantreswara.pdf#page=246" target="_blank" rel="noopener noreferrer">Phaladeepika transit reference</a> with user-guide Vedha pairs and its specific exception for Venus/Sun. Node H10 is left unresolved, as the guide has four favorable houses but three obstruction entries. Reverse pairing uses only explicitly paired adverse houses. Birth sound is not verified Namanakshatra.</p><p>Functional Moolatrikona priority, mixed-house grading, majority across three frames, and the guide’s 25-bindu SAV threshold are configured interpretive screens, not universal rules. Arudha uses shared co-lord/exception convention. Degree markers are geometry-only. Bhava directional strength is a separate Placidus cusp lens; no full total is claimed. Full Kala, Cheshta, Drik, Bhava and Shadbala, Ishta/Kashta, classical Bhava Sandhi, Pranapada and twelve Sayanadi states are not complete. Degree intervals retain Agent34’s explicitly chosen Moolatrikona variants; the guide lists alternate ranges for some planets. No medical, mortality, financial, appearance, fertility or safety outcome is inferred.</p>')+'</section>';
}
root.PHALADESH_SYNTHESIS=Object.freeze({evaluate,render,functional,signTraits,vimsopaka,sensitive,gochara,bhavaDig,tara,majority,houseChecks});
if(typeof module!=='undefined'&&module.exports)module.exports=root.PHALADESH_SYNTHESIS;
})(typeof window!=='undefined'?window:globalThis);
