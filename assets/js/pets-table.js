(function(){
  const $ = (sel) => document.querySelector(sel);
  let ICON_MAP = null;
  let ICON_MAP_NORM = null;
  let ICON_READY = false;
  let DATA_READY = false;

  function normName(s){
    if (!s) return '';
    try {
      return String(s)
        .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g,'_')
        .replace(/^_+|_+$/g,'');
    } catch(_){ return String(s).toLowerCase(); }
  }

  function hasNonZeroValue(v){
    if (v == null) return false;
    const n = Number(v);
    if (!isFinite(n)) return false;
    return n !== 0;
  }

  function stageHasAnyValue(stats, stage){
    const keys = ['HP','MP','STR','CONS','INT','SPRT','DEX'];
    for (let k of keys){
      const arr = stats && stats[k] && stats[k][stage];
      if (Array.isArray(arr) && arr.some(hasNonZeroValue)) return true;
    }
    const tot = stats && stats.TOTAL && stats.TOTAL[stage];
    if (Array.isArray(tot) && tot.some(hasNonZeroValue)) return true;
    return false;
  }

  function getSlugs(name){
    if (!name) return { pets: '', fusion: '' };
    const raw = String(name).trim();
    const pets = raw
      .replace(/[^A-Za-z0-9\s]/g, '')
      .split(/\s+/)
      .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join('_');
    const fusion = raw
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
    return { pets, fusion };
  }

  async function loadIconMap(){
    if (ICON_MAP) return ICON_MAP;
    try {
      const res = await fetch('assets/data/pet-icons.json?v=20251032', { cache: 'no-store' });
      if (res.ok) {
        ICON_MAP = await res.json();
      }
    } catch(_) { ICON_MAP = null; }
    // Merge CSV mapping if present
    try {
      const csvRes = await fetch('assets/images/pets/_mapping.csv?v=20251032', { cache: 'no-store' });
      if (csvRes.ok) {
        const text = await csvRes.text();
        const lines = text.split(/\r?\n/).slice(1); // skip header
        ICON_MAP = ICON_MAP || {};
        ICON_MAP_NORM = ICON_MAP_NORM || {};
        lines.forEach(line => {
          if (!line) return;
          // Split CSV safely: filename,raw_name,display_name
          const parts = line.match(/([^,]*),([^,]*),(.*)/); // allow commas in display
          if (!parts) return;
          const filename = (parts[1]||'').trim();
          const raw = (parts[2]||'').trim();
          const display = (parts[3]||'').trim();
          if (!filename) return;
          const path = 'assets/images/pets/' + filename;
          if (display) {
            ICON_MAP[display] = path;
            ICON_MAP_NORM[normName(display)] = path;
          }
          if (raw) {
            ICON_MAP[raw] = path;
            ICON_MAP_NORM[normName(raw)] = path;
          }
        });
      }
    } catch(_){ }
    return ICON_MAP;
  }

  function tryImageChain(img, candidates){
    let i = 0;
    function next(){
      if (i >= candidates.length) { img.onerror = null; img.src = 'assets/images/logo.png'; return; }
      const src = candidates[i++];
      img.onerror = next; img.src = src;
    }
    next();
  }

  function computeUltimateTotal(stats){
    if (!stats) return null;
    const keys = ['HP','MP','STR','CONS','INT','SPRT','DEX'];
    let sum = 0; let had = false;
    keys.forEach(k => {
      const arr = stats[k] && stats[k]['Ultimate'];
      if (Array.isArray(arr) && arr.length) { sum += Math.max.apply(null, arr); had = true; }
    });
    return had ? sum : null;
  }

  function inferClass(stats){
    // Determine class by dominant stat across priority stages
    const order = ['Ultimate','Supreme 3','Supreme 2','Supreme 1','Genius 3','Genius 2','Genius 1'];
    const weights = { STR: 'warrior', DEX: 'archer', SPRT: 'priest', INT: 'mage' };
    for (let stage of order){
      const picks = [];
      Object.keys(weights).forEach(k => {
        const arr = stats && stats[k] && stats[k][stage];
        if (Array.isArray(arr) && arr.length) picks.push({ key: k, val: Math.max.apply(null, arr) });
      });
      if (picks.length){ picks.sort((a,b)=> b.val - a.val); return weights[picks[0].key] || 'warrior'; }
    }
    return 'warrior';
  }

  function toArray(data){
    if (Array.isArray(data)) return data;
    if (data && typeof data === 'object') {
      return Object.keys(data).map((key)=>{
        const v = data[key] || {};
        const name = v.displayName || v.name || key;
        return { key, name, data: v };
      });
    }
    return [];
  }

  function buildStageTable(stats){
    if (!stats || typeof stats !== 'object') return document.createElement('div');
    const order = ['Genius 1','Genius 2','Genius 3','Supreme 1','Supreme 2','Supreme 3','Ultimate'];
    // Keep only stages that have at least one non-zero value
    const nonEmpty = order.filter(s => stageHasAnyValue(stats, s));
    // Include immediate predecessor only for top-of-group cases: G3 -> keep G2, S3 -> keep S2, Ultimate -> keep S3
    let extra = null;
    if (nonEmpty.length){
      const first = nonEmpty[0];
      if (first === 'Genius 3') extra = 'Genius 2';
      else if (first === 'Supreme 3') extra = 'Supreme 2';
      else if (first === 'Ultimate') extra = 'Supreme 3';
    }
    const stageSet = new Set(nonEmpty);
    if (extra) stageSet.add(extra);
    const stageList = order.filter(s => stageSet.has(s));

    const stepLabel = (function(){
      try {
        const code = (window.currentLang || document.documentElement.lang || 'en');
        const res = (window.TRANSLATION_RESOURCES && window.TRANSLATION_RESOURCES.stepLabel) || {};
        return res[code] || 'Step';
      } catch(_) { return 'Step'; }
    })();

    const statKeys = ['HP','MP','STR','CONS','INT','SPRT','DEX'];
    const stepsPerStage = {};
    stageList.forEach(s => {
      let maxLen = 0;
      statKeys.forEach(sk => {
        const arr = (stats[sk] && stats[sk][s]) || [];
        if (Array.isArray(arr)) maxLen = Math.max(maxLen, arr.length);
      });
      const totalArr = (stats.TOTAL && stats.TOTAL[s]) || [];
      if (Array.isArray(totalArr)) maxLen = Math.max(maxLen, totalArr.length);
      stepsPerStage[s] = Math.max(1, maxLen || 1);
    });

    const container = document.createElement('div');
    container.className = 'compact-table-container';
    const table = document.createElement('table');
    table.className = 'fusion-compact';

    const thead = document.createElement('thead');
    const trTop = document.createElement('tr');
    const corner = document.createElement('th');
    corner.className = 'fusion-compact__corner';
    corner.textContent = 'Stat';
    trTop.appendChild(corner);
    stageList.forEach(s => {
      const th = document.createElement('th');
      th.colSpan = stepsPerStage[s];
      const cls = (s === 'Supreme 3' || s === 'Ultimate')
        ? 'stage-mythic'
        : (s.startsWith('Genius') ? 'stage-genius' : (s.startsWith('Supreme') ? 'stage-supreme' : 'stage-generic'));
      th.className = 'fusion-compact__stage--top ' + cls;
      th.textContent = s;
      trTop.appendChild(th);
    });
    thead.appendChild(trTop);

    const trSteps = document.createElement('tr');
    const corner2 = document.createElement('th');
    corner2.className = 'fusion-compact__stat';
    corner2.textContent = stepLabel;
    trSteps.appendChild(corner2);
    stageList.forEach(s => {
      const n = stepsPerStage[s];
      for (let i=1;i<=n;i++){
        const th = document.createElement('th');
        th.className = 'fusion-compact__step';
        th.textContent = i.toString();
        trSteps.appendChild(th);
      }
    });
    thead.appendChild(trSteps);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    statKeys.forEach(sk => {
      const row = document.createElement('tr');
      const th = document.createElement('th');
      th.className = 'fusion-compact__stat';
      th.textContent = sk;
      row.appendChild(th);
      stageList.forEach(s => {
        const n = stepsPerStage[s];
        const arr = (stats[sk] && stats[sk][s]) || [];
        for (let i=0;i<n;i++){
          const td = document.createElement('td');
          td.className = 'fusion-compact__cell fusion-compact__step';
          const v = (Array.isArray(arr) && i < arr.length) ? arr[i] : null;
          td.textContent = (v == null ? '-' : String(v));
          row.appendChild(td);
        }
      });
      tbody.appendChild(row);
    });

    const totalRow = document.createElement('tr');
    totalRow.className = 'fusion-compact__total';
    const totalTh = document.createElement('th');
    totalTh.className = 'fusion-compact__stat';
    totalTh.textContent = 'TOTAL';
    totalRow.appendChild(totalTh);
    stageList.forEach(s => {
      const n = stepsPerStage[s];
      const totalArr = (stats.TOTAL && stats.TOTAL[s]) || [];
      for (let i=0;i<n;i++){
        let val = (Array.isArray(totalArr) && i < totalArr.length) ? totalArr[i] : null;
        if (val == null) {
          let sum = 0; let had = false;
          ['HP','MP','STR','CONS','INT','SPRT','DEX'].forEach(sk2 => {
            const a = (stats[sk2] && stats[sk2][s]) || [];
            if (Array.isArray(a) && i < a.length && a[i] != null) { sum += Number(a[i]); had = true; }
          });
          val = had ? sum : null;
        }
        const td = document.createElement('td');
        td.className = 'fusion-compact__cell total-cell';
        td.textContent = (val == null ? '-' : String(val));
        totalRow.appendChild(td);
      }
    });
    tbody.appendChild(totalRow);

    table.appendChild(tbody);
    container.appendChild(table);
    return container;
  }

  function renderList(pets){
    const host = $('#pet-container');
    if (!host) return;
    host.innerHTML = '';

    pets.forEach(p => {
      const card = document.createElement('details');
      card.className = 'pet-card pet-row';

      const summary = document.createElement('summary');
      summary.className = 'pet-card__summary';

      const title = document.createElement('div');
      title.className = 'pet-title';

      const iconWrap = document.createElement('div');
      iconWrap.style.display = 'inline-flex';
      iconWrap.style.alignItems = 'center';
      iconWrap.style.gap = '8px';

      // Resolve mapping by: display, raw (key), normalized forms
      const mapCand = [
        p.name, p.key,
        (p.data && p.data.displayName) || '',
        (p.data && p.data.name) || ''
      ];
      let mapped = null;
      for (let k of mapCand){
        if (!k) continue;
        if (ICON_MAP && ICON_MAP[k]) { mapped = ICON_MAP[k]; break; }
        const nk = normName(k);
        if (ICON_MAP_NORM && ICON_MAP_NORM[nk]) { mapped = ICON_MAP_NORM[nk]; break; }
      }
      
      // Only show pet icon if: 1) mapping found, OR 2) name is "Fat Duck"
      const isFatDuck = (p.name === 'Fat Duck' || p.key === 'Fat Duck' || (p.data && p.data.displayName === 'Fat Duck'));
      const shouldShowPetIcon = mapped || isFatDuck;
      
      if (shouldShowPetIcon) {
        const img = document.createElement('img');
        img.className = 'pet-icon';
        img.alt = p.name || '';
        if (mapped) {
          img.onerror = function(){ this.onerror = null; this.src = 'assets/images/logo.png'; };
          img.src = mapped;
        } else if (isFatDuck) {
          img.src = 'assets/images/pets/Fat_Duck_3.jpeg';
          img.onerror = function(){ this.onerror = null; this.src = 'assets/images/logo.png'; };
        }
        iconWrap.appendChild(img);
      }

      const cls = document.createElement('img');
      cls.className = 'class-logo';
      const inferred = inferClass(p.data && p.data.stats || {});
      cls.src = 'assets/images/class_logo/' + inferred + '.png';
      cls.alt = 'class';
      cls.onerror = function(){ this.onerror=null; this.src='assets/images/logo.png'; };

      iconWrap.appendChild(cls);

      const nameEl = document.createElement('h3');
      nameEl.className = 'pet-name';
      nameEl.textContent = p.name || p.key;

      title.appendChild(iconWrap);
      title.appendChild(nameEl);

      // Ultimate total pill on the right
      const ultTotal = computeUltimateTotal((p.data && p.data.stats) || {});
      if (ultTotal != null) {
        const pill = document.createElement('span');
        pill.className = 'pet-pill';
        pill.textContent = 'Ultimate • ' + ultTotal;
        summary.appendChild(pill);
      }

      summary.appendChild(title);

      const hint = document.createElement('span');
      hint.className = 'pet-hint';
      hint.textContent = 'Click to reveal detailed fusion values.';
      summary.appendChild(hint);

      const body = document.createElement('div');
      body.className = 'pet-body';
      const table = buildStageTable((p.data && p.data.stats) || {});
      body.appendChild(table);

      card.appendChild(summary);
      card.appendChild(body);
      host.appendChild(card);
    });
  }

  function filterAndRender(){
    if (!ICON_READY || !DATA_READY) return;
    const src = toArray(window.PET_DATA);
    const qEl = document.getElementById('pet-search-input');
    const q = (qEl && qEl.value || '').toLowerCase().trim();
    let list = !q ? src : src.filter(p => (p.name||'').toLowerCase().includes(q));

    function hasIcon(p){
      const mapCand = [p.name, p.key, (p.data && p.data.displayName) || '', (p.data && p.data.name) || ''];
      let mapped = null;
      for (let k of mapCand){
        if (!k) continue;
        if (ICON_MAP && ICON_MAP[k]) { mapped = ICON_MAP[k]; break; }
        const nk = normName(k);
        if (ICON_MAP_NORM && ICON_MAP_NORM[nk]) { mapped = ICON_MAP_NORM[nk]; break; }
      }
      const isFatDuck = (p.name === 'Fat Duck' || p.key === 'Fat Duck' || (p.data && p.data.displayName === 'Fat Duck'));
      return !!(mapped || isFatDuck);
    }

    list = list.slice().sort((a,b)=>{
      const aHas = hasIcon(a) ? 0 : 1;
      const bHas = hasIcon(b) ? 0 : 1;
      if (aHas !== bHas) return aHas - bHas;
      const an = (a.name || a.key || '').toLowerCase();
      const bn = (b.name || b.key || '').toLowerCase();
      return an.localeCompare(bn);
    });

    renderList(list);
  }

  function init(){
    document.addEventListener('petdata:ready', function(){ DATA_READY = true; filterAndRender(); });
    const qEl = document.getElementById('pet-search-input');
    if (qEl) qEl.addEventListener('input', filterAndRender);
    // load mapping first, then render
    loadIconMap().finally(()=>{
      ICON_READY = true;
      if (window.PET_DATA && (Array.isArray(window.PET_DATA) ? window.PET_DATA.length : Object.keys(window.PET_DATA||{}).length)) {
        DATA_READY = true;
      }
      filterAndRender();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
