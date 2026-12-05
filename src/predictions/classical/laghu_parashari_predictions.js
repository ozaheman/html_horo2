(function (root, factory) {
  'use strict';

  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.LAGHU_PARASHARI_PREDICTIONS = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var SIGNS = [
    'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
  ];
  var SIGN_ALIASES = {
    mesha: 'Aries', vrishabha: 'Taurus', vrish: 'Taurus',
    mithuna: 'Gemini', karkata: 'Cancer', kark: 'Cancer',
    simha: 'Leo', kanya: 'Virgo', tula: 'Libra',
    vrischika: 'Scorpio', dhanu: 'Sagittarius', makara: 'Capricorn',
    kumbha: 'Aquarius', meena: 'Pisces'
  };
  var PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  var SIGN_RULERS = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  var NATURAL_MALEFICS = ['Sun', 'Mars', 'Saturn'];
  var DASHA_LORDS = ['Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury', 'Ketu', 'Venus'];
  var CHAPTERS = [
    { chapter: 1, title: 'Preliminaries', scope: 'Laghu Parashari and Jataka Chandrika shared material; slokas 1–13.', sections: [] },
    { chapter: 2, title: 'Combinations of Planets', scope: 'Shared material; slokas 14–22.', sections: [] },
    { chapter: 3, title: 'On Longevity', scope: 'Shared material; traditional longevity and Maraka discussion, intentionally not used for personal predictions.', sections: [] },
    { chapter: 4, title: 'Dasas and Bhuktis of Planets', scope: 'Slokas 1–40 are shared with Jataka Chandrika; slokas 41–42 are Laghu Parashari-only. Timing themes require current Dasa and Bhukti data.', sections: [] },
    { chapter: 5, title: 'Auspicious and Inauspicious Planets', scope: 'Jataka Chandrika material; ascendant-specific classifications for all twelve signs, slokas 43–74.', sections: [] },
    { chapter: 6, title: 'Miscellaneous', scope: 'Jataka Chandrika material; concluding principles, slokas 75–80.', sections: [] },
    { chapter: 'Appendix', title: 'Dasa Calculations', scope: 'Supplemental calculation tables and technical index; not a numbered chapter.', sections: [] }
  ];
  var CHAPTER_BY_NUMBER = {};
  CHAPTERS.forEach(function (item) { CHAPTER_BY_NUMBER[item.chapter] = item; });
  var entries = [];
  var matchers = [];

  function add(chapter, reference, topic, applicability, paraphrase, limitation, type, matcher) {
    var title = CHAPTER_BY_NUMBER[chapter].title;
    var entry = {
      chapter: chapter,
      chapterTitle: title,
      reference: reference,
      topic: topic,
      applicability: applicability,
      paraphrase: paraphrase,
      limitation: limitation,
      type: type || 'prediction'
    };
    entries.push(entry);
    matchers.push(matcher || null);
    CHAPTER_BY_NUMBER[chapter].sections.push({ reference: reference, topic: topic });
    return entry;
  }

  function always(applicability) {
    return function () { return true; };
  }

  function normalizePlanet(value) {
    if (value && typeof value === 'object') value = value.lord || value.planet || value.name;
    if (typeof value !== 'string') return null;
    var candidate = value.trim().toLowerCase();
    for (var i = 0; i < PLANETS.length; i++) {
      if (PLANETS[i].toLowerCase() === candidate) return PLANETS[i];
    }
    if (candidate === 'surya') return 'Sun';
    if (candidate === 'chandra') return 'Moon';
    if (candidate === 'kuja' || candidate === 'mangal') return 'Mars';
    if (candidate === 'budha') return 'Mercury';
    if (candidate === 'guru' || candidate === 'brihaspati') return 'Jupiter';
    if (candidate === 'shukra') return 'Venus';
    if (candidate === 'shani') return 'Saturn';
    if (candidate === 'north node') return 'Rahu';
    if (candidate === 'south node') return 'Ketu';
    return null;
  }

  function signNumber(value) {
    if (typeof value === 'number' && isFinite(value)) {
      return ((Math.trunc(value) % 12) + 12) % 12;
    }
    if (typeof value !== 'string') return null;
    var cleaned = value.trim().replace(/[\s_-]+/g, '').toLowerCase();
    var alias = SIGN_ALIASES[cleaned];
    var sign = alias || SIGNS.filter(function (name) {
      return name.toLowerCase() === cleaned;
    })[0];
    return sign ? SIGNS.indexOf(sign) : null;
  }

  function indexForSign(sign, signIndex, oneBased) {
    var fromName = signNumber(sign);
    if (fromName !== null) return fromName;
    if (typeof signIndex !== 'number' || !isFinite(signIndex)) return null;
    var value = Math.trunc(signIndex);
    if (oneBased || value === 12) value -= 1;
    if (value < 0 || value > 11) return null;
    return value;
  }

  function getAscendant(chart) {
    if (!chart || !chart.ascendant) return null;
    var asc = chart.ascendant;
    var index = indexForSign(asc.sign, asc.signIndex, asc.signIndexBase === 1 || chart.signIndexBase === 1);
    return index === null ? null : { signIndex: index, sign: SIGNS[index] };
  }

  function getPlanetData(chart) {
    var result = {};
    var source = chart && chart.planets;
    if (!source || typeof source !== 'object') return result;
    Object.keys(source).forEach(function (key) {
      var planet = normalizePlanet(key);
      var raw = source[key];
      if (!planet || !raw || typeof raw !== 'object') return;
      var signIndex = indexForSign(raw.sign, raw.signIndex, raw.signIndexBase === 1 || (chart && chart.signIndexBase === 1));
      var house = typeof raw.house === 'number' && raw.house >= 1 && raw.house <= 12
        ? Math.trunc(raw.house)
        : null;
      result[planet] = { signIndex: signIndex, house: house };
    });
    return result;
  }

  function completeChart(chart) {
    var asc = getAscendant(chart);
    var planets = getPlanetData(chart);
    if (asc) {
      Object.keys(planets).forEach(function (planet) {
        if (planets[planet].house === null && planets[planet].signIndex !== null) {
          planets[planet].house = ((planets[planet].signIndex - asc.signIndex + 12) % 12) + 1;
        } else if (planets[planet].signIndex === null && planets[planet].house !== null) {
          planets[planet].signIndex = (asc.signIndex + planets[planet].house - 1) % 12;
        }
      });
    }
    return { ascendant: asc, planets: planets };
  }

  function houseLords(chartInfo) {
    var result = {};
    if (!chartInfo.ascendant) return result;
    for (var house = 1; house <= 12; house++) {
      var sign = (chartInfo.ascendant.signIndex + house - 1) % 12;
      var lord = SIGN_RULERS[sign];
      if (!result[lord]) result[lord] = [];
      result[lord].push(house);
    }
    return result;
  }

  function positionsShareSign(chartInfo, first, second) {
    var a = chartInfo.planets[first];
    var b = chartInfo.planets[second];
    return !!(a && b && a.signIndex !== null && a.signIndex === b.signIndex);
  }

  function aspectDistance(planet, distance) {
    if (distance === 7) return true;
    if (planet === 'Mars') return distance === 4 || distance === 8;
    if (planet === 'Jupiter') return distance === 5 || distance === 9;
    if (planet === 'Saturn') return distance === 3 || distance === 10;
    return false;
  }

  function aspects(first, second, chartInfo) {
    var a = chartInfo.planets[first];
    var b = chartInfo.planets[second];
    if (!a || !b || a.house === null || b.house === null) return false;
    var distance = ((b.house - a.house + 12) % 12) + 1;
    return aspectDistance(first, distance);
  }

  function isRelated(first, second, chartInfo, lords) {
    if (!chartInfo.planets[first] || !chartInfo.planets[second]) return false;
    var a = chartInfo.planets[first];
    var b = chartInfo.planets[second];
    if (positionsShareSign(chartInfo, first, second)) return true;
    if (a.house !== null && b.house !== null && a.house === b.house) return true;
    if (a.signIndex !== null && b.signIndex !== null &&
        SIGN_RULERS[a.signIndex] === second && SIGN_RULERS[b.signIndex] === first) return true;
    if (aspects(first, second, chartInfo) || aspects(second, first, chartInfo)) return true;
    if (a.house !== null && b.house !== null) {
      var houseDistance = (b.house - a.house + 12) % 12;
      if ([3, 4, 6, 8, 9].indexOf(houseDistance) !== -1) return true;
    }
    if (a.signIndex !== null && SIGN_RULERS[a.signIndex] === second && aspects(second, first, chartInfo)) return true;
    if (b.signIndex !== null && SIGN_RULERS[b.signIndex] === first && aspects(first, second, chartInfo)) return true;
    return false;
  }

  function dashaData(chart) {
    var data = chart && chart.dashaInfo;
    if (!data || typeof data !== 'object') return null;
    var dasha = normalizePlanet(data.dasha || data.mahadasha || data.mahaDasha || data.dasa ||
      data.dasaLord || data.mahadashaLord || data.currentDasha);
    var bhukti = normalizePlanet(data.bhukti || data.antardasha || data.antarDasha ||
      data.bhuktiLord || data.antarLord || data.antardashaLord || data.currentBhukti);
    return dasha && bhukti ? { dasha: dasha, bhukti: bhukti } : null;
  }

  function rolesFor(planet, lords) {
    var houses = lords[planet] || [];
    var trine = houses.some(function (house) { return [1, 5, 9].indexOf(house) !== -1; });
    var kendra = houses.some(function (house) { return [1, 4, 7, 10].indexOf(house) !== -1; });
    var difficult = houses.some(function (house) { return [3, 6, 8, 11].indexOf(house) !== -1; });
    var neutral = houses.some(function (house) { return [2, 12].indexOf(house) !== -1; });
    return { houses: houses, trine: trine, kendra: kendra, difficult: difficult, neutral: neutral, yoga: trine && kendra };
  }

  function nodeYogaApplies(node, chartInfo, lords) {
    var nodeInfo = chartInfo.planets[node];
    if (!nodeInfo || nodeInfo.house === null || ![1, 4, 5, 7, 9, 10].includes(nodeInfo.house)) return false;
    var kendraHouse = [1, 4, 7, 10].indexOf(nodeInfo.house) !== -1;
    return PLANETS.slice(0, 7).some(function (other) {
      if (other === node || !chartInfo.planets[other] || !positionsShareSign(chartInfo, node, other)) return false;
      var role = rolesFor(other, lords);
      return kendraHouse ? role.trine : role.kendra;
    });
  }

  function addMethod(chapter, reference, topic, paraphrase, limitation) {
    add(chapter, reference, topic, { scope: 'source-wide framework' }, paraphrase, limitation, 'method', always());
  }

  addMethod(1, 'Ch. 1, sloka 1', 'Invocation and source framing',
    'The opening is a devotional invocation and does not state a chart rule.',
    'Included to represent the opening section; it is not interpreted as a prediction.');
  addMethod(1, 'Ch. 1, slokas 2–3', 'Purpose and Dasa scope',
    'The work presents Parashari principles for Nakshatra-based timing and specifies Vimshottari Dasa for the rules that follow.',
    'The extract distinguishes this system from other Dasa systems; this module does not calculate periods.');
  addMethod(1, 'Ch. 1, sloka 4', 'General chart knowledge',
    'The commentary assumes that signs, houses, planetary ownership, aspects, and chart strength are understood from broader Parashari practice.',
    'This module implements only the chart details it can derive from the supplied signs and houses.');
  addMethod(1, 'Ch. 1, sloka 5', 'Full planetary aspects',
    'All planets cast a 7th-house aspect; Mars, Jupiter, and Saturn also receive the special aspects described in the extract.',
    'Only these full aspects are used for relationship checks; partial aspects and degrees are not modeled.');
  addMethod(1, 'Ch. 1, sloka 6', 'Trikona and Trishadaya lordships',
    'The source treats Trikona lords as auspicious and lords of the 3rd, 6th, and 11th as inauspicious for Dasa interpretation.',
    'The text contains qualifications and commentator differences; lordship alone does not establish a guaranteed outcome.');
  addMethod(1, 'Ch. 1, sloka 7', 'Kendra lordship',
    'Kendra ownership tends to neutralize natural benefic or malefic character; the 1st house also participates in the Trikona scheme.',
    'Functional character depends on the ascendant and other house ownerships.');
  addMethod(1, 'Ch. 1, sloka 8', '2nd- and 12th-house lords',
    'The text treats these lords as contextual and says to judge their results through associations and the house/sign context.',
    'This is a qualitative rule; no specific result is inferred without relevant chart placements.');
  addMethod(1, 'Ch. 1, section: numerical evaluation of house lords',
    'Illustrative lordship scoring',
    'The commentary presents a point-based method that weighs selected Kendra and Trikona lordships against Trishadaya and 8th-house lordships.',
    'The source labels this a rough method and notes that placement and aspects are not included; this module does not calculate the score.');
  addMethod(1, 'Ch. 1, sloka 9', '8th-house lordship',
    'The source gives the 8th-house lord a distinct adverse classification, while its commentary records qualifications.',
    'No lifespan, mortality, or personal safety inference is made from this classification.');
  addMethod(1, 'Ch. 1, slokas 10–11', 'Kendradhipatya and luminaries',
    'The discussion qualifies how natural benefics owning Kendras behave and treats the Sun and Moon differently in the 8th-lord discussion.',
    'The source notes interpretive differences; this module does not turn these rules into health or lifespan claims.');
  addMethod(1, 'Ch. 1, sloka 12', 'Yogakaraka by house ownership',
    'A planet owning both a Kendra and a Trikona is treated as a Yogakaraka; a Kendra lord alone does not gain that status.',
    'The same planet may own difficult houses too, so strength and all lordships remain relevant.');
  addMethod(1, 'Ch. 1, sloka 13', 'Rahu and Ketu as signifiers',
    'The nodes are interpreted through the house they occupy and planets associated with them rather than independent sign ownership.',
    'Node results are conditional on chart placement and association; no deterministic outcome is implied.');

  addMethod(2, 'Ch. 2, sloka 14', 'Kendra-Trikona relationship',
    'The source defines a Yoga through a relationship between Kendra and Trikona lords and gives greater weight to an unblemished combination.',
    'The source describes several relationship types; this module uses sign/house placement, exchange, full aspect, and angular/trinal relation when data permits.');
  addMethod(2, 'Ch. 2, sloka 15', 'Blemished lords in relationship',
    'The text allows related Kendra and Trikona lords to retain some Yoga potential despite blemishes, while reducing the expected strength.',
    'Blemishes include additional difficult lordships and planetary weakness; dignity and divisional strength are not fully represented here.');
  addMethod(2, 'Ch. 2, sloka 16', 'Dharma-Karma lord combinations',
    'The 9th- and 10th-lord exchange is described as strongest, with co-placement and a dispositor aspect forming qualified alternatives.',
    'Exact verse-based citation is available; finer strength grades require conditions and aspects beyond the supplied data.');
  addMethod(2, 'Ch. 2, section: Saturn and Rajayoga',
    'Saturn as a context-dependent Kendra/Trikona lord',
    'The commentary emphasizes that Saturn’s functional role changes with the ascendant and the houses it owns.',
    'The discussion includes chart examples and does not support a universal Saturn result.');
  addMethod(2, 'Ch. 2, section: Rajayoga par excellence',
    'Strong Kendra-Trikona combinations',
    'The text gives special emphasis to a planet owning both a Kendra and Trikona and to its relation with another Trikona lord.',
    'Traditional status language is paraphrased as potential, not a promise of rank or wealth.');
  addMethod(2, 'Ch. 2, sloka 18', 'Yogakaraka Dasa periods',
    'The source associates related Yogakaraka Dasa/Bhukti periods with stronger traditional Yoga indications, and allows weaker effects in some intervening auspicious periods.',
    'A Dasa and Bhukti must be supplied before this timing rule can be considered.');
  addMethod(2, 'Ch. 2, sloka 19', 'Related inauspicious lord',
    'A relationship to a Yogakaraka can modify how the text interprets an otherwise inauspicious lord during its period.',
    'The commentary qualifies the result by strength and relationship; this is not a categorical forecast.');
  addMethod(2, 'Ch. 2, sloka 20', 'Single-planet Yogakaraka',
    'The text treats a planet owning both a Kendra and Trikona as a Yogakaraka and gives added emphasis when it relates to another Trikona lord.',
    'The applicable planet must be derived from the particular ascendant.');
  addMethod(2, 'Ch. 2, sloka 21', 'Node Yogakaraka conditions',
    'Rahu or Ketu may acquire Yoga significance through a Kendra/Trikona placement and association with the complementary house lord.',
    'Requires node house and association data; node ownership is not assigned.');
  addMethod(2, 'Ch. 2, sloka 22', 'Limits on Yoga combinations',
    'The text cautions that certain combinations involving difficult house lordships do not yield the strongest Yoga results.',
    'The commentary discusses variant readings and qualifications; this module avoids treating a single combination as conclusive.');

  add(3, 'Ch. 3, sloka 23, section-level scope', 'Traditional Maraka-house discussion',
    { scope: 'chapter represented for completeness; not applied to individuals' },
    'The extract introduces traditional categories concerning longevity and Maraka houses.',
    'Personal death, lifespan, and mortality predictions are deliberately excluded; no chart-specific rules from this section are returned.',
    'scope-note', always());
  add(3, 'Ch. 3, sloka 24, section-level scope', 'Traditional Maraka-planet discussion',
    { scope: 'chapter represented for completeness; not applied to individuals' },
    'The extract extends its traditional discussion from Maraka houses to planetary categories.',
    'Personal death, lifespan, and mortality predictions are deliberately excluded.',
    'scope-note', always());
  add(3, 'Ch. 3, section: Yogas extending Longevity', 'Traditional longevity-extension combinations',
    { scope: 'chapter represented for completeness; not applied to individuals' },
    'The source lists combinations it traditionally associates with longevity.',
    'No personal lifespan or death inference is made or implemented.',
    'scope-note', always());
  add(3, 'Ch. 3, section: Yogas depleting Longevity', 'Traditional longevity-depletion combinations',
    { scope: 'chapter represented for completeness; not applied to individuals' },
    'The source lists combinations it traditionally associates with reduced longevity.',
    'No personal lifespan or death inference is made or implemented.',
    'scope-note', always());
  add(3, 'Ch. 3, slokas 26–27, section-level scope', 'Additional traditional Maraka categories',
    { scope: 'chapter represented for completeness; not applied to individuals' },
    'The section extends the text’s traditional timing categories for Maraka-related material.',
    'Maraka timing and personal mortality predictions are excluded.',
    'scope-note', always());
  add(3, 'Ch. 3, sloka 28, section-level scope', 'Saturn in the longevity chapter',
    { scope: 'chapter represented for completeness; not applied to individuals' },
    'The extract gives a separate discussion of Saturn within its traditional longevity material.',
    'No Saturn-based death or lifespan prediction is provided.',
    'scope-note', always());

  function dashaMatcher(test) {
    return function (chart) {
      var periods = dashaData(chart);
      if (!periods) return false;
      var chartInfo = completeChart(chart);
      if (!chartInfo.ascendant || !chartInfo.planets[periods.dasha] || !chartInfo.planets[periods.bhukti]) return false;
      var lords = houseLords(chartInfo);
      return test(periods, chartInfo, lords);
    };
  }
  function dashaEntry(reference, topic, paraphrase, test, limitation) {
    add(4, reference, topic, { requires: ['chart.ascendant', 'chart.planets', 'chart.dashaInfo.dasha', 'chart.dashaInfo.bhukti'] },
      paraphrase, limitation || 'Traditional Dasa interpretation; returned only when both current period lords are supplied. Not a certainty or substitute for full chart judgment.',
      'period-indication', dashaMatcher(test));
  }

  dashaEntry('Ch. 4, sloka 29', 'Dasa lord in its own Bhukti',
    'The extract says that a planet’s own Bhukti does not necessarily express the full results attributed to its Dasa.',
    function (periods) { return periods.dasha === periods.bhukti; });
  dashaEntry('Ch. 4, sloka 30', 'Related or like-character Bhukti',
    'The text uses the relationship and functional character of the Bhukti lord to qualify how a Dasa lord’s themes may manifest.',
    function (periods, info, lords) {
      return isRelated(periods.dasha, periods.bhukti, info, lords) ||
        rolesFor(periods.dasha, lords).yoga === rolesFor(periods.bhukti, lords).yoga;
    });
  dashaEntry('Ch. 4, sloka 31', 'Unrelated or contrasting Bhukti',
    'The extract distinguishes related, contrasting, and neutral Bhukti lords; it describes mixed or reduced indications where their roles differ.',
    function (periods, info, lords) {
      return !isRelated(periods.dasha, periods.bhukti, info, lords);
    });
  dashaEntry('Ch. 4, sloka 32', 'Kendra-Trikona Dasa/Bhukti relation',
    'A supplied period pair involving related Kendra and Trikona lords matches the text’s traditional Yoga-timing condition.',
    function (periods, info, lords) {
      var a = rolesFor(periods.dasha, lords);
      var b = rolesFor(periods.bhukti, lords);
      return isRelated(periods.dasha, periods.bhukti, info, lords) &&
        ((a.kendra && b.trine) || (a.trine && b.kendra));
    });
  dashaEntry('Ch. 4, slokas 33–34', 'Yogakaraka with another period lord',
    'The text differentiates related and unrelated auspicious Bhuktis within a Yogakaraka Dasa and treats their traditional indication as varying in strength.',
    function (periods, info, lords) {
      return rolesFor(periods.dasha, lords).yoga &&
        (rolesFor(periods.bhukti, lords).yoga || rolesFor(periods.bhukti, lords).trine);
    });
  dashaEntry('Ch. 4, sloka 35', 'Auspicious Dasa with Yogakaraka Bhukti',
    'The source separately considers the Bhukti of a Yogakaraka during an auspicious planet’s Dasa.',
    function (periods, info, lords) {
      return rolesFor(periods.dasha, lords).trine && rolesFor(periods.bhukti, lords).yoga;
    });
  dashaEntry('Ch. 4, sloka 36', 'Rahu/Ketu period conditions',
    'The extract interprets node periods through their occupied house and associated Bhukti lord when the required placements are present.',
    function (periods, info, lords) {
      var dashaNode = periods.dasha === 'Rahu' || periods.dasha === 'Ketu';
      var bhuktiNode = periods.bhukti === 'Rahu' || periods.bhukti === 'Ketu';
      return (dashaNode && info.planets[periods.dasha] && info.planets[periods.dasha].house !== null) ||
        (bhuktiNode && info.planets[periods.bhukti] && info.planets[periods.bhukti].house !== null);
    });
  dashaEntry('Ch. 4, slokas 37–38', 'Inauspicious Dasa and Bhukti interaction',
    'The text classifies combinations of an inauspicious Dasa lord and related or unrelated Bhukti lords as mixed or less favorable in its traditional framework.',
    function (periods, info, lords) {
      var role = rolesFor(periods.dasha, lords);
      return role.difficult && !role.yoga;
    });
  add(4, 'Ch. 4, sloka 39, section-level scope', 'Maraka Dasa rules',
    { scope: 'section represented for completeness; no personal application' },
    'The source contains a separate section about Maraka Dasa/Bhukti combinations.',
    'Death and mortality predictions are excluded, so these rules are not applied to a chart.',
    'scope-note', always());
  dashaEntry('Ch. 4, sloka 40', 'Saturn-Venus cross-period rule',
    'The extract gives Saturn and Venus a special cross-period treatment in which each may indicate themes attributed to the other.',
    function (periods) {
      return (periods.dasha === 'Saturn' && periods.bhukti === 'Venus') ||
        (periods.dasha === 'Venus' && periods.bhukti === 'Saturn');
    });
  dashaEntry('Ch. 4, slokas 41–42', 'Specific Lagna/10th or 9th/10th Yoga',
    'The text identifies exchanges between the Lagna and 10th lords, or between the 9th and 10th lords, as especially emphasized combinations.',
    function (periods, info, lords) {
      var a = periods.dasha;
      var b = periods.bhukti;
      var aHouses = lords[a] || [];
      var bHouses = lords[b] || [];
      var firstPosition = info.planets[a] && info.planets[a].house;
      var secondPosition = info.planets[b] && info.planets[b].house;
      return (aHouses.indexOf(1) !== -1 && bHouses.indexOf(10) !== -1 &&
          firstPosition === 1 && secondPosition === 10) ||
        (bHouses.indexOf(1) !== -1 && aHouses.indexOf(10) !== -1 &&
          secondPosition === 1 && firstPosition === 10) ||
        (aHouses.indexOf(9) !== -1 && bHouses.indexOf(10) !== -1 &&
          firstPosition === 9 && secondPosition === 10) ||
        (bHouses.indexOf(9) !== -1 && aHouses.indexOf(10) !== -1 &&
          secondPosition === 9 && firstPosition === 10);
    });

  var ASCENDANT_NOTES = {
    Aries: {
      yoga: 'The section highlights the Sun and Jupiter as auspicious; it discusses Sun-Saturn and Mars-Jupiter combinations, while qualifying the Saturn-Jupiter pairing.',
      limitation: 'The text records variant wording and qualifications for Moon and Venus; these are not resolved into categorical personal claims.'
    },
    Taurus: {
      yoga: 'The section identifies Saturn as the ascendant’s single-planet Yogakaraka and emphasizes Saturn with Mercury; it treats Mercury as auspicious.',
      limitation: 'The source records differing readings for the Sun and differing degrees of blemish among other lords.'
    },
    Gemini: {
      yoga: 'The section names Venus as auspicious and highlights Mercury-Venus; it also discusses Mercury-Saturn with qualifications.',
      limitation: 'Several versions differ on which planets are inauspicious, including the Moon/Jupiter reading; the module preserves that uncertainty.'
    },
    Cancer: {
      yoga: 'The section names Mars as Yogakaraka and emphasizes combinations of Mars with the Moon or Jupiter.',
      limitation: 'The text provides alternate readings for Jupiter and other planets; only the repeated Mars-Yogakaraka emphasis is summarized.'
    },
    Leo: {
      yoga: 'The section emphasizes Mars as a Kendra-Trikona Yogakaraka and highlights Sun-Mars and Mars-Jupiter combinations.',
      limitation: 'The source contains alternate readings about Jupiter, Venus, and Saturn; results depend on placement and other lordships.'
    },
    Virgo: {
      yoga: 'The section emphasizes Mercury and Venus together, and identifies Venus as a leading Yoga factor in the commentary.',
      limitation: 'The extract explicitly discusses variant readings about the Sun, Mercury, and Saturn.'
    },
    Libra: {
      yoga: 'The section identifies Saturn as Yogakaraka and highlights Saturn-Mercury and Moon-Mercury combinations.',
      limitation: 'The source has variant readings and qualifications for Venus and the Moon; a section-level citation is used.'
    },
    Scorpio: {
      yoga: 'The section emphasizes the Moon with the Sun in a 9th/10th relationship and gives the Moon a central auspicious role.',
      limitation: 'The extract records variant readings for Mars and Saturn; no single disputed reading is treated as settled.'
    },
    Sagittarius: {
      yoga: 'The section highlights the Sun-Mercury 9th/10th combination and describes Jupiter as auspicious through Lagna lordship.',
      limitation: 'The source notes variant readings and disagreement about Saturn; its statements about death are excluded.'
    },
    Capricorn: {
      yoga: 'The section names Venus as Yogakaraka and emphasizes Venus-Mercury; Saturn’s Lagna lordship is also noted.',
      limitation: 'The commentary qualifies the strength of combinations by house placement and other lordships.'
    },
    Aquarius: {
      yoga: 'The section identifies Venus as Yogakaraka and highlights Venus-Mars, with additional combinations qualified by placement.',
      limitation: 'The source mentions an alternate reading concerning Mercury; section-level citation avoids overstating certainty.'
    },
    Pisces: {
      yoga: 'The section describes Jupiter as Lagna and 10th lord and highlights its relationship with Mars or the Moon.',
      limitation: 'The source contains variant readings and Maraka language; no death or lifespan rules are used.'
    }
  };

  SIGNS.forEach(function (sign, signIndex) {
    var note = ASCENDANT_NOTES[sign];
    add(5, 'Ch. 5, section: ' + sign + ' Lagna', sign + ' ascendant-specific lordship and Yoga themes',
      { ascendant: sign },
      note.yoga + ' Functional house ownership should be checked sign by sign, rather than inferred from a planet’s natural benefic or malefic label.',
      note.limitation + ' The source is a traditional interpretive text, not an empirical prediction system.',
      'ascendant-specific', function (chart) {
        var asc = getAscendant(chart);
        return !!asc && asc.signIndex === signIndex;
      });
  });

  addMethod(6, 'Ch. 6, sloka 75', 'Periods as a timing condition',
    'The text says that a combination’s traditional indications depend in part on whether its planetary period operates.',
    'A current Dasa/Bhukti is needed for personalized timing; this module does not calculate one.');
  addMethod(6, 'Ch. 6, slokas 76–77', 'Strength, association, and mixed results',
    'The closing discussion treats strength, friendly and difficult associations, and angular/trinal placement as factors that can qualify results.',
    'The required strength and dignity calculations are not included in the chart input described here.');
  addMethod(6, 'Ch. 6, sloka 78', 'Yogas without an operating period',
    'The extract reiterates that an otherwise notable combination may not be prominent when its periods are not active.',
    'This timing principle is not applied unless the chart supplies the required Dasa information.');
  addMethod(6, 'Ch. 6, sloka 79', 'Limits of prediction',
    'The closing verse frames astrological readings as indications rather than exact, exhaustive event descriptions.',
    'This module follows that limitation and does not make deterministic or day-by-day claims.');
  addMethod(6, 'Ch. 6, sloka 80, section-level citation', 'Work attribution and closing',
    'The final section attributes Jataka Chandrika to Venkatesha and closes the work devotionally.',
    'Attribution is included as source context, not as a chart rule.');

  addMethod('Appendix', 'Appendix, section: Vimshottari Dasa framework',
    'Nakshatra sequence and Dasa cycle',
    'The appendix describes the 27-Nakshatra sequence, the Vimshottari lord order, and the 120-year cycle.',
    'The extract’s tables contain transcription and layout defects; no Dasa dates are calculated here.');
  addMethod('Appendix', 'Appendix, section: Dasa at birth',
    'Birth Dasa from the Moon’s Nakshatra',
    'The appendix identifies the Moon’s birth Nakshatra lord as the starting Dasa lord.',
    'The chart API does not require Moon longitude or Nakshatra, so this module does not derive a birth Dasa.');
  addMethod('Appendix', 'Appendix, section: Dasa balance',
    'Proportional Dasa balance',
    'The text describes calculating the remaining birth-period balance from the Moon’s remaining Nakshatra arc.',
    'Moon longitude and calculation conventions are not supplied by the requested input shape.');
  addMethod('Appendix', 'Appendix, section: proportional parts',
    'Tabulated Dasa-balance increments',
    'The extract includes proportional-part tables intended to adjust the remaining period for the Moon’s longitude.',
    'The table layout is damaged in the extract and is not used for calculations.');
  addMethod('Appendix', 'Appendix, section: Bhukti periods',
    'Proportional Bhukti periods',
    'The appendix gives a proportional method for deriving a Bhukti length from the Dasa and Bhukti lords’ period lengths.',
    'This module neither calculates nor validates period dates.');
  addMethod('Appendix', 'Appendix, section: Vimshottari Dasa and Antardasa',
    'Dasa and Antardasa sequences',
    'The supplement shows the order of major and sub-periods and worked examples for selected planets.',
    'The extract’s tables contain transcription and layout defects; dates are not generated here.');
  addMethod('Appendix', 'Appendix, section: coming Dasa and Bhukti tables',
    'Period tables and examples',
    'The text provides sample period tables, including examples for Moon and Ketu Bhuktis.',
    'Tables are transcription-sensitive and are not used to invent missing Dasa/Bhukti data.');
  addMethod('Appendix', 'Appendix, section: other calculation method',
    'Alternative period arithmetic',
    'The appendix records an additional arithmetic approach for period subdivision.',
    'The module does not choose between calculation conventions.');
  addMethod('Appendix', 'Appendix, section: Sookshama',
    'Finer Dasa subdivisions',
    'The supplement briefly describes Pratyantara and Sookshama calculations beyond the primary Dasa/Bhukti discussion.',
    'These finer periods are not derived from the requested chart input.');
  addMethod('Appendix', 'Appendix, technical index',
    'Technical terminology',
    'The extract ends with an index of terms used in the treatise.',
    'Index entries are not treated as independent predictive rules.');

  function relationEntries(chartInfo, lords) {
    var pairs = [];
    PLANETS.slice(0, 7).forEach(function (first, index) {
      PLANETS.slice(index + 1, 7).forEach(function (second) {
        var firstRole = rolesFor(first, lords);
        var secondRole = rolesFor(second, lords);
        if ((firstRole.kendra && secondRole.trine) || (firstRole.trine && secondRole.kendra)) {
          if (isRelated(first, second, chartInfo, lords)) pairs.push([first, second]);
        }

      });
    });
    return pairs;
  }

  function functionalLordshipSummary(lords) {
    return PLANETS.slice(0, 7).map(function (planet) {
      var role = rolesFor(planet, lords);
      var classification;
      if (role.yoga) classification = 'Kendra-Trikona Yogakaraka candidate';
      else if (role.trine && role.difficult) classification = 'Trikona lord with a difficult co-lordship';
      else if (role.trine) classification = 'Trikona lord (traditionally auspicious)';
      else if (role.difficult) classification = 'Trishadaya/8th lord (traditionally adverse or blemished)';
      else if (role.kendra) classification = 'Kendra lord (traditionally neutral absent other rules)';
      else classification = '2nd/12th lord or no special category in this summary';
      return planet + ' owns house' + (role.houses.length === 1 ? ' ' : 's ') +
        (role.houses.length ? role.houses.join('/') : '—') + ': ' + classification;
    }).join('; ');
  }

  function getPredictions(chart) {
    chart = chart && typeof chart === 'object' ? chart : {};
    var info = completeChart(chart);
    var lords = houseLords(info);
    var matched = [];

    entries.forEach(function (entry, index) {
      if (!matchers[index] || matchers[index](chart, info, lords)) {
        matched.push(Object.assign({}, entry, {
          applicability: Object.assign({}, entry.applicability)
        }));
      }
    });

    if (info.ascendant) {
      matched.push({
        chapter: 1,
        chapterTitle: CHAPTER_BY_NUMBER[1].title,
        reference: 'Ch. 1, sections: house lordships; Ch. 5, section: ' + info.ascendant.sign + ' Lagna',
        topic: 'Functional lordship profile',
        applicability: { ascendant: info.ascendant.sign },
        paraphrase: functionalLordshipSummary(lords),
        limitation: 'Derived from classical sign rulers and the extract’s broad house categories only. Additional co-lordships, natural-planet qualifications, dignity, strength, and source variants can change the reading.',
        type: 'chart-condition'
      });
      var pairs = relationEntries(info, lords);
      if (pairs.length) {
        matched.push({
          chapter: 2,
          chapterTitle: CHAPTER_BY_NUMBER[2].title,
          reference: 'Ch. 2, slokas 14–15',
          topic: 'Detected Kendra-Trikona lord relationship',
          applicability: { ascendant: info.ascendant.sign, condition: 'A Kendra lord and Trikona lord are related in the supplied chart.' },
          paraphrase: 'The source treats this kind of relationship as a traditional Yoga indication. Detected pair(s): ' +
            pairs.map(function (pair) { return pair.join('–'); }).join(', ') + '.',
          limitation: 'This is a rule-based chart match, not a guaranteed event; dignity, strength, additional lordships, and divisional factors are not fully assessed.',
          type: 'chart-condition'
        });
      }
      ['Rahu', 'Ketu'].forEach(function (node) {
        if (nodeYogaApplies(node, info, lords)) {
          matched.push({
            chapter: 2,
            chapterTitle: CHAPTER_BY_NUMBER[2].title,
            reference: 'Ch. 2, sloka 21',
            topic: node + ' in a Kendra/Trikona with complementary lord',
            applicability: { ascendant: info.ascendant.sign, condition: node + ' placement and a co-located complementary house lord are present.' },
            paraphrase: 'The source allows this placement and association to function as a qualified Yoga indication through the node’s house and association.',
            limitation: 'Node interpretation is conditional and school-dependent; sign ownership, strength, and all other associations are not inferred.',
            type: 'chart-condition'
          });
        }
      });
    }
    return matched;
  }

  return {
    name: 'Laghu Parashari (Jataka Chandrika)',
    chapters: CHAPTERS,
    entries: entries,
    getPredictions: getPredictions
  };
});
