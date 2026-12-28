/* Agent95 – frozen component research; never overrides production gates. */
(function(root){'use strict';
const C=()=>root.AGENT82_EVENT_CASCADE,D=()=>root.AGENT95_AUDIT,E=v=>String(v??'Unavailable').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const L=['Natal','MD','AD','PD','SD'],G=['md','ad','pd','sd'],FIELDS=['occupied','owned','direct','starHouses','subHouses','sslHouses','combined'];
const LABEL={occupied:'Occupancy',owned:'Ownership',direct:'Direct occupancy + ownership',starHouses:'NL direct houses',subHouses:'SL combined houses',sslHouses:'SSL combined houses',combined:'Four-source combined'};
const valid=a=>Array.isArray(a)&&a.every(h=>Number.isInteger(h)&&h>=1&&h<=12),U=(...a)=>a.every(valid)?[...new Set(a.flat())].sort((a,b)=>a-b):null,hit=(a,b)=>valid(a)?b.some(h=>a.includes(h)):null,full=(a,b)=>valid(a)?b.every(h=>a.includes(h)):null,and=(...v)=>v.includes(false)?false:v.every(x=>x===true)?true:null, tri=x=>x===true?'Met':x===false?'Not met':'Unavailable',H=a=>valid(a)?a.length?a.map(h=>'H'+h).join(', '):'None':'Unavailable';
const POLICY='Experimental component tests only. No method is promoted into production. A match means a rule condition was selected, not that the life event occurred or will occur. Archived rows are development evidence; newly sourced convenience records are outcome-known, not a blind or prospective test. Adjacent dates are not verified event-free. Legal, medical and financial outcomes remain record-only.';
const METHODS=Object.freeze({
 strict:'A82 full · SD',anchor:'A82 anchor · SD',
 combined_ad:'Full CSL + MD/AD combined contact and entire core (AD)',
 chain_pd:'CSL anchor + MD/AD/PD NL/SL contact and full core (PD)',
 chain_sd:'Same PD chain + SD SL or SSL core contact (SD)',
 ...Object.fromEntries(FIELDS.map(k=>['layer_'+k,'CSL anchor + MD/AD/PD '+LABEL[k]+' core contact'])),
 always:'Always select baseline',never:'Never select baseline'
});
function layer(p,k){if(k==='occupied')return Number.isInteger(p?.occupied)&&p.occupied>=1&&p.occupied<=12?[p.occupied]:null;return valid(p?.[k])?p[k]:null;}
function inspect(chart,e,w,compiled=null){
 if(!chart||!e?.core?.length||e.recordOnly||!w)return null;
 const c=compiled??C().compile(chart,e),f=C().evaluate(c,w,'full'),a=C().evaluate(c,w,'anchor'),p=chart.planets??{},cusp=chart.cusps?.find(q=>q.house===e.cusp),cp=p[cusp?.sub],ps=G.map(k=>p[w[k]]),req=e.core,sig=e.signature;
 const natal={cuspNL:hit(layer(p[cusp?.star],'direct'),[e.cusp]),cslAnchor:hit(layer(cp,'combined'),[e.cusp]),cslFull:full(layer(cp,'combined'),req),cuspSSL:hit(layer(p[cusp?.ssl],'combined'),[e.cusp])};
 const details=[{level:'Natal CSL',lord:cusp?.sub,planet:cp},...G.map((k,i)=>({level:k.toUpperCase(),lord:w[k],planet:ps[i]}))].map(z=>({...z,layers:Object.fromEntries(FIELDS.map(k=>{const houses=layer(z.planet,k);return [k,{houses,contact:hit(houses,req),missing:valid(houses)?req.filter(h=>!houses.includes(h)):null}];}))}));
 const combined=ps.map(x=>layer(x,'combined')),links=ps.map(x=>U(layer(x,'starHouses'),layer(x,'subHouses'))),coreChain=U(...links.slice(0,3));
 const pd=and(natal.cslAnchor,...links.slice(0,3).map(q=>hit(q,req)),full(coreChain,req)),sd=and(pd,hit(U(layer(ps[3],'subHouses'),layer(ps[3],'sslHouses')),req));
 const methods={strict:f.gates[4],anchor:a.gates[4],combined_ad:and(natal.cslFull,hit(combined[0],req),hit(combined[1],req),full(U(...combined.slice(0,2)),req)),chain_pd:pd,chain_sd:sd,...Object.fromEntries(FIELDS.map(k=>['layer_'+k,and(natal.cslAnchor,...ps.slice(0,3).map(q=>hit(layer(q,k),req)))])),always:true,never:false};
 const subchecks={mdCore:hit(links[0],req),adSignature:full(links[1],sig),adSSL:hit(layer(ps[1],'sslHouses'),sig),pdCore:hit(links[2],req),chainCore:full(coreChain,req),sdSL:hit(layer(ps[3],'subHouses'),sig),sdSSL:hit(layer(ps[3],'sslHouses'),sig)};
 return {natal,details,methods,strict:f,anchor:a,subchecks,coreChain};
}
const mark=x=>'<span class="a68badge a68-'+(x===true?'matched':x===false?'unmatched':'undetermined')+'">'+tri(x)+'</span>';
const tab=(head,rows)=>'<div class="a68table"><table><thead><tr>'+head.map(x=>'<th>'+E(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const fmt=(t,r)=>Number.isFinite(t)?new Date(t+r.offset*3600000).toISOString().replace('T',' ').slice(0,23):'Unavailable';
function live(r,route,t){const c=r.a82?.compiled?.find(q=>q.route.id===route&&!q.recordOnly),w=C().active(r.a82?.tree,t);if(!c||!w)return null;const z=inspect(r.a89,c.route,w,c);return z?{...z,c,w,t}:null;}
function details(x,r){if(!x)return '<p>Valid timed activity and active period required.</p>';const e=x.c.route;
 return '<h3>'+E(e.label)+'</h3><p>'+E(fmt(x.t,r)+' · '+[x.w.md,x.w.ad,x.w.pd,x.w.sd].join(' / '))+'</p><p><strong>Core:</strong> '+E(H(e.core))+' · H'+E(e.cusp)+' cusp · signature '+E(H(e.signature))+'</p><p><strong>Existing full pathway:</strong> '+E(x.strict.first?'Stops at '+x.strict.first:'All gates met')+' · existing anchor '+E(x.anchor.first?'stops at '+x.anchor.first:'all gates met')+'.</p>'+
 tab(['Stage','Independent raw gate','Sequential gate'],L.map((l,i)=>[E(l),mark(x.strict.raw[i]),mark(x.strict.gates[i])]))+
 tab(['Natal component','Contact / coverage'],Object.entries(x.natal).map(([k,v])=>[E(k),mark(v)]))+
 '<h4>Exact significator sources</h4>'+tab(['Layer',...x.details.map(z=>z.level+' · '+z.lord)],FIELDS.map(k=>[E(LABEL[k]),...x.details.map(z=>{const q=z.layers[k];return E(H(q.houses))+'<small>Missing '+E(H(q.missing))+'</small>';})]))+
 '<h4>Independent timing conditions</h4>'+tab(['Requirement','Status'],Object.entries(x.subchecks).map(([k,v])=>[E(k),mark(v)]))+
 '<h4>Experimental alternatives (not production results)</h4>'+tab(['Fixed comparison rule','Screen'],Object.entries(x.methods).filter(([k])=>!['always','never'].includes(k)).map(([k,v])=>[E(METHODS[k]),mark(v)]))+'<p>These contacts do not establish an event. Use Event evidence for the existing KP/SBC verdict.</p>';
}
function historical(cohort,route){const d=D();if(!d)return '<p>Audit unavailable.</p>';const s=route==='all'?d[cohort]:d.byRoute?.[cohort]?.[route];if(!s)return '<p>No records for this cohort and event. No ranking.</p>';
 const frac=q=>q.n?q.hit+' / '+q.known+(q.known<q.n?' ('+(q.n-q.known)+' unknown)':''):'—';
 const pct=q=>q.known?(100*q.hit/q.known).toFixed(1)+'%':'—';
 return '<p>'+s.rows+' records · '+s.people+' people · '+s.unavailable+' unavailable rows</p>'+
 '<h4>Why the full rule misses documented events</h4>'+tab(['Gate','Independent met (any sampled instant)','Cumulative met (any sampled instant)'],L.map((l,i)=>[E(l),E(frac(s.raw[i])),E(frac(s.gates[i]))]))+
 tab(['Individual timing requirement','Met on event records'],Object.entries(s.checks).map(([k,q])=>[E(k),E(frac(q))]))+
 '<h4>Alternative screens and baseline</h4>'+tab(['Rule','Documented events selected','Scoped controls selected','Unverified comparison dates selected','Comparison selection rate'],Object.entries(METHODS).map(([k,l])=>{const m=s.methods[k];return [E(l),E(frac(m.event)),E(frac(m.control)),E(frac(m.comparison)),E(pct(m.comparison))];}))+
 '<p>Selection on unverified nearby days measures how broad the screen is; it is not a false-positive rate. No production promotion or probability estimate.</p>';
}
function frame(r){if(r.a89?.status!=='calculated')return '<p>Complete KP chart required.</p>';const routes=r.a82.compiled.filter(c=>!c.recordOnly),d=D();
 return '<div data-a95-root><p>'+E(POLICY)+'</p><div class="a94controls" style="display:flex;flex-wrap:wrap;gap:12px"><label>Activity <select data-a95="route">'+routes.map(c=>'<option value="'+E(c.route.id)+'">'+E(c.route.label)+'</option>').join('')+'</select></label><label>Profile-local date and time <input type="datetime-local" step="0.001" data-a95="time"></label><button data-a95="run" type="button">Inspect</button></div><div data-a95="result"></div><hr><h3>Historical rule refinement</h3><label>Cohort <select data-a95="cohort"><option value="archive">Previously inspected archive</option><option value="newCases">New sourced convenience pilot</option></select></label> <label>Event <select data-a95="auditRoute"></select></label><div data-a95="audit"></div></div>';
}
function bind(host,r){const box=host.querySelector('[data-a95-root]');if(!box)return;const q=k=>box.querySelector('[data-a95="'+k+'"]');q('time').value=new Date(r.reference+r.offset*3600000).toISOString().slice(0,23);
 function update(){let t=q('time').value?Date.parse(q('time').value+'Z')-r.offset*3600000:r.reference;q('result').innerHTML=details(live(r,q('route').value,t),r);}
 function hist(reset){const cohort=q('cohort').value;if(reset){q('auditRoute').innerHTML='<option value="all">All routes (descriptive only)</option>'+Object.keys(D()?.byRoute?.[cohort]??{}).map(k=>'<option value="'+E(k)+'">'+E(k.replace(/_/g,' '))+'</option>').join('');q('auditRoute').value='all';}q('audit').innerHTML=historical(cohort,q('auditRoute').value);}
 q('run').onclick=update;q('route').addEventListener('change',update);q('cohort').addEventListener('change',()=>hist(true));q('auditRoute').addEventListener('change',()=>hist(false));update();hist(true);return {print:()=>q('result').innerHTML+q('audit').innerHTML};
}
function printReport(r){const c=r.a82?.compiled?.find(c=>!c.recordOnly);return '<p>'+E(POLICY)+'</p>'+details(c?live(r,c.route.id,r.reference):null,r)+historical('newCases','all');}
root.AGENT95_REFINEMENT=Object.freeze({POLICY,METHODS,FIELDS,inspect,live,details,historical,frame,bind,printReport});
})(typeof window!=='undefined'?window:globalThis);
