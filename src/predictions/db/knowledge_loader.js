/* Agent 20 — local transcript scripts load only for requested prediction methods.
 * No remote requests; duplicate callers share the same promise; failed requests can retry. */
(function(root){
'use strict';
const sources=Object.freeze({
 tushar:['Tushar_roy_db.js','TUSHAR_DB'],
 saral:['Saral_jyotish_db.js','SARAL_JYOTISH_DB'],
 astro:['Astro_pathshala_db.js','ASTRO_PATHSHALA_DB'],
 arun_pandit:['arun_pandit_db.js','ARUN_PANDIT_DB'],
 astrology_made_easy:['ASTROLOGY_MADE_EASY_db.js','ASTROLOGY_MADE_EASY_DB'],
 kaalpurush:['kaalpurush_astrology_db.js','KAALPURUSH_ASTROLOGY_DB'],
 tathastu:['TATHASTU_Anubhav_db.js','TATHASTU_ANUBHAV_DB'],
 professor:['the_professor_db.js','THE_PROFESSOR_DB'],
 vedang:['vedang_jyotis_by_shiv_sharma_db.js','VEDANG_JYOTIS_BY_SHIV_SHARMA_DB'],
 videos:['Tusharr_roy___Videos_db.js','TUSHARR_ROY___VIDEOS_DB']
});
const all=Object.keys(sources).filter(k=>k!=='videos'),pending=new Map();
const paths=Object.freeze(Object.fromEntries(Object.entries(sources).map(([k,v])=>[k,'./src/predictions/db/'+v[0]])));
function ensure(id){
 const src=sources[id];
 if(!src)return Promise.reject(new Error('Unknown knowledge source: '+id));
 if(Array.isArray(root[src[1]]))return Promise.resolve(root[src[1]]);
 if(pending.has(id))return pending.get(id);
 const promise=new Promise((resolve,reject)=>{
  const el=root.document.createElement('script');
  el.src=paths[id];el.async=true;
  el.onload=()=>{if(Array.isArray(root[src[1]]))resolve(root[src[1]]);else{el.remove();reject(new Error('Knowledge source '+id+' did not initialize.'));}};
  el.onerror=()=>{el.remove();reject(new Error('Unable to load local knowledge source '+id+'. Check the project files and retry.'));};
  root.document.head.appendChild(el);
 });
 pending.set(id,promise);
 promise.then(()=>pending.delete(id),()=>pending.delete(id));
 return promise;
}
function requiredForMode(mode){return mode==='comprehensive'?all.slice():all.includes(mode)?[mode]:[];}
async function ensureForMode(mode){return Promise.all(requiredForMode(mode).map(ensure));}
root.KNOWLEDGE_LOADER=Object.freeze({sources,paths,ensure,requiredForMode,ensureForMode});
})(typeof window!=='undefined'?window:globalThis);
