# Agent149 — Age-aware annual Varshaphala & lifetime Phaladesh
**Release 149.0.0 — 31 December 2026**

## What changed
The lifetime and annual reports now interpret the same 12 Bhavas differently at each solar age. The existing natal promise and MD/AD/PD/SD calculations remain separate from annual evidence. The report includes a natal body/presentation symbolism section using Lagna, its lord, Moon, D9 Lagna, H1 occupants and natal aspects. It does not infer actual appearance, height, complexion, health or development from a horoscope.

| Solar age range (completed ages) | Focus |
|---|---|
| 0–5 | Caregivers, comfort, developmental needs, speech, siblings, home, parents, grandparents, uncles, play |
| 6–11 | Foundational education, handwriting, reading, intelligence, creativity, friends, teachers, family |
| 12–17 | Skills, creativity, peers, confidence, courage, studies, trips, family support |
| 18–25 | Higher education, independence, career exploration, finances, love/partner if relevant, mentors, family, travel |
| 26–29 | Establishing work, family, marriage if applicable, home/property, enterprise, travel, heritage, legal/insurance administration |
| 30–44 | Career/enterprise, household, children if applicable, property, family and network responsibilities |
| 45–59 | Established career, mentoring, family, assets and transitions |
| 60–74 | Retirement or continued work, resources, family, teaching, spirituality |
| 75–89 | Comfort, independence, relationships, support, reflection |
| 90–119 | Care, comfort, relationships, practical support and reflection |

Age bands assign appropriate subjects; they do not assume all events occur or everyone reaches the maximum age. There are 120 distinct stage–house topic contexts (10 × 12). Childhood avoids adult-specific narratives; family/partner/children topics remain conditional. The user's mention of dowry is interpreted as lawful voluntary gifts/household context, not a recommendation for coercion.

## Annual evidence
* Solar returns are calculated at the fixed birth location using the existing Swiss Ephemeris, Lahiri sidereal and mean-node convention. Actual solar return date/time, annual ascendant/house signs, owners, occupants and dignity are retained.
* Muntha and its lord; heuristic year lord and its placement; annual house-lord contacts, including existing fixed 5° angular screen (60°/120° supportive, 90°/180° competing, 0° neutral); existing Tajika yoga and Saham screens remain visible. This is not a complete independently certified Tajika or Panchavargiya Bala implementation.
* Annual house-lord and occupant Mudda Dasha intervals are linked to relevant houses and intersected with exact natal MD/AD boundaries. The selected completed-age Mudda convention is retained; annual-Moon option supported in annual resultant view. The midpoint KP NL/SL/SSL, Gochar BAV/SAV, BNN, Chara and topic-varga evidence remains separate, not automatic confirmation. The print edition gives concise samples; the app retains full rows. Existing partial Shadbala audit is retained.
* Annual supportive/challenging/mixed/neutral labels are rule-context classifications, not measured outcomes or calibrated probabilities. Annual evidence, natal promise and activation are not interchangeable.

## Relationship mapping
21 contextual relationship frames use inclusive derived-house counting: target = ((anchor + relative - 2) mod 12) + 1. Mother H4, father H9 (with H10 cross-check), younger and elder siblings H3/H11, maternal/paternal uncles and elder siblings, maternal and paternal grandparents, teachers/mentors, friends, spouse, in-laws, children, boss, staff and grandchildren. The app also shows H6/H8/H12 from the relative's anchor as symbolic care/transition/rest contexts. No inference that a given relative exists, is ill, will die or will experience a specific event.

## How to use
Unzip the release and use the existing local application launch instructions. Select a chart and navigate to:
- Predictions → Report centre → Complete Phaladesh · narrative & Dasha report.
- Predictions → Lifetime Phaladesh · Shadbala & 12 houses; select the age interval and generate annual chapters.
- Predictions → Annual resultant Phaladesh · year-by-year; choose years and annual Dasha convention.
- Feature guide: search age, body, annual, Muntha, grandparents, relative or solar return.

## Changed files and validation
New age model: src/predictions/analysis/a149_age_phaladesh.js. Integrated into a148_lifetime.js, a147_resultant.js, a68_report.js and annual caching in integrated_event_timing.js; index and dynamic loaders plus searchable guide updated. 57 report sections and 109 guide entries retained.
- Actual two-profile test at 7 Oct 1977 23:45 IST and 18 Sep 1981 01:20 IST, Mumbai: 240 solar years, 2,880 house-years; 10 cross-view parity checks.
- 20 natal MD and 164 AD segments preserved; release regression confirms unchanged event gates/strength, MD/AD boundaries, day partitions and sampled transits.
- All 51 Node regression scripts passed. Graphical Chromium executable unavailable; no end-to-end browser interaction test.
- 271-page native A sample PDF with 120 year narratives and 120 timing/relative companion pages; all pages checked for bounds and representative pages visually inspected. The archived two-profile sample is in docs/agent149/lifetime_samples.json.
- Reproduce with node tools/agent149_profile_samples.js, node tests/ASTRO_AGENT149_AGE_TEST.js, bash tools/run_regressions.sh, and python tools/make_agent149_pdf.py OUTPUT.pdf (from the app directory, with the existing Python PDF dependencies/fonts).

No new independent event validation in this release, no new calibrated accuracy percentage, no new Shadbala component certification, and no changes to production timing gates or weights. Astrology is a traditional interpretive framework, not a scientifically reliable method for forecasting health, legal outcomes, finances or other life events. Actual decisions should use real-world evidence and appropriate professionals.
