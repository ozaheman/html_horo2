# Agent52 — event-specific Phaladesh: year and age synthesis

## What is new

Open **Predictions → Lifetime event graph → Event-specific Phaladesh · Year / age synthesis**. The new section combines the existing natal evidence, exact MD/AD/PD chronology, KP guide variants and reviewed legacy rows, and optional actual annual/SBC/transit snapshots. It is additive: original Agent44 scores, Agent49 historical policy, Agent50 multi-system methods and Agent51 source screens are not changed.

- Select/deselect any of the 15 existing event/life-area tracks; graph original support average, competing average or share of time above each threshold. The new controls change the display/grouping, not the natal score model.
- Group by calendar year or completed age (calendar birthday to birthday, fixed profile offset; Feb 29 clamped to Feb 28 in non-leap years). Initial and final partial calendar years are explicitly clipped to the computed lifetime. Calendar age groups differ from the existing 365.25-day Dasha-year axis.
- For each group show duration-weighted original support/competing averages, known duration, exact support/competing/mixed days, peak known support PD, predominant rule-link durations and concurrent pairs/episodes (including clean versus mixed). Select an exact PD interval for detailed narrative.
- Inspect D1 event lord and classical components, Bhavat Bhavam, D9, D10, topic divisional chart, Rashi Tulya house placement and its route. Duplicated divisions are shown once. Rashi Tulya overlap is context, not a new vote.
- Show the inherited natal KP promise, NL/SL/SSL and explicit source-guide variants, period star/sub/SSL houses and reviewed related Agent51 registry rows. Guide cusp and graph cusp are shown separately, including different-cusp cases (H7 business vs H10 guide and H9 travel vs H12 guide).
- Add event-specific Phaladesh text for support, competing, mixed, below-threshold or missing evidence; when a sample shows natal promise without period activation, describe that gate mismatch without inferring a future delay duration. No generated claim of actual occurrence.
- Run actual Agent50 multi-system observations for 1–6 selected tracks within one selected year/age group: weekly, 14-day or 30-day spacing, up to 96 shared snapshots, only whole local dates fitting the chosen group. Compare 11 methods, source traces and same-instant strict-gate pairs. Selecting a sample identifies its exact PD interval. Sample dates outside selected group or event are not attached to the narrative; no implied continuous transit coverage.
- Compare reported Agent49 historical records with actual exact original Dasha overlaps, honoring date ranges, exact timestamp precision, overlap and completed-date validation. No new accuracy metric; no synthetic observation is displayed as real.
- Export the complete year/age table as CSV, and retain the existing detailed event graph.

## Source-specific KP guide checks

The previously supplied `docs/kp/kp-astrology-master-guide-v2.md` and existing `KP_prediction_15_significators_timing.js` provide 14 registered guide event groups, mapped into 17 contextual variants across the 15 graph tracks. The source's scope is explicit: foreign travel is narrower than all travel, sudden gain/loss narrower than general gain/loss, job continuity is not a job-change promise, basic and higher education are distinguished, loan and repayment are distinct, child-family context does not predict fertility or medical outcomes.

For natal guide checks, use the source cusp's CSL combined KP houses; display the support and caution groups and the actual tested CSL target. Income requires at least one of H2/H6/H10, so H11 alone does not pass. Job H10 CSL checks H6; business H10 CSL checks H7. Explicit promotion timing uses both H10 and H11 across MD+AD (the source describes timing, so the natal cusp is context, not a new prerequisite). Sudden gain needs H8 plus H2/H6/H11 across MD+AD, and sudden loss needs H8 plus H12. Other guide variants show MD+AD direct stellar overlap as separately labelled context, **not** a fabricated complete timing gate. Caution links are not automatic cancellation. These checks do not replace inherited KP15 behavior.

Agent51 registry context remains restricted to reviewed entries, and identical opposite-polarity formulas remain flagged. Registry rows and same-method fragments are not independent votes. No new shloka or external classical-source validation was introduced.

## Exact chronology and sample semantics

The report checks chronology ordering and rejects overlapping intervals. Gaps remain unknown. Activity averages are duration-weighted over known PD intervals; coverage is known duration / entire group duration. Group status applies thresholds to averages only when all duration is known. Exact supporting and competing durations may overlap for mixed evidence. Concurrent pairs are actual shared half-open PD intervals above original support threshold, not events and not forecast probabilities. Mean scores, duration shares, and sample counts must never be combined as statistically independent evidence.

Original score percentages are symbolic rule-strength scores, not likelihoods or monetary estimates. Life-area track labels are themes; do not make health, legal, financial or safety decisions from them. This release does not predict death, disease, fertility, or personal conduct.

## Production Swiss fixture

Native data: 7 October 1977, 23:45, Mumbai, UTC+5:30. Six selected activity tracks (income, career, promotion, marriage, property, business). Full timeline partitioned into 121 civil-year groups and 120 calendar-age groups, equal exact coverage in both. 2027 includes 13 overlapping PD intervals.

The 2027 original Dasha scores generated one concurrently supportive pair (income / property) covering 251.551847 days at the existing 60/60/70 thresholds, with both above support and below competing thresholds during this overlap. This is a duration of symbolic links, not a predicted property purchase or money gain. The shared actual 2027 sample scan produced 27 astronomical snapshots, 162 activity rows, 4 individual inherited strict-gate matches, and **zero** same-instant strict-gate pairs. These findings are intentionally shown separately. A synthetic exact-date and date-range history test accepted two records and rejected an overlap; no event history was invented.

Standalone preview uses this embedded Swiss fixture for group, activity, Dasha and sample selectors; live Swiss calculation requires full application. Tests check partitions, February leap dates, exact score identity, false concurrency prevention, unknown/polarity handling, source specific gates, Agent51 context, mock interactions and preview scripts. Chromium launcher lacks executable in the environment; no full live-browser acceptance claimed.

## Next: Agent53

Profile comparison and shared-event windows: support primary/partner independent charts; exact overlap of separately calculated Dasha and source gates, chart-specific timezone handling, shared SBC anchors, transparent contradictory evidence, and preserve separate original scores and historical records.

**Regression result:** 88/88 tests passed; 192 local script/style assets returned HTTP 200. Individual checks are listed in `ASTRO_AGENT52_REGRESSION_RESULTS.json`. The two all-track CSVs (`docs/validation/ASTRO_AGENT52_ALL_TRACKS_YEAR.csv` and `docs/validation/ASTRO_AGENT52_ALL_TRACKS_AGE.csv`) contain exact original-score grouping for all 15 life-area/event tracks, not the sampled 11-method transit analysis. The six-track test report is separate.
