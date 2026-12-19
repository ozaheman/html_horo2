'use strict';
const A=require('assert'),fs=require('fs');
global.window=global;
require('../src/core/sarvatobhadra_engine.js');require('../src/core/sarvatobhadra_daily_market.js');require('../src/predictions/ui/sarvatobhadra_daily_ui.js');require('../src/core/sarvatobhadra_extended.js');require('../src/core/sarvatobhadra_muhurta.js');require('../src/core/sarvatobhadra_finder.js');require('../src/core/sarvatobhadra_event_signals.js');require('../src/predictions/ui/sarvatobhadra_event_signals_ui.js');
const S=global.SBC_EVENT_SIGNALS,E=global.SARVATOBHADRA_ENGINE,UI=global.SBC_EVENT_SIGNALS_UI;
A.deepEqual(S.aspectSigns('Jupiter',122.5),[4,8,10,0]);A.deepEqual(S.aspectSigns('Saturn',343),[11,1,5,8]);A.deepEqual(S.aspectSigns('Mars',30),[1,4,7,8]);A.deepEqual(S.aspectSigns('Rahu',300),[10]);A.deepEqual(S.aspectSigns('Moon',NaN),[]);
const G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const natal=Object.fromEntries(G.map((p,i)=>[p,{sid:i*33+5,speed:.5}])),transits=Object.fromEntries(G.map((p,i)=>[p,{sid:i*29+10,speed:p==='Rahu'||p==='Ketu'?-.05:.4}]));
const ctx={natal,asc:{sid:65}},report=E.evaluate({...ctx,transits,dasha:[{level:'MD',lord:'Moon'}],options:{motion:'rau',nature:'rau',anchorBasis:'birth'}});
const r=S.evaluate({report,ctx,at:Date.parse('2026-12-19T08:00Z'),nameKey:'7:2'});A.equal(r.status,'calculated');A.equal(r.events.length,16);A.equal(r.asc,'Gemini');A.equal(r.houses.find(x=>x.house===4).lord,'Mercury');A.equal(r.nameStar,'Pushya');A.equal(r.sensitive.length,2);
A.ok(r.events.every(x=>x.rank===x.layers.filter(l=>l.present).length&&x.layer!==null));
A.ok(r.events.every(x=>x.shared.every(h=>x.jup.includes(h)&&x.sat.includes(h))));
A.equal(S.evaluate({}).status,'unknown');
A.ok(UI.reportHTML(r,'Business').includes('Recruitment'));A.ok(UI.reportHTML(r).includes('Occupancy (separate)'));A.ok(UI.reportHTML(r).includes('not likelihood'));
A.ok(!UI.reportHTML(r,'Business').includes('Funding / loan paperwork'));
const html=fs.readFileSync(require('path').join(__dirname,'../index.html'),'utf8');A.ok(html.indexOf('sarvatobhadra_event_signals.js')<html.indexOf('sarvatobhadra_event_signals_ui.js'));A.ok(html.indexOf('sarvatobhadra_event_signals_ui.js')<html.indexOf('sarvatobhadra_extended_ui.js'));
console.log('AGENT28 PASS — classical sign aspect conventions, same-house double transit, partial inputs, six descriptive checks, name & lagna anchors, sensitive contacts, color-coded evidence and filter.');
// Minimal DOM behavior: a real mount, area selection, daily loop and cancellation.
class Node{
 constructor(attrs={},tag='div'){this.attrs=attrs;this.tag=tag;this.children=[];this.handlers={};this.value=attrs.value||'';this.isConnected=true;this._html='';}
 set innerHTML(h){this._html=h;this.children=[];for(const m of h.matchAll(/<(select|div|button)\b([^>]*\bdata-signal="[^"]+"[^>]*)>/g)){const attrs=Object.fromEntries([...m[2].matchAll(/([\w-]+)="([^"]*)"/g)].map(x=>[x[1],x[2]])),child=new Node(attrs,m[1]);if(m[1]==='select')child.value=(h.slice(m.index+m[0].length).match(/<option value="([^"]*)"/))?.[1]||'';this.children.push(child);}}
 get innerHTML(){return this._html;}set textContent(x){this.innerHTML=x;}get textContent(){return this._html;}
 addEventListener(e,f){(this.handlers[e]??=[]).push(f);}async fire(e){for(const fn of this.handlers[e]||[])await fn();}
 querySelector(s){let m=/^\[([^=\]]+)="([^"]+)"\]$/.exec(s);return this.children.find(c=>c.attrs[m[1]]===m[2])||null;}
}
(async()=>{const host=new Node(),at=new Date('2026-12-19T08:00Z');let count=0;UI.mount(host,{date:at,ctx,report,evaluate:async()=>{count++;return report;},owner:'native'});const $=k=>host.querySelector('[data-signal="'+k+'"]');
 A.ok($('result').innerHTML.includes('Personal SBC background'));$('area').value='Business';await $('area').fire('change');A.ok($('result').innerHTML.includes('Recruitment'));A.ok(!$('result').innerHTML.includes('Funding / loan paperwork'));$('name').value='7:2';await $('name').fire('change');A.ok($('result').innerHTML.includes('Name he'));await $('scan').fire('click');A.equal(count,6);A.ok($('timeline').innerHTML.includes('Daily snapshots'));A.equal(($('timeline').innerHTML.match(/<tr>/g)||[]).length,8);await $('cancel').fire('click');A.equal($('timeline').textContent,'Cancelled.');console.log('AGENT28 UI CONTRACT PASS — rendered signals, life filter, name reference, seven daily samples, cancel.');
})().catch(e=>{console.error(e);process.exitCode=1;});
