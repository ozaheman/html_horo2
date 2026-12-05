/**
 * KP CROREPATI (getting-rich) YOGA
 * Place at: src/predictions/kp/kp_crorepati.js
 *
 * Rule (from the KP video):
 *   Look at the cusp SUB-LORD of houses 1, 2, 3, 6, 10, 11.
 *   Each sub-lord must SIGNIFY (be connected with) at least one house of the wealth set.
 *   Every one of the six houses must pass; if even one fails the yoga is not complete.
 *   Required sets spoken in the video:
 *     H1 -> any of 1,2,3,6,10,11   (the practical example uses the full set)
 *     H2 -> 1,2,3,6,10,11
 *     H3 -> 1,2,3,6,11
 *     H6, H10, H11 -> "similarly" (video gives no list)  => assumed 1,2,3,6,10,11   [ASSUMPTION, editable in RULE]
 *
 * Planet signification (standard KP, 4 levels): houses occupied by the planet's star lord, houses occupied by the planet,
 * houses owned by the star lord, houses owned by the planet. Rahu/Ketu own no house.
 * Cusps: Placidus, computed here (self-contained, checked against Swiss Ephemeris houses 'P').
 *
 * Added heuristic (not in the video, labelled in the UI): a dasha-wealth score = how many of 2,6,10,11 a planet signifies
 * minus the adverse houses 5,8,12, used to point at the favourable Vimshottari periods ("when will the yoga manifest").
 */
(function (global) {
  'use strict';

  const RAD = Math.PI / 180, DEG = 180 / Math.PI;
  const isHi = () => !!(global.I18N && global.I18N.current === 'hi');
  const T = (en, hi) => (isHi() ? hi : en);
  const norm = x => ((x % 360) + 360) % 360;
  const VORD = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
  const VYRS = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
  const SIGN_LORDS = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  const PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  const WEALTH_HOUSES = [1, 2, 3, 6, 10, 11];
  const RULE = { 1: [1, 2, 3, 6, 10, 11], 2: [1, 2, 3, 6, 10, 11], 3: [1, 2, 3, 6, 11], 6: [1, 2, 3, 6, 10, 11], 10: [1, 2, 3, 6, 10, 11], 11: [1, 2, 3, 6, 10, 11] };
  const MEANING = { 1: ['self/capacity', 'स्वयं/क्षमता'], 2: ['accumulated wealth', 'धन-संचय'], 3: ['courage/effort', 'साहस-परिश्रम'], 6: ['income from service/customers', 'सेवा/ग्राहक से आय'], 10: ['karma/profession', 'कर्म/व्यवसाय'], 11: ['gains/fulfilment of desires', 'लाभ/इच्छा-पूर्ति'] };

  // ------------------------------------------------------------ KP sub lord
  function kpLords(sid) {
    const lon = norm(sid), nakSize = 360 / 27, nakIdx = Math.floor(lon / nakSize + 1e-12);
    const nlIdx = nakIdx % 9, nakLord = VORD[nlIdx];
    let rem = lon - nakIdx * nakSize, subLord = nakLord, acc = 0;
    for (let i = 0; i < 9; i++) {
      const L = VORD[(nlIdx + i) % 9], span = nakSize * VYRS[L] / 120;
      if (rem < acc + span + 1e-12) { subLord = L; break; }
      acc += span;
    }
    return { nakLord, subLord };
  }

  // ------------------------------------------------------------ Placidus (tropical -> sidereal)
  function gmstDeg(jd) {
    const T = (jd - 2451545.0) / 36525;
    return norm(280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T - T * T * T / 38710000);
  }
  function placidusTropical(jd, lat, lon) {
    const T = (jd - 2451545.0) / 36525;
    const eps = (23.43929111 - 0.0130041667 * T - 1.64e-7 * T * T) * RAD;
    const ramc = norm(gmstDeg(jd) + lon) * RAD;
    const lam = ra => Math.atan2(Math.sin(ra), Math.cos(ra) * Math.cos(eps));        // ecliptic longitude of the point with this RA
    const mc = norm(lam(ramc) * DEG);
    const asc = norm(Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(lat * RAD) * Math.sin(eps))) * DEG);
    const phi = lat * RAD, cusp = new Array(13);
    cusp[1] = asc; cusp[10] = mc; cusp[4] = norm(mc + 180); cusp[7] = norm(asc + 180);
    const iter = (frac, below) => {
      let ra = ramc + (below ? Math.PI : 0) + frac * (Math.PI / 2);                   // start value
      for (let k = 0; k < 40; k++) {
        const l = lam(ra), dec = Math.asin(Math.sin(eps) * Math.sin(l));
        const x = -Math.tan(phi) * Math.tan(dec);
        if (Math.abs(x) >= 1) return null;                                             // circumpolar
        const sda = Math.acos(x), nda = Math.PI - sda;
        const nra = below ? ramc + sda + frac * nda : ramc + frac * sda;
        if (Math.abs(nra - ra) < 1e-11) { ra = nra; break; }
        ra = nra;
      }
      return norm(lam(ra) * DEG);
    };
    const c11 = iter(1 / 3, false), c12 = iter(2 / 3, false), c2 = iter(1 / 3, true), c3 = iter(2 / 3, true);
    if ([c11, c12, c2, c3].some(v => v === null)) return null;
    cusp[11] = c11; cusp[12] = c12; cusp[2] = c2; cusp[3] = c3;
    cusp[5] = norm(c11 + 180); cusp[6] = norm(c12 + 180); cusp[8] = norm(c2 + 180); cusp[9] = norm(c3 + 180);
    return cusp;
  }
  // sidereal cusps; falls back to equal houses from the Ascendant when Placidus is impossible (polar latitudes)
  function computeCusps(jd, lat, lon, ayanamsa, ascSid) {
    let t = null;
    if (Math.abs(lat) < 66) t = placidusTropical(jd, lat, lon);
    if (t) { const c = t.map(v => v === undefined ? v : norm(v - ayanamsa)); return { cusps: c, system: 'Placidus' }; }
    const c = new Array(13); for (let h = 1; h <= 12; h++) c[h] = norm(ascSid + (h - 1) * 30);
    return { cusps: c, system: 'Equal (fallback)' };
  }

  // ------------------------------------------------------------ houses & significations
  function houseOfLon(lon, cusps) {
    const L = norm(lon);
    for (let h = 1; h <= 12; h++) {
      const a = cusps[h], b = cusps[h % 12 + 1];
      const span = norm(b - a);
      if (norm(L - a) < span) return h;
    }
    return 1;
  }
  function ownedHouses(planet, cusps) {
    const out = [];
    for (let h = 1; h <= 12; h++) if (SIGN_LORDS[Math.floor(cusps[h] / 30)] === planet) out.push(h);
    return out;
  }
  function significations(planetsSid, cusps) {
    const occ = {}, own = {}, res = {};
    PLANETS.forEach(p => { occ[p] = houseOfLon(planetsSid[p], cusps); own[p] = (p === 'Rahu' || p === 'Ketu') ? [] : ownedHouses(p, cusps); });
    PLANETS.forEach(p => {
      const nl = kpLords(planetsSid[p]).nakLord;
      const l1 = [occ[nl]], l2 = [occ[p]], l3 = own[nl] || [], l4 = own[p];
      const all = Array.from(new Set([].concat(l1, l2, l3, l4))).sort((a, b) => a - b);
      res[p] = { starLord: nl, levels: { starOcc: l1, selfOcc: l2, starOwn: l3, selfOwn: l4 }, houses: all };
    });
    return { sig: res, occ, own };
  }

  // ------------------------------------------------------------ analysis
  function analyze(opts) {
    opts = opts || {};
    const B = global.BIRTH, jd = global.BIRTH_JD;
    if (!B || !isFinite(jd) || typeof global.getChartPlanetsForDiv !== 'function') return null;
    const d1 = global.getChartPlanetsForDiv(1);
    const sidAsc = d1.asc && typeof d1.asc.sid === 'number' ? d1.asc.sid : (global.BIRTH_ASC && global.BIRTH_ASC.sid);
    const ay = (typeof global.getAyanamsa === 'function') ? global.getAyanamsa(jd, B.ayan) : 0;
    const { cusps, system } = computeCusps(jd, B.lat, B.lon, ay, sidAsc);
    const sids = {}; PLANETS.forEach(p => { if (d1.planets[p]) sids[p] = d1.planets[p].sid; });
    if (PLANETS.some(p => typeof sids[p] !== 'number')) return null;
    const S = significations(sids, cusps);

    const rows = WEALTH_HOUSES.map(h => {
      const lords = kpLords(cusps[h]);
      const sl = lords.subLord, sig = S.sig[sl].houses, need = RULE[h];
      const hit = sig.filter(x => need.includes(x));
      return { house: h, cusp: cusps[h], sign: Math.floor(cusps[h] / 30), nakLord: lords.nakLord, subLord: sl, sig, need, hit, pass: hit.length > 0 };
    });
    const passed = rows.filter(r => r.pass).length;
    return { system, cusps, rows, passed, formed: passed === rows.length, sig: S.sig, sids };
  }

  function dashaTable(A, ref) {
    const vim = global.VIMSH;
    if (!Array.isArray(vim)) return { mds: [], ads: [] };
    const score = p => {
      const h = A.sig[p].houses;
      const good = [2, 6, 10, 11].filter(x => h.includes(x)).length, bad = [5, 8, 12].filter(x => h.includes(x)).length;
      return { good, bad, net: good - bad };
    };
    const mds = vim.filter(md => md.end > ref).slice(0, 6).map(md => Object.assign({ md: md.lord, start: md.start, end: md.end, current: ref >= md.start && ref < md.end }, score(md.lord)));
    const ads = [];
    vim.forEach(md => (md.subs || []).forEach(ad => {
      if (ad.end <= ref) return;
      const a = score(ad.lord), m = score(md.lord);
      const net = a.net + m.net;
      if (a.good >= 2 && m.good >= 2 && a.bad === 0 && m.bad === 0) ads.push({ md: md.lord, ad: ad.lord, start: ad.start, end: ad.end, net, current: ref >= ad.start && ref < ad.end });
    }));
    ads.sort((a, b) => a.start - b.start);
    return { mds, ads: ads.slice(0, 8), score };
  }

  // ------------------------------------------------------------ render
  const fmt = d => d.toLocaleDateString('en-GB', { year: 'numeric', month: 'short' });
  const SIGN_EN = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];

  function renderPanel(opts) {
    opts = opts || {};
    let A;
    try { A = analyze(opts); } catch (e) { console.warn('KP crorepati failed:', e); return ''; }
    if (!A) return '';
    const ref = opts.now || new Date();
    const failed = A.rows.filter(r => !r.pass);
    const col = A.formed ? '#2AFFCC' : A.passed >= 5 ? '#FFD84D' : '#FF4477';
    const verdict = A.formed
      ? T('✔ Crorepati yoga is formed (all six houses satisfied)', '✔ करोड़पति योग बना है (छहों भाव पूर्ण)')
      : T(`✖ Yoga incomplete - ${A.passed}/6 houses satisfied`, `✖ योग अधूरा — ${A.passed}/6 भाव पूर्ण`) + (failed.length ? T(' · failed: H', ' · विफल: H') + failed.map(r => r.house).join(', H') : '');
    const rows = A.rows.map(r => `<tr style="border-bottom:1px solid rgba(255,255,255,.06);">
        <td style="padding:3px 6px;"><b>H${r.house}</b> <span style="color:var(--muted);font-size:9px;">${T(MEANING[r.house][0], MEANING[r.house][1])}</span></td>
        <td style="padding:3px 6px;font-size:10px;">${SIGN_EN[r.sign]} ${(r.cusp % 30).toFixed(2)}°</td>
        <td style="padding:3px 6px;">${r.nakLord}</td>
        <td style="padding:3px 6px;"><b>${r.subLord}</b></td>
        <td style="padding:3px 6px;font-size:10px;">${r.sig.join(', ')}</td>
        <td style="padding:3px 6px;font-size:10px;color:var(--muted);">${r.need.join(',')}</td>
        <td style="padding:3px 6px;color:${r.pass ? '#2AFFCC' : '#FF4477'};font-weight:700;">${r.pass ? '✔ ' + r.hit.join(',') : '✖'}</td></tr>`).join('');
    const D = dashaTable(A, ref);
    const mdRows = D.mds.map(m => `<tr style="${m.current ? 'background:rgba(255,216,77,.08);' : ''}"><td style="padding:2px 6px;">${m.md}</td><td style="padding:2px 6px;">${fmt(m.start)} – ${fmt(m.end)}${m.current ? ' ◀' : ''}</td>
        <td style="padding:2px 6px;color:${m.net >= 2 ? '#2AFFCC' : m.net <= 0 ? '#FF4477' : '#FFD84D'};">${T('wealth houses', 'धन भाव')} ${m.good}/4 · ${T('adverse', 'विपरीत')} ${m.bad} · ${m.net >= 2 ? T('favourable', 'अनुकूल') : m.net <= 0 ? T('weak', 'कमज़ोर') : T('moderate', 'मध्यम')}</td></tr>`).join('');
    const adRows = D.ads.map(a => `<div style="font-size:10px;${a.current ? 'color:#FFD84D;' : ''}">${a.md} / ${a.ad} : ${fmt(a.start)} – ${fmt(a.end)}${a.current ? ' ◀ ' + T('running', 'चालू') : ''}</div>`).join('');
    const th = (en, hi) => `<th align="left" style="padding:3px 6px;">${T(en, hi)}</th>`;

    return `<div class="${opts.sectionClass || ''}" style="margin-top:14px;border:1px solid ${col}55;border-left:4px solid ${col};padding:10px 12px;border-radius:3px;">
      <div style="font-weight:700;font-size:13px;color:${col};">💰 ${T('KP Crorepati (wealth) Yoga - houses 1, 2, 3, 6, 10, 11', 'KP करोड़पति योग (भाव 1, 2, 3, 6, 10, 11)')}</div>
      <div style="font-size:12px;margin:4px 0 8px;color:${col};font-weight:700;">${verdict}</div>
      <div style="overflow-x:auto;"><table style="font-size:11px;border-collapse:collapse;width:100%;">
        <tr style="color:var(--muted);">${th('House', 'भाव')}${th('Cusp', 'Cusp')}${th('Star', 'Star')}${th('Sub Lord', 'Sub Lord')}${th('Houses signified by Sub Lord', 'Sub Lord के सूचक भाव')}${th('Required', 'आवश्यक')}${th('Result', 'परिणाम')}</tr>${rows}</table></div>
      <div style="font-size:9px;color:var(--muted);margin-top:4px;">${T('Cusp system', 'Cusp प्रणाली')}: ${A.system}. ${T('Signification = houses occupied by the star lord + occupied by the planet + owned by the star lord + owned by the planet. The video does not state the required list for H6/H10/H11 - the full set (1,2,3,6,10,11) is assumed.', 'सूचक भाव (planet signification) = तारा-स्वामी का स्थान + ग्रह का स्थान + तारा-स्वामी का स्वामित्व + ग्रह का स्वामित्व। H6/H10/H11 की आवश्यक सूची वीडियो में स्पष्ट नहीं — पूर्ण सेट (1,2,3,6,10,11) माना गया है।')}</div>
      ${D.mds.length ? `<div style="margin-top:10px;font-weight:700;font-size:12px;">${T('When will the yoga manifest? (added estimate - the topic the video leaves for part 2)', 'योग कब फलित होगा? (जोड़ा गया अनुमान — वीडियो के भाग-2 का विषय)')}</div>
        <table style="font-size:11px;border-collapse:collapse;">${mdRows}</table>
        ${adRows ? `<div style="margin-top:6px;font-size:11px;font-weight:700;">${T('Most favourable antardashas (both MD and AD signify at least two of 2/6/10/11 and none of 5/8/12):', 'सर्वाधिक अनुकूल अंतर्दशाएँ (MD और AD दोनों के सूचक भावों में 2/6/10/11 में से ≥2, और 5/8/12 नहीं):')}</div>${adRows}` : ''}
        <div style="font-size:9px;color:var(--muted);margin-top:4px;">${T('Wealth score: number of 2,6,10,11 among the planet\'s significations; 5,8,12 are adverse. This is a helper estimate - decide finally after a full KP chart review.', 'धन-स्कोर: ग्रह के सूचक भावों में 2,6,10,11 की गिनती, 5,8,12 विपरीत। यह सहायक अनुमान है; अंतिम निर्णय पूरी KP चार्ट-जाँच से करें।')}</div>` : ''}
    </div>`;
  }

  global.KP_CROREPATI = { analyze, renderPanel, computeCusps, placidusTropical, kpLords, RULE };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.KP_CROREPATI;
})(typeof window !== 'undefined' ? window : globalThis);
