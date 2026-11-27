const assert = require('assert');

global.window = global;
const constants = require('../src/core/constant.js');
const conjunctionSource = require('../src/predictions/logic/saravali_conjunctions.js');
const volumeOne = require('../src/predictions/logic/saravali_volume_1.js');
const volumeTwo = require('../src/predictions/logic/saravali_volume_2.js');

assert.strictEqual(volumeOne.chapters.length, 26);
assert.strictEqual(volumeTwo.chapters.length, 29);
assert.strictEqual(conjunctionSource.entries.length, 120);
assert(volumeOne.chapters.every((chapter) => chapter.entries.length > 0));
assert(volumeTwo.chapters.every((chapter) => chapter.entries.length > 0));
assert.strictEqual(volumeOne.chapters[14].entries.length, 21);
assert.strictEqual(volumeOne.chapters[15].entries.length, 35);
assert(volumeOne.entries.every((entry) => entry.verse && entry.topic && entry.paraphrase && entry.limitation));
assert(volumeTwo.chapters.flatMap((chapter) => chapter.entries).every((entry) =>
  entry.reference && entry.topic && entry.paraphrase && entry.limitation
));

assert.strictEqual(constants.SARAVALI.rasiClassifications.length, 12);
assert.strictEqual(constants.SARAVALI.rasiClassifications[0].modality, 'movable');
assert.strictEqual(constants.SARAVALI.rasiClassifications[0].direction, 'east');
assert.strictEqual(constants.SARAVALI.rasiStrength.directionalHouseByType.insect, 7);
assert.deepStrictEqual(constants.SARAVALI.timeRulers.muhurta, 'Moon');
assert.strictEqual(constants.SARAVALI.dignities.mulatrikonaSigns.Moon, 1);
assert.strictEqual(constants.MULATRIKONA.Moon.sign, 3);
assert.strictEqual(constants.SARAVALI.vargas.length, 16);
assert.strictEqual(constants.SARAVALI.vargas[8].name, 'Khalamsa');

const conjunctions = volumeOne.getPredictions({
  ascendant: { signIndex: 0 },
  planets: {
    Sun: { sign: 'Aries', signIndex: 0, house: 1 },
    Moon: { sign: 'Aries', signIndex: 0, house: 1 }
  }
});
assert(conjunctions.some((entry) =>
  entry.chapter === 15 && entry.topic === 'Sun + Moon conjunction'
));

const threePlanetHouse = volumeOne.getPredictions({
  ascendant: { signIndex: 0 },
  planets: {
    Sun: { sign: 'Aries', signIndex: 0, house: 1 },
    Moon: { sign: 'Aries', signIndex: 0, house: 1 },
    Mars: { sign: 'Aries', signIndex: 0, house: 1 }
  }
});
assert(!threePlanetHouse.some((entry) =>
  entry.topic === 'Sun + Moon conjunction'
));
assert(threePlanetHouse.some((entry) =>
  entry.chapter === 16 && entry.topic === 'Sun + Moon + Mars conjunction'
));

const onePlanetInNinth = volumeTwo.getPredictions({
  ascendant: { signIndex: 0 },
  planets: {
    Jupiter: { sign: 'Sagittarius', signIndex: 8, house: 9 }
  }
});
assert(!onePlanetInNinth.some((entry) => entry.topic === 'Multiple planets in the 9th'));

const twoPlanetsInNinth = volumeTwo.getPredictions({
  ascendant: { signIndex: 0 },
  planets: {
    Jupiter: { sign: 'Sagittarius', signIndex: 8, house: 9 },
    Mars: { sign: 'Sagittarius', signIndex: 8, house: 9 }
  }
});
assert(twoPlanetsInNinth.some((entry) => entry.topic === 'Multiple planets in the 9th'));

const hamsa = volumeTwo.getPredictions({
  ascendant: { signIndex: 0 },
  planets: {
    Jupiter: { sign: 'Cancer', signIndex: 3, house: 4 },
    Venus: { sign: 'Aries', signIndex: 0, house: 1 }
  }
});
assert(hamsa.some((entry) => entry.topic === 'Hamsa Yoga'));
assert(!hamsa.some((entry) => entry.topic === 'Malavya Yoga'));

const saravaliMoolatrikonaGroup = volumeTwo.getPredictions({
  ascendant: { signIndex: 0 },
  planets: {
    Sun: { sign: 'Leo', signIndex: 4, house: 5 },
    Moon: { sign: 'Taurus', signIndex: 1, house: 2 },
    Mars: { sign: 'Aries', signIndex: 0, house: 1 }
  }
});
assert(saravaliMoolatrikonaGroup.some((entry) =>
  entry.topic === 'Exaltation/Moolatrikona combinations'
));

console.log('Saravali volume and constants tests passed.');
