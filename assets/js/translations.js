// Normalized translations and language configuration for Canaan
// Utility dataset kept lean to avoid corrupt characters.

// Initialize language from localStorage on page load BEFORE anything else
(function initLang(){
  try {
    const htmlDefault = (document.documentElement && document.documentElement.getAttribute('lang')) || 'en';
    const saved = (function(){ try { return localStorage.getItem('canaan:lang'); } catch(_) { return null; } })();
    const lang = saved || htmlDefault || 'en';
    window.currentLang = lang;
    try { document.documentElement.setAttribute('lang', lang); } catch(_) {}
    if (!saved) { try { localStorage.setItem('canaan:lang', lang); } catch(_) {} }
    try { document.dispatchEvent(new Event('lang:changed')); } catch(_) {}
  } catch(_) {
    window.currentLang = 'en';
  }
})();

// Keep language badge in sync when language changes
try {
  document.addEventListener('lang:changed', function(){
    try {
      const resources = window.TRANSLATION_RESOURCES || {};
      const currentBtn = document.getElementById('language-current');
      const code = (window.currentLang || document.documentElement.lang || 'en');
      const lbl = (window.LANGUAGE_CONFIG && (window.LANGUAGE_CONFIG.labels||{})[code]) || (resources.uiText && resources.uiText.en && 'English') || 'English';
      if (currentBtn) {
        const labelSpan = currentBtn.querySelector('.label') || document.createElement('span');
        labelSpan.className = 'label';
        labelSpan.textContent = lbl;
        if (!currentBtn.querySelector('.label')) currentBtn.appendChild(labelSpan);
      }
    } catch(_){}
  });
} catch(_) {}
const LOCALES = [
  "fr",
  "en",
  "es",
  "de",
  "it",
  "pt",
  "ja",
  "zh-CN",
  "zh-TW",
  "tl",
];

window.LANGUAGE_CONFIG = {
  locales: LOCALES,
  labels: {
    fr: "Français",
    en: "English",
    es: "Español",
    de: "Deutsch",
    it: "Italiano",
    pt: "Português",
    // Use ASCII names to avoid '??' when server sends wrong charset for JS
    ja: "Japanese",
    "zh-CN": "Chinese (CN)",
    "zh-TW": "Chinese (TW)",
    tl: "Filipino",
  },
};

const stageNames = ["Genius 1", "Genius 2", "Genius 3", "Supreme 1", "Supreme 2", "Supreme 3", "Ultimate"];
const StageLabels = stageNames.reduce((acc, stage) => {
  acc[stage] = LOCALES.reduce((localeAcc, lc) => {
    localeAcc[lc] = stage;
    return localeAcc;
  }, {});
  return acc;
}, {});

const statKeys = ["HP", "MP", "STR", "CONS", "INT", "SPRT", "DEX", "TOTAL"];
const StatLabels = statKeys.reduce((acc, key) => {
  acc[key] = LOCALES.reduce((localeAcc, lc) => {
    localeAcc[lc] = key;
    return localeAcc;
  }, {});
  return acc;
}, {});

const StepLabel = {
  fr: "Étape",
  en: "Step",
  es: "Paso",
  de: "Schritt",
  it: "Passo",
  pt: "Etapa",
  ja: "ステップ",
  "zh-CN": "步骤",
  "zh-TW": "步驟",
  tl: "Hakbang",
};

const UI_TEXT = {
  fr: {
    navFusion: "Tables de fusion",
    navMaps: "Cartes des instances",
    navMaterials: "Matériaux",
    navHowToPlay: "Comment jouer",
    navFusionSim: "Simulation de Fusion",
    navStars: "Étoiles d'équipement",
    navStarSim: "Simulation d'étoiles",
    headerStars: "Étoiles d'équipement",
    headerStarSim: "Simulation d'étoiles",
    pageTitleStars: "Étoiles d'équipement – Canaan",
    pageTitleStarSim: "Simulation d'étoiles – Canaan",
    starsHeading: "Étoiles d'équipement",
    starsDescription: "Table des chances de réussite et multiplicateurs, triable et exportable.",
    starsColFromTo: "De → À",
    starsColSuccess: "Réussite %",
    starsColMultiplier: "Multiplicateur",
    downloadCSV: "Télécharger CSV",
    downloadExcel: "Télécharger Excel",
    // Star simulation labels
    starSimHeading: "Simulation d'étoiles",
    starSimDescription: "Lancez des séries d'améliorations avec taux de réussite et coûts configurables. Exportez les résultats.",
    startStar: "Étoile de départ",
    targetStar: "Étoile désirée",
    upgradesCount: "Nombre d'améliorations",
    costPerUpgrade: "Coût par amélioration",
    useDefaultRates: "Utiliser le taux par palier (table)",
    customRate: "Taux personnalisé (%)",
    runSimulation: "Lancer",
    clearResults: "Réinitialiser",
    colUpgrade: "#",
    colFromStar: "De",
    colToStar: "À",
    colSuccessPct: "Réussite %",
    colMultiplier: "Multiplicateur",
    colResult: "Résultat",
    // Action bar labels
    actionHome: "Accueil",
    actionStars: "Données Étoiles",
    actionStarSim: "Simulation Étoiles",
    actionFusionSim: "Simulation de Fusion",
    actionDonate: "Faire un don",
    headerFusionSim: "Simulation de fusion",
    pageTitleFusionSim: "Simulation de fusion – Canaan",
    headerHome: "Accueil",
    headerFusion: "Tables de fusion",
    headerMaps: "Cartes des instances",
    headerMaterials: "Matériaux",
    headerHowToPlay: "Comment jouer",
    headerDonate: "Soutenir le créateur",
    pageTitleDonate: "Soutenir le créateur – Canaan",
    siteTitle: "CANAAN",
    heroTitle: "Bienvenue dans l'univers de Canaan Online / Pet Forest / Pet Star",
    heroSubtitle: "Découvrez l'un des MMORPG les plus attachants de sa génération : lancez-vous dans une aventure unique où vous capturez, entraînez et évoluez aux côtés de vos \"pets\", explorez des îles mystérieuses, affrontez donjons et ennemis redoutables, collaborez ou entrez en duel dans un monde en perpétuelle quête.",
    heroDescription: "Né en 2008-2010, Canaan Online s'est imposé comme un jeu léger, fun, accessible à tous. Sous les noms Pet Forest (pour l'Amérique du Nord) ou Canaan Online (version européenne), il a su séduire par son mélange collection de créatures + gameplay MMO.",
    heroConclusion: "Aujourd'hui, alors que ses serveurs officiels sont désormais inactifs, l'expérience vit toujours à travers des communautés actives et une renaissance annoncée sous le nom de Pet Star (2025). Préparez-vous à retrouver la nostalgie, à redécouvrir le plaisir de collectionner, à retrouver vos anciens compagnons et à vivre une aventure renouvelée dans un univers toujours aussi attachant.",
    heroCall: "Rejoignez-nous, invoquez vos pets, arpentez les cartes d'un monde animé, et écrivez votre propre légende dans Canaan Online !",
    fusionHeading: "Planificateur de fusion",
    fusionDescription: "Choisissez un familier pour explorer chaque palier avec des statistiques fidèles.",
    noResults: "Aucun familier ne correspond à votre recherche.",
    expandHint: "Cliquez pour afficher les valeurs détaillées de fusion.",
    searchPlaceholder: "Rechercher un familier...",
    mapsHeading: "Cartes des instances",
    mapsDescription: "Consultez les tracés et lieux clés des donjons de Canaan.",
    mapsOpenButton: "Ouvrir la carte",
    mapsCloseButton: "Fermer la carte",
    // Nouvelles clés pour comment_jouer.html
    pageTitleFusion: "Tables de fusion – Canaan",
    pageTitleMaps: "Cartes des instances – Canaan",
    pageTitleMaterials: "Matériaux – Canaan",
    pageTitleHowToPlay: "Comment jouer – Canaan",
    howTitle: "Comment jouer à Pet Star / Canaan Online",
    lastUpdate: "🕓 Dernière mise à jour : 20 octobre 2025",
    registerTitle: "🎮 Inscription",
    registerText: "Créez votre compte sur le site officiel :",
    registerBtn: "S'inscrire",
    rechargeTitle: "💎 Rechargement (Top-Up)",
    rechargeText: "Rechargez votre compte (Alipay ou Crypto ETH uniquement) :",
    rechargeBtn: "Ouvrir la page de paiement",
    browserTitle: "🌐 Jouer sur navigateur",
    tipTitle: "Conseil :",
    tipChrome: "si le site ne charge pas correctement, utilisez Google Chrome Portable :",
    chromeBtn: "Télécharger Chrome Portable",
    clientTitle: "🖥️ Client de jeu (version PC officielle)",
    step1: "Extraire le dossier téléchargé.",
    step2: "Ouvrir le dossier Flash puis exécuter Cleanflash Installer.exe.",
    step3: "Lancer le jeu via Pet Star Manager.",
    multiInstanceTitle: "🧩 Multi-instance (Windows)",
    multiInstanceText: "Utilisez le lanceur multi-instance intégré au Pet Star Manager (jusqu'à 5 comptes).",
    macMobileTitle: "🍎 Mac & Mobile",
    // Matériaux (nouveaux)
    materialsHeading: "Matériaux récoltables",
    materialsDescription: "Tableau des ressources récoltables par ville avec restrictions de niveau.",
    materialsMaterial: "Matériau",
    materialsLocations: "Villes de récolte",
    materialsNoLocation: "Aucune ville renseignée",
    materialsLevel: "Niveau",
    // Libellés page Simulation de Fusion
    fusionSimTitle: "Simulation de Fusion",
    fusionSimDescription: "Reproduit l'interface de fusion du jeu pour simuler les probabilités, coûts et résultats (aucune ressource consommée).",
    fusionRate: "Taux de réussite",
    fusionButton: "Fusionner",
    autoFusion10: "Auto ×10",
    autoFusion100: "Auto ×100",
    resetButton: "Réinitialiser",
    exportButton: "Télécharger les résultats",
    exportFormat: "Format",
    attempts: "Tentatives",
    successes: "Réussites",
    failures: "Échecs",
    globalRate: "Taux global",
    unitCost: "Coût unitaire",
    totalCost: "Coût total",
    resultSuccess: "Félicitations, fusion réussie !",
    resultFailure: "Oups, échec !",
    resultGoodLuck: "Bonne chance !",
    integrationButton: "Intégration",
    exitButton: "Quitter",
    cancelButton: "Annuler",
    totalAttempts: "Total tentatives",
    totalSuccesses: "Total réussites",
    totalFailures: "Total échecs",
    globalRateShort: "Taux global",
    // Fusion results table
    fusionColAttempt: "#",
    fusionColResult: "Résultat",
    fusionColChance: "Chance choisie",
    fusionColCostPerTry: "Coût/essai",
    fusionColTotalCost: "Coût total",
    fusionSummary: "Récapitulatif",
    materialIntegration: "Intégration de matériau",
    resultSuccessShort: "Réussite",
    resultFailureShort: "Échec",
    useMemoryStone: "Utiliser une pierre de mémoire",
    // Page donate
    donateTitle: "Soutenir le créateur",
    donateIntro: "Ce site est entièrement développé et maintenu par un seul joueur, <strong>Artanis</strong>. (Personnages secondaires : Kerigann, Raynor, Elarion, Morvek).",
    donateCall: "Je suis un joueur free-to-play et j'ai créé cet outil pour aider la communauté. Vous pouvez profiter de ce site sans aucune publicité afin de :",
    donateList1: "Faire les meilleures simulations de fusion pour en estimer le prix total.",
    donateList2: "Utiliser les simulations d'étoiles d'équipement (avec ou sans pierres de mémoire).",
    donateList3: "Profiter des traductions dans la langue qui vous convient le mieux.",
    donateOption1Title: "Option 1 : Dons en jeu",
    donateOption1Text: "Si vous souhaitez me faire un don en objets ou en pièces d'or directement dans le jeu, ce sera avec grand plaisir de recevoir quelques petits cadeaux en remerciement.",
    donateOption2Title: "Option 2 : Soutien via PayPal",
    donateOption2Text: "Si vous préférez, voici mon lien PayPal. Même quelques centimes seront toujours pris avec plaisir et m'aideront à maintenir le site.",
    donatePayPalBtnText: "Mon PayPalMe : https://paypal.me/david686868",
    donateOption3Title: "Option 3 : Idées et Contact",
    donateOption3Text: "Si vous avez des idées supplémentaires pour le site, n'hésitez pas à m'envoyer un mail sur le jeu (au nom d'Artanis). J'envisagerai d'implémenter certaines choses si elles sont pertinentes.",
    donateThanks: "Merci à tous et profitez bien du site !",
  },
  en: {
    navFusion: "Fusion Tables",
    navMaps: "Instance Maps",
    navMaterials: "Materials",
    navHowToPlay: "How to Play",
    navFusionSim: "Fusion Simulation",
    // Action bar labels
    actionHome: "Home",
    actionStars: "Stars Data",
    actionStarSim: "Stars Simulation",
    actionFusionSim: "Fusion Simulation",
    actionDonate: "Donate",
    navStars: "Equipment Stars",
    navStarSim: "Star Simulation",
    headerStars: "Equipment Stars",
    headerStarSim: "Star Simulation",
    pageTitleStars: "Equipment Stars – Canaan",
    pageTitleStarSim: "Star Simulation – Canaan",
    starsHeading: "Equipment Stars",
    starsDescription: "Success chances and multipliers, sortable and exportable.",
    starsColFromTo: "从 → 到",
    starsColSuccess: "Success %",
    starsColMultiplier: "Multiplier",
    downloadCSV: "Download CSV",
    downloadExcel: "Download Excel",
    starSimHeading: "Star Simulation",
    starSimDescription: "Run upgrade series with configurable success rates and costs. Export results.",
    startStar: "Start star",
    targetStar: "Target star",
    upgradesCount: "Upgrades count",
    costPerUpgrade: "Cost per upgrade",
    useDefaultRates: "Use per-tier success rate (table)",
    customRate: "Custom rate (%)",
    runSimulation: "Run",
    clearResults: "Reset",
    colUpgrade: "#",
    colFromStar: "From",
    colToStar: "To",
    colSuccessPct: "Success %",
    colMultiplier: "Multiplier",
    colResult: "Result",
    headerFusionSim: "Fusion Simulation",
    pageTitleFusionSim: "Fusion Simulation – Canaan",
    headerHome: "Home",
    headerFusion: "Fusion Tables",
    headerMaps: "Instance Maps",
    headerMaterials: "Materials",
    headerHowToPlay: "How to Play",
    headerDonate: "Support the creator",
    pageTitleDonate: "Support the creator – Canaan",
    siteTitle: "CANAAN",
    heroTitle: "Welcome to the world of Canaan Online / Pet Forest / Pet Star",
    heroSubtitle: "Discover one of the most charming MMORPGs of its era: capture, train and evolve alongside your pets, explore mysterious islands, face dungeons and fierce enemies, team up or duel in a world always full of quests.",
    heroDescription: "Born around 2008–2010, Canaan Online became a light, fun MMO accessible to everyone. Known as Pet Forest in North America and Canaan Online in Europe, it attracted players with its mix of creature collection and MMO gameplay.",
    heroConclusion: "Today, while the official servers are inactive, the experience lives on through active communities and a planned revival under the name Pet Star (2025). Get ready to feel the nostalgia, rediscover collecting, reunite with your companions and enjoy a renewed adventure.",
    heroCall: "Join us, summon your pets, roam the maps of a lively world, and write your own legend in Canaan Online!",
    fusionHeading: "Fusion Planner",
    fusionDescription: "Select a pet to inspect every fusion stage with game-accurate stats.",
    noResults: "No pet matches your search.",
    expandHint: "Click to reveal detailed fusion values.",
    searchPlaceholder: "Search for a pet...",
    mapsHeading: "Instance and dungeon maps",
    mapsDescription: "Explore layouts and key locations for Canaan dungeons.",
    mapsOpenButton: "Open maps",
    mapsCloseButton: "Close maps",
    // Nouvelles clés pour comment_jouer.html
    pageTitleFusion: "Fusion Tables – Canaan",
    pageTitleMaps: "Instance Maps – Canaan",
    pageTitleMaterials: "Materials – Canaan",
    pageTitleHowToPlay: "How to Play – Canaan",
    howTitle: "How to Play Pet Star / Canaan Online",
    lastUpdate: "🕓 Last update: October 20, 2025",
    registerTitle: "🎮 Registration",
    registerText: "Create your account on the official website:",
    registerBtn: "Register",
    rechargeTitle: "💎 Recharge (Top-Up)",
    rechargeText: "Recharge your account (Alipay or Crypto ETH only):",
    rechargeBtn: "Open payment page",
    browserTitle: "🌐 Play in Browser",
    tipTitle: "Tip:",
    tipChrome: "If the website doesn't load correctly, use Google Chrome Portable:",
    chromeBtn: "Download Chrome Portable",
    clientTitle: "🖥️ Game Client (Official PC Version)",
    step1: "Extract the downloaded folder.",
    step2: "Open the Flash folder and run Cleanflash Installer.exe.",
    step3: "Launch the game via Pet Star Manager.",
    multiInstanceTitle: "🧩 Multi-instance (Windows)",
    multiInstanceText: "Use the built-in multi-instance launcher (up to 5 accounts).",
    macMobileTitle: "🍎 Mac & Mobile",
    // Materials page
    materialsHeading: "Gatherable materials",
    materialsDescription: "Table of gatherable resources by city with level restrictions.",
    materialsMaterial: "Material",
    materialsLocations: "Gathering cities",
    materialsNoLocation: "No city listed",
    materialsLevel: "Level",
    // Fusion Simulation labels
    fusionSimTitle: "Fusion Simulation",
    fusionSimDescription: "Recreates the in-game fusion panel to simulate probabilities, costs and outcomes (no resources consumed).",
    fusionRate: "Success Rate",
    fusionButton: "Fuse",
    autoFusion10: "Auto ×10",
    autoFusion100: "Auto ×100",
    resetButton: "Reset",
    exportButton: "Download results",
    exportFormat: "Format",
    attempts: "Attempts",
    successes: "Successes",
    failures: "Failures",
    globalRate: "Global rate",
    unitCost: "Unit cost",
    totalCost: "Total cost",
    resultSuccess: "Congrats, fusion succeeded!",
    resultFailure: "Oops, failed!",
    resultGoodLuck: "Good luck!",
    integrationButton: "Integration",
    exitButton: "Exit",
    cancelButton: "Cancel",
    totalAttempts: "Total attempts",
    totalSuccesses: "Total successes",
    totalFailures: "Total failures",
    globalRateShort: "Global rate",
    // Fusion results table
    fusionColAttempt: "#",
    fusionColResult: "Result",
    fusionColChance: "Chosen chance",
    fusionColCostPerTry: "Cost/try",
    fusionColTotalCost: "Total cost",
    fusionSummary: "Summary",
    materialIntegration: "Material integration",
    resultSuccessShort: "Success",
    resultFailureShort: "Fail",
    useMemoryStone: "Use Memory Stone",
    // Page donate
    donateTitle: "Support the creator",
    donateIntro: "This site is entirely developed and maintained by a single player, <strong>Artanis</strong>. (Secondary characters: Kerigann, Raynor, Elarion, Morvek).",
    donateCall: "I'm a free-to-play player and I created this tool to help the community. You can enjoy this site without any ads to:",
    donateList1: "Run fusion simulations to estimate total costs.",
    donateList2: "Use equipment star simulations (with or without memory stones).",
    donateList3: "Enjoy translations in your preferred language.",
    donateOption1Title: "Option 1: In-game donations",
    donateOption1Text: "If you'd like to donate items or gold directly in the game, I'll be happy to receive small gifts as thanks.",
    donateOption2Title: "Option 2: Support via PayPal",
    donateOption2Text: "If you prefer, here's my PayPal link. Even a few cents will help me maintain the site.",
    donatePayPalBtnText: "My PayPalMe: https://paypal.me/david686868",
    donateOption3Title: "Option 3: Ideas and Contact",
    donateOption3Text: "If you have additional ideas for the site, feel free to send me an in-game mail (character name: Artanis). I'll consider implementing relevant suggestions.",
    donateThanks: "Thanks to all and enjoy the site!",
  },
  es: {
    navFusion: "Mesas de fusión",
    navMaps: "Mapas de instancias",
    navMaterials: "Materiales",
    navHowToPlay: "Cómo jugar",
    navFusionSim: "Simulación de Fusión",
    headerFusionSim: "Simulación de fusión",
    pageTitleFusionSim: "Simulación de fusión – Canaan",
    headerHome: "Inicio",
    headerFusion: "Mesas de fusión",
    headerMaps: "Mapas de instancias",
    headerMaterials: "Materiales",
    headerHowToPlay: "Cómo jugar",
    siteTitle: "CANAAN",
    heroTitle: "Domina cada fusión de mascotas",
    heroDescription: "Nacido alrededor de 2008–2010, Canaan Online se convirtió en un MMO ligero y divertido, accesible para todos. Conocido como Pet Forest en Norteamérica y Canaan Online en Europa, atrajo a los jugadores por su mezcla de colección de criaturas y jugabilidad MMO.",
    heroConclusion: "Hoy, aunque los servidores oficiales están inactivos, la experiencia sigue viva gracias a comunidades activas y a un regreso anunciado bajo el nombre de Pet Star (2025). Prepárate para sentir la nostalgia, redescubrir la colección, reencontrarte con tus compañeros y disfrutar de una aventura renovada.",
    heroCall: "¡Únete, invoca a tus mascotas, recorre los mapas de un mundo vivo y escribe tu propia leyenda en Canaan Online!",
    heroSubtitle: "Explore los valores de crecimiento oficiales desde Genius hasta Ultimate y planifique su compañero perfecto.",
    fusionHeading: "Planificador de fusión",
    fusionDescription: "Selecciona una mascota para inspeccionar cada etapa de fusión con estadísticas limpias y precisas del juego.",
    noResults: "Ninguna mascota coincide con tu búsqueda.",
    expandHint: "Haga clic para revelar valores de fusión detallados.",
    searchPlaceholder: "Busca una mascota...",
    mapsHeading: "Mapas de instancias",
    mapsDescription: "Explora los diseños y ubicaciones clave de las mazmorras de Canaan.",
    mapsOpenButton: "Abrir mapas",
    mapsCloseButton: "Cerrar mapas",
    pageTitleFusion: "Tablas de fusión – Canaan",
    pageTitleMaps: "Mapas de instancias – Canaan",
    pageTitleMaterials: "Materiales – Canaan",
    pageTitleHowToPlay: "Cómo jugar – Canaan",
    howTitle: "Cómo jugar a Pet Star / Canaan Online",
    lastUpdate: "🕓 Última actualización: 20 de octubre de 2025",
    registerTitle: "🎮 Registro",
    registerText: "Crea tu cuenta en el sitio oficial:",
    registerBtn: "Registrarse",
    rechargeTitle: "💎 Recarga (Top-Up)",
    rechargeText: "Recarga tu cuenta (solo Alipay o Crypto ETH):",
    rechargeBtn: "Abrir página de pago",
    browserTitle: "🌐 Jugar en el navegador",
    tipTitle: "Consejo:",
    tipChrome: "si el sitio no carga correctamente, usa Google Chrome Portable:",
    chromeBtn: "Descargar Chrome Portable",
    clientTitle: "🖥️ Cliente del juego (versión oficial de PC)",
    step1: "Extrae la carpeta descargada.",
    step2: "Abre la carpeta Flash y ejecuta Cleanflash Installer.exe.",
    step3: "Inicia el juego desde Pet Star Manager.",
    multiInstanceTitle: "🧩 Multi-instancia (Windows)",
    multiInstanceText: "Usa el lanzador multi-instancia integrado (hasta 5 cuentas).",
    macMobileTitle: "🍎 Mac y Móvil",
    materialsHeading: "Materiales recolectables",
    materialsDescription: "Tabla de recursos recolectables por ciudad con restricciones de nivel.",
    materialsMaterial: "Material",
    materialsLocations: "Ciudades de recolección",
    materialsNoLocation: "Ninguna ciudad indicada",
    materialsLevel: "Nivel",
    // Fusion Simulation labels
    fusionSimTitle: "Simulación de Fusión",
    fusionSimDescription: "Recrea el panel de fusión del juego para simular probabilidades, costos y resultados (sin consumir recursos).",
    fusionRate: "Tasa de éxito",
    fusionButton: "Fusionar",
    autoFusion10: "Auto ×10",
    autoFusion100: "Auto ×100",
    resetButton: "Restablecer",
    exportButton: "Descargar resultados",
    exportFormat: "Formato",
    attempts: "Intentos",
    successes: "Éxitos",
    failures: "Fallos",
    globalRate: "Tasa global",
    unitCost: "Costo unitario",
    totalCost: "Costo total",
    resultSuccess: "¡Felicidades, fusión exitosa!",
    resultFailure: "¡Ups, fallo!",
    resultGoodLuck: "¡Buena suerte!",
    integrationButton: "Integración",
    exitButton: "Salir",
    actionDonate: "Donar",
    // Page donate
    donateTitle: "Apoyar al creador",
    donateIntro: "Este sitio está completamente desarrollado y mantenido por un solo jugador, <strong>Artanis</strong>. (Personajes secundarios: Kerigann, Raynor, Elarion, Morvek).",
    donateCall: "Soy un jugador free-to-play y creé esta herramienta para ayudar a la comunidad. Puedes disfrutar este sitio sin publicidad para:",
    donateList1: "Realizar simulaciones de fusión para estimar costos totales.",
    donateList2: "Usar simulaciones de estrellas de equipamiento (con o sin piedras de memoria).",
    donateList3: "Disfrutar traducciones en tu idioma preferido.",
    donateOption1Title: "Opción 1: Donaciones en el juego",
    donateOption1Text: "Si deseas donar objetos u oro directamente en el juego, estaré feliz de recibir pequeños regalos como agradecimiento.",
    donateOption2Title: "Opción 2: Apoyo vía PayPal",
    donateOption2Text: "Si prefieres, aquí está mi enlace de PayPal. Incluso unos céntimos me ayudarán a mantener el sitio.",
    donatePayPalBtnText: "Mi PayPalMe: https://paypal.me/david686868",
    donateOption3Title: "Opción 3: Ideas y Contacto",
    donateOption3Text: "Si tienes ideas adicionales para el sitio, no dudes en enviarme un correo en el juego (nombre del personaje: Artanis). Consideraré implementar sugerencias relevantes.",
    donateThanks: "¡Gracias a todos y disfruten del sitio!",
  },
  de: {
    navFusion: "Fusionstische",
    navMaps: "Instanzkarten",
    navMaterials: "Materialien",
    navHowToPlay: "Spielanleitung",
    navFusionSim: "Fusionssimulation",
    headerFusionSim: "Fusionssimulation",
    pageTitleFusionSim: "Fusionssimulation – Canaan",
    headerHome: "Startseite",
    headerFusion: "Fusionstische",
    headerMaps: "Instanzkarten",
    headerMaterials: "Materialien",
    headerHowToPlay: "Spielanleitung",
    siteTitle: "CANAAN",
    heroTitle: "Meistere jede Haustierfusion",
    heroDescription: "Entstanden um 2008–2010 wurde Canaan Online zu einem leichten, spaßigen MMO, das für alle zugänglich ist. In Nordamerika als Pet Forest und in Europa als Canaan Online bekannt, begeisterte es durch die Mischung aus Kreaturensammeln und MMO-Gameplay.",
    heroConclusion: "Heute, obwohl die offiziellen Server inaktiv sind, lebt das Erlebnis durch aktive Communities weiter und eine Rückkehr ist unter dem Namen Pet Star (2025) geplant. Mach dich bereit für Nostalgie, wiederentdecktes Sammeln, Wiedersehen mit deinen Gefährten und ein erneuertes Abenteuer.",
    heroCall: "Schließe dich uns an, beschwöre deine Pets, streife über die Karten einer lebendigen Welt und schreibe deine eigene Legende in Canaan Online!",
    heroSubtitle: "Durchsuchen Sie die offiziellen Wachstumswerte von Genius bis Ultimate und planen Sie Ihren perfekten Begleiter.",
    fusionHeading: "Fusionsplaner",
    fusionDescription: "Wählen Sie ein Haustier aus, um jede Fusionsphase mit klaren, spielgenauen Statistiken zu inspizieren.",
    noResults: "Kein Haustier entspricht Ihrer Suche.",
    expandHint: "Klicken Sie hier, um detaillierte Fusionswerte anzuzeigen.",
    searchPlaceholder: "Suche nach einem Haustier...",
    mapsHeading: "Instanz- und Dungeon-Karten",
    mapsDescription: "Erkunden Sie Layouts und Schlüsselorte der Canaan-Dungeons.",
    mapsOpenButton: "Karten öffnen",
    mapsCloseButton: "Karten schließen",
    pageTitleFusion: "Fusionstische – Canaan",
    pageTitleMaps: "Instanzkarten – Canaan",
    pageTitleMaterials: "Materialien – Canaan",
    pageTitleHowToPlay: "Spielanleitung – Canaan",
    howTitle: "So spielt man Pet Star / Canaan Online",
    lastUpdate: "🕓 Letzte Aktualisierung: 20. Oktober 2025",
    registerTitle: "🎮 Registrierung",
    registerText: "Erstelle dein Konto auf der offiziellen Website:",
    registerBtn: "Registrieren",
    rechargeTitle: "💎 Aufladen (Top-Up)",
    rechargeText: "Lade dein Konto auf (nur Alipay oder Krypto ETH):",
    rechargeBtn: "Zahlungsseite öffnen",
    browserTitle: "🌐 Im Browser spielen",
    tipTitle: "Tipp:",
    tipChrome: "wenn die Seite nicht richtig lädt, verwende Google Chrome Portable:",
    chromeBtn: "Chrome Portable herunterladen",
    clientTitle: "🖥️ Spiel-Client (offizielle PC-Version)",
    step1: "Entpacke den heruntergeladenen Ordner.",
    step2: "Öffne den Ordner Flash und starte Cleanflash Installer.exe.",
    step3: "Starte das Spiel über Pet Star Manager.",
    multiInstanceTitle: "🧩 Multi-Instanz (Windows)",
    multiInstanceText: "Verwenden Sie den integrierten Multi-Instanz-Launcher (bis zu 5 Konten).",
    macMobileTitle: "🍎 Mac & Mobil",
    materialsHeading: "Sammelbare Materialien",
    materialsDescription: "Tabelle der sammelbaren Ressourcen nach Stadt mit Levelbeschränkungen.",
    materialsMaterial: "Material",
    materialsLocations: "Sammelstädte",
    materialsNoLocation: "Keine Stadt angegeben",
    materialsLevel: "Stufe",
    // Fusion Simulation labels
    fusionSimTitle: "Fusionssimulation",
    fusionSimDescription: "Rekonstruiert das Fusionspanel im Spiel, um Wahrscheinlichkeiten, Kosten und Ergebnisse zu simulieren (ohne Ressourcenverbrauch).",
    fusionRate: "Erfolgsrate",
    fusionButton: "Fusionieren",
    autoFusion10: "Auto ×10",
    autoFusion100: "Auto ×100",
    resetButton: "Zurücksetzen",
    exportButton: "Ergebnisse herunterladen",
    exportFormat: "Format",
    attempts: "Versuche",
    successes: "Erfolge",
    failures: "Fehlschläge",
    globalRate: "Gesamtrate",
    unitCost: "Stückkosten",
    totalCost: "Gesamtkosten",
    resultSuccess: "Glückwunsch, Fusion erfolgreich!",
    resultFailure: "Ups, fehlgeschlagen!",
    resultGoodLuck: "Viel Glück!",
    integrationButton: "Integration",
    exitButton: "Beenden",
    actionDonate: "Spenden",
    // Page donate
    donateTitle: "Unterstütze den Ersteller",
    donateIntro: "Diese Seite wird komplett von einem einzigen Spieler entwickelt und gepflegt: <strong>Artanis</strong>. (Zweitcharaktere: Kerigann, Raynor, Elarion, Morvek).",
    donateCall: "Ich bin ein Free-to-Play-Spieler und habe dieses Tool erstellt, um der Community zu helfen. Du kannst diese Seite werbefrei nutzen, um:",
    donateList1: "Fusionssimulationen durchzuführen und Gesamtkosten zu schätzen.",
    donateList2: "Ausrüstungsstern-Simulationen zu verwenden (mit oder ohne Memory-Steine).",
    donateList3: "Übersetzungen in deiner bevorzugten Sprache zu genießen.",
    donateOption1Title: "Option 1: Spenden im Spiel",
    donateOption1Text: "Wenn du Items oder Gold direkt im Spiel spenden möchtest, freue ich mich über kleine Geschenke als Dank.",
    donateOption2Title: "Option 2: Unterstützung via PayPal",
    donateOption2Text: "Wenn du möchtest, hier ist mein PayPal-Link. Selbst ein paar Cent helfen mir, die Seite zu betreiben.",
    donatePayPalBtnText: "Mein PayPalMe: https://paypal.me/david686868",
    donateOption3Title: "Option 3: Ideen und Kontakt",
    donateOption3Text: "Wenn du zusätzliche Ideen für die Seite hast, sende mir gerne eine Nachricht im Spiel (Charaktername: Artanis). Ich werde relevante Vorschläge in Betracht ziehen.",
    donateThanks: "Danke an alle und viel Spaß mit der Seite!",
  },
  it: {
    navFusion: "Tabelle di fusione",
    navMaps: "Mappe delle istanze",
    navMaterials: "Materiali",
    navHowToPlay: "Come giocare",
    navFusionSim: "Simulazione di Fusione",
    headerFusionSim: "Simulazione di fusione",
    pageTitleFusionSim: "Simulazione di fusione – Canaan",
    headerHome: "Home",
    headerFusion: "Tabelle di fusione",
    headerMaps: "Mappe delle istanze",
    headerMaterials: "Materiali",
    headerHowToPlay: "Come giocare",
    siteTitle: "CANAAN",
    heroTitle: "Padroneggia ogni fusione di animali domestici",
    heroDescription: "Nato tra il 2008 e il 2010, Canaan Online è diventato un MMO leggero e divertente, accessibile a tutti. Conosciuto come Pet Forest in Nord America e Canaan Online in Europa, ha conquistato i giocatori con il mix tra collezione di creature e gameplay MMO.",
    heroConclusion: "Oggi, sebbene i server ufficiali siano inattivi, l'esperienza vive grazie a comunità attive e a un ritorno annunciato con il nome Pet Star (2025). Preparati a rivivere la nostalgia, a riscoprire la collezione, a ritrovare i tuoi compagni e a goderti un'avventura rinnovata.",
    heroCall: "Unisciti a noi, evoca i tuoi pet, esplora le mappe di un mondo vivo e scrivi la tua leggenda in Canaan Online!",
    heroSubtitle: "Sfoglia i valori di crescita ufficiali da Genius a Ultimate e pianifica il tuo compagno perfetto.",
    fusionHeading: "Pianificatore di fusione",
    fusionDescription: "Seleziona un animale domestico per ispezionare ogni fase della fusione con statistiche pulite e accurate per il gioco.",
    noResults: "Nessun animale domestico corrisponde alla tua ricerca.",
    expandHint: "Fare clic per visualizzare i valori di fusione dettagliati.",
    searchPlaceholder: "Cerca un animale domestico...",
    mapsHeading: "Mappe di istanze e dungeon",
    mapsDescription: "Esplora i layout e i luoghi chiave dei dungeon di Canaan.",
    mapsOpenButton: "Apri mappe",
    mapsCloseButton: "Chiudi mappe",
    pageTitleFusion: "Tabelle di fusione – Canaan",
    pageTitleMaps: "Mappe delle istanze – Canaan",
    pageTitleMaterials: "Materiali – Canaan",
    pageTitleHowToPlay: "Come giocare – Canaan",
    howTitle: "Come giocare a Pet Star / Canaan Online",
    lastUpdate: "🕓 Ultimo aggiornamento: 20 ottobre 2025",
    registerTitle: "🎮 Registrazione",
    registerText: "Crea il tuo account sul sito ufficiale:",
    registerBtn: "Registrati",
    rechargeTitle: "💎 Ricarica (Top-Up)",
    rechargeText: "Ricarica il tuo account (solo Alipay o Crypto ETH):",
    rechargeBtn: "Apri pagina di pagamento",
    browserTitle: "🌐 Gioca nel browser",
    tipTitle: "Suggerimento:",
    tipChrome: "se il sito non si carica correttamente, usa Google Chrome Portable:",
    chromeBtn: "Scarica Chrome Portable",
    clientTitle: "🖥️ Client di gioco (versione PC ufficiale)",
    step1: "Estrai la cartella scaricata.",
    step2: "Apri la cartella Flash ed esegui Cleanflash Installer.exe.",
    step3: "Avvia il gioco tramite Pet Star Manager.",
    multiInstanceTitle: "🧩 Multi-istanza (Windows)",
    multiInstanceText: "Usa il launcher multi-istanza integrato (fino a 5 account).",
    macMobileTitle: "🍎 Mac e Mobile",
    materialsHeading: "Materiali raccoglibili",
    materialsDescription: "Tabella delle risorse raccoglibili per città con restrizioni di livello.",
    materialsMaterial: "Materiale",
    materialsLocations: "Città di raccolta",
    materialsNoLocation: "Nessuna città indicata",
    materialsLevel: "Livello",
    // Fusion Simulation labels
    fusionSimTitle: "Simulazione di Fusione",
    fusionSimDescription: "Ricrea il pannello di fusione del gioco per simulare probabilità, costi e risultati (senza consumare risorse).",
    fusionRate: "Probabilità di successo",
    fusionButton: "Fondi",
    autoFusion10: "Auto ×10",
    autoFusion100: "Auto ×100",
    resetButton: "Reset",
    exportButton: "Scarica risultati",
    exportFormat: "Formato",
    attempts: "Tentativi",
    successes: "Successi",
    failures: "Fallimenti",
    globalRate: "Tasso globale",
    unitCost: "Costo unitario",
    totalCost: "Costo totale",
    resultSuccess: "Congratulazioni, fusione riuscita!",
    resultFailure: "Ops, fallita!",
    resultGoodLuck: "Buona fortuna!",
    integrationButton: "Integrazione",
    exitButton: "Esci",
    actionDonate: "Dona",
    // Page donate
    donateTitle: "Supporta il creatore",
    donateIntro: "Questo sito è interamente sviluppato e gestito da un singolo giocatore, <strong>Artanis</strong>. (Personaggi secondari: Kerigann, Raynor, Elarion, Morvek).",
    donateCall: "Sono un giocatore free-to-play e ho creato questo strumento per aiutare la comunità. Puoi goderti questo sito senza pubblicità per:",
    donateList1: "Eseguire simulazioni di fusione per stimare i costi totali.",
    donateList2: "Utilizzare simulazioni di stelle dell'equipaggiamento (con o senza pietre della memoria).",
    donateList3: "Godere delle traduzioni nella tua lingua preferita.",
    donateOption1Title: "Opzione 1: Donazioni nel gioco",
    donateOption1Text: "Se desideri donare oggetti o oro direttamente nel gioco, sarò felice di ricevere piccoli regali come ringraziamento.",
    donateOption2Title: "Opzione 2: Supporto tramite PayPal",
    donateOption2Text: "Se preferisci, ecco il mio link PayPal. Anche pochi centesimi mi aiuteranno a mantenere il sito.",
    donatePayPalBtnText: "Il mio PayPalMe: https://paypal.me/david686868",
    donateOption3Title: "Opzione 3: Idee e Contatto",
    donateOption3Text: "Se hai idee aggiuntive per il sito, sentiti libero di inviarmi una mail nel gioco (nome del personaggio: Artanis). Prenderò in considerazione suggerimenti pertinenti.",
    donateThanks: "Grazie a tutti e godetevi il sito!",
  },
  pt: {
    navFusion: "Tabelas de fusão",
    navMaps: "Mapas de instâncias",
    navMaterials: "Materiais",
    navHowToPlay: "Como jogar",
    navFusionSim: "Simulação de Fusão",
    headerFusionSim: "Simulação de Fusão",
    pageTitleFusionSim: "Simulação de Fusão – Canaan",
    headerHome: "Início",
    headerFusion: "Tabelas de fusão",
    headerMaps: "Mapas de instâncias",
    headerMaterials: "Materiais",
    headerHowToPlay: "Como jogar",
    siteTitle: "CANAAN",
    heroTitle: "Domine cada fusão de animais de estimação",
    heroDescription: "Nascido por volta de 2008–2010, Canaan Online tornou-se um MMO leve e divertido, acessível a todos. Conhecido como Pet Forest na América do Norte e Canaan Online na Europa, conquistou jogadores com a mistura de coleção de criaturas e jogabilidade MMO.",
    heroConclusion: "Hoje, embora os servidores oficiais estejam inativos, a experiência continua viva por meio de comunidades ativas e de um retorno anunciado sob o nome Pet Star (2025). Prepare-se para sentir a nostalgia, redescobrir a coleção, reencontrar seus companheiros e viver uma aventura renovada.",
    heroCall: "Junte-se a nós, convoque seus pets, percorra os mapas de um mundo vivo e escreva sua própria lenda em Canaan Online!",
    heroSubtitle: "Navegue pelos valores oficiais de crescimento, do Genius ao Ultimate, e planeje seu companheiro perfeito.",
    fusionHeading: "Planejador de fusão",
    fusionDescription: "Selecione um animal de estimação para inspecionar cada estágio de fusão com estatísticas limpas e precisas do jogo.",
    noResults: "Nenhum animal de estimação corresponde à sua pesquisa.",
    expandHint: "Clique para revelar valores de fusão detalhados.",
    searchPlaceholder: "Procure um animal de estimação...",
    mapsHeading: "Mapas de instância e masmorras",
    mapsDescription: "Explore layouts e locais-chave das masmorras de Canaan.",
    mapsOpenButton: "Abrir mapas",
    mapsCloseButton: "Fechar mapas",
    pageTitleFusion: "Tabelas de fusão – Canaan",
    pageTitleMaps: "Mapas de instâncias – Canaan",
    pageTitleMaterials: "Materiais – Canaan",
    pageTitleHowToPlay: "Como jogar – Canaan",
    howTitle: "Como jogar Pet Star / Canaan Online",
    lastUpdate: "🕓 Última atualização: 20 de outubro de 2025",
    registerTitle: "🎮 Registro",
    registerText: "Crie sua conta no site oficial:",
    registerBtn: "Registrar",
    rechargeTitle: "💎 Recarga (Top-Up)",
    rechargeText: "Recarregue sua conta (apenas Alipay ou Crypto ETH):",
    rechargeBtn: "Abrir página de pagamento",
    browserTitle: "🌐 Jogar no navegador",
    tipTitle: "Dica:",
    tipChrome: "se o site não carregar corretamente, use o Google Chrome Portable:",
    chromeBtn: "Baixar Chrome Portable",
    clientTitle: "🖥️ Cliente de jogo (versão oficial para PC)",
    step1: "Extraia a pasta baixada.",
    step2: "Abra a pasta Flash e execute Cleanflash Installer.exe.",
    step3: "Inicie o jogo via Pet Star Manager.",
    multiInstanceTitle: "🧩 Multi-instância (Windows)",
    multiInstanceText: "Use o lançador multi-instância integrado (até 5 contas).",
    macMobileTitle: "🍎 Mac e Mobile",
    materialsHeading: "Materiais coletáveis",
    materialsDescription: "Tabela de recursos coletáveis por cidade com restrições de nível.",
    materialsMaterial: "Material",
    materialsLocations: "Cidades de coleta",
    materialsNoLocation: "Nenhuma cidade indicada",
    materialsLevel: "Nível",
    // Fusion Simulation labels
    fusionSimTitle: "Simulação de Fusão",
    fusionSimDescription: "Recria o painel de fusão do jogo para simular probabilidades, custos e resultados (sem consumir recursos).",
    fusionRate: "Taxa de sucesso",
    fusionButton: "Fundir",
    autoFusion10: "Auto ×10",
    autoFusion100: "Auto ×100",
    resetButton: "Redefinir",
    exportButton: "Baixar resultados",
    exportFormat: "Formato",
    attempts: "Tentativas",
    successes: "Sucessos",
    failures: "Falhas",
    globalRate: "Taxa global",
    unitCost: "Custo unitário",
    totalCost: "Custo total",
    resultSuccess: "Parabéns, fusão bem-sucedida!",
    resultFailure: "Ops, falhou!",
    resultGoodLuck: "Boa sorte!",
    integrationButton: "Integração",
    exitButton: "Sair",
    actionDonate: "Doar",
    // Page donate
    donateTitle: "Apoiar o criador",
    donateIntro: "Este site é inteiramente desenvolvido e mantido por um único jogador, <strong>Artanis</strong>. (Personagens secundários: Kerigann, Raynor, Elarion, Morvek).",
    donateCall: "Sou um jogador free-to-play e criei esta ferramenta para ajudar a comunidade. Você pode desfrutar deste site sem anúncios para:",
    donateList1: "Executar simulações de fusão para estimar custos totais.",
    donateList2: "Usar simulações de estrelas de equipamento (com ou sem pedras de memória).",
    donateList3: "Desfrutar de traduções no seu idioma preferido.",
    donateOption1Title: "Opção 1: Doações no jogo",
    donateOption1Text: "Se desejar doar itens ou ouro diretamente no jogo, ficarei feliz em receber pequenos presentes como agradecimento.",
    donateOption2Title: "Opção 2: Apoio via PayPal",
    donateOption2Text: "Se preferir, aqui está meu link do PayPal. Mesmo alguns centavos me ajudarão a manter o site.",
    donatePayPalBtnText: "Meu PayPalMe: https://paypal.me/david686868",
    donateOption3Title: "Opção 3: Ideias e Contato",
    donateOption3Text: "Se tiver ideias adicionais para o site, sinta-se à vontade para me enviar um e-mail no jogo (nome do personagem: Artanis). Considerarei sugestões relevantes.",
    donateThanks: "Obrigado a todos e aproveitem o site!",
  },
  ja: {
    navFusion: "フュージョンテーブル",
    navMaps: "インスタンスマップ",
    navMaterials: "素材",
    navHowToPlay: "遊び方",
    navFusionSim: "融合シミュレーション",
    headerFusionSim: "融合シミュレーション",
    pageTitleFusionSim: "融合シミュレーション – Canaan",
    headerHome: "ホーム",
    headerFusion: "フュージョンテーブル",
    headerMaps: "インスタンスマップ",
    headerMaterials: "素材",
    headerHowToPlay: "遊び方",
    siteTitle: "CANAAN",
    heroTitle: "すべてのペットの融合をマスターする",
    heroDescription: "2008〜2010年ごろに生まれた Canaan Online は、誰でも楽しめる軽快で楽しい MMO となりました。北米では Pet Forest、欧州では Canaan Online として知られ、クリーチャー収集と MMO ゲームプレイの融合で多くのプレイヤーを魅了しました。",
    heroConclusion: "現在、公式サーバーは停止していますが、活発なコミュニティにより体験は生き続け、2025年には「Pet Star」としての復活も予定されています。懐かしさを味わい、収集の喜びを再発見し、仲間との再会を果たし、新たな冒険を楽しみましょう。",
    heroCall: "さあ参加して、ペットを召喚し、躍動する世界のマップを巡って、Canaan Online で自分だけの伝説を刻もう！",
    heroSubtitle: "Genius から Ultimate までの公式の成長値を参照し、完璧な相棒を計画しましょう。",
    fusionHeading: "フュージョンプランナー",
    fusionDescription: "ペットを選択すると、クリーンでゲームに正確な統計情報ですべての融合ステージを検査できます。",
    noResults: "検索に一致するペットはありません。",
    expandHint: "クリックすると詳細な融合値が表示されます。",
    searchPlaceholder: "ペットを探して…",
    mapsHeading: "インスタンス・ダンジョンマップ",
    mapsDescription: "カナンのダンジョンのレイアウトと主要地点を確認しましょう。",
    mapsOpenButton: "マップを開く",
    mapsCloseButton: "マップを閉じる",
    pageTitleFusion: "フュージョンテーブル – Canaan",
    pageTitleMaps: "インスタンスマップ – Canaan",
    pageTitleMaterials: "素材 – Canaan",
    pageTitleHowToPlay: "遊び方 – Canaan",
    howTitle: "Pet Star / Canaan Online の遊び方",
    lastUpdate: "🕓 最終更新: 2025年10月20日",
    registerTitle: "🎮 登録",
    registerText: "公式サイトでアカウントを作成:",
    registerBtn: "登録",
    rechargeTitle: "💎 チャージ（トップアップ）",
    rechargeText: "アカウントをチャージ（Alipay または暗号 ETH のみ）:",
    rechargeBtn: "決済ページを開く",
    browserTitle: "🌐 ブラウザでプレイ",
    tipTitle: "ヒント:",
    tipChrome: "サイトが正しく読み込めない場合は、Google Chrome Portable を使用してください:",
    chromeBtn: "Chrome Portable をダウンロード",
    clientTitle: "🖥️ ゲームクライアント（公式PC版）",
    step1: "ダウンロードしたフォルダーを解凍します。",
    step2: "Flash フォルダーを開き、Cleanflash Installer.exe を実行します。",
    step3: "Pet Star Manager からゲームを起動します。",
    multiInstanceTitle: "🧩 マルチインスタンス（Windows）",
    multiInstanceText: "内蔵のマルチインスタンスランチャーを使用（最大5アカウント）。",
    macMobileTitle: "🍎 Mac とモバイル",
    materialsHeading: "採集可能な素材",
    materialsDescription: "都市別の採集資源とレベル制限の一覧。",
    materialsMaterial: "素材",
    materialsLocations: "採集場所",
    materialsNoLocation: "都市情報なし",
    materialsLevel: "レベル",
    // Fusion Simulation labels
    fusionSimTitle: "融合シミュレーション",
    fusionSimDescription: "ゲーム内の融合パネルを再現し、確率・コスト・結果をシミュレートします（資源は消費しません）。",
    fusionRate: "成功率",
    fusionButton: "融合",
    autoFusion10: "自動 ×10",
    autoFusion100: "自動 ×100",
    resetButton: "リセット",
    exportButton: "結果をダウンロード",
    exportFormat: "形式",
    attempts: "試行回数",
    successes: "成功",
    failures: "失敗",
    globalRate: "総合率",
    unitCost: "単価",
    totalCost: "合計コスト",
    resultSuccess: "おめでとう、融合成功！",
    resultFailure: "うわっ、失敗！",
    resultGoodLuck: "幸運を！",
    integrationButton: "インテグレーション",
    exitButton: "終了",
    // Action bar + Stars page + Donate
    actionHome: "ホーム",
    actionStars: "装備の星データ",
    actionStarSim: "星のシミュレーション",
    actionFusionSim: "融合シミュレーション",
    actionDonate: "寄付",
    navStars: "装備の星",
    navStarSim: "星のシミュレーション",
    headerStars: "装備の星",
    pageTitleStars: "装備の星 – Canaan",
    starsHeading: "装備の星",
    starsDescription: "成功率と倍率の表。並べ替えとエクスポートが可能。",
    starsColFromTo: "From → To",
    starsColSuccess: "成功率",
    starsColMultiplier: "倍率",
    downloadCSV: "CSV をダウンロード",
    downloadExcel: "Excel をダウンロード",
    headerDonate: "制作者を支援",
    pageTitleDonate: "制作者を支援 – Canaan",
    donateTitle: "制作者を支援",
    donateIntro: "このサイトはプレイヤー Artanis が一人で開発・保守しています。（サブキャラ：Kerigann、Raynor、Elarion、Morvek） 広告なしで以下を無料でご利用いただけます：",
    donateList1: "融合のベストな見積り（総コスト）",
    donateList2: "装備の星シミュレーション（記憶石あり/なし）",
    donateList3: "お好みの言語での翻訳",
    donateCall: "このツールが役に立ったら、以下の方法で応援していただけると嬉しいです：",
    donateOption1Title: "オプション1：ゲーム内での寄付",
    donateOption1Text: "ゲーム内アイテムやゴールドの寄付も大歓迎です。ささやかな贈り物でも励みになります。",
    donateOption2Title: "オプション2：PayPal で支援",
    donateOption2Text: "以下の PayPal リンクから支援いただけます。数十円でもサイト運営の助けになります。",
    donatePayPalBtnText: "私の PayPalMe : https://paypal.me/david686868",
    donateOption3Title: "オプション3：アイデアと連絡先",
    donateOption3Text: "サイトのアイデアがあれば、ゲーム内メール（Artanis）へお気軽に。採用を検討します。",
    donateThanks: "皆さん、ありがとうございます！サイトをお楽しみください。",
  },
  "zh-CN": {
    navFusion: "融合桌",
    navMaps: "副本地图",
    navMaterials: "材料",
    navHowToPlay: "玩法指南",
    navFusionSim: "融合模拟",
    headerFusionSim: "融合模拟",
    pageTitleFusionSim: "融合模拟 – Canaan",
    headerHome: "首页",
    headerFusion: "融合桌",
    headerMaps: "副本地图",
    headerMaterials: "材料",
    headerHowToPlay: "玩法指南",
    siteTitle: "CANAAN",
    heroTitle: "掌握每种宠物融合",
    heroDescription: "诞生于 2008–2010 年间的 Canaan Online，成为一款轻量、有趣、人人都能上手的 MMO。它在北美被称为 Pet Forest，在欧洲被称为 Canaan Online，凭借“收集宠物 + MMO 游玩”的结合吸引了众多玩家。",
    heroConclusion: "如今，尽管官方服务器已停运，这段体验仍在活跃的社区中延续，并计划以 Pet Star（2025）之名重启。准备好重温怀旧、重新发现收集的乐趣、与同伴重逢，并开启一段焕然一新的冒险吧。",
    heroCall: "加入我们，召唤你的宠物，探索充满生机的世界地图，在 Canaan Online 写下你的传奇！",
    heroSubtitle: "浏览从天才到终极的官方成长值，并规划您的完美伴侣。",
    fusionHeading: "融合规划师",
    fusionDescription: "选择一只宠物来检查每个融合阶段，并提供干净、游戏准确的统计数据。",
    noResults: "没有宠物符合您的搜索。",
    expandHint: "单击可显示详细的融合值。",
    searchPlaceholder: "寻找宠物...",
    mapsHeading: "副本与地城地图",
    mapsDescription: "浏览迦南地城的布局和关键位置。",
    mapsOpenButton: "打开地图",
    mapsCloseButton: "关闭地图",
    pageTitleFusion: "融合表 – Canaan",
    pageTitleMaps: "副本地图 – Canaan",
    pageTitleMaterials: "材料 – Canaan",
    pageTitleHowToPlay: "玩法指南 – Canaan",
    howTitle: "如何游玩 Pet Star / Canaan Online",
    lastUpdate: "🕓 最后更新：2025年10月20日",
    registerTitle: "🎮 注册",
    registerText: "在官方网站创建您的账号：",
    registerBtn: "注册",
    rechargeTitle: "💎 充值（Top-Up）",
    rechargeText: "为您的账号充值（仅支持支付宝或加密 ETH）：",
    rechargeBtn: "打开支付页面",
    browserTitle: "🌐 浏览器内游玩",
    tipTitle: "提示：",
    tipChrome: "如果网站无法正确加载，请使用 Google Chrome Portable：",
    chromeBtn: "下载 Chrome Portable",
    clientTitle: "🖥️ 游戏客户端（官方PC版）",
    step1: "解压下载的文件夹。",
    step2: "打开 Flash 文件夹并运行 Cleanflash Installer.exe。",
    step3: "通过 Pet Star Manager 启动游戏。",
    multiInstanceTitle: "🧩 多开（Windows）",
    multiInstanceText: "使用内置多开启动器（最多 5 个账号）。",
    macMobileTitle: "🍎 Mac 与移动端",
    materialsHeading: "可采集材料",
    materialsDescription: "按城市列出的可采集资源及等级限制。",
    materialsMaterial: "材料",
    materialsLocations: "采集城市",
    materialsNoLocation: "无可用城市",
    materialsLevel: "等级",
    // Fusion Simulation labels
    fusionSimTitle: "融合模拟",
    fusionSimDescription: "重现游戏内的融合面板，用于模拟概率、成本与结果（不消耗资源）。",
    fusionRate: "成功率",
    fusionButton: "融合",
    autoFusion10: "自动 ×10",
    autoFusion100: "自动 ×100",
    resetButton: "重置",
    exportButton: "下载结果",
    exportFormat: "格式",
    attempts: "尝试次数",
    successes: "成功",
    failures: "失败",
    globalRate: "总体率",
    unitCost: "单次成本",
    totalCost: "总成本",
    resultSuccess: "恭喜，融合成功！",
    resultFailure: "糟糕，失败了！",
    resultGoodLuck: "祝你好运！",
    integrationButton: "整合",
    exitButton: "退出",
    // Action bar + Stars + Donate
    actionHome: "首页",
    actionStars: "星级数据",
    actionStarSim: "星级模拟",
    actionFusionSim: "融合模拟",
    actionDonate: "捐助",
    navStars: "装备星级",
    navStarSim: "星级模拟",
    headerStars: "装备星级",
    pageTitleStars: "装备星级 – Canaan",
    starsHeading: "装备星级",
    starsDescription: "成功率与倍率，支持排序与导出。",
    starsColFromTo: "From → To",
    starsColSuccess: "成功率",
    starsColMultiplier: "倍率",
    downloadCSV: "下载 CSV",
    downloadExcel: "下载 Excel",
    headerDonate: "支持创作者",
    pageTitleDonate: "支持创作者 – Canaan",
    donateTitle: "支持创作者",
    donateIntro: "本站由玩家 Artanis 独立开发与维护。（其他角色：Kerigann、Raynor、Elarion、Morvek）无广告，您可以免费享用：",
    donateList1: "融合模拟，估算总价格",
    donateList2: "装备星级模拟（可选记忆石）",
    donateList3: "多语言翻译",
    donateCall: "如果本工具对您有帮助，欢迎通过以下方式支持：",
    donateOption1Title: "方式一：游戏内捐赠",
    donateOption1Text: "欢迎在游戏内赠送道具或金币，哪怕是小小心意也非常感谢。",
    donateOption2Title: "方式二：通过 PayPal 支持",
    donateOption2Text: "也可通过下方 PayPal 链接支持。哪怕几分钱也能帮助我维护网站。",
    donatePayPalBtnText: "我的 PayPalMe : https://paypal.me/david686868",
    donateOption3Title: "方式三：点子与联系",
    donateOption3Text: "若您有改进点子，请在游戏内（角色名 Artanis）发邮件告诉我，合理者将考虑实现。",
    donateThanks: "感谢各位，祝使用愉快！",
  },
  "zh-TW": {
    navFusion: "融合桌",
    navMaps: "副本地圖",
    navMaterials: "材料",
    navHowToPlay: "遊戲指南",
    navFusionSim: "融合模擬",
    headerFusionSim: "融合模擬",
    pageTitleFusionSim: "融合模擬 – Canaan",
    headerHome: "首頁",
    headerFusion: "融合桌",
    headerMaps: "副本地圖",
    headerMaterials: "材料",
    headerHowToPlay: "遊戲指南",
    siteTitle: "CANAAN",
    heroTitle: "掌握每種寵物融合",
    heroDescription: "誕生於 2008–2010 年間的 Canaan Online，成為一款輕巧、有趣、人人皆可上手的 MMO。在北美稱為 Pet Forest、在歐洲稱為 Canaan Online，以「蒐集生物 + MMO 遊玩」的結合而深受玩家喜愛。",
    heroConclusion: "如今，即使官方伺服器已停運，這段體驗仍在活躍社群中延續，並計畫於 2025 年以 Pet Star 之名復出。準備好重溫懷舊、重新找回蒐集的樂趣、與夥伴重逢，並展開煥然一新的冒險吧。",
    heroCall: "加入我們，召喚你的寵物，走遍充滿生機的世界地圖，於 Canaan Online 書寫你的傳說！",
    heroSubtitle: "瀏覽從天才到終極的官方成長值，並規劃您的完美伴侶。",
    fusionHeading: "融合規劃師",
    fusionDescription: "選擇一隻寵物來檢查每個融合階段，並提供乾淨、遊戲準確的統計數據。",
    noResults: "沒有寵物符合您的搜索。",
    expandHint: "單擊可顯示詳細的融合值。",
    searchPlaceholder: "尋找寵物...",
    mapsHeading: "副本與地城地圖",
    mapsDescription: "瀏覽迦南地城的配置與關鍵位置。",
    mapsOpenButton: "開啟地圖",
    mapsCloseButton: "關閉地圖",
    pageTitleFusion: "融合桌 – Canaan",
    pageTitleMaps: "副本地圖 – Canaan",
    pageTitleMaterials: "材料 – Canaan",
    pageTitleHowToPlay: "遊戲指南 – Canaan",
    howTitle: "如何遊玩 Pet Star / Canaan Online",
    lastUpdate: "🕓 最後更新：2025年10月20日",
    registerTitle: "🎮 註冊",
    registerText: "在官方網站建立您的帳號：",
    registerBtn: "註冊",
    rechargeTitle: "💎 充值（Top-Up）",
    rechargeText: "為您的帳號儲值（僅支援支付寶或加密 ETH）：",
    rechargeBtn: "開啟支付頁面",
    browserTitle: "🌐 瀏覽器中遊玩",
    tipTitle: "提示：",
    tipChrome: "如果網站未正確載入，請使用 Google Chrome Portable：",
    chromeBtn: "下載 Chrome Portable",
    clientTitle: "🖥️ 遊戲客戶端（官方PC版）",
    step1: "解壓下載的資料夾。",
    step2: "打開 Flash 資料夾並執行 Cleanflash Installer.exe。",
    step3: "透過 Pet Star Manager 啟動遊戲。",
    multiInstanceTitle: "🧩 多開（Windows）",
    multiInstanceText: "使用內建多開啟動器（最多 5 個帳號）。",
    macMobileTitle: "🍎 Mac 與行動端",
    materialsHeading: "可採集材料",
    materialsDescription: "依城市列出的可採集資源與等級限制。",
    materialsMaterial: "材料",
    materialsLocations: "採集城市",
    materialsNoLocation: "無可用城市",
    materialsLevel: "等級",
    // Fusion Simulation labels
    fusionSimTitle: "融合模擬",
    fusionSimDescription: "重現遊戲內的融合面板，用於模擬機率、成本與結果（不消耗資源）。",
    fusionRate: "成功率",
    fusionButton: "融合",
    autoFusion10: "自動 ×10",
    autoFusion100: "自動 ×100",
    resetButton: "重設",
    exportButton: "下載結果",
    exportFormat: "格式",
    attempts: "嘗試次數",
    successes: "成功",
    failures: "失敗",
    globalRate: "總體率",
    unitCost: "單次成本",
    totalCost: "總成本",
    resultSuccess: "恭喜，融合成功！",
    resultFailure: "糟糕，失敗了！",
    resultGoodLuck: "祝你好運！",
    integrationButton: "整合",
    exitButton: "退出",
    // Action bar + Stars + Donate (TW)
    actionHome: "首頁",
    actionStars: "星級資料",
    actionStarSim: "星級模擬",
    actionFusionSim: "融合模擬",
    actionDonate: "贊助",
    navStars: "裝備星級",
    navStarSim: "星級模擬",
    headerStars: "裝備星級",
    pageTitleStars: "裝備星級 – Canaan",
    starsHeading: "裝備星級",
    starsDescription: "成功率與倍率，可排序並可匯出。",
    starsColFromTo: "From → To",
    starsColSuccess: "成功率",
    starsColMultiplier: "倍率",
    downloadCSV: "下載 CSV",
    downloadExcel: "下載 Excel",
    headerDonate: "支持創作者",
    pageTitleDonate: "支持創作者 – Canaan",
    donateTitle: "支持創作者",
    donateIntro: "本網站由玩家 Artanis 獨力開發與維護。（其他角色：Kerigann、Raynor、Elarion、Morvek）無廣告，您可以免費使用：",
    donateList1: "融合模擬：估算總價格",
    donateList2: "裝備星級模擬（可含記憶石）",
    donateList3: "多語言翻譯",
    donateCall: "若本工具對您有幫助，歡迎以下列方式支持：",
    donateOption1Title: "方式一：遊戲內贈與",
    donateOption1Text: "歡迎在遊戲內贈送道具或金幣，小小心意也十分感謝。",
    donateOption2Title: "方式二：透過 PayPal 支持",
    donateOption2Text: "也可透過下方 PayPal 連結支持。即使幾分錢也能幫助維護網站。",
    donatePayPalBtnText: "我的 PayPalMe : https://paypal.me/david686868",
    donateOption3Title: "方式三：點子與聯絡",
    donateOption3Text: "若您有建議，歡迎在遊戲內（角色名 Artanis）來信告知，合適者將考慮實作。",
    donateThanks: "感謝大家，祝使用愉快！",
  },
  tl: {
    navFusion: "Mga talahanayan ng fusion",
    navMaps: "Mga mapa ng instance",
    navMaterials: "Mga materyales",
    navHowToPlay: "Paano maglaro",
    navFusionSim: "Simulation ng Pagsasanib",
    headerFusionSim: "Simulation ng Pagsasanib",
    pageTitleFusionSim: "Simulation ng Pagsasanib – Canaan",
    headerHome: "Home",
    headerFusion: "Mga talahanayan ng fusion",
    headerMaps: "Mga mapa ng instance",
    headerMaterials: "Mga materyales",
    headerHowToPlay: "Paano maglaro",
    siteTitle: "CANAAN",
    heroTitle: "Master ang bawat fusion ng alagang hayop",
    heroDescription: "Ipinanganak noong 2008–2010, naging magaan at masayang MMO ang Canaan Online na abot-kamay ng lahat. Kilala bilang Pet Forest sa Hilagang Amerika at Canaan Online sa Europa, umakit ito ng mga manlalaro sa halo ng koleksiyon ng nilalang at MMO gameplay.",
    heroConclusion: "Ngayon, kahit hindi aktibo ang mga opisyal na server, patuloy na nabubuhay ang karanasan sa pamamagitan ng mga aktibong komunidad at nakatakdang pagbabalik bilang Pet Star (2025). Ihanda ang sarili sa nostalgia, muling tuklasin ang pangongolekta, muling magtagpo sa mga kasama, at tamasahin ang isang panibagong pakikipagsapalaran.",
    heroCall: "Sumali na, tawagin ang iyong mga alaga, libutin ang mga mapa ng isang buhay na mundo, at isulat ang sarili mong alamat sa Canaan Online!",
    heroSubtitle: "Mag -browse ng mga opisyal na halaga ng paglago mula sa henyo hanggang sa panghuli at planuhin ang iyong perpektong kasama.",
    fusionHeading: "Fusion Planner",
    fusionDescription: "Pumili ng isang alagang hayop upang siyasatin ang bawat yugto ng pagsasanib na may malinis, tumpak na istatistika ng laro.",
    noResults: "Walang alagang hayop na tumutugma sa iyong paghahanap.",
    expandHint: "Mag -click upang ipakita ang detalyadong mga halaga ng pagsasanib.",
    searchPlaceholder: "Maghanap para sa isang alagang hayop ...",
    mapsHeading: "Mga mapa ng instansya at dungeon",
    mapsDescription: "I-explore ang mga layout at mahahalagang lokasyon ng mga dungeon ng Canaan.",
    mapsOpenButton: "Buksan ang mga mapa",
    mapsCloseButton: "Isara ang mga mapa",
    pageTitleFusion: "Mga talahanayan ng fusion – Canaan",
    pageTitleMaps: "Mga mapa ng instance – Canaan",
    pageTitleMaterials: "Mga materyales – Canaan",
    pageTitleHowToPlay: "Paano maglaro – Canaan",
    howTitle: "Paano laruin ang Pet Star / Canaan Online",
    lastUpdate: "🕓 Huling update: 20 Oktubre 2025",
    registerTitle: "🎮 Rehistro",
    registerText: "Gumawa ng account sa opisyal na website:",
    registerBtn: "Magrehistro",
    rechargeTitle: "💎 Recharge (Top-Up)",
    rechargeText: "I-recharge ang iyong account (Alipay o Crypto ETH lang):",
    rechargeBtn: "Buksan ang pahina ng bayad",
    browserTitle: "🌐 Maglaro sa browser",
    tipTitle: "Tip:",
    tipChrome: "kung hindi ma-load nang tama ang site, gamitin ang Google Chrome Portable:",
    chromeBtn: "I-download ang Chrome Portable",
    clientTitle: "🖥️ Game client (opisyal na PC na bersyon)",
    step1: "I-extract ang na-download na folder.",
    step2: "Buksan ang folder na Flash at patakbuhin ang Cleanflash Installer.exe.",
    step3: "Ilunsad ang laro sa pamamagitan ng Pet Star Manager.",
    multiInstanceTitle: "🧩 Multi-instance (Windows)",
    multiInstanceText: "Gamitin ang built-in na multi-instance launcher (hanggang 5 account).",
    macMobileTitle: "🍎 Mac at Mobile",
    materialsHeading: "Nakukuhang materyales",
    materialsDescription: "Talaan ng mga nakukuhang yaman bawat lungsod na may level na limitasyon.",
    materialsMaterial: "Materyal",
    materialsLocations: "Mga lungsod ng pag-aani",
    materialsNoLocation: "Walang lungsod na nakalista",
    materialsLevel: "Antas",
    // Fusion Simulation labels
    fusionSimTitle: "Simulation ng Pagsasanib",
    fusionSimDescription: "Muling likhain ang in-game na fusion panel upang magsimulang mag-simulate ng tsansa, gastos at resulta (walang konsumo sa resources).",
    fusionRate: "Tiyansa ng tagumpay",
    fusionButton: "Pagsamahin",
    autoFusion10: "Auto ×10",
    autoFusion100: "Auto ×100",
    resetButton: "I-reset",
    exportButton: "I-download ang resulta",
    exportFormat: "Format",
    attempts: "Bilang ng pagtatangka",
    successes: "Mga tagumpay",
    failures: "Mga kabiguan",
    globalRate: "Pangkalahatang rate",
    unitCost: "Gastos kada subok",
    totalCost: "Kabuuang gastos",
    resultSuccess: "Binabati kita, matagumpay ang pagsasanib!",
    resultFailure: "Oops, bigo!",
    resultGoodLuck: "Swertehin ka sana!",
    integrationButton: "Integrasyon",
    exitButton: "Lumabas",
    // Minimal action bar + Stars + Donate (fallback to EN where missing)
    actionHome: "Home",
    actionStars: "Datos ng Bituin",
    actionStarSim: "Simulasyon ng Bituin",
    actionFusionSim: "Simulasyon ng Pagsasanib",
    actionDonate: "Mag-donate",
    navStars: "Equipment Stars",
    navStarSim: "Star Simulation",
    headerStars: "Equipment Stars",
    pageTitleStars: "Equipment Stars – Canaan",
    starsHeading: "Equipment Stars",
    starsDescription: "Success chances and multipliers, sortable and exportable.",
    starsColFromTo: "From → To",
    starsColSuccess: "Tagumpay %",
    starsColMultiplier: "Multiplier",
    downloadCSV: "I-download ang CSV",
    downloadExcel: "I-download ang Excel",
    headerDonate: "Suportahan ang creator",
    pageTitleDonate: "Suportahan ang creator – Canaan",
    donateTitle: "Suportahan ang creator",
    donateIntro: "Ang site na ito ay ginagawa at inaalagaan ng iisang manlalaro, si Artanis. Walang ads at maaaring gamitin upang:",
    donateList1: "Gumawa ng fusion simulations at tantyahin ang kabuuang presyo",
    donateList2: "Gamitin ang equipment star simulations (mayroon o walang memory stone)",
    donateList3: "Gamitin sa paboritong wika",
    donateCall: "Kung nakatulong sa iyo ang tool na ito, narito ang mga paraan para sumuporta:",
    donateOption1Title: "Opsyon 1: Donasyon sa laro",
    donateOption1Text: "Malugod kong tatanggapin ang mga item o gold sa laro bilang pasasalamat.",
    donateOption2Title: "Opsyon 2: Suporta sa PayPal",
    donateOption2Text: "Narito ang aking PayPal link. Kahit barya ay malaking tulong sa pag-maintain ng site.",
    donatePayPalBtnText: "Aking PayPalMe : https://paypal.me/david686868",
    donateOption3Title: "Opsyon 3: Mga ideya at Contact",
    donateOption3Text: "Kung may mga ideya ka, magpadala ng mail sa laro (pangalan: Artanis). Kung may saysay, aking isasaalang-alang.",
    donateThanks: "Salamat at i-enjoy ang site!",
  },
};

LOCALES.forEach((lc) => {
  if (!UI_TEXT[lc]) UI_TEXT[lc] = {};
  if (lc !== "en") { UI_TEXT[lc] = Object.assign({}, UI_TEXT.en, UI_TEXT[lc]); }
});

(function bootstrapTranslations() {
  window.TRANSLATION_RESOURCES = Object.assign({}, window.TRANSLATION_RESOURCES || {});
  const resources = window.TRANSLATION_RESOURCES;
  // Deep-merge per locale so partial external JSON does not wipe complete base UI_TEXT
  const incomingUi = resources.uiText || {};
  const mergedUi = {};
  LOCALES.forEach((lc) => {
    mergedUi[lc] = Object.assign({}, UI_TEXT.en || {}, UI_TEXT[lc] || {}, incomingUi[lc] || {});
  });
  resources.uiText = mergedUi;
  // Locale aliases to support legacy codes emitted by older app.js
  try {
    resources.uiText.fil = resources.uiText.tl; // Filipino legacy code
    resources.uiText.zh = resources.uiText['zh-CN']; // generic zh -> zh-CN
  } catch (_) {}
  resources.stageLabels = Object.assign({}, StageLabels, resources.stageLabels || {});
  resources.statLabels = Object.assign({}, StatLabels, resources.statLabels || {});
  resources.stepLabel = Object.assign({}, StepLabel, resources.stepLabel || {});
})();

// Ensure a Donate link exists in the sidebar nav (same style, last position)
(function ensureSidebarDonate(){
  function ensure(){
    try {
      const htmlLang = (document.documentElement && document.documentElement.getAttribute('lang')) || 'en';
      const resAll = (window.TRANSLATION_RESOURCES && window.TRANSLATION_RESOURCES.uiText) || {};
      const ui = resAll[htmlLang] || resAll.en || {};
      const nav = document.querySelector('.side-nav .nav-links');
      if (!nav) return;
      let link = nav.querySelector('a[data-action="donate"]');
      if (!link) {
        link = document.createElement('a');
        link.href = 'donate.html';
        link.className = 'nav-link';
        link.dataset.action = 'donate';
        link.textContent = ui['actionDonate'] || 'Donate';
        nav.appendChild(link);
      } else {
        link.textContent = ui['actionDonate'] || 'Donate';
      }
      // Observe nav to re-ensure presence if menu is rebuilt
      if (!nav._donObs) {
        try {
          const obs = new MutationObserver(() => { ensure(); });
          obs.observe(nav, { childList: true });
          nav._donObs = obs;
        } catch(_){ }
      }
    } catch(_){}}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ensure); else ensure();
  document.addEventListener('lang:changed', ensure);
  window.addEventListener('load', ensure);
})();

// Ensure search suggestions icons have fallbacks
(function fixSuggestionIcons(){
  function apply(){
    try {
      document.querySelectorAll('#pet-search-suggestions img').forEach(img => {
        if (img._hasFix) return;
        img._hasFix = true;
        img.addEventListener('error', function(){
          try { this.onerror = null; this.src = 'assets/images/logo.png'; } catch(_){}
        });
      });
    } catch(_){ }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
  try {
    const host = document.getElementById('pet-search-suggestions');
    if (host && !host._obs) {
      const obs = new MutationObserver(()=> apply());
      obs.observe(host, { childList: true, subtree: true });
      host._obs = obs;
    }
  } catch(_){ }
})();

// Language switcher: build options, toggle, persist, and notify
(function languageSwitcher(){
  const LANG_MAP = {
    en: { label: 'English', flag: 'en' },
    fr: { label: 'Français', flag: 'fr' },
    es: { label: 'Español', flag: 'es' },
    de: { label: 'Deutsch', flag: 'de' },
    it: { label: 'Italiano', flag: 'it' },
    pt: { label: 'Português', flag: 'pt' },
    ja: { label: 'Japanese', flag: 'ja' },
    'zh-CN': { label: 'Chinese (CN)', flag: 'zh-CN' },
    'zh-TW': { label: 'Chinese (TW)', flag: 'zh-TW' },
    tl: { label: 'Filipino', flag: 'tl' }
  };

  function getAvailableLangs(){
    // Always expose the 10 target languages in the switcher; UI falls back to English where missing
    const ordered = ['en','fr','es','de','it','pt','ja','zh-CN','zh-TW','tl'];
    return ordered;
  }
  function setLang(code){
    try { window.currentLang = code; localStorage.setItem('canaan:lang', code); } catch(_) { window.currentLang = code; }
    try { document.documentElement.setAttribute('lang', code); } catch(_){ }
    try { document.dispatchEvent(new Event('lang:changed')); } catch(_){ }
    try {
      // Update current button visuals
      const curBtn = document.getElementById('language-current');
      if (curBtn) {
        const cfg = LANG_MAP[code] || { label: code.toUpperCase(), flag: code.toLowerCase() };
        const lbl = curBtn.querySelector('.label'); if (lbl) lbl.textContent = cfg.label || code.toUpperCase();
        const flag = curBtn.querySelector('.flag'); if (flag) {
          const base = 'assets/images/flags/';
          flag.onerror = function(){ this.onerror=null; this.src = base + (code.toLowerCase() + '.svg'); };
          flag.src = base + (cfg.flag || code.toLowerCase()) + '.svg';
        }
      }
      // Update active state in dropdown
      const list = document.getElementById('language-options');
      if (list) {
        list.querySelectorAll('button.language-option').forEach(btn=>{
          if (btn && btn.dataset && btn.dataset.lang) btn.classList.toggle('active', btn.dataset.lang===code);
        });
      }
    } catch(_){ }
  }
  function build(){
    const switcher = document.getElementById('language-switcher');
    const curBtn = document.getElementById('language-current');
    const list = document.getElementById('language-options');
    if (!switcher || !curBtn || !list) return;
    const langs = getAvailableLangs();
    list.innerHTML = '';
    langs.forEach(code => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button'; btn.dataset.lang = code; btn.className = 'language-option';
      const cfg = LANG_MAP[code] || { label: code.toUpperCase(), flag: code.toLowerCase() };
      const img = document.createElement('img');
      img.className = 'flag';
      img.alt = cfg.label || code;
      const base = 'assets/images/flags/';
      img.onerror = function(){ this.onerror=null; this.src = base + (code.toLowerCase() + '.svg'); };
      img.src = base + (cfg.flag || code.toLowerCase()) + '.svg';
      const span = document.createElement('span');
      span.textContent = ' ' + (cfg.label || code.toUpperCase());
      btn.appendChild(img); btn.appendChild(span);
      btn.addEventListener('click', ()=>{ setLang(code); switcher.classList.remove('open'); });
      li.appendChild(btn); list.appendChild(li);
    });
    curBtn.addEventListener('click', (e)=>{ e.stopPropagation(); switcher.classList.toggle('open'); });
    document.addEventListener('click', (e)=>{ if (!switcher.contains(e.target)) switcher.classList.remove('open'); });
    // initialize button label
    try {
      const code = (window.currentLang || localStorage.getItem('canaan:lang') || document.documentElement.lang || 'en');
      const cfg = LANG_MAP[code] || { label: code.toUpperCase(), flag: code.toLowerCase() };
      const labelSpan = curBtn.querySelector('.label'); if (labelSpan) labelSpan.textContent = (cfg.label || code.toUpperCase());
      const flag = curBtn.querySelector('.flag'); if (flag) {
        const base = 'assets/images/flags/';
        flag.onerror = function(){ this.onerror=null; this.src = base + (code.toLowerCase() + '.svg'); };
        flag.src = base + (cfg.flag || code.toLowerCase()) + '.svg';
      }
      // Mark active language in list
      list.querySelectorAll('button.language-option').forEach(btn=>{
        if (btn && btn.dataset && btn.dataset.lang) btn.classList.toggle('active', btn.dataset.lang===code);
      });
    } catch(_){ }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();

// Apply UI translations to elements marked with data-i18n attributes
(function i18nApplier(){
  function apply(){
    try {
      const code = (window.currentLang || document.documentElement.lang || 'en');
      const resAll = (window.TRANSLATION_RESOURCES && window.TRANSLATION_RESOURCES.uiText) || {};
      const ui = resAll[code] || resAll.en || {};
      // text content
      document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (!key) return;
        const val = ui[key];
        if (typeof val === 'string') el.innerHTML = val;
      });
      // placeholders
      document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (!key) return;
        const val = ui[key];
        if (typeof val === 'string') el.setAttribute('placeholder', val);
      });
      // title attributes
      document.querySelectorAll('[data-i18n-title]').forEach(el => {
        const key = el.getAttribute('data-i18n-title');
        if (!key) return;
        const val = ui[key];
        if (typeof val === 'string') el.setAttribute('title', val);
      });
    } catch(_){}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
  document.addEventListener('lang:changed', apply);
})();

// ... (rest of the code remains the same)
/* DISABLED: Action bar removed per user request - only language switcher in top-right
(function observeActionBarGlobally(){
  function init(){
    try {
      const rebuild = () => {
        try {
          const htmlLang = (document.documentElement && document.documentElement.getAttribute("lang")) || "en";
          const resAll = (window.TRANSLATION_RESOURCES && window.TRANSLATION_RESOURCES.uiText) || {};
          const ui = resAll[htmlLang] || resAll.en || {};
          const host = document.querySelector('.top-right');
          if (!host) return false;
          if (!host.querySelector('.action-bar')) {
            const bar = document.createElement('div'); bar.className='action-bar';
            const toggle = document.createElement('button'); toggle.type='button'; toggle.className='action-bar__toggle'; toggle.id='action-bar-toggle'; toggle.textContent='☰';
            const list = document.createElement('div'); list.className='action-bar__list'; list.id='action-bar-list';
            const mk=(href,key,action)=>{ const a=document.createElement('a'); a.href=href; a.className='action-btn'; a.dataset.action=action; a.textContent=ui[key]||key; return a; };
            list.appendChild(mk('index.html','actionHome','home'));
            list.appendChild(mk('stars.html','actionStars','stars'));
            list.appendChild(mk('star-sim.html','actionStarSim','star-sim'));
            list.appendChild(mk('fusion-sim.html','actionFusionSim','fusion-sim'));
            list.appendChild(mk('donate.html','actionDonate','donate'));
            bar.append(toggle,list); host.prepend(bar);
            toggle.addEventListener('click', ()=> bar.classList.toggle('open'));
          }
          return true;
        } catch(_){ return false; }
      };
      rebuild();
      if (document.body && !document.body._abBodyObs) {
        const obs = new MutationObserver(()=>{ rebuild(); });
        obs.observe(document.body, { childList: true, subtree: true });
        document.body._abBodyObs = obs;
      }
      setTimeout(rebuild, 100);
      setTimeout(rebuild, 300);
      setTimeout(rebuild, 600);
    } catch(_){}
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  window.addEventListener('load', init);
})();
*/ // END DISABLED action-bar section 1

(function hardenInputs(){
  function esc(s){ return String(s).replace(/[&<>"'`]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;'}[c])); }
  document.addEventListener('input', function(e){
    const el = e && e.target; if (!el) return;
    if (el.matches('input[type="number"], input[data-type="number"]')) {
      let v = String(el.value||'').replace(/[^0-9+\-.,]/g,'');
      v = v.replace(',', '.');
      let n = parseFloat(v);
      if (!isFinite(n)) { el.value = ''; return; }
      const hasMin = el.hasAttribute('min'); const hasMax = el.hasAttribute('max');
      if (hasMin) { const m = parseFloat(el.getAttribute('min')); if (isFinite(m) && n < m) n = m; }
      if (hasMax) { const m = parseFloat(el.getAttribute('max')); if (isFinite(m) && n > m) n = m; }
      el.value = String(n);
    } else if (el.matches('input[type="text"], textarea')) {
      el.value = esc(el.value).replace(/[\r\n\t]/g,' ');
    }
  }, true);
  try { document.querySelectorAll('input[type="number"]').forEach(i=>i.setAttribute('inputmode','numeric')); } catch(_){}
})();

// Ensure header and <title> reflect the current page name
(function mapHeaderAndTitleByPath() {
  try {
    document.addEventListener("DOMContentLoaded", function () {
      const p = (location.pathname || "").toLowerCase();
      let headerKey = "headerHome";
      let titleKey = "siteTitle";
      if (p.includes("fusion.html")) { headerKey = "headerFusion"; titleKey = "pageTitleFusion"; }
      else if (p.includes("fusion-sim.html")) { headerKey = "headerFusionSim"; titleKey = "pageTitleFusionSim"; }
      else if (p.includes("stars.html")) { headerKey = "headerStars"; titleKey = "pageTitleStars"; }
      else if (p.includes("star-sim.html")) { headerKey = "headerStarSim"; titleKey = "pageTitleStarSim"; }
      else if (p.includes("maps.html")) { headerKey = "headerMaps"; titleKey = "pageTitleMaps"; }
      else if (p.includes("materials.html")) { headerKey = "headerMaterials"; titleKey = "pageTitleMaterials"; }
      else if (p.includes("comment_jouer.html")) { headerKey = "headerHowToPlay"; titleKey = "pageTitleHowToPlay"; }
      else if (p.includes("donate.html")) { headerKey = "headerDonate"; titleKey = "pageTitleDonate"; }
      const headerEl = document.querySelector(".site-title");
      if (headerEl) headerEl.setAttribute("data-i18n", headerKey);
      const titleEl = document.querySelector("title");
      if (titleEl) titleEl.setAttribute("data-i18n", titleKey);

      const htmlLang = (document.documentElement && document.documentElement.getAttribute("lang")) || "en";
      const res = (window.TRANSLATION_RESOURCES && window.TRANSLATION_RESOURCES.uiText) || {};
      const ui = res[htmlLang] || res.en || {};
      if (headerEl && ui[headerKey]) headerEl.textContent = ui[headerKey];
      if (titleEl && ui[titleKey]) titleEl.textContent = ui[titleKey];

      // Ensure latest style.css is loaded (cache-busting)
      try {
        const cssLink = document.querySelector('link[href*="assets/css/style.css"]');
        if (cssLink && !/\?v=20251030/.test(cssLink.getAttribute('href')||'')) {
          cssLink.setAttribute('href', 'assets/css/style.css?v=20251030');
        }
      } catch(_) {}

      // Ensure nav link to Fusion Simulation exists at first load
      try {
        const nav = document.querySelector('.nav-links');
        if (nav && !nav.querySelector('a[href*="fusion-sim.html"]')) {
          const link = document.createElement('a');
          link.href = 'fusion-sim.html';
          link.className = 'nav-link';
          link.setAttribute('data-i18n', 'navFusionSim');
          link.textContent = ui.navFusionSim || (res.en && res.en.navFusionSim) || 'Fusion Simulation';
          const before = nav.querySelector('a[href*="comment_jouer.html"]');
          if (before) nav.insertBefore(link, before); else nav.appendChild(link);
        }
        // Ensure nav link to Stars Data exists
        if (nav && !nav.querySelector('a[href*="stars.html"]')) {
          const link = document.createElement('a');
          link.href = 'stars.html';
          link.className = 'nav-link';
          link.setAttribute('data-i18n', 'navStars');
          link.textContent = ui.navStars || (res.en && res.en.navStars) || 'Equipment Stars';
          const before = nav.querySelector('a[href*="comment_jouer.html"]');
          if (before) nav.insertBefore(link, before); else nav.appendChild(link);
        }
        // Ensure nav link to Stars Simulation exists
        if (nav && !nav.querySelector('a[href*="star-sim.html"]')) {
          const link = document.createElement('a');
          link.href = 'star-sim.html';
          link.className = 'nav-link';
          link.setAttribute('data-i18n', 'navStarSim');
          link.textContent = ui.navStarSim || (res.en && res.en.navStarSim) || 'Star Simulation';
          const before = nav.querySelector('a[href*="comment_jouer.html"]');
          if (before) nav.insertBefore(link, before); else nav.appendChild(link);
        }
        // Mark active link
        const candidates = [
          'fusion.html','fusion-sim.html','maps.html','materials.html','comment_jouer.html','stars.html','star-sim.html'
        ];
        candidates.forEach(href => {
          const el = document.querySelector(`.nav-links a[href*="${href}"]`);
          if (el && p.includes(href)) el.classList.add('is-active');
        });
      } catch(_) {}

      /* DISABLED: Action bar section 2 removed
      // Ensure permanent action bar exists (top-right) and stays present
      try {
        const resAll = (window.TRANSLATION_RESOURCES && window.TRANSLATION_RESOURCES.uiText) || {};
        const uiAll = resAll[htmlLang] || resAll.en || {};
        const topRight = document.querySelector('.top-right');
        const buildBar = () => {
          if (!topRight) return null;
          let bar = topRight.querySelector('.action-bar');
          if (!bar) {
            bar = document.createElement('div');
            bar.className = 'action-bar';
            const toggle = document.createElement('button');
            toggle.type = 'button'; toggle.className = 'action-bar__toggle'; toggle.id = 'action-bar-toggle'; toggle.textContent = '☰';
            const list = document.createElement('div'); list.className = 'action-bar__list'; list.id = 'action-bar-list';
            const mk = (href, key, action) => { const a = document.createElement('a'); a.href = href; a.className = 'action-btn'; a.dataset.action = action; a.textContent = (uiAll[key]||key); return a; };
            list.appendChild(mk('index.html','actionHome','home'));
            list.appendChild(mk('stars.html','actionStars','stars'));
            list.appendChild(mk('star-sim.html','actionStarSim','star-sim'));
            list.appendChild(mk('fusion-sim.html','actionFusionSim','fusion-sim'));
            list.appendChild(mk('donate.html','actionDonate','donate'));
            bar.append(toggle, list);
            topRight.appendChild(bar);
            toggle.addEventListener('click', ()=>{ bar.classList.toggle('open'); });
          }
          // Update labels and active state
          const setTxt = (sel,key)=>{ const el=bar.querySelector(sel); if (el) el.textContent = uiAll[key] || key; };
          setTxt('[data-action="home"]','actionHome');
          setTxt('[data-action="stars"]','actionStars');
          setTxt('[data-action="star-sim"]','actionStarSim');
          setTxt('[data-action="fusion-sim"]','actionFusionSim');
          setTxt('[data-action="donate"]','actionDonate');
          topRight._abObserver = obs;
        }
        // Retry a few times in case other scripts rewrite the header after DOMContentLoaded
        let retries = 0; const maxRetries = 10; // ~2s total
        const iv = setInterval(()=>{
          if (!document.querySelector('.top-right')) return; // header not ready yet
          if (!document.querySelector('.top-right .action-bar')) { bar = buildBar(); }
          if (++retries >= maxRetries || document.querySelector('.top-right .action-bar')) clearInterval(iv);
        }, 200);
      } catch(_){ }
      */ // END DISABLED action-bar section 2

      // Ensure language badge label is ASCII and not '??'
      try {
        const currentBtn = document.getElementById('language-current');
        const code = (window.currentLang || document.documentElement.lang || 'en');
        const lbl = (window.LANGUAGE_CONFIG && (window.LANGUAGE_CONFIG.labels||{})[code]) || (resources.uiText && resources.uiText.en && 'English') || 'English';
        if (currentBtn) {
          const labelSpan = currentBtn.querySelector('.label') || document.createElement('span');
          labelSpan.className = 'label';
          labelSpan.textContent = lbl;
          if (!currentBtn.querySelector('.label')) currentBtn.appendChild(labelSpan);
        }
      } catch(_){}}
    );
  } catch (_) {}
})();

/* DISABLED: Action bar section 3 removed
// Fallback: on window load/pageshow, re-check action bar presence and inject if missing
(function ensureActionBarOnLoad(){
  function ensure(){
    try {
      const htmlLang = (document.documentElement && document.documentElement.getAttribute("lang")) || "en";
      const resAll = (window.TRANSLATION_RESOURCES && window.TRANSLATION_RESOURCES.uiText) || {};
      const ui = resAll[htmlLang] || resAll.en || {};
      const topRight = document.querySelector('.top-right');
      if (!topRight) return;
      if (!topRight.querySelector('.action-bar')) {
        const bar = document.createElement('div'); bar.className='action-bar';
        const toggle = document.createElement('button'); toggle.type='button'; toggle.className='action-bar__toggle'; toggle.id='action-bar-toggle'; toggle.textContent='☰';
        const list = document.createElement('div'); list.className='action-bar__list'; list.id='action-bar-list';
        const mk=(href,key,action)=>{ const a=document.createElement('a'); a.href=href; a.className='action-btn'; a.dataset.action=action; a.textContent=ui[key]||key; return a; };
        list.appendChild(mk('index.html','actionHome','home'));
        list.appendChild(mk('stars.html','actionStars','stars'));
        list.appendChild(mk('star-sim.html','actionStarSim','star-sim'));
        list.appendChild(mk('fusion-sim.html','actionFusionSim','fusion-sim'));
        list.appendChild(mk('donate.html','actionDonate','donate'));
        bar.append(toggle,list); topRight.appendChild(bar);
        toggle.addEventListener('click', ()=> bar.classList.toggle('open'));
      }
    } catch(_){}}
  window.addEventListener('load', ensure);
  window.addEventListener('pageshow', ensure);
})();
*/ // END DISABLED action-bar section 3

// Update on lang:changed
document.addEventListener('lang:changed', function() {
  try {
    const p = (location.pathname || "").toLowerCase();
    let headerKey = "headerHome";
    let titleKey = "siteTitle";
    if (p.includes("fusion.html")) { headerKey = "headerFusion"; titleKey = "pageTitleFusion"; }
    else if (p.includes("fusion-sim.html")) { headerKey = "headerFusionSim"; titleKey = "pageTitleFusionSim"; }
    else if (p.includes("stars.html")) { headerKey = "headerStars"; titleKey = "pageTitleStars"; }
    else if (p.includes("star-sim.html")) { headerKey = "headerStarSim"; titleKey = "pageTitleStarSim"; }
    else if (p.includes("maps.html")) { headerKey = "headerMaps"; titleKey = "pageTitleMaps"; }
    else if (p.includes("materials.html")) { headerKey = "headerMaterials"; titleKey = "pageTitleMaterials"; }
    else if (p.includes("comment_jouer.html")) { headerKey = "headerHowToPlay"; titleKey = "pageTitleHowToPlay"; }

    const htmlLang = (document.documentElement && document.documentElement.getAttribute("lang")) || "en";
    const res = (window.TRANSLATION_RESOURCES && window.TRANSLATION_RESOURCES.uiText) || {};
    const ui = res[htmlLang] || res.en || {};
    const headerEl = document.querySelector('.site-title'); if (headerEl && ui[headerKey]) headerEl.textContent = ui[headerKey];
    const titleEl = document.querySelector('title'); if (titleEl && ui[titleKey]) titleEl.textContent = ui[titleKey];

    // Refresh action bar labels
    const bar = document.querySelector('.action-bar');
    if (bar) {
      const setTxt = (sel,key)=>{ const el=bar.querySelector(sel); if (el) el.textContent = ui[key] || key; };
      setTxt('[data-action="home"]','actionHome');
      setTxt('[data-action="stars"]','actionStars');
      setTxt('[data-action="star-sim"]','actionStarSim');
      setTxt('[data-action="fusion-sim"]','actionFusionSim');
      setTxt('[data-action="donate"]','actionDonate');
      bar.querySelectorAll('.action-btn').forEach(btn=>btn.classList.remove('is-active'));
      if (p.includes('stars.html')) bar.querySelector('[data-action="stars"]').classList.add('is-active');
      else if (p.includes('star-sim.html')) bar.querySelector('[data-action="star-sim"]').classList.add('is-active');
      else if (p.includes('fusion-sim.html')) bar.querySelector('[data-action="fusion-sim"]').classList.add('is-active');
      else if (p.includes('donate.html')) bar.querySelector('[data-action="donate"]').classList.add('is-active');
      else bar.querySelector('[data-action="home"]').classList.add('is-active');
    }
  } catch(_) {}
});
