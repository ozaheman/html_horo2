'use strict';
const fs=require('fs'),path=require('path'),out=path.join(__dirname,'../docs/agent156');
global.window=global;
for(const f of ['a55_case_registry','a56_case_registry','a58_case_registry','a59_case_registry','a59_extended_registry']) require('../src/predictions/analysis/'+f+'.js');
const profiles=[...AGENT55_CASE_REGISTRY.profiles,...AGENT56_NEW_CASES,...AGENT58_NEW_CASES,...AGENT59_NEW_CASES,...AGENT59_EXTENDED_CASES];
const map={appointment:'appointment',promotion:'promotion',award:'recognition',election_win:'election',sports_win:'competition',career_entry:'employment',business_launch:'business_launch',retirement:'exit',job_change:'job_change',creative_release:'product_launch',income_contract:'contract',earned_income:'competition',spiritual_role:'appointment',public_honor:'recognition'};
const zoneFor=(p,e)=>e.subtype==='award'&&e.source.url.includes('oscars.org')?'America/Los_Angeles':({Indira:'Asia/Kolkata',Rahul:'Asia/Kolkata',Rajiv:'Asia/Kolkata',Donald:'America/New_York',Barack:'America/New_York',Kamala:'America/New_York',Winston:'Europe/London',Queen:'Europe/London',Pope:'Europe/Rome',Sachin:'Asia/Kolkata',Lionel:e.subtype==='sports_win'?'Asia/Qatar':'Europe/Paris',Roger:'Europe/London',Marie:'Europe/Stockholm',Linus:'Europe/Oslo',François:'Europe/Stockholm',Simone:e.date==='2024-08-01'?'Europe/Paris':'Asia/Tokyo',Richard:'America/New_York',Jimmy:'America/New_York',Al:'America/New_York',Walt:'America/Los_Angeles',Ted:'America/New_York',Rupert:'America/New_York',Steve:'America/Los_Angeles',Martha:'America/New_York',Thomas:'America/New_York',Bruce:'America/Los_Angeles',Tiger:'America/New_York',Muhammad:'America/New_York',Serena:'America/New_York',Oprah:'America/Chicago',Beyoncé:'America/New_York',Lee:'America/Detroit',George:'America/Los_Angeles'})[p.name.split(' ')[0]]||'UTC';
const roster=[],ps=new Map(),seen=new Set();
function add(p,e){if(!p?.time||!/^A(A)?(?: |$)/.test(p.rating)||!Number.isFinite(p.utcOff)||!Number.isFinite(p.lat)||!Number.isFinite(p.lon)||!/^\d{4}-\d{2}-\d{2}$/.test(e.date)||!e.source||seen.has(p.name+'|'+e.date+'|'+e.class))return;seen.add(p.name+'|'+e.date+'|'+e.class);ps.set(p.name,p);roster.push({...e,name:p.name,cluster:p.name,zone:e.zone||'UTC'});}
for(const p of profiles){const b=p.birth;if(!b?.time)continue;const q={name:p.name,date:b.date,time:b.time,lat:b.lat,lon:b.lon,utcOff:b.offset,rating:b.rating,birthSource:b.source?.url,field:p.field};for(const e of p.events){if(e.precision!=='day'||!map[e.subtype]||!['occurred','absent'].includes(e.outcome)||!e.source?.url||e.source.url.includes('astro.com'))continue;
 // Exclude disputed US Open date and award ceremony vs broader role ambiguity.
 if(p.name==='Serena Williams'&&e.date==='1999-09-12')continue;
 // Pope and religious role milestone is a documented appointment/ordination proxy, not promotion.
 add(q,{id:e.id,date:e.date,class:map[e.subtype],label:e.label,source:e.source.url,outcome:e.outcome==='occurred',cohort:'registry replay',zone:zoneFor(p,e),zoneNote:'Reference civil-noon zone; actual milestone hour not established.'});}}
const a144=require('../docs/agent144/inputs.json'),truth=Object.fromEntries(require('../docs/agent144/truth.json').map(e=>[e.id,e]));
const rmap={business_contract:'contract',product_launch:'product_launch',employment:'employment',design_win:'project_award',project_award:'project_award',appointment:'appointment',business_launch:'business_launch'};
for(const e of a144.cases){const p=a144.profiles.find(p=>p.name===e.name),v=truth[e.id];if(!rmap[e.route]||!v?.date||!p||e.cohort==='User replay')continue;add(p,{...v,class:rmap[e.route],outcome:true,zone:e.zone,cohort:'Agent144 replay',quality:e.quality});}
for(const f of ['agent137','agent139','agent143']){const d=require('../docs/'+f+'/'+(f==='agent143'?'new_cases':'frozen_cases')+'.json');for(const e of d.events){const p=d.profiles.find(p=>p.name===e.name);if(rmap[e.route])add(p,{...e,class:rmap[e.route],outcome:true,cohort:f+' replay'});}}
const b155=require('../docs/agent155/career_benchmark.json');for(const x of b155.cases)add(x.event.profile,{id:'a155-'+x.event.profile.name,date:x.event.date,class:'promotion',outcome:true,zone:x.event.zone,label:x.event.label,source:x.event.source,cohort:'Agent155 replay'});
// New dates researched independently (event records, not a new-person holdout).
const fresh=[
['Steve Jobs','2001-05-19','expansion','Apple opens its first two retail stores (company expansion proxy)','https://www.apple.com/newsroom/2001/05/21Apple-Retail-Stores-Welcome-Over-7700-People-in-First-Two-Days/','America/Los_Angeles'],
['Rupert Murdoch','2013-06-28','partnership_change','News Corp completes business separation (corporate restructuring proxy)','https://www.sec.gov/Archives/edgar/data/1308161/000119312513281456/d562317dex991.htm','America/New_York'],
['Richard Nixon','1974-08-09','exit','Resignation from presidency','https://www.archives.gov/files/historical-docs/doc-content/images/nixon-resignation-letter.pdf#page=1','America/New_York'],
['Jimmy Carter','1977-01-20','appointment','Presidential inauguration','https://www.inaugural.senate.gov/48th-inaugural-ceremonies/','America/New_York'],

['Steve Jobs','2011-08-24','exit','Resigned as Apple CEO; continued as chairman','https://www.apple.com/au/newsroom/2011/08/24Steve-Jobs-Resigns-as-CEO-of-Apple/','America/Los_Angeles'],
['Steve Jobs','2006-05-05','partnership_change','Pixar acquisition completed; Jobs joined Disney board (corporate merger proxy)','https://www.sec.gov/Archives/edgar/data/1001039/000119312506103659/d8k.htm','America/Los_Angeles'],
['Steve Jobs','2006-01-24','contract','Disney/Pixar merger agreement dated; not closing','https://www.sec.gov/Archives/edgar/data/1001039/000119312506103659/d8k.htm','America/Los_Angeles'],
['Richard Nixon','1969-01-20','appointment','First presidential inauguration','https://www.inaugural.senate.gov/46th-inaugural-ceremonies/','America/New_York'],
['Richard Nixon','1973-01-20','appointment','Second presidential inauguration','https://www.inaugural.senate.gov/47th-inaugural-ceremonies/','America/New_York'],
['Barack Obama','2013-01-21','appointment','Second public inaugural ceremony (ceremony, not legal term start)','https://www.inaugural.senate.gov/57th-inaugural-ceremonies/','America/New_York'],
['George W. Bush','2005-01-20','appointment','Second presidential inauguration','https://www.inaugural.senate.gov/55th-inaugural-ceremonies/','America/New_York'],
['Meryl Streep','1980-04-14','recognition','Supporting actress Oscar, Kramer vs. Kramer','https://www.oscars.org/oscars/ceremonies/1980/R?qt-honorees=1','America/Los_Angeles'],
['Meryl Streep','1983-04-11','recognition','Leading actress Oscar, Sophie’s Choice','https://www.oscars.org/oscars/ceremonies/1983/V','America/Los_Angeles'],
];
for(const [name,date,cl,label,source,zone] of fresh)add(ps.get(name),{id:'156-'+name+'-'+date,date,class:cl,label,source,zone,outcome:true,cohort:'new source-checked milestone / known profile'});
// Do not imply a generalized negative day. Each non-win is endpoint-specific.
const result={protocol:'Frozen before Agent156 calculations: documented milestones and explicit negative outcomes only. Existing cases are replays; new sources use previously known charts. Date-only records sampled once at stated civil noon; no birth rectification. No production change or probability calibration.',profiles:[...ps.values()],records:roster};
fs.writeFileSync(path.join(out,'roster.json'),JSON.stringify(result,null,2));console.log('Roster',roster.length,'positive',roster.filter(e=>e.outcome).length,'negative',roster.filter(e=>!e.outcome).length,'people',ps.size,'cohort',roster.reduce((a,x)=>(a[x.cohort]=(a[x.cohort]||0)+1,a),{}),'classes',roster.reduce((a,x)=>(a[x.class]=(a[x.class]||0)+1,a),{}));
