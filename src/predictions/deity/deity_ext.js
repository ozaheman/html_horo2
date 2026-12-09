// =====================================================================
//  Deity extension  ->  window.DEITY_EXT
//  Sources (supplied PDFs): "Deities" (planet-deity tables, Ishta Devta by Karakamsa, Jyotirlinga by tithi),
//  "Deities of the Dasamsa Chart" (SueAnn McKean: D10 amsha deities, Karmesha, career function of each deity).
//  Provides:
//    1. ishtaDevta(planets)        AK -> Karakamsa (AK's D9 sign) -> planets in the 12th from it (else the lord of that sign)
//    2. dasamshaDeities(planets, asc)  deity of the D10 amsha for Lagna, every graha and the Karmesha (10th lord)
//    3. jyotirlinga(planets)       Jyotirlinga of the tithi sign (purpose of creation) and of the Sun sign
//  Needs JEMINI_PREDICTION (normalizePlanets, vargaSignIndex).
// =====================================================================
(function (global) {
'use strict';
const SIGNS = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const SIGN_LORD = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const SEVEN = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ord = n => n + (['th','st','nd','rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : (n % 10 < 4 ? n % 10 : 0)]);

// ---- 1. Planet -> deity tables ------------------------------------------------------------------
const DEITY_GENERAL = {          // PVR Narasimha Rao textbook table (Ishta Devta list)
    Sun: 'Shiva, Rama', Moon: 'Gauri, Lalita, Saraswati, Krishna', Mars: 'Hanuman, Rudra, Kartikeya (Skanda), Narasimha',
    Mercury: 'Vishnu, Narayana, Buddha', Jupiter: 'Hayagreeva, Vishnu, Parameshwara, Dattatreya, any guru',
    Venus: 'Lakshmi, Parvati', Saturn: 'Vishnu, Brahma', Rahu: 'Durga, Narasimha', Ketu: 'Ganesha'
};
const DEITY_JAIMINI = {          // Jaimini Upadesha Sutra 1.2.72-79
    Sun: 'Shiva', Moon: 'Gauri', Venus: 'Lakshmi', Mars: 'Skanda (Kartikeya)', Mercury: 'Vishnu', Saturn: 'Vishnu',
    Jupiter: 'Samba Shiva', Rahu: 'Durga / a tamasic form', Ketu: 'Ganesha'
};
const DEITY_AVATAR = {           // BPHS ch.2 verses 5-7 (Vishnu avatar of each graha)
    Sun: 'Rama', Moon: 'Krishna', Mars: 'Narasimha', Mercury: 'Buddha', Jupiter: 'Vamana',
    Venus: 'Parashurama', Saturn: 'Kurma', Rahu: 'Varaha', Ketu: 'Matsya'
};
const DEITY_NAVADURGA = {        // Sri Shakti / Nila Shakti (Mahavidya)
    Sun: 'Shailaputri / Matangi', Moon: 'Mahagauri / Bhuvaneshvari', Mars: 'Skandamata / Bagalamukhi',
    Mercury: 'Katyayani / Tripura Sundari', Jupiter: 'Brahmacharini / Tara', Venus: 'Kushmanda / Kamala',
    Saturn: 'Kalaratri / Kali', Rahu: 'Chandraghanta / Chinnamasta', Ketu: 'Siddhidatri / Dhumavati'
};
// Jaimini sutra: planet(s) in Karakamsa -> deity prayed to (BPHS ch.33 gives the same pairing for the 12th from Karakamsa)
const KARAKAMSA_COMBO = [
    { need: ['Sun', 'Ketu'], deity: 'Shiva' },
    { need: ['Moon', 'Ketu'], deity: 'Gauri' },
    { need: ['Venus', 'Ketu'], deity: 'Lakshmi' },
    { need: ['Mars', 'Ketu'], deity: 'Subrahmanya (Skanda)' },
    { need: ['Venus', 'Saturn'], deity: 'negative / tamasic deities (cruel sign makes this a devotee of evil spirits)' }
];
const KARAKAMSA_SINGLE = {
    Sun: 'Shiva', Moon: 'Gauri', Venus: 'Lakshmi', Mars: 'Skanda', Mercury: 'Vishnu', Saturn: 'Vishnu (or negative deities if Saturn is in a cruel sign)',
    Jupiter: 'Sambasiva (Shiva with Parvati)', Rahu: 'Durga or an aggressive / tamasic form', Ketu: 'Ganesha (and Skanda)'
};

// ---- 2. D10 (Dasamsa) amsha deities ----------------------------------------------------------------
// Odd signs: Indra, Agni, Yama, Nirriti, Varuna, Vayu, Kubera, Isana, Brahma, Ananta. Even signs: the same list reversed.
const D10_DEITIES = ['Indra','Agni','Yama','Nirriti','Varuna','Vayu','Kubera','Isana','Brahma','Ananta'];
const D10_FUNCTION = {
    Indra:   { dir: 'East', text: 'Top dog, leader, CEO / boss, power position, politics.' },
    Agni:    { dir: 'South-East', text: 'Transformation and change, inspires, high creative energy, artistic, passionate, energetic leader.' },
    Yama:    { dir: 'South', text: 'Quality control, high standards, discriminates and judges, keeper of morals, tester, judge.' },
    Nirriti: { dir: 'South-West', text: 'Doctor / healer, problem solver, cleaner; clears debris and unnecessary things; breaks things.' },
    Varuna:  { dir: 'West', text: 'Calms things down, sees all, handles stress and crisis, manager, diplomat, psychologist.' },
    Vayu:    { dir: 'North-West', text: 'Highly interactive, many skills, on the go, networker, multitasking, wants freedom.' },
    Kubera:  { dir: 'North', text: 'Wealth oriented: record keeping, accounting, accumulating, collecting, storing.' },
    Isana:   { dir: 'North-East', text: 'Priest, mentor, spiritual guide, adviser, counsellor, life coach, therapist, teacher.' },
    Brahma:  { dir: 'Zenith', text: 'Creator, innovator, genius; builds structures with hierarchy.' },
    Ananta:  { dir: 'Nadir', text: 'Supporter behind the scenes: secretary, homemaker, nurse.' }
};
/** Dasamsa deity of a D1 longitude. Slides use the D1 degree inside the sign (verified on 8 of the 11 charts shown). */
function dasamshaDeity(longitude) {
    const lon = ((longitude % 360) + 360) % 360, s = Math.floor(lon / 30), d = lon - s * 30;
    const part = Math.min(Math.floor(d / 3), 9), odd = s % 2 === 0;   // Aries (0) is an odd sign
    const name = D10_DEITIES[odd ? part : 9 - part];
    return Object.assign({ name, part: part + 1 }, D10_FUNCTION[name]);
}

// ---- 3. Tithi sign -> Jyotirlinga -----------------------------------------------------------------
const JYOTIRLINGA = ['Rameshwar','Somanath','Nageshwar','Omkareshwar','Dhushneshwar (Grishneshwar)','Mallikarjuna','Mahakaleshwar (Mahakala)','Vaidyanath','Vishwanath','Bhimashankar','Kedarnath','Triambakeshwar'];
const LINGA_MEANING = [
    'Rama, perfect dharma; the Sun is exalted in Aries: power, leadership, righteousness.',
    'Moon exalted: abundance, rasa, ojas, immunity.',
    'Lord of snakes; Rahu exalted here per Jaimini: reaching the masses, communication.',
    'Omkar; Jupiter exalted: guru blessings, highest use of intelligence (dhi shakti).',
    'Forgiver of earlier sins; the tapasvi in remote places.',
    'The greatest bhakta; Mercury exalted.',
    'Shiva as great Time; Saturn exalted; Jyotishis worship here for knowledge of time. Watch is the yantra of Mahakala.',
    'Shiva as divine physician; Scorpio is the 8th sign: holistic healing.',
    'Lord of all gods; Ketu exalted per Jaimini: liberation (Kashi).',
    'Shiva as the great warrior; Mars exalted in Capricorn.',
    'High Himalayas; Aquarius (Saturn and Rahu): ingenuity.',
    'Three-eyed Lord; Venus exalted in Pisces; Mrityunjaya mantra; the 7th house is the house of rebirth.'
];

// ---- helpers -----------------------------------------------------------------------------------------
function J() { return global.JEMINI_PREDICTION; }
function d9Sign(p) { return J().vargaSignIndex(p.longitude, 9); }
function planetsIn(P, pred) { return Object.keys(P).filter(pred); }

function atmakaraka(P) {
    const pool = SEVEN.filter(n => P[n]);
    if (!pool.length) return null;
    // BPHS: highest degree inside the sign (arc-second precision); Rahu only enters via the 8-karaka scheme (not used here)
    return pool.slice().sort((a, b) => (P[b].degree - P[a].degree) || (SEVEN.indexOf(a) - SEVEN.indexOf(b)))[0];
}

/** Ishta Devta by the Jaimini method. */
function ishtaDevta(planetsIn_) {
    const P = J().normalizePlanets(planetsIn_), ak = atmakaraka(P);
    if (!ak) return { error: 'Atmakaraka could not be found (planet data missing).' };
    const d9 = {}; Object.keys(P).forEach(n => { d9[n] = d9Sign(P[n]); });
    const km = d9[ak];                                  // Karakamsa
    const twelfth = (km + 11) % 12, sixth = (km + 5) % 12;
    const occ12 = planetsIn(P, n => d9[n] === twelfth && n !== ak);
    const occ6 = planetsIn(P, n => d9[n] === sixth && n !== ak);
    const inKm = planetsIn(P, n => d9[n] === km && n !== ak);
    const out = { ak, karakamsa: SIGNS[km], twelfthSign: SIGNS[twelfth], planetsIn12: occ12, planetsIn6: occ6, planetsInKarakamsa: inKm, method: [] };
    out.method.push(`Step 1: Atmakaraka = ${ak} (${P[ak].degree.toFixed(2)}° in ${P[ak].sign}, the highest degree).`);
    out.method.push(`Step 2: ${ak}'s Navamsa sign = Karakamsa = ${SIGNS[km]}.`);
    let sources;
    if (occ12.length) {
        sources = occ12;
        out.method.push(`Step 3: the 12th from Karakamsa is ${SIGNS[twelfth]} and holds ${occ12.join(', ')} -> the deity is read from these planets.`);
    } else {
        const lord = SIGN_LORD[twelfth]; sources = [lord];
        out.method.push(`Step 3: the 12th from Karakamsa is ${SIGNS[twelfth]} and is empty -> read its lord, ${lord}.`);
    }
    out.sources = sources;
    out.deities = sources.map(pl => ({ planet: pl, general: DEITY_GENERAL[pl], jaimini: DEITY_JAIMINI[pl], avatar: DEITY_AVATAR[pl] }));
    // BPHS ch.33 pairings for the 12th (and the 6th) from Karakamsa
    out.combos = [];
    KARAKAMSA_COMBO.forEach(c => { if (c.need.every(n => occ12.includes(n))) out.combos.push(`${c.need.join(' + ')} in the 12th from Karakamsa: ${c.deity}.`); });
    if (occ12.length === 1 && occ12[0] === 'Ketu') out.combos.push('Ketu alone in the 12th from Karakamsa: Ganesha or Subrahmanya.');
    if (occ12.includes('Rahu')) out.combos.push('Rahu in the 12th from Karakamsa: Durga or an aggressive / negative deity.');
    if (occ12.includes('Saturn')) out.combos.push('Saturn in the 12th from Karakamsa: negative deities.');
    // Jaimini sutra on planets IN Karakamsa (spiritual disposition)
    out.karakamsaDeities = inKm.map(pl => ({ planet: pl, deity: KARAKAMSA_SINGLE[pl] }));
    ['Sun+Ketu', 'Moon+Ketu', 'Venus+Ketu', 'Mars+Ketu'].forEach(k => { const [a, b] = k.split('+'); if (inKm.includes(a) && inKm.includes(b)) out.karakamsaDeities.push({ planet: k, deity: KARAKAMSA_COMBO.find(c => c.need.join('+') === k).deity }); });
    out.notes = ['Some authors read the 12th from Karakamsa, others read Karakamsa itself (shown above as a second view); both are given.',
        'The same rules apply to the 6th from Karakamsa in Navamsa (BPHS): ' + (occ6.length ? occ6.join(', ') + ' there.' : 'empty.'),
        'Worship the Ishta daily, selflessly (no asking); the 12-letter (dwadashakshari) mantra of the form is used for moksha.'];
    return out;
}

/** D10 deities for the Lagna, each graha, and the Karmesha. */
function dasamshaDeities(planetsIn_, asc) {
    const P = J().normalizePlanets(planetsIn_);
    const lag = ((asc.sn % 12) + 12) % 12, lagLon = lag * 30 + (parseFloat(asc.deg) || 0);
    const out = { lagna: Object.assign({ lon: lagLon, sign: SIGNS[lag] }, dasamshaDeity(lagLon)), grahas: {}, byDeity: {} };
    Object.keys(P).forEach(n => { const d = dasamshaDeity(P[n].longitude); out.grahas[n] = d; (out.byDeity[d.name] = out.byDeity[d.name] || []).push(n); });
    const tenthSign = (lag + 9) % 12, karmesha = SIGN_LORD[tenthSign];
    out.karmesha = P[karmesha] ? { planet: karmesha, tenthSign: SIGNS[tenthSign], deity: out.grahas[karmesha], d10Sign: SIGNS[J().vargaSignIndex(P[karmesha].longitude, 10)], d1House: ((P[karmesha].signIndex - lag + 12) % 12) + 1 } : null;
    out.karakas = ['Sun', 'Saturn'].filter(n => P[n]).map(n => ({ planet: n, deity: out.grahas[n] }));
    const lagDeity = out.lagna.name;
    out.sameAsLagna = Object.keys(out.grahas).filter(n => out.grahas[n].name === lagDeity);
    return out;
}

function jyotirlinga(planetsIn_) {
    const P = J().normalizePlanets(planetsIn_);
    if (!P.Sun || !P.Moon) return null;
    const elong = (((P.Moon.longitude - P.Sun.longitude) % 360) + 360) % 360;
    const tithi = Math.floor(elong / 12) + 1, pct = (elong % 12) / 12 * 100, signIdx = Math.min(Math.floor(pct / (100 / 12)), 11);
    const sunSign = P.Sun.signIndex;
    return { tithi, paksha: tithi <= 15 ? 'Shukla' : 'Krishna', pct, tithiSign: SIGNS[signIdx], tithiLinga: JYOTIRLINGA[signIdx], tithiMeaning: LINGA_MEANING[signIdx],
        sunSign: SIGNS[sunSign], sunLinga: JYOTIRLINGA[sunSign], sunMeaning: LINGA_MEANING[sunSign], same: signIdx === sunSign,
        tithiHouse: null };
}

function analyze(planetsIn_, asc) {
    if (!J() || !planetsIn_ || !asc) return { error: 'Chart data or Jaimini helpers missing.' };
    const res = { ishta: ishtaDevta(planetsIn_), d10: dasamshaDeities(planetsIn_, asc), linga: jyotirlinga(planetsIn_) };
    try { const P = J().normalizePlanets(planetsIn_), lag = ((asc.sn % 12) + 12) % 12;
        if (res.linga) res.linga.tithiHouse = ((SIGNS.indexOf(res.linga.tithiSign) - lag + 12) % 12) + 1; } catch (e) {}
    return res;
}

// ---- rendering -------------------------------------------------------------------------------------------
const sec = (t, b, c) => `<div style="margin-bottom:12px;"><div style="font-size:10px;font-weight:bold;color:${c || '#FFB347'};letter-spacing:1px;text-transform:uppercase;margin-bottom:6px;">${t}</div>${b}</div>`;
const line = (l, v) => `<div style="font-size:10.5px;line-height:1.6;margin-bottom:3px;"><span style="color:var(--muted);">${l}</span> ${v}</div>`;
const small = t => `<div style="font-size:9.5px;color:rgba(255,255,255,.45);margin-top:4px;line-height:1.5;">${t}</div>`;

function renderIshta(r) {
    if (!r || r.error) return '';
    let b = r.method.map(m => `<div style="font-size:10.5px;line-height:1.6;margin-bottom:2px;">${esc(m)}</div>`).join('');
    r.deities.forEach(d => { b += line(`<b style="color:var(--gold)">${d.planet}</b> ->`, `${esc(d.general)}. <span style="color:var(--muted)">Jaimini: ${esc(d.jaimini)} · Avatar: ${esc(d.avatar)}</span>`); });
    r.combos.forEach(c => { b += `<div style="font-size:10.5px;color:#00FF88;">★ ${esc(c)}</div>`; });
    if (r.karakamsaDeities.length) b += line('Planets in Karakamsa (Jaimini sutra):', r.karakamsaDeities.map(k => `${esc(k.planet)}: ${esc(k.deity)}`).join('; '));
    b += small(r.notes.map(esc).join('<br>'));
    return sec('Ishta Devta (Karakamsa method)', b, '#FF88AA');
}
function renderD10(r) {
    if (!r) return '';
    const l = r.lagna;
    let b = line('D10 Lagna amsha:', `<b style="color:var(--gold)">${l.name}</b> (${ord(l.part)} amsha of ${l.sign}, ${l.dir}): ${esc(l.text)}`);
    if (r.karmesha) { const k = r.karmesha; b += line(`Karmesha (10th lord, ${k.planet}):`, `<b style="color:var(--gold)">${k.deity.name}</b>-amsha (${k.deity.dir}) -> career path: ${esc(k.deity.text)} <span style="color:var(--muted)">(D10 sign ${k.d10Sign}; ${ord(k.d1House)} house in D1)</span>`); }
    r.karakas.forEach(k => { b += line(`${k.planet} (karaka of ${k.planet === 'Sun' ? 'authority' : 'work'}):`, `${k.deity.name}-amsha: ${esc(k.deity.text)}`); });
    b += `<details style="margin-top:6px;"><summary style="cursor:pointer;font-size:10px;color:var(--gold);">All grahas by amsha deity</summary><div style="font-size:10px;margin-top:5px;">${Object.keys(r.byDeity).map(d => `<b>${d}</b>: ${r.byDeity[d].join(', ')}`).join(' · ')}</div></details>`;
    if (r.sameAsLagna.length) b += small(`Grahas sharing the Lagna deity (${l.name}): ${r.sameAsLagna.join(', ')} -> a strong, focused life direction.`);
    b += small('Slide method: the deity is that of the planet\'s D1 degree (3° amsha; odd signs forward from Indra, even signs reversed from Ananta). The amsha deity of the Lagna and of grahas in it shows life direction; the Karmesha\'s deity shows career path. Also check the Sun and Saturn.');
    return sec('D10 Deities: career direction (Dasamsa)', b, '#FFB347');
}
function renderLinga(r) {
    if (!r) return '';
    let b = line(`Tithi ${r.tithi} (${r.paksha}), ${r.pct.toFixed(1)}% elapsed -> sign:`, `<b style="color:var(--gold)">${r.tithiSign}</b> -> ${esc(r.tithiLinga)}`);
    b += small(esc(r.tithiMeaning) + (r.tithiHouse ? ` Tithi sign falls in your ${ord(r.tithiHouse)} house: look at the planets, aspects and yogas on it for the purpose of incarnation.` : ''));
    b += line('Jyotirlinga of the Sun sign:', `<b style="color:var(--gold)">${r.sunSign}</b> -> ${esc(r.sunLinga)} (also the health lingam: Sun is the karaka of the 1st)`);
    if (r.same) b += small('Tithi sign and Sun sign are the same: a very powerful focus in this life.');
    b += small('Not a life-purpose shortcut: the whole chart is the reason for incarnation. External worship can be done on Mondays; mantra: Aum Namah Shivaya Namo &lt;lingam name&gt;aya.');
    return sec('Jyotirlinga (tithi and Sun sign)', b, '#44AAFF');
}
function renderDeityTables() {
    const rows = SEVEN.concat(['Rahu', 'Ketu']).map(p => `<tr><td style="padding:2px 6px;color:var(--cyan)">${p}</td><td style="padding:2px 6px;">${esc(DEITY_GENERAL[p])}</td><td style="padding:2px 6px;color:var(--muted)">${esc(DEITY_JAIMINI[p])}</td><td style="padding:2px 6px;color:var(--muted)">${esc(DEITY_AVATAR[p])}</td><td style="padding:2px 6px;color:var(--muted)">${esc(DEITY_NAVADURGA[p])}</td></tr>`).join('');
    return `<details style="margin-top:6px;"><summary style="cursor:pointer;font-size:10px;color:var(--gold);">Planet - deity reference table</summary><table style="font-size:9.5px;margin-top:6px;border-collapse:collapse;width:100%;"><tr style="color:var(--muted);text-align:left;"><th style="padding:2px 6px;">Graha</th><th style="padding:2px 6px;">General</th><th style="padding:2px 6px;">Jaimini</th><th style="padding:2px 6px;">Vishnu avatar</th><th style="padding:2px 6px;">Navadurga / Mahavidya</th></tr>${rows}</table></details>`;
}
function render(r, opts) {
    if (!r || r.error) return '';
    opts = opts || {};
    let h = '';
    if (opts.only !== 'd10') h += renderIshta(r.ishta);
    if (opts.only !== 'ishta') h += renderD10(r.d10);
    if (!opts.only) h += renderLinga(r.linga) + renderDeityTables();
    const title = opts.title || 'Deities (Ishta Devta, D10 deities, Jyotirlinga)';
    return `<div style="margin-top:14px;padding:10px;border:1px solid rgba(255,255,255,.08);border-radius:6px;"><div style="color:#FFB347;font-size:12px;font-weight:900;letter-spacing:1px;text-transform:uppercase;margin-bottom:8px;">${title}</div>${h}</div>`;
}
function renderForPanel(ctx) { try { return render(analyze(ctx.planets, ctx.asc), ctx); } catch (e) { console.error('Deity ext failed', e); return ''; } }

global.DEITY_EXT = { DEITY_GENERAL, DEITY_JAIMINI, DEITY_AVATAR, DEITY_NAVADURGA, D10_DEITIES, D10_FUNCTION, JYOTIRLINGA, dasamshaDeity, ishtaDevta, dasamshaDeities, jyotirlinga, analyze, render, renderForPanel };
})(typeof window !== 'undefined' ? window : globalThis);
