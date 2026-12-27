# Agent82 — Event promise and MD/AD/PD/SD cascade

## Use the panel

Open Predictions → Report centre → **Event promise → MD / AD / PD / SD**. The standalone opens this section for the two saved profiles. The full project retains the previous 34 sections and adds one, for 35 total.

1. Select native or partner.
2. Filter the 72 distinct registered activity/record categories, including 48 symbolic timed routes and 24 historical/context-only categories. Choose "Full natal core met", "Cusp anchor met", "All gates met now", "Matching windows in scan", or "Records only".
3. Set chart-check date/time, scan start/end, or press Scan full birth tree to cover the calculated birth-to-age-120 tree. The date fields are Dubai UTC+4. Click Calculate / scan after changing dates.
4. Read the activity row left-to-right. It shows the natal CSL core check and cusp-anchor separately, then MD, AD, PD and SD. Every period displays its independent own test and cumulative gate. Red means that the selected rule is not met, not that an actual bad outcome will happen. Amber indicates exploratory/mixed links; grey indicates blocked, unavailable or records-only.
5. Click an activity to see the cusp NL/CSL/SSL, its own NL/SL/SSL house links, core and signature, each Dasha lord's house links and period dates, independent and cumulative results, route-related house themes, source formula contradictions and previously available divisional context.
6. The matching SD list contains all complete selected-gate intervals in the selected scan, paginated. Inspect midpoint changes the displayed chart-check instant to an interval midpoint. Export selected activity windows CSV exports the entire selected activity result, UTC with exclusive end. Multiple windows are not multiple actual events.
7. For separate transits, SBC and retrospective method comparisons use Timing calendar & validation. For all previously implemented 86 separate source formulas use Event promise & result / KP source-guide rules. They are not changed or silently merged into the new diagnostic.

## Fixed symbolic methodology

| Gate | Full-core mode | Exploratory anchor mode |
|---|---|---|
| Natal | CSL combined houses include all route core houses | CSL combined includes primary cusp only |
| MD | MD NL+SL touches route core | Same |
| AD | AD NL+SL contains complete signature and AD SSL touches signature | AD NL+SL touches core |
| PD | PD NL+SL touches core and cumulative MD/AD/PD NL+SL chain covers all core houses | PD NL+SL touches core |
| SD | SD SL and SSL each touch route signature | Same |

Every cumulative gate is an AND of the previous and current tests. The first unavailable or unmet stage stops the displayed cascade. Later independent tests are still shown. Natal full-core completion is not equivalent to an established event promise; anchor-only is explicitly weaker. These are fixed exploratory house-link tests, not proven classical or scientific predictions. No production weights, original source rules or Agent81 gates were changed.

The SD boundaries follow the existing Vimshottari tree and original full PD, including birth-clipped antardashas. The displayed start/end is a mathematical period interval, not exact event timing. No transit confirmation is required in this particular gate sequence. Source, Jaimini, BNN, SAV, Varshaphala, SBC and varga context remain separate previous sections; avoid counting related rules as independent votes.

Existing legal, medical, childbirth, specific prize, financial outcome and immigration decision routes are recorded/context-only here; there is no claim of a person's health, legal, childbirth, financial or specific award outcome. Other activities represent traditional symbolic themes, never a confirmed event or transaction.

## Previously seen historical record check

Same 130 day-precision records and 52 personalities from Agent81 (87 recorded events and 43 named award non-wins). Three records do not have a qualifying birth clock and both methods abstain. Historical named award records are retained for the scoped comparison, not personally forecast. Any overlap in the recorded day envelope counts, not an actual event time. No independent prospective data or broad event-free controls; no tuning.

| Mode | Event overlaps / 87 | Award controls matched / 43 | Abstentions | Mean known exposure |
|---|---:|---:|---:|---:|
| Full natal core + strict cascade | 0 | 0 | 3 | 0.00% |
| Cusp anchor + exploratory cascade | 10 | 1 | 3 | 7.75% |

Full-core has no event overlaps in this retrospective set. Consequently the standalone defaults to exploratory anchor mode while always displaying the full natal core separately. Neither result demonstrates predictive accuracy.

## Saved profiles (selected 90-day scan from 27 December 2026, Dubai)

| Profile | Full natal core routes | Cusp anchor routes | Full chain currently | Anchor chain currently | Full mode routes with matching SD in scan | Anchor mode routes with matching SD in scan |
|---|---:|---:|---:|---:|---:|---:|
| Native | 0 | 4 | 0 | 3 | 0 | 4 |
| Partner | 5 | 23 | 1 | 12 | 1 | 18 |

The above are rule-match counts, not event forecasts. Both charts have 6,562 exact SD intervals across the calculated birth tree. No graphical browser test was performed; nominal Swiss profile fixture, Agent65–81 regression suite, new cascade unit tests, complete lifetime coverage and mock-DOM interactions were checked. Inline JavaScript and ZIP integrity checked.

## Reproduce

- tools/make_agent82_audit.js (reuses archived records and Swiss ephemeris)
- docs/validation/ASTRO_AGENT82_CASCADE_AUDIT.json (detailed archive results)
- tests/ASTRO_AGENT82_CASCADE_TEST.js (stage gates, clipping, known/unknown, records-only, native/partner lifetime coverage and mock controls)
- src/predictions/analysis/a82_event_cascade.js (fixed diagnostic)
