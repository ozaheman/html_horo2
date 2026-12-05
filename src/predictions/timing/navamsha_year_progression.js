/**
 * NAVAMSHA-YEAR PROGRESSION  (Golden / Difficult periods)
 * Place at: src/predictions/timing/navamsha_year_progression.js
 * Load AFTER dasha_avastha.js and BEFORE predictions_ui.js.
 *
 * Rule from the video (no dasha, no gochar):
 *   1 navamsha (3°20') = 1 year of life, 1 sign = 9 years, counted from 0° Aries (D1 sidereal longitude).
 *   age = floor(longitude / 3.3333°) + 1            (range 1..108)
 *   e.g. Jupiter 1° Taurus -> 9 + 1 = 10 ; Mercury 20°25' Gemini -> 18 + 7 = 25 ;
 *        Sun 1° Cancer -> 27 + 1 = 28 ; Venus 7° Cancer -> 27 + 3 = 30.
 * The planet that "arrives" at that year colours the event: benefic -> good, Rahu/Saturn/Ketu -> bad.
 * Theme of the event = houses the planet owns / sits in + its natural karakatva.
 *
 * Everything beyond the age rule (scoring, golden/tough windows, dasha cross-check) is an
 * ADDED heuristic, not from the video, and is labelled as such in the UI.
 */
(function (global) {
  'use strict';

  const isHi = () => !!(global.I18N && global.I18N.current === 'hi');
  const T = (en, hi) => (isHi() ? hi : en);
  const PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  const SIGN_EN = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  const NAT_BASE = { Jupiter: 2, Venus: 2, Mercury: 1, Moon: 1, Sun: 0, Mars: -1, Saturn: -2, Rahu: -2, Ketu: -2 };
  const KARAKA = {
    Sun: ['father, position/status, government', 'पिता, पद-प्रतिष्ठा, सरकार'], Moon: ['mother, mind, public contact', 'माता, मन, जनसंपर्क'], Mars: ['land/property, brothers, courage', 'भूमि-संपत्ति, भाई, साहस'],
    Mercury: ['education, job/business, intellect', 'शिक्षा, नौकरी/व्यापार, बुद्धि'], Jupiter: ['children, guru, wealth, rise in position', 'संतान, गुरु, धन, पद-वृद्धि'], Venus: ['marriage, comforts, vehicles', 'विवाह, सुख-साधन, वाहन'],
    Saturn: ['work/service, delay, longevity', 'कर्म/सेवा, विलंब, आयु'], Rahu: ['sudden events, foreign, confusion', 'अचानक/विदेश/भ्रम'], Ketu: ['detachment, loss/separation', 'वैराग्य, हानि/अलगाव']
  };
  const CATS = {
    golden: { hi: 'स्वर्णिम', en: 'Golden', color: '#2AFFCC' },
    good: { hi: 'शुभ', en: 'Good', color: '#8BE38B' },
    mixed: { hi: 'मिश्र', en: 'Mixed', color: '#FFD84D' },
    challenging: { hi: 'चुनौतीपूर्ण', en: 'Challenging', color: '#FF9A44' },
    difficult: { hi: 'कठिन', en: 'Difficult', color: '#FF4477' }
  };

  const C = () => global.ASTRO_CONSTANTS || {};
  const lordOfSign = sn => (C().SIGN_LORDS || [])[((sn % 12) + 12) % 12];
  const norm = x => ((x % 360) + 360) % 360;

  function categoryOf(score) {
    if (score >= 3) return 'golden';
    if (score >= 1.5) return 'good';
    if (score > -1.5) return 'mixed';
    if (score > -3) return 'challenging';
    return 'difficult';
  }
  function ageOf(lon) { return Math.floor(norm(lon) * 0.3 + 1e-9) + 1; }      // 1..108
  function navInSign(lon) { return (ageOf(lon) - 1) % 9 + 1; }                 // 1..9
  function signIdx(lon) { return Math.floor(norm(lon) / 30); }
  function addYears(d, y) { const r = new Date(d.getTime()); r.setFullYear(r.getFullYear() + Math.floor(y)); return r; }
  const fmt = d => d.toLocaleDateString('en-GB', { year: 'numeric', month: 'short' });

  function housesOwned(planet, ascSn) {
    const out = [];
    for (let h = 1; h <= 12; h++) if (lordOfSign((ascSn + h - 1) % 12) === planet) out.push(h);
    return out;
  }
  const hs = h => { const x = (C().HOUSE_SIGNIFICATIONS || {})[h]; return x && x.keywords ? x.keywords : ''; };

  function dashaCheck(mid, planet, nature) {
    try {
      if (typeof global.getVimsh !== 'function' || !global.DASHA_AVASTHA) return null;
      const md = global.getVimsh(mid);
      if (!md || !md.lord) return null;
      const ad = (md.subs || []).find(s => mid >= s.start && mid < s.end);
      const mdA = global.DASHA_AVASTHA.forPlanet(md.lord), adA = ad ? global.DASHA_AVASTHA.forPlanet(ad.lord) : null;
      const same = md.lord === planet || (ad && ad.lord === planet);
      const want = nature >= 0 ? 'good' : 'bad';
      const agree = [mdA, adA].filter(Boolean).filter(a => a.nature === want).length;
      let verdict = 'conflict';
      if (same) verdict = 'strong';
      else if (agree === 2 || (agree === 1 && !adA)) verdict = 'consistent';
      else if (agree === 1) verdict = 'partial';
      return { md: md.lord, ad: ad ? ad.lord : null, mdAvastha: mdA, adAvastha: adA, verdict };
    } catch (e) { return null; }
  }

  // ------------------------------------------------------------------ core
  function compute(opts) {
    opts = opts || {};
    const bp = global.BIRTH_PLANETS, asc = global.BIRTH_ASC;
    const birth = opts.birthDate || (global.BIRTH && global.BIRTH.date);
    if (!bp || !asc || typeof asc.sid !== 'number' || !birth) return null;
    const ascSn = signIdx(asc.sid);
    const now = opts.targetDate || new Date();
    const ageNow = (now - birth) / (365.2425 * 864e5);

    const milestones = [];
    // Lagna marker (neutral: a "new phase / identity" year)
    milestones.push({ planet: 'Lagna', age: ageOf(asc.sid), sign: SIGN_EN[ascSn], nav: navInSign(asc.sid), lon: norm(asc.sid), score: 0,
      category: 'mixed', themeKey: 'lagna', owned: [1], house: 1, isLagna: true });

    PLANETS.forEach(p => {
      const o = bp[p];
      if (!o || typeof o.sid !== 'number') return;                   // .sid keeps D1 even if a varga is displayed
      const lon = norm(o.sid), sn = signIdx(lon);
      const house = ((sn - ascSn + 12) % 12) + 1;
      const owned = housesOwned(p, ascSn);
      let score = NAT_BASE[p];
      const notes = [];
      owned.forEach(h => {
        if ([1, 5, 9, 10, 11].includes(h)) { score += 1; notes.push(`H${h} स्वामी +1`); }
        else if ([2, 4, 7].includes(h)) { score += 0.5; notes.push(`H${h} स्वामी +0.5`); }
        else if ([6, 8, 12].includes(h)) { score -= 1; notes.push(`H${h} स्वामी −1`); }
      });
      if ([1, 4, 5, 7, 9, 10, 11].includes(house)) { score += 0.5; notes.push(`H${house} में स्थित +0.5`); }
      else if ([6, 8, 12].includes(house)) { score -= 0.5; notes.push(`H${house} में स्थित −0.5`); }
      const st = String(o.status || '');
      if (/own|exalt|mool/i.test(st)) { score += 0.5; notes.push('स्वग्रही/उच्च/मूल +0.5'); }
      else if (/deb/i.test(st)) { score -= 0.5; notes.push('नीच −0.5'); }

      const age = ageOf(lon);
      const theme = null;
      const start = addYears(birth, age - 1), end = addYears(birth, age);
      const mid = new Date((start.getTime() + end.getTime()) / 2);
      milestones.push({ planet: p, age, sign: SIGN_EN[sn], nav: navInSign(lon), lon, house, owned, status: st, retro: !!(o.retro || o.isRetrograde),
        score, notes, category: categoryOf(score), theme, start, end, dasha: dashaCheck(mid, p, score), formula: `${sn}×9 + ${navInSign(lon)} = ${age}` });
    });
    milestones.forEach(m => { if (!m.start) { m.start = addYears(birth, m.age - 1); m.end = addYears(birth, m.age); } });
    milestones.sort((a, b) => a.age - b.age || a.planet.localeCompare(b.planet));

    // year-of-life weather: each milestone counts fully in its year, half in the adjacent years
    const year = new Array(110).fill(0);
    milestones.forEach(m => {
      if (m.isLagna) return;
      for (let d = -1; d <= 1; d++) { const a = m.age + d; if (a >= 1 && a <= 108) year[a] += d === 0 ? m.score : m.score * 0.5; }
    });
    const windows = (pred) => {
      const out = []; let s = null;
      for (let a = 1; a <= 109; a++) {
        const ok = a <= 108 && pred(year[a]);
        if (ok && s === null) s = a;
        if (!ok && s !== null) { out.push({ fromAge: s, toAge: a - 1, from: addYears(birth, s - 1), to: addYears(birth, a - 1), peak: Math.max.apply(null, year.slice(s, a)), low: Math.min.apply(null, year.slice(s, a)) }); s = null; }
      }
      return out;
    };
    return { birth, ageNow, milestones, yearScore: year, goldenWindows: windows(v => v >= 2), toughWindows: windows(v => v <= -2) };
  }

  // ------------------------------------------------------------------ HTML
  const catName = c => { const x = CATS[c]; return isHi() ? x.hi + ' · ' + x.en : x.en; };
  function badge(cat) { const c = CATS[cat]; return `<span style="background:${c.color}22;color:${c.color};border:1px solid ${c.color}66;font-size:9px;padding:1px 5px;border-radius:2px;">${catName(cat)}</span>`; }
  function themeOf(m) {
    if (m.isLagna) return T('A new phase in self / identity', 'आत्म/पहचान में नया चरण');
    const hs = h => { const x = (C().HOUSE_SIGNIFICATIONS || {})[h]; return x && x.keywords ? x.keywords : ''; };
    const k = KARAKA[m.planet];
    return [`${T('Karakatva', 'कारकत्व')}: ${T(k[0], k[1])}`]
      .concat(m.owned.map(h => `H${h} ${T('lord', 'स्वामी')} (${hs(h)})`))
      .concat([`${T('in', 'में')} H${m.house} (${hs(m.house)})`]).join(' · ');
  }
  function dashaLine(d) {
    if (!d) return '';
    const col = { strong: '#2AFFCC', consistent: '#8BE38B', partial: '#FFD84D', conflict: '#FF9A44' }[d.verdict];
    const lab = { strong: T('confirmed by dasha (same lord)', 'दशा से पुष्टि (स्वामी वही)'), consistent: T('dasha avastha agrees', 'दशा अवस्था अनुकूल'),
      partial: T('partial support', 'आंशिक समर्थन'), conflict: T('dasha opposes / no support', 'दशा विपरीत/समर्थन नहीं') }[d.verdict];
    const av = a => (a && global.DASHA_AVASTHA ? ' (' + a.n + '·' + global.DASHA_AVASTHA.aName(a) + ')' : '');
    return `<div style="font-size:8.5px;color:${col};">${T('Dasha check', 'दशा जाँच')}: MD ${d.md}${av(d.mdAvastha)}${d.ad ? ' / AD ' + d.ad + av(d.adAvastha) : ''} → ${lab}</div>`;
  }
  function renderSection(birthDate, targetDate) {
    const r = compute({ birthDate, targetDate });
    if (!r) return '';
    const now = targetDate || new Date();
    const age = r.ageNow;
    const rows = r.milestones.map(m => {
      const past = m.end < now;
      const cur = m.start <= now && now < m.end;
      const c = CATS[m.category].color;
      return `<div class="pred-detail" style="border-left:3px solid ${c};padding-left:6px;margin-top:5px;${past ? 'opacity:.55;' : ''}${cur ? 'background:rgba(255,216,77,.08);' : ''}">
        <b>${T('Age', 'आयु')} ${m.age}</b> <span style="color:var(--muted);font-size:9px;">(${fmt(m.start)} – ${fmt(m.end)})</span> · <b>${m.planet}</b> ${badge(m.category)} ${cur ? '<span style="color:#FFD84D;font-size:9px;">◀ ' + T('current year', 'चालू वर्ष') + '</span>' : ''}
        <div style="font-size:9px;color:var(--muted);">${m.sign} ${T('navamsha #' + m.nav, m.nav + 'वाँ नवांश')}${m.isLagna ? '' : ' · ' + m.formula} ${m.isLagna ? '' : '· ' + T('score', 'स्कोर') + ' ' + m.score.toFixed(1)}</div>
        <div style="font-size:9.5px;">${themeOf(m)}</div>${dashaLine(m.dasha)}</div>`;
    }).join('');
    const win = (list, color, enLabel, hiLabel) => list.length
      ? list.map(w => `<div class="pred-detail" style="color:${color};">${T(enLabel, hiLabel)}: ${T('age', 'आयु')} ${w.fromAge}–${w.toAge} (${fmt(w.from)} – ${fmt(w.to)})${w.toAge < age ? ' <span style="opacity:.6">(' + T('past', 'बीत चुका') + ')</span>' : (w.fromAge <= age ? ' <b>(' + T('current', 'चालू') + ')</b>' : '')}</div>`).join('')
      : `<div class="pred-detail" style="color:var(--muted);">${T('No clear ' + enLabel.toLowerCase() + ' period found', 'कोई स्पष्ट ' + hiLabel + ' अवधि नहीं मिली')}</div>`;
    return `<div class="pred-item">
      <div class="pred-title">🌟 ${T('Golden / Difficult Periods - Navamsha-Year Progression', 'स्वर्णिम / कठिन काल — नवांश वर्ष प्रगति')} (${T('current age', 'अभी आयु')} ≈ ${age.toFixed(1)})</div>
      <div class="pred-detail" style="font-size:9px;color:var(--muted);">${T('Rule: 1 navamsha (3°20′) = 1 year, 1 sign = 9 years, counted from 0° Aries. The planet reaching a year colours the events of that year.', 'नियम: 1 नवांश (3°20′) = 1 वर्ष, 1 राशि = 9 वर्ष, मेष 0° से गिनती। ग्रह जिस वर्ष में पहुँचता है, उसका फल उसी वर्ष।')}</div>
      <div style="margin-top:6px;"><b style="font-size:10px;">${T('Golden periods', 'स्वर्णिम काल')}</b>${win(r.goldenWindows, '#2AFFCC', 'Golden', 'स्वर्णिम')}</div>
      <div style="margin-top:6px;"><b style="font-size:10px;">${T('Difficult periods', 'कठिन काल')}</b>${win(r.toughWindows, '#FF4477', 'Difficult', 'कठिन')}</div>
      <details style="margin-top:8px;" open><summary style="cursor:pointer;font-size:10px;color:#FFD84D;">${T('All milestone years (planet → age)', 'सभी मील-पत्थर वर्ष (ग्रह → आयु)')}</summary>${rows}</details>
      <div style="font-size:8px;color:var(--muted);margin-top:6px;line-height:1.5;">
        ${T('The video\'s rule is only "age = navamsha number". The score, golden/difficult windows and dasha check are added heuristics. Classical texts require dasha and gochar support for an event, and the claim of "100% accuracy" is unproven. The date range is given as the N-th year of life (age N-1 to N); the video says "at age N", so look one year either way.', 'वीडियो का नियम केवल "आयु = नवांश क्रमांक" है। स्कोर, स्वर्णिम/कठिन अवधि और दशा-जाँच अलग से जोड़ी गई अनुमानित व्यवस्था है। शास्त्रीय मत में घटना के लिए दशा और गोचर का समर्थन आवश्यक माना जाता है, और "100% सटीक" का दावा सिद्ध नहीं है। तिथि-सीमा जीवन के N-वें वर्ष (आयु N−1 से N) के रूप में दी गई है; वीडियो में "N वर्ष की आयु" कहा गया है, इसलिए एक वर्ष आगे-पीछे देखें।')}</div>
    </div>`;
  }

  global.NAVAMSHA_YEARS = { ageOf, navInSign, compute, renderSection, CATS };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.NAVAMSHA_YEARS;
})(typeof window !== 'undefined' ? window : globalThis);