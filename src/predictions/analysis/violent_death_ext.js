// =====================================================================
// Traditional death-circumstance symbolism — Disease panel research extension.
// This is a historical/astrological study aid, NOT a prediction or risk tool.
// Classical anchors: BPHS Ch.44 vv.25-37; Brihat Jataka, On Death, vv.1-3.
// Modern extensions (hospitalization, vehicle context, pilgrimage) are labelled.
// Whole-sign houses; Parashari graha drishti. Rahu/Ketu receive no aspects here.
// =====================================================================
(function (global) {
'use strict';
const T = (en, hi) => global.I18N && global.I18N.current === 'hi' ? hi : en;
const LORD = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const SIGNS_EN = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const ASPECT = { Sun:[7], Moon:[7], Mars:[4,7,8], Mercury:[7], Jupiter:[5,7,9], Venus:[7], Saturn:[3,7,10] };
const BENEFICS = ['Jupiter','Venus','Mercury','Moon'];
const norm = x => ((x % 360) + 360) % 360;
const sid = p => p ? (Number.isFinite(Number(p.sid)) ? Number(p.sid) : Number.isFinite(Number(p.longitude)) ? Number(p.longitude) : null) : null;
const sign = p => sid(p) === null ? null : Math.floor(norm(sid(p))/30);
const house = (s, asc) => s === null ? null : ((s-asc+12)%12)+1;
const nth = (a,b) => ((b-a+12)%12)+1;
const aspects = (planet, from, to) => (ASPECT[planet] || []).includes(nth(from,to));
const esc = s => String(s == null ? '' : s).replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const movable = new Set([0,3,6,9]), fixed = new Set([1,4,7,10]);
function analyze(ctx) {
  const P = ctx && ctx.planets, asc = ctx && ctx.asc;
  if (!P || !asc || !Number.isFinite(Number(asc.sn))) return null;
  const a=((Number(asc.sn)%12)+12)%12, s6=(a+5)%12, s8=(a+7)%12, s12=(a+11)%12, s3=(a+2)%12, s4=(a+3)%12, s7=(a+6)%12, s9=(a+8)%12, s10=(a+9)%12;
  const sg=n=>sign(P[n]), h=n=>house(sg(n),a), lord=n=>LORD[(a+n-1)%12];
  const ll=lord(1), l3=lord(3), l4=lord(4), l6=lord(6), l8=lord(8), l9=lord(9), l10=lord(10), l12=lord(12);
  const onHouse=(n,hs)=>h(n)===hs;
  const aspectsHouse=(n,hs)=>sg(n)!==null && aspects(n,sg(n),(a+hs-1)%12);
  const touches=(n,targetSign)=>sg(n)!==null && targetSign!==null && (sg(n)===targetSign || aspects(n,sg(n),targetSign));
  const connected=(x,y)=>sg(x)!==null && sg(y)!==null && (sg(x)===sg(y) || aspects(x,sg(x),sg(y)) || aspects(y,sg(y),sg(x)));
  const occupants=hs=>Object.keys(P).filter(n=>P[n] && onHouse(n,hs));
  const maleficInfluence=hs=>['Mars','Saturn','Rahu','Ketu','Sun'].some(n=>onHouse(n,hs)||aspectsHouse(n,hs));
  const beneficInfluence=hs=>BENEFICS.some(n=>onHouse(n,hs)||aspectsHouse(n,hs));
  const moonAfflicted=sg('Moon')!==null && (['Mars','Saturn','Rahu','Ketu'].some(n=>touches(n,sg('Moon'))) || maleficInfluence(h('Moon')));
  const weapon=analyzeWeapon(ctx);

  // BPHS Ch.44 v.34: 3rd sign modality is read as foreign place / own home / on the way.
  const mode=movable.has(s3)?'movable':fixed.has(s3)?'fixed':'dual';
  const placeText=mode==='movable'
    ? T('3rd-house sign is movable: classical text associates this with a place away from the birthplace / foreign place.','तृतीय भाव चर राशि में: शास्त्रीय पाठ इसे जन्मस्थान से दूर / विदेश स्थान से जोड़ता है।')
    : mode==='fixed'
      ? T('3rd-house sign is fixed: classical text associates this with one’s own residence.','तृतीय भाव स्थिर राशि में: शास्त्रीय पाठ इसे अपने निवास से जोड़ता है।')
      : T('3rd-house sign is dual: classical text associates this with being on the way / in transit.','तृतीय भाव द्विस्वभाव राशि में: शास्त्रीय पाठ इसे मार्ग में / यात्रा के दौरान जोड़ता है।');

  const thirdSaturnRahu=(onHouse('Saturn',3)||aspectsHouse('Saturn',3)) && (onHouse('Rahu',3)||aspectsHouse('Rahu',3));
  const thirdMoon=onHouse('Moon',3)||aspectsHouse('Moon',3);
  const eighthMoon=onHouse('Moon',8);
  const waterSymbol= eighthMoon || thirdSaturnRahu || (moonAfflicted && (onHouse('Moon',8)||onHouse('Moon',3)));
  const poisonSymbol=thirdSaturnRahu;
  const hospitalSymbol=onHouse(l12,12)||connected(l12,l8)||onHouse('Saturn',12)||onHouse('Moon',12)||onHouse('Rahu',12);
  const hospitalCorroboration=maleficInfluence(12) && (connected(l12,l8)||connected(l12,l6)||onHouse(l8,12));
  const houseVehicleLink=connected(l4,l8)||connected(l4,l6)||onHouse('Mars',4)||onHouse('Saturn',4)||onHouse('Rahu',4)||aspectsHouse('Mars',4)||aspectsHouse('Saturn',4)||aspectsHouse('Rahu',4);
  const homeContext=mode==='fixed' && (onHouse('Saturn',4)||onHouse('Mars',4)||connected(l4,l8)||connected(l4,l6));
  const classicWellCombination=onHouse('Saturn',4)&&onHouse('Moon',7)&&onHouse('Mars',10);
  const stoneCombination=(onHouse('Sun',4)&&onHouse('Mars',4))||(onHouse('Sun',10)&&onHouse('Mars',10));
  const shrine= (beneficInfluence(8) && BENEFICS.some(n=>connected(l9,n)));
  const pilgrimage=shrine && (onHouse(l9,9)||connected(l9,l3)||onHouse('Jupiter',9));
  const fallOrConfinement=thirdSaturnRahu;
  const factors=[];
  const add=(ok,category,pts,label,source)=>{if(ok) factors.push({category,points:pts,label,source});};
  add(hospitalSymbol,'hospital',1,T('12th-house / 12th-lord connection: hospitalization, institutions or isolation (modern contextual inference).','द्वादश भाव / द्वादशेश संबंध: अस्पताल, संस्थान या एकांत (आधुनिक संदर्भगत व्याख्या)।'),'Modern house-signification inference');
  add(hospitalCorroboration,'hospital',1,T('12th-house connection is additionally linked with the 6th / 8th-house lords or malefic influence.','द्वादश भाव का संबंध षष्ठ / अष्टमेश या पाप प्रभाव से भी है।'),'Research heuristic');
  add(mode==='movable','location',2,T('3rd-house movable sign: away from birthplace / foreign place.','तृतीय भाव चर राशि: जन्मस्थान से दूर / विदेश स्थान।'),'BPHS Ch.44 v.34');
  add(mode==='fixed','location',2,T('3rd-house fixed sign: own residence.','तृतीय भाव स्थिर राशि: अपना निवास।'),'BPHS Ch.44 v.34');
  add(mode==='dual','location',2,T('3rd-house dual sign: on the way / in transit.','तृतीय भाव द्विस्वभाव राशि: मार्ग में / यात्रा के दौरान।'),'BPHS Ch.44 v.34');
  add(thirdSaturnRahu,'toxic_water_fire',2,T('Saturn and Rahu influence the 3rd: classical list includes poison, water, fire, falls and confinement.','शनि और राहु का तृतीय भाव पर प्रभाव: शास्त्रीय सूची में विष, जल, अग्नि, गिरना और बंधन शामिल हैं।'),'BPHS Ch.44 vv.27-28');
  add(eighthMoon,'water',2,T('Moon occupies the 8th: classical water-related symbolism.','चंद्रमा अष्टम भाव में: शास्त्रीय जल-संबंधी संकेत।'),'BPHS Ch.44 vv.35-36; Brihat Jataka');
  add(thirdMoon,'health',1,T('Moon influences the 3rd: classical text associates this with a wasting/lung illness category, not a specific event.','चंद्रमा का तृतीय भाव पर प्रभाव: शास्त्रीय पाठ इसे क्षय / फेफड़ों की बीमारी की श्रेणी से जोड़ता है, किसी विशिष्ट घटना से नहीं।'),'BPHS Ch.44 vv.25-26');
  add(moonAfflicted,'moon',1,T('Moon is afflicted by a malefic connection: corroborative only; does not identify a chemical or drowning cause.','चंद्रमा पर पाप प्रभाव: केवल सहायक संकेत; इससे रासायनिक विषाक्तता या डूबने का कारण निर्धारित नहीं होता।'),'Modern research heuristic');
  add(houseVehicleLink,'home_vehicle',1,T('4th-house / 4th-lord is linked with Mars, Saturn, Rahu or the 6th / 8th lords: home / vehicle context for further study.','चतुर्थ भाव / चतुर्थेश का मंगल, शनि, राहु या षष्ठ / अष्टमेश से संबंध: घर / वाहन संदर्भ का आगे अध्ययन।'),'Modern synthesis; 4th-house significations');
  add(homeContext,'home_vehicle',1,T('Fixed 3rd-house sign with 4th-house / 8th-house links supports an own-residence context.','स्थिर तृतीय राशि और चतुर्थ / अष्टम भाव संबंध अपने निवास के संदर्भ को समर्थन देते हैं।'),'BPHS Ch.44 v.34 + research heuristic');
  add(classicWellCombination,'fall_vehicle',2,T('Saturn in 4th, Moon in 7th and Mars in 10th: Brihat Jataka gives a falling-into-a-well combination.','चतुर्थ में शनि, सप्तम में चंद्र और दशम में मंगल: बृहत् जातक में कुएँ में गिरने का योग बताया गया है।'),'Brihat Jataka, On Death, v.2');
  add(stoneCombination,'fall_vehicle',1,T('Sun and Mars together in 4th or 10th: Brihat Jataka gives a stone-strike indication.','सूर्य और मंगल चतुर्थ या दशम में साथ: बृहत् जातक में पत्थर से चोट का संकेत।'),'Brihat Jataka, On Death, v.2');
  add(shrine,'pilgrimage',1,T('Benefic influence on the 8th with a benefic connection to the 9th lord: classical shrine / auspicious-place indication.','अष्टम पर शुभ प्रभाव और नवमेश का शुभ संबंध: शास्त्रीय तीर्थ / शुभ स्थान का संकेत।'),'BPHS Ch.44 v.37');
  add(pilgrimage,'pilgrimage',1,T('Additional 9th-house / Jupiter connection: pilgrimage is a modern extension of the shrine symbolism.','अतिरिक्त नवम भाव / गुरु संबंध: तीर्थयात्रा, मंदिर-स्थान के संकेत का आधुनिक विस्तार है।'),'Modern interpretive extension');
  return {ll,l3,l4,l6,l8,l9,l10,l12,mode,placeText,thirdSaturnRahu,thirdMoon,eighthMoon,waterSymbol,poisonSymbol,hospitalSymbol,hospitalCorroboration,houseVehicleLink,homeContext,classicWellCombination,stoneCombination,shrine,pilgrimage,moonAfflicted,factors,weapon};
}
function analyzeWeapon(ctx) {
  const P=ctx&&ctx.planets,asc=ctx&&ctx.asc;
  if(!P||!asc||!Number.isFinite(Number(asc.sn)))return null;
  const a=((Number(asc.sn)%12)+12)%12,s8=(a+7)%12,s6=(a+5)%12;
  const sg=n=>sign(P[n]),h=n=>house(sg(n),a),ll=LORD[a],l8=LORD[s8],l6=LORD[s6];
  const connected=(x,y)=>sg(x)!==null&&sg(y)!==null&&(sg(x)===sg(y)||aspects(x,sg(x),sg(y))||aspects(y,sg(y),sg(x)));
  const mars8Occupant=h('Mars')===8,mars8Aspect=sg('Mars')!==null&&aspects('Mars',sg('Mars'),s8),marsTo8Lord=connected('Mars',l8);
  const marsLink=mars8Occupant||mars8Aspect||marsTo8Lord;
  const saturnLink=h('Saturn')===8||(sg('Saturn')!==null&&aspects('Saturn',sg('Saturn'),s8))||connected('Saturn',l8);
  const lordConnection=connected(ll,l8);
  const sixthLink=h('Mars')===6||(sg('Mars')!==null&&aspects('Mars',sg('Mars'),s6))||connected('Mars',l6);
  const weak=n=>sg(n)!==null&&({Sun:6,Moon:7,Mars:3,Mercury:11,Jupiter:9,Venus:5,Saturn:0}[n]===sg(n));
  const factors=[];const add=(ok,points,label,source)=>{if(ok)factors.push({points,label,source});};
  add(mars8Occupant,3,T('Mars occupies the 8th — classical weapon association.','मंगल अष्टम में — शास्त्रीय शस्त्र संकेत।'),'Classical');
  add(mars8Aspect,1,T('Mars aspects the 8th house.','मंगल अष्टम भाव को देखता है।'),'Traditional synthesis');
  add(marsTo8Lord,1,T('Mars connects with the 8th lord.','मंगल अष्टमेश से संबंधित है।'),'Traditional synthesis');
  add(lordConnection,2,T('Lagna lord and 8th lord are connected.','लग्नेश और अष्टमेश में संबंध है।'),'User research rule');
  add(sixthLink,2,T('Mars connects with the 6th house / lord.','मंगल का षष्ठ भाव / षष्ठेश से संबंध है।'),'Traditional synthesis');
  add(weak(ll),1,T('Lagna lord is debilitated.','लग्नेश नीच राशि में है।'),'Traditional synthesis');
  add(weak(l8),1,T('8th lord is debilitated.','अष्टमेश नीच राशि में है।'),'Traditional synthesis');
  add(saturnLink,1,T('Saturn influences the 8th house / lord.','शनि अष्टम भाव / अष्टमेश को प्रभावित करता है।'),'User research rule');
  const score=factors.reduce((s,x)=>s+x.points,0);
  return {ll,l8,l6,lordConnection,marsLink,saturnLink,sixthLink,score,max:13,factors};
}
// 22nd Drekkana, 64th Navamsa and Chhidra Graha research inventory.
// No lifespan estimate, strongest-graha ranking or death timing is calculated.
const NATURAL_ENEMIES={Sun:['Venus','Saturn'],Moon:[],Mars:['Mercury'],Mercury:['Moon'],Jupiter:['Mercury','Venus'],Venus:['Sun','Moon'],Saturn:['Sun','Moon','Mars']};
function longitudeOf(obj){if(!obj)return null;const v=Number(obj.sid!=null?obj.sid:obj.longitude!=null?obj.longitude:NaN);return Number.isFinite(v)?norm(v):null;}
function navamsaSign(lon){
 if(lon==null)return null;
 const shared=global.NAVAMSHA_ANALYSIS&&global.NAVAMSHA_ANALYSIS.getVargaSign;
 if(typeof shared==='function')return shared(lon,9);
 const sn=Math.floor(norm(lon)/30),part=Math.min(8,Math.floor((norm(lon)%30)/(30/9))),starts=[0,9,6,3,0,9,6,3,0,9,6,3];
 return(starts[sn]+part)%12;
}
function drekkanaSign(lon){
 if(lon==null)return null;
 const shared=global.NAVAMSHA_ANALYSIS&&global.NAVAMSHA_ANALYSIS.getVargaSign;
 if(typeof shared==='function')return shared(lon,3);
 const n=norm(lon),sn=Math.floor(n/30),deg=n%30;
 return(sn+Math.floor(deg/10)*4)%12;
}
function analyzeTechnical(ctx){
 const P=ctx&&ctx.planets,asc=ctx&&ctx.asc;if(!P||!asc)return null;
 const alon=longitudeOf(asc),mlon=longitudeOf(P.Moon);if(alon==null||mlon==null)return{available:false};
 const a=Math.floor(alon/30),kharaSign=drekkanaSign(norm(alon+210)),kharaLord=LORD[kharaSign];
 const moonNav=navamsaSign(mlon),nav64Sign=(moonNav+63)%12,nav64Lord=LORD[nav64Sign],s8=(a+7)%12,l8=LORD[s8],ll=LORD[a],d9Asc=navamsaSign(alon);
 const sg=n=>longitudeOf(P[n])==null?null:Math.floor(longitudeOf(P[n])/30),on8=n=>sg(n)===s8,asp8=n=>sg(n)!==null&&aspects(n,sg(n),s8),seven=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
 const occupants=seven.filter(on8),aspectors=seven.filter(n=>!on8(n)&&asp8(n)),conjunct=seven.filter(n=>n!==l8&&sg(n)!==null&&sg(n)===sg(l8)),enemies=(NATURAL_ENEMIES[l8]||[]).filter(n=>P[n]&&sg(n)!==null);
 const items=[{name:'8th lord',planet:l8,source:'Jataka Parijata, Ch. V, v.52–53'},...occupants.map(n=>({name:'Planet occupying 8th',planet:n,source:'Jataka Parijata, Ch. V, v.52–53'})),...aspectors.map(n=>({name:'Planet aspecting 8th',planet:n,source:'Jataka Parijata, Ch. V, v.52–53'})),{name:'22nd Drekkana lord (Khara)',planet:kharaLord,detail:SIGNS_EN[kharaSign],source:'Khara Drekkana tradition'},...conjunct.map(n=>({name:'Planet conjunct 8th lord',planet:n,source:'Jataka Parijata, Ch. V, v.52–53'})),{name:'64th Navamsa lord from Moon',planet:nav64Lord,detail:SIGNS_EN[nav64Sign],source:'Jataka Parijata, Ch. V, v.52–53'},...enemies.map(n=>({name:'Potential Atisatru of 8th lord (natural-enemy proxy)',planet:n,detail:'Temporary friendship is not calculated; this is only a natural-enemy proxy',source:'Parashari natural friendship table; proxy, not a full Atisatru calculation'}))];
 const d9Planets=[ll,l8,kharaLord,nav64Lord].filter((n,i,arr)=>arr.indexOf(n)===i);
 d9Planets.forEach(n=>{const lon=longitudeOf(P[n]),d9sign=navamsaSign(lon);if(d9sign!==null)items.push({name:'D9 exploratory cross-reference',planet:n,detail:`${SIGNS_EN[d9sign]} · D9 house ${((d9sign-d9Asc+12)%12)+1}`,source:'Exploratory Navamsa context; not a standalone classical death rule'});});
 const seen=new Set(),unique=items.filter(x=>{const k=x.name+'|'+x.planet;if(seen.has(k))return false;seen.add(k);return true;});
 return{available:true,kharaSign,kharaLord,nav64Sign,nav64Lord,l8,d9Asc,items:unique};
}
function renderForPanel(ctx) {
  try {
    const r=analyze(ctx);if(!r)return '';
    const tech=analyzeTechnical(ctx);
    const row=(label,yes)=>`<div style="font-size:10px;margin:3px 0;color:${yes?'var(--text)':'var(--muted)'}">${yes?'✓':'—'} ${esc(label)}</div>`;
    const factorRows=r.factors.map(f=>`<div style="font-size:9.5px;padding:4px 0;border-bottom:1px solid rgba(255,255,255,.06)"><b style="color:var(--gold)">+${f.points}</b> ${esc(f.label)} <span style="color:var(--muted)">[${esc(f.source)}]</span></div>`).join('');
    const grouped={};r.factors.forEach(f=>(grouped[f.category]||(grouped[f.category]=[])).push(f));
    const group=(key,title)=>grouped[key]?`<div style="margin:8px 0 3px;font-size:10px;font-weight:700;color:var(--gold)">${esc(title)}</div>${grouped[key].map(f=>`<div style="font-size:9.5px;padding:3px 0">• ${esc(f.label)} <span style="color:var(--muted)">[${esc(f.source)}]</span></div>`).join('')}`:'';
    const weapon=r.weapon;
    const weaponHtml=weapon?`<section class="pred-item" style="border-left:3px solid #D18B55;margin:12px 0;padding:10px"><div class="pred-title" style="color:#D18B55">⚖ ${esc(T('Weapon / violent-injury symbolism — research analysis','शस्त्र / हिंसक चोट संकेत — शोध विश्लेषण'))}</div><div style="font-size:9px;color:var(--muted);margin:4px 0 8px">${esc(T('Lagna lord','लग्नेश'))}: <b>${esc(weapon.ll)}</b> · ${esc(T('8th lord','अष्टमेश'))}: <b>${esc(weapon.l8)}</b> · ${esc(T('6th lord','षष्ठेश'))}: <b>${esc(weapon.l6)}</b></div>${row(T('Lagna lord–8th lord connection','लग्नेश–अष्टमेश संबंध'),weapon.lordConnection)}${row(T('Mars connection to 8th (weapon symbolism)','अष्टम से मंगल का संबंध'),weapon.marsLink)}${row(T('Saturn influence on 8th','अष्टम पर शनि का प्रभाव'),weapon.saturnLink)}<div style="font-size:10px;margin:8px 0"><b>${esc(T('Heuristic research score','अनुमानित शोध स्कोर'))}: ${weapon.score} / ${weapon.max}</b></div>${weapon.factors.map(f=>`<div style="font-size:9.5px;padding:3px 0">+${f.points} ${esc(f.label)} <span style="color:var(--muted)">[${esc(f.source)}]</span></div>`).join('')}<div style="font-size:9px;line-height:1.55;margin-top:8px;color:var(--muted)">${esc(T('Classical sources refer to weapons, not firearms. A gunshot reading is a modern extrapolation, not a textual prediction.','शास्त्रीय स्रोत शस्त्रों का उल्लेख करते हैं, आग्नेयास्त्रों का नहीं। गोली लगने की व्याख्या आधुनिक विस्तार है, शास्त्रीय भविष्यवाणी नहीं।'))}</div></section>`:'';
    const technicalHtml=tech&&tech.available?`<section id="chhidraResearchCard" class="pred-item" style="border-left:3px solid #9A83B8;margin:12px 0;padding:10px"><div class="pred-title" style="color:#9A83B8">✧ ${esc(T('22nd Drekkana · 64th Navamsa · Chhidra Grahas','22वाँ द्रेष्काण · 64वाँ नवांश · छिद्र ग्रह'))}</div><div style="font-size:9px;color:var(--muted);margin:5px 0 8px">${esc(T('22nd Drekkana lord','22वें द्रेष्काण का स्वामी'))}: <b>${esc(tech.kharaLord)}</b> (${esc(SIGNS_EN[tech.kharaSign])}) · ${esc(T('64th Navamsa lord from Moon','चंद्र से 64वें नवांश का स्वामी'))}: <b>${esc(tech.nav64Lord)}</b> (${esc(SIGNS_EN[tech.nav64Sign])}) · ${esc(T('8th lord','अष्टमेश'))}: <b>${esc(tech.l8)}</b></div>${tech.items.map(x=>`<div style="font-size:9px;padding:4px 0;border-bottom:1px solid rgba(255,255,255,.05)"><b>${esc(x.name)}:</b> ${esc(x.planet)} ${x.detail?'('+esc(x.detail)+')':''} <span style="color:var(--muted)">[${esc(x.source)}]</span></div>`).join('')}<div style="font-size:9px;line-height:1.55;margin-top:8px;color:var(--muted)">${esc(T('Traditional factor inventory plus an explicitly exploratory D9 cross-reference. It does not rank danger or predict death, lifespan, cause or timing. Exact sidereal Ascendant and Moon longitudes are required.','पारंपरिक कारकों की सूची तथा स्पष्ट रूप से खोजपरक D9 संदर्भ। इससे खतरे की रैंकिंग या मृत्यु, आयु, कारण अथवा समय की भविष्यवाणी नहीं होती। लग्न और चंद्रमा की सटीक निरयन देशांतर आवश्यक है।'))}</div></section>`:`<section id="chhidraResearchCard" class="pred-item" style="margin:12px 0;padding:9px;color:var(--muted);font-size:9px">${esc(T('22nd Drekkana / 64th Navamsa unavailable: exact Ascendant or Moon longitude missing.','22वें द्रेष्काण / 64वें नवांश का विश्लेषण उपलब्ध नहीं: लग्न या चंद्रमा की सटीक देशांतर अनुपलब्ध है।'))}</section>`;
    return weaponHtml+technicalHtml+`<section id="deathCircumstancesResearchCard" class="pred-item" style="border-left:3px solid #8A9CCB;margin:12px 0;padding:10px"><div class="pred-title" style="color:#8A9CCB">⌖ ${esc(T('Death circumstances — traditional research indicators','मृत्यु-परिस्थितियाँ — पारंपरिक शोध संकेत'))}</div><div style="font-size:9px;line-height:1.55;color:var(--muted);margin:4px 0 8px">${esc(T('3rd-house sign modality','तृतीय भाव की राशि की प्रकृति'))}: <b>${esc(r.mode)}</b> · ${esc(r.placeText)}</div>${group('hospital',T('Hospital / institution / isolation','अस्पताल / संस्थान / एकांत'))}${group('location',T('Place or travel context','स्थान या यात्रा संदर्भ'))}${group('toxic_water_fire',T('Poison / water / fire / fall symbolism','विष / जल / अग्नि / गिरने के संकेत'))}${group('water',T('Water-related symbolism','जल-संबंधी संकेत'))}${group('health',T('Health symbolism','स्वास्थ्य संकेत'))}${group('moon',T('Moon condition','चंद्रमा की स्थिति'))}${group('home_vehicle',T('Home / vehicle context','घर / वाहन संदर्भ'))}${group('fall_vehicle',T('Specific fall-related classical combinations','गिरने से जुड़े विशिष्ट शास्त्रीय योग'))}${group('pilgrimage',T('Shrine / pilgrimage context','तीर्थ / तीर्थयात्रा संदर्भ'))}<div style="font-size:9px;line-height:1.6;margin-top:9px;padding-top:8px;border-top:1px solid var(--border2);color:var(--muted)">${esc(T('Interpretation limits: 12th-house hospital meaning and vehicle/pilgrimage extensions are modern contextual interpretations, not direct death predictions from BPHS. Moon affliction alone does not establish drowning or chemical poisoning. Classical combinations are historical astrological claims, not empirically validated and must never be used to predict an individual’s death, cause, timing, medical condition or safety.','व्याख्या की सीमाएँ: द्वादश भाव से अस्पताल तथा वाहन / तीर्थयात्रा के अर्थ आधुनिक संदर्भगत व्याख्याएँ हैं, BPHS की प्रत्यक्ष मृत्यु-भविष्यवाणियाँ नहीं। केवल चंद्रमा का पीड़ित होना डूबने या रासायनिक विषाक्तता को सिद्ध नहीं करता। ये ऐतिहासिक ज्योतिषीय दावे हैं, वैज्ञानिक रूप से प्रमाणित नहीं; इनसे किसी व्यक्ति की मृत्यु, कारण, समय, स्वास्थ्य या सुरक्षा की भविष्यवाणी नहीं करनी चाहिए।'))}</div></section>`;
  } catch(e){console.error('Death circumstances extension failed',e);return '';}
}
global.VIOLENT_DEATH_EXT={analyze,analyzeWeapon,analyzeTechnical,renderForPanel};
})(typeof window!=='undefined'?window:globalThis);
