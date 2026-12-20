# Agent49 — Fourth-house KP transcript and historical event refinement

## 1. Transcript audit

The exact submitted file did **not** exist in Agent48. Its copy is now stored at `docs/kp/kp-astrology-4th-house-transcript.md`; bytes verified against the supplied file (SHA-256 9c9248d6cd8e24d58dcebab4407a8d510ded4414f83ac3694ecb0f259df34440).

| Teaching chapter | Prior coverage | Source-specific addition |
|---|---|---|
| Ch. 3: own home | KP15 property/vehicle existing H4 CSL links H4, H11, H12; KP5/KP8 loan-financed property H4, H6, H11, H12 with additional conditions | Any H4/6/11/12 link; Ch. 10 example omits H6 and is separately displayed. Loan theme is not a loan recommendation. |
| Ch. 4: vehicle | Earlier vehicle and movable-sign rules; KP15 combined property/vehicle rule | Separate H4 CSL -> H11 or H12 rule, MD/AD Venus or movable-sign check. |
| Ch. 5: higher education | KP15 basic H4 and higher H9 cusp; H4/9/11 group already applies | Specific H4 CSL -> H9 rule (not a replacement for existing education screens). |
| Ch. 6: study-to-career alignment | Generic H4 education and H10 profession | H4 CSL -> H10 source check. |
| Ch. 7 and Ch. 10: mother relationship | Generic relationship caution in KP15 and other H4 variants | Ch. 7 H3 or H8; Ch. 10 states H3 and H12 and demonstrates an H12-only hit. Both retained as alternatives; highlight differences, not conclusions about a real relationship. |
| Ch. 11: away from birthplace | Earlier foreign travel H12 CSL and travel-house screens | H4 CSL -> H12 as away-from-birthplace theme. No guarantee of success abroad or failure at home. |
| Ch. 12: event timing | Existing date trees and timing screens | Active MD/AD links with actual dates. The speaker refers to a separate timing video not supplied; no supposedly exact property or foreign-success timing rule is invented. |

The vehicle rule uses a disclosed implementation choice: a direct Venus ruler, natal star/sub connection to Venus, or natal placement in Aries/Cancer/Libra/Capricorn; MD and AD assessed separately. The transcript does not define the precise meaning of a Venus connection. Natal promise and timing status remain separate. Where Placidus data or cusp consistency is missing, all new H4 checks remain incomplete. All six rows are original source-specific screens, not universally agreed classical KP or empirically established outcomes.

## 2. Where to open

- **Predictions → KP → KP Significators, Dasha and Event Timing → Fourth-house CSL**
- **Predictions → KP Vimshottari Dasha Dates** (in Natal Kundli report where used)
- **Predictions → Lifetime graph → Historical verification & configurable rule weighting**

The separate standalone HTML includes all prior preview panels plus the fourth-house report and history workbench. It can compare the precomputed natal/Dasha data locally; use the full app for another horoscope. No life events are preloaded.

## 3. Historical refinement

- Record an occurrence at an exact local instant or within an inclusive date range; absence must be explicitly confirmed for the entire recorded date/range. Up to 366 days per record, 200 total, completed history only. Duplicate and overlapping observations for the same activity refused. Unrecorded days never treated as negatives.
- Independent configurable multipliers (0–3): D1/dignity/Bhavat Bhavam/varga, KP natal cusp, MD, AD, PD and yoga context. Each multiplier rescales the previously implemented evidence weights; support and competing denominators include only known components. Default multiplier 1 reproduces the original score. Minimum evidence coverage 70%. All-zero weights are rejected.
- The candidate never modifies the original lifetime series. Neither support nor competing percentages represent probability. Original and candidate use the same configured display thresholds.
- Show separate TP, FP, TN, FN and unknown counts and descriptive precision, recall, false-positive rate, agreement and scorable coverage. Null denominators remain unavailable. Any observation spanning changing threshold classifications or gaps remains unknown; calendar range cannot imply an exact event timestamp.
- Chronological review vs later split. Crossing records are excluded. Review does not evaluate later labels; lock copies both the policy and observations before revealing later results. Editing settings/records invalidates the lock. Repeated checks are labelled exploratory in the current UI session; exports retain the reveal count, but the system cannot enforce a scientifically blind holdout when the user already knows their past outcomes.
- Graph plots up to six activity tracks using exact PD boundaries: solid candidate, dashed original, no extrapolation across chronology gaps. Switch support, competing or evidence coverage. Select a date for noon trace or the first overlapping PD from an observation row to view component-specific raw and effective weights.
- Import prior Agent46 verification diary, or export/import a profile-scoped JSON and export comparison CSV. No automatic saving of personal diary to cloud/localStorage. Future dates refused. No optimization algorithm fitted to personal history and no generated historical claims.

## 4. Verified Swiss sample

Native from existing fixture: 7 October 1977, 23:45 Mumbai. H4 CSL Venus, house significations H3/H5/H12. Chapter-specific home/vehicle/away links are present via H12; higher-study H9 and same-field H10 links do not match this teacher's criterion; H3 mother caution and example variant H3/H12 both match. These are symbolic textual matches only. MD/AD Moon/Moon at the fixture instant have natal Cancer (movable) and therefore both pass the disclosed vehicle timing proxy. No claim of a purchase, education outcome, relationship or future migration is made.

Historical verification tests use four deliberately synthetic outcome labels (two review, two later) only to exercise the comparator; the preview starts without any such observations. Three real chart graph tracks over 2020–2026 contain 81 PD intervals each in the fixture. Original and default candidate values are identical. Changing the multiplier alters some separate candidate values without changing the original.

## 5. New files

- docs/kp/kp-astrology-4th-house-transcript.md
- src/predictions/kp/KP_fourth_house_transcript.js
- src/predictions/analysis/historical_refinement.js
- src/predictions/ui/historical_refinement_ui.js
- tests/ASTRO_AGENT49_REFINEMENT_TEST.js
- docs/validation/ASTRO_AGENT49_REFINEMENT_SWISS.json
- docs/validation/ASTRO_AGENT49_REFINEMENT_PREVIEW.html
- ASTRO_AGENT49_KP_TRANSCRIPT_REFINEMENT_CHANGE_NOTE.md
- ASTRO_AGENT49_REGRESSION_RESULTS.json

Modified files: index.html, src/predictions/kp/KP_prediction_15_significators_timing.js, src/predictions/analysis/kundli_report.js, src/predictions/ui/predictions_ui.js, tests/ASTRO_AGENT18_SBC_SWISS_DAILY_TEST.js.

## 6. Acceptance

85/85 regression tests passed; 185/185 local script/style assets returned HTTP 200. Targeted Swiss and Agent49 tests rerun after final minor import/graph-refresh correction.

## 7. Remaining limits

Actual predictive accuracy is not established. This is a rule comparison against explicitly entered observations and not a statistical probability model. The current edition does not include automatic statistical fitting or a full real-world independent study. Birth/profile offsets remain fixed (not historical DST recalculation). Exact actual transit/SBC sensitivity remains separately available in Agent45–48; the candidate weighting workbench intentionally compares the existing natal/Dasha evidence only. Real-browser UI acceptance remains unavailable because the Chromium launcher does not have its underlying binary; mock DOM/Canvas, inline-script parsing, Swiss fixture and HTTP asset delivery are used instead.
