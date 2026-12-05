// =====================================================================
//  KP wealth rules extension  ->  window.KP_WEALTH_RULES_EXT
//  Source: "KP Astrology Decodes with Harish" - "Amir banne ka sahi samay: Mahadasha" (transcript supplied by the user)
//  Builds on KP_prediction_12.js (planet + star-lord house numbers). Adds the lecture's judging rules:
//    1. Mahadasha decides the promise; no Antardasha can give what the Mahadasha does not promise.
//    2. Money houses 2, 6, 10, 11 (H11 never alone); loss houses 5, 8, 9, 12 with their meaning.
//    3. Golden rule: a planet gives the result of its STAR LORD most strongly.
//         planet positive + star lord negative  -> money loss in that dasha
//         planet negative + star lord positive  -> money gain in that dasha
//    4. All four money houses never come together; read the star lord's house first.
// =====================================================================
(function (global) {
'use strict';
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

const HOUSE_RULES = [
    { h: 2, kind: 'positive', text: 'Accumulated money (savings).' },
    { h: 6, kind: 'positive', text: 'Biggest money house in KP: payments coming in. The 6th is the 12th from the 7th (customer), so the customer\'s loss is your direct gain.' },
    { h: 10, kind: 'positive', text: 'Work, profession and earning.' },
    { h: 11, kind: 'positive', text: 'Net profit, but it never gives money alone: it needs the 2nd, 6th or 10th with it.' },
    { h: 5, kind: 'negative', text: 'The 12th from the 6th: carelessness at work, loss in business while customers gain, relaxed and undisciplined attitude. Strong 5th shows schemes that profit others, not you.' },
    { h: 8, kind: 'negative', text: 'Worst house for money: money stuck, work stopping, stress, sudden insolvency, unstable job.' },
    { h: 9, kind: 'negative', text: 'The 12th from the 10th: not a major negative for employees, but it weakens the work house.' },
    { h: 12, kind: 'negative', text: 'Expenses and losses. Ranking given in the lecture: 8th worst, then 5th, then 12th.' }
];
const POS = [2, 6, 10, 11], NEG = [5, 8, 9, 12];

function verdictFor(row) {
    const tag = (h, t) => (row.sources[h] || []).some(x => x.indexOf(t) === 0);
    const starHouses = row.houses.filter(h => tag(h, 'nakshatra-lord'));
    const planetHouses = row.houses.filter(h => tag(h, 'planet'));
    const sp = starHouses.filter(h => POS.indexOf(h) >= 0), sn = starHouses.filter(h => NEG.indexOf(h) >= 0);
    const pp = planetHouses.filter(h => POS.indexOf(h) >= 0), pn = planetHouses.filter(h => NEG.indexOf(h) >= 0);
    const allPos = row.houses.filter(h => POS.indexOf(h) >= 0);
    let verdict, tone;
    if (!starHouses.length) { verdict = 'Star-lord houses not found'; tone = 'mixed'; }
    else if (sp.length && !sn.length) { verdict = pn.length ? 'Gain: star lord is positive, so it overrides the planet\'s negative houses' : 'Gain: star lord and planet both support money'; tone = 'good'; }
    else if (sn.length && !sp.length) { verdict = pp.length ? 'Loss: star lord is negative, so it overrides the planet\'s positive houses' : 'Loss: star lord and planet both show negative houses'; tone = 'bad'; }
    else if (sp.length && sn.length) { verdict = 'Mixed: the star lord gives both money and loss houses'; tone = 'mixed'; }
    else { verdict = 'Neutral: the star lord does not touch money houses'; tone = 'mixed'; }
    const lone11 = allPos.length === 1 && allPos[0] === 11;
    return { starHouses, planetHouses, verdict, tone, lone11 };
}

function analyze(args) {
    const K = global.KP_PREDICTION_12;
    if (!K) return { error: 'KP_prediction_12.js not loaded.' };
    const base = K.analyze({ natalPlanets: args.natalPlanets, birth: args.birth || global.BIRTH });
    if (base.error) return base;
    const rows = base.rows.map(r => Object.assign({}, r, verdictFor(r)));
    const find = n => rows.find(r => r.planet === n) || null;
    const maha = args.mahaLord ? find(args.mahaLord) : null, ad = args.adLord ? find(args.adLord) : null;
    return { rows, maha, ad, mahaLord: args.mahaLord || null, adLord: args.adLord || null };
}

const TONE = { good: '#44FFAA', bad: '#FF6688', mixed: '#FFB347' };
function render(r, cls) {
    if (!r) return '';
    const title = t => `<div class="${cls || ''}" style="margin:10px 0 6px;font-weight:bold;">${t}</div>`;
    const small = t => `<div style="font-size:9.5px;color:rgba(255,255,255,.5);line-height:1.6;margin-top:4px;">${t}</div>`;
    let h = title('KP wealth judging rules (Harish)');
    h += `<div style="font-size:10.5px;line-height:1.7;margin-bottom:6px;">
        <b>1. Mahadasha first.</b> If the Mahadasha does not promise money, no Antardasha can deliver it. A good money Mahadasha means money flows for its whole length (7, 8, 10 years or more); a bad one means the whole period is weak.<br>
        <b>2. Golden rule.</b> A planet gives the result of its <i>star lord</i> most strongly. Planet positive + star lord negative = loss in that dasha. Planet negative + star lord positive = gain; ignore the planet's own negative houses.<br>
        <b>3.</b> All four money houses (2, 6, 10, 11) never come together. Read the star lord's house first, then the others in order.<br>
        <b>4.</b> H11 alone gives no money; it needs H2, H6 or H10 with it.</div>`;
    h += `<table style="width:100%;font-size:10px;border-collapse:collapse;margin-bottom:8px;">` + HOUSE_RULES.map(x => `<tr style="border-bottom:1px solid rgba(255,255,255,.06);"><td style="padding:3px 6px;color:${x.kind === 'positive' ? '#44FFAA' : '#FF6688'};white-space:nowrap;">H${x.h}</td><td style="padding:3px 6px;">${esc(x.text)}</td></tr>`).join('') + '</table>';
    if (r.error) return h + small(esc(r.error));
    if (r.mahaLord) {
        const m = r.maha;
        h += title(`Running Mahadasha: ${esc(r.mahaLord)}${r.adLord ? ' · Antardasha: ' + esc(r.adLord) : ''}`);
        if (m) h += `<div style="font-size:10.5px;color:${TONE[m.tone]};margin-bottom:4px;">Mahadasha ${esc(m.planet)}: ${esc(m.verdict)}${m.lone11 ? ' (H11 only: no money without H2/H6/H10)' : ''}.</div>`;
        if (r.ad) h += `<div style="font-size:10.5px;color:${TONE[r.ad.tone]};margin-bottom:4px;">Antardasha ${esc(r.ad.planet)}: ${esc(r.ad.verdict)}${m && m.tone === 'bad' ? '. The Mahadasha shows loss, so this Antardasha cannot give lasting money.' : ''}.</div>`;
    }
    h += title('Planet-by-planet verdict (planet houses vs star-lord houses)');
    h += `<table style="width:100%;font-size:9.8px;border-collapse:collapse;"><tr style="color:var(--muted);text-align:left;"><th style="padding:2px 4px;">Planet</th><th>Own houses</th><th>Star lord</th><th>Star-lord houses</th><th>Verdict</th></tr>` +
        r.rows.map(x => `<tr style="border-top:1px solid rgba(255,255,255,.06);${x.planet === r.mahaLord ? 'background:rgba(255,215,0,.07);' : ''}"><td style="padding:3px 4px;color:var(--gold);">${esc(x.planet)}</td><td>${x.planetHouses.join(', ') || '-'}</td><td>${esc(x.nakLord)}</td><td>${x.starHouses.join(', ') || '-'}</td><td style="color:${TONE[x.tone]};">${esc(x.verdict)}${x.lone11 ? ' · H11 alone' : ''}</td></tr>`).join('') + '</table>';
    h += small('Worked examples from the lecture: (a) Jupiter in the 3rd with star lord Venus in 5, 8, 1: negative for money, so a Gajakesari yoga alone does not bring wealth (KP Reader example 52). (b) A Saturn dasha whose star lord shows 5, 12, 8 is negative even though Saturn owns the 6th. (c) A planet in H11 whose star lord also gives H2 or H6 is strongly positive.');
    return h;
}
function renderForPanel(ctx) {
    try { return render(analyze(ctx), ctx.sectionClass); } catch (e) { console.error('KP wealth rules ext failed', e); return ''; }
}
global.KP_WEALTH_RULES_EXT = { HOUSE_RULES, analyze, verdictFor, render, renderForPanel };
})(typeof window !== 'undefined' ? window : globalThis);
