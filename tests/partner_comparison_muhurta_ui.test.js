const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const js = fs.readFileSync(path.join(root, 'assets/js/main.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'assets/css/main.css'), 'utf8');
const yoginiButton = html.indexOf('id="btnYogini"');
const muhurtaButton = html.indexOf('id="btnMuhurta"');
assert.ok(yoginiButton >= 0 && muhurtaButton > yoginiButton, 'Muhurta button must be next to and after Yogini');
const yoginiRow = html.indexOf('id="yoginiRow"');
const timingRow = html.indexOf('id="muhurtaTimingRow"');
assert.ok(yoginiRow >= 0 && timingRow > yoginiRow, 'Muhurta timing panel must appear below Yogini dasha');
assert.match(js, /function renderDailyMuhurtaTiming\(\)/);
assert.match(js, /ACTIVE MUHURTA NOW/);
assert.match(js, /AUSPICIOUS PERIOD ACTIVE/);
assert.match(js, /CAUTION PERIOD ACTIVE/);
assert.match(js, /Rashi lord/);
assert.match(js, /Janma Nakshatra Tara Chakra/);
assert.match(js, /choghadiya-day-track/);
assert.match(js, /choghadiya-night-track/);

assert.match(js, /engine\.compute\(centerDate, lat, lon, offset\)/);
assert.match(js, /\['good','auspicious','excellent','very good'\]/);
assert.match(js, /\['bad','inauspicious','poor','very bad'\]/);
for (const label of ['Auspicious windows', 'Avoid \/ caution windows', 'Rahu Kaal', 'Yamaganda', 'Gulika Kaal', 'Brahma Muhurta']) assert.ok(js.includes(label), `Missing timing label: ${label}`);
assert.match(js, /makeCell\('Vimshottari Dasha', 'partner-dasha-cell'\)/);
assert.match(js, /makeCell\('Yogini Dasha', 'partner-dasha-cell'\)/);
assert.match(css, /\.partner-chart-cell\.partner-dasha-cell/);
console.log('Partner comparison Muhurta UI tests passed.');

// Exercise the timing renderer against a deterministic Panchang response.
function extractFunction(name) {
  const start = js.indexOf(`function ${name}(`);
  assert.notEqual(start, -1, `Missing ${name}`);
  if (name === 'renderDailyMuhurtaTiming') {
    const end = js.indexOf('\n\n// Keep the shared TODAY reference current', start);
    assert.ok(end > start, 'Could not locate end of Muhurta renderer');
    return js.slice(start, end);
  }
  throw new Error(`No extraction boundary configured for ${name}`);
}

class ElementStub {
  constructor(tag) { this.tagName = tag; this.children = []; this.className = ''; this.textContent = ''; this.style = {}; this.attributes = {}; }
  setAttribute(name, value) { this.attributes[name] = value; }
  append(...items) { this.children.push(...items); }
  replaceChildren(...items) { this.children = items; }
}
const panel = new ElementStub('div');
const panchangStub = {
  compute(date, lat, lon, offset) {
    assert.equal(lat, 25); assert.equal(lon, 55); assert.equal(offset, 4);
    const a = new Date('2026-12-12T06:00:00Z'), b = new Date('2026-12-12T06:48:00Z');
    return {
      utcOffsetHours: 4, sunrise: a, sunset: b, vara: { name: 'Saturday' },
      brahma: { start: a, end: b }, abhijit: { start: a, end: b, malefic: false },
      chogadiya: [{ name: 'Amrit', quality: 'good', period: 'day', start: a, end: b }, { name: 'Rog', quality: 'bad', period: 'day', start: a, end: b }],
      hora: [{ hora: 1, lord: 'Jupiter', start: a, end: b }], tithi: { number: 3, paksha: 'Shukla', ofPaksha: 3, name: 'Tritiya' }, maasPurnimanta: 'Vaisakha', maasInfo: { adhika: false },
      inauspicious: { rahuKaal: { start: a, end: b }, yamaganda: { start: a, end: b }, gulikaKaal: { start: a, end: b } }
    };
  },
  fmtTime: () => '10:00 AM'
};
const docStub = { getElementById: id => id === 'muhurtaTimingPanel' ? panel : null, createElement: tag => new ElementStub(tag) };
const dateStub = new Date('2026-12-12T12:00:00Z');
new Function('window', 'document', 'BIRTH', 'centerDate', 'console', `${extractFunction('renderDailyMuhurtaTiming')}; renderDailyMuhurtaTiming();`) (
  { PANCHANG_ENGINE: panchangStub, VRAT_FESTIVAL_ENGINE: { fromPanchangEngineResult: () => ({}), detect: () => ({ festivals: [{ name: 'Akshaya Tritiya', deity: 'Vishnu / Lakshmi', note: 'Auspicious day' }], vrats: [] }) } }, docStub, { lat:25, lon:55, utcOff:4 }, dateStub, console
);
const renderedText = [];
(function walk(node) { if (node.textContent) renderedText.push(node.textContent); node.children.forEach(walk); })(panel);
const allRenderedText = renderedText.join(' ');
for (const label of ['Auspicious windows', 'Avoid / caution windows', 'Brahma Muhurta', 'Abhijit Muhurta', 'Rahu Kaal', 'Yamaganda', 'Gulika Kaal', 'Rog', 'Amrit', 'Planetary Hora', 'Jupiter', 'Akshaya Tritiya', 'CURRENT LOCAL TIME', 'Current Nakshatra']) {
  assert.ok(allRenderedText.includes(label), `Timing renderer must show ${label}`);
}
console.log('Partner comparison Muhurta renderer tests passed.');
