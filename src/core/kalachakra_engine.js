/*
 * Kalachakra Dasha calculation kernel — BPHS 46.60–82, 46.84, 46.88, 46.92.
 * This first validated slice deliberately supports only four explicitly tabulated
 * anchor padas (Ashwini, Bharani, Rohini, Mrigashira). Other nakshatras return
 * not_evaluated until their class mapping is independently transcribed/tested.
 */
(function(root){
  'use strict';
  const SIGN_NAMES=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
  const SIGN_LORDS=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
  const LORD_YEARS={Sun:5,Moon:21,Mars:7,Mercury:9,Jupiter:10,Venus:16,Saturn:4};
  const TEMPLATES={
    Ashwini:[
      {deha:1,jiva:9,seq:[1,2,3,4,5,6,7,8,9]},
      {deha:10,jiva:6,seq:[10,11,12,1,2,3,4,5,6]},
      {deha:11,jiva:3,seq:[11,10,9,12,11,10,1,2,3]},
      {deha:4,jiva:12,seq:[4,5,6,7,8,9,10,11,12]}
    ],
    Bharani:[
      {deha:8,jiva:12,seq:[8,7,6,4,5,3,2,1,12]},
      {deha:11,jiva:6,seq:[11,10,9,1,2,3,4,5,6]},
      {deha:7,jiva:6,seq:[7,8,9,10,11,12,8,7,6],textualCaution:'BPHS 46.68 notes uncertainty in the final encoded figures.'},
      {deha:4,jiva:9,seq:[4,5,3,2,1,12,11,10,9]}
    ],
    Rohini:[
      {deha:4,jiva:9,seq:[9,10,11,12,1,2,3,5,4]},
      {deha:7,jiva:6,seq:[9,7,8,12,11,10,9,8,7]},
      {deha:11,jiva:6,seq:[6,5,4,3,2,1,9,10,11]},
      {deha:8,jiva:12,seq:[12,1,2,3,5,4,6,7,8]}
    ],
    Mrigashira:[
      {deha:4,jiva:12,seq:[12,11,10,9,8,7,6,5,4]},
      {deha:2,jiva:3,seq:[3,2,1,9,10,11,12,1,2]},
      {deha:10,jiva:3,seq:[3,5,4,6,7,8,12,11,10]},
      {deha:1,jiva:9,seq:[9,8,7,6,5,4,3,2,1]}
    ]
  };
  const norm=x=>((Number(x)%360)+360)%360;
  function calculate(moonSiderealLongitude){
    if(moonSiderealLongitude===null||moonSiderealLongitude===undefined||moonSiderealLongitude===''||!Number.isFinite(Number(moonSiderealLongitude)))
      return {status:'unavailable',reason:'A finite sidereal Moon longitude is required.'};
    const lon=norm(moonSiderealLongitude), nakSpan=360/27, padaSpan=nakSpan/4;
    const nakIndex=Math.min(26,Math.floor(lon/nakSpan));
    const withinNak=lon-nakIndex*nakSpan;
    const pada=Math.min(4,Math.floor(withinNak/padaSpan)+1);
    const anchor=({0:'Ashwini',1:'Bharani',3:'Rohini',4:'Mrigashira'})[nakIndex];
    if(!TEMPLATES[anchor]) return {status:'not_evaluated',reason:'The exact BPHS nakshatra-class mapping for this nakshatra is not included in this validated anchor-table slice.',nakshatraIndex:nakIndex,nakshatraPada:pada};
    const row=TEMPLATES[anchor][pada-1];
    const elapsedFraction=(withinNak-(pada-1)*padaSpan)/padaSpan;
    const lordSequence=row.seq.map((sign,i)=>({order:i+1,referenceSignIndex:sign-1,referenceSign:SIGN_NAMES[sign-1],dashaLord:SIGN_LORDS[sign-1],years:LORD_YEARS[SIGN_LORDS[sign-1]]}));
    return {
      status:'partial',source:'BPHS 46.60–82; 46.84; 46.92',method:'explicit-anchor-pada-table',
      moonLongitude:lon,nakshatraIndex:nakIndex,nakshatraPada:pada,nakshatra:anchor,
      padaProgress:elapsedFraction,
      dehaSign:SIGN_NAMES[row.deha-1],jivaSign:SIGN_NAMES[row.jiva-1],
      lordSequence,textualCaution:row.textualCaution||null,
      limitations:['Only four explicitly tabulated anchor nakshatras are calculated in this release.','The complete dasha start/balance sequence and calendar timeline are not evaluated in this release.','No event prediction, longevity judgement or health conclusion is produced.','Calendar dates are not generated; year-length and date-conversion conventions require a separately selected policy.']
    };
  }
  root.KALACHAKRA_ENGINE=Object.freeze({version:'1.0.0',calculate,signNames:SIGN_NAMES.slice(),templates:TEMPLATES});
})(typeof window!=='undefined'?window:globalThis);
