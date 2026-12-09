// =====================================================================
//  End-of-life tendencies (disease panel)  ->  window.END_OF_LIFE_EXT
//  Source: Nakshatra Tak (Pt. Aditya Dwivedi) "Mrityu kab, kahan, kaise hogi" (transcript supplied by the user).
//  Bilingual (window.I18N.current 'en' | 'hi'). Shows only the TENDENCIES the lecture ties to the 8th house:
//    1. Where (place type) from the modality of the 8th sign
//    2. How (the kind of final illness or cause) from the planet in, or the sign of, the 8th house
//    3. How hard (ease or difficulty at the end) from benefics and malefics in the 8th house
//  NOT included on purpose: a death year or period. The lecture's timing method (average of the birth-weekday age and a
//  birth-sign age, then matching 2nd/7th/8th lord dashas) needs a table of sign-wise ages that the transcript does not give,
//  and the app does not guess death dates. The weekday ages are listed for reference only.
// =====================================================================
(function (global) {
'use strict';
const T = (en, hi) => (global.I18N && global.I18N.current === 'hi' ? hi : en);
const SIGNS_EN = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const SIGNS_HI = ['मेष','वृषभ','मिथुन','कर्क','सिंह','कन्या','तुला','वृश्चिक','धनु','मकर','कुंभ','मीन'];
const PL_HI = { Sun:'सूर्य', Moon:'चंद्र', Mars:'मंगल', Mercury:'बुध', Jupiter:'गुरु', Venus:'शुक्र', Saturn:'शनि', Rahu:'राहु', Ketu:'केतु' };
const PN = p => T(p, PL_HI[p] || p);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm = x => ((x % 360) + 360) % 360;
const sidOf = p => p ? (isFinite(Number(p.sid)) ? Number(p.sid) : (isFinite(Number(p.longitude)) ? Number(p.longitude) : null)) : null;

const PLACE = [
  { en: 'Movable sign (Aries, Cancer, Libra, Capricorn): death away from the place of residence, in a foreign land or at the workplace / during travel.', hi: 'चर राशि (मेष, कर्क, तुला, मकर): निवास स्थान से दूर, परदेस या विदेश में (कार्यस्थल/यात्रा के दौरान)।' },
  { en: 'Fixed sign (Taurus, Leo, Scorpio, Aquarius): death at one\'s own permanent home.', hi: 'स्थिर राशि (वृषभ, सिंह, वृश्चिक, कुंभ): अपने स्थायी निवास स्थान / घर पर।' },
  { en: 'Dual sign (Gemini, Virgo, Sagittarius, Pisces): death on the way (while travelling) or in a hospital.', hi: 'द्विस्वभाव राशि (मिथुन, कन्या, धनु, मीन): मार्ग में (यात्रा करते समय) अथवा अस्पताल में।' }
];
// cause by planet (in the 8th) and by the sign of the 8th
const CAUSE = {
  Sun:     { signs: [4], en: 'Fire, high fever, wasting of bones, heart disease or heart attack.', hi: 'अग्नि, तेज बुखार, हड्डियों का क्षरण, हृदय रोग या हृदयाघात।' },
  Moon:    { signs: [3], en: 'Sprue/malabsorption (sangrahani), dropsy, water in the lungs, kidney disease.', hi: 'संग्रहणी, जलोदर, फेफड़ों में पानी भरना, किडनी संबंधी रोग।' },
  Mars:    { signs: [0, 7], en: 'Fire, weapons, injury, accident, boils or cancer.', hi: 'आग, हथियार/शस्त्र, चोट, दुर्घटना, फोड़े-फुंसी या कैंसर।' },
  Mercury: { signs: [2, 5], en: 'Skin disease, nerve disease, brain fever.', hi: 'चर्म रोग, नसों से जुड़ी बीमारियाँ, मस्तिष्क ज्वर।' },
  Jupiter: { signs: [8, 11], en: 'Phlegm, obstructed breathing (asthma), liver disease or an incurable illness.', hi: 'कफ, श्वास अवरोध (दमा/अस्थमा), लिवर की बीमारी या कोई असाध्य रोग।' },
  Venus:   { signs: [1, 6], en: 'Bladder disease, excessive thirst, secret diseases or diabetes.', hi: 'मूत्राशय संबंधी रोग, अत्यधिक प्यास, गुप्त रोग या डायबिटीज।' },
  Saturn:  { signs: [9, 10], en: 'Not getting food at the end (extreme weakness), bites of poisonous creatures, food poisoning, or weakness of nerves / wind disorders.', hi: 'अंत समय में भोजन न मिल पाना (अत्यधिक कमजोरी), विषैले जीव-जंतुओं के काटने, फूड प्वॉइजनिंग या वात/नसों की शिथिलता।' }
};
CAUSE.Rahu = CAUSE.Saturn;   // the lecture groups Saturn/Rahu with Capricorn and Aquarius
const HARD = ['Sun', 'Mars', 'Saturn', 'Rahu'], SOFT = ['Jupiter', 'Venus', 'Mercury'];
const WEEKDAY_AGE = { Sunday: 60, Monday: 84, Tuesday: 74, Wednesday: 64, Thursday: 84, Friday: 61, Saturday: 100 };

function analyze(ctx) {
  const P = ctx.planets, asc = ctx.asc;
  if (!P || !asc) return null;
  const s8 = (asc.sn + 7) % 12, names = Object.keys(P).filter(n => P[n] && sidOf(P[n]) !== null);
  const in8 = names.filter(n => Math.floor(norm(sidOf(P[n])) / 30) === s8);
  const modality = s8 % 3;                       // 0 movable, 1 fixed, 2 dual
  const hard = in8.filter(n => HARD.indexOf(n) >= 0);
  let soft = in8.filter(n => SOFT.indexOf(n) >= 0);
  if (in8.indexOf('Moon') >= 0 && P.Sun) { const el = norm(sidOf(P.Moon) - sidOf(P.Sun)); if (el < 180) soft = soft.concat('Moon'); }   // waxing Moon counts as benefic
  let ease;
  if (hard.length >= 3) ease = { lvl: 3, en: 'Three or more malefics in the 8th: an extremely painful and difficult end.', hi: 'तीन या अधिक क्रूर ग्रह 8वें भाव में: अत्यंत दर्दनाक व विकट अंत।' };
  else if (hard.length === 2) ease = { lvl: 2, en: 'Two malefics in the 8th: a very painful end.', hi: 'दो क्रूर ग्रह 8वें भाव में: अत्यधिक कष्टपूर्ण अंत।' };
  else if (hard.length === 1) ease = { lvl: 1, en: 'One malefic in the 8th: ordinary suffering.', hi: 'एक क्रूर ग्रह 8वें भाव में: सामान्य कष्ट।' };
  else if (soft.length) ease = { lvl: 0, en: 'Only benefics in the 8th (Jupiter, Venus, Mercury, waxing Moon): a peaceful, easy end with little bodily pain.', hi: 'केवल शुभ ग्रह (गुरु, शुक्र, बुध, शुभ चंद्रमा) 8वें भाव में: शांत, सहज अंत, ज्यादा शारीरिक कष्ट नहीं।' };
  else ease = { lvl: -1, en: 'No planet in the 8th: the lecture gives no reading for this case.', hi: 'आठवें भाव में कोई ग्रह नहीं: इस स्थिति के लिए व्याख्यान में कोई फल नहीं दिया गया।' };
  if (hard.length && soft.length) ease.mixed = { en: 'Benefics also sit there, which softens the picture; the lecture does not give a rule for mixed cases.', hi: 'शुभ ग्रह भी वहाँ हैं जो स्थिति को नरम करते हैं; मिश्रित स्थिति का नियम व्याख्यान में नहीं दिया गया।' };
  const causes = [];
  in8.forEach(n => { if (CAUSE[n]) causes.push({ src: n, c: CAUSE[n] }); });
  Object.keys(CAUSE).forEach(n => { if (n !== 'Rahu' && CAUSE[n].signs.indexOf(s8) >= 0) causes.push({ src: 'sign', planet: n, c: CAUSE[n] }); });
  return { s8, in8, modality, ease, causes };
}
function render(r) {
  if (!r) return '';
  const row = (l, v, c) => `<div style="font-size:10.5px;line-height:1.65;margin-bottom:5px;"><span style="color:var(--muted);">${esc(l)}</span> <span${c ? ` style="color:${c}"` : ''}>${v}</span></div>`;
  const sign = T(SIGNS_EN[r.s8], SIGNS_HI[r.s8]);
  const seen = {};
  let h = row(T('8th house:', 'अष्टम भाव:'), `${esc(sign)}${r.in8.length ? ' · ' + esc(r.in8.map(PN).join(', ')) : ' · ' + esc(T('no planet', 'कोई ग्रह नहीं'))}`, 'var(--gold)');
  h += row(T('Where:', 'कहाँ:'), esc(T(PLACE[r.modality].en, PLACE[r.modality].hi)));
  h += row(T('How (kind of final illness or cause):', 'कैसे (अंतिम रोग या कारण):'), r.causes.length ? r.causes.map(x => {
    const key = x.c.en; if (seen[key]) return ''; seen[key] = 1;
    return `<div style="margin-left:8px;">• <b>${esc(x.src === 'sign' ? sign + ' (' + PN(x.planet) + ')' : PN(x.src))}</b>: ${esc(T(x.c.en, x.c.hi))}</div>`;
  }).join('') : esc(T('No cause is given for this 8th sign and these occupants.', 'इस 8वें राशि और ग्रहों के लिए कारण नहीं दिया गया।')));
  h += row(T('Condition at the end:', 'अंत समय की अवस्था:'), esc(T(r.ease.en, r.ease.hi)) + (r.ease.mixed ? ' ' + esc(T(r.ease.mixed.en, r.ease.mixed.hi)) : ''), r.ease.lvl >= 2 ? '#FF8888' : r.ease.lvl === 0 ? '#44FFAA' : null);
  h += `<div style="font-size:9.5px;color:rgba(255,255,255,.5);line-height:1.6;margin-top:6px;border-top:1px solid rgba(255,255,255,.08);padding-top:6px;">${esc(T(
    'These are traditional tendencies read from the 8th house, not a prediction of any event and not medical advice. The 8th house also speaks of transformation, research and inheritance. The app does not give a death year or period: the lecture\'s timing formula needs a table of sign-wise ages that the source does not list. Birth-weekday ages in the lecture (for reference): Sunday 60, Monday 84, Tuesday 74, Wednesday 64, Thursday 84, Friday 61, Saturday 100.',
    'ये 8वें भाव से पढ़ी गई पारंपरिक प्रवृत्तियाँ हैं, किसी घटना की भविष्यवाणी या चिकित्सकीय सलाह नहीं। अष्टम भाव रूपांतरण, अनुसंधान और विरासत की भी बात करता है। यह ऐप मृत्यु का वर्ष या समय नहीं बताता: व्याख्यान के समय-सूत्र के लिए राशि-वार आयु की तालिका चाहिए जो स्रोत में नहीं दी गई। व्याख्यान में जन्म-वार की आयु (संदर्भ हेतु): रविवार 60, सोमवार 84, मंगलवार 74, बुधवार 64, गुरुवार 84, शुक्रवार 61, शनिवार 100।'))}</div>`;
  return h;
}
function renderForPanel(ctx) {
  try {
    const r = analyze(ctx); if (!r) return '';
    return `<div id="endOfLifeCard" class="pred-item" style="border-left:3px solid #9988FF;margin:12px 0;padding:10px;">
      <div class="pred-title" style="color:#9988FF;display:flex;justify-content:space-between;align-items:center;"><span>${T('End-of-life tendencies (8th house)', 'जीवन के अंत की प्रवृत्तियाँ (अष्टम भाव)')}</span>
      <button onclick="if(window.I18N){window.I18N.current=window.I18N.current==='en'?'hi':'en';window.dispatchEvent(new Event('i18nchange'));}" style="background:rgba(255,255,255,.05);border:1px solid var(--border3);color:var(--text);padding:2px 8px;border-radius:3px;cursor:pointer;font-size:10px;">A / अ</button></div>${render(r)}</div>`;
  } catch (e) { console.error('End-of-life ext failed', e); return ''; }
}
global.END_OF_LIFE_EXT = { PLACE, CAUSE, WEEKDAY_AGE, analyze, render, renderForPanel };
})(typeof window !== 'undefined' ? window : globalThis);
