
const fs=require('fs'),vm=require('vm');
const window={}; const ctx={window,console};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('src/predictions/nakshatra/nakshatra_personality_data.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('src/predictions/nakshatra/nakshatra_step2step_ext.js','utf8'),ctx);
for (const sid of [0,13.333333,40,120,359.999]) {
 const out=window.NAKSHATRA_STEP2STEP_EXT.render({planets:{Moon:{sid}}});
 if (!out.includes('Agent74') || !out.includes('Navtara Chakra')) throw new Error('Missing report for '+sid);
 console.log(sid, window.NAKSHATRA_STEP2STEP_EXT.starAt(sid).name, window.NAKSHATRA_STEP2STEP_EXT.starAt(sid).pada, out.length);
}
