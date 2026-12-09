// Run: node tests/integration_smoke_test.js  - loads the Jaimini panel with the new blocks and checks the HTML contains them
const path = require('path'), r = p => require(path.join(__dirname, '..', p));
r('src/predictions/jaimini/jemini_prediction.js'); r('src/predictions/deity/deity_ext.js'); r('src/features/marriage/spouse_name_ext.js'); r('src/predictions/analysis/step_by_step_ext.js');
const AB = { Ar:0,Ta:1,Ge:2,Cn:3,Le:4,Vi:5,Li:6,Sc:7,Sg:8,Cp:9,Aq:10,Pi:11 }, L = (s, d) => AB[s] * 30 + d;
const planets = { Sun: { sid: L('Le', 13.9) }, Moon: { sid: L('Sc', 12.4) }, Mars: { sid: L('Ge', 8.6) }, Mercury: { sid: L('Vi', 10.5) }, Jupiter: { sid: L('Ge', 20.8) }, Venus: { sid: L('Vi', 29.6) }, Saturn: { sid: L('Cp', 12.9), retro: true }, Rahu: { sid: L('Ar', 3.3) }, Ketu: { sid: L('Li', 3.3) } };
globalThis.BIRTH_ASC = { sn: 8, deg: 2.6 };
const a = globalThis.JEMINI_PREDICTION.generateJaiminiAnalysis(planets, 'Sagittarius', new Date(1930, 7, 30));
const html = globalThis.JEMINI_PREDICTION.generateJaiminiHTML(a);
const want = ['Ishta Devta', 'D10 Deities', 'Jyotirlinga', 'Upapada', 'first letter'];
let fail = 0; want.forEach(w => { const ok = html.includes(w); if (!ok) fail++; console.log(ok ? 'ok  ' : 'FAIL', 'Jaimini panel contains', w); });
const dis = globalThis.STEP_BY_STEP_EXT.renderForDiseasePanel({ planets, asc: globalThis.BIRTH_ASC, dasha: { md: 'Saturn' } });
const biz = globalThis.STEP_BY_STEP_EXT.renderForBusinessPanel({ planets, asc: globalThis.BIRTH_ASC, dasha: { md: 'Saturn' } });
[['disease panel', dis, 'Step-by-step disease reading'], ['business panel', biz, 'Step-by-step business and career reading'], ['business D10 step', biz, 'D10 deity of the Karmesha']].forEach(([n, h, w]) => { const ok = h.includes(w); if (!ok) fail++; console.log(ok ? 'ok  ' : 'FAIL', n, 'contains', w); });
const sp = globalThis.SPOUSE_NAME_EXT.renderForPanel({ planets, asc: globalThis.BIRTH_ASC }); const ok = sp.includes('Spouse name'); if (!ok) fail++; console.log(ok ? 'ok  ' : 'FAIL', 'marriage panel block');
process.exit(fail ? 1 : 0);
