# Jagannatha Hora / Shared Jyotish Engine Source Audit

## Implemented and source-linked

| Topic | Source basis | Application status |
|---|---|---|
| Bhava Arudhas A1–A12 | P.V.R. Narasimha Rao, *Vedic Astrology: An Integrated Approach*, §9.2 | Shared engine; all twelve padas |
| Graha Arudhas | Same, §9.5, pp. 94–96 | All nine grahas |
| Stronger owned sign | Same, §15.5.2, pp. 204–205 | Applied to dual-owned grahas |
| Scorpio/Aquarius co-lord | Same, §15.5.1, pp. 202–203 | Hierarchical selection with explicit reasons |
| Rasi Drishti | Same, §10.3, pp. 102–103 | Shared helper for sign-strength selection |
| Argala/Virodhargala | Same, §10.5 and related Argala discussion | Four pairs, all 12 targets selectable |

Reference PDF: https://www.vedicastrologer.easyhoma.org/articles/vedic_astro_textbook.pdf

## Co-lord hierarchy implemented

1. If one co-lord occupies its own sign, select the other.
2. Compare number of planetary conjunctions.
3. Compare Jupiter, Mercury and dispositor Rasi Drishti contacts.
4. Prefer exalted planet if the previous comparison ties.
5. Compare modality of occupied signs: dual, fixed, movable.
6. For Arudha-related selection, compare advancement in sign; Rahu/Ketu advancement is measured from the end.

This is a documented source-specific convention, not a claim that every Jyotish lineage uses the same hierarchy. Missing positions and unresolved ties are not silently guessed.

## Graha Arudha owned-sign selection

For dual-owned planets, compare the two owned signs using:
1. Number of occupants.
2. Jupiter, Mercury and sign-lord Rasi Drishti contacts.
3. Exalted planets occupying the sign.
4. Lord's odd/even parity relative to the sign.
5. Sign modality.
6. Advancement of the sign lord (nodes from sign end).

The source gives examples for each of the nine Graha Arudhas and defines the 1st/7th exception.

## Not yet implemented

- Complete all Upagrahas beyond Gulika and Maandi.
- Full Sarvatobhadra and Kalachakra calculators.
- Remaining Sahams and Sphutas.
- Source-complete Ayurdaya inventory; do not infer missing checks or produce lifespan outputs.
