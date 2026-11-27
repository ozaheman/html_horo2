(function (root, factory) {
    const api = factory();
    if (typeof module === "object" && module.exports) module.exports = api;
    if (root) root.BPHS_PREDICTIONS = api;
})(typeof window !== "undefined" ? window : null, function () {
    "use strict";

    const signs = [
        "aries", "taurus", "gemini", "cancer", "leo", "virgo",
        "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces"
    ];
    const grahas = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
    const signLords = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"];
    const exaltationSigns = {
        Sun: "aries",
        Moon: "taurus",
        Mars: "capricorn",
        Mercury: "virgo",
        Jupiter: "cancer",
        Venus: "pisces",
        Saturn: "libra"
    };
    const chapters = [
        { chapter: 1, title: "The Creation" },
        { chapter: 2, title: "Great Incarnations (of the Lord)" },
        { chapter: 3, title: "Planetary Characters and Description" },
        { chapter: 4, title: "Zodiacal Signs Described" },
        { chapter: 5, title: "Special Ascendants" },
        { chapter: 6, title: "The Sixteen Divisions of a Sign" },
        { chapter: 7, title: "Divisional Consideration" },
        { chapter: 8, title: "Aspects of the Signs" },
        { chapter: 9, title: "Evils at Birth" },
        { chapter: 10, title: "Antidotes for Evils" },
        { chapter: 11, title: "Judgement of Houses" },
        { chapter: 12, title: "Effects of the First House" },
        { chapter: 13, title: "Effects of the Second House" },
        { chapter: 14, title: "Effects of the Third House" },
        { chapter: 15, title: "Effects of the Fourth House" },
        { chapter: 16, title: "Effects of the Fifth House" },
        { chapter: 17, title: "Effects of the Sixth House" },
        { chapter: 18, title: "Effects of the Seventh House" },
        { chapter: 19, title: "Effects of the Eighth House" },
        { chapter: 20, title: "Effects of the Ninth House" },
        { chapter: 21, title: "Effects of the Tenth House" },
        { chapter: 22, title: "Effects of the Eleventh House" },
        { chapter: 23, title: "Effects of the Twelfth House" },
        { chapter: 24, title: "Effects of the Bhava Lords" },
        { chapter: 25, title: "Effects of Non-Luminous Planets" },
        { chapter: 26, title: "Evaluation of Planetary Aspects" },
        { chapter: 27, title: "Evaluation of Strengths" },
        { chapter: 28, title: "Ishta and Kashta Balas" },
        { chapter: 29, title: "Bhava Padas" },
        { chapter: 30, title: "Upapada" },
        { chapter: 31, title: "Argala or Planetary Intervention" },
        { chapter: 32, title: "Planetary Karakatwas" },
        { chapter: 33, title: "Effects of Karakamsa" },
        { chapter: 34, title: "Yoga Karakas" },
        { chapter: 35, title: "Nabhasa Yogas" },
        { chapter: 36, title: "Many Other Yogas" },
        { chapter: 37, title: "Lunar Yogas" },
        { chapter: 38, title: "Solar Yogas" },
        { chapter: 39, title: "Raja Yogas" },
        { chapter: 40, title: "Yogas for Royal Association" },
        { chapter: 41, title: "Yogas for Wealth" },
        { chapter: 42, title: "Combinations for Penury" },
        { chapter: 43, title: "Longevity" },
        { chapter: 44, title: "Maraka (Killer) Planets" },
        { chapter: 45, title: "Planetary Avasthas" }
    ];

    const chapterTitles = {};
    chapters.forEach(function (item) { chapterTitles[item.chapter] = item.title; });

    function entry(chapter, reference, topic, applicability, paraphrase, limitation, type) {
        return {
            chapter: chapter,
            chapterTitle: chapterTitles[chapter],
            reference: reference,
            topic: topic,
            applicability: applicability,
            paraphrase: paraphrase,
            limitation: limitation,
            type: type || "method"
        };
    }

    const entries = [
        entry(1, "Chapter 1, creation narrative", "Source context", "General source note", "The chapter presents a cosmological account, not a chart-placement rule.", "Retained as historical context; no personal prediction is derived from it.", "caution"),
        entry(2, "Chapter 2, incarnations narrative", "Source context", "General source note", "The chapter recounts religious incarnations and does not provide a chart-matching rule.", "Religious narrative is not converted into a claim about a chart.", "caution"),
        entry(3, "Chapter 3, planetary characters, dignities, and relationships", "Planetary framework", "Use when interpreting supplied planet positions", "The chapter lays out the text's planet classifications, relationships, and dignity scheme as context for later rules.", "A planet's label alone is not treated as a complete prediction; the extract's terminology and rules are source-specific.", "method"),
        entry(4, "Chapter 4, sign names, classifications, and sign descriptions", "Sign framework", "Use when sign data are available", "The chapter describes the twelve signs and their traditional classifications; use these as context for sign-based rules.", "Sign descriptions are not presented as verified facts about a person.", "method"),
        entry(5, "Chapter 5, special ascendants; section on their use", "Special ascendants", "Requires Bhava, Hora, or Ghatika Lagna calculations", "The text advises comparing house charts made from special ascendants rather than relying only on the natal ascendant.", "The requested chart shape contains no birth-time calculations for these additional ascendants.", "method"),
        entry(6, "Chapter 6, the sixteen divisions of a sign", "Divisional charts", "Requires planetary longitudes and divisional-chart calculation", "The chapter describes several sign divisions and their construction.", "Sign and house alone are insufficient to calculate every division; no missing positions are inferred.", "method"),
        entry(7, "Chapter 7, use of the sixteen divisions and strength", "Divisional assessment", "Use only with the relevant divisional chart", "The text assigns different interpretive areas to different divisions and discusses proportional strength.", "No divisional-chart result is generated from the limited input shape.", "method"),
        entry(8, "Chapter 8, verses 1–5, sign aspects", "Sign aspects", "Returned when at least one supplied sign pair meets the described aspect rule", "Movable signs aspect the non-adjacent fixed signs, fixed signs the non-adjacent movable signs, and dual signs the other dual signs; occupants carry the sign's aspect.", "This is the chapter's sign-aspect scheme, not a complete calculation of every planetary aspect.", "method"),
        entry(9, "Chapter 9, Evils at Birth", "Historical-source caution", "General source note", "This chapter contains adverse birth and family predictions.", "Its deterministic claims about death, lifespan, health, and family harm are intentionally not reproduced or evaluated.", "caution"),
        entry(10, "Chapter 10, Antidotes for Evils", "Historical-source caution", "General source note", "The chapter discusses traditional remedies for adverse combinations.", "Remedial claims are historical and are not represented as effective or guaranteed.", "caution"),
        entry(11, "Chapter 11, indications of the twelve houses", "House framework", "Use as a traditional topic index", "The chapter lists subjects associated with each house as a framework for later delineations.", "House topics are not standalone outcomes; sensitive or deterministic claims are not inferred from this index.", "method"),
        entry(12, "Chapter 12, First House Effects (chapter heading not preserved in the body scan)", "First-house material", "General source note", "The extract's contents identify this chapter with first-house effects.", "The body scan omits this chapter heading; bodily, health, and other personal claims from this topic are not generated.", "caution"),
        entry(13, "Chapter 13, verses 3–5, second-house effects", "Wealth combinations", "A chart rule is returned only when the supplied house placements meet a cited condition", "The chapter gives conditional combinations involving the second- and eleventh-house lords, including an exchange or association in an angle or trine.", "These are traditional indications, not financial advice or a deterministic wealth forecast.", "method"),
        entry(14, "Chapter 14, third-house effects", "Third-house material", "General source note", "The chapter treats third-house indications, including courage and co-born relationships.", "No claims about the number, sex, or fate of relatives are generated.", "method"),
        entry(15, "Chapter 15, fourth-house effects", "Fourth-house material", "General source note", "The chapter discusses traditional fourth-house topics such as residence and comforts.", "Its conditionals are not automatically evaluated where aspect and strength details are missing.", "method"),
        entry(16, "Chapter 16, fifth-house effects", "Historical-source caution", "General source note", "This chapter includes traditional fifth-house material.", "Claims about conception, pregnancy, children, or their outcomes are intentionally excluded.", "caution"),
        entry(17, "Chapter 17, sixth-house effects", "Historical-source caution", "General source note", "This chapter discusses sixth-house combinations.", "Its disease, injury, and health predictions are intentionally excluded.", "caution"),
        entry(18, "Chapter 18, seventh-house effects", "Historical-source caution", "General source note", "This chapter treats seventh-house topics, including historical spouse-related delineations.", "Health, death, gendered morality, and deterministic claims about a spouse or relationship are not reproduced.", "caution"),
        entry(19, "Chapter 19, eighth-house effects", "Historical-source caution", "General source note", "The chapter focuses substantially on lifespan and related adverse predictions.", "Personal claims about death or lifespan are intentionally excluded.", "caution"),
        entry(20, "Chapter 20, ninth-house effects", "Ninth-house material", "General source note", "The chapter includes traditional ninth-house material concerning fortune and family themes.", "No personal death, health, or deterministic claims about another person's fate are generated.", "method"),
        entry(21, "Chapter 21, tenth-house effects", "Tenth-house material", "Use as a traditional topic index", "The chapter discusses work, activity, and recognition through tenth-house combinations.", "It is not a standalone career forecast; missing strength and timing factors remain unassessed.", "method"),
        entry(22, "Chapter 22, verse 2, eleventh-house effects", "Gains combinations", "A chart rule is returned only if the eleventh lord meets the cited placement condition", "The text associates the eleventh lord's placement in the eleventh, an angle, or a trine, or its exaltation, with gains.", "This is a traditional conditional indication, not a guaranteed financial result.", "method"),
        entry(23, "Chapter 23, twelfth-house effects", "Twelfth-house material", "General source note", "The chapter discusses expenses and other traditional twelfth-house topics.", "The extract's spiritual and moral claims are not treated as verifiable outcomes.", "method"),
        entry(24, "Chapter 24, effects of Bhava lords; concluding reconciliation section (verses 145–148 noted in the extract overview; chapter heading absent in the body scan)", "House-lord assessment", "Requires house lords and complete chart context", "The chapter gives placements of house lords; its overview specifically notes a section for weighing contrary indications.", "The chapter heading is not preserved in the body scan; no single placement is treated as decisive.", "method"),
        entry(25, "Chapter 25, effects of non-luminous planets", "Upagraha method", "Requires calculated Upagraha positions", "The chapter describes traditional effects of the non-luminous points and related calculated positions.", "The supplied chart shape has no Upagraha positions; adverse personal effects are not reproduced.", "method"),
        entry(26, "Chapter 26, evaluation of planetary aspects", "Planetary aspects", "Requires aspect and longitude calculations", "The chapter discusses planetary aspects and special considerations for Mars, Jupiter, and Saturn.", "The limited chart shape does not contain longitudes needed for the extract's detailed aspect evaluation.", "method"),
        entry(27, "Chapter 27, evaluation of strengths", "Strength assessment", "Requires strength calculations and additional chart data", "The chapter enumerates positional, directional, temporal, motional, and other strengths.", "No strength score is inferred from signs and houses alone.", "method"),
        entry(28, "Chapter 28, Ishta and Kashta Balas", "Strength assessment", "Requires dignity and strength calculations", "The chapter discusses beneficial and adverse strength measures and how they qualify effects.", "The measures are not computed from the limited chart input.", "method"),
        entry(29, "Chapter 29, Bhava Padas", "Pada method", "Requires Pada calculations", "The chapter describes Pada calculations and their traditional use in assessing topics such as resources.", "Required sign-lord and exception calculations are not supplied as input or derived here.", "method"),
        entry(30, "Chapter 30, Upapada", "Upapada method", "Requires Upapada and related placements", "The chapter sets out Upapada-based delineations.", "The chapter includes historically gendered and progeny-related claims; these are not reproduced.", "caution"),
        entry(31, "Chapter 31, formation and effects of Argala", "Argala method", "Requires relative house occupancy", "The chapter describes planetary intervention (Argala) and its obstruction by counter-indications.", "No Argala result is computed unless the necessary house relationships are established.", "method"),
        entry(32, "Chapter 32, planetary Karakatwas", "Significators", "Atmakaraka selection requires planetary longitudes", "The chapter defines Atmakaraka and other significators and discusses their interpretive role.", "The chart shape has no longitudes, so Karakas cannot be selected from it.", "method"),
        entry(33, "Chapter 33, Karakamsa placements", "Karakamsa method", "Requires Atmakaraka and divisional placements", "The chapter describes traditional interpretation from Karakamsa and houses counted from it.", "Those placements cannot be derived from the supplied sign-and-house fields alone.", "method"),
        entry(34, "Chapter 34, lordship principles and ascendant-specific Yoga Karakas", "Functional lordship", "Use only after establishing ascendant and house lordships", "The chapter distinguishes natural planetary nature from tendencies attributed to house ownership and considers ascendant-specific combinations.", "This is a source-specific interpretive framework, not an unconditional benefic/malefic label.", "method"),
        entry(35, "Chapter 35, verse 7, Rajju, Musala, and Nala formations", "Nabhasa yoga formations", "A chart rule is returned only when all nine listed graha positions are supplied and their signs share a modality", "The text associates all planets in movable, fixed, or dual signs, respectively, with Rajju, Musala, or Nala formation.", "This reports only the stated formation; it does not assert the yoga's promised life outcome.", "method"),
        entry(36, "Chapter 36, named combinations including Gajakesari and other yogas", "Yoga method", "Requires each combination's specified placements", "The chapter collects multiple named combinations, each with its own conditions.", "No yoga is inferred from its name alone; sensitive deterministic claims are omitted.", "method"),
        entry(37, "Chapter 37, lunar yogas", "Lunar yoga method", "Requires Moon-relative placements and context", "The chapter discusses several combinations counted from or involving the Moon.", "The chapter includes severe outcomes; these are not reproduced as personal predictions.", "caution"),
        entry(38, "Chapter 38, verse 1, Vesi, Vosi, and Ubhayachari formations", "Solar yoga formations", "A chart rule is returned when non-Moon planets occupy the stated houses relative to the Sun", "Excluding the Moon, a planet in the second from the Sun is called Vesi, one in the twelfth Vosi, and placements in both Ubhayachari.", "Only the formation is identified; the chapter's deterministic character and status claims are not repeated.", "method"),
        entry(39, "Chapter 39, Raja Yogas", "Yoga method", "Requires each stated lordship, Karaka, and aspect condition", "The chapter sets out multiple Raja Yoga combinations with distinct conditions.", "No status or authority outcome is promised from a partial chart match.", "method"),
        entry(40, "Chapter 40, Yogas for Royal Association", "Historical-source caution", "General source note", "The chapter describes combinations framed around historical royal association.", "The historical social-status claims are not converted into modern personal predictions.", "caution"),
        entry(41, "Chapter 41, verse 6, wealth combinations", "Wealth combination", "A chart rule is returned when Jupiter is in its own sign in house five and Mercury is in house eleven", "The text gives this specific Jupiter-and-Mercury placement as a wealth combination.", "This is a traditional conditional indication, not financial advice or a guaranteed outcome.", "method"),
        entry(42, "Chapter 42, combinations for penury", "Historical-source caution", "General source note", "The chapter lists traditional combinations framed as poverty.", "Deterministic personal predictions of deprivation are not generated.", "caution"),
        entry(43, "Chapter 43, longevity methods", "Historical-source caution", "General source note", "The chapter discusses multiple traditional lifespan-calculation methods.", "Personal claims about death or lifespan are intentionally excluded.", "caution"),
        entry(44, "Chapter 44, Maraka planets", "Historical-source caution", "General source note", "The chapter discusses traditional death-related classifications and timing.", "Personal claims about death, its timing, or its cause are intentionally excluded.", "caution"),
        entry(45, "Chapter 45, planetary Avasthas", "Avastha method", "Requires planetary degrees and other state-specific inputs", "The chapter explains states used to qualify traditional planetary interpretations.", "The chart shape does not contain the degrees and contextual data needed to calculate these states.", "method")
    ];

    const chartRules = [];

    function addRule(item, matches) {
        entries.push(item);
        chartRules.push({ item: item, matches: matches });
    }

    addRule(entry(8, "Chapter 8, verses 1–5, sign-aspect rule", "Sign aspects", "A sign pair in the chart satisfies the chapter's movable/fixed/dual aspect rule", "The text's sign-aspect relationships are present between chart placements.", "The match uses sign indices only and does not calculate the chapter 26 planetary aspects.", "chart-rule"), function (chart) {
        const positions = getPositions(chart);
        for (let i = 0; i < positions.length; i++) {
            for (let j = 0; j < positions.length; j++) {
                if (i !== j && signAspects(positions[i].signIndex, positions[j].signIndex)) return true;
            }
        }
        return false;
    });

    addRule(entry(13, "Chapter 13, verse 4, second- and eleventh-lord combination", "Wealth combination", "The second and eleventh lords exchange houses or join in an angle/trine", "The supplied placements match one of the chapter's stated second-/eleventh-lord combinations.", "This is only the text's conditional combination, not a prediction or financial advice.", "chart-rule"), function (chart) {
        const ascIndex = ascendantIndex(chart);
        if (ascIndex < 0) return false;
        const secondLord = signLords[(ascIndex + 1) % 12];
        const eleventhLord = signLords[(ascIndex + 10) % 12];
        const second = findPlanet(chart, secondLord);
        const eleventh = findPlanet(chart, eleventhLord);
        if (!second || !eleventh || !validHouse(second.house) || !validHouse(eleventh.house)) return false;
        return (second.house === 11 && eleventh.house === 2) ||
            (second.house === eleventh.house && [1, 4, 5, 7, 9, 10].indexOf(second.house) !== -1);
    });

    addRule(entry(22, "Chapter 22, verse 2, eleventh-lord placement", "Gains combination", "The eleventh lord is placed in the eleventh, an angle/trine, or its exaltation sign", "The supplied chart matches a placement the chapter associates with gains.", "This is a traditional indication only; no amount, certainty, or timing is inferred.", "chart-rule"), function (chart) {
        const ascIndex = ascendantIndex(chart);
        if (ascIndex < 0) return false;
        const lord = signLords[(ascIndex + 10) % 12];
        const planet = findPlanet(chart, lord);
        if (!planet) return false;
        const inHouseGroup = validHouse(planet.house) && [1, 4, 5, 7, 9, 10, 11].indexOf(planet.house) !== -1;
        return inHouseGroup || normalizeSign(planet.sign, planet.signIndex) === normalizeSign(exaltationSigns[lord]);
    });

    addRule(entry(35, "Chapter 35, verse 7, Rajju/Musala/Nala", "Nabhasa yoga formation", "All nine listed grahas have known signs and all signs share one modality", "The supplied signs meet the text's stated all-movable, all-fixed, or all-dual formation condition.", "Only the named formation is returned; the text's associated life-outcome claims are not asserted.", "chart-rule"), function (chart) {
        const positions = grahas.map(function (name) { return findPlanet(chart, name); });
        if (positions.some(function (planet) { return !planet; })) return false;
        const indices = positions.map(function (planet) { return normalizeSign(planet.sign, planet.signIndex); });
        if (indices.some(function (index) { return index < 0; })) return false;
        const modality = indices[0] % 3;
        return indices.every(function (index) { return index % 3 === modality; });
    });

    addRule(entry(38, "Chapter 38, verse 1, Sun-relative placements", "Solar yoga formation", "At least one non-Moon planet is in the second or twelfth house counted from the Sun", "The supplied house placements meet a Vesi or Vosi condition; placements on both sides meet Ubhayachari.", "Only formation is identified; the associated personal character or status claims are not asserted.", "chart-rule"), function (chart) {
        const sun = findPlanet(chart, "Sun");
        if (!sun || !validHouse(sun.house)) return false;
        return grahas.some(function (name) {
            if (name === "Sun" || name === "Moon") return false;
            const planet = findPlanet(chart, name);
            if (!planet || !validHouse(planet.house)) return false;
            const distance = (planet.house - sun.house + 12) % 12;
            return distance === 1 || distance === 11;
        });
    });

    addRule(entry(41, "Chapter 41, verse 6, Jupiter and Mercury", "Wealth combination", "Jupiter is in its own sign in house five and Mercury is in house eleven", "The supplied placements meet the specific combination stated in the chapter.", "The source's traditional claim is not a guaranteed financial outcome or financial advice.", "chart-rule"), function (chart) {
        const jupiter = findPlanet(chart, "Jupiter");
        const mercury = findPlanet(chart, "Mercury");
        if (!jupiter || !mercury || !validHouse(jupiter.house) || !validHouse(mercury.house)) return false;
        const jupiterSign = normalizeSign(jupiter.sign, jupiter.signIndex);
        return jupiter.house === 5 && mercury.house === 11 &&
            (jupiterSign === 8 || jupiterSign === 11);
    });

    function normalizeName(value) {
        return String(value || "").trim().toLowerCase();
    }

    function normalizeSign(sign, signIndex) {
        if (typeof signIndex === "number" && Number.isInteger(signIndex) && signIndex >= 0 && signIndex < 12) {
            return signIndex;
        }
        const key = normalizeName(sign).replace(/[\s_-]+/g, "");
        const aliases = {
            aries: 0, mesha: 0, taurus: 1, vrishabha: 1, gemini: 2, mithuna: 2,
            cancer: 3, karkata: 3, leo: 4, simha: 4, virgo: 5, kanya: 5,
            libra: 6, tula: 6, scorpio: 7, vrischika: 7, sagittarius: 8, dhanu: 8,
            capricorn: 9, makara: 9, aquarius: 10, kumbha: 10, pisces: 11, meena: 11
        };
        return Object.prototype.hasOwnProperty.call(aliases, key) ? aliases[key] : -1;
    }

    function signAspects(from, to) {
        const offset = (to - from + 12) % 12;
        if (offset === 0) return false;
        const modality = from % 3;
        if (modality === 0) return to % 3 === 1 && offset !== 1;
        if (modality === 1) return to % 3 === 0 && offset !== 11;
        return to % 3 === 2;
    }

    function canonicalPlanet(name) {
        const key = normalizeName(name);
        return grahas.find(function (planet) { return normalizeName(planet) === key; }) || null;
    }

    function findPlanet(chart, name) {
        const planets = chart && chart.planets;
        if (!planets || typeof planets !== "object") return null;
        const target = canonicalPlanet(name);
        if (!target) return null;
        const key = Object.keys(planets).find(function (candidate) {
            return canonicalPlanet(candidate) === target;
        });
        if (!key || !planets[key] || typeof planets[key] !== "object") return null;
        const planet = planets[key];
        return {
            sign: planet.sign,
            signIndex: planet.signIndex,
            house: Number(planet.house)
        };
    }

    function getPositions(chart) {
        const result = [];
        grahas.forEach(function (name) {
            const planet = findPlanet(chart, name);
            if (!planet) return;
            const index = normalizeSign(planet.sign, planet.signIndex);
            if (index >= 0) result.push({ name: name, signIndex: index });
        });
        const asc = chart && chart.ascendant;
        if (asc) {
            const index = normalizeSign(asc.sign, asc.signIndex);
            if (index >= 0) result.push({ name: "Ascendant", signIndex: index });
        }
        return result;
    }

    function ascendantIndex(chart) {
        const asc = chart && chart.ascendant;
        return asc ? normalizeSign(asc.sign, asc.signIndex) : -1;
    }

    function validHouse(value) {
        return Number.isInteger(value) && value >= 1 && value <= 12;
    }

    function getPredictions(chart) {
        const matched = chartRules.filter(function (rule) {
            return rule.matches(chart || {});
        }).map(function (rule) { return rule.item; });
        const included = entries.filter(function (item) { return item.type !== "chart-rule"; }).concat(matched);
        return included.sort(function (a, b) {
            return a.chapter - b.chapter || (a.type === "chart-rule" ? 1 : -1);
        }).map(function (item) { return Object.assign({}, item); });
    }

    return {
        name: "Brihat Parasara Hora Sastra",
        chapters: chapters.map(function (item) { return Object.assign({}, item); }),
        entries: entries.map(function (item) { return Object.assign({}, item); }),
        getPredictions: getPredictions
    };
});
