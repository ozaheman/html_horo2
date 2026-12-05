# JS review: findings and what was changed

Scope: `html_node_review2.zip` (338 files, 139 `.js` files, 106 classic scripts loaded by `index.html`).
Method: static scan of every file, a before/after load test of all `index.html` scripts in a stubbed browser, and a run of the node scripts.
Not tested: the app in a real browser (calculations, rendering, the Swiss Ephemeris WASM, the Web Worker).

## What changed

1. **Folders** (details in `REORG_MAP.md`): the 81 files in `src/predictions/logic/` were split by purpose into `kp/`, `classical/`, `timing/`, `muhurta/`, `divisional/`, `jaimini/`, `bnn/`, `analysis/`, `ui/`, `dev/`. Root-level scripts went to `tests/` and `tools/`, root `.md` notes to `docs/`, scratch files and dead copies to `archive/`.
2. **References updated**: every `<script src>` in `index.html`, the Worker path in `assets/js/main.js`, and the path strings in the test and tool scripts.
3. **Load order is unchanged.** Check: before and after, the same 106 scripts load in the same order with the same load errors (none) and the same 622 global names. Re-run any time with `node tools/js_manifest.js --check`.
4. **Tracking**: `docs/JS_MANIFEST.md` and `docs/js_manifest.json` list every JS file with load order, status, size, globals defined and previous location. `tools/js_manifest.js` regenerates them.

## Bugs found and fixed (behaviour changes)

| Where | Problem | Fix |
|---|---|---|
| `src/predictions/ui/panel_worker.js` | `importScripts` paths pointed at files that do not exist (`./predictions/hit_astrology.js`, `./yogas_data.js`, …), so Hit Astrology and Yogas worker panels would fail. | Paths now point at the real files. **Not tested in a browser**; the worker also needs `window.ASTRO_CONSTANTS`, which it does not load. |
| `tests/*`, `tools/*` | Stale paths from an older layout (`src/yogas_data.js`, `src/predictions/analysis.js`, …). `test_structure_validation.js` passed 10/42 checks; it now passes 40/42. | Paths corrected; scripts use the project root, so they run from any folder. |
| `tests/CHECK_PREDICTIONS.js` | A variable named `exports` made Node treat the file as an ES module, so it crashed on start. | Renamed to `exportedNames`. Now runs (22/27 checks). |
| `tools/db_build/*` | Wrote generated DB files next to the script, not into `src/predictions/db/`. `build_new_dbs.js` still reads a `../../prediction` folder that is not in the zip. | Output paths fixed. The `prediction` input folder is **not fixed**: it is not in the zip. |
| `tools/make_offline.js` | Wrote to `src/swisseph_offline_data.js`; the file lives in `src/core/`. | Fixed. |
| `index.html` script tags | None needed. | — |

## Findings left for you to decide (not changed)

1. **`src/core/muhurta_panchanga.js` (70 KB) is not loaded.** `panchang_engine.js` reads `window.MUHURTA_PANCHANGA` as an optional module, so its Siddha/Amrita/Ku-yoga/gandanta checks are silently skipped. Loading it before `panchang_engine.js` would turn them on, which changes results.
2. **Other files not loaded**: `kp/kp_crorepati.js`, `features/yogas/yoga_helpers.js` (defines `YOGA_HELPERS`; nothing uses it), `classical/saravali_prediction.js` (a Jaimini-style engine used only by `experimental/`), `jaimini/jemini_prediction_b.js` (an older 1 KB stub).
3. **`src/predictions/dev/test_verification.js` is loaded by `index.html`** on every page view. It reads like a test script.
4. **Dead copies moved to `archive/`**: `marriagexx.js` (older `marriage.js` stub), `bions_jemini_prediction.js` (1.5 KB copy), `predictions_navamsha_analysis.js` (**0 bytes**), `chart_combination_engine.js` (a stray UTF-16 file containing only "test"), `panchang_engine.js.bak`, and the yoga `notebook/*.txt` exports. Nothing referenced them.
5. **Commented-out tag** in `index.html` points to `src/predictions/db/bnn_prediction.js`, which does not exist. The loaded copy is `bnn/bnn_prediction.js`.
6. **"jemini" is Jaimini.** Filenames were kept to avoid breaking references; renaming is a separate step.
7. **Size**: `src/core/swisseph_offline_data.js` is 16 MB (base64 of the WASM), `src/predictions/db/` is 30 MB of JS data (13 files, all loaded on page start), `assets/js/main.js` is 519 KB. The largest logic files are `kp/KP_prediction.js` (367 KB), `bnn/bnn_prediction.js` (245 KB), `core/step2step_panchang.js` (182 KB), `marriage/marriage.js` (170 KB). Splitting or lazy-loading the DB files would speed up startup.
8. **Global namespace**: all 106 scripts share `window`, and the load order matters. The manifest lists the globals each file adds, which helps spot clashes. I did not check whether two files redefine the same name, because the load test only records names that are new at each step.
9. **`src/predictions/text/`** holds 129 transcript `.txt` files with very long Hindi/emoji names (they fail to unzip on some systems). Consider renaming them to short ASCII names; the DB build scripts read every `.txt` in the folder, so renaming is safe for them.
