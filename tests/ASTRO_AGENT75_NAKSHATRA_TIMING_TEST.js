/* Agent75 transit Tara timing regression tests */
const fs=require('fs'),vm=require('vm'),assert=require('assert');
let sbcCalls=0;
const window={SARVATOBHADRA_ENGINE:{
 nak:lon=>({gridStar:'Ashwini',pada:1}),
 evaluate:ctx=>{sbcCalls++;assert(ctx.transits.Moon.sid>=0);return {status:'calculated',evidence:[
  {planet:'Moon',mechanism:'Vedha',target:'Janma Nakshatra · Ashwini',nature:'supportive',dasha:'active',direction:'Front'},
  {planet:'Saturn',mechanism:'Vedha',target:'Janma Nakshatra · Ashwini',nature:'challenging',dasha:'background',direction:'Vama'},
  {planet:'Mars',mechanism:'Sensitive Vedha',target:'Karma',nature:'challenging',dasha:'active'}
 ],gaps:[],convention:{grid:'test'}};}
}};
const context={window,console,Date,Math,Number,Object,String,Array};vm.createContext(context);
vm.runInContext(fs.readFileSync('src/predictions/analysis/a75_nakshatra_event_timing.js','utf8'),context);
const api=window.AGENT75_NAKSHATRA_TIMING;assert(api,'Agent75 API must load');
assert.strictEqual(api.star(0),0);assert.strictEqual(api.star(13.333333),0);assert.strictEqual(api.star(13.333334),1);assert.strictEqual(api.star(359.999),26);
assert.strictEqual(api.tara(0,0).name,'Janma');assert.strictEqual(api.tara(0,13.333334).name,'Sampat');assert.strictEqual(api.tara(0,26.666667).name,'Vipat');assert.strictEqual(api.tara(0,106.666667).name,'Param Mitra');
const ref=Date.UTC(2026,0,1),end=ref+3*86400000,natal={planets:{Moon:{sid:0},Sun:{sid:100},Mars:{sid:50},Mercury:{sid:80},Jupiter:{sid:120},Venus:{sid:150},Saturn:{sid:200},Rahu:{sid:250},Ketu:{sid:70}}};
const provider=t=>({positions:Object.fromEntries(['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'].map((p,i)=>[p,{sid:p==='Moon'?(t-ref)/86400000*14:i*35,speed:1}]))});
const completeNatal={asc:{sid:15},planets:Object.fromEntries(['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'].map((p,i)=>[p,{sid:i*35}]))};
const result=api.build({...natal,...completeNatal},{reference:ref,end,offset:4,provider,activeDasha:[{level:'MD',lord:'Venus'}],eventRows:[{e:{name:'Career',promise:{matched:true},timing:{qualifies:false}}}]});
assert.strictEqual(result.status,'calculated');assert(result.windows.length>=3,'Moon should cross multiple Nakshatra boundaries');
assert.strictEqual(result.windows[0].star,'Ashwini');assert.strictEqual(result.windows[1].star,'Bharani');
assert(result.windows.every(x=>x.end>x.start));assert(result.windows.every((x,i)=>i===0||x.start===result.windows[i-1].end));
assert.strictEqual(sbcCalls,result.windows.length,'SBC should be evaluated once per Moon-Nakshatra window');
assert(result.sbcWindows.every(x=>x.sbc.status==='calculated'&&x.sbc.grade==='mixed'));
assert(result.sbcWindows[0].sbc.janmaContacts.length===2);assert(result.sbcWindows[0].sbc.report&&Array.isArray(result.sbcWindows[0].sbc.report.evidence),'Agent75 must retain the compact SBC evidence report for Agent76 KP linking');
assert(api.render(result).includes('Sarvatobhadra Chakra Vedha'));
assert.strictEqual(api.sbcAt(natal,ref,provider,[]).status,'unavailable','SBC must remain unavailable without natal Lagna and complete natal planets');
assert.strictEqual(result.dasha[0].natalTara.name,'Vipat');assert.strictEqual(result.events[0].promise,true);assert(api.render(result).includes('Agent75'));
assert.strictEqual(api.build(natal,{reference:ref,end:ref+731*86400000,offset:0,provider}).status,'range-limit');
assert.strictEqual(api.build(natal,{reference:ref,end,provider:null}).status,'unavailable');
console.log('Agent75 Nakshatra transit timing tests passed.');
