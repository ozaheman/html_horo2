# Agent58 — KP promise evidence ranking and birth-time sensitivity
2026-12-21 | Research only, no release of an empirically validated astrology predictor

## Implementation
Agent58 preserves Agent57/56 and adds 100 method screens to a comparison archive. For every timed chart (61), calculates 11 distinct birth-clock scenarios (-15,-10,-5,-2,-1,0,+1,+2,+5,+10,+15 min) using the existing Lahiri Swiss WASM positions, mean node, numerical Placidus cusps (production KP implementation), KP stellar/sub/SSL links and independently reconstructed 365.25-day Vimshottari intervals. Confirms cusp JD agrees with birth scenario JD; no equal-house substitution. 671 timed chart calculations, 8,052 cusp instances and 6,039 planet instances across variants. Nominal 732 cusps and 549 planetary links. At each clock traces all 12 cusp star, CSL, SSL, all 9 planet direct/star/SL/SSL/combined links; all 57 event routes can be inspected at every profile. 52 date-only or unsuitable births withheld from timed calculations.

For each dated observation, test each component separately: natal CSL anchor and required house set; cusp star and SSL anchor; CSL stellar links and clean variant; MD/AD/PD star, SL and SSL individually; all-star/SL/SSL, full chain and CSL conjunctions. A Dasha component is supportive if its listed houses overlap at least one event core house. This broad rule is a research hypothesis, not a complete canonical KP judgment. Strict combined routes require all predeclared required houses and contact at every period level. Full recorded date/year/month UTC envelope is assessed exactly; mixed or unknown intervals abstain. Natal promise alone cannot predict timing. Five radius-based consensus screens for five nominated components are separate candidates (all sampled scenarios must agree). Caution and missing values remain explicit. Clock stability is measured both at lord-identity and exact house-link set level. A changing lord can preserve house links. Discrete samples are not complete error bounds or birth-time rectification.

## Data provenance
113 public personalities, 314 observations (185 timed: 171 occurred/14 scoped non-wins; 129 date-only). Seven disjoint new retrospective persons: Lee Iacocca, Walt Disney, Martha Stewart, George Lucas, Pope Benedict XVI, Al Gore, Steven Spielberg. Their 27 sourced observations consist of 23 occurred and four named contest non-wins. All seven birth clocks are included: 6 AA, 1 A (Disney, recollection). Birth source records and event sources listed in the source registry. Use date precision actually documented, not invented dates. New business formations, additional property parcels, internal promotions, ordinations/religious roles, and compensation-contract effective date. Compensation contract is not proof of earnings received. The four new controls are Lucas 1974 and 1978 Best Director non-wins, Spielberg 1978 Best Director non-win, Gore 2000 presidential result. They establish non-occurrence only of those exact contests. No normal event-free periods inferred from absent biography details. No new prospective validation. New historical profiles not used to fit scores, but selection bias, repeated subjects and related event types remain.

## Ranking definition
Rank by balanced observed match = 0.5*(hits / all recorded occurred + true negatives / all scoped controls). Unavailable/abstentions contribute no credit. Class-specific denominator and coverage always visible. Ranked only when both classes exist, otherwise event support counts only. Classified-only balanced value also exported for comparison. This is a descriptive proxy score on a biased sample, not objective accuracy, calibrated likelihood or an endorsement. Natal-only, sampled, proxy, interval and non-astrological methods retain scope labels. Different method variants overlap (not independent); rank across 100 screens is subject to multiple comparisons. Earlier method outputs retain original routes and resolution. Fixed frequency prior trained only on prior development cases, not new outcomes. AlwaysOccurs and NeverOccurs each score 50%. No data-driven weights or production rule changes.

| Method | Scope | hits / 171 | FP / 14 | TN / 14 | abstain | balanced |
|---|---|---:|---:|---:|---:|---:|
| AD SL | exact intervals | 106 | 4 | 10 | 10 | 66.7% |
| MD SSL | exact intervals | 103 | 6 | 8 | 2 | 58.7% |
| AD SSL | exact intervals | 98 | 6 | 8 | 14 | 57.2% |
| LalKitab | cycle proxy | 14 | 0 | 14 | 2 | 54.1% |
| All SSL | exact intervals | 50 | 3 | 11 | 21 | 53.9% |
| Jaimini | archived interval | 47 | 2 | 11 | 13 | 53.0% |
| Numerology | civil year | 46 | 3 | 11 | 0 | 52.7% |
| D2 | guarded interval | 8 | 0 | 14 | 10 | 52.3% |
| PD SSL | exact intervals | 78 | 5 | 8 | 54 | 51.4% |
| All SL | exact intervals | 53 | 3 | 10 | 21 | 51.2% |
| CSL anchor | natal only | 60 | 7 | 7 | 0 | 42.5% |
| Cusp SSL anchor | natal only | 61 | 5 | 9 | 0 | 50.0% |
| CSL + full Dasha chain | exact intervals | 20 | 3 | 10 | 15 | 41.6% |
| Prior KP | archived interval | 19 | 3 | 10 | 15 | 41.3% |
| Prior ranked robust | archived interval | 0 | 0 | 0 | 185 | 0% |

AD SL old cohort 95/148 hits, 3 FP/10 controls; balanced 67.1%. New independent-person retrospective subset 11/23 hits, 1 FP/4 controls; balanced 61.4%. New subset top AD SSL 13/23 hits, 0 FP/4 controls, score 78.3%, extremely small control denominator. AD SL 53/61 charts with >=1 event match, MD SSL 55/61. Nominal raw CSL alone is not a strong discriminator. Repeated case records are correlated. No evidence for scientifically validated astrology forecasts.

## Birth-clock sensitivity
Counts of stable identities/links (of 732 cusps and 549 planet instances at nominal clock):
| Radius | Cusp star | CSL identity | CSL link set | Cusp SSL identity | Planet SL identity | Planet SSL identity | Planet SL link set |
|---|---:|---:|---:|---:|---:|---:|---:|
| ±1 | 700 | 480 | 434 | 0 | 547 | 538 | 505 |
| ±2 | 676 | 274 | 254 | 0 | 547 | 532 | 479 |
| ±5 | 599 | 2 | 5 | 0 | 544 | 502 | 343 |
| ±10 | 446 | 0 | 0 | 0 | 539 | 476 | 218 |
| ±15 | 318 | 0 | 0 | 0 | 532 | 453 | 141 |
Cusp SSL changed in every sample set even at ±1 minute. Not a statement that all planetary SSLs are unusable; planet SSL identity often remains stable while occupancy/ownership can change. The earlier strict Agent57 gate abstains for all 185. Do not use cusp SSL identity as an absolute timing gate if the recorded birth time is uncertain; separately display evidence rather than treating nominal results as guarantees.

## Per life-event evidence (not accuracy rank; no controls in these categories)
| Event | Timed occurred | AD SL hits | AD SSL hits | CSL anchor hits | Jaimini hits |
|---|---:|---:|---:|---:|---:|
| Marriage | 23 | 20 | 16 | 7 | 4 |
| Property purchase | 4 | 2 | 1 | 1 | 2 |
| Business launch | 10 | 8 | 9 | 4 | 4 |
| Internal promotion | 3 | 3 | 3 | 0 | 2 |
| Compensation contract | 2 | 0 | 2 | 1 | 0 |
| Earned income | 1 | 0 | 1 | 1 | 0 |
| Spirituality aggregate | 16 | 14 | 13 | 4 | 3 |
| Education | 4 | 3 | 2 | 2 | 1 |
No claims of event-specific accuracy from these positive-only observations. Event and house ranking CSV includes all 100 screens, every 57 route, 12 houses, spiritual aggregate and prior/new subsets; rank blank for one-class/no-data groups.

## UI and application
Predictions → Lifetime Event Graph and Evidence Tools → Agent58 KP promise, birth-time sensitivity & method ranking. Lazy archive, cohort/event/house/precision/rating/method filters, scoped control counts, role and clock scenario tables, complete 57-route natal promise explorer, CSV export. Live native and saved partner (separate immutable contexts), radius and event choice, 120 age-year evidence-range plot and numeric table. Select/deselect support/caution, strict activation, MD/AD/PD SL and SSL exposure. Exposures are portions of symbolic time under the rule, not event probability. Unknown/partial scenarios excluded from activation plotted ranges (known scenario count displayed); age 0/119 may lose coverage due shifted birth/end. Selected-event historical comparison visible if archive loaded, but no automatic rank promotion. Private date optional; no personal history saved. Offline public preview uses frozen data only. Optional separate private example is calculated from supplied reference birth clocks, without asserting historical events.

## Verification
94/94 Node regression and HTTP asset tests passed, bundled Swiss test recomputed seven new persons and all 11 time samples. Actual native and partner chart-band calculations tested separately. Preview HTML render tests, group/one-class guards, range/consensus, chart-count, CSV and archive verification. Full interactive browser not verified: earlier Chromium wrapper lacked underlying binary; this environment still lacks executable. No modifications to earlier production prediction decisions.

## Next
More independently enrolled cases with matched opportunities and non-occurrence windows in each route, blinded prospective comparison against age/frequency baselines, and clustered confidence intervals for repeated people. Preregister hypotheses and compare common coverage; do not learn a rule simply because it scored highest on these 100 retrospective tests. 
