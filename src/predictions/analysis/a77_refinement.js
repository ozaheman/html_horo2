/* Agent77: fixed exploratory profession, work-style and spouse context screens.
 * Reuses Agent60/63 event routes; no inferred factual profession or outcome. */
(function(root){'use strict';
const T=()=>root.AGENT76_TYPES, F=Number.isFinite, DAY=86400000;
const inter=(a,b)=>Array.isArray(a)?b.filter(x=>a.includes(x)):null, U=a=>[...new Set(a)], H=a=>a==null?'Unavailable':a.length?a.map(h=>'H'+h).join(', '):'None';
const labels={CSL:'Combined CSL',NL:'Nakshatra lord',SL:'Sub-lord',SSL:'Sub-sub-lord'};
const layers=a=>({CSL:{g:a?.csl,h:a?.combined},NL:{g:a?.nl,h:a?.nlHouses},SL:{g:a?.sl,h:a?.slHouses},SSL:{g:a?.ssl,h:a?.sslHouses}});
function layerFields(a){
 return Object.fromEntries(Object.entries(layers(a)).map(([id,l])=>{
 const complete=!!l.g&&Array.isArray(l.h),rows=T().FIELDS.map(f=>({id:f.id,label:f.label,houses:inter(l.h,f.houses),graha:complete?f.planets.includes(l.g):null,score:complete&&f.planets.includes(l.g)?inter(l.h,f.houses).length:0}));
 const max=Math.max(0,...rows.map(r=>r.score));return [id,{complete,graha:l.g??null,houses:l.h??null,rows,shortlist:complete&&max>=2?rows.filter(r=>r.score===max).map(r=>r.id):[]}];}));
}
const LINE=[
 ['architect','Architect / urban planner',[3,4,5,11],['Venus','Mars','Saturn'],'architect'],
 ['engineer','Engineer / technical designer',[2,4,5,8,9],['Mars','Mercury','Saturn','Jupiter'],'engineer'],
 ['builder','Builder / construction executor',[3,4,5,10,11,12],['Mars','Saturn'],'builder'],
 ['developer','Property developer / development management',[2,4,7,8,10,11],['Mars','Saturn','Jupiter','Venus'],null],
 ['consultant','Professional consultant / client advisory',[3,6,7,9,10,11],['Mercury','Jupiter','Venus','Saturn'],null]
];
const STYLE=[
 ['Design / creative',[3,5,10],['Venus','Mercury']],
 ['Technical / research',[4,5,8,9,10],['Mars','Mercury','Saturn']],
 ['Site / delivery',[3,4,6,10],['Mars','Saturn']],
 ['Management / leadership',[1,9,10,11],['Sun','Jupiter','Saturn']],
 ['Client / advisory',[3,7,9,10],['Mercury','Jupiter','Venus']],
 ['Finance / resource administration',[2,8,10,11],['Mercury','Jupiter','Saturn']]
];
function screen(a,d10,entry){
 const [id,label,hs,gs,sourceId]=entry, ls=layers(a), detail=Object.fromEntries(Object.entries(ls).map(([k,l])=>[k,{houses:inter(l.h,hs),graha:l.g?gs.includes(l.g):null}]));
 const q=d10, occ=q?inter(q.occupants,gs):null, lord=q?gs.includes(q.lord)&&hs.includes(q.relativeLordHouse):null;
 return {id,label,hs,gs,sourceId,detail,d10:{occupants:occ,lord,placement:q?.relativeLordHouse??null},status:!a?.combined||!q?'unavailable':detail.CSL.houses.length>=2&&detail.CSL.graha&&(occ.length||lord)?'convergent':detail.CSL.houses.length>=2||occ.length||lord?'partial':'not matched'};
}
const MEET=[['Work / clients',[6,7,10]],['Network / friends',[3,7,11]],['Education / training',[4,5,9]],['Travel / cross-location',[3,9,12]],['Family / community',[2,4,7,11]]];
function spouse(charts,data,kp,type){
 const h7=type?.spouse?.h7, ed=[4,5,9].map(h=>{const n=T().absolute(h,7);return {h,n,kp:T().kpAnchor(data,kp,n,7),d1:T().anchor(charts[1],n,7),d9:T().anchor(charts[9],n,7)};});
 return {education:ed,meet:MEET.map(([label,hs])=>({label,hs,combined:inter(h7?.combined,hs),nl:inter(h7?.nlHouses,hs),sl:inter(h7?.slHouses,hs),ssl:inter(h7?.sslHouses,hs)})),source:type?.spouse?.context??[],ownEducation:[4,5,9].map(h=>({h,d24:T().anchor(charts[24],h)}))};
}
const ROUTES=['career_entry','promotion','job_change','project_commission','project_award','business_contract','payment_receipt','staff_recruitment','business_expansion'];
function timing(data,kp,tree,charts,start,end){
 if(!data?.cuspLords||!kp?.profiles||!Array.isArray(tree)||!F(start)||!F(end)||end<=start)return null;
 const A=root.AGENT60_EVENT_SPECIFIC, B=root.AGENT63_EVENT_STAGES;if(!A||!B)return null;
 const chart={cusps:data.cuspLords.map(c=>({house:c.house,sub:c.subLord,star:c.nakLord,ssl:c.subSubLord})),planets:kp.profiles};
 const windows=tree.flatMap(m=>m.ads.flatMap(a=>a.pds.filter(p=>p.end>start&&p.start<end).map(p=>({start:Math.max(start,p.start),end:Math.min(end,p.end),md:m.lord,ad:a.lord,pd:p.lord}))));
 const routes=ROUTES.map(id=>A.CATALOG[id]??B.symbolicNew.find(x=>x.id===id)?.rule).filter(Boolean);
 const rows=routes.map(e=>({id:e.id,name:e.name,cusp:e.cusp,core:e.core,signature:e.signature,windows:windows.map(w=>{const z=A.fromChart(chart,e,w);return {...w,broad:z?.broad??null,strict:z?.strict??null,score:z?.score??null,missing:z?.missingCore??null,parts:z?.parts??[],d10:[w.md,w.ad,w.pd].map(g=>({g,h:charts[10]?.planets?.[g]?.house??null})),cuspHouses:z?.cs??null};})}));
 for(const r of rows)for(const w of r.windows)w.rivals=rows.filter(x=>x.id!==r.id&&x.windows.some(q=>q.start===w.start&&q.end===w.end&&q.broad===true)).map(x=>x.id);
 return {start,end,rows,periodCount:windows.length};
}
function build({charts,data,kp,type,tree,reference,end,offset=0}){
 if(!type?.occupation||!charts?.[10])return null;
 const a=type.occupation.kp,d10=type.occupation.d10;
 return {profession:LINE.map(x=>({...screen(a,d10,x),source:x[4]?type.specific.find(y=>y.id===x[4])??null:null})),styles:STYLE.map(([label,hs,gs])=>screen(a,d10,[label,label,hs,gs,null])),layers:layerFields(a),arrangements:type.employment,spouse:spouse(charts,data,kp,type),timing:timing(data,kp,tree,charts,reference,end),offset};
}
const E=x=>String(x??'Unavailable').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),p=x=>'<p>'+E(x)+'</p>',h=x=>'<h3>'+E(x)+'</h3>',b=(x,t=x)=>'<span style="display:inline-block;border-radius:5px;padding:2px 7px;font-weight:600;background:'+({convergent:'#dcfce7',partial:'#fef3c7','not matched':'#fee2e2',unavailable:'#e5e7eb'}[x]??'#e5e7eb')+';color:#18232a">'+E(t)+'</span>', table=(heads,rows)=>'<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr>'+heads.map(x=>'<th style="text-align:left;padding:7px;border-bottom:1px solid #a0aeb7">'+E(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td style="padding:7px;vertical-align:top;border-bottom:1px solid var(--border,#d8e0e4)">'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>',det=(x,y)=>'<details style="margin:9px 0;padding:8px;border:1px solid var(--border,#c9d2d7);border-radius:7px"><summary style="font-weight:600;cursor:pointer">'+E(x)+'</summary>'+y+'</details>';
const cell=q=>E(H(q.houses))+' · '+(q.graha==null?'Graha unknown':q.graha?'graha link':'no graha link');
function render(r,part='all',includeTiming=true){
 if(!r)return p('Career refinement unavailable.');
 const dt=t=>new Date(t+r.offset*3600000).toISOString().slice(0,16).replace('T',' ');
 let out=p('Traditional symbolic patterns, not occupational aptitude, actual spouse characteristics or reliable event forecasts. Green = defined screen met; amber = partial; red = not matched; gray = unavailable.');
 if(part!=='spouse'&&part!=='timing'){
 out+=h('Profession distinctions')+p('Exact guide rules remain independent. Builder is the source’s combined builder/development category; developer and consultant are constructed research screens, not source quotations. No ranking between overlapping roles.')+
 table(['Role','Source formula','Exploratory screen','H10 CSL','D10 H10'],r.profession.map(x=>[E(x.label),x.source?E(x.source.status+' · '+x.source.matched+'/'+x.source.required+' · missing '+H(x.source.missing)+' · '+x.source.checks.map(q=>q.label+': '+(q.pass===true?'met':q.pass===false?'not met':'unknown')).join('; ')):'No separate source formula',b(x.status),cell(x.detail.CSL),E('Relevant occupants '+(x.d10.occupants?.join(', ')||'none')+' · lord placement H'+(x.d10.placement??'—')+' · link '+(x.d10.lord?'yes':'no'))]))+
 h('Work style and role')+table(['Style','Screen','CSL links','NL','SL','SSL'],r.styles.map(x=>[E(x.label),b(x.status),cell(x.detail.CSL),cell(x.detail.NL),cell(x.detail.SL),cell(x.detail.SSL)]))+
 h('Service / independent / mixed arrangement')+table(['Arrangement','H10 CSL','H6 links','H7 links'],r.arrangements.map(x=>[E(x.label),E(H(x.matched)+' · missing '+H(x.missing)),E(H(x.h6)),E(H(x.h7))]))+
 det('Individual KP layers (no voting)',table(['Layer','Graha','Houses','Top tied broad fields'],Object.entries(r.layers).map(([k,x])=>[E(labels[k]),E(x.graha),E(H(x.houses)),E(x.shortlist.map(id=>T().FIELDS.find(f=>f.id===id).label).join(' · ')||'No shortlist')])))+
 (root.AGENT77_LAYER_AUDIT?det('Historical layer audit · reused holdout / not new validation',p(root.AGENT77_LAYER_AUDIT.method)+table(['Birth quality / split','Layer','Hits / cases','Frequency baseline','Mean shortlist size'],root.AGENT77_LAYER_AUDIT.summary.map(x=>[E(x.quality+' · '+x.cohort),E(x.layer),E(x.hits+'/'+x.n),E(x.baseline+'/'+x.n),E((x.listed/x.n).toFixed(2))]))):'')+
 '';
 }
 if(includeTiming&&(part==='timing'||part==='all'||part==='profession'))out+=
 (r.timing?h('Career and business timing')+p(dt(r.timing.start)+' to '+dt(r.timing.end)+' (selected offset; end exclusive). Exact KP boundary intervals, not event dates. Strict and broad flags use Agent60/63 unchanged; D10 placement is context only. Multiple simultaneous routes remain unresolved.')+table(['Activity','First strict interval','First broad-only interval','Strict / broad intervals'],r.timing.rows.map(x=>{const s=x.windows.find(w=>w.strict),a=x.windows.find(w=>w.broad&&!w.strict),fmt=w=>w?dt(w.start)+' → '+dt(w.end):'None';return [E(x.name),s?b('convergent',fmt(s)):E('None'),a?b('partial',fmt(a)):E('None'),E(x.windows.filter(w=>w.strict).length+' / '+x.windows.filter(w=>w.broad).length)];}))+r.timing.rows.map(x=>det(x.name+' · all '+x.windows.length+' intervals',table(['Interval','MD / AD / PD','KP state','Missing core','Active NL / SL / SSL','D10 placements','Other broad routes'],x.windows.map(w=>[E(dt(w.start)+' → '+dt(w.end)),E([w.md,w.ad,w.pd].join(' / ')),b(w.strict?'convergent':w.broad?'partial':w.broad===null?'unavailable':'not matched',w.strict?'Strict':w.broad?'Broad only':w.broad===null?'Unknown':'No broad support'),E(H(w.missing)),E(w.parts.map(q=>q.level+' '+q.planet+': NL '+q.star+' '+H(q.starHouses)+' / SL '+q.sl+' '+H(q.subHouses)+' / SSL '+q.ssl+' '+H(q.sslHouses)).join(' · ')),E(w.d10.map(z=>z.g+' H'+(z.h??'—')).join(' · ')),E(w.rivals.join(', ')||'None')])))).join(''):'');
 if(part!=='profession'&&part!=='timing'){
 out+=h('Spouse-related educational themes')+p('Rotate H7 to H1; spouse H4/H5/H9 = native H10/H11/H3. Native D24 is not the spouse’s education chart. No actual qualification inferred.')+table(['Spouse education house','Natal cusp / CSL','Rotated KP links','D1 / D9 lord placement'],r.spouse.education.map(x=>[E('H'+x.h+' → native H'+x.n),E(x.kp?.csl),E(H(x.kp?.combined)),E([x.d1,x.d9].map(q=>q?q.lord+' → spouse H'+q.relativeLordHouse:'Unavailable').join(' / '))]))+
 h('Possible meeting-context themes')+table(['Context','Combined H7 CSL','NL','SL','SSL'],r.spouse.meet.map(x=>[E(x.label),E(H(x.combined)+' of '+H(x.hs)),E(H(x.nl)),E(H(x.sl)),E(H(x.ssl))]))+
 det('Own education chart (selected native only)',table(['D24 house','Lord','Lord placement'],r.spouse.ownEducation.map(x=>[E('H'+x.h),E(x.d24?.lord),E(x.d24?'H'+x.d24.lordHouse:'Unavailable')])))+p('Use the other real profile for its own profession and education. Derived results and actual partner chart are different questions; no claim about where or how a couple actually met.');
 }
 return '<section class="pred-item">'+out+'</section>';
}
root.AGENT77_REFINEMENT=Object.freeze({layerFields,screen,spouse,timing,build,render,ROUTES});if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT77_REFINEMENT;
})(typeof window!=='undefined'?window:globalThis);
