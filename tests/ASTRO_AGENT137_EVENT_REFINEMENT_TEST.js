'use strict';
const A=require('assert/strict'),R=require('../src/predictions/analysis/a136_reliability'),U=require('../src/predictions/analysis/a137_event_refinement'),z=require('../docs/agent137/study.json'),old=require('../docs/agent136/study.json');
A.equal(z.records.length,20);A.equal(z.records.reduce((s,x)=>s+x.rows.length,0),1220);A.equal(z.parity,9333);
for(const [c,v] of Object.entries(z.cohort)){const a=z.records.filter(x=>x.cohort===c);A.deepEqual(U.compare(a),v.summary);A.deepEqual(U.blockers(a),v.blockers);for(const [g,s] of Object.entries(v.byCategory))A.deepEqual(U.compare(a.filter(x=>x.category===g)),s);}
for(const x of z.records){const o=old.records.find(y=>y.id===x.id);for(const [i,y] of x.rows.entries()){const f=y.flags;if(o)for(const k of ['production','kpSL','kpNL','kpSSL','bnn','bav','gochar','varga','mudda'])A.equal(f[k],o.rows[i].flags[k]);A.ok(!f.av6||f.av5);A.ok(!f.av5||f.av4);A.ok(!f.avK||f.av5);A.ok(!f.slAV5||f.kpSL&&f.av5);A.ok(!f.partialFocus||f.partialSL&&f.focusVarga);}for(const a of Object.values(x.day))A.ok(Math.abs(a.met+a.notMet+a.unknown-86400000)<.1);}
A.equal(U.partial({md:true,covered:[4,11],activation:66},[4,11,12],4),true);
A.equal(U.partial({md:false,covered:[4,11],activation:66},[4,11,12],4),false);
A.equal(U.partial({md:true,covered:[11],activation:null},[4,11,12],4),null);
A.equal(U.partial({md:true,covered:[4,11],activation:66},[4,11,12],10),null);
A.equal(U.and(false,null),false);A.equal(U.and(true,null),null);A.equal(U.or(false,null),null);A.equal(U.or(true,null),true);
A.equal(U.blocker({md:false,complete:true}),'No MD core');
global.AGENT137_AUDIT_DATA=z;global.AGENT127_OPTIMIZER={group:id=>id==='marriage'?'marriage':'property',context:(_r,item)=>item?.id==='marriage',observe:()=>({flags:{kpSL:true},production:false,stage:{core:[2,7,11],natal:{anyCore:true,full:false},chains:{SL:{md:true,match:true,complete:true,covered:[2,7,11],activation:100}}}})};
global.AGENT128_TRANSITS={profile:id=>id==='marriage'?{d:9,h:7,karaka:['Venus']}:null,evaluate:()=>({flags:{jupiter:true,primary:false},anchorRows:[],vRows:[]})};
global.AGENT132_TIMING={profile:()=>({}),transit:()=>({rows:[{g:'Venus',points:5,donor:true}],flags:{karakaKaksha:true}})};
global.AGENT111_CALIBRATION={pointAt:(_r,t)=>({at:t})};
require('../src/predictions/ui/a137_event_refinement_ui');const UI=global.AGENT137_UI,item={id:'marriage',label:'Marriage'},t=Date.parse('2027-01-01T00:00:00+04:00'),d=86400000;
A.match(UI.audit(item),/New retrospective/);A.match(UI.audit({id:'property_purchase'}),/No recorded dates for this category/);
(async()=>{const out=await U.scan({},item,t,t+d*2);A.equal(out.summary.partialSL.met,2);A.equal(out.summary.av6.met,0);A.equal(out.summary.av5.met,2);A.equal(out.summary.partialFocus.met,0);A.match(UI.detail(out.rows[0]),/MD → AD → PD → SD/);A.match(UI.render(out,'partialSL'),/2027-01-01/);await A.rejects(U.scan({},{id:'hospitalization'},t,t+d));await A.rejects(U.scan({},item,t,t+367*d));await A.rejects(U.scan({},item,t,t+d,{cancel:()=>true}));
 const nodes={},q=k=>nodes[k]??={value:k==='method'?'partialSL':'2027-01-01',textContent:'',innerHTML:'',listeners:{},addEventListener(n,f){this.listeners[n]=f;}},host={querySelector:s=>q(s.match(/data-r137="(.*?)"/)[1])};const p=UI.mount(host,{}, {item:()=>item,range:()=>[t,t+d*2]});await q('run').listeners.click();A.match(q('status').textContent,/Complete/);A.match(q('detail').innerHTML,/Evidence summary/);q('method').value='av6';q('method').listeners.change();A.match(q('result').innerHTML,/No matching samples/);p.reset();A.equal(q('detail').innerHTML,'');console.log('PASS 20 frozen retrospective records, 1220 local noons, 9333 legacy flags, exact-day coverage, tri-state rules, UI controls and restricted-route guard');
})().catch(e=>{console.error(e);process.exitCode=1;});
