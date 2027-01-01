'use strict';
const assert=require('assert/strict'),fs=require('fs');global.window=global;
require('../src/core/sarvatobhadra_engine.js');const I=require('../src/core/a163_index_sbc.js'),R=require('../src/core/a164_market_research.js');
require('../src/predictions/analysis/a163_business_timing.js');const B=require('../src/predictions/analysis/a164_business_precision.js');
require('../src/core/a164_market_data.js');require('../src/predictions/ui/a164_market_research_ui.js');
const a=require('../docs/agent163/index_archive.json'),past=require('../docs/agent164/index_past_archive.json'),m=require('../docs/agent164/market_benchmark.json'),b=require('../docs/agent164/business_benchmark.json');
assert.equal(m.prices.length,110);assert.equal(m.sensitivity.length,25);assert.equal(m.defaultRows.length,110);assert(m.defaultRows.every(x=>x.complete));assert.equal(Object.keys(R.SECTORS).length,18);assert.equal(Object.keys(B.STAGES).length,16);
for(const id of Object.keys(I.INDEXES)){
 assert.equal(m.prices.filter(x=>x.id===id).length,22);
 assert.equal(Object.keys(past.dashas[id]).length,365);const c=a.contexts[id],v=R.row(c,'2025-01-01',(t,d)=>({raw:past.transits[c.config.zone][d],dasha:past.dashas[id][d]}));assert(v.complete,v.error);
 assert.equal(v.planets.length,9);assert.equal(v.sectors.length,18);
 for(const x of m.results.filter(x=>x.id===id)){assert.equal(x.all.eligible+x.all.abstain,x.all.periods);assert(x.all.matched<=x.all.eligible);if(x.h==='weekly')assert.equal(x.all.clipped,2);if(x.h==='monthly')assert.equal(x.all.periods,1);}
}
const prices=R.parseCSV('index,date,open,close\nNIFTY,2026-12-07,100,101\nNIFTY,2026-12-08,101,98');
assert.throws(()=>R.parseCSV('index,date,open,close\nNIFTY,2026-02-31,100,101'));
assert.throws(()=>R.parseCSV('index,date,open,close\nNIFTY,2026-12-07,100,101\nNIFTY,2026-12-07,100,99'));
const rows=[{date:'2026-12-07',methods:{majority:1}},{date:'2026-12-08',methods:{majority:-1}}];
const wk=R.backtest(rows,prices,'2026-12-07','2026-12-13','weekly');assert.equal(wk.rows[0].signal,1);assert.equal(wk.rows[0].actual,-1);assert.equal(wk.all.matched,0);
assert.equal(R.backtest(rows,prices,'2026-12-08','2026-12-13','weekly').all.eligible,0);
assert.equal(R.backtest(rows,prices,'2026-12-07','2026-12-13','weekly','majority','2026-12-08').all.eligible,0);
assert.equal(R.backtest(rows,prices,'2026-12-07','2026-12-13','daily').all.matched,2);
assert.equal(R.backtest([],prices,'2026-12-07','2026-12-13','daily').all.missing,2);
assert.equal(b.results.length,5);assert.equal(b.results.filter(x=>x.stage==='award').length,4);assert.equal(b.results.filter(x=>!x.outcome).length,2);assert(b.confusion.every(x=>x.tp+x.fn+x.fp+x.tn+x.unknown===4));
const sbc=fs.readFileSync(require('path').join(__dirname,'../src/predictions/ui/sarvatobhadra_ui.js'),'utf8');
assert(sbc.includes('<div id="sbcChartTop"></div><div id="sbcDashaScrubber" hidden></div><div id="sbcChartBottom"></div>'));assert(sbc.indexOf('sbcChartTop\').innerHTML=scopeMarkup')<sbc.indexOf('id="sbcFrame"'));assert(sbc.indexOf('id="sbcFrame"')<sbc.indexOf("sbcChartBottom').innerHTML=scopeMarkup"));
function mock(vals){const els={};return {els,innerHTML:'',isConnected:true,querySelector(sel){const k=sel.match(/"([^"]+)"/)[1];return els[k]??={value:vals[k]||'',innerHTML:'',textContent:'',querySelectorAll(){return[];}};}};}
(async()=>{const h=mock({id:'NIFTY',from:'2026-12-01',to:'2026-12-31',method:'majority',dataset:'pilot',period:'daily',split:'2026-12-16',date:'2026-12-01',focus:'all'});AGENT164_MARKET_UI.mount(h,{archive:a});await h.els.run.onclick();assert(h.els.results.innerHTML.includes('Fixed method comparison'),h.els.status.textContent);assert(h.els.results.innerHTML.includes('22'));h.els.inspect.onclick();assert(h.els.detail.innerHTML.includes('Sector activity'),h.els.detail.textContent);await h.els.sensitivity.onclick();assert(h.els.sensitivityReport.innerHTML.includes('Signal changes'));console.log('Agent164: 110 prices, 25 foundation-clock scenarios, 18 sectors, 1,825 past index days, named opportunity audit, timing layout and UI mocks passed.');})().catch(e=>{console.error(e);process.exitCode=1;});
