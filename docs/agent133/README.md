# Agent133 — Missed-event diagnosis and exact-day validation
**Vedic Jyotish Engine v133.0.0 | 30 December 2026**

## How to use
1. Unzip and serve the existing app using `python serve_offline.py`. Select a native or partner and generate Predictions.
2. Open **Type an event · past & upcoming → Event timing explorer**. Select the activity and date range (GST end date exclusive, up to 366 days).
3. Expand **Why did an event match or miss? · exact Dasha diagnosis**, then choose Diagnose date range. Read the natal layers, exact Dasha exposure table and independent noon transit checks.
4. Inspect an individual day. For each SD partition, see its MD/AD/PD/SD lords, matched/added/missing core houses, independent SL/NL/SSL, explicit opposing houses and original production first blocker. Green/red/grey mean met/not met/unknown, not good/bad outcomes.
5. Switch method without recalculation; export CSV (hours and calendar-day vs noon status) or print the existing report. Use precise Gochar/SBC refinement to inspect shorter traditional timing windows.

## Method and limitations
Retrospective diagnosis only. All alternatives are fixed before the replay; chosen core remains unchanged, MD needs at least one core house in its selected layer. Full-core production stays in force. Relaxed rules are separate experiments, not recommendations. Calendar-day exposure is exact Dasha interval duration; transit/annual indicators are single specified samples. Nearby dates are not general event-free controls. No fitted weights or occurrence probabilities.

- Source-local calendar days are partitioned by the original mathematical Vimshottari boundaries; daylight-saving duration is respected. A day is matched if any positive-duration interval meets a rule. The original Dasha chain and natal-production gate are never overwritten.
- The existing 18 KP diagnostics include 12 independent layer/depth screens, original production and five fixed variants: cusp anchor + at least two core houses, any two core houses, full SD + natal CSL anchor, full SD + any natal CSL core, and full SD without explicit opposing houses. MD checks any one core link, not all. The selected route core stays unchanged; an auxiliary house is not silently promoted to required. Unknown and unsupported opposing groups remain unassessed.
- Separate transit/annual screens use the original Agent128 focal anchor and event-specific D4/D9/D10/D16 profiles, BNN chain, first karaka BAV/Kaksha and annual Mudda; transit evidence is at source-local noon only, not a continuous interval. No claim of astrological predictive validity.
- Previously examined Agent132 four exact dates and Agent131 five exact dates are replayed separately. Three imprecise purchase ranges are exposure-only and two childbirth events remain record-only. 652 total observations: 9 dated records, 180 named-instance pre-event controls, 360 nearby dates with unknown event status, 103 range samples. Source citations and precision remain in docs/agent131/frozen_cases.json and docs/agent132/frozen_cases.json; no new sourcing or independent holdout this release.
- Uniform-date baseline is the expected number of rule-matched dates if one comparison day from each case’s 60 nearby days were selected uniformly. It uses the same case and rule, excludes the recorded date and unknown pairs, and accounts for broad coverage. It is descriptive, not a random-event model, not a false-positive rate or occurrence probability.

## Results by cohort
All nine actual dates fail the original full natal CSL gate, although eight satisfy the SL MD one-house eligibility rule. No additional actual SL/NL/SSL full-SD dates were rescued by checking the entire day rather than noon. Relaxing the core to two houses did not add a fresh-cohort hit. No change to production.

### Previously fresh Agent132 (now replayed)
| Method | Actual any-time / noon | Named-instance dates matched | Other nearby dates matched | Uniform-date expected hits |
|---|---:|---:|---:|---:|
| production | 0/4 / 0/4 | 0/120 | 0/120 | 0.00 of 4 |
| SLMD | 4/4 / 4/4 | 120/120 | 120/120 | 4.00 of 4 |
| SLAD | 0/4 / 0/4 | 0/120 | 0/120 | 0.00 of 4 |
| SLPD | 0/4 / 0/4 | 0/120 | 0/120 | 0.00 of 4 |
| SLSD | 0/4 / 0/4 | 12/120 | 10/120 | 0.37 of 4 |
| NLMD | 2/4 / 2/4 | 60/120 | 60/120 | 2.00 of 4 |
| NLAD | 0/4 / 0/4 | 0/120 | 0/120 | 0.00 of 4 |
| NLPD | 0/4 / 0/4 | 0/120 | 0/120 | 0.00 of 4 |
| NLSD | 0/4 / 0/4 | 0/120 | 0/120 | 0.00 of 4 |
| SSLMD | 4/4 / 4/4 | 120/120 | 120/120 | 4.00 of 4 |
| SSLAD | 1/4 / 1/4 | 30/120 | 30/120 | 1.00 of 4 |
| SSLPD | 1/4 / 1/4 | 56/120 | 30/120 | 1.43 of 4 |
| SSLSD | 2/4 / 2/4 | 70/120 | 48/120 | 1.97 of 4 |
| SLAnchor | 0/4 / 0/4 | 12/120 | 10/120 | 0.37 of 4 |
| SLAny2 | 0/4 / 0/4 | 26/120 | 13/120 | 0.65 of 4 |
| SLFullAnchorNatal | 0/4 / 0/4 | 0/120 | 0/120 | 0.00 of 4 |
| SLFullAnyNatal | 0/4 / 0/4 | 12/120 | 10/120 | 0.37 of 4 |
| SLFullNoOpposition | 0/4 / 0/4 | 0/120 | 0/120 | 0.00 of 4 |

| Transit/annual sample | Actual hits | Named-instance comparison hits |
|---|---:|---:|
| jupiter | 2/4 | 60/120 |
| saturn | 3/4 | 90/120 |
| eitherSlow | 4/4 | 120/120 |
| js | 0/4 | 0/120 |
| karaka | 0/4 | 0/120 |
| vJ | 1/4 | 15/120 |
| vS | 4/4 | 113/120 |
| primary | 4/4 | 113/120 |
| bnn | 0/4 | 0/120 |
| av | 1/4 | 22/120 |
| avK | 1/4 | 17/120 |
| mudda | 1/4 | 37/120 |

### Reused Agent131 cohort
| Method | Actual any-time / noon | Named-instance dates matched | Other nearby dates matched | Uniform-date expected hits |
|---|---:|---:|---:|---:|
| production | 0/5 / 0/5 | 0/60 | 0/240 | 0.00 of 5 |
| SLMD | 4/5 / 4/5 | 60/60 | 180/240 | 4.00 of 5 |
| SLAD | 0/5 / 0/5 | 0/60 | 0/240 | 0.00 of 5 |
| SLPD | 2/5 / 2/5 | 30/60 | 77/240 | 1.78 of 5 |
| SLSD | 2/5 / 2/5 | 30/60 | 79/240 | 1.82 of 5 |
| NLMD | 4/5 / 4/5 | 30/60 | 210/240 | 4.00 of 5 |
| NLAD | 0/5 / 0/5 | 0/60 | 0/240 | 0.00 of 5 |
| NLPD | 1/5 / 1/5 | 0/60 | 33/240 | 0.55 of 5 |
| NLSD | 1/5 / 1/5 | 9/60 | 36/240 | 0.75 of 5 |
| SSLMD | 3/5 / 3/5 | 30/60 | 150/240 | 3.00 of 5 |
| SSLAD | 1/5 / 1/5 | 30/60 | 30/240 | 1.00 of 5 |
| SSLPD | 1/5 / 1/5 | 30/60 | 30/240 | 1.00 of 5 |
| SSLSD | 1/5 / 1/5 | 30/60 | 39/240 | 1.15 of 5 |
| SLAnchor | 3/5 / 3/5 | 60/60 | 125/240 | 3.08 of 5 |
| SLAny2 | 3/5 / 3/5 | 60/60 | 128/240 | 3.13 of 5 |
| SLFullAnchorNatal | 1/5 / 1/5 | 0/60 | 60/240 | 1.00 of 5 |
| SLFullAnyNatal | 2/5 / 2/5 | 30/60 | 79/240 | 1.82 of 5 |
| SLFullNoOpposition | 0/5 / 0/5 | 0/60 | 0/240 | 0.00 of 5 |

| Transit/annual sample | Actual hits | Named-instance comparison hits |
|---|---:|---:|
| jupiter | 0/5 | 0/60 |
| saturn | 4/5 | 30/60 |
| eitherSlow | 4/5 | 30/60 |
| js | 0/5 | 0/60 |
| karaka | 1/5 | 0/60 |
| vJ | 1/5 | 30/60 |
| vS | 1/5 | 0/60 |
| primary | 2/5 | 30/60 |
| bnn | 3/5 | 30/60 |
| av | 2/5 | 13/60 |
| avK | 2/5 | 10/60 |
| mudda | 0/5 | 19/60 |

## Actual day blockers
| Record | Date | SL MD core | SL SD covered | SL SD missing | Full CSL missing |
|---|---|---|---|---|---|
| Tom Hanks — hanks-wedding | 1988-04-30 | 7 | 7 | 2, 11 | 2, 7, 11 |
| Dolly Parton — parton-park | 1986-05-03 | 10 | 10 | 2, 7 | 7, 10 |
| Boris Johnson — johnson-pm | 2019-07-24 | 9 | 9 | 10, 11 | 10, 11 |
| Boris Johnson — johnson-fs | 2016-07-13 | 9 | 9 | 10, 11 | 10, 11 |
| Jessica Alba — alba-wedding | 2008-05-19 | None | 2 | 7, 11 | 2, 7, 11 |
| Jessica Alba — alba-honest | 2012-01-17 | 10 | 2, 7, 10 | None | 2, 7 |
| Gwyneth Paltrow — paltrow-wedding | 2018-09-29 | 2, 11 | 2, 7, 11 | None | 2, 11 |
| William, Prince of Wales — william-wedding | 2011-04-29 | 7 | 7 | 2, 11 | 2, 11 |
| William, Prince of Wales — william-pilot | 2015-07-13 | 6, 10 | 3, 6, 10 | 12 | 6, 10, 12 |

For the table above, first day interval is representative; all intervals and their lords are preserved in raw study.json. Property and vehicle range records are not counted as exact-day hits. Childbirth remains historical only.

## Native and partner smoke checks
These are calculation checks using user-provided birth details (Mumbai) and selected past dates from the conversation. They are not additional independent event observations. The B chart on A’s other dates is a comparative calculation, not a claim the partner experienced those events. The selected job-change route is not equivalent to resignation, so the July 5 date is a smoke check only.
| Profile | Route | Date (India local) | Production full day | SL SD full day |
|---|---|---|---|---|
| Native A | marriage | 2010-11-18 | False | False |
| Native A | new_vehicle | 2013-05-13 | False | False |
| Native A | job_change | 2025-07-05 | False | False |
| Native A | business_launch | 2025-06-25 | False | False |
| Native B | marriage | 2010-11-18 | True | True |
| Native B | new_vehicle | 2013-05-13 | False | True |
| Native B | job_change | 2025-07-05 | False | False |
| Native B | business_launch | 2025-06-25 | True | True |

The user-reported 18 November 2010 wedding provides a useful illustration: Native A fails the full SL Dasha and production checks, Native B matches both. Combining the two profiles must not be reported as a proven date prediction; one native missing the rule is important contrary evidence.

## Conclusions and next steps
- Saturn focal contact hits 7/9 exact dates, but is active on 120/180 named-instance comparison dates. The strict same-anchor Jupiter/Saturn rule matches 0/9. The designated varga test using either slow planet hits 6/9, but is also broad in adjacent dates. These are not reliable standalone probability estimates.
- SSL full SD matches 3/9; SL full SD 2/9; NL full SD 1/9. For the previously fresh four dates, SSL hits 2 versus about 1.97 expected under uniform comparison-day selection. Neither the stricter nor relaxed methods demonstrate dependable event discrimination.
- Do not set event-specific weights from these small, reused cohorts. Next: collect independently dated cases, freeze target-specific alternatives before opening the test dates, retain source/time-accuracy grade and compare against matched controls.

## Verification
- 652 SL-noon and 652 original-production-noon comparisons against Agent132, no mismatches. Exact duration conservation for every rule/day; synthetic 23-hour calendar day, an unknown gap, and an intraday match that noon misses.
- Recomputed real Swiss WASM for 652 observations; native A and B 8 smoke observations. 22 regression scripts Agent112–129 and Agent131–133 including UI mocks pass. Full graphical browser not tested. Older fixture-dependent suites not rerun.
- Reproduce: `node tools/agent133_miss_study.js` then `node tests/ASTRO_AGENT133_MISSED_EVENT_TEST.js`. Raw case and day evidence: `docs/agent133/study.json`.
