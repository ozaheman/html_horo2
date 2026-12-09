// Regression test for shared D2/D3/D9 sign calculation and Chhidra Khar parity.
// Run: node tests/chhidra_varga_consistency_test.js
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const SIGNS = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const LORDS = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const PLANETS = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const root = path.join(__dirname, '..');
const navSource = fs.readFileSync(path.join(root, 'src/predictions/divisional/navamsha_analysis.js'), 'utf8');
const chhidraSource = fs.readFileSync(path.join(root, 'src/predictions/analysis/violent_death_ext.js'), 'utf8');

function expectedSign(lon, division) {
  const n = ((lon % 360) + 360) % 360;
  const sign = Math.floor(n / 30);
  const degree = n % 30;
  if (division === 2) return sign % 2 === 0 ? (degree < 15 ? 4 : 3) : (degree < 15 ? 3 : 4);
  if (division === 3) return (sign + Math.floor(degree / 10) * 4) % 12;
  if (division === 9) {
    const starts = [0,9,6,3,0,9,6,3,0,9,6,3];
    return (starts[sign] + Math.min(8, Math.floor(degree / (30 / 9)))) % 12;
  }
  return null;
}

function makeContext(withDivLon) {
  const context = {
    console,
    ASTRO_CONSTANTS: { SIGN_LORDS: LORDS, SIGNS, PLANETS },
    I18N: { current: 'en' }
  };
  if (withDivLon) {
    context.divLon = (lon, division) => {
      const sign = Math.floor(lon / 30) % 12;
      const degree = lon % 30;
      let target;
      if (division === 2) target = sign % 2 === 0 ? (degree < 15 ? 4 : 3) : (degree < 15 ? 3 : 4);
      else if (division === 3) target = (sign + Math.floor(degree / 10) * 4) % 12;
      else if (division === 9) target = ( [0,9,6,3,0,9,6,3,0,9,6,3][sign] + Math.floor(degree / (30 / 9)) ) % 12;
      else return lon;
      const multiplier = division;
      return ((target * 30 + (degree * multiplier) % 30) % 360 + 360) % 360;
    };
  }
  context.window = context;
  vm.createContext(context);
  vm.runInContext(navSource, context);
  return context;
}

let resolverChecks = 0;
for (const withDivLon of [false, true]) {
  const context = makeContext(withDivLon);
  for (let i = 0; i < 36000; i++) {
    const lon = i / 100;
    for (const division of [2, 3, 9]) {
      const actual = context.NAVAMSHA_ANALYSIS.getVargaSign(lon, division);
      const expected = expectedSign(lon, division);
      if (actual !== expected) throw new Error(`D${division} mismatch at ${lon}: ${actual} !== ${expected}`);
      resolverChecks++;
    }
  }
}

const context = makeContext(false);
vm.runInContext(chhidraSource, context);
let chartChecks = 0;
for (let i = 0; i < 360; i++) {
  const ascLon = (i * 1.003 + 0.17) % 360;
  const moonLon = (i * 2.017 + 7.23) % 360;
  const planets = {};
  PLANETS.forEach((planet, index) => {
    const lon = (index * 43.71 + i * 0.131 + 3.2) % 360;
    planets[planet] = { sid: lon, longitude: lon };
  });
  planets.Moon = { sid: moonLon, longitude: moonLon };
  const asc = { sid: ascLon, longitude: ascLon, sn: Math.floor(ascLon / 30) };
  const navamsha = context.NAVAMSHA_ANALYSIS.calculate(planets, asc);
  const chhidra = context.VIOLENT_DEATH_EXT.analyzeTechnical({ planets, asc });
  if (navamsha.Khar22Lord !== chhidra.kharaLord) throw new Error(`22nd Drekkana mismatch for chart ${i}`);
  if (navamsha.Khar64Lord !== chhidra.nav64Lord) throw new Error(`64th Navamsa mismatch for chart ${i}`);
  chartChecks++;
}

// Exercise the Chhidra module's standalone fallback with NAVAMSHA_ANALYSIS absent.
const fallbackContext = {
  console,
  I18N: { current: 'en' }
};
fallbackContext.window = fallbackContext;
vm.createContext(fallbackContext);
vm.runInContext(chhidraSource, fallbackContext);
let fallbackChecks = 0;
for (let i = 0; i < 36000; i++) {
  const lon = i / 100;
  const actual = fallbackContext.VIOLENT_DEATH_EXT.analyzeTechnical({
    planets: { Moon: { sid: lon, longitude: lon } },
    asc: { sid: (lon + 23.5) % 360, longitude: (lon + 23.5) % 360, sn: Math.floor(((lon + 23.5) % 360) / 30) }
  });
  const moonD9 = expectedSign(lon, 9);
  const expected64Sign = (moonD9 + 63) % 12;
  const expected64Lord = LORDS[expected64Sign];
  const ascLon = (lon + 23.5) % 360;
  const expectedKharaSign = expectedSign((ascLon + 210) % 360, 3);
  const expectedKharaLord = LORDS[expectedKharaSign];
  if (actual.nav64Lord !== expected64Lord) throw new Error(`Standalone D9 fallback mismatch at ${lon}: ${actual.nav64Lord} !== ${expected64Lord}`);
  if (actual.kharaLord !== expectedKharaLord) throw new Error(`Standalone D3 fallback mismatch at ${lon}: ${actual.kharaLord} !== ${expectedKharaLord}`);
  fallbackChecks++;
}

console.log(`PASS: ${resolverChecks} D2/D3/D9 resolver checks; ${chartChecks} cross-module chart checks; ${fallbackChecks} standalone D9 fallback checks.`);
