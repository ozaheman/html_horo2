# Agent86 — Event timing explorer, Dasha branch search and legal-stage lookup

## Open the updated explorer
Open the standalone report or extract the full app and follow its existing `serve_offline.py` workflow. In the standalone report, expand **Interactive event finder and advanced timing** at the bottom, then use **Event timing explorer → Find event timing windows**. The report-centre **Event shortlist · promise & timing** panel also has the Dasha branch selector.

### Find an event within a Dasha tree
1. Choose **Activity** and **Whose chart?**.
2. In **Search range**, select either **Custom dates** or **Dasha tree branch**.
3. Choose the tree reference (native or partner when both profiles are selected).
4. Select the Mahadasha (MD). Optionally select Antardasha (AD), Pratyantar/PAD (PD), and Sookshma Dasha (SD). Leaving the next level at Entire MD/AD/PD searches the complete parent.
5. Choose the exploratory-anchor or strict-full rule mode and click **Find exact Dasha windows**.
6. Read the exact matching MD/AD/PD/SD slices and export the full list as CSV. The result table previews the first 30 matches for each profile.

The chosen branch uses the stored half-open interval boundaries rather than rounded calendar days. Display uses Dubai UTC+4; CSV timestamps are UTC. With both profiles selected, the reference profile supplies the search interval; each chart is evaluated separately inside its own supported birth-tree range.

Custom-date timing search retains Agent67's original transit-crossing engine and data limits (live search at most ten years; standalone hourly data only within its original available dates). Dasha-branch search uses the existing Agent82 exact cascade and supports the stored lifetime tree even outside that hourly coverage. It does not claim continuous transit evidence for a long branch. In the report centre, click an interval midpoint for synchronized context: the standalone only includes prepared exact points; the full app calculates other points on demand.

### Legal event selection
The Activity dropdown now has **All legal stages (record lookup)** and every one of Agent85's 22 individual labels:
- Custody: arrest, remand order, actual jail/prison entry, sentencing.
- Bail: application, hearing, adjourned, withdrawn, granted, refused, conditions, revoked.
- Release: release order, actual bail release, actual jail/prison release, actual parole release, sentence completion.
- Court: acquittal, favourable/unfavourable/mixed court outcome, appeal decision.

Choose a specific legal stage or All legal stages; custom dates and Dasha branches both work. Click **Find documented legal records**. Add or import actual dated records using the embedded record editor, then click Find again to refresh. The results display only matching records and possible MD/AD/PD/SD chains for the whole recorded local day. If a branch only intersects part of the day, the result explicitly says so; no exact event hour is inferred. Recorded court orders and physical release remain distinct. No personal custody, bail, release, or court outcome prediction is calculated. Public examples remain separate. Records are session-only, and the explorer supports JSON import/export and filtered CSV export. In the standalone, the explorer and report centre share the same in-session profile records; in the full app's separately mounted panels, export/import to move session records between views when needed.

## Unified selected-event report
The selected activity now opens directly with:
- Interpreted theme, natal CSL, cusp NL and SSL, required/present/missing houses.
- Independent full and anchor MD/AD/PD/SD gates and cumulative chain result.
- First matching interval and at-or-after-selected-time interval in the chosen scan, unresolved counts, and midpoint drilldown.
- D1 Jupiter/Saturn/Rahu/Ketu and common core, relevant divisional transits, BNN chains and same-sign contacts, Jaimini Chara, Karakamsha, Varshaphala/Mudda, raw Ashtakavarga, and SBC status.
- Alternative routes, mixed source formulas, natal cautions, and missing evidence separated from no-contact results.
- Existing natal varga, Bhavat Bhavam, Rashi Tulya and full calculation ledger remain expandable. No vote-count probability.

## SBC correction
The shared generic transit provider supplies longitude and retrograde state, but did not supply longitude speed. Agent83's synchronized point computation now reuses SBC_UI.transitAt for speed (degrees/day), retaining the original positions and reference instant. This removes the missing speed gap where the existing provider is available. Actual unresolved name cells or other input gaps remain partial. We checked both fixtures: 22 native and 8 partner prepared points, all 30 now speed-complete (9 grahas per point). The original Agent82 tree and compiled gates are byte-equivalent as parsed JSON to Agent85. This is a calculation completeness fix, not demonstrated predictive accuracy.

## Same-instant marriage benchmark (reused cohort)
Five previously examined AA-rated marriage records, nominal birth clocks, 61 local-day midpoints per person (event day and ±30 days). All method definitions fixed to their existing screens; comparison is day-midpoint contact and coverage, not actual event time. The other days are not verified non-event controls. No weights, birth-time adjustments or independent accuracy claims.

| Method | Documented event-day midpoint contacts | All 305 sampled midpoint contacts |
|---|---:|---:|
| Full strict cascade | 0/5 | 0/305 |
| Exploratory cusp-anchor cascade | 0/5 | 19/305 |
| Jupiter D1 | 4/5 | 274/305 |
| Saturn D1 | 4/5 | 244/305 |
| Rahu D1 | 5/5 | 290/305 |
| Ketu D1 | 0/5 | 0/305 |
| Jupiter–Saturn common core | 1/5 | 97/305 |
| Declared D7/D9 transit occupation | 4/5 | 247/305 |
| BNN active Dasha chain | 5/5 | 290/305 |
| BNN Jupiter/Saturn same-sign contact | 2/5 | 128/305 |
| Chara | 1/5 | 61/305 |
| Karakamsha D9 AD | 2/5 | 122/305 |
| Annual Mudda | 3/5 | 126/305 |
| Complete SBC supportive active Vedha | 1/5 | 36/305 |
| Always-contact baseline | 5/5 | 305/305 |

The broad Rahu and BNN chain screens contact almost every sampled day. Higher match counts are not better timing accuracy by themselves. Annual and SBC results are exploratory small-cohort observations. Ashtakavarga bindus are reported as unthresholded context, not tested as a binary event forecast. Comparison data and original source references are included in the audit JSON. The report also shows exact-route archived day-envelope counts; it does not transfer marriage scores to another event.

## Verification and limitations
- Native and partner comprehensive calculations passed: 72 registered cascade routes (48 timed, 24 records-only), 35 panels, 23 vargas.
- All 96 timed route sheets and 48 record-only route checks verified at reference instants; exact search intervals and missing-data semantics tested.
- 22 legal labels + All legal stages, exact nested MD/AD/PAD/SD branch selection, legal date overlap and record-only logic, and mocked DOM finder search passed.
- Agent67 and Agent69–85 targeted regression suites passed.
- Standalone inline JavaScript syntax and deferred bind order checked. Full visual / real-browser interaction could not be tested because the Chromium launcher in this environment has no browser binary. The test records were synthetic in memory only and are not saved in the report.
- No prospective life-event accuracy established. Existing classical references, chart calculations, legal restrictions and original ZIP retained; no production gate changes.
