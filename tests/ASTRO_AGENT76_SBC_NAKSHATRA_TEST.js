/* Agent76 — interval-level Sarvatobhadra integration regression. */
const fs=require('fs'),vm=require('vm'),assert=require('assert');
let calls=[];
const window={SARVATOBHADRA_ENGINE:{
 nak:lon=>({gridStar:'Bharani',pada:2}),
 evaluate:ctx=>{calls.push(ctx);return {status:'calculated',evidence:[
  {planet:'Moon',mechanism:'Vedha',target:'Janma Nakshatra · Ashwini',nature:'supportive',dasha:'active',direction:'Front'},
  {planet:'Saturn',mechanism:'Vedha',target:'Janma Nakshatra · Ashwini',nature:'challenging',dasha:'background',direction:'Vama'},
  {planet:'Mars',mechanism:'Sensitive Vedha',target:'Karma',nature:'challenging',dasha:'active'}
 ],gaps:[],convention:{grid:'test'}};}
}};
const ctx={window,console,Date,Math,Number,Object,String,Array};vm.createContext(ctx);
vm.runInContext(fs.readFileSync('src/predictions/analysis/a75_nakshatra_event_timing.js','utf8'),ctx);
const api=window.AGENT75_NAKSHATRA_TIMING;
const base=Date.UTC(2026,0,1),end=base+2*86400000;
const names=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const natal={asc:{sid:12},planets:Object.fromEntries(names.map((p,i)=>[p,{sid:i*37}]))};
const provider=t=>({positions:Object.fromEntries(names.map((p,i)=>[p,{sid:p==='Moon'?(t-base)*14/86400000:i*37,speed:p==='Moon'?14:0.1}]))});
const r=api.build(natal,{reference:base,end,offset:0,provider,activeDasha:[{level:'MD',lord:'Saturn'}]});
assert.equal(r.status,'calculated');assert(r.sbcWindows.length>0);assert.equal(calls.length,r.sbcWindows.length);
assert(calls.every(x=>x.natal===natal.planets&&x.asc===natal.asc&&x.options.motion==='rau'));
assert(r.sbcWindows.every(x=>x.sbc.status==='calculated'&&x.sbc.grade==='mixed'));
assert(r.sbcWindows.every(x=>x.sbc.janmaContacts.length===2&&x.sbc.sensitive.length===1));
assert.equal(r.sbcCounts.mixed,r.sbcWindows.length);
const html=api.render(r);assert(html.includes('Sarvatobhadra Chakra Vedha by transit window'));assert(html.includes('Janma-star contacts'));
const unavailable=api.sbcAt({planets:natal.planets},base,provider,[]);assert.equal(unavailable.status,'unavailable');
console.log('Agent76 SBC × Nakshatra integration tests passed.');
// Also smoke-test the real bundled SBC engine (not only the isolated mock).
const actualWindow={};const actualCtx={window:actualWindow,console,Date,Math,Number,Object,String,Array,Set,Map};vm.createContext(actualCtx);
vm.runInContext(fs.readFileSync('src/core/sarvatobhadra_engine.js','utf8'),actualCtx);
vm.runInContext(fs.readFileSync('src/predictions/analysis/a75_nakshatra_event_timing.js','utf8'),actualCtx);
const realPlanets=Object.fromEntries(names.map((p,i)=>[p,{sid:i*37,speed:[0,0.5,0.5,1,0.08,1,0.03,0.05,0.05][i]}]));
const realNatal={asc:{sid:15},planets:realPlanets};
const realProvider=t=>({positions:Object.fromEntries(names.map((p,i)=>[p,{sid:(realPlanets[p].sid+(t-base)/86400000*[1,13,0.5,1,0.08,1,0.03,0.05,0.05][i]+360)%360,speed:realPlanets[p].speed}]))});
const real=actualWindow.AGENT75_NAKSHATRA_TIMING.sbcAt(realNatal,base,realProvider,[{level:'MD',lord:'Saturn'}]);
assert(['calculated','partial'].includes(real.status),'Bundled SBC engine should evaluate a complete transit snapshot');
assert(Array.isArray(real.contacts)&&Array.isArray(real.janmaContacts)&&Array.isArray(real.sensitive));
console.log('Agent76 bundled SBC engine smoke test passed.');
