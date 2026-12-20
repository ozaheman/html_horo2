'use strict';
const assert=require('assert/strict'),fs=require('fs');global.window=global;
const P=require('../src/predictions/analysis/natal_phaladesh.js'),E=require('../src/predictions/analysis/phaladesh_extended.js');
require('../src/data/shastra_rules.js');require('../src/core/shastra_chart_facts.js');const SH=require('../src/core/shastra_inference.js');
require('../src/predictions/analysis/graha_maitri.js');const S=require('../src/predictions/analysis/strength_profile.js');
const K=require('../src/predictions/analysis/kundli_report.js');require('../src/predictions/analysis/integrated_event_timing.js');require('../src/predictions/analysis/event_boundary_timeline.js');
const Y=require('../src/predictions/analysis/yoga_activation_timeline.js');
const chart={asc:{sid:1},planets:{Sun:{sid:6},Moon:{sid:92},Mars:{sid:280},Mercury:{sid:22},Jupiter:{sid:94},Venus:{sid:32},Saturn:{sid:195},Rahu:{sid:65},Ketu:{sid:245}}},birth={ayan:'lahiri',utcOff:4,ephem:'swiss'},base=Date.UTC(2027,0,1),day=86400000;
assert.deepEqual(Y.calendarRange('2027-01-01','2027-01-01',4),{start:base-14400000,end:base+day-14400000,offset:4});
assert.equal(Y.calendarRange('2027-02-29','2027-03-01',4),null);assert.equal(Y.calendarRange('2027-01-02','2027-01-01',4),null);assert.equal(Y.calendarRange('2027-01-01','2027-01-01',15),null);
const make=(a,b,l,p)=>({lord:l,start:a,end:b,ads:[{lord:l,start:a,end:b,pds:[{lord:p,start:a,end:b}]}]});
const tree=[make(base+.5,base+day+.5,'Mars','Venus'),make(base+day+.5,base+2*day,'Jupiter','Moon'),make(base+3*day,base+4*day,'Saturn','Mercury')];
const schedule=Y.flatten(tree,base,base+5*day);assert.equal(schedule.windows[0].start,base+1);assert.equal(schedule.windows[0].end,schedule.windows[1].start);assert.equal(schedule.gaps.length,3);
assert.throws(()=>Y.flatten([tree[0],tree[0]],base,base+day),/Overlapping/);
const ph=P.evaluate(chart,{birth}),ex=E.evaluate(chart,{phaladesh:ph,birth}),inf=global.SHASTRA_INFERENCE.evaluate(chart,{phaladesh:ph,extended:ex,birth}),strength=S.evaluate(chart,{birth,phaladesh:ph,extended:ex,at:base,inference:inf});
const patterns=Y.patterns(chart,ph,ex,inf,strength);assert.equal(patterns.filter(x=>x.id==='GAJAKESARI').length,1);assert.ok(patterns.some(x=>x.id==='MAHAPURUSHA_Mars'&&x.status==='matched'));assert.ok(patterns.every(y=>y.competing.every(h=>!y.core.includes(h)&&!y.support.includes(h))));
const y=patterns.find(x=>x.id==='MAHAPURUSHA_Mars'),profiles={Mars:{starHouses:[10],subHouses:[10],sslHouses:[6],combined:[10,6]}};
const ev=Y.periodEvidence(y,schedule.windows[0],profiles,K);assert.ok(ev.eligible);assert.deepEqual(ev.active,['MD','AD']);assert.equal(ev.status,'mixed');assert.equal(Y.periodEvidence(y,schedule.windows[1],profiles,K).eligible,false);
const tasks=Array.from({length:200},(_,index)=>({index,start:index*10,end:index*10+10})),fake=[{windows:tasks.map(x=>({...x,eligible:true}))}];
const plan=Y.samplePlan(fake,tasks,12);assert.equal(plan.tasks.length,12);assert.equal(plan.tasks[0].index,0);assert.equal(plan.tasks.at(-1).index,199);assert.ok(plan.tasks.every(t=>t.start<=t.at&&t.at<t.end));assert.equal(Y.samplePlan(fake,tasks,1000).tasks.length,72);assert.equal(Y.samplePlan(fake,tasks,0).tasks.length,0);
const tone=v=>({status:v});assert.equal(Y.sampleTone({constraints:[]},...Array(5).fill(tone('supportive'))).status,'supportive');assert.equal(Y.sampleTone({constraints:['Combust Mercury']},...Array(5).fill(tone('supportive'))).status,'mixed');assert.equal(Y.sampleTone({constraints:[]},tone('undetermined'),...Array(4).fill(tone('supportive'))).status,'undetermined');
(async()=>{
 let calls=0,ann=0;
 const opts={birth,testProvider:true,at:base,tree,start:base,end:base+5*day,offset:4,phaladesh:ph,extended:ex,inference:inf,strength,kpData:{error:'Fixture missing KP'},maxSamples:2,snapshot:()=>{calls++;return {positions:chart.planets,source:'Synthetic fixture',sbc:{error:'No fixture SBC'}};},annualProvider:{at:()=>{ann++;return {year:2027,start:base,end:base+365*day,yearLord:'Jupiter',yearLordHouse:4,munthaLord:'Mars',munthaHouse:10,mudda:[{lord:'Mars',house:10,start:base,end:base+day},{lord:'Jupiter',house:4,start:base+day,end:base+365*day}]};}},yieldUI:async()=>{}};
 const r=await Y.evaluate(chart,opts);assert.equal(r.status,'partial');assert.equal(r.calls,2);assert.equal(calls,2);assert.equal(ann,1);assert.equal(r.gaps.length,3);assert.ok(r.plan.capped);assert.ok(r.yogas.every(x=>x.windows.length===3));assert.ok(r.samples.every(x=>x.entries.every(e=>e.status==='undetermined')));assert.ok(r.yogas.every(x=>x.windows.every(w=>!w.sample||w.eligible)));
 const html=Y.render(r);for(const s of ['Sampled instants only','data-yt-focus','data-yt-export','Coverage','yoga-specific KP cusp'])assert.ok(html.toLowerCase().includes(s.toLowerCase()),s);
 assert.equal(Y.csv(r).split('\r\n').length,1+r.yogas.length*3);assert.equal(Y.selection(r,y.id,'all',900).page,0);assert.equal(Y.selection(r,y.id,'sampled').total,r.yogas.find(x=>x.id===y.id).counts.sampled);
 assert.equal((await Y.evaluate(chart,{...opts,live:()=>false})).status,'cancelled');assert.equal((await Y.evaluate(chart,{...opts,end:base})).status,'unavailable');
 const idx=fs.readFileSync('index.html','utf8'),ui=fs.readFileSync('src/predictions/ui/predictions_ui.js','utf8');assert.ok(idx.includes('value="yoga_timeline"')&&idx.includes('yoga_activation_timeline.js'));assert.ok(ui.includes('yogaMount=()=>Y.bind'));

 // Exercise the shipped standalone preview's actual handlers with DOM
 // contracts (no browser executable in the current build environment).
 const fixture=JSON.parse(fs.readFileSync('docs/validation/ASTRO_AGENT43_YOGA_TIMELINE_SWISS.json','utf8'));
 const events={},focus={value:'GAJAKESARI',addEventListener:(n,f)=>events.focus=f},filter={value:'active',addEventListener:(n,f)=>events.filter=f},detail={innerHTML:''};
 const host={querySelector:s=>s==='[data-yt-focus]'?focus:s==='[data-yt-filter]'?filter:detail,addEventListener:(n,f)=>events.click=f},container={querySelector:()=>host,contains:()=>true};
 let alive=true;Y.bind(container,fixture,()=>alive);events.focus();assert.ok(detail.innerHTML.includes('Page 1 of 2'));
 const btn={dataset:{ytPage:'1'},disabled:false};events.click({target:{closest:s=>s==='[data-yt-page]'?btn:null}});assert.ok(detail.innerHTML.includes('Page 2 of 2'));
 filter.value='mixed';events.filter();assert.ok(detail.innerHTML.includes('Page 1 of 2'));
 focus.value='MAHAPURUSHA_Mars';events.focus();assert.equal(filter.value,'all');filter.value='active';events.filter();assert.ok(detail.innerHTML.includes('No intervals match'));
 const old=detail.innerHTML;alive=false;focus.value='GAJAKESARI';events.focus();assert.equal(detail.innerHTML,old);
 const preview=fs.readFileSync('docs/validation/ASTRO_AGENT43_YOGA_TIMELINE_PREVIEW.html','utf8');const scripts=preview.split('<script>').slice(1).map(x=>[null,x.split('</script>')[0]]);assert.equal(scripts.length,3);
 for(const m of scripts)new (require('vm').Script)(m[1]);
 const context={window:{},document:{body:container,getElementById:()=>({addEventListener(){}})},console};context.window=context;require('vm').createContext(context);for(const m of scripts)require('vm').runInContext(m[1],context);assert.ok(events.focus&&events.filter&&events.click);
 console.log('AGENT43 YOGA ACTIVATION PASS · ranges, fractional boundaries, gaps, formation, exact participants, KP, shared sampling, annual reuse, missing layers, cancellation and CSV/UI contracts');
})().catch(e=>{console.error(e);process.exitCode=1;});
