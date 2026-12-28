# Agent96 — Compiled prediction layout and event-specific research

## Use the new compiled layout
Open Predictions → Compiled event result (the default view for complete charts). Both native and partner profiles are supported. The project still contains all 44 report sections and all 23 varga chart types, organized into collapsible navigation groups. Existing calculations, legal records, original KP, SBC, transit analysis, graphs, Muhrata and professional analysis are preserved.

1. Select an activity from 48 timed symbolic routes, research screen, birth-time variation and profile-local date/time.
2. **Event result** shows all-activity matching counts at the recorded time, selected traditional theme, original full/anchor results, essential/supporting/auxiliary houses, natal and period checks, and exact-time SBC/varga/BNN/Karakamsha context. Expand details for individual lord links, competing activity distinctions and the selected clock scenarios.
3. **Timing windows** searches a range of up to five years. It computes every intersecting MD/AD/PD/SD cell of each shifted birth-time scenario and intersects their exact boundaries. Filter nominal matches, any-offset matches, common-time matches across all tested offsets or unknown intervals. The display caps at 60 chronological intervals per query; shorten the range to see more. Existing lifetime timing tools remain.
4. **Historical test** compares fixed experimental rules against previously inspected records and the Agent95 convenience pilot, separately by event and cohort. The companion CSV contains all 305 dated records, unknown states, source links and exact selected durations.
5. Expand the left navigation groups or use search to access the original detailed reports. Print selected compiled view or the complete report.

For the full application, extract the ZIP while retaining folder structure and use the existing offline server (`python serve_offline.py`). The standalone dashboard contains both precomputed profiles and 11 birth-time scenarios for each. Its transit checks are only available at exact prepared instants; the full app computes selected transits live. The Dasha sensitivity scan works on the embedded complete trees. Results are not reliable evidence of future events; no medical, legal or financial outcomes are forecast.

## Frozen research rule (not production)
- Essential = existing focal cusp + existing route AD signature.
- Supporting = other existing core houses; auxiliary = existing contextual houses, not adverse by default.
- Related activities show shared and route-exclusive essential houses. They are discriminators, not automatic contradictory evidence.
- Three natal variants: single CSL combined covers essentials; CSL anchor + CSL/cusp NL direct; CSL anchor + CSL/cusp SSL combined. The last is fixed for the tiered experiment.
- MD touches core; AD and PD touch essentials. Compare AD alone versus MD/AD union versus MD/AD/PD union of NL/SL. PD need not pass a separate full AD coverage gate, but the AD contact is mandatory.
- Fixed test: tiered natal + distributed PD + SD SL **and** SSL essential contact. An alternate SD either-contact filter is shown separately.
- Each shifted chart and Vimsottari tree is recalculated with the existing Swiss ephemeris and KP cusp system. Exact PD fractions are retained. The offsets are 0, ±1, ±2, ±5, ±10, ±15 minutes; no rectification or probability is implied. Common-time matches are the intersection across all discrete offsets within the selected radius, not different times on the same date. Discrete offsets do not exhaust continuous birth-time uncertainty.
- Transit filters use existing nominal chart definitions at identical sampled instants, not independently occurring contacts on the same day. This release does not recalculate cross-system transit confirmations for every shifted chart.

## Historical comparison
Same Agent95 records (130 archived, 175 pilot rows). Of 87 archived positive records, 84 have qualifying natal data, 43 are scoped Academy Award non-wins, and 3 are unknown. Pilot: six events, one scoped non-win, 168 neighboring unverified dates. The attached Agent95 CSV is byte-identical to the prior export. This is development data, not independent holdout validation. Event count and adjacent-date selection are not predictive accuracy.

| Fixed screen | Archive positives (84 evaluable) | Archive scoped controls (43) | Pilot positives (6) | Pilot scoped control (1) | Neighbor dates (168) |
|---|---:|---:|---:|---:|---:|
| Existing full SD | 0 | 0 | 0 | 0 | 0 |
| Existing anchor SD | 10 | 1 | 2 | 0 | 43 |
| Single CSL essentials (natal only) | 13 | 1 | 1 | 0 | 28 |
| CSL + cusp NL essentials (natal only) | 15 | 1 | 1 | 0 | 28 |
| CSL + cusp SSL essentials (natal only) | 15 | 1 | 2 | 1 | 56 |
| Single AD | 6 | 1 | 1 | 0 | 28 |
| Distributed AD | 7 | 1 | 1 | 0 | 28 |
| Distributed PD | 6 | 1 | 1 | 0 | 28 |
| Single-CSL + distributed PD | 5 | 1 | 1 | 0 | 28 |
| SD either-contact | 6 | 1 | 1 | 0 | 28 |
| SD both-contact fixed experiment | 2 | 1 | 1 | 0 | 25 |
| SD both + supportive SBC at same sampled point | 1 | 1 | 0 | 0 | 0 |
| SD both + divisional J/S contact same point | 0 | 0 | 0 | 0 | 0 |
| SD both + D1 J/S contact same point | 1 | 0 | 0 | 0 | 0 |

## Birth-time sensitivity of fixed SD both screen

| Radius | Archive positives: common / any offsets | Pilot positives: common / any | Pilot neighbor dates: common / any |
|---|---:|---:|---:|
| 0 min | 2 / 2 | 1 / 1 | 25 / 25 |
| ±1 min | 1 / 5 | 0 / 2 | 0 / 47 |
| ±2 min | 0 / 10 | 0 / 2 | 0 / 50 |
| ±5 min | 0 / 12 | 0 / 2 | 0 / 66 |
| ±10 min | 0 / 17 | 0 / 2 | 0 / 71 |
| ±15 min | 0 / 19 | 0 / 2 | 0 / 80 |

No production promotion: the tiered fixed screen recovered fewer event dates than the existing anchor. Birth-time uncertainty undermined the apparent day matches. Selecting any offset increased coverage of unverified neighboring dates. Adding SBC or divisional contacts removed matches without establishing precision. These are descriptive results, not an empirical demonstration of astrology or event likelihood.

## Validation and remaining work
- Preserve all previous prediction gates and record-only legal/medical/financial categories.
- Recalculate both profiles: 11 discrete Swiss scenarios each.
- Compare existing strict/anchor production gates over all 48 timed routes; check exact overlap, half-open boundaries, missing scenario data, navigation, filters, date entry, printing, and prior regression tests. No live browser validation is claimed.
- Since the previous archive and pilot were already inspected, this experiment does not provide independent out-of-sample evidence. No new precisely dated property-purchase records or verified comparison periods were added. Future work should preregister event-specific case selection and non-astrological baselines, collect independent dated cases and assess uncertainty without post-hoc time adjustments.
