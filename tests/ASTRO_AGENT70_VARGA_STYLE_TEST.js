'use strict';
const A=require('assert/strict'),fs=require('fs'),path=require('path');
global.AGENT56_VARGAS={S:['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces']};
const R=require('../src/predictions/analysis/a68_report'),U=require('../src/predictions/ui/a68_report_ui');
const G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
for(let asc=0;asc<12;asc++){for(const d of [1,9,10,60,144]){
 const chart={asc,planets:Object.fromEntries(G.map((g,i)=>[g,{house:(i*5)%12+1}]))};
 const s=R.northVargaChart(chart,d);
 const rows=[...s.matchAll(/data-north-house="(\d+)" data-sign="(\d+)" data-planets="([^"]*)"/g)];
 A.equal(rows.length,12);A.equal(new Set(rows.map(r=>r[1])).size,12);
 for(const row of rows){const h=+row[1];A.equal(+row[2],(asc+h-1)%12+1);A.equal(row[3],G.filter(g=>chart.planets[g].house===h).join(','));}
 A.ok(s.includes('North Indian chart'));A.ok(!s.includes('undefined'));
}}
const ids=R.TOPICS.map(x=>x.id);
const fake=name=>({name,offset:0,reference:0,end:86400000,sections:Object.fromEntries(ids.map(id=>[id,'<p>'+name+' '+id+'</p>'])),vargaDetails:{1:'D1 '+name,144:'D144 '+name}});
const fields={},buttons={},events={},nav=ids.map(id=>({dataset:{a68Section:id},setAttribute(){}})),attrs={};
const el=()=>({value:'',textContent:'',innerHTML:'',hidden:false,dataset:{},setAttribute(){}});
const box={querySelector(s){const m=s.match(/\[data-a68-([^=\]]+)(?:="([^"]+)")?\]/);if(m[1]==='act')return buttons[m[2]]??(buttons[m[2]]=el());return fields[m[1]]??(fields[m[1]]=el());},querySelectorAll(){return nav},addEventListener(k,f){events[k]=f},setAttribute(k,v){attrs[k]=v;}};
let stored=null;global.localStorage={getItem:()=>stored,setItem:(k,v)=>stored=v};
(async()=>{const c=U.bind({querySelector:()=>box},[fake('Native'),fake('Partner')]);c.show('vargas');A.equal(c.chartStyle,'north');A.equal(attrs['data-a70-layout'],'north');fields['chart-style'].value='south';events.change({target:fields['chart-style']});A.equal(c.chartStyle,'south');A.equal(attrs['data-a70-layout'],'south');A.equal(stored,'south');fields.varga.value='144';events.change({target:fields.varga});A.equal(fields['varga-detail'].innerHTML,'D144 Native');A.equal(c.chartStyle,'south');await c.changeProfile('1');A.equal(fields['varga-detail'].innerHTML,'D144 Partner');A.equal(fields['chart-style'].value,'south');c.show('bnn');c.show('vargas');A.equal(fields['chart-style'].value,'south');c.setChartStyle('north');A.equal(attrs['data-a70-layout'],'north');A.equal(fields['chart-style'].value,'north');A.ok(U.render([fake('Native')]).includes('data-a70-layout="north"'));console.log('Agent70 PASS: fixed 12-house geometry, sign rotation across all ascendants, planet mapping, layout switch, D144, both profiles, saved preference and navigation.');})().catch(e=>{console.error(e);process.exitCode=1;});
