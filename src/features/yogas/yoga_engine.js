/**
 * Yoga Engine - Detection, Calculation, and Analysis
 * Detects all yogas present in a birth chart and calculates their strength
 */

/**
 * Main function to detect all yogas in a chart
 * Returns both detected yogas AND all available yogas (for reference)
 * @param {Object} birthChart - Chart object with planets, houses, lagna
 * @param {String} vargaName - Optional name of the varga (e.g. 'D1', 'D9')
 * @returns {Array} Array of all yogas with analysis (detected: true/false)
 */
function detectAllYogasInChart(birthChart, vargaName = 'D1') {
    if (!window.YOGAS_DATA || !Array.isArray(window.YOGAS_DATA)) return [];
    const allYogas = [];
    const seen = new Set();
    const requestedVarga = Number(String(vargaName).replace(/\D/g, '')) || 1;
    const supportsVarga = yoga => {
        const applicable = Array.isArray(yoga.applicableVargas)
            ? yoga.applicableVargas
            : [Number.isInteger(yoga.varga) ? yoga.varga : 1];
        return applicable.includes(requestedVarga);
    };
    const slug = value => String(value || '').toLowerCase().normalize('NFKD')
        .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const registry = window.JYOTISH_RULE_REGISTRY;
    const variants = registry?.getAll?.({family:'yoga_variant'}) || [];

    window.YOGAS_DATA.forEach(yogaTemplate => {
        if (!yogaTemplate || !supportsVarga(yogaTemplate)) return;
        const key = slug(yogaTemplate.name);
        if (!key || seen.has(key)) return;
        seen.add(key);

        let evaluation = {status:'not_evaluated', result:false, rationale:'No evaluator is available.'};
        let registryEntry = registry?.get?.(yogaTemplate.name, 'yoga');
        try {
            evaluation = registry?.evaluate
                ? registry.evaluate(yogaTemplate.name, birthChart, 'yoga')
                : (typeof yogaTemplate.evaluate === 'function'
                    ? (window.JYOTISH_SHARED_ENGINE?.normalizeEvaluation
                        ? window.JYOTISH_SHARED_ENGINE.normalizeEvaluation(yogaTemplate.evaluate(birthChart), 'calculated')
                        : yogaTemplate.evaluate(birthChart))
                    : evaluation);
        } catch (error) {
            evaluation = {status:'not_evaluated', result:false, rationale:`Evaluation failed: ${error.message}`};
        }
        if (!evaluation || typeof evaluation.result !== 'boolean') {
            evaluation = {status:'not_evaluated', result:false, rationale:'Evaluator returned an unsupported result.'};
        }

        const sourceVariantResults = variants
            .filter(v => v.canonicalRuleId === key)
            .map(v => {
                const result = registry.evaluate(v.variantName || v.name, birthChart, 'yoga_variant');
                return {
                    id:v.id, name:v.variantName || v.name, source:v.source,
                    sourceTradition:v.sourceTradition, method:v.formula,
                    implementationStatus:v.implementationStatus,
                    result:!!result.result, status:result.status,
                    coverageStatus:result.coverageStatus || (result.status === 'not_evaluated' ? 'not_evaluated' : v.implementationStatus),
                    rationale:result.rationale || ''
                };
            });

        const isDetected = evaluation.result === true;
        const rationaleText = isDetected ? (evaluation.rationale || '') : '';
        const planetNames = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
        const combinedText = (rationaleText + ' ' + (yogaTemplate.description || '')).replace(/Lord of H\d+/g, '');
        const triggeringPlanets = [];
        if (isDetected) {
            planetNames.forEach(name => {
                if (combinedText.includes(name) && birthChart?.planets?.[name]) {
                    const planetData = birthChart.planets[name];
                    const houseStr = planetData.house ? `H${planetData.house}` : '';
                    triggeringPlanets.push(`${name}: ${planetData.sign || ''} ${parseFloat(planetData.deg||0).toFixed(1)}° ${houseStr}`.trim());
                }
            });
        }

        const implementationStatus = registryEntry?.implementationStatus ||
            (typeof yogaTemplate.evaluate === 'function' ? 'calculated' : 'unavailable');
        const coverageStatus = evaluation.status === 'not_evaluated'
            ? 'not_evaluated'
            : (evaluation.coverageStatus || implementationStatus);
        allYogas.push({
            ...yogaTemplate,
            ruleId:registryEntry?.ruleId || key,
            source:registryEntry?.source || yogaTemplate.source || null,
            sourceTradition:registryEntry?.sourceTradition || yogaTemplate.sourceTradition || null,
            formula:registryEntry?.formula || yogaTemplate.methodOfCalculation || yogaTemplate.description || null,
            coverageNote:registryEntry?.coverageNote || null,
            implementationStatus,
            coverageStatus,
            detected:isDetected,
            rationale:rationaleText,
            triggeringPlanets,
            varga:vargaName,
            isReference:!isDetected,
            evaluationStatus:isDetected?'present':(evaluation.status==='not_evaluated'?'not_evaluated':'not_present'),
            strength:isDetected?calculateYogaStrengthLevel(yogaTemplate,birthChart):yogaTemplate.strength,
            supportingFactors:isDetected?findSupportingFactors(yogaTemplate,birthChart):[],
            remedyPlan:generateRemedyPlan(yogaTemplate),
            sourceVariantResults
        });
    });
    return allYogas;
}

/**
 * Evaluate the source-defined Dosha inventory independently from Yoga rows.
 * Variants are not merged into a single truth value: each rule retains its
 * own source, method, coverage status, and rationale.
 */
function detectAllDoshasInChart(birthChart) {
    const registry = window.JYOTISH_RULE_REGISTRY;
    const rules = registry?.getAll?.({family:'dosha'}) ||
        (Array.isArray(window.JH_REFERENCE_DOSHAS) ? window.JH_REFERENCE_DOSHAS : []);
    const seen = new Set();
    return rules.filter(rule => {
        const key = String(rule.name || '').toLowerCase();
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
    }).map(rule => {
        const result = registry?.evaluate
            ? registry.evaluate(rule.name, birthChart, 'dosha')
            : (typeof rule.evaluate === 'function' ? rule.evaluate(birthChart) :
                {status:'not_evaluated',result:false,rationale:'Evaluator unavailable.'});
        const unknown = result?.status === 'not_evaluated';
        const entry = registry?.get?.(rule.name, 'dosha');
        return {
            ...rule,
            ruleId:entry?.ruleId || String(rule.name).toLowerCase().replace(/[^a-z0-9]+/g,'-'),
            source:entry?.source || rule.source || null,
            sourceTradition:entry?.sourceTradition || rule.sourceTradition || null,
            formula:entry?.formula || rule.method || null,
            implementationStatus:entry?.implementationStatus || (typeof rule.evaluate==='function'?'calculated':'unavailable'),
            coverageStatus:unknown?'not_evaluated':(result?.coverageStatus || entry?.implementationStatus || 'unavailable'),
            detected:!!result?.result,
            result:!!result?.result,
            rationale:result?.rationale || '',
            evaluationStatus:result?.result?'present':(unknown?'not_evaluated':'not_present'),
            coverageNote:entry?.coverageNote || null
        };
    });
}

function detectAllJyotishRules(birthChart, vargaName='D1') {
    return {
        yogas:detectAllYogasInChart(birthChart,vargaName),
        doshas:detectAllDoshasInChart(birthChart)
    };
}

/**
 * Calculate strength level of a yoga (affects display and remedies)
 * @param {Object} yoga - Yoga definition object
 * @param {Object} chart - Birth chart
 * @returns {Object} Strength details
 */
function calculateYogaStrengthLevel(yoga, chart) {
    let strengthScore = 50; // Base score
    let factors = [];
    
    // Check if planets are in good dignity
    if (yoga.planets && Array.isArray(yoga.planets)) {
        yoga.planets.forEach(planetName => {
            const planet = chart.planets[planetName];
            if (planet) {
                if (planet.status === 'Own' || planet.status === 'Exalt.') {
                    strengthScore += 10;
                    factors.push(`${planetName} in own/exalted sign (+10)`);
                } else if (planet.status === 'Mool') {
                    strengthScore += 8;
                    factors.push(`${planetName} in Moolatrikona (+8)`);
                } else if (planet.status === 'Frnd' || planet.status === 'Own House') {
                    strengthScore += 5;
                    factors.push(`${planetName} in friendly sign (+5)`);
                }
            }
        });
    }
    
    // Planets retrograde strengthens (usually)
    if (yoga.planets && Array.isArray(yoga.planets)) {
        yoga.planets.forEach(planetName => {
            const planet = chart.planets[planetName];
            if (planet && planet.isRetrograde) {
                strengthScore += 15;
                factors.push(`${planetName} retrograde (intensifies yoga +15)`);
            }
        });
    }
    
    // Cap the score
    strengthScore = Math.min(strengthScore, 100);
    
    // Determine strength level
    let strengthLevel = 'Weak';
    if (strengthScore <= 30) strengthLevel = 'Weak';
    else if (strengthScore <= 50) strengthLevel = 'Moderate';
    else if (strengthScore <= 75) strengthLevel = 'Strong';
    else strengthLevel = 'Very Strong';
    
    return {
        score: strengthScore,
        level: strengthLevel,
        supportingFactors: factors
    };
}

/**
 * Find additional supporting factors for a yoga
 * @param {Object} yoga - Yoga definition
 * @param {Object} chart - Birth chart
 * @returns {Object} Supporting factors details
 */
function findSupportingFactors(yoga, chart) {
    const factors = {
        planetaryAspects: [],
        housePlacements: [],
        nakshatraEffects: [],
        otherYogaSupport: [],
        cancellationFactors: []
    };
    
    // Check planetary aspects
    if (yoga.planets && Array.isArray(yoga.planets)) {
        yoga.planets.forEach(planetName => {
            const planet = chart.planets[planetName];
            if (planet && planet.aspects) {
                planet.aspects.forEach(aspect => {
                    if (aspect.planet && aspect.type === 'Favorable') {
                        factors.planetaryAspects.push(`${planetName} favorably aspected by ${aspect.planet}`);
                    }
                });
            }
        });
    }
    
    // Check house placements
    if (yoga.keywords && yoga.keywords.length > 0) {
        factors.housePlacements.push(`Yoga focuses on: ${yoga.keywords.join(', ')}`);
    }
    
    // Add remedial yoga support
    if (yoga.deities && Array.isArray(yoga.deities)) {
        factors.otherYogaSupport.push(`Associated deities: ${yoga.deities.join(', ')}`);
    }
    
    return factors;
}

/**
 * Generate a personalized remedy plan for a yoga
 * @param {Object} yoga - Yoga definition
 * @returns {Object} Remedy plan with mantras, donations, rituals
 */
function generateRemedyPlan(yoga) {
    if (yoga.remediesSpecified === false) {
        return {
            mantras: [],
            donations: [],
            rituals: [],
            deities: [],
            daysAndTimings: {},
            duration: null,
            sourceNote: yoga.remedyNote || 'No remedy is cited by the source.'
        };
    }

    return {
        mantras: yoga.mantras || [],
        donations: generateDonationSuggestions(yoga),
        rituals: generateRitualSuggestions(yoga),
        deities: yoga.deities || [],
        daysAndTimings: recommendedDaysAndTimings(yoga),
        duration: '40 days minimum for effectiveness'
    };
}

/**
 * Generate donation suggestions based on yoga and associated planets/elements
 * @param {Object} yoga - Yoga definition
 * @returns {Array} Donation items with quantities
 */
function generateDonationSuggestions(yoga) {
    const donations = [];
    
    // Based on yoga quality
    if (yoga.quality === 'Positive') {
        donations.push('Donate to temples (gold or money)');
        donations.push('Feed the poor or donate food to schools');
    } else if (yoga.quality === 'Negative') {
        donations.push('Donate money equal to native\'s weight in gold/silver');
        donations.push('Feed cows, birds, or poor people');
        donations.push('Donate black sesame seeds or til');
    }
    
    // Based on associated deities/planets
    if (yoga.deities) {
        yoga.deities.forEach(deity => {
            if (deity.includes('Jupiter') || deity.includes('Brihaspati')) {
                donations.push('Donate yellow items: turmeric, yellow cloth, jaggery');
                donations.push('Support guru, teachers, or educational institutions');
            }
            if (deity.includes('Venus') || deity.includes('Lakshmi')) {
                donations.push('Donate white items: milk, white flowers, diamonds');
                donations.push('Support women\'s education or empowerment programs');
            }
            if (deity.includes('Mars') || deity.includes('Hanuman')) {
                donations.push('Donate red items: red cloth, red pulses, coral');
                donations.push('Support military personnel or police organizations');
            }
            if (deity.includes('Saturn') || deity.includes('Shiva')) {
                donations.push('Donate black/blue items: black sesame, blue cloth');
                donations.push('Support handicapped or underprivileged people');
            }
            if (deity.includes('Mercury') || deity.includes('Saraswati')) {
                donations.push('Donate green items: green cloth, emeralds, books');
                donations.push('Support educational and literary institutions');
            }
            if (deity.includes('Moon')) {
                donations.push('Donate white items: milk, rice, pearls');
                donations.push('Support mental health or orphan care');
            }
            if (deity.includes('Sun')) {
                donations.push('Donate gold, wheat, or red cloth');
                donations.push('Support sun temples or solar energy projects');
            }
        });
    }
    
    return [...new Set(donations)]; // Remove duplicates
}

/**
 * Generate ritual suggestions for a yoga
 * @param {Object} yoga - Yoga definition
 * @returns {Array} Recommended rituals and practices
 */
function generateRitualSuggestions(yoga) {
    const rituals = [];
    
    // Common rituals for auspicious yogas
    if (yoga.quality === 'Positive') {
        rituals.push('Perform Puja at home or temple on the ruling day');
        rituals.push('Perform Havan/Yajna to strengthen the yoga');
        rituals.push('Chant associated mantras during morning hours (Brahma Muhurta)');
        rituals.push('Light a lamp on the associated deity\'s day');
    }
    
    // Remedial rituals for inauspicious yogas  
    if (yoga.quality === 'Negative') {
        rituals.push('Perform daily meditation for 40 minutes');
        rituals.push('Recite Hanuman Chalisa or Durga Saptashati');
        rituals.push('Use Rudraksha mala recommended for the yoga');
        rituals.push('Perform fasting on the associated day');
        rituals.push('Take ritual bath and perform Puja on auspicious timing');
    }
    
    // Add deity-specific rituals
    if (yoga.deities) {
        if (yoga.deities.some(d => d.includes('Hanuman'))) {
            rituals.push('Visit Hanuman Temple on Tuesdays or Saturdays');
        }
        if (yoga.deities.some(d => d.includes('Durga') || d.includes('Kali'))) {
            rituals.push('Perform Durga Puja or Kali Puja during Navratri');
        }
        if (yoga.deities.some(d => d.includes('Shiva'))) {
            rituals.push('Perform Shiva Abhisheka and chant Maha Mrityunjaya Mantra');
        }
        if (yoga.deities.some(d => d.includes('Saraswati'))) {
            rituals.push('Perform Saraswati Puja on Saraswati Jayanti');
        }
        if (yoga.deities.some(d => d.includes('Lakshmi'))) {
            rituals.push('Perform Lakshmi Puja on Fridays and Diwali');
        }
    }
    
    return [...new Set(rituals)]; // Remove duplicates
}

/**
 * Recommend days and timings for yoga practices
 * @param {Object} yoga - Yoga definition
 * @returns {Object} Days and timings recommendations
 */
function recommendedDaysAndTimings(yoga) {
    const recommendations = {};
    
    // Determine ruling day from deities
    if (yoga.deities) {
        const deityRulings = {
            'Sun': 'Sunday (early morning 6-7 AM)',
            'Moon': 'Monday (after moonrise)',
            'Mars': 'Tuesday (morning)',
            'Mercury': 'Wednesday (morning)',
            'Jupiter': 'Thursday (morning)',
            'Venus': 'Friday (evening)',
            'Saturn': 'Saturday (evening)',
            'Hanuman': 'Tuesday or Saturday',
            'Durga': 'Navratri or Tuesday',
            'Shiva': 'Monday or Shiva Ratri',
            'Saraswati': 'Saraswati Jayanti',
            'Lakshmi': 'Friday or Diwali'
        };
        
        yoga.deities.forEach(deity => {
            Object.keys(deityRulings).forEach(key => {
                if (deity.includes(key)) {
                    recommendations.preferredDays = deityRulings[key];
                }
            });
        });
    }
    
    recommendations.timing = 'Brahma Muhurta (1.5 hours before sunrise) is most auspicious';
    recommendations.durationMin = '40 days minimum';
    recommendations.bestMoon = yoga.quality === 'Negative' ? 'Shukla Paksha (bright half)' : 'Either Paksha';
    
    return recommendations;
}

/**
 * Compile comprehensive yoga analysis report
 * @param {Object} birthChart - Birth chart with planets and houses
 * @returns {Object} Complete yoga analysis with categories
 */
function generateComprehensiveYogaReport(birthChart, precomputed) {
    const allDetectedYogas = Array.isArray(precomputed) ? precomputed : detectAllYogasInChart(birthChart);
    
    if (!allDetectedYogas || !Array.isArray(allDetectedYogas)) {
        return { positive: [], negative: [], special: [], summary: {} };
    }
    
    const report = {
        positive: allDetectedYogas.filter(y => y.quality === 'Positive'),
        negative: allDetectedYogas.filter(y => y.quality === 'Negative'),
        special: allDetectedYogas.filter(y => y.quality !== 'Positive' && y.quality !== 'Negative'),
        summary: {
            totalYogasDetected: allDetectedYogas.length,
            auspiciousCount: allDetectedYogas.filter(y => y.quality === 'Positive').length,
            inauspiciousCount: allDetectedYogas.filter(y => y.quality === 'Negative').length,
            specialYogasCount: allDetectedYogas.filter(y => y.quality !== 'Positive' && y.quality !== 'Negative').length,
            overallIndex: calculateOverallYogaIndex(allDetectedYogas),
            primaryYogas: getTopYogasByStrength(allDetectedYogas, 5),
            remedySuggestions: compileRemedySuggestions(allDetectedYogas)
        }
    };
    
    return report;
}

/**
 * Calculate overall yoga index (net auspiciousness)
 * @param {Array} detectedYogas - All detected yogas
 * @returns {Object} Overall index with score and interpretation
 */
function calculateOverallYogaIndex(detectedYogas) {
    let positiveScore = 0;
    let negativeScore = 0;
    
    detectedYogas.forEach(yoga => {
        const strength = yoga.strength?.level;
        const quality = yoga.quality;
        
        let scoreValue = 1;
        if (strength === 'Very Strong') scoreValue = 4;
        else if (strength === 'Strong') scoreValue = 3;
        else if (strength === 'Moderate') scoreValue = 2;
        else if (strength === 'Weak') scoreValue = 1;
        
        if (quality === 'Positive') {
            positiveScore += scoreValue;
        } else if (quality === 'Negative') {
            negativeScore += scoreValue;
        }
    });
    
    const netIndex = positiveScore - negativeScore;
    let interpretation = 'Mixed Yoga Pattern';
    
    if (netIndex > 10) interpretation = 'Highly Auspicious Life Pattern';
    else if (netIndex > 5) interpretation = 'Generally Auspicious';
    else if (netIndex > 0) interpretation = 'Slightly Auspicious';
    else if (netIndex === 0) interpretation = 'Balanced Yoga Pattern';
    else if (netIndex > -5) interpretation = 'Slightly Challenging';
    else if (netIndex > -10) interpretation = 'Challenging Life Pattern';
    else interpretation = 'Highly Challenging - Intensive Remedies Needed';
    
    return {
        score: netIndex,
        interpretation: interpretation,
        positiveScore: positiveScore,
        negativeScore: negativeScore
    };
}

/**
 * Get top yogas sorted by strength
 * @param {Array} detectedYogas - All detected yogas
 * @param {Number} limit - Number of top yogas to return
 * @returns {Array} Top yogas by strength
 */
function getTopYogasByStrength(detectedYogas, limit = 5) {
    const strengthOrder = { 'Very Strong': 4, 'Strong': 3, 'Moderate': 2, 'Weak': 1 };
    
    return detectedYogas
        .sort((a, b) => {
            const scoreA = strengthOrder[a.strength?.level] || 0;
            const scoreB = strengthOrder[b.strength?.level] || 0;
            return scoreB - scoreA;
        })
        .slice(0, limit)
        .map(yoga => ({
            name: yoga.name,
            strength: yoga.strength?.level,
            quality: yoga.quality,
            effect: yoga.result || yoga.effect
        }));
}

/**
 * Compile remedy suggestions from all detected yogas
 * @param {Array} detectedYogas - All detected yogas
 * @returns {Object} Organized remedy suggestions
 */
function compileRemedySuggestions(detectedYogas) {
    const remedies = {
        allMantras: [],
        allDonations: [],
        allRituals: [],
        priorityRemedies: [],
        mantrasForDaily: [],
        deities: [],
        fastingDays: []
    };
    
    detectedYogas.forEach(yoga => {
        if (yoga.remedyPlan) {
            remedies.allMantras.push(...(yoga.remedyPlan.mantras || []));
            remedies.allDonations.push(...(yoga.remedyPlan.donations || []));
            remedies.allRituals.push(...(yoga.remedyPlan.rituals || []));
            remedies.deities.push(...(yoga.remedyPlan.deities || []));
            
            // Prioritize negative yoga remedies
            if (yoga.quality === 'Negative') {
                remedies.priorityRemedies.push({
                    yoga: yoga.name,
                    mantras: yoga.remedyPlan.mantras || [],
                    donations: yoga.remedyPlan.donations || []
                });
            }
        }
        
        if (yoga.mantras) {
            remedies.mantrasForDaily.push(...yoga.mantras);
        }
    });
    
    // Remove duplicates
    remedies.allMantras = [...new Set(remedies.allMantras)];
    remedies.allDonations = [...new Set(remedies.allDonations)];
    remedies.allRituals = [...new Set(remedies.allRituals)];
    remedies.deities = [...new Set(remedies.deities)];
    remedies.mantrasForDaily = [...new Set(remedies.mantrasForDaily)];
    
    return remedies;
}

/**
 * Get specific remedy details for a yoga
 * @param {String} yogaName - Name of yoga to get remedies for
 * @returns {Object} Detailed remedy information
 */
function getYogaRemedyDetails(yogaName) {
    const yoga = window.getYogaByName ? window.getYogaByName(yogaName) : null;
    if (!yoga) return null;
    
    return {
        yoga: yogaName,
        effect: yoga.result || yoga.effect || '',
        mantras: yoga.mantras || [],
        mantrasExplanation: {
            description: 'Chant these mantras in Brahma Muhurta (before sunrise) for best results',
            repetitions: '108 times minimum',
            mala: 'Use Rudraksha or Tulsi mala for counting'
        },
        donations: generateDonationSuggestions(yoga),
        rituals: generateRitualSuggestions(yoga),
        deities: yoga.deities || [],
        timing: recommendedDaysAndTimings(yoga),
        duration: '40-120 days for noticeable results',
        additionalPractices: [
            'Maintain sattvic diet (pure, clean food)',
            'Practice daily meditation (20-30 minutes)',
            'Avoid alcohol, non-vegetarian, and negative company',
            'Perform acts of charity and compassion',
            'Visit temples on recommended days',
            'Engage in seva (selfless service)'
        ]
    };
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { 
        detectAllYogasInChart,
        generateComprehensiveYogaReport,
        getYogaRemedyDetails,
        calculateYogaStrengthLevel,
        generateRemedyPlan,
        buildThemedYogaSection
    };
}

/**
 * Builds a themed "Detected Yogas" HTML section for any panel (Marriage,
 * Business, Ashtakvarga, Step2Step, AI Prediction, ...). Filters
 * window.YOGAS_DATA down to yogas relevant to a theme — by exact
 * `category` match and/or by keyword match against the yoga's name,
 * keywords[], category, and effect/result text — evaluates each against
 * the supplied chart, and renders a "detected" list plus a collapsed
 * "reference" list of relevant-but-not-formed yogas.
 *
 * @param {Object} chart - {planets, asc, houses, ...} as accepted by
 *   yoga.evaluate(chart) elsewhere in this codebase.
 * @param {Object} opts
 *   - title {String}      e.g. "Marriage Yogas"
 *   - icon {String}       e.g. "💍"
 *   - color {String}      CSS color/var, e.g. "var(--rose)"
 *   - keywords {String[]} lowercase-matched fragments, e.g. ['marriage','spouse']
 *   - categories {String[]} exact yoga.category matches, e.g. ['Raja Yoga']
 *   - maxReference {Number} cap on the reference list shown (default 8)
 * @returns {String} HTML, or '' if YOGAS_DATA/chart is unavailable or
 *   nothing in the data matches the theme.
 */
function buildThemedYogaSection(chart, opts) {
    if (!window.YOGAS_DATA || !Array.isArray(window.YOGAS_DATA) || !chart) return '';
    opts = opts || {};
    const title = opts.title || 'Related Yogas';
    const icon = opts.icon || '✨';
    const color = opts.color || 'var(--gold)';
    const keywords = (opts.keywords || []).map(k => String(k).toLowerCase());
    const categories = opts.categories || [];
    const maxReference = opts.maxReference || 8;

    const matchesTheme = (y) => {
        if (categories.length && categories.includes(y.category)) return true;
        if (!keywords.length) return false;
        const haystack = [
            y.name || '',
            Array.isArray(y.keywords) ? y.keywords.join(' ') : '',
            y.effect || y.result || '',
            y.category || ''
        ].join(' ').toLowerCase();
        return keywords.some(k => haystack.includes(k));
    };

    const themed = window.YOGAS_DATA.filter(y => y && typeof y.evaluate === 'function' && matchesTheme(y));
    if (themed.length === 0) return '';

    const detected = [];
    const reference = [];

    themed.forEach(y => {
        try {
            const res = y.evaluate(chart);
            const passed = res === true || (res && typeof res === 'object' && res.result === true);
            if (passed) {
                const rationale = (res && typeof res === 'object' && res.rationale) ? res.rationale : (y.effect || y.result || '');
                detected.push({ name: y.name, rationale: rationale, quality: y.quality || 'Positive' });
            } else {
                reference.push(y);
            }
        } catch (e) {
            // Skip evaluation errors silently — this is a supplementary display section
        }
    });

    let html = `<div class="yoga-theme-section" style="margin:10px 12px;padding:14px;background:rgba(255,255,255,0.03);border:1px solid ${color}44;border-radius:6px;">`;
    html += `<div style="font-size:13px;font-weight:700;color:${color};margin-bottom:10px;">${icon} ${title}</div>`;

    if (detected.length > 0) {
        html += `<div style="margin-bottom:${reference.length ? '12px' : '0'};">`;
        detected.forEach(d => {
            const qColor = d.quality === 'Negative' ? 'var(--rose)' : 'var(--green)';
            html += `<div style="margin-bottom:8px;padding:8px;background:rgba(255,255,255,0.03);border-left:2px solid ${qColor};border-radius:3px;">
                <div style="font-size:11px;font-weight:700;color:${qColor};">✓ ${d.name}</div>
                <div style="font-size:10px;color:var(--muted);margin-top:3px;line-height:1.5;">${d.rationale}</div>
            </div>`;
        });
        html += `</div>`;
    } else {
        html += `<div style="font-size:11px;color:var(--muted);margin-bottom:10px;">No ${title.toLowerCase()} are currently active in this chart.</div>`;
    }

    if (reference.length > 0) {
        const refList = reference.slice(0, maxReference);
        html += `<details style="font-size:10px;color:var(--muted);">
            <summary style="cursor:pointer;color:${color};">Reference: ${reference.length} other ${title.toLowerCase()} checked but not present</summary>
            <div style="margin-top:6px;padding-left:10px;">${refList.map(y => y.name).join(', ')}${reference.length > maxReference ? ', …' : ''}</div>
        </details>`;
    }

    html += `</div>`;
    return html;
}
if (typeof window !== 'undefined') { window.buildThemedYogaSection = buildThemedYogaSection; }
window.detectAllDoshasInChart = detectAllDoshasInChart;
window.detectAllJyotishRules = detectAllJyotishRules;
