# Agent126 — Gochar guide v2 integration
Version 126.0.0 · 30 December 2026

## How to use
1. Calculate a sidereal natal chart with the Swiss ephemeris enabled.
2. Open Predictions → Gochar · Live transits → Open Gochar event timing and guide validation → Precise Gochar timing.
3. Select activity, KP layer and depth, natal gate and node aspect convention. Expand **Long-range shortlist & Gochar v2 strength**. Pick start/end (up to 1,462 days), Pinda anchor/convention, and optional screens. Search samples at GST noon; click Refine month to populate the existing precise range. A sampled match is not a continuous interval. Use the existing exact boundary resolver for further refinement.
4. For boundary-level Guide v2 filters, expand **Optional Guide v2 precise screens** before resolving. Track all required grahas: all seven classical planets for composite and active-lord BAV, four slow grahas for double/triple, focal lord + Jupiter for tie, and event karakas for Pinda. Missing tracking makes the relevant flag unknown. The exact engine retains its 31-day / 22,000-query bounds, station gaps and ≤30-second observed crossing brackets. Many tracked planets may require a shorter range. Use the separate SBC place/time checklist for planned activities.
5. Inspect start-date noon or candidate midpoint for all seven BAV/SAV, Kaksha contributor, active MD/AD/PD/SD natal/transit BAV, Lagna/Lagna lord/Moon contributor bits, D9 overlay, slow anchor geometry, Pinda and motion/Bhaga. A comparison is not an outcome probability.

## Decisions and conventions
- Guide-v2 BAV treatment is local to these screens: general 0–3 weak, 4 average, 5–6 good, 7–8 strong; Mars/Saturn 0–2 weak, 3 average, 4 good, 5+ strong. SAV ≥28 strong, 25–27 lower, 21–24 weak, ≤20 very weak. Raw BAV and SAV totals unchanged. Composite uses all seven transiting planets, even if two occupy same sign, exactly as described in the guide. Kaksha ≥4, BAV ≥28, SAV ≥196 are optional match thresholds. Missing required contributions remain unknown; classical BAV excludes the nodes.
- Active-lord natal/transit synergy checks strong band in both (MD/AD separately). Priority natal contributors explicitly list Lagna, Lagna lord and Moon deduplicated. No promised override of adverse outcomes. D9 overlay is D1 SAV projected onto each D9 house's sign, not independent SAV.
- Pinda: existing reductions and raw target-house BAV counted from selected event karaka; zero remainder→27; selectable Ashwini/natal-star anchor and guide 1/5/9 versus legacy 1/10/19 offsets. Event karaka selection is exploratory; traditional mappings vary. No assumption that a hit is sufficient for an event.
- Slow anchors: strict same D1 focal sign or natal focal lord sign; Rahu/Ketu are one axis, not independent. Jupiter tie requires distinct focal lord. Simultaneous AD lord check separately exposed.
- Pushkara Bhaga: Jataka Parijata I.58 Moon degree list, translated in V. Subrahmanya Sastri edition (p.39): https://astrofoxx.wordpress.com/wp-content/uploads/2018/11/jataka-parijata-vol-1.pdf#page=45 . Optional elemental convention: https://www.sanatanveda.com/astrology/pushkara-navamsa-in-vedic-astrology/ . Both use an explicit ±0.5° app orb; non-Moon application exploratory. Motion uses existing Atigami heuristic (1.5× nominal mean for non-luminary, non-node planets), stored speed when present or signed average over two exact instants.
- Historical-only records remain historical; no forward route for childbirth medical outcomes, personal safety or legal/financial outcome guarantees. No claim that a high SAV protects anyone from disease or accidents.

## Audit
18 reused profile-event records (16 distinct recorded dates, 2 related spouse observations), 108 nearby unverified dates. Same SL/SD progressive screen for all; source-local noon. Additional five historical-only native observations cover child birth for both spouses, two company registrations, resignation; no timing KP gate computed on those record-only examples. The December 2010 job change and October 2025 licensing ranges remain range records, not assumed exact dates. No new independently verified events or event-free controls. See study.json and the UI audit.
- KP: 5/18 recorded noon matches, 33/108 nearby.
- Composite: 4/18, 33/108; composite + KP: 0/18, 7/108.
- Double: 6/18, 36/108; double + KP: 3/18, 18/108.
- Triple: 1/18, 6/108. Pinda: 3/18, 26/108.
No consistent improvement in event discrimination. These are rule observations, not accuracies or probabilities; no production weights or original natal gate changed.

## Technical validation
Run node tests/ASTRO_AGENT126_GOCHAR_V2_TEST.js and tools/agent126_gochar_v2_study.js. Browser launch unavailable because Chromium wrapper has no executable. Node tests and UI rendering/control mocks are the available checks.

Career/vehicle route fix: car is matched as a token rather than matching the word career; original Agent125 archive is retained as the prior-version observation.
