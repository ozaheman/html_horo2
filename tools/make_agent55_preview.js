const fs=require('fs'),path=require('path'),dir=path.join(__dirname,'..');
require('../src/predictions/analysis/a55_case_registry.js');
require('../src/predictions/analysis/a55_refinement.js');
const UI=require('../src/predictions/ui/a55_refinement_ui.js');
const scripts=['src/predictions/analysis/a55_case_registry.js','src/predictions/analysis/a55_refinement.js','src/predictions/analysis/a55_case_results.js','src/predictions/ui/a55_refinement_ui.js'].map(p=>'<script>'+fs.readFileSync(path.join(dir,p),'utf8').replace(/<\/script/gi,'<\\/script')+'</script>').join('');
const pre='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Agent55 · Event-specific prediction audit</title><style>body{margin:0;background:#f5f7fc;color:#1e293b;font:15px system-ui,sans-serif}main{max-width:1260px;margin:auto;padding:16px}.a55{background:white}h1{font-size:26px;margin:0}</style></head><body><main><h1>Jyotish · Historical evidence laboratory</h1><p>100 public personalities • 264 observations • 12 houses. Embedded Swiss archive; works offline without live ephemeris. Native/partner calculations are only in the full application.</p>'+UI.render({preview:true})+'</main>'+scripts+'<script>AGENT55_REFINEMENT_UI.bind(document.body,{preview:true,fixture:AGENT55_CASE_RESULTS});</script></body></html>';
fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT55_CASE_STUDY_PREVIEW.html'),pre);
console.log('Preview created',pre.length);
