/* Bloomed by Niky · lee el catálogo del panel (Supabase) y luego carga la página.
   Si el panel aún no tiene datos o no responde, usa data.js (o la última copia guardada). */
(function () {
  "use strict";
  var SB = "https://cbvzwwhdfxwlujmninov.supabase.co", KEY = "sb_publishable_o-pcQCGPXSuvRdxovVmSIA_F9qyR1-9";
  var me = document.currentScript, next = (me.getAttribute("data-next") || "").split(",").filter(Boolean);
  window.BL_RPC = function (fn, args, ms, keep) {
    var ctl = window.AbortController ? new AbortController() : null, tm = ctl && setTimeout(function () { ctl.abort(); }, ms || 8000);
    return fetch(SB + "/rest/v1/rpc/" + fn, { method: "POST", keepalive: !!keep, signal: ctl && ctl.signal,
      headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify(args || {}) })
      .then(function (r) { if (tm) clearTimeout(tm); return r.ok ? r.json() : null; });
  };
  function lleno(o) { o = o || {}; var es = o.es || o.en || o.pt || ""; return { es: o.es || es, en: o.en || es, pt: o.pt || o.es || es }; }
  function aplicar(d) {
    if (!d || !d.productos || !d.lineas) return;
    var C = window.CONFIG, L = {}, k;
    if (d.config) for (k in d.config) if (d.config[k] !== "" && d.config[k] != null) C[k] = d.config[k];
    d.lineas.forEach(function (l) { L[l.id] = { name: lleno(l.name), phrase: l.phrase || "", desc: lleno(l.desc), type: l.type || "otro" }; });
    var P = d.productos.filter(function (p) { return L[p.line]; }).map(function (p) {
      var q = {}; for (k in p) q[k] = p[k];
      q.type = L[p.line].type; q.color = lleno(p.color); q.price = Number(p.price) || 0;
      if (q.compare) q.compare = Number(q.compare) || 0;
      return q;
    });
    P.sort(function (a, b) { return (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0) || (a.orden || 0) - (b.orden || 0); });
    if (P.length) { window.LINES = L; window.PRODUCTS = P; }
  }
  var done = false;
  function seguir(d) {
    if (done) return; done = true; aplicar(d);
    (function load(i) { if (i >= next.length) return; var s = document.createElement("script"); s.src = next[i]; s.onload = function () { load(i + 1); }; document.body.appendChild(s); })(0);
  }
  // ?local=1 usa solo data.js (para revisar cambios antes de subirlos al panel)
  if (/[?&]local=1/.test(location.search)) { seguir(null); return; }
  var cache = null; try { cache = JSON.parse(localStorage.getItem("bn-cat") || "null"); } catch (e) {}
  window.BL_RPC("bl_catalogo", {}, 3500).then(function (d) {
    if (d && d.productos) { try { localStorage.setItem("bn-cat", JSON.stringify(d)); } catch (e) {} seguir(d); }
    else { localStorage.removeItem("bn-cat"); seguir(null); }
  }).catch(function () { seguir(cache); });
})();
