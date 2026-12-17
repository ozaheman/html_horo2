# Agent 5 — Ayurdaya Reference Inventory

## Delivery status: PARTIAL (source-limited)

### Implemented
- Added `src/core/ayurdaya_reference_inventory.js` (metadata-only, v1.0.0).
- Added a visible Ayurdaya source-reference panel inside the existing Yogas panel.
- Recorded the source labels `Baladrishta`, `Alpayu`, and `Madhyayu`; the four UI states `Present`, `Not Present`, `Not evaluated`, and `Unavailable`; and the source-profile count of 20 total / 8 evaluated / 12 not evaluated.
- Recorded the source tool's method labels: `BPHS-43 preliminary three-pair method` and `HPA-XIV strict positional checks`.
- Explicitly labels 8/20 as the external source profile's coverage, not the application's chart evaluation.

### Not implemented — source definitions unavailable
The public readable Jagannatha Hora longevity page confirms a 20-check inventory and its four states, but does not expose the individual check names or formula text. The source tool description gives two method labels but not the check-level definitions. Therefore the app does not claim to contain the 20 named checks and does not evaluate any of them.

### Safety / interpretation boundary
- No age, number of years, lifespan category, longevity verdict, death prediction, or counteraction is calculated or displayed.
- No result is inferred from the 8/20 count.
- `Not evaluated` and `Unavailable` remain distinct from `Not Present`.
- Pindayu, Nisargayu and Amsayu are not implemented by this agent.

### Verification
- `node --check src/core/ayurdaya_reference_inventory.js` — passed.
- `node tests/AYURDAYA_REFERENCE_INVENTORY_AGENT5_TEST.js` — passed.
- Inherited regressions passed: `YOGA_DOSHA_CONSOLIDATION_AGENT4_TEST.js`, `JYOTISH_RULE_REGISTRY_TEST.js`, `JYOTISH_SHARED_ENGINE_TEST.js`, `JH_ARGALA_YOGA_COVERAGE_TEST.js`, `JYOTISH_RULE_REGISTRY_WORKER_TEST.js`, `KP_PREDICTION_RELATIONSHIPS_TEST.js`, `step_by_step_test.js` (16/16), and `agent3_reference_chart_validation.js`.
- ZIP integrity passed; all 439 base archive entries were retained and 3 Agent 5 files were added.
- Live browser/chart test — not performed.

### Required input to finish Agent 5
A primary/reference source that publishes the names and exact positional conditions for all 20 checks, including source citations and any chart/input dependencies. The HPA-XIV acronym and full definition also require confirmation.

## Source
Jagannatha Hora, “Longevity (Ayurdaya) Calculator”: https://jagannathahora.com/longevity
