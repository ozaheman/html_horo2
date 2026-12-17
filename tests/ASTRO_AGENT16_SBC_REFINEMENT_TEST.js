'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path');
require('../src/core/jyotish_shared_engine.js');require('../src/core/sarvatobhadra_engine.js');require('../src/core/sarvatobhadra_refinement.js');
const E=global.SARVATOBHADRA_ENGINE,R=global.SBC_REFINEMENT;
const lon=(i,p)=>(i*4+p-.5)*360/108;
let front=0,unavailable=0,overlap=0;
for(let i=0;i<27;i++)for(let p=1;p<=4;p++){
 const n=E.nak(lon(i,p),false),f=E.frontPada(n,false);
 if(f.status==='calculated'){
  front++;assert.equal(f.targetPada,5-p);assert.equal(f.navamsa,(f.targetIndex*4+f.targetPada-1)%12+1);
  const back=E.frontPada(E.nak(lon(f.targetIndex,f.targetPada),false),false);
  assert.equal(back.targetStar,n.name);assert.equal(back.targetPada,p);
 }else{unavailable++;assert.equal(E.rays(n.gridCell,'Front')[0].label,'Abhijit');}
 const ff=E.frontPada(E.nak(lon(i,p),true),true);if(ff.status==='unavailable')overlap++;
}
assert.equal(front,104);assert.equal(unavailable,4);assert.ok(overlap>4);
const f=E.frontPada(E.nak(lon(2,1),false),false);assert.equal(f.targetStar,'Shravana');assert.equal(f.targetPada,4);
assert.equal(E.frontPada(E.nak(278,true),true).status,'unavailable');
assert.equal(E.frontPada(E.nak(lon(2,4),false),true).status,'unavailable'); // Shravana P1 overlap
const names=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const natal=Object.fromEntries(names.map(p=>[p,{sid:lon(21,4)}]));
const transits=Object.fromEntries(names.map(p=>[p,{sid:lon(2,1),speed:.01}]));
const rep=E.evaluate({natal,transits,asc:{sid:10},dasha:[{level:'MD',lord:'Sun'}],options:{motion:'front',abhijit:false}});
assert.ok(rep.evidence.some(e=>e.mechanism==='Birth Pada front Vedha'&&e.planet==='Sun'&&e.targetPada===4&&e.dasha==='active'));
assert.equal(rep.evidence.find(e=>e.mechanism==='Birth Pada front Vedha').precision,'quarter');
const t88=E.pada88(rep.moon),opposite=E.rays(E.nak(lon(t88.index,t88.pada),false).gridCell,'Front')[0],oi=E.nakshatras27.indexOf(opposite.label);
assert.ok(oi>=0);const t88trans={...transits,Sun:{sid:lon(oi,5-t88.pada),speed:1}};
const r88=E.evaluate({natal,transits:t88trans,asc:{sid:10},dasha:[{level:'MD',lord:'Sun'}],options:{motion:'front',abhijit:false}});
assert.ok(r88.evidence.some(e=>e.planet==='Sun'&&e.mechanism==='88th Pada front Vedha'&&e.targetPada===t88.pada));

assert.ok(rep.allRays.filter(r=>r.direction==='Front').every(r=>r.frontPada.status==='calculated'));
const check=(name,scheme,s,a)=>{const r=R.nameAnchors(name,scheme);assert.deepEqual(r.swara.map(x=>x.cell).sort(),s.sort(),name+' swara');assert.deepEqual(r.akshara.map(x=>x.cell).sort(),a.sort(),name+' letter');};
check('हेमांशु','auto',['6:6'],['1:5']);
check('Hemanshu','auto',['6:6'],['1:5']);
check('शिवानी','auto',['8:8'],['5:1']);
check('श्री','auto',['8:0'],['5:1']);
check('Śrī','iast',['8:0'],['5:1']);
check('कृष्ण','auto',['7:7'],['1:4']);
check('अमित','auto',['0:0'],['1:2']);
check('Ānand','iast',['0:8'],[]);
check('Amit','auto',['0:0','0:8'],['1:2']);
check('Nitin','auto',['8:8','8:0'],['7:6','4:7','1:4','4:1']);
check('Ritu','auto',['8:8','8:0'],['5:7']);
check('ṭhā','iast',['0:8'],['4:7']);
check('','auto',[],[]);check('😀','auto',[],[]);
assert.equal(new Set(Object.values(R.swaraMap)).size,16);assert.equal(new Set(Object.values(R.aksharaMap)).size,20);
for(const [type,m] of [['swara',R.swaraMap],['akshara',R.aksharaMap]])for(const id of Object.values(m))assert.equal(E.cells.find(c=>c.id===id).type,type);
const h=3600000,m=60000,row=(owner='native',dasha='active')=>({owner,id:'Sun|Vedha|X',planet:'Sun',mechanism:'Vedha',target:'X',dasha,nature:'supportive'});
(async()=>{
 const r=await R.scanRefined({start:0,end:5*h+1234,stepMs:h,toleranceMs:m,evaluate:t=>[...(t>=73*m&&t<199*m?[row()]:[]),...(t<90*m?[row('partner')]:[]),...(t>=4*h?[row('partner','background')]:[])]});
 assert.equal(r.intervals.length,3);const n=r.intervals.find(x=>x.owner==='native'),p=r.intervals.find(x=>x.owner==='partner'&&x.dasha==='active'),b=r.intervals.find(x=>x.dasha==='background');
 assert.ok(n.ingress.lo<73*m&&n.ingress.hi>=73*m&&n.ingress.hi-n.ingress.lo<=m);
 assert.ok(n.egress.lo<199*m&&n.egress.hi>=199*m&&n.egress.hi-n.egress.lo<=m);
 assert.ok(p.leftClipped&&!p.rightClipped&&p.ingress===null);assert.ok(b.rightClipped&&b.egress===null&&b.lastObserved===5*h+1234);
 assert.ok(r.coarseCount===7);assert.ok(r.sampleCount>r.coarseCount);
 await assert.rejects(()=>R.scanRefined({start:0,end:2*h,evaluate:()=>[],cancel:()=>true}),/cancelled/);
 await assert.rejects(()=>R.scanRefined({start:0,end:2*h,evaluate:()=>null}),/evidence missing/);
 // Distinct Dasha states must produce separate windows even for the same contact.
 const switchResult=await R.scanRefined({start:0,end:2*h,evaluate:t=>[row('native',t<h?'active':'background')]});
 assert.equal(switchResult.intervals.length,2);
 const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),ui=fs.readFileSync(path.join(__dirname,'../src/predictions/ui/sarvatobhadra_ui.js'),'utf8');
 assert.ok(html.indexOf('sarvatobhadra_engine.js')<html.indexOf('sarvatobhadra_refinement.js')&&html.indexOf('sarvatobhadra_refinement.js')<html.indexOf('sarvatobhadra_ui.js'));
 for(const id of ['sbcPartner','sbcShowPartner','sbcTimelineStep','sbcTimelineCancel','sbcSuggest'])assert.ok(ui.includes(id),id);
 console.log('AGENT 16 SBC REFINEMENT PASS: 104 ordinary front-quarter paths, 4 Abhijit-unavailable paths; overlap guards; 14 name fixtures; all 36 name-cell identities; observed ingress/egress brackets, clipping, cancellation, owner and Dasha separation.');
})().catch(e=>{console.error(e);process.exitCode=1;});
