# Agent56 — All-varga and multi-system historical method laboratory
Version Agent56.1 | 21 December 2026 | Agent55 production rules retained

## Access
Predictions → Lifetime Event Graph → Agent56 · Multi-system prediction research.
The standalone preview embeds the archive and supports filtering by field, rating,
house, route, cohort and timed/date-only scope. It includes selectable public cases,
23 chart diagrams, planet signs/houses, formula references, strength groups,
separate method verdicts, rule traces, and CSV export. Full application includes
native and saved-partner chart-only mode and historical-event analysis; private
observations are not inferred or persisted. The precomputed archive is lazy-loaded.

## Divisional charts
All 16 classical Shodashavarga charts, four additional Rao-convention charts, and
three compound charts are calculated from actual Swiss sidereal D1 longitudes:
D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D16, D20, D24, D27,
D30, D40, D45, D60, D81, D108 and D144. Each has explicit formula, theme, planets,
Ascendant, all twelve houses, house lord's placement and associated chart links.
D30 unequal boundaries are explicit. D60 counts from occupied sign (Rao
interpretation; other schools differ). D81=D9 of D9; D108=D12 of D9; D144=D12 of D12.
The "additional" charts are not claimed to be a uniquely standardized Jaimini set.
They are implemented per P.V.R. Narasimha Rao's published worked conventions.

**Legacy differences discovered:** the production divLon implementation has D20
movable Aries/fixed Leo/dual Sagittarius; the reference-based Agent56 uses
movable Aries/fixed Sagittarius/dual Leo. D27 production uses a harmonic-like
formula; the reference version uses elemental starts (Aries, Cancer, Libra,
Capricorn). Legacy fallback on D5, D108, D144 differs from the specific Rao or
compound definitions. On all 54 eligible charts there was at least one
placement difference for each of D5, D20, D27, D108 and D144. D6, D8, D11 and
D81 can coincide mathematically with the fallback under the chosen conventions.
Only Agent56 uses the reference versions; the old engine remains frozen.
Changing earlier production results requires explicit migration and comparison.

Sources (source links and formula notes also in application):
- BPHS, divisional-chart construction and Vimshopaka group/Viswa weights:
  https://www.horasad.com/download/ebooks/BRIHAT_PARASHARA_HORA_SHASTRA_1.pdf
- P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, section 6.2:
  https://studylib.net/doc/27086998/vedic-astro-textbook
- C.S. Patel, Navamsa in Astrology, compound discussion:
  https://storage.yandexcloud.net/j108/library/tpg6o28l/C.S._Patel_-_Navamsa_in_Astrology.pdf
- Rao, further division context: https://www.vedicastrologer.org/articles/pp_cond_dasas.pdf

## Vimshopaka and additional methods
Four BPHS Vimshopaka schemes (Shadvarga, Saptavarga, Dashavarga,
Shodashavarga) each total 20 weights. Each classical planet is graded via
Varga Viswa (own 20, great friend 18, friend 15, neutral 10, enemy 7, bitter
enemy 5) × weight / 20; compound friendship is derived from D1 natural and
temporary relations. Nodes not assigned nonstandard dignity grades. Not an
independent forecast score. Fine-chart clock uncertainty remains visible.

Ashtakavarga: seven classical BAVs with totals Sun 48, Moon 49, Mars 39,
Mercury 54, Jupiter 56, Venus 52, Saturn 39; SAV =337. Sign and natal house
SAV separated, with contributors and reduced BAV (Trikona/Ekadhipatya),
kaksha 3°45' and corresponding contributor grant. Event sample rule focuses on
Jupiter, Saturn and classical cusp lord (unique), checks actual transit into
core houses with each planet's own mean and bindu grant; competing low-bindus
are caution. No invented Rahu/Ketu BAV. 261 samples across 87 day observations;
no synthetic instants for coarser month/year dates. Source:
https://storage.yandexcloud.net/j108/library/lww9wzia/C.S._Patel_-_Ashtakavarga.pdf .

Numerology: driver/birth number, life path, raw DOB Lo Shu grid and explicitly
augmented grid, Pythagorean display-name number (not verified legal name),
personal year/month/day for the observed civil date. Personal year is fixed
single-digit reduction; months/days withheld if not supplied. Fixed event-house
number preferences are Agent56 hypotheses, not classical Jyotish rules.
286 of 287 observations have complete source DOB; no clock required. One
Neem Karoli Baba date-only record lacks full DOB. No prediction from name number.
Source: https://www.worldnumerology.com/do-your-own-reading/ .

Lal Kitab: whole-sign natal house relabelled Aries–Pisces, Pakka ghar table
as an explicitly selected tradition (example:
https://itbix.com/Content/samples/lalkitab.pdf#page=6 ), existing application's
35-year cycle with civil attained-age+1, generic favorable/challenging
house lookup and event-house overlay. **Limited proxy only, not the genuine
Lal Kitab annual relocated Varshphal chart.** Does not claim full scripture
interpretation or prescribe remedies. Sources:
https://www.astrosage.com/lalkitab/default.asp and
https://www.astrosage.com/lalkitab/lalkitab.pdf .
D6/D8/D11/D30 describe traditional themes only; no health or death forecasting.

## Research design
- Original Agent55 100 profiles and 264 observations unchanged. Additional
  six distinct personalities (George Clooney, Meryl Streep, Bruce Springsteen,
  Richard Nixon, Jimmy Carter and Winston Churchill) have 23 independently
  documented observations including four specified non-wins. Five AA and
  one A. New registry: 106 personalities, 287 observations (277 occurred,
  10 scoped controls). 54 timed (27 AA, 27 A/B); 52 date-only.
- Timed archive 158 observations: 148 occurrences, 10 controls. 87 day,
  18 month, 53 year. Existing 135 computed observations + 23 distinct new.
  Historical sources per event and birth retained. No clock guesses or
  rectification. Original development: 50; previously examined 50; new
  disjoint retrospective 6. Not random sampling or a blind/prospective trial.
- Fixed support/caution 0.6. Each varga independently screens MD/AD/PD
  placements and own house lordships against same route's core/support/caution.
  Support and competing scores remain visible; mixed → abstain. The exact
  entire event interval must agree; material changes within interval abstain.
  Each chart is tested separately; topic ensemble requires 70% available
  clock-stable context among D1,D9, route-topic and matching classical charts
  below D40. No 23-vote duplication. High-order D40+ not included as a new
  vote in ensemble. Raw without stability gate shown as a diagnostic.
- Clock perturbations: Ascendant recomputed at each minute −5…+5 (11
  samples); all nine planets recomputed at −5, 0, +5; chart screening abstains
  if Asc or one of active lords changes sign in these samples. This is a
  diagnostic, not a comprehensive bound on birth uncertainty. D20 onward
  equal divisions had no stable Ascendant among the 54 at these samples;
  D30 unequal division had 32 stable. D9 13/54 stable, D10 13/54,
  D1 47/54. High-varga event timing cannot reasonably be asserted precise.
- Isolate KP strict period gate, Parashari natal/direct/yoga subset,
  Jaimini, Varshaphala, SBC, fast/slow transits, old sampled crosschecks,
  all 23 divisional screens, numerology, Ashtakavarga and Lal Kitab.
  Some are exact intervals, others proxy samples or civil year so their
  denominators differ. Agent54 broad proxy for newly registered events.
- Report each method's matches, misses, non-win false positives, coverage,
  abstention, same-classified subset against Agent55, repeated MD/AD/PD and
  KP combinations counted once/observation, gate failure causes, route-specific
  counts. No outcome used in astrological scoring. Non-astrological comparison
  is AlwaysOccurs, NeverOccurs, and subtype frequency derived from original
  development cohort (leave-one-out within that cohort). The latter reflects
  heavy selection of documented occurrences, not a population event rate.
- Same-duration ±365-day shifted comparison for the topic ensemble. Adjacent
  periods are not genuine event-free controls. Original development and
  previously inspected holdout are not used as new independent confirmation.

## Results (timed cases only)
| Method | Hits / classified occurrences | False positives / classified controls | Abstained |
|---|---:|---:|---:|
| Agent54 broad | 10/143 | 2/10 | 5 |
| Agent55 strict | 1/144 | 1/10 | 4 |
| KP gate | 18/135 | 3/9 | 14 |
| Parashari screen | 2/145 | 0/10 | 3 |
| Jaimini | 40/139 | 0/9 | 10 |
| Varshaphala | 30/80 | 3/9 | 69 |
| SBC (sample) | 0/5 | 0/1 | 152 |
| Varga topic ensemble | 0/23 | 0/1 | 134 |
| Ashtakavarga (sample) | 5/72 | 0/9 | 77 |
| Numerology | 41/148 | 2/10 | 0 |
| Lal Kitab cycle proxy | 12/146 | 0/10 | 2 |
| Always occurs | 148/148 | 10/10 | 0 |
| Never occurs | 0/148 | 0/10 | 0 |
| Frequency prior | 108/108 | 10/10 | 40 |

On the new 23-record disjoint cohort, Agent55 has 1/19 occurrence matches
and 1/4 false positives; Jaimini 5/16 and 0/3 (4 abstentions overall);
Varshaphala 8/14 and 2/4 (5 abstentions). Numerology 6/19 and 1/4;
Ashtakavarga 0/13 and 0/4 with 6 abstentions; Lal Kitab proxy 1/19 and
0/4. The same-classified Jaimini vs Agent55 comparison uses 16 occurrences
and 3 controls (5 vs 1 hits, no false positives on that selected subset).
No production promotion: small, biased samples, dependent methods,
different coverages, broad historical date uncertainty and no rigorous
prospective validation. Do not infer odds of future life events.
155/158 timed observations had at least one window below Agent55 support
threshold; only six had any qualifying window. The topic ensemble has zero
accepted support in both observed and shifted windows; highly abstaining,
not evidence of timing value. Repeated patterns are descriptive, not effects.

## Verification
Swiss/WASM archive calculated from actual positions; synthetic native and saved
partner contexts tested separately (no invented personal history), data contracts,
weight sums, varga boundary/known example tests, BAV 337, explicit unknowns,
preview script evaluation and HTTP delivery. The regression JSON contains the
actual final results. Browser binary unavailable, so no real interactive browser
E2E acceptance claimed. User can open the standalone offline preview.

## Next research gate
Prioritize independently dated events, larger matched sets of verified AA
births and named contest negatives, stratified event routes, predeclared
alternative sensitivity protocols, fixed independent baseline and out-of-sample
testing. Treat multiple vargas as correlated evidence. Do not optimize weights
against revealed historical outcomes. Scientific reliability of astrology,
numerology or Lal Kitab as real-world prediction has not been established.

**Regression results:** 92/92 passed; 206 local script/style assets returned HTTP 200 (193 eager and 13 deferred).
