# Agent76 — Nakshatra × Sarvatobhadra × KP integration

## Purpose

Agent76 connects the Moon-Nakshatra intervals from Agent75 to the existing Sarvatobhadra Chakra (SBC) engine and the existing KP event bridge. It adds event-specific KP context to each SBC interval without introducing a second SBC geometry implementation.

## Implementation

- `src/predictions/analysis/a75_nakshatra_event_timing.js`
  - Agent75 continues to detect Moon Nakshatra ingress/egress using the configured sidereal transit provider.
  - Its existing midpoint SBC evaluation now retains a compact `sbc.report` object (`status`, Dasha, transit points, evidence, anchors, gaps and convention). This is the evidence payload needed by the KP bridge; it does not retain the full 9×9 ray graph.
- `src/predictions/analysis/a76_sbc_nakshatra_integration.js`
  - Reuses Agent75's `sbcWindows` and does not recalculate transit positions or SBC contacts.
  - For each window, calls `SBC_KP_BRIDGE.crossReference` for each registered KP event key.
  - Presents Janma Nakshatra, Moon-sign and other available personal anchors; Vedha, Latta and sensitive-star evidence; KP cusp promise; MD/AD rule alignment; and shared house numbers as a comparison label only.
  - If a KP event, SBC report or Placidus KP context is unavailable, the corresponding row remains explicitly unavailable.
- `src/predictions/analysis/a68_report.js`
  - Builds the profile-scoped Placidus KP context using the selected native's D1 ascendant, natal planets, birth settings and birth Julian day.
  - Appends Agent76 to the existing Advanced Timing report.
- `src/predictions/ui/predictions_ui.js`
  - Adds Agent76 to the lazy-loaded report-centre dependencies.
- `tests/ASTRO_AGENT76_SBC_KP_INTEGRATION_TEST.js`
  - Tests real SBC engine evaluation, real KP bridge event matching, two separate Moon-star windows, promise/timing separation, house overlap labels and unavailable KP context.

## Interpretation contract

1. Moon transit Tara is counted inclusively from Janma Nakshatra (27-star cycle).
2. SBC is evaluated at the midpoint of each Moon-Nakshatra window using the configured ephemeris and the existing SBC engine.
3. The retained evidence includes the active Dasha chain and documented SBC mechanisms. Midpoint evaluation does not claim that shorter-lived contacts are continuously present throughout the whole window.
4. KP cusp promise remains natal and event-specific. MD/AD rule matching is calculated against the Dasha lords in the relevant SBC snapshot; it is not an independent event date.
5. SBC whole-sign house context and KP Placidus significators/cusps are distinct systems. A shared house number is a comparison aid, not identical geometry or independent confirmation.
6. Evidence is not converted into a score, probability, guarantee, gemstone prescription or deterministic health/legal/financial outcome.

## Validation

- `node --check src/predictions/analysis/a75_nakshatra_event_timing.js` — passed.
- `node --check src/predictions/analysis/a76_sbc_nakshatra_integration.js` — passed.
- `node --check src/predictions/analysis/a68_report.js` — passed.
- `node --check src/predictions/ui/predictions_ui.js` — passed.
- `node tests/ASTRO_AGENT76_SBC_KP_INTEGRATION_TEST.js` — passed.
- `node tests/ASTRO_AGENT76_SBC_NAKSHATRA_TEST.js` — passed (Agent75 SBC midpoint and bundled-engine smoke coverage).
- `node tests/ASTRO_AGENT75_NAKSHATRA_TIMING_TEST.js` — passed.
- Agent73 and Agent74 regressions — passed.
- Agent15–17 and Agent21–26 SBC regression scripts — passed in the relevant individual runs. Agent18 daily-market core regression passed; its longer Swiss daily integration script timed out in this environment.
- Full live browser regression with a real user profile — pending; no interactive browser session was available in this build environment.
