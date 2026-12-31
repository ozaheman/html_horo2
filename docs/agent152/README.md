# Agent152 — Event-specific evidence filter comparison
Version 152.0.0 · 1 January 2027

## User workflow
Open Predictions → Report centre → Print date range / Annual resultant Phaladesh → Compare event timing filters.
1. Select marriage, house/property, vehicle, business launch or promotion.
2. Set inclusive start and end dates (maximum 366 calendar days).
3. Compare dates. Exact underlying KP SD × annual Mudda × monthly solar-return intersections are generated only on demand; progress and cancellation are provided while computing local-noon observations.
4. Select a comparison method; no need to recalculate the same dates. Review matched/not matched/unavailable counts and ranked groups of adjacent matching sample dates. For a group's representative noon, see exact exclusive period boundaries, MD/AD/PD/SD, covered/missing/competing houses and rule-strength index. The list shows at most 30 groups; all samples are counted.
5. Print comparison / PDF prints the selected results. The original date-range full Phaladesh report remains unchanged.

## Fixed methods
Strict KP, progressive SL, progressive SL + Mudda lord core SL, + applying friendly Tajika, + monthly topic lord in a Kendra/trikona, + all three annual checks; separately, D1 Jupiter–Saturn double transit from Lagna, BNN natal link + directional contact, BNN contact + own BAV ≥5; progressive SL + double transit, + BNN/BAV, + all annual + double + BNN/BAV. These are fixed combinations using existing implementations; not weights fitted to the test dates. A negative component makes an AND false; otherwise an unknown component remains unknown. No production change. Vehicle strict-rule state is the typed-event research variant, not actual production approval. Exact exposure is clipped to available lifetime; unavailable annual coverage is counted separately. Gochar sample groups do not imply continuous transits or exact event times. No separate Sahama gate for property/vehicle; SBC is used separately for Muhurta. The full natal and other event-route panels remain available.

## Public retrospective sample
One new promotion announcement proxy, four replays from previous releases. Date-only outcomes are evaluated at recorded event-zone noon; date/time of actual event may differ, and the effective rank date of the promotion is not independently confirmed. Years and outcomes were known before replay, so not blind or prospective. No verified non-event periods. Counts are exposure, not false-positive rates or probability.

| Method | Public hits / 5 | Public noon exposure / 1826 | User hits / 4 | User noon exposure / 244 |
|---|---:|---:|---:|---:|
| Strict KP | 0 | 0 | 1 | 61 |
| Progressive SL | 1 | 135 | 1 | 61 |
| SL + Mudda | 1 | 125 | 1 | 61 |
| SL + applying | 0 | 59 | 1 | 30 |
| SL + monthly varga | 0 | 102 | 0 | 30 |
| SL + all annual | 0 | 59 | 0 | 0 |
| D1 double transit | 3 | 581 | 1 | 61 |
| BNN contact | 1 | 269 | 0 | 0 |
| BNN + BAV | 1 | 269 | 0 | 0 |
| SL + double transit | 1 | 68 | 0 | 0 |
| SL + BNN/BAV | 0 | 36 | 0 | 0 |
| Full combined | 0 | 0 | 0 | 0 |

| Record | Date | Matched filters | Quality |
|---|---|---|---|
| Princess Eugenie · marriage | 2018-10-12 | None | reported wedding date |
| Elvis Presley · property_purchase | 1957-03-25 | BNN contact, BNN + BAV | previous record |
| Elvis Presley · new_vehicle | 1955-07-07 | D1 double transit | previous record |
| Ted Turner · business_launch | 1980-06-01 | Progressive SL, SL + Mudda, D1 double transit, SL + double transit | reported |
| Prince Harry · promotion | 2011-04-16 | D1 double transit | announcement proxy |
| Native A · marriage | 2010-11-18 | None | user reported |
| Native A · new_vehicle | 2013-05-13 | None | user reported |
| Native A · business_launch | 2025-06-25 | D1 double transit | proxy |
| Native B · marriage | 2010-11-18 | Strict KP, Progressive SL, SL + Mudda, SL + applying | user reported |


The strongest apparent public hit count is double transit, but it spans 581 of 1,826 sampled dates (31.8%). BNN/BAV flags 269 days for the property case; does not narrow the date. The full combined filter misses every public and user event. The Native A and B marriage observations refer to the same wedding and are not independent. Native B's strict match covers all 61 tested dates; no claim that the rule isolated November 18. Separate Native A business and Native B property future samples are illustrations only; neither is an observed outcome. Native A's registration is a proxy for business launch, not evidence of opening day. No revision of weights justified.

### Sources
- Princess Eugenie, 2018-10-12: https://www.royal.uk/princess-eugenie-and-mr-jack-brooksbanks-wedding-day-windsor.
- Elvis Presley, 1957-03-25: https://www.graceland.com/elvis-at-graceland.
- Elvis Presley, 1955-07-07: https://www.graceland.com/elvis-news/posts/from-graceland-to-raceland-elvis-pink-cadillac-to-headline-charlotte-motor-speedways-pennzoil-autofa.
- Ted Turner, 1980-06-01: https://guides.loc.gov/this-month-in-business-history/june/cnn-launched.
- Prince Harry, 2011-04-16: https://www.cbsnews.com/news/prince-harry-promoted-to-captain-in-british-army/.
- Prince Harry birth time (A-rated): https://www.astro.com/adbvip/adbvip_09_15.htm?lang=s&nho2=126&nhor=1 .
- Prior case birth and event provenance retained in docs/agent135/frozen_cases.json, docs/agent142/frozen_cases.json and docs/agent151/README.md. User-reported dates in docs/agent143/new_cases.json.

## Regression and remaining work
The full suite contains 54 Node regression scripts. New tests exercise three-state conjunctions, exposure conservation, profile samples and candidate grouping; version-linked assertions remain in place. Actual graphical browser rendering remains unverified. Next: truly unseen, well-timed records and independently verified event-free periods; compare time-shifted and non-astrological baseline models, evaluate birth-time sensitivity and broaden the event-date sample before estimating reliability. Traditional astrology is not scientifically established as a predictor of specific outcomes. Do not use symbolic timing for medical, legal, gambling or investment decisions.
