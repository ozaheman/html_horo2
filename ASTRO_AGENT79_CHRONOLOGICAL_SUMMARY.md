# Agent79 — Chronological activity and evidence summary

## Open the report
In the full project, select **Predictions → Report centre → Chronological summary**. A shortcut is also shown above the Overview. Set the existing prediction start/end dates first. The standalone HTML opens on the chronology for Native and Partner (birth data already used in the existing project). Select a profile, filter by life area, strict/broad/context/competing evidence, or search for an activity. Click **Calculation & evidence** to expand its house, planet and timing references. Previous/Next page through 12 rows; Export CSV exports every row matching the current filters, not just the page. In the full app, calculate another saved profile using the profile selector first, then select it in Compare profile. The standalone already contains both.

Dates are displayed in Dubai (UTC+4), independently of the natal birthplace time offset. End dates are exclusive. CSV timestamps are UTC. Print selected / Print complete report uses the full candidate/context chronology of the selected profile, not the current filters or joint comparison. Use CSV for the filtered or compared selection.

## What changed
- 32 report panels (the existing 31 retained, plus chronological summary).
- 38 distinct activity routes: 37 existing Agent61–63 routes and the Agent60/77 professional-entry route. No new event-outcome rules, learned weights or scores. Distinct event stages remain distinct, even where they match the same period.
- One row per route per clipped nominal MD/AD/PD interval, sorted by start and end. Exact computed period boundaries are not exact predicted event times.
- Strict KP, broad-only KP, legacy context-only, competing context, no match and incomplete states. The original fixed ≥60 legacy rule-score flag is preserved, not a probability. Legacy proxy-only stages do not qualify based on proxy scores.
- Same-row competing or rival stages are separately marked (not silently suppressed); green strict and amber broad show rule matches, not a good outcome. Red denotes competing context, grey context/no match/incomplete.
- Expand evidence: cusp NL/CSL/SSL, CSL combined houses, required core and AD signature, MD/AD/PD lord links (star/sub/SSL separately), missing core, seven discrete birth-clock scenarios (−5, −2, −1, 0, +1, +2, +5 min), previous route-specific retrospective hit and control counts where available.
- Separate D1 Jupiter/Saturn double-transit and projected divisional occupation context at each nominal interval midpoint; seven-karaka Karakamsha AD link; annual Mudda/Year lord/Muntha house links at midpoint. Existing related broad topic timing windows (Agent74, including SBC and divisional context) can overlap; these are not event-stage votes. BNN natal and reference-chain context is not a date trigger.
- Joint view intersects the exact same activity route with broad KP support in both profiles, using UTC interval intersections. Both original chains and diagnostics remain available. It does not infer a shared event, marriage outcome, relationship quality or independent evidence.
- Maximum 366 days for this summary, respecting the existing nominal coverage and making out-of-range data explicit. For longer ranges, use the existing event finder / lifetime calculator. Divisional transit/annual context is a midpoint sample, not a continuous intraday test. Existing detailed timing and all 23 charts remain available.

## Reproducible integration check
Both saved example charts were calculated using the bundled Swiss Ephemeris, Lahiri, the existing KP cusps and Vimshottari tree. Reference range: 27 December 2026 00:00 through 27 March 2027 00:00 Dubai, end exclusive (90 days).

| Profile | Routes | Nominal intervals | All route checks | Strict | Broad only | Legacy context only | Competing only | No match | Incomplete |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Native | 38 | 3 | 114 | 0 | 6 | 3 | 0 | 105 | 0 |
| Partner | 38 | 1 | 38 | 3 | 16 | 0 | 0 | 19 | 0 |

All seven birth-clock scenarios calculated for both. Six overlapping interval checks across two routes (payment/fee administration theme, family ceremony theme). They are symbolic overlap checks, not predictions that payments or ceremonies will occur.

13 existing regression suites (Agent63, 65, 68–78) passed, plus Agent79 unit/integration and DOM-shaped interaction checks. Inline script syntax and ZIP integrity checked. A graphical browser end-to-end check was not available because the configured Chromium binary was missing. No new retrospective or prospective accuracy study was undertaken.

## Code references
- `src/predictions/analysis/a79_chronological.js` — aggregation, context, evidence filter, exact overlap, export, UI rendering and binding.
- `a60_event_specific.js`, `a61_life_event_timeline.js`, `a62_family_travel_property.js`, `a63_event_stages.js` — existing experimental event-specific screens; `a58_calibration.js` clock scenarios; `a65_varga_transits.js` projected transits; `a74_unified_timing.js` broad context; `a61_historical_summary.js` previous archive.
- `a68_report.js`, `src/predictions/ui/a68_report_ui.js`, `predictions_ui.js`, `index.html` — report integration.
- `tests/ASTRO_AGENT79_CHRONOLOGICAL_TEST.js` — regression and mock interaction checks.

## Interpretation and limitations
These are traditional/experimental Jyotish rule matches. Exact event dates and personal outcomes cannot be established from them. Existing case match counts are retrospective, often small, and lack scoped controls for many routes; they are not accuracy percentages. Different methods use related astrological inputs and are not independent votes. No changes were made to production rule weighting, and legal stages remain recorded observations only. Do not use astrology to make financial, medical, legal or other high-stakes decisions.
