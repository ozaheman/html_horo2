/* Agent131: supplied v5 guide, isolated research/interpretation layer.
   No changes to the canonical 337 SAV, production event gates, weights or probabilities. */
(function(root){'use strict';
const A=()=>root.AGENT99_AV,X=()=>root.AGENT100_AV,N=()=>root.NATAL_PHALADESH,F=Number.isFinite;
const mod=(v,n)=>(v%n+n)%n,sg=v=>Math.floor(mod(v,360)/30),h=(s,a)=>mod(s-a,12)+1,add=(s,n)=>mod(s+n-1,12),sum=a=>a.reduce((s,n)=>s+n,0);
const LAGNA={Sun:[3,4,6,10,11,12],Moon:[3,6,10,11,12],Mars:[1,3,6,10,11],Mercury:[1,2,4,6,8,10,11],Jupiter:[1,2,4,5,6,7,9,10,11],Venus:[1,2,3,4,5,8,9],Saturn:[1,3,4,6,10,11],Ascendant:[3,6,10,11]};
const VEDHA={Sun:[[3,6,10,11],[9,12,4,5]],Moon:[[1,3,6,7,10,11],[5,9,12,2,4,8]],Mars:[[3,6,11],[12,9,5]],Mercury:[[2,4,6,8,10,11],[5,3,9,1,7,12]],Jupiter:[[2,5,7,9,11],[12,4,3,10,8]],Venus:[[1,2,3,4,5,8,9,11],[8,7,1,10,9,5,11,6]],Saturn:[[3,6,11],[12,9,5]]};
const EX={Sun:'Saturn',Saturn:'Sun',Moon:'Mercury',Mercury:'Moon'};
const OWN={Sun:[4],Moon:[3],Mars:[0,7],Mercury:[2,5],Jupiter:[8,11],Venus:[1,6],Saturn:[9,10]};
const EXALT={Sun:0,Moon:1,Mars:9,Mercury:5,Jupiter:3,Venus:11,Saturn:6};
const ORDER=['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'],Y=[7,20,6,10,7,18,16,19,17],YEAR=365.25*86400000;
const PHALA={
 Sun:['Very limited recognition context','Low support for initiative','Misunderstanding / concern theme','Resistance and unproductive activity','Mixed recognition / resources','Learning and resource support','Courage and authority','Visibility and honors','Highest symbolic recognition and authority'],
 Moon:['Very limited comfort context','Unexpected demands','Family or resource friction','Interpersonal disagreements','Ordinary emotional context','Contentment and confidence','Guidance and supportive company','Comforts and celebrations','Social connection and domestic ease'],
 Mars:['Very limited initiative support','Resource and effort strain','Disagreements and friction','Distance or competing demands','Balanced effort context','Constructive conduct','Recognition for effort','Sibling and practical support','Land, initiative and competitive accomplishment'],
 Mercury:['Very limited exchange support','Obstacles to communication','Disagreements in dealings','Worry or delayed work','Ordinary learning and exchange','New contacts and diligence','Complex learning and negotiation','Knowledge and resourcefulness','Recognition for learning and commerce'],
 Jupiter:['Very limited learning/support context','Resource and relationship strain','Property or authority friction','Demanding support context','Balanced gain and effort','Accomplishment and guidance','Comfort, transport and recognition','Family and resource support','Leadership and strong guidance'],
 Venus:['Very limited comfort context','Demanding comfort context','Work and comfort friction','Interpersonal disagreement','Mixed relationship context','Social connection','Partnership and appreciation','Aesthetics and amenities','Strong comfort and creative themes'],
 Saturn:['Very limited structure context','Demanding responsibilities','Delay and restraint','Resource or staffing friction','Balanced duties','Practical work and production','Organizational responsibility','Staff and material support','Administration and leadership']
};
const DOMAINS=[
 ['Marriage',[2,7,11],['Venus','Jupiter'],9],['Home / property',[4,11,12],['Mars','Saturn'],4],['Vehicle',[4,9,11,12],['Venus','Moon'],16],['Career / employment',[2,6,10,11],['Sun','Saturn','Mercury'],10],['Business / partnership',[2,7,10,11],['Mercury','Saturn','Jupiter'],10],['Education',[4,5,9,11],['Mercury','Jupiter'],24],['Children / caregiving (symbolic only)',[2,5,11],['Jupiter','Moon'],7],['Travel / relocation',[3,9,12],['Moon','Mercury'],4],['Spiritual practice',[5,9,12],['Jupiter','Saturn'],20],['Resources / administration',[2,8,11],['Jupiter','Venus'],2]
];
const band=v=>!F(v)?'Unavailable':v>=42?'Exceptional':v>=38?'Very high':v>=35?'High':v>=30?'Strong':v>=25?'Medium':v<=14?'Very limited':v<=21?'Very low':'Low';
const tone=v=>!F(v)?'unknown':v>=30?'higher':v>=25?'balanced':'lower';
const pointTone=v=>!F(v)?'unknown':v>=5?'higher':v===4?'balanced':'lower';
const phala=(g,n)=>PHALA[g]?.[n]??'No classical seven-planet BAV result';
function lagna(d){const bindus=Array(12).fill(0),givers=Array.from({length:12},()=>[]);for(const g of A().CONTR){const s=g==='Ascendant'?d.asc:sg(d.natal[g].sid);for(const k of LAGNA[g]){const t=add(s,k);bindus[t]++;givers[t].push(g);}}return {bindus,givers,total:sum(bindus),sav386:d.sav.map((v,i)=>v+bindus[i])};}
function reduceV5(raw,occupied){const tri=raw.slice(),log=[];for(let i=0;i<4;i++){const signs=[i,i+4,i+8],before=signs.map(j=>tri[j]),m=Math.min(...before);if(m>0)signs.forEach(j=>tri[j]-=m);log.push({signs,before,after:signs.map(j=>tri[j])});}const e=root.ASHTAKVARGA.applyEkadhipatyaSodhana(tri,occupied);return {trikona:tri,final:e.reduced,trikonaLog:log,ekadhipatyaLog:e.log};}
function pinda(d,raw,mandala=false){const input=mandala?raw.map(v=>v===0?0:(v-1)%12+1):raw.slice(),occupied=[...new Set(A().G.map(g=>sg(d.natal[g].sid)))],red=reduceV5(input,occupied),rasi=sum(red.final.map((v,i)=>v*X().RASI[i])),graha=sum(A().G.map(g=>red.final[sg(d.natal[g].sid)]*X().GRAHA[g]));return {...red,input,rasi,graha,total:rasi+graha};}
function nat(d){if(d?.status!=='calculated')return null;const l=lagna(d),p=Object.fromEntries(A().G.map(g=>[g,pinda(d,d.bav[g].bindus)])),b=d.sav.map(v=>56-v),positive=pinda(d,d.sav,true),negative=pinda(d,b,true),H=n=>d.sav[add(d.asc,n)],natalRows=A().G.map(g=>{const sid=d.natal[g].sid,s=sg(sid),v=d.bav[g].bindus[s],house=h(s,d.asc),dg=N()?.dignity?.(g,d.natal),cb=N()?.combust?.(g,d.natal),nav=sg(sid*9),k=Math.floor((sid%30)/3.75),donor=A().KAKSHA[k],vargottama=nav===s;
 const good=OWN[g].includes(s)||EXALT[g]===s,up=[3,6,10,11].includes(house)||[3,6,10,11].includes(h(s,sg(d.natal.Moon.sid)));
 return {g,s,house,v,sav:d.sav[s],nav,vargottama,amplified:vargottama&&d.sav[s]>=30,dignity:dg?.label??'Unavailable',combust:cb?.active??null,donor,bindu:d.bav[g].contributorsBySign[s].includes(donor),up,good,contrast:good&&v<4?'Strong dignity / low BAV':(!good&&v>=5?'High BAV; dignity separate':'No simple override'),theme:phala(g,v)};});
 const asp=N()?.drishti?.(d.natal,d.asc)??null;
 const houseRows=Array.from({length:12},(_,i)=>{const house=i+1,sign=add(d.asc,house),occ=natalRows.filter(z=>z.house===house).map(z=>({g:z.g,tone:N()?.nature?.(z.g,d.natal)?.tone??null})),hits=asp?.filter(z=>z.house===house)??null,lord=X().LORD[sign];return {house,sign,sav:d.sav[sign],lord,lordBAV:d.bav[lord].bindus[sign],occupants:occ,aspects:hits?.map(z=>({g:z.planet,tone:z.tone}))??null};});
 const reference=[['Lagna',d.asc],...['Moon','Sun','Saturn'].map(g=>[g,sg(d.natal[g].sid)])].map(([name,s])=>({name,sign:add(s,11),points:d.sav[add(s,11)]}));
 const group=(label,signs)=>({label,signs,total:sum(signs.map(s=>d.sav[s]))});
 const phase=[group('Earlier symbolic phase',[11,0,1,2]),group('Middle symbolic phase',[3,4,5,6]),group('Later symbolic phase',[7,8,9,10])];
 const angular=[['Kendra',[1,4,7,10]],['Panapara',[2,5,8,11]],['Apoklima',[3,6,9,12]]].map(([n,hs])=>group(n,hs.map(j=>add(d.asc,j))));
 const dirSign=['East','South','West','North'].map((n,i)=>group(n,[i*3,i*3+1,i*3+2]));
 const dirHouse=[['East',[1,11,12]],['South',[8,9,10]],['West',[5,6,7]],['North',[2,3,4]]].map(([n,hs])=>group(n,hs.map(j=>add(d.asc,j))));
 const diffs=[10,12,2,6,1].map(j=>({expression:'H11 − H'+j,a:H(11),b:H(j),delta:H(11)-H(j)})),adjacent=Array.from({length:12},(_,i)=>({from:i+1,to:(i+1)%12+1,delta:H((i+1)%12+1)-H(i+1)}));
 const max=Math.max(...d.sav),min=Math.min(...d.sav),targets=[['Father / guidance','Sun',9],['Mother / home','Moon',4],['Siblings / initiative','Mars',3],['Maternal relations','Mercury',4],['Learning / creativity','Mercury',5],['Speech / expression','Mercury',2],['Work / exchange','Mercury',10],['Children / caregiving','Jupiter',5],['Partner / cooperation','Venus',7],['Shared responsibilities','Saturn',8]].map(([label,g,k])=>{const s=add(sg(d.natal[g].sid),k);return {label,g,k,s,v:d.bav[g].bindus[s],givers:d.bav[g].contributorsBySign[s]};});
 const domains=DOMAINS.map(([name,hs,gs,varga])=>({name,hs,gs,varga,houses:hs.map(house=>({house,s:add(d.asc,house),sav:H(house),lord:X().LORD[add(d.asc,house)],lordBAV:d.bav[X().LORD[add(d.asc,house)]].bindus[add(d.asc,house)]})),karakas:natalRows.filter(z=>gs.includes(z.g))}));
 const markers=houseRows.map(q=>{const pos=positive.total*q.sav,neg=negative.total*(56-q.sav),idx=z=>mod(z-1,27);return {house:q.house,pos,neg,positive:idx(pos),negative:idx(neg),positiveTrines:[idx(pos),mod(idx(pos)+9,27),mod(idx(pos)+18,27)],negativeTrines:[idx(neg),mod(idx(neg)+9,27),mod(idx(neg)+18,27)]};});
 const checks=[],push=(label,met,detail)=>checks.push({label,met,detail}),R=g=>natalRows.find(q=>q.g===g),sun=R('Sun'),moon=R('Moon'),mars=R('Mars'),jup=R('Jupiter'),ven=R('Venus'),mer=R('Mercury'),sat=R('Saturn'),mL=X().LORD[mer.s],md=R(mL),wax=mod(d.natal.Moon.sid-d.natal.Sun.sid,360)<180;
 push('Sun authority qualifier',sun.v>=5&&(sun.house===10||sun.house===1&&sun.good),'H10 or dignified Lagna, BAV ≥5');
 push('Sun upachaya qualifier',[3,6,11].includes(sun.house)&&sun.v>=3,'H3/H6/H11 and BAV ≥3');
 push('Moon waxing H9/H11',wax&&[9,11].includes(moon.house)&&moon.v>=5,'Waxing Moon, BAV ≥5');
 push('Moon exaltation and 8',moon.s===1&&moon.v===8,'Taurus, BAV 8');
 push('Sakata / low Moon points',[6,8,12].includes(h(moon.s,jup.s))&&moon.v<=3,'Moon H6/H8/H12 from Jupiter, BAV ≤3');
 push('Mars property / authority qualifier',mars.good&&[1,4,9,10].includes(mars.house)&&mars.v===8,'Own/exalted, H1/H4/H9/H10, BAV 8');
 push('Mars H10 land theme',mars.house===10&&mars.v===8,'H10, BAV 8');
 const favorableAspect=target=>asp===null?null:asp.some(z=>z.house===target&&z.tone==='supportive'),marsAspectVenus=asp===null?null:asp.some(z=>z.planet==='Mars'&&z.house===ven.house);
 push('Mercury dispositor learning qualifier',![1,4,5,7,9,10].includes(md.house)||md.v<=4?false:favorableAspect(md.house),'Dispositor angular/trinal, own BAV >4 and supportive drishti');
 push('Mercury dispositor friction',[6,8,12].includes(md.house)&&md.v<=3,'Dispositor H6/H8/H12, BAV ≤3');
 push('Jupiter authority / learning qualifier',jup.good&&[1,4,7,9,10].includes(jup.house)&&jup.v===8,'Own/exalted H1/H4/H7/H9/H10, 8; affliction separately');
 push('Jupiter high BAV in demanding house',[6,8,12].includes(jup.house)&&jup.v>=5,'H6/H8/H12, BAV ≥5');
 push('Venus Malavya position',ven.good&&[1,4,7,10].includes(ven.house),'Own/exalted kendra; BAV '+ven.v+'/8');
 push('Venus comforts / partnership qualifier',![1,4,5,7,9,10].includes(ven.house)||ven.v<5?false:marsAspectVenus===null?null:!marsAspectVenus,'Angular/trinal and BAV ≥5; no Mars drishti (not a marriage date)');
 push('Venus H1/H4/H10 comfort qualifier',[1,4,10].includes(ven.house)&&ven.v>=5,'BAV ≥5, H1/H4/H10');
 push('Jupiter / Moon property support',[1,4,5,7,9,10].includes(h(moon.s,jup.s))&&moon.v>3,'Moon angular/trinal from Jupiter, Moon BAV >3');
 push('Venus high trinal/angle support',[1,4,5,7,9,10].includes(ven.house)&&ven.v>=7,'Venus BAV 7–8 in angle/trine');
 push('H4 supportive occupancy or aspect',H(4)<=30?false:houseRows[3].occupants.some(z=>z.tone==='supportive')?true:favorableAspect(4),'SAV >30 with supportive occupancy or drishti');
 push('Saturn H1/H5 high points',[1,5].includes(sat.house)&&sat.v>=7,'H1/H5 and BAV ≥7, independent of dignity');
 push('SAV authority group',[1,9,10,11].every(k=>H(k)>30),'All four SAV >30');
 push('SAV H4 comfort benchmark',H(4)>30,'H4 SAV >30; occupancy/aspects separate');
 push('Lagna lord in H4 / SAV',R(X().LORD[d.asc]).house===4&&H(4)>30,'Lagna lord H4 and H4 SAV >30');
 return {lagna:l,pinda:p,positive,negative,markers,houseRows,rows:natalRows,reference,phase,angular,dirSign,dirHouse,diffs,adjacent,max,min,targets,domains,checks,natalSum:sum(natalRows.map(z=>z.v)),bands:d.sav.map(band),comparison:d.sav.map((v,i)=>({sign:i,sav:v,lagna:l.bindus[i],combined:l.sav386[i],complement:b[i]}))};
}
function mdBounds(m){if(!m)return null;const k=ORDER.indexOf(m.lord),a=m.ads?.[0],j=ORDER.indexOf(a?.lord);if(k<0||j<0||!F(a.fullStart))return null;let acc=0;for(let n=0;n<mod(j-k,9);n++)acc+=Y[(k+n)%9];const duration=Y[k]*YEAR,start=a.fullStart-duration*acc/120;return {start,end:start+duration};}
function period(r,t,provider){const d=r.a99,m=r.a82?.tree?.find(v=>v.start<=t&&t<v.end),w=root.AGENT82_EVENT_CASCADE?.active(r.a82?.tree,t);if(!m||!w||!['md','ad','pd','sd'].every(k=>F(d.natal[w[k]]?.sid)))return null;
 const basis=g=>A().G.includes(g)?g:g==='Rahu'?'Saturn':g==='Ketu'?'Mars':null,g=basis(w.md),b=d.bav[g],s=sg(d.natal[w.md].sid),nat=b.bindus[s],bounds=mdBounds(m),adSigns=OWN[w.ad]??[],ad=adSigns.map(s=>({s,v:b.bindus[s]})),adBand=!ad.length?'Unavailable (node has no standard owned sign)':ad.every(z=>z.v>5)?'Strong':ad.every(z=>z.v<4)?'Lower':'Mixed';
 let startP=null;if(bounds&&!m.elapsedClipped&&bounds.start>=r.a82.tree[0].start){const p=provider?.(bounds.start);if(p?.at===bounds.start&&p.positions?.[w.md]){const s=sg(p.positions[w.md].sid);startP={s,v:b.bindus[s],at:bounds.start};}}
 const fraction=bounds?Math.max(0,Math.min(1-Number.EPSILON,(t-bounds.start)/(bounds.end-bounds.start))):null, tw=fraction===null?null:Math.floor(fraction*12),eg=fraction===null?null:Math.floor(fraction*8),slot=(i,n)=>bounds?{start:bounds.start+(bounds.end-bounds.start)*i/n,end:bounds.start+(bounds.end-bounds.start)*(i+1)/n}:null;
 return {w,basis:g,proxy:g!==w.md,natal:nat,s,startP,clipped:!!m.elapsedClipped,ad,adBand,bounds,twelfth:tw===null?null:{i:tw+1,s:add(s,tw+1),v:b.bindus[add(s,tw+1)],...slot(tw,12)},eighth:eg===null?null:{i:eg+1,g:A().KAKSHA[eg],bindu:b.contributorsBySign[s].includes(A().KAKSHA[eg]),...slot(eg,8)},reference:['md','ad'].map(k=>({name:k.toUpperCase()+' '+w[k],sign:add(sg(d.natal[w[k]].sid),11),points:d.sav[add(sg(d.natal[w[k]].sid),11)]})),levels:['md','ad','pd','sd'].map(k=>{const q=w[k],z=basis(q),n=sg(d.natal[q].sid);return {level:k.toUpperCase(),g:q,basis:z,v:d.bav[z].bindus[n]};})};
}
function transit(d,p){if(!p)return null;const moon=sg(d.natal.Moon.sid),rows=A().G.map(g=>{const x=A().row(d,g,p)?.transit;if(!x)return {g,known:false};const house=h(x.sign,moon),[f,v]=VEDHA[g],i=f.indexOf(house),target=i>=0?v[i]:null,eligible=A().G.filter(z=>z!==g&&z!==EX[g]),missing=eligible.filter(z=>!p.positions[z]),block=target===null?[]:eligible.filter(z=>p.positions[z]&&h(sg(p.positions[z].sid),moon)===target),vedha=target===null?null:block.length?true:missing.length?null:false,donor=x.kaksha,rel=donor==='Ascendant'?null:N()?.relationship?.(g,donor,d.natal),giverSign=donor==='Ascendant'?d.asc:sg(d.natal[donor].sid),aspects=donor==='Ascendant'?[]:({Mars:[4,7,8],Jupiter:[5,7,9],Saturn:[3,7,10]}[donor]??[7]).map(k=>h(add(giverSign,k),d.asc));
 return {g,known:true,...x,moonHouse:house,favorable:i>=0,vedha,target,block,fromDonor:h(x.sign,giverSign),donorHouse:h(giverSign,d.asc),aspects,relation:rel?.compound??rel?.natural??null,theme:phala(g,x.points)};});
 const known=rows.filter(z=>z.known),min=known.filter(z=>z.kakshaBindu).length,max=min+7-known.length,sat=known.find(z=>z.g==='Saturn'),phase=[12,1,2].indexOf(sat?.moonHouse),sade=[12,1,2].map((k,i)=>{const s=add(moon,k);return {phase:i+1,s,v:d.bav.Saturn.bindus[s],sav:d.sav[s],active:sat?phase===i:null};});
 const nodes=A().NODES.map(g=>{const x=p.positions[g];if(!x)return {g};const basis=g==='Rahu'?'Saturn':'Mars',s=sg(x.sid);return {g,basis,s,points:d.bav[basis].bindus[s],sav:d.sav[s]};});
 return {rows,kaksha:{min,max,met:min>=4?true:max<4?false:null},sade,phase:sat?phase+1:null,nodes,bavSum:known.length===7?sum(known.map(z=>z.points)):null,savSum:known.length===7?sum(known.map(z=>z.sav)):null};
}
function event(d,p,route){if(!route||!p)return null;const types=DOMAINS.find(z=>z[1].join(',')===route.core?.join(','));const label=route.id??'',gs=/vehicle|car|conveyance/.test(label)?['Venus','Moon']:/property|house|land|construction|home/.test(label)?['Mars','Saturn']:/marriage|spouse|wedding/.test(label)?['Venus','Jupiter']:/business|trade|partnership/.test(label)?['Mercury','Saturn','Jupiter']:/job|career|promotion|appointment/.test(label)?['Saturn','Sun','Mercury']:types?.[2]??[];return {label:route.label??label,gs,rows:gs.map(g=>{const x=A().row(d,g,p)?.transit;return {g,v:x?.points??null,sav:x?.sav??null,kaksha:x?.kakshaBindu??null};}),houses:(route.core??[]).map(k=>({k,sav:d.sav[add(d.asc,k)]}))};}
root.AGENT131_AV=Object.freeze({LAGNA,VEDHA,PHALA,DOMAINS,band,tone,pointTone,phala,lagna,reduceV5,pinda,nat,mdBounds,period,transit,event});
if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT131_AV;
})(typeof window!=='undefined'?window:globalThis);
