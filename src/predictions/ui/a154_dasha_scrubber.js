/* Agent154: nested Vimshottari transit navigation; UTC instants, half-open periods. */
(function(root){'use strict';
const levels=['MD','AD','PD'],names=['Mahadasha','Antardasha','Pratyantardasha'];
function utcBoundary(value,ctx){const d=new Date(value);if(ctx.treeBasis==='utc')return +d;return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate(),d.getHours(),d.getMinutes(),d.getSeconds(),d.getMilliseconds())-ctx.birth.utcOff*3600000;}
function bounds(node,ctx){const start=utcBoundary(node.start,ctx),end=utcBoundary(node.end,ctx);return {start,end,first:Math.ceil(start/1000)*1000,last:Math.floor((end-1)/1000)*1000};}
function path(ctx,at){let list=ctx.tree,out=[];for(let i=0;i<3;i++){const node=list?.find(n=>{const b=bounds(n,ctx);return at>=b.start&&at<b.end;});if(!node)break;out.push(node);list=node.subs;}return out;}
function localDate(ms,offset){return new Date(ms+offset*3600000).toISOString().slice(0,10);}
function mount(host,{ctx,at,onSelect,onRange}){
 if(!host||!Array.isArray(ctx?.tree)||!ctx.tree.length)return;
 if(host._a154){host._a154.sync(ctx,+at);return host._a154;}
 host.innerHTML='<details class="sbc-details" open><summary>Dasha transit navigator · MD → AD → PD</summary><p class="sbc-muted">Choose a period, drag to any time within it, or step by day/hour/minute. The SBC grid and Vedha results refresh at the selected instant.</p><div data-a154-levels></div><div class="sbc-actions"><label>Fine step <select data-a154-step><option value="86400000">1 day</option><option value="3600000">1 hour</option><option value="60000">1 minute</option><option value="1000">1 second</option></select></label><button type="button" class="btn" data-a154-prev>◀ Previous</button><button type="button" class="btn" data-a154-next>Next ▶</button></div><p data-a154-at role="status"></p><label>Muhurta search range <select data-a154-range><option value="2">Pratyantardasha</option><option value="1">Antardasha</option><option value="0">Mahadasha</option></select></label> <button class="btn" type="button" data-a154-use>Set Muhurta finder range</button><p data-a154-note class="sbc-muted"></p></details>';
 const $=k=>host.querySelector('[data-a154-'+k+']'),wrap=$('levels');
 let current=+at,c=ctx,active=[];
 const rows=levels.map((l,i)=>{const row=document.createElement('div');row.style.cssText='display:grid;gap:5px;margin:10px 0;';row.innerHTML='<label>'+names[i]+' ('+l+') <select></select></label><input type="range" min="0" max="0" step="1" aria-label="'+names[i]+' transit time" style="width:100%;accent-color:#3985b8"><small></small>';wrap.append(row);return {select:row.querySelector('select'),slider:row.querySelector('input'),caption:row.querySelector('small')};});
 function fmt(t){return new Date(t).toISOString().replace('T',' ').slice(0,19)+' UTC';}
 function refresh(updateOptions=true){active=path(c,current);let list=c.tree;
  rows.forEach((r,i)=>{const node=active[i],items=list||[];if(updateOptions){r.select.replaceChildren(new Option('Choose '+levels[i],''),...items.map((x,j)=>new Option(x.lord+' · '+fmt(bounds(x,c).start).slice(0,10)+' → '+fmt(bounds(x,c).end).slice(0,10),String(j))));}r.select.value=node?String(items.indexOf(node)):'';r.select.disabled=!items.length;r.slider.disabled=!node;if(node){const b=bounds(node,c);r.slider.max=String(Math.max(0,(b.last-b.first)/1000));r.slider.value=String(Math.max(0,Math.min(+r.slider.max,Math.round((current-b.first)/1000))));r.caption.textContent=fmt(b.first)+' — '+fmt(b.last)+' (last selectable second)';}else{r.slider.max='0';r.caption.textContent='Select a period';}list=node?.subs;});
  $('at').textContent=active.length?active.map((n,i)=>levels[i]+' '+n.lord).join(' / ')+' · '+fmt(current)+' · birth-offset date '+localDate(current,c.birth.utcOff):'Selected instant is outside the available Dasha tree. Choose a Mahadasha.';
  $('prev').disabled=$('next').disabled=!active.length;$('use').disabled=active.length<3;
 }
 function move(t,preview=false){if(!Number.isFinite(t))return;current=t;refresh();onSelect(new Date(t),preview);}
 rows.forEach((r,i)=>{r.select.addEventListener('change',()=>{const list=i?active[i-1]?.subs:c.tree,node=list?.[+r.select.value];if(r.select.value!==''&&node)move(bounds(node,c).first);});r.slider.addEventListener('input',()=>{const n=active[i];if(n)move(bounds(n,c).first+(+r.slider.value)*1000,true);});r.slider.addEventListener('change',()=>onSelect(new Date(current),false));});
 for(const [k,d] of [['prev',-1],['next',1]])$(k).addEventListener('click',()=>{const b=bounds(active[0],c);move(Math.max(b.first,Math.min(b.last,current+d*+ $('step').value)));});
 $('use').addEventListener('click',()=>{const i=+$('range').value,n=active[i];if(!n)return;const b=bounds(n,c);$('note').textContent=onRange(b,levels[i])||'Range sent to Muhurta finder.';});
 const api={sync(next,t){c=next;current=+t;refresh();}};host._a154=api;refresh();return api;
}
root.AGENT154_SCRUBBER=Object.freeze({utcBoundary,bounds,path,localDate,mount});if(typeof module!=='undefined')module.exports=root.AGENT154_SCRUBBER;
})(typeof window!=='undefined'?window:globalThis);
