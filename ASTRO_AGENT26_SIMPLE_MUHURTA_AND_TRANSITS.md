# Agent 26 — simple Muhurta verdicts and colored transit results

## Usage
Open Predictions or Business → SBC → Find Muhurta (by event/date), then run a search.
- Green **Good Muhurta**: no implemented veto or conditional rule.
- Red **Bad Muhurta**: at least one traditional rule veto; a benefic contact cannot override it.
- Amber **Mixed Muhurta**: conditional/caution, without a veto or unknown required input.
- Gray **Incomplete**: required information is missing; never interpreted as good.
- Blue **Astronomy only**: medical event; no elective procedure timing or ranking.
- Contact nature is separate: Benefic, Malefic, Mixed, Neutral or Unknown. Mixed contact nature does not remove a red Muhurta verdict.
- Event-first rows compare marriage, business launch and travel at the *same* timestamp, profile and place using their respective implemented rule sets. For any additional selected event, the selected event is also evaluated. Alternatives are labeled Good / Mixed / Bad / Incomplete from actual calculations, not inferred from another event's result. If none passes, this is stated. Medical is never offered as an alternative. Existing shared-rule checks for other events aren't presented as independent alternate-event recommendations.
- Click a result for its short verdict, contact grade, first reasons and other evaluated events. Expand **Full calculation and rule evidence** for the original chart, Panchanga, Vedha evidence, Latta, Upagraha, Tara etc. CSV includes the grades and alternatives.
- The previous Detailed Muhurta panel has simple status headings and a contact nature column in its sampled scan; use the Finder for the cross-event comparison.

## Transit timeline
Both SBC entry points use the shared transit UI. Scan the timeline; its results display a color and explicit Benefic, Malefic, Mixed, Neutral, Conditional or Unknown badge in the time bar and table. The legend counts every observed interval, not just the on-screen first 250. Filter by nature without recomputing ephemerides. Dasha-active windows remain first; the chart shows the first 60 matching rows and table the first 250 matching rows. JSON export continues to include every computed interval. The existing colors distinguish mixed (amber) and conditional (violet).
 
## Scope / verification
This release changes presentation and cross-event comparison; no new classical election rules, clinical claims, time boundary formulas, or financial predictions are introduced. Good/Bad are symbolic checklist labels, not real-world outcome forecasts or reasons to make consequential decisions. Previous limitations on event coverage and sampled times remain.
The additional symbolic comparisons reuse one planetary snapshot per instant; extra rule evaluations occur without extra ephemeris snapshots. Medical-only searches remain observational.
Tests: 61/61 automated PASS, including 150 local HTTP script/style assets, existing Swiss/WASM calculation examples, new status/alternative/nature tests and mock DOM Finder event/date interactions. Live Chromium E2E could not launch (missing underlying Chromium executable), so no live visual acceptance claimed. The included browser E2E script can be run in a supported environment.
