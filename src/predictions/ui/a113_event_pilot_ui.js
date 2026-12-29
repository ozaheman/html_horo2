(function(root){
const E=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const H=a=>(a??[]).map(x=>'H'+x).join(', ')||'—';
const signs=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const badge=(v,y='Matched',n='Not matched')=>'<span class="a68badge a68-'+(v?'matched':'unmatched')+'">'+E(v?y:n)+'</span>';
const table=(headers,rows)=>'<div class="a68table"><table><thead><tr>'+headers.map(x=>'<th scope="col">'+E(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const fmt=t=>new Date(t).toLocaleString('en-GB',{timeZone:'Asia/Kolkata',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const groupLabels={kpAny:'Independent KP chain',strictDouble:'Strict double transit',extendedDouble:'Extended double transit',karaka:'Karaka contact',varga:'Varga slow contact',av:'BAV + Kaksha support',sbc:'Protective SBC screen',mudda:'Annual Mudda contact',bnn:'BNN pair/contact screen'};
function details(x){
 let h='<h5>'+E(x.date)+' · sample 12:00 IST</h5><p>MD / AD / PD / SD: <strong>'+E(x.period.join(' / '))+'</strong> · Natal cusp '+E(x.cusp)+': '+E(x.natal.lords.CSL)+' · full natal core '+badge(x.natal.full,'Present','Incomplete')+'</p>';
 h+=table(['Natal layer','Lord','Houses'],Object.entries(x.natal.sets).map(([k,v])=>[E(k),E(x.natal.lords[k]),E(H(v))]));
 h+=table(['KP lane','MD core gate','Covered','Missing','Chain'],Object.entries(x.chains).map(([k,c])=>[E(k),badge(c.md,'Pass','Miss'),E(H(c.covered)),E(H(c.missing)),badge(c.match)]));
 h+='<p><strong>Exploratory NL + SL + SSL union:</strong> '+badge(x.union.match)+' · missing: '+E(H(x.union.missing))+'</p>'+table(['Level','Lord','Union houses','New core houses','Missing'],x.union.rows.map(r=>[E(r.level),E(r.lord),E(H(r.houses)),E(H(r.added)),E(H(r.missing))]));
 h+='<h5>Transit cross-checks (whole-sign)</h5>'+table(['Evidence group','Sample result'],Object.entries(x.groups).map(([k,v])=>[E(groupLabels[k]||k),badge(v)]));
 h+='<p>Jupiter/Saturn joint target houses: '+E(H(x.common))+' · extended targets: '+E((x.extended??[]).join(', ')||'—')+'.</p>';
 h+=table(['Transiting planet','Sign','Own BAV / 8','SAV','Kaksha lord','Bindu'],x.avAll.map(v=>[E(v.g),E(signs[v.sign]),E(v.points??'n/a'),E(v.sav),E(v.kaksha),v.kakshaBindu==null?'n/a':badge(v.kakshaBindu,'Yes','No')]));
 h+='<h5>SBC natal anchors</h5>'+table(['Planet','Anchor','Traditional nature','Direction'],x.sbc.anchors.map(a=>[E(a.planet),E(a.target),'<span class="a68badge a68-'+(a.nature==='benefic'||a.nature==='supportive'?'matched':a.nature==='challenging'?'unmatched':'mixed')+'">'+E(a.nature)+'</span>',E(a.direction)]))+'<p>'+E(x.sbc.gaps.join(' '))+'</p>';
 h+='<h5>Divisional transit contacts</h5>'+table(['Varga','Target houses','Transit','Target contacts','Natal contacts'],x.vargas.flatMap(v=>v.hits.map(a=>[E('D'+v.d),E(H(v.h)),E(a.planet+' H'+a.house),E(H(a.targetHouses)),E(a.natalTouches.join(', ')||'—')])));
 h+='<h5>Varshaphala</h5>'+table(['Annual component','Planet / topic','Annual house','Relevant group'],x.annual.rows.map(a=>[E(a.label),E(a.g),E('H'+a.house),badge(a.contact)]));
 h+='<h5>BNN directional links</h5>'+table(['Natal pair','Sign distance','Link formed'],x.bnn.pairs.map(a=>[E(a.pair.join(' + ')),E(a.distance),badge(a.formed)]));
 return h;
}
function render(route=null){
 const s=root.AGENT113_EVENT_PILOT;if(!s)return '';
 const events=s.events.filter(e=>!route||e.route===route);if(!events.length)return '';
 let h='<section class="a103card"><h3>Agent113 · Historical event validation</h3><p><strong>Fixed cases, not the selected profile.</strong> A: 7 Oct 1977, 23:45; B: 18 Sep 1981, 01:20; Mumbai birthplaces. User-reported events. Unknown event times sampled at noon IST. Exact Dasha coverage uses the entire reported day or month.</p><p>Research only: the independent NL, SL and SSL chains are compared against an exploratory union at each Dasha level, with at least one core house in MD and full accumulated coverage. The production gate is unchanged.</p>';
 const rows=events.flatMap(e=>e.observations.map(o=>{const l=o.lanes[0];return [E(e.label),E(o.profile),E(e.precision==='month'?e.start.slice(0,7):e.start),E(l.inside.any+'/'+l.inside.n),E(l.inside.union+'/'+l.inside.n),E(l.nearby.any+'/'+l.nearby.n),E(l.nearby.union+'/'+l.nearby.n)];}));
 h+=table(['Event','Native','Reported','Independent samples','Union samples','Independent nearby','Union nearby'],rows);
 for(const e of events){
  h+='<h4>'+E(e.label)+'</h4><p>'+E(e.note)+'</p>';
  if(e.id==='job')h+='<p><strong>Independent SSL candidate:</strong> 1 Dec 2010, 08:17–9 Dec, 20:49 IST. Actual job change is only reported to month precision; the specific date remains unknown.</p>';
  for(const o of e.observations)for(const l of o.lanes){
   h+='<details><summary>Native '+E(o.profile)+' · '+E(l.label)+' · '+E(H(l.core))+'</summary><p>Independent matching hours '+E(l.range.anyHours.toFixed(2))+' / '+E(l.range.hours.toFixed(2))+'; union hours '+E(l.range.unionHours.toFixed(2))+'; strict production hours '+E((l.range.productionHours==null?'Not applicable':l.range.productionHours.toFixed(2)))+'.</p>';
   if(e.precision==='month'){const p=l.range.parts.filter(p=>Object.values(p.layers).some(Boolean));h+=table(['From IST','Until IST','Dasha chain','Matched layer'],p.map(a=>[E(fmt(a.start)),E(fmt(a.end)),E(a.lords.join(' / ')),E(Object.keys(a.layers).filter(k=>a.layers[k]).join(', '))]));}
   for(const x of l.exact)h+=details(x);
   h+='</details>';
  }
 }
 h+='<p><strong>Interpretation:</strong> nearby dates are not confirmed event-free controls. Union coverage is often broad and can activate competing event types. Contact counts are not probabilities. Childbirth is a historical family-theme analysis only. No production rules are changed.</p><p>Full data (including all sampled days, rival events and exact interval boundaries): docs/agent113; reproducible Swiss Ephemeris script: tools/agent113_event_study.js.</p></section>';
 return h;
}
root.AGENT113_EVENT_PILOT_UI=Object.freeze({render});
})(typeof window!=='undefined'?window:globalThis);
