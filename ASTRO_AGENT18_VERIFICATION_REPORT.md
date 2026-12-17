# Agent 18 — SBC, Daily Predictions and Commodity Workbench

Release date: 18 December 2026. Baseline: Agent 17 full project.

## Implementation

- Shared colour system: green benefic/supportive (good); red malefic/challenging (bad); gray neutral; amber mixed; violet conditional; slate undetermined. Planet nature, traditional contact grade, KP event gates, and actual market price changes are separate classifications.
- The existing Predictions SBC remains available. Business contains an independently scoped SBC panel using the same shared engine; native and selected partner calculations remain independent. Native and partner markers/paths have distinct labels and line treatments.
- Daily life-area observations use active ordinary Vedha and Dasha evidence. An absent/insufficient input is undetermined, not favourable or neutral. Name contacts require confirmed anchors. KP event cusp gates and MD/AD evidence are shown separately. Fixed civil UTC offset is editable; use +4 for Dubai or +5.5 for India. One day = 24 hourly samples; 7 and 30 days = four samples per day; 365 days = one noon sample per day. These are sampled traditional classifications, not continuously validated event windows. Cancellation and complete JSON export are included.
- Commodity panel separates dated reported market observations from traditional planet-to-star Vedha evidence. Sort by absolute move, largest rise/fall, or name; filter commodity. Historical price change, quote instrument, units, as-of date, observation type, age, and source are visible. A five-comparable-observation price change is calculated only where sufficient same-series/source/unit/kind history is supplied. No future-dated observations are admitted; dates over three calendar days old are marked stale. No buy/sell or price forecasts are derived from astrology.
- Nine included dated price observations (16–17 December 2026) across eleven commodity categories. Some categories lack either price data or a directly supported historic mapping. The CSV importer replaces the quote set for the current page session; it does not fetch live feeds. Download template and restore default snapshot available. The hourly commodity report is a separate symbolic contact analysis and supports JSON export.
- Commodity-star mapping uses limited explicit entries in the referenced Agarwal table; copper generic-metal proxy requires opt-in. No unsupported mapping from historic oil/grain terminology to petroleum, gas, corn or soybeans.
- Optional KP sub/sub-sub timing boundaries (up to seven days), with existing observed-boundary refinement. Natal KP whole-sign and Placidus references remain distinct. This does not guarantee exhaustive discovery of short-lived contact changes.

## Sources
- Commodity-star reference: https://www.scribd.com/document/523639794/Toaz-info-Sarvatobhadra-Chakra-and-Astrological-Predictions-Chi-Ff-Pr-1a0fe16d85abbf39b29bf742bd563775
- Oil and regional natural gas: https://www.eia.gov/TODAYINENERGY/prices.php
- Gold and silver: https://www.wsj.com/finance/commodities-futures/gold-rises-in-likely-technical-rebound-d041ae7a
- Copper: https://www.brecorder.com/news/amp/40454056
- Grain: https://www.agriculture.com/3-big-things-today-dec-17-2026-12388727
The bundled market observations are a dated snapshot, not an ongoing feed, and are not directly comparable across heterogeneous instruments. Source pages may subsequently change.

## Validation
- 51/51 Node-executable test programs passed. Three browser-console-only programs are excluded. HTTP asset smoke: 141/141 local script/style resources returned HTTP 200.
- Added daily/market tests: independent owner classifications, unknown/mixed/neutral rules, date and UTC-offset validation, yearly sampling summaries, hourly commodity evidence, nine prices, stale/future observations, contract-specific histories, CSV rejection, palette and scoped business integration.
- Actual app Swiss/WASM calculation: all 243 KP sub-lord and 2,187 KP sub-sub-lord midpoint cases; 28 actual KP sub-sub roots within a 6-hour test, 30 total angular roots tested, 1 second bracket tolerance; 48 hourly profile observations (24 each native and partner), eight life areas each; 24 hourly commodity observations. Global birth/dasha state isolation checked.
- Browser interaction test runner provided; blocked before DOM navigation by missing /usr/lib/chromium/chromium. No rendered or responsive acceptance is claimed.
- See ASTRO_AGENT18_REGRESSION_RESULTS.json, docs/validation/ASTRO_AGENT18_SBC_SWISS_DAILY.json and ASTRO_AGENT18_BROWSER_E2E.json.

## Open limitations
- No empirical validation that astrology predicts personal events or market returns. Colour classification describes the specified traditional rules only; do not use as investment or risk-management advice.
- No live market API, automated historical ingestion, or market forecasts.
- Existing front-only quarter-mirror convention, unresolved diagonal exact-pada geometry, and Abhijit degree-span/quarter limitations remain. Independent external varga comparison remains unaccepted.
- Run the supplied browser E2E runner in an environment with an operational Chromium and local HTTP access before claiming UI interaction verification.
