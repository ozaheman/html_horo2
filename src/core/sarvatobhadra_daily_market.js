/* Agent 18 — daily symbolic evidence + dated market observations.
 * Distinguish planet nature, SBC contact summaries, and actual price direction.
 * No price projection or trading recommendations.
 */
(function(root){
'use strict';
const E=root.SARVATOBHADRA_ENGINE;
const PLANETS=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const DAY=86400000;
const PALETTE=Object.freeze({
 supportive:{label:'Benefic / supportive',grade:'Good / supportive',fg:'#86efac',bg:'#164e36',ray:'#52d987'},
 challenging:{label:'Malefic / challenging',grade:'Bad / challenging',fg:'#fecaca',bg:'#6b2634',ray:'#f87171'},
 neutral:{label:'Neutral',grade:'Neutral',fg:'#e2e8f0',bg:'#39475b',ray:'#a7b4c7'},
 mixed:{label:'Mixed',grade:'Mixed',fg:'#fde68a',bg:'#684b1c',ray:'#eab946'},
 conditional:{label:'Conditional',grade:'Conditional',fg:'#ddd6fe',bg:'#49376b',ray:'#bca6fa'},
 undetermined:{label:'Unknown / incomplete',grade:'Not evaluated',fg:'#cbd5e1',bg:'#374151',ray:'#79899e'}
});
const tone=x=>Object.hasOwn(PALETTE,x)?x:'undetermined';
function summarize(rows,complete=true){
 const count={supportive:0,challenging:0,neutral:0,mixed:0,conditional:0,undetermined:0};
 for(const e of rows)count[tone(e.nature)]++;
 const grade=!complete||count.undetermined?'undetermined':count.mixed||count.supportive&&count.challenging?'mixed':count.supportive?'supportive':count.challenging?'challenging':count.conditional?'conditional':count.undetermined?'undetermined':'neutral';
 return {grade,count,total:rows.length,meaning:!complete?'Required inputs are missing; no directional label.':!rows.length?'No qualifying observed contact; not a prediction of absence.':'Traditional observed contact classification, not a forecast.'};
}
function dailyAreas(report){
 const complete=report?.status!=='unavailable'&&Array.isArray(report?.evidence)&&!report.missingTransit?.length&&!report.missingNatal?.length&&report.dasha?.some(d=>d.level==='MD')&&PLANETS.every(p=>report.points?.some(x=>x.planet===p&&Number.isFinite(x.speed))&&report.natalPoints?.some(x=>x.planet===p));
 const rows=report?.evidence||[];
 const qualifying=rows.filter(e=>e.mechanism==='Vedha'&&e.dasha==='active');
 const areas=(report?.themes||[]).map(t=>({area:t.area,...summarize(qualifying.filter(e=>e.areas.includes(t.area)),complete)}));
 return {complete:!!complete,partialName:(report?.anchors||[]).filter(a=>a.cell).length<5,overall:summarize(qualifying,complete),areas,active:rows.filter(x=>x.dasha==='active').length,qualifying:qualifying.length,
  moon:report?.points?.find(x=>x.planet==='Moon')?.name||null,moonPada:report?.points?.find(x=>x.planet==='Moon')?.pada||null,dasha:report?.dasha||[]};
}
function civilDay(date,offsetHours){
 if(typeof date!=='string'||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(date)||typeof offsetHours!=='number'||!Number.isFinite(offsetHours)||Math.abs(offsetHours)>14||!Number.isInteger(offsetHours*60))throw Error('Choose a valid civil date and UTC offset in minutes.');
 const start=Date.parse(date+'T00:00:00Z');
 if(!Number.isFinite(start)||new Date(start).toISOString().slice(0,10)!==date)throw Error('Invalid calendar date.');
 return start-offsetHours*3600000;
}
const counts=()=>Object.fromEntries(Object.keys(PALETTE).map(k=>[k,0]));
function aggregateGrades(grades){
 const count=counts();for(const g of grades)count[tone(g)]++;
 // Unknown samples aren't treated as neutral or positive.
 const grade=count.undetermined?'undetermined':count.mixed||count.supportive&&count.challenging?'mixed':count.supportive?'supportive':count.challenging?'challenging':count.conditional?'conditional':'neutral';
 return {grade,count,samples:grades.length};
}
async function dailySeries({date,offsetHours,days=1,owners,evaluate,interpretKP=()=>null,cancel=()=>false,onProgress=()=>{}}){
 if(![1,7,30,365].includes(days)||!Array.isArray(owners)||!owners.length||owners.length>2||new Set(owners).size!==owners.length||typeof evaluate!=='function')throw Error('Invalid daily series settings.');
 const start=civilDay(date,offsetHours),perDay=days===1?24:days===365?1:4;
 const step=DAY/perDay,out=[],yearly=new Map();let done=0;
 for(let i=0;i<days;i++){
  const day=start+i*DAY,byOwner=[];
  for(const owner of owners){
   const samples=[];
   for(let j=0;j<perDay;j++){
    if(cancel())throw Error('Daily analysis cancelled.');
    const at=day+(days===365?12*3600000:j*step),report=await evaluate(at,owner);
    const a=dailyAreas(report),kp=interpretKP(report,owner);
    samples.push({at,...a,kp:kp?.status==='calculated'?{csl:kp.csl,promise:kp.promise.passed,timing:kp.timing,matched:kp.matched,pdSupport:kp.pdSupport}:null});
    if(++done%12===0){onProgress({done,total:days*owners.length*perDay});await new Promise(r=>setTimeout(r,0));}
   }
   const names=[...new Set(samples.flatMap(s=>s.areas.map(a=>a.area)))];
   const overall=aggregateGrades(samples.map(s=>s.overall.grade)),areas=names.map(area=>({area,...aggregateGrades(samples.map(s=>s.areas.find(a=>a.area===area)?.grade||'undetermined'))}));
   const kpCounts={matched:0,notMatched:0,stopped:0,unavailable:0};
   for(const s of samples){const t=s.kp?.timing;kpCounts[t==='MD/AD rule matched'?'matched':t==='MD/AD rule not matched'?'notMatched':t?.startsWith('stopped')?'stopped':'unavailable']++;}
   byOwner.push({owner,overall,areas,kpCounts,samples,partialName:samples.some(s=>s.partialName)});
   const year=new Date(day+offsetHours*3600000).getUTCFullYear(),key=owner+'|'+year;
   const y=yearly.get(key)||{owner,year,days:0,counts:counts()};y.days++;y.counts[overall.grade]++;yearly.set(key,y);
  }
  out.push({date:new Date(day+offsetHours*3600000).toISOString().slice(0,10),start:day,end:day+DAY,owners:byOwner});
 }
 return {start,end:start+days*DAY,date,offsetHours,days,samplesPerDay:perDay,evaluated:done,rows:out,yearly:[...yearly.values()],limitations:'Discrete traditional observations only. Daily labels summarize sampled active Vedha contacts; hourly, six-hour, or noon-only sampling can miss shorter contacts. KP natal gate and MD/AD rule are reported separately; not validated outcomes.'};
}
// Reference-backed limited classification. No conflation of generic historic oil
// with crude petroleum, or generic grain with corn/soybeans. Metal proxy opt-in.
const COMMODITIES=Object.freeze({
 GOLD:{label:'Gold',stars:['Krittika','Pushya','Chitra'],scope:'Explicit gold references'},
 SILVER:{label:'Silver',stars:['Krittika','Pushya','Purva Phalguni'],scope:'Explicit silver references'},
 COPPER:{label:'Copper',stars:[],proxy:['Krittika','Rohini'],scope:'Generic metals proxy only (not copper-specific)'},
 WHEAT:{label:'Wheat',stars:['Bharani','Ashlesha','Vishakha'],scope:'Explicit wheat references'},
 COTTON:{label:'Cotton',stars:['Punarvasu'],scope:'Explicit cotton reference'},
 RICE:{label:'Rice',stars:['Ashwini','Bharani','Krittika','Pushya','Ashlesha','Uttara Phalguni','Vishakha','Anuradha'],scope:'Explicit rice references'},
 WTI:{label:'WTI crude oil',stars:[],scope:'No verified petroleum-specific star mapping'},
 BRENT:{label:'Brent crude oil',stars:[],scope:'No verified petroleum-specific star mapping'},
 GAS:{label:'Natural gas',stars:[],scope:'No verified natural-gas mapping'},
 CORN:{label:'Corn',stars:[],scope:'No exact modern corn mapping verified'},
 SOY:{label:'Soybeans',stars:[],scope:'No exact soybean mapping verified'}
});
const MAP_SOURCE='https://www.scribd.com/document/523639794/Toaz-info-Sarvatobhadra-Chakra-and-Astrological-Predictions-Chi-Ff-Pr-1a0fe16d85abbf39b29bf742bd563775';
const RAU_COMMODITY={GOLD:['Punarvasu','Pushya','Chitra','Dhanishta'],SILVER:['Punarvasu','Pushya','Purva Phalguni','Dhanishta'],COPPER:[],WHEAT:['Ashlesha','Vishakha'],COTTON:['Punarvasu','Mula'],RICE:['Krittika','Pushya','Ashlesha','Uttara Phalguni','Vishakha','Anuradha','Purva Ashadha','Uttara Bhadrapada','Ashwini']};
function commodityContacts(transits,{motion='measured',abhijit=true,metalProxy=false}={}){
 const ready=PLANETS.every(p=>Number.isFinite(transits?.[p]?.sid)&&Number.isFinite(transits?.[p]?.speed));
 const rays=[];
 if(ready)for(const planet of PLANETS){
  const pos=transits[planet],n=E.nak(pos.sid,abhijit),m=E.motion(planet,pos,transits.Sun,motion),nature=motion==='rau'?E.rauNature(planet,transits):E.naturalNature(planet,transits);
  if(motion==='rau')rays.push({planet,nature,direction:'Occupancy',source:n.gridStar,target:n.gridStar});
  for(const dir of m.dirs)for(const c of E.rays(n.gridCell,dir))if(c.type==='nakshatra')rays.push({planet,nature,direction:dir,source:n.gridStar,target:c.label});
 }
 return Object.entries(COMMODITIES).map(([symbol,spec])=>{
  const proxy=!!(metalProxy&&spec.proxy),stars=motion==='rau'?(proxy?['Krittika','Purva Bhadrapada']:RAU_COMMODITY[symbol]||spec.stars):(proxy?spec.proxy:spec.stars);
  const contacts=rays.filter(r=>stars.includes(r.target));
  // One planet/target/path evidence row; don't turn duplicated contact counts into a probability.
  return {symbol,label:spec.label,stars:[...stars],scope:motion==='rau'&&stars.length?(proxy?'Generic metals only; not copper-specific · Rau p.25':'Explicit commodity association · Rau p.25'):spec.scope,proxy,contacts,moonContacts:contacts.filter(x=>x.planet==='Moon'),...summarize(contacts,ready&&stars.length>0),mappingSource:motion==='rau'?'Rau & Choudhary, supplied PDF, printed p.25':MAP_SOURCE};
 });
}
async function commodityDaily({date,offsetHours,motion='measured',abhijit=true,metalProxy=false,evaluateSnapshot,cancel=()=>false,onProgress=()=>{}}){
 const start=civilDay(date,offsetHours);
 if(typeof evaluateSnapshot!=='function')throw Error('Commodity transit provider unavailable.');
 const samples=[];
 for(let h=0;h<24;h++){
  if(cancel())throw Error('Commodity day analysis cancelled.');
  const at=start+h*3600000,transits=await evaluateSnapshot(at);
  samples.push({at,moon:E.nak(transits?.Moon?.sid,abhijit)?.gridStar||null,commodities:commodityContacts(transits,{motion,abhijit,metalProxy})});
  if(h%6===5){onProgress({done:h+1,total:24});await new Promise(r=>setTimeout(r,0));}
 }
 return {date,offsetHours,start,end:start+DAY,samples,summary:Object.keys(COMMODITIES).map(symbol=>{
  const rows=samples.map(s=>s.commodities.find(c=>c.symbol===symbol));
  return {symbol,...aggregateGrades(rows.map(c=>c.grade)),moonContactSamples:rows.filter(c=>c.moonContacts.length).length,scope:rows[0]?.scope||COMMODITIES[symbol].scope};
 }),limitations:'Hourly symbolic commodity-star observations only; no future price, price direction, return or trading action is predicted.'};
}
const SOURCES={
 eia:'https://www.eia.gov/TODAYINENERGY/prices.php',
 wsj:'https://www.wsj.com/finance/commodities-futures/gold-rises-in-likely-technical-rebound-d041ae7a',
 copper:'https://www.brecorder.com/news/amp/40454056',
 grain:'https://www.agriculture.com/3-big-things-today-dec-17-2026-12388727'
};
const pct=(price,change)=>100*change/(price-change);
// Published, dated observations; price fields are never reused as a live feed.
// Reported day / timestamp kept, separate instrument and unit for each series.
const MARKET_SNAPSHOT=Object.freeze([
 {symbol:'WTI',series:'WTI wholesale spot',price:80.10,unit:'USD/barrel',changePct:3.0,asOf:'2026-12-16',kind:'Close',source:'EIA publication 17 Dec',url:SOURCES.eia},
 {symbol:'BRENT',series:'Brent wholesale spot',price:85.39,unit:'USD/barrel',changePct:2.5,asOf:'2026-12-16',kind:'Close',source:'EIA publication 17 Dec',url:SOURCES.eia},
 {symbol:'GAS',series:'Louisiana regional gas spot',price:3.55,unit:'USD/MMBtu',changePct:7.6,asOf:'2026-12-17',kind:'Delivery-day quote',source:'EIA publication 17 Dec',url:SOURCES.eia},
 {symbol:'GOLD',series:'COMEX December gold',price:3714.30,unit:'USD/troy oz',changePct:2.67,asOf:'2026-12-17',kind:'Settlement',source:'WSJ, 17 Dec',url:SOURCES.wsj},
 {symbol:'SILVER',series:'Silver futures reported by WSJ',price:43.322,unit:'USD/troy oz',changePct:4.7,asOf:'2026-12-17',kind:'Reported futures quote (contract unspecified)',source:'WSJ, 17 Dec',url:SOURCES.wsj},
 {symbol:'COPPER',series:'LME 3-month copper',price:11886.5,unit:'USD/metric ton',changePct:2.14,asOf:'2026-12-17',kind:'02:47 GMT intraday quote',source:'Reuters via Business Recorder, 17 Dec',url:SOURCES.copper},
 {symbol:'WHEAT',series:'March wheat futures',price:5.485,unit:'USD/bushel',changePct:pct(5.485,.0225),asOf:'2026-12-17',kind:'Overnight quote (change calculated)',source:'Successful Farming, 17 Dec',url:SOURCES.grain},
 {symbol:'CORN',series:'March CBOT corn',price:4.40,unit:'USD/bushel',changePct:pct(4.40,.0225),asOf:'2026-12-17',kind:'Overnight quote (change calculated)',source:'Successful Farming, 17 Dec',url:SOURCES.grain},
 {symbol:'SOY',series:'January soybean futures',price:12.4275,unit:'USD/bushel',changePct:pct(12.4275,.08),asOf:'2026-12-17',kind:'Overnight quote (change calculated)',source:'Successful Farming, 17 Dec',url:SOURCES.grain}
].map(Object.freeze));
const COLS=['symbol','series','price','unit','changePct','asOf','kind','source','url'];
function csvRows(raw){
 const rows=[];let cells=[],cell='',quoted=false,closed=false;
 const finish=()=>{cells.push(cell);rows.push(cells);cells=[];cell='';closed=false;};
 for(let i=0;i<raw.length;i++){const c=raw[i];
  if(quoted){if(c==='"'){if(raw[i+1]==='"'){cell+='"';i++;}else{quoted=false;closed=true;}}else cell+=c;continue;}
  if(c==='"'){if(cell||closed)throw Error('Invalid CSV quote.');quoted=true;continue;}
  if(c===','){cells.push(cell);cell='';closed=false;continue;}
  if(c==='\r'||c==='\n'){if(c==='\r'&&raw[i+1]==='\n')i++;finish();continue;}
  if(closed)throw Error('Invalid characters after CSV quote.');cell+=c;
 }
 if(quoted)throw Error('Unclosed CSV quote.');if(cell||cells.length||closed)finish();return rows.filter(r=>r.some(c=>c.trim()));
}
function parseMarketCSV(raw){
 if(typeof raw!=='string'||raw.length>2000000)throw Error('CSV too large (maximum 2 MB).');
 const rows=csvRows(raw.replace(/^\uFEFF/,'')),head=rows.shift()?.map(x=>x.trim());
 if(!head||head.join(',')!==COLS.join(','))throw Error('Use the exact CSV header: '+COLS.join(','));
 if(!rows.length||rows.length>10000)throw Error('Import 1–10,000 observations.');
 const seen=new Set();
 return rows.map((r,i)=>{
  if(r.length!==COLS.length)throw Error('CSV column count on row '+(i+2));
  const o=Object.fromEntries(COLS.map((k,j)=>[k,r[j].trim()]));
  if(!Object.hasOwn(COMMODITIES,o.symbol)||!o.series||!o.unit||!o.kind||!o.source)throw Error('Unknown commodity or missing metadata on row '+(i+2));
  civilDay(o.asOf,0);
  if(!o.price||!o.changePct||!Number.isFinite(+o.price)||!Number.isFinite(+o.changePct))throw Error('Non-numeric market data on row '+(i+2));
  if(o.url&&!/^https?:\/\/[^\s]+$/i.test(o.url))throw Error('Only HTTP(S) source URLs accepted.');
  o.price=+o.price;o.changePct=+o.changePct;
  const k=[o.symbol,o.series,o.unit,o.asOf,o.kind].join('|');if(seen.has(k))throw Error('Duplicate observation on row '+(i+2));seen.add(k);return o;
 });
}
function marketView(rows,asOf){
 const now=civilDay(asOf,0);
 // Source/instrument detail stays separate. Don't compare unmatched contracts, units or quote kinds.
 return Object.keys(COMMODITIES).map(symbol=>{
  const sorted=rows.filter(r=>r.symbol===symbol&&civilDay(r.asOf,0)<=now).sort((a,b)=>b.asOf.localeCompare(a.asOf));
  const q=sorted[0];if(!q)return {symbol,status:'unavailable',direction:'unknown',quote:null};
  const age=(now-civilDay(q.asOf,0))/DAY;
  const history=sorted.filter(r=>r.series===q.series&&r.unit===q.unit&&r.kind===q.kind&&r.source===q.source);
  const distinct=[...new Map(history.slice().reverse().map(r=>[r.asOf,r])).values()].sort((a,b)=>b.asOf.localeCompare(a.asOf));
  const older=distinct[4],five=older&&older.price!==0?100*(q.price-older.price)/Math.abs(older.price):null;
  return {symbol,alternatives:sorted.filter(r=>r.asOf===q.asOf).length,status:age>3?'stale':'dated observation',direction:q.changePct>0?'rising':q.changePct<0?'falling':'flat',quote:q,ageDays:age,fiveObservationChange:five};
 });
}
const csvTemplate=()=>[COLS.join(','),...MARKET_SNAPSHOT.map(r=>COLS.map(k=>'"'+String(r[k]).replace(/"/g,'""')+'"').join(','))].join('\n');
root.SBC_DAILY_MARKET=Object.freeze({PALETTE,tone,summarize,dailyAreas,civilDay,aggregateGrades,dailySeries,COMMODITIES,commodityContacts,commodityDaily,MARKET_SNAPSHOT,parseMarketCSV,marketView,csvTemplate,MAP_SOURCE});
})(typeof window!=='undefined'?window:globalThis);
