/* Agent86: single selected-event evidence sheet. Read-only interpretation of existing gates.
 * Point contacts are neither independent votes nor evidence of event probabilities. */
(function(root){'use strict';
const A=()=>root.AGENT82_EVENT_CASCADE,X=()=>root.AGENT83_SYNCED_EVIDENCE,F=Number.isFinite,OFF=14400000;
const E=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),H=x=>Array.isArray(x)?x.length?x.map(v=>'H'+v).join(', '):'None':'Unavailable',L=x=>Array.isArray(x)?x.length?x.join(', '):'None':'Unavailable',fmt=t=>F(t)?new Date(t+OFF).toISOString().replace('T',' ').slice(0,23):'Unavailable',windowText=w=>w?fmt(w.start)+' → '+fmt(w.end):'No matching interval',p=x=>'<p>'+E(x)+'</p>';
const status=x=>x===true?'met':x===false?'unmet':'unknown',labels={met:'Gate met',unmet:'Gate not met',unknown:'Unavailable',contact:'Rule contact',none:'No rule contact',mixed:'Mixed / caution',challenge:'Challenging contact',context:'Context only',partial:'Partial / unavailable',record:'Records only'},tones={met:'matched',unmet:'unmatched',unknown:'undetermined',contact:'matched',none:'neutral',mixed:'mixed',challenge:'unmatched',context:'neutral',partial:'mixed',record:'neutral'};
const badge=(s,label)=>'<span class="a68badge a68-'+(tones[s]??'neutral')+'">'+E(label??labels[s]??s)+'</span>',flag=x=>x===true?'contact':x===false?'none':'unknown',valid=a=>Array.isArray(a)&&a.every(Number.isInteger);
const table=(head,rows)=>'<div class="a68table a82table" tabindex="0"><table><thead><tr>'+head.map(x=>'<th scope="col">'+E(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((x,i)=>i===0?'<th scope="row">'+x+'</th>':'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const rule=(id,label,v,detail)=>({id,label,state:flag(v),contact:v===true?true:v===false?false:null,detail});
const anyKnown=a=>a.some(x=>x===true)?true:a.every(x=>x===false)&&a.length?false:null;
const focal=a=>a?.filter(x=>['Jupiter','Saturn'].includes(x.g)&&x.relation==='Same sign');
function checks(r){
 if(!r)return [];
 const d1=r.d1,divs=r.divs,b=r.bnn,j=r.jaimini,an=r.annual,s=r.sbc,av=r.av,rows=[];
 // Four slow grahas individually: houses from natal lagna only; other reference views remain in the calculation ledger.
 for(const g of ['Jupiter','Saturn','Rahu','Ketu']){
  const x=d1?.find(y=>y.g===g),v=valid(x?.lagna)?x.lagna.length>0:null;
  rows.push(rule(g.toLowerCase(),g+' · D1',v,x?'Lagna '+H(x.lagna)+'; Moon '+H(x.moon)+'; occupation H'+x.occupation+(x.retro?' · retrograde':''):'No exact D1 transit snapshot'));
 }
 const d=d1?.[0];rows.push(rule('double','Jupiter–Saturn common core',typeof d?.double==='boolean'?d.double:null,'Shared core aspect/occupation from natal Lagna; correlated with individual slow-planet rows'));
 const div=anyKnown((divs??[]).map(x=>typeof x.active==='boolean'?x.active:null));
 rows.push(rule('varga','Relevant divisional transits',div,Array.isArray(divs)&&divs.length?divs.map(x=>'D'+x.d+': '+L(x.rows?.filter(y=>y.supported).map(y=>y.g+' H'+y.h))).join(' · '):'No applicable division occupation snapshot'));
 const bl=anyKnown((b?.lords??[]).map(x=>x.hit===true?true:x.hit===false?false:null));
 rows.push(rule('bnn_chain','BNN · active period chain',bl,b?'H focal anchors '+L(b.anchors)+'; linked MD/AD/PD/SD '+L(b.lords?.filter(x=>x.hit).map(x=>x.level+' '+x.lord)):'Natal chain unavailable'));
 const bc=Array.isArray(b?.contacts)?focal(b.contacts):null;
 rows.push(rule('bnn_transit','BNN · Jupiter/Saturn same sign',bc?bc.length>0:null,bc?L(bc.map(x=>x.g+' → '+x.h)):'No exact BNN transit contacts'));
 rows.push(rule('chara','Jaimini · Chara period',valid(j?.chara?.contact)?j.chara.contact.length>0:null,j?.chara?j.chara.sign+' · '+j.chara.lord+' · '+H(j.chara.contact):j?.reason??'Chara unavailable'));
 rows.push(rule('karakamsha','Jaimini · Karakamsha AD',j?.kar?.tie?null:j?.kar?.d9??null,j?.kar?'AK '+j.kar.ak+' · AD '+j.kar.ad+' · D9 '+(j.kar.d9?'contact':'no contact')+' · projected D1 '+(j.kar.projected?'contact':'no contact')+(j.kar.tie?' · tied AK, unresolved':''):'Karakamsha unavailable'));
 const mudda=an?.rows?.find(x=>x.role==='Mudda Dasha');
 rows.push(rule('mudda','Varshaphala · Mudda Dasha',mudda?.hit??null,an?an.rows.map(x=>x.role+' '+x.lord+' H'+(x.house??'—')+' ('+(x.hit===true?'core':x.hit===false?'other':'unknown')+')').join(' · '):'Annual calculation unavailable'));
 const partial=s&&(s.status==='partial'||s.gaps?.length||s.status!=='calculated');
 // A positive count is contact, not a good outcome; partial SBC is not a known negative.
 const pos=s?.positive,neg=s?.negative,sbcKnown=!!s&&!partial&&Number.isInteger(pos)&&Number.isInteger(neg);
 rows.push({id:'sbc',label:'SBC · active birth-anchor Vedha',state:!s?'unknown':partial?'partial':pos&&neg?'mixed':neg?'challenge':pos?'contact':'none',contact:sbcKnown?pos>0:null,detail:s?pos+' supportive / '+neg+' challenging · '+(s.rows?.length??0)+' mapped contacts'+(s.gaps?.length?' · '+s.gaps.join('; '):''):'No exact SBC snapshot'});
 rows.push({id:'sav',label:'Ashtakavarga · raw bindus',state:av?'context':'unknown',contact:null,detail:av?'Natal '+av.core.map(x=>'H'+x.h+' = '+(x.sav??'—')).join(' · ')+(av.transit?' | transit signs '+av.transit.map(x=>x.g+' SAV '+(x.sav??'—')+' / BAV '+(x.bav??'—')).join(' · '):' · transit-sign bindus unavailable'):'Natal bindus unavailable'});
 return rows;
}
const choose=(c,w,mode)=>A()?.evaluate(c,w,mode);
const scanCache=new WeakMap();
function scanBoth(c,ws,complete,s,mode){
 if(!complete||!ws?.length)return null;
 let m=scanCache.get(ws);if(!m){m=new Map();scanCache.set(ws,m);}
 if(m.has(c.route.id))return m.get(c.route.id);
 const r={};for(const k of ['full','anchor']){
  const v=k===mode&&s?s:A().scan(c,ws,k,false);r[k]={matched:v.matched??0,unknown:v.unknown??0,first:v.first??null,last:v.last??null,exposure:v.exposure??null};
 }
 m.set(c.route.id,r);return r;
}
function nextInterval(c,ws,t,mode){
 if(c.natal[mode]===false||!F(t)||!ws?.length)return null;
 let lo=0,hi=ws.length;while(lo<hi){const m=(lo+hi)>>1;if(ws[m].end<=t)lo=m+1;else hi=m;}
 for(let i=lo;i<ws.length;i++)if(choose(c,ws[i],mode).matched)return ws[i];return null;
}
function build(d,c,w,t,z,s,mode,allRows=[],ws=[],complete=false,{live=true}={}){
 if(c?.recordOnly)return {recordOnly:true,route:c.route};
 if(!c?.route||!A())return null;
 const full=choose(c,w,'full'),anchor=choose(c,w,'anchor'),pt=X()?.get(d?.evidence,t,live)??null,ev=d?.evidence&&X()?X().evidence(d.evidence,pt,c,w,t):null;
 const exact=pt&&Math.abs(pt.at-t)<=1?pt.at:null,checksAt=checks(ev),rivals=allRows.filter(x=>!x.c.recordOnly&&x.c.route.id!==c.route.id&&x.z?.matched&&(c.route.rivals?.includes(x.c.route.id)||x.c.route.rivals?.includes(c.route.id))).map(x=>x.c.route.label);
 const related=(c.route.related??[]).filter(x=>['mixed','competing'].includes(x.state));
 return {route:c.route,at:t,pointAt:exact,period:w?{start:w.sdStart??w.start,end:w.sdEnd??w.end,md:w.md,ad:w.ad,pd:w.pd,sd:w.sd}:null,natal:c.natal,mode,full,anchor,chosen:z??choose(c,w,mode),ranges:scanBoth(c,ws,complete,s,mode),scanRange:complete&&ws.length?{start:ws[0].start,end:ws.at(-1).end}:null,next:complete&&ws.length?{full:nextInterval(c,ws,t,'full'),anchor:nextInterval(c,ws,t,'anchor')}:null,checks:checksAt,missing:ev?.missing??['Cross-check data unavailable'],rivals,related,natalCaution:c.route.context?.caution??[]};
}
const titleFor=z=>z?.matched?'Gate chain met':z?.state==='unknown'?'Unresolved at '+(z.first??'date'):'Stops at '+(z?.first??'date');
function mark(z){return badge(z?.matched?'met':z?.state==='unknown'?'unknown':'unmet',titleFor(z));}
function scanRows(r){return ['full','anchor'].map(k=>{
 const v=r.ranges?.[k];return [E(k==='full'?'Full natal core + strict cascade':'Cusp anchor + exploratory cascade'),v?badge(v.matched?'met':v.unknown?'unknown':'none',v.matched?v.matched+' SD intervals':v.unknown?'No known match · incomplete':'No matching interval'):badge('unknown','Range unavailable'),E(v?windowText(v.first):'—')+(v?.first?'<br><button type="button" class="a78link" data-a82-mid="'+E((v.first.start+v.first.end)/2)+'">Inspect first midpoint</button>':''),E(r.next?windowText(r.next[k]):'—')+(r.next?.[k]?'<br>'+badge('context',r.next[k].start<=r.at?'Contains selected instant':'After selected instant')+' <button type="button" class="a78link" data-a82-mid="'+E((r.next[k].start+r.next[k].end)/2)+'">Inspect</button>':''),E(v?String(v.unknown)+' unresolved intervals':'—')];});}
function renderSummary(r){
 if(!r)return p('Selected-event evidence unavailable.');
 if(r.recordOnly)return '<section class="a86sheet"><h3>'+E(r.route.label)+'</h3>'+badge('record')+p('Documented results only. No personal forecast or gate evaluation.')+'</section>';
 const n=r.natal,arr=['natal','MD','AD','PD','SD'],w=r.period,z=r.chosen,headline=z?.matched?r.mode==='full'||r.full.matched?'Full cascade met at selected time':'Exploratory cascade met at selected time':z?.state==='unknown'?'Incomplete timing evidence':'Selected cascade stops at '+(z?.first??'date');
 const context=r.route.resultant??'Traditional event theme only.';
 const src=r.route.context?.vargas??[];
 let html='<section class="a86sheet"><header class="a86header"><div><h3>'+E(r.route.label)+'</h3><p>'+E(r.route.group+' · H'+r.route.cusp+' · '+fmt(r.at)+' Dubai UTC+4')+'</p></div>'+badge(z?.matched?(r.full.matched?'met':'mixed'):z?.state==='unknown'?'unknown':'unmet',headline)+'</header><div class="a86intro"><strong>Interpreted theme</strong>'+p(context)+'<p class="a68-note">Unvalidated symbolic screen; no actual event, outcome or date established.</p></div>';
 html+='<div class="a86two"><article><small>Natal promise · H'+E(r.route.cusp)+'</small><strong>CSL '+E(n.csl)+'</strong><p>'+E('NL '+n.cuspNL+' · SSL '+n.cuspSSL)+'</p>'+badge(status(n.full),'Full core '+(n.full===true?'met':n.full===false?'incomplete':'unknown'))+' '+badge(status(n.anchor),'Anchor '+(n.anchor===true?'met':n.anchor===false?'not met':'unknown'))+p('Present '+H(n.matched)+' · Required '+H(n.core)+' · Missing '+H(n.missing))+'</article><article><small>Active nominal SD interval</small><strong>'+E(w?[w.md,w.ad,w.pd,w.sd].join(' / '):'Unavailable')+'</strong>'+p(windowText(w))+p('Actual event time not established. End exclusive.')+'</article></div>';
 html+='<h4>Both rule modes at this instant</h4><div class="a86gates">'+arr.map((level,i)=>'<div><b>'+E(level)+'</b><span>'+E(i===0?'CSL '+n.csl:w?.[level.toLowerCase()]??'—')+'</span>'+badge(status(r.full.raw[i]),'Full: '+(r.full.raw[i]===true?'met':r.full.raw[i]===false?'no':'?'))+badge(status(r.anchor.raw[i]),'Anchor: '+(r.anchor.raw[i]===true?'met':r.anchor.raw[i]===false?'no':'?'))+'</div>').join('')+'</div><div class="a86modes"><span>Full '+mark(r.full)+'</span><span>Anchor '+mark(r.anchor)+'</span></div>'+p('These are individual gates; the cumulative chain cannot skip earlier failures.');
 html+='<h4>Timing windows within the scanned range</h4>'+p(r.scanRange?windowText(r.scanRange)+' Dubai UTC+4 · end exclusive.':'Scan range unavailable.')+table(['Rule mode','Matching intervals','First matching SD','At or after selected time','Unknown'],scanRows(r));
 html+='<h4>Cross-method evidence at the same instant</h4>'+p(r.pointAt!==null?'Exact selected-point ephemeris: '+fmt(r.pointAt)+' Dubai. Contacts are not votes or whole-window confirmation.':'No exact ephemeris snapshot at this instant. Static natal/period context may still be available; no substitution by another day.')+table(['Method','Status','Observed rule detail'],r.checks.length?r.checks.map(x=>[E(x.label),badge(x.state),E(x.detail)]):[['—',badge('unknown'),'No synchronized evidence available']]);
 html+='<div class="a86two"><article><strong>Competing / caution evidence</strong>'+p(r.rivals.length?'Overlapping explicitly related activity routes: '+L(r.rivals)+' (not mutually exclusive events).':'No explicitly related matched route at this point.')+p(r.related.length?'Source-guide mixed/competing formulas: '+L(r.related.map(x=>x.label)):'No related source formula marked mixed/competing.')+p(r.natalCaution.length?'Natal traditional caution: '+L(r.natalCaution):'No natal caution supplied.')+'</article><article><strong>Missing / unresolved evidence</strong>'+p(r.missing.length?L(r.missing):'No reported missing context families. This does not establish prediction accuracy.')+p('Actual evidence required: '+(r.route.observed??'Dated independent event record.'))+'</article></div>';
 if(src.length)html+='<details class="a84fold"><summary>Natal varga · Bhavat Bhavam · Rashi Tulya references</summary>'+table(['Division','Focal lord','Lord placement','Occupants'],src.map(x=>[E('D'+x.d),E(x.lord),E('H'+x.lordHouse),E(L(x.occupants))]))+p(r.route.context.bhavat?'Bhavat Bhavam H'+r.route.context.bhavat.house+' · '+r.route.context.bhavat.lord+' in H'+r.route.context.bhavat.placement:'Bhavat Bhavam unavailable')+p('Rashi Tulya D9 / D10: '+L(r.route.context.tulya?.map(x=>x.g+' D9 H'+x.d9+' / D10 H'+x.d10)))+'</details>';
 return html+'</section>';
}
function audit(route){
 const d=root.AGENT86_AUDIT_DATA;if(!d)return p('No Agent86 timing audit packaged.');
 const arc=d.archive?.[route],pilot=route==='marriage'?d.marriage:null;
 let h='<details class="a84fold" data-a86-audit><summary>Evidence quality · route-specific historical checks</summary>';
 h+=arc?p('Reused historical archive: '+arc.people+' distinct people, '+arc.positive+' documented event records, '+arc.controls+' scoped non-wins. Whole-day overlaps — full '+arc.full.hit+'/'+arc.positive+', anchor '+arc.anchor.hit+'/'+arc.positive+'. Unknown cases '+arc.full.unknown+' full / '+arc.anchor.unknown+' anchor. These are not held-out forecasts.') : p('No same-route results in the archived day-envelope cohort. Do not transfer a ranking from another event.');
 if(pilot)h+=p('Five previously inspected AA-rated marriage charts: '+pilot.days+' fixed local-day midpoint samples (61 per person). A contact covering many nearby days provides very little date discrimination. The nearby days are not verified event-free controls.')+table(['Method · fixed screen','Actual-day midpoint contacts','All sampled midpoint contacts','Unknown actual / samples','Random-day expected contacts'],pilot.methods.map(x=>[E(x.label),E(x.hits+'/'+pilot.people),E(x.contacts+'/'+x.known+(x.known?' ('+(100*x.contacts/x.known).toFixed(1)+'%)':'')),E(x.unknownEvent+' / '+x.unknownDays),E(x.expected==null?'Unavailable':x.expected.toFixed(2)+' / '+pilot.people)]))+p('Always-contact baseline: 5/5 actual midpoint contacts and 305/305 nearby samples, no date discrimination. Random-day expected is the sum of each person’s contact-day fraction, only for complete cohorts. The true event hour is unknown; no timing accuracy or weights inferred.');
 else h+=p('No Agent86 same-instant 61-day benchmark for this activity. Marriage-specific data is not applied to this route.');
 return h+'</details>';
}
function render(d,c,w,t,z,s,mode,allRows,ws,complete,opts){const r=build(d,c,w,t,z,s,mode,allRows,ws,complete,opts);return renderSummary(r)+(r&&!r.recordOnly?audit(r.route.id):'');}
const API=Object.freeze({checks,build,render,renderSummary,audit,scanBoth,nextInterval});root.AGENT86_EVENT_SHEET=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
