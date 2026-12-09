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
