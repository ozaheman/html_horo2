# Agent46 — event discovery, method agreement and historical verification

## Open the feature
Launch the same full local HTTP application as Agent45. Open **Predictions → Lifetime graph · Age 0–120 + timing, partner & event verification**. The lifetime graph and Agent45 timing and partner comparison remain. Below them is **Event discovery, calendar & historical verification**.

- Select or deselect activity tracks and apply support, competing and evidence thresholds. Defaults: 60% support, 60% competing, 70% minimum available score weight. Select a single activity to rank its strongest or most competing windows. Select multiple activities to find concurrent matches.
- Expand the lifetime year calendar; click a year to drill down. Monthly cells show mean support and competing strength, usable-time coverage and the portion of the period with support threshold matches. Click a cell to view the month. Dates are local to the horoscope's fixed offset, and first/last lifetime bins are clipped.
- Automatic window search preserves exact half-open Dasha PD intervals. Choose all intervals, any threshold match, support without competing threshold, competing/mixed, or simultaneous support matches. Rank chronologically, by peak support, by peak competing strength or number of simultaneous matches. CSV exports all selected tracks in the chosen date range (not only filtered visible rows), with exact UTC bounds and Dasha rulers.
- Compare five methods at one selected instant. Refresh the existing timing sample list to choose a computed instant, or calculate the actual transit layers for one activity in the full app. A clicked interval start is rounded upward to the first whole second for the date/time inspector; exact bounds remain in the source table and CSV.
- Add an observed event or a confirmed no-event local day; import recorded occurrences from the current Agent45 diary. Export/import verification JSON including thresholds, cutoff and observations. No diary data are persisted automatically.
- The standalone preview contains precomputed Swiss fixture data, an interactive year/month calendar, search, rank, method comparisons, and historical controls. Existing sampled instants can be selected; new astronomical calculations are unavailable in the preview.

## Calculation and scoring
The original Agent44 lifetime scores do not change. Support and competing strength are independent, and effective score weights below the selected evidence threshold are incomplete, never zero. Positive means the support threshold is met (mixed is still a positive candidate). Competing evidence remains separate. A high expense/loss theme does not mean a real financial loss. No outcome probabilities or monetary forecasts are produced.
Calendar aggregation weights each clipped PD interval by its duration. Means use known durations, usable-time coverage is shown separately, and partial coverage makes the calendar tone incomplete. Threshold-matched duration is divided by the full clipped bin, not known-only duration. Concurrent duration counts intervals with at least two selected support matches; it does not imply events happened simultaneously.

### Five clearly separated methods
- **Parashari/classical:** subset of original lifetime components other than KP cusp/star/sub (D1 lord, dignity, Bhavat Bhavam, D9/topic divisional chart, direct MD/AD/PD and active yoga context). Normalize within available subset weight with the minimum coverage threshold.
- **KP thematic:** separate original KP cusp/star/sub components; SSL and strict natal/period/fast trigger gate remain separate context from Agent45. A high thematic score does not assert a strict match.
- **Jaimini:** existing app Chara Dasha sequence variant and sign aspects; first 12-sign cycle only, using fixed-offset local calendar birth anniversaries (Feb 29 clamped when needed). Active sign occupation/aspected house links scored using existing event-route convention. No Chara AD, later extrapolated cycles or additional invented dignity/karaka strength. It is a thematic screen, not independent validation of Parashari reasoning.
- **Varshaphala:** existing solar return, year-lord/Mudda heuristic; qualitative status from actual same-instant Agent45 sample.
- **SBC:** actual same-instant event target Vedha with benefic/malefic lists. Do not interpolate between sampled dates.
Agreement counts known screens with support and separately those with caution. Qualitative methods have no made-up numeric strengths. Strict KP trigger details shown if the exact sample contains the activity. This is agreement between correlated rule systems, not empirical predictive accuracy.

### Historical verification
User-entered records are explicit binary labels, not manufactured life events. Occurrences can be date-only or timed to seconds; confirmed no-event observations must cover a whole day. Overlapping observations for the same activity or duplicate record IDs are refused. Records must be fully within computed lifetime chronology. Compare all overlapping PD portions for a date-only record; if threshold status changes, the chronology has a gap, or evidence is incomplete, exclude from scorable metrics and display unknown. Timed records use a one-millisecond interval. The cutoff classifies records into review or later-check; crossing records excluded from both. The same fixed user thresholds apply to both, with no tuning, training, or inferred negatives. TP/FP/TN/FN, precision, recall, false-positive rate, label agreement, observed base rate, sample coverage and raw counts are reported; undefined denominators show blank. These are descriptive statistics for entered observations only. User selection, retrospective tuning and small-sample bias remain. No real historical labels were supplied or inferred, so no actual accuracy claim is made. Verification JSON is profile-specific (birth instant and offset) and capped at 200 records / 300 KB.

## Deterministic validation
Swiss reference native: 7 Oct 1977, 23:45 Mumbai, Lahiri. 730 exact PD intervals over 120 years, 15 activity tracks, 100% chronology coverage. Default threshold produced 63 intervals with at least two support matches across all 15 tracks (not observed concurrent events). 2027 contains 12 fully accounted calendar months; 2028 leap-year boundary regression included. Existing Jaimini implementation produces a reverse first cycle of 85 calendar years for fixture; no beyond-cycle result. At Dec 20, 2026 midnight local, the frozen income sample includes five known screens; a one-second-offset unsampled query contains only the three lifetime/natal/Chara screens, with SBC and annual missing. No personal event forecast is established by these fixtures.

Synthetic tests: score/coverage limits, precise half-open clipping, weighted calendar, leap anniversary, incomplete periods, ranking and selection, distinct positive/negative labels, duplicate/overlap refusal, unknown-day and time precision, chronological metrics with zero-denominator handling, exact sample check, escaping, mock DOM selection and diary imports, script compilation. Test suite: 82/82 regression checks (81 non-HTTP plus 1 HTTP asset test); 178 local assets HTTP 200. Final two targeted Swiss and event-verification tests rerun after disabling unavailable transit button. The local Chromium wrapper exists but its browser binary is missing; interactive mock DOM/VM checks rather than actual visual browser acceptance.

New files:
- src/predictions/analysis/event_verification.js
- src/predictions/ui/event_verification_ui.js
- tests/ASTRO_AGENT46_EVENT_VERIFICATION_TEST.js
- docs/validation/ASTRO_AGENT46_VERIFICATION_SWISS.json
- docs/validation/ASTRO_AGENT46_VERIFICATION_PREVIEW.html
- ASTRO_AGENT46_EVENT_VERIFICATION.md
- ASTRO_AGENT46_REGRESSION_RESULTS.json

Updated integration: index.html, predictions_ui.js, Agent18 Swiss fixture test.
