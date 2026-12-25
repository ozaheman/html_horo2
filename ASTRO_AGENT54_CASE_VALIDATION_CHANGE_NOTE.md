# Agent54 — Public case studies and retrospective prediction audit
Version Agent54.1 | 21 December 2026 | Base: unchanged Agent53 calculation rules

## What was added
Open **Predictions → Lifetime Event Graph → Prediction validation · public case studies**.
The registry includes 50 people across cinema, sports, entrepreneurship, science,
politics, social reform, spirituality, literature and art; 121 sourced milestones,
with a source URL on each birth record and each event. The standalone preview
includes the frozen Swiss Ephemeris archive and all registry data; interactive
recalculation and private diaries are available only in the complete application.

- Birth reliability filter: AA (document/record-based) is primary; A/B
  exploratory; C, DD, X, unrated or incompatible historical date conventions
  are biography-only, without invented clocks or rectification.
  Rating definitions: https://www.astro.com/astro-databank/Help:RR .
  A rating describes provenance, not guaranteed minute accuracy.
- Filter by field, cohort and birth-data tier; select a milestone to see its
  source, recorded interval, classification, exact MD/AD/PD windows, supporting
  and competing houses, natal cusp promise, star/sub/SSL and strict KP gates.
- Exact available Parashari PD, Jaimini first-cycle period, and annual
  Varshaphala/Mudda windows; D9/D10 and other event-specific divisional and
  Rashi Tulya context. Day observations additionally have illustrative samples
  across all eleven installed multi-system methods, including SBC, transit,
  double transit, Sookshma and Ashtakavarga. These are not actual event instants.
- Date precision retained: 62 day, 16 month, 43 year. None of these public
  observations has an exact verified clock. Unknown offset uses a conservative
  UTC+14 to UTC−12 envelope (50 hours for a day). No day-specific transit claims
  for month/year records. Report coverage, unknowns, and duration fractions
  instead of treating missing evidence as negative or selecting a favorable date.
- ±5 minute birth-time diagnostic for the event-relevant KP cusp, star/sub/SSL
  and Ascendant. No adjustment or rectification. This is not an estimate of
  full birth-time uncertainty.
- Separate native/partner observation diary: user-confirmed occurrence or
  explicit absence, day/month/year/range/clock as available, optional offset,
  per-profile identity; same rules for both profiles, no conflation. Can export
  session-only results as JSON; no silent persistent storage. No private past
  event history was supplied, so user-specific matching remains unmeasured.
- CSV and detailed JSON exports; archived results load on demand. No change to
  Agent53 thresholds or prediction rules.

## Frozen baseline findings
50 people, 121 observations. 14 AA + 12 A/B profiles yielded 26 independent chart
contexts and 66 computed events (37 AA, 29 exploratory). Remaining 24 profiles
are biography-only; 55 observations retained but not timed. No eligible
profile failed to calculate in the archive.

| Existing combined support ≥60 with coverage ≥70 | Occurrences |
|---|---:|
| Support for entire recorded interval | 5 |
| Below support threshold throughout | 59 |
| Variable or incomplete | 2 |
| Total | 66 |

Classified observed match proportion = 5/64 (7.8%). This describes this selected
retrospective sample, **not** validated predictive accuracy, a probability of
future events, or a false-positive rate. Diary tests exercise explicit absences;
public biographies supply only occurrences. Adjacent ±365-day intervals are
background exposure, not confirmed event-free controls. Category mappings are
broad, especially awards, career and appointments. The registry is not a random
sample and the reserved every-fifth-person split is not an independent blind test.

| Threshold (diagnostic only) | Fully supported events | Mean observed-time support exposure | Mean adjacent-time support exposure |
|---|---:|---:|---:|
| 40 | 29 | 46.2% | 49.0% |
| 50 | 13 | 24.8% | 24.3% |
| 60 (frozen) | 5 | 8.4% | 8.2% |
| 70 | 0 | 0.0% | 0.3% |

The support exposure contrast is weak at all tested thresholds. Do not improve
the apparent score by lowering the threshold after observing the data.
All 66 event-relevant sensitivity diagnostics change under at least one ±5 minute
variant. Strict KP gate qualifies for some or all of the interval in 12/66
cases; not a standalone occurrence prediction. 35 day-level observations yielded
105 proxy samples with all eleven methods available; remaining 31 evaluated
observations were coarse and not sampled for fast transit/SBC. Exact available
Parashari, Jaimini and annual window coverage was obtained for all 66.
Method support/caution can overlap; repeated proxy instants are not independent.
At proxy instants, Parashari support was 0/105 and SBC caution 105/105: inspect
overbreadth and conflicting interpretations before changing the model.

| Event route | Matched | Missed | Indeterminate |
|---|---:|---:|---:|
| Career | 3 | 23 | 1 |
| Marriage | 1 | 11 | 0 |
| Promotion | 0 | 10 | 0 |
| Job change | 1 | 5 | 1 |
| Business | 0 | 6 | 0 |
| Children | 0 | 2 | 0 |
| Travel | 0 | 2 | 0 |

## Verification and limitations
The existing Swiss Ephemeris integration test calculates the case archive, rather
than inserting hand-selected outcome labels. Unit/VM/UI contract tests cover
source structure, date precision, reliability exclusion, exact overlap weighting,
diagnostics, diary identity and mock preview boot. HTTP smoke verifies assets,
including the lazy archive. Full interactive real-browser E2E was not run
because Chromium executable is missing. Historical planetary positions depend
on the existing Swiss implementation and supplied historical clock/zone data.
Traditional astrological signals are unvalidated hypotheses, not reliable
medical, financial, or other high-stakes predictions.

## Recommended Agent55
Separate career awards from appointments, promotions, employment changes and
business formation; obtain independently dated comparison periods and explicitly
documented absences. Establish definitions, thresholds and held-out cases before
fitting any new rules. Report both matches and missed/false-positive cases, with
birth-time sensitivity. Keep the unchanged Agent53 baseline as the comparator.

**Regression gate:** 90/90 passed (89 Node/VM/Swiss checks, plus independently
rerun HTTP smoke: 198 local assets, 187 eager and 11 deferred).
