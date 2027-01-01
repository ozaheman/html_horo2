# Agent162 · Natal promise and Mahadasha gate diagnostics
Version 162.0.0 · 1 January 2027
## Goal
Find where a recorded event is missed: natal cusp selection, MD eligibility, or incomplete cumulative Dasha evidence. Retain the original engine and compare fixed alternatives without selecting a winning recipe based on the observed outcomes. This is a computational proof of concept, not evidence that astrology can predict real-world events.
## Implemented
- Independent natal layers: CSL combined, direct placement/ownership, CSL’s nakshatra lord (NL), sub-lord (SL), sub-sub-lord (SSL), the cusp’s own NL and SSL, chain union and two-layer concordance. In particular, the cusp’s NL is not the same as the CSL’s NL.
- 27 fixed recipes, including anchor, any-core and full-core natal gate; MD one-core from SL/NL/SSL/combined or chain union; experimental deferred MD/natal gates.
- At every AD/PD/SD boundary, the MD can contribute one supporting core house. Later lords can fill the remaining houses, but the entire core must be present within one event variant. Competing houses are reported separately; they do not automatically negate the result. A diagnostic clean filter excludes listed competitors.
- Search event families and date range, filter missing layers, inspect each lord and cumulative core, export chronological windows. Percentages represent exact selected-time exposure, never probability.
- Existing BNN, Ashtakavarga, Varga, Gochar, SBC, annual and other panels remain available; this gate experiment tests KP only and does not claim they improve results.
## Reproducible benchmark
Swiss Ephemeris + Lahiri, mean nodes; exact local civil days in source timezone, or explicit month/range precision. 182 public endpoints across five cohorts, 12 prior excluded, no calculation errors, 240 original gate partition parity checks. Cohorts overlap; do not pool as unique independent evidence. 13 new source-linked endpoints in four profiles (8 positives and 5 award-specific non-wins). Nominal birth date/time plus ±1, 2, 5, 10 and 15 minutes, 143 fresh record-clock scenarios. Clock offsets are sensitivity, not rectification. 61-day adjacent coverage is unlabelled, not event-free ground truth.
## Cohort comparison
Positive matched = any complete-core interval overlapping the recorded date/range. Specific non-win flagged = a complete-core interval on an opportunity where the named award was not won; not necessarily a false positive for broader recognition. Mean exposure includes positives with zero matches.
| Cohort | Recipe | Positive matches | Specific negatives flagged | Mean positive exposure | Natal blocked | MD blocked | Core incomplete |
|---|---|---:|---:|---:|---:|---:|---:|
| Agent156 career replay | baseline | 6/84 | 3/38 | 7.1% | 66.7% | 6.0% | 20.2% |
| Agent156 career replay | anyNatal | 17/84 | 9/38 | 19.5% | 26.2% | 9.5% | 44.8% |
| Agent156 career replay | mdUnion | 12/84 | 4/38 | 14.3% | 66.7% | 1.2% | 17.9% |
| Agent156 career replay | allCombined | 11/84 | 1/38 | 13.1% | 66.7% | 3.6% | 16.7% |
| Agent156 career replay | relaxedBoth | 36/84 | 20/38 | 42.1% | 2.4% | 1.2% | 54.3% |
| Agent156 career replay | unionOnly | 22/84 | 15/38 | 25.4% | 0.0% | 0.0% | 74.6% |
| Agent158 project replay | baseline | 6/31 | 3/5 | 18.3% | 38.7% | 3.2% | 39.7% |
| Agent158 project replay | anyNatal | 11/31 | 3/5 | 31.9% | 19.4% | 9.7% | 39.1% |
| Agent158 project replay | mdUnion | 12/31 | 3/5 | 37.0% | 38.7% | 0.0% | 24.3% |
| Agent158 project replay | allCombined | 6/31 | 0/5 | 19.4% | 38.7% | 12.9% | 29.0% |
| Agent158 project replay | relaxedBoth | 17/31 | 4/5 | 53.8% | 3.2% | 0.0% | 43.0% |
| Agent158 project replay | unionOnly | 13/31 | 3/5 | 38.3% | 0.0% | 0.0% | 61.7% |
| Agent111 life-event replay | baseline | 1/6 | 0/0 | 4.1% | 66.7% | 16.7% | 12.6% |
| Agent111 life-event replay | anyNatal | 1/6 | 0/0 | 4.1% | 33.3% | 33.3% | 29.3% |
| Agent111 life-event replay | mdUnion | 2/6 | 0/0 | 20.7% | 66.7% | 0.0% | 12.6% |
| Agent111 life-event replay | allCombined | 1/6 | 0/0 | 16.7% | 66.7% | 16.7% | 0.0% |
| Agent111 life-event replay | relaxedBoth | 4/6 | 0/0 | 54.1% | 0.0% | 0.0% | 45.9% |
| Agent111 life-event replay | unionOnly | 2/6 | 0/0 | 20.7% | 0.0% | 0.0% | 79.3% |
| Agent161 new source-linked pilot | baseline | 0/5 | 0/0 | 0.0% | 80.0% | 0.0% | 20.0% |
| Agent161 new source-linked pilot | anyNatal | 0/5 | 0/0 | 0.0% | 40.0% | 0.0% | 60.0% |
| Agent161 new source-linked pilot | mdUnion | 0/5 | 0/0 | 0.0% | 80.0% | 0.0% | 20.0% |
| Agent161 new source-linked pilot | allCombined | 1/5 | 0/0 | 20.0% | 80.0% | 0.0% | 0.0% |
| Agent161 new source-linked pilot | relaxedBoth | 1/5 | 0/0 | 20.0% | 0.0% | 0.0% | 80.0% |
| Agent161 new source-linked pilot | unionOnly | 0/5 | 0/0 | 0.0% | 0.0% | 0.0% | 100.0% |
| Agent162 new pilot | baseline | 0/8 | 0/5 | 0.0% | 50.0% | 0.0% | 50.0% |
| Agent162 new pilot | anyNatal | 0/8 | 0/5 | 0.0% | 37.5% | 0.0% | 62.5% |
| Agent162 new pilot | mdUnion | 1/8 | 2/5 | 12.5% | 50.0% | 0.0% | 37.5% |
| Agent162 new pilot | allCombined | 2/8 | 1/5 | 25.0% | 50.0% | 0.0% | 25.0% |
| Agent162 new pilot | relaxedBoth | 2/8 | 3/5 | 25.0% | 0.0% | 0.0% | 75.0% |
| Agent162 new pilot | unionOnly | 0/8 | 0/5 | 0.0% | 0.0% | 0.0% | 100.0% |

## Fresh endpoint results
| Profile / event date | Recorded event | Original | All combined | Relaxed both | All-combined sensitivity | 61-day all-combined exposure |
|---|---|---:|---:|---:|---:|---:|
| Steve Wozniak / 1976-04-01 | Occurred: Apple Computer founding/partnership date ([event source](https://guides.loc.gov/this-month-in-business-history/april/apple-computer-founded)) | 0.0% | 0.0% | 100.0% | 2/11 | 0.0% |
| Bill Gates / 1994-01-01 | Occurred: Marriage to Melinda French ([event source](https://www.deseret.com/1994/1/3/19085169/bill-gates-ties-the-knot-with-microsoft-manager/)) | 0.0% | 100.0% | 0.0% | 4/11 | 42.1% |
| Bill Gates / 2000-01-13 | Occurred: CEO role passed to Steve Ballmer; exit-role proxy, not adverse outcome ([event source](https://news.microsoft.com/about/)) | 0.0% | 0.0% | 0.0% | 1/11 | 4.0% |
| Tom Hanks / 1988-04-30 | Occurred: Wedding to Rita Wilson ([event source](https://abcnews.com/GMA/Culture/rita-wilson-tom-hanks-share-sweet-photos-36th/story?id=109794746)) | 0.0% | 0.0% | 0.0% | 0/11 | 0.0% |
| Tom Hanks / 1994-03-21 | Occurred: Best Actor Oscar for Philadelphia ([event source](https://www.oscars.org/oscars/ceremonies/1994)) | 0.0% | 0.0% | 0.0% | 1/11 | 0.0% |
| Tom Hanks / 1995-03-27 | Occurred: Best Actor Oscar for Forrest Gump ([event source](https://www.oscars.org/oscars/ceremonies/1995)) | 0.0% | 0.0% | 0.0% | 1/11 | 0.0% |
| Tom Hanks / 2001-03-25 | Non-win: Cast Away nominated; did not win Best Actor ([event source](https://www.oscars.org/oscars/ceremonies/2001)) | 0.0% | 0.0% | 100.0% | 3/11 | 0.0% |
| Tom Hanks / 2020-02-09 | Non-win: A Beautiful Day in the Neighborhood nominated; did not win Supporting Actor ([event source](https://www.oscars.org/oscars/ceremonies/2020)) | 0.0% | 0.0% | 0.0% | 0/11 | 0.0% |
| Anthony Hopkins / 1992-03-30 | Occurred: Best Actor Oscar for The Silence of the Lambs ([event source](https://www.oscars.org/oscars/ceremonies/1992)) | 0.0% | 0.0% | 100.0% | 0/11 | 4.2% |
| Anthony Hopkins / 1994-03-21 | Non-win: The Remains of the Day nominated; did not win Best Actor ([event source](https://www.oscars.org/oscars/ceremonies/1994)) | 0.0% | 0.0% | 100.0% | 2/11 | 46.3% |
| Anthony Hopkins / 1996-03-25 | Non-win: Nixon nominated; did not win Best Actor ([event source](https://www.oscars.org/oscars/ceremonies/1996)) | 0.0% | 100.0% | 100.0% | 6/11 | 100.0% |
| Anthony Hopkins / 2020-02-09 | Non-win: The Two Popes nominated; did not win Supporting Actor ([event source](https://www.oscars.org/oscars/ceremonies/2020)) | 0.0% | 0.0% | 0.0% | 0/11 | 32.8% |
| Anthony Hopkins / 2021-04-25 | Occurred: Best Actor Oscar for The Father ([event source](https://www.oscars.org/oscars/ceremonies/2021)) | 0.0% | 100.0% | 0.0% | 8/11 | 100.0% |

Fresh original gate: 0/8 positives; half of the positive date exposure failed natal anchor and half failed cumulative core, not MD eligibility. Loosening just natal does not recover any of these eight; dropping both gates while retaining the SL-only full union also recovers none. Switching all period layers to combined gives 2/8 positives and flags 1/5 specific non-wins, while relaxed natal/MD union gives 2/8 and flags 3/5. This does not establish improved predictive accuracy. The 2021 Hopkins all-combined signal spans the entire 61-day inspection range and is not a narrow timing signal. Birth-time sensitivity is demonstrable; none of the tested recipes qualifies as calibrated accuracy.
## Both native profiles — recorded outcomes, not independent validation
| Native / recorded date | Event | Original | All combined | Relaxed both |
|---|---|---:|---:|---:|
| Native A / 2010-06-01 | Court marriage | 0.0% | 0.0% | 100.0% |
| Native A / 2010-11-18 | Wedding, afternoon; exact hour not supplied | 0.0% | 0.0% | 100.0% |
| Native A / 2010-12-01 – 2010-12-31 | Job change; month precision | 0.0% | 0.0% | 100.0% |
| Native A / 2013-05-13 | First car purchase | 0.0% | 0.0% | 100.0% |
| Native A / 2015-07-13 | Childbirth; record only | Record only | — | — |
| Native A / 2025-06-25 | New business registration (formation proxy) | 0.0% | 0.0% | 0.0% |
| Native A / 2025-07-05 | Voluntary job resignation; broad professional exit proxy, not a finding of adversity | 0.0% | 0.0% | 70.5% |
| Native A / 2025-10-07 – 2025-10-19 | Trade licence range; formation proxy | 0.0% | 0.0% | 0.0% |
| Native A / 2026-01-26 | Second company registration (formation proxy) | 0.0% | 0.0% | 0.0% |
| Native B / 2010-06-01 | Court marriage | 100.0% | 100.0% | 100.0% |
| Native B / 2010-11-18 | Wedding, afternoon; exact hour not supplied | 100.0% | 0.0% | 100.0% |
| Native B / 2015-07-13 | Childbirth; record only | Record only | — | — |

Relaxed both recovered five of Native A’s eight timed entries (four full recorded spans and one partial resignation date); it still missed all three formation/licensing records. Native B had two recorded marriage entries supported by the original gate. These outcomes were already known, related across profiles and not independently verified. The two childbirth entries are preserved as record-only; this stage does not calculate childbirth timing. No new independently verified property/vehicle endpoints were added; prior property evidence and user-reported car date are still present.
## Fresh birth-source ledger

- Steve Wozniak: birth rating AA, [birth source](https://www.astro.com/astro-databank/Wozniak%2C_Steve?lang=z&nho2=2&nhor=1).
- Bill Gates: birth rating A, [birth source](https://www.astro.com/astro-databank/Gates%2C_Bill?lang=e&nho2=2&nhor=1); Reported time; alternative biographical time exists..
- Tom Hanks: birth rating AA, [birth source](https://www.astro.com/astro-databank/Hanks%2C_Tom?lang=n&nho2=222&nhor=222&pa=nmo).
- Anthony Hopkins: birth rating A, [birth source](https://www.astro.com/adbvip/adbvip_12_31.htm?lang=p&nho2=161&nhor=1).

## How to use
1. Open index.html using the existing launch method, or open this version’s standalone proof directly. In the full app: Report Center → Past events or Automatic event window review → Natal promise & Mahadasha gate lab.
2. Choose profile, search event, set inclusive From/Through dates and AD/PD/SD. Run all 27 comparisons. Times are shown at the profile’s stored fixed UTC offset; historical public results use the event location’s civil timezone.
3. Expand natal layers to see houses. Select a recipe and status filter in the timeline. Click an interval to inspect the actual period lords and cumulative core; export the displayed filter. Green means full symbolic core, amber means mixed/incomplete, red means failed gate, neutral means unavailable.
4. Expand historical audit for comparative results and known native records. Original research outputs remain accessible below.
## Release decisions and limitations
The new module deliberately does not revise natal/event formulas, existing BNN/AV/transit rules or production weights. Recipes and held-out-like pilot cases were fixed for this run, but prior exposure to named public figures cannot be excluded; the pilot is retrospective, not blinded or prospectively validated. Award outcomes are narrow proxies for the broad recognition family. Birth data quality varies (A/AA). Unverified event-free intervals and independent event-specific calibration are still missing. No event probability or health/legal/financial decision recommendations are derived. Graphical browser not verified because Chromium binary is unavailable; All 64 Node regression suites passed, 22 standalone script syntax checks passed, and 336 native partition parity checks passed.
## Next stage
Agent163: compare timing recipes at matched exposure, use truly independent and event-specific dated positives/negative opportunities, and compare with an event-rate/time baseline. Prioritize property, vehicle, business formation, professional change and marriage. Freeze evaluation before outcome review; do not replace the production default until improvement is independently demonstrated.
