/* Agent83: consolidate existing method outputs at ONE instant for the selected A82 route.
 * No new astrological scoring/gates. Point evidence is not event accuracy or a forecast. */
(function(root){'use strict';
const F=Number.isFinite,DAY=86400000,CAP=96,OFF=14400000,slow=['Jupiter','Saturn','Rahu','Ketu'],SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'],E=x=>String(x??'Unavailable').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),valid=a=>Array.isArray(a)&&a.every(x=>Number.isInteger(x)&&x>=1&&x<=12),inter=(a,b)=>valid(a)&&valid(b)?b.filter(x=>a.includes(x)):null,H=x=>valid(x)?x.length?x.map(h=>'H'+h).join(', '):'None':'Unavailable',list=a=>Array.isArray(a)?a.length?a.join(', '):'None':'Unavailable',fmt=t=>F(t)?new Date(t+OFF).toISOString().replace('T',' ').slice(0,23):'Unavailable',key=t=>String(Math.round(t)),V=()=>root.AGENT65_VARGA_TRANSITS,B=()=>root.AGENT69_BNN,A=()=>root.AGENT82_EVENT_CASCADE;
const contexts=new WeakMap();
const hasLive=d=>!!d&&contexts.has(d);
const POLICY=Object.freeze({version:'83.1',scope:'Uses the existing Agent65 D1 and varga transit / Karakamsha definitions, Agent69 BNN chains and contacts, Event Verification Chara Dasha, Integrated Event Timing solar-return/Mudda provider, natal Ashtakavarga and Sarvatobhadra Engine Rau birth-anchor Vedha. No new event weights, no replacement of A82 gates.',timing:'Point evidence at selected instant, or exact midpoint of an SD interval. Prepared standalone coverage only for reference and up to 96 point samples in first 90 days; other dates require full app ephemeris. Live details calculate only requested points, cache at most 32 additional points; no lifetime transit scan. Not a continuous contact or exact ingress/egress claim.',interpretation:'House contact is symbolic context not favorable/negative by itself. BNN main Jupiter/Saturn same-sign only, other contacts listed separately. Ashtakavarga raw bindus only. SBC nature and active status kept separate; no assumed house result or medical/financial/legal outcomes. Chara first cycle only. No majority votes, probabilities or outcome accuracy claims.'});
const take=(obj,ks)=>Object.fromEntries(ks.map(k=>[k,obj?.[k]??null]));
function staticProfile({natal,bnn,av,chara}){
 const v=V()?.profile(natal);if(!v)return null;
 return {v,bnn:bnn?.status==='calculated'?{positions:bnn.positions,areas:bnn.areas.map(a=>take(a,['house','title','anchors','links','pairMatches']))}:null,av:Array.isArray(av?.sav)&&av.sav.length===12?{sav:av.sav,bav:av.bav??null,total:av.total}:null,chara:Array.isArray(chara?.periods)?{periods:chara.periods,method:chara.method,error:chara.error??null}:null};
}
function periodRows(w){return w?['md','ad','pd'].map(k=>({level:k.toUpperCase(),lord:w[k],start:w[k+'Start'],end:w[k+'End']})):[];}
function point(ctx,t){
 const w=A()?.active(ctx.tree,t);if(!w)return {at:t,reason:'Outside calculated birth tree'};
 let tr=null,transitError=null;try{tr=ctx.provider(t);if(!tr)throw Error('No transit data');}catch(e){transitError=e.message;}
 const out={at:t,period:take(w,['md','ad','pd','sd']),transitError,transit:null,bnn:null,annual:null,sbc:null,errors:{}};
 if(tr){try{out.transit=V()?.snapshot(ctx.static.v,tr,t)??null;}catch(e){out.errors.transit=e.message;}
  try{const p=B()?.positions(tr);if(ctx.static.bnn?.positions&&p)out.bnn=B().hits(ctx.static.bnn.positions,p);}catch(e){out.errors.bnn=e.message;}
  try{let sbcTr=tr;
   // The generic transit provider has positions and retro flags but no longitude speed.
   // Reuse SBC's already configured speed provider, preserving the original point longitudes.
   if(ctx.birth&&root.SBC_UI?.transitAt&&['Mars','Mercury','Jupiter','Venus','Saturn'].some(g=>!F(tr[g]?.speed))){
    try{const v=root.SBC_UI.transitAt(new Date(t),{birth:ctx.birth});sbcTr=Object.fromEntries(Object.entries(tr).map(([g,x])=>[g,F(v?.[g]?.speed)?{...x,speed:v[g].speed,speedSource:v[g].speedSource}:x]));}catch(e){out.errors.sbcSpeed=e.message;}
   }
   const s=root.SARVATOBHADRA_ENGINE?.evaluate({natal:ctx.natal.planets,asc:ctx.natal.asc,transits:sbcTr,dasha:periodRows(w),options:{motion:'rau',nature:'rau',anchorBasis:'birth'}});
   if(s?.evidence)out.sbc={status:s.status,speeds:s.points?.map(x=>({g:x.planet,speed:x.speed,source:sbcTr[x.planet]?.speedSource??null}))??[],gaps:s.gaps??[],anchors:s.anchors?.filter(x=>x.cell).map(x=>x.name)??[],rows:s.evidence.filter(x=>x.mechanism==='Vedha'&&s.anchors.some(a=>a.cell===x.cellId)).map(x=>take(x,['id','planet','target','direction','houses','nature','dasha','natureRule']))};
   else out.errors.sbc=s?.reason??'SBC unavailable';
  }catch(e){out.errors.sbc=e.message;}
 }
 try{const a=ctx.annualAt?.(t);if(a?.active)out.annual={...take(a,['year','start','end','yearLord','yearLordHouse','yearLordMethod','munthaLord','munthaHouse']),active:take(a.active,['lord','house','start','end'])};else out.errors.annual=a?.error??'Annual Mudda unavailable';}catch(e){out.errors.annual=e.message;}
 return out;
}
function build({a82,natal,birth,bnn,av,chara,provider,annualAt}){
 if(a82?.status!=='calculated')return {status:'unavailable',reason:'Event cascade unavailable'};
 const st=staticProfile({natal,bnn,av,chara});if(!st)return {status:'unavailable',reason:'Natal varga profile unavailable'};
 const from=a82.start,to=Math.min(a82.end,from+90*DAY),ws=A().partitions(a82.tree,from,to),dates=[a82.reference,Math.floor(a82.reference/60000)*60000,...ws.map(w=>(w.start+w.end)/2)].filter(t=>F(t)&&t>=a82.min&&t<a82.max),unique=[...new Map(dates.map(t=>[key(t),t])).values()];
 const d={status:'calculated',profile:st,from,to,requestedEnd:a82.end,prepared:{},cap:CAP,capped:unique.length>CAP,source:'Swiss Ephemeris via existing transit provider',nodeMode:root.NODE_MODE??'Configured engine',counts:null};
 const ctx={static:st,natal,birth,tree:a82.tree,provider,annualAt,cache:new Map()};contexts.set(d,ctx);
 for(const t of unique.slice(0,CAP))d.prepared[key(t)]=point(ctx,t);
 const pts=Object.values(d.prepared);d.counts={points:pts.length,transit:pts.filter(s=>s.transit).length,bnn:pts.filter(s=>Array.isArray(s.bnn)).length,annual:pts.filter(s=>s.annual).length,sbc:pts.filter(s=>s.sbc).length};
 return d;
}
function get(d,t,live=false){
 if(!d||d.status!=='calculated'||!F(t))return null;
 const k=key(t),p=d.prepared?.[k];if(p&&Math.abs(p.at-t)<=1)return p;
 const ctx=contexts.get(d);if(!ctx)return null;
 const c=ctx.cache.get(k);if(c&&Math.abs(c.at-t)<=1)return c;
 if(!live)return null;const v=point(ctx,t);ctx.cache.set(k,v);if(ctx.cache.size>32)ctx.cache.delete(ctx.cache.keys().next().value);return v;
}
const state=(h)=>h==null?'unknown':h.length?'contact':'none';
function evidence(d,point,c,w,selectedAt=point?.at){
 if(c?.recordOnly)return {recordOnly:true};
 const e=c?.route,core=e?.core;if(!e||!valid(core)||!d?.profile)return null;
 const st=d.profile,pt=point,v=pt?.transit&&w?V()?.evaluate(st.v,pt.transit,e,w.ad):null;
 const d1=v?slow.map(g=>({g,sign:pt.transit.d1[g].sign,retro:pt.transit.d1[g].retro,occupation:pt.transit.d1[g].lagna.house,lagna:inter(pt.transit.d1[g].lagna.houses,core),moon:inter(pt.transit.d1[g].moon.houses,core),projected:inter(pt.transit.d1[g].projected.houses,core),double:v.d1.Double_lagna})):null;
 const divs=v?.vargas?.map(x=>({d:x.d,rows:x.rows.map(y=>({g:y.g,h:y.h,supported:y.supported})),fast:x.fast,active:x.active,double:x.double}))??null;
 // Only named core-house focal BNN areas; not broad topic votes or event validation.
 const area=st.bnn?.areas?.find(a=>a.house===e.cusp),lords=w?['md','ad','pd','sd'].map(k=>({level:k.toUpperCase(),lord:w[k],hit:area?.links?.includes(w[k])??null})):null;
 const bnn=area?{area:area.title,anchors:area.anchors,links:area.links,sourcePairs:area.pairMatches,lords,contacts:Array.isArray(pt?.bnn)?pt.bnn.filter(x=>area.anchors.includes(x.h)):null}:null;
 const ch=F(selectedAt)?st.chara?.periods?.find(x=>x.start<=selectedAt&&selectedAt<x.end):null,ad=w&&st.v.k.planets.find(x=>x.g===w.ad),kar=ad?{ak:st.v.k.ak,sign:st.v.k.k,tie:st.v.k.tie,ad:w.ad,d9:core.includes(ad.karakamsha),projected:core.includes(ad.projected)}:null;
 const jaimini={chara:ch?{sign:ch.sign,lord:ch.lord,start:ch.start,end:ch.end,houses:ch.houses,contact:inter(ch.houses,core)}:null,kar,reason:st.chara?.error??(ch?null:'Outside calculated first Chara cycle or point unavailable')};
 const annual=pt?.annual?{...pt.annual,rows:[{role:'Mudda Dasha',lord:pt.annual.active.lord,house:pt.annual.active.house},{role:'Year lord',lord:pt.annual.yearLord,house:pt.annual.yearLordHouse},{role:'Muntha',lord:pt.annual.munthaLord,house:pt.annual.munthaHouse}].map(x=>({...x,hit:Number.isInteger(x.house)?core.includes(x.house):null}))}:null;
 const av=st.av?{total:st.av.total,core:core.map(h=>({h,sign:(st.v.k.asc+h-1)%12,sav:st.av.sav[(st.v.k.asc+h-1)%12]??null})),transit:d1?d1.map(x=>({g:x.g,sign:x.sign,sav:st.av.sav[x.sign]??null,bav:st.av.bav?.[x.g]?.[x.sign]??null})):null}:null;
 const rows=pt?.sbc?.rows?.filter(x=>inter(x.houses,core)?.length),sbc=rows?{status:pt.sbc.status,gaps:pt.sbc.gaps,rows,positive:rows.filter(x=>x.nature==='supportive'&&x.dasha==='active').length,negative:rows.filter(x=>x.nature==='challenging'&&x.dasha==='active').length}:null;
 return {at:pt?.at??null,d1,divs,bnn,jaimini,annual,av,sbc,missing:[!pt?'No exact prepared point; select a prepared midpoint or use live full app':null,!d1?'D1 transit':null,!divs?'Divisional transit':null,!bnn?'BNN natal links':bnn.contacts===null?'BNN transit contacts':null,!jaimini.chara?'Chara first-cycle period':null,!jaimini.kar?'Karakamsha AD check':null,!annual?'Annual Mudda':null,!av?'Ashtakavarga':!av.transit?'Ashtakavarga transit-sign context':null,!sbc?'SBC Vedha':sbc.gaps?.length?'SBC partial: '+sbc.gaps.join('; '):null,pt?.transitError,...Object.values(pt?.errors??{})].filter(Boolean)};
}
const p=x=>'<p>'+E(x)+'</p>',h=x=>'<h4>'+E(x)+'</h4>',small=x=>'<small>'+E(x)+'</small>',tbl=(head,rows)=>'<div class="a68table a82table"><table><thead><tr>'+head.map(x=>'<th>'+E(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>',table=(head,rows)=>tbl(head,rows.map(r=>r.map(E))),badge=(tone,label)=>'<span class="a68badge a68-'+tone+'">'+E(label)+'</span>',flag=x=>x==null?'Unavailable':x?'Core contact':'No core contact',sg=x=>SIGNS[x]??'Unavailable';
function render(d,c,w,t,z,mode){
 if(c?.recordOnly)return '';if(!d||d.status!=='calculated')return h('Synchronized cross-checks')+p(d?.reason??'Evidence not packaged.');
 const pt=get(d,t,true),r=evidence(d,pt,c,w,t);if(!r)return p('Synchronized route evidence unavailable.');
 const lines=[];
 lines.push(['D1 slow planets',r.d1?badge('neutral',r.d1.filter(x=>x.lagna?.length).length+'/4 route-house contacts'):badge('undetermined','Unavailable'),r.d1?E(r.d1.map(x=>x.g+' '+H(x.lagna)).join(' · ')):'—']);
 lines.push(['Topical divisional transits',r.divs?badge('neutral',r.divs.filter(x=>x.active).length+'/'+r.divs.length+' occupation screens'):badge('undetermined','Unavailable'),r.divs?E(r.divs.map(x=>'D'+x.d+' '+list(x.rows.filter(y=>y.supported).map(y=>y.g+' H'+y.h))).join(' · ')):'—']);
 lines.push(['BNN',r.bnn?badge('neutral','Chain context'):badge('undetermined','Unavailable'),r.bnn?E(list(r.bnn.lords?.filter(x=>x.hit).map(x=>x.level+' '+x.lord))+' · '+(r.bnn.contacts===null?'Transit unavailable':r.bnn.contacts.filter(x=>slow.includes(x.g)&&['Jupiter','Saturn'].includes(x.g)&&x.relation==='Same sign').length+' Jupiter/Saturn same-sign focal contacts')):'—']);
 lines.push(['Jaimini / Karakamsha',r.jaimini.chara||r.jaimini.kar?badge('neutral','Separate references'):badge('undetermined','Unavailable'),E((r.jaimini.chara?r.jaimini.chara.sign+' '+H(r.jaimini.chara.contact):r.jaimini.reason)+' · AD D9 '+flag(r.jaimini.kar?.d9)+' / D1 projected '+flag(r.jaimini.kar?.projected))]);
 lines.push(['Varshaphala / Mudda',r.annual?badge('neutral',flag(r.annual.rows[0].hit)):badge('undetermined','Unavailable'),r.annual?E(r.annual.rows.map(x=>x.role+' '+x.lord+' H'+x.house).join(' · ')):'—']);
 lines.push(['Ashtakavarga',r.av?badge('neutral','Raw natal bindus'):badge('undetermined','Unavailable'),r.av?E(r.av.core.map(x=>'H'+x.h+': '+x.sav).join(' · ')):'—']);
 if(root.AGENT92_KP_SBC)lines.push(['KP + SBC joint result',root.AGENT92_KP_SBC.jointHTML(typeof z?.matched==='boolean'?z.matched:null,r.sbc,c.route.core),'Exact selected point']);
 lines.push(['SBC · active Vedha',r.sbc?badge(r.sbc.positive&&r.sbc.negative?'mixed':r.sbc.negative?'unmatched':r.sbc.positive?'matched':'neutral',r.sbc.positive+' supportive / '+r.sbc.negative+' challenging'+(r.sbc.status==='partial'?' · partial':'')):badge('undetermined','Unavailable'),r.sbc?E(r.sbc.rows.length+' mapped natal-anchor contacts; MD/AD/PD scope'):'—']);
 let html=h('4 · Synchronized evidence at the selected instant')+p((pt?'Point '+fmt(pt.at)+' Dubai UTC+4. ':'Selected '+fmt(t)+' Dubai UTC+4. No exact ephemeris snapshot at this instant. ')+(z?.matched?'Selected Dasha cascade met. ':'Dasha gate not fully met; these references do not override the gate. ')+'Contact ≠ outcome. No combined vote or probability.')+tbl(['Existing method','Rule-contact status','Evidence summary'],lines);
 if(r.d1)html+='<details><summary>D1 and divisional contacts</summary>'+table(['Graha','Transit sign / position','Core from Lagna','Core from Moon','Core from D1 projected Karakamsha'],r.d1.map(x=>[x.g,sg(x.sign)+' · H'+x.occupation+(x.retro===true?' R':''),H(x.lagna),H(x.moon),H(x.projected)]))+p('Jupiter–Saturn common core from Lagna: '+(r.d1[0].double?'Yes':'No')+'. Nodes occupation only; varga occupation only.')+table(['Division','Slow occupations in core','Other core occupations'],r.divs.map(x=>['D'+x.d,list(x.rows.filter(y=>y.supported).map(y=>y.g+' H'+y.h)),list(x.fast)]))+'</details>';
 if(r.bnn)html+='<details><summary>BNN and Jaimini chain details</summary>'+p('Focal house H'+c.route.cusp+' anchors '+list(r.bnn.anchors)+'; natal core links '+list(r.bnn.links)+'; ordered source pairs '+list(r.bnn.sourcePairs)+'.')+p('Active Dasha links: '+list(r.bnn.lords?.filter(x=>x.hit).map(x=>x.level+' '+x.lord))+'. BNN main same-sign Jupiter/Saturn contacts are kept separate from trine/opposite and node context.')+table(['Transit','Natal focal graha','Relation','Scope'],(r.bnn.contacts??[]).map(x=>[x.g,x.h,x.relation,['Jupiter','Saturn'].includes(x.g)&&x.relation==='Same sign'?'Main convention':'Context only']))+(r.jaimini.kar?p('7-karaka AK '+r.jaimini.kar.ak+'; D9 sign '+sg(r.jaimini.kar.sign)+(r.jaimini.kar.tie?' (tie)':'')+'; AD '+r.jaimini.kar.ad+' · D9 '+flag(r.jaimini.kar.d9)+' / projected D1 '+flag(r.jaimini.kar.projected)+'.'):p('Karakamsha date check unavailable.'))+(r.jaimini.chara?p('Chara '+fmt(r.jaimini.chara.start)+' → '+fmt(r.jaimini.chara.end)+' · sign and Rashi Drishti '+H(r.jaimini.chara.houses)+'.'):p(r.jaimini.reason))+'</details>';
 if(r.annual||r.av)html+='<details><summary>Annual return and Ashtakavarga</summary>'+(r.annual?p('Return year '+r.annual.year+' · '+fmt(r.annual.start)+' → '+fmt(r.annual.end)+'; Mudda '+fmt(r.annual.active.start)+' → '+fmt(r.annual.active.end)+'.')+table(['Role','Lord','Annual house','Core'],r.annual.rows.map(x=>[x.role,x.lord,x.house?('H'+x.house):'—',flag(x.hit)])):p('Annual period unavailable.'))+(r.av?table(['Core house','Natal sign','SAV'],r.av.core.map(x=>['H'+x.h,sg(x.sign),x.sav]))+table(['Slow transit','Transit sign','Natal SAV','Planet BAV'],(r.av.transit??[]).map(x=>[x.g,sg(x.sign),x.sav,x.bav??'Not applicable']))+p('Bindus are context only; no favorable/unfavorable threshold or financial result inferred.'):p('Ashtakavarga unavailable.'))+'</details>';
 if(r.sbc)html+='<details><summary>SBC mapped Vedha details</summary>'+table(['Graha','Birth anchor','Direction','Nature','Dasha status','Mapped core'],r.sbc.rows.map(x=>[x.planet,x.target,x.direction,x.nature,x.dasha,H(inter(x.houses,c.route.core))]))+p('Original Rau birth anchors; mapping may use planet placement/ownership and target houses, so these are broad house references, not unique event indicators. Only MD/AD/PD active contacts counted.')+'</details>';
 html+=h('Missing or partial evidence')+p(r.missing.length?r.missing.join(' · '):'All selected context families available at this point. Not an accuracy claim.');
 return html;
}
function brief(d,c,w){const pt=get(d,(w.start+w.end)/2,false);if(!pt)return 'Not sampled — inspect midpoint';const r=evidence(d,pt,c,w);if(!r)return 'Unavailable';return [r.d1?'D1 '+r.d1.filter(x=>x.lagna?.length).length+'/4':'D1 —',r.divs?'Varga '+r.divs.filter(x=>x.active).length+'/'+r.divs.length:'Varga —',r.annual?'Mudda '+(r.annual.rows[0].hit?'core':'other'):'Mudda —',r.sbc?'SBC '+r.sbc.positive+'+ / '+r.sbc.negative+'−':'SBC —'].join(' · ');}
root.AGENT83_SYNCED_EVIDENCE=Object.freeze({POLICY,staticProfile,point,build,get,hasLive,evidence,render,brief});
if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT83_SYNCED_EVIDENCE;
})(typeof window!=='undefined'?window:globalThis);
