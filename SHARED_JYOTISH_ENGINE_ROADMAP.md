# Shared Jyotish Engine — Updated Roadmap

## Architecture

The project now uses `src/core/jyotish_shared_engine.js` as the shared calculation layer. Horoscope, Arudha and Yoga components should consume this API rather than reimplement sign/house calculations.

Every evaluator should preserve the distinction between `calculated`, `not_evaluated` and `unavailable`. Missing chart inputs must never be converted into a negative finding.

## Completed in this continuation

### Agent 1 — Arudha co-lord selection and Graha Arudhas

- Added Jaimini Rasi Drishti helper.
- Added Scorpio Mars/Ketu and Aquarius Saturn/Rahu co-lord selection.
- Co-lord hierarchy follows the documented P.V.R. Narasimha Rao method: own-sign occupancy exception; conjunction count; Jupiter/Mercury/dispositor Rasi Drishti; exaltation; sign modality; sign advancement (Rahu/Ketu from sign end).
- Added stronger-owned-sign selection for dual-owned planets using occupancy, Jupiter/Mercury/sign-lord Rasi Drishti, exalted occupancy, odd/even parity, sign modality and lord advancement.
- Added all nine Graha Arudhas and 1st/7th correction.
- Added Horoscope → SHOW → `Graha Arudhas (9)` checkbox, chart labels and planet-table summary.
- Missing inputs and unresolved ties are explicitly `not_evaluated`.

### Agent 2 — Argala sign selection and active-chart support

- All 12 signs can be selected from the sign chips in the Argala detail panel.
- Chart-cell click remains available and maps the selected house to the corresponding sign.
- The panel identifies the active chart and consumes the currently displayed chart's planetary positions.
- Argala/Virodhargala pairs, nine grahas, degree-quarter checks and separate Vipareeta Argala flag are retained.
- Current chart selector has 14 standard divisional charts (D1, D2, D3, D4, D7, D9, D10, D12, D16, D20, D24, D27, D30, D60) plus Indu Lagna and Arudha reference views. This package does not claim 23 Vargas are currently selectable.

## Remaining agent-sized plan

| Agent | Task | Dependencies | Acceptance criteria |
|---|---|---|---|
| 3 | Versioned source/rule registry — COMPLETE (v1.0.0; extended in v1.1.0) | Yoga engine | Registry schema and UI wired; missing source/formula/dependency/fixture data is explicitly flagged rather than invented; see `ASTRO_RULE_REGISTRY_AGENT3.md` |
| 4 | Consolidate Yoga and Dosha evaluators — COMPLETE | Shared engine, rule registry | Shared sign/house/conjunction helpers; distinct JH variants retained; 8 Dosha checks exposed through one evaluator API; no duplicate result rows; coverage states remain explicit |
| 5 | Ayurdaya inventory | Exact source definitions | 20 named checks; only source-supported subset evaluated; unknown states visible; no lifespan output |
| 6 | Pindayu/Nisargayu/Amsayu source audit — REFERENCE MODULE COMPLETE; calculators pending | Independent classical formula validation | Source variants preserved; shares and reductions documented; no chart calculation until edition, arithmetic and worked examples are validated |
| 7 | Complete Upagraha and sensitive-point engine | Birth time, location, sunrise/sunset, convention | Exact formula and convention; day/night and high-latitude edge tests |
| 8 | Sarvatobhadra/Kalachakra/Sahams — PARTIAL (reference layer + Saham correction) | Nakshatra engine and source references | Explicit coverage boundaries, source-linked reference tables, and tests; full Vedha geometry and dated Kalachakra timeline remain pending |
| 9 | Unified life-area analysis | House, karaka, Arudha, Dasha, Vargas, strength and transit outputs | Marriage/career/wealth/children/property/foreign-travel reports reuse shared results |
| 10 | Regression and reference-chart harness | All above | Known charts and boundary cases; existing KP, Muhurta, relationship and responsive tests remain green |

## Completed in this continuation

### Agent 3 — Rule registry extension (v1.1.0)

- Registry now exposes JH Yoga reference variants as their own `yoga_variant` family, with a canonical Yoga link.
- Registry evaluation returns both chart outcome (`evaluated` / `not_evaluated`) and implementation coverage (`calculated` / `partial` / `not_evaluated` / `unavailable`).
- Yoga detail modal lists preserved source variants and their methods.
- Existing base Yoga evaluators are no longer overwritten by the JH reference inventory.

### Agent 4 — Yoga and Dosha evaluator consolidation

- Shared engine upgraded to v1.2.0 with canonical same-sign, conjunction, house placement, relative-house placement and evaluation-normalization helpers.
- Yoga and JH reference evaluators now use shared sign-lord / sign relationship helpers where compatible.
- Added `detectAllDoshasInChart()` and `detectAllJyotishRules()` alongside the existing `detectAllYogasInChart()` API.
- Yoga results now include rule ID, source, source tradition, formula, coverage status and independent JH source-variant outcomes.
- The JH-style Yoga/Dosha worker report evaluates its 33 reference Yoga variants and eight Dosha checks through the versioned registry.
- Similar display names are not merged into one formula. Base Yoga and JH reference variants remain separate, inspectable calculations.
- Duplicate Yoga output rows are suppressed by normalized rule ID; registry duplicate IDs remain zero.

## Longevity source boundary

The accessible Jagannatha Hora longevity page states that its profile has 20 checks but evaluates only 8 of 20 and does not calculate a lifespan or age. The page text available to this implementation does not expose the 20 names and eight formulas. Do not invent them. Keep Ayurdaya source collection as a dependency until exact rule definitions are available.

## Known limitations

- Co-lord and owned-sign strength uses one documented source-specific hierarchy; other lineages may differ. The method and reason are exposed in result metadata.
- Graha Arudha UI markers may overlap in crowded signs; detailed per-marker popovers remain future UI work.
- Argala count comparison and quarter checks are not a complete Shadbala-based strength judgement.
- No live browser session with a real birth chart has been completed in this package build.


### Agent 5 — Ayurdaya reference inventory (metadata-only / source-limited)

- Added `src/core/ayurdaya_reference_inventory.js` with the source's schema label, method labels, three group names, 20 total checks, source-profile coverage (8 evaluated / 12 not evaluated), and four explicit states.
- Added an Ayurdaya reference panel to the Yogas panel so the source boundary is visible in the application.
- The 8/20 figure is explicitly labeled as the external source profile's coverage, not this application's calculated coverage.
- The accessible Jagannatha Hora page does not expose the individual 20 check names or their formulas. Accordingly, no unnamed checks were fabricated and no chart evaluator, age, lifespan category, verdict, or counteraction was implemented.
- `BPHS-43 preliminary three-pair method` and `HPA-XIV strict positional checks` are recorded as source tool labels only; the latter's expansion and detailed rule definitions remain unverified.
- Agent 5 is **partially completed**: source metadata and safe UI boundary are delivered; full 20-rule named inventory is blocked on a source that publishes the actual names and formulas. Agent 6 remains blocked pending independent classical formula validation.


### Agent 6 — Pindayu / Nisargayu / Amsayu method-reference audit

- Added `src/core/ayurdaya_method_reference.js` (v1.0.0), a source-linked metadata catalog with no calculator API.
- Recorded BPHS 43.4–15 Pindayu shares and correction categories, including the distinct Lagna contribution.
- Recorded BPHS 43.16–17 Nisargayu fixed allotments separately from a secondary dignity-scaled Nisargayu explanation; the two are not merged.
- Recorded BPHS 43.18–22 Amsayu longitude × 108 / Navamsa formulation and the separately published Chapter 34 traversed-Navamsa wording as distinct variants.
- Captured BPHS 43.30–32 method-selection wording as reference only.
- Added an expandable method-comparison section to Yogas → Ayurdaya, including reference planetary shares and source links.
- No age, lifespan, longevity category, death timing, or chart-specific health conclusion is calculated.
- Added `tests/AYURDAYA_METHOD_REFERENCE_AGENT6_TEST.js`.

### Agent 6 source limitations
- BPHS 43.9–15 has multiple deductions whose exact computational conventions require a fully specified edition and worked example.
- Nisargayu fixed allotments in BPHS 43.16–17 differ from secondary guides that apply Pindayu-like dignity scaling; provenance is kept separate.
- Amsayu's Chapter 43 longitude × 108 wording and Chapter 34 traversed-Navamsa presentation are kept as separate source variants.
- No live browser test with a real chart was performed.

### Agent 7 — Upagraha and sensitive-point engine (core implementation delivered; browser verification pending)

- Added `src/core/upagraha_engine.js` v1.0.0 for the BPHS 3.61–64 Sun-longitude chain: Dhuma, Vyatipata, Parivesha, Indrachapa and Upaketu. Each point includes absolute longitude, sign index, within-sign degree, formula and calculated status; a reverse check confirms Upaketu + 30° returns the Sun longitude.
- Extended the natal chart calculator to calculate the five BPHS Kaal-Vela points from local day/night eighths: Kaal (Sun), Mrityu (Mars), Ardhaprahara (Mercury), Yamaghantaka (Jupiter) and Gulika (Saturn). Gulika uses the ascendant at the start of Saturn's portion as BPHS 3.70 specifies.
- Added a separately labeled Phaladeepika 25.2–4 Mandi ghati-table position, scaled to the actual daylight/night interval. Retained the app's prior Saturn-segment midpoint point as a distinct software convention; it is not silently equated with the Phaladeepika table result.
- Extended the Horoscope → SHOW → Upagrahas overlay and planet table to display available points and their calculation convention.
- Removed weekday-only fabricated Gulika/Mandi sign approximations from the marriage and AI-analysis modules; they now delegate to the shared natal-chart calculator and return no point when the required calculation is unavailable.
- Sunrise/sunset failure, including polar-day/polar-night conditions unsupported by the existing sunrise solver, now returns an explicit unavailable state for the time-based points rather than manufacturing positions.
- Added `tests/UPAGRAHA_ENGINE_AGENT7_TEST.js` with the BPHS worked-example arithmetic, inverse check, missing-input behavior and integration guards.

#### Agent 7 limitations / follow-up
- Pranapada (BPHS 3.71–74) is not calculated yet: the accessible passage gives a vighati conversion and Sun-sign adjustment but does not make the time-origin convention sufficiently explicit for a safe birth-time implementation. It remains a source-review item, not an invented result.
- The retained midpoint Mandi point is explicitly an application convention; use the separate Phaladeepika ghati-table point when that tradition is intended.
- Time-based calculations depend on the existing sunrise/sunset and `computeAsc` routines. High-latitude cases without valid sunrise/sunset remain unavailable; no polar fallback is claimed.
- The new engine has Node/static regression coverage. A full live browser chart verification was not completed in this package build.


### Agent 8 — Sarvatobhadra, Kalachakra and Sahams (partial delivery)

- Added `src/core/kalachakra_engine.js` as a source-bounded BPHS Ch.46 reference engine. It exposes Deha/Jeeva labels and the explicitly transcribed reference-sign → dasha-lord/year sequences for four anchor nakshatras (Ashwini, Bharani, Rohini and Mrigashira), with pada progress metadata. Other nakshatras return `not_evaluated` rather than extrapolating an unverified class mapping.
- The Kalachakra output is deliberately marked `partial`: this release does not claim the complete starting-dasha/balance algorithm or generate dated period timelines. No longevity, death, health or event prediction is made.
- Added `src/core/sarvatobhadra_reference.js` for the 28-nakshatra sequence including Abhijit and the nine named reference points: Janma, Karma, Adhana, Vinasa, Samudayika, Sanghatika, Jati, Desa and Abhisheka.
- Added a compact expandable reference panel to the Prediction dashboard. It displays the supported Kalachakra table slice and Sarvatobhadra named-star references; it explicitly marks full 9×9 geometry, planetary Vedha, directional, letter, tithi and rasi calculations as `not_evaluated`.
- Audited the existing `src/predictions/timing/sahams.js` rather than creating a duplicate Saham module. Corrected its common arc check to test the anchor sign along the forward zodiacal arc from the subtracted point to the first point, and to apply the source's +30° one-sign correction when the anchor sign is not encountered. Day/night A/B reversal remains handled by the existing caller.
- Added `tests/ASTRO_AGENT8_TIMING_CHARTS_TEST.js` for the four-anchor reference path, explicit unsupported nakshatra state, 28-star named references, and day/night Saham correction regression.

#### Agent 8 source boundaries
- BPHS 46.60–82 contains distinct quarter tables and some compressed/uncertain encoded figures; only four explicit anchor nakshatras are supported in this release. A complete class mapping and fully validated dated dasha progression remain pending.
- Phaladeepika Ch.26 describes a Sarvatobhadra grid and Vedha rules, but the complete 9×9 cell mapping and direction/motion-dependent Vedha implementation are not included. The current module computes only the named nakshatra reference points.
- Tajika Saham traditions differ on the one-sign correction and some formula variants. This patch follows the Tajika Neelakanthi sign-level forward-arc +30° convention; it does not claim to reconcile all schools or validate all 50 Sahams.

### Agent 9 — Unified Life-Area Evidence Engine (partial foundation)

- Added `src/predictions/analysis/life_area_engine.js` to aggregate existing natal Rasi chart facts into six review areas: marriage/partnership, career, wealth, children, property/home/vehicles, and foreign travel/residence.
- For each area, reports configured house references, the sign and sign lord for each house, house-lord placement, occupants, natural significator placements, a Bhavat-Bhavam reference, and the corresponding primary-house Arudha where the shared engine can calculate it.
- Added a dedicated `Unified Life-Area Evidence` option to the Prediction dashboard and wired it to the existing natal birth chart data.
- The area house sets are labeled as an application research synthesis, not universal rules. The module does not score outcomes, make promises, infer fertility/medical outcomes, synthesize Dasha timing, or replace KP/Jaimini/divisional-chart engines.
- Added `tests/ASTRO_AGENT9_LIFE_AREA_TEST.js`.

#### Agent 9 limitations / next work
- This is a natal D1 evidence index, not a completed multi-method interpretation engine. D9 marriage, D10 career, D7 children, KP cuspal sub-lords, Ashtakavarga, Shadbala, Dasha and transit evidence are not yet merged.
- The six house groupings should be reviewed against named classical editions and user-selectable traditions before they are treated as source-specific rules.
- No live browser chart session or independent chart fixture comparison was completed.

### Agent 9 integration completion pass — multi-method evidence (2026-12-16)

- Upgraded `src/predictions/analysis/life_area_engine.js` to v1.1.0. The six domain reports now optionally collect D7/D9/D10 placement facts through the existing divisional-chart provider, without creating new varga calculators.
- Reuses KP Part 13's existing Placidus significator engine and reports house-significator overlaps by life area. Existing KP event checks are shown only for the areas supported by that module (marriage, wealth and foreign travel); no substitute KP result is invented for career, children or property.
- Reuses the existing seven-Chara-Karaka convention from AI Prediction (Rahu/Ketu excluded; degree within sign descending) and labels the convention in the output.
- Reuses the existing seven-planet BAV → unreduced SAV calculator. SAV bindus are mapped to the domain houses; no new threshold, strength verdict or reduced-SAV interpretation is added.
- Reuses the current Vimshottari forecasting API and displays MD/AD/PD/Sukshma lord labels. Where KP Part 13 has a matching planet row, current-period lords are cross-referenced to the domain's houses; this is an evidence link, not a dated event prediction.
- Method results remain separate and carry `calculated`, `partial`, `not_evaluated` or `unavailable` status. Missing modules do not block the D1 evidence report.
- Added `tests/ASTRO_AGENT9_METHOD_INTEGRATION_TEST.js` for optional-engine integration, missing data boundaries, SAV aggregation, varga placements, Chara Karaka ordering and Dasha/KP linking.

#### Agent 9 integration limits
- D7/D9/D10 rows show placements only; no independent varga strength, dignity, aspect or event judgement is generated by this aggregator.
- KP Part 13 requires its own Placidus cusp prerequisites and may return unavailable outside D1/current KP conditions.
- SAV uses the existing unreduced seven-planet SAV output; Shadbala, reductions, transit bindus and source-specific SAV thresholds are not synthesized here.
- Current Vimshottari lords are not promoted to event windows unless a separate existing method explicitly does so.
- Jaimini Karakas use the app's seven-karaka ordering convention; alternative eight-karaka Rahu-included traditions are not merged.
- No live browser session with a real natal chart or independent ephemeris fixture comparison was completed.


## Agent 10 — Regression and reference-chart harness (2026-12-16)

- Updated `tests/test_structure_validation.js` to validate the current Yoga architecture: named evaluator registrations in `YOGA_IMPLEMENTATIONS` and named records in the `YOGAS_DATA` array. This removes two stale regex assumptions without changing Yoga implementation data or evaluator formulas.
- Added `tests/ASTRO_AGENT10_REGRESSION_BOUNDARIES_TEST.js` for missing/invalid inputs, unsupported Kalachakra anchors, Sarvatobhadra Vedha scope, Upagraha prerequisites, reference-only Ayurdaya limits, sparse D1 charts, absent optional methods and throwing providers.
- Extended `tests/agent3_reference_chart_validation.js` to exercise the embedded Parashara Light D1 fixture through the shared Arudha/Argala helpers and the six life-area evidence reports, and to statically verify Prediction-mode UI wiring and script load order.
- Full targeted regression set: 17 test programs passed, including Agent 5–9 coverage, shared engine, rule registry, Yoga/Dosha, KP relationships, step-by-step (16/16), reference chart and structure validation (42/42).
- Browser automation was not available in the workspace (`playwright`, `puppeteer` and `jsdom` are not installed). Prediction UI integration is statically checked; no live browser session is claimed.
- Reference-chart provenance remains the chart data embedded in `assets/js/main.js`, labelled in the existing test as Parashara Light 7.0.1 (7 Oct 1977, 23:45 IST). This harness checks downstream calculations against test formulas and application conventions; it does not independently certify birth data, ephemeris, timezone or ayanamsa.
- No astrology formula, rule outcome or source-specific convention was changed to make tests pass.

## Agent 11 — Live DOM and independent reference-chart verification (2026-12-16)

- Added `tests/ASTRO_AGENT11_SWISSEPH_REFERENCE_TEST.js`, which reads the embedded Parashara Light 7.0.1 planetary positions and compares Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, mean Rahu and derived Ketu against a fresh calculation through the bundled Swiss Ephemeris WASM wrapper.
- Under an explicit Lahiri sidereal assumption and ±0.25° tolerance, all nine planetary positions pass. The source comment gives 7 Oct 1977 23:45 IST but no birthplace; only geocentric planetary longitudes are cross-checked. Ascendant and houses are not independently verified.
- Added `tests/ASTRO_AGENT11_BROWSER_CONTRACT_TEST.js` for Prediction selector, output target, script order, UI render branch, six domain labels and report disclaimers.
- Ran a real headless Chromium DOM smoke using the actual shared-engine and Life-Area Engine source. The `lifeareas` selector was selected and the rendered DOM contained all six areas, separate cross-method sections and coverage limits.
- Full app navigation was blocked by the environment (`ERR_BLOCKED_BY_ADMINISTRATOR`); this is not reported as a full browser end-to-end pass.
- Corrected `tests/CHECK_PREDICTIONS.js` to use current nested source paths, actual global export names and current `pred-start` / `pred-end` field IDs; it now passes 51/51.
- Updated the legacy Swiss Ephemeris smoke `tests/test.js` to use the bundled `src/core/swisseph.js` wrapper instead of a missing package-internal path.
- Regression: 37/37 Node-executable tests passed; structure validation 42/42; step-by-step 16/16; planetary comparison 9/9 within tolerance.
- No astrological formula or source chart value was changed.

### Agent 11 remaining limitations
- The embedded Parashara Light chart's birthplace and explicit ayanamsa are not recorded in its source comment. Lahiri is therefore a test assumption, not a proven source setting.
- Full application browser boot, user-interaction and responsive-layout testing still need a normal browser environment with local navigation permitted.
- D7/D9/D10, Ascendant, house cusps and KP cusps need a complete reference chart with date, exact local time, timezone, birthplace and named calculation conventions.

### Agent 12 recommendation
- Build a multi-chart fixture catalog with explicit provenance and settings; verify D7/D9/D10 and KP outputs only where full source metadata is present, then run full application end-to-end tests in a normal browser.

## Agent 12 — Multi-chart, Varga and KP Placidus verification (2026-12-16)

- Added `tests/ASTRO_AGENT12_MULTICHART_KP_TEST.js`: 528 independent D1/D7/D9/D10 mapping cases across all 12 signs and part boundaries.
- Used the two documented Mumbai KP birth profiles (18 Sep 1981 01:20 IST and 7 Oct 1977 23:45 IST) to compare all 12 KP Part 12 Placidus cusps against the bundled Swiss Ephemeris Placidus solver. Swiss tropical cusps were converted using the same explicit application Krishnamurti ayanamsa to isolate cusp geometry; maximum differences were 0.004457° and 0.001302°.
- Verified opposite-cusp geometry and that missing latitude, missing longitude and unsupported polar Placidus inputs remain unavailable.
- Added `tests/ASTRO_AGENT12_APP_CONTRACT_TEST.js` for production D1/D7/D9/D10 provider paths, divisional Ascendant path, KP prerequisites and script ordering.
- Current Node-executable regression set: 39/39 passed; Prediction validator 51/51; structure 42/42; step-by-step 16/16.
- No astrology formulas, source chart values or prediction thresholds changed.

### Agent 12 limits / next
- D7/D9/D10 are checked against an independent formula oracle, not a second external chart screenshot; a source chart with explicit varga placements and conventions is still required.
- Full app Chromium dump timed out; static wiring passed, but full app boot, interaction and responsive E2E remain unverified.
- The two KP chart records are taken from existing project documentation; this validates the cusp solver, not the historical accuracy of the birth records or source screenshots.
- Next: Agent 13 — source-chart varga fixture intake and complete browser E2E.

## Agent 13 — Reference fixture intake and browser delivery verification (2026-12-17)

- Added `docs/validation/ASTRO_AGENT13_REFERENCE_FIXTURES.json` with three provenance-controlled records: two documented Mumbai KP profiles and the embedded Parashara Light D1 profile.
- Unknown birth/calculation metadata is represented explicitly as `null`; no source settings are inferred. No current fixture is marked ready for independent D7/D9/D10 validation because source varga placements and matching calculation settings are not documented.
- Added fixture readiness regression and a local HTTP asset smoke for all active scripts/styles referenced by `index.html`.
- Regression: 41 Node-executable test programs passed, 0 failed; 3 browser-console-only scripts remain excluded. Agent 13 asset smoke: 134/134 HTTP 200.
- Chromium requested local scripts, but full `--dump-dom` did not complete within a 90-second attempt. No full application DOM boot, interaction, responsive or E2E pass is claimed.
- No astrological formulas, source chart values, varga mappings, KP rules or prediction thresholds changed.

### Agent 13 limits / next
- Obtain an independent source chart with complete birth and calculation metadata plus source D7/D9/D10 placements.
- Run full browser interaction/E2E in an automation environment that can complete application boot and capture console/network failures.
- Continue to preserve `partial_metadata`, `reference_only`, `not_evaluated` and `unavailable` states rather than filling missing source details by inference.

## Agent 14 — Reference readiness gates and browser boot diagnosis (2026-12-17)

- Added `tests/ASTRO_AGENT14_REFERENCE_GATES_TEST.js` to independently enforce that a fixture cannot be marked ready for D7/D9/D10 comparison unless all three external source placement sets, provenance, complete birth metadata and explicit calculation conventions are present.
- Added `tools/astro_agent14_browser_probe.py`, a repeatable Playwright/Chromium probe that starts a local HTTP server, captures console/page/request failures, and distinguishes a successful DOM boot from an environment-blocked navigation or browser timeout.
- The current fixture inventory remains three records, zero independently ready for varga comparison. No external D7/D9/D10 chart was fabricated or inferred.
- Browser diagnosis: Chromium launches and the local HTTP server starts, but navigation to `127.0.0.1` is rejected immediately with `net::ERR_BLOCKED_BY_ADMINISTRATOR`. This isolates the current failure to the browser/navigation environment before application DOM boot; it does not establish an application defect or a successful E2E run.
- All 42 Node-executable test programs pass. The three browser-console-only scripts remain excluded from Node execution.
- No astrology formulas, chart data, varga mappings, KP rules or prediction thresholds were changed.

### Agent 14 remaining
- Supply an independently sourced D7/D9/D10 chart with full birth and calculation conventions to enable actual reference comparison.
- Run the browser probe in an environment that permits local HTTP navigation, then complete Prediction, KP, Partner Comparison and Muhurta interaction tests at desktop and mobile widths.

## Agent 15 — Sarvatobhadra current transit engine (2026-12-17)

- Added dedicated current-transit SBC method, screenshot-based 81-cell grid, three Vedha directions, traditional trigger layers, shared D1/Swiss/Vimshottari adapter and sampled evidence timeline.
- Added external public D7/D9/D10 placement intake (27 source entries) with source metadata gates and diagnostics; not accepted as a compatible reference.
- Node regression: 45/45 after providing HTTP server for asset test, 136/136 local script/style HTTP assets.
- Browser E2E runner delivered; execution blocked because Chromium binary is missing. Do not mark real interaction or responsive checks passed.
- Remaining: verified name mapping, exact pada ray geometry, complete functional-nature/compound-rule coverage, precise transition timing, fully compatible independent source chart and browser E2E.
- See ASTRO_AGENT15_VERIFICATION_REPORT.md for full conventions, limitations and test inventory.

## Agent 16 — SBC precision and partner (2026-12-17)
- Mirrored front-quarter Vedha and exact birth/88th-pada evidence under documented convention; diagonal and Abhijit quarter cases remain unresolved.
- Devanagari/IAST name suggestions, explicit candidate confirmation, independently calculated partner D1/Dasha, colored Chakra overlay and separate comparison evidence.
- One-minute brackets on observed timeline state changes with configurable 15-minute/1-hour/6-hour coarse sampling; cancellation and clipped boundaries.
- 47/47 Node programs; 137/137 active resources HTTP 200. Browser E2E blocked by missing Chromium; no visual acceptance claimed.
- See ASTRO_AGENT16_VERIFICATION_REPORT.md for source conventions, test coverage and limits.

## Agent 17 — SBC boundary-assisted timing and KP cross-reference
- Added owner-specific numerical roots for ordinary padas, the distinct Abhijit span, phase, speed, configured solar elongation and exact stored Dasha starts/ends; schedule includes inter-root samples and preserves legacy mode. One-second observed brackets; no claim of exhaustive contact discovery.
- Added independently computed native/partner Placidus KP data and 14 event-rule cross-references. Cusp gate, MD/AD, PD, and individual contact/star/sub-lord evidence are separated; no numerical outcome score.
- Explicit front-only Navamsa convention and Abhijit degree-span limits, root evidence table and full JSON export.
- Direct Swiss Placidus reference comparison and independent 5-minute contact-oracle validation added. Browser E2E and independent external varga chart acceptance remain open. See ASTRO_AGENT17_VERIFICATION_REPORT.md.

## Agent 18 — Daily and commodity SBC; business integration (2026-12-18)
- Shared six-tone nature/grade palette across SBC chart, contacts and timeline; scoped SBC workbench in Business.
- Independent native/partner daily, weekly, monthly and annual sampled traditional observations, KP/Dasha evidence, and JSON export.
- Dated commodity observations with explicit quote metadata and source, sorting, strict offline CSV import, partial traditional star mapping and hourly commodity contact reports.
- Optional KP sub-lord/sub-sub-lord numerical timeline boundaries. Actual Swiss tests confirm subdivision midpoints and observed root timing.
- 51/51 Node tests, 141/141 HTTP assets; browser E2E remains blocked by missing Chromium binary. Independent varga and unresolved exact-pada conventions remain open. See ASTRO_AGENT18_VERIFICATION_REPORT.md.

## Agent 19 — HIT Astrology prediction repair (2026-12-18)
- Fixed empty worker matrix, unsupported outer-planet pairs and stale display-house references. HIT now independently calculates a 9×9 matrix from natal D1, selected instant transits and a same-Moon Vimshottari tree.
- Auto-open snapshot, date/time and UTC offset, 24-hour daily prediction, eight life areas, 12 houses, explicit mixed/neutral/missing grades, exact contact evidence, Vastu reference, cancel and export.
- 53/53 Node programs passed; 142/142 HTTP assets. Actual Swiss test verifies 216 planetary samples and 288 house rows. Browser execution remains blocked by missing Chromium. See ASTRO_AGENT19_HIT_VERIFICATION_REPORT.md.

## Agent 20 — Performance optimization (2026-12-18)
- Deferred ten offline transcript libraries; initial local external script payload 37.35 MB → 7.40 MB. All data retained; on-demand, deduplicated, retryable, explicit loading state.
- Bounded raw exact-time ephemeris cache, 16 vargas from 20 rather than 320 Swiss calls; provider/node/focus-aware cache invalidation. Lazy memoized Vimshottari branches, full original tree byte-identical when expanded. Removed duplicate recalc.
- Removed idle per-frame aspects redraw, coalesced wheel/resize, eliminated redundant yoga and Muhurta work, guarded stale prediction requests. No calculation resolution reduction.
- 55/55 tests, 143/143 HTTP assets. Node + actual Swiss microbenchmarks recorded; full browser performance not measured due missing Chromium. See ASTRO_AGENT20_PERFORMANCE_REPORT.md.
