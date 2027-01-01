# Jyotish Engine v165.0.0 — Sector & commodity validation
**Release:** 2 January 2027 · Predecessor: Agent164

## Implemented
- SBC → Commodity & sector monthly validation; five research layers, baseline comparisons, color-coded return evidence, monthly detail and CSV export.
- Fixed 08:00 New York prior-day/current-day observations: sign changes, nakshatra changes, station brackets and 3° conjunction zone. 730 sampled dates in 2026–2027; 887 distinct Swiss samples overall. Future 2027 dates are calculated ephemeris positions, not actual historical outcomes.
- Full app accepts user-provided month,value CSV with explicit value convention, sector, proxy and split; adjacent months only, duplicate validation; missing data not fabricated. Standalone proof uses frozen archive.
- Business report adds named project-stage receipt ledger, including tender, shortlist, award, signed agreement, invoice, actual paid and overdue recovery. Reference-matched invoice-to-receipt day intervals; explicit named negative records only. JSON import/export. No independent payment outcomes preloaded.
- Prior SBC MD–AD–PD navigator and all previous production event rules preserved.

## Source coverage
Monthly direction and % change are derived from source prices. Monthly period averages (commodities) differ from month-end last-observed closes (sector indices). Close observations must be within 4 calendar days of month-end; gaps skipped. Source revisions may occur. No raw index closing levels redistributed.

|Instrument|Monthly changes|Span|Retrospective split|Convention|Source|
|---|---:|---|---|---|---|
|Gold|41|2022-11–2026-03|2025-01|monthly-average|[Price history](https://www.indexmundi.com/commodities/?commodity=gold&commodity=silver&months=120)|
|Silver|41|2022-11–2026-03|2025-01|monthly-average|[Price history](https://www.indexmundi.com/commodities/?commodity=gold&commodity=silver&months=120)|
|Copper|49|2022-11–2026-11|2025-01|monthly-average|[Price history](https://fred.stlouisfed.org/data/PCOPPUSDM)|
|WTI crude oil|49|2022-11–2026-11|2025-01|monthly-average|[Price history](https://fred.stlouisfed.org/data/MCOILWTICO)|
|Henry Hub natural gas|49|2022-11–2026-11|2025-01|monthly-average|[Price history](https://fred.stlouisfed.org/data/MHHNGSP)|
|Nasdaq Bank|50|2022-11–2026-12|2025-01|month-end-close|[Price history](https://fred.stlouisfed.org/data/NASDAQBANK)|
|Nasdaq Computer|50|2022-11–2026-12|2025-01|month-end-close|[Price history](https://fred.stlouisfed.org/data/NASDAQIXCO)|
|Nasdaq Biotechnology|50|2022-11–2026-12|2025-01|month-end-close|[Price history](https://fred.stlouisfed.org/data/NASDAQNBI)|
|Nasdaq Industrial|50|2022-11–2026-12|2025-01|month-end-close|[Price history](https://fred.stlouisfed.org/data/NASDAQINDS)|
|Nasdaq North America Automobiles and Parts|16|2011-07–2012-10|2012-01|month-end-close|[Price history](https://fred.stlouisfed.org/data/NASDAQNQNA4010)|
|Nasdaq US Benchmark Real Estate|24|2018-09–2020-08|2020-01|month-end-close|[Price history](https://fred.stlouisfed.org/data/NASDAQNQUSB35)|

Auto and real-estate data are archival, not contemporary with the other series. No valid cross-instrument comparative rank can be inferred. Gold and silver stop in March 2026.

## Fixed methods
- SBC: signed majority of incoming planetary Vedha from mapped sector receiver set.
- BNN: difference in Jupiter and Saturn trinal contacts to sector karakas in proxy natal chart.
- Ashtakavarga: own individual BAV ≥5 supportive, ≤3 challenging, 4 neutral; signed majority for available mapped classical planets.
- Transition: symbolic planetary nature majority for mapped planets with sampled sign/star change, speed reversal or conjunction proximity; no exact ingress or station time inferred.
- Consensus: at least two nonzero agreeing layers with no active contrary signal; abstain otherwise.
- DJIA and COMP proxy charts used, not commodity or sector inception charts; New York 08:00 first calendar day of month plus preceding day only. First calendar date may follow the last trading close of previous month; result is a retrospective classification, not a realizable trading return.
- Baselines: always up/down on each method’s exact eligible outcomes, lagged prior-month direction for closes and two-month lag for averages, to reduce publication lookahead; original vintage publication dates not verified. Flattened or neutral signals excluded from directional-match denominator, reported as abstentions. Common subset shown in UI.

## Later-period observations, descriptive aggregate only
|Method|Matching / eligible|Match|Always-up on same observations|Lag-direction on comparable observations|
|---|---:|---:|---:|---:|
|sbc|54/142|38.0%|87/142 (61.3%)|76/142 (53.5%)|
|bnn|59/131|45.0%|86/131 (65.6%)|68/131 (51.9%)|
|bav|72/146|49.3%|91/146 (62.3%)|71/146 (48.6%)|
|transition|35/83|42.2%|49/83 (59.0%)|45/83 (54.2%)|
|consensus|31/75|41.3%|45/75 (60.0%)|28/75 (37.3%)|

These pooled figures mix observation years and different eligible sets; they are not a rank, not investment backtest returns, and not evidence of an exploitable edge. BAV beats lag direction by one pooled observation but trails always-up; no robust benefit shown. The retrospective split is not preregistered prospective validation. No probability estimates, recommendations or production weight changes.

## Business stage proof
A user-entered ledger is not an independently verified database. Each record requires source/document reference and a named project. A paid or recovery record must share the same invoice reference to calculate a unique invoice-to-receipt interval. Multiple records remain ambiguous; no partial payments, balances or actual cash sums inferred. Exact noon is a convention at fixed profile birth offset, not the event time.

## Next validation
Collect prospective observations using frozen method versions and timestamped outcomes; obtain independently recorded stage-level successes and failures and actual invoice/receipt dates. Compare against non-astrological baselines and preserve missing/neutral denominators. Do not use astrological signals for financial or legal decisions.

## Software verification
All 67 Node regression suites passed (including the v165 monthly archive, date integrity, neutral/missing denominators, gap and duplicate protection, transition wraparound, unique invoice linkage and UI mock). All 33 standalone inline scripts passed Node syntax checks. Graphical browser verification was unavailable because the installed Chromium launcher has no executable binary. No claim of graphical test or forecasting validation.
