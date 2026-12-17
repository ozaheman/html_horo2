/* Agent 16: source-bounded name analysis and bracketed transit timing.
 * Names: screenshot orientation + Ayurastro illustrated guide pp.3–4.
 * Timing: sampled transition brackets; not guaranteed continuous coverage.
 */
(function(root){
'use strict';
const E=root.SARVATOBHADRA_ENGINE;
if(!E)throw Error('SBC core must load first');
const SWARA={
 a:'0:0',ā:'0:8',i:'8:8',ī:'8:0',u:'1:1',ū:'1:7',ṛ:'7:7',ṝ:'7:1',ḷ:'2:2',ḹ:'2:6',e:'6:6',ai:'6:2',o:'3:3',au:'3:5','aṃ':'5:5','aḥ':'5:3'
};
const AKSHARA={
 a:'1:2',v:'1:3',b:'1:3',k:'1:4',gh:'1:4',ṅ:'1:4',ch:'1:4',h:'1:5','ḍ':'1:6',
 m:'2:7','ṭ':'3:7',p:'4:7',ṣ:'4:7',ṇ:'4:7','ṭh':'4:7',r:'5:7',t:'6:7',
 n:'7:6',y:'7:5',bh:'7:4',dh:'7:4',ph:'7:4','ḍh':'7:4',j:'7:3',kh:'7:2',
 g:'6:1',s:'5:1',ś:'5:1',d:'4:1',th:'4:1',jh:'4:1',ñ:'4:1',c:'3:1',l:'2:1'
};
const DVV={अ:'a',आ:'ā',इ:'i',ई:'ī',उ:'u',ऊ:'ū',ऋ:'ṛ',ॠ:'ṝ',ऌ:'ḷ',ॡ:'ḹ',ए:'e',ऐ:'ai',ओ:'o',औ:'au'};
const DVM={'ा':'ā','ि':'i','ी':'ī','ु':'u','ू':'ū','ृ':'ṛ','ॄ':'ṝ','ॢ':'ḷ','ॣ':'ḹ','े':'e','ै':'ai','ो':'o','ौ':'au'};
const DVC={क:'k',ख:'kh',ग:'g',घ:'gh',ङ:'ṅ',च:'c',छ:'ch',ज:'j',झ:'jh',ञ:'ñ',ट:'ṭ',ठ:'ṭh',ड:'ḍ',ढ:'ḍh',ण:'ṇ',त:'t',थ:'th',द:'d',ध:'dh',न:'n',प:'p',फ:'ph',ब:'b',भ:'bh',म:'m',य:'y',र:'r',ल:'l',व:'v',श:'ś',ष:'ṣ',स:'s',ह:'h'};
const aliasesV={a:['a','ā'],i:['i','ī'],u:['u','ū'],aa:['ā'],ee:['ī'],ii:['ī'],oo:['ū'],uu:['ū'],ai:['ai'],au:['au']};
const aliasesC={t:['t','ṭ'],th:['th','ṭh'],d:['d','ḍ'],dh:['dh','ḍh'],n:['n','ṇ','ṅ','ñ'],sh:['ś','ṣ'],ch:['c','ch'],w:['v'],f:['ph'],q:['k']};
const cell=id=>E.cells.find(c=>c.id===id);
const vowels=Object.keys(SWARA).sort((a,b)=>b.length-a.length);
const cons=[...new Set([...Object.keys(AKSHARA).filter(k=>k!=='a'),...Object.keys(aliasesC)])].sort((a,b)=>b.length-a.length);
const tokensV=[...new Set([...vowels,...Object.keys(aliasesV)])].sort((a,b)=>b.length-a.length);
function candidates(tokens,map){
 const out=new Map();for(const symbol of tokens){const id=map[symbol];if(!id)continue;const c=cell(id);if(!c)continue;const item=out.get(id)||{cell:id,label:c.label,sounds:[]};item.sounds.push(symbol);out.set(id,item);}
 return [...out.values()];
}
function nameAnchors(raw,scheme='auto'){
 const name=String(raw??'').normalize('NFC').trim(),word=name.split(/\s+/u)[0]||'';
 let v=[],a=[],source='unknown',notes=[];
 if(!word)return {source,swara:[],akshara:[],notes:['Enter the first spoken name.']};
 if(/^[\u0900-\u097f]/u.test(word)){
  source='Devanagari';
  const chars=[...word],first=chars[0];
  if(DVV[first]){
   const symbol=DVV[first]==='a'&&chars[1]==='ं'?'aṃ':DVV[first]==='a'&&chars[1]==='ः'?'aḥ':DVV[first];
   v=[symbol];if(symbol==='a')a=['a'];else notes.push('Vowel-initial name: no supported leading name-letter cell; choose manually.');
  }else if(DVC[first]){
   if(chars[1]==='़'){notes.push('Nukta consonant requires pronunciation confirmation.');}
   else{
    a=[DVC[first]];
    let i=1;
    // A virama-led consonant cluster retains the first consonant but its vowel is on the final cluster member.
    while(chars[i]==='्'){
     i++;if(chars[i]==='‍'||chars[i]==='‌')i++;
     if(!DVC[chars[i]]){notes.push('Unresolved conjunct; select its vowel manually.');break;}i++;
    }
    if(!notes.some(x=>x.startsWith('Unresolved'))){
     const vowel=DVM[chars[i]]||'a',next=DVM[chars[i]]?chars[i+1]:chars[i];v=[vowel==='a'&&next==='ं'?'aṃ':vowel==='a'&&next==='ः'?'aḥ':vowel];
    }
   }
  }else notes.push('Unsupported first Devanagari character.');
 }else if(/^[a-zāīūṛṝḷḹṅñṭḍṇśṣṃḥ]/iu.test(word)){
  const w=word.toLowerCase(),explicit=scheme==='iast'||/[āīūṛṝḷḹṅñṭḍṇśṣṃḥ]/u.test(w);
  source=explicit?'IAST transcription':'Plain Latin pronunciation candidates';
  const vt=explicit?vowels:tokensV, ct=explicit?Object.keys(AKSHARA).filter(k=>k!=='a').sort((a,b)=>b.length-a.length):cons;
  const initialV=vt.find(t=>w.startsWith(t));
  if(initialV){
   v=explicit?[initialV]:aliasesV[initialV]||[initialV];if(initialV==='a')a=['a'];else notes.push('Vowel-initial name: verify the name-letter manually.');
  }else{
   const initialC=ct.find(c=>w.startsWith(c));
   if(initialC){
    a=explicit?[initialC]:aliasesC[initialC]||[initialC];
    let rest=w.slice(initialC.length);
    // Parse a consonant cluster without silently treating an unrecognized prefix as a vowel.
    while(rest&&!vt.some(t=>rest.startsWith(t))){const c=ct.find(x=>rest.startsWith(x));if(!c){rest='';break;}rest=rest.slice(c.length);}
    const firstV=vt.find(t=>rest.startsWith(t));if(firstV)v=explicit?[firstV]:aliasesV[firstV]||[firstV];
   }else notes.push('Unsupported initial sound. Choose manually.');
  }
  if(!explicit)notes.push('Latin spelling is pronunciation-dependent. Multiple candidates require a manual choice.');
 }else notes.push('Unsupported script. Enter Devanagari or IAST, or select grid cells manually.');
 const swara=candidates(v,SWARA),akshara=candidates(a,AKSHARA);
 if(!swara.length)notes.push('No unambiguous supported vowel candidate.');
 if(!akshara.length)notes.push('No supported leading name-letter candidate.');
 return {source,swara,akshara,notes};
}
// Stable evidence state, including direction and Dasha/nature/compound changes.
// Each owner retains their own state, even for identical names or target labels.
function eventKey(e){return JSON.stringify([e.owner||'native',e.id,e.dasha||'',e.nature||'',e.compound||'']);}
function stateOf(rows){if(!Array.isArray(rows))throw Error('Sample evidence missing');const state=new Map();for(const e of rows){if(!e?.id)throw Error('Invalid evidence key');state.set(eventKey(e),e);}return state;}
async function scanRefined({start,end,stepMs=3600000,toleranceMs=60000,evaluate,cancel=()=>false,onProgress=()=>{},maxSamples=60000,sampleTimes=null}={}){
 if(!Number.isFinite(start)||!Number.isFinite(end)||end<start||!Number.isFinite(stepMs)||stepMs<900000||stepMs>21600000||!Number.isFinite(toleranceMs)||toleranceMs<1000||toleranceMs>stepMs||end-start>31*86400000||typeof evaluate!=='function')throw Error('Invalid refined scan range or resolution.');
 const cache=new Map(),open=new Map(),intervals=[];
 let count=0,coarseCount=0;
 async function get(t){
  if(cancel())throw Error('Timeline scan cancelled.');
  if(cache.has(t))return cache.get(t);
  if(++count>maxSamples)throw Error('Timeline sample safety limit reached. Reduce date range or use coarser resolution.');
  const state=stateOf(await evaluate(t));cache.set(t,state);
  if(count%24===0){onProgress({samples:count,coarse:coarseCount,at:t});await new Promise(r=>setTimeout(r,0));if(cancel())throw Error('Timeline scan cancelled.');}
  return state;
 }
 async function bracket(k,lo,hi,oldPresent){
  // Preserve an observed state difference; this is a bracket, not guaranteed
  // first crossing if multiple crossings occurred inside one sampled step.
  while(hi-lo>toleranceMs){const mid=Math.floor((hi+lo)/2);if((await get(mid)).has(k)===oldPresent)lo=mid;else hi=mid;}
  return {lo,hi};
 }
 function windowFor(k,e,first,ingress=null){return {key:k,owner:e.owner||'native',planet:e.planet,mechanism:e.mechanism,target:e.target,dasha:e.dasha,nature:e.nature,compound:e.compound||null,firstObserved:first,lastObserved:first,ingress,egress:null,leftClipped:ingress===null,rightClipped:false};}
 let prevT=start,prev=await get(start);coarseCount++;
 if(sampleTimes!==null&&!Array.isArray(sampleTimes))throw Error('Invalid boundary evaluation schedule.');
 const schedule=sampleTimes===null?null:[...new Set([start,...sampleTimes,end])].sort((a,b)=>a-b);
 if(schedule&&(!Array.isArray(sampleTimes)||schedule.some(t=>!Number.isSafeInteger(t)||t<start||t>end)||schedule.length>maxSamples))throw Error('Invalid boundary evaluation schedule.');
 let cursor=1;
 for(const [k,e] of prev)open.set(k,windowFor(k,e,start));
 while(prevT<end){
  const at=schedule?schedule[cursor++]:Math.min(end,prevT+stepMs),next=await get(at);coarseCount++;
  for(const [k,w] of open){
   if(next.has(k)){w.lastObserved=at;continue;}
   w.egress=await bracket(k,prevT,at,true);w.lastObserved=w.egress.lo;intervals.push(w);open.delete(k);
  }
  for(const [k,e] of next)if(!open.has(k)){
   const ingress=await bracket(k,prevT,at,false),w=windowFor(k,e,ingress.hi,ingress);w.lastObserved=at;open.set(k,w);
  }
  prevT=at;prev=next;cache.clear();
 }
 for(const w of open.values()){w.rightClipped=true;intervals.push(w);}
 return {intervals:intervals.sort((a,b)=>a.firstObserved-b.firstObserved||a.owner.localeCompare(b.owner)||String(a.planet).localeCompare(String(b.planet))),sampleCount:count,coarseCount,toleranceMs,stepMs,start,end,limitations:'Brackets narrow observed state changes; sub-step contacts or multiple crossings can be missed. Clipped contacts have no inferred boundary.'};
}
root.SBC_REFINEMENT=Object.freeze({nameAnchors,scanRefined,eventKey,swaraMap:Object.freeze(SWARA),aksharaMap:Object.freeze(AKSHARA)});
})(typeof window!=='undefined'?window:globalThis);
