/* Agent49: source-specific H4 CSL rules from the supplied transcript.
   These are traditional rule screens, not guarantees or decisions. */
(function(root){
'use strict';
const SOURCE='docs/kp/kp-astrology-4th-house-transcript.md',F=Number.isFinite,P=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],SIG=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const rules=[
 {id:'home',label:'Own home / property',ch:3,houses:[4,6,11,12],kind:'support',note:'Any one link in the teaching chapter. H6: loan theme only; H12: expenditure. The worked example omits H6.',variant:[4,11,12],variantChapter:10},
 {id:'vehicle',label:'Own vehicle',ch:4,houses:[11,12],kind:'support',note:'Either H11 or H12 in H4 CSL; Venus or movable-sign connection in MD/AD is an additional timing screen.'},
 {id:'higherEducation',label:'Higher education',ch:5,houses:[9],kind:'support',note:'H4 CSL → H9 is the particular test; H4/9/11 are the broader education group.'},
 {id:'studyCareer',label:'Work in field of study',ch:6,houses:[10],kind:'support',note:'H4 CSL → H10 is the study-to-career link; absence does not imply career mismatch.'},
 {id:'mother',label:'Relationship with mother',ch:7,houses:[3,8],kind:'caution',note:'Teaching chapter: H3 or H8 as friction themes. The worked example gives H3 or H12 instead; both shown. No claim about actual relationship.',variant:[3,12],variantChapter:10},
 {id:'away',label:'Success away from birthplace',ch:11,houses:[12],kind:'support',note:'H4 CSL → H12 is the source’s away-from-home theme. Does not establish success abroad or failure at home.'}
];
const date=x=>x==null?'—':F(+new Date(x))?new Date(x).toISOString().slice(0,19).replace('T',' ')+' UTC':'—';
const esc=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),validH=x=>Array.isArray(x)&&x.every(h=>Number.isInteger(h)&&h>=1&&h<=12),hs=x=>x?.length?x.map(h=>'H'+h).join(', '):'—',mod=x=>(x%360+360)%360;
function period(data,p){
 if(!p||!P.includes(p.lord))return null;
 const pos=data.positions?.[p.lord],sid=pos?.sid,sign=F(sid)?Math.floor(mod(sid)/30):null,venus=p.lord==='Venus'||pos?.star==='Venus'||pos?.sub==='Venus',movable=sign==null?null:[0,3,6,9].includes(sign);
 const knownVenus=p.lord==='Venus'||P.includes(pos?.star)&&P.includes(pos?.sub);
 return {lord:p.lord,start:p.start??null,end:p.end??null,sign:sign==null?null:SIG[sign],movable,venus:venus?true:knownVenus?false:null,venusLinks:[p.lord==='Venus'?'ruler':null,pos?.star==='Venus'?'star':null,pos?.sub==='Venus'?'sub':null].filter(Boolean),houses:validH(data.byPlanet?.[p.lord]?.houses)?data.byPlanet[p.lord].houses:null,vehicle:venus||movable===true?true:knownVenus&&movable===false?false:null};
}
function evaluate(data,chain=[]){
 const cusp=data?.cuspLords?.find(c=>c.house===4),csl=cusp?.subLord,row=data?.byPlanet?.[csl];
 if(data?.error||data?.warning||!P.includes(csl)||!validH(row?.houses))return {status:'undetermined',reason:data?.error??data?.warning??'Complete H4 Placidus CSL significators required.',source:SOURCE,rows:[]};
 const houses=[...new Set(row.houses)].sort((a,b)=>a-b),periods=chain.slice(0,2).map(p=>period(data,p)).filter(Boolean);
 const rows=rules.map(rule=>{
  const hit=rule.houses.filter(h=>houses.includes(h)),alt=rule.variant?.filter(h=>houses.includes(h))??null;
  const tone=rule.kind==='caution'?(hit.length?'challenging':'neutral'):(hit.length?'supportive':'neutral'),change=alt!==null&&!!alt.length!==!!hit.length;
  const md=periods[0],ad=periods[1],timing=rule.id==='vehicle'?{md:md?.vehicle??null,ad:ad?.vehicle??null,status:!hit.length?'natal-unmatched':md?.vehicle===true&&ad?.vehicle===true?'both-linked':md?.vehicle==null||ad?.vehicle==null?'undetermined':md.vehicle||ad.vehicle?'one-linked':'not-linked'}:null;
  return {...rule,hit,alt,matched:!!hit.length,tone:change?'mixed':tone,teachingTone:tone,variantDisagrees:change,timing,periods:periods.map(p=>({...p,eventHouses:p.houses?.filter(h=>rule.houses.includes(h))??null}))};
 });
 return {status:'calculated',source:SOURCE,cusp:4,csl,star:cusp.nakLord??null,ssl:cusp.subSubLord??null,cslStar:row.star??null,cslSub:data.positions?.[csl]?.sub??null,houses,rows,periods};
}
function chainAt(tree,at){
 const hit=(list)=>list?.find(x=>+new Date(x.start)<=at&&at<+new Date(x.end));const md=hit(tree),ad=hit(md?.subs??md?.ads);
 return [md,ad].filter(Boolean);
}
function render(data,tree,now){return renderResult(evaluate(data,chainAt(tree,+now)));}
function tone(s,label){const colors={supportive:['#166534','#dcfce7'],challenging:['#991b1b','#fee2e2'],mixed:['#92400e','#fef3c7'],neutral:['#334155','#e2e8f0'],undetermined:['#475569','#f1f5f9']};const c=colors[s]??colors.undetermined;return '<span style="display:inline-block;border-radius:4px;padding:3px 6px;color:'+c[0]+';background:'+c[1]+';font-weight:700">'+esc(label)+'</span>';}
function renderResult(r){
 const top='<section class="kp15-details" data-kp49-fourth><h3>KP · Fourth-house CSL — home, vehicle, education &amp; birthplace</h3><p>Source-specific checks from the supplied fourth-house transcript. These are separate from the older master-guide rules; neither a hit nor its absence guarantees a life event.</p>';
 if(r?.status!=='calculated')return top+'<p>'+tone('undetermined','Incomplete')+' '+esc(r?.reason)+'</p></section>';
 const text={'supportive':'Source link present','challenging':'Friction theme','mixed':'Source variants differ','neutral':'No specific link'};
 return top+'<p><b>H4 CSL '+esc(r.csl)+'</b> · Cusp star '+esc(r.star)+' · cusp SSL '+esc(r.ssl)+' · CSL star '+esc(r.cslStar)+' · CSL own sub '+esc(r.cslSub)+' · Significations: <b>'+hs(r.houses)+'</b></p><div class="kp15-scroll" style="overflow:auto"><table class="kp15-table" style="width:100%;min-width:740px;border-collapse:collapse"><thead><tr><th>Theme / chapter</th><th>Source test / matched houses</th><th>Interpretation</th><th>Current MD / AD context</th></tr></thead><tbody>'+r.rows.map(q=>'<tr><td><b>'+esc(q.label)+'</b><br>Ch. '+q.ch+'</td><td>'+hs(q.houses)+' → '+hs(q.hit)+(q.variant?'<br>Ch. '+q.variantChapter+' variant: '+hs(q.variant)+' → '+hs(q.alt):'')+'</td><td>'+tone(q.tone,text[q.tone])+'<br>'+esc(q.note)+'</td><td>'+q.periods.map((p,i)=>esc((i?'AD ':'MD ')+p.lord)+' · '+hs(p.eventHouses)+'<small style="display:block">'+esc(date(p.start)+' → '+date(p.end))+'</small>'+(q.id==='vehicle'?' · '+esc(p.sign)+' · '+esc(p.venusLinks.length?'Venus '+p.venusLinks.join('/'):'no recorded Venus link'):'')+'<br>').join('')+(q.timing?'<b>Vehicle timing screen: '+esc(q.timing.status)+'</b>':'Context only; source gives no precise timing combination.')+'</td></tr>').join('')+'</tbody></table></div><p>Vehicle convention: movable = Aries, Cancer, Libra, Capricorn at natal placement; Venus connection = ruler, natal star or sub lord Venus (explicit implementation choice because the transcript does not define a connection). MD and AD displayed independently; no timing guarantee. Ch. 12 asks for MD/AD timing, but does not specify an exact algorithm for home or abroad. Source: '+esc(SOURCE)+'</p></section>';
}
const api={SOURCE,rules,evaluate,chainAt,render,renderResult};root.KP_FOURTH_HOUSE_TRANSCRIPT=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
