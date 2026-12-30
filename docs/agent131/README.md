# Agent131 — Ashtakavarga v5 analysis and frozen historical pilot
30 December 2026 | Jyotish Engine v131.0.0

## How to use
1. Open `index.html` via the bundled local server (`python serve_offline.py`), select the native/partner and generate Predictions.
2. Open **Ashtakavarga · Phaladesh, Pinda & timing**. Select an exact GST date/time and click Analyze selected time; an exact prepared or live ephemeris observation is required. No substitute transit date is assumed.
3. Select an event for direct point evidence: relevant house SAV, D1 lord, karaka BAV and bindu donor. The separate existing KP and SBC gate reports remain available.
4. Open the color-coded v5 sections: 12-house analysis, all seven planet Phaladesh, static strength, Dasha, directions, Gochar Vedha, Sade Sati, Shodhana and the audit.
5. Print the report or generate the existing daily series / CSV. Equal 12/8 parts are displayed separately from actual Vimshottari periods. Compare actual MD start only when computable; birth-clipped periods are marked.

Green = larger count (BAV ≥5 or SAV ≥30), amber = midpoint BAV 4 or medium SAV 25–29, red = lower points, gray = unavailable. A classical rule's color denotes **condition met or unmet**, not a real-life outcome. H6/H8/H12 support is contextual. Evidence counts are not probabilities.

## Supplied guide coverage
| v5 section | Implementation status |
|---|---|
| 1, 2.1–2.3 | Canonical BAV seven fixed totals, 337 SAV unchanged; verified all 56 donor rows against guide. Lagna 49 and separate 386; absent slots 56−SAV; existing net 2b−8 and fractions. Rahu 43/44 table already in Agent100, guide Rahu→Saturn/Ketu→Mars proxy newly displayed independently. |
| 2.4 | Isolated V5 Trikona keeps a nonzero remainder when other two are zero; legacy clears that trine. Both use the same seven dual-lord reduction cases. Rashi/Graha totals shown side by side. Mandala positive/absent-slot SAV Pinda is explicitly exploratory. |
| 3.1–3.5 | Expanded SAV bands, H11 vs H10/H12/H2/H6/H1; four natal and active MD/AD 11th references; largest adjacent differences; three sign phases, angular phases, direction groupings; natal BAV, D9 Vargottama, dignity, combustion, drishti, donor and house lord. SAV Pinda products and remainder/trines displayed as mathematical markers only. No ages claimed as future events. |
| 4.1–4.10 | Distinct 63 symbolic point-level interpretations, 10 karaka reference signs including corrected third from Mars, selected compound natal formation checks. Complex recipes with uncertain modifiers and personal illness, child count/sex, longevity or death claims not asserted. |
| 5 | Longevity / death forecasting is not implemented; textual archive remains a reference. |
| 6.1 | Natal MD BAV, exact original commencement only if available, node proxy separation, AD ownership in MD BAV (all >5 / all <4 / mixed), full mathematical 12/8 subdivisions. Separate MD/AD/PD/SD natal BAVs. |
| 6.2 | Seven-planet Moon-based Vedha table, obstruction partners and exceptions; Venus H12 alternative textual discrepancy noted. Separate from SBC Vedha. Partial observations remain unknown. |
| 6.3 | Existing Agent100 Gantavya observation brackets, 10° bands and ingress sums retained; do not apply ingress thresholds to arbitrary snapshots. No remedy guarantees. |
| 6.4 | 4+ bindu donors criterion, natal and transit Kaksha, donor natal sign/house, special aspects and friendship. |
| 6.5 | Three Sade Sati phase SAV/BAV values and active phase. |
| 7–8 | Life-area house/karaka BAV, related varga context, formation checks and date-specific point evidence; no synthetic SAV across divisional charts. Existing detailed KP/BNN/SBC, varga and timing tools remain separate. Reference-only unsupported/sensitive outcomes and ambiguous compound rules are excluded from automated personal prediction. |

The source is user-supplied `ashtakavarga-vedic-astrology-principles-v5.md`, not an independently authenticated textual edition. The implementation is a research interpretation, not a scientifically validated method. No change to production event rules, weights, calibrated probabilities, original BAV grids, or record-only guard.

## Historical comparison
This pilot uses three *new-to-project* AA-rated chart profiles (source grades as reported by Astro-Databank or Astro-Seek): Jessica Alba, Gwyneth Paltrow, William, Prince of Wales. The royal family has overlap with the earlier development corpus by family; treat as a cluster, not wholly independent from earlier research. Historic dates and event definitions are from separate public sources. Signed wedding/launch dates and operational first shift are distinguished; month-only property has no exact rank; childbirth is record-only. Source links and frozen rules are in `frozen_cases.json`; raw rows in `study.json`.

**Policy:** Freeze source, event subtype, compared method, local date precision and observation grid before evaluating. Exact-day records: local noon ±30 days; month-only property: every local noon in month, no chosen best date counted as success. Existing production rules unchanged. Primary AV screen fixed in advance: one specified classical karaka BAV >=5, independent of BNN; secondary AV+Kaksha requires both >=5 and donating Kaksha. KP cumulative SL at SD (MD touch >=1 core), BNN, BNN+BAV, double-transit Gochar, divisional existing Agent127 flags. Childbirth is historical record only: no score, rank or forecast. Specific named first ceremony/launch/operational shift controls are only negative for that one event instance, not an entire category or general false-positive rate. Nearby dates otherwise unverified. No tuned weights.

### Exact event-day screen matches / known observations
| Event | n | KP cumulative SL | BNN | AV standalone | AV + Kaksha | BNN + AV | Gochar double | Divisional transit |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Marriage | 3 | 1/3 | 2/3 | 1/3 | 1/3 | 1/3 | 1/3 | 3/3 |
| Property | 0 | — | — | — | — | — | — | — |
| Vehicle | 0 | — | — | — | — | — | — | — |
| Career | 1 | 0/1 | 0/1 | 0/1 | 0/1 | 0/1 | 0/1 | 1/1 |
| Business | 1 | 1/1 | 1/1 | 1/1 | 1/1 | 1/1 | 0/1 | 1/1 |
| Childbirth | 0 | — | — | — | — | — | — | — |

### Specific-instance negative-control matches and nearby exposure

**Specific launch / first-shift pre-event instance controls**

| Category | KP cumulative SL | BNN | AV standalone | AV + Kaksha | BNN + AV | Gochar double | Divisional transit |
|---|---:|---:|---:|---:|---:|---:|---:|
| Career | 0/30 | 0/30 | 0/30 | 0/30 | 0/30 | 0/30 | 30/30 |
| Business | 30/30 | 30/30 | 13/30 | 10/30 | 30/30 | 0/30 | 30/30 |

**Adjacent comparison dates (unknown event status)**

| Category | KP cumulative SL | BNN | AV standalone | AV + Kaksha | BNN + AV | Gochar double | Divisional transit |
|---|---:|---:|---:|---:|---:|---:|---:|
| Marriage | 60/180 | 120/180 | 50/180 | 34/180 | 60/180 | 71/180 | 180/180 |
| Career | 0/30 | 0/30 | 0/30 | 0/30 | 0/30 | 0/30 | 17/30 |
| Business | 17/30 | 30/30 | 13/30 | 7/30 | 30/30 | 0/30 | 30/30 |

**Property month only (no exact day)**

| Category | KP cumulative SL | BNN | AV standalone | AV + Kaksha | BNN + AV | Gochar double | Divisional transit |
|---|---:|---:|---:|---:|---:|---:|---:|
| Property | 0/31 | 6/31 | 19/31 | 9/31 | 0/31 | 0/31 | 31/31 |


The extra Kaksha requirement retained the same two AV-matching exact events among five observed, while reducing narrow named-instance exposure from 13/60 to 10/60. This is exploratory and only two dated named-instance controls were collected; it is not evidence of a general false-positive rate or predictive improvement. Divisional transit met 5/5 actual observation days but 60/60 instance controls and 227/240 other nearby dates (and all 31 month days). Always-positive baseline would match 5/5 event dates and all comparison dates; the varga flags do little to narrow the sampled dates. A broad screen is not an exact timer. The sample is too small, clustered and partially time-imprecise to estimate independent weights or calibrated probabilities. No vehicle evidence with sufficient precision was obtained. Additional independently sourced cases plus true event-category non-event records are still required.
 
### Source records
| Profile | Event | Date | Precision | Event source | Birth source |
|---|---|---|---|---|---|
| Jessica Alba | Courthouse wedding to Cash Warren | 2008-05-19 | day | [Event](https://people.com/movies/jessica-alba-cash-warren-relationship-timeline/) | [Birth](https://www.astro-seek.com/birth-chart/jessica-alba-horoscope) |
| Jessica Alba | Public launch of The Honest Company service | 2012-01-17 | day | [Event](https://www.prnewswire.com/news-releases/jessica-alba-and-the-honest-company-set-out-to-change-the-worldone-diaper-at-a-time-137508903.html) | [Birth](https://www.astro-seek.com/birth-chart/jessica-alba-horoscope) |
| Gwyneth Paltrow | Wedding to Brad Falchuk | 2018-09-29 | day | [Event](https://goop.com/wellness/relationships/gwyneth-paltrow-brad-falchuk-wedding/) | [Birth](https://www.astro.com/adbvip/adbvip_09_27.htm?lang=r&nho2=46&nhor=1) |
| William, Prince of Wales | Royal wedding at Westminster Abbey | 2011-04-29 | day | [Event](https://www.royal.uk/wedding-prince-william-and-miss-catherine-middleton?ch=1) | [Birth](https://www.astro.com/adbvip/adbvip_06_21.htm?lang=s&nho2=7) |
| William, Prince of Wales | First operational shift with EAAA (training began earlier; not initial contract) | 2015-07-13 | day | [Event](https://www.itv.com/news/anglia/2015-07-13/prince-william-starts-works-as-east-of-england-air-ambulance-pilot) | [Birth](https://www.astro.com/adbvip/adbvip_06_21.htm?lang=s&nho2=7) |
| Jessica Alba | Residential property purchase, January 2017; day unavailable | 2017-01 | month | [Event](https://people.com/jessica-alba-cash-warren-divorce-los-angeles-family-home-for-sale-19-million-11721415) | [Birth](https://www.astro-seek.com/birth-chart/jessica-alba-horoscope) |
| Jessica Alba | Birth of first child; historical record only | 2008-06-07 | Record only | [Event](https://people.com/movies/jessica-alba-cash-warren-relationship-timeline/) | [Birth](https://www.astro-seek.com/birth-chart/jessica-alba-horoscope) |
| William, Prince of Wales | Birth of first child; historical record only | 2013-07-22 | Record only | [Event](https://www.royal.uk/prince-george) | [Birth](https://www.astro.com/adbvip/adbvip_06_21.htm?lang=s&nho2=7) |

## Reproduce and test
- `node tools/agent131_av_study.js` uses the app's Swiss WASM ephemeris and pre-declared sample policy, Lahiri ayanamsha, mean nodes and existing KP engine. It recomputes study JSON and UI audit. Source-local noon is an observation, not necessarily the actual event instant.
- `node tests/ASTRO_AGENT131_ASHTAKAVARGA_V5_TEST.js`: canonical totals, isolated variant, phase/direction totals, MD boundary handling, exact observation/missingness, exceptions, Sade Sati, report rendering and archive counts.
- Swiss real-chart and report rendering smoke tests passed on native A, native B and the three pilot profiles.
- 20 regression/test scripts covering Agents112–129 and 131 passed (including Agent118 UI mock). Agent111 calibration tests require an external serialized report fixture not packaged; not rerun. Full interactive browser verification unavailable because Chromium binary is missing.
- Agent130 legal case study and raw archive retained under `docs/agent130`, without applying legal predictions to users.

## Next evidence requirements
Register independently sourced event dates and matched non-event spans *before* computing candidate rules. For each activity, establish a baseline event frequency, verify dates with transaction/event records and audit birth-time uncertainty. Split by person, family and common event so no information leaks across training and reserved sets. Collect sufficient cases and verified category-level control periods before fitting weights or calibrating confidence intervals; use a frozen baseline and report both missed events and matched non-events.
