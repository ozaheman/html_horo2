// =====================================================================
//  Nakshatra rules extension  ->  window.NAKSHATRA_RULES_EXT
//  1. Birth-nakshatra personality (NAKSHATRA_PERSONALITY, Astro Arun Pandit)
//  2. Gandmool by pada: the lecture's table AND the commonly published classical table, with the conflicts flagged
//  3. Nine-Tara reading from the birth nakshatra: Vipat / Pratyari / Vadha guidance (Nakshatra Tak, Aditya Dwivedi),
//     including which planets, days, dates, trees and colours to avoid, and the gemstone rule
//  4. Birth karana (KARANA_RULES_EXT) and Pancha Pakshi birth bird (PANCHA_PAKSHI)
//  Existing nakshatra_reference.js already has akshar, shakti, gana, yoni, Tarabala and gandanta zones; this file adds only
//  what that file does not carry. Needs sidereal longitudes (window.BIRTH_PLANETS shape: { Sun:{sid}, Moon:{sid} ... }).
// =====================================================================
(function (global) {
'use strict';
const NAKS = ['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Moola','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
const LORDS9 = ['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'];
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SPAN = 360 / 27;
const norm = x => ((x % 360) + 360) % 360;
function locate(lon) { const l = norm(lon), i = Math.floor(l / SPAN) % 27, pada = Math.floor((l - i * SPAN) / (SPAN / 4)) + 1; return { index: i, name: NAKS[i], pada: Math.min(pada, 4), lord: LORDS9[i % 9], inSpan: l - i * SPAN }; }
const sid = p => p ? (isFinite(Number(p.sid)) ? Number(p.sid) : (isFinite(Number(p.longitude)) ? Number(p.longitude) : null)) : null;

// ───────── Gandmool ─────────
// 'lecture' = Astro Arun Pandit; 'classical' = commonly published pada tables (Gand Mool tables, Pt. Rath commentary on BPHS-based texts).
const GANDMOOL = {
  Ashwini: { lecture: ['Auspicious: high position, business, authority, government service.', 'Auspicious.', 'Auspicious.', 'Troublesome for self: strong anger and self-damaging decisions; work on anger management.'],
             classical: ['Danger to the father.', 'Expenses but comforts in life.', 'Much travel, gains from friends (ministerial status in some tables).', 'Kingly status, but health needs care.'] },
  Ashlesha: { lecture: ['Normal and auspicious.', 'Waste of money; risk of loss through shortcuts and speculation.', 'Mother\'s health (bones, nerves, mental stress).', 'Ups and downs in the father\'s work or health.'],
              classical: ['No dosha (one table: some loss of wealth).', 'Loss of wealth; harm to a brother or parents\' wealth.', 'Danger to the mother (one table: both parents).', 'Danger to the father.'],
              remedy: 'Worship Ganesha on Wednesday with durva grass; regular worship of Shiva.' },
  Magha: { lecture: ['Parents\' health suffers; neglect of parents shows; do shanti puja and serve them.', 'Parents\' health suffers.', 'Very auspicious: sharp mind, financial literacy, abundant wealth.', 'Very auspicious: sharp mind, financial literacy, abundant wealth.'],
           classical: ['Danger to the mother (one table: both parents).', 'Danger to the father.', 'Happiness and comforts.', 'Health, wealth, gain of knowledge and good education.'] },
  Jyeshtha: { lecture: ['Friction with siblings; distance from the father or his health.', 'Friction with siblings; distance from the father or his health.', 'Friction with siblings; distance from the father or his health.', 'Mental stress and over-ambition for self.'],
              classical: ['Danger to the elder brother.', 'Danger to the younger brother.', 'Danger to the mother (Pt. Rath: loss of wealth and happiness).', 'Danger to the father (Pt. Rath: danger to self).'],
              remedy: 'Offer water to the Sun; give 10% of income as a secret donation to dissolve ego.' },
  Moola: { lecture: ['Be careful with the father\'s career and decisions.', 'Mother\'s health (migraine, breathing, nerves).', 'Care with own savings and health.', 'Very auspicious: wealth, occult knowledge, spiritual progress.'],
           classical: ['Danger to the father.', 'Danger to the mother.', 'Loss of wealth.', 'Mixed: pleasures and comforts with some loss of wealth.'],
           remedy: 'Ashwini, Magha and Moola borns are advised to worship Ganesha.' },
  Revati: { lecture: ['Honour, good business sense, plenty of money.', 'Honour, good business sense, plenty of money.', 'Honour, good business sense, plenty of money.', 'Chases work and money, neglecting sleep and mental peace; needs rest and mental-health care.'],
            classical: ['Kingly status.', 'Ministerial status.', 'Gain of wealth and happiness.', 'Many adversities.'] }
};
const GAND_CONFLICTS = [
  'Ashwini pada 1: the lecture calls it auspicious; the classical tables give danger to the father.',
  'Moola pada 4: the lecture says very auspicious; classical tables say mixed.',
  'Jyeshtha pada 4: the lecture says self-stress; classical tables say danger to the father (or to self in Pt. Rath).',
  'Ashlesha pada 1 differs even between classical tables (no dosha vs some loss of wealth); Magha pada 1 is mother-only in one table and both parents in another.'
];
const GAND_NOTE = 'Gandmool is judged by the Moon\'s nakshatra and pada. The effects fall mainly on family members, not on the native\'s own life. The true gandanta (junction) zone is the last pada of Ashlesha, Jyeshtha and Revati and the first pada of Magha, Moola and Ashwini; nakshatra_reference.js flags that zone separately.';

// ───────── Nine Tara ─────────
const TARAS = [
  { n: 1, name: 'Janma', good: null }, { n: 2, name: 'Sampat', good: true }, { n: 3, name: 'Vipat', good: false, effect: 'Calamity, sudden obstacles and accidents.' },
  { n: 4, name: 'Kshema', good: true }, { n: 5, name: 'Pratyari', good: false, effect: 'Attack, enmity, disputes and loss.' },
  { n: 6, name: 'Sadhaka', good: true }, { n: 7, name: 'Vadha', good: false, effect: 'Ending, ruin and severe suffering (the end of a person, project or event).' },
  { n: 8, name: 'Mitra', good: true }, { n: 9, name: 'Ati-Mitra', good: true }
];
const PLANET_DAY = { Sun: 'Sunday', Moon: 'Monday', Mars: 'Tuesday', Mercury: 'Wednesday', Jupiter: 'Thursday', Venus: 'Friday', Saturn: 'Saturday', Rahu: null, Ketu: 'Saturday' };
// Dates (numerology): Sun, Mars, Ketu are given in the lecture; the others are the standard numerology values (marked).
const PLANET_DATES = { Sun: [1,10,19,28], Mars: [9,18,27], Ketu: [7,16,25], Moon: [2,11,20,29], Jupiter: [3,12,21,30], Rahu: [4,13,22,31], Mercury: [5,14,23], Venus: [6,15,24], Saturn: [8,17,26] };
const DATES_FROM_LECTURE = ['Sun', 'Mars', 'Ketu'];
const PLANET_COLOUR = { Sun: 'Red', Mars: 'Red', Ketu: 'Multicolour' };
// Trees/woods named in the lecture (only these pairings were given)
const TREE = { Ashwini: 'Kuchla (strychnine tree)', Krittika: 'Gular (cluster fig)', Mrigashira: 'Khair (also used in the Mars havan)', Magha: 'Banyan (bargad)', 'Uttara Phalguni': 'Pakad (plaksha)', Chitra: 'Bel (some lists: Arjuna)', Dhanishta: 'Shami', 'Uttara Ashadha': 'Jackfruit (kathal)' };

function taraOf(birthIdx, otherIdx) { const pos = ((otherIdx - birthIdx + 27) % 27) + 1; return TARAS[(pos - 1) % 9]; }
function taraTable(birthIdx) {
  return TARAS.map(t => {
    const idxs = [0, 1, 2].map(k => (birthIdx + (t.n - 1) + 9 * k) % 27);
    return Object.assign({}, t, { nakshatras: idxs.map(i => NAKS[i]), lord: LORDS9[idxs[0] % 9], positions: [t.n, t.n + 9, t.n + 18] });
  });
}
function taraReport(birthIdx, mahaLord, adLord) {
  const table = taraTable(birthIdx), bad = table.filter(t => t.good === false);
  return {
    table, bad: bad.map(t => ({
      tara: t.name, lord: t.lord, effect: t.effect, nakshatras: t.nakshatras, positions: t.positions,
      day: PLANET_DAY[t.lord], dates: PLANET_DATES[t.lord], datesFromLecture: DATES_FROM_LECTURE.includes(t.lord), colour: PLANET_COLOUR[t.lord] || null,
      trees: t.nakshatras.map(n => TREE[n] ? `${n}: ${TREE[n]}` : null).filter(Boolean),
      running: [mahaLord, adLord].filter(Boolean).includes(t.lord)
    })),
    gemRule: 'A planet may be a yoga-karaka or the Lagna lord\'s great friend, but if its tara is Vipat, Pratyari or Vadha its gemstone brings no real benefit (at most it protects the body in a crisis). A gemstone works strongly only when the planet is a karaka AND its tara is Sampat, Kshema, Sadhaka, Mitra or Ati-Mitra.',
    avoid: 'In the nakshatras of these three taras avoid starting a business, house-entry, buying a vehicle, travel, marriage or any muhurta. Be careful about partnerships with people born in them. Avoid keeping or cutting their trees, and avoid pictures of those trees at home. Avoid the lord\'s colour in clothes and vehicles, the lord\'s weekday and date numbers for signing, joining a job or any new start; prefer dates and days of Mitra / Ati-Mitra lords.',
    timing: 'When such a planet runs in transit or as Dasha/Antardasha lord, expect its tara\'s theme: Vipat lord brings a calamity, Pratyari lord brings harm (Sun example in the lecture: physical problems), Vadha lord brings the end of something (a person, project or relationship).'
  };
}

// ───────── render ─────────
function det(title, body, open) { return `<details${open ? ' open' : ''} style="margin-bottom:10px;"><summary style="cursor:pointer;font-size:10.5px;font-weight:bold;color:var(--gold);">${title}</summary><div style="margin-top:6px;">${body}</div></details>`; }
const line = (l, v) => v ? `<div style="font-size:10.5px;line-height:1.6;margin-bottom:3px;"><span style="color:var(--muted);">${l}</span> ${esc(v)}</div>` : '';

function renderPersonality(birth) {
  const P = (global.NAKSHATRA_PERSONALITY || [])[birth.index];
  if (!P) return '';
  return line('Lord / deity:', `${P.lord}${P.deity ? ' · ' + P.deity : ''}`) + line('Core:', P.theme) + line('Men:', P.male) + line('Women:', P.female) + line('Work:', P.career) +
    line('Life milestones:', P.milestones) + line('Health:', P.health) + line('Caution:', P.caution) + line('Remedy:', P.remedy) +
    (P.detail === 'brief' ? '<div style="font-size:9.5px;color:rgba(255,255,255,.45);">Only a short summary of this nakshatra was available from the source video.</div>' : '');
}
function renderGandmool(birth) {
  const g = GANDMOOL[birth.name];
  if (!g) return `<div style="font-size:10.5px;">${esc(birth.name)} is not a Gandmool nakshatra.</div>`;
  const p = birth.pada - 1;
  return line('Moon nakshatra and pada:', `${birth.name} pada ${birth.pada}`) + line('Lecture reading:', g.lecture[p]) + line('Classical table:', g.classical[p]) +
    (g.remedy ? line('Remedy:', g.remedy) : '') +
    `<details style="margin-top:6px;"><summary style="cursor:pointer;font-size:10px;color:var(--cyan);">All four padas</summary><table style="width:100%;font-size:9.8px;border-collapse:collapse;margin-top:4px;"><tr style="color:var(--muted);text-align:left;"><th>Pada</th><th>Lecture</th><th>Classical</th></tr>` +
    g.lecture.map((t, i) => `<tr style="border-top:1px solid rgba(255,255,255,.06);${i === p ? 'background:rgba(255,215,0,.07);' : ''}"><td style="padding:3px 4px;">${i + 1}</td><td>${esc(t)}</td><td>${esc(g.classical[i])}</td></tr>`).join('') + '</table></details>' +
    `<div style="font-size:9.5px;color:#FFB347;margin-top:6px;">Where the two sources disagree:<br>${GAND_CONFLICTS.map(esc).join('<br>')}</div><div style="font-size:9.5px;color:rgba(255,255,255,.45);margin-top:4px;">${esc(GAND_NOTE)}</div>`;
}
function renderTara(birth, r) {
  const rows = r.bad.map(b => `<div style="border-left:3px solid #FF6688;padding:6px 8px;margin-bottom:8px;background:rgba(255,255,255,.02);">
      <div style="font-size:11px;"><b style="color:#FF6688;">${b.tara} tara</b> · lord <b style="color:var(--gold);">${b.lord}</b>${b.running ? ' <span style="color:#FF9966;">(running Dasha/Antardasha lord)</span>' : ''}</div>
      <div style="font-size:10px;color:var(--text);">${esc(b.effect)}</div>
      <div style="font-size:10px;color:var(--muted);">Nakshatras: ${b.nakshatras.join(', ')} (positions ${b.positions.join(', ')})</div>
      ${b.day ? `<div style="font-size:10px;color:var(--muted);">Avoid ${b.day}${b.dates ? ' and dates ' + b.dates.join(', ') + (b.datesFromLecture ? '' : ' (standard numerology, not stated in the lecture)') : ''}${b.colour ? '; colour ' + b.colour : ''}.</div>` : ''}
      ${b.trees.length ? `<div style="font-size:10px;color:var(--muted);">Trees: ${b.trees.map(esc).join('; ')}</div>` : ''}</div>`).join('');
  const all = `<table style="width:100%;font-size:9.8px;border-collapse:collapse;margin-top:4px;"><tr style="color:var(--muted);text-align:left;"><th>Tara</th><th>Lord</th><th>Nakshatras</th></tr>${r.table.map(t => `<tr style="border-top:1px solid rgba(255,255,255,.06);color:${t.good === false ? '#FF6688' : 'inherit'};"><td style="padding:3px 4px;">${t.n}. ${t.name}</td><td>${t.lord}</td><td>${t.nakshatras.join(', ')}</td></tr>`).join('')}</table>`;
  return line('Counting from:', `${birth.name}`) + rows + line('Gemstone rule:', r.gemRule) + line('What to avoid:', r.avoid) + line('Timing:', r.timing) +
    `<details style="margin-top:6px;"><summary style="cursor:pointer;font-size:10px;color:var(--cyan);">All nine taras</summary>${all}</details>`;
}

function analyze(args) {
  const P = args.natalPlanets || {}, sun = sid(P.Sun), moon = sid(P.Moon);
  if (moon === null) return { error: 'Moon longitude missing.' };
  const birth = locate(moon), out = { birth };
  out.tara = taraReport(birth.index, args.mahaLord, args.adLord);
  if (sun !== null) {
    const elong = norm(moon - sun);
    out.paksha = elong < 180 ? 'Shukla' : 'Krishna';
    if (global.KARANA_RULES_EXT) out.karana = global.KARANA_RULES_EXT.render(sun, moon);
    if (global.PANCHA_PAKSHI) out.pakshi = global.PANCHA_PAKSHI.birdFor(birth.index, out.paksha);
  }
  return out;
}
function renderForPanel(ctx) {
  try {
    const r = analyze(ctx || {});
    if (r.error) return `<div style="font-size:10px;color:var(--muted);">${esc(r.error)}</div>`;
    const cls = (ctx && ctx.sectionClass) || '';
    let h = `<div class="${cls}" style="margin:10px 0 6px;font-weight:bold;">Birth nakshatra, karana and bird (video-based rules)</div>`;
    h += det(`Personality: ${r.birth.name} (pada ${r.birth.pada})`, renderPersonality(r.birth), true);
    h += det(`Gandmool check: ${GANDMOOL[r.birth.name] ? r.birth.name + ' pada ' + r.birth.pada : 'not Gandmool'}`, renderGandmool(r.birth), !!GANDMOOL[r.birth.name]);
    h += det('Nine-Tara: Vipat, Pratyari and Vadha guidance', renderTara(r.birth, r.tara), false);
    if (r.karana) h += det(`Birth karana: ${r.karana.karana.name}`, r.karana.html, false);
    if (r.pakshi) {
      const b = r.pakshi, i = b.info;
      h += det(`Pancha Pakshi birth bird: ${b.bird}`, line('Born in:', `${b.nakshatra}, ${b.paksha} paksha`) + line('Type:', i.title) + line('Style:', i.strategy) + line('Career:', i.career) + line('Weakness:', i.weakness) +
        '<div style="font-size:9.5px;color:rgba(255,255,255,.45);">Birth bird from the standard nakshatra table (the lecture does not list it). The five activities of each bird (Rule, Eat, Walk, Sleep, Die) and the daily time cycle are not computed here.</div>', false);
    }
    if (global.KARMA_NAK_EXT && ctx && ctx.natalAsc) h += global.KARMA_NAK_EXT.renderNatal({ natalPlanets: ctx.natalPlanets, natalAsc: ctx.natalAsc, mahaLord: ctx.mahaLord, adLord: ctx.adLord });
    return h;
  } catch (e) { console.error('Nakshatra rules ext failed', e); return ''; }
}

global.NAKSHATRA_RULES_EXT = { NAKS, GANDMOOL, GAND_CONFLICTS, TARAS, TREE, PLANET_DATES, locate, taraOf, taraTable, taraReport, analyze, renderForPanel };
})(typeof window !== 'undefined' ? window : globalThis);
