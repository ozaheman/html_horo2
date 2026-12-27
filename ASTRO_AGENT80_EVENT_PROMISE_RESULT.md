# Agent80 — Event Promise & Result

## Use the panel
Open **Predictions → Report centre → Event promise & result**, or open the standalone HTML (both saved profiles already calculated). Choose the profile at the top. The overview has a shortcut. The panel has five views:

1. **Event promise & result:** 38 activity routes, with natal house coverage, related source formula and KP15 guide results, existing timing windows and resultant symbolic topics. Use category, evidence state, house (e.g. H11) and activity search. Expand Calculation, sources and cross-checks.
2. **Profession formulas & work model:** all 35 profession-guide entries, previous 16-field shortlist, service/business/consultancy evidence, business-sector shortlist and prior Agent77 independent-layer retrospective comparison.
3. **All source-guide formulas:** 86 entries across the profession, marriage, business and master guides, including seven legal references and a wellness reference.
4. **Spouse type & derived profession:** D1/D9 seventh-house symbolism, Darakaraka, UL/A7, derived profession from native H4 (10th from H7), related field lenses. The selected native's divisional chart is not the actual spouse's chart. Select the other profile for their own occupation.
5. **Actual legal / health / market records:** all 15 existing observed-only stage labels and their evidence requirements, with a link to the record entry panel. No personalized prediction, score, date, or outcome for these stages.

The original 32 sections are preserved; report now has 33. Print selected/complete report prints all rows and expanded details for the selected profile, not current filters. Dates displayed Dubai UTC+4, end exclusive. The existing chronology is limited to 366 days; use original event finder for longer periods.

## How the result is made
The word “promise” means a traditional rule screen, not a guaranteed event.

- **Primary natal house screen:** every route's pre-existing Agent60–63 core house set must occur in the cusp sub-lord's combined KP significators. This full-house diagnostic is distinct from the older broad timing test (which can match with a cusp anchor and an AD link). It is not a replacement.
- **NL/SL/SSL alternatives:** distinguish the cusp's own NL, CSL and SSL from the CSL planet's own NL, SL and SSL. Show full houses and required-house intersection for all layers. Missing data remains unavailable. The alternate union of the combined, NL, SL and SSL house sets is experimental only; newly completed source formula requires the original to be unmatched, complete union coverage under the original any/all-cusp convention, and every additional required condition met. Unknown/failed extra checks cannot be converted into success. Original rule status is unchanged.
- **Source formula and KP15 guide:** preserve exact registered formula and additional planet/sign/cusp conditions and contradictions. Related guide tests are separate because their required house groups differ.
- **Chart context:** D1 + D9 + D10 and route-declared other vargas in own Lagna, Bhavat Bhavam, Rashi Tulya D9/D10 projection against natal D1, BNN house links, Jaimini karakas, existing house support/competing notes and SAV. These are context, not independent votes.
- **Timing:** reuse already calculated MD/AD/PD candidate intervals from Agent79. Show counts, earliest strict window if any (otherwise earliest broad-only), separately show selected active interval when different. Show period NL/SL/SSL links, missing signature, rival routes, seven birth-time scenarios and sampled annual/divisional/SBC context where available. No newly invented time window. A complete house screen and a strict timing screen may disagree.
- **Result:** symbolic activity theme, rival interpretations and what actual evidence would establish the event. No personal probability or accuracy estimate.
- Children-related screens are family/caregiving context, without personal pregnancy, fertility, childbirth or medical timing. Legal/health/market stages remain record-only.

## Architecture example
Native H10 CSL Venus has combined H3/H5/H12. The architecture formula needs H3/H5/H11 and Mars/Saturn conditions; H11 is missing from combined houses. Venus's SSL Mars contributes H1/H6/H7/H10/H11/H12, so missing H11 is recovered under the separate experimental union and both Mars/Saturn conditions pass. Original exact formula remains **unmatched**. The known profession is not a new validation. Partner architecture formula remains partial.

## Reproducible test
Bundled Swiss Ephemeris, Lahiri, existing KP cusps and date tree; both saved profiles; 27 Dec 2026 00:00 to 27 Mar 2027 00:00 Dubai (90 days).

| Check | Native | Partner |
|---|---:|---:|
| Activity routes | 38 | 38 |
| Full primary natal house screens (excluding family-only row) | 0 | 5 |
| Alternate-only full house screens (excluding family-only row) | 10 | 6 |
| Original source formulas matched | 2 | 2 |
| Previously unmatched source formulas with newly complete union diagnostic | 7 | 5 |
| Distinct routes with strict timing | 0 | 3 |
| Source-guide entries | 86 | 86 |
| Observed-only stages | 15 | 15 |

These counts are combinations, not probabilities or actual events. Existing Agent77 layer audit (8 primary-quality new-holdout records): CSL 0 hits vs 1 equal-size baseline; NL 0 vs 1; SL 1 vs 3; SSL 1 vs 3. Prior retrospective field-classification evidence, not new calibration; it does not establish that union improves accuracy. No new independent case study or outcome-free controls.

## Code and checks
- src/predictions/analysis/a80_promise_result.js: isolated layer audit, original-source preservation, related guide, event context, interval display, tabs and filters.
- a68_report.js, src/predictions/ui/a68_report_ui.js, predictions_ui.js, index.html: report integration and navigation.
- tests/ASTRO_AGENT80_PROMISE_RESULT_TEST.js: source-condition preservation, unavailable data, multi-cusp semantics, period boundaries, actual Swiss fixtures, stage exclusions and mock DOM interaction.
- Prior 13 regression suites (63, 65, 68–78), Agent79, Agent80 checks passed. Generated standalone inline scripts syntax and package ZIP integrity checked. Graphical browser end-to-end test not available because the configured Chromium installation lacks its executable.

Do not use astrology for medical, legal, financial or other high-stakes decisions. Timing remains experimental and unvalidated. Rule absence does not establish that a real event cannot occur. Next recommended work: pre-specified independent validation of alternative layer coverage against recorded events/controls, then narrower time-window tests with non-astrological baselines.
