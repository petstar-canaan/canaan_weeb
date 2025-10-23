// === assets/js/pet-data.js ===
// Charge/Expose PET_DATA puis notifie le front quand c'est prêt.

(function () {
  // Si PET_DATA est déjà construit ailleurs, on ne l'écrase pas.
  window.PET_DATA = window.PET_DATA || {};

  // Exemple: si tu fais un fetch ici, assure-toi d'appeler notify() à la fin.
  // fetch('data/pets.enriched.json').then(r=>r.json()).then(json => {
  //   window.PET_DATA = json;
  //   notify();
  // });

  function notify() {
    try {
      const count = Object.keys(window.PET_DATA || {}).length;
      document.dispatchEvent(new CustomEvent('petdata:ready', { detail: { count } }));
    } catch (e) {
      console.error('petdata:ready dispatch failed', e);
    }
  }

  // Cas 1 : les données sont déjà présentes au chargement du fichier
  if (window.PET_DATA && Object.keys(window.PET_DATA).length) {
    notify();
  } else {
    // Cas 2 : si un autre script remplit PET_DATA plus tard, expose une API simple
    window.__setPetData = function (data) {
      window.PET_DATA = data || {};
      notify();
    };

    // Option : charger les données JSON si disponibles
    try {
      fetch('data/pets.enriched.json', { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (json) { window.PET_DATA = json || {}; notify(); })
        .catch(function (e) { console.warn('[pet-data] JSON not loaded (non bloquant):', e); });
    } catch (e) {
      // environnement sans fetch
    }
  }
})();
