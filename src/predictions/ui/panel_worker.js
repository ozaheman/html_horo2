self.window = self;

self.onmessage = function(e) {
  const { action, payload } = e.data;
  
  try {
    if (action === 'hit_astrology') {
      if (!self.HitAstrologyEngine) {
        importScripts('../analysis/hit_astrology.js');
      }
      const html = self.HitAstrologyEngine.generateReport(
         payload.natalPlanets, 
         payload.ascendant, 
         payload.transitPlanets, 
         payload.currentDate,
         payload.options || {}
      );
      self.postMessage({ action: 'hit_astrology_done', html: html });
    } else if (action === 'yogas_analysis') {
      if (!self.getAllYogas) {
        importScripts('../../core/constant.js', '../../core/jyotish_shared_engine.js', '../../data/yogas_data.js', '../../features/yogas/yoga_engine.js', '../../features/yogas/yoga_implementations.js', '../../features/yogas/jh_reference_yogas.js', '../../core/jyotish_rule_registry.js');
      }
      
      const appliedYogas = self.getAllYogas(payload.vargas);
      
      const d1 = payload.vargas && (payload.vargas.d1 || payload.vargas.D1);
      const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
      const evaluateRows = (items, chart, family) => (items || []).map(item => {
        let r;
        try {
          r = self.JYOTISH_RULE_REGISTRY?.evaluate(item.name, chart || {}, family) ||
            (typeof item.evaluate === 'function' ? item.evaluate(chart || {}) :
              {status:'not_evaluated',result:false,rationale:'Evaluator unavailable.'});
        } catch (err) { r = {status:'not_evaluated',result:false,rationale:err.message}; }
        const status = r && r.status === 'not_evaluated' ? 'Not evaluated' : (r && r.result ? 'Present' : 'Not present');
        const meta = self.JYOTISH_RULE_REGISTRY?.get(item.name, family) || {};
        return {name:item.name,group:item.group||'',method:item.method||meta.formula||'',effects:item.effects||'',status,rationale:r?.rationale||'',source:r?.source||meta.source||'Not recorded',coverage:r?.coverageStatus||meta.implementationStatus||'unavailable',coverageNote:r?.coverageNote||meta.coverageNote||'',dependencies:(meta.dependencies||[]).join(', ')};
      });
      const yogaRows = evaluateRows(self.JH_REFERENCE_YOGA_INVENTORY, d1, 'yoga_variant');
      const doshaRows = evaluateRows(self.JH_REFERENCE_DOSHAS, d1, 'dosha');
      const yogaPresent = yogaRows.filter(x=>x.status==='Present').length;
      const rajaPresent = new Set((self.YOGAS_DATA||[]).filter(y=>/raj(?:a)? yoga/i.test(y.name||'') && (y.varga||1)===1 && typeof y.evaluate==='function').filter(y=>{try{const r=self.JYOTISH_RULE_REGISTRY?.evaluate(y.name,d1||{},'yoga')||y.evaluate(d1||{});return r===true||(r&&r.result===true);}catch(_){return false;}}).map(y=>y.name)).size;
      const totalPresent = yogaPresent + rajaPresent;
      const doshaPresent = doshaRows.filter(x=>x.status==='Present').length;
      const rowHtml = rows => rows.map(x=>`<tr><td style="padding:6px;border-bottom:1px solid var(--border);font-weight:600;">${esc(x.name)}</td><td style="padding:6px;border-bottom:1px solid var(--border);white-space:nowrap;color:${x.status==='Present'?'var(--rose)':x.status==='Not present'?'var(--green)':'var(--muted)'};">${esc(x.status)}</td><td style="padding:6px;border-bottom:1px solid var(--border);">${esc(x.method||x.rationale)}</td><td style="padding:6px;border-bottom:1px solid var(--border);">${esc(x.effects)}</td><td style="padding:6px;border-bottom:1px solid var(--border);">${esc(x.rationale)}</td><td style="padding:6px;border-bottom:1px solid var(--border);">${esc(x.source)}<br><small>${esc(x.coverage)}${x.coverageNote?' · '+esc(x.coverageNote):''}</small></td></tr>`).join('');
      let html = `<div style="display:grid;gap:12px;">
        <section style="border:1px solid var(--border);border-radius:6px;padding:10px;background:rgba(20,20,40,.35);">
          <div style="font-weight:700;color:var(--gold);margin-bottom:8px;">JH-style Yoga & Dosha Summary · D1 Rasi</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:7px;">
            <div style="padding:8px;border:1px solid var(--border);border-radius:4px;"><b style="font-size:20px;">${totalPresent}</b><div style="font-size:10px;color:var(--muted);">TOTAL YOGAS</div></div>
            <div style="padding:8px;border:1px solid var(--border);border-radius:4px;"><b style="font-size:20px;">${rajaPresent}</b><div style="font-size:10px;color:var(--muted);">RAJA YOGAS</div></div>
            <div style="padding:8px;border:1px solid var(--border);border-radius:4px;"><b style="font-size:20px;">${yogaPresent}</b><div style="font-size:10px;color:var(--muted);">GENERAL YOGAS</div></div>
            <div style="padding:8px;border:1px solid var(--border);border-radius:4px;"><b style="font-size:20px;">${doshaPresent}</b><div style="font-size:10px;color:var(--muted);">DOSHAS PRESENT</div></div>
          </div>
          <div style="font-size:10px;color:var(--muted);margin-top:7px;">Counts include only Present results. Not evaluated rules are not treated as absent. Adverse combinations are traditional reference flags, not diagnoses or certain predictions.</div>
        </section>
        <details open style="border:1px solid var(--border);border-radius:6px;padding:8px;"><summary style="cursor:pointer;color:var(--gold);font-weight:700;">General Yogas (${yogaRows.filter(x=>x.group==='General').length})</summary><div style="overflow:auto;margin-top:8px;"><table style="border-collapse:collapse;width:100%;font-size:10px;"><thead><tr><th align="left">Yoga</th><th align="left">Status</th><th align="left">Condition</th><th align="left">Effects</th><th align="left">Chart finding</th><th align="left">Source / coverage</th></tr></thead><tbody>${rowHtml(yogaRows.filter(x=>x.group==='General'))}</tbody></table></div></details>
        <details style="border:1px solid var(--border);border-radius:6px;padding:8px;"><summary style="cursor:pointer;color:var(--rose);font-weight:700;">Further Classical Combinations (${yogaRows.filter(x=>x.group==='Further classical').length})</summary><div style="overflow:auto;margin-top:8px;"><table style="border-collapse:collapse;width:100%;font-size:10px;"><thead><tr><th align="left">Combination</th><th align="left">Status</th><th align="left">Condition</th><th align="left">Effects</th><th align="left">Chart finding</th><th align="left">Source / coverage</th></tr></thead><tbody>${rowHtml(yogaRows.filter(x=>x.group==='Further classical'))}</tbody></table></div></details>
        <details style="border:1px solid var(--border);border-radius:6px;padding:8px;"><summary style="cursor:pointer;color:var(--gold);font-weight:700;">Dosha Analysis (${doshaRows.length} checks · ${doshaPresent} present)</summary><div style="overflow:auto;margin-top:8px;"><table style="border-collapse:collapse;width:100%;font-size:10px;"><thead><tr><th align="left">Dosha</th><th align="left">Status</th><th align="left">Chart finding</th><th align="left">Method</th><th align="left">Source / coverage</th></tr></thead><tbody>${doshaRows.map(x=>`<tr><td style="padding:6px;border-bottom:1px solid var(--border);font-weight:600;">${esc(x.name)}</td><td style="padding:6px;border-bottom:1px solid var(--border);">${esc(x.status)}</td><td style="padding:6px;border-bottom:1px solid var(--border);">${esc(x.rationale)}</td><td style="padding:6px;border-bottom:1px solid var(--border);">${esc(x.method)}</td><td style="padding:6px;border-bottom:1px solid var(--border);">${esc(x.source)}<br><small>${esc(x.coverage)}${x.coverageNote?' · '+esc(x.coverageNote):''}</small></td></tr>`).join('')}</tbody></table></div></details>
        <div style="font-weight:700;color:var(--gold);">Other detected chart yogas</div>`;
      appliedYogas.forEach(y => {
        let qColor = 'var(--muted)';
        if(y.quality === 'Positive') qColor = 'var(--green)';
        else if(y.quality === 'Negative') qColor = 'var(--rose)';
        else if(y.quality === 'Mixed') qColor = 'var(--gold)';

        let triggeringPlanetsHtml = '';
        if (y.triggeringPlanets && y.triggeringPlanets.length > 0) {
            triggeringPlanetsHtml = `<div style="margin: 8px 0; padding-top: 6px; border-top: 1px dashed rgba(255,255,255,0.1); display:flex; flex-wrap:wrap; gap:4px; align-items:center;">
              <span style="font-size:9px; color:var(--muted); text-transform:uppercase; letter-spacing:1px; margin-right:4px;">Triggering Positions:</span>
              ${y.triggeringPlanets.map(tp => `<span style="font-size:9.5px; background:rgba(0,188,212,0.15); color:var(--cyan); border:1px solid rgba(0,188,212,0.3); padding:2px 6px; border-radius:4px; font-family:'Courier New',monospace;">${tp}</span>`).join('')}
            </div>`;
        }

        html += `
        <div style="background:rgba(20,20,40,0.5);border:1px solid var(--border);border-left:3px solid ${qColor};border-radius:4px;padding:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <h3 style="color:var(--gold);font-size:12px;margin:0;">${y.name}</h3>
            <span style="font-size:9px;padding:2px 6px;border-radius:2px;background:${qColor}22;color:${qColor};">${y.activeChart} | ${y.quality}</span>
          </div>
          <div style="font-size:10px;color:var(--cyan);margin-bottom:6px;font-style:italic;">"${y.description}"</div>
          ${y.rationale ? `<div style="background:rgba(0,188,212,0.1);padding:6px;border-radius:3px;margin:8px 0;font-size:10.5px;color:var(--cyan);border-left:2px solid var(--cyan);"><strong>Why:</strong> ${y.rationale}</div>` : ''}
          ${triggeringPlanetsHtml}
          <div style="font-size:10.5px;color:var(--text);line-height:1.4;margin-top:6px;">${y.result}</div>
        </div>`;
      });
      html += '</div>';
      self.postMessage({ action: 'yogas_analysis_done', html: html });
    }
  } catch(err) {
    self.postMessage({ action: action + '_error', error: err.message, stack: err.stack });
  }
};
