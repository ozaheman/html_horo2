# Agent 4 — Yoga & Dosha Evaluator Consolidation

## Delivered

- Shared calculation helpers were extended in `src/core/jyotish_shared_engine.js` (v1.2.0): `sameSign`, `conjunction`, `planetsInHouse`, `planetsInRelativeHouse`, and `normalizeEvaluation`.
- Yoga implementation and JH reference helpers use shared sign-lord and sign-relationship functions where compatible.
- `src/core/jyotish_rule_registry.js` is v1.1.0 and registers the 33 JH reference Yoga rows as independent `yoga_variant` entries. Each variant is linked to its canonical Yoga rule ID.
- The JH reference loader no longer replaces an existing Yoga evaluator with a similarly named reference evaluator. It preserves the base evaluator and records the JH definition as a source variant.
- Yoga result rows expose rule ID, source, tradition, formula, implementation coverage, and independent source-variant outcomes.
- Added `detectAllDoshasInChart(chart)` and `detectAllJyotishRules(chart, vargaName)` APIs. Existing `detectAllYogasInChart(chart, vargaName)` remains available.
- The Yoga detail modal shows preserved source variants. The JH-style Yoga/Dosha worker report now calls the registry for the JH variant and Dosha evaluations.

## Inventory and coverage

- 248 Yoga definitions are loaded by the application data + reference inventory.
- D1 output contains 245 supported Yoga rows for the test fixture; Vargas not declared as D1 are filtered by the existing applicability rules.
- 33 JH reference Yoga variants remain separately addressable.
- Eight Dosha checks remain separately addressable.
- Registry: 292 unique entries; 141 calculated, 85 partial, 66 not evaluated, zero unavailable; 98 entries explicitly have missing source metadata. `unavailable` remains a valid state for future rules with no evaluator.
- Coverage labels describe implementation completeness, not whether a chart has the Yoga/Dosha.

## Important behavior

- A base Yoga evaluator and a similarly named JH source variant are not silently merged.
- `detected` remains the base Yoga result; `sourceVariantResults` records the JH result independently so contradictory source definitions remain visible.
- Dosha results are independent rows; no combined “dosha score” is fabricated.
- A chart result of `not_evaluated` is kept distinct from `not_present`.
- Rule strength, cancellation and interpretive adjudication are not newly inferred by this agent.

## Validation

Run:
```bash
node tests/YOGA_DOSHA_CONSOLIDATION_AGENT4_TEST.js
node tests/JYOTISH_RULE_REGISTRY_TEST.js
node tests/JYOTISH_SHARED_ENGINE_TEST.js
node tests/JH_ARGALA_YOGA_COVERAGE_TEST.js
node tests/JYOTISH_RULE_REGISTRY_WORKER_TEST.js
node tests/KP_PREDICTION_RELATIONSHIPS_TEST.js
node tests/step_by_step_test.js
node tests/agent3_reference_chart_validation.js
```

All listed tests passed in this build. Changed JavaScript files passed `node --check`.

## Limitations

- No live browser test using a real chart was performed.
- Some legacy evaluators return bare `false` for missing inputs. Those cannot always be distinguished from a valid negative result without rule-by-rule input contracts; this remains an explicit follow-up.
- Embedded reference chart tests validate internal D3/D9-derived calculations against test formulas, not the original chart's ephemeris, timezone or ayanamsa independently.
