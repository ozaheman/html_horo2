// Run: node tests/spouse_name_test.js  (checks SPOUSE_NAME_EXT against the two case studies in the Vedic Siddhanta PDF)
const path = require('path');
require(path.join(__dirname, '../src/predictions/jaimini/jemini_prediction.js'));
require(path.join(__dirname, '../src/features/marriage/spouse_name_ext.js'));
const S = globalThis.SPOUSE_NAME_EXT; let n = 0, fail = 0;
const AB = { Ar:0,Ta:1,Ge:2,Cn:3,Le:4,Vi:5,Li:6,Sc:7,Sg:8,Cp:9,Aq:10,Pi:11 }, L = (s, d) => AB[s] * 30 + d;
const eq = (name, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) { fail++; console.log('FAIL', name, 'got', JSON.stringify(got), 'want', JSON.stringify(want)); } else console.log('ok  ', name); };
const mk = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { longitude: v }]));

// Upapada: Aries lagna, Jupiter (lord of 12th Pisces) in Leo -> Capricorn
const u = S.upapada(0, { Jupiter: { signIndex: 4 } }); eq('UL Aries lagna, Jupiter in Leo = Capricorn', u.sign, 9);
// Kendra exception: Aries lagna, Jupiter in its own Pisces -> count lands on Pisces itself -> 10th from it = Sagittarius
eq('UL exception (lord in own 12th sign)', S.upapada(0, { Jupiter: { signIndex: 11 } }).sign, 8);

// Case 1: Aquarius lagna, 7th lord Sun in Pisces (PBh pada 4), star lord Jupiter in Libra, Swati pada 3, Venus (dispositor) in 12th
const c1 = mk({ Sun: L('Pi', 2), Moon: L('Sc', 10), Mars: L('Sc', 25), Mercury: L('Aq', 5), Jupiter: L('Li', 15), Venus: L('Cp', 5), Saturn: L('Sc', 27), Rahu: L('Sg', 5), Ketu: L('Ge', 5) });
const r1 = S.analyze(c1, { sn: 10, deg: 12 });
eq('Case1 7th lord = Sun', r1.chain.lord7.planet, 'Sun');
eq('Case1 7th lord nakshatra Purva Bhadrapada pada 4', [r1.chain.lord7.nak.name, r1.chain.lord7.nak.pada], ['Purva Bhadrapada', 4]);
eq('Case1 star lord Jupiter in Swati pada 3, akshar Ro', [r1.chain.starLord.planet, r1.chain.starLord.nak.name, r1.chain.starLord.nak.pada, r1.chain.starLord.nak.syllable], ['Jupiter', 'Swati', 3, 'Ro']);
eq('Case1 star lord in 9th house', r1.chain.starLord.house, 9);
eq('Case1 dispositor Venus in 12th', [r1.chain.dispositor.planet, r1.chain.dispositor.house], ['Venus', 12]);
eq('Case1 top letter R', r1.letters[0].letter, 'R');

// Case 2: Capricorn lagna, 7th lord Moon in Taurus (Krittika), star lord Sun in Virgo Hasta pada 1, Mercury in 10th (Libra)
const c2 = mk({ Sun: L('Vi', 11), Moon: L('Ta', 5), Mars: L('Ge', 20), Mercury: L('Li', 12), Jupiter: L('Vi', 25), Venus: L('Le', 8), Saturn: L('Vi', 15), Rahu: L('Cn', 20), Ketu: L('Cp', 20) });
const r2 = S.analyze(c2, { sn: 9, deg: 10 });
eq('Case2 7th lord = Moon in the 5th house', [r2.chain.lord7.planet, r2.chain.lord7.house], ['Moon', 5]);
eq('Case2 Moon in Krittika pada 3', [r2.chain.lord7.nak.name, r2.chain.lord7.nak.pada], ['Krittika', 3]);
eq('Case2 star lord Sun in Hasta, 9th house, dual sign', [r2.chain.starLord.nak.name, r2.chain.starLord.house, r2.chain.starLord.modality], ['Hasta', 9, 'Dual']);
eq('Case2 Hasta group holds "Na" (Navneeta)', r2.chain.starLord.nak.group.includes('Na'), true);
eq('Case2 dispositor Mercury in 10th (meets via work)', [r2.chain.dispositor.planet, r2.chain.dispositor.house], ['Mercury', 10]);
eq('Case2 dual sign -> two-part name hint', r2.nameShape.length > 0, true);
console.log(`\n${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
