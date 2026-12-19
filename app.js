/* Bloomed by Niky · portada */
(function () {
  "use strict";
  var BN = window.BN, P = window.PRODUCTS, L = window.LINES, C = window.CONFIG, $ = BN.$, $$ = BN.$$, t = BN.t;

  /* ---------- apertura del logo ---------- */
  var intro = $("#intro");
  if (intro) {
    if (BN.params.get("intro") === "0") intro.remove();
    else {
      document.body.classList.add("locked");
      var dust = $("#introDust");
      for (var i = 0; i < 34; i++) {
        var s = document.createElement("i");
        s.style.left = (Math.random() * 100).toFixed(1) + "%";
        s.style.animationDelay = (Math.random() * 1.6).toFixed(2) + "s";
        s.style.animationDuration = (2.4 + Math.random() * 2.2).toFixed(2) + "s";
        var z = (0.5 + Math.random() * 1.3).toFixed(2); s.style.width = s.style.height = z * 3 + "px";
        dust.appendChild(s);
      }
      var done = false;
      var end = function () {
        if (done) return; done = true; intro.classList.add("open");
        setTimeout(function () { intro.remove(); document.body.classList.remove("locked"); document.body.classList.add("ready"); }, 1100);
      };
      requestAnimationFrame(function () { intro.classList.add("play"); });
      setTimeout(end, 3800);
      intro.addEventListener("click", end);
    }
  }

  /* ---------- redes del pie ---------- */
  $("#footSocial").innerHTML =
    '<a href="' + BN.IG + '" target="_blank" rel="noopener" aria-label="Instagram">' + BN.ICON.ig + "</a>" +
    '<a href="' + BN.TT + '" target="_blank" rel="noopener" aria-label="TikTok">' + BN.ICON.tt + "</a>" +
    '<a href="' + BN.WA + "?text=" + encodeURIComponent(t("msg.waHello")) + '" target="_blank" rel="noopener" aria-label="WhatsApp">' + BN.ICON.wa + "</a>";
  $("#igCard").href = BN.IG; $("#ttCard").href = BN.TT;

  /* ---------- perchero: prendas colgadas quietas, gancho fijo en el tubo (pedido de Niky 16-dic) ---------- */
  var idx = 0, track = $("#rackTrack");
  P.forEach(function (p, i) {
    var h = document.createElement("div"); h.className = "hanger"; h.dataset.i = i;
    h.innerHTML = '<span class="hanger-shadow" style="background-image:url(' + p.img + ')"></span><img class="h-front" src="' + p.img + '" alt="' + BN.pname(p) + " " + BN.cname(p) + '" draggable="false">';
    track.appendChild(h);
    var d = document.createElement("button"); d.setAttribute("aria-label", String(i + 1)); d.addEventListener("click", function () { stopAuto(); go(i); });
    $("#rackDots").appendChild(d);
  });
  function layout() {
    var w = window.innerWidth, gap = w < 700 ? w * 0.5 : Math.min(w * 0.24, 340), n = P.length;
    $$(".hanger").forEach(function (h, i) {
      var off = ((i - idx + n + Math.floor(n / 2)) % n) - Math.floor(n / 2), a = Math.abs(off);
      h.style.transform = "translateX(" + off * gap + "px) scale(" + (off === 0 ? 1 : w < 700 ? 0.74 : 0.8) + ")";
      h.style.opacity = a > 1 ? 0 : off === 0 ? 1 : 0.62;
      h.style.zIndex = 10 - a; h.classList.toggle("center", off === 0);
    });
    $$("#rackDots button").forEach(function (d, i) { d.classList.toggle("on", i === idx); });
  }
  function info() {
    var p = P[idx], c = $("#rackColor"), pr = $("#rackPrice");
    c.textContent = BN.cname(p); pr.textContent = BN.money(p.price);
  }
  /* la prenda del centro es tela en 3D (cloth.js); las de los lados son fotos quietas */
  var cloth = window.BNCloth ? window.BNCloth(track) : null, clothT;
  function showCloth(delay) {
    if (!cloth) return; cloth.hide(); clearTimeout(clothT);
    clothT = setTimeout(function () { cloth.show(P[idx].img); }, delay);
  }
  function go(i) { idx = (i + P.length) % P.length; layout(); info(); showCloth(900); }
  $("#rackPrev").addEventListener("click", function () { stopAuto(); go(idx - 1); });
  $("#rackNext").addEventListener("click", function () { stopAuto(); go(idx + 1); });
  $("#rackView").addEventListener("click", function () { stopAuto(); openProduct(P[idx].id); });
  /* la del centro se gira arrastrándola (vuelve sola como tela colgada); deslizar fuera del centro cambia de prenda;
     tocar la del centro abre su ficha; tocar una de los lados la trae al centro */
  var down = null;
  $("#rack").addEventListener("pointerdown", function (e) {
    if (e.button > 0 || e.target.closest(".rack-arrow")) return;
    var h = e.target.closest(".hanger");
    down = { x: e.clientX, y: e.clientY, lx: e.clientX, h: h, center: !!(h && h.classList.contains("center")), turning: false };
    if (down.center && cloth) { try { $("#rack").setPointerCapture(e.pointerId); } catch (x) {} }
  });
  $("#rack").addEventListener("pointermove", function (e) {
    if (!down || !down.center || !cloth) return;
    var dx = e.clientX - down.x;
    if (!down.turning && Math.abs(dx) > 8) { down.turning = true; stopAuto(); }
    if (down.turning) { cloth.drag(dx, e.clientX - down.lx); down.lx = e.clientX; }
  });
  function soltar(e) {
    if (!down) return; var d = down; down = null;
    if (cloth) cloth.release();
    var dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (d.turning) return;
    if (!d.center && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { stopAuto(); go(idx + (dx < 0 ? 1 : -1)); return; }
    if (e.type !== "pointerup" || Math.abs(dx) > 8 || Math.abs(dy) > 8 || !d.h) return;
    stopAuto(); if (d.center) openProduct(P[+d.h.dataset.i].id); else go(+d.h.dataset.i);
  }
  $("#rack").addEventListener("pointerup", soltar);
  $("#rack").addEventListener("pointercancel", soltar);
  window.addEventListener("resize", layout);
  var auto = setInterval(function () { if (!document.hidden && !$("#product").classList.contains("open")) go(idx + 1); }, 6000);
  function stopAuto() { clearInterval(auto); }
  layout(); showCloth(300);

  /* ---------- helpers de inventario (panel) ---------- */
  function tallas(p) { return p.tallas && p.tallas.length ? p.tallas : C.sizes.map(function (z) { return { talla: z, stock: null }; }); }
  function sinStock(x) { return x.stock !== null && x.stock !== undefined && x.stock !== "" && Number(x.stock) <= 0; }
  function agotado(p) { return !!(p.tallas && p.tallas.length) && p.tallas.every(sinStock); }
  function badgeTxt(p) { return agotado(p) ? t("badge.soldout") : p.badge ? t("badge." + p.badge) : ""; }
  function precioHTML(p, cls) { return (p.compare && p.compare > p.price ? '<s class="' + cls + '-old">' + BN.money(p.compare) + "</s> " : "") + BN.money(p.price); }
  BN.agotado = agotado;

  /* ---------- colección ---------- */
  var filter = "all";
  function renderGrid() {
    var g = $("#grid"); g.innerHTML = "";
    P.forEach(function (p, i) {
      var c = document.createElement("article");
      c.className = "pcard rv" + (i === 0 ? " feature" : "") + (filter !== "all" && p.type !== filter ? " hide" : "");
      c.style.transitionDelay = (i % 3) * 90 + "ms";
      c.innerHTML =
        '<div class="pc-media">' +
          (badgeTxt(p) ? '<span class="pc-badge' + (agotado(p) ? " out" : "") + '">' + badgeTxt(p) + "</span>" : "") +
          '<img class="pc-garment" src="' + BN.foto(p) + '" alt="' + BN.pname(p) + " " + BN.cname(p) + '" loading="lazy">' +
          '<span class="pc-quick">' + t("hero.view") + "</span>" +
        "</div>" +
        '<div class="pc-body"><div><h3>' + BN.pname(p) + "</h3><p>" + BN.cname(p) + "</p></div>" +
          '<span class="pc-price">' + precioHTML(p, "pc") + "</span></div>";
      c.addEventListener("click", function () { openProduct(p.id); });
      g.appendChild(c);
    });
    BN.reveal(g);
  }
  $$("#filters .tab").forEach(function (b) {
    if (b.dataset.filter !== "all" && !P.some(function (p) { return p.type === b.dataset.filter; })) b.hidden = true;
    b.addEventListener("click", function () { filter = b.dataset.filter; $$("#filters .tab").forEach(function (x) { x.classList.toggle("on", x === b); }); renderGrid(); });
  });

  /* ---------- lookbook: "Shop the Look" (fila de modelos con profundidad, 18-dic) ---------- */
  var LK = { items: [], pos: 0, target: 0, raf: 0, drag: null, auto: 0 };
  function renderLook() {
    var tr = $("#lookTrack"), bar = $("#lookBar"); tr.innerHTML = ""; bar.innerHTML = "";
    var list = window.LOOKBOOK && window.LOOKBOOK.length ? window.LOOKBOOK.slice() : [];
    LK.items = [];
    list.forEach(function (it) {
      var p = BN.product(it.prod); if (!p) return;
      var i = LK.items.length;
      var f = document.createElement("figure"); f.className = "stl-item";
      f.innerHTML = '<span class="stl-shadow"></span><img src="' + it.img + '" alt="' + BN.pname(p) + " · " + BN.cname(p) + '" draggable="false"' + (i > 3 ? ' loading="lazy"' : "") + ">" +
        '<button class="stl-tag" tabindex="-1"><i></i>' + t("look.tag") + " · " + BN.cname(p) + "</button>";
      f.addEventListener("click", function () {
        if (LK.moved) return;
        if (Math.round(LK.target) === i) openProduct(p.id, "garment"); else lookGo(i);
      });
      tr.appendChild(f);
      var s = document.createElement("button"); s.className = "stl-seg";
      s.innerHTML = "<span>" + (i < 9 ? "0" : "") + (i + 1) + "</span><i></i>";
      s.setAttribute("aria-label", BN.cname(p) + " " + (i + 1));
      s.addEventListener("click", function () { lookGo(i); });
      bar.appendChild(s);
      LK.items.push({ el: f, seg: s, p: p });
    });
    $("#lookbook").hidden = !LK.items.length;
    LK.target = Math.min(Math.round(LK.target), LK.items.length - 1); LK.pos = LK.target;
    lookPaint();
  }
  function lookGo(i) {
    var n = LK.items.length; if (!n) return;
    LK.target = Math.max(0, Math.min(n - 1, i)); lookLoop();
  }
  function lookLoop() {
    if (LK.raf) return;
    (function step() {
      if (!LK.drag) LK.pos += (LK.target - LK.pos) * .14;
      if (!LK.drag && Math.abs(LK.target - LK.pos) < .001) LK.pos = LK.target;
      lookPaint();
      LK.raf = (LK.drag || LK.pos !== LK.target) ? requestAnimationFrame(step) : 0;
    })();
  }
  function lookGap() { var w = $("#lookStage").clientWidth; return w < 700 ? w * .4 : Math.min(w * .235, 330); }
  function lookPaint() {
    var w = $("#lookStage").clientWidth, mob = w < 700, gap = lookGap();
    LK.items.forEach(function (it, i) {
      var d = i - LK.pos, a = Math.abs(d);
      var sc = Math.max(.42, 1 - a * (mob ? .24 : .17));
      var x = Math.sign(d) * (a <= 1 ? a * gap : gap + (a - 1) * gap * .7);
      var st = it.el.style;
      st.transform = "translateX(calc(-50% + " + x.toFixed(1) + "px)) scale(" + sc.toFixed(3) + ")";
      st.opacity = a > 3.6 ? 0 : Math.max(0, 1 - Math.max(0, a - .6) * .3).toFixed(3);
      st.filter = a < .05 ? "none" : "blur(" + Math.min(6, a * 2.2).toFixed(1) + "px) saturate(" + Math.max(.55, 1 - a * .15).toFixed(2) + ")";
      st.zIndex = 100 - Math.round(a * 10);
      st.visibility = a > 3.8 ? "hidden" : "visible";
      it.el.classList.toggle("on", a < .5);
      it.seg.classList.toggle("on", Math.round(LK.pos) === i);
      it.seg.classList.toggle("past", i < Math.round(LK.pos));
    });
  }
  (function lookInput() {
    var st = $("#lookStage");
    $("#lookPrev").addEventListener("click", function (e) { e.stopPropagation(); lookGo(Math.round(LK.target) - 1); });
    $("#lookNext").addEventListener("click", function (e) { e.stopPropagation(); lookGo(Math.round(LK.target) + 1); });
    st.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { lookGo(Math.round(LK.target) + 1); e.preventDefault(); }
      if (e.key === "ArrowLeft") { lookGo(Math.round(LK.target) - 1); e.preventDefault(); }
      if (e.key === "Enter" && LK.items[Math.round(LK.target)]) openProduct(LK.items[Math.round(LK.target)].p.id, "garment");
    });
    st.addEventListener("pointerdown", function (e) {
      if (e.button || e.target.closest(".stl-arrow")) return;
      LK.drag = { x: e.clientX, y: e.clientY, p: LK.pos, axis: 0 }; LK.moved = false;
    });
    window.addEventListener("pointermove", function (e) {
      var d = LK.drag; if (!d) return;
      var dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.axis && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) d.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (d.axis === "y") { LK.drag = null; return; }
      if (d.axis !== "x") return;
      LK.moved = true;
      var gap = lookGap();
      var n = LK.items.length;
      LK.pos = Math.max(-.35, Math.min(n - .65, d.p - dx / gap));
      LK.target = LK.pos; lookLoop();
    });
    function end() {
      if (!LK.drag) return; LK.drag = null;
      lookGo(Math.round(LK.pos));
      setTimeout(function () { LK.moved = false; }, 0);
    }
    window.addEventListener("pointerup", end); window.addEventListener("pointercancel", end);
    /* rueda/trackpad horizontal en computador */
    var wh = 0, wt = 0;
    st.addEventListener("wheel", function (e) {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); wh += e.deltaX; clearTimeout(wt);
      if (Math.abs(wh) > 60) { lookGo(Math.round(LK.target) + (wh > 0 ? 1 : -1)); wh = 0; }
      wt = setTimeout(function () { wh = 0; }, 160);
    }, { passive: false });
    window.addEventListener("resize", lookPaint);
  })();

  /* ---------- temporada ---------- */
  function renderSeason() {
    var s = BN.season, k = "season." + s.id + ".";
    $("#temporada").dataset.season = s.id;
    $("#seasonImg").src = s.img;
    $("#seasonEyebrow").textContent = t(k + "eyebrow"); BN.rich($("#seasonTitle"), t(k + "title"));
    $("#seasonText").textContent = t(k + "text"); $("#seasonCta").textContent = t(k + "cta");
  }

  /* ---------- ficha de producto ---------- */
  var cur = null, view = "garment", size = null;
  var GUIDE = { hoodie: [21, 22.5, 24, 25.5, 27, 28.5], tee: [19.5, 21, 22.5, 24, 25.5, 27] };
  function openProduct(id, startView, keepSize) {
    var p = BN.product(id); if (!p) return;
    if (!keepSize) size = null;
    cur = p; view = startView || (keepSize ? view : "garment");
    var views = [["garment", BN.foto(p), t("pp.garment")]];
    if (p.frente) views.push(["frente", p.frente, t("pp.front")]);
    if (p.ella) views.push(["ella", p.ella, t("pp.her")]);
    if (p.el) views.push(["el", p.el, t("pp.him")]);
    if (!views.some(function (v) { return v[0] === view; })) view = "garment";
    $("#ppStage").innerHTML = views.map(function (v) {
      return '<img class="' + (v[0] === "garment" || v[0] === "frente" ? "garment" : "") + (v[0] === view ? " on" : "") + '" data-v="' + v[0] + '" src="' + v[1] + '" alt="' + BN.pname(p) + " · " + v[2] + '">';
    }).join("");
    function setView(v) {
      view = v;
      $$("#ppStage img").forEach(function (im) { im.classList.toggle("on", im.dataset.v === view); });
      $$("#viewToggle button, #ppModel button").forEach(function (x) { x.classList.toggle("on", x.dataset.v === view); });
    }
    var vt = $("#viewToggle"); vt.innerHTML = ""; vt.hidden = views.length < 2;
    views.forEach(function (v) {
      var b = document.createElement("button"); b.textContent = v[2]; b.dataset.v = v[0]; b.classList.toggle("on", v[0] === view);
      b.addEventListener("click", function () { setView(v[0]); });
      vt.appendChild(b);
    });
    var ICON = {
      ella: '<svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="4"/><path d="M5 21c0-4 3.1-7 7-7s7 3 7 7"/><path d="M8 7.5c0 3-1.2 4.5-2.5 5.2M16 7.5c0 3 1.2 4.5 2.5 5.2"/></svg>',
      el: '<svg viewBox="0 0 24 24"><circle cx="12" cy="7.5" r="4"/><path d="M5 21c0-4 3.1-7 7-7s7 3 7 7"/></svg>'
    };
    var mp = $("#ppModel"); mp.innerHTML = "";
    [["ella", t("pp.her")], ["el", t("pp.him")]].forEach(function (v) {
      var has = !!p[v[0]], b = document.createElement("button");
      b.dataset.v = v[0]; b.disabled = !has; b.classList.toggle("on", v[0] === view);
      b.innerHTML = ICON[v[0]] + "<span>" + v[1] + "</span>" + (has ? "" : "<small>" + t("pp.soon") + "</small>");
      b.addEventListener("click", function () {
        setView(view === v[0] ? "garment" : v[0]);
        var panel = document.querySelector(".product-panel");
        if (panel && panel.scrollTop > 0 && window.innerWidth < 920) panel.scrollTo({ top: 0, behavior: "smooth" });
      });
      mp.appendChild(b);
    });
    $("#ppBadge").textContent = badgeTxt(p);
    $("#ppName").textContent = BN.pname(p);
    $("#ppPhrase").textContent = "“" + L[p.line].phrase + "”";
    $("#ppPrice").innerHTML = precioHTML(p, "pp") + " " + C.currency;
    $("#ppColorName").textContent = BN.cname(p);
    $("#ppDesc").textContent = L[p.line].desc[BN.lang] || L[p.line].desc.en;
    var sw = $("#ppSwatches"); sw.innerHTML = "";
    P.filter(function (q) { return q.line === p.line; }).forEach(function (q) {
      var b = document.createElement("button"); b.className = "swatch" + (q.id === p.id ? " on" : ""); b.style.background = q.swatch; b.setAttribute("aria-label", BN.cname(q));
      b.addEventListener("click", function () { openProduct(q.id, null, true); }); sw.appendChild(b);
    });
    var sz = $("#ppSizes"); sz.innerHTML = "";
    var TL = tallas(p), sold = agotado(p);
    if (size && !TL.some(function (x) { return x.talla === size && !sinStock(x); })) size = null;
    TL.forEach(function (x) {
      var s = x.talla, off = sinStock(x);
      var b = document.createElement("button"); b.className = "size" + (s === size ? " on" : "") + (off ? " off" : ""); b.textContent = s; b.disabled = off;
      if (off) b.title = t("badge.soldout");
      b.addEventListener("click", function () { size = s; $$(".size").forEach(function (x) { x.classList.toggle("on", x === b); }); $("#ppHint").classList.remove("warn"); });
      sz.appendChild(b);
    });
    var G = GUIDE[p.type]; $("#sizeGuideBtn").hidden = !G; $("#sizeGuide").hidden = true;
    if (G) $("#sizeGuide").innerHTML = "<table><tr><th></th>" + TL.slice(0, G.length).map(function (x) { return "<th>" + x.talla + "</th>"; }).join("") + "</tr><tr><td>" + t("guide.head") + "</td>" +
      G.slice(0, TL.length).map(function (n) { return "<td>" + n + "</td>"; }).join("") + "</tr></table><p>" + t("guide.note") + "</p>";
    $("#ppAdd").disabled = $("#ppBuy").disabled = sold;
    $("#ppAdd").textContent = sold ? t("badge.soldout") : t("pp.add");
    BN.open("product");
  }
  $("#sizeGuideBtn").addEventListener("click", function () { var g = $("#sizeGuide"); g.hidden = !g.hidden; });
  function needSize() {
    if (size) return false;
    var h = $("#ppHint"); h.classList.add("warn");
    h.animate([{ transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "none" }], { duration: 320 });
    return true;
  }
  $("#ppAdd").addEventListener("click", function () { if (needSize()) return; BN.add(cur.id, size); BN.close("product"); BN.toast(t("toast.added"), t("toast.view")); });
  $("#ppBuy").addEventListener("click", function () { if (needSize()) return; BN.add(cur.id, size); location.href = "carrito.html"; });

  /* ---------- idioma ---------- */
  BN.onLang(function () { info(); renderGrid(); renderLook(); renderSeason(); if (cur && $("#product").classList.contains("open")) openProduct(cur.id, view, true); });
  BN.applyLang();
  BN.reveal(document);
  var r = $(".hero"); setTimeout(function () { r.classList.add("in"); }, 100);
})();
