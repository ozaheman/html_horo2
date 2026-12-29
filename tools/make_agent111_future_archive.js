'use strict';
// One shared geocentric longitude archive, Swiss provider + existing app Lahiri drift convention.
// Rows are exact 12:00 GST samples, not interpolation or actual event timestamps.
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const root=path.join(__dirname,'..'),start=Date.parse('2026-12-29T12:00:00+04:00'),last=Date.parse('2030-12-31T12:00:00+04:00'),day=86400000,count=Math.floor((last-start)/day)+1;
const names=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'],ids=[0,1,4,2,5,3,6,10,10],stride=names.length*8+2;
(async()=>{
 const {default:SwissEph}=await import(pathToFileURL(path.join(root,'src/core/swisseph.js')).href);const swe=new SwissEph();await swe.initSwissEph();
 const buf=Buffer.alloc(count*stride),norm=x=>((x%360)+360)%360,ayan=j=>23.85709235+(j-2451545.0)/36525*50.2879*100/3600;
 for(let i=0;i<count;i++){
  const ms=start+i*day,j=ms/day+2440587.5;let flags=0;
  for(const [k,p] of names.entries()){
   const v=swe.calc_ut(j,ids[k],swe.SEFLG_SWIEPH),sid=norm(norm(v[0]+(p==='Ketu'?180:0))-ayan(j));if(!Number.isFinite(sid))throw Error('nonfinite '+i+' '+p);
   buf.writeDoubleLE(sid,i*stride+k*8);
   if(k>=2&&k<=6){const q=swe.calc_ut(j,ids[k],swe.SEFLG_SWIEPH|256);if(q[3]<0)flags|=1<<k;}
  }
  buf.writeUInt16LE(flags,i*stride+72);if(i%3000===0)console.log('noon rows',i,'/',count);
 }
 const archive={version:1,start,last,count,stride,names,ayan:'lahiri',nodeMode:'mean',ephemeris:'swiss',source:'Swiss provider, app linear Lahiri conversion; 12:00 GST daily; mean nodes',data:buf.toString('base64')};
 const out=process.argv[2]||path.join(root,'src/predictions/analysis/a111_future_archive.js');
 fs.writeFileSync(out,'(function(root){root.AGENT111_FUTURE_ARCHIVE='+JSON.stringify(archive)+';})(typeof window!=="undefined"?window:globalThis);\n');console.log('DONE',count,buf.length);
})().catch(e=>{console.error(e);process.exit(1)});
