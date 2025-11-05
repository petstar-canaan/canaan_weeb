// Canaan site - Main app logic with native simulation links
(function(){
  const $ = (sel) => document.querySelector(sel);
  
  function getLang(){
    if (typeof window.currentLang === 'string' && window.currentLang) return window.currentLang;
    try { const s = localStorage.getItem('canaan:lang'); if (s) return s; } catch(_) {}
    return document.documentElement.lang || 'en';
  }
  
  function t(key, fallback){
    const res = (window.TRANSLATION_RESOURCES && window.TRANSLATION_RESOURCES.uiText) || {};
    const ui = res[getLang()] || res.en || {};
    return ui[key] ?? fallback ?? key;
  }

  function ensureNavLinks(){
    const nav = $('.nav-links');
    if (!nav) return;

    const p = (location.pathname || '').toLowerCase();
    const navStructure = [
      { href: 'fusion.html', key: 'navFusion', text: 'Tables de fusion' },
      { href: 'maps.html', key: 'navMaps', text: 'Cartes des instances' },
      { href: 'materials.html', key: 'navMaterials', text: 'Matériaux' },
      { href: 'fusion-sim.html', key: 'navFusionSim', text: 'Simulation de Fusion' },
      { href: 'stars.html', key: 'navStars', text: 'Étoiles d\'équipement' },
      { href: 'star-sim.html', key: 'navStarSim', text: 'Simulation d\'étoiles' },
      { href: 'comment_jouer.html', key: 'navHowToPlay', text: 'Comment jouer' }
    ];

    // Clear existing nav links to avoid duplicates and reorder issues
    while (nav.firstChild) nav.removeChild(nav.firstChild);

    navStructure.forEach(item => {
      const link = document.createElement('a');
      link.href = item.href;
      link.className = 'nav-link';
      link.setAttribute('data-i18n', item.key);
      link.textContent = t(item.key, item.text);
      if (p.includes(item.href)) link.classList.add('is-active');
      nav.appendChild(link);
    });
  }

  function init(){
    ensureNavLinks();
    document.addEventListener('lang:changed', ensureNavLinks);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
