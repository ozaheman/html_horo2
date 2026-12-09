// Run: node tests/step_by_step_test.js  (checks STEP_BY_STEP_EXT against the worked examples in the lecture notes)
const path = require('path');
require(path.join(__dirname, '../src/predictions/jaimini/jemini_prediction.js'));
require(path.join(__dirname, '../src/predictions/deity/deity_ext.js'));
require(path.join(__dirname, '../src/predictions/analysis/step_by_step_ext.js'));
const S = globalThis.STEP_BY_STEP_EXT; let n = 0, fail = 0;
const eq = (name, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) { fail++; console.log('FAIL', name, 'got', JSON.stringify(got), 'want', JSON.stringify(want)); } else console.log('ok  ', name); };
const AB = { Ar:0,Ta:1,Ge:2,Cn:3,Le:4,Vi:5,Li:6,Sc:7,Sg:8,Cp:9,Aq:10,Pi:11 }, L = (s, d) => AB[s] * 30 + d;
const mk = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { longitude: v }]));

// Lecture case: Cancer lagna. Bu (3,12) in Rohini; Sa (7,8) in Mula.
const ch = mk({ Sun: L('Ge', 10), Moon: L('Vi', 15), Mars: L('Cp', 5), Mercury: L('Ta', 17), Jupiter: L('Ar', 8), Venus: L('Ta', 25), Saturn: L('Sg', 5), Rahu: L('Aq', 3), Ketu: L('Le', 3) });
ch.Saturn.retro = true;
const r = S.analyze(ch, { sn: 3, deg: 10 });
eq('Cancer lagna strong marakas = Mercury & Saturn', r.maraka.strong.map(s => s.planet).sort(), ['Mercury', 'Saturn']);
eq('Mercury houses 3 & 12', r.maraka.strong.find(s => s.planet === 'Mercury').houses, [3, 12]);
eq('Saturn houses 7 & 8', r.maraka.strong.find(s => s.planet === 'Saturn').houses, [7, 8]);
const rows = Object.fromEntries(r.maraka.rows.map(x => [x.planet, x]));
eq('Mercury in Rohini', rows.Mercury.nak.name, 'Rohini'); eq('Saturn in Mula', rows.Saturn.nak.name, 'Mula');
eq('Convergence on the lower limbs (legs)', r.maraka.convergence && r.maraka.convergence.region, 'legs');
eq('Video school: Rohini = Calves, Mula = Both feet', [rows.Mercury.organB, rows.Saturn.organB], ['Calves (lower leg)', 'Both feet / legs']);

// Aquarius lagna: Jupiter (2,11) in Rohini; Moon (6th lord) in Ashwini.
const ch2 = mk({ Sun: L('Sg', 10), Moon: L('Ar', 5), Mars: L('Sc', 20), Mercury: L('Sg', 20), Jupiter: L('Ta', 15), Venus: L('Cp', 8), Saturn: L('Aq', 12), Rahu: L('Ge', 3), Ketu: L('Sg', 3) });
const r2 = S.analyze(ch2, { sn: 10, deg: 5 });
eq('Aquarius lagna: Jupiter is strong maraka (2 and 11)', r2.maraka.strong.map(s => s.planet + s.houses.join('/')), ['Jupiter2/11']);
eq('Moon is lord of 6th (house 6 ledger lord)', r2.houses[6].lord, 'Moon');

// Nakshatra layer: Moon in Ashwini -> karma Magha, sanghatik Vishakha
const r3 = S.analyze(ch2, { sn: 10, deg: 5 });
eq('Karma nakshatra of Ashwini = Magha', r3.nak.karma.name, 'Magha'); eq('Sanghatik of Ashwini = Vishakha', r3.nak.sanghatik.name, 'Vishakha');

// 73rd navamsha: Libra lagna example. D9 lagna Aquarius -> Saturn. Build a chart whose lagna navamsha is Aquarius.
// Libra 0-3°20 is navamsha 1 = Libra; Aquarius is the 5th navamsha from Libra? Libra is an air sign: navamshas start from Libra -> Aquarius is index 4 -> Libra 13°20-16°40.
const ch4 = mk({ Sun: L('Ge', 5), Moon: L('Ge', 9), Mars: L('Cp', 3), Mercury: L('Ge', 20), Jupiter: L('Vi', 10), Venus: L('Li', 25), Saturn: L('Ge', 15), Rahu: L('Pi', 3), Ketu: L('Vi', 3) });
const r4 = S.analyze(ch4, { sn: 6, deg: 14 });
eq('73rd navamsha: D9 lagna Aquarius, lord Saturn', [r4.n73.d9Lagna, r4.n73.lord], ['Aquarius', 'Saturn']);
eq('Saturn also in the 9th (Gemini) -> double booster', [r4.n73.lordHouse, r4.n73.double], [9, true]);

// Deeptamsha: Jupiter 19 + Moon 8 (limit 10.5, gap 11 -> faint); Mars 5 + Venus 9 (limit 7.5, gap 4 -> full)
const ch5 = mk({ Sun: L('Le', 1), Moon: L('Cn', 8), Mars: L('Sg', 5), Mercury: L('Vi', 3), Jupiter: L('Cn', 19), Venus: L('Sg', 9), Saturn: L('Aq', 10), Rahu: L('Ge', 3), Ketu: L('Sg', 3) });
const r5 = S.analyze(ch5, { sn: 0, deg: 5 });
const dm = Object.fromEntries(r5.deep.map(d => [d.pair.join('+'), d]));
eq('Moon+Jupiter gap 11 > limit 10.5 -> not full', dm['Moon+Jupiter'] && dm['Moon+Jupiter'].full, false);
eq('Mars+Venus gap 4 <= 7.5 -> full', dm['Mars+Venus'] && dm['Mars+Venus'].full, true);

// Render does not throw and returns HTML for all three panels
const html = [S.renderForDiseasePanel, S.renderForBusinessPanel, S.renderForStepsPanel].map(f => f({ planets: ch, asc: { sn: 3, deg: 10 }, dasha: { md: 'Saturn', ad: 'Mercury' } }));
eq('three panels render HTML', html.map(h => h.length > 500), [true, true, true]);
console.log(`\n${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
