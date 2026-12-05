/* Saral Jyotish D1-to-D9 source rules, displayed as symbolic observations. */
(function () {
  'use strict';
  const rulers = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
  const signs = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
  const valid = n => Number.isInteger(n) && n >= 0 && n < 12;
  function analyze(d1, d9) {
    if (!d1 || !d9 || !d1.asc || !d9.asc || !d1.planets || !d9.planets || !valid(d1.asc.sn) || !valid(d9.asc.sn)) return {error:'D1 and D9 chart data are required.'};
    const asc = d1.asc.sn, lagnaLord = rulers[asc], seventhLord = rulers[(asc + 6) % 12];
    const lagna = d9.planets[lagnaLord], seventh = d9.planets[seventhLord];
    if (!lagna || !seventh || !valid(lagna.sn) || !valid(seventh.sn)) return {error:'D9 placements of the D1 ascendant and seventh lords are required.'};
    const d9SeventhLord = rulers[(d9.asc.sn + 6) % 12], d9Seventh = d9.planets[d9SeventhLord];
    return {lagnaLord, lagnaSign:lagna.sn, lagnaD1House:(lagna.sn-asc+12)%12+1,
      seventhLord, seventhSign:seventh.sn, seventhD1House:(seventh.sn-asc+12)%12+1,
      d9SeventhLord, d9SeventhHouse:d9Seventh && valid(d9Seventh.sn) ? (d9Seventh.sn-d9.asc.sn+12)%12+1 : null};
  }
  function render(d1, d9, section) {
    const a = analyze(d1,d9);
    if (a.error) return '<div class="pred-item">Saral D1/D9: '+a.error+'</div>';
    const match = b => b ? 'matched' : 'not matched';
    const death = '<p><b>Death-related source rules:</b> D1 ascendant lord '+a.lagnaLord+' in D9 '+signs[a.lagnaSign]+' maps to D1 house '+a.lagnaD1House+'. D1 eighth-sign rule: '+match(a.lagnaD1House===8)+'; Scorpio accident association: '+match(a.lagnaSign===7)+'. These are independent matches, not death-type diagnoses.</p>';
    const marriage = '<p><b>Marriage / partner symbolism:</b> D1 seventh lord '+a.seventhLord+' in D9 '+signs[a.seventhSign]+' maps to D1 house '+a.seventhD1House+'. D1 second-sign rule: '+match(a.seventhD1House===2)+'. The source makes a character claim for this placement; it is not evidence about either partner.</p>'+
      '<p>D9 seventh lord '+a.d9SeventhLord+' is '+(a.d9SeventhHouse === null ? 'unavailable' : 'in D9 house '+a.d9SeventhHouse)+'. The separate Saral multiple-marriage lecture uses D9 seventh lord in upachaya houses 3, 6, 10 or 11: '+(a.d9SeventhHouse === null ? 'unavailable' : match([3,6,10,11].includes(a.d9SeventhHouse)))+'. This does not determine the number of marriages.</p>';
    return '<div class="pred-item"><div class="pred-title">Saral Jyotish: D1 / D9 symbolic checks</div>'+
      '<p>Traditional source associations only. Astrology cannot establish cause or timing of death, or a partner’s character, conduct or identity.</p>'+
      (section === 'marriage' ? marriage : section === 'death' ? death : death + marriage)+'</div>';
  }
  function renderLive(section) {
    try {
      if (typeof getChartPlanetsForDiv !== 'function') return '<div class="pred-item">Saral D1/D9: divisional chart calculator unavailable.</div>';
      return render(getChartPlanetsForDiv(1),getChartPlanetsForDiv(9),section);
    } catch (e) { return '<div class="pred-item">Saral D1/D9 chart calculation unavailable.</div>'; }
  }
  window.SARAL_FAMILY_EVENTS = {analyze,render,renderLive};
})();