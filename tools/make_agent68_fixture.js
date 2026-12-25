'use strict';
// Integration with production main.js chart and Vimshottari functions plus bundled Swiss WASM.
// Fixed transit instants keep the tests reproducible. This is not a horoscope forecast validation.
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const dir=path.join(__dirname,'..'),source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
function extract(name){let i=source.indexOf('function '+name+'('),b=source.indexOf('{',i),d=0,q=null,e=false;
 // computeAll's default argument does not contain an object expression.
 for(let k=b;k<source.length;k++){const c=source[k];if(q){if(e)e=false;else if(c==='\\')e=true;else if(c===q)q=null;continue;}if(['"',"'","`"].includes(c)){q=c;continue;}if(c==='{')d++;if(c==='}'&&--d===0)return source.slice(i,k+1);}
 throw Error('missing '+name);}
const names=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],signs=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
(async()=>{
 const {default:SwissEph}=await import(pathToFileURL(path.join(dir,'src/core/swisseph.js')).href);
 const swe=new SwissEph();await swe.initSwissEph();
 global.window=global;global.document={getElementById:()=>null,createElement:()=>({}),head:{appendChild(){}}};global.swe=swe;global.sweLoaded=true;global.NODE_MODE='mean';
 const globals=`const RAD=Math.PI/180,DEG=180/Math.PI; const SIGNS=${JSON.stringify(signs)}; const PFNS=Object.fromEntries(${JSON.stringify(names)}.map(p=>[p,()=>{throw Error('Unexpected fallback')}]));
 const norm360=n=>((n%360)+360)%360,cosD=n=>Math.cos(n*RAD),sinD=n=>Math.sin(n*RAD);
 ${source.slice(source.indexOf('const AYANAMSA_TABLE ='),source.indexOf('const AYANAMSA_TABLE =')+source.slice(source.indexOf('const AYANAMSA_TABLE =')).indexOf('};')+2)}
 ${source.match(/const SWE_PDB = \{[^\n]+\};/)[0]}
 ${source.match(/const VORD = \[[^\n]+\];/)[0]}${source.match(/const VYRS = \{[^\n]+\};/)[0]}
 ${['getAyanamsa','toSid','jd','calcAscendant','tanD','divLon','isRetrograde','computeAll','computeAsc','birthJD','buildVimsh','getMoonNakLord','getKPLords'].map(extract).join('\n')}
 return {computeAll,computeAsc,birthJD,buildVimsh,getMoonNakLord,VYRS,getAyanamsa,getKPLords,divLon,jd,norm360};`;
 const f=new Function(globals)();Object.assign(global,f);
 require('../src/core/constant.js');require('../src/features/ashtakvarga/ashtakvarga_core.js');require('../src/core/jyotish_shared_engine.js');require('../src/core/sarvatobhadra_engine.js');require('../src/core/sarvatobhadra_refinement.js');require('../src/core/sarvatobhadra_boundaries.js');require('../src/predictions/kp/KP_placidus.js');require('../src/predictions/kp/KP_prediction.js');require('../src/predictions/kp/KP_prediction_13.js');require('../src/predictions/kp/KP_fourth_house_transcript.js');require('../src/predictions/kp/KP_prediction_15_significators_timing.js');require('../src/core/sarvatobhadra_kp_bridge.js');require('../src/core/sarvatobhadra_daily_market.js');require('../src/predictions/ui/sarvatobhadra_daily_ui.js');require('../src/predictions/ui/sarvatobhadra_ui.js');


 require('../src/predictions/kp/KP_prediction_12.js');

 const paths=[
 'src/core/janma_karana.js','src/predictions/muhurta/ap_prediction_day.js','src/predictions/muhurta/ap_prediction_tithi.js','src/predictions/muhurta/ap_prediction_yoga.js','src/core/panchanga_deep_profile.js',
 'src/predictions/analysis/natal_house_synthesis.js','src/predictions/analysis/natal_phaladesh.js','src/predictions/analysis/phaladesh_extended.js','src/predictions/analysis/phaladesh_synthesis.js',
 'src/data/shastra_rules.js','src/core/shastra_chart_facts.js','src/core/shastra_inference.js',
 'src/data/career_rules.js','src/predictions/analysis/career_profile.js','src/data/wealth_rules.js','src/predictions/analysis/wealth_profile.js','src/data/relationship_rules.js','src/predictions/analysis/relationship_profile.js','src/data/education_rules.js','src/predictions/analysis/education_profile.js',
 'src/predictions/kp/KP_prediction_15_significators_timing.js','src/predictions/analysis/kundli_report.js','src/predictions/analysis/strength_profile.js','src/predictions/analysis/expanded_classical_yogas.js',
 'src/predictions/analysis/a56_vargas.js','src/predictions/timing/varshaphala.js','src/predictions/analysis/integrated_event_timing.js','src/predictions/jaimini/jemini_prediction.js','src/predictions/analysis/event_verification.js','src/predictions/bnn/bnn_engine.js','src/predictions/ui/sarvatobhadra_ui.js','src/predictions/analysis/yoga_activation_timeline.js','src/predictions/analysis/lifetime_event_graph.js','src/predictions/bnn/a69_bnn_catalog.js','src/predictions/bnn/a69_bnn_report.js','src/predictions/analysis/a73_advanced_timing.js','src/predictions/analysis/a68_report.js'
 ];
 for(const p of paths)require('../'+p);
 const input=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),reference=Date.parse(input.start),end=reference+90*86400000,reports=[];
 for(const p of input.profiles){const parts=p.date.split('-').map(Number),hm=p.time.split(':').map(Number),birth={...p,date:new Date(parts[0],parts[1]-1,parts[2],hm[0],hm[1]),ayan:'lahiri',ephem:'swiss'},at=Date.UTC(parts[0],parts[1]-1,parts[2],hm[0],hm[1])-birth.utcOff*3600000,j=at/86400000+2440587.5;
 const natal={asc:f.computeAsc(j,birth.lat,birth.lon,birth.utcOff,birth.ayan,1),planets:f.computeAll(j,birth.ayan,1,'swiss')};global.BIRTH=birth;const r=global.AGENT68_REPORT.build(natal,{birth,at,reference,end,name:p.name});console.log(p.name,JSON.stringify(r.stats),JSON.stringify(r.errors));assert.equal(r.stats.divisions,23);assert.equal(r.stats.sections,25);assert.equal(r.advanced.active.length,5);assert.ok(r.advanced.psa?.windows.length);assert.ok(r.advanced.bb);assert.equal(r.advanced.events.length,5);for(const [i,q] of r.dasha.entries()){const a=r.advanced.active[i];assert.equal(a.lord,q.lord);assert.ok(Math.abs(a.start-q.start)<1&&Math.abs(a.end-q.end)<1);}assert.ok(r.janmaKarana?.name);assert.equal(r.stats.av,337);assert.equal(r.stats.strength,7);assert.equal(r.stats.bnn.anchors,9);assert.equal(r.stats.bnn.areas,12);assert.ok(r.stats.bnn.transitSamples>0);assert.ok(r.stats.annual);assert.ok(r.stats.sbc);assert.ok(Object.values(r.sections).every(s=>s.length>100));assert.ok(!Object.values(r.sections).some(s=>/\bundefined\b/.test(s)));reports.push(r);}
 fs.writeFileSync(process.argv[3],JSON.stringify(reports));console.log('Native/partner comprehensive report successfully calculated.');
})().catch(e=>{console.error(e);process.exitCode=1});
