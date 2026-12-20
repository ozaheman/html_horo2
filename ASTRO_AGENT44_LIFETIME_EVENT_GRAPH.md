# Agent44 — Expanded classical yogas and interactive 120-year evidence graph

## Open the new features
- Predictions → **Lifetime event graph · Age 0–120 / income, career, relationships** → Analyze. This uses the selected profile's birth chart, and the prediction From date selects the initial cursor. The whole Dasha tree is calculated regardless of the From/To search range; use graph age-range controls to zoom.
- Predictions → **Expanded classical yogas · Raja, Dhana, exchange & cancellation** → Analyze. Open matched rows, source links, actual predicates, D1/D9/D10 evidence and combined 12-house Phaladesh. Unmatched screens are expandable.
- Predictions → **Yoga activation · Dasha, KP, Gochar, SBC & Varshaphala** now includes the additional matched/incomplete Agent44 family/participant groups. Its existing date-range, sampling caps and colour conventions remain in place.

## Lifetime graph
15 independent toggles: income/earnings, career, partnership/clients, gains, expense/loss themes, daily work/routine, promotion, marriage, children/family expansion, job change, property, business launch, education, travel, shared obligations. Select all, clear all, six life-area tracks, or event tracks. Each route is configured in lifetime_event_graph.js with explicit core/support/competing houses, cusp, divisional chart and line colour.
- Age axis 0–120 in 365.25-day Vimshottari years (not predicted longevity). Actual MD/AD/PD intervals are clipped to the computed lifetime tree, half-open, integer milliseconds. Date readout uses the selected birth-profile fixed UTC offset.
- Step graph preserves every PD boundary, without smoothing or interpolating across an unavailable interval. Support/activity and competing graphs can be viewed separately or simultaneously, in distinct styles. Age slider, chart click, exact previous/next PD and zoom. Values are symbolic rule-match percentages, **not calibrated outcome probabilities**. Income and expenditure graphs are not currency or market forecasts.
- Concurrent theme readout at selected age and searchable/paginated chronology of intervals where at least two selected tracks meet the user-adjustable threshold. This is co-occurrence of rule links, not probability of joint real-world events.
- Detailed component weights, support and challenge points, KP star/sub/SSL context, active yoga names, Bhavat Bhavam, topic varga, D9/D10 Rashi Tulya context. Full UTC CSV of 15 x all PD intervals, with support, competing and coverage percentages. No third-party graph package; local HTML/JS only.

## Transparent scoring convention (app-authored; not a Shastra probability)
| Check | Weight |
|---|---:|
| D1 event lord placement | 10 |
| D1 dignity and restrictions | 5 |
| Bhavat Bhavam lord placement | 5 |
| D9 and event-specific varga combined | 10 |
| KP cusp promise | 15 |
| MD, AD, PD | 20, 15, 10 |
| Matched and participating yoga on a relevant core house | 10 |
| Total | 100 |

A house-route match receives 0.5 + 0.5 × proportion of core houses if any core hit, 0.35 for support-only, 0 otherwise. A competing-house match receives independent challenge value 1, otherwise 0. Direct D1 occupation/ownership, KP star and KP sub divide each period weight equally; SSL is context only. These inputs are related, not independent probabilistic evidence. Dignity support requires own/exalted/moolatrikona; debility, combustion or unresolved graha war are challenges. D9 contributes event-lord dignity, topic chart contributes its own relevant lord placement; if D9 itself is the topic chart it contributes a single combined check. Bhavat Bhavam is derived from the event's main cusp house. D9/D10 Tulya are context only. Known support/competing points divided by available weight; blank if less than 70% known. Display the available weight explicitly. Unknown KP is never replaced by equal-house data. Positive and competing indicators do not need to sum to 100. Yoga context is at most one support/challenge vote; pending cases are explicit. Chart uses fixed natal/period links for speed: actual lifetime transits, Varshaphala and SBC are not evaluated at all 730 intervals in this view. Those are still available in the separate Agent43 yoga panel. Daily routine is a life-area theme, not a day-by-day forecast.

## Expanded yoga rules and provenance
The following are traditional interpretations, not empirical evidence. No verified Sanskrit quotation newly invented.
- BPHS, Yoga Karakas 34.11–15 (Siva edition): https://www.siva.sh/brihat-parashara-hora-shastra/34/11-15 — angular/trinal lords, exchange, conjunction, mutual full glance, cross-category placement, shared lord and restrictions from competing co-lordships. Distinct participant associations and single-lord placements. The broader adverse co-ownership set (3,6,8,11,12) is a conservative app warning; not an automatic blanket invalidation. Dharma-Karmadhipati is named 9th/10th relationship subset, not mere incidental broad placement.
- BPHS, Dhan Bhava 13.5: https://www.siva.sh/brihat-parashara-hora-shastra/13/5 — restricted angular-second / relative fifth-or-ninth-eleventh condition. Alternative interpretive branches involving Jupiter/Venus are not newly claimed. Additional 2/11/5/9 associations explicitly local thematic screens; not literal verse claims.
- Phaladeepika 6.32–34: https://www.siva.sh/phaladeepika/6/32 — 66 unique house pair exchanges; 30 Dainya (6,8,12), 8 Khala (3 without a dusthana), 28 Maha. Actual distinct rulers occupying each other's house required. Same graha does not exchange with itself. Dainya retains challenge, Khala mixed.
- Phaladeepika 7.26–30: https://www.siva.sh/phaladeepika/7/26-30 — actual D1 fall plus angular sign-lord or mutual-angle screen; sign lord aspect shown as contextual variant. Debility is not erased, full Shadbala not established. All seven grahas explicitly checked even when no debility exists.
- Phaladeepika 6.63,65,69 and commentary: https://lakshminarayanlenasia.com/articles/phaldipika.pdf#page=80 — Harsha, Sarala, Vimala placement in dusthana. Separate own-house and cross-dusthana flags; not strict blanket Viparita Raja Yoga. No health/death or loss guarantees.
- D1 combustion/dignity and unresolved planetary war stay visible; no fabricated full Shadbala or cancellation winner. Contextual D9/D10 and partial Sthana, sources and condition traces shown. Repeated family/planet associations grouped in time view; combined Phaladesh across 12 houses retains support and challenges.

## Deterministic validation
7 Oct 1977, 23:45 Mumbai; Lahiri Swiss Ephemeris fixture; shared fixed reference instant 17 Dec 2026 18:00 UTC. The current-date cursor can instead be set by the user. 730 exact PD intervals across birth-to-120 years, fully covered; 15 tracks, 10,950 data values; all weights known in this fixture. 99 expanded checks (16 Raja, 1 Dharma-Karma, 6 Dhana, 66 exchange, 7 debility mitigation, 3 Viparita); 6 matched Raja screens, 3 distinct primary-planet association groups. Other families not matched in the configured screens, not blanket absence of every possible variant. Integration test also confirms expanded group timing under Agent43's sample cap.
Synthetic tests confirm 66 exchange classes, actual exchange and retained debility, source trace, exact boundaries, 100-point weighting, missing KP blank scores, overlap search, graph rendering calls, toggle/zoom/PD navigation, preview embedded script and CSV. 80/80 regression tests passed (79 non-HTTP and 1 asset delivery); 174 local script/style assets HTTP 200. Browser executable unavailable in this workspace; instrumented Canvas/mock DOM/VM test rather than live visual browser acceptance. 
Fixture files: docs/validation/ASTRO_AGENT44_LIFETIME_SWISS.json, docs/validation/ASTRO_AGENT44_LIFETIME_PREVIEW.html. Regression list: ASTRO_AGENT44_REGRESSION_RESULTS.json.
