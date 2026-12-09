/**
 * Busy / processing indicator.
 *   Busy.run('Calculating dashas…', () => heavyWork())   // sync or async fn; returns a Promise
 *   Busy.show('text') / Busy.hide()                       // manual control (nesting-safe)
 * The overlay fades in only after ~150 ms (CSS animation-delay), so quick jobs never flash it.
 * Opacity/transform animations run on the compositor, so the spinner keeps moving even while the
 * main thread is busy computing. Two animation frames are waited before the work starts so the
 * overlay is actually painted first.
 */
(function () {
  'use strict';
  var depth = 0, el = null, txt = null;

  function css() {
    if (document.getElementById('busyCss')) return;
    var s = document.createElement('style'); s.id = 'busyCss';
    s.textContent =
      '#busyOverlay{position:fixed;inset:0;z-index:100000;display:none;align-items:center;justify-content:center;' +
      'background:rgba(2,2,12,.55);backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);cursor:progress;}' +
      '#busyOverlay.on{display:flex;animation:busyFade .2s ease-out .15s both;}' +
      '#busyOverlay .busy-box{display:flex;flex-direction:column;align-items:center;gap:12px;padding:20px 28px;' +
      'background:var(--panel,#0A0A1A);border:1px solid var(--border2,#1E1E4A);border-radius:10px;' +
      'box-shadow:0 0 24px rgba(58,240,255,.18);color:var(--text,#D0D0EE);font-size:13px;max-width:80vw;text-align:center;}' +
      '#busyOverlay .busy-ring{width:44px;height:44px;border-radius:50%;border:4px solid rgba(155,111,255,.25);' +
      'border-top-color:var(--cyan,#3AF0FF);border-right-color:var(--gold,#C8A84B);animation:busySpin .9s linear infinite;}' +
      '#busyOverlay .busy-bar{width:160px;height:3px;border-radius:2px;overflow:hidden;background:rgba(255,255,255,.08);}' +
      '#busyOverlay .busy-bar i{display:block;width:40%;height:100%;background:linear-gradient(90deg,transparent,var(--cyan,#3AF0FF),transparent);' +
      'animation:busySlide 1.1s ease-in-out infinite;}' +
      '@keyframes busySpin{to{transform:rotate(360deg)}}' +
      '@keyframes busySlide{0%{transform:translateX(-100%)}100%{transform:translateX(350%)}}' +
      '@keyframes busyFade{from{opacity:0}to{opacity:1}}' +
      '@media (prefers-reduced-motion:reduce){#busyOverlay .busy-ring{animation-duration:2.4s}}';
    document.head.appendChild(s);
  }
  function ensure() {
    if (el) return el;
    css();
    el = document.createElement('div'); el.id = 'busyOverlay';
    el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
    el.innerHTML = '<div class="busy-box"><div class="busy-ring"></div><div class="busy-text">Processing…</div><div class="busy-bar"><i></i></div></div>';
    document.body.appendChild(el);
    txt = el.querySelector('.busy-text');
    return el;
  }
  function show(label) {
    var o = ensure(); depth++;
    txt.textContent = label || 'Processing…';
    if (!o.classList.contains('on')) o.classList.add('on');
  }
  function hide() {
    depth = Math.max(0, depth - 1);
    if (depth === 0 && el) el.classList.remove('on');
  }
  function frames(cb) { requestAnimationFrame(function () { requestAnimationFrame(cb); }); }

  function run(label, fn) {
    if (!document.body) { try { return Promise.resolve(fn()); } catch (e) { return Promise.reject(e); } }
    show(label);
    return new Promise(function (resolve, reject) {
      frames(function () {
        var out;
        try { out = fn(); } catch (e) { hide(); console.error(e); reject(e); return; }
        Promise.resolve(out).then(function (v) { hide(); resolve(v); }, function (e) { hide(); reject(e); });
      });
    });
  }
  window.Busy = { run: run, show: show, hide: hide };
})();
