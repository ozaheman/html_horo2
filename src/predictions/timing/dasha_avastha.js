/**
 * DASHA AVASTHA (27) + RASHI-TULYA NAVAMSHA
 * Place at: src/predictions/timing/dasha_avastha.js
 * Load AFTER forecasting.js and BEFORE predictions_ui.js (see index.html note).
 *
 * Formula (from the video):
 *   R = [ (L + P) x 2 x Y ] mod 27   (R = 0 -> 27)
 *   L = D1 Lagna sign number (Aries = 1 ... Pisces = 12)
 *   P = D1 sign number of the planet whose period is read
 *   Y = Vimshottari years of that planet
 * Mahadasha lord -> dasha result, Antardasha lord -> sub-period result (same for Pratyantar).
 * GOCHAR: same formula, P = sign the planet currently TRANSITS (natal lagna stays L).
 *
 * Rashi-Tulya Navamsha: D9 sign of each planet, houses counted from the D1 Lagna sign.
 * Houses 1, 9, 10, 11 (lagnamsha, bhagyamsha, karmamsha, labhamsha); optional 4 (sukhamsha).
 * Threshold >= 5 planets = Raja Yoga indication (ASSUMPTION - the video gives no cutoff).
 */
(function (global) {
  'use strict';

  const isHi = () => !!(global.I18N && global.I18N.current === 'hi');
  const T = (en, hi) => (isHi() ? hi : en);
  const YEARS = { Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17, Ketu: 7, Venus: 20 };
  const PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  const SIGN_EN = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];

  // nature: 'good' | 'mixed' | 'bad'
  // #5 has no name in the source list - kept as "(name unconfirmed)"; meaning is the one you gave.
  const AVASTHAS = [
    null,
    { n: 1,  hi: 'स्नान',          en: 'Snana',             res: 'सफलता',                 nature: 'good'  },
    { n: 2,  hi: 'वस्त्र धारण',     en: 'Vastra Dharan',     res: 'आभूषण / धन-वस्त्र प्राप्ति', nature: 'good'  },
    { n: 3,  hi: 'मोदक',           en: 'Modak',             res: 'विजय',                  nature: 'good'  },
    { n: 4,  hi: 'पूजारम्भ',        en: 'Pujarambha',        res: 'सम्पत्ति प्राप्ति',        nature: 'good'  },
    { n: 5,  hi: 'अवस्था-5 (नाम अपुष्ट)', en: 'Avastha 5 (name unconfirmed)', res: 'मान सम्मान में कमी', nature: 'bad' },
    { n: 6,  hi: 'पूजा',           en: 'Puja',              res: 'मान सम्मान वृद्धि',        nature: 'good'  },
    { n: 7,  hi: 'यज्ञारम्भ',       en: 'Yajnarambha',       res: 'पिता को कष्ट',            nature: 'bad'   },
    { n: 8,  hi: 'प्रभुध्यान',      en: 'Prabhu Dhyana',     res: 'सफलता',                 nature: 'good'  },
    { n: 9,  hi: 'उपदेश',          en: 'Upadesha',          res: 'उदारता',                 nature: 'good'  },
    { n: 10, hi: 'प्रदक्षिणा',      en: 'Pradakshina',       res: 'पेट में विकार',            nature: 'bad'   },
    { n: 11, hi: 'भावना',          en: 'Bhavana',           res: 'सफलता',                 nature: 'good'  },
    { n: 12, hi: 'अतिथि सत्कार',    en: 'Atithi Satkar',     res: 'जीवनस्तर में वृद्धि',       nature: 'good'  },
    { n: 13, hi: 'भोजन',           en: 'Bhojan',            res: 'सफलता, लाभ',            nature: 'good'  },
    { n: 14, hi: 'जल सेवा',         en: 'Jal Seva',          res: 'भोजन में बाधा',           nature: 'bad'   },
    { n: 15, hi: 'क्रोध',           en: 'Krodha',            res: 'अपयश',                  nature: 'bad'   },
    { n: 16, hi: 'ताम्बूलाशन',      en: 'Tambulashana',      res: 'धन में वृद्धि',            nature: 'good'  },
    { n: 17, hi: 'वसति',           en: 'Vasati',            res: 'धन लाभ',                nature: 'good'  },
    { n: 18, hi: 'मुकुटप्राप्ति',    en: 'Mukuta Prapti',     res: 'ताजपोशी (राज्य/पद प्राप्ति)', nature: 'good'  },
    { n: 19, hi: 'मंत्र',           en: 'Mantra',            res: 'आलस',                   nature: 'bad'   },
    { n: 20, hi: 'विलंब',          en: 'Vilamba',           res: 'हानि',                  nature: 'bad'   },
    { n: 21, hi: 'निद्रा',          en: 'Nidra',             res: 'रोग, क्रोध',              nature: 'bad'   },
    { n: 22, hi: 'मद्यपान',         en: 'Madyapana',         res: 'नशे के कारण (हानि)',       nature: 'bad'   },
    { n: 23, hi: 'मिष्ठान्न भोजन',   en: 'Mishthanna Bhojan', res: 'विजय',                  nature: 'good'  },
    { n: 24, hi: 'धन आगमन',        en: 'Dhan Agaman',       res: 'लाभ',                   nature: 'good'  },
    { n: 25, hi: 'किरीटत्याग',      en: 'Kiritatyaga',       res: 'धन, सम्मान (मिश्र)',       nature: 'mixed' },
    { n: 26, hi: 'शयन',            en: 'Shayana',           res: 'रोग, हानि',              nature: 'bad'   },
    { n: 27, hi: 'रति',            en: 'Rati',              res: 'दुश्मनी, हानि',           nature: 'bad'   }
  ];

  const EN_RES = [null, 'Success', 'Ornaments / wealth and clothing', 'Victory', 'Acquisition of property', 'Loss of honour', 'Increase in honour', 'Trouble to father', 'Success',
    'Generosity', 'Stomach disorders', 'Success', 'Rise in standard of living', 'Success, gains', 'Obstruction in food', 'Disrepute', 'Increase in wealth', 'Monetary gain',
    'Coronation (rise to power/position)', 'Laziness', 'Loss', 'Disease, anger', 'Harm due to intoxication', 'Victory', 'Gains', 'Wealth, honour (mixed)', 'Disease, loss', 'Enmity, loss'];
  const aName = a => (isHi() ? a.hi : a.en);
  const aRes = a => (isHi() ? a.res : EN_RES[a.n]);
  const NATURE_COLOR = { good: '#2AFFCC', mixed: '#FFD84D', bad: '#FF4477' };
  const natLabel = n => ({ good: T('Favourable', 'अनुकूल'), mixed: T('Mixed', 'मिश्र'), bad: T('Unfavourable', 'प्रतिकूल') }[n]);

  // ---------- core maths ----------
  function avasthaNumber(lagnaSign1, planetSign1, planet) {
    const y = YEARS[planet];
    if (!y || !lagnaSign1 || !planetSign1) return null;
    const r = (((lagnaSign1 + planetSign1) * 2 * y) % 27);
    return r === 0 ? 27 : r;
  }

  function d9Sign1(sidLon) {                  // 1..12
    const l = ((sidLon % 360) + 360) % 360;
    return (Math.floor(l * 9 / 30 + 1e-9) % 12) + 1;
  }

  // ---------- D1 data access ----------
  // BIRTH_PLANETS can hold a divisional chart; .sid always keeps the D1 sidereal longitude.
  function d1Sign1(obj) {
    if (!obj) return null;
    if (typeof obj.sid === 'number') return Math.floor((((obj.sid % 360) + 360) % 360) / 30) + 1;
    if (typeof obj.sn === 'number') return (obj.sn % 12) + 1;
    return null;
  }
  function natalLagna1() {
    return d1Sign1(global.BIRTH_ASC);
  }
  function natalPlanetSign1(planet) {
    const bp = global.BIRTH_PLANETS;
    return bp && bp[planet] ? d1Sign1(bp[planet]) : null;
  }

  // ---------- public: avastha of one planet ----------
  function forPlanet(planet, planetSign1) {
    const L = natalLagna1();
    const P = planetSign1 != null ? planetSign1 : natalPlanetSign1(planet);
    const r = avasthaNumber(L, P, planet);
    if (!r) return null;
    const a = AVASTHAS[r];
    return Object.assign({ planet, lagnaSign: L, planetSign: P, planetSignName: SIGN_EN[P - 1], formula: `((${L}+${P})x2x${YEARS[planet]}) mod 27 = ${r}` }, a);
  }

  // ---------- Rashi-Tulya Navamsha ----------
  function rashiTulya(opts) {
    opts = opts || {};
    const includeSukhamsha = !!opts.includeSukhamsha;
    const threshold = opts.threshold || 5;
    const L = natalLagna1();
    const bp = global.BIRTH_PLANETS;
    if (!L || !bp) return null;
    const keyHouses = includeSukhamsha ? [1, 4, 9, 10, 11] : [1, 9, 10, 11];
    const rows = [];
    let count = 0;
    PLANETS.forEach(p => {
      const o = bp[p];
      if (!o || typeof o.sid !== 'number') return;
      const d9 = d9Sign1(o.sid);
      const house = ((d9 - L + 12) % 12) + 1;
      const inKey = keyHouses.includes(house);
      if (inKey) count++;
      rows.push({ planet: p, d9Sign: d9, d9SignName: SIGN_EN[d9 - 1], house, inKey });
    });
    return { lagnaSign: L, keyHouses, count, total: rows.length, threshold, rajaYoga: count >= threshold, rows };
  }

  // ---------- combined reading ----------
  function combinedReading(rt, av) {
    if (!rt || !av) return '';
    const strong = rt.rajaYoga;
    if (av.nature === 'good')  return strong ? T('Strong fruitful period', 'प्रबल फलदायी दशा') : T('Moderate results', 'मध्यम फल');
    if (av.nature === 'mixed') return strong ? T('Yoga present, mixed results', 'योग उपस्थित, फल मिश्र') : T('Mixed results', 'मिश्र फल');
    return strong ? T('Yoga present, obstacles in the period', 'योग उपस्थित पर बाधाओं के साथ') : T('Weak or troubled period', 'कमज़ोर / कष्टकारी काल');
  }

  // ---------- dasha ----------
  // levels: any object with .lord (as produced by PREDICTION_FORECASTING.getCurrentDashaInfo)
  function forDashaInfo(info) {
    if (!info) return null;
    const out = {};
    [['mahadasha', 'Mahadasha'], ['antardasha', 'Antardasha'], ['pratyantar', 'Pratyantar'], ['sukshma', 'Sukshma'], ['prana', 'Prana']]
      .forEach(([k, label]) => {
        if (info[k] && info[k].lord) {
          const a = forPlanet(info[k].lord);
          if (a) out[k] = Object.assign({ level: label }, a);
        }
      });
    out.rashiTulya = rashiTulya();
    out.combinedMD = combinedReading(out.rashiTulya, out.mahadasha);
    out.combinedAD = combinedReading(out.rashiTulya, out.antardasha);
    return out;
  }

  // ---------- gochar ----------
  // transitMap: { Sun:{sn|sid}, ... } e.g. getPos(date) from main.js. date used if map not given.
  function forGochar(dateOrMap) {
    let map = null;
    if (dateOrMap && typeof dateOrMap.getTime === 'function') {
      if (typeof global.getPos === 'function') map = global.getPos(dateOrMap);
    } else map = dateOrMap;
    if (!map) return [];
    const res = [];
    PLANETS.forEach(p => {
      if (!map[p]) return;
      const P = d1Sign1(map[p]);
      const a = forPlanet(p, P);
      if (a) res.push(a);
    });
    return res;
  }

  // ---------- HTML ----------
  function badge(a, small) {
    if (!a) return '';
    const c = NATURE_COLOR[a.nature];
    return `<span title="${aName(a)} ⇒ ${aRes(a)} | ${a.formula}" style="background:${c}22;color:${c};border:1px solid ${c}66;font-size:${small ? 7 : 9}px;padding:1px 4px;border-radius:2px;margin-left:4px;white-space:nowrap;">${a.n}·${aName(a)}</span>`;
  }
  function badgeForLord(lord) { return badge(forPlanet(lord), true); }

  function row(label, a) {
    if (!a) return '';
    const c = NATURE_COLOR[a.nature];
    return `<div class="pred-detail" style="border-left:3px solid ${c};padding-left:6px;margin-top:4px;">
      <strong>${label} ${a.planet}</strong> <span style="color:var(--muted);font-size:9px;">(${a.planetSignName})</span>
      → <strong style="color:${c}">${a.n}. ${aName(a)}</strong> ⇒ ${aRes(a)}
      <div style="font-size:8.5px;color:var(--muted);font-family:'Courier New',monospace;">${a.formula} · ${natLabel(a.nature)}</div>
    </div>`;
  }

  function renderDashaSection(dashaInfo) {
    const d = forDashaInfo(dashaInfo);
    if (!d || (!d.mahadasha && !d.antardasha)) return '';
    return `<div class="pred-item">
      <div class="pred-title">🪔 ${T('Dasha Avastha (27 states)', 'दशा अवस्था (27 Avastha)')}</div>
      ${row('MD', d.mahadasha)}
      ${row('AD', d.antardasha)}
      ${row('PAD', d.pratyantar)}
      ${d.rashiTulya ? `<div class="pred-detail" style="margin-top:6px;"><strong>Rashi-Tulya Navamsha:</strong> ${d.rashiTulya.count}/${d.rashiTulya.total} ${T('planets in Lagnamsha/Bhagyamsha/Karmamsha/Labhamsha', 'ग्रह लग्नांश/भाग्यांश/कर्मांश/लाभांश में')}
        ${d.rashiTulya.rajaYoga ? '<span style="color:#2AFFCC">· ' + T('Raja Yoga indication', 'राजयोग संकेत') + '</span>' : '<span style="color:var(--muted)">· ' + T('no Raja Yoga indication', 'राजयोग संकेत नहीं') + '</span>'}</div>
        <div class="pred-detail"><strong>${T('MD result', 'MD फल')}:</strong> ${d.combinedMD}</div>
        <div class="pred-detail"><strong>${T('AD result', 'AD फल')}:</strong> ${d.combinedAD}</div>` : ''}
    </div>`;
  }

  function renderRashiTulyaSection(opts) {
    const rt = rashiTulya(opts);
    if (!rt) return '';
    const rows = rt.rows.map(r => `<tr style="${r.inKey ? 'color:#2AFFCC;font-weight:700;' : 'color:var(--muted);'}">
      <td>${r.planet}</td><td>${r.d9SignName}</td><td>H${r.house}</td></tr>`).join('');
    return `<div class="pred-item">
      <div class="pred-title">♎ ${T('Rashi-Tulya Navamsha', 'राशि-तुल्य नवांश (Rashi-Tulya Navamsha)')}</div>
      <div class="pred-detail">${T('Key houses', 'Key houses')} ${rt.keyHouses.join(', ')}: <strong>${rt.count}/${rt.total}</strong> ${T('planets', 'ग्रह')}
        ${rt.rajaYoga ? '→ <span style="color:#2AFFCC">' + T('Raja Yoga indication', 'राजयोग संकेत') + ' (≥' + rt.threshold + ')</span>' : '→ <span style="color:var(--muted)">' + T('below the threshold', 'सीमा') + ' (' + rt.threshold + ')' + T('', ' से कम') + '</span>'}</div>
      <table style="font-size:9px;width:100%;margin-top:4px;"><tr><th align="left">Planet</th><th align="left">D9</th><th align="left">House</th></tr>${rows}</table>
      <div style="font-size:8px;color:var(--muted);margin-top:3px;">${T('The threshold of 5 is an assumption, not from the source video.', 'Threshold 5 is an assumption, not from the source video.')}</div>
    </div>`;
  }

  function renderGocharSection(dateOrMap) {
    const list = forGochar(dateOrMap);
    if (!list.length) return '';
    const rows = list.map(a => {
      const c = NATURE_COLOR[a.nature];
      return `<div class="pred-detail" style="border-left:3px solid ${c};padding-left:6px;margin-top:3px;">
        <strong>${a.planet}</strong> <span style="color:var(--muted);font-size:9px;">(${T('transit', 'गोचर')}: ${a.planetSignName})</span>
        → <strong style="color:${c}">${a.n}. ${aName(a)}</strong> ⇒ ${aRes(a)}</div>`;
    }).join('');
    return `<div class="pred-item"><div class="pred-title">🌐 ${T('Transit Avastha (Gochar)', 'गोचर अवस्था (Transit Avastha)')}</div>${rows}</div>`;
  }

  global.DASHA_AVASTHA = {
    YEARS, AVASTHAS, avasthaNumber, d9Sign1,
    forPlanet, forDashaInfo, forGochar, rashiTulya, combinedReading,
    aName, aRes, natLabel, badge, badgeForLord, renderDashaSection, renderRashiTulyaSection, renderGocharSection
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.DASHA_AVASTHA;
})(typeof window !== 'undefined' ? window : globalThis);