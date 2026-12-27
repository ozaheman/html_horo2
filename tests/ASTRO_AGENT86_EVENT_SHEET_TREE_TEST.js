'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path');
require('../src/predictions/analysis/a56_vargas');require('../src/predictions/analysis/a65_varga_transits');
const C=require('../src/predictions/analysis/a82_event_cascade'),X=require('../src/predictions/analysis/a83_synced_evidence'),L=require('../src/predictions/analysis/a85_legal_records'),U=require('../src/predictions/analysis/a86_event_sheet'),T=require('../src/predictions/analysis/a86_tree_search');
require('../src/predictions/analysis/a86_audit_data');
const reports=JSON.parse(fs.readFileSync(process.argv[2]??path.join(__dirname,'../../agent86_report_fixture.json'),'utf8'));
assert.equal(reports.length,2);
let count=0;for(const r of reports){
 const d=r.a82,s=C.summary(d,d.reference,d.start,d.end,'anchor');assert.equal(d.routeCount,72);assert.equal(d.counts.timed,48);assert.equal(d.counts.records,24);assert.equal(r.stats.sections,35);assert.equal(r.stats.divisions,23);assert.ok(s.complete);
 for(const p of Object.values(d.evidence.prepared)){assert.equal(p.sbc.status,'calculated');assert.equal(p.sbc.speeds.length,9);assert.ok(p.sbc.speeds.every(x=>Number.isFinite(x.speed)));count++;}
 for(const rr of s.rows){const c=rr.c;if(c.recordOnly){assert(U.build(d,c,s.w,s.at,rr.z,rr.s,'anchor').recordOnly);continue;}
  const z=U.build(d,c,s.w,s.at,rr.z,rr.s,'anchor',s.rows,s.ws,true,{live:false});
  for(const mode of ['full','anchor']){assert.deepEqual(z[mode],C.evaluate(c,s.w,mode));assert.equal(z.ranges[mode].matched,C.scan(c,s.ws,mode).matched);const nw=s.ws.find(w=>w.end>s.at&&C.evaluate(c,w,mode).matched)??null;assert.deepEqual(z.next[mode],nw);}
  assert.equal(z.pointAt,s.at);assert.equal(z.checks.length,13);const html=U.renderSummary(z);assert(html.includes('Both rule modes'));assert(html.includes('At or after selected time'));assert(!html.includes('undefined'));assert(!html.includes('NaN'));
 }
 const t=d.tree,md=T.branch(t,[0]),ad=T.branch(t,[0,0]),pd=T.branch(t,[0,0,0]),sd=T.branch(t,[0,0,0,0]);
 assert.equal(md.start,t[0].start);assert.ok(md.end>=ad.end&&ad.end>=pd.end&&pd.end>=sd.end);assert.equal(sd.start,pd.start);assert.equal(T.branch(t,[999]),null);assert.equal(T.branch(t,[0,999]),null);assert.equal(T.branch(t,[0,0,0,0,0]),null);
 assert(C.coverage(T.children(t,[0,0,0]),pd.start,pd.end));const ss=T.search([r],'business_launch',sd.start,sd.end,'anchor');assert.equal(ss.rows.length,1);assert.ok(ss.rows[0].windows.every(w=>w.start>=sd.start&&w.end<=sd.end));assert.match(T.render(ss),/Exact Dasha branch search/);
 const nowDay=new Date(d.reference+14400000).toISOString().slice(0,10);
 const record={case:'TEST fixture',stage:'bail_granted',date:nowDay,offset:'+04:00',source:'Synthetic unit-test fixture only',detail:'not a personal event'};L.add(r,record);
 const dayStart=Date.parse(nowDay+'T00:00:00+04:00'),legal=T.legalLookup([r],'all_legal',dayStart,dayStart+86400000);assert.equal(legal.rows.length,1);assert.ok(legal.rows[0].chains.length);assert.equal(T.legalLookup([r],'custody_release',dayStart,dayStart+86400000).rows.length,0);assert.equal(T.legalLookup([r],'bail_granted',dayStart+60000,dayStart+120000).rows[0].partial,true);assert.match(T.csv(legal),/Synthetic unit-test/);
 L.records(r).length=0;
}
assert.equal(count,30);
// Missing synchronized point: no nearby ephemeris substitution. Partial SBC must not become a known negative.
const missing=U.checks({d1:null,divs:null,bnn:null,jaimini:null,annual:null,av:null,sbc:{status:'partial',gaps:['Missing speed'],positive:0,negative:0,rows:[]}});assert(missing.every(x=>x.contact===null));assert.equal(missing.find(x=>x.id==='sbc').state,'partial');
const audit=global.AGENT86_AUDIT_DATA;assert.equal(audit.marriage.days,305);assert.equal(audit.marriage.people,5);assert.equal(audit.marriage.methods.find(x=>x.id==='rahu').hits,5);assert.equal(audit.marriage.methods.find(x=>x.id==='rahu').contacts,290);assert(U.audit('marriage').includes('305'));assert(!U.audit('property_purchase').includes('305'));
assert.equal(L.STAGES.length,22);
console.log('Agent86: 96 timed route sheets, 48 record-only route checks, 30 speed-complete SBC points, exact MD/AD/PAD/SD ranges, legal filtering and benchmark passed.');
// DOM-shaped branch selection, including both-chart reference and exact subperiod boundaries.
const el=(k)=>({value:'',innerHTML:'',textContent:'',disabled:false,hidden:false,dataset:{a86K:k}});
const fields={},wrappers={},listeners={};
const rangeBox={querySelector(sel){const m=sel.match(/data-a86-(k|field)="([^"]+)"/);if(!m)return null;const map=m[1]==='k'?fields:wrappers;return map[m[2]]??(map[m[2]]=el(m[2]));},addEventListener(k,f){listeners[k]=f;}};
const f=k=>rangeBox.querySelector('[data-a86-k="'+k+'"]');f('mode').value='date';
const ctl=T.bind({querySelector:()=>rangeBox},()=>reports,{reference:()=>reports[0].reference});
function change(k,v){f(k).value=v;listeners.change({target:f(k)});}
change('mode','branch');assert.equal(f('ref').value,'0');change('md','0');change('ad','0');change('pd','0');change('sd','0');assert.deepEqual(ctl.value(),T.branch(reports[0].a82.tree,[0,0,0,0]));
change('ref','1');change('md','0');change('ad','0');change('pd','0');change('sd','0');assert.deepEqual(ctl.value(),T.branch(reports[1].a82.tree,[0,0,0,0]));assert(f('notice').textContent.includes('Partner'));change('ad','');assert.deepEqual(ctl.value(),T.branch(reports[1].a82.tree,[0]));ctl.reset();assert.equal(ctl.value(),null);
require('../src/predictions/analysis/a60_event_specific');require('../src/predictions/analysis/a61_life_event_timeline');require('../src/predictions/analysis/a62_family_travel_property');require('../src/predictions/analysis/a63_event_stages');require('../src/predictions/analysis/a66_intraday_transits');require('../src/predictions/analysis/a67_event_finder');
const Finder=require('../src/predictions/ui/a67_event_finder_ui');
const ui=Finder.render();assert(ui.includes('All legal stages (record lookup)'));for(const item of L.STAGES)assert(ui.includes('value="'+item.id+'"'));
const keys={},acts={},events={},wrap=el('wrap'),box={isConnected:true,querySelector(sel){if(sel==='[data-a86-range]')return rangeBox;if(sel==='[data-a86-branch-gate-wrap]')return wrap;const m=sel.match(/data-a67-(k|act)="([^"]+)"/);if(!m)return null;const a=m[1]==='k'?keys:acts;return a[m[2]]??(a[m[2]]=el(m[2]));},addEventListener(k,v){events[k]=v;}};
const fixture={window:{start:reports[0].reference,end:reports[0].end},profiles:reports.map(r=>({name:r.name}))};
const bind=Finder.bind({querySelector:()=>box},{fixture,periodReports:reports});keys.profile.value='Native';keys.route.value='business_launch';box.querySelector('[data-a67-k="branchgate"]').value='anchor';change('mode','branch');change('md','0');change('ad','0');change('pd','0');change('sd','0');
bind.find().then(()=>{assert.match(keys.summary.innerHTML,/Exact Dasha branch search/);assert.equal(acts.export.disabled,false);console.log('Agent86 actual finder options and mock DOM tree branch search passed');}).catch(err=>{console.error(err);process.exitCode=1});
