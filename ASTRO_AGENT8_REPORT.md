# Astrology Application — Agent 8 Implementation Report

**Stage:** Sarvatobhadra Chakra, Kalachakra Dasha and Tajika Sahams  
**Status:** Partial, source-bounded implementation  
**Base:** Agent 7 ZIP `html_node_review2_kp_video18_shared_jyotish_engine_upagraha_agent7.zip`

## 1. What changed

### Kalachakra reference engine
- New file: `src/core/kalachakra_engine.js`.
- Source basis: BPHS Chapter 46, verses 60–82 and 84.
- Provides the Deha/Jeeva labels and the explicit reference-sign → dasha-lord/year sequence for four anchor nakshatras: Ashwini, Bharani, Rohini and Mrigashira, each by pada.
- Returns `partial` to make clear that the complete dasha starting point, balance calculation and dated timeline are not yet implemented.
- Nakshatras outside the four explicitly supported anchors return `not_evaluated`.
- Does not produce event predictions, longevity or health conclusions.

### Sarvatobhadra named-star reference
- New file: `src/core/sarvatobhadra_reference.js`.
- Uses a 28-nakshatra sequence including Abhijit.
- Computes the nine named references from Janma Nakshatra: Janma (1), Karma (10), Adhana (19), Vinasa (23), Samudayika (18), Sanghatika (16), Jati (26), Desa (27) and Abhisheka (28).
- Full 9×9 geometry, planetary Vedha, direction, letters, tithis, signs and motion-dependent rules are explicitly `not_evaluated`.

### Existing Tajika Sahams correction
- Audited and modified the existing `src/predictions/timing/sahams.js`; no duplicate Saham engine was added.
- The anchor test now follows the sign-level forward zodiacal arc from the subtracted point to the first point.
- If the anchor sign is not encountered, the configured Tajika Neelakanthi convention adds 30° in either day or night calculation. Existing caller-side day/night reversal is retained.
- This is one source convention, not a reconciliation of every Tajika lineage or a validation of every listed Saham formula.

### UI
- Added expandable Kalachakra and Sarvatobhadra reference panels to the Prediction dashboard.
- Panels show the current natal Moon-based reference output and clearly identify unsupported calculation areas.

## 2. Verification

Passed:
- `node --check src/core/kalachakra_engine.js`
- `node --check src/core/sarvatobhadra_reference.js`
- `node --check src/predictions/timing/sahams.js`
- `node --check src/predictions/ui/predictions_ui.js`
- `node tests/ASTRO_AGENT8_TIMING_CHARTS_TEST.js`
- `node tests/JYOTISH_SHARED_ENGINE_TEST.js`
- `node tests/JYOTISH_RULE_REGISTRY_TEST.js`
- `node tests/JH_ARGALA_YOGA_COVERAGE_TEST.js`
- `node tests/JYOTISH_RULE_REGISTRY_WORKER_TEST.js`
- `node tests/KP_PREDICTION_RELATIONSHIPS_TEST.js`
- `node tests/YOGA_DOSHA_CONSOLIDATION_AGENT4_TEST.js`
- `node tests/HOROSCOPE_EXTENSIONS_TEST.js`

The Agent 4 regression reported 245 unique Yoga rows, 8 Dosha rows and 33 source variants. The registry regression reported 292 unique rules.

Not performed:
- No live browser session with a real natal chart was completed.
- No independent ephemeris comparison was performed for a Kalachakra worked chart.

## 3. Important limitations

1. Kalachakra: this is a reference-table slice, not a complete operational Dasha timeline. The broader nakshatra grouping and the complete start/balance method need a further edition-by-edition audit and known-chart fixture set.
2. Sarvatobhadra: only the named nakshatra reference points are computed. The complete grid layout and all Vedha mechanics remain pending.
3. Sahams: the shared arc/correction arithmetic was corrected to one documented Tajika Neelakanthi convention. Individual formula variants and competing one-sign conventions still require separate provenance and test fixtures.

## 4. Source references

- BPHS Chapter 46, Kalachakra: https://nithinpalal.com/granthalaya/horashastra/46 (especially verses 46.60–82 and 46.84–94).
- Phaladeepika Chapter 26 Sarvatobhadra extract and reference chart: https://ftpmirror.your.org/pub/wikimedia/images/wikipedia/commons/e/e6/SARVATOBHADRA_CHAKRA.pdf
- Tajika Neelakanthi Saham formulas and forward-arc correction discussion: https://kaalakshi.ai/jyotish/tajika-sahams
- Tajika Neelakanthi Sanskrit text and variant notes: https://karmasakha.com/texts/tajika-nilakanthi

## 5. Next work

Agent 9 should focus on the unified life-area analysis layer only after Agent 8's incomplete calculation boundaries are respected. A separate follow-up should complete the Kalachakra dasha start/balance and full Sarvatobhadra Vedha grid from exact source editions and independent fixtures.

### Legacy structure-test note

`tests/test_structure_validation.js` remains at 40/42. Its two failures are the same legacy Yoga-count heuristics seen in Agent 5–7: the test searches for inline declarations, while the current application uses modular Yoga data and implementation files. The validator, `src/features/yogas/yoga_implementations.js` and `src/data/yogas_data.js` are byte-for-byte unchanged from the Agent 7 base ZIP. No Agent 8 regression was observed in these checks.
