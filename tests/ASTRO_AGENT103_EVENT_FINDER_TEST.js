const assert=require('node:assert/strict'),fs=require('fs'),P=require('path').join(__dirname,'../src/predictions/analysis/');
for(const f of ['a82_event_cascade','a83_synced_evidence','a89_significators','a92_kp_sbc','a99_ashtakavarga','a100_av_phaladesh','a102_event_rank','a95_audit_data','a95_refinement','a103_catalog','a106_progressive','a107_request','a103_event_finder','a101_feature_guide','a68_report'])require(P+f);
require('../src/predictions/ui/a107_request_ui.js');require('../src/predictions/ui/a103_event_finder_ui.js');
const reports=JSON.parse(fs.readFileSync(process.argv[2]??require('path').join(__dirname,'fixtures','report.json'),'utf8')),M=global.AGENT103_FINDER,D=global.AGENT103_CATALOG,C=global.AGENT82_EVENT_CASCADE;
assert.equal(D.kp.length,480);assert.equal(D.bnn.length,522);for(let h=1;h<=12;h++)assert.equal(D.kp.filter(q=>q.cusp===h).length,40);
const queries={'my marriage':'marriage','when will I get married?':'marriage','hospitalization':'hospitalization','buying new house':'property_purchase','when will I buy a new house?':'property_purchase','buying new vehicle':'new_vehicle','getting job':'employment','going to jail':'custody_entry','going to pilgrimage':'pilgrimage','chances of theft in house':'theft','chances of getting item back':'recovery_item','short travel with positive result':'short_travel','long travel with positive result':'long_travel','foreign business travel':'foreign_business','child birth':'children','passing exam':'exam_result','getting out of jail':'custody_release','getting bail':'bail_granted','winning court case':'court_win','getting lost amount':'money_recovery','getting recovery coming from hospital':'recovery','starting new construction for home':'construction','some one demise at home':'death','getting insurance money':'insurance','getting recovery money':'money_recovery','winning lottery':'lottery_win','loosing lottery':'lottery_loss','doing good investment/trade deals':'investment_gain','getting bad investment/trade deals':'investment_loss','getting new partners':'new_partner','love break':'breakup','buying office':'office_buy','renting office':'office_rent'};
for(const r of reports){
 for(const [q,id] of Object.entries(queries)){const e=M.resolve(r,q);assert.equal(e.length,1,q+' '+e.map(x=>x.id));assert.equal(e[0].id,id,q);if(e[0].kind==='record')assert.equal(M.search(r,e[0]).lanes.length,0,q);}
 for(const id of ['marriage','employment','property_purchase','office_buy','office_rent','new_vehicle','foreign_business','construction','short_travel']){const e=M.intents(r).find(x=>x.id===id),o=M.defaults(r),z=M.search(r,e,o);assert.ok(z.lanes.length,id);for(const l of z.lanes)for(const mode of ['full','anchor']){let s=l[mode];for(const w of s.rows){const a=C.active(r.a82.tree,(w.end+w.start)/2);assert.equal(C.evaluate(l.c,a,mode).gates[4],true);assert.ok(w.end>w.start);}console.log(r.name,id,l.label,mode,s.rows.length);}}
 for(const row of D.bnn){const v=M.bnn(r,row);assert.ok(v.label);assert.ok(v.status===false||v.status===true||v.status===null);}
 assert.ok(M.at(r,'2026-12-27').length);
 for(const id of ['marriage','new_vehicle','office_buy','office_rent','foreign_business']){
  const e=M.intents(r).find(x=>x.id===id),z=M.bnnScan(r,e,M.defaults(r));
  for(const row of z.rows){const av=Object.values(r.a99.prepared).find(q=>q.at===row.at);assert.ok(av);for(const g of row.grahas){const t=global.AGENT99_AV.row(r.a99,g.g,av).transit;assert.equal(g.points,t.points);assert.equal(g.sav,t.sav);assert.equal(g.bindu,t.kakshaBindu);}}
 }
 assert.equal(M.bnnScan(r,M.intents(r).find(x=>x.id==='lottery_win'),M.defaults(r)).count,0);
 assert.ok(global.AGENT103_PANEL.frame(r).includes('480 KP questions'));
}
assert.equal(global.AGENT68_REPORT.TOPICS.length,56);assert.equal(global.AGENT101_HELP.catalog.length,108);
console.log('PASS 33 typed event routes × 2 profiles, 1,002 reference rows; exact KP windows and UI frame.');
