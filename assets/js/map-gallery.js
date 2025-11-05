(function(){
  const DATA_URL = "assets/data/instance-maps.json";
  function ready(fn){ if(document.readyState === "loading"){ document.addEventListener("DOMContentLoaded", fn); } else { fn(); } }
  function normalizeTitle(s){
    try { return String(s||"").replace(/\.webp$/i, "").replace(/\.way$/i, ""); } catch(_) { return s||""; }
  }
  function deriveTitle(p){
    try{ const f = (p || "").split("/").pop() || ""; return normalizeTitle(f); } catch(_) { return p || ""; }
  }
  function buildCard(map, onOpen){
    const fig = document.createElement("figure");
    fig.className = "map-card";
    const img = document.createElement("img");
    img.src = map.image;
    img.alt = map.title;
    const cap = document.createElement("figcaption");
    cap.textContent = (typeof map.title === "string" && map.title.toUpperCase) ? map.title.toUpperCase() : map.title;
    fig.appendChild(img);
    fig.appendChild(cap);
    if (typeof onOpen === "function") {
      fig.addEventListener("click", function(){ onOpen(map, img); });
    }
    return fig;
  }
  function initModal(){
    const modal = document.getElementById("mapModal");
    if (!modal) return null;
    const modalImg = document.getElementById("mapModalImg");
    const modalCaption = document.getElementById("mapModalCaption");
    let downloadLink = modal.querySelector('.download-link');
    if (!downloadLink) {
      downloadLink = document.createElement('a');
      downloadLink.className = 'download-link';
      downloadLink.target = '_blank';
      downloadLink.rel = 'noopener';
      // append after caption
      if (modalCaption && modalCaption.parentNode) {
        modalCaption.parentNode.insertBefore(downloadLink, modalCaption.nextSibling);
      } else {
        modal.appendChild(downloadLink);
      }
    }
    const closeBtn = modal.querySelector(".map-modal-close");
    function open(map){
      modal.style.display = "block";
      if (modalImg) { modalImg.src = map.image; modalImg.alt = map.title; }
      if (modalCaption) { modalCaption.textContent = map.title; }
      if (downloadLink) {
        downloadLink.href = map.image;
        downloadLink.setAttribute('download', (map.title || 'map') + '.webp');
        downloadLink.textContent = 'Download';
      }
    }
    function close(){
      modal.style.display = "none";
      if (modalImg) { modalImg.removeAttribute("src"); }
    }
    if (closeBtn) closeBtn.addEventListener("click", close);
    modal.addEventListener("click", function(e){ if (e.target === modal) close(); });
    return { open: open, close: close };
  }
  ready(async function(){
    const container = document.getElementById("map-gallery") || document.querySelector(".map-gallery");
    if (!container) return;
    const modal = initModal();
    try {
      const res = await fetch(DATA_URL, { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const json = await res.json();
      const items = Array.isArray(json) ? json : (Array.isArray(json.maps) ? json.maps : []);
      container.innerHTML = "";
      items.forEach(function(item){
        const image = item.image || item.url || item.path || "";
        if (!image) return;
        const titleRaw = item.title || item.name || deriveTitle(image);
        const title = normalizeTitle(titleRaw);
        const fig = buildCard({ image: image, title: title }, modal && modal.open);
        container.appendChild(fig);
      });
      if (container.children.length === 0) {
        container.innerHTML = '<p style="opacity:.8">Aucune carte trouvée.</p>';
      }
    } catch (e) {
      container.innerHTML = '<p style="opacity:.8">Impossible de charger les cartes.</p>';
    }
  });
})();
