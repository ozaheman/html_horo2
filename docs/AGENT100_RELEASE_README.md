# Agent100 — Ashtakavarga: detailed Phaladesh, Pinda and event evidence
**Source reviewed:** user-supplied `ashtakavarga-analysis-and-transit-guide.md`. This document summarizes the implemented interpretation and records source choices; it is not an authenticated Sanskrit edition, scientific validation or medical, legal or financial prediction.

## Open the updated report
- Standalone: open `Agent100_Ashtakavarga_Phaladesh_Dashboard.html`; it opens the new detailed section. Select Native or Partner.
- Full application: extract the release ZIP, run the existing offline server (`python serve_offline.py`), open Predictions → Report Center → **Ashtakavarga · Phaladesh, Pinda & timing**. The raw BAV/SAV and transit reports remain available and link to the new panel. The Gochar report also links to it.
- Select an exact date/time (Dubai GST, UTC+4), a prepared observation, an individual graha and a timed event. Choose full KP cascade or the separately labeled exploratory anchor pathway. Generate 1–91 daily observations and export them.
- 48 report sections, 23 divisional charts, 48 timed routes, 24 record-only routes; the preceding modules are retained. On-demand temporal scan avoids extra initial-load ephemeris work. The standalone has 91 midnight observations from 2026-12-27 through 2027-03-27. It does not calculate new instants, and another date/time is explicitly unavailable if not prepared. In the full app, exact point lookup uses the configured ephemeris.

## Reviewed source and implementation
| Guide content | Implementation |
|---|---|
| §1 Eightfold contributor framework and Kaksha | Existing natal D1 complete seven-target, eight-contributor framework; individual 96 slots; exact 3°45′ boundary; qualified giver analysis from existing dignity/combustion. |
| §2 Raw BAV / SAV | Preserved 48,49,39,54,56,52,39 totals and 337. Separate, optional display of the guide's Rahu 43/44 arrays; separate from Agent99 Mars proxy. |
| §3 Prastara and reductions | Full sign-by-sign raw, complement, net, Trikona, Ekadhipatya; sign and graha multipliers; Rasi Pinda, Graha Pinda and total Sodhya Pinda; reduction logs; separate SAV Mandala arithmetic. |
| §4 Transit and timing | Exact BAV / natal and Moon houses / SAV / degree / dignity / Kaksha contributor and natal qualification; peak degree zones; H3/6/10/11 + dignity check; conditional benefic filter; guide Gantavya lead periods compared with observed next sign changes; Sun ingress and daily totals; natal Sun four-sign diurnal blocks. |
| §4.3 Pinda-sensitive signs and Nakshatras | 13 non-diagnostic life-area mappings; raw target points multiplied by Pinda; modulo 12 and 27; trines and exact observation contacts; no inference that a contact causes an event. |
| §5 Result analysis | All 12 natal houses, individual 7-planet BAVs, owner, location and SAV. Planet-specific themes, exact Sun point distinctions where unambiguous, Mercury speech and special dignity qualifier, Saturn high-point responsibility theme. Jupiter's mixed raw/net wording is not converted to a spurious numeric prediction. |
| §6 Dasha and event context | Lagna lord, MD, AD, PD, SD, Jupiter, Saturn; focal house lord's current BAV; natal core SAV; MD sign/trines; Jupiter/Saturn occupation/aspects; original KP cumulative gates; same-instant SBC when available. Two explicit guide screens (ceremonies and vehicles); life-age sums only as symbolic markers. |
| Health, longevity, death, fetal sex, child counts, specific medical or legal results | Not converted to personal forecasts. Family/caregiving and responsibilities can appear as symbolic life topics, not predictions of medical events, death or childbirth. |

## Terminology and ambiguities resolved
- **Positive points** equal the application's bindus and the guide's rekhas. For raw BAV x from 0 to 8: complement = 8−x, net = 2x−8, positive units = 2.5x, total units = 20, positive slot fraction = x/8. For x=1 the net is −6, not −8. Percentages refer to slots, not event probability.
- Guide interpretation bands: 0–3 lower, 4 balanced, 5–8 higher. Existing Agent99 own-mean classification is not modified. SAV guide bands: below 25 lower, 25–29 medium, 30+ higher. None is a promise of a good or bad outcome.
- D1 natal signs used as supplied, not cusp relocation or divisional charts. Standard SAV excludes separate Lagna and node targets. The source describes Lagna BAV total 49 but does not supply a complete Lagna target offset table. The 386/429 extended aggregate is therefore not fabricated. 386+44=430, not 429. Rahu 43 is calculated using the explicit lists in §2.2; 44 adds the 7th from Mars as given. The Moon alternate wording is not independently verified. No separate Ketu table provided.
- Pinda reduction uses natal occupancy of seven classical grahas only; Lagna and nodes excluded. The previous engine's Trikona and Ekadhipatya reduction rules are preserved. Trikona subtracts minimum when all nonzero, with special zero/equal cases; Ekadhipatya operates on the five dual-lord pairs. No change to raw BAV/SAV.
- Rasi Pinda = sum of reduced sign points × [7,10,8,4,10,5,7,8,9,5,11,12]. Graha Pinda = sum of reduced points in the seven occupied planet signs × [5,5,8,5,10,7,5] in Sun–Saturn order. A shared occupied sign is counted per graha with its multiplier. Sodhya Pinda = both totals.
- The guide does not resolve all raw/reduced point conventions for every Pinda formula. We use the karaka's raw positive BAV at the target sign, with zero remainder taken as Pisces/Revati. The 13 mappings include father figures, mother/home, property, siblings, friends, speech, resources, children/caregiving, income topic, comforts, vehicles, partnership, and responsibilities. Only contacts are shown. Transiting Ascendant is not calculated for these triggers.
- Kaksha qualification uses natal compound friendship, debility and app's fixed longitude combustion orbs. If the giver is restricted, a raw point stays present but qualification is false. This is a chosen screening convention; not a universal classical verdict.
- Guide's benefic sign/house filter is shown separately for naturally/conditionally supportive planets with ≥5 raw points, using the existing app's nature (waxing Moon, Mercury associations) and compound dignity. It does not subtract raw counts.
- Life-age markers sum inclusive zodiac arcs Lagna → graha and graha → Lagna, then add both. Both endpoints counted on each arc; a same-sign arc contains just that sign. Four-sign blocks remain raw. These are age-number themes, not dated event or mortality predictions.
- Guide transit durations are approximate; Gantavya compares lead days to actual observed next-sign transition brackets, not assumed mean speeds. 30-day months are used for the lead periods. Choose a range including earlier/later dates. Daily snapshots can miss short sign changes or reversals. The full app refines an observed bracket by bisection to ≤1 minute when exact provider positions are available. Standalone remains bracket-only. The <25 monthly BAV rule is displayed only for a refined solar ingress bracket endpoint, not an arbitrary day's BAV. Daily SAV sum counts each planet's occupied sign separately; no unprovided daily threshold. Sun's three four-sign blocks are diurnal symbolism, not sunrise-based time divisions.

## Actual calculated natal comparison
Both profiles have raw SAV total **337**, preserving Agent99.

| Graha | Native Sodhya Pinda | Partner Sodhya Pinda |
|---|---:|---:|
| Sun | 156 | 179 |
| Moon | 93 | 150 |
| Mars | 199 | 154 |
| Mercury | 170 | 162 |
| Jupiter | 248 | 96 |
| Venus | 92 | 184 |
| Saturn | 167 | 203 |

| Guide SAV relationship | Native | Partner |
|---|---:|---:|
| H1 | 34 | 34 |
| H2 | 29 | 39 |
| H4 | 27 | 27 |
| H7 | 25 | 20 |
| H9 | 24 | 33 |
| H10 | 30 | 25 |
| H11 | 39 | 32 |
| H12 | 29 | 28 |
| H1+2+4+9+10+11 | 183 | 190 |
| H1+9+11 vs H6+8+12 | 97 vs 86 | 99 vs 82 |

Both meet the supplied six-house numerical >175 convention. The native H10≥H9, H11>H10 and H11>H12 conditions hold; the partner H10≥H9 does not, but H11>H10 and H11>H12 do. These are symbolic house comparisons, not estimates or guarantees of actual wealth.

### Example Pinda calculation: property/home symbol
Native Mars Pinda 199; 4th from natal Mars has 2 raw positive points. Product 398. 398 mod 12 = 2 → Taurus; sign trines Virgo and Capricorn. 398 mod 27 = 20 → Purva Ashadha; Nakshatra trines Bharani and Purva Phalguni. The partner gives 154×1=154 → Capricorn with Taurus/Virgo, and Mula with Ashwini/Magha. These are contact targets and not property transaction dates.

## Event evidence at exact selected point
For each timed route the report shows original natal, MD, AD, PD and SD gates, the whole-sign focal house ruler, its BAV, qualified Kaksha, core-house SAV, three key giver roles (deduplicated), MD sign/trines, and slow-planet contacts. Same-point SBC uses the existing Agent83 engine; unavailable points stay unavailable. This is a side-by-side cross-check, **not a new prediction score and not a change to existing event gates**. At 2026-12-28 00:00 GST both profiles have seven-planet BAV sum 21 (a daily lookup, not solar ingress). The native's Moon MD/AD have transit 2/8; Venus SD has 6/8. Partner Rahu MD lacks standard classical BAV; Venus AD 2/8. In the guide's marriage ceremony screen (Sun, Moon and Jupiter each >5), neither profile meets that isolated condition; this is not a marriage recommendation.

## Historical comparison: reused Agent98 pilot
Four people, 93 civil-day midpoint observations including disputed/alternate rows; five firm documented dates and seventy adjacent unverified dates form the primary comparison. Focal whole-sign house lord's raw BAV ≥5 and qualified Kaksha were fixed as a descriptive screen. Reused birth details, dates, zones and source URLs from the Agent98 audit; no new independent case research. Exact civil-day midpoint is not necessarily actual event time. Nearby dates are not confirmed negatives, and three dates refer to the same person.

| Cohort | Dates | Raw ≥5 | Raw ≥5 + qualified Kaksha | KP full/anchor at midpoint | KP + AV |
|---|---:|---:|---:|---:|---:|
| Firm dates | 5 | 4 | 2 | 0/0 | 0/0 |
| Nearby unverified dates | 70 | 53 | 13 | 0/0 | 0/0 |

The contextual BAV signal is common on adjacent dates. Combining with the unchanged KP gate did not recover the five missed events. This is descriptive and not evidence of improved accuracy. Agent98's full-day stage results and date/birthplace alternatives are retained.

## Exports and verification
- Pinda and detailed results CSV: 168 native/partner graha-sign rows, raw/net/units, reductions, multipliers, Pinda, contributors and result context.
- Event cross-check CSV: 17,472 daily route/mode rows (91 days × 48 timed routes × 2 profiles × 2 KP modes). No record-only outcomes. CSV displays daily sampled gates and context; no interpolation or prediction probability.
- Historical audit CSV: 93 day/variant rows with original source, timestamps, focal lord BAV, qualification, original KP tests, core SAV and aggregate point context.
- Production fixtures: both Swiss-calculated profiles, no report calculation errors; checked 168 reductions, 14 Pindas, 26 sensitive target calculations, 1,638 exact transit rows, 17,472 unchanged KP gate comparisons, Rahu variants, daily observation brackets, CSV and simulated UI controls. Eighteen regression suites passed (Agents68,78,83–86,89–100 as selected). All 75 embedded scripts parsed. Chromium launcher exists but executable is missing; real browser E2E/visual testing remains pending.
- The supplied source is retained unchanged in the release's reference folder, so the new calculation choices and omissions are independently reviewable. Neither historical evidence nor these mathematical consistency checks validate astrological predictive accuracy.
