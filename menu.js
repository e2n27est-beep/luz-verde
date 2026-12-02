/* Menú lateral para celulares. Archivo independiente: no toca nada del resto del sitio. */
(function () {
  "use strict";
  var css =
    ".mnav-btn{display:none;flex:none;width:48px;height:48px;padding:0;border:0;border-radius:14px;background:#0F1110;color:#F3F2EE;cursor:pointer;place-items:center}" +
    ".mnav-btn svg{display:block}" +
    /* Fijo arriba a la izquierda, en el mismo lugar que ocupaba en el encabezado, para que no se vaya con el scroll.
       El margen del logo reemplaza el espacio que el botón deja libre al salir del flujo. */
    "@media (max-width:760px){.mnav-btn{display:grid;position:fixed;z-index:800;top:calc(22px + env(safe-area-inset-top,0px));left:calc(24px + env(safe-area-inset-left,0px));box-shadow:0 0 0 1.5px rgba(243,242,238,.3),0 10px 24px -12px rgba(15,17,16,.55)}.mnav-btn + a{margin-left:72px}}" +
    "#mnav{position:fixed;inset:0;z-index:900;visibility:hidden;transition:visibility 0s linear .5s}" +
    "#mnav.open{visibility:visible;transition:none}" +
    "#mnav .mnav-bg{position:absolute;inset:0;background:rgba(15,17,16,.45);opacity:0;transition:opacity .4s ease}" +
    "#mnav.open .mnav-bg{opacity:1}" +
    "#mnav .mnav-panel{position:absolute;top:0;left:0;bottom:0;width:min(84vw,360px);background:#0F1110;color:#F3F2EE;border-radius:0 32px 32px 0;padding:calc(22px + env(safe-area-inset-top,0px)) 20px calc(28px + env(safe-area-inset-bottom,0px));box-sizing:border-box;display:flex;flex-direction:column;gap:32px;overflow-y:auto;transform:translateX(-102%);transition:transform .5s cubic-bezier(.16,1,.3,1)}" +
    "#mnav.open .mnav-panel{transform:none}" +
    "#mnav .mnav-top{display:flex;justify-content:space-between;align-items:center;gap:12px}" +
    "#mnav .mnav-name{font:700 22px/1 'Inter Tight',sans-serif;letter-spacing:-.03em}" +
    "#mnav .mnav-name span{display:block;font:500 12px Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#A3A9A5;margin-top:4px}" +
    "#mnav .mnav-x{width:48px;height:48px;border-radius:50%;border:1.5px solid #3A3F3B;background:transparent;color:#F3F2EE;cursor:pointer;display:grid;place-items:center;padding:0}" +
    "#mnav nav{display:flex;flex-direction:column;gap:6px}" +
    "#mnav nav a{display:flex;align-items:center;min-height:56px;padding:0 20px;border-radius:999px;color:#F3F2EE;text-decoration:none;font:700 30px 'Inter Tight',sans-serif;letter-spacing:-.035em}" +
    "#mnav nav a[aria-current=page]{background:#C9F25D;color:#0F1110}" +
    "#mnav .mnav-foot{margin-top:auto;font:400 14px Inter,sans-serif;color:#A3A9A5}" +
    "@media (min-width:761px){#mnav{display:none}}" +
    "@media (prefers-reduced-motion: reduce){#mnav .mnav-panel,#mnav .mnav-bg{transition:none}}";
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  var links = [["index.html", "Inicio"], ["nosotros.html", "Nosotros"], ["planes.html", "Planes"], ["promos.html", "Promociones"], ["contacto.html", "Contacto"]];
  var here = location.pathname.split("/").pop() || "index.html";
  var nav = links.map(function (l) {
    /* "Inicio" desde el menú entra directo: la intro del semáforo tapaba la pantalla (y el botón) unos 5 segundos. */
    var href = l[0] === "index.html" ? "index.html?nointro" : l[0];
    return '<a href="' + href + '"' + (l[0] === here ? ' aria-current="page"' : "") + ">" + l[1] + "</a>";
  }).join("");

  var box = document.createElement("div");
  box.id = "mnav";
  box.innerHTML =
    '<div class="mnav-bg" data-mnav-close></div>' +
    '<div class="mnav-panel" role="dialog" aria-modal="true" aria-label="Menú">' +
    '<div class="mnav-top"><span class="mnav-name">Luz Verde<span>Escuela de manejo</span></span>' +
    '<button type="button" class="mnav-x" data-mnav-close aria-label="Cerrar menú"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
    '<nav aria-label="Menú del celular">' + nav + "</nav>" +
    '<p class="mnav-foot">Auto y moto · Clases de 60 minutos</p>' +
    "</div>";
  document.body.appendChild(box);

  function btn() { return document.querySelector(".mnav-btn"); }
  function open() {
    box.classList.add("open");
    document.documentElement.style.overflow = "hidden";
    var b = btn(); if (b) b.setAttribute("aria-expanded", "true");
    var x = box.querySelector(".mnav-x"); if (x) x.focus();
  }
  function close() {
    if (!box.classList.contains("open")) return;
    box.classList.remove("open");
    document.documentElement.style.overflow = "";
    var b = btn(); if (b) { b.setAttribute("aria-expanded", "false"); b.focus(); }
  }

  document.addEventListener("click", function (e) {
    if (e.target.closest(".mnav-btn")) { open(); return; }
    if (e.target.closest("[data-mnav-close]") || e.target.closest("#mnav nav a")) close();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  /* Si vuelve con el botón "atrás" del celular, el menú aparece cerrado. */
  window.addEventListener("pageshow", function () { box.classList.remove("open"); document.documentElement.style.overflow = ""; });
})();
