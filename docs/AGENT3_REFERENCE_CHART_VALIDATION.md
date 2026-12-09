# Agent 3 — Reference Chart Validation

## Scope

This phase checks the project's embedded reference-chart fixture and the startup birth-profile consistency. It does not add astrological interpretation rules.

## Defect corrected

The initial `window.BIRTH` object used `new Date(1950, 9, 17, 11, 00, 0)`. JavaScript months are zero-based, so this represented 17 October 1950. The visible form and profile label identify 17 September 1950. The month index is corrected from `9` to `8`; the default profile now agrees with the visible form. The stale comment describing a 1977 Bombay chart as the active birth-data profile was also clarified.

## Reference fixture

`main.js` embeds a D1 dataset attributed in its source comment to Parashara Light 7.0.1 for 7 October 1977 at 23:45 IST, Bombay Santa Cruz. The new test extracts that dataset and checks the 22nd Drekkana, 64th Navamsa from Moon, 64th Navamsa from Ascendant, and 64th Navamsa results for all listed bodies against independent test-oracle formulas.

## Test

Run from the project root:

```bash
node tests/agent3_reference_chart_validation.js
```

The test also checks that the initial `BIRTH` date, visible form date, time and UTC offset agree.

## Limits / handoff

- The embedded D1 fixture is project data with a source attribution; this test does not independently verify its planetary longitudes against Swiss Ephemeris or the original Parashara Light report.
- No separate real saved user charts were included in the ZIP.
- Timezone/DST conversion, ayanamsa selection, and ephemeris accuracy still require external reference-chart inputs with known location, local civil time, timezone rules, and independently verified sidereal longitudes.
- No death, lifespan, timing, or health prediction rules were added or validated.
