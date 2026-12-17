# Advanced Arudha and Co-Lord Implementation

## Delivered in this update

### Shared engine (`src/core/jyotish_shared_engine.js`)
- Version 1.1.0.
- Added a common Jaimini Rasi Drishti helper.
- Added Scorpio dual-lord resolution (Mars/Ketu) and Aquarius dual-lord resolution (Saturn/Rahu).
- Co-lord hierarchy: if one co-lord occupies its own sign, choose the other; otherwise compare conjunction count, Jupiter/Mercury/dispositor Rasi Drishti contacts, exaltation, occupied-sign modality, then advancement within sign (Rahu/Ketu measured from the end).
- If positions are missing or the full hierarchy remains tied, return `not_evaluated` instead of guessing.
- House Arudhas A1-A12 now use the shared co-lord resolver where applicable.
- Added all nine Graha Arudhas (Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu, Ketu).
- For planets owning two signs, choose the stronger owned sign using the source hierarchy: occupancy count; Jupiter/Mercury/sign-lord Rasi Drishti; exalted planets in the sign; lord in opposite odd/even parity; sign modality; lord advancement. For Rahu/Ketu, advancement is measured from the end of the sign.
- Graha Arudhas use zodiacal counting and the source's 1st/7th exception.

### UI (`index.html`, `assets/js/main.js`)
- Added `Horoscope → SHOW → Graha Arudhas (9)` checkbox.
- When enabled, nine graha arudha markers appear on the active divisional chart and a nine-planet summary appears in the planet table.
- Existing AL, UL, A1-A12, Surya Arudhas, Chandra Arudhas, Argala, Yoga, KP and Muhurta features remain in place.

## Source basis and scope

Primary implementation reference: P.V.R. Narasimha Rao, *Vedic Astrology: An Integrated Approach*, §9.5 (Graha Arudhas), pp. 94–96, and §15.5.1–15.5.2 (stronger co-lord / stronger owned sign), pp. 202–205. The same work defines Rasi Drishti in §10.3, pp. 102–103.

The source's co-lord hierarchy is purpose-specific and is not a universal resolution for every Jaimini/Parashari lineage. This implementation labels the hierarchy in the result metadata and does not silently substitute a different lineage.

## Validation

- `node --check src/core/jyotish_shared_engine.js`
- `node --check assets/js/main.js`
- `node tests/JYOTISH_SHARED_ENGINE_TEST.js`
- `node tests/JYOTISH_ARUDHA_ADVANCED_TEST.js`
- `node tests/JH_ARGALA_YOGA_COVERAGE_TEST.js`
- KP Part 15, KP relationships, Muhurta live clock, partner Muhurta UI/heatmap and step-by-step regression tests.

No live browser session with a real birth chart was completed in this update.

## Remaining work

1. Add user-selectable lineage profiles for Arudha exceptions / co-lord hierarchy.
2. Complete Graha Arudha chart decluttering and per-marker detail popovers.
3. Implement remaining Upagrahas and verify sunrise/sunset edge cases.
4. Continue with source-verified Ayurdaya inventory; do not estimate lifespan from incomplete rule coverage.
5. Complete Sarvatobhadra, Kalachakra and Saham/Sphuta calculators.
