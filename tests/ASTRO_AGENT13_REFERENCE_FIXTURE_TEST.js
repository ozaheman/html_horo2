'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const file = path.join(__dirname, '../docs/validation/ASTRO_AGENT13_REFERENCE_FIXTURES.json');
const catalog = JSON.parse(fs.readFileSync(file, 'utf8'));
assert.strictEqual(catalog.schema_version, '1.0.0');
assert.strictEqual(catalog.policy.never_infer_missing_birth_metadata, true);
assert.strictEqual(catalog.policy.external_varga_placements_required_for_independent_varga_validation, true);
const ids = new Set();
for (const f of catalog.fixtures) {
  assert.ok(f.id && !ids.has(f.id), `missing/duplicate fixture id: ${f.id}`); ids.add(f.id);
  assert.ok(f.provenance && Array.isArray(f.provenance.source_files) && f.provenance.source_files.length);
  assert.ok(f.birth && f.calculation && f.available_evidence);
  for (const key of ['date_local','time_local','timezone','utc_offset','latitude','longitude','place']) {
    assert.ok(Object.prototype.hasOwnProperty.call(f.birth, key), `${f.id} missing explicit ${key} slot`);
  }
  for (const key of ['ayanamsa','ephemeris','node_mode','house_system','zodiac']) {
    assert.ok(Object.prototype.hasOwnProperty.call(f.calculation, key), `${f.id} missing explicit ${key} slot`);
  }
  if (f.available_evidence.d7_source_placements || f.available_evidence.d9_source_placements || f.available_evidence.d10_source_placements) {
    assert.ok(f.provenance.source_chart_placements, `${f.id}: varga placements require provenance`);
  }
  if (f.status === 'ready_for_varga_comparison') {
    assert.ok(f.birth.latitude !== null && f.birth.longitude !== null, `${f.id}: location required`);
    assert.ok(f.calculation.ayanamsa && f.calculation.ephemeris && f.calculation.node_mode, `${f.id}: full calc convention required`);
    assert.ok(f.available_evidence.d7_source_placements && f.available_evidence.d9_source_placements && f.available_evidence.d10_source_placements, `${f.id}: D7/D9/D10 source placements required`);
  }
  if (f.status === 'partial_metadata' || f.status === 'reference_only') assert.ok(f.not_evaluated_reason);
}
assert.deepStrictEqual([...ids], ['KP-MUM-1981','KP-MUM-1977','PL-1977-EMBEDDED','ASTRORASA-1985-EXAMPLE']);
assert.ok(catalog.fixtures.every(f => !['ready_for_varga_comparison','ready_for_house_comparison'].includes(f.status)), 'No current fixture has complete independent varga/house source evidence');
console.log(`ASTRO AGENT 13 REFERENCE FIXTURE TEST: PASS (${catalog.fixtures.length} provenance-controlled fixtures)`);
console.log('Unknown metadata is explicit null; incomplete source charts cannot be promoted to varga/house validation.');
