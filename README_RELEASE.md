# Vedic Jyotish Engine · Agent102 · v102.0.0

Release date: 2026-12-28 (Dubai). This incremental release adds an automatic event review to the established KP/SBC/Ashtakavarga report centre. All calculation engines and existing rules are preserved.

## Quick start
1. Extract the ZIP and run the existing offline server (`python serve_offline.py`); open the local URL it displays. Verify birth inputs, timezone, ayanamsa and ephemeris.
2. Open **Predictions → Report centre → Automatic event window review**. In the prepared HTML, this is the default report. The first prepared scan runs automatically.
3. Choose a profile, or a pair of loaded profiles. To load another saved profile, select it in the Report centre Profile menu. Set a date range (end exclusive, GST UTC+4), KP pathway and MD/AD/PD/SD level.
4. Click **Scan all activities**. Review the color-coded timeline and calendar, search by event or house label, filter groups or priority, change to chronological order, and click **Details** to inspect the exact point evidence. Shared activity windows are intersections of the same event route in both charts, not merely two windows on the same day.
5. Export the full calendar CSV. Print this report includes the first 40 review rows, timeline, coverage and historical context. The complete 102-entry feature guide remains accessible through Help / Search.
6. Use **Freeze and validate later** to export an immutable-in-practice JSON packet before outcomes are known. Fill only the observations array with dated, independently sourced observed or documented-absent records, then import it. Compare the selected-window exposure and observed/control overlaps against KP alone. The local timestamp and packet are not tamper-proof, and sources are not independently checked by the software.

## Review order
- Primary gate: the original Agent82 natal and cumulative Dasha condition at the selected level. A full-rule block is never upgraded by SBC or Ashtakavarga. An exploratory anchor pathway is explicitly selected and never automatically substituted.
- Tier 1: at least one complete supportive mapped SBC point and a common Jupiter/Saturn core-house contact at that identical synchronized D1 point; no observed challenging mapped Vedha.
- Tier 2: at least one complete supportive mapped SBC point; no observed challenge, but same-point common house contact not established.
- Tier 3: complete neutral SBC sample, no observed support/challenge. Neutral is not bad.
- Tier 4: SBC unconfirmed or missing, no observed challenge. Missing data is not negative.
- Tier 5: any sampled challenging active mapped Vedha, even in a partial observation. Other supportive context remains visible. Tier 5 is retained, not blocked by the new ranking.
- Rank is a deterministic inspection order (tier then start/end time and stable route ID), not a statistically verified prediction or chance. BAV/SAV, Kaksha, BNN, varga, Karakamsha and annual evidence appear in the drilldown but are not counted as additional independent votes. The visual bar length represents exact KP interval duration, not strength.
- Same-route partner intersections use half-open mathematical boundaries. Any shared-support claim requires exact identical timestamps AND supportive observations on both charts. Each profile's competing samples remain visible; no independent evidence is assumed.

## Coverage and validation
- 51 report sections, 102 guide entries, 23 divisional charts, 48 timing-enabled activities, 24 historical/record-only activities. Medical, legal and market records remain excluded from personal forecast scans.
- 366-day KP range; optional live daily samples up to 91 days in the full calculator using its existing configured providers. The standalone uses prepared A83/A93/A99 observations only. No nearby instant substitution or continuous transit claim. Live scan controls use cancellation and yielding; no initial live ephemeris scan.
- Existing Agent94 archival comparison: the full SD rule captured zero documented event envelopes in the 84 paired archive rows; exploratory SD captured 10, and supportive SBC filtering retained 2 of those and retained the single scoped control match. The five-person marriage comparison pilot had zero matched recorded dates for either pathway. Thus no independent accuracy ranking or rule promotion is justified. Adjacent comparison dates are not confirmed event-free controls.
- Default prepared fixture, 2026-12-27 through 2027-03-27 (exclusive), exact SD: full core — Native 0 windows, Partner 7 windows for one activity (1 supportive review window, 3 neutral, 3 sampled competing); no shared activity intersection. Exploratory anchor — Native 33 windows / 4 activities, Partner 92 windows / 18 activities, 13 exact shared intersections, one with same-instant supportive samples in both profiles. These are counts of rule windows, not actual events or probabilities.
- Tests: 10,752 exact route/cell/level/mode parity checks, 228 ranked windows across both modes and four levels, 33 exact same-route intersections, missing-data and competing-sample guards, CSV, validation packet, simulated controls and inherited Agent68–101 regression suite. Existing natal, A82, A93, A99 and A100 fixture data unchanged. No available local browser renderer, so interactive Chromium visual testing was not performed.
- See `docs/AGENT102_USER_GUIDE.md` for searchable-feature instructions, and previous release guides for source methods. No new historical cases or calibrated ranking models were added.

This software presents traditional symbolic analysis. Do not infer a guaranteed life event, investment outcome, medical result, criminal or legal outcome, or act solely on this analysis.
