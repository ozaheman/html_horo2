# Agent155 — Advanced Career & Varga Phaladesh
**Release 155.0.0 | 1 January 2027**

## Implemented
- Career / profession panel: 16 editorial occupation hypotheses, including architecture, urban planning, construction, engineering, trade, consulting, public office, finance, technology, research and logistics. Visible D1/D10 house/lordship cues and D9 career reference; sorted by fraction of eligible cue slots, not a career probability or trained score. A sector matching more cues need not be the native's actual profession.
- Eight separately labeled career activity profiles (employment, business, promotion, job change, career break, contract/project, income, office), core and competing houses, chart-specific cross-checks. Employment and promotion can share the same house group and are not uniquely distinguished by a house formula.
- Classical research: [Phaladeepika 5.1](https://www.siva.sh/phaladeepika/5/1) tenth-lord Navamsa ruler from the strongest of Lagna, Moon and Sun; all three frames independently displayed rather than silently selecting strongest with incomplete Shadbala. [BPHS 21.2](https://sanskritdocuments.org/doc_z_misc_sociology_astrology/par2130.html) tenth-lord strength, own/exalted sign and own Navamsa. Exact Sanskrit excerpts and own-language interpretation. Full strength prerequisite explicitly not certified. Modern profession mapping and heuristic counts are editorial, not quotations or established predictions.
- 23 existing vargas, all nine planets, 10 MD and 82 AD intervals per native, 460 chart×MD and 3,772 chart×AD rows for the two test profiles. Each period shows focus houses, derived Bhavat Bhavam (inclusive count), distinct challenging context, actual lord placement and ownership, traditional aspects, D1 counterpart and MD+AD union. H6 is not treated as contradictory when the chosen focus includes H6.
- Rashi Tulya D9/D10 overlays: divide signs projected back to D1 houses and reverse projection into divisional houses shown distinctly. These and divisional transits are not independent evidence from a different data source.
- Exact local-date transit sample in full application using configured ephemeris; Jupiter, Saturn, Rahu and Ketu shown in D1 and chosen Varga, same-sign natal contacts. Not projected back over the whole lifetime. Actual Swiss ±5-minute birth-time sensitivity is displayed where previously calculated.
- EN/HI, selected time range, print selected Varga or all supported Vargas. Original prediction rules, timing weights, and event catalog preserved.
- Standalone offline proof of concept uses existing two native charts, Swiss Lahiri / mean-node snapshot at 2027-01-01 08:00 UTC (12:00 Dubai, 13:30 Mumbai). It does not ship a second copy of Swiss WASM; live arbitrary calculation is available in the full app.

## PoC sample trace
Native A: 7 Oct 1977, 23:45 Mumbai. Native B: 18 Sep 1981, 01:20 Mumbai.
- A: Lagna reference tenth lord Jupiter, D9 sign ruler Saturn; Moon reference tenth lord Mars, D9 ruler Mercury; Sun reference tenth lord Mercury, D9 ruler Mars. At the reference instant Moon MD / Moon AD; D10 career focus union H10.
- B: Lagna reference tenth lord Jupiter, D9 sign ruler Moon; Moon reference tenth lord Saturn, D9 ruler Mercury; Sun reference tenth lord Mercury, D9 ruler Mercury. Reference instant Rahu MD / Venus AD; D10 career focus union H3, H6, H11.
- A sector model top result research/analytics (7 of 9 cue slots); mechanical/industrial engineering (4 of 6); B top result design/arts/media (4 of 6). These are mechanically generated symbolic results and neither verified actual career nor likelihood. No tuning to the user's known architecture practice.

## Historical career pilot
Endpoint: first appointment to the particular CEO office; promotion route is a proxy.
- Jack Welch, 1 Apr 1981 — effective GE CEO succession. New retrospective profile. [Birth data, AA quoted record](https://www.astro.com/astro-databank/Welch%2C_Jack), [Harvard Business School event](https://store.hbr.org/product/general-electric-reg-jones-and-jack-welch/391144), [SEC tenure](https://www.sec.gov/enforcement-litigation/administrative-proceedings/34-50426).
- Lee Iacocca, 20 Sep 1979 — named Chrysler chairman and CEO. Previously studied profile; new endpoint replay. [Birth data, AA quoted record](https://www.astro.com/astro-databank/Iacocca%2C_Lee), [NYU-hosted timeline, Table 1](https://pages.stern.nyu.edu/~agavazza/Hammond.PDF#page=25), [LA Times 1992 tenure ending](https://www.latimes.com/archives/la-xpm-1992-03-17-fi-4020-story.html). Birth time corroborated by the Astro-Seek index, original birth record not independently obtained.
- 30 local noon samples per incumbent during June 1985: endpoint-specific negative controls (first appointment to the same office cannot recur during tenure). These are NOT verified general promotion-free/career-event-free days. Event exact time unknown, local noon is a reproducible proxy. No train/test separation claim for the new research heuristic. Each person contributes one correlated block, not 30 independent subjects.

| Method | Event days matched | Endpoint control days matched |
|---|---:|---:|
| double | 2/2 | 0/60 |
| varga | 2/2 | 60/60 |
| nodes | 1/2 | 30/60 |
| mudda | 1/2 | 30/60 |
| production | 0/2 | 0/60 |
| kpSL | 0/2 | 0/60 |
| kpNL | 0/2 | 0/60 |
| kpSSL | 0/2 | 0/60 |
| bnn | 0/2 | 0/60 |
| bav | 0/2 | 0/60 |
| kpBav | 0/2 | 0/60 |
| kpDouble | 0/2 | 0/60 |
| kpVarga | 0/2 | 0/60 |
| kpMudda | 0/2 | 0/60 |
| a155D10MDADFull | 0/2 | 0/60 |
| Always predict endpoint (trivial comparator) | 2/2 | 60/60 |
| Never predict endpoint (trivial comparator) | 0/2 | 0/60 |

Double transit separated the two case dates from these selected incumbent control samples, but no inference about general real-world accuracy is warranted. Varga matched both case dates and every control sample. Strict KP, BNN, BAV and new full D10 MD/AD union missed both case dates. No method is empirically established by this small selected exercise; no probability labels or production changes. More disjoint career/occupation, business, job-change and promotion records plus prospectively fixed genuine event-free controls and non-astrological baseline are required.

## Verification and use
57 regression scripts exited successfully. Agent155 explicitly checks actual dates, all periods, all 23 charts, EN/HI rendered output, all four transit planets, Bhavat Bhavam and both Rashi Tulya mappings, source wiring, and benchmark reproducibility. This is Node test and computed chart verification; interactive graphical browser and physical printing were not tested. Hindi includes localized new labels/narrative but some existing technical chart names and variant labels remain in English. Printed report is an HTML print layout, not a pre-generated PDF. Actual job, health, legal or investment decisions should not rely on astrology.

Open index.html or run the included offline server as before. In Report Center select Profession type, Career & activity timing, Business type, Vargas, or Annual resultant Phaladesh. Find Advanced Career & Varga Phaladesh. Choose chart, language, date range, transit date and print. The standalone HTML can be opened directly; choose Native A or Native B and expand historical proof of concept.

Reproduce: node tools/agent155_retrospective.js; node tests/ASTRO_AGENT155_CAREER_VARGA_TEST.js; bash tools/run_regressions.sh.
