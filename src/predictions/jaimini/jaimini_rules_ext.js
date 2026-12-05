// =====================================================================
//  Jaimini rules extension  ->  window.JAIMINI_RULES_EXT
//  Adds, on top of jemini_prediction.js:
//    1. How Jaimini (rashi) aspects work  (guide + per-sign table)
//    2. Gnatikaraka (GK) influence report
//    3. Success formulas (AmK / AK / Moon / Venus ...) and the D1 vs D9/D10 "rising chart" test
//    4. GK in Chara Dasha: which life areas (finance 2/6/11, peace 4, partners/career 7/10 ...) are hit
//  Sources: Saral Jyotish (V P Goel) "Jaimini - success in life" and Astrologer Amit Bose
//  "Which Dasha is bad for finance" (transcripts supplied by the user). Items marked STANDARD are
//  textbook Jaimini rules that the transcripts assume but do not spell out (argala, 5th lord).
//  Load order: jemini_prediction.js -> varga_text_analysis.js -> jaimini_rules_ext.js
// =====================================================================
(function (global) {
'use strict';

const SIGNS = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const SIGN_LORD = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];   // single (Parashari) lords
const BENEFICS = ['Jupiter','Venus','Mercury','Moon'];          // natural benefics ("shubh"); functional benefics can differ
const MALEFICS = ['Sun','Mars','Saturn','Rahu','Ketu'];
const MODE = ['Movable (chara)','Fixed (sthira)','Dual (dwiswabhava)'];
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const J = () => global.JEMINI_PREDICTION;
const houseOf = (from, to) => ((to - from + 12) % 12) + 1;       // 1-based house of sign `to` counted from sign `from`
const ord = n => n + (['th','st','nd','rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : (n % 10 < 4 ? n % 10 : 0)]);

// ───────────────────────── 1. HOW JAIMINI ASPECTS WORK ─────────────────────────
const ASPECT_GUIDE = {
    title: 'How Jaimini (Rashi) aspects work',
    rules: [
        'Aspects belong to SIGNS, not planets: every planet casts the aspect of the sign it sits in, and every planet in the aspected sign receives it. There are no 3rd/7th/10th-house special aspects (those are Parashari).',
        'Movable signs (Aries, Cancer, Libra, Capricorn) aspect the fixed signs (Taurus, Leo, Scorpio, Aquarius) EXCEPT the fixed sign right next to them.',
        'Fixed signs aspect the movable signs EXCEPT the movable sign right next to them.',
        'Dual signs (Gemini, Virgo, Sagittarius, Pisces) aspect the other three dual signs, and never the movable or fixed signs.',
        'The aspect is mutual: if sign A aspects sign B, then B aspects A. Two planets are therefore "related" when they are in the same sign (conjunction) or in mutually aspecting signs.',
        'A planet in a dual sign aspects every other dual sign, so Jaimini counts a relation between planets even when no Parashari aspect exists.',
        'Use this relation for Raja Yoga (AK, AmK, PK, DK and the 5th lord), for the influence of GK / Rahu / Ketu on a karaka, for the Moon–Venus yoga and for how many planets support the Moon.'
    ],
    notes: [
        'Argala (STANDARD Jaimini): planets in the 2nd, 4th and 11th from a sign (and the 5th as secondary) "intervene" on it; planets in the 12th, 10th, 3rd (and 9th) obstruct them. Saral Jyotish says "aspect or strong argala" without giving the houses.',
        'In a Jaimini reading the aspect is checked in the chart being judged: D1 for general promise, D9 for marriage/dharma, D10 for career.'
    ]
};
function aspectTable() {
    const j = J();
    return SIGNS.map((s, i) => ({
        sign: s, mode: MODE[i % 3],
        aspects: j.aspectedSigns(i).map(k => SIGNS[k])
    }));
}
/** What a planet is related to (same sign or aspecting sign). */
function relatedPlanets(planets, name) {
    const j = J(), out = [];
    Object.keys(planets).forEach(o => { if (o !== name) { const r = j.relation(planets, name, o); if (r) out.push({ planet: o, how: r }); } });
    return out;
}

// ───────────────────────── Argala (STANDARD rule) ─────────────────────────
function argalaOn(planets, signIndex) {
    const names = Object.keys(planets), at = h => names.filter(n => planets[n].signIndex === (signIndex + h - 1) % 12);
    const pairs = [[2, 12], [4, 10], [11, 3], [5, 9]];
    const out = [];
    pairs.forEach(([h, v]) => {
        const a = at(h), o = at(v);
        if (a.length) out.push({ house: h, planets: a, obstructedBy: o, active: o.length < a.length, secondary: h === 5 });
    });
    return out;
}

// ───────────────────────── 2. SUCCESS FORMULAS ─────────────────────────
function fifthLord(lagnaIdx) { return lagnaIdx == null ? null : SIGN_LORD[(lagnaIdx + 4) % 12]; }

/** chart = { label, planets:{name:{signIndex}}, karakas:{AK:'Sun',...}, lagnaIdx|null } */
function evaluateChart(chart) {
    const j = J(), P = chart.planets, K = chart.karakas, rel = (a, b) => (P[a] && P[b]) ? j.relation(P, a, b) : null;
    const res = [], push = (id, title, met, detail, extra) => res.push(Object.assign({ id, title, met, detail }, extra || {}));
    const yogaMembers = ['AK','AmK','PK','DK'].map(k => K[k]).filter(Boolean);
    const fl = fifthLord(chart.lagnaIdx);
    if (fl && !yogaMembers.includes(fl)) yogaMembers.push(fl);
    const pairs = [];
    for (let a = 0; a < yogaMembers.length; a++) for (let b = a + 1; b < yogaMembers.length; b++) {
        const r = rel(yogaMembers[a], yogaMembers[b]); if (r) pairs.push({ a: yogaMembers[a], b: yogaMembers[b], how: r });
    }
    push('raja', 'Raja Yoga among AK, AmK, PK, DK and 5th lord', pairs.length > 0,
        pairs.length ? pairs.map(p => `${p.a}–${p.b} (${p.how})`).join('; ') : 'No two of these planets are conjunct or in mutual rashi aspect.',
        { yogaPairs: pairs, members: yogaMembers, fifthLord: fl });
    const moonVenus = rel('Moon', 'Venus');
    const moonSupport = Object.keys(P).filter(n => n !== 'Moon' && rel(n, 'Moon')).length;
    push('moonvenus', 'Moon–Venus link, or many planets supporting the Moon', !!moonVenus,
        moonVenus ? `Moon and Venus are in ${moonVenus.toLowerCase()}.` : 'Moon and Venus are not linked.',
        { moonSupportCount: moonSupport, note: `${moonSupport} planet(s) conjoin or aspect the Moon; the more, the stronger the mind and karma (no fixed count is given in the source).` });
    const amk = K.AmK, amkSign = amk && P[amk] ? P[amk].signIndex : null;
    if (amkSign !== null) {
        const hs = [2, 4, 5].map(h => ({ h, sign: (amkSign + h - 1) % 12 }));
        const found = [];
        Object.keys(P).forEach(n => { if (BENEFICS.includes(n) && n !== amk) hs.forEach(x => { if (P[n].signIndex === x.sign) found.push(`${n} in ${ord(x.h)} from AmK`); }); });
        push('amk245', 'Benefics in the 2nd, 4th or 5th from AmK', found.length > 0, found.length ? found.join('; ') : 'No benefic in the 2nd, 4th or 5th from AmK.',
            { note: 'The source stresses that "benefic" means functional benefic for this chart (Mars, Saturn or Sun can be benefic; a natural benefic can be spoiled). Natural benefics are tested here.' });
        const bens = Object.keys(P).filter(n => BENEFICS.includes(n) && n !== amk && rel(n, amk));
        push('amkben', 'Benefic linked to AmK (Jupiter and Mercury carry most weight)', bens.length > 0,
            bens.length ? bens.map(n => `${n} (${rel(n, amk).toLowerCase()})`).join(', ') : 'No benefic is conjunct or aspecting AmK.');
        if (K.AK && P[K.AK]) {
            const h = houseOf(P[K.AK].signIndex, amkSign);
            push('akamk', 'AmK in a kendra, trikona or the 11th from AK', [1,4,7,10,5,9,11].includes(h), `AmK is the ${ord(h)} from AK (AK is treated as the lagna-lord equivalent).`);
        }
        if (chart.lagnaIdx != null) {
            const h = houseOf(chart.lagnaIdx, amkSign);
            const mal = Object.keys(P).filter(n => MALEFICS.includes(n) && n !== amk && rel(n, amk));
            const arg = argalaOn(P, amkSign).filter(a => a.active && a.planets.some(n => MALEFICS.includes(n)));
            push('amk36', 'AmK in the 3rd or 6th (effort houses) with malefic aspect or strong argala', (h === 3 || h === 6) && (mal.length > 0 || arg.length > 0),
                (h === 3 || h === 6) ? `AmK is in the ${ord(h)} house. ` + (mal.length ? `Malefic link: ${mal.join(', ')}. ` : '') + (arg.length ? `Malefic argala from ${arg.map(a => a.planets.join('/') + ' (' + ord(a.house) + ')').join(', ')}.` : '') + (!mal.length && !arg.length ? 'No malefic aspect or argala found.' : '')
                    : `AmK is in the ${ord(h)} house, not the 3rd or 6th.`,
                { note: 'Success comes after hard effort when the formula is met.' });
        }
    }
    if (chart.lagnaIdx != null) {
        const cnt = h => Object.keys(P).filter(n => P[n].signIndex === (chart.lagnaIdx + h - 1) % 12 && !['Rahu','Ketu'].includes(n)).length;
        const l = cnt(1), f = cnt(4);
        push('lag4', 'Equal number of planets in the Lagna and 4th house', l > 0 && l === f, `Lagna has ${l}, 4th house has ${f} (Rahu/Ketu not counted).`);
    }
    return res;
}
const RISING_IDS = ['raja', 'moonvenus', 'amk245', 'amkben', 'akamk'];

function buildChart(label, analysis, divisor) {
    const j = J(), base = analysis.planets, karakas = {};
    Object.keys(analysis.karakas).forEach(k => { karakas[k] = analysis.karakas[k].name; });
    const planets = {};
    Object.keys(base).forEach(n => { planets[n] = { signIndex: divisor === 1 ? base[n].signIndex : j.vargaSignIndex(base[n].longitude, divisor) }; });
    return { label, planets, karakas, lagnaIdx: divisor === 1 ? analysis.lagnaIndex : null };
}

// ───────────────────────── 3. GK REPORT ─────────────────────────
function gkReport(analysis, chart) {
    const j = J(), c = chart || buildChart('D1', analysis, 1), P = c.planets, K = c.karakas, gk = K.GK;
    if (!gk || !P[gk]) return { error: 'GK not available' };
    const rel = (a, b) => (P[a] && P[b] && a !== b) ? j.relation(P, a, b) : null;
    const evald = evaluateChart(c).find(r => r.id === 'raja');
    const members = evald.members, yogaPairs = evald.yogaPairs;
    const inYoga = yogaPairs.length > 0 && members.some(m => m !== gk && rel(gk, m));
    const touch = ['AK','AmK','PK','DK','BK','MK'].filter(k => K[k] && K[k] !== gk).map(k => ({ karaka: k, planet: K[k], how: rel(gk, K[k]) })).filter(t => t.how);
    const touchesAmK = touch.some(t => t.karaka === 'AmK');
    const lbl = j.KARAKA_LABELS || {};
    let verdict, tone;
    if (!touch.length) { verdict = 'GK does not touch any karaka by conjunction or rashi aspect: its obstruction is not directed at a particular life area in this chart.'; tone = 'good'; }
    else if (touchesAmK && inYoga) { verdict = 'GK touches AmK AND is itself linked to the yoga planets: success comes, but only after heavy struggle and delay.'; tone = 'mixed'; }
    else if (touchesAmK) { verdict = 'GK touches AmK and is NOT part of any yoga: it blocks or spoils career success; wait for a dasha in which GK is not involved.'; tone = 'bad'; }
    else if (inYoga) { verdict = 'GK is linked with the yoga planets: results come after effort in the areas listed below.'; tone = 'mixed'; }
    else { verdict = 'GK is outside any yoga and touches the karakas listed below: trouble comes through those areas.'; tone = 'bad'; }
    const dig = j.getDignity(gk, P[gk].signIndex);
    return {
        gk, sign: SIGNS[P[gk].signIndex], dignity: dig, inYoga, touches: touch.map(t => Object.assign({}, t, { area: lbl[t.karaka] ? lbl[t.karaka].role : '' })),
        touchesAmK, verdict, tone,
        dignityNote: dig === 'Debilitated' ? 'The source says a debilitated GK (lord of 6/8/12 in fall) behaves like a yoga-karaka and can give good results.'
                   : dig === 'Exalted' ? 'The source calls an exalted GK very bad: the 6/8/12 energy is at full strength.' : '',
        rules: [
            'GK is the 6th highest planet by degree in its sign (Rahu/Ketu excluded). It alone carries the results of the 6th, 8th and 12th houses: enemies, disease, debt, litigation, delays, losses.',
            'Wherever GK conjoins or aspects a karaka, that area of life gets trouble (AK self, AmK career, DK spouse/partners, PK children/mind, BK father/siblings, MK mother/home).',
            'If GK takes part in a Raja Yoga (links with AK, AmK, PK, DK or the 5th lord), success arrives after struggle. If GK is outside the yoga and only afflicts AmK, success is stopped.',
            'Judge the yoga in D1 first; repeat in D9 and D10. GK free of the yoga in the divisional charts means a smoother path.'
        ]
    };
}

// ───────────────────────── 4. GK IN CHARA DASHA ─────────────────────────
const DASHA_THEMES = {
    1: { area: 'Self and mind', text: 'Anxiety, tension and a disturbed mindset; the person feels pushed to extremes.', flag: 'life' },
    2: { area: 'Savings (2nd)', text: 'Accumulated money drains away; little can be saved and the balance runs low.', flag: 'finance' },
    3: { area: 'Communication and network (3rd)', text: 'Communication with people breaks; the support network weakens.', flag: 'life' },
    4: { area: 'Peace of mind, home, property (4th)', text: 'Domestic peace and mental calm are lost; house construction and property work meet obstacles.', flag: 'life' },
    6: { area: 'Receivables (6th)', text: 'Payments from clients and customers stop or get stuck; money is trapped.', flag: 'finance' },
    7: { area: 'Clients, partners, marriage (7th)', text: 'Trouble with customers, partners and spouse; clientele shrinks.', flag: 'career' },
    10: { area: 'Profession (10th)', text: 'Career and business slow down or come under pressure.', flag: 'career' },
    12: { area: 'Expenses and losses (12th)', text: 'Unplanned expenses, losses and isolation; the source reads the 12th as a trouble house when GK sits in it.', flag: 'life' },
    11: { area: 'Net profit (11th)', text: 'Profits stop; new projects or deals started in this period lose money.', flag: 'finance' }
};
function gkHousesFromSign(analysis, dashaSignIndex) {
    const j = J(), P = analysis.planets, gk = analysis.karakas.GK && analysis.karakas.GK.name;
    if (!gk || !P[gk]) return [];
    const g = P[gk].signIndex, hs = new Map();
    hs.set(houseOf(dashaSignIndex, g), 'sits in');
    j.aspectedSigns(g).forEach(s => { const h = houseOf(dashaSignIndex, s); if (!hs.has(h)) hs.set(h, 'aspects'); });
    return [...hs.entries()].sort((a, b) => a[0] - b[0]).filter(([h]) => DASHA_THEMES[h]).map(([h, how]) => Object.assign({ house: h, how }, DASHA_THEMES[h]));
}
function gkDashaTable(analysis) {
    const seq = (analysis.charDasha && analysis.charDasha.dashaSequence) || [];
    return seq.map(e => {
        const hits = gkHousesFromSign(analysis, e.signIndex);
        return {
            sign: e.sign, years: e.periodYears, start: e.start || null, end: e.end || null, active: !!e.active,
            hits, finance: hits.some(h => h.flag === 'finance'), financeHouses: hits.filter(h => h.flag === 'finance').map(h => h.house)
        };
    });
}
const GK_REMEDY = 'Source remedies for a GK period: worship the Palana (family) deity or the Ishta devata, observe fasts as per the Upapada lagna, worship the Atmalinga (the personal jyotirlinga), or undertake a pilgrimage. Not just donation.';

// ───────────────────────── MAIN ─────────────────────────
function analyze(analysis) {
    if (!analysis || analysis.error || !J()) return null;
    const out = { aspectGuide: ASPECT_GUIDE, aspectTable: aspectTable() };
    const charts = [buildChart('D1', analysis, 1), buildChart('D9', analysis, 9), buildChart('D10', analysis, 10)];
    out.charts = charts.map(c => {
        const f = evaluateChart(c);
        return { label: c.label, formulas: f, risingCount: f.filter(r => RISING_IDS.includes(r.id) && r.met).length, gk: gkReport(analysis, c) };
    });
    const d1 = out.charts[0], d9 = out.charts[1], d10 = out.charts[2];
    out.gk = d1.gk;
    out.rising = {
        counts: { D1: d1.risingCount, D9: d9.risingCount, D10: d10.risingCount },
        verdict: (d9.risingCount > d1.risingCount || d10.risingCount > d1.risingCount)
            ? 'Rising chart: the divisional charts carry more yogas than D1, so success comes with relatively little effort.'
            : (d1.risingCount > Math.max(d9.risingCount, d10.risingCount) ? 'D1 has more yogas than D9/D10: the promise is there, but fulfilment stays far unless the divisional charts support it.' : 'D1 and the divisional charts are balanced.'),
        note: 'Compared formulas: Raja yoga, Moon–Venus, benefics 2/4/5 from AmK, benefic with AmK, AmK from AK. Lagna-based formulas need the divisional ascendant and are not compared.'
    };
    out.dasha = gkDashaTable(analysis);
    out.remedy = GK_REMEDY;
    return out;
}
function predictions(ext) {
    if (!ext) return [];
    const p = [];
    if (ext.gk && !ext.gk.error) p.push({ title: `GK ${ext.gk.gk}: influence on success`, content: ext.gk.verdict + (ext.gk.dignityNote ? ' ' + ext.gk.dignityNote : '') });
    const met = ext.charts[0].formulas.filter(f => f.met).map(f => f.title);
    if (met.length) p.push({ title: 'Jaimini success formulas met in D1', content: met.join('; ') + '.' });
    if (ext.rising) p.push({ title: 'D1 vs D9/D10 yoga count', content: `D1 ${ext.rising.counts.D1}, D9 ${ext.rising.counts.D9}, D10 ${ext.rising.counts.D10}. ${ext.rising.verdict}` });
    const act = (ext.dasha || []).find(d => d.active);
    if (act) p.push({ title: `GK in the running Chara Dasha (${act.sign})`, content: act.hits.length ? act.hits.map(h => `${ord(h.house)} house (${h.area}): ${h.text}`).join(' ') : 'GK does not touch the life-areas tracked by this rule in the running dasha.' });
    return p;
}

// ───────────────────────── HTML ─────────────────────────
function sec(title, color, body) {
    return `<div style="margin-bottom:18px;"><div style="font-size:10px;font-weight:bold;color:${color};text-transform:uppercase;letter-spacing:1.5px;border-bottom:1px solid ${color}33;padding-bottom:4px;margin-bottom:10px;">${title}</div>${body}</div>`;
}
const small = t => `<div style="font-size:9.5px;color:rgba(255,255,255,.45);line-height:1.6;margin-top:4px;">${t}</div>`;
const li = t => `<div style="font-size:10.5px;line-height:1.6;margin-bottom:4px;color:var(--text);">• ${esc(t)}</div>`;
const TONE = { good: '#44FFAA', mixed: '#FFB347', bad: '#FF6688' };

/** Returns { aspects, gk, formulas, dasha } HTML sections (strings). */
function toHTML(ext) {
    if (!ext) return { aspects: '', gk: '', formulas: '', dasha: '' };
    const tbl = ext.aspectTable.map(r => `<tr><td style="padding:2px 6px;color:var(--cyan)">${r.sign}</td><td style="padding:2px 6px;color:var(--muted)">${r.mode.split(' ')[0]}</td><td style="padding:2px 6px;">${r.aspects.join(', ')}</td></tr>`).join('');
    const aspects = sec('✦ How Jaimini aspects work', '#44AAFF', ext.aspectGuide.rules.map(li).join('') +
        `<details style="margin-top:6px;"><summary style="cursor:pointer;font-size:10px;color:var(--gold);">Sign-by-sign aspect table</summary><table style="font-size:9.5px;margin-top:6px;border-collapse:collapse;width:100%;"><tr style="color:var(--muted);text-align:left;"><th style="padding:2px 6px;">Sign</th><th style="padding:2px 6px;">Type</th><th style="padding:2px 6px;">Aspects</th></tr>${tbl}</table></details>` +
        small(ext.aspectGuide.notes.map(esc).join('<br>')));
    const g = ext.gk;
    const gk = (g && !g.error) ? sec('✦ Gnatikaraka (GK) influence', '#FF6688',
        `<div style="font-size:11px;margin-bottom:6px;"><span style="color:var(--gold);font-weight:bold;">GK = ${esc(g.gk)}</span> in ${g.sign} (${esc(g.dignity)}) · in a Raja Yoga: <b>${g.inYoga ? 'yes' : 'no'}</b></div>` +
        `<div style="font-size:10.5px;line-height:1.7;color:${TONE[g.tone]};margin-bottom:6px;">${esc(g.verdict)}</div>${g.dignityNote ? small(esc(g.dignityNote)) : ''}` +
        (g.touches.length ? g.touches.map(t => `<div style="font-size:10.5px;margin-bottom:3px;"><span style="color:var(--cyan)">${t.karaka}</span> ${esc(t.planet)} — ${esc(t.how)} <span style="color:var(--muted)">→ ${esc(t.area)}</span></div>`).join('') : small('GK touches no karaka.')) +
        g.rules.map(li).join('')) : '';
    const r = ext.rising;
    const formulas = sec('✦ Jaimini success formulas (D1 · D9 · D10)', '#FFD700', ext.charts.map((c, i) => {
        const rows = c.formulas.map(f => `<div style="font-size:10.5px;margin-bottom:5px;line-height:1.5;"><span style="color:${f.met ? '#00FF88' : '#888'};font-weight:bold;">${f.met ? '✔' : '✘'}</span> <span style="color:var(--text)">${esc(f.title)}</span><div style="color:var(--muted);font-size:9.5px;margin-left:16px;">${esc(f.detail)}${f.note ? ' ' + esc(f.note) : ''}</div></div>`).join('');
        return `<details${i === 0 ? ' open' : ''} style="margin-bottom:10px;"><summary style="cursor:pointer;font-size:10px;color:#FFD700;text-transform:uppercase;letter-spacing:1px;">${c.label}: ${c.risingCount} of ${RISING_IDS.length} comparable formulas met</summary><div style="margin-top:8px;">${rows}</div></details>`;
    }).join('') + `<div style="font-size:10.5px;color:var(--gold);margin-top:6px;">Rising-chart test — D1 ${r.counts.D1} · D9 ${r.counts.D9} · D10 ${r.counts.D10}</div><div style="font-size:10.5px;color:var(--text);">${esc(r.verdict)}</div>${small(esc(r.note))}`);
    const dasha = sec('✦ GK in Chara Dasha: finance and life areas', '#3AF0FF',
        `<div style="font-size:9.5px;color:var(--muted);margin-bottom:6px;">Each dasha sign is made the 1st house; the houses where GK sits or which it aspects show where trouble comes. Finance houses: 2 savings, 6 receivables, 11 profit. Repeat the same test for the running antardasha sign (<code>JAIMINI_RULES_EXT.gkHousesFromSign</code>).</div>` +
        ext.dasha.map(d => `<div style="font-size:10.5px;padding:5px 0;border-bottom:1px solid rgba(255,255,255,.05);"><span style="color:${d.active ? 'var(--gold)' : 'var(--text)'};font-weight:${d.active ? 'bold' : 'normal'};">${d.sign}${d.start ? ' ' + d.start.getFullYear() + '–' + d.end.getFullYear() : ''}${d.active ? ' <span style="color:#00FF88;font-size:9px;">◀ ACTIVE</span>' : ''}</span>` +
            (d.hits.length ? d.hits.map(x => `<div style="margin-left:10px;color:${x.flag === 'finance' ? '#FF9966' : 'var(--muted)'};font-size:9.8px;">${ord(x.house)} (${esc(x.how)}): ${esc(x.area)} — ${esc(x.text)}</div>`).join('') : '<div style="margin-left:10px;color:#44FFAA;font-size:9.8px;">GK does not touch the tracked houses.</div>') + '</div>').join('') + small(esc(ext.remedy)));
    return { aspects, gk, formulas, dasha };
}

global.JAIMINI_RULES_EXT = { ASPECT_GUIDE, aspectTable, relatedPlanets, argalaOn, evaluateChart, gkReport, gkHousesFromSign, gkDashaTable, analyze, predictions, toHTML };
})(typeof window !== 'undefined' ? window : globalThis);
