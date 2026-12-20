/* Agent44: classical placement conditions, distinct relationship groups,
   explicit caveats. Traditional interpretation; no event guarantees. */
(function(root){
'use strict';
const C=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'],ALL=[...C,'Rahu','Ketu'],A=[1,4,7,10],T=[1,5,9],D=[6,8,12],L=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'],EX={Sun:1,Moon:2,Mars:10,Mercury:6,Jupiter:4,Venus:12,Saturn:7},AS={Sun:[7],Moon:[7],Mars:[4,7,8],Mercury:[7],Jupiter:[5,7,9],Venus:[7],Saturn:[3,7,10]},MOD=(x,n=12)=>(x%n+n)%n,rel=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)?MOD(x-y)+1:null,uniq=a=>[...new Set(a)],hs=a=>uniq(a.filter(x=>Number.isInteger(x)&&x>=1&&x<=12)).sort((a,b)=>a-b),triOr=a=>a.includes(true)?true:a.includes(null)?null:false,triAnd=a=>a.includes(false)?false:a.includes(null)?null:true,yes=(x,a)=>x==null?null:a.includes(x),eq=(a,b)=>a==null||b==null?null:a===b,stat=x=>x===true?'matched':x===false?'unmatched':'incomplete',esc=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SOURCES={
 raja:{label:'BPHS, Yoga Karakas 34.11–15 (Siva edition)',url:'https://www.siva.sh/brihat-parashara-hora-shastra/34/11-15',kind:'Structural rule + explicit alternate adverse lordship'},
 dhan:{label:'BPHS, Effects of Dhan Bhava 13.5 (Siva edition)',url:'https://www.siva.sh/brihat-parashara-hora-shastra/13/5',kind:'Conservative angular-second / relative-trine-eleventh branch'},
 dhanLink:{label:'BPHS, Dhan and Labh themes; ch. 13, 22, 41',url:'https://www.siva.sh/brihat-parashara-hora-shastra/13/5',kind:'App-defined thematic association screen, not a literal verse'},
 exchange:{label:'Phaladeepika 6.32–34',url:'https://www.siva.sh/phaladeepika/6/32',kind:'Mutual sign exchange; Dainya, Khala, Maha classification'},
 neecha:{label:'Phaladeepika 7.26–30',url:'https://www.siva.sh/phaladeepika/7/26-30',kind:'Angular lord and mutual-angle cancellation screens; retained debility'},
 viparita:{label:'Phaladeepika 6.63, 65, 69; commentary',url:'https://lakshminarayanlenasia.com/articles/phaldipika.pdf#page=80',kind:'Dusthana lord in own or another dusthana; cross-dusthana variant separate'}
};
const knownHouse=x=>Number.isInteger(x)&&x>=1&&x<=12;
const THEMES=['Self-direction','Resources / family','Initiative / communication','Home / property','Children / creativity','Routine / obstacles','Relationships / business','Shared resources / transitions','Learning / mentors','Profession / recognition','Networks / gains','Expense / closure'];
function evaluate(natal,opts={}){
 const P=root.NATAL_PHALADESH,E=root.PHALADESH_EXTENDED,SH=root.SHASTRA_CHART_FACTS;
 if(!P||!E||!SH||!natal?.planets||opts.birth?.ayan==='tropical')return {status:'unavailable',reason:'Sidereal natal chart and shared engines required.',rows:[]};
 const ph=opts.phaladesh??P.evaluate(natal,{birth:opts.birth}),ex=opts.extended??E.evaluate(natal,{birth:opts.birth,phaladesh:ph}),facts=SH.normalize(natal,{...opts,phaladesh:ph,extended:ex});
 if(!facts.houses)return {status:'unavailable',reason:facts.reason,rows:[]};
 const p=facts.planets,house=facts.houses,moon=p.Moon.sign,rows=[],h=g=>p[g]?.house,sg=g=>p[g]?.sign,lo=x=>house[x]?.lord,aspect=(g,j)=>sg(g)==null||sg(j)==null?null:AS[g]?.includes(rel(sg(j),sg(g)))??false;
 const condition=(name,value,actual)=>({name,value,actual:actual??value});
 const link=(i,j)=>{const x=lo(i),y=lo(j);return {x,y,exchange:x===y?false:triAnd([eq(h(x),j),eq(h(y),i)]),conjunction:x===y?false:eq(h(x),h(y)),mutualAspect:x===y?false:triAnd([aspect(x,y),aspect(y,x)]),cross:triOr([eq(h(x),j),eq(h(y),i)])};};
 function add(id,family,title,source,participants,targets,checks,result,kind,theme,polarity='supportive',extra={}){
  const gs=uniq(participants.filter(g=>ALL.includes(g))),primary=hs(targets),details=gs.map(g=>{const q=p[g],z=ex.planets?.find(x=>x.planet===g);return {planet:g,house:q.house,owned:q.owners,dignity:ph.records[g]?.dignity?.label??null,combust:q.combust,war:ph.pairs?.some(x=>x.war&&(x.a===g||x.b===g))??null,d9:z?.d9??null,d10:z?.d10??null,sthana:q.sthana,fullStrength:null}}),
  cautions=details.flatMap(q=>[...(q.combust===true?[q.planet+' combust']:[]),...(p[q.planet].debilitated===true?[q.planet+' debilitated (sign retained)']:[]),...(q.war===true?[q.planet+' unresolved planetary war']:[]),...(!q.d9?[q.planet+' D9 unavailable']:[]),...(q.d9?.sign&&q.d9.sign===['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'][MOD(EX[q.planet]+5)]?[q.planet+' in D9 debility sign']:[])]);
  const obstacles=extra.adverseOwnership??[];
  if(obstacles.length)cautions.push('BPHS 34.15 competing lordship: '+obstacles.join(', ')+'; relation alone insufficient.');
  const status=stat(result),tone=status==='incomplete'?'undetermined':status==='unmatched'?'neutral':polarity==='challenging'?'challenging':cautions.length||polarity==='mixed'?'mixed':'supportive';
  rows.push({id,family,title,source:SOURCES[source],participants:gs,targets:primary,areas:primary.map(x=>THEMES[x-1]),checks,status,kind,theme,polarity,tone,cautions,details,...extra});
 }
 // Kendra/trikona pairs. Explicitly distinguish 9&10 from generic Raja.
 // Use only actual pairwise link (exchange, joint angular/trinal placement,
 // mutual full Graha Drishti or cross placement). Shared ruler is distinct.
 for(const i of A)for(const j of T){if(i===j)continue;
  const q=link(i,j),same=q.x===q.y,dh=i===10&&j===9,kind=dh?'Dharma-Karmadhipati':'Raja Yoga';
  const joint=triAnd([q.conjunction,yes(h(q.x),uniq([...A,...T]))]),inAngle=triOr([yes(h(q.x),T),yes(h(q.y),A)]),
   adjacent=triOr([q.exchange,joint,q.mutualAspect,q.cross,inAngle]);
  // The verse's broader cross-category placement is displayed separately;
  // for the named Dharma-Karma linkage we require an actual relationship
  // or exchange/cross placement, not merely either lord anywhere in K/T.
  const result=same?(dh||i!==j?yes(h(q.x),uniq([...A,...T])):false):triOr([q.exchange,joint,q.mutualAspect,q.cross]);
  const adverse=uniq([q.x,q.y]).flatMap(g=>p[g]?.owners?.filter(x=>[3,6,8,11,12].includes(x)).map(x=>g+' H'+x)??[]);
  add('RAJA_'+i+'_'+j,dh?'Dharma-Karma':'Raja',kind+' · H'+i+' / H'+j,'raja',[q.x,q.y],[i,j,10],[
   condition('Shared ruler',same,q.x+' / '+q.y),condition('Mutual exchange',q.exchange),condition('Conjunction in angle/trine',joint),condition('Mutual full aspect',q.mutualAspect),condition('Place in counterpart house',q.cross),condition('Shared ruler angular/trinal',same?yes(h(q.x),uniq([...A,...T])):false),condition('Broader category placement (context only)',adjacent)],result,same?'Shared-lord screen':'Relationship candidate','Traditional leadership, professional responsibility and recognition themes. Not a prediction of rank.', 'supportive',{adverseOwnership:adverse,strictRelation:result});
 }
 // Single-lord cross-category placement (BPHS 34.11); a separate
 // route avoids claiming an unrelated second participant. Exclude
 // the trivial H1-to-H1 placement and preserve adverse co-lordships.
 for(const i of uniq([...A,...T])){
  const g=lo(i),targets=i===1?[4,5,7,9,10]:A.includes(i)?T:A,where=h(g),result=yes(where,targets);
  const adverse=p[g].owners.filter(x=>[3,6,8,11,12].includes(x)).map(x=>g+' H'+x);
  add('RAJA_PLACEMENT_'+i,'Raja','Raja Yoga · H'+i+' lord cross-category placement','raja',[g],[i,...(knownHouse(where)?[where]:[]),10],
   [condition('House lord in opposite angular/trinal category',result,where)],result,'Single-lord structural candidate','Traditional professional, responsibility or recognition theme; no automatic Raja result.','supportive',{adverseOwnership:adverse});
 }
 // Dhana: explicit BPHS branch + local distinct wealth-lord links.
 const a=lo(2),b=lo(11),branch=triAnd([yes(h(a),A),yes(rel(h(b),h(a)),[5,9])]);
 add('DHANA_BPHS_13_5','Dhana','Dhana Yoga · angular 2nd / relative trine 11th','dhan',[a,b],[2,11],[condition('Second lord in angle',yes(h(a),A),h(a)),condition('Eleventh lord fifth or ninth from second lord',yes(rel(h(b),h(a)),[5,9]),rel(h(b),h(a)))],branch,'Text branch (conservative)','Resource and earning themes; neither currency amounts nor investment outcomes.');
 for(const i of [2,11])for(const j of [5,9,11]){if(i===j||i===11&&j===11)continue;const q=link(i,j),same=q.x===q.y;
  add('DHANA_'+i+'_'+j,'Dhana','Dhana house linkage · H'+i+' / H'+j,'dhanLink',[q.x,q.y],[i,j,2,11],[condition('Shared ruler',same),condition('Exchange',q.exchange),condition('Conjunction',q.conjunction),condition('Mutual full aspect',q.mutualAspect),condition('Cross placement',q.cross)],same?yes(h(q.x),[2,5,9,10,11]):triOr([q.exchange,q.conjunction,q.mutualAspect,q.cross]),'App thematic link','Resources, networks or creative expertise themes; this is a house-link screen, not a wealth guarantee.');
 }
 // Enumerate all 66 unique house-pair permutations, then classify actual
 // mutual occupancy. Same planet cannot exchange with itself.
 for(let i=1;i<=12;i++)for(let j=i+1;j<=12;j++){const q=link(i,j),type=D.includes(i)||D.includes(j)?'Dainya':i===3||j===3?'Khala':'Maha';
  add('EXCHANGE_'+i+'_'+j,'Parivartana',type+' Parivartana · H'+i+' / H'+j,'exchange',[q.x,q.y],[i,j],[condition('Different rulers',q.x!==q.y),condition(q.x+' occupies H'+j,eq(h(q.x),j),h(q.x)),condition(q.y+' occupies H'+i,eq(h(q.y),i),h(q.y))],q.exchange,'Mutual sign exchange',type==='Dainya'?'Competing obligations, resource or transition themes; preserve challenges.':type==='Khala'?'Initiative and fluctuating effort themes.':'Mutually connected life areas; combined placement context.',type==='Dainya'?'challenging':type==='Khala'?'mixed':'supportive',{exchangeClass:type});
 }
 // Only an actually debilitated graha can qualify for cancellation.
 for(const g of C){const q=p[g],debil=q.debilitated;const dl=L[MOD(EX[g]+5)],el=L[EX[g]-1],angular=k=>k==null?null:triOr([yes(h(k),A),yes(rel(sg(k),moon),A)]),mut=dl==null?null:yes(rel(sg(dl),sg(el)),A);
  const held=triOr([angular(dl),angular(el)]),checks=[condition('Actual D1 debility',debil),condition('Debility/exaltation lord angular from Lagna or Moon',held),condition('Two sign lords mutually angular',mut),condition('Debility lord aspects planet (contextual variant)',dl==null?null:aspect(dl,g))];
  const result=triAnd([debil,triOr([held,mut])]);
  add('NEECHA44_'+g,'Neechabhanga','Neechabhanga Raja Yoga · '+g,'neecha',[g],[q.house,...q.owners],checks,result,'Mitigation candidate','Possible mitigation of debility in the traditional framework; debility remains in D1, and full strength is unestablished.','mixed',{related:uniq([dl,el].filter(x=>x&&x!==g))});
 }
 for(const i of D){const g=lo(i),where=h(g),title={6:'Harsha',8:'Sarala',12:'Vimala'}[i],matched=yes(where,D),cross=where==null?null:D.includes(where)&&where!==i;
  add('VPR_'+i,'Viparita',title+' · Viparita placement','viparita',[g],[i,where],[condition('Dusthana lord occupies H6 / H8 / H12',matched,where),condition('Cross-dusthana variant (not own house)',cross)],matched,where===i?'Own dusthana variant':'Cross-dusthana candidate','Traditional resilience, handling obstacles or obligations themes; not guaranteed reversal.', 'mixed',{crossDusthana:cross});
 }
 const matched=rows.filter(r=>r.status==='matched'),groups=Object.fromEntries(uniq(rows.map(r=>r.family)).map(f=>[f,rows.filter(r=>r.family===f)]));
 // Do not eliminate changes based on contradictory associations. Preserve
 // distinct house-pair trace but group repeated planetary routes as one.
 const associationGroups=[];for(const r of matched){const key=r.participants.slice().sort().join('|');let q=associationGroups.find(z=>z.key===key);if(!q){q={key,participants:r.participants,rows:[],areas:[],tone:'neutral'};associationGroups.push(q);}q.rows.push(r.id);q.areas=hs([...q.areas,...r.targets]);}
 for(const q of associationGroups){const rr=q.rows.map(id=>matched.find(x=>x.id===id));q.tone=rr.some(r=>r.tone==='mixed')||rr.some(r=>r.tone==='supportive')&&rr.some(r=>r.tone==='challenging')?'mixed':rr.some(r=>r.tone==='challenging')?'challenging':'supportive';}
 const houses=Array.from({length:12},(_,i)=>{const h=i+1,rr=matched.filter(r=>r.targets.includes(h)),g=associationGroups.filter(x=>x.areas.includes(h));return {house:h,title:THEMES[i],positive:rr.filter(x=>x.tone==='supportive').map(x=>x.id),cautions:rr.filter(x=>x.tone==='challenging'||x.tone==='mixed').map(x=>x.id),groups:g.map(z=>z.key),tone:rr.some(x=>x.tone==='mixed')||rr.some(x=>x.tone==='supportive')&&rr.some(x=>x.tone==='challenging')?'mixed':rr.some(x=>x.tone==='challenging')?'challenging':rr.length?'supportive':'neutral'};});
 return {status:rows.some(r=>r.status==='incomplete')?'partial':'calculated',rows,groups:Object.fromEntries(Object.keys(groups).map(f=>[f,{total:groups[f].length,matched:groups[f].filter(r=>r.status==='matched').length,incomplete:groups[f].filter(r=>r.status==='incomplete').length}])),associationGroups,houses,matched:matched.length,fullShadbala:null};
}
function render(r){if(!r?.rows?.length)return '<p>'+esc(r?.reason??'Expanded yoga data unavailable.')+'</p>';
 const badge=(t,x)=>'<span class="la-badge" data-la-tone="'+esc(t)+'">'+esc(x??t)+'</span>',table=(hh,rr)=>'<div class="la-scroll" tabindex="0"><table class="la-table"><thead><tr>'+hh.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rr.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>',detail=(title,body)=>'<details class="la-domain"><summary>'+title+'</summary>'+body+'</details>';
 return '<section class="la-report la-phala"><h2>Expanded classical yoga formation</h2><p>'+r.matched+' matched placement screens / '+r.rows.length+' tests; '+r.associationGroups.length+' distinct primary-planet groups. Classical patterns and local thematic candidates are differentiated; repeated association is not multiple votes.</p>'+
 table(['Family','Checked','Matched','Incomplete'],Object.entries(r.groups).map(([f,g])=>[esc(f),g.total,g.matched,g.incomplete]))+
 '<h3>Combined Phaladesh · life areas</h3>'+table(['House','Theme','Symbolic assessment','Matched routes'],r.houses.map(h=>[h.house,esc(h.title),badge(h.tone),esc([...h.positive,...h.cautions].join(', ')||'None')]))+
 Object.keys(r.groups).map(f=>{const rr=r.rows.filter(x=>x.family===f);return detail(esc(f)+' · '+r.groups[f].matched+' matches',rr.filter(x=>x.status!=='unmatched').map(x=>detail(esc(x.title)+' '+badge(x.tone,x.status),'<p>'+esc(x.kind)+' · '+esc(x.theme)+'</p><p><b>Source:</b> <a target="_blank" rel="noopener" href="'+esc(x.source.url)+'">'+esc(x.source.label)+'</a> · '+esc(x.source.kind)+'</p><p><b>Life areas:</b> '+esc(x.areas.join(', '))+' · <b>Primary Dasha participants:</b> '+esc(x.participants.join(', '))+'</p><p>'+esc(x.cautions.join('; ')||'No listed restrictions; full Shadbala still unknown.')+'</p>'+table(['Condition','Observed','Check'],x.checks.map(c=>[esc(c.name),esc(c.actual),badge(c.value===true?'supportive':c.value===false?'neutral':'undetermined',c.value===true?'Pass':c.value===false?'No':'Context / unknown')]))+table(['Planet','D1 / condition','D9 / D10','Partial Sthana'],x.details.map(q=>[esc(q.planet),esc('H'+q.house+' · '+q.dignity),esc((q.d9?.sign??'—')+' / '+(q.d10?.sign??'—')),Number.isFinite(q.sthana)?q.sthana.toFixed(2):'—'])))).join('')+detail('Unmatched conditions ('+rr.filter(x=>x.status==='unmatched').length+')',table(['Screen','Primary grahas','Checks'],rr.filter(x=>x.status==='unmatched').map(x=>[esc(x.title),esc(x.participants.join(', ')),esc(x.checks.map(c=>c.name+': '+String(c.actual)).join(' · '))]))));}).join('')+
 '<p>Formation is not fruition. The 120-year graph and yoga timeline expose actual active lords. These are traditional interpretive checks, not scientific event predictions.</p></section>';
}
root.EXPANDED_CLASSICAL_YOGAS=Object.freeze({evaluate,render,SOURCES});if(typeof module!=='undefined'&&module.exports)module.exports=root.EXPANDED_CLASSICAL_YOGAS;
})(typeof window!=='undefined'?window:globalThis);
