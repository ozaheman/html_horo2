'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),dir=path.join(__dirname,'..');
require('../src/predictions/analysis/a112_marriage_pilot.js');require('../src/predictions/ui/a112_marriage_pilot_ui.js');
const x=global.AGENT112_MARRIAGE_PILOT;
const csv=fs.readFileSync(path.join(dir,'docs/agent112/daily_flags.csv'),'utf8').trim().split(/\r?\n/);const headings=csv.shift().split(',');const rows=csv.map(line=>Object.fromEntries(line.split(',').map((v,i)=>[headings[i],v])));
assert.equal(rows.length,9965);assert.equal(rows[0].date,'1999-09-18');assert.equal(rows.at(-1).date,'2026-12-29');
const yes=(r,k)=>r[k]==='True';
const stages={strict:r=>yes(r,'strict'),kp:r=>yes(r,'kp'),geometry:r=>stages.kp(r)&&yes(r,'geometry'),navamsa:r=>stages.geometry(r)&&yes(r,'navamsa'),slow:r=>stages.navamsa(r)&&yes(r,'slow'),av:r=>stages.slow(r)&&yes(r,'av'),protected:r=>stages.av(r)&&yes(r,'protected'),sbc:r=>stages.av(r)&&yes(r,'sbc')};
const actual=rows.find(r=>r.date==='2010-11-18');
for(const [k,gate] of Object.entries(stages)){assert.equal(rows.filter(gate).length,x.whole[k].n,k);assert.equal(gate(actual),x.whole[k].hit,k);}
assert.deepEqual(rows.filter(stages.protected).map(r=>r.date),x.shortlist.map(r=>r.date));assert.equal(x.shortlist.length,6);assert.equal(stages.protected(actual),true);assert.equal(stages.sbc(actual),false);assert.equal(x.rank.greater,1);assert.equal(x.rank.equal,9);
assert.equal(x.sensitivity.filter(q=>q.p==='A'&&q.kp.SSL).length,11);assert.equal(x.sensitivity.filter(q=>q.p==='B'&&q.kp.SL).length,10);assert.equal(x.sensitivity.filter(q=>q.p==='B'&&q.strict).length,5);assert.equal(x.cases.length,2);for(const r of x.cases){assert.equal(r.comparison.kp.hit,true);assert.equal(r.comparison.kg.hit,false);assert.equal(r.comparison.kp.nearby,60);}
const html=global.AGENT112_MARRIAGE_PILOT_UI.render();for(const token of ['Six candidate calendar days','2010-11-18','Recorded marriage','Tony Blair','Jennifer Aniston','Birth-time sensitivity','not the selected profile','not probabilities'])assert.ok(html.includes(token),token);
const index=fs.readFileSync(path.join(dir,'index.html'),'utf8');assert.ok(index.includes('v'+JSON.parse(fs.readFileSync(path.join(dir,'version.json'),'utf8')).version));assert.ok(index.indexOf('a112_marriage_pilot.js')<index.indexOf('a112_marriage_pilot_ui.js'));assert.ok(index.indexOf('a112_marriage_pilot_ui.js')<index.indexOf('a103_event_finder_ui.js'));
console.log('Agent112: 9965 samples / 8 filter totals / actual-date matching / 22 birth-time variations / 2 reused comparison cases / 6 shortlist days / research UI checks passed');
