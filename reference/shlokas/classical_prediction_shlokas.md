# Verified Shlokas Used by Classical Predictions

Verse references are kept separate from the generated prediction text. Sanskrit is shown only where the source extract preserves the text clearly enough to cite.

## Laghu Parashari: Vimshottari method

**Source:** `reference/booklbph.md`, Preliminaries, verse 3. The extracted text does not identify a printed page.

**Sanskrit (as transcribed in the source):**

> फलानि नक्षत्र दशा प्रकारेण विवृणमहे।  
> दशा विंशोत्तरी चात्र ग्राह्या नाष्टोत्तरी मता॥३॥

**Meaning:** The text states that its predictive rules use Vimshottari Nakshatra Dasha.

**Used for:** The Laghu Parashari timing report. This is a method reference, not a result for a particular chart.

## Saravali: House-results method

**Reference:** `reference/saravali-2.md`, Vol. II, Chapter 30, verse 1, “Effects of Planets in Bhavas.” The verse introduces the chapter’s house-results analysis. The Sanskrit OCR is not quoted here.

**Used for:** The house-placement report. This is a method reference, not a result for a particular chart.

## Phaladeepika: Planetary house effects

**Reference:** `reference/bookphd.md`, Chapter 8, “Bhavashraya Phal,” pp. 163–187. Cross-checked online against V. Subrahmanya Sastri’s *Phaladeepika*, 2nd edition (1950), Chapter VIII contents. Its contents assigns Sun to ślokas 1–4, Moon 5–7, Mars 8–10, Mercury 11–13, Jupiter 14–16, Venus 17–19, Saturn 20–24, Rahu 25–27, and Ketu 28–33.

**Used for:** Each planet-in-house result links to its planet-level verse range. The range covers that planet’s house results; the report does not claim an exact verse for each individual house or reproduce the Sanskrit text.

**Online edition:** [Internet Archive scan and OCR](https://archive.org/details/Phaladeepika2ndEd.1950ByVSubrahmanyaSastri). The online edition differs from the Ojha translation in `bookphd.md`; it is used only to verify the Sanskrit source’s chapter/verse ranges.

## Gochar Phaladeepika: current transits

**Source:** `reference/bookgphd.md`, Chapter 20, “Transit Results at a Glance — Sanskrit Texts,” p. 192; planet-specific transit sections are in Chapters 11–19. The extract includes Sanskrit text, but does not preserve dependable individual verse numbers for the table rules used here.

**Reference status:** **REFERENCE NEEDED — VERIFY** the individual verse number and exact stanza against the cited edition. The online Internet Archive scan is available, but its OCR did not establish reliable verse numbering for the table’s Sanskrit section.

**Online edition:** [Internet Archive scan and OCR](https://archive.org/details/13-book.-gochar-phaladeepika-dr.-u.-s.-pulippani).

**Used for:** The transit houses counted from the natal Moon. The report flags conflicting table entries for Mars in the 3rd and Saturn in the 9th, and notes that Dasha/Bhukti, Vedha and Ashtakavarga are not evaluated by this summary.

## Hindu Predictive Astrology: B. V. Raman

**Source:** `reference/bookpreastro.md`, Chapters XIX, XXI and XXXIV. The relevant house and transit rules are presented in prose. An online scan of the Raman edition was also checked for Chapter XXXIV (printed p. 407); it presents the transit rules in prose without an individual shloka citation.

**Reference status:** **REFERENCE NEEDED — VERIFY** a specific Sanskrit verse and edition citation; none is identified for the rules used by this report.

**Online edition:** [Internet Archive scan and OCR](https://archive.org/details/hindupredictiveastrologyofbvraman).

**Used for:** Chart-specific natal house placements and house-lord connections.

## Profession from the Position of Planets: R. G. Rao

**Source:** `reference/bookrgrao.md`, “Profession from the Position of Planets” section. The extract discusses Saturn, planets in its sign and seventh sign, and their karakatwas through prose and chart examples.

**Reference status:** **REFERENCE NEEDED — VERIFY** whether the method has an individual Sanskrit verse; the supplied extract does not give a verse citation or printed page number.

**Used for:** Broad, non-deterministic professional themes based on the source’s Saturn-centered method.

## Brihat Parashara Hora Shastra: Fifth lord in the tenth

**Source:** `reference/bookbph.md`, Chapter 24, verse 58, “Effects Of The Bhava Lords.” The extracted Markdown identifies the chapter and verse; it does not identify the exact printed page.

**Sanskrit (as transcribed in the source):**

> सुतेशे राज्यमावस्थे राजयोगो हि जायते।  
> अनेकसुखभोगी च स्यातकीतिर्नरो भवेत् ॥५८॥

**Meaning:** The text associates the fifth lord placed in the tenth with status and recognition. Its accompanying commentary says strength and affliction can change the result.

**Used for:** The conditional “Fifth lord in the tenth house” indication in the BPHS prediction report. Do not treat the verse as a guaranteed outcome.

## BPHS, Laghu Parashari, and Phaladeepika source modules

The source-specific prediction modules use chapter, section, and page citations
from the supplied extracts. The UI displays individual verse citations in the
separate Shloka references section only when the extract identifies a verse or
verse range.

### Brihat Parashara Hora Shastra

The BPHS module covers the 45 chapters listed in [bookbph.md](../bookbph.md).
Its chart-matched rules cite Chapter 8, verses 1–5; Chapter 13, verse 4;
Chapter 22, verse 2; Chapter 35, verse 7; Chapter 38, verse 1; and Chapter 41,
verse 6 where those conditions match. The module also retains chapter-level
context for the other chapters. The supplied body scan omits the headings for
Chapters 12 and 24, so their references remain chapter/section-level and are
not treated as verified verse citations.

### Laghu Parashari

The Laghu Parashari module uses the six numbered sections and calculation
appendix in [booklbph.md](../booklbph.md). It returns Dasa/Bhukti-specific
indications only when both period lords are available. Verse-level references
are shown where the extract supports them; disputed or incomplete passages are
marked as section-level. Longevity and Maraka content is limited to
non-personal source notes and is not applied to an individual's chart.

### Phaladeepika

The Phaladeepika module covers the 28 chapters and page ranges in
[bookphd.md](../bookphd.md). Most module entries have chapter/page references,
not individual verse numbers. The Chapter VIII planet-level verse ranges listed
above were cross-checked against the linked 1950 edition; they do not establish
an exact verse for every individual planet-in-house result. The Phaladeepika
transit chapter is a source topic, not a substitute for the separate Gochar
Phaladeepika text or a live transit calculation.
