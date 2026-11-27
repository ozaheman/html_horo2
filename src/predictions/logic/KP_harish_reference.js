(function () {
  'use strict';
  const signs=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
  const rulers=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
  const exalt={Sun:0,Moon:1,Mars:9,Mercury:5,Jupiter:3,Venus:11,Saturn:6};
  const groups={Money:[[2,6,10,11],[5,8,9,12]],Marriage:[[2,7,11],[1,6,8,9,10,12]],'Childbirth':[[2,5,11],[1,4,8,9,10,12]],Education:[[4,9,11],[3,8,12]]};
  const esc=s=>String(s==null?'—':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const sign=s=>Math.floor(((s%360)+360)%360/30);
  const hit=(xs,ys)=>ys.filter(x=>xs.includes(x));
  function analyze(data,ascSign) {
    const csl=h=>data.cuspLords[h-1].subLord;
    const row=h=>data.byPlanet[csl(h)];
    const seven=row(7), ten=row(10), p=data.positions[csl(7)];
    const dual=[2,5,8,11].includes(sign(p.sid));
    const mercury=csl(7)==='Mercury', starMercury=p.star==='Mercury';
    const partner=hit(seven.houses,[2,11]);
    const ninth=(ascSign+8)%12, lord=rulers[ninth], natal=data.positions[lord];
    const lordSign=sign(natal.sid), house=(lordSign-ascSign+12)%12+1;
    return {marriage:{lord:csl(7),houses:seven.houses,matched:hit(seven.houses,[2,7,11])},
      second:{dual,mercury,starMercury,sign:signs[sign(p.sid)],star:p.star,partner,matched:(dual||mercury||starMercury)&&partner.length>0},
      career:{lord:csl(10),houses:ten.houses,job:ten.houses.includes(6),business:ten.houses.includes(7)},
      wealth:[2,11].map(h=>({house:h,lord:csl(h),houses:row(h).houses,matched:hit(row(h).houses,[2,6,10,11])})),
      lakshmi:{lord,sign:signs[lordSign],house,dignity:rulers[lordSign]===lord?'own sign':exalt[lord]===lordSign?'exaltation':'neither own nor exalted',condition:(rulers[lordSign]===lord||exalt[lord]===lordSign)&&[1,4,5,7,9,10].includes(house)}};
  }
  function render(data,ascSign,md,now,options) {
    if (!data || data.error) return '<div class="pred-item">Reference predictions unavailable: '+esc(data&&data.error||'KP data unavailable')+'.</div>';
    if (!Number.isInteger(ascSign)||ascSign<0||ascSign>11) return '<div class="pred-item">Reference predictions unavailable: natal ascendant sign missing.</div>';
    const r=analyze(data,ascSign), s=r.second;
    const verdict=b=>b?'Rule matched':'Rule not matched';
    const card=(title,method,result,effect,mistake)=>'<div class="pred-item" style="border-left:3px solid #9b6fff;font-size:10px;line-height:1.55"><b>'+title+'</b><div><b>Method:</b> '+method+'</div><div><b>Chart result:</b> '+result+'</div><div><b>Interpretation:</b> '+effect+'</div><div><b>Common mistakes:</b> '+mistake+'</div></div>';
    let out='<div style="font-size:9px;color:var(--muted)">Harish Kumar supplied transcripts · '+esc(data.method)+(data.warning?' · ⚠ '+esc(data.warning):'')+'. Interpretive associations, not verified forecasts; birth time, ayanamsa and house system affect results.</div>';
    out+=card('Marriage','7th cusp sub-lord signifies any of H2, H7, H11.',esc(r.marriage.lord)+' → H'+r.marriage.houses.join(', H')+'; matches '+(r.marriage.matched.join(', ')||'none')+'. <b>'+verdict(r.marriage.matched.length)+'</b>.','A match is the transcript’s marriage-promise indicator; absence is not proof that marriage cannot happen.','Judging only the 7th sign or treating a symbolic promise as a certain event.');
    if ((!options || !options.marriageOnly) || (r.marriage.matched.length && s.matched)) out+=card('Second marriage','7th cusp sub-lord is Mercury or in a dual sign, plus signifies H2 or H11; the transcript also mentions a Mercury star-lord connection.',esc(r.marriage.lord)+' in '+esc(s.sign)+'; star lord '+esc(s.star)+'; dual sign '+(s.dual?'yes':'no')+'; Mercury sub-lord '+(s.mercury?'yes':'no')+'; Mercury star '+(s.starMercury?'yes':'no')+'; H2/H11 match '+(s.partner.join(', ')||'none')+'. <b>'+verdict(s.matched)+'</b>.','The worked example accepts either H2 or H11, although another passage says both. Mercury as star lord is treated as an additional connection, as stated in the mistakes section. A match does not establish divorce or a second marriage.','Assuming divorce or marital difficulties imply remarriage; checking Mercury alone, ignoring dual signs, the star lord or the H2/H11 condition.');
    if (options && options.marriageOnly) out+=renderMarriageWindows(data,options.tree,now,r.marriage.matched.length>0);
    if (!options || !options.marriageOnly) {
    out+=card('Wealth / Lakshmi','KP: check H2 and H11 cusp sub-lords for H2, H6, H10 or H11. Separately, the supplied traditional rule checks the 9th lord’s dignity and house plus a strong ascendant lord.',r.wealth.map(x=>'H'+x.house+' CSL '+esc(x.lord)+' → H'+x.houses.join(', H')+'; matched '+(x.matched.join(', ')||'none')).join(' · ')+'. Traditional D1: 9th lord '+esc(r.lakshmi.lord)+' in '+esc(r.lakshmi.sign)+', house '+r.lakshmi.house+' ('+r.lakshmi.dignity+'); placement condition '+verdict(r.lakshmi.condition)+'.','KP indicators are not the named classical Lakshmi Yoga. The traditional check is partial: ascendant-lord strength is not assessed, so yoga formation cannot be concluded.','Equating KP money associations with a complete classical yoga, or promising wealth from a single factor.');
    out+=card('Job versus business','10th cusp sub-lord signifies H6 for service and H7 for business.',esc(r.career.lord)+' → H'+r.career.houses.join(', H')+'; service '+verdict(r.career.job)+'; business '+verdict(r.career.business)+'.',r.career.job&&r.career.business?'Both associations appear; the rule alone does not choose between them.':r.career.job?'Service association appears.':r.career.business?'Business association appears.':'Neither association appears under this rule.','Using only the 10th sign, or treating a symbolic association as career or investment advice.');
    }
    const current=md&&Array.isArray(md.subs)?md.subs.find(x=>new Date(x.start)<=now&&now<new Date(x.end)):null;
    const next=current?md.subs[md.subs.indexOf(current)+1]:null;
    const period=x=>{if(!x||!data.byPlanet[x.lord])return 'Unavailable';const q=data.byPlanet[x.lord];return esc(x.lord)+' (ends '+esc(new Date(x.end).toLocaleDateString())+'); star '+esc(q.star)+' in H'+q.starHouse+'; planet in H'+q.house;};
    out+='<div class="pred-item" style="font-size:10px"><b>Running Dasha — stellar method</b><div>Mahadasha: '+period(md)+'<br>Antardasha: '+period(current)+'<br>Next Antardasha: '+period(next)+(current&&!next?' (next period may be in the next Mahadasha)':'')+'</div><div>Compare the star-lord’s occupied KP house first, then the planet’s occupied house, with the event-specific groups below. These are separate from the broader combined significator lists above.</div>';
    for(const [name,g] of Object.entries(groups)) {
      if (options && options.marriageOnly && name !== 'Marriage') continue;
      const classify=x=>{const row=x&&data.byPlanet[x.lord];if(!row)return 'unavailable';const h=row.starHouse;return 'H'+h+' '+(g[0].includes(h)?'supporting':g[1].includes(h)?'challenging':'neutral / unclassified');};
      out+='<div><b>'+esc(name)+':</b> supporting '+g[0].join(', ')+'; challenging '+g[1].join(', ')+'. MD '+classify(md)+'; AD '+classify(current)+'; next AD '+classify(next)+'.</div>';
    }
    return out+'<div>Common mistakes: ignoring the star lord, applying money-house meanings to every question, or overlooking period end dates and mixed factors.</div></div>';
  }
  function marriageWindows(data,tree,now) {
    const from=new Date(now).getTime(), result=[];
    if (!Number.isFinite(from) || !Array.isArray(tree)) return result;
    const supports=node=>node && data.byPlanet[node.lord] && Array.isArray(data.byPlanet[node.lord].houses) && data.byPlanet[node.lord].houses.some(h=>[2,7,11].includes(h));
    for(const md of tree) if(supports(md)) for(const ad of (Array.isArray(md.subs)?md.subs:[])) if(supports(ad)) for(const pd of (Array.isArray(ad.subs)?ad.subs:[])) {
      const start=Math.max(new Date(md.start).getTime(),new Date(ad.start).getTime(),new Date(pd.start).getTime());
      const end=Math.min(new Date(md.end).getTime(),new Date(ad.end).getTime(),new Date(pd.end).getTime());
      if(supports(pd) && Number.isFinite(start) && Number.isFinite(end) && end>from && start<end) result.push({md:md.lord,ad:ad.lord,pd:pd.lord,start,end});
    }
    return result.sort((a,b)=>a.start-b.start);
  }
  function renderMarriageWindows(data,tree,now,promised) {
    if(!promised) return '<div class="pred-item">Marriage timing not screened: this reference method found no marriage promise.</div>';
    if(!Array.isArray(tree)||!tree.length) return '<div class="pred-item">Marriage timing unavailable: Vimshottari dasha data missing.</div>';
    if(!tree.some(md=>Array.isArray(md.subs)&&md.subs.some(ad=>Array.isArray(ad.subs)))) return '<div class="pred-item">Marriage timing unavailable: pratyantar periods missing.</div>';
    const windows=marriageWindows(data,tree,now);
    const date=x=>new Date(x).toISOString().slice(0,10);
    return '<div class="pred-item"><b>Marriage event timing candidates: Mahadasha → Antardasha → Pratyantar</b><div>Screen: each lord signifies at least one of H2, H7 or H11 in the combined KP house list. Dates are UTC; end is exclusive. These are symbolic candidates, not certain events; transit and negative factors are not screened.</div>'+(windows.length?windows.slice(0,20).map(x=>'<div>'+esc(x.md)+' → '+esc(x.ad)+' → '+esc(x.pd)+': '+date(x.start)+' to '+date(x.end)+'</div>').join('')+(windows.length>20?'<div>Showing first 20 of '+windows.length+' current/future candidates.</div>':''):'<div>No current or future matching periods in the available dasha tree.</div>')+'</div>';
  }
  window.KP_HARISH_REFERENCE={analyze,render,marriageWindows};
}());