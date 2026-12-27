/* Agent76: separate exact source rules and exploratory archetype/occupation lenses.
   No claims of empirical predictive validity. D1/D9/D10 and KP are correlated.
   Frozen categorical screen v1. No demographic, moral, fertility, health or exact identity inference. */
(function(root){'use strict';
const F=Number.isFinite,G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],C=G.slice(0,7),S=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'],L=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const mod=(n,m=12)=>(n%m+m)%m,relative=(h,origin)=>mod(h-origin)+1,absolute=(h,origin)=>mod(h+origin-2)+1,uniq=a=>[...new Set(a.filter(x=>x!==null&&x!==undefined))],inter=(a,b)=>Array.isArray(a)?a.filter(x=>b.includes(x)):[],validHouse=h=>Number.isInteger(h)&&h>=1&&h<=12;
const E=x=>String(x??'Unavailable').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hs=a=>Array.isArray(a)?a.length?a.map(x=>'H'+x).join(', '):'None':'Unavailable',ls=a=>Array.isArray(a)?a.join(', ')||'None':'Unavailable';
const FIELDS=[
 ['architecture','Architecture, planning & built environment',[3,4,5,11],['Venus','Mars','Saturn']],
 ['engineering','Engineering, science & technical research',[2,4,5,8,9],['Mars','Mercury','Saturn','Jupiter']],
 ['technology','Technology, software & information systems',[3,5,8,11],['Mercury','Rahu','Saturn']],
 ['business','Enterprise, consulting & commercial management',[2,7,10,11],['Mercury','Jupiter','Venus','Sun']],
 ['finance','Finance, accounting & resource administration',[2,6,8,11],['Mercury','Jupiter','Saturn']],
 ['public','Administration, public leadership & policy',[1,6,9,10,11],['Sun','Moon','Saturn','Jupiter']],
 ['law','Law, compliance & negotiation',[3,6,7,9],['Jupiter','Saturn','Mercury']],
 ['medicine','Healthcare profession & clinical services',[6,8,12],['Sun','Mars','Jupiter','Mercury']],
 ['education','Teaching, training & scholarship',[2,3,4,5,9],['Jupiter','Mercury']],
 ['media','Writing, media & communication',[3,5,9,11],['Mercury','Moon','Venus']],
 ['arts','Arts, design, entertainment & music',[2,3,5,11],['Venus','Moon','Mercury']],
 ['sports','Sports, physical performance & coaching',[1,3,5,6],['Mars','Sun']],
 ['logistics','Trade, logistics, transport & international work',[3,7,9,12],['Mercury','Rahu','Moon']],
 ['hospitality','Hospitality, food & customer services',[2,4,5,7],['Moon','Venus']],
 ['service','Community, social care & nonprofit service',[6,9,11,12],['Moon','Jupiter','Saturn']],
 ['spiritual','Spiritual study, philosophy & religious service',[5,9,12],['Jupiter','Ketu','Saturn']]
].map(([id,label,houses,planets])=>({id,label,houses,planets}));
const PLANET_TRAITS={Sun:'leadership, dignity and visibility',Moon:'care, emotional responsiveness and domestic connection',Mars:'initiative, direct communication and decisive action',Mercury:'curiosity, communication and adaptability',Jupiter:'learning, values and guidance',Venus:'harmony, aesthetics and cooperation',Saturn:'structure, patience and responsibility',Rahu:'novelty, unconventional environments and exploration',Ketu:'reflection, independence and simplicity'};
const ELEMENTS=['Fire','Earth','Air','Water'],MODAL=['Movable','Fixed','Dual'];
const SIGN_TRAITS=['initiative, independence and directness','steadiness, practicality and appreciation of comfort','curiosity, conversation and adaptability','care, home and emotional security','expressiveness, recognition and generosity','analysis, organization and service','balance, negotiation and aesthetics','depth, privacy and commitment','exploration, learning and ideals','responsibility, planning and perseverance','independence, networks and ideas','empathy, imagination and reflection'];
function rankGrahas(natal){if(!C.every(g=>F(natal?.planets?.[g]?.sid)))return {ak:null,amk:null,dk:null};const r=C.map(g=>({g,d:mod(natal.planets[g].sid,30)})).sort((a,b)=>b.d-a.d),safe=i=>[i-1,i+1].every(j=>!r[j]||Math.abs(r[i].d-r[j].d)>1e-8)?r[i].g:null;return {ak:safe(0),amk:safe(1),dk:safe(6),ranks:r};}
function getArudha(natal,d1,h){try{const pos=Object.fromEntries(G.map(g=>[g,{...natal.planets[g],sn:d1.planets[g].sign,deg:mod(natal.planets[g].sid,30)}]));const p=root.JYOTISH_SHARED_ENGINE?.arudhaPada(h,d1.asc,pos);return p?.status==='calculated'?p:null;}catch{return null;}}
function anchor(c,h,origin=1){
 const z=c?.houses?.[h-1];if(!z||!validHouse(z.lordHouse)||!Array.isArray(z.occupants))return null;
 const sign=z.sign,aspects=G.filter(g=>{const q=c.planets[g]?.sign;if(!Number.isInteger(q)||['Rahu','Ketu'].includes(g))return false;const offsets=[6,...(g==='Mars'?[3,7]:g==='Jupiter'?[4,8]:g==='Saturn'?[2,9]:[])];return offsets.some(x=>mod(q+x)===sign)});
 return {house:h,origin,sign,signName:S[sign],lord:z.lord,lordHouse:z.lordHouse,relativeLordHouse:relative(z.lordHouse,origin),occupants:z.occupants.slice(),aspects,anchorPlanets:uniq([z.lord,...z.occupants]),dignity:root.NATAL_HOUSE_SYNTHESIS?.dignity(z.lord,c.planets[z.lord]?.sign)??null};
}
function kpAnchor(data,kp,house,origin=1){
 const cusp=data?.cuspLords?.find(x=>x.house===house),p=kp?.profiles?.[cusp?.subLord];if(!cusp||!p)return null;
 const conv=a=>Array.isArray(a)?uniq(a.filter(validHouse).map(h=>relative(h,origin))).sort((a,b)=>a-b):null;
 return {house,origin,csl:cusp.subLord,cuspStar:cusp.nakLord??null,cuspSSL:cusp.subSubLord??null,nl:p.star,sl:p.sub,ssl:p.ssl,combined:conv(p.combined),nlHouses:conv(p.starHouses),slHouses:conv(p.subHouses),sslHouses:conv(p.sslHouses),absolute:p.combined??null};
}
function chartLens(a,f){if(!a)return {status:'unavailable',planets:[],houses:[]};const planets=inter(a.anchorPlanets,f.planets),houses=f.houses.includes(a.relativeLordHouse)?[a.relativeLordHouse]:[];
 // A relevant occupant in the actual profession house is itself a direct link; a lord
 // must also connect to a field house by its placement. Aspects stay context only.
 const occupied=inter(a.occupants,f.planets),full=occupied.length>0||(f.planets.includes(a.lord)&&houses.length>0);
 return {status:full?'matched':'unmatched',planets,houses,occupied,aspectContext:inter(a.aspects,f.planets),lord:a.lord,lordPlacement:a.relativeLordHouse};}
function kpLens(a,f){if(!a||!Array.isArray(a.combined)||!a.csl||!a.nl||!a.sl)return {status:'unavailable',houses:[],planets:[],ssl:[]};const houses=inter(a.combined,f.houses),planets=inter(uniq([a.csl,a.nl,a.sl]),f.planets),ssl=inter(a.sslHouses,f.houses);return {status:houses.length>=2&&planets.length?'matched':'unmatched',houses,planets,ssl,missing:f.houses.filter(h=>!houses.includes(h)),nl:inter(a.nlHouses,f.houses),sl:inter(a.slHouses,f.houses)};}
function jaiminiLens(ja,charts,f){if(!ja.amk||!ja.ak||!charts?.[9]||!charts?.[10])return {status:'unavailable',planets:[],houses:[]};const c9=charts[9],c10=charts[10],sign=c9.planets[ja.ak].sign,kk10=mod(sign+9),kOccupants=G.filter(g=>c9.planets[g].sign===kk10),ksLord=L[kk10],amkHouse=c10.planets[ja.amk].house;
 const planets=inter(uniq([ja.amk,ksLord,...kOccupants]),f.planets),houses=f.houses.includes(amkHouse)?[amkHouse]:[],amkLinked=f.planets.includes(ja.amk)&&(houses.length>0||amkHouse===10),kkLinked=inter(kOccupants,f.planets).length>0||(f.planets.includes(ksLord)&&f.houses.includes(mod(c9.planets[ksLord].sign-sign)+1));
 return {status:amkLinked||kkLinked?'matched':'unmatched',planets,houses,amk:ja.amk,amkHouse,karakamsha:S[sign],kk10:S[kk10],kkLord:ksLord,kkOccupants:kOccupants};}
function classify(charts,kp10,ja,{spouse=false}={}){
 const origin=spouse?7:1,h=absolute(10,origin),d1=anchor(charts?.[1],h,origin),d9=anchor(charts?.[9],h,origin),d10=spouse?null:anchor(charts?.[10],10);
 const rows=FIELDS.map(f=>{
   const lenses={KP:kpLens(kp10,f),D1:chartLens(d1,f),[spouse?'D9 derived':'D10']:chartLens(spouse?d9:d10,f)};
   if(!spouse)lenses.Jaimini=jaiminiLens(ja,charts,f);
   const n=Object.values(lenses),matched=n.filter(x=>x.status==='matched').length,available=n.filter(x=>x.status!=='unavailable').length;
   return {...f,lenses,matched,available,possible:n.length,secondary:spouse?null:chartLens(d9,f),status:available!==n.length?'incomplete':matched>=3?'convergent':matched>=2?'mixed':matched===1?'limited':'unmatched'};
 });
 // Do not rank missing data on an equal footing or break ties by arbitrary label.
 const usable=rows.filter(x=>x.available===x.possible),levels=uniq(usable.filter(x=>x.matched>0).map(x=>x.matched)).sort((a,b)=>b-a);
 for(const x of rows)x.rank=x.available===x.possible&&x.matched?levels.indexOf(x.matched)+1:null;
 rows.sort((a,b)=>(a.rank??99)-(b.rank??99)||a.label.localeCompare(b.label));
 return {rows,d1,d9,d10,kp:kp10,shortlist:rows.filter(x=>x.rank===1&&x.matched>=2).map(x=>x.id),status:rows.every(x=>x.available===x.possible)?'calculated':'partial'};
}
function sourceRows(r){
 return (r?.rows??[]).filter(x=>x.domain==='profession'&&x.static&&x.id!=='job_stable').map(x=>{const c=x.cis?.[0],sslRecovered=inter(c?.sslHouses,c?.missing??[]),slRecovered=inter(c?.subHouses,c?.missing??[]);return {id:x.id,label:x.label,status:x.status,source:x.source,section:x.section,houses:x.houses,matched:x.matchedHouseCount??0,required:x.houses.length,missing:c?.missing??[],sslRecovered,slRecovered,checks:x.checks??[],csl:c?.csl,nl:c?.star,sl:c?.sl,ssl:c?.ssl,coverage:x.coverage,ambiguity:x.ambiguity??null};}).sort((a,b)=>Number(b.status==='matched')-Number(a.status==='matched')||(b.coverage??0)-(a.coverage??0)||b.sslRecovered.length-a.sslRecovered.length||a.label.localeCompare(b.label));
}
function modeEvidence(a,kp,charts){const fs=[['Service / employment',[2,6,10,11]],['Independent enterprise / clients',[2,7,10,11]],['Consultancy / client-service hybrid',[3,6,7,10,11]]];return fs.map(([label,houses])=>{const x=inter(a?.combined,houses),kp6=inter(kp?.six?.combined,houses),kp7=inter(kp?.seven?.combined,houses),d10=charts?.[10],q=d10?.houses?.[9],links=q?[q.lordHouse,...(q.occupants.length?[10]:[])]:[];return {label,houses,matched:x,missing:houses.filter(h=>!x.includes(h)),h6:kp6,h7:kp7,d10:inter(links,houses),exact:a?.combined?x.length===houses.length:null};});}
function spouseProfile(natal,charts,data,kp,ja,source){
 const d1=anchor(charts[1],7),d9=anchor(charts[9],7),h7=kpAnchor(data,kp,7),h4=kpAnchor(data,kp,4,7),ul=ja.ul??getArudha(natal,charts[1],12),a7=getArudha(natal,charts[1],7);
 const dk=ja.dk,dkD9=dk?charts[9].planets[dk]:null;
 const traits=[d1,d9].map((a,i)=>a?{lens:i?'D9 H7':'D1 H7',sign:a.signName,element:ELEMENTS[a.sign%4],modality:MODAL[a.sign%3],symbolism:SIGN_TRAITS[a.sign],planets:a.anchorPlanets.map(g=>({planet:g,theme:PLANET_TRAITS[g]})),lord:a.lord,lordHouse:a.lordHouse,dignity:a.dignity,aspects:a.aspects}:null);
 const context=(source?.rows??[]).filter(x=>['work_partner','foreign_partner','older','love_marriage','marriage','engagement'].includes(x.id)).map(x=>({label:x.id==='foreign_partner'?'International / cross-location context (not nationality)':x.id==='older'?'Saturn / maturity context (not actual age)':x.label,status:x.status,required:x.houses,coverage:x.coverage,checks:x.checks,source:x.source,section:x.section}));
 const placements={};for(const h of [1,2,4,5,6,7,9,10,11,12]){const a=anchor(charts[1],absolute(h,7),7);placements[h]=a?{...a,relativeHouse:h}:null;}
 return {traits,dk,dkD9:dkD9?{sign:S[dkD9.sign],house:dkD9.house,theme:PLANET_TRAITS[dk]}:null,ul:ul?{sign:S[ul.sign],lord:L[ul.sign],second:S[mod(ul.sign+1)]}:null,a7:a7?{sign:S[a7.sign],lord:L[a7.sign]}:null,h7,context,placements,profession:classify(charts,h4,ja,{spouse:true})};
}
function build(natal,{charts,data,kp,source,jaimini,dasha=[]}={}){
 const K=root.KUNDLI_REPORT;if(!charts)charts=root.AGENT56_VARGAS?.build(natal)?.charts;
 if(!charts?.[1]||!charts?.[9]||!charts?.[10])return {status:'unavailable',reason:'D1, D9 and D10 chart data required.'};
 const rank=rankGrahas(natal),ja={...rank,...(jaimini??{}),dk:rank.dk};
 const h10=kpAnchor(data,kp,10),six=kpAnchor(data,kp,6),seven=kpAnchor(data,kp,7);
 const occupation=classify(charts,h10,ja),specific=sourceRows(source),spouse=spouseProfile(natal,charts,data,kp,ja,source);
 const active=dasha.map(x=>{const p=kp?.profiles?.[x.lord],h=charts[10].planets[x.lord]?.house;return {level:x.level,lord:x.lord,start:x.start,end:x.end,nl:inter(p?.starHouses,[2,3,6,7,9,10,11]),sl:inter(p?.subHouses,[2,3,6,7,9,10,11]),ssl:inter(p?.sslHouses,[2,3,6,7,9,10,11]),d10:h};});
 return {status:occupation.status==='calculated'&&spouse.profession.status==='calculated'?'calculated':'partial',occupation,specific,employment:modeEvidence(h10,{six,seven},charts),spouse,ja:{ak:ja.ak,amk:ja.amk,dk:ja.dk,karakamsa:ja.ak?S[charts[9].planets[ja.ak].sign]:null},active,offset:kp?.offset??0};
}
const badge=(status)=>{const a={matched:['#14532d','#dcfce7','Formula met'],convergent:['#14532d','#dcfce7','Convergent lenses'],mixed:['#92400e','#fef3c7','Mixed / partial'],limited:['#374151','#e5e7eb','One lens only'],unmatched:['#7f1d1d','#fee2e2','Not matched'],incomplete:['#374151','#e5e7eb','Incomplete'],unavailable:['#374151','#e5e7eb','Unavailable']}[status]??['#374151','#e5e7eb',status];return '<span style="color:'+a[0]+';background:'+a[1]+';border-radius:5px;padding:2px 6px;display:inline-block;font-weight:600">'+E(a[2])+'</span>';};
const table=(headers,rows)=>'<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr>'+headers.map(h=>'<th style="text-align:left;padding:7px;border-bottom:1px solid #a0aeb7">'+E(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td style="padding:7px;vertical-align:top;border-bottom:1px solid var(--border,#d8e0e4)">'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const det=(title,body)=>'<details style="border:1px solid var(--border,#c9d2d7);border-radius:7px;margin:5px 0;padding:8px"><summary style="cursor:pointer;font-weight:600">'+E(title)+'</summary>'+body+'</details>';
const p=s=>'<p>'+E(s)+'</p>',h=s=>'<h3>'+E(s)+'</h3>';
function anchorText(a){return a?'H'+a.house+' '+a.signName+' · lord '+a.lord+' in H'+a.lordHouse+' · occupants '+ls(a.occupants)+' · aspects '+ls(a.aspects):'Unavailable';}
function kpText(a){return a?'H'+a.house+' CSL '+a.csl+' / NL '+a.nl+' / SL '+a.sl+' / SSL '+a.ssl+' · combined '+hs(a.combined)+' · NL '+hs(a.nlHouses)+' · SL '+hs(a.slHouses)+' · SSL '+hs(a.sslHouses):'KP unavailable';}
function occupationHTML(o,{spouse=false}={}){
 const shortlist=o.rows.filter(x=>o.shortlist.includes(x.id));const lensNames=Object.keys(o.rows[0]?.lenses??{});
 return p(shortlist.length?'Leading symbolic fields (all ties retained): '+shortlist.map(x=>x.label).join(' · '):'No sufficiently complete multi-lens shortlist; type remains unresolved.')+
 p((spouse?'Derived spouse reference (H7 as H1), career house H4. Houses inside KP evidence rotated to the spouse frame; no exact profession-guide rules transferred.':'Native profession uses actual H10 CSL and D1/D10 H10 anchors. D9 and Jaimini remain named corroborating lenses.')+' '+kpText(o.kp))+
 p('D1 '+anchorText(o.d1)+' | D9 '+anchorText(o.d9)+(spouse?'':' | D10 '+anchorText(o.d10)))+
 (function(){const rows=x=>x.map(x=>[E(x.label),E((x.rank??'—')+' · '+x.matched+'/'+x.possible)+' '+badge(x.status),...lensNames.map(k=>{const q=x.lenses[k];return badge(q.status)+'<br>'+E(ls(q.planets)+' · '+hs(q.houses))+(k==='KP'&&q.ssl?.length?'<br><small>SSL '+E(hs(q.ssl))+'</small>':'');})]);const headers=['Field','Rank / matched lenses',...lensNames],lead=shortlist.length?shortlist:o.rows.slice(0,3),rest=o.rows.filter(x=>!lead.includes(x));return table(headers,rows(lead))+det('All other occupation fields ('+rest.length+')',table(headers,rows(rest)));})()+
 det('How the shortlist is formed',p('Four native lenses or three spouse-derived lenses: KP requires at least two field houses in the CSL combined list and a relevant CSL/NL/SL graha; D1/D10 (or derived D9) requires a relevant occupant or relevant house lord with a topical placement. Jaimini uses AmK with related D10 placement or the 10th from Karakamsha in D9. No vote for aspects alone or SSL; ties retained. All lenses must be available to rank; 2+ lenses needed for shortlist. These are correlated traditional observations, not probability or aptitude scores.'));
}
function render(r,part='both'){
 if(!r?.occupation)return '<section><h3>Spouse and occupation types</h3>'+p(r?.reason??'Chart unavailable')+'</section>';
 let out='<section class="pred-item a76-types" style="line-height:1.55"><p style="font-weight:600">Traditional chart archetypes only — not identification of a real person, qualification, occupation, future marriage or guaranteed outcome.</p>';
 if(part!=='spouse'){
  out+=h('Profession type · multi-lens shortlist')+occupationHTML(r.occupation)+h('Specific profession guide · exact and partial formulas')+
  p('Exact source status is preserved from Agent75. SSL/SL may cover missing required houses but do not upgrade the CSL rule; no probabilities or rank tuning.')+
  p(r.specific.some(x=>x.status==='matched')?'Complete guide formulas: '+r.specific.filter(x=>x.status==='matched').map(x=>x.label).join(' · '):'No exact profession formula matched. Closest partial guide: '+(r.specific[0]?.label??'unavailable')+(r.specific[0]?' ('+r.specific[0].matched+'/'+r.specific[0].required+' houses; missing '+hs(r.specific[0].missing)+')':''))+det('All specific profession formulas ('+r.specific.length+')',table(['Profession / source','Strict state','CSL coverage','Other layer evidence','Qualifiers'],r.specific.map(x=>[E(x.label)+'<br><small>'+E(x.source+' §'+x.section)+'</small>',badge(x.status),E(x.matched+'/'+x.required+' · missing '+hs(x.missing)),E('SL: '+hs(x.slRecovered)+'; SSL: '+hs(x.sslRecovered)),E(x.checks.map(v=>v.label+' = '+(v.pass===true?'met':v.pass===false?'not met':'unknown')).join(' · ')||'None')+(x.ambiguity?'<br>'+E(x.ambiguity):'')])))+
  h('Service / business / consultancy')+table(['Work arrangement','H10 CSL coverage','H6 CSL links','H7 CSL links','D10 H10 lord/occupant context'],r.employment.map(x=>[E(x.label),E(hs(x.matched)+'; missing '+hs(x.missing))+' '+badge(x.exact===null?'incomplete':x.exact?'matched':'unmatched'),E(hs(x.h6)),E(hs(x.h7)),E(hs(x.d10))]))+
  p('App-defined arrangement screens; neither work arrangement nor income is guaranteed. AmK '+r.ja.amk+' · Karakamsha '+r.ja.karakamsa+'.')+
  det('Selected MD / AD / PD professional house links',table(['Level / lord','NL houses','SL houses','SSL houses','D10 house'],r.active.map(x=>[E(x.level+' '+x.lord),E(hs(x.nl)),E(hs(x.sl)),E(hs(x.ssl)),E(x.d10??'—')])))+
  p('Dasha links are activation context, not a dated job offer. Use Unified timing for event windows.')+
  (root.AGENT76_TYPE_AUDIT?det('Retrospective field validation — not validated for identifying careers',p('Existing 100-person case registry. Only primary/exploratory timed birth records included; no biography-only chart substitutions. The holdout shortlist underperformed the equal-size frequency baseline. Do not apply as a reliable occupation classifier.')+table(['Birth quality / cohort','N','Top rank hits','Frequency baseline hits','Mean listed fields'],root.AGENT76_TYPE_AUDIT.summary.map(x=>[E(x.quality+' · '+x.cohort),E(x.n),E(x.firstHit+'/'+x.n),E(x.baselineSizeMatched+'/'+x.n),E((x.firstSize/x.n).toFixed(2))]))):'');
 }
 if(part!=='profession'){
  const s=r.spouse;
  out+=h('Spouse type · relationship archetype')+
  p('D1 and D9 describe relationship symbolism for the selected native. They cannot determine a real spouse’s appearance, age, nationality, behavior, identity or exact occupation.')+
  table(['Anchor','Traditional relationship emphasis','Planetary context'],s.traits.filter(Boolean).map(x=>[E(x.lens+' · '+x.sign+' · '+x.element+' / '+x.modality),E(x.symbolism),E('Lord '+x.lord+' H'+x.lordHouse+'; '+x.planets.map(y=>y.planet+': '+y.theme).join('; ')+'; aspects '+ls(x.aspects))]))+
  p('Darakaraka (7-graha) '+(s.dk??'unresolved')+(s.dkD9?' · D9 '+s.dkD9.sign+' H'+s.dkD9.house+' · '+s.dkD9.theme:'')+' | Upapada '+(s.ul?.sign??'unavailable')+' | A7 '+(s.a7?.sign??'unavailable'))+
  p(kpText(s.h7))+
  h('Relationship context from the supplied marriage guide')+table(['Theme','Source rule','Coverage / constraints'],s.context.map(x=>[E(x.label),badge(x.status),E((Array.isArray(x.required)?x.required.length:0)+' required houses · '+hs(x.required)+' · '+x.source+' §'+x.section+' · '+(x.checks??[]).map(q=>q.label+': '+(q.pass===true?'met':q.pass===false?'not met':'unknown')).join('; '))]))+
  h('Possible spouse profession · derived house screen')+occupationHTML(s.profession,{spouse:true})+
  det('Spouse-relative house chart',table(['Spouse-relative house','Natal house','Sign / lord','Lord in spouse-relative house'],Object.entries(s.placements).filter(([,a])=>a).map(([k,a])=>[E('H'+k),E('H'+a.house),E(a.signName+' / '+a.lord),E('H'+a.relativeLordHouse)])))+
  p('If a partner profile is available, select that profile to read their own profession shortlist; their actual D1/D9/D10 and independently known life history take precedence over this derived view.');
 }
 return out+'</section>';
}
function compareReports(reports,selected){if(!selected?.type76?.spouse||!Array.isArray(reports))return '';const A=selected.type76,others=reports.filter(x=>x!==selected&&x.type76?.occupation);if(!others.length)return p('Select another saved profile once to compare its own occupation themes with the derived spouse screen.');const labels=(o)=>o.rows.filter(x=>o.shortlist.includes(x.id)).map(x=>x.label);return h('Compare with calculated saved profiles')+p('Derived spouse lens versus the other profile’s own chart. These are symbolic similarities, not identification or compatibility. Saved profiles are not presumed to be a spouse.')+table(['Profile','Derived spouse themes from '+selected.name,'Other profile’s actual-chart themes','Shared field labels'],others.map(x=>[E(x.name),E(ls(labels(A.spouse.profession))),E(ls(labels(x.type76.occupation))),E(ls(labels(A.spouse.profession).filter(v=>labels(x.type76.occupation).includes(v))))]));}
function selected(part,{includeSource=false}={}){const K=root.KUNDLI_REPORT,natal=K?.selectedNatal(),at=K?.birthInstant(),reference=Date.now(),end=reference+90*86400000,birth=root.BIRTH;if(!natal)return render(null,part);const data=K.kpData(natal,birth),kp=K.kpPromiseReport(natal,{at,reference,end,data}),charts=root.AGENT56_VARGAS?.build(natal)?.charts,source=root.AGENT75_KP?.build(natal,{birth,at,reference,end,data,kp,charts});const type=build(natal,{charts,data,kp,source}),ref77=root.AGENT77_REFINEMENT?.build({charts,data,kp,type,tree:K.dateTree(at,natal.planets.Moon.sid),reference,end,offset:Number(birth?.utcOff??0)});return render(type,part)+(ref77?root.AGENT77_REFINEMENT.render(ref77,part):'')+(includeSource?root.AGENT75_KP?.render(source,part==='profession'?['business','profession']:['marriage'])??'':'');}
root.AGENT76_TYPES=Object.freeze({FIELDS,relative,absolute,rankGrahas,anchor,kpAnchor,classify,sourceRows,build,render,compareReports,selected});if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT76_TYPES;
})(typeof window!=='undefined'?window:globalThis);
