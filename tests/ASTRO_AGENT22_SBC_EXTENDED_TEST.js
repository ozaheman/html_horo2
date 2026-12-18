'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
require('../src/core/sarvatobhadra_engine.js');
require('../src/core/sarvatobhadra_daily_market.js');
require('../src/core/sarvatobhadra_extended.js');
const E=global.SARVATOBHADRA_ENGINE,X=global.SBC_EXTENDED;
for(let base=0;base<27;base++)for(let i=0;i<27;i++){
 const a=X.tara(base,(base+i)%27);
 assert.equal(a.count,i+1);assert.equal(a.cycle,Math.floor(i/9)+1);
 assert.equal(a.grade,[1,3,5,7,8].includes(i%9)?'supportive':i%9===0?'neutral':'challenging');
}
assert.equal(X.tara(-1,0),null);assert.equal(X.tara(0,27),null);
assert.equal(X.nadiFor('Abhijit').lord,'Mercury');
assert.equal(X.nadiFor('Ashlesha').lord,'Moon');
assert.equal(new Set(X.constants.NADI.flatMap(n=>n[2])).size,28);
for(const star of E.nakshatras28)assert.ok(X.nadiFor(star));
const b=Date.parse('2000-02-29T10:30:00Z'),years=X.ageYears(b,5.5,26,Date.parse('2027-02-28T10:30:00Z'));
assert.equal(years.length,120);assert.equal(new Date(years[1].start).toISOString(),'2001-02-28T10:30:00.000Z');
assert.equal(years[26].star,'Uttara Bhadrapada');assert.equal(years[27].star,'Revati');assert.ok(years[27].active);
assert.ok(years.every((y,i)=>i===0||y.start===years[i-1].end));
const G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const natal=Object.fromEntries(G.map((p,i)=>[p,{sid:(i*37+12)%360}]));
const transits=Object.fromEntries(G.map((p,i)=>[p,{sid:(i*29+14)%360,speed:i===6?-.03:.3}]));
const report=E.evaluate({natal,asc:{sid:20},transits,dasha:[{level:'MD',lord:'Jupiter'}],options:{motion:'rau',nature:'rau',anchorBasis:'birth'}});
assert.ok(X.complete(report));assert.equal(X.personal(report).length,9);assert.equal(X.civic(report).length,8);
const sahD=X.punyaSaham(natal,{sid:20},report,'day'),sahN=X.punyaSaham(natal,{sid:20},report,'night');
assert.equal(sahD.longitude,57);assert.equal(sahN.longitude,343);assert.equal(sahD.lord,'Venus');assert.equal(sahN.phase,'night');
assert.equal(X.punyaSaham({Sun:{sid:20},Moon:{sid:50}},{sid:20},report).status,'unavailable');
assert.ok(X.taraReport(report,b,5.5,+new Date('2026-12-18')).rows.length===9);
assert.ok(X.muhurta(report).anchorRows.length===5);
assert.ok(X.muhurta(report).lunarTara);
const candidates=X.prasnaCandidates('3:7');assert.ok(candidates.some(x=>x.star==='Purva Phalguni'&&x.pada===3));
const q=X.prasna(report,'3:7',candidates.find(x=>x.star==='Purva Phalguni'&&x.pada===3).key);
assert.equal(q.sign,'Leo');assert.equal(q.modality,'Fixed');assert.equal(q.rows.length,4);
assert.equal(X.prasna(report,'3:7','100:4'),null);
const india=X.geography(report,'india'),uae=X.geography(report,'uae');
assert.equal(india.signs.length,4);assert.equal(uae.signs.length,0);
assert.equal(india.regions.length,9);assert.equal(new Set(india.regions.flatMap(r=>r.stars)).size,27);
assert.deepEqual(india.cities.find(c=>c.name==='Mumbai').signs,['Leo']);assert.equal(india.cities.find(c=>c.name==='Dubai').grade,'undetermined');
assert.ok(X.commodities(report).find(c=>c.name==='Copper').stars.includes('Uttara Ashadha'));assert.equal(X.commodities(report).find(c=>c.name==='Cement').starContacts.grade,'undetermined');
const partial=E.evaluate({natal,asc:{sid:20},transits:{Sun:transits.Sun},options:{motion:'rau',nature:'rau'}});
assert.equal(X.complete(partial),false);assert.equal(X.muhurta(partial).grade,'undetermined');assert.equal(X.geography(partial,'india').signs.every(s=>s.grade==='undetermined'),true);
const dir=path.join(__dirname,'..'),html=fs.readFileSync(path.join(dir,'index.html'),'utf8'),main=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8'),sbc=fs.readFileSync(path.join(dir,'src/predictions/ui/sarvatobhadra_ui.js'),'utf8');
assert.ok(html.indexOf('sarvatobhadra_extended.js')<html.indexOf('sarvatobhadra_extended_ui.js'));assert.ok(html.indexOf('sarvatobhadra_extended_ui.js')<html.indexOf('sarvatobhadra_ui.js'));assert.ok(main.includes('SBC_EXTENDED_UI.mountMundane'));assert.ok(sbc.includes('SBC_EXTENDED_UI.mountPersonal')&&sbc.includes('sbcShowTara'));
console.log('AGENT 22 EXTENDED PASS — 729 Tara cases, 28 unique Nadi stars, 120 year/leap anniversary, Saham, Muhurta, Prasna, national/city/Kurm mappings, commodity mapping and missing inputs.');
// Minimal DOM contract harness for click/toggle rendering. This validates
// generated markup/handlers, not browser layout or CSS.
require('../src/predictions/ui/sarvatobhadra_daily_ui.js');
require('../src/predictions/ui/sarvatobhadra_chart_ui.js');
require('../src/predictions/ui/sarvatobhadra_extended_ui.js');
class Node{
 constructor(attrs={},tag='div'){this.attrs=attrs;this.tag=tag;this.children=[];this.handlers={};this.dataset={muncell:attrs['data-muncell']};this.isConnected=true;this.open=false;this.value='';this._html='';}
 set innerHTML(html){this._html=html;this.children=[];
  for(const match of html.matchAll(/<(details|select|div|button|label|section|span)\b([^>]*\bdata-(?:ext|mun|muncell)="[^"]+"[^>]*)>/g)){
   const at=Object.fromEntries([...match[2].matchAll(/([\w-]+)="([^"]*)"/g)].map(a=>[a[1],a[2]])),child=new Node(at,match[1]);
   if(match[1]==='select'){const options=html.slice(match.index+match[0].length).split('</select>')[0];const selected=options.match(/<option value="([^"]*)" selected>/)||options.match(/<option value="([^"]*)"/);child.value=selected?.[1]||'';}
   this.children.push(child);
  }
 }
 get innerHTML(){return this._html;}
 set textContent(x){this._html=x;this.children=[];}
 get textContent(){return this._html;}
 addEventListener(e,fn){(this.handlers[e]??=[]).push(fn);}
 fire(e){for(const f of this.handlers[e]||[])f();}
 querySelectorAll(selector){const m=/^\[([^=\]]+)(?:="([^"]+)")?\]$/.exec(selector);if(!m)throw Error('unsupported test selector '+selector);const out=[];for(const c of this.children){if(Object.hasOwn(c.attrs,m[1])&&(m[2]===undefined||m[2]===c.attrs[m[1]]))out.push(c);out.push(...c.querySelectorAll(selector));}return out;}
 querySelector(sel){return this.querySelectorAll(sel)[0]||null;}
}
const EU=global.SBC_EXTENDED_UI,host=new Node(),instant=new Date('2026-12-18T08:00:00Z');
const ctx={birth:{name:'Test',utcOff:5.5},birthJD:b/86400000+2440587.5,natal,asc:{sid:20}};
EU.mountPersonal(host,{date:instant,contexts:{native:ctx},reports:{native:report},evaluate:()=>report});
const $=k=>host.querySelector('[data-ext="'+k+'"]');$('panel').open=true;$('panel').fire('toggle');
assert.ok($('body').innerHTML.includes('Staff, recruitment'));
for(const [method,check] of [['tara','120 civil anniversary'],['nadi','Birth Nadi'],['saham','Birth phase'],['muhurta','Sample next 24 hours'],['prasna','Confirm star'],['commodity','Copper']]){
 $('method').value=method;$('method').fire('change');assert.ok($('body').innerHTML.includes(check),method+': '+$('body').innerHTML.slice(0,200));
}
$('method').value='prasna';$('method').fire('change');$('letter').value='3:7';$('letter').fire('change');$('candidate').value=candidates.find(x=>x.star==='Purva Phalguni'&&x.pada===3).key;$('candidate').fire('change');assert.ok($('prasnaResult').innerHTML.includes('Purva Phalguni'));
const testChart={countryName:'Test UAE',chartLabel:'Test founding',instant:new Date('1971-12-02T08:00:00Z'),meta:{date:new Date(1971,11,2,12),lat:25,lon:55,utcOff:4},ephem:'swiss',planets:natal,asc:{sid:20},vimsh:[],jday:2441287.833333333};
global.MUNDANE_ASTROLOGY={buildNationalChart:()=>testChart,COUNTRIES:{uae:{name:'UAE'}},EVENTS:{infrastructure:{label:'Infrastructure',houses:[4,10,11],planets:['Mars','Saturn','Venus']}}};global.SBC_UI={transitAt:()=>transits,getDasha:()=>[{level:'MD',lord:'Jupiter'}]};global.NODE_MODE='mean';global.sweLoaded=true;
const mun=new Node();EU.mountMundane(mun,{countryKey:'uae',chartKey:'founding',eventKey:'infrastructure',at:+instant});
const mm=k=>mun.querySelector('[data-mun="'+k+'"]');assert.equal(mun.querySelectorAll('[data-muncell]').length,81);assert.ok(mm('result').innerHTML.includes('Kurm Chakra'));
assert.equal([...mm('result').innerHTML.matchAll(/data-quarter=/g)].length,108);
mm('theme').value='tara';mm('theme').fire('change');assert.ok(mm('result').innerHTML.includes('sbc-ref-colors'));
mm('policy').value='video';mm('policy').fire('change');assert.ok(mm('result').innerHTML.includes('Birth / supportive'));
mm('bands').value='hide';mm('bands').fire('change');assert.equal([...mm('result').innerHTML.matchAll(/data-quarter=/g)].length,0);
mm('bands').value='show';mm('bands').fire('change');assert.equal([...mm('result').innerHTML.matchAll(/data-quarter=/g)].length,108);
mm('geoCountry').value='saudi_arabia';mm('geoCountry').fire('change');assert.ok(mm('geoResult').innerHTML.includes('Sagittarius'));
mun.querySelectorAll('[data-muncell]')[0].fire('click');assert.ok(mm('cell').innerHTML.includes('Cell 1'));
console.log('AGENT 22 UI CONTRACT PASS — seven lazy method views, verified Prasna candidate, 81 national chart buttons, geographic selector and cell inspection.');
