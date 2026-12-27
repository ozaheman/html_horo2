/* Varahamihira Nakshatra Kurma, as transcribed by Astrolistic Jyotish in supplied file.
   27 lunar mansions, not the SBC 28-star grid. Historical regional classification. */
(function(root){'use strict';
const stars=['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishtha','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
const regionData=[
 ['NW','North West',[20,21,22],'Kullu, Mandi, Lahaul-Spiti'],
 ['N','North',[23,24,25],'Rohtak, Hisar, Bhiwani, Bikaner, Sri Ganganagar, Hanumangarh, Kangra, Chamba, Hamirpur, Una'],
 ['NE','North East',[26,0,1],'Shimla, Sirmaur, Kinnaur'],
 ['W','West',[17,18,19],'Khargone, Khandwa, Maheshwar, Mumbai, Thane, Palghar'],
 ['C','Central',[2,3,4],'Meerut, Agra, Mathura, Bareilly, Kanpur, Lucknow, Ayodhya, Prayagraj, Kurukshetra, Karnal, Panipat, Gurugram, Alwar, Bharatpur, Jaipur, Ajmer'],
 ['E','East',[5,6,7],'Varanasi, Gorakhpur, Azamgarh, Mirzapur, Ballia, Cuttack, Bhubaneswar, Sambalpur'],
 ['SW','South West',[14,15,16],'Jalore, Barmer, Sirohi, Saurashtra, North Gujarat, Kutch'],
 ['S','South',[11,12,13],'Ujjain, Indore, Mandsaur, Pune, Kolhapur, Konkan, Bharuch, Surat, South and coastal Karnataka'],
 ['SE','South East',[8,9,10],'Jabalpur, Sagar, Bundelkhand, Vidisha, Vidarbha, Bellary, Hampi, Ganjam, Koraput']
].map(([id,name,indices,cities])=>({id,name,indices,stars:indices.map(i=>stars[i]),cities:cities.split(', ')}));
const G=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const norm=s=>String(s??'').toLowerCase().trim(),idx=s=>Number.isFinite(s)?Math.floor(((s%360+360)%360)/(360/27)):null,regionOf=i=>regionData.find(r=>r.indices.includes(i))??null;
function lookupCity(s){const k=norm(s).split(',')[0].trim();return regionData.find(r=>r.cities.some(c=>norm(c)===k))??null;}
function profile(natal,city){const i=idx(natal?.planets?.Moon?.sid),moonRegion=regionOf(i),birthRegion=lookupCity(city);return {star:stars[i]??null,moonRegion,birthRegion,city:city??null,match:moonRegion&&birthRegion?moonRegion.id===birthRegion.id:null};}
function classify(planets){return regionData.map(r=>({...r,transits:G.flatMap(g=>{const i=idx(planets?.[g]?.sid);return r.indices.includes(i)?[{planet:g,star:stars[i]}]:[];})}));}
const E=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render({natal,city,transits,countryKey,personal=false,contactFn}={}){
 const p=profile(natal,city),r=classify(transits),grid=r.map(z=>{
  const contacts=contactFn?contactFn(z.stars):null;
  return '<div style="border:1px solid var(--border,#bcc8ce);border-radius:7px;padding:8px;min-width:0;'+(p.moonRegion?.id===z.id&&personal?'border:2px solid #15803d;':'')+'"><b>'+E(z.name)+'</b><div>'+E(z.stars.join(' · '))+'</div><small>'+E(z.transits.length?z.transits.map(x=>x.planet+' · '+x.star).join(', '):'No available transit planet in group')+'</small>'+(contacts?'<div>'+E('SBC contact classification: '+contacts.grade+' · '+contacts.total+' contacts')+'</div>':'')+'<details><summary>Source cities</summary>'+E(z.cities.join(', '))+'</details></div>';}).join('');
 return '<section class="pred-item"><h3>Varahamihira · Nakshatra Kurma</h3><p>27 Nakshatras in nine historical regions. Source: varahamihira-nakshatra-sutra.md §§2–4 (supplied video summary). This is a distinct geographic convention, not the earlier Agarwal city map or modern compass bearing.</p>'+(personal?'<p><b>Birth Moon: '+E(p.star)+' · '+E(p.moonRegion?.name)+'</b> | Birth city '+E(city)+' · '+E(p.birthRegion?.name??'Not mapped')+'. '+E(p.match===true?'Same source region.':p.match===false?'Different source regions; traditionally the Moon region is the Karma-region reference.':'City or lunar region is not available.')+'</p>':countryKey!=='india'?'<p>Historical regional mapping covers the listed Indian areas only; no country-specific mapping inferred here.</p>':'<p>India-specific source mapping; transit occupancy and SBC contact evidence are descriptive, not regional disaster or economic forecasts.</p>')+'<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">'+grid+'</div><p>Dubai and other unlisted international locations remain unmapped. City examples are source attributions; not relocation, investment or travel advice.</p></section>';
}
root.AGENT75_KURMA=Object.freeze({stars,regionData,idx,regionOf,lookupCity,profile,classify,render});if(typeof module!=='undefined'&&module.exports)module.exports=root.AGENT75_KURMA;
})(typeof window!=='undefined'?window:globalThis);
