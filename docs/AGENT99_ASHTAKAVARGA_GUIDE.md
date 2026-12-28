# Agent99 — Individual Ashtakavarga and transit bindus

## Start here
- Open **Agent99_Ashtakavarga_Transit_Dashboard.html** directly. Its default view is now the Ashtakavarga transit report. Use the Profile selector to change between the existing Native and Partner charts.
- For the full calculator, extract the ZIP and run its existing offline server (`python serve_offline.py`); open Predictions → Report Center.
- Look under Methods & evidence for **Ashtakavarga · individual BAV & SAV** and **Ashtakavarga · all planet transit points**. The Gochar report and unified dashboard provide shortcuts.
- The full calculator has 47 report sections, 23 divisional charts, 48 timed and 24 record-only event routes. Previous modules and event-gate definitions remain intact.

## Individual planet report
The matrix contains 12 signs, seven classical BAV target planets, a raw SAV row, and separate Rahu/Ketu rows. The Graha selector shows a particular planet's 12-sign bar chart, natal occupied sign, transiting sign, bindus, house, SAV, kaksha lord, and expandable Prastara (eight natal contributors). The outline marks the selected time's transit sign. A full print report includes all seven individualized tables; printing the displayed analysis prints the currently selected graha and any generated daily table.

Raw planet totals: Sun 48, Moon 49, Mars 39, Mercury 54, Jupiter 56, Venus 52, Saturn 39. The 12 raw SAV signs sum to 337. The Ascendant contributes to each BAV but is not an eighth target in classical SAV. Rahu and Ketu do not have independent BAVs in this convention. Their SAV, sign, natal house and kaksha are available. An optional non-classical Mars-table proxy is explicitly labeled and excluded from SAV. Proxy values are not included in the delivered CSVs.

## Transit lookup
For planetary sidereal longitude L:
1. Find the transit sign floor(normalize(L)/30).
2. Look up that sign in the planet's natal D1 raw BAV array (0–8).
3. Separately show natal SAV for the same sign (0–56), whole-sign house counted from the natal ascendant, degree in the sign and retrograde flag.
4. Identify the 3°45′ kaksha (Saturn, Jupiter, Mars, Sun, Venus, Mercury, Moon, Ascendant) and show whether its natal contributor supplied one of the sign's bindus.

The raw BAV is not re-cast for the moment of transit; it is a lookup from the birth chart. SAV is never added to BAV. Kaksha's 0/1 is a flag within the BAV contributor set, not an extra point. High, typical and low colors compare against the planet's own mean using the prior engine's BAV classification thresholds; SAV colors compare to 337/12. They are not event-success categories or probabilities.

### Exact instants and daily sampling
- Full application: choose an exact date/time in GST (UTC+4), then Lookup points; Current time uses the configured sidereal ephemeris. Generate a 1–91 day daily table at midnight GST on demand; no extra daily series is calculated on initial report loading. The calculator retains its existing Swiss ephemeris and ayanamsa settings.
- Standalone: choose an exact packaged observation from the dropdown, including daily midnights 2026-12-27 to 2027-03-27 inclusive. The selected report reference remains 2026-12-27 00:00 GST. Select 2026-12-28 00:00 GST for the dated example below. The standalone cannot calculate additional instants; unprepared times are marked unavailable, never approximated by adjacent samples. The daily series is discrete, not a continuous transit boundary analysis.
- Generate daily points then Export daily CSV. The packaged CSV includes both profiles and each of the nine planets (1,638 data rows); the natal CSV includes 216 sign/planet rows including the two node rows with BAV blank.

### Example — 2026-12-28 00:00 GST
| Planet | Transit sign | Native BAV | Native SAV | Partner BAV | Partner SAV |
|---|---|---:|---:|---:|---:|
| Sun | Sagittarius | 3 | 25 | 2 | 20 |
| Moon | Leo | 2 | 22 | 4 | 28 |
| Mars | Leo | 2 | 22 | 4 | 28 |
| Mercury | Sagittarius | 3 | 25 | 2 | 20 |
| Jupiter | Leo | 2 | 22 | 4 | 28 |
| Venus | Libra | 6 | 21 | 2 | 17 |
| Saturn | Pisces | 3 | 30 | 3 | 25 |
| Rahu | Capricorn | — | 27 | — | 27 |
| Ketu | Cancer | — | 29 | — | 39 |

## Integration and verification
Agent99 adds a focused view of the same unreduced natal evidence used by the existing event-result engine, rather than modifying or replacing the previous event rules. It is not a new weighted timing/accuracy model. Agent98's six-case stage audit (five firmly dated, one conflicted) and missed-event results are retained independently; no new historical accuracy or causal inference is claimed.

Verified using two computed chart fixtures: 168 natal BAV cells reconstructed independently from the eight contributors and existing offsets; exact parity with the prior stored natal BAV/SAV; all seven fixed target totals and 337 SAV; 91 dates × 9 grahas × 2 profiles = 1,638 transit rows; node proxy isolation; zero bindu handling; exact lookup, 3°45′ kaksha boundary, range handling, CSV output and simulated controls. Sixteen earlier report, prediction, event, legal separation and timing regression scripts passed. All 71 embedded dashboard scripts parsed. The real-browser visual end-to-end check could not be run because the installed Chromium launcher points to a missing executable. This is software verification, not scientific validation of Jyotish.

Do not use these traditional counts to make medical, legal, financial, or other high-stakes decisions. No empirical event probabilities are implied.
