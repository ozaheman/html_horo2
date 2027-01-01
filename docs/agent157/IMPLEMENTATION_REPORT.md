# Agent157 — Professional Specialization & Business Phaladesh
Release 157.0.0 · 1 January 2027

## Executive findings
This release adds a research panel to the existing application, not a new validated forecasting method. The user can distinguish architect/planner, engineering consultant, contractor, developer, project/programme manager and other occupations; 24 operational, employment and income events; and separate MD/AD narrative for salary, consulting receipts, business turnover and personal asset accumulation. The original Agent155/156 career panels and production gates remain intact.

Historical results: 14 role-labelled people (eight newly added birth profiles with quoted AA ratings), 12 people with dated endpoints, 21 positive and three confirmed negative opportunity endpoints. In the eight-new-person subset, 12 positives and two negatives were computed. Six-lens role classifier: zero unique correct top labels out of eight new profiles; two ties containing the correct label; architecture-only baseline 6/8. This poor performance does not support using the classifier for career selection. At the event level, SSL union identified 6/12 fresh positive endpoints and 0/2 known negatives. Two negatives are far too few to establish specificity. Neither new nor legacy weights have been adjusted.

## 1. User workflow
Predictions → Report Center → Career & activity timing / Profession type / Career refinement / Business type → Professional Specialization & Business Phaladesh.
1. Select the native and event.
2. Choose the real business stage (e.g. submitted bid, signed agreement, outstanding invoice). The stage is a user-supplied practical prerequisite; it neither changes astrological flags nor validates an actual opportunity. Unspecified is unknown, not denial.
3. Choose inclusive local date range and AD, PD or SD. Native offset used for displayed date ranges. Intervals are clipped exactly, with end-exclusive semantics. The screen provides chronological or evidence-balance ordering of up to 100 rows, with total row count.
4. Inspect selected instantaneous KP CSL/NL/SL/SSL, each Dasha lord, D1/D9/D10 and event-specific D2/D4/D5 links, separately dated Jupiter/Saturn/Rahu/Ketu transit, BNN Saturn-chain and Jaimini AK/AmK/Karakamsha contact context.
5. Review each MD and AD's salary, consultancy receipts, business revenue and wealth themes. Choose the report date range and print. The historical source ledger and benchmarking panel remain accessible.

The standalone proof of concept uses two calculated natal chart snapshots already produced by the v156 Swiss Ephemeris / app Lahiri / mean-node pipeline. Transit snapshot is fixed 1 Jan 2027 08:00 UTC; full application permits selecting a separate transit sample. It is not an offline ephemeris recalculator in its own right.

## 2. Profession specialization
The explicitly defined research cues are:

| Role | Natural symbolism used | House cues | Distinction |
|---|---|---|---|
| Architect/planner | Venus, Mercury, Mars | 4,5,10 | Design, drawing, spatial planning |
| Engineering consultant | Mars, Mercury, Saturn | 3,6,10 | Calculation and technical service |
| Contractor | Mars, Saturn | 4,6,10 | Execution, labour and delivery |
| Developer | Jupiter, Mars, Venus | 2,4,7,11 | Property and transactions |
| Project manager | Saturn, Sun, Mercury | 3,6,10,11 | Coordination, accountability |
| Other | Mercury, Jupiter, Sun | 2,5,9,10 | Broad residual category, not a specific industry |

In each D1/D9/D10 frame the primary and supporting planet's placement and ownership are tested against the role-specific core houses. KP uses H10 CSL and links; BNN tests the Saturn-centred same sign/trinal chain; Jaimini uses AmK and tenth-from-AK-Navamsa contacts. The six screens are correlated and neither profession credentials nor employment status can be established by chart placement. Ties are retained. These are editorial modern mappings, not literal BPHS or Phaladeepika verses.

## 3. Business lifecycle catalog
| Event | Preferred practical stage | Anchor | Core houses | Additional distinguishing | Competing | Vargas |
|---|---|---:|---|---|---|---|
| New client enquiry | prospect | H3 | 3, 7, 11 | 10 | 8, 12 | D10 |
| Shortlisting / tender submission | submitted | H3 | 3, 6, 10, 11 | 7 | 8, 12 | D10 |
| Project award / appointment | submitted | H10 | 3, 7, 10, 11 | 6 | 5, 8, 12 | D10 |
| Signed agreement / appointment contract | selected | H7 | 3, 7, 10, 11 | 9 | 5, 8, 12 | D10 |
| Mobilisation / construction start | signed | H10 | 3, 4, 6, 10 | 11 | 8, 12 | D4, D10 |
| Milestone acceptance / design approval | active | H10 | 3, 6, 10, 11 | 9 | 8, 12 | D10 |
| Completion / handover / opening | active | H4 | 4, 10, 11 | 3 | 8, 12 | D4, D10 |
| Invoice issued / fee becomes due | delivered | H2 | 2, 3, 7, 10 | 11 | 8, 12 | D2, D10 |
| Consultancy payment received | invoiced | H11 | 2, 7, 11 | 3, 6 | 8, 12 | D2, D10 |
| Outstanding fee / debt recovery | invoiced | H11 | 2, 5, 6, 11 | 3 | 8, 12 | D2, D10 |
| Salary / employment earnings | employed | H2 | 2, 6, 10, 11 | 6 | 8, 12 | D2, D10 |
| Business revenue earned | business | H11 | 2, 7, 10, 11 | 3 | 8, 12 | D2, D10 |
| Personal wealth accumulation | business | H2 | 2, 11 | 4, 5 | 8, 12 | D2, D4, D10 |
| Lease / rent office | space | H4 | 3, 4, 10, 11 | 9 | 8, 12 | D4, D10 |
| Purchase office / commercial property | space | H4 | 4, 10, 11, 12 | 2, 7 | 3, 5 | D4, D10 |
| Staff recruitment / onboarding | vacancy | H6 | 2, 6, 10, 11 | 3 | 5, 8, 12 | D10 |
| Expansion / opening new branch | business | H11 | 2, 3, 7, 10, 11 | 4 | 8, 12 | D4, D10 |
| New business partner / ownership change | business | H7 | 3, 7, 10, 11 | 8 | 5, 12 | D9, D10 |
| Business acquisition completed | deal | H7 | 2, 7, 8, 10, 11 | 12 | 5, 6 | D2, D10 |
| Contract terminated / withdrawn | signed | H7 | 3, 5, 8, 12 | 9 | 2, 10, 11 | D10 |
| Professional disruption / setback | employed | H10 | 5, 8, 9, 12 | 6 | 2, 10, 11 | D10 |
| Business closure / cessation | business | H10 | 5, 8, 9, 12 | 7 | 2, 10, 11 | D10 |
| Award / recognition | unknown | H10 | 1, 5, 10, 11 | 9 | 8, 12 | D5, D10 |
| Promotion / leadership | employed | H10 | 2, 6, 10, 11 | 1 | 5, 8, 12 | D10 |

Core houses, distinguishing cues and competing cues are proposed hypotheses. Additional distinguishing cues can overlap the core; the balance counts them as additional emphasis, not independent evidence. H12 is an acquisition outlay in the office purchase screen and is not simultaneously treated as an automatic competing house. Lease and title ownership are kept separate. A salary, an invoice, receipt, business turnover and personal wealth are different accounting concepts; no currency value, future profit or practical advice is computed from a chart.

### Timing and comparator definitions
- MD one-hit eligibility: any single core house in active Mahadasha significators. This is a permissive screen, not a guarantee.
- Distributed: MD and AD each contribute at least one core house, and the union across the selected level (AD/PD/SD) covers all core houses.
- Distinct: distributed screen plus at least one differentiating house.
- Contextual Varga: distinct plus at least two selected core houses covered by D10 active lords' placements/ownership.
- NL/SL/SSL unions: separate full-core screens from the corresponding significator layers.
- Natal and distributed: distributed with CSL linked to the primary anchor or at least two core houses.
- D10 two: placement/ownership coverage for any two core houses without KP gate.
- Always and never: naive rule baselines.
- Duration exposure: for each observed opportunity, exact time fraction over a 31-day interval centred on the civil-noon reference instant (15.5 days each side). This is a prevalence measure of a rule, **not a false-positive rate** or a set of verified event-free days. Same-day outcome calculations use complete MD/AD/PD/SD. Scores are not probabilities.

## 4. Historical design and source-backed cases
Historical event sources were collected independently of birth-data sources. No birth time rectified using outcomes; frozen inputs and rule SHA-256 recorded in benchmark.json. Fresh-person subset was not previously in the searched case archives. No prospective blinding, outcome-free validation, chronological holdout or test-set tuning. Birth times of eight fresh profiles are quoted AA, not independently verified birth-certificate images. Some dates are ceremonies, openings or company announcements instead of individual transaction timestamps. Historical civil time zone where available; pre-standard-time Paris and New York references use approximate explicit local-mean offsets. Date precision typically day only, sampled at reference noon. Events from one person or same transaction are correlated.

### New-person outcomes
| Native | Ref date | Actual | Type / proxy | Source |
|---|---|---|---|---|
| Richard Meier | 1984-10-26 | Occurred | Getty Center architect named (selection, not signed contract) | [source](https://www.getty.edu/research/collections/static/pdf/IA10011.pdf#page=31) · [support](https://www.usmodernist.org/AIALAX/AIALAX-1984-06.pdf#page=3) |
| James Stirling | 1984-10-26 | Specific non-win | Getty shortlisted finalist, not selected | [source](https://www.getty.edu/research/collections/static/pdf/IA10011.pdf#page=31) · [support](https://www.usmodernist.org/AIALAX/AIALAX-1984-06.pdf#page=3) |
| Richard Meier | 2003-02-27 | Specific non-win | Team not selected for WTC master plan; award announcement endpoint | [source](https://www.renewnyc.org/PlanDesDev/Wtcsite/Sept2003Overview.asp) |
| Richard Meier | 1984-05-15 | Occurred | Pritzker formal ceremony (not first announcement) | [source](https://www.pritzkerprize.com/laureates/1984) |
| Philip Johnson | 1979-05-21 | Occurred | First Pritzker prize announcement, May 21 (newspaper report Tuesday May 22) | [source](https://www.washingtonpost.com/archive/lifestyle/1979/05/23/eclectic-architect-wins-the-first-pritzker-prize/fe1b4bd5-08e2-4166-bf8a-d8ca1714c448/) |
| Walter Gropius | 1919-04-12 | Occurred | Signed Bauhaus director employment contract | [source](https://www.bauhaus.de/en/discover/article/bauhaus-knowledge-in-a-nutshell/) |
| Walter Gropius | 1926-12-04 | Occurred | Dessau Bauhaus opening; private office design | [source](https://bauhaus-dessau.de/en/venues/bauhaus-building/) |
| Le Corbusier | 1952-10-14 | Occurred | Cité Radieuse inauguration Marseille | [source](https://www.fondationlecorbusier.fr/wp-content/uploads/2023/04/2022-10.pdf#page=1) |
| Le Corbusier | 1955-06-25 | Occurred | Ronchamp chapel inauguration | [source](https://www.fondationlecorbusier.fr/actualite/la-chapelle-de-ronchamp-a-70-ans/) |
| Gustave Eiffel | 1887-01-08 | Occurred | Tower agreement signed | [source](https://www.toureiffel.paris/en/news/history-and-culture/who-owns-tower) |
| Gustave Eiffel | 1887-01-26 | Occurred | Tower construction start | [source](https://www.toureiffel.paris/en/the-monument/history) |
| Gustave Eiffel | 1889-03-31 | Occurred | Tower completed and inaugurated | [source](https://www.toureiffel.paris/en/news/history-and-culture/133-years-and-1083-feet) |
| Alvaro Siza | 1992-05-14 | Occurred | Pritzker ceremony | [source](https://www.si.edu/object/pritzker-architecture-prize-1992-presented-alvaro-siza-sponsored-hyatt-foundation%3Asiris_sil_440807) · [support](https://www.pritzkerprize.com/ceremony-alvaro-siza) |
| John Roebling | 1867-05-23 | Occurred | New York Bridge Company appointed chief engineer | [source](https://cdn2.brooklynmuseum.org/features/docs/GERB_04_Chronology.pdf#page=2) |

### Known-person supplementary replay
| Native | Date | Outcome | Details | Source |
|---|---|---|---|---|
| Renzo Piano | 1998-06-17 | Occurred | Pritzker ceremony at White House | [source](https://www.pritzkerprize.com/ceremony-renzo-piano) |
| Warren Buffett | 2017-07-07 | Occurred | Berkshire Hathaway Energy merger agreement signed | [source](https://www.sec.gov/Archives/edgar/data/1032208/000119312518000589/d494912dex993.htm) |
| Warren Buffett | 2017-08-21 | Specific non-occurrence | Berkshire Hathaway Energy merger terminated, acquisition did not complete | [source](https://www.sec.gov/Archives/edgar/data/1081316/000119312517263638/d436851d8k.htm) |
| Warren Buffett | 2017-08-21 | Occurred | BHE merger agreement terminated | [source](https://www.sec.gov/Archives/edgar/data/1081316/000119312517263638/d436851d8k.htm) |
| Warren Buffett | 2022-10-19 | Occurred | Berkshire completed Alleghany acquisition | [source](https://www.berkshirehathaway.com/news/oct1922.pdf#page=1) |
| Richard Branson | 2021-07-11 | Occurred | First fully crewed Virgin Galactic test flight, founder aboard | [source](https://investors.virgingalactic.com/news/news-details/2021/Virgin-Galactic-Successfully-Completes-First-Fully-Crewed-Spaceflight/default.aspx) |
| Richard Branson | 2023-05-23 | Occurred | Virgin Orbit cessation announcement | [source](https://d1io3yog0oux5.cloudfront.net/_7d39fe0d9cdced634d2546da78c42449/virginorbit/news/2023-05-23_Statement_Regarding_Virgin_74.pdf#page=1) |
| Steve Jobs | 2006-01-24 | Occurred | Pixar merger agreement (existing replay) | [source](https://www.sec.gov/Archives/edgar/data/1001039/000119312506103659/d8k.htm) |
| Steve Jobs | 2006-05-05 | Occurred | Pixar merger completed (existing replay) | [source](https://www.sec.gov/Archives/edgar/data/1001039/000119312506103659/d8k.htm) |
| Steve Jobs | 2001-05-19 | Occurred | Apple first retail stores opened (existing replay) | [source](https://www.apple.com/newsroom/2001/05/21Apple-Retail-Stores-Welcome-Over-7700-People-in-First-Two-Days/) |


### Same-opportunity comparison (Getty, 26 October 1984)
Meier was named project architect, and Stirling was one of the shortlisted architects not chosen. The MD one-hit screen distinguishes the pair (Meier true, Stirling false); the D10 two-house screen flags both; both fail complete distributed core and SSL. On a second actual non-win, Meier's WTC master-plan entry, MD one-hit also flags the non-win. One successful pair is not sufficient to rank methods.

The corporate comparison distinguishes the Oncor transaction signing on 7 July 2017 from termination on 21 August and non-completion on the same date; Berkshire/Alleghany completion 19 October 2022 is an acquisition, not a personal payment. The company events are explicitly proxies relative to the associated leader's natal chart.

## 5. Benchmark results

### All endpoints

| Rule | Recorded hits | Hit rate | False hits on known non-occurrences | False-positive rate | Reference-time coverage |
|---|---:|---:|---:|---:|---:|
| mdOne | 16/21 | 76.2% | 2/3 | 66.7% | 75.0% |
| distributed | 3/21 | 14.3% | 0/3 | 0.0% | 16.6% |
| distinct | 1/21 | 4.8% | 0/3 | 0.0% | 8.3% |
| contextualVarga | 1/21 | 4.8% | 0/3 | 0.0% | 6.2% |
| sslUnion | 8/21 | 38.1% | 0/3 | 0.0% | 30.5% |
| slUnion | 6/21 | 28.6% | 2/3 | 66.7% | 31.7% |
| nlUnion | 1/21 | 4.8% | 0/3 | 0.0% | 0.7% |
| natalAndDistributed | 2/21 | 9.5% | 0/3 | 0.0% | 10.6% |
| d10Two | 17/21 | 81.0% | 3/3 | 100.0% | 75.3% |
| always | 21/21 | 100.0% | 3/3 | 100.0% | 100.0% |
| never | 0/21 | 0.0% | 0/3 | 0.0% | 0.0% |

### fresh person

| Rule | Recorded hits | Hit rate | False hits on known non-occurrences | False-positive rate | Reference-time coverage |
|---|---:|---:|---:|---:|---:|
| mdOne | 11/12 | 91.7% | 1/2 | 50.0% | 85.7% |
| distributed | 2/12 | 16.7% | 0/2 | 0.0% | 20.6% |
| distinct | 1/12 | 8.3% | 0/2 | 0.0% | 13.5% |
| contextualVarga | 1/12 | 8.3% | 0/2 | 0.0% | 10.6% |
| sslUnion | 6/12 | 50.0% | 0/2 | 0.0% | 34.9% |
| slUnion | 3/12 | 25.0% | 1/2 | 50.0% | 23.4% |
| nlUnion | 1/12 | 8.3% | 0/2 | 0.0% | 1.2% |
| natalAndDistributed | 1/12 | 8.3% | 0/2 | 0.0% | 11.1% |
| d10Two | 9/12 | 75.0% | 2/2 | 100.0% | 76.0% |
| always | 12/12 | 100.0% | 2/2 | 100.0% | 100.0% |
| never | 0/12 | 0.0% | 0/2 | 0.0% | 0.0% |

### known-person replay

| Rule | Recorded hits | Hit rate | False hits on known non-occurrences | False-positive rate | Reference-time coverage |
|---|---:|---:|---:|---:|---:|
| mdOne | 5/9 | 55.6% | 1/1 | 100.0% | 60.0% |
| distributed | 1/9 | 11.1% | 0/1 | 0.0% | 11.0% |
| distinct | 0/9 | 0.0% | 0/1 | 0.0% | 1.0% |
| contextualVarga | 0/9 | 0.0% | 0/1 | 0.0% | 0.0% |
| sslUnion | 2/9 | 22.2% | 0/1 | 0.0% | 24.3% |
| slUnion | 3/9 | 33.3% | 1/1 | 100.0% | 43.3% |
| nlUnion | 0/9 | 0.0% | 0/1 | 0.0% | 0.0% |
| natalAndDistributed | 1/9 | 11.1% | 0/1 | 0.0% | 10.0% |
| d10Two | 8/9 | 88.9% | 1/1 | 100.0% | 74.4% |
| always | 9/9 | 100.0% | 1/1 | 100.0% | 100.0% |
| never | 0/9 | 0.0% | 0/1 | 0.0% | 0.0% |


### Per-event exposure and data gaps
| Event | Positive count | Negative count | Distributed matches | SSL matches | D10 two matches |
|---|---:|---:|---:|---:|---:|
| award | 2 | 2 | 0/2 | 1/2 | 2/2 |
| recognition | 4 | 0 | 1/4 | 2/4 | 3/4 |
| contract | 4 | 0 | 1/4 | 1/4 | 4/4 |
| handover | 5 | 0 | 1/5 | 2/5 | 3/5 |
| mobilisation | 1 | 0 | 0/1 | 1/1 | 1/1 |
| acquisition | 2 | 1 | 0/2 | 0/2 | 1/2 |
| contract_cancel | 1 | 0 | 0/1 | 0/1 | 1/1 |
| closure | 1 | 0 | 0/1 | 0/1 | 1/1 |
| expansion | 1 | 0 | 0/1 | 1/1 | 1/1 |


Remaining events have no new historical observations: enquiries, shortlisting, milestone acceptance, invoices, received fees, recovery, salary, personal wealth, business revenue, office lease/purchase, recruitment, new partner, setbacks, promotion. Internal code support is not empirical event accuracy. Corporate cancellation is not generalized personal setback; company office expansion is not personal gain.

### Profession classifier outcomes
| Cohort | Profiles | Unique correct top | Correct included in top tie | Always-architect descriptive baseline |
|---|---:|---:|---:|---:|
| fresh person | 8 | 0 | 2 | 6 |
| known-person replay | 6 | 0 | 2 | 2 |
| all | 14 | 0 | 4 | 8 |

| Person | Documented broad role | Top hypothesis (ties retained) |
|---|---|---|
| Richard Meier | architect | engineer |
| James Stirling | architect | other |
| Philip Johnson | architect | developer |
| Walter Gropius | architect | architect, engineer |
| Le Corbusier | architect | other |
| Gustave Eiffel | engineer | architect, developer, engineer, manager |
| Alvaro Siza | architect | contractor, developer, other |
| John Roebling | engineer | manager, other |
| Renzo Piano | architect | manager, other |
| Steve Jobs | other | manager |
| Warren Buffett | other | manager, other |
| Richard Branson | other | contractor, developer |
| Donald Trump | developer | developer, other |
| Frank Lloyd Wright | architect | other |


Interpretation: six-lens screen has no uniquely correct top sector in the entire 14-profile cohort. It performs worse than the descriptive always-architect baseline in this deliberately architecture-heavy selection. Do not use it for hiring, scope allocation or commercial decisions. A balanced categorical sample with actual roles and independent business-stage exposures is needed. No new contractor or project-manager labels; not all six roles tested. Eight fresh persons are a small retrospective case series, not a validated holdout.

## 6. Implementation and verification
- New research module: src/predictions/analysis/a157_business_phaladesh.js; stored summary a157_benchmark_data.js.
- Integration in report center, lazy-load list, version and help. Previous panels remain unchanged.
- Reproducible roster and benchmark scripts under tools/; source ledgers docs/agent157/roster.json and benchmark.json. Both original user native chart snapshots are in docs/agent156/proof_profiles.json.
- New test checks 24 routes, missing evidence, exact AD/PD/SD clipping, duration fractions, case opportunity IDs, data/rule hashes, 4 MD/AD narrative dimensions and mock UI selection.
- 59 regression scripts passed; final new module re-run after display refinements. All six embedded scripts executed in an isolated VM and both PoC profiles mounted. Chromium wrapper present but executable binary missing, so real graphical browser and print layout not verified. Main package ZIP integrity checked.
- No fitted weights, calibrated probability percentages, certified financial forecast or new production gate. Astrological rules lack established predictive validity; this is a transparent exploration.

## 7. Next validation priority
A person-separated, balanced sample of real architects, engineers, contractors, developers and managers, with source-quality grades, opportunity-level exposures (awarded and declined tenders, accepted and rejected candidates, cleared and unpaid invoices), actual stage records, documented dates, and age/career-context non-astrological baselines. Freeze rules and thresholds before scoring. Compare only same endpoint definitions, then consider weights if genuine out-of-sample discrimination emerges. Nothing here warrants a change to practical legal, employment or financial decisions.
