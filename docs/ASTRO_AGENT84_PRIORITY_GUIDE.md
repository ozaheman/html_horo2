# Agent84 — Consolidated event shortlist and independent-case pilot

## What changed
Open **Predictions → Event shortlist · promise & timing** (default where the report has a complete Agent82 chart). This is the existing Agent82 event panel, not a new panel. The original 35 report sections, 23 Vargas, 72 registered activities/records (48 timed, 24 records-only), natal/MD/AD/PD/SD gates, and Agent83 transit context are retained.

- Results first. Rank by **full cascade before exploratory anchor only**, then earliest matching rule interval in that tier, then stable route ID. This is a navigation priority, not a probability, learned accuracy rank or confidence percentage.
- Group identical first SD interval and tier into one card. Every distinct stage retains its route ID, natal evidence, resultant and Inspect link. Coincident labels are possible alternatives, not proof that any or all events happen. Explicit rival-route overlaps and mixed source formulas are shown, not inferred from mere house overlap.
- Each card uses relevant house/cusp evidence, the four active lords, exact sliced interval boundaries in Dubai time, and existing Agent83 point context where available. An earlier exploratory window is shown separately when the full window starts later. Detailed gate ledger and selected activity calculations are collapsed by default.
- Choose **Compare native and partner**, select a loaded or saved comparison profile. Same route IDs and strict half-open overlap of SD slices are required; compare both period chains. A joint result is exploratory if either full cascade fails. This does not prove a jointly experienced event.
- The existing mode, date range, group, activity search and evidence filter remain available. Current scan and detail can be printed using Print this report. Exact interval time is mathematical Dasha partition, not exact factual event timing or continuous transits. Only prepared midpoint context is shown in the offline sample. Live point calculations are on demand.
- Reuse the prior scan and ranking when only the selected instant changes. No added lifetime ephemeris sweep or new votes from correlated methods. For the first window, matching evidence and contradictory/missing context remain separate.

## Verification on saved profiles
Reference and range preserved from Agent83: 27 Dec 2026 00:00 Dubai → 27 Mar 2027 00:00 (exclusive).
| Profile | Timed routes | Full window routes | Anchor-only routes | First-window groups | No matching routes |
|---|---:|---:|---:|---:|---:|
| Native | 48 | 0 | 4 | 2 | 44 |
| Partner | 48 | 1 | 17 | 3 | 30 |

Four same-route overlapping candidates in anchor mode; none met full cascade on both charts. No factual forecast is implied. The 24 record-only categories are not included in shortlist or validation packet. All existing Agent65–83 targeted regression scripts (20 scripts), Agent84 priority/overlap/packet/mock-UI tests passed, and 1,440 Agent83 route-point parity checks passed. Browser visual/end-to-end test is not verified: local Chromium executable is missing. Inline script compilation and ZIP integrity verified.

## Independent-case marriage pilot (not a random/large independent study)
To test whether existing timing rules generalize, five convenience-selected public figures were fixed before computing charts. None appeared in the prior Agent58/59/65 profile registries. Birth times are AA-rated by the listed sources; original certificates were not directly inspected. Wedding-day sources were separate from birth data. The registry was hashed before calculation. No cases replaced, no rectification, no rules or weights fitted after the result. The pilot uses the existing production marriage route, not a new scoring system.

| Figure | Documented wedding date | Birth record source | Event source |
|---|---|---|---|
| Paul Newman | 1958-01-29 | [AA birth data](https://www.astro-seek.com/birth-chart/paul-newman-horoscope) | [History](https://www.history.com/this-day-in-history/january-29/paul-newman-and-joanne-woodward-marry) |
| Marilyn Monroe | 1954-01-14 | [AA birth data](https://www.astro.com/astro-databank/Monroe%2C_Marilyn) | [MLB](https://www.mlb.com/cut4/joe-dimaggio-and-marilyn-monroe-married-on-this-day-in-1954/c-40952058) |
| Grace Kelly | 1956-04-18 civil ceremony | [AA birth data](https://www.astro-seek.com/birth-chart/grace-kelly-horoscope) | [Monaco palace archives exhibit report](https://www.montecarlosbm.com/en/inspiration/grace-kelly-and-rainier-iii-behind-scenes-wedding-century) |
| Audrey Hepburn | 1954-09-25 | [AA birth data](https://www.astro.com/astro-databank/Hepburn%2C_Audrey) | [People](https://people.com/all-about-audrey-hepburn-husbands-11860715) |
| Julia Roberts | 2002-07-04 | [AA birth data](https://www.astro.com/astro-databank/Roberts%2C_Julia) | [AP via CBS](https://www.cbsnews.com/news/julia-roberts-gets-married/) |

All event-day envelopes use recorded local calendar day (time-zone database) with 30 comparator days before and after. Comparator days are **not** independently verified general marriage-free periods. They measure coverage, not false-positive rates. Local/day precision not exact event-time precision.

| Screen | Observed wedding day overlaps | Candidate days / known days | Abstentions | Mean matched-time exposure |
|---|---:|---:|---:|---:|
| Full | 0 / 5 | 0 / 305 | 0 | 0.00% |
| Exploratory anchor | 0 / 5 | 22 / 305 | 0 | 6.18% |

No method demonstrated predictive accuracy in this pilot. The original archive remains visible separately (full 0/87, anchor 10/87; 43 scoped award controls; 3 unavailable). The five-case pilot cannot validate other events, methods, or statistical calibration. Its result is directly shown in the shortlist banner. Do not interpret rule matches as proof, or non-matches as exclusions of actual events.

## Freeze now, score independently observed outcomes later
In **Historical evidence & independent validation**, export the frozen validation JSON for a complete scan of up to 366 days. It contains exact matched and unknown intervals for all 48 timed routes in both modes, selector range, rule version, and export timestamp. It does not make a new forecast.
- Keep original export unchanged; make a copy and fill the `observations` array using route IDs. Each observation must contain route, start and exclusive end as ISO timestamps with explicit offset, outcome either observed or documented_absent, and nonempty source reference. Do not assume that undocumented events did not happen.
- Wait until the observation range completes and import the completed file. The app rejects overlapping/duplicate observation envelopes for one route, future observations, invalid dates/ranges, record-only outcomes and incompatible schemas. Unknown coverage abstains when no matched slice is present. Results show observed and control overlaps, abstentions, matched time fraction, and post-export subset.
- The local packet timestamp is not tamper-proof. Post-export does not certify independence; independently verify sources and avoid choosing records after seeing the predictions. Compare against a pre-specified baseline on unseen cases. No probabilities or medical, legal, financial/transactional advice inferred.

## Reproducibility
New files: src/predictions/analysis/a84_priority.js, a84_retrospective.js, a84_new_pilot.js; tests/ASTRO_AGENT84_PRIORITY_TEST.js; tools/make_agent84_new_pilot.js; docs/validation/ASTRO_AGENT84_NEW_MARRIAGE_CASES.json, its SHA256 and ASTRO_AGENT84_NEW_MARRIAGE_RESULTS.json. Pilot source references and all 305 exact calendar day results are in the ZIP. Report fixture requires local birth inputs and bundled Swiss ephemeris. Existing panels and thresholds unchanged.
