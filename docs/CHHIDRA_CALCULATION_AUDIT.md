
## Agent 3 — reference-chart and startup-input audit

- Added `tests/agent3_reference_chart_validation.js`, which uses the embedded D1 dataset attributed to Parashara Light 7.0.1 (7 Oct 1977, 23:45 IST) and independently checks the D3/D9-derived 22nd Drekkana and 64th Navamsa results.
- Corrected the default birth profile month index so the initial `BIRTH` object represents 17 Sep 1950, matching the visible birth form. The previous month index represented 17 Oct 1950.
- Clarified the stale source comment that had described the separate 1977 PDF fixture as the active birth-data profile.
- The visible `fTz` timezone-name field is not read by the calculation or saved in profile exports; calculations use the manually entered numeric UTC offset. Therefore automatic timezone/DST resolution is not implemented and must not be assumed.
- The embedded reference dataset has not been independently rechecked against the original Parashara Light PDF or a Swiss Ephemeris reference. User-provided real saved charts are still needed for external validation.
