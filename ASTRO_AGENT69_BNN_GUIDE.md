# Agent69 — BNN result and analysis

## Source audit
The supplied bnn_prediction.js and retained Agent68 data dictionaries match in the structured pair, education, profession, Jupiter transit and progression content. The upload is older: it lacks PLANET_IDS/planetNames, while the uploaded logic lacks the prior dependency and boolean-retrograde guards, omits the natal integration layer, and includes two blocking debug alerts. The repaired Agent68 files are retained, not blindly overwritten.

The new compiled catalog records 70 ordered pair entries and 23 profession expressions. The original pair data is retained in the project. The new result panel indexes subject terms for every matched ordered pair and offers curated paraphrases for the 15 unique pair keys matched by the two supplied profiles. Other pairs are labelled with their source topic index, rather than invented results. Topic tags do not establish positive or negative results. Medical diagnoses, mortality and deterministic or stigmatizing statements are not carried into the new report. Profession expressions use a declared same-sign/trine Saturn group convention; two complex expressions are not evaluated. The relative order is by degree within each group; exact tied degrees are ambiguous. The 12th, 1/5/9, 2nd, 7th and optional retrograde projection categories are kept separate.

## Results-first report
Open the standalone HTML: the dedicated BNN panel is shown first. Change Native/Partner; expand individual pair chains and full formation tables; print this report or the complete report. All 23 sections remain available. In the full project, open Predictions -> BNN detailed chains and timing or select BNN inside the report centre. The former BNN reference route now opens the direct analysis; existing legacy engines are preserved in source. The older Agent67 interactive timing tool is preserved in the standalone report.

Coverage: nine graha chains; degree ordering; adjacent vs same-sign/trine links; mutual classical sign exchanges; exact ordered database identifiers, career and education screens; 12 life areas mapped to KP natal promise and active periods; topical varga placements; selected-instant Jupiter/Saturn/nodes/Sun contacts; range-based samples and overlapping KP windows; six symbolic Jupiter rounds (ages 0–72). The new BNN module is lazy-loaded with the report centre. For arbitrary profiles/dates, extract the project and run its existing local HTTP server (`python serve_offline.py`) or serve the index with a local web server. The offline sample uses 21 Dec 2026 Dubai midnight, 90 days. The older standalone event finder supports its existing 2026–2029 range.

Sign contacts indicate same sign, not necessarily exact degree conjunction. Sampled intervals are approximate grid intervals; they do not find exact planetary ingress or guarantee an event. For longer ranges, step size grows to cap the scan at approximately 180 samples. KP temporal overlap is displayed separately; no automatic score increase or claim of independence. The source's 12-year progression rounds are symbolic; no extrapolation beyond the six supplied rounds. BNN is not scientifically validated for real-world forecasting.

## Native / partner fixture checks
| Metric | Native | Partner |
|---|---:|---:|
| Separate BNN anchors | 9 | 9 |
| Ordered source keys matched (deduplicated) | 9 / 70 | 7 / 70 |
| Profession formula matches | 0 / 21 | 4 / 21 |
| Life areas | 12 | 12 |
| Transit samples (daily) | 90 | 90 |
| Sampled contact intervals (all listed relations) | 17 | 22 |
| Report sections | 23 | 23 |

The native Saturn-Venus core is in Leo; surrounding links to Moon, Mercury, Sun and Rahu are shown as adjacent context. The partner Saturn core in Virgo contains Sun, Jupiter, Mercury and a trinal Ketu. Neither result establishes a person's real occupation. Native Jupiter/Saturn sampled same-sign windows and partner results appear in the BNN report; no actual event precision is claimed.

## Verification
104 inherited regression tests passed on the Agent69 project; one prior full SBC archive regeneration was not repeated. The focused new BNN test passed separately, giving 105 passes, 0 failures and 1 not rerun across 106 checks. Both profiles calculated successfully with bundled Swiss Ephemeris, 23 vargas and 337 SAV points apiece. UI mock verified 23 topics/profile switching, standalone JavaScript syntax checked, all ten new PDF pages rendered and inspected. The original 26 pages were preserved, verified by text comparison. No full live interactive browser E2E was possible (local Chromium binary missing).

## Modified/new files
- src/predictions/bnn/a69_bnn_catalog.js : generated ordered-key/formation metadata
- src/predictions/bnn/a69_bnn_report.js : source checks, chains, domains, sampling, progression and rendering
- src/predictions/analysis/a68_report.js : dedicated report and inline house cross-check
- src/predictions/ui/a68_report_ui.js, predictions_ui.js, index.html : navigation, default routes and deferred load
- tools/build_a69_bnn_catalog.js, make_agent68_fixture.js, make_agent68_preview.js, make_agent69_bnn_pdf.py : generation
- tests/ASTRO_AGENT69_BNN_TEST.js and updated ASTRO_AGENT68_REPORT_TEST.js
- ASTRO_AGENT69_REGRESSION_RESULTS.json : results
