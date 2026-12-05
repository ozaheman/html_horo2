(function (global) {
  'use strict';

  var NAME = 'Phaladeepika Predictions';
  var SIGNS = [
    'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
  ];
  var PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  var ALL_PLANETS = PLANETS.concat(['Rahu', 'Ketu']);
  var HOUSE_THEMES = {
    1: 'identity and appearance',
    2: 'resources, speech and family',
    3: 'initiative, courage and siblings',
    4: 'home, property and contentment',
    5: 'learning, discernment and knowledge',
    6: 'duties, opposition and obstacles',
    7: 'partnerships and public dealings',
    8: 'change, vulnerability and impediments',
    9: 'teachers, beliefs and good fortune',
    10: 'work, standing and reputation',
    11: 'gains, community and aspirations',
    12: 'expenditure, rest and withdrawal'
  };
  var CHAPTERS = [
    ['Analysis of Signs', 1, 13],
    ['Planetary Characteristics', 14, 39],
    ['Divisions of a Horoscope', 40, 62],
    ['Planetary Strength', 63, 90],
    ['Career', 91, 97],
    ['Combinations and Placement of Planets', 98, 145],
    ['Raja Yoga', 146, 162],
    ['Effects of Planets in Houses', 163, 187],
    ['Rising Sign and Moon at Birth', 188, 197],
    ['The Seventh House', 198, 204],
    ['The Nativity of Women', 205, 211],
    ['Children', 212, 227],
    ['Longevity', 228, 241],
    ['Decision about Disease', 242, 260],
    ['House Analysis', 261, 281],
    ['Effects of the Twelve Houses', 282, 297],
    ['Niryana Prakarana', 298, 308],
    ['Two Planets Together', 309, 320],
    ['Major Periods', 321, 357],
    ['Minor Periods', 358, 415],
    ['Sub-periods within Minor Periods', 416, 447],
    ['Mixed Periods', 448, 503],
    ['Ashtakavarga', 504, 528],
    ['Ashtakavarga Interpretations', 529, 560],
    ['Gullika and Other Upagrahas', 561, 575],
    ['Effects of Transit', 576, 628],
    ['Renunciation Yogas', 629, 633],
    ['Conclusion', 634, 637]
  ];
  var CHAPTER_TITLES = {};
  var chapters = [];
  var entries = [];

  CHAPTERS.forEach(function (chapter, index) {
    var number = index + 1;
    CHAPTER_TITLES[number] = chapter[0];
    chapters.push({
      chapter: number,
      chapterTitle: chapter[0],
      reference: 'Ch. ' + number + ' (pp. ' + chapter[1] + '-' + chapter[2] + ')'
    });
  });

  function add(chapter, topic, applicability, paraphrase, limitation, type, match) {
    entries.push({
      chapter: chapter,
      chapterTitle: CHAPTER_TITLES[chapter],
      reference: chapters[chapter - 1].reference,
      topic: topic,
      applicability: applicability,
      paraphrase: paraphrase,
      limitation: limitation,
      type: type || 'method',
      match: match || { always: true }
    });
  }

  var GENERAL_LIMIT =
    'Traditional textual indication, not a certainty; the source calls for whole-chart judgment and relevant strength or context.';
  var INPUT_LIMIT =
    'The supplied chart omits details needed for a fuller judgment (such as house lords, aspects, dignity, divisional charts or timing); no outcome is inferred from this placement alone.';

  add(1, 'House topics and sign framework', { always: true },
    'The chapter sets out sign qualities and assigns house topics: identity; resources and speech; initiative; home; learning; duties and obstacles; partnerships; change and impediments; teachers and beliefs; work and standing; gains; and expenditure or withdrawal.',
    'Some traditional topics in the chapter concern health, lifespan, children or death and are intentionally not repeated here. This is a framework for interpretation, not a prediction.',
    'method');
  add(2, 'Planetary significations', { always: true },
    'The chapter treats each planet as a significator of particular matters and qualities; it instructs the reader to consider those significations alongside the houses.',
    'Planetary portfolios are interpretive conventions and do not by themselves establish a chart outcome.',
    'method');
  add(3, 'Divisional charts', { always: true },
    'The chapter describes multiple horoscope divisions and assigns different interpretive uses to them.',
    'The requested chart shape contains no divisional placements, so no divisional-chart result is matched.',
    'method');
  add(4, 'Strength assessment', { always: true },
    'The chapter discusses positional, directional, temporal, motion-related and other forms of planetary and house strength.',
    'Strength cannot be calculated from sign and house alone; degrees, time, aspects and other chart details are unavailable.',
    'method');
  add(5, 'Livelihood analysis', { always: true },
    'The chapter considers livelihood through planetary indications and the tenth-house context, including factors reckoned from the Ascendant, Moon and Sun.',
    INPUT_LIMIT,
    'method');
  add(6, 'Planetary combinations and yogas', { always: true },
    'The chapter describes named combinations, including the five Mahapurusha yogas and lunar yogas; it emphasizes that conjunction, angular placement and sign condition matter to particular definitions.',
    'Only the combinations whose required sign/house placements are present in the supplied chart are identified below; a yoga label is not a guaranteed result.',
    'method');
  add(7, 'Raja-yoga conditions', { always: true },
    'The chapter presents several configurations for elevated status and stresses that angular placement and planetary condition affect whether a combination operates.',
    'The text also qualifies outcomes by other chart factors and social context; no literal promise of rulership or status is made.',
    'method');
  add(8, 'Planets placed in houses', { always: true },
    'The chapter gives separate delineations for planets in the twelve houses.',
    INPUT_LIMIT,
    'method');
  add(9, 'Ascendant and natal Moon', { always: true },
    'The chapter considers the rising sign or natal Moon by sign and discusses how dignity, combustion, sign parity and related conditions alter interpretation.',
    'No sign-specific personal outcome is supplied here; this chart shape does not include all conditions discussed in the chapter.',
    'method');
  add(10, 'Partnership and seventh-house factors', { always: true },
    'The chapter examines the seventh house, its occupants and lord, and related factors in considering partnership and marriage.',
    'The house lord, aspects, dignity and period details are not fully represented in the input; no marriage event or timing is asserted.',
    'method');
  add(11, 'Source scope: gender-specific nativity material', { always: true },
    'The chapter is explicitly framed as a gender-specific nativity discussion. This module does not apply gendered judgments or reproduce its personal deterministic claims.',
    'A neutral chart input does not establish gender, and the chapter’s gendered moral and family claims are excluded.',
    'method');
  add(12, 'Source scope: children', { always: true },
    'The chapter discusses child-related configurations and timing; this module deliberately provides no personal claim about conception, pregnancy, children or their fate.',
    'The excluded subject matter is not inferred from the chart or from missing input.',
    'method');
  add(13, 'Source scope: longevity', { always: true },
    'The chapter addresses longevity classifications and related calculations; this module does not calculate or predict lifespan or death.',
    'No personal lifespan or death-related claim is provided.',
    'method');
  add(14, 'Source scope: disease', { always: true },
    'The chapter discusses disease and related outcomes; this module deliberately excludes health, illness and cause-of-death predictions.',
    'Astrological material is not a medical assessment.',
    'method');
  add(15, 'House strength and judgment', { always: true },
    'The chapter considers when a house is effective by weighing the house, its lord, occupants, significator and relationships, rather than treating one placement in isolation.',
    INPUT_LIMIT,
    'method');
  add(16, 'House-lord results', { always: true },
    'The chapter treats the twelve houses and discusses how the placement and condition of their lords relate to house matters.',
    'House-lord placement can be located only when the Ascendant sign and the relevant planet placement are supplied; full strength and aspect analysis is unavailable.',
    'method');
  add(17, 'Source scope: destruction and death timing', { always: true },
    'This chapter concerns destruction of houses and death timing. The module omits deterministic death and lifespan claims; no such timing is generated.',
    'No death-related prediction is provided.',
    'method');
  add(18, 'Conjunctions of two planets', { always: true },
    'The chapter provides pair-specific treatments of classical planets together and discusses additional modifying factors.',
    'A same-sign pair is only a candidate for the chapter’s conjunction discussion; degree-based closeness, aspects and the rest of the chart are not supplied.',
    'method');
  add(19, 'Major-period interpretation', { always: true },
    'The chapter explains Vimshottari major periods and discusses their interpretation through planetary indications and chart context.',
    'No period result or timing can be inferred unless relevant dasha information and the required chart context are supplied.',
    'method');
  add(20, 'Minor-period interpretation', { always: true },
    'The chapter considers minor periods in relation to the major-period lord, house significations, planetary condition and transit context.',
    'A dasha label alone would not establish an event; transit and chart-condition details are unavailable.',
    'method');
  add(21, 'Sub-period sequence', { always: true },
    'The chapter describes sub-period sequences nested within minor and major periods.',
    'Dates, balances and sub-period calculations are not made from the supplied chart fields.',
    'method');
  add(22, 'Mixed-period methods', { always: true },
    'The chapter surveys Kalachakra and other period systems, their calculation and interpretive use.',
    'The required birth-star and period-calculation data are not part of this input; no mixed-period result is inferred.',
    'method');
  add(23, 'Ashtakavarga method', { always: true },
    'The chapter describes Ashtakavarga construction and the interpretation of benefic-point totals in signs.',
    'No bindu totals or Ashtakavarga tables are supplied, so none are calculated or assumed.',
    'method');
  add(24, 'Ashtakavarga interpretation method', { always: true },
    'The chapter discusses interpreting Ashtakavarga points, including reduction procedures and their use in assessing periods or signs.',
    'The required point tables are unavailable; no favorable or unfavorable year is assigned.',
    'method');
  add(25, 'Upagraha calculations', { always: true },
    'The chapter describes calculating Gullika and other upagrahas and discussing their house placements.',
    'No upagraha positions are supplied or derived.',
    'method');
  add(26, 'Transit method', { always: true },
    'The chapter interprets transits from the natal Moon and discusses vedha and other transit considerations.',
    'The input has no current transit positions, transit dates or relevant nakshatra data, so no transit forecast is generated.',
    'method');
  add(27, 'Renunciation-yoga discussion', { always: true },
    'The chapter describes combinations related to renunciation and considers the relative strength of planets and other chart factors.',
    'Required strength, divisional and contextual inputs are absent; no life-path conclusion is inferred from a simple planet count.',
    'method');
  add(28, 'Scope of the conclusion', { always: true },
    'The concluding chapter recaps the subjects treated throughout the work.',
    'This source-level entry adds no independent chart prediction.',
    'method');

  function normalizeSign(value) {
    if (typeof value === 'number' && isFinite(value)) {
      return SIGNS[((Math.floor(value) % 12) + 12) % 12];
    }
    if (typeof value !== 'string') return null;
    var normalized = value.replace(/[\s_-]/g, '').toLowerCase();
    for (var i = 0; i < SIGNS.length; i++) {
      if (SIGNS[i].toLowerCase() === normalized) return SIGNS[i];
    }
    return null;
  }

  function signIndex(record) {
    if (!record) return null;
    if (typeof record.signIndex === 'number' && isFinite(record.signIndex)) {
      return ((Math.floor(record.signIndex) % 12) + 12) % 12;
    }
    var sign = normalizeSign(record.sign);
    return sign ? SIGNS.indexOf(sign) : null;
  }

  function normalizeChart(chart) {
    chart = chart && typeof chart === 'object' ? chart : {};
    var supplied = chart.planets && typeof chart.planets === 'object' ? chart.planets : {};
    var planets = {};
    Object.keys(supplied).forEach(function (key) {
      var canonical = ALL_PLANETS.filter(function (name) {
        return name.toLowerCase() === key.toLowerCase();
      })[0];
      if (!canonical || !supplied[key] || typeof supplied[key] !== 'object') return;
      planets[canonical] = supplied[key];
    });
    var ascendant = chart.ascendant && typeof chart.ascendant === 'object' ?
      chart.ascendant : {};
    var ascSign = normalizeSign(ascendant.sign);
    var ascIndex = typeof ascendant.signIndex === 'number' && isFinite(ascendant.signIndex) ?
      ((Math.floor(ascendant.signIndex) % 12) + 12) % 12 :
      (ascSign ? SIGNS.indexOf(ascSign) : null);
    if (ascIndex !== null && !ascSign) ascSign = SIGNS[ascIndex];
    return {
      planets: planets,
      ascendantSign: ascSign,
      ascendantIndex: ascIndex,
      dashaInfo: chart.dashaInfo
    };
  }

  function planetInSign(chart, planet, sign) {
    var record = chart.planets[planet];
    return !!record && normalizeSign(record.sign) === sign;
  }

  function planetInHouse(chart, planet, house) {
    var record = chart.planets[planet];
    return !!record && Number(record.house) === house;
  }

  function sameSign(chart, first, second) {
    var a = chart.planets[first];
    var b = chart.planets[second];
    var ai = signIndex(a);
    var bi = signIndex(b);
    if (ai !== null && bi !== null) return ai === bi;
    return !!a && !!b && normalizeSign(a.sign) !== null &&
      normalizeSign(a.sign) === normalizeSign(b.sign);
  }

  var OWN_SIGNS = {
    Sun: ['Leo'],
    Moon: ['Cancer'],
    Mars: ['Aries', 'Scorpio'],
    Mercury: ['Gemini', 'Virgo'],
    Jupiter: ['Sagittarius', 'Pisces'],
    Venus: ['Taurus', 'Libra'],
    Saturn: ['Capricorn', 'Aquarius']
  };
  var EXALTATION_SIGNS = {
    Sun: 'Aries',
    Moon: 'Taurus',
    Mars: 'Capricorn',
    Mercury: 'Virgo',
    Jupiter: 'Cancer',
    Venus: 'Pisces',
    Saturn: 'Libra'
  };
  var SIGN_LORDS = {
    Aries: 'Mars',
    Taurus: 'Venus',
    Gemini: 'Mercury',
    Cancer: 'Moon',
    Leo: 'Sun',
    Virgo: 'Mercury',
    Libra: 'Venus',
    Scorpio: 'Mars',
    Sagittarius: 'Jupiter',
    Capricorn: 'Saturn',
    Aquarius: 'Saturn',
    Pisces: 'Jupiter'
  };

  function isOwnOrExalted(planet, record) {
    var sign = normalizeSign(record && record.sign);
    if (!sign && record && typeof record.signIndex === 'number') {
      sign = SIGNS[((Math.floor(record.signIndex) % 12) + 12) % 12];
    }
    return !!sign && (OWN_SIGNS[planet].indexOf(sign) !== -1 ||
      EXALTATION_SIGNS[planet] === sign);
  }

  function angularHouse(house) {
    return [1, 4, 7, 10].indexOf(house) !== -1;
  }

  function moonYoga(chart, yoga) {
    var moonIndex = signIndex(chart.planets.Moon);
    if (moonIndex === null) return false;
    var second = false;
    var twelfth = false;
    PLANETS.forEach(function (planet) {
      if (planet === 'Sun' || planet === 'Moon') return;
      var index = signIndex(chart.planets[planet]);
      if (index === null) return;
      var relative = (index - moonIndex + 12) % 12;
      if (relative === 1) second = true;
      if (relative === 11) twelfth = true;
    });
    return yoga === 'Sunapha' ? second && !twelfth :
      yoga === 'Anapha' ? twelfth && !second :
      yoga === 'Durdhura' ? second && twelfth :
      yoga === 'Kemudruma' ? !second && !twelfth : false;
  }

  function houseLord(chart, house) {
    if (chart.ascendantIndex === null) return null;
    var sign = SIGNS[(chart.ascendantIndex + house - 1) % 12];
    return SIGN_LORDS[sign];
  }

  function hasDashaInfo(chart) {
    return !!chart.dashaInfo && typeof chart.dashaInfo === 'object' &&
      Object.keys(chart.dashaInfo).length > 0;
  }

  function matches(match, chart) {
    if (match.always) return true;
    if (match.houseOccupied) {
      return ALL_PLANETS.some(function (planet) {
        return planetInHouse(chart, planet, match.houseOccupied);
      });
    }
    if (match.planet && match.house) return planetInHouse(chart, match.planet, match.house);
    if (match.planet && match.sign) return planetInSign(chart, match.planet, match.sign);
    if (match.moonYoga) return moonYoga(chart, match.moonYoga);
    if (match.sameSignPair) return sameSign(chart, match.sameSignPair[0], match.sameSignPair[1]);
    if (match.rajaYogaAngularStrength) {
      return PLANETS.filter(function (planet) {
        var record = chart.planets[planet];
        return record && angularHouse(Number(record.house)) && isOwnOrExalted(planet, record);
      }).length >= 3;
    }
    if (match.houseLordOf) {
      var lord = houseLord(chart, match.houseLordOf);
      return !!lord && !!chart.planets[lord] &&
        Number(chart.planets[lord].house) >= 1 && Number(chart.planets[lord].house) <= 12;
    }
    if (match.dashaInfo) return hasDashaInfo(chart);
    return false;
  }

  var mahapurusha = [
    ['Mars', 'Ruchaka', ['Aries', 'Scorpio', 'Capricorn']],
    ['Mercury', 'Bhadra', ['Gemini', 'Virgo']],
    ['Jupiter', 'Hamsa', ['Cancer', 'Sagittarius', 'Pisces']],
    ['Venus', 'Malavya', ['Taurus', 'Libra', 'Pisces']],
    ['Saturn', 'Sasa', ['Libra', 'Capricorn', 'Aquarius']]
  ];
  mahapurusha.forEach(function (yoga) {
    add(6, yoga[1] + ' yoga', { planet: yoga[0], angularHouse: true, signs: yoga[2] },
      'The source names ' + yoga[1] + ' yoga when ' + yoga[0] +
      ' occupies an angle from the Ascendant in one of the specified signs.',
      'This identifies the source-defined configuration only; the source’s further effects require complete chart judgment.',
      'configuration', { planet: yoga[0], angularSignSet: yoga[2] });
  });

  [
    ['Sunapha', 'a classical planet in the second sign from the natal Moon, with none in the twelfth'],
    ['Anapha', 'a classical planet in the twelfth sign from the natal Moon, with none in the second'],
    ['Durdhura', 'classical planets in both the second and twelfth signs from the natal Moon'],
    ['Kemudruma', 'no qualifying classical planet in either the second or twelfth sign from the natal Moon']
  ].forEach(function (yoga) {
    add(6, yoga[0] + ' lunar yoga', { moonRelative: yoga[1] },
      'The source describes ' + yoga[0] + ' yoga when there is ' + yoga[1] + '.',
      yoga[0] === 'Kemudruma' ?
        'The source notes cancellation considerations, including a planet with the Moon or in an Ascendant angle; those and the full chart must be checked before interpreting the label.' :
        'This is a source-defined placement pattern, not a standalone prediction; other chart conditions may modify its interpretation.',
      'configuration', { moonYoga: yoga[0] });
  });

  add(7, 'Angular planets in own or exaltation signs', { minimumPlanets: 3, angular: true, dignity: 'own or exaltation' },
    'The chapter describes a status-yoga configuration when at least three planets occupy angular houses in their own or exaltation signs.',
    'The source qualifies its interpretation by chart context and planetary condition; this label does not promise a social rank or outcome.',
    'configuration', { rajaYogaAngularStrength: true });

  for (var house = 1; house <= 12; house++) {
    add(8, 'Planetary placement in house ' + house,
      { house: house, planetPresent: true },
      'The source gives house-specific delineations for planets in this house, whose topics include ' +
      HOUSE_THEMES[house] + '; assess the planet and house condition together.',
      INPUT_LIMIT,
      'method', { houseOccupied: house });
  }

  add(9, 'Natal sign context', { ascendantOrMoon: true },
    'The chapter describes the Ascendant or natal Moon by sign and treats dignity and other conditions as modifiers.',
    'This is a sign-level source topic, not a personalized sign-character forecast.',
    'method', { hasAscendantOrMoon: true });

  add(10, 'Seventh-house occupants', { house: 7, planetPresent: true },
    'The chapter treats planets in the seventh house as one factor in its partnership discussion.',
    'The chapter also requires the seventh lord and other conditions; no relationship event or timing is inferred.',
    'method', { houseOccupied: 7 });

  for (var bhava = 1; bhava <= 12; bhava++) {
    add(16, 'Placement of the lord of house ' + bhava,
      { houseLordOf: bhava, placement: 'known from supplied signs and houses' },
      'The Ascendant sign identifies the traditional lord of this house, and its supplied house placement can be located; the source discusses that placement as part of judging house matters.',
      INPUT_LIMIT,
      'method', { houseLordOf: bhava });
  }

  PLANETS.forEach(function (first, index) {
    for (var i = index + 1; i < PLANETS.length; i++) {
      var second = PLANETS[i];
      add(18, first + ' with ' + second, { planetsInSameSign: [first, second] },
        'The chapter gives a pair-specific discussion of ' + first + ' and ' + second +
        ' together; this chart shows the same-sign configuration.',
        'Same-sign placement does not establish degree-based conjunction or the final interpretation.',
        'method', { sameSignPair: [first, second] });
    }
  });

  [
    [19, 'Major period details', 'major-period sequence and planetary context'],
    [20, 'Major/minor period details', 'major and minor-period lords and their chart context'],
    [21, 'Nested sub-period details', 'sub-period sequence and its parent periods'],
    [22, 'Mixed-period details', 'birth-star and period-system calculations']
  ].forEach(function (item) {
    add(item[0], item[1], { dashaInfo: true },
      'Dasha information is present; the chapter’s ' + item[2] +
      ' may be considered with the full chart.',
      'The supplied dashaInfo format is unspecified, so this module does not interpret period names or calculate dates.',
      'method', { dashaInfo: true });
  });

  function getPredictions(chartData) {
    var chart = normalizeChart(chartData);
    var matched = entries.filter(function (entry) {
      if (entry.match.hasAscendantOrMoon) {
        return chart.ascendantSign !== null || !!chart.planets.Moon;
      }
      if (entry.match.angularSignSet) {
        var record = chart.planets[entry.match.planet];
        return !!record && angularHouse(Number(record.house)) &&
          entry.match.angularSignSet.indexOf(normalizeSign(record.sign) ||
            (signIndex(record) === null ? null : SIGNS[signIndex(record)])) !== -1;
      }
      return matches(entry.match, chart);
    }).map(function (entry) {
      return {
        chapter: entry.chapter,
        chapterTitle: entry.chapterTitle,
        reference: entry.reference,
        topic: entry.topic,
        applicability: entry.applicability,
        paraphrase: entry.paraphrase,
        limitation: entry.limitation,
        type: entry.type
      };
    });
    return matched;
  }

  var api = {
    name: NAME,
    chapters: chapters,
    entries: entries.map(function (entry) {
      return {
        chapter: entry.chapter,
        chapterTitle: entry.chapterTitle,
        reference: entry.reference,
        topic: entry.topic,
        applicability: entry.applicability,
        paraphrase: entry.paraphrase,
        limitation: entry.limitation,
        type: entry.type
      };
    }),
    getPredictions: getPredictions
  };

  global.PHALADEEPIKA_PREDICTIONS = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
