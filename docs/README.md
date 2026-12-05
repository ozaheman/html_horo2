# Project layout

```
index.html                 entry page (loads scripts in a fixed order)
serve_offline.py           local server (needed for the Swiss Ephemeris WASM)
assets/                    css/main.css, js/main.js (page logic)
wasm/                      swisseph.js / .wasm / .data
src/
  core/                    constants, Swiss Ephemeris, panchang, vrat/festival engines
  data/                    yogas_data.js, celebrities_data.js
  features/                ashtakvarga, btr, lalkitab, marriage, yogas
  predictions/
    kp/                    KP (Krishnamurti Paddhati) parts 1–14, RKP, nakshatra reference
    classical/             Saravali, BPHS, Laghu Parashari, Phaladeepika, classical sources
    timing/                dasha, transits (gochar), varshaphala, event timing, sudarshan
    muhurta/               muhurta, tara chakra, AP day/tithi/yoga, hora, yogi graha
    divisional/            navamsa88, navamsha analysis
    jaimini/               Jaimini ("jemini") prediction, varga text analysis
    bnn/                   BNN engine, logic, prediction
    analysis/              chart analysis, shadbala, Tushar Roy rules, disease, numerology …
    ui/                    predictions_ui.js, panel_worker.js
    dev/                   test_verification.js (loaded by index.html)
    db/                    generated knowledge-base files (window.*_DB)
    text/                  transcript .txt sources used to build the db files
    experimental/          engine files that are not loaded by index.html
tools/                     node utilities (js_manifest.js, make_offline.js, analyze_stubs*.js, db_build/)
tests/                     node test and check scripts
docs/                      guides/, history/, kp/, notes/, JS_MANIFEST.md, JS_REVIEW.md, REORG_MAP.md
archive/                   backups, dead copies, scratch files (not used by the app)
```

Adding or moving a script: update its `<script>` tag in `index.html`, then run `node tools/js_manifest.js` and
`node tools/js_manifest.js --check`.
