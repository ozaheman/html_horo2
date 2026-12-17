/*
 * Ayurdaya classical-method reference catalog — Agent 6.
 * Research metadata only. No chart evaluator, longevity estimate, age or death timing.
 * Preserve source-specific formulations rather than merging disputed rules.
 */
(function (root) {
  'use strict';

  const sources = Object.freeze({
    bphs43: {
      id: 'BPHS-43',
      title: 'Brihat Parashara Hora Shastra, Chapter 43 — Longevity',
      url: 'https://vedic-astro.s3.amazonaws.com/books/bhrihat_parasara_hora_shastra.pdf#page=64',
      scope: 'Primary textual method descriptions and selection passages',
      verses: '4–15 (Pindayu); 16–17 (Nisargayu); 18–22 (Amsayu); 30–32 (method choice)',
    },
    bphs34: {
      id: 'BPHS-34',
      title: 'Brihat Parashara Hora Shastra, Chapter 34 — Pindayu & Amsayu computations',
      url: 'https://learning.astro-fusion.com/en/books/brihat-parashara-hora-shastra/chapter/34',
      scope: 'Separate published chapter presentation; its Amsayu wording is retained as a distinct formulation',
      verses: '1–3',
    },
    astroFusion: {
      id: 'AF-AYURDAYA',
      title: 'AstroFusion — Ayurdaya explained',
      url: 'https://learning.astro-fusion.com/en/pages/longevity',
      scope: 'Secondary explanatory synthesis; not silently substituted for BPHS verse wording',
      verses: 'Sections “The classical methods” and “Pindayu, Nisargayu and Amsayu”',
    },
    jyotishAgent: {
      id: 'JA-AYURDAYA',
      title: 'Jyotish Agent — Ayurdaya calculator method notes',
      url: 'https://jyotishagent.com/ayurdaya-calculator',
      scope: 'Secondary method summary; Nisargayu reductions attributed to Saravali, not BPHS 43.16–17',
      verses: 'FAQ and method descriptions',
    }
  });

  const planets = Object.freeze([
    { id: 'sun', name: 'Sun', pindayuYears: 19, nisargayuYears: 20, deepExaltation: '10° Aries' },
    { id: 'moon', name: 'Moon', pindayuYears: 25, nisargayuYears: 1, deepExaltation: '3° Taurus' },
    { id: 'mars', name: 'Mars', pindayuYears: 15, nisargayuYears: 2, deepExaltation: '28° Capricorn' },
    { id: 'mercury', name: 'Mercury', pindayuYears: 12, nisargayuYears: 9, deepExaltation: '15° Virgo' },
    { id: 'jupiter', name: 'Jupiter', pindayuYears: 15, nisargayuYears: 18, deepExaltation: '5° Cancer' },
    { id: 'venus', name: 'Venus', pindayuYears: 21, nisargayuYears: 20, deepExaltation: '27° Pisces' },
    { id: 'saturn', name: 'Saturn', pindayuYears: 20, nisargayuYears: 50, deepExaltation: '20° Libra' }
  ]);

  const methods = Object.freeze([
    {
      id: 'pindayu-bphs43', name: 'Pindayu', sourceId: 'bphs43', status: 'documented_reference',
      baseRule: 'Seven grahas from Sun through Saturn receive their stated full shares at deep exaltation, half at deep debilitation, and proportional shares between those points.',
      baseShareField: 'pindayuYears',
      corrections: [
        'Combustion: BPHS 43.9 halves contributions except Venus and Saturn.',
        'Enemy sign: BPHS 43.9 reduces by one third; the verse exempts a retrograde graha.',
        'Visible-half deductions: BPHS 43.10–11 describes different fractions by graha nature and house; only the strongest graha in a bhava supplies that bhava deduction.',
        'Malefics in Lagna: BPHS 43.12–13 describes an additional deduction, halved when Lagna receives benefic aspect.',
        'Lagna contributes separately under BPHS 43.14–15, with a Rasi-versus-Navamsa-lord strength condition.'
      ],
      caveats: ['Exact implementation needs a fully specified convention for visible-half classification and strength selection.', 'This catalog does not apply the corrections or sum years.']
    },
    {
      id: 'nisargayu-bphs43-fixed', name: 'Nisargayu — BPHS fixed natural allotments', sourceId: 'bphs43', status: 'documented_reference',
      baseRule: 'BPHS 43.16–17 lists fixed natural year allotments in the order Moon, Mars, Mercury, Venus, Jupiter, Sun, Saturn.',
      baseShareField: 'nisargayuYears',
      corrections: ['The cited BPHS 43.16–17 passage gives the fixed allotments; it does not itself spell out a dignity-scaled interpolation in those verses.'],
      caveats: ['Do not import Pindayu scaling or reductions into this BPHS variant without a separately identified source.']
    },
    {
      id: 'nisargayu-secondary-scaled', name: 'Nisargayu — secondary scaled variant', sourceId: 'astroFusion', status: 'secondary_variant',
      baseRule: 'The secondary guide presents Pindayu and Nisargayu together as dignity-scaled shares: full at deep exaltation, half at deep debilitation, proportional between.',
      baseShareField: 'nisargayuYears',
      corrections: ['The guide describes reductions after the base share; exact reduction provenance must be checked against the cited underlying tradition before implementation.'],
      caveats: ['This is kept separate from the literal BPHS 43.16–17 fixed-allotment presentation.']
    },
    {
      id: 'amsayu-bphs43', name: 'Amsayu — BPHS Chapter 43 longitude/Navamsa rule', sourceId: 'bphs43', status: 'documented_reference',
      baseRule: 'BPHS 43.18–19 relates contributions to Navamsas counted from Aries and describes multiplying the longitude by 108, removing complete multiples of 12, and expressing the remainder in Rasi/degrees as years/months etc.',
      corrections: [
        'BPHS 43.20–22 says Pindayu reductions apply to Amsayu.',
        'The same passage labels further dignity multipliers as suggestions of some scholars: triple for exaltation or own bhava; double for own Navamsa or own Dreshkana.',
        'Where a doubling and tripling would both apply, the text says use only tripling; where halving and one-third reduction both apply, use only halving.'
      ],
      caveats: ['The text’s wording and arithmetic convention must be fixed against a chosen edition before any calculator is built.', 'Optional scholarly multipliers must not be presented as universally mandatory.']
    },
    {
      id: 'amsayu-bphs34-navamsa-fraction', name: 'Amsayu — Chapter 34 Navamsa-fraction wording', sourceId: 'bphs34', status: 'textual_variant',
      baseRule: 'The separately published Chapter 34 presentation describes examining the planet in Navamsa and adjusting by the traversed portion of that amsa.',
      corrections: ['No executable formula is inferred from the short verse translation alone.'],
      caveats: ['Retained as a distinct textual presentation; not merged with the Chapter 43 longitude × 108 wording.']
    }
  ]);

  const selection = Object.freeze({
    sourceId: 'bphs43', verses: '30–32',
    rule: 'BPHS states that the strongest among Lagna, Sun and Moon selects Amsayu, Pindayu or Nisargayu respectively; ties are described as requiring both methods or all three and averaging.',
    appStatus: 'reference_only',
    caveat: 'No strength comparison, method selection, averaging or lifespan result is performed by this module.'
  });

  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  function getCatalog() {
    return {
      version: '1.0.0',
      scope: 'Source comparison and formula provenance only',
      calculationImplemented: false,
      ageOrLifespanOutputAllowed: false,
      methods: clone(methods),
      sources: clone(sources),
      planets: clone(planets),
      methodSelection: clone(selection)
    };
  }

  function validateCatalog() {
    const errors = [];
    const ids = methods.map(m => m.id);
    if (new Set(ids).size !== ids.length) errors.push('Duplicate method IDs.');
    if (planets.length !== 7) errors.push('Expected seven classical grahas.');
    if (planets.some(p => !Number.isFinite(p.pindayuYears) || !Number.isFinite(p.nisargayuYears))) errors.push('Missing base allotment.');
    if (methods.some(m => !sources[m.sourceId])) errors.push('Method references an unknown source.');
    if (methods.some(m => !Array.isArray(m.corrections) || !Array.isArray(m.caveats))) errors.push('Method corrections/caveats must be explicit arrays.');
    if (methods.some(m => !['documented_reference', 'secondary_variant', 'textual_variant'].includes(m.status))) errors.push('Unknown source status.');
    if (typeof getCatalog().calculate === 'function') errors.push('Reference catalog must not expose a calculator.');
    return { valid: errors.length === 0, errors };
  }

  root.JYOTISH_AYURDAYA_METHODS = Object.freeze({ version: '1.0.0', getCatalog, validateCatalog });
})(typeof self !== 'undefined' ? self : window);
