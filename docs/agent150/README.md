# Agent150: Advanced age-aware Tajika / monthly Phaladesh
Release 150.0.0 — 31 December 2026

## What is implemented
- Complete arithmetic for one four-grade five-dignity (Panchavargiya Bala) convention: Kshetra 30, Uchcha 20, Hadda 15, Tajika Drekkana 10, Navamsa 5; divide total by four for a nominal 0–20 Vishwabala. Actual seven classical planets; nodes not assigned fictitious strength. Relative position friendship, not Parashari natural friendship. Each component shows its owner/points, and the total is separate from Shadbala. Hadda half-open boundaries come from Samjnatantra as preserved in Hayanaratna II.5 (Gemini/Sagittarius textual variant retained). Degree distance from fall / 9; Chaldean decans; conventional Navamsa. The source describes alternate schemes (including fivefold, twofold and degree-proportional dignity). Those are not claimed implemented.
- Five contenders: natal Lagna lord, annual Lagna lord, Muntha lord, sign lord of relevant day/night luminary, triplicity lord. Ecliptic horizon day/night by Sun–Ascendant arc (exact horizon indeterminate; solar latitude neglected). Sign-aspect eligibility H1/3/4/5/7/9/10/11 measured from contender to ascendant. Rank by highest VB among aspect-qualified candidates; tie by angular gap, then claims, then stable planet order; if no aspect, claims then VB. This is a documented research selection, not all the classical variants, full Tajika Shadbala or calibrated predictive methodology. Previous heuristic is shown in parallel and the production year lord/annual dasha/other event gates remain unchanged.
- Solar months: 12 exact 30° Sun-return roots from each annual solar return using the same Swiss ephemeris and birth location. Root residual verified within 0.00001°. Unavailable when roots/weather-independent ephemeris cannot be computed; no interpolation. Next solar return closes month 12. Accurate chart and new monthly lords. Monthly Mudda/annual-Moon and natal MD/AD intervals are clipped to exact month boundaries. Current monthly chart H1..H12 derived from monthly Lagna, independent of annual and natal placements. All stage topics retained from Agent149.
- Age-aware monthly scoring: count conditions on monthly lord: VB >10 supportive, VB <5 competing; own/exalted sign supportive, debilitation competing; monthly H1/4/5/7/9/10 supportive, H6/8/12 competing. These are correlated symbolic conditions, not independent votes, and weights of one are editorial. Report monthly strongest/weakest for each Bhava, keep every tie; mixed with both signs; activation is a separate context, not a boost or veto (annual house/lord contacts, Mudda lord and occupants). No output of event probability. Birth location, not current residence, for return (existing behavior).
- Thirteen Sahamas in adult years (Punya, Vidya, Yashas, Mitra, Bhratri, Pitru, Matru, Putra, Karma, Artha, Deshantara, Vanik, Vivaha). The chosen formula is based on Hayanaratna IV.3 and uses the existing app sign-arc 30° correction convention and equal 30° cusps for houses 2 and 9. Day/night reversal only for indicated lots. Points, formula and correction, sign, annual house, lord and VB, degree conjunction screen within 5°, annual lord periods and monthly return contacts are visible. Child topics suppress adult lots; sensitive medical/mortality lots not added. No assumption that any event happens.
- Natal D12 family Karaka context for age-eligible parental/lineage frames; separate from actual relatives' circumstances. Not a computed relative's horoscope. 
- Step-by-step Varshaphala panel now clearly labels legacy and displays full comparative strength. Predictions → Annual resultant Phaladesh generates exact monthly detail; Lifetime Phaladesh includes compact comparison in age-specific yearly sections. Report guide searchable for Panchavargiya Bala, Varshesh, Sahama and Maasaphala. Existing display and event-gate logic preserved. No added panels.

## Sources and chosen conventions
Hayanaratna (Balabhadra), translated by Martin Gansten, chapter II.4 friendship, II.5 five dignities, chapter V.7 triplicity and V.8 annual ruler variants; chapter IV.3 Sahama formulas:
- https://www.wisdomlib.org/hinduism/book/hayanaratna-the-jewel-of-annual-astrology/d/doc1500895.html
- https://www.wisdomlib.org/hinduism/book/hayanaratna-the-jewel-of-annual-astrology/d/doc1500896.html
- https://www.wisdomlib.org/hinduism/book/hayanaratna-the-jewel-of-annual-astrology/d/doc1500935.html
- https://www.wisdomlib.org/hinduism/book/hayanaratna-the-jewel-of-annual-astrology/d/doc1500936.html
- https://www.wisdomlib.org/hinduism/book/hayanaratna-the-jewel-of-annual-astrology/d/doc1500923.html

## Calculation and validation results
Both user profiles: 22 solar years, 264 solar months, 3,168 Bhava-month classifications; 24 other convention months (annual-Moon) additionally checked; 8 of 22 ruler comparisons disagree with legacy. All 52 Node regression scripts passed; no browser test because graphical Chromium is unavailable. Sample PDF contains 32 pages for the 2026–2027 solar years, 24 monthly chapters plus annual tables and past-date review. No overflow and representative pages inspected.

Fixed topic-house replay on 7 already supplied profile-date observations: civil marriage H7 top; shared wedding on both charts not top; first car H4 not top; childbirth H5 not top (record only); 2 business registrations H10 not top (proxies). Top exposure: 25.5%, 16.6%, 32.9%, 16.7%, 16.5%, 8.4%, 8.1% of respective solar years. One of seven is not a generalizable accuracy measure; dates reused, two profiles share one event; no event-free controls or independent holdout. The new rule does not reliably distinguish these events and therefore remains exploratory. No changed production weights or gates. Astrological evidence is traditional symbolism, not a scientifically established prediction mechanism. Do not use for decisions about actual health, finance, law or safety.

## Reproduction
- `node tools/agent150_profile_samples.js` (bundled Swiss WASM; produces docs/agent150/tajika_samples.json)
- `python tools/agent150_replay.py` (reused user dates and exposure)
- `node tests/ASTRO_AGENT150_TAJIKA_TEST.js`, `bash tools/run_regressions.sh`
- `python tools/make_agent150_pdf.py OUTPUT.pdf` (requires existing ReportLab and fonts).
- New source src/predictions/analysis/a150_tajika.js; updated a147_resultant.js, a149_age_phaladesh.js, step2step_panchang.js, index, guide and dynamic loader.

## Remaining work
Independent event-specific validation with frozen rules and controls, true Tajika applying/separating aspect speed and combustion strength, other source variants, selected location for return, and browser integration testing. Do not use the present lunar/solar monthly method to assign event-specific percentages.
