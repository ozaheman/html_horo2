# Agent73 — Advanced timing and evidence cross-checks

## Open and use

In the full Jyotish application, open **Predictions → Report centre → Advanced timing · Dasha, PSA & Bindu**. Calculate the natal chart as usual, select the reference instant and range, and select native or partner. The new report uses the existing sidereal chart, ephemeris, KP evidence, and varga calculations; it does not replace the Integrated Event Timing or Event Finder engines. The standalone HTML opens the new report directly. It is a fixed calculation snapshot for the two saved birth profiles (reference 21 December 2026, 00:00 GST; 90-day report horizon), with the existing interactive event workbench retained. Recalculate in the full project for a different date or birth chart. Use Print this report / Print complete report to save the readable results to PDF.

## Read the results

Green = supportive rule context or condition met; amber = competing and supportive associations coexist; red = competing context; gray = neither/unknown/not eligible. These labels refer to traditional symbolic rules, not guaranteed future outcomes. Do not count the methods as independent votes or probabilities. Dates are in the report's displayed profile UTC offset, not the host machine time zone.

1. **Five-tier Vimshottari:** MD, AD, PD, Sukshma (SD), Prana; start and end exclusive. Natal Moon's 27-star position seeds the clock. A 365.25-day year is consistent with the existing KP date-tree implementation. At birth the first MD is balanced by angular longitude; subperiods are calculated from the original (not clipped) parent interval, then displayed within study horizon. All five tiers use proportional subdivision in the planet sequence starting at each parent lord.
2. **Natal Tara:** inclusive 27-star distance from birth Moon to the natal star of each active Dasha lord; 9-fold group repeats at 10 and 19. Supportive categories 2, 4, 6, 8, 9; competing 3, 5, 7; Janma (1) neutral for this application. Distinct supportive lords reported as well as tier count. No probability calibration. The separate 27-year progression moves one star each completed sidereal year from birth Moon; life year 1 starts at birth, Year 28 repeats Janma. This calendar is a symbolic progression rather than the current Moon's position.
3. **Conditional clocks:** evaluate natal D1 applicability first. Only a positive condition receives a period calculation. Eligibility does not prove the system is the correct Dasha for an individual. The other systems remain independent of Vimshottari; no clock overrides existing scores. This implementation uses angular duration fractions, including equal per-star shares across Ashtottari planet groups; precise elapsed-lunar-transit-time (bhayat/bhabhog) balances and independent specialist software comparison are not implemented. A 365.25-day year is used for all these exploratory periods, which may differ from a source's exact calendrical convention.

| Clock | Years | D1 applicability | Starting star and ruler-cycle |
|---|---:|---|---|
| Vimshottari | 120 | Baseline | Ashwini, Ketu Venus Sun Moon Mars Rahu Jupiter Saturn Mercury |
| Ashtottari | 108 | Rahu outside Lagna, in kendra or trikona counted from Lagna lord's occupied sign | Ardra, 28 stars in alternating 4/3 groups: Sun Moon Mars Mercury Saturn Jupiter Rahu Venus |
| Shodashottari | 116 | Krishna + Moon Hora, or Shukla + Sun Hora | Pushya; Sun Mars Jupiter Saturn Ketu Moon Mercury Venus |
| Dwadashottari | 112 | Venus rules D9 Lagna | Revati, reverse star count; Sun Jupiter Ketu Mercury Rahu Mars Saturn Moon |
| Shatabdika | 100 | D1/D9 Lagna sign identical | Revati; Sun Moon Venus Mercury Jupiter Mars Saturn |
| Chaturashiti-sama | 84 | 10th lord occupies H10 | Swati; Sun Moon Mars Mercury Jupiter Venus Saturn |
| Dwisaptati-sama | 72 | 1st lord in H7 or 7th lord in H1 | Mula; Sun Moon Mars Mercury Jupiter Venus Saturn Rahu |
| Shattrimsha-sama | 36 | Day birth in Sun Hora or night birth in Moon Hora | Shravana; Moon Sun Jupiter Mars Mercury Saturn Venus Rahu |

Ashtottari also displays the separately documented day/Krishna or night/Shukla variant, but does not require both. Dwisaptati uses the reciprocal rule in the Sanskrit-based reading and supplied research; one English translation gives a different first-house alternative. Hora here follows the classical Sun/Moon D2 halves (not planetary hour of the day). Shattrimsha uses a geometric above/below horizon determination from natal Sun/ascendant, abstaining within 0.01° of the horizon; it does not compute a local apparent sunrise. The seed uses forward cyclic 27-star counting from the listed star, except reverse Dwadashottari and 28-star Ashtottari. Abhijit is 276°40′ to 280°53′20″; the existing SBC span replaces the normal 280° boundary. Separate D1 and varga-based conditional eligibility are not conflated; the latter requires source-specific rule and independent date fixtures.

4. **Progressed Saturn:** natal Saturn + 3° × elapsed years where a year is 365.256364 days. This is not an actual transit. The report solves exact numerical star entry/exit times, including the effective 28-star Abhijit span, wrap at 360°, and all three hypothetical SBC ray directions plus direct occupation. It uses the existing SBC geometry (front opposite star only; diagonals traversed cells). Anchors: birth Moon star, Moon sign, Tithi, Lagna and the supplied sensitive-star offsets counted on a separate 27-star sequence. Name cells require verified data and are not inferred. Labels and sensitive offsets differ among source traditions; no automatic malefic score, fatality rule, event guarantee or override is added.
5. **Bhrigu Bindu:** forward zodiac arc from natal Rahu to Moon / 2, added to Rahu; modulo 360°. Report opposite point separately. Display selected-time transit conjunction/opposition within a 1° geometric orb, together with angular distances. Uses configured node mode. This is not a range scan, does not apply special planetary aspects, and does not implement JU5/JUM/JUL.
6. **Event-specific evidence:** D7 children, D9 marriage, D10 career/promotion, D4 property, D24 education; show MD/AD/PD planet occupancy and ruled houses, supporting and competing house lists, selected-time slow planetary varga positions (Jupiter, Saturn, Rahu, Ketu), and mapped existing KP promise and period rows where available. No direct KP childbirth row exists in this particular legacy Kundli report registry; the original expanded event finder remains available. Same chart facts may support one area and be competing for another, so reports show mixed evidence rather than forced conclusions. These house combinations are transparent application conventions, not independently verified statistical thresholds.

## Sources and implementation choices

- **BPHS, Chapter 46, verses 17–43**, conditional Nakshatra Dashas, eligibility, starting stars and cycles. Sanskrit/transliteration/translation: https://vedicpupil.in/library/books/brihat-parashara-hora-shastra/chapter-46
- Parallel chapter translation and alternative eligibility wording: https://divyachadhava.com/en/sanatan-sahitya/bphs-chapter-46-dashas-of-grahas
- P.V.R. Narasimha Rao, discussion of conditional Dashas and applicability: https://www.vedicastrologer.org/articles/pp_cond_dasas.pdf
- Sivam Sundaram, *Predicting Through Navamsa and Nadi Astrology*, pp. 107–108, directed midpoint calculation: https://ashramsofindia.com/wp-content/uploads/2023/09/Predicting-Through-Navamsa-and-Nadi-Astrology-by-Sivam-Sundaram.pdf
- Supplied research file `vedic-astrology-events-methods-predictions.md`, five-tier Tara, progressed Saturn and annual Tara research approaches. Claims of past prediction success in the supplied document have not been independently reproduced or accepted as empirical validation.

## Verification and limitations

- Production Swiss WASM integration fixture for native and partner, with all 25 report panels, existing 23 vargas and 15 legacy KP event rows. Both run without report calculation errors.
- Existing KP MD/AD/PD results compare to the new five-tier clock within 1 millisecond in the two profile fixtures and synthetic boundary cases.
- Automated unit/regression checks: eight cycle sums, seed and direction, applicability, date-boundary continuity, parent containment, 120-year horizon, Abhijit and zodiac wrap, Tara, Bindu geometry, actual varga mapping, KP row linkage, navigation/profile switching and Agent65–73 regressions.
- Chromium launcher exists but its browser binary is missing; do not claim a live browser test. JS syntax and mocked UI navigation tested instead.
- Not implemented: exact bhayat/bhabhog balance via ephemeris crossings, independent Dasha software reference dates, conditional clocks individually seeded in D4/D7/D9/D10/D12, Panchottari/Shashtayani, actual Bindu transit windows, complete birth-time sensitivity of every clock, annual Tithi Pravesha, Kota/Sanghatta and research-specific 14-rule/48-point models. This upgrade is computational and explanatory; it neither establishes prediction accuracy nor changes existing event-ranking weights.
- Next: collect independent time-dated historical events and event-free windows; compare fixed methods on held-out profiles by event family, then calibrate evidence ranges only if they outperform baseline models.
