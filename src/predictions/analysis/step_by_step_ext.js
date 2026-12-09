// =====================================================================
//  Step-by-step prediction engine  ->  window.STEP_BY_STEP_EXT
//  Sources (supplied): Nakshatra Tak / Aditya Dwivedi lectures (faladesh ke 5 sunhare niyam, bhav-graha ganit vidhi,
//  73va navamsha, nakshatra purusha bimari-chot sutra, karma and sanghatik nakshatra, deeptamsha) and Prash Trivedi,
//  "The Book of Nakshatras" (organ and disease tables). Turns the written 12-step method into live results:
//    audit(planet)       Rule 1 / Rule 2: rashi lord, star lord, star lord's house (6/8/12), D9 dignity, combustion, remedy
//    houseScore(h)       bhava + bhavesh + karaka, plus / minus ledger
//    maraka()            lords repeated among houses 2,3,6,7,8,11,12 -> nakshatra -> body part (two schools), convergence
//    nakshatraLayer()    janma / karma (10th) / sanghatik (16th) nakshatra and the tara
//    navamsha73()        lord and planet of the 73rd navamsha
//    deeptamsha()        every same-sign conjunction tested against its effective orb
//  renderDisease / renderBusiness / renderSteps each end with worked examples.
//  Needs JEMINI_PREDICTION; uses DEITY_EXT when present.
// =====================================================================
(function (global) {
'use strict';
const SIGNS = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const SIGN_LORD = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const NAK = ['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
const VIM = ['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'];
const SEVEN = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
const EXALT = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6, Rahu: 1, Ketu: 7 };
const DEBIL = { Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0, Rahu: 7, Ketu: 1 };
const OWN = { Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10] };
const FRIEND = { Sun: ['Moon','Mars','Jupiter'], Moon: ['Sun','Mercury'], Mars: ['Sun','Moon','Jupiter'], Mercury: ['Sun','Venus'], Jupiter: ['Sun','Moon','Mars'], Venus: ['Mercury','Saturn'], Saturn: ['Mercury','Venus'], Rahu: ['Venus','Saturn','Mercury'], Ketu: ['Mars','Venus','Saturn'] };
const ENEMY = { Sun: ['Venus','Saturn'], Moon: [], Mars: ['Mercury'], Mercury: ['Moon'], Jupiter: ['Mercury','Venus'], Venus: ['Sun','Moon'], Saturn: ['Sun','Moon','Mars'], Rahu: ['Sun','Moon','Mars'], Ketu: ['Sun','Moon'] };
const COMBUST = { Moon: 12, Mars: 17, Mercury: 14, Jupiter: 11, Venus: 10, Saturn: 15 };
const DEEPTAMSHA = { Sun: 15, Moon: 12, Mars: 8, Mercury: 7, Jupiter: 9, Venus: 7, Saturn: 9, Rahu: 9, Ketu: 8 };
const BENEFIC = ['Jupiter','Venus','Mercury','Moon'], MALEFIC = ['Sun','Mars','Saturn','Rahu','Ketu'];
const TARA = ['Janma','Sampat','Vipat','Kshema','Pratyak','Sadhaka','Vadha','Mitra','Parama Mitra'];
const TARA_NATURE = ['neutral (body, health)','very auspicious (wealth, growth)','inauspicious (obstacles, accidents)','auspicious (security, recovery)','inauspicious (opposition, broken promises)','very auspicious (goals, success)','severely malefic (destruction, crisis)','auspicious (friends, support)','very auspicious (supreme success)'];

// Body part of each nakshatra: school A = Trivedi "Book of Nakshatras" master matrix; school B = the 5 nakshatras named in the Nakshatra Tak video.
const ORGAN_TRIVEDI = ['Head, cerebral hemispheres','Head, eyes, cerebral organs','Head, eyes, brain, face, neck, tonsils','Face, mouth, tongue, tonsils, palate, neck','Face, chin, cheeks, larynx, throat, vocal cords','Throat, arms, shoulders','Throat, lungs, chest, stomach, diaphragm, liver','Lungs, stomach, ribs, lips, mouth','Lungs, stomach, esophagus, pancreas, liver','Heart, back, spinal cord, spleen, aorta','Heart, spinal cord','Intestines, bowels, liver, spinal cord','Bowels, intestines, secreting glands, enzymes','Belly, kidneys, loins, hernia, lumbar spine','Skin, kidneys, urethra, bladder','Lower belly, bladder, kidneys, prostate, genitals','Bladder, genitals, rectum, pelvic bones','Colon, anus, genitals, ovaries, womb','Hips, thighs, femur, ileum, sciatic nerve','Thighs, hips, iliac vessels, sacral spine','Thighs, marrow, dermis, patella, knee cap','Knees, lymphatic vessels, skin','Knee caps, knee bones, calf muscles, ankles','Calf muscles, muscular tissues, ankles','Ankles, feet, toes, liver','Feet, soles of feet','Feet, toes, intestines'];
const REGION_TRIVEDI = ['head','head','head','head','head','throat','chest','chest','chest','back','back','abdomen','abdomen','abdomen','abdomen','pelvis','pelvis','pelvis','thighs','thighs','thighs','knees','knees','legs','feet','feet','feet'];
const VIDEO_ORGAN = { 0: { text: 'Knees and joints', region: 'knees' }, 1: { text: 'Head and skull', region: 'head' }, 2: { text: 'Waist and lower back', region: 'abdomen' }, 3: { text: 'Calves (lower leg)', region: 'legs' }, 18: { text: 'Both feet / legs', region: 'legs' } };
const REGION_LEG = { knees: 'legs', thighs: 'legs', legs: 'legs', feet: 'legs' };   // lower-limb family used for convergence
const HOUSE_RESULT = {  // karma nakshatra lord in house (Nakshatra Tak)
    1: ['Independent identity and self-employment', 'ego, stubbornness, wrong decisions'], 2: ['Wealth building, many income streams', 'poor financial decisions'],
    3: ['Own effort, writing, media, skill-based work', 'plans left unfinished'], 4: ['Home, land, vehicles, mother; peace first', 'property disputes, domestic unrest'],
    5: ['Intellect, research, books, children\'s future', 'loss in speculation, wrong intellectual choices'], 6: ['Service, medicine, law; works best under pressure', 'drifts into debt, disputes, health trouble'],
    7: ['Partnerships and client work; a turn after marriage or a new partner', 'wrong partners, dependence'], 8: ['Research, astrology, insurance, tax, forensic work; forced change', 'joint-asset disputes, repeated restructuring'],
    9: ['Purpose, teaching, dharma, guidance', 'dogmatism, blind trust in luck'], 10: ['Position, authority, status (strongest placement)', 'loss of reputation or post'],
    11: ['Networks, gains, several incomes', 'greed, unrealistic goals'], 12: ['Behind the scenes, foreign, hospitals, ashrams; spend first (marketing) to earn', 'effort without matching results']
};
const SETTLE = ['The ledger below follows the lecture rule: for each house add (+) and (-) points; +3 or more is very good, -3 or less is serious (then look at the karaka).'];

const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ord = n => n + (['th','st','nd','rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : (n % 10 < 4 ? n % 10 : 0)]);
const J = () => global.JEMINI_PREDICTION;
const TRIK = [6, 8, 12], GOOD_HOUSE = [1, 2, 4, 5, 7, 9, 10, 11];

function nakOf(lon) { const l = ((lon % 360) + 360) % 360, seg = 360 / 27, idx = Math.min(Math.floor(l / seg), 26); return { idx, name: NAK[idx], pada: Math.min(Math.floor((l - idx * seg) / (seg / 4)) + 1, 4), lord: VIM[idx % 9] }; }
function dignity(pl, si) { if (EXALT[pl] === si) return 'exalted'; if (DEBIL[pl] === si) return 'debilitated'; if ((OWN[pl] || []).includes(si)) return 'own'; const lord = SIGN_LORD[si]; if (lord === pl) return 'own'; if ((FRIEND[pl] || []).includes(lord)) return 'friend'; if ((ENEMY[pl] || []).includes(lord)) return 'enemy'; return 'neutral'; }
const WEAK = d => d === 'debilitated' || d === 'enemy', STRONG = d => d === 'exalted' || d === 'own' || d === 'friend';

function build(planetsIn, asc, dasha) {
    const Jm = J(); if (!Jm || !planetsIn || !asc) return null;
    const P = Jm.normalizePlanets(planetsIn), names = Object.keys(P);
    const lag = ((asc.sn % 12) + 12) % 12, lagLon = lag * 30 + (parseFloat(asc.deg) || 0);
    const houseSign = h => (lag + h - 1) % 12, houseLord = h => SIGN_LORD[houseSign(h)];
    const hOf = n => P[n] ? ((P[n].signIndex - lag + 12) % 12) + 1 : null;
    const d9 = {}; names.forEach(n => { d9[n] = Jm.vargaSignIndex(P[n].longitude, 9); });
    const d9Lag = Jm.vargaSignIndex(lagLon, 9), d3 = {}; names.forEach(n => { d3[n] = Jm.vargaSignIndex(P[n].longitude, 3); });
    return { P, names, lag, lagLon, houseSign, houseLord, hOf, d9, d9Lag, d3, dasha: dasha || {} };
}

/** Rule 1 / Rule 2 audit of one planet. */
function audit(C, pl) {
    const p = C.P[pl]; if (!p) return null;
    const rashiLord = SIGN_LORD[p.signIndex], rl = C.P[rashiLord];
    const nk = nakOf(p.longitude), sl = C.P[nk.lord];
    const plus = [], minus = [], items = {};
    const own = dignity(pl, p.signIndex);
    items.self = own;
    if (rl && rashiLord !== pl) { const d = dignity(rashiLord, rl.signIndex); items.rashi = { lord: rashiLord, dignity: d }; (WEAK(d) ? minus : STRONG(d) ? plus : []).push(`Rashi lord ${rashiLord} is ${d}`); }
    if (sl && nk.lord !== pl) { const d = dignity(nk.lord, sl.signIndex), h = C.hOf(nk.lord); items.star = { lord: nk.lord, dignity: d, house: h };
        (WEAK(d) ? minus : STRONG(d) ? plus : []).push(`Star lord ${nk.lord} is ${d}`);
        if (TRIK.includes(h)) minus.push(`Star lord ${nk.lord} sits in the ${ord(h)} house (the planet\'s dasha brings ${ord(h)}-house results, about 50%)`);
        else if (GOOD_HOUSE.includes(h)) plus.push(`Star lord ${nk.lord} sits in the ${ord(h)} house`); }
    const d9d = dignity(pl, C.d9[pl]); items.d9 = { sign: SIGNS[C.d9[pl]], dignity: d9d, fromLagna: ((C.d9[pl] - C.lag + 12) % 12) + 1 };
    if (d9d === 'debilitated') minus.push(`Debilitated in D9 (${SIGNS[C.d9[pl]]})`); else if (d9d === 'exalted' || d9d === 'own') plus.push(`${d9d} in D9 (${SIGNS[C.d9[pl]]})`);
    const d9h = items.d9.fromLagna; if (TRIK.includes(d9h) && !['Rahu', 'Ketu'].includes(pl)) minus.push(`D9 sign ${SIGNS[C.d9[pl]]} is a 6/8/12 sign from the lagna sign`); else if ([1, 2, 5, 9, 11].includes(d9h) || [4, 7, 10].includes(d9h)) plus.push(`D9 sign ${SIGNS[C.d9[pl]]} is a good house (${ord(d9h)}) from the lagna sign`);
    let combust = false; const sun = C.P.Sun; if (COMBUST[pl] && sun && pl !== 'Sun') { let sep = Math.abs(p.longitude - sun.longitude); if (sep > 180) sep = 360 - sep; combust = sep <= COMBUST[pl]; if (combust) minus.push('Combust (within the Sun\'s orb)'); }
    if (p.retro && !combust && !['Rahu', 'Ketu', 'Sun', 'Moon'].includes(pl)) plus.push('Retrograde (cheshta bala, breaks bonds), as the lecture says');
    const net = plus.length - minus.length;
    const verdict = net >= 2 ? 'Rule 2: delivers well in its dasha even if it looks weak outside' : net <= -2 ? 'Rule 1: looks fine outside, but the energy supply is weak: dasha under-delivers' : 'Mixed: results come with effort';
    // remedy (lecture): treat the planet that spoils it from behind, not the dasha lord
    const remedy = [];
    const lagLord = C.houseLord(1);
    if (items.rashi && WEAK(items.rashi.dignity)) remedy.push(`Rashi lord ${items.rashi.lord} is weak: donate ${items.rashi.lord}\'s items and do its upay.`);
    if (items.star && TRIK.includes(items.star.house)) remedy.push(`Star lord ${items.star.lord} is in the ${ord(items.star.house)}: donate ${items.star.lord}\'s items and chant the Vedic mantra of the nakshatra (${nk.name}) the planet sits in.`);
    if (d9d === 'debilitated') remedy.push((FRIEND[lagLord] || []).includes(pl) || pl === lagLord ? `${pl} is debilitated in D9 and is friendly to the lagna: wear its gemstone (after a proper check).` : `${pl} is debilitated in D9 and is not a friend of the lagna: donate its items instead of a stone.`);
    if (TRIK.includes(d9h) && !['Rahu', 'Ketu'].includes(pl)) remedy.push(`${pl} falls in a 6/8/12 sign of D9: wear its Rudraksha.`);
    return { planet: pl, sign: p.sign, house: C.hOf(pl), nak: nk, items, plus, minus, net, verdict, combust, remedy };
}

/** Ledger for one house: bhava + bhavesh + karaka. */
function houseScore(C, h, karakaName) {
    const sign = C.houseSign(h), lord = C.houseLord(h), L = C.P[lord];
    const plus = [], minus = [];
    C.names.filter(n => C.P[n].signIndex === sign).forEach(n => {
        const d = dignity(n, sign);
        if (d === 'debilitated') minus.push(`${n} (debilitated) in the house`); else if (d === 'exalted' || d === 'own') plus.push(`${n} (${d}) in the house`);
        else if (BENEFIC.includes(n) && n !== 'Moon') plus.push(`Benefic ${n} in the house`);
        else if (['Saturn', 'Rahu', 'Ketu', 'Mars', 'Sun'].includes(n)) minus.push(`Malefic ${n} in the house`);
    });
    if (L) {
        const lh = C.hOf(lord), d = dignity(lord, L.signIndex);
        if (TRIK.includes(lh) && lh !== h) minus.push(`Lord ${lord} in the ${ord(lh)} house`); else if (GOOD_HOUSE.includes(lh)) plus.push(`Lord ${lord} in the ${ord(lh)} house`);
        if (d === 'debilitated') minus.push(`Lord ${lord} debilitated`); else if (d === 'exalted' || d === 'own') plus.push(`Lord ${lord} ${d}`);
        if (L.retro && !['Rahu', 'Ketu'].includes(lord)) plus.push(`Lord ${lord} retrograde (cheshta bala)`);
        if (C.P.Sun && COMBUST[lord] && Math.min(Math.abs(L.longitude - C.P.Sun.longitude), 360 - Math.abs(L.longitude - C.P.Sun.longitude)) <= COMBUST[lord]) minus.push(`Lord ${lord} combust`);
        const nk = nakOf(L.longitude); if (TRIK.includes(C.hOf(nk.lord)) && nk.lord !== lord) minus.push(`Lord\'s star lord ${nk.lord} is in the ${ord(C.hOf(nk.lord))} house`);
    }
    // aspects on the house sign (Parashara full aspects)
    const asp = { Mars: [3, 7], Jupiter: [4, 8], Saturn: [2, 9] };
    C.names.forEach(n => { if (C.P[n].signIndex === sign) return; const off = (sign - C.P[n].signIndex + 12) % 12; const list = [6].concat(asp[n] || []); if (!list.includes(off)) return;
        if (['Jupiter', 'Venus'].includes(n)) plus.push(`${n} aspects the house`); else if (['Mars', 'Saturn', 'Rahu', 'Ketu', 'Sun'].includes(n)) minus.push(`${n} aspects the house`); });
    // kartari
    const prev = (sign + 11) % 12, next = (sign + 1) % 12, inSign = s => C.names.filter(n => C.P[n].signIndex === s);
    const pm = inSign(prev).filter(n => MALEFIC.includes(n)), nm = inSign(next).filter(n => MALEFIC.includes(n));
    if (pm.length && nm.length) { const cancel = pm.includes(lord) && lord !== undefined; (cancel ? plus : minus).push(cancel ? `Papakartari cancelled: ${lord} (the house lord) sits behind the house, moving toward its own home` : 'Papakartari (malefics on both sides)'); }
    const pb = inSign(prev).filter(n => ['Jupiter', 'Venus', 'Mercury'].includes(n)), nb = inSign(next).filter(n => ['Jupiter', 'Venus', 'Mercury'].includes(n));
    if (pb.length && nb.length) plus.push('Shubha kartari (benefics on both sides)');
    let kar = null;
    if (karakaName && C.P[karakaName]) { const kd = dignity(karakaName, C.P[karakaName].signIndex), kh = C.hOf(karakaName); kar = { planet: karakaName, dignity: kd, house: kh }; (WEAK(kd) ? minus : STRONG(kd) ? plus : []).push(`Karaka ${karakaName} is ${kd}`); if (TRIK.includes(kh)) minus.push(`Karaka ${karakaName} is in the ${ord(kh)} house`); }
    const net = plus.length - minus.length;
    return { house: h, sign: SIGNS[sign], lord, plus, minus, net, karaka: kar, label: net >= 3 ? 'very good' : net >= 1 ? 'good, with effort' : net === 0 ? 'mixed' : net >= -2 ? 'troubled, remedy advised' : 'serious; rely on the karaka and remedies' };
}

function maraka(C) {
    const hs = [2, 3, 6, 7, 8, 11, 12], count = {};
    hs.forEach(h => { const l = C.houseLord(h); (count[l] = count[l] || []).push(h); });
    const strong = Object.keys(count).filter(l => count[l].length >= 2).map(l => ({ planet: l, houses: count[l] }));
    const single = Object.keys(count).filter(l => count[l].length === 1).map(l => ({ planet: l, houses: count[l] }));
    const moon = C.P.Moon, sanIdx = moon ? (nakOf(moon.longitude).idx + 15) % 27 : null;
    const rows = strong.concat(single.filter(s => ['Sun', 'Moon'].includes(s.planet) && (s.houses[0] === 2 || s.houses[0] === 7))).map(m => {
        const p = C.P[m.planet]; if (!p) return null;
        const nk = nakOf(p.longitude), v = VIDEO_ORGAN[nk.idx];
        return { planet: m.planet, houses: m.houses, sign: p.sign, house: C.hOf(m.planet), nak: nk, organA: ORGAN_TRIVEDI[nk.idx], regionA: REGION_TRIVEDI[nk.idx], organB: v ? v.text : null, regionB: v ? v.region : null,
            inSanghatik: sanIdx !== null && nk.idx === sanIdx, sanghatikLord: sanIdx !== null && VIM[sanIdx % 9] === m.planet };
    }).filter(Boolean);
    // convergence: planets naming the same body region (lower limbs count as one family). School B (lecture list) is tried first, then school A (Book of Nakshatras).
    const fam = r => REGION_LEG[r] || r;
    const tryGroup = key => { const g = {}; rows.forEach(r => { const v = r[key]; if (v) (g[fam(v)] = g[fam(v)] || []).push(r.planet); }); const best = Object.entries(g).sort((a, b) => b[1].length - a[1].length)[0]; return best && best[1].length >= 2 ? { region: best[0], planets: best[1] } : null; };
    let conv = null;
    if (rows.length >= 2) { const b = tryGroup('regionB'), a = tryGroup('regionA'); conv = b ? Object.assign(b, { school: 'Nakshatra Tak list' }) : a ? Object.assign(a, { school: 'Book of Nakshatras' }) : null; }
    return { strong, rows, convergence: conv };
}

function nakshatraLayer(C) {
    const moon = C.P.Moon; if (!moon) return null;
    const j = nakOf(moon.longitude), karma = (j.idx + 9) % 27, sang = (j.idx + 15) % 27, inN = i => C.names.filter(n => nakOf(C.P[n].longitude).idx === i);
    const taraOf = i => TARA[((i - j.idx + 27) % 27) % 9];
    const lords = i => VIM[i % 9];
    return { janma: j, karma: { name: NAK[karma], lord: lords(karma), house: C.hOf(lords(karma)), planets: inN(karma) }, sanghatik: { name: NAK[sang], lord: lords(sang), house: C.hOf(lords(sang)), planets: inN(sang), tara: taraOf(sang) } };
}

function navamsha73(C) {
    const lord = SIGN_LORD[C.d9Lag], ninth = C.names.filter(n => C.d9[n] === C.d9Lag && C.hOf(n) === 9);
    return { d9Lagna: SIGNS[C.d9Lag], lord, lordHouse: C.hOf(lord), lordAudit: audit(C, lord), placed: ninth, double: ninth.includes(lord) };
}

function deeptamsha(C) {
    const out = [], n = C.names.filter(x => DEEPTAMSHA[x]);
    for (let i = 0; i < n.length; i++) for (let k = i + 1; k < n.length; k++) {
        const a = n[i], b = n[k]; if (C.P[a].signIndex !== C.P[b].signIndex) continue;
        const limit = (DEEPTAMSHA[a] + DEEPTAMSHA[b]) / 2, gap = Math.abs(C.P[a].longitude - C.P[b].longitude);
        out.push({ pair: [a, b], gap, limit, full: gap <= limit, house: C.hOf(a) });
    }
    return out;
}

function d3Check(C) {
    const res = [];
    ['md', 'ad'].forEach(k => { const pl = C.dasha[k]; if (!pl || !C.P[pl]) return; const s = C.d3[pl], d = dignity(pl, s), h = ((s - C.lag + 12) % 12) + 1;
        const weak = WEAK(d) || TRIK.includes(h); res.push({ which: k === 'md' ? 'Mahadasha' : 'Antardasha', planet: pl, sign: SIGNS[s], house: h, dignity: d, verdict: weak ? 'weak in D3: effort and drive are low, the person tends to wait on luck' : 'steady in D3: the person works hard in this period' }); });
    return res;
}

function dashaTrikona(C) {
    const md = C.dasha.md; if (!md || !C.P[md]) return null;
    const base = C.P[md].signIndex, at = h => (base + h - 1) % 12, count = h => C.names.filter(n => C.P[n].signIndex === at(h));
    const tri = [5, 9].flatMap(count), trik = [6, 8, 12].flatMap(count), ben = tri.filter(n => BENEFIC.includes(n)).length, mal = trik.length;
    return { planet: md, trikona: tri, trik, verdict: tri.length > trik.length ? 'Lakshmi houses (5 and 9 from the dasha lord) are fuller: wealth and wishes come in this period.' : tri.length < trik.length ? 'Trik houses (6, 8, 12 from the dasha lord) are fuller: stress, debt, disputes or slowdown in this period.' : 'Both sides are equal: mixed period.' };
}

function analyze(planetsIn, asc, dasha) {
    const C = build(planetsIn, asc, dasha); if (!C) return { error: 'Chart data or Jaimini helpers missing.' };
    const audits = {}; SEVEN.concat(['Rahu', 'Ketu']).forEach(n => { audits[n] = audit(C, n); });
    const out = { lagna: SIGNS[C.lag], audits, maraka: maraka(C), nak: nakshatraLayer(C), n73: navamsha73(C), deep: deeptamsha(C), d3: d3Check(C), trikona: dashaTrikona(C), houses: {} };
    const KARAKA = { 1: 'Sun', 2: 'Jupiter', 4: 'Moon', 5: 'Jupiter', 6: 'Mars', 7: 'Venus', 8: 'Saturn', 9: 'Jupiter', 10: 'Saturn', 11: 'Jupiter', 12: 'Saturn' };
    [1, 2, 6, 7, 8, 10, 11, 12].forEach(h => { out.houses[h] = houseScore(C, h, KARAKA[h]); });
    out.C = C;
    // business verdict inputs
    const l10 = C.houseLord(10), karmaLord = out.nak ? out.nak.janma.lord : null;
    out.business = {
        tenth: out.houses[10], tenthLord: l10, tenthLordHouse: C.hOf(l10), karmaLord, karmaLordHouse: karmaLord ? C.hOf(karmaLord) : null,
        karmaMeaning: karmaLord ? HOUSE_RESULT[C.hOf(karmaLord)] : null, karmaLordAudit: karmaLord ? audits[karmaLord] : null, tenthLordAudit: audits[l10],
        jobVsBiz: { biz: [7, 11].reduce((s, h) => s + (out.houses[h] ? out.houses[h].net : 0), 0), job: [6, 10].reduce((s, h) => s + (out.houses[h] ? out.houses[h].net : 0), 0) }
    };
    out.business.bothStrong = !!(out.business.tenthLordAudit && out.business.karmaLordAudit && out.business.tenthLordAudit.net >= 0 && out.business.karmaLordAudit.net >= 0);
    out.business.bothWeak = !!(out.business.tenthLordAudit && out.business.karmaLordAudit && out.business.tenthLordAudit.net < 0 && out.business.karmaLordAudit.net < 0);
    return out;
}

// ---- rendering ----------------------------------------------------------------------------------------------
const box = (title, body, color) => `<div style="margin-top:14px;padding:10px;border:1px solid rgba(255,255,255,.08);border-radius:6px;"><div style="color:${color || 'var(--gold)'};font-size:12px;font-weight:900;letter-spacing:1px;text-transform:uppercase;margin-bottom:8px;">${title}</div>${body}</div>`;
const sub = (t, b) => `<div style="margin-bottom:10px;"><div style="font-size:10px;font-weight:bold;color:var(--cyan);letter-spacing:1px;text-transform:uppercase;margin-bottom:5px;">${t}</div>${b}</div>`;
const line = (l, v) => `<div style="font-size:10.5px;line-height:1.6;margin-bottom:3px;"><span style="color:var(--muted);">${l}</span> ${v}</div>`;
const small = t => `<div style="font-size:9.5px;color:rgba(255,255,255,.45);margin-top:4px;line-height:1.5;">${t}</div>`;
const gold = t => `<b style="color:var(--gold)">${esc(t)}</b>`;
const ledger = h => `<div style="font-size:10px;line-height:1.55;margin:3px 0 8px 10px;">${h.plus.map(x => `<span style="color:#00FF88">+ ${esc(x)}</span>`).join('<br>')}${h.plus.length && h.minus.length ? '<br>' : ''}${h.minus.map(x => `<span style="color:#FF9966">- ${esc(x)}</span>`).join('<br>')}</div>`;
const example = (title, body) => `<details style="margin-top:8px;border:1px dashed rgba(255,255,255,.14);border-radius:5px;padding:6px 8px;"><summary style="cursor:pointer;font-size:10px;color:var(--gold);">Worked example: ${esc(title)}</summary><div style="font-size:10px;line-height:1.65;margin-top:6px;">${body}</div></details>`;

const EX = {
    disease1: ['Cancer lagna: both maraka lords point to the legs',
        'Lords of houses 2,3,6,7,8,11,12 are Sun, Mercury, Jupiter, Saturn, Saturn, Venus, Mercury. Repeated: <b>Mercury (3 and 12)</b> and <b>Saturn (7 and 8)</b> = the strong marakas.<br>Mercury is in Rohini (calves); Saturn (retrograde) is in Mula (both legs). Both name the lower limbs, so the person has recurring pain, nerve pull and cramps in the legs, worst in the dasha or antardasha of Mercury or Saturn.<br>If the chart also has an accident yoga (Mars, Rahu or Saturn linked to the 8th or the lagna lord), the injury in those periods falls on the legs; if not, expect vata pain and swelling without any injury.'],
    disease2: ['Aquarius lagna: knees and calves',
        'Jupiter rules 2 and 11 (strong maraka) and sits in Rohini (calves); the Moon rules the 6th and sits in Ashwini (knees). Result: knee and calf pain, arthritis or wear of the joints; trouble walking in Jupiter and Moon periods.'],
    disease3: ['Sanghatik nakshatra check',
        'Moon in Ashwini (nakshatra 1): the 16th nakshatra is Vishakha. If a maraka lord sits in Vishakha, or Jupiter (lord of Vishakha) is a maraka, it becomes a maha-maraka and shakes body, mind and money. Benefics (Jupiter, Venus) crossing Vishakha ease it; Saturn, Mars or Rahu crossing it bring a sudden crisis in the houses of Jupiter\'s two lordships and the house it sits in.'],
    biz1: ['Karma nakshatra lord in the 12th house',
        'Moon in Rohini: 10th nakshatra is Hasta, lord Moon. If the Moon sits in the 12th, the work is behind the scenes, foreign or institutional (hospital, ashram, export, back office), and money comes only after spending first (marketing, advertising). If the Moon is afflicted there, effort is high and reward low.'],
    biz2: ['73rd Navamsha (Libra lagna)',
        'D9 lagna Aquarius gives Saturn as the lord of the 73rd navamsha. Saturn is also in the D1 9th house and in the D9 lagna: the double booster. For Libra lagna Saturn rules the 4th and 5th (yogakaraka), so iron, machinery, vehicles, construction and mining made the person rich quickly. The rule: do the work of the 73rd-navamsha planet.'],
    biz3: ['Dasha test before starting',
        'Take the running mahadasha lord as the lagna. If more planets stand in its 5th and 9th than in its 6th, 8th and 12th, it is a Lakshmi period: start or expand. If the reverse, it is a period for consolidation; avoid risky launches and fix debts first. Also confirm the D3 (drishkan) strength of the dasha and antardasha lords: weak D3 means little push.']
};

function renderAudit(a) {
    if (!a) return '';
    const col = a.net >= 2 ? '#00FF88' : a.net <= -2 ? '#FF9966' : 'var(--text)';
    return `<div style="font-size:10.5px;line-height:1.6;margin-bottom:6px;"><b style="color:var(--gold)">${a.planet}</b> in ${a.sign} (${ord(a.house)} house, ${a.nak.name} p${a.nak.pada}) <span style="color:${col}">- ${esc(a.verdict)}</span>${a.plus.length ? '<div style="color:#00FF88;margin-left:10px;">' + a.plus.map(x => '+ ' + esc(x)).join('<br>') + '</div>' : ''}${a.minus.length ? '<div style="color:#FF9966;margin-left:10px;">' + a.minus.map(x => '- ' + esc(x)).join('<br>') + '</div>' : ''}${a.remedy.length ? '<div style="color:var(--muted);margin-left:10px;">Upay: ' + a.remedy.map(esc).join(' ') + '</div>' : ''}</div>`;
}

function renderDisease(r) {
    if (!r || r.error) return '';
    let b = '';
    const m = r.maraka;
    b += sub('Step 1 · Strong maraka planets', m.strong.length ? m.strong.map(s => line(`${gold(s.planet)}`, `rules houses ${s.houses.join(' and ')} (repeats among 2, 3, 6, 7, 8, 11, 12)`)).join('') : small('No planet repeats among the lords of 2, 3, 6, 7, 8, 11, 12 in this chart; read the Sun/Moon as single marakas (2nd/7th lords) and the 6th lord for disease.'));
    b += sub('Step 2 · Their nakshatra and the body part', m.rows.map(x => line(gold(x.planet), `in ${x.sign} (${ord(x.house)} house), <b>${x.nak.name}</b> pada ${x.nak.pada} · Book of Nakshatras: ${esc(x.organA)}${x.organB ? ' · Nakshatra Tak: ' + esc(x.organB) : ''}${x.inSanghatik ? ' <span style="color:#FF6666">· sits in the sanghatik nakshatra (maha-maraka)</span>' : ''}${x.sanghatikLord ? ' <span style="color:#FF6666">· lord of the sanghatik nakshatra (maha-maraka)</span>' : ''}`)).join('') || small('No maraka rows to show.'));
    b += sub('Step 3 · Do they point to the same place?', m.convergence ? `<div style="font-size:10.5px;color:#FF9966;">Yes: ${m.convergence.planets.join(' and ')} both point to the <b>${m.convergence.region}</b> region (${m.convergence.school}). Expect long-standing pain, weakness or injury there, strongest in their dasha / antardasha.</div>` : small('No single region repeats: read each maraka\'s organ separately, and give weight to the lord in the strongest dasha.'));
    const a = r.nak;
    if (a) b += sub('Step 4 · Sanghatik (16th) nakshatra', line('Janma nakshatra:', `${gold(a.janma.name)} p${a.janma.pada}`) + line('Sanghatik nakshatra:', `${gold(a.sanghatik.name)}, lord ${a.sanghatik.lord} (${ord(a.sanghatik.house)} house), tara ${a.sanghatik.tara}${a.sanghatik.planets.length ? ', occupied by ' + a.sanghatik.planets.join(', ') : ', empty'}`) + small('A planet in the sanghatik nakshatra brings betrayal or setback in its own significations; its lord in a 6/8/12 house shakes life in that lord\'s dasha. Benefics crossing this nakshatra give relief, malefics give crisis.'));
    b += sub('Step 5 · Health houses (ledger)', [1, 6, 8].map(h => r.houses[h]).map(x => line(`${ord(x.house)} house (${x.sign}, lord ${x.lord}) -> net ${x.net >= 0 ? '+' : ''}${x.net}:`, esc(x.label)) + ledger(x)).join(''));
    b += sub('Step 6 · Which planets are genuinely weak (Rule 1 / 2)', ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'].map(p => r.audits[p]).filter(a => a && a.net <= -2).map(renderAudit).join('') || small('No planet scores -2 or worse.'));
    b += sub('Step 7 · Timing', small('The problem shows in the dasha / antardasha of the strong marakas (and of planets with a weak star lord). If the chart has an accident yoga the injury lands on the organ above; otherwise it appears as vata pain, swelling or nerve trouble without injury.'));
    b += example(EX.disease1[0], EX.disease1[1]) + example(EX.disease2[0], EX.disease2[1]) + example(EX.disease3[0], EX.disease3[1]);
    b += small('Two schools are shown for the organ (Book of Nakshatras and the Nakshatra Tak video list); where they disagree, trust the part of the body both name. This is a tendency, not a diagnosis.');
    return box('Step-by-step disease reading', b, '#FF9966');
}

function renderBusiness(r, ctx) {
    if (!r || r.error) return '';
    const bz = r.business, L = r.C;
    let b = '';
    b += sub('Step 1 · 10th house, its lord and the ledger', line(`10th house (${bz.tenth.sign}, lord ${gold(bz.tenthLord)}) -> net ${bz.tenth.net >= 0 ? '+' : ''}${bz.tenth.net}:`, esc(bz.tenth.label)) + ledger(bz.tenth) + line('10th lord:', `${gold(bz.tenthLord)} sits in the ${ord(bz.tenthLordHouse)} house`));
    b += sub('Step 2 · Karma nakshatra lord (Moon\'s nakshatra lord)', bz.karmaLord ? line(gold(bz.karmaLord), `sits in the ${ord(bz.karmaLordHouse)} house. <b>Direction of work:</b> ${esc(bz.karmaMeaning[0])}. <span style="color:#FF9966">If afflicted: ${esc(bz.karmaMeaning[1])}.</span>`) + (bz.bothStrong ? '<div style="font-size:10.5px;color:#00FF88;">10th lord and karma lord are both well supported: steady success in the right direction.</div>' : bz.bothWeak ? '<div style="font-size:10.5px;color:#FF9966;">10th lord and karma lord are both weak: effort can go in the wrong direction; fix their weak links first.</div>' : '<div style="font-size:10.5px;">One of the two is supported and the other is weak: success depends on strengthening the weaker one.</div>') : '');
    b += sub('Step 3 · Business or job?', line('Business score (7th + 11th):', `${bz.jobVsBiz.biz}`) + line('Service score (6th + 10th):', `${bz.jobVsBiz.job}`) + `<div style="font-size:10.5px;">${bz.jobVsBiz.biz > bz.jobVsBiz.job + 1 ? 'The chart leans to <b style="color:var(--gold)">business</b>.' : bz.jobVsBiz.job > bz.jobVsBiz.biz + 1 ? 'The chart leans to <b style="color:var(--gold)">service / job</b>.' : 'Both are workable; choose by dasha and nakshatra direction.'}</div>` + small('Quick ledger on the houses, not the full business engine above.'));
    const n = r.n73;
    b += sub('Step 4 · 73rd navamsha: the game-changer planet', line('D9 lagna:', `${n.d9Lagna} -> 73rd navamsha lord ${gold(n.lord)} (in the ${ord(n.lordHouse)} house)${n.placed.length ? '; planet(s) in the 73rd: ' + gold(n.placed.join(', ')) : ''}${n.double ? ' <span style="color:#00FF88">(double booster)</span>' : ''}`) + (n.lordAudit ? renderAudit(n.lordAudit) : '') + small('Good and strong: work in this planet\'s field and strengthen it with its stone, rudraksha or mantra. Weak or a maraka: only donate and chant (no stone).'));
    if (global.DEITY_EXT && ctx && ctx.planets && ctx.asc) {
        try { const d = global.DEITY_EXT.dasamshaDeities(ctx.planets, ctx.asc); if (d.karmesha) b += sub('Step 5 · D10 deity of the Karmesha: career path', line(`${d.karmesha.planet} (10th lord):`, `${gold(d.karmesha.deity.name)} (${d.karmesha.deity.dir}): ${esc(d.karmesha.deity.text)}`) + line('Lagna deity:', `${gold(d.lagna.name)}: ${esc(d.lagna.text)}`)); } catch (e) {}
    }
    if (r.trikona) b += sub('Step 6 · Is the running dasha a good time?', line(`Mahadasha ${gold(r.trikona.planet)}:`, `5th/9th from it hold ${r.trikona.trikona.join(', ') || 'no planet'}; 6th/8th/12th hold ${r.trikona.trik.join(', ') || 'no planet'}. ${esc(r.trikona.verdict)}`) + (r.d3.length ? r.d3.map(x => line(`${x.which} ${x.planet} in D3:`, `${x.sign} (${ord(x.house)} from lagna, ${x.dignity}) -> ${esc(x.verdict)}`)).join('') : ''));
    b += sub('Step 7 · Planets whose own energy supply is weak', ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'].map(p => r.audits[p]).filter(a => a && a.net <= -2 && [bz.tenthLord, bz.karmaLord, n.lord].includes(a.planet)).map(renderAudit).join('') || small('The 10th lord, the karma lord and the 73rd lord do not show a serious weakness in the audit.'));
    b += example(EX.biz1[0], EX.biz1[1]) + example(EX.biz2[0], EX.biz2[1]) + example(EX.biz3[0], EX.biz3[1]);
    return box('Step-by-step business and career reading', b, '#FFB347');
}

function renderSteps(r, ctx) {
    if (!r || r.error) return '';
    let b = '';
    b += sub('Step 1 · Lagna', line('Lagna:', `${gold(r.lagna)}; lord ${gold(r.C.houseLord(1))} in the ${ord(r.C.hOf(r.C.houseLord(1)))} house`));
    b += sub('Step 2 · Planet energy audit (Rule 1 / Rule 2)', ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'].map(p => renderAudit(r.audits[p])).join('') + small('Rule: a planet that looks strong outside but has a weak rashi lord, a star lord in 6/8/12 or a debilitated D9 sign under-delivers; a weak-looking planet with a strong chain over-delivers. Treat the planet that spoils it, not the dasha lord.'));
    b += sub('Step 3 · House ledger (+ / -)', Object.keys(r.houses).map(h => r.houses[h]).map(x => line(`${ord(x.house)} house (${x.sign}, lord ${x.lord}) -> net ${x.net >= 0 ? '+' : ''}${x.net}:`, esc(x.label)) + ledger(x)).join(''));
    b += sub('Step 4 · Conjunctions: are they inside their deeptamsha orb?', r.deep.length ? r.deep.map(d => line(`${d.pair.join(' + ')}:`, `gap ${d.gap.toFixed(1)}° vs limit ${d.limit.toFixed(1)}° -> ${d.full ? '<span style="color:#00FF88">full strength (prime time)</span>' : '<span style="color:#FF9966">outside the orb: faint result</span>'}`)).join('') : small('No same-sign conjunctions.'));
    b += sub('Step 5 · Nakshatra layer', r.nak ? line('Janma:', `${gold(r.nak.janma.name)} p${r.nak.janma.pada}`) + line('Karma (10th):', `${gold(r.nak.karma.name)} (lord ${r.nak.karma.lord}, ${ord(r.nak.karma.house)} house)${r.nak.karma.planets.length ? ', planets: ' + r.nak.karma.planets.join(', ') : ''}`) + line('Sanghatik (16th):', `${gold(r.nak.sanghatik.name)} (lord ${r.nak.sanghatik.lord}, ${ord(r.nak.sanghatik.house)} house, tara ${r.nak.sanghatik.tara})`) : '');
    b += sub('Step 6 · 73rd navamsha', line('D9 lagna:', `${r.n73.d9Lagna}; lord of the 73rd: ${gold(r.n73.lord)}${r.n73.placed.length ? '; planet in it: ' + gold(r.n73.placed.join(', ')) : ''}${r.n73.double ? ' (double booster)' : ''}`));
    b += sub('Step 7 · Maraka and body part', r.maraka.rows.map(x => line(gold(x.planet), `${x.nak.name}: ${esc(x.organA)}`)).join('') + (r.maraka.convergence ? `<div style="color:#FF9966;font-size:10.5px;">Convergence: ${r.maraka.convergence.region}</div>` : ''));
    if (r.trikona) b += sub('Step 8 · Dasha: lakshmi houses vs trik houses', line(`Mahadasha ${gold(r.trikona.planet)}:`, esc(r.trikona.verdict)));
    if (r.d3.length) b += sub('Step 9 · D3 effort test', r.d3.map(x => line(`${x.which} ${x.planet}:`, `${x.sign} -> ${esc(x.verdict)}`)).join(''));
    b += sub('Step 10 · Remedy', ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'].map(p => r.audits[p]).filter(a => a && a.remedy.length).map(a => line(gold(a.planet), esc(a.remedy.join(' ')))).join('') || small('No planet needs a remedy by these checks.'));
    b += example(EX.disease1[0], EX.disease1[1]) + example(EX.biz2[0], EX.biz2[1]);
    return box('Step-by-step prediction method (12-step workflow, live on your chart)', b, '#9B6FFF');
}

function run(kind, ctx) {
    try {
        const r = analyze(ctx.planets, ctx.asc, ctx.dasha); if (r.error) return '';
        return kind === 'disease' ? renderDisease(r) : kind === 'business' ? renderBusiness(r, ctx) : renderSteps(r, ctx);
    } catch (e) { console.error('Step-by-step ext failed', e); return ''; }
}

global.STEP_BY_STEP_EXT = { audit: (p, a, pl, d) => { const C = build(p, a, d); return C ? audit(C, pl) : null; }, analyze, renderDisease, renderBusiness, renderSteps,
    renderForDiseasePanel: ctx => run('disease', ctx), renderForBusinessPanel: ctx => run('business', ctx), renderForStepsPanel: ctx => run('steps', ctx) };
})(typeof window !== 'undefined' ? window : globalThis);
