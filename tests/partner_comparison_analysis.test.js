const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '../assets/js/main.js'), 'utf8');
function extractFunction(name) {
  const start = source.indexOf(`function ${name}(`);
  assert.notEqual(start, -1, `Missing ${name}`);
  const brace = source.indexOf('{', start);
  let depth = 0, quote = null, escaped = false;
  for (let i = brace; i < source.length; i++) {
    const ch = source[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') { quote = ch; continue; }
    if (ch === '{') depth++;
    if (ch === '}' && --depth === 0) return source.slice(start, i + 1);
  }
  throw new Error(`Unclosed function ${name}`);
}

const controls = {
  chkPartnerDhanagam: { checked: true },
  chkMoneyGainTrail: { checked: true },
  chkPartner64Navamsha: { checked: true }
};
const calls = [];
const windowStub = {
  GURU_TRIKONA_DHANAGAM: {
    computeDhanagamSets(planets, ascSn) {
      calls.push({ planets, ascSn });
      return { sets: [{ label: 'Dhanesh (2nd Lord)' }] };
    },
    evaluateMoment(sets, transit) {
      return { active: transit.sn === 2, matches: transit.sn === 2 ? [{ basis: 'Dhanesh (2nd Lord)', isPeak: true }] : [] };
    }
  }
};
const documentStub = { getElementById: id => controls[id] || null };
const norm360 = value => ((value % 360) + 360) % 360;
const functions = [
  extractFunction('isPartnerDhanagamEnabled'),
  extractFunction('comparisonLongitude'),
  extractFunction('comparisonAngularDistance'),
  extractFunction('getPartnerMiniAnalysis')
].join('\n');
const api = new Function('window', 'document', 'norm360', `${functions}; return { getPartnerMiniAnalysis };`)(windowStub, documentStub, norm360);

const person = {
  birth: { name: 'Native A' },
  natal: { d1: {
    asc: { sid: 0, sn: 0 },
    planets: { Moon: { sid: 30, sn: 1 }, Jupiter: { sid: 60, sn: 2 }, Venus: { sid: 90, sn: 3 } }
  } },
  transit: {
    Jupiter: { sid: 65, sn: 2, deg: 5, retro: false },
    Mars: { sid: 210, sn: 7, deg: 0 },
    Saturn: { sid: 240, sn: 8, deg: 0 }
  }
};
const result = api.getPartnerMiniAnalysis(person, { asc: { sid: 0, sn: 0 } });
assert.equal(calls.length, 1, 'Dhanagam sets should be computed from this native chart');
assert.equal(calls[0].ascSn, 0);
assert.equal(result.summary.dhanagam.active, true);
assert.ok(result.markers.some(marker => marker.kind === 'DG' && marker.house === 3));
assert.ok(result.markers.some(marker => marker.kind === '64' && marker.house === 8));
assert.ok(result.markers.some(marker => marker.kind === '64' && marker.house === 9));
assert.equal(result.summary.khar64.length, 2, 'Mars and Saturn should hit the Lagna and Moon 64th points');
const partnerB = {
  birth: { name: 'Partner B' },
  natal: { d1: { asc: { sid: 30, sn: 1 }, planets: { Moon: { sid: 60, sn: 2 }, Jupiter: { sid: 90, sn: 3 } } } },
  transit: { Jupiter: { sid: 65, sn: 2, deg: 5, retro: false } }
};
const partnerBResult = api.getPartnerMiniAnalysis(partnerB, { asc: { sid: 30, sn: 1 } });
assert.ok(partnerBResult.markers.some(marker => marker.kind === 'DG' && marker.house === 2), 'The selected partner must receive an independently calculated Dhanagam marker');
assert.equal(calls.length, 2, 'Each partner must calculate Dhanagam sets from their own natal chart');

controls.chkPartnerDhanagam.checked = false;
controls.chkPartner64Navamsha.checked = true;
const only64 = api.getPartnerMiniAnalysis(person, { asc: { sid: 0, sn: 0 } });
assert.ok(only64.markers.some(marker => marker.kind === '64'));
assert.equal(only64.markers.some(marker => marker.kind === 'DG'), false, 'Dhanagam can be disabled without disabling 64th Navamsha');

controls.chkPartnerDhanagam.checked = true;
controls.chkPartner64Navamsha.checked = false;
const onlyDhanagam = api.getPartnerMiniAnalysis(person, { asc: { sid: 0, sn: 0 } });
assert.ok(onlyDhanagam.markers.some(marker => marker.kind === 'DG'));
assert.equal(onlyDhanagam.markers.some(marker => marker.kind === '64'), false, '64th Navamsha can be disabled without disabling Dhanagam');

controls.chkPartnerDhanagam.checked = true;
controls.chkPartner64Navamsha.checked = false;
controls.chkMoneyGainTrail.checked = false;
const masterDisabled = api.getPartnerMiniAnalysis(person, { asc: { sid: 0, sn: 0 } });
assert.equal(masterDisabled.markers.some(marker => marker.kind === 'DG'), false, 'Main Money Gain Trail toggle must govern partner Dhanagam markers');
controls.chkMoneyGainTrail.checked = true;
controls.chkPartnerDhanagam.checked = false;
const panelDisabled = api.getPartnerMiniAnalysis(person, { asc: { sid: 0, sn: 0 } });
assert.equal(panelDisabled.markers.some(marker => marker.kind === 'DG'), false, 'Partner mini-chart layer can still be disabled independently');
controls.chkPartnerDhanagam.checked = false;
const disabled = api.getPartnerMiniAnalysis(person, { asc: { sid: 0, sn: 0 } });
assert.equal(disabled.markers.length, 0, 'Both analysis layers can be switched off');
console.log('Partner comparison analysis tests passed.');
