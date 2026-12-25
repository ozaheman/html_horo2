# Agent57 — Unified Event Prediction and Evidence Ranking
2026-12-21 | Research build, no production model promotion

## Scope
Preserves Agent56, all existing charts, Ashtakavarga, numerology, Lal Kitab proxy, SBC, KP, Parashari, Jaimini and Varshaphala. Adds a 57-event / 12-house research panel under Predictions → lifetime event graph and evidence tools. Separate native/partner past-date analysis, historical cohort/house/event/person filters, precise MD/AD/PD periods, cusp star/sub/SSL, group chart links, color-coded support/non-support/mixed or unavailable, secondary technique context and filtered CSV. Standalone offline preview uses frozen Swiss archive; live native/partner calculation is in the full app. Personal secondary legacy context is unavailable unless separately evaluated; no private history saved.

## Dataset and prior chart matches
106 personalities, 54 calculated timed charts, 52 date-only profiles. 287 observations; 158 timed observations (148 occurred, 10 scoped non-wins). 53/54 charts had at least one supportive event from any of the listed historical astrology/numerology methods; this is post-hoc union, not chart-level forecast accuracy. Agent54 9 charts/10 events; Agent55 1/1; legacy KP 17/18; Parashari 2/2; Jaimini 29/40; Varshaphala 25/30; Ashtakavarga 5/5; Numerology 28/41; Lal Kitab proxy 12/12; SBC 0/0. The baseline AlwaysOccurs matches 54 charts/148 events while wrongly supporting all 10 controls. Do not claim that method selection has 98% predictive accuracy.

## Fixed candidate routes (not learned)
| Event | Core KP houses | Varga family | KP / varga weight | Context |
|---|---|---|---|---|
| Marriage | H2 H7 H11 | D1 D9 | 60/40 | Venus, SBC, Varshaphala |
| Property | H4 H11 | D1 D4 D16 | 55/45 | Mars, SAV/Ashtakavarga, Varshaphala |
| Business launch | H2 H7 H10 H11 | D1 D9 D10 | 65/35 | Jupiter, Ashtakavarga, Jaimini |
| Internal promotion | H2 H6 H10 H11 | D1 D5 D10 | 55/45 | Sun/Saturn, Jaimini, Varshaphala |
| Spirituality | H5 H9 H12 plus event-specific houses | D1 D9 D20 | 35/65 | Jupiter/Ketu, Jaimini, SBC |
| Higher education | H5 H9 | D1 D5 D24 | 45/55 | Mercury/Jupiter, Jaimini, Varshaphala |

Eight spirituality routes keep distinct anchors: guru, initiation, teaching, ashram, consecration, pilgrimage, religious appointment, retreat. Business formation and contract are not interchangeable; similarly career entry, promotion, employment, job change, income, awards, property, and financial milestones retain distinct routes. 57 route definitions in source. All weights/house requirements are design hypotheses, not claimed classical verses nor fitted weights.

## Exact primary method
At each clipped MD/AD/PD interval form KP core fraction from cusp CSL (40%), union of stellar/sub links (40%), level contact (20%); require anchor and all specified chain houses and contact at each level. Cusp star/sub/SSL and D1 ascendant must match at recorded time and ±5 minutes, using prior event's unchanged cusp test; this is deliberately conservative, not complete uncertainty propagation. Trace direct and SSL independently, not extra votes. Varga family averages selected charts with stable asc and active lords in 11 sampled birth-clock instants; requires D1 and at least one topic chart, at least 2/3 chart coverage. Individual chart support = natal topic lord links 30%, active chain links 50%, level contact 20%; competing house fraction separate. Ranked and equal family weighting use same threshold (0.60), caution threshold (0.60), gate and exact intervals. Technical scores are normalized house-link coverage, not statistical probabilities. Primary unknown => abstain; mixed support/caution or mixed/unknown interval over recorded window => abstain. Legacy whole-window crosschecks and sample evidence never upgrade the primary decision; SAV core counts and active karakas descriptive only. No D1/varga independent-vote multiplication.

The RecordedClock and RecordedEqual diagnostic variants retain the same scores and gates except clock sensitivity; all nominated charts are included at the recorded clock. Added explicitly to inspect fragility, not to promote adjusted accuracy. Cusp sensitivity gate is very restrictive: none of the 158 windows had stable star/sub/SSL/asc across the samples. Real birth-time uncertainty may be smaller/larger; rectification is not performed.

## Actual frozen results (whole-window outcomes)
| Method | charts with >=1 match / 54 | hit | missed | FP | TN | abstained |
|---|---:|---:|---:|---:|---:|---:|
| Ranked, clock guarded | 0 | 0 | 0 | 0 | 0 | 158 |
| Equal families, clock guarded | 0 | 0 | 0 | 0 | 0 | 158 |
| RecordedClock, diagnostic | 9 | 9 | 123 | 2 | 7 | 17 |
| RecordedEqual, diagnostic | 10 | 10 | 122 | 2 | 7 | 17 |
| TopicVargas, stable subset | 8 | 9 | 34 | 1 | 1 | 113 |
| Legacy KP | 17 | 18 | 117 | 3 | 6 | 14 |
| AlwaysOccurs baseline | 54 | 148 | 0 | 10 | 0 | 0 |

No demonstrated improvement of weighted model. RecordedClock hit 9/148 occurred (6.1% including abstentions; 6.8% among classified occurred); not a reliable probability. RecordedEqual hit 10/148. Among 10 controls, 2 false positives, 7 negatives, 1 abstention for both nominal diagnostics. Controls only apply to scoped non-wins; they are not randomly sampled other events. Development (69 observations) 4 hits; already exposed old holdout (66) 3; six additional retrospectively inspected charts (23) 2. No independent new cases in this stage.

| Event group | Timed observations | Recorded-clock ranked hits | Legacy KP hits | Topic varga hits | Jaimini hits | Varshaphala hits |
|---|---:|---:|---:|---:|---:|---:|
| Marriage | 23 | 3 | 3 | 0 | 4 | 6 |
| Property | 1 | 0 | 0 | 1 | 1 | 0 |
| Business launch | 6 | 0 | 0 | 0 | 2 | 0 |
| Internal promotion | 0 | 0 | 0 | 0 | 0 | 0 |
| Spirituality (8 routes) | 13 | 0 | 2 | 0 | 3 | 3 |
| Higher education | 3 | 0 | 0 | 0 | 1 | 0 |

None of these six groups has scoped controls; no method can be ranked empirically as best for them. Old method counts retain old route/coverage; group results not comparable without considering coverage. Full counts and coverage in panel, CSV, JSON. Actual matches do not establish astrological efficacy.

## Verification
93/93 prior and new Node regression / HTTP asset checks passed with actual bundled Swiss calculation (including two separate synthetic native/partner date checks). New route coverage, missing data, contradictory support, sensitivity, group totals, export, and rendered HTML tests pass. Interactive browser test blocked because Chromium executable missing (wrapper only); visual/interaction E2E not claimed. No existing production score modified.

## Next
Agent58 should source independently enrolled events and matched event-free periods per event type, use verified/uncertain birth clock intervals, and compare pre-registered candidate models against frequency/age baselines. Separate cusp sub-lord and SSL uncertainty, trace how sensitivity affects results, preserve unknown/mixed, avoid retrospective threshold adjustment.
