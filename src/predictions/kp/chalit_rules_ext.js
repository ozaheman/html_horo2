// =====================================================================
//  Bhava Chalit reading rules  ->  window.CHALIT_RULES_EXT
//  Source: Nakshatra Tak (Aditya Dwivedi) "Chalit kundali ke 10 sutra" (transcript supplied by the user).
//  Uses the same equal-house Bhava Chalit as the app (house N spans ascendant degree -15 .. +15 plus (N-1)*30).
//  Rashi chart = the structure of the stage; Chalit = the stage on which the planet actually acts.
//  Rules implemented (numbers follow the lecture):
//   1 area of activity   2 benefic into kendra/trikona   3 planet into 6/8/12   4+5 yoga/dosha stability
//   6 dasha result       7 Lagna lord into 6/8/12        8 bhava sandhi          9 transit on Chalit houses
//   10 combine both charts (Manglik full/partial, past-life dosha)
// =====================================================================
(function (global) {
'use strict';
const SIGN_LORD = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const PLANETS = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const BENEFIC = ['Jupiter','Venus','Mercury','Moon'];
const GOOD = [1,4,5,7,9,10], TRIK = [6,8,12], MANGLIK = [1,2,4,7,8,12];
const AREA = { 1:'self and body', 2:'money and family', 3:'effort, siblings, communication', 4:'home, mother, peace', 5:'children, intelligence, education', 6:'debts, disease, service, enemies',
  7:'marriage and partners', 8:'sudden events, obstacles, hidden matters', 9:'fortune, religion, teaching, father', 10:'career and status', 11:'gains and networks', 12:'expenses, losses, foreign lands, isolation' };
const norm = x => ((x % 360) + 360) % 360;
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ord = n => n + (['th','st','nd','rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : (n % 10 < 4 ? n % 10 : 0)]);
const sidOf = p => p ? (isFinite(Number(p.sid)) ? Number(p.sid) : (isFinite(Number(p.longitude)) ? Number(p.longitude) : null)) : null;

function placements(planets, asc) {
    const ascSid = asc.sn * 30 + (parseFloat(asc.deg) || 0), rows = [];
    PLANETS.forEach(n => {
        const lon = sidOf(planets[n]); if (lon === null) return;
        const sign = Math.floor(norm(lon) / 30), rashi = ((sign - asc.sn + 12) % 12) + 1;
        const diff = norm(lon - (ascSid - 15)), bhava = Math.floor(diff / 30) + 1, into = diff % 30;
        rows.push({ planet: n, lon, sign, rashi, bhava, shifted: rashi !== bhava, sandhi: Math.min(into, 30 - into) <= 1.5 });
    });
    return rows;
}
function analyze(args) {
    const asc = args.asc, P = args.natalPlanets;
    if (!asc || !P) return { error: 'Chart data missing.' };
    const rows = placements(P, asc), by = {}; rows.forEach(r => { by[r.planet] = r; });
    const out = { rows, rules: [] };
    const add = (n, title, items, note) => out.rules.push({ n, title, items, note: note || '' });
    // 1 area of activity
    add(1, 'The Chalit house decides which area of life the planet activates', rows.filter(r => r.shifted).map(r => `${r.planet}: ${ord(r.rashi)} in the Rashi chart, ${ord(r.bhava)} in Chalit → acts through ${AREA[r.bhava]} (not ${AREA[r.rashi]} alone).`),
        'Example from the lecture: a 10th lord in the 10th that moves to the 9th in Chalit turns career toward dharma, teaching and consultancy; the 10th-house strength stays, the 9th-house area operates.');
    // 2 benefic into kendra/trikona
    add(2, 'Benefic that moves into a kendra or trikona in Chalit', rows.filter(r => r.shifted && BENEFIC.includes(r.planet) && GOOD.includes(r.bhava) && !GOOD.includes(r.rashi)).map(r => `${r.planet}: ${ord(r.rashi)} → ${ord(r.bhava)}. Its bad-house effect softens and the ${ord(r.bhava)}-house good result appears in practical life.`),
        'The lecture: Jupiter in the 6th (Rashi) moving to the 5th (Chalit) gives real progress in children, intellect and education; a Moon in the 6th moving to the 5th is not as bad as in the 6th in both charts.');
    // 3 planet into 6/8/12
    add(3, 'Planet that moves into the 6th, 8th or 12th in Chalit', rows.filter(r => r.shifted && TRIK.includes(r.bhava) && !TRIK.includes(r.rashi)).map(r => `${r.planet}: ${ord(r.rashi)} → ${ord(r.bhava)}. Struggle, delay and inner dissatisfaction in the ${AREA[r.rashi]} field.`),
        'Example: the 7th lord in the 6th in Chalit but in the 7th in Rashi gives marriage disputes and mental distance that stay muted, not open; if it is in the 6th in both charts the trouble comes out clearly.');
    // 4+5 yoga/dosha stability
    const pairs = [];
    const lagLord = SIGN_LORD[asc.sn], l9 = SIGN_LORD[(asc.sn + 8) % 12], l10 = SIGN_LORD[(asc.sn + 9) % 12];
    const named = (a, b) => {
        const s = [a, b].sort().join('+');
        if (s === 'Jupiter+Moon') return { name: 'Gajakesari (conjunction form)', kind: 'yoga' };
        if (s === 'Mars+Rahu') return { name: 'Angarak dosha', kind: 'dosha' };
        if (s === 'Moon+Rahu') return { name: 'Chandra-Rahu (grahan) dosha', kind: 'dosha' };
        if (s === 'Rahu+Sun') return { name: 'Surya-Rahu (grahan) dosha', kind: 'dosha' };
        if (l9 !== l10 && s === [l9, l10].sort().join('+')) return { name: 'Dharma-Karmadhipati yoga (9th + 10th lords)', kind: 'yoga' };
        return null;
    };
    for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) {
        const a = rows[i], b = rows[j], nm = named(a.planet, b.planet); if (!nm) continue;
        const inR = a.sign === b.sign, inC = a.bhava === b.bhava;
        if (!inR && !inC) continue;
        pairs.push(Object.assign({ a: a.planet, b: b.planet, inRashi: inR, inChalit: inC }, nm));
    }
    out.pairs = pairs;
    add('4-5', 'Yogas and doshas must survive in Chalit to give full, lasting results', pairs.map(p => {
        const st = p.inRashi && p.inChalit ? 'present in both charts: gives full and lasting results (a dosha acts all the time)'
            : p.inRashi ? 'present in Rashi but broken in Chalit: weak, intermittent (a dosha troubles only for a few months when transit triggers it)'
            : 'together only in Chalit: no special meaning in the lecture';
        return `${p.name} (${p.a} + ${p.b}): ${st}.`;
    }), 'Only the pairs this app can name are checked (Gajakesari, Angarak, Moon/Sun with Rahu, Dharma-Karmadhipati). Other yogas can be checked by comparing the Rashi and Chalit house tables.');
    // 6 dasha
    const dl = [args.mahaLord && ['Mahadasha', args.mahaLord], args.adLord && ['Antardasha', args.adLord]].filter(Boolean);
    add(6, 'Dasha results follow the Chalit house of the dasha lord', dl.map(([k, n]) => { const r = by[n]; return r ? `${k} ${n}: Rashi ${ord(r.rashi)}, Chalit ${ord(r.bhava)} → events come from ${AREA[r.bhava]}${r.shifted && r.bhava !== r.rashi ? ` (not only ${AREA[r.rashi]})` : ''}${TRIK.includes(r.bhava) ? '; expect effort, expense or loss in that area' : ''}.` : null; }).filter(Boolean),
        'Example: Mars in the Lagna (Ruchaka-like) but 12th in Chalit gives expenses and hospital bills in its dasha instead of the pure yoga result.');
    // 7 Lagna lord
    const ll = by[lagLord];
    add(7, 'Lagna lord in Chalit', ll ? [`Lagna lord ${lagLord}: Rashi ${ord(ll.rashi)}, Chalit ${ord(ll.bhava)}.` + ((GOOD.includes(ll.rashi) || ll.rashi === 1) && TRIK.includes(ll.bhava) ? ' Moves from a strong house into 6/8/12: worldly success without inner satisfaction; the native turns solitary or spiritual.' : TRIK.includes(ll.bhava) ? ' In 6/8/12: the sense of self is tested and self-satisfaction comes late.' : ' No dissatisfaction signal from this rule.')] : [],
        'The Lagna lord shows self-strength and life direction; its fall into a house of sorrow shows contentment arriving late.');
    // 8 sandhi
    add(8, 'Planets on a Bhava Sandhi (house boundary)', rows.filter(r => r.sandhi).map(r => `${r.planet} is within 1.5° of a house boundary (Chalit ${ord(r.bhava)}, Rashi ${ord(r.rashi)}): mixed results and double responsibility from two houses.`),
        'The 1.5° limit is this app\'s choice; the lecture gives no orb.');
    // 9 transit
    add(9, 'Transits', [], 'Judge transits on the Chalit houses: a transit planet entering a Chalit house activates that area (for example, Saturn transiting the Chalit 10th brings career pressure, responsibility or a change of post), whatever the Rashi house.');
    // 10 combine: Manglik and past-life dosha
    const mars = by.Mars, items10 = [];
    if (mars) {
        const r = MANGLIK.includes(mars.rashi), c = MANGLIK.includes(mars.bhava);
        items10.push(`Mars: Rashi ${ord(mars.rashi)}, Chalit ${ord(mars.bhava)} → ` + (r && c ? 'full Manglik (both charts).' : r ? 'partial Manglik (Rashi only).' : c ? 'Manglik only in Chalit: no meaning in the lecture.' : 'not Manglik.'));
    }
    pairs.filter(p => p.kind === 'dosha').forEach(p => {
        items10.push(`${p.name}: ` + (p.inRashi && p.inChalit ? 'in both charts: it must be lived out in this life, with its peak effect.' : p.inRashi ? 'Rashi only: part was already lived in a past life, part in this one.' : 'Chalit only: the lecture first says it has no meaning, then says its result is nearly exhausted (the two statements conflict; treat as weak).'));
    });
    add(10, 'Final judgement uses Rashi and Chalit together', items10, 'The lecture\'s closing line: the Rashi chart shows the structure of the stage, the Chalit chart shows on which stage each planet performs.');
    return out;
}
function render(r, cls) {
    if (!r || r.error) return '';
    const small = t => `<div style="font-size:9.5px;color:rgba(255,255,255,.5);line-height:1.6;margin-top:3px;">${esc(t)}</div>`;
    let h = `<div class="${cls || ''}" style="margin:10px 0 6px;font-weight:bold;">Bhava Chalit reading rules (Nakshatra Tak)</div>`;
    h += `<table style="width:100%;font-size:9.8px;border-collapse:collapse;margin-bottom:8px;"><tr style="color:var(--muted);text-align:left;"><th>Planet</th><th>Rashi house</th><th>Chalit house</th><th></th></tr>` +
        r.rows.map(x => `<tr style="border-top:1px solid rgba(255,255,255,.06);"><td style="padding:2px 4px;color:var(--gold);">${x.planet}</td><td>${x.rashi}</td><td style="color:${x.shifted ? '#FFB347' : 'inherit'};">${x.bhava}</td><td style="color:var(--muted);">${x.shifted ? 'shifted' : ''}${x.sandhi ? ' · sandhi' : ''}</td></tr>`).join('') + '</table>';
    h += r.rules.map(x => `<details style="margin-bottom:6px;"${x.items.length ? ' open' : ''}><summary style="cursor:pointer;font-size:10.5px;color:var(--cyan);">Rule ${x.n}: ${esc(x.title)}${x.items.length ? ' (' + x.items.length + ')' : ''}</summary>` +
        (x.items.length ? x.items.map(i => `<div style="font-size:10.3px;line-height:1.6;margin:3px 0 3px 8px;">• ${esc(i)}</div>`).join('') : '<div style="font-size:10px;color:var(--muted);margin-left:8px;">Nothing triggered in this chart.</div>') + small(x.note) + '</details>').join('');
    return h;
}
function renderForPanel(ctx) {
    try { return render(analyze({ natalPlanets: ctx.natalPlanets, asc: ctx.asc, mahaLord: ctx.mahaLord, adLord: ctx.adLord }), ctx.sectionClass); }
    catch (e) { console.error('Chalit rules ext failed', e); return ''; }
}
global.CHALIT_RULES_EXT = { placements, analyze, render, renderForPanel };
})(typeof window !== 'undefined' ? window : globalThis);
