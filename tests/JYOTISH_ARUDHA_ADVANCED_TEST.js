const assert = require('assert');
const path = require('path');
const root = path.join(__dirname, '..');
global.window = global; global.self = global;
require(path.join(root, 'src/core/constant.js'));
const E = require(path.join(root, 'src/core/jyotish_shared_engine.js'));
const names=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
// Worked example structure from P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, §9.5.
const signs={Sun:11,Moon:2,Mars:0,Mercury:11,Jupiter:0,Venus:11,Saturn:0,Rahu:3,Ketu:9};
const planets={}; names.forEach(n=>planets[n]={sn:signs[n],deg:10});
const grahas=E.allGrahaArudhas(planets,0);
assert.equal(grahas.length,9);
assert(grahas.every(x=>x.status==='calculated'));
const byName=Object.fromEntries(grahas.map(x=>[x.planet,x]));
assert.equal(byName.Sun.signName,'Capricorn');
assert.equal(byName.Moon.signName,'Leo');
assert.equal(byName.Mars.signName,'Capricorn');
assert.equal(byName.Mercury.signName,'Gemini');
assert.equal(byName.Jupiter.signName,'Aquarius');
assert.equal(byName.Venus.signName,'Taurus');
assert.equal(byName.Saturn.signName,'Cancer');
assert.equal(byName.Rahu.signName,'Virgo');
assert.equal(byName.Ketu.signName,'Virgo');
// Co-lord rule: if one co-lord occupies its own sign, choose the other.
const dual={...planets,Mars:{sn:7,deg:3},Ketu:{sn:0,deg:18},Saturn:{sn:10,deg:2},Rahu:{sn:4,deg:24}};
assert.equal(E.resolveCoLord(7,dual).lord,'Ketu');
assert.equal(E.resolveCoLord(10,dual).lord,'Rahu');
// Rasi drishti: movable -> non-adjacent fixed; fixed -> non-adjacent movable; dual -> dual.
assert.equal(E.rasiAspects(0,4),true); // Aries -> Leo
assert.equal(E.rasiAspects(0,1),false); // adjacent Taurus excluded
assert.equal(E.rasiAspects(1,3),true); // Taurus -> Cancer
assert.equal(E.rasiAspects(1,0),false); // adjacent Aries excluded
assert.equal(E.rasiAspects(2,5),true); // Gemini -> Virgo
assert.equal(E.rasiAspects(2,0),false);
// Incomplete chart must never be converted to a negative result.
assert.equal(E.grahaArudha('Mars',{Mars:{sn:0}}).status,'not_evaluated');
console.log('Advanced Arudha and co-lord tests passed.');
