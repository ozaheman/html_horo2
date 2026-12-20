# Agent53 — Combined native and partner prediction

## Integration

Baseline: verified Agent52 project ZIP (716 paths). The separately attached Agent51 HTML is a frozen registry preview, not the runnable project baseline. No Agent52 scoring rules were changed.

Open the full app, select the native, save the second horoscope as a profile, and open **Predictions → Lifetime event graph → Combined native & partner · life timing**. Select the saved partner and click **Calculate partner**. Choose up to four display tracks; change lifetime/year graph, support/competing measure, selected calendar year, exact overlap and activity. Calendar offset is explicit and independent of the two birth offsets. Solid lines represent the native; dashed lines represent the partner. The year CSV includes all 15 common activity tracks. The standalone preview contains frozen Swiss results, and supports inspection/graph changes but not fresh astrology calculations.

## Changes

- New independent two-profile comparison. Exact half-open UTC MD/AD/PD overlap partitions preserve gaps as incomplete. Each chart retains its original Dasha support, competing and known-coverage values. The displayed joint categories are logical rule comparisons rather than a combined weighted score or probability.
- Native and partner annual support/competing means are duration-weighted over each profile's known intervals. All joint category durations sum to the selected calendar year's covered date range, including incomplete intervals.
- Simultaneous activity list distinguishes supporting tracks in each person, shared activities and conflicts. Exact Dasha inspection includes each profile's natal promise, divisional cross-check, original score parts, KP source guide CSL/star/sub/SSL links, registry and yoga references.
- Same-instant sample search: independent natal KP and Dasha gates, fast transit, slow Gochara, annual Mudda and SBC contacts; separate Tara from each natal Moon. 1–4 tracks, at most 48 common instants (96 natal-scoped snapshots). Reuses one annual provider per profile. No replacement of separate native scores or global profile.
- Optional joint SBC election filter for mapped non-medical activities. Both must pass the existing complete SBC/Panchanga election engine to receive a clear label. A block on either profile blocks the shared sample; unknown evidence cannot be called clear. Requires matching Swiss sidereal settings, event coordinates/offset, 30/60/120-minute step and up to 3 days (48 sample cap). Input times use event offset for elections, viewer offset for transit-only comparison. Sampling is not continuous boundary refinement or a guarantee.
- No medical procedure or financial-return election, quantitative financial outcome, event certainty or statistically calibrated probability is provided. Scores are traditional symbolic rule indicators. Dates in the stand-alone preview are fixed historical/future fixture inputs, not a current transit feed.

## Files
- src/predictions/analysis/joint_partner_prediction.js
- src/predictions/ui/joint_partner_prediction_ui.js
- src/predictions/ui/predictions_ui.js (integration)
- index.html (two local script registrations)
- tests/ASTRO_AGENT53_JOINT_PREDICTION_TEST.js
- tests/ASTRO_AGENT18_SBC_SWISS_DAILY_TEST.js (extended Swiss integration)
- docs/validation/ASTRO_AGENT53_JOINT_PARTNER_SWISS.json
- docs/validation/ASTRO_AGENT53_JOINT_PARTNER_PREVIEW.html
- docs/validation/ASTRO_AGENT53_COMBINED_YEARWISE.csv
- ASTRO_AGENT53_REGRESSION_RESULTS.json

## Verification

Swiss fixture: native 7 October 1977, 23:45 Mumbai; partner 18 September 1981, 01:20 Mumbai. Independent Lahiri/Swiss chart settings as in the previous fixture. 117 common calendar-year groups, 1,427 exact shared intervals, 15 activity routes, 100% chronology overlap coverage. In calendar year 2027 (UTC+5.5) there are 20 exact overlap windows. With the four default tracks, 18 overlap periods have at least one supporting track in each chart, possibly with caution. This is not an event forecast. In the frozen 2 June 2027 Dubai business election test at 09:00–14:00 GST, six common samples all have a blocked result on both charts; the independently computed Tara labels at the first sample are Sampat and Parama Maitra. The same sample UTC instant and transit star are verified, as is the independence of annual solar return periods.

89 regression tests passed, 0 failed; 194 app assets returned HTTP 200. Dedicated unit test covers missing intervals, contradictory signals, exact duration sums, joint veto, validation, escaped labels and VM-rendered frozen preview sections. Swiss test verifies unchanged scores for each chart, actual independent natal/annual/Tara/SBC results, and no global profile change. Final UI-only changes additionally re-ran the Swiss integration and dedicated unit/VM boot tests. HTTP/VM tests are not real-browser interactive E2E; real Chromium was unavailable in this environment.

## Suggested Agent54

Historical event diary and joint evidence calibration: compare confirmed dated observations and explicitly recorded non-events against each independent rule route, preserve the birth profile and evidence version, report false positives/negatives and missing data; avoid assigning event probabilities without an adequately validated independent dataset.
