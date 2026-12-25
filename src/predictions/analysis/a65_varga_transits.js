/* Agent65 frozen exploratory screens. Never changes timeline ranking or production rules. */
(function(root){'use strict';
const V=()=>root.AGENT56_VARGAS,F=Number.isFinite,mod=(n,m=12)=>(n%m+m)%m,DAY=86400000;
const slow=['Jupiter','Saturn','Rahu','Ketu'],fast=['Sun','Moon','Mars','Mercury','Venus'],aspects=Object.freeze({Jupiter:[1,5,7,9],Saturn:[1,3,7,10],Rahu:[1],Ketu:[1]});
const themes=['Identity / body','Resources / family','Skills / short travel','Home / property','Children / creativity','Service / routine','Partnership','Shared resources / transitions','Higher learning / dharma','Career / responsibility','Networks / recognition','Retreat / expenditure'];
const POLICY=Object.freeze({version:'65.1-frozen',mapping:'Transit sidereal longitude mapped by the same Agent56 varga formula as natal chart. Houses counted from fixed natal varga Ascendant; D1 projection shown separately. Slow planet D1 Parashari aspects; projected varga occupation screen only (no imported aspects).',node:'Mean nodes; occupation only, disputed node aspects excluded.',sampling:'Daily at 12:00 Dubai UTC+4; adjacent sampled dates grouped. No exact ingress, no interpolation, no claim of day precision. Point-sampled historical test uses local noon, independent from full-day KP screen.',activation:'Each event uses its already frozen core houses and declared divisional charts, excluding D1 from varga agreement; broad KP is a separate gate. Not a probability or outcome.',karakamsha:'Seven classical karakas by within-sign degree; eight-planet alternate reverses Rahu degree. Ties explicitly flagged. AK D9 sign is reference in D9, and separately projected to D1. No combination of distinct house references.',control:'Frozen before evaluation; previous archive inspected; new-person benchmark public and analyst not blind. Compare fixed baselines; no production promotion.'});
function karakamsha(n,scheme=7){
 const v=V();if(!v||!F(n?.asc?.sid))return null;
 const gs=v.C.concat(scheme===8?['Rahu']:[]);if(!gs.every(g=>F(n.planets?.[g]?.sid)))return null;
 const ranks=gs.map(g=>({planet:g,degree:g==='Rahu'?30-mod(n.planets[g].sid,30):mod(n.planets[g].sid,30)})).sort((a,b)=>b.degree-a.degree||a.planet.localeCompare(b.planet));
 const ak=ranks[0].planet,k=v.segment(n.planets[ak].sid,9).sign,asc=v.sign(n.asc.sid),moon=v.sign(n.planets.Moon.sid),d9asc=v.segment(n.asc.sid,9).sign;
 const signAspects=s=>Array.from({length:12},(_,i)=>i).filter(t=>s!==t&&(s%3===2?t%3===2:s%3===0?t%3===1&&t!==mod(s+1):t%3===0&&t!==mod(s-1)));
 const planets=v.G.filter(g=>F(n.planets?.[g]?.sid)).map(g=>{const d1=v.sign(n.planets[g].sid),d9=v.segment(n.planets[g].sid,9).sign;return {g,d1,d9,natal:v.house(d1,asc),moon:v.house(d1,moon),projected:v.house(d1,k),karakamsha:v.house(d9,k),d9Lagna:v.house(d9,d9asc)};});
 const houses=Array.from({length:12},(_,i)=>{const s=mod(k+i),lord=v.L[s];return {h:i+1,sign:s,theme:themes[i],lord,d9LordHouse:planets.find(x=>x.g===lord)?.karakamsha,d1LordHouse:planets.find(x=>x.g===lord)?.projected,d9:planets.filter(x=>x.d9===s).map(x=>x.g),d1:planets.filter(x=>x.d1===s).map(x=>x.g),d9Drishti:planets.filter(x=>signAspects(x.d9).includes(s)).map(x=>x.g),d1Drishti:planets.filter(x=>signAspects(x.d1).includes(s)).map(x=>x.g)};});
 return {scheme,ak,k,asc,moon,d9asc,tie:Math.abs(ranks[0].degree-ranks[1].degree)<1e-8,ranks,planets,houses};
}
function profile(n){const v=V(),k=karakamsha(n),alt=karakamsha(n,8);if(!k||!alt)return null;const charts={};for(const m of v.META){charts[m.d]={asc:v.segment(n.asc.sid,m.d).sign,planets:Object.fromEntries(v.G.map(g=>[g,v.segment(n.planets[g]?.sid,m.d)?.sign??null]))};}return {k,alt,charts};}
function snapshot(p,t,at){
 if(!p||!slow.every(g=>F(t?.[g]?.sid)))return null;const v=V(),d1={},charts={};
 for(const g of slow){const lon=t[g].sid,s=v.sign(lon),ref=(a)=>({house:v.house(s,a),houses:aspects[g].map(h=>v.house(mod(s+h-1),a))});
 d1[g]={sign:s,degree:mod(lon,30),retro:typeof t[g].retro==='boolean'?t[g].retro:null,lagna:ref(p.k.asc),moon:ref(p.k.moon),projected:ref(p.k.k)};}
 for(const m of v.META){const d=m.d,c=p.charts[d];charts[d]=Object.fromEntries([...slow,...fast].filter(g=>F(t[g]?.sid)).map(g=>{const s=v.segment(t[g].sid,d).sign;return [g,{s,h:v.house(s,c.asc),d1Projected:v.house(v.sign(t[g].sid),c.asc),sameNatal:Object.keys(c.planets).filter(k=>c.planets[k]===s)}];}));}
 return {at,d1,charts};
}
function evaluate(p,s,e,ad){
 if(!p||!s||!e?.core?.length)return null;const core=e.core,any=h=>h.some(x=>core.includes(x));
 const d1={};for(const ref of ['lagna','moon','projected']){for(const g of slow)d1[g+'_'+ref]=any(s.d1[g][ref].houses);
 d1['Double_'+ref]=any(s.d1.Jupiter[ref].houses.filter(h=>s.d1.Saturn[ref].houses.includes(h)));}
 const div=(e.vargas??e.divisional??[]).filter(d=>d!==1&&s.charts[d]),vargas=div.map(d=>{const rows=slow.map(g=>({g,...s.charts[d][g],supported:core.includes(s.charts[d][g].h)}));return {d,rows,fast:fast.filter(g=>s.charts[d][g]&&core.includes(s.charts[d][g].h)),active:rows.some(r=>r.supported),double:rows.filter(r=>r.supported&&['Jupiter','Saturn'].includes(r.g)).length===2};});
 const a=p.k.planets.find(x=>x.g===ad);
 return {d1,vargas,methods:{...d1,Karakamsha_D9_AD:a?core.includes(a.karakamsha):null,Karakamsha_D1_AD:a?core.includes(a.projected):null,Varga_any:vargas.length?vargas.some(r=>r.active):null,Varga_all:vargas.length?vargas.every(r=>r.active):null,Varga_JS:vargas.length?vargas.some(r=>r.double):null}};
}
function sampledWindows(snapshots,p,rows,route,{requireFast=false}={}){
 const r=rows.filter(x=>x.id===route).sort((a,b)=>a.start-b.start),out=[];let j=0;
 for(const s of snapshots){while(j<r.length&&r[j].end<=s.at)j++;const w=r[j];if(!w||w.start>s.at||w.end<=s.at)continue;const v=evaluate(p,s,w.routeDefinition,w.ad);if(!v)continue;
 const d=v.vargas.filter(x=>x.active).map(x=>'D'+x.d),dJS=v.vargas.filter(x=>x.double).map(x=>'D'+x.d),kp=w.kp?.broad===true;
 if(requireFast&&!v.vargas.some(x=>x.active&&x.fast.includes('Moon')))continue;const key=[w.start,w.end,w.md,w.ad,w.pd,kp,v.d1.Double_lagna,d.join('/'),dJS.join('/')].join('|'),last=out.at(-1);
 if(last&&last.key===key&&s.at-last.last===DAY){last.last=s.at;last.samples++;last.fastDays+=v.vargas.some(x=>x.active&&x.fast.includes('Moon'))?1:0;}else out.push({key,first:s.at,last:s.at,samples:1,fastDays:v.vargas.some(x=>x.active&&x.fast.includes('Moon'))?1:0,kp,strict:w.kp?.strict===true,md:w.md,ad:w.ad,pd:w.pd,double:v.d1.Double_lagna,vargas:d,vargaJS:dJS,tone:kp&&d.length&&v.d1.Double_lagna?'multiple symbolic layers':kp&&d.length?'KP + varga link':d.length?'varga link only':'no varga link'});
 }return out;
}
function rank(rows,keys){return Object.fromEntries(keys.map(k=>{let p=0,n=0,tp=0,tn=0,fp=0,fn=0,abst=0;for(const r of rows){const b=r.methods[k];if(r.positive)p++;else n++;if(b==null)abst++;else if(b&&r.positive)tp++;else if(!b&&!r.positive)tn++;else if(b)fp++;else fn++;}return [k,{p,n,tp,tn,fp,fn,abst,coverage:p+n?(p+n-abst)/(p+n):null,balanced:p&&n?(tp/p+tn/n)/2:null}];}));}
function kpAlternatives(a,e){const all=f=>!a?.detail?.length||a.coverage!==1?null:a.detail.every(f)?true:a.detail.every(x=>!f(x))?false:null;const any=(x,h)=>Array.isArray(x)&&h.some(y=>x.includes(y)),ad=z=>z.parts?.find(p=>p.level==='AD');return {KP_broad:a.broad,KP_strict:a.strict,CSL_AD_SL:all(z=>z.anchor&&any(ad(z)?.subHouses,e.core)),CSL_AD_SSL:all(z=>z.anchor&&any(ad(z)?.sslHouses,e.core)),CSL_AD_SL_SSL:all(z=>z.anchor&&any(ad(z)?.subHouses,e.core)&&any(ad(z)?.sslHouses,e.core))};}
root.AGENT65_VARGA_TRANSITS=Object.freeze({POLICY,slow,fast,aspects,themes,karakamsha,profile,snapshot,evaluate,sampledWindows,rank,kpAlternatives});if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT65_VARGA_TRANSITS;
})(typeof window!=='undefined'?window:globalThis);
