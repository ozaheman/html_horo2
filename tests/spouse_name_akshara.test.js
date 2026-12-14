const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../src/features/marriage/spouse_name_analysis.js'), 'utf8');
const sandbox = { window: {}, document: { getElementById: () => null } };
vm.runInNewContext(source, sandbox);
const api = sandbox.window.SPOUSE_NAME_ANALYSIS;
const expected = [
 ['chu','che','cho','la'],['li','lu','le','lo'],['a','i','u','e'],['o','va','vi','vu'],
 ['ve','vo','ka','ki'],['ku','gha','ng','chha'],['ke','ko','ha','hi'],['hu','he','ho','da'],
 ['di','du','de','do'],['ma','mi','mu','me'],['mo','ta','ti','tu'],['te','to','pa','pi'],
 ['pu','sha','na','tha'],['pe','po','ra','ri'],['ru','re','ro','ta'],['ti','tu','te','to'],
 ['na','ni','nu','ne'],['no','ya','yi','yu'],['ye','yo','bha','bhi'],['bhu','dha','pha','dha'],
 ['bhe','bho','ja','ji'],['ju','je','jo','gha'],['ga','gi','gu','ge'],['go','sa','si','su'],
 ['se','so','da','di'],['du','tha','jha','na'],['de','do','cha','chi']
];
assert.equal(expected.length, 27);
for (let n = 0; n < 27; n++) for (let p = 0; p < 4; p++) {
  const longitude = n * (360/27) + p * (360/27/4) + 1e-9;
  const got = api.nakPada(longitude);
  assert.equal(got.index, n, `nakshatra index ${n}`);
  assert.equal(got.pada, p + 1, `pada ${p+1} in ${n}`);
  assert.equal(got.akshara, expected[n][p], `akshara ${n}/${p+1}`);
  assert.ok(got.nakshatraLord);
}
assert.equal(api.nakPada(0).akshara, 'chu');
assert.equal(api.nakPada(360).akshara, 'chu');
assert.equal(api.nakPada(-1).name, 'Revati');
assert.equal(api.nakPada(360/27).pada, 1);
assert.equal(api.nakPada(360/27).name, 'Bharani');
assert.equal(api.nakPada(360/27/4).pada, 2);
assert.equal(api.nakPada(NaN), null);
const d1 = { asc: { sid: 0, sn: 0 }, planets: {
 Sun:{sid:10,sn:0}, Moon:{sid:40,sn:1}, Mars:{sid:70,sn:2}, Mercury:{sid:100,sn:3},
 Jupiter:{sid:130,sn:4}, Venus:{sid:160,sn:5}, Saturn:{sid:190,sn:6}
}};
const d9 = { asc:{sid:0,sn:0}, planets:{Mars:{sid:20,sn:0}, Venus:{sid:40,sn:1}, Jupiter:{sid:80,sn:2}} };
const result = api.analyzeChart({d1,d9});
assert.ok(result.indicators.some(x => x.label === 'D1 7th lord' && x.chart === 'D1'));
assert.ok(result.indicators.some(x => x.label === 'Darakaraka (7-karaka)'));
assert.ok(result.indicators.some(x => x.label === 'D9 7th lord cross-check' && x.chart === 'D9'));
assert.ok(result.indicators.every(x => x.nakshatraLord && x.longitude >= 0 && x.longitude < 360));
assert.ok(result.candidates.length > 0);
assert.match(api.compareName('', result.candidates).status, /No spouse name entered/);

// Roman/IAST normalization and Devanagari opening-syllable matching.
assert.equal(api.normalizeOpeningName('Śānti').key, 'shanti');
assert.equal(api.normalizeOpeningName('Ṭhākur').key, 'thakur');
assert.equal(api.devanagariToRoman('चूड़ामणि'), 'chudamani');
assert.equal(api.devanagariToRoman('छाया'), 'chhaya');
assert.equal(api.devanagariToRoman('शिव'), 'shiva');
const devMatch = api.compareName('चूड़ामणि', [{akshara:'chu'}, {akshara:'la'}]);
assert.deepEqual(Array.from(devMatch.matches), ['chu']);
assert.equal(devMatch.script, 'Devanagari');
const iastMatch = api.compareName('Śānti', [{akshara:'sha'}, {akshara:'chu'}]);
assert.deepEqual(Array.from(iastMatch.matches), ['sha']);
assert.equal(iastMatch.script, 'Roman / IAST');
const noMatch = api.compareName('Ramesh', [{akshara:'chu'}]);
assert.equal(noMatch.matches.length, 0);
assert.match(noMatch.status, /does not indicate incompatibility/);

console.log('Spouse name tests passed: all 108 padas, boundaries, D1/D9 tags, Roman/IAST and Devanagari matching.');
