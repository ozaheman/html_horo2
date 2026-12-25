# Agent71 — Janma Karana Phaladesh

## Where to find it
- Predictions → Step-by-Step / Panchang & rotated chart: Janma Karana card immediately after the five-limb birth summary.
- Panchanga/Hora → Panchang: selected date at 12:00 UTC and separate birth Karana card. Changing the selected date does not change the birth Karana.
- Predictions → Report Centre → Panchanga · Janma Karana (both selected and partner profiles, complete printable report); also embedded in Step-by-Step.
- Standalone native/partner report opens at the Panchanga page. It is a calculated snapshot using the same 21 Dec 2026 reference as the last event-timing report, not live Panchanga. All 23 divisional charts and style switch remain.

## Mathematical rule
Let Δ = (Moon longitude − Sun longitude) normalized into [0°,360°). Let i = floor(Δ/6), zero-based. Tithi = floor(i/2)+1. Even i is its first half, odd i its second. The displayed position is i+1. Both luminaries must use the same coordinate frame; a common ayanamsa cancels in the subtraction. Use natal luminaries, not the current transits or divisional longitudes.

- i=0: Kimstughna, first half of Shukla Pratipada.
- i=1..56: Bava, Balava, Kaulava, Taitila, Gara, Vanija, Vishti repeated eight times. Index within the seven = (i−1) mod 7.
- i=57: Shakuni, second half Krishna Chaturdashi.
- i=58: Chatushpada, first half Amavasya.
- i=59: Naga, second half Amavasya.

Intervals include the lower endpoint and exclude the upper. Kimstughna starts at 0°; the final intervals start at 342°, 348°, and 354°. Angular progress is not elapsed time. The supplied transcript's claim that fixed Karanas last six to eight hours is not generally correct: each covers six degrees and its time duration depends on relative luminary speed (mean about 11 h 49 m). 

## Traditional interpretation and evidence
Each of the 11 entries has traits, work context, communication, resources, strengths, watchpoints, classical deity, transcript-associated graha (if specified), and electional context. The graha's D1 placement is derived from its natal sidereal longitude and natal Lagna, independent of the selected chart division. A direct MD/AD/PD association, if available, is contextual only. The transcript's special H2/H5/H11 Saturn rule for Vishti is shown only as a lecture-specific check. No additional event weight, calibrated probability, medical diagnosis, gain/loss guarantee or forecast accuracy is assigned.

### Sources
1. Varahamihira, *Brihat Samhita*, chapter 100, verses 4–5, N. Chidambaram Iyer translation reproduction: [text](https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/varAhamihiraH/bRhatsaMhitA/en_iyer/10/). Supports the movable/fixed cycle and deity names; does not establish the transcript's graha mappings or personality claims.
2. [NMCNY, Learn Astrology, Karana Phala](https://www.nmcny.org/resources/learn-astrology). Secondary traditional summaries. Used only as qualitative context; stigmatizing and deterministic assertions not reproduced.
3. User-supplied panchanga-karana-prediction.md: modern lecture transcript summary, including the work-style descriptions and planetary mapping. Paraphrased and separated from classical deity attributions.
4. *Siddhāntasundara*, National Mission for Manuscripts edition, [digital edition](https://www.namami.gov.in/sites/default/files/Prakshika/Prakashika59%20Siddhanta%20Sundara.pdf). Classical mathematical reference.

## Validation
- All 60 half-Tithi positions, four sample angles per position, wrap-around, invalid inputs, exact interval boundaries, multiplicities and all eleven reading cards.
- Panchanga and Muhurta engine consistency, D1 house and direct Dasha reference, Step-by-Step integration.
- Report UI: 24 direct sections, profile switch, D144, graph, and North/South Indian style switch.
- Bundled Swiss Ephemeris produced both full 24-section native/partner reports without reported engine errors.
- Browser runtime not retested in this environment because the installed Chromium launcher has no browser binary. Node tests and syntax checks do not replace browser interaction testing.
