# Agent164 — Historical Market SBC Backtesting & Business Event Precision
Release 164.0.0 · 1 January 2027 · Based on Agent163; all existing production prediction weights retained.

## 1. Layout correction
The MD → AD → PD Dasha transit navigator is now mounted directly **below** the 81-cell native SBC grid and its chart caption/legend, before the Tara and evidence sections. Stable navigator host survives a chart refresh, while chart top and detail bottom are rebuilt around it. Original UTC period boundaries, local/birth-offset display, fine-step day/hour/minute/second, and exact MD/AD/PD range hand-off to Muhurta finder remain unchanged. The user did not request changing calculation philosophy.

## 2. How to use
Open SBC → Global indices · SBC → Historical market records, sector analysis & backtesting. Select DJIA, SP500, COMP, SENSEX or NIFTY. Choose date range, frequency, optional chronological split and method; press Compare history. The preloaded sample is December 2026. Use Inspect date or click a period to see the individual receiving planets, traditional sector links, outgoing anchor contacts and incoming contacts to natal/transit planets. Green supportive, red challenging, orange mixed, gray neutral/unknown. Actual index returns are separate from the symbolic result. The full application can calculate older dates after the selected inception using real Swiss Ephemeris. The standalone uses fixed precomputed 08:00 local ephemeris for 2025–2027 (5,475 index-day observations); no prices for 2025 or 2027 are bundled. CSV import supports multiple instruments using index,date,open,close, one unquoted positive price pair per instrument/date (see Price_Pilot.csv). A different instrument ID is explicitly a proxy using the selected index foundation; no sector benchmark series is supplied. Use only complete imported histories: data provider or exchange session completeness is not independently certified. 
Under Report Center → Past events / Automatic event review / Career / Business, the business-stage diagnostics have the existing nine stages plus seven new explicit stages (proposal, shortlist, award, signature, invoice, actual payment and overdue recovery). Choose a stage, profile, range and AD/PD/SD. Inspect the core/competing houses, period chain, natal gate and missing links, exact KP window exposure and daily independent transit checks.

## 3. Published price pilot and audit
22 dated open/close pairs per index, total 110 records, from one Investing.com provider table/view per index. Not exchange-certified independently. Source URLs are retained for every row in Price_Provenance.csv and price_pilot.json:
- NIFTY: https://in.investing.com/indices/s-p-cnx-nifty-historical-data
- SENSEX: https://ca.investing.com/indices/sensex-historical-data
- DJIA: https://www.investing.com/indices/us-30-historical-data
- SP500: https://www.investing.com/indices/us-spx-500-historical-data
- COMP: https://www.investing.com/indices/nasdaq-composite-historical-data
Provider displays can change; alternative localized views were not necessarily identical. The research snapshot is not a live market feed. No prices are generated or inferred from SBC.
The 08:00 local observation is Swiss Lahiri, mean nodes in the benchmark; foundation times are assumptions (Nifty uses the previous guide convention). First session open to last session close defines return, not prior close-to-close. Weekly Monday–Sunday and monthly calendar intervals use only the first recorded session's SBC, avoiding later-in-period information. Exclude partial calendar periods at requested date boundaries and split-straddling periods; no interpolation. A 16 Dec split displays earlier/later daily observations, not an independent holdout. At most 15 full weekly index-periods and five monthly observations; inter-index correlations mean observations are not independent. 
The four fixed comparators use (1) signed Panchka contacts, (2) only one-sided Panchka, (3) majority incoming natal planetary contacts, and (4) exact front-pada incoming only. Multiple contacts to the same source/target/chart/direction are deduplicated. Missing, tied and neutral rows abstain. All-up/all-down baselines use each method's identical eligible set; prior-period direction further uses the comparable subset with an observed prior nonzero return. The different method-specific eligible sets are not interchangeable and no ranking or fitting is performed.

| Daily method | SBC matched / eligible | Always up | Always down | Uncompared |
|---|---:|---:|---:|---:|
| Panchka majority | 34/74 | 45/74 | 29/74 | 36 |
| Panchka one-sided | 17/46 | 27/46 | 19/46 | 64 |
| Incoming majority | 44/93 | 48/93 | 45/93 | 17 |
| Exact front-pada | 18/30 | 17/30 | 13/30 | 80 |

For majority daily: DJIA 8/17, SP500 11/20, COMP 8/21, SENSEX 4/8, NIFTY 3/8. For weekly majority 4/10 vs always up 6/10; ten edge weeks clipped. Monthly majority 3/3, but always down also 3/3 and only five index-months were observed. The small exact-pada sample does not establish an advantage. The full evidence table, split counts, opportunity and price exports are reproducible in market_benchmark.json and Market_Backtest.csv.

## 4. Sector and foundation sensitivity
18 editorial/traditional sector groups across the nine planets; they are hypotheses not established stock-market correlations. Inspect each source planet's anchor counts, natal receiver contacts (separate from transit receiver contacts) and directional/pada precision. Multiple sector groups may overlap, so group counts are not independent. A user can compare any planet/sector-receiver signal to a chosen imported instrument, explicitly labelled as a proxy. No sector-specific price data or predictive accuracy measured.
25 predeclared clock scenarios (5 indexes × -120, -60, 0, +60, +120 minutes) on the fixed 22 December sessions per index. Two-hour earlier S&P500 changed 10/22 majority signals, COMP 2/22; other scenarios did not change majority signs in this specific sample. Sign stability does not establish birth-time correctness, all timings are still assumptions. No best-fitting clock selected.

## 5. Named business opportunity negatives
Five documented corporate-stage endpoints on a single previously available Richard Branson natal profile (company/founder proxy, not a personal event). Four award opportunities: 2012-08-15 Virgin Rail unsuccessful bid announcement, 2014-06-19 direct award, 2019-04-09–10 disqualification, 2020-11-30 NASA contract award. Related 2014-06-18 signature is displayed separately, not counted twice for awards. The 2012 announcement later reversed/cancelled; the label refers only to the announced outcome. Primary source links in new_cases.json and Business_Opportunity_Audit.csv.
Local noon at each recorded day (any match across the 2019 two-day range). Original and strict stage KP: TP0 FN2 FP0 TN2; relaxed gate, BNN, BNN+BAV and double transit each TP1 FN1 FP1 TN1; D10 TP1 FN1 FP2 TN0. Exact KP exposure exported separately. These are selected historical opportunities, not a verified general event-free control period, not independent people, and not prospective data. Prior Agent163 registration/licence and user-reported transitions remain unchanged and available. No documented first revenue, actual receipt or recovery endpoints have been newly sourced; rules are hypotheses only. No medical, financial or legal outcome probabilities.
 
## 6. Files and testing
- Full ZIP contains the existing offline ephemeris, charts, project structure, prior tests and all Agent164 source modules and datasets.
- Standalone proof preserves earlier natal/business research labs, adds historical market UI and 2025 fixed daily observations, no network required.
- Price_Pilot.csv is ready to import; Price_Provenance.csv includes source URLs; Market_Backtest.csv, Foundation_Sensitivity.csv, Business_Opportunity_Audit.csv contain reproducible result details.
- New regression tests check price counts, monthly and weekly exclusions, chronology, no look-ahead, missed ephemeris, historical archive, business opportunity counts, navigator placement and historical UI mock interactions. 66 regression scripts passed (three version-consistency checks initially failed before the version manifest was updated, then passed on rerun). Chromium launcher exists but binary missing, so visual browser interaction not verified.
- Production weights unchanged. No empirical predictive validity, calibrated odds or financial advice claimed.
