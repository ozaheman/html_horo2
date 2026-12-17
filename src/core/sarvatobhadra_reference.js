/* Sarvatobhadra Chakra reference layer — Phaladeepika ch.26 (transit reference points).
 * It computes the named nakshatra references only. Full 9x9 placement and
 * directional/letter/tithi Vedha geometry remain not_evaluated in this release.
 */
(function(root){
 'use strict';
 const NAKSHATRAS_28=['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Abhijit','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
 const SPECS=[['Janma',1],['Karma',10],['Adhana',19],['Vinasa',23],['Samudayika',18],['Sanghatika',16],['Jati',26],['Desa',27],['Abhisheka',28]];
 function build(janmaIndex){
  if(!Number.isInteger(Number(janmaIndex))||Number(janmaIndex)<0||Number(janmaIndex)>27) return {status:'unavailable',reason:'Janma nakshatra index must be 0–27 in the 28-nakshatra sequence including Abhijit.'};
  const base=Number(janmaIndex);
  return {status:'calculated',source:'Phaladeepika chapter 26; 28-nakshatra reference sequence',janmaNakshatra:NAKSHATRAS_28[base],points:SPECS.map(([name,count])=>{const idx=(base+count-1)%28;return {name,countFromJanma:count,nakshatraIndex:idx,nakshatra:NAKSHATRAS_28[idx]};}),vedhaStatus:'not_evaluated',vedhaReason:'Full Sarvatobhadra 9×9 placement, vowel/consonant/tithi/rasi alignment, directional rules and planetary-motion-dependent Vedha geometry are not implemented in this reference layer.'};
 }
 root.SARVATOBHADRA_REFERENCE=Object.freeze({version:'1.0.0',nakshatras:NAKSHATRAS_28.slice(),build,vedhaStatus:'not_evaluated'});
})(typeof window!=='undefined'?window:globalThis);
