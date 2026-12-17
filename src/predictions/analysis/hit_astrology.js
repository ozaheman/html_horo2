/* Agent 19 — self-contained HIT traditional aspect scoring, reusable in workers and UI.
 * Retains the legacy relationship and aspect weights; no empirical event probabilities. */
(function(root){
'use strict';
  // Vastu Mappings
  const VASTU_MAPPING = {
    Sun: { dir: "East", zone: "Main Entrance, Verandah", color: "Orange/Gold", element: "Fire (Light)" },
    Moon: { dir: "North-West (Vayavya)", zone: "Guest Room, Finished Goods, Pets", color: "White", element: "Air" },
    Mars: { dir: "South", zone: "Heavy items, Store, Master Bedroom", color: "Red", element: "Earth/Fire" },
    Mercury: { dir: "North", zone: "Safe, Cash Box, Open Windows", color: "Green", element: "Water/Space" },
    Jupiter: { dir: "North-East (Ishan)", zone: "Pooja Room, Meditation, Water source", color: "Yellow", element: "Water/Ether" },
    Venus: { dir: "South-East (Agneya)", zone: "Kitchen, Heaters, Generators", color: "Pink/White", element: "Fire" },
    Saturn: { dir: "West", zone: "Dining, Overhead Tank, Main Door", color: "Blue/Black", element: "Air/Ether" },
    Rahu: { dir: "South-West (Nairutya)", zone: "Wardrobes, Heavy Machinery, Master Bedroom", color: "Grey/Brown", element: "Earth" },
    Ketu: { dir: "Center/Brahmasthan (often paired with Rahu SW)", zone: "Open Courtyard, Lift, Staircase", color: "Multi", element: "Space" }
  };

  const DIGNITY = {
    Sun: { ex: 10, de: 190, own: [4] },
    Moon: { ex: 33, de: 213, own: [3] },
    Mars: { ex: 298, de: 118, own: [0, 7] },
    Mercury: { ex: 165, de: 345, own: [2, 5] },
    Jupiter: { ex: 95, de: 275, own: [8, 11] },
    Venus: { ex: 357, de: 177, own: [1, 6] },
    Saturn: { ex: 200, de: 20, own: [9, 10] },
    Rahu: { ex: 60, de: 240, own: [10] },
    Ketu: { ex: 240, de: 60, own: [7] }
  };

  const NAT_REL = {
    Sun: { Sun: 0, Moon: 1, Mars: 1, Mercury: -1, Jupiter: 1, Venus: -1, Saturn: -1, Rahu: -1, Ketu: -1 },
    Moon: { Sun: 1, Moon: 0, Mars: 0, Mercury: 1, Jupiter: 1, Venus: 0, Saturn: 0, Rahu: -1, Ketu: -1 },
    Mars: { Sun: 1, Moon: 0, Mars: 0, Mercury: -1, Jupiter: 1, Venus: 0, Saturn: -1, Rahu: -1, Ketu: 1 },
    Mercury: { Sun: 0, Moon: -1, Mars: 0, Mercury: 0, Jupiter: 0, Venus: 1, Saturn: 1, Rahu: 1, Ketu: -1 },
    Jupiter: { Sun: 1, Moon: 1, Mars: 1, Mercury: -1, Jupiter: 0, Venus: -1, Saturn: -1, Rahu: -1, Ketu: 1 },
    Venus: { Sun: -1, Moon: 0, Mars: 0, Mercury: 1, Jupiter: 0, Venus: 0, Saturn: 1, Rahu: 1, Ketu: 0 },
    Saturn: { Sun: -1, Moon: -1, Mars: -1, Mercury: 1, Jupiter: -1, Venus: 1, Saturn: 0, Rahu: 1, Ketu: 0 },
    Rahu: { Sun: -1, Moon: -1, Mars: 0, Mercury: 1, Jupiter: -1, Venus: 1, Saturn: 1, Rahu: 0, Ketu: -1 },
    Ketu: { Sun: 0, Moon: -1, Mars: 1, Mercury: 0, Jupiter: 1, Venus: 0, Saturn: 0, Rahu: -1, Ketu: 0 },
  };


const PLANETS=Object.freeze(['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu']);
const SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const ASPECTS=[[0,'Conjunction'],[90,'Square'],[120,'Trine'],[180,'Opposition']];
const HOUSE_THEMES=['Self & wellbeing','Money & family','Communication & initiative','Home & property','Learning & creativity','Work & service','Partnerships & clients','Shared obligations & change','Mentors & learning','Career & business','Gains & networks','Rest & expenses'];
const AREAS=[['Career & business',[6,10,11]],['Income & savings',[2,11]],['Clients & partnerships',[7,10]],['Staff & operations',[3,6,10]],['Property & office',[4,10]],['Mentors & development',[5,9]],['Family & relationships',[2,4,7]],['Expenses & obligations',[8,12]]];
const LABEL={supportive:'Good / supportive',challenging:'Bad / challenging',neutral:'Neutral',mixed:'Mixed',conditional:'Conditional',undetermined:'Not evaluated'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=v=>((v%360)+360)%360;
const dist=(a,b)=>Math.abs(((a-b+540)%360)-180);
const num=v=>typeof v==='number'&&Number.isFinite(v);
const signed=v=>v>0?'+'+v:String(v);
const badge=g=>'<span class="hit-badge sbc-tone-'+g+'">'+LABEL[g]+'</span>';
function point(v,asc){
 if(!num(v?.sid))return null;
 const sid=norm(v.sid),sn=Math.floor(sid/30);
 return {sid,sn,sign:SIGNS[sn],degree:sid%30,house:(sn-asc+12)%12+1,retro:typeof v.retro==='boolean'?v.retro:null};
}
function getDignityScore(p,pos){
 if(!pos)return {label:'Unavailable',grade:'undetermined',val:null};
 // Existing traditional reference placements, but ordinary sign dignity is not
 // an aspect score. Nodes have disputed dignity conventions.
 if(p==='Rahu'||p==='Ketu')return {label:'Node dignity disputed',grade:'conditional',val:null};
 const d=DIGNITY[p];
 if(pos.sn===Math.floor(d.ex/30))return {label:'Exalted sign',grade:'supportive',val:5};
 if(pos.sn===Math.floor(d.de/30))return {label:'Debilitated sign',grade:'challenging',val:-5};
 if(d.own.includes(pos.sn))return {label:'Own sign',grade:'supportive',val:3};
 return {label:'Other sign',grade:'neutral',val:0};
}
function getRelationshipStr(a,b){
 if(a===b)return {label:'Same planet',val:2};
 const r=NAT_REL[a][b];
 return {label:r>0?'Friend':r<0?'Enemy':'Neutral',val:r*2};
}
function classify(hits,complete=true){
 const supportive=hits.filter(h=>h.score>0).length,challenging=hits.filter(h=>h.score<0).length,
 neutral=hits.length-supportive-challenging,score=hits.reduce((s,h)=>s+h.score,0);
 return {grade:!complete?'undetermined':supportive&&challenging?'mixed':supportive?'supportive':challenging?'challenging':'neutral',supportive,challenging,neutral,score,count:hits.length};
}
function analyze(natal,ascendant,transit,currentDate,options={}){
 const at=new Date(currentDate).getTime();
 if(!Number.isFinite(at))throw Error('Invalid transit date/time.');
 const ascSid=ascendant?.sid,asc=num(ascSid)?Math.floor(norm(ascSid)/30):null;
 if(asc===null)throw Error('Natal D1 ascendant longitude is required.');
 const n={},t={},hits=[],missing=[];
 for(const p of PLANETS){
  n[p]=point(natal?.[p],asc);t[p]=point(transit?.[p],asc);
  if(!n[p])missing.push('Natal '+p);if(!t[p])missing.push('Transit '+p);
 }
 const dasha=Array.isArray(options.dasha)?options.dasha.filter(x=>['MD','AD','PD','SD','Prana'].includes(x?.level)&&PLANETS.includes(x?.lord)).map(x=>({level:x.level,lord:x.lord})):[];
 for(const a of PLANETS)for(const b of PLANETS){
  if(!t[a]||!n[b])continue;
  const separation=dist(t[a].sid,n[b].sid),match=ASPECTS.find(([angle])=>Math.abs(separation-angle)<=8);
  if(!match)continue;
  const [angle,type]=match,rel=getRelationshipStr(a,b);
  let score=rel.val+(angle===120?2:angle===90?-1:angle===180&&rel.val<0?-3:0);
  hits.push({transitPlanet:a,natalPlanet:b,hitType:type,angle,separation,orb:Math.abs(separation-angle),score,relLabel:rel.label,houseHit:n[b].house,transitHouse:t[a].house,dasha:dasha.filter(x=>x.lord===a||x.lord===b).map(x=>x.level+' '+x.lord)});
 }
 const complete=missing.length===0;
 const houses=HOUSE_THEMES.map((theme,i)=>({house:i+1,theme,...classify(hits.filter(h=>h.houseHit===i+1),complete),occupants:PLANETS.filter(p=>t[p]?.house===i+1)}));
 const areas=AREAS.map(([area,hs])=>({area,houses:hs,...classify(hits.filter(h=>hs.includes(h.houseHit)),complete)}));
 const planets=PLANETS.map(p=>({planet:p,natal:n[p],transit:t[p],dignity:getDignityScore(p,t[p]),...classify(hits.filter(h=>h.transitPlanet===p),complete)}));
 const vastu=PLANETS.map(p=>({planet:p,...VASTU_MAPPING[p],...classify(hits.filter(h=>h.transitPlanet===p&&(h.score<0||h.score>=3)),complete)})).filter(x=>x.count);
 return {at,ascSign:SIGNS[asc],ascSignIndex:asc,complete,missing,overall:classify(hits,complete),hits,houses,areas,planets,vastu,dasha,profile:String(options.profile||''),ephemeris:String(options.ephemeris||''),ayanamsa:String(options.ayanamsa||''),nodeMode:String(options.nodeMode||''),natalSource:String(options.natalSource||'D1 longitude input')};
}
const table=(headers,rows)=>'<div class="hit-table-wrap"><table class="hit-table"><thead><tr>'+headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const counts=x=>x.supportive+' positive / '+x.challenging+' negative / '+x.neutral+' zero';
function description(x){
 if(x.grade==='undetermined')return 'Required inputs are missing; no conclusion.';
 if(x.grade==='mixed')return 'Both supportive and challenging contacts; review the individual triggers.';
 if(x.grade==='supportive')return 'Supportive contacts within the stated HIT model.';
 if(x.grade==='challenging')return 'Challenging contacts within the stated HIT model.';
 return x.count?'Only zero-weight contacts; no directional classification.':'No qualifying contact at this sample; not a prediction of absence.';
}
function matrix(report){
 const byPair=new Map(report.hits.map(h=>[h.transitPlanet+'|'+h.natalPlanet,h]));
 return table(['Transit / Natal',...PLANETS.map(p=>p.slice(0,3))],PLANETS.map(a=>[esc(a),...PLANETS.map(b=>{
  const p=report.planets.find(x=>x.planet===a),q=report.planets.find(x=>x.planet===b),h=byPair.get(a+'|'+b);
  if(!p.transit||!q.natal)return '<span title="Missing longitude">?</span>';
  if(!h)return '<span class="hit-no-contact">—</span>';
  const g=h.score>0?'supportive':h.score<0?'challenging':'neutral';
  return '<span class="hit-badge sbc-tone-'+g+'" title="'+esc(h.hitType+' · orb '+h.orb.toFixed(2)+'° · '+h.relLabel)+'">'+signed(h.score)+'</span>';
 })]));
}
function render(report){
 const x=report,fmt=p=>p?esc(p.sign+' '+p.degree.toFixed(3)+'° · H'+p.house+(p.retro?' R':'')):'Unavailable';
 return '<section class="hit-report"><h3>HIT prediction · '+esc(x.profile||'Selected birth profile')+'</h3>'+
 '<p class="hit-muted">'+esc(new Date(x.at).toISOString())+' UTC · D1 Lagna '+esc(x.ascSign)+' · '+esc(x.natalSource)+' · '+esc(x.ephemeris)+' · '+esc(x.ayanamsa)+' · '+esc(x.nodeMode)+'</p>'+
 '<div class="hit-overview">'+badge(x.overall.grade)+' <strong>'+signed(x.overall.score)+'</strong><span>Raw legacy contact weight · '+counts(x.overall)+'</span></div>'+
 (x.complete?'':'<p role="alert" class="hit-muted">Incomplete: '+esc(x.missing.join(', '))+'; scores are partial and grades not evaluated.</p>')+
 '<p>'+esc(description(x.overall))+'</p><p class="hit-muted">Traditional, unvalidated rule weights; not event probabilities. ±8° orb, 0°/90°/120°/180° separation. Positive and negative contacts do not cancel into a neutral label. Dignity and Dasha are separate context, not additional score.</p>'+
 '<p><b>Vimshottari:</b> '+esc(x.dasha.length?x.dasha.map(d=>d.level+' '+d.lord).join(' / '):'Unavailable or outside calculated period')+'</p>'+
 '<h3>Life-area predictions</h3>'+table(['Area / houses','Grade','Raw weight','Contacts','Interpretation'],x.areas.map(a=>[esc(a.area+' · H'+a.houses.join(', H')),badge(a.grade),signed(a.score),counts(a),esc(description(a))]))+
 '<details open><summary>12 natal houses · hits and transit occupancy</summary>'+table(['House / theme','Grade','Weight','Transit occupants','Contacts'],x.houses.map(h=>[esc('H'+h.house+' · '+h.theme),badge(h.grade),signed(h.score),esc(h.occupants.join(', ')||'—'),counts(h)]))+'</details>'+
 '<details open><summary>Numerical HIT matrix · 9 × 9</summary><p class="hit-muted">— No contact · ? Missing input · 0 Zero-weight contact</p>'+matrix(x)+'</details>'+
 '<details open><summary>Exact contact evidence ('+x.hits.length+')</summary>'+table(['Transit → natal','Aspect / orb','Natal / transit house','Relationship','Weight','Dasha overlap'],x.hits.slice().sort((a,b)=>a.orb-b.orb).map(h=>[esc(h.transitPlanet+' → '+h.natalPlanet),esc(h.hitType+' '+h.angle+'° · '+h.orb.toFixed(3)+'°'),esc('H'+h.houseHit+' / H'+h.transitHouse),esc(h.relLabel),'<span class="hit-badge sbc-tone-'+(h.score>0?'supportive':h.score<0?'challenging':'neutral')+'">'+signed(h.score)+'</span>',esc(h.dasha.join(', ')||'—')]))+'</details>'+
 '<details><summary>Planet details · natal and transit</summary>'+table(['Planet','Natal D1','Transit / natal house','Dignity','Contact grade','Weight'],x.planets.map(p=>[esc(p.planet),fmt(p.natal),fmt(p.transit),esc(p.dignity.label),badge(p.grade),signed(p.score)]))+'</details>'+
 '<details><summary>Vastu correspondence · traditional reference</summary><p class="hit-muted">Directional associations only. They do not diagnose a building defect, justify structural changes or guarantee profits. Verify actual orientation, use and applicable building requirements independently.</p>'+table(['Planet / direction','Traditional zone','Contact grade','Weight'],x.vastu.map(v=>[esc(v.planet+' · '+v.dir),esc(v.zone),badge(v.grade),signed(v.score)]))+'</details></section>';
}
function summarizeSamples(samples){
 if(!Array.isArray(samples)||!samples.length)throw Error('No HIT samples.');
 const grouped=key=>{const grades=samples.map(s=>key(s));let g=grades.includes('undetermined')?'undetermined':grades.includes('mixed')||grades.includes('supportive')&&grades.includes('challenging')?'mixed':grades.includes('supportive')?'supportive':grades.includes('challenging')?'challenging':'neutral';return {grade:g,counts:Object.fromEntries(Object.keys(LABEL).map(k=>[k,grades.filter(v=>v===k).length]))};};
 return {overall:grouped(s=>s.overall.grade),areas:AREAS.map(([area])=>({area,...grouped(s=>s.areas.find(a=>a.area===area).grade)}))};
}
function renderSeries(samples,offset){
 const summary=summarizeSamples(samples),local=at=>new Date(at+offset*3600000).toISOString().slice(0,16).replace('T',' ');
 return '<section class="hit-report"><h3>Daily HIT prediction · 24 hourly samples</h3><p class="hit-muted">Fixed UTC '+esc(signed(offset))+' · samples are not continuous windows. No price or event guarantee.</p>'+badge(summary.overall.grade)+
 table(['Area','Daily grade','Hourly classifications'],summary.areas.map(a=>[esc(a.area),badge(a.grade),esc(Object.entries(a.counts).filter(([,n])=>n).map(([k,n])=>LABEL[k]+' '+n).join(' · '))]))+
 table(['Local time','Overall','Weight','Career / business','Income','MD / AD / PD','Contacts'],samples.map(s=>[esc(local(s.at)),badge(s.overall.grade),signed(s.overall.score),badge(s.areas[0].grade),badge(s.areas[1].grade),esc(s.dasha.slice(0,3).map(d=>d.level+' '+d.lord).join(' / ')||'Unavailable'),String(s.hits.length)]))+'</section>';
}
root.HitAstrologyEngine=Object.freeze({PLANETS,analyze,render,summarizeSamples,renderSeries,generateReport:(n,a,t,d,o)=>render(analyze(n,a,t,d,o))});
if(typeof module!=='undefined'&&module.exports)module.exports=root.HitAstrologyEngine;
})(typeof window!=='undefined'?window:globalThis);
