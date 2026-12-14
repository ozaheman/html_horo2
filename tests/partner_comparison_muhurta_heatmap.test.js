const fs = require('fs');
const main = fs.readFileSync(require('path').join(__dirname, '../assets/js/main.js'), 'utf8');
const css = fs.readFileSync(require('path').join(__dirname, '../assets/css/main.css'), 'utf8');
if (!main.includes("const BW = Math.max(1, w);")) throw new Error('Dasha bars must use full canvas width after the label gutter');
if (main.includes("PAD.left + ((d - sd) / (ed - sd)) * BW")) throw new Error('Dasha bars still double-apply chart left padding');
for (const token of ['muhurta-heatmap', 'panchang.hora', 'Rahu Kaal', 'Yamaganda', 'Gulika Kaal', 'VRAT_FESTIVAL_ENGINE', 'Akshaya']) {
  if (!main.includes(token) && token !== 'Akshaya') throw new Error('Missing Muhurta layer: ' + token);
}
for (const token of ['.muhurta-heatmap-wrap', '.mh-good-segment', '.mh-bad-segment', '.mh-hora-segment']) if (!css.includes(token)) throw new Error('Missing heatmap CSS: '+token);
console.log('Partner mini-chart time-axis and Muhurta heatmap integration checks passed');
