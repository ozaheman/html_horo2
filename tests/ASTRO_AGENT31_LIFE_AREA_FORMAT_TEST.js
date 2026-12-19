/* Presentation regression: contrast, status semantics, data preservation,
   responsive layout contracts, row navigation, and render markup. */
'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
global.window=global;
const root=path.join(__dirname,'..'), read=p=>fs.readFileSync(path.join(root,p),'utf8');
const N=require('../src/predictions/analysis/natal_house_synthesis.js');
const prev=JSON.parse(read('docs/validation/ASTRO_AGENT29_NATAL_HOUSE_SWISS.json'));
const snapshot=JSON.stringify(prev),html=N.render(prev);
assert.equal(JSON.stringify(prev),snapshot,'render must not mutate calculated evidence');
const count=(s,re)=>(s.match(re)||[]).length;
assert.equal(count(html,/<details class="la-house" data-la-house=/g),12);
assert.equal(count(html,/<button type="button" class="la-house-link" data-la-action="jump"/g),12);
assert.equal(count(html,/<td class="la-status-cell"/g),12*7);
assert.equal(count(html,/<details class="la-topic"/g),prev.houses.reduce((a,h)=>a+h.topics.length,0));
assert.equal(count(html,/<div class="la-total" data-la-tone=/g),5);
const totals=[...html.matchAll(/class="la-total" data-la-tone="([^"]+)"><strong>(\d+)<\/strong>/g)];
assert.equal(totals.reduce((a,m)=>a+Number(m[2]),0),12);
for(const [,tone,n] of totals)assert.equal(Number(n),prev.houses.filter(h=>h.tone===tone).length);
for(const tone of ['supportive','challenging','mixed','neutral','undetermined','observation'])assert.ok(html.includes('data-la-tone="'+tone+'"'));
for(const term of ['D1 + D9','All 5 views','Bhavat Bhavam','Observation only','Dignity screen','Selected Dasha lord matches','Expand houses','Collapse all','Method and interpretation limits'])assert.ok(html.includes(term));
assert.ok(N.render({houses:[],reason:'Missing data'}).includes('Incomplete'));
assert.ok(!/style="/.test(html),'no fixed inline colours or panel dimensions');
assert.ok(!html.includes('class="pred-item"'),'no legacy dark cards in synthesis');
const css=read('assets/css/main.css'),ui=read('src/predictions/ui/predictions_ui.js');
assert.ok(css.includes('#predictionsPanel.lifeareas-expanded'));
assert.ok(css.includes(':root.readable .la-report'));
assert.ok(css.includes('.la-report .la-matrix .la-sticky{position:sticky;left:0'));
assert.ok(css.includes('@media(max-width:700px)')&&css.includes('.la-report .la-scroll{max-width:100%;min-width:0;overflow-x:auto'));
assert.equal(count(ui,/classList.toggle\('lifeareas-expanded'/g),2);
assert.ok(ui.includes('window.NATAL_HOUSE_SYNTHESIS?.bind?.(content)'));
// WCAG contrast ratio for each light/dark foreground/background pairing.
function luminance(hex){return hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);}
function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
const paletteDark=css.match(/\.la-report \{([\s\S]*?)\n\}/)[1],paletteLight=css.match(/:root\.readable \.la-report \{([\s\S]*?)\n\}/)[1];
const result={};
for(const [mode,p] of [['dark',paletteDark],['light',paletteLight]]){
 const attrs=Object.fromEntries([...p.matchAll(/--la-([\w-]+):\s*(#[0-9a-f]{6})\b/gi)].map(m=>[m[1],m[2]]));
 const checks={};for(const t of ['green','red','amber','gray','blue','purple']){const ratio=contrast(attrs[t+'-bg'],attrs[t+'-fg']);assert.ok(ratio>=4.5,mode+' '+t+' '+ratio);checks[t]=Number(ratio.toFixed(2));}
 for(const bg of ['base','surface','header'])for(const fg of ['text','muted','accent']){const q=contrast(attrs[bg],attrs[fg]);assert.ok(q>=4.5,mode+' '+bg+'/'+fg+' '+q);checks[bg+'/'+fg]=Number(q.toFixed(2));}
 result[mode]=checks;
}
// Event delegation mock: one listener across repeated bindings, jump opens only
// requested house, expand houses keeps topics closed, collapse closes both.
let focus=0,scroll=0,handler,binds=0;
const houses=Array.from({length:12},()=>({open:false,scrollIntoView(){scroll++},querySelector(s){assert.equal(s,'summary');return {focus(){focus++}}}}));
const topics=[{open:false},{open:false}];
const report={querySelector(s){const m=s.match(/"(\d+)"/);return houses[Number(m[1])-1];},querySelectorAll(s){return s.includes('la-topic')?[...houses,...topics]:houses;}};
const container={contains:r=>r===report,addEventListener(type,cb){assert.equal(type,'click');handler=cb;binds++}};
N.bind(container);N.bind(container);assert.equal(binds,1);
const click=(action,target='')=>handler({target:{closest:s=>({dataset:{laAction:action,laTarget:target},closest:()=>report})}});
click('jump','7');assert.equal(houses[6].open,true);assert.equal(focus,1);assert.equal(scroll,1);assert.equal(houses.filter(h=>h.open).length,1);
click('jump','99');assert.equal(focus,1);
click('expand');assert.equal(houses.filter(h=>h.open).length,12);assert.ok(topics.every(t=>!t.open));
topics[0].open=true;click('collapse');assert.ok([...houses,...topics].every(d=>!d.open));
const legacy=read('src/predictions/analysis/life_area_engine.js');assert.ok(legacy.includes('la-report la-evidence'));assert.ok(!legacy.includes('class="pred-item"'));
fs.writeFileSync(path.join(root,'docs/validation/ASTRO_AGENT31_LIFE_AREA_CONTRAST.json'),JSON.stringify({status:'PASS',contrast:result,scope:'CSS colour-pair contrast and render contract; not browser layout verification.'},null,2));
console.log('AGENT31 PASS — 12 houses, 84 heatmap status cells, six colour states, 39 topic panels, coverage counts, WCAG text contrast, scoped themes, responsive/scroll contract, delegated navigation and no evidence mutation.');
