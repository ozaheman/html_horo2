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
 'src/predictions/analysis/a56_vargas.js','src/predictions/timing/varshaphala.js','src/predictions/analysis/integrated_event_timing.js','src/predictions/jaimini/jemini_prediction.js','src/predictions/analysis/event_verification.js','src/predictions/bnn/bnn_engine.js','src/predictions/ui/sarvatobhadra_ui.js','src/predictions/analysis/yoga_activation_timeline.js','src/predictions/analysis/lifetime_event_graph.js','src/predictions/bnn/a69_bnn_catalog.js','src/predictions/bnn/a69_bnn_report.js','src/predictions/analysis/a73_advanced_timing.js','src/predictions/analysis/a74_unified_timing.js','src/predictions/analysis/a75_source_rules.js','src/predictions/analysis/a75_kurma.js','src/predictions/analysis/a76_type_audit.js','src/predictions/analysis/a76_type_profiles.js','src/predictions/analysis/a60_event_specific.js','src/predictions/analysis/a63_event_stages.js','src/predictions/analysis/a77_layer_audit.js','src/predictions/analysis/a77_refinement.js','src/predictions/analysis/a78_dashboard.js','src/predictions/analysis/a58_calibration.js','src/predictions/analysis/a62_family_travel_property.js','src/predictions/analysis/a61_life_event_timeline.js','src/predictions/analysis/a61_historical_summary.js','src/predictions/analysis/a65_varga_transits.js','src/predictions/analysis/a79_chronological.js','src/predictions/analysis/a80_promise_result.js','src/predictions/analysis/a81_timing_audit.js','src/predictions/analysis/a81_timing_validation.js','src/predictions/analysis/a82_cascade_audit.js','src/predictions/analysis/a82_event_cascade.js','src/predictions/analysis/a83_synced_evidence.js','src/predictions/analysis/a84_retrospective.js','src/predictions/analysis/a84_new_pilot.js','src/predictions/analysis/a85_legal_records.js','src/predictions/analysis/a85_diagnosis_data.js','src/predictions/analysis/a85_diagnosis.js','src/predictions/analysis/a84_priority.js','src/predictions/analysis/a68_report.js'
 ];
 for(const p of paths)require('../'+p);

 const A=global.AGENT82_EVENT_CASCADE,X=global.AGENT83_SYNCED_EVIDENCE,U=require('../src/predictions/analysis/a86_event_sheet.js'),I=global.INTEGRATED_EVENT_TIMING,K=global.KUNDLI_REPORT,crypto=require('crypto');
 const file=path.join(dir,'docs/validation/ASTRO_AGENT84_NEW_MARRIAGE_CASES.json'),raw=fs.readFileSync(file),registry=JSON.parse(raw);
 const hash=crypto.createHash('sha256').update(raw).digest('hex');assert.equal(hash,fs.readFileSync(file.replace('.json','.sha256'),'utf8').trim().split(/\s+/)[0]);
 const e=A.catalog({routes:[]}).find(r=>r.id==='marriage');assert.ok(e&&!e.recordOnly);
 const cases=[],errors=[];
 // Fixed existing cohort, nominal birth clock. Point screens defined by the same UI module, before evaluating.
 for(const p of registry.cases){try{
  const parts=p.birth.date.split('-').map(Number),hm=p.birth.time.split(':').map(Number),birth={...p.birth,date:new Date(parts[0],parts[1]-1,parts[2],hm[0],hm[1]),ayan:'lahiri',ephem:'swiss'};
  const at=Date.UTC(parts[0],parts[1]-1,parts[2],hm[0],hm[1])-birth.utcOff*3600000,j=at/86400000+2440587.5;
  const natal={asc:f.computeAsc(j,birth.lat,birth.lon,birth.utcOff,birth.ayan,1),planets:f.computeAll(j,birth.ayan,1,'swiss')};global.BIRTH=birth;
  const data=K.kpData(natal,birth),profile=Object.fromEntries(names.map(g=>[g,K.planetKpProfile(g,data)])),sample=global.AGENT58_CALIBRATION.compact(data,profile,natal.asc.sid),c=A.compile(sample,e),tree=K.dateTree(at,natal.planets.Moon.sid);
  const lo=p.days[0].start,hi=p.days.at(-1).end,t0=(p.days.find(x=>x.eventDay).start+p.days.find(x=>x.eventDay).end)/2;
  const bnn=global.AGENT69_BNN.build(natal,{at,reference:t0}),avProvider=global.ASHTAKVARGA,bav=avProvider.computeAllBAV(natal.planets,Math.floor(natal.asc.sid/30),natal.asc.sid%30,false),sav=avProvider.computeSAV(bav),av=sav.reduce((x,y)=>x+y)===337?{sav,bav:Object.fromEntries(Object.entries(bav).map(([g,x])=>[g,x.bindus])),total:337}:null;
  const chara=global.EVENT_VERIFICATION.charaContext(natal,{at,offset:birth.utcOff}),annual=I.makeAnnualProvider(natal,birth,{profileScoped:true,birthJD:j,maxYears:3});
  const a82={status:'calculated',tree,start:lo,end:hi,reference:t0,min:tree[0].start,max:tree.at(-1).end};
  const d=X.build({a82,natal,birth,bnn,av,chara,provider:t=>I.transitProvider(t,birth).positions,annualAt:t=>annual.at(t)});
  assert.equal(d.status,'calculated');
  const days=[];
  for(const day of p.days){const t=(day.start+day.end)/2,w=A.active(tree,t),pt=X.get(d,t,true),ev=X.evidence(d,pt,c,w,t);
   const checks=U.checks(ev),gates=Object.fromEntries(A.MODES.map(m=>{const z=A.evaluate(c,w,m);return [m,z.state==='unknown'?null:z.matched]}));
   const methods={full:gates.full,anchor:gates.anchor,...Object.fromEntries(checks.filter(q=>q.id!=='sav').map(q=>[q.id,q.contact])),always:true,never:false};
   days.push({date:day.date,eventDay:day.eventDay,at:t,methods,sav:ev?.av?.core??null,sbcStatus:pt?.sbc?.status??null,sbcGaps:pt?.sbc?.gaps??[],sbcSpeeds:pt?.sbc?.speeds??[],missing:ev?.missing??[]});
  }
  cases.push({id:p.id,name:p.name,event:p.event,birthSource:p.birth.source,days});console.log(p.name,days.length,JSON.stringify(days.find(x=>x.eventDay).methods));
 }catch(err){errors.push({name:p.name,error:err.message});console.error(p.name,err.stack);}}
 assert.equal(cases.length,registry.cases.length,JSON.stringify(errors));assert.ok(cases.every(x=>x.days.length===61));
 const namesMap={full:'Full strict cascade (point)',anchor:'Exploratory anchor cascade (point)',jupiter:'Jupiter · D1 Lagna',saturn:'Saturn · D1 Lagna',rahu:'Rahu · D1 Lagna',ketu:'Ketu · D1 Lagna',double:'Jupiter–Saturn common core',varga:'Declared divisional occupation (D7/D9)',bnn_chain:'BNN active Dasha chain',bnn_transit:'BNN Jupiter/Saturn same-sign contact',chara:'Chara sign / Rashi Drishti',karakamsha:'Karakamsha D9 AD',mudda:'Annual Mudda house',sbc:'SBC supportive active Vedha (complete only)',always:'Always contact baseline',never:'Never contact baseline'};
 const methods=Object.entries(namesMap).map(([id,label])=>{let hits=0,known=0,contacts=0,unknownEvent=0,unknownDays=0,expected=0,complete=true;
  for(const c of cases){const dd=c.days.map(x=>x.methods[id]),h=c.days.find(x=>x.eventDay).methods[id],k=dd.filter(x=>typeof x==='boolean').length,y=dd.filter(x=>x===true).length;
   if(h===true)hits++;else if(h!==false)unknownEvent++;known+=k;contacts+=y;unknownDays+=dd.length-k;
   if(k===dd.length)expected+=y/k;else complete=false;
  }return {id,label,hits,known,contacts,unknownEvent,unknownDays,expected:complete?expected:null};});
 const archiveRaw=JSON.parse(fs.readFileSync(path.join(dir,'docs/validation/ASTRO_AGENT82_CASCADE_AUDIT.json'),'utf8')),archive={};
 for(const route of new Set(archiveRaw.rows.map(x=>x.route))){
  const a=archiveRaw.rows.filter(x=>x.route===route),pos=a.filter(x=>x.positive===true),neg=a.filter(x=>x.positive===false);
  const methods=Object.fromEntries(['full','anchor'].map(k=>[k,{hit:pos.filter(x=>x.methods?.[k]===true).length,controlHits:neg.filter(x=>x.methods?.[k]===true).length,unknown:a.filter(x=>typeof x.methods?.[k]!=='boolean').length}]));
  archive[route]={people:new Set(a.map(x=>x.person)).size,positive:pos.length,controls:neg.length,...methods};
 }
 const out={version:'86.1-diagnostic',registrySHA256:hash,scope:'Reused Agent84 marriage cohort; local-day midpoint not actual event hour. Nearby days are candidate coverage, not verified negative events. No fitted weights or new independent validation.',marriage:{people:cases.length,days:cases.reduce((n,x)=>n+x.days.length,0),methods},archive,cases,errors};
 fs.writeFileSync(path.join(dir,'docs/validation/ASTRO_AGENT86_EVENT_SPECIFIC_TIMING_AUDIT.json'),JSON.stringify(out,null,2));
 const {cases:_,...compact}=out;fs.writeFileSync(path.join(dir,'src/predictions/analysis/a86_audit_data.js'),'(function(root){root.AGENT86_AUDIT_DATA=Object.freeze('+JSON.stringify(compact)+');})(typeof window!=="undefined"?window:globalThis);\n');
 console.log(JSON.stringify(out.marriage));
})().catch(e=>{console.error(e);process.exitCode=1});
