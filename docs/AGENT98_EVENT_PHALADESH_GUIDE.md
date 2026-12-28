# Agent98 — Event-specific Phaladesh and stage discrimination

## What changed
The new **Predictions → Event Phaladesh · compare similar events** panel is the 46th report section. The unified native-and-partner dashboard remains the default and now embeds a concise stage-discrimination summary whenever an activity is inspected. All 45 earlier report sections, the 23 vargas, the previous KP/SBC rules, 11 birth-time scenarios, partner comparison and timing tools are retained.

Open the standalone HTML for your precomputed native and partner profiles, or extract the full ZIP, run the existing offline server (`python serve_offline.py`) and use the application. Select the desired profile, activity, exact Dubai GST time, original full or exploratory anchor KP pathway, and MD/AD/PD/SD depth. Scroll to Compare timing windows to scan a date range of at most five years, paginate filtered rows, inspect the midpoint or download the complete interval CSV.

## Event-stage differentiation
All 48 timed routes have a distinct real-world observation criterion, and nine overlapping families are provided: property, project lifecycle, career, education, travel, family, spirituality, income administration, recognition. Existing declared rival routes and every identical-formula route are included in the comparison. Distinct stages are never merged into a promised outcome.

Examples:
- Property booking, agreement, purchase, title registration, possession, sale, construction and relocation require their own dated records.
- Business enquiry, design win, award, commission, signed agreement and payment receipt are not interchangeable.
- Employment, new appointment, promotion, professional entry and change of work have separate descriptions.
- College application, admission, enrollment and examination are distinct.
- The 24 record-only legal, medical and other sensitive outcomes remain outside the timing route set.

### Identical KP formulas
The exact fingerprint is (focal cusp, sorted required core houses, sorted signature houses). There are 45 distinct fingerprints among the 48 timed routes.

| Pair | Cusp | Core | Signature |
|---|---:|---|---|
| Initiation / pilgrimage | 9 | 5,9,12 | 9,12 |
| Payment receipt / earned income | 2 | 2,6,11 | 2,11 |
| Appointment / spiritual role | 10 | 9,10,11 | 9,10 |

These pairs are mathematically indistinguishable by the existing KP gate formulas at each MD/AD/PD/SD depth for a given chart. Other varga or traditional context can differ, but no empirical evidence demonstrates that those differences resolve the actual event. Distinct fingerprints can also co-match because their house conditions overlap.

## Meaning of result
- **Only selected compared route met**: the selected cumulative gate is true and every compared rival is false at the same instant. This is conditional discrimination within the declared comparison set, not an event probability or real-world event.
- **Multiple related routes met**: the selected route and at least one related route are true at the same instant. Do not claim a specific stage happened.
- **Selected met; rivals unresolved**: the selected route is true but no known rival is true and at least one rival is unknown.
- **Selected gate not met**: the cumulative original KP gate is false. It does not show that the real event cannot happen.
- **Selected evidence unavailable**: the chart or period information is unknown.

Each comparison records shared and exclusive core / essential houses, active period links and the exact original cumulative gates. Exclusive links are not inherently adverse. No weighting or artificial ranking is introduced. The existing A94 integrated evidence is expandable at the selected exact instant using AD, PD or SD; standalone evidence is exact-prepared only and the full app can compute live points. Earlier Agent96 birth-time sensitivity is accessible through the existing compiled panel. Print this report includes the current result, timeline page and fresh-case audit.

## Fresh-person case pilot
Fixed route definitions, group definitions and source dates before calculation. Convenience selection, not random/prospective, and not a scientific accuracy estimate. Birth times reported AA by Astro-Databank; original records were not independently inspected. The source date and relevant civil-time zone were fixed per case. New names were checked against the earlier chart registries. Sources independently document events, not astrological reliability.

| Person | Event | Civil date | Existing timed route |
|---|---|---|---|
| Sandra Day O'Connor | Supreme Court oath | 1981-09-25 | appointment |
| Buzz Aldrin | NASA selection announcement | 1963-10-18 | appointment |
| Buzz Aldrin | Group reported to NASA | 1964-02-03 | employment |
| Buzz Aldrin | Wedding ceremony | 2023-01-20 | marriage |
| Renzo Piano | Centre Pompidou competition jury selection | 1971-07-15 | design_win (date conflict) |
| Anne Lacaton | Pritzker Prize announcement | 2021-03-16 | other_award |

The Piano case distinguishes jury decision from notice. Different institutional records give July 1 and July 16, also checked separately; the conflicted case is kept out of the five firm-date primary rows. Lacaton's actual birth commune is confirmed by Centre Pompidou and Astro-Databank source notes; its Bordeaux table location is independently retained as an alternate. No match-based time/place/date selection.

### Exact-day results (SD)
| KP method | Firm-date events | Conflicted date | Adjacent unverified days | Isolated firm-date matches |
|---|---:|---:|---:|---:|
| Original full | 0 / 5 | 0 / 1 | 0 / 84 | 0 |
| Original anchor | 0 / 5 | 0 / 1 | 0 / 84 | 0 |

Both alternative Piano dates and the Lacaton alternate birth location were also not matched. No documented negative-control periods were obtained, and nearby dates are not negatives. All five firm-date events were missed under both SD rules, so no improvement or reliability is established. Adding more filters cannot recover a missed upstream gate; the existing SD rule is not changed. Descriptive MD/AD/PD diagnostics were added after observing the SD misses and also returned no selected matches on these event days. Exploratory related-route hits appear on some days, but cannot be reclassified as successful matches. Four people and six dated milestones are too small for calibration, and case rows from one person are correlated. No exact verified property purchase/possession case was added in this pilot.

CSV: all 186 mode-date rows, including adjacent days, alternative dates/locations, exact UTC bounds, durations, original source URLs, and post-pilot descriptive diagnostics. The code verifies selection date states against direct Agent82 gate evaluation over the exact SD partitions, and freezes input hashes.

### Source URLs
- O'Connor oath: https://www.fjc.gov/history/judges/oconnor-sandra-day
- Aldrin selection and report date: https://www.nasa.gov/history/60-years-ago-nasa-selects-its-third-group-of-astronauts/
- Aldrin wedding: https://apnews.com/article/e8a3947a8a3b5dcd0dee57987db6be6e
- Piano jury date: https://www.centrepompidou.fr/fileadmin/user_upload/English_Press_Kit_Centre_Pompidou_2030_1.pdf#page=23
- Lacaton prize: https://www.pritzkerprize.com/laureates/anne-lacaton-and-jean-philippe-vassal
- Birth sources: see individual links in the CSV and the embedded historical audit.

## Validation
Both private chart fixtures recalculated with the existing Swiss ephemeris and 46 report sections each. Agent98 checked 11,808 direct route comparisons, identical-formula parity, 48 stage criteria, exact non-overlapping range coverage, partial data abstention, no sensitive timed routes, frozen hashes, 186 audit rows and mock UI interaction. This is software verification, not validation of astrology or event accuracy. No live browser visual verification was available in this environment.
