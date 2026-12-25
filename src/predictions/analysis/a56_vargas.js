/* Versioned Agent56 chart construction. Never replaces production divLon. */
(function(root){
'use strict';
const F=Number.isFinite,mod=(x,n=12)=>(x%n+n)%n,sign=x=>F(x)?Math.floor(mod(x,360)/30):null,
G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],C=G.slice(0,7),
L=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'],
S=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const refs={bphs:'https://www.horasad.com/download/ebooks/BRIHAT_PARASHARA_HORA_SHASTRA_1.pdf',rao:'https://studylib.net/doc/27086998/vedic-astro-textbook',compound:'https://storage.yandexcloud.net/j108/library/tpg6o28l/C.S._Patel_-_Navamsa_in_Astrology.pdf',higher:'https://www.vedicastrologer.org/articles/pp_cond_dasas.pdf'};
const def=[
[1,'Rashi','Life, personality, body','D1 sign',[1,2,3,4,5,6,7,8,9,10,11,12]],
[2,'Hora','Resources and wealth','Odd Leo/Cancer; even Cancer/Leo',[2,8,11,12]],
[3,'Drekkana','Siblings, skills, courage','From natal sign, 5th, 9th',[3,5,6]],
[4,'Chaturthamsa','Home, land, property','From natal sign, 4th, 7th, 10th',[4,12]],
[5,'Panchamsa','Public recognition, authority','Rao: odd Aries/Aquarius/Sagittarius/Gemini/Libra; even Taurus/Virgo/Pisces/Capricorn/Scorpio',[5,10,11]],
[6,'Shashtamsa','Traditional challenge context','Rao: odd Aries; even Libra',[6]],
[7,'Saptamsa','Children, progeny','Odd from sign, even from 7th',[5]],
[8,'Ashtamsa','Complex transitions and obstacles','Rao: movable Aries, fixed Sagittarius, dual Leo',[8]],
[9,'Navamsa','Relationships, dharma, inner dignity','Movable itself, fixed 9th, dual 5th',[1,7,9]],
[10,'Dasamsa','Profession, public responsibility','Odd itself, even 9th',[2,6,7,10,11]],
[11,'Rudramsa','Traditional disruption/closure context','Rao: reverse count from Aries, then forward parts',[8,12]],
[12,'Dwadasamsa','Parents, family lineage','Count from natal sign',[2,4,9,10]],
[16,'Shodasamsa','Conveyances, comforts','Movable Aries, fixed Leo, dual Sagittarius',[4]],
[20,'Vimsamsa','Spiritual practice, teaching','Movable Aries, fixed Sagittarius, dual Leo',[9,12]],
[24,'Siddhamsa','Education, learning','Odd Leo, even Cancer',[3,5,9]],
[27,'Bhamsha','Traditional strength and weakness','Fire Aries, earth Cancer, air Libra, water Capricorn',[1,3,6]],
[30,'Trimsamsa','Traditional obstacles','Unequal odd 5/5/8/7/5; even 5/7/8/5/5',[6,8,12]],
[40,'Khavedamsa','Ancestral, auspicious/challenging context','Odd Aries, even Libra',[1,4,9,12]],
[45,'Akshavedamsa','Conduct and general context','Movable Aries, fixed Leo, dual Sagittarius',[1,9,10]],
[60,'Shashtiamsa','Fine-grained traditional context','Count from occupied sign (Rao); alternatives exist',[1,2,3,4,5,6,7,8,9,10,11,12]],
[81,'Nava-navamsa','Compound navamsa context','D9 of D9',[7,9]],
[108,'Navamsa-dwadasamsa','Compound lineage/dharma context','D12 of D9 (not D9 of D12)',[9,12]],
[144,'Dwadas-dwadasamsa','Compound lineage context','D12 of D12',[2,4,9,12]]
];
const extra=[5,6,8,11],higher=[81,108,144],classical=def.map(a=>a[0]).filter(d=>!extra.includes(d)&&!higher.includes(d));
const META=def.map(([d,name,theme,formula,houses])=>({d,name,theme,formula,houses,group:classical.includes(d)?'Shodashavarga':extra.includes(d)?'Additional (Rao convention)':'Compound / exploratory',source:higher.includes(d)?refs.compound:extra.includes(d)||d===60?refs.rao:refs.bphs}));
const GROUPS={Shadvarga:{1:6,2:2,3:4,9:5,12:2,30:1},Saptavarga:{1:5,2:2,3:3,7:2.5,9:4.5,12:2,30:1},Dashavarga:{1:3,2:1.5,3:1.5,7:1.5,9:1.5,10:1.5,12:1.5,16:1.5,30:1.5,60:5},Shodashavarga:Object.fromEntries(classical.map(d=>[d,({1:3.5,2:1,3:1,9:3,16:2,30:1,60:4})[d]??.5]))};
function segment(x,d){
 if(!F(x)||!META.some(m=>m.d===d))return null;
 x=mod(x,360);const s=sign(x),r=x%30,odd=s%2===0,k=Math.min(d-1,Math.floor(r*d/30+1e-11));let t,degree=mod(r*d,30);
 switch(d){
 case 1:t=s;break;case 2:t=odd===(k===0)?4:3;break;case 3:t=s+4*k;break;case 4:t=s+3*k;break;
 case 5:t=(odd?[0,10,8,2,6]:[1,5,11,9,7])[k];break;case 6:t=(odd?0:6)+k;break;case 7:t=s+(odd?0:6)+k;break;
 case 8:case 20:t=[0,8,4][s%3]+k;break;case 9:t=s*9+k;break;case 10:t=s+(odd?0:8)+k;break;case 11:t=-s+k;break;case 12:case 60:t=s+k;break;
 case 16:case 45:t=[0,4,8][s%3]+k;break;case 24:t=(odd?4:3)+k;break;case 27:t=[0,3,6,9][s%4]+k;break;
 case 30:{const b=odd?[0,5,10,18,25,30]:[0,5,12,20,25,30],i=b.findIndex((v,i)=>i>0&&r<v)-1;t=(odd?[0,10,8,2,6]:[1,5,11,9,7])[i];degree=30*(r-b[i])/(b[i+1]-b[i]);return {sign:t,degree,part:i+1,lon:t*30+degree};}
 case 40:t=(odd?0:6)+k;break;
 case 81:case 108:case 144:{const a=segment(x,d===144?12:9),b=segment(a.lon,d===81?9:12);return {...b,part:k+1,first:a.part,second:b.part};}
 }
 t=mod(t);return {sign:t,degree,part:k+1,lon:t*30+degree};
}
function house(s,a){return mod(s-a)+1;}
function build(natal){
 if(!F(natal?.asc?.sid)||!G.every(g=>F(natal?.planets?.[g]?.sid)))return null;
 const charts={};
 for(const m of META){const d=m.d,a=segment(natal.asc.sid,d),p={};
  for(const g of G){const z=segment(natal.planets[g].sid,d);const ruler=L[z.sign],r=root.NATAL_PHALADESH?.relationship(g,ruler,natal.planets)?.compound??null;
   p[g]={sign:z.sign,house:house(z.sign,a.sign),part:z.part,ruler,relation:C.includes(g)?r:null,own:C.includes(g)&&g===ruler};}
  const houses=Array.from({length:12},(_,i)=>{const s=mod(a.sign+i),lord=L[s];return {house:i+1,sign:s,lord,lordHouse:p[lord].house,occupants:G.filter(g=>p[g].house===i+1)};});
  charts[d]={d,asc:a.sign,ascPart:a.part,planets:p,houses};
 }
 const scale={Own:20,'Great friend':18,Friend:15,Neutral:10,Enemy:7,'Bitter enemy':5};
 const vim=Object.fromEntries(C.map(g=>[g,Object.fromEntries(Object.entries(GROUPS).map(([name,w])=>{const rows=Object.entries(w).map(([d,weight])=>{const r=charts[d].planets[g].relation,viswa=scale[r]??null;return {d:+d,weight,relation:r,viswa,points:F(viswa)?weight*viswa/20:null};});return [name,{total:rows.every(r=>F(r.points))?+rows.reduce((n,r)=>n+r.points,0).toFixed(3):null,rows}];}))]));
 return {charts,vim,note:'Vimsopaka using BPHS 20-point group weights, Varga Viswa compound relation derived from D1 natural/temporary friendship; no node grades. Fine-chart birth-clock sensitivity is reported separately.'};
}
function clockSensitivity(ctx){
 if(!ctx?.birth||!F(ctx.at)||ctx.birth.ephem!=='swiss'||!root.sweLoaded)return null;
 const b=ctx.birth,variants=[];try{
 for(let minutes=-5;minutes<=5;minutes++){const jd=(ctx.at+minutes*60000)/86400000+2440587.5,asc=minutes===0?ctx.natal.asc:root.computeAsc(jd,b.lat,b.lon,b.utcOff,b.ayan,1),p=[-5,0,5].includes(minutes)?(minutes===0?ctx.natal.planets:root.computeAll(jd,b.ayan,1,'swiss')):null;
 variants.push({minutes,asc:asc.sid,p:p&&Object.fromEntries(G.map(g=>[g,p[g]?.sid]))});}
 return Object.fromEntries(META.map(m=>{const asc=variants.map(v=>segment(v.asc,m.d)?.sign??null),planets=Object.fromEntries(G.map(g=>[g,variants.filter(v=>v.p).map(v=>segment(v.p[g],m.d)?.sign??null)]));return [m.d,{ascStable:asc.every(x=>x!==null&&x===asc[5]),ascVariants:asc,planetsStable:Object.fromEntries(G.map(g=>[g,planets[g].every(x=>x!==null&&x===planets[g][1])])),planetVariants:planets}];}));
 }catch(e){return null;}
}
root.AGENT56_VARGAS=Object.freeze({META,GROUPS,refs,classical,extra,higher,G,C,L,S,sign,house,segment,build,clockSensitivity});if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT56_VARGAS;
})(typeof window!=='undefined'?window:globalThis);
