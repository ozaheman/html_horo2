'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),dir=path.join(__dirname,'..'),source=fs.readFileSync(path.join(dir,'assets/js/main.js'),'utf8');
require('../src/predictions/analysis/a104_noon_archive');const a=global.AGENT104_NOON_ARCHIVE,b=Buffer.from(a.data,'base64'),names=a.names;
function extract(name){let i=source.indexOf('function '+name+'('),c=source.indexOf('{',i),d=0,q=null,e=false;for(let k=c;k<source.length;k++){const x=source[k];if(q){if(e)e=false;else if(x==='\\')e=true;else if(x===q)q=null;continue;}if(['"',"'",'`'].includes(x)){q=x;continue;}if(x==='{')d++;if(x==='}'&&--d===0)return source.slice(i,k+1);}throw Error('missing '+name);}
(async()=>{
 const {default:SwissEph}=await import(pathToFileURL(path.join(dir,'src/core/swisseph.js')).href);
 const swe=new SwissEph();await swe.initSwissEph();global.window=global;global.swe=swe;global.sweLoaded=true;global.NODE_MODE='mean';
 const code=`const norm360=n=>((n%360)+360)%360;const SIGNS=Array.from({length:12},(_,i)=>String(i));const PFNS=Object.fromEntries(${JSON.stringify(names)}.map(p=>[p,()=>{throw Error('Unexpected fallback')}]));
 ${source.slice(source.indexOf('const AYANAMSA_TABLE ='),source.indexOf('const AYANAMSA_TABLE =')+source.slice(source.indexOf('const AYANAMSA_TABLE =')).indexOf('};')+2)}
 ${source.match(/const SWE_PDB = \{[^\n]+\};/)[0]}
 ${['getAyanamsa','toSid','isRetrograde','computeAll'].map(extract).join('\n')} return computeAll;`;
 const computeAll=new Function(code)();let n=0,max=0;
 for(let i=0;i<a.count;i+=Math.floor(a.count/24)){const j=(a.start+i*86400000)/86400000+2440587.5,z=computeAll(j,'lahiri',1,'swiss');for(let k=0;k<names.length;k++){const p=names[k],s=b.readDoubleLE(i*a.stride+k*8),retro=a.nodeMode==='mean'&&['Rahu','Ketu'].includes(p)?true:!!(b.readUInt16LE(i*a.stride+72)&(1<<k));let err=Math.abs(s-z[p].sid);max=Math.max(max,err);assert.ok(err<1e-9,p+' '+i+' '+err);assert.equal(retro,z[p].retro);n++;}}
 console.log('PASS',n,'archived longitudes + effective retro flags (mean-node normalization) match production Swiss calculateAll; max degree difference',max);
})().catch(e=>{console.error(e);process.exit(1)});
