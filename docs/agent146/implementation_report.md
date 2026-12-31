# Jyotish Engine v146.0.0 — Comprehensive Mahadasha-wise Phaladesh
**31 December 2026 · Agent146**

## Reference and scope

The supplied 13-page Kundli extract contains continuous second-person readings for Houses 1–10 (3,437 words extracted). It was used to guide the chapter organization and reading style only. Houses 11 and 12, Dasha chapters and multi-system resultants have been newly generated from the existing calculated natal charts. No source text was copied verbatim and no new classical verse or unsupported attribution was invented.

## Implementation audit against the seven objectives

| Requested capability | Status in v146 | What is included / what remains |
|---|---|---|
| Dasha-wise full wording for income, career, business, marriage, property and happiness | Implemented | Six clearly separated interpretations for every MD, plus cumulative SL links for every AD. Original narrative and practical cautions. |
| Combined MD–AD–PD–SD resultant | Implemented at selected date; broader timelines in existing explorer | All 48 timed routes scored under unchanged production gates. Up to eight prioritized eligible routes in the prose report, with exact stage-lord and NL/SL/SSL core coverage, missing and opposing houses, points, strict result, and selected-instant cross-check. No lifetime PD/SD prose enumeration. |
| Functional benefics and malefics for each Lagna | Partial | Actual sign lordships; Lagna/trinal, dusthana and contextual owned houses shown separately alongside natural nature, dignity, combustion, speed, sign, degree, nakshatra and conjunction/aspect context. No claim of exhaustive Kendradhipati, Badhaka, maraka or full functional exceptions. |
| Yoga activation, cancellation, and competing combinations | Partial | Existing expanded classical yoga matches and active participating lords with formation evidence, source labels and cautions; follow the original detailed yoga section for complete existing rules. A fully independent cancellation doctrine and complete Shadbala are not implemented. |
| BNN, Jaimini, Ashtakavarga and transit cross-verification | Implemented for selected instant; partial across all lifetime phases | Natal BNN links, Chara/Karakamsha, D1/varga transit contacts, BAV/SAV, SBC Vedha and Varshaphala/Mudda at the selected instant; other date intervals use established timing panels. Correlated symbolic methods are not independent confirmation. |
| Past and future lifetime event timelines, evidence-strength indicators | Implemented in existing timing panels; narrative partly integrated | Complete chronological MD/AD prose, selected-date KP, link to lifetime graph and timing explorer. Existing supporting/competing/unknown indicators retained. No automated all-method day-by-day narrative for 120 years. |
| Independent validation before estimating prediction reliability | Ongoing, not completed | Agent145 adds two first-marriage cases and inferred prior-year controls; Agent144 masked record study remains available. No new independent case records or event-free controls in this presentation release; no validated probability or new event weighting. |

The completion labels are feature coverage, not percentage accuracy. No new production rules, thresholds or weights were introduced; KP minimum MD-one-core SL match remains in force, and the strict natal gate is preserved. A real-world event cannot be inferred from a matched chart rule alone.

## New user-facing report
Open **Predictions → Report centre → Complete Phaladesh · narrative & Dasha report**. The overall reading summarizes six life areas, 12 chapters cover each house, and the expandable Dasha chronology provides the selected MD–AD–PD–SD chain followed by the whole lifetime MD and AD readings. The report features existing color labels (green supportive, amber mixed, red challenging, grey contextual/unknown) and links to existing specialized modules. Print the selected section for a full report.

- 12 natal chapters per profile (six paragraphs per house): traditional sign theme, lord, dignity, degree, nakshatra/pada, karaka, occupant and aspect conditions, Bhavat Bhavam, D9/D10 and topic-specific vargas, SAV, KP CSL/NL/SL/SSL, example event rules, practical considerations.
- 10 MD intervals and 82 AD intervals (both native profiles); six separate life areas per period.
- Selected SD interval and four-lord natal conditions; 48 timed routes checked; up to 8 eligible route paragraphs displayed with supporting, competing and missing evidence.
- All 23 configured divisional charts continue to be available; higher divisions remain birth-time sensitive.
- PDF for Native A includes all 12 chapters, 10 MDs, 82 ADs, and up to eight selected-date event resultants. It is generated from the same narrative object, not the old PDF. Select another profile in the application to generate its own report.

## Real Swiss Ephemeris sample check

Birth profiles: Native A (7 October 1977, 23:45, Mumbai); Native B (18 September 1981, 01:20, Mumbai). Lahiri sidereal, mean nodes. Reference instant: 31 December 2026, 12:00 GST / 13:30 IST.

| Calculation | Native A | Native B |
|---|---:|---:|
| House chapters | 12 | 12 |
| Major period readings | 10 | 10 |
| Antardasha readings | 82 | 82 |
| Life areas per period | 6 | 6 |
| Timed KP routes evaluated | 48 | 48 |
| Minimum MD SL eligible | 25 | 45 |
| MD eligible and cumulative SL complete through SD | 2 | 13 |
| Strict natal + period gate reached | 0 | 5 |
| Matched classical yoga rows | 6 | 13 |
| Selected transit / annual / SBC available | Yes | Yes |

Native A's selected chain is Moon / Moon / Rahu / Moon. Native B's is Rahu / Venus / Mercury / Venus. The strict matches above are **not historical or future event confirmation**. A result of zero is simply no route passing that precise configured gate at the selected instant. Date and time are calculated period boundaries, not predicted dates of actual events.

## Verification

- Both real profiles recalculated using bundled Swiss Ephemeris/WASM.
- Preserved all historical MD start/end boundaries when compared to v145 sample fixtures.
- 24 house chapters, 20 major periods, 164 Antardashas, six life areas per period, 96 selected-date event route evaluations; compared existing gate and period behavior.
- Selected-instant BNN, D1/varga, Ashtakavarga, Jaimini, annual and SBC payloads consumed when available. Missing information explicitly labeled. Nodes have no standard individual BAV in this calculator.
- 48 regression scripts passed, including existing UI mocks and new Agent146 tests.
- PDF rendered, pages reviewed in contact sheets and representative pages at readable scale; text bounding-box check on every page. Full interactive browser verification was not completed; no live-browser performance claim.
- Existing independent validation counts and rule choices retained. No calibrated probability, clinical or financial claim, legal outcome, mortality date, or guaranteed remedy.

## Recommended next — Agent147
Develop a report-specific evidence editor: read the stored condition/source behind every sentence, expose independent event-specific validation denominators and false-positive exposure, and test new unreused cases for each event before modifying production weights. Introduce lazy per-period rendering and selected date/print range controls if measured report generation or DOM rendering becomes slow.
