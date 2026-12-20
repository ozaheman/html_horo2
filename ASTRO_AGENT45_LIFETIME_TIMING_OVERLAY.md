# Agent45 — Lifetime timing explorer & partner comparison

## Open the new panel
1. Open the full application using the same local HTTP launch method as Agent44.
2. Open **Predictions → Lifetime graph · Age 0–120 + transit, SBC & partner comparison**.
3. The existing selectable 15 lifetime tracks, age slider, support and competing scores, overlap windows, and expanded classical yoga screens remain intact.
4. Below that graph, use **Timing cross-checks**. Copy the lifetime cursor or enter a date, time, ending date and sample interval. Choose up to four activities. Inspect one instant, scan the range, or refine strict KP boundary windows. The end date is inclusive in the UI; the underlying search is half-open. Enter local time in the primary profile's configured fixed UTC offset.
5. Select an existing saved horoscope in the partner control, compare independent curves, zoom to dates, switch between support and competing scores, adjust the shared support threshold and inspect both profiles at the same UTC instant.
6. Record historical events in the diary. Enter a time only if documented; export/import a profile-specific JSON diary for reuse. Export sampled timing rows as CSV.

The standalone preview includes a frozen Swiss Ephemeris example and calendar-aligned lifetime data. The sample and event selectors, comparison graph, thresholds, zoom and historical diary are interactive. New astronomical calculations are disabled there; use the full application.

## Method and limits

- Retains the existing 100-point Agent44 lifetime graph; additional evidence is displayed separately. All percentages are rule-link strength, not calibrated chances of outcomes. Income/career/gain/loss curves are not monetary estimates or financial advice. Daily routine is a life-area track.
- Actual transit samples use one sidereal position snapshot per instant, shared across selected routes. Jupiter and Saturn show their full sign aspects and house occupancy; Rahu/Ketu use occupancy only, rather than silently choosing disputed aspects. Dots show sampled house occupation, not exact ingress times. Day-long conclusions are not inferred from one sample.
- Selected-date KP screen uses the cusp promise, exact MD/AD/PD periods, star, sub and sub-sub links, and actual Sun/Moon trigger positions. Jupiter/Saturn supply context. Boundary refinement uses the existing Agent39–43 solver on strictly eligible routes, up to seven days and 12,000 evaluations, with uncertainty brackets omitted. A result can validly contain no qualifying intervals.
- Varshaphala uses the profile's own Swiss solar-return instant and cached annual chart with the existing year-lord/Mudda Dasha method. The new summary-only path preserves solar-return and Mudda calculations but skips unnecessary monthly calculations. This is not a complete Tajika strength or Shadbala assessment.
- SBC lists actual benefic and malefic Vedha contacts, target cells, mechanisms, and personal Janma caution for each chosen event at the sampled instant. No deterministic disease, death, accident, wealth or marriage outcome is claimed.
- Cross-check tones distinguish supportive, mixed, competing, neutral and incomplete. Strict natal/period KP, fast trigger and annual alignment must all match for a qualified candidate; competing context is retained rather than canceled. Missing layers are incomplete, not negative proof.
- A selected range can cover up to 366 days with a 1–168 hour step, but no more than 64 unique astronomical snapshots and four event routes per scan. Up to ten cached annual charts per scan. Oversized requests are rejected visibly; no silent truncation. Calculations yield to the UI after four samples and cancel between samples or when the primary profile changes.
- Partner context has its own natal D1, Placidus KP data, Moon-based Vimshottari tree, birth instant and annual provider. No mutation of active BIRTH/BIRTH_ASC/BIRTH_PLANETS or Vimshottari state. Shared UTC interval intersections retain both exact Dasha boundaries. Shared support is min(A,B); shared competing is max(A,B). These are indicators, not joint outcome probabilities. Unknown data are left blank. The threshold identifies intervals where both support scores meet it, even in the competing-score display.
- For date-only recorded events, compare the full local day with every intersecting PD interval, showing score ranges and coverage; timed records compare a single instant and permit live transit inspection. No fabricated event time or historical events. Diary is held in the report, not persisted automatically; JSON import checks the birth instant and offset, and is limited to 100 entries / 200 KB. This is retrospective descriptive comparison, not a statistical validation or trained predictive model.

## Deterministic fixture and validation

Native reference: 7 Oct 1977, 23:45 Mumbai; partner reference: 18 Sep 1981, 01:20 Mumbai. Lahiri sidereal Swiss Ephemeris. Seven daily samples, 20–26 Dec 2026, four activity tracks (income, career, partnership, property), 28 event/sample checks. Actual Swiss positions tested against raw positions. Both profiles' solar returns and annual intervals checked independently; 1,427 calendar-aligned lifetime intervals with 100% coverage; 56% shared income rule-link score at the selected comparison instant. Strict one-day boundary search returned no eligible windows for that particular fixture rather than inventing times. All 28 sampled cross-checks were mixed under the configured gates; this is a fixture observation, not a forecast of actual events.

New deterministic test covers date/time validation, maximum sample budget, unknown-score preservation, exact shared interval intersections, date-only/timed diary precision, Canvas drawing, toggling, zoom, sample selection, CSV, cancellation and preview script compilation. The regression report records the full suite. No live Chromium visual acceptance was performed; Canvas/mock DOM and VM tests are not a substitute for live browser testing.

Files:
- src/predictions/analysis/lifetime_timing_overlay.js
- src/predictions/ui/lifetime_timing_overlay_ui.js
- tests/ASTRO_AGENT45_TIMING_OVERLAY_TEST.js
- docs/validation/ASTRO_AGENT45_TIMING_SWISS.json
- docs/validation/ASTRO_AGENT45_TIMING_PREVIEW.html
- ASTRO_AGENT45_REGRESSION_RESULTS.json

Integrations: index.html, predictions_ui.js, natal_phaladesh.js, varshaphala.js, integrated_event_timing.js, Agent18 Swiss fixture test.

Result: **81/81 tests passed** (80 non-HTTP plus independent HTTP asset delivery; 176 local script/style assets returned HTTP 200).
