/*
 * Jyotish rule/source registry v1.1.0
 * Metadata and coverage only: calculations remain in their existing evaluators.
 * Missing provenance or unsupported variants are deliberately left explicit.
 */
(function (root) {
  'use strict';
  const VERSION = '1.1.0';
  const slug = value => String(value || '').toLowerCase().normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const text = (...values) => values.find(v => typeof v === 'string' && v.trim()) || '';
  const hasPartialNote = value => /not evaluated|not assessed|not included|variant|manual|requires .*validated|only the .* screen/i.test(String(value || ''));
  const evaluatorStatus = rule => {
    if (typeof rule.evaluate !== 'function') return 'unavailable';
    const body = Function.prototype.toString.call(rule.evaluate).replace(/\s+/g, ' ');
    if (/return\s+false\s*;?\s*}/.test(body) || /=>\s*false\s*$/.test(body)) return 'not_evaluated';
    const usesUnknown = /\bunknown\s*\(|status\s*:\s*['"]not_evaluated['"]/.test(body);
    const hasEvaluatedBranch = /\bresult\s*\(|result\s*:/.test(body);
    if (usesUnknown && !hasEvaluatedBranch) return 'not_evaluated';
    const notes = [rule.referenceOnlyReason, rule.methodOfCalculation, rule.referenceMethod, rule.notes, rule.nullification].join(' ');
    return (usesUnknown || hasPartialNote(notes)) ? 'partial' : 'calculated';
  };
  const sourceFor = rule => text(rule.source, rule.sourceName, rule.referenceSource,
    rule.referenceShloka ? 'Source text/verse note recorded in this rule entry' : '',
    rule.referenceGroup ? 'Jagannatha Hora comparison inventory (rule wording retained from supplied reference)' : '');
  const formulaFor = rule => text(rule.methodOfCalculation, rule.referenceMethod, rule.formation, rule.description, rule.method);
  const makeEntry = (rule, family) => {
    const formula = formulaFor(rule);
    const notes = text(rule.referenceOnlyReason, rule.notes, rule.coverageNote,
      hasPartialNote(formula) ? formula : '');
    const vargas = Array.isArray(rule.applicableVargas) ? rule.applicableVargas.slice()
      : [Number.isInteger(rule.varga) ? rule.varga : 1];
    return {
      id: `${family}:${slug(rule.name)}`,
      ruleId: slug(rule.name), name: rule.name, family,
      category: text(rule.category, rule.group, 'General'),
      source: sourceFor(rule) || null,
      provenanceStatus: sourceFor(rule) ? 'recorded' : 'missing',
      sourceTradition: text(rule.sourceTradition, rule.referenceGroup, rule.group, 'Not specified in rule data'),
      formula: formula || null,
      dependencies: Array.isArray(rule.dependencies) ? rule.dependencies.slice() : [],
      exceptions: text(rule.nullification, rule.cancellation, rule.exceptions) || null,
      supportedChartTypes: vargas.map(n => `D${n}`),
      implementationStatus: evaluatorStatus(rule),
      coverageNote: notes || (evaluatorStatus(rule) === 'not_evaluated' ? 'Evaluator is a placeholder or explicitly unavailable.' : null),
      testFixture: rule.testFixture || null,
      sourceVariants: Array.isArray(rule.sourceVariants) ? rule.sourceVariants.map(v => ({
        id: v.id || null, name: v.name || rule.name, source: v.source || null,
        sourceTradition: v.sourceTradition || null, method: v.method || null
      })) : [],
      evaluator: typeof rule.evaluate === 'function' ? rule.evaluate : null
    };
  };
  function build() {
    const entries = [];
    const seen = new Set();
    const add = entry => {
      const key = `${entry.family}|${entry.ruleId}`;
      if (!entry.ruleId || seen.has(key)) return;
      seen.add(key); entries.push(entry);
    };
    (Array.isArray(root.YOGAS_DATA) ? root.YOGAS_DATA : []).forEach(r => add(makeEntry(r, 'yoga')));
    (Array.isArray(root.JH_REFERENCE_YOGA_INVENTORY) ? root.JH_REFERENCE_YOGA_INVENTORY : []).forEach(r => {
      const variant = makeEntry({
        ...r,
        source: 'Jagannatha Hora comparison inventory',
        sourceTradition: r.group || 'JH reference variant',
        methodOfCalculation: r.method
      }, 'yoga_variant');
      variant.canonicalRuleId = slug((root.JH_REFERENCE_YOGA_ALIASES || {})[r.name] || r.name);
      variant.variantName = r.name;
      add(variant);
    });
    (Array.isArray(root.JH_REFERENCE_DOSHAS) ? root.JH_REFERENCE_DOSHAS : []).forEach(r => add(makeEntry(r, 'dosha')));
    const engine = root.JYOTISH_SHARED_ENGINE;
    if (engine) {
      const shared = [
        {name:'Bhava Arudha Padas (A1–A12)',family:'arudha',source:'P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach; source-specific implementation',sourceTradition:'Jaimini / Arudha',formula:'Count from the source house sign to its resolved lord, project the same distance from the lord; apply the 1st/7th exception. Scorpio/Aquarius co-lords use the configured resolution hierarchy.',dependencies:['Ascendant sign','Planetary sign positions','Resolved sign lord'],exceptions:'If the projected pada falls in the 1st or 7th from its source, shift according to the implemented exception.',supportedChartTypes:['D1'],implementationStatus:'calculated',coverageNote:'Co-lord resolution can return not_evaluated when positions are missing or the hierarchy remains tied.'},
        {name:'Graha Arudhas (nine grahas)',family:'arudha',source:'P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach; source-specific implementation',sourceTradition:'Jaimini / Graha Arudha',formula:'Count from the planet’s occupied sign to its selected owned sign, project the same count; apply the 1st/7th exception.',dependencies:['Planetary sign positions','Owned-sign selection'],exceptions:'1st/7th projection exception; dual-owned signs require stronger-owned-sign selection.',supportedChartTypes:['D1'],implementationStatus:'calculated',coverageNote:'Owned-sign selection may return not_evaluated if positions are incomplete or tied.'},
        {name:'Argala / Virodhargala',family:'argala',source:'Jagannatha Hora Argala reference comparison; implementation follows the documented 2/4/5/11 and 12/10/9/3 house pairs',sourceTradition:'Jaimini / Argala',formula:'Sign-based Argala from 2nd, 4th, 5th and 11th; obstruction from 12th, 10th, 9th and 3rd. Nine grahas; Rahu forward and Ketu reverse.',dependencies:['Target sign','Nine graha sign and degree positions'],exceptions:'Count comparison and degree-quarter checks are exposed; final interpretive strength adjudication remains manual.',supportedChartTypes:['D1'],implementationStatus:'partial',coverageNote:'Quarter matching is a refinement aid; complete strength adjudication is not automated.'}
      ];
      shared.forEach(r => add({...r, id:`${r.family}:${slug(r.name)}`, ruleId:slug(r.name), category:r.family, provenanceStatus:r.source?'recorded':'missing', dependencies:r.dependencies||[], exceptions:r.exceptions||null, supportedChartTypes:r.supportedChartTypes||[], testFixture:null, evaluator:null}));
    }
    return entries;
  }
  function getAll(filters={}) {
    return build().filter(r => (!filters.family || r.family === filters.family) && (!filters.status || r.implementationStatus === filters.status));
  }
  function get(name, family) {
    const id = slug(name);
    return build().find(r => r.ruleId === id && (!family || r.family === family)) || null;
  }
  function evaluate(name, chart, family) {
    const entry = get(name, family);
    if (!entry) return {status:'not_evaluated',coverageStatus:'unavailable',result:false,rationale:'No matching rule is registered.'};
    if (typeof entry.evaluator !== 'function') return {status:'not_evaluated',coverageStatus:'unavailable',result:false,rationale:'No chart evaluator is registered for this rule.'};
    try {
      const result = entry.evaluator(chart);
      if (result && typeof result === 'object' && typeof result.result === 'boolean') {
        const unknown = result.status === 'not_evaluated';
        return {...result, status:unknown?'not_evaluated':(result.status || 'evaluated'),
          coverageStatus:unknown?'not_evaluated':entry.implementationStatus,
          implementationStatus:entry.implementationStatus, ruleId:entry.ruleId,
          source:entry.source, sourceTradition:entry.sourceTradition,
          coverageNote:entry.coverageNote};
      }
      if (result === true || result === false) return {
        status:'evaluated',coverageStatus:entry.implementationStatus,result,
        rationale:'',implementationStatus:entry.implementationStatus,ruleId:entry.ruleId,
        source:entry.source,sourceTradition:entry.sourceTradition,coverageNote:entry.coverageNote
      };
      return {status:'not_evaluated',coverageStatus:'not_evaluated',result:false,rationale:'Evaluator returned an unsupported result shape.',implementationStatus:entry.implementationStatus,ruleId:entry.ruleId};
    } catch (error) {
      return {status:'not_evaluated',coverageStatus:'not_evaluated',result:false,rationale:`Evaluation failed: ${error.message}`,implementationStatus:entry.implementationStatus,ruleId:entry.ruleId};
    }
  }
  function summary() {
    const entries = getAll();
    const counts = {total:entries.length,calculated:0,partial:0,not_evaluated:0,unavailable:0,missingSource:0,missingFormula:0,duplicateIds:0};
    const ids = new Set();
    entries.forEach(r => {
      counts[r.implementationStatus] = (counts[r.implementationStatus] || 0) + 1;
      if (!r.source) counts.missingSource++;
      if (!r.formula) counts.missingFormula++;
      if (ids.has(r.id)) counts.duplicateIds++;
      ids.add(r.id);
    });
    return counts;
  }
  root.JYOTISH_RULE_REGISTRY = {version:VERSION,getAll,get,evaluate,summary,refresh:build};
})(typeof self !== 'undefined' ? self : window);
