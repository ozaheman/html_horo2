/* Agent93: interval-first KP scan, observed SBC changes and same-point context.
 * Separate rule pathways; no interpolation of SBC or event prediction probability. */
(function(root){'use strict';
const A=()=>root.AGENT89_SIGNIFICATORS,C=()=>root.AGENT82_EVENT_CASCADE,S=()=>root.AGENT83_SYNCED_EVIDENCE,J=()=>root.AGENT92_KP_SBC;
const HOUR=3600000,DAY=24*HOUR,CAP=512,MAX_DAYS=366,PREP_CAP=256,MODES=['formula','route','anchor'],LEVELS=['AD','PD','SD'];
const N=Number.isFinite,E=x=>String(x??'Unavailable').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hs=x=>Array.isArray(x)?x.length?x.map(h=>'H'+h).join(', '):'None':'Unavailable',fmt=(t,r)=>N(t)?new Date(t+Number(r.offset)*HOUR).toISOString().slice(0,23).replace('T',' '):'Unavailable',date=(t,r)=>fmt(t,r).slice(0,10);
const MODE={formula:'Agent89 strict formula',route:'Agent82 full route',anchor:'Agent82 exploratory cusp anchor'};
const STATE={supportive:'Supportive Vedha',challenging:'Challenging Vedha',mixed:'Mixed Vedha',neutral:'No active mapped Vedha',partial:'Incomplete SBC',unavailable:'Unavailable / not sampled'};
const COLORS={supportive:['#d1fae5','#065f46'],challenging:['#fee2e2','#991b1b'],mixed:['#fef3c7','#92400e'],neutral:['#e2e8f0','#334155'],partial:['#fef3c7','#92400e'],unavailable:['#e2e8f0','#475569']};
const POLICY='Searches actual KP half-open rule intervals first. Agent89 strict formula, Agent82 full route and exploratory anchor are separate, never substituted for each other. SBC evaluates active birth-anchor Vedha at exact sampled instants (MD/AD/PD only); even at SD resolution it is not an SD activation rule. Consecutive same-state observations are a sampled span, NOT continuous support; changes are brackets between observations. A change may occur more than once between samples. Other methods are same-point house-contact context, not independent votes, calibrated probabilities or guarantees. Legal, medical and financial decisions require non-astrological evidence.';
const badge=(state,text=STATE[state]??state)=>{const c=COLORS[state]??COLORS.neutral;return '<span class="a93badge" style="background:'+c[0]+';color:'+c[1]+'">'+E(text)+'</span>';};
const mapV={1:[1,9],2:[1,2,9],3:[1,3,9],4:[1,4,16,9],5:[1,5,24,9],6:[1,9,10],7:[1,9,10],8:[1,30,9],9:[1,9,20,24],10:[1,10,9,3],11:[1,10,2,5],12:[1,9,20]};
function catalog(r,mode){
 if(mode==='formula')return A().catalog(r).filter(f=>f.kind==='timed').map(f=>({id:f.id,label:f.label,group:f.group,required:f.required,cusps:f.cusps,source:f.source,formula:f,n:A().natal(r.a89,f)}));
 return (r.a82?.compiled??[]).filter(c=>!c.recordOnly).map(c=>({id:'route:'+c.route.id,label:c.route.label,group:c.route.group,required:c.route.core,cusps:[c.route.cusp],source:c.route.source,c,n:c.natal}));
}
const natalOK=(x,mode)=>mode==='anchor'?x.n.anchor===true:x.n.full===true;
function cells(tree,start,end,level){
 // Do not re-anchor PD/SD fractions. At AD resolution retain PD divisions for the SBC active-lord scope.
 const a=C().partitions(tree,start,end);if(level==='SD')return a;
 const out=[];for(const w of a){const p=out.at(-1);if(p&&p.mdStart===w.mdStart&&p.adStart===w.adStart&&p.pdStart===w.pdStart&&p.end===w.start)p.end=w.end;else out.push({...w});}return out;
}
function plan(r,opt){
 const {start,end,level='SD',mode='formula',ids=null,hours=24}=opt;
 if(r?.a82?.status!=='calculated'||r?.a89?.status!=='calculated')return {error:'Complete KP natal and Dasha tree required.'};
 if(!N(start)||!N(end)||end<=start||start<r.a82.min||end>r.a82.max||end-start>MAX_DAYS*DAY)return {error:'Choose a valid range within the birth tree, up to 366 days.'};
 if(!MODES.includes(mode)||!LEVELS.includes(level)||![3,6,12,24,48].includes(hours))return {error:'Invalid scan method or sampling interval.'};
 const all=catalog(r,mode),items=all.filter(x=>!ids||ids.includes(x.id)),eligible=items.filter(x=>natalOK(x,mode));
 const ws=cells(r.a82.tree,start,end,level),adBy=A().ads(r.a82.tree,start,end),memo=new Map(),out=[];
 const ix={AD:2,PD:3,SD:4}[level];
 function formulaGate(x,w){
  const k=x.id+'|'+w.adStart;let m=memo.get(k);
  if(!m){const a=adBy.find(v=>v.md===w.md&&v.ad===w.ad&&v.start<w.end&&w.start<v.end);if(!a)return false;const full={...a,start:a.rawStart,end:a.rawEnd};const z=A().evaluateAD(r.a89,x.formula,x.n,full),ad=!!(z.strict||z.distributed);m={ad,refs:ad&&level!=='AD'?A().refine(r.a89,x.formula,x.n,full):[]};memo.set(k,m);}
  if(!m.ad||level==='AD')return m.ad;
  const t=(w.start+w.end)/2,p=m.refs.find(p=>p.start<=t&&t<p.end);return !!(p?.pass&&(level==='PD'||p.sd.some(q=>q.start<=t&&t<q.end&&q.pass)));
 }
 for(const w of ws){const list=eligible.filter(x=>mode==='formula'?formulaGate(x,w):C().evaluate(x.c,w,mode==='anchor'?'anchor':'full').gates[ix]===true);if(list.length)out.push({...w,items:list});}
 const coverage=ws.reduce((sum,w)=>sum+w.end-w.start,0),gap=Math.max(0,end-start-coverage);
 return {start,end,level,mode,hours,cells:out,items,eligible,allCells:ws.length,gap,matchedIDs:[...new Set(out.flatMap(w=>w.items.map(x=>x.id)))],pairs:out.reduce((a,w)=>a+w.items.length,0)};
}
function schedule(p){
 // Integer ms inside half-open cell; include edge observations, regular grid and midpoint in short cells.
 const lists=p.cells.map(w=>{const a=Math.ceil(w.start),b=Math.ceil(w.end)-1;if(b<a)return [];const t=new Set([a,b,Math.floor((a+b)/2)]),step=p.hours*HOUR;for(let x=p.start+Math.ceil((a-p.start)/step)*step;x<=b;x+=step)t.add(Math.round(x));return [...t].filter(x=>x>=a&&x<=b).sort((a,b)=>a-b);});
 const times=[...new Set(lists.flat())].sort((a,b)=>a-b);return {lists,times,over:times.length>CAP};
}
const hasLive=r=>!!S()?.hasLive?.(r.a82?.evidence);
function prepared(r){const pts=Object.values(r.a82?.evidence?.prepared??{}).concat(Object.values(r.a93?.points??{}));return [...new Map(pts.filter(x=>N(x?.at)).map(x=>[Math.round(x.at),x])).values()].sort((a,b)=>a.at-b.at);}
function getPoint(r,t,live){const q=r.a93?.points?.[String(Math.round(t))];if(q&&Math.abs(q.at-t)<0.00001)return q;return S().get(r.a82.evidence,t,live);}
function prepare(r){
 // Called by the standalone generator only, not by the calculator's initial report.
 const start=r.a82.start,end=Math.min(r.a82.end,start+90*DAY),ws=C().partitions(r.a82.tree,start,end),p={start,end,hours:24,cells:ws},times=schedule(p).times,existing=prepared(r),points={};
 for(const t of times.slice(0,PREP_CAP)){if(existing.some(x=>x.at===t))continue;const q=S().get(r.a82.evidence,t,true);if(q&&q.at===t)points[String(t)]=q;}
 return {start,end,points,requested:times.length,retained:Object.keys(points).length,capped:times.length>PREP_CAP};
}
function classify(r,x,pt,w,t){const kp=C().active(r.a82.tree,t);if(!pt||pt.at!==t||!kp||['md','ad','pd','sd'].some(k=>pt.period?.[k]!==kp[k])||kp.md!==w.md||kp.ad!==w.ad||kp.pd!==w.pd)return J().classify(true,null,x.required);return J().classify(true,pt.sbc,x.required);}
function assemble(r,p,lists,points,live){
 const rows=[],changes=[],used=new Set();let observed=0,missing=0,maxGap=0;
 for(let i=0;i<p.cells.length;i++){
  const w=p.cells[i],ts=lists[i],available=ts.filter(t=>points.get(t)?.at===t&&points.get(t)?.sbc);for(const t of available)used.add(t);if(available.length){maxGap=Math.max(maxGap,available[0]-w.start,w.end-available.at(-1),...available.slice(1).map((t,j)=>t-available[j]));}else maxGap=Math.max(maxGap,w.end-w.start);
  for(const item of w.items){
   const vals=ts.map(t=>({t,j:classify(r,item,points.get(t),w,t)}));let prev=null,run=null;
   if(!vals.length){rows.push({item,w,state:'unavailable',first:null,last:null,count:0,plus:0,minus:0,change:null});missing++;continue;}
   for(const v of vals){
    if(v.j.state==='unavailable')missing++;else observed++;
    if(!run||v.j.state!==run.state){
     const change=prev&&prev.j.state!==v.j.state&&!['partial','unavailable'].includes(prev.j.state)&&!['partial','unavailable'].includes(v.j.state)?{lo:prev.t,hi:v.t,from:prev.j.state,to:v.j.state}:null;
     if(change)changes.push({item,w,...change});
     run={item,w,state:v.j.state,first:v.t,last:v.t,count:0,plus:0,minus:0,change};rows.push(run);
    }
    run.last=v.t;run.count++;run.plus=Math.max(run.plus,v.j.positive);run.minus=Math.max(run.minus,v.j.negative);prev=v;
   }
  }
 }
 rows.sort((a,b)=>(a.first??a.w.start)-(b.first??b.w.start)||a.item.label.localeCompare(b.item.label));
 const states=Object.fromEntries(Object.keys(STATE).map(k=>[k,rows.filter(x=>x.state===k).length]));
 return {p,rows,changes,points,live,observed,missing,maxGap,distinct:used.size,states};
}
function scanPrepared(r,p){
 if(p.error)return p;const pts=prepared(r),points=new Map(pts.map(q=>[q.at,q])),lists=p.cells.map(w=>pts.filter(q=>q.at>=w.start&&q.at<w.end).map(q=>q.at));return assemble(r,p,lists,points,false);
}
async function scanLive(r,p,progress=()=>{},cancel=()=>false){
 if(p.error)return p;if(!hasLive(r))return scanPrepared(r,p);
 const x=schedule(p);if(x.over)return {error:'Scan requires '+x.times.length+' unique observation times (limit '+CAP+'). Shorten the range, select fewer activities or choose a coarser cadence.'};
 const points=new Map();for(let i=0;i<x.times.length;i++){if(cancel())return {error:'Scan cancelled.'};const t=x.times[i],q=getPoint(r,t,true);if(q&&q.at===t)points.set(t,q);if(i%4===0){progress(i+1,x.times.length);await new Promise(resolve=>setTimeout(resolve,0));}}
 progress(x.times.length,x.times.length);return assemble(r,p,x.lists,points,true);
}
function context(r,item,w,pt){
 if(!pt)return [];
 const c=r.a82.compiled.find(c=>!c.recordOnly&&'route:'+c.route.id===item.id),period=C().active(r.a82.tree,pt.at);
 if(!period)return [];
 const anchors=c?[c]:item.cusps.map(h=>({route:{id:item.id,cusp:h,core:item.required,vargas:mapV[h]??[1,9]}}));
 return anchors.map(c=>({h:c.route.cusp,v:S().evidence(r.a82.evidence,pt,c,period,pt.at)}));
}
async function refineChange(r,row){
 const bracket=row.change;if(!bracket||!hasLive(r))return {error:'Live ephemeris and an observed change are required.'};
 let {lo,hi,from,to}=bracket,steps=0;
 while(hi-lo>15*60000&&steps<16){
  const t=Math.floor((lo+hi)/2),pt=getPoint(r,t,true),j=classify(r,row.item,pt,row.w,t);
  if(['partial','unavailable'].includes(j.state))return {lo,hi,from,to,steps,partial:true};
  if(j.state===from){lo=t;}else{hi=t;to=j.state;}steps++;await new Promise(x=>setTimeout(x,0));
 }
 return {lo,hi,from,to,steps};
}
const period=(w,level)=>[w.md,w.ad,w.pd,...(level==='SD'?[w.sd]:[])].join(' / ');
const duration=ms=>ms>=DAY?(ms/DAY).toFixed(1)+' days':(ms/HOUR).toFixed(1)+' h';
function table(headers,rows){return '<div class="a93scroll"><table><thead><tr>'+headers.map(h=>'<th>'+E(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';}
function metrics(z,r){if(z.error)return '<p>'+E(z.error)+'</p>';return '<div class="a93metrics">'+[['Natal rules met',z.p.eligible.length+' / '+z.p.items.length],['KP-matching activities',z.p.matchedIDs.length],['KP cell × activity',z.p.pairs],['Supportive sampled spans',z.states.supportive],['Observed SBC changes',z.changes.length],['Distinct sampled points',z.distinct]].map(([k,v])=>'<div><strong>'+E(v)+'</strong><small>'+E(k)+'</small></div>').join('')+'</div><p><strong>'+E(MODE[z.p.mode])+' · '+E(z.p.level)+'</strong> · '+E(fmt(z.p.start,r)+' → '+fmt(z.p.end,r))+' (end exclusive) · '+E(z.live?'Live sampled ephemeris':'Prepared observations only')+' · '+z.observed+' formula-point classifications; '+z.missing+' unavailable / unsampled entries. Largest observed-sample gap inside candidate cells: '+E(duration(z.maxGap))+'. '+(z.p.gap>1?'Dasha tree gaps total '+E(duration(z.p.gap))+'. ':'')+'Times use the profile UTC offset '+E(r.offset)+'.</p>'+(z.p.mode==='anchor'?'<p class="a93warn">Exploratory anchor pathway — not a complete natal promise. It is kept separate from both strict pathways.</p>':'')+(!z.p.cells.length?'<p class="a93warn">No candidate intervals meet this pathway in the selected range. Select a different period or explicitly compare the exploratory anchor pathway; no result is promoted automatically.</p>':'');}
function detail(r,row,x){
 const pt=row.first==null?null:x.points.get(row.first);if(!pt)return '<p>No exact point available for this sampled span.</p>';
 const j=classify(r,row.item,pt,row.w,row.first),ctx=context(r,row.item,row.w,pt);
 return '<h3>'+E(row.item.label)+'</h3>'+(root.AGENT94_EVIDENCE?.compact(true,j,x.p.mode)??'')+'<p>'+E(fmt(row.first,r))+' · '+badge(j.state)+' · Required '+E(hs(row.item.required))+' · '+E(row.item.source)+'</p><p>Context below corresponds only to the first observed point of this span. Peak counts in the timeline are not combined votes.</p>'+table(['Planet','Vedha target / direction','Nature / Dasha','Required-house contacts'],j.rows.map(v=>[E(v.planet),E(v.target+' / '+v.direction),E(v.nature+' / '+v.dasha),E(hs(v.mapped))]))+(j.gaps.length?'<p>'+E(j.gaps.join('; '))+'</p>':'')+ctx.map(({h,v})=>v?'<h4>Focal cusp H'+h+'</h4>'+table(['Context family','Same-instant evidence (not directional votes)'],[
 ['D1 Jupiter / Saturn / nodes',v.d1?E(v.d1.map(g=>g.g+' '+hs(g.lagna)).join(' · ')):'Unavailable'],
 ['Topical divisional transits',v.divs?E(v.divs.map(d=>'D'+d.d+': '+(d.rows.filter(g=>g.supported).map(g=>g.g+' H'+g.h).join(', ')||'No slow contact')).join(' · ')):'Unavailable'],
 ['BNN chains',v.bnn?E(v.bnn.lords?.filter(q=>q.hit).map(q=>q.level+' '+q.lord).join(', ')||'No Dasha chain contact')+'; Jupiter/Saturn same-sign focal contacts '+(v.bnn.contacts==null?'Unavailable':v.bnn.contacts.filter(q=>['Jupiter','Saturn'].includes(q.g)&&q.relation==='Same sign').length):'Unavailable'],
 ['Jaimini / Karakamsha',v.jaimini?.chara?E('Chara '+v.jaimini.chara.sign+' '+hs(v.jaimini.chara.contact)):'Chara unavailable'],
 ['AD Karakamsha',v.jaimini?.kar?E('D9 '+(v.jaimini.kar.d9?'core contact':'no core contact')+' / D1 projected '+(v.jaimini.kar.projected?'core contact':'no core contact')):'Unavailable'],
 ['Varshaphala / Mudda',v.annual?E(v.annual.rows.map(a=>a.role+' '+a.lord+' H'+a.house+(a.hit?' (core)':'')).join(' · ')):'Unavailable'],
 ['Ashtakavarga',v.av?E(v.av.core.map(a=>'H'+a.h+': '+a.sav+' bindus').join(' · ')):'Unavailable'],
 ['Missing evidence',E(v.missing.join(' · ')||'None flagged')]
 ]):'<p>Context unavailable for H'+h+'.</p>').join('')+(row.change?'<p>Observed change bracket: '+E(fmt(row.change.lo,r)+' → '+fmt(row.change.hi,r)+' · '+STATE[row.change.from]+' → '+STATE[row.change.to])+'</p>'+(hasLive(r)?'<button type="button" data-a93="refine">Narrow this observed change to 15 minutes</button><div data-a93="refined"></div>':'<small>Live app required for additional exact observations.</small>'):'');
}
function csv(z){const q=x=>'"'+String(x??'').replace(/"/g,'""')+'"',utc=x=>N(x)?new Date(x).toISOString():'';
 return [['mode','level','activity','required houses','MD','AD','PD','SD (selected level only)','KP cell start UTC','KP cell end exclusive UTC','first observed UTC','last observed UTC','observations','SBC state','max supportive contacts','max challenging contacts','change bracket A UTC','change bracket B UTC'],...z.rows.map(x=>[z.p.mode,z.p.level,x.item.label,hs(x.item.required),x.w.md,x.w.ad,x.w.pd,z.p.level==='SD'?x.w.sd:'',utc(x.w.start),utc(x.w.end),utc(x.first),utc(x.last),x.count,x.state,x.plus,x.minus,utc(x.change?.lo),utc(x.change?.hi)])].map(a=>a.map(q).join(',')).join('\r\n');}
function printReport(r){return '<p>'+E(POLICY)+'</p><p>Open this interactive section to choose activity, pathway, date range and resolution. Date/period gates are evaluated before the shared ephemeris scan. Standalone observations are finite; the full calculator can sample arbitrary dates within the tree.</p>';}
function frame(r){
 if(r?.a82?.status!=='calculated'||r?.a89?.status!=='calculated')return '<p>Complete KP and Dasha tree unavailable.</p>';
 return '<div data-a93-root><style>.a93metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin:12px 0}.a93metrics>div{padding:12px;border:1px solid #bac6d7;border-radius:8px;background:#f8fafc;color:#1e293b}.a93metrics strong{display:block;font-size:19px}.a93metrics small{color:#475569}.a93controls{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end}.a93controls label{display:flex;flex-direction:column;gap:4px;font-size:12px}.a93controls select{max-width:280px}.a93scroll{overflow:auto;max-width:100%;margin:10px 0}.a93scroll table{width:100%;font-size:13px;border-collapse:collapse}.a93scroll th{background:#e8eef7;color:#152c4a;text-align:left;white-space:nowrap}.a93scroll td,.a93scroll th{padding:8px;border-bottom:1px solid #cbd5e1;vertical-align:top}.a93badge{display:inline-block;padding:4px 7px;border-radius:6px;font-size:12px;font-weight:650}.a93warn{border-left:3px solid #d97706;padding:8px 10px;background:#fef3c7;color:#78350f}.a93detail{border:1px solid #bbc6d5;padding:12px;border-radius:8px;margin-top:10px}.a93controls button{min-height:30px}</style><p>'+E(POLICY)+'</p><div class="a93controls"><label>KP pathway<select data-a93="mode">'+MODES.map(m=>'<option value="'+m+'">'+E(MODE[m])+'</option>').join('')+'</select></label><label>Activity<select data-a93="activity"></select></label><label>From (profile local)<input type="date" data-a93="from" value="'+date(r.a82.start,r)+'"></label><label>To (inclusive day)<input type="date" data-a93="to" value="'+date(Math.min(r.a82.end,r.a82.start+90*DAY)-1,r)+'"></label><label>KP level<select data-a93="level">'+LEVELS.map(l=>'<option '+(l==='SD'?'selected':'')+'>'+l+'</option>').join('')+'</select></label><label>Live sample spacing<select data-a93="hours">'+[3,6,12,24,48].map(h=>'<option '+(h===24?'selected':'')+' value="'+h+'">'+h+' h</option>').join('')+'</select></label><button type="button" data-a93="run">Find candidate periods</button><button type="button" data-a93="cancel">Cancel</button></div><p><small>'+E(hasLive(r)?'Live scan: capped at '+CAP+' distinct exact observations per search.':'Standalone: fixed prepared observations only; spacing does not create new samples. The full app supports live scans.')+'</small></p><div data-a93="progress" role="status"></div><div data-a93="summary"></div><div class="a93controls"><label>SBC filter<select data-a93="filter"><option value="all">All states</option>'+Object.keys(STATE).map(s=>'<option value="'+s+'">'+E(STATE[s])+'</option>').join('')+'<option value="changes">Observed changes only</option></select></label><button type="button" data-a93="prev">Previous</button><span data-a93="page"></span><button type="button" data-a93="next">Next</button><button type="button" data-a93="export">Export all sampled rows CSV</button></div><div data-a93="results"></div><div class="a93detail" data-a93="detail"></div></div>';
}
function bind(host,r){
 const box=host.querySelector('[data-a93-root]');if(!box)return;const q=k=>box.querySelector('[data-a93="'+k+'"]');let seq=0,z=null,page=0,shown=[];
 const parse=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)?Date.parse(s+'T00:00:00Z')-r.offset*HOUR:NaN;
 function activities(){const cats=catalog(r,q('mode').value);q('activity').innerHTML='<option value="all">All registered timed activities</option>'+cats.map(x=>'<option value="'+E(x.id)+'">'+E(x.label+(natalOK(x,q('mode').value)?' · natal gate met':''))+'</option>').join('');q('activity').value='all';}
 function paint(){
  const filter=q('filter').value;shown=z?.rows?.filter(row=>filter==='all'||filter==='changes'&&row.change||row.state===filter)??[];
  const count=Math.max(1,Math.ceil(shown.length/40));page=Math.max(0,Math.min(page,count-1));q('page').textContent=(page+1)+' / '+count+' · '+shown.length+' rows';q('prev').disabled=page===0;q('next').disabled=page>=count-1;
  q('results').innerHTML=table(['Activity','Exact KP cell (end exclusive)','Observed first → last','SBC result','Change / evidence'],shown.slice(page*40,page*40+40).map((row,i)=>[E(row.item.label)+'<small style="display:block">'+E(hs(row.item.required))+'</small>',E(fmt(row.w.start,r)+' → '+fmt(row.w.end,r))+'<small style="display:block">'+E(period(row.w,z.p.level))+'</small>',row.first===null?'Not sampled':E(fmt(row.first,r)+' → '+fmt(row.last,r))+'<small style="display:block">'+row.count+' observed points</small>',badge(row.state)+'<small style="display:block">Peak '+row.plus+' support / '+row.minus+' challenge</small>',(row.change?'<small style="display:block">'+E(STATE[row.change.from]+' → '+STATE[row.change.to])+'</small>':'')+'<button type="button" data-a93-row="'+(page*40+i)+'">Inspect sample</button>']));
 }
 async function run(){
  const token=++seq;q('run').disabled=true;q('progress').textContent='Finding KP cells…';q('detail').innerHTML='';z=null;page=0;paint();
  const start=Math.max(r.a82.min,parse(q('from').value)),end=Math.min(r.a82.max,parse(q('to').value)+DAY),mode=q('mode').value,id=q('activity').value;
  const p=plan(r,{start,end,mode,level:q('level').value,hours:Number(q('hours').value),ids:id==='all'?null:[id]});
  try{const result=hasLive(r)?await scanLive(r,p,(i,n)=>{if(token===seq)q('progress').textContent='Sampling exact instants '+i+' / '+n;},()=>token!==seq):scanPrepared(r,p);if(token!==seq)return;z=result;q('summary').innerHTML=metrics(z,r);q('progress').textContent=z.error?'Scan not completed.':'Scan complete.';paint();}catch(e){if(token===seq)q('summary').textContent='Scan unavailable: '+String(e.message||e);}finally{if(token===seq)q('run').disabled=false;}
 }
 q('mode').addEventListener('change',activities);q('run').onclick=run;q('cancel').onclick=()=>{seq++;q('run').disabled=false;q('progress').textContent='Scan cancelled.';};q('filter').addEventListener('change',()=>{page=0;paint();});q('prev').onclick=()=>{page--;paint();};q('next').onclick=()=>{page++;paint();};
 q('export').onclick=()=>{if(!z?.rows)return;const url=URL.createObjectURL(new Blob([csv(z)],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='KP_SBC_sampled_timeline.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),0);};
 box.addEventListener('click',ev=>{const b=ev.target.closest('[data-a93-row]');if(!b)return;const row=shown[Number(b.dataset.a93Row)];if(!row)return;q('detail').innerHTML=detail(r,row,z);const btn=q('refine');if(btn)btn.onclick=async()=>{btn.disabled=true;const out=q('refined');try{const v=await refineChange(r,row);out.textContent=v.error??('Observed transition narrowed to '+fmt(v.lo,r)+' → '+fmt(v.hi,r)+' ('+duration(v.hi-v.lo)+'). '+STATE[v.from]+' → '+STATE[v.to]+'. '+(v.partial?'Further evidence unavailable. ':'')+'Not necessarily the first or only transition.');}catch(e){out.textContent=String(e.message||e);}finally{btn.disabled=false;}};});
 activities();if(!hasLive(r)){q('hours').disabled=true;run();}return {run,cancel:()=>{seq++;},print:()=>z?.rows?metrics(z,r)+table(['Activity','KP cell','First / last observed','SBC'],z.rows.map(row=>[E(row.item.label),E(fmt(row.w.start,r)+' → '+fmt(row.w.end,r)),E(row.first==null?'Not sampled':fmt(row.first,r)+' → '+fmt(row.last,r)),badge(row.state)])):printReport(r)};
}
root.AGENT93_TIMING=Object.freeze({POLICY,MODE,STATE,CAP,plan,cells,schedule,prepare,prepared,scanPrepared,scanLive,refineChange,context,metrics,detail,csv,frame,bind,printReport,hasLive});
})(typeof window!=='undefined'?window:globalThis);
