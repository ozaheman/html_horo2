// =====================================================================
//  Karana at birth: personality and work style  ->  window.KARANA_RULES_EXT
//  Source: Astro Arun Pandit "Panchang ka Karana kholega aapki personality ke raaz" (transcript supplied by the user).
//  A karana is half a tithi (6 deg of Moon-Sun). The panchang engine already has the muhurta use of karanas
//  (panchang_engine.js KARANA_INFO); this module adds the BIRTH reading.
//  Verification (web research): the seven movable karana lords (Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn)
//  and deities (Indra, Brahma, Mitra, Aryaman, Bhu, Shri, Yama) agree with Brihat Samhita and standard panchang texts.
//  Shakuni = Rahu/Kali appears in one published table; the lords of Chatushpada, Naga and Kimstughna differ between
//  sources and are marked "unverified" below.
// =====================================================================
(function (global) {
'use strict';
const MOVABLE = ['Bava','Balava','Kaulava','Taitila','Gara','Vanija','Vishti'];
const KARANA = {
  Bava:  { lord: 'Sun', deity: 'Indra', type: 'movable', symbol: 'Lion',
    trait: 'Presence is felt on entry; cannot hide in a corner. Needs respect: will resign from any job where the boss belittles them, whatever the salary. Praise and genuine respect are the fuel. Rarely admits a mistake (Sun\'s ego). Rehearses speeches and interviews alone.',
    work: 'Leadership and authority roles; workplaces that honour them.', caution: 'Ego and pride; help juniors.' },
  Balava: { lord: 'Moon', deity: 'Brahma', type: 'movable',
    trait: 'Cannot keep a poker face; the face is a live mood meter. Caring and nurturing; shows love by feeding people. Forgets dates but never forgets who stood by them in trouble. Calms near water (river, sea, rain).',
    work: 'A dull 9-to-5 desk job does not suit; needs travel, change and new challenges. Tends toward multiple income sources.', caution: 'Absorbs other people\'s energy and habits quickly; choose company carefully.' },
  Kaulava: { lord: 'Mars', deity: 'Mitra', type: 'movable',
    trait: 'First phone call in a group\'s emergency. Builds a network of neighbours, mechanics and doctors in a new city within two weeks. Gentle and calm outside; keeper of everyone\'s secrets but not of their own. Love starts as firm friendship.',
    work: 'Big success through networking and contacts; machinery, tools, engineering and technical fields.', caution: 'Cannot say no, so over-commits and tires; set boundaries.' },
  Taitila: { lord: 'Mercury', deity: 'Aryaman', type: 'movable',
    trait: 'Born trader\'s mind. Very determined: does not give in when everyone says no. Strongest in communication, oratory and bargaining. Collects property and assets.',
    work: 'Real estate and assets; multi-talented. Does the first 80% with enthusiasm and delays the last 20% (finishing, paperwork, follow-up).', caution: 'Classical texts mention more than one love affair or business; keep a backup plan and separate savings before taking risks.' },
  Gara: { lord: 'Jupiter', deity: 'Bhu (Earth)', type: 'movable', symbol: 'Elephant',
    trait: 'Slow to start, impossible to stop once moving. Workaholic, likes to preach, keeps a firm routine. Trusts hard work only, not luck or shortcuts.',
    work: 'Builds solid assets slowly (land, plots, gold, fixed deposits); prefers its own bungalow on its own land to a flat. Becomes an excellent mentor with age.', caution: 'Anger comes once in years, but when it comes it destroys like an elephant.' },
  Vanija: { lord: 'Venus', deity: 'Shri (Lakshmi)', type: 'movable',
    trait: 'Born merchant; an inner calculator runs in every relationship ("what is my gain or loss"). Understands money from childhood. Avoids quarrels as "bad for business". Fond of luxury, perfume, branded clothes.',
    work: 'Feels suffocated in a job; own business or freelancing. Luck rises away from the birthplace or abroad.', caution: 'Do not weigh every relationship only by money.' },
  Vishti: { lord: 'Saturn', deity: 'Yama', type: 'movable', alias: 'Bhadra',
    trait: '"Crisis warrior": rises when emergencies and deadlines make everyone panic. Lazy and restless on normal days; works 14 hours straight then rests for days. Takes revenge coolly and at the right time. Very small close circle.',
    work: 'Eighth-house work: astrology, occult, surgery, medicine, litigation, police, recovery, risky trades.', caution: 'Control laziness and doubt (one foot in two boats).' },
  Shakuni: { lord: 'Rahu', deity: 'Kali', type: 'fixed', lordNote: 'Rahu is given in the lecture; deity Kali appears in one published table (verify).',
    trait: 'Master strategist: stays quiet, scans and records everything. A genius at finding loopholes to untangle disputes, court cases and office politics.',
    work: 'Sudden big gains Rahu-style: share market, real estate, occult, astrology. Very strong intuition.', caution: 'Do not use cleverness for negative manipulation; the moves can backfire as they did for the Mahabharata Shakuni.' },
  Chatushpada: { lord: null, deity: null, type: 'fixed', symbol: 'Four-legged animals', lordNote: 'Lord not given in the lecture; sources differ (unverified).',
    trait: 'The most grounded person in the panchang. An animal lover who serves cows, dogs and injured animals. Deep bond with elders, grandparents and ancestors.',
    work: 'Luck rises through worship of the family deity and respect for ancestral tradition. Prefers independent business. Once in life a heavy financial fall is followed by an extraordinary leap.', caution: '' },
  Naga: { lord: 'Ketu', deity: 'Sarpa (serpent)', type: 'fixed', symbol: 'Snake', lordNote: 'Ketu is given in the lecture (unverified in other sources).',
    trait: 'Extremely calm, steady and secretive. Does nothing unless provoked, and does not let go once provoked. Tells no one their plans. Speech is straight and unsweetened.',
    work: 'Nothing comes easily: every success takes double effort. Natural interest in research, mining, mysticism, occult, Shiva sadhana and kundalini.', caution: 'Uncontrolled anger, deep depression and too much solitude.' },
  Kimstughna: { lord: null, deity: null, type: 'fixed', lordNote: 'The lecture mentions Jupiter/Ketu influence loosely; lord unverified.',
    trait: 'Very rare karana (first half of Shukla Pratipada). A special person devoted to social welfare, charity and religious work.',
    work: '', caution: '' }
};
/** karana for Moon-Sun elongation (sidereal or tropical both fine: the difference cancels the ayanamsa). */
function karanaFromElongation(elong) {
    const e = ((elong % 360) + 360) % 360, idx = Math.floor(e / 6);   // 0..59
    let name;
    if (idx === 0) name = 'Kimstughna';
    else if (idx <= 56) name = MOVABLE[(idx - 1) % 7];
    else name = ['Shakuni', 'Chatushpada', 'Naga'][idx - 57];
    return { index: idx, name, tithi: Math.floor(e / 12) + 1, half: idx % 2 === 0 ? 'first half' : 'second half', paksha: e < 180 ? 'Shukla' : 'Krishna' };
}
function render(sunLon, moonLon) {
    const k = karanaFromElongation(moonLon - sunLon), d = KARANA[k.name];
    const li = (l, v) => v ? `<div style="font-size:10.5px;line-height:1.6;margin-bottom:3px;"><span style="color:var(--muted);">${l}</span> ${v}</div>` : '';
    return { karana: k, data: d, html:
        `<div style="font-size:11px;margin-bottom:6px;"><b style="color:var(--gold);">${k.name}</b> karana${d.alias ? ' (' + d.alias + ')' : ''} · ${d.type} · tithi ${k.tithi} of ${k.paksha} paksha, ${k.half}</div>` +
        li('Lord:', d.lord ? d.lord + (d.deity ? ' · deity ' + d.deity : '') : 'not stated') + (d.lordNote ? `<div style="font-size:9.5px;color:rgba(255,255,255,.45);">${d.lordNote}</div>` : '') +
        li('Nature:', d.trait) + li('Work and life:', d.work) + li('Caution:', d.caution) };
}
global.KARANA_RULES_EXT = { KARANA, MOVABLE, karanaFromElongation, render };
})(typeof window !== 'undefined' ? window : globalThis);
