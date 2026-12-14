# Spouse Name & Akshara Analysis

## Purpose
Adds an exploratory spouse-name syllable analysis to Partner Comparison. It calculates each visible profile independently from its D1 and D9 natal charts.

## Primary existing method
The Partner Comparison panel reuses the project’s existing, separately tested `SPOUSE_NAME_EXT` implementation as its primary method. That method calculates Upapada Lagna, the 7th lord’s Nakshatra and star-lord chain, the star lord’s dispositor, the 7th from Venus, and candidate syllables using the source’s akshara group logic. The same method is already used elsewhere in the application; this addition exposes it for each profile in Partner Comparison rather than duplicating its rules.

## Independent cross-check indicators
- D1 7th lord: primary traditional indicator.
- Jaimini Darakaraka: primary supporting indicator using the seven-Chara-Karaka convention (Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn; lowest in-sign longitude is DK; Rahu excluded).
- D1 7th-house occupants: supporting indicators.
- Venus and Jupiter: both shown as natural spouse significators without assuming a gender-specific rule.
- D9 7th lord: cross-check only.

Each planet's sidereal longitude is mapped to one of 27 Nakshatras and four Padas, then to the application's traditional naming syllable table. Repeated cross-check syllables are surfaced as convergence, not as a probability or accuracy score. The project's existing source-method candidate syllables are also included when comparing an entered actual name.

## Optional actual-name comparison
A user may enter an actual spouse name in Roman transliteration. The feature compares the first written sound against the candidate strings. This is a simple transliteration check, not multilingual phonetic transliteration; native-script spelling variants may not match.

## Limitations
- There is no established, scientifically validated accuracy rate for predicting an exact spouse name from a horoscope.
- Traditions vary in their choice of indicators, Chara Karaka convention, and syllable transliteration. The current implementation explicitly uses seven Chara Karakas and the included 27 x 4 syllable table.
- D9 is used only as a cross-check; it does not prove a name.
- Results depend on correct birth time, place, timezone, ayanamsa, and ephemeris.
- The result is a research aid and must not be presented as an identity match, certainty, or marriage decision rule.


## Nakshatra calculation verification update
The Partner Comparison cross-check table now exposes the chart (D1/D9), normalized sidereal longitude, Nakshatra, Vimshottari Nakshatra lord, Pada, and the selected Chandra-akshara syllable for each indicator. The table uses the same explicit North-Indian 27 × 4 akshara convention as the existing `SPOUSE_NAME_EXT` module. Regional tables and transliterations differ; this is not a universal phonetic mapping. The seven-karaka Darakaraka convention remains explicitly stated and is not silently mixed with an eight-karaka convention.

Automated regression coverage enumerates all 108 Nakshatra-Pada cells, verifies pada transitions and 0°/360° wraparound, checks invalid numeric input, confirms Nakshatra-lord output, and checks that D1 and D9 indicators are labeled separately. This validates the software mapping against the declared table; it does not validate predictive accuracy.


## Actual-name phonetic comparison update
The optional name comparison now accepts Roman transliteration/IAST and Devanagari input. Roman diacritics are normalized (for example, ś/ṣ to sh and ṭ/ḍ/ṇ to t/d/n). Devanagari is converted with a small consonant, vowel, and matra transliteration table before comparing the opening sound with generated aksharas. The comparison is an approximate opening-syllable match; it is not a full transliteration engine, does not cover every Indian script or regional pronunciation, and cannot establish identity or compatibility. A non-match is explicitly not treated as a negative relationship result.

Regression cases include Devanagari `चूड़ामणि` → `chu`, `छाया` → `chh`, `शिव` → `sh`, and IAST `Śānti` → `sha`, plus a negative-match safety assertion.


## Business hiring Muhurta Akshara table

The Business > Hiring New Staff scenario uses the 27-row, four-Pada syllable table supplied for that feature. It displays all four syllables for the selected Muhurta Nakshatra and highlights the selected Pada. This hiring helper is separate from spouse-name inference and is a traditional supplementary cross-check, not an employment eligibility criterion. Automated tests verify all 108 cells.
