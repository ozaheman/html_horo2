const assert = require('assert');
global.window = {};
require('../src/features/ashtakvarga/ashtakvarga_core.js');
const display = require('../src/features/ashtakvarga/ashtakvarga_display.js');

assert.deepStrictEqual(Array.from({ length: 9 }, (_, n) => display.referenceBinduRating(n).label), [
  'Very negative', 'Very negative', 'Very negative', 'Negative', 'Normal',
  'Positive', 'Positive', 'Very positive', 'Very positive'
]);
assert.strictEqual(display.referenceBinduRating(-1), null);
const planets = Object.fromEntries(window.ASHTAKVARGA.PLANETS7.map((p, i) => [p, { sid: i * 30 }]));
const allBAV = window.ASHTAKVARGA.computeAllBAV(planets, 0, 0, false);
assert.strictEqual(allBAV.Sun.total, 48);
assert.strictEqual(allBAV.Moon.total, 49);
const html = display.renderSunMoonReference(allBAV, {
  natalPlanets: planets, ascSignNum: 0, transitPlanets: planets,
  mdLord: 'Moon', adLord: 'Sun', referenceDate: new Date(2026, 10, 23, 12),
  getDailyTransit: d => ({ Moon: { sid: ((d.getDate() % 12) * 30) } })
});
assert.match(html, /^<details\b/);
assert.match(html, /<summary[^>]*>☉ ☽ Sun &amp; Moon — reference-text predictions<\/summary>/);
assert.match(html, /<\/details>$/);
assert.match(html, /Moon \/ Sun/);
assert.match(html, /Sun — monthly/);
assert.match(html, /Moon — daily/);
assert.match(html, /2026-11-23/);
assert.match(html, /2026-12-22/);
assert.match(html, /noon UTC/i);
assert.match(html, /6th\/8th\/12th from natal Sun/);
assert.match(html, /Sun trines \(1st\/5th\/9th\)/);
assert.match(html, /6th\/8th\/12th from natal Moon/);
assert.match(html, /Business naming condition/);
assert.match(html, /Other-person and name-sign data are not supplied/);
assert.match(html, /6th: Virgo 3\/8/);
console.log('Ashtakavarga Sun and Moon tests passed');