/* Agent 19 — HIT panel, exact instant and hourly day. No background Worker required. */
(function(root){
'use strict';
const E=root.HitAstrologyEngine;
const localInput=(at,off)=>new Date(at+off*3600000).toISOString().slice(0,16);
function parseInstant(value,offset){
 if(typeof offset!=='number'||!Number.isFinite(offset)||Math.abs(offset)>14||!Number.isInteger(offset*60)||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value))throw Error('Enter a valid civil date/time and fixed UTC offset.');
 const wall=Date.parse(value+':00Z');
 if(!Number.isFinite(wall)||new Date(wall).toISOString().slice(0,16)!==value)throw Error('Invalid calendar date/time.');
 return wall-offset*3600000;
}
function mount({getContext,getTransit,getDasha,getKey,getChartDate,doc=root.document}){
 const $=id=>doc.getElementById(id),panel=$('hitPanel'),result=$('hitContent'),status=$('hitStatus'),btn=$('btnGenerateHitReport'),cancel=$('hitCancel'),exportBtn=$('hitExport'),time=$('hitDateTime'),offset=$('hitUtcOffset'),mode=$('hitMode');
 if(!panel||!result||!status||!btn||!cancel||!time||!offset||!exportBtn||!mode)return null;
 let token=0,report=null,renderedKey=null,isOpen=false;
 function clear(message='Settings changed — generate prediction.'){
  token++;report=null;renderedKey=null;result.replaceChildren();status.textContent=message;btn.disabled=false;cancel.disabled=true;exportBtn.disabled=true;
 }
 function offsetValue(){if(!offset.value.trim())throw Error('Enter a UTC offset.');return Number(offset.value);}
 function setTime(at){time.value=localInput(+at,offsetValue());}
 function open(){
  isOpen=true;panel.style.transform='translateX(0)';offset.value=String(-new Date().getTimezoneOffset()/60);mode.value='snapshot';setTime(getChartDate());return generate();
 }
 function close(){isOpen=false;clear('Panel closed.');panel.style.transform='translateX(100%)';}
 async function generate(){
  clear('Calculating HIT prediction…');const seq=token;
  let key;
  const current=()=>seq===token&&isOpen&&(!key||getKey()===key);
  btn.disabled=true;cancel.disabled=false;
  try{
   const off=offsetValue(),at=parseInstant(time.value,off),selectedMode=mode.value;
   if(!['snapshot','daily'].includes(selectedMode))throw Error('Choose a prediction mode.');
   const ctx=getContext();key=getKey();renderedKey=key;
   const snapshot=t=>E.analyze(ctx.natal,ctx.asc,getTransit(new Date(t),ctx),new Date(t),{...ctx.meta,dasha:getDasha(new Date(t),ctx)});
   const selected=snapshot(at),samples=[];
   if(selectedMode==='daily'){
    const start=parseInstant(time.value.slice(0,10)+'T00:00',off);
    for(let i=0;i<24;i++){
     if(!current())return;
     samples.push(snapshot(start+i*3600000));
     if(i%4===3){status.textContent='Calculated '+(i+1)+' / 24 hourly observations…';await new Promise(r=>setTimeout(r,0));}
    }
   }
   if(!current())return;
   report={version:'agent19',mode:selectedMode,offsetHours:off,selected,samples};
   result.innerHTML=(samples.length?E.renderSeries(samples,off):'')+E.render(selected);
   status.textContent=(selected.complete?'Calculation complete':'Incomplete calculation')+' · '+(samples.length?'24 hourly samples + selected instant':'Selected instant')+' · UTC '+(off>=0?'+':'')+off+'.';
   exportBtn.disabled=false;
  }catch(err){if(current()){result.replaceChildren();status.textContent='HIT prediction unavailable: '+(err?.message||String(err));}}finally{if(seq===token){btn.disabled=false;cancel.disabled=true;if(key&&getKey()!==key)clear('Birth profile or calculation settings changed — generate prediction.');}}
 }
 btn.addEventListener('click',generate);cancel.addEventListener('click',()=>clear('Calculation cancelled.'));
 [time,offset,mode].forEach(el=>el.addEventListener('change',()=>clear()));
 $('hitNow').addEventListener('click',()=>{try{setTime(new Date());generate();}catch(e){clear(e.message);}});
 $('hitChartDate').addEventListener('click',()=>{try{setTime(getChartDate());generate();}catch(e){clear(e.message);}});
 $('btnHitAstrology').addEventListener('click',open);$('closeHit').addEventListener('click',close);
 exportBtn.addEventListener('click',()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'})),a=doc.createElement('a');a.href=url;a.download='hit-prediction-'+time.value.slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
 return {open,close,generate,invalidateIfChanged(){if(isOpen&&renderedKey&&getKey()!==renderedKey)clear('Birth profile or calculation settings changed — generate prediction.');},getReport:()=>report};
}
root.HIT_PANEL_UI=Object.freeze({mount,parseInstant,localInput});
if(typeof module!=='undefined'&&module.exports)module.exports=root.HIT_PANEL_UI;
})(typeof window!=='undefined'?window:globalThis);
