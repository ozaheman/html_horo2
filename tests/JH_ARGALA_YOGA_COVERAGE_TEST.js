const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const root = __dirname + '/..';

global.window = global;
global.self = global;
global.document = { readyState: 'loading', addEventListener() {} };
for (const file of [
  'src/core/constant.js',
  'src/core/jyotish_shared_engine.js',
  'src/data/yogas_data.js',
  'src/features/yogas/yoga_engine.js',
  'src/features/yogas/yoga_implementations.js',
  'src/features/yogas/jh_reference_yogas.js'
]) vm.runInThisContext(fs.readFileSync(root + '/' + file, 'utf8'), { filename: file });

const html = fs.readFileSync(root + '/index.html', 'utf8');
const main = fs.readFileSync(root + '/assets/js/main.js', 'utf8');
const worker = fs.readFileSync(root + '/src/predictions/ui/panel_worker.js', 'utf8');
assert(html.includes('id="chkShowArgala"'), 'Argala checkbox missing');
assert(html.includes('id="chkShowAllArudhas"'), 'All Arudhas checkbox missing');
assert(html.includes('id="chkShowGrahaArudhas"'), 'Graha Arudhas checkbox missing');
assert(main.includes('JYOTISH_SHARED_ENGINE?.argalaForSign'), 'main Argala is not using shared engine');
assert(main.includes('JYOTISH_SHARED_ENGINE?.allArudhaPadas'), 'main Arudhas are not using shared engine');
assert(html.includes('id="argalaDetailPanel"'), 'Argala detail panel missing');
assert(main.includes('function computeArgalaForSign'), 'Argala calculator missing');
assert(main.includes('installArgalaChartInteraction'), 'clickable sign interaction missing');
assert(main.includes('data-argala-sign="${i}"'), 'all-sign Argala selector is missing');
assert(main.includes('DCHART_TYPES.find(x=>String(x.d)===String(CURRENT_DIV))'), 'Argala panel does not identify active chart');
assert(fs.readFileSync(root + '/src/core/jyotish_shared_engine.js','utf8').includes('Argala prevails by count') && fs.readFileSync(root + '/src/core/jyotish_shared_engine.js','utf8').includes('Virodhargala prevails by count'), 'shared-engine count comparison missing');
global.SIGNS = ASTRO_CONSTANTS.SIGNS;
const argalaStart = main.indexOf('// ── Jaimini / Parashari Argala and Virodhargala');
const argalaEnd = main.indexOf('function drawDChart', argalaStart);
assert(argalaStart >= 0 && argalaEnd > argalaStart, 'Argala functions could not be isolated for test');
vm.runInThisContext(main.slice(argalaStart, argalaEnd), { filename: 'argala-runtime-extract.js' });
const argalaPlanets = {
  Sun:{sn:1,deg:5}, Moon:{sn:3,deg:5}, Mars:{sn:4,deg:5}, Mercury:{sn:10,deg:5},
  Jupiter:{sn:11,deg:5}, Venus:{sn:9,deg:5}, Saturn:{sn:8,deg:5}, Rahu:{sn:2,deg:5}, Ketu:{sn:1,deg:5}
};
const ar = computeArgalaForSign(0,argalaPlanets);
assert.deepStrictEqual(ar.groups.map(g=>[g.argala.length,g.virodha.length]), [[1,2],[1,1],[1,1],[1,1]]);
assert(ar.groups[0].status.includes('Virodhargala prevails'), 'Argala count-vs-obstruction comparison incorrect');
assert(ar.groups[0].quarterChecks.length===ar.groups[0].argala.length, 'Argala quarter refinement missing');
assert(ar.vipareetaArgala && typeof ar.vipareetaArgala.present==='boolean', 'Vipareeta Argala result missing');
const allPada=JYOTISH_SHARED_ENGINE.allArudhaPadas(0, {Mars:{sn:0},Venus:{sn:1},Mercury:{sn:2},Moon:{sn:3},Sun:{sn:4},Jupiter:{sn:8},Saturn:{sn:9},Rahu:{sn:10},Ketu:{sn:7}});
assert.strictEqual(allPada.length,12,'A1-A12 inventory incomplete');
assert(allPada.every(x=>x.status==='calculated'),'A1-A12 did not calculate with complete sign and co-lord data');
const grahaPada=JYOTISH_SHARED_ENGINE.allGrahaArudhas({Sun:{sn:11},Moon:{sn:2},Mars:{sn:0},Mercury:{sn:11},Jupiter:{sn:0},Venus:{sn:11},Saturn:{sn:0},Rahu:{sn:3},Ketu:{sn:9}},0);
assert.strictEqual(grahaPada.length,9,'Nine Graha Arudhas missing');
assert(grahaPada.every(x=>x.status==='calculated'),'Graha Arudha calculation incomplete for complete chart');
assert(allPada.every(x=>x.padaSign!==x.sourceSign && (x.padaSign-x.sourceSign+12)%12!==6),'Arudha exception did not move a pada off source/7th sign');
assert(worker.includes('JH-style Yoga & Dosha Summary'), 'Yoga/Dosha summary UI missing');
assert(worker.includes('Not evaluated'), 'Unknown rule state missing');
assert.strictEqual(JH_REFERENCE_YOGA_INVENTORY.length, 33);
assert.strictEqual(JH_REFERENCE_YOGA_COUNTS.general, 19);
assert.strictEqual(JH_REFERENCE_YOGA_COUNTS.adverse, 14);
assert.strictEqual(JH_REFERENCE_DOSHAS.length, 8);

const chart = { asc: { sn: 0, sign: 'Aries' }, planets: {} };
const planetNames = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
planetNames.forEach((name, i) => {
  chart.planets[name] = { sn: i, sign: ASTRO_CONSTANTS.SIGNS[i], deg: 5, sid: i * 30 + 5, house: i + 1, status: 'Neutral', nak: 'Ashwini' };
});
chart.planets.Rahu = { sn: 7, sign: 'Scorpio', deg: 10, sid: 220, house: 8 };
chart.planets.Ketu = { sn: 1, sign: 'Taurus', deg: 10, sid: 40, house: 2 };
for (const item of [...JH_REFERENCE_YOGA_INVENTORY, ...JH_REFERENCE_DOSHAS]) {
  const r = item.evaluate(chart);
  assert(r && typeof r.result === 'boolean' && typeof r.status === 'string', `${item.name} returned invalid status`);
}
const d1 = detectAllYogasInChart(chart, 'D1');
assert(d1.some(x => x.name === 'Nipuna Yoga'), 'Nipuna Yoga was not integrated into the app data');
assert(d1.some(x => x.name === 'Yoopa Yoga'), 'Yoopa Yoga was not integrated into the app data');
assert(d1.some(x => x.evaluationStatus === 'not_evaluated'), 'Not-evaluated coverage was not retained');
console.log('JH Argala/Yoga coverage tests passed.');
