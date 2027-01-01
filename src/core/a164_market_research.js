/* Agent164: transparent historical SBC studies. No investment recommendation or calibrated odds. */
(function(root){'use strict';
const I=()=>root.AGENT163_INDEX,DAY=86400000,P=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
// Associations are traditional/editorial research hypotheses, not statistically validated classifications.
const sector=(label,planets,examples)=>Object.freeze({label,planets:Object.freeze(planets),examples});
const SECTORS=Object.freeze({
 bank:sector('Banking & lending',['Jupiter','Mercury','Saturn'],'Banks, credit, insurance intermediaries'),
 finance:sector('Financial services & insurance',['Jupiter','Mercury','Venus'],'Asset management, brokerage, insurers'),
 tech:sector('IT, software & electronics',['Mercury','Rahu','Ketu'],'Software, semiconductors, telecom technology'),
 telecom:sector('Telecom, media & communications',['Mercury','Rahu','Venus'],'Telecom, broadcasting, advertising'),
 energy:sector('Energy, oil & gas',['Sun','Mars','Saturn','Rahu'],'Oil, refining, gas, energy infrastructure'),
 utilities:sector('Power & utilities',['Sun','Mars','Saturn'],'Electricity, water utilities, grids'),
 metals:sector('Metals, mining & materials',['Mars','Saturn'],'Steel, copper, iron, cement'),
 construction:sector('Construction, real estate & infrastructure',['Mars','Saturn','Venus'],'Developers, architects, engineering & contractors'),
 auto:sector('Automobiles, machinery & mobility',['Venus','Mars','Saturn'],'Vehicles, manufacturing, components'),
 transport:sector('Airlines, shipping & logistics',['Moon','Mercury','Rahu'],'Air transport, logistics, travel'),
 staples:sector('Consumer staples, food & dairy',['Moon','Venus','Jupiter'],'FMCG, groceries, dairy'),
 agriculture:sector('Agriculture & agricultural commodities',['Moon','Jupiter','Saturn'],'Grain, sugar, cotton, plantations'),
 discretionary:sector('Consumer discretionary, retail & luxury',['Venus','Mercury','Moon'],'Retail, fashion, hotels, entertainment'),
 healthcare:sector('Healthcare, pharma & diagnostics',['Sun','Mars','Jupiter','Ketu'],'Hospitals, drugs, diagnostics, biotech'),
 education:sector('Education & publishing',['Jupiter','Mercury'],'Schools, training, publishing'),
 government:sector('Government, defence & public sector',['Sun','Mars','Saturn'],'Public-sector enterprises, defence'),
 gold:sector('Gold & precious metals',['Jupiter','Sun','Venus'],'Gold and precious-metal associations'),
 research:sector('Research, specialty & automation',['Ketu','Rahu','Mercury'],'Research services, robotics, specialist technology')
});
const MET=Object.freeze({majority:'Panchka signed majority',exclusive:'Panchka one-sided only',incoming:'Foundation planet incoming majority',exact:'Exact front-pada incoming only'});
const polarity=(s,f,u=0,complete=true)=>!complete||u>0?null:Math.sign(s-f);
const count=(r,complete=true)=>{const s=r.filter(x=>x.nature==='supportive').length,f=r.filter(x=>x.nature==='challenging').length,u=r.length-s-f;return{support:s,challenge:f,unknown:u,count:r.length,signal:polarity(s,f,u,complete),grade:!complete||u?'Incomplete':s&&f?'Mixed':s?'Supportive':f?'Challenging':'Neutral'};};
const uniq=(a,key)=>[...new Map(a.map(x=>[key(x),x])).values()];
function inspect(q){if(!q?.report||!q.summary)throw Error('Complete SBC report required.');const complete=q.summary.complete&&q.summary.unknown===0,a=q.summary.rows||[],contacts=uniq(q.contacts||[],x=>[x.source,x.target,x.kind,x.direction].join('|')),f=contacts.filter(x=>x.kind==='Foundation'),t=contacts.filter(x=>x.kind==='Transit'),exact=f.filter(x=>x.precision==='Exact front-pada');
 const planets=P.map(planet=>({planet,position:q.report.points.find(p=>p.planet===planet),source:count(a.filter(x=>x.planet===planet),complete),incoming:count(f.filter(x=>x.target===planet),complete),transitIncoming:count(t.filter(x=>x.target===planet),complete),sectors:Object.entries(SECTORS).filter(([,s])=>s.planets.includes(planet)).map(([id,s])=>({id,label:s.label}))}));
 const sectors=Object.entries(SECTORS).map(([id,s])=>({id,...s,incoming:count(f.filter(x=>s.planets.includes(x.target)),complete),source:count(a.filter(x=>s.planets.includes(x.planet)),complete),transitIncoming:count(t.filter(x=>s.planets.includes(x.target)),complete)}));
 const both=q.summary.support>0&&q.summary.friction>0,methods={majority:q.summary.signed,exclusive:complete?(both?0:q.summary.signed):null,incoming:count(f,complete).signal,exact:count(exact,complete).signal};
 for(const p of planets)methods['planet:'+p.planet]=p.incoming.signal;for(const s of sectors)methods['sector:'+s.id]=s.incoming.signal;
 return {complete,methods,planets,sectors,contacts,grade:q.summary.grade,support:q.summary.support,challenge:q.summary.friction,dasha:q.report.dasha.map(d=>d.lord).join('/')};
}
function row(ctx,date,provider,opt={}){const at=I().instant(ctx.config,date,'08:00');try{const x=provider(at,date);if(!x)throw Error('No archived ephemeris for date');const q=I().evaluate(ctx,at,x.raw||x,{motion:opt.motion||'measured',nature:'rau',dasha:x.dasha});return {date,at,...inspect(q),q};}catch(e){return {date,at,complete:false,grade:'Unavailable',methods:{},error:e.message};}}
function compact(r){const {q,contacts,planets,sectors,...x}=r;return x;}
function parseCSV(src){const lines=String(src).replace(/^\uFEFF/,'').trim().split(/\r?\n/);const h=lines.shift()?.toLowerCase().trim();if(!['index,date,open,close','instrument,date,open,close'].includes(h))throw Error('Required header: index,date,open,close (or instrument,date,open,close); unquoted CSV.');if(lines.length>100000)throw Error('Maximum 100,000 price records.');const seen=new Set(),rows=[];for(const [i,l] of lines.entries()){if(!l.trim())continue;const a=l.split(',').map(x=>x.trim()),[id,date,os,cs]=a,open=Number(os),close=Number(cs),k=id+'|'+date;if(a.length!==4||!/^[-A-Za-z0-9_.:^]{1,40}$/.test(id)||!I().dateOK(date)||!/^\d+(\.\d+)?$/.test(os)||!/^\d+(\.\d+)?$/.test(cs)||!Number.isFinite(open)||!Number.isFinite(close)||open<=0||close<=0||seen.has(k))throw Error('Invalid or duplicate row '+(i+2));seen.add(k);rows.push({id,date,open,close,source:'User imported CSV'});}return rows.sort((a,b)=>a.id.localeCompare(b.id)||a.date.localeCompare(b.date));}
function groupKey(d,h){if(h==='daily')return d;if(h==='monthly')return d.slice(0,7);if(h==='weekly'){const w=new Date(d+'T00:00:00Z').getUTCDay();return I().shift(d,-((w+6)%7));}throw Error('Unknown period.');}
function periodEnd(k,h){if(h==='daily')return k;if(h==='weekly')return I().shift(k,6);const [y,m]=k.split('-').map(Number);return new Date(Date.UTC(y,m,0)).toISOString().slice(0,10);}
function periodStart(k,h){return h==='monthly'?k+'-01':k;}
function backtest(rows,prices,from,to,h='daily',method='majority',cut=''){if(!I().dateOK(from)||!I().dateOK(to)||from>to)throw Error('Invalid date range.');const map=new Map(rows.map(r=>[r.date,r])),groups=new Map();for(const p of prices.filter(p=>p.date>=from&&p.date<=to).sort((a,b)=>a.date.localeCompare(b.date))){const k=groupKey(p.date,h);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(p);}const out=[];let prev=null;for(const [key,a] of groups){const first=a[0],last=a.at(-1),r=map.get(first.date),start=periodStart(key,h),end=periodEnd(key,h),clipped=!(from<=start&&to>=end),split=cut&&first.date<cut&&last.date>=cut?'crosses split':cut&&first.date>=cut?'later':'earlier',signal=r?.methods?.[method]??null,actual=Math.sign(last.close-first.open),ret=(last.close/first.open-1)*100,excluded=clipped||split==='crosses split',match=excluded||signal===null||signal===0||actual===0?null:signal===actual,prior=prev?.actual??null;
 out.push({key,first:first.date,last:last.date,sessions:a.length,open:first.open,close:last.close,ret,actual,signal,match,grade:r?.grade||'Unavailable',support:r?.support??null,challenge:r?.challenge??null,dasha:r?.dasha||'',split,clipped,excluded,prior,priceSource:first.source||'Unknown',missing:!r||r.grade==='Unavailable'});prev=excluded?null:{actual};}
 const stats=ls=>{const known=ls.filter(x=>x.match!==null),priorKnown=known.filter(x=>x.prior===1||x.prior===-1);return {periods:ls.length,eligible:known.length,matched:known.filter(x=>x.match).length,up:known.filter(x=>x.actual===1).length,down:known.filter(x=>x.actual===-1).length,abstain:ls.length-known.length,clipped:ls.filter(x=>x.excluded).length,missing:ls.filter(x=>x.missing).length,priorEligible:priorKnown.length,priorMatched:priorKnown.filter(x=>x.prior===x.actual).length,priorRuleMatched:priorKnown.filter(x=>x.match).length};};
 return {rows:out,all:stats(out),earlier:stats(out.filter(x=>x.split==='earlier')),later:stats(out.filter(x=>x.split==='later')),warning:'First recorded session 08:00 signal only; periods cropped by selection or split excluded. Imported session completeness not verified. Prior observed direction uses previous included period; no inference over missing records.'};}
function times(base){const [h,m]=base.split(':').map(Number),t=h*60+m;return [-120,-60,0,60,120].filter(o=>t+o>=0&&t+o<1440).map(o=>({offset:o,time:String(Math.floor((t+o)/60)).padStart(2,'0')+':'+String((t+o)%60).padStart(2,'0')}));}
root.AGENT164_MARKET=Object.freeze({SECTORS,MET,inspect,row,compact,parseCSV,groupKey,backtest,times,count});if(typeof module!=='undefined')module.exports=root.AGENT164_MARKET;
})(typeof window!=='undefined'?window:globalThis);
