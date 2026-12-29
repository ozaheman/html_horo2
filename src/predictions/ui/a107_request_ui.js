/* Text-first native question analysis. No synthetic probability or substituted transit. */
(function(root){'use strict';
const A=()=>root.AGENT107_REQUEST,M=()=>root.AGENT103_FINDER,C=()=>root.AGENT82_EVENT_CASCADE;
const E=x=>String(x??'Unavailable').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),H=x=>E(M().H(x)),p=x=>'<p>'+E(x)+'</p>',dt=t=>E(M().fmt(t)),small=x=>'<small>'+E(x)+'</small>';
const badge=(state,txt)=>'<span class="a68badge a68-'+(state===true?'matched':state===false?'unmatched':state==='mixed'?'mixed':'undetermined')+'">'+E(txt??(state===true?'Met':state===false?'Not met':'Unknown'))+'</span>';
const table=(cols,rows)=>'<div class="a68table"><table><thead><tr>'+cols.map(x=>'<th scope="col">'+E(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(x=>'<tr>'+x.map(y=>'<td>'+y+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const status=x=>badge(x.status==='supportive'?true:x.status==='challenging'?false:x.status==='mixed'||x.status==='support-unqualified'?'mixed':null,({'supportive':'Supportive contacts','challenging':'Challenging contacts','mixed':'Mixed / context-dependent','support-unqualified':'Support present; opposing group unspecified','direction-unassessed':'Direction unassessed','neutral':'No classified contact','unavailable':'Unknown'})[x.status]??x.status);
function response(a,detail=false){
 if(!a)return p('Natal evidence or exact active Dasha unavailable.');
 const n=a.natal,gate=(v)=>badge(v?.searchMatch,a.depth==='MD'?(v?.searchMatch===true?'MD eligible':v?.searchMatch===false?'MD / CSL not met':'Unknown'):(v?.searchMatch===true?'Core complete':v?.searchMatch===false?'Core / gate not met':'Unknown'));
 let s='<div class="a107answer"><h4>Natal promise · H'+E(n.cusp)+' CSL '+E(n.csl)+'</h4>'+p('Combined CSL significators: '+M().H(n.base)+'. Required core: '+M().H(a.p.core)+'. Covered '+M().H(n.covered)+'; missing '+M().H(n.missing)+'.')+'<p>'+badge(n.full,'Full CSL '+(n.full===true?'met':n.full===false?'not met':'unknown'))+' '+badge(n.anchor,'Anchor '+(n.anchor===true?'met':n.anchor===false?'not met':'unknown'))+' '+status(n.resultant)+'</p>'+p('Topics: '+(a.topic?.join('; ')??'Unavailable')+'. '+a.p.source+'.')+'<h4>Event indication and timing · '+E(a.depth)+'</h4>';
 if(!a.rows.length)return s+p('No active period at the requested instant.')+'</div>';
 s+=table(['Independent rule','Minimum-one MD (before natal filter)','Covered / missing','First full completion','Selected depth'],[
 ['SL timing · Agent106 full CSL',a.slf],['SL timing · anchor CSL',a.sla],['NL-led topic · full CSL',a.nlf],['NL-led topic · anchor CSL',a.nla]
 ].map(([label,v])=>[E(label),badge(v?.mdEligible,v?.mdEligible===true?'Eligible':v?.mdEligible===false?'No core contact':'Unknown'),H(v?.covered)+small('Missing '+M().H(v?.missing)),E(v?.completionDepth??'Not complete'),gate(v)]));
 s+='<h4>Resultant — separate from event indication</h4><p>'+status(a.summary)+' · SL supporting '+H(a.summary.support)+' · challenging '+H(a.summary.challenge)+' · context-dependent '+H(a.summary.overlap)+(a.summary.incomplete?' · incomplete SL data':'')+'</p>'+p(a.p.raw?'Adverse group in notes: '+M().H(a.p.raw)+'. Dual-role houses are context-dependent, not a veto. H12 may be expenditure for a purchase.':'The notes do not specify an adverse group for this activity. Extra houses are not automatically negative.')+p('NL contact can identify a topic even when SL timing does not pass. A challenging SL contact is not proof of denial, loss or harm.');
 s+='<h4>Period-by-period evidence</h4>'+table(['Period / lord (GST)','NL identifies topic','SL resultant','SSL refinement','Cumulative core NL / SL'],a.rows.map(y=>[E(y.level+' · '+y.lord)+small(M().fmt(y.start)+' → '+M().fmt(y.end)),E(y.nl)+' · '+H(y.NL)+small('Added '+M().H(y.added)),E(y.sl)+' · '+H(y.SL)+'<br>'+status(y.resultant)+small('Support '+M().H(y.resultant.support)+' · challenge '+M().H(y.resultant.challenge)+' · overlap '+M().H(y.resultant.overlap)),E(y.ssl)+' · '+H(y.SSL)+small('Core '+M().H(y.sslHit)),H(y.covered)+small('NL missing '+M().H(y.missing))+'<br>'+H(y.slCovered)+small('SL missing '+M().H(y.slMissing))]));
 if(detail)s+='<details><summary>Calculation policy and natal CSL layers</summary>'+p(A().POLICY)+table(['Layer','Lord','House significators'],[['NL',n.layers?.nl,n.layers?.nlHouses],['SL',n.layers?.sl,n.layers?.slHouses],['SSL',n.layers?.ssl,n.layers?.sslHouses]].map(x=>[E(x[0]),E(x[1]),H(x[2])]))+'</details>';
 return s+'</div>';
}
function summary(r,result,l,question){
 if(!result||!l)return '';const a=A().analyze(l.c,C().active(r.a82.tree,result.o.ref),result.o.level,r.a89);
 let out='<div class="a103card" style="border:2px solid #42849a"><h3>Answer to the native’s request</h3><p><strong>'+E(question||result.e.label)+'</strong> · '+E(r.name)+' · matched activity: '+E(result.e.label)+'</p>'+p('Selected geometry: '+l.label+' · reference '+M().fmt(result.o.ref)+' GST (reference day at midnight; not event time).');
 out+=response(a,true);
 const v=result.lanes.map(x=>[E(x.label),H(x.c.route.core),badge(x.c.natal.full),E(x.progressive?.rows.length),E(x.nlLed?.rows.length),E(x.nlLedAnchor?.rows.length)]);
 out+='<h4>Rule alternatives · do not combine</h4>'+table(['Rule','Core','Full CSL','SL full windows','NL full windows','NL anchor windows'],v);
 let scans=[['SL full','progressive'],['SL anchor','progressiveAnchor'],['NL full','nlLed'],['NL anchor','nlLedAnchor']];
 const window=w=>w?dt(w.start)+' → '+dt(w.end)+'<br>'+E(w.period):'None in range';
 out+='<h4>Nearest matching rule intervals</h4>'+table(['Comparison','Last past','Active','Next upcoming'],scans.map(([label,k])=>{const rs=l[k]?.rows??[];return [E(label),window(rs.filter(x=>x.end<=result.o.ref).at(-1)),window(rs.find(x=>x.start<=result.o.ref&&result.o.ref<x.end)),window(rs.find(x=>x.start>result.o.ref))];}))+p('Dates are exact Dasha rule windows, not scheduled or predicted events. A missing window is not an event denial.');
 const rival=A().rivals(r,l.c,a?.w,result.o.level);if(rival.length)out+='<details><summary>Competing activities from the existing event catalogue ('+rival.length+')</summary>'+table(['Separate activity','Core','NL full CSL','SL full CSL'],rival.map(q=>[E(q.label),H(q.core),badge(q.nl),badge(q.sl)]))+p('These are alternative activity matches, not automatically adverse influences.')+'</details>';
 const t=result.o.ref,chains=M().links(r,result.e),av=root.AGENT104_HISTORY?.avAt(r,t,false),bn=M().bnnObservation(r,result.e,av),annual=root.AGENT105_REVERSE?.annualAt(r,t,false);let z=null;
 try{z=M().detail(r,l.c,t,'progressive',result.o.level);}catch(_){}
 const aCtx=z?.context;
 const ctx=[
 ['BNN natal chains',chains.length?chains.map(x=>E(x.label)+' '+badge(x.status)).join('<br>'):'Not mapped'],
 ['Jupiter / Saturn & Ashtakavarga',bn?bn.grahas.map(g=>E(g.g)+' · '+(g.known?E(g.contacts.map(c=>c.p+' '+c.relation).join(', ')||'No contact')+' · BAV '+E(g.points)+'/8 · SAV '+E(g.sav)+' · Kaksha '+E(g.kaksha)+' ('+E(g.bindu===true?'bindu':g.bindu===false?'no bindu':'unknown')+')':'Unknown')).join('<br>'):'No exact prepared observation'],
 ['SBC Vedha',aCtx?.sbc?E(aCtx.sbc.state)+' · '+E(aCtx.sbc.positive)+' supportive / '+E(aCtx.sbc.negative)+' challenging':'No exact prepared observation'],
 ['Shared Jupiter / Saturn core',aCtx?H(aCtx.shared):'No exact prepared observation'],
 ['Relevant divisional charts',E((l.c.route.vargas??[]).map(d=>'D'+d).join(', ')||'Not mapped')+(aCtx&&z?.divs?' · exact divisional evidence in interval inspection':' · no exact divisional transit evidence here')],
 ['Varshaphala / Mudda',annual?.active?E('Year '+annual.year+' · Muntha H'+annual.munthaHouse+' · year lord '+annual.yearLord+' · active Mudda '+annual.active.lord+' (H'+annual.active.house+')'):'Exact annual context not available in prepared data']
 ];
 out+='<h4>Independent cross-checks at the reference instant</h4>'+table(['Method','Observed traditional context'],ctx.map(([k,v])=>[E(k),v]))+p('No nearby sample is substituted; reference day is midnight GST. Prepared observations, exact interval inspection and other evidence follow below. No rule or context observation guarantees an outcome.')+'</div>' ;return out;
}
root.AGENT107_REQUEST_UI=Object.freeze({response,summary,status});
})(typeof window!=='undefined'?window:globalThis);
