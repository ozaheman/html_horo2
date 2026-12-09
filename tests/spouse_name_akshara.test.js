const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname, '../src/features/marriage/spouse_name_analysis.js'), 'utf8');
const sandbox = { window: {}, document: { getElementById: () => null } };
vm.runInNewContext(source, sandbox);
const api = sandbox.window.SPOUSE_NAME_ANALYSIS;
assert.equal(api.nakPada(0).akshara, 'chu');
assert.equal(api.nakPada(13.34).akshara, 'li');
assert.equal(api.nakPada(360).akshara, 'chu');
const d1 = { asc: { sid: 0, sn: 0 }, planets: {
 Sun:{sid:10,sn:0}, Moon:{sid:40,sn:1}, Mars:{sid:70,sn:2}, Mercury:{sid:100,sn:3},
 Jupiter:{sid:130,sn:4}, Venus:{sid:160,sn:5}, Saturn:{sid:190,sn:6}
}};
const d9 = { asc:{sid:0,sn:0}, planets:{Mars:{sid:20,sn:0}, Venus:{sid:40,sn:1}, Jupiter:{sid:80,sn:2}} };
const result = api.analyzeChart({d1,d9});
assert.ok(result.indicators.some(x => x.label === 'D1 7th lord'));
assert.ok(result.indicators.some(x => x.label === 'Darakaraka (7-karaka)'));
assert.ok(result.indicators.some(x => x.label === 'D9 7th lord cross-check'));
assert.ok(result.candidates.length > 0);
assert.match(api.compareName('', result.candidates).status, /No spouse name entered/);
console.log('Spouse name Akshara tests passed.');
