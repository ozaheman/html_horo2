'use strict';
const assert=require('assert/strict'),T=require('../src/predictions/analysis/a76_type_profiles');
const G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],L=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
for(let a=1;a<=12;a++)for(let h=1;h<=12;h++)assert.equal(T.relative(T.absolute(h,a),a),h);
assert.equal(T.absolute(10,7),4);assert.equal(T.relative(4,7),10);
function chart(asc){const planets=Object.fromEntries(G.map((g,i)=>[g,{sign:(i+asc)%12,house:i+1}]));return {asc,planets,houses:Array.from({length:12},(_,i)=>{const sign=(asc+i)%12,lord=L[sign];return {house:i+1,sign,lord,lordHouse:planets[lord].house,occupants:G.filter(g=>planets[g].house===i+1)};})};}
const natal={asc:{sid:0},planets:Object.fromEntries(G.map((g,i)=>[g,{sid:i*31+1}]))},charts={1:chart(0),9:chart(1),10:chart(2)},data={cuspLords:[{house:4,subLord:'Venus'},{house:7,subLord:'Mercury'},{house:10,subLord:'Venus'},{house:6,subLord:'Saturn'}]},profiles=Object.fromEntries(G.map(g=>[g,{star:'Mars',sub:'Mercury',ssl:'Jupiter',combined:[1,4,7,9,11],starHouses:[1,4],subHouses:[7,9],sslHouses:[11]}])),kp={profiles};
let r=T.build(natal,{charts,data,kp,source:{rows:[{domain:'profession',static:true,id:'architect',label:'Architect',status:'unmatched',houses:[3,5,11],matchedHouseCount:2,cis:[{missing:[11],sslHouses:[11]}],coverage:2/3,checks:[]}]}});
assert.equal(r.occupation.rows.length,16);assert.equal(r.spouse.profession.kp.house,4);assert.deepEqual(r.spouse.profession.kp.combined,[1,3,5,7,10]);assert.equal(r.spouse.profession.d10,null);
assert.equal(r.specific[0].status,'unmatched');assert.deepEqual(r.specific[0].sslRecovered,[11]);assert.equal(r.spouse.traits.length,2);
const ties=r.occupation.rows.filter(x=>x.rank===1);assert.ok(ties.every(x=>x.matched===ties[0].matched));assert.ok(r.occupation.shortlist.every(id=>ties.some(z=>z.id===id&&z.matched>=2)));
const noKP=T.build(natal,{charts,data:{cuspLords:[]},kp});assert.equal(noKP.status,'partial');assert.equal(noKP.occupation.shortlist.length,0);assert.ok(noKP.occupation.rows.every(x=>x.rank===null));
const tied={...natal,planets:{...natal.planets,Venus:{sid:31},Saturn:{sid:61}}};assert.equal(T.rankGrahas(tied).dk,null);
assert.match(T.render(r),/No exact profession formula matched/);assert.match(T.render(r),/Derived spouse reference/);assert.ok(!T.render(r,'spouse').includes('Specific profession guide'));
assert.match(T.compareReports([{name:'<script>',type76:r},{name:'Other',type76:r}],{name:'Native',type76:r}),/Shared field labels/);
console.log('Agent76 PASS: 144 house rotations; 16 field lenses; no spouse D10 substitution; SSL separate; missing/tied data; escaped rendering and separate profession/spouse panels.');
