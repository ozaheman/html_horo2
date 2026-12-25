/* Agent76 — interval snapshot reuse + registered KP event cross-reference. */
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const names=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const byPlanet=Object.fromEntries(names.map(p=>[p,{houses:[2,7,10,11],star:'Ashwini'}]));
const positions=Object.fromEntries(names.map(p=>[p,{sub:'Venus'}]));
const window={
 KP_PREDICTION_15:{EVENTS:{business:{label:'Independent business',cusp:10,positive:[2,7,10,11],negative:[],required:[2,7,10,11]}},getPromise:()=>({status:'Supported',passed:true,cusp:{subLord:'Venus'},csl:'Venus',positive:[2,7,10,11],negative:[],signified:[2,7,10,11]})},
 KP_PREDICTION_13:{kplords:()=>({nakLord:'Moon',subLord:'Venus'})}
};
const context={window,console,Date,Math,Number,Object,String,Array,Set,Map};vm.createContext(context);
for(const f of ['src/core/sarvatobhadra_engine.js','src/core/sarvatobhadra_kp_bridge.js','src/predictions/analysis/a76_sbc_nakshatra_integration.js'])vm.runInContext(fs.readFileSync(f,'utf8'),context,{filename:f});
const E=window.SARVATOBHADRA_ENGINE,A=window.AGENT76_SBC_NAKSHATRA;assert(E&&A);
const natal=Object.fromEntries(names.map((p,i)=>[p,{sid:i*37}]));
const transits=Object.fromEntries(names.map((p,i)=>[p,{sid:(i*41+10)%360,speed:0.2}]));
const dasha=[{level:'MD',lord:'Venus'},{level:'AD',lord:'Jupiter'}];
const report=E.evaluate({natal,transits,asc:{sid:15},dasha,options:{motion:'rau',nature:'rau',anchorBasis:'birth'}});
assert(['calculated','partial'].includes(report.status));
const timing={status:'calculated',janmaStar:'Ashwini',sbcWindows:[
 {star:'Ashwini',tara:{name:'Janma',count:1},start:1000,end:2000,sbc:{status:report.status,report,contacts:[],janmaContacts:[],sensitive:[]}},
 {star:'Bharani',tara:{name:'Sampat',count:2},start:2000,end:3000,sbc:{status:report.status,report,contacts:[],janmaContacts:[],sensitive:[]}}
]};
const kpContext={status:'calculated',profile:'QA fixture',method:'KP',ayanamsa:'lahiri',data:{byPlanet,positions,cuspLords:[{subLord:'Venus'}]}};
const result=A.build({timing,offset:4,eventRows:[{e:{id:'business',name:'Independent business'}}],kpContext});
assert.strictEqual(result.status,'calculated');assert.strictEqual(result.windows.length,2);assert(result.windows.every(w=>w.kpEvents[0].status==='calculated'));assert(result.windows.every(w=>w.kpEvents[0].promise===true));assert(result.windows.every(w=>w.kpEvents[0].timing==='MD/AD rule matched'));
assert(result.windows.every(w=>w.kpEvents[0].contacts.every(c=>Array.isArray(c.sharedHouseNumbers))));
const html=A.render(result,4);assert(html.includes('Agent76'));assert(html.includes('Independent business'));assert(html.includes('Shared SBC / KP houses'));
const noKP=A.build({timing, eventRows:[{e:{id:'business',name:'Independent business'}}]});assert(noKP.windows.every(w=>w.kpEvents[0].status==='unavailable'));
console.log('Agent76 SBC × KP interval integration tests passed.');
