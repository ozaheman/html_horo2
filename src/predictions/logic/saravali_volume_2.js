(function (global) {
  'use strict';

  var SIGNS = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
  var PLANETS = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
  var LIMIT = 'Traditional descriptive astrology: not a diagnosis, promise, or deterministic forecast; assess the whole chart, strength, aspects, periods and corroborating indicators.';

  var CHAPTER_TITLES = {
    27:'Effects of Jupiter in Various Signs',
    28:'Effects of Venus in Various Signs',
    29:'Effects of Saturn in Various Signs',
    30:'Effects of Planets in Bhavas',
    31:'Two Planets in Angles',
    32:'Ninth House and Effects Thereof',
    33:'Tenth House and Effects Thereof',
    34:'Different Houses and Worldly Affairs',
    35:'Raja Yogas',
    36:'Planetary Rays',
    37:'Pancha Maha Purusha Yogas',
    38:'Effects of Natural Constituents and Primordial Compounds',
    39:'Obstruction to Raja Yogas',
    40:'Calculation of Longevity',
    41:'Moola Dasa',
    42:'Effects of Sub Periods',
    43:'Evil Effects of Dasa',
    44:'Antidotes for Evil Dasas',
    45:'Effects of Planetary Dignities',
    46:'Female Horoscopy',
    47:'Aphorisms of Death',
    48:'Lost Horoscopy',
    49:'Effects of Horas',
    50:'Effects of Decanates',
    51:'Effects of Navamsas',
    52:'Lost Horoscopy',
    53:'Ashtakavarga',
    54:'Effects of Ashtakavarga',
    55:'Manifold Births'
  };

  var chapters = [];
  var entries = [];

  function add(chapter, title, reference, topic, applicability, paraphrase, limitation, type, match) {
    entries.push({
      chapter: chapter,
      chapterTitle: title,
      reference: reference,
      topic: topic,
      applicability: applicability,
      paraphrase: paraphrase,
      limitation: limitation || LIMIT,
      type: type || 'prediction',
      match: match || { always: true }
    });
  }

  function signEntries(chapter, planet, paraphrases) {
    for (var i = 0; i < SIGNS.length; i++) {
      var refFrom = i * 2 + 1;
      add(chapter, CHAPTER_TITLES[chapter], 'Ch. ' + chapter + ', sloka ' + refFrom + '-' + (refFrom + 1),
        planet + ' in ' + SIGNS[i],
        planet + ' placed in ' + SIGNS[i],
        paraphrases[i],
        LIMIT,
        'sign-placement',
        { planet: planet, sign: SIGNS[i] });
    }
  }

  signEntries(27, 'Jupiter', [
    'Argumentative ability and a forceful professional style may accompany wealth, ornaments and strong but burdened relationships.',
    'A broad, learned, charitable and professionally capable disposition, with comfort and political or judicial skill.',
    'Affluence and eloquence may favor learning, poetry and service to elders.',
    'Scholarship, charity, strong family support and a distinguished public position may be emphasized.',
    'Strength, learning, royal or leadership contacts and notable public confidence may prevail.',
    'Education, refinement and material skill are emphasized, though worldly gains may vary.',
    'Learning, foreign contacts and success in commercial, dramatic or artistic fields may be prominent.',
    'Technical or scriptural expertise, large ambitions and difficult personal or health circumstances may coexist.',
    'Teaching, vows, travel, inherited wealth and service-oriented leadership are traditional themes.',
    'Grief, limited confidence and difficulties in professional or family matters may be emphasized.',
    'Talebearing, difficult associations and loss through poor judgment are cautionary themes.',
    'Scriptural learning, courage in policy and affairs, wealth and calm public leadership may predominate.'
  ]);

  signEntries(28, 'Venus', [
    'Sensuousness, artistic ability and forceful or unconventional relationships may coexist with poor judgment or conflict.',
    'Domestic comfort, agriculture or arts, many possessions and an inclination to support relatives.',
    'Science, poetry, writing and music may support friends and public recognition.',
    'A refined, wealthy, sensitive person may seek comfort but face family or relationship strain.',
    'Respect for women and elders, social aid and a mixed experience of pleasure may be indicated.',
    'Learning, family property, artistic refinement and practical skill can predominate.',
    'Creative and financial ability may coexist with modesty and a restless temperament.',
    'Beauty and resourcefulness may be present, but there can be rivalry or relationship difficulty.',
    'A cultured, charitable and relationship-oriented nature may favor teaching or the arts.',
    'Luxury and commerce are emphasized, with possible separation or excessive expenditure.',
    'Friendship, wealth and artistic sensibility may be strong, but duties can feel restrictive.',
    'Wealth, comfort and public appeal may accompany a desire for spiritual or private life.'
  ]);

  signEntries(29, 'Saturn', [
    'Endurance, repeated effort and difficult or delayed beginnings may characterize work and relationships.',
    'Patience, property interests and careful accumulation may bring slow but lasting gains.',
    'Learning and communication may be expressed seriously, with travel or professional instability.',
    'Responsibility to family, property and practical duties may become important.',
    'Authority, discipline and service can be achieved through perseverance, not ease.',
    'Modest tastes, analytical skill and quiet progress may predominate.',
    'Partnership strain and material caution may accompany practical judgment.',
    'A reserved, disciplined temperament may handle research or management under pressure.',
    'Higher learning, isolation and a slow professional path may be emphasized.',
    'Organization, business responsibility and leadership in structured work are traditional themes.',
    'Collective service, unconventional aims and gains through patient teamwork may appear.',
    'Spiritual interest, long tasks and withdrawal may combine with delayed results.'
  ]);

  // Chapter 30: a direct bhava interpretation for each classical planet.
  var bhavaThemes = {
    Sun:['less hair and forceful temperament','family and facial concerns','courage and support for self-effort','heart, property and paternal strain','sons, learning and unstable habits','enemies, confidence and influence','low harmony with partner','difficulties and weak vitality themes','wealth and disaffection with father','public effort and self-earned status','gains and little service dependence','expense and weak paternal connection'],
    Moon:['attractive but changeable temperament','family and resources','courage and support for siblings','comfort, relatives and property','happiness and family-minded intelligence','service and health sensitivity','amiability and relationship interest','intelligence with adversity','dharma and good fortune','duty and success','wealth and gains','expense and a restless private life'],
    Mars:['courage and bodily injuries','speech and family strain','courage and reduced sibling harmony','home and vehicle strain','intelligence with concern for children','strong drive and success over opposition','partnership conflict','adversity and bodily injury themes','defiance toward ideals','career initiative and authority','gains through effort','secrets, loss and harsh conduct'],
    Mercury:['flawless intelligence and eloquence','wealth through intellect and good speech','effort, siblings and cunning','learning and conveyances','mantra, judgment and education','litigation skill with vulnerability','learned partner and professional competence','fame and longevity themes','learning and virtue','distinguished work and status','income, happiness and longevity','restraint, humiliation and erudition'],
    Jupiter:['attractive appearance and learned leadership','wealth and eloquence','humiliation and failed expectations','family, vehicles and happiness','children, friends and learning','weak appetite or effort and success over enemies','beautiful partner and public learning','hardship and servitude themes','dharma and leadership','career success and honor','gains and many dependants','expenses and service'],
    Venus:['beauty and relationships','food, wealth and eloquence','happiness and limited luck','family, conveyances and fortune','children, pleasure and ministerial skill','domestic dislike and opponents','partnerships and marital interest','wealth and happiness','wealth, wife and dharma','public honor and comfort','gains and obedient service','expense and sensual comforts'],
    Saturn:['status in strength, hardship otherwise','ugly speech or poor family ties','courage and disciplined effort','home, health and vehicle strain','children and happiness concerns','victory over enemies','ill-health and partnership loss','severe disease, isolation and weak confidence','dharma, wealth and sibling strain','career, learning and leadership','lasting gains','distress and moral/health caution']
  };
  var planetSloka = {Sun:[2,13],Moon:[14,25],Mars:[26,37],Mercury:[38,49],Jupiter:[50,61],Venus:[62,73],Saturn:[74,85]};
  PLANETS.forEach(function (planet) {
    bhavaThemes[planet].forEach(function (theme, idx) {
      var house = idx + 1;
      add(30, CHAPTER_TITLES[30],
        'Ch. 30, sloka ' + (planetSloka[planet][0] + idx),
        planet + ' in house ' + house,
        planet + ' placed in the ' + house + 'th house',
        theme + ' is the traditional bhava emphasis.',
        LIMIT,
        'bhava-placement',
        { planet: planet, house: house });
    });
  });

  // Chapter-level and chart-detectable conjunction entries.
  add(31,CHAPTER_TITLES[31],'Ch. 31, sloka 1','Method: two planets in angles','Any chart with two planets in the 1st, 4th, 7th or 10th','Angle conjunctions are read by the pair, angular house and the relative dignity of both planets.','Angular position intensifies the traditional pairing; it does not by itself prove a result.','method',{always:true});
  var pairs = [['Sun','Moon'],['Sun','Mars'],['Sun','Mercury'],['Sun','Jupiter'],['Sun','Venus'],['Sun','Saturn'],
    ['Moon','Mars'],['Moon','Mercury'],['Moon','Jupiter'],['Moon','Venus'],['Moon','Saturn'],
    ['Mars','Mercury'],['Mars','Jupiter'],['Mars','Venus'],['Mars','Saturn'],
    ['Mercury','Jupiter'],['Mercury','Venus'],['Mercury','Saturn'],
    ['Jupiter','Venus'],['Jupiter','Saturn'],['Venus','Saturn']];
  pairs.forEach(function (pair, idx) {
    add(31,CHAPTER_TITLES[31],'Ch. 31, section on ' + pair.join('-') + ' (exact sloka not isolated in this translation)',
      pair.join(' conjunction in an angle'),
      pair[0] + ' and ' + pair[1] + ' conjunct in the 1st, 4th, 7th or 10th',
      'The chapter gives four house-specific readings for this pairing: one for each angle. Interpret public role and inner disposition through both planets’ dignity.',
      'The source marks effects by house and pair, but the supplied chapter text does not identify one stable verse per angular location here.',
      'conjunction',
      { pair: pair, angle: true });
  });

  add(32,CHAPTER_TITLES[32],'Ch. 32, chapter opening','Ninth-house method','Chart analysis','Examine the 9th house from the Lagna, its lord, Jupiter, benefic/aspect relationships and repeated placements rather than one isolated planet.','No outcome is guaranteed; conditions and strength substantially alter traditional readings.','method',{always:true});
  add(32,CHAPTER_TITLES[32],'Ch. 32, Jupiter section','Jupiter in the 9th','Jupiter placed in the 9th','Jupiter there traditionally emphasizes dharma, teachers, fortune, learning and paternal support.','The exact effect depends on dignity, aspects and the sign/house lord relationship.','house-placement',{house:9,planet:'Jupiter'});
  add(32,CHAPTER_TITLES[32],'Ch. 32, ninth-house planetary combinations','Multiple planets in the 9th','Two, three or several planets placed in the 9th','Conjoined planets modify fortune, belief, higher learning and paternal themes according to the strongest and most helpful planet.','Avoid turning historical categorical claims into medical or life-outcome predictions.','conjunction',{house:9,minOccupants:2});

  add(33,CHAPTER_TITLES[33],'Ch. 33, chapter opening','Tenth-house method','Career/occupation analysis','The 10th house, planets in it and the 10th from the Moon are considered for livelihood, rank, profession and gain.','A career reading requires whole-chart corroboration and should not predict a fixed occupation.','method',{always:true});
  add(33,CHAPTER_TITLES[33],'Ch. 33, planets in the 10th','Individual planets in the 10th','Planet(s) placed in the 10th','Traditional career themes derive from the planet: Sun for authority, Moon for public service/change, Mars for action or command, Mercury for commerce or communication, Jupiter for learning/advice, Venus for arts or commerce, Saturn for organized service.','No single planet determines a profession.','house-placement',{house:10});

  add(34,CHAPTER_TITLES[34],'Ch. 34, sections and sloka 1 onward','General house and worldly-affairs method','Chart-wide','The chapter joins ascendant aspects, 2nd–6th-house principles, children, family, and adversity to the quality of the ascendant and each house lord.','Use only as cultural/historical interpretive context; many child and family statements are non-deterministic.','method',{always:true});
  add(34,CHAPTER_TITLES[34],'Ch. 34, Adhiyoga and fifth-house sections','Fifth house and Adhiyoga themes','Benefics and trines or 5th-house factors involved','Fortune, education, support and beneficial yoga formation may be considered alongside the 5th house.','A yoga should be tested against strength and chart context.','method',{house:5});
  add(34,CHAPTER_TITLES[34],'Ch. 34, child/parenthood sections','Progeny and family themes','5th-house or planetary combinations described in the chapter','The text contains traditional readings for sons, daughters and family continuity.','Excluded as deterministic claims: no prediction of conception, child loss, sex or family outcome should be made.','caution',{house:5});

  add(35,CHAPTER_TITLES[35],'Ch. 35, sloka 1','Method: Raja Yogas','Chart-wide','Raja-yoga configurations are treated by the source as status, authority and exceptional opportunity, originally in a royal context.','Modernize as possible prominence or leverage; do not promise rank or status.','method',{always:true});
  add(35,CHAPTER_TITLES[35],'Ch. 35, sloka 2','Exaltation/Moolatrikona combinations','Three to six strong planets in exaltation or Moolatrikona','Three or four such planets are linked with ruling status or royal lineage; five or six may raise a person of humble birth in the traditional model.','Historical formula; verify strength, dignity and all chart factors.','yoga',{strongPlanetCount:{min:3,max:6}});
  add(35,CHAPTER_TITLES[35],'Ch. 35, sloka 5','Exalted authority combinations','Sun, Moon, Mars, Jupiter or Saturn in specified exalted/angular conditions','Several old formulas combine exalted planets, the ascendant and the Moon to indicate rulers or exceptionally fortunate persons.','The text is highly traditional and not a reliable modern status prediction.','method',{always:true});
  add(39,CHAPTER_TITLES[39],'Ch. 39, chapter opening','Obstruction to Raja Yogas','Afflicted or weak yoga planets','Malefic relationships, weak houses or weak participating planets can obstruct or diminish Raja-yoga themes.','The degree and result vary; absence of a yoga is not a personal defect.','method',{always:true});
  add(39,CHAPTER_TITLES[39],'Ch. 39, obstruction combinations','Afflicted Raja-yoga combinations','Raja-yoga planets in adverse signs/aspects','Loss of dignity or benefic support is described as reducing position, opportunity or resources.','Use no deterministic claim; compare strength and alternative indicators.','caution',{always:true});

  add(36,CHAPTER_TITLES[36],'Ch. 36, sloka 2','Planetary rays: exaltation maxima','Planetary longitude and dignity','Maximum ray values are 10 Sun, 9 Moon, 5 Mars, 5 Mercury, 7 Jupiter, 8 Venus and 5 Saturn.','Some variants give all planets 7 rays at exaltation; the chapter treats the source calculations as school-dependent.','method',{always:true});
  add(36,CHAPTER_TITLES[36],'Ch. 36, sloka 5-9','Planetary-ray calculation','Planet position from debility/exaltation','Compute linearly with school-specific maxima, then apply rectifications for friendly/own/exalted positions and retrogression.','Mathematical method varies by school and requires exact source rules.','method',{always:true});
  add(36,CHAPTER_TITLES[36],'Ch. 36, sloka 10-29','Effects of total rays','Complete seven-planet ray sum','Higher totals are classically associated with influence and resources; lower totals with dependence or difficulty.','Modern use should remain descriptive and comparative, not make royal-rank or lifespan claims.','yoga',{always:true});

  add(37,CHAPTER_TITLES[37],'Ch. 37, sloka 2','Pancha Maha Purusha: method','Each planet in own/exaltation sign in a Kendra','Venus gives Malavya, Mars Ruchaka, Saturn Sasa, Jupiter Hamsa and Mercury Bhadra yoga.','Formal formation and final results must be checked with strength and chart context.','method',{always:true});
  add(37,CHAPTER_TITLES[37],'Ch. 37, sloka 3-4','Malavya Yoga','Venus strong in own/exaltation sign and angle','Traditional themes: refinement, gracious speech, beauty, pleasant bearing and royal or commercial influence.','Descriptive only; bodily and longevity details are not medically or deterministically applicable.','yoga',{planet:'Venus',strongAngular:true});
  add(37,CHAPTER_TITLES[37],'Ch. 37, sloka 5-7','Ruchaka Yoga','Mars strong in own/exaltation sign and angle','Traditional themes: courage, leadership, forceful action and protection or command.','Avoid source-specific bodily and lifespan descriptions.','yoga',{planet:'Mars',strongAngular:true});
  add(37,CHAPTER_TITLES[37],'Ch. 37, sloka 8-10','Sasa Yoga','Saturn strong in own/exaltation sign and angle','Traditional themes: discipline, administration, perseverance and organized authority.','Do not infer caste, longevity or fixed rank.','yoga',{planet:'Saturn',strongAngular:true});
  add(37,CHAPTER_TITLES[37],'Ch. 37, sloka 11-13','Hamsa Yoga','Jupiter strong in own/exaltation sign and angle','Traditional themes: learning, religious or advisory roles, virtue and measured judgment.','Bodily and lifespan details are historical, not predictive facts.','yoga',{planet:'Jupiter',strongAngular:true});
  add(37,CHAPTER_TITLES[37],'Ch. 37, sloka 14-18','Bhadra Yoga','Mercury strong in own/exaltation sign and angle','Traditional themes: intelligence, learning, eloquence and independent work.','Modern interpretation should exclude fixed status and lifespan claims.','yoga',{planet:'Mercury',strongAngular:true});

  add(38,CHAPTER_TITLES[38],'Ch. 38, sloka 1-19','Gunas and primordial compounds','Birth chart and natural constituent analysis','Mars represents prowess, Mercury weight, Jupiter voice, Venus splendor/friendship and Saturn complexion in the chapter; it also describes Satwa, Rajo and Tamo gunas and five tatwas.','Temperament categories are cultural descriptors, not scientific personality or medical classifications.','method',{always:true});
  add(38,CHAPTER_TITLES[38],'Ch. 38, sections on temperament','Windy, bilious and phlegmatic temperaments','Rashi, tatwa and planet configuration','The text offers broad constitutional and behavioral tendencies based on elements and temperaments.','Not a health diagnosis or individualized medical advice.','caution',{always:true});

  add(40,CHAPTER_TITLES[40],'Ch. 40, sloka 2-3','Method: select longevity system','Amsayurdaya, Pindayu or Nisargayu analysis','Use Amsayurdaya for a dominant ascendant, Pindayu for a dominant Sun and Nisargayu for a dominant Moon.','This module does not calculate lifespan. Traditional longevity systems are speculative and can enable harmful certainty.','method',{always:true});
  add(40,CHAPTER_TITLES[40],'Ch. 40, sloka 4-24','Longevity calculation rules','For historical/research use only','The chapter gives Amsayurdaya, Pindayu, rectifications, reductions, Nisargayu and animal-span rules.','Do not present these as medical, death or lifespan predictions. No person-specific longevity result is generated.','caution',{always:true});

  add(41,CHAPTER_TITLES[41],'Ch. 41, chapter opening','Moola Dasa method','Dasa period analysis','Moola Dasa associates period length with the planet’s ayurdaya contribution and interprets major periods by natal disposition.','This is a traditional timing framework, not an evidence-based life forecast.','method',{always:true});
  add(41,CHAPTER_TITLES[41],'Ch. 41, period order and commencement','Moola Dasa period effects','At commencement of a major lord period','Consider the lord’s placement, aspects, Navamsa and the Moon’s disposition at period start.','Timing and outcomes vary widely; exact period results are not promises.','method',{always:true});
  add(42,CHAPTER_TITLES[42],'Ch. 42, chapter opening','Moola Dasa sub-period distribution','Major and sub-period analysis','The chapter allocates planetary sub-periods within Moola Dasa and gives special considerations for paired lords.','Use for qualitative traditional timing only.','method',{always:true});
  add(43,CHAPTER_TITLES[43],'Ch. 43, sloka 1-4','Adverse dasa combinations','Historical/literal source claim','The text contains severe sub-period and major-period combinations including claims of death.','Do not reproduce or return a death claim. Traditional caution: harmful, non-deterministic and excluded.','caution',{always:true});
  add(44,CHAPTER_TITLES[44],'Ch. 44, sloka 1-3','Antidotes for adverse dasas','Dasa lord and benefic/supportive placements','Benefic aspects, friendly divisions and strong dignified planets are described as moderating or canceling adverse period effects.','Framing is protective and traditional, not proof of cancellation or immunity.','method',{always:true});

  add(45,CHAPTER_TITLES[45],'Ch. 45, dignity overview','Planetary dignity and Navamsa effects','Each classical planet in exaltation, Moolatrikona, own, friendly, inimical or debilitation signs','Exaltation and own/friendly signs generally strengthen confidence, resources or role; debility/inimical signs weaken or complicate the planet’s indications.','Dignity is only one of many modifiers.','dignity',{always:true});
  add(45,CHAPTER_TITLES[45],'Ch. 45, exaltation section','Exalted planet themes','Planet in its exalted sign','The source emphasizes preeminence, wealth or status according to the planet.','No exalted planet guarantees success or virtue.','dignity',{always:true});
  add(45,CHAPTER_TITLES[45],'Ch. 45, multiple dignified planets','Several planets in strength','More than one planet in exaltation, Moolatrikona or own signs','The chapter discusses cumulative dignity and role-amplification in a horoscope.','Judge by house, aspect and functional rulership, not count alone.','dignity',{always:true});

  add(46,CHAPTER_TITLES[46],'Ch. 46, chapter overview','Female horoscopy: interpretive rules','Female chart context','The chapter covers the 1st, Moon, 7th and 8th factors, Trimsamsa, navamsa and special dispositions.','Traditional claims about chastity or character are excluded or treated as stereotypes. Do not infer morality or behavior from gendered astrology.','caution',{always:true});
  add(46,CHAPTER_TITLES[46],'Ch. 46, seventh-sign/navamsa rules','Seventh-sign and seventh-navamsa relationships','7th sign, 7th navamsa or relevant planets','The source uses these factors as relationship and marriage indicators.','Relationship and chastity language is culturally contingent and not suitable for deterministic judgment.','caution',{always:true});
  add(46,CHAPTER_TITLES[46],'Ch. 46, ascendant and planets','Ascendant and 8th-house feminine disposition','Lagna, 8th house or dignified/afflicted planets','The text links visible disposition and family/relationship themes to several configurations.','Exclude misogynistic, body-shaming and moralizing source claims.','caution',{always:true});

  add(47,CHAPTER_TITLES[47],'Ch. 47, sloka 1 onward','Historical death-aphorisms','Research context only','The chapter names possible traditional causes and decanate links for death.','Explicitly excluded: no mechanism, timing or probability of death should be inferred. These are historical claims, not medical or evidentiary facts.','caution',{always:true});

  add(48,CHAPTER_TITLES[48],'Ch. 48, chapter opening','Lost-horoscope method','Ascendant unknown; natal clues available','Birth in each of 12 ascendants is described through associated qualities and events for lost-horoscope recovery.','Lost-horoscope reading is uncertain and should be presented as tentative pattern matching.','method',{always:true});
  add(48,CHAPTER_TITLES[48],'Ch. 48, twelve-ascendant sections','Ascendant-sign identification','A lagna sign being inferred','Each sign has a distinct set of physical, behavioral and social clues.','Use several independent clues and disclose that the reconstruction is speculative.','method',{always:true});

  add(49,CHAPTER_TITLES[49],'Ch. 49, chapter opening','Hora effects in lost horoscopy','Unknown lagna, hora clue available','The chapter describes effects for the 24 halves of the zodiac (solar/lunar Hora divisions) as identification clues.','Reference level is chapter/section; an exact translation alone is not enough for chart-time confirmation.','method',{always:true});
  add(50,CHAPTER_TITLES[50],'Ch. 50, chapter opening','Decanate effects in lost horoscopy','Unknown lagna, decanate clue available','The 36 decanates provide a finer set of physical and contextual identifying descriptions.','The text is used historically for lost charts and should not be treated as modern evidence.','method',{always:true});
  add(51,CHAPTER_TITLES[51],'Ch. 51, chapter opening','Navamsa effects in lost horoscopy','Unknown lagna, navamsa clue available','The 108 navamsas are considered for reconstructive signs, character and circumstance.','No navamsa position alone identifies a lost chart.','method',{always:true});

  add(52,CHAPTER_TITLES[52],'Ch. 52, chapter overview','Lost-horoscopy query methods','A lost chart/query context','The chapter gives natal Ayana, other natal factors, querist position, personal-name and Moon-at-query approaches.','Not a factual identification method; avoid attributing certainty or personal secrets.','method',{always:true});
  add(53,CHAPTER_TITLES[53],'Ch. 53, sloka 1','Ashtakavarga method','Transit and bhinna Ashtakavarga','Ashtakavarga evaluates auspicious/inauspicious daily influences by benefic dots and planetary house lists.','Do not use dots alone to decide major life events.','method',{always:true});
  add(53,CHAPTER_TITLES[53],'Ch. 53, sloka 2-8','Bhinnashtakavarga dot tables','Each planet’s planetary Ashtakavarga','The chapter lists dot-contributing signs for Sun through Saturn and Lagna.','Interpret relative sign totals carefully; source tables can be OCR-sensitive.','method',{always:true});
  add(53,CHAPTER_TITLES[53],'Ch. 53, sloka 9-10','Transit dot interpretation','Planet transits in Ashtakavarga signs','More dots favor auspicious transit; fewer dots indicate strain, with dignity changing the result.','Mercury and multiple timing rules require whole-sign and sub-position methods.','method',{always:true});

  add(54,CHAPTER_TITLES[54],'Ch. 54, sloka 1-2','Ashtakavarga chart and general bindus','Planet sign with 0–8 bindus','Eight bindus is best, then seven/fewer bindus decline progressively to complete absence as severe adversity.','Traditional hierarchy; not a promise or a diagnosis.','method',{always:true});
  PLANETS.forEach(function (planet) {
    add(54,CHAPTER_TITLES[54],'Ch. 54, section for ' + planet,
      planet + ' Ashtakavarga effects',
      planet + ' transiting a sign with bindus',
      'The chapter grades results from 8 bindus down to 0, emphasizing gain, mixed fortune, adversity or severe difficulty according to planetary function.',
      'Bindu totals supplement a full chart; they do not determine health, death or fixed outcomes.',
      'ashtakavarga',
      { planet: planet });
  });

  add(55,CHAPTER_TITLES[55],'Ch. 55, chapter overview','Manifold births','Historical birth-type/other-species context','The chapter discusses births in more than one form and includes numerical/speculative classifications.','Exclude animal/reincarnation claims as literal facts and avoid dehumanizing or deterministic interpretation.','caution',{always:true});
  add(55,CHAPTER_TITLES[55],'Ch. 55, opening and concluding verses','Method and limitation','Chart/section-level only','The chapter’s framework is historical and symbolic rather than a modern biological classification.','Do not infer another-species birth, pregnancy outcome or child fate.','caution',{always:true});

  for (var n = 27; n <= 55; n++) {
    chapters.push({
      chapter: n,
      title: CHAPTER_TITLES[n],
      entries: entries.filter(function (entry) { return entry.chapter === n; })
    });
  }

  function asNumber(value) {
    var n = parseInt(value, 10);
    return isNaN(n) ? null : n;
  }

  function normalizeChart(chart) {
    chart = chart || {};
    var planets = chart.planets || chart.birthPlanets || chart.BIRTH_PLANETS ||
      (chart.Sun || chart.Moon || chart.Mars || chart.Mercury || chart.Jupiter || chart.Venus || chart.Saturn ? chart : {});
    var asc = chart.ascendant || chart.asc || chart.BIRTH_ASC || {};
    var signIndex = asNumber(asc.signIndex != null ? asc.signIndex : asc.sn);
    if (signIndex == null && typeof asc.sign === 'string') signIndex = SIGNS.indexOf(asc.sign);
    var out = { planets: {}, ascSignIndex: signIndex, ascSign: asc.sign || (signIndex != null ? SIGNS[signIndex] : null) };

    Object.keys(planets).forEach(function (name) {
      var rec = planets[name];
      if (typeof rec === 'number') rec = { signIndex: rec };
      rec = rec || {};
      var si = asNumber(rec.signIndex != null ? rec.signIndex : (rec.sn != null ? rec.sn : rec.signIndex));
      var sign = rec.sign || rec.rasi || rec.name;
      if (si == null && typeof sign === 'string') si = SIGNS.indexOf(sign);
      if (si == null && typeof rec.sign === 'number') si = rec.sign;
      if (typeof sign === 'string') sign = sign.replace(/^.*\b/, function (s) { return s; });
      if (si != null && si >= 0 && si < 12) sign = sign || SIGNS[si];
      var house = asNumber(rec.house != null ? rec.house : rec.bhava);
      if (house == null && out.ascSignIndex != null && si != null) house = ((si - out.ascSignIndex + 12) % 12) + 1;
      out.planets[name] = { sign: sign || null, signIndex: si, house: house };
    });
    return out;
  }

  function planetRecord(chart, planet) {
    if (!chart.planets) return null;
    if (chart.planets[planet]) return chart.planets[planet];
    var foundKey = Object.keys(chart.planets).filter(function (k) { return k.toLowerCase() === planet.toLowerCase(); })[0];
    return foundKey ? chart.planets[foundKey] : null;
  }

  function isInExaltationOrSaravaliMoolatrikona(planet, signIndex) {
    var constants = global.ASTRO_CONSTANTS;
    var genericDignity = constants && constants.DIGNITIES && constants.DIGNITIES[planet];
    var moolatrikona = constants && constants.SARAVALI && constants.SARAVALI.dignities &&
      constants.SARAVALI.dignities.mulatrikonaSigns[planet];
    return !!genericDignity && (genericDignity.exalt === signIndex || moolatrikona === signIndex);
  }

  function isInOwnOrExaltationSign(planet, signIndex) {
    var constants = global.ASTRO_CONSTANTS;
    var dignity = constants && constants.DIGNITIES && constants.DIGNITIES[planet];
    return !!dignity && (dignity.exalt === signIndex || dignity.own.indexOf(signIndex) !== -1);
  }

  function matches(entry, chart) {
    var m = entry.match || { always: true };
    if (m.always) return true;
    if (m.planet) {
      var pr = planetRecord(chart, m.planet);
      if (!pr) return false;
      if (m.sign && pr.sign !== m.sign) return false;
      if (m.house && pr.house !== m.house) return false;
    }
    if (m.sign) {
      var foundSign = false;
      Object.keys(chart.planets).forEach(function (key) {
        if (chart.planets[key].sign === m.sign) foundSign = true;
      });
      if (!foundSign) return false;
    }
    if (m.house) {
      var foundHouse = false;
      Object.keys(chart.planets).forEach(function (key) {
        if (chart.planets[key].house === m.house) foundHouse = true;
      });
      if (!foundHouse) return false;
    }
    if (m.minOccupants) {
      var occupants = Object.keys(chart.planets).filter(function (key) {
        return chart.planets[key].house === m.house;
      });
      if (occupants.length < m.minOccupants) return false;
    }
    if (m.pair) {
      var a = planetRecord(chart, m.pair[0]);
      var b = planetRecord(chart, m.pair[1]);
      if (!a || !b) return false;
      var conjunct = (a.signIndex != null && a.signIndex === b.signIndex) ||
        (a.house != null && b.house != null && a.house === b.house);
      if (!conjunct) return false;
      if (m.angle && !(a.house === 1 || a.house === 4 || a.house === 7 || a.house === 10)) return false;
    }
    if (m.strongAngular) {
      var strongPlanet = planetRecord(chart, m.planet);
      if (!strongPlanet || [1, 4, 7, 10].indexOf(strongPlanet.house) === -1 ||
          !isInOwnOrExaltationSign(m.planet, strongPlanet.signIndex)) return false;
    }
    if (m.strongPlanetCount) {
      var strongCount = PLANETS.filter(function (planet) {
        var record = planetRecord(chart, planet);
        return record && isInExaltationOrSaravaliMoolatrikona(planet, record.signIndex);
      }).length;
      if (strongCount < m.strongPlanetCount.min || strongCount > m.strongPlanetCount.max) return false;
    }
    return true;
  }

  function getPredictions(chart) {
    var normalized = normalizeChart(chart);
    return entries.filter(function (entry) { return matches(entry, normalized); }).map(function (entry) {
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
  }

  var SARAVALI_VOLUME_2 = {
    name: 'Saravali Volume II',
    version: '1.0.0',
    chapters: chapters,
    getPredictions: getPredictions
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SARAVALI_VOLUME_2;
  }
  if (typeof global !== 'undefined') {
    global.SARAVALI_VOLUME_2 = SARAVALI_VOLUME_2;
  }
})(typeof window !== 'undefined' ? window : globalThis);
