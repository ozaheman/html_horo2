# Agent65 — Karakamsha, slow-planet and divisional transit evidence

## Changes
- Separate seven- and eight-karaka conventions (including reversed Rahu degree), AK's D9 sign, twelve Karakamsha houses with sign lords, occupants and Jaimini sign aspects; D1 projection and D9 reference are separately labeled.
- D1 Jupiter 5/7/9 and Saturn 3/7/10 aspect houses plus occupation, independently from natal Lagna, Moon and projected Karakamsha; mean node occupation only. D1 double transit means both touch at least one identical event-core house.
- All 23 existing Agent56 varga constructions, including higher-order charts, use their existing versioned formula. Transiting longitudes are transformed with that same formula and compared to fixed natal varga Lagna; D1 transit projected onto varga Lagna is displayed separately. No transplanted Graha drishti in the varga filter. All nine planets displayed. Optional fast/Moon layer is display-only, added after frozen evaluation; its predictive value is untested.
- Event-linked divisional charts and house cores use the pre-existing event catalog; e.g. property D4/D16, marriage D9 (plus D7 in older route), career D10/D5, education D24. Candidate windows require sampled links, not confirmed occurrences. Negative/no link is not a forecast that an event will not occur.
- Private offline native/partner HTML carries 1,107 distinct daily Dubai noon transit snapshots beginning 21 Dec 2026 ending 31 Dec 2029. Existing Agent64 timeline retained. Eleven birth-clock scenarios at 0, ±1/2/5/10/15 min. Daily grouping does not establish exact event or ingress times. Live scan capped at 366 days and yields to UI every 25 sample dates; offline preview can scan its full precomputed range.
- No personal birth information or forecast fixture is included in the distributable application ZIP.

## Historical validation
A frozen exploratory screen was evaluated on three names absent from the 135-person earlier archive: Tom Hanks and Jodie Foster (every individual acting nomination through 2024; four wins and seven scoped non-wins), and John Nash (one precise prize announcement). Birth-time data AA according to Astro-Databank, not directly inspected civil records. Academy records are official; Nobel announcement is sourced to the reproduced Swedish Academy release. The new subjects were publicly known to the analyst, not blinded. No performance tuning.
- Always and never baseline balanced match 50% for Academy award opportunities.
- Ketu from Moon: 3/4 wins, 7/7 non-wins (87.5% balanced match); Rahu from Moon 2/4 and 7/7 (75%); Saturn from Moon 3/4 and 5/7 (73.2%); Jupiter/Saturn overlap from Moon 2/4 and 6/7 (67.9%). These results are exploratory on only two persons and are not deployable rankings.
- D9 Karakamsha AD 2/4 wins and 5/7 non-wins (60.7%); D1 projection 1/4 and 4/7 (41.1%). Varga-any slow links 4/4 wins, 1/7 non-wins (57.1%); two slow benefic/malefic traditional indicators both occupying core varga houses 1/4 wins, 7/7 non-wins (62.5%); this is not same-house double transit in the divisional chart.
- KP broad, strict and all three new CSL/AD SL/SSL alternatives missed all 4 wins with all 7 correct non-wins; balanced 50%. This does not establish that the KP method is predictive.
- Archive comparisons separately cover exact-route marriage, property, business, career, education and recognition, with per-method hit, false positive, abstention and coverage. Most of these have no trustworthy negative controls, hence no balanced match/rank. The new cohort does not validate these non-award events.
- No claimed event probabilities, exact dates, causal support or rule promotion. Use a prospective, preregistered, independent larger cohort with opportunity-specific controls, comparable resolution, cluster-aware uncertainty and baseline comparison before changing weights.
- An astronomical calculation match is not an event-prediction accuracy measure. Classical Jyotish interpretations presented as research hypotheses, not demonstrated causal predictions.

## Files
- src/predictions/analysis/a65_varga_transits.js
- src/predictions/ui/a65_varga_transit_ui.js
- src/predictions/analysis/a65_validation_summary.js
- docs/validation/ASTRO_AGENT65_NEW_CASES.json, ASTRO_AGENT65_RESULTS.json
- tools/make_agent65_transits.js, tools/make_agent65_preview.js
- tests/ASTRO_AGENT65_VARGA_TRANSIT_TEST.js
- Focused Node tests and full Swiss runner passed. Interactive browser attempt could not start because chromium executable was missing; browser end-to-end status not verified.
