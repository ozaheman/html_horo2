/**
 * Prediction Dashboard UI
 * Render and manage predictions interface
 */

window.PREDICTIONS_UI = window.PREDICTIONS_UI || {
  currentStartDate: null,
  currentEndDate: null,
  initialized: false
};

window.savePredictionOverride = function (key, newText) {
  if (key && newText !== undefined) {
    localStorage.setItem('pred_override_' + key, newText.trim());
    console.log('Saved override for:', key);
  }
};

window.makeEditable = function (key, defaultContent) {
  const customKey = 'pred_override_' + key;
  const savedContent = localStorage.getItem(customKey);
  const contentToRender = savedContent ? savedContent : defaultContent;
  return `<div contenteditable="plaintext-only" spellcheck="false" title="Click to edit this template" class="editable-prediction" data-pred-key="${key}" style="outline:none; border:1px solid transparent; border-radius:3px; transition:all 0.2s; padding:2px;" onfocus="this.style.border='1px dashed var(--cyan)'; this.style.background='rgba(255,255,255,0.05)';" onblur="this.style.border='1px solid transparent'; this.style.background='transparent'; window.savePredictionOverride('${key}', this.innerText);">${contentToRender}</div>`;
};

/**
 * Initialize predictions UI panel
 */
function initPredictionsUI() {
  if (PREDICTIONS_UI.initialized) return;

  const btnPredictions = document.getElementById('btnPredictions');
  const closePredictions = document.getElementById('closePredictions');
  const btnUpdatePredictions = document.getElementById('btnUpdatePredictions');
  const predictionsPanel = document.getElementById('predictionsPanel');

  if (!btnPredictions || !closePredictions || !btnUpdatePredictions || !predictionsPanel) {
    console.warn('⚠️ Prediction UI elements not found');
    return;
  }

  // Set default date range (today to 90 days from now)
  const today = new Date();
  const endDate = new Date(today);
  endDate.setDate(endDate.getDate() + 90);

  const todayIso = formatDateISO(today);
  const endDateIso = formatDateISO(endDate);

  document.getElementById('pred-start').value = todayIso;
  document.getElementById('pred-end').value = endDateIso;

  PREDICTIONS_UI.currentStartDate = today;
  PREDICTIONS_UI.currentEndDate = endDate;

  // Event listeners
  btnPredictions.addEventListener('click', () => {
    predictionsPanel.classList.add('open');
    updatePredictionsDisplay();
  });

  closePredictions.addEventListener('click', () => {
    predictionsPanel.classList.remove('open');
    PREDICTIONS_UI.requestId = (PREDICTIONS_UI.requestId || 0) + 1;
    clearProgress();
  });

  btnUpdatePredictions.addEventListener('click', () => {
    const startStr = document.getElementById('pred-start').value;
    const endStr = document.getElementById('pred-end').value;

    if (!startStr || !endStr) {
      alert('Please select both start and end dates');
      return;
    }

    PREDICTIONS_UI.currentStartDate = new Date(startStr + 'T00:00:00');
    PREDICTIONS_UI.currentEndDate = new Date(endStr + 'T23:59:59');

    updatePredictionsDisplay();
  });

  const predictionMode = document.getElementById('predictionModeSel');
  predictionMode?.addEventListener('change', () => {
    PREDICTIONS_UI.requestId = (PREDICTIONS_UI.requestId || 0) + 1;
    clearProgress();
    predictionsPanel.classList.toggle('sbc-expanded',predictionMode.value==='sbc');
    predictionsPanel.classList.toggle('lifeareas-expanded', ['report_center','kp','ai','gochar','kp_dates','annual_report','step2step','lifeareas','kundli_report','career_profile','wealth_profile','relationship_profile','education_profile','strength_profile','yoga_timeline','lifetime_graph','expanded_yogas','integrated_events','boundary_timeline'].includes(predictionMode.value));
    const c = document.getElementById('predictionsContent');
    if (c) c.innerHTML = '<div class="pred-empty-state">Calculating selected analysis…</div>';
    updatePredictionsDisplay();
  });
  document.getElementById('btnBizCareerProfile')?.addEventListener('click', () => {
    if(!predictionMode)return;
    document.getElementById('closeBiz')?.click();
    predictionMode.value='career_profile';
    predictionMode.dispatchEvent(new Event('change'));
    predictionsPanel.classList.add('open');
    btnUpdatePredictions.click();
  });
  document.getElementById('btnBizWealthProfile')?.addEventListener('click', () => {
    if(!predictionMode)return;
    document.getElementById('closeBiz')?.click();
    predictionMode.value='wealth_profile';
    predictionMode.dispatchEvent(new Event('change'));
    predictionsPanel.classList.add('open');
    btnUpdatePredictions.click();
  });
  PREDICTIONS_UI.initialized = true;

  // Sahams Transit Toggle
  const chkShowSahamsTransit = document.getElementById('chkShowSahamsTransit');
  if (chkShowSahamsTransit) {
    chkShowSahamsTransit.addEventListener('change', (e) => {
      if (typeof window.setVarshaMode === 'function') window.setVarshaMode(e.target.checked);
      else { window.showVarshaphala = e.target.checked; if (window.renderSvgChart) window.renderSvgChart(); }
    });
  }

  // Language Toggle
  const hdr = predictionsPanel.querySelector('.conj-hdr');
  if (hdr && !document.getElementById('langToggle')) {
    const btnBox = document.createElement('div');
    btnBox.style.display = 'flex';
    btnBox.style.alignItems = 'center';

    const btn = document.createElement('button');
    btn.id = 'langToggle';
    btn.innerHTML = 'A / अ';
    btn.title = 'Toggle Language (English/Hindi)';
    btn.style.cssText = 'background:rgba(255,255,255,0.05); border:1px solid var(--border3); color:var(--text); padding:3px 8px; border-radius:3px; cursor:pointer; font-size:10px; margin-right:15px; margin-left: auto;';
    btn.onclick = () => {
      if (window.I18N) {
        window.I18N.current = window.I18N.current === 'en' ? 'hi' : 'en';
        updatePredictionsDisplay();
        window.dispatchEvent(new Event('i18nchange'));   // lets Business / KP panels re-render in the new language
      }
    };
    btnBox.appendChild(btn);

    const closeBtn = hdr.querySelector('.close-btn');
    if (closeBtn) {
      hdr.insertBefore(btnBox, closeBtn);
    } else {
      hdr.appendChild(btnBox);
    }
  }

  const btnMarriageAnalysis = document.getElementById('btnMarriageAnalysis');
  const closeMarriage = document.getElementById('closeMarriage');
  const marriagePanel = document.getElementById('marriagePanel');

  if (btnMarriageAnalysis && marriagePanel) {
    btnMarriageAnalysis.addEventListener('click', () => {
      if (typeof runMarriageAnalysis === 'function') {
        runMarriageAnalysis();
      } else {
        marriagePanel.classList.add('open');
        console.error("runMarriageAnalysis not found in marriage.js");
      }
    });
  }
  if (closeMarriage && marriagePanel) {
    closeMarriage.addEventListener('click', () => {
      marriagePanel.classList.remove('open');
    });
  }

  console.log('✅ Predictions UI initialized');
}
document.addEventListener('DOMContentLoaded', function () {
    // ── Jaimini panel open / close ─────────────────────────────────
    const jeminiBtn    = document.getElementById('btnJemini');
    const jaiminiPanel = document.getElementById('jaiminiPanel');
    const closeJaimini = document.getElementById('closeJaimini');
    const btnGenerate  = document.getElementById('btnGenerateJaimini');

    if (jeminiBtn && jaiminiPanel) {
        jeminiBtn.addEventListener('click', () => {
            jaiminiPanel.style.transform = 'translateX(0)';
        });
    }

    if (closeJaimini && jaiminiPanel) {
        closeJaimini.addEventListener('click', () => {
            jaiminiPanel.style.transform = 'translateX(100%)';
        });
    }

    if (btnGenerate) {
        btnGenerate.addEventListener('click', runJaiminiAnalysis);
    }

    function runJaiminiAnalysis() {
        const contentDiv = document.getElementById('jaiminiContent');
        if (!contentDiv) return;

        if (!window.JEMINI_PREDICTION) {
            contentDiv.innerHTML = `<div style="padding:20px;color:var(--rose);font-family:'Courier New',monospace;font-size:11px;">
                ⚠ JEMINI_PREDICTION module not loaded.<br>
                Ensure jemini_prediction.js is included in index.html.
            </div>`;
            return;
        }

        // Gather planet data from available globals
        const planets = window.BIRTH_PLANETS || window.CURRENT_PLANETARY_POSITIONS || null;
        const ascObj  = window.BIRTH_ASC || window.CURRENT_ASCENDANT || null;

        if (!planets || Object.keys(planets).length === 0) {
            contentDiv.innerHTML = `<div style="padding:20px;color:var(--rose);font-family:'Courier New',monospace;font-size:11px;">
                ⚠ No birth chart data found.<br>
                Please enter birth details and click <strong>Calculate &amp; Close</strong> first.
            </div>`;
            return;
        }

        // Normalise planets: ensure each planet has a numeric .longitude
        const normalisedPlanets = {};
        Object.entries(planets).forEach(([name, data]) => {
            if (!data) return;
            normalisedPlanets[name] = {
                longitude: data.sid !== undefined ? data.sid : (data.longitude || 0),
                sign:      data.sign || '',
                degree:    data.degree !== undefined ? data.degree
                           : ((data.sid !== undefined ? data.sid : (data.longitude || 0)) % 30)
            };
        });

        // Lagna sign
        let lagnaSign = 'Aries';
        if (ascObj) {
            if (ascObj.sign) {
                lagnaSign = ascObj.sign;
            } else if (typeof ascObj.signIndex === 'number') {
                const signs = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo',
                               'Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
                lagnaSign = signs[ascObj.signIndex] || 'Aries';
            } else if (typeof ascObj.sid === 'number') {
                const signs = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo',
                               'Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
                lagnaSign = signs[Math.floor(ascObj.sid / 30) % 12] || 'Aries';
            }
        }

        const birthDate = (window.BIRTH && window.BIRTH.date) ? window.BIRTH.date : new Date();

        try {
            contentDiv.innerHTML = `<div style="padding:20px;text-align:center;color:var(--cyan);
                font-family:'Courier New',monospace;font-size:11px;">⟳ Computing Jaimini analysis…</div>`;

            const analysis = window.JEMINI_PREDICTION.generateJaiminiAnalysis(normalisedPlanets, lagnaSign, birthDate);
            contentDiv.innerHTML = window.JEMINI_PREDICTION.generateJaiminiHTML(analysis);
        } catch (err) {
            console.error('Jaimini analysis failed:', err);
            contentDiv.innerHTML = `<div style="padding:20px;color:var(--rose);font-family:'Courier New',monospace;font-size:11px;">
                ⚠ Error running Jaimini analysis:<br>${err.message}
            </div>`;
        }
    }
});


/**
 * Show progress in the UI
 */
async function showProgress(message) {
  const progress = document.getElementById('pred-progress');
  if (progress) {
    progress.style.display = 'block';
    progress.textContent = '> ' + message;
  }
  // Yield one paint rather than imposing 50ms on every progress stage.
  await new Promise(resolve => {
    if (document.visibilityState === 'visible' && typeof requestAnimationFrame === 'function') requestAnimationFrame(() => setTimeout(resolve, 0));
    else setTimeout(resolve, 0);
  });
}

/**
 * Clear progress UI
 */
function clearProgress() {
  const progress = document.getElementById('pred-progress');
  if (progress) {
    progress.style.display = 'none';
    progress.textContent = '';
  }
}

/**
 * KP15 — progressive disclosure of KP tools. One report is built (all existing
 * modules and onclick hooks are kept intact) but only one workflow stage is
 * shown at a time. Avoid duplicating source results or removing cross-links.
 */
function renderKpWorkflow(rawHtml) {
  const pieces = String(rawHtml).split(/<!--kp:block:([a-z0-9]+)-->/g);
  const byKey = Object.create(null);
  for (let i = 1; i < pieces.length; i += 2) {
    byKey[pieces[i]] = pieces[i + 1] || '';
  }
  const fallback = pieces[0]?.trim() || '';
  if (fallback) byKey.core = (byKey.core || '') + fallback;
  const labels = {
    core: 'KP foundation · cusps, significators and natal chart',
    p7: 'Running Mahadasha → Antardasha and career signatures',
    p13: 'Verified promise and Dasha result checks',
    kp15: 'KP · Significators, Dasha and event timing',
    p12: 'Wealth significators and money periods',
    kpwr: 'Wealth judging rules · Mahadasha first, star lord overrides planet',
    p6: 'Wealth sources and profession',
    p8: 'Event promise library',
    p9: 'Find Dasha timing for selected houses',
    p2: 'Dasha Pravesh, Muhurat and special KP rules',
    p3: 'Retrograde, conjunctions and horary',
    p4: 'Guide planet and extended techniques',
    p5: 'Full house-signification reference',
    p11: 'Krishnamurti 249-division book references',
    strength: 'Result strength · A/B/C/D levels, DBA and event checklist',
    nakref: 'Nakshatra reference · akshar, shakti, temperament',
    nakrules: 'Birth nakshatra · personality, Gandmool, Tara, karana, Pancha Pakshi',
    chalit: 'Bhava Chalit reading rules · Rashi vs Chalit house shifts'
  };
  const stages = [
    { key: 'overview', title: 'Overview', number: '01', desc: 'Start with the running Dasha, then inspect the underlying cusps and significators.', ids: ['p7','core'] },
    { key: 'wealth', title: 'Wealth & career', number: '02', desc: 'Check money-house promise first, then rank Mahadasha/Antardasha periods.', ids: ['p13','p12','kpwr','p6'] },
    { key: 'events', title: 'Events & timing', number: '03', desc: 'Check the event-specific cusp promise, then inspect MD/AD/PD activation and timing windows.', ids: ['kp15','p8','p9','strength'] },
    { key: 'advanced', title: 'Advanced rules', number: '04', desc: 'Optional supplementary techniques, separate from the primary event promise.', ids: ['p2','p3','p4'] },
    { key: 'library', title: 'References', number: '05', desc: 'Detailed rule tables and 249-division reference entries.', ids: ['p5','p11','nakref','nakrules','chalit'] }
  ];
  const has = (id) => !!byKey[id]?.trim();
  const nav = stages.map((stage, i) => `
    <button type="button" class="kp-workflow-tab${i === 0 ? ' active' : ''}" role="tab"
      aria-selected="${i === 0}" data-kp-tab="${stage.key}"
      onclick="window.kpSelectWorkflowTab('${stage.key}',this)">${stage.number} ${stage.title}</button>`).join('');
  const panes = stages.map((stage, i) => {
    const blocks = stage.ids.filter(has).map((id) => {
      const expanded = (stage.key === 'overview' && (id === 'p7' || id === 'harish')) ||
                       (stage.key === 'wealth' && id === 'p13') ||
                       (stage.key === 'events' && (id === 'kp15' || id === 'p9'));
      return `<details class="kp-workflow-block" data-kp-block="${id}"${expanded ? ' open' : ''}>
          <summary>${labels[id]}</summary><div class="kp-workflow-block-body">${byKey[id]}</div>
        </details>`;
    }).join('');
    return `<section class="kp-workflow-pane${i === 0 ? ' active' : ''}" data-kp-pane="${stage.key}"
      role="tabpanel" ${i === 0 ? '' : 'hidden'}>
      <p class="kp-workflow-desc">${stage.desc}</p>
      ${blocks || '<p class="kp-workflow-desc">No module results are available for this step.</p>'}
      </section>`;
  }).join('');
  return `<div class="kp-workflow-hub" id="kpWorkflowHub">
    <div class="kp-workflow-intro"><strong>KP analysis</strong> <span>Promise → Dasha → Timing</span></div>
    <div class="kp-workflow-tabs" role="tablist" aria-label="KP analysis steps">${nav}</div>
    ${panes}</div>`;
}

window.kpRedrawVisibleCharts = function () {
  const cfgs = window.PREDICTIONS_UI?.kpChartConfigs || [];
  if (typeof drawDChart !== 'function') return;
  cfgs.forEach(cfg => {
    const canvas = document.getElementById(cfg.canvasId);
    // Details and tabs are initially collapsed, so avoid measuring a zero-size canvas.
    if (!canvas || !canvas.getClientRects().length || !canvas.getBoundingClientRect().width) return;
    try { drawDChart(cfg.canvasId, {planets:cfg.planets, asc:cfg.asc}); }
    catch(err) { console.warn('Deferred KP chart failed:',cfg.canvasId,err); }
  });
};

window.kpSelectWorkflowTab = function (key, btn) {
  const hub = document.getElementById('kpWorkflowHub');
  if (!hub) return;
  hub.querySelectorAll('[data-kp-tab]').forEach(el => {
    const active = el.dataset.kpTab === key;
    el.classList.toggle('active', active);
    el.setAttribute('aria-selected', String(active));
    el.tabIndex = active ? 0 : -1;
  });
  hub.querySelectorAll('[data-kp-pane]').forEach(el => {
    const active = el.dataset.kpPane === key;
    el.classList.toggle('active', active);
    el.hidden = !active;
  });
  if (typeof window.requestAnimationFrame === 'function') window.requestAnimationFrame(window.kpRedrawVisibleCharts);
  if (btn) hub.scrollIntoView({ block: 'start', behavior: 'smooth' });
};

/**
 * Update predictions display with current date range
 */
// The report centre is loaded only when opening it; preserve initial app startup budget.
async function ensureA68ReportCentre() {
  if(window.AGENT86_TREE&&window.AGENT86_EVENT_SHEET&&window.AGENT86_AUDIT_DATA&&window.AGENT85_LEGAL&&window.AGENT85_DIAGNOSIS&&window.AGENT85_DIAGNOSIS_DATA&&window.AGENT84_PRIORITY&&window.AGENT84_NEW_PILOT&&window.AGENT84_RETROSPECTIVE&&window.AGENT83_SYNCED_EVIDENCE&&window.AGENT82_CASCADE_AUDIT&&window.AGENT82_EVENT_CASCADE&&window.AGENT81_TIMING_AUDIT&&window.AGENT81_TIMING_VALIDATION&&window.AGENT80_PROMISE_RESULT&&window.AGENT79_CHRONOLOGICAL&&window.AGENT76_TYPES&&window.AGENT75_KP&&window.AGENT75_KURMA&&window.AGENT74_UNIFIED&&window.AGENT73_ADVANCED&&window.AGENT69_BNN&&window.AGENT68_REPORT&&window.AGENT68_REPORT_UI)return;
  if(!PREDICTIONS_UI.a68Load)PREDICTIONS_UI.a68Load=(async()=>{
    for(const [key,src] of [['A69_BNN_CATALOG','./src/predictions/bnn/a69_bnn_catalog.js'],['AGENT69_BNN','./src/predictions/bnn/a69_bnn_report.js'],['AGENT73_ADVANCED','./src/predictions/analysis/a73_advanced_timing.js'],['AGENT74_UNIFIED','./src/predictions/analysis/a74_unified_timing.js'],['AGENT75_KP','./src/predictions/analysis/a75_source_rules.js'],['AGENT75_KURMA','./src/predictions/analysis/a75_kurma.js'],['AGENT76_TYPE_AUDIT','./src/predictions/analysis/a76_type_audit.js'],['AGENT76_TYPES','./src/predictions/analysis/a76_type_profiles.js'],['AGENT77_LAYER_AUDIT','./src/predictions/analysis/a77_layer_audit.js'],['AGENT77_REFINEMENT','./src/predictions/analysis/a77_refinement.js'],['AGENT78_DASHBOARD','./src/predictions/analysis/a78_dashboard.js'],['AGENT79_CHRONOLOGICAL','./src/predictions/analysis/a79_chronological.js'],['AGENT80_PROMISE_RESULT','./src/predictions/analysis/a80_promise_result.js'],['AGENT81_TIMING_AUDIT','./src/predictions/analysis/a81_timing_audit.js'],['AGENT81_TIMING_VALIDATION','./src/predictions/analysis/a81_timing_validation.js'],['AGENT82_CASCADE_AUDIT','./src/predictions/analysis/a82_cascade_audit.js'],['AGENT82_EVENT_CASCADE','./src/predictions/analysis/a82_event_cascade.js'],['AGENT83_SYNCED_EVIDENCE','./src/predictions/analysis/a83_synced_evidence.js'],['AGENT84_RETROSPECTIVE','./src/predictions/analysis/a84_retrospective.js'],['AGENT84_NEW_PILOT','./src/predictions/analysis/a84_new_pilot.js'],['AGENT85_LEGAL','./src/predictions/analysis/a85_legal_records.js'],['AGENT85_DIAGNOSIS_DATA','./src/predictions/analysis/a85_diagnosis_data.js'],['AGENT85_DIAGNOSIS','./src/predictions/analysis/a85_diagnosis.js'],['AGENT86_AUDIT_DATA','./src/predictions/analysis/a86_audit_data.js'],['AGENT86_EVENT_SHEET','./src/predictions/analysis/a86_event_sheet.js'],['AGENT86_TREE','./src/predictions/analysis/a86_tree_search.js'],['AGENT87_REVERSE','./src/predictions/analysis/a87_reverse_search.js'],['AGENT88_MATRIX','./src/predictions/analysis/a88_activity_matrix.js'],['AGENT89_SIGNIFICATORS','./src/predictions/analysis/a89_significators.js'],['AGENT90_RESULTANT','./src/predictions/analysis/a90_resultant.js'],['AGENT91_ORDERED','./src/predictions/analysis/a91_ordered_events.js'],['AGENT92_KP_SBC','./src/predictions/analysis/a92_kp_sbc.js'],['AGENT93_TIMING','./src/predictions/analysis/a93_timing_scan.js'],['AGENT94_AUDIT','./src/predictions/analysis/a94_audit_data.js'],['AGENT94_EVIDENCE','./src/predictions/analysis/a94_evidence.js'],['AGENT95_AUDIT','./src/predictions/analysis/a95_audit_data.js'],['AGENT95_REFINEMENT','./src/predictions/analysis/a95_refinement.js'],['AGENT95_PANEL','./src/predictions/ui/a95_comparison_ui.js'],['AGENT96_PROMISE','./src/predictions/analysis/a96_promise.js'],['AGENT96_AUDIT','./src/predictions/analysis/a96_audit_data.js'],['AGENT96_PANEL','./src/predictions/ui/a96_compiled_ui.js'],['AGENT97_UNIFIED','./src/predictions/analysis/a97_unified.js'],['AGENT97_PANEL','./src/predictions/ui/a97_unified_ui.js'],['AGENT98_EVENT','./src/predictions/analysis/a98_event_specific.js'],['AGENT98_CASES','./src/predictions/analysis/a98_case_data.js'],['AGENT98_PANEL','./src/predictions/ui/a98_event_ui.js'],['AGENT99_AV','./src/predictions/analysis/a99_ashtakavarga.js'],['AGENT99_AV_UI','./src/predictions/ui/a99_av_ui.js'],['AGENT100_AV','./src/predictions/analysis/a100_av_phaladesh.js'],['AGENT100_AUDIT','./src/predictions/analysis/a100_av_audit_data.js'],['AGENT131_AV','./src/predictions/analysis/a131_av_extended.js'],['AGENT131_AUDIT_DATA','./src/predictions/analysis/a131_av_audit_data.js'],['AGENT131_AV_UI','./src/predictions/ui/a131_av_extended_ui.js'],['AGENT100_PANEL','./src/predictions/ui/a100_av_phaladesh_ui.js'],['AGENT101_HELP','./src/predictions/analysis/a101_feature_guide.js'],['AGENT101_HELP_UI','./src/predictions/ui/a101_help_ui.js'],['AGENT101_CALENDAR','./src/predictions/analysis/a101_av_calendar.js'],['AGENT101_CALENDAR_UI','./src/predictions/ui/a101_av_calendar_ui.js'],['AGENT102_RANK','./src/predictions/analysis/a102_event_rank.js'],['AGENT102_VALIDATION','./src/predictions/analysis/a102_validation.js'],['AGENT102_PANEL','./src/predictions/ui/a102_event_rank_ui.js'],['AGENT103_CATALOG','./src/predictions/analysis/a103_catalog.js'],['AGENT106_PROGRESSIVE','./src/predictions/analysis/a106_progressive.js'],['AGENT107_REQUEST','./src/predictions/analysis/a107_request.js'],['AGENT107_REQUEST_UI','./src/predictions/ui/a107_request_ui.js'],['AGENT108_DIFFERENTIATION','./src/predictions/analysis/a108_differentiation.js'],['AGENT108_DIFFERENTIATION_UI','./src/predictions/ui/a108_differentiation_ui.js'],['AGENT108_PILOT','./src/predictions/analysis/a108_pilot.js'],['AGENT109_DIAGNOSTICS','./src/predictions/analysis/a109_diagnostics.js'],['AGENT109_DIAGNOSTICS_UI','./src/predictions/ui/a109_diagnostics_ui.js'],['AGENT109_PILOT','./src/predictions/analysis/a109_pilot.js'],['AGENT110_SCORE','./src/predictions/analysis/a110_score.js'],['AGENT110_SCORE_UI','./src/predictions/ui/a110_score_ui.js'],['AGENT110_PILOT','./src/predictions/analysis/a110_pilot.js'],['AGENT111_FUTURE_ARCHIVE','./src/predictions/analysis/a111_future_archive.js'],['AGENT111_CALIBRATION','./src/predictions/analysis/a111_calibration.js'],['AGENT111_CALIBRATION_UI','./src/predictions/ui/a111_calibration_ui.js'],['AGENT111_PILOT','./src/predictions/analysis/a111_pilot.js'],['AGENT112_MARRIAGE_PILOT','./src/predictions/analysis/a112_marriage_pilot.js'],['AGENT112_MARRIAGE_PILOT_UI','./src/predictions/ui/a112_marriage_pilot_ui.js'],['AGENT113_EVENT_PILOT','./src/predictions/analysis/a113_event_pilot.js'],['AGENT113_EVENT_PILOT_UI','./src/predictions/ui/a113_event_pilot_ui.js'],['AGENT114_CAREER_PILOT','./src/predictions/analysis/a114_career_pilot.js'],['AGENT114_CAREER_PILOT_UI','./src/predictions/ui/a114_career_pilot_ui.js'],['AGENT115_VARGA_PILOT','./src/predictions/analysis/a115_varga_pilot.js'],['AGENT115_VARGA_UI','./src/predictions/ui/a115_varga_pilot_ui.js'],['AGENT116_BNN_AV','./src/predictions/analysis/a116_bnn_av_pilot.js'],['AGENT116_BNN_AV_UI','./src/predictions/ui/a116_bnn_av_pilot_ui.js'],['AGENT117_TIMING','./src/predictions/analysis/a117_unified_timing.js'],['AGENT117_TIMING_UI','./src/predictions/ui/a117_unified_timing_ui.js'],['AGENT118_CALENDAR','./src/predictions/analysis/a118_calendar_timing.js'],['AGENT118_CALENDAR_UI','./src/predictions/ui/a118_calendar_timing_ui.js'],['AGENT119_AUDIT_DATA','./src/predictions/analysis/a119_audit_data.js'],['AGENT119_AUDIT_UI','./src/predictions/ui/a119_method_audit_ui.js'],['AGENT120_DISCRIMINATION','./src/predictions/analysis/a120_rule_discrimination.js'],['AGENT120_AUDIT_DATA','./src/predictions/analysis/a120_audit_data.js'],['AGENT120_UI','./src/predictions/ui/a120_rule_discrimination_ui.js'],['AGENT121_DISCRIMINATION','./src/predictions/analysis/a121_event_discrimination.js'],['AGENT121_AUDIT_DATA','./src/predictions/analysis/a121_audit_data.js'],['AGENT121_UI','./src/predictions/ui/a121_event_discrimination_ui.js'],['AGENT122_CALENDAR','./src/predictions/analysis/a122_simultaneous_calendar.js'],['AGENT122_AUDIT_DATA','./src/predictions/analysis/a122_audit_data.js'],['AGENT122_UI','./src/predictions/ui/a122_simultaneous_calendar_ui.js'],['AGENT123_SEQUENCE','./src/predictions/analysis/a123_event_sequence.js'],['AGENT123_AUDIT_DATA','./src/predictions/analysis/a123_audit_data.js'],['AGENT123_UI','./src/predictions/ui/a123_event_sequence_ui.js'],['AGENT124_GOCHAR','./src/predictions/analysis/a124_gochar_refinement.js'],['AGENT124_AUDIT_DATA','./src/predictions/analysis/a124_audit_data.js'],['AGENT124_UI','./src/predictions/ui/a124_gochar_refinement_ui.js'],['AGENT125_PRECISE','./src/predictions/analysis/a125_precise_transits.js'],['AGENT125_AUDIT_DATA','./src/predictions/analysis/a125_audit_data.js'],['AGENT126_GOCHAR','./src/predictions/analysis/a126_gochar_v2.js'],['AGENT126_AUDIT_DATA','./src/predictions/analysis/a126_audit_data.js'],['AGENT126_UI','./src/predictions/ui/a126_gochar_v2_ui.js'],['AGENT128_TRANSITS','./src/predictions/analysis/a128_event_transits.js'],['AGENT128_AUDIT_DATA','./src/predictions/analysis/a128_audit_data.js'],['AGENT128_UI','./src/predictions/ui/a128_event_transits_ui.js'],['AGENT125_UI','./src/predictions/ui/a125_precise_transits_ui.js'],['AGENT103_FINDER','./src/predictions/analysis/a103_event_finder.js'],['AGENT103_PANEL','./src/predictions/ui/a103_event_finder_ui.js'],['AGENT127_OPTIMIZER','./src/predictions/analysis/a127_event_optimizer.js'],['AGENT127_AUDIT_DATA','./src/predictions/analysis/a127_audit_data.js'],['AGENT129_TIMING','./src/predictions/analysis/a129_adaptive_timing.js'],['AGENT129_AUDIT_DATA','./src/predictions/analysis/a129_audit_data.js'],['AGENT129_UI','./src/predictions/ui/a129_adaptive_timing_ui.js'],['AGENT132_TIMING','./src/predictions/analysis/a132_kaksha_timing.js'],['AGENT132_AUDIT_DATA','./src/predictions/analysis/a132_audit_data.js'],['AGENT132_UI','./src/predictions/ui/a132_kaksha_timing_ui.js'],['AGENT133_DIAGNOSIS','./src/predictions/analysis/a133_miss_diagnosis.js'],['AGENT133_AUDIT_DATA','./src/predictions/analysis/a133_audit_data.js'],['AGENT133_UI','./src/predictions/ui/a133_miss_diagnosis_ui.js'],['AGENT134_RULES','./src/predictions/analysis/a134_event_rules.js'],['AGENT134_AUDIT_DATA','./src/predictions/analysis/a134_audit_data.js'],['AGENT134_UI','./src/predictions/ui/a134_event_rules_ui.js'],['AGENT127_UI','./src/predictions/ui/a127_event_optimizer_ui.js'],['AGENT104_NOON_ARCHIVE','./src/predictions/analysis/a104_noon_archive.js'],['AGENT104_HISTORY','./src/predictions/analysis/a104_history.js'],['AGENT105_REVERSE','./src/predictions/analysis/a105_reverse_trace.js'],['AGENT105_REVERSE_UI','./src/predictions/ui/a105_reverse_ui.js'],['AGENT104_HISTORY_UI','./src/predictions/ui/a104_history_ui.js'],['AGENT84_PRIORITY','./src/predictions/analysis/a84_priority.js'],['AGENT148_VALIDATION','./src/predictions/analysis/a148_validation.js'],['AGENT149_AGE','./src/predictions/analysis/a149_age_phaladesh.js'],['AGENT150_TAJIKA','./src/predictions/analysis/a150_tajika.js'],['AGENT151_ANNUAL','./src/predictions/analysis/a151_annual_events.js'],['AGENT152_FILTER','./src/predictions/analysis/a152_event_filter.js'],['AGENT153_EVENTS','./src/predictions/analysis/a153_consolidated_events.js'],['VARGA_PHALADESH','./src/predictions/analysis/varga_phaladesh.js'],['AGENT155_CAREER','./src/predictions/analysis/a155_career_varga.js'],['AGENT156_CAREER','./src/predictions/analysis/a156_career_validation.js'],['AGENT156_BENCHMARK','./src/predictions/analysis/a156_benchmark_data.js'],['AGENT157_BUSINESS','./src/predictions/analysis/a157_business_phaladesh.js'],['AGENT157_BENCHMARK','./src/predictions/analysis/a157_benchmark_data.js'],['AGENT158_LIFECYCLE','./src/predictions/analysis/a158_business_lifecycle.js'],['AGENT158_BENCHMARK','./src/predictions/analysis/a158_benchmark_data.js'],['AGENT159_HISTORY','./src/predictions/analysis/a159_history_income.js'],['AGENT159_BENCHMARK','./src/predictions/analysis/a159_benchmark_data.js'],['AGENT160_RECON','./src/predictions/analysis/a160_life_reconstruction.js'],['AGENT160_BENCHMARK','./src/predictions/analysis/a160_benchmark_data.js'],['AGENT161_DISCRIM','./src/predictions/analysis/a161_event_discrimination.js'],['AGENT161_BENCHMARK','./src/predictions/analysis/a161_benchmark_data.js'],['AGENT162_GATE','./src/predictions/analysis/a162_promise_gate.js'],['AGENT162_BENCHMARK','./src/predictions/analysis/a162_benchmark_data.js'],['AGENT163_BUSINESS','./src/predictions/analysis/a163_business_timing.js'],['AGENT163_BUSINESS_BENCHMARK','./src/predictions/analysis/a163_business_benchmark_data.js'],['AGENT148_LIFETIME','./src/predictions/analysis/a148_lifetime.js'],['AGENT68_REPORT','./src/predictions/analysis/a68_report.js'],['AGENT68_REPORT_UI','./src/predictions/ui/a68_report_ui.js']]){
      if(window[key])continue;
      await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=src;script.onload=resolve;script.onerror=()=>{script.remove();reject(new Error('Could not load '+key));};document.head.appendChild(script);});
      if(!window[key])throw Error(key+' did not initialize.');
    }
  })().catch(err=>{PREDICTIONS_UI.a68Load=null;throw err;});
  return PREDICTIONS_UI.a68Load;
}
async function updatePredictionsDisplay() {
  if (!window.PREDICTION_ANALYSIS || !window.PREDICTION_FORECASTING) {
    console.warn('⚠️ Prediction modules not loaded yet');
    return;
  }

  const content = document.getElementById('predictionsContent');
  let html = '';
  const requestId = PREDICTIONS_UI.requestId = (PREDICTIONS_UI.requestId || 0) + 1;
  const current = () => PREDICTIONS_UI.requestId === requestId;

  try {
    const mode = document.getElementById('predictionModeSel')?.value || 'default';
    document.getElementById('predictionsPanel')?.classList.toggle('sbc-expanded',mode==='sbc');
    document.getElementById('predictionsPanel')?.classList.toggle('lifeareas-expanded',['report_center','kp','ai','gochar','kp_dates','annual_report','step2step','lifeareas','kundli_report','career_profile','wealth_profile','relationship_profile','education_profile','strength_profile','yoga_timeline','lifetime_graph','expanded_yogas','integrated_events','boundary_timeline'].includes(mode));
    if (mode === 'sbc') {
      clearProgress();
      if (!window.SBC_UI) { content.textContent = 'SBC engine is not loaded.'; return; }
      window.SBC_UI.mount(content, {
        targetDate: PREDICTIONS_UI.currentStartDate || new Date(),
        endDate: PREDICTIONS_UI.currentEndDate
      });
      return;
    }


    // Transcript data is needed only for knowledge-base methods. Fail visibly
    // instead of returning an empty "prediction" if a local script is missing.
    if (window.KNOWLEDGE_LOADER?.requiredForMode(mode).length) {
      await showProgress('Loading selected local knowledge base…');
      if (!current()) return;
      await window.KNOWLEDGE_LOADER.ensureForMode(mode);
      if (!current()) return;
    }

    // Ensure Natal Data is calculated with high precision
    if (!window.BIRTH_PLANETS || BIRTH.useComputed) {
      await showProgress('Recalculating Natal Chart (Swiss Ephemeris)...');
      if (!current()) return;
      if (window.recalcBirth) window.recalcBirth();
    }

    const targetDate = PREDICTIONS_UI.currentStartDate || new Date();
    const birthDate = window.BIRTH?.date || new Date();
    const targetYear = targetDate.getFullYear();
    const birthThisYear = new Date(targetYear, birthDate.getMonth(), birthDate.getDate());
    const solarYear = targetDate < birthThisYear ? targetYear - 1 : targetYear;

    let gocharChartConfigsToRender = null;
    let strengthMount = null;
    let yogaMount = null;
    let lifetimeMount = null;
    let reportMount = null;

    if(mode==='report_center'||mode==='bnn'){
      await showProgress('Loading report centre…');if(!current())return;await ensureA68ReportCentre();if(!current())return;
      const K=window.KUNDLI_REPORT,R=window.AGENT68_REPORT,U=window.AGENT68_REPORT_UI;
      if(!K||!R||!U){html+='<p>Report centre unavailable.</p>';}
      else{
        await showProgress('Calculating all divisional charts, KP promises and report summaries…');if(!current())return;
        const birth={...window.BIRTH},natal=K.selectedNatal(),at=K.birthInstant(),offset=Number(birth.utcOff);
        const day=id=>Date.parse(document.getElementById(id)?.value+'T00:00:00Z')-offset*3600000;
        const reference=day('pred-start'),end=day('pred-end')+86400000;
        const report=R.build(natal,{birth,at,reference,end,name:birth.name||'Native'});let partners=[];
        try{const saved=window.getSavedProfiles?.();if(Array.isArray(saved))partners=saved.filter(p=>p&&typeof p==='object');}catch(_){}
        html+=U.render([report],{live:true,partners});
        const openCalculator=id=>{const select=document.getElementById('predictionModeSel');select.value=id;select.dispatchEvent(new Event('change'));};
        const openTiming=async(target)=>{const select=document.getElementById('predictionModeSel');select.value='lifetime_graph';await updatePredictionsDisplay();if(target==='records'){const box=document.querySelector('[data-a63]');if(box){for(let p=box.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;box.scrollIntoView({block:'start'});box.querySelector('select')?.focus();}}else document.querySelector('[data-a67]')?.scrollIntoView({block:'start'});};
        const loadPartner=async i=>{await new Promise(r=>setTimeout(r,0));const c=window.SBC_UI.partnerContext(partners[i]);return R.build({asc:c.asc,planets:c.natal},{birth:c.birth,at:Math.round((c.birthJD-2440587.5)*86400000),reference,end,name:partners[i]?.name||'Partner'});};
        reportMount=()=>{const bound=U.bind(content,[report],{live:true,partners,current,loadPartner,openCalculator,openTiming});if(mode==='bnn')bound.show('bnn');return bound;};
      }
    } else if (mode==='lifetime_graph' || mode==='expanded_yogas') {
      const K=window.KUNDLI_REPORT,X=window.EXPANDED_CLASSICAL_YOGAS,F=window.LIFETIME_EVENT_GRAPH;
      if(!K||!X||!F)html+='<p>Lifetime/expanded yoga engine unavailable.</p>';
      else{
        await showProgress('Calculating the selected native’s classical placements and lifetime Dasha…');
        if(!current())return;
        const natal=K.selectedNatal(),birth={...window.BIRTH};
        if(mode==='expanded_yogas')html+=X.render(X.evaluate(natal,{birth}));
        else {
          const T=window.LIFETIME_TIMING_OVERLAY,U=window.LIFETIME_TIMING_OVERLAY_UI,V=window.EVENT_VERIFICATION_UI,M=window.MULTIYEAR_FORECAST_UI,A=window.EVENT_ACTIVATION_UI,H=window.HISTORICAL_REFINEMENT_UI,Z=window.MULTI_SYSTEM_TIMING_UI;
          const ctx=T?.context(natal,birth,{at:K.birthInstant(),reference:+targetDate});
          const report=ctx?.life??F.evaluate(natal,{birth,at:K.birthInstant(),reference:+targetDate});
          let profiles=[];try{const saved=window.getSavedProfiles?.();if(Array.isArray(saved))profiles=saved.filter(p=>p&&typeof p==='object');}catch(_){}
          html+=F.render(report);
          if(ctx&&!ctx.error&&U)html+=U.render(report,{profiles});
          else if(ctx?.error)html+='<p>Timing overlay unavailable; lifetime-only evidence shown.</p>';
          if(V&&report.intervals?.length)html+=V.render(report,{actualAvailable:!!(ctx&&!ctx.error)});
          if(M&&report.intervals?.length)html+=M.render(report,{birth,actualAvailable:!!(ctx&&!ctx.error)});
          if(A&&report.intervals?.length)html+=A.render(report,{actualAvailable:!!(ctx&&!ctx.error)});
          if(H&&report.intervals?.length)html+=H.render(report);
          if(Z&&report.intervals?.length)html+=Z.render(report,{actualAvailable:!!(ctx&&!ctx.error),audit:window.KP_CUSP_COVERAGE_AUDIT?.evaluate(ctx?.kpData??{error:ctx?.error??"KP context unavailable"},{chain:window.KP_FOURTH_HOUSE_TRANSCRIPT?.chainAt(ctx?.tree,+targetDate)})});
          const Q=window.KP_REGISTRY_AUDIT_UI,qa=window.KP_REGISTRY_AUDIT?.evaluate(ctx?.kpData,ctx?.profiles);
          if(Q&&qa?.totals&&report.intervals?.length)html+=Q.render(report,qa,{available:!!(ctx&&!ctx.error)});
          const S=window.EVENT_PHALADESH_SYNTHESIS_UI,guide52=window.EVENT_PHALADESH_SYNTHESIS?.guideNatal(report,ctx?.kpData,ctx?.profiles??{});
          if(S&&report.intervals?.length)html+=S.render(report,{available:!!(ctx&&!ctx.error)});
          const J=window.JOINT_PARTNER_PREDICTION_UI;if(J&&report.intervals?.length)html+=J.render(report,{profiles,available:!!(ctx&&!ctx.error)});
          const C=window.CASE_VALIDATION_UI;if(C&&report.intervals?.length)html+=C.render(report,{profiles,available:!!(ctx&&!ctx.error)});
          const A55=window.AGENT55_REFINEMENT_UI;if(A55&&report.intervals?.length)html+=A55.render({profiles,available:!!(ctx&&!ctx.error)});
          const A56=window.AGENT56_METHODS_UI;if(A56&&report.intervals?.length)html+=A56.render({profiles,available:!!(ctx&&!ctx.error)});
          const A57=window.AGENT57_UNIFIED_UI;if(A57&&report.intervals?.length)html+=A57.render({profiles,available:!!(ctx&&!ctx.error)});
          const A58=window.AGENT58_CALIBRATION_UI;if(A58&&report.intervals?.length)html+=A58.render({profiles,available:!!(ctx&&!ctx.error)});
          const A59=window.AGENT59_VALIDATION_UI;if(A59&&report.intervals?.length)html+=A59.render();
          const A60=window.AGENT60_EVENT_SPECIFIC_UI;if(A60&&report.intervals?.length)html+=A60.render({available:!!(ctx&&!ctx.error)});
          const A61=window.AGENT61_LIFE_EVENT_TIMELINE_UI;if(A61&&report.intervals?.length)html+=A61.render({profiles,available:!!(ctx&&!ctx.error)});
          lifetimeMount=()=>{const graph=F.bind(content,report,current);const timing=ctx&&!ctx.error&&U?U.bind(content,report,{ctx,graph,profiles,current}):null;const verification=V&&report.intervals?.length?V.bind(content,report,{ctx:ctx&&!ctx.error?ctx:null,overlayBinding:timing,current,chara:window.EVENT_VERIFICATION.charaContext(natal,report)}):null;if(M&&report.intervals?.length)M.bind(content,report,{ctx:ctx&&!ctx.error?ctx:null,current});if(A&&report.intervals?.length)A.bind(content,report,{ctx:ctx&&!ctx.error?ctx:null,current});const history=H&&report.intervals?.length?H.bind(content,report,{prior:verification,current}):null;if(Z&&report.intervals?.length)Z.bind(content,report,{ctx:ctx&&!ctx.error?ctx:null,prior:history,current});if(Q&&qa?.totals&&report.intervals?.length)Q.bind(content,report,qa,{ctx:ctx&&!ctx.error?ctx:null,profiles:ctx?.profiles??{},current});if(S&&report.intervals?.length)S.bind(content,report,{ctx:ctx&&!ctx.error?ctx:null,guides:guide52,profiles:ctx?.profiles??{},legacy:qa,prior:history,current});if(J&&report.intervals?.length)J.bind(content,report,{ctx:ctx&&!ctx.error?ctx:null,profiles,current});if(C&&report.intervals?.length)C.bind(content,report,{ctx:ctx&&!ctx.error?ctx:null,profiles,current});if(A55&&report.intervals?.length)A55.bind(content,{ctx:ctx&&!ctx.error?ctx:null,profiles,current});if(A56&&report.intervals?.length)A56.bind(content,{ctx:ctx&&!ctx.error?ctx:null,profiles,current});if(A57&&report.intervals?.length)A57.bind(content,{ctx:ctx&&!ctx.error?ctx:null,profiles,current});if(A58&&report.intervals?.length)A58.bind(content,{ctx:ctx&&!ctx.error?ctx:null,profiles,current});if(A59&&report.intervals?.length)A59.bind(content,{current});if(A60&&report.intervals?.length)A60.bind(content,{ctx:ctx&&!ctx.error?ctx:null,current});if(A61&&report.intervals?.length)A61.bind(content,{ctx:ctx&&!ctx.error?ctx:null,profiles,current});};
        }
      }
    } else if (mode==='yoga_timeline') {
      const K=window.KUNDLI_REPORT,Y=window.YOGA_ACTIVATION_TIMELINE;
      if(!K||!Y){html+='<p>Yoga activation module unavailable.</p>';}
      else{
        const birth={...window.BIRTH};
        const offset=birth.utcOff==null||birth.utcOff===''?NaN:Number(birth.utcOff);
        const range=Y.calendarRange(document.getElementById('pred-start')?.value,document.getElementById('pred-end')?.value,offset);
        if(!range)html+='<p>Select a valid date range and profile UTC offset.</p>';
        else{
          await showProgress('Checking natal yoga conditions and exact Dasha intervals…');
          if(!current())return;
          const result=await Y.evaluate(K.selectedNatal(),{...range,at:K.birthInstant(),birth,includeExpanded:true,live:current,onProgress:o=>{
            const el=document.getElementById('pred-progress');if(el)el.textContent='Yoga '+o.phase+' · '+o.done+' / '+o.total;
          }});
          if(!current()||result.status==='cancelled')return;
          html+=Y.render(result);yogaMount=()=>Y.bind(content,result,current);
        }
      }
    } else if (mode==='boundary_timeline') {
      const K=window.KUNDLI_REPORT,T=window.EVENT_BOUNDARY_TIMELINE;
      if(!K||!T){html+='<p>Event boundary calculation module unavailable.</p>';}
      else{
        await showProgress('Checking all eligible Dasha intervals…');
        if(!current())return;
        const natal=K.selectedNatal(),at=K.birthInstant(),tree=K.dateTree(at,natal?.planets?.Moon?.sid);
        // Interpret calendar dates in the selected profile's fixed UTC offset,
        // independently of the browser timezone. The end day is inclusive.
        const offset=Number(window.BIRTH?.utcOff),startDay=document.getElementById('pred-start')?.value,endDay=document.getElementById('pred-end')?.value;
        const dayMs=d=>Date.parse(d+'T00:00:00Z')-offset*3600000;
        const reference=dayMs(startDay),end=dayMs(endDay)+86400000;
        const kp=K.kpPromiseReport(natal,{at,tree,reference,end,offset});
        const result=await T.evaluate(kp,natal,tree,{live:current,onProgress:p=>{const el=document.getElementById('pred-progress');if(el)el.textContent='Solving Sun/Moon KP boundaries · '+p.calls+' snapshots · '+(p.coverageMs/86400000).toFixed(1)+' days completed…';}});
        if(!current()||result.status==='cancelled')return;
        html+=T.render(result);
      }
    } else if (mode==='integrated_events') {
      const K=window.KUNDLI_REPORT,I=window.INTEGRATED_EVENT_TIMING;
      if(!K||!I){html+='<p>Integrated calculation module unavailable.</p>';}
      else{
        await showProgress('Checking natal KP promise and eligible Dasha intervals…');
        if(!current())return;
        const natal=K.selectedNatal(),at=K.birthInstant(),tree=K.dateTree(at,natal?.planets?.Moon?.sid);
        const kp=K.kpPromiseReport(natal,{at,tree,reference:+targetDate,end:+(PREDICTIONS_UI.currentEndDate||new Date(+targetDate+90*86400000))});
        const dasha=kp.periods.map(x=>({level:x.level,lord:x.period.lord})),screen=K.narrative(natal,dasha);
        const result=await I.evaluate(kp,natal,{screen,live:current,onProgress:(done,total)=>{const el=document.getElementById('pred-progress');if(el)el.textContent='Checking transit instants '+done+' / '+total+'…';}});
        if(!current()||result.status==='cancelled')return;
        html+=I.render(result);
      }
    } else if(mode==='strength_profile'){
      const K=window.KUNDLI_REPORT,S=window.STRENGTH_PROFILE;
      if(!K||!S){html+='<p>Planetary strength module unavailable.</p>';}
      else {
        const natal=K.selectedNatal(),at=K.birthInstant(),reference=+targetDate,tree=K.dateTree(at,natal?.planets?.Moon?.sid);
        const md=tree.find(m=>reference>=m.start&&reference<m.end),ad=md?.ads.find(a=>reference>=a.start&&reference<a.end),pd=ad?.pds.find(p=>reference>=p.start&&reference<p.end);
        const dasha=[['MD',md],['AD',ad],['PD',pd]].filter(x=>x[1]).map(x=>({level:x[0],lord:x[1].lord,start:x[1].start,end:x[1].end}));
        const birth={...window.BIRTH},phaladesh=window.NATAL_PHALADESH?.evaluate(natal,{birth,dasha}),extended=window.PHALADESH_EXTENDED?.evaluate(natal,{phaladesh,birth,dasha,reference}),inference=window.SHASTRA_INFERENCE?.evaluate(natal,{phaladesh,extended,birth,dasha,reference});
        const options={birth,at,reference,dasha,phaladesh,extended,inference};
        const report=S.evaluate(natal,options);
        html+=S.inputHTML(report)+ '<div data-strength-result>'+S.render(report)+'</div>';
        strengthMount=()=>S.bindInputs(content,natal,options,current);
      }
    } else if (['kundli_report','career_profile','wealth_profile','relationship_profile','education_profile','kp_dates','annual_report'].includes(mode)) {
      const K=window.KUNDLI_REPORT;
      if(!K){html+='<p>Report module unavailable.</p>';}
      else if(mode==='annual_report'){
        await showProgress('Calculating annual solar return and Dasha boundaries…');
        if(!current())return;
        // Use selected date year, not the last birthday heuristic.
        const year=targetDate.getFullYear(),v=window.VARSHAPHALA?.castAnnualChart(year);
        const next=v&&window.VARSHAPHALA.findSolarReturn(year+1,v.natalSunSid,window.BIRTH);
        if(v){html+=renderVarshaphalaSection(v);html+=K.annualHTML(v,next?.jd,Number(window.BIRTH?.utcOff)||0,+targetDate);}
        else html+='<p>Unable to bracket the selected year solar return. Verify birth details and year.</p>';
      } else {
        const natal=K.selectedNatal();
        if(mode==='kp_dates')html+=K.kpHTML(K.kpReport(natal,{reference:+targetDate}));
        else {
          const at=K.birthInstant(),tree=K.dateTree(at,natal?.planets?.Moon?.sid);
          // Education uses the selected profile's fixed UTC offset for the entered
          // calendar range (inclusive end day), not the browser's timezone.
          const edu=mode==='education_profile',profileOffset=window.BIRTH?.utcOff==null||window.BIRTH.utcOff===''?NaN:Number(window.BIRTH.utcOff);
          const localDay=id=>Date.parse(document.getElementById(id)?.value+'T00:00:00Z')-profileOffset*3600000;
          const reportRef=edu?localDay('pred-start'):+targetDate,reportEnd=edu?localDay('pred-end')+86400000:+(PREDICTIONS_UI.currentEndDate||new Date(+targetDate+90*86400000));
          const md=tree.find(m=>reportRef>=m.start&&reportRef<m.end);
          const ad=md?.ads.find(a=>reportRef>=a.start&&reportRef<a.end),pd=ad?.pds.find(p=>reportRef>=p.start&&reportRef<p.end);
          const dasha=[['MD',md],['AD',ad],['PD',pd]].filter(x=>x[1]).map(x=>({level:x[0],lord:x[1].lord,start:x[1].start,end:x[1].end}));
          const kp=edu?K.kpPromiseReport(natal,{at,tree,reference:reportRef,end:reportEnd,offset:profileOffset,extraEvents:window.EDUCATION_PROFILE?.extraEvents()??[]}):K.kpPromiseReport(natal,{at,tree,reference:+targetDate,end:+(PREDICTIONS_UI.currentEndDate||new Date(+targetDate+90*86400000))});
          if(window.AGENT75_KP&&['career_profile','relationship_profile','wealth_profile','kundli_report'].includes(mode)){
            const domains=mode==='career_profile'?['business','profession']:mode==='relationship_profile'?['marriage']:mode==='wealth_profile'?['business','master']:null;
            try{const data=window.KUNDLI_REPORT.kpData(natal,window.BIRTH),source=window.AGENT75_KP.build(natal,{birth:window.BIRTH,at,reference:reportRef,end:kp.end,tree,kp,data});if(window.AGENT76_TYPES&&['career_profile','relationship_profile'].includes(mode)){const types=window.AGENT76_TYPES.build(natal,{data,kp,source,dasha});html+=window.AGENT76_TYPES.render(types,mode==='career_profile'?'profession':'spouse');}html+=window.AGENT75_KP.render(source,domains);}catch(e){html+='<p>KP source-guide calculation unavailable.</p>';console.warn(e);}
          }
          let phaladesh;
          try{phaladesh=window.NATAL_PHALADESH?.evaluate(natal,{birth:window.BIRTH,dasha});}
          catch(error){phaladesh={status:'unavailable',reason:'Phaladesh calculation unavailable: '+String(error.message||error)};}
          const synthesis=K.narrative(natal,dasha);
          let extended;
          try{extended=window.PHALADESH_EXTENDED?.evaluate(natal,{phaladesh,synthesis,kp,dasha,reference:reportRef,birth:window.BIRTH});}
          catch(error){extended={status:"unavailable",reason:"Extended Phaladesh calculation unavailable: "+String(error.message||error)};}
          let combined;
          try{combined=window.PHALADESH_SYNTHESIS?.evaluate(natal,{phaladesh,extended,reference:reportRef,birth:window.BIRTH,dasha});}
          catch(error){combined={status:"unavailable",reason:"Combined Phaladesh calculation unavailable: "+String(error.message||error)};}
          if(mode==='education_profile'){
            const E=window.EDUCATION_PROFILE;
            if(!E)html+='<p>Education profile module unavailable.</p>';
            else html+=E.render(E.evaluate(natal,{phaladesh,extended,combined,synthesis,kp,dasha,tree,reference:reportRef,end:kp.end,offset:kp.offset,birth:window.BIRTH}));
          } else if(mode==='relationship_profile'){
            const R=window.RELATIONSHIP_PROFILE;
            if(!R)html+='<p>Relationship profile module unavailable.</p>';
            else html+=R.render(R.evaluate(natal,{phaladesh,extended,combined,synthesis,kp,dasha,tree,reference:+targetDate,end:kp.end,offset:kp.offset,birth:window.BIRTH}));
          } else if(mode==='wealth_profile'){
            const W=window.WEALTH_PROFILE;
            if(!W)html+='<p>Wealth profile module unavailable.</p>';
            else{
              const wealth=W.evaluate(natal,{phaladesh,extended,combined,synthesis,kp,dasha,tree,reference:+targetDate,end:kp.end,offset:kp.offset,birth:window.BIRTH});
              html+=W.render(wealth);
            }
          } else if(mode==='career_profile'){
            const C=window.CAREER_PROFILE;
            if(!C)html+='<p>Career profile module unavailable.</p>';
            else{
              const career=C.evaluate(natal,{phaladesh,extended,combined,synthesis,kp,dasha,reference:+targetDate,end:kp.end,offset:kp.offset,birth:window.BIRTH});
              html+=C.render(career);
            }
          } else {
          let inference;
          try{inference=window.SHASTRA_INFERENCE?.evaluate(natal,{phaladesh,extended,combined,dasha,reference:+targetDate,birth:window.BIRTH});}
          catch(error){inference={status:"unavailable",reason:"Shastra inference unavailable: "+String(error.message||error)};}
          html+=K.narrativeHTML(synthesis,kp,phaladesh,extended,combined,inference);
          if(window.STRENGTH_PROFILE&&phaladesh?.asc){
            const S=window.STRENGTH_PROFILE;
            const strength=S.evaluate(natal,{birth:window.BIRTH,at,reference:reportRef,dasha,phaladesh,extended,inference});
            html+=S.summaryHTML(strength);
          }
          }
        }
      }
    } else if (mode === 'lifeareas') {
      if (!window.LIFE_AREA_ENGINE) {
        html += '<div class="pred-item"><div class="pred-title">Life-Area Engine is not loaded.</div></div>';
      } else if (!window.BIRTH_PLANETS || !window.BIRTH_ASC) {
        html += '<div class="pred-item"><div class="pred-title">Natal chart unavailable. Calculate birth details first.</div></div>';
      } else {
        try {
          html += window.LIFE_AREA_ENGINE.render({ planets: window.BIRTH_PLANETS, asc: window.BIRTH_ASC }, { targetDate });
        } catch (lifeAreaError) {
          console.error('Life-Area analysis failed:', lifeAreaError);
          html += `<div class="pred-item"><div class="pred-title">Life-Area analysis error</div><div class="pred-detail">${String(lifeAreaError.message || lifeAreaError)}</div></div>`;
        }
      }
    } else if (mode === 'gochar') {
      await showProgress('Computing Live Transit (Gochar) Analysis...');
      if (!current()) return;
      if (!window.GOCHAR) {
        html += `<div class="pred-item"><div class="pred-title">⚠️ gochar.js module not found</div></div>`;
      } else if (!window.BIRTH_PLANETS || !window.BIRTH_ASC) {
        html += `<div class="pred-item"><div class="pred-title">⚠️ Natal chart not available</div></div>`;
      } else {
        try {
          // Today's/target transit positions + today's own ascendant
          const transitPlanets = (typeof getPos === 'function') ? getPos(targetDate) : null;
          let transitAsc = null;
          if (typeof computeAsc === 'function' && typeof jd === 'function' && window.BIRTH) {
            const j2 = jd(targetDate.getFullYear(), targetDate.getMonth() + 1, targetDate.getDate(), 12.0);
            transitAsc = computeAsc(j2, BIRTH.lat, BIRTH.lon, BIRTH.utcOff, BIRTH.ayan, 1);
          }

          // Natal D9 (Navamsha) for the chart panel
          let d9Planets = null, d9Asc = null;
          if (typeof computeAll === 'function' && typeof computeAsc === 'function' && window.BIRTH_JD && window.BIRTH) {
            d9Planets = computeAll(window.BIRTH_JD, BIRTH.ayan, 9);
            d9Asc = computeAsc(window.BIRTH_JD, BIRTH.lat, BIRTH.lon, BIRTH.utcOff, BIRTH.ayan, 9);
          }

          // Current dasha chain (MD/AD/PD/Sookshma)
          const dashaInfo = window.PREDICTION_FORECASTING ? window.PREDICTION_FORECASTING.getCurrentDashaInfo(targetDate) : null;

          const analysis = window.GOCHAR.analyze({
            natalPlanets: window.BIRTH_PLANETS, natalAsc: window.BIRTH_ASC,
            transitPlanets: transitPlanets, transitAsc: transitAsc,
            lords: (typeof LORDS !== 'undefined') ? LORDS : null,
            dashaInfo: dashaInfo, currentDate: targetDate, birthDate: birthDate,
            birthLagnaLon: window.BIRTH_ASC?.sid
          });

          const chartConfigs = window.GOCHAR.getChartConfigs({
            natalPlanets: window.BIRTH_PLANETS, natalAsc: window.BIRTH_ASC,
            d9Planets: d9Planets, d9Asc: d9Asc,
            transitPlanets: transitPlanets, transitAsc: transitAsc
          });
          gocharChartConfigsToRender = chartConfigs;

          html += '<div class="pred-item"><button type="button" data-a124-open>Open Gochar event timing and guide validation</button><p>Compare house-lord contacts, double transits, Nakshatra switches, Ashtakavarga and Dasha against historical observations.</p></div>';
          html += window.GOCHAR.renderHTML(analysis, chartConfigs);
          // Transit of house lords and malefics/benefics through the Karma (10th) and Sanghatika (16th) nakshatras
          if (window.KARMA_NAK_EXT) {
            html += window.KARMA_NAK_EXT.renderGochar({
              natalPlanets: window.BIRTH_PLANETS, natalAsc: window.BIRTH_ASC, transitPlanets: transitPlanets,
              mahaLord: dashaInfo?.mahadasha?.lord, adLord: dashaInfo?.antardasha?.lord
            });
          }
        } catch (gErr) {
          console.error('Gochar analysis failed:', gErr);
          html += `<div class="pred-item"><div class="pred-title">⚠️ Gochar analysis error</div><div class="pred-detail">${gErr.message}</div></div>`;
        }
      }
    } else if (mode === 'kp') {
      await showProgress('Computing KP (Krishnamurti Paddhati) Analysis...');
      if (!current()) return;
      if (!window.KP_PREDICTION) {
        html += `<div class="pred-item"><div class="pred-title">⚠️ KP_prediction.js module not found</div></div>`;
      } else if (!window.BIRTH_PLANETS || !window.BIRTH_ASC) {
        html += `<div class="pred-item"><div class="pred-title">⚠️ Natal chart not available</div></div>`;
      } else {
        try {
          const kpHtmlStart = html.length;
          html += '<!--kp:block:core-->';
          const transitPlanets = (typeof getPos === 'function') ? getPos(targetDate) : null;
          let transitAsc = null;
          if (typeof computeAsc === 'function' && typeof jd === 'function' && window.BIRTH) {
            const j2 = jd(targetDate.getFullYear(), targetDate.getMonth() + 1, targetDate.getDate(), 12.0);
            transitAsc = computeAsc(j2, BIRTH.lat, BIRTH.lon, BIRTH.utcOff, BIRTH.ayan, 1);
          }

          let d9Planets = null, d9Asc = null;
          if (typeof computeAll === 'function' && typeof computeAsc === 'function' && window.BIRTH_JD && window.BIRTH) {
            d9Planets = computeAll(window.BIRTH_JD, BIRTH.ayan, 9);
            d9Asc = computeAsc(window.BIRTH_JD, BIRTH.lat, BIRTH.lon, BIRTH.utcOff, BIRTH.ayan, 9);
          }

          // Current running Mahadasha node (full sub-tree) for the
          // "search events in current Mahadasha" panel
          let mdNode = null;
          if (typeof getVimsh === 'function') {
            try { mdNode = getVimsh(targetDate); } catch (vErr) { console.error('getVimsh failed:', vErr); }
          }
          // Current Mahadasha/Antardasha/Pratyantardasha/Sookshma/Prana lords
          // for the "verify current effect / sure-shot" dasha confirmation panel.
          const dashaInfo = window.PREDICTION_FORECASTING ? window.PREDICTION_FORECASTING.getCurrentDashaInfo(targetDate) : null;

          const kpAnalysis = window.KP_PREDICTION.analyze({
            natalPlanets: window.BIRTH_PLANETS, natalAsc: window.BIRTH_ASC,
            lords: (typeof LORDS !== 'undefined') ? LORDS : null,
            dashaInfo: dashaInfo, transitPlanets: transitPlanets, mdNode: mdNode, currentDate: targetDate
          });

          const chartConfigs = window.GOCHAR ? window.GOCHAR.getChartConfigs({
            natalPlanets: window.BIRTH_PLANETS, natalAsc: window.BIRTH_ASC,
            d9Planets: d9Planets, d9Asc: d9Asc,
            transitPlanets: transitPlanets, transitAsc: transitAsc
          }) : [];

          // KP's own Cuspal / Bhava Chalit chart canvases (drawn from the
          // same natal placement data — see KP_prediction.js module notes
          // on the equal-house cusp approximation).
          const kpChartConfigs = window.KP_PREDICTION.getChartConfigs ? window.KP_PREDICTION.getChartConfigs({
            natalPlanets: window.BIRTH_PLANETS, natalAsc: window.BIRTH_ASC
          }) : [];

          gocharChartConfigsToRender = chartConfigs.concat(kpChartConfigs);
          PREDICTIONS_UI.kpChartConfigs = gocharChartConfigsToRender;

          if (window.GOCHAR && chartConfigs.length) {
            html += window.GOCHAR._renderChartPanels ? window.GOCHAR._renderChartPanels(chartConfigs) : '';
          }
          let referenceHtml = '';
          if (window.KP_HARISH_REFERENCE && window.KP_PREDICTION_13) {
            try { referenceHtml = window.KP_HARISH_REFERENCE.render(window.KP_PREDICTION_13.analyzeLive(), window.BIRTH_ASC.sn, mdNode, targetDate); }
            catch (e) { console.error('KP reference predictions failed:', e); referenceHtml = '<div class="pred-item">Reference predictions could not be calculated.</div>'; }
            referenceHtml = '<details class="kp-workflow-block" open><summary>Marriage, second marriage, wealth and profession · method &amp; mistakes</summary><div class="kp-workflow-block-body">' + referenceHtml + '</div></details>';
          }
          html += window.KP_PREDICTION.renderHTML(kpAnalysis, transitPlanets, mdNode, kpChartConfigs, referenceHtml);

          // KP Part 2 — advanced/supplementary rules not covered by
          // KP_prediction.js (Dasha Pravesh, BTR 1-9 connectivity, Sun
          // Bhava-Chalit Soul Purpose, Karakatva blending, Share Market,
          // Remedies/donations, dedicated Twin-Birth check, Dual-Sign 15°
          // rule, Competitive Prashna defeat-houses, 12th-CSL investment
          // formula, 2nd-CSL wealth-source table, Jupiter Yearly panel).
          // Purely additive — degrades gracefully if inputs are missing.
          html += '<!--kp:block:p2-->';
          if (window.KP_PREDICTION_2) {
            try {
              const kp2Analysis = window.KP_PREDICTION_2.analyze2({
                natalPlanets: window.BIRTH_PLANETS, natalAsc: window.BIRTH_ASC,
                lords: (typeof LORDS !== 'undefined') ? LORDS : null,
                dashaInfo: dashaInfo, transitPlanets: transitPlanets,
                // Dasha Pravesh needs the transiting Sun's longitude at the
                // exact moment of the currently-running sub-period's start;
                // as a practical approximation this reuses today's transit
                // Sun position and the running Antardasha lord.
                transitPlanetSid: (transitPlanets && transitPlanets.Sun) ? transitPlanets.Sun.sid : undefined,
                subPeriodLord: (dashaInfo && dashaInfo.antardasha) ? dashaInfo.antardasha.lord : null
              });
              html += window.KP_PREDICTION_2.renderHTML2(kp2Analysis);
            } catch (kp2Err) {
              console.error('KP Part 2 analysis failed:', kp2Err);
              html += `<div class="pred-item"><div class="pred-title">⚠️ KP Part 2 analysis error</div><div class="pred-detail">${kp2Err.message}</div></div>`;
            }
          }

          // KP Part 3 — extended KAT conjunctions (Jupiter+Rahu,
          // Sun+Rahu, Mars+Ketu, Mars+Rahu), four-trine conjunction
          // reading, full 3-rule retrograde filter, tiered 5th-house
          // money/childbirth grading, and the curated horary library.
          html += '<!--kp:block:p3-->';
          if (window.KP_PREDICTION_3) {
            try {
              const kp3Analysis = window.KP_PREDICTION_3.analyze3({
                natalPlanets: window.BIRTH_PLANETS, natalAsc: window.BIRTH_ASC,
                // Retrograde-filter check defaults to the running Antardasha
                // lord (the significator whose delivery is currently in question).
                retroCheckPlanet: (dashaInfo && dashaInfo.antardasha) ? dashaInfo.antardasha.lord : null,
                transitTriggerPlanets: transitPlanets
              });
              html += window.KP_PREDICTION_3.renderHTML3(kp3Analysis);
            } catch (kp3Err) {
              console.error('KP Part 3 analysis failed:', kp3Err);
              html += `<div class="pred-item"><div class="pred-title">⚠️ KP Part 3 analysis error</div><div class="pred-detail">${kp3Err.message}</div></div>`;
            }
          }
          // KP Part 4 — Disease Source-Cause-Effect diagnosis, the
          // Dasha Pravesh Guide-Planet method (with worked case
          // studies), marriage-override check, and the 3rd-CSL
          // authorship/publication rule.
          html += '<!--kp:block:p4-->';
          if (window.KP_PREDICTION_4) {
            try {
              const kp4Analysis = window.KP_PREDICTION_4.analyze4({
                natalPlanets: window.BIRTH_PLANETS, natalAsc: window.BIRTH_ASC,
                lords: (typeof LORDS !== 'undefined') ? LORDS : null,
                // Illness-source diagnosis defaults to the running Mahadasha lord.
                illnessDashaPlanet: (dashaInfo && dashaInfo.mahadasha) ? dashaInfo.mahadasha.lord : null,
                // Dasha Pravesh needs the Antardasha lord's TRANSIT longitude
                // at the exact moment the Antardasha began; as a practical
                // approximation this reuses that planet's CURRENT transit
                // position (exact historical antardasha-start ephemeris
                // lookup would need the natal dasha-start-date calculator).
                antardashaLordTransitSid: (dashaInfo && dashaInfo.antardasha && transitPlanets && transitPlanets[dashaInfo.antardasha.lord])
                  ? transitPlanets[dashaInfo.antardasha.lord].sid : undefined
              });
              html += window.KP_PREDICTION_4.renderHTML4(kp4Analysis);
            } catch (kp4Err) {
              console.error('KP Part 4 analysis failed:', kp4Err);
              html += `<div class="pred-item"><div class="pred-title">⚠️ KP Part 4 analysis error</div><div class="pred-detail">${kp4Err.message}</div></div>`;
            }
          }
          // KP Part 5 — Rahul Kaushik's full 406-entry House Signification
          // master reference table (Event of Life -> Primary House ->
          // Supporting Houses), bulk cross-checked against the active
          // chart plus an interactive single-event evaluator UI.
          html += '<!--kp:block:p5-->';
          if (window.KP_PREDICTION_5) {
            try {
              const kp5Analysis = window.KP_PREDICTION_5.analyze5({
                natalPlanets: window.BIRTH_PLANETS, natalAsc: window.BIRTH_ASC,
                lords: (typeof LORDS !== 'undefined') ? LORDS : null
              });
              html += window.KP_PREDICTION_5.renderHTML5(kp5Analysis);
            } catch (kp5Err) {
              console.error('KP Part 5 analysis failed:', kp5Err);
              html += `<div class="pred-item"><div class="pred-title">⚠️ KP Part 5 analysis error</div><div class="pred-detail">${kp5Err.message}</div></div>`;
            }
           
          }

           // KP Part 6 — full 12-house 2nd CSL wealth table (Golden Rule
          // self-strengthening, 5th-house counsellor finding, 12th-house
          // FD/investment utilization) and full 10th CSL profession table
          // with the 2-8 family-business Alignment Technique, the 8th-house
          // modern commission/dropshipping + funding-timing theory, and
          // the Vikas Kumar worked case study.
          html += '<!--kp:block:p6-->';
          if (window.KP_PREDICTION_6) {
            try {
              const kp6Analysis = window.KP_PREDICTION_6.analyze6({
                natalPlanets: window.BIRTH_PLANETS, natalAsc: window.BIRTH_ASC
              });
              html += window.KP_PREDICTION_6.renderHTML6(kp6Analysis);
            } catch (kp6Err) {
              console.error('KP Part 6 analysis failed:', kp6Err);
              html += `<div class="pred-item"><div class="pred-title">⚠️ KP Part 6 analysis error</div><div class="pred-detail">${kp6Err.message}</div></div>`;
            }
          }
          // KP Part 7 — live event reading for the currently-running
          // Mahadasha→Antardasha→Pratyantar→Sukshma→Prana chain (via
          // the dashaInfo already computed above) plus dynamic 10th-CSL
          // rule cards (Job vs Business, Transfer & Promotion). Same
          // renderer also powers the Dasha Explorer panel; sectionClass
          // is passed so its headers match this panel's own style.
          html += '<!--kp:block:p7-->';
          if (window.KP_PREDICTION_7) {
            try {
              html += window.KP_PREDICTION_7.renderForPanel({
                mahaLord: dashaInfo?.mahadasha?.lord, adLord: dashaInfo?.antardasha?.lord,
                pdLord: dashaInfo?.pratyantar?.lord, sdLord: dashaInfo?.sukshma?.lord,
                praLord: dashaInfo?.prana?.lord,
                natalPlanets: window.BIRTH_PLANETS, natalAsc: window.BIRTH_ASC,
                sectionClass: 'pred-section-title'
              });
            } catch (kp7Err) {
              console.error('KP Part 7 analysis failed:', kp7Err);
              html += `<div class="pred-item"><div class="pred-title">⚠️ KP Part 7 analysis error</div><div class="pred-detail">${kp7Err.message}</div></div>`;
            }
          }
                    // KP Part 8 — Promise (NL) vs Result (CSL) event-library
          // verdicts. instanceId keeps this copy's search/detail state
          // separate from the one rendered inside the Dasha Explorer.
          html += '<!--kp:block:p8-->';
          if (window.KP_PREDICTION_8) {
            try {
              html += window.KP_PREDICTION_8.renderForPanel({
                natalPlanets: window.BIRTH_PLANETS, natalAsc: window.BIRTH_ASC,
                sectionClass: 'pred-section-title', instanceId: 'predictionsDashboard'
              });
            } catch (kp8Err) {
              console.error('KP Part 8 analysis failed:', kp8Err);
              html += `<div class="pred-item"><div class="pred-title">⚠️ KP Part 8 analysis error</div><div class="pred-detail">${kp8Err.message}</div></div>`;
            }
          }
          // KP Part 15 — complete significator hierarchy, event-specific CSL promise,
          // MD/AD/PD/Sookshma/Prana timing and target-date Sun trigger check.
          html += '<!--kp:block:kp15-->';
          if (window.KP_PREDICTION_15) {
            try { html += window.KP_PREDICTION_15.renderForPanel({
              sectionClass:'pred-section-title', now:targetDate, vimsh:window.VIMSH, transitPlanets:transitPlanets
            }); } catch (kp15Err) {
              console.error('KP Part 15 significator/timing analysis failed:', kp15Err);
              html += '<div class="pred-item">KP Significators/Dasha timing could not be rendered: '+String(kp15Err.message||kp15Err)+'</div>';
            }
          }
          // KP Part 9 — Event Timing Finder across the real 5-level
          // VIMSH tree (Mahadasha→Antardasha→Pratyantardasha→Sukshma→
          // Pran). Same instanceId as Part 8 above so its "Find timing"
          // cross-link button reaches the matching finder instance.
          html += '<!--kp:block:p9-->';
          if (window.KP_PREDICTION_9) {
            try {
              html += window.KP_PREDICTION_9.renderForPanel({
                natalPlanets: window.BIRTH_PLANETS, natalAsc: window.BIRTH_ASC,
                sectionClass: 'pred-section-title', instanceId: 'predictionsDashboard'
              });
            } catch (kp9Err) {
              console.error('KP Part 9 analysis failed:', kp9Err);
              html += `<div class="pred-item"><div class="pred-title">⚠️ KP Part 9 analysis error</div><div class="pred-detail">${kp9Err.message}</div></div>`;
            }
          }
          // KP Part 12 — transcript-defined wealth significators (positive
          // H2/H6/H10/H11 vs negative H5/H8/H9/H12), with Dasha chain.
          html += '<!--kp:block:p12-->';
          if (window.KP_PREDICTION_12) {
            try {
              html += window.KP_PREDICTION_12.renderForPanel({
                natalPlanets: window.BIRTH_PLANETS, natalAsc: window.BIRTH_ASC,
                birth: window.BIRTH, vimsh: window.VIMSH,
                referenceDate: targetDate, sectionClass: 'pred-section-title'
              });
            } catch (kp12Err) {
              console.error('KP Part 12 wealth/Dasha analysis failed:', kp12Err);
            }
          }
          // KP wealth judging rules (Mahadasha first, star-lord overrides planet, H11 never alone)
          html += '<!--kp:block:kpwr-->';
          if (window.KP_WEALTH_RULES_EXT) {
            try {
              html += window.KP_WEALTH_RULES_EXT.renderForPanel({
                natalPlanets: window.BIRTH_PLANETS, birth: window.BIRTH,
                mahaLord: dashaInfo?.mahadasha?.lord, adLord: dashaInfo?.antardasha?.lord,
                sectionClass: 'pred-section-title'
              });
            } catch (kpwrErr) { console.error('KP wealth rules ext failed:', kpwrErr); }
          }
          // KP Part 13 — screenshot-validated Placidus significators and
          // explicit event-promise vs Dasha-window checks.
          html += '<!--kp:block:p13-->';
          if (window.KP_PREDICTION_13) {
            try { html += window.KP_PREDICTION_13.renderForPanel({
              sectionClass:'pred-section-title', now:targetDate
            }); } catch (e) { console.error('KP Part 13 failed', e); }
          }
          if (window.KP_FAMILY_EVENTS) html += window.KP_FAMILY_EVENTS.render() + window.KP_FAMILY_EVENTS.renderSelector();
          // KP Part 11 — Krishnamurti Ansh Phale (249-division table):
          // nature (Lagna row), disease (6th cusp row), profession (10th cusp row).
          html += '<!--kp:block:p11-->';
          if (window.KP_PREDICTION_11) {
            try {
              html += window.KP_PREDICTION_11.renderForPanel({
                natalPlanets: window.BIRTH_PLANETS, natalAsc: window.BIRTH_ASC,
                sectionClass: 'pred-section-title'
              });
            } catch (kp11Err) {
              console.error('KP Part 11 analysis failed:', kp11Err);
            }
          }
          // KP result strength (A/B/C/D levels, borrowed levels, node agents, independent houses,
          // DBA / fruitful-significator event checklist) — KP_result_strength.js.
          html += '<!--kp:block:strength-->';
          if (window.KP_RESULT_STRENGTH) {
            try {
              html += window.KP_RESULT_STRENGTH.renderForPanel({
                natalPlanets: window.BIRTH_PLANETS, natalAsc: window.BIRTH_ASC,
                mahaLord: dashaInfo?.mahadasha?.lord, adLord: dashaInfo?.antardasha?.lord,
                pdLord: dashaInfo?.pratyantar?.lord,
                transitPlanets: transitPlanets, transitAsc: transitAsc, now: targetDate,
                sectionClass: 'pred-section-title'
              });
            } catch (strengthErr) {
              console.error('KP result strength failed:', strengthErr);
            }
          }
          // Nakshatra reference (akshar, shakti, temperament, deity, symbol, gana/yoni) — nakshatra_reference.js.
          html += '<!--kp:block:nakref-->';
          if (window.NAKSHATRA_REFERENCE) {
            try {
              html += window.NAKSHATRA_REFERENCE.renderForPanel({
                natalPlanets: window.BIRTH_PLANETS, natalAsc: window.BIRTH_ASC,
                sectionClass: 'pred-section-title'
              });
            } catch (nakErr) {
              console.error('Nakshatra reference failed:', nakErr);
            }
          }
          // Birth nakshatra personality, Gandmool by pada, Nine-Tara guidance, birth karana and Pancha Pakshi bird.
          html += '<!--kp:block:nakrules-->';
          if (window.NAKSHATRA_RULES_EXT) {
            try {
              html += window.NAKSHATRA_RULES_EXT.renderForPanel({
                natalPlanets: window.BIRTH_PLANETS, natalAsc: window.BIRTH_ASC,
                mahaLord: dashaInfo?.mahadasha?.lord, adLord: dashaInfo?.antardasha?.lord,
                sectionClass: 'pred-section-title'
              });
            } catch (nakRulesErr) { console.error('Nakshatra rules ext failed:', nakRulesErr); }
          }
          // Bhava Chalit reading rules (Rashi vs Chalit house shifts, yoga stability, dasha result, Manglik)
          html += '<!--kp:block:chalit-->';
          if (window.CHALIT_RULES_EXT) {
            try {
              html += window.CHALIT_RULES_EXT.renderForPanel({
                natalPlanets: window.BIRTH_PLANETS, asc: window.BIRTH_ASC,
                mahaLord: dashaInfo?.mahadasha?.lord, adLord: dashaInfo?.antardasha?.lord,
                sectionClass: 'pred-section-title'
              });
            } catch (chalitErr) { console.error('Chalit rules ext failed:', chalitErr); }
          }
          html = html.slice(0, kpHtmlStart) + renderKpWorkflow(html.slice(kpHtmlStart));
        } catch (kpMainErr) {
          console.error('KP main analysis error:', kpMainErr);
          html += `<div class="pred-item"><div class="pred-title">⚠️ KP analysis error</div><div class="pred-detail">${kpMainErr.message}</div></div>`;
        }
      }

    } else if (mode === 'tushar' && window.TUSHAR_ROY) {
      await showProgress('Analyzing Natal Horoscope (Tushar Roy)...');
      if (!current()) return;
      const d1 = window.CURRENT_PLANETARY_POSITIONS || {};
      const d9 = window.CURRENT_NAVAMSHA_POSITIONS || null;
      const asc = window.CURRENT_ASCENDANT || 0;
      const houses = window.CURRENT_HOUSES || {};

      html += '<h3 style="color:var(--text);border-bottom:1px solid var(--border);padding-bottom:5px;">1. Tushar Roy Predictions (Natal Chart)</h3>';
      html += window.TUSHAR_ROY.analyze(d1, houses, asc, d9);

      if (window.VARSHAPHALA) {
        await showProgress(`Calculating Solar Return for Year ${solarYear}...`);
      if (!current()) return;
        const vChart = window.VARSHAPHALA.castAnnualChart(solarYear);
        if (vChart) {
          await showProgress('Analyzing Varshaphala Predictions...');
      if (!current()) return;
          html += `<h3 style="color:var(--gold);margin-top:20px;border-bottom:1px solid var(--gold);padding-bottom:5px;">2. Tushar Roy Predictions (Varshaphala ${solarYear})</h3>`;

          // Add Varshaphala chart and details
          html += renderVarshaphalaSection(vChart);

          html += window.TUSHAR_ROY.analyze(vChart.planets, null, vChart.asc, vChart.d9Planets || null);

          if (window.CALCULATE_SAHAMS) {
            const vPlanets = {};
            Object.entries(vChart.planets).forEach(([k, v]) => { if (v && v.sid !== undefined) vPlanets[k] = v.sid; });
            const vAsc = vChart.asc.sid;
            const vHouses = vChart.houses;
            const isDay = (vChart.planets.Sun.house >= 7);
            const vSahams = window.CALCULATE_SAHAMS(vPlanets, vAsc, isDay, vHouses);
            html += `<h3 style="color:#007BFF;margin-top:20px;border-bottom:1px solid #007BFF;padding-bottom:5px;">3. Tajaka Sahams (Annual ${solarYear})</h3>`;
            html += renderSahamsSection(vSahams, isDay);
            window.BIRTH_SAHAMS = vSahams;
          }
        }
      }
    } else if (mode === 'ai') {
      await showProgress('Synthesizing 19-Factor AI Prediction...');
      if (!current()) return;
      const d1 = window.BIRTH_PLANETS || {};
      const asc = window.BIRTH_ASC; // natal D1, not currently selected Moon/transit chart
      if (!asc || !Number.isFinite(Number(asc.sid ?? asc.longitude)))
        throw new Error('Calculate the natal Ascendant before running AI Prediction.');
      const natalAscSign = Number.isInteger(Number(asc.sn)) ? Number(asc.sn) :
        Math.floor((((Number(asc.sid ?? asc.longitude) % 360) + 360) % 360) / 30);
      const bDate = window.BIRTH?.date || new Date();
      const targetDate = PREDICTIONS_UI.currentStartDate || new Date();
      const age = targetDate.getFullYear() - bDate.getFullYear();

      const dashaInfo = window.PREDICTION_FORECASTING ? window.PREDICTION_FORECASTING.getCurrentDashaInfo(targetDate) : null;
      const transitJupiter = d1.Jupiter || {};

      const planetsArr = Object.entries(d1).map(([name, data]) => {
        const deg = Number(data.sid ?? data.longitude ?? 0);
        const signIndex = Math.floor((((deg % 360) + 360) % 360) / 30);
        return {
          name,
          degree: deg,
          longitude: deg,
          sn: signIndex,
          signIndex,
          house: ((signIndex - natalAscSign + 12) % 12) + 1,
          sign: data.sign || "",
          isRetrograde: !!data.isRetrograde
        };
      });

      const inputData = {
        planets: planetsArr,
        planetMap: d1,
        asc: asc,
        age,
        dashaInfo,
        transitPlanets: d1, // Actually we should pass current transit if different
        birthDate: bDate,
        natalJupiterSign: window.BIRTH_PLANETS?.Jupiter?.signIndex || 0,
        natalRahuSign: window.BIRTH_PLANETS?.Rahu?.signIndex || 0
      };

      html += window.AI_PREDICTION.generateHTMLReport(inputData);
      if(window.NATAL_HOUSE_SYNTHESIS && window.BIRTH_PLANETS && window.BIRTH_ASC){
        const n=window.NATAL_HOUSE_SYNTHESIS;
        const dasha=[["Mahadasha",dashaInfo?.mahadasha],["Antardasha",dashaInfo?.antardasha],["Pratyantar",dashaInfo?.pratyantar]].filter(x=>x[1]).map(x=>({level:x[0],lord:x[1].lord||x[1]}));
        html += n.render(n.evaluate({planets:window.BIRTH_PLANETS,asc:window.BIRTH_ASC},{dasha}));
      }
    } else if (mode === 'step2step') {
      const d1 = window.CURRENT_PLANETARY_POSITIONS || {};
      const asc = window.CURRENT_ASCENDANT || 0;
      const houses = window.CURRENT_HOUSES || {};
      const birthDate = window.BIRTH?.date || new Date();
      if (window.STEP2STEP_PANCHANG) {
        html += window.STEP2STEP_PANCHANG.analyze(d1, asc, houses, birthDate, window.BIRTH);
      } else {
        html += `<div class="pred-item">Error: step2step_panchang.js module not found</div>`;
      }
      // Live 12-step prediction method on the birth chart (+ deities), step_by_step_ext.js / deity_ext.js
      try {
        if (window.STEP_BY_STEP_EXT && window.BIRTH_PLANETS && window.BIRTH_ASC) {
          html += window.STEP_BY_STEP_EXT.renderForStepsPanel({ planets: window.BIRTH_PLANETS, asc: window.BIRTH_ASC, dasha: (() => { try { const di = window.PREDICTION_FORECASTING ? window.PREDICTION_FORECASTING.getCurrentDashaInfo(new Date()) : null; return { md: di?.mahadasha?.lord, ad: di?.antardasha?.lord }; } catch (e) { return {}; } })() });
          if (window.DEITY_EXT) html += window.DEITY_EXT.renderForPanel({ planets: window.BIRTH_PLANETS, asc: window.BIRTH_ASC });
        }
      } catch (s2sErr) { console.error('Step-by-step ext failed:', s2sErr); }
    } else if (mode === 'comprehensive') {
      const classicalFlatDB = [];
      if (window.ASTRO_KNOWLEDGE) {
        try {
          ['planet_in_house', 'planet_in_sign', 'nakshatra', 'yogas'].forEach(cat => {
            if (window.ASTRO_KNOWLEDGE[cat]) {
              Object.keys(window.ASTRO_KNOWLEDGE[cat]).forEach(k => {
                classicalFlatDB.push({ topic: cat + '_' + k, text: window.ASTRO_KNOWLEDGE[cat][k] });
              });
            }
          });
        } catch (e) { }
      }

      const dbMap = {
        "Tushar Roy": { data: window.TUSHAR_DB || [], color: '#FFAAEE' },
        "Saral Jyotish": { data: window.SARAL_JYOTISH_DB || [], color: 'var(--amber)' },
        "Astro Pathshala": { data: window.ASTRO_PATHSHALA_DB || [], color: 'var(--cyan)' },
        "Arun Pandit": { data: window.ARUN_PANDIT_DB || [], color: '#FF9933' },
        "Astrology Made Easy": { data: window.ASTROLOGY_MADE_EASY_DB || [], color: '#44FF88' },
        "BNN": { data: window.BNN_DB || [], color: 'var(--rose)' },
        "Kaalpurush Astrology": { data: window.KAALPURUSH_ASTROLOGY_DB || [], color: '#00FF88' },
        "Tathastu Anubhav": { data: window.TATHASTU_ANUBHAV_DB || [], color: '#44AAFF' },
        "The Professor": { data: window.THE_PROFESSOR_DB || [], color: '#FF3344' },
        "Vedang Jyotish": { data: window.VEDANG_JYOTIS_BY_SHIV_SHARMA_DB || [], color: '#FFD700' },
        "Classical texts (ASTRO KNOWLEDGE)": { data: classicalFlatDB, color: '#f3f3f3' }
      };

      const d1 = window.CURRENT_PLANETARY_POSITIONS || {};
      const asc = window.CURRENT_ASCENDANT || 0;
      const houses = window.CURRENT_HOUSES || {};

      const generatedHTML = window.GENERIC_ANALYZER.analyzeComprehensive(dbMap, d1, houses, asc, null);
      html += window.makeEditable('comprehensive_master', generatedHTML);
    } else if (mode === 'saral') {
      const dbMap = { "Saral Jyotish": { data: window.SARAL_JYOTISH_DB || [], color: 'var(--amber)' } };
      const generatedHTML = window.GENERIC_ANALYZER.analyzeComprehensive(dbMap, window.CURRENT_PLANETARY_POSITIONS || window.BIRTH_PLANETS || {}, window.CURRENT_HOUSES || {}, window.CURRENT_ASCENDANT || 0, null);
      html += window.makeEditable('saral_jyotish', generatedHTML);
    } else if (mode === 'astro') {
      const dbMap = { "Astro Pathshala": { data: window.ASTRO_PATHSHALA_DB || [], color: 'var(--cyan)' } };
      const generatedHTML = window.GENERIC_ANALYZER.analyzeComprehensive(dbMap, window.CURRENT_PLANETARY_POSITIONS || window.BIRTH_PLANETS || {}, window.CURRENT_HOUSES || {}, window.CURRENT_ASCENDANT || 0, null);
      html += window.makeEditable('astro_jyotish', generatedHTML);
    } else if (mode === 'arun_pandit') {
      const dbMap = { "Arun Pandit": { data: window.ARUN_PANDIT_DB || [], color: '#FF9933' } };
      const generatedHTML = window.GENERIC_ANALYZER.analyzeComprehensive(dbMap, window.CURRENT_PLANETARY_POSITIONS || window.BIRTH_PLANETS || {}, window.CURRENT_HOUSES || {}, window.CURRENT_ASCENDANT || 0, null);
      html += window.makeEditable('arun_pandit_db', generatedHTML);
    } else if (mode === 'astrology_made_easy') {
      const dbMap = { "Astrology Made Easy": { data: window.ASTROLOGY_MADE_EASY_DB || [], color: '#44FF88' } };
      const generatedHTML = window.GENERIC_ANALYZER.analyzeComprehensive(dbMap, window.CURRENT_PLANETARY_POSITIONS || window.BIRTH_PLANETS || {}, window.CURRENT_HOUSES || {}, window.CURRENT_ASCENDANT || 0, null);
      html += window.makeEditable('astro_made_easy_db', generatedHTML);
    } else if (mode === 'kaalpurush') {
      const dbMap = { "Kaalpurush Astrology": { data: window.KAALPURUSH_ASTROLOGY_DB || [], color: '#00FF88' } };
      const generatedHTML = window.GENERIC_ANALYZER.analyzeComprehensive(dbMap, window.CURRENT_PLANETARY_POSITIONS || window.BIRTH_PLANETS || {}, window.CURRENT_HOUSES || {}, window.CURRENT_ASCENDANT || 0, null);
      html += window.makeEditable('kaalpurush_db', generatedHTML);
    } else if (mode === 'tathastu') {
      const dbMap = { "Tathastu Anubhav": { data: window.TATHASTU_ANUBHAV_DB || [], color: '#44AAFF' } };
      const generatedHTML = window.GENERIC_ANALYZER.analyzeComprehensive(dbMap, window.CURRENT_PLANETARY_POSITIONS || window.BIRTH_PLANETS || {}, window.CURRENT_HOUSES || {}, window.CURRENT_ASCENDANT || 0, null);
      html += window.makeEditable('tathastu_db', generatedHTML);
    } else if (mode === 'professor') {
      const dbMap = { "The Professor": { data: window.THE_PROFESSOR_DB || [], color: '#FF3344' } };
      const generatedHTML = window.GENERIC_ANALYZER.analyzeComprehensive(dbMap, window.CURRENT_PLANETARY_POSITIONS || window.BIRTH_PLANETS || {}, window.CURRENT_HOUSES || {}, window.CURRENT_ASCENDANT || 0, null);
      html += window.makeEditable('professor_db', generatedHTML);
    } else if (mode === 'vedang') {
      const dbMap = { "Vedang Jyotish": { data: window.VEDANG_JYOTIS_BY_SHIV_SHARMA_DB || [], color: '#FFD700' } };
      const generatedHTML = window.GENERIC_ANALYZER.analyzeComprehensive(dbMap, window.CURRENT_PLANETARY_POSITIONS || window.BIRTH_PLANETS || {}, window.CURRENT_HOUSES || {}, window.CURRENT_ASCENDANT || 0, null);
      html += window.makeEditable('vedang_db', generatedHTML);
    } else if (mode === 'hora') {
      // Hora System Analysis: D-2 Parashari Hora, Labh Mandook / Parakram /
      // Sanchay wealth variants, Surya-Chandra court, Kaal Hora at birth,
      // Mathematical Hora Lagna (D1/D3/D9/D12), and Dasha-Hora interpretation.
      await showProgress('Computing Hora System Analysis...');
      if (!current()) return;
      if (window.HORA_ANALYSIS && typeof window.HORA_ANALYSIS.getFullReport === 'function') {
        try {
          const horaReport = window.HORA_ANALYSIS.getFullReport();
          html += `<div class="pred-item">${window.HORA_ANALYSIS.renderHTML(horaReport)}</div>`;
        } catch (err) {
          html += `<div class="pred-item"><div class="pred-title">⚠️ Hora Analysis Error</div><div class="pred-detail">${err.message}</div></div>`;
        }
      } else {
        html += `<div class="pred-item"><div class="pred-title">⚠️ hora_analysis.js module not found</div><div class="pred-detail">Make sure src/predictions/logic/hora_analysis.js is included in index.html before predictions_ui.js.</div></div>`;
      }
    } else if (mode.startsWith('classical_')) {
      await showProgress('Generating classical source predictions...');
      if (!current()) return;
      if (!window.CLASSICAL_SOURCES) {
        html += `<div class="pred-item"><div class="pred-title">⚠️ Classical source module not found</div><div class="pred-detail">Make sure src/predictions/logic/classical_sources.js is included in index.html.</div></div>`;
      } else {
        const dashaInfo = (mode === 'classical_laghu' || mode === 'classical_gochar') && window.PREDICTION_FORECASTING
          ? window.PREDICTION_FORECASTING.getCurrentDashaInfo(targetDate)
          : null;
        const report = window.CLASSICAL_SOURCES.generate(mode, {
          planets: window.BIRTH_PLANETS,
          ascendant: window.BIRTH_ASC,
          dashaInfo: dashaInfo,
          transitPlanets: mode === 'classical_gochar' && typeof getPos === 'function'
            ? getPos(targetDate)
            : null,
          currentDate: targetDate
        });
        html += window.CLASSICAL_SOURCES.renderHTML(report);
      }
    } else {
      await showProgress('Loading forecasting modules...');
      if (!current()) return;
      html += renderDailyCombinationsSection(targetDate);

      // 1. CURRENT DASHA INFO
      const dashaInfo = PREDICTION_FORECASTING.getCurrentDashaInfo(targetDate);
      html += renderCurrentDashaSection(dashaInfo);

      // 1.1 DASHA AVASTHA (27) + RASHI-TULYA NAVAMSHA + GOCHAR AVASTHA
      if (window.DASHA_AVASTHA) {
        try {
          html += window.DASHA_AVASTHA.renderDashaSection(dashaInfo);
          html += window.DASHA_AVASTHA.renderRashiTulyaSection();
          html += window.DASHA_AVASTHA.renderGocharSection(targetDate);
        } catch (e) { console.warn('Dasha Avastha section failed:', e); }
      }

      // 1.15 KARMA (10th) / SANGHATIKA (16th) NAKSHATRA: dasha lens + current transits
      if (window.KARMA_NAK_EXT) {
        try {
          html += window.KARMA_NAK_EXT.renderForecast({
            natalPlanets: window.BIRTH_PLANETS, natalAsc: window.BIRTH_ASC,
            transitPlanets: (typeof getPos === 'function') ? getPos(targetDate) : null,
            mahaLord: dashaInfo?.mahadasha?.lord, adLord: dashaInfo?.antardasha?.lord
          });
        } catch (e) { console.warn('Karma/Sanghatika forecast section failed:', e); }
      }

      // 1.2 GOLDEN / DIFFICULT PERIODS (navamsha-year progression)
      if (window.NAVAMSHA_YEARS) {
        try { html += window.NAVAMSHA_YEARS.renderSection(birthDate, targetDate); }
        catch (e) { console.warn('Navamsha year progression failed:', e); }
      }

      await showProgress('Projecting Dasha Timeline...');
      if (!current()) return;
      // 2. UPCOMING DASHA CHANGES
      const dashaTimeline = PREDICTION_FORECASTING.projectDashaTimeline(
        PREDICTIONS_UI.currentStartDate,
        PREDICTIONS_UI.currentEndDate
      );
      html += renderDashaTimelineSection(dashaTimeline);

      await showProgress('Calculating Optimal Dates...');
      if (!current()) return;
      // 3. SUGGESTED OPTIMAL DATES
      const optimalDates = PREDICTION_FORECASTING.suggestOptimalDates('remedy', 90);
      html += renderOptimalDatesSection(optimalDates);

      await showProgress('Analyzing House Placements...');
      if (!current()) return;
      // 4. MULTI-CHART ANALYSIS
      const analysis = PREDICTION_ANALYSIS.getPlanetsInHouses();
      html += renderMultiChartAnalysisSection(analysis);

      // 4.1 DETAILED PLANETARY KNOWLEDGE
      await showProgress('Fetching Detailed Planetary Insights...');
      if (!current()) return;
      html += renderAstrologyKnowledgeSection();

      // 4.5 NATAL DEGREES & DIVISIONAL DATA
      await showProgress('Calculating Natal Degrees & Varga Data...');
      if (!current()) return;
      html += renderNatalDegreesSection();

      // 5. VARSHAPHALA (ANNUAL)
      if (window.VARSHAPHALA) {
        await showProgress(`Calculating Varshaphala (Solar Return ${solarYear})...`);
      if (!current()) return;
        const vChart = window.VARSHAPHALA.castAnnualChart(solarYear);
        if (vChart) {
          html += renderVarshaphalaSection(vChart);

          const chkSahams = document.getElementById('chkCalculateSahams');
          if (chkSahams && chkSahams.checked && window.CALCULATE_SAHAMS) {
            await showProgress('Calculating Tajaka Sahams (Annual)...');
      if (!current()) return;
            const vPlanets = {};
            Object.entries(vChart.planets).forEach(([k, v]) => { if (v && v.sid !== undefined) vPlanets[k] = v.sid; });
            const vAsc = vChart.asc.sid;
            const isDay = (vChart.planets.Sun.house >= 7);
            const vSahams = window.CALCULATE_SAHAMS(vPlanets, vAsc, isDay, vChart.houses);
            html += `<h4 style="color:var(--cyan);margin-top:15px;margin-left:10px;">Annual Tajaka Sahams (${solarYear})</h4>`;
            html += renderSahamsSection(vSahams, isDay);
            window.BIRTH_SAHAMS = vSahams;
          }
        }
      }
      /**
       * Analyze Rajyogas and Rajyoga Bhanga (Breakage)
       * Based on Parashari principles (Kendra-Trikona lords, Neecha Bhanga, Kemadruma, etc.)
       */
      function analyzeRajyogasAndBhanga(planets, ascendant) {
        if (!planets || !ascendant) return '<div class="pred-item">Insufficient chart data for Yoga analysis.</div>';

        const ascSn = ascendant.sn !== undefined ? ascendant.sn : Math.floor(ascendant.longitude / 30);
        const LORDS = (window.ASTRO_CONSTANTS && window.ASTRO_CONSTANTS.SIGN_LORDS)
          ? window.ASTRO_CONSTANTS.SIGN_LORDS
          : ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
        const SIGNS = (window.ASTRO_CONSTANTS && window.ASTRO_CONSTANTS.SIGNS)
          ? window.ASTRO_CONSTANTS.SIGNS
          : ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];

        // Helper: Get planet's sign index
        const getSign = (p) => {
          if (!planets[p]) return -1;
          return planets[p].sn !== undefined ? planets[p].sn : Math.floor((planets[p].longitude || planets[p].sid) / 30);
        };

        // Helper: Get house of a planet
        const getHouse = (p) => {
          if (!planets[p]) return -1;
          const pSn = getSign(p);
          return ((pSn - ascSn + 12) % 12) + 1;
        };

        // 1. Identify Kendra (1,4,7,10) and Trikona (1,5,9) Lords
        const kendraLords = [LORDS[ascSn], LORDS[(ascSn + 3) % 12], LORDS[(ascSn + 6) % 12], LORDS[(ascSn + 9) % 12]];
        const trikonaLords = [LORDS[ascSn], LORDS[(ascSn + 4) % 12], LORDS[(ascSn + 8) % 12]];

        // Union of Kendra & Trikona lords (Rajyoga Lords)
        const rajyogaLordSet = new Set([...kendraLords, ...trikonaLords]);

        // Check if Rajyoga Lords are in Kendra/Trikona or mutually aspecting each other
        let rajyogas = [];
        let rajyogaDetails = [];

        rajyogaLordSet.forEach(lord => {
          const lordSign = getSign(lord);
          const lordHouse = ((lordSign - ascSn + 12) % 12) + 1;
          if (lordHouse === 1 || lordHouse === 4 || lordHouse === 5 || lordHouse === 7 || lordHouse === 9 || lordHouse === 10) {
            rajyogas.push(`${lord} in H${lordHouse} (${SIGNS[lordSign]})`);
            rajyogaDetails.push(`${lord} (${SIGNS[lordSign]}) in H${lordHouse} — forms a potent ${lordHouse === 1 ? 'Vimala' : lordHouse === 4 ? 'Shash' : lordHouse === 5 ? 'Bhadra' : 'Rajyoga'}`);
          }
        });

        // Mutual aspect between Rajyoga Lords
        const rajPairs = [];
        const rajyogaLordArray = Array.from(rajyogaLordSet);
        for (let i = 0; i < rajyogaLordArray.length; i++) {
          for (let j = i + 1; j < rajyogaLordArray.length; j++) {
            const l1 = rajyogaLordArray[i], l2 = rajyogaLordArray[j];
            const h1 = getHouse(l1), h2 = getHouse(l2);
            if (h1 === 7 - h2 || Math.abs(h1 - h2) === 4 || Math.abs(h1 - h2) === 8) {
              rajPairs.push(`${l1} (H${h1}) aspects ${l2} (H${h2})`);
              rajyogaDetails.push(`Mutual aspect between Rajyoga Lords ${l1} and ${l2}: Creates a powerful Rajyoga.`);
            }
          }
        }

        // 2. Neecha Bhanga Rajayoga (Cancellation of Debilitation)
        const exaltations = { Sun: 10, Moon: 33, Mars: 298, Mercury: 165, Jupiter: 95, Venus: 357, Saturn: 200 };
        const debilitations = { Sun: 190, Moon: 213, Mars: 118, Mercury: 345, Jupiter: 275, Venus: 177, Saturn: 20 };
        const signDegBounds = (deg) => {
          const sign = Math.floor(deg / 30);
          const d = deg % 30;
          return { sign, d };
        };

        let neechaBhanga = [];
        for (const [p, ex] of Object.entries(exaltations)) {
          const pData = planets[p];
          if (!pData) continue;
          const pLon = pData.sid !== undefined ? pData.sid : pData.longitude;
          const deb = debilitations[p];
          const isDebilitated = Math.abs((pLon - deb + 360) % 360) < 1.5;

          if (isDebilitated) {
            // Check if lord of sign where planet is debilitated is in Kendra/Trikona
            const debSignIdx = Math.floor(pLon / 30);
            const debSignLord = LORDS[debSignIdx];
            const debLordPos = getSign(debSignLord);
            const debLordHouse = ((deblordPos - ascSn + 12) % 12) + 1;

            if ([1, 4, 5, 7, 9, 10].includes(deblordHouse)) {
              neechaBhanga.push(`${p} debilitated but lord ${debSignLord} in H${deblordHouse} — Neecha Bhanga Rajyoga formed.`);
            } else {
              // Also check if planet conjuncts its exaltation lord
              const exaltLord = LORDS[Math.floor(ex / 30)];
              const exaltLordSign = getSign(exaltLord);
              if (exaltLordSign === debSignIdx) {
                neechaBhanga.push(`${p} debilitated but conjunct its exaltation lord ${exaltLord} — Neecha Bhanga Rajyoga formed.`);
              } else {
                neechaBhanga.push(`${p} debilitated: No Neecha Bhanga — permanent weakness.`);
              }
            }
          }
        }

        // 3. Kemadruma Yoga & Bhanga
        const moonSign = getSign('Moon');
        const moonHouse = ((moonSign - ascSn + 12) % 12) + 1;
        let planetsAdjacent = false;
        const adjHouses = [((moonHouse - 2 + 12) % 12) + 1, ((moonHouse + 0) % 12) + 1, ((moonHouse + 2) % 12) + 1];
        for (const p of ['Sun', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']) {
          if (getHouse(p) !== -1 && adjHouses.includes(getHouse(p))) planetsAdjacent = true;
        }
        const kemadruma = !planetsAdjacent;

        let kemadrumaBhanga = false;
        // Kemadruma Bhanga if Moon is with another planet or aspected by Jupiter/Venus
        const moonConjunct = Object.keys(planets).some(p => p !== 'Moon' && getSign(p) === moonSign && getHouse(p) === moonHouse);
        const jupiterAspect = Math.abs(getSign('Jupiter') - moonSign) % 12 === 4 || Math.abs(getSign('Jupiter') - moonSign) % 12 === 8;
        const venusAspect = Math.abs(getSign('Venus') - moonSign) % 12 === 4 || Math.abs(getSign('Venus') - moonSign) % 12 === 8;

        if (kemadruma && (moonConjunct || jupiterAspect || venusAspect)) {
          kemadrumaBhanga = true;
        }

        // 4. Raja Yoga Bhanga (Breakage) — Mainly due to malefic influence on Kendra/Trikona lords or their houses
        let rajyogaBhanga = [];
        rajyogaLordArray.forEach(lord => {
          const lordHouse = getHouse(lord);
          // If lord is in Dusthana (6,8,12)
          if ([6, 8, 12].includes(lordHouse)) {
            rajyogaBhanga.push(`${lord} in H${lordHouse} (Dusthana) — weakens/breaks the Rajyoga potential.`);
          }
          // If lord is combust (within 10° of Sun)
          const lordLon = planets[lord] ? (planets[lord].sid || planets[lord].longitude) : 0;
          const sunLon = planets.Sun ? (planets.Sun.sid || planets.Sun.longitude) : 0;
          if (Math.abs((lordLon - sunLon + 360) % 360) < 10) {
            rajyogaBhanga.push(`${lord} is combust — its power is diminished, breaking the Rajyoga.`);
          }
          // If lord is debilitated
          const lordDeg = lordLon % 30;
          const debDeg = debilitations[lord] % 30;
          if (Math.abs(lordDeg - debDeg) < 1.5) {
            rajyogaBhanga.push(`${lord} is debilitated — breaks the yoga.`);
          }
        });

        // Also check if any house representing Kendra/Trikona is afflicted by malefics in Dusthana
        const kendraHouses = [1, 4, 7, 10];
        const trikonaHouses = [1, 5, 9];
        const dusthanaHouses = [6, 8, 12];
        const malefics = ['Mars', 'Saturn', 'Rahu', 'Ketu', 'Sun'];
        for (let h of [...kendraHouses, ...trikonaHouses]) {
          const signIdx = (ascSn + h - 1) % 12;
          const planetsInHouse = Object.keys(planets).filter(p => getSign(p) === signIdx);
          const maleficsInHouse = planetsInHouse.filter(p => malefics.includes(p));
          if (maleficsInHouse.length > 0) {
            rajyogaBhanga.push(`Malefics (${maleficsInHouse.join(',')}) in H${h} (${SIGNS[signIdx]}) — weakens the Rajyoga of that house.`);
          }
        }

        // 5. Build HTML Output
        let html = `<div class="pred-item" style="border-left: 3px solid var(--gold); margin-top:20px;">
    <div class="pred-title" style="color:var(--gold); font-size:14px; text-align:center;">👑 Rajyoga & Rajyoga Bhanga Analysis</div>
    <div style="font-size:10px; color:var(--muted); text-align:center; margin-bottom:10px;">Classical Parashari Principles: Kendra-Trikona Lords, Neecha Bhanga, Kemadruma</div>
  `;

        // Rajyogas Found
        html += `<div style="background:rgba(255,215,0,0.05); border:1px solid rgba(255,215,0,0.2); border-radius:8px; padding:10px; margin-bottom:15px;">
    <div style="color:var(--gold); font-size:11px; font-weight:bold; margin-bottom:8px;">✨ Detected Rajyogas</div>`;
        if (rajyogas.length === 0 && rajPairs.length === 0 && neechaBhanga.length === 0 && !kemadrumaBhanga) {
          html += `<div style="font-size:10px; color:var(--muted);">No strong Rajyogas detected from Kendra-Trikona lords.</div>`;
        } else {
          if (rajyogas.length > 0) html += `<div style="margin-bottom:6px;"><strong>Kendra/Trikona Lords:</strong> ${rajyogas.join(', ')}</div>`;
          if (rajPairs.length > 0) html += `<div style="margin-bottom:6px;"><strong>Mutual Aspects:</strong> ${rajPairs.join(', ')}</div>`;
          if (neechaBhanga.length > 0) html += `<div style="margin-bottom:6px;"><strong>Neecha Bhanga Rajyoga:</strong><br/>${neechaBhanga.join('<br/>')}</div>`;
          if (kemadrumaBhanga) html += `<div><strong>Kemadruma Bhanga:</strong> Kemadruma averted by conjunction/benefic aspect — Rajyoga potential activated.</div>`;
        }
        html += `</div>`;

        // Rajyoga Bhanga (Breakage)
        html += `<div style="background:rgba(255,68,68,0.05); border:1px solid rgba(255,68,68,0.2); border-radius:8px; padding:10px; margin-bottom:15px;">
    <div style="color:var(--rose); font-size:11px; font-weight:bold; margin-bottom:8px;">⚠️ Rajyoga Bhanga (Breakage Factors)</div>`;
        if (rajyogaBhanga.length === 0 && !kemadruma) {
          html += `<div style="font-size:10px; color:var(--muted);">No significant breakage factors observed. Rajyogas are likely to manifest fully.</div>`;
        } else {
          if (rajyogaBhanga.length > 0) html += `<div>${rajyogaBhanga.join('<br/>')}</div>`;
          if (kemadruma && !kemadrumaBhanga) html += `<div><strong>Kemadruma Yoga:</strong> Moon is isolated with no planets 2 houses away. This nullifies many Rajyogas.</div>`;
        }
        html += `</div></div>`;

        return html;
      }
      // 6. SPECIALIZED KARRA ANALYSIS (Career & Marriage)
      if (window.KARRA_ANALYSIS) {
        await showProgress('Performing Specialized Predictions...');
      if (!current()) return;
        const d1 = window.CURRENT_PLANETARY_POSITIONS || {};
        const asc = window.CURRENT_ASCENDANT || 0;
        const nakshatras = {};
        if (window.getNakshatra) {
          Object.entries(d1).forEach(([p, v]) => { if (v && v.longitude !== undefined) nakshatras[p] = window.getNakshatra(v.longitude); });
          nakshatras.Ascendant = window.getNakshatra(asc);
        }

        const career = window.KARRA_ANALYSIS.getCareerPromise(d1, asc, nakshatras);
        if (career) html += renderKarraCareerSection(career);

        const age = targetDate.getFullYear() - birthDate.getFullYear();
        const timing = window.KARRA_ANALYSIS.getMarriageTiming(birthDate, window.BIRTH_ASC?.sn || 0, age);
        if (timing) html += renderMarriageTimingSection(timing);
      }

      // 7. SUDARSHAN CHAKRA INFO   
      if (window.SUDARSHAN_CHAKRA && typeof window.SUDARSHAN_CHAKRA.renderChakraSection === 'function' && window.BIRTH_PLANETS && window.BIRTH_ASC) {
        const sudarshanTransit = (typeof getPos === 'function') ? getPos(targetDate) : null;
        const sudarshanNatalData = window.SUDARSHAN_CHAKRA.getChakraData(window.BIRTH_PLANETS, window.BIRTH_ASC);
        const sudarshanTransitData = sudarshanTransit ? window.SUDARSHAN_CHAKRA.getTransitChakraData(window.BIRTH_PLANETS, window.BIRTH_ASC, sudarshanTransit) : null;
        const sudarshanChartConfigs = window.SUDARSHAN_CHAKRA.getChartConfigs(window.BIRTH_PLANETS, window.BIRTH_ASC, sudarshanTransit);
        // Drawn in its own pass below (after the HTML is in the DOM), independent
        // of the gochar/kp-only chart draw loop, since this section renders for
        // every mode.
        window.__sudarshanChartConfigs = sudarshanChartConfigs;
        window.__sudarshanCombinedDraw = { natalPlanets: window.BIRTH_PLANETS, natalAsc: window.BIRTH_ASC };
        html += window.SUDARSHAN_CHAKRA.renderChakraSection(sudarshanNatalData, sudarshanTransitData, sudarshanChartConfigs);
      } else {
        html += renderSudarshanChakraInfoSection();
      }

      // Agent 8: source-bounded Kalachakra and Sarvatobhadra reference panels.
      if (window.KALACHAKRA_ENGINE && window.SARVATOBHADRA_REFERENCE && window.BIRTH_PLANETS?.Moon) {
        html += renderAgent8TimingReferenceSection(window.BIRTH_PLANETS.Moon);
      }
    }

    // Check Natal Sahams (Only if explicitly checked and NOT already rendered in Varshaphala above)
    const chkSahams = document.getElementById('chkCalculateSahams');
    const isTushar = (mode === 'tushar');
    if (isTushar && window.CALCULATE_SAHAMS) {
      // In Tushar mode, we already handled Varshaphala Sahams potentially? 
      // No, let's keep Tushar mode simple or integrated.
    }

    await showProgress('Rendering Prediction Dashboard...');
    if (!current()) return;
    content.innerHTML = window.I18N ? window.I18N.t(html) : html;
    if(reportMount&&current())reportMount();
    if(mode==='gochar')content.querySelector('[data-a124-open]')?.addEventListener('click',async()=>{const sel=document.getElementById('predictionModeSel');if(!sel)return;sel.value='report_center';await updatePredictionsDisplay();content.querySelector('[data-a68-section="gochar"]')?.click();});
    if(strengthMount&&current())strengthMount();
    if(yogaMount&&current())yogaMount();
    if(lifetimeMount&&current())lifetimeMount();
    window.NATAL_HOUSE_SYNTHESIS?.bind?.(content);
    clearProgress();
    // Step-by-Step charts are rendered only AFTER their HTML is committed.
    // The older timer could expire during awaited report construction, leaving
    // D1/D9/D10/Indu/Arudha and rotated charts visibly empty.
    if (mode === 'step2step' && typeof window.drawDChart === 'function') {
      for (const cfg of (window.__step2stepKeyCharts || []).concat(window.__step2stepRotatedCharts || [])) {
        const cv = document.getElementById(cfg.id);
        if (!cv) { console.warn('Step2Step canvas missing:', cfg.id); continue; }
        try {
          window.drawDChart(cfg.id, {planets:cfg.data.planets, asc:cfg.data.asc, showAspects:true});
          cv.dataset.drawn='1';
        } catch(e) {
          console.error('Step2Step chart failed:', cfg.data.name || cfg.id, e);
        }
      }
      window.__step2stepKeyCharts = null;
      window.__step2stepRotatedCharts = null;
    }
    // The KP foundation starts collapsed; draw its canvases when a tab/detail opens.
    if (mode === 'kp') {
      content.querySelectorAll('details.kp-workflow-block').forEach(el => {
        el.addEventListener('toggle', () => window.requestAnimationFrame?.(window.kpRedrawVisibleCharts));
      });
    } else {
      PREDICTIONS_UI.kpChartConfigs = null;
    }
    // Gochar & KP modes draw their D1/D9/Transit/Rashi-Tulya/Moon canvases now that
    // the <canvas> elements exist in the DOM (chart drawing needs real DOM nodes).
    if ((mode === 'gochar' || mode === 'kp') && gocharChartConfigsToRender && typeof drawDChart === 'function') {
      gocharChartConfigsToRender.forEach(cfg => {
        const c = document.getElementById(cfg.canvasId);
        if (mode === 'kp' && (!c || !c.getClientRects().length || !c.getBoundingClientRect().width)) return;
        try { drawDChart(cfg.canvasId, { planets: cfg.planets, asc: cfg.asc }); } catch (dErr) { console.error('Gochar chart draw failed:', cfg.canvasId, dErr); }
      });
    }
    // Sudarshan Chakra Chart draws independently of mode (it renders for every
    // mode as section 7 above), so it gets its own pass rather than piggybacking
    // on the gochar/kp-only loop above.
    if (window.__sudarshanChartConfigs && typeof drawDChart === 'function') {
      window.__sudarshanChartConfigs.forEach(cfg => {
        try { drawDChart(cfg.canvasId, { planets: cfg.planets, asc: cfg.asc }); } catch (dErr) { console.error('Sudarshan chart draw failed:', cfg.canvasId, dErr); }
      });
      window.__sudarshanChartConfigs = null;
    }
    // Combined single Sudarshan Chakra chart (three lagnas on one wheel).
    if (window.__sudarshanCombinedDraw && window.SUDARSHAN_CHAKRA && typeof window.SUDARSHAN_CHAKRA.drawCombinedChart === 'function') {
      try {
        window.SUDARSHAN_CHAKRA.drawCombinedChart('sudarshanCombinedCanvas', window.__sudarshanCombinedDraw.natalPlanets, window.__sudarshanCombinedDraw.natalAsc);
      } catch (dErr) { console.error('Combined Sudarshan chart draw failed:', dErr); }
      window.__sudarshanCombinedDraw = null;
    }
    // Varshaphala (Solar Return) chart(s) — previously drawn via a fixed-delay
    // setTimeout() inside renderVarshaphalaSection(), which could fire before
    // content.innerHTML below had actually inserted the canvas into the DOM
    // (there are several more awaited showProgress()/analysis steps between
    // that section being built and this assignment), silently leaving the
    // chart blank. Queued instead and drawn here, guaranteed after the DOM
    // update, exactly like every other chart in this pass.
    if (window.__varshaphalaChartQueue && window.__varshaphalaChartQueue.length && typeof drawChartInPredictionPanel === 'function') {
      window.__varshaphalaChartQueue.forEach(q => {
        try { drawChartInPredictionPanel(q.canvasId, q.planets, q.asc); } catch (dErr) { console.error('Varshaphala chart draw failed:', q.canvasId, dErr); }
      });
      window.__varshaphalaChartQueue = [];
    }
    // Marriage-timing (SCD) mini Sudarshan Chakra chart — same fixed-delay
    // setTimeout race condition as Varshaphala above, fixed the same way.
    if (window.__scChartDraw && typeof drawSudarshanChakraInPanel === 'function') {
      try { drawSudarshanChakraInPanel(window.__scChartDraw.canvasId, window.__scChartDraw.planets, window.__scChartDraw.asc); } catch (dErr) { console.error('SCD mini chart draw failed:', dErr); }
      window.__scChartDraw = null;
    }
    console.log('✅ Predictions display updated');
  } catch (err) {
    if (!current()) return;
    clearProgress();
    console.error('❌ Error updating predictions:', err);
    content.innerHTML = `<div class="pred-item"><div class="pred-title">⚠️ Error</div><div class="pred-detail">${err.message}</div></div>`;
  }
}

/**
 * Render current dasha information section
 */
function renderCurrentDashaSection(dashaInfo) {
  if (!dashaInfo) return '';

  const chkKhar = document.getElementById('chkMarkKharDasha');
  const showKhar = chkKhar && chkKhar.checked;
  let kharPlanets = [];
  if (showKhar && window.NAVAMSHA_ANALYSIS && window.BIRTH_PLANETS && window.BIRTH_ASC) {
    const nd = window.NAVAMSHA_ANALYSIS.calculate(window.BIRTH_PLANETS, window.BIRTH_ASC);
    kharPlanets = [nd.Khar64Lord, nd.Khar64Lord_Asc, nd.Khar22Lord].filter(x => x);
    const signLords = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
    let ashtamSignIndex = (window.BIRTH_ASC.signIndex + 7) % 12;
    let randhreshvara = signLords[ashtamSignIndex] || null;
    if (randhreshvara) kharPlanets.push(randhreshvara);
  }

  const getKharBadge = (lord) => {
    if (!lord || !showKhar) return '';
    if (kharPlanets.includes(lord)) {
      return ` <span style="background:#ff4757; color:white; font-size:7px; padding:1px 3px; border-radius:2px; vertical-align:middle; margin-left:3px;" title="Khar/Ashtam Planet Effect">⚠️ KHAR</span>`;
    }
    return '';
  };

  const formatDays = (days) => {
    if (days === undefined || days === null) return 'N/A';
    if (days < 30) return `${days} days`;
    if (days < 365) {
      const m = Math.floor(days / 30.44);
      const d = Math.floor(days % 30.44);
      return `${m}m ${d}d`;
    }
    const y = Math.floor(days / 365.25);
    const m = Math.floor((days % 365.25) / 30.44);
    const d = Math.floor(days % 30.44);
    return `${y}y ${m}m ${d}d`;
  };

  const formatDate = (date) => {
    if (typeof date === 'string') return date;
    if (date instanceof Date) return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    return 'N/A';
  };

  return `
    <div class="pred-item">
      <div class="pred-title">📊 Current Dasha Status (Today)</div>
      <div class="pred-dasha">Vimshottari Cycle</div>
      <div class="pred-detail">
        <strong>Mahadasha:</strong> ${dashaInfo.mahadasha?.lord || 'N/A'} ${getKharBadge(dashaInfo.mahadasha?.lord)}
        <span style="float:right;font-family:'Courier New',monospace;font-size:9px;color:var(--muted);">
          ${formatDays(dashaInfo.daysRemainingInMD)} left
        </span>
      </div>
      <div class="pred-detail">
        <strong>Antardasha:</strong> ${dashaInfo.antardasha?.lord || 'N/A'} ${getKharBadge(dashaInfo.antardasha?.lord)}
        <span style="float:right;font-family:'Courier New',monospace;font-size:9px;color:var(--muted);">
          ${formatDays(dashaInfo.daysRemainingInAD)} left
        </span>
      </div>
      <div class="pred-detail">
        <strong>Pratyantar:</strong> ${dashaInfo.pratyantar?.lord || 'N/A'} ${getKharBadge(dashaInfo.pratyantar?.lord)}
      </div>
      <div class="pred-detail">
        <strong>Sukshma:</strong> ${dashaInfo.sukshma?.lord || 'N/A'} ${getKharBadge(dashaInfo.sukshma?.lord)}
      </div>
      <div class="pred-detail">
        <strong>Prana:</strong> ${dashaInfo.prana?.lord || 'N/A'} ${getKharBadge(dashaInfo.prana?.lord)}
      </div>
      ${dashaInfo.yogini ? `
        <div class="pred-dasha" style="margin-top:6px;">Yogini Dasha</div>
        <div class="pred-detail">
          <strong>Current:</strong> ${dashaInfo.yogini?.lord || 'N/A'}
        </div>
      ` : ''}
    </div>
  `;
}

/**
 * Render dasha timeline section (upcoming changes)
 */
function renderDashaTimelineSection(timeline) {
  if (!timeline || timeline.length === 0) {
    return `<div class="pred-item"><div class="pred-detail" style="color:var(--muted);">No dasha changes in selected period</div></div>`;
  }

  const chkKhar = document.getElementById('chkMarkKharDasha');
  const showKhar = chkKhar && chkKhar.checked;
  let kharPlanets = [];
  if (showKhar && window.NAVAMSHA_ANALYSIS && window.BIRTH_PLANETS && window.BIRTH_ASC) {
    const nd = window.NAVAMSHA_ANALYSIS.calculate(window.BIRTH_PLANETS, window.BIRTH_ASC);
    kharPlanets = [nd.Khar64Lord, nd.Khar64Lord_Asc, nd.Khar22Lord].filter(x => x);
    const signLords = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
    let ashtamSignIndex = (window.BIRTH_ASC.signIndex + 7) % 12;
    let randhreshvara = signLords[ashtamSignIndex] || null;
    if (randhreshvara) kharPlanets.push(randhreshvara);
  }

  const getKharBadge = (lord) => {
    if (!lord || !showKhar) return '';
    if (kharPlanets.includes(lord)) {
      return ` <span style="background:#ff4757; color:white; font-size:7px; padding:1px 3px; border-radius:2px; vertical-align:top; margin-left:3px;" title="Khar/Ashtam Planet Effect">⚠️ KHAR</span>`;
    }
    return '';
  };

  let html = '<div class="pred-item"><div class="pred-title">📅 Upcoming Dasha Changes</div>';

  timeline.slice(0, 8).forEach(event => {
    const dateStr = typeof event.startDate === 'string'
      ? event.startDate
      : event.startDate?.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' }) || 'N/A';

    const title = event.type === 'Mahadasha' ? '✦' : event.type === 'Antardasha' ? '◆' : '▪';

    html += `
      <div style="margin-top:8px;padding-top:6px;border-top:1px solid rgba(155,111,255,.15);">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-weight:700;font-size:10px;color:var(--text);">${title} ${event.lord}${getKharBadge(event.lord)}${window.DASHA_AVASTHA && event.lord ? window.DASHA_AVASTHA.badgeForLord(event.lord) : ''}</span>
          <span class="pred-date">${dateStr}</span>
        </div>
        ${event.significance ? `<div style="font-size:9px;color:var(--muted);margin-top:2px;">${event.significance}</div>` : ''}
      </div>
    `;
  });

  html += '</div>';
  return html;
}

/**
 * Render suggested optimal dates section
 */
function renderOptimalDatesSection(optimalDates) {
  if (!optimalDates || optimalDates.length === 0) {
    return `<div class="pred-item"><div class="pred-detail" style="color:var(--muted);">No optimal dates found</div></div>`;
  }

  let html = '<div class="pred-item"><div class="pred-title">✨ Suggested Optimal Dates</div>';

  optimalDates.slice(0, 5).forEach(dateObj => {
    const dateStr = dateObj.date instanceof Date
      ? dateObj.date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
      : dateObj.date;

    const score = Math.round(dateObj.favorabilityScore || 0);
    const scoreColor = score >= 80 ? 'var(--green)' : score >= 60 ? 'var(--gold)' : 'var(--amber)';

    html += `
      <div style="margin-top:8px;padding:8px;background:rgba(155,111,255,.05);border-radius:2px;border-left:3px solid var(--cyan);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;">
          <span style="font-weight:700;font-size:10px;color:var(--cyan);">${dateStr}</span>
          <span class="pred-score">Score: ${score}%</span>
        </div>
        <div style="font-size:9px;color:var(--muted);">${dateObj.reason || 'Favorable planetary alignment'}</div>
      </div>
    `;
  });

  html += '</div>';
  return html;
}

/**
 * Render multi-chart analysis section
 */
function renderMultiChartAnalysisSection(analysis) {
  if (!analysis || analysis.length === 0) {
    return '';
  }

  let html = '<div class="pred-item"><div class="pred-title">🔍 Multi-Chart Analysis (D1)</div>';

  // Show current planets summary
  const strong = analysis.filter(p => {
    const status = p.status || '';
    return status.includes('Own') || status.includes('Exalt');
  });

  const weak = analysis.filter(p => {
    const status = p.status || '';
    return status.includes('Debilitated') || status.includes('Enemy');
  });

  if (strong.length > 0) {
    html += `<div style="margin-top:6px;">
      <span style="font-size:9px;color:var(--green);font-weight:700;">✓ Strong:</span> 
      <span style="font-size:10px;color:var(--text);">${strong.map(p => p.name).join(', ')}</span>
    </div>`;
  }

  if (weak.length > 0) {
    html += `<div style="margin-top:4px;">
      <span style="font-size:9px;color:var(--rose);font-weight:700;">✗ Weak:</span> 
      <span style="font-size:10px;color:var(--text);">${weak.map(p => p.name).join(', ')}</span>
    </div>`;
  }

  html += `<div style="margin-top:6px;font-size:9px;color:var(--muted);padding-top:6px;border-top:1px solid rgba(155,111,255,.15);">
    Total planets: ${analysis.length} | Chart: D1 Rasi
  </div></div>`;

  return html;
}

/**
 * Render Detailed Astrology Knowledge Section
 */
function renderAstrologyKnowledgeSection() {
  if (typeof window.getAstrologyInsight !== 'function') return '';
  const d1 = window.CURRENT_PLANETARY_POSITIONS || {};
  const houses = window.CURRENT_HOUSES || {};
  if (!Object.keys(d1).length || !Object.keys(houses).length) return '';

  let html = '<div class="pred-item" style="border-left: 3px solid var(--amber); background: rgba(255, 155, 58, 0.05);">';
  html += '<div class="pred-title" style="color:var(--amber);">📚 Deep Astrological Insights</div>';

  const planets = (window.ASTRO_CONSTANTS && window.ASTRO_CONSTANTS.PLANETS) || [];
  const houseValues = Object.values(houses);
  const sourceConjunctionInsights = window.CLASSICAL_SOURCES &&
    typeof window.CLASSICAL_SOURCES.getHouseConjunctionInsights === 'function' &&
    window.BIRTH_PLANETS && window.BIRTH_ASC
    ? window.CLASSICAL_SOURCES.getHouseConjunctionInsights({
      planets: window.BIRTH_PLANETS,
      ascendant: window.BIRTH_ASC
    })
    : [];
  let foundInsights = false;

  planets.forEach(p => {
    const loc = houseValues.find(h => h.planets && h.planets.includes(p));
    if (loc && loc.house) {
      const insight = window.getAstrologyInsight('planet_in_house', `${p}_${loc.house}`);
      if (insight) {
        foundInsights = true;
        const occupants = Array.isArray(loc.planets) ? loc.planets.length : 1;
        const occupancyLabel = occupants === 1 ? '1 planet in house' : occupants + ' planets in house';
        html += `
          <div style="margin-top:6px; padding:6px; background:rgba(0,0,0,0.2); border-radius:3px;">
            <div style="font-weight:700; font-size:10px; color:var(--text); margin-bottom:2px;">${insight.title} · ${occupancyLabel}</div>
            ${window.makeEditable ? window.makeEditable(insight.key, insight.description) : `<div style="font-size:9.5px; color:var(--muted); line-height:1.4;">${insight.description}</div>`}
          </div>
        `;
      }
    }
  });

  const saravaliPlanets = new Set((window.SARAVALI_CONJUNCTIONS && window.SARAVALI_CONJUNCTIONS.planets) || []);
  houseValues.filter(h => Array.isArray(h.planets) && h.planets.length > 1).forEach(h => {
    const occupants = h.planets;
    const classicalOccupants = occupants.filter(name => saravaliPlanets.has(name));
    const matches = window.SARAVALI_CONJUNCTIONS && classicalOccupants.length > 1
      ? window.SARAVALI_CONJUNCTIONS.getExact(classicalOccupants)
      : null;
    const countLabel = occupants.length === 1 ? '1 planet' : occupants.length + ' planets';
    const houseLabel = Number.isInteger(Number(h.house)) ? 'House ' + Number(h.house) : 'this house';
    const extraPlanets = occupants.filter(name => !saravaliPlanets.has(name));
    const sourceMatches = sourceConjunctionInsights.filter(insight =>
      Number(insight.house) === Number(h.house) &&
      insight.planets.every(name => occupants.includes(name))
    );
    const title = `${countLabel} in ${houseLabel}: ${occupants.join(', ')}`;
    let details = '';

    if (matches && matches.length) {
      const combinationKey = classicalOccupants.slice().sort().join('_');
      details = matches.map((match, index) => {
        const editKey = 'saravali_conjunction_' + combinationKey + '_' + index;
        const prediction = window.makeEditable
          ? window.makeEditable(editKey, match.text)
          : `<div style="font-size:9.5px; color:var(--muted); line-height:1.4;">${match.text}</div>`;
        const warning = match.warning
          ? `<div style="margin-top:4px; color:var(--amber);">Source qualification: ${match.warning}</div>`
          : '';
        return `${prediction}<div style="margin-top:4px; font-size:9px; color:var(--cyan);">Shloka reference: ${match.reference} · <a href="./reference/saravali-1.md" target="_blank" rel="noopener">open source extract</a></div>${warning}`;
      }).join('');

      if (classicalOccupants.length === 2) {
        details += '<div style="margin-top:4px; font-size:9px; color:var(--muted);">Saravali, Ch. 15, sloka 23 says to qualify these results by the planets’ divisional strength.</div>';
      } else if (classicalOccupants.length === 3) {
        details += '<div style="margin-top:4px; font-size:9px; color:var(--muted);">Also consider Saravali, Ch. 16, slokas 36–38, which qualifies results by the planets’ benefic or malefic nature.</div>';
      } else if (classicalOccupants.length === 5 || classicalOccupants.length === 6) {
        details += '<div style="margin-top:4px; font-size:9px; color:var(--amber);">Saravali, Ch. 19, sloka 8 adds a general caution for five- and six-planet conjunctions; it may differ from the combination-specific result above.</div>';
      }

      if (extraPlanets.length) {
        details += `<div style="margin-top:4px; font-size:9px; color:var(--muted);">${extraPlanets.join(', ')} are not covered by this Saravali conjunction entry.</div>`;
      }
    } else {
      details = '<div style="font-size:9.5px; color:var(--muted); line-height:1.4;">No exact Saravali conjunction entry was found for this set. ' +
        (sourceMatches.length
          ? 'Other applicable source-specific rules are listed below; a planet count alone is not a prediction.'
          : 'A planet count alone is not a classical prediction; assess the identities, house, dignity, aspects, lord, and timing instead.') +
        '</div><div style="margin-top:4px; font-size:9px; color:var(--amber);">Saravali reference needed — verify an exact rule for this combination.</div>';
    }

    if (sourceMatches.length) {
      details += sourceMatches.map(insight => {
        const warning = insight.warning
          ? `<div style="margin-top:4px; color:var(--amber);">${insight.warning}</div>`
          : '';
        return `<div style="margin-top:6px; padding:5px; border-left:2px solid var(--cyan);">
          <div style="font-size:9px; font-weight:700; color:var(--cyan);">${insight.source}</div>
          <div style="font-size:9.5px; color:var(--muted); line-height:1.4;">${insight.description}</div>
          <div style="margin-top:3px; font-size:9px; color:var(--cyan);">Shloka reference: <a href="${insight.file}" target="_blank" rel="noopener">${insight.reference}</a></div>
          ${warning}
        </div>`;
      }).join('');
    }

    foundInsights = true;
    html += `
      <div style="margin-top:6px; padding:6px; background:rgba(0,0,0,0.2); border-radius:3px; border-left:2px solid var(--violet);">
        <div style="font-weight:700; font-size:10px; color:var(--violet); margin-bottom:2px;">${title}</div>
        ${details}
      </div>
    `;
  });

  // Display advanced concepts dynamically
  const mandiInsight = window.getAstrologyInsight('advanced', 'Mandi');
  if (mandiInsight) {
    foundInsights = true;
    html += `
      <div style="margin-top:8px; border-top:1px dashed var(--border3); padding-top:6px;">
        <div style="font-weight:700; font-size:9px; color:var(--text);">${mandiInsight.title}</div>
        <div contenteditable="plaintext-only" spellcheck="false" title="Click to edit" onblur="window.savePredictionOverride('${mandiInsight.key}', this.innerText)" style="font-size:9px; color:var(--muted); line-height:1.4; outline:none; border-bottom:1px dashed transparent; transition:all 0.2s; padding:2px; cursor:text;" onfocus="this.style.borderBottom='1px dashed var(--cyan)'; this.style.color='var(--text)'; this.style.background='rgba(255,255,255,0.05)';" onblur="this.style.borderBottom='1px dashed transparent'; this.style.color='var(--muted)'; this.style.background='transparent'; window.savePredictionOverride('${mandiInsight.key}', this.innerText)">${mandiInsight.description}</div>
      </div>
    `;
  }

  if (!foundInsights) return '';
  html += '</div>';
  return html;
}

/**
 * Helper: Format date to ISO format (YYYY-MM-DD)
 */
function formatDateISO(date) {
  return date.toISOString().split('T')[0];
}

/**
 * Helper: Format date for display
 */
function formatDateDisplay(date) {
  if (typeof date === 'string') return date;
  if (!(date instanceof Date)) return 'N/A';
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

/**
 * Initialize when document is ready
 */
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    initPredictionsUI();
  }, 500);
});

// Auto-initialize if doc is already loaded
if (document.readyState === 'interactive' || document.readyState === 'complete') {
  setTimeout(() => {
    initPredictionsUI();
  }, 500);
}

/**
 * Render the source-bounded Agent 8 timing/reference panels.
 * Full Sarvatobhadra Vedha geometry is deliberately labelled not evaluated.
 */
function renderAgent8TimingReferenceSection(moon) {
  const moonLon = Number(moon?.sid);
  if (!Number.isFinite(moonLon)) return '';
  const k = window.KALACHAKRA_ENGINE.calculate(moonLon);
  const names = window.SARVATOBHADRA_REFERENCE.nakshatras;
  const rawNak = String(moon?.nak || (window.getNakshatra ? window.getNakshatra(moonLon)?.name : '') || '');
  const normName = v => String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z]/g,'');
  const aliases = {aswini:'ashwini',ashwini:'ashwini',mrigashirsha:'mrigashira',mrigashira:'mrigashira',uttarashada:'uttarashada',uttaraphalguni:'uttaraphalguni',purvabhadrapada:'purvabhadrapada',uttarabhadrapada:'uttarabhadrapada',purvabhadra:'purvabhadrapada',uttarabhadra:'uttarabhadrapada',shatabhisha:'shatabhisha',shatabhishak:'shatabhisha',dhanishta:'dhanishta',ardra:'ardra'};
  const key = aliases[normName(rawNak)] || normName(rawNak);
  const nakIndex = names.findIndex(n => normName(n) === key);
  const sb = nakIndex >= 0 ? window.SARVATOBHADRA_REFERENCE.build(nakIndex) : {status:'unavailable',reason:'The natal Moon nakshatra name could not be matched to the 28-star Sarvatobhadra sequence.'};
  let html = `<div class="pred-item" style="margin-top:12px"><div class="pred-title">🕰️ Kalachakra Dasha & Sarvatobhadra Chakra — reference calculations</div>`;
  html += `<details><summary style="cursor:pointer;font-weight:700;color:var(--gold2)">Kalachakra Dasha (BPHS Ch.46)</summary>`;
  if (k.status === 'partial') {
    html += `<div style="font-size:10px;color:var(--muted);margin:6px 0">${k.nakshatra} Pada ${k.nakshatraPada} · ${k.padaProgress.toFixed(3)} of pada elapsed · explicit anchor-pada reference</div>`;
    html += `<div style="font-size:11px;margin:6px 0">Deha: <b>${k.dehaSign}</b> · Jeeva: <b>${k.jivaSign}</b></div>`;
    html += `<div style="font-size:9px;color:var(--muted);margin:5px 0">BPHS reference-sign → dasha-lord sequence (not a dated timeline)</div>`;
    html += `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px">${k.lordSequence.map(p=>`<div style="padding:5px;border:1px solid var(--border);border-radius:5px;font-size:10px">${p.order}. ${p.referenceSign}<br><b>${p.years}y</b> · ${p.dashaLord}</div>`).join('')}</div>`;
    if (k.textualCaution) html += `<div style="font-size:10px;color:var(--muted);margin-top:5px">Text note: ${k.textualCaution}</div>`;
  } else html += `<div style="font-size:10px;color:var(--muted);margin:6px 0">${k.reason || 'Calculation unavailable.'}</div>`;
  html += `<div style="font-size:9px;color:var(--muted);margin-top:6px">This release exposes four explicit anchor-pada reference tables only. The complete dasha start/balance sequence, calendar dates and other nakshatra mappings remain not evaluated; no predictions or longevity conclusions are generated.</div></details>`;
  html += `<details style="margin-top:8px"><summary style="cursor:pointer;font-weight:700;color:var(--gold2)">Sarvatobhadra Chakra — named nakshatra reference points</summary>`;
  if (sb.status === 'calculated') {
    html += `<div style="font-size:10px;color:var(--muted);margin:6px 0">Janma Nakshatra: <b>${sb.janmaNakshatra}</b> · 28-star sequence including Abhijit</div>`;
    html += `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px">${sb.points.map(p=>`<div style="padding:5px;border:1px solid var(--border);border-radius:5px;font-size:10px">${p.name} (${p.countFromJanma})<br><b>${p.nakshatra}</b></div>`).join('')}</div>`;
  } else html += `<div style="font-size:10px;color:var(--muted);margin:6px 0">${sb.reason}</div>`;
  html += `<div style="font-size:9px;color:var(--muted);margin-top:6px">This legacy reference layer is unchanged. For the interactive grid and current transit contacts, select <b>SBC</b> in Analysis method.</div></details></div>`;
  return html;
}

/**
 * Render Sahams Section
 */
function renderSahamsSection(sahams, isDayBirth) {
  if (!sahams || sahams.length === 0) return '';

  const targetDate = PREDICTIONS_UI.currentStartDate || new Date();

  let html = `<div class="pred-item"><div class="pred-title">❇ Tajaka Sahams (Life Events)</div>
    <div style="font-size:9px;color:var(--muted);margin-bottom:8px;">Math model: ${isDayBirth ? 'Day Birth' : 'Night Birth'} Rules | Target: ${formatDateDisplay(targetDate)}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
    <style>@keyframes blink { 0% { opacity: 1; } 50% { opacity: 0.5; } 100% { opacity: 1; } }</style>`;

  sahams.forEach(s => {
    const activations = window.GET_SAHAM_ACTIVATIONS ? window.GET_SAHAM_ACTIVATIONS(s.degree, targetDate) : [];
    const checkActive = window.IS_SAHAM_ACTIVE ? window.IS_SAHAM_ACTIVE(s.degree, targetDate) : { active: false };

    let moonAct = 'N/A';
    let sunAct = 'N/A';
    const isActivated = checkActive.active;

    activations.forEach(a => {
      if (!a.date) return;
      const d = a.date;
      if (a.body === 'Moon') {
        moonAct = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      }
      if (a.body === 'Sun') {
        sunAct = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' });
      }
    });

    const baseColor = s.color || '#007BFF';

    // Create an rgba version of the hex color for backgrounds
    let bgOpacity = 0.05, borderOpacity = 0.3;
    let r = 0, g = 123, b = 255;
    if (baseColor.startsWith('#')) {
      const hex = baseColor.replace('#', '');
      if (hex.length === 6) {
        r = parseInt(hex.substring(0, 2), 16);
        g = parseInt(hex.substring(2, 4), 16);
        b = parseInt(hex.substring(4, 6), 16);
      }
    }

    let bg = isActivated ? 'rgba(255, 193, 7, 0.2)' : `rgba(${r}, ${g}, ${b}, ${bgOpacity})`;
    let border = isActivated ? '#FFC107' : `rgba(${r}, ${g}, ${b}, ${borderOpacity})`;
    let titleColor = isActivated ? '#FFC107' : baseColor;
    let indicator = isActivated ? `<span style="color:#FFC107; font-size:10px; margin-left:5px; animation: blink 1s infinite;">🔥 ACTIVE (${checkActive.body})</span>` : '';

    html += `
      <div style="padding:4px 6px; background:${bg}; border:1px solid ${border}; border-radius:3px; box-shadow: ${isActivated ? '0 0 5px rgba(255,193,7,0.3)' : 'none'};">
        <div style="font-weight:700;font-size:10px;color:${titleColor};margin-bottom:2px;">
            ${s.name} ${indicator} <span style="font-size:8px; float:right; font-weight:normal; opacity:0.8;">${s.topic || 'Saham'}</span>
        </div>
        <div style="font-size:8px; color:var(--muted); margin-bottom:2px; font-style:italic;">Formula: ${s.formula}</div>
        <div style="font-size:9px; color:var(--text); margin-bottom:4px; font-family:monospace; background:rgba(0,0,0,0.2); padding:2px; border-radius:2px;">
          Derivation: ${s.calcDetails}
        </div>
        <div style="font-family:'Courier New',monospace;font-size:9px; color:var(--gold); font-weight:700;">
          Result: ${s.degree.toFixed(2)}° | ${s.sign} ${s.signDegree.toFixed(2)}° (House ${s.house})
        </div>
        <div style="margin-top:4px; font-size:8px; color:var(--cyan);">
          📅 <strong>Forecast:</strong> Moon: ${moonAct} | Sun: ${sunAct}
        </div>
      </div>
    `;
  });

  html += '</div></div>';
  return html;
}
/**
 * Render Varshaphala (Solar Return) Section
 */
function renderVarshaphalaSection(v) {
  const chartId = `varshaChart_${v.year}_${Math.floor(Math.random() * 1000)}`;
  // Queued and drawn AFTER content.innerHTML has actually inserted this
  // canvas into the DOM (see the single draw pass in updatePredictionsDisplay)
  // instead of a fixed-delay setTimeout, which could fire before the DOM
  // update landed and silently leave the chart blank.
  window.__varshaphalaChartQueue = window.__varshaphalaChartQueue || [];
  window.__varshaphalaChartQueue.push({ canvasId: chartId, planets: v.planets, asc: v.asc });

  //setTimeout(() => drawChartInPredictionPanel(chartId, v.planets, v.asc), 250);
  const dateStr = v.dateInfo ? `${v.dateInfo.day}/${v.dateInfo.month}/${v.dateInfo.year} ${Math.floor(v.dateInfo.hour)}:${Math.floor((v.dateInfo.hour * 60) % 60).toString().padStart(2, '0')}` : 'Calculating...';

  return `
    <div class="pred-item" style="border-left: 3px solid var(--gold); background: rgba(255, 215, 0, 0.05);">
      <div class="pred-title" style="color:var(--gold);">📅 Varshaphala (Solar Return: ${v.year})</div>
      <div style="font-size:10px; color:var(--muted); text-align:center; margin-bottom:5px;">${dateStr}</div>
      
      <div style="margin: 10px 0; text-align: center;">
        <canvas id="${chartId}" style="max-width:200px; border:1px solid var(--border3); border-radius:4px;"></canvas>
      </div>

      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:10px; margin-bottom:6px;">
        <div class="pred-detail"><strong>Year Lord:</strong> ${v.yearLord}</div>
        <div class="pred-detail"><strong>Muntha:</strong> ${v.muntha.house}H (${v.muntha.sign})</div>
        <div class="pred-detail"><strong>Muntha Lord:</strong> ${v.muntha.lord}</div>
      </div>
      <div style="font-size:9px; color:var(--cyan); font-family:monospace; margin-bottom:10px; background:rgba(0,0,0,0.3); padding:4px; border-radius:2px; text-align:center;">
        Formula: Muntha House = (Natal Ascendant Sign + Age in Years) % 12
      </div>
      <div class="pred-detail" style="color:var(--text); line-height:1.4; font-size:10px; padding:8px; background:rgba(0,0,0,0.2); border-radius:4px;">
        ${v.analysis}
      </div>
      <div style="font-size:9px;color:var(--muted);margin-top:8px;font-style:italic;">
        Solar Return Date: ${formatJD(v.varshapraveshJD)}
      </div>
    </div>
  `;
}

/**
 * Format JD to localized date string
 */
function formatJD(jdValue) {
  if (!jdValue) return 'N/A';
  // JD to Unix Epoch: (JD - 2440587.5) * 86400000
  const unix = (jdValue - 2440587.5) * 86400000;
  return new Date(unix).toLocaleString();
}

/**
 * Render Karra Career Section
 */
function renderKarraCareerSection(career) {
  if (!career || typeof career === 'string') return '';
  return `
    <div class="pred-item" style="border-left: 3px solid var(--cyan); background: rgba(0, 255, 255, 0.05);">
      <div class="pred-title" style="color:var(--cyan);">💼 Career Promise (Karra Method)</div>
      <div class="pred-detail" style="margin-bottom:5px;"><strong>Key Planet at Birth:</strong> ${career.planetAtBirth}</div>
      <div class="pred-detail" style="font-weight:700; color:var(--green); font-size:11px; margin-bottom:8px;">${career.conclusion}</div>
      <div style="font-size:10px; color:var(--muted); line-height:1.3;">
        ${career.details.map(d => `<div style="margin-bottom:3px;">• ${d}</div>`).join('')}
      </div>
    </div>
  `;
}

/**
 * Render Marriage Timing Section
 */
function renderMarriageTimingSection(timing) {
  if (!timing || !timing.windows || !timing.windows.length) return '';

  // For Sudarshan Chakra Chart, we use the combined Lagna, Moon, Sun
  /* setTimeout(() => {
    const p = window.BIRTH_PLANETS || {};
    const asc = window.BIRTH_ASC || {};
    drawSudarshanChakraInPanel('scChartCanvas', p, asc);
  }, 100); */
  // For Sudarshan Chakra Chart, we use the combined Lagna, Moon, Sun.
  // Queued and drawn AFTER content.innerHTML has inserted the canvas into
  // the DOM (see the single draw pass in updatePredictionsDisplay), instead
  // of a fixed-delay setTimeout which could fire before the DOM update
  // landed and silently leave the chart blank.
  window.__scChartDraw = { canvasId: 'scChartCanvas', planets: window.BIRTH_PLANETS || {}, asc: window.BIRTH_ASC || {} };

  return `
    <div class="pred-item" style="border-left: 3px solid var(--rose); background: rgba(255, 68, 119, 0.05);">
      <div class="pred-title" style="color:var(--rose);">♥ Marriage Timing (SCD Method)</div>
      
      <div style="margin: 10px 0; text-align: center;">
        <canvas id="scChartCanvas" style="max-width:200px; border:1px solid var(--border3); border-radius:4px;"></canvas>
      </div>

      <div style="font-size:9px; color:var(--muted); margin-bottom:8px;">Analyzing Sudarshan Chakra Dasa (SCD) for marriage house confluence.</div>
      <div style="max-height:150px; overflow-y:auto; padding-right:5px;">
        ${timing.windows.slice(0, 15).map(w => `
          <div style="margin-bottom:6px; padding:6px; background:rgba(0,0,0,0.2); border-radius:3px; border-right:2px solid var(--rose);">
            <div style="font-size:10px; color:var(--text); font-weight:700;">${w.period}</div>
            <div style="display:flex; justify-content:space-between; font-size:9px;">
              <span style="color:var(--muted);">MD: ${w.mdHouse} / AD: ${w.adHouse}</span>
              <span style="color:var(--rose);">Potential</span>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

/**
 * Render Sudarshan Chakra Info Section
 */
function renderSudarshanChakraInfoSection() {
  return `
    <div class="pred-item" style="border-left: 3px solid var(--violet); background: rgba(155, 111, 255, 0.05);">
      <div class="pred-title" style="color:var(--violet);">☸ Sudarshan Chakra Insights</div>
      <div class="pred-detail" style="font-size:10px; color:var(--muted); line-height:1.4;">
        The Sudarshan Chakra is the combined wheel of Lagna, Moon, and Sun. Karra's method uses the 
        Lagna Inclination for precise timing of life-defining events.
      </div>
    </div>
  `;
}
/**
 * Render Natal Degrees Section (D1, D9, D10 etc)
 */
function renderNatalDegreesSection() {
  const vargas = [1, 9, 10]; // Primary ones for display
  let html = `
    <div class="pred-item" style="border-left: 3px solid var(--cyan); background: rgba(0, 255, 255, 0.05);">
      <div class="pred-title" style="color:var(--cyan);">📍 Natal Degrees & Divisional Charts</div>
      <div style="overflow-x:auto; margin-top:8px;">
        <table style="width:100%; font-size:9px; color:var(--text); border-collapse:collapse;">
          <thead>
            <tr style="border-bottom:1px solid var(--border); color:var(--muted);">
              <th style="text-align:left; padding:4px;">Planet</th>
              <th style="padding:4px;">D1 (Sidereal)</th>
              <th style="padding:4px;">D9 (Navamsa)</th>
              <th style="padding:4px;">D10 (Dasamsa)</th>
            </tr>
          </thead>
          <tbody>
  `;

  const planets = (window.ASTRO_CONSTANTS && window.ASTRO_CONSTANTS.PLANETS) || [];
  const data = window.BIRTH_PLANETS || {};
  const asc = window.BIRTH_ASC || {};

  // Add Ascendant
  const ascSign = asc.sign || (asc.sid !== undefined ? SIGNS[Math.floor(asc.sid / 30)] : 'N/A');
  html += `
    <tr style="border-bottom:1px solid rgba(255,255,255,0.05);">
       <td style="padding:4px; color:var(--gold);">Ascendant</td>
       <td style="text-align:center; padding:4px;">${asc.sid !== undefined ? fmtDeg(asc.sid) : 'N/A'}</td>
       <td style="text-align:center; padding:4px;">${ascSign.substring(0, 3)}</td>
       <td style="text-align:center; padding:4px;">-</td>
    </tr>
  `;

  planets.forEach(p => {
    const v = data[p];
    if (!v) {
      // Try current planetary positions if birth planets not set
      const backup = window.CURRENT_PLANETARY_POSITIONS?.[p];
      if (!backup) return;
      const d1lon = backup.longitude || 0;
      const d9 = divLon(d1lon, 9);
      const d10 = divLon(d1lon, 10);
      html += `
         <tr style="border-bottom:1px solid rgba(255,255,255,0.05);">
           <td style="padding:4px;">${p}</td>
           <td style="text-align:center; padding:4px;">${fmtDeg(d1lon)}</td>
           <td style="text-align:center; padding:4px;">${SIGNS[Math.floor(d9 / 30)].substring(0, 3)} ${(d9 % 30).toFixed(0)}°</td>
           <td style="text-align:center; padding:4px;">${SIGNS[Math.floor(d10 / 30)].substring(0, 3)} ${(d10 % 30).toFixed(0)}°</td>
         </tr>
       `;
      return;
    }
    const dlon = v.sid || v.dlon || 0;
    const d9 = divLon(dlon, 9);
    const d10 = divLon(dlon, 10);
    const sign9 = window.SIGNS ? window.SIGNS[Math.floor(d9 / 30)] : '???';
    const sign10 = window.SIGNS ? window.SIGNS[Math.floor(d10 / 30)] : '???';

    // Calculate Shadbala if available
    const shad = window.SHADBALA ? window.SHADBALA.calculate(p, window.BIRTH_PLANETS || window.CURRENT_PLANETARY_POSITIONS, window.BIRTH_ASC) : null;
    const shadLabel = shad ? `<br/><span style="color:var(--gold);font-size:7px;">Legacy index: ${shad.level} (${shad.total.toFixed(0)})</span>` : '';

    html += `
      <tr style="border-bottom:1px solid rgba(255,255,255,0.05);">
        <td style="padding:4px;">${p}${shadLabel}</td>
        <td style="text-align:center; padding:4px;">${dlon.toFixed(2)}° (${fmtDeg(dlon)})</td>
        <td style="text-align:center; padding:4px;">${sign9.substring(0, 3)} ${(d9 % 30).toFixed(0)}°</td>
        <td style="text-align:center; padding:4px;">${sign10.substring(0, 3)} ${(d10 % 30).toFixed(0)}°</td>
      </tr>
    `;
  });

  html += `</tbody></table></div></div>`;
  return html;
}

/**
 * Format degree to DMS string
 */
function fmtDeg(deg) {
  const d = Math.floor(deg % 30);
  const m = Math.floor(((deg % 30) - d) * 60);
  const sign = SIGNS[Math.floor(deg / 30)] || '??';
  return `${sign.substring(0, 3)} ${d}°${m}'`;
}

/**
 * Divisional Longitude Calculation (Simple proportional)
 */
function divLon(lon, div) {
  return (lon * div) % 360;
}

/**
 * Draw a mini chart in the prediction panel (Rasi style)
 */
function drawChartInPredictionPanel(cvId, planets, asc) {
  const cv = document.getElementById(cvId);
  if (!cv) return;
  const S = 200;
  cv.width = S * 2; cv.height = S * 2;
  cv.style.width = S + 'px'; cv.style.height = S + 'px';
  const ctx = cv.getContext('2d');
  ctx.scale(2, 2);

  ctx.fillStyle = '#050510'; ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = '#282860'; ctx.lineWidth = 1;
  ctx.strokeRect(5, 5, S - 10, S - 10);

  // Draw diagonals
  ctx.beginPath();
  ctx.moveTo(5, 5); ctx.lineTo(S - 5, S - 5);
  ctx.moveTo(S - 5, 5); ctx.lineTo(5, S - 5);
  ctx.moveTo(S / 2, 5); ctx.lineTo(5, S / 2);
  ctx.moveTo(5, S / 2); ctx.lineTo(S / 2, S - 5);
  ctx.moveTo(S / 2, S - 5); ctx.lineTo(S - 5, S / 2);
  ctx.moveTo(S - 5, S / 2); ctx.lineTo(S / 2, 5);
  ctx.stroke();

  if (!planets || !asc) return;
  const lagnaLon = asc.sid !== undefined ? asc.sid : (asc.longitude || 0);
  const lSign = Math.floor(lagnaLon / 30) + 1;

  const houseCoords = [
    { x: S / 2, y: S / 4 }, { x: S / 4, y: S / 8 }, { x: S / 8, y: S / 4 }, { x: S / 4, y: S / 2 },
    { x: S / 8, y: 3 * S / 4 }, { x: S / 4, y: 7 * S / 8 }, { x: S / 2, y: 3 * S / 4 }, { x: 3 * S / 4, y: 7 * S / 8 },
    { x: 7 * S / 8, y: 3 * S / 4 }, { x: 3 * S / 4, y: S / 2 }, { x: 7 * S / 8, y: S / 4 }, { x: 3 * S / 4, y: S / 8 }
  ];

  // Draw house numbers
  ctx.font = '8px Arial'; ctx.fillStyle = '#50508A';
  houseCoords.forEach((c, i) => {
    const s = ((lSign + i - 1) % 12) + 1;
    ctx.fillText(s, c.x - 3, c.y - 10);
  });

  // Draw planets
  ctx.fillStyle = '#D0D0EE'; ctx.font = '7px Arial';
  const occupants = Array(12).fill().map(() => []);
  occupants[0].push('As');

  Object.entries(planets).forEach(([name, data]) => {
    const lon = data.sid !== undefined ? data.sid : (data.longitude || 0);
    const h = (Math.floor(lon / 30) - (lSign - 1) + 12) % 12;
    occupants[h].push(name.substring(0, 2));
  });

  houseCoords.forEach((c, i) => {
    occupants[i].forEach((p, pi) => {
      ctx.fillText(p, c.x - 8, c.y + pi * 8);
    });
  });
}

/**
 * Draw Sudarshan Chakra (3 circles)
 */
function drawSudarshanChakraInPanel(cvId, planets, asc) {
  const cv = document.getElementById(cvId);
  if (!cv) return;
  const S = 200;
  cv.width = S * 2; cv.height = S * 2;
  cv.style.width = S + 'px'; cv.style.height = S + 'px';
  const ctx = cv.getContext('2d');
  ctx.scale(2, 2);

  ctx.fillStyle = '#050510'; ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = '#282860'; ctx.lineWidth = 1;
  const CX = S / 2, CY = S / 2;

  // 3 Circles
  [30, 50, 70].forEach(r => {
    ctx.beginPath(); ctx.arc(CX, CY, r, 0, Math.PI * 2); ctx.stroke();
  });

  // 12 spokes
  for (let i = 0; i < 12; i++) {
    const ang = i * 30 * Math.PI / 180;
    ctx.beginPath();
    ctx.moveTo(CX + Math.cos(ang) * 30, CY + Math.sin(ang) * 30);
    ctx.lineTo(CX + Math.cos(ang) * 90, CY + Math.sin(ang) * 90);
    ctx.stroke();
  }

  // Label Houses
  ctx.font = '8px Arial'; ctx.fillStyle = '#50508A';
  for (let i = 0; i < 12; i++) {
    const ang = (i * 30 + 15) * Math.PI / 180;
    ctx.fillText(i + 1, CX + Math.cos(ang) * 82 - 3, CY + Math.sin(ang) * 82 + 3);
  }

  // Draw Planets (simplified: just marks)
  const sunLon = planets.Sun?.sid || 0;
  const moonLon = planets.Moon?.sid || 0;
  const lagnaLon = asc.sid || 0;

  const drawP = (lon, r, color) => {
    const ang = (lon - 90) * Math.PI / 180;
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(CX + Math.cos(ang) * r, CY + Math.sin(ang) * r, 2, 0, Math.PI * 2); ctx.fill();
  };

  drawP(lagnaLon, 40, '#3AF0FF');
  drawP(moonLon, 60, '#FFFFFF');
  drawP(sunLon, 80, '#FF9B3A');
}

/**
 * Render Grouped Saham Analysis
 */
function renderGroupedSahamAnalysis(sahams) {
  const getS = (slug) => sahams.find(s => s.slug === slug);
  const groups = [
    {
      title: "💼 Career & Public Life",
      color: "var(--cyan)",
      items: [
        { s: getS('Raj'), text: "Rajya Saham (Power/Status): Located in house {H}. Indicates that status is tied to personal charisma." },
        { s: getS('Kar'), text: "Karma Saham (Profession): Located in house {H}. Indicates unconventional or challenging path." },
        { s: getS('Yas'), text: "Yash Saham (Fame): Located in house {H}. Predicts widespread recognition." }
      ]
    },
    {
      title: "💰 Wealth & Finance",
      color: "var(--gold)",
      items: [
        { s: getS('Art'), text: "Artha Saham (Wealth): House {H}. Profit through partnerships and business." },
        { s: getS('Lab'), text: "Labha Saham (Gains): House {H}. Significant gains via real estate or family." },
        { s: getS('Dar'), text: "Daridra Saham (Poverty): House {H}. Risk of loss if risks are too high." }
      ]
    },
    {
      title: "♥ Relationships & Family",
      color: "var(--rose)",
      items: [
        { s: getS('Viv'), text: "Vivaha Saham (Marriage): House {H}. Marriage theme: Duty and family seriousness." },
        { s: getS('Put'), text: "Putra Saham (Children): House {H}. Children theme: Responsibility and delay." }
      ]
    }
  ];

  let html = `<div class="pred-title" style="margin-top:20px; color:var(--violet); padding-left:15px; font-size:11px;">📜 Grouped Life Analysis (Saham Method)</div>`;

  groups.forEach(g => {
    html += `
      <div class="pred-item" style="border-left: 3px solid ${g.color}; background: rgba(0,0,0,0.2);">
        <div class="pred-title" style="color:${g.color}; font-size:10px;">${g.title}</div>
        <div style="font-size:10px; color:var(--text); line-height:1.4;">
    `;
    g.items.forEach(it => {
      if (!it.s) return;
      let desc = it.text.replace('{H}', it.s.house).replace('{C}', it.s.sign);
      html += `<div style="margin-bottom:6px;">• <strong>${it.s.name}:</strong> ${desc}</div>`;
    });
    html += `</div></div>`;
  });

  return html;
}

/**
 * Render Daily Combinations
 */
function renderDailyCombinationsSection(date) {
  if (!date || (typeof getPos !== 'function')) return '';
  let pos;
  try {
    pos = getPos(date);
  } catch (e) {
    return '';
  }
  if (!pos) return '';

  const moonNak = pos.Moon?.nak || 'Unknown';
  const moonPada = pos.Moon?.pada || 1;
  const sunNak = pos.Sun?.nak || 'Unknown';

  let html = `
    <div class="pred-item" style="border-left: 3px solid var(--cyan); background: rgba(58, 240, 255, 0.05); margin-bottom:15px;">
      <div class="pred-title" style="color:var(--cyan);">📅 Daily Preview: ${formatDateDisplay(date)}</div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:5px; font-size:10px; color:var(--text); margin-bottom:8px; padding-bottom:6px; border-bottom:1px solid rgba(58, 240, 255, 0.2);">
        <div><strong style="color:var(--cyan);">Moon:</strong> ${pos.Moon?.sn ? SIGNS[pos.Moon.sn] : ''} - ${moonNak} (Pada ${moonPada})</div>
        <div><strong style="color:var(--gold);">Sun:</strong> ${pos.Sun?.sn ? SIGNS[pos.Sun.sn] : ''} - ${sunNak}</div>
      </div>
  `;

  // Active Sahams today
  if (window.BIRTH_SAHAMS && Array.isArray(window.BIRTH_SAHAMS)) {
    const todayTarget = new Date(date);
    todayTarget.setHours(0, 0, 0, 0);
    const todayNum = todayTarget.getTime();

    const activeSahams = window.BIRTH_SAHAMS.map(s => {
      const activeInfo = window.IS_SAHAM_ACTIVE ? window.IS_SAHAM_ACTIVE(s.degree, todayTarget) : { active: false };
      return activeInfo.active ? { ...s, activeInfo } : null;
    }).filter(x => x !== null);

    if (activeSahams.length > 0) {
      html += `<div style="font-size:9px; color:var(--amber); font-weight:bold; margin-bottom:4px; text-transform:uppercase; letter-spacing:0.5px;">🔥 Currently Active Sahams:</div>`;
      activeSahams.forEach(s => {
        const body = s.activeInfo.body;
        const pColor = body === 'Moon' ? 'var(--cyan)' : 'var(--gold)';
        html += `<div style="margin-left:5px; font-size:9.5px; color:var(--text); margin-bottom:5px; padding:3px 6px; background:rgba(255,193,7,0.1); border-left:2px solid var(--amber); border-radius:2px;">
          • <strong style="color:${s.color || 'var(--text)'}">${s.name}</strong> 
          <span style="font-size:8px; opacity:0.8;">(${s.topic})</span>
          <br/>
          <span style="color:var(--muted);font-size:8px;">Activated by transit <strong style="color:${pColor}">${body}</strong> (Orb: ${s.activeInfo.orb.toFixed(2)}°)</span>
        </div>`;
      });
    } else {
      html += `<div style="font-size:9px; color:var(--muted); font-style:italic;">No major Saham points are being triggered by Sun/Moon transits today.</div>`;
    }
  }

  html += `</div>`;
  return html;
}

/**
 * Shift Prediction Date by a specified delta and unit
 */
window.shiftPredDate = function (delta, unit) {
  const startInp = document.getElementById('pred-start');
  const endInp = document.getElementById('pred-end');

  if (!startInp || !endInp || !startInp.value || !endInp.value) {
    alert("Please select a valid date range first!");
    return;
  }

  const parseLocalDate = (str) => {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d, 12, 0, 0);
  };

  const formatLocalDate = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  let sDate = parseLocalDate(startInp.value);
  let eDate = parseLocalDate(endInp.value);

  if (isNaN(sDate.getTime()) || isNaN(eDate.getTime())) return;

  let shiftDays = 0;
  if (unit === 'day') shiftDays = 1;
  if (unit === 'week') shiftDays = 7;
  if (unit === 'month') {
    sDate.setMonth(sDate.getMonth() + delta);
    eDate.setMonth(eDate.getMonth() + delta);
  } else if (unit === 'year') {
    sDate.setFullYear(sDate.getFullYear() + delta);
    eDate.setFullYear(eDate.getFullYear() + delta);
  } else {
    sDate.setDate(sDate.getDate() + (delta * (shiftDays || 30)));
  }

  startInp.value = formatLocalDate(sDate);
  endInp.value = formatLocalDate(eDate);

  if (typeof window.centerDate !== 'undefined') {
    window.centerDate = new Date(sDate.getTime());
    window.centerDate.setHours(12, 0, 0, 0);

    const tdateInp = document.getElementById('tDate');
    if (tdateInp) tdateInp.value = formatLocalDate(sDate);

    if (typeof window.renderAll === 'function') {
      window.renderAll();
    }
  }

  const btnUpdatePredictions = document.getElementById('btnUpdatePredictions');
  if (btnUpdatePredictions) {
    btnUpdatePredictions.click();
  }
};

/**
 
 
 * Specialized Marriage Panel Update — delegates to runMarriageAnalysis(),
 * which is defined in marriage.js (loaded as a separate <script> — make
 * sure marriage.js is included on the page alongside this file). Kept as
 * a thin wrapper for any call sites that still invoke
 * updateMarriagePanel() directly instead of runMarriageAnalysis().
 */
async function updateMarriagePanel() {
  if (typeof runMarriageAnalysis === 'function') {
    runMarriageAnalysis();

  } else {
    console.error("runMarriageAnalysis not found in marriage.js");
  }
}