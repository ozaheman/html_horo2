# Agent 34 — source-linked Natal Phaladesh (फलादेश)

## Open
Predictions → **Natal Kundli · narrative & how calculated** (same existing mode). The new Phaladesh section precedes KP promises, and an integrated Phaladesh paragraph is added to each existing house narrative. Existing D1+D9/D10, Bhavat Bhavam, Rashi Tulya, KP Sub/SSL, Dasha, event timeline, and SBC are preserved. It only calculates when this mode is analyzed, rather than at application startup.

## Evidence shown
- All nine planets and Lagna, sidereal sign/degree, element/modalities, Nakshatra and pada, Navamsa sign, sign & star lords' actual D1 houses, each planet's karaka themes and whole-sign occupied/owned houses.
- Five Baladi states (6° segments, reversed in even signs); exact exaltation and debilitation points; moolatrikona degree intervals (Moon and Mercury overlap the exaltation-sign flag, kept distinct), own/friendly/neutral/enemy signs. Sign-sandhi warning within 1° (presentation convention).
- Directed Naisargika, Tatkalika and Panchadha friendship among the seven classical planets, with own and missing data distinguished. No unsupported universal node friendship, sign ownership, exaltation or debility claim.
- Fixed-orb Astangata uses the pre-existing app thresholds (Moon 12, Mars 17, Mercury 14, Jupiter 11, Venus 10, Saturn 15 degrees; strictly less than the orb). Direct/retrograde-dependent variants remain unimplemented here.
- Natal longitudes and measured natal speed; on computed profiles, Swiss ecliptic speed/latitude are accepted only when the computed longitude matches the selected D1 (≤0.02°). Stored reference profile speeds remain separate and do not mix with computed positions. Approximate ephemeris uses a labeled six-hour finite difference when positions agree. If Swiss is requested and absent, no approximate substitution. Vakri, direct and near-stationary (≤0.01°/day), fast and atigami (direct ≥1.5× planet's app mean daily motion, not the full classical eight-motion determination). Speed alone does not establish auspiciousness.
- Yuti same-sign associations, separately identified cross-sign proximity ≤5°, and eligible five-planet longitudinal Graha Yuddha candidate separation ≤1°. Where available, both ecliptic latitudes, and the northern planet, are reported. No final victor, loser or strength transfer is invented; the cited Brihat Samhita account considers size, light and other conditions. Luminaries and nodes excluded from the five-planet war screen.
- All 12 houses, natural benefic/malefic, conditional Mercury (same-sign association convention), Moon phase convention and full Parashari sign drishti (seven classical planets; Mars also 4th/8th, Jupiter 5th/9th, Saturn 3rd/10th; no disputed node aspects). House ownership lists Lagna/trines and dusthanas separately, not a definitive functional-benefic verdict. Mixed influences and incomplete records stay visible. All color indications are an app evidence convention, not validated predictions.
- Selected PD8 house and PD18 two-planet verse themes are explicitly registered; general sign, karaka, star and other pair narratives are original thematic synthesis. The full historical text, its deterministic diagnoses, appearance/mortality claims, investment outcomes and social stereotypes are deliberately not reproduced. No actual outcome prediction is verified.

## Shadbala implementation
The prior app SHADBALA module is a simplified four-factor estimator, not the six classical strengths. This mode uses a separate transparent classical partial calculation and never mislabels the legacy score as rupas.

| Component | Status / calculation |
|---|---|
| Sthana | Partial: exact Uccha (shortest distance from the exact debility point ÷ 3); Kendradi positional 60/30/15; qualifying D1/D9 sign parity 15 each; qualifying Drekkana 15. Saptavargaja remains unchecked. |
| Dig | Exact angular-distance formula using the weakest angle (IC/MC/Asc/Desc as appropriate), from the production sidereal angle calculations when Lagna agrees within 0.05°. No fake equal-sign substitution. |
| Kala | Partial: base Paksha (shortest Sun–Moon difference ÷ 3 or complement to 60); before variant Moon and association adjustments. Other timing components not computed. |
| Cheshta | Measured motion category shown separately; classical full Cheshta strength not computed. |
| Naisargika | 60/7 times the traditional seven-planet ranking, Saturn through Sun. |
| Drik | Whole-sign shubh/ashubh contacts shown; exact weighted aspect strength not computed. |
| Total | Not available; no war-transfer or full-six-fold total fabricated. Stored original profile strength value displayed as source data only, not validated or combined. |

## Source register
The in-report bibliography includes clickable chapter references and abbreviated source IDs at each trace. Chapter numbering can vary by edition. Read the underlying work rather than treating the app's narrative as a direct Sanskrit translation.
- Mantreswara, Phaladeepika, chapters 1, 2, 4 (vv. 2–7), 8, 9, 15 and 18. Online Sanskrit and translation, Granthalaya: https://nithinpalal.com/granthalaya/jyotisha/phaladipika/1 (navigate chapters).
- Brihat Parashara Hora Shastra, ch. 3 vv. 49–58, 26 v. 4, 27 vv. 1–14 and 19–22; ch. 45 v. 3. Read https://vedicpupil.in/library/books/brihat-parashara-hora-shastra/chapter-3 and https://www.santkosh.com/library/books/brihat-parashara-hora-shastra/chapter-45.
- Varahamihira, Brihat Samhita, Iyer 1884 edition online, chapter 101 (birth-star descriptions specific to natal Moon; generalized as a symbolic lens for other planets) and ch. 17 vv. 9–12 (planetary conjunctions). https://www.wisdomlib.org/hinduism/book/brihat-samhita/d/doc229365.html and https://www.wisdomlib.org/hinduism/book/brihat-samhita/d/doc228918.html.

## Validation
70/70 automated regression programs passed. New synthetic tests and Swiss/WASM integration rerun after final boundary rounding and latitude display hardening. Tests cover every exact pada boundary and its preceding side, sign-/degree-based dignity, D9, odd/even avasthas, directed friendships, combustion wraparound and thresholds, conditional Mercury, phase, motion, graha-yuddha candidate and node exclusion, natural aspects, partial Shadbala, degraded data, static/computed separation, and UI wiring. 
Actual reference profile: nine Swiss-verified natal speeds, 13 directed full sign aspects, five pairs, no war candidates, seven selected PD8 house themes, seven classical strength records. D9, nakshatra lord and motion validated independently against the production computations. Original input not mutated.
The standalone HTML report is in docs/validation/ASTRO_AGENT34_NATAL_PHALADESH_PREVIEW.html and computed evidence is in docs/validation/ASTRO_AGENT34_NATAL_PHALADESH_SWISS.json. Interactive browser layout not tested; installed Chromium wrapper lacks its executable. Automated numerical and HTML checks are not evidence of the predictive validity of astrology.
