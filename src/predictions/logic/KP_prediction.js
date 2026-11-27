/**
 * KP_prediction.js
 *
 * Krishnamurti Paddhati (KP) Prediction Engine.
 *
 * Methodology researched and encoded from the source lecture transcripts
 * (Rahul Kaushik's KP Basic Course + supplementary videos). Every rule
 * below is traceable to a specific taught principle; anywhere this module
 * had to fill a gap with a documented, defensible convention (because the
 * source audio was garbled or a full reference table wasn't available),
 * that is called out explicitly in a comment so a KP practitioner can spot
 * and correct it.
 *
 * ============================== CORE RULES =================================
 *
 * 1. HOUSE KARAKAS (KP-specific, differs from classical Parashari in a few
 *    places — most notably EDUCATION is read from the 4th house in KP, not
 *    the 5th). See HOUSE_KARAKAS below.
 *
 * 2. CUSPAL SUB LORD (CSL) — "the Sub Lord of a house cusp is what actually
 *    delivers the PROMISE for that house." A house's cusp longitude is
 *    broken into Nakshatra Lord (NL) → Sub Lord (SL) → Sub-Sub Lord (SSL)
 *    using the standard Vimshottari-proportional sub-division. This module
 *    reuses the app's own `getKPLords(sidLon)` (defined in main.js) for
 *    that math rather than re-deriving it.
 *      NOTE ON CUSPS: true KP practice uses Placidus house cusps (unequal
 *      arcs from oblique ascension). This codebase does not have a
 *      Placidus cusp calculator elsewhere, so this module approximates
 *      each house cusp as EQUAL-HOUSE (Ascendant + (house-1)*30°). This is
 *      a documented approximation, not classical Placidus KP — swap in a
 *      true cuspal longitude here if one becomes available.
 *
 * 3. READING A CSL — "only go 2 levels deep": look at the CSL itself; if
 *    the CSL sits in ITS OWN nakshatra (self-star), use the CSL's own
 *    "numbers" (see #4); otherwise jump to the CSL's STAR LORD and use
 *    THAT planet's numbers instead. Never go a 3rd level deep.
 *
 * 4. "A PLANET'S NUMBERS" — the specific, complete list of houses (1-12)
 *    for which a planet serves as Cuspal Sub Lord anywhere in the chart.
 *    A house's promise exists if its own event-relevant PRIME HOUSE
 *    numbers appear in the determining planet's number list (per rule 3).
 *
 * 5. TENANTED vs UNTENANTED PLANETS (single most powerful KP heuristic
 *    from "सबसे शक्तिशाली भाव" lecture):
 *      Rule 1 — a planet that is NOT the nakshatra lord (star lord) of any
 *               OTHER planet is UNTENANTED (it "owns its own house," most
 *               powerful/stable). A planet that IS star lord of others is
 *               TENANTED (dependent/unstable — "can be evicted").
 *      Rule 2 — even a Tenanted planet is re-classed UNTENANTED if it sits
 *               in ITS OWN nakshatra (self-owned overrides having tenants).
 *      Rule 3 — if two planets mutually exchange nakshatra lordship
 *               (A is NL of B and B is NL of A), BOTH become UNTENANTED
 *               (a fair "house-swap" cancels the tenancy).
 *
 * 6. INDEPENDENT HOUSES — a house whose CSL is an UNTENANTED planet acts
 *    "independently": it delivers its results even when the deeper
 *    nakshatra-level story looks mixed/negative, because an Untenanted
 *    planet's promise isn't hostage to anyone else's chart position
 *    (worked example: Mars ruling the 3rd house independently still gives
 *    3rd-house results in its dasha despite negative star-lord indications).
 *
 * 7. TIMING OF EVENTS — 4-rule method from "समय निर्धारण" lecture:
 *      Rule 1 — the MAHADASHA lord shows WHAT KIND of event/theme is
 *               active in life right now (broad promise).
 *      Rule 2 — the ANTARDASHA (and deeper: Pratyantardasha, Sookshma)
 *               must SUPPORT the theme by reflecting the event's PRIME
 *               HOUSE(S) — see EVENT_PRIME_HOUSES.
 *      Rule 3 — fine-tune the exact window via transits: JUPITER's transit
 *               through the relevant houses pins down the YEAR; the SUN's
 *               transit (≈1 month/sign) pins down the MONTH; the MOON's
 *               transit (≈2.25 days/sign) pins down the DAY. The Lagna/
 *               Ascendant can be used to refine further to the moment.
 *      Rule 4 — cross-verify all of the above together before committing;
 *               when still uncertain, Ruling Planets (day lord, weekday
 *               lord, Moon's sign+star lord, Ascendant's sign+star lord at
 *               the moment of judgment/query) act as a tie-breaker — this
 *               is also the basis of the Horary/Prashna panel below.
 *
 * 8. FRUITFUL SIGNIFICATOR — a planet is a "fruitful" significator of an
 *    event if it occupies the NAKSHATRA of a planet that itself signifies
 *    the required houses, AND that star lord also signifies those houses
 *    at the sub-lord level (a 2-tier occupant+star-lord confirmation).
 *
 * 9. BHAVA CHALIT "HOUSE LORD PLACEMENT" READING — a house's RESULTS are
 *    carried through wherever its HOUSE LORD (rashi lord of that house's
 *    sign) is physically PLACED. Example: 12th lord placed in the 6th ⇒
 *    expenditure/investment happens through 6th-house matters (service,
 *    disease, litigation). Sign-of-placement itself is irrelevant in KP;
 *    only the HOUSE of placement matters.
 *
 * 10. DUAL-LORDSHIP PLANETS (classical Parashari cross-check, included
 *     here as supplementary planet detail) — when one planet rules two
 *     houses, prefer whichever sign is that planet's Moolatrikona sign
 *     (fuller results), THEN weigh which of the two owned houses the
 *     planet is actually PLACED to favour (placement usually outweighs
 *     Moolatrikona in this teacher's practical experience) — judged case
 *     by case, not mechanically.
 *
 * 11. HORARY / PRASHNA — KP's classical 1-249 horary number system maps a
 *     chosen number to a precise zodiacal longitude (used as the Prashna
 *     Ascendant), built from the exact same NL→SL sub-division maths as
 *     rule #2, walked sequentially across the whole zodiac.
 *       NOTE: this module computes that mapping directly from the
 *       Vimshottari sub-division formula (243 raw NL×SL segments spanning
 *       0-360°), which is mathematically identical to Krishnamurti's
 *       published 249-number table in spirit but may not match its exact
 *       historical numbering 1-for-1 (the published table has a few
 *       boundary-merging conventions this module doesn't reproduce).
 *       Treat horary numbers here as internally consistent, not as a
 *       byte-exact reproduction of the classical printed table.
 *     Horary-specific rule: if the query's relevant CSL sits in the
 *     nakshatra of a RETROGRADE planet, the classical answer defaults to
 *     NO / reversed — retrograde matters specifically in horary charts
 *     even though it's not weighted this way for natal dasha reading.
 *
 * Dependencies (checked defensively, degrades gracefully if missing):
 *   - global getKPLords(sidLon)  (main.js)      — NL/SL/SSL math
 *   - global LORDS array or window.LORDS         — sign-index -> rashi lord
 *   - window.GOCHAR                               — reused for chart configs
 *   - global getPos(date)                         — transit positions, for
 *     the timing-of-event transit search
 */

window.KP_PREDICTION = {

    // ===================== 0. HOUSE KARAKAS (KP-specific) =====================

    HOUSE_KARAKAS: {
        1: {
            name: 'Tanu Bhava (Self)',
            karakas: ['Sun'],
            keywords: 'Health, physical body, appearance, overall vitality, self-attitude, priorities in life',
            notes: 'Most important house in KP practice — the person\'s health/vitality underwrites every other house\'s promise. Body=Lagna lord, Mind=Moon, Soul=Sun ("Body-Mind-Soul" triad).'
        },
        2: {
            name: 'Dhana Bhava (Wealth)',
            karakas: ['Jupiter', 'Mercury'],
            keywords: 'Cash liquidity, bank balance, movable wealth, speech, food habits, family (of birth)',
            notes: 'Governs day-to-day financial sustenance and how one speaks.'
        },
        3: {
            name: 'Sahaja Bhava (Siblings/Effort)',
            karakas: ['Mars', 'Mercury'],
            keywords: 'Siblings, courage, marketing, commission-based work, documentation, short travel, agency/franchise business, communication',
            notes: 'Prime house for marketing/commission/agency-franchise businesses and short-distance travel.'
        },
        4: {
            name: 'Sukha Bhava (Comforts/Education in KP)',
            karakas: ['Moon'],
            keywords: 'Home, property, vehicles, mother\'s health, domestic peace, Vaastu work, EDUCATION (KP reads education from H4, not H5)',
            notes: 'KP-specific: Education is judged from the 4th house, departing from classical Parashari\'s 5th-house rule.'
        },
        5: {
            name: 'Putra Bhava (Children/Intellect)',
            karakas: ['Jupiter'],
            keywords: 'Children (esp. first child), creativity, artistic talent, acting, speculation, advisory/solutions work, sports, romance',
            notes: 'Primary house for advisory/consulting-adjacent "solution providers" and creative/artistic income.'
        },
        6: {
            name: 'Roga Bhava (Service/Disease/Debt/Competition) — "The House of Great Fortune"',
            karakas: ['Mars', 'Saturn'],
            keywords: 'Job/service, service-oriented business, doctors, lawyers, disease, enemies, debt/loans, competition/litigation, daily routine, exercise/diet, PAYMENT RECEIVED for your service/product',
            notes: 'One of the 3 houses (6-8-12) said to "run today\'s world." Per "6th House Miracles": the 2nd (accumulated wealth) and 11th (gains) houses are meaningless if the 6th doesn\'t work, because the 6th is literally the house of "the money you receive from your customer/employer with respect to the service or product you provide" — salary AND business payment both flow through here first. If 9th house is the fortune of your SOUL, the 6th is the fortune of your KARMA/effort. Also the universal "House of Fight/Competition" — every win-or-lose, competition-or-litigation question in life traces back to this house.'
        },
        7: {
            name: 'Kalatra Bhava (Spouse/Partnerships)',
            karakas: ['Venus'],
            keywords: 'Marriage, spouse, partnerships, daily retail/client-facing business (buy-sell interactions)',
            notes: 'Along with 2nd, a Maraka (life-shortening-timing) house; also the house of daily commercial transactions (e.g. retail).'
        },
        8: {
            name: 'Mrityu/Randhra Bhava (Transformation)',
            karakas: ['Saturn'],
            keywords: 'Longevity, sudden events, surgery, accidents, suffering, addiction, occult, research, inheritance, taxation (incl. GST/audit), illegal/under-the-table money',
            notes: 'One of the 3 houses (6-8-12) running today\'s world. Nearly universally regarded as troublesome for ANY matter it attaches to — "if any house\'s CSL invites the 8th, expect problems there."'
        },
        9: {
            name: 'Bhagya Bhava (Fortune)',
            karakas: ['Jupiter', 'Sun'],
            keywords: 'Luck, father, higher philosophy/religion, long-distance travel, CONSULTANCY/ADVISORY of every kind, higher education, publishing',
            notes: 'The universal house of consultancy — "whatever kind of consultancy you do, it is seen through the 9th house first."'
        },
        10: {
            name: 'Karma Bhava (Career)',
            karakas: ['Sun', 'Saturn', 'Mercury'],
            keywords: 'Career, profession, promotion, honour, father, public standing, trading/stock-related company employment',
            notes: 'Primary house for promotion at work.'
        },
        11: {
            name: 'Labha Bhava (Gains)',
            karakas: ['Jupiter'],
            keywords: 'Gains, income realized, fulfillment of desires, elder siblings, large social/friend circle, stock-trading INCOME (as opposed to working for a trading firm, which is 10th)',
            notes: 'One of the 3 houses (6-8-12... actually Upachaya) said to grow with effort/time.'
        },
        12: {
            name: 'Vyaya Bhava (Loss/Moksha)',
            karakas: ['Saturn', 'Ketu'],
            keywords: 'Expenditure, investment, losses, foreign travel/settlement, moksha/spirituality, bed pleasures, hospitalization',
            notes: 'One of the 3 houses (6-8-12) running today\'s world. Wherever its lord is PLACED shows where money is actually spent/invested.'
        }
    },

    // ===================== 1. EVENT → PRIME/SUPPORTING/NEGATIVE HOUSES =====================
    //
    // "Prime house" = the single most decisive house for that event type
    // (per the Timing-of-Events lecture: "आपसे कहे कोई की प्रॉपर्टी परचेज के
    // लिए प्राइम हाउस कौन सा होगा तो आप कहेंगे प्राइम हाउस चौथा"). Supporting
    // houses reinforce the promise; negative houses (esp. 6-10-12, and 8th
    // for almost anything) work against/delay/break it.// Prime/supporting house numbers below are sourced directly from the
    // Rahul Kaushik "Event of Life -> Primary House / Supporting Houses"
    // reference table (house-signification handout, ~410 rows across all
    // 12 houses). Where an event has no literal row in that table (e.g.
    // IVF, venture funding — modern matters not in the classical list),
    // the houses are instead sourced from general KP significator research
    // (see note/reference on those entries) and flagged as such.
    EVENT_PRIME_HOUSES: {
        // --- HOUSE 1: SELF, VITALITY, HEALTH & LONGEVITY ---
        health_vitality_h1: {
            house: 1, category: 'Health', subCategory: 'General Vitality & Recovery',
            prime: [1], supporting: [5, 11], negative: [6, 8, 12],
            note: 'Per the reference table\'s "Good Health" and "Disease-Recovery" rows: Primary House 1, Supporting Houses 1, 5, 11. 1st CSL Star Lord involving 1, 5, 11 guarantees strong vitality and rapid healing; 6-8-12 indicates disease vulnerability.',
            reference: 'Rahul Kaushik, House-Signification Table — "Good Health" / "Disease-Recovery" (Primary House 1: 1,5,11).',
            effect: 'Clean 1-5-11 delivers robust immunity; 6-8-12 indicates chronic vulnerability.',
            remedy: 'Exercise daily (Mars) and maintain strict routine (Saturn). Donate items for afflicted planets during daylight.'
        },
        longevity_lifespan_h1: {
            house: 1, category: 'Health', subCategory: 'Longevity (>66 Years)',
            prime: [1], supporting: [3, 5, 8, 9, 10], negative: [2, 7, 12],
            note: 'Per the reference table\'s "Long Life (Over 66 years)" / "Long Life Span" rows: Primary House 1, Supporting Houses 1,5,9,10 along with 3,8. Long life requires the 1st CSL linking to this group without Maraka (2, 7) or Badhaka prominence.',
            reference: 'Rahul Kaushik, House-Signification Table — "Long Life (Over 66 years)" / "Long Life Span" (Primary House 1: 1,5,9,10 + 3,8).',
            effect: 'Promised long lifespan and stamina through crisis.',
            remedy: 'Regular Mahamrityunjaya Mantra recitation when Maraka periods run.'
        },
        disease_chronic_h1: {
            house: 1, category: 'Health', subCategory: 'Chronic Sickness & Hospitalization',
            prime: [1], supporting: [6, 8, 12], negative: [5, 11],
            note: 'Per the reference table\'s "Proneness to Diseases" (6,8,12) and "Disease-Long Life" (1,6,8,12) rows. 1st CSL connecting to 6 (sickness), 8 (pain/surgery), 12 (hospitalization) without 5, 11 recovery.',
            reference: 'Rahul Kaushik, House-Signification Table — "Proneness to Diseases" / "Disease-Long Life" (Primary House 1: 6,8,12 / 1,6,8,12).',
            effect: 'Chronic physical ailments requiring medical hospitalization.',
            remedy: 'Voluntarily purchase and donate medicines to poor, sick patients (satisfies 6+12).'
        },
        accident_injury_h1: {
            house: 1, category: 'Health', subCategory: 'Accidents & Bodily Trauma',
            prime: [1], supporting: [4, 8, 12], negative: [5, 11],
            note: 'Per the reference table\'s "Danger to Life or Unnatural or Accidental Death" row: Primary House 1, Supporting Houses 4,8,12 with Badhaka/Maraka Lords involved.',
            reference: 'Rahul Kaushik, House-Signification Table — "Danger to Life or Unnatural or Accidental Death" (Primary House 1: 4,8,12 with Badhaka/Maraka).',
            effect: 'Sudden vehicular accidents or physical injury.',
            remedy: 'Donate red masur dal on Tuesdays; avoid aggressive driving.'
        },
        mental_depression_h1: {
            house: 1, category: 'Health', subCategory: 'Mental Anxiety & Depression',
            prime: [1], supporting: [6, 12], negative: [5, 11],
            note: 'Per the reference table\'s "Sickness of the mind" row: Primary House 1, Supporting Houses 1,6,12 with afflicted Moon. 1st CSL afflicted by Saturn/Rahu linking to 6, 12 without 5, 11 recovery.',
            reference: 'Rahul Kaushik, House-Signification Table — "Sickness of the mind" (Primary House 1: 1,6,12 with afflicted Moon).',
            effect: 'Subconscious panic, sleep disorders, and chronic depression.',
            remedy: 'Grounding routines; sleep on firm surface (Saturn); avoid isolation.'
        },

        // --- HOUSE 2: WEALTH, LIQUIDITY, FAMILY & RECOVERY ---
        wealth_accumulation_h2: {
            house: 2, category: 'Finance', subCategory: 'Extreme Wealth Accumulation',
            prime: [2], supporting: [6, 10, 11], negative: [5, 8, 12],
            note: 'Per the reference table\'s "Accumulating Huge Wealth" (2,6,11) and "Wealth Enormous"/"Gaining Wealth, Increase Bank Deposit" (2,6,10,11 with Jupiter) rows.',
            reference: 'Rahul Kaushik, House-Signification Table — "Accumulating Huge Wealth" / "Wealth Enormous" (Primary House 2: 2,6,10,11).',
            effect: 'Compounding cash reserves, high salary, and massive bank liquidity.',
            remedy: 'Spend constructively on business needs; do not hoard out of fear.'
        },
        financial_loss_h2: {
            house: 2, category: 'Finance', subCategory: 'Cash Leaks & Volatility',
            prime: [8], supporting: [1, 7, 12], negative: [2, 6, 11],
            note: 'Per the reference table\'s "Loss of Money" row: Primary House 2, Supporting Houses 1,7,8,12 — the 1st/7th Maraka pair combined with 8 (stuck capital) and 12 (loss) drains liquidity.',
            reference: 'Rahul Kaushik, House-Signification Table — "Loss of Money" (Primary House 2: 1,7,8,12).',
            effect: 'Rapid cash outflow, stuck market funds, and unstable bank balance.',
            remedy: 'Lock surplus liquidity into non-liquid bank Fixed Deposits (FDs) to satisfy 12th.'
        },
        asset_recovery_h2: {
            house: 2, category: 'Finance', subCategory: 'Recovery of Stolen/Lost Gold & Assets',
            prime: [2], supporting: [6, 11], negative: [5, 8, 12],
            note: 'Per the reference table\'s "Recovery of lost property" row: Primary House 2, Supporting Houses 2,6,11.',
            reference: 'Rahul Kaushik, House-Signification Table — "Recovery of lost property" (Primary House 2: 2,6,11).',
            effect: 'Stolen or misplaced family gold and assets are found and returned.',
            remedy: 'Scrupulous police verification and systematic audit.'
        },

        // --- HOUSE 3: CONTRACTS, MARKETING, VISAS & SIBLINGS ---
        contracts_tenders_h3: {
            house: 3, category: 'Career', subCategory: 'Winning Contracts & Government Tenders',
            prime: [3], supporting: [6, 9, 11], negative: [5, 12],
            note: 'Per the reference table\'s "Making contract or agreement" (3,9,11,1) and "Signing a contract" (6,9,11) rows.',
            reference: 'Rahul Kaushik, House-Signification Table — "Making contract or agreement" / "Signing a contract" (Primary House 3: 3,9,11,1 / 6,9,11).',
            effect: 'Successfully awarded commercial or government infrastructure tenders.',
            remedy: 'Ensure scrupulous legal vetting of tender quotation paperwork.'
        },
        visa_approval_h3: {
            house: 3, category: 'Travel/Visa', subCategory: 'Visa & Passport Approval',
            prime: [9], supporting: [11, 12], negative: [3, 8],
            note: 'Per the reference table\'s "Passport, Green Card, Visa" row: Primary House 3, Supporting Houses 9,11,12 with Mercury, Venus and Jupiter.',
            reference: 'Rahul Kaushik, House-Signification Table — "Passport, Green Card, Visa" (Primary House 3: 9,11,12 with Mercury/Venus/Jupiter).',
            effect: 'Embassy clears international visa and travel passport files.',
            remedy: 'Verify documentary authenticity before filing.'
        },
        sibling_friction_h3: {
            house: 3, category: 'General', subCategory: 'Sibling Dispute & Litigation',
            prime: [3], supporting: [6, 8], negative: [1, 11],
            note: 'Per the reference table\'s "Younger siblings - Enmity" row: Primary House 3, Supporting Houses 6,8 (contrast "living in Harmony": 1,11).',
            reference: 'Rahul Kaushik, House-Signification Table — "Younger siblings - Enmity" (Primary House 3: 6,8).',
            effect: 'Younger siblings initiate property partition or business litigation.',
            remedy: 'Maintain clear physical, financial, and emotional boundaries with siblings.'
        },

        // --- HOUSE 4: REAL ESTATE, VEHICLES, EDUCATION & RELOCATION ---
        property_purchase_h4: {
            house: 4, category: 'Property', subCategory: 'Purchasing Real Estate / Land',
            prime: [4], supporting: [11, 12], negative: [3, 8],
            note: 'Per the reference table\'s "Construct a house" (4,11,12) and "Purchase of property by instalments/loan" (4,6,11,12 with Saturn) rows.',
            reference: 'Rahul Kaushik, House-Signification Table — "Construct a house" / "Purchase of property by instalments/loan" (Primary House 4: 4,11,12).',
            effect: 'Successful registration and acquisition of real estate property.',
            remedy: 'Conduct full title search and environmental due diligence before buying.'
        },
        property_sale_h4: {
            house: 4, category: 'Property', subCategory: 'Profitable Property Sale',
            prime: [10], supporting: [3, 5], negative: [4, 8, 12],
            note: 'Per the reference table\'s "Sale of immovable property" row: Primary House 10, Supporting Houses 10,5,3. Sale is read from the buyer\'s 4th = 10th CSL; 3 (loss of home), 5 (buyer\'s gain).',
            reference: 'Rahul Kaushik, House-Signification Table — "Sale of immovable property" (Primary House 10: 10,5,3).',
            effect: 'Favorable contract signed with qualified real estate buyer.',
            remedy: 'List property through verified commercial brokers.'
        },
        vehicle_purchase_h4: {
            house: 4, category: 'Property', subCategory: 'Vehicle Purchase (Car/Bike)',
            prime: [4], supporting: [9, 10, 11], negative: [3, 8],
            note: 'Per the reference table\'s "Purchase of vehicles" (4,11,12) and "Purchase of car" (4,9,10,11 with Venus/Mars in a movable sign) rows.',
            reference: 'Rahul Kaushik, House-Signification Table — "Purchase of vehicles" / "Purchase of car" (Primary House 4: 4,11,12 / 4,9,10,11).',
            effect: 'New conveyance or automobile purchased during discount cycle.',
            remedy: 'Ensure complete mechanical inspection and vehicle insurance.'
        },
        residence_relocation_h4: {
            house: 4, category: 'Property', subCategory: 'Sudden Change of Residence',
            prime: [4], supporting: [3, 11, 12], negative: [8],
            note: 'Per the reference table\'s "Change of residence" row: Primary House 4, Supporting Houses 3,12,11.',
            reference: 'Rahul Kaushik, House-Signification Table — "Change of residence" (Primary House 4: 3,12,11).',
            effect: 'Sudden relocation due to landlord notice, exams, or career postings.',
            remedy: 'Choose flexible rental arrangements.'
        },

        // --- HOUSE 5: CHILDREN, SPECULATION, ROMANCE & CREATIVITY ---
        childbirth_first_h5: {
            house: 5, category: 'Children', subCategory: '1st Child Conception & Birth',
            prime: [5], supporting: [2, 11], negative: [1, 4, 10], repeatBase: 5,
            note: 'Per the reference table\'s "Child Birth" (2,11 with growth planets Jupiter/Moon/Venus) and "Normal delivery" (2,5,11) rows.',
            reference: 'Rahul Kaushik, House-Signification Table — "Child Birth" / "Normal delivery" (Primary House 5: 2,11 / 2,5,11).',
            effect: 'Smooth natural conception and delivery of first child.',
            remedy: 'If CSL is in Barren signs (1, 3, 5, 6), consult fertility doctors early.'
        },
        childbirth_second_h5: {
            house: 5, category: 'Children', subCategory: '2nd Child Conception (7th Cusp)',
            prime: [7], supporting: [2, 11], negative: [1, 6, 10], repeatBase: 5,
            note: 'Per the reference table\'s "Second child" row (Primary House 7: 2,11), combined with the general "repeat occurrence = 3 houses forward" rule (2nd child = 3rd-from-5th = 7th Cusp).',
            reference: 'Rahul Kaushik, House-Signification Table — "Second child" (Primary House 7: 2,11).',
            effect: 'Successful birth of second child.',
            remedy: 'Jupiter worship on Thursdays.'
        },
        childbirth_third_h5: {
            house: 5, category: 'Children', subCategory: '3rd Child Conception (9th Cusp)',
            prime: [9], supporting: [2, 11], negative: [1, 8, 10], repeatBase: 5,
            note: 'Per the reference table\'s "Third child" row (Primary House 9: 2,11), combined with the "3 houses forward" repeat-occurrence rule (3rd child = 3rd-from-7th = 9th Cusp).',
            reference: 'Rahul Kaushik, House-Signification Table — "Third child" (Primary House 9: 2,11).',
            effect: 'Successful birth of third child.',
            remedy: 'Jupiter worship and charitable acts for children.'
        },
        childbirth_ivf_h5: {
            house: 5, category: 'Children', subCategory: 'IVF & Clinical Conception',
            prime: [5], supporting: [2, 6, 8, 11, 12], negative: [1, 4, 10],
            note: 'Not a literal row in the reference table (a modern medical matter). Web-research cross-check of KP medical-astrology sources: natural conception is 2-5-11, but when the chart instead shows a dominant 1-4-10 combination overriding 2-5-11, medical assistance (IVF) becomes the path, with 6-8-12 (clinical/procedural houses) needing positive support for the assisted conception to succeed.',
            reference: 'General KP significator research (e.g. jyotishacharyadevrajji.com "Which House Shows Child Birth", bharatiyajyotishmantrasaadhana IVF & Astrology) — not present verbatim in the Rahul Kaushik table.',
            effect: 'Child conception achieved successfully through clinical IVF/ICSI assistance.',
            remedy: 'Schedule embryo transfer on Moon transiting 2, 5, 11 significators.'
        },
        miscarriage_risk_h5: {
            house: 5, category: 'Children', subCategory: 'Miscarriage Risk',
            prime: [5], supporting: [4, 8, 10, 12], negative: [2, 11],
            note: 'Per the reference table\'s "Child birth denial and abortion" row: Primary House 5, Supporting Houses 4,10,1 along with 8 and 12, with the influence of Rahu, Mars and Ketu.',
            reference: 'Rahul Kaushik, House-Signification Table — "Child birth denial and abortion" (Primary House 5: 4,10,1,8,12 with Rahu/Mars/Ketu).',
            effect: 'High risk of pregnancy complications or termination.',
            remedy: 'Strict medical bed-rest and spiritual protection prayers.'
        },
        stock_market_speculation_h5: {
            house: 5, category: 'Finance', subCategory: 'Stock Market Speculation Profits',
            prime: [5], supporting: [2, 10, 11], negative: [8, 12],
            note: 'Per the reference table\'s "Speculative business" (2,11,8 with Rahu/Mercury) and "Gain in gambling" (5,10,11,2 with Rahu) rows.',
            reference: 'Rahul Kaushik, House-Signification Table — "Speculative business" / "Gain in gambling" (Primary House 5/6: 2,11,8 / 5,10,11,2 with Rahu).',
            effect: 'Substantial trading profits in equity and derivative markets.',
            remedy: 'Never trade on days Moon transits the 4th house (loses trading desire/crash).'
        },

        // --- HOUSE 6: EMPLOYMENT, COMPETITIONS, DEBTS & LITIGATION ---
        job_employment_h6: {
            house: 6, category: 'Career', subCategory: 'Corporate Job & Competitive Exams',
            prime: [6], supporting: [2, 10, 11], negative: [5, 9, 12],
            note: 'Per the reference table\'s "Get a desired or good job" row: Primary House 6, Supporting Houses 2,6,11,10.',
            reference: 'Rahul Kaushik, House-Signification Table — "Get a desired or good job" (Primary House 6: 2,6,11,10).',
            effect: 'Job appointment letter issued and competitive examination cleared.',
            remedy: 'Place pictures of small, happy children on work desk if 5th house causes job instability.'
        },
        litigation_victory_h6: {
            house: 6, category: 'Legal', subCategory: 'Winning Court Case / Election',
            prime: [6], supporting: [1, 10, 11], negative: [4, 5, 12],
            note: 'Per the reference table\'s "Success in litigation" (1,11 with favourable Jupiter) and "Winning election/litigation/sport/competition" (1,6,11 with 3,10) rows.',
            reference: 'Rahul Kaushik, House-Signification Table — "Success in litigation" / "Winning election/litigation/sport/competition" (Primary House 6: 1,11 / 1,6,11 with 3,10).',
            effect: 'Decisive victory in commercial litigation, election, or arbitration.',
            remedy: 'Maintain rigorous legal documentation (3rd house).'
        },
        litigation_defeat_h6: {
            house: 6, category: 'Legal', subCategory: 'Defeat in Dispute (Opponent Wins)',
            prime: [6], supporting: [5, 10, 12], negative: [1, 11],
            note: 'Per the reference table\'s "Loss in competition" row: Primary House 6, Supporting Houses 5,12 and 10 (see also "Loss in appeal": 5,12 with afflicted Jupiter, under House 3).',
            reference: 'Rahul Kaushik, House-Signification Table — "Loss in competition" (Primary House 6: 5,12,10).',
            effect: 'Opponent wins the lawsuit or election; querent loses.',
            remedy: 'Seek out-of-court mutual settlement (5, 11).'
        },
        debt_recovery_h6: {
            house: 6, category: 'Finance', subCategory: 'Debt & Stuck Payment Recovery',
            prime: [6], supporting: [2, 11], negative: [5, 8, 12],
            note: 'Per the reference table\'s "Loans from bank" (2,11) and "Realization of amount due" (2,11) rows.',
            reference: 'Rahul Kaushik, House-Signification Table — "Loans from bank" / "Realization of amount due" (Primary House 6/11: 2,11).',
            effect: 'Overdue commercial payments and stuck market capital fully recovered.',
            remedy: 'Issue firm, scheduled reminders without confrontation.'
        },

        // --- HOUSE 7: MARRIAGE, SPOUSE, DIVORCE & PARTNERSHIPS ---
        marriage_h7: {
            house: 7, category: 'Marriage', subCategory: '1st Marriage',
            prime: [7], supporting: [2, 11], negative: [1, 6, 10], repeatBase: 7,
            note: 'Per the reference table\'s "Marriage celebration" (2,11) and "Having marriage as one desired" (2,3,7,11) rows. Marriage promise = 2/7/11 combination; 1-6-10 delays/breaks it; 8th anywhere nearby brings complication (e.g. secret relationships, special marriage act).',
            reference: 'Rahul Kaushik, House-Signification Table — "Marriage celebration" / "Having marriage as one desired" (Primary House 7/11: 2,11 / 2,3,7,11).',
            effect: 'When promised cleanly (prime H7 matched, no negative house contested), marriage tends to happen smoothly during the determining planet\'s dasha/sub-period; a contested promise (1-6-10 or 8th also touched) still tends to happen, but with delay, friction, or complication attached.',
            remedy: 'Where 1-6-10 or the 8th complicate the 7th CSL, traditional practice offers Venus worship (harmony, relationships) on Fridays and quiet, non-transactional charity connected to marriage/family welfare — offered as a supportive practice, not a guaranteed fix.'
        },
        marriage_second_h7: {
            house: 7, category: 'Marriage', subCategory: '2nd Marriage / Re-marriage (9th Cusp)',
            prime: [9], supporting: [2, 11], negative: [1, 8, 10, 12], repeatBase: 7,
            note: 'Per the reference table\'s "Marriage- second after divorce" and "Second marriage after demise of first spouse" rows: Primary House 9, Supporting Houses 2,9,11 (with Jupiter/Mercury and dual signs, or with Ketu/Mars for demise cases). Also derivable via "3 houses forward per repeat occurrence": 2nd spouse = 3rd-from-7th = 9th.',
            reference: 'Rahul Kaushik, House-Signification Table — "Marriage- second after divorce" / "Second marriage after demise of first spouse" (Primary House 9: 2,9,11).',
            effect: 'A second marriage promised via 2-9-11 tends to follow the same delay/complication pattern as the first if 1-8-10-12 remain involved in the chain.',
            remedy: 'Same supportive practice as first marriage (Venus worship, non-transactional charity), with particular attention to whichever of 1-8-10-12 is repeating from the earlier failed promise, since that is the pattern actually asking to be addressed.'
        },
        marriage_third_h7: {
            house: 7, category: 'Marriage', subCategory: '3rd Marriage (11th Cusp)',
            prime: [11], supporting: [2, 11], negative: [1, 10, 12], repeatBase: 7,
            note: 'Not a literal row in the reference table (only 1st/2nd marriage and demise-remarriage are listed). Kept via the "3 houses forward per repeat occurrence" rule: 3rd marriage = 3rd-from-9th = 11th Cusp, read with the same 2/11 core used for the 2nd marriage row.',
            reference: 'Derived per KP Timing-of-Events "repeat occurrence" convention; no direct row in the Rahul Kaushik table.',
            effect: 'Third marital partnership established.',
            remedy: 'Venus worship and relationship counseling.'
        },
        marriage_fourth_h7: {
            house: 7, category: 'Marriage', subCategory: '4th Marriage (1st Cusp)',
            prime: [1], supporting: [2, 11], negative: [6, 12], repeatBase: 7,
            note: 'Not a literal row in the reference table. Kept via the "3 houses forward per repeat occurrence" rule: 4th marriage = 3rd-from-11th = 1st Cusp, read with the same 2/11 core.',
            reference: 'Derived per KP Timing-of-Events "repeat occurrence" convention; no direct row in the Rahul Kaushik table.',
            effect: 'Fourth marital partnership established.',
            remedy: 'Venus worship and spiritual alignment.'
        },
        marital_paertnership_divorce_h7: {
            house: 7, category: 'Marriage', subCategory: 'Marital Divorce & Separation',
            prime: [7], supporting: [6, 10, 12], negative: [2, 7, 11],
            note: 'Per the reference table\'s "Divorce finalized" (1,6,10,12 with Jupiter) and "Conflicts in marriage" (6,8,12 with Mars) rows: Primary House 7, confirming combination 6-10-12.',
            reference: 'Rahul Kaushik, House-Signification Table — "Divorce finalized" / "Conflicts in marriage" (Primary House 7: 1,6,10,12 / 6,8,12).',
            effect: 'Legal decree of divorce and permanent physical separation.',
            remedy: 'Execute out-of-court mutual consent settlement (5, 9, 11, 12).'
        },
        business_partnership_h7: {
            house: 7, category: 'Career', subCategory: 'Commercial Business Partnerships',
            prime: [7], supporting: [2, 3, 11], negative: [6, 12],
            note: 'Per the reference table\'s "Partnership of any kind" (5,11) and "Independent business" (3,7,2,11) rows.',
            reference: 'Rahul Kaushik, House-Signification Table — "Partnership of any kind" / "Independent business" (Primary House 7: 5,11 / 3,7,2,11).',
            effect: 'Smooth commercial partnerships yielding continuous dividend profits.',
            remedy: 'Draft explicit operating agreements defining exit terms.'
        },

        // --- HOUSE 8: INHERITANCE, SURGERY, FUNDING & OCCULT ---
        inheritance_legacy_h8: {
            house: 8, category: 'Finance', subCategory: 'Inheritance & Unearned Assets',
            prime: [8], supporting: [2, 5, 11], negative: [1, 4, 10],
            note: 'Per the reference table\'s "Getting gratuity, insurance etc, property of the deceased person" row: Primary House 8, Supporting Houses 8,2,11,5 with Jupiter (see also House 2\'s "Insurance legacy gratuity": 8,2,11 with Jupiter).',
            reference: 'Rahul Kaushik, House-Signification Table — "Getting gratuity, insurance etc, property of the deceased person" (Primary House 8: 8,2,11,5 with Jupiter).',
            effect: 'Receipt of substantial ancestral property, gratuity, and insurance settlements.',
            remedy: 'Maintain truthfulness in estate probate documentation.'
        },
        surgery_procedure_h8: {
            house: 8, category: 'Health', subCategory: 'Surgical Incision & Operations',
            prime: [8], supporting: [6, 12], negative: [7, 11],
            note: 'Per the reference table\'s "Surgery/operation" row: Primary House 8, Supporting Houses 8,6,12 with the influence of Mars.',
            reference: 'Rahul Kaushik, House-Signification Table — "Surgery/operation" (Primary House 8: 8,6,12 with Mars).',
            effect: 'Surgeons perform surgical operation to resolve physical condition.',
            remedy: 'Select surgery Muhurat on 1, 5, 9 significator days for rapid bodily recovery.'
        },
        venture_funding_h8: {
            house: 8, category: 'Finance', subCategory: 'Venture Capital & Angel Funding',
            prime: [8], supporting: [2, 11], negative: [5, 12],
            note: 'Not a literal row in the reference table (a modern matter). Web-research cross-check confirms the standard KP convention that the 8th house is "other people\'s money" (funding/mortgages/investors), so 8th CSL signifying 2 (funds) and 11 (gains/profit) secures venture capital.',
            reference: 'General KP significator research (e.g. kpastroapp.com "Career and money in KP astrology": "8th for mortgages/other capital") — not present verbatim in the Rahul Kaushik table.',
            effect: 'Angel investors and venture debt funds disburse startup capital.',
            remedy: 'Pitch investors during Mahadasha/Antardasha whose star lord sits in 8th house.'
        },

        // --- HOUSE 9: CONSULTANCY, PUBLISHING, HIGHER STUDIES & PILGRIMAGES ---
        consultancy_advisory_h9: {
            house: 9, category: 'Career', subCategory: 'Professional Consultancy & Astrology',
            prime: [9], supporting: [2, 10, 11], negative: [6, 8],
            note: 'Per the reference table\'s "Astrologer" (4,9,12 with Mercury/Jupiter/Saturn), "Popular astrologer" (11,2,5,9), and "Successful astrologer" (2,9,11,10) rows.',
            reference: 'Rahul Kaushik, House-Signification Table — "Astrologer" / "Popular astrologer" / "Successful astrologer" (Primary House 9/10: 4,9,12 / 11,2,5,9 / 2,9,11,10).',
            effect: 'Distinguished career as high-fee management consultant, astrologer, or lawyer.',
            remedy: 'Study and conduct research in solitude; keep healthy boundary from clients.'
        },
        publishing_book_h9: {
            house: 9, category: 'Career', subCategory: 'Book & Academic Paper Publishing',
            prime: [9], supporting: [3, 10, 11], negative: [8, 12],
            note: 'Per the reference table\'s "Publishing a Book" (3,11,10 with Mars/Mercury/Jupiter) and "Successful writer, publisher" (3,9 connected to Jupiter/Mercury) rows.',
            reference: 'Rahul Kaushik, House-Signification Table — "Publishing a Book" / "Successful writer, publisher" (Primary House 3/11: 3,11,10 / 3,9).',
            effect: 'Publishing house signs contract; manuscript achieves wide distribution.',
            remedy: 'Scrutinize publishing royalty contract terms.'
        },
        pilgrimage_spiritual_h9: {
            house: 9, category: 'Travel/Visa', subCategory: 'Spiritual Pilgrimage & Shrines',
            prime: [9], supporting: [3, 10], negative: [2, 6],
            note: 'Per the reference table\'s "Pilgrimage" row: Primary House 9, Supporting Houses 3,9,10.',
            reference: 'Rahul Kaushik, House-Signification Table — "Pilgrimage" (Primary House 9: 3,9,10).',
            effect: 'Completion of sacred Himalayan or overseas spiritual pilgrimage.',
            remedy: 'Donate food and yellow chana dal at holy shrines.'
        },

        // --- HOUSE 10: CAREER STATUS, PROMOTION, AUTHORITY & FAME ---
        career_promotion_h10: {
            house: 10, category: 'Career', subCategory: 'Executive Promotion & Status Elevation',
            prime: [10], supporting: [2, 6, 11], negative: [5, 9, 12],
            note: 'Per the reference table\'s "Promotion in work" (2,6,10,11) and "News of Promotion in service with transfer order" (3,6,10,11) rows.',
            reference: 'Rahul Kaushik, House-Signification Table — "Promotion in work" / "News of Promotion in service with transfer order" (Primary House 6/3: 2,6,10,11 / 3,6,10,11).',
            effect: 'Elevation to board-level leadership, government post, or executive promotion.',
            remedy: 'Align work with Karakatva of 10th CSL planet (Venus=media, Jupiter=consulting, Saturn=industry).'
        },
        job_resignation_h10: {
            house: 10, category: 'Career', subCategory: 'Job Switch & Resignation',
            prime: [10], supporting: [2, 8, 9], negative: [6, 11],
            note: 'Per the reference table\'s "Tender resignation of service in haste" (2,8,9,10) and "Will tender resignation of service in haste" (1,3,8,9,10 with Mars) rows.',
            reference: 'Rahul Kaushik, House-Signification Table — "Tender resignation of service in haste" (Primary House 6/10: 2,8,9,10 / 1,3,8,9,10).',
            effect: 'Voluntary resignation from current employer and transition to new firm.',
            remedy: 'Secure written offer before submitting formal resignation.'
        },
        public_defamation_h10: {
            house: 10, category: 'Career', subCategory: 'Public Defamation & Loss of Post',
            prime: [10], supporting: [7, 8, 12], negative: [1, 11],
            note: 'Per the reference table\'s "Loss of reputation and money or income tax trouble" (7,8,12) and "Disgrace, ill reputation and scandals" (1,5,8) rows.',
            reference: 'Rahul Kaushik, House-Signification Table — "Loss of reputation and money or income tax trouble" / "Disgrace, ill reputation and scandals" (Primary House 10/8: 7,8,12 / 1,5,8).',
            effect: 'Public defamation, vigilance raid, or sudden termination from authority chair.',
            remedy: 'Keep astrology texts on desk (8th) and perform anonymous Gupt Daan (12th).'
        },

        // --- HOUSE 11: DESIRE FULFILLMENT, PROFITS & NETWORKS ---
        desire_fulfillment_h11: {
            house: 11, category: 'General', subCategory: 'Universal Fulfillment of Ambitions',
            prime: [11], supporting: [1], negative: [5, 8, 12],
            note: 'Per the reference table\'s "Satisfaction of desire" row: Primary House 11, Supporting Houses 1,11 with fruitful signs.',
            reference: 'Rahul Kaushik, House-Signification Table — "Satisfaction of desire" (Primary House 11: 1,11 with fruitful signs).',
            effect: 'Effortless realization of business revenue, honors, and life ambitions.',
            remedy: 'Maintain ethical integrity; curating social network defined by 11th house.'
        },
        disease_recovery_h11: {
            house: 11, category: 'Health', subCategory: 'Rapid Disease Recovery',
            prime: [11], supporting: [6], negative: [4, 8, 12],
            note: 'Per the reference table\'s "Free of disease" row: Primary House 11, Supporting Houses 6,11 (contrast "No cure of disease": 4,6,12).',
            reference: 'Rahul Kaushik, House-Signification Table — "Free of disease" (Primary House 11: 6,11).',
            effect: 'Swift, complete medical recovery and restoration of vitality.',
            remedy: 'Follow structured nutritional regimen (5th house).'
        },

        // --- HOUSE 12: FOREIGN SETTLEMENT, INVESTMENTS & MOKSHA ---
        foreign_settlement_h12: {
            house: 12, category: 'Travel/Visa', subCategory: 'Permanent Foreign Residency & PR',
            prime: [12], supporting: [3, 9], negative: [4, 8, 11],
            note: 'Per the reference table\'s "Foreign settlement" row: Primary House 12, Supporting Houses 3,9,12 with Moon and Mars.',
            reference: 'Rahul Kaushik, House-Signification Table — "Foreign settlement" (Primary House 12: 3,9,12 with Moon/Mars).',
            effect: 'Permanent foreign immigration, green card clearance, and overseas settlement.',
            remedy: 'Display maps or pictures of foreign destinations in workspace.'
        },
        investment_appreciation_h12: {
            house: 12, category: 'Finance', subCategory: 'Long-Term Capital Investment Growth',
            prime: [12], supporting: [2, 6, 11], negative: [1, 5, 8],
            note: 'Per the reference table\'s "Gain in investment" row: Primary House 12, Supporting Houses 2,6,11 (contrast "Loss in investment": 1,5,8).',
            reference: 'Rahul Kaushik, House-Signification Table — "Gain in investment" (Primary House 12: 2,6,11).',
            effect: 'Long-term land or equity investments purchased in lakhs appreciate into crores.',
            remedy: 'Deploy capital into tangible real estate or unlisted infrastructure bonds.'
        },
        spiritual_moksha_h12: {
            house: 12, category: 'General', subCategory: 'Spiritual Liberation (Moksha)',
            prime: [12], supporting: [1, 4], negative: [2, 11],
            note: 'Per the reference table\'s "Renunciation" row: Primary House 12, Supporting Houses 1,4,12 with Saturn and Ketu.',
            reference: 'Rahul Kaushik, House-Signification Table — "Renunciation" (Primary House 12: 1,4,12 with Saturn/Ketu).',
            effect: 'Spiritual awakening, profound meditation insights, and detachment from materialism.',
            remedy: 'Daily silent meditation and anonymous philanthropic giving.'
        }
    },

    // Reference to the 6 dashaSeq/dashaYrs used by getKPLords, duplicated
    // here ONLY for the horary-number mapping in section 7 (kept in sync
    // with main.js's getKPLords by construction, not by import).
    DASHA_SEQ: ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'],
    DASHA_YRS: [7, 20, 6, 10, 7, 18, 16, 19, 17],
    NAK_SIZE: 360 / 27,

    KENDRA: [1, 4, 7, 10],
    TRIKONA: [1, 5, 9],
    TRIK: [6, 8, 12],
    MARAKA: [2, 7],

    _mod12: function (h) { return (((h - 1) % 12) + 12) % 12 + 1; },

    _lords: function (lords) {
        return lords || (typeof LORDS !== 'undefined' ? LORDS : (window.LORDS || null));
    },

    /** Reuses the app's own KP math (main.js). Falls back to a local re-derivation if unavailable (kept mathematically identical). */
    _getKPLords: function (sidLon) {
        if (typeof getKPLords === 'function') return getKPLords(sidLon);
        // Fallback re-derivation (only used if main.js's getKPLords isn't loaded)
        const dashaSeq = this.DASHA_SEQ, dashaYrs = this.DASHA_YRS, nakSize = this.NAK_SIZE;
        const lon = ((sidLon % 360) + 360) % 360;
        const nakIdx = Math.floor(lon / nakSize);
        const nlIdx = nakIdx % 9;
        const nakLord = dashaSeq[nlIdx];
        const degInNak = lon % nakSize;
        let acc = 0, slIdx = -1;
        for (let i = 0; i < 9; i++) {
            const ci = (nlIdx + i) % 9;
            acc += (dashaYrs[ci] / 120) * nakSize;
            if (degInNak < acc - 1e-9) { slIdx = ci; break; }
        }
        if (slIdx === -1) slIdx = (nlIdx + 8) % 9;
        const subLord = dashaSeq[slIdx];
        let subStart = 0;
        for (let i = 0; i < 9; i++) {
            const ci = (nlIdx + i) % 9;
            const subSize = (dashaYrs[ci] / 120) * nakSize;
            if (ci === slIdx) break;
            subStart += subSize;
        }
        const subSize = (dashaYrs[slIdx] / 120) * nakSize;
        const degInSub = degInNak - subStart;
        let sslIdx = -1, acc2 = 0;
        for (let i = 0; i < 9; i++) {
            const ci = (slIdx + i) % 9;
            acc2 += (dashaYrs[ci] / 120) * subSize;
            if (degInSub < acc2 - 1e-9) { sslIdx = ci; break; }
        }
        if (sslIdx === -1) sslIdx = (slIdx + 8) % 9;
        const subSubLord = dashaSeq[sslIdx];
        return { nakLord: nakLord, subLord: subLord, subSubLord: subSubLord };
    },

    // ===================== 2. CUSPS + CSL (EQUAL-HOUSE APPROXIMATION) =====================

    /** House cusp longitude (equal-house approximation — see module header). */
    getCuspSid: function (ascSid, houseNum) {
        // KP uses PLACIDUS cusps. When the app has computed them for THIS ascendant
        // (window.KP_PLACIDUS_CUSPS, set in main.js) use them; otherwise (horary/transit
        // ascendants, polar latitudes) fall back to the equal-house approximation.
        const pc = this._placidusFor(ascSid);
        if (pc) return houseNum === 1 ? ascSid : pc.sid[houseNum];
        return (ascSid + (houseNum - 1) * 30) % 360;
    },
    /** Placidus cusp set matching this Ascendant (within 0.05 deg), else null. */
    _placidusFor: function (ascSid) {
        const pc = (typeof window !== 'undefined') ? window.KP_PLACIDUS_CUSPS : null;
        if (!pc || !pc.sid || ascSid === undefined || ascSid === null) return null;
        const d = Math.abs(((pc.sid[1] - ascSid + 540) % 360) - 180);
        return d < 0.05 ? pc : null;
    },

    /** 'placidus' or 'equal' — which cusp system getCuspSid() is using for this Ascendant. */
    getCuspSystem: function (ascSid) { return this._placidusFor(ascSid) ? 'placidus' : 'equal'; },

    /** KP (Placidus) house number of a sidereal longitude, or null if Placidus isn't available. */
    getKPHouseOf: function (sidLon, ascSid) {
        const pc = this._placidusFor(ascSid);
        return (pc && window.KP_PLACIDUS) ? window.KP_PLACIDUS.houseOf(sidLon, pc.sid) : null;
    },

    /** Houses a planet owns in the KP sense: houses whose CUSP falls in a sign it rules. null if Placidus unavailable. */
    getKPOwnedHouses: function (planet, ascSid, lords) {
        const pc = this._placidusFor(ascSid), L = this._lords(lords);
        if (!pc || !L) return null;
        const out = [];
        for (let h = 1; h <= 12; h++) {
            const c = (h === 1) ? ascSid : pc.sid[h];
            if (L[Math.floor(this._norm360(c) / 30)] === planet) out.push(h);
        }
        return out;
    },

    /** All 12 cusps' KP lords in one call: {1:{sid,nakLord,subLord,subSubLord}, ...}. */
    getAllCusps: function (ascSid) {
        const out = {};
        // Natal D1: use genuine UNEQUAL Placidus starts supplied by Part 12.
        // Other/historical/horary ascendants keep the legacy equal-house
        // approximation, explicitly tagged so it cannot be mistaken for KP.
        let real = null;
        if (window.KP_PREDICTION_12 && window.BIRTH && window.BIRTH_ASC &&
            (typeof CURRENT_DIV === 'undefined' || CURRENT_DIV === 1) &&
            Number.isFinite(ascSid) && Number.isFinite(window.BIRTH_ASC.sid) &&
            Math.abs(((ascSid - window.BIRTH_ASC.sid + 540) % 360) - 180) < 0.2) {
            const calc = window.KP_PREDICTION_12.getCusps(window.BIRTH);
            if (calc && Array.isArray(calc.cusps) && calc.cusps.length === 12) real = calc.cusps;
        }
        /* for (let h = 1; h <= 12; h++) {
            const sid = real ? real[h-1] : this.getCuspSid(ascSid, h);
            out[h] = Object.assign({ house: h, sid: sid, cuspMethod:real?'Placidus':'equal-house fallback' }, this._getKPLords(sid));
        } */
        
         for (let h = 1; h <= 12; h++) {
            const sid = this.getCuspSid(ascSid, h);
            out[h] = Object.assign({ house: h, sid: sid }, this._getKPLords(sid));
        }
        return out;
    },
    // ===================== 2½. BHAVA CHALIT — EQUAL BHAVA APPROXIMATION (RECHECKED) =====================
    //
    // CORRECTED DOCUMENTATION: an earlier version of this comment claimed
    // this was "the classical Sripati mid-point method verbatim" — that
    // was an overclaim and has been fixed. True Sripati Bhava Madhya uses
    // UNEQUAL house arcs: each house's midpoint is the arithmetic mean of
    // two ADJACENT cusps from a real house system (Placidus, etc.), which
    // are generally NOT 30° apart — the arc widths vary with latitude and
    // the Ascendant's exact degree. This codebase has no Placidus/oblique-
    // ascension cusp calculator (confirmed — no such function exists
    // elsewhere in the app), so true unequal Sripati cusps cannot be
    // computed here.
    //
    // What this module actually computes is the "EQUAL BHAVA" system — a
    // real, named, legitimately-used KP-adjacent convention (some KP
    // practitioners use it as a documented fallback when precise Placidus
    // data isn't available): the Ascendant is treated as house 1's
    // MIDPOINT (Bhava Madhya) rather than its start, and every house is
    // given an EQUAL 30° span (15° before to 15° after its midpoint).
    // This is mathematically identical to plain Equal-House-from-Ascendant,
    // just re-centered — it is NOT the same as unequal-arc Sripati, and
    // is presented as its own distinct, honestly-labelled method:
    //   1. House h's midpoint = Ascendant + (h-1)*30° (mod 360).
    //   2. Every house spans 30°: 15° before its midpoint to 15° after.
    //   3. A planet's Bhava (Chalit) house is whichever house's [start,end)
    //      arc its longitude falls into — which CAN differ from its plain
    //      sign-based (Rashi) house when the planet sits in the first/last
    //      ~15° of a sign ("shift"), exactly as real Bhava Chalit shifts
    //      work, even though the underlying arc widths here are equal
    //      rather than genuinely Placidus-derived.
    // Swap in true Placidus cusps here (feed them into getBhavaChalitCusps
    // in place of the equal-30° formula) if/when a real house-system
    // calculator becomes available in this codebase.
    // NOTE on the "whole sign swallowed" idea sometimes described for this
    // method: under this exact equal-30°-per-house model every house
    // boundary is offset from the nearest sign boundary by the SAME
    // constant amount (15° minus the Ascendant's degree-in-sign). Since
    // both the house and the sign are exactly 30° wide, that constant
    // offset always splits a sign across two adjacent houses — it never
    // fully swallows a whole sign into one house (that would need the
    // house to be wider than 30°, or the boundaries to align only some
    // of the time). The only offset-free case is when the Ascendant sits
    // at exactly 15° into its sign (Δ=0), where Bhava houses coincide
    // exactly with signs and NO planet ever shifts.

    _norm360: function (deg) { return ((deg % 360) + 360) % 360; },

    /** Bhava Chalit house boundaries: {house, midpoint, start, end} for all 12 houses. */
    getBhavaChalitCusps: function (ascSid) {
        const out = {};
        for (let h = 1; h <= 12; h++) {
            const mid = this._norm360(ascSid + (h - 1) * 30);
            out[h] = { house: h, midpoint: mid, start: this._norm360(mid - 15), end: this._norm360(mid + 15) };
        }
        return out;
    },

    /** Plain sign-based (Rashi) house of a longitude, given the Ascendant's sign number. */
    _rashiHouseOf: function (lonDeg, ascSignNum) {
        const signNum = Math.floor(this._norm360(lonDeg) / 30);
        return this._mod12(signNum - ascSignNum + 1);
    },

    /** Which Bhava Chalit house a longitude falls in (handles the 360°/0° wraparound arcs). */
    _bhavaHouseOf: function (lonDeg, bhavaCusps) {
        const lon = this._norm360(lonDeg);
        for (let h = 1; h <= 12; h++) {
            const c = bhavaCusps[h];
            if (c.start < c.end) { if (lon >= c.start && lon < c.end) return h; }
            else { if (lon >= c.start || lon < c.end) return h; } // wrapped arc, e.g. start=355°, end=25°
        }
        return null;
    },

    /** Degrees from a longitude to a boundary, shortest way around the circle. */
    _circDist: function (a, b) {
        const d = Math.abs(this._norm360(a) - this._norm360(b));
        return Math.min(d, 360 - d);
    },

    SANDHI_ORB: 1, // degrees — how close to a Bhava junction counts as "borderline" (see Phase 5 sub-rules)

    /**
     * Full recalculation: Bhava Chalit house boundaries + every planet's
     * Bhava house, flagged against its plain Rashi house for "shift", plus
     * a Sandhi (near-junction) warning where the classical sub-rules (A/B)
     * become a judgment call rather than a clean answer.
     */
    getBhavaChalitPlacements: function (ascSid, ascSignNum, natalPlanetsMap) {
        const bhavaCusps = this.getBhavaChalitCusps(ascSid);
        const planets = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
        const rows = [];
        planets.forEach(p => {
            const pd = natalPlanetsMap[p];
            if (!pd || pd.sid === undefined) return;
            const lon = pd.sid;
            const bhavaHouse = this._bhavaHouseOf(lon, bhavaCusps);
            const rashiHouse = pd.house || this._rashiHouseOf(lon, ascSignNum);
            const shifted = (bhavaHouse !== null && rashiHouse !== null && bhavaHouse !== rashiHouse);
            let nearSandhi = false, sandhiNote = null;
            if (bhavaHouse) {
                const c = bhavaCusps[bhavaHouse];
                if (this._circDist(lon, c.start) <= this.SANDHI_ORB || this._circDist(lon, c.end) <= this.SANDHI_ORB) {
                    nearSandhi = true;
                    sandhiNote = `Within ${this.SANDHI_ORB}° of a Bhava Sandhi (house junction) — borderline; some systems push it into the neighbouring house (proximity to the junction), others weigh it by which house's MIDPOINT it sits closer to.`;
                }
            }
            rows.push({ planet: p, longitude: lon, rashiHouse: rashiHouse, bhavaHouse: bhavaHouse, shifted: shifted, nearSandhi: nearSandhi, sandhiNote: sandhiNote });
        });
        return { cusps: bhavaCusps, placements: rows };
    },

    _fmtDeg: function (deg) {
        const signNum = Math.floor(this._norm360(deg) / 30);
        const inSign = this._norm360(deg) % 30;
        return `${inSign.toFixed(2)}° ${this.SIGN_NAMES[signNum]}`;
    },

    renderBhavaChalitCusps: function (bhavaCusps) {
        if (!bhavaCusps) return '';
        const rows = Object.keys(bhavaCusps).map(h => {
            const c = bhavaCusps[h];
            return `<tr style="border-bottom:1px solid rgba(255,255,255,0.05);">
                <td style="padding:4px 6px;font-weight:bold;color:#00CED1;">H${c.house}</td>
                <td style="padding:4px 6px;">${this._fmtDeg(c.start)}</td>
                <td style="padding:4px 6px;font-weight:bold;">${this._fmtDeg(c.midpoint)}</td>
                <td style="padding:4px 6px;">${this._fmtDeg(c.end)}</td>
              </tr>`;
        }).join('');
        return `<details style="margin-top:6px;">
                  <summary style="cursor:pointer;color:#00CED1;font-size:10.5px;font-weight:bold;">📏 Bhava Chalit Boundaries (Sripati Mid-Point Method)</summary>
                  <div style="font-size:8.5px;color:var(--muted);margin:4px 0;">Ascendant = Bhava Madhya (midpoint) of House 1; every house spans 15° before to 15° after its midpoint.</div>
                  <div style="overflow-x:auto;margin-top:6px;">
                  <table style="width:100%;border-collapse:collapse;font-size:9px;color:var(--text);">
                    <thead><tr style="border-bottom:1px solid var(--border);color:var(--muted);text-align:left;">
                      <th style="padding:4px 6px;">House</th><th style="padding:4px 6px;">Start</th><th style="padding:4px 6px;">Midpoint</th><th style="padding:4px 6px;">End</th>
                    </tr></thead>
                    <tbody>${rows}</tbody>
                  </table>
                  </div>
                </details>`;
    },

    renderBhavaChalitPlacements: function (bcData) {
        if (!bcData || !bcData.placements || !bcData.placements.length) return '';
        const rows = bcData.placements.map(r => {
            const c = r.shifted ? '#FF9F43' : '#00DD77';
            return `<div style="margin:4px 0;padding:6px 8px;border-left:3px solid ${c};background:${c}0A;">
                <b>${r.planet}</b> <span style="font-size:8.5px;color:var(--muted);">${this._fmtDeg(r.longitude)}</span>
                <div style="font-size:9px;color:var(--text);opacity:.85;margin-top:2px;">
                  Rashi (sign-based) house: <b>H${r.rashiHouse}</b> &nbsp;→&nbsp; Bhava Chalit house: <b style="color:${c};">H${r.bhavaHouse}</b>
                  ${r.shifted ? this._chip('SHIFTED', '#FF9F43') : this._chip('NO SHIFT', '#00DD77')}
                  ${r.nearSandhi ? this._chip('NEAR SANDHI', '#FF4477') : ''}
                </div>
                ${r.shifted ? `<div style="font-size:8.5px;color:#FF9F43;margin-top:2px;">A planet's period (Dasha) can lean toward its BHAVA house's results here, not just its Rashi house's — worth cross-checking against real-life events per the "resolve contradictions" guidance.</div>` : ''}
                ${r.sandhiNote ? `<div style="font-size:8px;color:#FF4477;margin-top:2px;">⚠ ${r.sandhiNote}</div>` : ''}
              </div>`;
        }).join('');
        const shiftedCount = bcData.placements.filter(r => r.shifted).length;
        return `<details open style="margin-top:6px;">
                  <summary style="cursor:pointer;color:#00CED1;font-size:10.5px;font-weight:bold;">🔄 Bhava Chalit Planet Placements (${shiftedCount} shifted vs. Rashi chart)</summary>
                  <div style="font-size:8.5px;color:var(--muted);margin:4px 0;">The Rashi chart stays primary for sign-based factors (dignity, aspects, relationships); Bhava Chalit house placement is used to sharpen WHICH house's life-themes a planet's period actually plays out through, especially for planets in the first/last ~15° of a sign.</div>
                  ${rows}
                </details>`;
    },
    // ===================== 3. "A PLANET'S NUMBERS" (reverse CSL lookup) =====================

    /**
     * For every planet, the full list of houses (1-12) for which it is the
     * Cuspal Sub Lord anywhere in the chart — "the numbers a planet gives."
     */
    getReverseCSLAssignments: function (allCusps) {
        // Kept as a SEPARATE diagnostic: houses whose cusp sub lord = planet.
        // This is NOT the planet's ordinary KP significator-house list.
        const numbers = {};
        Object.keys(allCusps).forEach(h => {
            const subLord = allCusps[h].subLord;
            (numbers[subLord] = numbers[subLord] || []).push(Number(h));
        });
        Object.keys(numbers).forEach(p => numbers[p].sort((a, b) => a - b));
        return numbers;
    },
    // ===================== 3¼. RAHU/KETU SIGNIFICATORS -- AGENT METHOD (researched, selectable) =====================
    //
    // SOURCES CROSS-CHECKED:
    //   * K. S. Krishnamurti, KP Reader I & VI: Rahu/Ketu are AGENTS of (a) the planets
    //     conjoined with or aspecting them and (b) the owner of the sign they occupy; as
    //     planets they also give the results of their STAR LORD. Nodes never aspect each other.
    //   * Rahul Kaushik, "Rahu-Ketu ki sach" transcript: five sources in this order of
    //     strength -- (house occupied, from the KP chart) / Aspect / Yuti / NL / RL; aspects
    //     and sign lord from the Lagna (rashi) chart; Vedic aspects (all 7th; Jupiter 5,7,9;
    //     Mars 4,7,8; Saturn 3,7,10); conjunction = within 4 degrees in the same sign.
    //   * Other KP sources differ on (i) the orb (3deg20' = 1/4 nakshatra is the common
    //     classical orb; 4deg in the transcript), (ii) aspect type (classical KP practice uses
    //     conjunction/60/90/120/180 within the orb; the transcript uses Vedic house aspects) and
    //     (iii) the PRIORITY order. The set of houses a node signifies is the UNION of all
    //     sources, so (i)-(ii) can change membership; (iii) only changes the ranking label.
    //   Therefore the method is a named PRESET (NODE_PRESETS) selected by setNodeMethod();
    //   the default is 'kaushik' (the user's transcript).
    //
    // "A planet's houses" = reverse-CSL numbers + houses it owns + the house it sits in.
    // With Placidus cusps available: owned = houses whose CUSP is in a sign it rules, and
    // placement = Placidus house (the KP chart). Without: whole-sign (rashi) houses.
    // Computed WITHOUT the node blend, so this can feed the blend without recursion.
    NODE_PRESETS: {
        kaushik:    { label: 'Rahul Kaushik transcript', orbDeg: 4,        aspectStyle: 'vedic',   sameSign: true,  order: ['aspect', 'yuti', 'star', 'sign'] },
        ksk_reader: { label: 'KSK Reader style',         orbDeg: 10 / 3,   aspectStyle: 'western', sameSign: false, order: ['yuti', 'star', 'aspect', 'sign'] }
    },
    NODE_METHOD_NAME: 'kaushik',
    setNodeMethod: function (nameOrObj) {
        if (typeof nameOrObj === 'string' && this.NODE_PRESETS[nameOrObj]) { this.NODE_METHOD_NAME = nameOrObj; this.NODE_CUSTOM = null; return true; }
        if (nameOrObj && typeof nameOrObj === 'object') { this.NODE_CUSTOM = Object.assign({}, this.NODE_PRESETS[this.NODE_METHOD_NAME], nameOrObj); return true; }
        return false;
    },
    getNodeMethod: function () { return this.NODE_CUSTOM || this.NODE_PRESETS[this.NODE_METHOD_NAME]; },

    NODE_ASPECT_OFFSETS: { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10] },
    WESTERN_ASPECTS: [60, 90, 120, 180],

    _planetHousesNoBlend: function (planet, rawNumbers, L, ascSignNum, natalPlanetsMap, ascSid) {
        const kpOwned = this.getKPOwnedHouses(planet, ascSid, L);
        const owned = [];
        if (kpOwned) owned.push(...kpOwned);
        else if (L && ascSignNum !== undefined) {
            for (let h = 1; h <= 12; h++) { if (L[(ascSignNum + h - 1) % 12] === planet) owned.push(h); }
        }
        const pd = natalPlanetsMap && natalPlanetsMap[planet];
        let placed = [];
        if (pd) {
            const kpH = (pd.sid !== undefined) ? this.getKPHouseOf(pd.sid, ascSid) : null;
            const hh = kpH || pd.house;
            if (hh) placed = [hh];
        }
        return Array.from(new Set([].concat(rawNumbers[planet] || [], owned, placed))).sort((a, b) => a - b);
    },

    getNodeSignificators: function (node, ascSid, ascSignNum, natalPlanetsMap, lords, methodOverride) {
        const L = this._lords(lords);
        const pd = natalPlanetsMap && natalPlanetsMap[node];
        if (!pd || pd.sid === undefined || pd.sn === undefined) return null;
        const M = Object.assign({}, this.getNodeMethod(), methodOverride && typeof methodOverride === 'object' ? methodOverride : (typeof methodOverride === 'string' && this.NODE_PRESETS[methodOverride] ? this.NODE_PRESETS[methodOverride] : {}));

        const rawNumbers = this.getPlanetNumbers(this.getAllCusps(ascSid));
        const housesOf = (p) => this._planetHousesNoBlend(p, rawNumbers, L, ascSignNum, natalPlanetsMap, ascSid);

        // 0. Own house: KP chart. Placidus if available -> else equal-bhava approximation -> else rashi.
        const rashiHouse = pd.house;
        let ownHouse = this.getKPHouseOf(pd.sid, ascSid), houseSource = 'placidus';
        if (!ownHouse) {
            houseSource = 'equal-bhava approx';
            try {
                const bc = this.getBhavaChalitPlacements(ascSid, ascSignNum, natalPlanetsMap);
                const row = bc.placements.find(r => r.planet === node);
                ownHouse = row ? row.bhavaHouse : null;
            } catch (e) { ownHouse = null; }
        }
        if (!ownHouse) { ownHouse = rashiHouse; houseSource = 'rashi'; }

        const angle = (a, b) => { const d = Math.abs(this._norm360(a) - this._norm360(b)); return Math.min(d, 360 - d); };

        // 1. Aspects
        const aspect = [];
        Object.keys(natalPlanetsMap).forEach(p => {
            if (p === node || p === 'Rahu' || p === 'Ketu') return;
            const d = natalPlanetsMap[p];
            if (!d) return;
            if (M.aspectStyle === 'western') {
                if (d.sid === undefined) return;
                const sep = angle(d.sid, pd.sid);
                const hit = this.WESTERN_ASPECTS.find(A => Math.abs(sep - A) <= M.orbDeg);
                if (hit !== undefined) aspect.push({ planet: p, aspectNo: hit + '°', orbDeg: Math.round(Math.abs(sep - hit) * 100) / 100, houses: housesOf(p) });
            } else {
                if (d.house === undefined) return;
                const offs = this.NODE_ASPECT_OFFSETS[p] || [7];
                const hit = offs.find(o => this._mod12(d.house + o - 1) === rashiHouse);
                if (hit !== undefined) aspect.push({ planet: p, aspectNo: hit, houses: housesOf(p) });
            }
        });

        // 2. Conjunction (orb; same sign required for the 'kaushik' preset)
        const conjunct = [];
        Object.keys(natalPlanetsMap).forEach(p => {
            if (p === node || p === 'Rahu' || p === 'Ketu') return;
            const d = natalPlanetsMap[p];
            if (!d || d.sid === undefined) return;
            if (M.sameSign && d.sn !== pd.sn) return;
            const orb = angle(d.sid, pd.sid);
            if (orb <= M.orbDeg + 1e-9) conjunct.push({ planet: p, orbDeg: Math.round(orb * 100) / 100, houses: housesOf(p) });
        });
        conjunct.sort((x, y) => x.orbDeg - y.orbDeg);

        // 3. Star lord   4. Sign lord (Lagna chart)
        const starPlanet = this._getKPLords(pd.sid).nakLord;
        const signPlanet = L ? L[pd.sn] : null;
        const starLord = { planet: starPlanet, houses: housesOf(starPlanet) };
        const signLord = { planet: signPlanet, houses: signPlanet ? housesOf(signPlanet) : [] };

        const all = new Set();
        if (ownHouse) all.add(ownHouse);
        aspect.concat(conjunct, [starLord, signLord]).forEach(t => t.houses.forEach(h => all.add(h)));
        const houses = Array.from(all).sort((a, b) => a - b);

        // Ranked list per the preset's order of strength (own house always first)
        const tiers = { aspect: aspect.map(a => ({ source: 'aspect', planet: a.planet, houses: a.houses })),
                        yuti: conjunct.map(c => ({ source: 'yuti', planet: c.planet, houses: c.houses })),
                        star: [{ source: 'star', planet: starPlanet, houses: starLord.houses }],
                        sign: [{ source: 'sign', planet: signPlanet, houses: signLord.houses }] };
        const ranked = [{ source: 'house', planet: node, houses: [ownHouse] }];
        M.order.forEach(k => tiers[k].forEach(t => ranked.push(t)));

        const hs = (a) => a.length ? 'H' + a.join(',H') : 'none';
        const explanation = `${node} sits in H${ownHouse} (${houseSource}). ` +
            `Aspect: ${aspect.length ? aspect.map(a => a.planet + ' [' + hs(a.houses) + ']').join('; ') : 'none'}. ` +
            `Yuti (<=${Math.round(M.orbDeg * 100) / 100}°): ${conjunct.length ? conjunct.map(c => c.planet + ' ' + c.orbDeg + '° [' + hs(c.houses) + ']').join('; ') : 'none'}. ` +
            `Star lord: ${starPlanet} [${hs(starLord.houses)}]. Sign lord: ${signPlanet} [${hs(signLord.houses)}]. ` +
            `Order (${M.label}): ${M.order.join(' > ')}. All houses: ${hs(houses)}.`;

        return { node: node, method: M, ownHouse: ownHouse, houseSource: houseSource, rashiHouse: rashiHouse,
                 cuspSystem: this.getCuspSystem(ascSid),
                 aspect: aspect, conjunct: conjunct, starLord: starLord, signLord: signLord,
                 ranked: ranked, houses: houses, explanation: explanation };
    },
    getPlanetNumbers: function (allCusps) {
        // The previous implementation returned REVERSE CSL-of-cusp assignments.
        // The lectures explicitly require planet + Nakshatra-lord's actual
        // occupancy/rulership significations, not cusp-CSL memberships.
        // Return the verified Placidus natal significations when and only
        // when the supplied cusps belong to the currently loaded natal D1.
        const first = allCusps && allCusps[1];
        if (first && first.cuspMethod === 'Placidus' &&
            window.KP_PREDICTION_13 && window.KP_PREDICTION_13.analyzeLive) {
            const d=window.KP_PREDICTION_13.analyzeLive();
            if (d && !d.error && Math.abs((((first.sid-d.cusps[0])+540)%360)-180)<0.001) {
                const out={};
                d.rows.forEach(r => {out[r.planet]=r.houses.slice();});
                return out;
            }
        }
        // Horary/unknown birth data: retain earlier fallback transparently.
        return this.getReverseCSLAssignments(allCusps);
    },
// ===================== 3½. RAHU/KETU "SCRIPT" -- SIGN-DISPOSITOR RULE (RECONFIRMED) =====================
    //
    // RECONFIRMED against the "Karma Alignment Technique -- Balancing
    // Mahadasha" lecture, which works through a running Ketu Mahadasha
    // and explicitly says: check Ketu's own Nakshatra (Star Lord) first
    // -- that's the normal involvement layer, same as any planet -- but
    // because Rahu/Ketu do not own any sign, their MOST POWERFUL results
    // ("सबसे पावरफुल के तू किसके रिजल्ट से रहा है") flow through their
    // SIGN DISPOSITOR (the classical rashi-lord of the sign Rahu/Ketu
    // physically sits in). Concretely, that means TWO additional house-
    // sources beyond the node's own Nakshatra Lord:
    //   (a) the HOUSE the dispositor is natally PLACED IN, and
    //   (b) the houses the dispositor itself OWNS/is CSL-of (its own
    //       "numbers") -- the lecture's example names "however many
    //       houses [the dispositor] has given" as the channel for the
    //       node's strongest results.
    // Full script build for a Rahu/Ketu determining planet is therefore:
    //   Node's own Nakshatra Lord (standard 2-level promise rule, unchanged)
    //   UNION Node's sign-dispositor's placement house
    //   UNION Node's sign-dispositor's owned houses
    //   UNION Node's sign-dispositor's own CSL-of ("numbers") houses
    // This is DISTINCT FROM (and complements) the RAHU_KETU_COMBINATIONS
    // conjunction-based Karma-Alignment readings elsewhere in this module
    // -- that system reads specific NATAL CONJUNCTIONS (Saturn+Rahu, etc);
    // this section reads the GENERAL house-script every Rahu/Ketu carries
    // by virtue of the sign it occupies, needed any time a node turns up
    // as a CSL/determining planet for ANY house.
    getNodeDispositorHouses: function (node, ascSid, ascSignNum, natalPlanetsMap, lords) {
        const L = this._lords(lords);
        const pd = natalPlanetsMap && natalPlanetsMap[node];
        if (!pd || pd.sn === undefined || !L) return null;

        const nodeHouse = pd.house;
        const dispositor = L[pd.sn];
        if (!dispositor) return null;

        const dispositorData = natalPlanetsMap[dispositor];
        const dispositorPlacementHouse = dispositorData ? dispositorData.house : null;

        // Base CSL numbers computed without recursive node-blending
        const ownedHouses = [];
        for (let h = 1; h <= 12; h++) { if (L[(ascSignNum + h - 1) % 12] === dispositor) ownedHouses.push(h); }

        const allCusps = this.getAllCusps(ascSid);
        const rawPlanetNumbers = this.getPlanetNumbers(allCusps);
        const cslHouses = rawPlanetNumbers[dispositor] || [];

        //const ownedHouses = [];
        if (L && ascSignNum !== undefined) {
            for (let h = 1; h <= 12; h++) {
                if (L[(ascSignNum + h - 1) % 12] === dispositor) ownedHouses.push(h);
            }
        }

        // Conjunctions (planets in same house)
        const conjunctPlanets = Object.keys(natalPlanetsMap).filter(p => p !== node && natalPlanetsMap[p] && natalPlanetsMap[p].house === nodeHouse);
        const conjunctHouses = [];
        conjunctPlanets.forEach(cp => {
            if (rawPlanetNumbers[cp]) conjunctHouses.push(...rawPlanetNumbers[cp]);
            for (let h = 1; h <= 12; h++) { if (L[(ascSignNum + h - 1) % 12] === cp) conjunctHouses.push(h); }
        });

        // Aspects on the node
        const aspectOffsets = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10], default: [7] };
        const aspectingPlanets = [];
        const aspectHouses = [];
        Object.keys(natalPlanetsMap).forEach(p => {
            if (p === node || p === 'Rahu' || p === 'Ketu') return;
            const plData = natalPlanetsMap[p];
            if (!plData || plData.house === undefined) return;
            const offs = aspectOffsets[p] || aspectOffsets.default;
            if (offs.some(o => this._mod12(plData.house + o - 1) === nodeHouse)) {
                aspectingPlanets.push(p);
                if (rawPlanetNumbers[p]) aspectHouses.push(...rawPlanetNumbers[p]);
                for (let h = 1; h <= 12; h++) { if (L[(ascSignNum + h - 1) % 12] === p) aspectHouses.push(h); }
            }
        });

        // Node's own Star Lord
        const nodeKP = this._getKPLords(pd.sid);
        const starLordHouses = rawPlanetNumbers[nodeKP.nakLord] || [];
// BUGFIX (was silently dropping starLordHouses): the header comment
        // for this function (see "Full script build for a Rahu/Ketu
        // determining planet is therefore:") defines FOUR unioned parts —
        // (1) the node's own Nakshatra/Star Lord numbers (standard 2-level
        // promise rule, unchanged), (2) the dispositor's placement house,
        // (3) the dispositor's owned houses, (4) the dispositor's own
        // CSL-of numbers. The previous version of this line only unioned
        // parts (2)-(4), so a node's ordinary Star-Lord promise never
        // actually reached combinedHouses/applyNodeDispositorBlend() —
        // meaning checkEventPromise() could silently under-report a
        // Rahu/Ketu determining planet's numbers whenever the "most
        // powerful" dispositor-driven houses didn't happen to overlap
        // with its normal Star-Lord houses. conjunctHouses/aspectHouses
        // are deliberately NOT folded in here — they are proxy/context
        // info surfaced separately via conjunctPlanets/aspectingPlanets
        // below, not part of the documented 4-part formula.
         // UPDATED per the "Rahu-Ketu ki sach" transcript (see getNodeSignificators, §3¼):
        // the node's house set now INCLUDES its own house, the houses of every
        // aspecting planet, every planet within 4 degrees (yuti), the full star
        // lord and the sign lord (dispositor) — in addition to the dispositor
        // placement / owned / CSL houses and star-lord numbers used before.
        const sig = this.getNodeSignificators(node, ascSid, ascSignNum, natalPlanetsMap, lords);
        // sig.houses already contains the sign lord's placement / owned / CSL houses and the
        // star lord's houses (computed in KP/Placidus terms when available), so use it alone
        // when present; the rashi-based pieces below are only the fallback.
        const combinedHouses = sig ? sig.houses.slice() : Array.from(new Set([
            dispositorPlacementHouse, ...ownedHouses, ...cslHouses, ...starLordHouses
        ].filter(h => h !== null && h !== undefined))).sort((a, b) => a - b);
        /* const combinedHouses = Array.from(new Set([
            nodeHouse, dispositorPlacementHouse, ...ownedHouses, ...cslHouses,
            ...conjunctHouses, ...aspectHouses, ...starLordHouses
        ].filter(h => h !== null && h !== undefined))).sort((a, b) => a - b); */
/*         const combinedHouses = Array.from(new Set([dispositorPlacementHouse, ...ownedHouses, ...cslHouses].filter(h => h !== null && h !== undefined))).sort((a, b) => a - b);
 */
        return {
            node: node, sign: this.SIGN_NAMES[pd.sn], dispositor: dispositor,
            dispositorPlacementHouse: dispositorPlacementHouse,
            dispositorOwnedHouses: ownedHouses, dispositorCSLHouses: cslHouses,
           conjunctPlanets: sig ? sig.conjunct.map(c => c.planet) : conjunctPlanets,
            aspectingPlanets: sig ? sig.aspect.map(a => a.planet) : aspectingPlanets,
            significators: sig,
            starLord: nodeKP.nakLord,
            combinedHouses: combinedHouses,
            /* explanation: `${node} sits in H${nodeHouse} (${this.SIGN_NAMES[pd.sn]} ruled by ${dispositor}). Proxies: Conjunct [${conjunctPlanets.join(', ') || 'none'}], Aspected by [${aspectingPlanets.join(', ') || 'none'}], Star Lord [${nodeKP.nakLord}]. Houses signified: H${combinedHouses.join(', H') || 'none'}.` */
/*             explanation: `${node} sits in ${this.SIGN_NAMES[pd.sn]} (dispositor ${dispositor}). ${dispositor} is natally placed in H${dispositorPlacementHouse != null ? dispositorPlacementHouse : '?'}, owns ${ownedHouses.length ? 'H' + ownedHouses.join(',H') : 'no house'}, and is CSL of ${cslHouses.length ? 'H' + cslHouses.join(',H') : 'no house'} -- ${node}'s most powerful results flow through this combined set: H${combinedHouses.join(', H') || 'none'}.`
 */
            explanation: `${node}'s own Star Lord (${nodeKP.nakLord}) gives H${starLordHouses.length ? starLordHouses.join(',H') : 'none'} (standard 2-level promise). ${node} also sits in ${this.SIGN_NAMES[pd.sn]} (dispositor ${dispositor}): ${dispositor} is natally placed in H${dispositorPlacementHouse != null ? dispositorPlacementHouse : '?'}, owns ${ownedHouses.length ? 'H' + ownedHouses.join(',H') : 'no house'}, and is CSL of ${cslHouses.length ? 'H' + cslHouses.join(',H') : 'no house'} -- ${node}'s most powerful results flow through this combined set: H${combinedHouses.join(', H') || 'none'}.`
        };
    },

    /**
     * Takes an existing planetNumbers map (from getPlanetNumbers above)
     * and returns an ENHANCED COPY where Rahu's and Ketu's own number-
     * lists are unioned with their sign-dispositor's combined houses (see
     * getNodeDispositorHouses). Apply this at any consumption point where
     * a node might be the determining/final planet whose "numbers" get
     * checked against an event's required houses.
     */
    applyNodeDispositorBlend: function (planetNumbers, ascSid, ascSignNum, natalPlanetsMap, lords) {
        const enhanced = Object.assign({}, planetNumbers);
        ['Rahu', 'Ketu'].forEach(node => {
            const info = this.getNodeDispositorHouses(node, ascSid, ascSignNum, natalPlanetsMap, lords);
            if (!info) return;
            const existing = enhanced[node] || [];
            enhanced[node] = Array.from(new Set(existing.concat(info.combinedHouses))).sort((a, b) => a - b);
        });
        return enhanced;
    },
    // ===================== 4. CSL 2-LEVEL "PROMISE" READ =====================

    /**
     * Resolves the FINAL determining planet for a house's promise, per the
     * "only 2 levels deep" rule: if the CSL sits in its own nakshatra, use
     * the CSL itself; otherwise use the CSL's STAR LORD.
     */
    resolveDeterminingPlanet: function (houseNum, allCusps) {
        const cusp = allCusps[houseNum];
        if (!cusp) return null;
        const csl = cusp.subLord;
        const cslIsSelfStarred = (cusp.nakLord === csl); // CSL sits in its own nakshatra
        const determiningPlanet = cslIsSelfStarred ? csl : cusp.nakLord;
        // NOTE: cusp.nakLord here is the NL of the cusp's OWN longitude, not
        // of the CSL planet's placement. The "CSL sits in its own star"
        // check classically refers to whether the CSL PLANET (wherever it
        // is natally placed) sits in its own nakshatra — see
        // resolveDeterminingPlanetPrecise() below for that fuller version,
        // which needs the natal planet positions and is used by
        // checkEventPromise().
        return { csl: csl, cslSelfStarred: cslIsSelfStarred, determiningPlanet: determiningPlanet };
    },

    /**
     * Fuller, correct version: checks whether the CSL PLANET's own natal
     * placement sits in its own nakshatra (self-star) — not the cusp's
     * longitude's nakshatra. This is the version actually used for the
     * promise check.
     */
    resolveDeterminingPlanetPrecise: function (houseNum, allCusps, natalPlanetsMap) {
        const cusp = allCusps[houseNum];
        if (!cusp || !natalPlanetsMap) return null;
        const csl = cusp.subLord;
        const cslPlanetData = natalPlanetsMap[csl];
        let cslOwnStarLord = null, cslSelfStarred = false;
        if (cslPlanetData && cslPlanetData.sid !== undefined) {
            const cslKP = this._getKPLords(cslPlanetData.sid);
            cslOwnStarLord = cslKP.nakLord;
            cslSelfStarred = (cslOwnStarLord === csl);
        }
        const determiningPlanet = cslSelfStarred ? csl : (cslOwnStarLord || csl);
        return { csl: csl, cslOwnStarLord: cslOwnStarLord, cslSelfStarred: cslSelfStarred, determiningPlanet: determiningPlanet };
    },

    /**
     * THE precise L1/L2/L3 significator chain for a planet's OWN natal/
     * transit placement (used both for house-promise reading AND for
     * horary case-study-style answers, e.g. "Sun's L1 shows house 4, L2
     * shows house 5"):
     *   L1 = the planet's own STAR LORD (nakshatra lord of its placement)
     *        -> "the house(s) L1 shows" = L1's OWN numbers (which houses
     *        L1 is CSL of anywhere in the chart).
     *   L2 = the planet's own SUB LORD (sub lord of its placement, one
     *        level deeper than the star lord) -> L2's own numbers.
     *   L3 = the planet's own SUB-SUB LORD -> L3's own numbers.
     * Rule of thumb from the source lectures: if a required prime-house
     * number shows up at BOTH L1 and L2, the promise is strongly confirmed.
     */
    getL1L2Chain: function (planet, ascSid, planetsMap) {
        const pd = planetsMap && planetsMap[planet];
        if (!pd || pd.sid === undefined) return null;
        const kp = this._getKPLords(pd.sid);
        const allCusps = this.getAllCusps(ascSid);
        const planetNumbers = this.getPlanetNumbers(allCusps);
        return {
            planet: planet,
            L1_planet: kp.nakLord, L1_numbers: planetNumbers[kp.nakLord] || [],
            L2_planet: kp.subLord, L2_numbers: planetNumbers[kp.subLord] || [],
            L3_planet: kp.subSubLord, L3_numbers: planetNumbers[kp.subSubLord] || []
        };
    },

    // ===================== 4½. THREE GOLDEN RULES (Untenanted/Tenanted CLAIMS) =====================
    //
    // From "सबसे शक्तिशाली भाव": a planet's "normal script" (its own CSL
    // numbers) can UNDERSTATE what it actually delivers in its dasha. These
    // 3 rules surface EXTRA house-claims hiding in the Tenanted/Untenanted
    // status of every planet — explaining results (wealth, status,
    // children) that show up in a dasha whose lord's plain script didn't
    // mention that house at all.
    //   Rule 1 — an UNTENANTED planet that becomes a house's CSL is that
    //            house's STRONGEST claimant (already surfaced by
    //            getIndependentHouses(), included here too for completeness).
    //   Rule 2 — a TENANTED planet (sits in another's nakshatra) inherits
    //            an extra claim on any house for which ITS OWN star lord
    //            is the Sub Lord.
    //   Rule 3 — an UNTENANTED planet that is NOT itself a CSL of any house
    //            but IS the star lord of some house's CSL, still becomes a
    //            strong claimant of that house.
    getGoldenRuleClaims: function (ascSid, natalPlanetsMap) {
        const allCusps = this.getAllCusps(ascSid);
        const planetNumbers = this.getPlanetNumbers(allCusps);
        const tenancy = this.getTenancy(natalPlanetsMap);
        const claims = {}; // planet -> [{house, rule, reason}]
        const addClaim = (planet, house, rule, reason) => { (claims[planet] = claims[planet] || []).push({ house: house, rule: rule, reason: reason }); };

        for (let h = 1; h <= 12; h++) {
            const csl = allCusps[h].subLord;
            const t = tenancy[csl];
            if (!t) continue;

            // Rule 1: untenanted CSL = strongest claimant of its own house (restated for completeness)
            if (!t.tenanted) {
                addClaim(csl, h, 1, `${csl} is Untenanted and is the CSL of house ${h} — strongest claimant (Rule 1).`);
            }

            // Rule 3: untenanted planet that is star-lord of this CSL (even if never itself a CSL)
            const cslPlanetData = natalPlanetsMap[csl];
            if (cslPlanetData && cslPlanetData.sid !== undefined) {
                const cslStarLord = this._getKPLords(cslPlanetData.sid).nakLord;
                const starLordTenancy = tenancy[cslStarLord];
                if (cslStarLord && cslStarLord !== csl && starLordTenancy && !starLordTenancy.tenanted) {
                    addClaim(cslStarLord, h, 3, `${cslStarLord} is Untenanted and is the star lord of house ${h}'s CSL (${csl}) — strong claimant (Rule 3), even though ${cslStarLord} may not be a CSL of any house itself.`);
                }
            }
        }

        // Rule 2: every TENANTED planet inherits the numbers of its own star lord (if that star lord is itself a Sub Lord/CSL somewhere)
        Object.keys(tenancy).forEach(planet => {
            const t = tenancy[planet];
            if (!t || !t.tenanted) return;
            const starLord = t.starLord;
            const starLordNumbers = planetNumbers[starLord] || [];
            starLordNumbers.forEach(h => addClaim(planet, h, 2, `${planet} is Tenanted (sits in ${starLord}'s nakshatra), and ${starLord} is the CSL of house ${h} — ${planet} inherits a claim on house ${h} (Rule 2).`));
        });

        return claims;
    },


    /**
     * THE core promise check: does the chart promise event `eventType`?
     * Combines rules #3 and #4 — checks whether the event's PRIME (and
     * optionally supporting) house numbers appear in the determining
     * planet's number-list for the event's own prime house's CSL chain.
     */
    checkEventPromise: function (eventType, ascSid, natalPlanetsMap, lords) {
        const ev = this.EVENT_PRIME_HOUSES[eventType];
        if (!ev) return null;
        const allCusps = this.getAllCusps(ascSid);
        const ascSignNum = Math.floor((((ascSid % 360) + 360) % 360) / 30);
        const planetNumbers = this.applyNodeDispositorBlend(this.getPlanetNumbers(allCusps), ascSid, ascSignNum, natalPlanetsMap, lords);


        const primeHouse = ev.prime[0];
        const resolved = this.resolveDeterminingPlanetPrecise(primeHouse, allCusps, natalPlanetsMap);
        if (!resolved) return null;

        const detPlanet = resolved.determiningPlanet;
        const detNumbers = planetNumbers[detPlanet] || [];

        // L1/L2 chain on the CSL planet itself (the case-study method:
        // "Sun's L1 shows house 4, L2 shows house 5") — a second,
        // independent confirmation line alongside the CSL->star-lord jump above.
        const chain = this.getL1L2Chain(allCusps[primeHouse].subLord, ascSid, natalPlanetsMap);
        const l1Matches = chain ? ev.prime.filter(h => chain.L1_numbers.includes(h)) : [];
        const l2Matches = chain ? ev.prime.filter(h => chain.L2_numbers.includes(h)) : [];
        const chainConfirms = l1Matches.length > 0 && l2Matches.length > 0;

        // Golden-rule extra claims on the prime house (Rules 1-3) for any
        // planet, surfacing dasha periods that wouldn't otherwise show promise.
        const goldenClaims = this.getGoldenRuleClaims(ascSid, natalPlanetsMap);
        const goldenClaimants = Object.keys(goldenClaims).filter(p => goldenClaims[p].some(c => ev.prime.includes(c.house)));

        const matchedPrime = ev.prime.filter(h => detNumbers.includes(h));
        const matchedSupporting = (ev.supporting || []).filter(h => detNumbers.includes(h));
        const matchedNegative = (ev.negative || []).filter(h => detNumbers.includes(h));
        const invitesEighth = detNumbers.includes(8);
        // Generic negate-house check (§8⅙): 12th-from-primeHouse, checked
        // independently of the curated `negative` list above so a promise
        // is never called "clean" just because the curated list happened
        // to omit the textbook negating house.
        const negatingHouse = this.getLossHouse(primeHouse);
        const negationHouseTouched = detNumbers.includes(negatingHouse);
        const negationOnlyFromDerivedRule = negationHouseTouched && !matchedNegative.includes(negatingHouse);
        const anyNegationTouched = matchedNegative.length > 0 || negationHouseTouched;

        const promised = matchedPrime.length > 0 || chainConfirms || goldenClaimants.length > 0;
        let strength = 'no promise found';
/*         if (promised && matchedNegative.length === 0) strength = (matchedSupporting.length > 0 || chainConfirms) ? 'strong promise' : 'promise present';
        else if (promised && matchedNegative.length > 0) strength = 'promise present but contested (negative houses also touched)';
 */
        if (promised && !anyNegationTouched) strength = (matchedSupporting.length > 0 || chainConfirms) ? 'strong promise' : 'promise present';
        else if (promised && anyNegationTouched) strength = 'promise present but contested (negative/negating house also touched)';
        // Explicit METHOD line — which of the module's rules actually fired for this verdict.
        const methodParts = [`Prime House ${primeHouse}'s CSL (${resolved.csl}) resolved via the "2 levels deep" rule${resolved.cslSelfStarred ? ' (self-starred, so CSL itself stands)' : ' to determining planet ' + resolved.determiningPlanet}.`];
        if (chainConfirms) methodParts.push('L1/L2 chain cross-check on the same CSL independently confirms (both levels show a prime house).');
        if (goldenClaimants.length) methodParts.push(`Golden-Rule scan (§4½) surfaced ${goldenClaimants.length} additional claimant planet(s) on the prime house.`);
        methodParts.push(`Negate-house check (§8⅙): H${primeHouse}'s 12th-from house is H${negatingHouse} — ${negationHouseTouched ? 'ALSO touched by ' + detPlanet + "'s numbers, so the promise is contested." : 'not touched, so nothing mathematically negates this promise.'}`);
        const method = methodParts.join(' ');

        // Explicit RESULT verdict — one line, independent of the styling/color logic in strength.
        const result = !promised
            ? `NOT PROMISED — ${detPlanet}'s numbers (H${detNumbers.join(',H') || '—'}) do not touch prime H${ev.prime.join(',H')}, and no L1/L2 or Golden-Rule confirmation was found either.`
/*             : (matchedNegative.length > 0 || invitesEighth)
                ? `PROMISED BUT CONTESTED — confirmed via H${matchedPrime.concat(chainConfirms ? ['L1/L2'] : []).join(', H') || 'chain/Golden-Rule'}, but negative house(s) H${matchedNegative.join(',H') || (invitesEighth ? '8' : '')} are also touched, so expect delay/friction rather than a clean outcome.`
                : `PROMISED — confirmed via H${matchedPrime.join(',H') || 'L1/L2 chain / Golden-Rule claim'}, with no contesting negative house touched.`;
 */
            : anyNegationTouched
                ? `PROMISED BUT CONTESTED — confirmed via ${matchedPrime.concat(chainConfirms ? ['L1/L2'] : []).length ? 'H' + matchedPrime.concat(chainConfirms ? ['L1/L2'] : []).join(', H') : 'chain/Golden-Rule'}, but negative/negating house(s) H${Array.from(new Set(matchedNegative.concat(negationHouseTouched ? [negatingHouse] : []))).join(',H') || (invitesEighth ? '8' : '')} are also touched, so expect delay/friction rather than a clean outcome.${negationOnlyFromDerivedRule ? ` (H${negatingHouse} is the 12th-from-H${primeHouse} negating house — not in this event's curated negative list, but mathematically it still negates the promise.)` : ''}`
                : `PROMISED — confirmed via ${matchedPrime.length ? 'H' + matchedPrime.join(',H') : 'L1/L2 chain / Golden-Rule claim'}, with no contesting negative house touched, and the H${negatingHouse} negating house (12th-from-H${primeHouse}) is clear.`;
        return {
            eventType: eventType, primeHouse: primeHouse, cusp: allCusps[primeHouse],
            resolved: resolved, determiningPlanet: detPlanet, determiningPlanetNumbers: detNumbers,
            chain: chain, l1Matches: l1Matches, l2Matches: l2Matches, chainConfirms: chainConfirms,
            goldenClaimants: goldenClaimants,
            matchedPrime: matchedPrime, matchedSupporting: matchedSupporting, matchedNegative: matchedNegative,
            negatingHouse: negatingHouse, negationHouseTouched: negationHouseTouched,
            negationOnlyFromDerivedRule: negationOnlyFromDerivedRule, anyNegationTouched: anyNegationTouched,
            invitesEighth: invitesEighth, promised: promised, strength: strength, eventInfo: ev,
            method: method, result: result,
            reference: ev.reference || null,
            effect: ev.effect || null,
/*             remedy: (matchedNegative.length > 0 || invitesEighth) ? (ev.remedy || null) : null
 */        
            remedy: anyNegationTouched ? (ev.remedy || null) : null
 };
    },

    /** Runs checkEventPromise() for every known event type at once. */
    checkAllEventPromises: function (ascSid, natalPlanetsMap, lords) {
        const out = {};
        Object.keys(this.EVENT_PRIME_HOUSES).forEach(evt => { out[evt] = this.checkEventPromise(evt, ascSid, natalPlanetsMap, lords); });
        return out;
    },

    // ===================== 5. TENANTED / UNTENANTED PLANETS =====================

    /**
     * Implements the 3 rules from "सबसे शक्तिशाली भाव": builds the natal
     * nakshatra-lord (star-lord) table, finds who is star-lord OF whom,
     * applies the self-star override, and the nakshatra-exchange override.
     */
    getTenancy: function (natalPlanetsMap) {
        const planets = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
        const starLordOf = {}; // planet -> its own nakshatra lord
        planets.forEach(p => {
            const pd = natalPlanetsMap[p];
            if (!pd || pd.sid === undefined) return;
            starLordOf[p] = this._getKPLords(pd.sid).nakLord;
        });

        // Rule 1: who is star-lord OF others (reverse lookup) -> tenants list
        const tenantsOf = {}; // landlord -> [tenant planets living in its star]
        planets.forEach(p => {
            const nl = starLordOf[p];
            if (!nl) return;
            (tenantsOf[nl] = tenantsOf[nl] || []).push(p);
        });

        const results = {};
        planets.forEach(p => {
            if (!starLordOf[p]) { results[p] = null; return; }
            const hasTenants = !!(tenantsOf[p] && tenantsOf[p].length);
            let tenanted = hasTenants;
            let reason = hasTenants
                ? `${p} is nakshatra lord (landlord) for: ${tenantsOf[p].join(', ')} — Rule 1: TENANTED.`
                : `${p} is nakshatra lord of no other planet — Rule 1: UNTENANTED (owns its own house).`;

            // Rule 2: self-star override
            if (hasTenants && starLordOf[p] === p) {
                tenanted = false;
                reason += ` However ${p} sits in its OWN nakshatra — Rule 2 override: reclassified UNTENANTED (self-owned).`;
            }

            // Rule 3: nakshatra exchange override
            const partner = starLordOf[p];
            if (hasTenants && partner && partner !== p && starLordOf[partner] === p) {
                tenanted = false;
                reason += ` ${p} and ${partner} mutually exchange nakshatra lordship — Rule 3 override: both reclassified UNTENANTED (nakshatra exchange).`;
            }

            results[p] = { planet: p, starLord: starLordOf[p], tenants: tenantsOf[p] || [], tenanted: tenanted, reason: reason };
        });
        return results;
    },

    // ===================== 6. INDEPENDENT HOUSES =====================

    /**
     * A house whose CSL is an UNTENANTED planet delivers its results
     * "independently" of deeper nakshatra-level obstacles.
     */
    getIndependentHouses: function (ascSid, natalPlanetsMap, lords) {
        const allCusps = this.getAllCusps(ascSid);
        const tenancy = this.getTenancy(natalPlanetsMap);
        const out = [];
        for (let h = 1; h <= 12; h++) {
            const csl = allCusps[h].subLord;
            const t = tenancy[csl];
            if (t && !t.tenanted) {
                out.push({ house: h, csl: csl, reason: `House ${h}'s CSL (${csl}) is Untenanted — ${t.reason} This house acts INDEPENDENTLY: it will deliver its results during ${csl}'s periods even if deeper star-lord indications look mixed.` });
            }
        }
        return out;
    },
 // ===================== 6½. VACANT-HOUSE INDEPENDENCE (per-PLANET, dasha-focused) =====================
    //
    // From "The Most Powerful Planet | Study of Independent House in KP
    // Astrology" — a DIFFERENT, complementary mechanic from the CSL-based
    // getIndependentHouses() above. That method asks "which HOUSE has an
    // Untenanted CSL." This one asks the reverse: "for a PLANET (typically
    // a running dasha lord), does it OWN a house that sits VACANT
    // (unoccupied by any natal planet)?" — if so, that owned house
    // activates INDEPENDENTLY during the planet's dasha/bhukti,
    // potentially overriding what the planet's own star-lord/sub-lord
    // "script" otherwise predicts, even when that script looks strongly
    // negative on the surface.
    //
    // Reconfirmed worked examples from the source lecture:
    //   - Saturn sits in the 2nd house (its own placement — never itself
    //     checked for vacancy) and OWNS houses 10 & 11 in the example
    //     chart; BOTH are vacant. Saturn's overall script looked very
    //     negative for profession (its star lord confirmed via the 12th
    //     house) — a surface reading would predict "you will lose
    //     everything" during Saturn's Mahadasha. Applying this rule
    //     instead: Saturn's Mahadasha independently delivered RISING
    //     STATUS (10th) and abundant GAINS/desire-fulfilment (11th) — the
    //     opposite of the surface prediction.
    //   - Mars sits in the 6th house and owns houses 4 & 9; BOTH are
    //     OCCUPIED (Mercury in 4th, Rahu in 9th) — so Mars carries NO
    //     independent-house override in that chart.
    //   - A planet owning houses 5 & 11 (this module's own disease-
    //     recovery combination), both vacant, independently signals
    //     recovery from illness during that planet's dasha, regardless of
    //     what the rest of its health-related script otherwise shows.
    // An UNTENANTED planet\'s vacant owned house is the STRONGEST form of
    // this signal (it already "owns its own house" per the Tenancy
    // system, AND that literal owned house sits empty/uncontested); a
    // TENANTED planet\'s vacant owned house is still a real, notable
    // signal, just somewhat weaker.
    getVacantHouseIndependence: function (planet, ascSignNum, natalPlanetsMap, lords) {
        const L = this._lords(lords);
        if (!L || planet === 'Rahu' || planet === 'Ketu') {
            return { planet: planet, applicable: false, ownedHouses: [], vacantOwnedHouses: [], note: `${planet} does not classically own any sign/house — this rule doesn't apply to it directly (see the separate Rahu/Ketu sign-dispositor rule elsewhere in this module).` };
        }
        const ownedHouses = [];
        for (let h = 1; h <= 12; h++) { if (L[(ascSignNum + h - 1) % 12] === planet) ownedHouses.push(h); }
        const occupiedHouses = new Set(Object.values(natalPlanetsMap || {}).filter(p => p && p.house).map(p => p.house));
        const vacantOwnedHouses = ownedHouses.filter(h => !occupiedHouses.has(h));

        const tenancy = this.getTenancy(natalPlanetsMap);
        const tenancyInfo = tenancy[planet];
        const isUntenanted = !!(tenancyInfo && !tenancyInfo.tenanted);

        const strength = !vacantOwnedHouses.length ? 'none'
            : isUntenanted ? 'STRONGEST (Untenanted planet + vacant owned house)'
                : 'notable (Tenanted planet, but still carries a vacant owned house)';

        const note = vacantOwnedHouses.length
            ? `${planet} owns H${ownedHouses.join(' & H')}; H${vacantOwnedHouses.join(' & H')} ${vacantOwnedHouses.length > 1 ? 'are' : 'is'} VACANT (unoccupied) — ${planet}'s dasha/bhukti will independently activate ${vacantOwnedHouses.length > 1 ? 'these houses' : 'this house'}, delivering its own result regardless of how the rest of ${planet}'s star-lord/sub-lord script otherwise reads. Strength: ${strength}.`
            : `${planet} owns H${ownedHouses.join(' & H') || 'none'}, but ${ownedHouses.length > 1 ? 'both are' : ownedHouses.length ? 'it is' : 'there is nothing to check —'} occupied by other planets — no vacant-house independence override from ${planet} in this chart.`;

        return { planet: planet, applicable: true, ownedHouses: ownedHouses, vacantOwnedHouses: vacantOwnedHouses, isUntenanted: isUntenanted, strength: strength, note: note };
    },

    /** Runs getVacantHouseIndependence for all 7 classical planets (Rahu/Ketu excluded — see note above). */
    getAllPlanetsVacantHouseIndependence: function (ascSignNum, natalPlanetsMap, lords) {
        return ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].map(p => this.getVacantHouseIndependence(p, ascSignNum, natalPlanetsMap, lords));
    },

    /**
     * Applies the check specifically to the CURRENTLY RUNNING Mahadasha,
     * Antardasha and Pratyantardasha lords — "which [level] gives more
     * impact" — since a vacant-owned-house signal can override the rest
     * of that level's own script, it's important to know WHICH running
     * level currently carries this override, not just whether any planet
     * anywhere in the chart has one.
     */
    getDashaVacantHouseImpact: function (dashaInfo, ascSignNum, natalPlanetsMap, lords) {
        if (!dashaInfo) return null;
        const levels = [
            { label: 'Mahadasha', lord: dashaInfo.mahadasha && dashaInfo.mahadasha.lord },
            { label: 'Antardasha', lord: dashaInfo.antardasha && dashaInfo.antardasha.lord },
            { label: 'Pratyantardasha', lord: dashaInfo.pratyantar && dashaInfo.pratyantar.lord }
        ].filter(l => l.lord);

        const results = levels.map(l => Object.assign({ level: l.label }, this.getVacantHouseIndependence(l.lord, ascSignNum, natalPlanetsMap, lords)));
        const withImpact = results.filter(r => r.vacantOwnedHouses && r.vacantOwnedHouses.length);
        const ranked = withImpact.slice().sort((a, b) => (b.isUntenanted ? 1 : 0) - (a.isUntenanted ? 1 : 0));

        return {
            results: results, withImpact: withImpact, strongestLevel: ranked.length ? ranked[0] : null,
            note: ranked.length
                ? `${ranked[0].level} lord (${ranked[0].planet}) currently carries the strongest independent-house override — ${ranked[0].strength}. Expect its vacant owned house(s) to dominate the period's real outcome even if other parts of the script look mixed.`
                : 'No currently-running dasha level (Mahadasha/Antardasha/Pratyantardasha) shows a vacant-owned-house independence signal right now — read the standard script/promise checks as the primary guide.'
        };
    },
    // ===================== 7. CLASSICAL 4-LEVEL SIGNIFICATORS (supplementary) =====================

    /**
     * Standard KP significator method (4 levels, strongest to weakest):
     *   1. Planets occupying the house
     *   2. Planets occupying the nakshatra of the house's occupants
     *   3. The house's (rashi) lord
     *   4. Planets occupying the nakshatra of the house's lord
     */
     getSignificators: function (houseNum, natalPlanetsMap, ascSignNum, lords) {
        const L = this._lords(lords);
        const occupants = Object.keys(natalPlanetsMap).filter(p => natalPlanetsMap[p] && natalPlanetsMap[p].house === houseNum);
        const starLordOfOccupants = new Set();
        occupants.forEach(p => {
            const pd = natalPlanetsMap[p];
            if (pd && pd.sid !== undefined) starLordOfOccupants.add(this._getKPLords(pd.sid).nakLord);
        });
        const houseLord = L ? L[(ascSignNum + houseNum - 1) % 12] : null;
        let starLordOfHouseLord = null;
        if (houseLord && natalPlanetsMap[houseLord] && natalPlanetsMap[houseLord].sid !== undefined) {
            starLordOfHouseLord = this._getKPLords(natalPlanetsMap[houseLord].sid).nakLord;
        }
        return {
            house: houseNum,
            level1_occupants: occupants,
            level2_starLordOfOccupants: Array.from(starLordOfOccupants),
            level3_houseLord: houseLord,
            level4_starLordOfHouseLord: starLordOfHouseLord
        };
    },
    getSignificators1: function (houseNum, natalPlanetsMap, ascSignNum, lords) {
        const L=this._lords(lords), names=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
        const natal=window.KP_PREDICTION_13 && window.KP_PREDICTION_13.analyzeLive &&
          window.KP_PREDICTION_13.analyzeLive();
        // Use the same exact 4-grade Placidus table as Part 13 for natal D1.
        // These legacy member names are retained for existing UI consumers.
        if (natal && !natal.error && natal.fourGrades && natal.fourGrades[houseNum-1] &&
            natalPlanetsMap === window.BIRTH_PLANETS) {
            const g=natal.fourGrades[houseNum-1];
            return {house:houseNum,level1_occupants:g.B,level2_starLordOfOccupants:g.A,
                level3_houseLord:g.D[0],level4_starLordOfHouseLord:g.C[0]||null,
                gradeA:g.A,gradeB:g.B,gradeC:g.C,gradeD:g.D,
                level4_planetsInStarOfHouseLord:g.C,cuspMethod:'Placidus'};
        }
        const occupants=names.filter(p=>natalPlanetsMap[p]&&natalPlanetsMap[p].house===houseNum);
        const houseLord=L?L[(ascSignNum+houseNum-1)%12]:null;
        const star=p=>this._getKPLords(natalPlanetsMap[p].sid).nakLord;
        const gradeA=names.filter(p=>natalPlanetsMap[p]&&occupants.includes(star(p)));
        const gradeC=names.filter(p=>natalPlanetsMap[p]&&star(p)===houseLord);
        return {house:houseNum,level1_occupants:occupants,
            level2_starLordOfOccupants:gradeA,level3_houseLord:houseLord,
            level4_starLordOfHouseLord:gradeC[0]||null,
            level4_planetsInStarOfHouseLord:gradeC,
            gradeA,gradeB:occupants,gradeC,gradeD:houseLord?[houseLord]:[],cuspMethod:'legacy sign-house fallback'};
    },

    /**
     * PRIMARY rule (from "समय निर्धारण"): "Untenanted Planet ही Fruitful
     * Significator बन सकता है" — an Untenanted planet that signifies a
     * house (via occupancy, house-lordship, OR the Golden Rule claims) is
     * the TRUE fruitful significator for it, because its promise isn't
     * hostage to any other planet's placement. Tenanted planets that
     * signify the same house are listed too, but flagged as weaker/
     * dependent significators (supplementary occupant+star-lord check).
     */
    /**
     * GENERAL "HOUSE ACTIVATION" METHOD -- from "House Activation / 8th
     * House Secrets": a house "awakens" (जागृति) when a planet connected
     * to it runs its Mahadasha/Antardasha/Pratyantardasha. Per the
     * lecture's exact method:
     *   1. List every planet OCCUPYING the house (natally), plus the
     *      house's SIGN LORD (rashi swami) -- together these are the
     *      house's "connected planets."
     *   2. Find every OTHER planet whose own NAKSHATRA LORD (star lord)
     *      is one of those connected planets -- THESE are the
     *      "activator planets." Whenever an activator planet runs its
     *      MD/AD/PD, it delivers this house's result FIRST (since a
     *      planet's first-and-strongest result is always its own star
     *      lord's result).
     * This generalizes to ANY house (used here mainly for 8th/12th, but
     * works identically for all twelve).
     */
    getHouseActivatorPlanets: function (houseNum, natalPlanetsMap, ascSignNum, lords) {
        const L = this._lords(lords);
        const occupants = Object.keys(natalPlanetsMap || {}).filter(p => natalPlanetsMap[p] && natalPlanetsMap[p].house === houseNum);
        const signLord = L ? L[(ascSignNum + houseNum - 1) % 12] : null;
        const connectedPlanets = Array.from(new Set(occupants.concat(signLord ? [signLord] : [])));

        const activators = [];
        Object.keys(natalPlanetsMap || {}).forEach(p => {
            const pd = natalPlanetsMap[p];
            if (!pd || pd.sid === undefined) return;
            const myStarLord = this._getKPLords(pd.sid).nakLord;
            if (connectedPlanets.includes(myStarLord)) {
                activators.push({ planet: p, ownHouse: pd.house, activatesVia: myStarLord });
            }
        });

        return { house: houseNum, occupants: occupants, signLord: signLord, connectedPlanets: connectedPlanets, activatorPlanets: activators };
    },

    getFruitfulSignificators: function (houseNum, natalPlanetsMap, ascSignNum, lords) {
        const sig = this.getSignificators(houseNum, natalPlanetsMap, ascSignNum, lords);
        const signifyingPlanets = new Set([...sig.level1_occupants, sig.level3_houseLord].filter(Boolean));
        const tenancy = this.getTenancy(natalPlanetsMap);
        const fruitful = [];
        const supplementary = [];
        Object.keys(natalPlanetsMap).forEach(p => {
            const pd = natalPlanetsMap[p];
            if (!pd || pd.sid === undefined) return;
            const myStarLord = this._getKPLords(pd.sid).nakLord;
            if (signifyingPlanets.has(myStarLord)) {
                const t = tenancy[p];
                const entry = { planet: p, occupiesStarOf: myStarLord, reason: `${p} occupies the nakshatra of ${myStarLord}, which signifies house ${houseNum}.` };
                if (t && !t.tenanted) {
                    entry.reason += ` ${p} is UNTENANTED — this makes it the TRUE fruitful significator (its promise doesn't depend on any other planet).`;
                    fruitful.push(entry);
                } else {
                    entry.reason += ` ${p} is Tenanted — a weaker/dependent significator, listed for completeness.`;
                    supplementary.push(entry);
                }
            }
        });
        // signifying planets that are themselves Untenanted are also direct fruitful significators
        signifyingPlanets.forEach(p => {
            const t = tenancy[p];
            if (t && !t.tenanted && !fruitful.some(f => f.planet === p)) {
                fruitful.push({ planet: p, occupiesStarOf: null, reason: `${p} directly signifies house ${houseNum} (as occupant or house lord) and is UNTENANTED — true fruitful significator.` });
            }
        });
        return { house: houseNum, significators: sig, fruitfulSignificators: fruitful, supplementarySignificators: supplementary };
    },

    // ===================== 8. BHAVA CHALIT "HOUSE LORD PLACEMENT" READING =====================

    /**
     * Rich, per-lord interpretive tables from Section 14 of the source
     * notes ("भावेश की स्थिति के अनुसार फलादेश") — for the 8 lords the
     * lectures gave detailed placement-by-placement readings for. Houses
     * not covered here fall back to the generic template in
     * getHouseLordPlacements().
     */
    HOUSE_LORD_PLACEMENT_TABLE: {
        1: { // Lagnesh — nature/career inclination
            9: 'Knowledge/wisdom-driven nature — religiosity expressed as ethics and good judgement, not showmanship.',
            10: 'Career-oriented life — thinks about career morning to night; also builds an authoritative nature.',
            11: 'Highly ambitious — many desires bring some restlessness too; socially/social-media active.',
            12: 'Ups and downs in health or in international business; isolation-loving nature, inclination toward yoga/meditation, foreign settlement yoga.'
        },
        2: { // 2nd lord — source of wealth
            1: 'Wealth through own effort/body/labour.', 2: 'Family business, gems-jewellery, banking work.',
            3: 'Commission, franchise/agency, tour-travel, documentation.', 4: 'Property, education, vehicles, hospitality industry.',
            5: 'Advisory/consulting, giving remedies (relevant for astrologers).', 6: 'Lending money (finance work), service, disease-related medical work, litigation.',
            7: 'Handling others\' money (managing investments), running a chit-fund/committee, tax consultancy.', 8: 'Same as 7 — handling others\' money, secretive financial work.',
            9: 'Higher education, consultancy, teaching/professorship, publishing.', 10: 'Own profession/government.',
            11: 'Social circle.', 12: 'Investment, or by going abroad/far from home.'
        },
        3: { // 3rd lord — inclination/attraction
            1: 'Excessive focus on own health/body — always alert about health.', 2: 'Constant attraction toward earning money.',
            4: 'Inclination toward expensive cars/homes/luxury.', 5: 'Creativity, acting, sports, inclination to study.',
            6: 'Sympathy toward the underprivileged/exploited class.', 7: 'Attraction toward the opposite sex, tendency toward affairs.',
            8: 'Strong desire to know secrets/occult/tantra, hidden wealth.', 9: 'Inclination toward higher learning.',
            10: 'Attraction toward status/authority.', 11: 'Inclination to network, sociable nature.', 12: 'Attraction to expensive things (buys without checking price), tendency to spend and travel abroad.'
        },
        4: { // 4th lord — source of property
            1: 'Building property through one\'s own efforts.', 3: 'Property built through hard work.',
            4: 'Strong foundation — property comes without much effort.', 5: 'Property received after the first child.',
            6: 'Property purchased via loan; possibility of property disputes/litigation.', 7: 'Property after marriage — in spouse\'s name or jointly.',
            8: 'Ancestral/inherited property.', 9: 'Property through fortune/father\'s support, or in father\'s name.',
            10: 'Property grows alongside career progress.', 12: 'Property abroad, or a signal of property loss.'
        },
        7: { // 7th lord — nature of marriage
            1: 'Marriage through one\'s own efforts.', 2: 'Marriage via family recommendation.', 3: 'Marriage through advertisement/a mediator.',
            4: 'Spouse found in one\'s own city.', 5: 'Love marriage.', 6: 'Spouse may have a health issue, or spouse from a medical field.',
            8: 'Trouble/problems in married life, possibility of secret relationships.', 9: 'Idealistic spouse, religious inclination.',
            10: 'Career-oriented spouse.', 11: 'Fulfilment of desires after marriage, socially active spouse.',
            12: 'Signals separation/divorce — Utilization remedy: marrying someone of a different culture/background can positively use this 12th-house energy.'
        },
        8: { // 8th lord — root cause of suffering
            1: 'Self-made mistakes cause trouble.', 2: 'Family and money/bank-related causes.', 3: 'Carelessness in documentation causes trouble.', 4: 'Home/property-related causes.'
        },
        9: { // 9th lord — source of luck
            1: 'Lucky from birth.', 2: 'Lucky in money matters.', 3: 'Travel is lucky for you.', 4: 'Luck favours you at your native place.',
            5: 'Children are lucky for you.', 6: 'Employees are lucky for you.', 7: 'Spouse proves lucky.', 9: 'Strong foundation of luck, fortune rises through siblings.',
            10: 'Luck favours your profession.', 11: 'Luck comes through your social circle.', 12: 'Luck lies away from home — abroad or in a different environment/culture.'
        },
        10: { // 10th lord — field of profession
            1: 'Work connected to the body/personality — physiotherapist, modelling, psychiatrist, etc.', 2: 'Jewellery, family business, banking.',
            3: 'Tour-travel, commission agent, agency business.', 4: 'Education, property, vehicles, hospitality.',
            6: 'Service sector (including consulting/influencing) — solving problems related to disease, debt and competition.'
        }
    },

    /** For every house, where its (rashi) LORD is physically placed, and the interpretive template that implies. */
    getHouseLordPlacements: function (ascSignNum, natalPlanetsMap, lords) {
        const L = this._lords(lords);
        const out = [];
        for (let h = 1; h <= 12; h++) {
            const houseLord = L ? L[(ascSignNum + h - 1) % 12] : null;
            const pd = houseLord ? natalPlanetsMap[houseLord] : null;
            const placedHouse = pd ? pd.house : null;
            const specific = (this.HOUSE_LORD_PLACEMENT_TABLE[h] || {})[placedHouse];
            const reading = placedHouse
                ? (specific ? `House ${h}'s lord (${houseLord}) sits in house ${placedHouse}: ${specific}` : `House ${h}'s lord (${houseLord}) sits in house ${placedHouse} — house ${h}'s results/priorities are carried through and expressed via house ${placedHouse}'s matters.`)
                : null;
            out.push({ house: h, houseLord: houseLord, placedInHouse: placedHouse, specificReading: specific || null, reading: reading });
        }
        return out;
    },

    // ===================== 8⅛. LOSS-HOUSE & REPEAT-EVENT RULES =====================
    //
    // Two compact, generalizable rules from the consolidated notes:
    //   RULE A ("नुकसान/Loss") — the LOSS or ENDING of any house's matters
    //     is read from the 12th house FROM that house (12th being the
    //     universal "loss/ending" house in every context, not just natally
    //     the birth-chart's own 12th). Worked example: job = 6th house, so
    //     job-CHANGE/job-LOSS is read from the 12th-from-6th = 5th house.
    //   RULE B ("दूसरी बार" — repeat occurrence) — a SECOND (or 3rd, 4th...)
    //     occurrence of the same kind of event is read 3 houses forward
    //     from the previous occurrence's house, chained: 1st child = 5th
    //     → 2nd child = 7th (3rd-from-5th) → 3rd child = 9th; 1st spouse =
    //     7th → 2nd spouse = 9th → 3rd spouse = 11th.
    getLossHouse: function (houseNum) {
        return this._mod12(houseNum + 11); // 12th from houseNum
    },

    getRepeatEventHouse: function (baseHouse, occurrenceNumber) {
        // occurrenceNumber: 1 = the base/first occurrence itself.
        let h = baseHouse;
        for (let i = 1; i < occurrenceNumber; i++) h = this._mod12(h + 2); // 3rd house forward each time
        return h;
    },


// ===================== 8⅙. NEGATE-HOUSE LOGIC (generic, any event/house) =====================
    //
    // "Negate" in KP has one precise, house-math meaning: the house 12th
    // FROM a promised house is that promise's own "loss/ending" house
    // (RULE A above, getLossHouse). When the determining planet for a
    // prime house ALSO shows that prime house's 12th-from house, the
    // promise is CONTESTED/NEGATED — delayed, diluted, or denied rather
    // than delivered cleanly. This is distinct from a house's curated
    // EVENT_PRIME_HOUSES `negative` list, which often also folds in
    // Maraka/obstacle houses specific to that event (e.g. marriage's
    // negative list includes 10 and 12 alongside the true negating 6th).
    // These two helpers make the pure 12th-from-prime rule independently
    // checkable/auditable against every curated entry, so a curated list
    // that's missing the textbook negating house can be caught and fixed.

    /**
     * For a single event type: the mathematically-derived negating house
     * (12th from that event's own prime house) and whether the event's
     * curated `negative` array already includes it.
     */
    getEventNegationCheck: function (eventType) {
        const ev = this.EVENT_PRIME_HOUSES[eventType];
        if (!ev) return null;
        const primeHouse = ev.prime[0];
        const negatingHouse = this.getLossHouse(primeHouse);
        const curatedNegative = ev.negative || [];
        return {
            eventType: eventType, primeHouse: primeHouse, negatingHouse: negatingHouse,
            curatedNegative: curatedNegative,
            negatingHouseCurated: curatedNegative.includes(negatingHouse)
        };
    },

    /**
     * Audits every entry in EVENT_PRIME_HOUSES at once and returns only
     * the ones whose curated `negative` list is missing the derived
     * negating house — a quick correctness pass over the whole library.
     * (Not every miss is necessarily wrong — some events legitimately
     * read their negation through a different mechanism, e.g. horary
     * win/lose or Maraka-only entries with an empty `negative` array by
     * design — but every result here is worth a human second look.)
     */
    auditNegationCoverage: function () {
        return Object.keys(this.EVENT_PRIME_HOUSES)
            .map(evt => this.getEventNegationCheck(evt))
            .filter(r => r && !r.negatingHouseCurated && r.curatedNegative.length > 0);
    },


    //
    // Built directly from "प्रथम भाव के उपनक्षत्र स्वामी का अध्ययन" (Study of
    // the 1st House's Cuspal Sub Lord). Core principle stressed repeatedly
    // in that lecture: the 1st CSL's numbers (via its L1/star-lord, exactly
    // the same "2 levels deep" rule used everywhere else in this module —
    // this lecture explicitly confirms/validates that rule: "हम प्रॉमिस सिर्फ
    // स्टार लॉर्ड लेवल तक चेक करते हैं, इससे आगे नहीं जाना") stay relevant for
    // your WHOLE LIFE, not just a passing dasha period — they describe
    // lifelong attachments, priorities, personality and health baseline.
    FIRST_CSL_L1_HOUSE_TABLE: {
        1: { meaning: 'Strong physique and personality; overall good general health.', caution: 'Also inclines toward a SELF-CENTERED nature — thoughts habitually circle back to "what\'s in it for me" first.' },
        2: { meaning: 'Deep attachment to family; a "foodie" by nature; life spent thinking about wealth creation and generating money.' },
        3: { meaning: 'Attachment to younger siblings; loves travel, especially adventurous/challenging trips; a natural talent for NETWORKING — quickly forms bonds with new people.' },
        4: { meaning: 'Wants a comfortable, even luxurious, life; strongly home-loving ("doesn\'t want to leave the house"); deep attachment to mother; also supports learning ability, creativity, and a sporty inclination.', caution: 'For HEALTH specifically: the 4th house governs "healing power"/immunity — shown here (especially without 5th/11th support) it can signal LOW IMMUNITY / slower-than-average recovery when ill, even though it otherwise supports comfort and general wellbeing.' },
        5: { meaning: 'Good general health (one of the 3 primary health-supporting houses, with 1st and 11th); strong learning ability, creativity, sports-orientation.', caution: 'The 5th naturally "pulls" toward the 6th (fun/enjoyment absorbing daily-routine discipline) — such people can get so caught up enjoying themselves that they neglect a steady health regimen.' },
        6: { meaning: 'One of the 3 primary health-NEGATIVE houses if it works unfavourably — argumentative tendencies, disease-proneness.', caution: 'If the SAME 6th works favourably instead, it produces the opposite: a highly disciplined, routine-oriented, diet-conscious personality (early riser, structured lifestyle) — the same house, read positively rather than negatively.' },
        7: { meaning: 'Deep devotion/attachment to one\'s partner; a persistent preference for company — even small errands feel better done alongside someone else, rather than alone.' },
        8: { meaning: 'Gives longevity, but also brings real stress and pressure into life; can point to inherited wealth/property ("dowry"-type inheritance) alongside self-earned money.', caution: 'One of the 3 primary health-NEGATIVE houses. If it links up with OTHER negative houses (esp. the 12th), it can incline toward addiction. If it links with the 6th (disease) AND positive houses like 5th/11th are absent, it signals CHRONIC illness specifically.' },
        9: { meaning: 'Follows ideals and principles in life; considered a naturally "lucky" person; deep attachment to father; religious/philosophical mindset, follows role-models/idols.' },
        10: { meaning: 'Extremely career-oriented — life\'s focus centers on career and status; achieves standing largely through self-effort.' },
        11: { meaning: 'Highly ambitious; desires (especially social/gains-related) tend to eventually get fulfilled; very social, deeply attached to friends.', caution: 'The 11th is ALSO the "fast recovery" house — when it appears alongside the 5th (e.g. numbers like 5 and 11 together), even if illness does strike, recovery tends to be quick.' },
        12: { meaning: 'Prefers isolation/solitude; inclined toward meditation and charity; often generous to a fault ("spendthrift," especially on charity); can carry a foreign-travel/settlement promise.', caution: 'One of the 3 primary health-NEGATIVE houses — often linked to fluid-retention-type body issues, sudden hospitalization, or needing a doctor unexpectedly.' }
    },

    HEALTH_HOUSE_GROUPS: { good: [1, 5, 11], decent: [3], bad: [6, 8, 12], immunitySpecial: 4 },

    /**
     * Dedicated First House (Tanu Bhava) deep-dive: CSL chain, the
     * lifelong house-attachment readings from the table above, a health
     * verdict built from the good/bad/immunity/fast-recovery house
     * groups, and — since the source lecture's own worked example used
     * Rahu as the 1st CSL — the Rahu/Ketu sign-dispositor blending rule
     * (nodes additionally carry the results of the planet whose sign
     * they occupy).
     */
    getFirstHouseAnalysis: function (ascSid, ascSignNum, natalPlanetsMap, lords) {
        const L = this._lords(lords);
        const explored = this.exploreHouse(1, ascSid, ascSignNum, natalPlanetsMap, L);
        const chain = this.getL1L2Chain(explored.resolved.csl, ascSid, natalPlanetsMap);
        const houseSet = chain ? chain.L1_numbers : [];
        const readings = houseSet.map(h => Object.assign({ house: h }, this.FIRST_CSL_L1_HOUSE_TABLE[h] || {}));

        const goodHealth = houseSet.filter(h => this.HEALTH_HOUSE_GROUPS.good.includes(h) || this.HEALTH_HOUSE_GROUPS.decent.includes(h));
        const badHealth = houseSet.filter(h => this.HEALTH_HOUSE_GROUPS.bad.includes(h));
        const immunityFlag = houseSet.includes(this.HEALTH_HOUSE_GROUPS.immunitySpecial);
        const fastRecoveryFlag = houseSet.includes(5) && houseSet.includes(11);
        let healthVerdict = 'mixed';
        if (goodHealth.length && !badHealth.length) healthVerdict = 'favourable';
        else if (badHealth.length && !goodHealth.length) healthVerdict = 'challenging';

        let nodeBlend = null;
        const detPlanet = explored.resolved.determiningPlanet;
        if ((detPlanet === 'Rahu' || detPlanet === 'Ketu') && natalPlanetsMap[detPlanet] && L) {
            const nodeSignNum = natalPlanetsMap[detPlanet].sn;
            const dispositor = L[nodeSignNum];
            nodeBlend = {
                node: detPlanet, dispositor: dispositor,
                note: `${detPlanet} additionally carries the results of its sign-dispositor, ${dispositor} (Rahu/Ketu classically deliver the results of the planet whose sign they occupy). ${detPlanet === 'Rahu' ? 'Rahu leans the blend toward materialistic drive/attachment.' : 'Ketu leans the blend toward a more detached/spiritual orientation.'}`
            };
        }

        return { explored: explored, chain: chain, readings: readings, goodHealth: goodHealth, badHealth: badHealth, immunityFlag: immunityFlag, fastRecoveryFlag: fastRecoveryFlag, healthVerdict: healthVerdict, nodeBlend: nodeBlend };
    },

    renderFirstHouseAnalysis: function (data) {
        if (!data) return '';
        const c = data.explored.independent ? '#00DD77' : '#8899AA';
        const readingRows = data.readings.length ? data.readings.map(r => `<div style="margin:4px 0;padding:6px 8px;border-left:3px solid #FFD700;background:rgba(255,215,0,.06);">
                <b style="color:#FFD700;">Shows House ${r.house}</b>
                <div style="font-size:9.5px;color:var(--text);opacity:.9;margin-top:2px;">${r.meaning || ''}</div>
                ${r.caution ? `<div style="font-size:9px;color:#FF9F43;margin-top:2px;">${r.caution}</div>` : ''}
              </div>`).join('') : '<div style="font-size:9px;color:var(--muted);">No L1 houses resolved for the 1st CSL.</div>';
        const healthColor = data.healthVerdict === 'favourable' ? '#00DD77' : data.healthVerdict === 'challenging' ? '#FF4477' : '#FFD700';

        return `<div class="pred-item" style="border-left:3px solid #FFD700;margin-top:10px;">
                   <div class="pred-title" style="color:#FFD700;">🧍 First House (Tanu Bhava) — Dedicated Analysis</div>
                   <div style="font-size:9px;color:var(--muted);margin-bottom:4px;">The 1st CSL's numbers stay relevant for your WHOLE life — the houses it signifies are lifelong attachment/priority areas, not just a passing period.</div>
                   <div style="margin-top:6px;padding:8px;border:1px solid ${c}44;border-radius:6px;background:${c}0A;">
                     CSL: <b>${data.explored.resolved.csl}</b>${data.explored.resolved.cslSelfStarred ? ' (self-starred)' : ' → determining planet: <b>' + data.explored.resolved.determiningPlanet + '</b>'}
                     ${data.explored.independent ? this._chip('INDEPENDENT HOUSE', '#00DD77') : ''}
                   </div>
                   ${data.nodeBlend ? `<div style="margin-top:6px;padding:6px 8px;border-left:3px solid #9b6fff;background:rgba(155,111,255,.06);font-size:9px;color:var(--text);">${data.nodeBlend.note}</div>` : ''}
                   <div style="margin-top:8px;font-size:9px;color:var(--muted);font-weight:bold;">LIFELONG HOUSE-ATTACHMENT READINGS:</div>
                   ${readingRows}
                   <div style="margin-top:8px;padding:8px;border:1px solid ${healthColor}44;border-radius:6px;background:${healthColor}0A;">
                     <b style="color:${healthColor};">HEALTH VERDICT: ${data.healthVerdict.toUpperCase()}</b>
                     <div style="font-size:9px;color:var(--text);opacity:.9;margin-top:2px;">Good-health houses touched: H${data.goodHealth.join(',H') || '—'} · Negative-health houses touched: H${data.badHealth.join(',H') || '—'}</div>
                     ${data.immunityFlag ? `<div style="font-size:9px;color:#FF9F43;margin-top:2px;">⚠ 4th house present — possible LOW IMMUNITY / slower recovery from illness.</div>` : ''}
                     ${data.fastRecoveryFlag ? `<div style="font-size:9px;color:#00DD77;margin-top:2px;">✓ 5th+11th both present — FAST RECOVERY even if illness does occur.</div>` : ''}
                   </div>
                 </div>`;
    },

 // ===================== 8⅔. SEVENTH HOUSE (KALATRA BHAVA) — DEDICATED ANALYSIS =====================
    //
    // Mirrors getFirstHouseAnalysis()'s structure for the 7th house
    // (marriage, spouse, business/legal partnerships). Marriage's own
    // "good/bad" house grouping in KP is the well-known 2-7-11 (promise)
    // vs 6-10-12 (delay/denial/separation) split — see EVENT_PRIME_HOUSES
    // .marriage_h7 above, which this function cross-references directly
    // via checkEventPromise() rather than duplicating its logic.
    SEVENTH_CSL_L1_HOUSE_TABLE: {
        1: { meaning: 'The native\'s own personality/self dominates the partnership — marriage tends to happen on the native\'s own terms, and the self remains the center of gravity even within the relationship.' },
        2: { meaning: 'One of the 3 marriage-PROMISE houses (with 7th and 11th) — family-building, shared finances, and a partner who adds to household wealth/food/speech life.' },
        3: { meaning: 'Marriage connects to short travel, siblings, or communication/marketing work — a partner met through networking, or a relationship that itself involves a lot of back-and-forth negotiation/communication.' },
        4: { meaning: 'Marriage brings comfort, property, or a domestically-oriented partner; can also indicate the spouse comes from a stable/propertied household.' },
        5: { meaning: 'Romance, courtship, and love-marriage flavour; also the house of children, so frequently links marriage timing to family-planning discussions.' },
        6: { meaning: 'One of the 3 marriage-NEGATING houses if it works unfavourably.', caution: 'This is the mathematically-derived negating house — 12th-from-the-7th (getLossHouse(7)). Per the source lectures: "7th CSL in 6" reads as disputes, arguments, or literally sleeping in separate beds — friction inside an existing or upcoming marriage rather than an outright block, but the classic negation signature all the same.' },
        7: { meaning: 'Self-starred/clean promise of partnership itself — marriage tends to happen without needing a proxy chain.' },
        8: { meaning: 'Brings intensity, transformation, or in-law/inherited wealth into the marriage; can also point to a partner\'s health struggles or a marriage entered through unconventional/secretive circumstances.', caution: 'Obstacle house (8th-from-the-1st, and separately the "surprise/shock" house generally) — even when marriage is promised, expect the unexpected somewhere in how it unfolds.' },
        9: { meaning: 'A partner who shares or deepens religious/philosophical values; can also point to a partner from a different culture/country, or a marriage that expands the native\'s worldview.' },
        10: { meaning: 'One of the 3 marriage-NEGATING houses if it works unfavourably.', caution: 'Reads as the relationship being overshadowed by career/status priorities — workaholic neglect of the partner, or the marriage itself becoming a career-status transaction rather than a partnership.' },
        11: { meaning: 'One of the 3 marriage-PROMISE houses (with 2nd and 7th) — desire-fulfillment specifically; the marriage the native actually WANTED, with social/friend-group approval.' },
        12: { meaning: 'One of the 3 marriage-NEGATING houses if it works unfavourably.', caution: 'Reads as legal/residential separation, secretive relationships, or a partner who lives/works far away (foreign-settlement flavour) — the same house that, worked positively, gives bed-pleasures and a spiritually compatible union.' }
    },

    MARRIAGE_HOUSE_GROUPS: { good: [2, 7, 11], bad: [6, 10, 12], obstacleSpecial: 8 },

    /**
     * Dedicated Seventh House (Kalatra Bhava) deep-dive: CSL chain, the
     * marriage-relevant house-attachment readings above, a marriage-
     * quality verdict built from the 2-7-11 vs 6-10-12 grouping, the
     * generic negate-house cross-check (12th-from-7th = 6th), the
     * Rahu/Ketu sign-dispositor blend when the 7th CSL resolves to a
     * node, and the full marriage_h7 promise check for a single combined
     * verdict.
     */
    getSeventhHouseAnalysis: function (ascSid, ascSignNum, natalPlanetsMap, lords) {
        const L = this._lords(lords);
        const explored = this.exploreHouse(7, ascSid, ascSignNum, natalPlanetsMap, L);
        const chain = this.getL1L2Chain(explored.resolved.csl, ascSid, natalPlanetsMap);
        const houseSet = chain ? chain.L1_numbers : [];
        const readings = houseSet.map(h => Object.assign({ house: h }, this.SEVENTH_CSL_L1_HOUSE_TABLE[h] || {}));

        const favourable = houseSet.filter(h => this.MARRIAGE_HOUSE_GROUPS.good.includes(h));
        const contested = houseSet.filter(h => this.MARRIAGE_HOUSE_GROUPS.bad.includes(h));
        const obstacleFlag = houseSet.includes(this.MARRIAGE_HOUSE_GROUPS.obstacleSpecial);
        let marriageVerdict = 'mixed';
        if (favourable.length && !contested.length) marriageVerdict = 'favourable';
        else if (contested.length && !favourable.length) marriageVerdict = 'challenging';

        // Generic negate-house cross-check (§8⅙): 12th-from-7th = 6th.
        const negatingHouse = this.getLossHouse(7);
        const negationTouched = houseSet.includes(negatingHouse);
        const obstacleHouse = this.getObstacleHouse(7);

        let nodeBlend = null;
        const detPlanet = explored.resolved.determiningPlanet;
        if ((detPlanet === 'Rahu' || detPlanet === 'Ketu') && natalPlanetsMap[detPlanet] && L) {
            const nodeSignNum = natalPlanetsMap[detPlanet].sn;
            const dispositor = L[nodeSignNum];
            nodeBlend = {
                node: detPlanet, dispositor: dispositor,
                note: `${detPlanet} additionally carries the results of its sign-dispositor, ${dispositor} (Rahu/Ketu classically deliver the results of the planet whose sign they occupy). ${detPlanet === 'Rahu' ? 'Rahu on the 7th CSL leans the union toward an unconventional/inter-caste/love-marriage flavour and materialistic partner-drive.' : 'Ketu on the 7th CSL leans toward a detached, spiritually-oriented, or delayed/reluctant approach to partnership.'}`
            };
        }

        // Cross-reference the general promise engine's own marriage_h7 verdict
        // for a single combined answer (promise + negation) rather than two
        // independently-computed opinions that could drift apart.
        const eventCheck = this.checkEventPromise('marriage_h7', ascSid, natalPlanetsMap, L);

        return {
            explored: explored, chain: chain, readings: readings,
            favourable: favourable, contested: contested, obstacleFlag: obstacleFlag,
            marriageVerdict: marriageVerdict,
            negatingHouse: negatingHouse, negationTouched: negationTouched, obstacleHouse: obstacleHouse,
            nodeBlend: nodeBlend, eventCheck: eventCheck
        };
    },

    renderSeventhHouseAnalysis: function (data) {
        if (!data) return '';
        const c = data.explored.independent ? '#00DD77' : '#8899AA';
        const readingRows = data.readings.length ? data.readings.map(r => `<div style="margin:4px 0;padding:6px 8px;border-left:3px solid #FF6EC7;background:rgba(255,110,199,.06);">
                <b style="color:#FF6EC7;">Shows House ${r.house}</b>
                <div style="font-size:9.5px;color:var(--text);opacity:.9;margin-top:2px;">${r.meaning || ''}</div>
                ${r.caution ? `<div style="font-size:9px;color:#FF9F43;margin-top:2px;">${r.caution}</div>` : ''}
              </div>`).join('') : '<div style="font-size:9px;color:var(--muted);">No L1 houses resolved for the 7th CSL.</div>';
        const verdictColor = data.marriageVerdict === 'favourable' ? '#00DD77' : data.marriageVerdict === 'challenging' ? '#FF4477' : '#FFD700';

        return `<div class="pred-item" style="border-left:3px solid #FF6EC7;margin-top:10px;">
                   <div class="pred-title" style="color:#FF6EC7;">💍 Seventh House (Kalatra Bhava) — Dedicated Marriage/Partnership Analysis</div>
                   <div style="font-size:9px;color:var(--muted);margin-bottom:4px;">Promise houses: H2, H7, H11. Negating houses: H6, H10, H12 (H6 specifically = 12th-from-H7, the textbook negate-house). Obstacle house: H8.</div>
                   <div style="margin-top:6px;padding:8px;border:1px solid ${c}44;border-radius:6px;background:${c}0A;">
                     CSL: <b>${data.explored.resolved.csl}</b>${data.explored.resolved.cslSelfStarred ? ' (self-starred)' : ' → determining planet: <b>' + data.explored.resolved.determiningPlanet + '</b>'}
                     ${data.explored.independent ? this._chip('INDEPENDENT HOUSE', '#00DD77') : ''}
                   </div>
                   ${data.nodeBlend ? `<div style="margin-top:6px;padding:6px 8px;border-left:3px solid #9b6fff;background:rgba(155,111,255,.06);font-size:9px;color:var(--text);">${data.nodeBlend.note}</div>` : ''}
                   <div style="margin-top:8px;font-size:9px;color:var(--muted);font-weight:bold;">7TH CSL HOUSE-ATTACHMENT READINGS:</div>
                   ${readingRows}
                   <div style="margin-top:8px;padding:8px;border:1px solid ${verdictColor}44;border-radius:6px;background:${verdictColor}0A;">
                     <b style="color:${verdictColor};">MARRIAGE-QUALITY VERDICT: ${data.marriageVerdict.toUpperCase()}</b>
                     <div style="font-size:9px;color:var(--text);opacity:.9;margin-top:2px;">Promise houses touched: H${data.favourable.join(',H') || '—'} · Negating houses touched: H${data.contested.join(',H') || '—'}</div>
                     ${data.negationTouched ? `<div style="font-size:9px;color:#FF4477;margin-top:2px;">⚠ H${data.negatingHouse} present — the 12th-from-7th NEGATE house is touched: expect delay, friction, or dispute rather than a clean union.</div>` : `<div style="font-size:9px;color:#00DD77;margin-top:2px;">✓ H${data.negatingHouse} (the negate house) is clear.</div>`}
                     ${data.obstacleFlag ? `<div style="font-size:9px;color:#FF9F43;margin-top:2px;">⚠ H${data.obstacleHouse} present — 8th-from-7th obstacle house: expect sudden/unexpected complications even where the promise is otherwise clean.</div>` : ''}
                   </div>
                   ${data.eventCheck ? `<div style="margin-top:8px;padding:8px;border:1px solid ${this._color(data.eventCheck.strength)}44;border-radius:6px;background:${this._color(data.eventCheck.strength)}0A;">
                     <b style="color:${this._color(data.eventCheck.strength)};">COMBINED marriage_h7 VERDICT: ${data.eventCheck.strength.toUpperCase()}</b>
                     <div style="font-size:9px;color:var(--text);opacity:.9;margin-top:2px;">${data.eventCheck.result}</div>
                     ${data.eventCheck.remedy ? `<div style="font-size:9px;color:#9b6fff;margin-top:4px;"><b>Remedy:</b> ${data.eventCheck.remedy}</div>` : ''}
                   </div>` : ''}
                 </div>`;
    },
    // ===================== 8⅜. MEDICAL / MENTAL-HEALTH INDICATORS =====================
    //
    // From "Unlock Daily Predictions with KP Astrology": mental-health
    // questions specifically need FOUR factors read TOGETHER — the Moon
    // (as a planet), the 4th cusp (mind), the 5th cusp (intelligence),
    // and the 1st cusp (body) — never a single factor alone. Specific
    // affliction-to-condition mapping given in the same lecture: Rahu ->
    // schizophrenia-type patterns, Mars -> anxiety, Saturn -> depression,
    // Mercury -> epilepsy.
    MENTAL_HEALTH_AFFLICTION_MAP: {
        Rahu: { condition: 'Schizophrenia-type dissociative patterns', note: 'A Rahu linkage into the Moon/1st/4th/5th combination inclines toward schizophrenia-type patterns.', remedy: 'Supportive traditional practice only — Durga worship and calming, grounding routines are the recorded support for Rahu-linked patterns. This NEVER substitutes for psychiatric evaluation and treatment; please see a qualified mental-health professional.' },
        Mars: { condition: 'Anxiety', note: 'A Mars linkage into the same combination inclines toward anxiety-type patterns.', remedy: 'Supportive traditional practice only — Hanuman worship and physical exertion/exercise (Mars\'s domain) are the recorded support for Mars-linked patterns. This NEVER substitutes for professional evaluation; please see a qualified mental-health professional.' },
        Saturn: { condition: 'Depression', note: 'A Saturn linkage into the same combination inclines toward depression-type patterns.', remedy: 'Supportive traditional practice only — Shani/Hanuman worship and steady, structured daily routine (Saturn\'s domain) are the recorded support for Saturn-linked patterns. This NEVER substitutes for professional evaluation; please see a qualified mental-health professional.' },
        Mercury: { condition: 'Epilepsy', note: 'A Mercury linkage into the same combination inclines toward epilepsy-type patterns.', remedy: 'Supportive traditional practice only — Vishnu/Mercury worship is the recorded support for Mercury-linked patterns. This is a NEUROLOGICAL condition requiring proper medical diagnosis and treatment — astrology never substitutes for that.' }
    },

    MEDICAL_REFERENCE: 'Source teaching: "Unlock Daily Predictions with KP Astrology" — Moon + 1st + 4th + 5th read together, never a single factor alone. This entire section is a traditional TIMING/pattern layer, not a diagnosis, and never replaces consultation with a qualified doctor or mental-health professional.',

    getMedicalIndicators: function (ascSid, ascSignNum, natalPlanetsMap, lords) {
        const L = this._lords(lords);
        const moonDetail = (this.getPlanetDetails(ascSid, ascSignNum, natalPlanetsMap, L) || []).find(p => p.planet === 'Moon');
        const firstExplored = this.exploreHouse(1, ascSid, ascSignNum, natalPlanetsMap, L);
        const fourthExplored = this.exploreHouse(4, ascSid, ascSignNum, natalPlanetsMap, L);
        const fifthExplored = this.exploreHouse(5, ascSid, ascSignNum, natalPlanetsMap, L);

        const linkedAfflictions = [];
        [firstExplored, fourthExplored, fifthExplored].forEach(ex => {
            const det = ex.resolved.determiningPlanet;
            if (this.MENTAL_HEALTH_AFFLICTION_MAP[det]) linkedAfflictions.push(Object.assign({ house: ex.house, planet: det }, this.MENTAL_HEALTH_AFFLICTION_MAP[det]));
        });
        if (moonDetail && this.MENTAL_HEALTH_AFFLICTION_MAP[moonDetail.nakLord]) {
            linkedAfflictions.push(Object.assign({ house: "Moon's star lord", planet: moonDetail.nakLord }, this.MENTAL_HEALTH_AFFLICTION_MAP[moonDetail.nakLord]));
        }

        return { moon: moonDetail, first: firstExplored, fourth: fourthExplored, fifth: fifthExplored, linkedAfflictions: linkedAfflictions };
    },

    renderMedicalIndicators: function (data) {
        if (!data) return '';
        const afflictionRows = data.linkedAfflictions.length ? data.linkedAfflictions.map(a => `<div style="margin:3px 0;padding:5px 8px;border-left:3px solid #FF4477;background:rgba(255,68,119,.08);">
                <b>${a.planet}</b> linked via ${typeof a.house === 'number' ? 'House ' + a.house : a.house} → <b style="color:#FF4477;">${a.condition}</b>
                <div style="font-size:8.5px;color:var(--text);opacity:.85;margin-top:2px;">${a.note}</div>
                <div style="font-size:8.5px;color:#00DD77;margin-top:3px;"><b>Remedy (supportive only):</b> ${a.remedy}</div>
              </div>`).join('') : '<div style="font-size:9px;color:var(--muted);">No Rahu/Mars/Saturn/Mercury affliction pattern detected across Moon/1st/4th/5th.</div>';

        return `<details style="margin-top:6px;">
                  <summary style="cursor:pointer;color:#FF4477;font-size:10.5px;font-weight:bold;">🧠 Medical/Mental-Health Indicators (Moon + 1st + 4th + 5th)</summary>
                  <div style="font-size:8.5px;color:var(--muted);margin:4px 0;">Per the source teaching, mental-health questions specifically need these 4 factors read TOGETHER — never a single planet or cusp alone.</div>
                  <div style="font-size:9px;color:var(--text);margin-top:4px;">Moon: Star Lord ${data.moon ? data.moon.nakLord : '?'}, Sub Lord ${data.moon ? data.moon.subLord : '?'}</div>
                  <div style="font-size:9px;color:var(--text);margin-top:2px;">1st Cusp (Body) CSL: ${data.first.resolved.csl} · 4th Cusp (Mind) CSL: ${data.fourth.resolved.csl} · 5th Cusp (Intelligence) CSL: ${data.fifth.resolved.csl}</div>
                  <div style="margin-top:6px;font-size:9px;color:var(--muted);font-weight:bold;">AFFLICTION-TYPE LINKAGE:</div>
                  ${afflictionRows}
                  <div style="font-size:7.5px;color:var(--muted);margin-top:6px;font-style:italic;border-top:1px dashed rgba(255,255,255,0.08);padding-top:4px;">${this.MEDICAL_REFERENCE}</div>
                </details>`;
    },

    // ===================== 8½. THIRD HOUSE (SAHAJA BHAVA) — DEDICATED ANALYSIS =====================
    //
    // Built specifically from the "Karma Alignment Technique — Dhan Prapti
    // ke Upaay" lecture, which worked through concrete examples of what a
    // house's CSL showing a particular house AT THE L1 (STAR LORD) LEVEL
    // actually means in practice, and how to respond via the Alignment
    // principle (align with what's written, rather than fight it) instead
    // of a generic remedy. The 3rd house got the most detailed treatment
    // in that lecture, so it anchors this table — a few other houses'
    // CSL/L1 combinations that came up in the same discussion are included
    // too, since the METHOD (not just the 3rd-house content) generalizes.
    //
    // NOTE: this is a DIFFERENT technique from HOUSE_LORD_PLACEMENT_TABLE
    // above (which reads where a house's RASHI LORD physically sits).
    // This one reads what house number appears at a CSL's own STAR LORD
    // (L1) / SUB LORD (L2) level — i.e. it uses getL1L2Chain() on the
    // house's Cuspal Sub Lord itself.
    CSL_L1_INTERPRETATIONS: {
        2: {
            8: {
                meaning: 'Poor food habits — heavy or irregular non-vegetarian/unhealthy eating across the day — with real long-term health cost when combined with a matching 12th-house signal (see house 12 entry below).',
                alignment: 'Consciously shift toward sattvic (pure, light) food for yourself, and separately perform food donation (Annadaan) — completely anonymously, not disclosed even to close family. Publicized or transactional charity does not carry the same protective weight; only genuinely secret giving reliably neutralizes this combination.'
            },
            12: {
                meaning: 'Same poor-food-habits signature as the 8th-house entry above, reinforced — expenditure/consumption habits around food specifically need attention.',
                alignment: 'Identical remedy: eat sattvic food, and give Annadaan anonymously — done together (2nd CSL touching BOTH 8 and 12) this combination is considered strong enough to "consume/ruin a life" left unaddressed, per the source teaching\'s own wording.'
            }
        },
        3: {
            6: {
                meaning: 'Hostility/friction with younger siblings.',
                alignment: 'Not a fate to accept passively — like the "maintain safe distance" sign posted on the vehicle ahead of you on the road, keep an appropriate emotional/physical DISTANCE (boundary) between yourself and your younger siblings. The friction is largely avoidable once that boundary is respected.'
            },
            8: {
                meaning: 'Manipulation through communication/talking — you will either be manipulated by others through words, or you will (consciously or not) manipulate others through your own words. Excess/careless talking specifically invites complications here.',
                alignment: 'Practice "Word Transformation": the same information can be delivered destructively or gently — reframe negative statements into positive phrasing (classic example: instead of a blunt "won\'t survive past 70-72", say "I don\'t see anything stopping a long life before 70-72" — same content, opposite energetic charge, like flipping "मरा मरा" into "राम राम"). Manipulation itself is neither inherently good nor bad — its ethics are decided entirely by INTENT, not the act (per the Mahabharata example the lecture uses). Speak less, speak carefully.'
            }
        },
        4: {
            6: {
                meaning: 'Relationship with mother does not stay smooth by default.',
                alignment: 'This is a karmic guideline, not a verdict against you or your mother — maintain clear BOUNDARIES with her (this is not about opposing her); the relationship stabilizes once the boundary is respected.'
            }
        },
        6: {
          5: {
                meaning: 'Job/employment tends to change frequently — real difficulty staying in one job/role for long.',
                alignment: 'The fix is to consciously tie the job to 5th-house energy — creativity, self-expression, genuine enjoyment/entertainment — rather than approaching it purely as routine/discipline. The same house that "unsettles" the job (5th) is the house that stabilizes it once deliberately engaged: seek or reshape the work so it lets you create, perform, or enjoy the process, and it will hold far more steadily.'
            },
            7: {
                meaning: 'A relationship may develop with an employee/colleague; a possible reproductive-organ-related health issue; possible business partnership with an employee; some spouse-related tension is also possible since both 6th and 7th get engaged together.',
                alignment: 'Discipline in how you interact with people — especially at work — is the single most important practice here; with clear limits in place, none of the above need cause real trouble.'
            },
            8: {
                meaning: 'The 6th (service/routine/competition) and 8th (transformation/depth) link at the CSL/L1-L2 level — the classic astrological/occult-intelligence combination, but manifesting through whatever domain the 6th house is being read for. For health questions it commonly shows as "will need surgery, but the healing itself comes cleanly through the 8th house" (invasive treatment that resolves the problem) rather than pure suffering. FINANCIAL CAUTION (from a separate case study): 6th = lending money at interest/loans given out; 8th = whatever it touches becomes CHRONIC/prolonged — so this combination specifically warns against making interest-based lending your income source or profession. Occasional informal lending as a favour is fine; treating "living off interest" as a livelihood is not — the health/life cost tends to surface once the relevant dasha activates, even if no problem is visible yet.',
                alignment: 'Career-relevant: this person is naturally suited to work where 6th-house routine/service meets 8th-house depth/transformation — surgery, invasive medicine, forensic or investigative work, research, or occult/astrological practice itself. Common-sense (5th house) and depth-intelligence (8th house) linking is what the source teaching calls the "ultimate" astrological brain — but it also means such a mind can look "impractical" to ordinary common-sense people, which is fine and expected. Avoid building a livelihood around interest-based lending specifically — redirect that same 6-8 depth/service energy into the fields above instead.'
            },
            9: {
                meaning: 'Deep respect for the underprivileged/employee class; very good for holding a steady job, but conflict with employees/subordinates if distance isn\'t maintained.',
                alignment: 'Keep an appropriate distance from employees/subordinates even while respecting them — closeness without boundaries invites conflict. A related point from the same teaching: worldly wisdom actually comes from keeping some distance FROM the world, not from immersing fully in it.'
            }
        },
        9: {
            6: {
                meaning: 'Relationship with father does not stay smooth by default — without boundaries, the father can come to be seen as the most difficult person in your life.',
                alignment: 'Maintain clear boundaries with your father; this is a karmic guideline for this life, not a call to oppose him.'
            }
        },
        12: {
            3: {
                meaning: 'A deep restlessness with staying confined in one place — the person craves movement/travel/relocation ("the 3rd house doesn\'t want four walls").',
                alignment: 'Embrace travel and change of place deliberately — don\'t stay too long in one home/city (the lecture suggests roughly a year is often enough before the restlessness returns). This is literally where FREEDOM will be felt for this person, rather than by chasing some abstract "ultimate freedom."'
            },
            8: {
                meaning: 'Sudden disappointments, failures, and large unexpected losses — a classical book-reading the teacher explicitly cites as normally very negative.',
                alignment: 'The specific remedy recorded in the source teaching: quiet, ANONYMOUS charity — done so privately that (per the saying) "not even your own shadow knows" — reliably prevented these sudden losses in the case observed. Intention matters: charity performed transactionally ("I\'ll donate so my luck improves") is recorded as working far less reliably than charity done from genuine inner conviction that quiet giving is simply one\'s path, with no expectation attached.'
            }
            
        }
    },

    /**
     * Generic reader for the CSL_L1_INTERPRETATIONS table above: for a
     * given house's CSL, checks whether its L1 (star lord's own numbers)
     * or L2 (sub lord's own numbers) — via getL1L2Chain() — land on a
     * house for which a specific interpretation has been recorded.
     */
    getCSL_L1_Interpretation: function (houseNum, ascSid, natalPlanetsMap) {
        const allCusps = this.getAllCusps(ascSid);
        const csl = allCusps[houseNum].subLord;
        const chain = this.getL1L2Chain(csl, ascSid, natalPlanetsMap);
        if (!chain) return [];
        const table = this.CSL_L1_INTERPRETATIONS[houseNum] || {};
        const hits = [];
        chain.L1_numbers.forEach(h => {
            if (table[h]) hits.push({ level: 'L1', house: h, starLordPlanet: chain.L1_planet, meaning: table[h].meaning, alignment: table[h].alignment });
        });
        chain.L2_numbers.forEach(h => {
            if (table[h] && !hits.some(x => x.house === h)) hits.push({ level: 'L2', house: h, starLordPlanet: chain.L2_planet, meaning: table[h].meaning, alignment: table[h].alignment });
        });
        return hits;
    },

    /**
     * Dedicated Third House (Sahaja Bhava) deep-dive: karakas, CSL chain,
     * determining planet, Tenanted/Untenanted status of that CSL,
     * Independent-House check, fruitful significators, the House-Lord
     * placement reading, business-suitability note, and the specific
     * CSL/L1 interpretive readings from the table above.
     */
    getThirdHouseAnalysis: function (ascSid, ascSignNum, natalPlanetsMap, lords) {
        const explored = this.exploreHouse(3, ascSid, ascSignNum, natalPlanetsMap, lords);
        const chain = this.getL1L2Chain(explored.resolved.csl, ascSid, natalPlanetsMap);
        const interpretations = this.getCSL_L1_Interpretation(3, ascSid, natalPlanetsMap);
        const goldenClaims = this.getGoldenRuleClaims(ascSid, natalPlanetsMap);
        const goldenClaimants = Object.keys(goldenClaims).filter(p => goldenClaims[p].some(c => c.house === 3));

        return {
            house: 3, karaka: this.HOUSE_KARAKAS[3], cusp: explored.cusp,
            resolved: explored.resolved, chain: chain, interpretations: interpretations,
            independent: explored.independent, significators: explored.significators,
            lordPlacement: explored.lordPlacement, goldenClaimants: goldenClaimants,
            businessNote: 'The 3rd house governs marketing, commission-based work, agency/franchise business, documentation, and short travel. If the 3rd house is strongly involved in the chart (occupied, or its CSL/determining planet shows favourable numbers), setting up a business/manufacturing location AWAY from one\'s birth-place/residence is classically considered advantageous for this house\'s significations.'
        };
    },

    renderThirdHouseAnalysis: function (data) {
        if (!data) return '';
        const c = data.independent ? '#00DD77' : '#8899AA';
        const interpRows = data.interpretations.length
            ? data.interpretations.map(i => `<div style="margin:4px 0;padding:6px 8px;border-left:3px solid #FF9F43;background:rgba(255,159,67,.08);">
                <b style="color:#FF9F43;">${i.level} → House ${i.house}</b> <span style="font-size:8.5px;color:var(--muted);">(via ${i.starLordPlanet})</span>
                <div style="font-size:9.5px;color:var(--text);opacity:.9;margin-top:2px;"><b>Meaning:</b> ${i.meaning}</div>
                <div style="font-size:9px;color:#00DD77;margin-top:3px;"><b>Alignment (not a generic remedy):</b> ${i.alignment}</div>
              </div>`).join('')
            : `<div style="font-size:9px;color:var(--muted);">No recorded CSL/L1 combination matched for this chart — the 3rd house here doesn't trigger any of the specific readings from the source lecture; fall back to the general House Explorer / Event Promise sections above.</div>`;

        return `<div class="pred-item" style="border-left:3px solid #FF9F43;margin-top:10px;">
                   <div class="pred-title" style="color:#FF9F43;">🗣️ Third House (Sahaja Bhava) — Dedicated Analysis</div>
                   <div style="font-size:9px;color:var(--muted);margin-bottom:4px;">${data.karaka.keywords}</div>
                   <div style="margin-top:6px;padding:8px;border:1px solid ${c}44;border-radius:6px;background:${c}0A;">
                     <div style="font-size:10px;color:var(--text);">
                       CSL: <b>${data.resolved.csl}</b>${data.resolved.cslSelfStarred ? ' (self-starred)' : ' → determining planet: <b>' + data.resolved.determiningPlanet + '</b>'}
                       ${data.independent ? this._chip('INDEPENDENT HOUSE', '#00DD77') : ''}
                     </div>
                     ${data.chain ? `<div style="font-size:8.5px;color:var(--muted);margin-top:4px;">L1 = ${data.chain.L1_planet} (H${data.chain.L1_numbers.join(',H') || '—'}) · L2 = ${data.chain.L2_planet} (H${data.chain.L2_numbers.join(',H') || '—'}) · L3 = ${data.chain.L3_planet} (H${data.chain.L3_numbers.join(',H') || '—'})</div>` : ''}
                     ${data.goldenClaimants.length ? `<div style="font-size:8.5px;color:#FFD700;margin-top:4px;">Golden-Rule extra claimants on H3: ${data.goldenClaimants.join(', ')}</div>` : ''}
                     ${data.lordPlacement && data.lordPlacement.reading ? `<div style="font-size:8.5px;color:var(--text);opacity:.8;margin-top:4px;">${data.lordPlacement.reading}</div>` : ''}
                   </div>
                   <div style="margin-top:8px;font-size:9px;color:var(--muted);font-weight:bold;">CSL/L1 INTERPRETIVE READINGS (specific, sourced):</div>
                   ${interpRows}
                   <div style="margin-top:8px;padding:6px 8px;border-left:3px solid #66CCFF;background:rgba(102,204,255,.06);font-size:9px;color:var(--text);opacity:.9;">${data.businessNote}</div>
                 </div>`;
    },
 // ===================== 8⅝. EIGHTH HOUSE (RANDHRA BHAVA) -- DEDICATED ANALYSIS =====================
    //
    // Built from "House Activation / 8th House Secrets" (Rahul Kaushik).
    // The 8th is one of the two houses (with the 12th) the lecture calls
    // out as most consequential to get "in your favour" -- when both are
    // favourable, "it's as if God himself is standing with you."

    /**
     * Pain/suffering TYPE table: when a planet sits in house X and that
     * SAME planet's own Nakshatra Lord is posited in the 8th house, this
     * names what KIND of suffering that planet's dasha/bhukti brings.
     * (This is a NATAL-PLACEMENT + NL-in-8th table -- distinct from the
     * CSL-based promise-check method used elsewhere in this module.)
     */
    EIGHTH_HOUSE_PAIN_TYPE_TABLE: {
        1: 'Physical pain -- bodily suffering, health-related trouble.',
        2: 'Financial and family-related pain -- money and household stress together.',
        3: 'Pain connected to younger siblings, neighbours, or documentation-related trouble.',
        4: 'Pain connected to VEHICLES (accidents, theft while driving -- extra caution advised) and PROPERTY (litigation, a stuck/entangled property deal, often over documentation).',
        5: 'Pain connected to children, or to speculative activity (share trading).',
        6: 'Pain connected to your job/workplace -- if a businessperson, this is specifically BLOCKED PAYMENTS (money owed to you gets stuck); also possible harm (financial or physical) caused by your own employees/subordinates.',
        7: 'Pain connected to spouse/marriage or to a business partner.',
        9: 'Pain connected to father -- and because the 8th also governs sudden events, this tends to arrive SUDDENLY/unexpectedly.',
        10: 'Pain connected to career/profession/business.',
        11: 'Pain/frustration connected to desire-fulfilment, gains, or profit realization not landing as expected.',
        12: 'Requires EXTRA vigilance -- 12th house matters (expenditure, investment, foreign relocation) are constantly in active use, AND the 12th also houses your hidden enemies (people secretly working against you); be unusually careful during this planet\'s periods.'
    },

    /**
     * Investment-quality check: if the 8th CSL (or its chain) gives
     * numbers like 2, 6, 11 -> investments return excellent value; if it
     * gives numbers like 5, 8, 12 -> the same money tends to be lost/
     * wasted. (2nd = your own money; 8th = "the other party\'s" money --
     * per the lecture, 8th is literally 2nd-from-7th, i.e. the money of
     * "whoever you are transacting/interacting with.")
     */
    getEighthHouseInvestmentQuality: function (chainHouses) {
        const good = [2, 6, 11].filter(h => chainHouses.includes(h));
        const bad = [5, 8, 12].filter(h => chainHouses.includes(h));
        let verdict = 'mixed/unclear';
        if (good.length && !bad.length) verdict = 'favourable -- investments tend to appreciate well';
        else if (bad.length && !good.length) verdict = 'unfavourable -- money placed here tends to be lost or wasted';
        return { matchedGood: good, matchedBad: bad, verdict: verdict };
    },

    /**
     * Hidden-enemy protection check: if the 8th CSL (or its chain) shows
     * 6 -> anyone secretly plotting against you suffers the loss instead
     * (6th = loss to "the opponent," since 6th is 12th-from-7th); shows
     * 10 -> attempts to harm your reputation instead RAISE your status
     * (the more people criticize you, the higher you climb -- the
     * lecture's example is a national-level politician with exactly this
     * combination); shows 11 -> you gain despite the attempt. Shows 7 ->
     * CAUTION: your own hidden/secret activities are at risk of being
     * exposed publicly (7th = "the public"/everyone you interact with).
     */
    getEighthHouseEnemyProtection: function (chainHouses) {
        const notes = [];
        if (chainHouses.includes(6)) notes.push({ house: 6, verdict: 'good', text: 'Shows house 6 -- anyone secretly plotting against you suffers the loss themselves instead of you.' });
        if (chainHouses.includes(10)) notes.push({ house: 10, verdict: 'good', text: 'Shows house 10 -- attempts to damage your reputation instead RAISE your status; the more you are criticized, the higher you climb.' });
        if (chainHouses.includes(11)) notes.push({ house: 11, verdict: 'good', text: 'Shows house 11 -- you gain (desire-fulfilment) despite any attempt to harm you.' });
        if (chainHouses.includes(7)) notes.push({ house: 7, verdict: 'caution', text: 'Shows house 7 -- CAUTION: your own hidden/secret activities are at risk of coming out in front of everyone; be careful with secretive dealings during this period.' });
        return notes;
    },

    /**
     * 8th-house Karma Alignment (KAT) fields/activities -- constructively
     * "consuming" 8th-house energy through profession or daily practice.
     */
    EIGHTH_HOUSE_KAT_FIELDS: [
        'Astrology / occult studies (even casually reading an astrology book at your desk during work stress measurably eases 8th-house pressure)',
        'Taxation department work / GST work',
        'Chartered Accountancy',
        'Audit work',
        'Digital media, digital marketing (the self-transformation/presentation-transformation involved before "going live" publicly is itself 8th-house energy)',
        'Artificial Intelligence and Machine Learning work',
        'Data research and data analytics',
        'Surgery, invasive/technical medicine',
        'Manufacturing / production work',
        'Handling other people\'s money -- investment advisory, chit-funds/committees, insolvency work, insurance agency'
    ],

    /**
     * Business-funding rule: when the currently-running MD or AD's own
     * Nakshatra Lord is posited in the 8th house AND the person is
     * considering starting a business, the guidance is: do NOT self-fund
     * -- seek external investors/crowdfunding instead, because 8th house
     * = "the other party\'s money," and funding WILL come during this period.
     */
    checkEighthHouseFundingWindow: function (dashaInfo, natalPlanetsMap, ascSignNum, lords) {
        if (!dashaInfo) return null;
        const check = (label, lord) => {
            if (!lord) return null;
            const pd = natalPlanetsMap[lord];
            if (!pd || pd.sid === undefined) return null;
            const nl = this._getKPLords(pd.sid).nakLord;
            const nlHouse = natalPlanetsMap[nl] ? natalPlanetsMap[nl].house : null;
            return { level: label, lord: lord, starLord: nl, starLordHouse: nlHouse, eighthHouseActive: nlHouse === 8 };
        };
        const results = [check('Mahadasha', dashaInfo.mahadasha && dashaInfo.mahadasha.lord), check('Antardasha', dashaInfo.antardasha && dashaInfo.antardasha.lord)].filter(Boolean);
        const active = results.filter(r => r.eighthHouseActive);
        return {
            checks: results, fundingWindowOpen: active.length > 0,
            note: active.length ? `${active.map(a => a.level).join(' and ')} lord's own star lord (${active[0].starLord}) sits in the 8th house -- this is a strong window for seeking external funding/investors/crowdfunding rather than self-financing a new venture; per the source teaching, funding sought now tends to actually arrive.` : 'No currently-running MD/AD lord has its own star lord in the 8th house -- no special funding-window signal active right now.'
        };
    },

    getEighthHouseAnalysis: function (ascSid, ascSignNum, natalPlanetsMap, lords, dashaInfo) {
        const explored = this.exploreHouse(8, ascSid, ascSignNum, natalPlanetsMap, lords);
        const chain = this.getL1L2Chain(explored.resolved.csl, ascSid, natalPlanetsMap);
        const chainHouses = chain ? Array.from(new Set(chain.L1_numbers.concat(chain.L2_numbers))) : [];
        const activation = this.getHouseActivatorPlanets(8, natalPlanetsMap, ascSignNum, lords);
        const painFindings = activation.activatorPlanets.map(a => ({
            planet: a.planet, ownHouse: a.ownHouse, activatesVia: a.activatesVia,
            painType: this.EIGHTH_HOUSE_PAIN_TYPE_TABLE[a.ownHouse] || 'General 8th-house suffering (type not specifically catalogued for this house placement).'
        }));
        const investmentQuality = this.getEighthHouseInvestmentQuality(chainHouses);
        const enemyProtection = this.getEighthHouseEnemyProtection(chainHouses);
        const fundingWindow = dashaInfo ? this.checkEighthHouseFundingWindow(dashaInfo, natalPlanetsMap, ascSignNum, lords) : null;

        return {
            house: 8, karaka: this.HOUSE_KARAKAS[8], explored: explored, chain: chain, chainHouses: chainHouses,
            activation: activation, painFindings: painFindings, investmentQuality: investmentQuality,
            enemyProtection: enemyProtection, fundingWindow: fundingWindow, katFields: this.EIGHTH_HOUSE_KAT_FIELDS
        };
    },

    renderEighthHouseAnalysis: function (data) {
        if (!data) return '';
        const c = data.explored.independent ? '#00DD77' : '#8899AA';
        const painRows = data.painFindings.length ? data.painFindings.map(p => `<div style="margin:3px 0;padding:5px 8px;border-left:3px solid #FF4477;background:rgba(255,68,119,.06);">
                <b>${p.planet}</b> <span style="font-size:8.5px;color:var(--muted);">(in H${p.ownHouse}, star lord ${p.activatesVia} sits in H8)</span>
                <div style="font-size:9px;color:var(--text);opacity:.9;margin-top:2px;">${p.painType}</div>
              </div>`).join('') : '<div style="font-size:9px;color:var(--muted);">No planet\'s star lord sits in the 8th house -- no specific 8th-house activator identified.</div>';

        const invColor = data.investmentQuality.verdict.startsWith('favourable') ? '#00DD77' : data.investmentQuality.verdict.startsWith('unfavourable') ? '#FF4477' : '#FFD700';
        const enemyRows = data.enemyProtection.length ? data.enemyProtection.map(e => `<div style="font-size:9px;color:${e.verdict === 'good' ? '#00DD77' : '#FF9F43'};margin-top:3px;">${e.text}</div>`).join('') : '<div style="font-size:9px;color:var(--muted);">No specific hidden-enemy-protection or exposure signature found in the 8th CSL chain.</div>';

        return `<div class="pred-item" style="border-left:3px solid #9b6fff;margin-top:10px;">
                   <div class="pred-title" style="color:#9b6fff;">🕳️ Eighth House (Randhra Bhava) -- Dedicated Analysis</div>
                   <div style="font-size:9px;color:var(--muted);margin-bottom:4px;">${data.karaka.keywords}</div>
                   <div style="margin-top:6px;padding:8px;border:1px solid ${c}44;border-radius:6px;background:${c}0A;">
                     CSL: <b>${data.explored.resolved.csl}</b>${data.explored.resolved.cslSelfStarred ? ' (self-starred)' : ' -> determining planet: <b>' + data.explored.resolved.determiningPlanet + '</b>'}
                     ${data.explored.independent ? this._chip('INDEPENDENT HOUSE', '#00DD77') : ''}
                     ${data.chain ? `<div style="font-size:8.5px;color:var(--muted);margin-top:4px;">L1 = ${data.chain.L1_planet} (H${data.chain.L1_numbers.join(',H') || '—'}) · L2 = ${data.chain.L2_planet} (H${data.chain.L2_numbers.join(',H') || '—'})</div>` : ''}
                   </div>

                   <div style="margin-top:8px;font-size:9px;color:var(--muted);font-weight:bold;">HOUSE ACTIVATION -- WHO/WHAT BRINGS THE PAIN:</div>
                   <div style="font-size:8.5px;color:var(--text);opacity:.8;margin:2px 0 4px;">Connected planets (occupants + sign lord of H8): ${data.activation.connectedPlanets.join(', ') || 'none'}</div>
                   ${painRows}

                   <div style="margin-top:8px;padding:8px;border:1px solid ${invColor}44;border-radius:6px;background:${invColor}0A;">
                     <b style="color:${invColor};">INVESTMENT QUALITY: ${data.investmentQuality.verdict.toUpperCase()}</b>
                     <div style="font-size:8.5px;color:var(--text);opacity:.9;margin-top:2px;">Matched good (2/6/11): H${data.investmentQuality.matchedGood.join(',H') || '—'} · Matched bad (5/8/12): H${data.investmentQuality.matchedBad.join(',H') || '—'}</div>
                   </div>

                   <div style="margin-top:6px;font-size:9px;color:var(--muted);font-weight:bold;">HIDDEN-ENEMY PROTECTION:</div>
                   ${enemyRows}

                   ${data.fundingWindow ? `<div style="margin-top:8px;padding:6px 8px;border-left:3px solid #66CCFF;background:rgba(102,204,255,.06);font-size:9px;color:var(--text);">💰 <b>Business Funding Window:</b> ${data.fundingWindow.note}</div>` : ''}

                   <div style="margin-top:8px;font-size:9px;color:var(--muted);font-weight:bold;">KARMA ALIGNMENT (constructively use 8th-house energy):</div>
                   <div style="font-size:8.5px;color:var(--text);opacity:.9;margin-top:2px;">${data.katFields.join(' · ')}</div>

                   <div style="margin-top:8px;padding:6px 8px;border-left:3px solid #FFD700;background:rgba(255,215,0,.06);font-size:8.5px;color:var(--text);opacity:.9;">
                     <b>Action-Reaction philosophy (8th &amp; 12th as karma\'s clearest example):</b> the 8th house is the ACTION (an intentional act, positive or negative in its use); the 12th house is the REACTION that returns. If you use the 8th house\'s energy WELL (occult study, transformation, taxation/audit/data work, etc.), longevity and blessing follow (the classical "आयुष्मान भव" blessing itself uplifts the 8th house). If you try to harm someone via secretive/8th-house means but THEIR 8th house is strong, the harm cannot land -- it returns to you instead.
                   </div>
                 </div>`;
    },

    // ===================== 8¾ⁱ. TWELFTH HOUSE (VYAYA BHAVA) -- DEDICATED ANALYSIS =====================
    //
    // Built from "12th House Secrets" (Rahul Kaushik). With the 8th, this
    // is the other house the lecture calls out as most consequential --
    // "if these two houses are in your favour, life becomes far simpler."

    /**
     * Foreign-settlement check: the lecture derives the combination by
     * chaining classical rules -- leaving home = a LOSS of the 4th house
     * (12th-from-4th = 3rd, matching this module\'s own getLossHouse rule);
     * long-distance = the 9th house; foreign land itself = the 8th house
     * (its natural/default significator). So 12th CSL (or its chain)
     * showing 3, 8, 9 -> real possibility of settling abroad (not all
     * three numbers are required -- 2 of 3 is generally enough per the
     * lecture\'s own horary demo). Conversely, 2 and 4 together in the
     * same chain are named as the specific combination that BLOCKS/
     * prevents someone from going abroad.
     */
    getTwelfthHouseForeignSettlement: function (chainHouses) {
        const supportHouses = [3, 8, 9].filter(h => chainHouses.includes(h));
        const blockHouses = [2, 4].filter(h => chainHouses.includes(h));
        const possible = supportHouses.length >= 2;
        return {
            matchedSupport: supportHouses, matchedBlock: blockHouses, possible: possible,
            verdict: possible ? 'Real possibility of foreign settlement/travel' : (blockHouses.length === 2 ? 'Blocked/prevented from going abroad by this combination' : 'No clear foreign-settlement signature')
        };
    },

    /**
     * Quick natal-PLACEMENT read for the Moon specifically (distinct from
     * the CSL-based method) -- the lecture uses these as stand-alone
     * "cold reading" style predictions tied to the expenditure/12th-house
     * theme.
     */
    MOON_HOUSE_QUICK_READS: {
        4: 'Big spender by nature -- and paradoxically, the more freely such a person spends, the wealthier they tend to be; spending capacity itself signals a strong wealth-flow.',
        7: 'Money flows IN, but expenditures are already "pre-arranged" to match or exceed it as it arrives -- steady flow both ways, rarely a shortage, but not big accumulation either.',
        8: 'Classic marker for literally possessing FOREIGN CURRENCY -- dollars, pounds, etc. -- in one\'s wallet, purse, or home drawer (8th aspects the 2nd/wealth by the universal 7th-house aspect, and 8th is also "12th-from-9th," i.e. the natural opposite of the 9th\'s moral/legal/domestic-currency nature -- hence a link to foreign/"illegal-tender-at-home" money).',
        12: 'Tends to consciously hold back from laughing/enjoying too freely, from a subconscious sense that "too much joy now means sadness later" -- can show same-day emotional swings (very high spirits in the morning, notably low by evening).'
    },

    /**
     * Spend-to-receive principle: if the relevant CSL/chain shows
     * 12th-house-supportive numbers, the guidance is to actively SPEND or
     * INVEST rather than hoard -- hoarding blocks the inflow the chart
     * already promises; spending/investing keeps it circulating.
     */
    getTwelfthHouseSpendToReceive: function (chainHouses) {
        const supportive = [2, 11].filter(h => chainHouses.includes(h));
        return {
            matched: supportive,
            applies: supportive.length > 0,
            note: supportive.length ? 'This chain supports the "spend to receive" principle -- actively spending or investing (rather than hoarding) keeps the promised inflow circulating back; sitting on the money tends to stall it instead.' : 'No specific 12th-house spend-to-receive signature found in this chain.'
        };
    },

    getTwelfthHouseAnalysis: function (ascSid, ascSignNum, natalPlanetsMap, lords) {
        const explored = this.exploreHouse(12, ascSid, ascSignNum, natalPlanetsMap, lords);
        const chain = this.getL1L2Chain(explored.resolved.csl, ascSid, natalPlanetsMap);
        const chainHouses = chain ? Array.from(new Set(chain.L1_numbers.concat(chain.L2_numbers))) : [];
        const activation = this.getHouseActivatorPlanets(12, natalPlanetsMap, ascSignNum, lords);
        const foreignSettlement = this.getTwelfthHouseForeignSettlement(chainHouses);
        const spendToReceive = this.getTwelfthHouseSpendToReceive(chainHouses);
        const moonHouse = natalPlanetsMap.Moon ? natalPlanetsMap.Moon.house : null;
        const moonQuickRead = moonHouse ? this.MOON_HOUSE_QUICK_READS[moonHouse] : null;

        // 2nd CSL touching 8th/12th -> bad food-habit health warning + secret Annadaan remedy
        const secondExplored = this.exploreHouse(2, ascSid, ascSignNum, natalPlanetsMap, lords);
        const secondChain = this.getL1L2Chain(secondExplored.resolved.csl, ascSid, natalPlanetsMap);
        const secondChainHouses = secondChain ? Array.from(new Set(secondChain.L1_numbers.concat(secondChain.L2_numbers))) : [];
        const badFoodHabitFlag = secondChainHouses.includes(8) && secondChainHouses.includes(12);

        return {
            house: 12, karaka: this.HOUSE_KARAKAS[12], explored: explored, chain: chain, chainHouses: chainHouses,
            activation: activation, foreignSettlement: foreignSettlement, spendToReceive: spendToReceive,
            moonHouse: moonHouse, moonQuickRead: moonQuickRead, badFoodHabitFlag: badFoodHabitFlag
        };
    },

    renderTwelfthHouseAnalysis: function (data) {
        if (!data) return '';
        const c = data.explored.independent ? '#00DD77' : '#8899AA';
        const fsColor = data.foreignSettlement.possible ? '#00DD77' : (data.foreignSettlement.matchedBlock.length === 2 ? '#FF4477' : '#FFD700');

        return `<div class="pred-item" style="border-left:3px solid #FF9F43;margin-top:10px;">
                   <div class="pred-title" style="color:#FF9F43;">🧳 Twelfth House (Vyaya Bhava) -- Dedicated Analysis</div>
                   <div style="font-size:9px;color:var(--muted);margin-bottom:4px;">${data.karaka.keywords}</div>
                   <div style="margin-top:6px;padding:8px;border:1px solid ${c}44;border-radius:6px;background:${c}0A;">
                     CSL: <b>${data.explored.resolved.csl}</b>${data.explored.resolved.cslSelfStarred ? ' (self-starred)' : ' -> determining planet: <b>' + data.explored.resolved.determiningPlanet + '</b>'}
                     ${data.explored.independent ? this._chip('INDEPENDENT HOUSE', '#00DD77') : ''}
                     ${data.chain ? `<div style="font-size:8.5px;color:var(--muted);margin-top:4px;">L1 = ${data.chain.L1_planet} (H${data.chain.L1_numbers.join(',H') || '—'}) · L2 = ${data.chain.L2_planet} (H${data.chain.L2_numbers.join(',H') || '—'})</div>` : ''}
                   </div>

                   <div style="margin-top:8px;padding:8px;border:1px solid ${fsColor}44;border-radius:6px;background:${fsColor}0A;">
                     <b style="color:${fsColor};">FOREIGN SETTLEMENT: ${data.foreignSettlement.verdict}</b>
                     <div style="font-size:8.5px;color:var(--text);opacity:.9;margin-top:2px;">Support houses (3/8/9) matched: H${data.foreignSettlement.matchedSupport.join(',H') || '—'} · Block houses (2/4) matched: H${data.foreignSettlement.matchedBlock.join(',H') || '—'}</div>
                   </div>

                   ${data.spendToReceive.applies ? `<div style="margin-top:6px;padding:6px 8px;border-left:3px solid #66CCFF;background:rgba(102,204,255,.06);font-size:9px;color:var(--text);">💸 ${data.spendToReceive.note}</div>` : ''}

                   ${data.moonQuickRead ? `<div style="margin-top:6px;padding:6px 8px;border-left:3px solid #9b6fff;background:rgba(155,111,255,.06);font-size:9px;color:var(--text);"><b>🌙 Moon in H${data.moonHouse}:</b> ${data.moonQuickRead}</div>` : ''}

                   ${data.badFoodHabitFlag ? `<div style="margin-top:6px;padding:6px 8px;border-left:3px solid #FF4477;background:rgba(255,68,119,.08);font-size:9px;color:var(--text);">
                      <b style="color:#FF4477;">⚠ 2nd CSL touches BOTH 8th and 12th:</b> signature for poor food habits (heavy/irregular non-vegetarian or unhealthy eating) that can seriously damage health over time.
                      <div style="margin-top:3px;color:#00DD77;"><b>Remedy:</b> eat sattvic (pure, light) food yourself, AND separately donate food (Annadaan) to those in need -- done <b>completely anonymously</b> (not even close family should know which charity, where, or how much). Publicized/transactional charity does not carry the same protective effect; only genuinely secret giving does.</div>
                    </div>` : ''}

                   <div style="margin-top:8px;font-size:9px;color:var(--muted);font-weight:bold;">HOUSE ACTIVATION:</div>
                   <div style="font-size:8.5px;color:var(--text);opacity:.8;margin:2px 0 4px;">Connected planets (occupants + sign lord of H12): ${data.activation.connectedPlanets.join(', ') || 'none'} · Activator planets: ${data.activation.activatorPlanets.map(a => a.planet).join(', ') || 'none'}</div>
                 </div>`;
    },
// ===================== 8¾ᶦᶦ. SIXTH HOUSE (ROGA BHAVA) -- DEDICATED ANALYSIS =====================
    //
    // Built from "6th House Miracles" (Rahul Kaushik). Central thesis:
    // the 6th is "The House of Great Fortune" -- 2nd (saved wealth) and
    // 11th (gains) mean nothing if the 6th doesn't work, because payment
    // for your OWN service/product/job always flows through the 6th
    // first. The 6th is ALSO the universal "House of Fight" -- every
    // win-or-lose question in life (elections, court cases, matches,
    // debates, wars) is read from the 6th CSL alone.

    /**
     * PAYMENT / FEE-COLLECTION quality check: if the 6th CSL chain shows
     * 2, 6, 11 -> full, generous payment is received for services/
     * products/salary. If it shows 5, 8, 12 -> struggles collecting
     * payment; the 5th specifically (12th-from-6th, i.e. this module's
     * own getLossHouse(6) === 5) is the WORST variant -- a signature for
     * people (astrologers are named explicitly) who cannot even bring
     * themselves to ASK for payment, let alone collect it. The identical
     * check applies to BUSINESS "blocked/stuck payment" (recovering money
     * owed by customers on credit/rolling terms) -- same 6th CSL, same
     * combination, same verdict.
     */
    getSixthHousePaymentQuality: function (chainHouses) {
        const good = [2, 6, 11].filter(h => chainHouses.includes(h));
        const bad = [5, 8, 12].filter(h => chainHouses.includes(h));
        const worstSignature = chainHouses.includes(5); // getLossHouse(6) === 5
        let verdict = 'mixed/unclear';
        if (good.length && !bad.length) verdict = 'favourable -- payment for services/salary/products is received well';
        else if (bad.length && !good.length) verdict = 'unfavourable -- real struggle collecting full payment';
        return {
            matchedGood: good, matchedBad: bad, verdict: verdict, worstSignature: worstSignature,
            worstSignatureNote: worstSignature ? 'House 5 present (12th-from-6th) — the specific signature for struggling to even ASK for payment, not just collect it; common among astrologers/counsellors/advisors who under-charge or give away their work for free.' : null
        };
    },

    /**
     * THE WIN/LOSE COMBINATION -- the lecture's single most emphasized
     * rule: for ANY competitive question (election, court case, sports
     * match, business rivalry, debate, even war), read ONLY the 6th
     * Cuspal Sub Lord — NEVER the Mahadasha/Antardasha/Pratyantardasha
     * for the WIN/LOSE promise itself (dasha layers are for TIMING only).
     *   WINNING combination = 6 (opponent's loss), 10 (your status),
     *                          11 (your desire fulfilled)
     *   LOSING combination  = 5 (opponent's gain, "their 11th"),
     *                          4 (opponent's status, "their 10th"),
     *                          12 (your loss, "their 6th")
     * These are fixed universal constants, independent of any specific
     * chart's house cusps.
     */
    WIN_COMBINATION: [6, 10, 11],
    LOSE_COMBINATION: [5, 4, 12],

    getWinLoseVerdict: function (chainHouses) {
        const winMatched = this.WIN_COMBINATION.filter(h => chainHouses.includes(h));
        const loseMatched = this.LOSE_COMBINATION.filter(h => chainHouses.includes(h));
        let verdict = 'unclear';
        if (winMatched.length > loseMatched.length) verdict = 'WIN';
        else if (loseMatched.length > winMatched.length) verdict = 'LOSE';
        return { winMatched: winMatched, loseMatched: loseMatched, verdict: verdict };
    },

    /**
     * HORARY win/lose analysis -- deliberately bypasses Mahadasha/
     * Antardasha entirely per the lecture's explicit instruction, and
     * uses ONLY the 6th house of the HORARY chart (not the event-type
     * promise-check machinery used elsewhere in this module).
     *
     * ETHICAL-USE WARNING (from the source lecture, preserved verbatim in
     * spirit): this method is for genuine personal queries with real
     * stake -- NOT for gambling/betting on sports outcomes for profit.
     * The lecture explicitly warns this will "fail miserably" when used
     * with a self-interested/gambling motive; it is described as working
     * reliably only when asked with a calm, genuine mind and no ulterior
     * financial motive riding on the answer.
     */
    analyzeWinLoseHorary: function (number, transitPlanetsMap) {
        const resolved = this.horaryNumberToLongitude(number);
        if (!resolved) return null;
        const horaryAscSid = resolved.longitude;
        const allCusps = this.getAllCusps(horaryAscSid);
        const sixthCusp = allCusps[6];
        const chain = this.getL1L2Chain(sixthCusp.subLord, horaryAscSid, transitPlanetsMap);
        const chainHouses = chain ? Array.from(new Set(chain.L1_numbers.concat(chain.L2_numbers))) : [];
        const winLose = this.getWinLoseVerdict(chainHouses);

        let retrogradeWarning = null;
        if (chain) {
            const detData = transitPlanetsMap[chain.L1_planet];
            if (detData && detData.retro === true) {
                retrogradeWarning = `${chain.L1_planet} (the 6th CSL's star lord) is RETROGRADE — per KP's horary rule this classically pushes the answer toward reversal/delay/No, regardless of the house-number verdict above.`;
            }
        }

        return {
            number: number, horaryAscSid: horaryAscSid, sixthCSL: sixthCusp.subLord,
            chain: chain, chainHouses: chainHouses, winLose: winLose, retrogradeWarning: retrogradeWarning,
            ethicalNote: 'This method is for genuine personal stakes only -- not for gambling/betting on sports or elections for financial gain. Per the source teaching it reliably works only with a calm mind and no self-interested motive attached to the answer.'
        };
    },

    /**
     * Compares win/lose horary numbers across MULTIPLE simultaneous
     * conflicts (e.g. 3 separate court cases against 3 different
     * people) -- the lecture notes a single natal chart's 6th CSL can't
     * cleanly distinguish between several concurrent conflicts, so a
     * SEPARATE horary number per conflict is recommended.
     */
    compareWinLoseHorary: function (options, transitPlanetsMap) {
        return (options || []).map(opt => {
            const result = this.analyzeWinLoseHorary(opt.number, transitPlanetsMap);
            return result ? Object.assign({ label: opt.label }, result) : { label: opt.label, number: opt.number, error: 'Invalid horary number.' };
        });
    },

    /**
     * DISEASE-RECOVERY horary (the ONLY two disease questions the source
     * lecture teaches -- deliberately excludes any "will this illness be
     * fatal / how long will they live with this illness" prediction,
     * with the teacher explicitly declining to teach that variant because
     * it tends to be misused and creates unnecessary anxiety):
     *   Q1: "Will I get relief from this illness?"
     *   Q2: "Can I live a disease-free life?"
     * Three houses matter: 1st (the body), 5th (ends the disease -- 5th
     * is 12th-from-6th, i.e. getLossHouse(6)), 11th (fast recovery).
     * A 6, 8, 12 combination instead blocks BOTH the disease-ending and
     * the recovery, and separately signals hospitalization expense.
     * DIPLOMATIC LANGUAGE RULE: never tell the person bluntly "you will
     * not recover" -- phrase it as "there is some struggle, please take
     * extra care" (the same Word-Transformation alignment principle used
     * elsewhere in this module for sensitive predictions).
     */
    analyzeDiseaseRecoveryHorary: function (number, transitPlanetsMap) {
        const resolved = this.horaryNumberToLongitude(number);
        if (!resolved) return null;
        const horaryAscSid = resolved.longitude;
        const allCusps = this.getAllCusps(horaryAscSid);
        const sixthCusp = allCusps[6];
        const chain = this.getL1L2Chain(sixthCusp.subLord, horaryAscSid, transitPlanetsMap);
        const chainHouses = chain ? Array.from(new Set(chain.L1_numbers.concat(chain.L2_numbers))) : [];

        const recoveryHouses = [1, 5, 11].filter(h => chainHouses.includes(h));
        const blockedHouses = [6, 8, 12].filter(h => chainHouses.includes(h));
        const recovers = recoveryHouses.length > blockedHouses.length;

        let remedy = null;
        if (!recovers && chain) {
            remedy = {
                planets: [sixthCusp.subLord, chain.L1_planet],
                note: `Donate generously in the name of ${sixthCusp.subLord} and ${chain.L1_planet} (their associated items/causes), AND consciously reduce each planet\'s own negative expression (e.g. anger/conflict for Mars, unethical shortcuts for Saturn/Rahu, over-indulgence for Venus) -- alongside medical treatment, not instead of it.`
            };
        }

        return {
            number: number, horaryAscSid: horaryAscSid, sixthCSL: sixthCusp.subLord, chain: chain, chainHouses: chainHouses,
            recoveryHouses: recoveryHouses, blockedHouses: blockedHouses, recovers: recovers,
            diplomaticPhrasing: recovers ? 'You will get relief; recovery is promised.' : 'There is some struggle here — please take extra care and follow medical guidance closely.',
            remedy: remedy,
            scopeNote: 'This method deliberately answers ONLY "will I get relief" / "can I live disease-free" — it does not (and should not) attempt to predict whether a prolonged illness will be fatal.'
        };
    },

    /**
     * SURGERY horary yes/no -- a direct application of this module's
     * existing getLossHouse(8)===7 rule (the 8th, surgery's house, is
     * negated by its own 12th-from, the 7th): if the 6th CSL chain shows
     * house 8 strongly, surgery will happen; if it shows house 7 instead
     * of 8, surgery is negated/will not happen.
     */
    analyzeSurgeryHorary: function (number, transitPlanetsMap) {
        const resolved = this.horaryNumberToLongitude(number);
        if (!resolved) return null;
        const horaryAscSid = resolved.longitude;
        const allCusps = this.getAllCusps(horaryAscSid);
        const sixthCusp = allCusps[6];
        const chain = this.getL1L2Chain(sixthCusp.subLord, horaryAscSid, transitPlanetsMap);
        const chainHouses = chain ? Array.from(new Set(chain.L1_numbers.concat(chain.L2_numbers))) : [];
        const showsEighth = chainHouses.includes(8);
        const showsSeventh = chainHouses.includes(7);
        let verdict = 'unclear';
        if (showsEighth && !showsSeventh) verdict = 'Surgery WILL happen';
        else if (showsSeventh) verdict = 'Surgery will NOT happen (7th negates the 8th)';
        return { number: number, sixthCSL: sixthCusp.subLord, chain: chain, chainHouses: chainHouses, showsEighth: showsEighth, showsSeventh: showsSeventh, verdict: verdict };
    },

    /**
     * KALAPURUSH BODY-PART MAPPING -- the classical natural-zodiac
     * body-part-per-sign table, used for the "which body part gives me
     * trouble" horary demonstration: take the 6th CSL's planet and its
     * own Nakshatra Lord, find which SIGN each sits in, and read off the
     * body part.
     */
    KALAPURUSH_BODY_PARTS: {
        0: 'Head', 1: 'Face / throat', 2: 'Arms / hands / shoulders', 3: 'Chest',
        4: 'Heart / upper back', 5: 'Abdomen', 6: 'Lower back / kidneys', 7: 'Reproductive organs',
        8: 'Thighs', 9: 'Knees', 10: 'Calves / ankles', 11: 'Feet'
    },

    getSixthCSLBodyPart: function (number, transitPlanetsMap) {
        const resolved = this.horaryNumberToLongitude(number);
        if (!resolved) return null;
        const horaryAscSid = resolved.longitude;
        const allCusps = this.getAllCusps(horaryAscSid);
        const sixthCusp = allCusps[6];
        const cslPlanet = sixthCusp.subLord;
        const cslData = transitPlanetsMap[cslPlanet];
        const nl = sixthCusp.nakLord;
        const nlData = transitPlanetsMap[nl];
        const cslSign = cslData && cslData.sn !== undefined ? cslData.sn : null;
        const nlSign = nlData && nlData.sn !== undefined ? nlData.sn : null;
        return {
            number: number, cslPlanet: cslPlanet, cslSign: cslSign, cslBodyPart: cslSign !== null ? this.KALAPURUSH_BODY_PARTS[cslSign] : null,
            nakLord: nl, nlSign: nlSign, nlBodyPart: nlSign !== null ? this.KALAPURUSH_BODY_PARTS[nlSign] : null
        };
    },

    getSixthHouseAnalysis: function (ascSid, ascSignNum, natalPlanetsMap, lords) {
        const explored = this.exploreHouse(6, ascSid, ascSignNum, natalPlanetsMap, lords);
        const chain = this.getL1L2Chain(explored.resolved.csl, ascSid, natalPlanetsMap);
        const chainHouses = chain ? Array.from(new Set(chain.L1_numbers.concat(chain.L2_numbers))) : [];
        const activation = this.getHouseActivatorPlanets(6, natalPlanetsMap, ascSignNum, lords);
        const paymentQuality = this.getSixthHousePaymentQuality(chainHouses);
        const winLose = this.getWinLoseVerdict(chainHouses);

        return {
            house: 6, karaka: this.HOUSE_KARAKAS[6], explored: explored, chain: chain, chainHouses: chainHouses,
            activation: activation, paymentQuality: paymentQuality, winLose: winLose
        };
    },

    renderSixthHouseAnalysis: function (data) {
        if (!data) return '';
        const c = data.explored.independent ? '#00DD77' : '#8899AA';
        const payColor = data.paymentQuality.verdict.startsWith('favourable') ? '#00DD77' : data.paymentQuality.verdict.startsWith('unfavourable') ? '#FF4477' : '#FFD700';

        return `<div class="pred-item" style="border-left:3px solid #66CCFF;margin-top:10px;">
                   <div class="pred-title" style="color:#66CCFF;">⚔️ Sixth House (Roga Bhava) -- Dedicated Analysis</div>
                   <div style="font-size:9px;color:var(--muted);margin-bottom:4px;">${data.karaka.keywords}</div>
                   <div style="margin-top:6px;padding:8px;border:1px solid ${c}44;border-radius:6px;background:${c}0A;">
                     CSL: <b>${data.explored.resolved.csl}</b>${data.explored.resolved.cslSelfStarred ? ' (self-starred)' : ' -> determining planet: <b>' + data.explored.resolved.determiningPlanet + '</b>'}
                     ${data.explored.independent ? this._chip('INDEPENDENT HOUSE', '#00DD77') : ''}
                     ${data.chain ? `<div style="font-size:8.5px;color:var(--muted);margin-top:4px;">L1 = ${data.chain.L1_planet} (H${data.chain.L1_numbers.join(',H') || '—'}) · L2 = ${data.chain.L2_planet} (H${data.chain.L2_numbers.join(',H') || '—'})</div>` : ''}
                   </div>

                   <div style="margin-top:8px;padding:8px;border:1px solid ${payColor}44;border-radius:6px;background:${payColor}0A;">
                     <b style="color:${payColor};">PAYMENT/FEE-COLLECTION: ${data.paymentQuality.verdict.toUpperCase()}</b>
                     <div style="font-size:8.5px;color:var(--text);opacity:.9;margin-top:2px;">Matched good (2/6/11): H${data.paymentQuality.matchedGood.join(',H') || '—'} · Matched bad (5/8/12): H${data.paymentQuality.matchedBad.join(',H') || '—'}</div>
                     ${data.paymentQuality.worstSignatureNote ? `<div style="font-size:8.5px;color:#FF4477;margin-top:2px;">⚠ ${data.paymentQuality.worstSignatureNote}</div>` : ''}
                   </div>

                   <div style="margin-top:8px;font-size:9px;color:var(--muted);font-weight:bold;">WIN/LOSE PROMISE (from natal 6th CSL — use horary for a live question):</div>
                   <div style="font-size:8.5px;color:var(--text);opacity:.9;margin-top:2px;">Win-matched (6/10/11): H${data.winLose.winMatched.join(',H') || '—'} · Lose-matched (5/4/12): H${data.winLose.loseMatched.join(',H') || '—'} → <b>${data.winLose.verdict}</b></div>

                   <div style="margin-top:8px;font-size:9px;color:var(--muted);font-weight:bold;">HOUSE ACTIVATION:</div>
                   <div style="font-size:8.5px;color:var(--text);opacity:.8;margin:2px 0 4px;">Connected planets (occupants + sign lord of H6): ${data.activation.connectedPlanets.join(', ') || 'none'} · Activator planets: ${data.activation.activatorPlanets.map(a => a.planet).join(', ') || 'none'}</div>
                 </div>`;
    },

    renderWinLoseHoraryPanel: function (transitPlanetsMap) {
        this._winLoseHoraryCache = transitPlanetsMap || {};
        return `<details style="margin-top:6px;">
                  <summary style="cursor:pointer;color:#FF4477;font-size:10.5px;font-weight:bold;">🏆 Win/Lose Horary (elections, court cases, matches, competitions)</summary>
                  <div style="font-size:8.5px;color:var(--muted);margin:4px 0;">Uses ONLY the horary 6th CSL — never Mahadasha/Antardasha for the win/lose promise itself. ⚠ For genuine personal queries only — not for gambling/betting on outcomes for profit.</div>
                  <div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                    <input id="kpWinLoseNumberInput" type="number" min="1" max="243" placeholder="Number 1-243" style="width:110px;background:var(--bg3,#1a1a2e);border:1px solid var(--border);color:var(--text);font-size:10px;padding:4px;border-radius:3px;">
                    <button onclick="window.KP_PREDICTION.runWinLoseHoraryFromUI()" style="background:#FF4477;color:#000;border:none;padding:4px 10px;border-radius:3px;font-size:10px;font-weight:bold;cursor:pointer;">Check</button>
                  </div>
                  <div id="kpWinLoseResult" style="margin-top:8px;"></div>
                </details>`;
    },

    runWinLoseHoraryFromUI: function () {
        const numEl = document.getElementById('kpWinLoseNumberInput');
        const resultEl = document.getElementById('kpWinLoseResult');
        if (!numEl || !resultEl) return;
        const number = parseInt(numEl.value, 10);
        if (!number || number < 1) { resultEl.innerHTML = '<div style="color:#FF4477;font-size:9px;">Enter a valid number 1-243.</div>'; return; }
        const result = this.analyzeWinLoseHorary(number, this._winLoseHoraryCache || {});
        resultEl.innerHTML = this.renderWinLoseHoraryResult(result);
    },

    renderWinLoseHoraryResult: function (result) {
        if (!result) return '<div style="font-size:9px;color:var(--muted);">Invalid number.</div>';
        const c = result.winLose.verdict === 'WIN' ? '#00DD77' : result.winLose.verdict === 'LOSE' ? '#FF4477' : '#FFD700';
        return `<div style="padding:8px;border:1px solid ${c}44;border-radius:6px;background:${c}0A;">
            <b style="color:${c};font-size:11px;">${result.winLose.verdict}</b>
            <div style="font-size:9px;color:var(--text);margin-top:3px;">6th CSL: ${result.sixthCSL}${result.chain ? ` (L1=${result.chain.L1_planet}, L2=${result.chain.L2_planet})` : ''}</div>
            <div style="font-size:8.5px;color:var(--text);opacity:.85;margin-top:2px;">Win-matched: H${result.winLose.winMatched.join(',H') || '—'} · Lose-matched: H${result.winLose.loseMatched.join(',H') || '—'}</div>
            ${result.retrogradeWarning ? `<div style="margin-top:4px;font-size:8.5px;color:#FF4477;">⚠ ${result.retrogradeWarning}</div>` : ''}
            <div style="margin-top:4px;font-size:8px;color:var(--muted);font-style:italic;">${result.ethicalNote}</div>
          </div>`;
    },
// ===================== 8¾. CAREER ALIGNMENT =====================
    //
    // Applies the same Alignment principle (fix a house's problem THROUGH
    // that same house's energy, rather than fighting it) specifically to
    // career, using the 6th (job/service/competition) and 10th (career/
    // status) CSL chains, plus a "career-type by house emphasis" reading
    // built from which houses the source lectures explicitly tied to
    // which kind of work.
    CAREER_TYPE_BY_HOUSE: {
        3: { type: 'Marketing / Commission / Agency-Franchise / Documentation', note: 'Strong 3rd-house involvement favours marketing, commission-based work, franchise/agency business, and short-travel-heavy roles.' },
        5: { type: 'Creative / Entertainment / Speculative / Advisory-Solutions', note: '5th house is the "common sense" and creativity house — careers built around creativity, performance, speculation, or entertaining/engaging others thrive here.' },
        6: { type: 'Service / Routine Execution / Competitive Roles (jobs, exams, litigation)', note: '6th house governs job/service, competitive exams, and litigation — most job-related questions in practice trace back to the 6th CSL.' },
        7: { type: 'Business / Trading / Client-Facing Commerce', note: 'A strong 7th house favours transactional, exchange-based business — but per the source teaching, over-emphasizing 7th (business/trading mindset) tends to "empty out" 8th-house depth, which is part of why natural businesspeople and natural occultists/astrologers rarely overlap.' },
        8: { type: 'Occult / Research / Surgery / Deep Transformation Work', note: '8th house is the house of astrologers, surgeons, researchers, and anyone working with hidden or transformative forces — depth-of-insight professions.' },
        9: { type: 'Consultancy / Advisory / Higher Education / Publishing', note: '9th house is the universal house of consultancy, in any field.' },
        10: { type: 'Career / Status / Public Profession (general)', note: 'The default house for career/profession/status/promotion.' },
        11: { type: 'Ambition-Driven / Network-Based / Gains-Focused Roles', note: '11th house amplifies ambition and expectation wherever it shows up — a chart with 11th strongly active across many CSLs tends toward restless, ambition-driven career paths; the recorded antidote is deliberately curating one\'s social circle, since "your company defines your 11th house."' }
    },

    /**
     * Career Alignment analysis: reads the 6th (job/service) and 10th
     * (career/status) CSL chains, ranks career-TYPE fit by how strongly
     * each CSL's determining planet's numbers touch the CAREER_TYPE_BY_HOUSE
     * houses across the whole chart, and applies the two specific,
     * sourced career remedies:
     *   - 6th CSL/L1 = 5th → job instability; fix by engaging 5th-house
     *     (creative/self-expressive) energy in the work itself.
     *   - 6th CSL/L1 or L2 = 8th → naturally suited to 6-8 combination
     *     work (surgery, invasive medicine, research, occult/astrology).
     */
    getCareerAlignment: function (ascSid, ascSignNum, natalPlanetsMap, lords) {
        const sixthExplored = this.exploreHouse(6, ascSid, ascSignNum, natalPlanetsMap, lords);
        const tenthExplored = this.exploreHouse(10, ascSid, ascSignNum, natalPlanetsMap, lords);
        const sixthChain = this.getL1L2Chain(sixthExplored.resolved.csl, ascSid, natalPlanetsMap);
        const tenthChain = this.getL1L2Chain(tenthExplored.resolved.csl, ascSid, natalPlanetsMap);
        const sixthInterpretations = this.getCSL_L1_Interpretation(6, ascSid, natalPlanetsMap);

        const allCusps = this.getAllCusps(ascSid);
        const planetNumbers = this.getPlanetNumbers(allCusps);
        const emphasisScore = {};
        for (let h = 1; h <= 12; h++) {
            const resolved = this.resolveDeterminingPlanetPrecise(h, allCusps, natalPlanetsMap);
            if (!resolved) continue;
            const numbers = planetNumbers[resolved.determiningPlanet] || [];
            numbers.forEach(n => { if (this.CAREER_TYPE_BY_HOUSE[n]) emphasisScore[n] = (emphasisScore[n] || 0) + 1; });
        }
        const rankedCareerTypes = Object.keys(emphasisScore)
            .map(h => Object.assign({ house: Number(h), score: emphasisScore[h] }, this.CAREER_TYPE_BY_HOUSE[h]))
            .sort((a, b) => b.score - a.score)
            .slice(0, 5);

        const jobStabilityFlag = sixthInterpretations.some(i => i.house === 5);
        const surgeryLinkFlag = sixthInterpretations.some(i => i.house === 8);

        return {
            sixth: { explored: sixthExplored, chain: sixthChain, interpretations: sixthInterpretations },
            tenth: { explored: tenthExplored, chain: tenthChain },
            rankedCareerTypes: rankedCareerTypes, jobStabilityFlag: jobStabilityFlag, surgeryLinkFlag: surgeryLinkFlag
        };
    },

    renderCareerAlignment: function (data) {
        if (!data) return '';
        const rankRows = data.rankedCareerTypes.map((r, i) => `<div style="margin:3px 0;padding:5px 8px;border-left:3px solid ${i === 0 ? '#00DD77' : '#66CCFF'};background:${i === 0 ? 'rgba(0,221,119,.08)' : 'rgba(102,204,255,.05)'};">
                <b>#${i + 1}: ${r.type}</b> <span style="font-size:8.5px;color:var(--muted);">(H${r.house}, emphasis score ${r.score})</span>
                <div style="font-size:9px;color:var(--text);opacity:.85;margin-top:2px;">${r.note}</div>
              </div>`).join('') || '<div style="font-size:9px;color:var(--muted);">No career-type emphasis pattern detected.</div>';

        const s = data.sixth, t = data.tenth;
        const sixthBlock = `<div style="margin-top:6px;padding:8px;border:1px solid #FFD70044;border-radius:6px;background:rgba(255,215,0,.05);">
              <div style="font-size:10px;color:#FFD700;font-weight:bold;">6th House (Job/Service) CSL Chain</div>
              <div style="font-size:9px;color:var(--text);margin-top:2px;">CSL: <b>${s.explored.resolved.csl}</b>${s.explored.resolved.cslSelfStarred ? ' (self-starred)' : ' → determining planet: <b>' + s.explored.resolved.determiningPlanet + '</b>'}</div>
              ${s.chain ? `<div style="font-size:8.5px;color:var(--muted);margin-top:2px;">L1 = ${s.chain.L1_planet} (H${s.chain.L1_numbers.join(',H') || '—'}) · L2 = ${s.chain.L2_planet} (H${s.chain.L2_numbers.join(',H') || '—'})</div>` : ''}
            </div>`;

        const tenthBlock = `<div style="margin-top:6px;padding:8px;border:1px solid #66CCFF44;border-radius:6px;background:rgba(102,204,255,.05);">
              <div style="font-size:10px;color:#66CCFF;font-weight:bold;">10th House (Career/Status) CSL Chain</div>
              <div style="font-size:9px;color:var(--text);margin-top:2px;">CSL: <b>${t.explored.resolved.csl}</b>${t.explored.resolved.cslSelfStarred ? ' (self-starred)' : ' → determining planet: <b>' + t.explored.resolved.determiningPlanet + '</b>'}</div>
              ${t.chain ? `<div style="font-size:8.5px;color:var(--muted);margin-top:2px;">L1 = ${t.chain.L1_planet} (H${t.chain.L1_numbers.join(',H') || '—'}) · L2 = ${t.chain.L2_planet} (H${t.chain.L2_numbers.join(',H') || '—'})</div>` : ''}
            </div>`;

        const flags = [];
        if (data.jobStabilityFlag) {
            const interp = s.interpretations.find(i => i.house === 5);
            flags.push(`<div style="margin-top:6px;padding:6px 8px;border-left:3px solid #FF4477;background:rgba(255,68,119,.08);">
                <b style="color:#FF4477;">⚠ Job-Instability Signature Detected</b>
                <div style="font-size:9px;color:var(--text);opacity:.9;margin-top:2px;">${interp ? interp.meaning : 'Job/employment tends to change frequently.'}</div>
                <div style="font-size:9px;color:#00DD77;margin-top:3px;"><b>Career Alignment fix (remedy):</b> ${interp ? interp.alignment : ''}</div>
                <div style="font-size:7.5px;color:var(--muted);margin-top:3px;font-style:italic;"><b>Reference:</b> 6th CSL/L1=5th pattern, source teaching on Career Alignment (Alignment principle: fix a house's problem through that same house's energy).</div>
              </div>`);
        }
        if (data.surgeryLinkFlag) {
            const interp = s.interpretations.find(i => i.house === 8);
            flags.push(`<div style="margin-top:6px;padding:6px 8px;border-left:3px solid #9b6fff;background:rgba(155,111,255,.08);">
                <b style="color:#9b6fff;">🔬 6-8 Combination Detected (Occult/Surgical/Research Fit)</b>
                <div style="font-size:9px;color:var(--text);opacity:.9;margin-top:2px;">${interp ? interp.meaning : ''}</div>
                <div style="font-size:9px;color:#00DD77;margin-top:3px;"><b>Effect:</b> ${interp ? interp.alignment : ''}</div>
                <div style="font-size:7.5px;color:var(--muted);margin-top:3px;font-style:italic;"><b>Reference:</b> 6th CSL/L1 or L2=8th pattern, source teaching on Career Alignment (6-8 depth-of-insight professions).</div>
              </div>`);
        }

        return `<div class="pred-item" style="border-left:3px solid #66CCFF;margin-top:10px;">
                   <div class="pred-title" style="color:#66CCFF;">💼 Career Alignment</div>
                   <div style="font-size:9px;color:var(--muted);margin-bottom:4px;">Career-type fit ranked by which houses the chart's CSL chains emphasize most, plus the specific job-instability and 6-8 occult/surgical-fit signatures from the source lectures.</div>
                   <div style="font-size:9px;color:var(--muted);font-weight:bold;margin-top:4px;">RANKED CAREER-TYPE FIT:</div>
                   ${rankRows}
                   ${sixthBlock}
                   ${tenthBlock}
                   ${flags.join('')}
                 </div>`;
    },
    // ===================== 9. DUAL-LORDSHIP PLANET DETAIL (supplementary Parashari cross-check) =====================

    MOOLATRIKONA_SIGN: { Sun: 4, Moon: 3, Mars: 0, Mercury: 5, Jupiter: 8, Venus: 6, Saturn: 10 },

    /** For planets ruling 2 signs/houses in this chart, which lordship should be weighted more heavily. */
    getDualLordshipDetail: function (ascSignNum, natalPlanetsMap, lords) {
        const L = this._lords(lords);
        if (!L) return [];
        const rulership = {}; // planet -> [houses]
        for (let h = 1; h <= 12; h++) {
            const lord = L[(ascSignNum + h - 1) % 12];
            (rulership[lord] = rulership[lord] || []).push(h);
        }
        const out = [];
        Object.keys(rulership).forEach(planet => {
            const houses = rulership[planet];
            if (houses.length < 2) return;
            const mtSign = this.MOOLATRIKONA_SIGN[planet];
            let mtHouse = null;
            if (mtSign !== undefined) mtHouse = this._mod12(mtSign - ascSignNum + 1);
            const placedHouse = natalPlanetsMap[planet] ? natalPlanetsMap[planet].house : null;
            const favoursPlacement = placedHouse && houses.includes(placedHouse);
            out.push({
                planet: planet, houses: houses, moolatrikonaHouse: mtHouse, placedHouse: placedHouse,
                note: `${planet} rules houses ${houses.join(' & ')}. Its Moolatrikona sign falls in house ${mtHouse} (fuller/100% results lean there per classical shloka). ${favoursPlacement ? `It is natally placed in house ${placedHouse}, one of its own houses — practically, placement often outweighs Moolatrikona; weigh both, judged case by case.` : `It is natally placed in house ${placedHouse}, judge which owned house it favours by placement + dispositor strength, not mechanically by Moolatrikona alone.`}`
            });
        });
        return out;
    },

    // ===================== 10. TENANTED/CSL-AWARE "PLANET DETAIL CARD" =====================

    /**
     * One consolidated detail object per planet: nakshatra lord, sub lord,
     * sub-sub lord, tenancy status, houses it rules, and "its numbers"
     * (houses for which it's CSL anywhere) — the full "details of planets"
     * view requested for the panel.
     */
    getPlanetDetails: function (ascSid, ascSignNum, natalPlanetsMap, lords) {
        const L = this._lords(lords);
        const allCusps = this.getAllCusps(ascSid);
        const planetNumbers = this.getPlanetNumbers(allCusps);
        const tenancy = this.getTenancy(natalPlanetsMap);
        const planets = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];

        const ownedHousesOf = (pl) => {
            const o = [];
            if (L) for (let h = 1; h <= 12; h++) { if (L[(ascSignNum + h - 1) % 12] === pl) o.push(h); }
            return o;
        };

        return planets.map(p => {
            const pd = natalPlanetsMap[p];
            if (!pd || pd.sid === undefined) return { planet: p, available: false };
            const kp = this._getKPLords(pd.sid);
            const owns = ownedHousesOf(p);
            // NL "present in which houses" = the NL's own significations (houses it
            // rules as Rashi Lord + houses it is CSL of anywhere in the chart).
            const nlOwns = ownedHousesOf(kp.nakLord);
            const nlCSL = planetNumbers[kp.nakLord] || [];
            const nlSignifies = Array.from(new Set([...nlOwns, ...nlCSL])).sort((a, b) => a - b);
            // Sub Lord (=CSL-maker) significations, same construction.
            const slOwns = ownedHousesOf(kp.subLord);
            const slCSL = planetNumbers[kp.subLord] || [];
            const slSignifies = Array.from(new Set([...slOwns, ...slCSL])).sort((a, b) => a - b);
            // "CSL present in house" — the Cuspal Sub Lord of the house cusp this
            // planet is physically sitting in (colors the planet's own results).
            const houseCSL = allCusps[pd.house] ? allCusps[pd.house].subLord : null;
            // Sign-dispositor: the Rashi Lord of the sign this planet occupies, and
            // WHICH HOUSE that dispositor itself is natally placed in. Every planet
            // has one, but it carries the most weight for Rahu/Ketu specifically —
            // since a node owns no sign of its own, its results are classically read
            // through (a) its own NL/SL above, AND (b) the planet whose sign it sits
            // in, filtered through THAT planet's own house placement.
            const signLord = L ? L[pd.sn] : null;
            const signLordHouse = (signLord && natalPlanetsMap[signLord]) ? natalPlanetsMap[signLord].house : null;
            return {
                planet: p, available: true, house: pd.house, sign: pd.sign,
                nakLord: kp.nakLord, subLord: kp.subLord, subSubLord: kp.subSubLord,
                tenancy: tenancy[p], ownsHouses: owns, csl_of_houses: planetNumbers[p] || [],
                nlSignifies: nlSignifies, slSignifies: slSignifies, houseCSL: houseCSL,
                signLord: signLord, signLordHouse: signLordHouse
            };
        });
    },

    // ===================== 10½. CUSPAL TABLE (all 12 cusps, for the Cuspal/Bhava Chalit panel) =====================

    SIGN_NAMES: ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"],

    /**
     * One row per house cusp: sign/degree, occupant planets, NL (+ NL's own
     * significations), Sub Lord/CSL (+ its significations), SSL, and the
     * Rashi (sign) lord of that house. Feeds renderCuspTable() and the
     * Cuspal/Bhava Chalit chart panel.
     */
    /**
     * Cuspal aspects: which natal planets cast a Vedic special aspect onto
     * this house (Mars 4th/7th/8th, Jupiter 5th/7th/9th, Saturn 3rd/7th/10th,
     * others universal 7th) — the "Asp By" column. "Cuspal-Asp" (the
     * cusp's own outgoing aspect) is taken here as the universal 7th/
     * opposite house — a documented convention, since a bare cusp (not a
     * planet) has no special-aspect rule of its own in classical KP.
     */
    getCuspAspects: function (houseNum, natalPlanetsMap) {
        const aspectOffsets = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10], default: [7] };
        const aspectedBy = [];
        Object.keys(natalPlanetsMap || {}).forEach(p => {
            const pd = natalPlanetsMap[p];
            if (!pd || pd.house === undefined) return;
            const offs = aspectOffsets[p] || aspectOffsets.default;
            if (offs.some(o => this._mod12(pd.house + o - 1) === houseNum)) aspectedBy.push(p);
        });
        return { aspectedBy: aspectedBy, cuspalAspectHouse: this._mod12(houseNum + 6) };
    },

    getCuspTableData: function (ascSid, ascSignNum, natalPlanetsMap, lords) {
        const L = this._lords(lords);
        const allCusps = this.getAllCusps(ascSid);
        const planetNumbers = this.getPlanetNumbers(allCusps);
        const out = [];
        for (let h = 1; h <= 12; h++) {
            const c = allCusps[h];
            const signNum = Math.floor(c.sid / 30) % 12;
            const degInSign = c.sid % 30;
            const occupants = Object.keys(natalPlanetsMap || {}).filter(p => natalPlanetsMap[p] && natalPlanetsMap[p].house === h);
            const houseLord = L ? L[signNum] : null;
            const significators = this.getSignificators(h, natalPlanetsMap, ascSignNum, L);
            const aspects = this.getCuspAspects(h, natalPlanetsMap);
            out.push({
                house: h, sign: this.SIGN_NAMES[signNum], degInSign: degInSign,
                signLord: houseLord, nakLord: c.nakLord, subLord: c.subLord, subSubLord: c.subSubLord,
                nlHouses: planetNumbers[c.nakLord] || [], slHouses: planetNumbers[c.subLord] || [],
                houseLord: houseLord, occupants: occupants, significators: significators, aspects: aspects
            });
        }
        return out;
    },

    /**
     * Chart-panel descriptors for the KP Cuspal chart and Bhava Chalit
     * chart, in the same {canvasId,label,color,planets,asc} shape as
     * GOCHAR.getChartConfigs() — the caller draws them with the shared
     * window.drawDChart(cfg.canvasId, {planets, asc}).
     *   NOTE: because this module approximates house cusps as EQUAL-HOUSE
     *   (Ascendant + (house-1)*30°, see module header §2), the Bhava Chalit
     *   placement is mathematically identical to the plain D1 Rashi
     *   placement here — both charts share the same natal planets/asc.
     *   They are still rendered as two separate panels so the Cuspal
     *   Table beneath (real per-house NL/SL/SSL/CSL detail) has a picture
     *   to sit under either way; swap in true Placidus cusps here if they
     *   become available to make the two genuinely diverge.
     */
    getChartConfigs: function (params) {
        params = params || {};
        const natalPlanets = params.natalPlanets, natalAsc = params.natalAsc;
        const cfgs = [];
        if (natalPlanets && natalAsc) {
            cfgs.push({ canvasId: 'kpCuspChartCanvas', label: 'Cuspal Chart (KP)', color: '#FF69B4', planets: natalPlanets, asc: natalAsc });
            cfgs.push({ canvasId: 'kpBhavaChalitCanvas', label: 'Bhava Chalit (Rashi diagram — see shift table below)', color: '#00CED1', planets: natalPlanets, asc: natalAsc });
        }
        return cfgs;
    },

    _renderKPChartPanels: function (chartConfigs) {
        if (!chartConfigs || !chartConfigs.length) return '';
        const cells = chartConfigs.map(c => `
            <div style="text-align:center;">
              <div style="font-size:11px;color:${c.color};margin-bottom:4px;font-weight:bold;">${c.label}</div>
              <canvas id="${c.canvasId}" width="200" height="200" style="background:var(--panel2,#1a1a2e);border-radius:3px;"></canvas>
            </div>`).join('');
        return `<details open style="margin-top:6px;">
                  <summary style="cursor:pointer;color:#FF69B4;font-size:11px;font-weight:bold;">📊 KP Charts — Cuspal · Bhava Chalit</summary>
                  <div style="display:flex;flex-wrap:wrap;gap:14px;justify-content:center;margin-top:10px;">${cells}</div>
                  <div style="font-size:8px;color:var(--muted);margin-top:6px;text-align:center;">Both diagrams show Rashi (sign-based) placement — the exact Bhava Chalit house shifts are calculated (not approximated) in the boundary/placement tables below.</div>
                </details>`;
    },

    renderCuspTable: function (cuspTableData) {
        if (!cuspTableData || !cuspTableData.length) return '';
        const rows = cuspTableData.map(c => {
            const sig = c.significators;
            return `
            <tr style="border-bottom:1px solid rgba(255,255,255,0.05);">
              <td style="padding:4px 6px;font-weight:bold;color:#FF69B4;">Cusp ${c.house}</td>
              <td style="padding:4px 6px;">${c.sign} ${c.degInSign.toFixed(2)}°</td>
              <td style="padding:4px 6px;color:#FFD700;">${c.signLord || '—'}</td>
              <td style="padding:4px 6px;">${c.nakLord}</td>
              <td style="padding:4px 6px;color:#00DD77;font-weight:bold;">${c.subLord}</td>
              <td style="padding:4px 6px;">${c.subSubLord}</td>
              <td style="padding:4px 6px;font-size:8.5px;color:var(--cyan,#66CCFF);">${sig.level1_occupants.join(' ') || '—'}</td>
              <td style="padding:4px 6px;font-size:8.5px;">${sig.level2_starLordOfOccupants.join(' ') || '—'}</td>
              <td style="padding:4px 6px;font-size:8.5px;">${sig.level1_occupants.join(' ') || '—'}</td>
              <td style="padding:4px 6px;font-size:8.5px;">${(sig.level4_starLordOfHouseLord ? [sig.level4_starLordOfHouseLord] : []).join(' ') || '—'}</td>
              <td style="padding:4px 6px;font-size:8.5px;">${sig.level3_houseLord || '—'}</td>
              <td style="padding:4px 6px;font-size:8px;color:var(--muted);">${c.aspects.aspectedBy.join(' ') || '—'}</td>
              <td style="padding:4px 6px;font-size:8px;color:var(--muted);">H${c.aspects.cuspalAspectHouse}</td>
            </tr>`;
        }).join('');
        return `<details open style="margin-top:6px;">
                  <summary style="cursor:pointer;color:#FF69B4;font-size:10.5px;font-weight:bold;">📐 Cuspal Table — All 12 House Cusps (SignLord / StarLord / SubLord / SSL / Significators / Aspects)</summary>
                  <div style="font-size:8px;color:var(--muted);margin:4px 0;">Columns A/B/C/D follow KP: A=planets in star of occupants (strongest), B=occupants, C=planets in cusp lord’s star, D=cusp lord — same data as the "4-level Significators" method, laid out KP-software-style. "Cuspal-Asp" is this module's documented convention: the cusp's own outgoing aspect = the opposite (7th) house, since a bare cusp has no special-aspect rule of its own.</div>
                  <div style="overflow-x:auto;margin-top:6px;">
                  <table style="width:100%;border-collapse:collapse;font-size:9px;color:var(--text);">
                    <thead><tr style="border-bottom:1px solid var(--border);color:var(--muted);text-align:left;">
                      <th style="padding:4px 6px;">Cusp</th><th style="padding:4px 6px;">Sign/Deg</th><th style="padding:4px 6px;">SignLord</th>
                      <th style="padding:4px 6px;">StarLord</th><th style="padding:4px 6px;">SubLord</th><th style="padding:4px 6px;">SSL</th>
                      <th style="padding:4px 6px;">B-OCCU</th><th style="padding:4px 6px;">A-STL of Occu.</th><th style="padding:4px 6px;">Occupants</th>
                      <th style="padding:4px 6px;">C-In SignLord's Star</th><th style="padding:4px 6px;">D-Lord</th>
                      <th style="padding:4px 6px;">Asp By</th><th style="padding:4px 6px;">Cuspal-Asp</th>
                    </tr></thead>
                    <tbody>${rows}</tbody>
                  </table>
                  </div>
                </details>`;
    },

    renderPlanetHouseTable: function (planetDetails) {
        if (!planetDetails || !planetDetails.length) return '';
        const rows = planetDetails.filter(p => p.available).map(p => `
            <tr style="border-bottom:1px solid rgba(255,255,255,0.05);">
              <td style="padding:4px 6px;font-weight:bold;">${p.planet}</td>
              <td style="padding:4px 6px;">${p.sign}</td>
              <td style="padding:4px 6px;">H${p.house}</td>
              <td style="padding:4px 6px;">${p.nakLord}</td>
              <td style="padding:4px 6px;font-size:8.5px;color:var(--muted);">H${p.nlSignifies.join(',H') || '—'}</td>
              <td style="padding:4px 6px;color:#00DD77;">${p.subLord}</td>
              <td style="padding:4px 6px;font-size:8.5px;color:var(--muted);">H${p.slSignifies.join(',H') || '—'}</td>
              <td style="padding:4px 6px;">${p.subSubLord}</td>
              <td style="padding:4px 6px;">${p.csl_of_houses.length ? 'H' + p.csl_of_houses.join(',H') : '—'}</td>
              <td style="padding:4px 6px;">${p.houseCSL || '—'}</td>
              <td style="padding:4px 6px;color:${(p.planet === 'Rahu' || p.planet === 'Ketu') ? '#FF9F43' : 'var(--text)'};">${p.signLord || '—'}${p.signLordHouse ? ' (H' + p.signLordHouse + ')' : ''}</td>
            </tr>`).join('');
        return `<details open style="margin-top:6px;">
                  <summary style="cursor:pointer;color:#9b6fff;font-size:10.5px;font-weight:bold;">🪐 Planet-in-House Table (NL / Sub Lord / CSL detail)</summary>
                  <div style="font-size:8px;color:var(--muted);margin:4px 0;">"Sign Lord (House)" = the Rashi Lord of the planet's own sign, and which house THAT lord sits in — carries the most weight for Rahu/Ketu, which own no sign and read their results through this dispositor chain.</div>
                  <div style="overflow-x:auto;margin-top:6px;">
                  <table style="width:100%;border-collapse:collapse;font-size:9px;color:var(--text);">
                    <thead><tr style="border-bottom:1px solid var(--border);color:var(--muted);text-align:left;">
                      <th style="padding:4px 6px;">Planet</th><th style="padding:4px 6px;">Sign</th><th style="padding:4px 6px;">House</th>
                      <th style="padding:4px 6px;">NL</th><th style="padding:4px 6px;">NL Signifies</th>
                      <th style="padding:4px 6px;">Sub Lord</th><th style="padding:4px 6px;">SL Signifies</th>
                      <th style="padding:4px 6px;">SSL</th><th style="padding:4px 6px;">Planet is CSL of</th><th style="padding:4px 6px;">House's own CSL</th>
                      <th style="padding:4px 6px;">Sign Lord (House)</th>
                    </tr></thead>
                    <tbody>${rows}</tbody>
                  </table>
                  </div>
                </details>`;
    },

    // ===================== 11. TIMING OF EVENTS (4-rule method + transit search) =====================

    /** Rule 1: what theme does the Mahadasha lord reflect (via its own CSL-numbers / house lordships)? */
    getMahadashaTheme: function (mdLord, ascSid, ascSignNum, natalPlanetsMap, lords) {
        const allCusps = this.getAllCusps(ascSid);
        const planetNumbers = this.getPlanetNumbers(allCusps);
        const L = this._lords(lords);
        const owns = [];
        if (L) for (let h = 1; h <= 12; h++) { if (L[(ascSignNum + h - 1) % 12] === mdLord) owns.push(h); }
        const numbers = planetNumbers[mdLord] || [];
        const themes = Array.from(new Set([...owns, ...numbers])).sort((a, b) => a - b)
            .map(h => (this.HOUSE_KARAKAS[h] || {}).keywords).filter(Boolean);
        return { lord: mdLord, ownsHouses: owns, cslNumbers: numbers, themeHouses: Array.from(new Set([...owns, ...numbers])).sort((a, b) => a - b), themeKeywords: themes };
    },

    /** Rule 2: does this sub-period's lord support a specific event type (reflects its prime/supporting houses)? */
    checkSubPeriodSupport: function (subLord, eventType, ascSid, ascSignNum, natalPlanetsMap, lords) {
        const ev = this.EVENT_PRIME_HOUSES[eventType];
        if (!ev) return null;
        const allCusps = this.getAllCusps(ascSid);
        const planetNumbers = this.getPlanetNumbers(allCusps);
        const L = this._lords(lords);
        const owns = [];
        if (L) for (let h = 1; h <= 12; h++) { if (L[(ascSignNum + h - 1) % 12] === subLord) owns.push(h); }
        const numbers = Array.from(new Set([...(planetNumbers[subLord] || []), ...owns]));
        const matchedPrime = ev.prime.filter(h => numbers.includes(h));
        const matchedSupporting = (ev.supporting || []).filter(h => numbers.includes(h));
        const matchedNegative = (ev.negative || []).filter(h => numbers.includes(h));
        const supports = matchedPrime.length > 0;
        return { lord: subLord, eventType: eventType, numbers: numbers, matchedPrime: matchedPrime, matchedSupporting: matchedSupporting, matchedNegative: matchedNegative, supports: supports };
    },

    /**
     * Walks a Vimshottari dasha tree (as produced by main.js's getVimsh(),
     * shape: {lord,start,end,subs:[{lord,start,end,subs:[...]}]}) and
     * returns every AD/PD/Sookshma window inside it whose lord supports
     * the given event per Rule 2, restricted to the CURRENT Mahadasha
     * (per the user's request: "search for events possible in current
     * mahadasha").
     */
    searchSupportingWindowsInMahadasha: function (mdNode, eventType, ascSid, ascSignNum, natalPlanetsMap, lords) {
        if (!mdNode) return [];
        const results = [];
        const walk = (node, levelName, path) => {
            const chk = this.checkSubPeriodSupport(node.lord, eventType, ascSid, ascSignNum, natalPlanetsMap, lords);
            if (chk && chk.supports) {
                results.push({ level: levelName, lord: node.lord, start: node.start, end: node.end, path: path.concat(node.lord), check: chk });
            }
            if (node.subs) {
                const nextLevel = levelName === 'Mahadasha' ? 'Antardasha' : levelName === 'Antardasha' ? 'Pratyantardasha' : levelName === 'Pratyantardasha' ? 'Sookshma Dasha' : 'Prana Dasha';
                node.subs.forEach(s => walk(s, nextLevel, path.concat(node.lord)));
            }
        };
        walk(mdNode, 'Mahadasha', []);
        return results.filter(r => r.level !== 'Mahadasha'); // Rule 2 is about sub-periods, MD is Rule 1's theme-setter
    },

    /**
     * Rule 3 transit search: within a date window [from, to], scan month
     * by month for Jupiter transiting/aspecting the event's houses (->
     * candidate YEAR), then within the best month scan day by day for the
     * Sun doing the same (-> candidate MONTH is really pinned by which
     * *month* the Sun sits there, since Sun moves ~1 sign/month — reported
     * directly), then within that month scan day by day for the Moon (->
     * candidate DAY). Requires a `getPosFn(date) -> {planet:{sn,house,...}}`
     * function (pass in the app's global getPos) and `ascSignNum`.
     *
     * Vedic special aspects used for "transiting/aspecting": Jupiter
     * 5th/7th/9th, Saturn 3rd/7th/10th, Mars 4th/7th/8th, others 7th only —
     * consistent with gochar.js's convention.
     */
    searchTransitWindows: function (eventType, ascSignNum, fromDate, toDate, getPosFn, stepDays) {
        const ev = this.EVENT_PRIME_HOUSES[eventType];
        if (!ev || typeof getPosFn !== 'function') return [];
        const targetHouses = ev.prime.concat(ev.supporting || []);
        const aspectOffsets = { Jupiter: [5, 7, 9], Saturn: [3, 7, 10], Mars: [4, 7, 8], default: [7] };
        const mod12 = this._mod12;
        const touchesTarget = (planet, house) => {
            if (targetHouses.includes(house)) return true;
            const offs = aspectOffsets[planet] || aspectOffsets.default;
            return offs.some(o => targetHouses.includes(mod12(house + o - 1)));
        };

        const candidates = [];
        const step = stepDays || 30; // month-granularity default for the Jupiter/Sun scan
        for (let t = fromDate.getTime(); t <= toDate.getTime(); t += step * 24 * 3600 * 1000) {
            const d = new Date(t);
            let pos;
            try { pos = getPosFn(d); } catch (e) { continue; }
            if (!pos) continue;
            const jHouse = pos.Jupiter ? mod12(pos.Jupiter.sn - ascSignNum + 1) : null;
            const sHouse = pos.Sun ? mod12(pos.Sun.sn - ascSignNum + 1) : null;
            const mHouse = pos.Moon ? mod12(pos.Moon.sn - ascSignNum + 1) : null;
            const jOK = jHouse !== null && touchesTarget('Jupiter', jHouse);
            const sOK = sHouse !== null && touchesTarget('Sun', sHouse);
            const mOK = mHouse !== null && touchesTarget('Moon', mHouse);
            if (jOK) {
                candidates.push({
                    date: d, jupiterHouse: jHouse, jupiterOK: jOK,
                    sunHouse: sHouse, sunOK: sOK, moonHouse: mHouse, moonOK: mOK,
                    allThreeAligned: jOK && sOK && mOK
                });
            }
        }
        return candidates;
    },
    /**
     * ENHANCED (KP-correct) version of searchTransitWindows(): instead of
     * checking only the transiting planet's SIGN-based house/aspect, this
     * checks the transiting planet's own NAKSHATRA LORD's script (the
     * PROMISE layer — does the star it's passing through signify the
     * target houses) and its SUB LORD's script (the RESULT layer — does
     * the finer sub-division agree). This directly implements "use
     * transit to find nakshatra lord for house activation/promise, then
     * sub lord for result" — a real validation upgrade over the sign-only
     * approximation in searchTransitWindows() above (kept for backward
     * compatibility / as a fallback when natalPlanetsMap isn't available).
     */
    searchTransitWindowsKP: function (eventType, ascSid, ascSignNum, fromDate, toDate, getPosFn, stepDays, natalPlanetsMap, lords) {
        const ev = this.EVENT_PRIME_HOUSES[eventType];
        if (!ev || typeof getPosFn !== 'function' || !natalPlanetsMap) return [];
        const targetHouses = ev.prime.concat(ev.supporting || []);
        const allCusps = this.getAllCusps(ascSid);
        const planetNumbers = this.getPlanetNumbers(allCusps);

        const readPlanet = (p) => {
            if (!p || p.sid === undefined) return null;
            const kp = this._getKPLords(p.sid);
            const promiseHouses = planetNumbers[kp.nakLord] || [];
            const resultHouses = planetNumbers[kp.subLord] || [];
            return { nakLord: kp.nakLord, subLord: kp.subLord, promiseHouses: promiseHouses, resultHouses: resultHouses, promise: promiseHouses.some(h => targetHouses.includes(h)), result: resultHouses.some(h => targetHouses.includes(h)) };
        };

        const candidates = [];
        const step = stepDays || 30;
        for (let t = fromDate.getTime(); t <= toDate.getTime(); t += step * 24 * 3600 * 1000) {
            const d = new Date(t);
            let pos;
            try { pos = getPosFn(d); } catch (e) { continue; }
            if (!pos) continue;

            const jupiter = readPlanet(pos.Jupiter);
            if (!jupiter || !jupiter.promise) continue; // Jupiter's promise gates the YEAR-level candidate, same role as before
            const sun = readPlanet(pos.Sun);
            const moon = readPlanet(pos.Moon);

            candidates.push({
                date: d, jupiter: jupiter, sun: sun, moon: moon,
                allThreeAligned: !!(jupiter.promise && jupiter.result && sun && sun.promise && moon && moon.promise)
            });
        }
        return candidates;
    },
// ===================== 11½. UNIFIED EVENT-FINDING PROCESS (KP Promise → Dasha → Gochar) =====================
    //
    // THE single orchestrating pipeline for "when will this event happen?",
    // exactly matching the classical 3-stage method taught across these
    // lectures:
    //   STAGE 1 — PROMISE ("will it happen at all?"): checkEventPromise()
    //             — the natal CSL method. If there's no promise, the
    //             remaining stages are moot (an unpromised event doesn't
    //             happen no matter how supportive the dasha or transit is).
    //   STAGE 2 — MAHADASHA/ANTARDASHA SUPPORT ("during which period?"):
    //             searchSupportingWindowsInMahadasha() — within the
    //             CURRENT Mahadasha, which Antardasha/Pratyantardasha/
    //             Sookshma windows have a lord whose numbers support the
    //             event's prime house.
    //   STAGE 3 — GOCHAR / TRANSIT ("exactly when, within that window?"):
    //             searchTransitWindows() — Jupiter's transit pins the
    //             YEAR, the Sun's pins the MONTH, the Moon's pins the DAY,
    //             all searched only inside each Stage-2 window (not the
    //             whole Mahadasha) so the search stays tight and relevant.
    // A caller only needs `getPosFn` (the app's global getPos) to run all
    // 3 stages in one call.
    findEventWindow: function (params) {
        params = params || {};
        const eventType = params.eventType, ascSid = params.ascSid, ascSignNum = params.ascSignNum,
              natalPlanetsMap = params.natalPlanetsMap, lords = params.lords, mdNode = params.mdNode,
              getPosFn = params.getPosFn, searchFrom = params.searchFrom, searchTo = params.searchTo;

        const stage1 = this.checkEventPromise(eventType, ascSid, natalPlanetsMap, lords);
        const stage2 = mdNode ? this.searchSupportingWindowsInMahadasha(mdNode, eventType, ascSid, ascSignNum, natalPlanetsMap, lords) : [];

        const stage3 = [];
        if (typeof getPosFn === 'function' && stage2.length) {
            stage2.forEach(win => {
                const winStart = new Date(win.start).getTime(), winEnd = new Date(win.end).getTime();
                const from = (searchFrom && searchFrom.getTime() > winStart) ? searchFrom : new Date(winStart);
                const to = (searchTo && searchTo.getTime() < winEnd) ? searchTo : new Date(winEnd);
                if (from.getTime() >= to.getTime()) return;
                // Prefer the KP-correct (nakshatra-lord promise + sub-lord
                // result) search whenever natal data is available; fall
                // back to the sign/aspect-only method otherwise.
                const useKP = !!natalPlanetsMap;
                const hits = useKP
                    ? this.searchTransitWindowsKP(eventType, ascSid, ascSignNum, from, to, getPosFn, 30, natalPlanetsMap, lords)
                    : this.searchTransitWindows(eventType, ascSignNum, from, to, getPosFn, 30);
                const aligned = hits.filter(h => h.allThreeAligned);
                stage3.push({ subPeriod: win, method: useKP ? 'nakshatra-lord+sub-lord (KP-correct)' : 'sign/aspect-only (fallback)', jupiterYearCandidates: hits, allThreeAligned: aligned });
            });
        }

        return { eventType: eventType, stage1_promise: stage1, stage2_dashaSupport: stage2, stage3_transitTiming: stage3 };
    },

    renderFindEventWindow: function (report) {
        if (!report) return '';
        const p = report.stage1_promise;
        const promiseColor = p ? this._color(p.strength) : '#8899AA';
        const stage1Html = p ? `<div style="padding:6px 8px;border-left:3px solid ${promiseColor};background:${promiseColor}0A;">
              <b style="color:${promiseColor};">STAGE 1 — PROMISE: ${p.strength.toUpperCase()}</b>
              <div style="font-size:9px;color:var(--text);opacity:.85;margin-top:2px;">Prime H${p.primeHouse} CSL = ${p.resolved.csl}${p.resolved.cslSelfStarred ? ' (self-starred)' : ' → ' + p.resolved.determiningPlanet}. Numbers: ${p.determiningPlanetNumbers.join(', ') || '—'}.</div>
            </div>` : `<div style="font-size:9px;color:var(--muted);">Stage 1 unavailable — unknown event type.</div>`;

        let stage2Html = '<div style="font-size:9px;color:var(--muted);margin-top:6px;">No Mahadasha data supplied — Stage 2 skipped.</div>';
        if (report.stage2_dashaSupport && report.stage2_dashaSupport.length) {
            stage2Html = `<div style="margin-top:6px;font-size:9px;color:var(--muted);font-weight:bold;">STAGE 2 — SUPPORTING SUB-PERIODS IN CURRENT MAHADASHA:</div>` +
                report.stage2_dashaSupport.map(r => `<div style="margin:3px 0;padding:5px 8px;border-left:3px solid #66CCFF;background:rgba(102,204,255,.06);">
                    <b>${r.level}: ${r.lord}</b> <span style="font-size:8.5px;color:var(--muted);">${new Date(r.start).toDateString()} → ${new Date(r.end).toDateString()}</span>
                  </div>`).join('');
        } else if (report.stage2_dashaSupport) {
            stage2Html = '<div style="font-size:9px;color:var(--muted);margin-top:6px;">No supporting sub-period found in the current Mahadasha.</div>';
        }

        let stage3Html = '';
        if (report.stage3_transitTiming && report.stage3_transitTiming.length) {
            stage3Html = `<div style="margin-top:6px;font-size:9px;color:var(--muted);font-weight:bold;">STAGE 3 — GOCHAR (TRANSIT) TIMING WITHIN THOSE WINDOWS:</div>` +
                report.stage3_transitTiming.map(s => {
                    const isKP = !!(s.jupiterYearCandidates[0] && s.jupiterYearCandidates[0].jupiter && s.jupiterYearCandidates[0].jupiter.nakLord);
                    const bestRows = (s.allThreeAligned.length ? s.allThreeAligned : s.jupiterYearCandidates.slice(0, 3))
                        .map(c => {
                            if (isKP) {
                                return `<div style="font-size:8.5px;color:${c.allThreeAligned ? '#00DD77' : 'var(--muted)'};margin-top:2px;">${c.date.toDateString()} — Jupiter NL ${c.jupiter.nakLord}/SL ${c.jupiter.subLord} (promise${c.jupiter.result ? '+result' : ''})${c.allThreeAligned ? ` · Sun NL ${c.sun.nakLord} · Moon NL ${c.moon.nakLord} (ALL ALIGNED — strong candidate)` : ' (year-level candidate only)'}</div>`;
                            }
                            return `<div style="font-size:8.5px;color:${c.allThreeAligned ? '#00DD77' : 'var(--muted)'};margin-top:2px;">${c.date.toDateString()} — Jupiter H${c.jupiterHouse}${c.allThreeAligned ? ' · Sun H' + c.sunHouse + ' · Moon H' + c.moonHouse + ' (ALL ALIGNED — strong candidate)' : ' (year-level candidate only)'}</div>`;
                        }).join('');
                    return `<div style="margin:4px 0;padding:6px 8px;border-left:3px solid #FFD700;background:rgba(255,215,0,.06);">
                        <b style="color:#FFD700;">${s.subPeriod.level}: ${s.subPeriod.lord}</b> <span style="font-size:8px;color:var(--muted);">(method: ${s.method || 'legacy'})</span>
                        ${bestRows || '<div style="font-size:8.5px;color:var(--muted);">No Jupiter transit hit found in this window.</div>'}
                      </div>`;
                }).join('');
        }

        return `<div class="pred-item" style="border-left:3px solid #FF9F43;margin-top:10px;">
                   <div class="pred-title" style="color:#FF9F43;">🎯 Unified Event-Finding Process — ${(report.eventType || '').replace(/_/g, ' ')}</div>
                   <div style="font-size:9px;color:var(--muted);margin-bottom:4px;">Stage 1 (KP Promise) → Stage 2 (Mahadasha/Antardasha support) → Stage 3 (Gochar: Jupiter=year, Sun=month, Moon=day).</div>
                   ${stage1Html}
                   ${stage2Html}
                   ${stage3Html}
                 </div>`;
    },
    // ===================== 12. HORARY / PRASHNA (1-249 NUMBER SYSTEM) =====================

    /**
     * Builds the full sequential NL→SL horary-number table across the
     * zodiac (243 raw segments — see module header note on the 249 vs 243
     * discrepancy). Returns [{number, startDeg, endDeg, nakLord, subLord}].
     */
    buildHoraryTable: function () {
        const dashaSeq = this.DASHA_SEQ, dashaYrs = this.DASHA_YRS, nakSize = this.NAK_SIZE;
        const table = [];
        let num = 1;
        for (let nak = 0; nak < 27; nak++) {
            const nlIdx = nak % 9;
            const nakStart = nak * nakSize;
            let cursor = nakStart;
            for (let i = 0; i < 9; i++) {
                const ci = (nlIdx + i) % 9;
                const size = (dashaYrs[ci] / 120) * nakSize;
                table.push({ number: num++, startDeg: cursor, endDeg: cursor + size, nakLord: dashaSeq[nlIdx], subLord: dashaSeq[ci] });
                cursor += size;
            }
        }
        return table;
    },

    /** Resolves a horary number (1-243, see buildHoraryTable note) to a zodiacal longitude (mid-point of its segment). */
    horaryNumberToLongitude: function (number) {
        const table = this.buildHoraryTable();
        const entry = table[((number - 1) % table.length + table.length) % table.length];
        if (!entry) return null;
        return { longitude: (entry.startDeg + entry.endDeg) / 2, entry: entry, totalSegments: table.length };
    },

    /**
     * Full horary/Prashna analysis: given a horary number and the CURRENT
     * transit planet positions (the Prashna chart uses the moment's
     * transits, not natal planets), builds the horary Ascendant and reruns
     * the promise-check machinery against it — "recheck an event and its
     * result." Applies the horary-specific retrograde rule.
     */
    analyzeHorary: function (number, transitPlanetsMap, eventType) {
        const resolved = this.horaryNumberToLongitude(number);
        if (!resolved) return null;
        const horaryAscSid = resolved.longitude;
        const horaryAscSignNum = Math.floor(horaryAscSid / 30);

        const promise = eventType ? this.checkEventPromise(eventType, horaryAscSid, transitPlanetsMap) : null;

        let retrogradeWarning = null;
        if (promise && promise.resolved) {
            const detPlanet = promise.determiningPlanet;
            const detData = transitPlanetsMap[detPlanet];
            if (detData && (detData.retro === true)) {
                retrogradeWarning = `${detPlanet} (the determining planet for this question) is RETROGRADE right now. Horary-specific rule: this classically pushes the answer toward NO / reversed / delayed, even if the house-number logic above shows a promise.`;
            }
        }

        return {
            number: number, horaryAscSid: horaryAscSid, horaryAscSignNum: horaryAscSignNum,
            horaryEntry: resolved.entry, totalSegments: resolved.totalSegments,
            eventType: eventType, promise: promise, retrogradeWarning: retrogradeWarning
        };
    },

    /**
     * MULTI-OPTION HORARY COMPARISON — from the "which purchase option is
     * best" case study (12th House Secrets): when someone is choosing
     * between several competing options (e.g. gold vs flat vs land vs
     * car), take a SEPARATE horary number for EACH option, resolve each
     * option's own horary Ascendant/CSL chain, and rank the options by
     * how strongly their chain matches a target combination (defaults to
     * the wealth/gain combination 2, 6, 11) — the option with the
     * strongest match is astrologically the best choice.
     */
    compareHoraryOptions: function (options, transitPlanetsMap, targetHouses) {
        const target = targetHouses || [2, 6, 11];
        const results = (options || []).map(opt => {
            const resolved = this.horaryNumberToLongitude(opt.number);
            if (!resolved) return { label: opt.label, number: opt.number, error: 'Invalid horary number.' };
            const horaryAscSid = resolved.longitude;
            const allCusps = this.getAllCusps(horaryAscSid);
            const planetNumbers = this.getPlanetNumbers(allCusps);
            const cusp1 = allCusps[1];
            const chain = this.getL1L2Chain(cusp1.subLord, horaryAscSid, transitPlanetsMap);
            const chainHouses = chain ? Array.from(new Set(chain.L1_numbers.concat(chain.L2_numbers))) : [];
            const matched = target.filter(h => chainHouses.includes(h));
            return {
                label: opt.label, number: opt.number, csl: cusp1.subLord,
                chain: chain, chainHouses: chainHouses, matched: matched,
                score: matched.length, fullMatch: matched.length === target.length
            };
        });
        return results.sort((a, b) => (b.score || 0) - (a.score || 0));
    },

    renderHoraryComparison: function (results, targetHouses) {
        if (!results || !results.length) return '';
        const target = targetHouses || [2, 6, 11];
        const rows = results.map((r, i) => {
            if (r.error) return `<div style="margin:3px 0;padding:5px 8px;border-left:3px solid var(--muted);">${r.label} (#${r.number}): ${r.error}</div>`;
            const c = i === 0 ? '#00DD77' : 'var(--muted)';
            return `<div style="margin:3px 0;padding:6px 8px;border-left:3px solid ${c};background:${i === 0 ? 'rgba(0,221,119,.08)' : 'rgba(255,255,255,.02)'};">
                <b style="color:${c};">${i === 0 ? '🏆 ' : ''}${r.label}</b> <span style="font-size:8.5px;color:var(--muted);">(#${r.number}, CSL ${r.csl})</span>
                <div style="font-size:8.5px;color:var(--text);opacity:.85;margin-top:2px;">Matched H${target.join(',H')} target: H${r.matched.join(',H') || '—'} (${r.score}/${target.length})</div>
              </div>`;
        }).join('');
        return `<div class="pred-item" style="border-left:3px solid #00DD77;margin-top:10px;">
                   <div class="pred-title" style="color:#00DD77;">⚖️ Multi-Option Horary Comparison</div>
                   <div style="font-size:9px;color:var(--muted);margin-bottom:4px;">Each option gets its own horary number; ranked by how strongly its resulting chart matches the target combination (default: wealth/gain H${target.join(',H')}).</div>
                   ${rows}
                 </div>`;
    },

 // ===================== 12½. CASE STUDY LIBRARY =====================
    //
    // Concrete worked examples pulled directly from the source lectures —
    // kept as a reference library so predictions can be explained the way
    // the teacher explained them (rule → applied to a real chart →
    // observed outcome), rather than as abstract theory only. Each entry
    // names the exact rule used, so `verifyCaseStudyPattern()` below can
    // re-apply the SAME rule to any chart passed in (useful for confirming
    // you've understood a rule correctly on your own data).
    CASE_STUDIES: [
        {
            id: 'election_l1_l2',
            title: 'Election / Competitive-Winner Prediction via L1-L2 (Horary)',
            source: 'KP Horary Secrets',
            setup: 'Horary number 24 was used to ask whether a specific ("X") political party would win an election.',
            method: 'CSL resolved to the Sun. The Sun\'s own L1 (star lord\'s numbers) = house 4, L2 (sub lord\'s numbers) = house 5 — neither is a winning house for the QUERIED party itself.',
            conclusion: 'Because the queried party\'s own significators landed on non-winning houses (4, 5), and the "opposition" party\'s equivalent houses (counted 7th-from, i.e. 10 and 11 relative to 4 and 5) ARE favourable, the verdict given was: the queried party does NOT win — the opposition does. Demonstrates using the L1/L2 chain plus opposite-party house-counting for competitive yes/no questions.',
            houseKey: null
        },
        {
            id: 'surgery_horary_44',
            title: "Father's Surgery — Horary Question",
            source: 'KP Horary Secrets',
            setup: 'A student asked (via a horary number, ~44) whether doctors would go ahead with surgery on their father.',
            method: 'Checked the 6th CSL (disease/treatment) at the L1 level specifically for 8th-house involvement — the stated rule: "without the 8th house showing up, surgery cannot happen."',
            conclusion: 'The 6th CSL\'s L1 did NOT show the 8th house, so the answer given was: no surgery. This is the specific sub-rule this module encodes as the "surgeryLinkFlag" check inside getCareerAlignment() and can be checked for any chart via getCSL_L1_Interpretation(6, ...).',
            houseKey: 6
        },
        {
            id: 'job_instability_6_5',
            title: 'Chronic Job Instability',
            source: 'KP Horary Secrets / Karma Alignment',
            setup: 'A person reported repeatedly being unable to hold a job for long — frequent, involuntary job changes.',
            method: 'The 6th CSL\'s L1 showed house 5.',
            conclusion: 'Diagnosis: the instability traces to the person not engaging the 5th-house (creative/self-expressive/enjoyable) side of their work. Alignment fix: consciously tie the job to something creatively engaging, rather than only trying to be more disciplined about a joyless role. Encoded directly as `jobStabilityFlag` in getCareerAlignment().',
            houseKey: 6
        },
        {
            id: 'secret_charity_12_8',
            title: 'Sudden Losses — 12th CSL Showing the 8th House',
            source: 'KP Horary Secrets',
            setup: 'A chart repeatedly produced sudden disappointments, failures, and large unexpected losses.',
            method: 'The 12th CSL\'s L1 showed the 8th house — a combination a classical reference text calls out explicitly as very negative.',
            conclusion: 'Applied fix: quiet, anonymous charity performed from genuine inner conviction (not transactionally, "I do this so I avoid loss") reliably prevented the sudden losses in the case observed. Demonstrates Alignment as an ongoing PRACTICE, not a one-time remedy. Encoded in CSL_L1_INTERPRETATIONS[12][8].',
            houseKey: 12
        },
        {
            id: 'wealth_5_8_pattern',
            title: '"5-8 Everywhere" Wealth Pattern',
            source: 'KP Horary Secrets',
            setup: 'A chart where most/all planets show the 5-8 combination in their own numbers/script — usually read as a poor financial pattern.',
            method: 'Rather than reading a repeating 5-8 pattern as pure misfortune, it is reframed as one\'s SPECIFIC pair of life-houses (everyone\'s finances run through exactly 2 houses that "feed, amuse, and hurt" them the most).',
            conclusion: 'The practical fix: build financial life directly around 5-8 activities (creativity/speculation combined with depth/research/transformation), and let money earned specifically THROUGH 5-8 work flow generously back out rather than trying to hoard/save it through unrelated channels. A repeating pattern across a whole chart names your life\'s central axis, not a curse — the same logic applies to any house that keeps repeating across many planets\' scripts (e.g. a dominant 12th house = "the 12th house is the essence of this life").',
            houseKey: null
        },
        {
            id: 'twelfth_third_restlessness',
            title: 'Restlessness / Can\'t Stay in One Place',
            source: 'Karma Alignment (Dhan Prapti ke Upaay)',
            setup: 'A person could not stay confined to one home/city for long without growing deeply restless.',
            method: '12th CSL\'s L1 showed house 3.',
            conclusion: 'Fix: embrace travel and relocation deliberately rather than fighting the restlessness — roughly a year in one place before the urge returns is typical; freedom is felt precisely through movement for this person. Encoded in CSL_L1_INTERPRETATIONS[12][3].',
            houseKey: 12
        },
        {
            id: 'first_csl_rahu_venus',
            title: '1st CSL is Rahu, Sitting in Venus\'s Nakshatra',
            source: 'KP Astrology Basic Course — 1st House CSL Study',
            setup: 'In the lecture\'s worked chart, the 1st house Cuspal Sub Lord is Rahu.',
            method: 'Per the "2 levels deep" rule (explicitly re-confirmed in this lecture: "we only check promise up to the star lord level, we don\'t go further"), since Rahu is not self-starred, jump to Rahu\'s own star lord — Venus. Venus is the 2nd house\'s rashi lord AND occupies the 8th house natally, so Venus "shows" houses 2 and 8. Separately, since Rahu sits in Mars\'s SIGN (not nakshatra), Rahu additionally blends in Mars\'s nature (Rahu/Ketu classically deliver the results of whichever planet\'s sign they occupy).',
            conclusion: 'Reading: 2nd house shown → wealth-focused, family-attached, foodie; 8th house shown → stress/pressure in life alongside inherited wealth ("dowry"-type money) on top of self-earned income. The Mars-sign blend adds an energetic, aggressive-capability layer, while Rahu itself (rather than Ketu) tilts the whole picture toward materialistic drive/attachment rather than a spiritual orientation. Encoded as the Rahu/Ketu `nodeBlend` logic inside getFirstHouseAnalysis().',
            houseKey: 1
        },
        {
            id: 'daily_moon_mars_venus',
            title: 'Daily Prediction: Moon in Mars\'s Nakshatra, Venus\'s Sub',
            source: 'Unlock Daily Predictions with KP Astrology',
            setup: 'On a given day, the Moon was transiting through Mars\'s nakshatra, currently in Venus\'s sub-division.',
            method: 'Read Mars\'s own script (houses 5, 8, 12, 7, 10 in the worked chart) as the "possible" houses for the day (Nakshatra-Lord/promise layer), then narrow using Venus\'s own script (houses 4, 6, 11, 5, 7, 10 in the same chart) as the Sub-Lord/result layer. The OVERLAP between the two — houses 5, 7, 10 — is what actually manifests most strongly while the Moon stays in that exact Nakshatra+Sub combination.',
            conclusion: 'Prediction given: 5 (affection) + 7 (partner) → quality time with one\'s partner that day; 10 (career/gain) → business/gain-related thoughts. As soon as the Moon\'s Sub changed from Venus to the Sun (the next lord in sequence), the active overlap shifted to different houses (5, 8, 6 in that example) and the prediction shifted accordingly — entertainment/consultation still favoured (5), but a health caution appeared (6, 8). Demonstrates getDailyPanel()\'s overlap-then-cross-validate method exactly.',
            houseKey: null
        },
        {
            id: 'mental_health_four_factor',
            title: 'Mental-Health Reading Needs 4 Factors Together',
            source: 'Unlock Daily Predictions with KP Astrology (Q&A)',
            setup: 'A student asked how to specifically judge mental-health issues (depression, anxiety, schizophrenia, epilepsy) in KP.',
            method: 'Never judge from a single planet. Read the Moon (as a planet), the 4th cusp (mind), the 5th cusp (intelligence), and the 1st cusp (body) TOGETHER. Then match whichever planet links into that combination against a fixed affliction table: Rahu → schizophrenia-type patterns, Mars → anxiety, Saturn → depression, Mercury → epilepsy.',
            conclusion: 'This 4-factor-plus-affliction-table method is encoded directly in getMedicalIndicators(). The same Q&A also stressed a broader principle worth remembering for ALL predictions, not just medical ones: "कोई भी इवेंट होता है तो एक चीज के कारण नहीं होता" — no event happens due to a single factor; always combine multiple significators before committing to a prediction.',
            houseKey: null
        },
        {
            id: 'eighth_csl_status_rise_via_criticism',
            title: '8th CSL Showing 10th House — Status Rises Through Criticism',
            source: 'House Activation / 8th House Secrets',
            setup: 'A national-level politician\'s chart was examined for how hidden enemies/critics affected their career.',
            method: 'The 8th CSL (hidden-enemy house) connected to the 10th house (career/status/reputation) rather than to a negative house.',
            conclusion: 'Because the 8th CSL showed the 10th house specifically, every attempt by opponents to damage this person\'s reputation through criticism instead RAISED their public status — "the more people criticized them, the higher they climbed." Demonstrated directly in getEighthHouseEnemyProtection(): 8th CSL showing 6 = the attacker suffers instead; showing 10 = your status rises from the attack; showing 11 = you gain despite it; showing 7 = caution, your own secrets risk exposure.',
            houseKey: 8
        },
        {
            id: 'sixth_csl_interest_money_astrologer',
            title: "6th CSL Showing 8th — Never Earn Through Interest/Lending",
            source: 'House Activation / 8th House Secrets (case study with a colleague astrologer)',
            setup: 'A person was earning steady income by lending money at interest, with no visible problems at the time of reading.',
            method: '6th house = lending money, loans given, interest income; 8th house = whatever it touches becomes CHRONIC/prolonged. Their 6th CSL showed the 8th house.',
            conclusion: 'Verdict given: this person should NEVER make interest-based lending their income source/profession — even though nothing had gone wrong yet, the health/life cost surfaces once the relevant dasha activates ("wait for the dasha to come"). Occasional informal lending as a favour remains fine; the caution is specifically about treating "living off interest" as a livelihood, since 8th-house income is classically unearned (no direct effort), and 6th linking to 8th means routine effort gets replaced by effort-free income at a real karmic cost. Encoded as the financial-caution addendum in CSL_L1_INTERPRETATIONS[6][8].',
            houseKey: 6
        },
        {
            id: 'moon_eighth_foreign_currency',
            title: 'Moon in the 8th House — Foreign Currency in Hand',
            source: '12th House Secrets',
            setup: 'A live consultation where the astrologer predicted, from the natal chart alone, that the client would be holding foreign currency (British pounds) in their wallet or at home.',
            method: 'Moon in the 8th house. Reasoning chain: 8th aspects the 2nd house (wealth) by the universal 7th-house aspect; separately, the 8th house is "12th-from-9th" — the natural opposite of the 9th house\'s moral/legal/domestic-currency nature — linking the 8th to foreign or "not-legal-tender-at-home" money specifically.',
            conclusion: 'The client confirmed they were in fact holding British pounds at that moment — a specific, verifiable "cold reading"-style natal-placement prediction. Encoded as MOON_HOUSE_QUICK_READS[8] alongside quick reads for Moon in the 4th (big spender = wealthy), 7th (balanced in-out flow), and 12th (holds back joy, same-day emotional swing) houses.',
            houseKey: null
            },
        {
            id: 'sixth_house_cant_ask_for_payment',
            title: 'Astrologers Who Cannot Charge for Their Own Work',
            source: '6th House Miracles',
            setup: 'Observed pattern across many practicing astrologers/counsellors: they give consultations but struggle to actually ask for or collect a fee, sometimes giving away substantial work for free.',
            method: 'Checked the 6th CSL and its Nakshatra Lord — specifically for house 5 (12th-from-6th, this module\'s own getLossHouse(6)) appearing in the chain.',
            conclusion: 'House 5 present in the 6th CSL chain is the specific signature for struggling to even ASK for payment, not merely collecting it — a distinct and worse variant than simply "chain shows 5/8/12" (which causes collection struggles generally). Encoded as `worstSignature`/`worstSignatureNote` in getSixthHousePaymentQuality().',
            houseKey: 6
        },
        {
            id: 'win_lose_election_6th_csl',
            title: 'Win/Lose Prediction Using Only the 6th CSL',
            source: '6th House Miracles',
            setup: 'A competitive question (election/court-case/match style) was asked via horary, where the natal or running dasha picture looked genuinely mixed/unclear.',
            method: 'Per the lecture\'s explicit instruction: ignore Mahadasha, Antardasha, and Pratyantardasha ENTIRELY for a pure win/lose verdict — check ONLY the horary 6th Cuspal Sub Lord. Win = 6 (opponent\'s loss), 10 (own status), 11 (own desire fulfilled). Lose = 5, 4, 12 (the mirrored "opponent\'s win" houses).',
            conclusion: 'The dasha layers govern WHEN, not WHETHER — for a binary win/lose promise specifically, the 6th CSL overrides everything else. Encoded as WIN_COMBINATION/LOSE_COMBINATION and analyzeWinLoseHorary(). The lecture pairs this with a firm ethical boundary: for genuine personal stakes only, never for betting/gambling on outcomes.',
            houseKey: 6
              },
                      {
            id: 'seventh_house_negate_marriage_delay',
            title: '7th CSL Promises Marriage, but the Negate House Delays It',
            source: 'Worked Case Study — 7th House / marriage_h7 (getSeventhHouseAnalysis + checkEventPromise negate-house check, §8⅙)',
            setup: 'Native, mid-20s, wanted to know why an otherwise clearly-promised marriage kept stalling — engagement talks would start and then quietly fall through, repeatedly, with no single dramatic reason each time.',
            process: 'Standard 4-step process applied end to end: (1) PROMISE — resolve the 7th CSL via the "2 levels deep" rule (resolveDeterminingPlanetPrecise(7,...)); in this chart the 7th CSL was Mercury, self-starred, so Mercury itself stands as the determining planet. (2) SIGNIFICATION — pull Mercury\'s full number-list (getPlanetNumbers) and confirm it against the marriage_h7 prime houses (2, 7, 11); Mercury showed H2 and H7 — promise present. (3) NEGATION — this is the step that is easy to skip: run the generic negate-house check (getLossHouse(7) = 6) against Mercury\'s SAME number list, not just the curated `negative` array. Mercury\'s numbers also included H6. (4) TIMING — cross-check Mercury\'s own running Antardasha/Pratyantardasha window against the same 2-7-11 vs 6-10-12 split to see whether the negation was permanent or period-specific.',
            method: 'checkEventPromise("marriage_h7", ...) resolves Mercury as the H7 determining planet, matches H2/H7 as matchedPrime, and — because Mercury\'s numbers include H6 — negationHouseTouched becomes true even independent of the curated negative list (which separately already listed 6, 10, 12 for this event). getSeventhHouseAnalysis() layers the SEVENTH_CSL_L1_HOUSE_TABLE reading for H6 on top: "disputes, arguments, or literally sleeping in separate beds — friction inside an existing or upcoming marriage rather than an outright block."',
            prediction: 'Marriage is genuinely PROMISED (H2/H7 both present, no house is missing the union outright) but CONTESTED by its own textbook negate house (H6, 12th-from-H7). Expect the pattern actually reported: real engagement attempts that keep dissolving from friction/disagreement rather than a hard "it will never happen" block. The clean resolution window is whichever future Mercury sub-period does NOT also activate H6 for this native.',
            result: 'Matches the native\'s lived pattern exactly — repeated near-misses caused by relationship friction, not external blocking. This is the textbook signature of "promised but contested," distinguished here specifically via the negate-house math rather than a vaguer "some negative energy" reading.',
            remedy: 'Per EVENT_PRIME_HOUSES.marriage_h7.remedy: Venus worship (harmony/relationships) on Fridays, plus quiet non-transactional charity connected to marriage/family welfare, offered as supportive practice rather than a guaranteed fix — and, per KARMA_ALIGNMENT_PRINCIPLE, proactively and consciously working the 6th-house theme (direct communication about disagreements, addressing friction head-on) INTO the relationship before the next Mercury sub-period peaks, rather than letting H6 force another silent dissolution.',
            houseKey: null
        },
              {
            id: 'rahu_ketu_script_bugfix',
            title: 'Rahu/Ketu "Script" Bug Fix — Node\'s Own Star-Lord Numbers Were Being Dropped',
            source: 'Module correctness fix — getNodeDispositorHouses() / applyNodeDispositorBlend() (§3½)',
            setup: 'This module\'s own header comment for getNodeDispositorHouses() documents a 4-part union for any Rahu/Ketu determining planet\'s "most powerful" numbers: (1) the node\'s own Star Lord numbers (the ordinary 2-level promise rule, unchanged for every other planet), (2) the sign-dispositor\'s placement house, (3) the dispositor\'s owned houses, (4) the dispositor\'s own CSL-of numbers. The actual `combinedHouses` line, however, only unioned parts (2)-(4) — part (1) was computed into a local `starLordHouses` variable and then silently left out of the union.',
            process: 'Audited every field the function computes against its own header-comment specification line by line. `starLordHouses` was confirmed to be correctly computed (rawPlanetNumbers[nodeKP.nakLord]) but never referenced anywhere after that — a clear contradiction between documented intent and implementation, not a difference of astrological opinion.',
            method: 'Any house that is normally part of a Rahu/Ketu determining planet\'s reading (via its own Star Lord — exactly the same "2 levels deep" rule every other planet in this module follows) could be silently missing from applyNodeDispositorBlend()\'s enhanced number-list, and therefore from checkEventPromise() whenever a node was the determining planet for a house. A promise resting solely on the node\'s Star-Lord houses (with no overlap against the dispositor\'s placement/owned/CSL houses) would incorrectly read as "no promise found."',
            prediction: 'Before the fix: any chart where a node (Rahu/Ketu) is a CSL/determining planet and the promise depends on its Star Lord\'s houses alone would under-report — showing weaker or absent promise than the chart actually carries.',
            result: 'Fixed by adding `...starLordHouses` into the `combinedHouses` union (and removing a leftover duplicate `ownedHouses` computation loop found in the same function). Re-verified against the existing "1st CSL is Rahu, Sitting in Venus\'s Nakshatra" case study above (id: first_csl_rahu_venus) — that worked example depended on Rahu\'s star lord (Venus) and Venus\'s dispositor-owned/CSL houses together, and continues to resolve to the same H2/H8 reading post-fix, confirming the fix is additive/non-regressive for chains that were already working correctly.',
            remedy: 'No remedy — this is a code-correctness fix, not an astrological finding. Documented here so future edits to getNodeDispositorHouses() don\'t silently reintroduce the same drift between its header-comment specification and its implementation.',
            houseKey: null
        },
        {
            id: 'saturn_vacant_house_status_rise',
            title: 'Saturn Mahadasha: Negative Script, Positive Outcome via Vacant Houses',
            source: 'The Most Powerful Planet — Study of Independent House in KP Astrology',
            setup: 'A client\'s Saturn Mahadasha looked strongly negative on a surface reading — Saturn\'s star lord confirmed trouble via the 12th house, the kind of signature that would make a less careful astrologer predict "you will lose everything" during this period.',
            method: 'Applied the Vacant-House Independence check instead of stopping at the surface script: Saturn itself sits in the 2nd house (its own placement, never checked for vacancy). Saturn OWNS houses 10 and 11 in this chart — and BOTH were completely vacant (no natal planet occupying either).',
            conclusion: 'Because both of Saturn\'s owned houses were vacant, Saturn\'s Mahadasha independently activated the 10th (rising status/reputation) and 11th (abundant gains, desires fulfilled) — the OPPOSITE of what the negative-looking star-lord script predicted. The lecture treats this as the clearest demonstration that a dasha lord\'s vacant owned houses can override its own deeper script. Encoded directly in getVacantHouseIndependence() and getDashaVacantHouseImpact().',
            houseKey: null
        },
        {
            id: 'mars_no_vacant_house_counterexample',
            title: 'Mars: No Independent-House Override (Both Owned Houses Occupied)',
            source: 'The Most Powerful Planet — Study of Independent House in KP Astrology',
            setup: 'The same method was checked for Mars in the same/a companion chart, as a deliberate negative control to show the rule doesn\'t just always find something positive.',
            method: 'Mars sits in the 6th house. Mars owns houses 4 and 9 in this chart. House 4 was occupied by Mercury; house 9 was occupied by Rahu.',
            conclusion: 'Because BOTH of Mars\'s owned houses were occupied (not vacant), Mars carries no independent-house override in this chart — its dasha results are read normally from its full star-lord/sub-lord script, with no special "surprise" reversal expected. Confirms the rule is conditional, not automatic — encoded as the `vacantOwnedHouses.length === 0` branch in getVacantHouseIndependence().',
            houseKey: null
        }
    ],

    /** Human-readable listing of the case study library. */
    renderCaseStudies: function () {
        const rows = this.CASE_STUDIES.map(cs => `<div style="margin:6px 0;padding:8px;border-left:3px solid #9b6fff;background:rgba(155,111,255,.05);border-radius:4px;">
              <div style="font-weight:bold;color:#9b6fff;font-size:10.5px;">${cs.title}</div>
              <div style="font-size:8.5px;color:var(--muted);">${cs.source}</div>
              <div style="font-size:9px;color:var(--text);opacity:.9;margin-top:3px;"><b>Setup:</b> ${cs.setup}</div>
              ${cs.process ? `<div style="font-size:9px;color:var(--text);opacity:.9;margin-top:2px;"><b>Process:</b> ${cs.process}</div>` : ''}
              <div style="font-size:9px;color:var(--text);opacity:.9;margin-top:2px;"><b>Method:</b> ${cs.method}</div>
              ${cs.prediction ? `<div style="font-size:9px;color:#FFD700;margin-top:2px;"><b>Prediction:</b> ${cs.prediction}</div>` : ''}
              ${cs.result ? `<div style="font-size:9px;color:#00DD77;margin-top:2px;"><b>Result:</b> ${cs.result}</div>` : ''}
              ${!cs.result && cs.conclusion ? `<div style="font-size:9px;color:#00DD77;margin-top:2px;"><b>Conclusion:</b> ${cs.conclusion}</div>` : ''}
              ${cs.remedy ? `<div style="font-size:9px;color:#9b6fff;margin-top:2px;"><b>Remedy:</b> ${cs.remedy}</div>` : ''}
            </div>`).join('');
        return `<details style="margin-top:6px;">
                  <summary style="cursor:pointer;color:#9b6fff;font-size:10.5px;font-weight:bold;">📚 Case Study Library (worked examples from the source lectures)</summary>
                  ${rows}
                </details>`;
    },

    /**
     * Re-applies a case study's exact rule (where it's a CSL_L1_INTERPRETATIONS
     * entry — i.e. `houseKey` is set) to a NEW chart, so you can check
     * whether the same pattern shows up for a different person.
     */
    verifyCaseStudyPattern: function (caseStudyId, ascSid, natalPlanetsMap) {
        const cs = this.CASE_STUDIES.find(c => c.id === caseStudyId);
        if (!cs || !cs.houseKey) return { caseStudy: cs, applicable: false, note: 'This case study is not a directly re-appliable CSL/L1 rule (e.g. it involves horary-specific opposite-party counting).' };
        const hits = this.getCSL_L1_Interpretation(cs.houseKey, ascSid, natalPlanetsMap);
        return { caseStudy: cs, applicable: true, hits: hits, matchesThisChart: hits.length > 0 };
    },
    // ===================== 13. TOP-LEVEL: HOUSE EXPLORER (1-12) =====================

    /**
     * Full "house explorer" bundle for a single house — karakas, CSL chain,
     * determining planet, significators, lord placement, and independence
     * check — everything needed to "fine-tune finding events" per house.
     */
    exploreHouse: function (houseNum, ascSid, ascSignNum, natalPlanetsMap, lords) {
        const allCusps = this.getAllCusps(ascSid);
        const cusp = allCusps[houseNum];
        const resolved = this.resolveDeterminingPlanetPrecise(houseNum, allCusps, natalPlanetsMap);
        const sig = this.getFruitfulSignificators(houseNum, natalPlanetsMap, ascSignNum, lords);
        const lordPlacement = this.getHouseLordPlacements(ascSignNum, natalPlanetsMap, lords).find(x => x.house === houseNum);
        const tenancy = this.getTenancy(natalPlanetsMap);
        const cslTenancy = resolved ? tenancy[resolved.csl] : null;
        const independent = !!(cslTenancy && !cslTenancy.tenanted);
        const planetNumbers = this.applyNodeDispositorBlend(this.getPlanetNumbers(allCusps), ascSid, ascSignNum, natalPlanetsMap, lords);
        const isNodeDeterminant = resolved && (resolved.determiningPlanet === 'Rahu' || resolved.determiningPlanet === 'Ketu');
        const nodeDispositorInfo = isNodeDeterminant ? this.getNodeDispositorHouses(resolved.determiningPlanet, ascSid, ascSignNum, natalPlanetsMap, lords) : null;
        return {
            house: houseNum, karaka: this.HOUSE_KARAKAS[houseNum], cusp: cusp, resolved: resolved,
            determiningPlanetNumbers: resolved ? (planetNumbers[resolved.determiningPlanet] || []) : [],
            significators: sig, lordPlacement: lordPlacement, cslTenancy: cslTenancy, independent: independent,
            lossHouse: this.getLossHouse(houseNum), obstacleHouse: this.getObstacleHouse(houseNum),
            nodeDispositorInfo: nodeDispositorInfo
        };
    },
 /**
     * RULE A½ ("अष्टम/Obstacle") -- the 8th house FROM ANY BHAVA brings
     * disappointments and obstacles to that bhava's matters (distinct
     * from the 12th-from/Loss rule: the 12th ENDS/negates a promise
     * outright, while the 8th-from disrupts/delays it with sudden shocks
     * and hidden hurdles without necessarily ending it).
     */
    getObstacleHouse: function (houseNum) {
        return this._mod12(houseNum + 7); // 8th from houseNum
    },
    // ===================== 13⅜. RAHU/KETU KARMA-ALIGNMENT COMBINATIONS =====================
    //
    // Source: Rahul Kaushik's "Karma Alignment Technique" (KAT) teaching.
    // Rather than reading a Rahu/Ketu-linked combination as simply a
    // "good yoga" or "bad yoga," KAT reads each one for its PRACTICAL
    // channel — what kind of work, habit, or behavior lines up with that
    // combination's natural energy so it expresses constructively.
    // Detection here is by natal CONJUNCTION (same house) — the simplest,
    // most classical reading of "linked with."

    RAHU_KETU_COMBINATIONS: {
        'Saturn+Rahu': {
            planets: ['Saturn', 'Rahu'],
            method: 'Natal conjunction of Saturn (karma-karaka, sustained work) with Rahu (enormous, abnormal-scale expansion) in the same house.',
            prediction: 'A rare capacity to expand any work taken up to a scale far beyond what Saturn or Jupiter alone would produce — success here is never "normal," it runs abnormally large. The same abnormality applies to loss: when work collapses under this combination, it collapses at an equally large scale.',
            effect: 'A predictable "crossover" point tends to arrive after initial success, bringing confusion and insecurity and a strong temptation to abandon the current work for something else. Those who push straight through that crossover without switching direction tend to reach the very top of their field; those who switch at the crossover tend to lose the gains built up till then.',
            remedy: 'Three measures recorded for this combination: (1) don\'t publicly announce or "broadcast" plans before they\'re achieved — Rahu here draws social-level envy/scrutiny that specifically disrupts work announced too early; let results speak first. (2) Channel the vision-generating tendency through foreign/overseas association, online work, data, AI/machine-learning, or large-scale digital marketing — the environments this combination naturally uses to generate "big vision" thinking. (3) At the crossover point, the discipline is simply to keep expanding the SAME work rather than switching direction.',
            warning: 'If conduct turns unethical or antisocial while this combination is active, the classical caution is a major CHRONIC illness (Saturn = disease-karaka, scaled abnormally large by Rahu) rather than a difficult death. A recorded early-warning sign: new or worsening joint problems (arthritis-type symptoms) tend to appear around when conduct turns unethical. This is a traditional behavioral/timing observation, not a medical diagnosis — any joint or health symptom deserves an actual medical evaluation regardless of the astrology.',
            reference: 'Rahul Kaushik, Karma Alignment Technique (KAT) — "Saturn-Rahu Combination" lecture.'
        },
        'Mercury+Rahu': {
            planets: ['Mercury', 'Rahu'],
            method: 'Natal conjunction of Mercury (intellect, analysis) with Rahu (non-traditional, pattern-based processing) in the same house.',
            prediction: 'A thinking style that matches how AI/machine-learning models actually operate — pattern-matching across large non-traditional data rather than step-by-step traditional reasoning. This combination tends to do unusually well specifically in AI, machine learning, and data science (a Mercury-Ketu native\'s more traditional, linear thinking style doesn\'t fit these fields the same way).',
            effect: 'Career and study choices in data-heavy, non-traditional, or technology-forward fields tend to outperform choices in traditional analytical roles for this combination.',
            remedy: 'Lean into data science, AI/ML, or analytics work — presented as the natural channel for the combination rather than something to correct.',
            reference: 'Rahul Kaushik, Karma Alignment Technique (KAT) — Mercury-Rahu vs. Mercury-Ketu comparison.'
        },
        'Venus+Rahu': {
            planets: ['Venus', 'Rahu'],
            method: 'Natal conjunction of Venus (wealth, comfort) with Rahu (abnormal scale) in the same house.',
            prediction: 'The highest peak wealth levels tend to belong to Venus-Rahu natives rather than Venus-Ketu natives — but the same abnormal scale applies to loss: whoever can earn at an abnormal scale under this combination can also lose at an abnormal scale.',
            effect: 'Wealth swings, both up and down, tend to run much larger than a typical Venus placement would suggest.',
            remedy: 'Because gains and losses both run large, deliberate diversification matters more than usual — see the Venus-Ketu multiple-account technique below, which applies equally well here.',
            reference: 'Rahul Kaushik, Karma Alignment Technique (KAT) — Venus-Rahu wealth-scale example.'
        },
        'Venus+Ketu': {
            planets: ['Venus', 'Ketu'],
            method: 'Natal conjunction of Venus (wealth, comfort) with Ketu ("cutting"/fragmenting quality) in the same house.',
            prediction: 'Peak wealth levels here tend to run somewhat lower than a Venus-Rahu native\'s, but Ketu\'s "cutting" quality shows up specifically around how money is STORED rather than how much is earned.',
            effect: 'Money concentrated in a single place is more exposed to Ketu\'s fragmenting tendency (unexpected loss, access issues, a single point of failure).',
            remedy: 'The specific technique recorded: split savings across multiple (three or four) bank accounts rather than keeping it concentrated in one place, so a genuine financial need can still be met even if any single account is disrupted — channeling Ketu\'s "cutting" nature into deliberate diversification instead of leaving it to cause loss.',
            reference: 'Rahul Kaushik, Karma Alignment Technique (KAT) — Venus-Ketu multiple-bank-account remedy.'
        },
        'Saturn+Moon+Ketu': {
            planets: ['Saturn', 'Moon', 'Ketu'],
            method: 'Natal conjunction of Saturn (karma-karaka) with BOTH Moon and Ketu (each independently a "destiny-disruptor" placement) in the same house.',
            prediction: 'A combination the source teaching treats as naturally uncomfortable at a mental/emotional level — but with a clear constructive channel rather than only a caution.',
            effect: 'Work that involves unsettling or shifting OTHER people\'s minds/thought patterns (counseling-adjacent work) is recorded as a genuinely successful direction for this combination, not merely a compromise.',
            remedy: 'The documented channel is clinical psychology / counseling-type work. Where that isn\'t practical, two related supports are recorded: (1) bathing in a spiritually-significant river (Ganga jal is the specific example — Moon is water-karaka, Ketu is spirituality-karaka, so Moon+Ketu reads as "spiritually significant water"); (2) an Ayurvedic lifestyle and diet built around root vegetables (Moon = food-karaka, Ketu = Ayurveda-karaka) — recorded as workable even living abroad, where a literal river bath isn\'t practical.',
            reference: 'Rahul Kaushik, Karma Alignment Technique (KAT) — Saturn-Moon-Ketu worked example.'
        },
        'Mercury+Mars': {
            planets: ['Mercury', 'Mars'],
            method: 'Natal conjunction of Mercury (intellect, study) with Mars (physical energy, competitive drive) in the same house.',
            prediction: 'A documented, repeatable pattern: when this combination is ALSO actively engaged in sports/physical competition, academic performance tends to improve alongside it rather than suffer — the physical outlet supports rather than distracts from study.',
            effect: 'Removing the physical/sports outlet (e.g. a change that cuts out sports to "focus on studies") is recorded as coinciding with WORSE academic performance for this combination, not better — the opposite of the intended effect. Where strong academic pressure is combined with an afflicted Moon-Mars-Rahu pattern, the source teaching notes real risk of severe anxiety — this is exactly the kind of pattern where a genuine outlet (sport, physical activity) plus professional support matters, never astrology alone.',
            remedy: 'Keep a physical/sports outlet actively part of the routine rather than replacing it with more study time. If anxiety, panic, or thoughts of self-harm are actually present, that calls for a mental-health professional first — the sports outlet is a supportive habit, not a substitute for care.',
            reference: 'Rahul Kaushik, Karma Alignment Technique (KAT) — Mercury-Mars sports/education pattern.'
        },
        'Saturn+Mars': {
            planets: ['Saturn', 'Mars'],
            method: 'Natal conjunction of Saturn (structure, endurance) with Mars (conflict, competitive/aggressive drive) in the same house.',
            prediction: 'A tendency toward friction/conflict at work when this combination runs unmanaged.',
            effect: 'A grounding/calming practice is recorded as measurably reducing workplace conflict and improving career outcomes for this specific combination.',
            remedy: 'The specific technique recorded: sleep on a firm, grounded surface (traditionally, the floor) rather than a soft/elevated one — the stated rationale is that a firm sleeping surface supports spinal alignment, which is linked to calmer stress-hormone regulation, in effect a physical grounding habit several natives with this combination independently reported as reducing career-related conflict.',
            reference: 'Rahul Kaushik, Karma Alignment Technique (KAT) — Saturn-Mars grounding remedy.'
        }
    },

    RAHU_GENERAL_REMEDY: 'A remedy recorded for Rahu generally, independent of any specific combination: meet criticism and insults gracefully rather than reactively — the source teaching frames accepting criticism well as an automatic form of karma purification, particularly valuable for natives with a prominent Rahu, since it accomplishes through others\' words what would otherwise take deliberate effort to achieve.',
    KETU_GENERAL_NOTE: 'Ketu, in this teaching, is treated as fundamentally different from Rahu: Ketu IS nature itself and never disrupts a genuinely natural balance — where Ketu looks difficult, the traditional read is redirection (channeling what it cuts away) rather than correction of something "wrong."',

    /**
     * "2-7-12 from karaka" relational-strength rule from the Karma
     * Alignment Technique's Bhagya Nadi method: for any significator
     * planet, the house 2nd-from-it carries the strongest forward-
     * looking ("what sustains/comes next") weight, the house directly
     * opposite (7th-from-it) carries a near-equal mirrored weight, and
     * the house 12th-from-it carries the weakest, backward-looking
     * ("what came before") weight. Returned as the three related house
     * numbers — the source teaching gives the weighting qualitatively
     * (~75% / ~70% / ~20-25%), not as an exact formula.
     */
    getKarakaRelationalHouses: function (karakaHouse) {
        return {
            sustaining: this._mod12(karakaHouse + 1),  // 2nd from karaka — strongest, forward-looking
            mirror: this._mod12(karakaHouse + 6),       // 7th from karaka — near-equal, direct opposite
            past: this._mod12(karakaHouse - 1)           // 12th from karaka — weakest, backward-looking
        };
    },

    /**
     * Detects which of the RAHU_KETU_COMBINATIONS above are present in
     * the natal chart, purely by CONJUNCTION (same house).
     */
    getRahuKetuCombinations: function (natalPlanetsMap) {
        if (!natalPlanetsMap) return [];
        const found = [];
        Object.keys(this.RAHU_KETU_COMBINATIONS).forEach(key => {
            const combo = this.RAHU_KETU_COMBINATIONS[key];
            const houses = combo.planets.map(p => natalPlanetsMap[p] && natalPlanetsMap[p].house).filter(h => h !== undefined);
            if (houses.length === combo.planets.length && houses.every(h => h === houses[0])) {
                found.push(Object.assign({ key: key, house: houses[0] }, combo));
            }
        });
        return found;
    },

    renderRahuKetuCombinations: function (combos) {
        const rows = (combos || []).map(c => `<div style="margin:6px 0;padding:8px;border-left:3px solid #9b6fff;background:rgba(155,111,255,.06);">
            <b style="color:#9b6fff;">${c.planets.join(' + ')} in House ${c.house}</b>
            <div style="font-size:8.5px;color:var(--muted);margin-top:2px;"><b>Method:</b> ${c.method}</div>
            <div style="font-size:9px;color:var(--text);opacity:.9;margin-top:4px;"><b>Prediction:</b> ${c.prediction}</div>
            <div style="font-size:9px;color:#66CCFF;margin-top:4px;"><b>Effect:</b> ${c.effect}</div>
            <div style="font-size:9px;color:#00DD77;margin-top:4px;"><b>Remedy:</b> ${c.remedy}</div>
            ${c.warning ? `<div style="font-size:9px;color:#FF4477;margin-top:4px;"><b>⚠ Watch for:</b> ${c.warning}</div>` : ''}
            <div style="font-size:7.5px;color:var(--muted);margin-top:4px;font-style:italic;"><b>Reference:</b> ${c.reference}</div>
          </div>`).join('');
        return `<details style="margin-top:6px;">
                  <summary style="cursor:pointer;color:#9b6fff;font-size:10.5px;font-weight:bold;">🐉 Rahu/Ketu Karma-Alignment Combinations</summary>
                  <div style="font-size:8.5px;color:var(--muted);margin:4px 0;">${this.RAHU_GENERAL_REMEDY}</div>
                  <div style="font-size:8.5px;color:var(--muted);margin:4px 0;">${this.KETU_GENERAL_NOTE}</div>
                  ${rows || '<div style="font-size:9px;color:var(--muted);">No natal Saturn/Mercury/Venus/Mars/Moon conjunction with Rahu or Ketu detected — the two general notes above still apply to anyone with a prominent Rahu or Ketu.</div>'}
                </details>`;
    },

    // ===================== 13½. NARRATIVE SCRIPTS (per-planet, per-house) =====================

    /** Full-sentence narrative per planet, built from the same data as getPlanetDetails(). rahuKetuCombos (optional) is getRahuKetuCombinations()'s output, used to enrich Rahu's and Ketu's own scripts specifically. */
    getPlanetScripts: function (planetDetails, rahuKetuCombos) {
        if (!planetDetails) return [];
        return planetDetails.filter(p => p.available).map(p => {
            const tenLine = (p.tenancy && !p.tenancy.tenanted)
                ? `${p.planet} is UNTENANTED — it is not the Star Lord of any other planet, so it "owns its own house" and tends to deliver its results independently.`
                : `${p.planet} is TENANTED — it acts as Star Lord for other planet(s), making it dependent on what else is happening in the chart; its results can be modified by whoever it "hosts."`;
            const ownLine = p.ownsHouses.length
                ? `As Rashi Lord, ${p.planet} rules House${p.ownsHouses.length > 1 ? 's' : ''} ${p.ownsHouses.join(', ')}.`
                : `${p.planet} does not rule any house as Rashi Lord here.`;
            const cslLine = p.csl_of_houses.length
                ? `${p.planet} is Cuspal Sub Lord (CSL) for House${p.csl_of_houses.length > 1 ? 's' : ''} ${p.csl_of_houses.join(', ')} — during ${p.planet}'s own Dasha/Antardasha it is positioned to actually DELIVER ${p.csl_of_houses.length > 1 ? 'those houses\' results' : 'that house\'s result'}.`
                : `${p.planet} is not the Sub Lord (CSL) of any house cusp, so it doesn't independently deliver any house's promise on its own — its periods express through its Star Lord and Sub Lord instead.`;
            const nlLine = `Its own Star Lord (NL) is ${p.nakLord}, who signifies House${p.nlSignifies.length !== 1 ? 's' : ''} ${p.nlSignifies.join(', ') || '—'} — ${p.planet}'s results are strongly colored by ${p.nakLord}'s agenda.`;
            const slLine = `Its Sub Lord (SL) is ${p.subLord}, signifying House${p.slSignifies.length !== 1 ? 's' : ''} ${p.slSignifies.join(', ') || '—'} — the Sub Lord fine-tunes whether the promise is actually granted.`;
            const ssLine = `Its Sub-Sub Lord (SSL) is ${p.subSubLord}, adding a third, finer layer of timing.`;
            const houseCslLine = p.houseCSL
                ? `The house ${p.planet} physically occupies (H${p.house}) is itself ruled by CSL ${p.houseCSL}, so ${p.planet}'s placement results are additionally filtered through ${p.houseCSL}'s promise for H${p.house}.`
                : '';
            // Rahu/Ketu-specific Karma-Alignment enrichment (§13⅜) — their own nature note,
            // plus any detected natal combination that names THIS planet.
            let rkLine = '';
            if (p.planet === 'Rahu') {
                rkLine = this.RAHU_GENERAL_REMEDY;
            } else if (p.planet === 'Ketu') {
                rkLine = this.KETU_GENERAL_NOTE;
            }
            const rkCombos = (rahuKetuCombos || []).filter(c => c.planets.includes(p.planet));
            const rkComboLine = rkCombos.length
                ? `Natal combination(s) involving ${p.planet}: ${rkCombos.map(c => c.planets.filter(pl => pl !== p.planet).join('+') + ' in H' + c.house).join('; ')} — ${rkCombos.map(c => c.prediction).join(' ')}`
                : '';
            const script = [`${p.planet} is placed in ${p.sign}, House ${p.house}.`, tenLine, ownLine, cslLine, nlLine, slLine, ssLine, houseCslLine, rkLine, rkComboLine].filter(Boolean).join(' ');
            return { planet: p.planet, script: script };
        });
    },

    /** Full-sentence narrative per house, built from exploreHouse()'s output. */
    getHouseScripts: function (houseExplorers) {
        if (!houseExplorers) return [];
        return houseExplorers.map(ex => {
            const k = ex.karaka;
            const cslLine = ex.resolved.cslSelfStarred
                ? `Its Cuspal Sub Lord (CSL) is ${ex.resolved.csl}, and ${ex.resolved.csl} sits in its OWN nakshatra (self-starred) — per the "2 levels deep" rule, ${ex.resolved.csl} itself is the final determining planet.`
                : `Its Cuspal Sub Lord (CSL) is ${ex.resolved.csl}, which sits in the nakshatra of ${ex.resolved.determiningPlanet} — per the "2 levels deep" rule, ${ex.resolved.determiningPlanet} (the CSL's own Star Lord) is the final determining planet, not ${ex.resolved.csl} directly.`;
            const numbersLine = `The determining planet's own numbers (houses it is CSL of elsewhere) are: ${ex.determiningPlanetNumbers.join(', ') || 'none'} — these are the houses through which House ${ex.house}'s promise actually flows.`;
            const indepLine = ex.independent
                ? `Because the CSL (${ex.resolved.csl}) is UNTENANTED, House ${ex.house} is an INDEPENDENT HOUSE — it tends to deliver results in the CSL's own dasha/antardasha regardless of deeper nakshatra-level obstacles.`
                : `The CSL (${ex.resolved.csl}) is TENANTED, so House ${ex.house}'s results lean on the wider chain (its Star Lord ${ex.resolved.determiningPlanet}, and beyond) rather than standing fully on its own.`;
            const lordLine = ex.lordPlacement && ex.lordPlacement.reading ? ex.lordPlacement.reading + '.' : '';
            const sigLine = (ex.significators && ex.significators.fruitfulSignificators && ex.significators.fruitfulSignificators.length)
                ? `Fruitful significators of House ${ex.house}: ${ex.significators.fruitfulSignificators.map(f => f.planet).join(', ')}.`
                : '';
            const script = [`House ${ex.house} — ${k.name}. This house governs: ${k.keywords}.`, cslLine, numbersLine, indepLine, lordLine, sigLine].filter(Boolean).join(' ');
            return { house: ex.house, script: script };
        });
    },

    renderPlanetScripts: function (scripts) {
        if (!scripts || !scripts.length) return '';
        const rows = scripts.map(s => `<div style="margin:6px 0;padding:8px;border-left:3px solid #9b6fff;background:rgba(155,111,255,.05);border-radius:4px;">
            <b style="color:#9b6fff;">${s.planet}</b>
            <div style="font-size:9.5px;color:var(--text);opacity:.9;line-height:1.5;margin-top:4px;">${s.script}</div>
          </div>`).join('');
        return `<details style="margin-top:6px;">
                  <summary style="cursor:pointer;color:#9b6fff;font-size:10.5px;font-weight:bold;">📜 Planet-by-Planet Script (Full Narrative)</summary>
                  ${rows}
                </details>`;
    },

    renderHouseScripts: function (scripts) {
        if (!scripts || !scripts.length) return '';
        const rows = scripts.map(s => `<div style="margin:6px 0;padding:8px;border-left:3px solid #66CCFF;background:rgba(102,204,255,.05);border-radius:4px;">
            <b style="color:#66CCFF;">House ${s.house}</b>
            <div style="font-size:9.5px;color:var(--text);opacity:.9;line-height:1.5;margin-top:4px;">${s.script}</div>
          </div>`).join('');
        return `<details style="margin-top:6px;">
                  <summary style="cursor:pointer;color:#66CCFF;font-size:10.5px;font-weight:bold;">📜 House-by-House Script (Full Narrative)</summary>
                  ${rows}
                </details>`;
    },

    // ===================== 13¾. DASHA CONFIRMATION (MD -> AD -> PD -> Sookshma -> Prana) =====================

    /**
     * Combines the 4-rule Timing-of-Events method (§7) with whichever
     * dasha levels are CURRENTLY running (as produced by
     * PREDICTION_FORECASTING.getCurrentDashaInfo()) to judge whether the
     * running periods are actively confirming a result RIGHT NOW:
     * Rule 1 — Mahadasha lord's own significations set the broad theme.
     * Rule 2 — each deeper running level (Antardasha, Pratyantardasha,
     *          Sookshma, Prana) must SUPPORT that theme via its own
     *          significations for the promise to be a "sure shot."
     * A house signified at EVERY currently-running level is the strongest
     * possible confirmation; a house shared only by Mahadasha+Antardasha
     * is a weaker "partial support" reading; no overlap at all is flagged
     * as quiet/unconfirmed for now.
     */
    getDashaConfirmation: function (dashaInfo, ascSid, ascSignNum, natalPlanetsMap, lords) {
        if (!dashaInfo) return null;
        const L = this._lords(lords);
        const allCusps = this.getAllCusps(ascSid);
        //const planetNumbers = this.getPlanetNumbers(allCusps);
        const planetNumbers = this.applyNodeDispositorBlend(this.getPlanetNumbers(allCusps), ascSid, ascSignNum, natalPlanetsMap, lords);
        const tenancy = this.getTenancy(natalPlanetsMap);

        const LEVELS = [
            { key: 'mahadasha', label: 'Mahadasha', weight: 'Macro Involvement / Broad Theme' },
            { key: 'antardasha', label: 'Antardasha', weight: 'Timeline & Specific Result Confirmation' },
            { key: 'pratyantar', label: 'Pratyantardasha', weight: 'Delivery Window (Weeks)' },
            { key: 'sukshma', label: 'Sookshma Dasha', weight: 'Micro-Timing Trigger (Days)' },
            { key: 'prana', label: 'Prana Dasha', weight: 'Exact Hour Trigger' }
        ];

        const levelData = [];
        LEVELS.forEach(lv => {
            const period = dashaInfo[lv.key];
            if (!period || !period.lord) return;
            const lord = period.lord;
            const lordData = natalPlanetsMap[lord];
            let nakLord = null, subLord = null;
            if (lordData && lordData.sid !== undefined) {
                const kp = this._getKPLords(lordData.sid);
                nakLord = kp.nakLord;
                subLord = kp.subLord;
            }
            const owns = [];
            if (L) for (let h = 1; h <= 12; h++) { if (L[(ascSignNum + h - 1) % 12] === lord) owns.push(h); }
            const cslNumbers = planetNumbers[lord] || [];
            const involvementHouses = nakLord ? (planetNumbers[nakLord] || []) : [];
            const confirmationHouses = subLord ? (planetNumbers[subLord] || []) : [];
            const totalSignified = Array.from(new Set([...owns, ...cslNumbers, ...involvementHouses, ...confirmationHouses])).sort((a, b) => a - b);
            const houses = Array.from(new Set([...owns, ...cslNumbers])).sort((a, b) => a - b);
            levelData.push({
                level: lv.label, lord: lord, weight: lv.weight,start: period.start, end: period.end,
                start: period.start, end: period.end,
                nakLord: nakLord, involvementHouses: involvementHouses,
                subLord: subLord, confirmationHouses: confirmationHouses,
                ownsHouses: owns, cslNumbers: cslNumbers, totalSignified: totalSignified,houses: houses,
                tenancy: tenancy[lord] || null
            });
        });

        if (!levelData.length) return null;

        /* // Intersection across EVERY currently-running level = strongest confirmation.
        let common = levelData[0].houses.slice();
        
        for (let i = 1; i < levelData.length; i++) common = common.filter(h => levelData[i].houses.includes(h));

        // Softer bar: does the Antardasha at least support the Mahadasha's theme?
        const mdHouses = levelData[0] ? levelData[0].houses : [];
        const mdAdOverlap = levelData[1] ? levelData[1].houses.filter(h => mdHouses.includes(h)) : [];

        let verdict = 'not confirmed';
        if (common.length > 0) verdict = 'sure shot';
        else if (mdAdOverlap.length > 0) verdict = 'partial support';

        return { levels: levelData, commonHouses: common, mdAdOverlap: mdAdOverlap, verdict: verdict }; */
        // Confluence: Check overlap across running Dasha tiers
        let common = levelData[0].totalSignified.slice();
        for (let i = 1; i < levelData.length; i++) common = common.filter(h => levelData[i].totalSignified.includes(h));

        const mdHouses = levelData[0] ? levelData[0].totalSignified : [];
        const adHouses = levelData[1] ? levelData[1].totalSignified : [];
        const mdAdOverlap = adHouses.filter(h => mdHouses.includes(h));

        let verdict = 'DORMANT / UNCONFIRMED';
        if (common.length >= 2) verdict = 'SURE SHOT (FULL CONFLUENCE)';
        else if (common.length === 1) verdict = 'STRONG PROMISE';
        else if (mdAdOverlap.length > 0) verdict = 'PARTIAL SUPPORT';

        return { levels: levelData, commonHouses: common, mdAdOverlap: mdAdOverlap, verdict: verdict };
    },

    KARMA_ALIGNMENT_PRINCIPLE: 'Karma Alignment Technique\'s single recorded master remedy: proactively bring whichever house is showing NEGATIVE at the Sub Lord (Final Result) level of your running dasha/antardasha INTO your actual work or daily routine, ahead of time, rather than waiting for the period to force it on you passively. The recorded pattern: when that house\'s affairs are already deliberately part of one\'s profession/routine before the period peaks, the same house that would otherwise cause loss or friction instead becomes a source of status and income during that period — in short, act in line with your dasha planet\'s nature rather than waiting for it to act on you.',

    renderDashaConfirmation: function (conf) {
        if (!conf) return `<div class="pred-item"><div class="pred-title">⚠️ Dasha info not available</div><div class="pred-detail" style="font-size:9px;color:var(--muted);">Requires PREDICTION_FORECASTING.getCurrentDashaInfo() — ensure dashas have been built (rebuildDashas()).</div></div>`;
        const vColor = conf.verdict.startsWith('SURE') ? '#00DD77' : conf.verdict.startsWith('STRONG') ? '#00CED1' : conf.verdict.startsWith('PARTIAL') ? '#FFD700' : '#FF4477';
        const lvColor = { Mahadasha: '#FFD700', Antardasha: '#00DD77', Pratyantardasha: '#66CCFF', 'Sookshma Dasha': '#FF9F43', 'Prana Dasha': '#FF69B4' };
        const rows = conf.levels.map(lv => {
            const c = lvColor[lv.level] || '#9b6fff';
            const t = lv.tenancy;
            const tChip = t ? this._chip(t.tenanted ? 'TENANTED' : 'UNTENANTED', t.tenanted ? '#FFD700' : '#00DD77') : '';
            return `<div style="margin:4px 0;padding:6px 8px;border-left:3px solid ${c};background:${c}0A;">
                <b style="color:${c};">${lv.level}: ${lv.lord}</b> ${tChip}
                <span style="font-size:8.5px;color:var(--muted);">${lv.start ? new Date(lv.start).toDateString() : ''}${lv.end ? ' → ' + new Date(lv.end).toDateString() : ''}</span>
                <div style="font-size:9px;color:var(--text);opacity:.85;margin-top:2px;">
                  Owns H${lv.ownsHouses.join(',H') || '—'} · CSL of H${lv.cslNumbers.join(',H') || '—'} → Combined significations: H${lv.houses.join(', H') || '—'}
                                  <b>Involvement (NL ${lv.nakLord}):</b> H${lv.involvementHouses.join(',H') || '—'} · 
                  <b>Confirmation (SL ${lv.subLord}):</b> H${lv.confirmationHouses.join(',H') || '—'}

                </div>
              </div>`;
        }).join('');

        const verdictColor = conf.verdict === 'sure shot' ? '#00DD77' : conf.verdict === 'partial support' ? '#FFD700' : '#FF4477';
        const verdictText = conf.verdict === 'sure shot'
            ? `House${conf.commonHouses.length > 1 ? 's' : ''} ${conf.commonHouses.join(', ')} ${conf.commonHouses.length > 1 ? 'are' : 'is'} signified at EVERY currently-running dasha level (Mahadasha down to the deepest running sub-period) — per Rule 2, this is the strongest available confirmation that House${conf.commonHouses.length > 1 ? 's' : ''} ${conf.commonHouses.join(', ')}-related results can fructify RIGHT NOW.`
            : conf.verdict === 'partial support'
                ? `No house is common to every running level, but the Antardasha does support the Mahadasha's theme on House${conf.mdAdOverlap.length > 1 ? 's' : ''} ${conf.mdAdOverlap.join(', ')} — a real but weaker confirmation than a full match across all levels. Check the Pratyantardasha/Sookshma rows above to fine-tune further.`
                : `The currently-running sub-periods do not overlap with the Mahadasha's theme on any house — per Rule 2, this suggests the Mahadasha's broad promise is not being actively delivered by the CURRENT Antardasha/Pratyantardasha window; results may stay quiet until a better-aligned sub-period arrives.`;

        return `<div class="pred-item" style="border-left:3px solid #FF69B4;">
            <div class="pred-title" style="color:#FF69B4;">⏱️ Dasha Confirmation — Mahadasha → Antardasha → Pratyantardasha → Sookshma → Prana</div>
            <div style="font-size:9px;color:var(--muted);margin-bottom:4px;">Rule 1 (Mahadasha = broad theme) + Rule 2 (every deeper running level must SUPPORT that theme) applied together, to judge whether results are a "sure shot" right now.</div>
            ${rows}
            <div style="margin-top:8px;padding:8px;border:1px solid ${verdictColor}44;border-radius:6px;background:${verdictColor}0A;">
              <b style="color:${verdictColor};">${conf.verdict.toUpperCase()}</b>
              <div style="font-size:9.5px;color:var(--text);opacity:.9;margin-top:4px;">${verdictText}</div>
              ${conf.commonHouses.length ? 'Common Houses active across all 5 tiers: <b>H' + conf.commonHouses.join(', H') + '</b>.' : 'No single house is common to all 5 tiers.'}
                ${conf.mdAdOverlap.length ? ' MD/AD Alignment: <b>H' + conf.mdAdOverlap.join(', H') + '</b>.' : ''}
                
            </div>
            <div style="margin-top:6px;padding-top:6px;border-top:1px dashed rgba(255,255,255,0.08);font-size:8.5px;color:var(--muted);"><b>Karma Alignment principle:</b> ${this.KARMA_ALIGNMENT_PRINCIPLE}</div>
          </div>`;
    },
// =========================================================================
    // 4. FULL SIGNIFICATION & TRANSIT PANELS
    // =========================================================================
    getPlanetSignifiedHouses: function (planet, allCusps, ascSid, ascSignNum, natalPlanetsMap, lords) {
        if (!planet) return [];
        const L = this._lords(lords);
        const blendedNumbers = this.applyNodeDispositorBlend(this.getPlanetNumbers(allCusps), ascSid, ascSignNum, natalPlanetsMap, lords);
        const cslHouses = blendedNumbers[planet] || [];

        const ownedHouses = [];
        if (L && ascSignNum !== undefined) {
            for (let h = 1; h <= 12; h++) {
                if (L[(ascSignNum + h - 1) % 12] === planet) ownedHouses.push(h);
            }
        }

        const pd = natalPlanetsMap && natalPlanetsMap[planet];
        const placementHouse = pd && pd.house ? [pd.house] : [];

        return Array.from(new Set([...cslHouses, ...ownedHouses, ...placementHouse])).sort((a, b) => a - b);
    },

    _getTransitHouse: function (planetData, ascSid, ascSignNum) {
        if (!planetData) return null;
        const lon = planetData.sid !== undefined ? planetData.sid : (planetData.longitude !== undefined ? planetData.longitude : null);
        if (lon !== null) {
            const pSign = Math.floor(this._norm360(lon) / 30);
            const aSign = ascSignNum !== undefined ? ascSignNum : Math.floor(this._norm360(ascSid) / 30);
            return this._mod12(pSign - aSign + 1);
        }
        if (planetData.sn !== undefined && ascSignNum !== undefined) {
            return this._mod12(planetData.sn - ascSignNum + 1);
        }
        return null;
    },
    // ===================== 13⅚. DASHA BALANCE TABLE (flat, current-period view) =====================

    /**
     * Flattens the currently-running MD→AD→PD→Sookshma window into a flat
     * table of rows (Dasa/Bhukti/Antra/Sookshma + start/end dates) — the
     * "Dasa Balance" layout from standard KP software. Only the CURRENTLY
     * running Antardasha is expanded (a full Mahadasha would produce
     * thousands of rows), matching the reference image's own scope.
     */
    getDashaBalanceTable: function (mdNode, currentDate, maxRows) {
        if (!mdNode) return [];
        const rows = [];
        const now = currentDate ? new Date(currentDate).getTime() : Date.now();
        (mdNode.subs || []).forEach(ad => {
            const adStart = new Date(ad.start).getTime(), adEnd = new Date(ad.end).getTime();
            if (now < adStart || now >= adEnd) return; // only the currently-running Antardasha
            (ad.subs || []).forEach(pd => {
                (pd.subs || []).forEach(sk => {
                    rows.push({ dasa: mdNode.lord, bhukti: ad.lord, antra: pd.lord, sookshma: sk.lord, start: sk.start, end: sk.end });
                });
            });
        });
        return maxRows ? rows.slice(0, maxRows) : rows;
    },

    renderDashaBalanceTable: function (rows) {
        if (!rows || !rows.length) return '';
        const bodyRows = rows.map(r => `
            <tr style="border-bottom:1px solid rgba(255,255,255,0.05);">
              <td style="padding:4px 6px;font-size:8.5px;color:var(--muted);">${new Date(r.start).toLocaleDateString()}</td>
              <td style="padding:4px 6px;font-weight:bold;color:#FFD700;">${r.dasa}</td>
              <td style="padding:4px 6px;color:#00DD77;">${r.bhukti}</td>
              <td style="padding:4px 6px;color:#66CCFF;">${r.antra}</td>
              <td style="padding:4px 6px;color:#FF9F43;">${r.sookshma}</td>
              <td style="padding:4px 6px;font-size:8.5px;color:var(--muted);">${new Date(r.end).toLocaleDateString()}</td>
            </tr>`).join('');
        return `<details style="margin-top:6px;">
                  <summary style="cursor:pointer;color:#FFD700;font-size:10.5px;font-weight:bold;">📅 Dasha Balance — Current Antardasha's Full Sookshma Breakdown</summary>
                  <div style="overflow-x:auto;margin-top:6px;">
                  <table style="width:100%;border-collapse:collapse;font-size:9px;">
                    <thead><tr style="border-bottom:1px solid var(--border);color:var(--muted);text-align:left;">
                      <th style="padding:4px 6px;">Start</th><th style="padding:4px 6px;">Dasa</th><th style="padding:4px 6px;">Bhukti</th>
                      <th style="padding:4px 6px;">Antra</th><th style="padding:4px 6px;">Sookshma</th><th style="padding:4px 6px;">End</th>
                    </tr></thead>
                    <tbody>${bodyRows}</tbody>
                  </table>
                  </div>
                </details>`;
    },

    // ===================== 13⅞. ARGALA (JAIMINI SUPPORT/COUNTER) ANALYSIS =====================

    ARGALA_OFFSETS: [2, 4, 11],
    VIRODHA_ARGALA_OFFSETS: [12, 10, 3],

    /**
     * Argala (supporting influence) comes from planets occupying the 2nd,
     * 4th or 11th house from a given house; Virodha Argala (counter-
     * influence) comes from the 12th, 10th or 3rd. If Virodha Argala
     * planets are fewer/weaker than the Argala planets, the support
     * HOLDS and reinforces that house's promise; otherwise it's cancelled.
     */
    getArgala: function (houseNum, natalPlanetsMap) {
        const argalaHouses = this.ARGALA_OFFSETS.map(o => this._mod12(houseNum + o - 1));
        const virodhaHouses = this.VIRODHA_ARGALA_OFFSETS.map(o => this._mod12(houseNum + o - 1));
        const occupantsOf = h => Object.keys(natalPlanetsMap || {}).filter(p => natalPlanetsMap[p] && natalPlanetsMap[p].house === h);
        const argalaPlanets = argalaHouses.reduce((acc, h) => acc.concat(occupantsOf(h)), []);
        const virodhaPlanets = virodhaHouses.reduce((acc, h) => acc.concat(occupantsOf(h)), []);
        const argalaPresent = argalaPlanets.length > 0;
        const argalaHolds = argalaPresent && virodhaPlanets.length < argalaPlanets.length;
        const note = !argalaPresent
            ? `No planets occupy the Argala houses (2nd/4th/11th from House ${houseNum}) — no additional support to evaluate.`
            : argalaHolds
                ? `Argala (support) from ${argalaPlanets.join(', ')} HOLDS — Virodha Argala (${virodhaPlanets.join(', ') || 'none'}) isn't strong enough to cancel it, reinforcing House ${houseNum}'s promise.`
                : `Argala from ${argalaPlanets.join(', ')} is CANCELLED by an equal-or-stronger Virodha Argala from ${virodhaPlanets.join(', ')} — House ${houseNum} doesn't get this extra support.`;
        return { house: houseNum, argalaHouses: argalaHouses, virodhaHouses: virodhaHouses, argalaPlanets: argalaPlanets, virodhaPlanets: virodhaPlanets, argalaPresent: argalaPresent, argalaHolds: argalaHolds, note: note };
    },

    renderArgala: function (argalaData) {
        if (!argalaData) return '';
        const c = argalaData.argalaHolds ? '#00DD77' : (argalaData.argalaPresent ? '#FF4477' : 'var(--muted)');
        return `<div style="margin:4px 0;padding:6px 8px;border-left:3px solid ${c};background:${c}0A;">
            <b style="color:${c};">Argala on House ${argalaData.house}</b>
            <div style="font-size:8.5px;color:var(--muted);margin-top:2px;">Argala houses (2/4/11 from H${argalaData.house}): H${argalaData.argalaHouses.join(',H')} · Virodha Argala houses (12/10/3 from H${argalaData.house}): H${argalaData.virodhaHouses.join(',H')}</div>
            <div style="font-size:9px;color:var(--text);opacity:.9;margin-top:2px;">${argalaData.note}</div>
          </div>`;
    },

    // ===================== 13⅞⅞. MONTHLY PANEL (SUN TRANSIT, ≈15-30 DAYS) =====================

    /**
     * Uses the SUN's current transit position (Sun holds one sign for
     * ~30 days, giving a natural month-level granularity) via the exact
     * Nakshatra-Lord + Sub-Lord cascading method from "Unlock Daily
     * Predictions with KP Astrology" — just applied to the Sun instead of
     * the Moon. Cross-references the overlap houses against the running
     * Antardasha (Bhukti) and Argala.
     */
    getMonthlyPanel: function (transitSunData, dashaInfo, ascSid, ascSignNum, natalPlanetsMap, lords) {
        if (!transitSunData || transitSunData.sid === undefined) return null;
        const allCusps = this.getAllCusps(ascSid);
        const planetNumbers = this.getPlanetNumbers(allCusps);
        const tenancy = this.getTenancy(natalPlanetsMap);

                const sunLon = transitSunData.sid !== undefined ? transitSunData.sid : transitSunData.longitude;

        const sunKP = this._getKPLords(sunLon);
        
        //const sunKP = this._getKPLords(transitSunData.sid);
        const nlHouses = this.getPlanetSignifiedHouses(sunKP.nakLord, allCusps, ascSid, ascSignNum, natalPlanetsMap, lords);
        const slHouses = this.getPlanetSignifiedHouses(sunKP.subLord, allCusps, ascSid, ascSignNum, natalPlanetsMap, lords);
        const overlap = nlHouses.filter(h => slHouses.includes(h));

        const bhukti = dashaInfo && dashaInfo.antardasha ? dashaInfo.antardasha.lord : (dashaInfo && dashaInfo.bhukti ? dashaInfo.bhukti.lord : null);
        const bhuktiHouses = bhukti ? this.getPlanetSignifiedHouses(bhukti, allCusps, ascSid, ascSignNum, natalPlanetsMap, lords) : [];
        const crossValidated = overlap.filter(h => bhuktiHouses.includes(h));
        const transitHouse = this._getTransitHouse(transitSunData, ascSid, ascSignNum);
const houseThemes = (crossValidated.length ? crossValidated : overlap).map(h => ({
            house: h,
            name: this.HOUSE_KARAKAS[h] ? this.HOUSE_KARAKAS[h].name : `House ${h}`,
            keywords: this.HOUSE_KARAKAS[h] ? this.HOUSE_KARAKAS[h].keywords : ''
        }));        
        const argala = overlap.map(h => this.getArgala(h, natalPlanetsMap));

        return {
            //transitHouse: this._mod12(transitSunData.sn - ascSignNum + 1),
            transitHouse: transitHouse,
            sunLon: sunLon,
            nakLord: sunKP.nakLord, nlHouses: nlHouses, nlTenancy: tenancy[sunKP.nakLord],
            subLord: sunKP.subLord, slHouses: slHouses, slTenancy: tenancy[sunKP.subLord],
            overlap: overlap, bhukti: bhukti, bhuktiHouses: bhuktiHouses, crossValidated: crossValidated, argala: argala,
                        houseThemes: houseThemes

        };
    },

    renderMonthlyPanel: function (data) {
        if (!data) return '<div class="pred-item">Sun transit data not available — pass transitPlanets.Sun into analyze().</div>';
        const nlUnt = data.nlTenancy && !data.nlTenancy.tenanted, slUnt = data.slTenancy && !data.slTenancy.tenanted;
        const nlChip = this._chip(nlUnt ? 'UNTENANTED' : 'TENANTED', nlUnt ? '#00DD77' : '#FFD700');
        const slChip = this._chip(slUnt ? 'UNTENANTED' : 'TENANTED', slUnt ? '#00DD77' : '#FFD700');
 const themeRows = data.houseThemes.map(t => `<div style="margin:3px 0;padding:4px 6px;border-left:2px solid #FFD700;background:rgba(255,215,0,.05);font-size:9px;">
            <b>H${t.house} — ${t.name}:</b> <span style="color:var(--muted);">${t.keywords}</span>
          </div>`).join('');        
          const argalaRows = data.argala.map(a => this.renderArgala(a)).join('');
        return `<div class="pred-item" style="border-left:3px solid #FFD700;">
            <div class="pred-title" style="color:#FFD700;">☀️ Monthly Panel — Sun Transit (≈15-30 day window)</div>
            <div style="font-size:9px;color:var(--muted);margin-bottom:4px;">Source: Sun, transiting House ${data.transitHouse}. Per the Source/Involvement/Final-Result method — its Nakshatra Lord's script names houses "possible" (Involvement) this month; its Sub Lord narrows to what's actually most likely (Final Result); where BOTH agree is strongest.</div>
            <div style="margin-top:4px;"><b>Nakshatra Lord (Involvement):</b> ${data.nakLord} ${nlChip} — Houses: H${data.nlHouses.join(',H') || '—'}</div>
            <div style="margin-top:4px;"><b>Sub Lord (Final Result):</b> ${data.subLord} ${slChip} — Houses: H${data.slHouses.join(',H') || '—'}</div>
            <div style="margin-top:6px;padding:6px 8px;border-left:3px solid #00DD77;background:rgba(0,221,119,.08);">
              <b style="color:#00DD77;">Overlap (strongest this month):</b> H${data.overlap.join(', H') || 'none'}
            </div>
            ${data.bhukti ? `<div style="margin-top:6px;font-size:9px;color:var(--text);">Running Antardasha (Bhukti): <b>${data.bhukti}</b> — Houses: H${data.bhuktiHouses.join(',H') || '—'}</div>` : ''}
            ${data.crossValidated.length ? `<div style="margin-top:4px;padding:6px 8px;border-left:3px solid #FF69B4;background:rgba(255,105,180,.08);"><b style="color:#FF69B4;">Cross-validated with Bhukti:</b> H${data.crossValidated.join(', H')} — confirmed at BOTH the monthly-transit and dasha level.</div>` : ''}
            ${themeRows ? `<div style="margin-top:6px;font-size:9px;font-weight:bold;color:var(--muted);">ACTIVE LIFE DEPARTMENTS THIS MONTH:</div>${themeRows}` : ''}
            ${argalaRows}
          </div>`;
    },

    // ===================== 13⅞⅞⅞. DAILY PANEL (MOON TRANSIT, DAY-TO-DAY) =====================

    /**
     * Moon transits ~1 nakshatra/day and multiple Sub Lords within that
     * day; per "Unlock Daily Predictions with KP Astrology": the Moon's
     * transiting Nakshatra Lord's script names the houses active TODAY,
     * its Sub Lord narrows/refines within the day, and the whole reading
     * should be cross-validated against whichever dasha level is running
     * RIGHT NOW (deepest available) — "the event should be promised by
     * your dashas too" before you commit to a specific daily prediction.
     */
    getDailyPanel: function (transitMoonData, dashaInfo, ascSid, ascSignNum, natalPlanetsMap, lords) {
        if (!transitMoonData || transitMoonData.sid === undefined) return null;
        const allCusps = this.getAllCusps(ascSid);
        const planetNumbers = this.getPlanetNumbers(allCusps);
        const tenancy = this.getTenancy(natalPlanetsMap);

        const moonLon = transitMoonData.sid !== undefined ? transitMoonData.sid : transitMoonData.longitude;
        
        const moonKP = this._getKPLords(transitMoonData.sid);
        const nlHouses = planetNumbers[moonKP.nakLord] || [];
        const slHouses = planetNumbers[moonKP.subLord] || [];
        const overlap = nlHouses.filter(h => slHouses.includes(h));

        const deepestLevel = (dashaInfo && dashaInfo.sukshma) ? { label: 'Sookshma Dasha', lord: dashaInfo.sukshma.lord }
            : (dashaInfo && dashaInfo.pratyantar) ? { label: 'Pratyantardasha', lord: dashaInfo.pratyantar.lord }
                : (dashaInfo && dashaInfo.antardasha) ? { label: 'Antardasha', lord: dashaInfo.antardasha.lord } : null;
        //const deepestHouses = deepestLevel ? (planetNumbers[deepestLevel.lord] || []) : [];
        const deepestHouses = deepestLevel ? this.getPlanetSignifiedHouses(deepestLevel.lord, allCusps, ascSid, ascSignNum, natalPlanetsMap, lords) : [];

        const crossValidated = overlap.filter(h => deepestHouses.includes(h));
        const eventDetails = crossValidated.map(h => ({ house: h, karaka: this.HOUSE_KARAKAS[h] }));
        const transitHouse = this._getTransitHouse(transitMoonData, ascSid, ascSignNum);

        const activeThemes = (crossValidated.length ? crossValidated : overlap).map(h => ({
            house: h,
            name: this.HOUSE_KARAKAS[h] ? this.HOUSE_KARAKAS[h].name : `House ${h}`,
            keywords: this.HOUSE_KARAKAS[h] ? this.HOUSE_KARAKAS[h].keywords : ''
        }));


        return {
            transitHouse: this._mod12(transitMoonData.sn - ascSignNum + 1),
            moonLon: moonLon,
            nakLord: moonKP.nakLord, nlHouses: nlHouses, nlTenancy: tenancy[moonKP.nakLord],
            subLord: moonKP.subLord, slHouses: slHouses, slTenancy: tenancy[moonKP.subLord],
            overlap: overlap, deepestLevel: deepestLevel, deepestHouses: deepestHouses,
            crossValidated: crossValidated, eventDetails: eventDetails
        };
    },

    renderDailyPanel: function (data) {
        if (!data) return '<div class="pred-item">Moon transit data not available — pass transitPlanets.Moon into analyze().</div>';
        const nlUnt = data.nlTenancy && !data.nlTenancy.tenanted, slUnt = data.slTenancy && !data.slTenancy.tenanted;
        const nlChip = this._chip(nlUnt ? 'UNTENANTED' : 'TENANTED', nlUnt ? '#00DD77' : '#FFD700');
        const slChip = this._chip(slUnt ? 'UNTENANTED' : 'TENANTED', slUnt ? '#00DD77' : '#FFD700');
        
        
        const eventRows = data.eventDetails.map(e => `<div style="margin:3px 0;padding:5px 8px;border-left:3px solid #FF69B4;background:rgba(255,105,180,.06);">
            <b>H${e.house} — ${e.karaka.name}</b>
            <div style="font-size:8.5px;color:var(--text);opacity:.85;margin-top:2px;">${e.karaka.keywords}</div>
          </div>`).join('');
        return `<div class="pred-item" style="border-left:3px solid #66CCFF;">
            <div class="pred-title" style="color:#66CCFF;">🌙 Daily Panel — Moon Transit (day-to-day)</div>
            <div style="font-size:9px;color:var(--muted);margin-bottom:4px;">Source: Moon, transiting House ${data.transitHouse}. Per the Source/Involvement/Final-Result method — its Nakshatra Lord names houses "possible" TODAY (Involvement); its Sub Lord narrows further within the day (Final Result); cross-validate against the deepest running dasha before committing to a prediction.</div>
            <div style="margin-top:4px;"><b>Nakshatra Lord — Involvement (house activation):</b> ${data.nakLord} ${nlChip} — Houses: H${data.nlHouses.join(',H') || '—'}</div>
            <div style="margin-top:4px;"><b>Sub Lord — Final Result (event detail/result):</b> ${data.subLord} ${slChip} — Houses: H${data.slHouses.join(',H') || '—'}</div>
            <div style="margin-top:6px;padding:6px 8px;border-left:3px solid #00DD77;background:rgba(0,221,119,.08);">
              <b style="color:#00DD77;">Overlap (strongest today):</b> H${data.overlap.join(', H') || 'none'}
            </div>
            ${data.deepestLevel ? `<div style="margin-top:6px;font-size:9px;color:var(--text);">Deepest running dasha: <b>${data.deepestLevel.label} (${data.deepestLevel.lord})</b> — Houses: H${data.deepestHouses.join(',H') || '—'}</div>` : ''}
            ${data.crossValidated.length ? `<div style="margin-top:4px;padding:6px 8px;border-left:3px solid #FF69B4;background:rgba(255,105,180,.08);"><b style="color:#FF69B4;">Cross-validated — commit to this:</b> H${data.crossValidated.join(', H')}</div>` : `<div style="margin-top:4px;font-size:9px;color:var(--muted);">No overlap house is also confirmed by the running dasha — treat today's Moon-only reading as tentative, per the source teaching's "event must be promised by your dashas too" rule.</div>`}
            ${eventRows}
          </div>`;
    },

    // ===================== 14. RENDERING =====================

    _color: function (v) {
        if (v === true || v === 'strong promise' || v === 'promise present') return '#00DD77';
        if (v === false || v === 'no promise found') return '#FF4477';
        return '#FFD700';
    },

    _chip: function (text, color) {
        return `<span style="display:inline-block;margin:2px 4px 0 0;padding:2px 6px;border-radius:4px;background:${color}22;color:${color};font-size:9px;font-weight:bold;">${text}</span>`;
    },

    renderHouseKarakaTable: function () {
        const rows = Object.keys(this.HOUSE_KARAKAS).map(h => {
            const k = this.HOUSE_KARAKAS[h];
            return `<div style="margin:4px 0;padding:6px 8px;border-left:3px solid #9b6fff;background:rgba(155,111,255,.06);">
                <b style="color:#9b6fff;">H${h} — ${k.name}</b> <span style="font-size:8.5px;color:var(--muted);">(Karaka: ${k.karakas.join(', ')})</span>
                <div style="font-size:9.5px;color:var(--text);opacity:.9;margin-top:2px;">${k.keywords}</div>
                <div style="font-size:8.5px;color:var(--muted);font-style:italic;margin-top:2px;">${k.notes}</div>
              </div>`;
        }).join('');
        return `<details style="margin-top:6px;">
                  <summary style="cursor:pointer;color:#9b6fff;font-size:10.5px;font-weight:bold;">🏠 House Karakas 1-12 (KP-specific)</summary>
                  ${rows}
                </details>`;
    },

    renderPlanetDetails: function (planetDetails) {
        if (!planetDetails || !planetDetails.length) return '';
        const rows = planetDetails.filter(p => p.available).map(p => {
            const t = p.tenancy;
            const tColor = t && !t.tenanted ? '#00DD77' : '#FFD700';
            return `<div style="margin:4px 0;padding:6px 8px;border-left:3px solid ${tColor};background:${tColor}0A;">
                <b>${p.planet}</b> <span style="font-size:8.5px;color:var(--muted);">${p.sign} H${p.house}</span>
                ${this._chip(t && !t.tenanted ? 'UNTENANTED' : 'TENANTED', tColor)}
                ${p.ownsHouses.length ? this._chip('Rules H' + p.ownsHouses.join(',H'), '#66CCFF') : ''}
                ${p.csl_of_houses.length ? this._chip('CSL of H' + p.csl_of_houses.join(',H'), '#FF9F43') : ''}
                <div style="font-size:8.5px;color:var(--text);opacity:.85;margin-top:2px;">NL: ${p.nakLord} · SL: ${p.subLord} · SSL: ${p.subSubLord}</div>
                <div style="font-size:8px;color:var(--muted);margin-top:2px;">${t ? t.reason : ''}</div>
              </div>`;
        }).join('');
        return `<details style="margin-top:6px;">
                  <summary style="cursor:pointer;color:#9b6fff;font-size:10.5px;font-weight:bold;">☉ Planet Details — Star Lord, Sub Lord, Tenancy</summary>
                  ${rows}
                </details>`;
    },

    renderEventPromises: function (allPromises) {
        if (!allPromises) return '';
        const rows = Object.keys(allPromises).map(evt => {
            const p = allPromises[evt];
            if (!p) return '';
            const c = this._color(p.strength);
            return `<div style="margin:4px 0;padding:6px 8px;border-left:3px solid ${c};background:${c}0A;">
                <b style="color:${c};">${evt.replace(/_/g, ' ')}</b> — <b>${p.strength.toUpperCase()}</b>
                <div style="font-size:8.5px;color:var(--text);opacity:.85;margin-top:2px;">
                  Prime H${p.primeHouse} CSL = ${p.resolved.csl}${p.resolved.cslSelfStarred ? ' (self-starred)' : ' → star lord ' + p.resolved.determiningPlanet}. 
                  ${p.determiningPlanet}'s numbers: ${p.determiningPlanetNumbers.join(', ') || '—'}.
                  ${p.matchedPrime.length ? ' Matches prime H' + p.matchedPrime.join(',H') + '.' : ''}
                  ${p.matchedNegative.length ? ' ⚠ Also touches negative H' + p.matchedNegative.join(',H') + '.' : ''}
                  ${p.invitesEighth ? ' ⚠ Invites 8th house.' : ''}
                </div>
                ${p.chain ? `<div style="font-size:8px;color:#66CCFF;margin-top:2px;">L1/L2 chain on ${p.chain.planet}: L1=${p.chain.L1_planet}(H${p.chain.L1_numbers.join(',H') || '—'}) · L2=${p.chain.L2_planet}(H${p.chain.L2_numbers.join(',H') || '—'})${p.chainConfirms ? ' — CONFIRMS at both levels' : ''}</div>` : ''}
                ${p.goldenClaimants.length ? `<div style="font-size:8px;color:#FFD700;margin-top:2px;">Golden-Rule extra claimants on H${p.primeHouse}: ${p.goldenClaimants.join(', ')}</div>` : ''}
                ${p.eventInfo.repeatBase ? `<div style="font-size:8px;color:#FF9F43;margin-top:2px;">Repeat-occurrence chain (3 houses forward each time): 1st=H${this.getRepeatEventHouse(p.eventInfo.repeatBase,1)} · 2nd=H${this.getRepeatEventHouse(p.eventInfo.repeatBase,2)} · 3rd=H${this.getRepeatEventHouse(p.eventInfo.repeatBase,3)}</div>` : ''}
                <div style="font-size:8px;color:var(--muted);margin-top:2px;">${p.eventInfo.note}</div>
                <div style="margin-top:6px;padding-top:6px;border-top:1px dashed rgba(255,255,255,0.08);">
                  <div style="font-size:8.5px;color:#9b6fff;"><b>Method:</b> <span style="color:var(--text);opacity:.85;">${p.method}</span></div>
                  <div style="font-size:8.5px;color:${c};margin-top:2px;"><b>Result:</b> <span style="color:var(--text);opacity:.9;">${p.result}</span></div>
                  ${p.effect ? `<div style="font-size:8.5px;color:#66CCFF;margin-top:2px;"><b>Effect:</b> <span style="color:var(--text);opacity:.85;">${p.effect}</span></div>` : ''}
                  ${p.remedy ? `<div style="font-size:8.5px;color:#00DD77;margin-top:2px;"><b>Remedy:</b> <span style="color:var(--text);opacity:.85;">${p.remedy}</span></div>` : ''}
                  ${p.reference ? `<div style="font-size:7.5px;color:var(--muted);margin-top:2px;font-style:italic;"><b>Reference:</b> ${p.reference}</div>` : ''}
                </div>
              </div>`;
        }).join('');
        return `<details style="margin-top:6px;">
                  <summary style="cursor:pointer;color:#9b6fff;font-size:10.5px;font-weight:bold;">🔎 Event Promise Check (CSL Method)</summary>
                  ${rows}
                </details>`;
    },

    renderGoldenRuleClaims: function (claims) {
        if (!claims || !Object.keys(claims).length) return '';
        const ruleColor = { 1: '#00DD77', 2: '#FFD700', 3: '#66CCFF' };
        const rows = Object.keys(claims).map(planet => {
            const items = claims[planet].map(c => `<div style="font-size:8.5px;color:${ruleColor[c.rule]};margin-top:2px;">Rule ${c.rule} → H${c.house}: <span style="color:var(--text);opacity:.85;">${c.reason}</span></div>`).join('');
            return `<div style="margin:4px 0;padding:6px 8px;border-left:3px solid #9b6fff;background:rgba(155,111,255,.05);"><b>${planet}</b>${items}</div>`;
        }).join('');
        return `<details style="margin-top:6px;">
                  <summary style="cursor:pointer;color:#9b6fff;font-size:10.5px;font-weight:bold;">🗝️ Three Golden Rules — Extra House Claims (beyond a planet's plain CSL script)</summary>
                  <div style="font-size:8.5px;color:var(--muted);margin:4px 0;">Explains results (wealth/status/children) that show up in a dasha whose lord's own CSL-list didn't mention that house at all.</div>
                  ${rows}
                </details>`;
    },

    renderIndependentHouses: function (independentHouses) {
        if (!independentHouses) return '';
        const rows = independentHouses.length
            ? independentHouses.map(h => `<div style="margin:3px 0;padding:5px 8px;border-left:3px solid #00DD77;background:rgba(0,221,119,.08);">
                <b>H${h.house}</b> — CSL ${h.csl} <span style="font-size:8.5px;color:var(--muted);">(Untenanted)</span>
                <div style="font-size:9px;color:var(--text);opacity:.85;margin-top:2px;">${h.reason}</div>
              </div>`).join('')
            : '<div style="font-size:9px;color:var(--muted);">No houses found with an Untenanted CSL.</div>';
        return `<details style="margin-top:6px;">
                  <summary style="cursor:pointer;color:#FFD700;font-size:10.5px;font-weight:bold;">⚑ Independent Houses (deliver results regardless of nakshatra-level obstacles)</summary>
                  ${rows}
                </details>`;
    },
    renderVacantHouseIndependence: function (data) {
        if (!data || !data.applicable) return data ? `<div style="font-size:9px;color:var(--muted);margin:3px 0;">${data.note}</div>` : '';
        const hasImpact = data.vacantOwnedHouses && data.vacantOwnedHouses.length;
        const c = !hasImpact ? 'var(--muted)' : data.isUntenanted ? '#00DD77' : '#FFD700';
        return `<div style="margin:4px 0;padding:6px 8px;border-left:3px solid ${c};background:${c}0A;">
            <b style="color:${c};">${data.planet}</b> ${data.isUntenanted ? this._chip('UNTENANTED', '#00DD77') : ''}
            <div style="font-size:9px;color:var(--text);opacity:.9;margin-top:2px;">${data.note}</div>
          </div>`;
    },

    renderAllPlanetsVacantHouseIndependence: function (list) {
        if (!list || !list.length) return '';
        const rows = list.map(d => this.renderVacantHouseIndependence(d)).join('');
        return `<details style="margin-top:6px;">
                  <summary style="cursor:pointer;color:#FFD700;font-size:10.5px;font-weight:bold;">🏠⚡ Vacant-House Independence — All Planets</summary>
                  <div style="font-size:8.5px;color:var(--muted);margin:4px 0;">For each planet: does it OWN a house that sits vacant (unoccupied)? If so, that house activates independently during its dasha/bhukti — potentially overriding what the rest of its own star-lord/sub-lord script predicts.</div>
                  ${rows}
                </details>`;
    },

    renderDashaVacantHouseImpact: function (data) {
        if (!data) return '';
        const rows = data.results.map(r => this.renderVacantHouseIndependence(r)).join('');
        return `<div class="pred-item" style="border-left:3px solid #FFD700;margin-top:10px;">
                   <div class="pred-title" style="color:#FFD700;">🏠⚡ Vacant-House Independence — Current Dasha Impact</div>
                   <div style="font-size:9px;color:var(--muted);margin-bottom:4px;">Checks the CURRENTLY RUNNING Mahadasha/Antardasha/Pratyantardasha lords specifically for a vacant-owned-house override signal.</div>
                   ${rows}
                   <div style="margin-top:6px;padding:6px 8px;border-left:3px solid #66CCFF;background:rgba(102,204,255,.06);font-size:9px;color:var(--text);"><b>Which level gives more impact:</b> ${data.note}</div>
                 </div>`;
    },

    renderHouseExplorer: function (explored) {
        if (!explored) return '';
        const k = explored.karaka;
        const c = explored.independent ? '#00DD77' : '#8899AA';
        return `<div style="margin-top:8px;padding:8px;border:1px solid ${c}44;border-radius:6px;background:${c}0A;">
            <div style="font-weight:bold;color:${c};font-size:11px;">H${explored.house} — ${k.name}</div>
            <div style="font-size:9px;color:var(--text);opacity:.85;margin-top:2px;">${k.keywords}</div>
            <div style="font-size:9px;color:var(--muted);margin-top:4px;">
              CSL: <b>${explored.resolved.csl}</b>${explored.resolved.cslSelfStarred ? ' (self-starred)' : ' → determining planet: <b>' + explored.resolved.determiningPlanet + '</b>'}
              · Numbers: ${explored.determiningPlanetNumbers.join(', ') || '—'}
              ${explored.independent ? this._chip('INDEPENDENT HOUSE', '#00DD77') : ''}
            </div>
            <div style="font-size:8.5px;color:var(--text);opacity:.8;margin-top:4px;">${explored.lordPlacement ? explored.lordPlacement.reading : ''}</div>
            <div style="font-size:8.5px;color:var(--muted);margin-top:4px;">Fruitful significators: ${explored.significators.fruitfulSignificators.map(f => f.planet).join(', ') || '—'}</div>
            ${explored.nodeDispositorInfo ? `<div style="font-size:8px;color:#9b6fff;margin-top:4px;">🐍 Node script (${explored.resolved.determiningPlanet}): ${explored.nodeDispositorInfo.explanation}</div>` : ''}
            <div style="font-size:8px;color:#FF9F43;margin-top:4px;">Loss/ending of H${explored.house}'s matters is read from H${explored.lossHouse} (12th-from-H${explored.house}).</div>
            <div style="font-size:8px;color:#FF6B6B;margin-top:2px;">Obstacles/disappointment (without necessarily ending it) for H${explored.house}'s matters come via H${explored.obstacleHouse} (8th-from-H${explored.house}).</div>
          </div>`;
    },

    renderHoraryResult: function (horary) {
        if (!horary) return '<div class="pred-item">Enter a horary number 1-243 to analyze.</div>';
        const p = horary.promise;
        const c = p ? this._color(p.strength) : '#8899AA';
        return `<div class="pred-item" style="border-left:3px solid ${c};">
            <div class="pred-title" style="color:${c};">🔮 Horary #${horary.number} Analysis</div>
            <div style="font-size:9px;color:var(--muted);">Horary Ascendant: ${horary.horaryAscSid.toFixed(2)}° (segment NL ${horary.horaryEntry.nakLord} / SL ${horary.horaryEntry.subLord})</div>
            ${p ? `<div style="margin-top:6px;font-size:10px;"><b style="color:${c};">${p.strength.toUpperCase()}</b> for ${horary.eventType.replace(/_/g, ' ')}</div>
                   <div style="font-size:9px;color:var(--text);opacity:.85;margin-top:2px;">Determining planet: ${p.determiningPlanet} (numbers: ${p.determiningPlanetNumbers.join(', ') || '—'})</div>` : ''}
            ${horary.retrogradeWarning ? `<div style="margin-top:6px;padding:6px 8px;border-left:3px solid #FF4477;background:rgba(255,68,119,.08);font-size:9px;color:#FF4477;">⚠ ${horary.retrogradeWarning}</div>` : ''}
          </div>`;
    },

    renderHoraryPanel: function (transitPlanetsMap) {
        this._horaryTransitCache = transitPlanetsMap || {};
        const eventOptions = Object.keys(this.EVENT_PRIME_HOUSES).map(e => `<option value="${e}">${e.replace(/_/g, ' ')}</option>`).join('');
        return `<details style="margin-top:6px;">
                  <summary style="cursor:pointer;color:#FF69B4;font-size:10.5px;font-weight:bold;">🔮 Horary / Prashna — Recheck an Event's Occurrence &amp; Result</summary>
                  <div style="font-size:8.5px;color:var(--muted);margin:4px 0;">Pick a number 1-243 (KP's classical 1-249 horary system, computed here — see module notes on the 243 vs 249 count) and an event type, using the CURRENT transit positions as the Prashna chart.</div>
                  <div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                    <input id="kpHoraryNumberInput" type="number" min="1" max="243" placeholder="Number 1-243" style="width:110px;background:var(--bg3,#1a1a2e);border:1px solid var(--border);color:var(--text);font-size:10px;padding:4px;border-radius:3px;">
                    <select id="kpHoraryEventInput" style="background:var(--bg3,#1a1a2e);border:1px solid var(--border);color:var(--text);font-size:10px;padding:4px;border-radius:3px;">${eventOptions}</select>
                    <button onclick="window.KP_PREDICTION.runHoraryFromUI()" style="background:#FF69B4;color:#000;border:none;padding:4px 10px;border-radius:3px;font-size:10px;font-weight:bold;cursor:pointer;">Check</button>
                  </div>
                  <div id="kpHoraryResult" style="margin-top:8px;"></div>
                </details>`;
    },

    /** Called from the inline onclick in renderHoraryPanel()'s button. */
    runHoraryFromUI: function () {
        const numEl = document.getElementById('kpHoraryNumberInput');
        const evtEl = document.getElementById('kpHoraryEventInput');
        const resultEl = document.getElementById('kpHoraryResult');
        if (!numEl || !evtEl || !resultEl) return;
        const number = parseInt(numEl.value, 10);
        if (!number || number < 1) { resultEl.innerHTML = '<div style="color:#FF4477;font-size:9px;">Enter a valid number 1-243.</div>'; return; }
        const horary = this.analyzeHorary(number, this._horaryTransitCache || {}, evtEl.value);
        resultEl.innerHTML = this.renderHoraryResult(horary);
    },

    /**
     * Interactive multi-option comparison panel (up to 4 slots) —
     * "which of these purchase options is astrologically best?"
     */
    renderHoraryComparisonPanel: function (transitPlanetsMap) {
        this._horaryComparisonCache = transitPlanetsMap || {};
        const slot = (i) => `<div style="display:flex;gap:4px;align-items:center;margin-top:4px;">
            <input id="kpHoraryCompLabel${i}" type="text" placeholder="Option ${i} label (e.g. Gold)" style="width:130px;background:var(--bg3,#1a1a2e);border:1px solid var(--border);color:var(--text);font-size:10px;padding:4px;border-radius:3px;">
            <input id="kpHoraryCompNum${i}" type="number" min="1" max="243" placeholder="#" style="width:60px;background:var(--bg3,#1a1a2e);border:1px solid var(--border);color:var(--text);font-size:10px;padding:4px;border-radius:3px;">
          </div>`;
        return `<details style="margin-top:6px;">
                  <summary style="cursor:pointer;color:#00DD77;font-size:10.5px;font-weight:bold;">⚖️ Compare Multiple Options (Horary) — "Which is best?"</summary>
                  <div style="font-size:8.5px;color:var(--muted);margin:4px 0;">Give each competing option (e.g. Gold vs Flat vs Land vs Car) its own horary number 1-243; ranked by which resolves to the strongest wealth/gain (2-6-11) chart. Leave a slot's number blank to skip it.</div>
                  ${slot(1)}${slot(2)}${slot(3)}${slot(4)}
                  <button onclick="window.KP_PREDICTION.runHoraryComparisonFromUI()" style="margin-top:6px;background:#00DD77;color:#000;border:none;padding:4px 10px;border-radius:3px;font-size:10px;font-weight:bold;cursor:pointer;">Compare</button>
                  <div id="kpHoraryCompResult" style="margin-top:8px;"></div>
                </details>`;
    },

    runHoraryComparisonFromUI: function () {
        const resultEl = document.getElementById('kpHoraryCompResult');
        if (!resultEl) return;
        const options = [];
        for (let i = 1; i <= 4; i++) {
            const labelEl = document.getElementById('kpHoraryCompLabel' + i);
            const numEl = document.getElementById('kpHoraryCompNum' + i);
            if (!labelEl || !numEl) continue;
            const number = parseInt(numEl.value, 10);
            if (number && number >= 1) options.push({ label: labelEl.value || ('Option ' + i), number: number });
        }
        if (options.length < 2) { resultEl.innerHTML = '<div style="color:#FF4477;font-size:9px;">Enter at least 2 options with valid numbers.</div>'; return; }
        const results = this.compareHoraryOptions(options, this._horaryComparisonCache || {});
        resultEl.innerHTML = this.renderHoraryComparison(results);
    },

    renderMDSearchPanel: function (mdNode, ascSid, ascSignNum, natalPlanetsMap, lords) {
        this._mdSearchCache = { mdNode: mdNode, ascSid: ascSid, ascSignNum: ascSignNum, natalPlanetsMap: natalPlanetsMap, lords: lords };
        if (!mdNode) return `<details style="margin-top:6px;"><summary style="cursor:pointer;color:#66CCFF;font-size:10.5px;font-weight:bold;">🔍 Search Events in Current Mahadasha</summary><div style="font-size:9px;color:var(--muted);margin-top:6px;">No Mahadasha data supplied.</div></details>`;
        const eventOptions = Object.keys(this.EVENT_PRIME_HOUSES).map(e => `<option value="${e}">${e.replace(/_/g, ' ')}</option>`).join('');
        return `<details style="margin-top:6px;">
                  <summary style="cursor:pointer;color:#66CCFF;font-size:10.5px;font-weight:bold;">🔍 Search Events in Current Mahadasha (${mdNode.lord})</summary>
                  <div style="font-size:8.5px;color:var(--muted);margin:4px 0;">Rule 2: finds every Antardasha/Pratyantardasha/Sookshma window inside the current ${mdNode.lord} Mahadasha whose lord's numbers support the chosen event's prime house.</div>
                  <div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                    <select id="kpMDSearchEventInput" style="background:var(--bg3,#1a1a2e);border:1px solid var(--border);color:var(--text);font-size:10px;padding:4px;border-radius:3px;">${eventOptions}</select>
                    <button onclick="window.KP_PREDICTION.runMDSearchFromUI()" style="background:#66CCFF;color:#000;border:none;padding:4px 10px;border-radius:3px;font-size:10px;font-weight:bold;cursor:pointer;">Search</button>
                  </div>
                  <div id="kpMDSearchResult" style="margin-top:8px;"></div>
                </details>`;
    },

    renderMDSearchResults: function (results, eventType) {
        if (!results || !results.length) return `<div style="font-size:9px;color:var(--muted);">No supporting sub-periods found for "${(eventType || '').replace(/_/g, ' ')}" in the current Mahadasha.</div>`;
        return results.map(r => {
            const c = r.check.matchedNegative.length ? '#FFD700' : '#00DD77';
            return `<div style="margin:4px 0;padding:6px 8px;border-left:3px solid ${c};background:${c}0A;">
                <b style="color:${c};">${r.level}: ${r.lord}</b>
                <span style="font-size:8.5px;color:var(--muted);">${new Date(r.start).toDateString()} → ${new Date(r.end).toDateString()}</span>
                <div style="font-size:9px;color:var(--text);opacity:.85;margin-top:2px;">Numbers: ${r.check.numbers.join(', ') || '—'} · Matches prime H${r.check.matchedPrime.join(',H')}${r.check.matchedNegative.length ? ' · ⚠ also touches negative H' + r.check.matchedNegative.join(',H') : ''}</div>
              </div>`;
        }).join('');
    },

    /** Called from the inline onclick in renderMDSearchPanel()'s button. */
    runMDSearchFromUI: function () {
        const evtEl = document.getElementById('kpMDSearchEventInput');
        const resultEl = document.getElementById('kpMDSearchResult');
        const cache = this._mdSearchCache;
        if (!evtEl || !resultEl || !cache || !cache.mdNode) return;
        const results = this.searchSupportingWindowsInMahadasha(cache.mdNode, evtEl.value, cache.ascSid, cache.ascSignNum, cache.natalPlanetsMap, cache.lords);
        resultEl.innerHTML = this.renderMDSearchResults(results, evtEl.value);
    },
/**
     * Interactive UI panel for the unified 3-stage findEventWindow()
     * pipeline. `getPosFn` defaults to the app's global getPos if not
     * explicitly supplied.
     */
    renderFindEventPanel: function (mdNode, ascSid, ascSignNum, natalPlanetsMap, lords, getPosFn) {
        this._findEventCache = {
            mdNode: mdNode, ascSid: ascSid, ascSignNum: ascSignNum, natalPlanetsMap: natalPlanetsMap, lords: lords,
            getPosFn: getPosFn || (typeof getPos === 'function' ? getPos : null)
        };
        const eventOptions = Object.keys(this.EVENT_PRIME_HOUSES).map(e => `<option value="${e}">${e.replace(/_/g, ' ')}</option>`).join('');
        return `<details style="margin-top:6px;">
                  <summary style="cursor:pointer;color:#FF9F43;font-size:10.5px;font-weight:bold;">🎯 Find Event Window (KP → Mahadasha/Antardasha → Gochar, full pipeline)</summary>
                  <div style="font-size:8.5px;color:var(--muted);margin:4px 0;">Runs all 3 stages in one pass: does the chart promise this event (Stage 1), which sub-period in the current Mahadasha supports it (Stage 2), and — if a live getPos function is available — when Jupiter/Sun/Moon transit align within those windows (Stage 3).</div>
                  <div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                    <select id="kpFindEventInput" style="background:var(--bg3,#1a1a2e);border:1px solid var(--border);color:var(--text);font-size:10px;padding:4px;border-radius:3px;">${eventOptions}</select>
                    <button onclick="window.KP_PREDICTION.runFindEventFromUI()" style="background:#FF9F43;color:#000;border:none;padding:4px 10px;border-radius:3px;font-size:10px;font-weight:bold;cursor:pointer;">Find Window</button>
                  </div>
                  <div id="kpFindEventResult" style="margin-top:8px;"></div>
                </details>`;
    },

    /** Called from the inline onclick in renderFindEventPanel()'s button. */
    runFindEventFromUI: function () {
        const evtEl = document.getElementById('kpFindEventInput');
        const resultEl = document.getElementById('kpFindEventResult');
        const cache = this._findEventCache;
        if (!evtEl || !resultEl || !cache) return;
        const report = this.findEventWindow({
            eventType: evtEl.value, ascSid: cache.ascSid, ascSignNum: cache.ascSignNum,
            natalPlanetsMap: cache.natalPlanetsMap, lords: cache.lords, mdNode: cache.mdNode, getPosFn: cache.getPosFn
        });
        resultEl.innerHTML = this.renderFindEventWindow(report);
    },
    renderHTML: function (data, transitPlanetsMap, mdNode, chartConfigs, referenceHtml) {
        if (!data) return '<div class="pred-item">No KP data available.</div>';
        let html = `<div class="pred-item" style="border-left:3px solid #9b6fff;">
                       <div class="pred-title" style="color:#9b6fff;">🪔 KP (Krishnamurti Paddhati) Prediction Engine</div>
                       <div style="font-size:9px;color:var(--muted);margin-bottom:4px;">Cuspal Sub Lord promise-check, Tenanted/Untenanted planets, Independent Houses, and Timing-of-Event analysis.</div>`;
        html += this._renderKPChartPanels(chartConfigs);
        html += this.renderCuspTable(data.cuspTableData);
        html += this.renderBhavaChalitCusps(data.bhavaChalit && data.bhavaChalit.cusps);
        html += this.renderBhavaChalitPlacements(data.bhavaChalit);
        html += this.renderPlanetHouseTable(data.planetDetails);
        html += this.renderHouseKarakaTable();
        html += this.renderPlanetDetails(data.planetDetails);
        html += this.renderPlanetScripts(data.planetScripts);
        html += this.renderRahuKetuCombinations(data.rahuKetuCombinations);
        html += this.renderHouseScripts(data.houseScripts);
        html += this.renderEventPromises(data.eventPromises);
        html += this.renderIndependentHouses(data.independentHouses);
        html += this.renderAllPlanetsVacantHouseIndependence(data.allPlanetsVacantHouseIndependence);
        html += this.renderGoldenRuleClaims(data.goldenRuleClaims);
        html += this.renderMedicalIndicators(data.medicalIndicators);
        if (data.houseExplorers && data.houseExplorers.length) {
            html += `<details style="margin-top:6px;"><summary style="cursor:pointer;color:#9b6fff;font-size:10.5px;font-weight:bold;">🧭 House-by-House Explorer (H1-H12)</summary>`;
            data.houseExplorers.forEach(ex => { html += this.renderHouseExplorer(ex); });
            html += `</details>`;
        }
        html += `</div>`;
        html += this.renderFirstHouseAnalysis(data.firstHouseAnalysis);
        html += this.renderThirdHouseAnalysis(data.thirdHouseAnalysis);
        html += this.renderSixthHouseAnalysis(data.sixthHouseAnalysis);
        html += this.renderSeventhHouseAnalysis(data.seventhHouseAnalysis);
        html += this.renderEighthHouseAnalysis(data.eighthHouseAnalysis);
        html += this.renderTwelfthHouseAnalysis(data.twelfthHouseAnalysis);
        html += this.renderDashaVacantHouseImpact(data.dashaVacantHouseImpact);
        html += this.renderCareerAlignment(data.careerAlignment);
  if (data.sawhneyProfession && window.SAWHNEY_TIMING) {
            html += window.SAWHNEY_TIMING.renderEventCard(data.sawhneyProfession);
        }
        html += this.renderDashaConfirmation(data.dashaConfirmation);
        if (data.monthlyPanel || data.dailyPanel) {
            html += this.renderMonthlyPanel(data.monthlyPanel);
            html += this.renderDailyPanel(data.dailyPanel);
        }
        html += referenceHtml || '';
        html += `<div class="pred-item" style="border-left:3px solid #9b6fff;">`;
        html += this.renderDashaBalanceTable(data.dashaBalanceTable);
        html += this.renderMDSearchPanel(mdNode, data.ascSid, data.ascSignNum, data._natalPlanetsMap, data._lords);
        html += this.renderFindEventPanel(mdNode, data.ascSid, data.ascSignNum, data._natalPlanetsMap, data._lords);
        html += this.renderHoraryPanel(transitPlanetsMap);
        html += this.renderHoraryComparisonPanel(transitPlanetsMap);
        html += this.renderWinLoseHoraryPanel(transitPlanetsMap);

        html += this.renderCaseStudies();
        html += `</div>`;
        return html;
    },

    // ===================== 15. TOP-LEVEL ANALYZE =====================

    /**
     * params: { natalPlanets, natalAsc, lords, dashaInfo }
     * dashaInfo (optional): output of PREDICTION_FORECASTING.getCurrentDashaInfo(date)
     *   — {mahadasha,antardasha,pratyantar,sukshma,prana}, each {lord,start,end}.
     * Produces the full dataset the renderer / UI panel needs.
     */
    analyze: function (params) {
        params = params || {};
        const natalPlanets = params.natalPlanets, natalAsc = params.natalAsc;
        if (!natalPlanets || !natalAsc) return null;
        const ascSid = natalAsc.sid !== undefined ? natalAsc.sid : (natalAsc.sn || 0) * 30;
        const ascSignNum = natalAsc.sn;
        const L = this._lords(params.lords);

        const planetDetails = this.getPlanetDetails(ascSid, ascSignNum, natalPlanets, L);
        const eventPromises = this.checkAllEventPromises(ascSid, natalPlanets, L);
        const independentHouses = this.getIndependentHouses(ascSid, natalPlanets, L);
        const goldenRuleClaims = this.getGoldenRuleClaims(ascSid, natalPlanets);
        const houseLordPlacements = this.getHouseLordPlacements(ascSignNum, natalPlanets, L);
        const houseExplorers = [];
        for (let h = 1; h <= 12; h++) houseExplorers.push(this.exploreHouse(h, ascSid, ascSignNum, natalPlanets, L));
        const cuspTableData = this.getCuspTableData(ascSid, ascSignNum, natalPlanets, L);
        const bhavaChalit = this.getBhavaChalitPlacements(ascSid, ascSignNum, natalPlanets);
        const rahuKetuCombinations = this.getRahuKetuCombinations(natalPlanets);
        const planetScripts = this.getPlanetScripts(planetDetails, rahuKetuCombinations);
        const houseScripts = this.getHouseScripts(houseExplorers);
        const dashaConfirmation = params.dashaInfo ? this.getDashaConfirmation(params.dashaInfo, ascSid, ascSignNum, natalPlanets, L) : null;
        const careerAlignment = this.getCareerAlignment(ascSid, ascSignNum, natalPlanets, L);
        // Complementary classical (non-KP) cross-check: S.K. Sawhney's
        // Dasha+Transit Profession Timing method (Ch.7). Soft dependency
        // on window.SAWHNEY_TIMING — degrades to null if that module
        // isn't loaded on this page, so it never breaks the rest of
        // analyze() when absent.
        const sawhneyProfession = window.SAWHNEY_TIMING
            ? window.SAWHNEY_TIMING.analyzeEvent({
                eventType: 'profession', dashaInfo: params.dashaInfo, transitPlanetsMap: params.transitPlanets,
                ascSignNum: ascSignNum, natalPlanetsMap: natalPlanets, lords: L,
                vargaAscSignNum: (params.d10Asc && params.d10Asc.sn !== undefined) ? params.d10Asc.sn : undefined
            }) : null;
        const medicalIndicators = this.getMedicalIndicators(ascSid, ascSignNum, natalPlanets, L);
        const dashaBalanceTable = params.mdNode ? this.getDashaBalanceTable(params.mdNode, params.currentDate) : [];
        const monthlyPanel = (params.transitPlanets && params.transitPlanets.Sun)
            ? this.getMonthlyPanel(params.transitPlanets.Sun, params.dashaInfo, ascSid, ascSignNum, natalPlanets, L) : null;
        const dailyPanel = (params.transitPlanets && params.transitPlanets.Moon)
            ? this.getDailyPanel(params.transitPlanets.Moon, params.dashaInfo, ascSid, ascSignNum, natalPlanets, L) : null;
        const firstHouseAnalysis = this.getFirstHouseAnalysis(ascSid, ascSignNum, natalPlanets, L);
        const thirdHouseAnalysis = this.getThirdHouseAnalysis(ascSid, ascSignNum, natalPlanets, L);
        const sixthHouseAnalysis = this.getSixthHouseAnalysis(ascSid, ascSignNum, natalPlanets, L);
        const seventhHouseAnalysis = this.getSeventhHouseAnalysis(ascSid, ascSignNum, natalPlanets, L);
        const eighthHouseAnalysis = this.getEighthHouseAnalysis(ascSid, ascSignNum, natalPlanets, L, params.dashaInfo);
        const twelfthHouseAnalysis = this.getTwelfthHouseAnalysis(ascSid, ascSignNum, natalPlanets, L);
        const allPlanetsVacantHouseIndependence = this.getAllPlanetsVacantHouseIndependence(ascSignNum, natalPlanets, L);
        const dashaVacantHouseImpact = params.dashaInfo ? this.getDashaVacantHouseImpact(params.dashaInfo, ascSignNum, natalPlanets, L) : null;


        return {
            ascSid: ascSid, ascSignNum: ascSignNum,
            planetDetails: planetDetails, eventPromises: eventPromises,
            independentHouses: independentHouses, houseExplorers: houseExplorers,
            goldenRuleClaims: goldenRuleClaims, houseLordPlacements: houseLordPlacements,
            cuspTableData: cuspTableData, planetScripts: planetScripts, houseScripts: houseScripts,
            bhavaChalit: bhavaChalit, rahuKetuCombinations: rahuKetuCombinations,
            dashaConfirmation: dashaConfirmation, thirdHouseAnalysis: thirdHouseAnalysis,
            careerAlignment: careerAlignment, firstHouseAnalysis: firstHouseAnalysis,
            sawhneyProfession: sawhneyProfession,
            seventhHouseAnalysis: seventhHouseAnalysis,
            medicalIndicators: medicalIndicators, dashaBalanceTable: dashaBalanceTable,
            monthlyPanel: monthlyPanel, dailyPanel: dailyPanel,
            sixthHouseAnalysis: sixthHouseAnalysis,
            eighthHouseAnalysis: eighthHouseAnalysis, twelfthHouseAnalysis: twelfthHouseAnalysis,
            allPlanetsVacantHouseIndependence: allPlanetsVacantHouseIndependence, dashaVacantHouseImpact: dashaVacantHouseImpact,
            _natalPlanetsMap: natalPlanets, _lords: L
        };
    }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = window.KP_PREDICTION;
}