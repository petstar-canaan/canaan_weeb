// Fusion Simulation page logic
(function(){
  const STORE_KEY = 'canaan:fusion-sim:v1';

  const $ = (sel) => document.querySelector(sel);

  function getLang() {
    if (typeof window.currentLang === 'string' && window.currentLang) return window.currentLang;
    try { const s = localStorage.getItem('canaan:lang'); if (s) return s; } catch(_) {}
    return document.documentElement.lang || 'en';
  }

  function t(key, fallback){
    const lang = getLang();
    const res = (window.TRANSLATION_RESOURCES && window.TRANSLATION_RESOURCES.uiText) || {};
    const ui = res[lang] || res.en || {};
    return (ui[key] ?? fallback ?? key);
  }

  function fmtPct(n){ return `${(Math.round(n * 10) / 10).toFixed(1)}%`; }

  const state = {
    attempts: 0,
    successes: 0,
    failures: 0,
    rate: 50,
    unitCost: 100,
    history: [],
  };

  function loadState(){
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      const obj = JSON.parse(raw);
      if (obj && typeof obj === 'object') {
        Object.assign(state, obj, { history: Array.isArray(obj.history) ? obj.history : [] });
      }
    } catch(_) {}
  }

  function saveState(){
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch(_) {}
  }

  function qsInt(id, def){ const el = $(id); const v = Number(el && el.value); return Number.isFinite(v) ? v : def; }

  function updateStatsUI(){
    const attempts = $('#stat-attempts');
    const successes = $('#stat-successes');
    const failures = $('#stat-failures');
    const global = $('#stat-global');
    const total = $('#stat-total');
    if (attempts) attempts.textContent = String(state.attempts);
    if (successes) successes.textContent = String(state.successes);
    if (failures) failures.textContent = String(state.failures);
    const pct = state.attempts ? (state.successes / state.attempts) * 100 : 0;
    if (global) global.textContent = fmtPct(pct);
    const sum = (state.attempts || 0) * (state.unitCost || 0);
    if (total) total.textContent = String(sum);
    // Summary badges (top of results card)
    const sAtt = $('#sum-attempts'); if (sAtt) sAtt.textContent = String(state.attempts);
    const sSuc = $('#sum-successes'); if (sSuc) sSuc.textContent = String(state.successes);
    const sFail = $('#sum-failures'); if (sFail) sFail.textContent = String(state.failures);
    const sRate = $('#sum-rate'); if (sRate) sRate.textContent = fmtPct(pct);
  }

  function setRateUI(val){
    const r = Math.max(0, Math.min(100, Number(val) || 0));
    const range = $('#rate');
    const num = $('#rate-number');
    if (range) range.value = String(r);
    if (num) num.value = String(r);
  }

  function banner(msgKey, type){
    const map = { success: 'resultSuccess', failure: 'resultFailure', luck: 'resultGoodLuck' };
    const key = msgKey || map[type] || 'resultGoodLuck';
    const msg = t(key, key);
    const toast = document.getElementById('result-toast');
    if (toast) {
      const cls = (type === 'success') ? 'toast-success' : (type === 'failure') ? 'toast-failure' : 'toast-info';
      toast.className = `panel-toast ${cls}`;
      toast.textContent = msg;
      clearTimeout(toast._tmr);
      toast._tmr = setTimeout(()=>{ toast.className = 'panel-toast'; toast.textContent = ''; }, 2200);
    }
    const host = $('#result-banner'); if (host) { host.className = 'result-banner'; host.textContent = ''; }
  }

  function animateRing(){
    const ring = document.querySelector('.fusion-ring');
    if (!ring) return;
    ring.classList.remove('glow');
    // trigger reflow
    void ring.offsetWidth;
    ring.classList.add('glow');
    setTimeout(() => ring.classList.remove('glow'), 600);
  }

  function record(result){
    const attempt = state.attempts + 1;
    const entry = {
      attempt,
      result: result ? 'success' : 'failure',
      chosenChance: Number(state.rate),
      costPerTry: Number(state.unitCost),
      totalCost: (attempt) * Number(state.unitCost || 0),
      ts: Date.now(),
    };
    state.history.push(entry);
  }

  function renderResultsTable(){
    const tb = document.getElementById('results-tbody');
    if (!tb) return;
    tb.innerHTML = '';
    state.history.forEach(r => {
      const tr = document.createElement('tr');
      const c1 = document.createElement('td'); c1.textContent = String(r.attempt);
      const c2 = document.createElement('td'); c2.textContent = r.result === 'success' ? t('resultSuccessShort','Success') : t('resultFailureShort','Fail');
      const c3 = document.createElement('td'); c3.textContent = `${Number(r.chosenChance).toFixed(1)}%`;
      const c4 = document.createElement('td'); c4.textContent = String(r.costPerTry);
      const c5 = document.createElement('td'); c5.textContent = String(r.totalCost);
      tr.append(c1,c2,c3,c4,c5);
      tb.appendChild(tr);
    });
  }

  function simulateOnce(){
    const p = Math.max(0, Math.min(100, Number(state.rate) || 0)) / 100;
    const rnd = Math.random();
    const success = rnd < p;
    state.attempts += 1;
    if (success) state.successes += 1; else state.failures += 1;
    record(success);
    updateStatsUI();
    saveState();
    animateRing();
    banner(success ? 'resultSuccess' : 'resultFailure', success ? 'success' : 'failure');
    return success;
  }

  async function simulateBatch(n){
    n = Math.max(1, Math.min(1000, Number(n) || 1));
    // For speed, skip animation/banners in batch; show a luck banner at end
    for (let i=0;i<n;i++) simulateOnce();
    banner('resultGoodLuck', 'luck');
    renderResultsTable();
  }

  function exportCsv(){
    const lines = [];
    const pct = state.attempts ? (state.successes / state.attempts) * 100 : 0;
    lines.push([t('fusionSummary','Summary')].join(','));
    lines.push([t('totalAttempts','Total attempts'), state.attempts].join(','));
    lines.push([t('totalSuccesses','Total successes'), state.successes].join(','));
    lines.push([t('totalFailures','Total failures'), state.failures].join(','));
    lines.push([t('globalRateShort','Global rate'), (pct).toFixed(1)+'%'].join(','));
    lines.push([''].join(','));
    lines.push([t('fusionColAttempt','#'), t('fusionColResult','Result'), t('fusionColChance','Chosen chance'), t('fusionColCostPerTry','Cost/try'), t('fusionColTotalCost','Total cost')].join(','));
    for (const r of state.history){
      lines.push([r.attempt, r.result, Number(r.chosenChance).toFixed(1)+'%', r.costPerTry, r.totalCost].join(','));
    }
    return lines.join('\n');
  }

  function download(name, mime, content){
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 0);
  }

  function handleExport(){
    const fmtSel = $('#export-format');
    const fmt = (fmtSel && fmtSel.value) || 'csv';
    const stamp = new Date().toISOString().replace(/[:.]/g,'-');
    if (fmt === 'xls') {
      // Build Excel-compatible HTML table including summary
      const pct = state.attempts ? (state.successes / state.attempts) * 100 : 0;
      const head = `<tr><th>${t('fusionColAttempt','#')}</th><th>${t('fusionColResult','Result')}</th><th>${t('fusionColChance','Chosen chance')}</th><th>${t('fusionColCostPerTry','Cost/try')}</th><th>${t('fusionColTotalCost','Total cost')}</th></tr>`;
      const rows = state.history.map(r=>`<tr><td>${r.attempt}</td><td>${r.result==='success'?t('resultSuccessShort','Success'):t('resultFailureShort','Fail')}</td><td>${Number(r.chosenChance).toFixed(1)}%</td><td>${r.costPerTry}</td><td>${r.totalCost}</td></tr>`).join('');
      const summary = `
        <table>
          <tr><th colspan="2">${t('fusionSummary','Summary')}</th></tr>
          <tr><td>${t('totalAttempts','Total attempts')}</td><td>${state.attempts}</td></tr>
          <tr><td>${t('totalSuccesses','Total successes')}</td><td>${state.successes}</td></tr>
          <tr><td>${t('totalFailures','Total failures')}</td><td>${state.failures}</td></tr>
          <tr><td>${t('globalRateShort','Global rate')}</td><td>${pct.toFixed(1)}%</td></tr>
        </table>`;
      const table = `<table><thead>${head}</thead><tbody>${rows}</tbody></table>`;
      download(`fusion-results-${stamp}.xls`, 'application/vnd.ms-excel', summary + table);
    } else {
      // CSV default
      download(`fusion-results-${stamp}.csv`, 'text/csv;charset=utf-8', exportCsv());
    }
  }

  function resetAll(){
    state.attempts = 0; state.successes = 0; state.failures = 0; state.history = [];
    updateStatsUI(); renderResultsTable(); saveState();
  }

  function wireImageFallbacks(){
    document.querySelectorAll('.fusion-board img').forEach(img => {
      // set perf hints
      try { img.decoding = 'async'; img.loading = 'lazy'; } catch(_){ }
      const toPlaceholder = () => {
        const parent = img.parentElement; if (!parent) return;
        const code = (/Fat Duck/i.test(img.alt) ? 'FD' : /Android/i.test(img.alt) ? 'A1' : /Fusion Stone|Black Fusion Stone/i.test(img.alt) ? 'B' : '?');
        if (img.parentElement) img.remove();
        const ph = document.createElement('div');
        ph.className = 'placeholder';
        ph.textContent = code;
        parent.appendChild(ph);
      };
      img.addEventListener('error', toPlaceholder, { once: true });
      // If image already failed before listener attached
      if (img.complete && (!img.naturalWidth || img.naturalWidth === 0)) {
        toPlaceholder();
      }
    });
  }

  function applyTexts(){
    // Static labels already have data-i18n; ensure dynamic bits
    const rateLbl = document.querySelector('.success-rate label'); if (rateLbl) rateLbl.textContent = t('fusionRate', 'Success Rate');
    const unitCostLbl = document.querySelector('label[for="unit-cost"]'); if (unitCostLbl) unitCostLbl.textContent = t('unitCost', 'Unit cost');
    const btnFuse = $('#btn-fuse'); if (btnFuse) btnFuse.textContent = t('fusionButton','Fuse');
    const b10 = $('#btn-auto-10'); if (b10) b10.textContent = t('autoFusion10','Auto ×10');
    const b100 = $('#btn-auto-100'); if (b100) b100.textContent = t('autoFusion100','Auto ×100');
    const bReset = $('#btn-reset'); if (bReset) bReset.textContent = t('resetButton','Reset');
    const bExport = $('#btn-export'); if (bExport) bExport.textContent = t('exportButton','Download results');
    const bCancel = $('#btn-cancel'); if (bCancel) bCancel.textContent = t('cancelButton','Cancel');
    const attemptsLbl = document.querySelector('.stats .stat:nth-child(1) span'); if (attemptsLbl) attemptsLbl.textContent = t('attempts','Attempts');
    const succLbl = document.querySelector('.stats .stat:nth-child(2) span'); if (succLbl) succLbl.textContent = t('successes','Successes');
    const failLbl = document.querySelector('.stats .stat:nth-child(3) span'); if (failLbl) failLbl.textContent = t('failures','Failures');
    const rateLbl2 = document.querySelector('.stats .stat:nth-child(4) span'); if (rateLbl2) rateLbl2.textContent = t('globalRate','Global rate');
    const totalLbl = document.querySelector('.stats .stat:nth-child(5) span'); if (totalLbl) totalLbl.textContent = t('totalCost','Total cost');

    // Results summary badges
    const s1 = document.querySelector('.results-summary .badge:nth-child(1) span'); if (s1) s1.textContent = t('totalAttempts','Total attempts');
    const s2 = document.querySelector('.results-summary .badge:nth-child(2) span'); if (s2) s2.textContent = t('totalSuccesses','Total successes');
    const s3 = document.querySelector('.results-summary .badge:nth-child(3) span'); if (s3) s3.textContent = t('totalFailures','Total failures');
    const s4 = document.querySelector('.results-summary .badge:nth-child(4) span'); if (s4) s4.textContent = t('globalRateShort','Global rate');

    // Results table headings
    const ths = document.querySelectorAll('.results-table thead th');
    if (ths && ths.length >= 5) {
      ths[0].textContent = t('fusionColAttempt','#');
      ths[1].textContent = t('fusionColResult','Result');
      ths[2].textContent = t('fusionColChance','Chosen chance');
      ths[3].textContent = t('fusionColCostPerTry','Cost/try');
      ths[4].textContent = t('fusionColTotalCost','Total cost');
    }
  }

  function syncFromInputs(){
    const range = $('#rate');
    const num = $('#rate-number');
    const unit = $('#unit-cost');
    if (range) state.rate = Math.max(0, Math.min(100, Number(range.value) || 0));
    if (num) state.rate = Math.max(0, Math.min(100, Number(num.value) || 0));
    if (unit) state.unitCost = Math.max(0, Number(unit.value) || 0);
    setRateUI(state.rate);
    updateStatsUI();
    saveState();
  }

  function init(){
    loadState();
    // init inputs
    setRateUI(state.rate);
    const unit = $('#unit-cost'); if (unit) unit.value = String(state.unitCost);
    updateStatsUI();
    applyTexts();
    wireImageFallbacks();

    const range = $('#rate');
    const num = $('#rate-number');
    const unitInp = $('#unit-cost');
    if (range) range.addEventListener('input', (e)=>{ state.rate = Number(range.value)||0; setRateUI(state.rate); saveState(); });
    if (num) num.addEventListener('input', (e)=>{ state.rate = Number(num.value)||0; setRateUI(state.rate); saveState(); });
    if (unitInp) unitInp.addEventListener('input', (e)=>{ state.unitCost = Math.max(0, Number(unitInp.value)||0); updateStatsUI(); saveState(); });

    const fuse = $('#btn-fuse'); if (fuse) fuse.addEventListener('click', ()=>{ simulateOnce(); renderResultsTable(); });
    const a10 = $('#btn-auto-10'); if (a10) a10.addEventListener('click', ()=>simulateBatch(10));
    const a100 = $('#btn-auto-100'); if (a100) a100.addEventListener('click', ()=>simulateBatch(100));
    const reset = $('#btn-reset'); if (reset) reset.addEventListener('click', resetAll);
    const exp = $('#btn-export'); if (exp) exp.addEventListener('click', handleExport);

    const btnCancel = $('#btn-cancel'); if (btnCancel) btnCancel.addEventListener('click', ()=> banner('resultGoodLuck','luck'));
    renderResultsTable();

    document.addEventListener('lang:changed', ()=>{ applyTexts(); });

    // draw connection lines between slots
    const drawLinks = () => {
      try {
        const svg = document.querySelector('.fusion-links');
        const board = document.querySelector('.fusion-board');
        if (!svg || !board) return;
        const rect = board.getBoundingClientRect();
        svg.setAttribute('width', rect.width);
        svg.setAttribute('height', rect.height);
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        const center = board.querySelector('.pet-main');
        const nodes = [
          board.querySelector('.slot-top'),
          board.querySelector('.slot-right'),
          board.querySelector('.slot-bottom'),
          board.querySelector('.slot-left'),
          board.querySelector('.stone-slot'),
        ].filter(Boolean);
        const centerBox = center.getBoundingClientRect();
        const cx = (centerBox.left + centerBox.right)/2 - rect.left;
        const cy = (centerBox.top + centerBox.bottom)/2 - rect.top;
        nodes.forEach(n => {
          const b = n.getBoundingClientRect();
          const nx = (b.left + b.right)/2 - rect.left;
          const ny = (b.top + b.bottom)/2 - rect.top;
          const line = document.createElementNS('http://www.w3.org/2000/svg','line');
          line.setAttribute('x1', String(cx));
          line.setAttribute('y1', String(cy));
          line.setAttribute('x2', String(nx));
          line.setAttribute('y2', String(ny));
          svg.appendChild(line);
        });
      } catch(_) {}
    };
    drawLinks();
    window.addEventListener('resize', ()=>{ drawLinks(); });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
