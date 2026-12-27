/* Agent74: transparent exploratory timing. No production score changes. */
(function(root){'use strict';
const F=Number.isFinite,DAY=86400000,H=3600000,Y=365.2422*DAY,mod=(x,n=360)=>(x%n+n)%n,delta=(a,b)=>mod(a-b+180)-180,sg=x=>Math.floor(mod(x)/30),house=(s,a)=>mod(s-a,12)+1;
const G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],L=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'],P=()=>root.AGENT73_ADVANCED,V=()=>root.AGENT56_VARGAS,N=()=>P().N,idx=x=>Math.min(26,Math.floor(mod(x)/(360/27))),star=x=>N()[idx(x)];
const DS=[4,7,9,10,12,24],themes={4:'Property',7:'Children',9:'Marriage',10:'Career and business',12:'Parents and lineage',24:'Education'};
function project(natal,d){return {asc:{sid:V().segment(natal.asc.sid,d).lon},planets:Object.fromEntries(G.map(g=>[g,{sid:V().segment(natal.planets[g].sid,d).lon}]))};}
function divClocks(natal,at,ref){return DS.map(d=>{const q=project(natal,d),moon=q.planets.Moon.sid;return {d,theme:themes[d],moon,star:star(moon),vim:P().period('vim',moon,at,ref,3)?.chain??[],rows:P().eligible(q).map(x=>({...x,chain:x.eligible===true?P().period(x.key,moon,at,ref,3)?.chain??[]:[]}))};});}
// Bisection of bracketed circular crossings. Reversals entirely inside a sample can be missed.
function roots(get,a,b,levels,step=6*H){
 if(![a,b,step].every(F)||b<=a||step<=0)throw Error('Invalid scan range');
 const out=[];let t=a,x=get(a);if(!F(x))throw Error('Missing longitude');
 while(t<b){const u=Math.min(b,t+step),y=get(u);if(!F(y))throw Error('Missing longitude');const dx=delta(y,x),end=x+dx;
 if(Math.abs(dx)>1e-11)for(const raw of levels){const z=mod(raw);
 for(let k=Math.ceil((Math.min(x,end)-z-1e-10)/360);k<=Math.floor((Math.max(x,end)-z+1e-10)/360);k++){const level=z+360*k,f=(level-x)/dx;if(f<=1e-10||f>1+1e-10)continue;let lo=t,hi=u,dir=Math.sign(dx);
 if(f>=1-1e-10)lo=hi=u;else for(let i=0;i<40&&hi-lo>1000;i++){const m=(lo+hi)/2,v=x+delta(get(m),x);if((v-level)*dir>=0)hi=m;else lo=m;}out.push({at:Math.round((lo+hi)/2),level:z,dir});}}
 t=u;x=y;}return out.sort((a,b)=>a.at-b.at);
}
function cacheProvider(provider){const m=new Map();return t=>{if(!m.has(t)){const p=provider(t);if(!G.every(g=>F(p?.[g]?.sid)))throw Error('Incomplete ephemeris');m.set(t,p);if(m.size>8000)m.delete(m.keys().next().value);}return m.get(t);};}
function binduWindows(natal,start,end,get,orb=1){
 if(!(end>start)||!F(orb)||orb<=0||orb>5)throw Error('Invalid Bindu scan');
 const b=P().bb(natal,{},orb);if(!b)throw Error('Bindu unavailable');const limit=Math.min(end,start+90*DAY),rows=[];
 for(const g of G)for(const [type,target] of [['Conjunction',b.longitude],['Opposition',b.other]]){
 const f=t=>get(t)[g].sid,hs=roots(f,start,limit,[target-orb,target,target+orb],3*H),cuts=[start,...hs.filter(x=>Math.abs(delta(x.level,target))>1e-7&&x.at>start&&x.at<limit).map(x=>x.at),limit].sort((a,b)=>a-b);
 for(let i=1;i<cuts.length;i++){const a=cuts[i-1],b=cuts[i];if(b<=a||Math.abs(delta(f((a+b)/2),target))>orb)continue;
 const exact=hs.filter(x=>Math.abs(delta(x.level,target))<1e-7&&x.at>=a&&x.at<b).map(x=>x.at);if(a===start&&Math.abs(delta(f(a),target))<1e-7&&!exact.includes(a))exact.unshift(a);
 const prev=rows.at(-1);if(prev&&prev.planet===g&&prev.type===type&&prev.end===a){prev.end=b;prev.endClipped=b===limit;prev.exact.push(...exact);}else rows.push({planet:g,type,target,start:a,end:b,startClipped:a===start,endClipped:b===limit,exact});}}
 return {start,end:limit,orb,stepHours:3,windows:rows.sort((a,b)=>a.start-b.start)};
}
const phase=p=>mod(p.Moon.sid-p.Sun.sid);
function month(t,get,mode='tropical'){
 const f=x=>phase(get(x));let nm=Math.abs(delta(f(t),0))<.00025?t:roots(f,t-35*DAY,t,[0],DAY).filter(x=>x.dir>0).at(-1)?.at;if(!F(nm))return null;
 const sun=get(nm).Sun[mode==='tropical'?'trop':'sid'];return F(sun)?{newMoon:nm,sign:sg(sun)}:null;
}
function tithiReturns(natal,at,ref,end,get,ascAt,mode='tropical'){
 const target=phase(natal.planets),birthMonth=month(at,get,mode);if(!birthMonth)throw Error('Birth lunar month unavailable');
 const age=Math.floor((ref-at)/Y),ret=[],ambiguous=[];
 for(let n=Math.max(0,age-1);n<=age+2;n++){
 if(!n){ret.push({at,age:n,month:birthMonth,positions:natal.planets,asc:natal.asc,phaseError:0});continue;}
 const center=at+n*Y,found=roots(t=>phase(get(t)),center-50*DAY,center+50*DAY,[target],DAY).filter(x=>x.dir>0).map(x=>({at:x.at,month:month(x.at,get,mode)})).filter(x=>x.month?.sign===birthMonth.sign).sort((a,b)=>Math.abs(a.at-center)-Math.abs(b.at-center));
 if(!found.length)continue;if(found.length>1)ambiguous.push({age:n,candidates:found.map(x=>x.at),selected:found[0].at});
 const x=found[0],positions=get(x.at),asc=ascAt(x.at);if(!F(asc?.sid))throw Error('Return ascendant unavailable');ret.push({...x,age:n,positions,asc,phaseError:Math.abs(delta(phase(positions),target))});
 }
 ret.sort((a,b)=>a.at-b.at);const periods=ret.slice(0,-1).flatMap((x,i)=>{const next=ret[i+1];return next.age===x.age+1&&next.at-x.at>300*DAY&&next.at-x.at<425*DAY?[{...x,end:next.at,charts:V().build({asc:x.asc,planets:x.positions}).charts}]:[];});
 return {mode,target,birthMonth,ambiguous,returns:ret.map(({at,age,month,phaseError})=>({at,age,month,phaseError})),periods,current:periods.find(x=>x.at<=ref&&ref<x.end)??null};
}
function annualPeriod(tp,t,d=1){const r=tp?.periods.find(x=>x.at<=t&&t<x.end);if(!r)return null;const moon=V().segment(r.positions.Moon.sid,d).lon,k=(r.end-r.at)/(120*P().YEAR),q=P().period('vim',moon,r.at,r.at+(t-r.at)/k,3);return q?{chart:r.charts[d],chain:q.chain.map(x=>({...x,start:r.at+(x.start-r.at)*k,end:r.at+(x.end-r.at)*k}))}:null;}
const RINGS={Stambha:[4,11,18,25],Madhya:[3,5,10,12,17,19,24,26],Prakaara:[2,6,9,13,16,20,23,27],Bahya:[1,7,8,14,15,21,22,28]},nature=(g,tr)=>root.SARVATOBHADRA_ENGINE?.naturalNature(g,tr)??'conditional';
function kota(natal,tr){const stars=[...N().slice(0,21),'Abhijit',...N().slice(21)],janma=star(natal.planets.Moon.sid),base=stars.indexOf(janma);
 const cells=Array.from({length:28},(_,i)=>({count:i+1,star:stars[(base+i)%28],ring:Object.keys(RINGS).find(k=>RINGS[k].includes(i+1)),path:i%7===3?'Centre turn':i%7<3?'Entry':'Exit'}));
 const planets=G.filter(g=>F(tr?.[g]?.sid)).map(g=>{const c=cells.find(x=>x.star===P().gridSpan(tr[g].sid,true).name),retro=tr[g].retro===true||tr[g].retro==='true'||['Rahu','Ketu'].includes(g);return {g,...c,nature:nature(g,tr),motion:c.path==='Centre turn'?c.path:retro?(c.path==='Entry'?'Exit':'Entry'):c.path};});
 return {janma,swami:L[sg(natal.planets.Moon.sid)],cells,planets};
}
function sanghattaPairs(i){return [0,1,2].filter(b=>b!==Math.floor(i/9)).map(b=>b*9+8-i%9);}
function sanghatta(natal,tr){return [{g:'Lagna',sid:natal.asc.sid},...G.map(g=>({g,sid:natal.planets[g].sid}))].map(x=>{const i=idx(x.sid),pairs=sanghattaPairs(i);return {target:x.g,star:N()[i],partners:pairs.map(j=>N()[j]),contacts:G.filter(g=>F(tr?.[g]?.sid)&&pairs.includes(idx(tr[g].sid))).map(g=>({g,star:star(tr[g].sid),nature:nature(g,tr)}))};});}
const inter=(a,b)=>[...new Set(a.filter(x=>b.includes(x)))],lordHouses=(c,g)=>c?.planets?.[g]?[...new Set([c.planets[g].house,...c.houses.filter(x=>x.lord===g).map(x=>x.house)])]:[],topical=e=>({1:1,2:2,3:3,4:4,5:7,6:10,7:9,8:10,9:1,10:24,11:10,12:10,13:12,edu_basic:24,edu_higher:24})[e.id]??1;
function timeline(kp,natal,charts,start,end,get,bb,tp,annualAt,birthAt){
 const rows=[],summary=[],E=root.SARVATOBHADRA_ENGINE,I=root.INTEGRATED_EVENT_TIMING;
 for(const e of kp?.events??[]){const ws=(e.windows??[]).filter(w=>w.start<end&&w.end>start&&w.end>w.start);summary.push({id:e.id,name:e.name,promise:e.promise?.matched===true,known:e.promise?.status!=='undetermined',windows:ws.length});
 for(const w of ws){const a=Math.max(start,w.start),b=Math.min(end,w.end),mid=Math.floor((a+b)/2),d=topical(e),c=charts[d],tr=get(mid),lords=[w.md,w.ad,w.pd],active=lords.map((g,i)=>({lord:g,level:['MD','AD','PD'][i],houses:lordHouses(c,g)}));
 const ns=active.flatMap(x=>inter(x.houses,e.core).map(h=>x.level+' '+x.lord+' H'+h)),nc=active.flatMap(x=>inter(x.houses,e.competing).map(h=>x.level+' '+x.lord+' H'+h));
 const slow=['Jupiter','Saturn','Rahu','Ketu'].map(g=>({g,h:house(V().segment(tr[g].sid,d).sign,c.asc)})),ds=slow.filter(x=>e.core.includes(x.h)).map(x=>x.g+' H'+x.h),dc=slow.filter(x=>e.competing.includes(x.h)).map(x=>x.g+' H'+x.h);
 const fast=I?.transitCheck({positions:tr,source:'Window midpoint'},kp.profiles,e,lords),ann=annualAt?I?.annualCheck(annualAt(mid),e):null,ap=annualPeriod(tp,mid,d),tpLord=ap?.chain?.[0]?.lord,tpH=lordHouses(ap?.chart,tpLord),ts=inter(tpH,e.core),tc=inter(tpH,e.competing);
 const before=get(mid-H/2),after=get(mid+H/2),measured=Object.fromEntries(G.map(g=>[g,{...tr[g],speed:delta(after[g].sid,before[g].sid)*24}]));
 const sa=E?.evaluate({natal:natal.planets,asc:natal.asc,transits:measured,dasha:active,options:{nature:'natural',motion:'measured'}}),relevant=(sa?.evidence??[]).filter(x=>x.houses?.some(h=>e.core.includes(h))&&x.mechanism==='Vedha');
 const uniq=(k)=>[...new Set(relevant.filter(x=>x.nature===k).map(x=>x.planet+' → '+x.target))],ss=uniq('supportive'),sc=uniq('challenging');
 const contacts=(bb?.windows??[]).filter(x=>x.start<b&&x.end>a).map(x=>({planet:x.planet,type:x.type,start:Math.max(a,x.start),end:Math.min(b,x.end)}));
 const supporting=ns.length||ds.length||ss.length||ts.length||fast?.matched||ann?.matched,competing=nc.length||dc.length||sc.length||tc.length||w.status==='mixed'||fast?.status==='mixed'||['mixed','challenging'].includes(ann?.status);
 const incomplete=!sa||sa.status==='unavailable'||!ap||!ann||['undetermined',undefined].includes(fast?.status)||ann.status==='undetermined';
 const tone=competing?(supporting?'mixed':'challenging'):incomplete?'undetermined':supporting?'supportive':'neutral';
 const q=project(natal,d),clocks=P().eligible(q).filter(x=>x.eligible===true).map(x=>({name:x.name,chain:P().period(x.key,q.planets.Moon.sid,birthAt,mid,3)?.chain.map(y=>y.lord)??[]})),psa=F(birthAt)?P().psa(natal,birthAt,mid,mid+DAY)?.current:null;
 rows.push({id:e.id,name:e.name,start:a,end:b,mid,d,core:e.core,chain:lords,kp:w.status,tone,incomplete,ns,nc,ds,dc,fast:fast?.status??'undetermined',annual:ann?.status??'undetermined',tpLord,ts,tc,ss,sc,contacts,clocks,psa:psa?{star:psa.star,hits:psa.hits}:null,binduCoverage:!!bb&&b<=bb.end});}}
 return {summary,rows:rows.sort((a,b)=>a.start-b.start||a.name.localeCompare(b.name))};
}
function build(natal,{at,reference,end,birth,charts,kp,transits,provider,ascAt,annualAt}){
 if(!V()||!P()||!F(reference)||reference<at||end<=reference)return null;
 const get=cacheProvider(provider),errors={},tryIt=(k,fn)=>{try{return fn();}catch(e){errors[k]=String(e.message||e);return null;}},limit=Math.min(end,reference+90*DAY),tr=transits??get(reference);
 const div=tryIt('Divisional clocks',()=>divClocks(natal,at,reference)),bb=tryIt('Bindu windows',()=>binduWindows(natal,reference,limit,get)),tp=tryIt('Tithi Pravesha',()=>tithiReturns(natal,at,reference,limit,get,ascAt)),kt=tryIt('Kota',()=>kota(natal,tr)),s=tryIt('Sanghatta',()=>sanghatta(natal,tr)),tl=tryIt('Timeline',()=>timeline(kp,natal,charts,reference,limit,get,bb,tp,annualAt,at));
 const tpSummary=tp?{mode:tp.mode,target:tp.target,birthMonth:tp.birthMonth,ambiguous:tp.ambiguous,returns:tp.returns,current:tp.current?{at:tp.current.at,end:tp.current.end,phaseError:tp.current.phaseError,active:annualPeriod(tp,reference,1)?.chain??[],topic:DS.map(d=>{const a=annualPeriod(tp,reference,d);return {d,theme:themes[d],chain:a?.chain??[],houses:lordHouses(a?.chart,a?.chain[0]?.lord)};})}:null}:null;
 return {reference,end:limit,requestedEnd:end,offset:Number(birth?.utcOff)||0,div,bb,tp:tpSummary,kota:kt,sanghatta:s,timeline:tl,errors};
}
const esc=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),fmt=(t,o)=>F(t)?new Date(t+o*H).toISOString().slice(0,16).replace('T',' '):'—',p=x=>'<p>'+esc(x)+'</p>',h=x=>'<h3>'+esc(x)+'</h3>',list=a=>a?.length?a.join(' · '):'None';
const badge=(tone,text)=>'<span class="a68badge a68-'+(['supportive','challenging','mixed','neutral','undetermined'].includes(tone)?tone:'undetermined')+'">'+esc(text??tone)+'</span>';
const table=(head,rows)=>'<div class="a68table" tabindex="0"><table><thead><tr>'+head.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((x,i)=>i===0?'<th scope="row">'+x+'</th>':'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>',t=(head,rows)=>table(head,rows.map(r=>r.map(esc))),det=(a,b)=>'<details><summary>'+esc(a)+'</summary>'+b+'</details>';
function render(r){
 if(!r)return p('Unified timing unavailable.');
 const date=x=>fmt(x,r.offset),dateSec=x=>F(x)?new Date(x+r.offset*H).toISOString().slice(0,19).replace('T',' '):'—',chain=q=>q?.map(x=>x.lord).join(' / ')||'—',names={supportive:'Supportive context',challenging:'Competing context',mixed:'Mixed context',neutral:'Context only',undetermined:'Incomplete'};
 const rows=r.timeline?.rows??[],summary=r.timeline?.summary??[];
 let out=h('Candidate event windows — results first')+p('Selected interval '+date(r.reference)+' → '+date(r.end)+' exclusive, UTC'+(r.offset>=0?'+':'')+r.offset+'. '+(r.end<r.requestedEnd?'Near-term scan capped at 90 days. ':'')+'Existing KP matches only; other methods are sampled at the midpoint. Not event dates or probabilities.');
 out+=table(['Activity','Candidate interval','Context','KP MD / AD / PD','Midpoint cross-check'],rows.map(x=>[esc(x.name),esc(date(x.start)+' → '+date(x.end)),badge(x.tone,names[x.tone]+(x.incomplete?' · partial':'')),esc(x.chain.join(' / ')+' · '+x.kp),esc('D'+x.d+' · KP transit '+x.fast+' · Mudda '+x.annual+' · TP '+(x.tpLord??'unavailable'))]));
 if(rows.length){const width=r.end-r.reference;out+='<div class="a68table"><table><thead><tr><th>Activity</th><th>Timeline · '+esc(date(r.reference).slice(0,10))+' to '+esc(date(r.end).slice(0,10))+'</th></tr></thead><tbody>'+rows.map(x=>'<tr><th>'+esc(x.name)+'</th><td><div style="position:relative;height:25px;background:#edf2f5;border-radius:4px;min-width:260px"><span title="'+esc(date(x.start)+' – '+date(x.end))+'" style="position:absolute;top:3px;bottom:3px;left:'+((x.start-r.reference)/width*100).toFixed(4)+'%;width:'+((x.end-x.start)/width*100).toFixed(4)+'%;border-radius:3px;background:'+({supportive:'#22835f',mixed:'#c89232',challenging:'#ae5353',neutral:'#788999',undetermined:'#a8b4bf'}[x.tone]??'#a8b4bf')+'"></span></div></td></tr>').join('')+'</tbody></table></div>';}
 if(!rows.length)out+=p('No registered KP candidate windows in the bounded range; this does not establish absence of events.');
 for(const x of rows)out+=det(x.name+' · '+date(x.start)+' — evidence details',p('Midpoint '+date(x.mid)+'; D'+x.d+' core '+x.core.map(h=>'H'+h).join(', '))+t(['Source','Supporting','Competing'],[['Varga active lords',list(x.ns),list(x.nc)],['Slow varga transit',list(x.ds),list(x.dc)],['SBC core-house Vedha',list(x.ss),list(x.sc)],['TP MD '+(x.tpLord??'unavailable'),x.tpLord?list(x.ts.map(h=>'H'+h)):'Unavailable',x.tpLord?list(x.tc.map(h=>'H'+h)):'Unavailable']])+p('Conditional clocks at midpoint (separate context): '+(x.clocks?.map(c=>c.name+' '+c.chain.join('/')).join('; ')||'None eligible'))+p('Progressed Saturn: '+(x.psa?x.psa.star+' · '+(x.psa.hits.map(v=>v.target+' '+v.direction).join('; ')||'no listed anchor hits'):'Unavailable'))+p('Bindu overlaps (general contacts, not event-specific): '+x.contacts.length+'; coverage '+(x.binduCoverage?'full':'incomplete'))+t(['Planet','Contact','Overlap from','Overlap until'],x.contacts.slice(0,12).map(c=>[c.planet,c.type,date(c.start),date(c.end)]))+(x.contacts.length>12?p('First 12; full Bindu table below.'):''));
 out+=det('All registered events · promise and coverage',table(['Event','KP promise','Candidate windows (max 3)'],summary.map(x=>[esc(x.name),badge(x.known?(x.promise?'supportive':'neutral'):'undetermined',x.known?(x.promise?'Matched':'Not matched'):'Unavailable'),esc(x.windows)])));
 out+=h('Divisional conditional Dasha clocks')+p('Use the projected Moon, projected Hora and nested Navamsa of D4, D7, D9, D10, D12 and D24. Angular balances; no automatic best-clock selection.')+(r.div??[]).map(d=>det('D'+d.d+' · '+d.theme+' · '+d.rows.filter(x=>x.eligible===true).length+' eligible',p('Projected Moon '+d.moon.toFixed(3)+'° · '+d.star+'; Vimshottari '+chain(d.vim))+table(['Clock','Eligibility','Reason','MD / AD / PD','PD interval'],d.rows.map(x=>[esc(x.name),badge(x.eligible===true?'supportive':x.eligible===false?'neutral':'undetermined',x.eligible===true?'Eligible':x.eligible===false?'Not eligible':'Undetermined'),esc(x.reason),esc(chain(x.chain)),esc(x.chain[2]?date(x.chain[2].start)+' → '+date(x.chain[2].end):'—')])))).join('');
 if(r.tp){const q=r.tp.current;out+=h('Tithi Pravesha — annual lunar return')+p('Natal elongation '+r.tp.target.toFixed(5)+'°; tropical sign of previous new moon. Birth location used for annual ascendant. Vimshottari compressed to return-to-return duration; not Mudda.')+(q?p('Current period '+date(q.at)+' → '+date(q.end)+'; active '+chain(q.active)+'; phase residual '+q.phaseError.toFixed(6)+'°.')+t(['Topic','Annual MD / AD / PD','MD occupied / owned houses'],q.topic.map(x=>['D'+x.d+' '+x.theme,chain(x.chain),list(x.houses.map(h=>'H'+h))])):p('Containing annual return unavailable.'))+t(['Age','Return','Previous new moon','Tropical sign no.'],r.tp.returns.map(x=>[x.age,date(x.at),date(x.month.newMoon),x.month.sign+1]))+(r.tp.ambiguous.length?p('Repeated lunar month; nearest mean solar anniversary selected. Alternatives: '+r.tp.ambiguous.map(x=>x.candidates.map(date).join(' / ')).join('; ')):'');}
 if(r.bb)out+=h('Bhrigu Bindu — orb entry, exact, exit')+p('All nine planets, 1° conjunction and opposition; 3-hour brackets refined to 1 second. Unbracketed station reversals may be missed; clipped endpoints are range limits.')+t(['Planet','Contact','Entry','Exact','Exit'],r.bb.windows.map(x=>[x.planet,x.type,dateSec(x.start)+(x.startClipped?' (clipped)':''),list(x.exact.map(dateSec)),dateSec(x.end)+(x.endClipped?' (clipped)':'')]));
 if(r.kota)out+=h('Kota Chakra · reference transit')+p('Janma '+r.kota.janma+' · Kota Swami '+r.kota.swami+'; 28-star rings. Kota Paala not inferred; contact classes are not health predictions.')+table(['Fort section','Nakshatras from Janma','Reference transits'],Object.keys(RINGS).map(k=>[esc(k),esc(r.kota.cells.filter(x=>x.ring===k).map(x=>x.count+' '+x.star).join(' · ')),r.kota.planets.filter(x=>x.ring===k).map(x=>badge(x.nature,x.g+' · '+x.star+' · '+x.motion)).join(' ')||'—']));
 if(r.sanghatta)out+=h('Sanghatta Chakra · reference transit')+p('27-star mirror-pair convention; natural or phase nature, not a validated outcome score.')+table(['Natal point','Natal star','Two Vedha stars','Contacts'],r.sanghatta.map(x=>[esc(x.target),esc(x.star),esc(x.partners.join(' / ')),x.contacts.map(y=>badge(y.nature,y.g+' · '+y.star)).join(' ')||'—']));
 if(Object.keys(r.errors).length)out+=h('Incomplete calculations')+t(['Module','Reason'],Object.entries(r.errors));
 return out+p('Exploratory traditional rule evidence only. Missing data is not a negative prediction. No changes to existing ranking weights.');
}
const api=Object.freeze({project,divClocks,roots,cacheProvider,binduWindows,month,tithiReturns,annualPeriod,kota,sanghattaPairs,sanghatta,timeline,build,render});root.AGENT74_UNIFIED=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
