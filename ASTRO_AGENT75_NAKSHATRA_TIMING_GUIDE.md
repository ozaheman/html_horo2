# Agent75 — Nakshatra-Based Predictive Event Timing

## Objective
Connect the Agent74 Janma Nakshatra / Navtara calculation to the existing Agent73 five-level Vimshottari and Agent68 event report. Agent75 adds real transiting-Moon Nakshatra intervals and Tara classifications without replacing existing KP, Dasha, or transit engines.

## What is implemented
1. Reads the natal sidereal Moon longitude and identifies Janma Nakshatra.
2. Uses the configured `INTEGRATED_EVENT_TIMING.transitProvider` for real sidereal Moon positions over the report's selected date range.
3. Samples at 12-hour intervals, detects Nakshatra transitions and refines each boundary by binary search to approximately one minute.
4. Calculates the inclusive Navtara count and category for each transit Nakshatra interval.
5. Summarizes how many intervals fall in each of the nine Tara categories.
6. Shows natal Tara for each active MD / AD / PD / SD / Prana lord supplied by Agent73.
7. Displays the existing KP promise and MD/AD/PD alignment state for each registered event as reference-date context.
8. Adds four expandable report steps: actual transit windows, active Dasha-lord Tara, event promise/timing context, and interpretation/limitations.

## Interpretation safeguards
- Sampat, Kshema, Sadhaka, Mitra and Param Mitra are shown as traditionally supportive; Vipat, Pratyak and Naidhana as traditionally challenging; Janma as context-sensitive.
- A Tara category does not create or cancel a natal event promise.
- Event KP alignment is inherited from the existing report at its reference date; it is not recalculated for every transit interval.
- No probabilities, guaranteed outcomes, gemstone prescriptions, or deterministic medical/legal/financial claims are generated.
- Transit scanning is limited to 730 days per run. A longer selected range returns an explicit range-limit status instead of truncating silently.

## Integration points
- `src/predictions/analysis/a75_nakshatra_event_timing.js` — new Agent75 calculation and renderer.
- `src/predictions/analysis/a68_report.js` — invokes Agent75 using the existing configured transit provider and appends its report under Advanced timing.
- `src/predictions/ui/predictions_ui.js` — lazy-loads Agent75 with the Agent68 report centre.
- `tests/ASTRO_AGENT75_NAKSHATRA_TIMING_TEST.js` — boundary, Tara, interval continuity, Dasha/event context, missing-provider and range-limit tests.

## Validation
- `node --check` passed for the Agent75 module, Agent68 report and predictions UI loader.
- Agent75 unit/regression tests passed using a deterministic mock sidereal Moon provider.
- Agent73 advanced timing regression tests passed.
- Agent74 Nakshatra analysis regression tests passed.
- Full live browser/Swiss Ephemeris verification remains pending in a browser session with the configured ephemeris available.
