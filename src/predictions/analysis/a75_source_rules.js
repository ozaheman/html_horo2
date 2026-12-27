/* Agent75: user-supplied KP/Nadi references, separate from legacy rules.
   These are traditional formula matches, not empirically calibrated outcomes. */
(function(root){'use strict';
const G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const files={business:'business-kp-astrology.md',profession:'profession-kp-astrology.md',marriage:'marriage-kp-astrology.md',master:'master-kp-astrology-guide.md'};
const earth=[2,6,10],fixed=[2,5,8,11],dual=[3,6,9,12],movable=[1,4,7,10];
const rules=[];
function add(domain,section,id,label,cusps,houses,tone,extra={}){
 rules.push({id,domain,source:files[domain],section,label,cusps:Array.isArray(cusps)?cusps:[cusps],houses,tone,...extra});
}
// Business §2–4; positive commercial promises remain in the prior engine.
add('business','2','biz_repeated','Recurring business difficulties',10,[5,8],'caution');
add('business','2','biz_loss','Business loss / obstacles',10,[5,8,12],'caution',{signs:earth});
add('business','2','biz_fixed','Client-flow stagnation indicator',10,[],'caution',{signs:fixed,static:true});
add('business','2','biz_interrupt','Operational interruptions',10,[5,10],'caution');
add('business','3','biz_no_improve','Slow improvement',10,[2,5,10,12],'caution',{related:['Saturn'],extraCusps:[7]});
add('business','3','biz_work_loss','Work / contract loss theme',10,[1,5,9,12],'caution');
add('business','3','biz_closure','Winding-up theme', [7,10],[5,8,12],'caution',{signs:earth,signMode:'any'});
add('business','4.1','biz_turbulence','Business fluctuations',10,[2,6,8,9,10,12],'mixed');
add('business','4.3','biz_sluggish','Sluggish daily activity',[7,10],[1,5,8,12],'caution',{signs:earth,signMode:'any',includeNL:true});
for(const [id,label,signs,tone] of [['movable','Active daily customer-flow theme',movable,'support'],['dual','Variable daily customer-flow theme',dual,'mixed'],['fixed','Slow daily customer-flow theme',fixed,'caution']]){
 add('business','4.2','biz_flow_'+id,label,7,[],tone,{signs,includeNL:true,signMode:'all',static:true});
}
// Profession profiles: required houses distinct from supporting planet conditions.
const prof=(s,id,l,hs,e={})=>add('profession',s,id,l,10,hs,'support',{static:true,...e});
prof('2.1','ias','Administrative service',[6,10,11],{planetHouses:[['Sun',[6,10,11]],['Moon',[6,10,11]]]});
prof('2.1','ips','Police / enforcement profession',[6,7,8,10,11,12],{planetHouses:[['Sun',[6,10,11]],['Moon',[6,10,11]],['Mars',[7,8,12]]]});
prof('2.1','ifs','Foreign service',[3,6,9,10,11,12],{related:['Sun','Moon']});
prof('2.1','irs','Revenue service',[2,6,10,11],{related:['Sun','Moon']});
prof('2.2','doctor','Medical profession',[2,6,8,10,11,12],{related:['Sun','Mars']});
prof('2.2','clinical_specialty','Surgery / long-term care profession themes',[1,2,6,8,10,11,12],{related:['Sun','Mars'],ambiguity:'When added to the full doctor combination, the two specialization formulas collapse to the same house set.'});
prof('2.3','engineer','Engineer / scientist',[2,4,5,8,9],{majority:true});
prof('2.4','teacher','Teacher / professor',[2,3,4,5,9,11],{majority:true,related:['Jupiter']});
prof('2.4','govteacher','Government teaching',[2,3,4,5,9,11],{majority:true,planetHouses:[['Sun',[2,6,10,11]],['Moon',[2,6,10,11]]]});
prof('2.5','writer','Writing / publishing',[3,5,9,11]);
prof('2.5','fiction','Fiction writing',[3,5,9,11],{ascSigns:[3,7,11]});
prof('2.5','educwriter','Educational writing',[2,3,4,5,9,11]);
prof('2.5','astrowriter','Astrology writing',[3,5,8,9,11,12]);
prof('2.6','journalism','Journalism',[3,10,11]);
prof('2.6','politjournal','Political journalism',[1,3,6,10,11]);
prof('2.6','crimejournal','Crime journalism',[3,7,8,10,11,12]);
prof('2.6','sportjournal','Sports journalism',[3,5,10,11],{related:['Sun']});
prof('2.7','builder','Builder / development',[3,4,5,10,11,12],{aspectPlanets:['Mars','Saturn']});
prof('2.7','dealer','Property dealer',[2,4,6,10,11,12],{aspectPlanets:['Mars','Saturn']});
prof('2.7','architect','Architect / town planning',[3,5,11],{aspectPlanets:['Mars','Saturn']});
prof('2.8','aviation','Aviation hospitality',[3,5,9,11,12],{signs:[...movable,...dual]});
prof('2.9','export','Export / import',[2,3,6,9,10,11,12]);
prof('2.10','politics','Politics / public office',[1,5,6,8,9,10,11],{majority:true,related:['Sun','Mars','Saturn','Rahu'],unsupported:'4+ Ashtakavarga and mutual H10 relationship not resolved by this formula.'});
add('profession','2.7','property_risk','Property expenditure / obstacle theme',10,[4,6,8,11,12],'caution');
for(const [id,label,cusp,hs,tone,extra] of [
 ['job_problems','Service obstacles',10,[5,6,8],'caution'],['job_break','Employment interruption',10,[5,8,9,12],'caution'],['job_pressure','Pressure to leave employment',10,[5,8],'caution'],
 ['job_exit','Resignation / dismissal (shared formula)',10,[1,5,9],'mixed',{ambiguity:'Guide assigns the same houses to voluntary and involuntary departure; cannot distinguish.'}],
 ['job_dismissal','Dismissal theme',10,[5,8,9],'caution',{related:['Mars','Jupiter'],horary:true}],['job_change','Change in work',6,[1,5,10,11],'mixed'],
 ['job_switch','Job / business switch',6,[2,6,7,10,11],'mixed'],['job_transfer','Job transfer / relocation',6,[3,7,10,11],'mixed'],
 ['job_good','Good job opportunity',6,[2,6,10,11],'support'],['job_stable','Stable work location',6,[4,10],'support',{static:true}],['job_retire','Retirement / completion theme',10,[5,9],'mixed']
])add('profession','3',id,label,cusp,hs,tone,extra);
// Relationship formulas deliberately avoid inferring private behavior, violence, mortality or certainty.
const mar=(s,id,l,c,hs,t,e={})=>add('marriage',s,id,l,c,hs,t,e);
mar('1','marriage','Marriage / commitment',7,[2,7,11],'support',{competing:[1,4,6,10]});
mar('2.1','love_marriage','Love marriage',[5,7],[2,7,11],'support',{cuspMode:'any',competing:[1,4,6,10]});
mar('2.1','love_success','Love relationship support',5,[2,7,11],'support');
mar('2.1','love_affair','Romantic relationship formation',5,[1,5,7,11],'support');
mar('2.1','love_affair_success','Romantic relationship continuity',5,[2,11],'support');
mar('2.1','love_difficulty','Relationship arrangement obstacles',5,[4,6,12],'caution');
mar('2.1','love_break','Relationship interruption',5,[4,6,8,10,12],'caution');
mar('2.2','engagement','Engagement / agreement',7,[3,9,11],'support',{related:['Venus'],competing:[6,8]});
mar('2.2','engagement_three','H3 engagement alternative',3,[],'mixed',{static:true,unsupported:'Source does not specify the supportive houses for this alternative.'});
mar('2.2','engagement_break','Engagement interruption',3,[6,7,8,12],'caution');
mar('2.2','marriage_delay','Marriage delay / competing clauses',7,[1,2,6,7,10,11],'mixed',{ambiguity:'Same formula includes supportive and competing houses.'});
mar('3','intercaste','Cross-cultural relationship theme',7,[2,7,11],'support',{related:['Rahu','Ketu'],static:true});
mar('3','older','Older-partner symbolic theme',7,[2,7,11],'mixed',{related:['Saturn'],static:true});
mar('3','work_partner','Workplace relationship theme',7,[4,8,12],'mixed',{static:true});
mar('3','foreign_partner','International relationship theme',7,[5,9,11],'mixed',{static:true});
mar('3','multiple','Multiple relationship transitions',7,[2,7,9,11],'mixed',{eitherPlanetOrSigns:true,relatedAny:['Jupiter','Mercury'],signs:dual,static:true});
mar('3','no_marriage','Commitment obstacles (not denial)',7,[1,6,10],'caution',{signs:[1,3,5,6],static:true});
mar('4.1','conflict','Relationship conflict theme',7,[6,8,12],'caution');
mar('4.1','troubled','Relationship adjustment',7,[4,5,6,10,11],'mixed');
mar('4.1','troubled_continuity','Adjustment with continuity indicators',7,[4,5,6,7,10,11,12],'mixed');
mar('4.1','breakup','Relationship transition',[7,10],[10,11,12],'caution');
mar('4.1','divorce_after','Commitment and separation themes',7,[1,2,4,6,7,8,10,11,12],'mixed');
mar('4.1','separate','Living separately theme',7,[2,6,7,12],'mixed');
mar('4.1','mar_legal','Marriage-related legal process',3,[6,8,12],'mixed',{activationCusp:7});
mar('4.1','divorce','Separation / divorce theme',7,[1,6,10],'caution');
mar('4.3','compromise','Compromise / negotiation',3,[3,7,9],'support');
mar('4.3','transition','Separation or reconciliation (ambiguous)',7,[1,6,10,12],'mixed',{ambiguity:'Same combination is assigned to sudden breakup and reconciliation; relationship status and real facts needed.'});
mar('4.3','return','Partner re-connection theme',7,[5,7,11],'support');
mar('5','children','Children / family expansion',5,[1,5,9,11],'support');
mar('5','children_competing','Family-planning challenges',5,[1,4,10],'caution',{static:true});
mar('5','nature','Relationship cooperation theme',1,[2,5,9,11],'support',{majority:true,static:true});
// Master adds legal and general wellness-context rules; actual horary must be explicitly supplied.
const leg=(id,l,c,hs,t,e={})=>add('master','Part 4',id,l,c,hs,t,{horary:true,...e});
leg('legal_win','Litigation support formula',6,[6,11],'support');
leg('legal_loss','Litigation competing formula',6,[5,12],'caution');
leg('legal_filing','Court filing formula',3,[6,7,11],'mixed',{related:['Jupiter','Mercury']});
leg('legal_time','Filing timing formula',6,[3,6,11],'support');
leg('legal_penalty','Penalty / expense formula',6,[5,8,12],'caution');
leg('legal_release','Bail / release formula',12,[6,10,11],'support');
leg('legal_confinement','Confinement-related formula',12,[3,8,12],'caution',{related:['Saturn','Rahu'],static:true});
add('master','Part 5','wellbeing','Routine / support context',1,[6,8,12],'mixed',{static:true,contextOnly:true,ambiguity:'Traditional health-related grouping only. No diagnosis, body-part inference, hospitalization or recovery forecast.'});
const uniq=a=>[...new Set(a)].sort((a,b)=>a-b),covers=(a,b)=>Array.isArray(a)&&b.every(h=>a.includes(h)),overlap=(a,b)=>Array.isArray(a)?b.filter(h=>a.includes(h)):[],sign=p=>Number.isFinite(p?.sid)?Math.floor(((p.sid%360+360)%360)/30)+1:null;
const E=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function build(natal,{birth,at,reference,end,tree,kp,data,charts,mode='natal'}={}){
 const K=root.KUNDLI_REPORT;data=data??K?.kpData(natal,birth);tree=tree??K?.dateTree(at,natal?.planets?.Moon?.sid);kp=kp??K?.kpPromiseReport(natal,{at,reference,end,data,tree,offset:Number(birth?.utcOff)});
 if(!data?.cuspLords||!kp?.profiles||!Array.isArray(tree)||!Number.isFinite(reference)||!Number.isFinite(end)||end<=reference)return {status:'unavailable',error:'Complete KP Placidus data and valid date range required.',rows:[]};
 const profiles=kp.profiles,periods=[];for(const md of tree)for(const ad of md.ads)for(const pd of ad.pds)if(pd.end>reference&&pd.start<end)periods.push({md:md.lord,ad:ad.lord,pd:pd.lord,start:Math.max(reference,pd.start),end:Math.min(end,pd.end),rawStart:pd.start,rawEnd:pd.end});
 const csl=h=>data.cuspLords.find(c=>c.house===h),pFor=h=>profiles[csl(h)?.subLord],linked=p=>[p?.planet,p?.star,p?.sub,p?.ssl].filter(Boolean),ps=p=>sign(natal?.planets?.[p]);
 const aspectTest=(g)=>{const n=natal?.planets?.[g],a=sign(natal?.asc);if(!sign(n)||!a)return null;const h=(sign(n)-a+12)%12+1,as=[1,7,...(g==='Mars'?[4,8]:g==='Saturn'?[3,10]:[])].map(x=>(h+x-2)%12+1);return as.some(x=>[4,10,11,12].includes(x));};
 const rows=rules.map(r=>{
  if(r.id.startsWith('legal_'))return {...r,status:'reference-only',tone:'neutral',cis:[],checks:[],coverage:0,matchedHouseCount:0,competing:[],current:null,windows:[],windowCount:0,timingEligible:false};
  const cis=r.cusps.map(h=>{const c=csl(h),p=pFor(h);return {house:h,csl:c?.subLord??null,star:p?.star,sl:p?.sub,ssl:p?.ssl,combined:p?.combined??null,starHouses:p?.starHouses??null,subHouses:p?.subHouses??null,sslHouses:p?.sslHouses??null,missing:r.houses.filter(x=>!p?.combined?.includes(x))};});
  const checks=[];const addCheck=(label,pass)=>checks.push({label,pass});
  const allProfiles=r.cusps.map(pFor),allSignProfiles=allProfiles.flatMap(p=>[p?.planet,...(r.includeNL?[p?.star]:[])]);
  const linkProfiles=[...allProfiles,...(r.extraCusps??[]).map(pFor)],link=linkProfiles.flatMap(linked);
  let housePass=cis.some(c=>!c.combined)?null:r.cuspMode==='any'?cis.some(c=>!c.missing.length):cis.every(c=>!c.missing.length);
  const signCheck=r.signs?allSignProfiles.some(g=>!ps(g))?null:(r.signMode==='all'||!r.signMode?allSignProfiles.every(g=>r.signs.includes(ps(g))):allSignProfiles.some(g=>r.signs.includes(ps(g)))):true;
  if(r.eitherPlanetOrSigns)addCheck('CSL Jupiter/Mercury OR dual sign',linkProfiles.some(p=>r.relatedAny.includes(p?.planet))?true:signCheck);
  else if(r.signs)addCheck('Sign restriction '+r.signs.join('/'),signCheck);
  if(r.ascSigns)addCheck('Ascendant sign '+r.ascSigns.join('/'),sign(natal?.asc)?r.ascSigns.includes(sign(natal.asc)):null);
  if(r.related)addCheck('Named planets in CSL → NL/SL/SSL chain: '+r.related.join('/'),linkProfiles.some(p=>!p)?null:r.related.every(g=>link.includes(g)));
  if(r.planetHouses)for(const [g,hs] of r.planetHouses)addCheck(g+' signifies '+hs.join('/'),profiles[g]?.combined?covers(profiles[g].combined,hs):null);
  if(r.majority)addCheck('Majority (at least 5/9) signify all listed houses',G.some(g=>!profiles[g]?.combined)?null:G.filter(g=>covers(profiles[g].combined,r.houses)).length>=5);
  if(r.aspectPlanets)for(const g of r.aspectPlanets)addCheck(g+' in/aspects D1 H4/10/11/12',aspectTest(g));
  if(r.unsupported)addCheck(r.unsupported,null);
  const status=housePass===false||checks.some(x=>x.pass===false)?'unmatched':housePass===null||checks.some(x=>x.pass===null)?'incomplete':'matched';
  const matchedHouseCount=r.houses.length?(r.cuspMode==='any'?Math.max(...cis.map(c=>r.houses.length-c.missing.length)):Math.min(...cis.map(c=>r.houses.length-c.missing.length))):0;
  const coverage=r.houses.length?matchedHouseCount/r.houses.length:0;
  const competing=uniq(cis.flatMap(c=>overlap(c.combined,r.competing??[])));
  const tone=status!=='matched'?'neutral':competing.length?'mixed':r.tone;
  const eligible=status==='matched'&&!r.static&&!r.horary&&!r.contextOnly;
  const timingFor=w=>{
   const levels=['md','ad','pd'].map(k=>{const p=profiles[w[k]],nl=overlap(p?.starHouses,r.houses),sl=overlap(p?.subHouses,r.houses),ssl=overlap(p?.sslHouses,r.houses);return {level:k.toUpperCase(),lord:w[k],nl,sl,ssl,sub:p?.sub,subSub:p?.ssl,complete:!!(p?.starHouses&&p?.subHouses&&p?.sslHouses),competing:uniq([...overlap(p?.starHouses,r.competing??[]),...overlap(p?.subHouses,r.competing??[]),...overlap(p?.sslHouses,r.competing??[])])};});
   const support=uniq(levels.flatMap(x=>[...x.nl,...x.sl])),ssl=uniq(levels.flatMap(x=>x.ssl)),comp=uniq([...competing,...levels.flatMap(x=>x.competing)]),activation=!r.activationCusp||[w.md,w.ad,w.pd].includes(csl(r.activationCusp)?.subLord);
   return {...w,levels,support,ssl,competing:comp,qualifies:eligible&&activation&&levels.every(x=>x.complete&&x.nl.length&&x.sl.length)&&covers(support,r.houses),tone:comp.length?'mixed':tone};
  };
  const active=periods.find(w=>w.start<=reference&&w.end>reference),current=active&&r.houses.length?timingFor(active):null,windows=eligible?periods.map(timingFor).filter(w=>w.qualifies):[];
  return {...r,cis,checks,housePass,status,tone,coverage,matchedHouseCount,competing,current,windows:windows.slice(0,5),windowCount:windows.length,timingEligible:eligible};
 });
 const flow=pFor(7),modality=g=>{const n=ps(g);return movable.includes(n)?'Movable':dual.includes(n)?'Dual':fixed.includes(n)?'Fixed':'Unknown';};
 const dailyFlow={csl:flow?.planet,nl:flow?.star,cslModality:modality(flow?.planet),nlModality:modality(flow?.star)};
 dailyFlow.state=dailyFlow.cslModality==='Unknown'||dailyFlow.nlModality==='Unknown'?'Incomplete':dailyFlow.cslModality!==dailyFlow.nlModality?'Mixed modalities — source does not resolve disagreement':dailyFlow.cslModality==='Movable'?'Movable / active theme':dailyFlow.cslModality==='Dual'?'Dual / variable theme':'Fixed / slow theme';
 return {status:'calculated',reference,end,dailyFlow,offset:Number.isFinite(+birth?.utcOff)?+birth.utcOff:0,rows,counts:{total:rows.length,matched:rows.filter(r=>r.status==='matched').length,incomplete:rows.filter(r=>r.status==='incomplete').length,windows:rows.filter(r=>r.windowCount).length},periodCount:periods.length,mode};
}
const hs=a=>Array.isArray(a)?a.length?a.map(h=>'H'+h).join(', '):'None':'Unavailable';
const badge=(tone,label)=>{const p={support:['#166534','#dcfce7'],caution:['#991b1b','#fee2e2'],mixed:['#92400e','#fef3c7'],neutral:['#374151','#e5e7eb']}[tone]??['#374151','#e5e7eb'];return '<span style="display:inline-block;padding:3px 7px;border-radius:6px;color:'+p[0]+';background:'+p[1]+';font-weight:650">'+E(label)+'</span>';};
const fmt=(t,o)=>Number.isFinite(t)?new Date(t+o*3600000).toISOString().slice(0,16).replace('T',' '):'—';
function render(report,domains=null){
 if(!report||report.status!=='calculated')return '<p>Source-guide analysis unavailable: '+E(report?.error)+'</p>';
 const rows=report.rows.filter(r=>!domains||domains.includes(r.domain)),matched=rows.filter(r=>r.status==='matched'),timed=rows.filter(r=>r.windowCount>0);
 const ordered=[...rows].sort((a,b)=>Number(b.windowCount>0)-Number(a.windowCount>0)||Number(b.status==='matched')-Number(a.status==='matched')||b.coverage-a.coverage||a.label.localeCompare(b.label));
 const partial=ordered.filter(r=>r.status!=='matched'&&r.coverage>0).slice(0,6);
 const renderRow=r=>r.status==='reference-only'?'<details><summary>'+E(r.label)+' · Reference only</summary><p>'+E(r.source+' §'+r.section+' · house combination '+hs(r.houses))+'</p><p>Not evaluated against a person; no legal outcome or timing inference.</p></details>':'<details style="border:1px solid var(--border,#bcc8ce);border-radius:8px;padding:9px;margin:6px 0"><summary style="cursor:pointer"><b>'+E(r.label)+'</b> · '+badge(r.tone,r.status==='matched'?r.tone==='support'?'Supportive match':r.tone==='caution'?'Competing match':'Mixed / contextual match':r.status==='incomplete'?'Incomplete':'Not matched')+(r.windowCount?' · '+r.windowCount+' candidate periods':'')+(r.houses.length?' · '+r.matchedHouseCount+'/'+r.houses.length+' required houses':'')+'</summary><p><b>Source:</b> '+E(r.source)+' §'+E(r.section)+' · '+E(r.id)+'. Required '+E(hs(r.houses))+' on '+E(r.cusps.map(h=>'H'+h+' CSL').join(r.cuspMode==='any'?' OR ':' AND '))+'.</p>'+r.cis.map(c=>'<p>'+E('H'+c.house+' CSL '+c.csl+' → NL '+c.star+' · SL '+c.sl+' · SSL '+c.ssl)+'<br>'+E('Combined '+hs(c.combined)+' | Missing '+hs(c.missing)+' | NL '+hs(c.starHouses)+' | SL '+hs(c.subHouses)+' | SSL '+hs(c.sslHouses))+'</p>'+((c.missing.length&&Array.isArray(c.sslHouses)&&c.missing.some(h=>c.sslHouses.includes(h)))?'<p>SSL corroborates missing '+E(hs(c.missing.filter(h=>c.sslHouses.includes(h))))+'; does not turn an incomplete CSL formula into a full match.</p>':'')).join('')+r.checks.map(c=>'<p>'+badge(c.pass===true?'support':c.pass===false?'caution':'neutral',c.pass===true?'Met':c.pass===false?'Not met':'Unresolved')+' '+E(c.label)+'</p>').join('')+(r.ambiguity?'<p>'+E(r.ambiguity)+'</p>':'')+(r.competing.length?'<p>Competing houses '+E(hs(r.competing))+'</p>':'')+(r.horary?'<p>Reference calls for Prashna; natal match only. No legal outcome or timing inference.</p>':r.static?'<p>Static profile / context; not a dated event.</p>':r.current?'<p>Current MD/AD/PD '+E([r.current.md,r.current.ad,r.current.pd].join(' / '))+' · '+E(r.current.qualifies?'formula aligned':'not aligned')+' · NL/SL coverage '+E(hs(r.current.support))+' · SSL '+E(hs(r.current.ssl))+'</p>':'')+r.windows.map(w=>'<p><b>'+E(fmt(w.start,report.offset)+' – '+fmt(w.end,report.offset))+'</b> (end exclusive) · '+E([w.md,w.ad,w.pd].join(' / '))+' · '+badge(w.tone,'Candidate only')+'<br>'+w.levels.map(x=>E(x.level+' '+x.lord+': NL '+hs(x.nl)+'; SL '+hs(x.sl)+'; SSL '+hs(x.ssl))).join('<br>')+'</p>').join('')+'</details>';
 return '<section class="pred-item a75-source"><h3>KP source-guide results</h3><p><b>'+matched.length+' / '+rows.length+' natal formulas matched · '+timed.length+' with candidate MD/AD/PD windows</b> · UTC'+E(report.offset>=0?'+'+report.offset:report.offset)+'</p><p>Green supportive · red competing · amber mixed · gray not matched/incomplete. These are traditional rule matches, not probabilities. No missing cusp substitutes. Date windows require complete cusp formula, each MD/AD/PD NL and SL relevant, and full required-house coverage across their NL/SL. SSL and contradictions displayed separately; first five windows per rule.</p>'+((!domains||domains.includes('business'))&&report.dailyFlow?'<p><b>Daily business customer-flow:</b> H7 CSL '+E(report.dailyFlow.csl)+' ('+E(report.dailyFlow.cslModality)+') · NL '+E(report.dailyFlow.nl)+' ('+E(report.dailyFlow.nlModality)+') — '+E(report.dailyFlow.state)+'.</p>':'')+ordered.filter(r=>r.status==='matched').map(renderRow).join('')+(partial.length?'<h4>Closest incomplete formulas (not predicted events)</h4><p>Ordered by required-house coverage, not probability or confidence. Inspect missing houses and qualifiers.</p>'+partial.map(renderRow).join(''):'')+'<details><summary>Unmatched / unresolved formulas ('+(rows.length-matched.length-partial.length)+')</summary>'+ordered.filter(r=>r.status!=='matched'&&!partial.includes(r)).map(renderRow).join('')+'</details><p>Supplied guides are modern lecture summaries, not independently verified classical verses. Shared Master rules deduplicated. Do not infer health, death, wrongdoing, financial returns or legal outcomes from these symbolic results.</p></section>';
}
function renderSelected(domains){const K=root.KUNDLI_REPORT,natal=K?.selectedNatal(),at=K?.birthInstant(),reference=Date.now();return render(build(natal,{birth:root.BIRTH,at,reference,end:reference+90*86400000}),domains);}
root.AGENT75_KP=Object.freeze({rules,build,render,renderSelected});if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT75_KP;
})(typeof window!=='undefined'?window:globalThis);
