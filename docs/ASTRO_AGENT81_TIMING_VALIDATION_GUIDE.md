# Agent81 — Timing calendar and retrospective validation

## Start here

Open the standalone HTML for the two saved profiles, or unzip the full project and start it using the same workflow as Agent80. In Predictions → Report centre → Timing calendar & validation, choose the profile, rule screen and life area. Type a route name to filter, expand evidence details, or export all filtered rows to CSV. In the full application, calculate the partner first to enable Both profiles and Same-route overlap. The standalone includes both precomputed reports. The previously built event promise, profession/spouse profiles, business types, 23 vargas, SBC, BNN and other report modules remain available (34 sections total).

The new calendar shows broad MD/AD/PD as its default screen. Exact calculated Sookshma Dasha (SD) boundaries are derived from the original, unclipped PD using the nine Vimshottari fractions. Six-hour UTC grid cuts also split these intervals. Each grid cell uses one midpoint transit calculation, not a solved ingress time. Date windows use Dubai UTC+4 and CSV dates use UTC with exclusive end. The calendar uses at most 90 days of the selected range; the existing longer-term timeline remains available.

## What is being compared

- Primary KP broad and strict rules remain unchanged. CSL means cusp sub-lord, NL means nakshatra lord, SL means sub-lord and SSL means sub-sub-lord.
- The experimental SD SL and SSL gates check the existing route-specific AD signature. Both require both links; they do not change the natal promise.
- Projected Moon gate: a Moon and a slow planet occupy a route-core house in the same declared non-D1 division, not necessarily the same house.
- Transit Moon KP gate: Moon NL touches the route core, while Moon SL and SSL each touch the route's AD signature through the corresponding natal combined-house lists.
- More restrictive screens cannot add time to the broad screen; they can fragment it into more separate windows. No count represents an event count or probability. Joint profile matches are same-route overlaps only, not inferred shared outcomes.
- Event stages remain independently labelled: enquiry, award/commission, agreement, payment, etc. Calendar matches are records for traditional interpretation, not advice, financial estimates or objective forecasts. Legal, medical and childbirth outcomes are not forecast.

## Historical check

Previously inspected records from Agent60 (118 day-precision rows retained after excluding nine) and Agent65 (12 records). Total 130 records, 52 people, 87 documented events and 43 documented award non-wins. Three records lack a qualifying A/AA birth time; all methods abstain on these. Date-only/uncertain time envelopes are used as originally recorded, including conservative UTC envelopes up to 50 hours. A hit means any sampled window overlap within that envelope, not a verified event time. The procedures and sources are included in docs/validation/ASTRO_AGENT81_TIMING_AUDIT.json; no new source research or blind holdout was performed.

| Rule | Observed event overlaps / 87 | Award control overlaps / 43 | Abstentions | Mean sampled exposure (known records) |
|---|---:|---:|---:|---:|
| Broad MD/AD/PD | 22 | 1 | 3 | 18.1% |
| Strict MD/AD/PD | 2 | 1 | 3 | 2.4% |
| CSL + NL chain | 9 | 1 | 3 | 7.9% |
| CSL + SL chain | 13 | 1 | 3 | 11.0% |
| CSL + SSL chain | 12 | 1 | 3 | 10.2% |
| Broad + SD SL | 17 | 1 | 3 | 13.3% |
| Broad + SD SSL | 12 | 1 | 3 | 10.2% |
| Broad + SD SL and SSL | 10 | 1 | 3 | 7.7% |
| SD both + varga Moon | 8 | 1 | 3 | 2.0% |
| SD both + Moon KP | 8 | 1 | 3 | 4.1% |
| SD both + both Moon checks | 5 | 1 | 3 | 0.6% |
| Always baseline | 84 | 43 | 3 | 100.0% |
| Never baseline | 0 | 0 | 3 | 0.0% |


**Interpretation:** the broad screen retains more known events than the narrow screens. Narrowing reduces exposure but misses more recorded events, so no method is promoted as proven more accurate. The only negative controls are named Academy Award non-wins at nominated ceremonies. Other routes have positive-only evidence, with no independent prospective controls. Always/never are reference baselines on the same calculable subset. These descriptive overlaps cannot establish predictive validity or event probabilities.

## Saved profile calculation, 27 December 2026 to 27 March 2027 (Dubai)

| Profile | Routes | Sample cells | Broad windows | SD SL+SSL windows |
|---|---:|---:|---:|---:|
| Native | 37 | 381 | 42 | 15 |
| Partner | 37 | 367 | 133 | 79 |


## Reproducibility and checks

- tools/make_agent81_audit.js regenerates the archived audit using Swiss Ephemeris.
- tests/ASTRO_AGENT81_TIMING_VALIDATION_TEST.js checks the original PD partition, contiguous coverage, unknown handling, narrow-screen containment, control scope, baseline counts, joint overlap, CSV and mock-DOM interactions.
- Both real Swiss profile report fixtures completed without report errors, with 34 direct panels and 23 divisional charts. Agent65–80 regression suites passed. Standalone inline script syntax and ZIP integrity checked. Full interactive browser/visual verification was not performed.
- Next step: independently collect dated events and matched eligible control opportunities per type, freeze rules before evaluation, and test against non-astrological baselines. Use observed outcomes, not fitted birth clocks, to assess predictive validity.
