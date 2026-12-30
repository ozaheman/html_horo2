# Agent134 — Event-specific KP rule refinement and historical comparison
**Vedic Jyotish Engine v134.0.0 · 30 December 2026**

## Workflow
1. Extract the release and start the existing offline server (`python serve_offline.py`). Select a native or partner and generate Predictions.
2. Open **Type an event · past & upcoming → Event timing explorer → Compare event-specific KP house rules · Agent134**. Select one of the eight ordinary activities and a complete GST date range, up to 366 days (end exclusive).
3. Click Compare event rules. Change timing layer (SL, NL, SSL), depth (MD, AD, PD, SD), and the independent natal gate (none; CSL/NL/SL/SSL any or full) without rerunning ephemeris. The original production count is always from the unchanged baseline route.
4. Select a formula to inspect its natal houses, missing/competing links, and exact Dasha interval windows. Contiguous equal-state time is merged; Inspect shows the starting underlying Dasha partition, while the previous Agent133 panel still displays every exact partition. No timing probability is displayed.
5. Export all matched, not-met, and unknown intervals as CSV, print the report, or open precise Gochar/SBC refinement around a representative noon. The handoff preserves the route, layer and depth; the original precise module retains its existing baseline core, not the alternative house grouping.

## Fixed house hypotheses (frozen before calculating the new case cohort)
The baseline is the actual selected production route, not a redefinition. Alternatives come from the user-supplied groupings and existing local reference materials, or are explicitly marked exploratory subsets. Each formula retains its event-specific cusp, karaka and divisional context; do not interpret an alternative as a new canonical shastra rule.

| Activity | Baseline core (current chart routes) | Alternative A | Alternative B |
|---|---|---|---|
| Marriage | 2,7,11 | 7,11 (reduced) | 3,7,11 (transcript example) |
| Property acquisition | 4,11,12 | 2,4,11 (legacy) | 2,4,11,12 (resource/outlay) |
| Vehicle acquisition | 4,9,11,12 | 4,9,10,11 | 4,11,12 (shared purchase group) |
| Employment | Existing mapped service route | 2,6,10,11 | 6,10,11 |
| Promotion | 6,10,11 | 10,11 | 2,6,10,11 |
| Job change | 3,6,10,12 | 3,10,11 | 3,6,10,11 |
| Appointment | 9,10,11 | 10,11 | 2,6,10,11 |
| Business launch | 2,7,10 | 2,7,10,11 | 7,10,11 |

Duplicate alternatives matching the chosen baseline are removed. Property/vehicle outlay house 12 is not treated automatically as loss; explicit competing sets still come from the existing Agent110 route policy. The exact original core and alternative source notes appear in the UI and audit. For promotion, compare H10/11 at AD depth as in the existing master-guide video 9. No finance, clinical, legal, mortality, or fertility outcome forecasts are introduced.

## New historical cohort
Four people, five date-level records. Astro-Databank labels all four natal records AA (quoted record/certificate); the original certificates themselves were not independently audited. The event date is from a non-astrological primary/first-party source. Dates, places and source links were frozen before the computations. These are previously unused examples within this local application archive, not a controlled prospective trial.

| Person | Birth details (source-local) | Birth reference | Event | Event source |
|---|---|---|---|---|
| Emmanuel Macron | 1977-12-21 10:40, Amiens, France, UTC+1 | [AA source](https://www.astro.com/adbvip/adbvip_12_21.htm?lang=e&nhor=432448nho2%3D432448btyp%3Dacx) | 2017-05-14 — Presidential inauguration, not election result | [Event record](https://www.elysee.fr/en/the-inauguration-of-emmanuel-macron) |
| Maxima Zorreguieta | 1971-05-17 20:05, Buenos Aires, Argentina, UTC-3 | [AA source](https://www.astro.com/astro-databank/Zorreguieta%2C_Maxima?nho2=109&nhor=1) | 2002-02-02 — Civil and church wedding on same date | [Event record](https://www.royal-house.nl/members-royal-house/queen-maxima/marriage-and-family) |
| Frederik X | 1968-05-26 23:50, Copenhagen, Denmark, UTC+1 | [AA source](https://www.astro.com/astro-databank/Frederik_X%2C_King_of_Denmark) | 2004-05-14 — Wedding to Mary Donaldson | [Event record](https://www.kongehuset.dk/en/the-royal-family/hm-the-king/) |
| Frederik X | 1968-05-26 23:50, Copenhagen, Denmark, UTC+1 | [AA source](https://www.astro.com/astro-databank/Frederik_X%2C_King_of_Denmark) | 2024-01-14 — Accession as king, leadership-start proxy (not elected or hired) | [Event record](https://www.kongehuset.dk/en/the-royal-family/hm-the-king/) |
| Tyra Banks | 1973-12-04 19:13, Inglewood, California, UTC-8 | [AA source](https://www.astro.com/astro-databank/Banks%2C_Tyra?lang=r&nho2=22&pa=nmo) | 2021-07-02 — Public launch of nationwide shipping and first permanent ice-cream shop, after pop-up; not incorporation | [Event record](https://www.prnewswire.com/news-releases/tyra-banks-announces-the-official-launch-of-smize-cream-the-super-premium-ice-cream-with-a-yummy-surprize-hidden-inside-every-cup-301324835.html) |

Frederik has two observations and counts as one person cluster. Accession is a leadership-start proxy for appointment, not an ordinary hired job. The SMiZE event is a commercial opening and nationwide launch, not incorporation. Excluded candidates lacking reliable timed births: Mary (date-only), Hugh Jackman (date-only), Anne Hathaway (C-rated), Reese Witherspoon (no reliable timed birth found), Arianna Huffington (conflicting date/time). No new exact property or vehicle transaction dates were established, so the previous three ranges remain exposure-only. Two older childbirth records remain record-only and unscored.

## Study design
- Five exact days × 61 source-local calendar dates = 305 new observations (5 recorded days, 150 dates preceding the unique event instance, and 150 subsequent dates of unverified category status).
- Replayed 652 previously examined observations separately: 9 exact event days, 180 named-instance controls, 360 unverified nearby dates, 103 property/vehicle range days. Total 957 observations, of which 14 exact recorded days.
- Every Dasha state is evaluated on the original half-open exact Vimshottari MD/AD/PD/SD partitions. The same calculation and recorded date apply to every formula. Unknown gaps stay unknown. A date counts as met if any positive-duration interval matches; noon matches are separate.
- Independent NL/SL/SSL timing chains use at least one relevant MD core house for eligibility, then accumulate required houses by AD, PD and SD. Natal CSL, NL, SL and SSL are independently screened for any or all required houses. No imputation or production mutation.
- Study summaries report all 12 layer/depth screens, eight fixed natal-gate + SL SD combinations, and separate noon indicators. The UI also lets every natal gate be combined with any chosen depth and layer.
- “Exposure” means observed matching hours / known hours; not probability of an event. The uniform-date comparison expected hits is each case’s fraction of matched days among the 60 nearby comparison dates, summed over cases with no unknown dates. These dates are not proven event-free; broad conditions can match every day.
- A Jupiter or Saturn sample contacts the existing event focal H / lord geometry; it is not an independent proof. The combined KP+J/S conditions are evaluated at the same noon only. BNN, BAV/Kaksha, designated varga and annual Mudda remain separate and do not veto Dasha candidates.
- Fixed formula and input hashes: method 61775010ac51b232de359e4d9bac47a1d21d03e9ce94a68808901f47476fa4bc; cohort 7d327ff1a99ff0a1523f6965af1e0629b8566bf29b3f8b9c82703fdb1f38bfe6. See freeze.sha256. No weights fitted, no winner selected.

## Main findings — new records only
Original production: 0/5. Baseline SL MD eligibility: 0/5, baseline SL SD: 0/5, baseline NL SD: 0/5, baseline SSL SD: 2/5. A candidate alternative for appointment (H2/6/10/11) matches Frederik’s accession under both SL and SSL, but its SL screen is active on all 60 surrounding comparison days for that person. It provides no day-level discrimination. Reduced marriage core H7/11 does not rescue an SL match; it actually removes the SSL match because the MD eligibility condition changes with the core. A subset is not necessarily a less restrictive rule when the MD condition is recomputed.

| Activity | Formula | SL exact days | NL exact days | SSL exact days | SL controls | SL other nearby | SL uniform expected hits |
|---|---|---:|---:|---:|---:|---:|---:|
| appointment | Existing selected core (9,10,11) | 0/2 | 0/2 | 0/2 | 0/60 | 0/60 | 0.00 / 2 |
| appointment | Status + recognition (10,11) | 0/2 | 0/2 | 0/2 | 0/60 | 0/60 | 0.00 / 2 |
| appointment | Income / service / role / gain (2,6,10,11) | 1/2 | 0/2 | 1/2 | 30/60 | 30/60 | 1.00 / 2 |
| marriage | Existing selected core (2,7,11) | 0/2 | 0/2 | 1/2 | 0/60 | 0/60 | 0.00 / 2 |
| marriage | Reduced partnership + fulfillment (7,11) | 0/2 | 0/2 | 0/2 | 0/60 | 0/60 | 0.00 / 2 |
| marriage | Transcript example (3,7,11) | 0/2 | 0/2 | 1/2 | 0/60 | 0/60 | 0.00 / 2 |
| business_launch | Existing selected core (2,7,10) | 0/1 | 0/1 | 1/1 | 0/30 | 0/30 | 0.00 / 1 |
| business_launch | Income / trade / profession / gain (2,7,10,11) | 0/1 | 0/1 | 0/1 | 0/30 | 0/30 | 0.00 / 1 |
| business_launch | Trade / profession / gain (7,10,11) | 0/1 | 0/1 | 0/1 | 0/30 | 0/30 | 0.00 / 1 |

### Production and independent observable match per recorded date
| Recorded event | Original production | Baseline SL SD | Baseline SSL SD | Jupiter | Saturn | Same-anchor double |
|---|---|---|---|---|---|---|
| macron-inauguration | Not met | Not met | Not met | Not met | Not met | Not met |
| maxima-wedding | Not met | Not met | Met | Met | Not met | Not met |
| frederik-wedding | Not met | Not met | Not met | Not met | Met | Not met |
| frederik-accession | Not met | Not met | Not met | Not met | Not met | Not met |
| banks-smize-opening | Not met | Not met | Met | Not met | Met | Not met |

On the fresh dates, Jupiter focal contact matched 1/5 and Saturn focal contact 2/5; the same-anchor double matched 0/5. These flags are active on 30/150 and 60/150 preceding named-instance comparison dates, respectively. They do not demonstrate day-level predictive validity.

## Separation from reused cases
The previous cohorts are tabulated independently. Below are SL/SSL full SD and comparison exposure by route and formula. Date ranges are not scored as hits.

| Cohort | Route | Formula core | SL exact | SSL exact | SL named controls | SL nearby | SL range time exposure |
|---|---|---|---:|---:|---:|---:|---:|
| replay Agent133 / fresh | marriage | 2,7,11 | 0/1 | 0/1 | 0/30 | 0/30 | — |
| replay Agent133 / fresh | marriage | 7,11 | 0/1 | 0/1 | 0/30 | 0/30 | — |
| replay Agent133 / fresh | marriage | 3,7,11 | 0/1 | 0/1 | 0/30 | 0/30 | — |
| replay Agent133 / fresh | business_launch | 2,7,10 | 0/1 | 0/1 | 12/30 | 10/30 | — |
| replay Agent133 / fresh | business_launch | 2,7,10,11 | 0/1 | 0/1 | 12/30 | 10/30 | — |
| replay Agent133 / fresh | business_launch | 7,10,11 | 0/1 | 0/1 | 12/30 | 10/30 | — |
| replay Agent133 / fresh | appointment | 9,10,11 | 0/2 | 2/2 | 0/60 | 0/60 | — |
| replay Agent133 / fresh | appointment | 10,11 | 0/2 | 2/2 | 0/60 | 0/60 | — |
| replay Agent133 / fresh | appointment | 2,6,10,11 | 0/2 | 0/2 | 0/60 | 0/60 | — |
| replay Agent133 / fresh | property_purchase | 4,11,12 | — | — | — | — | 0.0% |
| replay Agent133 / fresh | property_purchase | 2,4,11 | — | — | — | — | 0.0% |
| replay Agent133 / fresh | property_purchase | 2,4,11,12 | — | — | — | — | 0.0% |
| replay Agent133 / fresh | new_vehicle | 4,9,11,12 | — | — | — | — | 0.0% |
| replay Agent133 / fresh | new_vehicle | 4,9,10,11 | — | — | — | — | 8.1% |
| replay Agent133 / fresh | new_vehicle | 4,11,12 | — | — | — | — | 0.0% |
| replay Agent133 / reused Agent131 | marriage | 2,7,11 | 1/3 | 0/3 | — | 60/180 | — |
| replay Agent133 / reused Agent131 | marriage | 7,11 | 1/3 | 0/3 | — | 60/180 | — |
| replay Agent133 / reused Agent131 | marriage | 3,7,11 | 1/3 | 0/3 | — | 60/180 | — |
| replay Agent133 / reused Agent131 | business_launch | 2,7,10 | 1/1 | 1/1 | 30/30 | 19/30 | — |
| replay Agent133 / reused Agent131 | business_launch | 2,7,10,11 | 0/1 | 0/1 | 0/30 | 0/30 | — |
| replay Agent133 / reused Agent131 | business_launch | 7,10,11 | 0/1 | 0/1 | 0/30 | 0/30 | — |
| replay Agent133 / reused Agent131 | job_change | 3,6,10,12 | 0/1 | 0/1 | 0/30 | 0/30 | — |
| replay Agent133 / reused Agent131 | job_change | 3,10,11 | 0/1 | 0/1 | 0/30 | 0/30 | — |
| replay Agent133 / reused Agent131 | job_change | 3,6,10,11 | 0/1 | 0/1 | 0/30 | 0/30 | — |
| replay Agent133 / reused Agent131 | property_purchase | 4,11,12 | — | — | — | — | 0.0% |
| replay Agent133 / reused Agent131 | property_purchase | 2,4,11 | — | — | — | — | 0.0% |
| replay Agent133 / reused Agent131 | property_purchase | 2,4,11,12 | — | — | — | — | 0.0% |

## Native/partner calculations
Sixteen real Swiss Ephemeris smoke observations cover all eight event types for each of the two previously supplied Mumbai birth profiles. Past dates include the user-reported wedding, vehicle and business dates. Dates selected in future are only smoke computations, not event forecasts; the resignation date tested against a job-change route is not a matched semantic event. Partner charts on A’s event dates are comparative calculations only.

## Validation and next step
- Verified 652 replay days × 12 independent baseline Dasha screens against Agent133 (all exposure, any-time and noon values match); 652 original production noon checks match as well. All duration sums conserved.
- All 23 regression scripts Agent112–129, Agent131–134 (including earlier UI mock) passed; new tests verify fixed cohort/summary parity, all-gate selection, intraday/gap behavior, no production mutation, record-only guard, UI events, CSV and exact interval merging. Real Swiss WASM charts calculated for 4 newly sourced public profiles and the two native profiles.
- Full live graphical browser test unavailable: Chromium launcher exists but its executable is missing, and Playwright has no installed Chromium build. UI mocks and script syntax checks pass.
- No basis to claim improved astrology prediction accuracy or percentages. Preserve original production rules. Next, collect qualifying dated evidence for property/vehicle, diversify appointment and business cases, include independently documented event-free windows where feasible, and validate natal gate variations without adapting the frozen rules to current test outcomes.

## Reproduction
From app root: `node tools/agent134_rule_study.js`, then `node tests/ASTRO_AGENT134_EVENT_RULES_TEST.js`. Prior source records are retained under docs/agent131 and docs/agent132. Full raw observations and summary are in docs/agent134/study.json.
