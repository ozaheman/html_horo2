/* Agent74 Nakshatra analysis regression tests */
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const window={}; const context={window,console}; vm.createContext(context);
vm.runInContext(fs.readFileSync('src/predictions/nakshatra/nakshatra_personality_data.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/predictions/nakshatra/nakshatra_step2step_ext.js','utf8'),context);
const api=window.NAKSHATRA_STEP2STEP_EXT;
assert(api,'Agent74 API must load');
const cases=[
 [0,'Ashwini',1],[3.333334,'Ashwini',2],[13.333333,'Ashwini',4],[13.333334,'Bharani',1],
 [40,'Rohini',1],[120,'Magha',1],[359.999,'Revati',4]
];
for(const [lon,name,pada] of cases){
 const got=api.starAt(lon);
 assert.strictEqual(got.name,name,`star at ${lon}`);
 assert.strictEqual(got.pada,pada,`pada at ${lon}`);
 const html=api.render({planets:{Moon:{sid:lon}}});
 assert(html.includes('Agent74')&&html.includes('Nine-fold Navtara Chakra'));
 assert(html.includes('Step 7'));
}
const ash=api.taraGroups(0);
assert.deepStrictEqual(Array.from(ash[1].stars),['Bharani','Purva Phalguni','Purva Ashadha']);
assert.deepStrictEqual(Array.from(ash[8].stars),['Ashlesha','Jyeshtha','Revati']);
assert.strictEqual(api.allyFor(0,2).planet,'Venus');
assert.strictEqual(api.allyFor(0,9).planet,'Mercury');
assert(api.render({planets:{Moon:{sid:0}}}).includes('Om Ashwini Kumaraya Namah'));
assert(api.render({planets:{}}).includes('Sidereal Moon longitude is unavailable'));
console.log('Agent74 Nakshatra analysis tests passed.');
