# Agent94 — Event evidence, conflicts and retrospective comparison

## Open the panel
Extract the lean ZIP. Run `python serve_offline.py` inside the extracted folder. Open the printed localhost URL and calculate the profile using the existing Swiss Ephemeris settings. In Predictions → Report Centre choose **Event evidence · result & conflicts**. The standalone HTML contains the two previously supplied profiles and their prepared exact observations, not a live ephemeris.

Select one of three distinct KP pathways: Agent89 strict formula, Agent82 complete route, or Agent82 exploratory cusp anchor. Select AD, PD or SD, and an exact prepared point or a custom time in the full application. The activity selector and all-activity table show the actual selected cumulative rule gates, the associated exact KP cell, SBC nature and activation, and the applicable evidence. The result distinguishes:
- primary rule not met (SBC cannot override);
- primary rule met with supportive SBC;
- primary rule met with challenging/mixed SBC (explicit conflict, never cancellation);
- neutral SBC (no active mapped Vedha);
- missing/partial SBC or primary evidence (unconfirmed, not negative);
- exploratory anchor (not full natal promise, never labeled green as a complete result).

D1 Jupiter/Saturn common core contact, topical divisional occupation, BNN Jupiter/Saturn same-sign focal graha, Jaimini AD D9 Karakamsha, annual Mudda and natal Ashtakavarga remain separate evidence. Neither absent nor present contacts are independent positive/negative votes. No event probability, fixed time guarantee or recommendation follows. The Agent93 timing scanner also displays this verdict when inspecting a sampled period.

## Frozen historical comparison
Reused Agent81 130 documented event/control records (52 people), and Agent84 5-person marriage sample (305 civil-day rows: 5 actual wedding days and 300 surrounding comparison dates). Existing source URLs and date envelopes retained; not freshly fact-checked. No change to case selection, clock or Dasha rules after observing results. No new independent holdout or prospective validation. See case-row CSV for individual source and sample counts. Source-file hashes are preserved in the bundled audit data.

Each date envelope has eight regular midpoint samples plus the midpoint of every intersecting exact SD cell. All contact screens use these same points. A record passes if at least one sample meets its rule; unknown when no point passes and a value is missing. Full + SBC and anchor + SBC require both conditions at the SAME point. Supportive SBC means complete snapshot and at least one supportive and no challenging active mapped birth-anchor Vedha, based on current Rau convention and MD/AD/PD activation. This is an observation filter, not continuous-time proof.

The 43 documented negative records are non-wins in a named award ceremony. They are NOT general event-free periods, or valid negative controls for marriage/career/property. Adjacent-date wedding comparisons are not verified non-events. The ranking is descriptive balanced accuracy only for a single event category on the common complete subset of all methods, requiring at least five positive and five scoped negative rows, five people per class, and at least 80% coverage in both classes. Repeated person-observations are not statistically independent. Always and Never baselines are included. All other event categories and pooled data show raw match counts with no ranking. Historical results transfer only to matching A82 specification (cusp, core, signature and vargas); they do not validate Agent89 source-specific rules.

### Findings
- Archive: 87 documented event rows, 84 evaluable; 43 scoped controls. Three rows lack qualifying birth clocks. Complete A82: 0/84 events; 0/43 controls. Exploratory anchor: 10/84 events; 1/43 controls. Anchor + complete supportive SBC: 2/84 events; 1/43 controls. Eight event matches removed, no documented-control match removed.
- Marriage window pilot: five observed wedding dates, zero complete/anchor matches, zero with SBC. Exploratory anchor marks 22/300 adjacent dates; adding SBC marks 0/300. These are unverified comparison dates, not false positives.
- Only the named Academy Award route meets the descriptive ranking threshold; ranking must not be generalized to other events. Archive results are not proof of predictive power.
- This result does NOT support making supportive SBC a mandatory filter. No engine thresholds, Dasha gates or production ranking weights were changed. User-visible authority hierarchy is role-based (primary gate, SBC context, other contacts), not empirical confidence.

## Release and checks
41 previous report sections retained, one new panel (42 sections). All WASM/ephemeris, runtime chart and rule files, reference guides and libraries retained. Development reports/tests are left in the full development workspace; the new case CSV is a separate companion.
Verification: actual Swiss ephemeris retrospective calculations, selected-time gate and SBC parity on both supplied profiles, unknown and conflict handling, common-subset rank eligibility, mock UI and regression tests. Live browser play-through unavailable in the execution environment.
