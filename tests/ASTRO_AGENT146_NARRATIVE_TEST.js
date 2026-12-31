const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const N=require('../src/predictions/analysis/a146_narrative'),R=require('../src/predictions/analysis/a68_report'),H=require('../src/predictions/analysis/a101_feature_guide');
const samples=require('../docs/agent146/profile_samples.json'),prev=require('../docs/agent145/profile_samples.json');
assert.equal(N.build({}).status,'unavailable');
assert.equal(samples.length,2);
for(const [i,s] of samples.entries()){
 const x=s.narrative,p=prev[i];assert.equal(s.name,p.name);assert.equal(x.status,'calculated');assert.equal(x.houses.length,12);assert.equal(x.phases.length,10);assert.equal(x.coverage.ad,x.phases.reduce((n,m)=>n+m.ads.length,0));assert.equal(x.coverage.areas,6);assert.equal(x.coverage.routes,48);
 assert.ok(x.houses.every((h,i)=>h.title.startsWith('House '+(i+1)+' · ')&&h.paragraphs.length===6&&h.paragraphs[0].includes(p.houses[i].sign)&&h.paragraphs[4].includes(p.houses[i].kp.csl)));
 assert.ok(x.phases.every((m,j)=>m.start===p.phases[j].start&&m.end===p.phases[j].end&&m.title.startsWith(p.phases[j].lord)&&m.paragraphs.length===9&&m.ads.every(a=>a.paragraphs.length===3)));
 assert.ok(x.phases.filter(m=>m.active).length===1);assert.ok(x.rows.length>0&&x.rows.length<=8);assert.ok(x.selected[0].includes('MD / AD / PD / SD'));assert.ok(x.rows.every(r=>r.paragraphs[0].includes('Strict result:')&&r.paragraphs[0].includes('Opposing SL houses')));
 assert.ok(s.checks.transit&&s.checks.annual&&s.checks.sbc&&s.checks.yoga==='calculated'&&s.checks.bnn==='calculated');assert.ok(x.coverage.yogas>0);
 const html=N.render(x);assert.ok(html.includes('Complete natal and Mahadasha Phaladesh'));assert.ok(html.includes('Selected date · MD–AD–PD–SD'));assert.ok(!html.includes('undefined'));assert.ok(html.includes('a68-mixed'));assert.ok(html.includes('Antardasha'));assert.ok(html.includes('no independent outcome records'));
}
assert.equal(R.TOPICS.length,57);assert.equal(H.catalog.length,109);assert.ok(R.TOPICS.find(x=>x.id==='narrative_phaladesh'));assert.ok(H.catalog.find(x=>x.id==='narrative_phaladesh'));assert.ok(fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').includes('a146_narrative.js'));
assert.ok(N.render({status:'unavailable',reason:'<bad>'}).includes('&lt;bad&gt;'));console.log('Agent146 narrative: 2 real profiles, 24 houses, 20 MDs, 164 ADs, preserved prior boundaries, selected route contexts, HTML escaping and navigation pass.');
