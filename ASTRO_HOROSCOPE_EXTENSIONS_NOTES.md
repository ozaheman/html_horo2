# Horoscope Extensions — Implementation Notes

## Planetary extensions
- Uranus, Neptune and Pluto are included in the horoscope planetary selector and chart position data.
- Swiss Ephemeris IDs are preferred when available; a low-precision geocentric fallback is used otherwise.
- Outer planets are not included in the traditional nine-graha Argala calculations.

## Arudha extensions
- Shared engine computes A1–A12 and the Surya/Chandra reference Arudha tables.
- Scorpio/Aquarius co-lord resolution now uses the documented source-specific hierarchy; missing positions or unresolved ties return `not_evaluated`.
- Nine Graha Arudhas are calculated and can be displayed with Horoscope → SHOW → `Graha Arudhas (9)`.
- Graha Arudha owned-sign strength uses the documented occupancy, Rasi Drishti, exaltation, parity, modality and longitude hierarchy.

## Upagrahas
- Gulika and Maandi are calculated using the birth location, local sunrise/sunset, day/night eight-part division and selected convention.
- Other Upagrahas are not yet implemented in this package.

## Argala
- All 12 signs are selectable in the Argala detail panel; tapping a chart cell also selects its sign.
- Calculation uses the currently active chart data for the supported divisional chart selector.
- Counts and quarter matches are shown as diagnostics; they are not a complete planetary strength adjudication.

## Verification boundary
- Automated tests cover shared-engine calculations, advanced Arudha examples, Argala/Yoga integration and key KP/Muhurta regressions.
- No live browser session with a real birth chart has been completed in this package build.
