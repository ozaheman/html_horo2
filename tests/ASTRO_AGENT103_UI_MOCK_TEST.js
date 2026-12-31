const fs=require('fs'),assert=require('assert/strict'),P=require('path').join(__dirname,'../src/predictions/analysis/');
for(const f of ['a82_event_cascade','a83_synced_evidence','a89_significators','a92_kp_sbc','a99_ashtakavarga','a100_av_phaladesh','a102_event_rank','a95_audit_data','a95_refinement','a103_catalog','a106_progressive','a107_request','a103_event_finder']) require(P+f);
require('../src/predictions/ui/a107_request_ui.js');require('../src/predictions/ui/a103_event_finder_ui.js');
require('../src/predictions/analysis/a108_differentiation');require('../src/predictions/analysis/a108_pilot');require('../src/predictions/ui/a108_differentiation_ui');
require('../src/predictions/analysis/a109_diagnostics');require('../src/predictions/analysis/a109_pilot');require('../src/predictions/ui/a109_diagnostics_ui');
require('../src/predictions/analysis/a110_score');require('../src/predictions/analysis/a110_pilot');require('../src/predictions/ui/a110_score_ui');
require('../src/predictions/analysis/a111_calibration');require('../src/predictions/analysis/a111_pilot');require('../src/predictions/ui/a111_calibration_ui');
require('../src/predictions/analysis/a112_marriage_pilot');require('../src/predictions/ui/a112_marriage_pilot_ui');
require('../src/predictions/analysis/a113_event_pilot');require('../src/predictions/ui/a113_event_pilot_ui');
require('../src/predictions/analysis/a114_career_pilot');require('../src/predictions/ui/a114_career_pilot_ui');
require('../src/predictions/analysis/a115_varga_pilot');require('../src/predictions/ui/a115_varga_pilot_ui');
const rs=JSON.parse(fs.readFileSync(process.argv[2]??require('path').join(__dirname,'fixtures','report.json')));
for(const r of rs){
const vals=new Map(),elements=new Map(),events={};
class Node {constructor(){this.value='';this.innerHTML='';this.textContent='';this.events={};}addEventListener(k,fn){this.events[k]=fn;}}
function get(k){if(!elements.has(k))elements.set(k,new Node());return elements.get(k);}
const box={querySelector(s){return get(s.match(/data-a103-([^\]]+)/)[1]);},addEventListener(k,fn){events[k]=fn;},querySelectorAll(){return []}};
const host={querySelector(){return box}};const defaults=global.AGENT103_FINDER.defaults(r);for(const [k,v] of Object.entries(defaults))get(k).value=v;
global.AGENT103_PANEL.bind(host,r);
function query(s){get('query').value=s;get('form').events.submit({preventDefault(){}});return get('result').innerHTML;}
let h=query('marriage');assert.ok(h.includes('Agent112 · Marriage timing research'));assert.ok(h.includes('Six candidate calendar days'));assert.ok(h.includes('Agent113 · Historical event validation'));
for(const k of ['job resignation','company registration','trade licence']){h=query(k);assert.ok(h.includes('Agent114 · Career transition'));assert.ok(h.includes('Agent115 · Varga Kundali historical verification'));assert.ok(h.includes('Documented outcome only'));assert.ok(!h.includes('Ranked event date ranges'));}
h=query('childbirth');assert.ok(h.includes('Agent113 · Historical event validation'));assert.ok(h.includes('Documented outcome only'));
h=query('buying office');assert.ok(!h.includes('Agent113 · Historical event validation'));assert.ok(!h.includes('Agent112 · Marriage timing research'));assert.ok(h.includes('BNN + Ashtakavarga + Transit · primary view'));assert.ok(h.includes('KP · independent timing cross-check'));assert.ok(h.includes('Renting / leasing'));
h=query('winning lottery');assert.ok(h.includes('Documented outcome only'));assert.ok(!h.includes('data-a103-mode'));assert.ok(!h.includes('Event strength · dates and evidence'));assert.ok(!h.includes('Timing calibration · independent evidence'));
get('actual').value='2020-06-01';events.click({target:{closest(){return {hasAttribute(k){return k==='data-a103-record'}}}}});assert.ok(get('actualout').innerHTML.includes('MD / AD / PD / SD'));
h=query('when will I buy a new house?');assert.ok(h.includes('Ranked event date ranges'));assert.ok(h.includes('Timing calibration'));assert.ok(h.includes('Check prepared dates'));assert.ok(h.includes('Progressive full:')&&h.includes('4, 11, 12')&&h.includes('Answer to the native')&&h.includes('when will I buy a new house?'));
get('mode').value='nlLed';events.change({target:get('mode')});h=get('result').innerHTML;assert.ok(h.includes('Event differentiation')&&h.includes('Minimum-one MD NL topic')&&h.includes('Independent cross-checks at the reference instant'));
events.click({target:{closest(){return {hasAttribute(k){return k==='data-a103-differentiate'}}}}});assert.ok(get('diffout').innerHTML.includes('Timing exposure comparison'));
assert.ok(h.includes('Timing diagnosis'));events.click({target:{closest(){return {hasAttribute(k){return k==='data-a103-diagnostics'}}}}});assert.ok(get('diagnosticout').innerHTML.includes('Fixed rule exposure'));get('filter').value='office';get('filter').events.input();assert.ok(get('library').innerHTML.toLowerCase().includes('office'));
console.log(r.name,'UI render, submit, record lookup and library filter PASS');
}
