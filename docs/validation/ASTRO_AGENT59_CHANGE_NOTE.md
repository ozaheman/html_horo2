# Agent59 — new-person validation and targeted case studies

## Changes
- Kept Agent58 prediction weights and thresholds frozen. Added separately labeled component ablations, clock-consensus screens, route/house filters, person-cluster percentile intervals and an age/event-route baseline fitted only on the 185 timed development observations.
- Eight new-person retrospective holdout profiles, 61 calculated observations: 30 occurred and 31 specific Academy Award non-wins. A non-win does not mean no other award, career or life event occurred that year.
- Fourteen separate outcome-selected targeted profiles (36 historical observations, 28 calculated, 10 timed charts). Nobel prizes, Academy Awards, professional employment and business, property acquisition, design wins/commissions, ordinal marriages, lottery outcomes, and public legal chronology. No death, crime, imprisonment or gambling prediction model. Broad historical context for Benazir Bhutto only. Four targeted profiles have no qualifying clock; do not fabricate Lagna, KP cusps or exact Dasha.
- Full registry now 135 personalities, 411 observations, 79 timed charts and 274 timed/calculated observation records. Only 246 observations (185 development + 61 holdout) enter the comparative historical metrics.
- New panel: Predictions → Lifetime Event Graph → Agent59. Load archive, choose event/house, compare methods and controls, browse targeted studies and birth-clock variants. Load Agent59 before recalculating native lifetime graph to display event-specific diagnostic evidence.
- Positive-only targeted categories cannot yield balanced accuracy; legal events are excluded even from this targeted scoring. Second/third marriages are recorded by actual ordinal but a dedicated ordinal classifier is not validated. Property, employment, business, contracts, lottery and design commission are distinct case labels; sparse samples and proxies do not establish event-specific skill.

## Observed new-person retrospective results
| Method | Hits / 30 | False positives / 31 | Balanced score |
|---|---:|---:|---:|
| CSLAnchor (natal-only) | 12 | 0 | 70.0% |
| AllSSL | 15 | 5 | 66.9% |
| AD SL + CSL | 9 | 0 | 65.0% |
| ADSSL | 22 | 14 | 64.1% |
| ADSL | 23 | 19 | 57.7% |

The mixed-route control composition favors some natal screens. It is not an overall accuracy ranking of astrology. Awards alone: 7 winners versus 31 nominated non-winners, 5 people. D30 proxy 4/7 hits and 4/31 false positives, balanced score 72.1%; ADStar 4/7 and 9/31 (64.1%); ADSSL 5/7 and 14/31 (63.1%). Multiple comparisons, small sample, outcome selection and lack of independent controls elsewhere prevent production promotion. 
Timing of 16 day-level positive observations: ADSL overlaps 13; mean background exposure 81.25%. ADSSL overlaps 12; exposure 71.30%. Strict chain overlaps 3; exposure 15.70%. Neighboring background is unlabeled, not confirmed negative time.
No probability or causal validation. The application retains the previously implemented prediction engine; Agent59 reports exploratory historical evidence, not an optimized or newly proven forecast.

## Files
- ASTRO_AGENT59_NEW_REGISTRY.json and ASTRO_AGENT59_EXTENDED_REGISTRY.json: source-linked public data.
- ASTRO_AGENT59_HOLDOUT_RAW.json and ASTRO_AGENT59_EXTENDED_RAW.json: actual Swiss calculation records.
- ASTRO_AGENT59_VALIDATION_RESULTS.json: comparisons and detailed evidence.
- ASTRO_AGENT59_VALIDATION_PREVIEW.html: standalone local case/ranking explorer.
- ASTRO_AGENT59_ELIZABETH_HOLMES_CASE_STUDY.md: chronology and date-only chart uncertainty.
- ASTRO_AGENT59_METHOD_RANKING.csv and ASTRO_AGENT59_NEW_CASE_EVIDENCE.csv: exportable data.
- ASTRO_AGENT59_REGRESSION_RESULTS.json: regression output. HTTP and script checks do not demonstrate interactive browser E2E.
