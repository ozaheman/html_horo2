/**
 * YOGA FORMATION TRACE
 * Place at: src/features/yogas/yoga_formation_trace.js
 * Load AFTER yoga_divisional_analysis.js (index.html), BEFORE any chart is rendered.
 *
 * What it does
 *  1. Wraps detectAllYogasInChart() so every result is remembered together with the exact
 *     chart object (D1 / D9 ...) it was evaluated on.
 *  2. Builds an "How is this yoga forming in THIS varga chart" panel for the yoga modal:
 *       - verdict + chart used
 *       - engine rationale (the evaluator's own words)
 *       - evidence table: every planet involved, its role, sign, house, degree, status
 *       - full house-lord map of that chart (so you can re-check by hand)
 *       - manual verification checklist
 *       - formation test across all vargas (official scope vs exploratory)
 *       - shloka / reference + nullification, with an honest note when no verse is cited
 */
(function (global) {
  'use strict';

  const PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  const VARGAS = [1, 2, 3, 4, 7, 9, 10, 12, 16, 20, 24, 27, 30, 60];
  const registry = {};            // key "Name|D9" -> { analysis, chart }
  const lastChart = {};           // "D9" -> chart

  const isHi = () => !!(global.I18N && global.I18N.current === 'hi');
  const T = (en, hi) => (isHi() ? hi : en);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const vKey = v => 'D' + (Number(String(v == null ? 1 : v).replace(/\D/g, '')) || 1);
  const key = (name, varga) => name + '|' + vKey(varga);
  const C = () => global.ASTRO_CONSTANTS || {};
  const signName = sn => (C().SIGNS || [])[((sn % 12) + 12) % 12] || ('Sign' + sn);
  const signLord = sn => (C().SIGN_LORDS || [])[((sn % 12) + 12) % 12] || '?';

  function ascSign(chart) {
    const a = chart && chart.asc;
    if (!a) return 0;
    if (typeof a.sn === 'number') return a.sn;
    if (typeof a.sid === 'number') return Math.floor((((a.sid % 360) + 360) % 360) / 30);
    if (typeof a.longitude === 'number') return Math.floor((((a.longitude % 360) + 360) % 360) / 30);
    return 0;
  }
  function planetSign(p) {
    if (!p) return null;
    if (typeof p.sn === 'number') return p.sn;
    if (typeof p.sid === 'number') return Math.floor((((p.sid % 360) + 360) % 360) / 30);
    return null;
  }
  function planetDeg(p) {
    if (!p) return null;
    if (typeof p.deg === 'number' || (typeof p.deg === 'string' && p.deg !== '')) return parseFloat(p.deg);
    if (typeof p.sid === 'number') return ((p.sid % 360) + 360) % 360 % 30;
    return null;
  }
  function houseOf(chart, p) {
    if (p && typeof p.house === 'number') return p.house;
    const s = planetSign(p);
    return s == null ? null : ((s - ascSign(chart) + 12) % 12) + 1;
  }

  // ---------------- registry ----------------
  function register(list, chart, varga) {
    if (!Array.isArray(list)) return;
    const vk = vKey(varga);
    lastChart[vk] = chart;
    list.forEach(a => { if (a && a.name) registry[key(a.name, vk)] = { analysis: a, chart: chart }; });
  }
  function install() {
    if (global.__yogaTraceInstalled || typeof global.detectAllYogasInChart !== 'function') return;
    const orig = global.detectAllYogasInChart;
    global.detectAllYogasInChart = function (chart, varga) {
      const res = orig.apply(this, arguments);
      try { register(res, chart, varga || 'D1'); } catch (e) { /* never break detection */ }
      return res;
    };
    global.__yogaTraceInstalled = true;
  }
  install();

  function lookup(name, varga) {
    if (varga) return registry[key(name, varga)] || null;
    // no varga given: prefer a detected one, else D1
    const hits = Object.keys(registry).filter(k => k.indexOf(name + '|') === 0).map(k => registry[k]);
    return hits.find(h => h.analysis.detected) || registry[key(name, 'D1')] || hits[0] || null;
  }

  // ---------------- evidence extraction ----------------
  function involvedPlanets(rationale, description) {
    const roles = {};
    const text = (rationale || '');
    // "Mars (Lord of H4)" style
    const re = /(Sun|Moon|Mars|Mercury|Jupiter|Venus|Saturn|Rahu|Ketu)\s*\((?:Lord of H(\d+))\)/g;
    let m;
    while ((m = re.exec(text))) { (roles[m[1]] = roles[m[1]] || []).push('Lord of H' + m[2]); }
    const order = [];
    PLANETS.forEach(p => { if (text.indexOf(p) !== -1) order.push(p); });
    if (!order.length) PLANETS.forEach(p => { if ((description || '').indexOf(p) !== -1) order.push(p); });
    return order.map(p => ({ planet: p, roles: roles[p] || [] }));
  }
  function mentionedHouses(text) {
    const s = new Set();
    String(text || '').replace(/\bH(\d{1,2})\b/g, (_, n) => { s.add(Number(n)); return ''; });
    return s;
  }

  // ---------------- section renderers ----------------
  const box = (title, body, color) => `<div class="remedy-section" style="background:${color || 'rgba(0,188,212,0.05)'};border-left-color:#00bcd4;">
      <div class="remedy-section-title" style="color:#008ba3;">${title}</div>${body}</div>`;
  const TBL = 'width:100%;border-collapse:collapse;font-size:12px;color:#444;';
  const TD = 'padding:3px 6px;border-bottom:1px solid #e3e3e3;text-align:left;';

  function evidenceTable(chart, items) {
    if (!items.length) return '<div style="color:#777;font-size:12px;">' + T('The evaluator did not name specific planets; use the house-lord map below to verify by hand.', 'मूल्यांकन ने विशेष ग्रहों के नाम नहीं दिए; नीचे के भाव-स्वामी मानचित्र से हाथ से जाँचें।') + '</div>';
    const rows = items.map(it => {
      const p = chart.planets && chart.planets[it.planet];
      if (!p) return `<tr><td style="${TD}">${it.planet}</td><td style="${TD}" colspan="6">${T('not present in this chart', 'इस चार्ट में उपलब्ध नहीं')}</td></tr>`;
      const sn = planetSign(p), d = planetDeg(p), h = houseOf(chart, p);
      const d1 = p.d1Sign ? ` <span style="color:#999">(D1: ${esc(p.d1Sign)} ${p.d1Degree != null ? Number(p.d1Degree).toFixed(1) + '°' : ''})</span>` : '';
      return `<tr><td style="${TD}"><b>${it.planet}</b></td><td style="${TD}">${esc(it.roles.join(', ') || '—')}</td>
        <td style="${TD}">${sn == null ? '?' : esc(signName(sn))}${d1}</td><td style="${TD}">H${h == null ? '?' : h}</td>
        <td style="${TD}">${d == null ? '—' : d.toFixed(2) + '°'}</td><td style="${TD}">${esc(p.status || '—')}</td>
        <td style="${TD}">${p.retro || p.isRetrograde ? 'R' : ''}${p.combust ? ' C' : ''}</td></tr>`;
    }).join('');
    return `<div style="overflow-x:auto;"><table style="${TBL}"><tr style="color:#888;"><th style="${TD}">${T('Planet', 'ग्रह')}</th><th style="${TD}">${T('Role', 'भूमिका')}</th><th style="${TD}">${T('Sign', 'राशि')}</th><th style="${TD}">${T('House', 'भाव')}</th><th style="${TD}">${T('Deg', 'अंश')}</th><th style="${TD}">${T('Status', 'स्थिति')}</th><th style="${TD}">R/C</th></tr>${rows}</table></div>`;
  }

  function houseLordMap(chart, highlight) {
    const asc = ascSign(chart);
    const rows = [];
    for (let h = 1; h <= 12; h++) {
      const sn = (asc + h - 1) % 12, lord = signLord(sn), p = chart.planets && chart.planets[lord];
      const ps = planetSign(p), ph = houseOf(chart, p);
      const hl = highlight.has(h) ? 'background:#fff8e1;font-weight:600;' : '';
      rows.push(`<tr style="${hl}"><td style="${TD}">H${h}</td><td style="${TD}">${esc(signName(sn))}</td><td style="${TD}">${esc(lord)}</td>
        <td style="${TD}">${p ? esc(signName(ps)) + ' (H' + ph + ')' : '—'}</td></tr>`);
    }
    return `<details><summary style="cursor:pointer;color:#008ba3;font-size:12px;">${T('House-lord map of', 'भाव-स्वामी मानचित्र:')} ${esc(chart.__label || T('this chart', 'यह चार्ट'))} (${T('Lagna', 'लग्न')} ${esc(signName(asc))}) — ${T('click to verify by hand', 'हाथ से जाँचने के लिए खोलें')}</summary>
      <table style="${TBL}margin-top:4px;"><tr style="color:#888;"><th style="${TD}">${T('House', 'भाव')}</th><th style="${TD}">${T('Sign', 'राशि')}</th><th style="${TD}">${T('Lord', 'स्वामी')}</th><th style="${TD}">${T('Lord placed in', 'स्वामी कहाँ')}</th></tr>${rows.join('')}</table></details>`;
  }

  function checklist(chart, items, yoga) {
    const li = [];
    items.forEach(it => {
      const p = chart.planets && chart.planets[it.planet];
      if (!p) return;
      const sn = planetSign(p), h = houseOf(chart, p), d = planetDeg(p);
      li.push(`☐ ${it.planet}${it.roles.length ? ' (' + esc(it.roles.join(', ')) + ')' : ''} ${T('is in', 'स्थित है')} <b>${esc(signName(sn))}</b>, ${T('house', 'भाव')} ${h}${d != null ? ', ' + d.toFixed(1) + '°' : ''} ${T('of this chart', 'इस चार्ट में')}`);
    });
    li.push('☐ ' + T('Rule text (Formation above) matches what the evaluator tested', 'नियम-पाठ (ऊपर Formation) वही है जो मूल्यांकन ने जाँचा'));
    li.push('☐ ' + T('Conjunction/aspect orb used by the engine (conjunction = same sign within 8°) is acceptable to you', 'इंजन की युति/दृष्टि कक्षा (युति = एक राशि में 8° के भीतर) आपको स्वीकार्य है'));
    if (yoga.nullification) li.push('☐ ' + T('Cancellation conditions below are NOT present in this chart', 'नीचे के भंग/निरस्तीकरण योग इस चार्ट में नहीं हैं'));
    li.push('☐ ' + T('Same combination re-checked in the classical text cited below', 'वही संयोजन नीचे दिए शास्त्रीय स्रोत में दोबारा मिलाया'));
    return `<div style="font-size:12px;line-height:1.9;color:#444;">${li.join('<br>')}</div>`;
  }

  // ---------------- cross-varga test ----------------
  function buildVargaChart(divisor) {
    if (typeof global.calculateDivisionalLagna !== 'function' || typeof global.calculateDivisionalChartPlanets !== 'function') return null;
    const base = lastChart.D1 || { planets: global.BIRTH_PLANETS, asc: global.BIRTH_ASC };
    if (!base.planets || !base.asc) return null;
    if (divisor === 1) return base;
    const c = { planets: global.calculateDivisionalChartPlanets(base.planets, divisor, base.asc), asc: global.calculateDivisionalLagna(base.asc, divisor) };
    c.__label = 'D' + divisor;
    return c;
  }
  function acrossVargas(tpl) {
    if (!tpl || typeof tpl.evaluate !== 'function') return '';
    const scope = Array.isArray(tpl.applicableVargas) ? tpl.applicableVargas : [Number.isInteger(tpl.varga) ? tpl.varga : 1];
    const rows = VARGAS.map(v => {
      let res = '—', why = '', formed = null;
      try {
        const c = buildVargaChart(v);
        if (!c) return '';
        const r = tpl.evaluate(c);
        formed = r === true || (r && typeof r === 'object' && r.result === true);
        why = r && r.rationale ? r.rationale : '';
      } catch (e) { why = 'evaluation error'; }
      const official = scope.indexOf(v) !== -1;
      return `<tr><td style="${TD}">D${v}</td>
        <td style="${TD}color:${formed ? '#2e7d32' : '#999'};font-weight:${formed ? 700 : 400};">${formed ? T('Formed', 'बना') : T('No', 'नहीं')}</td>
        <td style="${TD}">${official ? 'official' : '<i style="color:#999">exploratory</i>'}</td>
        <td style="${TD}">${esc(why)}</td></tr>`;
    }).join('');
    if (!rows) return '';
    return `<details><summary style="cursor:pointer;color:#008ba3;font-size:12px;">${T('Where else does it form? (all vargas)', 'यह और कहाँ बनता है? (सभी वर्ग)')}</summary>
      <div style="font-size:11px;color:#777;margin:3px 0;">${T('"official" = vargas this yoga is declared for in the data; "exploratory" = same rule run on that varga, for comparison only (classical texts judge most yogas from D1).', '"official" = डेटा में जिन वर्गों के लिए यह योग घोषित है; "exploratory" = उसी नियम को उस वर्ग पर चलाया, केवल तुलना के लिए (शास्त्रीय ग्रंथ अधिकांश योग D1 से देखते हैं)।')}</div>
      <div style="overflow-x:auto;"><table style="${TBL}"><tr style="color:#888;"><th style="${TD}">${T('Varga', 'वर्ग')}</th><th style="${TD}">${T('Result', 'परिणाम')}</th><th style="${TD}">${T('Scope', 'दायरा')}</th><th style="${TD}">${T('Reason', 'कारण')}</th></tr>${rows}</table></div></details>`;
  }

  // ---------------- main renderer ----------------
  function render(yoga, hit) {
    const chart = hit && hit.chart;
    const a = (hit && hit.analysis) || yoga;
    const vk = vKey(a.varga);
    const tplName = a.name;
    const tpl = (global.getYogaByName && global.getYogaByName(tplName)) || a;
    let html = '';

    if (!chart) {
      return box(T('How it forms in the current chart', 'वर्तमान चार्ट में यह कैसे बनता है'), '<div style="color:#555;font-size:13px;">' + T('No chart evaluation is stored for this yoga yet. Re-render the chart, then reopen this yoga.', 'इस योग का अभी कोई चार्ट-मूल्यांकन संग्रहीत नहीं है। चार्ट दोबारा बनाकर यह योग फिर खोलें।') + '</div>');
    }
    chart.__label = chart.__label || vk;

    const formed = !!a.detected;
    const vcolor = formed ? '#2e7d32' : '#757575';
    const verdict = `<div style="display:inline-block;padding:3px 10px;border-radius:12px;background:${vcolor}22;color:${vcolor};font-weight:700;font-size:12px;">
        ${formed ? T('✔ FORMED', '✔ बना हुआ') : T('✖ NOT FORMED', '✖ नहीं बना')} ${T('in', 'में')} ${esc(vk)} (${T('Lagna', 'लग्न')} ${esc(signName(ascSign(chart)))})</div>`;

    const reason = formed
      ? (a.rationale ? `<div style="margin-top:8px;color:#333;font-style:italic;line-height:1.6;">"${esc(a.rationale)}"</div>`
                     : '<div style="margin-top:8px;color:#777;font-size:12px;">' + T('The evaluator returned true without a written reason — use the evidence table to confirm it by hand.', 'मूल्यांकन ने बिना कारण लिखे "हाँ" दिया — प्रमाण तालिका से हाथ से पुष्टि करें।') + '</div>')
      : '<div style="margin-top:8px;color:#777;font-size:12px;">' + T('The rule below was tested on this chart and the condition was not met (reference only). The house-lord map shows the actual positions the rule looks at.', 'नीचे का नियम इस चार्ट पर जाँचा गया और शर्त पूरी नहीं हुई (केवल संदर्भ)। भाव-स्वामी मानचित्र वे वास्तविक स्थितियाँ दिखाता है जिन्हें नियम देखता है।') + '</div>';

    const items = formed ? involvedPlanets(a.rationale, tpl.description) : involvedPlanets('', tpl.description);
    const hh = mentionedHouses(a.rationale);

    html += box(T('How it forms in the current chart', 'वर्तमान चार्ट में यह कैसे बनता है') + ' (' + esc(vk) + ')',
      verdict + reason +
      `<div style="margin-top:10px;font-weight:600;color:#008ba3;font-size:12px;">${formed ? T('Evidence — planets involved', 'प्रमाण — शामिल ग्रह') : T('Planets the rule refers to', 'नियम में उल्लिखित ग्रह')}</div>` + evidenceTable(chart, items) +
      `<div style="margin-top:8px;">${houseLordMap(chart, hh)}</div>`);

    html += box(T('Manual verification checklist', 'हाथ से जाँच की सूची'), checklist(chart, items, tpl), 'rgba(76,175,80,0.05)');

    if (a.supportingFactors && (a.supportingFactors.length || Object.keys(a.supportingFactors).length) && formed) {
      const sf = a.supportingFactors, lines = [];
      if (Array.isArray(sf)) sf.forEach(x => lines.push(esc(typeof x === 'string' ? x : JSON.stringify(x))));
      else Object.keys(sf).forEach(k => { const v = sf[k]; if (Array.isArray(v) && v.length) lines.push('<b>' + esc(k) + ':</b> ' + v.map(x => esc(typeof x === 'string' ? x : JSON.stringify(x))).join('; ')); });
      if (lines.length) html += box(T('Supporting factors found', 'सहायक कारक मिले'), '<div style="font-size:12px;color:#444;line-height:1.7;">' + lines.join('<br>') + '</div>', 'rgba(255,193,7,0.06)');
    }

    html += '<div style="margin:6px 0;">' + acrossVargas(tpl) + '</div>';

    const ref = tpl.referenceShloka;
    html += box(T('Cross-reference (shloka / source)', 'संदर्भ मिलान (श्लोक / स्रोत)'),
      `<div style="font-size:12px;color:#444;line-height:1.7;">
        <b>${T('Rule as stored', 'संग्रहीत नियम')}:</b> ${esc(tpl.description || '—')}<br>
        ${tpl.methodOfCalculation ? '<b>' + T('Method', 'विधि') + ':</b> ' + esc(tpl.methodOfCalculation) + '<br>' : ''}
        <b>${T('Source note', 'स्रोत-टिप्पणी')}:</b> ${ref ? esc(ref) : '<span style="color:#b71c1c;">' + T('No source/verse is recorded for this yoga in the data. Add <code>referenceShloka</code> (text + chapter/verse) to its entry in yogas_data.js before treating it as verified.', 'इस योग के लिए डेटा में कोई स्रोत/श्लोक दर्ज नहीं है। सत्यापित मानने से पहले yogas_data.js में इसकी प्रविष्टि में <code>referenceShloka</code> (पाठ + अध्याय/श्लोक) जोड़ें।') + '</span>'}
       </div>`, 'rgba(156,39,176,0.05)');
    return html;
  }

  global.YOGA_TRACE = { register, install, lookup, render, buildVargaChart, acrossVargas };
})(typeof window !== 'undefined' ? window : globalThis);