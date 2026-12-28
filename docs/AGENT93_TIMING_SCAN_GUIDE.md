# Agent93 — SBC-assisted event timing refinement

## Open and use
Extract the lean ZIP into a new folder; run `python serve_offline.py` from the extracted folder and open the printed localhost URL. Select the Swiss Ephemeris, calculate a horoscope and open Predictions → Report Centre → KP + SBC · event timing scan. The standalone HTML already contains the two user-supplied profiles with prepared sample observations. It does not support live recalculation.

1. Select a KP pathway (Agent89 strict formula, Agent82 full route, or explicitly exploratory Agent82 cusp anchor). They are different rules; the application never substitutes one for another.
2. Select all timed activities or an individual activity, date range (max 366 days, truncated to the birth tree if necessary), and AD, PD or SD resolution.
3. In the full app set the observation spacing (3, 6, 12, 24 or 48 hours), then Find candidate periods. The scan first evaluates cumulative natal and Dasha gates, then samples only candidate cells. At AD or PD resolution the display retains PD boundaries because SBC activation includes PD. At SD resolution it retains exact original SD fractions.
4. Filter the chronological rows by SBC state, or observed changes. Open Inspect sample to see the exact first observation's birth-anchor Vedha, planetary nature/direction, mapped houses, D1/divisional transits, BNN, Jaimini/Karakamsha, annual Mudda and Ashtakavarga. Source formulas without an A82 route use per-cusp symbolic mapping; they do not acquire a new natal gate.
5. In the live app, narrow an observed transition bracket with additional exact observations to 15 minutes or stop if evidence is incomplete. The bracket contains an observed state difference, not necessarily the first or only underlying transition.
6. Export all sampled rows as CSV or print the selected report.

## Interpretation
- Green: supportive active mapped Vedha at observed times; red: challenging; amber: mixed or incomplete; gray: no active contact / not sampled. SBC never changes the KP gate or establishes a future event. The 'anchor' pathway is exploratory even when SBC is supportive.
- A 'sampled span' groups consecutive observed states only within the same KP cell. It is NOT a continuously favorable interval. No nearest-date substitution, interpolation, probability or prediction-accuracy claim.
- Exact KP boundaries are mathematical Dasha boundaries. Transit observations use the configured ephemeris and existing Rau birth-anchor SBC convention, including active MD/AD/PD (not SD). Context families are separate and may reuse the same planets/houses. They are not independent votes.
- Full app search is capped at 512 unique timestamps to preserve responsiveness; reduce search range, select individual activities or increase spacing if requested. The standalone includes 151 additional native and 109 additional partner exact observations plus prior A83 points, 173 and 117 distinct observations respectively over the original 90-day preparation range. Standalone searches use prepared timestamps only, regardless of the chosen live-spacing setting. Missing points are not treated as neutral or favorable.
- Legal, medical and financial choices and personal outcomes cannot be established using this tool.

## Verification
Both actual Swiss birth charts, 90-day prepared range, all three pathways and all three timing resolutions were tested. Agent93 checks exact KP gate parity, sample/cell boundaries, state and changed-state parity, CSV integrity, unobserved-date abstention, sample cap, mock UI and live Swiss refinement. The strict Agent89 native chart yields zero complete formula matches; the alternate routes remain explicit. A live browser screenshot/play-through is not verified; this is code and calculation testing. The package retains all runtime code, WASM, sources and guidance; removed development history/exports remain in earlier archives.
