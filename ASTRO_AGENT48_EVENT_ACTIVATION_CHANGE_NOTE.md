# Agent48 — Event Activation and Strength Verification

## Open

**Predictions → Lifetime graph · Age 0–120 + timing, partner, forecast & activation → Event activation · natal promise × actual transit**

Select a date, day/month/year mode, and 1–6 of the 15 existing activity tracks. Press **Calculate activation**. Select an activity and a timestamp to inspect its detailed evidence, the 12-house heatmap, the planetary matrix and the exact Dasha intervals. The CSV exports the sample/event rows. The standalone preview contains all previous preview panels and this new dashboard with precomputed Swiss Ephemeris data; live recalculation requires the full app.

## New calculation path

1. Uses the selected-profile guarded lifetime context already provided by Agent45, with the exact natal promise and unchanged Agent44 lifetime support/competing/coverage scores.
2. MD/AD/PD from the exact Vimshottari date tree; Sookshma from Agent47's proportionate clipped PD subdivisions. Each level displays the existing KP direct, star, sub and SSL house routes and the independent strict KP check. SD is contextual and does not silently modify the inherited gate.
3. D1 lord and Bhavat Bhavam, D9, D10 and theme divisional confirmation; duplicate chart display is avoided. Displays the D1 lord's dignity and Rashi Tulya house on the divisional evidence.
4. Jupiter and Saturn natal whole-sign house occupancy plus Jupiter's 5th/7th/9th and Saturn's 3rd/7th/10th full sign aspects. Intersect their house sets. Highlight common core, supporting and competing houses, and whether the event lord's natal house is contacted.
5. Native's seven classical planet BAV tables and SAV from the bundled Ashtakavarga engine: validate BAV rows, individual totals (48, 49, 39, 54, 56, 52, 39), total SAV = 337, and every derived SAV cell before using the values. Failed validation produces explicit unknowns. Each BAV cell is the actual sampled transit sign in the **natal** BAV table. The 12-house matrix uses the natal Lagna mapping. Rahu/Ketu are not assigned borrowed points in this dashboard.
6. Reads available Shadbala components from Agent42 (Sthana, Dig, known Kala subtotal and Cheshta). Where the complete classical strength calculation is not established, no total or percentage is fabricated; no strength number is used to alter the KP gate.
7. Keep fast KP, annual Mudda and SBC as distinct contextual checks, including SBC benefic/malefic names. When an annual component has unknown data, the new activation panel preserves that unknown.
8. Separately list supporting, competing/unmatched and unknown evidence. Highlight Saturn delay-theme watch only when Saturn contacts a core house and a competing house or has low BAV. An unmatched gate is not a prediction of failure. A mixed contextual indication is not a cancellation or a guarantee.

## Display conventions (chosen implementation heuristics)

- BAV 5–8: support; 4: neutral; 0–3: caution.
- SAV 30+: support; 26–29: neutral; 0–25: caution.
- Gray = incomplete/neutral, red = gate not matched or caution, amber = mixed or timing not confirmed, green = supported or geometry contact (label identifies which).
- Strict match means the existing strict natal/MD/AD/PD/fast-KP/annual rule gate, not outcome probability.
- Support/caution can coexist even where the gate is unmatched. Broad evidence therefore frequently produces mixed contextual indications. No independent outcome probability is computed.
- Day mode: one local-noon sample. Month mode: daily local-noon samples. Year mode: weekly local-noon samples from January 1. Calendar cells show counts of actual samples, not all days or a continuous period. Fixed birth-profile UTC offset; not a DST-aware location engine.
- One astronomical snapshot per selected instant shared across activities. AV/natal strength/SD tree once per scan; annual charts cached within each scan. Cooperative yields every three samples and cancellation/profile-change guard. Max 53 snapshots and six selected tracks per year scan. No network request or new runtime dependency added.

## Actual Swiss fixture

Native: 7 October 1977, 23:45 Mumbai; 2027, six activities (income, career, business, marriage, children, property). 53 weekly samples and 318 event rows; 11 inherited strict rule matches, all with mixed contextual evidence; 159 natal promise unmatched, 118 period gate unmatched, 30 timing unconfirmed. No unknown activation check in this sample. All 318 rows have both supporting and competing contextual checks, a deliberately transparent consequence of the broad checklist rather than a claim of 318 events. Two annual charts cached. SAV total 337; partial Shadbala remains labeled partial. These test results are not future-event validation.

## Files

Added:
- src/predictions/analysis/event_activation.js
- src/predictions/ui/event_activation_ui.js
- tests/ASTRO_AGENT48_EVENT_ACTIVATION_TEST.js
- docs/validation/ASTRO_AGENT48_ACTIVATION_SWISS.json
- docs/validation/ASTRO_AGENT48_ACTIVATION_PREVIEW.html
- ASTRO_AGENT48_EVENT_ACTIVATION_CHANGE_NOTE.md
- ASTRO_AGENT48_REGRESSION_RESULTS.json

Modified: index.html; src/predictions/ui/predictions_ui.js; tests/ASTRO_AGENT18_SBC_SWISS_DAILY_TEST.js. The latter generates the Swiss fixture and standalone preview and verifies unchanged scores, all 53 samples, the Sookshma intervals, node exclusion and failure/unknown states.

## Acceptance and limits

**84/84 regression tests passed; 182/182 local script/style assets returned HTTP 200.**

The software tests check calculations, structural contracts, sample coverage, arithmetic, and mock interactions. They do not validate astrology against observed life events. The interactive browser acceptance could not be completed: the Chromium launcher exists, but its actual binary is not installed. No claim of real-browser UI validation is made. The preview is precomputed; use the full application to calculate other charts/dates. Existing classical rule sources remain attached to earlier panels; this update does not invent additional Sanskrit quotations or claim that the display thresholds are a new verified shastra rule.

For the next agent: event history calibration using a user-entered start/end and observed event label, versioned rule registry with source/variant and explicit eligibility, independent holdout evaluation with false-positive/false-negative counts. Preserve historical event verification and avoid representing uncalibrated scores as probabilities.
