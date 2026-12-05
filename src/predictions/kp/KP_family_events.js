/* Harish KP family-event rules. Symbolic interpretation, not a prediction. */
(function () {
  'use strict';
  function analyze(data, tree, gender) {
    if (!data || data.error || !data.cuspLords || !data.byPlanet) return { error: data && data.error || 'KP chart data unavailable.' };
    function check(house, wanted) {
      const cusp = data.cuspLords[house - 1];
      if (!cusp || !cusp.subLord) throw new Error('Missing cusp sub-lord for house ' + house);
      const csl = cusp.subLord;
      const row = data.byPlanet[csl];
      if (!row || !Array.isArray(row.houses)) throw new Error('Missing significations for ' + csl);
      return { csl, houses: row.houses, matched: wanted.filter(h => row.houses.includes(h)) };
    }
    const marriage = check(7, [2, 7, 11]);
    const challenges = check(7, [1, 6, 8, 10, 12]);
    const divorce = marriage.matched.length ? check(7, [6, 12]) : null;
    if (divorce) {
      divorce.status = divorce.matched.length === 2 ? 'complete' : divorce.matched.length === 1 ? 'mixed' : 'not_matched';
      divorce.type = divorce.status === 'complete' ? (divorce.houses.includes(3) ? 'court' : 'mutual_agreement') : null;
    }
    const progeny = check(5, [2, 5, 11]);
    function periods(wanted) {
      return (Array.isArray(tree) ? tree : []).map(md => {
        const row = data.byPlanet[md.lord];
        return row ? { lord: md.lord, start: md.start, end: md.end, matched: wanted.filter(h => row.houses.includes(h)) } : null;
      }).filter(x => x && x.matched.length);
    }
    return { marriage, challenges, divorce, progeny, divorcePeriods: divorce && divorce.status === 'complete' ? periods([6, 12]) : [], progenyPeriods: gender === 'female' && progeny.matched.length ? periods([2, 5, 11]) : [], gender, hasDasha: Array.isArray(tree) && tree.length > 0 };
  }
  const escape = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const indicator = (text, kind) => '<span class="kp-event-'+kind+'">'+text+'</span>';
  function render() {
    const kp = window.KP_PREDICTION_13;
    if (!kp || !kp.analyzeLive) return '';
    let result;
    try { result = analyze(kp.analyzeLive(), window.VIMSH, window.BIRTH && window.BIRTH.gender); }
    catch (e) { result = { error: e.message }; }
    if (result.error) return '<div class="pred-item">KP family analysis: ' + escape(result.error) + '</div>';
    const houses = a => a.length ? a.join(', ') : 'none';
    const dates = p => {
      const fmt = d => { const v = new Date(d); return Number.isFinite(v.getTime()) ? v.toLocaleDateString('en-GB') : 'unknown'; };
      return p.length ? p.map(x => escape(x.lord) + ' (' + escape(fmt(x.start)) + '–' + escape(fmt(x.end)) + '; H' + x.matched.join(', H') + ')').join('; ') : (result.hasDasha ? 'No matching periods in available dasha tree.' : 'Dasha tree unavailable.');
    };
    return '<div class="pred-item"><div class="pred-title">KP marriage, separation &amp; progeny — Harish rules</div>' +
      '<p>Traditional symbolic interpretation only; astrology cannot determine divorce, fertility, conception or childbirth. Consult a qualified clinician for fertility questions.</p>' +
      '<p><b>Method:</b> Harish KP cusp sub-lord house significations; mahadasha lord overlaps are exploratory, not event dates.</p>' +
      '<p><b>Event:</b> Marriage · <b>Type:</b> promise rule · <b>Explanation:</b> 7th cusp sub-lord ' + escape(result.marriage.csl) + ' signifies H' + houses(result.marriage.houses) + '; any H2/H7/H11 matches the source rule. <b>Result:</b> ' + (result.marriage.matched.length ? indicator('promise rule matched H'+houses(result.marriage.matched), 'positive') : 'promise rule not matched') + '. Relationship-challenge houses: ' + (result.challenges.matched.length ? indicator('H'+houses(result.challenges.matched), 'negative') : 'none') + '.</p>' +
      (result.divorce ? '<p><b>Event:</b> Divorce / separation · <b>Method:</b> 7th cusp sub-lord significations after a marriage promise match. <b>Result:</b> ' + (result.divorce.status === 'complete' ? indicator('complete H6 and H12 rule match', 'negative') : result.divorce.status === 'mixed' ? 'mixed: only H' + houses(result.divorce.matched) + ' matched' : 'neither H6 nor H12 matched') + '. <b>Type and explanation:</b> ' + (result.divorce.type === 'court' ? 'H3 also matches; the source associates this with a court process.' : result.divorce.type === 'mutual_agreement' ? 'H3 is absent; the source associates this with mutual agreement.' : 'Not classified without a complete H6 and H12 match.') + ' This stricter classification requires both H6 and H12; the supplied Harish transcript treats either one as sufficient. A rule match does not confirm an actual divorce.</p>' + (result.divorce.status === 'complete' ? '<p><b>Mahadasha overlaps:</b> ' + dates(result.divorcePeriods) + '. Consider only after an actual marriage; these are not predicted divorce dates.</p>' : '') : '<p><b>Event:</b> Divorce / separation · <b>Result:</b> Not assessed because the marriage promise rule did not match. A rule match does not establish that a marriage has occurred.</p>') +
      '<p><b>Event:</b> Progeny · <b>Type:</b> promise rule · <b>Explanation:</b> 5th cusp sub-lord ' + escape(result.progeny.csl) + ' signifies H' + houses(result.progeny.houses) + '; compare H2/H5/H11. <b>Result:</b> ' + (result.progeny.matched.length ? indicator('rule matched H' + houses(result.progeny.matched), 'positive') : 'rule not matched') + '.</p>' +
      (result.gender !== 'female' ? '<p><b>Progeny timing:</b> Not assessed: the source applies delivery timing to a female chart; only the promise rule is shown.</p>' : !result.progeny.matched.length ? '<p><b>Progeny timing:</b> Not assessed because the promise rule did not match.</p>' : '<p><b>Progeny timing method:</b> Female chart; mahadasha lord overlaps with H2/H5/H11. <b>Result:</b> ' + dates(result.progenyPeriods) + '. These overlaps do not establish conception or delivery dates.</p>') + '</div>';
  }
  function eventPeriods(data, tree, event) {
    if (!data || !data.byPlanet || !event) return [];
    const wanted = Array.from(new Set([].concat(event.prime || [], event.supporting || [])));
    return (Array.isArray(tree) ? tree : []).map(md => {
      const row = data.byPlanet[md.lord];
      if (!row) return null;
      return {lord:md.lord, start:md.start, end:md.end, houses:row.houses,
        matched:wanted.filter(h => row.houses.includes(h)), negative:(event.negative || []).filter(h => row.houses.includes(h))};
    }).filter(x => x && x.matched.length);
  }
  function renderSelector() {
    const catalog = window.KP_PREDICTION && window.KP_PREDICTION.EVENT_PRIME_HOUSES;
    if (!catalog) return '<div class="pred-item">KP event catalog unavailable.</div>';
    const options = Object.keys(catalog).map(key => '<option value="'+escape(key)+'">'+escape(catalog[key].category || 'Event')+' — '+escape(catalog[key].subCategory || key.replace(/_/g,' '))+'</option>').join('');
    return '<div class="pred-item"><div class="pred-title">KP mahadasha event house explorer</div><p>Choose an event to compare each mahadasha lord against the catalog’s prime and supporting houses. A single-house overlap is not an event prediction; negative houses are shown separately.</p><label>Event: <select onchange="window.KP_FAMILY_EVENTS.updateSelector(this)">'+options+'</select></label> <button type="button" onclick="window.KP_FAMILY_EVENTS.updateSelector(this.previousElementSibling.querySelector(\'select\'))">Check mahadashas</button><div class="kp-event-periods">Select an event and press Check mahadashas.</div></div>';
  }
  function updateSelector(select) {
    const container = select && select.closest('.pred-item');
    const target = container && container.querySelector('.kp-event-periods');
    if (!target) return;
    const event = window.KP_PREDICTION.EVENT_PRIME_HOUSES[select.value];
    const data = window.KP_PREDICTION_13 && window.KP_PREDICTION_13.analyzeLive();
    if (!data || data.error) { target.textContent = data && data.error || 'KP chart data unavailable.'; return; }
    if (select.value === 'marital_paertnership_divorce_h7' || event.category === 'Children') {
      let family;
      try { family = analyze(data, [], window.BIRTH && window.BIRTH.gender); }
      catch (e) { target.textContent = 'KP family analysis unavailable: ' + e.message; return; }
      if (select.value === 'marital_paertnership_divorce_h7' && !family.marriage.matched.length) { target.textContent = 'Not assessed: the marriage promise rule did not match.'; return; }
      if (select.value === 'marital_paertnership_divorce_h7' && family.divorce.status !== 'complete') { target.textContent = 'Not assessed: the stricter divorce rule requires both H6 and H12; a single match is mixed.'; return; }
      if (event.category === 'Children') { target.textContent = 'Progeny timing is restricted to the first-child source rule in the family analysis; other child-event timing is not assessed here.'; return; }
    }
    if (!Array.isArray(window.VIMSH) || !window.VIMSH.length) { target.textContent = 'Dasha tree unavailable.'; return; }
    const periods = eventPeriods(data, window.VIMSH, event);
    const fmt = d => { const value = new Date(d); return Number.isFinite(value.getTime()) ? value.toLocaleDateString('en-GB') : 'unknown'; };
    target.innerHTML = '<p>Prime: H'+escape((event.prime || []).join(', H') || 'none')+'; supporting: H'+escape((event.supporting || []).join(', H') || 'none')+'. <span class="kp-event-positive">Green: event-house match</span>; <span class="kp-event-negative">red: negative-house match</span>. These describe house overlaps, not positive or negative life outcomes.</p>' + (periods.length ? periods.map(p => '<div>'+escape(p.lord)+' · '+escape(fmt(p.start))+' – '+escape(fmt(p.end))+' · '+indicator('event-house match H'+p.matched.join(', H'), 'positive')+' · '+(p.negative.length ? indicator('negative-house match H'+p.negative.join(', H'), 'negative') : 'negative-house match: none')+' · all significations H'+p.houses.join(', H')+'</div>').join('') : 'No matching mahadashas in the available tree.');
  }
  window.KP_FAMILY_EVENTS = { analyze, render, eventPeriods, renderSelector, updateSelector };
})();