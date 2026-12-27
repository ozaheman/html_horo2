# Agent85 — Legal outcome records and missed-timing diagnostics

## Where to open
In Predictions → Legal event records (search jail, prison, bail, custody, release or court). From the event cascade, choose an existing legal route and use **Open jail, bail and release records**. The standalone report has the same panel.

## Recorded legal results (22 stages)
- Custody: arrest, remand order, actual custody entry, sentencing.
- Bail: application, hearing, adjournment, withdrawal, granted, refused, conditions, revoked.
- Release: order, actual bail release, actual jail or prison release, actual parole release, sentence completion.
- Court: acquittal, favourable, unfavourable or mixed court outcome, appeal decision.

Record a case alias, stage, actual local date, historical UTC offset, source or document reference and optional notes. Green/red/amber indicate the type of recorded outcome, not predictions. The panel separates latest recorded physical events from bail decisions, displays same-date records without inventing times or ordering, and does not infer current legal status. Bail granted is not physical release; revoked bail is not proof of subsequent entry; release does not itself establish acquittal. The record tool validates inputs but does not verify user-entered evidence. It is not legal advice.

Use **Chart context** to see all MD, AD, PD and SD intervals intersecting the actual recorded local day plus the active planets' KP NL, SL and SSL house links. The context uses the selected profile's existing chart and Vimshottari tree, not an outcome score or legal prediction. If dates are outside the supported tree, it reports unavailable. Date-only records do not establish an exact event time. Traditional H12 imprisonment, bail and release references remain separate, unvalidated reading material.

Records are local to the active report session, separated by profile. Use Export records (JSON) to retain them, then Import on the same profile. Import validates the whole file first and skips exact duplicates. Recalculating or reloading the report may discard session-only entries. No automatic sensitive browser persistence. The per-panel print includes entries from the active session. The print version omits controls.

Seven dated public example records illustrate the distinctions, with linked source references for Sam Bankman-Fried, Elizabeth Holmes and Nelson Mandela. They are not copied into native or partner records, and do not constitute horoscope validation.

## Agent85 missed-event diagnosis
Open Event Promise & Dasha Cascade → historical audit → Why did the timing screens miss events?
The five previously inspected, fixed Agent84 marriage records were recomputed with the existing Swiss sidereal calculation and unchanged Agent82 cascade. For each, fixed birth-time shifts of -15, -10, -5, -2, -1, 0, +1, +2, +5, +10 and +15 minutes were checked against the actual local day rather than selecting the best clock.

| Screen | Nominal event-day overlaps | Overlaps in 55 correlated scenarios | Cases with any shift overlap |
|---|---:|---:|---:|
| Full natal core + strict cascade | 0/5 | 0/55 | 0/5 |
| Cusp anchor + exploratory cascade | 0/5 | 3/55 | 2/5 |

Full mode stopped at natal promise in five cases. Anchor mode stopped at natal in two, SD in two and MD in one. All 55 scenarios had full date coverage. The diagnostic exposes the individual blockers, lord chains, and CSL NL/SL/SSL links in the machine-readable JSON. The D1 Jupiter/Saturn, D9 slow-transit and Karakamsha AD columns are exploratory midpoint context, not an independent test of their timing accuracy. BNN, annual, SBC and SAV were not independently extended in this diagnostic. No production rule was modified, no birth time was rectified, and birth-shift scenarios from the same chart are not independent. The result does not establish predictive accuracy.

## Verification
- Both native and partner fixture runs succeeded with 72 cascade routes (48 timed, 24 records-only), all 35 report sections and 23 divisional charts. Existing legal routes remain records-only.
- Agent69–84 targeted regression suites passed; Agent83/84 used the newly calculated report fixture.
- Agent85 tests: record stage separation, same-day handling, profile isolation, import validation, duplicate handling, escaping, private context, fixture integration and reproduction of the diagnostic.
- Standalone HTML script syntax checked. Full browser visual/end-to-end interaction was not tested in this run.

## Running the source package
Extract the complete ZIP to a new folder and follow its existing offline server workflow (serve_offline.py). This is a new version; the original package remains unchanged. The standalone HTML is the precomputed native/partner report; use the full app for new live ephemeris calculations.
