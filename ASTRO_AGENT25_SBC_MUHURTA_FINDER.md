# Agent 25 — SBC Muhurta Finder

## How to use

1. Open Predictions (or the Business SBC panel), choose SBC, then open **Find Muhurta · by event/date** (also under the extended analysis selector).
2. **By event:** choose the event and inclusive local date range (1–31 days), daily hours and sample interval. **By date:** choose a local date; all four example events are compared at the same instants.
3. Choose event coordinates and UTC offset (Dubai, Mumbai, birth place or custom). Keep the birth profile separate from the event location. Choose calculated profile Janma, verified manual Janma or unknown Janma. Confirm name syllable independently. The exact name candidates come from the app's existing 108-pada sound reference.
4. Select rule conventions: supplied direction profile or existing SBC chart; 27/28-star solar offsets; Mandi method; optional Tuesday/Yoga exceptions; travel direction.
5. Run the scan. Look at the color-coded status, click an individual timestamp/event result, and inspect the planetary motion, Panchanga, ten protected roles, six sensitive stars, Vedha sources/weights, Tara, Latta, Upagraha and event checklist. The detailed grid shows the same 81-cell layout and current transit padas. Export sampled results to CSV.
6. The **Load example · He · 02 Jun 2027** button fills date-first mode, Dubai, name He, and half-hour full-day samples; it retains the selected birth profile.

## Rule interpretation and safeguards

- This is a separate configurable profile based on the user's supplied rule summary. Sources named by the user (Brahmayamala, Narapati Jayacharya, Phaladeepika, Mansagari, Ojha, Vyapar Ratna, Agarwal, Venkatachalaiah/Shankar, Varahamihira and Garga) are study references; the individual attributions and complete classical election systems have not been independently verified.
- All nine grahas: requested profile uses forward straight line for normal direct motion and luminaries, left/Vama diagonal for fast motion, right/Dakshina diagonal for retrograde and nodes. Fast motion uses the existing Rau speed thresholds. Stationary defaults to forward. Existing main SBC direction and special contact conventions are retained as an alternate option.
- Malefic Vedha strength uses normal 1, retrograde 2, exaltation 3, with maximum rather than multiplication when both apply. Classical seven-planet exaltation signs are used; no disputed node exaltations assumed. Support counted separately; cannot cancel a listed veto. One graha-cell counted once in the intensity total. These are rule weights, not probabilities.
- Protected targets: event star, tithi group, vara group, Moon sign and D9, birth Janma, name star and mapped sign, consonant and vowel. The six sensitive birth-relative positions are 1, 10, 16, 18, 23, 25. Ordinary 27-star inclusive count from Janma towards transit Moon is used for Tara and sensitive positions. Abhijit remains available on the grid.
- Latta uses existing directional 27-star graha offsets, and solar Upagraha uses selectable 27/28-star offsets. Event-local Gulika uses Saturn's segment start and Mandi uses selectable scaled-ghati or midpoint method. Their star occupancies are tracked independently; they do not cast invented grid rays. Sunrise/sunset use the bundled approximate solar method, local time uses the specified fixed offset, not timezone database DST.
- Event-specific rules: business/trade incorporates the preceding business election rules. Marriage and travel incorporate the supplied example rules and common rules, not a complete classical system; other activities share general screening. Medical procedure only displays astronomical observations, not advice to delay or schedule a procedure. No financial return or real-world outcome is predicted.
- Green = no implemented veto detected; amber = conditional; red = listed traditional veto; gray = incomplete/neutral; blue = medical astronomical-only observation. Do not treat a symbolic veto as a practical reason to cancel real-world plans. Unknown required inputs are not assumed favourable.
- Performance: one shared computed ephemeris snapshot per sampled instant across events; cached local solar and time-point calculations; bounded 744 timestamps, cancellation and yielding; detailed HTML rendered only for the inspected result. No claim of continuous exact election intervals; observed changes are first sampled times.

## Worked example

2 June 2027, Dubai (UTC+4), selected natal reference 7 October 1977, 23:45 Mumbai, Lahiri and mean nodes. Bundled Swiss WASM evaluated 48 instants, 192 event rows. This corrects the supplied example: He (हे) matches Pushya P2, Cancer (mapped name sign), not Punarvasu. Calculated actual Janma is Ashlesha, not inferred from the name. First observed transitions on the 30-minute grid: Krishna Dwadashi/Ashwini 00:00; Krishna Trayodashi/Ashwini 07:00; Krishna Trayodashi/Bharani 11:00. These are sampled observations and not exact ingress times. At noon Dubai Moon is Bharani P1, Aries D1, Leo D9; birth Tara Vipat (count 21), name Tara Kshema (count 22). Under this specific strict configuration all 48 symbolic samples for each of marriage, business and travel meet at least one implemented veto. Medical has 48 astronomical-only samples; no verdict. These are not actual recommendations about these events.

Full evidence, all sample verdicts and JSON with per-graha positions, selected Upagraha timestamps and contacts for noon: `docs/validation/ASTRO_AGENT25_2027_06_02_EXAMPLE.json`.

## Verification

- New rule and mock DOM UI contract tests: pass.
- Existing bundled Swiss/WASM integration extended with the 192-row worked example: pass.
- Full automated suite: 60/60 pass. Local asset delivery: 150 script/style assets HTTP 200.
- Real interactive Chromium acceptance: blocked (browser executable failed to launch in execution environment); no visual/browser E2E pass claimed. See `ASTRO_AGENT25_BROWSER_E2E.json` for the exact error and `tools/astro_agent25_browser_e2e.py` for reproduction.
