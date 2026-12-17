# Jagannatha Hora comparison — Argala, Yogas, Doshas and calculator coverage

Base project: `html_node_review2_kp_video18_outer_planets_arudha_upagrahas.zip`

## Added in this update

### Argala / Virodhargala
- New `SHOW` checkbox: **Argala / Virodhargala**.
- Enabled on the currently selected Rasi/divisional chart; D-1 is the default natal chart.
- Click a sign cell in the chart to inspect that sign's four Argala positions and four opposing Virodhargala positions.
- Shows the source signs, classical grahas in each sign, planet degrees, and count comparison.
- Uses 2nd/4th/5th/11th as Argala and 12th/10th/9th/3rd as the corresponding obstruction.
- Counts Ketu in reverse zodiacal direction; Rahu and the other classical grahas are counted zodiacally. Outer planets and Lagna are not counted.
- Shows an equal-count warning rather than inventing a winner. The degree-quarter refinement and full strength adjudication are not yet automated.

### Yoga and Dosha comparison
- Added the 33-item source inventory supplied by the user: 19 General Yogas and 14 Further Classical Combinations.
- Added eight Dosha checks: Ganda Moola, Kala Sarpa, Ghata, Guru Chandala, Kalathra, Manglik, Pitru and Shrapit.
- Yoga panel now shows Total Yogas, Raja Yogas, General Yogas and Doshas Present, followed by the General, Further Classical and Dosha tables.
- Each table shows the condition, source effect summary, chart finding and one of four clear states: Present, Not present, Not evaluated, or unavailable through a missing dependency.
- Existing names are reused where possible (for example Sunapha/Sunaphaa, Anapha/Anaphaa, Durdhara/Duradhara, and Daridra/Dharidhra) to avoid duplicate yoga rows.
- Adverse combinations remain traditional reference flags, not factual conclusions about a person's health, lifespan, relationships or character.

### Rule coverage qualifications

Some supplied rules have multiple variants. The implementation labels the variant it actually checks. Examples:
- Bhaarathi, Krisanga, Yuddha Marana and Mathibhramana remain **Not evaluated** because the full Navamsa/dispositor, dry-sign, Shashtiamsa/Maandi, or D1+D9 dependencies are not qualified.
- Vanchana Chora Bheethi currently checks the Lagna-lord/node-or-Saturn conjunction variant; Gulika variants are not included.
- Dharidhra, Bhratruvriddhi, Bandhu Bhisthyaktha, Maathru Naasa and Kapata check only the positional/conjunction variants listed in the on-screen condition; unimplemented aspect/Shashtiamsa variants are called out.
- Sathkalatra checks conjunction with Jupiter/Mercury; its aspect variant is not evaluated.
- Manglik uses the Lagna-only placement screen here; Moon/Venus checks and cancellation rules are not yet applied.
- Pitru uses a strict conjunction/occupancy subset; aspect-based variants are not included.
- Ganda Moola uses the six-nakshatra screen, not the narrower Gandanta-degree boundary test.
- Ghata and Kalathra are listed but Not evaluated because the supplied comparison excerpt did not define a reproducible rule.
- Kala Sarpa uses the all-seven-classical-planets enclosure check; it does not claim every school uses the same boundary/orb convention.

## Audit of the linked calculator list against this project

| Reference calculator | Project coverage | Remaining gap |
|---|---|---|
| Birth Chart & Horoscope | Present | Keep birth details and chart-source provenance visible. |
| Planetary Positions | Present | Review table parity for every displayed body and divisional chart. |
| Vimshottari Dasha | Present | Existing multi-level Dasha explorer remains in place. |
| Planetary Strength (Shadbala) | Present | Shadbala module exists; validate all six strength components and display conventions separately. |
| Ashtakavarga | Present | BAV/SAV calculation and chart overlay exist. |
| Arudha Padas | Partial | AL/A1, UL/A12 and A7 are exposed; complete A1–A12 table and graha arudhas are still outstanding. |
| Argala & Virodhargala | Added | Sign click details are available; degree-quarter and strength tie-break refinement remain. |
| Yogas & Doshas | Expanded / partial | 33 supplied yoga checks and eight dosha rows are present; several source variants are explicitly Not evaluated or partial. |
| Longevity (Ayurdaya) | Missing | No separate 20-check Ayurdaya reference inventory is present. The reference page describes 20 checks and four result states, but the individual check names are not exposed in its readable page text; do not invent them. Pindayu, Nisargayu and Amsayu are not implemented. |
| Planetary Transits (Gochara) | Present | Transit chart and timeline exist. |
| Sade Sati & Saturn | Present | Sade Sati/Dhaiya logic and Saturn transit shading/details exist. |
| Sarvatobhadra & Kalachakra | Missing / partial | Sudarshan Chakra exists, but it is not a replacement for Sarvatobhadra Chakra or Kalachakra. |
| Sahams & Sphutas | Partial | Tajaka Sahams are present; a comprehensive Sphuta calculator is not identified. |
| Mandi & Gulika | Partial | Gulika and Maandi are calculated; Kaala, Mrityu, Artha Praharaka, Yama Ghantaka and the Dhuma group remain outstanding. |

## Validation performed

- `node --check` passed for `assets/js/main.js`, `src/features/yogas/jh_reference_yogas.js`, `src/features/yogas/yoga_engine.js` and `src/predictions/ui/panel_worker.js`.
- `tests/JH_ARGALA_YOGA_COVERAGE_TEST.js` passed, including 33/19/14 yoga inventory counts, eight Dosha rows, sign-count Argala/Virodhargala comparison, and unknown-state handling.
- Yoga worker smoke test rendered the four summary tiles, both yoga tables and the eight-check Dosha table.
- `tests/HOROSCOPE_EXTENSIONS_TEST.js`, `tests/KP_PREDICTION_15_TEST.js`, `tests/KP_PREDICTION_RELATIONSHIPS_TEST.js`, `tests/MUHURTA_LIVE_CLOCK_TEST.js`, `tests/partner_comparison_muhurta_heatmap.test.js`, `tests/partner_comparison_muhurta_ui.test.js` and `tests/step_by_step_test.js` passed.
- No live browser test with a real birth chart was performed in this update.

## Shared engine update — 2026-12-15

The application now has a shared calculation layer at `src/core/jyotish_shared_engine.js`. Horoscope Argala and Arudha, and Yoga rule helpers use the shared sign/house/lord functions. A1–A12 plus Surya/Chandra house-based Arudha rows are available through Horoscope → SHOW → All Arudhas. Argala adds quarter-rule matching and a separate Vipareeta Argala flag. Scorpio/Aquarius co-lord adjudication, graha arudhas, and exact Ayurdaya inventory/formulas remain explicitly outstanding; see `SHARED_JYOTISH_ENGINE_ROADMAP.md`.
