/* Agent85 — actual legal-stage records. No legal outcome prediction, inference or risk score. */
(function(root){'use strict';
const E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STAGES=[
 ['arrest','Custody','Arrest recorded','neutral'],
 ['remand_order','Custody','Remand / detention order','neutral'],
 ['custody_entry','Custody','Actual jail / prison entry','bad'],
 ['sentencing','Custody','Sentence recorded','neutral'],
 ['bail_application','Bail','Bail application filed','neutral'],
 ['bail_hearing','Bail','Bail hearing held','neutral'],
 ['bail_adjourned','Bail','Bail hearing adjourned','neutral'],
 ['bail_withdrawn','Bail','Bail application withdrawn','neutral'],
 ['bail_granted','Bail','Bail granted (order)','good'],
 ['bail_refused','Bail','Bail refused / denied','bad'],
 ['bail_conditions','Bail','Bail conditions recorded','neutral'],
 ['bail_revoked','Bail','Bail revoked (order)','bad'],
 ['release_order','Release','Release order issued','neutral'],
 ['bail_release','Release','Actual release on bail','good'],
 ['custody_release','Release','Actual jail / prison release','good'],
 ['parole_release','Release','Actual release on parole','good'],
 ['sentence_completion','Release','Sentence completion recorded','neutral'],
 ['acquittal','Court','Acquittal recorded','good'],
 ['court_win','Court','Favourable court outcome','good'],
 ['court_loss','Court','Unfavourable court outcome','bad'],
 ['court_mixed','Court','Mixed court outcome','neutral'],
 ['appeal_outcome','Court','Appeal decision recorded','neutral']
].map(([id,group,label,tone])=>Object.freeze({id,group,label,tone}));
const byId=new Map(STAGES.map(s=>[s.id,s])),physical=new Set(['custody_entry','bail_release','custody_release','parole_release']),bail=new Set(['bail_granted','bail_refused','bail_revoked']),data=new WeakMap();
const EXAMPLES=[
 ['Sam Bankman-Fried','2022-12-22','bail_granted','Bail order','https://www.cbsnews.com/news/sam-bankman-fried-bail-250-million/'],
 ['Sam Bankman-Fried','2022-12-22','bail_release','Reported release from custody','https://www.cbsnews.com/news/sam-bankman-fried-bail-250-million/'],
 ['Sam Bankman-Fried','2023-08-11','bail_revoked','Bail revoked','https://apnews.com/article/5d85e43225c4da2b1abdf65b153bb760'],
 ['Sam Bankman-Fried','2023-08-11','custody_entry','Reported jail entry','https://apnews.com/article/5d85e43225c4da2b1abdf65b153bb760'],
 ['Elizabeth Holmes','2023-05-16','bail_refused','Appeal bail denied by Ninth Circuit','https://cdn.ca9.uscourts.gov/datastore/uploads/cases-of-interest/2023/05/17/22-10312-52-Order-Denying-Bail-Pending-Appeal.pdf'],
 ['Elizabeth Holmes','2023-05-30','custody_entry','Reported prison entry','https://abc17news.com/news/ap-national-news/2023/05/30/elizabeth-holmes-enters-texas-prison-to-begin-11-year-sentence-for-notorious-blood-testing-hoax/'],
 ['Nelson Mandela','1990-02-11','custody_release','Recorded prison release','https://www.nelsonmandela.org/news/entry/nelson-mandelas-release-from-prison-36-years-on']
].map(([person,date,stage,description,url])=>({person,date,stage,description,url}));
const day=86400000,validDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
const offsetValid=s=>/^[+-](?:0\d|1[0-4]):[0-5]\d$/.test(s)&&!(s.slice(1,3)==='14'&&s.slice(4)!=='00');
const nowDate=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
function normalize(x,today=nowDate()){
 if(!x||typeof x!=='object')throw Error('Record must be an object.');
 const r={case:String(x.case??'').trim(),stage:String(x.stage??''),date:String(x.date??''),offset:String(x.offset??''),source:String(x.source??'').trim(),detail:String(x.detail??'').trim()};
 if(!r.case||r.case.length>100)throw Error('Enter a case alias (1–100 characters).');
 if(!byId.has(r.stage))throw Error('Select a known event stage.');
 if(!validDate(r.date)||r.date>today)throw Error('Enter an actual date, not a future or invalid date.');
 if(!offsetValid(r.offset))throw Error('Use UTC offset such as +04:00 or -05:00.');
 if(!r.source||r.source.length>500||r.detail.length>1000)throw Error('A source or record reference is required (maximum 500 characters; notes maximum 1,000).');
 return r;
}
const key=r=>JSON.stringify([r.case,r.stage,r.date,r.offset,r.source,r.detail]);
const records=r=>{if(!data.has(r))data.set(r,[]);return data.get(r)};
function add(report,x){const r=normalize(x),a=records(report);if(a.some(y=>key(y)===key(r)))return false;a.push(r);return true;}
function exportData(report){return {format:'agent85-legal-records-v1',profile:report.name,birth:report.birthLabel??'',records:records(report).map(r=>({...r}))};}
function importData(report,x){
 if(x?.format!=='agent85-legal-records-v1'||x.profile!==report.name||x.birth!==(report.birthLabel??''))throw Error('This file does not match the selected profile.');
 if(!Array.isArray(x.records)||x.records.length>1000)throw Error('Invalid or too many records.');
 const list=x.records.map(r=>normalize(r));let n=0;for(const r of list)if(add(report,r))n++;return n;
}
function summarize(a){
 const latest=(set)=>{const r=a.filter(x=>set.has(x.stage));if(!r.length)return [];const date=r.map(x=>x.date).sort().at(-1);return r.filter(x=>x.date===date)};
 return {physical:latest(physical),bail:latest(bail)};
}
const table=(heads,rows)=>'<div class="a68scroll"><table class="a68table"><thead><tr>'+heads.map(x=>'<th>'+E(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
function badge(id){const s=byId.get(id);return '<span class="a85badge a85'+s.tone+'">'+E(s.label)+'</span>'}
function summaryHTML(a){if(!a.length)return '<p class="a68-note">No documented results entered for this profile. Add an actual dated record below.</p>';
 const cases=[...new Set(a.map(r=>r.case))];return '<div class="a85summary">'+cases.map(c=>{const s=summarize(a.filter(r=>r.case===c)),v=rs=>rs.length?rs.map(r=>badge(r.stage)+' <small>'+E(r.date)+'</small>').join('<br>'):'Not recorded';return '<article><strong>'+E(c)+'</strong><dl><dt>Latest recorded physical custody / release</dt><dd>'+v(s.physical)+'</dd><dt>Latest recorded bail decision</dt><dd>'+v(s.bail)+'</dd></dl></article>'}).join('')+'</div>';}
function context(report,r){const d=report.a82,C=root.AGENT82_EVENT_CASCADE;if(d?.status!=='calculated'||!C)return '<p>Historical chart context unavailable for this profile.</p>';
 const start=Date.parse(r.date+'T00:00:00'+r.offset),end=start+day,w=C.partitions(d.tree,start,end);if(!C.coverage(w,start,end))return '<p>Complete Dasha coverage unavailable for this date.</p>';
 const planets=d.compiled.find(c=>!c.recordOnly)?.planets??{},H=a=>Array.isArray(a)?a.map(x=>'H'+x).join(', ')||'None':'Not available',fmt=t=>new Date(t).toISOString().replace('T',' ').slice(0,16);
 return '<p class="a68-note">Retrospective chart context only: all SD intervals intersecting the recorded local day (UTC below). No legal-outcome rule is evaluated. Exact event time is not known.</p>'+table(['UTC interval','MD / AD / PD / SD'],w.map(x=>[E(fmt(x.start)+' – '+fmt(x.end)),E([x.md,x.ad,x.pd,x.sd].join(' / '))]))+table(['Active planet','Nakshatra lord / houses','Sub lord / houses','Sub-sub lord / houses'],[...new Set(w.flatMap(x=>[x.md,x.ad,x.pd,x.sd]))].map(g=>{const p=planets[g]??{};return [E(g),E((p.nl??'—')+' · '+H(p.nlHouses)),E((p.sl??'—')+' · '+H(p.slHouses)),E((p.ssl??'—')+' · '+H(p.sslHouses))]}));}
function rows(report,interactive=true){const a=records(report);return summaryHTML(a)+(a.length?table(['Case / date','Actual stage','Source / notes',...(interactive?['Actions']:[])],a.map((r,i)=>({r,i})).sort((x,y)=>y.r.date.localeCompare(x.r.date)).map(({r,i})=>[E(r.case)+'<br>'+E(r.date+' '+r.offset),badge(r.stage),E(r.source)+'<br>'+E(r.detail),...(interactive?['<button type="button" data-a85-inspect="'+i+'">Chart context</button> <button type="button" data-a85-delete="'+i+'">Delete</button>']:[])])):'')+'<p class="a68-note">Orders, decisions, and physical custody events are distinct. Same-day events are not sequenced without times. Current legal status is not inferred.</p>'}
const examples=()=>'<details class="a84fold"><summary>Public documented case studies · 7 records</summary>'+table(['Person','Date','Stage','Documented evidence'],EXAMPLES.map(x=>[E(x.person),E(x.date),badge(x.stage),'<a href="'+E(x.url)+'" target="_blank" rel="noopener noreferrer">'+E(x.description)+'</a>']))+'<p>These examples are separate from the selected profile, not forecasts or evidence of astrological accuracy.</p></details>';
const guide=()=>'<details class="a84fold"><summary>Traditional KP source references (not applied as legal predictions)</summary>'+table(['Traditional reference','Primary cusp','House combination'],[['Imprisonment','H12','H3, H8; Saturn/Rahu qualifier'],['Getting bail','H12','H6, H10, H11'],['Release from jail','H12','H2, H4, H11']].map(a=>a.map(E)))+'<p>Existing KP Part 5 reference ledger, rows 388, 392 and 402. Part 8 also lists H12. These are traditional research references only; they cannot establish a legal result or replace qualified legal advice.</p></details>';
function render(report,interactive=true){return '<div data-a85 class="a85legal"><h3>Jail, bail and release · documented outcomes</h3><p class="a68-note">Actual records only. Astrology cannot reliably establish imprisonment, bail, release or a court decision.</p><div data-a85-rows>'+rows(report,interactive)+'</div>'+(interactive?'<form data-a85-form class="a85form"><label>Case alias<input name="case" maxlength="100" required placeholder="Case A"></label><label>Actual event stage<select name="stage">'+[...new Set(STAGES.map(s=>s.group))].map(g=>'<optgroup label="'+E(g)+'">'+STAGES.filter(s=>s.group===g).map(s=>'<option value="'+s.id+'">'+E(s.label)+'</option>').join('')+'</optgroup>').join('')+'</select></label><label>Recorded date<input type="date" name="date" required max="'+nowDate()+'"></label><label>Event UTC offset<input name="offset" value="+04:00" required placeholder="+04:00"></label><label class="a85wide">Source / case document reference<input name="source" maxlength="500" required></label><label class="a85wide">Actual outcome notes<textarea name="detail" maxlength="1000" rows="2"></textarea></label><button type="submit" class="a78primary">Add documented outcome</button></form><div class="a85actions"><button type="button" data-a85-export>Export records (JSON)</button><label>Import matching profile records <input type="file" accept=".json,application/json" data-a85-import></label></div><p data-a85-message role="status"></p><div data-a85-context></div><p class="a68-note">Records stay in this report session. Export to retain them; no automatic browser storage or external transmission. Confirm the event’s historical UTC offset before inspecting Dasha.</p>':'')+examples()+guide()+'</div>';}
function bind(host,report){const el=host.querySelector('[data-a85]');if(!el)return;const q=s=>el.querySelector(s),msg=t=>{q('[data-a85-message]').textContent=t},refresh=()=>{q('[data-a85-rows]').innerHTML=rows(report);q('[data-a85-context]').innerHTML=''};
 q('[data-a85-form]').addEventListener('submit',e=>{e.preventDefault();try{const r=Object.fromEntries(new FormData(e.target));if(add(report,r)){refresh();msg('Documented outcome added.');}else msg('Exact record already exists.');}catch(err){msg(err.message);}});
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.a85Delete!==undefined){const i=+b.dataset.a85Delete;if(records(report)[i]){records(report).splice(i,1);refresh();msg('Record removed.');}}if(b.dataset.a85Inspect!==undefined){const r=records(report)[+b.dataset.a85Inspect];if(r)q('[data-a85-context]').innerHTML='<h4>'+E(r.case+' · '+r.date)+'</h4>'+context(report,r);}if(b.hasAttribute('data-a85-export')){const url=URL.createObjectURL(new Blob([JSON.stringify(exportData(report),null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='legal-outcome-records.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}});
 q('[data-a85-import]').addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f)return;try{if(f.size>2e6)throw Error('File too large.');const n=importData(report,JSON.parse(await f.text()));if(el.isConnected){refresh();msg(n+' record(s) imported; exact duplicates skipped.');}}catch(err){if(el.isConnected)msg(err.message);}finally{e.target.value='';}});
}
const API=Object.freeze({STAGES,EXAMPLES,normalize,records,add,exportData,importData,summarize,context,render,bind});root.AGENT85_LEGAL=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
