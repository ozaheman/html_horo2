# Agent67 — Unified event timing: objective audit and user guide
**Release:** 21 December 2026. Builds on Agent65/66. Dubai display time (UTC+04:00).

## Practical workflow
1. Open the supplied standalone native/partner HTML. The included hourly sidereal dataset covers 21 December 2026 through 31 December 2029, Dubai time. No internet or external ephemeris is required for this preview.
2. Choose one of 37 activities (business and projects, career, property, family, education, travel, spiritual practice), whose chart, and start/end dates.
3. Select **Find timing windows**. The default displays the strongest available symbolic overlap. Each result displays start/end, duration, agreement, MD/AD/PD, clock-scenario agreement, shared Jupiter/Saturn event houses, and topic-relevant vargas. A per-profile summary explains when no stronger window appears. Select Shared windows to display simultaneous support for both; this is an intersection, not independent statistical evidence.
4. Select **Inspect** to see the underlying houses, participating vargas, Mercury etc. through the optional fast-trigger drilldown, and conflicting evidence. Choose a day and optional Moon or relevant conjunction filters only if you need finer astronomical timing. The original timeline, case records, Agent65 daily and Agent66 intraday explorers remain under Advanced.
5. Export CSV for comparison or your own record. The CSV contains all displayed-tier types, including context only. In the generic app, load a natal chart using Swiss Ephemeris, open the event timing explorer, optionally select a saved partner, then follow the same workflow. A live scan permits up to ten years; station reversal limitations apply.

## Original objectives: status
| Objective | Status | Evidence / limitation |
|---|---|---|
| Reliable astronomical timing | Implemented and sampled | Agent66: 26,569 hourly instants; 112 production comparisons, 1,107 noon comparisons, 630 off-grid checks and 320 sampled boundary crossings. Largest sampled estimated/live crossing discrepancy 1.159 seconds. Not a universal precision guarantee. |
| Identify event-specific symbolic windows | Implemented, not validated forecasts | 37 distinct activity routes, Dasha periods, route-specific KP signatures, D1 Jupiter/Saturn, event-specific vargas and optional intraday triggers. |
| Combine redundant screens and result rows | Implemented for event timing | Single activity/profile/range search; identical adjacent evidence grade + Dasha segments merged; separate advanced methods hidden by default. Other application sections preserved. |
| Explain why an interval is ranked highly | Implemented | Fixed display tiers, strict/broad KP, tested clock scenarios, relevant house links, competing context, common vs any links; historical evidence status shown. |
| Native + partner comparison | Implemented | Individual tables and simultaneous overlaps; lack of overlap is not evidence that an event will fail. |
| Find precise event dates with the empirically best method | NOT established | The engine has astronomical accuracy checks but no independent prospective evidence establishing reliable life-event forecasts or optimal weights. Hour-level ingress accuracy does not establish event-timing accuracy. |
| Prove prediction accuracy and select best technique | Open | More controlled historical data, non-event periods, independent cohorts and baseline comparisons needed; no new production weights. |
| User-friendly browser workflow | Implemented, partially tested | 19 embedded scripts compile; Node mock DOM workflow and HTTP asset delivery passed. Actual browser visual/end-to-end verification unavailable in this environment. |

## Ranking policy (fixed, not a probability)
- Tier 4, highest symbolic agreement: strict KP + all seven tested nominal broad birth-clock scenarios + both slow-transit layers.
- Tier 3, multi-layer agreement: broad KP + both slow layers.
- Tier 2, partial agreement: broad KP + either slow layer.
- Tier 1, Dasha only: broad KP, neither slow layer.
- Tier 0, transit context only: slow layer present but broad KP not supported.
- Missing KP: withheld, separately counted. No nominal KP and no transit links: unqualified, not a prediction of event absence.

Slow layers: Jupiter and Saturn simultaneously occupy/aspect at least one shared route-core house from natal D1 Lagna using project Parashari aspect convention, and at least one relevant slow graha occupies a route-core house in a topical natal varga. The chart of charts uses the existing Agent56 23-varga conventions; only applicable vargas enter a given route. Moon-reference, Karakamsha, nodes, and fast-trigger results remain separately inspectable; they are not independent additional votes. Competing legacy context is flagged. Order by tier, less competing context, then broad clock stability and chronology. These tiers are design choices, not learned rankings of astrology techniques. Other classical approaches (Parashari, Jaimini, SBC, Varshaphala, Ashtakavarga etc.) remain available in the larger application and historical audit; do not blindly add correlated outputs to increase a score.

## Example scope and performance
Private example: 21 December 2026–31 December 2029 (end exclusive 1 January 2030), both profiles. Uses fixed rules without adjusting to achieve a preferred result.
| Activity | Astronomical/Dasha segments | Native merged windows | Native tier >=2 | Partner merged windows | Partner tier >=2 | Shared tier >=2 |
|---|---:|---:|---:|---:|---:|---:|
| Business development | 215 | 28 | 0 | 23 | 14 | 0 |
| Property purchase theme | 197 | 29 | 0 | 32 | 31 | 0 |
| Family ceremony | 180 | 38 | 37 | 41 | 37 | 63 |

The partner property sample contains nine tier-4 windows. These counts are not observed outcomes, chances, recommendations, or grounds for major decisions. Many intervals are broad; finer transit crossings provide astronomical detail, not proven event dates. A lack of native multi-layer matches must not be interpreted as an instruction to abandon plans. Counts include adjoining Dasha-specific windows; shared intersections may outnumber either personal list. The three sample searches took about 1.14, 0.84 and 0.72 seconds in Node, not a browser performance guarantee. Offline hourly interpolation and live daily slow-planet brackets may miss station reversals within a bracket.

## Historical validation
Agent65 archive: 135 case people, 411 observations, 202 scored including 36 scoped controls. The prior exact-route counts (marriage 33 positive, property purchase 6, business launch 10, promotion 3, education 5) have no matched scoped non-event controls for those routes. Eleven new Academy Award opportunities (four wins, seven non-wins) yielded zero KP hits among wins and seven correct non-wins; balanced accuracy 50% in that small set. This is not reliable evidence for ranking methods across events, especially when observations share people. No independent hour-level event validation; the new finder deliberately does not claim numerical event probabilities. The archive is historical and may retain unresolved data/source-quality limitations.

## Verification and source
103 tests passed; 0 failed; 1 prior full SBC archive regeneration not rerun. Agent67 unit and mock DOM tests exercise tier logic, missing data, merge, Dasha boundaries, shared intersections, coverage, CSV and search workflow. Standalone 19 inline scripts parse. See ASTRO_AGENT67_REGRESSION_RESULTS.json in the source package. Real browser E2E not verified.
New: src/predictions/analysis/a67_event_finder.js, src/predictions/ui/a67_event_finder_ui.js, tests/ASTRO_AGENT67_EVENT_FINDER_TEST.js, tools/make_agent67_preview.js, tools/make_agent67_examples.js and tools/run_agent67_regression.js. The project ZIP has no added private preview/hourly data or private CSV. Prior source/archive files are unchanged except the event-timing panel integration plus new report/test modules.

## Next: independent event validation, not another redundant prediction panel
- Freeze the exact rules and event labels; distinguish recorded admission vs application, agreement vs registration, proposal vs award vs payment.
- Obtain independently verified dated events, with source and date precision, plus actual eligible non-event exposure time. Mark unknown rather than negative.
- Keep entire people/families out of training, and reserve a later prospective cohort. Test sensitivity to time uncertainty.
- Compare against time-at-risk/non-astrological baselines and separately report sensitivity, specificity, precision, false-alarm duration, candidate-window coverage, and timing deviation.
- Separate model tuning from evaluation; rank methods per activity only after independent evidence, use uncertainty intervals and refrain from claiming discovery when there is no evidence of improvement.
- For medical, legal, investment, gambling and other consequential decisions rely on appropriate professional/factual guidance, not astrological time windows.
