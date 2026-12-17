# Agent 16 — SBC precision, name anchors and partner comparison
Date: 17 December 2026  
Base: Agent 15 SBC transit archive. Agent 16 is an additive revision; existing calculation methods and historical acceptance reports remain intact.

## Delivered
- Exact **front** pada / Navamsa Vedha under the documented mirrored-quarter convention. The source gives Krittika P1 → Shravana P4; the perimeter's opposite-edge order implies P1↔P4 and P2↔P3. Front-line rendering uses the corresponding quarter location. Birth Pada and 88th Pada matches are separate precision records, not independent corroborating events.
- The 28-star border is retained; the 27-star ordinary padas remain the basis of the calculation. A front target in Abhijit, source in Abhijit, or target quarter overlapping the distinct Abhijit span is marked unavailable. 104/108 ordinary-quarter paths are evaluable with Abhijit placement disabled; the four opposite-Abhijit cases remain unavailable. With the configured 28-star midpoint fixtures, 101/108 are evaluable; seven are withheld. Diagonal pada-level Vedha is not inferred.
- Source-aware name-anchor suggestion. Devanagari independent vowels, vowel signs, inherent vowels and ordinary consonant clusters; IAST (including long vowels and retroflex letters); multiple Latin pronunciation candidates. The user explicitly selects **Map name sounds**, then verifies highlighted grid cells. Single candidate preselects; ambiguous candidates remain unselected. Unsupported sounds/scripts and vowel-initial ambiguity stay manual. No birth-profile name is silently changed. Each option shows the source sound(s), screenshot label and cell coordinate.
- **Partner SBC comparison** selects a saved birth profile, validates date/time/coordinates/offset/settings, computes its own D1 and shared Vimshottari tree from its UTC birth instant, and independently evaluates its same-instant transits. Native and partner name anchors remain separate. Color-coded natal/transit markers, partner contact outlines and dashed rays are togglable on the same Chakra. Includes eight life-area comparisons, partner anchors, its own Dasha and individual contact evidence. No mutation to the primary profile or Dasha tree.
- Refined timeline: 6-hour, 1-hour (default), or 15-minute coarse step; each *observed* state change is bisected to a bracket no wider than one minute. Owner, Dasha, nature and compound state distinguish intervals. Open boundaries remain clipped; no fake ingress or egress. Chart bars and table are labelled for each native/partner. Scan can be cancelled; stale settings cancel results. Contacts shorter than the coarse sampling interval, or multiple crossings inside it, can be missed. It does not promise exhaustive or exact astronomical event timing.
- Additional scoped CSS, responsive layout with scrollable grid/table, and a portable desktop/mobile browser runner that seeds isolated test profiles and checks name suggestions, partner overlay, refined timeline and previous UI workflows.

## Source evidence and conventions
1. M.K. Agarwal, *Mystics of Sarvatobhadra Chakra and Astrological Predictions*, Navamsa Vedha section p.35: opposite-front quarter example. https://www.scribd.com/document/651620255/Mystics-of-Sarvatobhadra-Chakra-and-Astrological-Predictions-MK-Agarwal-Chi
2. *The Sarvatobhadra Chakra — an illustrated guide*, name-letter and vowel-ring layout, p.3; use with the user-supplied screenshot's rotated orientation and grouped letter labels. https://ayurastro.com/assets/sarvatobhadra-chakra-guide.pdf#page=4
3. Supplied SBC guide §4F; no fully specified diagonal quarter mapping, so diagonal exactness and Abhijit quarters are not invented. Alternative SBC corner and vedha traditions are not silently merged into Agent 15 geometry.
4. Plain Latin aliases are engineering assistance, not verified phonetic transcription. The name form supports manual overrides and displays candidates.
5. Ephemeris and astrology rules are distinct: Swiss computations and numerical transition brackets can be tested; traditional interpretations do not establish real-world event probabilities or justify financial, health or safety decisions.

## Executed verification
- **47/47 Node programs passed** (45 Agent 15 programs + 2 new). The local server asset check passed **137/137** resources.
- Agent 16 refinement test: 108 ordinary source-pada cases, mirrored reciprocity for 104 resolved paths, overlap guards, real Birth Pada and 88th Pada front-match evidence, 14 name/script test inputs, all 36 cell identities, independent owner windows, Dasha-state changes, cancellation, clipping and ≤1-minute simulated brackets.
- Agent 16 actual bundled Swiss/WASM integration: production main.js chart/Dasha extraction, two documented Mumbai reference profiles, separate D1 and Dasha results, invalid-data rejection, independent partner standalone chart equality, no primary state mutation. 48-hour coarse one-hour scan: 49 coarse observations, 103 evaluated instants, 80 owner-separated intervals, 58 refined intervals; every observed boundary bracket ≤60 seconds. These counts are test-fixture contacts, not personal event forecasts.
- Inherited external D7/D9/D10 reference gate remains unaccepted; no reference settings invented and no varga formula modified to force agreement.
- Browser E2E remains **BLOCKED** because local Chromium wrapper points to a missing executable. No browser screenshot, responsive visual acceptance or actual interaction pass is claimed. The browser runner and report are included.

## Run
1. Start the project with its existing offline server, then open index.html.
2. Select a birth profile; choose Predictions → SBC and click Analyze.
3. For name anchors, enter Devanagari/IAST or verify the Latin candidates and click Map name sounds; manually choose any ambiguous cell. Click Analyze transit.
4. Expand Partner SBC comparison, select a saved partner profile, map their name separately if desired, and analyze. Toggle Partner overlay; inspect the partner comparison table and detailed evidence.
5. Open Exact front-quarter paths and choose a timeline end date and coarse step. Refine timeline; cancel if needed. The table shows bounded observations, not guaranteed event predictions.
6. Run:
   node tests/ASTRO_AGENT16_SBC_REFINEMENT_TEST.js
   node tests/ASTRO_AGENT16_SBC_PARTNER_SWISS_TEST.js
7. When Chromium is installed, run:
   python tools/astro_agent16_browser_e2e.py --chromium /path/to/chrome

## Next work
- Validate diagonal and Abhijit quarter conventions against an explicit compatible worked source.
- Add verified language-specific pronunciation and name spelling workflow if required.
- Add event-boundary solvers for individual longitude-based conditions (rather than crossing observations only).
- Complete real desktop/mobile interaction and visual validation plus a compatible independent reference chart.
