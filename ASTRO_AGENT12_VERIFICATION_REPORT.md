# Agent 12 — Multi-chart, Varga and KP Placidus verification

Date: 2026-12-16  
Base: `html_node_review2_kp_video18_shared_jyotish_engine_agent11_browser_ephemeris_verified.zip`

## Delivered

1. Added `tests/ASTRO_AGENT12_MULTICHART_KP_TEST.js`.
   - Exercises the production `divLon()` implementation against a separately written test oracle for D1, D7, D9 and D10.
   - Checks 528 longitude cases, including sign boundaries and varga-part boundaries across all 12 signs.
   - Uses the two fully specified Mumbai chart birth records already documented in `docs/kp/README_KP13.txt` and `docs/kp/KP13_validation_report.md`.
   - Compares all 12 KP Part 12 Placidus cusps for each chart against the bundled Swiss Ephemeris Placidus calculation. Swiss tropical cusps are converted to sidereal with the same explicit application Krishnamurti ayanamsa, isolating the cusp solver rather than conflating different ayanamsa constants.
   - Checks missing latitude, missing longitude and unsupported polar Placidus input remain unavailable (`null`).
2. Added `tests/ASTRO_AGENT12_APP_CONTRACT_TEST.js` for production D1/D7/D9/D10 provider wiring, divisional Ascendant path, KP Placidus prerequisites/failure state and script load order.
3. Updated this report, roadmap and changelog.

No astrological formula, varga mapping, chart source longitude, KP event rule or prediction threshold was changed.

## Reference-chart fixtures and cusp comparison

The two chart profiles are sourced from the project's existing KP documentation:

- 18 September 1981, 01:20 IST, Mumbai (19.076 N, 72.8777 E), UTC+05:30.
- 7 October 1977, 23:45 IST, Mumbai (19.076 N, 72.8777 E), UTC+05:30.

Both use the app's Krishnamurti ayanamsa calculation. The test computes Swiss Ephemeris Placidus cusps in tropical coordinates and subtracts the same application ayanamsa before comparison. This keeps the comparison focused on the Placidus cusp solver. Tolerance is 0.03°.

| Fixture | Cusp comparisons | Maximum absolute difference |
|---|---:|---:|
| KP-MUM-1981 | 12/12 passed | 0.004457° |
| KP-MUM-1977 | 12/12 passed | 0.001302° |

Opposite cusp pairs also match 180° within numerical tolerance.

This verifies the KP Part 12 Placidus solver against an independent Swiss Ephemeris house implementation for these two documented birth profiles. It does not independently certify the historical birth records or the source screenshots' planet longitudes.

## D1 / D7 / D9 / D10 validation

The production `divLon()` function was compared against a separately coded oracle over 528 cases:
- D1 identity mapping.
- D7 odd/even sign start and seven-part boundaries.
- D9 movable/fixed/dual start sequence and nine-part boundaries.
- D10 odd/even sign start and ten-part boundaries.

Cases include all 12 signs, zero and near-zero degrees, internal boundaries and end-of-sign values. The app contract test also confirms `getChartPlanetsForDiv()` routes both planetary positions and Ascendant through the selected division.

**Limit:** These are algorithm and wiring checks, not external screenshot-based D7/D9/D10 chart comparisons. A separate source chart with documented D7/D9/D10 placements and the same calculation conventions is still needed for full independent varga validation.

## Browser / end-to-end status

- Chromium is installed, but a direct headless `file://` application dump did not complete within the execution timeout; no complete application boot or interactive end-to-end pass is claimed.
- Static application contract test passes.
- Existing Agent 11 browser DOM smoke remains the only actual browser DOM render test for the Life-Area Engine. It is not a complete application test.

## Regression results

- Node-executable test programs in the current package: **39/39 passed** (browser-console-only scripts `COMPREHENSIVE_TEST.js`, `CONSOLE_TEST.js` and `YOGA_VALIDATOR.js` excluded by design).
- Agent 12 Varga/KP test: 528 varga cases; 24/24 KP cusps across two charts; missing-input and polar guards passed.
- Agent 12 application contract: passed.
- Prediction validator: 51/51.
- Structure validation: 42/42.
- Step-by-step: 16/16.
- Rule registry: 292 unique rule IDs.
- Agent 11 Swiss Ephemeris comparison: 9/9 planetary positions within the documented ±0.25° Lahiri assumption.

The browser-console-only tests remain designated for manual browser-console execution, not Node.

## Remaining work

1. Obtain an independently sourced chart with exact birth data and source-specific D7/D9/D10 placements to validate varga charts beyond formula oracles.
2. Complete full browser boot, interaction, responsive and end-to-end tests in a normal local browser session.
3. For the embedded Parashara Light chart, confirm birthplace and explicit ayanamsa before validating Ascendant, houses and KP cusps against it.
4. Do not infer chart outcomes from missing prerequisites; preserve `not_evaluated` / `unavailable` statuses.

## Handover

Agent 12 completes the documented two-chart KP Placidus comparison, D1/D7/D9/D10 boundary-oracle checks and static application contract checks. Recommended next stage: **Agent 13 — source-chart varga fixture intake and complete browser E2E**, with no formula changes until a source-specific discrepancy is demonstrated.
