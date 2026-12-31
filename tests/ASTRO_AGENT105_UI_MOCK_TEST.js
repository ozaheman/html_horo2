'use strict';
const fs=require('fs'),assert=require('assert/strict'),path=require('path'),P=path.join(__dirname,'../src/predictions/analysis/');
for(const f of ['a56_vargas','a65_varga_transits','a82_event_cascade','a83_synced_evidence','a89_significators','a92_kp_sbc','a99_ashtakavarga','a100_av_phaladesh','a102_event_rank','a95_audit_data','a95_refinement','a103_catalog','a106_progressive','a107_request','a103_event_finder','a104_noon_archive','a104_history','a105_reverse_trace'])require(P+f);
require('../src/predictions/ui/a107_request_ui');require('../src/predictions/ui/a105_reverse_ui');require('../src/predictions/ui/a104_history_ui');
require('../src/predictions/analysis/a108_differentiation');require('../src/predictions/analysis/a108_pilot');require('../src/predictions/ui/a108_differentiation_ui');
require('../src/predictions/analysis/a109_diagnostics');require('../src/predictions/analysis/a109_pilot');require('../src/predictions/ui/a109_diagnostics_ui');
const rs=JSON.parse(fs.readFileSync(process.argv[2]??require('path').join(__dirname,'fixtures','report.json'))),M=global.AGENT103_FINDER,U=global.AGENT104_HISTORY_UI,storage=new Map();
global.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
(async()=>{for(const r of rs){
const nodes=new Map(),events={};
class N{constructor(){this.value='';this.innerHTML='';this.textContent='';this.events={};}addEventListener(k,f){this.events[k]=f;}scrollIntoView(){}}
function get(k){if(!nodes.has(k))nodes.set(k,new N());return nodes.get(k)}
const box={querySelector:s=>get(s.match(/data-a104-([^\]]+)/)[1]),addEventListener:(k,f)=>events[k]=f};
const host={querySelector:()=>box};
assert.ok(U.frame(r).includes('Verify an actual past event'));
for(const [k,v] of Object.entries({event:'marriage',level:'SD',asof:M.date(r.reference),start:'2000-01-01',end:'2002-01-01',step:'30',day:'2010-06-01',time:'',outcome:'event',source:'Synthetic test fixture'}))get(k).value=v;
const panel=U.bind(host,r);
function click(k,dataset={}){events.click({target:{closest:()=>({hasAttribute:s=>s==='data-a104-'+k,dataset})}})}
click('inspect');assert.ok(get('inspectout').innerHTML.includes('Event differentiation')&&get('inspectout').innerHTML.includes('noon GST'),get('inspectout').innerHTML.slice(0,400));assert.ok(get('inspectout').innerHTML.includes('Active MD / AD / PD / SD'));
assert.ok(get('inspectout').innerHTML.includes('Reverse trace'));assert.ok(get('inspectout').innerHTML.includes('2009 (age'));get('simfrom').value='2000-01-01';get('simto').value='2030-01-01';get('simdepth').value='SD';get('simrule').value='sameLords';click('similar');assert.ok(get('simout').innerHTML.includes('matching intervals'));click('add');assert.ok([...storage.values()].some(v=>JSON.parse(v).some(x=>x.reverse?.version==='107.0')));assert.ok(get('stats').innerHTML.includes('Agent107 frozen rule comparisons'));assert.ok(get('ledger').innerHTML.includes('Synthetic test fixture'));assert.ok(get('stats').innerHTML.includes('1 saved records')&&get('stats').innerHTML.includes('Frozen differentiation evidence'));assert.ok([...storage.values()].some(v=>JSON.parse(v).some(x=>x.differentiation?.version==='108.0')));
assert.ok(get('inspectout').innerHTML.includes('Timing diagnosis'));assert.ok([...storage.values()].some(v=>JSON.parse(v).some(x=>x.diagnostics?.version==='109.0')));click('add');assert.ok(get('message').textContent.includes('already has a record'));
get('day').value='2010-06-02';get('outcome').value='control';click('add');assert.ok(get('stats').innerHTML.includes('2 saved records'));
click('all');assert.ok(get('allout').innerHTML.includes('61 screened activities'));
click('run');for(let i=0;i<100&&!get('progress').textContent.includes('Search complete');i++)await new Promise(r=>setTimeout(r,25));assert.ok(get('scanout').innerHTML.includes('sampled dates'));
get('query').value='winning lottery';click('find');click('inspect');assert.ok(get('inspectout').innerHTML.includes('Records / source reference only'));assert.ok(!get('inspectout').innerHTML.includes('BNN + Ashtakavarga'));assert.ok(!get('inspectout').innerHTML.includes('Reverse trace'));
assert.ok(panel.print().includes('Frozen method comparison'));
console.log(r.name,'past review, explicit event/control storage, duplicate rejection, all activity view, search, record-only UI PASS');
}})().catch(e=>{console.error(e);process.exit(1)});
