# Agent50 — 12-cusp source coverage and multi-system timing audit

## What changed

- The KP analysis now presents all twelve Placidus cusps with longitude, sign, star lord, sub-lord, sub-sub lord (SSL), and their available house significations. Each row identifies its direct event topics, master-guide screens, legacy inventory, and the fourth-house transcript where applicable.
- Sources remain distinguishable. The installed registry contains 13 direct topic screens, 14 master-guide screens, 406 legacy entries and 6 fourth-house transcript screens. These are counts of registered entries, not uniquely verified rules, and the 406 legacy entries are **not** executed by this audit. Linked guide screens with a different primary cusp are flagged, not counted as direct-cusp hits. Missing data stays unknown.
- Agent49's fourth-house Markdown-derived checks, weights, lifetime baseline and historical records remain intact. No extra counted vote is introduced into either the original or candidate score.

## Multi-system timing

Open **Predictions → Multi-system timing & historical evidence**. Select calendar dates and 1–6 events, then calculate. Daily, weekly, fortnightly and 30-day samples are taken at local noon (including the last date); exact historical timestamps are evaluated at the recorded time. A maximum of 96 unique instants and a 5-year calendar range are supported per scan. For historical evaluation, load the Agent49 observations and select up to 12; date/range records use noon samples, not an inferred event time.

Each astronomical snapshot is reused for all selected activities at that instant. The report shows the following 11 separate layers:

1. Parashari / classical natal and Dasha evidence, including Bhavat Bhavam and yoga context.
2. KP natal cusp promise, including linked guide where configured.
3. KP exact MD/AD/PD star, sub, SSL and timing gate.
4. Sookshma (SD) KP check.
5. Solar/lunar fast KP triggers.
6. Jaimini first-cycle Chara and Rashi Drishti; equal-twelfth Chara AD is a contextual variant.
7. Varshaphala, annual solar return, Mudda, year lord, Muntha.
8. SBC benefic/malefic contacts, directions and active motion flags.
9. Jupiter–Saturn double contact against event houses and their lord.
10. Ashtakavarga natal SAV and BAV at transit sign.
11. Topic divisional chart, D9/D10 and Rashi Tulya evidence.

The detailed view displays dates and route houses, original support and competing evidence, partial natal strength components, and per-method traces. Monthly/yearly groups show support and caution counts; mixed observations contribute to both. The graph can switch between contextual method counts and original lifetime rule scores. CSV contains the sampled records and their method statuses.

## Provenance, performance and limits

- The source files for all methods are identified in the report. This release reuses the existing local calculation rules and supplied local KP source material; it adds no new externally verified shlokas.
- Uses the existing Swiss/WASM, profile-scoped annual and KP engines. Shared snapshot reuse means three selected activities do not triple astronomical calculations. The existing full lifetime graph has not been recalculated with these method counts.
- Strict match is the inherited KP/annual gate, not a claim that all 11 checks agree. These overlapping evidence layers are not independent statistical tests.
- Missing provider data remains unknown. Historical records must be completed intervals, and ambiguous exact timestamps, future dates and overlapping records for the same activity are rejected. Synthetic validation labels do not represent actual events in the native's life.
- No continuous timing coverage is implied by sampled results. No outcome probability, event guarantee, or medically/financially actionable forecast is produced. Full Shadbala is not established by partial components.

## Production Swiss fixture

The existing native fixture (7 October 1977, 23:45, Mumbai) calculated all 12 cusps. A 1 January 2026 – 31 December 2027 local calendar scan at 14-day spacing for income, career and property generated 54 unique astronomical snapshots, 162 activity rows and 11 methods per row, all 162 rows with all 11 method statuses available. The inherited strict gate matched 9 rows. Three solar-return charts were used. The synthetic historical test produced 4 shared snapshots for 3 recorded observations and 5 event rows, including one exact timestamp. Missing-snapshot behavior preserved an unknown strict gate and SBC status. These tests validate computation and plumbing, not predictive accuracy.

The static standalone HTML preview embeds the computed fixture and interactive activity/sample/group/metric controls; live calculations require the full application. Browser asset delivery, mock interactions, preview script parsing and production Swiss tests are covered by the regression record. No full interactive browser acceptance is claimed.

## Next recommended development

Agent51: source-specific direct cusp promise screens for under-detailed H1, H3 and H11, audit the 406 legacy entries for executable eligibility and source trace, and connect refined date-boundary windows to explicitly dated historical input without altering the baseline scores.

**Regression result:** 86/86 tests passed; 188 local script/style assets returned HTTP 200. See `ASTRO_AGENT50_REGRESSION_RESULTS.json` for individual results.
