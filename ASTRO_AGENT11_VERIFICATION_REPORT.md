# Agent 11 — Live DOM and independent reference-chart verification

Date: 2026-12-16  
Base: `html_node_review2_kp_video18_shared_jyotish_engine_agent10_regression_harness.zip`

## Delivered

1. Added `tests/ASTRO_AGENT11_SWISSEPH_REFERENCE_TEST.js`. It reads the embedded Parashara Light 7.0.1 D1 fixture from `assets/js/main.js`, calculates fresh geocentric positions with the bundled Swiss Ephemeris WASM wrapper, and compares the seven classical planets plus mean Rahu and derived Ketu.
2. Added `tests/ASTRO_AGENT11_BROWSER_CONTRACT_TEST.js` to guard the Prediction selector, content target, shared-engine-before-life-area script order, UI render branch, six report domains and scope disclaimers.
3. Updated `tests/CHECK_PREDICTIONS.js` to follow the actual nested module paths, map each module to its correct global export and check the current `pred-start` / `pred-end` date inputs. The validator now reports 51/51 rather than false failures caused by stale paths and element IDs.
4. Updated `tests/test.js` to use the Swiss Ephemeris wrapper already shipped in `src/core/swisseph.js` instead of importing an uninstalled `node_modules/swisseph-wasm` path.

No astrological formulas, chart source values, ayanamsa settings, event rules or prediction thresholds were changed.

## Independent planetary-longitude cross-check

The existing source comment identifies the fixture as Parashara Light 7.0.1, 7 Oct 1977 at 23:45 IST. The comparison uses 18:15 UT and Lahiri sidereal mode. Lahiri is an explicit test assumption; the source comment itself does not specify the ayanamsa. Tolerance is ±0.25°.

| Body | Source longitude | Swiss Ephemeris | Signed difference |
|---|---:|---:|---:|
| Sun | 170.682500° | 170.815383° | -0.132883° |
| Moon | 107.446111° | 107.446118° | -0.000007° |
| Mars | 87.488333° | 87.448617° | +0.039716° |
| Mercury | 162.340556° | 162.432695° | -0.092139° |
| Jupiter | 72.155278° | 72.137769° | +0.017508° |
| Venus | 144.900556° | 144.962355° | -0.061799° |
| Saturn | 123.437778° | 123.442055° | -0.004277° |
| Rahu (mean node) | 171.721389° | 171.521842° | +0.199547° |
| Ketu (opposite mean node) | 351.721389° | 351.521842° | +0.199547° |

Result: 9/9 within the stated tolerance. This is a cross-check of the embedded planetary positions against a fresh calculation, not proof that the birth data or source chart is correct. The source record does not include birthplace coordinates; therefore Ascendant, house cusps and house-dependent results cannot be independently verified from this fixture. Ayanamsa assumption and node convention matter, and the small differences should not be silently normalized away.

## Browser / UI verification

- Chromium 144 was available.
- Full navigation to the local app URL was blocked by the execution environment with `net::ERR_BLOCKED_BY_ADMINISTRATOR`; therefore no claim is made that the complete application booted in a normal browser session.
- A real headless Chromium page was nevertheless created through the DevTools protocol, populated with the actual Prediction selector/content DOM, and the actual `jyotish_shared_engine.js` and `life_area_engine.js` source files were evaluated in that browser context.
- The `lifeareas` selector was selected and the real `LIFE_AREA_ENGINE.render()` called with a nine-body fixture. The DOM rendered all six primary areas, the separate cross-method evidence groups and coverage limits; the no-prediction-score disclaimer remained visible. Browser smoke result: PASS.
- Static UI contract test: PASS. This verifies wiring and output in a browser DOM, but does not replace full application boot, user-interaction, responsive-layout or real birth-chart testing.

## Regression results

- Node-executable test programs: 37/37 passed (browser-console-only scripts excluded).
- `tests/CHECK_PREDICTIONS.js`: 51/51 passed after stale paths and selectors were corrected.
- `tests/test_structure_validation.js`: 42/42 passed.
- `tests/step_by_step_test.js`: 16/16 passed.
- Agent 11 Swiss Ephemeris reference comparison: 9/9 within ±0.25°.
- Agent 11 browser DOM smoke: passed; full-app navigation blocked by environment.
- The following scripts are explicitly designed to be pasted/run in a browser console, not executed by Node: `tests/COMPREHENSIVE_TEST.js`, `tests/CONSOLE_TEST.js`, `tests/YOGA_VALIDATOR.js`.

## Remaining limitations / next

1. Supply the birthplace and confirm the source chart's ayanamsa and node convention before checking Ascendant, houses and chart-derived divisional positions against an external chart source.
2. Run full application boot and end-to-end UI checks in a normal browser environment where local navigation is permitted.
3. Test D7/D9/D10 placements against a second independently documented chart with known source settings.
4. Compare KP cusp/sub-lord results only when birth time, location, timezone, house system and ayanamsa are all explicitly specified.
5. Continue to preserve `not_evaluated` / `unavailable` states for missing prerequisites; do not turn an absent result into a negative astrological finding.

## Handover

Agent 11 completes the first verification pass. Next recommended stage: **Agent 12 — multi-chart reference fixtures and full application end-to-end verification**, contingent on source-chart birthplace and convention metadata being available.
