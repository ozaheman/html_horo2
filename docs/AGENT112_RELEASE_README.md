# Agent112 · Marriage timing research (112.0.0)

Open **Predictions → Type an event · past & upcoming → marriage → Historical evidence and calibration → Agent112 · Marriage timing research**.

Fixed research example only. Input charts: Mumbai, A 1977-10-07 23:45 and B 1981-09-18 01:20. Recorded event 2010-11-18, afternoon. Sampled daily 15:00 IST from 1999-09-18 through 2026-12-29, Lahiri / mean nodes / Swiss. Traditional aspects by sign include occupancy; Jupiter 5/7/9, Saturn 3/7/10, Venus 7. Jaimini sign aspects and seven-karaka DK. D9 aspects exploratory. Each candidate must pass alternative NL/SL/SSL independently per native (minimum one MD core, cumulative H2/7/11), then the explicitly listed experimental groups; no claim of independently validated probability.

The six dates are 12 and 15–19 November 2010. Requiring an additional benefic SBC contact in both charts retains only 16 Nov, excluding the recorded 18 Nov. The SBC protection test refers to natal star/rashi and Janma Latta, not a full Muhurta classification (natal Tithi and spoken name checks are separate). Raw BAV uses ≥5 plus active Kakshya bindu for at least one relevant Jupiter, Venus or Saturn; low values remain visible. Strict double and extended double are not identical: the latter can contact a 7th lord, natal Venus or DK; nodes can occupy H7. The geometry filter requires Jupiter contact natal Venus, DK activation, seventh lord activation; D9 requires one Jupiter or Venus contact. Five grouped contacts are used for each chart: geometry, D9, slow-transit, BAV/Kakshya and positive SBC protection. These overlap and are not probabilities.

No default rule is changed. The two reused Agent111 comparison cases (Tony Blair and Jennifer Aniston; sources preserved in a111_case_registry.json) pass an alternate KP layer but miss the geometry gate. Nearby dates are unverified, not known event-free controls. The couple study was constructed after the date was known; candidate compression is not predictive accuracy. Exact SD timing is sensitive to birth time. No actual spoken name was supplied.

Audit:
- docs/agent112/study.json: compact report, exact data, 22 sensitivity results and compared cases.
- docs/agent112/daily_flags.csv: all 9,965 sampled dates; flags not probabilities.
- tools/agent112_marriage_scan.js and tools/agent112_marriage_sensitivity.js: reproduce using bundled WebAssembly and Node; outputs default to docs/agent112/recomputed (or A112_OUTPUT). Run with TZ=UTC.
- tests/ASTRO_AGENT112_MARRIAGE_TEST.js: integrity, funnel and UI checks.

Validation: Agent112 data/UI integrity checks passed. Agent111 calibration tested using the prior report fixture with recalculated annual returns (1,568 production/weight parity checks); Agent103 and Agent104 UI mock regression tests passed for both profiles. The existing archive is preserved. No full browser interaction test was performed.
