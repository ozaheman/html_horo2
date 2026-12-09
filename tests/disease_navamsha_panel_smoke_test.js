// Disease / Navamsha module-level integration smoke test.
// Run from project root: node tests/disease_navamsha_panel_smoke_test.js
// Uses synthetic chart data; this is not a substitute for browser testing with a saved chart.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const root = path.join(__dirname, '..');
const SIGNS = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const SIGN_LORDS = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const PLANETS = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const context = {
  console,
  ASTRO_CONSTANTS: { SIGNS, SIGN_LORDS, PLANETS, BENEFICS: ['Jupiter','Venus','Mercury','Moon'], MALEFICS: ['Sun','Mars','Saturn','Rahu','Ketu'] },
  I18N: { current: 'en' },
  PREDICTION_ANALYSIS: null
};
context.window = context;
vm.createContext(context);
const modules = [
  'src/predictions/analysis/disease_predictor.js',
  'src/predictions/divisional/navamsha_analysis.js',
  'src/predictions/analysis/end_of_life_ext.js',
  'src/predictions/analysis/violent_death_ext.js'
];
for (const file of modules) vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
const planets = {};
PLANETS.forEach((name, i) => {
  const longitude = (i * 41.7 + 13.2) % 360;
  planets[name] = { sid: longitude, longitude, sn: Math.floor(longitude / 30), house: (i % 12) + 1 };
});
const ascLongitude = 121.234;
const asc = { sid: ascLongitude, longitude: ascLongitude, sn: 4, sign: 'Leo', deg: 1.234 };
const report = context.DISEASE_PREDICTOR.generateReport(planets, asc, { md: 'Saturn', ad: 'Venus', pd: 'Moon' });
const diseaseHtml = context.DISEASE_PREDICTOR.renderHTML(report);
const endHtml = context.END_OF_LIFE_EXT.renderForPanel({ planets, asc });
const circumstancesHtml = context.VIOLENT_DEATH_EXT.renderForPanel({ planets, asc });
const navamsha = context.NAVAMSHA_ANALYSIS.calculate(planets, asc);
function assert(condition, message) { if (!condition) throw new Error(message); }
assert(diseaseHtml.includes('Disease Predictor'), 'Disease Predictor HTML not generated');
assert(endHtml.includes('End-of-life tendencies'), 'End-of-life research card not generated');
assert(circumstancesHtml.includes('chhidraResearchCard'), 'Chhidra research card not generated');
assert(circumstancesHtml.includes('deathCircumstancesResearchCard'), 'Circumstances research card not generated');
assert(navamsha.Khar22Lord && navamsha.Khar64Lord, 'Navamsha Khar values missing');
// Partial chart: exact longitudes absent. Research card must report unavailable rather than crash.
const partialHtml = context.VIOLENT_DEATH_EXT.renderForPanel({ planets: { Moon: { sn: 4 }, Mars: { sn: 2 } }, asc: { sn: 4 } });
assert(partialHtml.includes('exact Ascendant or Moon longitude missing'), 'Missing-longitude notice not shown');
// Verify the page loads the modules required by the Disease tab and loads the shared Navamsha module first.
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const order = ['src/predictions/analysis/disease_predictor.js', 'src/predictions/divisional/navamsha_analysis.js', 'src/predictions/analysis/end_of_life_ext.js', 'src/predictions/analysis/violent_death_ext.js'];
const positions = order.map(s => index.indexOf(s));
assert(positions.every(p => p >= 0), 'One or more required scripts are missing from index.html');
assert(positions[0] < positions[1] && positions[1] < positions[2] && positions[2] < positions[3], 'Required script load order changed');
console.log('PASS: Disease report, end-of-life card, circumstances/Chhidra cards, Navamsha Khar values, incomplete-chart fallback, and index script order.');
