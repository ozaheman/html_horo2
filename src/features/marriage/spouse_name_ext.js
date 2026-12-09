// =====================================================================
//  Spouse name / first-letter extension  ->  window.SPOUSE_NAME_EXT
//  Source (supplied PDF): The Vedic Siddhanta (Rakesh Jamwal), "How To Find Spouse First Alphabet, Name Clues,
//  Spouse Nature, Spouse Qualities & Ruling Planets Of Spouse" (two worked case studies are used as tests).
//  Method written out in the panel (each step shows its effect):
//    1. Upapada Lagna (UL = arudha of the 12th): planets in UL = soul nature of the spouse; UL lord in the 12th denies;
//       afflicted 2nd from UL / its lord (and D9) breaks the marriage; 6th lord links to the 7th lord = delay / denial.
//    2. 7th lord -> its nakshatra, pada, nakshatra lord -> where that star lord sits (house, sign, direction) and
//       who disposes it -> qualities of the spouse, where they meet, direction, and the naming letters.
//    3. First letter = the akshar (naming syllables) of the nakshatra the 7th lord's STAR LORD occupies (the source's
//       two case studies), cross-checked with the 7th lord's own nakshatra and the 7th from Venus.
//  Needs JEMINI_PREDICTION (normalizePlanets, vargaSignIndex).
// =====================================================================
(function (global) {
'use strict';
const SIGNS = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const SIGN_LORD = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const NAK = ['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
const VIM = ['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'];
// Standard akshar (naming syllables) per nakshatra pada (Chandra-akshara table). Shravana is given as in the North-Indian table.
const AKSHAR = [['Chu','Che','Cho','La'],['Li','Lu','Le','Lo'],['A','I','U','E'],['O','Va','Vi','Vu'],['Ve','Vo','Ka','Ki'],['Ku','Gha','Ng','Chha'],['Ke','Ko','Ha','Hi'],['Hu','He','Ho','Da'],['Di','Du','De','Do'],['Ma','Mi','Mu','Me'],['Mo','Ta','Ti','Tu'],['Te','To','Pa','Pi'],['Pu','Sha','Na','Tha'],['Pe','Po','Ra','Ri'],['Ru','Re','Ro','Ta'],['Ti','Tu','Te','To'],['Na','Ni','Nu','Ne'],['No','Ya','Yi','Yu'],['Ye','Yo','Bha','Bhi'],['Bhu','Dha','Pha','Dha'],['Bhe','Bho','Ja','Ji'],['Ju','Je','Jo','Gha'],['Ga','Gi','Gu','Ge'],['Go','Sa','Si','Su'],['Se','So','Da','Di'],['Du','Tha','Jha','Na'],['De','Do','Cha','Chi']];
const SIGN_DIR = ['East','South','West','North','East','South','West','North','East','South','West','North'];  // standard: Ar/Le/Sg E, Ta/Vi/Cp S, Ge/Li/Aq W, Cn/Sc/Pi N
const EXALT = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 };
const DEBIL = { Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0 };
const UL_PLANET = {   // planet placed in UL -> soul nature of the spouse (source)
    Moon: 'Emotional, very caring, fair complexion, loving.',
    Venus: 'Romantic, passionate, beautiful, artistic, sensual.',
    Ketu: 'Fair and spiritual.', Jupiter: 'Fair and spiritual.',
    Saturn: 'Orthodox: follows old traditions and trends in married life.'
};
const UL_PLANET_DERIVED = { Sun: 'Dignified, proud, a strong personality (derived; not in the source).', Mars: 'Energetic, sharp-tempered (derived; not in the source).', Mercury: 'Witty, communicative, youthful (derived; not in the source).', Rahu: 'Unconventional, foreign or different background, can be suspicious (derived; not in the source).' };
const HOUSE_MEET = {   // where the star lord / its dispositor sits -> what the source reads from it (derived wording)
    1: 'self-made, close to the native\'s own circle', 2: 'family / money circle', 3: 'siblings, neighbours, short travel',
    4: 'home area, through family', 5: 'creative / romantic or education circle', 6: 'service, workplace, health setting',
    7: 'partnership circle', 8: 'sudden or hidden meeting, in-laws, research settings', 9: 'dharma, luck, teachers, religious or higher-study setting',
    10: 'work environment (the source: "meets via work")', 11: 'friends and networks', 12: 'foreign land / other place, retreat or ashram, or an isolated nature'
};
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ord = n => n + (['th','st','nd','rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : (n % 10 < 4 ? n % 10 : 0)]);
const J = () => global.JEMINI_PREDICTION;

function nakOf(lon) {
    const l = ((lon % 360) + 360) % 360, seg = 360 / 27, idx = Math.min(Math.floor(l / seg), 26);
    const pada = Math.min(Math.floor((l - idx * seg) / (seg / 4)) + 1, 4);
    return { idx, name: NAK[idx], pada, lord: VIM[idx % 9], syllable: AKSHAR[idx][pada - 1], group: AKSHAR[idx].slice() };
}
const houseOf = (signIdx, lag) => ((signIdx - lag + 12) % 12) + 1;
const initial = syl => syl.charAt(0).toUpperCase();
const mode = si => ['Movable', 'Fixed', 'Dual'][si % 3];

/** Upapada Lagna sign index (Jaimini): count from the 12th sign to its lord, count the same distance again. */
function upapada(lag, P) {
    const s12 = (lag + 11) % 12, lord = SIGN_LORD[s12];
    if (!P[lord]) return null;
    const ls = P[lord].signIndex;
    let ul = (ls + ((ls - s12 + 12) % 12)) % 12, note = '';
    if (ul === s12 || ul === (s12 + 6) % 12) { ul = (ul + 9) % 12; note = 'Kendra exception applied: the count fell on the 12th sign or its 7th, so the 10th from it is used.'; }
    return { sign: ul, s12, lord, lordSign: ls, note };
}

function analyze(planetsIn, asc) {
    const Jm = J();
    if (!Jm || !planetsIn || !asc) return { error: 'Chart data or Jaimini helpers missing.' };
    const P = Jm.normalizePlanets(planetsIn), names = Object.keys(P);
    const lag = ((asc.sn % 12) + 12) % 12;
    const out = { lagna: SIGNS[lag] };
    const s7 = (lag + 6) % 12, l7 = SIGN_LORD[s7];
    out.seventh = { sign: SIGNS[s7], lord: l7, lordHouse: P[l7] ? houseOf(P[l7].signIndex, lag) : null };

    // ---- Step 1: Upapada ---------------------------------------------------------------------------
    const ulr = upapada(lag, P);
    if (ulr) {
        const ulSign = ulr.sign, ulLord = SIGN_LORD[ulSign], inUL = names.filter(n => P[n].signIndex === ulSign);
        const sec = (ulSign + 1) % 12, secLord = SIGN_LORD[sec], malefics = ['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu'];
        const l6 = SIGN_LORD[(lag + 5) % 12];
        const ulLordHouse = P[ulLord] ? houseOf(P[ulLord].signIndex, lag) : null;
        const dignity = !P[ulLord] ? '' : (EXALT[ulLord] === P[ulLord].signIndex ? 'exalted' : DEBIL[ulLord] === P[ulLord].signIndex ? 'debilitated' : '');
        out.ul = {
            sign: SIGNS[ulSign], house: houseOf(ulSign, lag), lord: ulLord, lordHouse: ulLordHouse, lordSign: P[ulLord] ? P[ulLord].sign : null, note: ulr.note,
            planets: inUL.map(n => ({ planet: n, text: UL_PLANET[n] || UL_PLANET_DERIVED[n] || '' })),
            denial: ulLordHouse === 12,
            dignityText: dignity === 'exalted' ? 'Exalted UL lord: spouse from a noble family.' : dignity === 'debilitated' ? 'Debilitated UL lord: spouse from a family below the native\'s status.' : '',
            second: { sign: SIGNS[sec], lord: secLord, maleficsIn: names.filter(n => malefics.includes(n) && P[n].signIndex === sec) },
            trine: [1, 4, 7, 10, 5, 9].includes(houseOf(ulSign, lag)),
            sixthLord: l6, sixthLordHouse: P[l6] ? houseOf(P[l6].signIndex, lag) : null,
            sixthWith7th: !!(P[l6] && P[l7] && P[l6].signIndex === P[l7].signIndex && l6 !== l7)
        };
    }

    // ---- Step 2/3: 7th lord's nakshatra chain --------------------------------------------------------
    if (P[l7]) {
        const n7 = nakOf(P[l7].longitude), sl = n7.lord, S = P[sl];
        const chain = { lord7: { planet: l7, sign: P[l7].sign, house: houseOf(P[l7].signIndex, lag), nak: n7 } };
        if (S) {
            const nS = nakOf(S.longitude), disp = SIGN_LORD[S.signIndex], D = P[disp];
            chain.starLord = { planet: sl, sign: S.sign, house: houseOf(S.signIndex, lag), modality: mode(S.signIndex), direction: SIGN_DIR[S.signIndex], nak: nS, meet: HOUSE_MEET[houseOf(S.signIndex, lag)] };
            if (D) { const nD = nakOf(D.longitude); chain.dispositor = { planet: disp, sign: D.sign, house: houseOf(D.signIndex, lag), nak: nD, meet: HOUSE_MEET[houseOf(D.signIndex, lag)] }; }
        }
        out.chain = chain;
        // 7th from Venus
        if (P.Venus) {
            const vs7 = (P.Venus.signIndex + 6) % 12, vl = SIGN_LORD[vs7], vp = names.filter(n => P[n].signIndex === vs7 && !['Rahu', 'Ketu'].includes(n));
            const hint = vp[0] || vl;
            out.venus7 = { sign: SIGNS[vs7], occupants: vp, ruler: vl, nak: P[hint] ? nakOf(P[hint].longitude) : null, hint };
        }
        // ---- candidate letters ---------------------------------------------------------------------
        const score = {}, add = (syl, w, why) => { const k = syl; (score[k] = score[k] || { syl, score: 0, why: [] }); score[k].score += w; score[k].why.push(why); };
        if (chain.starLord) {
            const nS = chain.starLord.nak;
            nS.group.forEach(s => add(s, 2, `group of ${nS.name} (nakshatra of the 7th lord's star lord ${sl})`));
            add(nS.syllable, 2, `pada ${nS.pada} akshar of ${nS.name}`);
        }
        add(n7.syllable, 1, `pada ${n7.pada} akshar of ${n7.name} (the 7th lord's own nakshatra)`);
        if (out.venus7 && out.venus7.nak) add(out.venus7.nak.syllable, 1, `7th from Venus (${out.venus7.sign}): ${out.venus7.hint} in ${out.venus7.nak.name}`);
        if (chain.dispositor) add(chain.dispositor.nak.syllable, 0.5, `dispositor ${chain.dispositor.planet} in ${chain.dispositor.nak.name}`);
        out.candidates = Object.values(score).sort((a, b) => b.score - a.score || a.syl.localeCompare(b.syl));
        const letters = {}; out.candidates.forEach(c => { const k = initial(c.syl); letters[k] = (letters[k] || 0) + c.score; });
        out.letters = Object.entries(letters).sort((a, b) => b[1] - a[1]).map(([letter, s]) => ({ letter, score: s }));
        const dual = chain.starLord && chain.starLord.modality === 'Dual';
        out.nameShape = dual ? 'The nakshatra lord of the 7th lord sits in a dual sign: the name may be a combination of two names (the source\'s example: Nav + Neeta = Navneeta).' : '';
    }
    return out;
}

// ---- rendering -----------------------------------------------------------------------------------------
const sec = (t, b, c) => `<div style="margin-bottom:12px;"><div style="font-size:10px;font-weight:bold;color:${c || 'var(--rose,#ff88aa)'};letter-spacing:1px;text-transform:uppercase;margin-bottom:6px;">${t}</div>${b}</div>`;
const line = (l, v) => `<div style="font-size:10.5px;line-height:1.6;margin-bottom:3px;"><span style="color:var(--muted);">${l}</span> ${v}</div>`;
const small = t => `<div style="font-size:9.5px;color:rgba(255,255,255,.45);margin-top:4px;line-height:1.5;">${t}</div>`;
const gold = t => `<b style="color:var(--gold)">${esc(t)}</b>`;

function render(r) {
    if (!r || r.error) return '';
    let h = '';
    if (r.ul) {
        const u = r.ul;
        let b = line('Upapada Lagna (UL):', `${gold(u.sign)} (${ord(u.house)} house), lord ${gold(u.lord)}${u.lordSign ? ' in ' + u.lordSign + ' (' + ord(u.lordHouse) + ' house)' : ''}`);
        if (u.note) b += small(esc(u.note));
        b += u.planets.length ? u.planets.map(p => line(`${gold(p.planet)} in UL:`, esc(p.text))).join('') : small('No planet in UL: judge the spouse\'s soul nature from the UL lord and aspects on the UL sign.');
        if (u.dignityText) b += `<div style="font-size:10.5px;">${esc(u.dignityText)}</div>`;
        b += line('Effect, UL placement:', u.trine ? '<span style="color:#00FF88">UL is in a kendra / trikona from the Lagna: good for the match.</span>' : 'UL is not in a kendra / trikona from the Lagna: the match needs more effort.');
        if (u.denial) b += `<div style="font-size:10.5px;color:#FF6666;">⚠ UL lord is in the 12th house: marriage may not mature, or comes with delay, hurdles and unknown troubles.</div>`;
        b += line(`2nd from UL (${u.second.sign}, lord ${u.second.lord}):`, u.second.maleficsIn.length ? `<span style="color:#FF9966">malefics there: ${u.second.maleficsIn.join(', ')} (2nd from UL sustains or breaks the marriage; also check its lord in D9)</span>` : 'no malefic in it (a good sign for lasting the marriage).');
        b += line('6th lord and the 7th lord:', `6th lord ${u.sixthLord} sits in the ${ord(u.sixthLordHouse)} house${u.sixthWith7th ? ' <span style="color:#FF9966">and is joined with the 7th lord: denial / delay or separation</span>' : '; not joined with the 7th lord.'}`);
        h += sec('1 · Upapada: nature of the spouse and strength of the bond', b);
    }
    if (r.chain) {
        const c = r.chain, l7 = c.lord7;
        let b = line('7th lord:', `${gold(l7.planet)} in ${l7.sign} (${ord(l7.house)} house), nakshatra ${gold(l7.nak.name)} pada ${l7.nak.pada}, star lord ${gold(l7.nak.lord)}`);
        if (c.starLord) b += line('Star lord:', `${gold(c.starLord.planet)} in ${c.starLord.sign} (${ord(c.starLord.house)} house, ${c.starLord.modality} sign), nakshatra ${gold(c.starLord.nak.name)} pada ${c.starLord.nak.pada}. Direction of the spouse\'s side: <b>${c.starLord.direction}</b> (sign-based). Reads as: ${esc(c.starLord.meet)}.`);
        if (c.dispositor) b += line('Dispositor of the star lord:', `${gold(c.dispositor.planet)} in ${c.dispositor.sign} (${ord(c.dispositor.house)} house, ${esc(c.dispositor.nak.name)}). Reads as: ${esc(c.dispositor.meet)}.`);
        if (r.venus7) b += line('7th from Venus:', `${r.venus7.sign}${r.venus7.occupants.length ? ' with ' + r.venus7.occupants.join(', ') : ' (empty, ruler ' + r.venus7.ruler + ')'}`);
        b += small('Effect: the 7th lord\'s nakshatra gives the spouse\'s qualities; the star lord\'s house and sign give where and how you meet (house) and the direction; the dispositor confirms it. A star lord in the 10th, for example, points to meeting through work.');
        h += sec('2 · The 7th lord\'s nakshatra chain', b);
        let n = '';
        if (r.letters && r.letters.length) {
            n += line('Most likely first letters:', r.letters.slice(0, 4).map(x => `<b style="color:var(--gold)">${x.letter}</b> <span style="color:var(--muted)">(${x.score})</span>`).join(' · '));
            n += `<div style="font-size:10px;line-height:1.7;margin:4px 0;">${r.candidates.slice(0, 8).map(x => `<b>${esc(x.syl)}</b> <span style="color:var(--muted)">${x.score}: ${esc(x.why.join('; '))}</span>`).join('<br>')}</div>`;
            if (r.nameShape) n += `<div style="font-size:10.5px;">${esc(r.nameShape)}</div>`;
            n += small('Method (source): take the nakshatra occupied by the 7th lord\'s star lord, then the akshar of that nakshatra. The source\'s two cases got the letter from the whole group of four (Swati: Ru, Re, Ro, Ta gave "R"; Hasta: Pu, Sha, Na, Tha gave "Na" although pada 1 gives "Pu"), so use the group, and let the pada akshar and the other clues narrow it. The letters are a pointer, not a name: this is the source\'s own caution ("very tough process but quite accurate", sometimes needs patience).');
        }
        h += sec('3 · Spouse name: first letter clues', n, '#FFB347');
    }
    return `<div style="margin-top:14px;padding:10px;border:1px solid rgba(255,255,255,.08);border-radius:6px;"><div style="color:var(--rose,#ff88aa);font-size:12px;font-weight:900;letter-spacing:1px;text-transform:uppercase;margin-bottom:8px;">Spouse name, UL and nakshatra chain (Vedic Siddhanta method)</div>${h}</div>`;
}
function renderForPanel(ctx) { try { return render(analyze(ctx.planets, ctx.asc)); } catch (e) { console.error('Spouse name ext failed', e); return ''; } }

global.SPOUSE_NAME_EXT = { AKSHAR, UL_PLANET, nakOf, upapada, analyze, render, renderForPanel };
})(typeof window !== 'undefined' ? window : globalThis);
