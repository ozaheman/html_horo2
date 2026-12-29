(function(root){
const E=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const H=a=>(a??[]).map(x=>'H'+x).join(', ')||'—';
const signs=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const badge=(v,y='Matched',n='Not matched')=>'<span class="a68badge a68-'+(v?'matched':'unmatched')+'">'+E(v?y:n)+'</span>';
const table=(headers,rows)=>'<div class="a68table"><table><thead><tr>'+headers.map(x=>'<th scope="col">'+E(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const fmt=t=>new Date(t).toLocaleString('en-GB',{timeZone:'Asia/Dubai',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const groupLabels={kpAny:'Independent KP chain',strictDouble:'Strict double transit',extendedDouble:'Extended double transit',karaka:'Karaka contact',varga:'Varga slow contact',av:'BAV + Kaksha support',sbc:'Protective SBC screen',mudda:'Annual Mudda contact',bnn:'BNN pair/contact screen'};
function details(x){
 let h='<h5>'+E(x.date)+' · sample 12:00 GST</h5><p>MD / AD / PD / SD: <strong>'+E(x.period.join(' / '))+'</strong> · Natal cusp '+E(x.cusp)+': '+E(x.natal.lords.CSL)+' · full natal core '+badge(x.natal.full,'Present','Incomplete')+'</p>';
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
 const s=root.AGENT114_CAREER_PILOT;if(!s)return '';
 const related={business_launch:['company_registration','trade_licence'],business_contract:['company_registration','trade_licence'],job_change:['job_resignation'],employment:['job_resignation']};
 const events=s.events.filter(e=>!route||e.route===route||(related[route]??[]).includes(e.route));if(!events.length)return '';
 let h='<section class="a103card"><h3>Agent114 · Career transition and company milestones</h3><p><strong>Fixed Native A cases, not the selected profile.</strong> Birth 7 Oct 1977, 23:45 Mumbai. Dates user-reported; assume GST (Dubai) for event-day boundaries and noon samples, not confirmed locations or actual hours. Annual calculations retain birth location.</p><p>All new lanes historical only. Source house groups and experimental paperwork/licensing rules tested separately. Independent NL, SL and SSL and an exploratory union: ≥1 core house in MD and cumulative coverage. No change to production.</p>';
 const selected={first_registration:'business_full',resignation:'service_break',trade_licence:'licence_business',second_registration:'business_full'};
 const main=e=>e.observations[0].lanes.find(l=>l.id===selected[e.id]);
 h+=table(['Milestone','Reported envelope','Selected comparison group','Independent noon matches','Nearby comparison matches'],events.map(e=>{const l=main(e);return [E(e.label),E(e.start===e.end?e.start:e.start+' – '+e.end),E(H(l.core)),E(l.inside.any+'/'+l.inside.n),E(l.nearby.any+'/'+l.nearby.n)];}));
 for(const e of events){
  h+='<h4>'+E(e.label)+'</h4><p>'+E(e.note)+'</p>';
  if(e.id==='resignation')h+='<p><strong>5 Jul 2025, 00:00–15:25 GST:</strong> H5/8/9/12 SL chain completes. H1/5/9 is union-only; cause of resignation is not inferred.</p>';
  if(e.id==='trade_licence')h+='<p><strong>9 Oct 2025, 16:19 GST:</strong> Ketu AD ends, Venus AD begins. Full H3/7/10/11 SSL matches through the end of the reported range; not an established issuance date.</p>';
  const o=e.observations[0];
  h+=table(['Hypothesis','Natal CSL full','Independent hours / envelope','Union hours / envelope','Independent nearby / 60'],o.lanes.map(l=>[E(l.label+' · '+H(l.core)),badge(l.exact[0].natal.full,'Full','Incomplete'),E(l.range.anyHours.toFixed(2)+' / '+l.range.hours.toFixed(2)),E(l.range.unionHours.toFixed(2)+' / '+l.range.hours.toFixed(2)),E(l.nearby.any+'/60')]));
  if(e.precision==='range')h+=table(['Date, noon GST','MD / AD / PD / SD','H3/7/10/11 independent','Missing union core'],main(e).days.map(d=>[E(d.date),E(d.period.join(' / ')),badge(d.groups.kpAny),E(H(d.union.missing))]));
  for(const l of o.lanes){
   h+='<details><summary>'+E(l.label)+' · '+E(H(l.core))+'</summary>';
   const p=l.range.parts.filter(p=>Object.values(p.layers).some(Boolean)||p.union);
   h+=table(['From GST','Until GST','Dasha chain','Independent layers','Union'],p.map(a=>[E(fmt(a.start)),E(fmt(a.end)),E(a.lords.join(' / ')),E(Object.keys(a.layers).filter(k=>a.layers[k]).join(', ')||'—'),badge(a.union)]));
   const ist=o.istDayCoverage?.find(a=>a.label===l.label);if(ist)h+='<p>Alternative IST day boundary: independent '+E(ist.range.anyHours.toFixed(2))+' hours; union '+E(ist.range.unionHours.toFixed(2))+' hours.</p>';
   for(const x of l.exact)h+=details(x);h+='</details>';
  }
  const rivals=s.rival.filter(r=>r.event===e.id);
  h+='<details><summary>Competing activity exposure (22 lanes, not independent tests)</summary>'+table(['Noon date','Independent matched lanes','Union matched lanes','Matched activity kinds'],rivals.map(r=>[E(r.date),E(r.any+'/'+r.n),E(r.union+'/'+r.n),E(r.kinds.join(', ')||'None')]))+'</details>';
 }
 h+='<p><strong>Limitations:</strong> Nearby dates unverified. Full match does not prove an event or uniquely identify its date. Registration and licensing often match alongside employment, job change and business contract. No probabilities, guaranteed outcomes, or legal/financial recommendations. No production gate or scoring changed. Full exact samples and source: docs/agent114 and tools/agent114_career_study.js.</p></section>';
 return h;
}
root.AGENT114_CAREER_PILOT_UI=Object.freeze({render});
})(typeof window!=='undefined'?window:globalThis);
