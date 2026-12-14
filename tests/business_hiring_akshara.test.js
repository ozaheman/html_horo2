const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const sandbox = { window: {}, console };
vm.runInNewContext(fs.readFileSync('src/predictions/muhurta/business_muhurta_calendar.js', 'utf8'), sandbox);
const B = sandbox.window.BUSINESS_MUHURTA;
const expected = [
  ['Chu','Che','Cho','La'], ['Lee','Lu','Le','Lo'], ['Aa','Ee','U','E'],
  ['O','Va','Vi','Vu'], ['Ve','Vo','Ka','Ke'], ['Ku','Gha','Na','Chha'],
  ['Ke','Ko','Ha','Hi'], ['Hu','He','Ho','Da'], ['Di','Du','De','Do'],
  ['Ma','Mi','Mu','Me'], ['Mo','Ta','Ti','Tu'], ['Te','To','Pa','Pi'],
  ['Pu','Sha','Na','Tha'], ['Pe','Po','Ra','Re'], ['Ru','Re','Ro','Ta'],
  ['Ti','Te','Tu','To'], ['Na','Ni','Nu','Ne'], ['No','Ya','Yi','Yu'],
  ['Ye','Yo','Ba','Bi'], ['Bu','Dha','Bha','Pha'], ['Bhe','Bho','Ja','Ji'],
  ['Khi','Khu','Khe','Kho'], ['Ga','Gi','Gu','Ge'], ['Go','Sa','Si','Su'],
  ['Se','So','Da','Di'], ['Du','Tha','Jha','Na'], ['De','Do','Cha','Chi']
];
const names = ['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
assert.strictEqual(B.NAKSHATRA_AKSHARAS.length, 27);
for (let i=0;i<27;i++) {
  assert.deepStrictEqual(Array.from(B.getNakshatraAksharas({name:names[i]})), expected[i], `${names[i]} syllable row`);
  for (let pada=1;pada<=4;pada++) assert.strictEqual(B.getMuhurtaAkshara({name:names[i],pada}), expected[i][pada-1], `${names[i]} pada ${pada}`);
}
assert.strictEqual(B.getNakshatraAksharas({name:'unknown'}), null);
assert.strictEqual(B.getMuhurtaAkshara({name:'Ashwini',pada:5}), null);
assert.strictEqual(B.getMuhurtaAkshara({name:'Ashwini',pada:0}), null);
console.log('Business hiring Akshara tests passed (27 Nakshatras, all 108 Pada syllables).');
