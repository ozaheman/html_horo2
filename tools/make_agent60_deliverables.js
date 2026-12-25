'use strict';
const fs=require('fs'),path=require('path'),dir=path.resolve(__dirname,'..'),d=path.join(dir,'docs/validation'),A=require('../src/predictions/analysis/a60_event_specific');
const load=n=>JSON.parse(fs.readFileSync(path.join(d,n),'utf8')),a=A.archive([
{name:'Development • previously inspected',data:load('ASTRO_AGENT58_CALIBRATION_RESULTS.json')},
{name:'Agent59 new-person • previously inspected',data:load('ASTRO_AGENT59_HOLDOUT_RAW.json')},
{name:'Targeted • selected positives',data:load('ASTRO_AGENT59_EXTENDED_RAW.json')}
]);
const j=JSON.stringify(a);
fs.writeFileSync(path.join(d,'ASTRO_AGENT60_EVENT_RESULTS.json'),j+'\n');
fs.writeFileSync(path.join(dir,'src/predictions/analysis/a60_case_results.js'),'/* Agent60 re-analysis of previously inspected source archive. */\n(function(r){r.AGENT60_CASE_RESULTS='+j.replace(/</g,'\\u003c')+';})(typeof window!=="undefined"?window:globalThis);\n');
fs.writeFileSync(path.join(d,'ASTRO_AGENT60_EVENT_EVIDENCE.csv'),A.csv(a));
console.log(a.totals);console.log('contrast',a.combined.all.contrast);for(const [k,s] of Object.entries(a.combined.byRoute))console.log(k,s.recorded,s.timed,s.methods.broad.hit,s.methods.strict.hit,s.methods.strictConsensus.hit,s.methods.strict.negative,s.contrast.highest,s.contrast.available);
const U=require('../src/predictions/ui/a60_event_specific_ui'),files=['src/predictions/analysis/a60_event_specific.js','src/predictions/ui/a60_event_specific_ui.js','src/predictions/analysis/a60_case_results.js'];
const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Agent60 · Event specificity lab</title><style>body{margin:0;background:#f4f7fb;color:#17243b;font:15px system-ui,sans-serif}main{max-width:1500px;margin:auto;padding:20px}h1{font-size:25px}</style></head><body><main><h1>Jyotish · Event specificity lab</h1><p>'+a.totals.people+' public personalities · '+a.totals.observations+' original observations · retrospective re-analysis</p>'+U.render()+'</main>'+files.map(f=>'<script>'+fs.readFileSync(path.join(dir,f),'utf8').replace(/<\/script/gi,'<\\/script')+'</script>').join('')+'<script>AGENT60_EVENT_SPECIFIC_UI.bind(document.body,{fixture:AGENT60_CASE_RESULTS});</script></body></html>';
fs.writeFileSync(path.join(d,'ASTRO_AGENT60_EVENT_PREVIEW.html'),html);
fs.writeFileSync(path.join(d,'ASTRO_AGENT60_EVENT_RULES.json'),JSON.stringify({policy:A.POLICY,routes:A.CATALOG,corrections:A.corrections},null,2)+'\n');
