/*
 * Jyotish Shared Calculation Engine
 * Canonical sign/house/Arudha/Argala helpers used by chart and rule modules.
 * This module deliberately returns provenance/coverage metadata and never
 * converts missing inputs into a negative result.
 */
(function(root){
  'use strict';
  const C = root.ASTRO_CONSTANTS || {};
  const SIGNS = C.SIGNS || ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
  const CLASSICAL = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
  const GRAHAS = [...CLASSICAL,'Rahu','Ketu'];
  const mod12 = n => ((Number(n)%12)+12)%12;
  const signIndex = p => {
    if (Number.isInteger(p)) return mod12(p);
    if (Number.isFinite(Number(p?.sn))) return mod12(Number(p.sn));
    if (typeof p?.sign === 'string') return SIGNS.findIndex(s=>s.toLowerCase()===p.sign.toLowerCase());
    return -1;
  };
  const longitude = p => {
    if (Number.isFinite(Number(p?.sid))) return ((Number(p.sid)%360)+360)%360;
    const s=signIndex(p); return s<0?null:s*30+(Number(p?.deg)||0);
  };
  const normalizeChart = chart => {
    if (!chart || !chart.planets) return {status:'not_evaluated',reason:'Chart planetary positions unavailable.',chart:null};
    const asc = chart.asc || chart.ascendant || null;
    if (signIndex(asc)<0) return {status:'not_evaluated',reason:'Ascendant sign unavailable.',chart:null};
    const planets={};
    GRAHAS.forEach(n=>{const p=chart.planets[n];if(p&&signIndex(p)>=0)planets[n]={...p,sn:signIndex(p),sid:longitude(p)};});
    return {status:'ready',chart:{...chart,asc:{...asc,sn:signIndex(asc)},planets}};
  };
  const houseFromAsc = (chart, planetOrSign) => {
    const a=signIndex(chart?.asc),s=signIndex(planetOrSign);
    return a<0||s<0?null:mod12(s-a)+1;
  };
  const relativeHouse = (base, planetOrSign, reverse=false) => {
    const a=signIndex(base),b=signIndex(planetOrSign);
    return a<0||b<0?null:(reverse?mod12(a-b):mod12(b-a))+1;
  };
  // Canonical relationship and placement helpers shared by Yoga/Dosha evaluators.
  const sameSign = (a,b) => signIndex(a)>=0 && signIndex(a)===signIndex(b);
  const conjunction = (a,b) => sameSign(a,b);
  const planetsInHouse = (chart, house, names=GRAHAS) => {
    if (!chart || !chart.planets || !Number.isInteger(Number(house))) return [];
    return names.filter(name => chart.planets[name] && houseFromAsc(chart, chart.planets[name]) === Number(house));
  };
  const planetsInRelativeHouse = (chart, base, house, names=GRAHAS, reverse=false) => {
    if (!chart || !chart.planets || signIndex(base)<0 || !Number.isInteger(Number(house))) return [];
    return names.filter(name => chart.planets[name] && relativeHouse(base, chart.planets[name], reverse) === Number(house));
  };
  const normalizeEvaluation = (value, fallback='not_evaluated') => {
    if (value && typeof value === 'object' && typeof value.result === 'boolean') {
      const status = value.status === 'not_evaluated' ? 'not_evaluated'
        : (['calculated','partial','unavailable'].includes(value.coverageStatus) ? value.coverageStatus : fallback);
      return {...value, status, result: value.result, rationale: value.rationale || ''};
    }
    if (typeof value === 'boolean') return {status:fallback,result:value,rationale:''};
    return {status:'not_evaluated',result:false,rationale:'Evaluator returned no supported result.'};
  };
  const lordOfSign = s => C.SIGN_LORDS?.[mod12(s)] || null;
  const CO_LORDS = {7:['Mars','Ketu'],10:['Saturn','Rahu']};
  const OWNED_SIGNS = {
    Sun:[4], Moon:[3], Mars:[0,7], Mercury:[2,5], Jupiter:[8,11],
    Venus:[1,6], Saturn:[9,10], Rahu:[10], Ketu:[7]
  };
  const EXALTATION_SIGN = {Sun:0,Moon:1,Mars:9,Mercury:5,Jupiter:3,Venus:11,Saturn:6};
  const SIGN_TYPE = s => [0,3,6,9].includes(mod12(s))?'movable':([1,4,7,10].includes(mod12(s))?'fixed':'dual');
  const TYPE_RANK = {movable:1,fixed:2,dual:3};
  const isOddSign = s => mod12(s)%2===0;
  function rasiAspects(from,to){
    from=mod12(from);to=mod12(to);if(from===to)return false;
    const a=SIGN_TYPE(from),b=SIGN_TYPE(to);
    if(a==='dual')return b==='dual';
    if(a==='movable')return b==='fixed'&&mod12(to-from)!==1;
    return b==='movable'&&mod12(to-from)!==11;
  }
  const planetsInSign=(sign,planets)=>GRAHAS.filter(n=>signIndex(planets?.[n])===mod12(sign));
  const planetAspectsSign=(planet,sign,planets)=>{
    const ps=signIndex(planets?.[planet]);return ps>=0&&rasiAspects(ps,sign);
  };
  function planetAdvancement(name,p){
    const d=Number(p?.deg)||0;return ['Rahu','Ketu'].includes(name)?30-d:d;
  }
  function resolveCoLord(sign,planets){
    const candidates=CO_LORDS[mod12(sign)];
    if(!candidates)return {status:'resolved',lord:lordOfSign(sign),reason:'Single sign lord.'};
    const [a,b]=candidates,sa=signIndex(planets?.[a]),sb=signIndex(planets?.[b]);
    if(sa<0||sb<0)return {status:'not_evaluated',lords:candidates,reason:'Both co-lord positions are required.'};
    if(sa===mod12(sign)&&sb!==mod12(sign))return {status:'resolved',lord:b,reason:`${a} occupies its own dual-ruled sign; ${b} selected by the source convention.`};
    if(sb===mod12(sign)&&sa!==mod12(sign))return {status:'resolved',lord:a,reason:`${b} occupies its own dual-ruled sign; ${a} selected by the source convention.`};
    const score=(name)=>{
      const p=planets[name],ps=signIndex(p),occupants=planetsInSign(ps,planets).filter(x=>x!==name).length;
      const disp=lordOfSign(ps);
      const influencers=['Jupiter','Mercury',disp].filter(Boolean);
      const influenceCount=influencers.filter(x=>signIndex(planets[x])===ps||planetAspectsSign(x,ps,planets)).length;
      const exalted=EXALTATION_SIGN[name]===ps?1:0;
      return [occupants,influenceCount,exalted,TYPE_RANK[SIGN_TYPE(ps)],planetAdvancement(name,p)];
    };
    const A=score(a),B=score(b);let idx=-1;
    for(let i=0;i<A.length;i++){if(Math.abs(A[i]-B[i])>1e-8){idx=i;break;}}
    if(idx<0)return {status:'not_evaluated',lords:candidates,reason:'Co-lords remain tied after the configured strength hierarchy.',scores:{[a]:A,[b]:B}};
    const winner=A[idx]>B[idx]?a:b;
    return {status:'resolved',lord:winner,reason:['More planetary conjunctions','More Jupiter/Mercury/dispositor Rasi Drishti contacts','Exaltation','Stronger occupied sign modality','Greater sign advancement (nodes measured from sign end)'][idx],scores:{[a]:A,[b]:B}};
  }
  function resolveSignLord(sign,planets){return CO_LORDS[mod12(sign)]?resolveCoLord(sign,planets):{status:'resolved',lord:lordOfSign(sign),reason:'Single sign lord.'};}
  function strongerOwnedSign(planet,planets){
    const signs=OWNED_SIGNS[planet]||[];
    if(!signs.length)return {status:'not_evaluated',reason:`No owned sign is defined for ${planet}.`};
    if(signs.length===1)return {status:'resolved',sign:signs[0],reason:'Single owned sign.'};
    const strength=(sign)=>{
      const occupants=planetsInSign(sign,planets);
      const lordInfo=resolveSignLord(sign,planets);
      if(lordInfo.status!=='resolved')return {status:'not_evaluated',reason:lordInfo.reason};
      const influencers=['Jupiter','Mercury',lordInfo.lord].filter(Boolean);
      const influenceCount=influencers.filter(x=>signIndex(planets[x])===sign||planetAspectsSign(x,sign,planets)).length;
      const exaltedCount=GRAHAS.filter(n=>EXALTATION_SIGN[n]===sign&&signIndex(planets[n])===sign).length;
      const signLord=lordInfo.lord, lordPos=signIndex(planets[signLord]);
      const oddity=(lordPos>=0&&isOddSign(lordPos)!==isOddSign(sign))?1:0;
      const lordAdv=planetAdvancement(signLord,planets[signLord]);
      return {status:'resolved',score:[occupants.length,influenceCount,exaltedCount,oddity,TYPE_RANK[SIGN_TYPE(sign)],lordAdv],occupants:occupants,lordInfo};
    };
    const A=strength(signs[0]),B=strength(signs[1]);
    if(A.status!=='resolved'||B.status!=='resolved')return {status:'not_evaluated',signs,reason:'Owned-sign strength could not be fully resolved.',details:[A,B]};
    for(let i=0;i<A.score.length;i++){
      if(Math.abs(A.score[i]-B.score[i])>1e-8)return {status:'resolved',sign:A.score[i]>B.score[i]?signs[0]:signs[1],scores:{[signs[0]]:A.score,[signs[1]]:B.score},reason:['More occupied planets','More Jupiter/Mercury/sign-lord Rasi Drishti contacts','More exalted planets','Lord in opposite odd/even parity','Stronger sign modality','Greater advancement of sign lord'][i]};
    }
    return {status:'not_evaluated',signs,reason:'Both owned signs remain tied after the documented hierarchy.',details:[A,B]};
  }
  function projectPada(sourceSign,lordSign){
    const distance=mod12(lordSign-sourceSign);let padaSign=mod12(lordSign+distance),exception=null;
    if(padaSign===sourceSign||mod12(padaSign-sourceSign)===6){padaSign=mod12(padaSign+9);exception='Computed pada fell in the 1st or 7th from its source; shifted to the 10th from the computed pada.';}
    return {padaSign,exception,distance};
  }
  function arudhaPada(houseNo, ascSign, planets){
    if(!Number.isInteger(houseNo)||houseNo<1||houseNo>12||signIndex(ascSign)<0||!planets)
      return {status:'not_evaluated',reason:'House, ascendant or planetary positions missing.',house:houseNo};
    const sourceSign=mod12(signIndex(ascSign)+houseNo-1);
    const lordChoice=resolveSignLord(sourceSign,planets);
    if(lordChoice.status!=='resolved')return {status:'not_evaluated',reason:lordChoice.reason,house:houseNo,sourceSign,coLordChoice:lordChoice};
    const lord=lordChoice.lord,lordData=planets[lord],lordSign=signIndex(lordData);
    if(!lord||lordSign<0)return {status:'not_evaluated',reason:`Position of ${lord||'house lord'} unavailable.`,house:houseNo,sourceSign,lord};
    const projected=projectPada(sourceSign,lordSign),padaSign=projected.padaSign;
    return {status:'calculated',house:houseNo,sourceSign,sourceSignName:SIGNS[sourceSign],lord,lordSign,padaSign,sign:padaSign,signName:SIGNS[padaSign],chartHouse:mod12(padaSign-signIndex(ascSign))+1,exception:projected.exception,method:'House-to-lord distance projected from lord; 1st/7th exception applied.',coLordChoice:CO_LORDS[sourceSign]?lordChoice:null};
  }
  function allArudhaPadas(ascSign,planets){return Array.from({length:12},(_,i)=>arudhaPada(i+1,ascSign,planets));}
  function arudhaPadasFromReference(referenceSign,planets){return Array.from({length:12},(_,i)=>arudhaPada(i+1,referenceSign,planets));}
  function suryaArudhas(planets){const sun=planets?.Sun;return signIndex(sun)<0?{status:'not_evaluated',reason:'Sun position unavailable.'}:arudhaPadasFromReference(sun,planets);}
  function chandraArudhas(planets){const moon=planets?.Moon;return signIndex(moon)<0?{status:'not_evaluated',reason:'Moon position unavailable.'}:arudhaPadasFromReference(moon,planets);}
  function grahaArudha(planet,planets,ascSign=null){
    const p=planets?.[planet],sourceSign=signIndex(p);
    if(sourceSign<0)return {status:'not_evaluated',planet,reason:`${planet} position unavailable.`};
    const owned=strongerOwnedSign(planet,planets);
    if(owned.status!=='resolved')return {status:'not_evaluated',planet,sourceSign,reason:owned.reason,ownedSignChoice:owned};
    const projected=projectPada(sourceSign,owned.sign),padaSign=projected.padaSign;
    return {status:'calculated',planet,sourceSign,sourceSignName:SIGNS[sourceSign],ownedSign:owned.sign,ownedSignName:SIGNS[owned.sign],padaSign,sign:padaSign,signName:SIGNS[padaSign],chartHouse:signIndex(ascSign)>=0?mod12(padaSign-signIndex(ascSign))+1:null,exception:projected.exception,ownedSignChoice:owned,method:'Graha Arudha: count from the planet’s occupied sign to its owned sign, project the same count; apply 1st/7th exception.'};
  }
  function allGrahaArudhas(planets,ascSign=null){return GRAHAS.map(name=>grahaArudha(name,planets,ascSign));}
  const NATURAL_MALEFICS=['Sun','Mars','Saturn','Rahu','Ketu'];
  const ARGALA_PAIRS=[
    {house:2,obstruction:12,label:'Sustenance',sourceOffset:1,blockOffset:11},
    {house:4,obstruction:10,label:'Drive / progress',sourceOffset:3,blockOffset:9},
    {house:5,obstruction:9,label:'Support / purva punya',sourceOffset:4,blockOffset:8},
    {house:11,obstruction:3,label:'Gains / fulfilment',sourceOffset:10,blockOffset:2}
  ];
  function argalaForSign(targetSign,planets){
    const target=signIndex(targetSign);
    if(target<0||!planets)return {status:'not_evaluated',reason:'Target sign or planetary positions unavailable.'};
    const bodies=GRAHAS.map(name=>{const p=planets[name],s=signIndex(p);if(s<0)return null;const reverse=name==='Ketu';const h=relativeHouse(target,s,reverse);return {planet:name,sign:s,signName:SIGNS[s],degree:Number(p.deg)||0,house:h,longitude:longitude(p),status:p.status||''};}).filter(Boolean);
    const groups=ARGALA_PAIRS.map(pair=>{
      const argala=bodies.filter(p=>p.house===pair.house),virodha=bodies.filter(p=>p.house===pair.obstruction);
      const quarterChecks=argala.map(ap=>{const expectedQuarter=3-Math.min(3,Math.floor(ap.degree/7.5));const blockers=virodha.filter(v=>Math.min(3,Math.floor(v.degree/7.5))===expectedQuarter);return {planet:ap.planet,degree:ap.degree,quarter:Math.min(4,Math.floor(ap.degree/7.5)+1),expectedObstructorQuarter:expectedQuarter+1,blockedBy:blockers.map(v=>v.planet),quarterBlocked:blockers.length>0};});
      let status='No Argala';if(argala.length>virodha.length)status='Argala prevails by count';else if(argala.length<virodha.length)status='Virodhargala prevails by count';else if(argala.length)status='Equal count — strength/degree-quarter review required';
      return {...pair,argala,virodha,status,quarterChecks};
    });
    const thirdHouseMalefics=bodies.filter(p=>p.house===3&&NATURAL_MALEFICS.includes(p.planet));
    const vipareetaArgala=thirdHouseMalefics.length>=3?{present:true,planets:thirdHouseMalefics.map(p=>p.planet),note:'Three or more natural malefics in the 3rd are reported separately as Vipareeta Argala, not ordinary Virodhargala.'}:{present:false,planets:thirdHouseMalefics.map(p=>p.planet)};
    return {status:'calculated',targetSign:target,signName:SIGNS[target],groups,bodies,vipareetaArgala,method:'Sign-based 2/4/5/11 Argala and 12/10/9/3 Virodhargala; nine grahas; Rahu counted zodiacally and Ketu in reverse.',limitations:['Count comparison is not a complete strength adjudication.','Quarter matches are shown as a refinement aid; interpretive strength remains manual.','Special three-malefics-in-3rd condition is reported separately.']};
  }
  function evaluateRule(rule,chart){
    if(!rule||typeof rule.evaluate!=='function')return {status:'not_evaluated',result:false,rationale:'Rule evaluator unavailable.'};
    const normalized=normalizeChart(chart);if(normalized.status!=='ready')return {status:'not_evaluated',result:false,rationale:normalized.reason};
    try {const r=rule.evaluate(normalized.chart);return r&&typeof r.result==='boolean'?r:{status:'not_evaluated',result:false,rationale:'Rule returned an unsupported result.'};}
    catch(e){return {status:'not_evaluated',result:false,rationale:'Rule evaluation error: '+e.message};}
  }
  const api={version:'1.2.0',SIGNS,CLASSICAL,GRAHAS,signIndex,longitude,normalizeChart,houseFromAsc,relativeHouse,sameSign,conjunction,planetsInHouse,planetsInRelativeHouse,normalizeEvaluation,lordOfSign,rasiAspects,resolveCoLord,resolveSignLord,strongerOwnedSign,arudhaPada,allArudhaPadas,suryaArudhas,chandraArudhas,grahaArudha,allGrahaArudhas,ARGALA_PAIRS,argalaForSign,evaluateRule};
  root.JYOTISH_SHARED_ENGINE=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:(typeof self!=='undefined'?self:window));
