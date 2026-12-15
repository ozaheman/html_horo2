const fs = require('fs');
const assert = require('assert');
const main = fs.readFileSync('assets/js/main.js','utf8');
const html = fs.readFileSync('index.html','utf8');
for (const p of ['Uranus','Neptune','Pluto']) {
  assert(main.includes(`${p}: { color:`), `${p} should have a planet config`);
  assert(main.includes(`'${p}': (jd) => outerPlanetGeoLon('${p}', jd)`), `${p} should have an offline ephemeris fallback`);
  assert(main.includes(`${p}: ${p==='Uranus'?7:p==='Neptune'?8:9}`), `${p} should use the Swiss Ephemeris planet id`);
}
for (const id of ['chkShowAL','chkShowUL','chkShowUpagrahas']) assert(html.includes(`id="${id}"`), `${id} control missing`);
assert(main.includes('function computeArudhaPada'), 'Arudha pada calculator missing');
assert(main.includes('function calculateUpagrahas()'), 'Upagraha calculator missing');
assert(main.includes('BPHS day/night eight-part method'), 'Gulika/Maandi method comment missing');
assert(!main.includes("return { Gulika: { sn: (dayIdx * 2) % 12 }, Mandi: { sn: (dayIdx * 2 + 1) % 12 } }"), 'Old fabricated Gulika/Maandi placeholder remains');
console.log('Horoscope outer-planet, Arudha and Upagraha checks passed');
