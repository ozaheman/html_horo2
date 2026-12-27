/* Agent79 — a read-only chronological projection of the existing frozen screens.
 * No recalibration, invented probabilities, or legal/medical outcome forecasting. */
(function(root){'use strict';
const F=Number.isFinite,DAY=86400000,HOUR=3600000,OFF=4,MAX_DAYS=366;
const E=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),H=a=>Array.isArray(a)?a.length?a.map(x=>'H'+x).join(', '):'None':'Unavailable',L=a=>Array.isArray(a)?a.join(', ')||'None':'Unavailable',fmt=t=>F(t)?new Date(t+OFF*HOUR).toISOString().slice(0,16).replace('T',' '):'—',utc=t=>F(t)?new Date(t).toISOString():'',overlap=(a,b)=>a.start<b.end&&b.start<a.end;
const byTime=(a,b)=>a.start-b.start||a.end-b.end||a.theme.localeCompare(b.theme);
function evidence(row){
 const broad=row.kp?.broad,strict=row.kp?.strict,independentLegacy=!row.routeDefinition?.legacyContextOnly,ls=independentLegacy&&F(row.legacy?.support)&&row.legacy.support>=60,lc=independentLegacy&&F(row.legacy?.competing)&&row.legacy.competing>=60;
 const rivals=(row.rivalEvents??[]).filter(x=>x.broad===true);
 const signal=broad===null||broad===undefined?'unavailable':strict===true?'strict':broad===true?'broad':ls?'context':lc?'competing':'none';
 return {signal,legacySupport:!!ls,legacyCompeting:!!lc,rivals,ambiguous:rivals.length>0&&broad===true};
}
const label={strict:'Strict KP screen',broad:'Broad KP only',context:'Legacy context only',competing:'Competing context only',none:'No matched screen',unavailable:'Incomplete',joint:'Both broad KP',jointStrict:'Both strict KP'};
const color={strict:'matched',broad:'mixed',context:'neutral',competing:'challenging',none:'neutral',unavailable:'undetermined',joint:'mixed',jointStrict:'matched'};
const badge=(s,t)=>'<span class="a68badge a68-'+(color[s]??'neutral')+'">'+E(t??label[s]??s)+'</span>';
const present=x=>x===true?'Met':x===false?'Not met':'Unavailable';
function histories(archive,id){const x=archive?.combined?.byRoute?.[id]?.methods?.broad;return x?{positive:x.positive,hit:x.hit,negative:x.negative,fp:x.fp,people:x.people}:null;}
function birthSamples(ctx){
 const A=root.AGENT58_CALIBRATION,B=root.AGENT60_EVENT_SPECIFIC;
 if(!A||!B)return [];
 return B.OFF.map(m=>A.sample(ctx,m));
}
// career-entry already in Agent77/A60 but not in the Agent61 route catalogue.
function entryRows(samples,win,archive,owner){
 const A=root.AGENT60_EVENT_SPECIFIC,e=A.CATALOG.career_entry,base=samples.find(x=>x.minutes===0);
 if(!e||!base?.chart)return [];
 return base.intervals.filter(w=>overlap(w,win)).map(w=>{
 const z={start:Math.max(w.start,win.start),end:Math.min(w.end,win.end)},k=A.evaluate(base.chart,[w],e,z,{details:true}),varn=A.OFF.map(m=>{const s=samples.find(v=>v.minutes===m);return A.evaluate(s?.chart,s?.intervals,e,z)}),known=varn.filter(x=>x.broad!=null).length,broad=varn.filter(x=>x.broad===true).length,strict=varn.filter(x=>x.strict===true).length;
 return {id:e.id,theme:'Professional entry / career debut',group:'Career',resultant:'Professional entry or new work responsibilities as a symbolic theme; not a confirmed job offer.',routeDefinition:{cusp:e.cusp,core:e.core,signature:e.signature,divisional:e.vargas,legacyContextOnly:true,observed:'Actual career commencement date'},owner,...z,md:w.md,ad:w.ad,pd:w.pd,tone:A61().resultTone(k,{}),kp:{broad:k.broad,strict:k.strict,score:k.score,details:k.detail[0]??null},legacy:{support:null,competing:null,coverage:null},clock:{known,of:varn.length,broad,strict,stable:known===varn.length&&broad===varn.length},historical:histories(archive,e.id),rivalEvents:[]};
 });
}
const A61=()=>root.AGENT61_LIFE_EVENT_TIMELINE;
// Fixed broad topic links. Overlap is context, never a stage-specific vote.
function broadIds(r){
 switch(r.group){
 case 'Career':return [6,11];
 case 'Business': case 'Enterprise':return [8,11,12];
 case 'Property': case 'Household':return r.id==='relocation'||r.id==='permanent_relocation'?[4,13]:[4];
 case 'Travel':return r.id==='short_travel'?[3]:[10,13];
 case 'Family':return r.id==='children'||r.id==='child_education_milestone'?[5]:[7];
 case 'Education': case 'Development': return r.id==='initiation'?[10,13]:[5,10,'edu_higher'];
 case 'Spiritual':return [10,13];
 default:return [];
 }
}
function sampleContext(row,snap,profile,annual,unified,bnn){
 const e=row.routeDefinition,core=e.core??[],at=snap?.at??null,V=root.AGENT65_VARGA_TRANSITS;
 const check=snap&&V?V.evaluate(profile,snap,{core,vargas:e.divisional},row.ad):null;
 const v=check?.vargas?.map(x=>({d:x.d,slow:x.rows.filter(z=>z.supported).map(z=>({g:z.g,h:z.h})),fast:x.fast,double:x.double}))??null;
 const places=annual&&!annual.error&&annual.active?[{role:'Mudda',g:annual.active.lord,h:annual.active.house},{role:'Year lord',g:annual.yearLord,h:annual.yearLordHouse},{role:'Muntha',g:annual.munthaLord,h:annual.munthaHouse}].map(x=>({...x,matched:Number.isInteger(x.h)?core.includes(x.h):null})):null;
 const related=(unified?.timeline?.rows??[]).filter(x=>broadIds(row).includes(x.id)&&overlap(x,row)).map(x=>({name:x.name,start:Math.max(x.start,row.start),end:Math.min(x.end,row.end),tone:x.tone,kp:x.kp,fast:x.fast,annual:x.annual,d:x.d,ns:x.ns,nc:x.nc,ds:x.ds,dc:x.dc,ss:x.ss,sc:x.sc}));
 const bnnArea=bnn?.areas?.find(x=>x.house===e.cusp);
 return {at,d1:check?{jupiter:check.d1.Jupiter_lagna,saturn:check.d1.Saturn_lagna,double:check.d1.Double_lagna}:null,vargas:v,karakamsha:check?.methods?.Karakamsha_D9_AD??null,annual:places,related,relatedCoverage:unified?Math.max(0,Math.min(row.end,unified.end)-Math.max(row.start,unified.reference))/(row.end-row.start):0,bnn:bnnArea?{house: e.cusp,links:bnnArea.links,active:bnnArea.active}:null};
}
function build({name,natal,birth,at,reference,end,data,kp,tree,life,unified,bnn,provider,annualAt}){
 if(!F(reference)||!F(end)||end<=reference||reference<at||!A61()||!root.AGENT58_CALIBRATION||!root.AGENT60_EVENT_SPECIFIC)return {status:'unavailable',reason:'Complete Swiss natal and selected date range required'};
 const limit=Math.min(end,reference+MAX_DAYS*DAY),win={start:reference,end:limit},samples=birthSamples({birth,at,natal,kpData:data,profiles:kp?.profiles}),base=samples.find(x=>x.minutes===0);
 if(!base?.chart)return {status:'unavailable',reason:base?.error??'Nominal KP chart unavailable'};
 const archive=root.AGENT60_CASE_RESULTS??root.AGENT61_HISTORICAL_SUMMARY;
 const rows=[...A61().calculate({name,life,samples},win,undefined,archive),...entryRows(samples,win,archive,name)];
 // Preserve the coverage gap as unavailable instead of treating missing rows as negative.
 const nominal=base.intervals.filter(w=>overlap(w,win));const covered=nominal.reduce((n,w)=>n+Math.max(0,Math.min(w.end,limit)-Math.max(w.start,reference)),0);
 if(!rows.length)return {status:'unavailable',reason:'No valid nominal Dasha coverage in selected range'};
 const V=root.AGENT65_VARGA_TRANSITS,profile=V?.profile(natal),memo=new Map();
 const get=(r)=>{
 const mid=Math.floor((r.start+r.end)/2);
 if(!memo.has(mid)){let s=null,a=null;try{const t=provider?.(mid);if(t&&V&&profile)s=V.snapshot(profile,t,mid);}catch(_){}try{a=annualAt?.(mid)??null;}catch(_){}memo.set(mid,{s,a});}return memo.get(mid);
 };
 for(const r of rows){
 // Do not add redundant votes or score; keep exact route identity and diagnostic fields.
 const z=evidence(r);r.signal=z.signal;r.legacySupport=z.legacySupport;r.legacyCompeting=z.legacyCompeting;r.ambiguous=z.ambiguous;r.rivalNames=z.rivals.map(x=>x.theme);
 // Entry's same-interval career rivals are context; don't alter existing stage registry.
 if(r.id==='career_entry'&&r.kp.broad===true){r.rivalNames=rows.filter(x=>['employment','job_change','promotion'].includes(x.id)&&x.start===r.start&&x.end===r.end&&x.kp.broad===true).map(x=>x.theme);r.ambiguous=r.rivalNames.length>0;}
 const active=['strict','broad','context','competing'].includes(r.signal),q=active?get(r):{s:null,a:null};
 r.context=active?sampleContext(r,q.s,profile,q.a,unified,bnn):null;
 }
 rows.sort(byTime);const groups=[...new Set(rows.map(x=>x.group))],routes=[...new Set(rows.map(x=>x.id))],counts={};for(const s of Object.keys(label))counts[s]=rows.filter(x=>x.signal===s).length;
 return {status:'calculated',name,start:reference,end:limit,requestedEnd:end,coverage:Math.min(1,covered/(limit-reference)),clockKnown:samples.filter(x=>x.chart).length,clockTotal:samples.length,clockErrors:samples.filter(x=>!x.chart).map(x=>({minutes:x.minutes,reason:x.error})),routeCount:routes.length,groups,counts,rows,midpoints:memo.size};
}
function joint(a,b){
 if(a?.status!=='calculated'||b?.status!=='calculated'||a===b)return [];
 const out=[],aa=a.rows.filter(r=>r.kp.broad===true),bb=b.rows.filter(r=>r.kp.broad===true);
 for(const x of aa)for(const y of bb){if(x.id!==y.id||!overlap(x,y))continue;
 out.push({id:x.id,theme:x.theme,group:x.group,start:Math.max(x.start,y.start),end:Math.min(x.end,y.end),signal:x.kp.strict===true&&y.kp.strict===true?'jointStrict':'joint',a:x,b:y,owner:a.name+' + '+b.name});}
 return out.sort(byTime);
}
function select(s,{group='',signal='active',search='',other=null}={}){
 const rows=other?joint(s,other):s?.rows??[],term=search.trim().toLowerCase();
 return rows.filter(r=>(!group||r.group===group)&&(signal==='all'||(signal==='active'? !['none','unavailable'].includes(r.signal):signal==='kp'?['strict','broad','joint','jointStrict'].includes(r.signal):signal==='strict'?['strict','jointStrict'].includes(r.signal):r.signal===signal))&&(!term||[r.theme,r.id,r.group,r.resultant].join(' ').toLowerCase().includes(term)));
}
const historyText=x=>!x?'No route-specific archive counts':!x.positive&&!x.negative?'No recorded cases or scoped controls':('Broad hits '+x.hit+'/'+x.positive+' recorded events; '+(x.negative?x.fp+'/'+x.negative+' scoped controls matched':'no scoped controls')+' · retrospective');
const title=x=>E(x.theme);
const list=(a)=>E(L(a));
function detail(r){
 if(r.a&&r.b)return '<p>Exact overlapping interval for the same named route, not proof of a shared event. Each person’s source interval and sampling time remain separate.</p>'+['a','b'].map(k=>'<details><summary>'+E(r[k].owner)+' · '+E(fmt(r[k].start)+' → '+fmt(r[k].end))+'</summary>'+detail(r[k])+'</details>').join('');
 const d=r.kp?.details,e=r.routeDefinition,c=r.context,counts=r.clock,history=r.historical;
 let html='<p>'+E(r.resultant)+'</p><p><strong>Source route:</strong> '+E(r.id)+' · Agent60–63 fixed experimental rule (not an established result). Cusp H'+E(e.cusp)+' · core '+E(H(e.core))+' · AD signature '+E(H(e.signature))+' · divisions '+E(e.divisional?.map(x=>'D'+x).join(', '))+'</p>';
 html+='<p><strong>MD / AD / PD:</strong> '+E([r.md,r.ad,r.pd].join(' / '))+' · <strong>Clock scenario matches:</strong> '+E(counts?.broad??'—')+' broad, '+E(counts?.strict??'—')+' strict out of '+E(counts?.known??0)+' available / '+E(counts?.of??7)+' tested. Discrete sensitivity checks, not probabilities.</p>';
 if(d)html+='<p>Cusp NL / CSL / SSL '+E([d.cusp?.star,d.cusp?.sub,d.cusp?.ssl].join(' / '))+' · '+E(H(d.cs))+'; anchor '+present(d.anchor)+'; AD signature '+present(d.signature)+'; AD SSL '+present(d.adSSL)+'; MD gate '+present(d.mdGate)+'; PD gate '+present(d.pdGate)+'; missing core '+E(H(d.missingCore))+'.</p><div class="a68table"><table><thead><tr><th>Period</th><th>NL / SL / SSL</th><th>House links by layer</th></tr></thead><tbody>'+d.parts.map(p=>'<tr><td>'+E(p.level+' '+p.planet)+'</td><td>'+E([p.star,p.sl,p.ssl].join(' / '))+'</td><td>'+E('NL '+H(p.starHouses)+' · SL '+H(p.subHouses)+' · SSL '+H(p.sslHouses))+'</td></tr>').join('')+'</tbody></table></div>';
 html+='<p><strong>Legacy support / competing:</strong> '+E(F(r.legacy?.support)?r.legacy.support.toFixed(1):'Unavailable')+' / '+E(F(r.legacy?.competing)?r.legacy.competing.toFixed(1):'Unavailable')+' (rule indices, not probabilities). '+(e.legacyContextOnly?'Legacy context is proxy only; not used for route-level support.':'')+'</p><p><strong>Other simultaneously supported rival routes:</strong> '+list(r.rivalNames)+'. '+(r.ambiguous?'Event identity unresolved.':'Absence of rivals is not validation.')+'</p>';
 if(c){
 html+='<p><strong>Midpoint sample (Dubai):</strong> '+E(fmt(c.at))+'; not a continuous transit window. D1 Jupiter '+present(c.d1?.jupiter)+', Saturn '+present(c.d1?.saturn)+', double transit '+present(c.d1?.double)+'. Karakamsha D9 AD core-house link '+present(c.karakamsha)+'.</p>';
 html+='<p><strong>Projected varga contacts:</strong> '+E(c.vargas?c.vargas.map(v=>'D'+v.d+' slow '+(v.slow.map(z=>z.g+' H'+z.h).join(', ')||'None')+'; fast '+L(v.fast)).join(' | '):'Unavailable')+'</p>';
 html+='<p><strong>Annual context:</strong> '+E(c.annual?c.annual.map(v=>v.role+' '+v.g+' H'+v.h+' ('+present(v.matched)+')').join(' · '):'Unavailable')+'</p>';
 html+='<p><strong>Related broad-topic checks (Agent74, not stage matches):</strong> '+E(c.related.length?c.related.map(z=>z.name+' '+fmt(z.start)+' → '+fmt(z.end)+' '+z.tone+'; SBC support '+L(z.ss)+' / competing '+L(z.sc)+'; varga support '+L(z.ds)+' / competing '+L(z.dc)).join(' | '):'No overlapping broad candidate row; not evidence against the stage.')+' · broad scan coverage '+E(Math.round(c.relatedCoverage*100))+'%.</p>';
 html+='<p><strong>BNN natal / reference context:</strong> '+E(c.bnn?'H'+c.bnn.house+' · '+L(c.bnn.links)+' · active '+L(c.bnn.active):'Unavailable')+'. Not a dated trigger.</p>';
 }
 return html+'<p><strong>Historical evidence:</strong> '+E(historyText(history))+'. No new prospective validation; no personal accuracy estimate.</p>';
}
function line(r){
 const secondary=r.a?('Separate chains: '+[r.a.md,r.a.ad,r.a.pd].join('/')+' · '+[r.b.md,r.b.ad,r.b.pd].join('/')):[r.md,r.ad,r.pd].join(' / ');
 const flags=r.a?(r.a.ambiguous||r.b.ambiguous?'Rival routes also match':'Date overlap only'):[r.legacyCompeting?'Competing legacy context':'',r.ambiguous?'Rival themes also matched':'',r.context?.related?.some(x=>x.tone==='mixed'||x.tone==='challenging')?'Related broad mixed/competing':''].filter(Boolean).join(' · ')||'No flagged conflict in available checks';
 return '<tr><td class="a79date">'+E(fmt(r.start))+'<small>to '+E(fmt(r.end))+'</small></td><td><strong>'+title(r)+'</strong><small>'+E(r.group)+' · '+E(secondary)+'</small></td><td>'+badge(r.signal)+(r.ambiguous||r.a&&(r.a.ambiguous||r.b.ambiguous)?badge('broad','Rival themes'):r.legacyCompeting?badge('competing','Competing context'):'')+'<small>'+E(flags)+'</small></td><td>'+E(r.a?'Both profiles · overlap only':historyText(r.historical))+'</td></tr><tr class="a79detailrow"><td colspan="4"><details><summary>Calculation &amp; evidence</summary>'+detail(r)+'</details></td></tr>';
}
const table=rows=>'<div class="a68table a79table" tabindex="0"><table><thead><tr><th>Window · Dubai UTC+4</th><th>Activity / period chain</th><th>Rule result</th><th>Historical check</th></tr></thead><tbody>'+rows.map(line).join('')+'</tbody></table></div>';
function print(s){if(s?.status!=='calculated')return '<p>'+E(s?.reason??'Unavailable')+'</p>';const rows=select(s);return '<p>Chronological theme windows, not predicted events. '+E(fmt(s.start)+' → '+fmt(s.end))+' (end exclusive).</p>'+ (rows.length?table(rows):'<p>No matching theme windows.</p>');}
const opts=(xs)=>xs.map(([v,l])=>'<option value="'+E(v)+'">'+E(l)+'</option>').join('');
function render(s,others=[]){
 if(s?.status!=='calculated')return '<p class="a68-note">'+E(s?.reason??'Chronological summary unavailable')+'</p>';
 const count=s.counts;return '<section class="a79" data-a79><div class="a68metrics">'+[['Routes evaluated',s.routeCount],['Strict KP intervals',count.strict],['Broad-only KP intervals',count.broad],['Clock scenarios',s.clockKnown+'/'+s.clockTotal]].map(([l,v])=>'<div class="a68metric"><small>'+E(l)+'</small><strong>'+E(v)+'</strong></div>').join('')+'</div><p class="a68-note"><strong>Symbolic activity windows, not verified event dates.</strong> '+E(fmt(s.start)+' → '+fmt(s.end))+' (Dubai UTC+4, end exclusive). '+(s.requestedEnd>s.end?'Summary capped at 366 days; use Event finder for longer ranges. ':'')+'Nominal Dasha coverage '+Math.round(s.coverage*100)+'%. '+E(s.midpoints)+' distinct midpoint samples; no new probability or weighting. Green = strict screen; amber = broad or rival match; red = competing context; grey = context / no match / incomplete. These colors describe evidence, not good or bad outcomes.</p><div class="a79filters"><label>Life area<select data-a79-k="group">'+opts([['','All life areas'],...s.groups.map(g=>[g,g])])+'</select></label><label>Rule result<select data-a79-k="signal">'+opts([['active','All activated/context rows'],['kp','KP broad or strict'],['strict','Strict KP only'],['broad','Broad only'],['context','Legacy context only'],['competing','Competing only'],['none','No matched screen'],['unavailable','Incomplete'],['all','All checks']])+'</select></label><label>Search activities<input data-a79-k="search" placeholder="e.g. project, property, education"></label><label>Compare profile<select data-a79-k="compare">'+opts([['','Selected profile'],...others.map((x,i)=>[String(i),x.name+' · shared KP overlaps'])])+'</select></label><button data-a79-act="csv" type="button">Export CSV</button></div><p class="a79sub">'+(others.length?'Compare uses overlapping UTC intervals of the same route with broad KP support in both profiles; no relationship or event forecast.':'Select another saved profile in the top profile menu to calculate it; return here to compare.')+'</p><p role="status" data-a79-k="status"></p><div data-a79-k="rows"></div><div class="a79pager"><button data-a79-act="prev" type="button">Previous</button><span data-a79-k="page"></span><button data-a79-act="next" type="button">Next</button></div></section>';
}
function csv(rows){const cols=['Profile','Route','Activity','Group','UTC start','UTC end exclusive','Signal','MD','AD','PD','Legacy competing','Rivals','Historical hits','Historical event count','Control matches','Controls','Midpoint UTC','Interpretation'];const safe=x=>'"'+String(x??'').replace(/^[\s]*[=+@-]/,m=>"'"+m).replace(/"/g,'""')+'"';return [cols,...rows.map(r=>[r.owner,r.id,r.theme,r.group,utc(r.start),utc(r.end),label[r.signal],r.a?[r.a.md,r.b.md].join(' / '):r.md,r.a?[r.a.ad,r.b.ad].join(' / '):r.ad,r.a?[r.a.pd,r.b.pd].join(' / '):r.pd,r.legacyCompeting,L(r.rivalNames),r.historical?.hit,r.historical?.positive,r.historical?.fp,r.historical?.negative,utc(r.context?.at),r.a?'Same route broad KP date overlap only':r.resultant])].map(x=>x.map(safe).join(',')).join('\r\n')+'\r\n';}
function bind(host,s,others=[]){
 const box=host.querySelector('[data-a79]');if(!box)return null;const q=k=>box.querySelector('[data-a79-k="'+k+'"]'),act=k=>box.querySelector('[data-a79-act="'+k+'"]');let page=0,rows=[];const size=12;
 function refresh(reset=false){if(reset)page=0;let other=q('compare').value===''?null:others[+q('compare').value],signal=q('signal').value;rows=select(s,{group:q('group').value,signal,search:q('search').value,other});const max=Math.max(0,Math.ceil(rows.length/size)-1);page=Math.min(page,max);q('status').textContent=rows.length+' matching '+(other?'overlapping intervals':'interval checks')+(other?' · '+s.name+' + '+other.name:'');q('rows').innerHTML=rows.length?table(rows.slice(page*size,(page+1)*size)):'<p class="a68-note">No matching rows for these filters. That is not a prediction that an event cannot occur.</p>';q('page').textContent=rows.length?(page*size+1)+'–'+Math.min((page+1)*size,rows.length)+' of '+rows.length:'0 rows';act('prev').disabled=page===0;act('next').disabled=page>=max;act('csv').disabled=!rows.length;}
 box.addEventListener('change',e=>{if(e.target===q('compare'))q('signal').value='active';refresh(true);});box.addEventListener('input',e=>{if(e.target===q('search'))refresh(true);});box.addEventListener('click',e=>{const k=e.target.closest('button')?.dataset.a79Act;if(k==='prev'){page=Math.max(0,page-1);refresh();}else if(k==='next'){page++;refresh();}else if(k==='csv'&&rows.length){const u=URL.createObjectURL(new Blob([csv(rows)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='Agent79_Chronological_Evidence.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}});refresh();return {refresh,get rows(){return rows;}};
}
root.AGENT79_CHRONOLOGICAL=Object.freeze({MAX_DAYS,evidence,birthSamples,entryRows,sampleContext,build,joint,select,csv,render,print,bind});if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT79_CHRONOLOGICAL;
})(typeof window!=='undefined'?window:globalThis);
