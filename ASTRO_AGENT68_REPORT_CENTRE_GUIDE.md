# Agent68 — Comprehensive Jyotish report centre

## Purpose
Agent67 is retained as the underlying event-timing workbench. Agent68 consolidates the existing calculation systems into a results-first, printable report centre. The supplied Kundli PDF informed the house-by-house narrative structure; the text and interface are original.

## Open the reports
- Open the standalone comprehensive HTML in a browser. Select Native or Partner and a report topic. Results for the selected birth profile are displayed immediately; use the mobile topic selector on small screens.
- Choose a division from the 23-chart panel. Use the event selector on the lifetime graph and the interactive event finder for the full date-range workbench.
- Print the selected panel or the full report (browser Print / Save as PDF). The standalone snapshot is calculated at 21 December 2026, 00:00 Dubai (01:30 India), with a 90-day integrated timing window. Its preserved event explorer spans 21 December 2026 through 31 December 2029.
- The companion PDF contains the two profiles' 12 house narratives, with associated divisional cross-checks. It does not duplicate all 22 interactive sections.
- For arbitrary birth profiles and selected transit instants, extract the complete source package, run `python serve_offline.py` in its root, and open the served index.html. A local HTTP server is needed for the existing bundled Swiss Ephemeris WASM assets. Go to Predictions and use the report centre (default). Legacy prediction modes and full calculators remain accessible. No node server is required for normal browser operation.

## Coverage and interpretation
| Panel | Results |
|---|---|
| Overview | Calculation coverage, active dasha and selected snapshot |
| Natal Kundli | 12 readable house narratives; sign, lord, placement, occupants, aspects, dignity, supporting and competing observations |
| Unified 12 houses | House topic, KP cusp evidence, D1 and topic-varga evidence, Bhavat Bhavam, D9 and D10 own-Lagna and Rashi Tulya comparison |
| All vargas | D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D16, D20, D24, D27, D30, D40, D45, D60, D81, D108, D144; selectable chart, placement, dignity, karaka, aspects, house lords, stability and Vimsopaka conventions |
| KP | D1 Placidus cusp star lord, SL and SSL; significators and registered event promises |
| KP dates | MD, AD, PD chains and exact computed period boundaries |
| BNN, Jaimini and Arudha | Sign links, karakas, Karakamsha, Arudha, Chara Dasha first cycle |
| Gochar | Planetary transit at selected instant, house context and available transit observations |
| SBC | 81-cell chart, natal / transit placements, anchor highlights, pada and navamsa labels, available contact evidence |
| Ashtakavarga | D1 BAV and SAV; house/sign totals, kakshya checks |
| Career | Business, job, projects and profession; domain rule matches / competing observations |
| Wealth | Income, resources and property; domain rule matches and relevant divisions |
| Marriage | Relationship, spouse and family; supporting and competing rules |
| Education | Learning, ability, spiritual life; D24 and D20 among topical cross-checks |
| Planetary strength | Seven-planet strength components, dignity and validation status |
| Expanded classical yogas | Rule conditions, matched Raja / Dhana / exchanges / dignity-related combinations, cautions and references |
| Yoga activation | Natal participants compared with MD / AD / PD, KP, current transit, SBC and annual signals |
| Lifetime graph | Ages 0–120, 15 registered symbolic evidence series; choose event individually |
| Integrated event timing | KP promise, selected-instant fast trigger, annual evidence and initial candidate Dasha windows |
| Event timeline | Computed KP boundaries, current SBC and transit context; advanced boundary scan retained in prior calculator |
| Varshaphal | Profile-specific solar return and annual Mudda periods |
| Step-by-step | Panchang indices; Lagna, Moon/Sun rotated chart readings; Bhavat Bhavam |

The report labels supportive, mixed, challenging, neutral and unavailable evidence. Not matched is not proof that an event cannot occur. KP cusps and Ashtakavarga retain their D1 conventions; they are not independently multiplied by every divisional chart. Varga calculations and time sensitivity are shown separately. High divisions are particularly sensitive to clock uncertainty. Astrological scores reflect rule agreement, not measured event probability. The ranking or precise timing of real-life events has not been prospectively validated. The calculations use previously implemented rule conventions and references, not a new textual critical edition.

The SBC and Shadbala sections are partial where the existing underlying engine provides partial measures. The step-by-step Panchang displays indices, not a full local sunrise calendar. Detailed historical case-study and date-range calculators are retained, but a report snapshot is not an independently validated real-world forecast.

## Test record
Both fixture profiles were calculated using the bundled Swiss Ephemeris and existing engines.

| Measure | Native | Partner |
|---|---:|---:|
| Divisions | 23 | 23 |
| Report sections | 22 | 22 |
| Registered promise rules matched | 5 / 15 | 7 / 15 |
| SAV points | 337 | 337 |
| Expanded yoga screens matched | 6 | 13 |
| Planetary strength entries | 7 | 7 |
| Lifetime evidence series | 15 | 15 |

Scores, counts and matches describe implemented rules, not predictive accuracy. Regression suite: 104 passed, 0 failed, one existing full SBC archive regeneration not rerun (105 total). Focused Swiss checks included 26,569 hour points, 112 production comparisons, 1,107 noon comparisons, 630 off-grid checks and four crossing comparisons. UI mock checks covered navigation, profile selection, D144, lifetime selector, timing link, escaping and lazy initial loading. Inline standalone scripts passed syntax checks. PDF is 26 pages and was checked for text completeness and sample layout. Full interactive browser E2E could not be run because the local Chromium executable was absent. The new report centre is lazy-loaded to preserve the original startup asset budget.

## Main changes
- src/predictions/analysis/a68_report.js — composed analysis model and report sections
- src/predictions/ui/a68_report_ui.js — accessible navigation, direct result display, chart and event selectors, printing
- src/predictions/ui/predictions_ui.js and index.html — integration and deferred loading
- tests/ASTRO_AGENT68_REPORT_TEST.js — focused report/UI contract tests
- tools/run_agent68_regression.js — regression runner
- ASTRO_AGENT68_REGRESSION_RESULTS.json — recorded results
- tools/make_agent68_fixture.js, tools/make_agent68_preview.js, tools/make_agent68_narrative_pdf.py — report generation

## Objective assessment
The user-facing consolidation and broad analysis coverage are implemented. Reliable real-life event timing remains an open research goal. The next development milestone should validate date-window precision and false positives on independent records, then improve only methods that outperform non-astrological baselines. Do not change a rule simply because it fits a known event.
