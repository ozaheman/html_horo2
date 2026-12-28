const fs=require('fs'),assert=require('assert/strict'),P=require('path').join(__dirname,'../src/predictions/analysis/');
for(const f of ['a82_event_cascade','a83_synced_evidence','a89_significators','a92_kp_sbc','a99_ashtakavarga','a100_av_phaladesh','a102_event_rank','a95_audit_data','a95_refinement','a103_catalog','a106_progressive','a103_event_finder']) require(P+f);
require('../src/predictions/ui/a103_event_finder_ui.js');
const rs=JSON.parse(fs.readFileSync(process.argv[2]??'agent103_report_fixture.json'));
for(const r of rs){
const vals=new Map(),elements=new Map(),events={};
class Node {constructor(){this.value='';this.innerHTML='';this.textContent='';this.events={};}addEventListener(k,fn){this.events[k]=fn;}}
function get(k){if(!elements.has(k))elements.set(k,new Node());return elements.get(k);}
const box={querySelector(s){return get(s.match(/data-a103-([^\]]+)/)[1]);},addEventListener(k,fn){events[k]=fn;},querySelectorAll(){return []}};
const host={querySelector(){return box}};const defaults=global.AGENT103_FINDER.defaults(r);for(const [k,v] of Object.entries(defaults))get(k).value=v;
global.AGENT103_PANEL.bind(host,r);
function query(s){get('query').value=s;get('form').events.submit({preventDefault(){}});return get('result').innerHTML;}
let h=query('buying office');assert.ok(h.includes('BNN + Ashtakavarga + Transit · primary view'));assert.ok(h.includes('KP · independent timing cross-check'));assert.ok(h.includes('Renting / leasing'));
h=query('winning lottery');assert.ok(h.includes('Documented outcome only'));assert.ok(!h.includes('data-a103-mode'));
get('actual').value='2020-06-01';events.click({target:{closest(){return {hasAttribute(k){return k==='data-a103-record'}}}}});assert.ok(get('actualout').innerHTML.includes('MD / AD / PD / SD'));
h=query('when will I buy a new house?');assert.ok(h.includes('Progressive full:')&&h.includes('4, 11, 12'));
get('filter').value='office';get('filter').events.input();assert.ok(get('library').innerHTML.toLowerCase().includes('office'));
console.log(r.name,'UI render, submit, record lookup and library filter PASS');
}
