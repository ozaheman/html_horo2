(function (global) {
  'use strict';

  var CHAPTER_TITLES = {
    1: 'Birth of Hora Sastra',
    2: 'Meaning of Hora',
    3: 'Rasi Description',
    4: 'Planetary Characters',
    5: 'Miscellaneous Matters',
    6: 'Yoga Karakas',
    7: 'Planetary Indications',
    8: 'Copulation and Conception',
    9: 'Conditions at Birth',
    10: 'Evils at Birth',
    11: 'Evils and the Moon',
    12: 'Evils Cancelled at Birth',
    13: 'Lunar Yogas',
    14: 'Yogas from the Sun',
    15: 'Conjunction of Two Planets',
    16: 'Conjunction of Three Planets',
    17: 'Conjunction of Four Planets',
    18: 'Conjunction of Five Planets',
    19: 'Combination of Six Planets',
    20: 'Combinations for Renunciation',
    21: 'Nabhasa Yogas',
    22: 'Effects of the Sun in Various Rasis',
    23: 'Effects of the Moon in Various Rasis',
    24: 'Effects of the Moon in Various Navamsas',
    25: 'Effects of Mars in Various Rasis',
    26: 'Effects of Mercury in Various Rasis'
  };

  var entries = [];
  function add(chapter, verse, topic, applicability, paraphrase, limitation, type) {
    entries.push({
      chapter: chapter,
      title: CHAPTER_TITLES[chapter],
      verse: verse,
      topic: topic,
      applicability: applicability,
      paraphrase: paraphrase,
      limitation: limitation || 'Traditional textual indication; chart context, planetary dignity, aspects and timing may materially alter the result.',
      type: type || 'prediction'
    });
  }

  // Chapters 1-7: foundational and methodological source points.
  add(1, 'Ch. 1, sloka 1', 'Sun as a framing principle', { always: true },
    'The Sun is presented as the principal life-giving and orienting force; a strong or well-placed Sun is discussed as supporting initiative and prominence.',
    'Methodological hymn and source framing, not a stand-alone chart judgment.', 'method');
  add(1, 'Ch. 1, slokas 2-4', 'Purpose and scope of Saravali', { always: true },
    'The work seeks to gather a more detailed but usable compendium of sign, house, yoga and planetary traditions than prior summaries.',
    'This describes the author’s stated scope; it is not an astrology rule.', 'method');

  add(2, 'Ch. 2, slokas 1-5', 'Meaning and use of Hora', { always: true },
    'Hora is defined as a horoscope/destiny-reading tradition used to consider livelihood and changing life circumstances.',
    'A traditional interpretive frame; it does not provide a scientific basis for certainty.', 'method');

  add(3, 'Ch. 3, slokas 3-7', 'Sign names and Kalapurusha correspondence', { always: true },
    'The twelve signs are listed and mapped to limbs of the Kalapurusha and to traditional sign imagery.',
    'Use as chart-signification and classification information, not as anatomical prediction.', 'method');
  add(3, 'Ch. 3, slokas 8-31', 'Sign categories and house relationships', { always: true },
    'The chapter classifies sign modalities, genders, directions, animal forms, day/night and rising types, ascensions, house relations and divisional significance.',
    'This is a large methodological reference; individual definitions are school-dependent.', 'method');
  add(3, 'Ch. 3, sloka 32', 'Kendra, Panaphara and Apoklima timing', { always: true },
    'The source associates the angle, succeeding and cadent houses with broad life periods: early, middle and later stages.',
    'A traditional life-period scheme, not a medically or chronologically guaranteed timing method.', 'method');
  add(3, 'Ch. 3, slokas 35-36', 'Exaltation and debilitation', { always: true },
    'The text gives traditional exaltation/debilitation signs and deep points for the classical planets.',
    'Strength must be reconciled with divisional positions, house rulership and aspects.', 'method');

  add(4, 'Ch. 4, slokas 1-2', 'Kalapurusha significations', { always: true },
    'The Sun is linked with soul, Moon with mind, Mars with strength, Mercury with speech, Jupiter with intelligence, Venus with comforts and Saturn with grief.',
    'Symbolic indications, not fixed personality or emotional diagnoses.', 'method');
  add(4, 'Ch. 4, slokas 7-23', 'Planetary characters and sources', { always: true },
    'The chapter describes natures, directions, colours, deities, sex, caste, elements, substances and classical portfolios of planets.',
    'Traditional correspondences vary between authors and should not override chart condition or local context.', 'method');
  add(4, 'Ch. 4, slokas 32-33', 'Planetary aspect conventions', { always: true },
    'The text gives aspect rules, with the Sun, Moon and Mercury/Venus being handled in the source-specific manner noted in the prolegomena.',
    'Aspect conventions differ by school and the source itself notes partial aspects.', 'method');
  add(4, 'Ch. 4, slokas 34-45', 'Strength considerations', { always: true },
    'Planetary strength is discussed through directional, positional, temporal and natural strength categories.',
    'A strength classification is not a substitute for complete chart synthesis.', 'method');

  add(5, 'Ch. 5, slokas 1-46', 'Planetary states and strength effects', { always: true },
    'Exaltation, own signs, friendly signs, retrograde or combined strength states receive benefic or adverse interpretations.',
    'Old state labels may overlap and require consistent division conventions.', 'method');
  add(5, 'Ch. 5, slokas 47-52', 'Planetary stages and odd/even signs', { always: true },
    'Sign placement determines traditional planetary-age symbolism and broad character themes for odd versus even signs.',
    'No stage rule alone predicts a life event or health outcome.', 'method');

  add(6, 'Ch. 6, slokas 1-6', 'Mutual karaka combinations', { always: true },
    'Planets in Lagna-angle strength, exaltation, own signs or friendly divisions may be treated as mutual significators.',
    'The chapter preserves a specific school opinion; it is not a universal yoga rule.', 'method');

  add(7, 'Ch. 7, slokas 1-6', 'Year, month, weekday and hora rulers', { always: true },
    'The chapter describes cyclical lordship and the use of an appropriate ascendant, bhava lord or hora for initiating an activity.',
    'Traditional muhurta and calendrical calculations require local conventions and verification.', 'method');
  add(7, 'Ch. 7, slokas 7-15', 'Planetary portfolios and geographic indications', { always: true },
    'Each planet is associated with substances, occupations, institutions or regions for mundane and interpretive use.',
    'Geographic and occupational correspondences are historical and highly contextual.', 'method');

  // Chapters 8-12: source claims are kept descriptive and non-deterministic.
  add(8, 'Ch. 8, section: menstruation/conception', 'Traditional conception framework', { always: true },
    'The chapter historically relates conception and menses to lunar/Mars and benefic/malefic configurations.',
    'Not a fertility, pregnancy, miscarriage or child-outcome predictor; medical matters require qualified professionals.', 'historical-source');
  add(8, 'Ch. 8, sections: pregnancy and delivery', 'Traditional embryonic and delivery indicators', { always: true },
    'The chapter lists traditional indicators concerning pregnancy, twins, sex attribution, delivery and exceptional births.',
    'Historical claims are excluded as deterministic outcomes; sex, pregnancy and child health cannot be inferred from astrology.', 'historical-source');
  add(9, 'Ch. 9, chapter sections', 'Traditional birth circumstances', { always: true },
    'The chapter describes birth setting, attendants, maternal well-being and family resemblance as signification themes.',
    'Birth circumstances and outcomes are real-world observations, not reliable chart guarantees.', 'historical-source');
  add(10, 'Ch. 10, chapter sections', 'Traditional arishta assessment', { always: true },
    'The source classifies combinations considered adverse at birth, with emphasis on eye/ear, disease and longevity themes.',
    'Do not use for lifespan, mortality or medical conclusions. This module presents such text only as traditional source context.', 'historical-source');
  add(11, 'Ch. 11, slokas 1-17', 'Moon and adverse combinations', { always: true },
    'The chapter relates lunar placement and benefic aspects to the mitigation of historical “evils” and timing themes.',
    'Protective or cancellation claims are traditional and not evidence of actual health or longevity protection.', 'historical-source');
  add(12, 'Ch. 12, slokas 1-15', 'Birth evils traditionally cancelled', { always: true },
    'Jupiter, strong benefics, weak malefics and selected configurations are described as cancelling historical arishtas.',
    'No cancellation rule is a promise of safety or longevity; source claims are not medical or empirical assurances.', 'historical-source');

  add(13, 'Ch. 13, slokas 1-32', 'Sunapha, Anapha and Durudhura', { always: true },
    'The chapter describes lunar yogas when planets occupy the 2nd/12th or 2nd and 12th from the Moon, and wealth themes from benefics in upachayas.',
    'Yoga strength and mature effects depend on whole-chart context and are not guaranteed outcomes.', 'method');
  add(13, 'Ch. 13, slokas 13-31', 'Wealth and lunar yoga variations', { always: true },
    'The chapter gives fuller, mixed and partial forms of lunar yogas and associates them with reputation or material circumstances.',
    'Traditional classifications are symbolic; avoid financial or prosperity guarantees.', 'prediction');

  add(14, 'Ch. 14, sloka 1', 'Vasi, Vesi and Ubhayachari', { always: true },
    'The chapter identifies Vasi from planets in the 12th from Sun, Vesi from the 2nd and Ubhayachari when both sides participate.',
    'Formation requires the Sun and planets in the same chart reference system; Rahu/Ketu are excluded by the text.', 'method');
  add(14, 'Ch. 14, slokas 2-12', 'Effects of the solar yogas', { always: true },
    'The resulting themes include conduct, work, speech, discipline, fortune and service according to which planet forms the yoga.',
    'Planetary dignity and other associations are essential; no solar yoga alone implies an occupation or status.', 'prediction');

  // Conjunction chapters 15-19. Summaries are deliberately concise.
  var twoPairs = [
    ['Sun','Moon','trade or technical skill and forceful, complicated relationship themes','Ch. 15, sloka 2'],
    ['Sun','Mars','courage, technical ability and forceful conduct','Ch. 15, sloka 3'],
    ['Sun','Mercury','learning, eloquence, service and public recognition','Ch. 15, sloka 4'],
    ['Sun','Jupiter','teaching, counsel, public service and support','Ch. 15, sloka 5'],
    ['Sun','Venus','artistic/public interests and material resources','Ch. 15, sloka 6'],
    ['Sun','Saturn','practical or technical work and family responsibility','Ch. 15, sloka 7'],
    ['Moon','Mars','courage, activity and strong emotional responses','Ch. 15, sloka 8'],
    ['Moon','Mercury','communication, learning and social ease','Ch. 15, sloka 9'],
    ['Moon','Jupiter','generosity, learning and regard for family/tradition','Ch. 15, sloka 10'],
    ['Moon','Venus','comfort, trade and aesthetic interests','Ch. 15, sloka 11'],
    ['Moon','Saturn','serious duty-bound temperament and possible relationship strain','Ch. 15, sloka 12'],
    ['Mars','Mercury','technical, commercial or medical interests','Ch. 15, sloka 13'],
    ['Mars','Jupiter','learning, eloquence, courage and leadership','Ch. 15, sloka 14'],
    ['Mars','Venus','creative ambition and relationship intensity','Ch. 15, sloka 15'],
    ['Mars','Saturn','metalwork, strategy and persistence','Ch. 15, sloka 16'],
    ['Mercury','Jupiter','scholarship, music, speech and advising','Ch. 15, sloka 17'],
    ['Mercury','Venus','artistic skill, diplomacy and persuasion','Ch. 15, sloka 18'],
    ['Mercury','Saturn','careful writing/planning with possible delay','Ch. 15, sloka 19'],
    ['Jupiter','Venus','education, judgment, virtue and supportive ties','Ch. 15, sloka 20'],
    ['Jupiter','Saturn','public responsibility, leadership and recognition','Ch. 15, sloka 21'],
    ['Venus','Saturn','craft, practicality and variable relationship results','Ch. 15, sloka 22']
  ];
  twoPairs.forEach(function (p) {
    add(15, p[3], p[0] + ' with ' + p[1], { conjunction: [p[0], p[1]] },
      'The source associates this pairing with ' + p[2] + '.',
      'Conjunction alone is indicative; sign, house, dignity, aspects and timing remain decisive.',
      'conjunction-summary');
  });

  var tripleData = [
    ['Sun','Moon','Mars','technical ability, courage and impulsive conduct','Ch. 16, sloka 1'],
    ['Sun','Moon','Mercury','intelligence, arts, communication and administration','Ch. 16, sloka 2'],
    ['Sun','Moon','Jupiter','learning, service and travel','Ch. 16, sloka 3'],
    ['Sun','Moon','Venus','artistic/material interests with relationship caution','Ch. 16, sloka 4'],
    ['Moon','Mars','Jupiter','physical confidence and charisma','Ch. 16, sloka 17'],
    ['Moon','Mercury','Jupiter','learning, eloquence and good judgment','Ch. 16, sloka 20'],
    ['Mars','Mercury','Jupiter','poetry, learning and work benefiting others','Ch. 16, sloka 26'],
    ['Mercury','Jupiter','Venus','learning, persuasive speech and public regard','Ch. 16, sloka 32'],
    ['Jupiter','Venus','Saturn','learning, virtue and public recognition','Ch. 16, sloka 35']
  ];
  tripleData.forEach(function (p) {
    add(16, p[4], p.slice(0,3).join(', ') + ' conjunction', { conjunction: p.slice(0,3) },
      'The source emphasizes ' + p[3] + '.',
      'A three-planet conjunction is not an automatic result; interpretive weight varies by sign, house and dignity.',
      'conjunction-summary');
  });

  var fourData = [
    ['Sun','Moon','Mars','Mercury','writing, ingenuity and persuasive speech','Ch. 17, sloka 1'],
    ['Sun','Moon','Mars','Jupiter','wealth, energy, practical skill and confidence','Ch. 17, sloka 2'],
    ['Sun','Moon','Mercury','Jupiter','scholarship, technical/artistic skill and wealth','Ch. 17, sloka 5'],
    ['Sun','Mars','Jupiter','Venus','fortune, resources and public respect','Ch. 17, sloka 14'],
    ['Moon','Mars','Mercury','Jupiter','scholarship, intelligence, speech and leadership','Ch. 17, sloka 21'],
    ['Moon','Mercury','Jupiter','Venus','learning, wealth, judgment and social support','Ch. 17, sloka 27'],
    ['Mars','Mercury','Jupiter','Saturn','courage, learning, speech and perseverance','Ch. 17, sloka 32'],
    ['Mercury','Jupiter','Venus','Saturn','learning, intellectual interests and service','Ch. 17, sloka 35']
  ];
  fourData.forEach(function (p) {
    add(17, p[4], p.slice(0,4).join(', ') + ' conjunction', { conjunction: p.slice(0,4) },
      'The source emphasizes ' + p[4] + '.',
      'Four-planet combinations are strongly context-dependent; the chapter also contains contradictory or variant readings for some sets.',
      'conjunction-summary');
  });

  var fiveData = [
    ['Sun','Moon','Mars','Mercury','Jupiter','learning, virtue, languages and specialized knowledge','Ch. 18, sloka 1'],
    ['Sun','Moon','Mercury','Jupiter','Saturn','technical skill, prosperity and public office','Ch. 18, sloka 7'],
    ['Sun','Mars','Mercury','Jupiter','Venus','leadership, public favor and organized work','Ch. 18, sloka 11'],
    ['Sun','Mars','Mercury','Jupiter','Saturn','intense emotional themes and social/material strain','Ch. 18, sloka 12'],
    ['Moon','Mars','Mercury','Jupiter','Venus','learning, truthfulness, prosperity and support','Ch. 18, sloka 18'],
    ['Moon','Mercury','Jupiter','Venus','Saturn','public service, leadership and recognition','Ch. 18, sloka 21']
  ];
  fiveData.forEach(function (p) {
    add(18, p[5], p.slice(0,5).join(', ') + ' conjunction', { conjunction: p.slice(0,5) },
      'The source emphasizes ' + p[5] + '.',
      'Five-planet combinations vary substantially by ascendant, dignity and location; avoid fixed outcomes.',
      'conjunction-summary');
  });

  add(19, 'Ch. 19, slokas 1-7', 'Six-planet combination method', { always: true },
    'The chapter gives specific six-planet combinations; the module matches those exact planet groups rather than inferring a result from occupant count alone.',
    'The supplied source transcription has limitations; only exact group matches with a usable citation are returned.', 'method');

  add(20, 'Ch. 20, slokas 1-19', 'Traditional renunciation combinations', { always: true },
    'The chapter lists specific 4-to-6 planet combinations historically associated with religious orders; this chapter summary does not match them by occupant count.',
    'Historical source context only. A chart cannot determine a person’s calling or vow.', 'historical-source');
  add(20, 'Ch. 20, slokas 20-29', 'Qualifying renunciation indications', { always: true },
    'The chapter adds strength, combustion, aspect and lordship qualifiers to its traditional combinations.',
    'These are historical interpretive themes, not predictions of religious initiation or abandonment of worldly life.', 'historical-source');
  add(20, 'Ch. 20, slokas 30-37', 'Planetary lordship of orders', { always: true },
    'The ending section associates different planets with broad historical religious orders and notes that simultaneous Raja-yogas alter the reading.',
    'Do not apply caste, religious or sectarian identities as present-day facts. This is historical textual material.', 'historical-source');

  add(21, 'Ch. 21, slokas 2-10', 'Thirty-two Nabhasa yogas', { always: true },
    'The chapter names its 32 Nabhasa patterns, including Akriti, Sankhya, Asraya and Dala categories, and explains when overlapping forms prevail.',
    'Nabhasa classifications are school-specific and require exact seven-planet distribution rules; this module does not claim to identify all 32 mechanically.', 'method');
  add(21, 'Ch. 21, chapter sections', 'Akriti, Sankhya and Dala themes', { always: true },
    'Akriti patterns are described favorably, Sankhya patterns as mixed/dependent and Dala patterns as often unstable or dependent.',
    'These are broad traditional themes, not reliable promises of wealth, fame or hardship.', 'method');

  // Sign entries for the chart-actionable late chapters.
  var sunSigns = [
    ['Aries','arts, writing, valor and leadership','Ch. 22, slokas 2-3'],
    ['Taurus','face/eye concern themes, beauty and water risk','Ch. 22, slokas 10-11'],
    ['Gemini','scholarship, speech, astrology and two-sided concerns','Ch. 22, slokas 18-19'],
    ['Cancer','changeable work, conduct and domestic themes','Ch. 22, slokas 26-27'],
    ['Leo','authority, confidence and public roles','Ch. 22, chapter section'],
    ['Virgo','analysis, service and practical skill','Ch. 22, chapter section'],
    ['Libra','social/public position and marital/business themes','Ch. 22, chapter section'],
    ['Scorpio','forceful circumstances and estate/family strain','Ch. 22, chapter section'],
    ['Sagittarius','learning, wisdom, inheritance and position','Ch. 22, chapter section'],
    ['Capricorn','duty, land, mother and health themes','Ch. 22, chapter section'],
    ['Aquarius','networks, resources and foreign or unconventional work','Ch. 22, chapter section'],
    ['Pisces','spiritual/creative themes and variable resources','Ch. 22, chapter section']
  ];
  sunSigns.forEach(function (x) {
    add(22, x[2], 'Sun in ' + x[0], { planet: 'Sun', sign: x[0] },
      'With the Sun in ' + x[0] + ', the chapter emphasizes ' + x[1] + '.',
      'Sign-only reading requires the ascendant, Sun dignity, aspects and house; it is not a deterministic result.');
  });

  var moonSigns = [
    ['Aries','activity, courage and changeable drive','Ch. 23, chapter section'],
    ['Taurus','comfort, resources and emotional steadiness','Ch. 23, chapter section'],
    ['Gemini','communication, learning and adaptability','Ch. 23, chapter section'],
    ['Cancer','care, sensitivity and strong home/family orientation','Ch. 23, chapter section'],
    ['Leo','visibility, confidence and authority themes','Ch. 23, chapter section'],
    ['Virgo','analysis, service and practical adjustments','Ch. 23, chapter section'],
    ['Libra','partnership, balance and aesthetic interests','Ch. 23, chapter section'],
    ['Scorpio','emotional depth and sudden change themes','Ch. 23, chapter section'],
    ['Sagittarius','learning, travel and principles','Ch. 23, chapter section'],
    ['Capricorn','discipline, duty and measured progress','Ch. 23, chapter section'],
    ['Aquarius','social aims and unconventional interests','Ch. 23, chapter section'],
    ['Pisces','receptivity, spiritual interests and retreat','Ch. 23, chapter section']
  ];
  moonSigns.forEach(function (x) {
    add(23, x[2], 'Moon in ' + x[0], { planet: 'Moon', sign: x[0] },
      'With the Moon in ' + x[0] + ', the chapter associates the native with ' + x[1] + '.',
      'Moon sign results require lunar phase, dignity, the Moon sign lord and aspects; no emotional or health claim is assured.');
  });

  var navamsaSigns = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
  navamsaSigns.forEach(function (sign, i) {
    add(24, 'Ch. 24, slokas 1-21', 'Moon in ' + sign + ' Navamsa', { planet: 'Moon', navamsa: sign },
      'The chapter gives traditional Navamsa-lord and aspect-conditioned themes for the Moon in ' + sign + ' subdivision.',
      'Navamsa effects depend on longitude, the Navamsa lord, Rasi context and aspect calculation; verse-level transcription should be checked for disputed readings.');
  });
  add(24, 'Ch. 24, slokas 22-24', 'Navamsa-result strength method', { always: true },
    'Vargottama, own and another Navamsa are described as full, medium and lesser in effect, with the stronger Rasi/Navamsa lord determining emphasis.',
    'This is a traditional interpretive method, not a mechanically superior modern rule.', 'method');

  var marsSigns = [
    ['Aries','valor, warlike work and authority','Ch. 25, slokas 1-2'],
    ['Taurus','harsh speech, jealousy and property/relationship strain','Ch. 25, slokas 3-4'],
    ['Gemini','communication, craft and variable initiative','Ch. 25, chapter section'],
    ['Cancer','emotionally driven effort and domestic themes','Ch. 25, chapter section'],
    ['Leo','confidence, authority and courageous action','Ch. 25, chapter section'],
    ['Virgo','technical effort, service and disputed outcomes','Ch. 25, chapter section'],
    ['Libra','action through partnerships and social negotiation','Ch. 25, chapter section'],
    ['Scorpio','intensity, secrecy and strong private purpose','Ch. 25, chapter section'],
    ['Sagittarius','learning, justice and spirited initiative','Ch. 25, chapter section'],
    ['Capricorn','discipline, ambition and institutional work','Ch. 25, chapter section'],
    ['Aquarius','unconventional effort, networks and reform','Ch. 25, chapter section'],
    ['Pisces','spiritual or charitable action with variable results','Ch. 25, chapter section']
  ];
  marsSigns.forEach(function (x) {
    add(25, x[2], 'Mars in ' + x[0], { planet: 'Mars', sign: x[0] },
      'With Mars in ' + x[0] + ', the chapter emphasizes ' + x[1] + '.',
      'Mars sign/house, dignity and aspects must be considered; source phrases involving death or children are historical and excluded from deterministic use.');
  });

  var mercurySigns = [
    ['Aries','direct speech and technical initiative','Ch. 26, chapter section'],
    ['Taurus','steady trade, writing and practical learning','Ch. 26, chapter section'],
    ['Gemini','strong communication, commerce and adaptability','Ch. 26, chapter section'],
    ['Cancer','memory, care and variable communication','Ch. 26, chapter section'],
    ['Leo','public speech, leadership and education','Ch. 26, chapter section'],
    ['Virgo','analysis, writing, detail and service','Ch. 26, chapter section'],
    ['Libra','diplomacy, negotiation and aesthetics','Ch. 26, chapter section'],
    ['Scorpio','research, secrecy and penetrating analysis','Ch. 26, chapter section'],
    ['Sagittarius','higher learning, travel and philosophical speech','Ch. 26, chapter section'],
    ['Capricorn','structured planning, administration and trade','Ch. 26, chapter section'],
    ['Aquarius','systems thinking, networks and unconventional ideas','Ch. 26, chapter section'],
    ['Pisces','imagination, study and symbolic or foreign exchange','Ch. 26, chapter section']
  ];
  mercurySigns.forEach(function (x) {
    add(26, x[2], 'Mercury in ' + x[0], { planet: 'Mercury', sign: x[0] },
      'With Mercury in ' + x[0] + ', the chapter emphasizes ' + x[1] + '.',
      'Mercury sign, house and dignity, plus conjunction/aspect context, determine the mature interpretation.');
  });

  var sourceConjunctions = global.SARAVALI_CONJUNCTIONS && global.SARAVALI_CONJUNCTIONS.entries;
  var exactConjunctionEntries = Array.isArray(sourceConjunctions)
    ? sourceConjunctions.map(function (entry) {
      var chapterMatch = /\bCh\.\s*(\d+)/.exec(entry.verse || '');
      if (!chapterMatch) return null;
      var chapter = Number(chapterMatch[1]);
      return {
        chapter: chapter,
        title: CHAPTER_TITLES[chapter],
        verse: (entry.verse || '').replace(/^Saravali,\s*/, ''),
        topic: entry.planets.join(' + ') + ' conjunction',
        applicability: { conjunction: entry.planets },
        paraphrase: entry.text,
        limitation: entry.warning || 'Interpret with sign, house, dignity, aspects and timing; conjunction alone is not a guaranteed outcome.',
        type: 'conjunction'
      };
    }).filter(Boolean)
    : [];
  var allEntries = exactConjunctionEntries.length
    ? entries.filter(function (entry) { return entry.type !== 'conjunction-summary'; }).concat(exactConjunctionEntries)
    : entries;

  var chapters = [];
  for (var n = 1; n <= 26; n++) {
    chapters.push({
      number: n,
      title: CHAPTER_TITLES[n],
      entries: allEntries.filter(function (entry) { return entry.chapter === n; })
    });
  }

  function normalizedChart(chart) {
    chart = chart || {};
    var planets = chart.planets || chart.birthChart || chart.BIRTH_PLANETS || {};
    var signByPlanet = {};
    var houseByPlanet = {};
    var names = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
    names.forEach(function (name) {
      var p = planets[name] || planets[name.toLowerCase()];
      if (!p && Array.isArray(planets)) p = planets.find(function (q) { return q && (q.name === name || q.planet === name); });
      if (p) {
        if (typeof p.sign === 'string') signByPlanet[name] = p.sign;
        else if (typeof p.rasi === 'string') signByPlanet[name] = p.rasi;
        else if (typeof p.signIndex === 'number') signByPlanet[name] = SIGNS[(p.signIndex % 12 + 12) % 12];
        else if (typeof p.sign === 'number') signByPlanet[name] = SIGNS[(p.sign % 12 + 12) % 12];
        if (typeof p.house === 'number') houseByPlanet[name] = p.house;
      }
    });
    if (chart.planetPositions) {
      Object.keys(chart.planetPositions).forEach(function (name) {
        var p = chart.planetPositions[name];
        if (p && typeof p.sign === 'string') signByPlanet[name] = p.sign;
        if (p && typeof p.house === 'number') houseByPlanet[name] = p.house;
      });
    }
    var ascendant = chart.ascendant || chart.ascendantSign || chart.lagna || chart.Lagna;
    if (ascendant && typeof ascendant === 'object') ascendant = ascendant.sign || ascendant.rasi;
    if (typeof ascendant === 'number') ascendant = SIGNS[(ascendant % 12 + 12) % 12];
    if (typeof ascendant === 'string') ascendant = ascendant;
    return { signByPlanet: signByPlanet, houseByPlanet: houseByPlanet, ascendant: ascendant };
  }

  var SIGNS = [
    'Aries','Taurus','Gemini','Cancer','Leo','Virgo',
    'Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'
  ];

  function signMatches(value, sign) {
    if (!value || !sign) return false;
    if (typeof value === 'string') return value.toLowerCase() === sign.toLowerCase();
    if (typeof value === 'number') return SIGNS[((value % 12 + 12) % 12)] === sign;
    return false;
  }

  function getPredictions(chart) {
    var n = normalizedChart(chart);
    var conjunctionByPlanet = {};
    Object.keys(n.houseByPlanet).forEach(function (planet) {
      var house = n.houseByPlanet[planet];
      if (!conjunctionByPlanet[house]) conjunctionByPlanet[house] = [];
      conjunctionByPlanet[house].push(planet);
    });
    Object.keys(n.signByPlanet).forEach(function (planet) {
      var sign = n.signByPlanet[planet];
      var key = 'sign:' + sign;
      if (!conjunctionByPlanet[key]) conjunctionByPlanet[key] = [];
      conjunctionByPlanet[key].push(planet);
    });
    return allEntries.filter(function (entry) {
      var app = entry.applicability || {};
      if (app.always) return true;
      if (app.planet && app.sign) return signMatches(n.signByPlanet[app.planet], app.sign);
      if (app.navamsa) {
        var navamsa = chart && (chart.navamsa || chart.navamsaPlanets);
        if (!navamsa) return false;
        var moon = navamsa.Moon || navamsa.moon;
        return moon ? signMatches(moon.sign || moon.rasi || moon, app.navamsa) : false;
      }
      if (app.conjunction) {
        var classicalPlanets = global.SARAVALI_CONJUNCTIONS
          ? global.SARAVALI_CONJUNCTIONS.planets
          : ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
        return app.conjunction.every(function (planet) {
          var house = n.houseByPlanet[planet];
          var sign = n.signByPlanet[planet];
          var key = house ? house : (sign ? 'sign:' + sign : null);
          if (!key) return false;
          var group = (conjunctionByPlanet[key] || []).filter(function (other) {
            return classicalPlanets.indexOf(other) !== -1;
          });
          return group.length === app.conjunction.length &&
            app.conjunction.every(function (other) { return group.indexOf(other) !== -1; });
        }) && app.conjunction.every(function (planet) {
          var house = n.houseByPlanet[planet];
          var sign = n.signByPlanet[planet];
          return !!(house || sign);
        });
      }
      if (app.conjunctionCount) {
        var counts = Object.keys(conjunctionByPlanet).map(function (house) { return conjunctionByPlanet[house].length; });
        if (app.conjunctionCountMin) return counts.some(function (count) { return count >= app.conjunctionCountMin; });
        return counts.some(function (count) { return count === app.conjunctionCount; });
      }
      return false;
    });
  }

  var api = {
    name: 'Saravali Volume I Source Module',
    version: '1.0.0',
    chapters: chapters,
    entries: allEntries,
    getPredictions: getPredictions
  };

  global.SARAVALI_VOLUME_1 = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
