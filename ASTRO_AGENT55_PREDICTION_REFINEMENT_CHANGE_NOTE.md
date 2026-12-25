# Agent55 — Event-specific prediction rule refinement
21 December 2026 | Version Agent55.1 | Baseline: Agent54, unchanged

## Where to find the module
**Predictions → Lifetime Event Graph → Agent55 · Event-specific historical validation**.
The standalone case-study preview embeds the registry and frozen Swiss result archive
and needs no network or installation. Full application adds a separate native/partner
historical observation calculation with no inferred private history or persistent diary.

## Expanded registry
100 public personalities: original 50 plus 50 new; 264 sourced observations
(258 recorded occurrences and 6 named contest non-wins). Every birth record and
event has a source title and URL. This curated set is not a representative random
sample. Names span acting, music, sport, politics, business, technology, science,
literature, art, humanitarian work and spiritual/religious leadership.
20 additional spiritual/religious figures include Ramana Maharshi, Ramakrishna,
Yogananda, Sri Aurobindo, Sivananda, Chinmayananda, Jiddu Krishnamurti,
the 14th Dalai Lama, Thich Nhat Hanh, Maharishi Mahesh Yogi, Sri Sri Ravi Shankar,
Dayananda Saraswati, Prabhupada, Anandamayi Ma, B. K. S. Iyengar, Neem Karoli Baba,
Pope Francis, John Paul II, Desmond Tutu and Pema Chödrön.

Birth evidence: 22 AA and 26 A/B charts eligible for calculation; 52 biography-only
because of uncertain/absent clocks, unresolved zone/date information or conflicting
records. A rating measures provenance, not minute accuracy. No birth-time rectification
or invented time. Reliability guide: https://www.astro.com/astro-databank/Help:RR .
112 events have day precision, 30 month, 122 year. None has a verified event clock.
The archive evaluates 135 observations on 48 charts; 129 remain biography-only.
Only day-level events use 3 representative transit proxies (204 total, not actual
event times). Year/month events use full envelopes; day precision without verified
timezone uses a conservative envelope, not an invented event instant.

## House-specific event catalog
57 explicit routes, 46 documented in this registry; 11 as yet unrepresented.
Internal promotion and public-exposure/fame milestone are distinct hypotheses without
a classified observation in this frozen evaluation. A public honour is observable;
fame itself is not a measured probability. A promotion is not automatically inferred
from a new appointment, nor personal wealth from business valuation.

| H | Routes / examples | Recorded | Computed |
|---|---|---:|---:|
| 1 | Identity/name change, personal direction | 1 | 1 |
| 2 | Paid contract, earnings, asset milestone, family, speech | 4 | 4 |
| 3 | Publication, address, campaign, sibling, short travel | 15 | 8 |
| 4 | Relocation, property purchase, vehicles, educational premises | 6 | 3 |
| 5 | Childbirth/adoption, creative release, invention, romance | 15 | 9 |
| 6 | Employment, dispute resolution, competition participation | 5 | 4 |
| 7 | Marriage, business launch, contract/partnership, divorce | 46 | 27 |
| 8 | Capital event, acquisition, asset sale, inheritance, shared finances | 6 | 4 |
| 9 | Higher education, guru meeting, initiation, spiritual teaching, ashram, pilgrimage, foreign travel | 38 | 13 |
| 10 | Appointment, promotion, career entry, job change, product launch, religious role | 45 | 22 |
| 11 | Award, public honour, media exposure, election/sports win, networks, charity | 61 | 31 |
| 12 | Foreign relocation, retirement, retreat, institutional departure, major expenditure | 22 | 9 |

The exact 57 definitions and source scope live in a55_refinement.js. Health and
mortality outcomes are not medically forecast or used to recommend treatment.

## Frozen research model, not production predictions
All routes have primary cusp, required core houses, supporting/caution houses,
event-specific varga, and a declared broad Agent54 comparison route when available.

- D1 house/lord 10; Bhavat Bhavam 5; D9 and topic varga 10;
  KP cusp star/sub/SSL 20; MD/AD/PD direct, star, sub, SSL 45; active yoga 10.
- Threshold: support ≥60 and coverage ≥70; caution ≥60 with strong support
  yields mixed/indeterminate. Require cusp sub anchor, core contact on each of
  MD/AD/PD and the union of required core houses. Missing gate evidence abstains.
- D2 wealth, D3 effort, D4 property, D7 children, D9 relationship,
  D10 career, D12 family, D20 spirituality, D24 education. D20 uses movable
  Aries / fixed Sagittarius / dual Leo start. D24 uses odd Leo / even Cancer.
  Source: BPHS divisional chart definitions, https://www.horasad.com/download/ebooks/BRIHAT_PARASHARA_HORA_SHASTRA_1.pdf .
  Rashi Tulya D9/D10 remains visible context. The newly defined scoring
  weights and route gates are explicit hypotheses, not classical verse quotations.
- Jaimini and annual/Mudda exact intervals, SBC and transits contextual at
  proxy instants. These are not additional votes in the fixed weighted score.
- Score every intersecting PD interval; only full support throughout the recorded
  date envelope counts as a positive match. No cherry-picking favorable instants.
  Adjacent ±365-day exposure is a background contrast, never a verified non-event.
- Diagnostic tables count repeated planet/house and dasha patterns once per
  observation, report rule component coverage, support and caution, and expose
  route/gate failures. Observational counts are not causal effects.

## Historical comparison
Original 50: development cohort. New 50: separately researched retrospective
holdout; no outcomes entered into calculations, no fitting after results. This is
not a prospective blinded test. Preserve Agent54 results on original observations;
new subtypes use their declared broad proxy. One new identity observation has
no baseline route.

| Measure | Agent54 broad baseline | Agent55 strict candidate |
|---|---:|---:|
| Classified occurrence matches | 8/125 (6.4%) | 0/125 (0%) |
| Classified occurrence misses | 117 | 125 |
| Indeterminate | 3 | 4 |
| Baseline unavailable | 1 | 0 |
| Scoped control false positives | 1/6 | 0/6 |
| Same both-classified occurrences | 8/121 | 0/121 |
| New holdout occurrence matches | 2/59 | 0/61 |
| New holdout same both-classified occurrences | 2/59 | 0/59 |

Six scoped non-wins are observed outcomes from named political or sporting
contests. They do not establish general life-event absence or complete control
periods. Agent55's zero false positives are trivial because it also has zero
full-window positive calls. No candidate improvement is established.

Diagnostic raw threshold-only model: 1 positive match, 124 misses, 4
indeterminate, 6 negative controls. 134/135 observations include a segment below
the support threshold; four have a qualifying segment but not full-window support.
The entire sample is sensitive under at least one ±5 minute shift on the
event cusp, cusp lords, Ascendant or topic varga Ascendant. 134/135 have full
Jaimini coverage and 135/135 full annual coverage. All 204 day-level proxy samples
calculated. These findings motivate a redesign and data-quality research, not
retrospective threshold lowering. The new public-exposure route was added as an
unobserved prospective catalog entry after the frozen test; no existing score or
record changed.

## Required next steps
1. Add independently sourced exact event timestamps and documented event-free
   intervals; increase AA-qualified observations, especially underrepresented
   houses and internal promotions/public-exposure events.
2. Examine score component and gate failure traces on the development cohort only;
   evaluate individual event definitions, compare fixed alternative models with
   non-astrological and time-shifted baselines, guard against multiple testing.
3. Freeze any revision before evaluation on disjoint new cases; report uncertainty,
   positive predictive value where valid, and abstention separately. Do not treat
   the previous holdout as a new blind test.
4. Retain Agent54 as baseline and Agent55 as experimental. Astrology has not been
   demonstrated to reliably predict real-world outcomes; traditional scores are not
   calibrated probabilities, medical recommendations or financial advice.
5. Private native/partner observations can be entered separately in the full app;
   no actual personal event records were supplied or inferred here.

## Technical verification
Swiss/WASM calculation and archive regeneration; deterministic JS assertions,
VM script evaluation, preserved original module and HTTP asset delivery. Full
interactive browser E2E not performed because the Chromium binary is missing.
See ASTRO_AGENT55_REGRESSION_RESULTS.json for exact final test results.

**Regression result:** 91/91 passed; 202 local script/style assets returned HTTP 200 (190 eager, 12 deferred).
