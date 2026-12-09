# Rules added from the YouTube transcripts

Added to the app panels from the transcripts you supplied. Each item says whether it was **new** or **updated** (existing code extended) and where it shows in the app.

## Jaimini panel (`src/predictions/jaimini/jaimini_rules_ext.js`, hooked in `jemini_prediction.js`)
Source: Saral Jyotish (V P Goel), Astrologer Amit Bose.
| Item | Status | Notes |
|---|---|---|
| How Jaimini (rashi) aspects work, with a sign-by-sign table | New text; the aspect maths already existed | Movable aspects fixed except the adjacent one; fixed aspects movable except the adjacent one; dual aspects other duals. |
| GK (Gnatikaraka) influence | Updated (a basic GK/Rahu/Ketu check existed) | Adds "is GK inside a Raja Yoga?" (success after struggle) versus "GK outside the yoga but afflicting AmK" (success blocked), the karaka areas GK touches, and the exalted/debilitated GK note. |
| Success formulas in D1, D9, D10 | New | Raja yoga among AK, AmK, PK, DK and 5th lord; Moon-Venus link and number of planets supporting the Moon; benefics 2/4/5 from AmK; AmK in 3rd/6th with malefic aspect or argala; equal planets in lagna and 4th; AmK in kendra/trikona/11th from AK; benefic with AmK. |
| "Rising chart" test (D9/D10 with more yogas than D1) | New | Compares the five formulas that do not need the divisional ascendant. |
| GK in each Chara Dasha | New | Dasha sign becomes the 1st house; houses where GK sits or which it aspects: 2 savings, 6 receivables, 11 profit, 4 peace/home, 7/10 clients/career, 1 mind, 3 network, 12 losses. Marks the active dasha. `gkHousesFromSign()` repeats it for any antardasha sign. |
Checked against the lecture's own worked example (GK in Aries): Taurus dasha gives houses 12 (sits), 4, 7, 10; Aquarius antardasha gives 3 (sits), 1, 7, 10. The code returns exactly these.

## Marriage panel (`src/features/marriage/marriage_rules_ext.js`, hooked in `marriage.js`)
Source: Shri Astrology World (Acharya Shrikant Sharma). **New**: spouse temperament by 7th-house planet (Moon, Mercury, Venus, Jupiter, Mars, Rahu, Saturn, Ketu), mediator from the 7th sign counted from Venus, distance by that sign's modality, D9 7th house for looks, first to fourth marriage from D9 houses 7, 9, 11, 1. The existing 7th-house, Bhavat Bhava, timing and KP marriage rows are untouched.

## KP panel (`src/predictions/kp/KP_wealth_rules_ext.js`, new block in the Wealth stage)
Source: KP Astrology Decodes with Harish. **Updated** (KP Part 12 already listed planet + star-lord houses): per-planet verdict where the star lord overrides the planet, "H11 alone gives no money", Mahadasha-first check for the running dasha, and the meaning of each money and loss house (6th biggest, 8th worst, then 5th, then 12th).

## Nakshatra, karana and Pancha Pakshi (`src/predictions/nakshatra/`, new block in the KP "References" stage)
| Item | Source | Status |
|---|---|---|
| Birth-nakshatra personality (27) | Astro Arun Pandit | New. 1-18 detailed; 19-27 only the short summary that was supplied. Empty fields mean the source is silent. |
| Gandmool by pada | Astro Arun Pandit plus published classical tables | New. Both readings shown; conflicts listed. |
| Nine-Tara: Vipat, Pratyari, Vadha | Nakshatra Tak | New (the app only had Tarabala). Lords, nakshatras, days, dates, colours, trees, gemstone rule. Checked: Uttara Bhadrapada gives Ashwini/Magha/Moola (Ketu), Krittika/Uttara Phalguni/Uttara Ashadha (Sun), Mrigashira/Chitra/Dhanishta (Mars), as in the lecture. |
| Birth karana personality (11) | Astro Arun Pandit | New (the app only had the muhurta use of karanas). |
| Pancha Pakshi birth bird and the five bird types | Astro Arun Pandit plus two published tables | New. |

## Bhava Chalit (`src/predictions/kp/chalit_rules_ext.js`, new block in the KP "References" stage)
Source: Nakshatra Tak (Aditya Dwivedi). **New**: table of Rashi vs Chalit house for the nine planets, and the lecture's rules: area of activity, benefic into kendra/trikona, planet into 6/8/12, yoga and dosha stability (Gajakesari, Angarak, Moon/Sun-Rahu, Dharma-Karmadhipati), dasha lord's Chalit house, Lagna lord into 6/8/12, bhava sandhi, transits on Chalit houses, full or partial Manglik. Checked on the lecture's example (Mars Rashi 1st, Chalit 12th). The lecture contradicts itself on a dosha present only in Chalit (first "no meaning", then "result nearly exhausted"); both statements are shown and flagged. The 1.5-degree sandhi orb is this app's choice. Manglik houses used: 1, 2, 4, 7, 8, 12.

## Karma (10th) and Sanghatika (16th) nakshatra, bilingual EN/HI (`src/predictions/nakshatra/karma_sanghatika_ext.js`)
Source: Nakshatra Tak (Pt. Aditya Dwivedi), videos on the 10th and 16th nakshatra. **New**; the Moon's nakshatra is the starting point and the 27-row table was checked against the transcript (Ashwini to Magha, Mrigashira to Chitra, Anuradha to Uttara Bhadrapada, Moola to Ashwini, Revati to Ashlesha).
| Panel | What shows |
|---|---|
| Prediction (KP "References" stage) and Step-by-step panchang | Karma star and its lord, the lord's house with the 12-house result and what happens when it is afflicted, 10th-lord check; Sanghatika star, planets sitting in it, lord in 6/8/12, maraka link, running dasha; all 12 house results, 7 rules and the planet-wise table (collapsed). |
| Gochar | House lords crossing the Karma star (lagna, 2nd, 3rd, 4th, 5th, 6th, 8th, 9th, 10th, 12th lords) and the Sanghatika star (all 12 lords); Moon in either star today; malefic or benefic transit in the Sanghatika star. |
| Forecast | Karma/Sanghatika lens for the running Mahadasha and Antardasha plus the same transit checks. |
Operational choices (the lecture describes these in words): a lord is "afflicted" if debilitated, combust, or in the same sign as Saturn, Mars, Rahu or Ketu. Pushkara and death-degree navamsha tests for the Sanghatika lord are not computed. Maraka planets = lords of two of the 2nd, 3rd, 6th, 7th, 8th, 11th, 12th, plus Sun or Moon when they own the 2nd or 7th. Karma-star transit rules were only given for 10 of the 12 house lords (none for the 7th and 11th); the app shows nothing for those.
The language follows the A / अ toggle (`I18N.current`) and the panel re-renders on `i18nchange`.

## End-of-life tendencies in the Disease panel (`src/predictions/analysis/end_of_life_ext.js`), bilingual EN/HI
Source: Nakshatra Tak "Mrityu kab, kahan, kaise hogi". **New**: place from the modality of the 8th sign (away from home, at home, on the way or in hospital), kind of final illness from the 8th sign and planets in the 8th (Sun/Leo, Moon/Cancer, Mars/Aries-Scorpio, Mercury/Gemini-Virgo, Jupiter/Sagittarius-Pisces, Venus/Taurus-Libra, Saturn-Rahu/Capricorn-Aquarius), and ease or difficulty at the end from malefics (Sun, Mars, Saturn, Rahu) and benefics (Jupiter, Venus, Mercury, waxing Moon) in the 8th. The card has its own A / अ toggle and the disease panel re-renders when the language changes.
**Left out on purpose: the death year or period.** The lecture's timing formula averages the age of the birth weekday with an age for the birth sign and then matches the 2nd/7th/8th lord dashas. The transcript gives only the weekday ages (listed for reference on the card) and one sign example (Pisces 61), so the formula cannot be applied without guessing the other eleven values, and the app does not output death dates. If you hold the sign-wise table from Jataka Parijata or Saravali, tell me and I can decide with you how it should be shown.

## Language coverage
New modules from this round are fully bilingual. The existing report text of the Disease panel and the earlier extension modules (Jaimini, marriage, KP wealth, Chalit, birth nakshatra/karana/Pancha Pakshi) are still English only; `I18N.t()` only swaps the words in its small dictionary.

## Research notes (what the transcripts did not give, or got different)
- **Pancha Pakshi nakshatra-to-bird table** is not in the lecture. Taken from two published tables that agree (Shukla: Ashwini-Mrigashira Vulture, Ardra-Purva Phalguni Owl, Uttara Phalguni-Vishakha Crow, Anuradha-Uttara Ashadha Cock, Shravana-Revati Peacock; Krishna reversed: Peacock, Cock, Crow, Owl, Vulture). Other schools differ. Friend/enemy lists were left out because the two sources contradict each other.
- **Karana lords**: the seven movable lords and deities in the lecture match Brihat Samhita and standard panchang texts. Shakuni = Rahu / Kali appears in one table. Lords of Chatushpada, Naga and Kimstughna are not confirmed by other sources and are marked unverified.
- **Gandmool**: the lecture and the common classical tables agree for Ashlesha, Magha and Moola pada 1-3, and differ for Ashwini pada 1, Moola pada 4, Jyeshtha pada 4 and Ashlesha pada 1.
- **Standard rules the lecturers assume but do not state**: Jaimini argala houses (2, 4, 11 and 5th secondary; obstructions 12, 10, 3, 9), 5th lord for Scorpio and Aquarius (Mars, Saturn), date numbers for planets other than Sun, Mars and Ketu. Marked STANDARD or "not stated in the lecture" in the app text.

## Not added
- **Pancha Pakshi daily time cycle** (Rule, Eat, Walk, Sleep, Die by yama): needs sunrise/sunset and bird-activity tables not in the sources.
- **Nakshatras 19-27 detail and Jyeshtha/Vishakha/Anuradha men/women/career text**: the supplied summary does not contain it.
- **Fourth video ("naam se jaane pati patni me kiski mrityu pehle")**: the transcript text you pasted says it has no captions, so nothing from it was used.
- **ChatGPT share link**: the page returned no readable content, so nothing from it was used.

## Not tested
Everything was tested by loading the scripts in a stubbed browser and running the new functions on sample charts (and the lectures' own examples). The panels were not opened in a real browser. The KP wealth block needs real birth data (cusps) to run; its verdict logic was tested on mock rows.

## Deities, spouse name, step-by-step (see `docs/DEITY_AND_SPOUSE_NAME_UPDATE.md`)
| Item | Status | Where |
|---|---|---|
| Ishta Devta by Karakamsa, planet-deity tables, Jyotirlinga | New | Jaimini panel, Step-by-Step tab |
| D10 amsha deities, Karmesha career path | New | Jaimini panel, Business panel, Step-by-Step tab |
| Upapada, 7th-lord nakshatra chain, spouse first-letter clues | New | Marriage panel, Jaimini panel |
| Step-by-step disease reading with examples | New | Disease panel |
| Step-by-step business reading with examples | New | Business panel |
| 12-step live method | New | Step-by-Step tab |
