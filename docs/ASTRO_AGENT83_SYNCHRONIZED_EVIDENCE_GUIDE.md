# Agent83 — Synchronized event evidence

## What changed
Agent82 already had the MD → AD → PD → SD event cascade. Earlier releases already implemented the method families requested for Agent83. This release reuses those implementations inside the **Event cascade** panel; no additional navigation panel, event route, scoring weights, or promises were introduced.

| Existing method | Synchronized context |
|---|---|
| Agent65 D1 slow-planet transit | Jupiter, Saturn, Rahu and Ketu mapped to selected event core houses from Lagna, Moon and projected Karakamsha; Jupiter/Saturn common contact |
| Agent65 divisional transit | Event-specific divisional occupations by slow planets and other core occupations |
| Agent69 BNN | Selected focal-house chain, natal anchors, active MD/AD/PD/SD links, same-sign Jupiter/Saturn and separate contextual contacts |
| Jaimini and Karakamsha | First Chara cycle at selected date, Rashi Drishti and active AD D9 Karakamsha / D1 projection |
| Varshaphala and Mudda | Containing solar-return year and Mudda period, year lord and Muntha with house contacts |
| Ashtakavarga | Raw natal SAV and applicable BAV at transit signs. No invented favorable threshold |
| Sarvatobhadra Chakra | Existing Rau birth-anchor Vedhas, mapped core houses, supportive/challenging nature and MD/AD/PD activation; partial coverage surfaced |

## Use
1. Open Predictions → Event cascade / Promise → MD → AD → PD → SD.
2. Choose native or partner, a time and scan range, and an activity.
3. Inspect the current natal promise, independent and cumulative gates, and the resultant. Cross-checks are shown beneath the selected event, with method-specific expandable details.
4. In matching SD intervals, choose **Inspect midpoint** to synchronize the point evidence to that interval. The table provides prepared midpoint context. Standalone points are exact prepared instants only. The full app can calculate additional selected instants on demand; it does not perform a lifetime transit scan here.
5. Different interpretations are kept separate. Neutral contact is not proof of a good or bad result. Missing data is explicitly shown rather than filled with guesses. Record-only routes have no personal event prediction.

## Test and scope
- 35 report sections; 72 registered activities/records (48 timed, 24 records-only).
- Saved fixture inherited Agent82's Dubai-local range beginning 27 December 2026, ending 27 March 2027 (exclusive). Native: 22 synchronized points; partner: 8. Every prepared point contained transit, BNN, annual and SBC output. Up to 96 prepared points across the first 90 days, and live app uses a capped 32-point on-demand cache.
- 1,440 timed route × point evaluations checked; existing A82 gate results unchanged. Existing Agent65–82 regression scripts passed; exact-point/annual/BNN/SBC/varga/SAV parity, cache and abstention checked. Browser end-to-end execution could not be completed: local Chromium launcher points to an absent executable.
- Point data is not continuous transit ingress/egress timing. Annual and Chara coverage inherit existing engine limitations. SBC may be partial and does not add SD-specific nature rules.
- No independent event accuracy, causal validity, event probability, or predictive improvement was established. These are traditional symbolic rule screens, not a basis for medical, investment, legal, or other critical decisions. Earlier retrospective comparisons remain available, and future validation must use independent cases and controls.

## Files
New module: src/predictions/analysis/a83_synced_evidence.js.
Integrated through a82_event_cascade.js, a68_report.js, prediction UI loader and index.
Fixture/standalone generation updated. Automated test: tests/ASTRO_AGENT83_SYNCED_EVIDENCE_TEST.js (requires report fixture generated using the fixture tool and local profile inputs).
