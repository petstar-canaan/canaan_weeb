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

  const rateMap = new Map(STAR_DATA.map(r=>[`${r.from}->${r.to}`, r]));

  const state = { cur: 0, attempt: 0 };

  function populateStart(){
    const sel = $('#start-star'); if (!sel) return;
    sel.innerHTML='';
    for(let i=0;i<=20;i++){ const opt=document.createElement('option'); opt.value=String(i); opt.textContent=String(i); sel.appendChild(opt); }
  }

  function populateTarget(){
    const sel = $('#target-star'); if (!sel) return;
    sel.innerHTML='';
    for(let i=0;i<=20;i++){ const opt=document.createElement('option'); opt.value=String(i); opt.textContent=String(i); if(i===20) opt.selected=true; sel.appendChild(opt); }
  }

  function getRateFor(from){
    const rec = rateMap.get(`${from}->${from+1}`);
    return rec ? { pct: rec.success, mul: rec.multiplier } : { pct: 0, mul: 1 };
  }

  function addRow(idx, from, to, pct, mul, ok){
    const tb = $('#sim-tbody'); if (!tb) return;
    const tr = document.createElement('tr');
    const td1 = document.createElement('td'); td1.textContent=String(idx); tr.appendChild(td1);
    const td2 = document.createElement('td'); td2.textContent=String(from); tr.appendChild(td2);
    const td3 = document.createElement('td'); td3.textContent=String(to); tr.appendChild(td3);
    const td4 = document.createElement('td'); td4.textContent=`${(pct).toFixed(2)}%`; tr.appendChild(td4);
    const td5 = document.createElement('td'); td5.textContent=(mul).toFixed(2); tr.appendChild(td5);
    const td6 = document.createElement('td'); td6.textContent= ok ? 'Success' : 'Fail'; tr.appendChild(td6);
    tb.appendChild(tr);
  }

  function clearRows(){ const tb=$('#sim-tbody'); if (tb) tb.innerHTML=''; }

  function toCsv(){
    const tb=$('#sim-tbody'); const rows=Array.from(tb?.querySelectorAll('tr')||[]).map(tr=>Array.from(tr.children).map(td=>td.textContent||''));
    rows.unshift([t('colUpgrade','#'), t('colFromStar','From'), t('colToStar','To'), t('colSuccessPct','Success %'), t('colMultiplier','Multiplier'), t('colResult','Result')]);
    return rows.map(r=>r.join(',')).join('\n');
  }

  function toExcelHtml(){
    const tb=$('#sim-tbody'); const rows=Array.from(tb?.querySelectorAll('tr')||[]).map(tr=>`<tr>${Array.from(tr.children).map(td=>`<td>${td.textContent||''}</td>`).join('')}</tr>`).join('');
    return `<table><thead><tr><th>${t('colUpgrade','#')}</th><th>${t('colFromStar','From')}</th><th>${t('colToStar','To')}</th><th>${t('colSuccessPct','Success %')}</th><th>${t('colMultiplier','Multiplier')}</th><th>${t('colResult','Result')}</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  function download(name, mime, content){
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(url); a.remove(); }, 0);
  }

  function simulateOne(){
    if (state.cur >= 20) return;
    const useDefault = $('#use-default').checked;
    const custom = Math.max(0, Math.min(100, Number($('#custom-rate').value)||0));
    const protect = $('#use-memory')?.checked;
    const from = state.cur;
    const target = from + 1;
    const { pct, mul } = useDefault ? getRateFor(from) : { pct: custom, mul: (rateMap.get(`${from}->${target}`)?.multiplier||1) };
    const ok = (Math.random()*100) < pct;
    state.attempt += 1;
    let resultStar = from;
    if (ok) {
      resultStar = Math.min(20, target);
    } else if (!protect) {
      if (from >= 8) resultStar = 0; else resultStar = Math.max(0, from - 2);
    } else {
      resultStar = from; // no change when protected
    }
    state.cur = resultStar;
    addRow(state.attempt, from, target, pct, mul, ok);
  }

  function runSim(){
    const count = Math.max(1, Math.min(10000, Number($('#upgrades-count').value)||1));
    const targetStar = Math.max(0, Math.min(20, Number($('#target-star')?.value)||20));
    for(let i=0;i<count;i++) { 
      simulateOne(); 
      // Arrêt si l'étoile désirée est atteinte ou si on atteint 20 étoiles
      if (state.cur >= targetStar) break;
    }
  }

  function wire(){
    populateStart();
    populateTarget();
    // initialize state.cur and keep in sync with selector
    const startSel = $('#start-star');
    state.cur = Number(startSel?.value)||0;
    if (startSel) startSel.addEventListener('change', ()=>{ state.cur = Number(startSel.value)||0; });
    const selDefault = $('#use-default');
    const rowCustom = $('#custom-rate-row');
    if (selDefault) selDefault.addEventListener('change',()=>{ rowCustom.style.display = selDefault.checked ? 'none':'grid'; });
    const btnRun = $('#btn-run'); if (btnRun) btnRun.addEventListener('click', runSim);
    const btnClr = $('#btn-clear'); if (btnClr) btnClr.addEventListener('click', ()=>{ clearRows(); state.attempt=0; state.cur = Number(startSel?.value)||0; });
    const exCsv = $('#btn-export-csv'); if (exCsv) exCsv.addEventListener('click', ()=> download('star-sim.csv','text/csv;charset=utf-8', toCsv()));
    const exXls = $('#btn-export-xls'); if (exXls) exXls.addEventListener('click', ()=> download('star-sim.xls','application/vnd.ms-excel', toExcelHtml()));
  }

  document.addEventListener('DOMContentLoaded', wire);
})();
