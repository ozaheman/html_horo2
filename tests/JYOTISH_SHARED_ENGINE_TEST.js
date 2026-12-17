const assert = require('assert');
const path = require('path');
const root = path.join(__dirname, '..');
global.window = global; global.self = global;
require(path.join(root, 'src/core/constant.js'));
const E = require(path.join(root, 'src/core/jyotish_shared_engine.js'));
const planets = {
  Sun:{sn:0,deg:4,sid:4}, Moon:{sn:2,deg:12,sid:72}, Mars:{sn:4,deg:2,sid:122},
  Mercury:{sn:5,deg:18,sid:168}, Jupiter:{sn:8,deg:8,sid:248}, Venus:{sn:6,deg:9,sid:189},
  Saturn:{sn:10,deg:21,sid:321}, Rahu:{sn:1,deg:15,sid:45}, Ketu:{sn:7,deg:15,sid:225}
};
const chart={asc:{sn:0,sign:'Aries'},planets};
assert.equal(E.normalizeChart(chart).status,'ready');
assert.equal(E.normalizeChart({planets}).status,'not_evaluated');
assert.equal(E.houseFromAsc(chart,planets.Moon),3);
assert.equal(E.relativeHouse(planets.Moon,planets.Sun),11);
const padas=E.allArudhaPadas(chart.asc,planets);
assert.equal(padas.length,12);
assert(padas.every(p=>p.status==='calculated'));
assert.equal(E.suryaArudhas(planets).length,12);
assert.equal(E.chandraArudhas(planets).length,12);
for(const p of padas) assert.notEqual((p.padaSign-p.sourceSign+12)%12,6);
for(let s=0;s<12;s++){
  const a=E.argalaForSign(s,planets);
  assert.equal(a.status,'calculated');
  assert.equal(a.groups.length,4);
  assert(a.groups.every(g=>Array.isArray(g.argala)&&Array.isArray(g.virodha)&&Array.isArray(g.quarterChecks)));
}
console.log('Shared Jyotish engine tests passed.');
