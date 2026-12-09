// Run: node tests/deity_test.js   (checks DEITY_EXT against the charts shown in the supplied PDFs)
const path = require('path');
require(path.join(__dirname, '../src/predictions/jaimini/jemini_prediction.js'));
require(path.join(__dirname, '../src/predictions/deity/deity_ext.js'));
const D = globalThis.DEITY_EXT; let fail = 0, n = 0;
const AB = { Ar:0,Ta:1,Ge:2,Cn:3,Le:4,Vi:5,Li:6,Sc:7,Sg:8,Cp:9,Aq:10,Pi:11 };
const L = (s, d, m = 0) => AB[s] * 30 + d + m / 60;
const eq = (name, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) { fail++; console.log('FAIL', name, 'got', got, 'want', want); } else console.log('ok  ', name); };

// --- "Deities of the Dasamsa Chart" slides: deity of the D1 degree ---
eq('Lincoln lagna (Aq 0°54) Indra', D.dasamshaDeity(L('Aq', 0, 54)).name, 'Indra');
eq('Trump lagna (Le 6°51) Yama', D.dasamshaDeity(L('Le', 6, 51)).name, 'Yama');
eq('Trump Sun (Ta 29°50) Indra', D.dasamshaDeity(L('Ta', 29, 50)).name, 'Indra');
eq('Buffett lagna (Sg 2°38) Indra', D.dasamshaDeity(L('Sg', 2, 38)).name, 'Indra');
eq('Buffett Sun (Le 13°53) Varuna', D.dasamshaDeity(L('Le', 13, 53)).name, 'Varuna');
eq('Buffett Jupiter (Ge 20°48) Kubera', D.dasamshaDeity(L('Ge', 20, 48)).name, 'Kubera');
eq('Buffett Mercury (Vi 10°31) Kubera', D.dasamshaDeity(L('Vi', 10, 31)).name, 'Kubera');
eq('Aurobindo lagna (Cn 23°13) Yama', D.dasamshaDeity(L('Cn', 23, 13)).name, 'Yama');
eq('Churchill lagna (Vi 7°51) Isana', D.dasamshaDeity(L('Vi', 7, 51)).name, 'Isana');
eq('Hitler lagna (Li 4°27) Agni', D.dasamshaDeity(L('Li', 4, 27)).name, 'Agni');
eq('Bruce Lee lagna (Sc 13°10) Vayu', D.dasamshaDeity(L('Sc', 13, 10)).name, 'Vayu');
eq('Rajiv Gandhi lagna (Le 15°00) Vayu', D.dasamshaDeity(L('Le', 15, 0)).name, 'Vayu');
eq('Dudko lagna (Ge 16°43) Vayu', D.dasamshaDeity(L('Ge', 16, 43)).name, 'Vayu');
eq('Schwarzenegger lagna (Ge 25°59) Brahma', D.dasamshaDeity(L('Ge', 25, 59)).name, 'Brahma');
eq('Mother Teresa lagna (Sg 1°41) Indra', D.dasamshaDeity(L('Sg', 1, 41)).name, 'Indra');
eq('Modi Sun (Vi 0°39) Ananta', D.dasamshaDeity(L('Vi', 0, 39)).name, 'Ananta');
// Known mismatch with the slides (documented in docs/DEITY_AND_SPOUSE_NAME_UPDATE.md): Lennon lagna Pi 27°12 -> Indra here, slide says Agni; Modi lagna Sc 16°12 -> Varuna here, slide says Ananta.

// --- "Deities" PDF: Ishta Devta worked examples ---
const ex1 = { Sun: L('Cp',8,2), Moon: L('Aq',4,43), Mars: L('Aq',13,47), Mercury: L('Cp',22,58), Jupiter: L('Cn',25,33), Venus: L('Cp',29,30), Saturn: L('Sc',8,45), Rahu: L('Vi',18,33), Ketu: L('Pi',18,33) };
const r1 = D.ishtaDevta(Object.fromEntries(Object.entries(ex1).map(([k, v]) => [k, { longitude: v }])));
eq('Ishta ex1 AK Venus', r1.ak, 'Venus'); eq('Ishta ex1 Karakamsa Virgo', r1.karakamsa, 'Virgo');
eq('Ishta ex1 12th Leo empty -> Sun', r1.sources, ['Sun']);
const ex2 = { Sun: L('Sc',17,39), Moon: L('Cn',8,34), Mars: L('Sc',23,58), Mercury: L('Sc',1,7), Jupiter: L('Li',10,59), Venus: L('Sc',6,58), Saturn: L('Aq',0,59), Rahu: L('Sc',9,14), Ketu: L('Ta',9,14) };
const r2 = D.ishtaDevta(Object.fromEntries(Object.entries(ex2).map(([k, v]) => [k, { longitude: v }])));
eq('Ishta ex2 AK Mars', r2.ak, 'Mars'); eq('Ishta ex2 12th from Karakamsa (Aq) = Capricorn with Jupiter', [r2.twelfthSign, r2.sources], ['Capricorn', ['Jupiter']]);

// --- Jyotirlinga: elongation 100.5 -> tithi 9, 4.5/12 = 37.5% elapsed -> Leo (avoids the exact 33.333 boundary)
const lg = D.jyotirlinga({ Sun: { longitude: 10 }, Moon: { longitude: 110.5 } });
eq('Tithi 9 (elong 100.5) paksha Shukla', [lg.tithi, lg.paksha], [9, 'Shukla']);
eq('Tithi 9 at 37.5% -> Leo', lg.tithiSign, 'Leo');
console.log(`\n${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
