# Agent128 — Event-specific timing refinement
Version 128.0.0 · 30 December 2026

## Workflow
1. Calculate the native or partner chart as usual, with live Swiss sidereal ephemeris.
2. Open Predictions → Gochar · Live transits → Open Gochar event timing and guide validation → Precise Gochar timing. Select an ordinary activity and dates (maximum 31 days). Open **Event-specific transit refinement**.
3. Click **Load event planets and varga** to track Jupiter, Saturn, Rahu, Ketu and relevant event trigger planets, and select the relevant divisional chart. This enables all extra indicators; it does not force the user to require them. The existing SL checkbox and any other selected legacy filters still apply to the main result. Select the desired KP layer, depth and natal gate; optionally require additional event-specific screens. If no profile is defined, the legacy explorer remains available.
4. Resolve transit boundaries. Inspect matched/unknown/excluded time: the extra comparison table evaluates one new screen at a time against the same chosen KP gate; the depth table compares MD, AD, PD and SD against the chosen extra screens only (legacy Gochar checkboxes excluded in this diagnostic table). MD is one core-house eligibility, with complete cumulative core needed at deeper levels. Use the existing result table to inspect individual intervals, export, and optionally run the separate place-specific SBC Muhurta check at a midpoint or scan the first 24 hours of a selected matching range.
5. A bracketed crossing is uncertain, not continuous support; missing tracked graha data is unknown. Compare original and narrowed hours. Do not infer that narrower means more accurate.

## Explicit working conventions
Profiles are exploratory geometry, not quoted or uniquely canonical classical rules. The natal KP event routes and their house requirements are unchanged. The event geometry can use a different D1 focal house than the KP primary cusp; e.g. employment uses H10 for the transit focal anchor and H6 among its secondary houses; KP still uses its original event lane. D1 anchor = focal sign or natal whole-sign lord's sign. Individual Jupiter/Saturn/node states mean occupation or configured sign aspect at either anchor; pairs/triple require a common anchor; Rahu/Ketu count as one axis and cannot independently form a pair. Node aspects default to occupation; alternate conventions from Agent125 remain selectable. Karaka contacts use configured angular orb with ordinary sign-aspect offsets; faster triggers use listed secondary signs. The primary varga screen uses Jupiter/Saturn projected occupation of the focal house or its natal lord's sign; the secondary varga screen uses trigger occupation of selected secondary houses. Neither varga projection nor correlated D1 contacts constitutes independent evidence. Additional event varga and karaka orb crossings are resolved by the existing boundary engine, while its original 30-second tolerance/3-hour step/midpoint/retrograde safeguards and limits remain. Extremely brief reversals may be missed. Full browser executable unavailable.

| Profile | D1 focal | Varga | Example karakas | Trigger |
|---|---|---|---|---|
| Marriage | H7 | D9 | Venus, Jupiter | Venus |
| Property acquisition | H4 | D4 | Mars, Saturn | Mars |
| Property registration | H4 | D4 | Mars, Mercury | Mercury |
| Vehicle purchase | H4 | D16 | Venus, Mars | Venus |
| Employment / job change | H10 | D10 | Saturn, Mercury | Mercury |
| Promotion | H10 | D10 | Sun, Jupiter | Sun |
| Business launch | H7 | D10 | Mercury, Saturn | Mercury |
| Recorded childbirth only | H5 | D7 | Jupiter | Moon |

Other mapped profiles include property possession/booking, home/office lease, office purchase, business expansion/partner/contract, product launch, project award, income contract and earned income. No forward childbirth/medical/legal or other record-only route added. No rule weights or original KP promises changed.

## Historical exact duration comparison
Same 53 Agent127 records (18 development, 35 formerly reserved) are reused in this study; they are not an untouched test set for Agent128. Twenty-eight people in the formerly reserved subset. Each record covers the recorded UTC calendar date plus three days on either side, not a known local event instant. 371 days total, 318 adjacent days unverified as non-event dates. Exact Swiss Lahiri mean-node samples, common subdivisions for the KP and all additional screens. UTC day convention can differ from recorded civil timezone. No recalibration or probability estimation. Extra screens are ANDed with standard research KP SL/SD; strict production gate remains separate. All 15 flags compared descriptively, with no optimization using this reused sample. Unknown crossing brackets are excluded from confirmed rule-match time. Detailed tables in study.json and UI.

Previously reserved archive:
| Event group | Records | KP alone days hit | KP + JS | KP + relevant varga | KP + JS + varga |
|---|---:|---:|---:|---:|---:|
| Marriage | 15 | 6 | 2 | 4 | 1 |
| Career | 15 | 4 | 0 | 2 | 0 |
| Business | 5 | 1 | 0 | 1 | 0 |

Marriage KP-only recorded-day exposure 138.1h, nearby 760.4h; JS + varga 18.3h, nearby 143.7h. This narrows time but removes five of six baseline recorded-day matches. Career loses all four baseline recorded-day matches under JS + varga. The only exact vehicle case has no SL/SD matched time. The property month and Native A December job-change month are examined separately: property January 2012 KP 181.0h across date range, JS+varga zero; job-change month KP zero. No precise day inferred for either. For the recorded July 2015 family event, D7 is a historical-only descriptive projection (Native B Saturn focal/lord occupation matched; Native A did not); no clinical inference. SBC Muhurta is a planned activity checklist, not proof of a historical outcome.

## Verification
`node tools/agent128_event_transits_study.js` regenerates study data from the fixed Agent127 roster with exact calls. `node tests/ASTRO_AGENT128_EVENT_TRANSIT_TEST.js` verifies archive integrity, paired counts, duration conservation, projected geometry, independent node treatment, data gaps, depth comparison, guardrails, precise crossing registration and interactive UI mock. 3,399 crossing brackets / 5,856 partitions / 21,776 exact calls for the 53 seven-day cases, 6 unresolved gaps and 66,630 direct flag comparisons with zero disagreements at tested two-hour observations outside brackets; two extra range studies separate. Calculation consistency is not event-prediction validity. No newly independent records or confirmed non-event dates. Browser launch not verified.
