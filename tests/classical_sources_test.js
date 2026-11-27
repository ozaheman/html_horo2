const assert = require('assert');
global.window = global;
require('../src/core/constant.js');
require('../src/predictions/logic/saravali_conjunctions.js');
require('../src/predictions/logic/saravali_volume_1.js');
require('../src/predictions/logic/saravali_volume_2.js');
require('../src/predictions/logic/bphs_predictions.js');
require('../src/predictions/logic/laghu_parashari_predictions.js');
require('../src/predictions/logic/phaladeepika_predictions.js');
const classicalSources = require('../src/predictions/logic/classical_sources.js');

const planets = {
  Sun: { sn: 4 },
  Moon: { sid: 95 },
  Mars: { sn: 0 },
  Mercury: { sn: 5 },
  Jupiter: { sn: 9 },
  Venus: { sn: 7 },
  Saturn: { sn: 10 },
  Rahu: { sn: 2 },
  Ketu: { sn: 8 }
};
const ascendant = { sn: 0 };

const bphs = classicalSources.generate('classical_bphs', { planets, ascendant });
assert.strictEqual(bphs.ascendant, 'Aries');
assert.strictEqual(global.BPHS_PREDICTIONS.chapters.length, 45);
assert(bphs.predictions.filter((prediction) =>
  prediction.references[0].file.endsWith('bookbph.md')
).length >= 45);
assert(bphs.predictions.some((prediction) =>
  prediction.title === 'Jupiter in House 10' &&
  prediction.chartFacts === 'Jupiter in Capricorn, House 10'
));
assert(bphs.predictions.some((prediction) =>
  prediction.title === 'House 9 lord in House 10' &&
  prediction.description.includes('fortune')
));
assert(bphs.predictions[0].references[0].citation.includes('Ch. 24'));
assert(bphs.shlokas.some((reference) =>
  reference.verificationNote && reference.verificationNote.includes('REFERENCE NEEDED — VERIFY')
));
const allPlanetsInAries = {};
['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'].forEach((planet) => {
  allPlanetsInAries[planet] = { sn: 0 };
});
const bphsModalityYoga = classicalSources.generate('classical_bphs', {
  planets: allPlanetsInAries,
  ascendant
});
assert(bphsModalityYoga.predictions.some((prediction) =>
  prediction.title.includes('Nabhasa yoga formations') &&
  prediction.references[0].citation.includes('Chapter 35, verse 7')
));
assert(bphsModalityYoga.shlokas.some((reference) =>
  reference.title.includes('Chapter 35, verse 7') && reference.status === 'reference-found'
));

const bphsYoga = classicalSources.generate('classical_bphs', {
  planets: { Mars: { sn: 0 }, Jupiter: { sn: 9 } },
  ascendant: { sn: 3 }
});
assert(bphsYoga.predictions.some((prediction) =>
  prediction.title === 'Fifth lord in the tenth house' &&
  prediction.description.includes('status and recognition')
));

const laghu = classicalSources.generate('classical_laghu', {
  planets,
  ascendant,
  dashaInfo: { mahadasha: { lord: 'Mars' } }
});
assert.strictEqual(global.LAGHU_PARASHARI_PREDICTIONS.chapters.filter((chapter) =>
  Number.isInteger(chapter.chapter)
).length, 6);
const currentDasha = laghu.predictions.find((prediction) => prediction.category === 'Vimshottari timing');
assert(currentDasha);
assert(currentDasha.title === 'Current Mahadasha: Mars');
assert(currentDasha.description.includes('House 1') && currentDasha.description.includes('House 8'));
assert(laghu.shlokas.some((reference) => reference.title.includes('Preliminaries, verse 3')));
assert(laghu.predictions.some((prediction) =>
  prediction.references[0].file.endsWith('booklbph.md') &&
  prediction.references[0].citation.includes('Ch. 2, slokas 14–15')
));
const laghuWithPeriods = classicalSources.generate('classical_laghu', {
  planets: { Sun: { sn: 0 }, Mars: { sn: 0 } },
  ascendant,
  dashaInfo: { mahadasha: { lord: 'Mars' }, antardasha: { lord: 'Mars' } }
});
assert(laghuWithPeriods.predictions.some((prediction) =>
  prediction.references[0].file.endsWith('booklbph.md') &&
  prediction.references[0].citation.includes('Ch. 4, sloka 29')
));

const missingDasha = classicalSources.generate('classical_laghu', { planets, ascendant });
assert(missingDasha.error.includes('Vimshottari Mahadasha'));

const saravali = classicalSources.generate('classical_saravali', { planets, ascendant });
assert.strictEqual(saravali.source.references.length, 2);
assert(saravali.source.references.some((reference) => reference.file.endsWith('saravali-2.md')));
assert(saravali.predictions.some((prediction) => prediction.title.includes('Vol. I · Ch.')));
assert(saravali.predictions.some((prediction) => prediction.title.includes('Vol. II · Ch.')));
assert(saravali.shlokas.some((reference) =>
  reference.title.includes('Saravali Volume II, Ch. 30, sloka')
));
assert(!saravali.shlokas.some((reference) => reference.title.includes('Ch. 30, verse 1')));
assert(classicalSources.renderHTML(saravali).includes('Source limitation'));

const saravaliPair = classicalSources.generate('classical_saravali', {
  planets: { Sun: { sn: 0 }, Moon: { sn: 0 } },
  ascendant: { sn: 0 }
});
assert(saravaliPair.predictions.some((prediction) =>
  prediction.title.includes('Sun + Moon conjunction') &&
  prediction.references[0].citation === 'Ch. 15, sloka 2'
));
const saravaliTriple = classicalSources.generate('classical_saravali', {
  planets: { Sun: { sn: 0 }, Moon: { sn: 0 }, Mars: { sn: 0 } },
  ascendant: { sn: 0 }
});
assert(!saravaliTriple.predictions.some((prediction) =>
  prediction.title.includes('Sun + Moon conjunction')
));
assert(saravaliTriple.predictions.some((prediction) =>
  prediction.title.includes('Sun + Moon + Mars conjunction')
));

const phaladeepika = classicalSources.generate('classical_phaladeepika', { planets, ascendant });
assert.strictEqual(global.PHALADEEPIKA_PREDICTIONS.chapters.length, 28);
assert(phaladeepika.predictions.some((prediction) =>
  prediction.title.includes('Planetary placement in house 1') &&
  prediction.chartFacts.includes('House 1')
));
assert(phaladeepika.shlokas.some((reference) =>
  reference.title.includes('Adhyaya VIII, ślokas 1–4') && reference.status === 'reference-found'
));
assert(phaladeepika.shlokas.some((reference) =>
  reference.verificationNote && reference.verificationNote.includes('REFERENCE NEEDED — VERIFY')
));
assert(phaladeepika.shlokas.filter((reference) => reference.status).every((reference) =>
  reference.status === 'reference-found'
));
const phaladeepikaNode = classicalSources.generate('classical_phaladeepika', {
  planets: { Rahu: { sn: 0 } },
  ascendant
});
assert(phaladeepikaNode.predictions.some((prediction) =>
  prediction.title.includes('Planetary placement in house 1') &&
  prediction.references[0].file.endsWith('bookphd.md')
));
assert(classicalSources.renderHTML(phaladeepika).includes('Phaladeepika2ndEd.1950ByVSubrahmanyaSastri'));
assert(classicalSources.renderHTML(phaladeepika).includes('Open online source edition'));

const gochar = classicalSources.generate('classical_gochar', {
  planets: { Moon: { sn: 0 } },
  transitPlanets: {
    Sun: { sn: 2 },
    Mars: { sn: 2 },
    Venus: { sn: 5 },
    Saturn: { sn: 6 }
  },
  currentDate: new Date(2024, 1, 3),
  dashaInfo: {
    mahadasha: { lord: 'Saturn' },
    antardasha: { lord: 'Mercury' }
  }
});
assert.strictEqual(gochar.currentDate, '2024-02-03');
assert.strictEqual(gochar.natalMoon, 'Aries');
assert(gochar.predictions.some((prediction) =>
  prediction.title === 'Sun in House 3 from natal Moon' &&
  prediction.classification === 'Supportive position in source table'
));
assert(gochar.predictions.some((prediction) =>
  prediction.title === 'Mars in House 3 from natal Moon' &&
  prediction.classification === 'Mixed in source — verify'
));
assert(gochar.predictions.some((prediction) =>
  prediction.title === 'Venus in House 6 from natal Moon' &&
  prediction.classification === 'Caution position in source table'
));
assert(gochar.predictions.some((prediction) =>
  prediction.title === 'Saturn in House 7 from natal Moon' &&
  prediction.classification === 'Caution position in source table'
));
assert(gochar.dashaContext.includes('Mahadasha: Saturn') && gochar.dashaContext.includes('Antardasha: Mercury'));
assert(gochar.shlokas[0].verificationNote.includes('REFERENCE NEEDED — VERIFY'));
assert(gochar.shlokas[0].title.includes('Ch. 20') && gochar.shlokas[0].title.includes('p. 192'));
const gocharHtml = classicalSources.renderHTML(gochar);
assert(gocharHtml.includes('2024-02-03'));
assert(gocharHtml.includes('Counted from the natal Moon') || gocharHtml.includes('counted from the natal Moon'));
assert(gocharHtml.includes('REFERENCE NEEDED — VERIFY'));

const missingGocharMoon = classicalSources.generate('classical_gochar', {
  planets: {},
  transitPlanets: { Sun: { sn: 2 } }
});
assert(missingGocharMoon.error.includes('natal Moon'));
const missingTransit = classicalSources.generate('classical_gochar', {
  planets: { Moon: { sn: 0 } }
});
assert(missingTransit.error.includes('transit positions'));
const saturnSourceConflict = classicalSources.generate('classical_gochar', {
  planets: { Moon: { sn: 0 } },
  transitPlanets: { Saturn: { sn: 8 } }
});
assert(saturnSourceConflict.predictions[0].classification === 'Mixed in source — verify');

const raman = classicalSources.generate('classical_raman', { planets, ascendant });
assert(raman.predictions.some((prediction) => prediction.category === 'House-lord connection'));
assert(raman.source.references[0].citation.includes('Ch. XXI'));
assert(raman.shlokas[0].verificationNote.includes('REFERENCE NEEDED — VERIFY'));

const profession = classicalSources.generate('classical_profession', {
  planets: {
    Saturn: { sn: 9 },
    Mars: { sn: 9 },
    Jupiter: { sn: 3 }
  },
  ascendant
});
assert.strictEqual(profession.predictions.length, 1);
assert(profession.predictions[0].title.includes('Saturn in Capricorn'));
assert(profession.predictions[0].chartFacts.includes('Mars (machinery and energy)'));
assert(profession.predictions[0].chartFacts.includes('Jupiter (prestige and spiritual matters)'));
assert(profession.shlokas[0].verificationNote.includes('REFERENCE NEEDED — VERIFY'));
const missingSaturn = classicalSources.generate('classical_profession', {
  planets: { Mars: { sn: 1 } },
  ascendant
});
assert(missingSaturn.error.includes('Saturn'));

const missingChart = classicalSources.generate('classical_phaladeepika', { planets, ascendant: null });
assert(missingChart.error);
assert.strictEqual(missingChart.predictions.length, 0);

const rendered = classicalSources.renderHTML(bphs);
assert(rendered.includes('Shloka references'));
assert(rendered.includes('bookbph.md'));
const yogaHtml = classicalSources.renderHTML(bphsYoga);
assert(yogaHtml.includes('सुतेशे राज्यमावस्थे'));
assert(yogaHtml.includes('classical_prediction_shlokas.md'));
assert(classicalSources.renderHTML(laghu).includes('फलानि नक्षत्र'));

const ariesConjunctions = classicalSources.getHouseConjunctionInsights({
  planets: { Jupiter: { sn: 0 }, Saturn: { sn: 0 } },
  ascendant: { sn: 0 }
});
assert(ariesConjunctions.some((prediction) =>
  prediction.source === 'Brihat Parashara Hora Shastra' &&
  prediction.reference.includes('ślokas 19–22') &&
  prediction.description.includes('does not produce auspicious results')
));
assert(!ariesConjunctions.some((prediction) =>
  prediction.source === 'Laghu Parashari' && prediction.reference.includes('śloka 14')
));

const virgoConjunctions = classicalSources.getHouseConjunctionInsights({
  planets: { Mercury: { sn: 5 }, Venus: { sn: 5 } },
  ascendant: { sn: 5 }
});
assert(virgoConjunctions.some((prediction) =>
  prediction.source === 'Brihat Parashara Hora Shastra' &&
  prediction.reference.includes('ślokas 31–32') &&
  prediction.description.includes('Venus also has a maraka role')
));
assert(virgoConjunctions.some((prediction) =>
  prediction.source === 'Laghu Parashari' && prediction.reference.includes('śloka 14')
));

[
  { ascendant: 2, sign: 2, planets: ['Jupiter', 'Saturn'], reference: 'ślokas 25–26' },
  { ascendant: 4, sign: 4, planets: ['Jupiter', 'Venus'], reference: 'ślokas 29–30' },
  { ascendant: 6, sign: 6, planets: ['Moon', 'Mercury'], reference: 'ślokas 33–34' },
  { ascendant: 11, sign: 11, planets: ['Mars', 'Jupiter'], reference: 'ślokas 43–44' }
].forEach((testCase) => {
  const insights = classicalSources.getHouseConjunctionInsights({
    planets: {
      [testCase.planets[0]]: { sn: testCase.sign },
      [testCase.planets[1]]: { sn: testCase.sign }
    },
    ascendant: { sn: testCase.ascendant }
  });
  assert(insights.some((prediction) =>
    prediction.source === 'Brihat Parashara Hora Shastra' &&
    prediction.reference.includes(testCase.reference)
  ));
});

const ninthTenthLordConjunction = classicalSources.getHouseConjunctionInsights({
  planets: { Mars: { sn: 0 }, Jupiter: { sn: 0 } },
  ascendant: { sn: 3 }
});
assert(ninthTenthLordConjunction.some((prediction) =>
  prediction.source === 'Laghu Parashari' &&
  prediction.house === 10 &&
  prediction.reference.includes('śloka 16')
));

const nodeYogakarakaConjunction = classicalSources.getHouseConjunctionInsights({
  planets: { Rahu: { sn: 0 }, Jupiter: { sn: 0 } },
  ascendant: { sn: 0 }
});
assert(nodeYogakarakaConjunction.some((prediction) =>
  prediction.source === 'Brihat Parashara Hora Shastra' &&
  prediction.reference.includes('śloka 17')
));
assert(nodeYogakarakaConjunction.some((prediction) =>
  prediction.source === 'Laghu Parashari' &&
  prediction.reference.includes('śloka 17')
));

const wrongAscendantPair = classicalSources.getHouseConjunctionInsights({
  planets: { Mars: { sn: 11 }, Jupiter: { sn: 11 } },
  ascendant: { sn: 5 }
});
assert(!wrongAscendantPair.some((prediction) =>
  prediction.source === 'Brihat Parashara Hora Shastra'
));

console.log('Classical source prediction tests passed.');
