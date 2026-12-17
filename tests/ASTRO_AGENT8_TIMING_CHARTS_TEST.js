const assert=require('assert');
const fs=require('fs');
const vm=require('vm');
const path=require('path');
const root=path.resolve(__dirname,'..');
const ctx={console,Date,Math,Number,Object,Array,String,Map,Set};ctx.window=ctx;ctx.globalThis=ctx;
vm.createContext(ctx);
for(const f of ['src/core/kalachakra_engine.js','src/core/sarvatobhadra_reference.js']) vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
let k=ctx.KALACHAKRA_ENGINE.calculate(0); // Ashwini pada 1
assert.equal(k.status,'partial');assert.equal(k.nakshatra,'Ashwini');assert.equal(k.nakshatraPada,1);assert.equal(k.dehaSign,'Aries');assert.equal(k.jivaSign,'Sagittarius');assert.deepEqual(Array.from(k.lordSequence,x=>x.referenceSign),['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius']);
k=ctx.KALACHAKRA_ENGINE.calculate(360/27*(3+0.875)); // Rohini pada 4 (index 3)
assert.equal(k.status,'partial');assert.equal(k.nakshatra,'Rohini');assert.equal(k.nakshatraPada,4);assert.equal(k.dehaSign,'Scorpio');assert.equal(k.jivaSign,'Pisces');
assert.equal(ctx.KALACHAKRA_ENGINE.calculate(null).status,'unavailable');
assert.equal(ctx.KALACHAKRA_ENGINE.calculate(360/27*2.2).status,'not_evaluated'); // Krittika deliberately not guessed
k=ctx.KALACHAKRA_ENGINE.calculate(360/27*(4+0.1)); // Mrigashira pada 1
assert.equal(k.status,'partial');assert.equal(k.nakshatra,'Mrigashira');assert.equal(k.dehaSign,'Cancer');assert.equal(k.jivaSign,'Pisces');
assert.equal(ctx.KALACHAKRA_ENGINE.calculate(360/27*8.2).status,'not_evaluated'); // Ashlesha deliberately not guessed
let s=ctx.SARVATOBHADRA_REFERENCE.build(0);
assert.equal(s.status,'calculated');assert.equal(s.points.length,9);assert.equal(s.points[0].nakshatra,'Ashwini');assert.equal(s.points[1].nakshatra,'Magha');assert.equal(s.points[2].nakshatra,'Mula');assert.equal(s.vedhaStatus,'not_evaluated');
assert.equal(ctx.SARVATOBHADRA_REFERENCE.build(28).status,'unavailable');
// Load Sahams with minimal host constants and verify the corrected sign-arc rule via its public calculator.
ctx.ASTRO_CONSTANTS={SIGNS:['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'],SIGN_LORDS:['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter']};
ctx.jd=()=>0;ctx.moonLon=()=>0;ctx.sunLon=()=>0;
vm.runInContext(fs.readFileSync(path.join(root,'src/predictions/timing/sahams.js'),'utf8'),ctx,{filename:'sahams.js'});
const planets={Sun:0,Moon:30,Mars:60,Mercury:90,Jupiter:120,Venus:150,Saturn:210};
const day=ctx.CALCULATE_SAHAMS(planets,180,true,{});
assert.equal(day[0].degree,240);assert(day[0].formula.includes('+ 30°'));
const night=ctx.CALCULATE_SAHAMS(planets,180,false,{});
assert.equal(night[0].degree,150);assert(!night[0].formula.includes('+ 30°'));assert(!night[0].formula.includes('- 30°'));
console.log('Agent 8 timing/chakra tests passed.');
