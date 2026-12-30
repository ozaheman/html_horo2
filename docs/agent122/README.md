# Agent122 · Simultaneous life-event calendar
Version 122.0.0 · 30 December 2026

## Use
Open the existing application with its normal local server. Under Predictions → Automatic event window review → Simultaneous life-event calendar:
- Select either loaded profile, choose ordinary mapped activities (all, preset, or custom), and a GST start/end date, up to 366 days; the end is exclusive.
- Choose NL, SL or SSL, MD/AD/PD/SD, and progressive timing or the stricter selected-layer full natal gate. At MD, one core house is eligibility only; at deeper levels the union must complete the core. The production SL gate and opposing house context are shown separately. A gap is unknown.
- The calendar partitions Dasha boundaries once. Filter shared/nested, non-nested, cross-group, opposing or all intervals. Inspect each pair's shared and unique links, natal and active evidence. Identical core sets are grouped; nested sets are not distinct supporting combinations. Non-nested geometry still does not establish an independent event.
- Monthly exposure, route totals and the chronological table show duration and number of matching labels, not event occurrence or probability. The existing Agent117 context (where data are available) can be calculated once for a selected route at the inspected interval midpoint. It does not alter the overlap classification; Muhurta has its existing dedicated panel. CSV exports all exact interval rows; print includes summary and the first 25 multi-match rows.
- Profile selection is independent, not a combined partner forecast. Health, legal, financial outcome and other record-only predictions are excluded; historical event records remain available in their existing panels.

## Audit and results
18 previously used records (16 exact, two ranges); four historical-only records excluded. No new independent cases. Each source-local noon sampled; 960 nearby dates for exact cases, not verified event-free controls. No other coincident event labels verified. One case (Armani) uses a different default geometry from the prior selected route and is excluded from parity comparisons. The benchmark is a retrospective rule-overlap study, not evidence of predictive accuracy.

| Layer | Recorded-rule matches /16 | Non-nested co-matches /16 | Nearby non-nested /960 |
|---|---:|---:|---:|
| NL | 2 | 8 | 510 |
| SL | 3 | 13 | 818 |
| SSL | 7 | 16 | 901 |

The larger SSL match count accompanies very broad exposure on unverified nearby dates. Do not choose the SSL layer or change weights on this basis. All prior production rules, weights and historical archives retained. The 480 KP and 522 BNN reference patterns are not all live timed routes.

## Reproduction
- `TZ=UTC node tools/agent122_simultaneous_calendar_study.js` (bundled Swiss WASM; output directory override via A122_OUTPUT).
- `node tests/ASTRO_AGENT122_SIMULTANEOUS_TEST.js`: 3,291 parity checks, six real-profile duration scans, synthetic overlap, gap, permission and UI mock/CSV checks.
- `study.json`, `daily.json`, `report.html` contain the archived results. No full browser validation (Chromium executable unavailable).
