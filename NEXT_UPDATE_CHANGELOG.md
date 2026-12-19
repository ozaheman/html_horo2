# Next Update Changelog

## Changes
- Shared Jyotish engine upgraded to v1.1.0.
- Added Scorpio/Aquarius co-lord strength resolver with source-specific evidence hierarchy and explicit not-evaluated states.
- Added stronger-owned-sign comparison for dual-owned grahas.
- Added all nine Graha Arudhas.
- Added Horoscope SHOW checkbox for Graha Arudhas, chart markers and planet-table summary.
- Added all-12-sign Argala selector chips while retaining chart-cell selection and active divisional chart context.
- Updated implementation notes, source audit and agent roadmap.

## Tests
- `node --check assets/js/main.js` — passed.
- `node --check src/core/jyotish_shared_engine.js` — passed.
- `tests/JYOTISH_SHARED_ENGINE_TEST.js` — passed.
- `tests/JYOTISH_ARUDHA_ADVANCED_TEST.js` — passed.
- `tests/HOROSCOPE_EXTENSIONS_TEST.js` — passed.
- `tests/JH_ARGALA_YOGA_COVERAGE_TEST.js` — passed.
- `tests/KP_PREDICTION_15_TEST.js` — passed.
- `tests/KP_PREDICTION_RELATIONSHIPS_TEST.js` — passed.
- `tests/MUHURTA_LIVE_CLOCK_TEST.js` — passed.
- `tests/partner_comparison_muhurta_heatmap.test.js` — passed.
- `tests/partner_comparison_muhurta_ui.test.js` — passed.
- `tests/step_by_step_test.js` — 16/16 passed.

## Verification limitation
No live browser session with a real birth chart was completed. Automated tests and source-derived worked examples were used.


## Agent 3 — Rule/source registry (2026-12-15)
- Added versioned registry v1.0.0 for Yoga, Dosha, Arudha, Graha Arudha and Argala rules.
- Exposes stable IDs, provenance state, tradition, formula, dependencies, exceptions, supported chart types, implementation status, coverage notes and test-fixture field.
- Added registry details to Yoga modal and JH-style Yoga/Dosha report tables.
- Missing source references remain flagged; they are not guessed.
- Added `tests/JYOTISH_RULE_REGISTRY_TEST.js` and `tests/JYOTISH_RULE_REGISTRY_WORKER_TEST.js`; made Yoga implementation enhancement safe in a worker context.
- Agent 4 evaluator consolidation is next.

## Agent 4 — Yoga & Dosha evaluator consolidation (2026-12-16)
- Upgraded shared Jyotish engine to v1.2.0 with canonical sign equality, conjunction, house/relative-house placement and evaluation-normalization helpers.
- Upgraded Jyotish rule registry to v1.1.0; JH reference Yoga rules are retained as 33 independent `yoga_variant` entries linked to canonical Yoga rows.
- Preserved existing Yoga evaluators; removed the JH reference loader's previous behavior of overwriting a base evaluator with a similarly named source rule.
- Added source-variant metadata and variant method details to the Yoga detail modal.
- Added `detectAllDoshasInChart()` and `detectAllJyotishRules()`; Yoga results now carry source, rule ID, implementation coverage, and independent JH variant outcomes.
- Updated the JH-style Yoga/Dosha worker report to evaluate all 33 reference Yoga variants and eight Dosha checks through the registry.
- Added `tests/YOGA_DOSHA_CONSOLIDATION_AGENT4_TEST.js`.

### Agent 4 verification
- `node --check` on all seven changed application JavaScript files and the new test — passed.
- `tests/YOGA_DOSHA_CONSOLIDATION_AGENT4_TEST.js` — passed (245 D1 Yoga rows, 8 Dosha rows, 33 source variants).
- `tests/JYOTISH_RULE_REGISTRY_TEST.js` — passed (292 unique registry rules; 141 calculated, 85 partial, 66 not evaluated; 98 missing-source flags).
- `tests/JYOTISH_SHARED_ENGINE_TEST.js` — passed.
- `tests/JH_ARGALA_YOGA_COVERAGE_TEST.js` — passed.
- `tests/JYOTISH_RULE_REGISTRY_WORKER_TEST.js` — passed.
- `tests/KP_PREDICTION_RELATIONSHIPS_TEST.js` — passed.
- `tests/step_by_step_test.js` — 16/16 passed.
- `tests/agent3_reference_chart_validation.js` — passed; this verifies project-embedded chart-derived calculations, not independent ephemeris accuracy.

### Verification limitations
- No live browser session with a real user chart was performed.
- Legacy evaluators that return bare `false` when required inputs are missing cannot always distinguish “not present” from “not evaluated”; this remains a rule-level coverage cleanup task.
- The broader comprehensive test script expects a browser DOM and is not a standalone Node test; it was not used as a pass/fail gate for this agent.
- The ZIP was selectively extracted for focused test execution because one legacy archive filename exceeds the current filesystem's filename-length limit; the original archive itself remains readable and intact.


## Agent 5 — Ayurdaya reference inventory
- Added a metadata-only Ayurdaya reference module and a source-boundary panel in the Yogas panel.
- Records three source group labels, four check states, and the external source profile's 20 / 8 / 12 coverage figures.
- Explicitly distinguishes source-profile coverage from application evaluation.
- Does not compute chart-specific checks or any lifespan/age/verdict.
- Individual check names and formulas remain unavailable in the readable source; no placeholders are presented as named rules.


## Agent 6 — Ayurdaya classical-method reference audit (2026-12-16)
- Added `src/core/ayurdaya_method_reference.js` with source-specific Pindayu, Nisargayu and Amsayu method records.
- Distinguished BPHS fixed Nisargayu allotments from a secondary dignity-scaled presentation.
- Distinguished BPHS Chapter 43 Amsayu wording from the separate Chapter 34 traversed-Navamsa wording.
- Added a reference-only expandable method comparison and planetary shares table to the Yogas → Ayurdaya section.
- Added method provenance, correction descriptions, unresolved implementation caveats and source URLs.
- No calculator, age, lifespan class, death timing or chart-specific longevity result was added.

### Agent 6 verification
- `node --check src/core/ayurdaya_method_reference.js` — passed.
- `tests/AYURDAYA_METHOD_REFERENCE_AGENT6_TEST.js` — passed.
- `tests/AYURDAYA_REFERENCE_INVENTORY_AGENT5_TEST.js` — passed.
- ZIP integrity — passed.
- Live browser test with a real birth chart — not performed.

## Agent 7 — Upagraha and sensitive-point engine

- Added BPHS Sun-derived Dhuma, Vyatipata, Parivesha, Indrachapa and Upaketu calculations with formula metadata and inverse check.
- Added BPHS day/night Kaal, Mrityu, Ardhaprahara, Yamaghantaka and Gulika ascendant-at-portion-start calculations.
- Added a distinct Phaladeepika Mandi ghati-table calculation; retained the previous midpoint convention as a separately identified point.
- Expanded chart overlay and planet-table output; removed weekday-only Gulika/Mandi placeholders from marriage and AI analysis.
- Added Agent 7 engine test. Live browser chart verification remains pending; polar sunrise/sunset absence is explicitly unavailable.


## Agent 8 — Sarvatobhadra, Kalachakra and Sahams (2026-12-16)
- Added source-bounded Kalachakra reference engine for four explicitly transcribed anchor nakshatras; unsupported nakshatras return `not_evaluated`. The engine reports Deha/Jeeva and reference-sign → dasha-lord/year data, not a full dated timeline.
- Added Sarvatobhadra named-star reference engine for the 28-star sequence including Abhijit and the nine named points. Full Vedha geometry remains explicitly not evaluated.
- Added expandable Prediction dashboard reference panels.
- Corrected Saham sign-arc detection and the Tajika Neelakanthi +30° correction; day/night reversal remains separate.
- Added `tests/ASTRO_AGENT8_TIMING_CHARTS_TEST.js`.

## Agent 9 — Unified Life-Area Evidence Engine (2026-12-16)
- Added `src/predictions/analysis/life_area_engine.js` with a consolidated D1 evidence view for marriage, career, wealth, children, property and foreign travel.
- Reuses `JYOTISH_SHARED_ENGINE` for sign/house calculations, sign-lord resolution and primary-house Arudha calculations; no duplicate house or Arudha formula engine.
- Displays house lords and their placements, house occupants, natural significator placements and Bhavat-Bhavam references.
- Added the `Unified Life-Area Evidence` mode to the Prediction dashboard and integrated the render path with `BIRTH_PLANETS` / `BIRTH_ASC`.
- All six domain definitions are explicitly labeled as a research synthesis; no net score, event promise, health/fertility conclusion, or Dasha timing is generated.
- Added `tests/ASTRO_AGENT9_LIFE_AREA_TEST.js`.

## Agent 9 — Multi-method life-area evidence integration (2026-12-16)
- Upgraded life-area evidence engine to v1.1.0 and connected optional existing D7/D9/D10 chart placements, KP Part 13 significators, seven-karaka Jaimini output, classical seven-planet SAV and current Vimshottari lords.
- Added per-domain KP house overlaps, relevant SAV house bindus and relevant varga placement facts; current Dasha lords are cross-referenced to KP significator houses when available.
- Kept each method separate; no composite score, prediction promise, health/fertility conclusion or inferred event timing.
- Added `tests/ASTRO_AGENT9_METHOD_INTEGRATION_TEST.js`.


## Agent 10 — Regression and reference-chart harness (2026-12-16)

- Corrected stale Yoga structure-count tests to recognize evaluator-map entries and Yoga catalogue records. Structure validation now passes 42/42.
- Added boundary regression coverage for invalid/missing inputs, deliberately unsupported reference slices, absent optional engines, and failing providers.
- Expanded the embedded reference-chart test across shared Arudha/Argala and Unified Life-Area Evidence; added static checks for Prediction selector/render integration and script order.
- Targeted regression: 17/17 test programs passed. Step-by-step: 16/16. Rule registry: 292 unique rules.
- Browser automation unavailable; UI wiring is statically validated only. Independent ephemeris verification remains outstanding.

## Agent 11 — Live DOM and independent reference-chart verification (2026-12-16)
- Added a Swiss Ephemeris cross-check for the embedded Parashara Light chart: nine geocentric sidereal positions pass within ±0.25° under the stated Lahiri assumption.
- Added a Prediction browser-contract test and performed a headless Chromium DOM smoke using the actual Life-Area Engine; six primary areas and scope disclaimers render.
- Full application navigation remains blocked by the environment; no full E2E pass is claimed.
- Fixed stale prediction validator paths, global export mapping and date input IDs; validator passes 51/51.
- Updated the legacy Swiss Ephemeris smoke test to use the bundled WASM wrapper.
- Regression: 37/37 Node-executable tests, structure 42/42, step-by-step 16/16.
- No astrological formulas or chart source data changed.

## Agent 12 — Multi-chart, Varga and KP Placidus verification (2026-12-16)
- Added 528 D1/D7/D9/D10 boundary-oracle checks across all 12 signs.
- Cross-checked both documented Mumbai KP chart profiles against Swiss Ephemeris Placidus cusps: 24/24 cusp comparisons passed; maximum deltas 0.004457° and 0.001302°.
- Added unavailable-state tests for missing location and polar Placidus cases.
- Added static production-app contract checks for D1/D7/D9/D10 provider routing and KP prerequisites.
- Regression: 39/39 Node-executable test programs passed; Prediction validator 51/51; structure 42/42; step-by-step 16/16.
- Full Chromium application dump timed out; no complete app E2E claim. External D7/D9/D10 chart placement comparison remains pending.
- No astrological formulas or source data changed.

## Agent 13 — Reference fixture intake and browser delivery verification (2026-12-17)
- Added a three-record reference fixture catalog with explicit provenance and null unknowns; no unsupported D7/D9/D10 reference claims.
- Added fixture readiness tests and local HTTP asset smoke; all 134 active local scripts/styles returned HTTP 200.
- Regression: 41 Node-executable tests passed, 0 failed; 3 browser-console-only tests skipped by design.
- Full Chromium app dump still did not complete within a 90-second attempt; no full browser E2E claim.
- No astrological formulas, chart source values or prediction thresholds changed.

## Agent 14 — Reference gates and browser environment probe (2026-12-17)
- Added a stricter fixture-readiness regression preventing incomplete source metadata or missing external D7/D9/D10 placements from being promoted to independent varga validation.
- Added a reusable Playwright/Chromium browser probe with local HTTP server startup, console/page/request failure capture, and explicit BLOCKED/TIMEOUT/PASS states.
- Agent 14 probe result: Chromium launch and local HTTP server startup succeeded; navigation was immediately blocked by `net::ERR_BLOCKED_BY_ADMINISTRATOR`. No application DOM or full E2E pass is claimed.
- Full Node-executable regression: 42/42 passed; 3 browser-console-only scripts excluded by design.
- No astrology formulas, source chart values, varga mappings, KP rules or prediction thresholds changed.

## Agent 15
- New Predictions/SBC current-transit engine and interactive 9×9 Chakra with shared native/ephemeris/Dasha data, evidence and sampled timelines.
- New source reference intake and diagnostic; 45/45 Node tests, 136 local assets HTTP 200.
- Browser E2E pending (Chromium executable missing); external varga comparison remains unaccepted due to source metadata and diagnostic differences.

## Agent 16
- Added source-bounded front-quarter Vedha, name-anchor suggestions, independent saved-partner overlay/comparison, and refined observed transit timeline.
- 47/47 Node tests passed; 137 local assets served. Browser E2E runner updated; execution still blocked by missing browser executable.

## Agent 17
- Added boundary-assisted timeline, source-bounded quarter coverage, full JSON export and separate SBC/KP/Vimshottari current-instant evidence for both profiles.
- Two new synthetic and production Swiss test programs. Browser runner extended; actual Chromium execution remains blocked. Independent external varga sample is still unaccepted.

## Agent 18
- Shared six-tone SBC classification and separate Business SBC panel.
- Daily, 7-day, 30-day and 365-day native/partner observations; KP event rules and JSON reports.
- Commodity analysis: dated quote snapshot, sorting, price metadata, CSV import and hourly symbolic contact analysis; no live prices or market forecasts.
- Optional KP sub/sub-sub boundary roots. New actual Swiss/WASM and core tests; 51/51 programs pass, HTTP assets 141/141. Real browser E2E blocked by unavailable Chromium binary.

## Agent 19
- Repaired HIT Astrology panel's missing matrix and report calculation; decoupled from worker constants and displayed varga/focus.
- Added native D1 instant and hourly daily reports with eight life areas, twelve houses, Dasha context, explicit contact grades, date/time, cancellation and JSON.
- Corrected dignity labels and ambiguous zero/negative/mixed reporting. Vastu kept as a traditional reference, not guaranteed outcomes.
- Verified 53/53 Node programs, 142/142 HTTP assets, and 24 real Swiss hourly observations. Browser E2E BLOCKED by unavailable Chromium.

## Agent 20
- Faster startup: deferred transcript sources, local retryable loading, correct comprehensive database aliases.
- Exact raw ephemeris cache across vargas; lazy Dasha tree; removed redundant Dasha and static aspect redraws; coalesced resize/wheel; cached invariant yoga work.
- 80.2% reduction in initial local script bytes; 16× reduction in Swiss calls for 16-var­ga calculation. Fully expanded Dasha tree and tested position outputs match Agent 19.
- 55/55 Node regression tests and 143/143 asset HTTP checks; browser performance probe blocked by missing Chromium.

## Agent 23 — reference-style SBC chart and Navamsa
- Four external D1/D9/pada/sound bands, reference lord/Tara/contact palettes, Tara matrix, bilingual chart, transcript comparisons, shared personal/business/mundane chart and standalone preview. See ASTRO_AGENT23_SBC_REFERENCE_CHART_NAVAMSA.md.

## Agent 24 — detailed SBC Muhurta
- Source-specific Vedha, Akrant/Bhukta/Bhogya, same-pada and Moon phase nature, event-place Lagna/Panchanga business rules, explicit exceptions, symbolic scan and 81-cell exclusions. See ASTRO_AGENT24_SBC_MUHURTA_RULES.md.

## Agent 33 — Event boundary timeline and SBC evidence
- Full selected-range natal promise/MD/AD/PD eligibility; root-assisted Sun/Moon KP Star/Sub/SSL search within seven-day/12,000-snapshot budget.
- Time-scaled broad and narrow tracks, distinct SBC color-coded representative points, evidence details and annual Mudda cross-check.
- 69/69 tests pass; actual seven-day Swiss validation, 565 roots, 6,739 snapshots, 173 symbolic matching intervals. Browser interaction still unverified (missing Chromium binary).

## Agent 34 — classical natal Phaladesh
- Extended Natal Kundli narrative with nine planetary condition reports, 12-house drishti and house paragraphs, selected source-linked Phaladeepika themes, BPHS dignity/friendship/degree/audited partial Shadbala and Brihat Samhita yuti context.
- Added distinct support/challenge/mixed indicators, measured natal speed, conditional Mercury, degree-based combustion, classical five-planet war candidate screening and source/limitation notes.
- 70/70 regression programs passed. Actual Swiss natal verification covers all nine speeds and seven strength traces. Full Shadbala, definitive Graha Yuddha resolution and interactive browser verification remain incomplete.
