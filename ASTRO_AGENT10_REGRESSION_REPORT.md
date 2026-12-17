# Astro Agent 10 — Regression and Reference-Chart Harness

Date: 2026-12-16
Base: Agent 9 integrated package

## Changes

1. `tests/test_structure_validation.js`
   - Replaced obsolete inline-object Yoga regexes.
   - Counts named Yoga evaluator registrations in the implementation map and named records in the Yoga data array.
   - No Yoga rules, definitions, or formulas changed.
2. `tests/ASTRO_AGENT10_REGRESSION_BOUNDARIES_TEST.js`
   - Checks missing/invalid inputs and unsupported source slices.
   - Checks reference-only scope restrictions for Ayurdaya and Sarvatobhadra.
   - Checks sparse chart behavior, absent optional engines, and exception isolation for optional providers.
3. `tests/agent3_reference_chart_validation.js`
   - Retains the embedded Parashara Light D1 reference fixture and independent D3/D9 test formulas.
   - Adds shared Arudha/Argala and six life-area evidence checks.
   - Adds static Prediction mode and script-order checks.
4. Updated `SHARED_JYOTISH_ENGINE_ROADMAP.md` and `NEXT_UPDATE_CHANGELOG.md`.

## Verification

All 17 targeted test programs passed:

- Agent 9 life-area foundation and method integration
- Agent 10 regression boundaries
- Agent 8 timing/chakra
- Agent 7 Upagraha
- Agent 6 Ayurdaya method reference
- Agent 5 Ayurdaya inventory
- Shared Jyotish engine
- Rule registry and worker report
- Argala/Yoga coverage
- KP relationship analysis
- Yoga/Dosha consolidation
- Horoscope extensions
- Step-by-step (16/16)
- Embedded reference-chart validation
- Structure validation (42/42)

The registry test reports 292 unique rules. The Yoga/Dosha consolidation test reports 245 unique Yoga rows, 8 Dosha rows, and 33 source-specific Yoga variants.

## Limitations

- No browser automation package (`playwright`, `puppeteer`, `jsdom`) is installed. Prediction UI integration was checked statically; no live browser verification is claimed.
- The reference chart is embedded project data labelled Parashara Light 7.0.1 (7 Oct 1977, 23:45 IST). The test verifies downstream calculations against test formulas and application conventions, not the independent accuracy of the original chart, ephemeris, timezone or ayanamsa.
- No astrology formulas or rule outcomes were modified to satisfy the tests.
