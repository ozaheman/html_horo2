/**
 * YOGI / SAHAYOGI / AVAYOGI GRAHA  (Business tab)
 * Place at: src/predictions/muhurta/yogi_graha.js   (load after main.js is NOT required; it reads globals lazily)
 *
 * Source technique (H.R. Seshadri Iyer, "New Techniques of Prediction" - as presented in the two videos):
 *   Yogi point  = Sun longitude + Moon longitude + 93d20m (3 signs 3d20m), mod 360   (D1 sidereal)
 *   Yogi graha     = lord of the NAKSHATRA in which the Yogi point falls
 *   Sahayogi graha = lord of the SIGN in which the Yogi point falls
 *   Avayogi graha  = lord of the 6th nakshatra counted from the Yogi nakshatra
 *                    (= 6th planet from the Yogi graha in the Vimshottari order - identical result)
 * Dual (Sahayogi == Avayogi) -> neutral/mixed results.
 *
 * What this module adds (as requested):
 *   - D1 and D10 placement of all three, with a reading for the D10 house (career meaning)
 *   - Yogi gemstone rule: wear only if Yogi is NOT in 6/8/12 (and not combust / debilitated)
 *   - Avayogi rule: placement in 6/8/12 is the good one (negative planet in negative house)
 *   - upcoming Yogi / Sahayogi / Avayogi dasha windows
 * The verdict wording, house classes and D10 readings are a synthesis of the videos' rules, not a classical verse.
 */
(function (global) {
  'use strict';

  const VORD = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
  const SIGN_LORDS = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  const NAKS = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];
  const STONE = {
    Sun: ['Ruby', 'माणिक्य (Ruby)'], Moon: ['Pearl', 'मोती (Pearl)'], Mars: ['Red Coral', 'मूंगा (Red Coral)'], Mercury: ['Emerald', 'पन्ना (Emerald)'],
    Jupiter: ['Yellow Sapphire', 'पुखराज (Yellow Sapphire)'], Venus: ['Diamond / White Sapphire', 'हीरा / श्वेत पुखराज (Diamond / White Sapphire)'],
    Saturn: ['Blue Sapphire', 'नीलम (Blue Sapphire)'], Rahu: ['Hessonite (Gomed)', 'गोमेद (Hessonite)'], Ketu: ["Cat's Eye", 'लहसुनिया (Cat\'s Eye)']
  };
  const stoneName = p => T(STONE[p][0], STONE[p][1]);
  const CAREER = {
    Sun: ['Government, administration, status', 'सरकार, प्रशासन, पद-प्रतिष्ठा'], Moon: ['Public dealing, administration, liquids/food trade', 'जनसंपर्क, प्रशासन, तरल/खाद्य व्यवसाय'],
    Mars: ['Police, army, engineering, land', 'पुलिस, सेना, इंजीनियरिंग, भूमि'], Mercury: ['Banking, commerce, writing, intellect-based work', 'बैंकिंग, वाणिज्य, लेखन, बुद्धि-आधारित कार्य'],
    Jupiter: ['Education, advisory, finance, law', 'शिक्षा, सलाह, वित्त, विधि'], Venus: ['Corporate, arts, luxury, entertainment', 'कॉर्पोरेट, कला, विलासिता, मनोरंजन'],
    Saturn: ['Industry, labour, service, oil/mining', 'उद्योग, श्रम, सेवा, तेल/खनन'], Rahu: ['Foreign, technology, politics, large networks', 'विदेश, तकनीक, राजनीति, बड़े नेटवर्क'],
    Ketu: ['Research, technical/spiritual work', 'शोध, तकनीकी/आध्यात्मिक कार्य']
  };
  const EXALT = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 };
  const DEBIL = { Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0 };
  const OWN = { Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10] };
  const DIGBALA = { Sun: 10, Mars: 10, Jupiter: 1, Mercury: 1, Saturn: 7, Moon: 4, Venus: 4 };
  const D10_HOUSE = {
    1: ['personality, image and workplace principles', 'व्यक्तित्व, छवि और कार्यस्थल के सिद्धांत'], 2: ['finances, resources, accumulation of wealth', 'वित्तीय स्थिति, संसाधन, धन-संग्रह'],
    3: ['enterprise, agreements, capacity for partnership', 'उद्यम, समझौते, साझेदारी की क्षमता'], 4: ['workplace environment and comfort', 'कार्यस्थल का वातावरण और सुख-सुविधा'],
    5: ['authority/power, subordinates, judgement', 'अधिकार/पावर, अधीनस्थ, विवेक'], 6: ['service/job, colleagues, competition', 'नौकरी/सेवा, सहकर्मी, प्रतिस्पर्धा'],
    7: ['business, public dealing, business partner', 'व्यवसाय, जन-व्यवहार, बिज़नेस पार्टनर'], 8: ['obstacles, debt, retirement/insurance matters', 'रुकावट, ऋण, सेवानिवृत्ति/बीमा के मामले'],
    9: ['seniors/boss, mentors, fortune', 'वरिष्ठ अधिकारी, मार्गदर्शक, भाग्य'], 10: ['position, main success, status', 'पद, मुख्य सफलता, स्टेटस'],
    11: ['gains, support for promotion, network', 'लाभ, पदोन्नति में सहयोग, नेटवर्क'], 12: ['expenses, foreign, hidden obligations, loss', 'व्यय, विदेश, गुप्त दायित्व, हानि']
  };
  // language: follows the app's I18N toggle (window.I18N.current = 'en' | 'hi')
  const isHi = () => !!(global.I18N && global.I18N.current === 'hi');
  const T = (en, hi) => (isHi() ? hi : en);
  const norm = x => ((x % 360) + 360) % 360;
  const esc = s => String(s == null ? '' : s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

  // ---------------------------------------------------------------- core
  function compute(sunSid, moonSid) {
    const point = norm(sunSid + moonSid + 93 + 20 / 60);
    const nakSize = 360 / 27;
    const nakIdx = Math.floor(point / nakSize + 1e-9);
    const signIdx = Math.floor(point / 30);
    const yogi = VORD[nakIdx % 9];
    const sahayogi = SIGN_LORDS[signIdx];
    const avaNakIdx = (nakIdx + 5) % 27;                           // 6th nakshatra counting the Yogi nakshatra as 1
    const avayogi = VORD[avaNakIdx % 9];
    return { point, nakIdx, nak: NAKS[nakIdx], signIdx, sign: SIGNS[signIdx], yogi, sahayogi, avayogi, avaNak: NAKS[avaNakIdx],
      dual: sahayogi === avayogi, yogiIsSahayogi: yogi === sahayogi };
  }

  function dignity(p, sn) {
    if (EXALT[p] === sn) return T('Exalted', 'उच्च');
    if (DEBIL[p] === sn) return T('Debilitated', 'नीच');
    if ((OWN[p] || []).includes(sn)) return T('Own sign', 'स्वराशि');
    return '';
  }
  const isDeb = (p, sn) => DEBIL[p] === sn;
  const isStrongDig = (p, sn) => EXALT[p] === sn || (OWN[p] || []).includes(sn);
  const houseClass = h => [6, 8, 12].includes(h) ? 'dusthana' : [1, 4, 5, 7, 9, 10].includes(h) ? 'strong' : 'moderate';
  function aspectsHouse(planet, h, target) {
    const offs = [7].concat(planet === 'Mars' ? [4, 8] : planet === 'Jupiter' ? [5, 9] : planet === 'Saturn' ? [3, 10] : []);
    return offs.some(n => (((h - 1) + (n - 1)) % 12) + 1 === target);
  }

  // ---------------------------------------------------------------- readings
  function d1Reading(role, planet, d1) {
    const h = d1.house, cls = houseClass(h);
    const link = [];
    if (h === 1) link.push(T('placed in the Lagna', 'लग्न में स्थित'));
    if (h === 10) link.push(T('placed in the 10th', 'दशम में स्थित'));
    if (h !== 1 && aspectsHouse(planet, h, 1)) link.push(T('aspects the Lagna', 'लग्न को देखता है'));
    if (h !== 10 && aspectsHouse(planet, h, 10)) link.push(T('aspects the 10th', 'दशम को देखता है'));
    if (role === 'yogi') {
      const t = cls === 'strong' ? T('In a kendra/trikona - the Yogi graha has full strength; its dasha/antardasha can change life.', 'केंद्र/त्रिकोण में — योगी ग्रह की पूरी शक्ति; इसकी दशा-अंतर्दशा जीवन बदल सकती है।')
        : cls === 'moderate' ? T('In a wealth/upachaya house (2/3/11) - moderately good; results come with effort and when the dasha arrives.', 'धन/उपचय भाव (2/3/11) में — मध्यम-शुभ; फल परिश्रम और दशा आने पर मिलते हैं।')
          : T('In a trika house (6/8/12) - the Yogi graha is suppressed; delays/obstacles, full benefit is difficult.', 'त्रिक भाव (6/8/12) में — योगी ग्रह दब जाता है; फल में बाधा/देरी, पूरा लाभ कठिन।');
      return { text: t, good: cls !== 'dusthana', link };
    }
    if (role === 'avayogi') {
      const t = cls === 'dusthana' ? T('In a trika house (6/8/12) - a negative planet in a negative place: the obstacles weaken by themselves; this is the good placement.', 'त्रिक भाव (6/8/12) में — अशुभ ग्रह अशुभ स्थान में: बाधाएँ अपने आप निर्बल, यह स्थिति अच्छी मानी गई है।')
        : cls === 'strong' ? T('In a kendra/trikona - the obstructing planet is strong; more chance of hindrance during its dasha/antardasha, be careful.', 'केंद्र/त्रिकोण में — बाधक ग्रह बलवान; इसकी दशा-अंतर्दशा में रुकावट/विघ्न की संभावना अधिक, सावधानी।')
          : T('In a wealth/upachaya house (2/3/11) - moderate; obstacles limited but keep watch.', 'धन/उपचय भाव (2/3/11) में — मध्यम; बाधा सीमित, पर नज़र रखें।');
      return { text: t, good: cls === 'dusthana', link };
    }
    const t = cls === 'dusthana' ? T('In a trika house - the helper is weak; support to the Yogi is reduced.', 'त्रिक भाव में — सहयोगी ग्रह कमज़ोर; योगी को मिलने वाला सहारा घटता है।')
      : cls === 'strong' ? T('In a kendra/trikona - gives strong support to the Yogi graha.', 'केंद्र/त्रिकोण में — योगी ग्रह को मज़बूत सहयोग मिलता है।') : T('Moderate support.', 'मध्यम सहयोग।');
    return { text: t, good: cls !== 'dusthana', link };
  }

  function d10Reading(role, planet, d10) {
    if (!d10) return null;
    const h = d10.house, bits = [], cls = houseClass(h);
    const meaning = T(D10_HOUSE[h][0], D10_HOUSE[h][1]);
    const base = T(`In D10 house ${h} (${meaning}).`, `D10 में ${h}वें भाव में (${meaning}).`);
    let verdict;
    if (role === 'avayogi') {
      verdict = cls === 'dusthana' ? T('Obstructing planet in a trika house - career obstacles weaken on their own; favourable.', 'बाधक ग्रह त्रिक भाव में — करियर की रुकावटें स्वतः कमज़ोर, अनुकूल।')
        : cls === 'strong' ? T('Obstructing planet in a strong career house - possible hindrance/opposition at work; be careful.', 'बाधक ग्रह करियर के बलवान भाव में — कार्यक्षेत्र में विघ्न/विरोध की संभावना, सावधानी।')
          : T('Moderate influence.', 'मध्यम प्रभाव।');
    } else if (h === 10) verdict = T('In the 10th - the strongest career indication; position, status and big success.', 'दशम में — करियर का सर्वोच्च संकेत; पद-प्रतिष्ठा और बड़ी सफलता।');
    else if (cls === 'strong') {
      const extra = h === 7 ? T('; leaning towards business', '; व्यवसाय की ओर झुकाव') : h === 5 ? T('; authority/power', '; अधिकार/पावर') : h === 9 ? T('; support from seniors', '; वरिष्ठों का सहयोग') : '';
      verdict = T('In a kendra/trikona - good strength in career', 'केंद्र/त्रिकोण में — करियर में अच्छा बल') + extra + T('.', '।');
    } else if (h === 2 || h === 11) verdict = T('In a wealth/gain house - good signs for income and profit.', 'धन/लाभ भाव में — आय और लाभ के अच्छे संकेत।');
    else if (h === 3) verdict = T('Success through effort and partnership.', 'परिश्रम और साझेदारी से सफलता।');
    else if (h === 6) verdict = T('Direction of service/job; wins in competition but with more effort.', 'सेवा/नौकरी की दिशा; प्रतिस्पर्धा में विजय पर मेहनत अधिक।');
    else verdict = T('In a trika house - obstruction/expense in career; results late or reduced.', 'त्रिक भाव में — करियर में रुकावट/खर्च; फल देर से या कम।');
    if (role !== 'avayogi') {
      if (isStrongDig(planet, d10.sn)) bits.push(T('strong sign in D10 - raises the results', 'D10 में बलवान राशि — फल बढ़ाता है'));
      else if (isDeb(planet, d10.sn)) bits.push(T('debilitated in D10 - lowers the results', 'D10 में नीच — फल घटता है'));
      if (DIGBALA[planet] === h) bits.push(T('digbali', 'दिग्बली'));
    }
    return { text: base + ' ' + verdict, notes: bits, field: T(CAREER[planet][0], CAREER[planet][1]) };
  }

  function stoneAdvice(planet, d1) {
    const h = d1.house, stone = stoneName(planet);
    if (houseClass(h) === 'dusthana') return { wear: false, level: 'no', text: T(`The Yogi graha is in the ${h}th (trika) house - do NOT wear ${stone}.`, `योगी ग्रह ${h}वें (त्रिक) भाव में है — ${stone} नहीं पहनना चाहिए।`) };
    if (d1.combust) return { wear: false, level: 'no', text: T(`The Yogi graha is combust - do not wear ${stone}; consult an astrologer first.`, `योगी ग्रह अस्त (combust) है — ${stone} न पहनें; पहले जानकार से परामर्श करें।`) };
    if (isDeb(planet, d1.sn)) return { wear: false, level: 'caution', text: T(`The Yogi graha is debilitated - unless cancelled (Neecha Bhanga), do not wear ${stone}; take advice.`, `योगी ग्रह नीच राशि में है — भंग योग न हो तो ${stone} न पहनें; परामर्श लें।`) };
    if (houseClass(h) === 'strong') return { wear: true, level: 'strong', text: T(`The Yogi graha is well placed in the ${h}th (kendra/trikona) house - wearing ${stone} is highly suitable.`, `योगी ग्रह ${h}वें (केंद्र/त्रिकोण) भाव में शुभ स्थित — ${stone} पहनना अत्यंत उपयुक्त।`) };
    return { wear: true, level: 'moderate', text: T(`The Yogi graha is in the ${h}th house (not a trika house) - ${stone} can be worn, moderate benefit.`, `योगी ग्रह ${h}वें भाव में (त्रिक नहीं) — ${stone} पहनने योग्य, मध्यम लाभ।`) };
  }

  // ---------------------------------------------------------------- dashas
  function dashaWindows(lords, ref) {
    const vim = global.VIMSH;
    if (!Array.isArray(vim)) return [];
    const out = [];
    vim.forEach(md => {
      if (lords[md.lord]) out.push({ role: lords[md.lord], level: 'MD', lord: md.lord, start: md.start, end: md.end, current: ref >= md.start && ref < md.end });
      (md.subs || []).forEach(ad => {
        if (lords[ad.lord] && md.lord !== ad.lord) out.push({ role: lords[ad.lord], level: 'AD', lord: ad.lord, md: md.lord, start: ad.start, end: ad.end, current: ref >= ad.start && ref < ad.end });
      });
    });
    return out.filter(w => w.end > ref).sort((a, b) => a.start - b.start).slice(0, 12);
  }

  // ---------------------------------------------------------------- data + render
  function analyze() {
    if (typeof global.getChartPlanetsForDiv !== 'function') return null;
    const d1 = global.getChartPlanetsForDiv(1), d10 = global.getChartPlanetsForDiv(10);
    if (!d1 || !d1.planets || !d1.planets.Sun || !d1.planets.Moon) return null;
    const y = compute(d1.planets.Sun.sid, d1.planets.Moon.sid);
    const roles = { yogi: y.yogi, sahayogi: y.sahayogi, avayogi: y.avayogi };
    const rows = Object.keys(roles).map(role => {
      const p = roles[role], a = d1.planets[p], b = d10 && d10.planets && d10.planets[p];
      return { role, planet: p, d1: a, d10: b, d1Read: a ? d1Reading(role, p, a) : null, d10Read: d10Reading(role, p, b) };
    });
    return { y, rows, stone: rows[0].d1 ? stoneAdvice(y.yogi, rows[0].d1) : null };
  }

  const ROLE = {
    yogi: { en: 'Yogi graha', hi: 'योगी ग्रह', color: '#2AFFCC', icon: '👑' },
    sahayogi: { en: 'Sahayogi graha', hi: 'सहयोगी ग्रह', color: '#FFD84D', icon: '🤝' },
    avayogi: { en: 'Avayogi graha', hi: 'अवयोगी ग्रह', color: '#FF4477', icon: '⚠' }
  };
  const roleName = r => ROLE[r][isHi() ? 'hi' : 'en'];
  const fmt = d => d.toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric' });

  function renderBusinessPanel() {
    const A = analyze();
    if (!A) return '';
    const { y, rows, stone } = A;
    const deg = v => (v % 30).toFixed(2) + '°';
    const lines = rows.map(r => {
      const R = ROLE[r.role], a = r.d1, b = r.d10;
      const dig1 = a ? dignity(r.planet, a.sn) : '', dig10 = b ? dignity(r.planet, b.sn) : '';
      return `<div style="border-left:3px solid ${R.color};padding:6px 10px;margin:8px 0;background:rgba(255,255,255,.02);">
        <div style="font-weight:700;color:${R.color};">${R.icon} ${roleName(r.role)}: ${r.planet}</div>
        ${a ? `<div style="font-size:11px;margin-top:3px;"><b>D1:</b> ${esc(a.sign || SIGNS[a.sn])} ${a.deg !== undefined ? esc(String(a.deg).slice(0, 5)) + '°' : ''}, ${T('house', 'भाव')} ${a.house}${dig1 ? ' · ' + dig1 : ''}${a.combust ? ' · ' + T('combust', 'अस्त') : ''}${a.retro ? ' · ' + T('retrograde', 'वक्री') : ''}
          <div style="color:var(--muted);">${esc(r.d1Read.text)}${r.d1Read.link.length ? ' (' + esc(r.d1Read.link.join(', ')) + ')' : ''}</div></div>` : ''}
        ${b ? `<div style="font-size:11px;margin-top:3px;"><b>D10:</b> ${esc(b.sign || SIGNS[b.sn])}, ${T('house', 'भाव')} ${b.house}${dig10 ? ' · ' + dig10 : ''}
          <div style="color:var(--muted);">${esc(r.d10Read.text)}${r.d10Read.notes.length ? ' · ' + esc(r.d10Read.notes.join(', ')) : ''}</div>
          ${r.role !== 'avayogi' ? `<div style="color:var(--muted);">${T('Field of work indicated (karakatva)', 'कार्यक्षेत्र संकेत (कारकत्व)')}: ${esc(r.d10Read.field)}</div>` : ''}</div>` : ''}
      </div>`;
    }).join('');

    const stoneHtml = stone ? `<div class="biz-remedy" style="border-left:3px solid ${stone.wear ? '#2AFFCC' : '#FF4477'};padding:6px 10px;margin:8px 0;">
        <div style="font-weight:700;color:${stone.wear ? '#2AFFCC' : '#FF4477'};">💎 ${T('Yogi graha gemstone (as per D1 placement)', 'योगी ग्रह रत्न (D1 स्थिति के अनुसार)')}</div>
        <div style="font-size:11px;">${esc(stone.text)}</div>
        <div style="font-size:10px;color:var(--muted);margin-top:3px;">${T(`Never wear the gemstone of the Avayogi ${y.avayogi}`, `अवयोगी ${y.avayogi} का रत्न कभी न पहनें`)}${y.dual ? T(' (it is also the Sahayogi - dual status, mixed results)', ' (सहयोगी भी वही है — दोहरी स्थिति, फल सम/मिश्र)') : ''}${T('; donate items of that planet if needed.', '; आवश्यक हो तो उससे संबंधित दान करें।')}</div></div>` : '';

    const lords = {}; lords[y.yogi] = 'yogi'; if (!lords[y.sahayogi]) lords[y.sahayogi] = 'sahayogi'; if (!lords[y.avayogi]) lords[y.avayogi] = 'avayogi';
    const ref = new Date();
    const dw = dashaWindows(lords, ref).map(w => {
      const R = ROLE[w.role];
      return `<tr style="${w.current ? 'background:rgba(255,216,77,.08);' : ''}"><td style="padding:2px 6px;color:${R.color};">${roleName(w.role)}</td><td style="padding:2px 6px;">${w.level} ${w.lord}${w.md ? ' (MD ' + w.md + ')' : ''}</td><td style="padding:2px 6px;">${fmt(w.start)} – ${fmt(w.end)}${w.current ? ' ◀ ' + T('running', 'चालू') : ''}</td></tr>`;
    }).join('');

    return `<div class="biz-summary" style="border-color:#2AFFCC;">
      <h3 style="color:#2AFFCC;">👑 ${T('Yogi · Sahayogi · Avayogi graha (Seshadri Iyer technique)', 'योगी · सहयोगी · अवयोगी ग्रह (Seshadri Iyer तकनीक)')}</h3>
      <div style="font-size:11px;color:var(--muted);">${T('Yogi point = Sun + Moon + 93°20′', 'योगी बिंदु = सूर्य + चंद्र + 93°20′')} = ${Math.floor(y.point / 30)}${T('s', 'रा')} ${deg(y.point)} (${y.sign}, ${y.nak} ${T('nakshatra', 'नक्षत्र')}) →
        ${T('Yogi = nakshatra lord', 'योगी = नक्षत्र स्वामी')} <b>${y.yogi}</b>, ${T('Sahayogi = sign lord', 'सहयोगी = राशि स्वामी')} <b>${y.sahayogi}</b>, ${T('Avayogi = lord of', 'अवयोगी =')} ${y.avaNak} ${T('(6th nakshatra from Yogi)', '(6ठा नक्षत्र) का स्वामी')} <b>${y.avayogi}</b>.
        ${y.yogiIsSahayogi ? '<br>' + T('Yogi and Sahayogi are the same planet - strength is concentrated.', 'योगी और सहयोगी एक ही ग्रह — शक्ति केंद्रित।') : ''}${y.dual ? '<br>' + T('Sahayogi and Avayogi are the same planet - dual status, balanced/mixed results.', 'सहयोगी और अवयोगी एक ही ग्रह — दोहरी स्थिति, फल सम/मिश्र।') : ''}</div>
      ${lines}${stoneHtml}
      ${dw ? `<div style="margin-top:8px;font-weight:700;font-size:12px;">${T('Running / upcoming dasha windows', 'आगामी / चालू दशा खिड़कियाँ')}</div><table style="font-size:11px;border-collapse:collapse;">${dw}</table>` : ''}
      <div style="font-size:9px;color:var(--muted);margin-top:8px;line-height:1.5;">${T('The rules are video-based (the Yogi point formula is attributed to H.R. Seshadri Iyer); the result sentences and placement classes are a compilation of those rules, not classical shlokas. Expect full results mainly when the Yogi graha dasha runs; get the whole chart reviewed before deciding on a gemstone.', 'नियम वीडियो-आधारित हैं (योगी बिंदु का सूत्र H.R. शेषाद्रि अय्यर से बताया गया); फल-वाक्य और स्थिति-वर्गीकरण उनका संकलन है, शास्त्रीय श्लोक नहीं। योगी ग्रह की दशा आने पर ही पूर्ण फल की अपेक्षा रखें; रत्न-निर्णय से पहले पूरी कुंडली दिखवाएँ।')}</div>
    </div>`;
  }

  global.YOGI_GRAHA = { compute, analyze, renderBusinessPanel, stoneAdvice };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.YOGI_GRAHA;
})(typeof window !== 'undefined' ? window : globalThis);
