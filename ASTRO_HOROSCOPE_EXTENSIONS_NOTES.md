# Horoscope extensions — implementation notes

- Added Uranus, Neptune and Pluto as outer-planet entries in the planet selector, horoscope table and Rasi chart. Swiss Ephemeris IDs are used when available; a low-precision Keplerian geocentric fallback is used otherwise. Outer planets are excluded from classical Vedic drishti calculations.
- Added optional AL (A1) and UL (A12) checkboxes next to Aspects. Markers appear on the Rasi chart and the planet table. A7/Darapada is shown in the summary when either Arudha overlay is enabled.
- Arudha calculation uses the standard seven-lord table and the classical 1st/7th-from-source exception. Scorpio/Aquarius co-lord strength adjudication is not automated; the configured traditional lord table is used.
- Added optional Gulika/Maandi display. Gulika is calculated from the beginning of Saturn’s one-eighth day/night segment and Maandi from its midpoint; ascendant is computed at those instants using the chart location, time zone and ayanamsha.
- Other upagrahas (Kaala, Mrityu, Artha Praharaka, Yama Ghantaka, Dhuma group) are not fabricated; they remain out of this release until their individual source conventions are implemented and validated.
- Jagannatha Hora reference: Horoscope, Arudha Padas, and Mandi/Gulika pages. This project does not copy its code or styling.
