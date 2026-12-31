# Agent147 — Resultant Phaladesh & divisional method verification
**Release 147.0.0 | 31 December 2026 | Predecessor Agent146**

Open **Predictions → Annual resultant Phaladesh · year-by-year**. The full 12-house natal and Mahadasha narrative from v146 is retained. Choose 1–10 solar years from birth through age 119 (the last year ends around age 120); select completed-age Mudda or annual-Moon and Generate years. Expand each year and period. Export/print the current report using the existing Report Center controls. Each selected profile uses its own natal chart, time offset, ayanamsa, location and BAV/SAV. This is solar-year analysis, not January-to-December forecasting. Annual charts are cast at birth location, not a relocation city. No annual scan runs during report initialization.

## What is new
- Five separate domains: income/savings, career, business, marriage, property. Rank MD alone and MD/AD union using distinct supportive classical D1 topic houses minus competing ones; no duplicate count for the same house within a side. A house can occur on both sides. No ranking if incomplete. Top three positive/negative examples; a zero-net/mixed result is not a denial.
- Relevant D1 and D9, then D2 for income, D10 for career, D3+D10 for business, D9 for marriage, D4 for property. Display each active planet's dignity, occupancy, supportive/competing house-placement conditions, exceptional rule conflict, natal combustion, Vargottama, exchanges and Varga lagna lord. A war proximity screen is not a known defeated graha. Evidence is not multiplied by the number of overlapping charts.
- Actual solar return with annual lagna, Muntha, heuristic year lord, nine Mudda intervals or annual-Moon sequence (9–10 periods), planetary positions with named nakshatra, pada, RL/NL/SL and Baladi avastha. Split intervals at natal MD/AD boundaries, sample midpoint PD/SD, raw Jupiter, Saturn, Rahu, Ketu sign contacts from Lagna and Moon, BNN natal-karaka contacts, individual BAV and SAV for the sampled sign. Rahu/Ketu do not receive fabricated BAV. No claim to locate a moment more precisely than the sample; use the existing event timing and SBC/Muhurta explorers for actual interval searching.
- Independently display topic group SL coverage and missing houses. Existing representative event route (promotion, business_launch, marriage, property_purchase) shows its actual configured core, strict natal CSL, independent CSL/NL/SL/SSL sets, MD one-core eligibility, cumulative SD completion, conflicting houses and existing production gate. The selected route is not synonymous with all activity in the domain. For property, the displayed topic group uses H4/11/12; the existing route uses H2/4/11 and is preserved separately. A topic's net rank or transit contact cannot override the production gate. H12 is payment/outlay in an acquisition context.
- UI: new report, searchable guide entry, color-coded supportive/challenging/mixed/context-only/incomplete states, expandable annual chapters and printable selected results. Existing report modules remain.

## Supplied v2 Markdown audit
Exact reference retained at `docs/agent147/divisional-charts-vedic-astrology-v2.md`. Reproduce the comparison via `node tests/ASTRO_AGENT147_RESULTANT_TEST.js`.

| Scope | Status |
|---|---|
| D1, D2, D3, D4, D7, D9, D10, D12, D30 | Sign mapping and one-sided boundary/interior samples checked against explicit formulas. |
| D16, D20, D24, D27, D40, D45 | Arc width and division index only: the notes specify widths but do not fully specify target sign starts in that section. |
| D60 | Production Santhanam convention checked; read-only D.V. Subbarao and Rayudu alternatives displayed for all nine grahas + ascendant. No silent switching. |
| Vargottama D9 | Fixed signs: fifth Navamsa is 13°20′ to 16°40′, matching exact 30/9 divisions; the notes explicitly mention an alternate typographical 16°00′ value. |
| D30 | Unequal segments checked. Notes exclude Sun, Moon, nodes from this interpretation; existing chart remains available, no new votes from D30. |
| Higher/additional D5, D6, D8, D11, D81, D108, D144 | Preserved existing conventions. No claim that the source validates the complete mapping. |
| D150 / Nadi Amsha | Nonuniform tables incomplete, no D150 implementation or seconds-level rectification claim. |
| Shodashavarga Vimshopaka strength | Existing calculation preserved; the notes do not specify sufficient empirical weights to calibrate a predictive percentage. |
| Argala, Jeeva–Sharira, Tatwa, Rashi Tulya | Existing relevant reports retained; specific advanced rules are not assumed implemented simply because mentioned in notes. |

All 10,260 chart arithmetic checks passed; sign starts checked only where specified. The Subbarao 16-rule status table in the application distinguishes partial coverage: H6 Mars/H8 Mercury exception vs adverse-house rules, dignity limits, natal vs varga, neecha cancellation (existing natal only), Varga lagna lord, Vargottama, mixed factors, exchanges, Argala and karaka caveats. Strong sign H6 does not imply an invented reversal date. The two contradictory general and specialized Varga lordship conventions are not treated as interchangeable. No deterministic mortality, fertility, disease, criminal or investment outcomes.

## Classical references
- BPHS 6.2–4: list of divisions; [edition](https://peterffreund.com/freeservers/jyotish/parashara_hora_shastra.pdf#page=17).
- BPHS 7.1–4: domain uses; [Sanskrit text](https://www.siva.sh/brihat-parashara-hora-shastra/7/1-5). Short source fragments and original paraphrase appear in application. Verse numbering may vary by edition.
- Phaladeepika 15.1–3 and 15.5: house/lord strength, mixed associations, debility and mitigation by benefic aspects; [text](https://nithinpalal.com/granthalaya/jyotisha/phaladipika/15). Text verification is not scientific predictive validation.
- The user's divisional-charts v2 compilation is a methodology reference, not an independently validated predictive model.

## PDF reference comparison (2018)
The annual reference PDF is a report structure with a planetary longitude table, North Indian annual chart, Muntha and period-specific prose. The recalculated Sagittarius Lagna and Scorpio Muntha H12 agree categorically. The PDF Lagna is Sagittarius 4°54′11″; engine Sagittarius 7.1319°. Reference Sun Virgo 20°48′53″; engine Virgo 20.8165°. The source settings are not fully specified. Its first and last Sun periods imply the annual-Moon method, not the production completed-age Mudda convention.

| Item | Reference | v147 |
|---|---|---|
| 2018 opening period | Sun 8–10 Oct | annual-Moon Sun 8 Oct 12:11–9 Oct 15:15 IST |
| 2018 following period | Moon 11 Oct–9 Nov | annual-Moon Moon 9 Oct–9 Nov (exclusive) |
| 2018 final period | Sun 24 Sep–9 Oct 2019 | annual-Moon Sun 21 Sep–8 Oct 2019 (exclusive) |
| Alternative existing Mudda | Not the displayed sequence | Mars 8–29 Oct 2018 first, Moon last |

All dates in the application are exact calculated boundaries shown to the minute in the birth-profile offset. Reference dates are day labels. No forced match. The generated PDF uses the annual-Moon sequence for 2018 and Mudda for 2024–2031 (separate choice in app). The 114-page sample is original full-wording prose from the calculated data, not reproduced deterministic claims.

## New retrospective validation (not calibration)
One new public chart relative to recent Agent144–145 cohorts: Michael J. Fox, reported 9 June 1961 00:15 Edmonton, rating A (not AA); [birth data](https://www.astro.com/astro-databank/Fox,_Michael_J.). Contemporary [UPI wedding report](https://www.upi.com/Archives/1988/07/17/Michael-J-Fox-and-Tracy-Pollan-stayed-far-away/5707585115200/) records 16 July 1988. Generator received just year and route; frozen candidate SHA256 before date reveal: `ac1becf71ae05507e832fb6bc4521b7c4580df670e5a1b54fe797e5484c1035c`. Date is known to the investigator, hence retrospective not truly blinded or prospective. Local-noon sampling; no inferred wedding hour.

| Fixed method | Recorded noon | 1988 flagged days / 366 | 1987 comparison / 365 |
|---|---|---:|---:|
| Original production | Miss | 0 | 0 |
| NL full | Miss | 0 | 0 |
| SL full | Hit | 164 | 149 |
| SSL full | Miss | 0 | 0 |
| Partial SL | Hit | 340 | 228 |
| Focal SL | Hit | 340 | 228 |
| SL + Jupiter | Miss | 70 | 143 |
| SL + Saturn / double | Miss | 0 | 0 |
| SL + karaka | Miss | 29 | 0 |
| SL + Varga | Hit | 39 | 59 |
| SL + BNN / BAV | Miss | 0 | 0 |
| SL + Mudda | Unknown | 0 known | 0 known |
| BNN / BNN+BAV | Miss | 0 | 0 |

The 1987 comparison is not a verified event-free year. Narrower exposure in one case does not establish general predictive power. A 39/366 flagged-day exposure is not the probability of marriage. No new outcomes for independent property, vehicle, business, promotion or childbirth. No weights or production gates changed. Detailed per-method exposure and unknowns in `validation/study.json`; frozen predictions, inputs, protocol, truth and hash included. Continue with genuinely unseen independently sourced events and verified controls, compare pre-registered alternatives against simple non-astrological baselines before calibration.

## Verification
- Native A (1977-10-07, 23:45 Mumbai): 2018 plus 2024–2031; Native B (1981-09-18, 01:20 Mumbai): 2024–2031. Actual bundled Swiss WASM: 17 Mudda solar years and additional 2018 annual-Moon comparison; 153 Mudda periods, 166 split intervals in the main set, 830 life-area interval paragraphs. Dates are birth-profile fixed-offset. Actual current reference 2026-12-31.
- 49 regression scripts passed (including prior exact-day parity and new method/period tests); Node integration with actual chart math/WASM and report HTML. Headless Chromium launch failed (installed wrapper points to absent binary), so full graphical interaction has not been verified.
- PDF rendered and inspected: 114 pages, all text boxes within page bounds; sampled pages visually inspected, including reference chart and period prose.
- No production prediction, fitness, legal, medical or financial guarantees. Evidence bands are symbolic classifications only.

### Reproduce
`node tools/agent147_profile_samples.js`; `node tools/agent147_validate.js`; `node tools/agent147_reveal.js`; `bash tools/run_regressions.sh`; `python tools/make_agent147_pdf.py`.
