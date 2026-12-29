# Agent110 — Event-strength ranges and independent rule comparison
Version 110.0.0 · 29 December 2026

## How to use
1. Open **Predictions → Type an event · past & upcoming**. Select Native or Partner. Type the exact activity, e.g. buying new house, buying new vehicle, marriage, business launch, getting job, promotion, buying office, renting office.
2. Select the start/end dates, reference date, event-specific geometry and MD/AD/PD/SD depth. Choose **SD** for finest calculated period boundaries. MD alone gives eligibility, not completion. Existing production KP, BNN/BAV and related contexts are retained.
3. The **Event strength · dates and evidence** card displays the score, production gate, exact date ranges, positive/negative/net points, and covered/missing houses. Up to 8 per past, ongoing and upcoming phase, ranked by score and then start date. Export every eligible ranked interval via CSV. Date boundaries use Dubai GST and an exclusive end. These are symbolic interval matches, not forecast dates.
4. Expand natal promise, MD→AD→PD→SD activation, and resultant. Select lanes separately; never merge purchase and sale, property and vehicle, career and business, or loan and outlay. The independent comparison uses the selected reference date/depth.
5. **Past events · verify & explore**: select actual date/time, check score and evidence, and save a documented event or genuinely verified no-event control. A date-only check is noon GST. Records freeze the score policy, layers and gates; older records remain unknown and are never rewritten.

## Scoring method (research only)
Each distinct core house = +2; each distinct auxiliary house = +1; each explicitly opposing house = −2. Core and auxiliary classifications take precedence over opposing classifications; H12 is protected as purchase outlay for property/vehicle. Unlisted opposition is never invented. The score for each layer is 100 × net points / maximum positive points, clipped to 0–100.
- Natal: separate combined CSL, its NL, SL and SSL house lists. Weighted 40/30/20/10 respectively. Full CSL, primary cusp anchor and any core are separate diagnostic gates. These house lists may be correlated.
- Activation: one core MD SL house suffices to begin. AD, PD and SD accumulate additional distinct required houses. At a finer selected depth, all core houses must be covered. Activation index = 100 × distinct core covered / core required.
- Resultant: signed points on the union of available period SL house lists. NL and SSL shown separately, not counted again in the same resultant. If an opposing group has not been defined, this is support-only; direction is unassessed.
- Rule strength = 35% natal + 45% activation + 20% resultant. Unknown inputs withhold the aggregate. These weights are analyst-chosen and uncalibrated; green ≥70, amber 50–69.9, red <50 are display bands, not evidence of real event probability. An eligible research range can have a failed production gate, and no match does not mean the event cannot happen. No medical/legal/financial/other record-only forecast is enabled.

Example, house purchase source core H4/H11/H12: MD H4, AD H11, PD H12, SD H3. Three core houses +6; competing H3 −2; net +4. Activation 100%; the actual combined score also depends on natal and auxiliary evidence. H6 can be a core in financed purchase lane; it is not automatically substituted for a core of the unfinanced rule.

## Frozen new-person validation
Four new individuals with AA-rated reported birth times and separately sourced event dates; the source certificates were not independently inspected. The dates and rules were frozen before calculation; no birth-time rectification. Prior registry names checked. Julia Child marriage date conflict excluded before computation; her separate documented TV series debut is used.
- Full CSL production: 0/4 event days; 0/240 comparison days.
- Primary-cusp anchor: 1/4; 57/240.
- Any-core CSL: 1/4; 57/240.
- Ranked research window (MD minimum, completed SL union, known score, no full natal requirement): 1/4; 60/240.
- ≥50 strength: 1/4; 57/240. ≥70: 0/4; 0/240.
Comparison days are ±30 source-local civil dates, not verified event-free controls. This is a small convenience cohort, not proof of independence or predictive accuracy. No new independently documented property, vehicle or business launch case was found in this stage. No calibration or change to production defaults. See source-linked case registry and pilot.
- Lucille Ball — marriage, 1940-11-30.
- Gordon Brown — appointment as Prime Minister, 2007-06-27.
- Nicola Sturgeon — formal swearing-in as First Minister, 2014-11-20 (peak eligible score 62.1%).
- Julia Child — regular TV series launch, 1963-02-11.

## Prepared-profile example
Using pre-existing profile birth data, GST, 29 Dec 2026–31 Dec 2030, SD:
- Native: no eligible ranked dates under the selected standard source property purchase route; this is a rule result, not denial of ownership.
- Partner: illustrative top property-purchase source research interval 21 May 2027 11:14:54 to 29 May 2027 23:47:18 GST, Rahu/Venus/Ketu/Jupiter; 62.2% rule strength, +6/−4/net +2, cumulative H4/H11/H12 100%; production not met. Not a probability or purchase recommendation.

## Technical
No change to original production gates, ephemeris, 1,002-reference catalog, annual archive or historical archive. Separate score module, UI, frozen pilot, versioned reference guide and tests. Standalone is the prepared two-profile HTML; full ZIP retains the editable application.
