'use strict';
const assert=require('assert/strict');
require('../src/predictions/analysis/a110_score');require('../src/predictions/analysis/a111_calibration');require('../src/predictions/analysis/a129_adaptive_timing');
const D=require('../src/predictions/analysis/a133_miss_diagnosis'),data=require('../docs/agent133/study.json'),old=require('../docs/agent132/study.json');
require('../src/predictions/analysis/a133_audit_data');require('../src/predictions/ui/a133_miss_diagnosis_ui');const UI=global.AGENT133_UI;
assert.equal(data.parity,652);assert.equal(data.newIndependentCases,0);assert.equal(data.productionChanged,false);assert.equal(data.calibrated,false);
for(const rec of data.records){const prev=old.records.find(q=>q.id===rec.id);assert.equal(rec.rows.length,prev.rows.length);for(let i=0;i<rec.rows.length;i++){const x=rec.rows[i];assert.equal(x.stats.SLSD.noon,prev.rows[i].flags.kp);assert.equal(x.stats.production.noon,prev.rows[i].production);for(const y of Object.values(x.stats))assert.ok(Math.abs(y.met+y.notMet+y.unknown-(x.b-x.a))<.1);}}
for(const s of data.summary)for(const [state,tallies] of Object.entries(s.sets)){
 const rows=data.records.filter(x=>x.cohort===s.cohort&&(s.group==='All'||s.group===x.group)).flatMap(x=>x.rows).filter(x=>x.state===state);
 assert.deepEqual(D.summarize(rows),tallies);assert.deepEqual(D.transitSummary(rows),s.transits[state]);assert.deepEqual(D.uniformBaseline(data.records.filter(x=>x.cohort===s.cohort&&(s.group==='All'||s.group===x.group))),s.uniform);
}
const a=Date.parse('2027-01-01T00:00:00+04:00'),H=3600000,c={route:{id:'marriage',cusp:7,core:[2,7,11],aux:[]},natal:{base:[7],full:false,anchor:true,csl:'Sun',cusp:7,cslLayers:{nlHouses:[2],slHouses:[7],sslHouses:[]}},planets:Object.fromEntries(Object.entries({Sun:[7],Moon:[2],Mars:[],Venus:[11],Mercury:[],Jupiter:[2,11]}).map(([k,h])=>[k,{nlHouses:h,slHouses:h,sslHouses:h}]))},item={id:'marriage',label:'Marriage',e:{},lane:{c}},r={a82:{tree:[]}};
global.AGENT127_OPTIMIZER={context:(_r,i)=>i?.id==='marriage'&&!i.e.historicalOnly?{}:null,observe:()=>({flags:{}})};
const w={md:'Sun',ad:'Moon',pd:'Mars',sd:'Venus'};
global.AGENT82_EVENT_CASCADE={partitions:(_tree,start,end)=>[{...w,start:start+H,end:start+3*H},{...w,sd:'Mercury',start:start+3*H,end}]};
const ctx=D.context(r,item);assert.ok(ctx);let x=D.day(ctx,a,a+23*H,a+12*H);assert.equal(x.stats.SLSD.met,2*H);assert.equal(x.stats.SLSD.unknown,H);assert.equal(x.stats.SLSD.any,true);assert.equal(x.stats.SLSD.noon,false);assert.equal(x.stats.production.any,null);assert.equal(x.stats.SLAnchor.met,22*H);
assert.equal(D.describe(ctx,{...w,md:'Mars'}).flags.SLSD,false);assert.equal(D.describe(ctx,{...w,md:'Mars'}).flags.SLAny2,false);assert.equal(D.describe(ctx,{...w,ad:'Mars',sd:'Mercury'}).flags.SLAnchor,false);assert.equal(D.context(r,{...item,e:{historicalOnly:true}}),null);assert.equal(D.context(r,{...item,lane:{c:{...c,recordOnly:true}}}),null);
assert.ok(UI.audit().includes('nine exact recorded days'));assert.ok(UI.detail(x,{label:'Marriage'},true).includes('Incomplete')===false);assert.ok(UI.detail(x,{label:'Marriage'},true).includes('Open precise Gochar'));
let buttons={};const el=k=>buttons[k]??=( {innerHTML:'',value:k==='method'?'SLSD':'',handlers:{},addEventListener(n,f){this.handlers[n]=f;} } );
const host={querySelector(s){return el(s.match(/"([^"]+)"/)[1]);},isConnected:true};
global.AGENT111_CALIBRATION={...global.AGENT111_CALIBRATION,pointAt:()=>null};
(async()=>{const m=UI.mount(host,r,{item:()=>item,range:()=>[a,a+24*H]});await el('run').handlers.click();assert.ok(m.result);assert.ok(el('out').innerHTML.includes('Any-time'));assert.equal(el('csv').disabled,false);assert.ok(m.print().includes('Full day vs noon'));m.reset();assert.equal(m.result,null);assert.ok(el('csv').disabled);console.log('Agent133 exact-day partition, parity, guarded routes, audit and UI controls passed');})().catch(e=>{console.error(e);process.exitCode=1;});
