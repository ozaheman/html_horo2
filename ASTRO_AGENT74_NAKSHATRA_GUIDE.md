# Agent74 — Detailed Nakshatra analysis in Step-by-Step

## Integration
The Step-by-Step Panchang report now appends a dedicated **Agent74 · Detailed Janma Nakshatra & Navtara Analysis** section after Birth & Panchang Details. It uses the natal sidereal Moon longitude supplied to `STEP2STEP_PANCHANG.analyze`.

## Seven expandable steps
1. Birth-star calculation: 27 equal spans of 13°20′ and four padas of 3°20′ each; Pada Navamsa sign and lord are calculated from the 3°20′ navamsa divisions.
2. Nakshatra nature and life themes: reads the existing `NAKSHATRA_PERSONALITY` data when available.
3. Pada/Charan: reports the calculated Navamsa and explicitly abstains from inventing missing source-specific pada narratives.
4. Nine-fold Navtara: counts inclusively from the Janma Nakshatra and lists all three stars and their lords for each Tara group. Sampat is the 2nd Tara and Atimitra the 9th; the respective planets are derived from the first star of those groups (the 11th/20th and 18th/27th positions repeat the same nine-lord sequence).
5. Paya, Mukh, Gana, Yoni, Nadi, etc.: shows only fields explicitly present in the supplied reference. Gandamool is flagged for Ashlesha, Magha, Jyeshtha and Mula, without fatalistic claims.
6. Remedies and practical discipline: reports available source mantras where documented, the source master-table Sampat/Atimitra planets, and behavioural guidance. No gemstone prescription is generated.
7. Prediction integration: explains how event-date transiting Moon Tara can be cross-checked with Dasha, KP and divisional-chart promises. Tara is not converted into a probability or standalone event trigger.

## Source handling
`docs/research/nakshatra-predictions.md` is the supplied reference. The app also uses the already bundled `nakshatra_personality_data.js` dataset for its personality summaries. Missing source fields remain unassigned. The source's devotional and behavioural remedies are presented as traditional practices, not guarantees or professional advice.

## Files changed
- `index.html`: loads the Agent74 module.
- `src/predictions/nakshatra/nakshatra_step2step_ext.js`: new report renderer and calculation helpers.
- `src/core/step2step_panchang.js`: appends the report to Step-by-Step.
- `tests/ASTRO_AGENT74_NAKSHATRA_TEST.js`: boundary, Navtara and rendering regression tests.

## Validation
- Node syntax checks: passed for the new module and patched Step-by-Step engine.
- Unit/smoke tests: passed for boundary longitudes, all 27-star wraparound, Pada values, Tara star groups, Sampat/Atimitra derivation, and missing-Moon handling.
- Full live browser regression: pending; this execution environment does not provide an interactive browser session.
