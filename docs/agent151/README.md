# Agent151 — Date-range printing and event-specific Varshaphala
Version 151.0.0 | 31 December 2026

## Implementation
- Report centre toolbar → **Print date range**. Start and end inclusive in the selected birth profile fixed UTC offset. Choose all 12 houses plus five event analyses or a single event, and select Mudda or Annual Moon comparison. Preview then print; changing inputs invalidates stale preview. Up to ten calendar years (solar years may cross calendar boundaries). Ordinary full-report printing is unchanged.
- All overlapping solar years are calculated lazily using existing solar-return and exact monthly roots; original chart epochs are preserved, while displayed intervals are clipped. Out-of-range sampled Gochar narratives are omitted.
- Seven classical planet speeds are measured as signed sidereal longitude differences over ±0.02 days using the same selected ephemeris and ayanamsa, with angular wrap. Mean orbs, sign angle, signed error and relative speed determine local motion; exact, stationary, out-of-orb and unavailable states kept separate. The Ithasala/Ishrafa labels are **candidates**, not full classical perfection tests. No station/next-exact root verification.
- Existing five event routes used (vehicle is existing typed-event exploratory variant, not production). Existing natal CSL/NL/SL/SSL, one-core MD eligibility, AD/PD/SD completion, penalties and rule-strength score preserved. Exact intervals intersect SD, Mudda and monthly boundaries, rank strict matches first then existing rule-strength, show top five (all counted), with each lord's NL/SL/SSL core, competing houses and missing evidence.
- Verified existing Vivaha, Karma, Vanik and Yashas Sahamas when relevant; natal Sahama lord SL links, contacts and period activation. No invented dedicated property or vehicle Sahama. D4/D9/D10/D16 placements at natal, annual and monthly returns; relevant topic lord house, karaka and Lagna. No cross-system vote.
- All-life report includes age-aware monthly 12-Bhava narratives and existing sampled MD/AD/Gochar/BNN material only when its midpoint is within the clipped interval. Separate existing annual Gochar, Varga and Ashtakavarga tools remain accessible.

## Historical audit
Fixed methods compared over full named calendar years. The fresh marriage case is new to the workspace registry search, with A-rated reported birth time (not AA); recorded date was known before execution; not a blinded prospective trial. Earlier cases are explicitly reused. No event-free control periods verified; interval exposure is not a false-positive rate. All strict production-style checks miss these four recorded dates. Promotion logic is implemented but has no eligible independent historical record in this release. Eisenhower’s documented rank date was not used because reported birth time is DD (conflicting/unverified).

| Event / record | Date | Cohort | Strict KP | Progressive SL | Mudda core | Applying friendly | Varga Kendra/trikona |
|---|---|---|---|---|---|---|---|
| Princess Eugenie · marriage | 2018-10-12 | New public | miss / 0.0d | miss / 0.0d | miss / 151.9d | miss / 84.8d | miss / 176.0d |
| Elvis Presley · property_purchase | 1957-03-25 | Prior replay | miss / 0.0d | miss / 44.5d | hit / 343.7d | hit / 122.4d | hit / 243.5d |
| Elvis Presley · new_vehicle | 1955-07-07 | Prior replay | miss / 0.0d | miss / 0.0d | miss / 171.7d | hit / 113.4d | hit / 150.7d |
| Ted Turner · business_launch | 1980-06-01 | Prior replay | miss / 0.0d | hit / 88.1d | hit / 314.3d | miss / 201.1d | miss / 274.3d |

Each cell shows any observed event-date intersection and total matched calendar-year exposure in days. Examples: a 343.7-day property Mudda hit and 366-day CNN Sahama hit do not isolate timing. Strict + Mudda/applying/varga retained zero event-date matches. No revised weights accepted. No estimated probability.

## Sources
- Tajika: Hāyanaratna III.1 (orbs), III.3 (Itthasala and actual planetary motions), III.4 (Isarapha), translated by Martin Gansten. https://www.wisdomlib.org/hinduism/book/hayanaratna-the-jewel-of-annual-astrology/d/doc1500903.html ; https://www.wisdomlib.org/hinduism/book/hayanaratna-the-jewel-of-annual-astrology/d/doc1500905.html ; https://www.wisdomlib.org/hinduism/book/hayanaratna-the-jewel-of-annual-astrology/d/doc1500906.html
- Eugenie birth: https://www.astro.com/astro-databank/Eugenie%2C_Princess_of_York ; wedding: https://www.royal.uk/princess-eugenie-and-mr-jack-brooksbanks-wedding-day-windsor
- Replayed sources retained in docs/agent135/frozen_cases.json (Elvis property and financed car) and docs/agent142/frozen_cases.json (Ted Turner CNN operational launch); source links also retained in range_samples.json.
- Excluded promotion: https://history.army.mil/Research/Reference-Topics/5-Star/macarthur/ ; birth time quality DD: https://www.astro.com/astro-databank/Eisenhower%2C_Dwight_D.

## Tests and remaining work
- 12 reports generated: 2 user profiles + 3 public profiles; 19 solar-year overlaps, 84 month intersections, 27 event-year assessments and 603 exact interval assessments. Angular wrap, retrograde, stationary, missing speed, exact contact, invalid date, date clipping, conservation, profile isolation and stale preview tested.
- 53 regression scripts passed (latest Agent151 adds control UI mock; full actual browser visual interaction unavailable: Chromium launcher exists but binary missing).
- 12-page Native A sample PDF, January–March 2027, generated from report HTML using reportlab. All pages rendered and visually inspected in overview, no clipping identified. Application uses browser print; PDF is a standalone print-style sample, not a screenshot or browser export.
- Remaining: full Tajika perfection/retrograde and cancellation nuances, validated Sahama for property/vehicle, independent and blinded promotion / other event cohorts, verified event-free periods, baseline comparisons, birth-time sensitivity, user browser smoke test. Astrology does not provide scientifically established event probabilities.
