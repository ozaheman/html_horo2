// =====================================================================
//  Marriage rules extension  ->  window.MARRIAGE_RULES_EXT
//  Source: Shri Astrology World (Acharya Shrikant Sharma) "Kaisa hoga aapka jeevan saathi ..."
//  (transcript supplied by the user). Adds what marriage.js does not yet cover:
//    1. Spouse temperament by the planet in the 7th house
//    2. Who brings the proposal (mediator): from the 7th sign counted from Venus
//    3. How far the marriage will be: modality of that same sign
//    4. Spouse looks/colour: read the D9 7th house
//    5. First to fourth marriage from D9 houses 7, 9, 11 and 1
//  Needs JEMINI_PREDICTION (normalizePlanets, vargaSignIndex) from jemini_prediction.js.
// =====================================================================
(function (global) {
'use strict';
const SIGNS = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const SIGN_LORD = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ord = n => n + (['th','st','nd','rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : (n % 10 < 4 ? n % 10 : 0)]);

const SPOUSE_BY_7TH = {
    Moon: 'Fickle, cheerful, fond of travel; does not stay in one place.',
    Mercury: 'Witty, fond of jokes and fun, intelligent.',
    Venus: 'Very good-looking, loves beauty, artistic (judge the nature too, not only the face).',
    Jupiter: 'Fair complexion, gentle, religious, high character.',
    Mars: 'Aggressive, quick to anger, quarrelsome, forceful in speech.',
    Rahu: 'Suspicious by nature; constant doubt about the partner; can break the marriage.',
    Saturn: 'Slow and sluggish, tall; marriage is delayed; spouse is older (3-4 years or more).',
    Ketu: 'Detached; spouse is religious and gentle, but there is little interest in married life; separation is possible.'
};
const MEDIATOR = {
    Mars: 'Brother, cousin or another blood relative.',
    Sun: 'Father, paternal uncles (tau/chacha) or a father-like person.',
    Rahu: 'People from the maternal grandparents\' side (nana).',
    Ketu: 'An old relative from the father\'s side.',
    Saturn: 'An elderly relative: grandfather or a father\'s brother-in-law.',
    Venus: 'A woman: aunt (bua/mausi), maternal grandmother or another lady.'
};
const DISTANCE = [
    { mode: 'Movable (1, 4, 7, 10)', text: 'Far away: 100-150 km or more.' },
    { mode: 'Fixed (2, 5, 8, 11)', text: 'Same city or colony: roughly 5-15 km (within about 30 km).' },
    { mode: 'Dual (3, 6, 9, 12)', text: 'Medium distance: 30-50 km.' }
];
const MARRIAGE_HOUSES = [{ n: 1, house: 7 }, { n: 2, house: 9 }, { n: 3, house: 11 }, { n: 4, house: 1 }];

function analyze(planetsIn, asc) {
    const J = global.JEMINI_PREDICTION;
    if (!J || !planetsIn || !asc) return { error: 'Chart data or Jaimini helpers missing.' };
    const P = J.normalizePlanets(planetsIn), names = Object.keys(P);
    const lag = ((asc.sn % 12) + 12) % 12, ascSid = lag * 30 + (parseFloat(asc.deg) || 0);
    const at = si => names.filter(n => P[n].signIndex === si);
    const out = { lagna: SIGNS[lag] };
    // 1. 7th house
    const s7 = (lag + 6) % 12, occ7 = at(s7);
    out.seventh = { sign: SIGNS[s7], lord: SIGN_LORD[s7], occupants: occ7.map(n => ({ planet: n, text: SPOUSE_BY_7TH[n] || 'Not covered in the source (the Sun in the 7th is not described).' })) };
    // 2-3. mediator and distance from Venus
    if (P.Venus) {
        const vs = P.Venus.signIndex, sg = (vs + 6) % 12, occ = at(sg), lord = SIGN_LORD[sg];
        let med = [], how;
        if (occ.length) { med = occ.map(n => ({ planet: n, who: MEDIATOR[n] || 'Not covered in the source.' })); how = `Planet(s) in ${SIGNS[sg]}: ${occ.join(', ')}.`; }
        else {
            const l2sign = P[lord] ? P[lord].signIndex : null, l2 = l2sign === null ? null : SIGN_LORD[l2sign];
            how = `${SIGNS[sg]} is empty; its lord ${lord}` + (l2sign === null ? ' is not in the chart.' : ` sits in ${SIGNS[l2sign]}, ruled by ${l2}.`);
            const m = l2 || lord;
            med = [{ planet: m, who: MEDIATOR[m] || 'Not covered in the source.' }];
        }
        const mode = DISTANCE[[0, 1, 2][sg % 3]];
        out.mediator = { venusSign: SIGNS[vs], sevenFromVenus: SIGNS[sg], how, mediators: med, distance: mode,
            note: 'The empty-sign step (lord, then the lord of the sign where that lord sits) follows the worked example in the lecture (Venus in Libra: Aries empty, Mars in Leo, Sun rules Leo).' };
    }
    // 4-5. D9
    const d9 = {}; names.forEach(n => { d9[n] = J.vargaSignIndex(P[n].longitude, 9); });
    const d9lag = J.vargaSignIndex(ascSid, 9);
    const inD9 = si => names.filter(n => d9[n] === si);
    out.d9 = { lagna: SIGNS[d9lag], seventh: { sign: SIGNS[(d9lag + 6) % 12], occupants: inD9((d9lag + 6) % 12) } };
    out.marriages = MARRIAGE_HOUSES.map(m => { const si = (d9lag + m.house - 1) % 12; return { n: m.n, house: m.house, sign: SIGNS[si], lord: SIGN_LORD[si], occupants: inD9(si) }; });
    return out;
}

function render(r) {
    if (!r || r.error) return '';
    const sec = (t, b) => `<div style="margin-bottom:12px;"><div style="font-size:10px;font-weight:bold;color:var(--rose,#ff88aa);letter-spacing:1px;text-transform:uppercase;margin-bottom:6px;">${t}</div>${b}</div>`;
    const line = (l, v) => `<div style="font-size:10.5px;line-height:1.6;margin-bottom:3px;"><span style="color:var(--muted);">${l}</span> ${v}</div>`;
    let h = '';
    h += sec('Spouse temperament: 7th house', line('7th house:', `${r.seventh.sign} (lord ${r.seventh.lord})`) +
        (r.seventh.occupants.length ? r.seventh.occupants.map(o => line(`<b style="color:var(--gold)">${o.planet}</b>`, esc(o.text))).join('') : '<div style="font-size:10px;color:var(--muted);">No planet in the 7th: judge from the 7th lord (see the 7th-house section above).</div>'));
    if (r.mediator) {
        const m = r.mediator;
        h += sec('Who brings the proposal and how far', line('Venus in', m.venusSign) + line('7th sign from Venus:', `${m.sevenFromVenus}. ${esc(m.how)}`) +
            m.mediators.map(x => line(`<b style="color:var(--gold)">${x.planet}</b> →`, esc(x.who))).join('') +
            line('Distance:', `${esc(m.distance.mode)}: ${esc(m.distance.text)}`) +
            `<div style="font-size:9.5px;color:rgba(255,255,255,.45);margin-top:4px;">${esc(m.note)}</div>`);
    }
    h += sec('Spouse looks and colour: D9 7th house', line('D9 lagna:', r.d9.lagna) + line('D9 7th:', `${r.d9.seventh.sign}${r.d9.seventh.occupants.length ? ' with ' + r.d9.seventh.occupants.join(', ') : ' (no planet)'}`) +
        '<div style="font-size:9.5px;color:rgba(255,255,255,.45);">Read the 7th-house planet table above for colour (for example Jupiter: fair), but take the final look from the D9 7th house.</div>');
    h += sec('First to fourth marriage: D9 houses 7, 9, 11 and 1', r.marriages.map(m => line(`${ord(m.n)} marriage → D9 ${ord(m.house)}:`, `${m.sign} (lord ${m.lord})${m.occupants.length ? ', ' + m.occupants.join(', ') : ', empty'}`)).join('') +
        '<div style="font-size:9.5px;color:rgba(255,255,255,.45);">The source gives only the houses (each is 3 houses ahead of the previous). Strength and affliction of each house decide whether that marriage happens; compare with the KP event-promise rows below.</div>');
    return `<div style="margin-top:14px;padding:10px;border:1px solid rgba(255,255,255,.08);border-radius:6px;"><div style="color:var(--rose,#ff88aa);font-size:12px;font-weight:900;letter-spacing:1px;text-transform:uppercase;margin-bottom:8px;">Marriage rules (Shri Astrology World)</div>${h}</div>`;
}
function renderForPanel(ctx) { try { return render(analyze(ctx.planets, ctx.asc)); } catch (e) { console.error('Marriage rules ext failed', e); return ''; } }

global.MARRIAGE_RULES_EXT = { SPOUSE_BY_7TH, MEDIATOR, DISTANCE, analyze, render, renderForPanel };
})(typeof window !== 'undefined' ? window : globalThis);
