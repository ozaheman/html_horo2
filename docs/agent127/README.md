# Agent127 — Event-specific evidence optimization
Version 127.0.0 · 30 December 2026

## Use
1. Calculate the native or partner chart as usual. Open Predictions → Type an event · past & upcoming → Event-specific evidence report.
2. Search an ordinary activity using its name, select the activity and a start and exclusive end date (maximum 366 days). The starting recipe is KP SL; choose any of 19 research recipes or opt into the development-selected recipe where available.
3. Find matching dates. Results are GST-noon observations and runs of consecutive observations, not continuous intervals. Unknown flags never substitute for false observations. Inspect a date to see natal CSL/NL/SL/SSL, MD/AD/PD/SD core links accumulated by layer, opposing house links, and separate BNN, BAV, Gochar, varga, Pinda and annual Mudda flags. The existing production status remains separate.
4. Use the existing precise Dasha and Gochar panels to refine selected dates and their boundaries; use the SBC Muhurta panel for a planned event's local place/time checklist. Export sampled observations to CSV. Expand Historical method comparison to review all development recipes and held-out cases.

## Frozen retrospective protocol
- Development: 18 profile-event observations reused from Agent126 (16 distinct recorded event occurrences and two additional related-spouse observations). All native A/B records share a family cluster.
- Reserved archive: 35 exact-day occurred events from pre-existing Agent55/56/58/59 registries, 28 people, 25 clusters. Exclude development names, unresolved birth coordinates/time offsets, missing event source, birth-time confidence below A/AA, duplicates, imprecise dates or undefined event routes. The roster was frozen before running this comparison. Source URLs are archived records; not independently freshly verified. Some people are already in the overall app's historical knowledge base.
- Each case uses UTC-noon event-day sample and the three previous and three following days: 371 samples, 318 nearby unverified samples. UTC noon is a uniform comparison convention, not a known event time. The interactive panel uses GST noon for the existing ephemeris archive.
- Each recipe is a conjunction of fixed indicators (one recipe includes an OR group). Unknown indicators propagate with three-valued logic. A usable paired case requires all seven recipe and baseline states known. These are diagnostic flags, not separate calibrated observations or independent predictors.
- Contrast = recorded-day binary match minus fraction of six nearby dates matched. Compute equal-weight cluster means (so prolific subjects/family observations do not dominate). Choose only on development: >=3 paired clusters, >=75% paired coverage, >=5 percentage-point improvement in paired contrast and no reduction in **cluster-mean** recorded-date match share. A cluster-mean gain can coexist with fewer raw recorded matches. Ties prefer fewer terms then recipe ID. Evaluate leave-one-cluster-out on development; compare the frozen choice vs SL on the exact same reserved records. The holdout does not choose the recipe.
- No production gates, event weights, original KP promise rules, or standard transit calculations modified. No new routes for medical, legal, personal safety or financial-outcome decisions. Adjacent samples are not verified event-free controls; retrospective contrasts are not predictive accuracy, probability or evidence of causal influence.

## Findings
| Category | Development records | Reserved records | Development-selected screen | Held-out chosen hits | Held-out SL hits | Cluster-mean contrast difference |
|---|---:|---:|---|---:|---:|---:|
| Marriage | 9 | 15 | KP NL | 2/15 | 6/15 | -1.79 pp |
| Career | 6 | 15 | Annual Mudda | 4/15 | 4/15 | +2.0 pp |
| Business | 2 | 5 | KP SL fallback | 1/5 | 1/5 | 0 pp |
| Vehicle | 1 | 0 | KP SL fallback | — | — | — |
| Property | 0 | 0 | KP SL fallback | — | — | — |

Marriage selection did not generalize on reserved records. Career showed a small contrast gain with no additional event matches. Property month/range observations remain in the existing archival report and are not converted into fabricated exact dates. Vehicle data insufficient. No category is promoted to production. Prioritize genuinely untouched event cases, precise source-confirmed dates and independently established non-event observation periods before calibrating weights or reporting probabilities.

## Verification
Run `node tests/ASTRO_AGENT127_EVENT_OPTIMIZER_TEST.js`. To recreate the audit, run `node tools/agent127_event_optimizer_study.js` from the project root and inspect roster.json, study.json and generated audit data. No failed calculations in the study. Browser executable unavailable; Node and UI control mocks used instead.
