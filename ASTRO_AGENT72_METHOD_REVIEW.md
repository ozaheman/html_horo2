# Agent72 — Review of Panchanga Layout and Vedic Event Prediction Methods

## Scope
Reviewed the supplied `vedic-astrology-events-methods-predictions.md` (sections 1–4) against the executable Agent71 project, including the unified timing engine and individual analysis panels. Status describes code coverage, not predictive accuracy. Source claims about 136 marriage charts, 48-point scores, 34 studies, medical cases and future dates were not independently reproducible from the narrative alone. No workbooks, complete named rule tables, harmonized chart inputs or date-matched event-free controls were supplied.

## Layout updates
One shared renderer owns the five birth limbs in Step-by-Step, Panchanga and printable native/partner report: civil weekday, Tithi, Yoga, Karana (including Natal chart cross-check), Birth Nakshatra Deep Profile. Existing base birth details and charts are retained. Gold headings, cyan metadata, muted notes, semantic green/red and a violet section header; report-specific light color overrides. Birth data remain fixed while selected-date Karana is separate.

## Implementation audit
| Method | Status | Review | Code / next requirement |
|---|---|---|---|
| Natal D1 + event Vargas | Applied | D4/D7/D9/D10/D12/D20/D30/D60 and others; all 23 calculated. Event-specific/transit mapping exists. | a56_vargas.js; a65_varga_transits.js; a67_event_finder.js |
| KP promises, CSL, SL, SSL, event windows | Applied | Placidus cusps and role-based evidence; MD/AD/PD intervals and candidate intersections. | kundli_report.js; KP_prediction_13.js; a67_event_finder.js |
| Strength / Graha Yuddha / BAV & SAV | Partial | BAV/SAV and war checks present; complete Shadbala totals remain explicitly unavailable. | ashtakvarga_core.js; strength_profile.js |
| Vimshottari, five tiers / favorable Tara | Partial | Base and forecasting support MD/AD/PD/SD/Prana; unified date tree only MD/AD/PD. Five-tier Tara composite not verified. | forecasting.js; kundli_report.js; sarvatobhadra_extended.js |
| Conditional Nakshatra Dashas | Gap | No production-grade applicability + period engine verified for Ashtottari, Shodashottari, Dwisaptati, Chaturashiti or Shattrimsha. | Needs rule definitions, starting lord, balance and independent date fixtures |
| Jaimini Rashi Dashas | Partial | Chara Dasha and Karakamsha exist; Sudasha, Shoola and Moola clocks not verified. | jemini_prediction.js; event_verification.js |
| Tamil Zodiacal Yogini | Gap | Standard Yogini is separate; exact 768-segment method not verified. | Document gives conflicting angular subdivisions; definitions needed |
| Arudha / UL / Darapada / sensitive Arudhas | Partial | Arudha and Upapada plus Vivaha Saham exist; exact Surya/Matru variants not verified. | jemini_prediction.js; marriage.js |
| Indu / Dhana Lagna | Partial | Inclusive Moon-count kala approach exists; separate ILJ/ILP variants and comparison not verified. | wealth_profile.js; step2step_panchang.js |
| Bhrigu Bindu, JU5/JUM/JUL | Gap | Exact directed-arc midpoint and reference sunrise convention not established in current prediction chain. | Requires source-specific fixtures |
| SBC anchors + motion + Vedha | Applied | Includes 27/28-star schemes, source-specific speed/direction, 2× retrograde and other dignity/motion multipliers. | sarvatobhadra_engine.js; sarvatobhadra_refinement.js |
| 27-year Tara, Sapta Nadi, Latta, Upagrahas | Partial | Annual Tara cycle, Nadi and Latta helpers exist; exact named 112-amsha catalogue and full document rule overlays not verified. | sarvatobhadra_extended.js; upagraha_engine.js |
| Progressed Saturn (3°/year) | Research preview | New optional numerical preview with fixed sidereal-year convention. No Vedha score or event weighting. | panchanga_deep_profile.js |
| Annual return, Tithi Pravesha, Kota / Sanghatta | Partial | Solar return Varshaphal and Sahams exist; not equivalent to Tithi Pravesha. Kota and Sanghatta engines not verified. | varshaphala.js; sahams.js |
| Marriage 14-rule mapper / D7 48-point matrix | Partial | Existing relationship/child indicators and transit timing differ from those exact research models; no 136-case or 48-point reproduction verified. | relationship_profile.js; marriage_rules_ext.js; a62_family_travel_property.js |
| Muhurta / naming / geographic methods | Partial | Panchanga and SBC event-specific time search exist. No verified LP/Hoda/Katapayadi or comparative-city algorithm from this source. | muhurta_panchanga.js; sarvatobhadra_finder.js |
| Clinical, mortality, crisis and risk models | Not adopted | No new medical diagnosis, disease-risk percentage, mortality or aviation-safety prediction from this document. | Astrology is not a validated medical or safety assessment |
| Reported case results and future dates | Unverified | Source is a narrative compendium, not case-level workbook or controls. No new accuracy percentage or probability assigned. | Require dated, independently sourced holdout cases and baseline comparison |

## Source inconsistencies / conventions
1. The document says 768 equal zodiacal segments and eight segments per sign of 3°40′. Eight equal divisions of 30° are 3°45′; 64 per sign are 28′7.5″. The source needs clarification of the exact sequence and starting rules before implementation.
2. Sidereal year convention varies. The PSA preview explicitly uses 365.256364 days; it is not the same as the existing annual Tara civil-anniversary cycle. Dasha year lengths and coordinate frames should be recorded per engine.
3. SBC uses its source-specific directional definitions and weighting; planets, dignity and transits are shared inputs. Multiple matching rules are not independent evidence or a probability. The current engine has variants rather than a new blanket weight.
4. Birth-time sensitivity, ayanamsa, true/mean nodes, 27/28-star conventions and high divisional charts are critical. In particular, the supplied summary treats D9 and D60 as layers, not independent observation data.
5. A perfect rule-match score is not a guaranteed event, true-positive rate or calibrated probability. Do not use astrology to assess medical, clinical, legal, financial or travel safety.

## New numerical research preview
Progressed Saturn = normalized(natal Saturn sidereal longitude + 3 × elapsed years). A year is 365.256364 days. Display only in the collapsed methods review: position, target 27-star Nakshatra and inclusive count from natal Moon for the selected reference instant. No additional Vedha weights, age forecasts, event windows, or historical success claims were introduced.

## Recommended next development
- Conditional Dasha applicability audit before generating Ashtottari, Shodashottari and other clocks; acquire primary source rules and independently calculated date fixtures.
- Reconcile five-tier dates and Tara labels with the unified event finder; avoid overcounting correlated matches.
- Add auditable PSA occupation/exit geometry as a separate experiment, then compare held-out events and non-events to baseline.
- Request exact D7 matrix and marriage-map rule sheets before implementing named methods; keep separate counts for independent anchors and aspect hits.
- Report exact UTC and local dates, source version, birth-time sensitivity and uncertainty for every output.

## Validation
- Automated tests passed for UI order, duplicate prevention, responsive theme classes, all 27 Nakshatras, all 60 half-Tithi positions, and PSA wrap-around.
- Prior Karana, Report Center and North/South Varga tests passed.
- Swiss Ephemeris fixture generated 24 sections in both profiles, with prior KP promise counts and method summaries unchanged.
- Chromium launcher does not have its browser binary in this environment. Full visual/browser interaction test not run.
