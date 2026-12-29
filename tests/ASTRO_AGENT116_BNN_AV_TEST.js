const assert=require('assert/strict'),fs=require('fs'),path=require('path');
const s=JSON.parse(fs.readFileSync(path.join(__dirname,'../docs/agent116/study.json')));
require('../src/predictions/analysis/a116_bnn_av_pilot');require('../src/predictions/ui/a116_bnn_av_pilot_ui');
const a=s.ashtakavarga;
assert.equal(a.total,337);assert.equal(a.sav.reduce((n,x)=>n+x,0),337);assert.equal(a.asc,2);
for(const [g,b] of Object.entries(a.bav)){assert.equal(b.bindus.length,12);assert.equal(b.bindus.reduce((n,x)=>n+x,0),b.total);for(let i=0;i<12;i++)assert.equal(b.bindus[i],b.contributorsBySign[i].length);}
for(const e of s.events){assert.equal(e.near.n,60);assert.equal(e.inside.n,e.id==='trade_licence'?13:1);assert.equal(e.timeline.length,e.inside.n);assert.equal(e.inside.strictBav,0);assert.equal(e.near.strictBav,0);assert.equal(e.inside.jHigh,e.inside.n);assert.equal(e.near.jHigh,60);assert.equal(e.inside.sHigh,0);assert.equal(e.near.sHigh,0);
for(const z of e.timeline)for(const r of z.rows){if(['Rahu','Ketu'].includes(r.g)){assert.equal(r.points,null);assert.equal(r.kakshaBindu,null);}else {assert.equal(r.points,a.bav[r.g].bindus[r.sign]);assert.equal(r.kakshaBindu,a.bav[r.g].contributorsBySign[r.sign].includes(r.kaksha));}}}
assert.equal(s.events[2].inside.closeJupiterNatalMars,13);assert.equal(s.events[2].near.closeJupiterNatalMars,36);
assert.equal(s.events[3].inside.jBindu,0);assert.equal(s.events[0].inside.closeJupiterNatalJupiter,1);
for(const e of ['job_resignation','company_registration','trade_licence','business_launch'])assert.match(global.AGENT116_BNN_AV_UI.render(e),/BNN \+ Ashtakavarga historical verification/);
assert.equal(global.AGENT116_BNN_AV_UI.render('marriage'),'');
console.log('Agent116 fixed pairs, 337 SAV, individual BAV/Kaksha, day ranges, nearby tallies and UI PASS');
