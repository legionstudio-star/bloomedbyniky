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

  /* ---------- lookbook ---------- */
  function renderLook() {
    var tr = $("#lookTrack"); tr.innerHTML = "";
    var list = window.LOOKBOOK && window.LOOKBOOK.length ? window.LOOKBOOK.slice() : [];
    if (!list.length) P.forEach(function (p) { ["ella", "el"].forEach(function (v) { if (p[v]) list.push({ img: p[v], prod: p.id }); }); });
    list.forEach(function (it) {
      var p = BN.product(it.prod); if (!p) return;
      var a = document.createElement("figure"); a.className = "look rv";
      a.innerHTML = '<img src="' + it.img + '" alt="' + BN.pname(p) + '" loading="lazy"><figcaption><span>' + BN.cname(p) + "</span><b>" + BN.pname(p) + "</b>" +
        '<button class="look-btn">' + t("look.shop") + ' <svg viewBox="0 0 24 24"><path d="M4 12h15m-5-5 5 5-5 5"/></svg></button></figcaption>';
      a.addEventListener("click", function () { openProduct(p.id); });
      tr.appendChild(a);
    });
    $("#lookbook").hidden = !list.length;
    BN.reveal(tr);
  }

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
