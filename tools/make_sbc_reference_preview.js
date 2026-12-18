'use strict';
// Self-contained chart preview based on exactly the same rendering functions.
// No ephemeris positions are simulated. Select a birth star to see Tara bands.
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');
const files=['src/core/sarvatobhadra_engine.js','src/core/sarvatobhadra_daily_market.js','src/core/sarvatobhadra_extended.js','src/predictions/ui/sarvatobhadra_chart_ui.js'];
const scripts=files.map(f=>fs.readFileSync(path.join(root,f),'utf8').replace(/<\/script/gi,'<\\/script')).join('\n');
const css=fs.readFileSync(path.join(root,'assets/css/main.css'),'utf8');
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sarvatobhadra Chakra · reference preview</title><style>${css}
body.preview{font-family:system-ui,sans-serif;background:#141c24;color:#e4eef8;display:block;padding:16px;overflow:auto;height:auto;min-height:100vh;margin:0;box-sizing:border-box}
.preview-wrap{max-width:1350px;margin:auto;padding:0 0 30px}
.preview h1{font-size:25px;margin:5px 0 10px}.preview h2{font-size:17px;margin:16px 0 7px}.preview p{font-size:13px;line-height:1.5}
.preview input,.preview select{font-family:inherit}.preview .sbc-grid-scroll{max-height:none}.preview .sbc-controls{display:flex;flex-wrap:wrap;align-items:center;gap:12px}
.preview .sbc-controls label{min-width:175px}.preview .sbc-reference-core .sbc-grid{min-width:0}
.preview .sbc-mundane-cell{font:inherit}.preview .sbc-cell-label{font-size:14px}
.preview .sbc-ref-hindi{font-family:"Noto Sans Devanagari","Mangal",system-ui,sans-serif}
.preview .sbc-reference-core .sbc-grid .sbc-cell{padding:12px 2px 4px;overflow:auto}
.preview .sbc-reference-frame .sbc-ref-colors .sbc-cell.is-anchor{box-shadow:inset 0 0 0 4px #e0ac13}
.preview .sbc-meta{color:#d9e7ef}.preview .sbc-table{color:#e2e8f0}
.preview .sbc-cell-detail{position:relative;color:#e2e8f0}.preview .preview-scroll{overflow-x:auto}
</style></head><body class="preview"><main class="preview-wrap sbc-panel"><h1>Sarvatobhadra Chakra</h1><p>Agent 23 reference chart preview. Choose a birth Nakshatra to see its complete Navatara classification. This preview does not calculate or invent natal or transit planetary positions; open the full application for live ephemeris, Dasha and Vedha.</p><div class="sbc-controls"><label>Birth Nakshatra<select id="birthStar"></select></label><label>Quarter bands<select id="bands"><option value="show">Show D1 / D9 / pada / sound</option><option value="hide">Hide outer bands</option></select></label><div id="opts" style="display:contents"></div></div><div id="legend"></div><div class="sbc-grid-scroll"><div class="sbc-grid-caption">EAST ↑ · NORTH left · SOUTH right · WEST bottom</div><div id="frame"></div></div><div id="details" class="sbc-cell-detail" role="status">Select a chart cell to inspect its quarter details.</div><h2>Navatara · three series</h2><div id="matrix"></div><p class="sbc-muted">The image-style lord colours, Tara grades, and current Vedha contact grades are independent. Traditional symbolism is not an empirical forecast. In this preview contact colours show the unscored baseline because no planet positions are present.</p></main><script>${scripts}</script><script>
const E=window.SARVATOBHADRA_ENGINE,V=window.SBC_REFERENCE_CHART,$=s=>document.getElementById(s);
$('birthStar').innerHTML=E.nakshatras27.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('');$('birthStar').value='8';
$('opts').innerHTML=V.controls('preview');$('legend').innerHTML=V.legend();
function draw(){
 const base=Number($('birthStar').value),theme=$('previewChartTheme').value,policy=$('previewTaraPolicy').value,r={moon:{index:base},points:[]};
 const cells=E.cells.map(c=>'<button class="sbc-cell sbc-'+c.type+(c.label===E.nakshatras27[base]?' is-anchor':'')+'" data-cell="'+c.id+'" style="--sbc-ref-bg:'+V.color(c,r,theme,policy)+'"><small class="sbc-cell-number">'+c.number+'</small><span class="sbc-cell-label">'+V.label(c,theme)+'</span>'+(c.type==='tithi'?'<small>'+({Nanda:'1,6,11 · Sun/Tue',Bhadra:'2,7,12 · Mon/Wed',Jaya:'3,8,13 · Thu',Rikta:'4,9,14 · Fri',Purna:'5,10,15,30 · Sat'})[c.label]+'</small>':'')+V.taraBadge(c,r,policy)+'</button>').join('');
 $('frame').innerHTML=V.frame('<div class="sbc-grid '+(theme==='contact'?'':'sbc-ref-colors')+'">'+cells+'</div>',{bands:$('bands').value==='show'});
 $('matrix').innerHTML=V.matrix(r,policy);
 $('frame').querySelectorAll('[data-cell]').forEach(b=>b.onclick=()=>{const c=E.cells.find(c=>c.id===b.dataset.cell),t=V.tara(base,E.nakshatras27.indexOf(c.label),policy);$('details').textContent='Cell '+c.number+' · '+c.referenceLabel+(t?' · '+t.name+' · '+t.count:'')+' · '+V.quarters(c).map(V.quarterLabel).join(' | ');$('frame').querySelectorAll('.is-selected').forEach(x=>x.classList.remove('is-selected'));b.classList.add('is-selected');});
}
for(const k of ['birthStar','bands','previewChartTheme','previewTaraPolicy'])$(k).addEventListener('change',draw);draw();
</script></body></html>`;
fs.writeFileSync(path.join(root,'SBC_Reference_Chart_Preview.html'),html);
console.log('Standalone reference chart preview:',Buffer.byteLength(html),'bytes');
