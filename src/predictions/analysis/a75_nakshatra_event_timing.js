/* Agent75 — real Moon-transit Navtara windows and cross-system timing context.
 * Uses the configured sidereal ephemeris provider; no synthetic transit speeds.
 * Navtara is descriptive traditional context, never an event trigger or probability.
 */
(function(root){'use strict';
const F=Number.isFinite,DAY=86400000,STEP=12*3600000,MAX=730*DAY,ARC=360/27;
const N=['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
const T=['Janma','Sampat','Vipat','Kshema','Pratyak','Sadhaka','Naidhana','Mitra','Param Mitra'];
const mod=(x,n=360)=>(x%n+n)%n,star=x=>F(x)?Math.min(26,Math.floor(mod(x)/ARC)):null;
const gradeOf=rows=>{const a=rows.filter(x=>x.nature==='supportive').length,b=rows.filter(x=>x.nature==='challenging').length;return a&&b?'mixed':a?'supportive':b?'challenging':'neutral';};
function sbcAt(natal,at,provider,activeDasha,options={}){
 const E=root.SARVATOBHADRA_ENGINE;
 if(!E?.evaluate||!natal?.asc||!natal?.planets)return {status:'unavailable',reason:'Sarvatobhadra engine, natal Ascendant and complete natal planets are required.'};
 try{
  const raw=provider(at),transits=raw?.positions??raw;
  if(!F(transits?.Moon?.sid))return {status:'unavailable',reason:'Transit snapshot has no sidereal Moon longitude.'};
  const report=E.evaluate({natal:natal.planets,asc:natal.asc,transits,dasha:activeDasha,options:{motion:options.motion||'rau',nature:options.nature||'rau',anchorBasis:'birth'}});
  if(!report||report.status==='unavailable')return {status:'unavailable',reason:report?.reason||'SBC evaluation unavailable.'};
  const moon=E.nak(transits.Moon.sid,true),transitStar=moon?.gridStar||N[star(transits.Moon.sid)];
  const relevant=(report.evidence||[]).filter(e=>e.mechanism==='Vedha'&&(e.planet==='Moon'||String(e.target||'').includes('Janma Nakshatra')||String(e.target||'').includes(transitStar)));
  const janma=(report.evidence||[]).filter(e=>e.mechanism==='Vedha'&&String(e.target||'').includes('Janma Nakshatra'));
  const sensitive=(report.evidence||[]).filter(e=>String(e.mechanism||'').startsWith('Sensitive'));
  return {status:report.status==='calculated'?'calculated':'partial',transitStar,transitPada:moon?.pada??null,moonTara:tara(star(natal.planets.Moon.sid),star(transits.Moon.sid)*ARC+ARC/2),grade:report.status==='calculated'?gradeOf(relevant):'undetermined',contacts:relevant.map(e=>({planet:e.planet,target:e.target,mechanism:e.mechanism,nature:e.nature,dasha:e.dasha,direction:e.direction||null})),janmaContacts:janma.map(e=>({planet:e.planet,nature:e.nature,dasha:e.dasha,direction:e.direction||null})),sensitive:sensitive.map(e=>({planet:e.planet,target:e.target,nature:e.nature,dasha:e.dasha})),gaps:report.gaps||[],convention:report.convention||null,report:{status:report.status,dasha:report.dasha,points:report.points,evidence:report.evidence,anchors:report.anchors,gaps:report.gaps,convention:report.convention}};
 }catch(error){return {status:'unavailable',reason:String(error?.message||error)};}
}
const tara=(base,target)=>{const a=star(base),b=star(target);if(a===null||b===null)return null;const count=mod(b-a,27)+1,group=(count-1)%9+1;return {count,group,name:T[group-1],tone:[2,4,6,8,9].includes(group)?'supportive':[3,5,7].includes(group)?'competing':'neutral'};};
const esc=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(x,o=0)=>F(x)?new Date(x+o*3600000).toISOString().slice(0,16).replace('T',' '):'—';
function moonAt(provider,t){const raw=provider(t);const pos=raw?.positions??raw;const x=pos?.Moon?.sid;if(!F(x))throw Error('Moon sidereal longitude unavailable from transit provider.');return mod(x);}
function build(natal,{reference,end,offset=0,provider,activeDasha=[],eventRows=[]}={}){
 const moon=natal?.planets?.Moon?.sid;
 if(!F(moon)||!F(reference)||!F(end)||end<=reference||typeof provider!=='function')return {status:'unavailable',reason:'Natal Moon, selected date range and configured transit provider are required.'};
 if(end-reference>MAX)return {status:'range-limit',reason:'Agent75 scans up to 730 days per run. Shorten the selected date range to continue.',maxDays:730};
 const sampleStep=Math.min(STEP,Math.max(60*60*1000,Math.floor((end-reference)/2))),windows=[];let t=reference,lon=moonAt(provider,t),ix=star(lon),start=reference,first=lon,samples=1;
 while(t<end){const nt=Math.min(end,t+sampleStep),nl=moonAt(provider,nt),ni=star(nl);samples++;
  if(ni!==ix){let lo=t,hi=nt;for(let k=0;k<24&&hi-lo>60000;k++){const mid=Math.floor((lo+hi)/2),mi=star(moonAt(provider,mid));if(mi===ix)lo=mid;else hi=mid;}
   const boundary=hi;windows.push({star:N[ix],starIndex:ix,longitudeAtStart:first,start,end:boundary,tara:tara(moon,ix*ARC+ARC/2)});start=boundary;first=moonAt(provider,boundary);ix=star(first);
  }
  t=nt;lon=nl;
 }
 if(start<end)windows.push({star:N[ix],starIndex:ix,longitudeAtStart:first,start,end,tara:tara(moon,ix*ARC+ARC/2)});
 const counts=Object.fromEntries(T.map(x=>[x,windows.filter(w=>w.tara?.name===x).length]));
 const sbc=windows.map(w=>{const mid=w.start+Math.floor((w.end-w.start)/2),analysis=sbcAt(natal,mid,provider,activeDasha);return {...w,sbc:analysis};});
 const sbcCounts=Object.fromEntries(['supportive','challenging','mixed','neutral','partial','unavailable'].map(k=>[k,sbc.filter(w=>(w.sbc?.status==='unavailable'?'unavailable':w.sbc?.status==='partial'?'partial':w.sbc?.grade||'neutral')===k).length]));
 const dasha=(activeDasha??[]).map(x=>({level:x.level,lord:x.lord,natalTara:tara(moon,natal?.planets?.[x.lord]?.sid)}));
 const events=(eventRows??[]).map(({e})=>({name:e?.name??e?.id??'Event',promise:e?.promise?.matched??null,timing:e?.timing?.qualifies??null}));
 return {status:'calculated',reference,end,offset,janmaStar:N[star(moon)],janmaLongitude:mod(moon),windows,sbcWindows:sbc,sbcCounts,counts,dasha,events,samples,stepHours:sampleStep/3600000,source:'Configured sidereal ephemeris; boundary refined to approximately one minute'};
}
function render(r){
 if(!r||r.status!=='calculated')return '<section class="pred-item"><b>Agent75 · Nakshatra event timing</b><p>'+esc(r?.reason??'Calculation unavailable.')+'</p></section>';
 const total=r.windows.length,summary=Object.entries(r.counts).filter(x=>x[1]).map(([k,v])=>k+': '+v).join(' · ')||'No intervals';
 const badge=x=>x===true?'<span class="a68badge a68-supportive">Matched</span>':x===false?'<span class="a68badge a68-challenging">Not matched</span>':'<span class="a68badge a68-undetermined">Unknown</span>';
 const table=(head,rows)=>'<div class="a68table" tabindex="0"><table><thead><tr>'+head.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 let html='<section class="pred-item" style="border-left:3px solid var(--violet);margin-top:14px"><div class="pred-title" style="color:var(--violet);text-align:center">🌙 Agent75 · Nakshatra-Based Predictive Event Timing</div>';
 html+='<p>Janma Nakshatra: <b>'+esc(r.janmaStar)+'</b> · '+esc(fmt(r.reference,r.offset))+' to '+esc(fmt(r.end,r.offset))+' · '+total+' Moon-Nakshatra intervals. Actual configured sidereal ephemeris; '+r.stepHours+'-hour sampling with boundary refinement.</p>';
 html+='<details open><summary>Step 1 · Actual transit Moon and Navtara windows</summary>'+table(['Transit Nakshatra','Tara from Janma','Traditional tone','Entry','Exit (exclusive)'],r.windows.map(w=>[esc(w.star),esc(w.tara?.count+' · '+w.tara?.name),esc(w.tara?.tone??'Unavailable'),esc(fmt(w.start,r.offset)),esc(fmt(w.end,r.offset))]))+'<p>'+esc(summary)+'</p></details>';
 html+='<details><summary>Step 2 · Active Dasha lords and their natal Tara</summary>'+table(['Dasha level','Active lord','Lord’s natal Tara from Janma'],r.dasha.map(x=>[esc(x.level),esc(x.lord),esc(x.natalTara?x.natalTara.count+' · '+x.natalTara.name:'Unavailable')]))+'<p>Compare the Moon’s transit Tara with the natal Tara of each active Dasha lord. These are separate traditional indicators; do not add them as independent scores.</p></details>';
 html+='<details><summary>Step 3 · Event promise and timing context</summary>'+table(['Event','Natal KP promise','MD / AD / PD alignment'],r.events.map(x=>[esc(x.name),badge(x.promise),badge(x.timing)]))+'<p>KP promise/alignment values are inherited from the existing report at its reference date; they are not recalculated for every transit interval.</p></details>';
 html+='<details><summary>Step 4 · Sarvatobhadra Chakra Vedha by transit window</summary>'+table(['Transit Nakshatra','SBC state','Relevant Vedha contacts','Janma-star contacts','Sensitive-star contacts'],(r.sbcWindows||[]).map(w=>{const z=w.sbc||{};return [esc(w.star),esc(z.status==='unavailable'?'Unavailable':z.status==='partial'?'Partial / incomplete':z.grade||'Undetermined'),esc((z.contacts||[]).map(x=>x.planet+' '+x.mechanism+' → '+x.target+' ('+x.nature+')').join('; ')||'None observed'),esc((z.janmaContacts||[]).map(x=>x.planet+' ('+x.nature+')').join('; ')||'None observed'),esc((z.sensitive||[]).map(x=>x.planet+' → '+x.target).join('; ')||'None observed')];}))+'<p>Window-level SBC is evaluated from a configured full-planet transit snapshot at the midpoint of each Moon-Nakshatra interval. A missing or partial snapshot remains explicitly unavailable/partial; no contact is not evidence that an event cannot occur.</p><p>Window classifications: '+esc(Object.entries(r.sbcCounts||{}).map(([k,v])=>k+': '+v).join(' · '))+'</p></details>';
 html+='<details><summary>Step 5 · Reading rules and limitations</summary><ul><li>Janma Tara is the natal Moon star; transit Tara is counted inclusively from it.</li><li>Sampat, Kshema, Sadhaka, Mitra and Param Mitra are traditionally treated as supportive; Vipat, Pratyak and Naidhana as challenging; Janma as context-sensitive.</li><li>A supportive Tara does not create an event promise. A challenging Tara does not cancel a strong promise.</li><li>Require agreement with the relevant Dasha, natal/divisional promise and event-specific KP significators; preserve contradictions.</li><li>No probability, guaranteed outcome, gemstone prescription or deterministic health/legal/financial claim is generated.</li></ul><p>Source: configured ephemeris provider · '+esc(r.source)+'</p></details></section>';
 return html;
}
root.AGENT75_NAKSHATRA_TIMING=Object.freeze({build,render,star,tara,sbcAt,N,T,STEP,MAX});if(typeof module==='object'&&module.exports)module.exports=root.AGENT75_NAKSHATRA_TIMING;
})(typeof window!=='undefined'?window:globalThis);
