# Agent139 — Event activation, resultant and milestone differentiation
**Version 139.0.0 | 31 December 2026 | Retrospective audit, not calibrated prediction**

## Summary
The existing v138 astronomy, KP gates, rule weights and route catalog remain intact. This release gives one consolidated event view with the natal promise distinct from the MD eligibility and later cumulative activation. The selected layer is NL, SL or SSL; production is always the original SL-based gate. Resultant links are symbolic and separate from both. No event probability, causal forecast, or high-stakes outcome is inferred.

## Use the new panel
1. Open Predictions → Type an event · past & upcoming → Event timing explorer → Event result · promise, activation & traditional resultant.
2. Choose an existing ordinary activity and a date range (up to 366 complete GST days; end date exclusive).
3. Select SL, NL or SSL; click Analyze event & stages. Inspect exact Dasha intervals and independently sampled noon transits.
4. Pick a sampled date. Review CSL/NL/SL/SSL, required and missing houses, MD eligibility, AD/PD/SD cumulative links, first complete level, production gate, opposing links and stage comparisons.
5. Open precise Gochar/SBC for a narrower window. The older Agent138 faster-transit panel remains available, collapsed by default.

## Resultant logic
Each unique core house contributes +2, auxiliary +1 and explicitly competing house −2, as defined in Agent110. Duplicated houses are not counted twice. A core or auxiliary link overrides an opposing label; H12 is protected for property and vehicle outlay. Missing input or an absent directional map is unassessed. Support and opposition together are mixed regardless of net sign. An activation failure is not a bad event and positive support is not confirmation.

## Distinct milestones
| Group | Examples of actual documentary evidence |
|---|---|
| Project workflow | Client enquiry/RFP; design selection; award letter; notice to proceed; signed contract; fee agreement; bank/payment receipt |
| Property | Booking receipt; agreement; ownership; deed registration; key handover; signed residential lease; sale; construction start; documented move; vehicle acquisition |
| Office | Commercial title; executed lease; occupancy/handover with tenure specified |
| Career | First job start; role start; formal appointment; effective promotion; job change |
| Business | Operational launch; product on sale; expansion; signed new partner; employee start |

Shared core sets may activate together. Nested or identical groups do not differentiate the real milestone. These labels are definitions of factual evidence to check, not new house combinations.

## Historical comparison
20 earlier records replayed plus two newly sourced records, frozen before chart calculation. Source-local noon on the event date and each of 30 preceding/following calendar days. 1,342 noon instants; 1,320 nearby observations. No verified event-free days. A Rodden AA rating is a reported birth-data quality rating, not verification of an astrology method. Repeated records from people/clusters are not independent statistical samples.

| Method | Recorded noon matches / paired records | Nearby matching observations / known |
|---|---:|---:|
| production | 0 / 22 | 0 / 1320 |
| kpNL | 2 / 22 | 120 / 1320 |
| kpSL | 3 / 22 | 185 / 1320 |
| kpSSL | 7 / 22 | 427 / 1320 |
| bnn | 7 / 22 | 413 / 1320 |
| bav | 4 / 22 | 233 / 1320 |
| gochar | 5 / 22 | 296 / 1320 |
| varga | 19 / 22 | 1119 / 1320 |
| mudda | 5 / 22 | 293 / 1320 |

The strict production gate matched zero recorded noons; the cumulative SL matched three. SSL and BNN each matched seven, with substantial nearby exposure. Divisional screening matched 19 of 22 known dates but also 1,119 of 1,320 nearby observations. That is broad coverage, not evidence of precision. The 22 recorded noons had 20 mixed and two unassessed resultant groups; all three activated SL records were mixed. This suggests broad, overlapping links rather than reliable favorable/unfavorable discrimination. Actual outcome quality was not labeled or measured.

## New cases (not prospective)
| Person | Event | Date | KP SL | Other matching screens |
|---|---|---|---|---|
| Katy Perry | Wedding ceremony in Rajasthan | 2010-10-23 | Not met | kpNL, kpSSL, varga, mudda |
| Kim Kardashian | First SKIMS collection went on sale; not company incorporation or receipt of funds | 2019-09-10 | Not met | None |

### Source register
- Katy Perry — reported birth data 1984-10-25 at 07:58 in Santa Barbara, California, UTC offset -7, rating AA. [Birth source](https://www.astro.com/adbvip/adbvip_10_25.htm?cid=0eysacLpl8JwK-u1716129738&nho2=2&nhor=8nho2%3D3btyp%3Dxtvt).
- Kim Kardashian — reported birth data 1980-10-21 at 10:46 in Los Angeles, California, UTC offset -7, rating AA. [Birth source](https://www.astro.com/adbvip/adbvip_10_21.htm?lang=e&nho2=1sellog%3D1&nhor=1&pa=nmo).
- Wedding ceremony in Rajasthan — [event source](https://tribune.com.pk/story/66515/tight-security-for-brand-and-perrys-indian-wedding?amp=1); [additional source](https://www.abc.net.au/news/2011-12-31/russell-brand-files-for-divorce-from-katy-perry/3753492).
- First SKIMS collection went on sale; not company incorporation or receipt of funds — [event source](https://www.teenvogue.com/story/kim-kardashian-announces-new-skims-collection); [additional source](https://www.vogue.com/article/kim-kardashian-west-kimono-shapewear-name).

Julia Roberts excluded because earlier registry records her as already used. Pete Buttigieg and Meg Whitman excluded due to unknown birth times.

## Technical verification
- 9,760 exact parity checks across eight existing signals (production, NL/SL/SSL, BNN, BAV, varga and Mudda) on the 20 replayed records. Gochar included in comparison but not counted in that parity total.
- Exact Dasha interval coverage of each recorded local day checked.
- New tests cover direction classification, missing inputs, overlapping stages, independent activation, exclusions, cancellation and UI handoff.
- All 41 Node regression suites passed; no real graphical browser session was available.
- Reproduce with node tools/agent139_resultant_study.js and bash tools/run_regressions.sh. Raw case sources and reports: docs/agent139/frozen_cases.json and study.json.

## Next: Agent140
Prioritize independently sourced actual project award/contract/payment and property ownership/registration/possession timelines, including documented non-event periods and outcome labels. A single mixed direction on an event day does not identify what happened. Lock the comparisons before testing; avoid changing default weights until separate evidence supports them.
