'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const catalogPath = path.join(__dirname, '../docs/validation/ASTRO_AGENT13_REFERENCE_FIXTURES.json');
const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
const requiredBirth = ['date_local','time_local','timezone','utc_offset','latitude','longitude','place'];
const requiredCalc = ['ayanamsa','ephemeris','node_mode','house_system','zodiac'];
const domains = ['d7_source_placements','d9_source_placements','d10_source_placements'];
assert.strictEqual(catalog.policy.never_infer_missing_birth_metadata, true);
assert.strictEqual(catalog.policy.external_varga_placements_required_for_independent_varga_validation, true);
for (const f of catalog.fixtures) {
  for (const k of requiredBirth) assert.ok(Object.hasOwn(f.birth, k), `${f.id}: missing ${k} slot`);
  for (const k of requiredCalc) assert.ok(Object.hasOwn(f.calculation, k), `${f.id}: missing ${k} slot`);
  const hasAllVargas = domains.every(k => f.available_evidence[k] === true);
  const hasBirth = requiredBirth.every(k => f.birth[k] !== null && f.birth[k] !== '');
  const hasCalc = requiredCalc.every(k => f.calculation[k] !== null && f.calculation[k] !== '');
  if (f.status === 'ready_for_varga_comparison') {
    assert.ok(hasAllVargas, `${f.id}: D7/D9/D10 source placements are mandatory`);
    assert.ok(hasBirth && hasCalc, `${f.id}: complete birth and calculation metadata are mandatory`);
    assert.ok(f.provenance.source_chart_placements, `${f.id}: placement provenance is mandatory`);
  }
  if (!hasAllVargas || !hasBirth || !hasCalc) {
    assert.notStrictEqual(f.status, 'ready_for_varga_comparison', `${f.id}: incomplete fixture was promoted`);
  }
  if (f.available_evidence.ascendant_source_longitude || f.available_evidence.house_cusps_source) {
    assert.ok(hasBirth && f.calculation.house_system, `${f.id}: house evidence requires complete birth and house-system metadata`);
  }
}
const ready = catalog.fixtures.filter(f => f.status === 'ready_for_varga_comparison');
assert.strictEqual(ready.length, 0, 'No current fixture has complete independent D7/D9/D10 source evidence');
console.log(`ASTRO AGENT 14 REFERENCE GATES TEST: PASS (${catalog.fixtures.length} fixtures; ${ready.length} independently ready)`);
console.log('Incomplete metadata and absent source placements cannot be promoted to independent varga validation.');
