'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const dir=path.join(__dirname,'..'),src=fs.readFileSync(path.join(dir,'src/predictions/db/knowledge_loader.js'),'utf8');
const requested=[],failOnce=new Set(['./src/predictions/db/Saral_jyotish_db.js']);
const c={console};c.window=c;c.globalThis=c;
c.document={createElement(){return {remove(){}};},head:{appendChild(el){requested.push(el.src);setTimeout(()=>{
 if(failOnce.delete(el.src)){el.onerror();return;}
 try{vm.runInContext(fs.readFileSync(path.join(dir,el.src),'utf8'),c);el.onload();}catch(e){el.onerror();}
},0);}}};vm.createContext(c);vm.runInContext(src,c);
(async()=>{
 const K=c.KNOWLEDGE_LOADER;
 assert.equal((await K.ensureForMode('sbc')).length,0);assert.equal((await K.ensureForMode('kp')).length,0);assert.equal(requested.length,0);
 let a=K.ensure('tathastu'),b=K.ensure('tathastu');assert.strictEqual(a,b);
 const data=await a;assert.ok(Array.isArray(data)&&data.length>0);assert.strictEqual(data,await b);
 assert.equal(requested.length,1);assert.strictEqual(await K.ensure('tathastu'),data);assert.equal(requested.length,1);
 await assert.rejects(K.ensure('saral'),/Unable to load/);
 assert.ok(Array.isArray(await K.ensure('saral')));assert.equal(requested.filter(s=>s.endsWith('Saral_jyotish_db.js')).length,2);
 const results=await K.ensureForMode('comprehensive');assert.equal(results.length,9);assert.ok(results.every(x=>Array.isArray(x)&&x.length>0));
 assert.ok(!requested.some(s=>s.includes('Tusharr_roy___Videos')));
 assert.ok((await K.ensure('videos')).length>0);await assert.rejects(K.ensure('invalid'),/Unknown/);
 const markup=fs.readFileSync(path.join(dir,'index.html'),'utf8'),main=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8'),pred=fs.readFileSync(path.join(dir,'src/predictions/ui/predictions_ui.js'),'utf8');
 for(const src of Object.values(K.paths)){assert.ok(fs.existsSync(path.join(dir,src)));assert.ok(!markup.includes('src="'+src+'"'));}
 assert.ok(markup.includes('src="./src/predictions/db/knowledge_loader.js"'));assert.ok(pred.includes('await window.KNOWLEDGE_LOADER.ensureForMode(mode)'));
 assert.ok(!main.includes('requestAnimationFrame(tick)'));assert.ok(main.includes('refreshPanchangMiniCharts();'));assert.ok(main.includes('lastRenderedYogaKey = yogaKey'));
 assert.ok(main.includes('if (cache.entries.size > 4096)'));assert.ok(main.includes('if (posCache.size > 8192)'));
 console.log('AGENT 20 LOADER PASS: on-demand scripts, deduplicated loading, retry on failure, actual ten offline datasets, mode mapping and preserved static render path.');
})().catch(e=>{console.error(e);process.exitCode=1;});
