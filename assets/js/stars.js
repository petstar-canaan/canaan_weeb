// Stars data page: render, sort, export
(function(){
  const $ = (sel) => document.querySelector(sel);
  function getLang(){ return (window.currentLang || document.documentElement.lang || 'en'); }
  function t(key, fallback){ const res=(window.TRANSLATION_RESOURCES&&window.TRANSLATION_RESOURCES.uiText)||{}; const ui=res[getLang()]||res.en||{}; return ui[key] ?? fallback ?? key; }

  const STAR_DATA = [
    { from:0, to:1, success:99.92, multiplier:1.02 },
    { from:1, to:2, success:97.19, multiplier:1.05 },
    { from:2, to:3, success:93.15, multiplier:1.07 },
    { from:3, to:4, success:87.17, multiplier:1.10 },
    { from:4, to:5, success:79.25, multiplier:1.15 },
    { from:5, to:6, success:69.39, multiplier:1.20 },
    { from:6, to:7, success:57.59, multiplier:1.25 },
    { from:7, to:8, success:43.85, multiplier:1.30 },
    { from:8, to:9, success:28.17, multiplier:1.38 },
    { from:9, to:10, success:10.55, multiplier:1.50 },
    { from:10, to:11, success:7.00, multiplier:1.60 },
    { from:11, to:12, success:5.00, multiplier:1.70 },
    { from:12, to:13, success:3.56, multiplier:1.80 },
    { from:13, to:14, success:2.56, multiplier:1.95 },
    { from:14, to:15, success:1.84, multiplier:2.20 },
    { from:15, to:16, success:1.60, multiplier:2.35 },
    { from:16, to:17, success:1.40, multiplier:2.50 },
    { from:17, to:18, success:1.20, multiplier:2.65 },
    { from:18, to:19, success:1.00, multiplier:2.90 },
    { from:19, to:20, success:0.80, multiplier:3.20 },
  ];

  let sortKey = 'from';
  let sortDir = 'asc';

  function fmtPct(val){ return `${(Number(val)||0).toFixed(2)}%`; }
  function fmtMul(val){ return (Number(val)||0).toFixed(2); }

  function renderRows(){
    const tbody = $('#stars-tbody'); if (!tbody) return;
    const data = STAR_DATA.slice().sort((a,b)=>{
      const k = sortKey;
      const av = a[k]; const bv = b[k];
      if (av < bv) return sortDir==='asc'? -1 : 1;
      if (av > bv) return sortDir==='asc'? 1 : -1;
      return 0;
    });
    tbody.innerHTML='';
    data.forEach(row => {
      const tr = document.createElement('tr');
      const tdFrom = document.createElement('td'); tdFrom.textContent = `${row.from} → ${row.to}`; tr.appendChild(tdFrom);
      const tdSucc = document.createElement('td'); tdSucc.textContent = fmtPct(row.success); tr.appendChild(tdSucc);
      const tdMul = document.createElement('td'); tdMul.textContent = fmtMul(row.multiplier); tr.appendChild(tdMul);
      tbody.appendChild(tr);
    });
  }

  function setupSort(){
    const head = document.querySelectorAll('#stars-table thead th');
    head.forEach(th => {
      th.addEventListener('click', ()=>{
        const keyMap = { 'from': 'from', 'success': 'success', 'multiplier': 'multiplier' };
        const key = th.getAttribute('data-key');
        const k = keyMap[key] || 'from';
        if (sortKey === k) sortDir = (sortDir==='asc'?'desc':'asc'); else { sortKey = k; sortDir='asc'; }
        document.querySelectorAll('#stars-table thead th').forEach(x=>x.classList.remove('sort-asc','sort-desc'));
        th.classList.add(sortDir==='asc'?'sort-asc':'sort-desc');
        renderRows();
      });
    });
  }

  function toCsv(){
    const lines = [];
    lines.push([t('starsColFromTo','From → To'), t('starsColSuccess','Success %'), t('starsColMultiplier','Multiplier')].join(','));
    STAR_DATA.forEach(r=>{
      lines.push([`${r.from} -> ${r.to}`, (r.success).toFixed(2), (r.multiplier).toFixed(2)].join(','));
    });
    return lines.join('\n');
  }

  function toExcelHtml(){
    const rows = STAR_DATA.map(r=>`<tr><td>${r.from} → ${r.to}</td><td>${(r.success).toFixed(2)}%</td><td>${(r.multiplier).toFixed(2)}</td></tr>`).join('');
    return `<table><thead><tr><th>${t('starsColFromTo','From → To')}</th><th>${t('starsColSuccess','Success %')}</th><th>${t('starsColMultiplier','Multiplier')}</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  function download(name, mime, content){
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click();
    setTimeout(()=>{ URL.revokeObjectURL(url); a.remove(); }, 0);
  }

  function init(){
    renderRows();
    setupSort();
    const btnCsv = $('#btn-download-csv'); if (btnCsv) btnCsv.addEventListener('click', ()=> download('stars.csv','text/csv;charset=utf-8', toCsv()));
    const btnXls = $('#btn-download-xls'); if (btnXls) btnXls.addEventListener('click', ()=> download('stars.xls','application/vnd.ms-excel', toExcelHtml()));
  }

  document.addEventListener('DOMContentLoaded', init);
})();
