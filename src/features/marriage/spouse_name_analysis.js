/* Spouse Name & Akshara Analysis — traditional Jyotish research aid.
 * This produces candidate sounds from chart indicators; it cannot establish a person's identity or exact name.
 */
(function () {
  'use strict';
  // North-Indian Chandra-akshara table; kept aligned with SPOUSE_NAME_EXT.AKSHAR.
  // Transliteration variants exist between regional panchangas; this is one explicit convention.
  const NAKSHATRA_AKSHARAS = [
    ['chu','che','cho','la'], ['li','lu','le','lo'], ['a','i','u','e'],
    ['o','va','vi','vu'], ['ve','vo','ka','ki'], ['ku','gha','ng','chha'],
    ['ke','ko','ha','hi'], ['hu','he','ho','da'], ['di','du','de','do'],
    ['ma','mi','mu','me'], ['mo','ta','ti','tu'], ['te','to','pa','pi'],
    ['pu','sha','na','tha'], ['pe','po','ra','ri'], ['ru','re','ro','ta'],
    ['ti','tu','te','to'], ['na','ni','nu','ne'], ['no','ya','yi','yu'],
    ['ye','yo','bha','bhi'], ['bhu','dha','pha','dha'], ['bhe','bho','ja','ji'],
    ['ju','je','jo','gha'], ['ga','gi','gu','ge'], ['go','sa','si','su'],
    ['se','so','da','di'], ['du','tha','jha','na'], ['de','do','cha','chi']
  ];
  const NAK_NAMES = ['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
  const SIGN_LORDS = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
  const PLANETS = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
  const VIMSHOTTARI_LORDS = ['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'];
  function norm(value) { return ((Number(value) % 360) + 360) % 360; }
  function nakPada(sid) {
    if (!Number.isFinite(Number(sid))) return null;
    const value = norm(sid);
    const span = 360 / 27;
    // Tiny tolerance counters floating-point drift at exact Nakshatra/Pada boundaries.
    const epsilon = 1e-10;
    const index = Math.min(26, Math.floor((value + epsilon) / span));
    const withinNakshatra = Math.max(0, value - index * span);
    const pada = Math.min(4, Math.floor((withinNakshatra + epsilon) / (span / 4)) + 1);
    return { index, name: NAK_NAMES[index], pada, akshara: NAKSHATRA_AKSHARAS[index][pada - 1],
      nakshatraLord: VIMSHOTTARI_LORDS[index % 9], longitudeInNakshatra: withinNakshatra,
      padaProgress: (withinNakshatra % (span / 4)) / (span / 4) };
  }
  function signLord(sign) { return SIGN_LORDS[((Number(sign) % 12) + 12) % 12]; }
  function getPosition(planets, planet) { return planets && planets[planet] && Number.isFinite(Number(planets[planet].sid)) ? planets[planet] : null; }
  function indicator(label, source, position, strength, chart) {
    const info = position ? nakPada(position.sid) : null;
    return info ? { label, source, strength, chart, planet: source, nakshatra: info.name, pada: info.pada,
      nakshatraLord: info.nakshatraLord, akshara: info.akshara, longitude: norm(position.sid),
      signDegree: norm(position.sid) % 30, longitudeInNakshatra: info.longitudeInNakshatra } : null;
  }
  function analyzeChart(natal) {
    const d1 = natal && natal.d1, d9 = natal && natal.d9;
    if (!d1 || !d1.asc || !d1.planets) return { indicators: [], candidates: [], note: 'Natal D1 chart data is unavailable.' };
    const indicators = [];
    const ascSign = Number(d1.asc.sn);
    const seventhLord = signLord(ascSign + 6);
    const lordPosition = getPosition(d1.planets, seventhLord);
    const seventhLordResult = indicator('D1 7th lord', seventhLord, lordPosition, 'primary', 'D1');
    if (seventhLordResult) indicators.push(seventhLordResult);

    // Seven-karaka Jaimini convention: seven classical planets; lowest in-sign longitude is DK.
    const karakas = PLANETS.map(name => ({ name, position: getPosition(d1.planets, name) }))
      .filter(item => item.position)
      .map(item => ({ ...item, degree: norm(item.position.sid) % 30 }))
      .sort((a, b) => a.degree - b.degree);
    const dk = karakas.length === 7 ? karakas[0] : null;
    if (dk) {
      const result = indicator('Darakaraka (7-karaka)', dk.name, dk.position, 'primary', 'D1');
      if (result) indicators.push(result);
    }

    for (const [name, position] of Object.entries(d1.planets)) {
      if (!position || !Number.isFinite(Number(position.sid)) || name === 'Ascendant') continue;
      const sign = Number.isFinite(Number(position.sn)) ? Number(position.sn) : Math.floor(norm(position.sid) / 30);
      if (((sign - ascSign + 12) % 12) + 1 === 7) {
        const result = indicator('D1 7th-house occupant', name, position, 'supporting', 'D1');
        if (result) indicators.push(result);
      }
    }
    for (const name of ['Venus','Jupiter']) {
      const result = indicator('Natural spouse significator', name, getPosition(d1.planets, name), 'supporting', 'D1');
      if (result) indicators.push(result);
    }
    if (d9 && d9.asc && d9.planets) {
      const d9Lord = signLord(Number(d9.asc.sn) + 6);
      const result = indicator('D9 7th lord cross-check', d9Lord, getPosition(d9.planets, d9Lord), 'cross-check', 'D9');
      if (result) indicators.push(result);
    }
    const counts = new Map();
    for (const item of indicators) counts.set(item.akshara, (counts.get(item.akshara) || 0) + 1);
    const candidates = Array.from(counts, ([akshara, count]) => ({ akshara, count }))
      .sort((a, b) => b.count - a.count || a.akshara.localeCompare(b.akshara));
    // Prefer the project's already-tested Vedic Siddhanta chain (UL + 7th-lord star-lord chain) as the primary traditional method.
    let sourceMethod = null;
    if (window.SPOUSE_NAME_EXT?.analyze) {
      try { sourceMethod = window.SPOUSE_NAME_EXT.analyze(d1.planets, d1.asc); } catch (error) { console.warn('Spouse-name source method unavailable:', error); }
    }
    return { indicators, candidates, sourceMethod, darakaraka: dk ? dk.name : null,
      convention: 'Jaimini 7 Chara Karakas (Rahu excluded; lowest in-sign longitude = Darakaraka)',
      note: 'Traditional candidate syllables only. Classical and modern name-prediction rules vary; no verified accuracy rate exists.' };
  }
  // Practical transliteration for name comparison: Roman/IAST plus Devanagari.
  // This is intentionally a phonetic approximation, not a full Sanskrit/Hindi transliteration standard.
  const DEV_CONS = { 'क':'k','ख':'kh','ग':'g','घ':'gh','ङ':'ng','च':'ch','छ':'chh','ज':'j','झ':'jh','ञ':'ny',
    'ट':'t','ठ':'th','ड':'d','ढ':'dh','ण':'n','त':'t','थ':'th','द':'d','ध':'dh','न':'n',
    'प':'p','फ':'ph','ब':'b','भ':'bh','म':'m','य':'y','र':'r','ल':'l','व':'v','श':'sh','ष':'sh','स':'s','ह':'h',
    'क़':'q','ख़':'kh','ग़':'g','ज़':'z','ड़':'r','ढ़':'rh','फ़':'f' };
  const DEV_VOWEL = { 'अ':'a','आ':'a','इ':'i','ई':'i','उ':'u','ऊ':'u','ऋ':'ri','ॠ':'ri','ऌ':'li','ए':'e','ऐ':'ai','ओ':'o','औ':'au' };
  const DEV_MATRA = { 'ा':'a','ि':'i','ी':'i','ु':'u','ू':'u','ृ':'ri','ॄ':'ri','ॢ':'li','े':'e','ै':'ai','ो':'o','ौ':'au' };
  function romanKey(value) {
    return String(value || '').toLowerCase()
      .replace(/ś|ṣ/g, 'sh').replace(/ṅ/g, 'ng').replace(/ñ/g, 'ny').replace(/ṭ/g, 't').replace(/ḍ/g, 'd').replace(/ṇ/g, 'n')
      .replace(/ṛ/g, 'r').replace(/ḥ/g, 'h').replace(/ṃ|ṁ/g, 'm').replace(/ā|á/g, 'a').replace(/ī/g, 'i').replace(/ū/g, 'u')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '');
  }
  function devanagariToRoman(value) {
    const chars = Array.from(String(value || ''));
    let out = '';
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      if (DEV_VOWEL[ch]) { out += DEV_VOWEL[ch]; continue; }
      if (DEV_CONS[ch]) {
        out += DEV_CONS[ch];
        const next = chars[i + 1];
        if (next && DEV_MATRA[next]) { out += DEV_MATRA[next]; i++; }
        else if (next === '्') { i++; }
        else out += 'a';
        continue;
      }
      if (ch === 'ं' || ch === 'ँ') { out += 'n'; continue; }
      if (ch === 'ः') { out += 'h'; continue; }
      if (ch === '़' || ch === '्' || ch === 'ऽ' || ch === '।' || ch === '॥') continue;
      // Keep punctuation as a word boundary; ignore other combining marks.
      if (/\s/.test(ch)) out += ' ';
    }
    return romanKey(out);
  }
  function normalizeOpeningName(name) {
    const raw = String(name || '').trim();
    if (!raw) return { key: '', script: 'empty' };
    const first = raw.split(/[\s,]+/)[0];
    const hasDevanagari = /[\u0900-\u097f]/.test(first);
    const key = hasDevanagari ? devanagariToRoman(first) : romanKey(first);
    return { key, script: hasDevanagari ? 'Devanagari' : 'Roman / IAST' };
  }
  function compareName(name, candidates) {
    if (!String(name || '').trim()) return { status: 'No spouse name entered.' };
    const normalized = normalizeOpeningName(name);
    if (!normalized.key) return { status: 'Could not read the opening sound. Enter a Roman/IAST or Devanagari name.', matches: [], script: normalized.script };
    const matches = (candidates || []).filter(item => {
      const key = romanKey(item.akshara);
      return key && normalized.key.startsWith(key);
    });
    return matches.length ? { status: 'Opening sound (' + normalized.key + '; ' + normalized.script + ') matches candidate(s): ' + matches.map(x => x.akshara).join(', '), matches: matches.map(x => x.akshara), normalizedOpening: normalized.key, script: normalized.script }
      : { status: 'No opening-sound match for ' + normalized.key + ' (' + normalized.script + ') in the generated candidates. This does not indicate incompatibility.', matches: [], normalizedOpening: normalized.key, script: normalized.script };
  }
  function render(people) {
    const root = document.getElementById('partnerSpouseNameAnalysis');
    if (!root) return;
    const savedNames = Array.from(root.querySelectorAll('input[id^=\"partnerSpouseNameInput\"]'), input => input.value);
    root.replaceChildren();
    const heading = document.createElement('h3'); heading.textContent = 'Spouse Name & Akshara Analysis'; root.append(heading);
    const intro = document.createElement('p'); intro.className = 'partner-spouse-note';
    intro.textContent = 'Candidate opening syllables from traditional Jyotish indicators. This is exploratory—not a reliable way to identify or prove a future spouse’s name.'; root.append(intro);
    (people || []).forEach((person, index) => {
      if (!person) return;
      const result = analyzeChart(person.natal);
      const card = document.createElement('section'); card.className = 'partner-spouse-card ' + (index === 0 ? 'partner-current' : 'partner-selected');
      const title = document.createElement('h4'); title.textContent = (index === 0 ? 'Current native · ' : 'Selected partner · ') + (person.birth?.name || 'Profile'); card.append(title);
      if (!result.indicators.length) { const msg = document.createElement('p'); msg.textContent = result.note; card.append(msg); root.append(card); return; }
      const sourceTitle = document.createElement('h5'); sourceTitle.textContent = 'Primary traditional method · Upapada + 7th-lord Nakshatra chain'; card.append(sourceTitle);
      if (result.sourceMethod && !result.sourceMethod.error && window.SPOUSE_NAME_EXT?.render) {
        const sourcePanel = document.createElement('div'); sourcePanel.className = 'partner-spouse-source-method';
        sourcePanel.innerHTML = window.SPOUSE_NAME_EXT.render(result.sourceMethod); card.append(sourcePanel);
      } else { const unavailable = document.createElement('p'); unavailable.textContent = 'The existing Vedic Siddhanta method is unavailable; showing independent cross-checks only.'; card.append(unavailable); }
      const summary = document.createElement('p');
      summary.textContent = 'Independent cross-check sounds (D1 7th lord, Darakaraka, occupants, Venus/Jupiter and D9): ' + (result.candidates.map(x => x.akshara + (x.count > 1 ? ' ×' + x.count : '')).join(' · ') || '—'); card.append(summary);
      const table = document.createElement('table');
      const thead = document.createElement('thead'); const trh = document.createElement('tr');
      ['Chart','Chart indicator','Planet','Sidereal longitude','Nakshatra','Nakshatra lord','Pada','Akshara'].forEach(label => { const th = document.createElement('th'); th.textContent = label; trh.append(th); }); thead.append(trh);
      const tbody = document.createElement('tbody');
      result.indicators.forEach(item => { const tr = document.createElement('tr');
        [item.chart, item.label, item.planet, item.longitude.toFixed(5) + '°', item.nakshatra, item.nakshatraLord, String(item.pada), item.akshara].forEach(value => { const td = document.createElement('td'); td.textContent = value; tr.append(td); }); tbody.append(tr); });
      table.append(thead, tbody); card.append(table);
      const label = document.createElement('label'); label.textContent = 'Actual spouse name (optional; Devanagari or Roman/IAST)';
      const input = document.createElement('input'); input.type = 'text'; input.id = 'partnerSpouseNameInput' + index; input.placeholder = 'Enter name in Devanagari or Roman/IAST';
      input.autocomplete = 'off'; input.value = savedNames[index] || ''; label.append(input); card.append(label);
      const sourceCandidates = (result.sourceMethod?.candidates || []).map(item => ({ akshara: item.syl }));
      const allCandidates = [...result.candidates, ...sourceCandidates];
      const match = document.createElement('p'); match.className = 'partner-spouse-match'; match.id = 'partnerSpouseNameMatch' + index; match.textContent = compareName('', allCandidates).status; card.append(match);
      input.addEventListener('input', () => { match.textContent = compareName(input.value, allCandidates).status; });
      const convention = document.createElement('small'); convention.textContent = result.convention + '. D9 is a cross-check, not an independent name guarantee.'; card.append(convention);
      root.append(card);
    });
    if (!(people || []).some(Boolean)) { const msg = document.createElement('p'); msg.textContent = 'Load a valid birth profile to calculate candidate sounds.'; root.append(msg); }
  }
  window.SPOUSE_NAME_ANALYSIS = { nakPada, analyzeChart, compareName, normalizeOpeningName, devanagariToRoman, render };
})();
