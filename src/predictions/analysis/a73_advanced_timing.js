/* Agent73 — explicitly scoped experimental timing calculations.
 * Source conventions: BPHS ch46 vv17–43, see ASTRO_AGENT73 source notes.
 * No changes to existing KP/event scoring. All intervals [start,end).
 */
(function(root){'use strict';
const F=Number.isFinite,DAY=86400000,YEAR=365.25*DAY,PSYEAR=365.256364*DAY,ARC=360/27,mod=(x,n=360)=>(x%n+n)%n;
const N=['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
const SIG=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const L=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],VORDER=['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'],VY=[7,20,6,10,7,18,16,19,17];
const TARA=['Janma','Sampat','Vipat','Kshema','Pratyak','Sadhaka','Naidhana','Mitra','Param Mitra'];
const nak=x=>{if(!F(x))return null;const q=mod(x)/ARC,i=Math.min(26,Math.floor(q));return {index:i,name:N[i],fraction:q-i};};
const sign=x=>F(x)?Math.floor(mod(x)/30):null,house=(s,a)=>Number.isInteger(s)&&Number.isInteger(a)?mod(s-a,12)+1:null;
const s=(p,g)=>sign(p?.[g]?.sid);
const seq=(name,years,order,seed,dir=1)=>({name,cycle:years.reduce((a,b)=>a+b,0),order,years,seed,dir});
const SYS={
 vim:seq('Vimshottari',VY,VORDER,0),
 ashto:seq('Ashtottari',[6,15,8,17,10,19,12,21],['Sun','Moon','Mars','Mercury','Saturn','Jupiter','Rahu','Venus'],5),
 shod:seq('Shodashottari',[11,12,13,14,15,16,17,18],['Sun','Mars','Jupiter','Saturn','Ketu','Moon','Mercury','Venus'],7),
 dwad:seq('Dwadashottari',[7,9,11,13,15,17,19,21],['Sun','Jupiter','Ketu','Mercury','Rahu','Mars','Saturn','Moon'],26,-1),
 shat:seq('Shatabdika',[5,5,10,10,20,20,30],['Sun','Moon','Venus','Mercury','Jupiter','Mars','Saturn'],26),
 chatur:seq('Chaturashiti-sama',Array(7).fill(12),['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'],14),
 dwi:seq('Dwisaptati-sama',Array(8).fill(9),['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu'],18),
 trim:seq('Shattrimsha-sama',[1,2,3,4,5,6,7,8],['Moon','Sun','Jupiter','Mars','Mercury','Saturn','Venus','Rahu'],21)
};
const A0=276+2/3,A1=280+53/60+20/3600;
const edges27=Array.from({length:28},(_,i)=>i*ARC);
const edges28=[...edges27.filter(x=>Math.abs(x-280)>1e-8),A0,A1].sort((a,b)=>a-b); // native 280 boundary is inside Abhijit's span; 28 effective intervals
function gridSpan(x,use28=true){
 if(!F(x))return null;const z=mod(x),edges=use28?edges28:edges27,i=edges.findIndex(a=>a>z)-1;
 if(i<0)return null;const lo=edges[i],hi=edges[i+1],mid=(lo+hi)/2;
 return {index:i,start:lo,end:hi,name:use28&&mid>=A0&&mid<A1?'Abhijit':nak(mid).name,fraction:(z-lo)/(hi-lo)};
}
const groups=[['Ardra','Punarvasu','Pushya','Ashlesha'],['Magha','Purva Phalguni','Uttara Phalguni'],['Hasta','Chitra','Swati','Vishakha'],['Anuradha','Jyeshtha','Mula'],['Purva Ashadha','Uttara Ashadha','Abhijit','Shravana'],['Dhanishta','Shatabhisha','Purva Bhadrapada'],['Uttara Bhadrapada','Revati','Ashwini','Bharani'],['Krittika','Rohini','Mrigashira']];
function seed(key,moon){
 const t=SYS[key],n=nak(moon);if(!t||!n)return null;
 if(key==='ashto'){const a=gridSpan(moon,true),i=groups.findIndex(g=>g.includes(a.name));if(i<0)return null;return {lord:t.order[i],index:i,star:a.name,fraction:(groups[i].indexOf(a.name)+a.fraction)/groups[i].length,method:'28-star equal per-star shares; angular approximation'};}
 const i=mod(t.dir===1?n.index-t.seed:t.seed-n.index,27)%t.order.length;return {lord:t.order[i],index:i,star:n.name,fraction:n.fraction,method:'27-star angular fraction'};
}
function hora(lon){if(!F(lon))return null;const z=mod(lon);return (Math.floor(z/30)%2===0)===(z%30<15)?'Sun':'Moon';}
function eligibility(natal,charts){
 const p=natal?.planets,a=sign(natal?.asc?.sid),moon=p?.Moon?.sid,sun=p?.Sun?.sid;
 if(a===null||!F(moon)||!F(sun)||!G.every(g=>F(p?.[g]?.sid)))return [];
 const lp=L[a],sp=L[(a+6)%12],cp=L[(a+9)%12],r=s(p,'Rahu'),h=house(r,s(p,lp)),pak=mod(moon-sun)<180?'Shukla':'Krishna',hor=hora(natal.asc.sid);
 const s9=charts?.[9]?.asc??root.AGENT56_VARGAS?.segment(natal.asc.sid,9)?.sign;
 const solar=mod(sun-natal.asc.sid),day=(solar<.01||Math.abs(solar-180)<.01||solar>359.99)?null:solar>180;
 const rules=[
 ['ashto',r!==a&&[1,4,5,7,9,10].includes(h),'Rahu H'+h+' from Lagna lord '+lp+'; Rahu '+(r===a?'in':'outside')+' natal Lagna.','BPHS 46.17–23; phase variant separately displayed'],
 ['shod',(pak==='Krishna'&&hor==='Moon')||(pak==='Shukla'&&hor==='Sun'),pak+' Paksha; Lagna in '+hor+' Hora.','46.24–26'],
 ['dwad',Number.isInteger(s9)?L[s9]==='Venus':null,'D9 Lagna '+(SIG[s9]??'unavailable')+'; lord '+(L[s9]??'unavailable')+'.','46.27–28'],
 ['shat',Number.isInteger(s9)?a===s9:null,'D1 '+SIG[a]+' / D9 '+(SIG[s9]??'unavailable')+' Lagna.','46.32–34'],
 ['chatur',house(s(p,cp),a)===10,'10th lord '+cp+' in H'+house(s(p,cp),a)+'.','46.35–36'],
 ['dwi',house(s(p,lp),a)===7||house(s(p,sp),a)===1,'Lagna lord '+lp+' H'+house(s(p,lp),a)+'; 7th lord '+sp+' H'+house(s(p,sp),a)+'.','46.37–39; Sanskrit-based reciprocal criterion'],
 ['trim',day===null?null:(day&&hor==='Sun')||(!day&&hor==='Moon'),(day===null?'Near horizon; day/night uncertain':day?'Above geometric horizon (day)':'Below geometric horizon (night)')+'; Lagna '+hor+' Hora.','46.42–43; geometric day/night, not sunrise timetable']
 ];
 return rules.map(([key,eligible,reason,source])=>({key,name:SYS[key].name,cycle:SYS[key].cycle,eligible,reason,source,phaseVariant:key==='ashto'?(day===null?null:(day&&pak==='Krishna')||(!day&&pak==='Shukla')):null}));
}
function period(key,moon,at,ref,depth=5){
 const t=SYS[key],k=seed(key,moon);if(!t||!k||![at,ref].every(F)||ref<at||ref>=at+120*YEAR||!Number.isInteger(depth)||depth<1||depth>5)return null;
 let from=at-k.fraction*t.years[k.index]*YEAR,idx=k.index,to=from+t.years[idx]*YEAR,guard=0;
 while(ref>=to&&guard++<200){from=to;idx=(idx+1)%t.order.length;to=from+t.years[idx]*YEAR;}
 if(ref<from||ref>=to)return null;
 const levels=['MD','AD','PD','SD','Prana'],chain=[{level:levels[0],lord:t.order[idx],start:Math.max(at,from),end:Math.min(at+120*YEAR,to),fullStart:from,fullEnd:to}];
 for(let d=1;d<depth;d++){
  const a=from,b=to,len=b-a;let cum=0,found=null;
  for(let j=0;j<t.order.length;j++){
   const u=(idx+j)%t.order.length,st=a+len*cum/t.cycle;cum+=t.years[u];
   const en=j===t.order.length-1?b:a+len*cum/t.cycle;
   if(ref>=st&&ref<en){found={u,st,en};break;}
  }
  if(!found)return null;
  idx=found.u;from=found.st;to=found.en;chain.push({level:levels[d],lord:t.order[idx],start:Math.max(at,from),end:Math.min(at+120*YEAR,to),fullStart:from,fullEnd:to});
 }
 return {key,seed:k,chain,yearDays:365.25,cycle:t.cycle};
}
function mdWindows(key,moon,at,ref,end){
 const t=SYS[key];if(!t||!F(end)||end<=ref)return [];
 let x=period(key,moon,at,ref,1),out=[],guard=0;
 while(x&&guard++<120){const m=x.chain[0];if(m.start>=end)break;out.push({lord:m.lord,start:m.start,end:m.end,windowStart:Math.max(ref,m.start),windowEnd:Math.min(end,m.end)});if(m.end>=end)break;x=period(key,moon,at,m.end,1);}
 return out;
}
function tara(base,target){const a=nak(base),b=nak(target);if(!a||!b)return null;const count=mod(b.index-a.index,27)+1,group=(count-1)%9+1;return {count,group,name:TARA[group-1],tone:[2,4,6,8,9].includes(group)?'supportive':[3,5,7].includes(group)?'competing':'neutral'};}
function withTara(chain,natal){return chain?.map(q=>({...q,tara:tara(natal.planets.Moon.sid,natal.planets[q.lord]?.sid)}))??[];}
function psa(natal,at,reference,end,include28=true){
 const init=natal?.planets?.Saturn?.sid;if(![init,at,reference,end].every(F)||reference<at||end<=reference)return null;
 const E=root.SARVATOBHADRA_ENGINE,origin=mod(init),u=origin+3*(reference-at)/PSYEAR,limit=origin+3*(end-at)/PSYEAR;
 const dt=x=>at+(x-origin)/3*PSYEAR;
 const trace=(x)=>{const span=gridSpan(x,include28),base=Math.floor(x/360)*360,lo=base+span.start,hi=base+span.end;
  const ast=E?.nak?.((lo+hi)/2,include28),cells=E?.cells??[],get=(label,type)=>cells.find(c=>c.label===label&&c.type===type)?.id;
  const a=E?.anchors?.(natal.planets,{abhijit:include28})?.anchors?.filter(y=>y.cell)??[];
  const l=SIG[sign(natal.asc.sid)],lagna=get(l,'rashi');if(lagna)a.push({name:'Natal Lagna',label:l,cell:lagna});
  const moon=nak(natal.planets.Moon.sid);if(moon)for(const [count,key] of [[6,'Sadhaka'],[10,'Karma'],[16,'Sanghatika'],[18,'Samudayika'],[19,'Adhana'],[23,'Vainashika'],[25,'Manas'],[27,'Abhisheka']]){
   const star=N[mod(moon.index+count-1,27)],c=get(star,'nakshatra');if(c)a.push({name:key,label:star,cell:c});
  }
  const hit=ast&&E?a.flatMap(y=>[...(y.cell===ast.gridCell?['Occupation']:[]),...['Front','Vama','Dakshina'].filter(d=>E.rays(ast.gridCell,d).some(c=>c.id===y.cell))].map(direction=>({target:y.name,label:y.label,direction}))):[];
  return {star:span.name,longitude:mod(x),entry:dt(lo),exit:dt(hi),tara:tara(natal.planets.Moon.sid,mod(x)),hits:hit};
 };
 const current=trace(u),windows=[];let x=u;
 // derive next exact boundary from numerical span, not sample stepping; never loop beyond the configured 120-year study horizon
 for(let i=0;i<120&&x<limit;i++){const w=trace(x);if(!w||!F(w.exit))break;windows.push({...w,from:Math.max(reference,w.entry),to:Math.min(end,w.exit)});if(w.exit>=end)break;x=origin+3*(w.exit-at)/PSYEAR+1e-8;}
 return {current,windows,grid:include28?28:27,yearDays:365.256364,geometry:E?'Calculated': 'Unavailable'};
}
function bb(natal,transits,orb=1){
 const mo=natal?.planets?.Moon?.sid,ra=natal?.planets?.Rahu?.sid;
 if(!F(mo)||!F(ra)||!F(orb)||orb<=0||orb>5)return null;
 const arc=mod(mo-ra),p=mod(ra+arc/2),a=sign(natal?.asc?.sid),distance=(x,y)=>Math.abs(mod(x-y+180)-180);
 return {longitude:p,other:mod(p+180),arc,star:nak(p).name,sign:SIG[sign(p)],house:house(sign(p),a),orb,contacts:G.filter(g=>F(transits?.[g]?.sid)).map(g=>{const d=distance(transits[g].sid,p),opp=Math.abs(180-d);return {planet:g,distance:d,oppositeDistance:opp,hit:d<=orb?'Conjunction':opp<=orb?'Opposition':'Outside orb'};})};
}
const DOMAINS=[{name:'Childbirth / children',d:7,core:[5],competing:[6,8,12],ids:['childbirth','child','children','progeny']},{name:'Marriage / partnership',d:9,core:[7,2,11],competing:[6,8,12],ids:['marriage','relationship']},{name:'Career / promotion',d:10,core:[10,6,11,2],competing:[8,12],ids:['career','promotion','job']},{name:'Property / home',d:4,core:[4,11],competing:[8,12],ids:['property','home']},{name:'Education',d:24,core:[4,5,9],competing:[6,8,12],ids:['education','college','edu_basic','edu_higher']}];
function cross(natal,charts,transits,active,eventRows){
 const V=root.AGENT56_VARGAS;
 return DOMAINS.map(e=>{
  const c=charts?.[e.d];
  if(!c)return {...e,status:'Unavailable',lords:[],transits:[]};
  const lords=active.filter(q=>['MD','AD','PD'].includes(q.level)).map(q=>{
   const p=c.planets[q.lord],owned=c.houses.filter(h=>h.lord===q.lord).map(h=>h.house),houses=[...new Set([p?.house,...owned].filter(Number.isInteger))];
   return {level:q.level,lord:q.lord,house:p?.house??null,owned,matching:houses.filter(h=>e.core.includes(h)),competing:houses.filter(h=>e.competing.includes(h))};
  });
  const tx=['Jupiter','Saturn','Rahu','Ketu'].filter(g=>F(transits?.[g]?.sid)&&V?.segment).map(g=>{const z=V.segment(transits[g].sid,e.d),h=house(z.sign,c.asc);return {g,h,match:e.core.includes(h),competing:e.competing.includes(h)};});
  const a=lords.some(x=>x.matching.length)||tx.some(x=>x.match),b=lords.some(x=>x.competing.length)||tx.some(x=>x.competing);
  const linked=(eventRows??[]).filter(x=>e.ids.some(i=>(String(x.e?.id??'')+' '+String(x.e?.name??'')+' '+String(x.e?.guideKey??'')).toLowerCase().includes(i))).map(({e:q})=>({name:q.name,promise:q.promise?.matched,period:q.timing?.qualifies}));
  return {...e,status:a&&b?'Mixed':a?'Supportive context':b?'Competing context':'No direct link',lords,transits:tx,linked};
 });
}
function build(natal,{at,reference,end,charts,transits,eventRows,offset=0}={}){
 if(!natal?.planets||!G.every(g=>F(natal.planets[g]?.sid))||!F(natal.asc?.sid)||![at,reference,end].every(F)||reference<at||end<=reference)return null;
 const v=period('vim',natal.planets.Moon.sid,at,reference,5),active=withTara(v?.chain,natal);
 const yearIndex=Math.floor((reference-at)/PSYEAR),starIndex=(nak(natal.planets.Moon.sid).index+yearIndex)%27,annualTara={year:yearIndex+1,star:N[starIndex],...tara(natal.planets.Moon.sid,starIndex*ARC+ARC/2),start:at+yearIndex*PSYEAR,end:at+(yearIndex+1)*PSYEAR};
 const conditional=eligibility(natal,charts).map(q=>({...q,active:q.eligible?withTara(period(q.key,natal.planets.Moon.sid,at,reference,5)?.chain,natal):[],windows:q.eligible?mdWindows(q.key,natal.planets.Moon.sid,at,reference,end):[]}));
 return {at,reference,end,offset,active,annualTara,conditional,psa:psa(natal,at,reference,end),bb:bb(natal,transits),events:cross(natal,charts,transits,active,eventRows)};
}
const esc=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(x,o=0)=>F(x)&&F(o)?new Date(x+o*3600000).toISOString().slice(0,16).replace('T',' '):'—';
const statusColors={'Supportive':'supportive','Competing':'challenging','neutral':'neutral','Eligible':'supportive','Not eligible':'neutral','Undetermined':'undetermined','Mixed':'mixed','Supportive context':'supportive','Competing context':'challenging','No direct link':'neutral','Unavailable':'undetermined'};
const cell=x=>Object.hasOwn(statusColors,x)?'<span class="a68badge a68-'+statusColors[x]+'">'+esc(x)+'</span>':esc(x);
const table=(head,rows)=>'<div class="a68table"><table><thead><tr>'+head.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+cell(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const h=x=>'<h3>'+esc(x)+'</h3>',p=x=>'<p>'+esc(x)+'</p>',tone=x=>x==='supportive'||x==='Supportive context'||x===true?'Supportive':x==='competing'||x==='Competing context'||x===false?'Competing':x;
function render(r){
 if(!r)return p('Advanced timing unavailable for this profile or date.');
 const o=r.offset,tdate=x=>fmt(x,o),n=r.active.filter(x=>x.tara?.tone==='supportive').length,unique=new Set(r.active.filter(x=>x.tara?.tone==='supportive').map(x=>x.lord)).size;
 let out=h('Five-level Vimshottari + Janma Tara')+p('Reference '+tdate(r.reference)+' (UTC'+(o>=0?'+':'')+o+') • 365.25-day Dasha year. Favorable Tara matches '+n+'/'+r.active.length+' tiers; '+unique+' distinct supportive lords. Not independent probabilities.')+
 table(['Level','Lord','Start','End exclusive','Natal Tara','Traditional context'],r.active.map(x=>[x.level,x.lord,tdate(x.start),tdate(x.end),x.tara?x.tara.count+' · '+x.tara.name:'Unavailable',tone(x.tara?.tone)]));
 if(r.annualTara){const a=r.annualTara;out+=h('27-year symbolic Tara cycle')+p('Life year '+a.year+' · '+a.star+' · Tara '+a.count+' ('+a.name+') · '+tdate(a.start)+' → '+tdate(a.end)+' exclusive. One star per sidereal-year interval from natal Moon; separate from planetary Dasha.');}
 out+=h('Conditional Nakshatra Dasha applicability (D1)')+p('Only eligible D1 clocks receive exploratory period dates. Angular birth balance (not exact Moon transit-time balance), 365.25-day year. No precedence assigned; no automatic merging of clocks.')+
 table(['System','Cycle','Eligibility','Reason','Active MD / AD / PD'],r.conditional.map(x=>[x.name,x.cycle+' y',x.eligible===true?'Eligible':x.eligible===false?'Not eligible':'Undetermined',x.reason+(x.key==='ashto'?'; day/Paksha variant: '+(x.phaseVariant===true?'met':x.phaseVariant===false?'not met':'undetermined'):''),x.active.slice(0,3).map(y=>y.lord).join(' / ')||'—']));
 for(const c of r.conditional.filter(x=>x.eligible)){out+='<details><summary>'+esc(c.name)+' — five tiers and selected-range MD windows</summary>'+table(['Level','Lord','Start','End exclusive','Tara'],c.active.map(x=>[x.level,x.lord,tdate(x.start),tdate(x.end),x.tara?x.tara.count+' · '+x.tara.name:'—']))+table(['MD','Period starts','Period ends exclusive','Range overlap'],c.windows.map(x=>[x.lord,tdate(x.start),tdate(x.end),tdate(x.windowStart)+' → '+tdate(x.windowEnd)]))+p(c.source)+'</details>';}
 if(r.psa){const c=r.psa.current;out+=h('Progressed Saturn — 3°/year')+p(c.longitude.toFixed(3)+'° · '+c.star+' · current occupation '+tdate(Math.max(r.at,c.entry))+' to '+tdate(c.exit)+' (exclusive). '+r.psa.grid+'-star SBC grid; 365.256364-day year. Hypothetical all-three-direction geometric Vedhas, not the speed of actual Saturn.')+table(['Star','Range overlap from','Until exclusive','Full exit','SBC contacts: occupation / rays'],r.psa.windows.map(x=>[x.star,tdate(x.from),tdate(x.to),tdate(x.exit),x.hits.map(y=>y.target+' ('+y.direction+')').join('; ')||'None or geometry unavailable']))+p('Names and sensitive-star labels follow the supplied research convention; different SBC schools label some offsets differently. No verified name syllable supplied; name-based afflictions not inferred. This separate symbolic progression cannot establish an actual event.');}
 if(r.bb){out+=h('Bhrigu Bindu — directed Rahu → Moon arc')+p(r.bb.longitude.toFixed(3)+'° '+r.bb.sign+' · '+r.bb.star+' · H'+r.bb.house+' (opposite point '+r.bb.other.toFixed(3)+'°). Configured node mode; selected-instant geometric conjunction/opposition only, orb '+r.bb.orb+'°.')+table(['Transit planet','Distance to Bindu','Distance to opposite','Contact at reference'],r.bb.contacts.map(x=>[x.planet,x.distance.toFixed(3)+'°',x.oppositeDistance.toFixed(3)+'°',x.hit]));}
 out+=h('Event-specific divisional cross-check')+p('Separate natal lordship/placement and divisional transit screens; support and competing house associations can coexist. No event prediction percentage.')+
 table(['Life area','Varga','Supporting / competing themes','MD / AD / PD placement','Slow transit occupied houses','Existing KP context'],r.events.map(e=>[e.name,'D'+e.d+' · core H'+e.core.join('/H')+' · competing H'+e.competing.join('/H'),e.status,e.lords.map(x=>x.level+' '+x.lord+' H'+(x.house??'—')+' · supports '+(x.matching.join(',')||'—')+' · competes '+(x.competing.join(',')||'—')).join('; '),e.transits.map(x=>x.g+' H'+x.h+(x.match?' (support)':x.competing?' (competing)':'')).join('; '),e.linked.map(x=>x.name+': promise '+(x.promise===true?'matched':x.promise===false?'not matched':'unknown')+', period '+(x.period===true?'aligned':x.period===false?'not aligned':'unknown')).join('; ')||'No mapped KP row']));
 return out+p('Source conventions: BPHS chapter 46 vv17–43 (eligibility and cycles; alternatives exist), supplied research compendium (Tara and progressed Saturn), Sundaram directed midpoint convention. Panchottari, Shashtayani and exact lunar-time balance remain pending. Calculation consistency is not historical prediction accuracy.');
}
const api=Object.freeze({SYS,N,gridSpan,seed,eligible:eligibility,period,mdWindows,tara,psa,bb,cross,build,render,YEAR,PSYEAR});root.AGENT73_ADVANCED=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
