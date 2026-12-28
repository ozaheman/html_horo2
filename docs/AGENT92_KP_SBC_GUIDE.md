# Agent92 — KP + SBC integrated result

## Open the app
Extract the release ZIP into a new directory. Run `python serve_offline.py` in the extracted folder and open the URL printed in the terminal. Use Swiss Ephemeris, calculate a profile, open Predictions → Report Centre → KP + SBC · integrated result. The standalone report HTML is a separate prepared Native/Partner preview; it does not contain live ephemeris or arbitrary-date recalculation.

## What is integrated
- The Agent89 formula catalog is evaluated using actual natal cusp sub-lord houses and the existing cumulative MD/AD and NL/SL/SSL-based PD/SD gates, at one exact selected timestamp.
- Agent83 uses the same timestamp and same natal profile to evaluate Rau SBC Vedha using planetary motion and nature. Only unique natal-anchor Vedha mapped to the formula's required houses and active in MD/AD/PD are counted as supportive or challenging. SD is a KP gate, not an SBC activation scope.
- Green: KP rule passes and complete SBC evidence is supportive.
- Amber: KP rule passes but SBC is mixed or incomplete.
- Red: KP rule not met, or KP rule passes with challenging SBC.
- Gray: no active mapped Vedha, unavailable or unresolved KP. Incomplete data is never treated as supportive certainty. Open the detailed row to see planet, direction, target birth anchor, activation, natal cusp and mapped house(s).
- KP still controls its own pass/fail. SBC is contextual, never substitutes for a missing natal promise, promotes a blocked period or supplies an additional hard gate. The original A82 route/alternate screens and full SBC analysis remain available.

The comparison also appears at exact-point inspection in Event shortlist, Combined events, and Event sequences; the displayed sequence-stage result is not a verdict for the full workflow.

The selected resolution (AD, PD or SD) changes KP's gate. The preceding gates remain mandatory. Custom timestamps are evaluated exactly when the full app's live ephemeris context is available; standalone samples never substitute a nearby date. Neither SBC nor KP establishes an actual future event or validated likelihood. Do not use these symbolic results as medical, legal, or financial advice.

## Lean release package
The full app's HTML, all JavaScript source and data modules, CSS, WASM/ephemeris, SBC and KP reference files, guides, licenses and server launcher are retained. Development validation exports and HTML previews, old root changelog/audit reports, archived files, screenshots, test code and development utilities are excluded. The previous full development ZIP is unchanged. For development tests and old audit history use that archive or the development workspace.
