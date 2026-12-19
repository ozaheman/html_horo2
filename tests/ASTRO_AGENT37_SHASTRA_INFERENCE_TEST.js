'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const PH=require('../src/predictions/analysis/natal_phaladesh.js');
const reg=require('../src/data/shastra_rules.js'),facts=require('../src/core/shastra_chart_facts.js'),engine=require('../src/core/shastra_inference.js');
assert.deepEqual(reg,require('../src/data/shastra_rules.json'));assert.equal(engine.validate(reg),true);assert.equal(reg.rules.filter(r=>/^(SIGN_|HOUSE_|LORD_)/.test(r.id)).length,360);
const sample={lagnaSign:1,planets:{Sun:{sign:1,house:1},Moon:{sign:4,house:4},Mars:{sign:10,house:10},Mercury:{sign:12,house:12},Jupiter:{sign:4,house:4},Venus:{sign:2,house:2},Saturn:{sign:11,house:11}}};
const r=engine.evaluate(sample),row=(r,id)=>r.rows.find(x=>x.id===id);
for(const id of ['BPHS_CH24_V10','MAHAPURUSHA_Mars','MAHAPURUSHA_Jupiter','GAJAKESARI_CANDIDATE','DIGNITY_DEBIL_Mercury'])assert.equal(row(r,id).status,'matched',id);
assert.equal(row(r,'GAJAKESARI_STRICT').status,'incomplete');assert.equal(row(r,'MAHAPURUSHA_Mars').effective,0);assert.equal(r.facts.planets.Mars.longitude,null);assert.equal(r.facts.planets.Jupiter.combust,null);
assert.equal(engine.evaluate(sample,{birth:{ayan:'tropical'}}).status,'unavailable');
assert.throws(()=>engine.validate({...reg,rules:[...reg.rules,reg.rules[0]]}));
assert.throws(()=>engine.check({fact:'__proto__.constructor',op:'eq',value:1},{},[]));
assert.equal(engine.check({all:[{fact:'a',op:'eq',value:1},{fact:'b',op:'eq',value:1}]},{a:0},[]),false);
assert.equal(engine.check({any:[{fact:'a',op:'eq',value:1},{fact:'b',op:'eq',value:1}]},{a:0},[]),null);
assert.ok(engine.render(r).includes('Full Shadbala unavailable'));
const dasha=[{level:'MD',lord:'Mars',start:100,end:200}];assert.equal(row(engine.evaluate(sample,{dasha,reference:100}),'MAHAPURUSHA_Mars').activation,'active participant');assert.equal(row(engine.evaluate(sample,{dasha,reference:200}),'MAHAPURUSHA_Mars').activation,'timing unavailable');
const full={asc:{sid:5},planets:Object.fromEntries(Object.entries(sample.planets).map(([g,p])=>[g,{sid:(p.sign-1)*30+5}]))};
full.planets.Rahu={sid:120};full.planets.Ketu={sid:300};
const b=PH.evaluate(full,{birth:{useComputed:false}}),y=engine.evaluate(full,{phaladesh:b});assert.equal(row(y,'GAJAKESARI_STRICT').status,'matched');assert.equal(y.facts.planets.Jupiter.combust,false);
(async()=>{
 const {default:SwissEph}=await import(pathToFileURL(path.join(__dirname,'../src/core/swisseph.js')).href),swe=new SwissEph();await swe.initSwissEph();swe.set_sid_mode(swe.SE_SIDM_LAHIRI,0,0);
 const fixtures=require('../docs/third-party/PRISRI_SWISS_FIXTURES.json'),out=[];
 const diff=(a,b)=>Math.abs(((a-b+540)%360)-180);
 for(const f of fixtures.fixtures){
  const jd=Date.parse(f.date)/86400000+2440587.5,flags=swe.SEFLG_MOSEPH|swe.SEFLG_SIDEREAL|swe.SEFLG_SPEED,errors=[];
  for(const [g,n] of Object.entries(f.planets)){const id={Sun:swe.SE_SUN,Moon:swe.SE_MOON,Mars:swe.SE_MARS,Mercury:swe.SE_MERCURY,Jupiter:swe.SE_JUPITER,Venus:swe.SE_VENUS,Saturn:swe.SE_SATURN,Rahu:swe.SE_MEAN_NODE}[g];const err=diff(swe.calc_ut(jd,id,flags)[0],n);assert.ok(err<=.01,g+' '+err);errors.push(err);}
  const house=swe.houses_ex(jd,swe.SEFLG_SIDEREAL,f.lat,f.lon,'P'),asc=diff(house.ascmc[0],f.ascendant);assert.ok(asc<=.01);
  const cusp=f.placidusCusps.map((v,i)=>diff(v,house.cusps[i+1]));assert.ok(cusp.every(e=>e<=.01));
  const aya=diff(swe.get_ayanamsa_ut(jd),f.ayanamsa);assert.ok(aya<=.001);
  out.push({date:f.date,maxPlanetError:Math.max(...errors),ascendantError:asc,maxCuspError:Math.max(...cusp),ayanamsaError:aya});
 }
 fs.writeFileSync(path.join(__dirname,'../docs/validation/ASTRO_AGENT37_PRISRI_FIXTURES.json'),JSON.stringify(out,null,2)+'\n');
 console.log('AGENT37 PASS:',reg.rules.length,'rules; 3 imported independent Swiss fixtures',JSON.stringify(out));
})().catch(e=>{console.error(e);process.exitCode=1});
