// --- CELEBRITY LOOKUP LOGIC ---
document.getElementById('celebProfession')?.addEventListener('change', (e) => {
  const profession = e.target.value;
  const celebList = document.getElementById('celebList');
  if (!celebList) return;

  celebList.innerHTML = '<option value="">-- Select Celebrity --</option>';

  if (profession && window.CELEBRITY_DATABASE && window.CELEBRITY_DATABASE[profession]) {
    window.CELEBRITY_DATABASE[profession].forEach(celeb => {
      const opt = document.createElement('option');
      opt.value = celeb.name;
      opt.textContent = celeb.name;
      celebList.appendChild(opt);
    });
  }
});

function loadCelebIntoForm(name, profession) {
  if (!name || !profession || !window.CELEBRITY_DATABASE) return;
  const celeb = window.CELEBRITY_DATABASE[profession].find(c => c.name === name);
  if (celeb) {
    document.getElementById('fName').value = celeb.name;
    document.getElementById('fDate').value = celeb.date;
    document.getElementById('fTime').value = celeb.time;
    document.getElementById('fCity').value = celeb.city;
    document.getElementById('fLat').value = celeb.lat;
    document.getElementById('fLon').value = celeb.lon;
    document.getElementById('fUtc').value = celeb.utcOff;
    document.getElementById('fAyan').value = celeb.ayan || 'lahiri';
    if (celeb.gender && document.getElementById('fGender')) document.getElementById('fGender').value = celeb.gender;

    // Highlight that data was loaded
    const res = document.getElementById('calcResult');
    if (res) {
      res.style.display = 'block';
      res.innerHTML = `Loaded birth data for ${celeb.name}. Click 'Calculate & Close' to update.`;
      res.style.color = 'var(--gold)';
    }
    // Live-verify: render mini D1/D9 preview so you can check the data while scrolling through the list
    if (typeof updateBirthPreview === 'function') updateBirthPreview();
  }
}
// Apply a selected search result to the birth form. Only fields present in the
// selected record are replaced; absent values never erase manually entered data.
window.loadCelebObject = function (celeb, group) {
  if (!celeb || typeof celeb !== 'object') return false;
  const set = (id, value) => {
    const el = document.getElementById(id);
    if (el && value !== undefined && value !== null && value !== '') el.value = value;
  };
  set('fName', celeb.name);
  set('fDate', celeb.date ? String(celeb.date).split('T')[0] : '');
  set('fTime', celeb.time);
  set('fCity', celeb.city);
  set('fLat', celeb.lat);
  set('fLon', celeb.lon);
  set('fUtc', celeb.utcOff);
  set('fTz', celeb.tz || celeb.timezone);
  set('fAyan', celeb.ayan);
  set('fGender', celeb.gender);
  const res = document.getElementById('calcResult');
  if (res) {
    const warnings = [celeb.approx ? 'birth time is approximate' : '', celeb.locApprox ? 'birthplace coordinates are approximate' : '', celeb.lat == null || celeb.lon == null ? 'coordinates are missing — use Locate' : ''].filter(Boolean);
    res.style.display = 'block';
    res.style.color = warnings.length ? 'var(--gold)' : 'var(--cyan)';
    res.textContent = `Selected ${celeb.name || 'celebrity'}${group ? ' · ' + group : ''}. ${warnings.length ? 'Check: ' + warnings.join('; ') + '.' : 'Birth fields replaced from selected record.'} Review details, then click Calculate & Close.`;
  }
  if (typeof updateBirthPreview === 'function') updateBirthPreview();
  return true;
};

// Celebrity selection in Chart Matching fills the partner data fields.
window.applyPartnerCeleb = function (celeb) {
  if (!celeb || typeof celeb !== 'object') return false;
  const set = (id, value) => {
    const el = document.getElementById(id);
    if (el && value !== undefined && value !== null && value !== '') el.value = value;
  };
  if (celeb.date) {
    const parts = String(celeb.date).split('T')[0].split('-');
    if (parts.length === 3) set('partnerDate', `${parts[2]}/${parts[1]}/${parts[0]}`);
  }
  set('partnerTime', celeb.time);
  set('partnerLat', celeb.lat);
  set('partnerLon', celeb.lon);
  const status = document.getElementById('partnerSearchResults');
  if (status) {
    status.style.display = 'block';
    status.textContent = `Loaded ${celeb.name || 'selected person'} into partner fields. ${celeb.approx ? 'Birth time is approximate. ' : ''}${celeb.locApprox ? 'Birthplace coordinates are approximate.' : ''}`;
  }
  return true;
};

// 'change' fires once a selection is committed; 'input' also fires as some browsers
// let you arrow/scroll through the open <select> options, so the preview updates live.
['change', 'input'].forEach(evt => {
  document.getElementById('celebList')?.addEventListener(evt, (e) => {
    loadCelebIntoForm(e.target.value, document.getElementById('celebProfession')?.value);
  });
});



"use strict";
// ═══════════════════════════════════════════════════════════
//  MATH HELPERS
// ═══════════════════════════════════════════════════════════
const RAD = Math.PI / 180, DEG = 180 / Math.PI;
function jd(y, mo, d, h = 12) { if (mo <= 2) { y--; mo += 12; } const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (mo + 1)) + d + h / 24 + B - 1524.5; }
function norm360(a) { return ((a % 360) + 360) % 360; }
function sinD(a) { return Math.sin(a * RAD); } function cosD(a) { return Math.cos(a * RAD); }
function fmtDay(d) { const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`; }
function fmtD(d) { const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`; }
function fmtFull(d) { const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`; }
function fmtDeg(d) { const deg = Math.floor(d), min = Math.floor((d - deg) * 60); return `${deg}°${min.toString().padStart(2, '0')}'`; }
function fmtCompact(d) {
  const dd = String(d.getDate()).padStart(2, '0'), mm = String(d.getMonth() + 1).padStart(2, '0'), yyyy = d.getFullYear();
  return `${dd}${mm}${yyyy}`;
}

// Global Mappings (Moved up to prevent TDZ errors)

const PLANET_IDSx = {
  ASC: 0,
  SUN: 1,
  MOON: 2,
  MARS: 3,
  MERCURY: 4,
  JUPITER: 5,
  VENUS: 6,
  SATURN: 7,
  RAHU: 8,
  KETU: 9
};

const planetNamesx = {
  0: { en: 'Ascendant', hi: 'लग्न', short: 'As', short_hi: 'लग्न' },
  1: { en: 'Sun', hi: 'सूर्य', short: 'Su', short_hi: 'सू' },
  2: { en: 'Moon', hi: 'चंद्र', short: 'Mo', short_hi: 'चं' },
  3: { en: 'Mars', hi: 'मंगल', short: 'Ma', short_hi: 'मं' },
  4: { en: 'Mercury', hi: 'बुध', short: 'Me', short_hi: 'बु' },
  5: { en: 'Jupiter', hi: 'गुरु', short: 'Ju', short_hi: 'गु' },
  6: { en: 'Venus', hi: 'शुक्र', short: 'Ve', short_hi: 'शु' },
  7: { en: 'Saturn', hi: 'शनि', short: 'Sa', short_hi: 'श' },
  8: { en: 'Rahu', hi: 'राहु', short: 'Ra', short_hi: 'रा' },
  9: { en: 'Ketu', hi: 'केतु', short: 'Ke', short_hi: 'के' }
};

var LAGNA_HORA_MAPPING = {
  "Aries": { best: ["Sun", "Mars", "Jupiter"], avg: ["Moon"], avoid: ["Mercury", "Venus", "Saturn"] },
  "Taurus": { best: ["Venus", "Mercury", "Saturn"], avg: ["Sun"], avoid: ["Moon", "Mars", "Jupiter"] },
  "Gemini": { best: ["Mercury", "Venus"], avg: ["Saturn"], avoid: ["Moon", "Mars", "Sun", "Jupiter"] },
  "Cancer": { best: ["Moon", "Mars", "Jupiter"], avg: ["Sun"], avoid: ["Venus", "Mercury", "Saturn"] },
  "Leo": { best: ["Sun", "Mars", "Jupiter"], avg: ["Moon"], avoid: ["Venus", "Mercury", "Saturn"] },
  "Virgo": { best: ["Mercury", "Venus"], avg: ["Saturn"], avoid: ["Sun", "Moon", "Mars", "Jupiter"] },
  "Libra": { best: ["Venus", "Mercury", "Saturn"], avg: ["Moon"], avoid: ["Sun", "Mars", "Jupiter"] },
  "Scorpio": { best: ["Mars", "Moon", "Jupiter"], avg: ["Sun"], avoid: ["Mercury", "Venus", "Saturn"] },
  "Sagittarius": { best: ["Jupiter", "Sun", "Mars"], avg: ["Moon"], avoid: ["Mercury", "Venus", "Saturn"] },
  "Capricorn": { best: ["Saturn", "Venus", "Mercury"], avg: ["Sun"], avoid: ["Moon", "Mars", "Jupiter"] },
  "Aquarius": { best: ["Saturn", "Venus"], avg: ["Mercury"], avoid: ["Sun", "Moon", "Mars", "Jupiter"] },
  "Pisces": { best: ["Jupiter", "Moon", "Mars"], avg: ["Sun"], avoid: ["Venus", "Mercury", "Saturn"] }
};

var HORA_ACTIVITIES = {
  "Sun": { p: "Power, Identity, Status", a: "Applying for government tenders, meeting the CEO, starting a political campaign, wearing a ruby, performed Havan." },
  "Moon": { p: "Growth, Public Reach, Mental Peace", a: "Public speeches, traveling over water, buying silver, grocery business, joining a club, meeting mother figure." },
  "Mars": { p: "Courage, Property, Victory", a: "Signing property papers, starting gym/sports, court hearings, surgery, land excavation, dealing with fire/electricity." },
  "Mercury": { p: "Logic, Commerce, Communication", a: "Accounting, publishing a book, coding, marketing, sending an important email, learning astrology, opening a shop." },
  "Jupiter": { p: "Expansion, Wealth, Wisdom", a: "Marriage rituals, banking, starting a course, pilgrimage, legal advice, gold investment, Charity." },
  "Venus": { p: "Luxury, Love, Beauty", a: "First dates, buying a luxury car, fashion design, beauty treatments, interior decoration, music, signing creative contracts." },
  "Saturn": { p: "Stability, Discipline, Endings", a: "Research, laying a foundation stone, cleaning, labor contracts, dealing with iron/oil, starting meditation." }
};

// ═══════════════════════════════════════════════════════════
//  NAKSHATRA LOOKUP
// ═══════════════════════════════════════════════════════════
const NAK_NAMES = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadra', 'Uttara Bhadra', 'Revati'];
// Nakshatra lords (Vimshottari order), exposed globally so prediction engines can look up nakshatra rulership.
window.NAK_LORDS = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury', 'Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury', 'Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
const P_YOGAS = [
  { n: "Vishkumbha", t: "Inauspicious", m: "Obstacles" }, { n: "Preeti", t: "Auspicious", m: "Love, affection" }, { n: "Ayushman", t: "Auspicious", m: "Longevity" },
  { n: "Saubhagya", t: "Auspicious", m: "Good fortune" }, { n: "Shobhana", t: "Auspicious", m: "Beauty, splendor" }, { n: "Atiganda", t: "Inauspicious", m: "Danger" },
  { n: "Sukarma", t: "Auspicious", m: "Good deeds" }, { n: "Dhriti", t: "Auspicious", m: "Steadiness" }, { n: "Shoola", t: "Inauspicious", m: "Pain, suffering" },
  { n: "Ganda", t: "Inauspicious", m: "Problems" }, { n: "Vriddhi", t: "Auspicious", m: "Growth" }, { n: "Dhruva", t: "Auspicious", m: "Stability" },
  { n: "Vyaghata", t: "Inauspicious", m: "Conflict" }, { n: "Harshana", t: "Auspicious", m: "Joy" }, { n: "Vajra", t: "Mixed", m: "Strength" },
  { n: "Siddhi", t: "Auspicious", m: "Success" }, { n: "Vyatipata", t: "Inauspicious", m: "Calamity" }, { n: "Variyan", t: "Auspicious", m: "Excellence" },
  { n: "Parigha", t: "Inauspicious", m: "Obstruction" }, { n: "Shiva", t: "Auspicious", m: "Auspiciousness" }, { n: "Siddha", t: "Auspicious", m: "Accomplishment" },
  { n: "Sadhya", t: "Auspicious", m: "Achievement" }, { n: "Shubha", t: "Auspicious", m: "Goodness" }, { n: "Shukla", t: "Auspicious", m: "Purity" },
  { n: "Brahma", t: "Auspicious", m: "Creation" }, { n: "Indra", t: "Auspicious", m: "Power" }, { n: "Vaidhriti", t: "Inauspicious", m: "Misfortune" }
];

const P_KARANAS = [
  { n: "Bava", t: "Auspicious", m: "All permanent works" }, { n: "Balava", t: "Auspicious", m: "Auspicious ceremonies" },
  { n: "Kaulava", t: "Auspicious", m: "Friendships, relations" }, { n: "Taitila", t: "Auspicious", m: "Royalty, authority matters" },
  { n: "Gara", t: "Auspicious", m: "Agriculture, husbandry" }, { n: "Vanija", t: "Auspicious", m: "Trade, commerce" },
  { n: "Vishti (Bhadra)", t: "Inauspicious", m: "Avoid all activities" }, { n: "Shakuni", t: "Mixed", m: "2nd half Krishna Chaturdashi" },
  { n: "Chatushpada", t: "Mixed", m: "1st half Amavasya" }, { n: "Naga", t: "Mixed", m: "2nd half Amavasya" },
  { n: "Kintughna", t: "Mixed", m: "1st half Shukla Pratipada" }
];

const P_NAKS = {
  "Ashwini": { r: "Ketu", c: "Kshipra (Swift)", m: "Quick activities, trade" }, "Bharani": { r: "Venus", c: "Ugra (Fierce)", m: "Battles, surgery, demolition" },
  "Krittika": { r: "Sun", c: "Mixed", m: "Sharp, intense activities" }, "Rohini": { r: "Moon", c: "Dhruva (Fixed)", m: "Permanent structures, foundations" },
  "Mrigashira": { r: "Mars", c: "Mridu (Soft)", m: "Arts, romance, friendships" }, "Ardra": { r: "Rahu", c: "Tikshna (Dreadful)", m: "Destruction, conquering" },
  "Punarvasu": { r: "Jupiter", c: "Chara (Movable)", m: "Travel, change, movement" }, "Pushya": { r: "Saturn", c: "Kshipra (Swift)", m: "Quick activities, trade" },
  "Ashlesha": { r: "Mercury", c: "Tikshna (Dreadful)", m: "Hidden, aggressive acts" }, "Magha": { r: "Ketu", c: "Ugra (Fierce)", m: "Battles, surgery, demolition" },
  "Purva Phalguni": { r: "Venus", c: "Ugra (Fierce)", m: "Battles, surgery, demolition" }, "Uttara Phalguni": { r: "Sun", c: "Dhruva (Fixed)", m: "Permanent structures, foundations" },
  "Hasta": { r: "Moon", c: "Kshipra (Swift)", m: "Quick activities, trade" }, "Chitra": { r: "Mars", c: "Mridu (Soft)", m: "Arts, romance, friendships" },
  "Swati": { r: "Rahu", c: "Chara (Movable)", m: "Travel, change, movement" }, "Vishakha": { r: "Jupiter", c: "Mixed", m: "Routine duties" },
  "Anuradha": { r: "Saturn", c: "Mridu (Soft)", m: "Arts, romance, friendships" }, "Jyeshtha": { r: "Mercury", c: "Tikshna (Dreadful)", m: "Harsh actions, secrecy" },
  "Mula": { r: "Ketu", c: "Tikshna (Dreadful)", m: "Root-level changes, destruction" }, "Purva Ashadha": { r: "Venus", c: "Ugra (Fierce)", m: "Battles, surgery, demolition" },
  "Uttara Ashadha": { r: "Sun", c: "Dhruva (Fixed)", m: "Permanent structures, foundations" }, "Shravana": { r: "Moon", c: "Chara (Movable)", m: "Travel, change, movement" },
  "Dhanishta": { r: "Mars", c: "Chara (Movable)", m: "Travel, change, movement" }, "Shatabhisha": { r: "Rahu", c: "Chara (Movable)", m: "Travel, change, movement" },
  "Purva Bhadrapada": { r: "Jupiter", c: "Ugra (Fierce)", m: "Battles, surgery, demolition" }, "Uttara Bhadrapada": { r: "Saturn", c: "Dhruva (Fixed)", m: "Permanent structures, foundations" },
  "Revati": { r: "Mercury", c: "Mridu (Soft)", m: "Arts, romance, friendships" }
};
// ============================================================================
// HORA & MUHURT EXTENDED ENGINE & UI (Matched to Reference Screenshots)
// ============================================================================

const PLANET_HI_NAMES = {
  Sun: 'Surya', Moon: 'Chandra', Mars: 'Mangal', Mercury: 'Budh',
  Jupiter: 'Guru', Venus: 'Shukra', Saturn: 'Shani'
};

/** Formats a fractional day (0.0 to 1.0) into HH:MM time string (24h or 12h) */
function fmtFracTime(frac, showAmPm = false) {
  if (frac === null || frac === undefined || isNaN(frac)) return '--:--';
  const totalMins = Math.round(norm360(frac * 360) * 4); // frac * 1440
  let h = Math.floor(totalMins / 60) % 24;
  let m = totalMins % 60;
  if (!showAmPm) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
  const ap = h >= 12 ? 'PM' : 'AM';
  let h12 = h % 12; if (h12 === 0) h12 = 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ap}`;
}

/** Calculates the 12 rising Lagna time intervals across a 24-hour day starting at sunrise */
function getDailyLagnas(jday, lat, lon, utcOff) {
  const lagnas = [];
  const res = calcSunriseSunset(jday, lat, lon, utcOff);
  const startJd = jday - (12 / 24) + res.sunrise; // Day starts at sunrise

  let currentSign = null;
  let currentStartFrac = null;

  for (let m = 0; m <= 1440; m += 2) { // 2-minute steps across 24h
    const currentJd = startJd + (m / 1440);
    const ascDeg = calcAscendant(currentJd, lat, lon, utcOff);
    const ayan = getAyanamsa(currentJd, BIRTH ? BIRTH.ayan : 'lahiri');
    const sidAsc = norm360(ascDeg - ayan);
    const signIdx = Math.floor(sidAsc / 30) % 12;

    const dayTimeFrac = (res.sunrise + (m / 1440)) % 1;

    if (currentSign === null) {
      currentSign = signIdx;
      currentStartFrac = dayTimeFrac;
    } else if (signIdx !== currentSign || m === 1440) {
      lagnas.push({
        signIndex: currentSign,
        signName: SIGNS[currentSign],
        startFrac: currentStartFrac,
        endFrac: dayTimeFrac,
        startTime: fmtFracTime(currentStartFrac),
        endTime: fmtFracTime(dayTimeFrac)
      });
      currentSign = signIdx;
      currentStartFrac = dayTimeFrac;
    }
  }
  return lagnas;
}

/** Calculates full day & night Hora list with details & personal alignment */
function getDetailedHoraList(jday, lat, lon, utcOff, birthAscSign, janmaNak) {
  const horas = getHora(jday, lat, lon, utcOff);
  return horas.map(h => {
    const lordHi = PLANET_HI_NAMES[h.lord] || h.lord;
    const insight = getPersonalHoraInsight(h.lord, birthAscSign || (BIRTH_ASC ? BIRTH_ASC.sign : 'Aries'), janmaNak || (BIRTH_PLANETS?.Moon?.nak));
    return {
      ...h,
      lordHi,
      startTime: fmtFracTime(h.start),
      endTime: fmtFracTime(h.end),
      status: insight.status,
      color: insight.color,
      taraSync: insight.navStr,
      purpose: insight.purpose,
      activities: insight.activities
    };
  });
}

/** Calculates Muhurt & sensitive time windows (Rahu Kaal, Abhijit, etc.) */
function getDetailedMuhurtList(jday, lat, lon, utcOff, moonNak) {
  const res = calcSunriseSunset(jday, lat, lon, utcOff);
  const dayLen = res.sunset - res.sunrise;
  const nextRise = calcSunriseSunset(jday + 1, lat, lon, utcOff).sunrise + 1;
  const dow = (Math.floor(jday + 0.5 + utcOff / 24) + 1) % 7; // 0=Sun

  const segSpan = dayLen / 8;
  const windowFor = (seg) => ({
    startFrac: res.sunrise + (seg - 1) * segSpan,
    endFrac: res.sunrise + seg * segSpan,
    startTime: fmtFracTime(res.sunrise + (seg - 1) * segSpan),
    endTime: fmtFracTime(res.sunrise + seg * segSpan)
  });

  const RAHU_SEG = { 0: 8, 1: 2, 2: 7, 3: 5, 4: 6, 5: 4, 6: 3 };
  const YAMA_SEG = { 0: 5, 1: 4, 2: 3, 3: 2, 4: 1, 5: 7, 6: 6 };
  const GULI_SEG = { 0: 7, 1: 6, 2: 5, 3: 4, 4: 3, 5: 2, 6: 1 };

  const abhijitLen = dayLen / 15;
  const abhijitStart = res.solNoon - abhijitLen / 2;
  const abhijitEnd = res.solNoon + abhijitLen / 2;

  const pradoshStart = res.sunset;
  const pradoshEnd = res.sunset + (2.25 / 24);

  const gandMoolNaks = ['Revati', 'Ashwini', 'Ashlesha', 'Magha', 'Jyeshta', 'Mula'];
  const isGandMool = gandMoolNaks.includes(moonNak);

  return [
    { name: 'Rahu Kalam', quality: 'Inauspicious', color: 'var(--rose)', ...windowFor(RAHU_SEG[dow]) },
    { name: 'Yama Ghanta', quality: 'Inauspicious', color: 'var(--rose)', ...windowFor(YAMA_SEG[dow]) },
    { name: 'Guli Kalam', quality: 'Inauspicious', color: 'var(--amber)', ...windowFor(GULI_SEG[dow]) },
    { name: 'Abhijit Muhurt', quality: 'Auspicious', color: 'var(--green)', startFrac: abhijitStart, endFrac: abhijitEnd, startTime: fmtFracTime(abhijitStart), endTime: fmtFracTime(abhijitEnd) },
    { name: 'Pradosh Kaal', quality: 'Auspicious', color: 'var(--cyan)', startFrac: pradoshStart, endFrac: pradoshEnd, startTime: fmtFracTime(pradoshStart), endTime: fmtFracTime(pradoshEnd) },
    { name: 'Gand Mool', quality: isGandMool ? 'Inauspicious' : 'Inactive', color: isGandMool ? 'var(--rose)' : 'var(--muted)', startTime: isGandMool ? 'All Night/Day' : 'None', endTime: '' }
  ];
}

/**
 * Generic forward-search transition finder: given valueFn(date) returning
 * a discrete comparable value (a Tithi number, Nakshatra index, etc.),
 * finds the next moment after `fromDate` where that value changes —
 * coarse 20-minute stepping to bracket the change, then bisection down
 * to sub-minute precision. Used to build the Panchang timeline strip's
 * transition markers (see renderPanchangTimelineSVG below).
 */
function findNextPanchangTransition(fromDate, valueFn, maxDays) {
  maxDays = maxDays || 3;
  const startVal = valueFn(fromDate);
  let lo = fromDate.getTime(), hi = lo;
  const stepMs = 20 * 60000;
  const limit = lo + maxDays * 86400000;
  let found = false;
  while (hi < limit) {
    hi += stepMs;
    if (valueFn(new Date(hi)) !== startVal) { found = true; break; }
    lo = hi;
  }
  if (!found) return null;
  for (let i = 0; i < 22; i++) {
    const mid = (lo + hi) / 2;
    if (valueFn(new Date(mid)) === startVal) lo = mid; else hi = mid;
  }
  return new Date(hi);
}

// Panchang value functions for findNextPanchangTransition — all derive
// straight from getPos(date)'s sidereal longitudes, matching exactly what
// showPanchang() itself already uses, so transition times stay consistent
// with the numbers shown elsewhere in the panel.
// NOTE: Karana here uses the correct classical half-Tithi formula
// (floor of the Moon-Sun angle / 6°) rather than the existing top-level
// getKarana(sunSid, moonSid), which resolves the exact half-Tithi and
// can't actually locate the real intra-day Karana changeover.
function panchangValueFns() {
  return {
    tithi: (d) => { const pos = getPos(d); return Math.floor(norm360(pos.Moon.sid - pos.Sun.sid) / 12) + 1; },
    nakshatra: (d) => { const pos = getPos(d); return Math.floor(norm360(pos.Moon.sid) / (360 / 27)); },
    yoga: (d) => { const pos = getPos(d); return Math.floor(norm360(pos.Sun.sid + pos.Moon.sid) / (360 / 27)); },
    karana: (d) => { const pos = getPos(d); return Math.floor(norm360(pos.Moon.sid - pos.Sun.sid) / 6); }
  };
}
const KARANA_NAMES_CYCLE = ['Kimstughna', 'Bava', 'Balava', 'Kaulava', 'Taitila', 'Garaja', 'Vanija', 'Vishti', 'Bava', 'Balava', 'Kaulava', 'Taitila', 'Garaja', 'Vanija', 'Vishti', 'Bava', 'Balava', 'Kaulava', 'Taitila', 'Garaja', 'Vanija', 'Vishti', 'Bava', 'Balava', 'Kaulava', 'Taitila', 'Garaja', 'Vanija', 'Vishti', 'Bava', 'Balava', 'Kaulava', 'Taitila', 'Garaja', 'Vanija', 'Vishti', 'Bava', 'Balava', 'Kaulava', 'Taitila', 'Garaja', 'Vanija', 'Vishti', 'Bava', 'Balava', 'Kaulava', 'Taitila', 'Garaja', 'Vanija', 'Vishti', 'Bava', 'Balava', 'Kaulava', 'Taitila', 'Garaja', 'Vanija', 'Vishti', 'Shakuni', 'Chatushpada', 'Naga'];
const YOGA_NAMES_27 = ['Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana', 'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti'];

// ============================================================================
// UNIFIED QUALITY COLOUR CODE  (used by the 24h Dial and the Timeline)
//   green = Auspicious  → profit, gain, good work
//   amber = Mixed       → routine / neutral work only
//   red   = Inauspicious→ loss, obstacles, avoid new or important work
// ============================================================================
const Q_COLORS = { good: '#00DD77', mixed: '#FFC84A', bad: '#FF4477' };
const Q_NAMES = { good: 'Auspicious', mixed: 'Mixed', bad: 'Inauspicious' };

/** Normalises any quality wording (Auspicious / Benefic / Good / Malefic / Neutral …) to 'good' | 'mixed' | 'bad'. */
function qNorm(t) {
  t = String(t || '').toLowerCase();
  if (/^(good|auspicious|benefic)/.test(t)) return 'good';
  if (/^(bad|inauspicious|malefic)/.test(t)) return 'bad';
  return 'mixed';
}

/** Tithi 1-30. Classical grouping: Rikta (4,9,14) & Amavasya = bad; Nanda-1, 6 and Ashtami = mixed; rest + Purnima = good. */
function tithiQuality(num) {
  if (num === 30) return 'bad';
  if (num === 15) return 'good';
  const n = num % 15;
  if ([4, 9, 14].includes(n)) return 'bad';
  if ([1, 6, 8].includes(n)) return 'mixed';
  return 'good';
}

/** Nakshatra index 0-26 (NAK_NAMES order) – driven by the existing P_NAKS class: Ugra/Tikshna = bad, Mixed = mixed, others good. */
function nakshatraQuality(idx) {
  const name = NAK_NAMES[((idx % 27) + 27) % 27];
  const key = name === 'Purva Bhadra' ? 'Purva Bhadrapada' : name === 'Uttara Bhadra' ? 'Uttara Bhadrapada' : name;
  const c = (P_NAKS[key] && P_NAKS[key].c) || '';
  if (/Ugra|Tikshna/.test(c)) return 'bad';
  if (/Mixed/.test(c)) return 'mixed';
  return 'good';
}

/** Yoga index 0-26 – straight from the existing P_YOGAS table. */
function yogaQuality(idx) {
  const y = P_YOGAS[((idx % 27) + 27) % 27];
  return y ? qNorm(y.t) : 'mixed';
}

/** Karana by name (timeline names → P_KARANAS names). Vishti/Bhadra = bad; Shakuni/Chatushpada/Naga/Kintughna = mixed. */
const KARANA_ALIAS = { Garaja: 'Gara', Kimstughna: 'Kintughna', Vishti: 'Vishti (Bhadra)' };
function karanaQuality(name) {
  const k = P_KARANAS.find(x => x.n === (KARANA_ALIAS[name] || name));
  return k ? qNorm(k.t) : 'mixed';
}

/** Choghadiya: Amrit/Shubh/Labh = good, Chal = mixed, Udveg/Kaal/Rog = bad (from getChogadiya's own type field). */
function chogQuality(c) {
  return c.type === 'Good' ? 'good' : c.type === 'Bad' ? 'bad' : 'mixed';
}

/** Small colour-key shown under the Dial and Timeline. */
function qualityLegendHTML() {
  const sw = (q, txt) => `<span style="display:inline-flex;align-items:center;gap:4px;margin:2px 10px 2px 0;"><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${Q_COLORS[q]}55;border:1px solid ${Q_COLORS[q]};"></span><span style="color:${Q_COLORS[q]};">${txt}</span></span>`;
  return `<div style="font-size:9.5px;text-align:left;line-height:1.6;margin-top:8px;">`
    + sw('good', 'Auspicious — profit, gain, good work')
    + sw('mixed', 'Mixed — routine work only')
    + sw('bad', 'Inauspicious — loss, avoid new / important work')
    + `</div>`;
}

/**
 * Gathers everything renderPanchangTimelineSVG needs for the window running
 * from today's sunrise to tomorrow's sunrise. Every row is a list of
 * segments {start, end, label, quality, realStart, realEnd}. Panchang rows
 * (Tithi/Nakshatra/Yoga/Karana) now capture EVERY change inside the window
 * (Karana changes ~4× a day), not just the first one.
 */
function getPanchangTimelineData(dateForDay, lat, lon, utcOff, horaList, chogList) {
  const jday = jd(dateForDay.getFullYear(), dateForDay.getMonth() + 1, dateForDay.getDate(), 12);
  const res = calcSunriseSunset(jday, lat, lon, utcOff);
  const nextRes = calcSunriseSunset(jday + 1, lat, lon, utcOff);
  const dayMidnight = new Date(dateForDay.getFullYear(), dateForDay.getMonth(), dateForDay.getDate(), 0, 0, 0);
  const fracToDate = (frac) => new Date(dayMidnight.getTime() + frac * 86400000);

  const winStart = fracToDate(res.sunrise);
  const winEnd = fracToDate(nextRes.sunrise + 1);
  const sunset = fracToDate(res.sunset);
  const total = winEnd.getTime() - winStart.getTime();
  const toWinFrac = (d) => (d.getTime() - winStart.getTime()) / total;

  const fns = panchangValueFns();
  function panchangRow(key, labelFn, qualFn) {
    const fn = fns[key];
    const segs = [];
    let cur = winStart, val = fn(cur), first = true;
    for (let guard = 0; guard < 8; guard++) {
      const nxt = findNextPanchangTransition(cur, fn, (winEnd - cur) / 86400000);
      const inWin = !!nxt && nxt < winEnd;
      segs.push({ start: cur, end: inWin ? nxt : winEnd, label: labelFn(val), quality: qualFn(val), realStart: !first, realEnd: inWin });
      if (!inWin) break;
      cur = nxt; val = fn(nxt); first = false;
    }
    return segs;
  }

  const tithiNames = ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi'];
  const tithiLabel = (num) => {
    if (num === 15) return 'Purnima';
    if (num === 30) return 'Amavasya';
    return `${tithiNames[(num - 1) % 15]}, ${num <= 15 ? 'Shukla' : 'Krishna'}`;
  };
  const kName = (i) => KARANA_NAMES_CYCLE[i % KARANA_NAMES_CYCLE.length];

  const atFrac = (f) => new Date(dayMidnight.getTime() + f * 86400000);
  const chogSegs = (chogList || []).map(c => ({ start: atFrac(c.start), end: atFrac(c.end), label: c.name, quality: chogQuality(c), realStart: true, realEnd: true }));
  const horaSegs = (horaList || []).map(h => ({ start: atFrac(h.start), end: atFrac(h.end), label: h.lordHi, quality: qNorm(h.status), realStart: true, realEnd: true }));

  return {
    winStart, winEnd, sunrise: winStart, sunset, nextSunrise: winEnd,
    dow: getVara(jday),
    toWinFrac,
    rows: [
      { key: 'tithi', label: 'Tithi', segs: panchangRow('tithi', tithiLabel, tithiQuality) },
      { key: 'nakshatra', label: 'Nakshatra', segs: panchangRow('nakshatra', (i) => NAK_NAMES[i], nakshatraQuality) },
      { key: 'yoga', label: 'Yoga', segs: panchangRow('yoga', (i) => (P_YOGAS[i % 27] || P_YOGAS[0]).n, yogaQuality) },
      { key: 'karana', label: 'Karana', segs: panchangRow('karana', kName, (i) => karanaQuality(kName(i))) },
      { key: 'choghadiya', label: 'Choghadiya', segs: chogSegs },
      { key: 'hora', label: 'Hora', segs: horaSegs }
    ]
  };
}

/**
 * Colour-coded Panchang timeline (sunrise → next sunrise).
 * Rows: Tithi / Nakshatra / Yoga / Karana / Choghadiya / Hora. Every block is
 * tinted green / amber / red by quality, shows its name plus when it ends (or
 * its start–end), and has a hover tooltip. Row names sit in a fixed left
 * column so they stay visible while the chart scrolls sideways.
 */
function renderPanchangTimelineSVG(data, nowDate) {
  window.__tlClipSeq = window.__tlClipSeq || 0;
  const PX_H = 58, ROW_H = 44, HEAD = 58, FOOT = 8, LABEL_W = 82, PAD_R = 12;
  const total = data.winEnd.getTime() - data.winStart.getTime();
  const plotW = Math.round((total / 3600000) * PX_H);
  const rows = data.rows;
  const bodyH = rows.length * ROW_H;
  const H = HEAD + bodyH + FOOT;
  const x = (f) => f * plotW;
  const hm = (d) => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  const FONT = 'Arial,sans-serif';

  // ---- fixed label column ----
  let lab = `<svg width="${LABEL_W}" height="${H}" viewBox="0 0 ${LABEL_W} ${H}" xmlns="http://www.w3.org/2000/svg" style="flex:none;font-family:${FONT};">`;
  rows.forEach((r, i) => {
    const ry = HEAD + i * ROW_H;
    lab += `<text x="6" y="${ry + ROW_H / 2 + 4}" font-size="10.5" font-weight="bold" fill="#E6C766">${r.label}</text>`;
    lab += `<line x1="0" y1="${ry + ROW_H}" x2="${LABEL_W}" y2="${ry + ROW_H}" stroke="#2a2a44" stroke-width="0.5"/>`;
  });
  lab += `</svg>`;

  // ---- scrolling plot ----
  let svg = `<svg width="${plotW + PAD_R}" height="${H}" viewBox="0 0 ${plotW + PAD_R} ${H}" xmlns="http://www.w3.org/2000/svg" style="font-family:${FONT};">`;
  const sunsetF = Math.max(0, Math.min(1, data.toWinFrac(data.sunset)));
  svg += `<rect x="0" y="${HEAD}" width="${x(sunsetF)}" height="${bodyH}" fill="#C8A84B" opacity="0.06"/>`;
  svg += `<rect x="${x(sunsetF)}" y="${HEAD}" width="${plotW - x(sunsetF)}" height="${bodyH}" fill="#000" opacity="0.22"/>`;

  // hour axis + faint vertical grid at real clock hours
  const firstHour = new Date(data.winStart); firstHour.setMinutes(0, 0, 0); firstHour.setHours(firstHour.getHours() + 1);
  for (let t = firstHour.getTime(); t < data.winEnd.getTime(); t += 3600000) {
    const gx = x((t - data.winStart.getTime()) / total);
    const hr = new Date(t).getHours();
    const mid = hr === 0;
    svg += `<line x1="${gx}" y1="${HEAD - 6}" x2="${gx}" y2="${HEAD}" stroke="${mid ? '#C8A84B' : '#6a6a8a'}" stroke-width="0.8"/>`;
    svg += `<line x1="${gx}" y1="${HEAD}" x2="${gx}" y2="${HEAD + bodyH}" stroke="${mid ? '#C8A84B' : '#ffffff'}" stroke-width="0.5" opacity="${mid ? 0.5 : 0.07}"/>`;
    svg += `<text x="${gx}" y="${HEAD - 10}" font-size="9" fill="${mid ? '#C8A84B' : '#8f8fb0'}" text-anchor="middle">${(hr % 12 || 12)}${hr < 12 ? 'a' : 'p'}</text>`;
  }
  svg += `<line x1="0" y1="${HEAD}" x2="${plotW}" y2="${HEAD}" stroke="#2a2a44" stroke-width="1"/>`;

  // sunrise / sunset / next sunrise
  svg += `<text x="2" y="16" font-size="13">☀️</text><text x="2" y="30" font-size="9" fill="#C8A84B" font-weight="bold">${hm(data.sunrise)}</text>`;
  svg += `<text x="${x(sunsetF)}" y="16" font-size="13" text-anchor="middle">🌇</text><text x="${x(sunsetF)}" y="30" font-size="9" fill="#a78bfa" font-weight="bold" text-anchor="middle">${hm(data.sunset)}</text>`;
  svg += `<text x="${plotW}" y="16" font-size="13" text-anchor="end">☀️</text><text x="${plotW}" y="30" font-size="9" fill="#C8A84B" font-weight="bold" text-anchor="end">${hm(data.nextSunrise)}</text>`;

  // rows
  rows.forEach((r, i) => {
    const ry = HEAD + i * ROW_H;
    svg += `<line x1="0" y1="${ry + ROW_H}" x2="${plotW}" y2="${ry + ROW_H}" stroke="#2a2a44" stroke-width="0.5"/>`;
    const fs = r.key === 'hora' ? 9 : 10.5;
    r.segs.forEach(s => {
      const f1 = Math.max(0, data.toWinFrac(s.start)), f2 = Math.min(1, data.toWinFrac(s.end));
      if (f2 <= f1) return;
      const sx = x(f1), sw = x(f2) - sx;
      const col = Q_COLORS[s.quality] || Q_COLORS.mixed;
      let sub;
      if (s.realStart && s.realEnd) sub = `${hm(s.start)}–${hm(s.end)}`;
      else if (!s.realStart && s.realEnd) sub = `till ${hm(s.end)}`;
      else if (s.realStart && !s.realEnd) sub = `from ${hm(s.start)}`;
      else sub = 'whole span';
      const id = 'tlc' + (++window.__tlClipSeq);
      svg += `<g><title>${r.label}: ${s.label} · ${sub} · ${Q_NAMES[s.quality]}</title>`;
      svg += `<rect x="${(sx + 0.5).toFixed(1)}" y="${ry + 3}" width="${Math.max(0, sw - 1).toFixed(1)}" height="${ROW_H - 6}" rx="3" fill="${col}" fill-opacity="0.22" stroke="${col}" stroke-opacity="0.75" stroke-width="0.8"/>`;
      svg += `<clipPath id="${id}"><rect x="${sx.toFixed(1)}" y="${ry + 3}" width="${Math.max(0, sw - 2).toFixed(1)}" height="${ROW_H - 6}"/></clipPath>`;
      svg += `<g clip-path="url(#${id})"><text x="${(sx + 5).toFixed(1)}" y="${ry + ROW_H / 2 - 1}" font-size="${fs}" font-weight="bold" fill="${col}">${s.label}</text>`;
      svg += `<text x="${(sx + 5).toFixed(1)}" y="${ry + ROW_H / 2 + 10}" font-size="7.5" fill="#9a9abb">${sub}</text></g></g>`;
    });
  });

  // "now" marker
  if (nowDate) {
    const nf = data.toWinFrac(nowDate);
    if (nf >= 0 && nf <= 1) {
      svg += `<line x1="${x(nf)}" y1="${HEAD - 6}" x2="${x(nf)}" y2="${HEAD + bodyH}" stroke="#3AF0FF" stroke-width="1.5" stroke-dasharray="3,2"/>`;
      svg += `<circle cx="${x(nf)}" cy="${HEAD - 6}" r="3.5" fill="#3AF0FF"/>`;
    }
  }
  svg += `</svg>`;

  return `<div style="display:flex;align-items:flex-start;text-align:left;">${lab}<div style="overflow-x:auto;flex:1;min-width:0;">${svg}</div></div>`;
}

/**
 * Three-ring 24h dial. `rings` = [{ rOut, rIn, fs, lanes?, items:[{startFrac,endFrac,label,quality,tip}] }]
 * listed outermost → innermost. A ring with `lanes:true` splits into sub-lanes
 * where windows overlap (Muhurat windows such as Rahu Kalam / Dur Muhurt can).
 * Fractions are fractions of a calendar day; values > 1 wrap past midnight.
 */
function renderMultiRingDialSVG(rings, nowFrac, centerText) {
  const S = 400, CX = 200, CY = 200, R_RIM = 172, R_CORE = 42;
  const pt = (r, deg) => { const a = deg * Math.PI / 180; return [CX + r * Math.sin(a), CY - r * Math.cos(a)]; };
  const n2 = (v) => v.toFixed(2);
  let svg = `<svg viewBox="0 0 ${S} ${S}" width="100%" xmlns="http://www.w3.org/2000/svg" style="max-width:420px;font-family:Arial,sans-serif;">`;
  svg += `<circle cx="${CX}" cy="${CY}" r="${R_RIM}" fill="rgba(20,20,30,0.85)" stroke="#C8A84B" stroke-width="1.5"/>`;

  for (let h = 0; h < 24; h++) {
    const deg = h * 15, major = h % 3 === 0;
    const [x1, y1] = pt(R_RIM, deg), [x2, y2] = pt(R_RIM + (major ? 7 : 4), deg);
    svg += `<line x1="${n2(x1)}" y1="${n2(y1)}" x2="${n2(x2)}" y2="${n2(y2)}" stroke="#C8A84B" stroke-width="${major ? 1.5 : 0.7}" opacity="0.75"/>`;
    if (major) {
      const [tx, ty] = pt(R_RIM + 18, deg);
      svg += `<text x="${n2(tx)}" y="${n2(ty + 3)}" font-size="8" fill="#C8A84B" text-anchor="middle">${h % 12 === 0 ? 12 : h % 12}${h >= 12 ? 'PM' : 'AM'}</text>`;
    }
  }

  rings.forEach(ring => {
    svg += `<circle cx="${CX}" cy="${CY}" r="${ring.rOut}" fill="rgba(12,12,22,0.92)" stroke="#2a2a44" stroke-width="1"/>`;
    const th = ring.rOut - ring.rIn;
    const items = ring.items.filter(it => isFinite(it.startFrac) && isFinite(it.endFrac) && it.endFrac > it.startFrac).map(it => Object.assign({}, it));
    let laneCount = 1;
    if (ring.lanes) {
      const laneEnds = [];
      items.sort((a, b) => a.startFrac - b.startFrac).forEach(it => {
        let l = laneEnds.findIndex(e => it.startFrac >= e - 1e-6);
        if (l === -1) { l = laneEnds.length; laneEnds.push(0); }
        laneEnds[l] = it.endFrac; it.lane = l;
      });
      laneCount = Math.max(1, laneEnds.length);
    }
    items.forEach(it => {
      const overlaps = laneCount > 1 && items.some(o => o !== it && o.startFrac < it.endFrac && o.endFrac > it.startFrac);
      const lanesHere = overlaps ? laneCount : 1;     // stand-alone windows keep the full ring thickness
      const lane = overlaps ? (it.lane || 0) : 0;
      const laneTh = th / lanesHere;
      const rO = ring.rOut - lane * laneTh - 0.5, rI = ring.rOut - (lane + 1) * laneTh + 0.5;
      const d1 = it.startFrac * 360, d2 = it.endFrac * 360;
      const [ox1, oy1] = pt(rO, d1), [ox2, oy2] = pt(rO, d2), [ix2, iy2] = pt(rI, d2), [ix1, iy1] = pt(rI, d1);
      const large = (d2 - d1) > 180 ? 1 : 0;
      const col = Q_COLORS[it.quality] || Q_COLORS.mixed;
      svg += `<g><title>${it.tip || it.label}</title><path d="M ${n2(ox1)} ${n2(oy1)} A ${rO} ${rO} 0 ${large} 1 ${n2(ox2)} ${n2(oy2)} L ${n2(ix2)} ${n2(iy2)} A ${rI} ${rI} 0 ${large} 0 ${n2(ix1)} ${n2(iy1)} Z" fill="${col}" fill-opacity="0.30" stroke="${col}" stroke-opacity="0.9" stroke-width="0.8"/>`;
      // radial label — only if it physically fits
      const fs = ring.fs || 8, rm = (rO + rI) / 2, mid = (d1 + d2) / 2;
      const arcW = (d2 - d1) * Math.PI / 180 * rm;
      const textLen = String(it.label).length * fs * 0.58;
      if (textLen <= (rO - rI) - 3 && arcW >= fs + 1.5) {
        const [tx, ty] = pt(rm, mid);
        let rot = mid - 90; if (((mid % 360) + 360) % 360 > 180) rot += 180;
        svg += `<text x="${n2(tx)}" y="${n2(ty)}" dy=".35em" font-size="${fs}" font-weight="bold" fill="${col}" text-anchor="middle" transform="rotate(${n2(rot)} ${n2(tx)} ${n2(ty)})">${it.label}</text>`;
      }
      svg += `</g>`;
    });
  });

  svg += `<circle cx="${CX}" cy="${CY}" r="${R_CORE}" fill="rgba(6,6,14,0.97)" stroke="#2a2a44" stroke-width="1"/>`;
  const na = ((nowFrac % 1) + 1) % 1 * 360;
  const [nx, ny] = pt(rings[0] ? rings[0].rOut : R_RIM, na);
  svg += `<line x1="${CX}" y1="${CY}" x2="${n2(nx)}" y2="${n2(ny)}" stroke="#3AF0FF" stroke-width="2" stroke-dasharray="3,2"/>`;
  svg += `<circle cx="${n2(nx)}" cy="${n2(ny)}" r="4" fill="#3AF0FF"/><circle cx="${CX}" cy="${CY}" r="4" fill="#C8A84B"/>`;
  if (centerText) svg += `<text x="${CX}" y="${CY + 20}" font-size="9" font-weight="bold" fill="#C8A84B" text-anchor="middle">${centerText}</text>`;
  svg += `</svg>`;
  return svg;
}

function render24hDialSVG(items, currentFrac = 0.5, title = "24-Hour Wheel") {
  const W = 320, H = 320, CX = 160, CY = 160, R_OUT = 140, R_IN = 70;
  let svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="background:transparent; font-family:Arial, sans-serif;">`;

  // Outer Rim Background
  svg += `<circle cx="${CX}" cy="${CY}" r="${R_OUT}" fill="rgba(20,20,30,0.85)" stroke="var(--gold)" stroke-width="1.5"/>`;
  svg += `<circle cx="${CX}" cy="${CY}" r="${R_IN}" fill="rgba(10,10,20,0.95)" stroke="var(--border2)" stroke-width="1"/>`;

  // 24 Hour Markings around outer rim
  for (let h = 0; h < 24; h++) {
    const angle = (h * 15 - 90) * Math.PI / 180;
    const x1 = CX + (R_OUT - 6) * Math.cos(angle);
    const y1 = CY + (R_OUT - 6) * Math.sin(angle);
    const x2 = CX + R_OUT * Math.cos(angle);
    const y2 = CY + R_OUT * Math.sin(angle);
    svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--gold)" stroke-width="${h % 3 === 0 ? 1.5 : 0.6}" opacity="0.7"/>`;
    if (h % 3 === 0) {
      const tx = CX + (R_OUT + 10) * Math.cos(angle);
      const ty = CY + (R_OUT + 10) * Math.sin(angle);
      svg += `<text x="${tx}" y="${ty + 3}" font-size="7" fill="var(--gold)" text-anchor="middle">${h % 12 === 0 ? 12 : h % 12}${h >= 12 ? 'PM' : 'AM'}</text>`;
    }
  }

  // Draw Sectors
  items.forEach(it => {
    const sAngle = (it.startFrac * 360 - 90) * Math.PI / 180;
    const eAngle = (it.endFrac * 360 - 90) * Math.PI / 180;
    const mAngle = (sAngle + eAngle) / 2;

    const x1_in = CX + R_IN * Math.cos(sAngle), y1_in = CY + R_IN * Math.sin(sAngle);
    const x1_out = CX + R_OUT * Math.cos(sAngle), y1_out = CY + R_OUT * Math.sin(sAngle);
    const x2_out = CX + R_OUT * Math.cos(eAngle), y2_out = CY + R_OUT * Math.sin(eAngle);
    const x2_in = CX + R_IN * Math.cos(eAngle), y2_in = CY + R_IN * Math.sin(eAngle);

    const largeArc = (it.endFrac - it.startFrac) > 0.5 ? 1 : 0;
    const pathD = `M ${x1_in} ${y1_in} L ${x1_out} ${y1_out} A ${R_OUT} ${R_OUT} 0 ${largeArc} 1 ${x2_out} ${y2_out} L ${x2_in} ${y2_in} A ${R_IN} ${R_IN} 0 ${largeArc} 0 ${x1_in} ${y1_in} Z`;

    const secColor = it.color || (it.quality === 'Auspicious' || it.quality === 'Good' ? '#00DD77' : it.quality === 'Inauspicious' || it.quality === 'Bad' ? '#FF4477' : '#FFD700');

    svg += `<path d="${pathD}" fill="${secColor}" fill-opacity="0.25" stroke="${secColor}" stroke-width="0.8"/>`;

    // Sector Label
    const tx = CX + ((R_IN + R_OUT) / 2) * Math.cos(mAngle);
    const ty = CY + ((R_IN + R_OUT) / 2) * Math.sin(mAngle);
    const label = it.label || it.name || it.lordHi || it.lord || '';
    svg += `<text x="${tx}" y="${ty + 3}" font-size="7.5" font-weight="bold" fill="${secColor}" text-anchor="middle">${label}</text>`;
  });

  // Current Time Pointer
  const nowAngle = (currentFrac * 360 - 90) * Math.PI / 180;
  const px = CX + R_OUT * Math.cos(nowAngle);
  const py = CY + R_OUT * Math.sin(nowAngle);
  svg += `<line x1="${CX}" y1="${CY}" x2="${px}" y2="${py}" stroke="var(--cyan)" stroke-width="2" stroke-dasharray="3,2"/>`;
  svg += `<circle cx="${px}" cy="${py}" r="4" fill="var(--cyan)"/>`;
  svg += `<circle cx="${CX}" cy="${CY}" r="5" fill="var(--gold)"/>`;

  svg += `<text x="${CX}" y="${CY + 3}" font-size="8" font-weight="bold" fill="var(--gold)" text-anchor="middle">${title}</text>`;
  svg += `</svg>`;
  return svg;
}
// ============================================================================
// HORA & PANCHANG PANEL DISPLAY ENGINE
// ============================================================================

window.PANCHANG_UI_TAB = 'panchang'; // 'panchang' | 'muhurt' | 'choghadiya' | 'hora' | 'lagna'



function showPanchang(dateOverride) {
  if (!BIRTH_PLANETS) { alert('Calculate birth details first'); return; }
  if (dateOverride) window.PANCHANG_UI_DATE = new Date(dateOverride);

  const d = window.PANCHANG_UI_DATE || TODAY;
  if (!(d instanceof Date) || isNaN(d.getTime())) {
    document.getElementById('conjList').innerHTML = '<div class="pred-item" style="color:var(--rose);padding:12px;">That date isn\'t valid — pick a different one.</div>';
    return;
  }
  const jday = jd(d.getFullYear(), d.getMonth() + 1, d.getDate(), 12);
  const p = getPos(d);
  // Dates far outside the ephemeris's supported range (or any other position-fetch
  // failure) come back with missing/NaN planet data — bail out here with a clear
  // message instead of crashing deeper in the function on `undefined.t`.
  if (!p || !p.Sun || !p.Moon || isNaN(p.Sun.sid) || isNaN(p.Moon.sid)) {
    document.getElementById('conjList').innerHTML = '<div class="pred-item" style="color:var(--rose);padding:12px;">Could not compute planetary positions for ' + fmtDay(d) + ' — it may be outside the supported ephemeris range. Try a date closer to today.</div>';
    return;
  }

  // ---- Core Panchang calculations ----
  // getPos(d) is sampled at 12:00 UTC, not the clock time shown by other tabs.
  const selectedKarana = window.JANMA_KARANA.calculate(p.Sun.sid, p.Moon.sid);
  const tithi = {num:selectedKarana.tithi, phase:selectedKarana.paksha, name:selectedKarana.tithiName};
  const vara = getVara(jday);
  const yogaIdxRaw = getYoga(p.Sun.sid, p.Moon.sid) - 1;
  const yogaIdx = isNaN(yogaIdxRaw) ? 0 : Math.max(0, Math.min(yogaIdxRaw, 26));
  const varaNames = ['Sunday (Ravi)', 'Monday (Som)', 'Tuesday (Mangal)', 'Wednesday (Budh)', 'Thursday (Guru)', 'Friday (Shukra)', 'Saturday (Shani)'];
  const yData = P_YOGAS[yogaIdx] || P_YOGAS[0];
  const kData = P_KARANAS.find(k=>k.n===selectedKarana.name || (selectedKarana.name==='Kimstughna'&&k.n==='Kintughna') || (selectedKarana.name==='Vishti'&&k.n.startsWith('Vishti'))) || {n:selectedKarana.name,t:'Mixed'};
  const yCol = yData.t === 'Auspicious' ? 'var(--green)' : yData.t === 'Mixed' ? 'var(--gold)' : 'var(--rose)';
  const kCol = kData.t === 'Auspicious' ? 'var(--green)' : kData.t === 'Mixed' ? 'var(--gold)' : 'var(--rose)';

  // ---- Sunrise/Sunset + Day/Night length + Ishtkaal ----
  let res, dH = 0, dM = 0, dS = 0, nH = 0, nM = 0, nS = 0, ishtG = 0, ishtP = 0;
  try {
    res = calcSunriseSunset(jday, BIRTH.lat, BIRTH.lon, BIRTH.utcOff);
    const dayLen = (res.sunset - res.sunrise) * 24;
    dH = Math.floor(dayLen); dM = Math.floor((dayLen - dH) * 60); dS = Math.round((dayLen - dH - dM / 60) * 3600);
    const nextRise = calcSunriseSunset(jday + 1, BIRTH.lat, BIRTH.lon, BIRTH.utcOff).sunrise + 1;
    const nightLen = (nextRise - res.sunset) * 24;
    nH = Math.floor(nightLen); nM = Math.floor((nightLen - nH) * 60); nS = Math.round((nightLen - nH - nM / 60) * 3600);
    const nowFracIsht = (d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600) / 24;
    let elapsed = nowFracIsht - res.sunrise; if (elapsed < 0) elapsed += 1;
    const ishtkaalGhati = elapsed * 24 * 2.5; // 60 ghati = 24h -> 1h = 2.5 ghati
    ishtG = Math.floor(ishtkaalGhati); ishtP = Math.floor((ishtkaalGhati - ishtG) * 60);
  } catch (e) { res = { sunrise: 0.25, sunset: 0.75 }; }

  // ---- Samvatsara / Era years (approximate — Gregorian-year-based) ----
  const gy = d.getFullYear();
  const vikram = gy + 57;
  const saka = gy - 78;
  const kali = gy + 3101;

  // ---- Ritu (season) & Ayana, from the sidereal Sun's tropical-equivalent longitude ----
  const tropSun = norm360(p.Sun.sid + getAyanamsa(jday, BIRTH.ayan));
  const ayana = (tropSun >= 270 || tropSun < 90) ? 'Uttarayana' : 'Dakshinayana';
  const rituMap = ['Vasanta', 'Grishma', 'Varsha', 'Sharad', 'Hemanta', 'Shishir'];
  const ritu = rituMap[Math.floor(norm360(tropSun) / 60)] || 'Unknown';

  // ---- Amanta / Purnimanta month names ----
  const maasNames = ["Chaitra", "Vaisakha", "Jyeshtha", "Ashadha", "Shravan", "Bhadrapada", "Ashwin", "Kartik", "Margashirsha", "Pausha", "Magha", "Phalguna"];
  const amavasyant = maasNames[Math.floor(norm360(p.Sun.sid) / 30)] || 'Unknown';
  const purnimant = tithi.phase === 'Krishna' ? maasNames[(Math.floor(norm360(p.Sun.sid) / 30) + 1) % 12] : amavasyant;

  // ---- Anand Adi 29 Yogas (day-of-week + Moon Nakshatra combination) ----
  const anandYogas = ["Anand", "Kaaldhand", "Dhoomr", "Dhatha", "Saumya", "Dhwanksh", "Dwaj", "Srivatsa", "Vajra", "Mudgar", "Chatrak", "Mitra", "Maanas", "Padma", "Lumbaka", "Utpaat", "Mrityu", "Kaan", "Siddhi", "Shubh", "Amrut", "Musal", "Gadh", "Kunjara", "Raakshas", "Char", "Sthir", "Vardhamaan", "Vajra Musal"];
  const anandMap = {
    "Sun": ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Abhijit", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati", "Ashwini"],
    "Mon": ["Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Abhijit", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati", "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira"],
    "Tue": ["Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Abhijit", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati", "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha"],
    "Wed": ["Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Abhijit", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati", "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta"],
    "Thu": ["Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Abhijit", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati", "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha"],
    "Fri": ["Uttara Ashadha", "Abhijit", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati", "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha"],
    "Sat": ["Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati", "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Abhijit", "Shravana", "Dhanishta", "Shatabhisha"]
  };
  let curAnand = "None";
  const dayAbbr = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][vara];
  const dnaks = anandMap[dayAbbr];
  if (dnaks) { const naIdx = dnaks.indexOf(p.Moon.nak); if (naIdx !== -1) curAnand = anandYogas[naIdx]; }

  // ---- Vrat/Festival detection for this date ----
  let vratFestivalHTML = '';
  try {
    if (window.VRAT_FESTIVAL_ENGINE) {
      const vfResult = window.VRAT_FESTIVAL_ENGINE.detect({ tithiNum: tithi.num, weekday: vara, nakshatra: p.Moon.nak, maasName: amavasyant });
      vratFestivalHTML = window.VRAT_FESTIVAL_ENGINE.renderHTML(vfResult);
    }
  } catch (e) { console.error('Vrat/Festival detection failed:', e); }

  // ---- Day-spanning Hora / Choghadiya / Muhurt / Lagna lists ----
  const horaList = getDetailedHoraList(jday, BIRTH.lat, BIRTH.lon, BIRTH.utcOff, BIRTH_ASC?.sign, p.Moon?.nak);
  const chogList = getChogadiya(jday, BIRTH.lat, BIRTH.lon, BIRTH.utcOff) || [];
  const muhurtList = getDetailedMuhurtList(jday, BIRTH.lat, BIRTH.lon, BIRTH.utcOff, p.Moon?.nak);
  const lagnaList = getDailyLagnas(jday, BIRTH.lat, BIRTH.lon, BIRTH.utcOff);

  // Dur Muhurt: divides sunrise-to-sunset into 15 equal parts; specific
  // segments (by weekday) are inauspicious "Dur Muhurt" windows.
  const durSegments = { 0: [14], 1: [9, 12], 2: [4, 11], 3: [8], 4: [10, 14], 5: [4, 8], 6: [2] };
  const dMuhurts = durSegments[vara] || [];

  if (res && res.sunrise !== undefined && res.sunset !== undefined) {
    const dayMuhurtSpan = (res.sunset - res.sunrise) / 15;
    dMuhurts.forEach(seg => {
      const sTime = res.sunrise + (seg - 1) * dayMuhurtSpan;
      const eTime = res.sunrise + seg * dayMuhurtSpan;
      muhurtList.push({ name: 'Dur Muhurt', quality: 'Inauspicious', color: 'var(--rose)', startFrac: sTime, endFrac: eTime, startTime: fmtFracTime(sTime), endTime: fmtFracTime(eTime) });
    });
  }

  const nowFrac = (d.getHours() + d.getMinutes() / 60) / 24;
  const activeTab = window.PANCHANG_UI_TAB || 'panchang';

  const el = document.getElementById('conjList');
  const pDateIso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const isToday = !window.PANCHANG_UI_DATE;
  const pBtnStyle = 'background:rgba(58,240,255,0.08);border:1px solid rgba(58,240,255,0.3);color:var(--cyan);border-radius:3px;padding:3px 7px;font-size:9px;cursor:pointer;white-space:nowrap;';

  // 1. Date Navigation Bar
  const panchangDateBar = `
    <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px 10px;margin:0 10px 6px 10px;background:rgba(58,240,255,0.05);border:1px solid rgba(58,240,255,0.2);border-radius:6px;">
      <input type="date" id="panchangDateInput" value="${pDateIso}" onchange="window.setPanchangDateFromInput(this)" style="background:var(--panel2,#1a1a2e);color:var(--text);border:1px solid var(--border);border-radius:3px;padding:3px 6px;font-size:10px;">
      <div style="display:flex;gap:3px;"><button onclick="window.shiftPanchangDate(-1,'day')" title="Previous day" style="${pBtnStyle}">◀ Day</button><button onclick="window.shiftPanchangDate(1,'day')" title="Next day" style="${pBtnStyle}">Day ▶</button></div>
      <div style="display:flex;gap:3px;"><button onclick="window.shiftPanchangDate(-1,'week')" title="Previous week" style="${pBtnStyle}">◀ Week</button><button onclick="window.shiftPanchangDate(1,'week')" title="Next week" style="${pBtnStyle}">Week ▶</button></div>
      <div style="display:flex;gap:3px;"><button onclick="window.shiftPanchangDate(-1,'month')" title="Previous month" style="${pBtnStyle}">◀ Month</button><button onclick="window.shiftPanchangDate(1,'month')" title="Next month" style="${pBtnStyle}">Month ▶</button></div>
      <div style="display:flex;gap:3px;"><button onclick="window.shiftPanchangDate(-1,'year')" title="Previous year" style="${pBtnStyle}">◀ Year</button><button onclick="window.shiftPanchangDate(1,'year')" title="Next year" style="${pBtnStyle}">Year ▶</button></div>
      <button onclick="window.resetPanchangToToday()" title="Jump back to today" style="${pBtnStyle}margin-left:auto;border-color:var(--gold);color:var(--gold);">⦿ Today</button>
    </div>`;

  // 2. Sub-Tab Bar
  const tabBtn = (id, label, icon) => `
    <button onclick="window.switchHoraTab('${id}')" style="padding:5px 10px;font-size:10px;font-weight:bold;border-radius:4px;cursor:pointer;border:1px solid ${activeTab === id ? 'var(--gold)' : 'var(--border2)'};background:${activeTab === id ? 'rgba(200,168,75,0.2)' : 'rgba(0,0,0,0.3)'};color:${activeTab === id ? 'var(--gold2)' : 'var(--muted)'};">
      ${icon} ${label}
    </button>`;

  const tabContainer = `
    <div style="display:flex;gap:6px;overflow-x:auto;padding:0 10px 10px 10px;">
      ${tabBtn('panchang', 'Panchang', '🕉')}
      ${tabBtn('hora', 'Hora', '⏳')}
      ${tabBtn('choghadiya', 'Choghadiya', '🌤')}
      ${tabBtn('muhurt', 'Muhurt', '🎯')}
      
      
      ${tabBtn('lagna', 'Lagna', '☸')}
      ${tabBtn('dial', '24h Dial', '⭕')}
      ${tabBtn('timeline', 'Timeline', '📊')}
    </div>`;

  // 3. Render Active Tab Content
  let tabContentHTML = '';

  if (activeTab === 'panchang') {
    tabContentHTML = `
      <div class="conj-item" style="border-left-color:var(--cyan);">
        <h3 style="color:var(--cyan);margin:0 0 8px 0;">🌟 Panchang Overview${isToday ? ' (Today)' : ' — ' + fmtDay(d)}</h3>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:0 14px;font-size:10.5px;line-height:1.7;">
          <div>
            <strong style="color:var(--text);">Date:</strong> <span style="color:var(--muted)">${fmtFull(d)}</span><br>
            <strong style="color:var(--text);">Vaara:</strong> <span style="color:var(--gold2)">${varaNames[vara]}</span><br>
            <strong style="color:var(--text);">Tithi:</strong> <span style="color:var(--cyan)">${tithi.num} - ${tithi.name}</span><br>
            <strong style="color:var(--text);">Paksha:</strong> <span style="color:var(--cyan)">${tithi.phase}</span><br>
            <strong style="color:var(--text);">Nakshatra:</strong> <span style="color:var(--gold)">${p.Moon.nak}</span> <span style="color:var(--muted);font-size:9px;">(Pada ${p.Moon.pada} · Navamsha Rashi ${navamshaRashiNum(p.Moon.sid != null ? p.Moon.sid : (p.Moon.sn || 0) * 30 + parseFloat(p.Moon.deg || 0))})</span><br>
            <strong style="color:var(--text);">Yoga:</strong> <span style="color:${yCol}">${yogaIdx + 1}. ${yData.n}</span> <span style="font-size:9px;background:${yCol}22;color:${yCol};padding:1px 4px;border-radius:2px;">${yData.t}</span><br>
            <strong style="color:var(--text);">Karana (12:00 UTC sample):</strong> <span style="color:${kCol}">${selectedKarana.name} · ${selectedKarana.position}/60</span> <span style="font-size:9px;background:${kCol}22;color:${kCol};padding:1px 4px;border-radius:2px;">${kData.t}</span><br>
            <strong style="color:var(--text);">Anand Adi Yoga:</strong> <span style="color:var(--gold)">${curAnand}</span>
          </div>
          <div>
            <strong style="color:var(--text);">Month (Amanta):</strong> <span style="color:var(--text)">${amavasyant}</span><br>
            <strong style="color:var(--text);">Month (Purnimanta):</strong> <span style="color:var(--text)">${purnimant}</span><br>
            <strong style="color:var(--text);">Sun Zodiac:</strong> <span style="color:var(--gold2)">${p.Sun.sign}</span><br>
            <strong style="color:var(--text);">Moon Zodiac:</strong> <span style="color:var(--gold2)">${p.Moon.sign}</span><br>
            <strong style="color:var(--text);">Ritu:</strong> <span style="color:var(--text)">${ritu}</span><br>
            <strong style="color:var(--text);">Ayana:</strong> <span style="color:var(--text)">${ayana}</span><br>
            <strong style="color:var(--text);">Ishtkaal:</strong> <span style="color:var(--muted)">${ishtG} Ghati ${ishtP} Pal (since sunrise)</span>
          </div>
        </div>
        <hr style="border:0;border-top:1px solid var(--border);margin:10px 0;">
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;text-align:center;font-size:10px;">
          <div><div style="color:var(--muted);">Vikram Samvat</div><div style="color:var(--text);font-weight:bold;">${vikram}</div></div>
          <div><div style="color:var(--muted);">Saka Samvat</div><div style="color:var(--text);font-weight:bold;">${saka}</div></div>
          <div><div style="color:var(--muted);">Kali Samvat</div><div style="color:var(--text);font-weight:bold;">${kali}</div></div>
        </div>
        <hr style="border:0;border-top:1px solid var(--border);margin:10px 0;">
        <strong style="color:var(--text);font-size:11px;">Current Hora:</strong> <span id="curHoraDisplay" style="font-size:10px;">Loading...</span>
        ${vratFestivalHTML}
      </div>
      ${window.PANCHANGA_DEEP_PROFILE.render({sun:BIRTH_PLANETS.Sun?.sid,moon:BIRTH_PLANETS.Moon?.sid,day:BIRTH.date?.getDay(),karana:window.JANMA_KARANA.evaluate(BIRTH_PLANETS.Sun?.sid,BIRTH_PLANETS.Moon?.sid,{planets:BIRTH_PLANETS,asc:BIRTH_ASC,dasha:window.JANMA_KARANA.dashaContext(d)}),selected:selectedKarana,selectedLabel:'Selected date at 12:00 UTC',planets:BIRTH_PLANETS,at:(BIRTH_JD-2440587.5)*86400000,reference:(jday-2440587.5)*86400000})}`;

  } else if (activeTab === 'hora') {
    const dayHoras = horaList.filter(h => h.isDay);
    const nightHoras = horaList.filter(h => !h.isDay);
    const renderHoraRows = (list, title) => `
      <div style="margin-bottom:12px;">
        <div style="font-size:11px;font-weight:bold;color:var(--gold);margin-bottom:6px;">${title}</div>
        <table style="width:100%;border-collapse:collapse;font-size:10px;text-align:left;">
          <tr style="color:var(--muted);border-bottom:1px solid var(--border2);">
            <th style="padding:4px;">Time</th>
            <th style="padding:4px;">Hora Lord</th>
            <th style="padding:4px;">Status</th>
            <th style="padding:4px;">Sync</th>
          </tr>
          ${list.map(h => `
            <tr style="border-bottom:1px solid rgba(255,255,255,0.05);">
              <td style="padding:4px;font-family:monospace;color:var(--text);">${h.startTime} – ${h.endTime}</td>
              <td style="padding:4px;font-weight:bold;color:${h.color};">${h.lordHi} (${h.lord})</td>
              <td style="padding:4px;color:${h.color}; font-weight:bold;">${h.status}</td>
              <td style="padding:4px;color:var(--gold2);">${h.taraSync}</td>
            </tr>
          `).join('')}
        </table>
      </div>`;
    tabContentHTML = `
      <div class="conj-item" style="border-left-color:var(--gold);">
        ${renderHoraRows(dayHoras, '☀️ Day Hora Schedule')}
        ${renderHoraRows(nightHoras, '🌙 Night Hora Schedule')}
      </div>`;

  } else if (activeTab === 'choghadiya') {
    // Choghadiya Table
    tabContentHTML = `
      <div class="conj-item" style="border-left-color:var(--cyan);">
        <div style="font-size:11px;font-weight:bold;color:var(--cyan);margin-bottom:8px;">🌤 Day & Night Choghadiya Schedule</div>
        <table style="width:100%;border-collapse:collapse;font-size:10px;text-align:left;">
          <tr style="color:var(--muted);border-bottom:1px solid var(--border2);">
            <th style="padding:4px;">Period</th>
            <th style="padding:4px;">Type</th>
            <th style="padding:4px;">Time Range</th>
            <th style="padding:4px;">Quality</th>
          </tr>
          ${chogList.map(c => {
      const cq = chogQuality(c);
      const col = cq === 'good' ? 'var(--green)' : cq === 'bad' ? 'var(--rose)' : 'var(--gold)';
      return `
              <tr style="border-bottom:1px solid rgba(255,255,255,0.05);">
                <td style="padding:4px;color:var(--muted);">${c.isDay ? 'Day' : 'Night'}</td>
                <td style="padding:4px;font-weight:bold;color:${col};">${c.name}</td>
                <td style="padding:4px;font-family:monospace;color:var(--text);">${fmtFracTime(c.start)} – ${fmtFracTime(c.end)}</td>
                <td style="padding:4px;"><span style="background:${col}22;color:${col};padding:1px 6px;border-radius:3px;font-weight:bold;">${Q_NAMES[cq]}</span></td>
              </tr>`;
    }).join('')}
        </table>
      </div>`;

  } else if (activeTab === 'muhurt') {
    // Muhurt & Sensitive Windows Table
    const chakraItems = muhurtList.filter(m => m.startFrac !== undefined && m.name !== 'Dur Muhurt').map(m => ({
      startFrac: m.startFrac, endFrac: m.endFrac, label: m.name.split(' ')[0], quality: m.quality, color: m.color
    }));
    const muhurtaChakraSVG = render24hDialSVG(chakraItems, nowFrac, "Muhurta Chakra");
    tabContentHTML = `
      <div class="conj-item" style="border-left-color:var(--rose);">
        <div style="display:flex;justify-content:space-around;font-size:10.5px;margin-bottom:10px;">
          <div style="text-align:center;">
            <div style="color:var(--gold);">☀️ Sunrise</div>
            <div style="font-family:monospace;color:var(--green);">${res ? fmtFracTime(res.sunrise, true) : 'N/A'}</div>
          </div>
          <div style="text-align:center;">
            <div style="color:var(--violet);">🌇 Sunset</div>
            <div style="font-family:monospace;color:var(--rose);">${res ? fmtFracTime(res.sunset, true) : 'N/A'}</div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-around;font-size:9.5px;color:var(--muted);margin-bottom:10px;">
          <div>Day Length: ${dH}h ${dM}m ${dS}s</div>
          <div>Night Length: ${nH}h ${nM}m ${nS}s</div>
        </div>
        <div style="font-size:11px;font-weight:bold;color:var(--rose);margin-bottom:8px;">🎯 Sensitive Muhurt & Inauspicious Windows</div>
        <table style="width:100%;border-collapse:collapse;font-size:10px;text-align:left;">
          <tr style="color:var(--muted);border-bottom:1px solid var(--border2);">
            <th style="padding:4px;">Window</th>
            <th style="padding:4px;">Time Range</th>
            <th style="padding:4px;">Quality</th>
          </tr>
          ${muhurtList.map(m => `
            <tr style="border-bottom:1px solid rgba(255,255,255,0.05);">
              <td style="padding:4px;font-weight:bold;color:${m.color};">${m.name}</td>
              <td style="padding:4px;font-family:monospace;color:var(--text);">${m.startTime} – ${m.endTime}</td>
              <td style="padding:4px;"><span style="background:${m.color}22;color:${m.color};padding:1px 6px;border-radius:3px;font-weight:bold;">${m.quality}</span></td>
            </tr>
          `).join('')}
        </table>
        <div style="text-align:center;margin-top:14px;">
          <div style="font-size:11px;font-weight:bold;color:var(--rose);margin-bottom:6px;">☸ Muhurta Chakra</div>
          <div style="display:flex;justify-content:center;">${muhurtaChakraSVG}</div>
          <div style="font-size:9px;color:var(--muted);margin-top:4px;">Outer numbers: 24h clock · Sectors: today's Muhurat windows · Pointer: current time</div>
        </div>
      </div>`;

  } else if (activeTab === 'lagna') {
    // 24-Hour Lagna Schedule Table
    tabContentHTML = `
      <div class="conj-item" style="border-left-color:var(--violet);">
        <div style="font-size:11px;font-weight:bold;color:var(--violet);margin-bottom:8px;">☸ 24-Hour Rising Lagna Schedule</div>
        <table style="width:100%;border-collapse:collapse;font-size:10px;text-align:left;">
          <tr style="color:var(--muted);border-bottom:1px solid var(--border2);">
            <th style="padding:4px;">Lagna Rashi</th>
            <th style="padding:4px;">Time Range</th>
          </tr>
          ${lagnaList.map(l => `
            <tr style="border-bottom:1px solid rgba(255,255,255,0.05);">
              <td style="padding:4px;font-weight:bold;color:var(--gold2);">${l.signName}</td>
              <td style="padding:4px;font-family:monospace;color:var(--text);">${l.startTime} – ${l.endTime}</td>
            </tr>
          `).join('')}
        </table>
      </div>`;
  } else if (activeTab === 'dial') {
    // 24-Hour Dial: Hora (outer) + Choghadiya (middle) + Muhurat (inner), colour-coded
    const fmtHM = (f) => fmtFracTime(f);
    const dialRings = [
      {
        rOut: 172, rIn: 130, fs: 8.5,
        items: horaList.map(h => ({
          startFrac: h.start, endFrac: h.end, label: h.lordHi, quality: qNorm(h.status),
          tip: `Hora · ${h.lordHi} (${h.lord}) · ${h.startTime}–${h.endTime} · ${h.status}`
        }))
      },
      {
        rOut: 127, rIn: 92, fs: 8.5,
        items: chogList.map(c => ({
          startFrac: c.start, endFrac: c.end, label: c.name, quality: chogQuality(c),
          tip: `Choghadiya · ${c.name} · ${fmtHM(c.start)}–${fmtHM(c.end)} · ${Q_NAMES[chogQuality(c)]}`
        }))
      },
      {
        rOut: 89, rIn: 44, fs: 7.5, lanes: true,
        items: muhurtList.filter(m => m.startFrac !== undefined).map(m => ({
          startFrac: m.startFrac, endFrac: m.endFrac, label: m.name.split(' ')[0], quality: qNorm(m.quality),
          tip: `Muhurat · ${m.name} · ${m.startTime}–${m.endTime} · ${m.quality}`
        }))
      }
    ];
    const svgDial = renderMultiRingDialSVG(dialRings, nowFrac, fmtFracTime(nowFrac));

    tabContentHTML = `
      <div class="conj-item" style="border-left-color:var(--gold);text-align:center;">
        <div style="font-size:11px;font-weight:bold;color:var(--gold);margin-bottom:8px;">⭕ 24-Hour Dial — Hora · Choghadiya · Muhurat</div>
        <div style="display:flex;justify-content:center;margin:10px 0;">
          ${svgDial}
        </div>
        <div style="font-size:9px;color:var(--muted);">Outer ring: Hora · Middle ring: Choghadiya · Inner ring: Muhurat windows (overlaps split into lanes) · Pointer: current time · Tap/hover a sector for details</div>
        ${qualityLegendHTML()}
      </div>`;
  } else if (activeTab === 'timeline') {
    // Colour-coded multi-row strip: Tithi / Nakshatra / Yoga / Karana / Choghadiya / Hora
    const timelineData = getPanchangTimelineData(d, BIRTH.lat, BIRTH.lon, BIRTH.utcOff, horaList, chogList);
    const timelineHTML = renderPanchangTimelineSVG(timelineData, d);
    tabContentHTML = `
      <div class="conj-item" style="border-left-color:var(--cyan);">
        <div style="font-size:11px;font-weight:bold;color:var(--cyan);margin-bottom:8px;text-align:center;">📊 Panchang Timeline — Sunrise to Sunrise</div>
        ${timelineHTML}
        ${qualityLegendHTML()}
        <div style="font-size:9px;color:var(--muted);margin-top:6px;text-align:center;">Scroll sideways for the full day. Each block shows when it ends (“till”), or its start–end; dashed cyan line = current time. Hover a block for details.</div>
      </div>`;
  }

  // 4. Transit Charts (persistent footer, collapsible)
  const chartsHTML = `
    <div style="padding:0 10px;">
      <h3 style="color:var(--cyan);padding:10px 0;display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--border);margin-top:10px;">
        <span>🌟 Transit Charts</span>
        <span id="togglePanchangCharts" style="cursor:pointer;font-weight:bold;font-size:14px;color:var(--cyan);">[+]</span>
      </h3>
      <div id="panchangChartsContainer" style="display: none; flex-direction: column; gap: 15px; align-items: center; margin-bottom: 20px;">
        <div style="text-align:center; width:100%;">
          <div style="font-size:12px;color:var(--cyan);margin-bottom:4px;">Transit</div>
          <canvas id="pTransitCanvas" width="200" height="200" style="background:var(--panel2);border-radius:3px;"></canvas>
        </div>
        <div style="text-align:center; width:100%;">
          <div style="font-size:12px;color:var(--gold);margin-bottom:4px;">Lagna Tulya</div>
          <canvas id="pLagnaTransitCanvas" width="200" height="200" style="background:var(--panel2);border-radius:3px;"></canvas>
        </div>
        <div style="text-align:center; width:100%;">
          <div style="font-size:12px;color:var(--violet);margin-bottom:4px;">Moon Tulya</div>
          <canvas id="pMoonTransitCanvas" width="200" height="200" style="background:var(--panel2);border-radius:3px;"></canvas>
        </div>
      </div>
    </div>`;


  // 5. Combine Full Panel HTML
  el.innerHTML = panchangDateBar + tabContainer + tabContentHTML + chartsHTML;

  document.getElementById('togglePanchangCharts')?.addEventListener('click', function () {
    const container = document.getElementById('panchangChartsContainer');
    if (container.style.display === 'none') {
      container.style.display = 'flex';
      this.textContent = '[-]';
    } else {
      container.style.display = 'none';
      this.textContent = '[+]';
    }
  });

  // 6. Current Hora personal-sync insight (Panchang tab only — element only exists there)
  const curHoraEl = document.getElementById('curHoraDisplay');
  if (curHoraEl) {
    try {
      const horas = getHora(jday, BIRTH.lat, BIRTH.lon, BIRTH.utcOff);
      const nowH = d.getHours() + d.getMinutes() / 60;
      const cur = horas.find(h => nowH >= h.start * 24 - 0.01 && nowH < h.end * 24 + 0.01) || horas[0];
      const insight = getPersonalHoraInsight(cur.lord, BIRTH_ASC.sign, BIRTH_PLANETS.Moon.nak);
      const hIcon = insight.navStr.includes("Ati") ? '🌟 ' : '';
      curHoraEl.innerHTML = `
        <div style="margin-top:4px;">
          <span style="color:${insight.color};font-weight:bold;font-size:12px;">${hIcon}${cur.lord}</span>
          <span style="color:var(--muted);font-size:9px;">(${cur.isDay ? 'Day' : 'Night'} Hora) — ${insight.status}</span>
        </div>
        <div style="font-size:9.5px;color:var(--gold);margin-top:4px;"><strong>Personal Sync:</strong> ${insight.navStr}</div>
        <div style="font-size:9px;color:var(--text);margin-top:6px;line-height:1.4;">
          <strong style="color:var(--cyan)">Purpose:</strong> ${insight.purpose}<br>
          <strong style="color:var(--cyan)">Best Activities:</strong> ${insight.activities}
        </div>
        ${insight.lifeChanging}
      `;
    } catch (e) {
      console.error(e);
      curHoraEl.textContent = "N/A";
    }
  }


  // 7. Draw transit charts
  try {
    const tPos = getPos(d);
    const tAsc = computeAsc(jday, BIRTH.lat, BIRTH.lon, BIRTH.utcOff, BIRTH.ayan, 1);
    drawDChart('pTransitCanvas', { planets: tPos, asc: tAsc });
    drawDChart('pLagnaTransitCanvas', { planets: tPos, asc: BIRTH_ASC });
    drawDChart('pMoonTransitCanvas', { planets: tPos, asc: { sn: BIRTH_PLANETS?.Moon?.sn ?? 0 } });
  } catch (e) { }

  // 8. Open the Slide-out Panel
  document.getElementById('conjPanel').classList.add('open');
}
/** Switch sub-tabs within the Hora / Panchang Panel */
window.switchHoraTab = function (tabName) {
  window.PANCHANG_UI_TAB = tabName;
  showPanchang(window.PANCHANG_UI_DATE || TODAY);
};

function getNakshatra(sidLon) {
  const nakSize = 360 / 27;
  const idx = Math.floor(sidLon / nakSize) % 27;
  const posInNak = (sidLon % nakSize) / nakSize;
  const pada = Math.floor(posInNak * 4) + 1;
  return { name: NAK_NAMES[idx], pada, idx };
}

const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const LORDS = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
const SIGNSYM = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
// SIGNS/LORDS/SIGNSYM are declared with `const`, so they do NOT become
// window.* properties automatically the way `var`/function declarations
// do in a classic (non-module) script. Other files (e.g. mundane_astrology.js)
// reference them as window.SIGNS / window.LORDS, so expose them explicitly.
window.SIGNS = SIGNS;
window.LORDS = LORDS;
window.SIGNSYM = SIGNSYM;
const DIGNITY = {
  Sun: { ex: 10, de: 190, own: [4] },
  Moon: { ex: 33, de: 213, own: [3] },
  Mars: { ex: 298, de: 118, own: [0, 7] },
  Mercury: { ex: 165, de: 345, own: [2, 5] },
  Jupiter: { ex: 95, de: 275, own: [8, 11] },
  Venus: { ex: 357, de: 177, own: [1, 6] },
  Saturn: { ex: 200, de: 20, own: [9, 10] }
};

const PCFG = {
  Sun: { color: '#FF8C00', sym: '☉', lw: 1.5, nat: 'malefic' },
  Moon: { color: '#8899FF', sym: '☽', lw: 1.5, nat: 'benefic' },
  Mars: { color: '#FF3344', sym: '♂', lw: 1.5, nat: 'malefic' },
  Mercury: { color: '#00DD77', sym: '☿', lw: 1.5, nat: 'neutral' },
  Jupiter: { color: '#FFB830', sym: '♃', lw: 2.2, nat: 'benefic' },
  Venus: { color: '#FF66CC', sym: '♀', lw: 1.5, nat: 'benefic' },
  Saturn: { color: '#7788CC', sym: '♄', lw: 2.5, nat: 'malefic' },
  Rahu: { color: '#AAAAAA', sym: '☊', lw: 2.0, nat: 'malefic' },
  Ketu: { color: '#BB8833', sym: '☋', lw: 2.0, nat: 'malefic' },
  Uranus: { color: '#66D9EF', sym: '♅', lw: 1.4, nat: 'outer' },
  Neptune: { color: '#7B8CFF', sym: '♆', lw: 1.4, nat: 'outer' },
  Pluto: { color: '#C084FC', sym: '♇', lw: 1.4, nat: 'outer' },
};
const HMEAN = { 1: 'Self', 2: 'Wealth', 3: 'Siblings', 4: 'Home', 5: 'Children', 6: 'Enemies', 7: 'Partner', 8: 'Transform', 9: 'Dharma', 10: 'Career', 11: 'Gains', 12: 'Moksha' };

const NAT_REL = {
  Sun: { Sun: 0, Moon: 1, Mars: 1, Mercury: -1, Jupiter: 1, Venus: -1, Saturn: -1, Rahu: -1, Ketu: -1 },
  Moon: { Sun: 1, Moon: 0, Mars: 0, Mercury: 1, Jupiter: 1, Venus: 0, Saturn: 0, Rahu: -1, Ketu: -1 },
  Mars: { Sun: 1, Moon: 0, Mars: 0, Mercury: -1, Jupiter: 1, Venus: 0, Saturn: -1, Rahu: -1, Ketu: 1 },
  Mercury: { Sun: 0, Moon: -1, Mars: 0, Mercury: 0, Jupiter: 0, Venus: 1, Saturn: 1, Rahu: 1, Ketu: -1 },
  Jupiter: { Sun: 1, Moon: 1, Mars: 1, Mercury: -1, Jupiter: 0, Venus: -1, Saturn: -1, Rahu: -1, Ketu: 1 },
  Venus: { Sun: -1, Moon: 0, Mars: 0, Mercury: 1, Jupiter: 0, Venus: 0, Saturn: 1, Rahu: 1, Ketu: 0 },
  Saturn: { Sun: -1, Moon: -1, Mars: -1, Mercury: 1, Jupiter: -1, Venus: 1, Saturn: 0, Rahu: 1, Ketu: 0 },
  Rahu: { Sun: -1, Moon: -1, Mars: 0, Mercury: 1, Jupiter: -1, Venus: 1, Saturn: 1, Rahu: 0, Ketu: -1 },
  Ketu: { Sun: 0, Moon: -1, Mars: 1, Mercury: 0, Jupiter: 1, Venus: 0, Saturn: 0, Rahu: -1, Ketu: 0 },
};
const HOUSE_NATURE = { 1: { pol: 2, lbl: 'Kendra+Trikona' }, 2: { pol: 0, lbl: 'Maraka/Wealth' }, 3: { pol: 1, lbl: 'Upachaya' }, 4: { pol: 1, lbl: 'Kendra' }, 5: { pol: 2, lbl: 'Trikona' }, 6: { pol: -1, lbl: 'Dusthana' }, 7: { pol: 1, lbl: 'Kendra/Maraka' }, 8: { pol: -2, lbl: '8th Dusthana' }, 9: { pol: 2, lbl: 'Trikona' }, 10: { pol: 2, lbl: 'Kendra+Upachaya' }, 11: { pol: 1, lbl: 'Upachaya/Gains' }, 12: { pol: -1, lbl: 'Dusthana/Moksha' } };

// ═══════════════════════════════════════════════════════════
//  AYANAMSA TABLE (value at J2000, drift per year)
// ═══════════════════════════════════════════════════════════
const AYANAMSA_TABLE = {
  lahiri: { at2000: 23.85709235, rate: 50.2879 }, // Swiss Ephemeris J2000 reference  // degrees at J2000.0, arcsec/year
  raman: { at2000: 22.4108, rate: 50.2790 },   // matched to Swiss Ephemeris SE_SIDM_RAMAN
  krishnamurti: { at2000: 23.76024004, rate: 50.2333 }, // corrected KP ayanamsa; previously ~0.10° too large
  yukteshwar: { at2000: 22.4788, rate: 50.2790 },   // matched to Swiss Ephemeris SE_SIDM_YUKTESHWAR
  fagan: { at2000: 24.7400, rate: 50.2333 },
  tropical: { at2000: 0, rate: 0 },
};
function getAyanamsa(jday, model) {
  const t = AYANAMSA_TABLE[model] || AYANAMSA_TABLE.lahiri;
  const T = (jday - 2451545.0) / 36525.0;
  return t.at2000 + T * t.rate * 100 / 3600; // convert arcsec/cy to deg
}
function toSid(lon, jday, model) { return norm360(lon - getAyanamsa(jday, model)); }

// ═══════════════════════════════════════════════════════════
//  PLANETARY LONGITUDE FUNCTIONS (VSOP87 Meeus truncated)
// ═══════════════════════════════════════════════════════════
function sunLon(jday) {
  const T = (jday - 2451545) / 36525;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  const Mr = M * RAD;
  const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * sinD(M) + (0.019993 - 0.000101 * T) * sinD(2 * M) + 0.000289 * sinD(3 * M);
  return norm360(L0 + C);
}
function moonLon(jday) {
  const T = (jday - 2451545) / 36525;
  const L = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T + T * T * T / 538841;
  const D = (297.8501921 + 445267.1114034 * T - 0.0018819 * T * T) * RAD;
  const M = (357.5291092 + 35999.0502909 * T - 0.0001536 * T * T) * RAD;
  const Mp = (134.9633964 + 477198.8675055 * T + 0.0087414 * T * T) * RAD;
  const F = (93.2720950 + 483202.0175233 * T - 0.0036539 * T * T) * RAD;
  let l = L + 6.288774 * sinD(Mp / RAD) + 1.274027 * sinD((2 * D - Mp) / RAD) + 0.658314 * sinD(2 * D / RAD) + 0.213618 * sinD(2 * Mp / RAD) - 0.185116 * sinD(M / RAD) - 0.114332 * sinD(2 * F / RAD) + 0.058793 * sinD((2 * D - 2 * Mp) / RAD) + 0.057066 * sinD((2 * D - M - Mp) / RAD) + 0.053322 * sinD((2 * D + Mp) / RAD) + 0.045758 * sinD((2 * D - M) / RAD) - 0.040923 * sinD((M - Mp) / RAD) - 0.034720 * sinD(D / RAD);
  return norm360(l);
}
// Fallback planetary longitudes (used only when Swiss Ephemeris is not loaded):
// JPL/Standish Keplerian elements (1800-2050), geocentric, light-time corrected, tropical of date.
// Checked against Swiss Ephemeris: typically < 0.03 deg (Jupiter/Saturn < 0.08 deg) for 1900-2050.
const P_EL2 = {
  //            a, da        e, de          I, dI          L, dL             wbar, dw        node, dnode      (per Julian century, J2000)
  Mercury: [0.38709927, 0.00000037, 0.20563593, 0.00001906, 7.00497902, -0.00594749, 252.25032350, 149472.67411175, 77.45779628, 0.16047689, 48.33076593, -0.12534081],
  Venus:   [0.72333566, 0.00000390, 0.00677672, -0.00004107, 3.39467605, -0.00078890, 181.97909950, 58517.81538729, 131.60246718, 0.00268329, 76.67984255, -0.27769418],
  Earth:   [1.00000261, 0.00000562, 0.01671123, -0.00004392, -0.00001531, -0.01294668, 100.46457166, 35999.37244981, 102.93768193, 0.32327364, 0.0, 0.0],
  Mars:    [1.52371034, 0.00001847, 0.09339410, 0.00007882, 1.84969142, -0.00813131, -4.55343205, 19140.30268499, -23.94362959, 0.44441088, 49.55953891, -0.29257343],
  Jupiter: [5.20288700, -0.00011607, 0.04838624, -0.00013253, 1.30439695, -0.00183714, 34.39644051, 3034.74612775, 14.72847983, 0.21252668, 100.47390909, 0.20469106],
  Saturn:  [9.53667594, -0.00125060, 0.05386179, -0.00050991, 2.48599187, 0.00193609, 49.95424423, 1222.49362201, 92.59887831, -0.41897216, 113.66242448, -0.28867794]
};
function getHeliocentric(p, jday) {
  const el = P_EL2[p];
  if (!el) return { x: 0, y: 0, z: 0 };
  const T = (jday - 2451545.0) / 36525;
  const a = el[0] + el[1] * T, e = el[2] + el[3] * T, I = (el[4] + el[5] * T) * RAD;
  const L = el[6] + el[7] * T, wb = el[8] + el[9] * T, Om = (el[10] + el[11] * T);
  const w = (wb - Om) * RAD;                       // argument of perihelion
  const M = norm360(L - wb);                       // mean anomaly (deg)
  let E = M * RAD + e * Math.sin(M * RAD);         // Kepler solve
  for (let i = 0; i < 12; i++) E -= (E - e * Math.sin(E) - M * RAD) / (1 - e * Math.cos(E));
  const xp = a * (Math.cos(E) - e), yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const cw = Math.cos(w), sw = Math.sin(w), cO = Math.cos(Om * RAD), sO = Math.sin(Om * RAD), cI = Math.cos(I), sI = Math.sin(I);
  return {                                         // ecliptic J2000 frame
    x: (cw * cO - sw * sO * cI) * xp + (-sw * cO - cw * sO * cI) * yp,
    y: (cw * sO + sw * cO * cI) * xp + (-sw * sO + cw * cO * cI) * yp,
    z: (sw * sI) * xp + (cw * sI) * yp
  };
}
function planetLon(p, jday) {
  // light-time correction (one iteration) then geocentric longitude, J2000 -> mean equinox of date
  const eh = getHeliocentric('Earth', jday);
  let ph = getHeliocentric(p, jday);
  let dist = Math.hypot(ph.x - eh.x, ph.y - eh.y, ph.z - eh.z);
  ph = getHeliocentric(p, jday - dist * 0.0057755183);
  const T = (jday - 2451545.0) / 36525;
  const prec = 1.3969713 * T + 0.0003086 * T * T;
  return norm360(Math.atan2(ph.y - eh.y, ph.x - eh.x) * DEG + prec);
}

function marsLon(jday) { return planetLon('Mars', jday); }
function mercuryLon(jday) { return planetLon('Mercury', jday); }
function jupiterLon(jday) { return planetLon('Jupiter', jday); }
function venusLon(jday) { return planetLon('Venus', jday); }
function saturnLon(jday) { return planetLon('Saturn', jday); }
// Node mode: 'mean' (default, standard for Vedic charts / most online sites) or 'true'.
try { window.NODE_MODE = window.NODE_MODE || localStorage.getItem('nodeMode') || 'mean'; } catch (e) { window.NODE_MODE = window.NODE_MODE || 'mean'; }
function meanNodeLon(jday) {
  const T = (jday - 2451545) / 36525;
  return norm360(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T);   // mean ascending node
}
function trueNodeLon(jday) {
  const T = (jday - 2451545) / 36525;
  const D = 297.8501921 + 445267.1114034 * T, M = 357.5291092 + 35999.0502909 * T;
  const Mp = 134.9633964 + 477198.8675055 * T, F = 93.2720950 + 483202.0175233 * T;
  const corr = -1.4979 * sinD(2 * (D - F)) - 0.1500 * sinD(M) - 0.1226 * sinD(2 * D) + 0.1176 * sinD(2 * F) - 0.0801 * sinD(2 * (Mp - F));
  return norm360(meanNodeLon(jday) + corr);
}
function rahuLon(jday) { return window.NODE_MODE === 'true' ? trueNodeLon(jday) : meanNodeLon(jday); }
function ketuLon(jday) { return norm360(rahuLon(jday) + 180); }

// Planet Function Map (planet name -> calculation function)
// Low-precision geocentric outer-planet fallback (Schlyter-style orbital elements).
// Swiss Ephemeris is preferred when loaded; this fallback keeps outer planets available offline.
function outerPlanetGeoLon(name, jday) {
  const d = jday - 2451543.5;
  const earth = { N: 0, i: 0, w: 282.9404 + 4.70935e-5*d, a: 1.0, e: 0.016709 - 1.151e-9*d, M: 356.0470 + 0.9856002585*d };
  const el = {
    Uranus: {N:74.0005+1.3978e-5*d,i:0.7733-1.9e-9*d,w:96.6612+3.0565e-5*d,a:19.18171-1.55e-8*d,e:0.047318+7.45e-9*d,M:142.5905+0.011725806*d},
    Neptune:{N:131.7806+3.0173e-5*d,i:1.7700-2.55e-7*d,w:272.8461-6.027e-5*d,a:30.05826+3.313e-8*d,e:0.008606+2.15e-9*d,M:260.2471+0.005995147*d},
    Pluto:{N:110.30347,i:17.14175,w:113.76329,a:39.48168677,e:0.24880766,M:14.53+0.0039757*d}
  }[name];
  const xyz = (o) => {
    const rad=Math.PI/180, M=((o.M%360)+360)%360*rad;
    let E=M; for(let k=0;k<8;k++) E -= (E-o.e*Math.sin(E)-M)/(1-o.e*Math.cos(E));
    const xv=o.a*(Math.cos(E)-o.e), yv=o.a*Math.sqrt(1-o.e*o.e)*Math.sin(E);
    const v=Math.atan2(yv,xv), rr=Math.hypot(xv,yv), N=o.N*rad, i=o.i*rad, w=o.w*rad;
    const x=rr*(Math.cos(N)*Math.cos(v+w)-Math.sin(N)*Math.sin(v+w)*Math.cos(i));
    const y=rr*(Math.sin(N)*Math.cos(v+w)+Math.cos(N)*Math.sin(v+w)*Math.cos(i));
    const z=rr*Math.sin(v+w)*Math.sin(i); return [x,y,z];
  };
  const a=xyz(el), e=xyz(earth);
  return norm360(Math.atan2(a[1]-e[1],a[0]-e[0])*180/Math.PI);
}

const PFNS = {
  'Sun': sunLon,
  'Moon': moonLon,
  'Mars': marsLon,
  'Mercury': mercuryLon,
  'Jupiter': jupiterLon,
  'Venus': venusLon,
  'Saturn': saturnLon,
  'Rahu': rahuLon,
  'Ketu': ketuLon,
  'Uranus': (jd) => outerPlanetGeoLon('Uranus', jd),
  'Neptune': (jd) => outerPlanetGeoLon('Neptune', jd),
  'Pluto': (jd) => outerPlanetGeoLon('Pluto', jd)
};

// ═══════════════════════════════════════════════════════════
//  ASCENDANT CALCULATION (RAMC + Obliquity method)
// ═══════════════════════════════════════════════════════════
function calcAscendant(jday, latDeg, lonDeg, utcOffset) {
  // Julian day at LOCAL SIDEREAL TIME
  const T = (jday - 2451545.0) / 36525.0;
  // Mean obliquity of ecliptic
  const eps = 23.439292 - 0.013004 * T - 0.000164 * T * T + 0.000504 * T * T * T;
  // Greenwich Mean Sidereal Time (degrees)
  let GMST = 280.46061837 + 360.98564736629 * (jday - 2451545.0) + 0.000387933 * T * T - T * T * T / 38710000;
  GMST = norm360(GMST);
  // Local Sidereal Time
  const LST = norm360(GMST + lonDeg);
  const LSTrad = LST * RAD;
  const latRad = latDeg * RAD;
  const epsRad = eps * RAD;
  const y = cosD(LST);
  const x = -sinD(LST) * cosD(eps) - tanD(latDeg) * sinD(eps);
  let asc = Math.atan2(y, x) * DEG;
  if (asc < 0) asc += 360;
  return norm360(asc);
}
function tanD(a) { return Math.tan(a * RAD); }
// ═══════════════════════════════════════════════════════════
//  SUNRISE / SUNSET (Simplified Meeus calculation)
// ═══════════════════════════════════════════════════════════
function calcSunriseSunset(jday, lat, lon, utcOff) {
  const JD = Math.floor(jday) + 0.5;
  const t = (JD - 2451545.0) / 36525.0;
  const geomMeanLongSun = norm360(280.46646 + t * (36000.76983 + t * 0.0003032));
  const geomMeanAnomSun = norm360(357.52911 + t * (35999.05029 - 0.0001537 * t));
  const eccentEarthOrbit = 0.016708634 - t * (0.000042037 + 0.0000001267 * t);
  const sunEqOfCtr = Math.sin(geomMeanAnomSun * RAD) * (1.914602 - t * (0.004817 + 0.000014 * t)) + Math.sin(2 * geomMeanAnomSun * RAD) * (0.019993 - 0.000101 * t) + Math.sin(3 * geomMeanAnomSun * RAD) * 0.000289;
  const sunTrueLong = geomMeanLongSun + sunEqOfCtr;
  const sunAppLong = sunTrueLong - 0.00569 - 0.00478 * Math.sin((125.04 - 1934.136 * t) * RAD);
  const meanObliqEcliptic = 23 + (26 + (21.448 - t * (46.815 + t * (0.00059 - t * 0.001813))) / 60) / 60;
  const obliqCorr = meanObliqEcliptic + 0.00256 * Math.cos((125.04 - 1934.136 * t) * RAD);
  const sunDeclin = Math.asin(Math.sin(obliqCorr * RAD) * Math.sin(sunAppLong * RAD)) * DEG;
  const varY = Math.pow(Math.tan(obliqCorr * RAD / 2), 2);
  const eqOfTime = 4 * (varY * Math.sin(2 * geomMeanLongSun * RAD) - 2 * eccentEarthOrbit * Math.sin(geomMeanAnomSun * RAD) + 4 * eccentEarthOrbit * varY * Math.sin(geomMeanAnomSun * RAD) * Math.cos(2 * geomMeanLongSun * RAD) - 0.5 * varY * varY * Math.sin(4 * geomMeanLongSun * RAD) - 1.25 * eccentEarthOrbit * eccentEarthOrbit * Math.sin(2 * geomMeanAnomSun * RAD)) * DEG;
  const HA = Math.acos(Math.cos(90.833 * RAD) / (Math.cos(lat * RAD) * Math.cos(sunDeclin * RAD)) - Math.tan(lat * RAD) * Math.tan(sunDeclin * RAD)) * DEG;
  const solNoon = (720 - 4 * lon - eqOfTime + utcOff * 60) / 1440.0;
  const sunrise = (solNoon * 1440 - HA * 4) / 1440.0;
  const sunset = (solNoon * 1440 + HA * 4) / 1440.0;
  return { sunrise, sunset, solNoon };
}

function getChogadiya(jday, lat, lon, utcOff) {
  const res = calcSunriseSunset(jday, lat, lon, utcOff);
  const dayLen = res.sunset - res.sunrise;
  const dPeriod = dayLen / 8;
  const dStart = res.sunrise;
  const nextRise = calcSunriseSunset(jday + 1, lat, lon, utcOff).sunrise + 1;
  const nightLen = nextRise - res.sunset;
  const nPeriod = nightLen / 8;
  const nStart = res.sunset;

  const names = ["Udveg", "Chal", "Labh", "Amrit", "Kaal", "Shubh", "Rog"];
  const types = ["Bad", "Neutral", "Good", "Good", "Bad", "Good", "Bad"]; // Simple classification
  const seqs = [
    [0, 1, 2, 3, 4, 5, 6, 0], // Sun
    [3, 4, 5, 6, 0, 1, 2, 3], // Mon
    [6, 0, 1, 2, 3, 4, 5, 6], // Tue
    [1, 2, 3, 4, 5, 6, 0, 1], // Wed
    [5, 6, 0, 1, 2, 3, 4, 5], // Thu
    [1, 2, 3, 4, 5, 6, 0, 1], // Fri (Same as Wed in some traditions)
    [4, 5, 6, 0, 1, 2, 3, 4]  // Sat
  ];
  // Night sequence is usually 5 intervals ahead of Day sequence
  const nSeqs = seqs.map(s => {
    const ns = []; for (let i = 0; i < 8; i++) ns.push(s[(i + 5) % 8]); return ns;
  });

  const dayIdx = (Math.floor(jday + 0.5 + utcOff / 24) + 1) % 7; // Sunday=0
  const dSeq = seqs[dayIdx];
  const nSeq = nSeqs[dayIdx];

  const chogs = [];
  for (let i = 0; i < 8; i++) {
    chogs.push({ name: names[dSeq[i]], type: types[dSeq[i]], start: dStart + i * dPeriod, end: dStart + (i + 1) * dPeriod, isDay: true });
  }
  for (let i = 0; i < 8; i++) {
    chogs.push({ name: names[nSeq[i]], type: types[nSeq[i]], start: nStart + i * nPeriod, end: nStart + (i + 1) * nPeriod, isDay: false });
  }
  return chogs;
}

function getHora(jday, lat, lon, utcOff) {
  const res = calcSunriseSunset(jday, lat, lon, utcOff);
  const nextRise = calcSunriseSunset(jday + 1, lat, lon, utcOff).sunrise + 1;
  const dPeriod = (res.sunset - res.sunrise) / 12;
  const nPeriod = (nextRise - res.sunset) / 12;

  const lords = ["Sun", "Venus", "Mercury", "Moon", "Saturn", "Jupiter", "Mars"];
  const dayIdx = (Math.floor(jday + 0.5 + utcOff / 24) + 1) % 7; // Sunday=0
  // Weekday order: Sun(0), Mon(1), Tue(2), Wed(3), Thu(4), Fri(5), Sat(6)
  // Chaldean reverse (Hora) order starts from weekday lord
  // Lords array is already in Hora order if we start at the right spot
  const weekdayToHoraIdx = [0, 3, 6, 2, 5, 1, 4]; // Sun, Mon, Tue, Wed, Thu, Fri, Sat mapping to lords[]
  let curLIdx = weekdayToHoraIdx[dayIdx];

  const horas = [];
  // Day Horas
  for (let i = 0; i < 12; i++) {
    horas.push({ lord: lords[curLIdx], start: res.sunrise + i * dPeriod, end: res.sunrise + (i + 1) * dPeriod, isDay: true });
    curLIdx = (curLIdx + 1) % 7;
  }
  // Night Horas
  for (let i = 0; i < 12; i++) {
    horas.push({ lord: lords[curLIdx], start: res.sunset + i * nPeriod, end: res.sunset + (i + 1) * nPeriod, isDay: false });
    curLIdx = (curLIdx + 1) % 7;
  }
  return horas;
}

// ═══════════════════════════════════════════════════════════
//  DIVISIONAL CHART LONGITUDE
// ═══════════════════════════════════════════════════════════
function divLon(siderealLon, div) {
  const signNum = Math.floor(siderealLon / 30) % 12;
  const lonInSign = siderealLon % 30;
  let targetSign;

  if (div === 1) {
    return siderealLon;
  } else if (div === 2) { // Hora (D2)
    // Vedic Hora: Odd signs (Leo/Cancer), Even signs (Cancer/Leo)
    if (signNum % 2 === 0) { targetSign = lonInSign < 15 ? 4 : 3; }
    else { targetSign = lonInSign < 15 ? 3 : 4; }
    return norm360(targetSign * 30 + (lonInSign * 2) % 30);
  } else if (div === 3) { // Drekkana (D3)
    targetSign = (signNum + Math.floor(lonInSign / 10) * 4) % 12;
    return norm360(targetSign * 30 + (lonInSign * 3) % 30);
  } else if (div === 4) { // Chaturthamsa (D4)
    targetSign = (signNum + Math.floor(lonInSign / 7.5) * 3) % 12;
    return norm360(targetSign * 30 + (lonInSign * 4) % 30);
  } else if (div === 7) { // Saptamsa (D7)
    const p7 = Math.floor(lonInSign / (30 / 7));
    targetSign = (signNum % 2 === 0) ? (signNum + p7) % 12 : (signNum + p7 + 6) % 12;
    return norm360(targetSign * 30 + (lonInSign * 7) % 30);
  } else if (div === 9) { // Navamsa (D9)
    const p9 = Math.floor(lonInSign / (30 / 9));
    const triStart = [0, 9, 6, 3, 0, 9, 6, 3, 0, 9, 6, 3];
    targetSign = (triStart[signNum] + p9) % 12;
    return norm360(targetSign * 30 + (lonInSign * 9) % 30);
  } else if (div === 10) { // Dasamsa (D10)
    const p10 = Math.floor(lonInSign / (30 / 10));
    targetSign = (signNum % 2 === 0) ? (signNum + p10) % 12 : (signNum + p10 + 8) % 12;
    return norm360(targetSign * 30 + (lonInSign * 10) % 30);
  } else if (div === 12) { // Dvadasamsa (D12)
    targetSign = (signNum + Math.floor(lonInSign / (30 / 12))) % 12;
    return norm360(targetSign * 30 + (lonInSign * 12) % 30);
  } else if (div === 16) { // Shodasamsa (D16)
    const p16 = Math.floor(lonInSign / (30 / 16));
    targetSign = ([0, 4, 8][signNum % 3] + p16) % 12;
    return norm360(targetSign * 30 + (lonInSign * 16) % 30);
  } else if (div === 20) { // Vimshamsa (D20)
    const p20 = Math.floor(lonInSign / (30 / 20));
    const vStarts = [0, 4, 8, 0, 4, 8, 0, 4, 8, 0, 4, 8];
    targetSign = (vStarts[signNum] + p20) % 12;
    return norm360(targetSign * 30 + (lonInSign * 20) % 30);
  } else if (div === 24) { // Chaturvimshamsa (D24)
    const p24 = Math.floor(lonInSign / (30 / 24));
    targetSign = (signNum % 2 === 0) ? (4 + p24) % 12 : (3 + p24) % 12;
    return norm360(targetSign * 30 + (lonInSign * 24) % 30);
  } else if (div === 27) { // Saptavimshamsa (D27)
    targetSign = Math.floor(siderealLon / (360 / 27)) % 12;
    return norm360(targetSign * 30 + (siderealLon * 27) % 30);
  } else if (div === 30) { // Trimshamsa (D30)
    const p = lonInSign;
    let tsign;
    if (signNum % 2 === 0) { // Odd sign
      // BPHS 6.27: Mars, Saturn, Jupiter, Mercury, Venus; odd signs of their rulership.
      if (p < 5) tsign = 0; else if (p < 10) tsign = 10; else if (p < 18) tsign = 8; else if (p < 25) tsign = 2; else tsign = 6;
    } else { // Even sign: reverse ruler order, even signs of their rulership.
      if (p < 5) tsign = 1; else if (p < 12) tsign = 5; else if (p < 20) tsign = 11; else if (p < 25) tsign = 9; else tsign = 7;
    }
    return norm360(tsign * 30 + (p * 30 / 30) % 30);
  } else if (div === 40) { // Khavedamsa (D40)
    const p40 = Math.floor(lonInSign / (30 / 40));
    targetSign = (signNum % 2 === 0) ? p40 % 12 : (p40 + 6) % 12;
    return norm360(targetSign * 30 + (lonInSign * 40) % 30);
  } else if (div === 45) { // Akshavedamsa (D45)
    const p45 = Math.floor(lonInSign / (30 / 45));
    const start = [0, 4, 8][signNum % 3];
    targetSign = (start + p45) % 12;
    return norm360(targetSign * 30 + (lonInSign * 45) % 30);
  } else if (div === 60) { // Shashtiamsa (D60)
    const p60 = Math.floor(lonInSign / (30 / 60));
    targetSign = (signNum + p60) % 12;
    return norm360(targetSign * 30 + (lonInSign * 60) % 30);
  }
  return norm360(siderealLon * div);
}

// ═══════════════════════════════════════════════════════════
//  RETROGRADE DETECTION
// ═══════════════════════════════════════════════════════════
const SWE_PDB = { Sun: 0, Moon: 1, Mercury: 2, Venus: 3, Mars: 4, Jupiter: 5, Saturn: 6, Uranus: 7, Neptune: 8, Pluto: 9, Rahu: 11, Ketu: 11 };

function isRetrograde(planet, jday, ephem = BIRTH.ephem) {
  if (planet === 'Sun' || planet === 'Moon') return false;
  // Mean lunar nodes regress; true-node speed can change sign. Ketu and Rahu share speed.
  if (planet === 'Rahu' || planet === 'Ketu') {
    if (window.NODE_MODE !== 'true') return true;
    if (ephem === 'swiss' && window.sweLoaded) {
      const pos = window.swe.calc_ut(jday, 11, window.swe.SEFLG_SWIEPH | 256);
      return Number.isFinite(pos?.[3]) ? pos[3] < 0 : null;
    }
    const delta = ((rahuLon(jday + 0.125) - rahuLon(jday - 0.125) + 540) % 360) - 180;
    return Number.isFinite(delta) ? delta < 0 : null;
  }
  if (ephem === 'swiss' && window.sweLoaded && SWE_PDB[planet] !== undefined) {
    const pos = window.swe.calc_ut(jday, SWE_PDB[planet], window.swe.SEFLG_SWIEPH | 256); // SEFLG_SPEED
    return pos[3] < 0;
  }
  const fns = { Mars: marsLon, Mercury: mercuryLon, Jupiter: jupiterLon, Venus: venusLon, Saturn: saturnLon };
  const fn = fns[planet]; if (!fn) return false;
  const l1 = fn(jday - 1), l2 = fn(jday + 1);
  let diff = norm360(l2 - l1);
  return diff > 180; // moving backward
}


function getDignityMark(p, sid) {
  const d = DIGNITY[p]; if (!d) return "";
  const sign = Math.floor(sid / 30);
  if (Math.abs(sid - d.ex) < 5) return " (Exalted)";
  if (Math.abs(sid - d.de) < 5) return " (Debilitated)";
  if (d.own.includes(sign)) return " (Own Sign)";
  return "";
}

function isCombust(p, sid, sunSid) {
  const limits = { Moon: 12, Mars: 17, Mercury: 14, Jupiter: 11, Venus: 10, Saturn: 15 };
  const lim = limits[p]; if (!lim) return false;
  const diff = Math.min(Math.abs(sid - sunSid), 360 - Math.abs(sid - sunSid));
  return diff < lim;
}
// Sign-based (whole-sign) exaltation/debilitation + combustion — same
// tables drawDChart() already uses internally, exposed globally so any
// caller (tooltips, chart markers, etc.) can get a dignity read from just
// a planet name + its sidereal degree, without needing a full {sn,...}
// position object.
const PLANET_EXALT_SIGN = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 };
const PLANET_DEBIL_SIGN = { Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0 };
const PLANET_COMBUST_ORB = { Moon: 12, Mars: 17, Mercury: 14, Jupiter: 11, Venus: 10, Saturn: 15 };
function getPlanetDignity(planet, sid, sunSid) {
  if (sid === undefined || sid === null || isNaN(sid)) return { exalted: false, debilitated: false, combust: false };
  const sn = Math.floor(norm360(sid) / 30);
  const exalted = PLANET_EXALT_SIGN[planet] === sn;
  const debilitated = PLANET_DEBIL_SIGN[planet] === sn;
  let combust = false;
  if (planet !== 'Sun' && planet !== 'Rahu' && planet !== 'Ketu' && sunSid !== undefined && PLANET_COMBUST_ORB[planet]) {
    const diff = Math.min(Math.abs(sid - sunSid), 360 - Math.abs(sid - sunSid));
    combust = diff < PLANET_COMBUST_ORB[planet];
  }
  return { exalted, debilitated, combust };
}
/** Short HTML badge for a dignity result — used in tooltips/labels. Priority: exalted > debilitated > combust. */
function dignityBadgeHTML(dig) {
  if (!dig) return '';
  if (dig.exalted) return ' <span style="color:#00FF88;" title="Exalted">⬆</span>';
  if (dig.debilitated) return ' <span style="color:#FF3344;" title="Debilitated">⬇</span>';
  if (dig.combust) return ' <span style="color:#FF9933;" title="Combust">☉</span>';
  return '';
}
/** Plain-text glyph version (no HTML) — used inside <canvas> fillText contexts like the Saham markers. */
function dignityGlyph(dig) {
  if (!dig) return '';
  if (dig.exalted) return '⬆';
  if (dig.debilitated) return '⬇';
  if (dig.combust) return '☉';
  return '';
}
function getVedicAspects(planet, h) {
  const asp = [((h + 6) % 12) || 12]; // 7th always
  if (planet === 'Mars') asp.push(((h + 3) % 12) || 12, ((h + 7) % 12) || 12); // 4, 8
  if (planet === 'Jupiter') asp.push(((h + 4) % 12) || 12, ((h + 8) % 12) || 12); // 5, 9
  if (planet === 'Saturn') asp.push(((h + 2) % 12) || 12, ((h + 9) % 12) || 12); // 3, 10
  return asp;
}

function computeAllVargas(jday, ayan, lat, lon, utcOff) {
  const vargas = [1, 2, 3, 4, 7, 9, 10, 12, 16, 20, 24, 27, 30, 40, 45, 60];
  const res = {};
  vargas.forEach(v => {
    res['d' + v] = {
      planets: computeAll(jday, ayan, v),
      asc: computeAsc(jday, lat, lon, utcOff, ayan, v)
    };
  });
  return res;
}


function computeAll(jday, ayan, div, ephem = BIRTH.ephem) {
  // Raw ecliptic positions are independent of ayanamsa and divisional chart.
  // Cache exact instants only, keeping all existing provider flags and math.
  const providerIdentity = window.sweLoaded ? window.swe : null;
  const provider = ephem === 'swiss' ? providerIdentity : null;
  let cache = computeAll._rawCache;
  if (!cache || cache.provider !== providerIdentity) {
    cache = computeAll._rawCache = {provider:providerIdentity, entries:new Map()};
  }
  const key = jday + '|' + ephem + '|' + window.NODE_MODE;
  let raw = cache.entries.get(key);
  if (raw) {
    cache.entries.delete(key); cache.entries.set(key, raw);
  } else {
    raw = {};
    for (const [p, fn] of Object.entries(PFNS)) {
      let trop;
      if (provider && SWE_PDB[p] !== undefined) {
        const pid = (p === 'Rahu' || p === 'Ketu') ? (window.NODE_MODE === 'true' ? 11 : 10) : SWE_PDB[p];
        const pos = provider.calc_ut(jday, pid, provider.SEFLG_SWIEPH);
        trop = p === 'Ketu' ? norm360(pos[0] + 180) : pos[0];
      } else {
        trop = fn(jday);
      }
      raw[p] = {trop, retro:isRetrograde(p, jday, ephem)};
    }
    // Skip failed or nonfinite provider results.
    if (Object.values(raw).every(p=>Number.isFinite(p.trop))) {
      cache.entries.set(key, raw);
      if (cache.entries.size > 4096) cache.entries.delete(cache.entries.keys().next().value);
    }
  }
  const r = {};
  for (const [p, position] of Object.entries(raw)) {
    const trop = position.trop;
    const sid = toSid(trop, jday, ayan);
    const dlon = div > 1 ? divLon(sid, div) : sid;
    const sn = Math.floor(dlon / 30);
    r[p] = {trop, sid, dlon, sn, sign:SIGNS[sn], deg:(dlon % 30).toFixed(2), retro:position.retro};
  }
  return r;
}

function computeAsc(jday, lat, lon, utcOff, ayan, div) {
  const ascTrop = calcAscendant(jday, lat, lon, utcOff);
  const ascSid = toSid(ascTrop, jday, ayan);
  const dAsc = div > 1 ? divLon(ascSid, div) : ascSid;
  const sn = Math.floor(dAsc / 30);
  return { trop: ascTrop, sid: ascSid, dlon: dAsc, sn, sign: SIGNS[sn], deg: (dAsc % 30).toFixed(2) };
}

// Sign to house (whole sign from focus sign)
function s2h(signNum, ascSignNum) {
  const focusSn = chartFocus === 'moon' ? (BIRTH_PLANETS?.Moon?.sn ?? ascSignNum) : ascSignNum;
  return ((signNum - focusSn + 12) % 12) + 1;
}

// ═══════════════════════════════════════════════════════════
//  BIRTH DATA — default profile (reference PDF chart is declared separately below)
//  Default birth profile: 17 Sep 1950 · 11:00 IST · Vadnagar, Gujarat
// ═══════════════════════════════════════════════════════════
window.BIRTH = {
  name: 'Native · 17 Sep 1950',
  date: new Date(1950, 8, 17, 11,00, 0),
  lat: 23.78, lon: 72.63, utcOff: 5.5,   // 19N05 / 72E50
  city: 'Vadnagar, Gujarat, India',
  gender: 'male',
  ayan: 'lahiri', ephem: 'swiss', houseSystem: 'whole', chartStyle: 'north',
  useComputed: true
};

// Compute birth JD (UT = local − utcOffset)
function birthJD() {
  const d = window.BIRTH.date;
  const utH = d.getHours() - window.BIRTH.utcOff + d.getMinutes() / 60;
  return jd(d.getFullYear(), d.getMonth() + 1, d.getDate(), utH);
}

window.BIRTH_JD = birthJD();
window.BIRTH_ASC = null;
window.BIRTH_PLANETS = null;
window.CURRENT_DIV = 1;

// ─── ACCURATE D1 DATA FROM PARASHARA'S LIGHT ──────────────
// Source: PDF · Parashara Light 7.0.1 · 7 Oct 1977 23:45 IST
// Degrees converted from DMS (16:51:27 = 16 + 51/60 + 27/3600)
function dms(d, m, s) { return d + m / 60 + s / 3600; }

// Sidereal longitudes within sign (sign-relative degrees)
// Full absolute sidereal lon = signOffset*30 + deg_in_sign
const PDF_ASC_SN = 2;  // Gemini = index 2 (0-based)
const PDF_DATA = {
  // planet: {sn(0-based), deg_in_sign, speed, nak, pada, rl, nl, sl, ss, status, combust, sb}
  Sun: { sn: 5, deg: dms(20, 40, 57), speed: dms(1, 0, 8), nak: 'Hasta', pada: 4, rl: 'Me', nl: 'Mo', sl: 'Ve', ss: 'Ve', status: 'Enemy', combust: false, sb: 0.88 },
  Moon: { sn: 3, deg: dms(17, 26, 46), speed: dms(12, 24, 58), nak: 'Ashlesha', pada: 1, rl: 'Mo', nl: 'Me', sl: 'Me', ss: 'Su', status: 'Own', combust: false, sb: 1.14 },
  Mars: { sn: 2, deg: dms(27, 29, 18), speed: dms(0, 32, 44), nak: 'Punarvasu', pada: 3, rl: 'Me', nl: 'Ju', sl: 'Ve', ss: 'Ra', status: 'Neutr.', combust: false, sb: 1.47 },
  Mercury: { sn: 5, deg: dms(12, 20, 26), speed: dms(1, 49, 32), nak: 'Hasta', pada: 1, rl: 'Me', nl: 'Mo', sl: 'Ka', ss: 'Ju', status: 'Enemy', combust: true, sb: 1.22 },
  Jupiter: { sn: 2, deg: dms(12, 9, 19), speed: dms(0, 3, 35), nak: 'Ardra', pada: 2, rl: 'Me', nl: 'Ra', sl: 'Sa', ss: 'Ra', status: 'Neutr.', combust: false, sb: 1.42 },
  Venus: { sn: 4, deg: dms(24, 54, 2), speed: dms(1, 14, 50), nak: 'Purva Phalguni', pada: 4, rl: 'Su', nl: 'Ve', sl: 'Me', ss: 'Mo', status: 'Neutr.', combust: false, sb: 1.44 },
  Saturn: { sn: 4, deg: dms(3, 26, 16), speed: dms(0, 6, 12), nak: 'Magha', pada: 2, rl: 'Su', nl: 'Ke', sl: 'Su', ss: 'Me', status: 'Own', combust: false, sb: 1.21 },
  Rahu: { sn: 5, deg: dms(21, 43, 17), speed: -dms(0, 3, 15), nak: 'Hasta', pada: 4, rl: 'Me', nl: 'Mo', sl: 'Ve', ss: 'Ju', status: 'Own', combust: false, sb: null },
  Ketu: { sn: 11, deg: dms(21, 43, 17), speed: -dms(0, 3, 15), nak: 'Revati', pada: 2, rl: 'Ju', nl: 'Me', sl: 'Su', ss: 'Ra', status: 'Own', combust: false, sb: null },
  // Outer planets (stored but not used in dasha/yoga)
  Uranus: { sn: 6, deg: dms(16, 51, 27), speed: dms(0, 3, 28), nak: 'Swati', pada: 4, rl: 'Ve', nl: 'Ra', sl: 'Ve', ss: 'Sa', status: '', combust: false, sb: null },
  Neptune: { sn: 7, deg: dms(20, 19, 4), speed: dms(0, 1, 19), nak: 'Jyeshtha', pada: 2, rl: 'Ma', nl: 'Me', sl: 'Ve', ss: 'Ra', status: '', combust: false, sb: null },
  Pluto: { sn: 5, deg: dms(20, 32, 35), speed: dms(0, 2, 20), nak: 'Hasta', pada: 4, rl: 'Me', nl: 'Mo', sl: 'Ve', ss: 'Ve', status: '', combust: false, sb: null },
};

// Build BIRTH_PLANETS from PDF data (D1 only)
function buildPdfPlanets() {
  const ascSn = PDF_ASC_SN;
  const planets = {};
  for (const [p, d] of Object.entries(PDF_DATA)) {
    const dlon = d.sn * 30 + d.deg; // absolute sidereal longitude
    planets[p] = {
      sid: dlon, dlon, sn: d.sn, sign: SIGNS[d.sn], deg: d.deg.toFixed(2),
      speed: d.speed, retro: d.speed < 0,
      nak: d.nak, pada: d.pada,
      rl: d.rl, nl: d.nl, sl: d.sl, ss: d.ss,
      status: d.status, combust: d.combust, sb: d.sb,
      house: s2h(d.sn, ascSn),
    };
  }
  return planets;
}

function buildPdfAsc() {
  const sn = PDF_ASC_SN;
  const degInSign = dms(16, 51, 27);
  return {
    sid: sn * 30 + degInSign, dlon: sn * 30 + degInSign, sn, sign: SIGNS[sn],
    deg: degInSign.toFixed(2), house: 1,
    nak: 'Ardra', pada: 4, rl: 'Me', nl: 'Ra', sl: 'Ve', ss: 'Sa'
  };
}

function recalcBirth() {
  VARSHA_CHART = null;
  window.VARSHA_CHART = null;
  const actualDiv = (CURRENT_DIV === 'indu' || CURRENT_DIV === 'arudha') ? 1 : CURRENT_DIV;
  BIRTH_JD = birthJD();
  const usePdf = !BIRTH.useComputed; // use PDF data for default native

  if (actualDiv === 1 && usePdf) {
    // Precise PDF/Parashara's Light data for the default native
    BIRTH_ASC = buildPdfAsc();
    BIRTH_PLANETS = buildPdfPlanets();
  } else if (actualDiv === 1 && !usePdf) {
    // Reset view on birth recalculation
    // Custom birth data — compute ascendant + planets via VSOP87
    BIRTH_ASC = computeAsc(BIRTH_JD, BIRTH.lat, BIRTH.lon, BIRTH.utcOff, BIRTH.ayan, 1);
    const raw = computeAll(BIRTH_JD, BIRTH.ayan, 1);
    BIRTH_PLANETS = {};
    for (const [p, d] of Object.entries(raw)) {
      BIRTH_PLANETS[p] = {
        ...d, house: s2h(d.sn, BIRTH_ASC.sn),
        nak: getNakshatra(d.sid).name, pada: getNakshatra(d.sid).pada,
        rl: '', nl: '', sl: '', ss: '', status: '', combust: false, sb: null
      };
    }
  } else {
    // Divisional chart — compute from PDF positions (or computed if custom)
    const calcAsc = computeAsc(BIRTH_JD, BIRTH.lat, BIRTH.lon, BIRTH.utcOff, BIRTH.ayan, actualDiv);
    const ayam = getAyanamsa(BIRTH_JD, BIRTH.ayan);
    const divPlanets = {};
    const sourceData = usePdf ? PDF_DATA : null;
    if (sourceData) {
      for (const [p, d] of Object.entries(sourceData)) {
        const sidLon = d.sn * 30 + d.deg;
        const dvLon = divLon(sidLon, actualDiv);
        const dvSn = Math.floor(dvLon / 30);
        divPlanets[p] = {
          sid: sidLon, dlon: dvLon, sn: dvSn, sign: SIGNS[dvSn], deg: (dvLon % 30).toFixed(2),
          speed: d.speed, retro: d.speed < 0, nak: d.nak, pada: d.pada, rl: d.rl, nl: d.nl, sl: d.sl, ss: d.ss,
          status: d.status, combust: d.combust, sb: d.sb, house: s2h(dvSn, calcAsc.sn)
        };
      }
      const ascSidD1 = PDF_ASC_SN * 30 + dms(16, 51, 27);
      const dvAscLon = divLon(ascSidD1, actualDiv);
      const dvAscSn = Math.floor(dvAscLon / 30);
      for (const p of Object.values(divPlanets)) p.house = ((p.sn - dvAscSn + 12) % 12) + 1;
      BIRTH_ASC = { sid: ascSidD1, dlon: dvAscLon, sn: dvAscSn, sign: SIGNS[dvAscSn], deg: (dvAscLon % 30).toFixed(2), house: 1, nak: 'Ardra', pada: 4, rl: 'Me', nl: 'Ra', sl: 'Ve', ss: 'Sa' };
    } else {
      // Custom native divisional
      const raw = computeAll(BIRTH_JD, BIRTH.ayan, actualDiv);
      for (const [p, d] of Object.entries(raw)) {
        divPlanets[p] = { ...d, house: s2h(d.sn, calcAsc.sn), nak: '', pada: '', rl: '', nl: '', sl: '', ss: '', status: '', combust: false, sb: null };
      }
      BIRTH_ASC = calcAsc;
    }
    BIRTH_PLANETS = divPlanets;
  }
  BIRTH_ASC.house = 1;

  if (CURRENT_DIV === 'indu') {
    const pMoon = BIRTH_PLANETS.Moon;
    if (pMoon) {
      const kalas = { Sun: 30, Moon: 16, Mars: 6, Mercury: 8, Jupiter: 10, Venus: 12, Saturn: 1 };
      const ninthFromLagna = (BIRTH_ASC.sn + 8) % 12;
      const ninthFromMoon = (pMoon.sn + 8) % 12;
      const lordLagna9 = LORDS[ninthFromLagna];
      const lordMoon9 = LORDS[ninthFromMoon];
      const sumKalas = (kalas[lordLagna9] || 0) + (kalas[lordMoon9] || 0);
      let rem = sumKalas % 12;
      if (rem === 0) rem = 12;
      BIRTH_ASC.sn = (pMoon.sn + rem - 1) % 12;
      BIRTH_ASC.sign = SIGNS[BIRTH_ASC.sn];
      for (const p in BIRTH_PLANETS) {
        BIRTH_PLANETS[p].house = s2h(BIRTH_PLANETS[p].sn, BIRTH_ASC.sn);
      }
    }
  } else if (CURRENT_DIV === 'arudha') {
    const lagnaSign = BIRTH_ASC.sn;
    const lagnaLord = LORDS[lagnaSign];
    if (BIRTH_PLANETS[lagnaLord]) {
      const lordSign = BIRTH_PLANETS[lagnaLord].sn;
      let diff = (lordSign - lagnaSign + 12) % 12;
      let arudhaSign = (lordSign + diff) % 12;
      if (arudhaSign === lagnaSign || (arudhaSign - lagnaSign + 12) % 12 === 6) {
        arudhaSign = (arudhaSign + 9) % 12;
      }
      BIRTH_ASC.sn = arudhaSign;
      BIRTH_ASC.sign = SIGNS[BIRTH_ASC.sn];
      for (const p in BIRTH_PLANETS) {
        BIRTH_PLANETS[p].house = s2h(BIRTH_PLANETS[p].sn, BIRTH_ASC.sn);
      }
    }
  }

  // Expose to window for prediction modules
  window.BIRTH_PLANETS = BIRTH_PLANETS;
  window.BIRTH_ASC = BIRTH_ASC;
  if (typeof ARGALA_SELECTED_SIGN !== 'undefined') {
    ARGALA_SELECTED_SIGN = BIRTH_ASC?.sn ?? 0;
    if (document.getElementById('chkShowArgala')?.checked) renderArgalaDetail(ARGALA_SELECTED_SIGN, BIRTH_PLANETS, BIRTH_ASC);
  }
  // KP needs PLACIDUS cusps (cuspal sub lords). Derived from the Ascendant actually displayed + latitude,
  // so the cusps always agree with BIRTH_ASC. Only for the D1 chart; null -> engine falls back to equal-house.
  try {
    window.KP_PLACIDUS_CUSPS = (window.KP_PLACIDUS && actualDiv === 1 && BIRTH && isFinite(BIRTH.lat))
      ? window.KP_PLACIDUS.computeFromAsc(BIRTH_ASC.sid, BIRTH.lat, getAyanamsa(BIRTH_JD, BIRTH.ayan), BIRTH_JD)
      : null;
  } catch (e) { window.KP_PLACIDUS_CUSPS = null; }
  window.CURRENT_PLANETARY_POSITIONS = BIRTH_PLANETS;
  window.CURRENT_ASCENDANT = BIRTH_ASC.sid;
  // BUGFIX: the transit-chart "Sahams on Transit Chart" overlay
  // (chkShowSahamsTransit, drawMainChart's Saham-conjunction loop) reads
  // window.BIRTH_SAHAMS, but nothing ever populated it for the natal
  // chart — CALCULATE_SAHAMS() was only ever called for the separate
  // Varshaphala/annual chart (inside renderSvgChart). So the checkbox
  // was fully wired up but silently drew nothing, since its data source
  // was always undefined. Computed here using the natal planets/
  // ascendant, same day/night convention already used for the Varsha
  // case (Sun in houses 7-12 = day birth).
  if (window.CALCULATE_SAHAMS && BIRTH_PLANETS && BIRTH_ASC) {
    try {
      const pDegs = {};
      for (const [k, v] of Object.entries(BIRTH_PLANETS)) { if (v && v.sid !== undefined) pDegs[k] = v.sid; }
      const isDay = BIRTH_PLANETS.Sun ? (BIRTH_PLANETS.Sun.house >= 7 && BIRTH_PLANETS.Sun.house <= 12) : true;
      window.BIRTH_SAHAMS = window.CALCULATE_SAHAMS(pDegs, BIRTH_ASC.sid, isDay, null);
    } catch (sahamErr) {
      console.error('Natal Saham calculation failed:', sahamErr);
      window.BIRTH_SAHAMS = null;
    }
  } else {
    window.BIRTH_SAHAMS = null;
  }
  // Populate CURRENT_HOUSES for Yoga and prediction engines
  const houses = {};
  for (let i = 1; i <= 12; i++) {
    const signNum = (BIRTH_ASC.sn + i - 1) % 12;
    houses[i] = {
      num: i,
      sign: signNum,
      signName: SIGNS[signNum],
      lord: LORDS[signNum]
    };
  }
  window.CURRENT_HOUSES = houses;

  // Build Dashas
  rebuildDashas();
  YOGINI = buildYoginiDasha();
  window.VIMSH = VIMSH;
  window.YOGINI = YOGINI;
}

// ═══════════════════════════════════════════════════════════
//  PLANET CONFIG
// ═══════════════════════════════════════════════════════════
const GREAT_YOGAS = { 'Jupiter_Moon': 'Gaja Kesari', 'Moon_Jupiter': 'Gaja Kesari', 'Jupiter_Venus': 'Lakshmi Yoga', 'Venus_Jupiter': 'Lakshmi Yoga', 'Sun_Jupiter': 'Raja Yoga', 'Jupiter_Sun': 'Raja Yoga', 'Moon_Mars': 'Chandra Mangal', 'Mars_Moon': 'Chandra Mangal' };
const DIFF_COMBOS = { 'Moon_Saturn': 'Vish Yoga', 'Saturn_Moon': 'Vish Yoga', 'Jupiter_Rahu': 'Guru Chandala', 'Rahu_Jupiter': 'Guru Chandala', 'Sun_Rahu': 'Grahan Yoga', 'Rahu_Sun': 'Grahan Yoga', 'Mars_Rahu': 'Angarak Yoga', 'Rahu_Mars': 'Angarak Yoga' };

function scoreConj(p1, p2, house) {
  let score = 5; const factors = [];
  const r1 = NAT_REL[p1]?.[p2] ?? 0, r2 = NAT_REL[p2]?.[p1] ?? 0, rA = (r1 + r2) / 2;
  const rs = rA * 1.5; score += rs;
  if (rA > 0.4) factors.push({ label: 'Friends', color: '#00DD77', val: '+' + (rs).toFixed(1) });
  else if (rA < -0.4) factors.push({ label: 'Enemies', color: '#FF4444', val: (rs).toFixed(1) });
  else factors.push({ label: 'Neutral', color: '#AAAAAA', val: '0' });
  const hn = HOUSE_NATURE[house] || { pol: 0, lbl: '?' };
  const hs = hn.pol * 0.8; score += hs;
  if (hn.pol > 0) factors.push({ label: hn.lbl, color: '#3AF0FF', val: '+' + (hs).toFixed(1) });
  else if (hn.pol < 0) factors.push({ label: hn.lbl, color: '#FF6644', val: (hs).toFixed(1) });
  else factors.push({ label: hn.lbl, color: '#AAAAAA', val: '0' });
  const n1 = PCFG[p1]?.nat, n2 = PCFG[p2]?.nat;
  if (n1 === 'benefic' && n2 === 'benefic') { score += 1.0; factors.push({ label: 'Dual Benefic', color: '#88FF88', val: '+1.0' }); }
  else if (n1 === 'malefic' && n2 === 'malefic') {
    if ([3, 6, 10, 11].includes(house)) { score += 0.5; factors.push({ label: 'Malefic Upachaya', color: '#FFB830', val: '+0.5' }); }
    else { score -= 1.0; factors.push({ label: 'Dual Malefic', color: '#FF4444', val: '-1.0' }); }
  } else { score += 0.2; factors.push({ label: 'Mixed', color: '#CCCC88', val: '+0.2' }); }
  const yk = p1 + '_' + p2;
  if (GREAT_YOGAS[yk] || GREAT_YOGAS[p2 + '_' + p1]) { score += 1.5; factors.push({ label: GREAT_YOGAS[yk] || GREAT_YOGAS[p2 + '_' + p1], color: '#FFD700', val: '+1.5' }); }
  if (DIFF_COMBOS[yk] || DIFF_COMBOS[p2 + '_' + p1]) { score -= 1.5; factors.push({ label: DIFF_COMBOS[yk] || DIFF_COMBOS[p2 + '_' + p1], color: '#FF6688', val: '-1.5' }); }
  if ((p1 === 'Jupiter' || p2 === 'Jupiter') && [1, 4, 5, 7, 9, 10].includes(house)) { score += 0.5; factors.push({ label: 'Guru Kendra', color: '#FFB830', val: '+0.5' }); }
  score = Math.max(0, Math.min(10, score));
  const grade = score >= 8 ? 'EXCELLENT' : score >= 6 ? 'POSITIVE' : score >= 4.5 ? 'MIXED' : score >= 3 ? 'HARD' : 'DIFFICULT';
  const color = score >= 8 ? '#00FF88' : score >= 6 ? '#66FFAA' : score >= 4.5 ? '#FFD700' : score >= 3 ? '#FF9933' : '#FF3344';
  const glow = score >= 8 ? 'rgba(0,255,136,0.75)' : score >= 6 ? 'rgba(102,255,170,0.6)' : score >= 4.5 ? 'rgba(255,215,0,0.6)' : score >= 3 ? 'rgba(255,153,51,0.6)' : 'rgba(255,51,68,0.8)';
  const relLabel = rA > 0.4 ? 'Friends' : rA < -0.4 ? 'Enemies' : 'Neutral';
  return { score: Math.round(score * 10) / 10, grade, color, glow, factors, relLabel, houseName: hn.lbl };
}
function knotR(score) { return 5 + Math.abs(score - 5) * 1.2; }

/* 
  FUTURE PLAN: Transit Scoring System
  - Benefics (Jupiter, Venus, Moon, Mercury) add +1 to +2 points.
  - Malefics (Saturn, Mars, Rahu, Ketu) add -1 to -2 points.
  - Exception: If a malefic is the Lagna Lord or 9th Lord, its effect is neutral (0).
  - Jupiter's aspect on a house/planet adds +1.5 points.
*/
function calculateTransitScore(pos) {
  // Roadmap: implement score based on house placement and aspects
  return 0;
}


// ═══════════════════════════════════════════════════════════
//  ASPECT SYSTEM
// ═══════════════════════════════════════════════════════════
// Standard Western aspects
const W_ASPECTS = [
  { deg: 0, name: 'Conjunction', color: '#FF4477', orb: 8, lw: 2, dash: [] },
  { deg: 60, name: 'Sextile', color: '#44FF88', orb: 6, lw: 1, dash: [4, 4] },
  { deg: 90, name: 'Square', color: '#FF6633', orb: 8, lw: 1.5, dash: [3, 3] },
  { deg: 120, name: 'Trine', color: '#44AAFF', orb: 8, lw: 1.5, dash: [] },
  { deg: 180, name: 'Opposition', color: '#FF3344', orb: 8, lw: 2, dash: [6, 3] },
];
// Vedic special aspects: Saturn aspects 3rd/10th, Mars 4th/8th from itself
// Jupiter aspects 5th/9th (trine – same as trine), Rahu/Ketu opposite
const VEDIC_ASPECTS = {
  Saturn: [90, 180, 270],  // 3rd=90°, 7th=180°, 10th=270°
  Mars: [90, 120, 180, 240, 270], // 4th=90°,5th~,7th=180°,8th=240°
  Jupiter: [120, 180, 240],  // 5th,7th,9th
  Rahu: [120, 180, 240], Ketu: [120, 180, 240],
};

function findAspects(pos1, pos2, p1name, p2name, showAspects) {
  const diffs = [];
  if (!showAspects) return diffs;
  const l1 = pos1.dlon, l2 = pos2.dlon;
  const diff = norm360(l2 - l1);
  const absDiff = diff > 180 ? 360 - diff : diff;

  // Western aspects
  for (const asp of W_ASPECTS) {
    const key = `asp-${asp.deg}`;
    if (!activeAspects.has(asp.deg.toString())) continue;
    if (Math.abs(absDiff - asp.deg) <= asp.orb || Math.abs(absDiff - (360 - asp.deg)) <= asp.orb) {
      diffs.push({ ...asp, p1: p1name, p2: p2name, exact: absDiff });
    }
  }
  // Vedic aspects
  if (activeAspects.has('vedic')) {
    const vA = VEDIC_ASPECTS[p1name];
    if (vA) {
      for (const va of vA) {
        if (Math.abs(diff - va) <= 10) {
          diffs.push({ deg: va, name: `Vedic ${p1name}`, color: '#FFD700', orb: 10, lw: 1.5, dash: [2, 4], p1: p1name, p2: p2name, exact: diff, vedic: true });
        }
      }
    }
  }
  return diffs;
}

function findVedicTransitAspects(pos1, pos2, p1name, p2name) {
  const diffs = [];
  const sDiff = (pos2.sn - pos1.sn + 12) % 12 + 1; // 1-indexed house distance
  const rules = {
    Jupiter: [5, 7, 9],
    Saturn: [3, 7, 10],
    Mars: [4, 7, 8],
    Sun: [7], Moon: [7], Mercury: [7], Venus: [7], Rahu: [5, 7, 9], Ketu: [5, 7, 9]
  };
  const asp = rules[p1name] || [7];
  if (asp.includes(sDiff)) {
    diffs.push({ deg: (sDiff - 1) * 30, name: `Vedic ${p1name} (${sDiff}th)`, color: '#FFD700', orb: 0, lw: 2, dash: [2, 2], p1: p1name, p2: p2name, exact: 0, vedic: true });
  }
  return diffs;
}

function predictMarriageTime() {
  if (!BIRTH_PLANETS || !BIRTH_ASC) { alert('Load birth details first'); return; }
  const results = [];
  const lagnaLord = LORDS[BIRTH_ASC.sn], h2Lord = LORDS[(BIRTH_ASC.sn + 1) % 12], h5Lord = LORDS[(BIRTH_ASC.sn + 4) % 12], h7Lord = LORDS[(BIRTH_ASC.sn + 6) % 12];
  const mLords = new Set([lagnaLord, h2Lord, h5Lord, h7Lord]);

  const vHouse = BIRTH_PLANETS.Venus?.house || 0;
  const dkPlanet = Object.entries(BIRTH_PLANETS).find(([p, pd]) => pd.karaka === 'DK')?.[0];

  // Use currently selected chart range
  const sd = new Date(centerDate.getTime() - winDays / 2 * 864e5);
  const ed = new Date(centerDate.getTime() + winDays / 2 * 864e5);

  let d = new Date(sd);
  while (d < ed) {
    const pos = getPos(d), v = getVimsh(d);
    if (!pos || !v) { d = new Date(d.getTime() + 30 * 864e5); continue; }
    const jupH = pos.Jupiter.house, satH = pos.Saturn.house;
    const satAsp = [satH, (satH + 2) % 12 + 1, (satH + 6) % 12 + 1, (satH + 9) % 12 + 1];
    const jupAsp = [jupH, (jupH + 4) % 12 + 1, (jupH + 6) % 12 + 1, (jupH + 8) % 12 + 1];

    const cond1 = [1, 2, 5, 7].includes(jupH) && !satAsp.includes(jupH) && mLords.has(v.lord);
    const cond2 = vHouse && jupAsp.includes(vHouse);
    const cond3 = dkPlanet && pos[dkPlanet]?.house === 4;
    const cond4 = jupH === 2;

    if (cond1 || cond2 || cond3 || cond4) {
      results.push({ date: new Date(d), dasha: v.lord, jupH, extra: cond2 ? 'Jup-Ven' : (cond3 ? 'DK-4H' : (cond4 ? 'Jup-2H' : '')) });
      d = new Date(d.getTime() + 180 * 864e5);
    } else d = new Date(d.getTime() + 20 * 864e5);
  }
  const el = document.getElementById('conjList'); el.innerHTML = '<h3 style="color:var(--rose);padding:10px;">♥ Marriage Timing</h3>';
  if (!results.length) el.innerHTML += '<div class="conj-item">No major periods found in this range.</div>';
  else results.forEach(r => el.innerHTML += `<div class="conj-item" style="border-left-color:var(--rose)"><strong>${fmtFull(r.date)}</strong><br><span style="font-size:9px">Dasha: ${r.dasha} | Jup H${r.jupH} ${r.extra ? '(' + r.extra + ')' : ''}</span></div>`);
  document.getElementById('conjPanel').classList.add('open');
}
window.predictMarriageTime = predictMarriageTime;

// ═══════════════════════════════════════════════════════════
//  ACTIVATED HOUSE SEARCH
// ═══════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════
//  MARRIAGE MUHURTA LOGIC
// ═══════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════
//  ACTIVATED HOUSE SEARCH
// ═══════════════════════════════════════════════════════════
function isHouseActivated(houseNum, transitPos, natalPlanets, natalAsc, selectedPlanets) {
  if (!transitPos || !natalPlanets || !natalAsc) return null;
  const houseSign = (natalAsc.sn + houseNum - 1) % 12;
  const houseLord = LORDS[houseSign];
  const natalLordPos = natalPlanets[houseLord];
  const natalLordSign = natalLordPos ? natalLordPos.sn : -1;
  const acts = [];

  for (const pName of selectedPlanets) {
    const tp = transitPos[pName];
    if (!tp) continue;

    // 1. Transit planet is in the house sign
    if (tp.sn === houseSign) acts.push(`${pName} in H${houseNum} (${tp.nak})`);
    else {
      // 2. Transit planet aspects the house sign
      const sDiff = (houseSign - tp.sn + 12) % 12 + 1;
      const rules = {
        Jupiter: [5, 7, 9], Saturn: [3, 7, 10], Mars: [4, 7, 8],
        Sun: [7], Moon: [7], Mercury: [7], Venus: [7], Rahu: [5, 7, 9], Ketu: [5, 7, 9]
      };
      const asp = rules[pName] || [7];
      if (asp.includes(sDiff)) acts.push(`${pName} aspects H${houseNum} (${tp.nak})`);
      else if (natalLordSign !== -1 && tp.sn === natalLordSign) acts.push(`${pName} ☌ Lord(${houseLord}) (${tp.nak})`);
    }
  }
  return acts.length > 0 ? acts : null;
}

// ═══════════════════════════════════════════════════════════
//  MARRIAGE MUHURTA LOGIC
// ═══════════════════════════════════════════════════════════
function getTithi(jday) {
  const s = sunLon(jday), m = moonLon(jday);
  let diff = norm360(m - s);
  return {
    num: Math.floor(diff / 12) + 1,
    phase: diff < 180 ? 'Shukla' : 'Krishna',
    name: ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima/Amavasya'][Math.floor(diff / 12) % 15]
  };
}
function getYoga(sunSid, moonSid) {
  let sum = norm360(sunSid + moonSid);
  return Math.floor(sum / (360 / 27)) + 1;
}
function getKarana(sunSid, moonSid) {
  return window.JANMA_KARANA.calculate(sunSid, moonSid);
}
function getVara(jday) {
  return (Math.floor(jday + 1.5) % 7); // 0=Sun, 1=Mon...
}

function isCombust(planet, jday, sunSid) {
  if (planet === 'Sun' || planet === 'Moon' || planet === 'Rahu' || planet === 'Ketu') return false;
  const pSid = getPos(new Date((jday - 2440587.5) * 864e5))[planet].sid;
  const diff = Math.abs(norm360(pSid - sunSid));
  const orbs = { Mercury: 14, Venus: 10, Mars: 17, Jupiter: 11, Saturn: 15 };
  return diff < (orbs[planet] || 10);
}

/**
 * findGeneralMuhurta
 * Evaluates the auspiciousness of a time range for different life activities.
 */
function findGeneralMuhurta() {
  if (!BIRTH_PLANETS || !BIRTH_ASC) { alert('Load birth details first'); return; }
  const type = document.getElementById('muhurtaType').value;
  const el = document.getElementById('conjList');
  el.innerHTML = `<div style="padding:20px;text-align:center;color:var(--gold);">🔍 Finding Best Muhurtas for ${type.charAt(0).toUpperCase() + type.slice(1)}...</div>`;

  const sd = new Date(centerDate.getTime() - winDays / 2 * 864e5);
  const ed = new Date(centerDate.getTime() + winDays / 2 * 864e5);
  const results = [];

  let d = new Date(sd);
  while (d < ed) {
    const jday = jd(d.getFullYear(), d.getMonth() + 1, d.getDate(), 12);
    const pos = getPos(d);
    const t = getTithi(jday);
    const moonNak = determineNakshatra(pos.Moon.sid);
    const vara = getVara(jday);

    let score = 0;
    let dayOk = false;
    let info = "";

    const reasons = [];
    // Apply Abhijit Muhurta boost (since simulation checks at exactly 12:00 PM noon)
    const isAbhijit = true; // 12:00 PM falls inside 11:36-12:24 window

    switch (type) {
      case 'marriage':
        const favNaks = ['Pushya', 'Punarvasu', 'Revati', 'Chitra', 'Shravana', 'Dhanishtha', 'Hasta', 'Ashwini', 'Mrigashirsha', 'Shatabhisha'];
        dayOk = favNaks.includes(moonNak.name);
        if (dayOk) {
          reasons.push(`${moonNak.name} is auspicious for human relations`);
          if (!isCombust('Jupiter', jday, pos.Sun.sid) && !isCombust('Venus', jday, pos.Sun.sid)) {
            score = 8;
            reasons.push("Jupiter & Venus strong (not combust)");
          } else {
            score = 5;
          }
        }
        break;
      case 'exams':
        const examNaks = ['Krittika', 'Bharani', 'Ashlesha', 'Magha', 'Mula', 'Vishakha', 'Shravana'];
        dayOk = examNaks.includes(moonNak.name) && !pos.Mercury.retro;
        if (dayOk) {
          score = 7;
          reasons.push(`${moonNak.name} supports deep learning/exams`);
          if (isAbhijit) reasons.push("Abhijit Muhurta timing (strong start)");
        }
        break;
      case 'business':
        const bizStartNaks = ['Ashwini', 'Rohini', 'Pushya', 'Uttara Phalguni', 'Chitra', 'Anuradha'];
        const bizPermNaks = ['Rohini', 'Uttara Phalguni', 'Uttara Ashadha', 'Uttara Bhadrapada'];
        dayOk = bizStartNaks.includes(moonNak.name) || bizPermNaks.includes(moonNak.name);
        if (dayOk) {
          score = bizPermNaks.includes(moonNak.name) ? 9 : 7;
          if (bizPermNaks.includes(moonNak.name)) reasons.push(`${moonNak.name} provides permanent stability`);
          else reasons.push(`${moonNak.name} favors agility and growth`);
          if (isAbhijit) reasons.push("Abhijit Muhurta (87% success rate)");
        }
        break;
      case 'enemies': // Can map to Loan Repayment
        const loanPayNaks = ['Hasta'];
        if (vara === 2 || vara === 6 || vara === 0) {
          dayOk = false; // Avoid Tue, Sat, Sun
        } else if (moonNak.name === 'Hasta') {
          dayOk = true;
          score = 8;
          reasons.push("Hasta brings prosperity for paying OFF loans (avoid taking)");
        }
        break;
      case 'meetings':
        const meetNaks = ['Hasta', 'Punarvasu'];
        dayOk = meetNaks.includes(moonNak.name);
        if (dayOk) {
          score = 7;
          reasons.push(`${moonNak.name} supports successful agreements`);
          if (isAbhijit) reasons.push("Abhijit Muhurta invincibility");
        }
        break;
      case 'travel':
        const travelAvoid = ['Vishakha', 'Uttara Phalguni', 'Uttara Bhadrapada', 'Uttara Ashadha', 'Magha', 'Ardra', 'Bharani', 'Ashlesha', 'Krittika', 'Jyeshtha', 'Mula'];
        const travelGood = ['Ashwini', 'Punarvasu', 'Hasta', 'Pushya', 'Anuradha', 'Shravana', 'Dhanishtha', 'Revati', 'Mrigashirsha'];

        if (travelAvoid.includes(moonNak.name)) {
          dayOk = false;
        } else if (travelGood.includes(moonNak.name)) {
          dayOk = true;
          score = 8;
          reasons.push(`${moonNak.name} strongly supports travel/networking`);
        }
        break;
      case 'medicine':
        dayOk = t.phase === 'Shukla' && ![4, 9, 14].includes(t.num);
        if (dayOk) {
          score = 8;
          reasons.push("Shukla Paksha growth & safe Tithi");
        }
        break;
      case 'property':
        const propNaks = ['Rohini', 'Uttara Phalguni', 'Uttara Ashadha', 'Uttara Bhadrapada'];
        const foundationNaks = ['Krittika', 'Bharani', 'Ashlesha', 'Magha', 'Mula', 'Vishakha', 'Purva Phalguni', 'Purva Ashadha', 'Purva Bhadrapada'];

        dayOk = propNaks.includes(moonNak.name) || foundationNaks.includes(moonNak.name);
        if (dayOk) {
          score = propNaks.includes(moonNak.name) ? 9 : 7;
          if (propNaks.includes(moonNak.name)) reasons.push(`Stable ${moonNak.name} for purchase/registration`);
          else reasons.push(`${moonNak.name} good for Foundation Laying`);
          if (isAbhijit) reasons.push("Abhijit Muhurta (89% property success)");
        }
        break;
      case 'pilgrimage':
        dayOk = ['Shravana', 'Revati'].includes(moonNak.name);
        if (dayOk) {
          score = 7;
          reasons.push("Pure Shukla phase & Jupiter strength");
        }
        break;
    }

    if (score > 0) {
      // Hour-level Lagna check for Travel/Business/Marriage
      for (let h = 0; h < 24; h += 1) { // Check every hour
        const jdH = jd(d.getFullYear(), d.getMonth() + 1, d.getDate(), h);
        const ascP = computeAsc(jdH, BIRTH.lat, BIRTH.lon, BIRTH.utcOff, BIRTH.ayan, 1);
        const benefics = ['Jupiter', 'Venus', 'Mercury'];
        let bCount = 0;
        benefics.forEach(p => {
          const house = ((pos[p].sn - ascP.sn + 12) % 12) + 1;
          if ([1, 4, 5, 7, 9, 10].includes(house)) bCount++;
          if ([6, 8, 12].includes(house)) bCount--;
        });

        if (bCount >= 1 || ['enemies', 'medicine', 'property'].includes(type)) {
          // Hora Check
          const horas = getHora(jday, BIRTH.lat, BIRTH.lon, BIRTH.utcOff);
          const curH = horas.find(hor => h >= hor.start * 24 - 0.01 && h < hor.end * 24 + 0.01) || horas[0];
          const luckyLords = ["Jupiter", "Venus", "Moon", "Mercury", LORDS[BIRTH_ASC?.sn]];
          const isLuckyH = luckyLords.includes(curH.lord);

          const insight = getPersonalHoraInsight(curH.lord, BIRTH_ASC.sign, BIRTH_PLANETS.Moon.nak);
          const isSpecial = insight.navStr.includes("Ati") || insight.navStr.includes("Sampat") || insight.navStr.includes("Kshem");

          results.push({
            date: new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(h), 0),
            tithi: `${t.name} (${t.phase})`,
            nak: moonNak.name,
            lagna: ascP.sign,
            hora: curH.lord,
            isLuckyHora: isLuckyH,
            isSpecialHora: isSpecial,
            tara: insight.navStr,
            score: score + bCount + (isLuckyH ? 2 : 0) + (isSpecial ? 2 : 0),
            reasons: reasons.join(", ") + (bCount > 0 ? `, Strong ${ascP.sign} Lagna` : '') + (isLuckyH ? `, Lucky ${curH.lord} Hora` : '') + (isSpecial ? `, ${insight.navStr} Sync` : '')
          });
          if (results.length > 30) break;
        }
      }
    }
    d = new Date(d.getTime() + 864e5);
    if (results.length > 50) break;
  }
  displayMuhurtaResults(results, el, type);
}

function displayMuhurtaResults(results, el, type) {
  const icons = { marriage: '♥', exams: '✍', business: '💰', enemies: '⚔', meetings: '🤝', travel: '✈', medicine: '💊', property: '🏠', pilgrimage: '⛩' };
  el.innerHTML = `<h3 style="color:var(--gold);padding:10px;font-size:12px;">${icons[type] || '🎯'} Auspicious ${type.charAt(0).toUpperCase() + type.slice(1)} Muhurtas</h3>`;
  if (!results.length) {
    el.innerHTML += '<div class="conj-item">No ideal Muhurtas found. Try another period.</div>';
  } else {
    results.sort((a, b) => b.score - a.score).slice(0, 30).forEach(r => {
      el.innerHTML += `<div class="conj-item" style="border-left-color:var(--gold)">
                <strong style="color:var(--text)">${fmtFull(r.date)}</strong><br>
                <div style="font-size:9px;color:var(--muted);margin-top:4px;">
                    Tithi: <span style="color:var(--cyan)">${r.tithi}</span> | 
                    Nakshatra: <span style="color:var(--cyan)">${r.nak}</span><br>
                    Lagna: <span style="color:var(--gold2)">${r.lagna}</span> | 
                    Hora: <span style="color:${r.isSpecialHora ? 'var(--gold)' : 'var(--text)'};font-weight:${r.isSpecialHora ? 'bold' : 'normal'};">${r.isSpecialHora ? '🌟 ' : ''}${r.hora}</span> <span style="font-size:8px;color:var(--muted)">(${r.tara})</span> |
                    Score: <span style="color:var(--green)">${r.score}</span>
                </div>
                <div style="font-size:8.5px;color:var(--gold);margin-top:4px;font-style:italic;opacity:0.8;">
                    ${r.reasons}
                </div>
            </div>`;
    });
  }
  document.getElementById('conjPanel').classList.add('open');
}

function searchActivatedCombined() {
  if (!BIRTH_PLANETS || !BIRTH_ASC) { alert('Load birth details first'); return; }
  const selectedHouses = [];
  for (let i = 1; i <= 12; i++) {
    if (document.getElementById(`chkActH${i}`).checked) selectedHouses.push(i);
  }
  const selectedPlanets = [];
  for (const p of Object.keys(PCFG)) {
    const chk = document.getElementById(`chkActP${p}`);
    if (chk && chk.checked) selectedPlanets.push(p);
  }

  if (selectedHouses.length === 0) { alert('Select at least one house'); return; }
  if (selectedPlanets.length === 0) { alert('Select at least one planet'); return; }

  const startVal = document.getElementById('actStart').value;
  const endVal = document.getElementById('actEnd').value;
  if (!startVal || !endVal) { alert('Select search period'); return; }

  const el = document.getElementById('activatedList');
  el.innerHTML = '<div style="padding:20px;text-align:center;color:var(--gold);font-family:Courier New,monospace;">🔍 Searching... <span id="searchStatus"></span></div>';
  const statusTab = document.getElementById('searchStatus');

  const sd = new Date(startVal);
  const ed = new Date(endVal);

  const results = [];
  let d = new Date(sd);
  let currentPeriod = null;

  function runChunk() {
    const chunkEndTime = Date.now() + 60;
    while (d <= ed && Date.now() < chunkEndTime) {
      const pos = getPos(d);
      const dayActs = {};
      let allActive = true;
      for (const h of selectedHouses) {
        const hActs = isHouseActivated(h, pos, BIRTH_PLANETS, BIRTH_ASC, selectedPlanets);
        if (!hActs) { allActive = false; break; }
        dayActs[h] = hActs;
      }

      if (allActive) {
        if (!currentPeriod) currentPeriod = { start: new Date(d), end: new Date(d), acts: dayActs };
        else {
          currentPeriod.end = new Date(d);
          // Keep a unique set of activators for the period? 
          // For simplicity, we just keep the first day's or merge.
        }
      } else {
        if (currentPeriod) { results.push(currentPeriod); currentPeriod = null; }
      }
      d = new Date(d.getTime() + 1 * 864e5);
    }

    if (d <= ed) {
      statusTab.textContent = fmtD(d);
      setTimeout(runChunk, 5);
    } else {
      if (currentPeriod) results.push(currentPeriod);
      displayResults();
    }
  }

  function displayResults() {
    el.innerHTML = `<h3 style="color:var(--gold);padding:10px;font-size:12px;">Activation Periods (${selectedHouses.map(h => 'H' + h).join('+')})</h3>`;
    if (!results.length) {
      el.innerHTML += '<div class="conj-item">No combined activations found in this range.</div>';
    } else {
      results.forEach(r => {
        const dur = Math.round((r.end - r.start) / 864e5) + 1;
        let actHtml = "";
        for (const h in r.acts) {
          actHtml += `<div style="font-size:8.5px;color:rgba(200,168,75,0.7);margin-top:2px;">H${h}: ${r.acts[h].join(', ')}</div>`;
        }
        el.innerHTML += `<div class="conj-item" style="border-left-color:var(--gold)">
          <strong style="color:var(--text)">${fmtD(r.start)} — ${fmtD(r.end)}</strong>
          <span style="font-size:9px;color:var(--muted);margin-left:8px;">(${dur} days)</span>
          ${actHtml}
        </div>`;
      });
    }
  }

  setTimeout(runChunk, 10);
}
window.searchActivatedCombined = searchActivatedCombined;

// ═══════════════════════════════════════════════════════════
//  VIMSHOTTARI DASHA
// ═══════════════════════════════════════════════════════════
const VORD = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
const VYRS = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
const VCOL = { Ketu: '#8B4513', Venus: '#FF69B4', Sun: '#FFA500', Moon: '#9370DB', Mars: '#DC143C', Rahu: '#4A7A7A', Jupiter: '#DAA520', Saturn: '#4682B4', Mercury: '#32CD32' };
// Same window-exposure fix as SIGNS/LORDS/SIGNSYM above — other files
// reference window.VYRS (and potentially window.VORD/window.VCOL).
window.VORD = VORD;
window.VYRS = VYRS;
window.VCOL = VCOL;
function buildVimsh(birthDate, moonNakLord, elapsedInLord, totalYrsOfLord) {
  const dashas = [], birthMs = birthDate.getTime();
  let idx = VORD.indexOf(moonNakLord);
  let cur = new Date(birthDate);
  const rem = totalYrsOfLord - elapsedInLord;
  let end = new Date(cur.getTime() + rem * 365.25 * 86400000);

  // Enumerable, memoized subs retain the original public tree structure, with
  // exact same millisecond arithmetic. Unvisited branches allocate nothing.
  const lazySubs = (item, startMs, endMs, lord, level, clip) => {
    Object.defineProperty(item, 'subs', { enumerable:true, configurable:true,
      get() {
        const list = addSubs(startMs, endMs, lord, level, clip);
        Object.defineProperty(item, 'subs', {value:list, writable:true, enumerable:true, configurable:true});
        return list;
      },
      set(list) { Object.defineProperty(item, 'subs', {value:list, writable:true, enumerable:true, configurable:true}); }
    });
  };
  const addSubs = (startMs, endMs, lord, level, clip) => {
    const list = [], duration = endMs - startMs;
    let s = new Date(startMs), lIdx = VORD.indexOf(lord);
    for (let i = 0; i < 9; i++) {
      const subLord = VORD[(lIdx + i) % 9], subYrs = VYRS[subLord];
      const subDur = (duration * subYrs) / 120;
      const e = new Date(s.getTime() + subDur);
      if (!clip || e.getTime() > birthMs) {
        const item = {lord:subLord, start:new Date(clip ? Math.max(s.getTime(),birthMs) : s.getTime()), end:new Date(e)};
        if (level < 5) lazySubs(item, s.getTime(), e.getTime(), subLord, level + 1, clip);
        list.push(item);
      }
      s = e;
    }
    return list;
  };
  const initialMD = {lord:moonNakLord, start:new Date(cur), end, years:rem, partial:true};
  const fullMDStart = new Date(cur.getTime() - elapsedInLord * 365.25 * 86400000);
  lazySubs(initialMD, fullMDStart.getTime(), end.getTime(), moonNakLord, 2, true);
  dashas.push(initialMD);
  cur = end; idx = (idx + 1) % 9;
  for (let i = 0; i < 26; i++) {
    const lord = VORD[idx], yrs = VYRS[lord];
    end = new Date(cur.getTime() + yrs * 365.25 * 86400000);
    const md = {lord, start:new Date(cur), end, years:yrs};
    lazySubs(md, cur.getTime(), end.getTime(), lord, 2, false);
    dashas.push(md);
    cur = end; idx = (idx + 1) % 9;
    if (cur.getFullYear() > 2085) break;
  }
  return dashas;
}

// Determine Moon nakshatra lord from sidereal Moon longitude
function getMoonNakLord(moonSidLon) {
  const NAKS = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'PurvaPhalguni', 'UttaraPhalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'PurvaAshadha', 'UttaraAshadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'PurvaBhadra', 'UttaraBhadra', 'Revati'];
  const NAK_LORDS = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury', 'Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury', 'Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
  const nakIdx = Math.floor(moonSidLon / (360 / 27));
  const lord = NAK_LORDS[nakIdx % 27];
  const posInNak = (moonSidLon % (360 / 27)) / (360 / 27); // 0-1
  return { lord, posInNak, nak: NAKS[nakIdx % 27], elapsed: VYRS[lord] * posInNak };
}

let VIMSH = [];
function rebuildDashas() {
  const moonLonSid = BIRTH_PLANETS?.Moon?.sid || 0;
  const nakInfo = getMoonNakLord(moonLonSid);
  VIMSH = buildVimsh(BIRTH.date, nakInfo.lord, nakInfo.elapsed, VYRS[nakInfo.lord]);
}
function getVimsh(d) { for (const v of VIMSH) if (d >= v.start && d < v.end) return v; return VIMSH[VIMSH.length - 1] || { lord: '?', end: new Date() }; }

// ═══════════════════════════════════════════════════════════
//  YOGINI DASHA
// ═══════════════════════════════════════════════════════════
const YORD = ['Mangala', 'Pingala', 'Dhanya', 'Bhramari', 'Bhadrika', 'Ulka', 'Siddha', 'Sankata'];
const YYRS = { Mangala: 1, Pingala: 2, Dhanya: 3, Bhramari: 4, Bhadrika: 5, Ulka: 6, Siddha: 7, Sankata: 8 };
const YPLANET = { Mangala: 'Moon', Pingala: 'Sun', Dhanya: 'Jupiter', Bhramari: 'Mars', Bhadrika: 'Mercury', Ulka: 'Saturn', Siddha: 'Venus', Sankata: 'Rahu' };
const YCOL = { Mangala: '#9370DB', Pingala: '#FFA500', Dhanya: '#DAA520', Bhramari: '#DC143C', Bhadrika: '#32CD32', Ulka: '#4682B4', Siddha: '#FF69B4', Sankata: '#888888' };

let YOGINI = [];
function buildYoginiDasha(birthDate = BIRTH.date, moonSid = BIRTH_PLANETS?.Moon?.sid ?? 0) {
  // Yogini lord from Moon nakshatra (same nakshatra, but 8-cycle map)
  const nakIdx = Math.floor(moonSid / (360 / 27));
  const yIdx = nakIdx % 8;
  const lord = YORD[yIdx];
  const posInNak = (moonSid % (360 / 27)) / (360 / 27);
  const elap = YYRS[lord] * posInNak;
  const yoginis = [];
  let idx = yIdx, cur = new Date(birthDate);
  const rem = YYRS[lord] - elap;
  let end = new Date(cur.getTime() + rem * 365.25 * 86400000);
  yoginis.push({ lord, planet: YPLANET[lord], start: new Date(cur), end, years: rem, partial: true });
  cur = end; idx = (idx + 1) % 8;
  for (let i = 0; i < 70; i++) {
    const yl = YORD[idx], yrs = YYRS[yl];
    end = new Date(cur.getTime() + yrs * 365.25 * 86400000);
    yoginis.push({ lord: yl, planet: YPLANET[yl], start: new Date(cur), end, years: yrs });
    cur = end; idx = (idx + 1) % 8;
    if (cur.getFullYear() > 2085) break;
  }
  return yoginis;
}
function getYogini(d) { for (const y of YOGINI) if (d >= y.start && d < y.end) return y; return YOGINI[YOGINI.length - 1] || { lord: '?', planet: '?', end: new Date() }; }

// ═══════════════════════════════════════════════════════════
//  SADE SATI / DHAIYA (uses current natal Moon sign)
// ═══════════════════════════════════════════════════════════
function getMoonSignNum() { return BIRTH_PLANETS?.Moon?.sn ?? 1; }
function sadeSati(satSn) { const m = getMoonSignNum(); for (const o of [-1, 0, 1]) if (((m + o + 12) % 12) === satSn) return true; return false; }
function dhaiyya(satSn) { const m = getMoonSignNum(); for (const o of [3, 7]) if (((m + o) % 12) === satSn) return true; return false; }

// ═══════════════════════════════════════════════════════════
//  TRANSIT DATA CACHE & SERIES
// ═══════════════════════════════════════════════════════════
const posCache = new Map();
function getPos(date) {
  const k = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}-${BIRTH.ayan}-${BIRTH.ephem}-${window.NODE_MODE}-${chartFocus}-${BIRTH_ASC?.sn}-${BIRTH_PLANETS?.Moon?.sn}-${!!window.sweLoaded}`;
  if (!posCache.has(k)) {
    // Use noon UT for transit positions
    const j2 = jd(date.getFullYear(), date.getMonth() + 1, date.getDate(), 12.0);
    const raw = computeAll(j2, BIRTH.ayan, 1);
    const r = {};
    for (const [p, d] of Object.entries(raw)) {
      const house = s2h(d.sn, BIRTH_ASC?.sn ?? 0);
      const nakInfo = determineNakshatra(d.sid);
      r[p] = { ...d, house, nak: nakInfo.name, pada: nakInfo.pada, nl: nakInfo.lord, sl: getSubLord(d.sid, nakInfo.lord) };
    }
    posCache.set(k, r);
    if (posCache.size > 8192) posCache.delete(posCache.keys().next().value);
  }
  return posCache.get(k);
}
function getSubLord(sidLon, nakLord) {
  if (!nakLord) return '';
  const dashaSeq = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
  const dashaYears = [7, 20, 6, 10, 7, 18, 16, 19, 17];
  const nakSize = 360 / 27;
  let startIdx = dashaSeq.indexOf(nakLord);
  if (startIdx === -1) return '';
  let degInNak = sidLon % nakSize;
  let accumulatedDeg = 0;
  for (let i = 0; i < 9; i++) {
    let currIdx = (startIdx + i) % 9;
    let subSize = (dashaYears[currIdx] / 120) * nakSize;
    accumulatedDeg += subSize;
    if (degInNak < accumulatedDeg) return dashaSeq[currIdx];
  }
  return '';
}
function clearCache() { posCache.clear(); if (computeAll._rawCache) computeAll._rawCache.entries.clear(); }

function buildSeries(sd, ed) {
  const totalD = (ed - sd) / 864e5;
  const step = totalD > 3650 ? 7 : totalD > 730 ? 3 : totalD > 180 ? 2 : 1;
  const dates = [], positions = {}, sids = {};
  for (const p of Object.keys(PCFG)) { positions[p] = []; sids[p] = []; }
  let d = new Date(sd);
  while (d <= ed) {
    dates.push(new Date(d));
    const pos = getPos(d);
    for (const p of Object.keys(PCFG)) {
      positions[p].push(pos[p].house);
      sids[p].push(pos[p].sid);
    }
    d = new Date(d.getTime() + step * 864e5);
  }
  return { dates, positions, sids };
}

function contH(arr) {
  const c = [arr[0]]; let off = 0;
  for (let i = 1; i < arr.length; i++) {
    const df = arr[i] - arr[i - 1];
    if (df < -6) off += 12; else if (df > 6) off -= 12;
    c.push(arr[i] + off);
  }
  return c;
}

function findConjs(sd, ed) {
  const conjs = [], step = Math.max(1, Math.round((ed - sd) / 864e5 / 200));
  let d = new Date(sd); const prev = {};
  while (d <= ed) {
    const pos = getPos(d);
    const pl = Object.keys(PCFG);
    for (let i = 0; i < pl.length; i++)for (let j = i + 1; j < pl.length; j++) {
      const p1 = pl[i], p2 = pl[j], h = pos[p1].house;
      if (pos[p1].house === pos[p2].house) {
        const key = `${p1}_${p2}_${h}`;
        if (!prev[key] || ((d - prev[key]) / 864e5) > 28) {
          prev[key] = new Date(d);
          const sc = scoreConj(p1, p2, h);
          conjs.push({ date: new Date(d), p1, p2, house: h, sign: pos[p1].sign, sc });
        }
      }
    }
    d = new Date(d.getTime() + step * 864e5);
  }
  return conjs;
}

// ═══════════════════════════════════════════════════════════
//  STATE
// ═══════════════════════════════════════════════════════════
let TODAY = new Date();
let centerDate = new Date(TODAY);
let winDays = 365;
let activePlanets = new Set(Object.keys(PCFG));
let showVimsh = true, showYogini = false, showConj = false, showNatal = true, showAspects = false, showRetro = false, showDegLabel = false;
let showNatalConj = false, showNatalAspects = false;
let showVarshaphala = false, VARSHA_CHART = null;
window.showVarshaphala = false;
window.VARSHA_CHART = null;
let conjOpen = false, chartFocus = 'lagna', showKarakas = false, trackAK = false, trackAmK = false, trackDK = false;
let animating = false, animTimer = null;
const activeAspects = new Set(['0', '60', '90', '120', '180', 'vedic']);

// ═══════════════════════════════════════════════════════════
//  KARAKAS
// ═══════════════════════════════════════════════════════════
function calculateCharkarakas() {
  const KARAKA_LABELS = ['AK', 'AmK', 'BK', 'MK', 'PK', 'GK', 'DK'];
  if (!BIRTH_PLANETS) return;
  const pList = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']
    .map(p => ({ name: p, deg: parseFloat(BIRTH_PLANETS[p].deg) }))
    .sort((a, b) => b.deg - a.deg);

  pList.forEach((p, i) => {
    if (i < KARAKA_LABELS.length) BIRTH_PLANETS[p.name].karaka = KARAKA_LABELS[i];
  });
}
window.calculateCharkarakas = calculateCharkarakas;

function getKarakaStrength(planet, signNum) {
  const exaltations = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 }; // Aries=0...
  const debilitations = { Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0 };
  const lords = LORDS; // Standard lords array should be available

  if (exaltations[planet] === signNum) return { score: 100, label: 'Exaltation', color: 'var(--gold)' };
  if (debilitations[planet] === signNum) return { score: 10, label: 'Debilitation', color: 'var(--rose)' };
  if (LORDS[signNum] === planet) return { score: 80, label: 'Own Sign', color: 'var(--green)' };

  // Natural friendships can be used for more granularity
  const rIdx = LORDS.indexOf(planet);
  const signLord = LORDS[signNum];
  const rel = NAT_REL[planet]?.[signLord] ?? 0;

  if (rel > 0) return { score: 60, label: 'Friendly Sign', color: 'var(--cyan)' };
  if (rel < 0) return { score: 30, label: 'Enemy Sign', color: 'rgba(255,100,100,.8)' };
  return { score: 45, label: 'Neutral Sign', color: 'var(--muted)' };
}

// D-chart types
const DCHART_TYPES = [
  { d: 1, name: 'D1', full: 'Rasi (Birth Chart)', desc: 'All life matters' },
  { d: 'indu', name: 'Indu', full: 'Indu Lagna', desc: 'Wealth & Prosperity' },
  { d: 'arudha', name: 'Arudha', full: 'Arudha Lagna', desc: 'Public Status & Image' },
  { d: 2, name: 'D2', full: 'Hora', desc: 'Wealth' },
  { d: 3, name: 'D3', full: 'Drekkana', desc: 'Siblings & courage' },
  { d: 4, name: 'D4', full: 'Chaturthamsa', desc: 'Property & fortune' },
  { d: 7, name: 'D7', full: 'Saptamsa', desc: 'Children' },
  { d: 9, name: 'D9', full: 'Navamsa', desc: 'Spouse & dharma' },
  { d: 10, name: 'D10', full: 'Dasamsa', desc: 'Career & profession' },
  { d: 12, name: 'D12', full: 'Dvadasamsa', desc: 'Parents' },
  { d: 16, name: 'D16', full: 'Shodasamsa', desc: 'Vehicles & comforts' },
  { d: 20, name: 'D20', full: 'Vimshamsa', desc: 'Spiritual progress' },
  { d: 24, name: 'D24', full: 'Siddhamsa', desc: 'Education' },
  { d: 27, name: 'D27', full: 'Nakshatramsa', desc: 'Strengths' },
  { d: 30, name: 'D30', full: 'Trimshamsa', desc: 'Misfortune' },
  { d: 60, name: 'D60', full: 'Shashtiamsa', desc: 'Past karma' },
];

// ═══════════════════════════════════════════════════════════
//  CANVAS SETUP
// ═══════════════════════════════════════════════════════════
const DPR = Math.min(window.devicePixelRatio || 1, 2);
const PAD = { top: 22, right: 22, bottom: 48, left: 60 };

function getHexVar(v) {
  const c = getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  return c;
}

function setupCanvas(cv, w, h) {
  cv.width = w * DPR; cv.height = h * DPR;
  cv.style.width = w + 'px'; cv.style.height = h + 'px';
  const ctx = cv.getContext('2d'); ctx.scale(DPR, DPR);
  return ctx;
}
function setupAutoCanvas(cv, h) {
  const w = cv.parentElement.clientWidth;
  return { ctx: setupCanvas(cv, w, h), w, h };
}
// ── Jaimini / Parashari Argala and Virodhargala ───────────────────────────
// Sign-based calculation: 2nd, 4th, 5th and 11th cause Argala; 12th, 10th,
// 9th and 3rd respectively obstruct it. Nine classical grahas only.
let ARGALA_SELECTED_SIGN = null;
let ARGALA_ACTIVE_PLANETS = null;
let ARGALA_ACTIVE_ASC = null;
const ARGALA_GRAHAS = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const ARGALA_PAIRS = [
  { house:2, obstruction:12, label:'Sustenance', sourceOffset:1, blockOffset:11 },
  { house:4, obstruction:10, label:'Drive / progress', sourceOffset:3, blockOffset:9 },
  { house:5, obstruction:9, label:'Secondary support', sourceOffset:4, blockOffset:8 },
  { house:11, obstruction:3, label:'Gains / catalyst', sourceOffset:10, blockOffset:2 }
];
function computeArgalaForSign(targetSign, planets) {
  if (window.JYOTISH_SHARED_ENGINE?.argalaForSign) {
    const result = window.JYOTISH_SHARED_ENGINE.argalaForSign(targetSign, planets);
    return result?.status === 'calculated' ? result : null;
  }
  return null;
}
function renderArgalaDetail(signIndex, planets, asc) {
  const panel = document.getElementById('argalaDetailPanel');
  if (!panel) return;
  const result = computeArgalaForSign(signIndex, planets);
  if (!result) { panel.style.display = 'none'; return; }
  const signLabel = `${SIGNSYM[signIndex]} ${SIGNS[signIndex]}`;
  const chips = list => list.length ? list.map(x => `${x.planet} (${x.degree.toFixed(1)}°)`).join(', ') : '—';
  const signPicker = SIGNS.map((name,i)=>`<button type="button" data-argala-sign="${i}" style="padding:3px 6px;border:1px solid ${i===signIndex?'#66e0a3':'var(--border3,#444)'};border-radius:4px;background:${i===signIndex?'rgba(102,224,163,.16)':'transparent'};color:${i===signIndex?'#66e0a3':'var(--text)'};font-size:9px;cursor:pointer;">${SIGNSYM[i]} ${name.slice(0,3)}</button>`).join('');
  const activeChart = DCHART_TYPES.find(x=>String(x.d)===String(CURRENT_DIV))?.name || 'D1';
  panel.innerHTML = `<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:7px;"><b style="color:#66e0a3;font-size:12px;">Argala on ${signLabel}</b><span style="color:var(--muted,#999);">${activeChart} · Select any sign or tap its chart cell.</span></div>`+
    `<div style="display:flex;gap:4px;flex-wrap:wrap;margin:0 0 8px;">${signPicker}</div>`+
    `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:6px;">` + result.groups.map(g =>
      `<div style="padding:6px;border:1px solid var(--border3,#444);border-radius:4px;">`+
      `<b>${g.house}th Argala</b> <span style="color:var(--muted,#999);">(${g.label})</span><br>`+
      `<span style="color:#66e0a3;">${SIGNS[(signIndex+g.sourceOffset)%12]}:</span> ${chips(g.argala)}<br>`+
      `<b>${g.obstruction}th Virodhargala</b><br><span style="color:#ff9a9a;">${SIGNS[(signIndex+g.blockOffset)%12]}:</span> ${chips(g.virodha)}<br>`+
      `<span style="color:var(--gold,#ffd700);">${g.status}</span>`+
      `${g.quarterChecks?.length?`<div style="margin-top:4px;font-size:9px;color:var(--muted);">Quarter check: ${g.quarterChecks.map(q=>`${q.planet} Q${q.quarter} → ${q.quarterBlocked?'blocked by '+q.blockedBy.join(', '):'no matching-quarter obstruction'}`).join('; ')}</div>`:''}</div>`).join('') + `</div>`+
    `${result.vipareetaArgala?.present?`<div style="margin-top:7px;color:#ffcc80;font-size:10px;"><b>Vipareeta Argala:</b> three or more malefics in the 3rd — ${result.vipareetaArgala.planets.join(', ')}. Reported separately from ordinary Virodhargala.</div>`:''}`+
    `<div style="margin-top:7px;color:var(--muted,#999);font-size:10px;">Counts are compared first. Quarter matching is shown as a refinement aid; planetary strength still needs to be considered. Argala is distinct from graha/rasi drishti.</div>`;
  panel.querySelectorAll('[data-argala-sign]').forEach(btn=>btn.addEventListener('click',()=>{
    const next=Number(btn.dataset.argalaSign);if(!Number.isInteger(next)||next<0||next>11)return;
    ARGALA_SELECTED_SIGN=next;
    renderArgalaDetail(next,ARGALA_ACTIVE_PLANETS||planets,ARGALA_ACTIVE_ASC||asc);
    drawDChart('dchartCanvas');
  }));
  panel.style.display = 'block';
}
function installArgalaChartInteraction() {
  const canvas = document.getElementById('dchartCanvas');
  if (!canvas || canvas.dataset.argalaBound === '1') return;
  canvas.dataset.argalaBound = '1';
  canvas.addEventListener('click', ev => {
    if (!document.getElementById('chkShowArgala')?.checked) return;
    const rect = canvas.getBoundingClientRect();
    const S = Math.min((parseFloat(canvas.getAttribute('width')) || 300) - 8, 318);
    const M=10, L=S-2*M, U=L/4, P=(c,r)=>({x:M+c*U,y:M+r*U});
    const p00=P(0,0),p20=P(2,0),p40=P(4,0),p02=P(0,2),p11=P(1,1),p31=P(3,1),p22=P(2,2),p13=P(1,3),p33=P(3,3),p42=P(4,2),p04=P(0,4),p24=P(2,4),p44=P(4,4);
    const avg3=(a,b,c)=>({x:(a.x+b.x+c.x)/3,y:(a.y+b.y+c.y)/3});
    const avg4=(a,b,c,d)=>({x:(a.x+b.x+c.x+d.x)/4,y:(a.y+b.y+c.y+d.y)/4});
    const centers={1:avg4(p20,p11,p22,p31),2:avg3(p00,p20,p11),3:avg3(p00,p02,p11),4:avg4(p02,p11,p22,p13),5:avg3(p04,p02,p13),6:avg3(p04,p24,p13),7:avg4(p24,p13,p22,p33),8:avg3(p44,p24,p33),9:avg3(p44,p42,p33),10:avg4(p42,p31,p22,p33),11:avg3(p40,p42,p31),12:avg3(p40,p20,p31)};
    const x=(ev.clientX-rect.left)*S/rect.width, y=(ev.clientY-rect.top)*S/rect.height;
    let best=null, dist=Infinity;
    Object.entries(centers).forEach(([h,c])=>{const d=Math.hypot(x-c.x,y-c.y);if(d<dist){dist=d;best=Number(h);}});
    if (best && dist < S*0.16) {
      const activeAsc = ARGALA_ACTIVE_ASC || BIRTH_ASC;
      const activePlanets = ARGALA_ACTIVE_PLANETS || BIRTH_PLANETS;
      const ascSn = activeAsc?.sn ?? 0;
      ARGALA_SELECTED_SIGN = (ascSn + best - 1) % 12;
      renderArgalaDetail(ARGALA_SELECTED_SIGN, activePlanets, activeAsc);
      drawDChart('dchartCanvas');
    }
  });
}

function drawDChart(cvId, customData) {
  const cv = document.getElementById(cvId || 'dchartCanvas');
  if (!cv) return; // Prevent TypeError if canvas is not found
  const attrW = customData?.width ?? parseFloat(cv.getAttribute('width'));
  const parentW = attrW || (cv.parentElement ? cv.parentElement.clientWidth : 320);
  const S = Math.min(parentW - 8, 318);
  const ctx = setupCanvas(cv, S, S);
  ctx.fillStyle = getHexVar('--bg'); ctx.fillRect(0, 0, S, S);

  const M = 10, L = S - 2 * M, x0 = M, y0 = M, U = L / 4;
  const P = (c, r) => ({ x: x0 + c * U, y: y0 + r * U });
  const p00 = P(0, 0), p20 = P(2, 0), p40 = P(4, 0);
  const p02 = P(0, 2), p11 = P(1, 1), p31 = P(3, 1), p22 = P(2, 2), p13 = P(1, 3), p33 = P(3, 3), p42 = P(4, 2);
  const p04 = P(0, 4), p24 = P(2, 4), p44 = P(4, 4);

  const ln = (a, b) => { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); };
  ctx.strokeStyle = getHexVar('--border3') + '88'; ctx.lineWidth = 1;
  ctx.strokeRect(x0, y0, L, L);
  ln(p20, p02); ln(p02, p24); ln(p24, p42); ln(p42, p20); // Inner diamond
  ln(p00, p44); ln(p40, p04); // Large diagonals

  const avg3 = (a, b, c) => ({ x: (a.x + b.x + c.x) / 3, y: (a.y + b.y + c.y) / 3 });
  const avg4 = (a, b, c, d) => ({ x: (a.x + b.x + c.x + d.x) / 4, y: (a.y + b.y + c.y + d.y) / 4 });
  const CE = {
    1: avg4(p20, p11, p22, p31), 2: avg3(p00, p20, p11), 3: avg3(p00, p02, p11),
    4: avg4(p02, p11, p22, p13), 5: avg3(p04, p02, p13), 6: avg3(p04, p24, p13),
    7: avg4(p24, p13, p22, p33), 8: avg3(p44, p24, p33), 9: avg3(p44, p42, p33),
    10: avg4(p42, p31, p22, p33), 11: avg3(p40, p42, p31), 12: avg3(p40, p20, p31)
  };

  const planetsData = customData ? customData.planets : BIRTH_PLANETS;
  const ascData = customData ? customData.asc : BIRTH_ASC;
  if (!customData?.comparison && !customData?.overlay) { ARGALA_ACTIVE_PLANETS = planetsData; ARGALA_ACTIVE_ASC = ascData; }

  const ascSn = ascData?.sn ?? 0;
  if (customData?.overlay) {
    drawComparisonOverlay(ctx, CE, customData);
    return;
  }
  for (let h = 1; h <= 12; h++) {
    const sn = ((ascSn + h - 1) % 12) + 1, c = CE[h];
    ctx.fillStyle = getHexVar('--gold') || '#FFD700'; ctx.font = 'bold 10px Courier New'; ctx.textAlign = 'center';
    ctx.fillText(sn, c.x, c.y);
  }
  ctx.textAlign = 'left';
  // ─── ASHTAKAVARGA BINDU OVERLAY ───
  // Bindus are a property of the NATAL D1 chart (Ashtakavarga is classically defined
  // only for the Rasi chart). Houses stay fixed with the Ascendant in House 1; the
  // sign occupying each house rotates with the ascendant, exactly as computed above
  // for the sign-number labels — so we look up bindus for that same rotated sign.
  const NO_BINDU_CHART_IDS = ['pD9', 'previewD1Canvas', 'previewD9Canvas']; // divisional (Navamsha) charts, and live-preview charts (which may show a different candidate than natal BIRTH), don't get the natal bindu overlay
  const showBindus = document.getElementById('chkShowBindus')?.checked;
  if (!customData?.comparison && showBindus && window.ASHTAKVARGA && BIRTH_PLANETS && BIRTH_ASC && !NO_BINDU_CHART_IDS.includes(cvId)) {
    try {
      const binduSystem = document.getElementById('selBinduSystem')?.value || 'Sarva';
      const natalAscSn = BIRTH_ASC.sn ?? 0;
      const natalAscDeg = parseFloat(BIRTH_ASC.deg) || 0;
      const allBAV = window.ASHTAKVARGA.computeAllBAV(BIRTH_PLANETS, natalAscSn, natalAscDeg, true);

      let binduAt, strengthOf, label;
      if (binduSystem === 'Sarva') {
        const sav = window.ASHTAKVARGA.computeSAV(allBAV);
        binduAt = (sn0) => sav[sn0];
        strengthOf = (v) => window.ASHTAKVARGA.classifySAVStrength(v);
        label = 'SAV';
      } else {
        const bav = allBAV[binduSystem];
        binduAt = (sn0) => bav ? bav.bindus[sn0] : null;
        strengthOf = (v) => window.ASHTAKVARGA.classifyBAVStrength(binduSystem, v);
        label = binduSystem.substring(0, 2).toUpperCase();
      }
      const binduColorMap = { exceptional: '#00FFAA', strong: '#00DD77', good: '#FFD700', average: '#FFD700', weak: '#FF9955', 'very-weak': '#FF4477' };
      const binduColor = (s) => binduColorMap[s] || '#AAAAAA';

      for (let h = 1; h <= 12; h++) {
        const sn1 = ((ascSn + h - 1) % 12) + 1; // sign (1-based) currently occupying this fixed house
        const sn0 = sn1 - 1;
        const c = CE[h];
        const bindus = binduAt(sn0);
        if (bindus === null || bindus === undefined || !c) continue;
        const strength = strengthOf(bindus);
        const col = binduColor(strength);
        ctx.textAlign = 'left';
        ctx.font = 'bold 9px Courier New';
        ctx.fillStyle = col;
        ctx.fillText(String(bindus), c.x + 12, c.y - 8);
        ctx.font = '6px Courier New';
        ctx.fillStyle = col + 'CC';
        ctx.fillText(label, c.x + 12, c.y - 1);
      }
      ctx.textAlign = 'left';
    } catch (e) { console.error('Ashtakavarga bindu overlay failed:', e); }
  }
  const hmap = {}; for (let i = 1; i <= 12; i++)hmap[i] = [];
  if (planetsData) {
    Object.entries(planetsData)
      .sort((a, b) => parseFloat(a[1].deg) - parseFloat(b[1].deg))
      .forEach(([p, pd]) => {
        // Recompute house relative to the chart's ascendant sign
        const h = ((pd.sn - ascSn + 12) % 12) + 1;
        if (h >= 1 && h <= 12) hmap[h].push({ p, pd });
      });
  }
  if (ascData) {
    const h = 1; // Ascendant is always House 1 in its own chart
    hmap[h].unshift({ p: 'As', pd: { ...ascData, house: 1 } });
  }

  // Vedic Aspect Calculation
  const aspectMap = {}; for (let i = 1; i <= 12; i++) aspectMap[i] = [];
  const showVedicAspects = !customData?.comparison && document.getElementById('chkAspects')?.checked;

  if (showVedicAspects && planetsData) {
    Object.entries(planetsData).forEach(([p, pd]) => {
      if (['Uranus', 'Neptune', 'Pluto'].includes(p)) return;
      const h = pd.house;
      if (!h) return;
      // All planets aspect 7th
      const a7 = ((h + 6 - 1) % 12) + 1; aspectMap[a7].push(p);
      // Special aspects
      if (p === 'Mars') {
        const a4 = ((h + 3 - 1) % 12) + 1; aspectMap[a4].push(p);
        const a8 = ((h + 7 - 1) % 12) + 1; aspectMap[a8].push(p);
      } else if (p === 'Jupiter' || p === 'Rahu' || p === 'Ketu') {
        const a5 = ((h + 4 - 1) % 12) + 1; aspectMap[a5].push(p);
        const a9 = ((h + 8 - 1) % 12) + 1; aspectMap[a9].push(p);
      } else if (p === 'Saturn') {
        const a3 = ((h + 2 - 1) % 12) + 1; aspectMap[a3].push(p);
        const a10 = ((h + 9 - 1) % 12) + 1; aspectMap[a10].push(p);
      }
    });
  }
  // Live dignity (exaltation/debilitation) + combustion, computed on the
  // fly from this chart's own planet data — NOT from any pre-attached
  // .status/.combust field, since getPos() (which feeds every transit
  // chart canvas) never populates those. Works identically for the natal
  // chart and every transit chart, since both are drawn through this
  // same function. Sign-based (whole-sign exalt/debilitation), matching
  // the convention already used elsewhere in this file (getKarakaStrength).
  // Gated by chkShowDignity so it can be toggled off.
  const showDignity = document.getElementById('chkShowDignity')?.checked;

  const DBC_EXALT = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 };
  const DBC_DEBIL = { Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0 };
  const DBC_COMBUST_ORB = { Moon: 12, Mars: 17, Mercury: 14, Jupiter: 11, Venus: 10, Saturn: 15 };
  const sunSid = planetsData?.Sun?.sid;
  const getDignityCombust = (p, pd) => {
    if (p === 'As' || p === 'Sun') return { exalted: false, debilitated: false, combust: false }; // Sun itself is never "combust"
    const exalted = DBC_EXALT[p] === pd.sn;
    const debilitated = DBC_DEBIL[p] === pd.sn;
    let combust = false;
    if (sunSid !== undefined && pd.sid !== undefined && DBC_COMBUST_ORB[p]) {
      const diff = Math.min(Math.abs(pd.sid - sunSid), 360 - Math.abs(pd.sid - sunSid));
      combust = diff < DBC_COMBUST_ORB[p];
    }
    return { exalted, debilitated, combust };
  };
  const ROW_H = 12;
  for (let h = 1; h <= 12; h++) {
    const c = CE[h]; if (!c || !hmap[h].length) continue;
    const planets = hmap[h], n = planets.length, baseY = c.y + 14 - (n * ROW_H) / 2;
    planets.forEach(({ p, pd }, i) => {
      const cfg = PCFG[p], col = p === 'As' ? '#3AF0FF' : (cfg?.color || '#888'), py = baseY + i * ROW_H;
      ctx.beginPath(); ctx.arc(c.x - 14, py, 3, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
      const useShorts = document.getElementById('chkShortNames')?.checked;
      const sym = p === 'As' ? 'As' : (useShorts ? p.substring(0, 2) : (cfg?.sym || p.substring(0, 2)));
      ctx.font = 'bold 8px Courier New'; ctx.fillStyle = col; ctx.fillText(sym, c.x - 8, py + 3);
      if (p !== 'As') {
        ctx.font = '6px Courier New'; ctx.fillStyle = col + '99'; ctx.fillText(Math.floor(pd.deg) + '°', c.x + 5, py + 3);
        if (showDignity) {

          const dbc = getDignityCombust(p, pd);
          let markX = c.x + 20;
          if (dbc.exalted) { ctx.font = 'bold 8px Courier New'; ctx.fillStyle = '#00DD77'; ctx.fillText('↑', markX, py + 3); markX += 8; }
          if (dbc.debilitated) { ctx.font = 'bold 8px Courier New'; ctx.fillStyle = '#FF4477'; ctx.fillText('↓', markX, py + 3); markX += 8; }
          if (dbc.combust) { ctx.font = 'bold 6px Courier New'; ctx.fillStyle = '#FF9F43'; ctx.fillText('(c)', markX, py + 3); }
        }
      }
      //if(p!=='As'){ctx.font='6px Courier New';ctx.fillStyle=col+'99';ctx.fillText(Math.floor(pd.deg)+'°',c.x+5,py+3);}
    });

    // Render House Aspects
    const showAspectPlanets = document.getElementById('chkShowAspectPlanets')?.checked;
    if (showAspectPlanets && aspectMap[h].length > 0) {
      const aspectingPlanets = aspectMap[h].map(p => {
        const cfg = PCFG[p];
        const useShorts = document.getElementById('chkShortNames')?.checked;
        return useShorts ? p.substring(0, 2) : (cfg?.sym || p.substring(0, 2));
      }).join(',');
      ctx.textAlign = 'center';
      ctx.font = 'bold 8px Courier New';
      ctx.fillStyle = getHexVar('--gold') || '#E8C97A';
      ctx.fillText(aspectingPlanets, c.x, c.y - 12);
      ctx.font = 'italic 6px Courier New';
      ctx.fillStyle = getHexVar('--muted');
      ctx.fillText('drishti', c.x, c.y - 19);
    }
  }

  // Optional Arudha markers on the Rasi chart (AL=A1, UL=A12).
  if (!customData && (document.getElementById('chkShowAL')?.checked || document.getElementById('chkShowUL')?.checked || document.getElementById('chkShowAllArudhas')?.checked || document.getElementById('chkShowGrahaArudhas')?.checked)) {
    const ar = calculateArudhaMarkers(ascData, planetsData);
    if (ar) {
      const drawPada=(key,label,color)=>{
        const item=ar[key]; if(!item) return;
        const c=CE[item.chartHouse]; if(!c) return;
        ctx.save(); ctx.textAlign='center'; ctx.font='bold 8px Courier New';
        ctx.fillStyle=color; ctx.fillText(`${label}:${SIGNSYM[item.sign]||item.signName.substring(0,2)}`,c.x,c.y+28);
        ctx.restore();
      };
      if(document.getElementById('chkShowAL')?.checked) drawPada('AL','AL','#42D9FF');
      if(document.getElementById('chkShowUL')?.checked) drawPada('UL','UL','#FF8BCB');
      if(document.getElementById('chkShowAllArudhas')?.checked) {
        const palette=['#42D9FF','#F7C66A','#A6E3A1','#CBA6F7','#F38BA8','#89B4FA','#FAB387','#94E2D5','#F9E2AF','#B4BEFE','#F5C2E7','#CDD6F4'];
        for(let i=1;i<=12;i++) drawPada('A'+i,'A'+i,palette[i-1]);
      }
      if(document.getElementById('chkShowGrahaArudhas')?.checked) {
        const short={Sun:'SuA',Moon:'MoA',Mars:'MaA',Mercury:'MeA',Jupiter:'JuA',Venus:'VeA',Saturn:'SaA',Rahu:'RaA',Ketu:'KeA'};
        const palette=['#F7C66A','#89B4FA','#F38BA8','#A6E3A1','#CBA6F7','#FAB387','#94E2D5','#F9E2AF','#B4BEFE'];
        (ar.graha||[]).forEach((item,i)=>{if(item.status==='calculated'){const c=CE[item.chartHouse];if(!c)return;ctx.save();ctx.textAlign='center';ctx.font='bold 7px Courier New';ctx.fillStyle=palette[i%palette.length];ctx.fillText(`${short[item.planet]}:${SIGNSYM[item.sign]||item.signName.slice(0,2)}`,c.x,c.y+48);ctx.restore();}});
      }
    }
  }
  if (!customData && document.getElementById('chkShowUpagrahas')?.checked) {
    const up=calculateUpagrahas();
    if(up?.status==='calculated') {
      const palette={Gulika:'#FFB347',Mandi:'#C084FC',MandiPhaladeepika:'#DDB6F2',Kaal:'#F38BA8',Mrityu:'#EBA0AC',Yamaghantaka:'#89B4FA',Ardhaprahara:'#A6E3A1',Dhuma:'#F9E2AF',Vyatipata:'#FAB387',Parivesha:'#94E2D5',Indrachapa:'#CBA6F7',Upaketu:'#B4BEFE'};
      Object.entries({Gulika:up.Gulika,Mandi:up.Mandi,MandiPhaladeepika:up.MandiPhaladeepika,Kaal:up.Kaal,Mrityu:up.Mrityu,Yamaghantaka:up.Yamaghantaka,Ardhaprahara:up.Ardhaprahara,Dhuma:up.Dhuma,Vyatipata:up.Vyatipata,Parivesha:up.Parivesha,Indrachapa:up.Indrachapa,Upaketu:up.Upaketu}).forEach(([name,pt])=>{
        if(!pt)return; const c=CE[pt.house]; if(!c)return;
        ctx.save();ctx.textAlign='center';ctx.font='bold 6px Courier New';ctx.fillStyle=palette[name];
        ctx.fillText(`${name==='Gulika'?'Gu':name==='Mandi'?'Ma':name==='MandiPhaladeepika'?'MP':name.slice(0,2)}:${pt.sign.substring(0,3)}`,c.x,c.y+38+(Object.keys(palette).indexOf(name)*6));ctx.restore();
      });
    }
  }

  // Argala overlay: selected sign is outlined; source and obstruction signs are tagged.
  if (!customData && document.getElementById('chkShowArgala')?.checked && planetsData) {
    const target = Number.isInteger(ARGALA_SELECTED_SIGN) ? ARGALA_SELECTED_SIGN : (ascSn % 12);
    if (!Number.isInteger(ARGALA_SELECTED_SIGN)) ARGALA_SELECTED_SIGN = target;
    const ar = computeArgalaForSign(target, planetsData);
    if (ar) {
      const houseForSign = sn => ((sn - ascSn + 12) % 12) + 1;
      const targetHouse = houseForSign(target);
      ctx.save();
      const mark=(sn,color,label)=>{const h=houseForSign(sn),c=CE[h];if(!c)return;ctx.beginPath();ctx.arc(c.x,c.y,18,0,Math.PI*2);ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke();ctx.font='bold 7px Courier New';ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(label,c.x,c.y-21);};
      mark(target,'#66e0a3','TARGET');
      ar.groups.forEach(g=>{mark((target+g.sourceOffset)%12,'#66e0a3',`A${g.house}`);mark((target+g.blockOffset)%12,'#ff8d8d',`V${g.obstruction}`);});
      ctx.restore();
    }
  }

  // Animated Aspect Lines (Drishti)
  if (showVedicAspects && planetsData) {
    ctx.save();
    const time = Date.now() / 1000;
    ctx.setLineDash([5, 5]);
    ctx.lineDashOffset = -time * 15;
    Object.entries(planetsData).forEach(([p, pd]) => {
      if (['Uranus', 'Neptune', 'Pluto', 'As'].includes(p)) return;
      const h = pd.house;
      if (!h) return;
      const targets = [];
      targets.push(((h + 6 - 1) % 12) + 1);
      if (p === 'Mars') { targets.push(((h + 3 - 1) % 12) + 1); targets.push(((h + 7 - 1) % 12) + 1); }
      else if (p === 'Jupiter' || p === 'Rahu' || p === 'Ketu') { targets.push(((h + 4 - 1) % 12) + 1); targets.push(((h + 8 - 1) % 12) + 1); }
      else if (p === 'Saturn') { targets.push(((h + 2 - 1) % 12) + 1); targets.push(((h + 9 - 1) % 12) + 1); }

      const cfg = PCFG[p];
      ctx.strokeStyle = (cfg?.color || '#888') + '33';
      ctx.lineWidth = 1;

      targets.forEach(tH => {
        const start = CE[h], end = CE[tH];
        if (start && end) {
          ctx.beginPath(); ctx.moveTo(start.x, start.y); ctx.lineTo(end.x, end.y); ctx.stroke();
        }
      });
    });
    ctx.restore();
  }

  // Draw natal aspects (lines between houses)
  if (customData?.showAspects || (!customData && showNatalAspects)) {
    const benefics = ['Jupiter', 'Venus', 'Mercury'];
    const pList = customData ? Object.entries(planetsData) : Object.entries(BIRTH_PLANETS || {});
    for (let i = 0; i < pList.length; i++) {
      for (let j = i + 1; j < pList.length; j++) {
        const [p1, pd1] = pList[i]; const [p2, pd2] = pList[j];
        if (['Uranus', 'Neptune', 'Pluto'].includes(p1) || ['Uranus', 'Neptune', 'Pluto'].includes(p2)) continue;

        const diff = Math.abs(norm360(pd1.sid - pd2.sid));
        const house1 = pd1.house, house2 = pd2.house;
        const c1 = CE[house1], c2 = CE[house2];

        let aspColor = null;
        if (Math.abs(diff - 0) < 5) aspColor = 'rgba(255,255,255,0.2)'; // Conjunction
        else if (Math.abs(diff - 120) < 8) aspColor = 'rgba(0,255,136,0.2)'; // Trine
        else if (Math.abs(diff - 180) < 8) aspColor = 'rgba(255,68,68,0.2)'; // Opposition

        if (aspColor) {
          ctx.beginPath(); ctx.moveTo(c1.x, c1.y); ctx.lineTo(c2.x, c2.y);
          ctx.strokeStyle = aspColor; ctx.lineWidth = 1; ctx.setLineDash([2, 2]); ctx.stroke(); ctx.setLineDash([]);
        }
      }
    }
  }
  if (customData?.analysisMarkers) drawMiniAnalysisMarkers(ctx, CE, customData.analysisMarkers);
}


// ═══════════════════════════════════════════════════════════
//  MAIN TRANSIT CHART
// ═══════════════════════════════════════════════════════════
function drawMainChart() {
  const cv = document.getElementById('mainChart');
  const { ctx, w, h } = setupAutoCanvas(cv, cv.parentElement.clientHeight || 500);
  const CW = w - PAD.left - PAD.right, CH = h - PAD.top - PAD.bottom;

  ctx.fillStyle = getHexVar('--bg'); ctx.fillRect(0, 0, w, h);

  const sd0 = new Date(centerDate.getTime() - winDays / 2 * 864e5);
  const ed0 = new Date(centerDate.getTime() + winDays / 2 * 864e5);
  const sd = sd0 < new Date(1970, 0, 1) ? new Date(1970, 0, 1) : sd0;
  const ed = ed0 > new Date(2080, 0, 1) ? new Date(2080, 0, 1) : ed0;

  const data = buildSeries(sd, ed);
  const N = data.dates.length;
  if (N < 2) return;

  const useNakAxis = document.getElementById('chkYAxisNak')?.checked;
  const ascSid = BIRTH_ASC?.sid || 0;

  const toX = d => PAD.left + ((d - sd) / (ed - sd)) * CW;
  const toY = val => {
    if (useNakAxis) {
      // Shift so Ascendant's Nakshatra is at base (House 1)
      const relNak = (val - (ascSid / 13.3333) + 27) % 27;
      return PAD.top + CH - (relNak / 27) * CH;
    }
    // Relative house mapping: House 1 bottom, House 12 top
    return PAD.top + CH - ((val - 1) / 11) * CH;
  };
  const iX = i => PAD.left + (i / (N - 1)) * CW;

  function contWrap(arr, maxW, thres) {
    const c = [arr[0]]; let off = 0;
    for (let i = 1; i < arr.length; i++) {
      const df = arr[i] - arr[i - 1];
      if (df < -thres) off += maxW; else if (df > thres) off -= maxW;
      c.push(arr[i] + off);
    }
    return c;
  }

  // House/Nakshatra band shading
  const HOUSE_COLORS = [
    'rgba(255, 68, 119, 0.1)',   // H1 - Rose
    'rgba(255, 155, 58, 0.08)',  // H2 - Amber
    'rgba(0, 221, 119, 0.08)',   // H3 - Green
    'rgba(68, 170, 255, 0.08)',  // H4 - Sky
    'rgba(200, 168, 75, 0.08)',  // H5 - Gold
    'rgba(255, 68, 68, 0.1)',    // H6 - Red (Dusthana)
    'rgba(155, 111, 255, 0.08)', // H7 - Violet
    'rgba(255, 68, 68, 0.12)',   // H8 - Red (Dusthana)
    'rgba(255, 215, 0, 0.1)',    // H9 - Yellow/Gold
    'rgba(58, 240, 255, 0.08)',  // H10 - Cyan
    'rgba(42, 255, 204, 0.08)',  // H11 - Teal
    'rgba(255, 68, 68, 0.1)'     // H12 - Red (Dusthana)
  ];

  if (useNakAxis) {
    for (let i = 0; i < 27; i++) {
      const nakIdx = (i + Math.floor(ascSid / 13.3333)) % 27;
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.01)' : 'rgba(255,255,255,.03)';
      const y1 = toY((nakIdx + (ascSid / 13.3333)) % 27); // Standardize? No, simpler to use index i
    }
    // Re-paint backgrounds properly for shifted naks
    for (let i = 0; i < 27; i++) {
      const yBottom = PAD.top + CH - (i / 27) * CH;
      const yTop = PAD.top + CH - ((i + 1) / 27) * CH;
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.05)';
      ctx.fillRect(PAD.left, yTop, CW, yBottom - yTop);

      ctx.beginPath(); ctx.moveTo(PAD.left, yBottom); ctx.lineTo(PAD.left + CW, yBottom);
      ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 0.5; ctx.stroke();

      const nakIdx = (i + Math.floor(ascSid / 13.3333)) % 27;
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.font = '6px Courier New';
      ctx.fillText(NAK_NAMES[nakIdx].substring(0, 3), PAD.left - 25, yBottom - 2);
    }
  } else {
    for (let i = 1; i <= 12; i++) {
      ctx.fillStyle = HOUSE_COLORS[i - 1];
      const yBottom = toY(i) + CH / 24;
      const yTop = toY(i) - CH / 24;
      ctx.fillRect(PAD.left, yTop, CW, yBottom - yTop);

      // Divider lines
      ctx.beginPath(); ctx.moveTo(PAD.left, yBottom); ctx.lineTo(PAD.left + CW, yBottom);
      ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 0.5; ctx.stroke();

      // House Label
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.font = '7px Courier New';
      ctx.fillText('H' + i, PAD.left - 15, toY(i) + 3);
    }
  }

  // House dividers (forced dashed lines)
  if (document.getElementById('chkHouseDividers')?.checked) {
    const ascSid = BIRTH_ASC?.sid || 0;
    for (let i = 0; i < 12; i++) {
      const houseIdx = i + 1;
      let y;
      if (useNakAxis) {
        const deg = (Math.floor(ascSid / 30) * 30 + i * 30) % 360;
        y = toY(deg / 13.3333);
      } else {
        y = toY(houseIdx);
      }
      ctx.beginPath(); ctx.moveTo(PAD.left, y); ctx.lineTo(PAD.left + CW, y);
      ctx.strokeStyle = getHexVar('--gold') + '44'; ctx.lineWidth = 1; ctx.setLineDash([5, 5]); ctx.stroke(); ctx.setLineDash([]);
    }
  }

  // Sade Sati shading
  let sStart = null;
  for (let i = 0; i < N; i++) {
    const pos = getPos(data.dates[i]);
    const inSati = sadeSati(pos.Saturn.sn);
    if (inSati && sStart === null) sStart = data.dates[i];
    else if (!inSati && sStart !== null) {
      const x1 = toX(sStart), x2 = toX(data.dates[i]);
      ctx.fillStyle = 'rgba(255,40,40,.055)'; ctx.fillRect(x1, PAD.top, x2 - x1, CH);
      if (x2 - x1 > 40) { ctx.fillStyle = 'rgba(255,60,60,.4)'; ctx.font = 'bold 7px Courier New'; ctx.fillText('SADE SATI', (x1 + x2) / 2 - 20, PAD.top + 8); }
      sStart = null;
    }
  }

  // Jupiter Return markers
  let inJR = false;
  for (let i = 0; i < N; i++) {
    const pos = getPos(data.dates[i]);
    if (pos.Jupiter.sn === BIRTH_PLANETS?.Jupiter?.sn && !inJR) {
      const x = toX(data.dates[i]);
      ctx.beginPath(); ctx.moveTo(x, PAD.top); ctx.lineTo(x, PAD.top + CH);
      ctx.strokeStyle = 'rgba(200,168,75,.5)'; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#C8A84B'; ctx.font = 'bold 9px Trebuchet MS'; ctx.fillText('♃↩', x - 7, PAD.top + 9); inJR = true;
    } else if (pos.Jupiter.sn !== BIRTH_PLANETS?.Jupiter?.sn) inJR = false;
  }

  // Dhanagam Yoga (Jupiter Transit Money-Gain Window) shading — direct on-chart indication
  if (document.getElementById('chkMoneyGainTrail')?.checked && window.GURU_TRIKONA_DHANAGAM && BIRTH_PLANETS && BIRTH_ASC) {
    const dgSets = getMoneyGainSets();
    if (dgSets) {
      const gainSignSet = new Set();
      dgSets.sets.forEach(set => set.signs.forEach(s => gainSignSet.add(s.sign)));
      const peakMarkers = [];
      let gStart = null, gStartSign = null;
      const paintBand = (x1, x2, signIdx) => {
        ctx.fillStyle = 'rgba(255,215,0,.10)'; ctx.fillRect(x1, PAD.top, x2 - x1, CH);
        ctx.strokeStyle = 'rgba(255,215,0,.35)'; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.moveTo(x1, PAD.top); ctx.lineTo(x1, PAD.top + CH); ctx.moveTo(x2, PAD.top); ctx.lineTo(x2, PAD.top + CH); ctx.stroke(); ctx.setLineDash([]);
        if (x2 - x1 > 36) { ctx.fillStyle = 'rgba(255,215,0,.7)'; ctx.font = 'bold 7px Courier New'; ctx.fillText('💰 GAIN (' + SIGNS[signIdx] + ')', x1 + 3, PAD.top + 18); }
      };
      for (let i = 0; i < N; i++) {
        const pos = getPos(data.dates[i]);
        const jSn = pos.Jupiter.sn;
        const inGain = gainSignSet.has(jSn);
        if (inGain && gStart === null) { gStart = data.dates[i]; gStartSign = jSn; }
        else if (!inGain && gStart !== null) { paintBand(toX(gStart), toX(data.dates[i]), gStartSign); gStart = null; }
        if (inGain) {
          const evalNow = window.GURU_TRIKONA_DHANAGAM.evaluateMoment(dgSets, { sn: jSn, deg: parseFloat(pos.Jupiter.deg), retro: !!pos.Jupiter.retro });
          if (evalNow.matches.some(m => m.isPeak)) peakMarkers.push(data.dates[i]);
        }
      }
      if (gStart !== null) paintBand(toX(gStart), toX(data.dates[N - 1]), gStartSign);
      peakMarkers.forEach(pd => {
        const x = toX(pd);
        ctx.beginPath(); ctx.moveTo(x, PAD.top); ctx.lineTo(x, PAD.top + CH);
        ctx.strokeStyle = 'rgba(0,221,119,.55)'; ctx.lineWidth = 1; ctx.setLineDash([2, 3]); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#00DD77'; ctx.font = 'bold 9px Trebuchet MS'; ctx.fillText('⭐', x - 4, PAD.top + CH - 4);
      });
    }
  }

  // 3D HORA BANDS
  if (winDays === 3) {
    const startJD = jd(sd.getFullYear(), sd.getMonth() + 1, sd.getDate(), sd.getHours() + sd.getMinutes() / 60);
    const endJD = jd(ed.getFullYear(), ed.getMonth() + 1, ed.getDate(), ed.getHours() + ed.getMinutes() / 60);
    const luckyLords = ["Jupiter", "Venus", "Moon", "Mercury", LORDS[BIRTH_ASC?.sn]];

    for (let j = Math.floor(startJD); j <= Math.ceil(endJD); j++) {
      try {
        const horas = getHora(j, BIRTH.lat, BIRTH.lon, BIRTH.utcOff);
        horas.forEach(h => {
          const hStart = new Date(sd.getTime() + (h.start - startJD) * 864e5);
          const hEnd = new Date(sd.getTime() + (h.end - startJD) * 864e5);
          if (hEnd < sd || hStart > ed) return;
          const x1 = toX(hStart), x2 = toX(hEnd);
          const isLucky = luckyLords.includes(h.lord);
          if (isLucky) {
            ctx.fillStyle = 'rgba(255,215,0,0.06)';
            ctx.fillRect(x1, PAD.top, x2 - x1, CH);
          }
          ctx.beginPath(); ctx.moveTo(x1, PAD.top); ctx.lineTo(x1, PAD.top + CH);
          ctx.strokeStyle = isLucky ? 'rgba(255,215,0,0.2)' : 'rgba(255,255,255,0.05)';
          ctx.lineWidth = isLucky ? 1 : 0.5; ctx.stroke();

          if (x2 - x1 > 20) {
            ctx.fillStyle = isLucky ? 'var(--gold)' : 'var(--muted)';
            ctx.font = '7px Arial';
            const sym = PCFG[h.lord]?.sym || '';
            ctx.fillText(sym, (x1 + x2) / 2 - 3, PAD.top - 5);
          }
        });
      } catch (e) { }
    }
  }
    if (comparisonPartner && partnerOverlay.checked) {
    const partner = profileToBirth(comparisonPartner);

    if (Number.isFinite(partner.date.getTime())) {
      const { d1 } = getComparisonNatal(partner);
      const reference = chartFocus === 'moon' ? d1.planets.Moon : d1.asc;
      const planets = Object.keys(PCFG);
      const sameEphemeris = partner.ayan === BIRTH.ayan &&
        partner.ephem === BIRTH.ephem;

      ctx.save();
      ctx.beginPath();
      ctx.rect(PAD.left, PAD.top - 2, CW, CH + 4);
      ctx.clip();
      //ctx.strokeStyle = getHexVar('--violet') || '#9B6FFF';
      //ctx.lineWidth = 1.5;
     // ctx.setLineDash([5, 4]);
     // Outline each dash so the partner remains visible where both paths overlap.
ctx.strokeStyle = getHexVar('--bg') || '#080B18';
ctx.lineWidth = 4;
ctx.setLineDash([5, 4]);
ctx.stroke();



      const points = Object.fromEntries(planets.map(planet => [planet, []]));
      data.dates.forEach((date, i) => {
        const julian = jd(date.getFullYear(), date.getMonth() + 1,
          date.getDate(), 12);
        const positions = sameEphemeris
          ? null
          : computeAll(julian, partner.ayan, 1, partner.ephem);

        for (const planet of planets) {
          const sid = positions?.[planet]?.sid ?? data.sids[planet][i];
          const value = useNakAxis
            ? norm360(sid - reference.sid) / (360 / 27)
            : ((Math.floor(norm360(sid) / 30) - reference.sn + 12) % 12) + 1;
          points[planet].push(value);
        }
      });

      for (const planet of planets) {
        ctx.beginPath();
        points[planet].forEach((value, i, values) => {
          const y = useNakAxis
            ? PAD.top + CH - (value / 27) * CH
            : toY(value);
          const wraps = i > 0 &&
            Math.abs(value - values[i - 1]) > (useNakAxis ? 13.5 : 6);
          if (i === 0 || wraps) ctx.moveTo(iX(i), y);
          else ctx.lineTo(iX(i), y);
        });
        //ctx.stroke();
        ctx.strokeStyle = PCFG[planet].color;
ctx.lineWidth = 1.75;
ctx.stroke();
      }

      ctx.restore();
    }
  }

  // TODAY line
  if (TODAY >= sd && TODAY <= ed) {
    const tx = toX(TODAY);
    ctx.beginPath(); ctx.moveTo(tx, PAD.top); ctx.lineTo(tx, PAD.top + CH);
    ctx.strokeStyle = 'rgba(58,240,255,.55)'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 3]); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#3AF0FF'; ctx.font = 'bold 8px Courier New'; ctx.fillText('NOW', tx + 3, PAD.top + 9);
  }

  // Marriage Markers
  if (BIRTH_PLANETS && BIRTH_ASC) {
    const lagnaLord = LORDS[BIRTH_ASC.sn], h2Lord = LORDS[(BIRTH_ASC.sn + 1) % 12], h5Lord = LORDS[(BIRTH_ASC.sn + 4) % 12], h7Lord = LORDS[(BIRTH_ASC.sn + 6) % 12];
    const mLords = new Set([lagnaLord, h2Lord, h5Lord, h7Lord]);
    const vHouse = BIRTH_PLANETS.Venus?.house || 0;
    const dkPlanet = Object.entries(BIRTH_PLANETS).find(([p, pd]) => pd.karaka === 'DK')?.[0];

    for (let i = 0; i < N; i += Math.max(1, Math.floor(N / 100))) {
      const d = data.dates[i], pos = getPos(d), v = getVimsh(d);
      if (!pos || !v) continue;
      const jupH = pos.Jupiter.house, satH = pos.Saturn.house;
      const satAsp = [satH, (satH + 2) % 12 + 1, (satH + 6) % 12 + 1, (satH + 9) % 12 + 1];
      const jupAsp = [jupH, (jupH + 4) % 12 + 1, (jupH + 6) % 12 + 1, (jupH + 8) % 12 + 1];

      const cond1 = [1, 2, 5, 7].includes(jupH) && !satAsp.includes(jupH) && mLords.has(v.lord);
      const cond2 = vHouse && jupAsp.includes(vHouse);
      const cond3 = dkPlanet && pos[dkPlanet]?.house === 4;
      const cond4 = jupH === 2;

      if (cond1 || cond2 || cond3 || cond4) {
        const mx = toX(d);
        ctx.fillStyle = 'rgba(255,68,119,0.4)'; ctx.font = '10px serif';
        ctx.fillText('♥', mx - 4, PAD.top + CH + 30);
      }
    }
  }

  // Conjunction Knots (Intersections) - Transit-Transit
  ctx.globalAlpha = 0.8;
  const isReadable = document.documentElement.classList.contains('readable');
  const knotColor = isReadable ? '#333' : '#fff';
  const pList = Object.keys(PCFG);
  for (let i = 1; i < pList.length; i++) {
    for (let j = 0; j < i; j++) {
      const p1 = pList[i], p2 = pList[j];
      const r1 = data.positions[p1], r2 = data.positions[p2], s1 = data.sids[p1], s2 = data.sids[p2];
      for (let t = 0; t < N; t += Math.max(1, Math.floor(N / 200))) {
        if (Math.abs(norm360(s1[t] - s2[t])) < 1.0) {
          const x = toX(data.dates[t]);
          const y = toY(useNakAxis ? (s1[t] / (360 / 27)) : r1[t]);
          ctx.fillStyle = knotColor; ctx.font = '10px Arial'; ctx.textAlign = 'center';
          ctx.shadowBlur = 4; ctx.shadowColor = knotColor;
          ctx.fillText('⊕', x, y + 3);
          ctx.shadowBlur = 0;
        }
      }
    }
  }
  ctx.globalAlpha = 1;

  // Natal Conjunctions & Aspects
  if ((showNatalConj || showNatalAspects) && BIRTH_PLANETS) {
    ctx.textAlign = 'center';
    for (const p of pList) {
      if (!activePlanets.has(p)) continue;
      const tSids = data.sids[p], tHouses = data.positions[p];
      for (const [np, npd] of Object.entries(BIRTH_PLANETS)) {
        if (p === np) continue; // Skip same planet natal-transit
        const nSid = npd.sid;
        for (let t = 0; t < N; t += Math.max(1, Math.floor(N / 150))) {
          const diff = Math.abs(norm360(tSids[t] - nSid));
          const y = toY(useNakAxis ? (tSids[t] / (360 / 27)) : tHouses[t]);
          const x = toX(data.dates[t]);

          if (showNatalConj && diff < 8) {
            ctx.fillStyle = '#FFDD00'; ctx.font = 'bold 12px Arial';
            ctx.fillText('☌', x, y - 5);
          } else if (showNatalAspects) {
            let sym = '';
            if (Math.abs(diff - 60) < 4) sym = '⚹';
            else if (Math.abs(diff - 90) < 4) sym = '□';
            else if (Math.abs(diff - 120) < 4) sym = '△';
            else if (Math.abs(diff - 180) < 4) sym = '☍';

            if (sym) {
              ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.font = '11px Arial';
              ctx.fillText(sym, x, y + 10);
            }
          }
        }
      }
    }
  }

  // Saham Conjunctions on Transit Chart
  if ((document.getElementById('chkShowSahamsTransit')?.checked || document.getElementById('chkShowSahamsMain')?.checked) && window.BIRTH_SAHAMS) {
    //alert('saham');
    ctx.textAlign = 'center';
    for (const p of pList) {
      if (!activePlanets.has(p)) continue;
      const tSids = data.sids[p], tHouses = data.positions[p];
      const sunSids = data.sids['Sun'];
      const cfg = PCFG[p];

      for (const saham of window.BIRTH_SAHAMS) {
        const sSid = saham.degree;
        for (let t = 0; t < N; t += Math.max(1, Math.floor(N / 150))) {
          const diff = Math.abs((tSids[t] - sSid + 360) % 360);
          if (diff < 3.0) { // Tight orb for Sahams
            const x = toX(data.dates[t]);
            const y = toY(useNakAxis ? (tSids[t] / (360 / 27)) : tHouses[t]);

            const sahamColor = saham.color || '#00DDFF';
            ctx.fillStyle = sahamColor; ctx.font = 'bold 10px Arial';
            ctx.fillText('✨', x, y + 5);
            // Dignity of the transiting planet AT this Saham conjunction —
            // an exalted/debilitated/combust planet changes how much weight
            // the conjunction's result should carry.
            const dig = getPlanetDignity(p, tSids[t], sunSids ? sunSids[t] : undefined);
            const glyph = dignityGlyph(dig);
            if (glyph) {
              ctx.fillStyle = dig.exalted ? '#00FF88' : dig.debilitated ? '#FF3344' : '#FF9933';
              ctx.font = 'bold 8px Arial';
              ctx.fillText(glyph, x + 8, y + 5);
            }

            // Optional label for major Sahams
            if (['Punya', 'Rajya', 'Karma', 'Vivaha'].some(k => saham.name.includes(k))) {
              ctx.globalAlpha = 0.6;
              ctx.fillStyle = sahamColor;
              ctx.font = '7px Courier New';
              ctx.fillText(saham.slug, x, y - 10);
              ctx.globalAlpha = 1.0;
            }
          }
        }
      }
    }
  }
  // ═══════════════════════════════════════════════════════════
  // 64TH NAVAMSHA (KHAR64) KRURA GRAHA TRANSIT INDICATOR
  // Point = natal Lagna / natal Moon longitude + 210° (8th from Rasi,
  // matching the existing "64th Navamsha" alert logic in updateAlerts()).
  // Reuses the existing chk64Navamsha checkbox / show64Navamsha flag.
  // ═══════════════════════════════════════════════════════════
  if (typeof show64Navamsha !== 'undefined' && show64Navamsha && BIRTH_ASC) {
    const l64 = (BIRTH_ASC.sid + 210) % 360;
    const m64 = BIRTH_PLANETS?.Moon ? (BIRTH_PLANETS.Moon.sid + 210) % 360 : null;
    const ORB = 30 / 9; // one navamsa-pada width (~3.33°), matches updateAlerts()
    const krurGrahas = ['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu']; // krura (malefic) grahas

    const khar64Points = [
      { label: '64° from Lagna', deg: l64, color: '#FF4477' },
      { label: '64° from Moon', deg: m64, color: '#FF9F43' }
    ].filter(pt => pt.deg !== null && !isNaN(pt.deg));

    khar64Points.forEach(pt => {
      const houseVal = s2h(Math.floor(pt.deg / 30), BIRTH_ASC.sn);
      const y = toY(useNakAxis ? (pt.deg / (360 / 27)) : houseVal);

      // Static reference line across the whole chart
      ctx.beginPath(); ctx.moveTo(PAD.left, y); ctx.lineTo(PAD.left + CW, y);
      ctx.strokeStyle = pt.color + '99'; ctx.lineWidth = 1.3; ctx.setLineDash([7, 4]); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = pt.color; ctx.font = 'bold 8px Courier New';
      ctx.fillText('⚠ ' + pt.label + ' (' + (SIGNS[Math.floor(pt.deg / 30)] || '?') + ' ' + Math.floor(pt.deg % 30) + '°)', PAD.left + 4, y - 3);

      // Activation markers: any krura graha transiting within orb of this point
      ctx.textAlign = 'center';
      krurGrahas.forEach(p => {
        if (!activePlanets.has(p)) return;
        const tSids = data.sids[p], tHouses = data.positions[p];
        if (!tSids) return;
        for (let t = 0; t < N; t += Math.max(1, Math.floor(N / 300))) {
          const diff = Math.abs(norm360(tSids[t] - pt.deg));
          const d2 = diff > 180 ? 360 - diff : diff;
          if (d2 < ORB) {
            const x = toX(data.dates[t]);
            const yMark = toY(useNakAxis ? (tSids[t] / (360 / 27)) : tHouses[t]);
            ctx.beginPath(); ctx.arc(x, yMark, 4, 0, Math.PI * 2);
            ctx.fillStyle = pt.color; ctx.globalAlpha = 0.85; ctx.shadowBlur = 8; ctx.shadowColor = pt.color;
            ctx.fill(); ctx.shadowBlur = 0; ctx.globalAlpha = 1;
            ctx.fillStyle = pt.color; ctx.font = 'bold 9px Arial';
            ctx.fillText('⚠' + _pAbbr(p), x, yMark - 7);
          }
        }
      });
      ctx.textAlign = 'left';
    });
  }
  // Natal house dots overlay on transit chart
  if (showNatal && BIRTH_PLANETS) {
    for (const [planet, pd] of Object.entries(BIRTH_PLANETS)) {
      const cfg = PCFG[planet]; if (!cfg) continue;
      const y = toY(useNakAxis ? (pd.sid / (360 / 27)) : pd.house);
      ctx.fillStyle = cfg.color + '22';
      ctx.fillRect(PAD.left, y - CH / 24, CW, CH / 12);
      ctx.fillStyle = cfg.color + '66';
      ctx.font = 'bold 8px Courier New';
      ctx.fillText('N-' + planet.substring(0, 2), PAD.left + 2, y + 2);
    }
  }

  // Planet lines with house dots
  for (const [planet, cfg] of Object.entries(PCFG)) {
    if (!activePlanets.has(planet)) continue;
    let raw, cont, disp;
    if (useNakAxis) {
      const sids = data.sids[planet];
      raw = sids.map(sid => sid / (360 / 27));
      cont = contWrap(raw, 27, 13.5);
      disp = cont.map(v => (v + 2700) % 27);
    } else {
      raw = data.positions[planet];
      cont = contH(raw);
      disp = cont.map(v => ((v - 1 + 1200) % 12) + 1);
    }
    const isAK = trackAK && BIRTH_PLANETS && BIRTH_PLANETS[planet]?.karaka === 'AK';
    const isAmK = trackAmK && BIRTH_PLANETS && BIRTH_PLANETS[planet]?.karaka === 'AmK';
    const isDK = trackDK && BIRTH_PLANETS && BIRTH_PLANETS[planet]?.karaka === 'DK';
    const isSpecial = isAK || isAmK || isDK;
    const lw = isSpecial ? cfg.lw * 2.5 : cfg.lw;
    const alpha = isSpecial ? 1 : .88;
    ctx.beginPath(); let started = false;
    for (let i = 0; i < N; i++) {
      const x = iX(i), y = toY(disp[i]);
      if (i > 0 && (raw[i] - raw[i - 1]) <= -6) {
        ctx.strokeStyle = cfg.color; ctx.lineWidth = lw; ctx.globalAlpha = alpha;
        if (isSpecial) { ctx.shadowBlur = 10; ctx.shadowColor = cfg.color; }
        ctx.stroke(); ctx.shadowBlur = 0;
        ctx.beginPath(); started = false;
      }
      if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = cfg.color; ctx.lineWidth = lw; ctx.globalAlpha = alpha;
    if (isSpecial) { ctx.shadowBlur = 10; ctx.shadowColor = cfg.color; }
    ctx.stroke(); ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;

    // ── Transit planet within +/- ASC_ORB deg of the natal Ascendant degree ──
    // (a planet on the Lagna degree gives its strongest result). Segments between two samples count if either end
    // is inside the orb OR the planet crosses the Lagna degree between them (fast Moon).
    //   chkAscOrbThick -> thicken the line there      chkAscOrbLabel -> show a "±3°" tag with the closest approach
    const ascThick = document.getElementById('chkAscOrbThick')?.checked !== false;
    const ascLabel = document.getElementById('chkAscOrbLabel')?.checked !== false;
    if ((ascThick || ascLabel) && BIRTH_ASC && typeof BIRTH_ASC.sid === 'number' && data.sids[planet]) {
      const ASC_ORB = (window.ASC_ORB_HIGHLIGHT && window.ASC_ORB_HIGHLIGHT.orb) || 3;
      const ASC_FACTOR = (window.ASC_ORB_HIGHLIGHT && window.ASC_ORB_HIGHLIGHT.factor) || 2.6;
      const sg = data.sids[planet].map(s => ((s - BIRTH_ASC.sid) % 360 + 540) % 360 - 180);   // signed offset from Asc degree
      const hot = i => Math.abs(sg[i]) <= ASC_ORB;
      const runs = [];                                   // [firstSample, lastSample] of each continuous hot stretch
      let cur = null;
      for (let i = 1; i < N; i++) {
        const jump = useNakAxis ? Math.abs(disp[i] - disp[i - 1]) > 13.5 : Math.abs(disp[i] - disp[i - 1]) > 6;
        const crossed = Math.abs(sg[i] - sg[i - 1]) < 90 && ((sg[i] >= 0) !== (sg[i - 1] >= 0));
        const seg = !jump && (hot(i) || hot(i - 1) || crossed);
        if (seg) { if (!cur) { cur = [i - 1, i]; runs.push(cur); } else cur[1] = i; }
        else cur = null;
      }
      if (ascThick && runs.length) {
        ctx.save();
        ctx.beginPath();
        runs.forEach(r => { ctx.moveTo(iX(r[0]), toY(disp[r[0]])); for (let i = r[0] + 1; i <= r[1]; i++) ctx.lineTo(iX(i), toY(disp[i])); });
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = cfg.color; ctx.lineWidth = Math.max(lw * ASC_FACTOR, lw + 2.5);
        ctx.globalAlpha = 1; ctx.shadowBlur = 8; ctx.shadowColor = cfg.color;
        ctx.stroke();
        ctx.restore();
      }
      if (ascLabel && runs.length) {
        const pIdx = Object.keys(PCFG).indexOf(planet);
        const short = planet.substring(0, 3);
        runs.forEach(r => {
          let best = r[0];
          for (let i = r[0]; i <= r[1]; i++) if (Math.abs(sg[i]) < Math.abs(sg[best])) best = i;
          const bx = iX(best), by = toY(disp[best]);
          const off = sg[best];
          const txt = `${short} ±${ASC_ORB}° (${off >= 0 ? '+' : '−'}${Math.abs(off).toFixed(1)}°)`;
          ctx.save();
          ctx.font = 'bold 7px Courier New'; ctx.textAlign = 'center';
          const tw = ctx.measureText(txt).width + 6;
          const ty = by - 11 - (pIdx % 3) * 9;           // stagger so tags of different planets do not overlap
          const tx = Math.min(Math.max(bx, PAD.left + tw / 2), PAD.left + CW - tw / 2);
          ctx.fillStyle = 'rgba(8,11,24,0.82)'; ctx.fillRect(tx - tw / 2, ty - 7, tw, 9);
          ctx.strokeStyle = cfg.color; ctx.lineWidth = 0.8; ctx.strokeRect(tx - tw / 2, ty - 7, tw, 9);
          ctx.fillStyle = cfg.color; ctx.fillText(txt, tx, ty);
          // marker on the line at the closest approach
          ctx.beginPath(); ctx.moveTo(bx, by - 4); ctx.lineTo(bx + 3.5, by); ctx.lineTo(bx, by + 4); ctx.lineTo(bx - 3.5, by); ctx.closePath();
          ctx.fillStyle = cfg.color; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.7; ctx.stroke();
          ctx.restore();
        });
      }
    }

    // Planet position DOTS at house centers
    for (let i = 0; i < N; i += Math.max(1, Math.floor(N / 60))) {
      const x = iX(i), y = toY(disp[i]);
      const pos = data.dates[i] ? getPos(data.dates[i]) : null;
      if (!pos) continue;

      // Dot at house line
      ctx.beginPath(); ctx.arc(x, toY(raw[i]), 2.5, 0, Math.PI * 2);
      ctx.fillStyle = cfg.color + 'CC'; ctx.fill();

      // Retrograde dot style
      if (showRetro && pos[planet]?.retro) {
        ctx.beginPath(); ctx.arc(x, toY(raw[i]), 4, 0, Math.PI * 2);
        ctx.strokeStyle = '#FF9933'; ctx.lineWidth = 1; ctx.stroke();
      }

      // Exaltation / Debilitation / Combustion — computed fresh at THIS
      // sampled date (not a single snapshot), since both the planet and
      // the Sun move across the graph's date window. Uses the same whole-
      // sign dignity convention as drawDChart, gated by the same
      // chkShowDignity checkbox so one toggle covers every chart.
      if (document.getElementById('chkShowDignity')?.checked && pos[planet] && planet !== 'Sun') {
        const MC_EXALT = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 };
        const MC_DEBIL = { Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0 };
        const MC_COMBUST_ORB = { Moon: 12, Mars: 17, Mercury: 14, Jupiter: 11, Venus: 10, Saturn: 15 };
        const pSn = pos[planet].sn, pSid = pos[planet].sid, sunSidNow = pos.Sun?.sid;
        const exalted = MC_EXALT[planet] === pSn, debilitated = MC_DEBIL[planet] === pSn;
        let combust = false;
        if (sunSidNow !== undefined && pSid !== undefined && MC_COMBUST_ORB[planet]) {
          const diff = Math.min(Math.abs(pSid - sunSidNow), 360 - Math.abs(pSid - sunSidNow));
          combust = diff < MC_COMBUST_ORB[planet];
        }
        if (exalted || debilitated || combust) {
          const dy = toY(raw[i]) + 7; let dx = x - 3;
          ctx.font = 'bold 7px Courier New';
          if (exalted) { ctx.fillStyle = '#00DD77'; ctx.fillText('↑', dx, dy); dx += 6; }
          if (debilitated) { ctx.fillStyle = '#FF4477'; ctx.fillText('↓', dx, dy); dx += 6; }
          if (combust) { ctx.font = 'bold 5px Courier New'; ctx.fillStyle = '#FF9F43'; ctx.fillText('c', dx, dy); }
        }
      }

      // Degree label
      if (showDegLabel && pos[planet]) {
        ctx.fillStyle = cfg.color + '99'; ctx.font = '6px Courier New';
        ctx.fillText(pos[planet].deg + '°', x + 3, toY(raw[i]) - 3);
      }
    }

    // End label
    if (N > 0) {
      ctx.fillStyle = cfg.color; ctx.font = 'bold 9px Trebuchet MS';
      const useShorts = document.getElementById('chkShortNames')?.checked;
      const shrtName = useShorts ? planet.substring(0, 2) : planet.substring(0, 3);
      ctx.fillText(shrtName, PAD.left + CW - 28, toY(disp[N - 1]) - 4);
    }
  }

  const NAK_NAMES_ABBR = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'P.Phal', 'U.Phal', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'P.Asha', 'U.Asha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'P.Bhad', 'U.Bhad', 'Revati'];

  // Conjunction knots
  if (showConj) {
    const conjs = findConjs(sd, ed, useNakAxis);
    for (const c of conjs) {
      const x = toX(c.date);
      let y = toY(c.house);
      if (useNakAxis && c.nk) {
        const nIdx = NAK_NAMES_ABBR.indexOf(c.nk);
        if (nIdx >= 0) y = toY(nIdx + 0.5);
      }
      const sc = c.sc, r = knotR(sc.score);
      // Glow
      const g = ctx.createRadialGradient(x, y, 0, x, y, r + 10);
      g.addColorStop(0, sc.glow.replace(/[\d.]+\)$/, '0.65)'));
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r + 10, 0, Math.PI * 2); ctx.fill();
      // House ring (dashed)
      const hp = HOUSE_NATURE[c.house]?.pol ?? 0;
      ctx.beginPath(); ctx.arc(x, y, r + 5, 0, Math.PI * 2);
      ctx.strokeStyle = hp > 0 ? 'rgba(58,240,255,0.5)' : hp < 0 ? 'rgba(255,80,80,0.5)' : 'rgba(200,200,100,0.4)';
      ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]);
      // Friend ring
      ctx.beginPath(); ctx.arc(x, y, r + 2, 0, Math.PI * 2);
      ctx.strokeStyle = sc.relLabel === 'Friends' ? 'rgba(0,255,136,0.5)' : sc.relLabel === 'Enemies' ? 'rgba(255,68,68,0.5)' : 'rgba(200,200,100,0.4)';
      ctx.lineWidth = 1; ctx.stroke();
      // Core
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = sc.color; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 0.8; ctx.stroke();
      if (r >= 7) { ctx.fillStyle = 'rgba(0,0,0,.8)'; ctx.font = 'bold 7px Courier New'; ctx.textAlign = 'center'; ctx.fillText(sc.score.toFixed(0), x, y + 2.5); ctx.textAlign = 'left'; }
      ctx.fillStyle = sc.color; ctx.font = 'bold 7px Trebuchet MS'; ctx.textAlign = 'center';
      ctx.fillText(c.p1.substring(0, 2) + '+' + c.p2.substring(0, 2), x, y - r - 4); ctx.textAlign = 'left';
    }
  }

  // Aspect lines on transit chart (between current planet positions)
  if (showAspects) {
    const dotsCount = Math.max(1, Math.floor(N / 150));
    const allP = Object.keys(PCFG).filter(p => activePlanets.has(p));

    // Draw markers for aspects along the lines
    for (let i = 0; i < N; i += dotsCount) {
      const d = data.dates[i];
      const pos = getPos(d);
      if (!pos) continue;

      allP.forEach(p1 => {
        allP.forEach(p2 => {
          if (p1 === p2) return;
          const vAsps = findVedicTransitAspects(pos[p1], pos[p2], p1, p2);
          if (vAsps.length > 0) {
            const x = iX(i);
            const y1 = toY(useNakAxis ? (pos[p1].sid / (360 / 27)) : pos[p1].house);
            ctx.fillStyle = PCFG[p1]?.color || '#C8A84B';
            ctx.font = 'bold 8px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('v', x, y1 - 4);
          }
        });
      });
    }

    // Vertical line at TODAY
    if (TODAY >= sd && TODAY <= ed) {
      const todayPos = getPos(TODAY);
      const tx = toX(TODAY);
      for (let i = 0; i < allP.length; i++) {
        for (let j = i + 1; j < allP.length; j++) {
          const p1 = allP[i], p2 = allP[j];
          const asps = findAspects(todayPos[p1], todayPos[p2], p1, p2, true);
          for (const asp of asps) {
            const y1 = toY(useNakAxis ? (todayPos[p1].sid / (360 / 27)) : todayPos[p1].house),
              y2 = toY(useNakAxis ? (todayPos[p2].sid / (360 / 27)) : todayPos[p2].house);
            ctx.beginPath(); ctx.moveTo(tx, y1); ctx.lineTo(tx, y2);
            ctx.strokeStyle = asp.color + '55'; ctx.lineWidth = asp.lw; ctx.setLineDash(asp.dash); ctx.stroke(); ctx.setLineDash([]);
          }
        }
      }
    }
  }

  // Y-axis labels
  if (useNakAxis) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FFD700'; ctx.font = '10px Courier New';
    ctx.fillText('N', PAD.left - 40, PAD.top + 12);
    ctx.fillText('A', PAD.left - 40, PAD.top + 22);
    ctx.fillText('K', PAD.left - 40, PAD.top + 32);
    for (let i = 0; i < 27; i += 1) { // Plot every nakshatra
      const y = toY(i + 0.5); // Center of band
      ctx.fillStyle = '#3AF0FF'; ctx.font = '8.5px Courier New';
      let nNm = NAK_NAMES_ABBR[i];
      let extLbl = "";
      if (typeof BIRTH_ASC !== 'undefined' && BIRTH_ASC) {
        let absSign = Math.floor(((i + 0.5) * (360 / 27)) / 30);
        let hNum = (absSign - BIRTH_ASC.sn + 12) % 12 + 1;
        extLbl = " H" + hNum;
      }
      if (i % 3 === 0 && !showAspects) { // Prevent label overlapping if small
        ctx.fillText(String(i + 1).padStart(2, '0') + " " + nNm + extLbl, PAD.left - 75, y + 3);
      } else if (!showAspects) {
        ctx.fillText(String(i + 1).padStart(2, '0') + extLbl, PAD.left - 30, y + 3);
      } else {
        if (i % 2 === 0) {
          ctx.fillText(String(i + 1).padStart(2, '0') + " " + nNm.substring(0, 3) + extLbl, PAD.left - 62, y + 3);
        }
      }
    }
  } else {
    for (let i = 1; i <= 12; i++) {
      const y = toY(i);
      ctx.fillStyle = '#3AF0FF'; ctx.font = 'bold 9px Courier New'; ctx.fillText('H' + i, PAD.left - 30, y + 3);
      ctx.fillStyle = 'rgba(70,70,120,.8)'; ctx.font = '7px Trebuchet MS'; ctx.fillText(HMEAN[i], PAD.left - 30, y + 11);
    }
  }

  // X-axis ticks
  const totalDays = (ed - sd) / 864e5;
  const ti = getTickInt(totalDays); let td = new Date(sd); alignTick(td, ti);
  ctx.fillStyle = '#505088'; ctx.font = '8px Courier New';
  while (td <= ed) {
    if (td >= sd) {
      const x = toX(td);
      ctx.beginPath(); ctx.moveTo(x, PAD.top + CH); ctx.lineTo(x, PAD.top + CH + 4);
      ctx.strokeStyle = 'rgba(40,40,90,.7)'; ctx.lineWidth = .5; ctx.stroke();
      ctx.save(); ctx.translate(x, PAD.top + CH + 13); ctx.rotate(-Math.PI / 4);
      ctx.fillStyle = '#505088'; ctx.fillText(fmtTick(td, totalDays), 0, 0); ctx.restore();
    }
    advTick(td, ti);
  }
  ctx.strokeStyle = 'rgba(20,20,56,.9)'; ctx.lineWidth = 1; ctx.strokeRect(PAD.left, PAD.top, CW, CH);
}

function getTickInt(d) { if (d <= 7) return { t: 'd', n: 1 }; if (d <= 30) return { t: 'd', n: 5 }; if (d <= 365) return { t: 'm', n: 1 }; if (d <= 730) return { t: 'm', n: 2 }; if (d <= 1825) return { t: 'm', n: 3 }; if (d <= 3650) return { t: 'm', n: 6 }; if (d <= 7300) return { t: 'y', n: 1 }; return { t: 'y', n: 2 }; }
function alignTick(d, ti) { if (ti.t === 'y') { d.setMonth(0); d.setDate(1); } else if (ti.t === 'm') d.setDate(1); }
function advTick(d, ti) { if (ti.t === 'd') d.setDate(d.getDate() + ti.n); else if (ti.t === 'm') d.setMonth(d.getMonth() + ti.n); else d.setFullYear(d.getFullYear() + ti.n); }
function fmtTick(d, td) { if (td <= 30) return d.getDate() + ' ' + d.toLocaleString('en', { month: 'short' }); if (td <= 365) return d.toLocaleString('en', { month: 'short' }) + ' ' + String(d.getFullYear()).slice(2); if (td <= 3650) return d.toLocaleString('en', { month: 'short' }) + ' ' + d.getFullYear(); return String(d.getFullYear()); }

// ═══════════════════════════════════════════════════════════
//  DASHA BARS
// ═══════════════════════════════════════════════════════════
function drawDashaBar(cvId, timeline, colMap, small = false) {
  const cv = document.getElementById(cvId);
  const barH = small ? 14 : 20;
  const { ctx, w, h } = setupAutoCanvas(cv, barH);
  ctx.fillStyle = getHexVar('--bg3'); ctx.fillRect(0, 0, w, h);
  // The dasha canvas starts immediately after the fixed VIMSH/YOGINI label.
  // Do NOT apply the main chart's PAD.left/PAD.right again: that double-indented
  // every bar and made its dates drift away from the transit chart's time axis.
  const BW = Math.max(1, w);
  const sd = new Date(centerDate.getTime() - winDays / 2 * 864e5);
  const ed = new Date(centerDate.getTime() + winDays / 2 * 864e5);
  const dx = d => ((d - sd) / (ed - sd)) * BW;
  for (const d of timeline) {
    if (d.end < sd || d.start > ed) continue;
    const s = new Date(Math.max(d.start, sd)), e = new Date(Math.min(d.end, ed));
    const x1 = dx(s), x2 = dx(e); if (x2 <= x1) continue;
    ctx.fillStyle = (colMap[d.lord] || '#666') + 'CC'; ctx.fillRect(x1, 1, x2 - x1, h - 2);
    ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = .4; ctx.strokeRect(x1, 1, x2 - x1, h - 2);
    const label = d.lord.substring(0, 3).toUpperCase();
    if (x2 - x1 > 14) { ctx.fillStyle = '#fff'; ctx.font = (small ? '7px' : 'bold 8px') + ' Trebuchet MS'; ctx.textAlign = 'center'; ctx.fillText(label, (x1 + x2) / 2, h / 2 + (small ? 2.5 : 3)); ctx.textAlign = 'left'; }
  }
  if (TODAY >= sd && TODAY <= ed) { const tx = dx(TODAY); ctx.beginPath(); ctx.moveTo(tx, 0); ctx.lineTo(tx, h); ctx.strokeStyle = 'rgba(58,240,255,.6)'; ctx.lineWidth = 1.5; ctx.stroke(); }
}

// ═══════════════════════════════════════════════════════════
//  SIDE PANELS
// ═══════════════════════════════════════════════════════════
function fmtD(d) { return d.toLocaleString('en', { month: 'short' }) + ' ' + d.getFullYear(); }
function fmtFull(d) { return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); }

function fmtDeg(decDeg) {
  const d = Math.floor(Math.abs(decDeg));
  const mAll = (Math.abs(decDeg) - d) * 60;
  const m = Math.floor(mAll);
  const s = Math.round((mAll - m) * 60);
  return d + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}
// ── KP Sub-Lord & Sub-Sub Lord live calculator ──────────────────────────────
// Computes Nakshatra lord (NL), Sub lord (SL), and Sub-Sub lord (SSL) from
// a raw sidereal longitude, always fresh — never relying on cached pd.nl/pd.sl.
function getKPLords(sidLon) {
  const dashaSeq = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
  const dashaYrs = [7, 20, 6, 10, 7, 18, 16, 19, 17]; // total = 120
  const nakSize = 360 / 27;                 // 13.3333…°

  const lon = ((sidLon % 360) + 360) % 360;  // normalise
  const nakIdx = Math.floor(lon / nakSize);   // 0-26
  // Nakshatra lord index = nakIdx % 9 in Vimshottari sequence starting Ketu
  const nlIdx = nakIdx % 9;
  const nakLord = dashaSeq[nlIdx];

  const degInNak = lon % nakSize;             // 0 – 13.333°

  // ── Sub lord ──────────────────────────────
  let acc = 0, slIdx = -1;
  for (let i = 0; i < 9; i++) {
    const ci = (nlIdx + i) % 9;
    acc += (dashaYrs[ci] / 120) * nakSize;
    if (degInNak < acc - 1e-9) { slIdx = ci; break; }
  }
  if (slIdx === -1) slIdx = (nlIdx + 8) % 9; // edge: last sub
  const subLord = dashaSeq[slIdx];

  // ── Sub-Sub lord ──────────────────────────
  // Find start of this sub-division within the nakshatra
  let subStart = 0;
  for (let i = 0; i < 9; i++) {
    const ci = (nlIdx + i) % 9;
    const subSize = (dashaYrs[ci] / 120) * nakSize;
    if (ci === slIdx) break;
    subStart += subSize;
  }
  const subSize = (dashaYrs[slIdx] / 120) * nakSize;
  const degInSub = degInNak - subStart;       // position within sub-division
  let sslIdx = -1, acc2 = 0;
  for (let i = 0; i < 9; i++) {
    const ci = (slIdx + i) % 9;
    acc2 += (dashaYrs[ci] / 120) * subSize;
    if (degInSub < acc2 - 1e-9) { sslIdx = ci; break; }
  }
  if (sslIdx === -1) sslIdx = (slIdx + 8) % 9;
  const subSubLord = dashaSeq[sslIdx];

  return { nakLord, subLord, subSubLord };
}

// Tiny helper: abbreviate planet name to 2-char for compact cells
// ── 4-char nakshatra abbreviation map ───────────────────────────────────────
const _NAK4 = {
  'Ashwini': 'Aswi', 'Bharani': 'Bhar', 'Krittika': 'Krit', 'Rohini': 'Rohi',
  'Mrigashira': 'Mrig', 'Ardra': 'Ardr', 'Punarvasu': 'Puna', 'Pushya': 'Push',
  'Ashlesha': 'Ashl', 'Magha': 'Magh', 'Purva Phalguni': 'PPha', 'Uttara Phalguni': 'UPha',
  'Hasta': 'Hast', 'Chitra': 'Chit', 'Swati': 'Swat', 'Vishakha': 'Vish',
  'Anuradha': 'Anur', 'Jyeshtha': 'Jyes', 'Mula': 'Mula', 'Purva Ashadha': 'PAsh',
  'Uttara Ashadha': 'UAsh', 'Shravana': 'Shra', 'Dhanishta': 'Dhan', 'Shatabhisha': 'Shat',
  'Purva Bhadrapada': 'PBha', 'Uttara Bhadrapada': 'UBha', 'Revati': 'Reva'
};

// Get the nakshatra name + pada of a lord planet from a supplied chart object.
// Falls back to BIRTH_PLANETS, then transit pos if chart not given.
function _lordNakPada(lordName, chart) {
  const src = chart || window.BIRTH_PLANETS;
  if (!lordName || !src) return null;
  const pd = src[lordName];
  if (!pd) return null;
  if (pd.nak && pd.pada) return { nak: pd.nak, pada: pd.pada };
  // Compute on the fly from sidereal longitude
  const sid = pd.sid != null ? pd.sid : (pd.sn || 0) * 30 + parseFloat(pd.deg || 0);
  if (!sid && sid !== 0) return null;
  const info = (typeof determineNakshatra === 'function') ? determineNakshatra(sid)
    : (typeof getNakshatra === 'function') ? getNakshatra(sid)
      : null;
  return info ? { nak: info.name, pada: info.pada } : null;
}

// Charan = pada (same concept, different name). Charan label helper.
function _charanLabel(pada) {
  if (!pada) return '';
  const ROM = ['', 'I', 'II', 'III', 'IV'];
  return ROM[pada] || pada;
}
// ── Navamsha (D9) rashi from sidereal longitude ──────────────────────────────
// Classical rule: each 30° sign is split into 9 padas of 3°20' (the SAME width as a
// nakshatra pada, since 27 nakshatras × 4 padas = 108 = 12 signs × 9). Which of the 9
// padas the planet falls in (0-8) tells you how far to count from that sign's own
// navamsha-starting sign: Movable signs start counting from themselves, Fixed signs
// start from the 9th sign, Dual signs start from the 5th sign. Returns 1-12 (Aries=1).
function navamshaSignIndex0(sid) {
  const lon = fix360(sid);
  const signIdx = Math.floor(lon / 30) % 12;          // 0-11 (Aries=0)
  const degInSign = lon % 30;
  const padaIdx = Math.min(8, Math.floor(degInSign / (30 / 9))); // 0-8
  const modality = signIdx % 3;                      // 0=movable,1=fixed,2=dual
  const startSign = modality === 0 ? signIdx : modality === 1 ? (signIdx + 8) % 12 : (signIdx + 4) % 12;
  return (startSign + padaIdx) % 12;
}
function navamshaRashiNum(sid) { return navamshaSignIndex0(sid) + 1; } // 1-12
function navamshaRashiName(sid) { return SIGNS[navamshaSignIndex0(sid)]; }
function _pAbbr(name) {
  const MAP = { Sun: 'Su', Moon: 'Mo', Mars: 'Ma', Mercury: 'Me', Jupiter: 'Ju', Venus: 'Ve', Saturn: 'Sa', Rahu: 'Ra', Ketu: 'Ke' };
  return MAP[name] || (name || '').substring(0, 2);
}
// Colour of a planet name for lord cells
function _pCol(name) {
  return PCFG[name]?.color || 'var(--muted)';
}

// Render a lord cell with: planet abbr + its own nakshatra (4-char) + charan (pada)
// chart = the planet chart to look up the lord's own position (birth or transit)
function _lordCell(name, extraStyle = '', chart) {
  if (!name) return `<td class="ph-sign" style="vertical-align:top;"></td>`;
  const col = _pCol(name);
  const abbr = _pAbbr(name);
  const np = _lordNakPada(name, chart);
  const nak4 = np ? (_NAK4[np.nak] || np.nak.substring(0, 4)) : '';
  const char = np ? _charanLabel(np.pada) : '';
  const navR = (np && np.sid != null) ? navamshaRashiNum(np.sid) : '';
  const tip = np ? `${name} · ${np.nak} Charan ${np.pada} (Pada ${np.pada}) · Navamsha Rashi ${navR} (${navamshaRashiName(np.sid)})` : name;
  const subLine = nak4
    ? `<div style="font-size:6.5px;color:var(--muted);font-family:'Courier New',monospace;letter-spacing:.2px;line-height:1;margin-top:1px;">${nak4}·${char}<span style="color:var(--gold);opacity:.85;">·R${navR}</span></div>`
    : '';
  return `<td class="ph-sign" title="${tip}" style="font-size:9px;color:${col};font-weight:700;vertical-align:top;padding-top:2px;${extraStyle}">
    ${abbr}${subLine}
  </td>`;
}
function updatePlanetTable() {
  const tbl = document.getElementById('planetTbl'); tbl.innerHTML = '';
  const dchartName = DCHART_TYPES.find(x => x.d === CURRENT_DIV)?.name || 'D1';
  if (!BIRTH_PLANETS) return;

  // Chart header
  const hdr = document.createElement('tr');
  hdr.innerHTML = `<td colspan="13" style="font-family:Courier New,monospace;font-size:9px;color:var(--muted);padding-bottom:4px;letter-spacing:1px;">${dchartName} \u00B7 ${BIRTH_ASC?.sign || '?'} ASCENDANT \u00B7 ${BIRTH.city}</td>`;
  tbl.appendChild(hdr);

  // Column headers
  const ch = document.createElement('tr');
  ch.style.cssText = 'border-bottom:1px solid rgba(40,40,100,.6);';

  [
    { h: '', tip: '' },
    { h: 'Planet', tip: '' },
    { h: 'Sign·Deg', tip: '' },
    { h: 'Nak/Ch/Nav', tip: 'Nakshatra name · Charan (Pada) · Navamsha Rashi (1-12, e.g. R5 = Leo)' },
    { h: 'RL', tip: 'Rashi (Sign) Lord' },
    { h: 'NL·Nak·Ch', tip: 'Nakshatra Lord · their own Nakshatra & Charan' },
    { h: 'SL·Nak·Ch', tip: 'Sub Lord · their own Nakshatra & Charan' },
    { h: 'SSL·Nak·Ch', tip: 'Sub-Sub Lord · their own Nakshatra & Charan' },
    { h: 'H', tip: 'House' },
    { h: 'Sts', tip: 'Status' },
    { h: 'SB', tip: 'Shadbala' },
    { h: 'K', tip: 'Karaka' }
  ].forEach(({ h, tip }) => {
    const td = document.createElement('td');
    td.style.cssText = 'font-family:Courier New,monospace;font-size:7.5px;color:var(--muted);padding:1px 3px;white-space:nowrap;';
    if (tip) td.title = tip;
    td.textContent = h; ch.appendChild(td);
  });
  tbl.appendChild(ch);

  // ASC row
  if (BIRTH_ASC) {
    // Always compute fresh from sidereal longitude
    const ascSid = BIRTH_ASC.sid != null ? BIRTH_ASC.sid
      : (BIRTH_ASC.sn || 0) * 30 + parseFloat(BIRTH_ASC.deg || 0);
    const ascNak = determineNakshatra(ascSid);
    const ascKP = getKPLords(ascSid);
    const ascRL = BIRTH_ASC.rl || (typeof getSignLord === 'function' ? getSignLord(BIRTH_ASC.sign) : '');
    const ascNakName = ascNak.name || BIRTH_ASC.nak || '';
    const ascPada = ascNak.pada || BIRTH_ASC.pada || '';
    const ascNak4 = _NAK4[ascNakName] || ascNakName.substring(0, 4);
    const ascNavR = navamshaRashiNum(ascSid);
    const r = document.createElement('tr');
    r.style.cssText = 'border-bottom:1px solid rgba(20,20,60,.5);';
    r.innerHTML = `
      <td><span class="ph-dot" style="background:#3AF0FF;border:1px solid #3AF0FF44;"></span></td>
      <td style="color:#3AF0FF;font-weight:700;font-size:10.5px;white-space:nowrap;">Lg Lagna</td>
      <td style="font-family:Courier New,monospace;font-size:9px;white-space:nowrap;color:#3AF0FF">${BIRTH_ASC.sign.substring(0, 3)} ${fmtDeg(parseFloat(BIRTH_ASC.deg))}</td>
   
       <td style="font-family:Courier New,monospace;font-size:8.5px;color:var(--muted);white-space:nowrap;" title="${ascNakName} · Charan ${ascPada} (Pada ${ascPada}) · Navamsha Rashi ${ascNavR} (${navamshaRashiName(ascSid)})">
        ${ascNak4}<span style="color:rgba(100,100,160,.7)">·Ch${ascPada}</span><span style="color:var(--gold);opacity:.85;">·R${ascNavR}</span>
      </td>
      <td class="ph-sign" title="${ascRL}" style="font-size:9px;color:${_pCol(ascRL)};font-weight:700;">${_pAbbr(ascRL)}</td>
     ${_lordCell(ascKP.nakLord, '', BIRTH_PLANETS)}
      ${_lordCell(ascKP.subLord, '', BIRTH_PLANETS)}
      ${_lordCell(ascKP.subSubLord, 'opacity:.8;', BIRTH_PLANETS)}
      <td><span class="ph-badge">H1</span></td>
      <td></td><td></td><td></td>`;
    tbl.appendChild(r);
  }

  // Planet rows in standard Jyotish order
  const PORDER = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu', 'Uranus', 'Neptune', 'Pluto'];
  for (const p of PORDER) {
    const pd = BIRTH_PLANETS[p]; if (!pd) continue;
    const cfg = PCFG[p];
    const col = cfg?.color || '#888';
    const isOuter = ['Uranus', 'Neptune', 'Pluto'].includes(p);
    const isRetro = pd.retro || (pd.speed != null && pd.speed < 0);
    const sym = cfg?.sym || p.substring(0, 2);

    // ── Always compute NL / SL / SSL live from sidereal longitude ──────────
    const sid = pd.sid != null ? pd.sid : (pd.sn || 0) * 30 + parseFloat(pd.deg || 0);
    const kp = getKPLords(sid);
    // Also recompute nakshatra/pada in case not populated
    const nakInfo = (pd.nak) ? { name: pd.nak, pada: pd.pada } : determineNakshatra(sid);
    // Nakshatra + Charan display for this planet
    const nakName = nakInfo.name || '';
    const pada = nakInfo.pada || '';
    const nak4 = _NAK4[nakName] || nakName.substring(0, 4);
    const navR = navamshaRashiNum(sid);
    const stsColor = pd.status === 'Enemy' ? '#FF5555'
      : pd.status === 'Own' ? '#00FF88'
        : pd.status === 'Exalt.' ? '#FFD700'
          : pd.status === 'Debil.' ? '#FF6633'
            : pd.status === 'Neutr.' ? '#AAAACC' : '#888';

    const combMark = pd.combust ? '<span title="Combust"    style="color:#FF7700;font-size:8px;font-weight:900"> ☌</span>' : '';
    const retMark = isRetro ? '<span title="Retrograde" style="color:#FF9933;font-size:8px;font-weight:900"> ℞</span>' : '';

    const rl = pd.rl || '';

    const r = document.createElement('tr');
    r.style.cssText = `border-bottom:1px solid rgba(20,20,60,.4);${isOuter ? 'opacity:.45;' : ''}`;
    r.innerHTML = `
      <td><span class="ph-dot" style="background:${col};${pd.combust ? 'border:1.5px solid #FF7700;' : ''}${isRetro ? 'box-shadow:0 0 4px #FF9933;' : ''}"></span></td>
      <td style="color:${col};font-weight:700;font-size:10.5px;white-space:nowrap;">${sym} ${p}${retMark}${combMark}</td>
      <td style="font-family:Courier New,monospace;font-size:9px;white-space:nowrap;color:${col}99">${pd.sign.substring(0, 3)} ${fmtDeg(parseFloat(pd.deg))}</td>
      <td style="font-family:Courier New,monospace;font-size:8.5px;color:var(--muted);white-space:nowrap;" title="${nakName} · Charan ${pada} (Pada ${pada}) · Navamsha Rashi ${navR} (${navamshaRashiName(sid)})">
        ${nak4}<span style="color:rgba(100,100,160,.7)">·Ch${pada}</span><span style="color:var(--gold);opacity:.85;">·R${navR}</span>
      </td>
      <td class="ph-sign" title="${rl}" style="font-size:9px;color:${_pCol(rl)};font-weight:700;">${_pAbbr(rl)}</td>
     ${_lordCell(kp.nakLord, '', BIRTH_PLANETS)}
      ${_lordCell(kp.subLord, '', BIRTH_PLANETS)}
      ${_lordCell(kp.subSubLord, 'opacity:.8;', BIRTH_PLANETS)}
      <td><span class="ph-badge" style="font-size:8px;">H${pd.house}</span></td>
      <td style="font-size:9px;font-weight:700;color:${stsColor};white-space:nowrap;">${pd.status || ''}</td>
      <td style="font-family:Courier New,monospace;font-size:9px;color:var(--gold);font-weight:600;">${pd.sb != null ? pd.sb.toFixed(2) : ''}</td>
      <td style="font-weight:900;color:var(--violet);font-size:9px;">${showKarakas ? (pd.karaka || '') : ''}</td>`;
    tbl.appendChild(r);
  }
  // Calculated special points are kept separate from physical grahas.
  const ar = calculateArudhaMarkers(BIRTH_ASC, BIRTH_PLANETS);
  if (ar) {
    const showAL = document.getElementById('chkShowAL')?.checked;
    const showUL = document.getElementById('chkShowUL')?.checked;
    const showAll = document.getElementById('chkShowAllArudhas')?.checked;
    if (showAL || showUL || showAll) {
      const row=document.createElement('tr'); row.style.cssText='border-top:1px solid var(--border3);';
      row.innerHTML=`<td colspan="13" style="padding:5px 3px;color:var(--muted);font-size:8px;line-height:1.8;"><b>ARUDHA PADA</b> · ${showAll ? `<div>${ar.all.map((p,i)=>`<span title="${p?.coLordChoice?.reason||'House Arudha'}" style="display:inline-block;margin-right:7px;color:var(--text);">A${i+1}: ${p?.status==='calculated'?p.signName+(p?.coLordChoice?.status==='resolved'?'*':''):'N/A'}</span>`).join('')}</div><div><b>Surya Arudhas:</b> ${(Array.isArray(ar.surya)?ar.surya:[]).map((p,i)=>`A${i+1}:${p?.status==='calculated'?p.signName:'N/A'}`).join(' · ')}</div><div><b>Chandra Arudhas:</b> ${(Array.isArray(ar.chandra)?ar.chandra:[]).map((p,i)=>`A${i+1}:${p?.status==='calculated'?p.signName:'N/A'}`).join(' · ')}</div><div>* Scorpio/Aquarius co-lords use the selected strength hierarchy; unresolved ties or missing positions are marked N/A.</div>` : `${showAL?`<b style="color:#42D9FF">AL / A1: ${ar.AL?.signName||'Unavailable'}</b>`:''} ${showUL?`<b style="color:#FF8BCB;margin-left:8px">UL / A12: ${ar.UL?.signName||'Unavailable'}</b>`:''} · A7: ${ar.A7?.signName||'Unavailable'} (Darapada)`}</td>`;
      tbl.appendChild(row);
    }
    if (document.getElementById('chkShowGrahaArudhas')?.checked) {
      const row=document.createElement('tr');row.style.cssText='border-top:1px solid var(--border3);';
      row.innerHTML=`<td colspan="13" style="padding:5px 3px;color:var(--muted);font-size:8px;line-height:1.8;"><b>GRAHA ARUDHAS</b> · ${(ar.graha||[]).map(g=>`${g.planet}: ${g.status==='calculated'?g.signName:'Not evaluated'}`).join(' · ')}<div>Owned-sign selection uses the documented occupancy, Rasi Drishti, exaltation, odd/even, modality and longitude hierarchy. Ties remain Not evaluated.</div></td>`;
      tbl.appendChild(row);
    }
  }
  if (document.getElementById('chkShowUpagrahas')?.checked) {
    const up=calculateUpagrahas();
    const row=document.createElement('tr'); row.style.cssText='border-top:1px solid var(--border3);';
    row.innerHTML='<td colspan="13" style="padding:4px 3px;color:var(--muted);font-size:8px;font-weight:bold;">UPAGRAHAS · Sun-derived points + Saturn day/night segment</td>';
    tbl.appendChild(row);
    if (up?.status==='calculated') for (const [name,pt] of [['Dhuma',up.Dhuma],['Vyatipata',up.Vyatipata],['Parivesha',up.Parivesha],['Indrachapa',up.Indrachapa],['Upaketu',up.Upaketu],['Kaal',up.Kaal],['Mrityu',up.Mrityu],['Yamaghantaka',up.Yamaghantaka],['Ardhaprahara',up.Ardhaprahara],['Gulika',up.Gulika],['Mandi midpoint',up.Mandi],['Mandi (Phaladeepika)',up.MandiPhaladeepika]]) {
      if(!pt) continue;
      const r=document.createElement('tr');
      r.innerHTML=`<td><span class="ph-dot" style="background:${name==='Gulika'?'#FFB347':'#C084FC'}"></span></td><td style="color:${name==='Gulika'?'#FFB347':'#C084FC'};font-weight:700;">${name}</td><td>${pt.sign} ${fmtDeg(Number(pt.deg))}</td><td colspan="5" style="color:var(--muted);font-size:8px;">${['Dhuma','Vyatipata','Parivesha','Indrachapa','Upaketu'].includes(name)?'BPHS 3.61–64 Sun-longitude formula':name==='Mandi midpoint'?'Midpoint of Saturn portion (software convention)':name==='Mandi (Phaladeepika)'?up.segment.mandiPhaladeepikaConvention:`Ascendant at start of ${name==='Gulika'?'Saturn':name==='Kaal'?'Sun':name==='Mrityu'?'Mars':name==='Yamaghantaka'?'Jupiter':'Mercury'}-ruled ${up.segment.isDay?'day':'night'} eighth`}</td><td><span class="ph-badge">H${pt.house}</span></td><td colspan="3"></td>`;
      tbl.appendChild(r);
    } else {
      const r=document.createElement('tr'); r.innerHTML=`<td colspan="13" style="color:var(--muted);font-size:8px;">${up?.reason||'Unavailable: birth date, time, location or sunrise/sunset data is incomplete.'}</td>`; tbl.appendChild(r);
    }
  }
}

function updateCurrentTbl() {
  const tbl = document.getElementById('currentTbl').querySelector('tbody') || document.getElementById('currentTbl');
  tbl.innerHTML = '';
  document.getElementById('todayLbl').textContent = fmtFull(TODAY);
  const pos = getPos(TODAY);
  if (!pos) return;
  for (const [p, pd] of Object.entries(pos)) {
    const cfg = PCFG[p]; if (!cfg) continue;
    const retMark = pd.retro && showRetro ? '<span style="color:#FF9933;font-size:8px"> ℞</span>' : '';

    // Live KP lords from sidereal longitude
    const sid = pd.sid != null ? pd.sid : (pd.sn || 0) * 30 + parseFloat(pd.deg || 0);
    const kp = getKPLords(sid);
    // Nakshatra + Charan for this transit planet
    const nakName = pd.nak || '';
    const pada = pd.pada || '';
    const nak4 = _NAK4[nakName] || nakName.substring(0, 4);
    const navR = navamshaRashiNum(sid);
    const r = document.createElement('tr');
    r.innerHTML = `<td><span class="ph-dot" style="background:${cfg.color}"></span></td>
      <td style="color:${cfg.color};font-weight:700;font-size:10.5px;white-space:nowrap;">${cfg.sym} ${p}${retMark}</td>
      <td style="font-family:Courier New,monospace;font-size:9px;color:${cfg.color}99">${pd.sign.substring(0, 3)} ${pd.deg}°</td>
      <td style="font-family:Courier New,monospace;font-size:8.5px;color:var(--muted);white-space:nowrap;" title="${nakName} · Charan ${pada} · Navamsha Rashi ${navR} (${navamshaRashiName(sid)})">
        ${nak4}<span style="color:rgba(100,100,160,.7)">${pada ? '·Ch' + pada : ''}</span><span style="color:var(--gold);opacity:.85;">·R${navR}</span>
      </td>
      ${_lordCell(kp.nakLord, '', pos)}
      ${_lordCell(kp.subLord, '', pos)}
      <td><span class="ph-badge">H${pd.house}</span></td>`;
    tbl.appendChild(r);
  }
}
// ═══════════════════════════════════════════════════════════
//  YOGINI SUB-DASHA BUILDER
//  KAAL PURUSH TRANSIT PANEL
//  Shows all 12 houses with their physical Karakas (Bhava Karakas),
//  which transit planets are currently in each house, 64th Navamsha
//  indicators, and Krura Graha combination warnings.
// ═══════════════════════════════════════════════════════════
// Bhava Karaka definitions per Kaal Purush (natural zodiac)
const KAAL_PURUSH_KARAKAS = {
  1: { sig: 'Body, self, head, vitality', karakas: ['Sun'], obj: 'Bones, head, overall physical frame' },
  2: { sig: 'Wealth, family, speech, eyes', karakas: ['Venus', 'Jupiter'], obj: 'Jewels, precious metals, cash, treasury, stored wealth' },
  3: { sig: 'Effort, siblings, courage, media', karakas: ['Mercury', 'Mars'], obj: 'Books, contracts, writing tools, weapons, machinery' },
  4: { sig: 'Property, mother, home, vehicles', karakas: ['Mars', 'Venus'], obj: 'Land, buildings, real estate; vehicles, furniture, comforts' },
  5: { sig: 'Knowledge, children, intellect', karakas: ['Mercury', 'Jupiter'], obj: 'Textbooks, intellectual works, holy scriptures, religious texts' },
  6: { sig: 'Service, disease, enemies, debts', karakas: ['Saturn', 'Mars'], obj: 'Daily work equipment, tools; surgical instruments, fire, sharp metals' },
  7: { sig: 'Partnership, marriage, trade', karakas: ['Venus', 'Jupiter'], obj: 'Marriage bed, perfumes, cosmetics; partnership deeds, legal documents' },
  8: { sig: 'Hidden, transformation, longevity', karakas: ['Saturn', 'Rahu'], obj: 'Underground resources, mines, antiques; poisons, chemicals, hidden treasures' },
  9: { sig: 'Fortune, father, religion, law', karakas: ['Jupiter', 'Sun'], obj: 'Temple idols, yantras, religious paraphernalia; royal emblems, govt property' },
  10: { sig: 'Career, status, authority, trade', karakas: ['Saturn', 'Mercury'], obj: 'Infrastructure, steel, iron; trade goods, commerce products, paperwork' },
  11: { sig: 'Gains, income, ambitions, friends', karakas: ['Jupiter', 'Venus'], obj: 'Harvested crops, stored grains; luxury items, art, decorative objects' },
  12: { sig: 'Loss, moksha, foreign, hospital', karakas: ['Saturn', 'Ketu'], obj: 'Old/broken items, ruins; ash, renounced possessions, mystical objects' }
};

// Krura (cruel/malefic) planets — a planet is krura if it's one of these
const KRURA_PLANETS = new Set(['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu']);

// Soumya (benefic) planets
const SOUMYA_PLANETS = new Set(['Moon', 'Mercury', 'Jupiter', 'Venus']);

// Cruel combos — any of these combos transiting the SAME house = amplified bad effect
const KRURA_COMBOS = [
  { planets: ['Saturn', 'Rahu'], label: 'Śani+Rāhu (Pīḍā Yoga)', color: '#FF2255' },
  { planets: ['Saturn', 'Mars'], label: 'Śani+Maṅgal (War Yoga)', color: '#FF5500' },
  { planets: ['Sun', 'Rahu'], label: 'Sūrya+Rāhu (Grahan Yoga)', color: '#FF3300' },
  { planets: ['Mars', 'Rahu'], label: 'Maṅgal+Rāhu (Chaos)', color: '#FF6622' },
  { planets: ['Sun', 'Saturn'], label: 'Sūrya+Śani (Shatru Yoga)', color: '#CC3300' },
  { planets: ['Mars', 'Saturn'], label: 'Kuja+Śani (Distress)', color: '#FF4400' },
  { planets: ['Sun', 'Mars'], label: 'Sūrya+Kuja (Fire Yoga)', color: '#FF7700' },
];

function _getPlanetColor(name) {
  return PCFG[name]?.color || '#888';
}

function updateKaalPurushPanel() {
  const el = document.getElementById('kaalPurushPanel');
  if (!el) return;

  // Respect the checkbox
  const showKP = document.getElementById('chkKaalPurush')?.checked !== false;
  if (!showKP || !BIRTH_ASC) { el.innerHTML = ''; return; }

  const pos = getPos(TODAY);
  if (!pos) { el.innerHTML = ''; return; }

  // ── Compute the 64th Navamsha sensitive points ────────────────────────────
  // 64th Navamsha = natal longitude + 210° (mod 360)
  // One navamsha = 3.333°. Orb = half a navamsha = 1.666°
  const ORB_64 = 30 / 9 / 2; // ~1.67°
  const l64Sid = BIRTH_ASC.sid != null
    ? (BIRTH_ASC.sid + 210) % 360
    : ((BIRTH_ASC.sn || 0) * 30 + parseFloat(BIRTH_ASC.deg || 0) + 210) % 360;
  const mSid = BIRTH_PLANETS?.Moon
    ? (BIRTH_PLANETS.Moon.sid != null ? BIRTH_PLANETS.Moon.sid
      : (BIRTH_PLANETS.Moon.sn || 0) * 30 + parseFloat(BIRTH_PLANETS.Moon.deg || 0))
    : null;
  const m64Sid = mSid !== null ? (mSid + 210) % 360 : null;

  // Also include 64th navamsha points for every natal planet
  const allKhar64 = [
    { label: 'Lagna', sid: l64Sid, color: '#FF4477' },
    ...(m64Sid !== null ? [{ label: 'Moon', sid: m64Sid, color: '#FF9F43' }] : []),
    ...['Sun', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'].map(p => {
      if (!BIRTH_PLANETS?.[p]) return null;
      const pSid = BIRTH_PLANETS[p].sid != null ? BIRTH_PLANETS[p].sid
        : (BIRTH_PLANETS[p].sn || 0) * 30 + parseFloat(BIRTH_PLANETS[p].deg || 0);
      return { label: p, sid: (pSid + 210) % 360, color: _getPlanetColor(p) };
    }).filter(Boolean)
  ];

  function chkDiff(lon1, lon2) {
    let d = Math.abs(lon1 - lon2); return d > 180 ? 360 - d : d;
  }

  // ── Build house → transiting planets map ─────────────────────────────────
  // House is relative to natal Ascendant (Kaal Purush uses natural houses 1-12)
  const houseMap = {}; // house(1-12) → array of planet names
  for (let h = 1; h <= 12; h++) houseMap[h] = [];

  const PORDER_TRANSIT = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  for (const p of PORDER_TRANSIT) {
    const pd = pos[p]; if (!pd) continue;
    const house = pd.house || s2h(pd.sn, BIRTH_ASC.sn);
    if (house >= 1 && house <= 12) houseMap[house].push(p);
  }

  // ── Detect which transit planets are on any 64th Navamsha point ───────────
  // khar64Map: planet name → array of { label, color } of khar points it's crossing
  const khar64Map = {};
  for (const p of PORDER_TRANSIT) {
    const pd = pos[p]; if (!pd) continue;
    const tSid = pd.sid != null ? pd.sid : (pd.sn || 0) * 30 + parseFloat(pd.deg || 0);
    khar64Map[p] = allKhar64.filter(k => chkDiff(tSid, k.sid) <= ORB_64);
  }

  // ── Build the HTML ─────────────────────────────────────────────────────────
  const SIGN_NAMES = typeof SIGNS !== 'undefined' ? SIGNS
    : ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];

  let html = `<div class="kp-panel">
    <div class="kp-title" onclick="toggleKPPanel()">
      <span>⚖ KAAL PURUSH BHAVA KARAKAS</span>
      <span id="kpToggleArrow">▲</span>
    </div>
    <div id="kpBody">`;

  for (let h = 1; h <= 12; h++) {
    const kp = KAAL_PURUSH_KARAKAS[h];
    const trans = houseMap[h];                      // planets in this house
    const hasT = trans.length > 0;

    // Natural sign for this house (Kaal Purush: H1=Aries, H2=Taurus, etc.)
    const naturalSign = SIGN_NAMES[h - 1] || `H${h}`;

    // Detect Krura combos in this house
    const krurasHere = trans.filter(p => KRURA_PLANETS.has(p));
    const activeCombos = KRURA_COMBOS.filter(c =>
      c.planets.every(cp => trans.includes(cp))
    );
    const isComboAlert = activeCombos.length > 0;

    // Check if any planet here is crossing a 64th Navamsha point
    const khar64InHouse = trans.filter(p => khar64Map[p]?.length > 0);
    const isKhar64 = khar64InHouse.length > 0;

    // Determine row class
    const rowCls = [
      hasT ? 'has-transit' : 'kp-empty-row',
      isKhar64 && KRURA_PLANETS.has(khar64InHouse[0]) ? 'kp-khar' : ''
    ].filter(Boolean).join(' ');

    html += `<div class="kp-row ${rowCls}">
      <div class="kp-house" title="${naturalSign}">${h}</div>
      <div class="kp-content">
        <div class="kp-sig">${kp.sig}</div>
        <div class="kp-karakas">♦ ${kp.karakas.join(' · ')}</div>`;

    if (hasT) {
      html += `<div class="kp-transiting">`;
      for (const p of trans) {
        const isKrura = KRURA_PLANETS.has(p);
        const isSoumya = SOUMYA_PLANETS.has(p);
        const onKhar = khar64Map[p]?.length > 0;
        const kharLabels = khar64Map[p]?.map(k => k.label).join('+') || '';
        const isKruraCombo = isKrura && isComboAlert;

        let tagCls = `kp-planet-tag ${isKrura ? 'krura' : ''} ${isSoumya ? 'soumya' : ''} ${onKhar ? 'khar64' : ''} ${onKhar && isKrura ? 'krura-combo' : ''}`;
        const pCol = _getPlanetColor(p);
        const pd = pos[p];
        const retR = pd?.retro ? ' ℞' : '';

        html += `<span class="${tagCls.trim()}"
          style="color:${pCol};border-color:${pCol}44;"
          title="${p}${retR} in H${h} · ${naturalSign}${onKhar ? ' | ⚠ 64th Navamsha of ' + kharLabels : ''}${isKruraCombo ? ' | KRURA COMBO ACTIVE' : ''}">
          ${_pAbbr(p)}${retR}${onKhar ? '<span style="font-size:6px;color:var(--rose);vertical-align:super">⚠</span>' : ''}
        </span>`;
      }
      html += `</div>`; // kp-transiting

      // Combo warnings
      if (activeCombos.length > 0) {
        activeCombos.forEach(c => {
          html += `<div class="kp-khar-label">⚠ ${c.label}<span class="kp-combo-badge">KRURA</span></div>`;
        });
      }

      // 64th Navamsha details
      if (khar64InHouse.length > 0) {
        khar64InHouse.forEach(p => {
          const pts = khar64Map[p];
          const isKrura = KRURA_PLANETS.has(p);
          pts.forEach(pt => {
            html += `<div class="kp-khar-label" style="color:${isKrura ? 'var(--rose)' : 'var(--gold)'};">
              ⚠ ${p} crosses 64th Nav of <strong>${pt.label}</strong>
              ${isKrura ? '<span class="kp-combo-badge">MALEFIC</span>' : ''}
              ${isKrura && activeCombos.length > 0 ? '<span class="kp-combo-badge">COMBO</span>' : ''}
            </div>`;
          });
        });
      }
    }

    html += `</div></div>`; // kp-content, kp-row
  }

  html += `</div></div>`; // kpBody, kp-panel
  el.innerHTML = html;
}

// Toggle the Kaal Purush panel body
window.toggleKPPanel = function () {
  const body = document.getElementById('kpBody');
  const arrow = document.getElementById('kpToggleArrow');
  if (!body) return;
  const hidden = body.style.display === 'none';
  body.style.display = hidden ? '' : 'none';
  if (arrow) arrow.textContent = hidden ? '▲' : '▼';
};

// Wire checkbox
document.getElementById('chkKaalPurush')?.addEventListener('change', updateKaalPurushPanel);
function buildYoginiSubs(parentStart, parentEnd, parentLord) {
  // Total Yogini cycle = 36 years. Sub proportions = each lord's years / 36
  const totalYoginiCycle = 36;
  const list = [];
  const duration = parentEnd - parentStart;
  const startIdx = YORD.indexOf(parentLord);
  let s = new Date(parentStart);
  for (let i = 0; i < 8; i++) {
    const idx = (startIdx + i) % 8;
    const yl = YORD[idx];
    const subDur = (YYRS[yl] / totalYoginiCycle) * duration;
    const e = new Date(s.getTime() + subDur);
    list.push({ lord: yl, planet: YPLANET[yl], start: new Date(s), end: new Date(e), years: YYRS[yl] });
    s = e;
  }
  return list;
}

// ═══════════════════════════════════════════════════════════
//  HELPER: progress bar % for a dasha period
// ═══════════════════════════════════════════════════════════
function _dashaPct(d, refDate) {
  const total = d.end - d.start, elapsed = refDate - d.start;
  return Math.min(100, Math.max(0, Math.round(elapsed / total * 100)));
}
function _fmtDur(ms) {
  const days = Math.round(ms / 864e5);
  if (days < 30) return days + 'd';
  if (days < 365) return Math.round(days / 30.44) + 'm';
  const y = days / 365.25; return (y < 10 ? y.toFixed(1) : Math.round(y)) + 'y';
}
function _fmtShort(d) {
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

// ═══════════════════════════════════════════════════════════
//  ACTIVE DASHAS — full 5-level Vimshottari + Yogini
// ═══════════════════════════════════════════════════════════
function updateActiveDashas() {
  const ref = TODAY;
  const v = getVimsh(ref), y = getYogini(ref);
  if (!v) return;

  // Walk down Vimshottari tree
  const ad = v.subs?.find(s => ref >= s.start && ref < s.end) || null;
  const pd = ad?.subs?.find(s => ref >= s.start && ref < s.end) || null;
  const sd = pd?.subs?.find(s => ref >= s.start && ref < s.end) || null;  // Sukshma
  const pra = sd?.subs?.find(s => ref >= s.start && ref < s.end) || null;  // Prana

  // Yogini sub-dasha
  const ySubs = buildYoginiSubs(y.start, y.end, y.lord);
  const ySub = ySubs.find(s => ref >= s.start && ref < s.end) || null;

  function adBlock(level, label, d, col) {
    if (!d) return '';
    const pct = _dashaPct(d, ref);
    const rem = _fmtDur(d.end - ref);
    const tot = _fmtDur(d.end - d.start);
    return `<div class="ad-block" style="border-color:${col}22;background:${col}0A;">
      <div class="ad-level">${level}</div>
      <div style="display:flex;align-items:baseline;gap:6px;">
        <span class="ad-lord" style="color:${col};">${label}</span>${(window.DASHA_AVASTHA && /^(MAHA|ANTAR|PRATY)/.test(level)) ? window.DASHA_AVASTHA.badgeForLord(d.lord) : ''}
        <span class="ad-dates">${_fmtShort(d.start)} → ${_fmtShort(d.end)}</span>
      </div>
      <div style="display:flex;justify-content:space-between;margin-top:1px;">
        <span class="ad-dates">${pct}% elapsed · ${rem} remaining of ${tot}</span>
      </div>
      <div class="ad-bar"><div class="ad-bar-fill" style="width:${pct}%;background:${col};"></div></div>
    </div>`;
  }

  const mdCol = VCOL[v.lord] || '#9B6FFF';
  const adCol = ad ? (VCOL[ad.lord] || '#888') : '#888';
  const pdCol = pd ? (VCOL[pd.lord] || '#888') : '#888';
  const sdCol = sd ? (VCOL[sd.lord] || '#888') : '#888';
  const praCol = pra ? (VCOL[pra.lord] || '#888') : '#888';
  const yCol = YCOL[y.lord] || '#2AFFCC';
  const ysCol = ySub ? (YCOL[ySub.lord] || '#2AFFCC') : '#2AFFCC';

  document.getElementById('activeDashas').innerHTML = `
    <div style="margin-bottom:6px;">
      ${adBlock('MAHADASHA (MD)', v.lord, v, mdCol)}
      ${ad ? adBlock('ANTARDASHA (AD)', ad.lord, ad, adCol) : ''}
      ${pd ? adBlock('PRATYANTAR (PAD)', pd.lord, pd, pdCol) : ''}
      ${sd ? adBlock('SUKSHMA (SD)', sd.lord, sd, sdCol) : ''}
      ${pra ? adBlock('PRANA (PD)', pra.lord, pra, praCol) : ''}
    </div>
    <div style="border-top:1px solid rgba(42,255,204,.15);padding-top:5px;">
      ${adBlock('YOGINI MD', y.lord + ' · ' + y.planet, y, yCol)}
      ${ySub ? adBlock('YOGINI AD', ySub.lord + ' · ' + ySub.planet, ySub, ysCol) : ''}
    </div>
    <div style="text-align:right;margin-top:4px;">
      <button onclick="openDashaPanel()" class="btn" style="font-size:8px;padding:2px 8px;border-color:rgba(155,111,255,.4);color:rgba(155,111,255,.8);">⊛ Full Dasha Tree</button>
    </div>`;
}

// ═══════════════════════════════════════════════════════════
//  DASHA EXPLORER PANEL — full hierarchical tree
// ═══════════════════════════════════════════════════════════
function openDashaPanel() {
  document.getElementById('dashaPanel').classList.add('open');
  renderDashaPanel();
}
document.getElementById('closeDasha')?.addEventListener('click', () => {
  document.getElementById('dashaPanel').classList.remove('open');
});

function renderDashaPanel() {
  const ref = (typeof centerDate !== 'undefined' && centerDate) ? centerDate : TODAY;
  const refV = getVimsh(ref), refAD = refV?.subs?.find(s => ref >= s.start && ref < s.end);
  const refPD = refAD?.subs?.find(s => ref >= s.start && ref < s.end);
  const refSD = refPD?.subs?.find(s => ref >= s.start && ref < s.end);
  const refPra = refSD?.subs?.find(s => ref >= s.start && ref < s.end);

  document.getElementById('dashaPanelDate').textContent = _fmtShort(ref);

  const c = document.getElementById('dashaPanelContent');
  let html = '';

  // ── VIMSHOTTARI SECTION ─────────────────────────────────
  html += `<div class="dt-section">VIMSHOTTARI · 120-YEAR CYCLE</div>
  <div class="dasha-tree">`;

  const filteredMD = VIMSH.filter(d => d.end > new Date(2000, 0, 1) && d.start < new Date(2080, 0, 1));

  filteredMD.forEach(md => {
    const isMDActive = md === refV;
    const mdCol = VCOL[md.lord] || '#9B6FFF';
    const mdPct = isMDActive ? _dashaPct(md, ref) : null;
    const mdId = 'md_' + md.lord + '_' + md.start.getFullYear();

    html += `<div class="dt-md">
      <div class="dt-md-hdr ${isMDActive ? 'active' : ''}" style="border-color:${mdCol};background:${mdCol}${isMDActive ? '18' : '0A'};"
           onclick="toggleDTree('${mdId}')">
        <span style="width:8px;height:8px;border-radius:50%;background:${mdCol};display:inline-block;flex-shrink:0;"></span>
        <span style="color:${mdCol};font-weight:900;">${md.lord}</span>
        <span style="font-size:8.5px;color:var(--muted);font-family:'Courier New',monospace;font-weight:400;">${md.years.toFixed(1)}y</span>
        ${isMDActive ? `<span style="font-size:8px;color:${mdCol};margin-left:2px;">▶ ${mdPct}%</span>` : ''}
        <span class="dt-md-dates">${_fmtShort(md.start)} → ${_fmtShort(md.end)}</span>
      </div>
      <div class="dt-md-body ${isMDActive ? 'open' : ''}" id="${mdId}">`;

    // Antardasha rows
    (md.subs || []).forEach(ad => {
      const isADActive = isMDActive && (ad === refAD);
      const adCol = VCOL[ad.lord] || '#888';
      const adId = mdId + '_ad_' + ad.lord + '_' + ad.start.getTime();

      html += `<div class="dt-ad">
        <div class="dt-ad-hdr ${isADActive ? 'active' : ''}" onclick="toggleDTree('${adId}')">
          <span style="width:6px;height:6px;border-radius:50%;background:${adCol};display:inline-block;flex-shrink:0;"></span>
          <span style="color:${adCol};">${ad.lord}</span>
          <span class="dt-dur">${_fmtDur(ad.end - ad.start)}</span>
          ${isADActive ? `<span style="font-size:7.5px;color:${adCol};margin-left:2px;">▶ ${_dashaPct(ad, ref)}%</span>` : ''}
          <span class="dt-dates">${_fmtShort(ad.start)} → ${_fmtShort(ad.end)}</span>
        </div>
        <div class="dt-ad-body ${isADActive ? 'open' : ''}" id="${adId}">`;

      // Pratyantar rows
      (ad.subs || []).forEach(pd => {
        const isPDActive = isADActive && (pd === refPD);
        const pdCol = VCOL[pd.lord] || '#888';
        const pdId = adId + '_pd_' + pd.lord + '_' + pd.start.getTime();

        html += `<div class="dt-pd ${isPDActive ? 'active' : ''}" onclick="toggleDTree('${pdId}')">
          <span style="width:5px;height:5px;border-radius:50%;background:${pdCol};display:inline-block;flex-shrink:0;"></span>
          <span style="color:${pdCol};font-size:10px;">${pd.lord}</span>
          <span class="dt-dur">${_fmtDur(pd.end - pd.start)}</span>
          ${isPDActive ? `<span style="font-size:7px;color:${pdCol};">▶ ${_dashaPct(pd, ref)}%</span>` : ''}
          <span class="dt-dates">${_fmtShort(pd.start)} → ${_fmtShort(pd.end)}</span>
        </div>
        <div class="dt-pd-body ${isPDActive ? 'open' : ''}" id="${pdId}">`;

        // Sukshma rows
        (pd.subs || []).forEach(sd => {
          const isSDActive = isPDActive && (sd === refSD);
          const sdCol = VCOL[sd.lord] || '#888';
          const sdId = pdId + '_sd_' + sd.lord + '_' + sd.start.getTime();

          html += `<div class="dt-sd ${isSDActive ? 'active' : ''}" onclick="toggleDTree('${sdId}')">
            <span style="width:4px;height:4px;border-radius:50%;background:${sdCol};display:inline-block;flex-shrink:0;"></span>
            <span style="color:${sdCol};font-size:9px;">${sd.lord}</span>
            <span class="dt-dur">${_fmtDur(sd.end - sd.start)}</span>
            ${isSDActive ? `<span style="font-size:7px;color:${sdCol};">▶ ${_dashaPct(sd, ref)}%</span>` : ''}
            <span class="dt-dates" style="font-size:7px;">${_fmtShort(sd.start)} → ${_fmtShort(sd.end)}</span>
          </div>
          <div class="dt-sd-body ${isSDActive ? 'open' : ''}" id="${sdId}">`;

          // Prana rows
          (sd.subs || []).forEach(pra => {
            const isPraActive = isSDActive && (pra === refPra);
            const praCol = VCOL[pra.lord] || '#888';
            html += `<div class="dt-prana ${isPraActive ? 'active' : ''}">
              <span style="width:3px;height:3px;border-radius:50%;background:${praCol};display:inline-block;flex-shrink:0;"></span>
              <span style="color:${praCol};font-size:8.5px;">${pra.lord}</span>
              <span class="dt-dur">${_fmtDur(pra.end - pra.start)}</span>
              ${isPraActive ? `<span style="font-size:7px;color:${praCol};">▶</span>` : ''}
              <span class="dt-dates" style="font-size:7px;">${_fmtShort(pra.start)} → ${_fmtShort(pra.end)}</span>
            </div>`;
          });

          html += `</div>`; // dt-sd-body
        });

        html += `</div>`; // dt-pd-body
      });

      html += `</div></div>`; // dt-ad-body, dt-ad
    });

    html += `</div></div>`; // dt-md-body, dt-md
  });

  html += `</div>`; // dasha-tree

  // ── YOGINI SECTION ──────────────────────────────────────
  const curY = getYogini(ref);
  html += `<div class="dt-section" style="margin-top:8px;">YOGINI DASHA · 36-YEAR CYCLE</div>
  <div class="dasha-tree">`;

  YOGINI.filter(y => y.end > new Date(2000, 0, 1) && y.start < new Date(2080, 0, 1)).forEach(y => {
    const isYActive = y === curY;
    const yCol = YCOL[y.lord] || '#2AFFCC';
    const yId = 'yd_' + y.lord + '_' + y.start.getFullYear();
    const ySubs = buildYoginiSubs(y.start, y.end, y.lord);
    const curYSub = isYActive ? ySubs.find(s => ref >= s.start && ref < s.end) : null;

    html += `<div class="dt-yogini ${isYActive ? 'active' : ''}" onclick="toggleDTree('${yId}')"
               style="border-left:3px solid ${yCol};background:${yCol}${isYActive ? '12' : '06'};">
      <span style="width:7px;height:7px;border-radius:50%;background:${yCol};display:inline-block;flex-shrink:0;"></span>
      <span style="color:${yCol};font-weight:700;">${y.lord}</span>
      <span style="font-size:9px;color:var(--muted);">(${y.planet})</span>
      <span class="dt-dur">${y.years}y</span>
      ${isYActive ? `<span style="font-size:8px;color:${yCol};">▶ ${_dashaPct(y, ref)}%</span>` : ''}
      <span class="dt-dates">${_fmtShort(y.start)} → ${_fmtShort(y.end)}</span>
    </div>
    <div class="dt-yogini-body ${isYActive ? 'open' : ''}" id="${yId}">`;

    ySubs.forEach(ys => {
      const isYSActive = isYActive && (ys === curYSub);
      const ysCol = YCOL[ys.lord] || '#2AFFCC';
      html += `<div class="dt-ysub ${isYSActive ? 'active' : ''}">
        <span style="width:5px;height:5px;border-radius:50%;background:${ysCol};display:inline-block;flex-shrink:0;"></span>
        <span style="color:${ysCol};">${ys.lord}</span>
        <span style="font-size:8.5px;color:var(--muted);">(${ys.planet})</span>
        <span class="dt-dur">${_fmtDur(ys.end - ys.start)}</span>
        ${isYSActive ? `<span style="font-size:7px;color:${ysCol};">▶ ${_dashaPct(ys, ref)}%</span>` : ''}
        <span class="dt-dates">${_fmtShort(ys.start)} → ${_fmtShort(ys.end)}</span>
      </div>`;
    });

    html += `</div>`; // dt-yogini-body
  });

  html += `</div>`; // dasha-tree

  // ── FAVORABLE TRANSIT PREDICTION + HOUSE ACTIVATION (for current MD) ──
  try {
    if (BIRTH_PLANETS && BIRTH_ASC && refV) {
      const mdLord = refV.lord, adLord = refAD?.lord;
      const ascSn = BIRTH_ASC.sn;

      // 1. House Activation: houses owned + natally placed in + aspected, by the MD lord.
      const ownedHouses = [];
      for (let h = 1; h <= 12; h++) { if (LORDS[(ascSn + h - 1) % 12] === mdLord) ownedHouses.push(h); }
      const mdPos = BIRTH_PLANETS[mdLord];
      const placedHouse = mdPos ? mdPos.house : null;
      const aspectedHouses = [];
      if (placedHouse) {
        aspectedHouses.push(((placedHouse + 6 - 1) % 12) + 1); // universal 7th
        if (mdLord === 'Mars') aspectedHouses.push(((placedHouse + 3 - 1) % 12) + 1, ((placedHouse + 7 - 1) % 12) + 1);
        if (mdLord === 'Jupiter') aspectedHouses.push(((placedHouse + 4 - 1) % 12) + 1, ((placedHouse + 8 - 1) % 12) + 1);
        if (mdLord === 'Saturn') aspectedHouses.push(((placedHouse + 2 - 1) % 12) + 1, ((placedHouse + 9 - 1) % 12) + 1);
      }
      const activeHouses = Array.from(new Set([...ownedHouses, ...(placedHouse ? [placedHouse] : []), ...aspectedHouses])).sort((a, b) => a - b);
      const HSIG = (window.ASTRO_CONSTANTS && window.ASTRO_CONSTANTS.HOUSE_SIGNIFICATIONS) || {};

      html += `<div class="dt-section" style="margin-top:14px;">HOUSES ACTIVE DURING ${mdLord.toUpperCase()} MAHADASHA</div>`;
      html += `<div style="padding:8px 10px;font-size:9px;">`;
      html += `<div style="color:var(--muted);margin-bottom:4px;">${mdLord} owns H${ownedHouses.join(', H') || '—'}${placedHouse ? `, sits in H${placedHouse}` : ''}${aspectedHouses.length ? `, and aspects H${Array.from(new Set(aspectedHouses)).join(', H')}` : ''}.</div>`;
      activeHouses.forEach(h => {
        const sig = HSIG[h];
        const role = ownedHouses.includes(h) ? 'owns' : (h === placedHouse ? 'placed in' : 'aspects');
        html += `<div style="margin:2px 0;padding:3px 6px;border-left:2px solid #9B6FFF;background:rgba(155,111,255,.06);"><b>H${h}</b> (${role}) — ${sig ? sig.name + ': ' + sig.keywords : ''}</div>`;
      });
      html += `</div>`;

      // 2. Favorable Transit Prediction, via the Ashtakavarga engine.
      if (window.ASHTAKVARGA && typeof getPos === 'function') {
        const allBAV = window.ASHTAKVARGA.computeAllBAV(BIRTH_PLANETS, ascSn, parseFloat(BIRTH_ASC.deg) || 0, true);
        const sav = window.ASHTAKVARGA.computeSAV(allBAV);
        const transitNow = getPos(ref);
        const planetsToCheck = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
        const evaluated = planetsToCheck.map(p => {
          const tp = transitNow[p];
          if (!tp) return null;
          const a = window.ASHTAKVARGA.analyzeTransitPlanet(p, tp.sn, parseFloat(tp.deg) || 0, allBAV, ascSn, LORDS, sav);
          return a ? Object.assign({ planet: p }, a) : null;
        }).filter(Boolean);
        evaluated.sort((a, b) => (b.bindus + (b.kakshaGrantsBindu ? 2 : 0)) - (a.bindus + (a.kakshaGrantsBindu ? 2 : 0)));

        html += `<div class="dt-section" style="margin-top:10px;">FAVORABLE TRANSIT RIGHT NOW (Ashtakavarga)</div>`;
        html += `<div style="padding:8px 10px;font-size:9px;">`;
        evaluated.slice(0, 3).forEach((a, i) => {
          const color = a.strength === 'strong' ? '#00DD77' : a.strength === 'weak' ? '#FF4477' : '#FFD700';
          const isMD = a.planet === mdLord, isAD = a.planet === adLord;
          html += `<div style="margin:3px 0;padding:5px 8px;border-left:3px solid ${color};background:${color}0A;">
            <span style="font-weight:bold;color:${color};">${i === 0 ? '⭐ ' : ''}${a.planet}${isMD ? ' (MD Lord)' : ''}${isAD ? ' (AD Lord)' : ''} transiting ${a.sign}</span> —
            <b>${a.bindus}</b> bindus (${a.strength}, own avg ${a.ownAverage.toFixed(1)}), Kaksha ${a.kaksha.lord} ${a.kakshaGrantsBindu ? '<span style="color:#00DD77;">grants ✓</span>' : '<span style="color:#FF4477;">withholds ✗</span>'}
            ${a.sav !== null ? `, sign SAV ${a.sav} (${a.savStrength})` : ''}.
          </div>`;
        });
        const mdEval = evaluated.find(a => a.planet === mdLord);
        if (mdEval) {
          const favorable = mdEval.strength !== 'weak' && mdEval.kakshaGrantsBindu;
          html += `<div style="margin-top:6px;font-size:9px;font-weight:bold;color:${favorable ? '#00DD77' : '#FF4477'};">
            ${mdLord} (your current Mahadasha lord) is transiting ${favorable ? 'FAVORABLY' : 'less favorably'} right now — ${mdEval.bindus} bindus in ${mdEval.sign}, Kaksha ${mdEval.kaksha.lord} ${mdEval.kakshaGrantsBindu ? 'open' : 'closed'}.
          </div>`;
        }
        html += `</div>`;
      }
    }
  } catch (e) { console.error('Dasha favorable-transit / house-activation section failed:', e); }
  // ── KP PART 7 — live event reading for the currently-open chain
  // (refV/refAD/refPD/refSD/refPra, already computed above) + dynamic
  // 10th-CSL rule cards. Purely additive; degrades to '' if the module
  // or the natal chart isn't available. ──
  if (window.KP_PREDICTION_7 && typeof window.KP_PREDICTION_7.renderForPanel === 'function') {
    try {
      html += window.KP_PREDICTION_7.renderForPanel({
        mahaLord: refV?.lord, adLord: refAD?.lord, pdLord: refPD?.lord,
        sdLord: refSD?.lord, praLord: refPra?.lord,
        natalPlanets: BIRTH_PLANETS, natalAsc: BIRTH_ASC
      });
    } catch (e) { console.error('KP Part 7 render failed:', e); }
  }
  // ── KP PART 8 — Promise (NL) vs Result (CSL) event-library verdicts.
  // instanceId keeps its search box/detail state distinct from the copy
  // rendered inside the Predictions Dashboard. ──
  if (window.KP_PREDICTION_8 && typeof window.KP_PREDICTION_8.renderForPanel === 'function') {
    try {
      html += window.KP_PREDICTION_8.renderForPanel({
        natalPlanets: BIRTH_PLANETS, natalAsc: BIRTH_ASC, instanceId: 'dashaExplorer'
      });
    } catch (e) { console.error('KP Part 8 render failed:', e); }
  }
  // ── KP PART 9 — Event Timing Finder across the real 5-level VIMSH
  // tree (Mahadasha→Antardasha→Pratyantardasha→Sukshma→Pran). ──
  if (window.KP_PREDICTION_9 && typeof window.KP_PREDICTION_9.renderForPanel === 'function') {
    try {
      html += window.KP_PREDICTION_9.renderForPanel({
        natalPlanets: BIRTH_PLANETS, natalAsc: BIRTH_ASC, instanceId: 'dashaExplorer'
      });
    } catch (e) { console.error('KP Part 9 render failed:', e); }
  }
  // ── KP PART 10 — Most Powerful Planet (via reverse Nakshatra-Lord
  // placement, H11 by default) + a Job-Change two-phase read (5th/9th end
  // a job, 2nd/6th/10th/11th give one) for the currently running
  // Mahadasha. ──
  if (window.KP_PREDICTION_10 && typeof window.KP_PREDICTION_10.renderForPanel === 'function') {
    try {
      //alert ('kp10');
      html += `<div class="KP_PREDICTION_10" style="font-family:'Outfit', sans-serif; color:var(--text); line-height:1.6;">`;
      html += window.KP_PREDICTION_10.renderForPanel({
        mahaLord: refV?.lord, adLord: refAD?.lord, pdLord: refPD?.lord,
        sdLord: refSD?.lord, praLord: refPra?.lord,
        natalPlanets: BIRTH_PLANETS, natalAsc: BIRTH_ASC
      });
    } catch (e) { console.error('KP Part 10 render failed:', e); }
  }
  // ── KP PART 11 — Krishnamurti Ansh Phale (249-division table): nature from
  // the Lagna row, disease from the 6th cusp row, profession from the 10th
  // cusp row (book p. 258 rule 11). ──
  if (window.KP_PREDICTION_11 && typeof window.KP_PREDICTION_11.renderForPanel === 'function') {
    try {
      html += window.KP_PREDICTION_11.renderForPanel({
        natalPlanets: BIRTH_PLANETS, natalAsc: BIRTH_ASC
      });
    } catch (e) { console.error('KP Part 11 render failed:', e); }
  }
  // KP PART 12 — wealth significators: merged planet + star lord house
  // numbers, Placidus cusps, money-positive vs money-negative house filter,
  // and the currently running/upcoming Vimshottari MD/AD/PD windows.
  if (window.KP_PREDICTION_12 && typeof window.KP_PREDICTION_12.renderForPanel === 'function') {
    try {
      html += window.KP_PREDICTION_12.renderForPanel({
        natalPlanets: BIRTH_PLANETS, natalAsc: BIRTH_ASC,
        birth: BIRTH, vimsh: VIMSH, referenceDate: ref,
        sectionClass: 'dt-section'
      });
    } catch (e) { console.error('KP Part 12 wealth/Dasha render failed:', e); }
  }
  if (window.KP_PREDICTION_13 && typeof window.KP_PREDICTION_13.renderForPanel === 'function') {
    try { html += window.KP_PREDICTION_13.renderForPanel({sectionClass:'dt-section',now:ref}); }
    catch (e) { console.error('KP Part 13 verification and event analysis failed',e); }
  }
  // KP Crorepati (wealth) yoga: sub-lords of cusps 1,2,3,6,10,11 and their house significations
  if (window.KP_HARISH_REFERENCE && typeof window.KP_HARISH_REFERENCE.renderCrorepati === 'function') {
    try { html += window.KP_HARISH_REFERENCE.renderCrorepati({ sectionClass: 'dt-section', now: ref }); }
    catch (e) { console.error('KP crorepati yoga failed:', e); }
  }
  c.innerHTML = html;
}

window.toggleDTree = function (id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.toggle('open');
};
function renderDashaTransitPanel() {
  const panelEl = document.getElementById('dashaTransitPanel');
  const floatEl = document.getElementById('dashaTransitFloat');
  if (!panelEl || !floatEl || floatEl.style.display === 'none') return;
  if (!window.DASHA_TRANSIT_RELATIONS || !BIRTH_PLANETS || !BIRTH_ASC) { panelEl.innerHTML = ''; return; }

  const refDate = (typeof centerDate !== 'undefined' && centerDate) ? centerDate : TODAY;
  const v = getVimsh(refDate), y = getYogini(refDate);
  let ad = null, pd = null;
  if (v && v.subs) {
    ad = v.subs.find(s => refDate >= s.start && refDate < s.end) || null;
    if (ad && ad.subs) pd = ad.subs.find(s => refDate >= s.start && refDate < s.end) || null;
  }

  const transitPlanetsMap = getPos(refDate);

  const analysis = window.DASHA_TRANSIT_RELATIONS.analyze({
    md: v, ad: ad, pd: pd, yogini: y,
    yoginiPlanetMap: (typeof YPLANET !== 'undefined') ? YPLANET : null,
    transitPlanetsMap: transitPlanetsMap,
    natalPlanetsMap: BIRTH_PLANETS,
    natalAscSid: BIRTH_ASC.sid
  });

  panelEl.innerHTML = window.DASHA_TRANSIT_RELATIONS.renderHTML(analysis);
}
function renderSahdharmPanel() {
  const panelEl = document.getElementById('sahdharmPanel');
  const floatEl = document.getElementById('sahdharmFloat');
  if (!panelEl || !floatEl || floatEl.style.display === 'none') return;
  if (!window.SAHDHARM_SAMBANDH_PREDICTOR || !BIRTH_PLANETS || !BIRTH_ASC) { panelEl.innerHTML = ''; return; }

  const refDate = (typeof centerDate !== 'undefined' && centerDate) ? centerDate : TODAY;
  const v = getVimsh(refDate);
  if (!v) { panelEl.innerHTML = ''; return; }
  const ad = v.subs?.find(s => refDate >= s.start && refDate < s.end) || null;
  const pd = ad?.subs?.find(s => refDate >= s.start && refDate < s.end) || null;
  const sd = pd?.subs?.find(s => refDate >= s.start && refDate < s.end) || null;
  const pra = sd?.subs?.find(s => refDate >= s.start && refDate < s.end) || null;

  const levels = [
    { label: 'MAHADASHA', lord: v.lord },
    ad ? { label: 'ANTARDASHA', lord: ad.lord } : null,
    pd ? { label: 'PRATYANTARDASHA', lord: pd.lord } : null,
    sd ? { label: 'SUKSHMA', lord: sd.lord } : null,
    pra ? { label: 'PRANA', lord: pra.lord } : null
  ];

  const analysis = window.SAHDHARM_SAMBANDH_PREDICTOR.analyzeChain(
    levels, BIRTH_ASC.sn, BIRTH_PLANETS, LORDS, NAK_NAMES
  );

  panelEl.innerHTML = window.SAHDHARM_SAMBANDH_PREDICTOR.renderHTML(analysis);
}

document.getElementById('btnSahdharmFX')?.addEventListener('click', () => {
  const floatEl = document.getElementById('sahdharmFloat');
  const btn = document.getElementById('btnSahdharmFX');
  const showing = floatEl.style.display !== 'none';
  floatEl.style.display = showing ? 'none' : 'flex';
  btn.classList.toggle('active', !showing);
  if (!showing) renderSahdharmPanel();
});
document.getElementById('btnDashaTransitFX')?.addEventListener('click', () => {
  const floatEl = document.getElementById('dashaTransitFloat');
  const btn = document.getElementById('btnDashaTransitFX');
  const showing = floatEl.style.display !== 'none';
  floatEl.style.display = showing ? 'none' : 'flex';
  btn.classList.toggle('active', !showing);
  if (!showing) renderDashaTransitPanel();
});

// ═══ JUPITER TRANSIT "DHANAGAM YOGA" MONEY-GAIN TRAIL ═══
let _moneyGainSetsCache = null, _moneyGainCacheKey = null;
function getMoneyGainSets() {
  if (!BIRTH_PLANETS || !BIRTH_ASC || !window.GURU_TRIKONA_DHANAGAM) return null;
  const key = BIRTH_ASC.sn + '|' + (BIRTH?.date ? BIRTH.date.getTime() : '');
  if (_moneyGainSetsCache && _moneyGainCacheKey === key) return _moneyGainSetsCache;
  _moneyGainSetsCache = window.GURU_TRIKONA_DHANAGAM.computeDhanagamSets(BIRTH_PLANETS, BIRTH_ASC.sn);
  _moneyGainCacheKey = key;
  return _moneyGainSetsCache;
}
function renderMoneyGainTrail() {
  const chk = document.getElementById('chkMoneyGainTrail');
  const floatEl = document.getElementById('moneyGainFloat');
  const statusEl = document.getElementById('moneyGainStatus');
  const explEl = document.getElementById('moneyGainExplainer');
  if (!chk?.checked) { if (floatEl) floatEl.style.display = 'none'; return; }
  if (!window.GURU_TRIKONA_DHANAGAM || !BIRTH_PLANETS || !BIRTH_ASC) return;

  const sets = getMoneyGainSets();
  if (!sets) return;

  floatEl.style.display = 'flex';
  explEl.innerHTML = window.GURU_TRIKONA_DHANAGAM.renderExplainerPanel(sets);

  // Current status — Jupiter's position right now (the app's viewing date, centerDate),
  // shown as a clear badge. The actual "background" visual (shaded gain windows across
  // the visible range) is painted directly inside drawMainChart() itself, on the same
  // canvas — a separ)ate layered canvas can't show through mainChart's own opaque
  // background fill, so this is done as an in-canvas background layer instead.
  const nowPos = getPos(centerDate);
  if (nowPos && nowPos.Jupiter) {
    const transitNow = { sn: nowPos.Jupiter.sn, deg: parseFloat(nowPos.Jupiter.deg), retro: !!nowPos.Jupiter.retro };
    const evalNow = window.GURU_TRIKONA_DHANAGAM.evaluateMoment(sets, transitNow);
    statusEl.innerHTML = `<div style="font-size:9px;font-weight:bold;color:var(--gold,#FFD700);margin-bottom:2px;">📍 Current Status (${centerDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}) — Jupiter in ${SIGNS[transitNow.sn]}</div>` + window.GURU_TRIKONA_DHANAGAM.renderMomentBadge(evalNow);
  }
}
document.getElementById('chkMoneyGainTrail')?.addEventListener('change', () => {
  renderMoneyGainTrail();
  drawMainChart();
  redrawPartnerOverlay();
});
document.getElementById('chkAscOrbThick')?.addEventListener('change', () => drawMainChart());
document.getElementById('chkAscOrbLabel')?.addEventListener('change', () => drawMainChart());

// Floating panel: drag by header, close button unchecks the source checkbox too
// Generic draggable floating-panel helper. prefix -> expects #{prefix}Float,
// #{prefix}FloatHeader, #{prefix}FloatClose in the DOM. onClose (optional)
// runs extra cleanup (e.g. unchecking a source checkbox) after hiding.
function initFloatingPanelDrag(prefix, onClose) {
  const floatEl = document.getElementById(prefix + 'Float');
  const header = document.getElementById(prefix + 'FloatHeader');
  const closeBtn = document.getElementById(prefix + 'FloatClose');
  if (!floatEl || !header) return;
  let dragging = false, offX = 0, offY = 0;
  header.addEventListener('mousedown', e => {
    dragging = true;
    const rect = floatEl.getBoundingClientRect();
    offX = e.clientX - rect.left;
    offY = e.clientY - rect.top;
    floatEl.style.left = rect.left + 'px';
    floatEl.style.top = rect.top + 'px';
    floatEl.style.right = 'auto';
    header.style.cursor = 'grabbing';
    e.preventDefault();
  });
  document.addEventListener('mousemove', e => {
    if (!dragging) return;
    const maxX = window.innerWidth - floatEl.offsetWidth - 4;
    const maxY = window.innerHeight - 40;
    floatEl.style.left = Math.max(4, Math.min(maxX, e.clientX - offX)) + 'px';
    floatEl.style.top = Math.max(4, Math.min(maxY, e.clientY - offY)) + 'px';
  });
  document.addEventListener('mouseup', () => { dragging = false; header.style.cursor = 'grab'; });
  closeBtn?.addEventListener('click', () => {
    floatEl.style.display = 'none';
    if (typeof onClose === 'function') onClose();
  });
}
initFloatingPanelDrag('moneyGain', () => {
  const chk = document.getElementById('chkMoneyGainTrail');
  if (chk && chk.checked) { chk.checked = false; drawMainChart(); }
});
initFloatingPanelDrag('dashaTransit', () => {
  document.getElementById('btnDashaTransitFX')?.classList.remove('active');
});
initFloatingPanelDrag('sahdharm', () => {
  document.getElementById('btnSahdharmFX')?.classList.remove('active');
});
function updateAlerts() {
  const pos = getPos(TODAY);
  if (!pos || !pos.Saturn) { document.getElementById('alertsDiv').innerHTML = ''; return; }
  const satSn = pos.Saturn.sn;
  const sati = sadeSati(satSn), dh = !sati && dhaiyya(satSn);
  const jupReturn = pos.Jupiter.sn === (BIRTH_PLANETS?.Jupiter?.sn ?? -1);
  const v = getVimsh(TODAY), y = getYogini(TODAY);
  let html = '';

  if (typeof show64Navamsha !== 'undefined' && show64Navamsha && typeof BIRTH_ASC !== 'undefined') {
    const l64 = (BIRTH_ASC.sid + 210) % 360;
    const m64 = BIRTH_PLANETS?.Moon ? (BIRTH_PLANETS.Moon.sid + 210) % 360 : null;
    const mals = ['Saturn', 'Mars', 'Sun', 'Rahu'];
    mals.forEach(p => {
      if (!pos[p]) return;
      const tLon = pos[p].sid;
      const chkD = (lon1, lon2) => { let d = Math.abs(lon1 - lon2); return d > 180 ? 360 - d : d; };
      if (typeof SIGNS !== 'undefined') {
        if (chkD(tLon, l64) < 3.33) html += `<div class="alert" style="border-color:var(--rose); background:rgba(255,68,119,0.1);"><div class="alt">⚠ 64TH NAVAMSHA TRANSIT</div>${p} is crossing your Ascendant's 64th Navamsha (${SIGNS[Math.floor(l64 / 30)]} ${Math.floor(l64 % 30)}°). High vulnerability.</div>`;
        if (m64 !== null && chkD(tLon, m64) < 3.33) html += `<div class="alert" style="border-color:var(--rose); background:rgba(255,68,119,0.1);"><div class="alt">⚠ 64TH NAVAMSHA TRANSIT</div>${p} is crossing your Moon's 64th Navamsha (${SIGNS[Math.floor(m64 / 30)]} ${Math.floor(m64 % 30)}°). Emotional strain.</div>`;
      }
    });
  }

  if (sati) html += `<div class="alert al-sati"><div class="alt">⚠ SADE SATI</div>Saturn in ${pos.Saturn.sign} H${pos.Saturn.house}. Moon sign ±1 active. Karmic transformation period.</div>`;
  if (dh) html += `<div class="alert al-dhaiyya"><div class="alt">⚡ DHAIYA</div>Saturn in ${pos.Saturn.sign}. 2.5yr pressure cycle. Discipline rewarded.</div>`;
  if (jupReturn) html += `<div class="alert al-jup"><div class="alt">🌟 JUPITER RETURN</div>New 12-year wisdom cycle begins. Major expansion.</div>`;
  html += `<div class="alert al-dasha"><div class="alt">VIMSH: ${v.lord}</div>${getDashDesc(v.lord)}</div>`;
  html += `<div class="alert al-yogini"><div class="alt">YOGINI: ${y.lord} (${y.planet})</div></div>`;
  document.getElementById('alertsDiv').innerHTML = html;
}

function getDashDesc(l) { const d = { Sun: 'Authority, govt, father.', Moon: 'Emotions, public, mother.', Mars: 'Action, property, siblings.', Mercury: 'Communication, business.', Jupiter: 'Wisdom, dharma, expansion.', Venus: 'Love, luxury, arts.', Saturn: 'Discipline, karma, delays.', Rahu: 'Ambition, foreign, unconventional.', Ketu: 'Spirituality, detachment.' }; return d[l] || ''; }

function updateDashaList() {
  const el = document.getElementById('dashaList'), ref = TODAY;
  const curV = getVimsh(ref);
  el.innerHTML = '';

  VIMSH.filter(d => d.end > new Date(2015, 0, 1) && d.start < new Date(2065, 0, 1)).forEach(md => {
    const isMD = md === curV;
    const mdCol = VCOL[md.lord] || '#9B6FFF';

    const item = document.createElement('div');
    item.className = 'ditem' + (isMD ? ' cur' : '');
    item.style.cssText = `border-left:2px solid ${mdCol}${isMD ? '' : '44'};padding-left:6px;flex-direction:column;align-items:flex-start;gap:1px;`;
    item.innerHTML = `
      <div style="display:flex;width:100%;justify-content:space-between;align-items:center;">
        <span style="font-weight:700;color:${mdCol};font-size:11px;">${isMD ? '▶ ' : ''}${md.lord}</span>
        <span style="font-family:'Courier New',monospace;font-size:8px;color:var(--muted);">${_fmtShort(md.start)} → ${_fmtShort(md.end)}</span>
      </div>`;

    // If current MD, show its Antardashas
    if (isMD && md.subs) {
      const adWrap = document.createElement('div');
      adWrap.style.cssText = 'padding-left:8px;width:100%;border-left:1px solid rgba(80,80,140,.3);margin:2px 0;';
      const curAD = md.subs.find(s => ref >= s.start && ref < s.end);
      md.subs.forEach(ad => {
        const isAD = ad === curAD;
        const adCol = VCOL[ad.lord] || '#888';
        const adRow = document.createElement('div');
        adRow.style.cssText = `display:flex;justify-content:space-between;align-items:center;padding:1px 2px;border-radius:2px;${isAD ? `background:${adCol}15;font-weight:700;` : ''}`
        adRow.innerHTML = `
          <span style="font-size:9.5px;color:${adCol};">${isAD ? '▸ ' : ''}${ad.lord}</span>
          <span style="font-family:'Courier New',monospace;font-size:7.5px;color:var(--muted);">${_fmtShort(ad.start)} → ${_fmtShort(ad.end)}</span>`;
        adWrap.appendChild(adRow);
      });
      item.appendChild(adWrap);
    }

    el.appendChild(item);
  });
}

function updateYoginiList() {
  const el = document.getElementById('yoginiList'), ref = TODAY;
  const curY = getYogini(ref);
  el.innerHTML = '';

  YOGINI.filter(d => d.end > new Date(2015, 0, 1) && d.start < new Date(2060, 0, 1)).forEach(y => {
    const isY = y === curY;
    const yCol = YCOL[y.lord] || '#2AFFCC';
    const ySubs = buildYoginiSubs(y.start, y.end, y.lord);
    const curYS = isY ? ySubs.find(s => ref >= s.start && ref < s.end) : null;

    const item = document.createElement('div');
    item.className = 'ditem' + (isY ? ' cur' : '');
    item.style.cssText = `border-left:2px solid ${yCol}${isY ? '' : '44'};padding-left:6px;flex-direction:column;align-items:flex-start;gap:1px;`;
    item.innerHTML = `
      <div style="display:flex;width:100%;justify-content:space-between;align-items:center;">
        <span style="font-weight:700;color:${yCol};font-size:11px;">${isY ? '▶ ' : ''}${y.lord} <span style="font-weight:400;font-size:9px;color:var(--muted);">(${y.planet})</span></span>
        <span style="font-family:'Courier New',monospace;font-size:8px;color:var(--muted);">${_fmtShort(y.start)} → ${_fmtShort(y.end)}</span>
      </div>`;

    if (isY) {
      const ysWrap = document.createElement('div');
      ysWrap.style.cssText = 'padding-left:8px;width:100%;border-left:1px solid rgba(42,255,204,.2);margin:2px 0;';
      ySubs.forEach(ys => {
        const isYS = ys === curYS;
        const ysCol = YCOL[ys.lord] || '#2AFFCC';
        const ysRow = document.createElement('div');
        ysRow.style.cssText = `display:flex;justify-content:space-between;align-items:center;padding:1px 2px;border-radius:2px;${isYS ? `background:${ysCol}12;font-weight:700;` : ''}`;
        ysRow.innerHTML = `
          <span style="font-size:9.5px;color:${ysCol};">${isYS ? '▸ ' : ''}${ys.lord} <span style="font-size:8px;color:var(--muted);">(${ys.planet})</span></span>
          <span style="font-family:'Courier New',monospace;font-size:7.5px;color:var(--muted);">${_fmtShort(ys.start)} → ${_fmtShort(ys.end)}</span>`;
        ysWrap.appendChild(ysRow);
      });
      item.appendChild(ysWrap);
    }
    el.appendChild(item);
  });
}

//═══════════════════════════════════════════════════════════
//  CONJUNCTION PANEL
// ═══════════════════════════════════════════════════════════
let conjunctionByNakshatra = false;
function openConjPanel(byNak = false) {
  conjunctionByNakshatra = byNak;
  const sd = new Date(centerDate.getTime() - winDays / 2 * 864e5);
  const ed = new Date(centerDate.getTime() + winDays / 2 * 864e5);
  const conjs = findConjs(sd, ed, byNak); conjs.sort((a, b) => b.sc.score - a.sc.score);
  const el = document.getElementById('conjList'); el.innerHTML = '';

  if (!conjs.length) {
    el.innerHTML = '<div style="padding:20px;text-align:center;font-family:Courier New,monospace;font-size:10px;color:var(--muted)">No conjunctions in current range.<br>Try wider time range.</div>';
  } else {
    const pos_c = conjs.filter(c => c.sc.score >= 5).length;
    el.innerHTML = `<div style="padding:8px 12px;font-family:Courier New,monospace;font-size:10px;display:flex;gap:10px;flex-wrap:wrap;background:rgba(8,8,22,.8);border-bottom:1px solid var(--border);">
      <span style="color:var(--muted)">TOTAL: <strong style="color:var(--text)">${conjs.length}</strong></span>
      <span style="color:#00FF88">▲ ${pos_c} positive</span>
      <span style="color:#FF3344">▼ ${conjs.length - pos_c} challenging</span>
      <button onclick="resortConj('score',this)" class="btn active" style="font-size:8px;padding:1px 6px;margin-left:auto">Score</button>
      <button onclick="resortConj('date',this)" class="btn" style="font-size:8px;padding:1px 6px">Date</button>
      <button onclick="resortConj('house',this)" class="btn" style="font-size:8px;padding:1px 6px">House</button>
    </div>`;
    window._CJ = conjs;
    renderConjCards(conjs, el);
  }
  document.getElementById('conjPanel').classList.add('open'); conjOpen = true;
}

window.resortConj = function (by, btn) {
  document.querySelectorAll('#conjPanel .btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const arr = [...window._CJ || []];
  if (by === 'score') arr.sort((a, b) => b.sc.score - a.sc.score);
  else if (by === 'date') arr.sort((a, b) => a.date - b.date);
  else arr.sort((a, b) => a.house - b.house);
  const el = document.getElementById('conjList');
  el.querySelectorAll('.conj-item').forEach(e => e.remove());
  renderConjCards(arr, el);
};

const NAK_CONJ_EFFECTS = {
  "Jupiter_Saturn": {
    "Ashwini": "Initiation of new global cycles, rapid technological or medical breakthroughs, new economic structures.",
    "Bharani": "Periods of restraint, significant structural transformations requiring struggle before stability.",
    "Krittika": "Sharp, intense changes in leadership; purifying old structures through fire and strict discipline.",
    "Rohini": "Focus on material stability, agricultural development, and massive shifts in global wealth distribution.",
    "Mrigashira": "Searching for new societal foundations. Restructuring travel, commerce, and communication protocols.",
    "Ardra": "Tumultuous structural breakdowns preceding rebirth. A storm of societal or technological upheaval.",
    "Punarvasu": "Healing and restructuring after crises. Return to traditional moral or spiritual philosophies.",
    "Pushya": "Highly stabilizing epoch. Focus on nourishment, profound societal duty, law, and orthodox structures.",
    "Ashlesha": "Hidden structural machinations. Uncovering deep societal secrets or reforming toxic foundational systems.",
    "Magha": "Rise of powerful hierarchical structures. Major shifts in political power and traditional authority.",
    "Purva Phalguni": "Restructuring of the entertainment, luxury, and social domains. Contracts and social alliances shift.",
    "Uttara Phalguni": "Establishing long-lasting agreements. Solidification of societal roles and patronage systems.",
    "Hasta": "Focus on practical skills, trade, and meticulous restructuring of labor and commerce systems.",
    "Chitra": "Architectural and structural brilliance. Focus on creating lasting, beautiful societal frameworks.",
    "Swati": "Balancing massive economic or trade agreements. Independent philosophical or diplomatic shifts.",
    "Vishakha": "Intense political ambitions and ideological struggles culminating in structured dominance.",
    "Anuradha": "Collaborative societal restructuring. Focus on friendship, alliances, and disciplined devotion.",
    "Jyeshtha": "Clashes of authority. Restructuring elite systems or facing the culmination of older power structures.",
    "Mula": "Uprooting old foundations. Profound, sometimes destructive, re-evaluation of core societal truths.",
    "Purva Ashadha": "Invincible structural development. Sweeping victories in law, infrastructure, or belief systems.",
    "Uttara Ashadha": "Unprecedented consolidation of power. Building enduring global or spiritual authorities.",
    "Shravana": "Era defined by communication, listening to public voices, and restructuring knowledge transmission.",
    "Dhanishta": "Tremendous focus on wealth structuring, music, and rhythmic cycles of society.",
    "Shatabhisha": "Technological, medical, or ideological revolutions that restructure society from a hidden or abstract level.",
    "Purva Bhadrapada": "Intense spiritual or philosophical shifts. Evolving through necessary penance or societal sacrifice.",
    "Uttara Bhadrapada": "Deep structural wisdom. A stabilizing, peaceful epoch focused on foundational growth.",
    "Revati": "Culmination of massive long-term cycles. Focus on spiritual resolution, borders, and universal wealth."
  }
};
function getNakshatraConjEffect(p1, p2, nak) {
  const k1 = `${p1}_${p2}`, k2 = `${p2}_${p1}`;
  if (NAK_CONJ_EFFECTS[k1] && NAK_CONJ_EFFECTS[k1][nak]) return NAK_CONJ_EFFECTS[k1][nak];
  if (NAK_CONJ_EFFECTS[k2] && NAK_CONJ_EFFECTS[k2][nak]) return NAK_CONJ_EFFECTS[k2][nak];
  return null;
}

function renderConjCards(conjs, el) {
  conjs.forEach(c => {
    const sc = c.sc, c1 = PCFG[c.p1]?.color || '#fff', c2 = PCFG[c.p2]?.color || '#fff';
    const v = getVimsh(c.date), y = getYogini(c.date);
    const pos = getPos(c.date);
    const n1 = pos[c.p1]?.nak || '', n2 = pos[c.p2]?.nak || '';
    const pct = Math.round(sc.score * 10);
    const barC = sc.score >= 8 ? '#00FF88' : sc.score >= 6 ? '#66FFAA' : sc.score >= 4.5 ? '#FFD700' : sc.score >= 3 ? '#FF9933' : '#FF3344';
    const relC = sc.relLabel === 'Friends' ? '#00DD77' : sc.relLabel === 'Enemies' ? '#FF4444' : '#AAAAAA';
    const item = document.createElement('div'); item.className = 'conj-item'; item.style.borderLeftColor = sc.color;
    item.innerHTML = `
      <div class="conj-planets">
        <span class="ctag" style="color:${c1};border-color:${c1}44;background:${c1}11">${PCFG[c.p1].sym} ${c.p1} (${n1})</span>
        <span class="cop" style="color:${sc.color};font-weight:bold">⊕</span>
        <span class="ctag" style="color:${c2};border-color:${c2}44;background:${c2}11">${PCFG[c.p2].sym} ${c.p2} (${n2})</span>
        <span class="chouse">${c.nk ? '⭐ ' + c.nk : 'H' + c.house + '·' + c.sign.substring(0, 3)}</span>
      </div>
      <div class="score-badge" style="color:${sc.color};border-color:${sc.color}44;background:${sc.color}11">● ${sc.grade} ${sc.score}/10</div>
      <div class="sbar-wrap">
        <div class="sbar-bg"><div class="sbar-fill" style="width:${pct}%;background:${barC}"></div></div>
        <span style="font-family:Courier New,monospace;font-size:9px;color:${relC}">${sc.relLabel}</span>
        <span style="font-family:Courier New,monospace;font-size:9px;color:var(--muted)">${sc.houseName}</span>
      </div>
      <div class="sfactors">${sc.factors.map(f => '<span class="sfchip" style="color:' + f.color + ';border-color:' + f.color + '44;background:' + f.color + '0D">' + f.label + ' <strong>' + f.val + '</strong></span>').join('')}</div>
      <div class="cdate">${fmtD(c.date)} · ${c.date.getHours().toString().padStart(2, '0')}:${c.date.getMinutes().toString().padStart(2, '0')} · Vimsh:<span style="color:${VCOL[v.lord]}"> ${v.lord}</span> · Yog:<span style="color:${YCOL[y.lord]}"> ${y.lord}</span></div>
      <div class="cfx"><strong style="color:var(--gold2)">${HMEAN[c.house]}</strong> — ${HOUSE_NATURE[c.house]?.lbl} house — ${sc.grade} planetary energy.<br><span style="color:rgba(170,170,210,.8);font-size:10px">${sc.relLabel} pair in ${sc.houseName}: ${sc.factors.map(f => f.label).join(', ')}.</span></div>`;

    if (c.nk) {
      const fx = getNakshatraConjEffect(c.p1, c.p2, c.nk);
      if (fx) {
        item.innerHTML += `<div style="margin-top:6px;padding:6px;background:rgba(58,240,255,0.05);border-left:2px solid var(--cyan);font-size:10px;color:var(--cyan);"><strong>⭐ Major ${c.nk} Event:</strong><br><span style="color:var(--text);font-style:italic;">${fx}</span></div>`;
      }
    }

    el.appendChild(item);
  });
}

// ═══════════════════════════════════════════════════════════
//  BIRTH FORM
// ═══════════════════════════════════════════════════════════
document.getElementById('btnBirthForm').addEventListener('click', () => document.getElementById('birthModal').classList.add('open'));
document.getElementById('cancelBirth').addEventListener('click', () => document.getElementById('birthModal').classList.remove('open'));

document.getElementById('calcBirth').addEventListener('click', () => {
  const name = document.getElementById('fName').value || 'Native';
  const dateStr = document.getElementById('fDate').value;
  const timeStr = document.getElementById('fTime').value || '12:00';
  const gender = document.getElementById('fGender')?.value || 'male';
  const city = document.getElementById('fCity').value || '';
  const lat = parseFloat(document.getElementById('fLat').value) || 0;
  const lon = parseFloat(document.getElementById('fLon').value) || 0;
  const utcOff = parseFloat(document.getElementById('fUtc').value) || 0;
  const ayan = document.getElementById('fAyan').value || 'lahiri';
  const ephem = document.getElementById('fEphem').value || 'swiss';
  const hSys = document.getElementById('fHouse').value || 'whole';
  const style = document.getElementById('fStyle').value || 'north';

  if (!dateStr) { alert('Please enter birth date'); return; }
  const [y, mo, d] = dateStr.split('-').map(Number);
  const [hh, mm] = (timeStr + ':00').split(':').map(Number);
  window.BIRTH = { name, date: new Date(y, mo - 1, d, hh, mm, 0), lat, lon, utcOff, city, gender, ayan, ephem, houseSystem: hSys, chartStyle: style, useComputed: true };

  clearCache(); recalcBirth();

  // Show result
  const ascInfo = BIRTH_ASC;
  const moonInfo = BIRTH_PLANETS?.Moon;
  const res = document.getElementById('calcResult');
  res.style.display = 'block';
  res.innerHTML = `\u2713 Calculated: Lagna = ${ascInfo?.sign || '?'} ${fmtDeg(parseFloat(ascInfo?.deg || 0))} | Moon = ${moonInfo?.sign || '?'} ${fmtDeg(parseFloat(moonInfo?.deg || 0))} | Ayanamsa: ${ayan} (${getAyanamsa(BIRTH_JD, ayan).toFixed(4)}\u00B0) | JD: ${BIRTH_JD.toFixed(4)}`;

  document.getElementById('appSub').textContent = `${name} · ${city} · ${dateStr} ${timeStr} · UTC${utcOff >= 0 ? '+' : ''}${utcOff}h · ${ayan}`;
  updateDchartTitle(); renderAll();
  setTimeout(() => document.getElementById('birthModal').classList.remove('open'), 1200);
});

// ═══════════════════════════════════════════════════════════
//  PLACE LOOKUP → LAT/LON (OpenStreetMap Nominatim)
//  Show several matches so ambiguous place names are not silently misapplied.
// ═══════════════════════════════════════════════════════════
const placeLookupBox = document.getElementById('birthPlaceLookupResults');
document.getElementById('btnGeocodeCity')?.addEventListener('click', async () => {
  const btn = document.getElementById('btnGeocodeCity');
  const cityVal = (document.getElementById('fCity')?.value || '').trim();
  const res = document.getElementById('calcResult');
  if (!cityVal) {
    if (res) { res.style.display = 'block'; res.style.color = 'var(--rose)'; res.textContent = 'Enter a birthplace or location first.'; }
    return;
  }
  const origLabel = btn.textContent;
  btn.textContent = 'Locating…'; btn.disabled = true;
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&q=${encodeURIComponent(cityVal)}`;
    const resp = await fetch(url, { headers: { 'Accept': 'application/json' } });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const data = await resp.json();
    if (!data.length) throw new Error('No matching place found. Try adding the region or country.');
    if (placeLookupBox) {
      placeLookupBox.innerHTML = '<div style="padding:6px 8px;color:var(--muted);font-size:11px;">Choose the correct matching place:</div>';
      data.forEach((item) => {
        const option = document.createElement('button');
        option.type = 'button';
        option.className = 'btn';
        option.style.cssText = 'display:block;width:100%;text-align:left;margin:0;border-radius:0;padding:7px 9px;font-size:11px;white-space:normal;';
        option.textContent = item.display_name;
        option.addEventListener('click', () => {
          const lat = Number(item.lat), lon = Number(item.lon);
          if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
          document.getElementById('fLat').value = lat.toFixed(6);
          document.getElementById('fLon').value = lon.toFixed(6);
          if (res) {
            res.style.display = 'block'; res.style.color = 'var(--cyan)';
            res.textContent = `Coordinates selected: ${item.display_name} · ${lat.toFixed(6)}, ${lon.toFixed(6)}. Verify historical UTC offset for the birth date.`;
          }
          placeLookupBox.style.display = 'none';
          if (typeof updateBirthPreview === 'function') updateBirthPreview();
        });
        placeLookupBox.appendChild(option);
      });
      placeLookupBox.style.display = 'block';
    }
    if (res) { res.style.display = 'block'; res.style.color = 'var(--cyan)'; res.textContent = `${data.length} place match(es) found. Select the correct birthplace below.`; }
  } catch (err) {
    console.error('Place lookup failed:', err);
    if (res) { res.style.display = 'block'; res.style.color = 'var(--rose)'; res.textContent = 'Could not find that place: ' + err.message; }
  } finally {
    btn.textContent = origLabel; btn.disabled = false;
  }
});

// Optional device GPS: this is the device's current position, not necessarily
// the person's historical birthplace. It is kept separate from place search.
document.getElementById('btnUseDeviceLocation')?.addEventListener('click', () => {
  const btn = document.getElementById('btnUseDeviceLocation');
  const res = document.getElementById('calcResult');
  if (!navigator.geolocation) {
    if (res) { res.style.display = 'block'; res.style.color = 'var(--rose)'; res.textContent = 'This browser does not support device location. Use the birthplace search instead.'; }
    return;
  }
  btn.disabled = true; btn.textContent = 'Getting GPS…';
  navigator.geolocation.getCurrentPosition((pos) => {
    const lat = pos.coords.latitude, lon = pos.coords.longitude;
    document.getElementById('fLat').value = lat.toFixed(6);
    document.getElementById('fLon').value = lon.toFixed(6);
    if (res) { res.style.display = 'block'; res.style.color = 'var(--gold)'; res.textContent = `Device location: ${lat.toFixed(6)}, ${lon.toFixed(6)}. This is your current device position, not automatically the historical birthplace.`; }
    btn.disabled = false; btn.textContent = '◎ Use device GPS';
    if (typeof updateBirthPreview === 'function') updateBirthPreview();
  }, (err) => {
    if (res) { res.style.display = 'block'; res.style.color = 'var(--rose)'; res.textContent = 'Device location unavailable: ' + err.message; }
    btn.disabled = false; btn.textContent = '◎ Use device GPS';
  }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
});

// ═══════════════════════════════════════════════════════════
//  LIVE D1/D9 PREVIEW  (verify birth data before saving/applying —
//  used while scrolling through the celebrity list and when
//  hovering/loading a saved profile, without touching the live BIRTH chart)
// ═══════════════════════════════════════════════════════════
function computePreviewChart(dateStr, timeStr, lat, lon, utcOff, ayan, ephem) {
  const [y, mo, d] = dateStr.split('-').map(Number);
  const [hh, mm] = (timeStr || '12:00').split(':').map(Number);
  const utH = hh - utcOff + (mm || 0) / 60;
  const pjd = jd(y, mo, d, utH);
  return {
    jd: pjd,
    d1Asc: computeAsc(pjd, lat, lon, utcOff, ayan, 1),
    d1Planets: computeAll(pjd, ayan, 1, ephem),
    d9Asc: computeAsc(pjd, lat, lon, utcOff, ayan, 9),
    d9Planets: computeAll(pjd, ayan, 9, ephem)
  };
}

function renderPreviewChart(chart) {
  if (!chart) return;
  if (document.getElementById('previewD1Canvas')) drawDChart('previewD1Canvas', { planets: chart.d1Planets, asc: chart.d1Asc });
  if (document.getElementById('previewD9Canvas')) drawDChart('previewD9Canvas', { planets: chart.d9Planets, asc: chart.d9Asc });

  const detailsEl = document.getElementById('previewDetails');
  if (!detailsEl) return;
  const moon = chart.d1Planets?.Moon, sun = chart.d1Planets?.Sun;
  const moonNak = moon ? getNakshatra(moon.sid) : null;
  const row = (label, val, color) => `<div style="display:flex;justify-content:space-between;gap:8px;"><span style="color:var(--muted);">${label}</span><b style="color:${color};text-align:right;">${val}</b></div>`;
  detailsEl.innerHTML =
    row('Lagna (D1)', `${chart.d1Asc.sign} ${chart.d1Asc.deg}°`, 'var(--gold)') +
    row('Moon', `${moon?.sign || '—'} ${moon?.deg || ''}°`, 'var(--cyan)') +
    (moonNak ? row('Nakshatra', `${moonNak.name} · Pada ${moonNak.pada}`, 'var(--cyan)') : '') +
    row('Sun', `${sun?.sign || '—'} ${sun?.deg || ''}°`, 'var(--gold2)') +
    row('Navamsa Lagna (D9)', `${chart.d9Asc.sign} ${chart.d9Asc.deg}°`, 'var(--violet)');
}

// Reads the current form fields and re-renders the mini preview charts.
function updateBirthPreview() {
  try {
    const dateStr = document.getElementById('fDate')?.value;
    const timeStr = document.getElementById('fTime')?.value || '12:00';
    const lat = parseFloat(document.getElementById('fLat')?.value);
    const lon = parseFloat(document.getElementById('fLon')?.value);
    const utcOff = parseFloat(document.getElementById('fUtc')?.value);
    const ayan = document.getElementById('fAyan')?.value || 'lahiri';
    if (!dateStr || isNaN(lat) || isNaN(lon) || isNaN(utcOff)) return;
    const ephem = document.getElementById('fEphem')?.value || 'swiss';
    const status = document.getElementById('previewEphemStatus');
    if (status) status.textContent = ephem !== 'swiss' ? 'Preview: approximate ephemeris' : window.sweLoaded ? 'Preview: Swiss Ephemeris loaded' : 'Preview: approximate fallback — Swiss Ephemeris not loaded';
    const chart = computePreviewChart(dateStr, timeStr, lat, lon, utcOff, ayan, ephem);
    renderPreviewChart(chart);
  } catch (e) { console.error('Live preview update failed:', e); }
}
window.updateBirthPreview = updateBirthPreview;

// Preview a saved profile on hover, without overwriting the form (mouse leaves → reverts to current form state)
function previewSavedProfile(idx) {
  const profiles = getSavedProfiles();
  const p = profiles[idx]; if (!p) return;
  try {
    const ephem = p.ephem || 'swiss';
    const status = document.getElementById('previewEphemStatus');
    if (status) status.textContent = ephem !== 'swiss' ? 'Profile preview: approximate ephemeris' : window.sweLoaded ? 'Profile preview: Swiss Ephemeris loaded' : 'Profile preview: approximate fallback — Swiss Ephemeris not loaded';
    const chart = computePreviewChart(p.date.split('T')[0], p.time || '12:00', parseFloat(p.lat) || 0, parseFloat(p.lon) || 0, parseFloat(p.utcOff) || 0, p.ayan || 'lahiri', ephem);
    renderPreviewChart(chart);
  } catch (e) { console.error('Saved-profile preview failed:', e); }
}
window.previewSavedProfile = previewSavedProfile;

// Live-refresh the preview as the user edits birth fields by hand
['fDate', 'fTime', 'fLat', 'fLon', 'fUtc', 'fAyan', 'fEphem'].forEach(id => {
  document.getElementById(id)?.addEventListener('input', () => updateBirthPreview());
  document.getElementById(id)?.addEventListener('change', () => updateBirthPreview());
});

// ═══════════════════════════════════════════════════════════
//  TOOLTIP
// ═══════════════════════════════════════════════════════════
const mainCV = document.getElementById('mainChart');
mainCV.addEventListener('mousemove', e => {
  const rect = mainCV.getBoundingClientRect();
  const x = e.clientX - rect.left, w = rect.width, CW = w - PAD.left - PAD.right;
  if (x < PAD.left || x > PAD.left + CW) { document.getElementById('tooltip').style.display = 'none'; return; }
  const frac = (x - PAD.left) / CW;
  const sd = new Date(centerDate.getTime() - winDays / 2 * 864e5);
  const ed = new Date(centerDate.getTime() + winDays / 2 * 864e5);
  const hDate = new Date(sd.getTime() + frac * (ed - sd));
  const pos = getPos(hDate);
  const v = getVimsh(hDate), y = getYogini(hDate);
  const conjNearby = [];
  if (showConj) {
    for (const p1 of Object.keys(PCFG)) for (const p2 of Object.keys(PCFG)) {
      if (p1 >= p2 || !activePlanets.has(p1) || !activePlanets.has(p2)) continue;
      if (pos[p1].house === pos[p2].house) {
        const sc = scoreConj(p1, p2, pos[p1].house);
        const c = sc.score >= 8 ? '#00FF88' : sc.score >= 6 ? '#66FFAA' : sc.score >= 4.5 ? '#FFD700' : sc.score >= 3 ? '#FF9933' : '#FF3344';
        conjNearby.push(`<span style="color:${c}">${p1}⊕${p2} H${pos[p1].house} [${sc.score}]</span>`);
      }
    }
  }
  let html = `<div class="tt-d">${fmtFull(hDate)}</div>
    <div class="tt-dasha">⊙ Vimsh: ${v.lord} · ends ${fmtD(v.end)}</div>
    <div class="tt-yogini">☽ ${y.lord}(${y.planet}) · ends ${fmtD(y.end)}</div>`;
  for (const [p, cfg] of Object.entries(PCFG)) {
    if (!activePlanets.has(p)) continue;
    const pp = pos[p];
    const retM = pp.retro && showRetro ? '<span style="color:#FF9933"> R</span>' : '';
    const digM = dignityBadgeHTML(getPlanetDignity(p, pp.sid, pos.Sun.sid));
    html += `<div class="tt-r"><span style="color:${cfg.color}">${cfg.sym}${p}${retM}${digM}</span><span style="color:#666">${pp.sign.substring(0, 3)}</span><span style="color:var(--cyan)">H${pp.house}</span><span style="color:var(--muted)">${pp.deg}°</span></div>`;
  }
  if (conjNearby.length) html += `<div class="tt-conj">⊕ ${conjNearby.slice(0, 4).join('<br>')}</div>`;
  const tt = document.getElementById('tooltip');
  tt.innerHTML = html; tt.style.display = 'block';
  tt.style.left = (e.clientX + 14) + 'px'; tt.style.top = (e.clientY - 10) + 'px';
});
mainCV.addEventListener('mouseleave', () => document.getElementById('tooltip').style.display = 'none');
mainCV.addEventListener('click', () => { if (showConj) openConjPanel(); });

// ═══════════════════════════════════════════════════════════
//  CONTROLS SETUP
// ═══════════════════════════════════════════════════════════
// Time buttons
const TIME_OPTIONS = [{ d: 3, l: '3D' }, { d: 7, l: '1W' }, { d: 30, l: '1M' }, { d: 90, l: '3M' }, { d: 180, l: '6M' }, { d: 365, l: '1Y' }, { d: 730, l: '2Y' }, { d: 1095, l: '3Y' }, { d: 1825, l: '5Y' }, { d: 3650, l: '10Y' }, { d: 10950, l: '30Y' }, { d: 21185, l: 'ALL' }];
const tbEl = document.getElementById('timeBtns');
TIME_OPTIONS.forEach(opt => {
  const btn = document.createElement('button'); btn.className = 'btn' + (opt.d === 365 ? ' active' : ''); btn.textContent = opt.l; btn.dataset.d = opt.d;
  btn.addEventListener('click', () => { winDays = opt.d; tbEl.querySelectorAll('.btn').forEach(b => b.classList.remove('active')); btn.classList.add('active'); renderAll(); });
  tbEl.appendChild(btn);
});

// D-chart buttons
const dcEl = document.getElementById('dchartBtns');
DCHART_TYPES.forEach(dt => {
  const btn = document.createElement('button'); btn.className = 'btn' + (dt.d === 1 ? ' active' : '');
  btn.textContent = dt.name; btn.title = dt.full + ' — ' + dt.desc;
  btn.addEventListener('click', () => {
    CURRENT_DIV = dt.d; clearCache(); recalcBirth();
    dcEl.querySelectorAll('.btn').forEach(b => b.classList.remove('active')); btn.classList.add('active');
    updateDchartTitle(); renderAll();
  });
  dcEl.appendChild(btn);
});

function updateDchartTitle() {
  const dt = DCHART_TYPES.find(x => x.d === CURRENT_DIV) || DCHART_TYPES[0];
  document.getElementById('dchartTitle').textContent = dt.name + ' — ' + dt.full;
  document.getElementById('dchartSub').textContent = dt.desc + ' · ' + (BIRTH_ASC?.sign || '?') + ' Ascendant';
}

// Optional chart overlays
['chkShowAL','chkShowUL','chkShowAllArudhas','chkShowGrahaArudhas','chkShowUpagrahas'].forEach(id => document.getElementById(id)?.addEventListener('change', () => { drawDChart('dchartCanvas'); updatePlanetTable(); }));
document.getElementById('chkShowArgala')?.addEventListener('change', ev => {
  installArgalaChartInteraction();
  if (ev.target.checked) { const a=ARGALA_ACTIVE_ASC||BIRTH_ASC,p=ARGALA_ACTIVE_PLANETS||BIRTH_PLANETS; ARGALA_SELECTED_SIGN = a?.sn ?? 0; renderArgalaDetail(ARGALA_SELECTED_SIGN, p, a); }
  else { const panel=document.getElementById('argalaDetailPanel'); if(panel) panel.style.display='none'; }
  drawDChart('dchartCanvas');
});
installArgalaChartInteraction();

// Planet toggles
const ptEl = document.getElementById('planetToggles');
for (const [p, cfg] of Object.entries(PCFG)) {
  const btn = document.createElement('div');
  btn.style.cssText = `display:flex;align-items:center;gap:4px;padding:2px 8px;border-radius:2px;border:1px solid ${cfg.color}44;background:${cfg.color}11;cursor:pointer;font-size:11px;font-weight:600;color:${cfg.color};transition:all .2s;`;
  btn.innerHTML = `<span style="width:7px;height:7px;border-radius:50%;background:${cfg.color};display:inline-block;"></span>${cfg.sym} ${p}`;
  btn.dataset.p = p;
  btn.addEventListener('click', () => {
    if (activePlanets.has(p)) { activePlanets.delete(p); btn.style.opacity = '.2'; btn.style.filter = 'grayscale(1)'; }
    else { activePlanets.add(p); btn.style.opacity = '1'; btn.style.filter = ''; }
    renderAll();
  });
  ptEl.appendChild(btn);
}

// Nav
document.getElementById('prevBtn').addEventListener('click', () => { centerDate = new Date(centerDate.getTime() - winDays * .5 * 864e5); renderAll(); });
document.getElementById('nextBtn').addEventListener('click', () => { centerDate = new Date(centerDate.getTime() + winDays * .5 * 864e5); renderAll(); });
document.getElementById('todayBtn').addEventListener('click', () => { centerDate = new Date(TODAY); renderAll(); });
// Muhurta row follows the currently selected transit date.


// Feature buttons
const btnV = document.getElementById('btnVimsh'), btnY = document.getElementById('btnYogini');
const btnC = document.getElementById('btnConj'), btnO = document.getElementById('btnOverlay');
btnV.addEventListener('click', () => { showVimsh = !showVimsh; btnV.classList.toggle('active', showVimsh); document.getElementById('vimshRow').style.display = showVimsh ? 'flex' : 'none'; if (showVimsh) drawDashaBar('vimshBar', VIMSH, VCOL); });
btnY.addEventListener('click', () => { showYogini = !showYogini; btnY.classList.toggle('active', showYogini); document.getElementById('yoginiRow').style.display = showYogini ? 'flex' : 'none'; if (showYogini) drawDashaBar('yoginiBar', YOGINI, YCOL); });
const btnMuhurta = document.getElementById('btnMuhurta');
btnMuhurta?.addEventListener('click', () => {
  const row = document.getElementById('muhurtaTimingRow');
  const showing = row.style.display !== 'none';
  row.style.display = showing ? 'none' : 'flex';
  btnMuhurta.classList.toggle('active', !showing);
  btnMuhurta.setAttribute('aria-expanded', String(!showing));
  if (!showing) renderDailyMuhurtaTiming();
});

function renderDailyMuhurtaTiming() {
  const panel = document.getElementById('muhurtaTimingPanel');
  if (!panel) return;
  const engine = window.PANCHANG_ENGINE;
  const lat = Number(BIRTH && BIRTH.lat), lon = Number(BIRTH && BIRTH.lon);
  const rawOffset = BIRTH && (BIRTH.utcOff ?? BIRTH.utcOffsetHours);
  const offset = Number.isFinite(Number(rawOffset)) ? Number(rawOffset) : -centerDate.getTimezoneOffset() / 60;
  panel.replaceChildren();
  if (!engine || typeof engine.compute !== 'function' || !Number.isFinite(lat) || !Number.isFinite(lon)) {
    const msg = document.createElement('div'); msg.className = 'muhurta-timing-empty';
    msg.textContent = 'Muhurta timing unavailable: set valid birth/place latitude and longitude, then try again.';
    panel.append(msg); return;
  }
  let panchang;
  try { panchang = engine.compute(centerDate, lat, lon, offset); }
  catch (error) {
    console.warn('Daily Muhurta timing unavailable:', error);
    const msg = document.createElement('div'); msg.className = 'muhurta-timing-empty';
    msg.textContent = 'Could not calculate Muhurta timing for this date and location.';
    panel.append(msg); return;
  }
  if (!panchang || (!panchang.sunrise && !panchang.sunset)) {
    const msg = document.createElement('div'); msg.className = 'muhurta-timing-empty';
    msg.textContent = 'Sunrise/sunset could not be calculated for this location and date. Check the coordinates.';
    panel.append(msg); return;
  }
  const format = value => {
    if (!value) return '—';
    if (typeof engine.fmtTime === 'function') return engine.fmtTime(value, panchang.utcOffsetHours ?? offset);
    return new Date(value).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });
  };
  const good = [], bad = [];
  if (panchang.brahma) good.push({name:'Brahma Muhurta',window:panchang.brahma});
  if (panchang.abhijit && !panchang.abhijit.malefic) good.push({name:'Abhijit Muhurta',window:panchang.abhijit});
  if (panchang.abhijit && panchang.abhijit.malefic) bad.push({name:'Abhijit (Wednesday caution)',window:panchang.abhijit});
  (panchang.chogadiya || []).forEach(item => {
    const quality = String(item && item.quality || '').toLowerCase();
    const entry = {name:(item.name || 'Choghadiya') + (item.period === 'night' ? ' (night)' : ''),window:item};
    if (['good','auspicious','excellent','very good'].includes(quality)) good.push(entry);
    else if (['bad','inauspicious','poor','very bad'].includes(quality)) bad.push(entry);
  });
  if (panchang.inauspicious) {
    if (panchang.inauspicious.rahuKaal) bad.push({name:'Rahu Kaal',window:panchang.inauspicious.rahuKaal});
    if (panchang.inauspicious.yamaganda) bad.push({name:'Yamaganda',window:panchang.inauspicious.yamaganda});
    if (panchang.inauspicious.gulikaKaal) bad.push({name:'Gulika Kaal',window:panchang.inauspicious.gulikaKaal});
  }

  // A civil-day 00:00–24:00 axis in the active location's UTC offset.
  const localAnchor = new Date(centerDate.getTime() + offset * 3600000);
  const dayStart = Date.UTC(localAnchor.getUTCFullYear(), localAnchor.getUTCMonth(), localAnchor.getUTCDate()) - offset * 3600000;
  const dayEnd = dayStart + 86400000;
  const pct = d => Math.max(0, Math.min(100, ((new Date(d).getTime() - dayStart) / 86400000) * 100));
  // Live clock and Nakshatra are calculated for the active chart/place coordinates.
  const now = new Date();
  let currentPanchang = null;
  try { currentPanchang = engine.compute(now, lat, lon, offset); } catch (_) {}
  const currentStrip = document.createElement('div');
  currentStrip.className = 'muhurta-current-strip';
  const currentClock = document.createElement('strong');
  currentClock.textContent = 'CURRENT LOCAL TIME · ' + format(now);
  const currentNak = document.createElement('span');
  const nakInfo = currentPanchang && currentPanchang.nakshatra;
  const moonSid = currentPanchang && Number(currentPanchang.moonSid);
  const signNames = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
  const signLords = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
  const moonSignIndex = Number.isFinite(moonSid) ? Math.floor((((moonSid % 360) + 360) % 360) / 30) : -1;
  const rashiName = moonSignIndex >= 0 ? signNames[moonSignIndex] : 'Unavailable';
  const rashiLord = moonSignIndex >= 0 ? signLords[moonSignIndex] : 'Unavailable';
  currentNak.textContent = 'Current Nakshatra · ' + ((nakInfo && nakInfo.name) || 'Unavailable') +
    (nakInfo && nakInfo.pada ? ` · Pada ${nakInfo.pada}` : '') + ` · Rashi ${rashiName} · Rashi lord ${rashiLord}`;
  currentStrip.append(currentClock, currentNak);
  panel.append(currentStrip);

  // Active muhurta: report overlapping windows separately; an inauspicious period
  // takes precedence in the overall status, without hiding simultaneous Hora/Choghadiya.
  const activeBox = document.createElement('section'); activeBox.className = 'muhurta-active-now';
  const activeTitle = document.createElement('strong'); activeTitle.textContent = 'ACTIVE MUHURTA NOW'; activeBox.append(activeTitle);
  const activeItems = [];
  const isActive = w => w && w.start && w.end && now >= new Date(w.start) && now < new Date(w.end);
  const addActive = (name, w, quality) => { if (isActive(w)) activeItems.push({name, window:w, quality}); };
  (currentPanchang && currentPanchang.chogadiya || []).forEach(x => addActive(`${x.name || 'Choghadiya'} (${x.period || 'period'})`, x, String(x.quality || 'neutral').toLowerCase()));
  (currentPanchang && currentPanchang.hora || []).forEach(x => addActive(`Hora ${x.hora || ''} · ${x.lord || ''}`, x, 'neutral'));
  const badNow = currentPanchang && currentPanchang.inauspicious || {};
  addActive('Rahu Kaal', badNow.rahuKaal, 'bad'); addActive('Yamaganda', badNow.yamaganda, 'bad'); addActive('Gulika Kaal', badNow.gulikaKaal, 'bad');
  addActive('Abhijit Muhurta', currentPanchang && currentPanchang.abhijit, currentPanchang && currentPanchang.abhijit && currentPanchang.abhijit.malefic ? 'bad' : 'good');
  addActive('Brahma Muhurta', currentPanchang && currentPanchang.brahma, 'good');
  const badActive = activeItems.some(x => ['bad','inauspicious','poor','very bad'].includes(x.quality));
  const goodActive = activeItems.some(x => ['good','auspicious','excellent','very good'].includes(x.quality));
  const status = document.createElement('span'); status.className = 'muhurta-active-status ' + (badActive ? 'bad' : goodActive ? 'good' : 'neutral');
  status.textContent = badActive ? 'CAUTION PERIOD ACTIVE' : goodActive ? 'AUSPICIOUS PERIOD ACTIVE' : activeItems.length ? 'MIXED / NEUTRAL PERIOD' : 'NO SPECIAL WINDOW ACTIVE';
  activeBox.append(status);
  const activeList = document.createElement('div'); activeList.className = 'muhurta-active-list';
  activeItems.forEach(x => { const row=document.createElement('span'); row.className='muhurta-active-chip '+(['bad','inauspicious','poor','very bad'].includes(x.quality)?'bad':['good','auspicious','excellent','very good'].includes(x.quality)?'good':'neutral'); row.textContent=x.name+' · '+format(x.window.start)+'–'+format(x.window.end); activeList.append(row); });
  if (!activeItems.length) { const none=document.createElement('span'); none.className='muhurta-no-windows'; none.textContent='No named Choghadiya, Hora, Rahu/Yama/Gulika, Abhijit or Brahma window is active at this moment.'; activeList.append(none); }
  activeBox.append(activeList);
  const natalMoonSid = window.BIRTH_PLANETS && window.BIRTH_PLANETS.Moon && Number(window.BIRTH_PLANETS.Moon.sid);
  const mp = window.MUHURTA_PANCHANGA;
  if (Number.isFinite(natalMoonSid) && Number.isFinite(moonSid) && mp && typeof mp.tarabala === 'function') {
    try {
      const tara = mp.tarabala(natalMoonSid, moonSid);
      const taraLine=document.createElement('div'); taraLine.className='muhurta-tara-line';
      taraLine.textContent = `Janma Nakshatra Tara Chakra · ${tara.name || 'Tara '+tara.tara} · ${tara.rating || (tara.good ? 'Favourable' : 'Caution')} · ${tara.effect || tara.cycleNote || ''}`;
      activeBox.append(taraLine);
    } catch (e) { console.warn('Current Tara Chakra unavailable:', e); }
  } else {
    const taraLine=document.createElement('div'); taraLine.className='muhurta-tara-line';
    taraLine.textContent='Janma Tara Chakra · Set a natal Moon position to calculate the current transit Nakshatra relation.'; activeBox.append(taraLine);
  }
  panel.append(activeBox);

  const heat = document.createElement('section'); heat.className = 'muhurta-heatmap-wrap';
  const heatHead=document.createElement('div');heatHead.className='muhurta-heatmap-head';
  const heatTitle=document.createElement('strong');heatTitle.textContent='24-HOUR MUHURTA HEATMAP';
  const heatDate=document.createElement('span');heatDate.textContent=`${typeof engine.fmtDate === 'function' ? engine.fmtDate(centerDate, offset) : centerDate.toLocaleDateString()} · UTC${offset >= 0 ? '+' : ''}${offset}`;
  heatHead.append(heatTitle,heatDate);heat.append(heatHead);
  const map=document.createElement('div');map.className='muhurta-heatmap';map.setAttribute('role','img');map.setAttribute('aria-label','24-hour heatmap of Hora, Choghadiya, auspicious windows and caution periods');
  const makeTrack=(cls)=>{const el=document.createElement('div');el.className='muhurta-heatmap-track '+cls;map.append(el);return el;};
  const chDayTrack=makeTrack('choghadiya-day-track'),chNightTrack=makeTrack('choghadiya-night-track'),horaTrack=makeTrack('hora-track'),badTrack=makeTrack('caution-track'),goodTrack=makeTrack('good-track');
  const axis=document.createElement('div');axis.className='muhurta-heatmap-axis';map.append(axis);heat.append(map);
  const legend=document.createElement('div');legend.className='muhurta-heatmap-legend';
  [['mh-good','Auspicious'],['mh-bad','Avoid / caution'],['mh-hora','Hora'],['mh-neutral','Choghadiya']].forEach(([cls,label])=>{const item=document.createElement('span');const swatch=document.createElement('i');swatch.className=cls;const text=document.createElement('span');text.textContent=label;item.append(swatch,text);legend.append(item);});
  heat.append(legend);
  const dayNightNote=document.createElement('div'); dayNightNote.className='muhurta-day-night-note';
  dayNightNote.textContent='DAY: sunrise → sunset  |  NIGHT: sunset → next sunrise  |  Full local 24-hour view'; heat.append(dayNightNote);
  const addSegment = (track, item, cls, label, title) => {
    if (!item || !item.start || !item.end) return;
    const a = Math.max(dayStart, new Date(item.start).getTime()), b = Math.min(dayEnd, new Date(item.end).getTime());
    if (b <= a) return;
    const el = document.createElement('div'); el.className = 'mh-segment ' + cls;
    el.style.left = pct(a) + '%'; el.style.width = Math.max(.35, pct(b)-pct(a)) + '%';
    el.title = title || label; if (label) el.textContent = label; track.append(el);
  };
  (panchang.chogadiya || []).forEach(x => addSegment(x.period === 'night' ? chNightTrack : chDayTrack, x, 'mh-chog-' + (x.quality || 'neutral'), x.name || '', `${x.period === 'night' ? 'Night' : 'Day'} · ${x.name || 'Choghadiya'} · ${format(x.start)}–${format(x.end)} · ${x.quality || 'neutral'}`));
  (panchang.hora || []).forEach(x => addSegment(horaTrack, x, 'mh-hora-segment', (x.lord || '').slice(0,3), `Hora ${x.hora}: ${x.lord} · ${format(x.start)}–${format(x.end)}`));
  bad.forEach(x => addSegment(badTrack, x.window, 'mh-bad-segment', '', `${x.name} · ${format(x.window.start)}–${format(x.window.end)}`));
  good.forEach(x => addSegment(goodTrack, x.window, 'mh-good-segment', '', `${x.name} · ${format(x.window.start)}–${format(x.window.end)}`));
  for (let h=0; h<=24; h+=3) { const tick=document.createElement('span'); tick.style.left=(h/24*100)+'%'; tick.textContent=String(h).padStart(2,'0')+':00'; axis.append(tick); }
  // Draw the live-time marker only when the displayed heatmap is today's local day.
  const nowLocal = new Date(now.getTime() + offset * 3600000);
  const nowDayStart = Date.UTC(nowLocal.getUTCFullYear(), nowLocal.getUTCMonth(), nowLocal.getUTCDate()) - offset * 3600000;
  if (nowDayStart === dayStart) {
    const nowLine = document.createElement('div');
    nowLine.className = 'muhurta-now-line';
    nowLine.style.left = pct(now) + '%';
    nowLine.title = 'Current time ' + format(now) + ' · ' + ((currentPanchang && currentPanchang.nakshatra && currentPanchang.nakshatra.name) || 'Nakshatra unavailable');
    const nowLabel = document.createElement('span');
    nowLabel.textContent = 'NOW';
    nowLine.append(nowLabel);
    map.append(nowLine);
  }
  panel.append(heat);

  const grid = document.createElement('div'); grid.className = 'muhurta-detail-grid';
  const makeGroup = (title, entries, kind) => {
    const box=document.createElement('section'); box.className='muhurta-timing-group '+kind;
    const heading=document.createElement('strong'); heading.textContent=title; box.append(heading);
    entries.filter(x=>x && x.window && x.window.start && x.window.end).forEach(x=>{
      const row=document.createElement('div'); row.className='muhurta-window-row';
      const name=document.createElement('span'); name.textContent=x.name;
      const time=document.createElement('span'); time.textContent=`${format(x.window.start)}–${format(x.window.end)}`;
      row.append(name,time); box.append(row);
    });
    if(box.children.length===1){const empty=document.createElement('div');empty.className='muhurta-no-windows';empty.textContent='No windows available';box.append(empty);}
    grid.append(box);
  };
  makeGroup('Auspicious windows',good,'good'); makeGroup('Avoid / caution windows',bad,'bad');
  const horaBox=document.createElement('section'); horaBox.className='muhurta-timing-group hora-list';
  const horaTitle=document.createElement('strong'); horaTitle.textContent='Planetary Hora'; horaBox.append(horaTitle);
  (panchang.hora || []).forEach(x=>{const row=document.createElement('div');row.className='muhurta-window-row';const n=document.createElement('span');n.textContent=`${x.hora}. ${x.lord}`;const t=document.createElement('span');t.textContent=`${format(x.start)}–${format(x.end)}`;row.append(n,t);horaBox.append(row);});
  grid.append(horaBox);
  const panchangBox=document.createElement('section'); panchangBox.className='muhurta-timing-group panchang-factors';
  const pTitle=document.createElement('strong'); pTitle.textContent='Panchang factors'; panchangBox.append(pTitle);
  const selectedMoonSign = Number.isFinite(Number(panchang.moonSid)) ? Math.floor((((Number(panchang.moonSid)%360)+360)%360)/30) : -1;
  const factorRows=[['Vara',panchang.vara?.name],['Tithi',panchang.tithi?.name ? `${panchang.tithi.paksha || ''} ${panchang.tithi.name}` : ''],['Nakshatra',panchang.nakshatra?.name ? `${panchang.nakshatra.name}${panchang.nakshatra.pada ? ' · Pada '+panchang.nakshatra.pada : ''}` : ''],['Moon Rashi',selectedMoonSign>=0?signNames[selectedMoonSign]:''],['Rashi Lord',selectedMoonSign>=0?signLords[selectedMoonSign]:''],['Yoga',panchang.yoga?.name],['Karana',panchang.karana?.name],['Sunrise',format(panchang.sunrise)],['Sunset',format(panchang.sunset)]];
  factorRows.forEach(([k,v])=>{if(!v)return;const r=document.createElement('div');r.className='muhurta-window-row';const a=document.createElement('span');a.textContent=k;const b=document.createElement('span');b.textContent=v;r.append(a,b);panchangBox.append(r);});
  if(panchang.karana?.name==='Vishti' || panchang.karana?.bhadraMalefic){const n=document.createElement('div');n.className='muhurta-caution-note';n.textContent='Bhadra / Vishti caution: avoid auspicious beginnings during its malefic phase.';panchangBox.append(n);}
  if(panchang.yoga?.nature==='bad'||panchang.yoga?.nature==='severe-bad'){const n=document.createElement('div');n.className='muhurta-caution-note';n.textContent=`Yoga caution: ${panchang.yoga.name} is classified as ${panchang.yoga.nature}.`;panchangBox.append(n);}
  grid.append(panchangBox); panel.append(grid);

  // Use the app's dedicated festival engine and its lunar-month/tithi adapter.
  const festivalEngine=window.VRAT_FESTIVAL_ENGINE;
  if(festivalEngine && typeof festivalEngine.fromPanchangEngineResult==='function' && typeof festivalEngine.detect==='function'){
    const detected=festivalEngine.detect(festivalEngine.fromPanchangEngineResult(panchang));
    if(detected && ((detected.festivals||[]).length || (detected.vrats||[]).length)){
      const fest=document.createElement('section');fest.className='muhurta-festival-strip';
      const title=document.createElement('strong');title.textContent='🪔 Festival / auspicious-day observance';fest.append(title);
      (detected.festivals||[]).forEach(f=>{const item=document.createElement('div');item.className='muhurta-festival-item';const name=document.createElement('b');name.textContent=f.name||'Festival';const deity=document.createElement('span');deity.textContent=f.deity||'';const noteText=document.createElement('small');noteText.textContent=f.note||'';item.append(name,deity,noteText);fest.append(item);});
      (detected.vrats||[]).forEach(v=>{const item=document.createElement('div');item.className='muhurta-vrat-item';item.textContent=`${v.name}${v.deity?' · '+v.deity:''}`;fest.append(item);});
      panel.append(fest);
    }
  }
  if(panchang.specialYogas?.guruPushyaYoga || panchang.specialYogas?.raviPushyaYoga){
    const tag=document.createElement('div');tag.className='muhurta-special-yoga';tag.textContent=panchang.specialYogas.guruPushyaYoga?'⭐ Guru Pushya Yoga — traditionally favoured for commerce and wealth.':'⭐ Ravi Pushya Yoga — traditionally regarded as a broadly auspicious day.';panel.append(tag);
  }
  const note=document.createElement('div');note.className='muhurta-timing-empty';
  note.textContent='Traditional Panchang guidance, not a guarantee. Festival observance can vary by region, sunrise rule and calendar tradition; use local Panchang confirmation for major ceremonies.';
  panel.append(note);
}


// Keep the shared TODAY reference current so transit and Vimshottari/Yogini
// canvases use the same vertical "now" position. Refresh visible Muhurta panel too.
if (!window.__liveAstroClockTimer) {
  window.__liveAstroClockTimer = setInterval(() => {
    TODAY = new Date();
    if (document.visibilityState === 'visible') {
      try { renderAll(); } catch (error) { console.warn('Live timeline refresh skipped:', error); }
    }
  }, 60000);
}


btnC.addEventListener('click', () => { showConj = !showConj; btnC.classList.toggle('active', showConj); if (showConj) openConjPanel(); else { document.getElementById('conjPanel').classList.remove('open'); conjOpen = false; } renderAll(); });
btnO.addEventListener('click', togglePartnerComparison);
document.getElementById('btnDashaExplorer')?.addEventListener('click', () => {
  const panel = document.getElementById('dashaPanel');
  const isOpen = panel.classList.contains('open');
  if (isOpen) { panel.classList.remove('open'); document.getElementById('btnDashaExplorer').classList.remove('active'); }
  else { panel.classList.add('open'); document.getElementById('btnDashaExplorer').classList.add('active'); renderDashaPanel(); }
});
// Checkboxes
document.getElementById('chkNatal').addEventListener('change', e => { showNatal = e.target.checked; renderAll(); });
document.getElementById('chkAspects').addEventListener('change', e => { showAspects = e.target.checked; renderAll(); });
document.getElementById('chkRetro').addEventListener('change', e => { showRetro = e.target.checked; renderAll(); });
document.getElementById('chkDegLabel').addEventListener('change', e => { showDegLabel = e.target.checked; renderAll(); });
// One synchronized annual-chart state for the toggle, floating SVG and Predictions panel.
// Recast on a new year or natal-chart change. Never display an old year's cached chart.
window.setVarshaMode = function(enabled, year) {
  showVarshaphala = !!enabled;
  window.showVarshaphala = showVarshaphala;
  const desiredYear = Number.isInteger(+year) ? +year : centerDate.getFullYear();
  if (showVarshaphala && window.VARSHAPHALA && (!VARSHA_CHART || VARSHA_CHART.year !== desiredYear)) {
    VARSHA_CHART = window.VARSHAPHALA.castAnnualChart(desiredYear);
  }
  window.VARSHA_CHART = VARSHA_CHART;
  for (const id of ['chkVarshaphala', 'chkShowSahamsTransit']) {
    const box = document.getElementById(id); if (box) box.checked = showVarshaphala;
  }
  if (typeof renderAll === 'function') renderAll();
  if (typeof renderSvgChart === 'function') renderSvgChart();
};
document.getElementById('chkVarshaphala').addEventListener('change', e => {
  window.setVarshaMode(e.target.checked, centerDate.getFullYear());
});
let show64Navamsha = false;
document.getElementById('chk64Navamsha').addEventListener('change', e => { show64Navamsha = e.target.checked; renderAll(); });
document.getElementById('chkTrackAK').addEventListener('change', e => { trackAK = e.target.checked; renderAll(); });
document.getElementById('chkTrackAmK').addEventListener('change', e => { trackAmK = e.target.checked; renderAll(); });
document.getElementById('chkTrackDK').addEventListener('change', e => { trackDK = e.target.checked; renderAll(); });

// Animation
function animateTransit() {
  if (!animating) return;
  centerDate = new Date(centerDate.getTime() + 1 * 864e5); // Move 1 day per frame
  renderAll();
  requestAnimationFrame(animateTransit);
}

document.getElementById('btnAnimate').addEventListener('click', () => {
  animating = !animating;
  document.getElementById('btnAnimate').textContent = animating ? '⏸ PAUSE' : '▶ PLAY';
  document.getElementById('btnAnimate').classList.toggle('active', animating);
  if (animating) animateTransit();
});
document.getElementById('btnFindMuhurta').addEventListener('click', findGeneralMuhurta);
document.getElementById('chkVedicTrans').addEventListener('change', renderAll);

// Aspect type checkboxes
document.querySelectorAll('.asp-chk').forEach(chk => {
  chk.addEventListener('change', () => {
    const k = chk.dataset.asp;
    if (chk.checked) activeAspects.add(k); else activeAspects.delete(k);
    renderAll();
  });
});

// Close conj panel
document.getElementById('closeConj').addEventListener('click', () => { document.getElementById('conjPanel').classList.remove('open'); conjOpen = false; showConj = false; btnC.classList.remove('active'); renderAll(); });

// Activated Panel
function initActivatedPanel() {
  const hZone = document.getElementById('actHouseChecks');
  hZone.innerHTML = '';
  for (let i = 1; i <= 12; i++) {
    hZone.innerHTML += `<label><input type="checkbox" id="chkActH${i}"> <span>H${i}</span></label>`;
  }
  const pZone = document.getElementById('actPlanetChecks');
  pZone.innerHTML = '';
  for (const p of Object.keys(PCFG)) {
    const checked = (p === 'Jupiter' || p === 'Saturn' || p === 'Rahu' || p === 'Ketu') ? 'checked' : '';
    pZone.innerHTML += `<label><input type="checkbox" id="chkActP${p}" ${checked}> <span>${p.substring(0, 3)}</span></label>`;
  }
}
initActivatedPanel();

document.getElementById('btnActivated').addEventListener('click', () => {
  const sd = new Date(centerDate.getTime() - winDays / 2 * 864e5);
  const ed = new Date(centerDate.getTime() + winDays / 2 * 864e5);
  document.getElementById('actStart').value = sd.toISOString().split('T')[0];
  document.getElementById('actEnd').value = ed.toISOString().split('T')[0];
  document.getElementById('activatedPanel').classList.add('open');
});
document.getElementById('closeActivated').addEventListener('click', () => {
  document.getElementById('activatedPanel').classList.remove('open');
});
document.getElementById('btnSearchActivated').addEventListener('click', searchActivatedCombined);

// Ayanamsa / Ephem selectors
document.getElementById('ayanamsaSel').addEventListener('change', e => { BIRTH.ayan = e.target.value; clearCache(); recalcBirth(); renderAll(); });
(function () {
  const ns = document.getElementById('nodeSel');
  if (!ns) return;
  ns.value = window.NODE_MODE || 'mean';
  ns.addEventListener('change', e => {
    window.NODE_MODE = e.target.value;
    try { localStorage.setItem('nodeMode', e.target.value); } catch (x) { }
    clearCache(); recalcBirth(); renderAll();
  });
})();
document.getElementById('ephemSel').addEventListener('change', e => { BIRTH.ephem = e.target.value; clearCache(); recalcBirth(); renderAll(); });

// Wheel zoom
mainCV.addEventListener('wheel', e => { e.preventDefault(); winDays = Math.max(3, Math.min(21185, Math.round(winDays * (e.deltaY > 0 ? 1.2 : .83)))); queueChartRender(); }, { passive: false });

// Keys
document.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') document.getElementById('prevBtn').click();
  else if (e.key === 'ArrowRight') document.getElementById('nextBtn').click();
  else if (e.key === 'Escape') { window.HIT_PANEL?.close(); document.getElementById('conjPanel').classList.remove('open'); document.getElementById('birthModal').classList.remove('open'); document.getElementById('bizPanel').classList.remove('open'); document.getElementById('bizSbcHost')?.replaceChildren(); }
});

// Resize
let pendingChartRender = null;
function queueChartRender() {
  if (pendingChartRender !== null) return;
  pendingChartRender = requestAnimationFrame(() => { pendingChartRender = null; renderAll(); });
}
let resizeRequest = null;
function requestChartResize() {
  clearTimeout(resizeRequest);
  resizeRequest = setTimeout(queueChartRender, 120);
}
window.addEventListener('resize', requestChartResize);
const observedSizes = new WeakMap();
const panelObserver = new ResizeObserver(entries => {
  let changed = false;
  entries.forEach(e=> {
    const size = e.contentRect.width + '|' + e.contentRect.height;
    if (observedSizes.get(e.target) !== size) { observedSizes.set(e.target,size); changed=true; }
  });
  if (changed) requestChartResize();
});
document.querySelectorAll('.left-col, .right-col, .center-col').forEach(el => panelObserver.observe(el));

// ═══════════════════════════════════════════════════════════
//  READABLE & PRINT
// ═══════════════════════════════════════════════════════════
document.getElementById('btnPrint').addEventListener('click', () => {
  const s = new Date(centerDate.getTime() - winDays / 2 * 864e5);
  const e = new Date(centerDate.getTime() + winDays / 2 * 864e5);
  const name = (BIRTH?.name || 'Vedic_Chart').replace(/\s+/g, '_');
  const oldTitle = document.title;
  document.title = `${name}_${fmtCompact(s)}-${fmtCompact(e)}`;
  window.print();
  setTimeout(() => document.title = oldTitle, 1000);
});

document.getElementById('btnFocusLagna').addEventListener('click', () => {
  chartFocus = 'lagna';
  document.getElementById('btnFocusLagna').classList.add('active');
  document.getElementById('btnFocusMoon').classList.remove('active');
  recalcBirth(); renderAll();
});
document.getElementById('btnFocusMoon').addEventListener('click', () => {
  chartFocus = 'moon';
  document.getElementById('btnFocusMoon').classList.add('active');
  document.getElementById('btnFocusLagna').classList.remove('active');
  recalcBirth(); renderAll();
});

// Theme Toggle
document.getElementById('btnTheme').addEventListener('click', () => {
  document.documentElement.classList.toggle('readable');
  const isDark = !document.documentElement.classList.contains('readable');
  document.getElementById('btnTheme').textContent = isDark ? '◑ THEME' : '☼ LIGHT';
  renderAll();
});

// Font Size Controls
let currentFontSize = 100;
if (document.getElementById('btnFontInc')) {
  document.getElementById('btnFontInc').addEventListener('click', () => {
    currentFontSize += 10;
    document.documentElement.style.fontSize = currentFontSize + '%';
    if (typeof renderAll === 'function') renderAll();
  });
  document.getElementById('btnFontDec').addEventListener('click', () => {
    currentFontSize = Math.max(50, currentFontSize - 10);
    document.documentElement.style.fontSize = currentFontSize + '%';
    if (typeof renderAll === 'function') renderAll();
  });
  document.getElementById('btnFontReset').addEventListener('click', () => {
    currentFontSize = 100;
    document.documentElement.style.fontSize = '';
    if (typeof renderAll === 'function') renderAll();
  });
}

// Movable Panels (Drag and Drop)
let draggedItem = null;
function setupDraggable(selector) {
  const items = document.querySelectorAll(selector);
  items.forEach(item => {
    item.setAttribute('draggable', true);
    item.addEventListener('dragstart', (e) => {
      draggedItem = item;
      e.dataTransfer.effectAllowed = 'move';
      item.style.opacity = '0.5';
    });
    item.addEventListener('dragend', () => {
      draggedItem = null;
      item.style.opacity = '1';
      items.forEach(i => i.style.borderTop = '');
    });
    item.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
    });
    item.addEventListener('dragenter', (e) => {
      if (item !== draggedItem) item.style.borderTop = '2px solid var(--cyan)';
    });
    item.addEventListener('dragleave', () => {
      item.style.borderTop = '';
    });
    item.addEventListener('drop', (e) => {
      e.preventDefault();
      if (item !== draggedItem) {
        const parent = item.parentNode;
        parent.insertBefore(draggedItem, item);
      }
      item.style.borderTop = '';
    });
  });
}
setupDraggable('.right-col .sec');
setupDraggable('.left-col .sec');
document.getElementById('chkShowKarakas').addEventListener('change', (e) => {
  showKarakas = e.target.checked;
  renderAll();
});
function qs(id) { return document.getElementById(id); }
function setDisp(id, val) { const e = qs(id); if (e) e.style.display = val; }

const btnToggleSvgEl = qs('btnToggleSvg');
if (btnToggleSvgEl) btnToggleSvgEl.addEventListener('click', () => {
  useSvgChart = !useSvgChart; showChakra = false;
  if (qs('btnToggleSvg')) qs('btnToggleSvg').classList.toggle('active', useSvgChart);
  if (qs('btnToggleChakra')) qs('btnToggleChakra').classList.remove('active');
  setDisp('dchartCanvas', (useSvgChart || showChakra) ? 'none' : 'block');
  setDisp('svgChartContainer', useSvgChart ? 'block' : 'none');
  setDisp('chakraContainer', 'none');
  setDisp('chakraOptsBar', 'none');
  setDisp('chakraDetailsPanel', 'none');
  renderAll();
});
const btnToggleChakraEl = qs('btnToggleChakra');
if (btnToggleChakraEl) btnToggleChakraEl.addEventListener('click', () => {
  showChakra = !showChakra; useSvgChart = false;
  if (qs('btnToggleChakra')) qs('btnToggleChakra').classList.toggle('active', showChakra);
  if (qs('btnToggleSvg')) qs('btnToggleSvg').classList.remove('active');
  setDisp('dchartCanvas', (useSvgChart || showChakra) ? 'none' : 'block');
  setDisp('chakraContainer', showChakra ? 'block' : 'none');
  setDisp('svgChartContainer', 'none');
  setDisp('chakraOptsBar', showChakra ? 'flex' : 'none');
  if (!showChakra) { setDisp('chakraDetailsPanel', 'none'); closeChakraFloat(true); }
  renderAll();
});

// ── Chakra chart controls: reference chart, transit/nakshatra/varga toggles ──
if (qs('chakraRefSel')) qs('chakraRefSel').addEventListener('change', (e) => { chakraRefMode = e.target.value; renderAll(); });
if (qs('chkChakraTransit')) qs('chkChakraTransit').addEventListener('change', (e) => { chakraShowTransit = e.target.checked; renderAll(); });
// if(qs('chkChakraTransit')) qs('chkChakraTransit').addEventListener('change',(e)=>{ chakraShowTransit = e.target.checked; renderAll(); });
// if(qs('chkChakraNak')) qs('chkChakraNak').addEventListener('change',(e)=>{ chakraShowNak = e.target.checked; renderAll(); });
// if(qs('chkChakraTransit')) qs('chkChakraTransit').addEventListener('change',(e)=>{ 
// chakraShowTransit = e.target.checked; 
// if(qs('chakraTransitControls')) qs('chakraTransitControls').style.display = chakraShowTransit ? 'flex' : 'none';
// renderAll(); 
// });

// window.shiftCenterDate = function(delta, unit) {
// if (unit === 'today') {
// centerDate = new Date(TODAY);
// } else {
// const base = new Date(centerDate);
// if (unit === 'day') base.setDate(base.getDate() + delta);
// else if (unit === 'week') base.setDate(base.getDate() + delta * 7);
// else if (unit === 'month') base.setMonth(base.getMonth() + delta);
// else if (unit === 'year') base.setFullYear(base.getFullYear() + delta);
// centerDate = base;
// }
// renderAll();
// };

if (qs('chkChakraNak')) qs('chkChakraNak').addEventListener('change', (e) => { chakraShowNak = e.target.checked; renderAll(); });
if (qs('chkChakraVarga')) qs('chkChakraVarga').addEventListener('change', (e) => { chakraShowVarga = e.target.checked; renderAll(); });
if (qs('chkChakraAspects')) qs('chkChakraAspects').addEventListener('change', (e) => { chakraShowAspects = e.target.checked; renderAll(); });
// ── Floating / Full-Screen Chakra Window ──
let chakraFloatOpen = false;
function openChakraFloat() {
  // const wrap = qs('chakraFsWrap'), 
  // transitCtrl = qs('chakraTransitControls'),
  // details = qs('chakraDetailsPanel'), 
  // body = qs('chakraFloatBody'),
  // win = qs('chakraFloatWin'), 
  // anchor = qs('chakraFloatAnchor');
  // if(!wrap || !body || !win || !anchor) return;
  // if(chakraFloatOpen) return;
  // anchor.appendChild(wrap);           // keep a place to dock back to
  // if(transitCtrl) anchor.appendChild(transitCtrl);
  // if(details) anchor.appendChild(details);
  // body.appendChild(wrap);
  // if(transitCtrl) {
  // body.appendChild(transitCtrl);
  // if(chakraShowTransit) transitCtrl.style.display = 'flex';
  // }
  // if(details) body.appendChild(details);
  // wrap.style.width='100%'; wrap.style.height='auto'; wrap.style.maxWidth='';
  // win.style.display='flex';
  // if(details) details.style.display='grid';
  // chakraFloatOpen = true;
  // renderAll();
  // }

  // function closeChakraFloat(silent){
  // const wrap = qs('chakraFsWrap'), 
  // transitCtrl = qs('chakraTransitControls'),
  // details = qs('chakraDetailsPanel'), 
  // win = qs('chakraFloatWin');
  // if(!chakraFloatOpen){ if(win) win.style.display='none'; return; }
  // if(document.fullscreenElement) { try{ document.exitFullscreen(); }catch(e){} }
  // win.classList.remove('chakra-maximized');
  // win.style.display='none';

  ////Dock the wheel, transit controls + details panel back to their original slot
  // const optsBar = qs('chakraOptsBar');
  // if (optsBar && optsBar.parentElement && wrap) {
  // optsBar.parentElement.insertBefore(wrap, optsBar.nextSibling);
  // if (transitCtrl) optsBar.parentElement.insertBefore(transitCtrl, wrap.nextSibling);
  // if (details) optsBar.parentElement.insertBefore(details, (transitCtrl || wrap).nextSibling);
  // }
  // chakraFloatOpen = false;
  // if(!silent) renderAll();
  // }

  // ── Floating / Full-Screen Chakra Window ──
  // let chakraFloatOpen = false;
  // function openChakraFloatx(){
  const wrap = qs('chakraFsWrap'), details = qs('chakraDetailsPanel'), body = qs('chakraFloatBody'),
    win = qs('chakraFloatWin'), anchor = qs('chakraFloatAnchor');
  if (!wrap || !body || !win || !anchor) return;
  if (chakraFloatOpen) return;
  anchor.appendChild(wrap);           // keep a place to dock back to
  if (details) anchor.appendChild(details);
  body.appendChild(wrap);
  if (details) body.appendChild(details);
  wrap.style.width = '100%'; wrap.style.height = 'auto'; wrap.style.maxWidth = '';
  win.style.display = 'flex';
  if (details) details.style.display = 'grid';
  chakraFloatOpen = true;
  renderAll();
}
function closeChakraFloat(silent) {
  const wrap = qs('chakraFsWrap'), details = qs('chakraDetailsPanel'), win = qs('chakraFloatWin'),
    dwheel = document.querySelector('.dwheel-wrap')?.parentElement;
  if (!chakraFloatOpen) { if (win) win.style.display = 'none'; return; }
  if (document.fullscreenElement) { try { document.exitFullscreen(); } catch (e) { } }
  win.classList.remove('chakra-maximized');
  win.style.display = 'none';
  // Dock the wheel + details panel back to their original slot (right before chakraOptsBar's next sibling)
  const optsBar = qs('chakraOptsBar');
  if (optsBar && optsBar.parentElement && wrap) {
    optsBar.parentElement.insertBefore(wrap, optsBar.nextSibling);
    if (details) optsBar.parentElement.insertBefore(details, wrap.nextSibling);
  }
  chakraFloatOpen = false;
  if (!silent) renderAll();
}

if (qs('btnChakraFullscreen')) qs('btnChakraFullscreen').addEventListener('click', openChakraFloat);
if (qs('btnChakraFloatClose')) qs('btnChakraFloatClose').addEventListener('click', () => closeChakraFloat(false));
if (qs('btnChakraFloatDock')) qs('btnChakraFloatDock').addEventListener('click', () => closeChakraFloat(false));
if (qs('btnChakraFloatMax')) qs('btnChakraFloatMax').addEventListener('click', () => {
  const win = qs('chakraFloatWin'); if (!win) return;
  win.classList.toggle('chakra-maximized');
});
if (qs('btnChakraFloatOsFs')) qs('btnChakraFloatOsFs').addEventListener('click', () => {
  const win = qs('chakraFloatWin'); if (!win) return;
  if (document.fullscreenElement || document.webkitFullscreenElement) {
    (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
  } else if (win.requestFullscreen) {
    win.requestFullscreen().catch(() => { win.classList.add('chakra-maximized'); });
  } else if (win.webkitRequestFullscreen) {
    win.webkitRequestFullscreen();
  } else {
    win.classList.add('chakra-maximized'); // fallback if the Fullscreen API is unavailable
  }
});
// Drag-to-move for the floating window (only while not maximized/fullscreen)
(function initChakraDrag() {
  const header = qs('chakraFloatHeader'), win = qs('chakraFloatWin');
  if (!header || !win) return;
  let dragging = false, ox = 0, oy = 0;
  header.addEventListener('mousedown', (e) => {
    if (win.classList.contains('chakra-maximized') || document.fullscreenElement) return;
    dragging = true; ox = e.clientX - win.offsetLeft; oy = e.clientY - win.offsetTop;
    e.preventDefault();
  });
  document.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    win.style.left = Math.max(0, e.clientX - ox) + 'px';
    win.style.top = Math.max(0, e.clientY - oy) + 'px';
  });
  document.addEventListener('mouseup', () => { dragging = false; });
})();
window.addEventListener('fullscreenchange', () => {
  const win = qs('chakraFloatWin');
  if (win && !document.fullscreenElement) win.classList.remove('chakra-maximized');
});
// ═══════════════════════════════════════════════════════════
//  SAVED PROFILES (localStorage)
// ═══════════════════════════════════════════════════════════
function getSavedProfiles() {
  try { return JSON.parse(localStorage.getItem('jyotish_profiles') || '[]'); }
  catch (e) { return []; }
}
function saveBirthProfile(data) {
  const profiles = getSavedProfiles();
  profiles.push(data);
  localStorage.setItem('jyotish_profiles', JSON.stringify(profiles));
  updateSavedProfilesList();
}
function setDefaultProfile(idx) {
  const profiles = getSavedProfiles();
  if (!profiles[idx]) return;
  profiles.forEach((profile, i) => { profile.isDefault = i === idx; });
  localStorage.setItem('jyotish_profiles', JSON.stringify(profiles));
  updateSavedProfilesList();
}
function deleteProfile(idx) {
  const profiles = getSavedProfiles();
  profiles.splice(idx, 1);
  if (!profiles.some(profile => profile.isDefault) && profiles.length) profiles[0].isDefault = true;
  localStorage.setItem('jyotish_profiles', JSON.stringify(profiles));
  updateSavedProfilesList();
}
function profileToBirth(p) {
  const [y, mo, d] = String(p.date).split('T')[0].split('-').map(Number);
  const [hh, mm] = (p.time || '12:00').split(':').map(Number);
  return {
    name: p.name || 'Native', date: new Date(y, mo - 1, d, hh, mm, 0),
    lat: parseFloat(p.lat) || 0, lon: parseFloat(p.lon) || 0,
    utcOff: parseFloat(p.utcOff) || 0, city: p.city || '', gender: p.gender || 'male',
    ayan: p.ayan || 'lahiri', ephem: p.ephem || 'swiss',
    houseSystem: p.houseSystem || 'whole', chartStyle: p.chartStyle || 'north', useComputed: true
  };
}
function loadDefaultProfile() {
  const profiles = getSavedProfiles();
  const index = profiles.findIndex(p => p.isDefault);
  if (index < 0) return false;
  const profile = profiles[index];
  window.BIRTH = profileToBirth(profile);
  loadProfile(index);
  return true;
}
function loadProfile(idx) {
  const profiles = getSavedProfiles();
  const p = profiles[idx]; if (!p) return;
  document.getElementById('fName').value = p.name;
  document.getElementById('fDate').value = p.date.split('T')[0];
  document.getElementById('fTime').value = p.time || '12:00';
  if (document.getElementById('fGender')) document.getElementById('fGender').value = p.gender || 'male';
  document.getElementById('fCity').value = p.city;
  document.getElementById('fLat').value = p.lat;
  document.getElementById('fLon').value = p.lon;
  document.getElementById('fUtc').value = p.utcOff;
  document.getElementById('fAyan').value = p.ayan;
  document.getElementById('fEphem').value = p.ephem;
  document.getElementById('fHouse').value = p.houseSystem;
  document.getElementById('fStyle').value = p.chartStyle;
  // Live-verify: render mini D1/D9 preview so you can check the data before applying it
  if (typeof updateBirthPreview === 'function') updateBirthPreview();
}
function updateSavedProfilesList() {
  const el = document.getElementById('savedProfilesList');
  const profiles = getSavedProfiles();
  if (comparisonPartner || !partnerPanel.hidden) {
    refreshPartnerProfiles();
    renderPartnerComparison();
  }
  if (!profiles.length) {
    el.innerHTML = '<div style="padding:10px;text-align:center;color:var(--muted);font-size:10px;">No saved profiles yet.</div>';
    return;
  }
  el.innerHTML = '';
  profiles.forEach((p, i) => {
    const item = document.createElement('div');
    item.className = 'ditem';
    item.style.cursor = 'pointer';
    // Hover to verify the chart in the live preview panel without touching the form;
    // moving away restores whatever the form currently shows.
    item.setAttribute('onmouseenter', `previewSavedProfile(${i})`);
    item.setAttribute('onmouseleave', 'updateBirthPreview()');
    item.innerHTML = `
      <div style="flex:1;" onclick="loadProfile(${i})">
        <div style="color:var(--gold2);font-weight:700;">${p.name}${p.isDefault ? ' <span style="color:var(--cyan);font-size:9px;">[DEFAULT]</span>' : ''}</div>
        <div style="font-size:9px;color:var(--muted);">${p.date.split('T')[0]} · ${p.city}</div>
      </div>
      <button class="btn" style="padding:2px 6px;color:${p.isDefault ? 'var(--cyan)' : 'var(--muted)'};border-color:var(--dim);" title="${p.isDefault ? 'Default profile on launch' : 'Use this profile on launch'}" onclick="setDefaultProfile(${i})">${p.isDefault ? '★' : '☆'}</button>
      <button class="btn" style="padding:2px 6px;color:var(--rose);border-color:var(--dim);" onclick="deleteProfile(${i})">✕</button>
    `;
    el.appendChild(item);
  });
}

// ── Zoom / Pan for the Chakra wheel (mouse wheel, drag, pinch, +/-/reset buttons) ──
const chakraZoomState = {}; // keyed by container element id -> {scale, tx, ty}
function getChakraZoomState(id) { return chakraZoomState[id] || (chakraZoomState[id] = { scale: 1, tx: 0, ty: 0 }); }
function applyChakraZoomTransform(id) {
  const st = getChakraZoomState(id);
  const cont = document.getElementById(id);
  const stage = cont ? cont.querySelector('.chakra-zoom-stage') : null;
  if (stage) stage.style.transform = `translate(${st.tx}px, ${st.ty}px) scale(${st.scale})`;
}
// Wraps a chakra SVG string with a zoomable/pannable stage + on-screen +/-/reset controls
function wrapChakraZoomable(svgString) {
  return `<div class="chakra-zoom-wrap">
    <div class="chakra-zoom-controls">
      <button type="button" class="chakra-zoom-btn" data-zact="in" title="Zoom in">+</button>
      <button type="button" class="chakra-zoom-btn" data-zact="out" title="Zoom out">−</button>
      <button type="button" class="chakra-zoom-btn" data-zact="reset" title="Reset zoom / pan">⟲</button>
    </div>
    <div class="chakra-zoom-stage">${svgString}</div>
  </div>`;
}
// Binds zoom/pan interaction handlers once per container (persists across innerHTML re-renders
// because the listeners live on the outer container element, not on its replaced children).
function initChakraZoom(id) {
  const cont = document.getElementById(id);
  if (!cont) return;
  applyChakraZoomTransform(id);
  if (cont.dataset.zoomBound === '1') return;
  cont.dataset.zoomBound = '1';
  const st = getChakraZoomState(id);
  const clamp = v => Math.min(6, Math.max(0.5, v));

  cont.addEventListener('wheel', (e) => {
    e.preventDefault();
    st.scale = clamp(st.scale + (e.deltaY > 0 ? -0.12 : 0.12));
    applyChakraZoomTransform(id);
  }, { passive: false });

  let dragging = false, sx = 0, sy = 0, ox = 0, oy = 0;
  cont.addEventListener('mousedown', (e) => {
    if (e.target.closest('.chakra-zoom-btn')) return;
    dragging = true; sx = e.clientX; sy = e.clientY; ox = st.tx; oy = st.ty; cont.classList.add('chakra-dragging');
  });
  window.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    st.tx = ox + (e.clientX - sx); st.ty = oy + (e.clientY - sy);
    applyChakraZoomTransform(id);
  });
  window.addEventListener('mouseup', () => { dragging = false; cont.classList.remove('chakra-dragging'); });

  let pinchDist = 0, pinchScale = 1, panTouch = null;
  cont.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      pinchScale = st.scale;
    } else if (e.touches.length === 1) {
      panTouch = { sx: e.touches[0].clientX, sy: e.touches[0].clientY, ox: st.tx, oy: st.ty };
    }
  }, { passive: true });
  cont.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2 && pinchDist) {
      e.preventDefault();
      const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      st.scale = clamp(pinchScale * (d / pinchDist));
      applyChakraZoomTransform(id);
    } else if (e.touches.length === 1 && panTouch) {
      st.tx = panTouch.ox + (e.touches[0].clientX - panTouch.sx);
      st.ty = panTouch.oy + (e.touches[0].clientY - panTouch.sy);
      applyChakraZoomTransform(id);
    }
  }, { passive: false });
  cont.addEventListener('touchend', () => { pinchDist = 0; panTouch = null; });

  cont.addEventListener('click', (e) => {
    const btn = e.target.closest('.chakra-zoom-btn'); if (!btn) return;
    const act = btn.dataset.zact;
    if (act === 'in') st.scale = clamp(st.scale + 0.25);
    else if (act === 'out') st.scale = clamp(st.scale - 0.25);
    else { st.scale = 1; st.tx = 0; st.ty = 0; }
    applyChakraZoomTransform(id);
  });
}

// ═══════════════════════════════════════════════════════════
//  SVG CHART LOGIC (User Provided) + Enhanced Sudarshan Chakra
// ═══════════════════════════════════════════════════════════
let useSvgChart = false;
let showChakra = false;
let chakraRefMode = 'lagna';       // 'lagna' | 'moon' | 'sun'
let chakraShowTransit = false;
let chakraShowNak = true;
let chakraShowVarga = true;
let chakraShowAspects = false;
// Vedic (Parashari) drishti rules, given as sign-steps from the planet's own sign:
// every planet has the universal 7th-house aspect; Mars/Jupiter/Saturn get extra special aspects.
// Rahu/Ketu are kept to the universal 7th aspect only here — classical texts differ on whether
// the shadow planets carry Jupiter/Saturn-style special aspects, so this stays with the
// uncontested baseline rather than picking one convention.
const ASPECT_STEPS = {
  Sun: [6], Moon: [6], Mercury: [6], Venus: [6], Rahu: [6], Ketu: [6],
  Mars: [3, 6, 7],       // 4th, 7th, 8th house aspects
  Jupiter: [4, 6, 8],    // 5th, 7th, 9th house aspects
  Saturn: [2, 6, 9]      // 3rd, 7th, 10th house aspects
};
const asRashi = SIGNS;
const signs = SIGNS;
//const s_nakshatra = NAK_NAMES; // legacy reference (lord lookup now uses NAK_LORD_SEQ, see determineNakshatra)
const s_nakshatra = NAK_NAMES.map((n, i) => `${n}-${PFNS[['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'][i % 9]] ? ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'][i % 9] : 'Lord'}`);
function fix360(a) { return ((a % 360) + 360) % 360; }

// Correct Vimshottari nakshatra-lord cycle: Ashwini->Ketu, Bharani->Venus, Krittika->Sun... (repeats x3)
const NAK_LORD_SEQ = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
function nakLordOf(nakIdx) { return NAK_LORD_SEQ[((nakIdx % 9) + 9) % 9]; }
// Classical per-nakshatra metadata (deity, gana, nature) — same order as NAK_NAMES (Ashwini→Revati).
const NAK_META = [
  { deity: 'Ashwini Kumaras', gana: 'Deva', nature: 'Kshipra (Swift)' },
  { deity: 'Yama', gana: 'Manushya', nature: 'Ugra (Fierce)' },
  { deity: 'Agni', gana: 'Rakshasa', nature: 'Mixed' },
  { deity: 'Brahma', gana: 'Manushya', nature: 'Dhruva (Fixed)' },
  { deity: 'Soma', gana: 'Deva', nature: 'Mridu (Soft)' },
  { deity: 'Rudra', gana: 'Manushya', nature: 'Tikshna (Dreadful)' },
  { deity: 'Aditi', gana: 'Deva', nature: 'Chara (Movable)' },
  { deity: 'Brihaspati', gana: 'Deva', nature: 'Kshipra (Swift)' },
  { deity: 'Nagas', gana: 'Rakshasa', nature: 'Tikshna (Dreadful)' },
  { deity: 'Pitrs', gana: 'Rakshasa', nature: 'Ugra (Fierce)' },
  { deity: 'Bhaga', gana: 'Manushya', nature: 'Ugra (Fierce)' },
  { deity: 'Aryaman', gana: 'Manushya', nature: 'Dhruva (Fixed)' },
  { deity: 'Savitar', gana: 'Deva', nature: 'Kshipra (Swift)' },
  { deity: 'Vishwakarma', gana: 'Rakshasa', nature: 'Mridu (Soft)' },
  { deity: 'Vayu', gana: 'Deva', nature: 'Chara (Movable)' },
  { deity: 'Indra-Agni', gana: 'Rakshasa', nature: 'Mixed' },
  { deity: 'Mitra', gana: 'Deva', nature: 'Mridu (Soft)' },
  { deity: 'Indra', gana: 'Rakshasa', nature: 'Tikshna (Dreadful)' },
  { deity: 'Nirriti', gana: 'Rakshasa', nature: 'Tikshna (Dreadful)' },
  { deity: 'Apas', gana: 'Manushya', nature: 'Ugra (Fierce)' },
  { deity: 'Vishwadevas', gana: 'Manushya', nature: 'Dhruva (Fixed)' },
  { deity: 'Vishnu', gana: 'Deva', nature: 'Chara (Movable)' },
  { deity: 'Vasus', gana: 'Rakshasa', nature: 'Chara (Movable)' },
  { deity: 'Varuna', gana: 'Rakshasa', nature: 'Chara (Movable)' },
  { deity: 'Aja Ekapada', gana: 'Manushya', nature: 'Ugra (Fierce)' },
  { deity: 'Ahir Budhnya', gana: 'Manushya', nature: 'Dhruva (Fixed)' },
  { deity: 'Pushan', gana: 'Deva', nature: 'Mridu (Soft)' }
];
function nakDeityOf(nakIdx) { return (NAK_META[((nakIdx % 27) + 27) % 27] || {}).deity || ''; }
// Sign → ruling planet, for rashi-wedge tooltips.
const SIGN_LORD_NAMES = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
const SIGN_ELEMENTS = ['Fire', 'Earth', 'Air', 'Water'];
const SIGN_QUALITIES = ['Movable', 'Fixed', 'Dual'];
function signElement(idx) { return SIGN_ELEMENTS[((idx % 4) + 4) % 4]; }
function signQuality(idx) { return SIGN_QUALITIES[((idx % 3) + 3) % 3]; }
// Classical Vargottama rule: a movable sign's own-sign navamsa is its 1st, a fixed sign's is its
// 5th, a dual sign's is its 9th — i.e. that specific navamsa pada is "Vargottama" for that rashi.
function vargottamaAmsaNum(signIdx) { return [1, 5, 9][((signIdx % 3) + 3) % 3]; }

// Classical D9 (Navamsa) starting-sign table: fire signs start their 9-amsa run from Aries,
// earth from Capricorn, air from Libra, water from Cancer. Indexed by rashi (0=Aries..11=Pisces).
const D9_STARTS = [0, 9, 6, 3, 0, 9, 6, 3, 0, 9, 6, 3];
function navamsaSignOf(signIdx, amsaIdx0to8) { return (D9_STARTS[signIdx] + amsaIdx0to8) % 12; }
const PLANET_ABBR2 = { Sun: 'Su', Moon: 'Mo', Mars: 'Ma', Mercury: 'Me', Jupiter: 'Ju', Venus: 'Ve', Saturn: 'Sa', Rahu: 'Ra', Ketu: 'Ke' };
// Assemble natal + (optional) live-transit data for the enhanced chakra chart
function buildChakraData(refMode) {
  const natal = [];
  if (window.BIRTH_ASC) natal.push({ p: 'Asc', tx: 'Asc', sid: BIRTH_ASC.sid, sn: BIRTH_ASC.sn, isAsc: true });
  if (window.BIRTH_PLANETS) {
    for (const [p, d] of Object.entries(BIRTH_PLANETS)) {
      const nak = determineNakshatra(d.sid);
      natal.push({
        p, tx: PLANET_ABBR2[p] || p.substring(0, 2), sid: d.sid, sn: d.sn, house: d.house,
        retro: d.retro, combust: d.combust, status: d.status,
        nak: nak.name, pada: nak.pada, nl: nak.lord, sl: getSubLord(d.sid, nak.lord)
      });
    }
  }
  let transit = [];
  if (window.BIRTH_PLANETS && window.BIRTH_ASC) {
    try {
      // const refDate = (typeof centerDate !== 'undefined' && centerDate) ? centerDate : new Date();
      // const tp=getPos(refDate);

      const tp = getPos(new Date());

      for (const [p, d] of Object.entries(tp)) {
        transit.push({
          p, tx: PLANET_ABBR2[p] || p.substring(0, 2), sid: d.sid, sn: d.sn, house: d.house,
          retro: d.retro, nak: d.nak, pada: d.pada, nl: d.nl, sl: d.sl
        });
      }
    } catch (e) { /* transit unavailable until birth data is loaded */ }
  }
  let refSignIdx = window.BIRTH_ASC ? BIRTH_ASC.sn : 0, refLabel = 'Lagna Chart (Ascendant)';
  if (refMode === 'moon' && window.BIRTH_PLANETS && BIRTH_PLANETS.Moon) { refSignIdx = BIRTH_PLANETS.Moon.sn; refLabel = 'Chandra Lagna (Moon Chart)'; }
  else if (refMode === 'sun' && window.BIRTH_PLANETS && BIRTH_PLANETS.Sun) { refSignIdx = BIRTH_PLANETS.Sun.sn; refLabel = 'Surya Lagna (Sun Chart)'; }
  // The three classical Sudarshan Chakra reference points — always computed so all three
  // concentric house-rings (Lagna/inner, Chandra/mid, Surya/outer) can be drawn together,
  // regardless of which single chart the "CHAKRA REF" dropdown currently highlights.
  const lagnaSignIdx = window.BIRTH_ASC ? BIRTH_ASC.sn : 0;
  const moonSignIdx = (window.BIRTH_PLANETS && BIRTH_PLANETS.Moon) ? BIRTH_PLANETS.Moon.sn : lagnaSignIdx;
  const sunSignIdx = (window.BIRTH_PLANETS && BIRTH_PLANETS.Sun) ? BIRTH_PLANETS.Sun.sn : lagnaSignIdx;
  return { natal, transit, refSignIdx, refLabel, lagnaSignIdx, moonSignIdx, sunSignIdx };
}

function generateChakraChartSVG(dataOrChartData, opts) {
  // Backward compatible with the old call shape: generateChakraChartSVG([{sid,p}, ...])
  let natal, transit = [], refSignIdx = 0, refLabel = 'Lagna Chart', showTransit = false, showNak = true, showVarga = true, showAspects = false;
  let lagnaSignIdx = 0, moonSignIdx = 0, sunSignIdx = 0;
  if (Array.isArray(dataOrChartData)) {
    natal = dataOrChartData.map(d => ({
      p: d.p, tx: PLANET_ABBR2[d.p] || (d.p || '').substring(0, 2), sid: d.sid,
      isAsc: (d.p === 'As' || d.p === 'Asc')
    }));
    lagnaSignIdx = moonSignIdx = sunSignIdx = refSignIdx;
  } else {
    const built = dataOrChartData || buildChakraData(chakraRefMode);
    natal = built.natal; transit = built.transit; refSignIdx = built.refSignIdx; refLabel = built.refLabel;
    lagnaSignIdx = built.lagnaSignIdx !== undefined ? built.lagnaSignIdx : refSignIdx;
    moonSignIdx = built.moonSignIdx !== undefined ? built.moonSignIdx : refSignIdx;
    sunSignIdx = built.sunSignIdx !== undefined ? built.sunSignIdx : refSignIdx;
  }
  if (opts) {
    showTransit = !!opts.showTransit; showNak = opts.showNak !== false; showVarga = opts.showVarga !== false;
    showAspects = !!opts.showAspects;
    if (opts.transit) transit = opts.transit;
    if (opts.refSignIdx !== undefined) refSignIdx = opts.refSignIdx;
    if (opts.refLabel) refLabel = opts.refLabel;
    if (opts.lagnaSignIdx !== undefined) lagnaSignIdx = opts.lagnaSignIdx;
    if (opts.moonSignIdx !== undefined) moonSignIdx = opts.moonSignIdx;
    if (opts.sunSignIdx !== undefined) sunSignIdx = opts.sunSignIdx;
  }

  //const chartStartAngle = 285;
  // Set starting angle so the active reference sign is rotated to the top (90° / 12 o'clock position)
  const chartStartAngle = 345 - refSignIdx * 30;
  const w = -(360 / 12); // rashi wedge width (clockwise)

  const getCoords = (radius, angleDeg) => {
    const a = angleDeg * Math.PI / 180;
    return { x: radius * Math.cos(a), y: radius * Math.sin(a) };
  };
  const signAngle = (signIdx) => chartStartAngle + signIdx * w;
  const lonAngle = (sid) => {
    const sn = Math.floor(fix360(sid) / 30), degIn = fix360(sid) % 30;
    return signAngle(sn) + (degIn / 30) * w;
  };

  // Innermost three bands are the classical Sudarshan Chakra house-rings: Lagna (natal) innermost,
  // Chandra (Moon) in the middle, Surya (Sun) outermost of the three — each numbering all 12 signs
  // 1-12 as houses counted from its own reference sign. The rashi/planet/nakshatra rings sit outside them.
  const R = {
    houseLagnaIn: 16, houseLagnaOut: 26, houseMoonIn: 26, houseMoonOut: 39, houseSunIn: 39, houseSunOut: 52,
    rashiIn: 55, rashiOut: 107, natalIn: 107, natalOut: 157, transitIn: 157, transitOut: 183,
    nakIn: 183, nakOut: 211, nlIn: 211, nlOut: 235, vargaIn: 235, vargaOut: 260, outer: 262
  };

  let svg = `<svg viewBox="-300 -300 600 600" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" style="background:#fff;border-radius:8px;">`;
  svg += `<style>
    .ring{fill:none;stroke:#ccc;stroke-width:0.6;}
    .seg{stroke:#999;stroke-width:0.5;}
    .segBold{stroke:#333;stroke-width:1;}
    .rashi-name{font-size:9px;font-weight:700;fill:#222;text-anchor:middle;}
    .rashi-sub{font-size:6.2px;fill:#777;text-anchor:middle;}
    .house-num{font-size:7.5px;font-weight:700;fill:#a67c00;text-anchor:middle;}
    .nak-name{font-size:5.6px;fill:#333;text-anchor:middle;}
    .nak-deity{font-size:4.1px;fill:#8a5cff;font-style:italic;text-anchor:middle;}
    .nl-name{font-size:6.6px;font-weight:700;fill:#5a3ea6;text-anchor:middle;}
    .planet{font-size:11px;font-weight:800;text-anchor:middle;}
    .planet-deg{font-size:6px;fill:#555;text-anchor:middle;}
    .planet-t{font-size:8.5px;font-weight:700;fill:#0aa;text-anchor:middle;}
    .planet-t-deg{font-size:5.2px;fill:#0aa;text-anchor:middle;}
    .om-symbol{font-family:serif;font-size:22px;text-anchor:middle;dominant-baseline:central;fill:#333;}
    .ref-label{font-size:7.5px;fill:#a67c00;text-anchor:middle;font-weight:700;}
    .varga-tick{stroke:#ccc;stroke-width:0.6;}
    .varga-tick-v{stroke:#c98b00;stroke-width:1.8;}
    .varga-num{font-size:5.4px;fill:#888;text-anchor:middle;}
    .varga-num-v{font-size:6.2px;font-weight:800;fill:#c98b00;text-anchor:middle;}
    .house-ring-num{font-size:6.4px;font-weight:700;text-anchor:middle;dominant-baseline:central;}
    .ring-planet{font-size:5.6px;font-weight:800;text-anchor:middle;dominant-baseline:central;}
    .chakra-legend{font-size:6.6px;font-weight:700;text-anchor:middle;}
  </style>`;

  Object.values(R).forEach(r => { svg += `<circle cx="0" cy="0" r="${r}" class="ring"/>`; });

  // ══ Sudarshan Chakra: three concentric house-number rings ══
  // Lagna (innermost) → Chandra/Moon (middle) → Surya/Sun (outermost of the three).
  // Each ring keeps the same fixed zodiac sign positions as the rest of the wheel, but numbers
  // the 12 segments 1-12 as *houses* counted from that ring's own reference sign, with a bold
  // arc marking where that ring's 1st house begins.
  function drawChakraHouseRing(rIn, rOut, refIdx, color, planetsForRing) {
    let s = '';
    const numR = rIn + (rOut - rIn) * 0.3;       // house number sits toward the inner edge of the band
    const planetR = rIn + (rOut - rIn) * 0.76;   // planet labels sit toward the outer edge of the band
    for (let i = 0; i < 12; i++) {
      const a0 = signAngle(i);
      const p1 = getCoords(rIn, a0), p2 = getCoords(rOut, a0);
      s += `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${color}" stroke-width="0.5" stroke-opacity="0.5"/>`;
      const mid = a0 + w / 2;
      const houseNum = ((i - refIdx + 12) % 12) + 1;
      const cp = getCoords(numR, mid);
      s += `<text x="${cp.x}" y="${cp.y}" class="house-ring-num" fill="${color}">${houseNum}</text>`;
      if (houseNum === 1) {
        const arc1 = getCoords(rIn, a0), arc2 = getCoords(rIn, a0 + w);
        s += `<path d="M ${arc1.x} ${arc1.y} A ${rIn} ${rIn} 0 0 0 ${arc2.x} ${arc2.y}" fill="none" stroke="${color}" stroke-width="1.8"/>`;
      }
    }
    if (planetsForRing && planetsForRing.length) {
      planetsForRing.forEach(p => {
        const a = lonAngle(p.sid);
        const c = getCoords(planetR, a);
        const label = PCFG[p.p] ? PCFG[p.p].sym : p.tx;
        s += `<text x="${c.x}" y="${c.y}" class="ring-planet" fill="${color}">${label}${p.retro ? '℞' : ''}</text>`;
      });
    }
    return s;
  }
  svg += drawChakraHouseRing(R.houseLagnaIn, R.houseLagnaOut, lagnaSignIdx, '#c98b00');
  svg += drawChakraHouseRing(R.houseMoonIn, R.houseMoonOut, moonSignIdx, '#3060e0', natal.filter(p => !p.isAsc));
  svg += drawChakraHouseRing(R.houseSunIn, R.houseSunOut, sunSignIdx, '#e0700a', natal.filter(p => !p.isAsc));

  // ══ Rashi ring: sign name, element/quality, house number relative to chosen reference ══
  for (let i = 0; i < 12; i++) {
    const a0 = signAngle(i);
    const mid = a0 + w / 2;
    const houseNum = ((i - refSignIdx + 12) % 12) + 1;
    const isRef = (i === refSignIdx);
    const rashiTip = `${SIGNS[i]}\nLord: ${SIGN_LORD_NAMES[i]}\nElement: ${signElement(i)}\nQuality: ${signQuality(i)}\nHouse (from ${refLabel}): ${houseNum}`;
    svg += `<g><title>${rashiTip}</title>`;
    const p1 = getCoords(R.rashiIn, a0), p2 = getCoords(R.vargaOut, a0);
    svg += `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" class="segBold"/>`;
    if (isRef) {
      const arc1 = getCoords(R.rashiIn, a0), arc2 = getCoords(R.rashiIn, a0 + w);
      svg += `<path d="M ${arc1.x} ${arc1.y} A ${R.rashiIn} ${R.rashiIn} 0 0 0 ${arc2.x} ${arc2.y}" fill="none" stroke="#c98b00" stroke-width="2.4"/>`;
    }
    let cp = getCoords(80, mid);
    svg += `<text x="${cp.x}" y="${cp.y - 8}" class="rashi-name">${SIGNS[i]}</text>`;
    svg += `<text x="${cp.x}" y="${cp.y + 2}" class="rashi-sub">${signElement(i)} · ${signQuality(i)}</text>`;
    cp = getCoords(102, mid);
    svg += `<text x="${cp.x}" y="${cp.y + 3}" class="house-num">${houseNum}${isRef ? ' ✦' : ''}</text>`;
    svg += `</g>`;
  }

  // ══ Nakshatra ring + Nakshatra-Lord ring (27 divisions each) ══
  if (showNak) {
    const nakW = -(360 / 27);
    for (let i = 0; i < 27; i++) {
      const a0 = chartStartAngle + i * nakW;
      const mid = a0 + nakW / 2;
      const meta = NAK_META[i] || {};
      const spanStart = (i * (360 / 27)).toFixed(2), spanEnd = ((i + 1) * (360 / 27)).toFixed(2);
      const tip = `${NAK_NAMES[i]} Nakshatra\nDeity: ${meta.deity || '-'}\nLord: ${nakLordOf(i)}\nGana: ${meta.gana || '-'}\nNature: ${meta.nature || '-'}\nSpan: ${spanStart}°–${spanEnd}° sidereal`;
      svg += `<g>`;
      svg += `<title>${tip}</title>`;
      const p1 = getCoords(R.nakIn, a0), p2 = getCoords(R.nlOut, a0);
      svg += `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" class="seg"/>`;
      let cp = getCoords((R.nakIn + R.nakOut) / 2 - 4, mid);
      const shortNak = NAK_NAMES[i].length > 7 ? NAK_NAMES[i].slice(0, 6) + '…' : NAK_NAMES[i];
      svg += `<text x="${cp.x}" y="${cp.y + 2}" class="nak-name" transform="rotate(${mid + 90} ${cp.x} ${cp.y})">${shortNak}</text>`;
      cp = getCoords((R.nakIn + R.nakOut) / 2 + 7, mid);
      const shortDeity = meta.deity && meta.deity.length > 10 ? meta.deity.slice(0, 9) + '…' : (meta.deity || '');
      svg += `<text x="${cp.x}" y="${cp.y + 2}" class="nak-deity" transform="rotate(${mid + 90} ${cp.x} ${cp.y})">${shortDeity}</text>`;
      cp = getCoords((R.nlIn + R.nlOut) / 2, mid);
      svg += `<text x="${cp.x}" y="${cp.y + 2}" class="nl-name" transform="rotate(${mid + 90} ${cp.x} ${cp.y})">${nakLordOf(i)}</text>`;
      svg += `</g>`;
    }
  }

  // ══ Navamsa ring: 108 padas (9 per sign); each labeled with its navamsa rashi (1-12);
  //    the Vargottama pada is highlighted gold ══
  /* if (showVarga){
    const padaW = w/9; // angular width of one pada/amsa (3°20')
    let padaCount = 0;
    for (let s=0;s<12;s++){
      const vAmsa=vargottamaAmsaNum(s);
      for (let k=0;k<9;k++){
        padaCount++;
        const a=signAngle(s)+k*padaW;
        const aMid=a+padaW/2;
        const navSign = navamsaSignOf(s,k);
        const rashiNum = navSign+1;
        const isV=(k+1)===vAmsa;
        const p1=getCoords(R.vargaIn,a), p2=getCoords(R.vargaOut,a);
        const padaTip = `${SIGNS[s]} pada ${k+1}/9 (global pada ${padaCount}/108)\nNavamsa falls in: ${SIGNS[navSign]} (Rashi ${rashiNum})${isV?'\n★ Vargottama':''}`;
        svg += `<g><title>${padaTip}</title>`;
        svg += `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" class="${isV?'varga-tick-v':'varga-tick'}"/>`;
        const cp=getCoords((R.vargaIn+R.vargaOut)/2, aMid);
        svg += `<text x="${cp.x}" y="${cp.y+1.6}" class="${isV?'varga-num-v':'varga-num'}" transform="rotate(${aMid+90} ${cp.x} ${cp.y})">${rashiNum}</text>`;
        svg += `</g>`;
      }
    }
  } */

  let chakraSpecialNavFilter = 'all'; // 'all' | '91st' | '64th_asc' | '64th_moon' | '88th' | 'pushkara' | 'vargottama'

  if (qs('chakraSpecialNavSel')) qs('chakraSpecialNavSel').addEventListener('change', (e) => {
    chakraSpecialNavFilter = e.target.value;
    renderAll();
  });

  // SVG Rendering Engine for 108-pada Navamsha Ring:
  if (showVarga) {
    const padaW = w / 9; // 3°20' per pada
    let padaCount = 0;

    const ascSid = (opts && opts.ascSid !== undefined) ? opts.ascSid : (window.BIRTH_ASC ? window.BIRTH_ASC.sid : 0);
    const moonSid = (opts && opts.moonSid !== undefined) ? opts.moonSid : (window.BIRTH_PLANETS && window.BIRTH_PLANETS.Moon ? window.BIRTH_PLANETS.Moon.sid : null);

    // 64th Navamsha from Ascendant (210° from Lagna)
    const lon64Asc = fix360(ascSid + 210);
    const s64Asc = Math.floor(lon64Asc / 30) % 12;
    const k64Asc = Math.floor((lon64Asc % 30) / (30 / 9)) % 9;

    // 64th Navamsha from Moon (210° from Moon)
    let s64Moon = -1, k64Moon = -1;
    if (moonSid !== null && moonSid !== undefined) {
      const lon64Moon = fix360(moonSid + 210);
      s64Moon = Math.floor(lon64Moon / 30) % 12;
      k64Moon = Math.floor((lon64Moon % 30) / (30 / 9)) % 9;
    }

    // 88th Navamsha (290° from Lagna)
    const lon88 = fix360(ascSid + 290);
    const s88 = Math.floor(lon88 / 30) % 12;
    const k88 = Math.floor((lon88 % 30) / (30 / 9)) % 9;

    // 91st Navamsha - Income Source (300° from Lagna)
    const lon91 = fix360(ascSid + 300);
    const s91 = Math.floor(lon91 / 30) % 12;
    const k91 = Math.floor((lon91 % 30) / (30 / 9)) % 9;

    for (let s = 0; s < 12; s++) {
      const vAmsa = vargottamaAmsaNum(s);
      for (let k = 0; k < 9; k++) {
        padaCount++;
        const a = signAngle(s) + k * padaW;
        const aMid = a + padaW / 2;
        const navSign = navamsaSignOf(s, k);
        const rashiNum = navSign + 1;

        const isV = (k + 1) === vAmsa;
        const is64A = (s === s64Asc && k === k64Asc);
        const is64M = (s === s64Moon && k === k64Moon);
        const is88 = (s === s88 && k === k88);
        const is91 = (s === s91 && k === k91);
        const isPushkara = (
          ([0, 4, 8].includes(s) && (k === 6 || k === 8)) ||
          ([1, 5, 9].includes(s) && (k === 2 || k === 4)) ||
          ([2, 6, 10].includes(s) && (k === 5 || k === 7)) ||
          ([3, 7, 11].includes(s) && (k === 0 || k === 2))
        );

        const filter = chakraSpecialNavFilter || 'all';
        const showThisV = isV && (filter === 'all' || filter === 'vargottama');
        const showThis64A = is64A && (filter === 'all' || filter === '64th_asc');
        const showThis64M = is64M && (filter === 'all' || filter === '64th_moon');
        const showThis88 = is88 && (filter === 'all' || filter === '88th');
        const showThis91 = is91 && (filter === 'all' || filter === '91st');
        const showThisPush = isPushkara && (filter === 'all' || filter === 'pushkara');

        const isSpecial = showThisV || showThis64A || showThis64M || showThis88 || showThis91 || showThisPush;

        let tags = [];
        if (isV) tags.push('★ Vargottama (Same sign in D1 & D9)');
        if (is91) tags.push('💰 91st Navamsha (Income Source - Primary wealth/gain activator)');
        if (is64A) tags.push('⚠ 64th Navamsha from Ascendant (Khar / Sensitive Transformation Point)');
        if (is64M) tags.push('⚠ 64th Navamsha from Moon (Khar / Mind Transformation Point)');
        if (is88) tags.push('🎯 88th Navamsha (Ashtashiti - Career Caution Zone)');
        if (isPushkara) tags.push('✦ Pushkara Navamsha (Nourishing / Auspicious Blessing Zone)');

        const occPlanets = natal.filter(p => !p.isAsc && Math.floor(fix360(p.sid) / 30) === s && Math.floor((fix360(p.sid) % 30) / (30 / 9)) === k);
        const occStr = occPlanets.length ? `\nOccupied by: ${occPlanets.map(p => p.p + ' (' + (fix360(p.sid) % 30).toFixed(2) + '°)').join(', ')}` : '';

        const padaTip = `${SIGNS[s]} pada ${k + 1}/9 (global pada ${padaCount}/108)\nNavamsa falls in: ${SIGNS[navSign]} (Rashi ${rashiNum})${tags.length ? '\n' + tags.join('\n') : ''}${occStr}`;

        let customColor = null, badgeLabel = null;
        if (showThis91) { customColor = '#00DD77'; badgeLabel = '91'; }
        else if (showThis64A) { customColor = '#FF4477'; badgeLabel = '64A'; }
        else if (showThis64M) { customColor = '#FF9F43'; badgeLabel = '64M'; }
        else if (showThis88) { customColor = '#E11D48'; badgeLabel = '88'; }
        else if (showThisPush) { customColor = '#2AFFCC'; badgeLabel = 'P'; }
        else if (showThisV) { customColor = '#c98b00'; badgeLabel = '★'; }

        svg += `<g><title>${padaTip}</title>`;
        if (customColor) {
          const p1 = getCoords(R.vargaIn, a), p2 = getCoords(R.vargaOut, a);
          svg += `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${customColor}" stroke-width="${isSpecial ? '2' : '1'}"/>`;
          const cp = getCoords((R.vargaIn + R.vargaOut) / 2, aMid);
          const dispText = badgeLabel ? badgeLabel : rashiNum;
          svg += `<text x="${cp.x}" y="${cp.y + 1.6}" font-size="${badgeLabel ? '4.8px' : '6.2px'}" font-weight="800" fill="${customColor}" text-anchor="middle" transform="rotate(${aMid + 90} ${cp.x} ${cp.y})">${dispText}</text>`;
        } else {
          const p1 = getCoords(R.vargaIn, a), p2 = getCoords(R.vargaOut, a);
          svg += `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" class="varga-tick"/>`;
          const cp = getCoords((R.vargaIn + R.vargaOut) / 2, aMid);
          svg += `<text x="${cp.x}" y="${cp.y + 1.6}" class="varga-num" transform="rotate(${aMid + 90} ${cp.x} ${cp.y})">${rashiNum}</text>`;
        }
        svg += `</g>`;
      }
    }
  }


  svg += `<circle cx="0" cy="0" r="${R.outer}" class="ring" style="stroke:#333;stroke-width:1.2;"/>`;
  // ══ Vedic Aspects (Drishti) — chords between an aspecting planet and every sign it aspects ══
  const aspectList = []; // collected for the legend / details panel caller
  if (showAspects) {
    const anchorR = R.rashiIn + 14; // inner band so lines stay clear of the rashi-ring text
    natal.filter(p => !p.isAsc).forEach(p => {
      const steps = ASPECT_STEPS[p.p]; if (!steps) return;
      const srcAngle = lonAngle(p.sid);
      const src = getCoords(anchorR, srcAngle);
      const col = PCFG[p.p] ? PCFG[p.p].color : '#8a5cff';
      steps.forEach(step => {
        const targetSign = (p.sn + step) % 12;
        const targetMid = signAngle(targetSign) + w / 2;
        const dst = getCoords(anchorR, targetMid);
        const isSeventh = (step === 6);
        aspectList.push({ from: p.p, toSign: SIGNS[targetSign], houseOffset: step + 1 });
        svg += `<line x1="${src.x}" y1="${src.y}" x2="${dst.x}" y2="${dst.y}" stroke="${col}" stroke-width="${isSeventh ? 0.9 : 1.3}" stroke-opacity="0.55" ${isSeventh ? '' : 'stroke-dasharray="3,2"'}/>`;
        svg += `<circle cx="${dst.x}" cy="${dst.y}" r="2.1" fill="${col}" fill-opacity="0.8"/>`;
      });
    });
  }
  // ══ Transit planets (toggle) ══
  if (showTransit && transit && transit.length) {
    transit.forEach(p => {
      const a = lonAngle(p.sid);
      const tTip = `${p.p} (transit)${p.retro ? ' ℞ Retrograde' : ''}\n${SIGNS[p.sn]} ${fmtDeg(fix360(p.sid) % 30)} · House ${p.house}\nNakshatra: ${p.nak || '-'} Pada ${p.pada || '-'}\nNak. Lord: ${p.nl || '-'}  Sub Lord: ${p.sl || '-'}`;
      svg += `<g><title>${tTip}</title>`;
      let c = getCoords((R.transitIn + R.transitOut) / 2 - 6, a);
      svg += `<text x="${c.x}" y="${c.y}" class="planet-t">${p.tx}${p.retro ? '℞' : ''}</text>`;
      c = getCoords((R.transitIn + R.transitOut) / 2 + 9, a);
      svg += `<text x="${c.x}" y="${c.y}" class="planet-t-deg">${fmtDeg(fix360(p.sid) % 30)}</text>`;
      svg += `</g>`;
    });
  }

  // ══ Natal planets (symbol/abbrev + degree + retrograde) ══
  natal.forEach(p => {
    const a = lonAngle(p.sid);
    const col = PCFG[p.p] ? PCFG[p.p].color : '#c0392b';
    const nTip = p.isAsc
      ? `Ascendant (Lagna)\n${SIGNS[p.sn]} ${fmtDeg(fix360(p.sid) % 30)}`
      : `${p.p}${p.retro ? ' ℞ Retrograde' : ''}\n${SIGNS[p.sn]} ${fmtDeg(fix360(p.sid) % 30)} · House ${p.house}\nNakshatra: ${p.nak || '-'} Pada ${p.pada || '-'}\nDeity: ${nakDeityOf(determineNakshatra(p.sid).idx)}\nNak. Lord: ${p.nl || '-'}  Sub Lord: ${p.sl || '-'}`;
    svg += `<g><title>${nTip}</title>`;
    let c = getCoords((R.natalIn + R.natalOut) / 2 - 10, a);
    const label = p.isAsc ? 'Asc' : (PCFG[p.p] ? PCFG[p.p].sym : p.tx);
    svg += `<text x="${c.x}" y="${c.y}" class="planet" style="fill:${p.isAsc ? '#c98b00' : col};">${label}${p.retro ? '℞' : ''}</text>`;
    if (!p.isAsc) {
      c = getCoords((R.natalIn + R.natalOut) / 2 + 13, a);
      svg += `<text x="${c.x}" y="${c.y}" class="planet-deg">${fmtDeg(fix360(p.sid) % 30)}</text>`;
    }
    svg += `</g>`;
  });

  // ══ Center ══
  svg += `<text x="0" y="-3" class="om-symbol" style="font-size:15px;">ॐ</text>`;
  svg += `<text x="0" y="10" class="ref-label" style="font-size:5.6px;">${refLabel}</text>`;

  // ══ Legend for the three Sudarshan Chakra house-rings ══
  svg += `<text x="-90" y="284" class="chakra-legend" fill="#c98b00">● Lagna (inner)</text>`;
  svg += `<text x="0" y="284" class="chakra-legend" fill="#3060e0">● Chandra (mid)</text>`;
  svg += `<text x="90" y="284" class="chakra-legend" fill="#e0700a">● Surya (outer)</text>`;
  // ══ Always-on ASC / MOON / SUN outer-ring pointers ══
  // Shown regardless of the chosen reference chart, so you can see all three
  // lagna points (Ascendant, Chandra Lagna, Surya Lagna) at a glance.
  const keyPoints = [];
  const ascNat = natal.find(p => p.isAsc);
  if (ascNat) keyPoints.push({ label: 'ASC', sid: ascNat.sid, col: '#c98b00' });
  const moonNat = natal.find(p => p.p === 'Moon');
  if (moonNat) keyPoints.push({ label: 'MOON', sid: moonNat.sid, col: '#4d7dff' });
  const sunNat = natal.find(p => p.p === 'Sun');
  if (sunNat) keyPoints.push({ label: 'SUN', sid: sunNat.sid, col: '#ff8c1a' });
  keyPoints.forEach(kp => {
    const a = lonAngle(kp.sid);
    const p1 = getCoords(R.outer, a), p2 = getCoords(R.outer + 10, a);
    svg += `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${kp.col}" stroke-width="2.2"/>`;
    const tp = getCoords(R.outer + 22, a);
    svg += `<text x="${tp.x}" y="${tp.y}" font-size="7.5" font-weight="800" fill="${kp.col}" text-anchor="middle" transform="rotate(${a + 90} ${tp.x} ${tp.y})">${kp.label}</text>`;
  });
  svg += `</svg>`;
  window._lastChakraAspects = aspectList;
  return svg;
}

// Builds the HTML details panel (exact degrees / nakshatra / lords) shown below the wheel
function renderChakraDetailsPanel(built) {
  const el = document.getElementById('chakraDetailsPanel');
  if (!el) return;
  if (!built || !built.natal || !built.natal.length) { el.style.display = 'none'; return; }
  el.style.display = 'grid';
  let rows = '';
  built.natal.forEach(p => {
    if (p.isAsc) {
      rows += `<div class="cd-row cd-natal"><b>Ascendant</b><br>${SIGNS[p.sn]} ${fmtDeg(fix360(p.sid) % 30)} · Nav.Rashi ${navamshaRashiNum(p.sid)} (${navamshaRashiName(p.sid)})</div>`;
      return;
    }
    rows += `<div class="cd-row cd-natal"><b>${p.p}</b> ${p.retro ? '℞' : ''}<br>${SIGNS[p.sn]} ${fmtDeg(fix360(p.sid) % 30)} · H${p.house}<br>${p.nak || ''} Pd${p.pada || ''} (${nakDeityOf(determineNakshatra(p.sid).idx)}) · Nav.Rashi ${navamshaRashiNum(p.sid)} (${navamshaRashiName(p.sid)}) · NL:${p.nl || ''} SL:${p.sl || ''}</div>`;
  });
  if (chakraShowTransit && built.transit && built.transit.length) {
    built.transit.forEach(p => {
      rows += `<div class="cd-row cd-transit"><b>${p.p} (transit)</b> ${p.retro ? '℞' : ''}<br>${SIGNS[p.sn]} ${fmtDeg(fix360(p.sid) % 30)} · H${p.house}<br>${p.nak || ''} Pd${p.pada || ''} (${nakDeityOf(determineNakshatra(p.sid).idx)}) · Nav.Rashi ${navamshaRashiNum(p.sid)} (${navamshaRashiName(p.sid)}) · NL:${p.nl || ''} SL:${p.sl || ''}</div>`;
    });
  }
  if (chakraShowAspects && window._lastChakraAspects && window._lastChakraAspects.length) {
    const byPlanet = {};
    window._lastChakraAspects.forEach(a => { (byPlanet[a.from] = byPlanet[a.from] || []).push(`${a.toSign} (${a.houseOffset}th)`); });
    Object.entries(byPlanet).forEach(([pl, list]) => {
      rows += `<div class="cd-row" style="border-left:3px solid #8a5cff;"><b>☍ ${pl} aspects</b><br>${list.join(', ')}</div>`;
    });
  }
  el.innerHTML = rows;
}
function GetDivisionalSign2(degrees, division) {
  let SignNum = Math.floor(degrees / 30); let SignDeg = degrees % 30;
  let DivSize, StartSign, SignOdd; let iDiv = 0;
  switch (division) {
    case "D1-Rashi": return SignNum + 1;
    case "D2-Hora": SignOdd = (SignNum + 1) % 2; return SignOdd === 1 ? (SignDeg > 15.0 ? 4 : 5) : (SignDeg > 15.0 ? 5 : 4);
    case "D3-Dreshkana": DivSize = 10; iDiv = Math.floor(SignDeg / DivSize); StartSign = [0, 4, 8]; return (SignNum + StartSign[iDiv]) % 12 + 1;
    case "D4-Chaturtamsa": DivSize = 7.5; iDiv = Math.floor(SignDeg / DivSize); StartSign = [0, 3, 6, 9]; return (SignNum + StartSign[iDiv]) % 12 + 1;
    case "D7-Saptamsa": DivSize = 30.0 / 7.0; iDiv = Math.floor(SignDeg / DivSize); SignOdd = (SignNum + 1) % 2; StartSign = SignOdd ? SignNum : (SignNum + 6) % 12; return (StartSign + iDiv) % 12 + 1;
    //case "D9-Navamsa": 
    //    DivSize = 30.0 / 9.0; 
    //   iDiv = Math.floor(SignDeg / DivSize); 
    //   StartSign = (SignNum * 9) % 12; 
    //   return (StartSign + iDiv) % 12 + 1;
    case "D9-Navamsa":
      DivSize = 30.0 / 9.0;
      iDiv = Math.floor(SignDeg / DivSize);
      // Explicit start signs for D9: 0=Aries, 9=Cap, 6=Libra, 3=Cancer
      const d9Starts = [0, 9, 6, 3, 0, 9, 6, 3, 0, 9, 6, 3];
      StartSign = d9Starts[SignNum];
      return (StartSign + iDiv) % 12 + 1;
    case "D10-Dasamsa": DivSize = 3.0; iDiv = Math.floor(SignDeg / DivSize); SignOdd = (SignNum + 1) % 2; StartSign = SignOdd ? SignNum : (SignNum + 8) % 12; return (StartSign + iDiv) % 12 + 1;
    case "D12-Dwadasamsa": DivSize = 2.5; iDiv = Math.floor(SignDeg / DivSize); StartSign = SignNum; return (StartSign + iDiv) % 12 + 1;
    case "D16-Shodashamsa": DivSize = 1.875; iDiv = Math.floor(SignDeg / DivSize); const signTypeD16 = (SignNum % 3 === 0) ? 'movable' : ((SignNum % 3 === 1) ? 'fixed' : 'dual'); if (signTypeD16 === 'movable') StartSign = 0; else if (signTypeD16 === 'fixed') StartSign = 4; else StartSign = 8; return (StartSign + iDiv) % 12 + 1;
    case "D20-Vimsamsa": DivSize = 1.5; iDiv = Math.floor(SignDeg / DivSize); const signTypeD20 = (SignNum % 3 === 0) ? 'movable' : ((SignNum % 3 === 1) ? 'fixed' : 'dual'); if (signTypeD20 === 'movable') StartSign = 0; else if (signTypeD20 === 'fixed') StartSign = 8; else signTypeD20 === 'dual' ? StartSign = 4 : StartSign = 0; return (StartSign + iDiv) % 12 + 1;
    case "D24-ChaturVimshamsha": DivSize = 1.25; iDiv = Math.floor(SignDeg / DivSize); SignOdd = (SignNum + 1) % 2; StartSign = SignOdd ? 4 : 3; return (StartSign + iDiv) % 12 + 1;
    case "D30-Trimshamsha": SignOdd = (SignNum + 1) % 2; if (SignOdd) { if (SignDeg < 5) return 1; else if (SignDeg < 10) return 11; else if (SignDeg < 18) return 9; else if (SignDeg < 25) return 3; else return 7; } else { if (SignDeg < 5) return 2; else if (SignDeg < 12) return 6; else if (SignDeg < 20) return 12; else if (SignDeg < 25) return 10; else return 8; }
    case "D60-Shastiamsha": DivSize = 0.5; iDiv = Math.floor(SignDeg / DivSize); StartSign = SignNum; return (StartSign + iDiv) % 12 + 1;
    default: return SignNum + 1;
  }
}


function determineNakshatra(longitude) {
  longitude = fix360(longitude);
  const nakshatraSpan = (13 + 20 / 60);
  const padaSpan = nakshatraSpan / 4.0;
  const nakshatraIndex = Math.floor(longitude / nakshatraSpan) % 27;
  const nakName = NAK_NAMES[nakshatraIndex] || "Unknown";
  const nakLord = nakLordOf(nakshatraIndex);
  const pada = Math.floor((longitude % nakshatraSpan) / padaSpan) + 1;
  return { name: nakName, lord: nakLord, pada: pada, idx: nakshatraIndex };
}
function getPlanetDisplayDetails(planet, chartData) {
  let symbolTspan = "";
  let fontWeight = "normal";
  let combustTspan = "";
  if (planet.tx === 'Lg') return { symbolTspan, fontWeight, combustTspan };
  if (planet.combust) combustTspan = "<tspan class='planet-combust' style='fill:orange;'>(c)</tspan>";
  if (planet.status && planet.status.includes('Exalt')) { symbolTspan = "<tspan class='planet-dignity' style='fill:green;'>↑</tspan>"; }
  if (planet.status && planet.status.includes('Debil')) { symbolTspan = "<tspan class='planet-dignity' style='fill:red;'>↓</tspan>"; }
  if (planet.status && planet.status.includes('Own')) { fontWeight = "bold"; }
  return { symbolTspan, fontWeight, combustTspan };
}

function getPlanetSlotsForBhava(bhavaNum, baseX, baseY, colWidth, blockHeight) {
  const slotConfigs = {
    1: [{ x: baseX, y: baseY }, { x: baseX - colWidth, y: baseY }, { x: baseX + colWidth, y: baseY }],
    4: [{ x: baseX - colWidth * 1.7, y: baseY + blockHeight * 0.3 }, { x: baseX - colWidth * 3.3, y: baseY + blockHeight * 0.3 }],
    7: [{ x: baseX, y: baseY + blockHeight * 2.3 }, { x: baseX - colWidth, y: baseY + blockHeight * 2.3 }],
    10: [{ x: baseX + colWidth * 1.7, y: baseY + blockHeight * 0.3 }, { x: baseX + colWidth * 3.3, y: baseY + blockHeight * 0.3 }]
  };
  return slotConfigs[bhavaNum] || [{ x: baseX, y: baseY }, { x: baseX - colWidth, y: baseY }, { x: baseX + colWidth, y: baseY }];
}

function Writesvg(chartData, note, showAshtakavarga = false) {
  if (!Array.isArray(chartData) || chartData.length === 0) return "";
  const lagnaSign = chartData.find(p => p.id === 0)?.sign || chartData[0].sign;
  const W = 300, H = 300;
  const midX = W / 2, midY = H / 2;
  let svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="background-color:transparent; font-family: Arial, sans-serif;">`;
  svg += `<style> .planet-text-symbol { font-size: 8px; text-anchor: middle; fill: var(--text, #2c3e50); } .planet-retro { font-size: 6px; fill: var(--rose, red); font-weight: bold; } .planet-degree { font-size: 6px; fill: var(--muted, #555); text-anchor: middle; } .rashi-num { font-size: 10.5px; fill: var(--gold, #A67C00); text-anchor: middle; font-weight: bold; opacity:0.6; } .house-polygon { stroke: var(--border3, #333); stroke-width: 1; fill: none; } .chart-note { font-size: 9px; fill: var(--muted, #888); text-anchor: middle; } </style>`;
  // BUGFIX: `note` (e.g. "Varshaphala 2026") was accepted as a parameter
  // but never actually drawn anywhere in this function — the wheel
  // itself carried no visible label. Matters whenever more than one
  // chart/year is on screen or the SVG is saved/shared on its own.
  if (note) {
    const escapedNote = String(note).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    svg += `<text x="${midX}" y="${H - 6}" class="chart-note">${escapedNote}</text>`;
  }

  // Simple Diamond drawing
  svg += `<rect x="0" y="0" width="${W}" height="${H}" class="house-polygon" />`;
  svg += `<line x1="0" y1="0" x2="${W}" y2="${H}" stroke="#333" />`;
  svg += `<line x1="${W}" y1="0" x2="0" y2="${H}" stroke="#333" />`;
  svg += `<line x1="${midX}" y1="0" x2="${W}" y2="${midY}" stroke="#333" />`;
  svg += `<line x1="${W}" y1="${midY}" x2="${midX}" y2="${H}" stroke="#333" />`;
  svg += `<line x1="${midX}" y1="${H}" x2="0" y2="${midY}" stroke="#333" />`;
  svg += `<line x1="0" y1="${midY}" x2="${midX}" y2="0" stroke="#333" />`;

  const cellTextCoords = [null,
    { rashiX: midX, rashiY: midY - 20, pX: midX, pY: midY - 40 },
    { rashiX: 40, rashiY: 40, pX: 40, pY: 20 },
    { rashiX: 20, rashiY: midY - 40, pX: 20, pY: midY - 55 },
    { rashiX: 40, rashiY: H - 40, pX: 40, pY: H - 60 },
    { rashiX: midX, rashiY: H - 20, pX: midX, pY: H - 40 },
    { rashiX: W - 40, rashiY: H - 40, pX: W - 40, pY: H - 60 },
    { rashiX: W - 20, rashiY: midY, pX: W - 20, pY: midY - 15 },
    { rashiX: W - 40, rashiY: 40, pX: W - 40, pY: 20 },
    { rashiX: midX - 40, rashiY: midY, pX: midX - 40, pY: midY + 15 },
    { rashiX: midX, rashiY: midY + 40, pX: midX, pY: midY + 55 },
    { rashiX: midX + 40, rashiY: midY - 40, pX: midX + 40, pY: midY - 25 },
    { rashiX: midX, rashiY: midY - 40, pX: midX, pY: midY - 55 }
  ];

  for (let bhavaNum = 1; bhavaNum <= 12; bhavaNum++) {
    const coord = cellTextCoords[bhavaNum];
    if (!coord) continue;
    const rashiNum = ((lagnaSign + bhavaNum - 2) % 12) + 1;
    svg += `<text x="${coord.rashiX}" y="${coord.rashiY}" class="rashi-num">${rashiNum}</text>`;

    let planetsInBhava = chartData.filter(p => p.bhava === bhavaNum);
    const totalYSpace = (planetsInBhava.length - 1) * 10;
    const startYOff = - (totalYSpace / 2);

    planetsInBhava.forEach((p, idx) => {
      const yOff = startYOff + (idx * 10);
      const details = (typeof getPlanetDisplayDetails === 'function') ? getPlanetDisplayDetails(p, chartData) : { symbolTspan: '', combustTspan: '', fontWeight: 'normal' };
      const fillColor = p.customColor ? `fill:${p.customColor};` : '';
      svg += `<text x="${coord.pX}" y="${coord.pY + yOff}" class="planet-text-symbol" style="font-weight:${details.fontWeight};${fillColor}">${p.tx}${details.symbolTspan}${details.combustTspan}</text>`;
    });
  }
  svg += '</svg>';
  return svg;
}

function renderSvgChart() {
  let basePlanets = window.BIRTH_PLANETS;
  let baseAsc = window.BIRTH_ASC;
  const data = [];

  if (showVarshaphala && VARSHA_CHART) {
    basePlanets = VARSHA_CHART.planets;
    baseAsc = VARSHA_CHART.asc;

    // Add Muntha
    data.push({ tx: 'Mu', sign: VARSHA_CHART.muntha.sn + 1, bhava: VARSHA_CHART.muntha.house, long: 0, customColor: '#FFD700', fontWeight: 'bold' });

    // Add Sahams if CALCULATE_SAHAMS is defined
    if (window.CALCULATE_SAHAMS) {
      const vPlanets = VARSHA_CHART.planets;
      const vAsc = VARSHA_CHART.asc.sid;

      const pDegs = {};
      for (const [k, v] of Object.entries(vPlanets)) {
        if (v && v.sid !== undefined) pDegs[k] = v.sid;
      }

      const sunHouse = vPlanets.Sun.house;
      const isDay = (sunHouse >= 7 && sunHouse <= 12);

      // Calculate Sahams using Varsha planets/asc
      const sahams = window.CALCULATE_SAHAMS(pDegs, vAsc, isDay, null);
      sahams.forEach(s => {
        const shortTx = s.slug || (s.name.length > 3 ? s.name.substring(0, 3) : s.name);
        data.push({ tx: shortTx, sign: s.signNum, bhava: s.house, long: s.degree, customColor: '#007BFF' });
      });
    }
  }

  if (baseAsc) {
    data.unshift({ tx: 'Lg', id: 0, sign: baseAsc.sn + 1, bhava: 1, long: baseAsc.sid });
  }
  if (basePlanets) {
    for (const [p, d] of Object.entries(basePlanets)) {
      data.push({ tx: p.substring(0, 2), tx1: p.substring(0, 2), sign: d.sn + 1, bhava: d.house, long: d.sid, combust: d.combust, status: d.status, retro: d.retro });
    }
  }
  const title = (showVarshaphala && VARSHA_CHART) ? `Varshaphala (${VARSHA_CHART.year})` : "D1 Chart";
  const svg = Writesvg(data, title);
  document.getElementById('svgChartContainer').innerHTML = svg;
}
// Independent annual-chart and Step 2 Step modules load before main.js;
// expose the actual functions they reference through window.*.
window.jd = jd;
window.norm360 = norm360;
window.computeAll = computeAll;
window.computeAsc = computeAsc;
window.birthJD = birthJD;
window.s2h = s2h;
window.getAyanamsa = getAyanamsa;
// Independent modules render charts AFTER their HTML is inserted into the DOM.
window.drawDChart = drawDChart;
window.Writesvg = Writesvg;
window.renderSvgChart = renderSvgChart;
window.loadProfile = loadProfile;
window.setDefaultProfile = setDefaultProfile;
window.deleteProfile = deleteProfile;

document.getElementById('btnBirthForm').addEventListener('click', () => {
  updateSavedProfilesList();
  document.getElementById('birthModal').classList.add('open');
  // Render the live preview for whatever is currently in the form
  setTimeout(() => { if (typeof updateBirthPreview === 'function') updateBirthPreview(); }, 50);
});

document.getElementById('saveBirthProfile').addEventListener('click', () => {
  const name = document.getElementById('fName').value || 'Native';
  const dateStr = document.getElementById('fDate').value;
  const timeStr = document.getElementById('fTime').value || '12:00';
  if (!dateStr) { alert('Enter date first'); return; }
  const data = {
    name, date: dateStr, time: timeStr,
    gender: document.getElementById('fGender')?.value || 'male',
    city: document.getElementById('fCity').value,
    lat: parseFloat(document.getElementById('fLat').value) || 0,
    lon: parseFloat(document.getElementById('fLon').value) || 0,
    utcOff: parseFloat(document.getElementById('fUtc').value) || 0,
    ayan: document.getElementById('fAyan').value,
    ephem: document.getElementById('fEphem').value,
    houseSystem: document.getElementById('fHouse').value,
    chartStyle: document.getElementById('fStyle').value
  };
  saveBirthProfile(data);
});

// ═══════════════════════════════════════════════════════════
//  EXPORT / IMPORT BIRTH DETAILS (as a standalone .json file)
// ═══════════════════════════════════════════════════════════
// Builds the exact same field shape saveBirthProfile()/loadProfile() use
// above, just written to/read from a downloadable file instead of
// localStorage — lets a birth profile be shared, backed up, or moved to
// another device/browser.
function buildBirthProfileData() {
  const dateStr = document.getElementById('fDate').value;
  if (!dateStr) return null;
  return {
    name: document.getElementById('fName').value || 'Native',
    date: dateStr,
    time: document.getElementById('fTime').value || '12:00',
    gender: document.getElementById('fGender')?.value || 'male',
    city: document.getElementById('fCity').value,
    lat: parseFloat(document.getElementById('fLat').value) || 0,
    lon: parseFloat(document.getElementById('fLon').value) || 0,
    utcOff: parseFloat(document.getElementById('fUtc').value) || 0,
    ayan: document.getElementById('fAyan').value,
    ephem: document.getElementById('fEphem').value,
    houseSystem: document.getElementById('fHouse').value,
    chartStyle: document.getElementById('fStyle').value
  };
}
function exportBirthProfile() {
  const data = buildBirthProfileData();
  if (!data) { alert('Enter date first'); return; }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = (data.name || 'birth-details').replace(/[^a-z0-9_\-]+/gi, '_');
  a.href = url;
  a.download = `${safeName}_birth_details.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
function applyImportedBirthProfile(p) {
  if (!p || !p.date) { alert('That file does not look like a valid birth-details export.'); return; }
  document.getElementById('fName').value = p.name || 'Native';
  document.getElementById('fDate').value = String(p.date).split('T')[0];
  document.getElementById('fTime').value = p.time || '12:00';
  if (document.getElementById('fGender')) document.getElementById('fGender').value = p.gender || 'male';
  document.getElementById('fCity').value = p.city || '';
  document.getElementById('fLat').value = p.lat ?? 0;
  document.getElementById('fLon').value = p.lon ?? 0;
  document.getElementById('fUtc').value = p.utcOff ?? 0;
  if (p.ayan) document.getElementById('fAyan').value = p.ayan;
  if (p.ephem) document.getElementById('fEphem').value = p.ephem;
  if (p.houseSystem) document.getElementById('fHouse').value = p.houseSystem;
  if (p.chartStyle) document.getElementById('fStyle').value = p.chartStyle;
  // Live-verify: render mini D1/D9 preview so you can check the data before applying it
  if (typeof updateBirthPreview === 'function') updateBirthPreview();
  const res = document.getElementById('calcResult');
  if (res) {
    res.style.display = 'block';
    res.innerHTML = `Imported birth data for ${p.name || 'Native'}. Click 'Calculate & Close' to update.`;
    res.style.color = 'var(--gold)';
  }
}
document.getElementById('btnExportBirth')?.addEventListener('click', exportBirthProfile);
document.getElementById('btnImportBirth')?.addEventListener('click', () => {
  document.getElementById('importBirthFile')?.click();
});
document.getElementById('importBirthFile')?.addEventListener('change', (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const data = JSON.parse(ev.target.result);
      applyImportedBirthProfile(data);
    } catch (err) {
      console.error('Failed to parse imported birth-details file:', err);
      alert('Could not read that file — make sure it is a birth-details JSON export.');
    }
  };
  reader.readAsText(file);
  e.target.value = ''; // allow re-importing the same file later
});

// ═══════════════════════════════════════════════════════════

//  BULK EXPORT / IMPORT — ALL SAVED PROFILES, AS ONE XML FILE
// ═══════════════════════════════════════════════════════════
// Same field shape as buildBirthProfileData()/loadProfile() above, just
// covering every profile in localStorage (getSavedProfiles()) instead of
// the single profile currently in the form — for backing up or moving a
// whole profile list between browsers/devices in one file.
const BIRTH_PROFILE_FIELDS = ['name', 'date', 'time', 'gender', 'city', 'lat', 'lon', 'utcOff', 'ayan', 'ephem', 'houseSystem', 'chartStyle', 'isDefault'];

function exportAllProfilesXML() {
  const profiles = getSavedProfiles();
  if (!profiles.length) { alert('No saved profiles to export yet.'); return; }
  const doc = document.implementation.createDocument('', '', null);
  const root = doc.createElement('birthProfiles');
  root.setAttribute('count', String(profiles.length));
  root.setAttribute('exportedAt', new Date().toISOString());
  profiles.forEach(p => {
    const el = doc.createElement('profile');
    BIRTH_PROFILE_FIELDS.forEach(field => {
      const child = doc.createElement(field);
      const val = p[field];
      // createTextNode escapes XML special characters automatically — no manual escaping needed.
      child.appendChild(doc.createTextNode(val === undefined || val === null ? '' : String(val)));
      el.appendChild(child);
    });
    root.appendChild(el);
  });
  doc.appendChild(root);

  const xmlStr = '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(doc);
  const blob = new Blob([xmlStr], { type: 'application/xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `jyotish_birth_profiles_${stamp}.xml`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function parseProfilesXML(xmlText) {
  const parser = new DOMParser();
  const xml = parser.parseFromString(xmlText, 'application/xml');
  if (xml.querySelector('parsererror')) throw new Error('Malformed XML');
  const profileEls = xml.querySelectorAll('birthProfiles > profile');
  const profiles = [];
  profileEls.forEach(el => {
    const p = {};
    BIRTH_PROFILE_FIELDS.forEach(field => {
      const node = el.querySelector(field);
      p[field] = node ? node.textContent : '';
    });
    p.lat = parseFloat(p.lat) || 0;
    p.lon = parseFloat(p.lon) || 0;
    p.utcOff = parseFloat(p.utcOff) || 0;
    p.isDefault = p.isDefault === 'true';
    if (p.date) profiles.push(p); // a profile needs at least a date to be usable
  });
  return profiles;
}

function importAllProfilesXML(xmlText) {
  let profiles;
  try {
    profiles = parseProfilesXML(xmlText);
  } catch (err) {
    console.error('Failed to parse imported XML:', err);
    alert('Could not read that file — make sure it is a valid Birth Profiles XML export.');
    return;
  }
  if (!profiles.length) { alert('No usable <profile> entries found in that XML file.'); return; }
  profiles.forEach(p => saveBirthProfile(p)); // saveBirthProfile() persists + refreshes the list for each
  alert(`Imported ${profiles.length} profile${profiles.length === 1 ? '' : 's'} into Saved Profiles.`);
}

document.getElementById('btnExportAllXml')?.addEventListener('click', exportAllProfilesXML);
document.getElementById('btnImportAllXml')?.addEventListener('click', () => {
  document.getElementById('importAllXmlFile')?.click();
});
document.getElementById('importAllXmlFile')?.addEventListener('change', (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => importAllProfilesXML(ev.target.result);
  reader.readAsText(file);
  e.target.value = ''; // allow re-importing the same file later
});

// ═══════════════════════════════════════════════════════════

//  RENDER ALL
// ═══════════════════════════════════════════════════════════
function updateRange() {
  const s = new Date(centerDate.getTime() - winDays / 2 * 864e5);
  const e = new Date(centerDate.getTime() + winDays / 2 * 864e5);
  document.getElementById('rangeLabel').textContent = fmtFull(s) + ' – ' + fmtFull(e);
}

let lastRenderedYogaKey = null;
function renderAll() {
  if (pendingChartRender !== null) { cancelAnimationFrame(pendingChartRender); pendingChartRender = null; }
  window.HIT_PANEL?.invalidateIfChanged();
  if (showVarshaphala && window.VARSHAPHALA && (!VARSHA_CHART || VARSHA_CHART.year !== centerDate.getFullYear())) {
    VARSHA_CHART = window.VARSHAPHALA.castAnnualChart(centerDate.getFullYear());
    window.VARSHA_CHART = VARSHA_CHART;
  }
  if (CURRENT_DIV === 1) calculateCharkarakas();
  updateRange();

  const chakraDateDisp = document.getElementById('chakraTransitDateDisp');
  if (chakraDateDisp && centerDate) {
    chakraDateDisp.textContent = centerDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  if (showChakra) {
    const built = buildChakraData(chakraRefMode);
    const cc = document.getElementById('chakraContainer');
    if (cc) {
      cc.innerHTML = wrapChakraZoomable(generateChakraChartSVG(built, {
        showTransit: chakraShowTransit, showNak: chakraShowNak, showVarga: chakraShowVarga, showAspects: chakraShowAspects
      }));
      initChakraZoom('chakraContainer');
    }
    const dp = document.getElementById('chakraDetailsPanel');
    if (dp) dp.style.display = 'grid';
    renderChakraDetailsPanel(built);
  } else if (useSvgChart) renderSvgChart();
  else drawDChart('dchartCanvas');
  drawMainChart();
  renderDashaTransitPanel();
  renderSahdharmPanel();
  renderMoneyGainTrail();

  // ═══ YOGA ANALYSIS ═══
  // Calculate and display all yogas in the birth chart (D1)
  const yogaKey = BIRTH_PLANETS && BIRTH_ASC ? JSON.stringify([BIRTH_PLANETS,BIRTH_ASC,window.CURRENT_HOUSES,CURRENT_DIV,BIRTH.ayan,BIRTH.ephem,window.NODE_MODE,!!window.sweLoaded]) : null;
  if (yogaKey && yogaKey !== lastRenderedYogaKey && typeof detectAllYogasInChart === 'function') {
    try {
      const birthChart = {
        planets: BIRTH_PLANETS,
        houses: window.CURRENT_HOUSES || {},
        asc: BIRTH_ASC
      };

      // Detect D1 Yogas
      const yogasD1 = detectAllYogasInChart(birthChart, 'D1');

      // Detect D9 Yogas (Navamsa)
      let yogasD9 = [];
      try {
        // Full D9 chart (sn / sign / deg / house / status per planet) so yoga evaluators work on real data
        let birthChartD9;
        if (typeof calculateDivisionalChartPlanets === 'function' && typeof calculateDivisionalLagna === 'function') {
          const d1Asc = Number.isFinite(BIRTH_ASC.sid)
            ? Object.assign({}, BIRTH_ASC, { sn: Math.floor((((BIRTH_ASC.sid % 360) + 360) % 360) / 30), deg: (((BIRTH_ASC.sid % 360) + 360) % 360) % 30 })
            : BIRTH_ASC;
          birthChartD9 = {
            planets: calculateDivisionalChartPlanets(BIRTH_PLANETS, 9, d1Asc),
            houses: window.CURRENT_HOUSES || {},
            asc: calculateDivisionalLagna(d1Asc, 9)
          };
          birthChartD9.__label = 'D9';
        } else {
          const asc9Lon = (BIRTH_ASC.sid * 9) % 360;
          const asc9SignIdx = Math.floor(asc9Lon / 30);
          const d9Planets = {};
          for (const [p, d] of Object.entries(BIRTH_PLANETS)) {
            const d9Lon = (d.sid * 9) % 360;
            const pSignIdx = Math.floor(d9Lon / 30);
            const house = ((pSignIdx - asc9SignIdx + 12) % 12) + 1;
            d9Planets[p] = { sid: d9Lon, longitude: d9Lon, sn: pSignIdx, deg: d9Lon % 30, house: house };
          }
          birthChartD9 = { planets: d9Planets, houses: window.CURRENT_HOUSES || {}, asc: { sid: asc9Lon, longitude: asc9Lon, sn: asc9SignIdx, deg: asc9Lon % 30 } };
        }
        yogasD9 = detectAllYogasInChart(birthChartD9, 'D9');
      } catch (e) { }

      // Combine only DETECTED yogas from all charts
      const combinedDetected = [
        ...yogasD1.filter(y => y.detected),
        ...yogasD9.filter(y => y.detected)
      ];

      const yogaReport = generateComprehensiveYogaReport(birthChart, yogasD1); // Summary still based on D1 for now

      if (typeof renderYogasDashboard === 'function') {
        const outputYogas = combinedDetected.length > 0 ? combinedDetected : yogasD1;
        renderYogasDashboard(outputYogas, yogaReport.summary);
      }

      // If the sliding Yoga panel is open, refresh it as well
      const yogaPanel = document.getElementById('yogasPanel');
      if (yogaPanel && yogaPanel.classList.contains('open') && typeof showYogasPanel === 'function') {
        showYogasPanel();
      }
      lastRenderedYogaKey = yogaKey;
    } catch (e) {
      console.warn('Error rendering yogas:', e);
    }
  }

  renderPartnerComparison();
  refreshPanchangMiniCharts();

  if (showVimsh) {
    drawDashaBar('vimshBar', VIMSH, VCOL);
    const md = getVimsh(centerDate);
    if (md && md.subs) {
      drawDashaBar('adBar', md.subs, VCOL, true);
      const ad = md.subs.find(s => centerDate >= s.start && centerDate < s.end);
      if (ad && ad.subs) drawDashaBar('pdBar', ad.subs, VCOL, true);
    }
  }
  if (showYogini) drawDashaBar('yoginiBar', YOGINI, YCOL);
  updatePlanetTable();
  updateCurrentTbl();
  updateKaalPurushPanel();
  updateActiveDashas();
  updateAlerts();
  updateDashaList();
  updateYoginiList();

  if (document.getElementById('muhurtaTimingRow')?.style.display !== 'none') renderDailyMuhurtaTiming();
}

// ═══════════════════════════════════════════════════════════
//  INIT
// ═══════════════════════════════════════════════════════════
// Partner comparison shares the transit timeline without changing the active birth profile.
let comparisonPartner = null;
const comparisonNatalCache = new Map();
const partnerPanel = document.getElementById('partnerPanel');
const partnerProfile = document.getElementById('partnerProfile');
const partnerOverlay = document.getElementById('partnerOverlay');
const comparisonChartLabels = ['D1 · Rashi', 'D9 · Navamsa', 'Current Transit', 'Lagna Tulya', 'Moon Tulya'];
const comparisonMiniIds = ['rTransitCanvas', 'rLagnaTransitCanvas', 'rMoonTransitCanvas'];

function partnerProfileKey(profile) {
  const { isDefault, ...birthDetails } = profile;
  return JSON.stringify(birthDetails);
}

function refreshPartnerProfiles() {
  const profiles = getSavedProfiles().filter(profile => profile && typeof profile.date === 'string');
  partnerProfile.replaceChildren(new Option('Select a saved profile', ''));
  for (const profile of profiles) {
    const label = [profile.name || 'Native', profile.date.split('T')[0], profile.time, profile.city].filter(Boolean).join(' · ');
    partnerProfile.add(new Option(label, partnerProfileKey(profile)));
  }
  partnerProfile.disabled = profiles.length === 0;
  partnerProfile.value = comparisonPartner ? partnerProfileKey(comparisonPartner) : '';
  if (!partnerProfile.value) comparisonPartner = null;
  document.getElementById('partnerProfileHint').textContent = profiles.length
    ? 'Both charts follow the date at the center of the transit timeline.'
    : 'Save the partner’s profile in Birth Details, then select it here.';
}

function togglePartnerComparison() {
  partnerPanel.hidden = !partnerPanel.hidden;
  btnO.setAttribute('aria-expanded', String(!partnerPanel.hidden));
  if (!partnerPanel.hidden) {
    refreshPartnerProfiles();
    (partnerProfile.disabled ? document.getElementById('closePartnerPanel') : partnerProfile).focus();
  } else {
    btnO.focus();
  }
  renderPartnerComparison();
}

document.getElementById('closePartnerPanel').addEventListener('click', togglePartnerComparison);
partnerPanel.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    event.stopPropagation();
    togglePartnerComparison();
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.stopPropagation();
  }
});
partnerProfile.addEventListener('change', () => {
  comparisonPartner = partnerProfile.value ? JSON.parse(partnerProfile.value) : null;
  renderPartnerComparison();
});
function redrawPartnerOverlay() {
  drawMainChart();
  renderPartnerComparison();
}

partnerProfile.addEventListener('change', () => {
  comparisonPartner = partnerProfile.value
    ? JSON.parse(partnerProfile.value)
    : null;
  redrawPartnerOverlay();
});
partnerOverlay.addEventListener('change', redrawPartnerOverlay);
document.getElementById('chkPartnerDhanagam')?.addEventListener('change', redrawPartnerOverlay);
document.getElementById('chkPartner64Navamsha')?.addEventListener('change', redrawPartnerOverlay);
//partnerOverlay.addEventListener('change', renderPartnerComparison);
document.getElementById('actPlanetChecks').addEventListener('change', renderPartnerComparison);

function getComparisonNatal(birth) {
  const key = JSON.stringify([birth, window.sweLoaded, window.NODE_MODE]);
  if (comparisonNatalCache.has(key)) return comparisonNatalCache.get(key);
  const date = birth.date;
  const julian = jd(date.getFullYear(), date.getMonth() + 1, date.getDate(),
    date.getHours() + date.getMinutes() / 60 - birth.utcOff);
  const chart = division => ({
    asc: computeAsc(julian, birth.lat, birth.lon, birth.utcOff, birth.ayan, division),
    planets: computeAll(julian, birth.ayan, division, birth.ephem)
  });
  const d1 = birth.useComputed ? chart(1) : { asc: buildPdfAsc(), planets: buildPdfPlanets() };
  const d9 = chart(9);
  const birthInstant = new Date(Math.round((julian - 2440587.5) * 864e5));
  const moon = getMoonNakLord(d1.planets.Moon.sid);
  const dashas = buildVimsh(birthInstant, moon.lord, moon.elapsed, VYRS[moon.lord]);
  const natal = { d1, d9, dashas, yogini: buildYoginiDasha(birthInstant, d1.planets.Moon.sid) };
  if (comparisonNatalCache.size >= 3) {
    comparisonNatalCache.delete(comparisonNatalCache.keys().next().value);
  }
  comparisonNatalCache.set(key, natal);
  return natal;
}

function getComparisonCharts(birth, natal, transit, julian) {
  const transitAsc = computeAsc(julian, birth.lat, birth.lon, birth.utcOff, birth.ayan, 1);
  const moonAsc = natal.d1.planets.Moon;
  const reference = asc => ({ planets: transit, asc });
  return [natal.d1, natal.d9, reference(transitAsc), reference(natal.d1.asc), reference(moonAsc)];
}

function drawMiniAnalysisMarkers(ctx, centers, markers) {
  const byHouse = new Map();
  (markers || []).forEach(marker => {
    if (!marker || !Number.isInteger(marker.house) || marker.house < 1 || marker.house > 12) return;
    if (!byHouse.has(marker.house)) byHouse.set(marker.house, []);
    byHouse.get(marker.house).push(marker);
  });
  ctx.save();
  byHouse.forEach((items, house) => {
    const center = centers[house];
    if (!center) return;
    items.forEach((marker, index) => {
      ctx.font = 'bold 7px Courier New';
      ctx.textAlign = 'center';
      ctx.fillStyle = marker.kind === 'DG' ? '#FFD700' : '#FF6688';
      ctx.fillText(marker.kind, center.x + 17, center.y - 15 + index * 8);
    });
  });
  ctx.restore();
}

function drawComparisonOverlay(ctx, centers, current) {
  const layers = [current, current.overlay].map((chart, index) => {
    const houses = Array.from({ length: 12 }, () => []);
    for (const [name, planet] of Object.entries(chart.planets)) {
      if (['Uranus', 'Neptune', 'Pluto'].includes(name)) continue;
      houses[(planet.sn - chart.asc.sn + 12) % 12].push(name.slice(0, 2));
    }
    return { houses, sign: chart.asc.sn, color: getHexVar(index === 0 ? '--cyan' : '--violet'), markers: chart.analysisMarkers || [] };
  });
  ctx.textAlign = 'center';
  ctx.font = 'bold 9px Courier New';
  for (let house = 0; house < 12; house++) {
    const center = centers[house + 1];
    const rows = layers.flatMap(layer => {
      const sign = (layer.sign + house) % 12 + 1;
      const labels = [String(sign), ...layer.houses[house]];
      const lines = [];
      for (let index = 0; index < labels.length; index += 4) {
        lines.push({ text: labels.slice(index, index + 4).join(' '), color: layer.color });
      }
      return lines;
    });
    rows.forEach((row, index) => {
      ctx.fillStyle = row.color;
      ctx.fillText(row.text, center.x, center.y + 3 + (index - (rows.length - 1) / 2) * 10);
    });
    layers.forEach((layer, layerIndex) => {
      const markers = layer.markers.filter(marker => marker.house === house + 1);
      markers.forEach((marker, markerIndex) => {
        ctx.font = 'bold 7px Courier New';
        ctx.textAlign = 'center';
        ctx.fillStyle = marker.kind === 'DG'
          ? (layerIndex === 0 ? '#FFD700' : '#D7B5FF')
          : (layerIndex === 0 ? '#FF6688' : '#B58BFF');
        ctx.fillText(marker.kind, center.x + 17, center.y + 22 + layerIndex * 8 + markerIndex * 7);
      });
    });
  }
  ctx.textAlign = 'left';
}

function comparisonLongitude(position) {
  if (!position) return null;
  if (Number.isFinite(Number(position.sid))) return norm360(Number(position.sid));
  if (Number.isFinite(Number(position.sn)) && Number.isFinite(Number(position.deg))) {
    return norm360(Number(position.sn) * 30 + Number(position.deg));
  }
  return null;
}

function comparisonAngularDistance(a, b) {
  const difference = Math.abs(norm360(a) - norm360(b));
  return Math.min(difference, 360 - difference);
}

function isPartnerDhanagamEnabled() {
  return !!document.getElementById('chkMoneyGainTrail')?.checked &&
    !!document.getElementById('chkPartnerDhanagam')?.checked;
}

function getPartnerMiniAnalysis(person, chart) {
  const markers = [];
  const summary = { dhanagam: null, khar64: [] };
  if (!person?.natal?.d1 || !person.transit || !chart?.asc) return { markers, summary };

  if (isPartnerDhanagamEnabled() && window.GURU_TRIKONA_DHANAGAM) {
    try {
      const d1 = person.natal.d1;
      const sets = person.natal.dhanagamSets ||
        (person.natal.dhanagamSets = window.GURU_TRIKONA_DHANAGAM.computeDhanagamSets(d1.planets, d1.asc.sn));
      const jupiter = person.transit.Jupiter;
      if (jupiter && Number.isFinite(Number(jupiter.sn))) {
        const result = window.GURU_TRIKONA_DHANAGAM.evaluateMoment(sets, {
          sn: Number(jupiter.sn), deg: Number(jupiter.deg), retro: !!jupiter.retro
        });
        summary.dhanagam = result;
        if (result.active) {
          const house = ((Number(jupiter.sn) - chart.asc.sn + 12) % 12) + 1;
          markers.push({ kind: 'DG', house });
        }
      }
    } catch (error) {
      console.warn('Partner Dhanagam mini-chart analysis unavailable:', error);
    }
  }

  if (document.getElementById('chkPartner64Navamsha')?.checked) {
    const natal = person.natal.d1;
    const targets = [];
    const ascSid = comparisonLongitude(natal.asc);
    if (ascSid !== null) targets.push({ label: 'Lagna', sid: norm360(ascSid + 210) });
    const moonSid = comparisonLongitude(natal.planets?.Moon);
    if (moonSid !== null) targets.push({ label: 'Moon', sid: norm360(moonSid + 210) });
    for (const [planet, position] of Object.entries(natal.planets || {})) {
      if (['Uranus', 'Neptune', 'Pluto', 'Moon'].includes(planet)) continue;
      const sid = comparisonLongitude(position);
      if (sid !== null) targets.push({ label: planet, sid: norm360(sid + 210) });
    }
    const orb = 30 / 9 / 2;
    for (const [transitPlanet, position] of Object.entries(person.transit)) {
      if (['Uranus', 'Neptune', 'Pluto'].includes(transitPlanet)) continue;
      const transitSid = comparisonLongitude(position);
      if (transitSid === null) continue;
      const hits = targets.map(target => ({ ...target, distance: comparisonAngularDistance(transitSid, target.sid) }))
        .filter(target => target.distance <= orb);
      if (!hits.length) continue;
      const house = ((Number(position.sn) - chart.asc.sn + 12) % 12) + 1;
      markers.push({ kind: '64', house });
      summary.khar64.push({ transitPlanet, hits });
    }
  }
  return { markers, summary };
}

function renderPartnerMiniAnalysisSummary(people, summaries) {
  const container = document.getElementById('partnerMiniAnalysisSummary');
  if (!container) return;
  container.replaceChildren();
  people.forEach((person, index) => {
    if (!person) return;
    const summary = summaries[index];
    const card = document.createElement('div');
    card.className = 'partner-mini-analysis-card';
    const heading = document.createElement('strong');
    heading.textContent = (index === 0 ? 'Current · ' : 'Partner · ') + person.birth.name;
    card.append(heading);
    if (isPartnerDhanagamEnabled()) {
      const result = summary?.dhanagam;
      const line = document.createElement('div');
      line.style.color = '#FFD700';
      line.textContent = !result ? 'Dhanagam: unavailable' : result.active
        ? 'Dhanagam: Jupiter in gain trikona · ' + result.matches.map(match => `${match.basis}${match.isPeak ? ' (peak)' : ''}`).join('; ')
        : 'Dhanagam: no active Jupiter gain-sign match';
      card.append(line);
    }
    if (document.getElementById('chkPartner64Navamsha')?.checked) {
      const line = document.createElement('div');
      line.style.color = '#FF6688';
      const hits = summary?.khar64 || [];
      line.textContent = hits.length
        ? '64th Navamsha: ' + hits.map(hit => `${hit.transitPlanet} → ${hit.hits.map(target => target.label).join('/')}`).join('; ')
        : '64th Navamsha: no transit planet within 1°40′';
      card.append(line);
    }
    container.append(card);
  });
}

function renderPartnerComparison() {
  const currentTransit = getPos(centerDate);
  const julian = jd(centerDate.getFullYear(), centerDate.getMonth() + 1, centerDate.getDate(), 12);
  if (!comparisonPartner && partnerPanel.hidden) {
    const transitAsc = computeAsc(julian, BIRTH.lat, BIRTH.lon, BIRTH.utcOff, BIRTH.ayan, 1);
    [transitAsc, BIRTH_ASC, { sn: BIRTH_PLANETS?.Moon?.sn ?? 0 }].forEach((asc, index) => {
      drawDChart(comparisonMiniIds[index], { planets: currentTransit, asc, width: 180 });
    });
    document.getElementById('partnerMiniLegend').hidden = true;
    return;
  }
  const currentNatal = getComparisonNatal(BIRTH);
  const current = getComparisonCharts(BIRTH, currentNatal, currentTransit, julian);
  let selected = null;
  if (comparisonPartner) {
    const birth = profileToBirth(comparisonPartner);
    if (Number.isFinite(birth.date.getTime())) {
      const natal = getComparisonNatal(birth);
      const raw = birth.ayan === BIRTH.ayan && birth.ephem === BIRTH.ephem
        ? currentTransit : computeAll(julian, birth.ayan, 1, birth.ephem);
      const transit = Object.fromEntries(Object.entries(raw).map(([planet, position]) =>
        [planet, { ...position, nak: determineNakshatra(position.sid).name }]));
      selected = { birth, natal, transit, charts: getComparisonCharts(birth, natal, transit, julian) };
    }
  }

  const overlay = Boolean(selected && partnerOverlay.checked);
  const currentPerson = { birth: BIRTH, natal: currentNatal, transit: currentTransit, charts: current };
  const miniAnalysisSummaries = [];
  comparisonMiniIds.forEach((id, index) => {
    const chart = current[index + 2];
    const currentAnalysis = getPartnerMiniAnalysis(currentPerson, chart);
    miniAnalysisSummaries[0] = currentAnalysis.summary;
    const currentLayer = { ...chart, analysisMarkers: currentAnalysis.markers };
    if (overlay) {
      const partnerChart = selected.charts[index + 2];
      const partnerAnalysis = getPartnerMiniAnalysis(selected, partnerChart);
      miniAnalysisSummaries[1] = partnerAnalysis.summary;
      drawDChart(id, { ...currentLayer, width: 260,
        overlay: { ...partnerChart, analysisMarkers: partnerAnalysis.markers } });
    } else {
      drawDChart(id, { ...currentLayer, width: 180 });
    }
  });
  renderPartnerMiniAnalysisSummary(overlay ? [currentPerson, selected] : [currentPerson], miniAnalysisSummaries);
  const legend = document.getElementById('partnerMiniLegend');
  legend.hidden = !overlay;
  if (overlay) {
    const currentName = document.createElement('span');
    const partnerName = document.createElement('span');
    currentName.className = 'partner-current';
    partnerName.className = 'partner-selected';
    currentName.textContent = BIRTH.name;
    partnerName.textContent = selected.birth.name;
    legend.replaceChildren(currentName, ' / ', partnerName, ' · Aligned by house. Each color shows its own sign and planets.');
  }

  if (partnerPanel.hidden) return;
  document.getElementById('partnerOverlayControl').hidden = !selected;
  document.getElementById('partnerComparisonDate').textContent =
    centerDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + ' · Transit at 12:00 UTC';
  if (comparisonPartner && !selected) {
    document.getElementById('partnerProfileHint').textContent = 'This profile has an invalid birth date.';
  }
  const people = [{ birth: BIRTH, natal: currentNatal, transit: currentTransit, charts: current }, selected];
  const transitInstant = new Date(Math.round((julian - 2440587.5) * 864e5));
  renderPartnerChartGrid(people, transitInstant);
  renderPartnerDetailTables(people, transitInstant);
  window.SPOUSE_NAME_ANALYSIS?.render(people);
  // Explicit button: avoids expensive per-profile inference on chart redraws.
  const compareButton = document.getElementById('btnCompareRelationship');
  const relationshipReport = document.getElementById('partnerRelationshipReport');
  if (compareButton && relationshipReport) {
    compareButton.disabled = !selected;
    relationshipReport.textContent = selected ? 'Compare both profiles for the selected transit date and following 90 days.' : 'Select a valid partner profile first.';
    compareButton.onclick = () => {
      const R = window.RELATIONSHIP_PROFILE;
      if (!R || !selected) return;
      try {
        const ref = +transitInstant, end = ref + 90 * 86400000;
        const a = R.forPerson(people[0], ref, end), b = R.forPerson(selected, ref, end);
        relationshipReport.innerHTML = R.renderPair(a,b,[people[0].birth.name,selected.birth.name]);
      } catch (error) {
        relationshipReport.textContent = 'Relationship comparison unavailable: ' + String(error.message || error);
      }
    };
  }
}

function renderPartnerChartGrid(people, transitInstant) {
  const grid = document.getElementById('partnerChartGrid');
  const expanded = new Set(Array.from(grid.querySelectorAll('details[open]'), item => item.dataset.house));
  grid.replaceChildren();
  const width = Math.min(226, Math.max(125, Math.floor(grid.clientWidth / 2) - 20));
  const makeCell = (title, extraClass = '') => {
    const cell = document.createElement('section');
    const heading = document.createElement('h3');
    heading.textContent = title;
    cell.className = 'partner-chart-cell' + (extraClass ? ' ' + extraClass : '');
    cell.append(heading);
    grid.append(cell);
    return cell;
  };

  people.forEach((person, index) => {
    const cell = makeCell(person?.birth.name || 'Partner');
    cell.classList.add(index === 0 ? 'partner-current' : 'partner-selected');
    if (person) {
      const settings = document.createElement('p');
      const ephem = person.birth.ephem === 'swiss' && window.sweLoaded ? 'Swiss Ephemeris' : 'Approximate ephemeris';
      settings.textContent = person.birth.ayan + ' · ' + ephem;
      cell.append(settings);
    }
  });
  comparisonChartLabels.forEach((label, chartIndex) => {
    people.forEach((person, personIndex) => {
      const cell = makeCell(label);
      if (!person) return;
      const chart = person.charts[chartIndex];
      const canvas = document.createElement('canvas');
      canvas.id = `comparisonChart-${personIndex}-${chartIndex}`;
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', `${person.birth.name} · ${label} · First house ${SIGNS[chart.asc.sn]}`);
      cell.append(canvas);
      drawDChart(canvas.id, { ...chart, width, comparison: true });
    });
  });

  people.forEach(person => {
    const cell = makeCell('Vimshottari Dasha', 'partner-dasha-cell');
    if (!person) return;
    const periods = getComparisonActivePeriods(person.natal.dashas, transitInstant);
    if (!periods.length) cell.append('No dasha for this date.');
    for (const [label, period] of periods) {
      const line = document.createElement('p');
      line.className = 'partner-dasha-period';
      const name = document.createElement('span');
      const until = document.createElement('span');
      name.textContent = `${label} · ${period.lord}`;
      until.textContent = `Until ${_fmtShort(period.end)}`;
      line.append(name, until);
      cell.append(line);
    }
  });

  people.forEach(person => {
    const cell = makeCell('Yogini Dasha', 'partner-dasha-cell');
    if (!person) return;
    const period = person.natal.yogini.find(item => transitInstant >= item.start && transitInstant < item.end);
    if (!period) {
      cell.append('No dasha for this date.');
      return;
    }
    const sub = buildYoginiSubs(period.start, period.end, period.lord)
      .find(item => transitInstant >= item.start && transitInstant < item.end);
    for (const [label, active] of [['Main', period], ['Sub-period', sub]]) {
      if (!active) continue;
      const line = document.createElement('p');
      line.className = 'partner-dasha-period';
      const name = document.createElement('span');
      const until = document.createElement('span');
      name.textContent = `${label} · ${active.lord} (${active.planet})`;
      until.textContent = `Until ${_fmtShort(active.end)}`;
      line.append(name, until);
      cell.append(line);
    }
  });

  const planets = Object.keys(PCFG).filter(planet => document.getElementById('chkActP' + planet)?.checked);
  people.forEach((person, personIndex) => {
    const cell = makeCell('Activated Houses · D1');
    if (!person) return;
    const rule = document.createElement('p');
    rule.textContent = planets.length ? planets.join(', ') : 'Select planets in Activated Houses.';
    cell.append(rule);
    if (!planets.length) return;
    const { d1 } = person.natal;
    let count = 0;
    for (let house = 1; house <= 12; house++) {
      const activations = isHouseActivated(house, person.transit, d1.planets, d1.asc, planets);
      if (!activations) continue;
      count++;
      const details = document.createElement('details');
      details.dataset.house = personIndex + '-' + house;
      details.open = expanded.has(details.dataset.house);
      const summary = document.createElement('summary');
      summary.textContent = `H${house} · ${SIGNS[(d1.asc.sn + house - 1) % 12]} · ${activations.length}`;
      const list = document.createElement('ul');
      for (const activation of activations) {
        const item = document.createElement('li');
        item.textContent = activation;
        list.append(item);
      }
      details.append(summary, list);
      cell.append(details);
    }
    if (!count) cell.append('No houses activated on this date.');
  });
}

function getComparisonActivePeriods(timeline, instant) {
  const active = [];
  for (const label of ['Mahadasha', 'Antardasha', 'Pratyantar', 'Sukshma', 'Prana']) {
    const period = timeline?.find(item => instant >= item.start && instant < item.end);
    if (!period) break;
    active.push([label, period]);
    timeline = period.subs;
  }
  return active;
}

function getComparisonKP(person) {
  const { natal, birth } = person;
  if ('kp' in natal) return natal.kp;
  const geometry = window.KP_PREDICTION_12?.getCusps(birth);
  if (!geometry || !window.KP_PREDICTION_13) {
    natal.kp = null;
    return null;
  }
  try {
    natal.kp = window.KP_PREDICTION_13.analyzeData(natal.d1.planets, geometry.cusps);
  } catch (error) {
    console.warn('Could not calculate comparison KP chart:', error);
    natal.kp = null;
  }
  return natal.kp;
}

function formatComparisonDegree(sid) {
  const seconds = Math.min(107999, Math.round((norm360(sid) % 30) * 3600));
  const deg = Math.floor(seconds / 3600);
  const min = String(Math.floor(seconds / 60) % 60).padStart(2, '0');
  const sec = String(seconds % 60).padStart(2, '0');
  return `${deg}° ${min}′ ${sec}″`;
}

function appendComparisonTable(container, caption, columns, rows) {
  const scroll = document.createElement('div');
  scroll.className = 'partner-data-scroll';
  const table = document.createElement('table');
  const title = document.createElement('caption');
  title.textContent = caption;
  const head = document.createElement('thead');
  const body = document.createElement('tbody');
  const header = document.createElement('tr');
  for (const label of columns) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = label;
    header.append(th);
  }
  head.append(header);
  for (const row of rows) {
    const tr = document.createElement('tr');
    row.forEach((value, index) => {
      const cell = document.createElement(index === 0 ? 'th' : 'td');
      if (index === 0) cell.scope = 'row';
      cell.textContent = value;
      tr.append(cell);
    });
    body.append(tr);
  }
  table.append(title, head, body);
  scroll.append(table);
  container.append(scroll);
}

function renderPartnerDetailTables(people, instant) {
  const natalDetails = document.getElementById('partnerNatalDetails');
  const periodDetails = document.getElementById('partnerKPPeriods');
  const kpDetails = document.getElementById('partnerKPDetails');
  [natalDetails, periodDetails, kpDetails].forEach(container => container.replaceChildren());

  const planetNames = Object.keys(PCFG);
  const houseList = houses => houses?.length ? houses.map(house => `H${house}`).join(', ') : '—';
  const line = (container, message) => {
    const paragraph = document.createElement('p');
    paragraph.textContent = message;
    container.append(paragraph);
  };
  line(natalDetails, 'D1 houses are counted from each profile’s natal Lagna by whole sign.');
  line(periodDetails, 'KP uses Placidus houses and each profile’s saved ayanamsa. Houses shared by the period lord and its natal sub-lord are shown as reinforced themes.');
  line(kpDetails, 'House significators combine the planet’s and its Nakshatra lord’s occupancy and cusp ownership.');

  people.forEach((person, index) => {
    if (!person) return;
    const name = `${index === 0 ? 'Current' : 'Partner'} · ${person.birth.name}`;
    const { d1, dashas } = person.natal;
    const natalRows = [['Lagna', d1.asc], ...planetNames.map(planet => [planet, d1.planets[planet]])]
      .filter(([, position]) => Number.isFinite(position?.sid))
      .map(([planet, position]) => {
        const { sid, sn } = position;
        const lords = window.KP_PREDICTION_13?.kplords(sid) ?? getKPLords(sid);
        return [planet, SIGNS[sn], `H${(sn - d1.asc.sn + 12) % 12 + 1}`, formatComparisonDegree(sid),
          determineNakshatra(sid).name, lords.nakLord, lords.subLord];
      });
    appendComparisonTable(natalDetails, name,
      ['Planet', 'Rashi', 'D1 house', 'Degree', 'Nakshatra', 'Nakshatra lord', 'Sub-lord'], natalRows);

    const kp = getComparisonKP(person);
    if (!kp) {
      for (const container of [periodDetails, kpDetails]) {
        line(container, `${name} · Placidus KP details unavailable for these birth details.`);
      }
      return;
    }

    const active = getComparisonActivePeriods(dashas, instant).slice(0, 3);
    if (active.length) {
      const rows = active.map(([level, period]) => {
        const lord = period.lord;
        const position = kp.positions[lord];
        const houses = kp.byPlanet[lord].houses;
        const subHouses = kp.byPlanet[position.sub].houses;
        const shared = houses.filter(house => subHouses.includes(house));
        const themes = shared.map(house => `H${house} ${HMEAN[house].toLowerCase()}`);
        return [level, lord, _fmtShort(period.end), position.star, houseList(houses),
          position.sub, houseList(subHouses), themes.join(', ') || 'No shared houses'];
      });
      appendComparisonTable(periodDetails, name,
        ['Period', 'Lord', 'Until', 'Star lord', 'Lord houses', 'Sub-lord', 'Sub-lord houses', 'Reinforced themes'], rows);
    } else {
      line(periodDetails, `${name} · No active Vimshottari period for this date.`);
    }

    appendComparisonTable(kpDetails, `${name} · Planet significators`,
      ['Planet', 'KP house', 'Star lord', 'Star occupancy / ownership', 'Combined houses', 'Sub-lord', 'Sub-lord houses'],
      planetNames.map(planet => {
        const position = kp.positions[planet];
        const starHouses = new Set([kp.positions[position.star].house]);
        kp.owners.forEach((owner, index) => {
          if (owner === position.star) starHouses.add(index + 1);
        });
        return [planet, `H${position.house}`, position.star, houseList([...starHouses].sort((a, b) => a - b)),
          houseList(kp.byPlanet[planet].houses), position.sub, houseList(kp.byPlanet[position.sub].houses)];
      }));
    appendComparisonTable(kpDetails, `${name} · Placidus cusps`,
      ['Cusp', 'Rashi', 'Degree', 'Sign lord', 'Star lord', 'Cusp sub-lord', 'Sub-lord houses'],
      kp.cuspLords.map(cusp => [`H${cusp.house}`, SIGNS[Math.floor(cusp.sid / 30)], formatComparisonDegree(cusp.sid),
        cusp.rasLord, cusp.nakLord, cusp.subLord, houseList(kp.byPlanet[cusp.subLord].houses)]));
  });
}

const loadedDefaultProfile = loadDefaultProfile();
recalcBirth();
updateDchartTitle();
const birthDate = BIRTH.date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
document.getElementById('appSub').textContent = `${BIRTH.name} \u00B7 ${BIRTH.city} \u00B7 ${birthDate} ${BIRTH.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} \u00B7 ${BIRTH.ayan} \u00B7 ${BIRTH_ASC?.sign || '?'} Lagna${loadedDefaultProfile ? ' \u00B7 Default' : ''}`;
document.getElementById('btnVimsh').classList.add('active');

// ═══════════════════════════════════════════════════════════
//  BUSINESS ANALYSIS ENGINE (D1 / D2 / D9 / D10)
// ═══════════════════════════════════════════════════════════
const BIZ_PLANET_FIELDS = {
  Sun: ['Government sector', 'Government contracts', 'Hotel', 'Jewellery/Gold', 'Administrative post', 'General Store', 'Cloth business', 'Vehicle trade', 'Political career', 'Leadership roles'],
  Moon: ['Dairy products', 'Liquid products/Beverages', 'Juice bar/Cold drinks', 'Water supply', 'Silver/Pearls', 'Vegetables trade', 'Export-Import', 'Nursing/Healthcare', 'Foreign trade', 'Hospitality'],
  Mars: ['Police/Defence/Army', 'Fire Brigade', 'Land/Real estate', 'Engineering', 'Machinery', 'Hotel & Restaurant', 'Weapons/Arms', 'Catering', 'Sports/Athletics', 'Surgery/Medical'],
  Mercury: ['Education/Teaching', 'Banking', 'Share market/Finance', 'Journalism', 'Communication', 'Astrology', 'Accountancy/Audit', 'Publishing', 'Marketing', 'Analytical work', 'Coding/Software'],
  Jupiter: ['Teaching/Education', 'Coaching institute', 'Banking/Finance', 'Consultancy/Counseling', 'Religious/Spiritual work', 'Pooja materials', 'Gold trade', 'Legal advisory', 'Philosophy', 'Healing'],
  Venus: ['Luxury items/Fashion', 'Film industry', 'Perfume/Fragrance', 'Cosmetics/Beauty', 'Event management', 'Automobile', 'Jewellery', 'Art/Music/Dance', 'Modelling', 'Interior design'],
  Saturn: ['Iron/Steel', 'Machinery/Projects', 'Oil/Refinery', 'Coal', 'Leather/Footwear', 'Construction/Building material', 'Mining', 'Transport/Tour travel', 'Manpower/Recruitment', 'Agriculture'],
  Rahu: ['Tobacco/Intoxicants', 'Computer/Electronics', 'Technical equipment', 'Logistics', 'Research/Science', 'Espionage/Investigation', 'Foreign trade', 'Technology startups', 'Digital media', 'Pharmaceuticals'],
  Ketu: ['Coding/Software', 'Computer programming', 'Medical/Bone surgery', 'Artificial prosthetics', 'Spiritual/Occult field', 'Copper trade', 'Healing arts', 'Research', 'Alternative medicine', 'Meditation/Yoga']
};

var BNN_NAK_PROPERTIES = {
  'Ketu': { biz: 'Unconventional, spiritual, or healing business', mar: 'Unusual marriage; spouse may be foreign or spiritually inclined' },
  'Venus': { biz: 'Luxury, arts, beauty, or women-centric business', mar: 'Love marriage; spouse is attractive and creative' },
  'Sun': { biz: 'Leadership, government, authoritative business', mar: 'Arranged marriage; spouse is authoritative or from respected family' },
  'Moon': { biz: 'Hospitality, food, travel, emotional products business', mar: 'Emotionally connected marriage; spouse is nurturing' },
  'Mars': { biz: 'Engineering, surgery, military, competitive business', mar: 'Passionate but volatile marriage; potential conflict' },
  'Rahu': { biz: 'Technology, foreign trade, unconventional business', mar: 'Inter-caste, foreign, or unconventional marriage' },
  'Jupiter': { biz: 'Teaching, consulting, finance, religious business', mar: 'Auspicious marriage; spouse is wise and dharmic' },
  'Saturn': { biz: 'Service-based, real estate, mass products business', mar: 'Delayed marriage; spouse is mature, older, or serious' },
  'Mercury': { biz: 'Trading, writing, analytics, communication business', mar: 'Marriage involves negotiation; spouse is intellectual' }
};

const BNN_DIRECTIONAL_STRENGTH = {
  'East': [0, 4, 8], // Aries, Leo, Sag
  'South': [1, 5, 9], // Taurus, Virgo, Cap
  'West': [2, 6, 10], // Gemini, Libra, Aqua
  'North': [3, 7, 11] // Cancer, Scorpio, Pis
};


var ANUKARI_RULES = {
  Saturn: {
    Jupiter: 'Expansive, ethical, teaching-oriented business',
    Mercury: 'Trading, analytics, communication business',
    Mars: 'Aggressive, competitive, manufacturing business',
    Venus: 'Luxury, design, relationship-based business',
    Sun: 'Authoritative, government-linked business',
    Moon: 'Hospitality, emotional, or family business',
    Saturn: 'Heavy, slow, real estate or mass industry',
    Rahu: 'Foreign, tech, unconventional business',
    Ketu: 'Spiritual, healing, or isolated business'
  },
  Venus: {
    Jupiter: 'Auspicious, wealthy, religious marriage',
    Mercury: 'Intellectual, young spouse, love marriage',
    Mars: 'Passionate, sudden, or competitive marriage',
    Saturn: 'Delayed, mature spouse, arranged marriage',
    Moon: 'Emotional, nurturing, family-oriented marriage',
    Sun: 'Authoritative spouse, government connection',
    Rahu: 'Foreign, inter-caste, unconventional marriage',
    Ketu: 'Spiritual, karmic, or unusual marriage'
  }
};

var UPAGRAHA_EFFECTS = {
  Gulika: { biz: 'Karmic delay; success after 36. Requires extra effort.', mar: 'Marriage after 30 or spouse with heavy past karma.' },
  Mandi: { biz: 'Sudden obstacles in karma. Success requires deep discipline.', mar: 'Karmic partnership; lessons through relationship.' },
  Yamaghantaka: { biz: 'Business risks, partnership disputes.', mar: 'Fear of commitment; sudden breakdowns.' }
};

function computeArudhaPada(houseNo, ascSign, planets) {
  return window.JYOTISH_SHARED_ENGINE?.arudhaPada
    ? window.JYOTISH_SHARED_ENGINE.arudhaPada(houseNo, ascSign, planets)
    : null;
}
function calculateArudhaMarkers(asc, planets) {
  if (!asc || !planets || !window.JYOTISH_SHARED_ENGINE?.allArudhaPadas) return null;
  const all = window.JYOTISH_SHARED_ENGINE.allArudhaPadas(asc.sn, planets);
  const out = { all, surya: window.JYOTISH_SHARED_ENGINE.suryaArudhas(planets), chandra: window.JYOTISH_SHARED_ENGINE.chandraArudhas(planets), graha: window.JYOTISH_SHARED_ENGINE.allGrahaArudhas?.(planets, asc.sn) || [] };
  all.forEach((item, i) => { if (item.status === 'calculated') out['A'+(i+1)] = item; });
  out.AL = out.A1 || null;
  out.UL = out.A12 || null;
  out.A7 = out.A7 || null;
  return out;
}
function calculateUpagrahas() {
  // BPHS day/night eight-part method for Gulika/Maandi plus the BPHS Sun-longitude Dhoomadi chain.
  // Gulika uses Saturn's portion start; Maandi is shown separately at its
  // midpoint as a named software convention, not as an identical point.
  if (!BIRTH?.date || !Number.isFinite(BIRTH.lat) || !Number.isFinite(BIRTH.lon) || !BIRTH_ASC) return null;
  const d = BIRTH.date, off = Number(BIRTH.utcOff) || 0;
  const localMidnight = jd(d.getFullYear(), d.getMonth()+1, d.getDate(), -off);
  const today = calcSunriseSunset(localMidnight, BIRTH.lat, BIRTH.lon, off);
  const prev = calcSunriseSunset(localMidnight-1, BIRTH.lat, BIRTH.lon, off);
  const next = calcSunriseSunset(localMidnight+1, BIRTH.lat, BIRTH.lon, off);
  if (!today || !Number.isFinite(today.sunrise) || !Number.isFinite(today.sunset) ||
      !prev || !Number.isFinite(prev.sunset) || !next || !Number.isFinite(next.sunrise)) {
    return {status:'unavailable',reason:'Sunrise/sunset unavailable at this latitude/date; time-based Gulika and Maandi are not calculated.'};
  }
  const birthFrac = (d.getHours()*60+d.getMinutes()+d.getSeconds()/60)/1440;
  const sr=today.sunrise, ss=today.sunset;
  let startFrac, endFrac, vedicDow;
  if (birthFrac < sr) { startFrac=prev.sunset-1; endFrac=sr; vedicDow=(d.getDay()+6)%7; }
  else if (birthFrac >= ss) { startFrac=ss; endFrac=next.sunrise+1; vedicDow=d.getDay(); }
  else { startFrac=sr; endFrac=ss; vedicDow=d.getDay(); }
  const isDay = birthFrac >= sr && birthFrac < ss;
  const weekdayLords = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
  const startLordIndex = isDay ? vedicDow : (vedicDow+4)%7;
  const partFor = lord => (weekdayLords.indexOf(lord)-startLordIndex+7)%7;
  const saturnPart = partFor('Saturn');
  const span=(endFrac-startFrac)/8;
  if (!(span>0) || !Number.isFinite(span)) return {status:'unavailable',reason:'Invalid day/night interval.'};
  const segmentStart=startFrac+saturnPart*span;
  const segmentMid=segmentStart+span/2;
  const ascAt=(frac)=>{
    const jdAt=localMidnight+frac;
    const a=computeAsc(jdAt,BIRTH.lat,BIRTH.lon,off,BIRTH.ayan,1);
    if (!a || !Number.isFinite(a.sid) || !Number.isInteger(a.sn)) return null;
    const house=(a.sn-BIRTH_ASC.sn+12)%12+1;
    return {sid:a.sid,sn:a.sn,sign:SIGNS[a.sn],deg:a.deg,house,longitude:a.sid};
  };
  const gulika=ascAt(segmentStart), mandi=ascAt(segmentMid);
  const kaal=ascAt(startFrac+partFor('Sun')*span);
  const mrityu=ascAt(startFrac+partFor('Mars')*span);
  const ardhaprahara=ascAt(startFrac+partFor('Mercury')*span);
  const yamaghantaka=ascAt(startFrac+partFor('Jupiter')*span);
  // Phaladeepika 25.2-4: Mandi's separate ghati table, scaled to actual
  // day/night length (30 ghatis = the selected full daylight/night interval).
  const mandiGhati=window.UPAGRAHA_ENGINE?.phaladeepikaMandiGhati(vedicDow,isDay);
  const mandiPhaladeepika=Number.isFinite(mandiGhati)?ascAt(startFrac+(mandiGhati/30)*(endFrac-startFrac)):null;
  if (![gulika,mandi,kaal,mrityu,ardhaprahara,yamaghantaka,mandiPhaladeepika].every(Boolean)) return {status:'unavailable',reason:'Ascendant could not be calculated at one or more planetary time portions.'};
  const sunChain = window.UPAGRAHA_ENGINE?.fromSunLongitude(BIRTH_PLANETS?.Sun?.sid);
  const points = sunChain?.status==='calculated' ? sunChain.points : {};
  Object.entries(points).forEach(([name,p])=>{p.sign=SIGNS[p.signIndex];p.house=(p.signIndex-BIRTH_ASC.sn+12)%12+1;});
  return {status:'calculated',Gulika:gulika,Mandi:mandi,MandiPhaladeepika:mandiPhaladeepika,Kaal:kaal,Mrityu:mrityu,
    Ardhaprahara:ardhaprahara,Yamaghantaka:yamaghantaka,...points,points,source:sunChain?.source||null,
    segment:{start:segmentStart,end:segmentStart+span,isDay,weekday:vedicDow,part:saturnPart+1,
      gulikaConvention:'Ascendant at start of Saturn-ruled eighth (BPHS 3.70)',
      otherKaalVelaConvention:'Ascendant at start of the corresponding planetary eighth (BPHS 3.69)',
      mandiConvention:'Ascendant at midpoint of Saturn-ruled eighth (retained software convention; distinct from Gulika)',
      mandiPhaladeepikaConvention:`Ascendant at the end of ${mandiGhati} scaled ghatikas from ${isDay?'sunrise':'sunset'} (Phaladeepika 25.2-4)`},
    sunChainStatus:sunChain?.status||'not_evaluated',sunChainReason:sunChain?.reason||null};
}
window.calculateUpagrahas = calculateUpagrahas;

function calculateVivahaSaham() {
  if (!BIRTH_ASC || !BIRTH_PLANETS || !BIRTH_PLANETS.Venus) return null;
  const h7Sign = (BIRTH_ASC.sn + 6) % 12;
  const h7Lord = LORDS[h7Sign];
  const l7Data = BIRTH_PLANETS[h7Lord];
  if (!l7Data) return null;

  // Formula: Lagna + 7th Lord - Venus
  let saham = BIRTH_ASC.sid + l7Data.sid - BIRTH_PLANETS.Venus.sid;
  return fix360(saham);
}

function calculateUpapadaLagna() {
  if (!BIRTH_ASC || !BIRTH_PLANETS) return null;
  const h12Sign = (BIRTH_ASC.sn + 11) % 12;
  const h12Lord = LORDS[h12Sign];
  const l12Data = BIRTH_PLANETS[h12Lord];
  if (!l12Data) return null;

  const gap = (l12Data.sn - h12Sign + 12) % 12;
  const ulSign = (l12Data.sn + gap) % 12;
  return { sn: ulSign, sign: SIGNS[ulSign] };
}

function getSadeSatiDetails() {
  if (!BIRTH_PLANETS || !BIRTH_PLANETS.Moon) return null;
  const mPos = BIRTH_PLANETS.Moon.sn;
  const tPos = getPos(new Date());
  if (!tPos || !tPos.Saturn) return null;
  const sPos = tPos.Saturn.sn;
  const dist = (sPos - mPos + 12) % 12;

  if (dist === 11) return { label: 'Rising (Preparation)', desc: 'Transition period. Saturn enters the 12th from Moon. Focus on mental prep and closing old chapters.' };
  if (dist === 0) return { label: 'Peak (Intense)', desc: 'Saturn conjunct Moon. High emotional pressure but major karmic clearing. Discipline is key.' };
  if (dist === 1) return { label: 'Setting (Recovery)', desc: 'Saturn in 2nd from Moon. Financial rebuilding and stability begins. Payout of hard work.' };
  return null;
}

function getSaturnReturnDetails() {
  if (!BIRTH_PLANETS || !BIRTH_PLANETS.Saturn) return [];
  const birthYear = BIRTH.year;
  const returns = [];
  const cycles = [29.5, 59.5, 89.5];
  cycles.forEach((c, idx) => {
    returns.push({ cycle: idx + 1, age: c, year: Math.round(birthYear + c) });
  });
  return returns;
}




var BNN_REMEDY_RITUALS = {
  Sun: 'Rise before dawn. Offer water (Arghya) into a copper vessel while reciting Surya Gayatri. Respect your father.',
  Moon: 'Offer raw milk to a Shiva Lingam on Mondays. Keep a silver coin in your wallet at all times.',
  Mars: 'Recite Hanuman Chalisa. Offer red flowers. Avoid spicy food on Tuesdays.',
  Mercury: 'Feed green lentils (Moong) to birds. Support the education of a girl child. Wear light green.',
  Jupiter: 'Apply yellow sandalwood tilak on your forehead. Feed gram flour sweets (Besan Laddu) to the needy on Thursdays.',
  Venus: 'Keep a clean, fragrant environment. Offer white flowers to Goddess Lakshmi. Practice gratitude daily.',
  Saturn: 'Light a mustard oil lamp under a Peepal tree on Saturday evenings. Serve the elderly or laborers.',
  Rahu: 'Feed black dogs. Support an orphanage. Avoid intoxicants and late-night habits.',
  Ketu: 'Feed a multi-colored dog. Practice deep meditation in silence. Offer blankets to the homeless.'
};

const BNN_REMEDIES = {
  Sun: 'Offer water to the rising Sun. Respect father and government figures.',
  Moon: 'Respect mother and elderly women. Donate white items on Mondays.',
  Mars: 'Visit Hanuman temple. Help younger siblings. Use red sandalwood.',
  Mercury: 'Feed green grass to cows. Respect maternal uncle. Use emerald.',
  Jupiter: 'Donate yellow items. Respect teachers/Gurus. Visit Shiva temple.',
  Venus: 'Respect spouse and women. Donate white sweets. Use diamond/crystals.',
  Saturn: 'Help laborers and poor. Donate oil/iron. Visit Shani temple.',
  Rahu: 'Help lepers or disabled. Throw coconut in running water. Use Gomed.',
  Ketu: 'Help stray dogs. Donate blankets. Visit Ganesh temple. Use Cat\'s eye.'
};

//const SIGN_ELEMENTS = ['Fire','Earth','Air','Water','Fire','Earth','Air','Water','Fire','Earth','Air','Water'];
//function getElementType(sn){ return SIGN_ELEMENTS[sn % 12]; }

const D9_10L_HOUSE = {
  1: {
    title: '10th Lord in 1st House (Lagna)', nature: 'Kendra \u2014 4th from own house',
    fields: ['Medical (Brain/Psychology)', 'Healing', 'Administration', 'Self-driven ventures', 'Work from home'],
    desc: 'The native is work-oriented and seeks fame, name, and recognition. Prefers professions where mastery exists. Very hard worker but may neglect domestic life. Planet in Kendra gains strength \u2014 overconfidence risk. Mother\'s advice is fruitful. If 6th/8th Lord also in 1st, great surgeon potential. Father has artistic personality connected to production/stock market.',
    remedy: 'Think of public welfare through your profession for more opportunities. Mother\'s advice is always fruitful.'
  },
  2: {
    title: '10th Lord in 2nd House', nature: 'Trine from self \u2014 5th from own house',
    fields: ['Speech-based work', 'Education/Teaching', 'Acting/Dancing/Singing', 'Production unit', 'Stock market', 'Family business', 'Finance/Investment'],
    desc: 'Planet in trine from itself (same element) strengthens the whole trine. Speech and education play an important role. Native can make hobbies their profession. After first child, upliftment in profession. Father may support financially. Independent business nature \u2014 cannot work under someone. Teaching, analytical work, and investment fields favored.',
    remedy: 'Align your profession with 5th house activities: creativity, children, and production.'
  },
  3: {
    title: '10th Lord in 3rd House', nature: '6th from own house \u2014 Trishadaya',
    fields: ['Sales/Marketing', 'Counseling/Advising', 'Commission-based work', 'Communication', 'Service industry', 'Travel-related'],
    desc: 'Native will struggle with professional stability initially. Service-oriented: sales, marketing, counseling, commission work. Communication is the key. Upliftment only through self-effort. Maternal uncle plays important role. Karma stops = fruits stop. Service emotion toward animals essential for alignment.',
    remedy: 'Keep doing karma without desiring fruit. Serve animals with loving spirit. Travel keeps you protected from professional dangers.'
  },
  4: {
    title: '10th Lord in 4th House', nature: '7th from own house \u2014 Kendra axis',
    fields: ['Real estate/Land', 'Automobile', 'Politics', 'Nursing/Nurturing', 'Hotel', 'Construction', 'Medical field', 'Public service'],
    desc: 'Very secure profession \u2014 10th Lord aspects its own house. Follow your heart for career direction. Strong public following. Domestic life directly affects profession: home fine = career fine. Can enter politics. Comfort-zone professions: construction, hotels, nursing.',
    remedy: 'Maintain domestic peace. Follow your heart\'s guidance. When you listen to your mind, obstacles won\'t come.'
  },
  5: {
    title: '10th Lord in 5th House', nature: '8th from own house \u2014 Transformation',
    fields: ['Research', 'Occult sciences', 'Music composition', 'Production unit', 'Principal/Professor', 'Stock market advisor', 'Counseling', 'Betting/Lottery'],
    desc: 'Transformations and instability in profession. Good for research, occult, artistic fields. Hidden artistic talent. Can be music composer, professor, stock market guide. Education vital \u2014 reading and research essential. Past-life karma creates worry unless countered by mantra sadhana.',
    remedy: 'Mantra sadhana should be routine. Guide children of society toward culture and tradition. Research in your planet\'s field is key to stability.'
  },
  6: {
    title: '10th Lord in 6th House', nature: '9th from own house \u2014 Trine',
    fields: ['Civil services (IAS/IPS)', 'Police/Navy', 'Legal/Advocate', 'Judge', 'Medical field', 'Insurance', 'Embassy work', 'Competition-based career'],
    desc: 'Very good placement \u2014 9th from itself is a trine. Native inclined toward civil service, police, advocates, judges. Competition is native\'s karma. During this Lord\'s dasha, excellent job prospects. If 8th Lord also in 6th, authoritative post. Foreign country/embassy work. Long-distance travel stabilizes career.',
    remedy: 'Control your six inner enemies (Shad Ripu). Long-distance travel brings stability. Respect your father\'s profession.'
  },
  7: {
    title: '10th Lord in 7th House', nature: '10th from own house \u2014 Bhavat Bhavam',
    fields: ['Business/Partnership', 'Politics', 'Automobile (Earth signs)', 'Pilot/Army (Air signs)', 'Government job (Fire signs)', 'Railway/Electricity', 'Contracts'],
    desc: 'Life partner plays crucial role. Stability after marriage. Government contracts indicated. Business and politics inclination. Element-wise: Earth=automobiles, Air=army/piloting, Fire=authority/government/railway. Ego and overconfidence are the only career enemies. Be humble.',
    remedy: 'Be humble and polite. Reduce ego. Your profession stands when you bow. Check 7th Lord placement for partnership safety.'
  },
  8: {
    title: '10th Lord in 8th House', nature: '11th from own house \u2014 Ambition',
    fields: ['Research/Occult', 'Engineering', 'Coding/Programming', 'UPSC/IAS preparation', 'Lottery/Betting', 'Digital/Remote work', 'Insurance', 'Healing'],
    desc: 'Very ambitious toward profession. Prefers digital/remote interaction. Multiple career transformations. Good for research, occult, engineering, coding. If Sun present, UPSC preparation indicated. Settle away from birthplace. Father travels a lot. After getting partner, profession stabilizes.',
    remedy: 'Change base location for career success. Keep profession secrets confidential. Embrace transformation as growth.'
  },
  9: {
    title: '10th Lord in 9th House', nature: '12th from own house \u2014 Dharma Karmadhipati',
    fields: ['Teaching/Professor', 'Long-distance travel', 'Healing', 'Philosophy', 'Counseling', 'Music/Dance', 'Foreign settlement', 'Spiritual work'],
    desc: 'Excellent placement \u2014 Dharma Karmadhipati Yoga if 9th Lord in 10th too. Native is virtuous, pure soul with strong morals. Charitable nature. Travel extensively for career. Guru\'s blessings elevate profession beyond imagination. Strong intuition guides actions.',
    remedy: 'Respect your guru always. Have a sense of giving \u2014 the more you give, the more you get. Sacrifice should be in your nature.'
  },
  10: {
    title: '10th Lord in 10th House', nature: 'Own house \u2014 Swagrihi',
    fields: ['Government job', 'Independent ventures', 'Authoritative post', 'Administration', 'Steel/Iron (Saturn)', 'Painting/Music (Moon/Venus)', 'Business (Mercury)', 'Teaching (Jupiter)'],
    desc: 'Very good placement. Malefic planets (Saturn, Mars, Sun, Mercury) perform better here than benefics. For Gemini/Virgo/Sagittarius/Pisces Navamsha: Kendradhipati Dosha risk. Native rises from adverse situations, runs after fame. Bold, authoritative. Overconfidence is the only killer.',
    remedy: 'Never let ego and overconfidence dominate. Keep learning always. Understand the planet\'s factors to choose the right field.'
  },
  11: {
    title: '10th Lord in 11th House', nature: '2nd from own house \u2014 Gains',
    fields: ['Communication/Speech-based', 'Liquid products (Moon)', 'Finance/Stock market', 'Education (Jupiter)', 'Analytical work (Mercury)', 'Service industry', 'Social networking'],
    desc: 'Every deed gives positive reward \u2014 planet went to its "bank balance." Good social status. Many servants/support staff. Communication skills create wealth. Native improvises (jugaad). Desires never end \u2014 a chaser of desires. Bind desires for stability.',
    remedy: 'Don\'t be greedy. Bind your desires within the profession for stability. Help others to align debilitated planets.'
  },
  12: {
    title: '10th Lord in 12th House', nature: '3rd from own house \u2014 Trishadaya',
    fields: ['Yoga/Meditation teaching', 'NGO/Charity', 'Hospital/Medical', 'Foreign settlement', 'Investment advisory', 'Healing/Counseling', 'Commission-based work', 'Spiritual work'],
    desc: 'Initial obstacles, frequent career changes, lots of travel. Must leave birthplace. Strong intuition and imagination. Yoga teacher, NGO, charitable work. If Rahu present: investment work. Commission-based income. Meditation key to stability. Healing and conflict resolution abilities.',
    remedy: 'Meditation is the key. Connect with spirituality. Change is the law of life for you. Correct actions and change bad company.'
  }
};

function getChartPlanetsForDiv(div) {
  const usePdf = !BIRTH.useComputed;
  const ayam = getAyanamsa(BIRTH_JD, BIRTH.ayan);
  if (div === 1) {
    if (usePdf) return { planets: buildPdfPlanets(), asc: buildPdfAsc() };
    const asc = computeAsc(BIRTH_JD, BIRTH.lat, BIRTH.lon, BIRTH.utcOff, BIRTH.ayan, 1);
    const raw = computeAll(BIRTH_JD, BIRTH.ayan, 1);
    const planets = {};
    for (const [p, d] of Object.entries(raw)) {
      planets[p] = { ...d, house: s2h(d.sn, asc.sn) };
    }
    return { planets, asc };
  }
  const calcAsc = computeAsc(BIRTH_JD, BIRTH.lat, BIRTH.lon, BIRTH.utcOff, BIRTH.ayan, div);
  const divPlanets = {};
  if (usePdf) {
    for (const [p, d] of Object.entries(PDF_DATA)) {
      const sidLon = d.sn * 30 + d.deg;
      const dvLon = divLon(sidLon, div);
      const dvSn = Math.floor(dvLon / 30);
      divPlanets[p] = {
        sid: sidLon, dlon: dvLon, sn: dvSn, sign: SIGNS[dvSn], deg: (dvLon % 30).toFixed(2),
        retro: d.speed < 0, combust: d.combust, house: s2h(dvSn, calcAsc.sn)
      };
    }
  } else {
    const raw = computeAll(BIRTH_JD, BIRTH.ayan, div);
    for (const [p, d] of Object.entries(raw)) {
      divPlanets[p] = { ...d, house: s2h(d.sn, calcAsc.sn) };
    }
  }
  if (usePdf) {
    const ascSidD1 = PDF_ASC_SN * 30 + dms(16, 51, 27);
    const dvAscLon = divLon(ascSidD1, div);
    const dvAscSn = Math.floor(dvAscLon / 30);
    for (const p of Object.values(divPlanets)) p.house = ((p.sn - dvAscSn + 12) % 12) + 1;
    return { planets: divPlanets, asc: { sn: dvAscSn, sign: SIGNS[dvAscSn], dlon: dvAscLon, deg: (dvAscLon % 30).toFixed(2) } };
  }
  return { planets: divPlanets, asc: calcAsc };
}

function get10thLord(ascSn) {
  const tenthSn = (ascSn + 9) % 12;
  return { lord: LORDS[tenthSn], sign: SIGNS[tenthSn], sn: tenthSn };
}

function getElementType(sn) {
  const elements = ['Fire', 'Earth', 'Air', 'Water'];
  return elements[sn % 4];
}

// ═══════════════════════════════════════════════════════════
//  ASHTAKAVARGA COMPUTATION (Parasara Bindu Tables)
// ═══════════════════════════════════════════════════════════
// For each planet, houses (counted from contributor) where a bindu is given
const AV_BINDU = {
  Sun: {
    Sun: [1, 2, 4, 7, 8, 9, 10, 11], Moon: [3, 6, 10, 11], Mars: [1, 2, 4, 7, 8, 9, 10, 11],
    Mercury: [3, 5, 6, 9, 10, 11, 12], Jupiter: [5, 6, 9, 11], Venus: [6, 7, 12],
    Saturn: [1, 2, 4, 7, 8, 9, 10, 11], Lagna: [3, 4, 6, 10, 11, 12]
  },
  Moon: {
    Sun: [3, 6, 7, 8, 10, 11], Moon: [1, 3, 6, 7, 10, 11], Mars: [2, 3, 5, 6, 9, 10, 11],
    Mercury: [1, 3, 4, 5, 7, 8, 10, 11], Jupiter: [1, 4, 7, 8, 10, 11, 12], Venus: [3, 4, 5, 7, 9, 10, 11],
    Saturn: [3, 5, 6, 11], Lagna: [3, 6, 10, 11]
  },
  Mars: {
    Sun: [3, 5, 6, 10, 11], Moon: [3, 6, 11], Mars: [1, 2, 4, 7, 8, 10, 11],
    Mercury: [3, 5, 6, 11], Jupiter: [6, 10, 11, 12], Venus: [6, 8, 11, 12],
    Saturn: [1, 4, 7, 8, 9, 10, 11], Lagna: [1, 3, 6, 10, 11]
  },
  Mercury: {
    Sun: [5, 6, 9, 11, 12], Moon: [2, 4, 6, 8, 10, 11], Mars: [1, 2, 4, 7, 8, 9, 10, 11],
    Mercury: [1, 3, 5, 6, 9, 10, 11, 12], Jupiter: [6, 8, 11, 12], Venus: [1, 2, 3, 4, 5, 8, 9, 11],
    Saturn: [1, 2, 4, 7, 8, 9, 10, 11], Lagna: [1, 2, 4, 6, 8, 10, 11]
  },
  Jupiter: {
    Sun: [1, 2, 3, 4, 7, 8, 9, 10, 11], Moon: [2, 5, 7, 9, 11], Mars: [1, 2, 4, 7, 8, 10, 11],
    Mercury: [1, 2, 4, 5, 6, 9, 10, 11], Jupiter: [1, 2, 3, 4, 7, 8, 10, 11], Venus: [2, 5, 6, 9, 10, 11],
    Saturn: [3, 5, 6, 12], Lagna: [1, 2, 4, 5, 6, 7, 9, 10, 11]
  },
  Venus: {
    Sun: [8, 11, 12], Moon: [1, 2, 3, 4, 5, 8, 9, 11, 12], Mars: [3, 4, 6, 9, 11, 12],
    Mercury: [3, 5, 6, 9, 11], Jupiter: [5, 8, 9, 10, 11], Venus: [1, 2, 3, 4, 5, 8, 9, 10, 11],
    Saturn: [3, 4, 5, 8, 9, 10, 11], Lagna: [1, 2, 3, 4, 5, 8, 9, 11]
  },
  Saturn: {
    Sun: [1, 2, 4, 7, 8, 10, 11], Moon: [3, 6, 11], Mars: [3, 5, 6, 10, 11, 12],
    Mercury: [6, 8, 9, 10, 11, 12], Jupiter: [5, 6, 11, 12], Venus: [6, 11, 12],
    Saturn: [3, 5, 6, 11], Lagna: [1, 3, 4, 6, 10, 11]
  }
};

function computeSAV(chartData) {
  // chartData = { planets: {Sun:{sn:...}, Moon:{sn:...}, ...}, asc: {sn:...} }
  // Returns: { sav: [28,25,...] (12 houses), planetAV: {Sun:[...], ...} }
  const avPlanets = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  const contributors = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Lagna'];
  const sav = new Array(12).fill(0);
  const planetAV = {};

  avPlanets.forEach(function (planet) {
    const pav = new Array(12).fill(0);
    const binduTable = AV_BINDU[planet];
    if (!binduTable) return;

    contributors.forEach(function (contrib) {
      // Get the sign (0-11) of the contributor
      var contribSn;
      if (contrib === 'Lagna') {
        contribSn = chartData.asc.sn;
      } else {
        if (!chartData.planets[contrib]) return;
        contribSn = chartData.planets[contrib].sn;
      }
      var houses = binduTable[contrib];
      if (!houses) return;
      houses.forEach(function (h) {
        // h is 1-based house from contributor's sign
        var targetSign = (contribSn + h - 1) % 12;
        pav[targetSign] += 1;
      });
    });

    planetAV[planet] = pav;
    for (var i = 0; i < 12; i++) sav[i] += pav[i];
  });

  // Convert sign-based SAV to house-based SAV
  var ascSn = chartData.asc.sn;
  var houseSAV = new Array(12).fill(0);
  var housePlanetAV = {};
  avPlanets.forEach(function (p) { housePlanetAV[p] = new Array(12).fill(0); });

  for (var i = 0; i < 12; i++) {
    var signIdx = (ascSn + i) % 12;
    houseSAV[i] = sav[signIdx];
    avPlanets.forEach(function (p) {
      housePlanetAV[p][i] = planetAV[p][signIdx];
    });
  }

  return { sav: houseSAV, planetAV: housePlanetAV, totalPoints: houseSAV.reduce(function (a, b) { return a + b; }, 0) };
}
var BNN_YOGAS = [
  { p: ['Jupiter', 'Venus', 'Mercury'], t: 'Early Marriage', c: 'Marriage' },
  { p: ['Venus', 'Saturn'], t: 'Delayed Marriage', c: 'Marriage' },
  { p: ['Sun', 'Moon', 'Saturn'], t: 'Late Marriage', c: 'Marriage' },
  { p: ['Mars', 'Jupiter'], t: 'Happy Married Life', c: 'Marriage' },
  { p: ['Mars', 'Saturn'], t: 'Multiple Marriages / Disputes', c: 'Marriage' },
  { p: ['Sun', 'Moon', 'Saturn'], t: 'Service / Govt Benefits', c: 'Career' },
  { p: ['Sun', 'Mars', 'Saturn'], t: 'Govt Job / Authority', c: 'Career' },
  { p: ['Sun', 'Jupiter', 'Saturn'], t: 'Politician / Leader', c: 'Career' },
  { p: ['Mars', 'Saturn'], t: 'Police / Technical', c: 'Career' }
];
var BNN_PROPERTY_YOGAS = [
  { p: ['Venus', 'Jupiter'], t: 'Beautiful house with exquisite furniture' },
  { p: ['Venus', 'Mercury'], t: 'Duplex / Commercial Complex' },
  { p: ['Venus', 'Mercury', 'Rahu'], t: 'Old or ancestral property' },
  { p: ['Venus', 'Rahu'], t: 'Multi-storied building / Apartment' },
  { p: ['Venus', 'Saturn'], t: 'Property acquired after marriage' },
  { p: ['Venus', 'Saturn', 'Sun'], t: 'Government-allotted quarters' },
  { p: ['Venus', 'Mars'], t: 'Ordinary / Simple house' }
];
var BNN_SPIRITUAL_YOGAS = [
  { p: ['Jupiter', 'Ketu'], t: 'Soul Silence / Spiritual Blockage', r: 'Parad Shivling Remedy recommended' },
  { p: ['Saturn', 'Jupiter'], dist: 11, t: 'Karmic Lock - Burden without reason', r: 'Search for surrender, not mantras' },
  { p: ['Ketu', 'Venus'], t: 'Mantras stop working (Spiritual impasse)', r: '' },
  { p: ['Ketu', 'Mercury'], t: 'Learning blocks / Intellectual spiritual impasse', r: '' },
  { p: ['Sun', 'Saturn', 'Mars'], t: 'Ego vs Soul War', r: '' }
];
var BNN_NAK_PROPERTIES = {
  Sun: { biz: "Government, leadership, high-status projects.", mar: "Partner from a respectable or authoritative family." },
  Moon: { biz: "Public reach, travel, emotional products.", mar: "Emotional and caring partner; focus on family peace." },
  Mars: { biz: "Technical, physical effort, property, strategy.", mar: "Active, energetic, sometimes argumentative partner." },
  Mercury: { biz: "Trade, commerce, analytical work, communication.", mar: "Intellectual, communicative, youthful partner." },
  Jupiter: { biz: "Expansion, wisdom, legal or financial counseling.", mar: "Wise, virtuous, traditional partner; blessings in union." },
  Venus: { biz: "Luxury, arts, creative finance, jewelry.", mar: "Artistic, beautiful, romantic partner; harmony-focused." },
  Saturn: { biz: "Hard work, structural projects, long-term stability.", mar: "Mature, disciplined, older partner; stability comes slowly." }
};
var BNN_REMEDY_RITUALS = {
  Saturn: "Serve the elderly, feed black dogs, perform Shani Shanti rituals. Saturn demands discipline and patience.",
  Venus: "Respect the feminine energy, donate white clothes to the needy, perform Lakshmi Puja for relationship harmony.",
  Jupiter: "Respect your Guru, donate yellow items (like gram lentils), read spiritual texts for wisdom and expansion.",
  Mars: "Perform Hanuman Chalisa, volunteer for physical service, donate red items to channelize energy positively.",
  Mercury: "Donate books or green items, practice conscious communication, plant trees for intellectual growth.",
  Sun: "Surya Namaskar at sunrise, respect the father figure, donate wheat/copper for authority and health.",
  Moon: "Respect the mother figure, donate milk/water on Mondays, practice meditation for emotional stability."
};

function generateAdvancedReport(type, planets, asc) {
  const isBiz = type === 'business';
  const karaka = isBiz ? 'Saturn' : 'Venus';
  const kData = planets[karaka];
  if (!kData) return `<div class="error">Karaka ${karaka} not found in chart.</div>`;

  const upagrahas = calculateUpagrahas();
  const exchanges = findParivartana(planets);
  const circuit = getBNNConversations(karaka, planets);
  const circNames = [karaka, ...circuit.map(c => c.p)];

  exchanges.forEach(ex => {
    if (circNames.includes(ex.p1) || circNames.includes(ex.p2)) {
      if (!circNames.includes(ex.p1)) circNames.push(ex.p1);
      if (!circNames.includes(ex.p2)) circNames.push(ex.p2);
    }
  });

  const matches = BNN_YOGAS.filter(y => {
    if (isBiz && y.c !== 'Career') return false;
    if (!isBiz && y.c !== 'Marriage') return false;
    return y.p.every(yp => circNames.includes(yp));
  });

  const spiritMatches = BNN_SPIRITUAL_YOGAS.filter(y => {
    const meetP = y.p.every(yp => circNames.includes(yp));
    if (!meetP) return false;
    if (y.dist !== undefined) {
      const p1Data = planets[y.p[0]], p2Data = planets[y.p[1]];
      if (!p1Data || !p2Data) return false;
      const realDist = (p2Data.sn - p1Data.sn + 12) % 12;
      return realDist === y.dist;
    }
    return true;
  });

  let html = `<div class="advanced-report" style="font-family:'Outfit', sans-serif; color:var(--text); line-height:1.6;">`;
  const sagesData = analyzeSagesMethodology(planets, asc);
  const timingData = getTimingSutras(planets, asc, getPos(new Date()));

  // 📜 CLASSICAL SAGES METHODOLOGY & 4-COLUMN REPORT
  html += `<div style="background:rgba(255,255,255,0.02); border:1px solid var(--border); border-radius:12px; overflow:hidden; margin-bottom:20px; box-shadow:0 4px 12px rgba(0,0,0,0.3);">
    <div style="background:linear-gradient(90deg, rgba(255,100,100,0.1), rgba(255,155,58,0.1)); padding:15px; border-bottom:1px solid var(--border);">
      <h3 style="color:var(--rose); font-size:14px; margin:0; text-transform:uppercase; letter-spacing:1px; display:flex; justify-content:space-between; align-items:center;">
        <span>📜 Detailed Marriage Analysis Report</span>
        <span style="color:var(--gold); font-size:10px; font-weight:normal;">Classical Sages Methodology</span>
      </h3>
    </div>
    
    <div style="display:flex; flex-direction:column; gap:12px;">
      ${sagesData.map((s, idx) => {
    const col = s.type === 'Major' ? 'var(--gold)' : s.type === 'Timing' ? 'var(--cyan)' : 'var(--rose)';
    return `
          <div style="background:rgba(255,255,255,0.03); border:1px solid var(--border); border-radius:10px; padding:15px; border-left:5px solid ${col}; box-shadow:0 2px 8px rgba(0,0,0,0.2);">
            <div style="display:flex; justify-content:space-between; align-items:start; margin-bottom:10px; border-bottom:1px solid rgba(255,255,255,0.05); padding-bottom:8px;">
               <div>
                 <div style="font-weight:900; color:${col}; font-size:12px; text-transform:uppercase; letter-spacing:0.5px;">${s.sage}: ${s.title}</div>
                 <div style="font-size:9px; color:var(--muted); margin-top:2px;">${s.type || 'Rule-based'} Indicator</div>
               </div>
               <div style="font-size:11px; color:var(--gold2); font-weight:bold; background:rgba(200,168,75,0.1); padding:2px 8px; border-radius:4px; border:1px solid rgba(200,168,75,0.2);">
                 🕒 ${s.time}
               </div>
            </div>
            
            <div style="display:flex; flex-direction:column; gap:8px;">
              <div style="background:rgba(0,0,0,0.2); padding:8px 12px; border-radius:6px;">
                <div style="font-size:9px; color:var(--muted); text-transform:uppercase; margin-bottom:4px; font-weight:bold;">Cause (The Yoga)</div>
                <div style="font-size:11px; color:var(--text); font-style:italic; line-height:1.4;">"${s.cause}"</div>
              </div>
              
              <div style="display:grid; grid-template-columns: 1fr 1fr; gap:10px;">
                <div style="background:rgba(58,240,255,0.05); padding:8px 10px; border-radius:6px; border:1px solid rgba(58,240,255,0.1);">
                  <div style="font-size:9px; color:var(--cyan); text-transform:uppercase; margin-bottom:2px; font-weight:bold;">Effect</div>
                  <div style="font-size:10.5px; color:var(--text); line-height:1.3;">${s.effect}</div>
                </div>
                <div style="background:rgba(61,255,155,0.05); padding:8px 10px; border-radius:6px; border:1px solid rgba(61,255,155,0.1);">
                  <div style="font-size:9px; color:var(--green); text-transform:uppercase; margin-bottom:2px; font-weight:bold;">Result</div>
                  <div style="font-size:10.5px; color:var(--text); line-height:1.3;">${s.result}</div>
                </div>
              </div>
            </div>
          </div>
        `;
  }).join('') || '<div style="padding:30px; text-align:center; color:var(--muted); font-size:12px;">No specific sage-based hits found for current transits.</div>'}
    </div>
  </div>`;

  // 📅 TIMING WINDOWS (Consolidated Current Activation)
  if (timingData.length > 0) {
    html += `<div style="background:rgba(58,240,255,0.05); border:1px solid rgba(58,240,255,0.2); border-radius:12px; padding:15px; margin-bottom:20px; box-shadow:0 4px 12px rgba(58,240,255,0.1);">
      <h3 style="color:var(--cyan); font-size:12px; margin:0 0 12px 0; text-transform:uppercase; letter-spacing:1px; border-bottom:1px solid rgba(58,240,255,0.2); padding-bottom:8px;">📅 Immediate Precise Timing Windows</h3>
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:12px;">
        ${timingData.map(t => `
          <div style="background:rgba(255,255,255,0.03); padding:10px; border-radius:8px; border-left:3px solid ${t.type === 'Year' ? 'var(--gold)' : 'var(--cyan)'};">
            <div style="font-size:11px; font-weight:bold; color:var(--text); margin-bottom:4px;">${t.title}</div>
            <div style="font-size:10px; color:var(--text-dim); line-height:1.4;">${t.desc}</div>
          </div>
        `).join('')}
      </div>
    </div>`;
  }

  const str = getKarakaStrength(karaka, kData.sn);
  html += `<div class="biz-summary" style="border-color:${str.color}; background:rgba(255,255,255,0.02);">`;
  html += `<h3 style="color:${str.color};"><span style="margin-right:8px;">💎</span> Karaka Core (${karaka})</h3>`;
  html += `<div style="display:flex;justify-content:space-between;margin-bottom:10px;">`;
  html += `<span>Placed in ${kData.sign} (H${kData.house})</span>`;
  html += `<span style="font-weight:900;color:${str.color}">${str.label}</span>`;
  html += `</div>`;
  if (kData.retro) html += `<div class="alert-mini" style="color:var(--amber);background:rgba(255,155,58,0.05);padding:4px;border-radius:4px;font-size:10px;margin-bottom:5px;">⚠ <strong>Retrograde:</strong> Results may be delayed.</div>`;
  html += `</div>`;

  const anukari = getAnukariPlanets(karaka, planets);
  if (anukari.length > 0) {
    html += `<div class="biz-summary"><h3>📜 Anukari (Supporting) Circuit</h3><div class="biz-fields">`;
    anukari.forEach(a => {
      html += `<span class="biz-field">${a.p} (${a.dist})</span>`;
    });
    html += `</div></div>`;
  }

  const opposingH = (kData.house + 6) % 12 || 12;
  const oppPlanets = Object.entries(planets).filter(([p, pd]) => pd.house === opposingH).map(p => p[0]);
  if (oppPlanets.length > 0) {
    html += `<div class="biz-summary" style="border-color:var(--rose);"><h3>🚫 Resistance & Opposition</h3>`;
    html += `<div style="font-size:10px;"><strong>Opposition (7th):</strong> ${oppPlanets.join(', ')} causes challenge to ${karaka}.</div>`;
    html += `</div>`;
  }

  html += getJaiminiReportHTML(type, planets);

  if (isBiz) {
    const ss = getSadeSatiDetails();
    if (ss) {
      html += `<div class="shimmer" style="padding:8px;border-radius:4px;margin-bottom:10px;border:1px solid rgba(255,155,58,0.3);">`;
      html += `<div style="color:var(--amber);font-weight:900;font-size:11px;">⚠️ Sade Sati: ${ss.label}</div>`;
      html += `<div style="font-size:10px;margin-top:4px;">${ss.desc}</div>`;
      html += `</div>`;
    }
    const returns = getSaturnReturnDetails();
    html += `<div style="font-size:10px;margin-bottom:10px;">`;
    html += `<strong>Saturn Cycles:</strong><br>`;
    returns.forEach(r => html += `<span class="biz-field" style="font-size:9px;margin-right:5px;">Cycle ${r.cycle}: Age ${r.age} (${r.year})</span>`);
    html += `</div>`;
    html += `<p style="font-size:9.5px;color:var(--muted);">Saturn in H${kData.house} tests your ${isBiz ? (kData.house === 10 ? 'career-status' : kData.house === 6 ? 'daily routines' : 'financial foundation') : 'spouse connection'}. Success is inevitable but slow.</p>`;
  }
  html += `</div>`;

  if (matches.length > 0) {
    html += `<div class="biz-summary" style="border-color:var(--gold);"><h3>🌟 Step 9: Specialized BNN Yogas</h3><ul>`;
    matches.forEach(m => html += `<li style="margin-bottom:4px;"><strong>${m.t}</strong>: Indicates success via ${m.p.join(' + ')} interactions.</li>`);
    html += `</ul></div>`;
  }

  if (spiritMatches.length > 0) {
    html += `<div class="biz-summary" style="border-color:var(--violet);"><h3>🧘 Soul Silence Diagnostics</h3><ul>`;
    spiritMatches.forEach(m => html += `<li><strong>${m.t}</strong>: ${m.r || 'A deeper spiritual search is indicated.'}</li>`);
    html += `</ul></div>`;
  }

  // Unified Timing Timeline handled by runCompleteMarriageTiming

  const nakProp = BNN_NAK_PROPERTIES[LORDS[kData.sn]] || {};
  html += `<div class="biz-remedy">`;
  html += `<div class="biz-remedy-title">✨ Step 10: Remedies & Mitigation</div>`;
  html += `<p>${BNN_REMEDY_RITUALS[karaka] || 'Connect with the divine nature of ' + karaka + '.'}</p>`;
  if (isBiz && nakProp.biz) html += `<p style="margin-top:8px;"><strong>Strategic Alignment:</strong> ${nakProp.biz}</p>`;
  if (!isBiz && nakProp.mar) html += `<p style="margin-top:8px;"><strong>Relationship Alignment:</strong> ${nakProp.mar}</p>`;
  html += `</div>`;

  html += `</div>`;
  return html;
}
/**
 * Router for BNN-based analysis (Career/Marriage) from Prashna or other panels.
 */
function runBNNAnalysis(type) {
  if (type === 'bnn_career' || type === 'business') {
    if (typeof runBusinessAnalysis === 'function') {
      runBusinessAnalysis();
    } else {
      console.error("runBusinessAnalysis not found.");
    }
  } else if (type === 'bnn_marriage' || type === 'marriage') {
    if (typeof runMarriageAnalysis === 'function') {
      runMarriageAnalysis();
    } else {
      console.error("runMarriageAnalysis not found.");
    }
  }
}
// Agent 18: keep the interactive SBC host outside bizContent, which the
// legacy business renderer recreates through innerHTML concatenation.
function refreshBusinessSBC() {
  const details=document.getElementById('bizSbcDetails'), host=document.getElementById('bizSbcHost'), panel=document.getElementById('bizPanel');
  if(!details||!host||!panel)return;
  panel.classList.toggle('sbc-business-expanded',details.open);
  if(!details.open){host.replaceChildren();return;}
  try {
    if(!window.SBC_UI?.mount)throw new Error('SBC provider not loaded.');
    window.SBC_UI.mount(host,{scope:'biz-',mode:'business',targetDate:new Date()});
  } catch(e){host.textContent='SBC unavailable: '+e.message;}
}
document.getElementById('bizSbcDetails')?.addEventListener('toggle',refreshBusinessSBC);
function runBusinessAnalysis() {
  console.log("STARTING BUSINESS ANALYSIS...");
  var el = document.getElementById('bizContent');
  if (!el) { console.error("bizContent element not found"); return; }
  el.innerHTML = '';
  refreshBusinessSBC();
  try { if(window.AGENT76_TYPES) el.innerHTML += window.AGENT76_TYPES.selected('profession',{includeSource:true}); } catch(e) { console.warn('Profession types unavailable',e); }
  try { if(!window.AGENT76_TYPES&&window.AGENT75_KP) el.innerHTML += window.AGENT75_KP.renderSelected(['business','profession']); } catch(e) { console.warn('Source guide unavailable',e); }

  // KP 249-division book: 10th cusp profession, 4th spouse profession, Lagna nature.
  if (window.KP_PREDICTION_11?.renderForBusinessPanel) {
    try { el.insertAdjacentHTML('beforeend', window.KP_PREDICTION_11.renderForBusinessPanel()); }
    catch (e) { console.warn('KP business reference failed:', e); }
  }

  // Yogi / Sahayogi / Avayogi graha: placement in D1 + D10, gemstone rule, dasha windows
  if (window.YOGI_GRAHA?.renderBusinessPanel) {
    try { el.insertAdjacentHTML('beforeend', window.YOGI_GRAHA.renderBusinessPanel()); }
    catch (e) { console.warn('Yogi graha panel failed:', e); }
  }

  var charts = [
    { div: 1, label: 'D1', name: 'Rasi (Birth Chart)' },
    { div: 2, label: 'D2', name: 'Hora (Wealth)' },
    { div: 9, label: 'D9', name: 'Navamsha (Destiny)' },
    { div: 10, label: 'D10', name: 'Dasamsa (Career)' }
  ];

  var analysis = [];
  var allFieldsHash = {}; // Use simple object instead of Map for ES5

  // 1. ASHTAKAVARGA (SAV) FIRST
  try {
    var d1DataSAV = getChartPlanetsForDiv(1);
    if (d1DataSAV && typeof computeSAV === 'function') {
      var savData = computeSAV(d1DataSAV);
      var sav = savData.sav;
      var h1 = sav[0], h2 = sav[1], h6 = sav[5], h7 = sav[6], h10 = sav[9], h11 = sav[10], h12 = sav[11];

      var sHTML = '<div class="biz-summary" style="border-color:var(--gold);">';
      sHTML += '<h3 style="color:var(--gold);"><span style="margin-right:8px;">\uD83D\uDCCA</span> Ashtakavarga Career Analysis (SAV)</h3>';
      sHTML += '<div style="font-family:\'Courier New\',monospace;font-size:10px;margin-bottom:15px;color:var(--muted);background:rgba(255,191,0,0.05);padding:4px 8px;border-radius:4px;display:inline-block;">Reference: Standard Strength ~28 Bindus</div>';

      // Bindu Display Grid
      var items = [
        { h: 1, v: h1, l: 'Personality' }, { h: 2, v: h2, l: 'Wealth/Assets' }, { h: 6, v: h6, l: 'Service/Comp.' },
        { h: 7, v: h7, l: 'Business/Partners' }, { h: 10, v: h10, l: 'Karma/Power' }, { h: 11, v: h11, l: 'Gains/Income' }, { h: 12, v: h12, l: 'Expenses/Loss' }
      ];

      sHTML += '<div style="margin-bottom:20px;">';
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var pct = Math.min(100, (it.v / 45) * 100);
        var clr = it.v >= 30 ? '#4ade80' : it.v >= 25 ? '#fbbf24' : '#f87171';
        sHTML += '<div class="sav-grid" style="margin-bottom:6px;"><div class="sav-lbl" title="' + it.l + '">H' + it.h + '</div>';
        sHTML += '<div class="sav-bar-bg" style="height:6px;"><div class="sav-bar-fill" style="width:' + pct + '%;background:' + clr + '"></div></div>';
        sHTML += '<div class="sav-val" style="color:' + clr + ';font-weight:700;">' + it.v + '</div></div>';
      }
      sHTML += '</div>';

      // Comparison Tests
      sHTML += '<div style="display:grid;grid-template-columns:1fr;gap:10px;margin-bottom:15px;">';

      // 1. Primary Test: H6 vs H11
      var primRes = (h11 > h6) ? "BUSINESS" : (h6 > h11) ? "JOB/SERVICE" : "EQUAL";
      var primClr = (h11 > h6) ? "var(--gold)" : (h6 > h11) ? "var(--cyan)" : "var(--violet)";
      sHTML += '<div style="padding:10px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.05);border-radius:6px;">';
      sHTML += '<div style="font-size:9px;color:var(--muted);text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;">Primary Test (H6 vs H11)</div>';
      sHTML += '<div style="display:flex;justify-content:space-between;align-items:center;">';
      sHTML += '<div style="font-weight:900;color:' + primClr + ';font-size:14px;">' + primRes + '</div>';
      sHTML += '<div style="font-family:\'Courier New\',monospace;font-size:11px;color:var(--muted);">Gains(' + h11 + ') ' + (h11 > h6 ? '>' : h11 < h6 ? '<' : '=') + ' Service(' + h6 + ')</div>';
      sHTML += '</div></div>';

      // 2. Profitability: H11 vs H12
      var profRes = (h11 >= h12) ? "PROFITABLE" : "RISKY (H12 > H11)";
      var profClr = (h11 >= h12) ? "#4ade80" : "#f87171";
      sHTML += '<div style="padding:10px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.05);border-radius:6px;">';
      sHTML += '<div style="font-size:9px;color:var(--muted);text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;">Sustainability (H11 vs H12)</div>';
      sHTML += '<div style="display:flex;justify-content:space-between;align-items:center;">';
      sHTML += '<div style="font-weight:900;color:' + profClr + ';font-size:12px;">' + profRes + '</div>';
      sHTML += '<div style="font-family:\'Courier New\',monospace;font-size:11px;color:var(--muted);">In(' + h11 + ') vs Out(' + h12 + ')</div>';
      sHTML += '</div></div>';

      // 3. Personality: H1 strength
      var persRes = (h1 >= 28) ? "Leader / Independent" : (h1 < 25) ? "Structural / Team" : "Versatile";
      var persClr = (h1 >= 28) ? "var(--gold)" : "var(--cyan)";
      sHTML += '<div style="padding:10px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.05);border-radius:6px;">';
      sHTML += '<div style="font-size:9px;color:var(--muted);text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;">Personality (H1 Strength)</div>';
      sHTML += '<div style="display:flex;justify-content:space-between;align-items:center;">';
      sHTML += '<div style="font-weight:900;color:' + persClr + ';font-size:12px;">' + persRes + '</div>';
      sHTML += '<div style="font-family:\'Courier New\',monospace;font-size:11px;color:var(--muted);">Bindus: ' + h1 + '</div>';
      sHTML += '</div></div>';

      sHTML += '</div>';

      // Advanced Conditions
      var conditions = [];
      if (h11 > h6 && h11 > h7 && h11 > h10) conditions.push("\uD83C\uDF1F <strong>High Earnings Potential:</strong> H11 is the strongest house.");
      if (h7 >= h10) conditions.push("\u2705 <strong>Biz Support:</strong> H7 (Partners) is stronger than/equal to H10 (Karma).");
      if (h6 >= h10 && h10 >= h7) conditions.push("\u2705 <strong>Job Support:</strong> H6 (Service) satisfies structural sequence.");
      if (h12 > h11) conditions.push("\u26A0 <strong>Warning:</strong> H12 (Expenses) > H11 (Gains). Sustainability risk in independent biz.");

      if (conditions.length > 0) {
        sHTML += '<div style="font-size:11px;background:rgba(255,255,255,0.05);padding:12px;border-radius:8px;border:1px dashed rgba(255,255,255,0.1);">';
        for (var k = 0; k < conditions.length; k++) {
          sHTML += '<div style="margin-bottom:6px;line-height:1.4;">' + conditions[k] + '</div>';
        }
        sHTML += '</div>';
      }

      // Final SAV Verdict
      var finalVerdict = "";
      var finalClr = "";
      if (h11 > h6 + 2 && h7 >= h10 && h11 >= h12) { finalVerdict = "IDEAL FOR BUSINESS"; finalClr = "var(--gold)"; }
      else if (h6 > h11 + 2 && h6 >= h10) { finalVerdict = "IDEAL FOR JOB / SERVICE"; finalClr = "var(--cyan)"; }
      else { finalVerdict = "MIXED / TRANSITIONAL PATH"; finalClr = "var(--violet)"; }

      sHTML += '<div style="margin-top:20px;padding:12px;background:' + finalClr + '15;color:' + finalClr + ';border:2px solid ' + finalClr + ';border-radius:8px;text-align:center;font-weight:900;letter-spacing:1px;font-size:16px;box-shadow:0 4px 12px ' + finalClr + '20;">' + finalVerdict + '</div>';

      sHTML += '</div>';
      el.innerHTML += sHTML;
      console.log("SAV RENDERED");
    }
  } catch (e) { console.error("SAV FAIL", e); }

  // 1.6 TARA CHAKRA (from Moon Nakshatra)
  try {
    if (BIRTH_PLANETS && BIRTH_PLANETS.Moon && typeof renderTaraChakra === 'function') {
      var moonSid = BIRTH_PLANETS.Moon.sid;
      var moonNakIdx = Math.floor(((moonSid % 360) + 360) % 360 / (360 / 27)) % 27;
      el.innerHTML += renderTaraChakra(moonNakIdx);
      console.log('TARA CHAKRA RENDERED for nakIdx:', moonNakIdx);
    }
  } catch (e) { console.error('TARA CHAKRA FAIL', e); }

  // 1.62 D9 (NAVAMSHA) BUSINESS-TYPE ANALYSIS
  try {
    if (BIRTH_PLANETS && BIRTH_ASC && typeof renderD9BusinessType === 'function' && typeof window.getVargaData === 'function') {
      el.innerHTML += renderD9BusinessType(BIRTH_PLANETS, BIRTH_ASC.sn, LORDS, SIGNS, (lon, vn) => window.getVargaData(lon, vn).sign);
      console.log('D9 BUSINESS TYPE RENDERED');
    }
  } catch (e) { console.error('D9 BUSINESS TYPE FAIL', e); }
  // 1.62b 88TH NAVAMSA (ASHTASHITI NAVAMSA) CAREER CAUTION
  try {
    if (BIRTH_PLANETS && BIRTH_ASC && typeof renderNavamsa88BusinessSection === 'function') {
      el.innerHTML += renderNavamsa88BusinessSection(BIRTH_PLANETS, BIRTH_ASC);
      console.log('88TH NAVAMSA BUSINESS SECTION RENDERED');
    }
  } catch (e) { console.error('88TH NAVAMSA BUSINESS SECTION FAIL', e); }
  // 1.63 ASHTAKAVARGA BUSINESS SECRETS (Poshak Khanda, effort-vs-income, work rhythm, savings vs investment, rivals vs growth)
  try {
    if (BIRTH_PLANETS && BIRTH_ASC && window.ASHTAKVARGA_SECRETS_DISPLAY && window.ASHTAKVARGA) {
      el.innerHTML += window.ASHTAKVARGA_SECRETS_DISPLAY.renderForBusinessPanel(BIRTH_PLANETS, BIRTH_ASC.sn, parseFloat(BIRTH_ASC.deg) || 0, LORDS);
      console.log('ASHTAKAVARGA BUSINESS SECRETS RENDERED');
    }
  } catch (e) { console.error('ASHTAKAVARGA BUSINESS SECRETS FAIL', e); }
  // 1.64 STEP-BY-STEP BUSINESS READING (karma nakshatra, 73rd navamsha, dasha test) + D10 DEITIES (step_by_step_ext.js, deity_ext.js)
  try {
    if (BIRTH_PLANETS && BIRTH_ASC && window.STEP_BY_STEP_EXT) {
      let dCtx = {};
      try { const ref = (typeof TODAY !== 'undefined') ? TODAY : new Date(); const md = (typeof getVimsh === 'function') ? getVimsh(ref) : null; const ad = md && md.subs ? md.subs.find(s => ref >= s.start && ref < s.end) : null; dCtx = { md: md ? md.lord : null, ad: ad ? ad.lord : null }; } catch (e2) { dCtx = {}; }
      el.innerHTML += window.STEP_BY_STEP_EXT.renderForBusinessPanel({ planets: BIRTH_PLANETS, asc: BIRTH_ASC, dasha: dCtx });
      if (window.DEITY_EXT) el.innerHTML += window.DEITY_EXT.renderForPanel({ planets: BIRTH_PLANETS, asc: BIRTH_ASC, only: 'd10', title: 'D10 Deities: career direction' });
    }
  } catch (e) { console.error('STEP-BY-STEP BUSINESS FAIL', e); }
  // 1.65 PANCHANG + BUSINESS MUHURTA + AUSPICIOUS CALENDAR GENERATOR
  try {
    if (window.PANCHANG_ENGINE && window.BUSINESS_MUHURTA && window.BIRTH) {
      el.innerHTML += window.BUSINESS_MUHURTA.renderDateTimePickerUI(new Date());
      el.innerHTML += window.BUSINESS_MUHURTA.renderCalendarGeneratorUI();
      setTimeout(() => {
        // Buttons/inputs only exist in the DOM now that the HTML above has been inserted, so wire them up here.
        // wireDateTimePicker also performs the initial Panchang/Business-Muhurta render (defaulting to "now")
        // and lets the user recalculate for any other date/time afterwards.
        window.BUSINESS_MUHURTA.wireDateTimePicker({ lat: window.BIRTH.lat, lon: window.BIRTH.lon, utcOffsetHours: window.BIRTH.utcOff });
        // Buttons only exist in the DOM now that the HTML above has been inserted, so wire them up here.
        window.BUSINESS_MUHURTA.wireCalendarGenerator({ lat: window.BIRTH.lat, lon: window.BIRTH.lon, utcOffsetHours: window.BIRTH.utcOff });
        console.log('PANCHANG / BUSINESS MUHURTA / CALENDAR GENERATOR RENDERED');
      }, 100);
    }
  } catch (e) { console.error('BUSINESS MUHURTA FAIL', e); }
  // 1.5 ADVANCED BNN & JAIMINI ANALYSIS (NEW)
  try {// generateAdvancedReport (advanced_analysis.js) is undefined/broken in this
    // build — was failing silently here (caught below, only logged to console).
    // Using the self-contained BNN_ENGINE instead.
    if (window.BNN_ENGINE && BIRTH_PLANETS) {
      const bnnGender = (window.BIRTH && window.BIRTH.gender) || 'male';
      const bnnChart = window.BNN_ENGINE.buildChart(BIRTH_PLANETS, BIRTH_ASC || {});
      const advancedBNN = window.BNN_ENGINE.runFullAnalysis(bnnChart, { gender: bnnGender }).html;
      el.innerHTML += advancedBNN;
    }
  } catch (e) { console.error("ADVANCED BNN FAIL", e); }

  // 2. CHART LOOP
  for (var j = 0; j < charts.length; j++) {
    var ch = charts[j];
    var data = getChartPlanetsForDiv(ch.div);
    if (!data || !data.asc) continue;

    var tenthInfo = get10thLord(data.asc.sn);
    var lordName = tenthInfo.lord;
    var lordData = data.planets[lordName];
    if (!lordData) continue;

    var houseIn = lordData.house;
    var signIn = SIGNS[lordData.sn];
    var isRetro = lordData.retro || false;
    var isCombust = lordData.combust || false;
    var elType = getElementType(lordData.sn);

    var d9H = (ch.div === 9) ? (D9_10L_HOUSE[houseIn] || null) : null;
    var navSignLord = LORDS[lordData.sn];

    var pFields = BIZ_PLANET_FIELDS[navSignLord] || [];
    var lFields = BIZ_PLANET_FIELDS[lordName] || [];

    pFields.concat(lFields).forEach(function (f) {
      allFieldsHash[f] = (allFieldsHash[f] || 0) + 1;
    });
    if (d9H) {
      d9H.fields.forEach(function (f) { allFieldsHash[f] = (allFieldsHash[f] || 0) + 2; });
    }

    analysis.push({
      ch: ch, tenthInfo: tenthInfo, lordName: lordName, lordData: lordData,
      houseIn: houseIn, signIn: signIn, isRetro: isRetro, isCombust: isCombust,
      elType: elType, d9H: d9H, navSignLord: navSignLord, pFields: pFields, lFields: lFields
    });
  }

  // 3. TOP FIELDS
  var fieldArray = [];
  for (var fKey in allFieldsHash) { fieldArray.push([fKey, allFieldsHash[fKey]]); }
  fieldArray.sort(function (a, b) { return b[1] - a[1]; });
  var topF = fieldArray.slice(0, 8);

  var topHTML = '<div class="biz-summary"><h3>\uD83C\uDFC6 Recommended Fields</h3><ul>';
  for (var k = 0; k < topF.length; k++) {
    topHTML += '<li>' + topF[k][0] + ' <span style="color:var(--cyan);font-size:9px">(\u00D7' + topF[k][1] + ')</span></li>';
  }
  topHTML += '</ul></div>';
  el.innerHTML += topHTML;

  // 4. CARDS
  for (var m = 0; m < analysis.length; m++) {
    var a = analysis[m];
    var clr = PCFG[a.lordName] ? PCFG[a.lordName].color : '#CCC';
    var sym = PCFG[a.lordName] ? PCFG[a.lordName].sym : '?';
    var c = '<div class="biz-card" style="border-left-color:' + clr + '">';
    c += '<div class="biz-card-title"><span class="biz-chart-lbl">' + a.ch.label + '</span> ' + a.ch.name + '</div>';
    c += '<div style="margin-bottom:6px;">';
    if (a.d9H) {
      c += '<div style="margin:8px 0;padding:8px;background:rgba(155,111,255,.06);border:1px solid rgba(155,111,255,.15);border-radius:3px;">';
      c += '<div style="font-family:Palatino,serif;font-size:11px;font-weight:700;color:var(--violet);margin-bottom:4px;">\u2609 Navamsha: ' + a.d9H.title + '</div>';
      c += '<div style="font-family:\'Courier New\',monospace;font-size:9px;color:var(--muted);margin-bottom:4px;">' + a.d9H.nature + '</div>';
      c += '<div class="biz-fields">';
      a.d9H.fields.forEach(function (f) {
        c += '<span class="biz-field" style="background:rgba(155,111,255,.1);border-color:rgba(155,111,255,.25);color:var(--violet);">' + f + '</span>';
      });
      c += '</div><div class="biz-desc">' + a.d9H.desc + '</div></div>';
    }

    // Planet-based fields
    c += '<div style="margin-bottom:4px;font-family:\'Courier New\',monospace;font-size:9px;color:var(--cyan);letter-spacing:1px;">FIELDS BY SIGN LORD (' + a.navSignLord + '):</div>';
    c += '<div class="biz-fields">';
    a.pFields.slice(0, 6).forEach(function (f) { c += '<span class="biz-field">' + f + '</span>'; });
    c += '</div>';
    c += '<div style="margin:4px 0;font-family:\'Courier New\',monospace;font-size:9px;color:var(--cyan);letter-spacing:1px;">FIELDS BY 10th LORD (' + a.lordName + '):</div>';
    c += '<div class="biz-fields">';
    a.lFields.slice(0, 6).forEach(function (f) { c += '<span class="biz-field">' + f + '</span>'; });
    c += '</div>';

    // D10 element insight
    if (a.ch.div === 10) {
      var d10Insight = '';
      if (a.elType === 'Fire') d10Insight = 'Fire element (Aries, Leo, Sag) in D10 indicates authoritative posts, government jobs, administrative roles, leadership. High energy and drive.';
      else if (a.elType === 'Earth') d10Insight = 'Earth element (Taurus, Virgo, Cap) in D10 indicates business, trading, logistics, banking, and real estate. Practical and results-oriented.';
      else if (a.elType === 'Air') d10Insight = 'Air element (Gemini, Libra, Aqua) in D10 indicates communication, tech, research, consulting, and intellectual services.';
      else if (a.elType === 'Water') d10Insight = 'Water element (Cancer, Scorpio, Pis) in D10 indicates hospitality, liquids, arts, healing, and sensitive/caring roles.';

      if (d10Insight) {
        c += `<div style="margin-top:10px;padding:10px;background:rgba(58,240,255,0.05);border:1px solid rgba(58,240,255,0.1);border-radius:6px;font-size:10.5px;">`;
        c += `<div style="color:var(--cyan);font-weight:900;font-size:9px;margin-bottom:4px;text-transform:uppercase;">D10 ELEMENTAL INSIGHT</div>`;
        c += `<div style="line-height:1.4;margin:0;">${d10Insight}</div>`;
        c += `</div>`;
      }
      var d10Data = getChartPlanetsForDiv(10);
      var d10LL = LORDS[d10Data.asc.sn];
      var d10LLD = d10Data.planets[d10LL];
      if (d10LLD) {
        c += '<div style="margin-top:6px;font-family:\'Courier New\',monospace;font-size:9px;color:var(--muted);">D10 Lagna: ' + SIGNS[d10Data.asc.sn] + ' \u00B7 Lagna Lord: ' + d10LL + ' in ' + d10LLD.sign + ' (H' + (d10LLD.house || s2h(d10LLD.sn, d10Data.asc.sn)) + ')</div>';
      }
    }

    // D2 wealth insight
    if (a.ch.div === 2) {
      c += '<div class="biz-desc" style="margin-top:8px;"><strong>Hora (D2) Wealth Insight:</strong> 10th Lord in D2 shows how career generates wealth. In ' + a.signIn + ', wealth linked to ' + a.navSignLord + '-signified fields. ' + (a.houseIn <= 6 ? 'First-half placement: active wealth generation through direct effort.' : 'Second-half placement: wealth through partnerships, investments, or passive income.') + '</div>';
    }

    // Retro/Combust warning
    if (a.isRetro || a.isCombust) {
      c += '<div style="margin-top:6px;padding:6px;background:rgba(255,68,68,.06);border:1px solid rgba(255,68,68,.15);border-radius:3px;font-size:10px;color:var(--rose);">';
      c += '\u26A0 ';
      if (a.isRetro) c += 'Retrograde 10th Lord: Internal delays, re-evaluation of career path. Past-life karma influencing profession. ';
      if (a.isCombust) c += 'Combust 10th Lord: Ego challenges with authority. Diminished visibility in career. Need Sun\'s blessings.';
      c += '</div>';
    }
    c += '</div>';
    el.innerHTML += c;
  }

  // D9 REMEDY
  var d9A = analysis.find(function (a) { return a.ch.div === 9; });
  if (d9A && d9A.d9H) {
    el.innerHTML += '<div class="biz-remedy"><div class="biz-remedy-title">\u2726 NAVAMSHA REMEDY</div><p>' + d9A.d9H.remedy + '</p></div>';
  }

  // JOB vs BUSINESS
  var d1A = analysis.find(function (a) { return a.ch.div === 1; });
  if (d1A) {
    var d1D = getChartPlanetsForDiv(1);
    var sixthLord = LORDS[(d1D.asc.sn + 5) % 12];
    var sixthLD = d1D.planets[sixthLord];
    var tenthL = d1A.lordName;
    var lagnaL = LORDS[d1D.asc.sn];
    var lagnaLD = d1D.planets[lagnaL];
    var jobScore = 0, bizScore = 0;
    if (sixthLD && d1A.lordData) {
      if (sixthLD.house === d1A.lordData.house || sixthLD.sn === d1A.lordData.sn) jobScore += 3;
      if (Math.abs(sixthLD.house - d1A.houseIn) <= 1) jobScore += 1;
    }
    if (lagnaLD && d1A.lordData) {
      if (lagnaLD.house === d1A.lordData.house || lagnaLD.sn === d1A.lordData.sn) bizScore += 3;
      if (Math.abs(lagnaLD.house - d1A.houseIn) <= 1) bizScore += 1;
    }
    ['Mars', 'Rahu', 'Sun', 'Saturn'].forEach(function (p) {
      var pd = d1D.planets[p];
      if (pd && pd.house === d1A.houseIn) bizScore += 1;
    });
    var indication = bizScore > jobScore ? 'BUSINESS' : jobScore > bizScore ? 'SERVICE/JOB' : 'MIXED (Both viable)';
    var indColor = bizScore > jobScore ? 'var(--gold)' : jobScore > bizScore ? 'var(--cyan)' : 'var(--violet)';
    el.innerHTML += '<div class="biz-summary" style="border-color:' + indColor + ';"><h3 style="color:' + indColor + '">\uD83D\uDCCA Job vs Business Indication</h3><div style="font-size:16px;font-weight:900;font-family:Palatino,serif;color:' + indColor + ';margin:8px 0;">' + indication + '</div><div style="display:flex;gap:10px;font-family:\'Courier New\',monospace;font-size:10px;"><span style="color:var(--gold)">Business Score: ' + bizScore + '</span><span style="color:var(--cyan)">Job Score: ' + jobScore + '</span></div><div style="font-size:10px;color:var(--muted);margin-top:6px;">Based on: 6th Lord (' + sixthLord + ') \u2194 10th Lord (' + tenthL + ') for Job; Lagna Lord (' + lagnaL + ') \u2194 10th Lord for Business.</div></div>';
  }

  // D10 8TH HOUSE DOWNFALL RISK
  var d10A = analysis.find(function (a) { return a.ch.div === 10; });
  if (d10A) {
    var d10D2 = getChartPlanetsForDiv(10);
    var eighth10L = LORDS[(d10D2.asc.sn + 7) % 12];
    var eighth10D = d10D2.planets[eighth10L];
    el.innerHTML += '<div class="biz-remedy" style="border-left-color:var(--rose);background:rgba(255,68,119,.04);"><div class="biz-remedy-title" style="color:var(--rose)">\u26A0 D10 8th HOUSE \u2014 CAREER DOWNFALL RISK</div><p>D10 8th Lord: <strong>' + eighth10L + '</strong> in ' + (eighth10D ? eighth10D.sign + ' (H' + (eighth10D.house || '?') + ')' : '?') + '. When Dasha of D10 8th Lord runs, career downfall, sudden changes, or humiliation may occur. Monitor this dasha carefully.</p></div>';
  }

  // STABILITY INDICATORS
  if (d1A) {
    var d1Stab = getChartPlanetsForDiv(1);
    var mars = d1Stab.planets.Mars, sun2 = d1Stab.planets.Sun, saturn2 = d1Stab.planets.Saturn;
    var stabilityNotes = [];
    if (mars) stabilityNotes.push('Mars (stability) in ' + mars.sign + ' H' + (mars.house || '?') + ': ' + (mars.house === 10 ? '🟢 Digbali — excellent career stability' : mars.house <= 6 ? 'Career drive intact' : 'May need effort for stability'));
    if (sun2) stabilityNotes.push('Sun (authority) in ' + sun2.sign + ' H' + (sun2.house || '?') + ': ' + (sun2.house === 10 ? '🟢 Digbali — strong authority' : 'Government/authority connections possible'));
    if (saturn2) stabilityNotes.push('Saturn (longevity) in ' + saturn2.sign + ' H' + (saturn2.house || '?') + ': ' + ([3, 6, 10, 11].includes(saturn2.house) ? '🟢 Upachaya — grows over time' : 'Career span requires patience'));
    el.innerHTML += '<div class="biz-summary"><h3>🔱 Career Stability Indicators (D1)</h3><ul>' + stabilityNotes.map(function (n) { return '<li>' + n + '</li>'; }).join('') + '</ul></div>';
  }

  document.getElementById('bizPanel').classList.add('open');
}

function runBNNAnalysis(type) {
  const cont = document.getElementById('prashnaContent');
  if (!cont) return;
  cont.innerHTML = getBNNReportHTML(type, BIRTH_PLANETS, BIRTH_ASC, true);
  setTimeout(() => {
    drawDChart('bnnD1', { planets: BIRTH_PLANETS, asc: BIRTH_ASC });
  }, 150);
}

function getBNNReportHTML(type, planets, asc, isIntegrated = false) {
  const isCareer = type === 'bnn_career';
  let report;
  if (!window.BNN_ENGINE) {
    report = '<div class="pred-item">Error: bnn_engine.js did not load (check the &lt;script&gt; tag order in index.html).</div>';
  } else if (!planets) {
    report = '<div class="pred-item">Error: natal chart data not available yet.</div>';
  } else {
    // generateAdvancedReport (advanced_analysis.js) is undefined/broken in this
    // build, so this uses the self-contained BNN_ENGINE instead — same engine
    // the prediction panel's BNN mode uses, just filtered to the sections
    // relevant to this category (career vs. marriage).
    const bnnGender = (window.BIRTH && window.BIRTH.gender) || 'male';
    const bnnChart = window.BNN_ENGINE.buildChart(planets, asc || {});
    const full = window.BNN_ENGINE.runFullAnalysis(bnnChart, { gender: bnnGender });
    const wantTitles = isCareer ? ['Profession', 'Education'] : ['Marriage', 'Progeny', 'Own House'];
    const sections = full.findings.filter(sec => wantTitles.includes(sec.title));
    report = sections.length
      ? `<div style="display:grid;gap:12px;">${sections.map(sec => `
          <div style="background:rgba(20,20,40,0.5);border:1px solid var(--border);border-left:3px solid var(--gold);border-radius:4px;padding:12px;">
            <h3 style="color:var(--gold);font-size:12px;margin:0 0 8px 0;">${sec.title}</h3>
            <ul style="margin:0;padding-left:18px;font-size:10.5px;color:var(--text);line-height:1.5;">
              ${sec.findings.map(f => `<li>${typeof f === 'string' ? f : f.text}</li>`).join('')}
            </ul>
          </div>`).join('')}</div>`
      : '<div class="pred-item">No BNN combinations matched for this chart.</div>';
  }
  let html = `<div class="bnn-integrated-report">`;
  html += report;
  if (isIntegrated) {
    html += `<div style="margin-top:20px;"><div style="font-size:9px;text-align:center;color:var(--gold);margin-bottom:4px;">NATAL D1 REFERENCE</div><canvas id="bnnD1" style="width:100%;height:auto;background:var(--bg2);border-radius:4px;"></canvas></div>`;
    html += `<button class="btn" style="width:100%;border-color:var(--violet);color:var(--violet);margin-top:15px;" onclick="initPrashna()">BACK TO CATEGORIES</button>`;
  }
  html += `</div>`;
  return html;
}


const PRASHNA_HOUSE_DATA = {
  1: { sig: 'Self, health, appearance, longevity, general success', body: 'Head, brain, complexion', yes: 'Lord in 1, 4, 7, 10, 5, 9', no: 'Lord in 6, 8, 12' },
  2: { sig: 'Wealth, family, speech, food, vision', body: 'Face, right eye, teeth, tongue, nose', yes: 'Lord in 2, 5, 9, 11', no: 'Lord in 6, 8, 12' },
  3: { sig: 'Courage, efforts, siblings, short travel, communication', body: 'Arms, throat, ears, neck', yes: 'Lord in 1, 3, 5, 9, 11', no: 'Lord in 6, 8, 12' },
  4: { sig: 'Home, property, mother, vehicles, heart, peace', body: 'Chest, heart, lungs, stomach', yes: 'Lord in 1, 4, 7, 10, 5, 9', no: 'Lord in 6, 8, 12' },
  5: { sig: 'Children, intelligence, love, creation, education', body: 'Upper abdomen, spine, heart', yes: 'Lord connects to Jupiter/5th lord', no: 'Malefic in 5th' },
  6: { sig: 'Disease, debt, enemies, competition, litigation', body: 'Lower abdomen, kidney, navel', yes: 'Lord weak or in 12 (for recovery)', no: 'Lord strong for disease growth' },
  7: { sig: 'Marriage, partners, public, litigation, spouse', body: 'Ovaries, uterus, small intestine', yes: 'Lord + Venus strong; connect to Lagna', no: 'Malefics in 7th' },
  8: { sig: 'Secrets, sudden loss, inheritance, longevity', body: 'Pelvic area, genitals, hips', yes: 'Empty is best; Lord strong for money', no: 'Any planet in 8th (harmful)' },
  9: { sig: 'Fortune, father, long travel, religion, higher education', body: 'Thighs, knees', yes: 'Lord strong; Jupiter aspect', no: 'Lord in 6, 8, 12' },
  10: { sig: 'Career, status, honor, government, patients', body: 'Same as 9th; joints', yes: 'Lord in 2, 11, 10, Lagna', no: 'Lord in 6, 8, 12' },
  11: { sig: 'Gains, wishes, elder siblings, recovery', body: 'Left arm, ear, ankles', yes: 'Lord in 1, 2, 5, 9, 10, 11', no: 'Lord in 8, 12' },
  12: { sig: 'Loss, foreign land, moksha, prison, secret enemies', body: 'Feet, left eye', yes: 'Lord in 9 (for travel)', no: 'In 1st or 10th' }
};

const PRASHNA_BODY_MAP = {
  1: { parts: 'Appearance, skin, physical ability', diseases: 'Headache, skin problems, mental illness' },
  2: { parts: 'Shoulder, teeth, throat, nose, right eye', diseases: 'Fever, heart diseases, brain issues' },
  3: { parts: 'Arms, collar bones, hands, breathing', diseases: 'Cuts, wounds, blood pressure' },
  4: { parts: 'Stomach, breasts, chest, lungs', diseases: 'Hormonal problems, digestion' },
  5: { parts: 'Abdomen, pancreas, heart, spine', diseases: 'Heart problems, stones, spine issues' },
  6: { parts: 'Kidney, anus, navel', diseases: 'Constipation, hernia, frequent sickness' },
  7: { parts: 'Ovaries, uterus, lower abdomen', diseases: 'Indigestion, face diseases, sore throat' },
  8: { parts: 'Pelvic area, sexual organs', diseases: 'Surgeries, anxiety, longevity impact' },
  9: { parts: 'Thighs, knees, joints', diseases: 'Weekness, tumors, skin problems' },
  10: { parts: 'Joints, knees', diseases: 'Joint pains, wounds' },
  11: { parts: 'Left arm, ear, ankles', diseases: 'Chronic diseases, lower body pain' },
  12: { parts: 'Feet, left eye', diseases: 'Insomnia, imprisonment, mental imbalance' }
};

const PRASHNA_CATS = [
  {
    id: 'h1', label: '👤 Self & Health (H1)', questions: [
      { id: 'success_gen', q: 'Will I be happy/successful?', h: 1, type: 'success' },
      { id: 'illness_rec', q: 'Will I recover from this illness?', h: 1, type: 'disease' },
      { id: 'journey_suc', q: 'Will my journey/venture succeed?', h: 1, type: 'success' }
    ]
  },
  {
    id: 'h2', label: '💰 Wealth & Family (H2)', questions: [
      { id: 'wealth_gain', q: 'Will I gain money from this?', h: 2, type: 'wealth' },
      { id: 'family_imp', q: 'Will my family situation improve?', h: 2, type: 'wealth' },
      { id: 'money_lent', q: 'Will I recover the money lent?', h: 2, type: 'wealth' }
    ]
  },
  {
    id: 'h3', label: '📢 Efforts & Siblings (H3)', questions: [
      { id: 'exam_pass', q: 'Will I pass my upcoming exam?', h: 3, type: 'exam' },
      { id: 'sib_suc', q: 'Will my sibling succeed?', h: 3, type: 'general' }
    ]
  },
  {
    id: 'h4', label: '🏡 Property & Home (H4)', questions: [
      { id: 'prop_buy', q: 'Should I purchase this property?', h: 4, type: 'property' },
      { id: 'move_good', q: 'Will moving to this place be good?', h: 4, type: 'travel' },
      { id: 'veh_buy', q: 'Is buying this vehicle favorable?', h: 4, type: 'property' }
    ]
  },
  {
    id: 'h5', label: '🎨 Children & Romance (H5)', questions: [
      { id: 'child_birth', q: 'Will I have children soon?', h: 5, type: 'children' },
      { id: 'love_suc', q: 'Will my love affair lead to marriage?', h: 5, type: 'marriage_love' },
      { id: 'gamble_win', q: 'Will I win if I invest/gamble?', h: 5, type: 'wealth' }
    ]
  },
  {
    id: 'h6', label: '⚖ Debt & Litigation (H6)', questions: [
      { id: 'lawsuit_win', q: 'Will I win the court case?', h: 6, type: 'court' },
      { id: 'debt_free', q: 'Will I be free from debt?', h: 6, type: 'debt' },
      { id: 'competitor', q: 'Will I defeat my competitor?', h: 6, type: 'court' }
    ]
  },
  {
    id: 'h7', label: '💍 Marriage & Partners (H7)', questions: [
      { id: 'marry_who', q: 'Will I marry this person?', h: 7, type: 'marriage' },
      { id: 'partner_start', q: 'Should I partner with this person?', h: 7, type: 'marriage' },
      { id: 'reconcile', q: 'Will we reconcile after separation?', h: 7, type: 'marriage' }
    ]
  },
  {
    id: 'h8', label: '🗝 Secrets & Theft (H8)', questions: [
      { id: 'theft_recover', q: 'Who stole my item and where is it?', h: 8, type: 'theft' },
      { id: 'hidden_truth', q: 'What is the hidden truth about X?', h: 8, type: 'general' },
      { id: 'inheritance', q: 'Will I receive inheritance?', h: 8, type: 'wealth' }
    ]
  },
  {
    id: 'h9', label: '🏔 Fortune & Foreign (H9)', questions: [
      { id: 'foreign_suc', q: 'Will my foreign trip be successful?', h: 9, type: 'travel' },
      { id: 'fate_now', q: 'Is this a fortunate time for me?', h: 9, type: 'success' }
    ]
  },
  {
    id: 'h10', label: '💼 Career & Honor (H10)', questions: [
      { id: 'job_get', q: 'Will I get the job interviewed for?', h: 10, type: 'job' },
      { id: 'prom_get', q: 'Will I be promoted?', h: 10, type: 'job' },
      { id: 'govt_award', q: 'Will I receive an honor/award?', h: 10, type: 'job' }
    ]
  },
  {
    id: 'h11', label: '📈 Gains & Success (H11)', questions: [
      { id: 'wish_true', q: 'Will my wish/desire come true?', h: 11, type: 'success' },
      { id: 'money_expect', q: 'Will I receive expected money?', h: 11, type: 'wealth' }
    ]
  },
  {
    id: 'h12', label: '✈ Loss & Liberation (H12)', questions: [
      { id: 'settle_abroad', q: 'Will I settle in a foreign country?', h: 12, type: 'travel' },
      { id: 'loss_recover', q: 'Will I recover from this loss?', h: 12, type: 'general' }
    ]
  },
  {
    id: 'missing_item', label: '🔍 Missing Items & Theft', questions: [
      { id: 'item_found', q: 'Will I find my missing item?', h: 11, type: 'missing_item' },
      { id: 'stolen_item', q: 'Who stole my item and will I recover it?', h: 11, type: 'theft' },
      { id: 'misc_item', q: 'I lost my keys/object. Where is it?', h: 4, type: 'missing_item' }
    ]
  },
  {
    id: 'missing_person', label: '👤 Missing Persons', questions: [
      { id: 'pers_safe', q: 'Is the missing person safe?', h: 1, type: 'missing_person' },
      { id: 'pers_return', q: 'Will they return home soon?', h: 4, type: 'missing_person' },
      { id: 'pers_loc', q: 'In which direction have they gone?', h: 9, type: 'missing_person' }
    ]
  },
  {
    id: 'bnn', label: '📜 BNN Natal', questions: [
      { id: 'bnn_career', q: 'BNN: Career & Karma (Natal)', h: 10, type: 'bnn_career' },
      { id: 'bnn_marriage', q: 'BNN: Marriage & Spouse (Natal)', h: 7, type: 'bnn_marriage' }
    ]
  }
];

var BNN_YOGAS = [
  { p: ['Jupiter', 'Venus', 'Mercury'], t: 'Early Marriage', c: 'Marriage' },
  { p: ['Venus', 'Saturn'], t: 'Delayed Marriage', c: 'Marriage' },
  { p: ['Sun', 'Moon', 'Saturn'], t: 'Late Marriage', c: 'Marriage' },
  { p: ['Mars', 'Jupiter'], t: 'Happy Married Life', c: 'Marriage' },
  { p: ['Mars', 'Saturn'], t: 'Multiple Marriages / Disputes', c: 'Marriage' },
  { p: ['Sun', 'Moon', 'Saturn'], t: 'Service / Govt Benefits', c: 'Career' },
  { p: ['Sun', 'Mars', 'Saturn'], t: 'Govt Job / Authority', c: 'Career' },
  { p: ['Sun', 'Jupiter', 'Saturn'], t: 'Politician / Leader', c: 'Career' },
  { p: ['Mars', 'Saturn'], t: 'Police / Technical', c: 'Career' }
];

var BNN_PROPERTY_YOGAS = [
  { p: ['Venus', 'Jupiter'], t: 'Beautiful house with exquisite furniture' },
  { p: ['Venus', 'Mercury'], t: 'Duplex / Commercial Complex' },
  { p: ['Venus', 'Mercury', 'Rahu'], t: 'Old or ancestral property' },
  { p: ['Venus', 'Rahu'], t: 'Multi-storied building / Apartment' },
  { p: ['Venus', 'Saturn'], t: 'Property acquired after marriage' },
  { p: ['Venus', 'Saturn', 'Sun'], t: 'Government-allotted quarters' },
  { p: ['Venus', 'Mars'], t: 'Ordinary / Simple house' }
];

var BNN_SPIRITUAL_YOGAS = [
  { p: ['Jupiter', 'Ketu'], t: 'Soul Silence / Spiritual Blockage', r: 'Parad Shivling Remedy recommended' },
  { p: ['Saturn', 'Jupiter'], dist: 11, t: 'Karmic Lock - Burden without reason', r: 'Search for surrender, not mantras' },
  { p: ['Ketu', 'Venus'], t: 'Mantras stop working (Spiritual impasse)', r: '' },
  { p: ['Ketu', 'Mercury'], t: 'Learning blocks / Intellectual spiritual impasse', r: '' },
  { p: ['Sun', 'Saturn', 'Mars'], t: 'Ego vs Soul War', r: '' }
];

function findParivartana(planets) {
  const exchanges = [];
  const pList = Object.keys(planets);
  for (let i = 0; i < pList.length; i++) {
    for (let j = i + 1; j < pList.length; j++) {
      const p1 = pList[i], p2 = pList[j];
      const s1 = planets[p1].sn, s2 = planets[p2].sn;
      if (LORDS[s1] === p2 && LORDS[s2] === p1) {
        exchanges.push({ p1, p2 });
      }
    }
  }
  return exchanges;
}

function getBNNConversations(pName, planets) {
  const base = planets[pName]; if (!base) return [];
  const conv = [];
  const targets = [0, 2, 4, 6, 8, 10, 11, 6]; // 1, 3, 5, 7, 9, 11, 12, 7 (Aspect) house distances
  for (const [p, pd] of Object.entries(planets)) {
    if (p === pName) continue;
    const dist = (pd.sn - base.sn + 12) % 12;
    if (targets.includes(dist)) conv.push({ p, pd, dist: dist + 1 });
  }
  return conv;
}










// ─────────────────────────────────────────────────────────────
//  ADVANCED COMPREHENSIVE BNN & JAIMINI ENGINE
// ─────────────────────────────────────────────────────────────





const SIGN_NATURES = ['Movable', 'Fixed', 'Dual', 'Movable', 'Fixed', 'Dual', 'Movable', 'Fixed', 'Dual', 'Movable', 'Fixed', 'Dual'];
const SIGN_DIRECTIONS = ['East', 'South', 'West', 'North', 'East', 'South', 'West', 'North', 'East', 'South', 'West', 'North'];
const PLANET_ITEMS = { Mercury: 'Docs/Phones', Venus: 'Jewelry/Luxury', Mars: 'Tools/Mechanical', Jupiter: 'Books/Gold', Saturn: 'Metal/Furniture', Sun: 'Bone/Gold', Moon: 'Liquid/Silver', Rahu: 'Electronics/Fraud', Ketu: 'Misplaced' };
const THIEF_AGES = { Moon: 'Baby', Mars: 'Boy', Mercury: 'Teen', Venus: 'Young', Jupiter: 'Middle-aged', Sun: 'Old', Saturn: 'Very Old' };

const THIEF_DESCRIPTIONS = {
  Sun: 'Authority figure, bald or elderly male, father-like',
  Moon: 'Young female, mother-like, emotional person',
  Mars: 'Young male, aggressive, sibling, neighbor, red clothing',
  Mercury: 'Young person, teenager, clever, talkative',
  Jupiter: 'Religious figure, teacher, respected, overweight',
  Venus: 'Female, attractive, artist, white/colorful clothing',
  Saturn: 'Old person, servant, laborer, dark clothing',
  Rahu: 'Foreigner, outsider, unconventional appearance',
  Ketu: 'Mysterious, known but hiding identity'
};

const LOCATION_BY_HOUSE = {
  1: 'On your person; in the same room; very close.',
  2: 'Near valuables, money, safe, or kitchen storage.',
  3: 'Near communication devices; siblings\' room; short distance.',
  4: 'Inside the home; near mother\'s area; basement; vehicle.',
  5: 'Near children\'s items; park; entertainment area; temple.',
  6: 'Near service area; clinic; hospital; servant\'s quarters.',
  7: 'With a partner; public place; near spouse\'s area.',
  8: 'Hidden; near plumbing; waste; basement; secret spot.',
  9: 'Father\'s belongings; religious place; long distance.',
  10: 'At workplace; near authority; public building.',
  11: 'Elder sibling\'s place; social spot; nearby friend.',
  12: 'Isolated area; foreign place; ashram; water body.'
};

const DIRECTION_BY_ELEMENT = {
  Fire: { dir: 'East', loc: 'Heat, kitchens, electrical, worship' },
  Earth: { dir: 'South', loc: 'Ground, basement, storage, gardens' },
  Air: { dir: 'West', loc: 'High, windows, offices, vehicles' },
  Water: { dir: 'North', loc: 'Water sources, sink, wells, pools' }
};

function getSignNature(sn) { return SIGN_NATURES[sn]; }
function getSignDir(sn) { return SIGN_DIRECTIONS[sn]; }

/**
 * Calculates Vedic aspects (Drishti) for a planet in a Prashna chart.
 * All planets aspect the 7th house. 
 * Mars: 4th, 7th, 8th
 * Jupiter: 5th, 7th, 9th
 * Saturn: 3rd, 7th, 10th
 */
function getVedicAspects(planet, pHouse) {
  const aspects = [(pHouse + 6) % 12 || 12]; // All have 7th
  if (planet === 'Mars') aspects.push((pHouse + 3) % 12 || 12, (pHouse + 7) % 12 || 12);
  if (planet === 'Jupiter') aspects.push((pHouse + 4) % 12 || 12, (pHouse + 8) % 12 || 12);
  if (planet === 'Saturn') aspects.push((pHouse + 2) % 12 || 12, (pHouse + 9) % 12 || 12);
  return aspects;
}

function runPrashna(catId, qId) {
  const cat = PRASHNA_CATS.find(c => c.id === catId);
  const q = cat.questions.find(qi => qi.id === qId);
  if (q.type && q.type.startsWith('bnn_')) return runBNNAnalysis(q.type);

  const now = new Date();
  const pjd = jd(now.getFullYear(), now.getMonth() + 1, now.getDate(), now.getHours() - BIRTH.utcOff + now.getMinutes() / 60);
  const ayan = BIRTH.ayan;

  const pD1_Asc = computeAsc(pjd, BIRTH.lat, BIRTH.lon, BIRTH.utcOff, ayan, 1);
  const pD1_PlanetsRaw = computeAll(pjd, ayan, 1);
  const pD1_Planets = {};
  for (const [p, d] of Object.entries(pD1_PlanetsRaw)) {
    pD1_Planets[p] = { ...d, house: ((d.sn - pD1_Asc.sn + 12) % 12) + 1 };
  }

  const pD9_Asc = computeAsc(pjd, BIRTH.lat, BIRTH.lon, BIRTH.utcOff, ayan, 9);
  const pD9_PlanetsRaw = computeAll(pjd, ayan, 9);
  const pD9_Planets = {};
  for (const [p, d] of Object.entries(pD9_PlanetsRaw)) {
    pD9_Planets[p] = { ...d, house: ((d.sn - pD9_Asc.sn + 12) % 12) + 1 };
  }

  const targetH = q.h;
  const hLord = LORDS[((pD1_Asc.sn + targetH - 1) % 12)];
  const lData = pD1_Planets[hLord];
  const moon = pD1_Planets['Moon'];
  const sNature = getSignNature(pD1_Asc.sn);

  // -- ANALYSIS LAYERS --
  let score = 50;
  const indicators = [];

  // Layer 1: House Lord Strength
  const lStr = getKarakaStrength(hLord, lData.sn);
  score += (lStr.score - 50) * 0.5;
  indicators.push({ lab: "Lord Strength", val: lStr.label, col: lStr.color });

  // Layer 2: Occupancy (Benefic vs Malefic)
  // Layer 2: Occupancy & Aspects (Benefic vs Malefic)
  const occ = Object.entries(pD1_Planets).filter(([p, pd]) => pd.house === targetH).map(p => p[0]);
  const asping = Object.entries(pD1_Planets).filter(([p, pd]) => getVedicAspects(p, pd.house).includes(targetH)).map(p => p[0]);

  const beneficsInH = occ.filter(p => ['Jupiter', 'Venus', 'Mercury', 'Moon'].includes(p)).length;
  const beneficsAsp = asping.filter(p => ['Jupiter', 'Venus', 'Mercury', 'Moon'].includes(p)).length;
  const maleficsInH = occ.filter(p => ['Saturn', 'Mars', 'Rahu', 'Ketu', 'Sun'].includes(p)).length;
  const maleficsAsp = asping.filter(p => ['Saturn', 'Mars', 'Rahu', 'Ketu', 'Sun'].includes(p)).length;

  if (beneficsInH > 0 || beneficsAsp > 0) {
    const v = beneficsInH > 0 ? "Present" : "Aspecting";
    score += 15; indicators.push({ lab: "Benefic Force", val: `Benefic ${v}`, col: "var(--green)" });
  }

  const isUpachaya = [3, 6, 11].includes(targetH);
  if (maleficsInH > 0 || maleficsAsp > 0) {
    if (isUpachaya) { score += 10; indicators.push({ lab: "Malefic Force", val: "Upachaya Success", col: "var(--cyan)" }); }
    else {
      score -= 20;
      const v = maleficsInH > 0 ? "Occupied" : "Afflicted";
      indicators.push({ lab: "Malefic Force", val: `House ${v}`, col: "var(--rose)" });
    }
  }

  // Layer 3: Bhavesh Relative Position (11th vs 12th from itself)
  const relPos = (lData.sn - ((pD1_Asc.sn + targetH - 1) % 12) + 12) % 12 + 1;
  if (relPos === 11) { score += 15; indicators.push({ lab: "Bhavesh Growth", val: "11th from Self", col: "var(--green)" }); }
  if (relPos === 12) { score -= 15; indicators.push({ lab: "Bhavesh Loss", val: "12th from Self", col: "var(--rose)" }); }

  const isMissing = q.type === 'missing_item' || q.type === 'theft';
  const isPerson = q.type === 'missing_person';

  // --- SPECIALIZED MISSING ANALYSIS ---
  let recoveryHtml = '';
  if (isMissing || isPerson) {
    const l11 = LORDS[(pD1_Asc.sn + 10) % 12];
    const l11Data = pD1_Planets[l11];
    const l11Asp = getVedicAspects(l11, l11Data.house);
    const recFound = l11Asp.includes(1) || l11Asp.includes(2) || l11Data.house === 1 || l11Data.house === 2;

    score = recFound ? 85 : 40;
    indicators.push({ lab: "Recovery Link", val: recFound ? "Link Found (11L)" : "No Direct Link", col: recFound ? "var(--green)" : "var(--rose)" });

    const h11Sign = (pD1_Asc.sn + 10) % 12;
    const h11Nature = SIGN_NATURES[h11Sign];
    const timing = h11Nature === 'Movable' ? 'Hours to 3 Days' : h11Nature === 'Dual' ? '3 Days to 2 Weeks' : '2 Weeks to 3 Months';
    const moonEl = getElementType(moon.sn);
    const dirData = DIRECTION_BY_ELEMENT[moonEl] || { dir: 'Unknown', loc: 'N/A' };
    const ascDeg = pD1_Asc.deg % 30;
    const navCount = Math.floor(ascDeg / 3.333) + 1;
    const distanceVal = navCount * 8;
    const distLabel = navCount <= 2 ? 'Very Close (Inside)' : navCount <= 4 ? 'Nearby' : 'Significant Distance';

    recoveryHtml = `<div class="biz-summary" style="margin-top:15px;border-color:var(--cyan);background:rgba(58,240,255,0.03);">`;
    recoveryHtml += `<h4 style="color:var(--cyan);font-size:10px;margin-bottom:8px;">🕵️ RECOVERY RADAR</h4>`;
    recoveryHtml += `<div class="indicator-row"><span>Estimated Time</span><span class="indicator-val" style="color:var(--gold)">${timing}</span></div>`;
    recoveryHtml += `<div class="indicator-row"><span>Direction</span><span class="indicator-val">${dirData.dir} (${dirData.loc})</span></div>`;
    recoveryHtml += `<div class="indicator-row"><span>Distance</span><span class="indicator-val">${distanceVal} Miles (${distLabel})</span></div>`;

    const h2Lord = LORDS[(pD1_Asc.sn + 1) % 12];
    const itemPlace = LOCATION_BY_HOUSE[pD1_Planets[h2Lord].house] || 'Unknown place';
    recoveryHtml += `<div style="font-size:9.5px;margin-top:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.05);color:var(--text-dim);"><strong>Probable Hiding Spot:</strong> ${itemPlace}</div>`;
    recoveryHtml += `</div>`;

    if (q.type === 'theft') {
      const h7Sign = (pD1_Asc.sn + 6) % 12;
      const h7Planet = Object.entries(pD1_Planets).find(([p, pd]) => pd.house === 7);
      const thiefChar = h7Planet ? THIEF_DESCRIPTIONS[h7Planet[0]] : THIEF_DESCRIPTIONS[LORDS[h7Sign]];
      const h7LrdH = pD1_Planets[LORDS[h7Sign]].house;
      let relation = "Outsider / Unknown";
      if (h7LrdH === 1) relation = "Querent (Misplaced)";
      else if (h7LrdH === 3) relation = "Sibling / Neighbor";
      else if (h7LrdH === 4) relation = "Family Member / Domestic Help";
      else if (h7LrdH === 11) relation = "Close Friend";

      recoveryHtml += `<div class="biz-summary" style="margin-top:10px;border-color:var(--gold);background:rgba(255,215,0,0.03);">`;
      recoveryHtml += `<h4 style="color:var(--gold);font-size:10px;margin-bottom:6px;">👤 THIEF PROFILE</h4>`;
      recoveryHtml += `<div style="font-size:10px;"><strong>Identity:</strong> ${thiefChar}</div>`;
      recoveryHtml += `<div style="font-size:10px;margin-top:4px;"><strong>Known To You?</strong> ${relation}</div>`;
      recoveryHtml += `</div>`;
    }

    if (isPerson) {
      const l1Str = getKarakaStrength(LORDS[pD1_Asc.sn], pD1_Planets[LORDS[pD1_Asc.sn]].sn);
      const isSafe = l1Str.score >= 50;
      recoveryHtml += `<div class="biz-summary" style="margin-top:10px;border-color:${isSafe ? 'var(--green)' : 'var(--rose)'};">`;
      recoveryHtml += `<h4 style="color:${isSafe ? 'var(--green)' : 'var(--rose)'};font-size:10px;margin-bottom:6px;">🛡️ SAFETY STATUS</h4>`;
      recoveryHtml += `<div style="font-size:10.5px;"><strong>Condition:</strong> ${isSafe ? 'The person is currently SAFE and well.' : 'CAUTION: Person may be facing difficulties or illness.'}</div>`;
      recoveryHtml += `</div>`;
    }
  }

  // Verdict Calculation
  let verdict = "NEUTRAL / MAYBE", color = "var(--violet)", desc = "The stars show balanced indicators. Clarity may come with time.";
  if (score >= 75) { verdict = (isMissing || isPerson) ? "YES / FOUND" : "STRONG YES"; color = "var(--green)"; desc = (isMissing || isPerson) ? "Strong alignment. Recovery or return is highly probable." : "Excellent alignment. Success is highly likely with positive action."; }
  else if (score >= 60) { verdict = (isMissing || isPerson) ? "PROBABLE FOUND" : "PROBABLE YES"; color = "var(--cyan)"; desc = "Favorable outlook, though some minor efforts are required."; }
  else if (score <= 35) { verdict = (isMissing || isPerson) ? "UNLIKELY" : "STRONG NO"; color = "var(--rose)"; desc = (isMissing || isPerson) ? "Minimal indicators of return at this time." : "Heavy resistance detected. Avoid major risks or rethink the plan."; }
  else if (score <= 45) { verdict = (isMissing || isPerson) ? "DELAYED" : "UNLIKELY"; color = "var(--amber)"; desc = "Progress is currently stuck. Timing is unfavorable."; }

  if (!isMissing && !isPerson && sNature === 'Fixed' && targetH !== 8) { verdict += " (DELAY)"; color = "var(--amber)"; desc = "Progress will be slow or stuck due to fixed signs."; }

  // Specific Logic for Business vs Job
  if (!isMissing && !isPerson && (targetH === 10 || targetH === 6)) {
    const h11Lrd = LORDS[(pD1_Asc.sn + 10) % 12];
    const h11Str = getKarakaStrength(h11Lrd, pD1_Planets[h11Lrd].sn).score;
    const h6Lrd = LORDS[(pD1_Asc.sn + 5) % 12];
    const h6Str = getKarakaStrength(h6Lrd, pD1_Planets[h6Lrd].sn).score;
    if (h11Str > h6Str + 10) desc += " <strong>Business > Job:</strong> Profit indicators exceed service obstacles.";
    else if (h6Str > h11Str) desc += " <strong>Job > Business:</strong> Service path is more stable than entrepreneurial risk.";
  }

  const hData = PRASHNA_HOUSE_DATA[targetH] || {};
  const bData = PRASHNA_BODY_MAP[targetH] || {};

  const cont = document.getElementById('prashnaContent');
  let html = `<div class="biz-summary" style="margin-top:0; border-color:${color};">`;
  html += `<div style="font-size:12px;font-weight:900;margin-bottom:12px;color:var(--text);">Q: ${q.q}</div>`;
  html += `<div class="verdict-badge shimmer" style="background:${color}33;color:${color}">${verdict}</div>`;
  html += `<div style="font-size:10.5px;margin-top:12px;line-height:1.6;color:var(--text-dim);">${desc}</div>`;

  html += recoveryHtml;

  // Signification Card
  html += `<div class="biz-remedy" style="margin-top:20px;background:rgba(255,255,255,0.02);border-color:var(--border);">`;
  html += `<div class="biz-remedy-title" style="font-size:10px;color:var(--violet);">HOUSE SIGNIFICANCE: H${targetH}</div>`;
  html += `<div style="font-size:10px;line-height:1.4;">${hData.sig}</div>`;
  html += `</div>`;

  // Body Part Diagnosis (If health related)
  if (q.type === 'disease' || targetH === 1 || targetH === 6) {
    html += `<div class="biz-summary" style="margin-top:15px;border-color:var(--rose);background:rgba(255,68,119,0.03);">`;
    html += `<h4 style="color:var(--rose);font-size:10px;margin-bottom:6px;">🩹 DIANOSTIC MAPPING</h4>`;
    html += `<div style="font-size:10px;"><strong>Affected Part:</strong> ${bData.parts}</div>`;
    html += `<div style="font-size:10px;margin-top:4px;"><strong>Indications:</strong> ${bData.diseases}</div>`;
    html += `</div>`;
  }

  // Indicators Grid
  html += `<div style="margin-top:20px;display:grid;grid-template-columns:1fr 1fr;gap:10px;">`;
  indicators.forEach(ind => {
    html += `<div class="indicator-row"><span>${ind.lab}</span><span class="indicator-val" style="color:${ind.col}">${ind.val}</span></div>`;
  });
  html += `</div>`;

  // Charts
  html += `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:20px;">`;
  html += `<div><div style="font-size:9px;text-align:center;color:var(--cyan);margin-bottom:4px;">D1 PRASHNA</div><canvas id="pD1" style="width:100%;height:auto;background:var(--bg2);border-radius:4px;"></canvas></div>`;
  html += `<div><div style="font-size:9px;text-align:center;color:var(--gold);margin-bottom:4px;">D9 PRASHNA</div><canvas id="pD9" style="width:100%;height:auto;background:var(--bg2);border-radius:4px;"></canvas></div>`;
  html += `</div>`;

  html += `<button class="btn" style="width:100%;border-color:var(--muted);color:var(--muted);margin-top:15px;" onclick="initPrashna()">BACK TO QUESTIONS</button>`;
  html += `</div>`;

  cont.innerHTML = html;
  setTimeout(() => {
    drawDChart('pD1', { planets: pD1_Planets, asc: pD1_Asc });
    drawDChart('pD9', { planets: pD9_Planets, asc: pD9_Asc });
  }, 150);
}


function initPrashna() {
  const catZone = document.getElementById('prashnaCats');
  if (!catZone) return;
  catZone.innerHTML = '';
  PRASHNA_CATS.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'btn';
    btn.style.borderColor = 'rgba(155,111,255,0.3)';
    btn.style.color = 'var(--violet)';
    btn.textContent = cat.label;
    btn.onclick = () => showPrashnaQuestions(cat);
    catZone.appendChild(btn);
  });
  const cont = document.getElementById('prashnaContent');
  cont.innerHTML = `<div style="text-align:center;padding:40px 20px;color:var(--muted);font-family:Courier New,monospace;font-size:11px;">Select a question category above to begin analysis.</div>`;
}

function showPrashnaQuestions(cat) {
  const cont = document.getElementById('prashnaContent');
  let html = `<h3 style="color:var(--violet);margin-bottom:12px;font-family:Palatino,serif;">${cat.label} Inquiry</h3>`;
  html += `<div style="display:grid;grid-template-columns:1fr;gap:8px;">`;
  cat.questions.forEach(q => {
    html += `<button class="btn" style="text-align:left;padding:12px;background:rgba(155,111,255,0.05);border-color:rgba(155,111,255,0.2);line-height:1.4;" onclick="runPrashna('${cat.id}', '${q.id}')">${q.q}</button>`;
  });
  html += `</div>`;
  html += `<button class="btn" style="width:100%;margin-top:10px;font-size:9px;color:var(--muted);" onclick="initPrashna()">↩ BACK</button>`;
  cont.innerHTML = html;
}

function togglePrashnaRules(show) {
  document.getElementById('prashnaRulesModal').classList.toggle('open', show);
  document.getElementById('prashnaOverlay').classList.toggle('open', show);
}

document.getElementById('btnPrashna').addEventListener('click', () => {
  document.getElementById('prashnaPanel').classList.add('open');
  initPrashna();
});
document.getElementById('closePrashna').addEventListener('click', () => {
  document.getElementById('prashnaPanel').classList.remove('open');
});
document.getElementById('btnShowPrashnaRules').addEventListener('click', () => togglePrashnaRules(true));
document.getElementById('prashnaOverlay').addEventListener('click', () => togglePrashnaRules(false));




document.getElementById('btnConj')?.addEventListener('click', () => openConjPanel(false));
document.getElementById('btnNakConj')?.addEventListener('click', () => openConjPanel(true));
document.getElementById('closeConj').addEventListener('click', () => { document.getElementById('conjPanel').classList.remove('open'); conjOpen = false; });

document.getElementById('btnBizAnalysis').addEventListener('click', runBusinessAnalysis);
// Language toggle (A / अ in the Predictions panel): re-render panels whose new sections are bilingual
window.addEventListener('i18nchange', function () {
  try { if (document.getElementById('bizPanel')?.classList.contains('open')) runBusinessAnalysis(); } catch (e) { console.warn(e); }
  try { if (typeof renderDashaPanel === 'function') renderDashaPanel(); } catch (e) { console.warn(e); }
});
document.getElementById('closeBiz').addEventListener('click', function () { document.getElementById('bizPanel').classList.remove('open'); document.getElementById('bizSbcHost')?.replaceChildren(); });
document.getElementById('btnMarriageAnalysis')?.addEventListener('click', () => {
  if (typeof runMarriageAnalysis === 'function') runMarriageAnalysis();
  else console.error('runMarriageAnalysis is not defined — src/features/marriage/marriage.js failed to load (check the file exists at that path and the browser console/network tab for a 404).');
});
document.getElementById('closeMarriage').addEventListener('click', function () { document.getElementById('marriagePanel').classList.remove('open'); });
document.getElementById('closeMatching')?.addEventListener('click', function () { document.getElementById('matchingPanel').classList.remove('open'); });

// Re-run the panel's own analysis against the currently loaded birth chart.
// Panels with independent inputs retain those inputs when refreshed.
const panelRefreshActions = {
  conjPanel: () => openConjPanel(conjunctionByNakshatra),
  dashaPanel: () => renderDashaPanel(),
  activatedPanel: () => searchActivatedCombined(),
  bizPanel: () => runBusinessAnalysis(),
  marriagePanel: () => runMarriageAnalysis(),
  btrPanel: () => window.openBTRPanel(),
  yogasPanel: () => showYogasPanel(),
  ashtakvargaPanel: () => renderAshtakvargaPanel(),
  hitPanel: () => document.getElementById('btnGenerateHitReport').click(),
  numerologyPanel: () => document.getElementById('btnGenerateNumerology').click(),
  diseasePanel: () => document.getElementById('btnGenerateDiseaseReport').click(),
  lalKitabPanel: () => document.getElementById('btnGenerateLalKitab').click(),
  jaiminiPanel: () => document.getElementById('btnGenerateJaimini').click(),
  predictionsPanel: () => document.getElementById('btnUpdatePredictions').click(),
  prashnaPanel: () => initPrashna(),
  mundanePanel: () => document.getElementById('btnGenerateMundane').click(),
  matchingPanel: () => document.getElementById('btnCalculateMatch').click()
};
Object.entries(panelRefreshActions).forEach(([id, refresh]) => {
  const panel = document.getElementById(id);
  const close = panel?.querySelector('[id^="close"]');
  if (!close) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn panel-refresh';
  button.textContent = '⟳ Refresh';
  button.title = id === 'prashnaPanel' ? 'Reset the question selection' : 'Refresh this analysis';
  button.setAttribute('aria-label', 'Refresh ' + (panel.querySelector('h2')?.textContent.trim() || id));
  button.addEventListener('click', () => {
    try {
      Promise.resolve(refresh()).catch(error => console.error('Panel refresh failed:', id, error));
    } catch (error) {
      console.error('Panel refresh failed:', id, error);
    }
  });
  close.parentNode.insertBefore(button, close);
});
// ═══════════════════════════════════════════════════════════
//  BIRTH TIME RECTIFICATION (BTR) — D24 Jaimini + KP methods
// ═══════════════════════════════════════════════════════════
window.BTR_WORKING_TIME = null;

/** Computes a full {planets, asc} chart (with houses) for an arbitrary candidate time, reusing the same computeAll/computeAsc pipeline the app's own birth chart is built from — this is what lets BTR "try" different times without touching the recorded BIRTH.date. */
function computeBTRCandidateChart(candidateDate) {
  const utH = candidateDate.getHours() + candidateDate.getMinutes() / 60 + candidateDate.getSeconds() / 3600 - BIRTH.utcOff;
  const jday = jd(candidateDate.getFullYear(), candidateDate.getMonth() + 1, candidateDate.getDate(), utH);
  const planets = computeAll(jday, BIRTH.ayan, 1);
  const asc = computeAsc(jday, BIRTH.lat, BIRTH.lon, BIRTH.utcOff, BIRTH.ayan, 1);
  Object.keys(planets).forEach(p => {
    if (planets[p] && planets[p].sn !== undefined) planets[p].house = ((planets[p].sn - asc.sn + 12) % 12) + 1;
  });
  return { planets, asc };
}

window.openBTRPanel = function () {
  if (!BIRTH_PLANETS || !BIRTH_ASC) { alert('Calculate birth details first'); return; }
  if (!window.BTR_D24_METHOD) { alert('BTR_D24_method.js failed to load — check the file exists and the browser console for a 404.'); return; }
  window.BTR_WORKING_TIME = new Date(BIRTH.date);

  const sel = document.getElementById('btrMethodSelect');
  if (sel && !sel.options.length) {
    Object.keys(window.BTR_D24_METHOD.METHODS).forEach(key => {
      const m = window.BTR_D24_METHOD.METHODS[key];
      const opt = document.createElement('option');
      opt.value = key;
      opt.textContent = m.label + (m.implemented ? '' : ' (coming soon)');
      sel.appendChild(opt);
    });
  }
  document.getElementById('btrPanel').style.transform = 'translateX(0)';
  window.runBTR();
};

window.shiftBTRTime = function (unit, delta) {
  const t = new Date(window.BTR_WORKING_TIME || BIRTH.date);
  if (unit === 'h') t.setHours(t.getHours() + delta);
  else if (unit === 'm') t.setMinutes(t.getMinutes() + delta);
  else if (unit === 's') t.setSeconds(t.getSeconds() + delta);
  window.BTR_WORKING_TIME = t;
  window.runBTR();
};

window.resetBTRTime = function () {
  window.BTR_WORKING_TIME = new Date(BIRTH.date);
  window.runBTR();
};

window.runBTR = function () {
  const t = window.BTR_WORKING_TIME || new Date(BIRTH.date);
  const disp = document.getElementById('btrTimeDisplay');
  if (disp) disp.textContent = `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}:${String(t.getSeconds()).padStart(2, '0')}`;

  let chart;
  try { chart = computeBTRCandidateChart(t); }
  catch (e) { console.error('BTR candidate chart computation failed:', e); document.getElementById('btrResults').innerHTML = '<div style="color:var(--rose);font-size:10px;">Could not compute a chart for this time.</div>'; return; }

  const methodKey = document.getElementById('btrMethodSelect').value || 'd24_jaimini';
  const result = window.BTR_D24_METHOD.runMethod(methodKey, chart.planets, chart.asc);
  document.getElementById('btrResults').innerHTML = window.BTR_D24_METHOD.renderPanel(result, methodKey);

  if (typeof drawDChart === 'function') {
    window.BTR_D24_METHOD.getChartConfigs(chart.planets, chart.asc).forEach(cfg => {
      try { drawDChart(cfg.canvasId, { planets: cfg.planets, asc: cfg.asc }); }
      catch (e) { console.error('BTR chart draw failed:', cfg.canvasId, e); }
    });
  }
};

document.getElementById('btnBTR')?.addEventListener('click', window.openBTRPanel);
document.getElementById('closeBTR')?.addEventListener('click', function () { document.getElementById('btrPanel').style.transform = 'translateX(100%)'; });
document.getElementById('btnPrashna').addEventListener('click', () => {
  document.getElementById('prashnaPanel').classList.add('open');
  initPrashna();
});

// PANCHANG FEATURE LOGIC
//document.getElementById('panchangBtn').addEventListener('click', showPanchang(new Date(TODAY)));
//document.getElementById('horaBtn').addEventListener('click', showPanchang(new Date(TODAY)));
// PANCHANG FEATURE LOGIC - FIXED
// Use DOMContentLoaded to ensure elements exist
document.addEventListener('DOMContentLoaded', function () {
  // Safely attach event listeners
  const panchangBtn = document.getElementById('panchangBtn');
  const horaBtn = document.getElementById('horaBtn');

  if (panchangBtn) {
    // Remove any existing listeners by cloning
    const newBtn = panchangBtn.cloneNode(true);
    panchangBtn.parentNode.replaceChild(newBtn, panchangBtn);
    newBtn.addEventListener('click', function (e) {
      e.preventDefault();
      if (!BIRTH_PLANETS) {
        alert('Calculate birth details first');
        return;
      }
      showPanchang();
    });
  }

  if (horaBtn) {
    const newHoraBtn = horaBtn.cloneNode(true);
    horaBtn.parentNode.replaceChild(newHoraBtn, horaBtn);
    newHoraBtn.addEventListener('click', function (e) {
      e.preventDefault();
      if (!BIRTH_PLANETS) {
        alert('Calculate birth details first');
        return;
      }
      showPanchang();
    });
  }
});
// Constants moved to top

function getPersonalHoraInsight(horaLord, birthAscSign, janmaNak) {
  const map = LAGNA_HORA_MAPPING[birthAscSign] || { best: [], avg: [], avoid: [] };
  const acts = HORA_ACTIVITIES[horaLord] || { p: "N/A", a: "N/A" };

  // Navatara Check
  let navStr = "";
  if (janmaNak) {
    const lordToNakPos = { "Ketu": 0, "Venus": 1, "Sun": 2, "Moon": 3, "Mars": 4, "Rahu": 5, "Jupiter": 6, "Saturn": 7, "Mercury": 8 };
    const janmaLrd = P_NAKS[janmaNak]?.r;
    const horaLrdVal = lordToNakPos[horaLord];
    const janmaLrdVal = lordToNakPos[janmaLrd];
    if (janmaLrdVal !== undefined && horaLrdVal !== undefined) {
      const dist = (horaLrdVal - janmaLrdVal + 9) % 9 + 1; // 1 to 9
      const taraNames = ["Janma", "Sampat (Wealth)", "Vipat", "Kshem (Peace)", "Pratyak", "Sadhak", "Vadh", "Mitra", "Ati-Mitra (Support)"];
      navStr = taraNames[dist - 1];
    }
  }

  let status = "Average";
  let color = "var(--muted)";
  if (map.best.includes(horaLord)) { status = "Benefic"; color = "var(--green)"; }
  else if (map.avoid.includes(horaLord)) { status = "Malefic"; color = "var(--rose)"; }

  const isAtiMitra = navStr.includes("Ati-Mitra");
  const isSampat = navStr.includes("Sampat");
  const isKshem = navStr.includes("Kshem");

  let lifeChanging = "";
  if (isAtiMitra) {
    lifeChanging = `<div style="margin-top:6px;padding:4px 8px;background:rgba(255,215,0,0.1);border:1px solid var(--gold);color:var(--gold);font-size:9px;border-radius:4px;font-weight:bold;">✨ THE LIFE-CHANGING COMBO: Highest Preference!</div>`;
  }

  return {
    status, color, navStr, lifeChanging,
    purpose: acts.p,
    activities: acts.a
  };
}

// Persistent "which date is the Panchang panel showing" state — null means
// "today" (TODAY updates as the app's live clock does); once the user picks
// or shifts a date, it's pinned here until they hit "Today" again.
window.PANCHANG_UI_DATE = window.PANCHANG_UI_DATE || null;

/** Shifts the Panchang panel's date by `delta` of the given `unit` ('day'|'week'|'month'|'year') and redraws. */
window.shiftPanchangDate = function (delta, unit) {
  const base = new Date(window.PANCHANG_UI_DATE || TODAY);
  if (unit === 'day') base.setDate(base.getDate() + delta);
  else if (unit === 'week') base.setDate(base.getDate() + delta * 7);
  else if (unit === 'month') base.setMonth(base.getMonth() + delta);
  else if (unit === 'year') base.setFullYear(base.getFullYear() + delta);
  showPanchang(base);
};

/** Jumps the Panchang panel directly to the date picked in the <input type="date">. */
window.setPanchangDateFromInput = function (inputEl) {
  if (!inputEl || !inputEl.value) return;
  const [y, m, dd] = inputEl.value.split('-').map(Number);
  if (!y || !m || !dd) return;
  showPanchang(new Date(y, m - 1, dd, 12, 0, 0));
};

/** Resets the Panchang panel back to "today" (live TODAY, not pinned). */
window.resetPanchangToToday = function () {
  window.PANCHANG_UI_DATE = null;
  showPanchang(new Date(TODAY));
};



// YOGAS PANEL LOGIC
document.getElementById('btnYogas').addEventListener('click', showYogasPanel);
document.getElementById('closeYogas').addEventListener('click', () => {
  document.getElementById('yogasPanel').classList.remove('open');
});

async function showYogasPanel() {
  document.getElementById('yogasPanel').classList.add('open');
  const contentEl = document.getElementById('yogasContent');
  contentEl.innerHTML = '<div style="padding:40px;text-align:center;color:var(--muted);font-size:12px;">Loading Yogas Analysis via Background Worker...</div>';

  if (!window.panelWorker) {
    window.panelWorker = new Worker('./src/predictions/ui/panel_worker.js');
    setupPanelWorkerMessages();
  }

  try {
    const allVargas = computeAllVargas(BIRTH_JD, BIRTH.ayan, BIRTH.lat, BIRTH.lon, BIRTH.utcOff);
    window.panelWorker.postMessage({
      action: 'yogas_analysis',
      payload: { vargas: allVargas }
    });
  } catch (e) {
    console.error("Error setting up Yogas Panel Worker:", e);
    contentEl.innerHTML = `<div style="color:var(--rose);font-size:11px;">Error computing yogas dependencies. ${e.message}</div>`;
  }
}

function setupPanelWorkerMessages() {
  window.panelWorker.onmessage = function (e) {
    if (e.data.action === 'yogas_analysis_done') {
      document.getElementById('yogasContent').innerHTML = e.data.html;
    } else if (e.data.action === 'yogas_analysis_error') {
      document.getElementById('yogasContent').innerHTML = `<div style="color:var(--rose);font-size:11px;">Worker Error: ${e.data.error}</div>`;
    }
  };
}

// HIT ASTROLOGY PANEL LOGIC — always use natal D1, never the displayed divisional/Moon-focus chart.
function hitBirthKey() {
  const b = window.BIRTH;
  return [b?.name, b?.date?.getTime(), b?.lat, b?.lon, b?.utcOff, b?.ayan, b?.ephem, b?.useComputed, window.NODE_MODE, !!window.sweLoaded].join('|');
}
function hitNatalContext() {
  const ctx = window.SBC_UI.natalContext(), b = ctx.birth;
  if (!b.useComputed) {
    ctx.natal = buildPdfPlanets();
    ctx.asc = buildPdfAsc();
  }
  const moon = getMoonNakLord(ctx.natal.Moon.sid);
  ctx.tree = buildVimsh(b.date, moon.lord, moon.elapsed, VYRS[moon.lord]);
  ctx.meta = {profile:b.name, ephemeris:ctx.ephemeris, ayanamsa:b.ayan, nodeMode:ctx.nodeMode,
    natalSource:b.useComputed?'Computed natal D1':'Selected reference PDF natal D1'};
  return ctx;
}
window.HIT_PANEL = window.HIT_PANEL_UI.mount({
  getContext:hitNatalContext, getKey:hitBirthKey,
  getTransit:(at,ctx)=>computeAll(window.SBC_UI.dateJD(at),ctx.birth.ayan,1,ctx.birth.ephem),
  getDasha:(at,ctx)=>window.SBC_UI.getDasha(at,ctx.birth,ctx.tree),
  getChartDate:()=>new Date(centerDate)
});

// Toggle Right Charts
document.getElementById('toggleRightCharts')?.addEventListener('click', function () {
  const container = document.getElementById('rightChartsContainer');
  if (container.style.display === 'none') {
    container.style.display = 'flex';
    this.textContent = '[-]';
  } else {
    container.style.display = 'none';
    this.textContent = '[+]';
  }
});

// Static aspects are rendered on chart state changes, not every display frame.
function refreshPanchangMiniCharts() {
  if (!document.getElementById('chkAspects')?.checked ||
      !document.getElementById('conjPanel')?.classList.contains('open') ||
      !document.getElementById('pTransitCanvas')) return;
  try {
    const d = centerDate;
    const tPos = getPos(d);
    const j2 = jd(d.getFullYear(), d.getMonth() + 1, d.getDate(), 12.0);
    const tAsc = computeAsc(j2, BIRTH.lat, BIRTH.lon, BIRTH.utcOff, BIRTH.ayan, 1);
    drawDChart('pTransitCanvas', {planets:tPos, asc:tAsc});
    drawDChart('pLagnaTransitCanvas', {planets:tPos, asc:BIRTH_ASC});
    drawDChart('pMoonTransitCanvas', {planets:tPos, asc:{sn:BIRTH_PLANETS?.Moon?.sn ?? 0}});
  } catch(e) { console.warn('Panchang mini-chart refresh skipped:',e); }
}

// Add Nakshatra Y-axis event listener
const chkYAxis = document.getElementById('chkYAxisNak');
if (chkYAxis) {
  chkYAxis.addEventListener('change', () => {
    renderAll();
    const useNak = chkYAxis.checked;
    const btnConj = document.getElementById('btnConj');
    const btnNakConj = document.getElementById('btnNakConj');
    if (btnConj) btnConj.style.display = useNak ? 'none' : 'inline-block';
    if (btnNakConj) btnNakConj.style.display = useNak ? 'inline-block' : 'none';
  });
}

initPrashna();

document.getElementById('chkHouseDividers')?.addEventListener('change', drawMainChart);
document.getElementById('chkShowAspectPlanets')?.addEventListener('change', () => {
  if (typeof drawDChart === 'function') drawDChart('dchartCanvas');
});
document.getElementById('chkShowBindus')?.addEventListener('change', () => {
  if (typeof drawDChart === 'function') drawDChart('dchartCanvas');
});
document.getElementById('selBinduSystem')?.addEventListener('change', () => {
  if (typeof drawDChart === 'function') drawDChart('dchartCanvas');
});
// ---------- MATCHING & CUSP CHART HANDLERS ----------
document.getElementById('btnMatching')?.addEventListener('click', () => {
  document.getElementById('matchingPanel').classList.add('open');
  // Populate the dropdown
  const pSel = document.getElementById('partnerProfileSel');
  if (pSel) {
    pSel.innerHTML = '<option value="">-- Custom Inputs / Select Profile --</option>';

    // Saved Profiles
    const profiles = getSavedProfiles();
    if (profiles.length > 0) {
      let ogSaved = document.createElement('optgroup');
      ogSaved.label = "My Saved Profiles";
      profiles.forEach((p, idx) => {
        let opt = document.createElement('option');
        opt.value = "saved:" + idx;
        opt.textContent = `${p.name} (${p.date.split('T')[0]})`;
        ogSaved.appendChild(opt);
      });
      pSel.appendChild(ogSaved);
    }

    // Celebrity DB
    if (window.CELEBRITY_DATABASE) {
      Object.keys(window.CELEBRITY_DATABASE).forEach(prof => {
        let ogCeleb = document.createElement('optgroup');
        ogCeleb.label = "Famous " + prof.charAt(0).toUpperCase() + prof.slice(1) + "s";
        window.CELEBRITY_DATABASE[prof].forEach((c, idx) => {
          let opt = document.createElement('option');
          opt.value = `celeb:${prof}:${idx}`;
          opt.textContent = `${c.name} (${c.date})`;
          ogCeleb.appendChild(opt);
        });
        pSel.appendChild(ogCeleb);
      });
    }
  }
});

window.loadPartnerProfile = function (selectElem) {
  const val = selectElem.value;
  if (!val) return;

  let p = null;
  if (val.startsWith("saved:")) {
    const idx = parseInt(val.split(":")[1]);
    const profiles = getSavedProfiles();
    p = profiles[idx];
  } else if (val.startsWith("celeb:")) {
    const parts = val.split(":");
    const prof = parts[1];
    const idx = parseInt(parts[2]);
    if (window.CELEBRITY_DATABASE && window.CELEBRITY_DATABASE[prof]) {
      p = window.CELEBRITY_DATABASE[prof][idx];
    }
  }

  if (p) {
    // Date comes in "YYYY-MM-DD" or similar
    let dParts = p.date.split('T')[0].split('-');
    if (dParts.length === 3) {
      document.getElementById('partnerDate').value = `${dParts[2]}/${dParts[1]}/${dParts[0]}`;
    }
    document.getElementById('partnerTime').value = p.time || '12:00';
    document.getElementById('partnerLat').value = p.lat;
    document.getElementById('partnerLon').value = p.lon;
  }
};

document.getElementById('btnCalculateMatch')?.addEventListener('click', () => {
  if (window.doChartMatching) window.doChartMatching();
});

window.SHOW_CUSP_CHART = false;
window.calculateBhavaChalit = function (planets, asc) {
  const ascAbsDeg = (asc.sn * 30) + asc.deg;
  Object.keys(planets).forEach(k => {
    const p = planets[k];
    if (!p || p.deg === undefined) return;
    const pAbsDeg = (p.sn * 30) + parseFloat(p.deg);
    let diff = (pAbsDeg - (ascAbsDeg - 15)) % 360;
    if (diff < 0) diff += 360;
    p.house = Math.floor(diff / 30) + 1;
  });
};

document.getElementById('btnCuspChart')?.addEventListener('click', function () {
  window.SHOW_CUSP_CHART = !window.SHOW_CUSP_CHART;
  this.classList.toggle('active', window.SHOW_CUSP_CHART);
  this.style.backgroundColor = window.SHOW_CUSP_CHART ? 'rgba(255,255,255,0.2)' : '';
  this.style.borderStyle = window.SHOW_CUSP_CHART ? 'dashed' : 'solid';

  // Process D1 Chart
  if (window.BIRTH_PLANETS && window.BIRTH_ASC) {
    if (window.SHOW_CUSP_CHART) {
      window.calculateBhavaChalit(window.BIRTH_PLANETS, window.BIRTH_ASC);
    } else {
      // Revert to Equal Sign Houses
      Object.values(window.BIRTH_PLANETS).forEach(p => {
        if (p.sn !== undefined) {
          p.house = ((p.sn - window.BIRTH_ASC.sn + 12) % 12) + 1;
        }
      });
    }

    // Trigger Redraws
    if (typeof drawMainChart === 'function') drawMainChart();
    const svgCont = document.getElementById('svgChartContainer');
    if (svgCont && svgCont.style.display !== 'none' && window.renderSvgChart) window.renderSvgChart();
    if (typeof drawDChart === 'function') drawDChart('dchartCanvas');
  }
});
// ---------------------------------------------------

document.getElementById('btnFullScreen')?.addEventListener('click', toggleTransitFullScreen);

function toggleTransitFullScreen() {
  const cc = document.querySelector('.center-col');
  const app = document.querySelector('.app');
  const ws = document.querySelector('.workspace');

  const isFs = cc.classList.toggle('fs');
  app.classList.toggle('fs', isFs);
  ws.classList.toggle('fs', isFs);

  if (isFs) {
    const exitBtn = document.createElement('button');
    exitBtn.className = 'fs-exit';
    exitBtn.id = 'fsExitBtn';
    exitBtn.innerText = '✕ EXIT FULL SCREEN';
    exitBtn.onclick = toggleTransitFullScreen;
    document.body.appendChild(exitBtn);
  } else {
    document.getElementById('fsExitBtn')?.remove();
  }

  // Redraw charts for new dimensions
  setTimeout(() => {
    drawMainChart();
    if (typeof drawDChart === 'function') drawDChart('dchartCanvas');
    // Also handle SVG/Chakra if visible
    const svgCont = document.getElementById('svgChartContainer');
    if (svgCont && svgCont.style.display !== 'none' && window.renderSvgChart) window.renderSvgChart();
  }, 150);
}

// Resize requests use the shared scheduler above.

// Panel Drag and Drop Logic
const workspaceCols = document.querySelectorAll('.left-col, .center-col, .right-col');
workspaceCols.forEach(col => {
  const handle = document.createElement('div');
  handle.className = 'drag-handle';
  handle.innerText = '☷ DRAG TO REARRANGE';
  handle.draggable = true;
  col.insertBefore(handle, col.firstChild);

  handle.addEventListener('dragstart', (e) => {
    col.classList.add('col-dragging');
    e.dataTransfer.effectAllowed = 'move';
  });
  handle.addEventListener('dragend', () => {
    col.classList.remove('col-dragging');
    window.dispatchEvent(new Event('resize'));
  });
});

const wsContainer = document.querySelector('.workspace');
wsContainer.addEventListener('dragover', e => {
  e.preventDefault();
  const dragging = document.querySelector('.col-dragging');
  if (!dragging) return;
  const afterElement = getDragAfterElement(wsContainer, e.clientX);
  if (afterElement == null) {
    wsContainer.appendChild(dragging);
  } else {
    wsContainer.insertBefore(dragging, afterElement);
  }
});

function getDragAfterElement(container, x) {
  const draggableElements = [...container.querySelectorAll('.left-col, .center-col, .right-col')].filter(el => !el.classList.contains('col-dragging'));
  return draggableElements.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = x - box.left - box.width / 2;
    if (offset < 0 && offset > closest.offset) {
      return { offset: offset, element: child };
    } else {
      return closest;
    }
  }, { offset: Number.NEGATIVE_INFINITY }).element;
}

if (typeof renderAll === 'function') renderAll();



document.getElementById('btnNumerology')?.addEventListener('click', () => {
  document.getElementById('numerologyPanel').style.transform = 'translateX(0)';
});
document.getElementById('closeNumerology')?.addEventListener('click', () => {
  document.getElementById('numerologyPanel').style.transform = 'translateX(100%)';
});
document.getElementById('btnGenerateNumerology')?.addEventListener('click', () => {
  if (!window.NUMEROLOGY || !window.BIRTH || !window.BIRTH.date) return;
  const d = window.BIRTH.date;
  const day = d.getDate(), month = d.getMonth() + 1, year = d.getFullYear();
  const preds = window.NUMEROLOGY.getPrediction(day, month, year);
  const grid = window.NUMEROLOGY.buildGrid(day, month, year);

  const gridMeta = {
    4: { el: 'Hard Wood', m: 'Stability' },
    9: { el: 'Fire', m: 'Confidence, Action' },
    2: { el: 'Earth', m: 'Emotional Ground' },
    3: { el: 'Soft Wood', m: 'Social Growth' },
    5: { el: 'Earth', m: 'Logic, Mercury' },
    7: { el: 'White Metal', m: 'Spiritual Energy' },
    8: { el: 'Earth', m: 'Patience, Karma' },
    1: { el: 'Water', m: 'Mental Element' },
    6: { el: 'Yellow Metal', m: 'Luxury, Desire' }
  };

  let gridHtml = '<div style="display:flex; align-items:center; gap:20px; margin-bottom:15px; overflow-x:auto;">';
  gridHtml += '<table style="width:300px; border-collapse:collapse; text-align:center; background:#fdfdfd; color:#222; border:2px solid #444; font-family:\'Segoe UI\', Tahoma, Geneva, Verdana, sans-serif;">';
  const layout = [[4, 9, 2], [3, 5, 7], [8, 1, 6]];
  layout.forEach(row => {
    gridHtml += '<tr>';
    row.forEach(num => {
      const count = grid[num] || 0;
      const meta = gridMeta[num];
      const displayStr = count > 0 ? Array(count).fill(num).join('') : '&nbsp;';
      gridHtml += `<td style="border:1px solid #444; width:33%; vertical-align:top; height:90px; padding:8px; box-sizing:border-box;">
            <div style="font-size:24px; font-weight:bold; margin-bottom:2px;">${displayStr}</div>
            <div style="font-size:9px; color:#555; text-transform:uppercase; letter-spacing:0.5px;">${meta.el}</div>
            <div style="font-size:10px; font-weight:600; color:#000;">${meta.m}</div>
          </td>`;
    });
    gridHtml += '</tr>';
  });
  gridHtml += '</table>';

  gridHtml += `<div style="font-size:11px; color:var(--muted); font-weight:bold; font-family:monospace;">
      <div style="height:90px; display:flex; align-items:center;">← Mental Plane</div>
      <div style="height:90px; display:flex; align-items:center;">← Emotional Plane</div>
      <div style="height:90px; display:flex; align-items:center;">← Practical Plane</div>
    </div>`;
  gridHtml += '</div>';

  let html = `
      <div style="margin-bottom:15px;">
        <h3 style="color:var(--gold);margin-bottom:10px;border-bottom:1px solid var(--border);padding-bottom:5px;">Standard Lo Shu Grid</h3>
        ${gridHtml}
      </div>
      <div class="sec-title">Core Results</div>
      <div style="display:flex;gap:10px;margin-bottom:15px;">
        <div style="flex:1;background:var(--panel2);padding:10px;border-radius:4px;text-align:center;border-left:4px solid var(--cyan);box-shadow:0 2px 4px rgba(0,0,0,0.2);">
          <div style="font-size:10px;color:var(--muted);margin-bottom:3px;">DRIVER (Mulank)</div>
          <div style="font-size:26px;color:var(--text);font-weight:bold;">${preds.driver}</div>
        </div>
        <div style="flex:1;background:var(--panel2);padding:10px;border-radius:4px;text-align:center;border-left:4px solid var(--gold);box-shadow:0 2px 4px rgba(0,0,0,0.2);">
          <div style="font-size:10px;color:var(--muted);margin-bottom:3px;">CONDUCTOR (Bhagyank)</div>
          <div style="font-size:26px;color:var(--text);font-weight:bold;">${preds.conductor}</div>
        </div>
      </div>
      <div class="sec-title">Traits</div>
      <ul style="list-style:none;padding:0;color:var(--text);font-size:11px;line-height:1.6;">
        <li><span style="color:var(--muted)">Element:</span> <strong style="color:var(--cyan)">${preds.element}</strong></li>
        <li><span style="color:var(--muted)">Lucky Colors:</span> <strong>${preds.luckyColors}</strong></li>
        <li><span style="color:var(--muted)">Lucky Numbers:</span> <strong>${preds.luckyNumbers}</strong></li>
      </ul>
      <div class="biz-remedy" style="margin-top:20px;border-left-color:var(--rose);">
        <div class="biz-remedy-title" style="color:var(--rose);">Yearly Prediction (Personal Year ${preds.personalYear})</div>
        <p>${preds.yearlyPrediction}</p>
      </div>
    `;
  document.getElementById('numerologyContent').innerHTML = html;
});



document.getElementById('btnDiseasePredictor')?.addEventListener('click', () => {
  document.getElementById('diseasePanel').style.transform = 'translateX(0)';
  const area = document.getElementById('diseaseContent');
  if (area && window.KP_PREDICTION_11?.renderForDiseasePanel && !area.querySelector('[data-kp14]')) {
    try { area.insertAdjacentHTML('afterbegin', window.KP_PREDICTION_11.renderForDiseasePanel()); }
    catch (e) { console.warn('KP disease reference failed:',e); }
  }
});
document.getElementById('closeDisease')?.addEventListener('click', () => {
  document.getElementById('diseasePanel').style.transform = 'translateX(100%)';
});
function renderDiseasePanel() {
  const contentEl = document.getElementById('diseaseContent');
  if (!window.DISEASE_PREDICTOR || !window.BIRTH_PLANETS || !window.BIRTH_ASC) {
    contentEl.innerHTML = '<div style="text-align:center;padding:40px 20px;color:var(--muted);font-family:Courier New,monospace;font-size:11px;">Please set birth details first, then try again.</div>';
    return;
  }
  let dashaCtx = {};
  try {
    const ref = (typeof TODAY !== 'undefined') ? TODAY : new Date();
    const md = (typeof getVimsh === 'function') ? getVimsh(ref) : null;
    const ad = md?.subs?.find(s => ref >= s.start && ref < s.end) || null;
    const pd = ad?.subs?.find(s => ref >= s.start && ref < s.end) || null;
    dashaCtx = { md: md ? md.lord : null, ad: ad ? ad.lord : null, pd: pd ? pd.lord : null };
  } catch (e) { dashaCtx = {}; }

  const report = window.DISEASE_PREDICTOR.generateReport(window.BIRTH_PLANETS, window.BIRTH_ASC, dashaCtx);
  contentEl.innerHTML = (window.KP_PREDICTION_11?.renderForDiseasePanel
    ? window.KP_PREDICTION_11.renderForDiseasePanel() : '') + window.DISEASE_PREDICTOR.renderHTML(report) +
    (window.END_OF_LIFE_EXT ? window.END_OF_LIFE_EXT.renderForPanel({ planets: window.BIRTH_PLANETS, asc: window.BIRTH_ASC }) : '') +
    (window.VIOLENT_DEATH_EXT ? window.VIOLENT_DEATH_EXT.renderForPanel({ planets: window.BIRTH_PLANETS, asc: window.BIRTH_ASC }) : '') +
    (window.STEP_BY_STEP_EXT ? window.STEP_BY_STEP_EXT.renderForDiseasePanel({ planets: window.BIRTH_PLANETS, asc: window.BIRTH_ASC, dasha: dashaCtx }) : '');
  contentEl.dataset.generated = '1';
}
document.getElementById('btnGenerateDiseaseReport')?.addEventListener('click', renderDiseasePanel);
// Re-render the disease report when the language is toggled (the End-of-life card is bilingual)
window.addEventListener('i18nchange', () => {
  const el = document.getElementById('diseaseContent');
  if (el && el.dataset.generated === '1') renderDiseasePanel();
});



// ═══════════════════════════════════════════════════════════
//  MUNDANE ASTROLOGY PANEL
// ═══════════════════════════════════════════════════════════
function populateMundaneSelects() {
  const MA = window.MUNDANE_ASTROLOGY;
  if (!MA) return;
  const countrySel = document.getElementById('mundaneCountrySel');
  const chartSel = document.getElementById('mundaneChartSel');
  const eventSel = document.getElementById('mundaneEventSel');
  if (!countrySel || countrySel.dataset.populated) {
    // still refresh chart options if country already selected
  } else {
    countrySel.innerHTML = Object.entries(MA.COUNTRIES)
      .map(([key, c]) => `<option value="${key}">${c.name}</option>`).join('');
    countrySel.dataset.populated = '1';

    eventSel.innerHTML = Object.entries(MA.EVENTS)
      .map(([key, e]) => `<option value="${key}">${e.label}</option>`).join('');

    countrySel.addEventListener('change', populateMundaneChartOptions);
  }
  populateMundaneChartOptions();
}
function populateMundaneChartOptions() {
  const MA = window.MUNDANE_ASTROLOGY;
  const countrySel = document.getElementById('mundaneCountrySel');
  const chartSel = document.getElementById('mundaneChartSel');
  if (!MA || !countrySel || !chartSel) return;
  const country = MA.COUNTRIES[countrySel.value];
  if (!country) return;
  const prev=chartSel.value;
  chartSel.innerHTML = Object.entries(country.charts)
    .map(([key, c]) => `<option value="${key}">${c.label}</option>`).join('');
  if (Object.hasOwn(country.charts,prev))chartSel.value=prev;
}

document.getElementById('btnMundane')?.addEventListener('click', () => {
  document.getElementById('mundanePanel').style.transform = 'translateX(0)';
  populateMundaneSelects();
  const input=document.getElementById('mundaneDateTime');
  if(input&&!input.value){const now=new Date();input.value=new Date(+now-now.getTimezoneOffset()*60000).toISOString().slice(0,16);}
});
for(const id of ['mundaneCountrySel','mundaneChartSel','mundaneEventSel','mundaneModeSel','mundaneDateTime']){
  document.getElementById(id)?.addEventListener('change',()=>{const el=document.getElementById('mundaneContent');if(el)el.textContent='Selection changed. Generate a new report.';});
}
document.getElementById('closeMundane')?.addEventListener('click', () => {
  document.getElementById('mundanePanel').style.transform = 'translateX(100%)';
});
document.getElementById('btnGenerateMundane')?.addEventListener('click', () => {
  const contentEl = document.getElementById('mundaneContent');
  if (!window.MUNDANE_ASTROLOGY) {
    contentEl.innerHTML = '<div style="text-align:center;padding:40px 20px;color:var(--muted);font-family:Courier New,monospace;font-size:11px;">Mundane Astrology engine not loaded.</div>';
    return;
  }
  const countryKey = document.getElementById('mundaneCountrySel').value;
  const chartKey = document.getElementById('mundaneChartSel').value;
  const eventKey = document.getElementById('mundaneEventSel').value;
  contentEl.innerHTML = '<div style="text-align:center;padding:40px 20px;color:var(--muted);font-family:Courier New,monospace;font-size:11px;">Calculating…</div>';
  try {
    const dt=document.getElementById('mundaneDateTime'),when=new Date(dt?.value);
    if(!Number.isFinite(+when))throw new Error('Choose a valid transit date and time.');
    if(document.getElementById('mundaneModeSel')?.value==='sbc'){
      if(!window.SBC_EXTENDED_UI)throw new Error('National SBC module not loaded.');
      window.SBC_EXTENDED_UI.mountMundane(contentEl,{countryKey,chartKey,eventKey,at:+when});
    }else contentEl.innerHTML = window.MUNDANE_ASTROLOGY.generateReport(countryKey, chartKey, eventKey, when);
  } catch (err) {
    contentEl.innerHTML = `<div style="text-align:center;padding:40px 20px;color:var(--rose);font-family:Courier New,monospace;font-size:11px;">Error: ${err.message}</div>`;
  }
});



document.getElementById('btnLalKitab')?.addEventListener('click', () => {
  document.getElementById('lalKitabPanel').style.transform = 'translateX(0)';
});
document.getElementById('closeLalKitab')?.addEventListener('click', () => {
  document.getElementById('lalKitabPanel').style.transform = 'translateX(100%)';
});
document.getElementById('btnAshtakvarga')?.addEventListener('click', () => {
  document.getElementById('ashtakvargaPanel').style.transform = 'translateX(0)';
  renderAshtakvargaPanel();
});
document.getElementById('closeAshtakvarga')?.addEventListener('click', () => {
  document.getElementById('ashtakvargaPanel').style.transform = 'translateX(100%)';
});
function renderAshtakvargaPanel() {
  const el = document.getElementById('ashtakvargaContent');
  if (!el) return;
  if (!window.ASHTAKVARGA_DISPLAY || !window.ASHTAKVARGA || !BIRTH_PLANETS || !BIRTH_ASC) {
    el.innerHTML = '<div class="pred-item" style="color:var(--rose)">Ashtakavarga engine or birth chart not loaded.</div>';
    return;
  }
  try {
    const refDate = (typeof centerDate !== 'undefined' && centerDate) ? centerDate : TODAY;
    const v = getVimsh(refDate);
    const ad = v?.subs?.find(s => refDate >= s.start && refDate < s.end) || null;
    const transitPlanets = getPos(refDate);
    el.innerHTML = window.ASHTAKVARGA_DISPLAY.renderFullPanel({
      natalPlanets: BIRTH_PLANETS, ascSignNum: BIRTH_ASC.sn, ascDeg: parseFloat(BIRTH_ASC.deg) || 0,
      lords: LORDS, transitPlanets: transitPlanets,
      mdLord: v?.lord, adLord: ad?.lord, referenceDate: refDate, getDailyTransit: getPos
    });
  } catch (e) {
    console.error('Ashtakvarga render failed:', e);
    el.innerHTML = '<div class="pred-item" style="color:var(--rose)">Error rendering Ashtakavarga analysis — see console.</div>';
  }
}
document.getElementById('btnGenerateLalKitab')?.addEventListener('click', () => {
  if (!window.LAL_KITAB || !window.BIRTH_PLANETS) return;

  // Evaluate the Lal Kitab data based on CURRENT planetary positions
  const birthDate = window.BIRTH && window.BIRTH.date ? window.BIRTH.date : null;
  const lkResult = window.LAL_KITAB.evaluateChart(window.BIRTH_PLANETS, birthDate);
  const { analysis, conditions, varshphal } = lkResult;

  let html = '';

  // Render Varshphal Summary
  if (varshphal) {
    html += `
        <div style="background:rgba(200,168,75,0.1); border:1px solid var(--gold); border-radius:6px; margin-bottom:15px; padding:10px;">
          <div style="color:var(--gold); font-size:11px; font-weight:bold; margin-bottom:5px;">📅 LAL KITAB VARSHPHAL (ANNUAL CHART)</div>
          <div style="display:flex; justify-content:space-between; font-size:12px;">
            <div>Current Age: <strong>${varshphal.age}</strong></div>
            <div>35yr Cycle: <strong style="color:var(--gold)">${varshphal.cycle.planet}</strong></div>
          </div>
          <div style="font-size:10px; color:var(--muted); margin-top:4px;">Annual Cycle duration: ${varshphal.cycle.dur} years</div>
        </div>
      `;
  }

  // Render Special Conditions
  if (conditions && conditions.length > 0) {
    html += '<div class="sec-title" style="margin-top:0;">Special Indicators & Yogas</div>';
    conditions.forEach(cond => {
      let color = '#AAA';
      if (cond.type === 'Positive') color = 'var(--cyan)';
      if (cond.type === 'Warning') color = 'var(--gold)';
      if (cond.type === 'Negative') color = 'var(--rose)';

      html += `
          <div style="background:rgba(255,255,255,0.03); border-radius:4px; margin-bottom:10px; padding:10px; border-left:3px solid ${color};">
            <div style="font-weight:bold; font-size:12px; color:${color}; margin-bottom:4px;">${cond.name}</div>
            <div style="font-size:10.5px; line-height:1.4; color:var(--text);">${cond.desc}</div>
          </div>
        `;
    });
  }

  html += '<div class="sec-title">Planetary Analysis (By House)</div>';

  let housesFound = 0;
  for (let h = 1; h <= 12; h++) {
    const housePls = analysis[h] || [];
    if (housePls.length > 0) {
      housesFound++;
      html += `<div style="margin-bottom:15px; border:1px solid var(--border); border-radius:6px; background:rgba(255,255,255,0.02); overflow:hidden;">
                   <div style="background:var(--panel2); padding:6px 12px; font-size:11px; font-weight:bold; color:var(--gold); border-bottom:1px solid var(--border);">HOUSE ${h}</div>
                   <div style="padding:10px;">`;

      housePls.forEach(dt => {
        let remsHtml = dt.remedies.map(r => `<li>${r}</li>`).join('');
        let statusBadge = '';
        if (dt.annualStatus === 'Good') statusBadge = '<span style="color:var(--cyan); font-size:9px; border:1px solid var(--cyan); padding:1px 4px; border-radius:3px; margin-left:8px;">ANNUAL: GOOD</span>';
        if (dt.annualStatus === 'Bad') statusBadge = '<span style="color:var(--rose); font-size:9px; border:1px solid var(--rose); padding:1px 4px; border-radius:3px; margin-left:8px;">ANNUAL: BAD</span>';

        html += `
            <div class="biz-card" style="border-left-color:var(--rose); background:rgba(255,68,68,0.03); margin-bottom:10px;">
              <div class="biz-card-title">
                <span style="color:var(--rose)">${dt.planet}</span> (${dt.sign})
                ${statusBadge}
              </div>
              <div class="biz-desc">${dt.prediction}</div>
              <div class="biz-remedy" style="margin-top:8px; border-left-color:var(--gold); background:rgba(200,168,75,0.05);">
                 <div class="biz-remedy-title" style="color:var(--gold);">Remedies</div>
                 <ul style="margin:0; padding-left:15px; font-size:10.5px; color:var(--text); line-height:1.5;">
                    ${remsHtml}
                 </ul>
              </div>
            </div>
          `;
      });

      html += `</div></div>`;
    }
  }

  if (housesFound === 0) {
    html += '<div style="color:var(--rose); padding:20px; text-align:center;">No planetary placements detected in the chart.</div>';
  }

  document.getElementById('lalKitabContent').innerHTML = html;

  // Draw visual chart
  const canvas = document.getElementById('lalKitabChart');
  if (canvas) {
    // Re-map analysis to flat lkData for drawing logic
    const flatLkData = [];
    Object.keys(analysis).forEach(h => analysis[h].forEach(p => flatLkData.push(p)));

    if (flatLkData.length > 0) {
      document.getElementById('lalKitabChartContainer').style.display = 'block';
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#444';
      ctx.lineWidth = 1;

      // Draw Diamond Frame (North Indian style)
      const w = canvas.width, h = canvas.height;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(w, h); ctx.moveTo(w, 0); ctx.lineTo(0, h);
      ctx.moveTo(w / 2, 0); ctx.lineTo(0, h / 2); ctx.lineTo(w / 2, h); ctx.lineTo(w, h / 2); ctx.closePath();
      ctx.stroke();

      // House numbers & Planets (Fixed Aries 1st house for Lal Kitab logic display)
      const centers = [
        { x: w / 2, y: h / 3.5, n: 1 }, { x: w / 4, y: h / 8, n: 2 }, { x: w / 8, y: h / 4, n: 3 },
        { x: w / 4, y: h / 2, n: 4 }, { x: w / 8, y: 3 * h / 4, n: 5 }, { x: w / 4, y: 7 * h / 8, n: 6 },
        { x: w / 2, y: 2.5 * h / 3.5, n: 7 }, { x: 3 * w / 4, y: 7 * h / 8, n: 8 }, { x: 7 * w / 8, y: 3 * h / 4, n: 9 },
        { x: 3 * w / 4, y: h / 2, n: 10 }, { x: 7 * w / 8, y: h / 4, n: 11 }, { x: 3 * w / 4, y: h / 8, n: 12 }
      ];

      ctx.font = '9px Arial';
      ctx.fillStyle = '#999';
      centers.forEach(c => ctx.fillText(c.n, c.x - 15, c.y - 15));

      const housePlanets = {};
      flatLkData.forEach(d => {
        if (!housePlanets[d.house]) housePlanets[d.house] = [];
        housePlanets[d.house].push(d.planet.substring(0, 2));
      });

      ctx.font = 'bold 11px Arial';
      ctx.fillStyle = '#D60';
      centers.forEach(c => {
        const pls = housePlanets[c.n] || [];
        if (pls.length > 0) ctx.fillText(pls.join(','), c.x - 20, c.y);
      });
    }
  }
});