# Agent160 — Automatic chronological life-event reconstruction
**Vedic Jyotish Engine v160.0.0 · 1 January 2027**

## Delivery
- 68 explicitly differentiated event families built from all 87 symbolic routes of Agent159. All 27 record-only routes remain excluded from automatic timing (hospital care, legal results, specific financial outcomes, fertility/birth outcomes, etc.). The 1,002 raw KP/BNN reference entries remain available unchanged.
- One/two-profile synchronized timeline with exact half-open MD/AD/PD/SD boundaries, all candidate families, top-tier ties and overlapping same-family intervals. Calendar year/month coverage, domain selector, and optional adult-context filtering before age 18. The filter is an editorial presentation choice, not a classical natal rule. It hides adult business, career, finance, property and marriage/parental themes until 18; turn it off if needed.
- Exact candidate interval inspection, supporting and competing houses, missing core, natal promise, MD one-house activation, alternate family comparison (shared core, each family's unique core, actual intersections with selected period layer). BNN karaka, D1/D2/D4/D9/D10/D11 and relevant further Varga evidence, sampled Jupiter/Saturn, AV/BAV/SAV/Kaksha and annual Mudda cross-check are retained independently.
- Six frozen pathways: anchor CSL + SL, any-core CSL + SL, full-core CSL + SL, anchor CSL + NL, anchor CSL + SSL, anchor CSL + combined house sets. At MD depth show only eligibility; AD/PD/SD require the complete cumulative core.
- Candidate families sharing identical or overlapping combinations remain unresolved. Route duplicates consolidated; e.g. the two variants for residential ownership belong to one family, office purchase, lease, vehicle and possession stay separate.
- Prior user records imported only into offline PoC, not unrelated report profiles. Full app supports entering user-reported records, dates or ranges, outcomes, notes, ledger JSON download/import, record CSV and candidate timeline export. Imported records are not independently verified. No auto-persistence or automatic assertion that an event happened.
- The full application builds on the selected calculated report and a second already-loaded report when available. The offline proof offers both Native A and Native B, automatically displays a three-year PD timeline initially; switch to SD for finer windows, year grouping for lifetime.
- SBC/Muhurta stays in its dedicated panel; it is not an inferred historical outcome check or a validated classifier.
- No new production weights, no fitted outcome probability, no medical/legal/financial decision or date inference.

## Ranking and uncertainty

Only matched event-family variants enter the candidate list. For a selected layer and gate, each route uses the original Agent159 verdict. If multiple variants match a family, use its highest tier and show all tied variant IDs. Priority tier is a fixed, nonprobabilistic diagnostic:
- 2 points if there are no overlapping **listed** competing houses (does not imply all contradictions considered);
- 1 point if at least one listed auxiliary house outside the core matches.
- A score of 0 is still a complete symbolic core match if the gate is met; tier is not strength or confidence. Ties remain ties. This heuristic does not use cross-system "votes", does not add weight for duplicate variants, and was not fitted on the replay.

Use the timeline to see how competing house patterns coexist. In a pairwise comparison, two candidates with identical core are flagged unresolved even if their contextual karakas, cusps or Vargas differ. No automatically ranked event is taken as a historical fact. The shared-family column means both profiles have a matching family during the same half-open interval; it does not establish a shared lived event.

## Lifetime export
The provided CSV uses both native charts over their common calculated lifespan, exact SD boundaries, SL and the exploratory any-core natal gate with age-context exclusions enabled. Local calendar is IST UTC+05:30. The export contains **12,842** intervals over **117** calendar years (1981–2097). **1,287** intervals have at least one shared symbolic candidate family; **12,528** intervals have an unresolved top-tier tie for at least one chart. The date/range overlap column displays the previously supplied records separately; an overlap does not pinpoint an observed hour. For independent full 120-year life searches choose one profile and the Lifetime button.

## Prior source-linked retrospective comparisons

The following replays are from frozen prior case rosters. This is not an independently recruited new cohort, and cohorts may overlap. Do not pool their results. 164 endpoints across 67 people; 12 additional source rows excluded (11 election outcomes have no exact timed route; one source date conflict). All 164 replay calculations completed. Agent156 career cohort comprises 84 positive and 38 specific negative opportunity labels; Agent158 projects 31 positive and five negative; Agent111 life-event cohort six positives, one of them month-precision property record. Public sources were preserved from the existing verified/source-linked ledgers, not re-verified in this release.

Positive match = some exact civil-day (or month precision) duration with target family. Top hit includes ties; unique top = sole first-tier family in that interval. A negative flag is an overlap on a documented unsuccessful opportunity, not a proof of false-positive event occurrence or an event-free period. Many award, career-exit and project outcome labels are proxies for broader themes, so exact outcome ranking is not established.

| Cohort | Pathway | Positive flagged | Top tier incl ties | Unique top | Specific negative flagged | Mean alternative families |
|---|---|---:|---:|---:|---:|---:|
| Agent156 career replay | anchorSL | 6/84 | 3/84 | 0/84 | 3/38 | 6.4 |
| Agent156 career replay | anySL | 17/84 | 12/84 | 0/84 | 9/38 | 13.2 |
| Agent156 career replay | fullSL | 0/84 | 0/84 | 0/84 | 0/38 | 0.8 |
| Agent156 career replay | anchorNL | 7/84 | 3/84 | 1/84 | 0/38 | 2.2 |
| Agent156 career replay | anchorSSL | 9/84 | 7/84 | 1/84 | 1/38 | 6.7 |
| Agent156 career replay | anchorCombined | 11/84 | 7/84 | 2/84 | 1/38 | 7.7 |
| Agent158 project replay | anchorSL | 6/31 | 0/31 | 0/31 | 3/5 | 13.9 |
| Agent158 project replay | anySL | 11/31 | 6/31 | 0/31 | 3/5 | 22.1 |
| Agent158 project replay | fullSL | 0/31 | 0/31 | 0/31 | 0/5 | 1.3 |
| Agent158 project replay | anchorNL | 1/31 | 0/31 | 0/31 | 0/5 | 2.2 |
| Agent158 project replay | anchorSSL | 7/31 | 3/31 | 0/31 | 0/5 | 8.5 |
| Agent158 project replay | anchorCombined | 6/31 | 2/31 | 0/31 | 0/5 | 14.1 |
| Agent111 life-event replay | anchorSL | 1/6 | 0/6 | 0/6 | 0/0 | 14.0 |
| Agent111 life-event replay | anySL | 1/6 | 0/6 | 0/6 | 0/0 | 22.5 |
| Agent111 life-event replay | fullSL | 0/6 | 0/6 | 0/6 | 0/0 | 1.5 |
| Agent111 life-event replay | anchorNL | 1/6 | 1/6 | 0/6 | 0/0 | 5.7 |
| Agent111 life-event replay | anchorSSL | 2/6 | 1/6 | 0/6 | 0/0 | 14.8 |
| Agent111 life-event replay | anchorCombined | 1/6 | 0/6 | 0/6 | 0/0 | 12.0 |


### Independent cross-check at civil noon (not the full-day match)
The following is a different, single-instant test. For the target event family, the projected match is computed on each variant independently; combined checks require KP and transit support on the same variant. Own BAV ≥5 is a fixed exploratory threshold, not an optimized one. The month-precision property record is excluded from this noon test.

| Cohort | Method | Positive flagged | Specific negative flagged |
|---|---|---:|---:|
| Agent156 career replay | kp | 6/84 | 3/38 |
| Agent156 career replay | bnn | 48/84 | 21/38 |
| Agent156 career replay | bav | 24/84 | 13/38 |
| Agent156 career replay | double | 38/84 | 15/38 |
| Agent156 career replay | d10 | 46/84 | 21/38 |
| Agent156 career replay | kpBnn | 4/84 | 1/38 |
| Agent156 career replay | kpBav | 1/84 | 1/38 |
| Agent156 career replay | kpDouble | 4/84 | 1/38 |
| Agent156 career replay | kpD10 | 3/84 | 0/38 |
| Agent158 project replay | kp | 6/31 | 3/5 |
| Agent158 project replay | bnn | 22/31 | 5/5 |
| Agent158 project replay | bav | 9/31 | 2/5 |
| Agent158 project replay | double | 9/31 | 3/5 |
| Agent158 project replay | d10 | 18/31 | 3/5 |
| Agent158 project replay | kpBnn | 5/31 | 3/5 |
| Agent158 project replay | kpBav | 2/31 | 1/5 |
| Agent158 project replay | kpDouble | 2/31 | 3/5 |
| Agent158 project replay | kpD10 | 3/31 | 2/5 |
| Agent111 life-event replay | kp | 0/5 | 0/0 |
| Agent111 life-event replay | bnn | 3/5 | 0/0 |
| Agent111 life-event replay | bav | 1/5 | 0/0 |
| Agent111 life-event replay | double | 3/5 | 0/0 |
| Agent111 life-event replay | d10 | 2/5 | 0/0 |
| Agent111 life-event replay | kpBnn | 0/5 | 0/0 |
| Agent111 life-event replay | kpBav | 0/5 | 0/0 |
| Agent111 life-event replay | kpDouble | 0/5 | 0/0 |
| Agent111 life-event replay | kpD10 | 0/5 | 0/0 |


### Findings
- Career replay (84 positives, 38 negatives): any-core SL finds 17 positive records vs anchor SL 6, but flags 9 negative opportunities vs 3 and raises mean alternative families to 13.2 from 6.4. Any-core SL gives no unique-top positive hits. Full-core CSL + SL finds 0 positive records. This is evidence the restrictive gate is too restrictive for these samples, while relaxing it reduces discrimination; it does not validate the broader gate.
- Same-noon BNN flags 48/84 positive and 21/38 negative opportunities in career replay. Own BAV reduces flags to 24/84 and 13/38; KP+BNN BAV only 1/84 and 1/38. D10 transit alone is broad, and requiring KP plus D10 reduces flags further. No method has established prospective predictive accuracy. No best-method claim or automatic weight adjustment.
- The baseline is not predictive accuracy: these are selected opportunities and broader themes, not verified event-free calendar periods. Prospective or unseen-person data and independently dated no-event exposures are needed.

## User-reported native history — exact local day or stated range
A and B birth profiles are reused from the existing calculated reference charts. No rectification. Month and date-range precision preserved. July 2025 voluntary resignation is a broad professional-exit proxy, not evidence of adversity. Household childbirth date is factual record only; no medical, fertility or childbirth forecast. Do not infer event occurrence from candidate intervals.

| Profile | Local date/range | Reported event | Anchor SL exposure | Any SL exposure | Full-core SL | Anchor NL | Anchor SSL | Anchor combined | Any SL top tier |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| Native A | 2010-06-01 → 2010-06-01 | Court marriage | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% |
| Native A | 2010-11-18 → 2010-11-18 | Wedding, afternoon; exact hour not supplied | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% |
| Native A | 2010-12-01 → 2010-12-31 | Job change; month precision | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% |
| Native A | 2013-05-13 → 2013-05-13 | First car purchase | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% |
| Native A | 2015-07-13 → 2015-07-13 | Childbirth; record only | — | — | — | — | — | — | — |
| Native A | 2025-06-25 → 2025-06-25 | New business registration (formation proxy) | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% |
| Native A | 2025-07-05 → 2025-07-05 | Voluntary job resignation; broad professional exit proxy, not a finding of adversity | 0.0% | 70.5% | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% |
| Native A | 2025-10-07 → 2025-10-19 | Trade licence range; formation proxy | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% |
| Native A | 2026-01-26 → 2026-01-26 | Second company registration (formation proxy) | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% |
| Native B | 2010-06-01 → 2010-06-01 | Court marriage | 100.0% | 100.0% | 100.0% | 0.0% | 0.0% | 100.0% | 0.0% |
| Native B | 2010-11-18 → 2010-11-18 | Wedding, afternoon; exact hour not supplied | 100.0% | 100.0% | 100.0% | 0.0% | 0.0% | 0.0% | 0.0% |
| Native B | 2015-07-13 → 2015-07-13 | Childbirth; record only | — | — | — | — | — | — | — |


For both marriage ceremonies, Native B shows 100% matching duration under the SL routes; Native A shows none under these exact configured timing rules. Native A’s voluntary job exit matches part of the 5 July 2025 civil day (71%) only under the exploratory any-core SL pathway; it is not top-tier. The other Native A records remain misses with these exact gates. These results cannot establish the correct explanation or outcome; they expose missing evidence and ambiguity. No posterior tuning.

## Source ledger
The detailed benchmark JSON (in the release ZIP), and expandable historical replay panel, preserve the specific source and chart references, date, proxy flag, all six rule results, known duration and midpoint cross-check observations for each endpoint.

## Technical verification
- Exact shared interval coverage and gaps tested, including age-context boundary and profile gaps.
- 87 variants assigned once to 68 groups, all 27 sensitive routes record-only, no invented probability.
- Duplicate formulas consolidated into alternative groups; six frozen pathways tested on both native charts and all 164 source-linked endpoints.
- Full common-lifetime Node calculation took approximately six seconds in the current environment; browser performance may differ. The timeline is paginated (35 intervals), monthly view limited to 60 months, lifetime yearly display.
- The standalone proof uses 869 inherited archived transit observations, 44 annual solar-return archives, and selects a supported instant within an interval when possible. Dates without samples remain unavailable. The full app can calculate selected transits. 
- Graphical Chromium binary was unavailable in the prior environment and current workspace uses Node model/interaction tests; no graphical rendering assertion. See regression outcome below.

**Regression result:** 62/62 Node suites passed. All 16 inline standalone scripts parse and the mocked mount tests exercise calendar build, interval detail, record audit and record creation. No graphical browser validation was possible.
