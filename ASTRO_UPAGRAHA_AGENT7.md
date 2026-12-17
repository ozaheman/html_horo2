# Agent 7 — Upagraha and Sensitive-Point Engine

**Status:** Core implementation delivered; live browser verification pending  
**Base:** Agent 6 `html_node_review2_kp_video18_shared_jyotish_engine_ayurdaya_agent6.zip`

## What changed

1. Added `src/core/upagraha_engine.js` (v1.0.0), a small shared calculator for the five Sun-longitude points in BPHS 3.61–64.
2. Extended `assets/js/main.js` to calculate the time-based points from the birth location's sunrise/sunset, local day/night and ascendant-at-segment times.
3. Expanded the Horoscope → SHOW → Upagrahas checkbox, chart overlay and planet table.
4. Replaced weekday-only sign placeholders in the marriage and AI-analysis code with calls to the canonical natal chart calculation.
5. Added `tests/UPAGRAHA_ENGINE_AGENT7_TEST.js` and updated the shared-engine roadmap and changelog.

## Calculation coverage

### Sun-longitude points — BPHS 3.61–64

All calculations use the natal sidereal Sun longitude, normalized to 0–360°:

- **Dhuma** = Sun + 4 signs 13°20′
- **Vyatipata** = 360° − Dhuma
- **Parivesha** = Vyatipata + 6 signs
- **Indrachapa** = 360° − Parivesha
- **Upaketu** = Indrachapa + 16°40′

The implementation includes a consistency check: Upaketu + 30° must return the original Sun longitude. The points are charted as special points, not inserted into the nine physical grahas.

### Time-based points — BPHS 3.66–70

- Divide the local daylight interval into eight equal portions. The first seven are ruled in weekday order; the eighth is unlorded.
- Divide the local night interval into eight equal portions. Its first ruler is the lord of the fifth weekday counted from the current Vedic weekday; the eighth is unlorded.
- The relevant planetary portion identifies Kaal (Sun), Mrityu (Mars), Ardhaprahara (Mercury), Yamaghantaka (Jupiter) and Gulika (Saturn).
- Gulika's longitude is the ascendant at the start of Saturn's portion, following BPHS 3.70.

### Mandi — Phaladeepika variant

The app now calculates a separate Mandi position using the weekday ghati tables in Phaladeepika 25.2–4, scaled to the actual day or night duration. The previously existing Saturn-segment midpoint position is retained and labeled separately as an application convention. The two are not silently merged.

## Missing-input and edge behavior

- Time-based points require birth date/time, latitude/longitude, sunrise/sunset and a valid ascendant calculation at the relevant times.
- If the existing sunrise/sunset solver cannot produce the required events (including unsupported polar day/night cases), time-based points return an explicit unavailable state.
- If the Sun longitude is absent, the five Sun-derived points remain `not_evaluated` while valid time-based points can still be returned.
- Pranapada (BPHS 3.71–74) is not yet calculated. The accessible passage specifies a vighati conversion and sign-dependent Sun adjustment, but the time-origin convention was not sufficiently explicit to implement without assumption.

## Tests run

Passed:

- `node --check src/core/upagraha_engine.js`
- `node --check assets/js/main.js`
- `node --check src/features/marriage/marriage.js`
- `node --check src/predictions/analysis/AI_prediction.js`
- `node tests/UPAGRAHA_ENGINE_AGENT7_TEST.js`
- `node tests/HOROSCOPE_EXTENSIONS_TEST.js`
- `node tests/JYOTISH_SHARED_ENGINE_TEST.js`
- `node tests/AYURDAYA_METHOD_REFERENCE_AGENT6_TEST.js`
- `node tests/JYOTISH_RULE_REGISTRY_TEST.js`
- `node tests/YOGA_DOSHA_CONSOLIDATION_AGENT4_TEST.js`
- `node tests/KP_PREDICTION_RELATIONSHIPS_TEST.js`
- `node tests/step_by_step_test.js` (16/16)
- `node tests/integration_smoke_test.js`

A headless Chromium load attempt timed out, so no live browser chart verification is claimed. This is a limitation, not a passed browser test.

## Sources

- Brihat Parashara Hora Shastra, Ch. 3, verses 61–74 (R. Santhanam translation): https://studylib.net/doc/25404924/brihat-parashara-hora-sastra
- Brihat Parashara Hora Shastra, Ch. 3, verses 61–64 and 66–74 (R. Santhanam translation PDF): https://www.horasad.com/download/ebooks/BRIHAT_PARASHARA_HORA_SHASTRA_1.pdf
- Phaladeepika, Ch. 25, verses 1–5 (G. S. Kapoor translation): https://www.panchanga.lv/wp-content/uploads/2020/06/Phaladipika_Shri-Mantreswara.pdf

These are calculation references. The interpretive statements traditionally attached to the points are not treated as scientifically established claims.

The legacy `tests/test_structure_validation.js` was also run and returned 40/42. Its two Yoga-count heuristic checks still fail because they report zero definitions in the modular Yoga files; the three files involved (`src/features/yogas/yoga_implementations.js`, `src/data/yogas_data.js`, and `tests/test_structure_validation.js`) are byte-for-byte unchanged from the Agent 6 base archive. The Agent 7 changes do not touch that legacy check.
