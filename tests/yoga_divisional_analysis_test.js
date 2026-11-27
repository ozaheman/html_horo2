const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const context = {
  window: {
    YOGAS_DATA: [
      { name: 'D1-only', varga: 1, evaluate: () => true },
      { name: 'D9-only', varga: 9, evaluate: () => true }
    ]
  },
  console
};

vm.runInNewContext(
  fs.readFileSync(path.join(__dirname, '..', 'src', 'features', 'yogas', 'yoga_divisional_analysis.js'), 'utf8'),
  context,
  { filename: 'yoga_divisional_analysis.js' }
);

const asc = { sn: 0, deg: 0 };
const planets = {
  Moon: { sn: 0, sign: 'Aries', deg: 10, house: 1 }
};
const d9Planets = context.calculateDivisionalChartPlanets(planets, 9, asc);
assert.strictEqual(d9Planets.Moon.sn, 3);
assert.strictEqual(d9Planets.Moon.house, 4);

const formations = context.analyzeYogasAcrossDivisionalCharts({ asc, planets });
assert.deepStrictEqual(
  Array.from(formations[1].detectedYogas, yoga => yoga.name),
  ['D1-only']
);
assert.deepStrictEqual(
  Array.from(formations[9].detectedYogas, yoga => yoga.name),
  ['D9-only']
);

console.log('Divisional yoga analysis tests passed.');
