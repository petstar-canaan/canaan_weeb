(() => {
  // Filet de sécurité : garantir un objet PET_DATA pour éviter un crash si le script n'est pas prêt
  window.PET_DATA =
    typeof window.PET_DATA === "object" && window.PET_DATA ? window.PET_DATA : {};
  const STAGE_ORDER = [
    "Genius 1",
    "Genius 2",
    "Genius 3",
    "Supreme 1",
    "Supreme 2",
    "Supreme 3",
    "Ultimate",
  ];

  const STAGE_CLASS_MAP = {
    "Genius 1": "stage-genius",
    "Genius 2": "stage-genius",
    "Genius 3": "stage-genius",
    "Supreme 1": "stage-supreme",
    "Supreme 2": "stage-supreme",
    "Supreme 3": "stage-mythic",
    Ultimate: "stage-mythic",
  };

  const LANGUAGE_STORAGE_KEY = "canaan:lang";
  const FLAG_PATH = (lc) => {
    if (lc === "fil") return "assets/images/flags/tl.svg"; // Filipino uses TL flag asset
    return `assets/images/flags/${lc}.svg`;
  };
  const normalizeLanguageConfig = () => {
    const cfg = window.LANGUAGE_CONFIG || {};
    if (Array.isArray(cfg)) {
      return cfg.filter(Boolean).map((x) => ({
        code: x.code,
        label: x.label || x.code,
        icon: x.icon || FLAG_PATH(x.code),
        alt: x.alt || `${x.label || x.code} flag`,
      }));
    }
    const locales = Array.from(new Set([].concat(cfg.locales || [])));
    const labels = cfg.labels || {};
    // Build icon path from local assets (prefer images over emoji in menu)
    const arr = locales.map((code) => ({
      code,
      label: labels[code] || code,
      icon: FLAG_PATH(code),
      alt: `${labels[code] || code} flag`,
    }));
    return arr;
  };
  const SUPPORTED_LANGS = new Set(normalizeLanguageConfig().map(({ code }) => code));

  // Provide minimal UI text fallback if translations.js failed to load
  (function ensureUiTextFallback() {
    const DEFAULT_UI_TEXT = {
      fr: {
        navFusion: "Tables de fusion",
        navMaps: "Cartes des instances",
        navMaterials: "Mat�riaux",
        navHowTo: "Comment jouer",
        materialsHeading: "Mat�riaux r�coltables",
        materialsDescription:
          "Tableau des ressources r�coltables par ville avec restrictions de niveau.",
        materialsCity: "Ville / Zone",
        materialsLevel: "Niveau",
        materialsMaterial: "Mat�riau",
        materialsLocations: "Villes de r�colte",
        materialsNoLocation: "Aucune ville renseign�e",
        siteTitle: "Atlas des Fusions de Canaan",
        heroTitle: "Ma�trisez vos familiers et l'univers de Canaan",
        heroSubtitle:
          "Tables de fusion pr�cises et outils multilingues pour chaque aventurier.",
        fusionHeading: "Planificateur de fusion",
        fusionDescription:
          "Choisissez un familier pour explorer chaque palier avec des statistiques fid�les.",
        noResults: "Aucun familier ne correspond � votre recherche.",
        expandHint: "Cliquez pour afficher les valeurs d�taill�es de fusion.",
        searchPlaceholder: "Rechercher un familier...",
        mapsHeading: "Carte des instances et donjons",
        mapsDescription: "Consultez les trac�s et lieux cl�s des donjons de Canaan.",
        navHowToPlay: "Comment jouer",
        mapsOpenButton: "Ouvrir la carte",
        mapsCloseButton: "Fermer la carte",
      },
      en: {
        navFusion: "Fusion Tables",
        navMaps: "Instance Maps",
        navMaterials: "Materials",
        navHowTo: "How to Play",
        materialsHeading: "Gathering materials",
        materialsDescription:
          "List of harvestable resources by city with level requirements.",
        materialsCity: "City / Zone",
        materialsLevel: "Level",
        materialsMaterial: "Material",
        materialsLocations: "Harvest locations",
        materialsNoLocation: "No city recorded",
        siteTitle: "Canaan Fusion Atlas",
        heroTitle: "Master your pets and the world of Canaan",
        heroSubtitle:
          "Accurate fusion tables and multilingual tools for every adventurer.",
        fusionHeading: "Fusion Planner",
        fusionDescription:
          "Select a pet to inspect every fusion stage with game-accurate stats.",
        noResults: "No pet matches your search.",
        expandHint: "Click to reveal detailed fusion values.",
        searchPlaceholder: "Search for a pet...",
        mapsHeading: "Instance and dungeon maps",
        mapsDescription: "Explore layouts and key locations for Canaan dungeons.",
        mapsOpenButton: "Open maps",
        navHowToPlay: "How to Play",
        mapsCloseButton: "Close maps",
      },
    };
    if (!window.TRANSLATION_RESOURCES || typeof window.TRANSLATION_RESOURCES !== "object") {
      window.TRANSLATION_RESOURCES = { uiText: DEFAULT_UI_TEXT };
    } else if (!window.TRANSLATION_RESOURCES.uiText) {
      window.TRANSLATION_RESOURCES.uiText = DEFAULT_UI_TEXT;
    }
})();

  const INSTANCE_MAPS = [
    "Temple of Trials",
    "Crimson Fortress",
    "Coral Depths",
    "Clockwork Citadel",
    "Twilight Grove",
    "Frostwind Caverns",
  ];
  const MAPS_DATA_URL = "assets/data/instance-maps.json";
  const PET_ICON_URL = "assets/data/pet-icons.json";

  const AUTO_NAME_REPLACERS = {
    fr: [
      { pattern: /’/g, replace: "'" },
      { pattern: /\bOMG Chameleon\b/gi, replace: "Cam\u00E9l\u00E9on OMG" },
      { pattern: /\bSun Flower\b/gi, replace: "Tournesol" },
      { pattern: /\bSea Monster\b/gi, replace: "Monstre marin" },
      { pattern: /\b9 Tales'?s Baby\b/gi, replace: "B\u00E9b\u00E9 des 9 Queues" },
      { pattern: /\b9 Tales\b/gi, replace: "9 Queues" },
      { pattern: /\bDragon's Baby\b/gi, replace: "B\u00E9b\u00E9 de Dragon" },
      { pattern: /\bDevil's Baby\b/gi, replace: "B\u00E9b\u00E9 du D\u00E9mon" },
      { pattern: /\bAngel's Baby\b/gi, replace: "B\u00E9b\u00E9 de l'Ange" },
      { pattern: /\bDragon Baby\b/gi, replace: "B\u00E9b\u00E9 de Dragon" },
      { pattern: /\bBaby\b/gi, replace: "B\u00E9b\u00E9" },
      { pattern: /\bDragon\b/gi, replace: "Dragon" },
      { pattern: /\bKnight\b/gi, replace: "Chevalier" },
      { pattern: /\bSoldier\b/gi, replace: "Soldat" },
      { pattern: /\bDevil\b/gi, replace: "D\u00E9mon" },
      { pattern: /\bAngel\b/gi, replace: "Ange" },
      { pattern: /\bSun\b/gi, replace: "Soleil" },
      { pattern: /\bFlower\b/gi, replace: "Fleur" },
      { pattern: /\bPiglet\b/gi, replace: "Porcelet" },
      { pattern: /\bPig\b/gi, replace: "Cochon" },
      { pattern: /\bBear\b/gi, replace: "Ours" },
      { pattern: /\bShrimp\b/gi, replace: "Crevette" },
      { pattern: /\bFrog\b/gi, replace: "Grenouille" },
      { pattern: /\bBug\b/gi, replace: "Insecte" },
      { pattern: /\bBat\b/gi, replace: "Chauve-souris" },
      { pattern: /\bDolphin\b/gi, replace: "Dauphin" },
      { pattern: /\bMushroom\b/gi, replace: "Champignon" },
      { pattern: /\bWisp\b/gi, replace: "Feu follet" },
      { pattern: /\bNight\b/gi, replace: "Nuit" },
      { pattern: /\bSteel\b/gi, replace: "Acier" },
      { pattern: /\bMetal\b/gi, replace: "M\u00E9tal" },
      { pattern: /\bPhantom\b/gi, replace: "Fant\u00F4me" },
      { pattern: /\bRebel\b/gi, replace: "Rebelle" },
      { pattern: /\bTree\b/gi, replace: "Arbre" },
      { pattern: /\bGuard\b/gi, replace: "Garde" },
      { pattern: /\bButterfly\b/gi, replace: "Papillon" },
      { pattern: /\bGriffin\b/gi, replace: "Griffon" },
      { pattern: /\bEvil\b/gi, replace: "Mal\u00E9fique" },
      { pattern: /\bMonster\b/gi, replace: "Monstre" },
      { pattern: /\bDuck\b/gi, replace: "Canard" },
      { pattern: /\bBlack\b/gi, replace: "Noir" },
      { pattern: /\bChameleon\b/gi, replace: "Cam\u00E9l\u00E9on" },
      { pattern: /\bCerebus\b/gi, replace: "Cerb\u00E8re" },
      { pattern: /\bKirin\b/gi, replace: "Kirin" },
      { pattern: /\bLion\b/gi, replace: "Lion" },
      { pattern: /\bCrab\b/gi, replace: "Crabe" },
      { pattern: /\bSprite\b/gi, replace: "Esprit" },
      { pattern: /\bFantasy\b/gi, replace: "Fantaisie" },
      { pattern: /\bTwin\b/gi, replace: "Jumeau" },
      { pattern: /\bBeast\b/gi, replace: "B\u00EAte" },
      { pattern: /\bSea\b/gi, replace: "Marin" },
      { pattern: /\s+/g, replace: " " },
    ],
  };

  const autoTranslateName = (name, lang) => {
    const rules = AUTO_NAME_REPLACERS[lang];
    if (!rules) {
      return name;
    }
    let result = name;
    rules.forEach(({ pattern, replace }) => {
      result = result.replace(pattern, replace);
    });
    if (lang === "fr") {
      result = result.replace(/([A-Za-z0-9\u00C0-\u017F\s]+)'s (\w+)/g, (match, owner, item) => {
        return `${item} de ${owner.trim()}`;
      });
      result = result.replace(/'s/gi, "");
      result = result
        .replace(/\bde le\b/gi, "du")
        .replace(/\bde les\b/gi, "des")
        .replace(/\bde l\b/gi, "de l")
        .replace(/\bde d\b/gi, "de d");
    }
    return result.trim();
  };

  const STAT_ORDER = ["HP", "MP", "STR", "CONS", "INT", "SPRT", "DEX"];
  const EMPTY_CELL = "\u2014";
  let ICON_MAP = null; // displayName -> url
  let hasRenderedOnce = false; // empêche les doublons de rendu
  let pendingIconRefresh = false; // demande un refresh après rendu

  // --- Chargement asynchrone des icônes (ne bloque pas le rendu principal)
  const loadIconMap = async () => {
    if (ICON_MAP !== null) return ICON_MAP;
    try {
      const res = await fetch(PET_ICON_URL, { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const json = await res.json();
      if (json && typeof json === "object") {
        ICON_MAP = json;
        refreshIconsIfRendered();
        return ICON_MAP;
      }
    } catch (e) {
      console.warn("Icon map not available (ok, non bloquant):", e);
    }
    ICON_MAP = {};
    return ICON_MAP;
  };

  const getIconUrl = (displayName) => {
    if (!ICON_MAP) return null;
    const url = ICON_MAP[displayName];
    return typeof url === "string" && url.length ? url : null;
  };

  // --- Dépose/rafraîchit les icônes sur les éléments déjà rendus
  const refreshIconsIfRendered = () => {
    if (!hasRenderedOnce) {
      pendingIconRefresh = true;
      return;
    }
    pendingIconRefresh = false;
    if (!ICON_MAP) return;

    // Cartes: insère/rafraîchit l'icône dans l'entête si possible
    document.querySelectorAll('.pet-card').forEach((card) => {
      const title = card.querySelector('.pet-title');
      const nameEl = card.querySelector('.pet-name');
      const displayName = nameEl ? (nameEl.textContent || '').trim() : '';
      if (!title || !displayName) return;
      let holder = title.querySelector('img.pet-icon');
      const url = getIconUrl(displayName);
      if (!holder) {
        holder = document.createElement('img');
        holder.className = 'pet-icon';
        holder.alt = displayName + ' icon';
        holder.loading = 'lazy';
        holder.decoding = 'async';
        title.prepend(holder);
      }
      if (url) {
        holder.src = url;
        holder.style.display = 'inline-block';
      } else {
        holder.removeAttribute('src');
        holder.style.display = 'none';
      }
    });

    // Suggestions de recherche: chaque ligne possède data-name
  document.querySelectorAll('.search-suggestion').forEach((row) => {
    const raw = row.getAttribute('data-name') || '';
    const name = raw.trim();
    if (!name) return;
    // Toujours utiliser le nom anglais original pour l'affichage
    const pet = getPetRecord(name);
    const displayName = getPetName(pet) || getPetDisplayName(name);
    const url = getIconUrl(displayName);
    let icon = row.querySelector('img.suggestion-icon');
    if (!icon) {
      icon = document.createElement('img');
      icon.className = 'suggestion-icon';
      icon.alt = displayName + ' icon';
      icon.loading = 'lazy';
      icon.decoding = 'async';
      row.prepend(icon);
    }
    if (url) {
      icon.src = url;
      icon.style.display = 'inline-block';
    } else {
      icon.removeAttribute('src');
      icon.style.display = 'none';
    }
  });
};

  const renderAll = () => {
    if (!petContainer) {
      return;
    }
    updateSearchResults();
    hasRenderedOnce = true;
    refreshIconsIfRendered();
  };

  // Considère qu'une valeur n'est "présente" que si elle est réellement non vide.
  // - Nombres: > 0 (les 0 de remplissage ne comptent pas)
  // - Chaînes: non vides après trim
  // - Autres: truthy
  const isPresent = (v) => {
    if (v === null || v === undefined) return false;
    if (typeof v === "number") return Number.isFinite(v) && v > 0;
    if (typeof v === "string") return v.trim().length > 0;
    return !!v;
  };

  let currentLang = "fr";
  try {
    const storedLang = window.localStorage
      ? window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
      : null;
    if (storedLang && SUPPORTED_LANGS.has(storedLang)) {
      currentLang = storedLang;
    }
  } catch (error) {
    // Ignore storage errors (private mode, disabled storage, etc.)
  }

  if (!SUPPORTED_LANGS.has(currentLang)) {
    const docLangRaw = document.documentElement.lang || "";
    const docLang = docLangRaw.split("-")[0];
    if (SUPPORTED_LANGS.has(docLang)) {
      currentLang = docLang;
    }
  }

  window.currentLang = currentLang;

  const T = (key, fallback = "") =>
    ((((window.TRANSLATION_RESOURCES || {}).uiText || {})[
      window.currentLang
    ]) || {})[key] ?? fallback;

  const getActiveLang = () => window.currentLang || currentLang;

  const petContainer = document.getElementById("pet-container");
  const noResultsBanner = document.getElementById("no-results");
  const navFusion = document.querySelector('[data-i18n="navFusion"]');
  const navMaps = document.querySelector('[data-i18n="navMaps"]');
  const heroTitle = document.querySelector('[data-i18n="heroTitle"]');
  const heroSubtitle = document.querySelector('[data-i18n="heroSubtitle"]');
  const siteTitle = document.querySelector('[data-i18n="siteTitle"]');
  const fusionHeading = document.querySelector('[data-i18n="fusionHeading"]');
  const fusionDescription = document.querySelector(
    '[data-i18n="fusionDescription"]',
  );
  const brandLink = document.querySelector(".brand");

  const languageSwitcher = document.getElementById("language-switcher");
  const languageCurrent = document.getElementById("language-current");
  const languageOptions = document.getElementById("language-options");
  const searchBar = document.querySelector(".search-bar");
  const searchInput = document.getElementById("pet-search-input");
  const suggestionList = document.getElementById("pet-search-suggestions");
  const mapsHeading = document.querySelector('[data-i18n="mapsHeading"]');
  const mapsDescription = document.querySelector('[data-i18n="mapsDescription"]');
  const mapToggleButton = document.getElementById("map-toggle-button");
  const mapList = document.getElementById("instance-map-list");
  // Assure la présence du lien "Cartes des instances" même si le HTML est ancien
  const navLinksContainer = document.querySelector(".nav-links");
  const navMapsEl = document.querySelector('a[href="maps.html"]') || null;
  const navMaterialsEl = document.querySelector('a[href="materials.html"]') || null;
  const navHowToEl = document.querySelector('a[href="comment_jouer.html"]') || null;
  let currentQuery = "";

  const getStageClass = (stage) => STAGE_CLASS_MAP[stage] ?? "stage-generic";

  const getStepLabel = (index) => {
    const lang = getActiveLang();
    const label =
      ((window.TRANSLATION_RESOURCES || {}).stepLabel || {})[lang] ?? "Step";
    return `${label} ${index + 1}`;
  };

  const getFinalValue = (values) => {
    if (!Array.isArray(values) || values.length === 0) {
      return EMPTY_CELL;
    }
    for (let index = values.length - 1; index >= 0; index -= 1) {
      const value = values[index];
      if (value !== null && value !== undefined) {
        return value;
      }
    }
    return EMPTY_CELL;
  };

  const getStageLabel = (stage) => {
    const lang = getActiveLang();
    const dictionary = (window.TRANSLATION_RESOURCES.stageLabels || {})[stage];
    return dictionary?.[lang] ?? stage;
  };

  const getStatLabel = (stat) => {
    const lang = getActiveLang();
    const dictionary = (window.TRANSLATION_RESOURCES.statLabels || {})[stat];
    return dictionary?.[lang] ?? stat;
  };

  const getPetRecord = (name) =>
    window.PET_DATA && typeof window.PET_DATA === "object"
      ? window.PET_DATA[name] ?? null
      : null;

  const getPetDisplayName = (name) => {
    const record = getPetRecord(name);
    const raw = record?.displayName ?? name;
    return sanitizePetName(raw);
  };

  // Toujours retourner le nom anglais original du jeu si disponible
  const getPetName = (pet) => {
    try {
      return sanitizePetName(pet?.displayName || pet?.name?.en || pet?.id || "Unknown");
    } catch (_) {
      return pet?.id || "Unknown";
    }
  };

  // Corrige quelques artefacts d'espacement (ex: "Fa t Duck" -> "Fat Duck",
  // "Fa iry" -> "Fairy", "Fa llen Angels" -> "Fallen Angels").
  const sanitizePetName = (label) => {
    try {
      let s = String(label);
      // Corriger "Fa " collé à un mot
      s = s.replace(/\bFa\s+(?=[A-Za-z])/g, "Fa");
      // Normaliser les espaces multiples
      s = s.replace(/\s{2,}/g, " ");
      return s.trim();
    } catch (_) {
      return label;
    }
  };

  const getMaxTotal = (pet) => {
    for (let index = STAGE_ORDER.length - 1; index >= 0; index -= 1) {
      const stage = STAGE_ORDER[index];
      const totals = pet.total?.[stage];
      const value = getFinalValue(totals);
      if (value !== EMPTY_CELL) {
        return { stage, value };
      }
    }
    return { stage: null, value: EMPTY_CELL };
  };

  const getDisplayedStages = (pet) => {
    // Calcule les paliers effectivement affichés (mêmes règles que la table)
    const meta = STAGE_ORDER.map((stage) => {
      let hasAny = false;
      STAT_ORDER.forEach((stat) => {
        const values = pet.stats?.[stat]?.[stage];
        if (Array.isArray(values) && !hasAny) {
          hasAny = values.some(isPresent);
        }
      });
      const totals = pet.total?.[stage];
      if (Array.isArray(totals) && !hasAny) {
        hasAny = totals.some(isPresent);
      }
      return { stage, hasAny };
    });
    const first = meta.findIndex((m) => m.hasAny);
    const filtered = first >= 0 ? meta.slice(first) : meta;
    return filtered.filter((m) => m.hasAny).map((m) => m.stage);
  };

  const buildSummaryGradient = (stages) => {
    // Cartographie des groupes de couleurs
    const yellowGroup = new Set(["Genius 1", "Genius 2", "Genius 3"]);
    const orangeGroup = new Set(["Supreme 1", "Supreme 2"]);
    const violetGroup = new Set(["Supreme 3", "Ultimate"]);

    let wYellow = 0;
    let wOrange = 0;
    let wViolet = 0;
    stages.forEach((s) => {
      if (yellowGroup.has(s)) wYellow += 1;
      else if (orangeGroup.has(s)) wOrange += 1;
      else if (violetGroup.has(s)) wViolet += 1;
    });
    const total = wYellow + wOrange + wViolet || 1;
    const pY = (wYellow / total) * 100;
    const pO = (wOrange / total) * 100;
    const pV = 100 - pY - pO;

    // Couleurs (mêmes teintes que le site)
    const cY = "rgba(255, 214, 102, 0.9)"; // jaune
    const cO = "rgba(255, 135, 67, 0.95)";  // orange
    const cV = "rgba(196, 150, 255, 0.95)"; // violet

    // Construit un dégradé à 2 ou 3 bandes selon les poids
    const stops = [];
    let acc = 0;
    if (pY > 0.5) {
      stops.push(`${cY} 0%`, `${cY} ${acc + pY}%`);
      acc += pY;
    }
    if (pO > 0.5) {
      stops.push(`${cO} ${acc}%`, `${cO} ${acc + pO}%`);
      acc += pO;
    }
    // Toujours finir avec le violet, même si tout violet
    const startV = acc;
    const endV = Math.max(100, acc + pV);
    stops.push(`${cV} ${startV}%`, `${cV} 100%`);
    return `linear-gradient(90deg, ${stops.join(", ")})`;
  };

  const escapeRegExp = (value) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const getAllEntries = () => Object.entries(window.PET_DATA ?? {});

  const sortEntries = (entries) => {
    const arr = entries.slice();
    // --- TRI DES FAMILIERS ---
    // D'abord les familiers avec ic�ne (selon l'ICON_MAP), puis A ? Z
    arr.sort((a, b) => {
      const displayA = getPetDisplayName(a[0]);
      const displayB = getPetDisplayName(b[0]);
      const hasIconA = !!getIconUrl(displayA);
      const hasIconB = !!getIconUrl(displayB);
      if (hasIconA && !hasIconB) return -1;
      if (!hasIconA && hasIconB) return 1;
      const nameA = (displayA || "").toLowerCase();
      const nameB = (displayB || "").toLowerCase();
      return nameA.localeCompare(nameB);
    });
    return arr;
  };

  const filterEntriesByQuery = (entries, query) => {
    if (!query) {
      return entries;
    }
    const normalized = query.toLowerCase();
    return entries.filter(([name]) => {
      const display = getPetDisplayName(name).toLowerCase();
      const original = name.toLowerCase();
      return display.includes(normalized) || original.includes(normalized);
    });
  };

  const buildHighlightFragment = (text, query) => {
    const fragment = document.createDocumentFragment();
    if (!query) {
      fragment.append(document.createTextNode(text));
      return fragment;
    }

    const regex = new RegExp(escapeRegExp(query), "gi");
    let lastIndex = 0;
    let match;
    while ((match = regex.exec(text)) !== null) {
      const start = match.index;
      const end = start + match[0].length;
      if (start > lastIndex) {
        fragment.append(document.createTextNode(text.slice(lastIndex, start)));
      }
      const highlight = document.createElement("span");
      highlight.className = "search-suggestion__highlight";
      highlight.textContent = text.slice(start, end);
      fragment.append(highlight);
      lastIndex = end;
    }

    if (lastIndex < text.length) {
      fragment.append(document.createTextNode(text.slice(lastIndex)));
    }
    return fragment;
  };

  const hideSuggestions = () => {
    if (!suggestionList) return;
    suggestionList.innerHTML = "";
    suggestionList.hidden = true;
  };

  const updateSuggestions = (query, matches) => {
    if (!suggestionList) {
      return;
    }

    if (!query) {
      hideSuggestions();
      return;
    }

    const limitedMatches = (matches ?? []).slice(0, 8);
    if (limitedMatches.length === 0) {
      hideSuggestions();
      return;
    }

    suggestionList.innerHTML = "";
    limitedMatches.forEach(([name]) => {
      const li = document.createElement("li");
      li.className = "search-suggestion";
      li.setAttribute("role", "option");
      li.dataset.name = name;
      const label = getPetDisplayName(name);
      const iconUrl = getIconUrl(label);
      if (iconUrl) {
        const img = document.createElement("img");
        img.className = "suggestion-icon";
        img.src = iconUrl;
        img.alt = "";
        img.loading = "lazy";
        img.decoding = "async";
        li.appendChild(img);
      }
      li.appendChild(buildHighlightFragment(label, query));
      suggestionList.appendChild(li);
    });
    suggestionList.hidden = false;
  };

  const renderPetList = (entries) => {
    if (!petContainer) {
      return;
    }

    const dataset =
      Array.isArray(entries) && entries.length !== undefined
        ? entries
        : filterEntriesByQuery(sortEntries(getAllEntries()), currentQuery);

    petContainer.innerHTML = "";
    let rendered = 0;

    dataset.forEach(([name, pet]) => {
      const card = buildPetCard(name, pet);
      petContainer.appendChild(card);
      rendered += 1;
    });

    if (noResultsBanner) {
      noResultsBanner.hidden = rendered !== 0;
    }
  };

  const updateSearchResults = () => {
    const sorted = sortEntries(getAllEntries());
    const filtered = filterEntriesByQuery(sorted, currentQuery);
    renderPetList(filtered);
    updateSuggestions(currentQuery, filtered);
    hasRenderedOnce = true;
    refreshIconsIfRendered();
  };

  const handleSearchInput = () => {
    if (!searchInput) return;
    currentQuery = searchInput.value.trim();
    updateSearchResults();
  };

  const handleSuggestionClick = (event) => {
    if (!searchInput) return;
    const target = event.target.closest(".search-suggestion");
    if (!target) {
      return;
    }
    event.preventDefault();
    const name = target.dataset.name ?? "";
    const displayName = getPetDisplayName(name);
    searchInput.value = displayName;
    currentQuery = displayName.trim();
    updateSearchResults();
    hideSuggestions();
    searchInput.focus();
    searchInput.select();
  };

  document.addEventListener(
    "petdata:ready",
    (e) => {
      try { console.log("[CANAAN] PET_DATA ready", e?.detail || {}); } catch (_) {}
      renderAll();
      try { console.log("? Language system and Fusion tables restored successfully."); } catch (_) {}
    },
    { once: true },
  );

  if (window.PET_DATA && Object.keys(window.PET_DATA).length) {
    renderAll();
    try { console.log("? Language system and Fusion tables restored successfully."); } catch (_) {}
  }

  let loadedMaps = null;

  const fetchInstanceMaps = async () => {
    if (loadedMaps !== null) return loadedMaps;
    try {
      const res = await fetch(MAPS_DATA_URL, { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const json = await res.json();
      const arr = Array.isArray(json?.maps) ? json.maps : [];
      if (arr.length) {
        loadedMaps = arr;
        return loadedMaps;
      }
    } catch (e) {
      // ignore network/parse errors and fallback to static names
    }
    loadedMaps = INSTANCE_MAPS.map((name) => ({ name }));
    return loadedMaps;
  };

  const buildMapList = async () => {
    if (!mapList || mapList.dataset.populated === "true") {
      return;
    }
    const maps = await fetchInstanceMaps();
    mapList.innerHTML = "";
    maps.forEach((mapRecordRaw) => {
      const mapRecord =
        typeof mapRecordRaw === "string"
          ? { name: mapRecordRaw }
          : mapRecordRaw ?? {};
      const label = (mapRecord.name ?? mapRecord.label ?? "").trim();
      if (!label) return;

      const li = document.createElement("li");
      li.className = "map-list__item";

      const figure = document.createElement("figure");
      figure.className = "map-list__figure";

      if (typeof mapRecord.image === "string" && mapRecord.image) {
        const img = document.createElement("img");
        img.loading = "lazy";
        img.decoding = "async";
        img.src = mapRecord.image;
        img.alt = label;
        img.className = "map-list__img";
        figure.appendChild(img);
      }

      const caption = document.createElement("figcaption");
      caption.className = "map-list__caption";
      caption.textContent = label;
      figure.appendChild(caption);

      // Optional external link if provided
      if (typeof mapRecord.url === "string" && mapRecord.url) {
        const link = document.createElement("a");
        link.href = mapRecord.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.className = "map-list__link";
        link.textContent = label;
        li.appendChild(link);
      }

      li.appendChild(figure);
      mapList.appendChild(li);
    });
    mapList.dataset.populated = "true";
  };

  const updateMapToggleLabel = () => {
    if (!mapToggleButton) {
      return;
    }
    const isExpanded = mapList ? !mapList.hasAttribute("hidden") : false;
    const key = isExpanded ? "mapsCloseButton" : "mapsOpenButton";
    const fallback = isExpanded ? "Hide maps" : "Open maps";
    mapToggleButton.textContent = T(key, fallback);
  };

  const setMapListVisibility = async (shouldShow) => {
    if (!mapList || !mapToggleButton) {
      return;
    }
    if (shouldShow) {
      await buildMapList();
      mapList.removeAttribute("hidden");
    } else {
      mapList.setAttribute("hidden", "");
    }
    mapToggleButton.setAttribute("aria-expanded", String(shouldShow));
    updateMapToggleLabel();
  };

  const handleMapToggle = async () => {
    if (!mapList) {
      return;
    }
    const willShow = mapList.hasAttribute("hidden");
    await setMapListVisibility(willShow);
  };

  const applyUiText = () => {
    document.documentElement.lang = window.currentLang;
    if (navFusion) {
      navFusion.textContent = T("navFusion", "Fusion Tables");
    }
    if (navMapsEl) {
      navMapsEl.textContent = T("navMaps", "Instance Maps");
    }
    if (navMaterialsEl) {
      navMaterialsEl.textContent = T("navMaterials", "Materials");
    }
    try {
      const howToEl = document.querySelector('a[href="comment_jouer.html"]');
      if (howToEl) {
        howToEl.textContent = T("navHowToPlay", T("navHowTo", "How to Play"));
      }
    } catch (_) {}
    if (navHowToEl) {
      navHowToEl.textContent = T("navHowTo", "How to Play");
    }
    if (siteTitle) {
      siteTitle.textContent = T("siteTitle", "Canaan Fusion Atlas");
    }
    if (heroTitle) {
      heroTitle.textContent = T("heroTitle", "Master Every Pet Fusion");
    }
    if (heroSubtitle) {
      heroSubtitle.textContent = T(
        "heroSubtitle",
        "Browse official growth values from Genius to Ultimate and plan your perfect companion.",
      );
    }
    if (fusionHeading) {
      fusionHeading.textContent = T("fusionHeading", "Fusion Planner");
    }
    if (fusionDescription) {
      fusionDescription.textContent = T(
        "fusionDescription",
        "Select a pet to inspect every fusion stage with clean, game-accurate stats.",
      );
    }
    if (mapsHeading) {
      mapsHeading.textContent = T("mapsHeading", "Instance and dungeon maps");
    }
    if (mapsDescription) {
      mapsDescription.textContent = T(
        "mapsDescription",
        "Explore layouts and key locations for Canaan dungeons.",
      );
    }
    if (mapToggleButton) {
      updateMapToggleLabel();
    }
    if (noResultsBanner) {
      noResultsBanner.textContent = T("noResults", "No pet data available.");
    }
    if (searchInput) {
      searchInput.setAttribute("placeholder", T("searchPlaceholder", "Search for a pet..."));
    }
  };

  const buildLanguageDropdown = () => {
    languageOptions.innerHTML = "";

    const rawList = normalizeLanguageConfig();
    const uniques = Array.from(new Set(rawList.map((l) => l.code)))
      .map((code) => rawList.find((l) => l.code === code))
      .filter(Boolean);

    uniques.forEach((lang) => {
      const listItem = document.createElement("li");
      listItem.setAttribute("role", "none");
      const option = document.createElement("button");
      option.type = "button";
      option.className = "language-option";
      option.dataset.code = lang.code;
      option.setAttribute("role", "option");

      let flag;
      if (lang.icon) {
        flag = document.createElement("img");
        flag.className = "flag";
        flag.src = lang.icon;
        flag.alt = lang.alt ?? `${lang.label} flag`;
      } else {
        flag = document.createElement("span");
        flag.className = "flag flag-emoji";
        const emoji = (window.LANGUAGE_CONFIG && (window.LANGUAGE_CONFIG.flags || {})[lang.code]) || "";
        flag.textContent = emoji;
      }

      const label = document.createElement("span");
      label.className = "label";
      label.textContent = (function(lbl, code){ try { if (!lbl) return code; if (/[\uFFFD]|\?{2,}/.test(lbl)) { var map = {fr:"French", en:"English", es:"Spanish", de:"German", it:"Italian", pt:"Portuguese", ja:"Japanese", "zh-CN":"Chinese (CN)", "zh-TW":"Chinese (TW)", fil:"Filipino"}; return map[code] || code; } return lbl; } catch(_) { return code; } })(lang.label, lang.code);

      option.append(flag, label);

      if (lang.code === currentLang) {
        option.classList.add("active");
        option.setAttribute("aria-selected", "true");

        languageCurrent.dataset.code = lang.code;
        languageCurrent.replaceChildren();

        const currentFlag = flag.cloneNode(true);
        const currentLabel = document.createElement("span");
        currentLabel.className = "label";
        currentLabel.textContent = lang.label;
        const chevron = document.createElement("span");
        chevron.className = "chevron";
        chevron.textContent = "\u25BE";

        languageCurrent.append(currentFlag, currentLabel, chevron);
      } else {
        option.setAttribute("aria-selected", "false");
      }

      option.addEventListener("click", () => {
        currentLang = lang.code;
        window.currentLang = currentLang;
        try { document.documentElement.lang = currentLang; } catch (_) {}
        try {
          if (window.localStorage) {
            window.localStorage.setItem(LANGUAGE_STORAGE_KEY, currentLang);
          }
        } catch (error) {
          // ignore storage write failures
        }
        languageSwitcher.classList.remove("open");
        buildLanguageDropdown();
        applyUiText();
        if (typeof updateUIText === "function") {
          try { updateUIText(); } catch (_) {}
        }
        try { if (typeof updateSearchResults === "function") updateSearchResults(); } catch (_) {}
        try { if (typeof setGlobalTexts === "function") setGlobalTexts(); } catch (_) {}
        try { if (typeof setFusionTexts === "function") setFusionTexts(); } catch (_) {}
        try { console.log("[CANAAN] Language switched to", currentLang); } catch (_) {}
        try {
          document.dispatchEvent(
            new CustomEvent("lang:changed", { detail: { lang: window.currentLang } }),
          );
        } catch (_) {
          // ignore
        }
      });

      listItem.appendChild(option);
      languageOptions.appendChild(listItem);
    });
  };

  const toggleLanguageDropdown = () => {
    const isOpen = languageSwitcher.classList.toggle("open");
    languageCurrent.setAttribute("aria-expanded", String(isOpen));
  };

  const closeLanguageDropdown = (event) => {
    if (!languageSwitcher.contains(event.target)) {
      languageSwitcher.classList.remove("open");
      languageCurrent.setAttribute("aria-expanded", "false");
    }
    if (searchBar && !searchBar.contains(event.target)) {
      hideSuggestions();
    }
  };

  // Generic updater for any element with data-i18n
  function updateUIText() {
    const lang = window.currentLang || "en";
    const ui = (window.TRANSLATION_RESOURCES && window.TRANSLATION_RESOURCES.uiText && window.TRANSLATION_RESOURCES.uiText[lang]) || {};
    const uiEn = (window.TRANSLATION_RESOURCES && window.TRANSLATION_RESOURCES.uiText && window.TRANSLATION_RESOURCES.uiText.en) || {};
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (!key) return;
      const value = ui[key] || uiEn[key];
      if (value) el.textContent = value;
    });
  }

  const handleEscClose = (event) => {
    if (event.key === "Escape") {
      languageSwitcher.classList.remove("open");
      languageCurrent.setAttribute("aria-expanded", "false");
      hideSuggestions();
    }
  };

  const createCompactTable = (pet) => {
    const table = document.createElement("table");
    table.className = "fusion-compact";

    const thead = document.createElement("thead");
    const headerTop = document.createElement("tr");
    headerTop.className = "fusion-compact__header fusion-compact__header--top";
    const corner = document.createElement("th");
    corner.className = "fusion-compact__corner";
    corner.rowSpan = 2;
    corner.textContent = "";
    headerTop.appendChild(corner);

    const stageMetaRaw = STAGE_ORDER.map((stage) => {
      let stepCount = 0;
      let hasAny = false;
      STAT_ORDER.forEach((stat) => {
        const values = pet.stats?.[stat]?.[stage];
        if (Array.isArray(values)) {
          if (values.length > stepCount) {
            stepCount = values.length;
          }
          if (!hasAny) {
            hasAny = values.some(isPresent);
          }
        }
      });
      const totals = pet.total?.[stage];
      if (Array.isArray(totals)) {
        if (totals.length > stepCount) {
          stepCount = totals.length;
        }
        if (!hasAny) {
          hasAny = totals.some(isPresent);
        }
      }
      return { stage, stepCount, hasAny };
    });

    // Drop empty leading stages (e.g., Genius for special pets)
    const firstWithValues = stageMetaRaw.findIndex((m) => m.hasAny && m.stepCount > 0);
    const stageMeta = (firstWithValues >= 0 ? stageMetaRaw.slice(firstWithValues) : stageMetaRaw).filter(
      (m) => m.hasAny && m.stepCount > 0,
    );

    stageMeta.forEach(({ stage, stepCount }) => {
      const th = document.createElement("th");
      th.className = `fusion-compact__stage fusion-compact__stage--top ${getStageClass(stage)}`;
      th.colSpan = stepCount;
      th.textContent = getStageLabel(stage);
      headerTop.appendChild(th);
    });

    const headerSteps = document.createElement("tr");
    headerSteps.className = "fusion-compact__header fusion-compact__header--steps";

    stageMeta.forEach(({ stage, stepCount }) => {
      for (let i = 0; i < stepCount; i += 1) {
        const th = document.createElement("th");
        th.className = `fusion-compact__step ${getStageClass(stage)}`;
        th.textContent = getStepLabel(i);
        headerSteps.appendChild(th);
      }
    });

    thead.append(headerTop, headerSteps);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");

    STAT_ORDER.forEach((stat) => {
      const row = document.createElement("tr");
      const labelCell = document.createElement("th");
      labelCell.className = "fusion-compact__stat";
      labelCell.textContent = getStatLabel(stat);
      row.appendChild(labelCell);

      stageMeta.forEach(({ stage, stepCount }) => {
        const values = pet.stats?.[stat]?.[stage] ?? [];
        for (let i = 0; i < stepCount; i += 1) {
          const cell = document.createElement("td");
          cell.className = `fusion-compact__cell ${getStageClass(stage)}`;
          cell.textContent = values[i] ?? EMPTY_CELL;
          row.appendChild(cell);
        }
      });

      tbody.appendChild(row);
    });

    const totalRow = document.createElement("tr");
    totalRow.className = "fusion-compact__total";
    const totalLabel = document.createElement("th");
    totalLabel.className = "fusion-compact__stat";
    totalLabel.textContent = getStatLabel("TOTAL");
    totalRow.appendChild(totalLabel);

    stageMeta.forEach(({ stage, stepCount }) => {
      const totals = pet.total?.[stage] ?? [];
      for (let i = 0; i < stepCount; i += 1) {
        const cell = document.createElement("td");
        cell.className = `fusion-compact__cell ${getStageClass(stage)} total-cell`;
        cell.textContent = totals[i] ?? EMPTY_CELL;
        totalRow.appendChild(cell);
      }
    });

    tbody.appendChild(totalRow);
    table.appendChild(tbody);
    return table;
  };

  const buildPetCard = (name, pet) => {
    const card = document.createElement("details");
    card.className = "pet-card";

    const summary = document.createElement("summary");
    summary.className = "pet-card__summary";

    const displayName = getPetDisplayName(name);
    const titleWrap = document.createElement("div");
    titleWrap.className = "pet-title";

    const iconUrl = getIconUrl(displayName);
    if (iconUrl) {
      const icon = document.createElement("img");
      icon.className = "pet-icon";
      icon.src = iconUrl;
      icon.alt = "";
      icon.loading = "lazy";
      icon.decoding = "async";
      titleWrap.appendChild(icon);
    }
    const heading = document.createElement("h3");
    heading.className = "pet-name";
    heading.textContent = displayName;
    titleWrap.appendChild(heading);

    // === Class logo (consistent filenames + robust stage read) ===
    (function insertClassLogo() {
      const petNameElement = titleWrap.querySelector('.pet-name') || heading;
      if (!petNameElement) return;

      // Get last displayed stage key
      const stages = (typeof getDisplayedStages === 'function') ? (getDisplayedStages(pet) || []) : [];
      const lastStage = stages.length ? stages[stages.length - 1] : null;
      if (!lastStage) return;

      // Helper: read final numeric value from the array for a given stat at the last stage
      const finalArr = (stat) => {
        const arr = pet?.stats?.[stat]?.[lastStage];
        if (!Array.isArray(arr) || !arr.length) return null;
        for (let i = arr.length - 1; i >= 0; i -= 1) {
          const v = arr[i];
          if (Number.isFinite(v)) return v;
        }
        return null;
      };

      // Read stats with aliases (FOR->STR, ESP->SPRT)
      const STRv = finalArr('STR') ?? finalArr('FOR') ?? 0;
      const DEXv = finalArr('DEX') ?? 0;
      const INTv = finalArr('INT') ?? 0;
      const SPRv = finalArr('SPRT') ?? finalArr('ESP') ?? 0;

      if (!(STRv || DEXv || INTv || SPRv)) return;

      // Deterministic tie-breaker order: STR > INT > SPRT > DEX
      const entries = [
        ['warrior', STRv],
        ['mage', INTv],
        ['priest', SPRv],
        ['archer', DEXv],
      ];
      let classType = 'archer';
      let best = -Infinity;
      for (const [k, v] of entries) {
        if (v > best) {
          best = v;
          classType = k;
        }
      }

      // Use dot-prefixed path so it resolves from /canaan_site/*.html
      const src = `./assets/images/class_logo/${classType}.png`;

      const img = document.createElement('img');
      img.className = 'class-logo';
      img.alt = `${classType} logo`;
      img.title = classType;
      img.src = src;

      try {
        console.debug('[class-logo]', getPetDisplayName(name), { lastStage, STRv, DEXv, INTv, SPRv, classType, src });
        img.addEventListener('error', () => console.error('[class-logo] 404:', img.src));
        img.addEventListener('load', () => console.debug('[class-logo] loaded:', img.src));
      } catch (_) {}

      petNameElement.appendChild(img);
})();
    summary.appendChild(titleWrap);

    const { stage: maxStage, value: maxTotal } = getMaxTotal(pet);
    if (maxTotal !== EMPTY_CELL) {
      const totalBadge = document.createElement("span");
      totalBadge.className = "pet-total";
      totalBadge.textContent =
        maxStage !== null
          ? `${getStageLabel(maxStage)} \u2022 ${maxTotal}`
          : String(maxTotal);
      summary.appendChild(totalBadge);
    }

    const hint = document.createElement("span");
    hint.className = "expand-hint";
    hint.textContent = T(
      "expandHint",
      "Click to reveal detailed fusion values.",
    );
    summary.appendChild(hint);

    card.appendChild(summary);

    // Définir un dégradé de résumé en fonction des paliers réellement affichés
    try {
      const stagesShown = getDisplayedStages(pet);
      const gradient = buildSummaryGradient(stagesShown);
      summary.style.background = gradient;
    } catch (e) {
      // silencieux si quelque chose manque
    }

    const compactWrapper = document.createElement("div");
    compactWrapper.className = "compact-table-container";
    compactWrapper.appendChild(createCompactTable(pet));

    card.appendChild(compactWrapper);
    return card;
  };

  const waitForPetData = () => {
    if (window.PET_DATA && Object.keys(window.PET_DATA).length) {
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      document.addEventListener(
        "petdata:ready",
        () => {
          resolve();
        },
        { once: true },
      );
    });
  };

  const waitForIconMap = () => {
    if (ICON_MAP !== null) {
      return Promise.resolve(ICON_MAP);
    }
    return loadIconMap();
  };

  const init = () => {
    buildLanguageDropdown();
    applyUiText();
    try { updateUIText(); } catch (_) {}
    try {
      const cfg = window.LANGUAGE_CONFIG || {};
      const count = Array.isArray(cfg) ? cfg.length : new Set([].concat(cfg.locales||[])).size;
      console.log(`LANG SWITCHER � COMPLETED (${count} locales) ?`);
    } catch (_) {}
    // 1) Charger les icônes en fond (non bloquant)
    loadIconMap();

    // 2) Rendu principal: dès que les données sont prêtes, sinon fallback temporisé
    if (window.PET_DATA && Object.keys(window.PET_DATA).length) {
      if (petContainer) {
        updateSearchResults();
        hasRenderedOnce = true;
        refreshIconsIfRendered();
        try { console.log("? Language system and Fusion tables restored successfully."); } catch (_) {}
      }
    } else {
      document.addEventListener(
        "petdata:ready",
        () => {
          if (petContainer) {
            updateSearchResults();
            hasRenderedOnce = true;
            refreshIconsIfRendered();
          }
        },
        { once: true },
      );

      const t0 = Date.now();
      const timer = setInterval(() => {
        const ready = window.PET_DATA && Object.keys(window.PET_DATA).length;
        const timeout = Date.now() - t0 > 5000;
        if (ready || timeout) {
          clearInterval(timer);
          if (!hasRenderedOnce && petContainer) {
            updateSearchResults();
            hasRenderedOnce = true;
            refreshIconsIfRendered();
          }
        }
      }, 150);
    }

    // 3) Quand les icônes arrivent, on réapplique (ou réaffiche) les vignettes
    waitForIconMap().then(() => {
      if (petContainer && window.PET_DATA && Object.keys(window.PET_DATA).length) {
        updateSearchResults();
      }
    });

    if (searchInput) {
      currentQuery = searchInput.value.trim();
      searchInput.addEventListener("input", handleSearchInput);
      searchInput.addEventListener("focus", () => {
        currentQuery = searchInput.value.trim();
        if (!currentQuery) {
          hideSuggestions();
          return;
        }
        const sorted = sortEntries(getAllEntries());
        const filtered = filterEntriesByQuery(sorted, currentQuery);
        updateSuggestions(currentQuery, filtered);
      });
      searchInput.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          searchInput.value = "";
          currentQuery = "";
          hideSuggestions();
          updateSearchResults();
        }
      });
    }

    if (suggestionList) {
      suggestionList.addEventListener("mousedown", (event) => {
        event.preventDefault();
      });
      suggestionList.addEventListener("click", handleSuggestionClick);
    }

    languageCurrent.setAttribute("aria-haspopup", "listbox");
    languageCurrent.setAttribute("aria-expanded", "false");
    languageOptions.setAttribute("role", "listbox");
    languageOptions.setAttribute("aria-label", "Language menu");
    languageOptions.setAttribute("aria-labelledby", "language-current");

    languageCurrent.addEventListener("click", toggleLanguageDropdown);
    document.addEventListener("click", closeLanguageDropdown);
    document.addEventListener("keydown", handleEscClose);

    // Live update UI text wherever data-i18n appears
    document.addEventListener("lang:changed", () => {
      applyUiText();
      try { updateUIText(); } catch (_) {}
      try { if (typeof setGlobalTexts === "function") setGlobalTexts(); } catch (_) {}
      try { if (typeof setFusionTexts === "function") setFusionTexts(); } catch (_) {}
      try { if (typeof updateSearchResults === "function") updateSearchResults(); } catch (_) {}
    });
    try {
      document.addEventListener(
        "lang:changed",
        () => { console.log("? Language system fully restored with English names preserved."); },
        { once: true },
      );
    } catch (_) {}

    if (navFusion instanceof HTMLAnchorElement) {
      const href = navFusion.getAttribute("href") ?? "";
      if (href.startsWith("#")) {
        navFusion.addEventListener("click", (event) => {
          event.preventDefault();
          const targetId = href.slice(1);
          const target =
            targetId.length > 0 ? document.getElementById(targetId) : null;
          if (target) {
            target.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        });
      }
    }

    if (navMapsEl instanceof HTMLAnchorElement) {
      const href = navMapsEl.getAttribute("href") ?? "";
      if (href.startsWith("#")) {
        navMapsEl.addEventListener("click", async (event) => {
          event.preventDefault();
          const targetId = href.slice(1);
          const target =
            targetId.length > 0 ? document.getElementById(targetId) : null;
          if (target) {
            target.scrollIntoView({ behavior: "smooth", block: "start" });
          }
          await setMapListVisibility(true);
        });
      }
    }

    if (navMaterialsEl instanceof HTMLAnchorElement) {
      const href = navMaterialsEl.getAttribute("href") ?? "";
      if (href.startsWith("#")) {
        navMaterialsEl.addEventListener("click", (event) => {
          event.preventDefault();
        });
      }
    }

    if (brandLink instanceof HTMLAnchorElement) {
      const href = brandLink.getAttribute("href") ?? "";
      if (href.startsWith("#") || href === "") {
        brandLink.addEventListener("click", (event) => {
          event.preventDefault();
          window.scrollTo({ top: 0, behavior: "smooth" });
          if (window.history && window.history.replaceState) {
            window.history.replaceState(null, "", window.location.pathname);
          }
        });
      }
    }

    if (mapToggleButton && mapList) {
      mapToggleButton.addEventListener("click", handleMapToggle);
      if (window.location.hash === "#instance-maps") {
        setMapListVisibility(true);
      } else {
        mapToggleButton.setAttribute("aria-expanded", "false");
        mapList.setAttribute("hidden", "");
        updateMapToggleLabel();
      }
    }
  };

    try { document.addEventListener("translations:ready", init); } catch (_) {}
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
  

// === Zoom des cartes d'instances ===
document.addEventListener('DOMContentLoaded', () => {
  const gallery = document.querySelector('.map-gallery');
  const modal = document.getElementById('mapModal');
  const modalImg = document.getElementById('mapModalImg');
  const caption = document.getElementById('mapModalCaption');
  if (!gallery || !modal || !modalImg || !caption) return;

  gallery.addEventListener('click', (e) => {
    const img = e.target.closest('img');
    if (!img) return;
    modalImg.src = img.src;
    caption.textContent = img.alt || '';
    modal.classList.add('open');
  });

  document.addEventListener('click', (e) => {
    if ((e.target && e.target.id === 'mapModal') || e.target.classList?.contains('map-modal-close')) {
      modal.classList.remove('open');
    }
  });
});








// Menu presence check
document.addEventListener('DOMContentLoaded', () => {
  try {
    const links = document.querySelectorAll('.side-nav .nav-link');
    console.log('Menu charg� avec', links.length, 'liens visibles.');
  } catch (_) {}
});
