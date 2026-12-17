# Agent 15 — SBC current-transit engine and source evidence

Date: 17 December 2026  
Starting package: Agent 14 reference gates / browser probe archive supplied by user.

## Delivered

- Dedicated **Predictions → SBC · Sarvatobhadra Chakra & current transit** mode. The older Agent 8 reference section remains source-bounded; it links users to the new analysis mode.
- Literal 81-cell grid derived from the supplied screenshot: 28 outer stars, 16 vowel cells (including four outer corners), 20 consonant cells, 12 rashis and five combined tithi/weekday groups. This resolves the guide's 85-cell arithmetic.
- Current natal D1 and transit positions from the existing chart-provider functions, not the displayed divisional chart or a second ephemeris. Actual Swiss longitude speed or measured shared-provider longitude differences are reported; node mode and fallback status are explicit.
- Pancha-Shalaka: automatic Janma, Moon rashi and birth tithi; manual verified Swara/Akshara cell choices. Name transliteration and duplicate letters are not silently inferred.
- Front, Vama and Dakshina geometry; clickable cells; planet/ray, natal/transit, sensitive-star and optional Pada/Navamsa ruler controls. Front targets only the opposite nakshatra, diagonals include traversed cells; Sun/Moon/nodes all three.
- Abhijit can be placed in the 28-star border at 276°40′ through (exclusive) 280°53′20″; ordinary 27-star padas and inclusive offset sequences remain distinct.
- Nine Latta targets, all 108 possibilities for the inclusive 88th Pada, nine sensitive stars, exact ordinary birth-pada and 88th-pada occupancy, eight Sun-relative Upagrahas, and nine-row SMT matrix. Upagraha occupancy and star-level rays, compound Janma Vedha condition, SMT dual-Dasha requirements and directions are explicitly distinguished.
- D1 whole-sign house/lordship links, active Vimshottari MD/AD/PD/SD/Prana from existing shared tree (birth-local wall-clock conversion), eight life-area themes, source rule evidence and 6-hour sampled timeline up to 30 calendar days.
- Scoped responsive CSS: horizontally scrollable 9×9 grid at small viewport widths, no requirement to shrink labels to unreadable size.
- External example report intake and diagnostic; browser E2E harness; regression report.

## Rule provenance and limitations

The selected tradition is not an objective predictive model. The screenshot supplies the exact cell layout and the provided guide supplies the stated offsets and geometry. Some rules conflict across sources. The measured-speed default compares daily longitude speed to disclosed nominal mean thresholds, a provisional engineering convention; the guide's ±60° direct-motion variant and conservative direct-front-only variant can be chosen instead. Retrograde uses actual measured direction. Moon natural nature uses waxing/waning phase; Mercury remains conditional. The optional functional convention reports conflicts as mixed and does not implement every Mercury/node/dispositor or Kendra exception. Dignity multipliers are descriptive, not combined event scores. Exact pada-specific Vedha rays, additional aspect traditions, Graha Yuddha, letter-zone Asta and automatic transliteration are not evaluated. No guaranteed illness, mortality, accident, financial or other event prediction is produced. Timeline outputs are observations at 6-hour samples; neither exact start/end nor continuously present triggers are asserted.

Additional placement references:
- https://ayurastro.com/assets/sarvatobhadra-chakra-guide.pdf (Abhijit span and distinction from ordinary 27-star padas).
- https://www.panchang.now/guides/sarvatobhadra-chakra (five tithi/weekday groups and rotated layouts).

## Independent reference chart intake

Public AstroRasa example report, pages 1 and 2:
https://www.astrorasa.com/assets/samples/report-education.pdf

The report gives birth date/time, numeric coordinates, UTC offset, Lahiri, nine D1 longitudes and 27 external D7/D9/D10 sign placements. The catalog retains exact sample values, unknown settings as null, and source URLs. Vendor's general description mentions JPL DE440/Moira and selectable node mode, not the actual sample report settings. Under the application's varga mapping, 15 of 27 source placements reproduce from its printed D1 longitudes. With the bundled Swiss engine and the application's Lahiri assumption, 8 of 36 source D1/D7/D9/D10 sign entries match for each attempted node mode. This is a diagnostic difference, not a proof of an app defect or an accepted independent comparison. The external example may be illustrative; exact source ephemeris, node setting, varga convention and house system are not documented. Agent 14 readiness gate remains: four fixtures, zero fully ready. Existing D7/D9/D10 implementation was not modified to force agreement.

## Executed verification

- **45/45 Node-executable programs passed** (including local HTTP server required for asset smoke).
- **136/136** active local scripts/styles served HTTP 200, two more than Agent 14.
- SBC unit test: all 81 cells, 28 front rays, 56 diagonal rays, 108 pada cases, 30 tithi cases, Abhijit boundary/ordinary padas, nine Latta targets, exact pada contacts, SMT dual-Dasha activation, partial-input handling and interval grouping.
- SBC integration test: actual bundled Swiss WASM plus extracted production chart/Ascendant/Vimshottari functions; two documented Mumbai profiles at fixed 2026-12-17 18:00 UTC, nine natal and nine transit positions, finite Swiss speeds, active five-level Dasha, contact evidence and sampled intervals. Name anchors deliberately unspecified (partial coverage).
- Inherited reference tests: 528 varga boundary oracle cases and 24 KP Placidus cusp comparisons; Prediction validator 51/51; structure checks 42/42; step-by-step 16/16.
- Browser-only console scripts excluded from Node: COMPREHENSIVE_TEST.js, CONSOLE_TEST.js, YOGA_VALIDATOR.js.

## Browser verification status

**Blocked, not passed.** Playwright is installed and a local HTTP server starts, but the available Chromium wrapper points to a missing executable (/usr/lib/chromium/chromium). Browser cannot launch; therefore real Prediction, KP, Partner Comparison, Muhurta and desktop/mobile interaction checks have not been executed. The new E2E runner covers these interactions when a compatible Chromium executable is provided. No browser screenshots or responsive visual acceptance are claimed. See ASTRO_AGENT15_BROWSER_E2E.json.

## Package preservation

Original Agent 14 content is retained byte-for-byte except explicitly modified source/docs/tests. The supplied ZIP contained 67 UTF-8 Hindi transcript paths that had been previously mojibake-encoded; 44 exceeded Linux's 255-byte filename limit. Packaging reverses the reversible filename corruption for these 67 transcript paths only, retaining every original file's content. A filename mapping is included. No transcript was deleted.

## Installation / next work

1. Extract the archive, then run the existing offline server script (or any local HTTP server) from the project root; open index.html.
2. Select/create a birth profile, choose Predictions → SBC, then Analyze.
3. Set verified name cells if known; click Analyze transit. Choose a planet, toggle rays/padas, inspect a cell, filter evidence, and sample a forecast timeline.
4. Run `node tests/ASTRO_AGENT15_SBC_TEST.js` and `node tests/ASTRO_AGENT15_SBC_SWISS_TEST.js`.
5. To complete browser verification, install Playwright/Chromium and run `python tools/astro_agent15_browser_e2e.py --chromium /path/to/chrome`. A saved partner profile is required for full overlay interaction.
6. Obtain a source chart with complete matching settings and compare reference placements before promoting its status; improve SBC tradition-specific name and exact Pada ray rules with verified evidence.
