# Agent148 — Consolidated lifetime Phaladesh and Shadbala
**Release 148.0.0 | 31 December 2026 | Predecessor v147**

## Where to use the update
1. Open **Predictions → Complete Phaladesh · narrative & Dasha report**. The seven-planet strength component audit is inserted before the twelve natal chapters. Each house has its lord's and related grahas' strength, constructive and competing topics, and date-specific active-lord strength in MD/AD/PD/SD resultants.
2. Open **Predictions → Lifetime Phaladesh · Shadbala & 12 houses**. The first view is a color-coded 12-house overview with signs, lords, Bhavat Bhavam, raw SAV, selected-period links and constructive/competing topics. Expand each house for varga, graha drishti, KP CSL/NL/SL/SSL, MD/AD ranks, related routes, and practical cautions.
3. Choose the solar age range (0–119). Generate years on demand. Age 119 ends approximately at age 120 (last interval truncated to the available Vimshottari tree). The per-year date range is a solar-return range, not January–December. It is not a predicted lifetime.
4. Expand the year for the intersecting MD/AD intervals and midpoint slow Gochar (Jupiter, Saturn, Rahu, Ketu), BNN, raw planetary BAV and SAV, Mudda, Chara (first cycle only), independent NL/SL/SSL links, relevant chart placements and activated matched yoga participants. The v147 annual report remains for finer individual Mudda intervals. Use Event Timing Explorer for the existing timed-route search and SBC/Muhurta for the existing event selection functions.
5. Print the selected reports using the existing print workflow. The accompanying 150-page PDF is the Native A example.

## Why Shadbala was not in the narrative
The pre-existing strength engine is separate. The prior narrative described a stored reference ratio if supplied, but did not consume its calculated Sthana, Dig, Kala, Cheshta, Naisargika and Drik components. Agent148 connects those data rather than adding a heuristic ratio. It also passes the selected native's actual natal JD explicitly to the measurement engine, reducing accidental dependence on the active primary profile while checking partner data. The classical full strength ratio is still unavailable: Cheshta Kendra inputs are missing for the five non-luminary planets; Drik is a screen, and full aggregation has not been certified. Neither a partial sum nor an external ratio is treated as a recalculated classical strength. The minimum value refers only to a certified total. Rahu and Ketu are not assigned classical seven-graha Shadbala.

## House and event context
- All 12 houses, lord, occupants, karakas, natal drishti, functional/contextual planetary roles, Bhavat Bhavam, relevant divisional placements and house-specific phase rankings.
- Constructive versus competing interpretations for H3 communication/effort/transfer, H6 service/debt/conflict, H8 research/shared resources/uncertainty, H12 planned expenditure/travel/retreat. H3 and H6 are upachaya, H12 may be a normal acquisition outlay, and H8 aspects do not establish a specific adverse event or windfall.
- The existing 48 timed event routes retain their original production gates. In the two sample charts 24 additional routes are compiled as record-only (other configured record-only routes may be unavailable for a loaded profile). Show the actual configured core, aux, opposing links, strict natal gate, MD minimum, accumulated SD coverage, and points/penalty. No new route weights.
- Exploratory news groups H3/9/11 and H3/6/8/12 display independent layer coverage, not a specific message prediction. User-supplied theft H2/6/7/8/12; recovery H2/6/11; lottery H2/5/8/11; speculation loss H2/5/8/12 are clearly record-only; no future timing or odds. The H8 natal aspect list is displayed in the lottery context.
- Supportive, challenging, mixed, neutral, unavailable indicators are symbolic evidence states, not event probabilities or risk assessments.
- Ranking identifies top three positive or negative net unique participating graha links for each house and MD/AD. It does not rank the overall quality of a person's life or imply a guaranteed event.
- Optional spiritual practice and practical cautions are included; no guaranteed remedies.

## Actual validation
Two profile harnesses calculated 120 solar years each (240 years / 2,880 house-years), 20 MD segments and 164 AD segments total. Each house-year duration partitions the actual overlap of the available tree into supportive, competing, mixed, neutral and incomplete durations. Both profiles calculated all seven grahas' partial strength components; no complete totals fabricated. Chara data available for 85 solar years (A) and 81 (B) at midpoint, then explicitly unavailable.
The 150-page Native A PDF contains all 120 annual chapters, 12 natal chapters, Shadbala table, 10 MD chapters, event overview, news/security context and retrospective validation. PDF prints the first two relevant divisional examples and one BNN contact per house-year for readability; the app displays the greater relevant set.

### Fresh retrospective case
Jessica Biel, 3 March 1982, 00:56, Ely, Minnesota, AA-rated birth record according to Astro-Databank. Wedding 19 October 2012 (contemporaneous AP report). Sixteen fixed methods from the prior protocol, day candidates archived before scoring. 2011 is a comparison year only and not a documented event-free control. The investigator already knew the date; this is not prospectively blinded or an independent investigator's trial.

| Method | Actual day at local noon | Flagged 2012 days | Flagged 2011 days |
|---|---:|---:|---:|
| Strict production | Miss | 0/366 | 0/365 |
| SL | Miss | 264/366 | 296/365 |
| SSL | Match | 366/366 | 146/365 |
| SL partial | Match | 366/366 | 365/365 |
| SL focal | Match | 366/366 | 365/365 |
| BNN | Match | 230/366 | 318/365 |
| BNN + BAV | Match | 229/366 | 0/365 |

A match with high exposure does not establish precision. No calibrated accuracy, weighting, or promise change is justified. Source URLs and complete sixteen-method results are preserved in `validation/inputs.json`, `truth.json`, `study.json`, candidates and SHA-256 digest.

## Reproduction
- `node tools/agent148_profile_samples.js` (actual bundled Swiss WASM, both profiles).
- `node tests/ASTRO_AGENT148_LIFETIME_TEST.js` (new release regression).
- `bash tools/run_regressions.sh` (50 scripts, version assertion corrected and rerun individually after version bump; all pass).
- `python tools/make_agent148_pdf.py ../Hemanshu_Complete_Lifetime_Phaladesh_v148.pdf`.
- Browser UI interactive verification is not available: Chromium launcher exists, but the executable is absent; Playwright browser binaries also absent. The HTML report renderer and computational harness passed. PDF rendered and representative pages visually checked; 120 year pages, no extracted text blocks outside page bounds.

## Next recommended step — Agent149
Complete and independently cross-check the remaining Shadbala components against a verified classical reference output (Cheshta Kendra calculations, full Drik, war accounting, Kala and full ratio). Compare each component, not just total. Add an explicitly sourced Bhava Bala implementation separately from planetary capacity. Expand frozen historical tests, include documented event-free intervals, compare against a non-astrological baseline, and keep uncalibrated symbolic evidence distinct from measured likelihood.
