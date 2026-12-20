# Agent51 — Advanced KP source registry review and Dasha / transit evidence

## Scope

Continuing Agent50, this release audits the local Part 8 registry and implements a separately labelled natal/period screening layer. All previous chart, KP15, fourth-house-transcript, lifetime graph, Agent49 historical refinement and Agent50 multi-system methods are retained. No scores, thresholds or original candidate weights were changed.

### Registry coverage

| Item | Count |
|---|---:|
| Registered source rows | 406 |
| Schema-valid (house numbers, primary cusp, planets, polarity, name) | 406 |
| Distinct exact cusp/house/named-planet formulas | 341 |
| Formula groups shared by multiple labels | 44 |
| Exact formula groups with opposite polarity | 5 |
| Rows belonging to opposite-polarity groups | 14 |
| Source row with primary cusp absent from its house formula | 1 |
| Reviewed, fingerprint-pinned descriptive screens | 174 |
| Reference only (not calculated in Agent51) | 232 |

Each source row has its index, formula, named planets, polarity, review status and repeated/opposite formula references. Index plus source content is pinned; a changed fingerprint is not automatically admitted. Repeated source formulas are not independent votes. The source row with the missing primary house is not admitted; its original entry remains unchanged. Inventory counts are not unique validated shastra statements. The source registry itself is an existing locally authored compilation; no new primary textual validation was performed.

The 174 reviewed selections cover all 12 cusps. The remaining 232 are deliberately reference-only in this new layer (including sensitive health/mortality, private-conduct and unsupported or ambiguous labels). This does not assert the underlying legacy interpretations are scientifically valid.

## User workflow

- **Predictions → KP → KP legacy registry source audit**: all 12 cusp counts and expandable complete source inventory.
- **Predictions → Lifetime event graph → Advanced KP rule review & exact timing**: search, filter by primary house and review/conflict status, select a reviewed rule and date range, calculate exact MD/AD/PD intervals, inspect each period and graph the original related lifetime scores.
- The graph uses the inherited original support/competing values and a separate colored rule-status strip. Each label is mapped to the closest thematic lifetime track, not an exact equivalence. An unmapped entry has no baseline graph values.
- Download registry CSV. The standalone preview supports chart data filters, date ranges, Dasha evaluation and detailed traces. Its Sun/Moon transit result is a fixed Swiss fixture; new transit calculations require the full application.

## Rule definitions (new operational conventions)

The source legacy registry lists targets and named planets, but does not fully specify AND/OR semantics, event-specific denial rules or how to incorporate SSL. Agent51 therefore provides two clearly separate operational screens:

**Linked natal:** at least one target house from each of cusp Nakshatra-lord direct KP occupation/ownership, CSL combined KP occupation/ownership and SSL combined houses, and each named planet must have at least one combined route to the target group.

**Full natal:** linked natal plus every required target house within CSL combined significations. This is intentionally strict and not the same as the original legacy Part 8 verdict.

**Linked Dasha:** linked natal plus star and sub house links at each MD/AD/PD level, with at least one SSL link among the levels. **Full Dasha:** full natal plus linked Dasha and every target house in the union of period star/sub routes. The exact chronology uses the pre-existing half-open lifetime PD intervals and fixed profile-local UTC offset.

**Conflicts:** identical formula with positive and negative rows cannot qualify as linked or full even when the underlying house routes match. Formula reuse without opposite polarity is flagged but does not imply an independent vote. Different formulas remain separate. Incomplete data remains unknown; no fallback to zero.

**Master-guide check:** separate H1/H2/H3/H6/H10/H11 interlink as stated in the uploaded master guide's Quick Reference Matrix item 2: all six CSLs must have at least one link to the six-house group. This is a source-specific symbolic screen, not an amount of wealth or outcome guarantee.

**Boundary refinement:** one local calendar day per request. Existing Agent33 Sun/Moon KP subdivision solver uses direct-motion half-step probes and ≤1 second brackets; bracket uncertainty is excluded. Refine interiors at actual PD edges, calculate star/sub/SSL target links and active Dasha star/sub lord. Linked fast: all three routes linked and active lord; full fast: also every formula house in star/sub union. No continuous result is claimed outside solved interiors, and unseen reversals/tangencies may limit detection. Max 3,000 shared snapshots, with cancellation and no silent ephemeris fallback. Full/transit linked gates stay subordinate to Dasha and natal gates.

## Production Swiss fixture

Native fixture: 7 October 1977, 23:45, Mumbai (UTC+5:30). Of 174 reviewed entries: 0 full, 57 linked, 106 partial, 8 no link, 3 conflicting, 0 unknown. The six-cusp interlink matched its listed conditions. A selected career source row (“Boldness to Take a Job”, KP8-054) is linked, not full; 22 PD intervals from 1 Jan 2026 through 31 Dec 2027 include 4 linked and 0 full intervals. A day scan on 2 Jun 2027 found 83 bracketed roots, 84 inspected interiors, 989 astronomical snapshots and 73.034 seconds of excluded uncertainty; all 84 interiors had partial, not full or linked, combined evidence. The selected native chart is a computation fixture, not historical outcome evidence. Synthetic unit tests exercise full-match and conflict gates that did not occur in this real fixture.

No astrological result is represented as an empirically calibrated probability or guarantee. Do not use these screens for health, medical, safety, financial or legal decisions. Full live browser interaction cannot be claimed because the environment has a Chromium launcher but no browser executable; mock DOM/Canvas, preview parse, Swiss calculation and HTTP smoke tests are provided.

## Next: Agent52

Event-specific verified source-rule mapping instead of legacy formula reuse, house-group supporting/denying alternatives from supplied notes, rule-by-rule provenance and historical outcome evaluation with explicit date precision; preserve baseline and holdout policy.

**Regression result:** 87/87 tests passed; 190 local script/style assets returned HTTP 200. See `ASTRO_AGENT51_REGRESSION_RESULTS.json` for individual results and `docs/validation/ASTRO_AGENT51_KP_REGISTRY_AUDIT.csv` for the complete audit.
