/**
 * KP_harish_reference.js  -  KP Astrology Decodes with Harish: reference rules (marriage, second marriage,
 * wealth/Lakshmi, job vs business, running-dasha stellar method) + KP Crorepati (wealth) yoga.
 *
 * The original window.KP_HARISH_REFERENCE API is unchanged ({analyze, render, marriageWindows}) so predictions_ui.js
 * keeps working; the Crorepati yoga is added to the same object as renderCrorepati()/analyzeCrorepati().
 * (window.KP_CROREPATI is kept only as an alias of those two functions for older hooks.)
 *
 * Shared data
 *   - Constants come from constant.js (window.ASTRO_CONSTANTS: SIGNS, SIGN_LORDS, DIGNITIES, PLANETS).
 *   - KP house/planet data comes from the app's own KP engine (KP_prediction_12 Placidus cusps ->
 *     KP_prediction_13.analyzeData), so cusps, sub-lords and four-source significations are the SAME numbers the
 *     rest of the KP tab shows. Load this file AFTER constant.js; KP_prediction_12/13 are read lazily at render time.
 *
 * Crorepati rule (KP video): the cusp SUB-LORD of houses 1, 2, 3, 6, 10, 11 must each signify at least one house of the
 * wealth set; all six must pass. Required sets spoken in the video: H3 -> 1,2,3,6,11; H1/H2 -> 1,2,3,6,10,11;
 * H6/H10/H11 "similarly" (no list given) -> assumed 1,2,3,6,10,11  [ASSUMPTION - edit KP_HARISH_REFERENCE.RULE].
 * Added heuristic (not in the video, labelled in the UI): dasha-wealth score (2,6,10,11 signified minus 5,8,12).
 */
(function (global) {
  'use strict';

  const AC = () => global.ASTRO_CONSTANTS || {};
  const SIGN_LORD = i => (AC().SIGN_LORDS || {})[((i % 12) + 12) % 12];
  const isHi = () => !!(global.I18N && global.I18N.current === 'hi');
  const T = (en, hi) => (isHi() ? hi : en);
  const norm = x => ((x % 360) + 360) % 360;
  const esc = s => String(s == null ? '—' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* =========================================================================================
   *  PART 1 - shared KP data (built from the app's KP engine)
   * ======================================================================================= */
  function kpData() {
    const K13 = global.KP_PREDICTION_13, K12 = global.KP_PREDICTION_12;
    if (!K13 || !K13.analyzeData) return { error: 'KP Part 13 (KP_prediction_13.js) is required.' };
    // Works whichever varga is on screen: natal D1 sidereal degrees + the natal Placidus cusps.
    try {
      if (K12 && K12.getCusps && global.BIRTH && typeof global.getChartPlanetsForDiv === 'function') {
        const c = K12.getCusps(global.BIRTH), d1 = global.getChartPlanetsForDiv(1);
        if (c && c.cusps && d1 && d1.planets) {
          const planets = {};
          (AC().PLANETS || []).forEach(p => { if (d1.planets[p]) planets[p] = d1.planets[p].sid; });
          const r = K13.analyzeData(planets, c.cusps);
          r.method += ' (' + ((global.BIRTH && global.BIRTH.ayan) || 'lahiri') + ' ayanamsa)';
          return r;
        }
      }
    } catch (e) { /* fall through to the live analysis */ }
    return K13.analyzeLive ? K13.analyzeLive() : { error: 'KP chart data unavailable.' };
  }

  /* =========================================================================================
   *  PART 2 - Crorepati yoga
   * ======================================================================================= */
  const WEALTH_HOUSES = [1, 2, 3, 6, 10, 11];
  const RULE = { 1: [1, 2, 3, 6, 10, 11], 2: [1, 2, 3, 6, 10, 11], 3: [1, 2, 3, 6, 11], 6: [1, 2, 3, 6, 10, 11], 10: [1, 2, 3, 6, 10, 11], 11: [1, 2, 3, 6, 10, 11] };
  const MEANING = { 1: ['self/capacity', 'स्वयं/क्षमता'], 2: ['accumulated wealth', 'धन-संचय'], 3: ['courage/effort', 'साहस-परिश्रम'], 6: ['income from service/customers', 'सेवा/ग्राहक से आय'], 10: ['karma/profession', 'कर्म/व्यवसाय'], 11: ['gains/fulfilment of desires', 'लाभ/इच्छा-पूर्ति'] };

  function analyze() {
    const data = kpData();
    if (!data || data.error) return { error: (data && data.error) || 'KP chart data unavailable.' };
    const rows = WEALTH_HOUSES.map(h => {
      const cl = data.cuspLords[h - 1], sl = cl.subLord, sig = data.byPlanet[sl].houses, need = RULE[h];
      const hit = sig.filter(x => need.includes(x));
      return { house: h, cusp: cl.sid, sign: Math.floor(norm(cl.sid) / 30), nakLord: cl.nakLord, subLord: sl, sig, need, hit, pass: hit.length > 0 };
    });
    const passed = rows.filter(r => r.pass).length;
    return { data, rows, passed, formed: passed === rows.length };
  }

  function dashaTable(A, ref) {
    const vim = global.VIMSH;
    if (!Array.isArray(vim)) return { mds: [], ads: [] };
    const score = p => {
      const h = (A.data.byPlanet[p] || { houses: [] }).houses;
      const good = [2, 6, 10, 11].filter(x => h.includes(x)).length, bad = [5, 8, 12].filter(x => h.includes(x)).length;
      return { good, bad, net: good - bad };
    };
    const mds = vim.filter(md => md.end > ref).slice(0, 6).map(md => Object.assign({ md: md.lord, start: md.start, end: md.end, current: ref >= md.start && ref < md.end }, score(md.lord)));
    const ads = [];
    vim.forEach(md => (md.subs || []).forEach(ad => {
      if (ad.end <= ref) return;
      const a = score(ad.lord), m = score(md.lord);
      if (a.good >= 2 && m.good >= 2 && a.bad === 0 && m.bad === 0) ads.push({ md: md.lord, ad: ad.lord, start: ad.start, end: ad.end, net: a.net + m.net, current: ref >= ad.start && ref < ad.end });
    }));
    ads.sort((a, b) => a.start - b.start);
    return { mds, ads: ads.slice(0, 8) };
  }

  const fmtMY = d => d.toLocaleDateString('en-GB', { year: 'numeric', month: 'short' });

  function renderPanel(opts) {
    opts = opts || {};
    let A;
    try { A = analyze(); } catch (e) { console.warn('KP crorepati failed:', e); return ''; }
    if (!A || A.error) return A && A.error ? `<div class="${opts.sectionClass || ''}" style="font-size:10px;color:var(--muted);">KP Crorepati · ${esc(A.error)}</div>` : '';
    const ref = opts.now || new Date();
    const SIGNS = AC().SIGNS || [];
    const failed = A.rows.filter(r => !r.pass);
    const col = A.formed ? '#2AFFCC' : A.passed >= 5 ? '#FFD84D' : '#FF4477';
    const verdict = A.formed
      ? T('✔ Crorepati yoga is formed (all six houses satisfied)', '✔ करोड़पति योग बना है (छहों भाव पूर्ण)')
      : T(`✖ Yoga incomplete - ${A.passed}/6 houses satisfied`, `✖ योग अधूरा — ${A.passed}/6 भाव पूर्ण`) + (failed.length ? T(' · failed: H', ' · विफल: H') + failed.map(r => r.house).join(', H') : '');
    const th = (en, hi) => `<th align="left" style="padding:3px 6px;">${T(en, hi)}</th>`;
    const rows = A.rows.map(r => `<tr style="border-bottom:1px solid rgba(255,255,255,.06);">
        <td style="padding:3px 6px;"><b>H${r.house}</b> <span style="color:var(--muted);font-size:9px;">${T(MEANING[r.house][0], MEANING[r.house][1])}</span></td>
        <td style="padding:3px 6px;font-size:10px;">${SIGNS[r.sign]} ${(norm(r.cusp) % 30).toFixed(2)}°</td>
        <td style="padding:3px 6px;">${r.nakLord}</td><td style="padding:3px 6px;"><b>${r.subLord}</b></td>
        <td style="padding:3px 6px;font-size:10px;">${r.sig.join(', ')}</td>
        <td style="padding:3px 6px;font-size:10px;color:var(--muted);">${r.need.join(',')}</td>
        <td style="padding:3px 6px;color:${r.pass ? '#2AFFCC' : '#FF4477'};font-weight:700;">${r.pass ? '✔ ' + r.hit.join(',') : '✖'}</td></tr>`).join('');

    // Harish KP wealth cross-check: H2 and H11 cusp sub-lords vs 2,6,10,11
    let harish = '';
    try {
      const asc = global.BIRTH_ASC && Number.isInteger(global.BIRTH_ASC.sn) ? global.BIRTH_ASC.sn : (global.BIRTH_ASC ? Math.floor(norm(global.BIRTH_ASC.sid) / 30) : null);
      if (asc !== null) {
        const H = harishAnalyze(A.data, asc);
        const w = H.wealth.map(x => `H${x.house} ${T('sub-lord', 'sub-lord')} <b>${esc(x.lord)}</b> → H${x.houses.join(', H')} · ${x.matched.length ? '<span style="color:#2AFFCC">' + T('matches', 'मेल') + ' H' + x.matched.join(', H') + '</span>' : '<span style="color:#FF4477">' + T('no match', 'मेल नहीं') + '</span>'}`).join(' &nbsp;|&nbsp; ');
        harish = `<div style="margin-top:8px;font-size:10px;line-height:1.6;"><b>${T('Harish KP wealth check (H2 & H11 sub-lords → H2, H6, H10, H11)', 'Harish KP धन जाँच (H2 और H11 sub-lord → H2, H6, H10, H11)')}:</b><br>${w}</div>`;
      }
    } catch (e) { /* optional block */ }

    const D = dashaTable(A, ref);
    const mdRows = D.mds.map(m => `<tr style="${m.current ? 'background:rgba(255,216,77,.08);' : ''}"><td style="padding:2px 6px;">${m.md}</td><td style="padding:2px 6px;">${fmtMY(m.start)} – ${fmtMY(m.end)}${m.current ? ' ◀' : ''}</td>
        <td style="padding:2px 6px;color:${m.net >= 2 ? '#2AFFCC' : m.net <= 0 ? '#FF4477' : '#FFD84D'};">${T('wealth houses', 'धन भाव')} ${m.good}/4 · ${T('adverse', 'विपरीत')} ${m.bad} · ${m.net >= 2 ? T('favourable', 'अनुकूल') : m.net <= 0 ? T('weak', 'कमज़ोर') : T('moderate', 'मध्यम')}</td></tr>`).join('');
    const adRows = D.ads.map(a => `<div style="font-size:10px;${a.current ? 'color:#FFD84D;' : ''}">${a.md} / ${a.ad} : ${fmtMY(a.start)} – ${fmtMY(a.end)}${a.current ? ' ◀ ' + T('running', 'चालू') : ''}</div>`).join('');

    return `<div class="${opts.sectionClass || ''}" style="margin-top:14px;border:1px solid ${col}55;border-left:4px solid ${col};padding:10px 12px;border-radius:3px;">
      <div style="font-weight:700;font-size:13px;color:${col};">💰 ${T('KP Crorepati (wealth) Yoga - houses 1, 2, 3, 6, 10, 11', 'KP करोड़पति योग (भाव 1, 2, 3, 6, 10, 11)')}</div>
      <div style="font-size:12px;margin:4px 0 8px;color:${col};font-weight:700;">${verdict}</div>
      <div style="overflow-x:auto;"><table style="font-size:11px;border-collapse:collapse;width:100%;">
        <tr style="color:var(--muted);">${th('House', 'भाव')}${th('Cusp', 'Cusp')}${th('Star', 'Star')}${th('Sub Lord', 'Sub Lord')}${th('Houses signified by Sub Lord', 'Sub Lord के सूचक भाव')}${th('Required', 'आवश्यक')}${th('Result', 'परिणाम')}</tr>${rows}</table></div>
      <div style="font-size:9px;color:var(--muted);margin-top:4px;">${esc(A.data.method)}. ${T('Signification = houses occupied by the star lord + occupied by the planet + owned by the star lord + owned by the planet. The video does not state the required list for H6/H10/H11 - the full set (1,2,3,6,10,11) is assumed.', 'सूचक भाव = तारा-स्वामी का स्थान + ग्रह का स्थान + तारा-स्वामी का स्वामित्व + ग्रह का स्वामित्व। H6/H10/H11 की आवश्यक सूची वीडियो में स्पष्ट नहीं — पूर्ण सेट (1,2,3,6,10,11) माना गया है।')}</div>
      ${harish}
      ${D.mds.length ? `<div style="margin-top:10px;font-weight:700;font-size:12px;">${T('When will the yoga manifest? (added estimate - the topic the video leaves for part 2)', 'योग कब फलित होगा? (जोड़ा गया अनुमान — वीडियो के भाग-2 का विषय)')}</div>
        <table style="font-size:11px;border-collapse:collapse;">${mdRows}</table>
        ${adRows ? `<div style="margin-top:6px;font-size:11px;font-weight:700;">${T('Most favourable antardashas (both MD and AD signify at least two of 2/6/10/11 and none of 5/8/12):', 'सर्वाधिक अनुकूल अंतर्दशाएँ (MD और AD दोनों के सूचक भावों में 2/6/10/11 में से ≥2, और 5/8/12 नहीं):')}</div>${adRows}` : ''}
        <div style="font-size:9px;color:var(--muted);margin-top:4px;">${T('Wealth score: number of 2,6,10,11 among the planet\'s significations; 5,8,12 are adverse. This is a helper estimate - decide finally after a full KP chart review.', 'धन-स्कोर: ग्रह के सूचक भावों में 2,6,10,11 की गिनती, 5,8,12 विपरीत। यह सहायक अनुमान है; अंतिम निर्णय पूरी KP चार्ट-जाँच से करें।')}</div>` : ''}
    </div>`;
  }

  /* =========================================================================================
   *  PART 3 - Harish KP reference (original logic unchanged; constants now read from constant.js)
   * ======================================================================================= */
  const groups = { Money: [[2, 6, 10, 11], [5, 8, 9, 12]], Marriage: [[2, 7, 11], [1, 6, 8, 9, 10, 12]], 'Childbirth': [[2, 5, 11], [1, 4, 8, 9, 10, 12]], Education: [[4, 9, 11], [3, 8, 12]] };
  const sign = s => Math.floor(norm(s) / 30);
  const hit = (xs, ys) => ys.filter(x => xs.includes(x));
  const exaltSign = p => { const d = (AC().DIGNITIES || {})[p]; return d ? d.exalt : undefined; };

  function harishAnalyze(data, ascSign) {
    const signs = AC().SIGNS || [];
    const csl = h => data.cuspLords[h - 1].subLord;
    const row = h => data.byPlanet[csl(h)];
    const seven = row(7), ten = row(10), p = data.positions[csl(7)];
    const dual = [2, 5, 8, 11].includes(sign(p.sid));
    const mercury = csl(7) === 'Mercury', starMercury = p.star === 'Mercury';
    const partner = hit(seven.houses, [2, 11]);
    const ninth = (ascSign + 8) % 12, lord = SIGN_LORD(ninth), natal = data.positions[lord];
    const lordSign = sign(natal.sid), house = (lordSign - ascSign + 12) % 12 + 1;
    return {
      marriage: { lord: csl(7), houses: seven.houses, matched: hit(seven.houses, [2, 7, 11]) },
      second: { dual, mercury, starMercury, sign: signs[sign(p.sid)], star: p.star, partner, matched: (dual || mercury || starMercury) && partner.length > 0 },
      career: { lord: csl(10), houses: ten.houses, job: ten.houses.includes(6), business: ten.houses.includes(7) },
      wealth: [2, 11].map(h => ({ house: h, lord: csl(h), houses: row(h).houses, matched: hit(row(h).houses, [2, 6, 10, 11]) })),
      lakshmi: { lord, sign: signs[lordSign], house, dignity: SIGN_LORD(lordSign) === lord ? 'own sign' : exaltSign(lord) === lordSign ? 'exaltation' : 'neither own nor exalted', condition: (SIGN_LORD(lordSign) === lord || exaltSign(lord) === lordSign) && [1, 4, 5, 7, 9, 10].includes(house) }
    };
  }

  function harishRender(data, ascSign, md, now, options) {
    if (!data || data.error) return '<div class="pred-item">Reference predictions unavailable: ' + esc(data && data.error || 'KP data unavailable') + '.</div>';
    if (!Number.isInteger(ascSign) || ascSign < 0 || ascSign > 11) return '<div class="pred-item">Reference predictions unavailable: natal ascendant sign missing.</div>';
    const r = harishAnalyze(data, ascSign), s = r.second;
    const verdict = b => b ? 'Rule matched' : 'Rule not matched';
    const card = (title, method, result, effect, mistake) => '<div class="pred-item" style="border-left:3px solid #9b6fff;font-size:10px;line-height:1.55"><b>' + title + '</b><div><b>Method:</b> ' + method + '</div><div><b>Chart result:</b> ' + result + '</div><div><b>Interpretation:</b> ' + effect + '</div><div><b>Common mistakes:</b> ' + mistake + '</div></div>';
    let out = '<div style="font-size:9px;color:var(--muted)">Harish Kumar supplied transcripts · ' + esc(data.method) + (data.warning ? ' · ⚠ ' + esc(data.warning) : '') + '. Interpretive associations, not verified forecasts; birth time, ayanamsa and house system affect results.</div>';
    out += card('Marriage', '7th cusp sub-lord signifies any of H2, H7, H11.', esc(r.marriage.lord) + ' → H' + r.marriage.houses.join(', H') + '; matches ' + (r.marriage.matched.join(', ') || 'none') + '. <b>' + verdict(r.marriage.matched.length) + '</b>.', 'A match is the transcript’s marriage-promise indicator; absence is not proof that marriage cannot happen.', 'Judging only the 7th sign or treating a symbolic promise as a certain event.');
    if ((!options || !options.marriageOnly) || (r.marriage.matched.length && s.matched)) out += card('Second marriage', '7th cusp sub-lord is Mercury or in a dual sign, plus signifies H2 or H11; the transcript also mentions a Mercury star-lord connection.', esc(r.marriage.lord) + ' in ' + esc(s.sign) + '; star lord ' + esc(s.star) + '; dual sign ' + (s.dual ? 'yes' : 'no') + '; Mercury sub-lord ' + (s.mercury ? 'yes' : 'no') + '; Mercury star ' + (s.starMercury ? 'yes' : 'no') + '; H2/H11 match ' + (s.partner.join(', ') || 'none') + '. <b>' + verdict(s.matched) + '</b>.', 'The worked example accepts either H2 or H11, although another passage says both. Mercury as star lord is treated as an additional connection, as stated in the mistakes section. A match does not establish divorce or a second marriage.', 'Assuming divorce or marital difficulties imply remarriage; checking Mercury alone, ignoring dual signs, the star lord or the H2/H11 condition.');
    if (options && options.marriageOnly) out += renderMarriageWindows(data, options.tree, now, r.marriage.matched.length > 0);
    if (!options || !options.marriageOnly) {
      out += card('Wealth / Lakshmi', 'KP: check H2 and H11 cusp sub-lords for H2, H6, H10 or H11. Separately, the supplied traditional rule checks the 9th lord’s dignity and house plus a strong ascendant lord.', r.wealth.map(x => 'H' + x.house + ' CSL ' + esc(x.lord) + ' → H' + x.houses.join(', H') + '; matched ' + (x.matched.join(', ') || 'none')).join(' · ') + '. Traditional D1: 9th lord ' + esc(r.lakshmi.lord) + ' in ' + esc(r.lakshmi.sign) + ', house ' + r.lakshmi.house + ' (' + r.lakshmi.dignity + '); placement condition ' + verdict(r.lakshmi.condition) + '.', 'KP indicators are not the named classical Lakshmi Yoga. The traditional check is partial: ascendant-lord strength is not assessed, so yoga formation cannot be concluded.', 'Equating KP money associations with a complete classical yoga, or promising wealth from a single factor.');
      out += card('Job versus business', '10th cusp sub-lord signifies H6 for service and H7 for business.', esc(r.career.lord) + ' → H' + r.career.houses.join(', H') + '; service ' + verdict(r.career.job) + '; business ' + verdict(r.career.business) + '.', r.career.job && r.career.business ? 'Both associations appear; the rule alone does not choose between them.' : r.career.job ? 'Service association appears.' : r.career.business ? 'Business association appears.' : 'Neither association appears under this rule.', 'Using only the 10th sign, or treating a symbolic association as career or investment advice.');
    }
    const current = md && Array.isArray(md.subs) ? md.subs.find(x => new Date(x.start) <= now && now < new Date(x.end)) : null;
    const next = current ? md.subs[md.subs.indexOf(current) + 1] : null;
    const period = x => { if (!x || !data.byPlanet[x.lord]) return 'Unavailable'; const q = data.byPlanet[x.lord]; return esc(x.lord) + ' (ends ' + esc(new Date(x.end).toLocaleDateString()) + '); star ' + esc(q.star) + ' in H' + q.starHouse + '; planet in H' + q.house; };
    out += '<div class="pred-item" style="font-size:10px"><b>Running Dasha — stellar method</b><div>Mahadasha: ' + period(md) + '<br>Antardasha: ' + period(current) + '<br>Next Antardasha: ' + period(next) + (current && !next ? ' (next period may be in the next Mahadasha)' : '') + '</div><div>Compare the star-lord’s occupied KP house first, then the planet’s occupied house, with the event-specific groups below. These are separate from the broader combined significator lists above.</div>';
    for (const [name, g] of Object.entries(groups)) {
      if (options && options.marriageOnly && name !== 'Marriage') continue;
      const classify = x => { const row = x && data.byPlanet[x.lord]; if (!row) return 'unavailable'; const h = row.starHouse; return 'H' + h + ' ' + (g[0].includes(h) ? 'supporting' : g[1].includes(h) ? 'challenging' : 'neutral / unclassified'); };
      out += '<div><b>' + esc(name) + ':</b> supporting ' + g[0].join(', ') + '; challenging ' + g[1].join(', ') + '. MD ' + classify(md) + '; AD ' + classify(current) + '; next AD ' + classify(next) + '.</div>';
    }
    return out + '<div>Common mistakes: ignoring the star lord, applying money-house meanings to every question, or overlooking period end dates and mixed factors.</div></div>';
  }

  function marriageWindows(data, tree, now) {
    const from = new Date(now).getTime(), result = [];
    if (!Number.isFinite(from) || !Array.isArray(tree)) return result;
    const supports = node => node && data.byPlanet[node.lord] && Array.isArray(data.byPlanet[node.lord].houses) && data.byPlanet[node.lord].houses.some(h => [2, 7, 11].includes(h));
    for (const md of tree) if (supports(md)) for (const ad of (Array.isArray(md.subs) ? md.subs : [])) if (supports(ad)) for (const pd of (Array.isArray(ad.subs) ? ad.subs : [])) {
      const start = Math.max(new Date(md.start).getTime(), new Date(ad.start).getTime(), new Date(pd.start).getTime());
      const end = Math.min(new Date(md.end).getTime(), new Date(ad.end).getTime(), new Date(pd.end).getTime());
      if (supports(pd) && Number.isFinite(start) && Number.isFinite(end) && end > from && start < end) result.push({ md: md.lord, ad: ad.lord, pd: pd.lord, start, end });
    }
    return result.sort((a, b) => a.start - b.start);
  }
  function renderMarriageWindows(data, tree, now, promised) {
    if (!promised) return '<div class="pred-item">Marriage timing not screened: this reference method found no marriage promise.</div>';
    if (!Array.isArray(tree) || !tree.length) return '<div class="pred-item">Marriage timing unavailable: Vimshottari dasha data missing.</div>';
    if (!tree.some(md => Array.isArray(md.subs) && md.subs.some(ad => Array.isArray(ad.subs)))) return '<div class="pred-item">Marriage timing unavailable: pratyantar periods missing.</div>';
    const windows = marriageWindows(data, tree, now);
    const date = x => new Date(x).toISOString().slice(0, 10);
    return '<div class="pred-item"><b>Marriage event timing candidates: Mahadasha → Antardasha → Pratyantar</b><div>Screen: each lord signifies at least one of H2, H7 or H11 in the combined KP house list. Dates are UTC; end is exclusive. These are symbolic candidates, not certain events; transit and negative factors are not screened.</div>' + (windows.length ? windows.slice(0, 20).map(x => '<div>' + esc(x.md) + ' → ' + esc(x.ad) + ' → ' + esc(x.pd) + ': ' + date(x.start) + ' to ' + date(x.end) + '</div>').join('') + (windows.length > 20 ? '<div>Showing first 20 of ' + windows.length + ' current/future candidates.</div>' : '') : '<div>No current or future matching periods in the available dasha tree.</div>') + '</div>';
  }

  global.KP_CROREPATI = { analyze, renderPanel, RULE, kpData };   // alias (compatibility)
  global.KP_HARISH_REFERENCE = { analyze: harishAnalyze, render: harishRender, marriageWindows, analyzeCrorepati: analyze, renderCrorepati: renderPanel, RULE, kpData };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.KP_HARISH_REFERENCE;
})(typeof window !== 'undefined' ? window : globalThis);