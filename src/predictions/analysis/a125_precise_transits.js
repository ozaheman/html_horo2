/* Agent125: bounded ephemeris crossing search, separate experimental screens. */
(function(root){'use strict';
const G=()=>root.AGENT124_GOCHAR,F=Number.isFinite,DAY=86400000,MIN=60000,EPS=1e-8,PLANETS=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],VARGAS=[2,3,4,5,7,9,10,12,16,20,24,27,30,40,45,60],ORDER=['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'],Y=[7,20,6,10,7,18,16,19,17],norm=x=>((x%360)+360)%360,delta=(a,b)=>((a-b+540)%360)-180,unique=a=>[...new Set(a)],any=a=>a.includes(true)?true:a.length&&a.every(x=>x===false)?false:null,all=a=>a.includes(false)?false:a.length&&a.every(x=>x===true)?true:null;
const RULES={focal:'Selected transiting graha contacts focal D1 house',double:'Jupiter and Saturn both contact focal D1 house',karaka:'Selected graha aspect within chosen orb of natal event karaka',dk:'Selected graha aspect within orb of natal Darakaraka (relationship only)',varga:'Selected graha occupies event focal/core house in selected natal varga',bindu:'Focal-house contact, BAV ≥5 and contributing Kaksha',nl:'Transit Nakshatra lord is an active Dasha lord',sl:'Transit sub-lord is an active Dasha lord',ssl:'Transit sub-sub-lord is an active Dasha lord'};
const KAR={1:['Sun'],2:['Jupiter'],3:['Mercury','Mars'],4:['Mars','Saturn'],5:['Jupiter'],6:['Saturn','Mercury'],7:['Venus'],8:['Saturn'],9:['Jupiter'],10:['Saturn','Sun'],11:['Jupiter'],12:['Saturn']},DIV={1:9,2:2,3:3,4:4,5:7,6:10,7:9,8:30,9:24,10:10,11:10,12:20};
function context(r,item,opt={}){
 const d=r?.a99,c=item?.lane?.c;if(d?.status!=='calculated'||!Number.isInteger(d.asc)||d.ayan==='tropical'||!c||c.recordOnly||!root.AGENT122_CALENDAR?.allowed().includes(item.id)||!['timed','variant'].includes(item.e?.kind)||item.e?.historicalOnly)return null;
 const h=c.route.cusp;if(!KAR[h])return null;const base=item.p?.base??item.id,vehicle=/vehicle|(?:^|_)car(?:_|$)|conveyance/.test(base),relation=h===7&&/marriage|spouse|romance|relationship|engagement|wedding|love/.test(base);
 const karaka=vehicle?['Venus']:relation?['Venus','Jupiter']:KAR[h],n=d.natal??{},rk=PLANETS.slice(0,7).map(g=>({g,deg:F(n[g]?.sid)?norm(n[g].sid)%30:null})).sort((a,b)=>a.deg-b.deg),dk=relation&&rk.every(x=>x.deg!==null)&&Math.round(rk[0].deg*3600)!==Math.round(rk[1].deg*3600)?rk[0].g:null;
 const varga=VARGAS.includes(+opt.varga)?+opt.varga:vehicle?16:DIV[h],v=r.a82.evidence?.profile?.v?.charts?.[varga],tracked=unique(opt.planets??['Jupiter','Saturn','Venus']).filter(x=>PLANETS.includes(x)),orb=+opt.orb||3;
 if(!tracked.length||orb<.25||orb>10)return null;
 return {r,item,c,h,base,relation,karaka,dk,n,target:(d.asc+h-1)%12,varga,v,tracked,orb,layer:opt.layer??'SL',level:opt.level??'SD',gate:opt.gate??'progressive',nodeMode:opt.nodeMode??'occupancy',v2Rules:opt.v2Rules??[],v2Options:opt.v2Options??{},event128:opt.event128===true};
}
function targets(ctx,g){
 const a=new Map(),add=(x,typ)=>{const k=Math.round(norm(x)*1e9)/1e9;if(!a.has(k))a.set(k,[]);const q=a.get(k);if(!q.includes(typ))q.push(typ);};
 for(let i=0;i<12;i++)add(i*30,'Rashi');
 for(let i=0;i<108;i++)add(i*360/108,'Pada / D9');
 for(let i=0;i<96;i++)add(i*3.75,'Kaksha');
 for(let i=0;i<27;i++){const n=i*360/27,L=360/27;add(n,'Nakshatra');let x=n;for(let j=0;j<9;j++){const k=(i+j)%9,sz=L*Y[k]/120;add(x,'SL');let y=x;for(let l=0;l<9;l++){const m=(k+l)%9;add(y,'SSL');y+=sz*Y[m]/120;}x+=sz;}}
 if(ctx.varga===30){for(let i=0;i<12;i++)for(const p of (i%2===0?[0,5,10,18,25]:[0,5,12,20,25]))add(i*30+p,'D30');}else for(let i=0;i<12*ctx.varga;i++)add(i*30/ctx.varga,'D'+ctx.varga);
 for(const k of unique([...ctx.karaka,...(ctx.dk?[ctx.dk]:[])])){const lon=ctx.n[k]?.sid;if(!F(lon))continue;for(const h of [1,...G().aspectOffsets(g,ctx.nodeMode)]){const x=lon-(h-1)*30;add(x-ctx.orb,k+' orb entry/exit');add(x+ctx.orb,k+' orb entry/exit');}}
 if(ctx.event128&&root.AGENT128_TRANSITS)for(const x of root.AGENT128_TRANSITS.extraTargets(ctx,g))add(x.deg,x.kind);
 return [...a].map(([deg,kinds])=>({deg,kinds})).sort((a,b)=>a.deg-b.deg);
}
function crossed(a,b,list){const d=delta(b,a),end=a+d;if(Math.abs(d)<EPS)return [];const lo=Math.min(a,end),hi=Math.max(a,end),out=[];for(const x of list)for(const shift of [-360,0,360]){const deg=x.deg+shift;if(d>0?deg>a+EPS&&deg<=end+EPS:deg<a-EPS&&deg>=end-EPS)out.push({...x,degree:deg});}return out.sort((x,y)=>d>0?x.degree-y.degree:y.degree-x.degree);}
function aspect(g,p,n,ctx){if(!F(p?.sid)||!F(n?.sid))return null;const ds=[1,...G().aspectOffsets(g,ctx.nodeMode)].map(h=>({h,d:Math.abs(delta(p.sid+(h-1)*30,n.sid))})).sort((a,b)=>a.d-b.d);return {met:ds[0].d<=ctx.orb,offset:ds[0].h,orb:ds[0].d};}
function inspect(ctx,t,p){
 const {c,r,tracked,target,n,karaka,dk,varga,v}=ctx,pos=p?.at===t?p.positions??{}:{},w=root.AGENT82_EVENT_CASCADE?.active(r.a82.tree,t),ch=w?root.AGENT111_CALIBRATION?.chain(c,w,ctx.level,ctx.layer):null,kp=ctx.gate==='natal-full'?all([ch?.match??null,ctx.item.n?.full??null]):ch?.match??null,active=w?['md','ad','pd','sd'].slice(0,['MD','AD','PD','SD'].indexOf(ctx.level)+1).map(x=>w[x]):[];
 const rows=tracked.map(g=>{const tr=pos[g],s=F(tr?.sid)?G().sign(tr.sid):null,contact=G().rel(g,tr,target,ctx.nodeMode),nk=G().nak(tr),va=F(tr?.sid)?root.AGENT56_VARGAS?.segment(tr.sid,varga):null,h=va&&Number.isInteger(v?.asc)?G().house(va.sign,v.asc):null,av=root.AGENT99_AV?.row(r.a99,g,p,false)?.transit??null,ka=karaka.map(k=>({k,...aspect(g,tr,n[k],ctx)})),dka=dk?aspect(g,tr,n[dk],ctx):null;
 return {g,s,lon:tr?.sid??null,retro:tr?.retro??null,nk,contact,karaka:ka,dk:dka,vargaHouse:h,bav:av?.points??null,kaksha:av?.kaksha??null,bindu:av?.kakshaBindu??null};});
 const contact=x=>x?.contact==null?null:!!x.contact,flag=(x,k)=>nkVal(x,k),nkVal=(x,k)=>x?.nk&&active.length?active.includes(x.nk[k]):null;
 const flags={focal:any(rows.map(contact)),double:all(['Jupiter','Saturn'].map(g=>contact(rows.find(x=>x.g===g)))),karaka:any(rows.flatMap(x=>x.karaka.map(y=>y.met??null))),dk:dk?any(rows.map(x=>x.dk?.met??null)):null,varga:any(rows.map(x=>x.vargaHouse==null?null:c.route.core.includes(x.vargaHouse)||x.vargaHouse===ctx.h)),bindu:any(rows.map(x=>all([contact(x),x.bav==null?null:x.bav>=5,x.bindu]))),nl:any(rows.map(x=>flag(x,'nl'))),sl:any(rows.map(x=>flag(x,'sl'))),ssl:any(rows.map(x=>flag(x,'ssl')))};
 if(ctx.v2Rules?.length&&root.AGENT126_GOCHAR)Object.assign(flags,root.AGENT126_GOCHAR.preciseFlags(ctx,t,p));
 const eventEvidence=ctx.event128?root.AGENT128_TRANSITS?.observe(ctx,t,p):null;
 if(ctx.event128&&root.AGENT128_TRANSITS)for(const k of Object.keys(root.AGENT128_TRANSITS.RULES))flags['e128_'+k]=eventEvidence?.flags[k]??null;
 if(ctx.event128&&root.AGENT132_TIMING)Object.assign(flags,root.AGENT132_TIMING.precise(ctx,t,p));
 return {t,kp,active,flags,rows,source:p?.source??null,eventEvidence,kpDepths:ctx.event128?root.AGENT128_TRANSITS?.depths(ctx,w):undefined};
}
async function scan(ctx,start,end,provider,{tolerance=30000,step=3*3600000,maxCalls=22000,cancel=()=>false,progress=()=>{},yieldEvery=80}={}){
 if(!ctx||!F(start)||!F(end)||end<=start||end-start>31*DAY||!F(tolerance)||tolerance<1000||tolerance>60000||step<3600000||step>3*3600000)throw Error('Select a valid range of at most 31 days and a 1–60 second bracket tolerance.');
 const cache=new Map(),list=Object.fromEntries(ctx.tracked.map(g=>[g,targets(ctx,g)])),events=[],gaps=[];let calls=0;
 async function get(t){t=Math.round(t);if(cancel())throw Error('Scan cancelled.');if(cache.has(t))return cache.get(t);if(calls>=maxCalls)throw Error('Calculation limit reached. Reduce days or selected planets.');calls++;let x=provider(t);if(x?.then)x=await x;const p=x?.at===t?x:null;cache.set(t,p);if(yieldEvery&&calls%yieldEvery===0){progress(calls,events.length);await new Promise(r=>setTimeout(r,0));}return p;}
 const lon=(p,g)=>p?.positions?.[g]?.sid;
 async function locate(g,t0,t1,a,b,x){let lo=t0,hi=t1,da=a-x.degree,db=a+delta(b,a)-x.degree;if(Math.abs(da)<EPS)return {lo,hi:lo};if(Math.abs(db)<EPS)return {lo:hi,hi};if(da*db>0)return null;
 while(hi-lo>tolerance){const z=Math.round(lo+Math.min(.8,Math.max(.2,-da/(db-da)))*(hi-lo)),p=await get(z),l=lon(p,g);if(!F(l))return null;const dm=a+delta(l,a)-x.degree;if(Math.abs(dm)<EPS)return {lo:z,hi:z};if(da*dm<=0){hi=z;db=dm;}else{lo=z;da=dm;}}
 return {lo,hi};}
 async function seg(g,t0,t1,p0,p1,depth=0){const a=lon(p0,g),b=lon(p1,g);if(!F(a)||!F(b)){gaps.push({g,start:t0,end:t1,reason:'Missing exact ephemeris'});return;}const m=Math.round((t0+t1)/2),pm=await get(m),v=lon(pm,g);if(!F(v)){gaps.push({g,start:t0,end:t1,reason:'Missing midpoint ephemeris'});return;}
 const da=delta(v,a),db=delta(b,v),rv=[p0,pm,p1].map(x=>x?.positions?.[g]?.retro),turn=da*db<0||rv.some((x,i)=>i&&typeof x==='boolean'&&typeof rv[i-1]==='boolean'&&x!==rv[i-1]);
 if(turn&&t1-t0>tolerance&&depth<14){await seg(g,t0,m,p0,pm,depth+1);await seg(g,m,t1,pm,p1,depth+1);return;}
 if(turn){gaps.push({g,start:t0,end:t1,reason:'Station/reversal bracket'});}
 for(const [u,vv,aa,bb] of [[t0,m,a,v],[m,t1,v,b]])for(const x of crossed(aa,bb,list[g])){const z=await locate(g,u,vv,aa,bb,x);if(!z){gaps.push({g,start:u,end:vv,reason:'Crossing unresolved'});continue;}events.push({g,...z,t:Math.round((z.lo+z.hi)/2),deg:x.deg,kinds:x.kinds,direction:delta(bb,aa)>0?'Direct':'Retrograde'});}}
 for(let t=start;t<end;){const b=Math.min(end,t+step),p=await get(t),q=await get(b);for(const g of ctx.tracked)await seg(g,t,b,p,q);t=b;}
 events.sort((a,b)=>a.t-b.t);const ws=root.AGENT82_EVENT_CASCADE?.partitions(ctx.r.a82.tree,start,end)??[],cuts=unique([start,end,...events.flatMap(x=>[x.lo,x.hi]),...gaps.flatMap(x=>[x.start,x.end]),...ws.flatMap(x=>[x.start,x.end])]).filter(x=>x>=start&&x<=end).sort((a,b)=>a-b),rows=[];
 for(let i=1;i<cuts.length;i++){const a=cuts[i-1],b=cuts[i];if(b-a<1)continue;const t=Math.round((a+b)/2),uncertain=events.some(x=>x.lo<b&&x.hi>a&&x.hi>x.lo)||gaps.some(x=>x.start<b&&x.end>a);let z;if(uncertain)z={t,kp:root.AGENT111_CALIBRATION?.chain(ctx.c,root.AGENT82_EVENT_CASCADE?.active(ctx.r.a82.tree,t),ctx.level,ctx.layer)?.match??null,flags:{},source:null,active:[],rows:[]};else z=inspect(ctx,t,await get(t));delete z.eventEvidence;rows.push({start:a,end:b,uncertain,...z});}
 const dasha=ws.slice(1).map(w=>({t:w.start,md:w.md,ad:w.ad,pd:w.pd,sd:w.sd}));return {start,end,events,rows,calls,gaps,tolerance,dasha};
}
function screen(z,keys,requireKP=true){
 if(keys.some(x=>!Object.hasOwn(RULES,x)&&!(x.startsWith('v2_')&&Object.hasOwn(root.AGENT126_GOCHAR?.RULES??{},x.slice(3)))&&!(x.startsWith('e128_')&&Object.hasOwn(root.AGENT128_TRANSITS?.RULES??{},x.slice(5)))&&!(x.startsWith('e132_')&&Object.hasOwn(root.AGENT132_TIMING?.PRECISE??{},x.slice(5)))))throw Error('Unknown precise rule.');
 const rows=z.rows.map(x=>({...x,selected:x.uncertain?null:all([...(requireKP?[x.kp]:[]),...keys.map(k=>x.flags[k]??null),true])})),out=[];for(const x of rows){const l=out.at(-1);if(l&&l.selected===x.selected&&l.end===x.start){l.end=x.end;l.parts++;}else out.push({start:x.start,end:x.end,selected:x.selected,parts:1});}const stats={met:0,notMet:0,unknown:0};for(const x of rows)stats[x.selected===true?'met':x.selected===false?'notMet':'unknown']+=x.end-x.start;return {rows,runs:out,stats};
}
function csv(z){const safe=x=>'"'+String(x??'Unknown').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';const cols=unique([...Object.keys(RULES),...z.rows.flatMap(x=>Object.keys(x.flags??{}))]);return [['Start UTC','End UTC','KP','Uncertain bracket','Selected',...cols],...z.rows.map(x=>[new Date(x.start).toISOString(),new Date(x.end).toISOString(),x.kp,x.uncertain,x.selected,...cols.map(k=>x.flags[k])])].map(x=>x.map(safe).join(',')).join('\r\n');}
const API={PLANETS,VARGAS,RULES,context,targets,crossed,aspect,inspect,scan,screen,csv};root.AGENT125_PRECISE=Object.freeze(API);if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
