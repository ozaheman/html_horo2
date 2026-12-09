/**
 * Celebrity search — searches every group in window.CELEBRITY_DATABASE
 * (celebrities_data.js + celebrities_extra.js) by name / place / year.
 *   Birth Details panel : #celebSearch  + #celebSearchResults  -> window.loadCelebObject(c, group)
 *   Chart Matching panel: #partnerSearch + #partnerSearchResults -> window.applyPartnerCeleb(c)
 */
(function () {
  'use strict';
  var INDEX = null, INDEX_SIZE = -1;

  function norm(s) {
    return String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      .replace(/[^a-z0-9\u0900-\u097f ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }
  function groupLabel(g) { return g === 'unsorted' ? 'unsorted' : g; }

  function buildIndex() {
    var db = window.CELEBRITY_DATABASE || {}, total = 0, g;
    for (g in db) total += db[g].length;
    if (INDEX && total === INDEX_SIZE) return INDEX;      // rebuild only if the data changed
    INDEX = []; INDEX_SIZE = total;
    for (g in db) {
      for (var i = 0; i < db[g].length; i++) {
        var c = db[g][i];
        INDEX.push({ c: c, g: g, i: i, n: norm(c.name), k: norm(c.name + ' ' + (c.city || '') + ' ' + (c.date || '')) });
      }
    }
    return INDEX;
  }

  // Every word typed must appear; names starting with the query rank first, then shorter names.
  function search(q, limit) {
    var terms = norm(q).split(' ').filter(Boolean);
    if (!terms.length) return { hits: [], total: 0 };
    var idx = buildIndex(), hits = [], t, ok, score;
    for (var j = 0; j < idx.length; j++) {
      var e = idx[j]; ok = true;
      for (t = 0; t < terms.length; t++) if (e.k.indexOf(terms[t]) < 0) { ok = false; break; }
      if (!ok) continue;
      score = e.n === terms.join(' ') ? 0 : e.n.indexOf(terms[0]) === 0 ? 1 : (' ' + e.n).indexOf(' ' + terms[0]) >= 0 ? 2 : 3;
      hits.push({ e: e, s: score });
    }
    hits.sort(function (a, b) { return a.s - b.s || a.e.n.length - b.e.n.length; });
    return { hits: hits.slice(0, limit || 40).map(function (h) { return h.e; }), total: hits.length };
  }

  function render(box, q, onPick) {
    if (!box) return;
    q = (q || '').trim();
    if (q.length < 2) { box.style.display = 'none'; box.innerHTML = ''; return; }
    var r = search(q, 40);
    var html = '';
    if (!r.hits.length) {
      html = '<div style="padding:8px;color:var(--muted);font-size:12px;">No celebrity found for “' + esc(q) + '”.</div>';
    } else {
      html = '<div style="padding:4px 8px;color:var(--muted);font-size:11px;position:sticky;top:0;background:var(--bg2);">' +
        r.total + ' match' + (r.total === 1 ? '' : 'es') + (r.total > r.hits.length ? ' — showing first ' + r.hits.length + ', type more to narrow' : '') + '</div>';
      r.hits.forEach(function (h, n) {
        var c = h.c, flags = (c.approx ? ' <span title="Birth time is approximate/default" style="color:#e0a040;">⏱~</span>' : '') +
          (c.locApprox ? ' <span title="Birthplace approximated to nearest big city" style="color:#e0a040;">📍~</span>' : '') +
          (c.lat == null ? ' <span title="No coordinates — use Locate" style="color:#e06060;">📍?</span>' : '');
        html += '<div class="celeb-hit" data-n="' + n + '" style="padding:6px 8px;cursor:pointer;border-top:1px solid var(--border);font-size:12px;">' +
          '<b>' + esc(c.name) + '</b>' + flags +
          ' <span style="color:var(--muted);">· ' + esc(c.date) + ' ' + esc(c.time || '') + ' · ' + esc(c.city || '') + ' · ' + esc(groupLabel(h.g)) + '</span></div>';
      });
    }
    box.innerHTML = html;
    box.style.display = 'block';
    box._hits = r.hits;
    Array.prototype.forEach.call(box.querySelectorAll('.celeb-hit'), function (el) {
      el.addEventListener('mouseenter', function () { el.style.background = 'rgba(200,168,75,0.12)'; });
      el.addEventListener('mouseleave', function () { el.style.background = ''; });
      el.addEventListener('click', function () {
        var h = box._hits[+el.getAttribute('data-n')];
        if (h) { onPick(h.c, h.g); box.style.display = 'none'; }
      });
    });
  }

  function bind(inputId, boxId, onPick) {
    var inp = document.getElementById(inputId), box = document.getElementById(boxId);
    if (!inp || !box) return;
    var timer = null;
    inp.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () { render(box, inp.value, onPick); }, 120);
    });
    inp.addEventListener('focus', function () { if (inp.value.trim().length >= 2) render(box, inp.value, onPick); });
    inp.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') { box.style.display = 'none'; }
      if (ev.key === 'Enter') {                       // Enter = pick the top result
        ev.preventDefault();
        render(box, inp.value, onPick);
        var first = box.querySelector('.celeb-hit'); if (first) first.click();
      }
    });
    document.addEventListener('click', function (ev) {
      if (ev.target !== inp && !box.contains(ev.target)) box.style.display = 'none';
    });
  }

  function init() {
    bind('celebSearch', 'celebSearchResults', function (c, g) {
      if (typeof window.loadCelebObject === 'function') window.loadCelebObject(c, g);
    });
    bind('partnerSearch', 'partnerSearchResults', function (c) {
      if (typeof window.applyPartnerCeleb === 'function') window.applyPartnerCeleb(c);
      var inp = document.getElementById('partnerSearch'); if (inp) inp.value = c.name;
    });
  }

  window.CelebritySearch = { search: search, rebuild: function () { INDEX = null; return buildIndex(); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
