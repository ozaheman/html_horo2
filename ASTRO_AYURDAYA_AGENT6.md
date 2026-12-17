# Agent 6 — Pindayu, Nisargayu and Amsayu method-reference audit

## Delivery status: research/reference module completed; calculators intentionally not implemented

### Added
- `src/core/ayurdaya_method_reference.js` — versioned, metadata-only catalog (v1.0.0).
- `tests/AYURDAYA_METHOD_REFERENCE_AGENT6_TEST.js` — validates source separation, seven-graha reference shares, known textual variants and the no-calculator boundary.
- A new expandable comparison section inside the existing Yogas → Ayurdaya reference area.

### Source-grounded method inventory

1. **Pindayu — BPHS 43.4–15**
   - BPHS gives full planetary contributions in exaltation, half in debilitation and proportional treatment between.
   - BPHS 43.9 describes combustion and enemy-sign deductions, with stated exceptions.
   - BPHS 43.10–13 describes visible-half deductions and the special malefic-in-Lagna deduction.
   - BPHS 43.14–15 describes the separate Lagna contribution and a Rasi/Navamsa-lord strength condition.
   - The deep-exaltation degrees shown in the UI are reproduced from the secondary AstroFusion comparison table; they are not claimed to be printed in BPHS 43.4–8 itself.

2. **Nisargayu — BPHS fixed allotment variant**
   - BPHS 43.16–17 lists Moon 1, Mars 2, Mercury 9, Venus 20, Jupiter 18, Sun 20, Saturn 50.
   - Those verses state fixed natural allotments and do not themselves spell out dignity-scaled interpolation in the cited passage.

3. **Nisargayu — secondary scaled variant**
   - AstroFusion presents Pindayu and Nisargayu together as full-at-exaltation / half-at-debilitation / proportional-between contributions.
   - This is retained as a separate secondary variant and not silently merged with the BPHS 43.16–17 fixed-allotment text.
   - Jyotish Agent separately attributes some Nisargayu reductions to Saravali; this attribution is secondary and requires its own source verification before implementation.

4. **Amsayu — BPHS 43.18–22**
   - BPHS describes Navamsa counting, longitude multiplied by 108 with complete multiples of 12 removed, and reductions as in Pindayu.
   - Additional dignity multipliers are explicitly introduced as suggestions by some scholars, not as an uncontested mandatory rule.
   - BPHS also gives priority rules when doubling/tripling or multiple deductions overlap.

5. **Amsayu — separate Chapter 34 presentation**
   - The AstroFusion Chapter 34 presentation describes adjustment by the traversed portion of the Navamsa.
   - It is recorded as a distinct textual formulation. The short verse translation does not provide enough detail to implement an unambiguous calculator.

### Method selection reference
- BPHS 43.30–32 associates the strongest of Lagna, Sun and Moon with Amsayu, Pindayu and Nisargayu respectively, and describes averaging for equal-strength cases.
- This is recorded for study only; the app does not compare strengths, select a method, average methods, or emit any longevity category.

### UI behavior and interpretation boundary
- All sections are source/reference text only.
- The table contains traditional reference shares, not a person's chart output.
- No lifespan, age, longevity class, death timing, maraka timing, or health conclusion is computed or displayed.
- No formula is executed on natal positions.
- Source variants are identified by their provenance and status (`documented_reference`, `secondary_variant`, `textual_variant`).

### Verification
- `node --check src/core/ayurdaya_method_reference.js` — passed.
- `node tests/AYURDAYA_METHOD_REFERENCE_AGENT6_TEST.js` — passed.
- Agent 5 reference inventory test — passed.
- Agent 4 Yoga/Dosha consolidation regression — passed.
- `tests/YOGA_DOSHA_CONSOLIDATION_AGENT4_TEST.js` — passed.
- `tests/JYOTISH_RULE_REGISTRY_TEST.js` — passed (292 unique rules).
- `tests/JYOTISH_SHARED_ENGINE_TEST.js` — passed.
- `tests/JH_ARGALA_YOGA_COVERAGE_TEST.js` — passed.
- `tests/JYOTISH_RULE_REGISTRY_WORKER_TEST.js` — passed.
- `tests/KP_PREDICTION_RELATIONSHIPS_TEST.js` — passed.
- `tests/step_by_step_test.js` — 16/16 passed.
- `tests/agent3_reference_chart_validation.js` — passed (embedded fixture validation only).
- `tests/test_structure_validation.js` — 40/42 passed; two legacy Yoga-count heuristic checks fail because they do not recognize the current modular Yoga data/implementation layout. The three files used by those checks are byte-for-byte unchanged from Agent 5.
- ZIP archive integrity — verified after packaging.
- Live browser test with a real birth chart — not performed.

### Sources
- BPHS Chapter 43, verses 4–22 and 30–32: https://vedic-astro.s3.amazonaws.com/books/bhrihat_parasara_hora_shastra.pdf#page=64
- BPHS Chapter 43 parallel translation: https://shanti-ganesha.com/classic/Brihat_Parashara_Hora_Sastra_Vedic_Astrology.pdf#page=84
- Separate BPHS Chapter 34 presentation: https://learning.astro-fusion.com/en/books/brihat-parashara-hora-shastra/chapter/34
- AstroFusion secondary method guide and planetary share table: https://learning.astro-fusion.com/en/pages/longevity
- Jyotish Agent secondary notes: https://jyotishagent.com/ayurdaya-calculator

### Remaining before any calculator work
- Select and pin the exact BPHS edition/translation and the arithmetic convention for Amsayu.
- Verify visible-half house assignment, planetary nature, strongest-planet selection and Lagna deductions against a worked classical example.
- Verify whether the secondary Nisargayu scaled method is to be supported as a named lineage and obtain its primary source (the cited page attributes reductions to Saravali).
- Obtain a complete, independently checkable worked example for each method.
- Keep all calculator outputs disabled until these checks are complete. This agent intentionally does not implement a lifespan calculator.
