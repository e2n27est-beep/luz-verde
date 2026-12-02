/* Motor mínimo: dibuja las plantillas del diseño ({{ }}, sc-for, sc-if) y actualiza solo las zonas que cambian. */
(function () {
  "use strict";
  var handlers = [], regions = {}, comp = null, regionMap = {};
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"]/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]; }); }
  function get(path, sc) {
    path = String(path).replace(/^\s*\{\{\s*|\s*\}\}\s*$/g, "").trim();
    if (path === "true") return true; if (path === "false") return false;
    return path.split(".").reduce(function (o, k) { return o == null ? undefined : o[k]; }, sc);
  }
  function attrs(s) { var a = {}, re = /([\w-]+)="([^"]*)"/g, m; while ((m = re.exec(s))) a[m[1]] = m[2]; return a; }
  function interp(s, sc) {
    s = s.replace(/\son([A-Z]\w*)="\{\{\s*([\w.$]+)\s*\}\}"/g, function (m, ev, p) {
      handlers.push(get(p, sc)); return " data-ev-" + ev.toLowerCase() + '="' + (handlers.length - 1) + '"';
    });
    return s.replace(/\{\{\s*([\w.$]+)\s*\}\}/g, function (m, p) { return esc(get(p, sc)); });
  }
  function render(s, sc) {
    var out = "", i = 0, re = /<sc-(for|if|region)\b([^>]*)>/g;
    for (;;) {
      re.lastIndex = i; var m = re.exec(s);
      if (!m) { out += interp(s.slice(i), sc); break; }
      out += interp(s.slice(i, m.index), sc);
      var tag = "sc-" + m[1], depth = 1, tr = new RegExp("<" + tag + "\\b[^>]*>|</" + tag + ">", "g"), mm;
      tr.lastIndex = re.lastIndex;
      while ((mm = tr.exec(s))) { if (mm[0].charAt(1) === "/") { if (--depth === 0) break; } else depth++; }
      var inner = s.slice(re.lastIndex, mm.index), a = attrs(m[2]); i = tr.lastIndex;
      if (m[1] === "for") {
        (get(a.list, sc) || []).forEach(function (it, idx) { var c = Object.create(sc); c[a.as] = it; c.$index = idx; out += render(inner, c); });
      } else if (m[1] === "if") { if (get(a.value, sc)) out += render(inner, sc); }
      else { regions[a.name] = inner; out += '<span data-region="' + a.name + '" style="display:contents">' + render(inner, sc) + "</span>"; }
    }
    return out;
  }
  function update(names) {
    var vals = comp.renderVals();
    (names || Object.keys(regions)).forEach(function (n) {
      var el = document.querySelector('[data-region="' + n + '"]'); if (el) el.innerHTML = render(regions[n], vals);
    });
  }
  window.DCLogic = function (props) { this.props = props || {}; this.state = {}; };
  window.DCLogic.prototype.setState = function (patch) {
    Object.assign(this.state, patch);
    var names = []; Object.keys(patch).forEach(function (k) { (regionMap[k] || []).forEach(function (n) { if (names.indexOf(n) < 0) names.push(n); }); });
    update(names.length ? names : null);
  };
  ["click", "submit"].forEach(function (type) {
    document.addEventListener(type, function (e) {
      var el = e.target.closest("[data-ev-" + type + "]"); if (!el) return;
      var f = handlers[+el.getAttribute("data-ev-" + type)]; if (typeof f === "function") f(e);
    });
  });
  window.mountDC = function (Component, map) {
    regionMap = map || {};
    comp = new Component({});
    var root = document.getElementById("app");
    root.innerHTML = render(document.getElementById("tpl").textContent, comp.renderVals());
    if (comp.componentDidMount) comp.componentDidMount();
  };
})();
