# Vedic Jyotish Engine · Agent101 · v101.0.0
Release date: 2026-12-28 (Dubai). Incremental update; existing calculations and source libraries retained.

## How to open
1. Extract this ZIP to a folder. Run the existing `python serve_offline.py` launcher from that folder and open the displayed local URL (see previous offline instructions).
2. Verify birthplace, birth date/time, UTC offset, sidereal convention and ephemeris. Click **HELP / SEARCH** before or after calculating a chart.
3. Choose **PREDICTIONS → Report centre**. Select the profile. Open **Help & feature finder** to search 101 feature descriptions, including all 50 report sections, full calculator controls and source modes.
4. Each report has a collapsible **How to use this tab · what the result means** guide. Use the report search to find a feature by method, event or keyword. Use the guide's **Open analysis** button to go directly to a report.
5. Open **Ashtakavarga · integrated event calendar**. Select event, rule mode and dates. Choose daily or 6-hour samples. Scan, inspect exact KP intervals and point-by-point evidence, filter results, export observations CSV or print the selected report.
6. See `docs/AGENT101_USER_GUIDE.md` for the complete offline guide. Previous Ashtakavarga source/method details: `docs/AGENT100_ASHTAKAVARGA_REVIEW_GUIDE.md` and `docs/AGENT100_RELEASE_README.md`.

## Version and limitations
- 50 report sections; 101 guide entries; 23 divisional charts; 48 timed event routes and 24 legal/sensitive records-only routes retained. No new scoring coefficients or KP gate modifications.
- Calendar supports up to 91 days at daily samples, or 14 days at 6-hour samples. Times explicitly use Dubai GST (UTC+4). End date is exclusive. The standalone is prepared data only (91 midnight samples from 2026-12-27 through 2027-03-27); SBC is only shown at exact synchronized observations. The complete app can calculate further samples via its configured ephemeris. Live SBC is optional because it is heavier.
- The exact mathematical MD/AD/PD/SD timeline and sampled astronomical contacts are separate. Kaksha/sign-change brackets only compare adjacent available samples; intermediate changes can be missed. No precise ingress claim is made.
- Existing Agent100 historical convenience pilot retained, not independently validated. BAV points and rule matches are not probabilities or guarantees. Do not use astrology for medical, legal, safety or financial decisions.
- Unit, regression and simulated control tests were run against the preserved Agent100 natal/ephemeris fixture. No new natal recomputation required for this UI/calendar release; original data is unchanged. No interactive Chromium renderer available in the execution environment.
