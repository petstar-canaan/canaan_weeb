// Pets grid builder for fusion.html
(function(){
  function toArray(data){
    if (Array.isArray(data)) return data;
    if (data && typeof data === 'object') {
      return Object.keys(data).map((k)=>{
        const v = data[k] || {};
        const name = v.displayName || v.name || k;
        const id = String(name).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
        return { id, name, rarity: v.rarity || (v.meta && v.meta.rarity) || '' };
      });
    }
    return [];
  }

  function buildPetsGrid(){
    const container = document.getElementById('pet-container');
    const searchInput = document.getElementById('pet-search-input');
    const noResults = document.getElementById('no-results');

    if (!container) return;

    function renderPets(pets){
      container.innerHTML = '';
      if (pets.length === 0) {
        if (noResults) noResults.hidden = false;
        return;
      }
      if (noResults) noResults.hidden = true;

      pets.forEach(pet => {
        const card = document.createElement('div');
        card.className = 'pet-card';
        card.innerHTML = `
          <div class="pet-card__image">
            <img src="assets/images/pets/${pet.id}.png" alt="${pet.name||''}" onerror="this.onerror=null;this.src='assets/images/pets/placeholder.png'">
          </div>
          <div class="pet-card__name">${pet.name||''}</div>
          <div class="pet-card__rarity">${pet.rarity || ''}</div>
        `;
        card.addEventListener('click', () => {
          try { window.location.href = `pet-detail.html?id=${encodeURIComponent(pet.id)}`; } catch(_) {}
        });
        container.appendChild(card);
      });
    }

    function filterPets(query){
      const q = (query || '').toLowerCase().trim();
      const src = toArray(window.PET_DATA);
      if (!q) { renderPets(src); return; }
      const filtered = src.filter(pet => (pet.name||'').toLowerCase().includes(q));
      renderPets(filtered);
    }

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        filterPets(e.target.value);
      });
    }

    const initial = toArray(window.PET_DATA);
    renderPets(initial);
    document.addEventListener('petdata:ready', ()=>{
      filterPets(searchInput && searchInput.value || '');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildPetsGrid);
  } else {
    buildPetsGrid();
  }
})();
