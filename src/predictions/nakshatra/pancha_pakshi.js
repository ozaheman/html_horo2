// =====================================================================
//  Pancha Pakshi birth bird  ->  window.PANCHA_PAKSHI
//  Sources: Astro Arun Pandit "Pancha Pakshi Shastra" (traits of the five birds; transcript supplied by the user) and the
//  nakshatra-to-bird table, which the lecture does not list. The table was taken from two published Pancha Pakshi tables
//  (hindu-blog.com and a Pancha-Pakshi PDF) that agree with each other. Other schools exist; verify with a Tamil
//  Siddha text before relying on it. Friend/enemy lists are NOT included (the two sources contradict each other).
//  Not included: the day/night time cycle (Rule, Eat, Walk, Sleep, Die) needs sunrise/sunset and yama tables.
// =====================================================================
(function (global) {
'use strict';
const NAK = ['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Moola','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
// groups by nakshatra index: [0-4], [5-10], [11-15], [16-20], [21-26]
const SHUKLA  = ['Vulture','Owl','Crow','Cock','Peacock'];
const KRISHNA = ['Peacock','Cock','Crow','Owl','Vulture'];
function groupOf(i) { return i <= 4 ? 0 : i <= 10 ? 1 : i <= 15 ? 2 : i <= 20 ? 3 : 4; }
const BIRDS = {
  Vulture: { title: 'The calm genius', strategy: 'Stays quiet and observes the whole scene; enters only when everyone is tired of fighting.',
    career: 'Crisis management, investigation, forensics, share market, occult, reviving sinking businesses.', weakness: 'Becomes cold and detached; postpones decisions while waiting for the right moment.' },
  Crow: { title: 'The street-smart survivor', strategy: 'Exceptional memory; gets maximum from minimum resources (jugaad mindset).',
    career: 'Sales, marketing, negotiation, operations, journalism.', weakness: 'Over-suspicious, never forgets old betrayals; love rests on proof and loyalty.' },
  Owl: { title: 'The deep thinker', strategy: 'Works in solitude and silence; the mind is most active when the world sleeps.',
    career: 'Research, philosophy, psychology, counselling, writing, complex technical work.', weakness: 'Gets lost in thought and misses action.' },
  Cock: { title: 'The fierce leader', strategy: 'Leads from the front, speaks boldly, faces challenges chest-out.',
    career: 'Army, police, politics, sports, independent enterprise, front-foot sales.', weakness: 'Rises to provocation; hurts self through anger.' },
  Peacock: { title: 'The magnetic charmer', strategy: 'Draws attention with charm, art, grace and beauty.',
    career: 'Creative arts, fashion, entertainment, media, public relations, social influencing.', weakness: 'Relies on show, flattery and outside validation.' }
};
const STATES = ['Rule (Raja)', 'Eat (Bhojana)', 'Walk (Gamana)', 'Sleep (Shayana)', 'Die (Marana)'];
function birdFor(nakIndex, paksha) {
    const g = groupOf(((nakIndex % 27) + 27) % 27), bird = (paksha === 'Krishna' ? KRISHNA : SHUKLA)[g];
    return { bird, nakshatra: NAK[nakIndex], paksha, info: BIRDS[bird] };
}
global.PANCHA_PAKSHI = { NAKSHATRAS: NAK, BIRDS, STATES, SHUKLA, KRISHNA, birdFor };
})(typeof window !== 'undefined' ? window : globalThis);
