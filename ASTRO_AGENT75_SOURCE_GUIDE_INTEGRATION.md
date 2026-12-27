# Agent75 — Source-guided KP event rules and Varahamihira Kurma
## Release scope
Based on Agent74. All 23 vargas and prior unified timing calculations are retained, and the report centre now has 27 panels. The five supplied Markdown references are included unchanged in docs/references/agent75/. They are teaching-guide summaries, not independent validation.

| Source | Implemented use |
|---|---|
| business-kp-astrology.md §§1–4 | H7 / H10 CSL, business obstacles, loss, interruptions, stagnation, Saturn links, winding-up, daily cash/customer flow and modalities. |
| profession-kp-astrology.md §§1–3 | Occupation classification, architecture, engineering, builders, teaching, service, transfer, job changes, job/business switch, retirement, etc. |
| marriage-kp-astrology.md §§1–5 | Marriage, romance, engagement, delay, relationship transitions, compromise, family expansion, and guarded symbolic match-making context. |
| master-kp-astrology-guide.md | Parts 1–3 de-duplicated against specialized guides; Part 4 legal formula observation with Prashna requirement; Part 5 broad wellness context only. |
| varahamihira-nakshatra-sutra.md §§2–4 | 27 Nakshatra Kurma nine-region grid, historical Indian city dictionary, source-specific natal Moon versus birthplace relationship, transit occupancy, separate SBC contact classification. |

## Where to open
1. Business toolbar → source-guide block → business and profession. Career & business report includes the same evaluated registry.
2. Marriage toolbar → source-guide block; also Marriage & family report.
3. Predictions → Report centre → KP source-guide events (all 86 unique formulas); use profile and date-range selection.
4. Predictions → Report centre → Integrated event timing → Master legal / wellness formula screen. Prior general life-event timing stays in its previous panels.
5. Mundane toolbar → national SBC report → Varahamihira Nakshatra Kurma. Separate historical convention from earlier Agarwal geographic map. Gochar report also includes personal natal Moon versus city classification.
6. Direct toolbar reports default to the next 90 days; chart selection and range are adjustable in report centre. Standalone is a precomputed 90-day snapshot; full project is live.

## Calculation and disclosure
- H7/H10 are actual KP Placidus cuspal sub-lords. No replacement with sign lord or equal-house cusp. CSL combined four-source significators are shown independently of direct stellar houses, SL combined houses, and SSL combined houses.
- Source house list is interpreted as ALL houses, not any; paired cusps must both meet the formula except explicitly alternative H5/H7 love-marriage clause. Strict sign conditions test actual CSL placement (and NL placement where specified); broader unspecified sign/planet connection is not automatically assumed. Named-planet connection means the CSL's planet/NL/SL/SSL chain unless the source supplies a more specific house or aspect requirement. Majority means at least 5 of 9 planets each signify the full list; this is a conservative implementation choice, not a proven source convention.
- Static profile, incomplete/ambiguous rule, and horary legal formulas are not treated as timed events. A specialized profession formula is not a vocational aptitude test. Multiple source formulations can share a house list; contradictory outcomes in the source are explicitly marked ambiguous.
- Timing uses the existing computed Vimshottari 365.25-day MD/AD/PD tree. All three period lords must have nonempty NL and SL overlap with the event houses; full required-house coverage must occur across the three NL/SL layers. An explicitly specified activation cusp must participate. SSL overlap and competing houses stay separate. Candidate intervals are clipped to the selected range with exclusive ends. First five per rule displayed, full count retained. This is an original conservative matching convention, not a verified predictive test.
- Closest incomplete formulas are ranked by coverage, not probability. A corroborating SSL does not silently upgrade a missing CSL house. For example, the native's architect formula (H3, H5, H11) matches H3 and H5 in H10 CSL Venus, with H11 only in its SSL layer; Mars/Saturn placement/aspects match. Exact classical formula is not satisfied although the user's known profession is architecture. This is a diagnostic miss, not a reason to tune the rule after seeing the answer.
- Mixed H7 CSL/NL modalities are displayed as unresolved because the supplied guide does not specify how to resolve disagreement.
- Source health/longevity, partner misconduct/violence, criminal-mindset, specific disease, and death claims are not used to infer individual outcomes. Legal formulas are natal context only, pending distinct horary analysis; no legal, financial, medical or safety decision should be based on astrology.
- The Master guide does not contain independent complete algorithms for property, education, travel, lottery or other unrelated topics; Agent74 methods remain for those. No fabricated classical references or probability percentages.
- Geography is based on supplied transcript: Mumbai = West, not the alternate mapping in Agarwal; Dubai/UAE and unlisted cities remain unclassified. No inferred modern compass bearing or disaster forecast.

## Verification snapshot (27 Dec 2026, 00:00 GST; 90 days)
| Profile | Full matches | Unresolved | New exact timed rule windows | Prior registered KP promises |
|---|---:|---:|---:|---:|
| Native | 2 / 86 | 1 | 0 | 5 / 15 |
| Partner | 3 / 86 | 1 | 0 | 7 / 15 |

Both reports calculated using bundled Swiss WASM: 23 vargas, 27 panels, no captured report-engine errors, SAV 337. Native's daily-flow cusp/NL combination is movable/dual; partner dual/movable. Native Moon Ashlesha (South East), partner Bharani (North East), both Mumbai (West) in this source. No immediate relocation recommendation.

The Agent65–75 unit and mock-DOM regression suites pass, including synthetic full-rule matches, missing SSL abstention, mixed evidence, clipping and Kurma 27-star completeness. A full real-browser visual run was unavailable (no Chromium executable); no empirical accuracy claim is made.
