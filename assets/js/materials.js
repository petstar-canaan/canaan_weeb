// Materials page renderer (vertical list with localized names and icons)
(function () {
  const DATA_URL = "assets/data/materials.json";

  const $ = (sel) => document.querySelector(sel);

  function getLang() {
    // 1) align with global currentLang set by app.js
    if (typeof window.currentLang === "string" && window.currentLang) {
      return window.currentLang;
    }
    // 2) fallback to persisted choice
    try {
      const stored = window.localStorage
        ? window.localStorage.getItem("canaan:lang")
        : null;
      if (stored) return stored;
    } catch (_) {
      /* ignore */
    }
    // 3) fallback to document language or fr
    return document.documentElement.lang || "fr";
  }

  function t(key, fallback) {
    const lang = getLang();
    const ui =
      (window.TRANSLATION_RESOURCES &&
        window.TRANSLATION_RESOURCES.uiText &&
        window.TRANSLATION_RESOURCES.uiText[lang]) ||
      {};
    return ui[key] ?? fallback;
  }

  // Fix common mojibake when UTF-8 text is read as Latin-1 (e.g., "MatÃ©riaux" -> "Matériaux")
  function fixMojibake(s) {
    try {
      if (typeof s !== 'string') return s;
      if (!/[ÃÂâ€™œž]/.test(s)) return s; // quick check: contains typical mojibake chars
      const bytes = new Uint8Array(Array.from(s, ch => ch.charCodeAt(0) & 0xFF));
      const decoded = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
      return decoded || s;
    } catch (_) {
      return s;
    }
  }

  function getMaterialName(id) {
    // Toujours afficher le nom anglais original du jeu
    const materials = window.MATERIALS_ORIGINAL || {};
    try {
      const rec = materials[id];
      const name = rec && rec.translations && rec.translations.en;
      return name || id;
    } catch (_) {
      return id;
    }
  }

  function getCityName(city) {
    if (!city || typeof city !== "object") return "";
    return city.id || "";
  }

  function normalizeIconPath(p){ if(!p) return ''; return p.startsWith('/') ? p.slice(1) : p; }

  function createIcon(material) {
    const wrapper = document.createElement("span");
    wrapper.className = "materials-item__icon";

    const primary = material && material.icon ? String(material.icon) : `assets/images/materials/${material.id}.png`;
    const img = document.createElement("img");
    img.alt = getMaterialName(material.id);
    img.decoding = "async";
    img.loading = "lazy";

    let triedFallback = false;
    img.onerror = () => {
      if (!triedFallback) {
        triedFallback = true;
        img.src = `assets/images/materials/${material.id}.png?v=${Date.now()}`;
      } else {
        img.onerror = null;
        wrapper.classList.add("is-placeholder");
        wrapper.textContent = getMaterialName(material.id).slice(0, 2).toUpperCase();
      }
    };
    const iconPath = normalizeIconPath(primary);
    img.src = `${iconPath}?v=${Date.now()}`;
    wrapper.appendChild(img);
    return wrapper;
  }

  function createCityBadges(cityList) {
    const container = document.createElement("div");
    container.className = "materials-item__locations";

    if (!cityList.length) {
      const span = document.createElement("span");
      span.className = "materials-item__empty";
      span.textContent = t("materialsNoLocation", "Aucune ville renseignee");
      container.appendChild(span);
      return container;
    }

    cityList.forEach((city) => {
      const badge = document.createElement("span");
      badge.className = "materials-item__badge";
      const name = city?.name?.[getLang()] || city?.name || city?.id || "Unknown City";
      const levelLabel = t("materialsLevel", "Niveau");
      const levelText = city.level ? `${levelLabel} ${city.level}` : "";
      badge.textContent = levelText ? `${name} - ${levelText}` : name;
      container.appendChild(badge);
    });

    return container;
  }

  function buildTable(dataset) {
    const host = $("#materials-matrix");
    if (!host) return;

    const scroller = document.createElement("div");
    scroller.className = "materials-table";

    const table = document.createElement("table");
    table.className = "materials-table__inner";

    const thead = document.createElement("thead");
    const headRow = document.createElement("tr");

    const thMaterial = document.createElement("th");
    thMaterial.className = "materials-table__th materials-table__th--material";
    thMaterial.textContent = t("materialsMaterial", "Materiau");
    headRow.appendChild(thMaterial);

    const thLocations = document.createElement("th");
    thLocations.className = "materials-table__th materials-table__th--locations";
    thLocations.textContent = t("materialsLocations", "Villes de recolte");
    headRow.appendChild(thLocations);

    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    const materials = Array.isArray(dataset.materials) ? dataset.materials : [];
    const cities = Array.isArray(dataset.cities) ? dataset.cities : [];

    materials.forEach((material) => {
      const row = document.createElement("tr");
      row.className = "materials-item";

      const cellMaterial = document.createElement("td");
      cellMaterial.className = "materials-item__material";

      const icon = createIcon(material);
      const label = document.createElement("span");
      label.className = "materials-item__name";
      label.textContent = getMaterialName(material.id);

      cellMaterial.append(icon, label);

      const cellLocations = document.createElement("td");
      cellLocations.className = "materials-item__list";

      const availableIn = cities
        .filter((city) =>
          Array.isArray(city.materials)
            ? city.materials.includes(material.id)
            : Boolean(
                city.availability &&
                  (city.availability[material.id] || city.availability[material.key])
              )
        )
        .sort((a, b) => (a.level ?? 0) - (b.level ?? 0));

      cellLocations.appendChild(createCityBadges(availableIn));

      row.append(cellMaterial, cellLocations);
      tbody.appendChild(row);
    });

    table.appendChild(tbody);
    scroller.appendChild(table);
    host.replaceChildren(scroller);
  }

  function setPageTexts() {
    const heading = $("#materials-heading");
    const description = $("#materials-description");
    if (heading) heading.textContent = fixMojibake(t("materialsHeading", "Materiaux recoltables"));
    if (description) {
      description.textContent = fixMojibake(t(
        "materialsDescription",
        "Tableau des ressources recoltables par ville avec restrictions de niveau."
      ));
    }
    const navMat = document.querySelector('[data-i18n="navMaterials"]');
    if (navMat) navMat.textContent = fixMojibake(t("navMaterials", "Materiaux"));
  }

  let datasetCache = null;

  async function loadData() {
    const res = await fetch(DATA_URL, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    try {
      // Sauvegarde du dictionnaire global des matériaux
      window.MATERIALS_ORIGINAL = data.materials;
    } catch (_) {}
    datasetCache = data;
    try { window.datasetCache = datasetCache; } catch (_) {}
    return data;
  }

  async function init() {
    setPageTexts();
    // Re-apply shortly after to catch currentLang set by app.js
    try { setTimeout(setPageTexts, 0); } catch(_) {}
    try { document.documentElement.lang = getLang(); } catch(_) {}
    try { if (typeof updateUIText === 'function') updateUIText(); } catch(_) {}
    try {
      const data = datasetCache || (await loadData());
      // Adapt input objects to arrays expected by renderer
      if (!Array.isArray(data.materials) && data.materials && data.cities) {
        const materialsArr = Object.entries(data.materials).map(([id, info]) => ({
          id,
          icon: info?.icon,
          translations: info?.translations || {},
        }));
        const citiesArr = Object.entries(data.cities).map(([id, info]) => ({
          id,
          level: info?.level,
          materials: Object.keys(data.availability || {}).filter((mat) =>
            Array.isArray((data.availability || {})[mat]) &&
            (data.availability || {})[mat].includes(id)
          ),
        }));
        data.materials = materialsArr;
        data.cities = citiesArr;
        datasetCache = data;
      }
      buildTable(data);
      try { console.log("✅ City names restored on materials page."); } catch (_) {}
    } catch (error) {
      console.error("[materials] load failed", error);
      const host = $("#materials-matrix");
      if (host) host.textContent = "Impossible de charger les materiaux.";
    }
  }

  document.addEventListener("DOMContentLoaded", init);
  document.addEventListener("lang:changed", () => {
    if (!datasetCache) return;
    setPageTexts();
    try { if (typeof updateUIText === 'function') updateUIText(); } catch(_) {}
    buildTable(datasetCache);
  });
})();





