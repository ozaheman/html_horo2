# Agent 3 — Versioned Jyotish Rule / Source Registry

## Delivered
- Added `src/core/jyotish_rule_registry.js` (registry v1.0.0).
- Registry aggregates existing `YOGAS_DATA`, `JH_REFERENCE_DOSHAS`, and shared-engine Arudha / Graha Arudha / Argala rules. It does not replace or duplicate the calculation functions.
- Each entry exposes: stable rule ID, name, family/category, source string (or explicit missing state), source tradition/group, formula/method, dependencies, exceptions/cancellations, supported chart types, implementation status, coverage note, and test-fixture field.
- Added `JYOTISH_RULE_REGISTRY.getAll()`, `.get()`, `.evaluate()`, `.summary()`, and `.refresh()`.
- Added a Rule Registry panel to the Yoga detail modal. It shows source gaps and partial coverage instead of silently presenting a rule as fully verified.
- Updated the JH-style Yoga/Dosha analysis worker tables to include method, source and implementation-coverage metadata.
- Script is loaded after the Yoga and Jagannatha Hora rule inventories are assembled.

## Status semantics
- `calculated`: a callable evaluator is present and no partial-coverage marker was detected in its metadata.
- `partial`: the rule description or coverage note explicitly identifies omitted variants, manual review, or incomplete adjudication.
- `not_evaluated`: the evaluator is a known placeholder or explicitly unsupported.
- `unavailable`: no evaluator exists.

These are implementation-coverage labels, not claims that a tradition has one universally accepted formulation. Chart-specific outcomes remain the evaluator's responsibility and are not inferred by the registry.

## Provenance handling
- Missing source metadata is retained as `provenanceStatus: "missing"`; it is not filled with an invented book or verse.
- Rule formulas are taken from existing rule fields. Source-specific Arudha and Argala metadata is recorded separately from other traditions.
- Supported Vargas are copied from each rule's declared `applicableVargas` / `varga`; absent declarations default to D1 and should be reviewed before broadening applicability.
- Dependencies and test fixture are empty/null unless explicitly declared; no implied test fixture is fabricated.

## Validation
Run:
```bash
node --check src/core/jyotish_rule_registry.js
node --check src/features/yogas/yoga_display.js
node tests/JYOTISH_RULE_REGISTRY_TEST.js
```

## Next agent
Agent 4 should consolidate duplicate Yoga/Dosha evaluator implementations against this registry, preserving each named variant and its source identity. Do not collapse rules solely because their display names are similar.

## Test output (this package build)
- Registry: 259 unique entries; 127 calculated, 53 partial, 79 not evaluated; 96 entries explicitly flagged with missing source metadata.
- Shared engine, advanced Arudha/co-lord, Argala/Yoga coverage, KP relationship, and step-by-step regression tests passed.
- Syntax checks passed for the registry, Yoga display, Yoga implementation loader and Yoga/Dosha panel worker.
- Worker smoke test passed: report renders source and coverage columns.
- No live browser session with a real birth chart was performed in this build.

## Agent 4 continuation

The registry was extended to v1.1.0 in the Agent 4 handover. Jagannatha Hora Yoga reference rows are now retained as separate `yoga_variant` entries instead of overwriting similarly named base Yoga evaluators. See `ASTRO_YOGA_DOSHA_AGENT4.md` for the consolidation design, evaluator APIs, coverage counts, and regression results.
