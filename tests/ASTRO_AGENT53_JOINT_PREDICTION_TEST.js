const assert=require('assert'),fs=require('fs'),path=require('path'),vm=require('vm');
require('../src/predictions/analysis/event_verification.js');require('../src/predictions/analysis/lifetime_timing_overlay.js');
const J=require('../src/predictions/analysis/joint_partner_prediction.js'),UI=require('../src/predictions/ui/joint_partner_prediction_ui.js');
const t=Date.UTC(2026,11,31,0),D=J.DAY;
const make=(name,intervals,scores)=>({name,start:t,end:t+4*D,offset:0,reference:t+2*D,intervals:intervals.map(([s,e],index)=>({index,start:t+s*D,end:t+e*D,md:'Sun',ad:'Moon',pd:'Mars'})),events:[{id:'business',name:'Business',scores}]});
const a=make('A',[[0,2],[3,4]],[[80,20,100],[10,80,100]]),b=make('B',[[0,1],[1,4]],[[75,10,100],[85,75,100]]);
const c=J.compare(a,b);assert.equal(c.coverage,75);assert.equal(c.windows.length,4);
assert.deepEqual(c.windows.map(w=>J.eventRow(c,w,'business').status),['both','mixed','unknown','opposed']);
assert.equal(J.groups(c).length,2);assert.equal(J.groups(c).reduce((n,g)=>n+g.end-g.start,0),4*D);
for(const g of J.groups(c))for(const r of J.summarize(c,g).rows)assert.equal(Object.values(r.durations).reduce((n,x)=>n+x,0),g.end-g.start);
assert.equal(J.jointTone('neutral','undetermined'),'unknown');assert.equal(J.jointTone('challenging','challenging'),'challenging');
assert.equal(J.jointTone('neutral','supportive'),'oneSupport');assert.equal(J.jointTone('neutral','challenging'),'oneCaution');
assert.equal(J.electionStatus('clear','conditional'),'conditional');assert.equal(J.electionStatus('blocked','unknown'),'blocked');assert.equal(J.electionStatus('clear','unknown'),'unknown');
assert.equal(J.electionStatus('clear','clear'),'clear');assert.equal(J.compare(a,{...b,intervals:[{index:0,start:t,end:t+2*D},{index:1,start:t+D,end:t+3*D}]}).error.length>0,true);
assert.ok(J.csv(c).includes('Incomplete days'));assert.ok(UI.plot(c,J.groups(c)[0],['business'],'year','support').includes('stroke-dasharray'));
assert.ok(UI.render(a,{profiles:[{name:'<script>'}]}).includes('&lt;script&gt;'));
assert.equal(J.coincidences(c,{start:t,end:t+4*D},['business']).length,2);
const sample={a:{source:'Swiss',events:[]},b:{source:'Swiss',events:[]},at:t,election:'blocked'};
assert.ok(UI.sampleDetail(sample,c).includes('Joint Muhurta'));
const p=path.join(__dirname,'../docs/validation/ASTRO_AGENT53_JOINT_PARTNER_PREVIEW.html');
if(fs.existsSync(p)){
 const nodes=new Map(),inputs=['income','career','business','property'].map(id=>({checked:true,dataset:{jpEvent:id}})),initial={offset:'5.5',scale:'life',measure:'support',window:'0',track:'income',sample:'0'};
 const h={isConnected:true,querySelector(sel){const k=sel.slice(9,-1);if(!nodes.has(k))nodes.set(k,{value:initial[k]??'',innerHTML:'',textContent:''});return nodes.get(k);},querySelectorAll(){return inputs;},addEventListener(){}};
 const v={console,document:{body:{querySelector:()=>h}},setTimeout,Date};v.window=v;vm.createContext(v);
 for(const m of fs.readFileSync(p,'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],v);
 for(const k of ['overview','windows','detail','samples','sampledetail'])assert.ok(nodes.get(k)?.innerHTML,'Frozen preview '+k+' should render');
}
console.log('AGENT53 UNIT PASS: exact gap partition, duration sums, conflicting indications, joint election veto, escaped and parsed UI.');
