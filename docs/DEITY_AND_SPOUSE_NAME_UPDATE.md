# Deity, spouse-name and step-by-step update

## New files
| File | Global | Shows in |
|---|---|---|
| `src/predictions/deity/deity_ext.js` | `DEITY_EXT` | Jaimini panel, Business panel (D10 only), Step-by-Step tab |
| `src/features/marriage/spouse_name_ext.js` | `SPOUSE_NAME_EXT` | Marriage panel, Jaimini panel |
| `src/predictions/analysis/step_by_step_ext.js` | `STEP_BY_STEP_EXT` | Disease panel, Business panel, Step-by-Step tab |
| `tests/deity_test.js`, `tests/spouse_name_test.js`, `tests/step_by_step_test.js`, `tests/integration_smoke_test.js` | | `node tests/<name>.js` |

Edited: `index.html` (3 script tags), `marriage.js`, `assets/js/main.js` (disease and business hooks), `predictions_ui.js` (step2step), `jemini_prediction.js` (Jaimini panel).

## Sources and what was taken
- **Deities (PDF, Ishta Devta):** AK, then Karakamsa (AK's D9 sign), then planets in the 12th from it (else its lord); planet-deity tables (general, Jaimini sutras, BPHS avatars, Navadurga/Mahavidya); Jaimini sutra and BPHS ch.33 pairings; Jyotirlinga by tithi sign and by Sun sign.
- **Deities of the Dasamsa chart (SueAnn McKean slides):** ten amsha deities (odd signs forward from Indra, even signs reversed), their career functions, Karmesha rule, Sun and Saturn check.
- **Vedic Siddhanta (spouse first alphabet):** Upapada rules, 7th lord's nakshatra / pada / star lord / dispositor, akshar table, direction, two-part name hint, 6th lord denial.
- **Lecture notes already supplied (md files):** Rule 1 / Rule 2 audit, +/- ledger, maraka and nakshatra purusha, karma and sanghatik nakshatra, 73rd navamsha, deeptamsha, D3 effort test, dasha trikona vs trik.

## Verified in tests
- 16 amsha-deity checks against the 11 slide charts; both Ishta Devta worked examples; both spouse-name case studies (Swati group gives R; Hasta group contains Na, dual sign gives the two-part hint); UL example (Aries lagna, Jupiter in Leo = Capricorn); lecture's Cancer-lagna maraka example (Mercury 3/12, Saturn 7/8, both pointing to the legs); the Libra-lagna 73rd navamsha double booster; deeptamsha 11 vs 10.5 and 4 vs 7.5.

## Where the sources disagree or the code is interpretive
1. **Slide mismatches:** Lennon (slide says Agni lagna; D1 longitude Pi 27°12' gives Indra) and Modi's lagna (slide says Ananta; Sc 16°12' gives Varuna). The other charts match, so the D1-degree method is kept.
2. **Spouse first letter:** the source's two cases take the letter from the whole akshar group of the star lord's nakshatra, not strictly the pada letter (Hasta pada 1 is "Pu" but the name starts with "Na"). The panel scores the group, the pada letter and other clues and shows the reasons. It is a pointer, not a name.
3. **Direction and "where you meet":** direction by sign (Aries/Leo/Sagittarius east ...) is the standard table; the house-to-meeting-place wording is derived, marked as such in the panel.
4. **Body parts:** two schools are shown (Book of Nakshatras and the Nakshatra Tak list). Convergence uses the video list first, then the book.
5. **Planets in UL:** Moon, Venus, Ketu, Jupiter, Saturn are from the source; Sun, Mars, Mercury, Rahu are marked "derived".
6. **Jaimini marriage update zip:** `jaimini_marriage_update.zip` was not in the upload, so none of its files were used. This project already has `JAIMINI_RULES_EXT` (aspects, argala, GK influence); Upapada and the deities were added beside it. The KP 7th-cusp promise, Nitin Kashyap UL rules, candidate Chara Dasha and karana-at-birth from that update are NOT in this build.
7. Not run in a browser: all checks are Node tests of the modules and the HTML they return.
