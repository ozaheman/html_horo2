/*
 * Ayurdaya reference inventory — Agent 5.
 * Metadata-only: the publicly readable reference does not expose the 20 check names
 * or individual formulas. This module intentionally performs no chart calculation.
 */
(function (root) {
  'use strict';
  const profile = Object.freeze({
    schemaVersion: 1,
    sourceName: 'Jagannatha Hora — Longevity (Ayurdaya) reference',
    sourceUrl: 'https://jagannathahora.com/longevity',
    scope: 'Natal D1 reference profile',
    methodReferences: Object.freeze([
      'BPHS-43 preliminary three-pair method',
      'HPA-XIV strict positional checks'
    ]),
    groups: Object.freeze(['Baladrishta', 'Alpayu', 'Madhyayu']),
    totalChecks: 20,
    sourceProfileEvaluated: 8,
    sourceProfileNotEvaluated: 12,
    states: Object.freeze(['Present', 'Not Present', 'Not evaluated', 'Unavailable']),
    apiStates: Object.freeze(['matched', 'not_matched', 'not_evaluated', 'unavailable']),
    inventoryNamesAvailable: false,
    individualFormulasAvailable: false,
    appCalculationImplemented: false,
    lifespanOutputAllowed: false,
    counteractionsEvaluated: false,
    sourceBoundary: 'The source declares 20 checks and a normal 8/20 evaluated profile, but the public readable page does not expose the individual check names or formulas. The 8/20 count belongs to the source profile, not this application.'
  });

  function getProfile() {
    return {
      ...profile,
      methodReferences: profile.methodReferences.slice(),
      groups: profile.groups.slice(),
      states: profile.states.slice(),
      apiStates: profile.apiStates.slice()
    };
  }

  function validateProfile() {
    const errors = [];
    if (profile.totalChecks !== profile.sourceProfileEvaluated + profile.sourceProfileNotEvaluated) {
      errors.push('Source coverage counts do not sum to total checks.');
    }
    if (profile.groups.length !== 3) errors.push('Expected the three source group labels.');
    if (profile.states.length !== 4 || profile.apiStates.length !== 4) errors.push('Expected four distinct check states.');
    if (profile.appCalculationImplemented || profile.lifespanOutputAllowed) {
      errors.push('Metadata-only safety boundary was changed.');
    }
    if (profile.inventoryNamesAvailable || profile.individualFormulasAvailable) {
      errors.push('Unavailable source details must not be represented as available.');
    }
    return { valid: errors.length === 0, errors };
  }

  root.JYOTISH_AYURDAYA_REFERENCE = Object.freeze({
    version: '1.0.0',
    getProfile,
    validateProfile
  });
})(typeof self !== 'undefined' ? self : window);
