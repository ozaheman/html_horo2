# Jyotish Engine v144.0.0 — Date-masked historical timing audit

**31 December 2026 · Agent144**

## Executive finding

A full-year retrospective test is more revealing than checking a few surrounding days. The calculation engine was given the event category, birth profile, time zone and known event year but not the actual month/day. Candidate date flags were saved and SHA-256 frozen before the separate evaluation script read the recorded dates. This is **date-masked, year-conditioned retrospective evaluation**, not a fully blind independent prospective prediction test.

The 15 non-proxy public milestone records include 14 earlier cases and one newly sourced marriage. Full SL matches 8/15 recorded noon samples but flags 33.5% of the observed days; the SL + focal divisional filter matches 6/15 and flags 14.7%. Production KP matches 0/15 and flags no days. Partial SL matches the same 8/15 as full SL while flagging 55.1% of dates. These are diagnostic sample results, not effect estimates or calibrated probabilities.

## Method

- Whole civil calendar year, one source-local noon per day, 26 unique profile/route/year/time-zone scans, 28 record-level comparisons and 10,226 record-date observations. Duplicate scans are reused; records can be dependent.
- Swiss Ephemeris bundled WASM, nominal birth times, Lahiri/mean nodes; existing active MD/AD/PD/SD chains. NL, SL, SSL stay independent. MD contributes at least one core house for the cumulative layer; remaining houses can be completed down the chain.
- Existing BNN, BNN/BAV, mapped transit, karaka, varga and Mudda evidence, no production rule or weight changes. Missing data remain unknown. Annual Mudda archive supports only part of the cohort.
- Each method has true/false/unknown. A window is a sequence of consecutive **noon samples**, not evidence of the entire interval.
- Uniform-day baseline: for each recorded milestone, expected hits = flagged days / days in the known calendar year. Sum these fractions across cases. If some dates lack a result, the upper bound includes them. The expected count is not a probability of the event and the baseline is not a real-world event occurrence model.
- No verified event-free controls, no false-positive rates. No inference of outcome, probability, risk or medical/legal/financial prediction. No post-hoc rule fitting.

Candidate freeze SHA-256: `f252a0e1404954f06decc1dd1634aed71de196da20b907731146dd0166ffeb27`

## Public non-proxy: 15 milestone records

| Method | Actual noon matches | Misses | Unknown | Flagged-day exposure | Uniform-day expected matches |
|---|---:|---:|---:|---:|---:|
| Production KP | 0/15 | 15 | 0 | 0.0% | 0.00 |
| Full NL | 1/15 | 14 | 0 | 7.2% | 1.08 |
| Full SL | 8/15 | 7 | 0 | 33.5% | 5.02 |
| Full SSL | 4/15 | 11 | 0 | 23.5% | 3.53 |
| SL ≤1 missing core | 8/15 | 7 | 0 | 55.1% | 8.26 |
| SL focal + two | 8/15 | 5 | 2 | 50.4%–63.8% | 7.56–9.56 |
| SL + Jupiter | 3/15 | 12 | 0 | 20.7%–21.2% | 3.11–3.18 |
| SL + Saturn | 5/15 | 10 | 0 | 19.8%–20.3% | 2.97–3.04 |
| SL + Jupiter/Saturn double | 0/15 | 15 | 0 | 11.1%–11.5% | 1.66–1.73 |
| SL + slow karaka contact | 2/15 | 13 | 0 | 5.9%–6.4% | 0.89–0.95 |
| SL + focal varga | 6/15 | 9 | 0 | 14.7%–15.1% | 2.20–2.27 |
| SL + BNN | 1/15 | 14 | 0 | 6.0% | 0.90 |
| SL + BNN/BAV | 0/15 | 15 | 0 | 3.9% | 0.58 |
| SL + annual Mudda | 0/15 | 7 | 8 | 0.0%–33.5% | 0.00–5.02 |
| BNN contact | 2/15 | 13 | 0 | 13.1% | 1.97 |
| BNN/BAV | 1/15 | 14 | 0 | 11.0% | 1.65 |



Interpretation: full SL + focal varga is a useful *candidate for further testing* because its recorded-day retention and exposure trade-off is better in this small sample. SL + Saturn likewise matches 5 dates with ~20% exposure; it is not a proven predictor. Mandatory double transit retains no non-proxy public hits. The partial rule does not recover extra hits in this cohort and substantially increases exposure. No method is promoted into production on these results.

## Event-specific breakdown (small and dependent samples)

| Event | Records | Full SL hits | SSL hits | SL + focal varga hits | Production hits |
|---|---:|---:|---:|---:|---:|
| property_purchase | 2 | 1 | 0 | 1 | 0 |
| purchase_agreement | 1 | 0 | 0 | 0 | 0 |
| business_contract | 2 | 1 | 0 | 1 | 0 |
| property_registration | 1 | 1 | 0 | 1 | 0 |
| design_win | 1 | 0 | 0 | 0 | 0 |
| marriage | 3 | 2 | 2 | 1 | 0 |
| appointment | 3 | 1 | 1 | 1 | 0 |
| business_launch | 2 | 2 | 1 | 1 | 0 |



## Separate cohorts

| Cohort | Records | Full SL hits | SL + focal varga hits | Production hits |
|---|---:|---:|---:|---:|
| Public replay non-proxy | 14 | 8 | 6 | 0 |
| Public replay proxies | 7 | 0 | 0 | 0 |
| Fresh profile | 1 | 0 | 0 | 0 |
| User non-proxy | 4 | 1 | 0 | 1 |
| User proxies | 2 | 0 | 0 | 0 |



### Fresh profile

Edward, Duke of Edinburgh; birth 10 March 1964, 20:20 GMT, London, Rodden A (contemporary news report; not AA). Wedding 19 June 1999, Windsor. Birth: https://www.astro.com/astro-databank/Edward%2C_Prince_%28Earl_of_Wessex%29 ; event: https://www.royal.uk/a-history-of-royal-weddings-at-windsor-castle?page=3 . Independent newly added profile, but outcome category and calendar year known at setup. SSL matches the wedding noon but flags 230/365 days (~63%). NL, SL and production miss. This fresh record provides no strong evidence of precise timing.

## Native A and native B — known dates

Not independent verification. The civil/wedding ceremonies are related and the partner records refer to the same household event. Company registrations are administrative proxies, not operational launches. Childbirth is retained record-only in the prior study; not part of this timed cohort.

| Recorded milestone | Date | Full SL matched / flagged days | SSL matched / flagged days | SL + karaka contact matched / flagged days |
|---|---|---|---|---|
| Native A — Wedding ceremony | 2010-11-18 | No / 0 | Yes / 365 | No / 0 |
| Native B — Wedding ceremony (same event, dependent) | 2010-11-18 | Yes / 365 | No / 0 | Yes / 77 |
| Native A — Civil marriage | 2010-06-01 | No / 0 | Yes / 365 | No / 0 |
| Native A — First car purchase | 2013-05-13 | No / 0 | No / 0 | No / 0 |
| Native A — Business registration (proxy, not operational launch) | 2025-06-25 | No / 0 | Yes / 305 | No / 0 |
| Native A — Second company registration (proxy) | 2026-01-26 | No / 0 | Yes / 310 | No / 0 |



For Native A, SSL matches both marriage dates because it flags **365/365** days. Native B SL likewise flags 365/365 days. SL + slow karaka contact flags 77 days for Native B and includes the wedding noon; this narrows exposure but is not a calibrated indicator. Native A car purchase is missed by all three full layers. Business registration proxy results are broad SSL windows, not precise predictions.

## How to use the revised app

1. Open Predictions → Event Timing Explorer → Event result → Research · masked historical timing test.
2. Select a birth profile, an event, and complete GST dates (up to 366 days).
3. Press **1 · Lock candidate windows**. Inspect each method’s flagged dates and exposure. The actual-date field remains disabled until completion.
4. Enter a recorded date, press **2 · Reveal recorded date**. See matched/missed/unknown with distance to nearest flagged date. Changing event/range resets the scan.
5. Select a cohort in Fixed historical audit to see the comparative metrics. New live scans use local noon GST; the frozen historical study uses source-local noon. Archived historic or future transits may be unavailable; live mode may be needed and unknowns are retained. For actual future event analysis use the existing Event Timing Explorer; for traditionally selected muhurta use SBC separately.

## Source register

All individual records, birth sources and event sources are available in truth.json, inputs.json and study.json. Historical proxy and reported classifications have been retained from Agent143. The fresh profile was researched before the test protocol was frozen.

## Reproduction

From the app directory: `node tools/agent144_generate.js` generates the candidate file and checksum; `node tools/agent144_reveal.js` checks the checksum and reads truth.json. Generation does not use the supplied recorded days. The shipped candidates and results are reproducible with the fixed inputs and existing app rules. `node tests/ASTRO_AGENT144_MASKED_TEST.js` checks all row counts, day conservation and expected exposure bounds, confirms 81 actual-day full-layer flags against Agent143, tests unknown states and UI lock/reveal.

## Next evidence task

Freeze an independent population with observation start/end dates before looking at outcomes, known complete event histories and interval-censored dates. Test event types across multiple unseen people, including people with no event in the observation period. Compare against age- and context-aware non-astrological baselines and disclose precision/recall and false positives. Only then consider estimating uncertainty or changing the default rule. Astrology has not established reliable predictive validity; a retrospective astrological association is not a scientifically validated prediction.

## Release verification

All 46 bundled Node regression test files completed successfully, including the new masked-audit test. Graphical Chromium executable is unavailable in this workspace; rendering was not visually verified. The new controls were tested with DOM mocks and the integrated browser files passed syntax checks.
