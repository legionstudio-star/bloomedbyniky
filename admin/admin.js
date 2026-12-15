/* Bloomed by Niky · panel de la tienda
   Datos en Supabase (cbvzwwhdfxwlujmninov): bl_estado (catálogo jsonb con versión), bl_pedidos, bl_admins/bl_sesiones.
   Fotos por la función bl-foto → bucket público bl-fotos. */
"use strict";
const SB = "https://cbvzwwhdfxwlujmninov.supabase.co";
const KEY = "sb_publishable_o-pcQCGPXSuvRdxovVmSIA_F9qyR1-9";
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = n => "$" + (Number(n) || 0).toLocaleString("en-US", { maximumFractionDigits: 2 });
const foto = u => !u ? "" : /^(https?:|data:|blob:)/.test(u) ? u : "../" + u;
const slug = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
const uid = p => (p ? slug(p) + "-" : "") + Math.random().toString(36).slice(2, 7);

const ICON = {
  home: '<svg viewBox="0 0 24 24"><path d="M4 11 12 4l8 7v9h-5v-6H9v6H4Z"/></svg>',
  bag: '<svg viewBox="0 0 24 24"><path d="M4 7h16l-1.5 13h-13Z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
  shirt: '<svg viewBox="0 0 24 24"><path d="M8 4 3 7l2 4 2-1v10h10V10l2 1 2-4-5-3a4 4 0 0 1-8 0Z"/></svg>',
  box: '<svg viewBox="0 0 24 24"><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5Z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/></svg>',
  layers: '<svg viewBox="0 0 24 24"><path d="m12 3 9 5-9 5-9-5Z"/><path d="m3 13 9 5 9-5"/></svg>',
  store: '<svg viewBox="0 0 24 24"><path d="M4 9h16l-1-5H5Z"/><path d="M5 9v11h14V9M9 20v-6h6v6"/></svg>',
  user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg>',
  more: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="m12 3 2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9Z"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M15 5 8 12l7 7"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
  cam: '<svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4Z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  out: '<svg viewBox="0 0 24 24"><path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11"/></svg>',
  ext: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  wa: '<svg viewBox="0 0 24 24"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7Z"/></svg>',
};
const SECCIONES = [
  ["resumen", "Resumen", "home"], ["pedidos", "Pedidos", "bag"], ["prendas", "Prendas", "shirt"], ["inventario", "Inventario", "box"],
  ["colecciones", "Colecciones", "layers"], ["tienda", "Mi tienda", "store"], ["perfil", "Mi perfil", "user"],
];
const ESTADOS = ["Pendiente por confirmar", "Esperando pago", "Pagado", "Enviado", "Cancelado"];
const BADGES = [["", "Sin etiqueta"], ["new", "Nuevo"], ["limited", "Edición limitada"], ["best", "Más vendido"], ["sale", "Oferta"]];
const TIPOS = [["hoodie", "Hoodie / buzo"], ["tee", "Camiseta"], ["otro", "Otro"]];

let sesion = JSON.parse(localStorage.getItem("bl-sesion") || "null");
let D = null, version = 0, pedidos = [], seccion = "resumen", sub = null, pinActual = "", sucio = false, tGuardar = null;

/* ---------- comunicación ---------- */
async function rpc(fn, args) {
  let r;
  try { r = await fetch(`${SB}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify(args || {}) }); }
  catch { throw new Error("Sin conexión. Revisa tu internet."); }
  const txt = await r.text(); let j = null; try { j = JSON.parse(txt); } catch {}
  if (!r.ok) { const m = (j && (j.message || j.hint)) || txt; if (/SESION/.test(m)) throw new Error("SESION"); if (/CAMBIAR_PIN/.test(m)) throw new Error("CAMBIAR_PIN"); throw new Error("No se pudo completar. Intenta de nuevo."); }
  if (j && j.error) throw new Error(j.error);
  return j;
}
function manejar(e) {
  if (e.message === "SESION" || e.message === "CAMBIAR_PIN") { guardarSesion(null); toast("Tu sesión terminó. Vuelve a entrar.", true); setTimeout(() => location.reload(), 1200); return; }
  toast(e.message, true);
}
function guardarSesion(s) { sesion = s; s ? localStorage.setItem("bl-sesion", JSON.stringify(s)) : localStorage.removeItem("bl-sesion"); }
function toast(m, bad) { const t = $("#toast"); t.textContent = m; t.classList.toggle("bad", !!bad); t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 2800); }
function sync(txt, cls) { const s = $("#sync"); s.textContent = txt; s.className = "sync " + (cls || ""); }

function modal(html, bind) {
  $("#modalCard").innerHTML = html; $("#modal").hidden = false;
  const close = () => { $("#modal").hidden = true; };
  $("#modal").onclick = e => { if (e.target.id === "modal" || e.target.closest("[data-cerrar]")) close(); };
  bind && bind(close);
  return close;
}
function confirmar(titulo, texto, si, peligro) {
  return new Promise(res => modal(`<h3>${esc(titulo)}</h3><p>${esc(texto)}</p><div class="modal-actions"><button class="btn-line" data-cerrar>Cancelar</button><button class="${peligro ? "btn-line danger" : "btn-gold"}" id="mSi">${esc(si)}</button></div>`,
    close => { $("#mSi").onclick = () => { close(); res(true); }; $$("[data-cerrar]").forEach(b => b.addEventListener("click", () => res(false))); }));
}

/* ---------- guardar el catálogo ---------- */
function cambio() { sucio = true; sync("Guardando…"); clearTimeout(tGuardar); tGuardar = setTimeout(guardar, 700); }
async function guardar() {
  clearTimeout(tGuardar);
  try {
    const r = await rpc("bl_admin_guardar", { p_token: sesion.token, p_datos: D, p_version: version });
    if (r.conflicto) {
      sync("Otro cambio llegó primero", "bad");
      await confirmar("Hubo cambios desde otro dispositivo", "Se va a recargar el panel con lo más reciente. Revisa y vuelve a hacer tu último cambio.", "Recargar");
      await cargar(); pintar(); return;
    }
    version = r.version; sucio = false; sync("Guardado", "ok");
  } catch (e) { sync("Sin guardar", "bad"); manejar(e); }
}

/* ---------- semilla (primera vez): el catálogo actual de la tienda ---------- */
function semilla() {
  const C = window.CONFIG || {}, L = window.LINES || {}, P = window.PRODUCTS || [];
  const sizes = (C.sizes || ["S", "M", "L", "XL"]).slice();
  return {
    config: { whatsapp: C.whatsapp || "", instagram: C.instagram || "", tiktok: C.tiktok || "", currency: C.currency || "USD", sizes },
    lineas: Object.keys(L).map(id => ({ id, type: (P.find(p => p.line === id) || {}).type || "otro", name: { ...L[id].name }, phrase: L[id].phrase || "", desc: { ...L[id].desc } })),
    productos: P.map((p, i) => ({ id: p.id, line: p.line, price: p.price, compare: null, badge: p.badge || "", color: { ...p.color }, swatch: p.swatch || "#222222",
      img: p.img || "", ella: p.ella || "", el: p.el || "", estado: "activo", destacado: i === 0, orden: i, tallas: sizes.map(t => ({ talla: t, sku: "", stock: null })) })),
    descontados: [],
  };
}
async function cargar() {
  const r = await rpc("bl_admin_leer", { p_token: sesion.token });
  version = r.version || 0; D = r.datos;
  if (!D) { D = semilla(); const g = await rpc("bl_admin_guardar", { p_token: sesion.token, p_datos: D, p_version: version }); version = g.version || version; }
  D.descontados = D.descontados || []; D.config = D.config || {}; D.config.sizes = D.config.sizes || ["S", "M", "L", "XL"];
  try { pedidos = await rpc("bl_pedidos_listar", { p_token: sesion.token }) || []; } catch { pedidos = []; }
}

/* ---------- entrada ---------- */
function msg(t, ok) { const m = $("#entryMsg"); m.textContent = t || ""; m.classList.toggle("ok", !!ok); }
function paso(id) { ["#stepPerfil", "#stepPin", "#stepNuevo"].forEach(s => { $(s).hidden = s !== id; }); msg(""); }
let perfil = null;
async function mostrarEntrada() {
  $("#entry").hidden = false; $("#app").hidden = true; paso("#stepPerfil");
  let ps = [];
  try { ps = await rpc("bl_perfiles"); } catch (e) { $("#profiles").innerHTML = `<p class="muted">${esc(e.message)}</p>`; return; }
  $("#profiles").innerHTML = ps.map(p => `<button class="profile" data-u="${esc(p.usuario)}" data-n="${esc(p.nombre)}"><i>${esc(p.nombre[0] || "B")}</i><div><b>${esc(p.nombre)}</b><span>@${esc(p.usuario)}</span></div></button>`).join("");
  $$(".profile").forEach(b => b.onclick = () => { perfil = { usuario: b.dataset.u, nombre: b.dataset.n }; $("#pinName").textContent = perfil.nombre; paso("#stepPin"); $("#pin").value = ""; puntos(); setTimeout(() => $("#pin").focus(), 50); });
  if (ps.length === 1) $(".profile").click();
}
function puntos() { const n = $("#pin").value.length; $("#pinDots").innerHTML = Array.from({ length: Math.max(4, n) }, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join(""); }
$("#pin").addEventListener("input", () => { $("#pin").value = $("#pin").value.replace(/\D/g, ""); puntos(); });
$("#otroPerfil").onclick = () => paso("#stepPerfil");
$("#stepPin").onsubmit = async e => {
  e.preventDefault(); const pin = $("#pin").value; if (pin.length < 4) { msg("Escribe tu PIN (mínimo 4 números)."); return; }
  const b = $("#stepPin .btn-gold"); b.disabled = true;
  try {
    const r = await rpc("bl_login", { p_usuario: perfil.usuario, p_pin: pin });
    guardarSesion({ token: r.token, usuario: r.usuario, nombre: r.nombre });
    if (r.debe_cambiar) { pinActual = pin; paso("#stepNuevo"); setTimeout(() => $("#pinNuevo").focus(), 50); }
    else await abrirPanel();
  } catch (e2) { msg(e2.message); $(".entry-card").classList.remove("shake"); void $(".entry-card").offsetWidth; $(".entry-card").classList.add("shake"); $("#pin").value = ""; puntos(); }
  b.disabled = false;
};
$("#stepNuevo").onsubmit = async e => {
  e.preventDefault(); const a = $("#pinNuevo").value, c = $("#pinNuevo2").value;
  if (!/^\d{4,8}$/.test(a)) return msg("El PIN debe tener de 4 a 8 números.");
  if (a !== c) return msg("Los dos PIN no coinciden.");
  const b = $("#stepNuevo .btn-gold"); b.disabled = true;
  try { await rpc("bl_cambiar_pin", { p_token: sesion.token, p_actual: pinActual, p_nuevo: a }); pinActual = ""; bienvenida(); }
  catch (e2) { msg(e2.message === "SESION" ? "Tu sesión terminó. Vuelve a entrar." : e2.message); }
  b.disabled = false;
};

function bienvenida() {
  $("#entry").hidden = true; $("#welcome").hidden = false;
  $("#welcomeName").textContent = (sesion && sesion.nombre) || "Niky";
  const box = $("#petals"); box.innerHTML = "";
  for (let i = 0; i < 26; i++) {
    const p = document.createElement("i"), z = .5 + Math.random();
    p.style.left = Math.random() * 100 + "%"; p.style.width = p.style.height = 9 * z + "px";
    p.style.animationDuration = 6 + Math.random() * 6 + "s"; p.style.animationDelay = Math.random() * 6 + "s"; box.appendChild(p);
  }
  $("#welcomeGo").onclick = async () => { localStorage.setItem("bl-bienvenida-" + sesion.usuario, "1"); $("#welcome").hidden = true; await abrirPanel(); };
}

/* ---------- panel ---------- */
async function abrirPanel() {
  $("#entry").hidden = true; $("#app").hidden = false;
  sync("Cargando…");
  try { await cargar(); sync("Al día", "ok"); } catch (e) { return manejar(e); }
  pintar();
  clearInterval(abrirPanel.t);
  abrirPanel.t = setInterval(async () => {
    if (sucio || document.hidden) return;
    try {
      const v = await rpc("bl_admin_version", { p_token: sesion.token });
      const antes = pedidos.length;
      if (v.version !== version) { await cargar(); pintar(); }
      else { pedidos = await rpc("bl_pedidos_listar", { p_token: sesion.token }) || []; if (pedidos.length !== antes) { menu(); if (seccion === "pedidos" || seccion === "resumen") pintar(); if (pedidos.length > antes) toast("Llegó un pedido nuevo"); } }
    } catch (e) { if (e.message === "SESION") manejar(e); }
  }, 15000);
}
const pendientes = () => pedidos.filter(p => p.estado === "Pendiente por confirmar" || p.estado === "Esperando pago").length;
function menu() {
  const n = pendientes();
  $("#nav").innerHTML = SECCIONES.map(([id, t, ic]) => `<button class="nav-item${id === seccion ? " on" : ""}" data-s="${id}">${ICON[ic]}${t}${id === "pedidos" && n ? `<span class="count">${n}</span>` : ""}</button>`).join("");
  const tabs = [["resumen", "Inicio", "home"], ["pedidos", "Pedidos", "bag"], ["prendas", "Prendas", "shirt"], ["inventario", "Stock", "box"], ["mas", "Más", "more"]];
  $("#tabbar").innerHTML = tabs.map(([id, t, ic]) => `<button class="tab${id === seccion || (id === "mas" && ["colecciones", "tienda", "perfil"].includes(seccion)) ? " on" : ""}" data-s="${id}">${ICON[ic]}${t}${id === "pedidos" && n ? `<span class="count">${n}</span>` : ""}</button>`).join("");
  $$("[data-s]").forEach(b => b.onclick = () => b.dataset.s === "mas" ? masMenu() : ir(b.dataset.s));
}
function masMenu() {
  modal(`<h3>Más opciones</h3><div class="side-nav" style="margin-top:14px">
    ${[["colecciones", "Colecciones", "layers"], ["tienda", "Mi tienda", "store"], ["perfil", "Mi perfil", "user"]].map(([id, t, ic]) => `<button class="nav-item" data-m="${id}">${ICON[ic]}${t}</button>`).join("")}
    <a class="nav-item" href="../" target="_blank" rel="noopener">${ICON.ext}Ver mi página</a>
    <button class="nav-item" data-m="salir">${ICON.out}Cerrar sesión</button></div>`,
    close => $$("[data-m]").forEach(b => b.onclick = () => { close(); b.dataset.m === "salir" ? salir() : ir(b.dataset.m); }));
}
function ir(s, subv) { seccion = s; sub = subv || null; pintar(); window.scrollTo({ top: 0 }); }
async function salir() { try { await rpc("bl_salir", { p_token: sesion.token }); } catch {} guardarSesion(null); location.reload(); }
$("#salir").onclick = salir;

function titulo(eb, t) { $("#topEyebrow").textContent = eb; $("#topTitle").textContent = t; }
function pintar() {
  menu();
  const v = $("#view");
  ({ resumen: vResumen, pedidos: vPedidos, prendas: vPrendas, inventario: vInventario, colecciones: vColecciones, tienda: vTienda, perfil: vPerfil }[seccion] || vResumen)(v);
}

/* ---------- helpers del catálogo ---------- */
const linea = id => D.lineas.find(l => l.id === id);
const nombreLinea = id => { const l = linea(id); return l ? (l.name.es || l.name.en || "Colección") : "Sin colección"; };
const nombrePrenda = p => nombreLinea(p.line);
const colorDe = p => (p.color && (p.color.es || p.color.en)) || "";
const stockTotal = p => (p.tallas || []).reduce((s, t) => s + (t.stock === null || t.stock === "" || t.stock === undefined ? 0 : Number(t.stock)), 0);
const contada = t => t.stock !== null && t.stock !== "" && t.stock !== undefined;
const bajos = () => D.productos.filter(p => p.estado !== "archivado" && (p.tallas || []).some(t => contada(t) && Number(t.stock) < 5));
const estTag = e => e === "activo" ? '<span class="tag">Activa</span>' : e === "borrador" ? '<span class="tag draft">Borrador</span>' : '<span class="tag arch">Archivada</span>';
const stIdx = e => Math.max(0, ESTADOS.indexOf(e));
const fecha = d => new Date(d).toLocaleString("es-CO", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/* ---------- Resumen ---------- */
function vResumen(v) {
  titulo("Tu tienda hoy", "Resumen");
  const ini = new Date(); ini.setDate(1); ini.setHours(0, 0, 0, 0);
  const mes = pedidos.filter(p => new Date(p.creado) >= ini);
  const ventas = mes.filter(p => p.estado === "Pagado" || p.estado === "Enviado").reduce((s, p) => s + Number(p.total || 0), 0);
  const activos = D.productos.filter(p => p.estado === "activo").length;
  const hora = new Date().getHours(), saludo = hora < 12 ? "Buenos días" : hora < 19 ? "Buenas tardes" : "Buenas noches";
  v.innerHTML = `
    <div class="hello"><img src="../img/marca/niky.webp" alt="" onerror="this.src='../img/marca/logo-perfil.webp'"><div><h2>${saludo}, ${esc(sesion.nombre)}</h2><p>Esto es lo que está pasando en Bloomed.</p></div></div>
    <div class="stats">
      <div class="stat"><p>Ventas este mes</p><b>${money(ventas)}</b><small>pedidos pagados o enviados</small></div>
      <div class="stat${pendientes() ? " alert" : ""}"><p>Pedidos pendientes</p><b>${pendientes()}</b><small>por confirmar o esperando pago</small></div>
      <div class="stat"><p>Prendas en la tienda</p><b>${activos}</b><small>de ${D.productos.length} en total</small></div>
      <div class="stat${bajos().length ? " alert" : ""}"><p>Bajo stock</p><b>${bajos().length}</b><small>prendas con tallas de menos de 5</small></div>
    </div>
    <div class="quick">
      <button class="btn-gold" data-go="nueva">${ICON.plus}Subir prenda nueva</button>
      <button class="btn-line" data-go="pedidos">Ver pedidos</button>
      <a class="btn-line" href="../" target="_blank" rel="noopener">${ICON.ext}Ver mi página</a>
    </div>
    <div class="grid2">
      <div class="card"><h3>Pedidos recientes</h3>${pedidos.length ? `<table class="table resp"><tbody>${pedidos.slice(0, 6).map(p => `<tr class="orow" data-o="${p.id}"><td><span class="mono">${esc(p.ref)}</span><br><b>${esc(p.cliente || "Sin nombre")}</b></td><td style="text-align:right"><span class="price">${money(p.total)}</span><br><span class="st st-${stIdx(p.estado)}">${esc(p.estado)}</span></td></tr>`).join("")}</tbody></table>` : `<p class="muted">Todavía no hay pedidos. Cuando alguien compre por WhatsApp desde tu página, aparece aquí.</p>`}</div>
      <div class="card"><h3>Para crecer</h3><p class="muted" style="font-size:14px">Prendas con buena foto y tallas al día venden más. Revisa el inventario cada semana y destaca con la estrella la prenda que quieras mostrar primero en tu página.</p>
        ${bajos().length ? `<p style="margin-top:12px;font-size:14px">Tienes <b>${bajos().length}</b> prenda(s) con poco stock.</p><button class="btn-line sm" style="margin-top:10px" data-go="inventario">Revisar inventario</button>` : ""}</div>
    </div>`;
  $$("[data-go]", v).forEach(b => b.onclick = () => b.dataset.go === "nueva" ? editarPrenda(null) : ir(b.dataset.go));
  $$("[data-o]", v).forEach(r => r.onclick = () => { ir("pedidos"); setTimeout(() => { const o = $(`[data-pid="${r.dataset.o}"]`); if (o) { o.querySelector(".order-body").hidden = false; o.scrollIntoView({ block: "center" }); } }, 50); });
}

/* ---------- Pedidos ---------- */
let fPed = "Todos", qPed = "";
function vPedidos(v) {
  titulo("Lo que te piden por WhatsApp", "Pedidos");
  const lista = pedidos.filter(p => (fPed === "Todos" || p.estado === fPed) && (!qPed || (p.ref + " " + (p.cliente || "") + " " + (p.ciudad || "")).toLowerCase().includes(qPed.toLowerCase())));
  v.innerHTML = `
    <div class="toolbar"><div class="search">${ICON.search}<input id="qPed" placeholder="Buscar por cliente, ciudad o número" value="${esc(qPed)}"></div></div>
    <div class="chips" style="margin-bottom:16px">${["Todos", ...ESTADOS].map(e => `<button class="chip${e === fPed ? " on" : ""}" data-f="${e}">${e}${e !== "Todos" ? ` · ${pedidos.filter(p => p.estado === e).length}` : ""}</button>`).join("")}</div>
    ${lista.length ? `<div class="olist">${lista.map(p => `
      <div class="order" data-pid="${p.id}">
        <button class="order-head"><span class="ref">${esc(p.ref)}</span><span><b>${esc(p.cliente || "Sin nombre")}</b><small>${p.unidades} prenda(s) · ${fecha(p.creado)}</small></span><span class="price">${money(p.total)}</span><span class="st st-${stIdx(p.estado)}">${esc(p.estado)}</span></button>
        <div class="order-body" hidden>
          <ul class="order-items">${(p.items || []).map(i => `<li><span>${i.qty} × ${esc(i.nombre)} · ${esc(i.color)} · Talla ${esc(i.talla)}</span><b>${money(i.precio * i.qty)}</b></li>`).join("")}</ul>
          <div class="order-meta">
            ${p.ciudad ? `<span>Ciudad: <b>${esc(p.ciudad)}</b></span>` : ""}${p.pais ? `<span>País: <b>${esc(p.pais)}</b></span>` : ""}
            ${p.regalo ? `<span>Regalo: <b>${esc(p.regalo)}</b></span>` : ""}${p.notas ? `<span style="grid-column:1/-1">Notas: <b>${esc(p.notas)}</b></span>` : ""}
            <span>Fecha: <b>${new Date(p.creado).toLocaleString("es-CO")}</b></span>
          </div>
          <label class="fld"><span>Estado</span><select data-est="${p.id}">${ESTADOS.map(e => `<option${e === p.estado ? " selected" : ""}>${e}</option>`).join("")}</select></label>
          <label class="fld" style="margin-top:10px"><span>Nota interna <small>(solo la ves tú)</small></span><textarea data-nota="${p.id}" placeholder="Ej. pagó por Zelle, envío con USPS…">${esc(p.nota || "")}</textarea></label>
          <div class="order-actions">
            ${p.estado === "Pendiente por confirmar" || p.estado === "Esperando pago" ? `<button class="btn-gold sm" data-pagado="${p.id}">Marcar como pagado</button>` : ""}
            ${p.estado === "Pagado" ? `<button class="btn-gold sm" data-enviado="${p.id}">Marcar como enviado</button>` : ""}
            <button class="btn-line sm danger" data-borrar="${p.id}">${ICON.trash}Borrar</button>
          </div>
        </div>
      </div>`).join("")}</div>` : `<div class="empty"><b>${pedidos.length ? "Nada con ese filtro" : "Aún no hay pedidos"}</b>Cada vez que alguien envía su pedido por WhatsApp desde tu página, queda guardado aquí con su número, prendas y total.</div>`}`;
  $("#qPed").oninput = e => { qPed = e.target.value; const pos = e.target.selectionStart; vPedidos(v); const i = $("#qPed"); i.focus(); i.setSelectionRange(pos, pos); };
  $$("[data-f]", v).forEach(b => b.onclick = () => { fPed = b.dataset.f; vPedidos(v); });
  $$(".order-head", v).forEach(h => h.onclick = () => { const b = h.nextElementSibling; b.hidden = !b.hidden; });
  $$("[data-est]", v).forEach(s => s.onchange = () => estadoPedido(+s.dataset.est, s.value));
  $$("[data-pagado]", v).forEach(b => b.onclick = () => estadoPedido(+b.dataset.pagado, "Pagado"));
  $$("[data-enviado]", v).forEach(b => b.onclick = () => estadoPedido(+b.dataset.enviado, "Enviado"));
  $$("[data-nota]", v).forEach(t => t.onchange = async () => { const p = pedidos.find(x => x.id === +t.dataset.nota); try { await rpc("bl_pedido_estado", { p_token: sesion.token, p_id: p.id, p_estado: p.estado, p_nota: t.value }); p.nota = t.value; toast("Nota guardada"); } catch (e) { manejar(e); } });
  $$("[data-borrar]", v).forEach(b => b.onclick = async () => {
    if (!await confirmar("¿Borrar este pedido?", "Se quita de la lista para siempre. No afecta el inventario.", "Borrar", true)) return;
    try { await rpc("bl_pedido_estado", { p_token: sesion.token, p_id: +b.dataset.borrar, p_estado: "BORRAR", p_nota: null }); pedidos = pedidos.filter(p => p.id !== +b.dataset.borrar); toast("Pedido borrado"); pintar(); } catch (e) { manejar(e); }
  });
}
async function estadoPedido(id, est) {
  const p = pedidos.find(x => x.id === id); if (!p) return;
  try {
    await rpc("bl_pedido_estado", { p_token: sesion.token, p_id: id, p_estado: est, p_nota: null });
    p.estado = est;
    // al marcar pagado por primera vez se descuenta del inventario (solo tallas que tienen cantidad anotada)
    if ((est === "Pagado" || est === "Enviado") && !D.descontados.includes(id)) {
      let n = 0;
      (p.items || []).forEach(i => { const pr = D.productos.find(x => x.id === i.id); const t = pr && (pr.tallas || []).find(x => x.talla === i.talla); if (t && contada(t)) { t.stock = Math.max(0, Number(t.stock) - Number(i.qty || 0)); n++; } });
      D.descontados.push(id); if (D.descontados.length > 800) D.descontados = D.descontados.slice(-800);
      cambio(); toast(n ? "Listo. Se descontó del inventario." : "Pedido actualizado");
    } else toast("Pedido actualizado");
    pintar();
    const o = $(`[data-pid="${id}"]`); if (o) o.querySelector(".order-body").hidden = false;
  } catch (e) { manejar(e); }
}

/* ---------- Prendas ---------- */
let fPr = "todas", qPr = "", fCol = "";
function vPrendas(v) {
  if (sub) return editorPrenda(v, sub);
  titulo("Tu catálogo", "Prendas");
  const lista = D.productos.slice().sort((a, b) => (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0) || (a.orden || 0) - (b.orden || 0))
    .filter(p => (fPr === "todas" || p.estado === fPr) && (!fCol || p.line === fCol) && (!qPr || (nombrePrenda(p) + " " + colorDe(p)).toLowerCase().includes(qPr.toLowerCase())));
  v.innerHTML = `
    <div class="toolbar">
      <div class="search">${ICON.search}<input id="qPr" placeholder="Buscar prenda o color" value="${esc(qPr)}"></div>
      <div class="fld" style="min-width:180px"><select id="fCol"><option value="">Todas las colecciones</option>${D.lineas.map(l => `<option value="${l.id}"${l.id === fCol ? " selected" : ""}>${esc(l.name.es || l.name.en)}</option>`).join("")}</select></div>
      <button class="btn-gold" id="nueva">${ICON.plus}Nueva prenda</button>
    </div>
    <div class="chips" style="margin-bottom:16px">${[["todas", "Todas"], ["activo", "Activas"], ["borrador", "Borradores"], ["archivado", "Archivadas"]].map(([k, t]) => `<button class="chip${k === fPr ? " on" : ""}" data-fp="${k}">${t}</button>`).join("")}</div>
    ${lista.length ? `<div class="plist">${lista.map(p => `
      <div class="pitem" data-p="${p.id}" role="button" tabindex="0">
        <div class="pitem-img">${p.img ? `<img src="${esc(foto(p.img))}" alt="" loading="lazy">` : `<div class="noimg">Sin foto</div>`}
          <div class="ptags">${estTag(p.estado)}${(p.tallas || []).length && (p.tallas || []).every(t => contada(t) && Number(t.stock) <= 0) ? '<span class="tag bad">Agotada</span>' : ""}</div>
          <button class="star${p.destacado ? " on" : ""}" data-star="${p.id}" aria-label="Destacar" title="Destacar (sale de primera)">${ICON.star}</button></div>
        <div class="pitem-body"><b>${esc(nombrePrenda(p))}</b><p><i style="background:${esc(p.swatch)}"></i>${esc(colorDe(p) || "Sin color")}</p>
          <div class="pitem-row"><span class="price">${p.compare && p.compare > p.price ? `<s>${money(p.compare)}</s>` : ""}${money(p.price)}</span><span class="muted" style="font-size:12px">${(p.tallas || []).some(contada) ? stockTotal(p) + " und." : ""}</span></div></div>
      </div>`).join("")}</div>` : `<div class="empty"><b>${D.productos.length ? "Nada con ese filtro" : "Sube tu primera prenda"}</b>${D.productos.length ? "Prueba con otro filtro o búsqueda." : "Agrega fotos, precio y tallas. Aparece en tu página al instante."}<br><button class="btn-gold" id="nueva2">${ICON.plus}Nueva prenda</button></div>`}`;
  $("#qPr").oninput = e => { qPr = e.target.value; const pos = e.target.selectionStart; vPrendas(v); const i = $("#qPr"); i.focus(); i.setSelectionRange(pos, pos); };
  $("#fCol").onchange = e => { fCol = e.target.value; vPrendas(v); };
  $$("[data-fp]", v).forEach(b => b.onclick = () => { fPr = b.dataset.fp; vPrendas(v); });
  ["#nueva", "#nueva2"].forEach(s => { const b = $(s, v); if (b) b.onclick = () => editarPrenda(null); });
  $$("[data-star]", v).forEach(b => b.onclick = e => { e.stopPropagation(); const p = D.productos.find(x => x.id === b.dataset.star); p.destacado = !p.destacado; cambio(); vPrendas(v); toast(p.destacado ? "Destacada: sale de primera en tu página" : "Ya no está destacada"); });
  $$("[data-p]", v).forEach(c => { c.onclick = () => editarPrenda(c.dataset.p); c.onkeydown = e => { if (e.key === "Enter") editarPrenda(c.dataset.p); }; });
}
function editarPrenda(id) {
  if (!D.lineas.length) { toast("Primero crea una colección", true); ir("colecciones"); return; }
  ir("prendas", id || "__nueva");
}
function editorPrenda(v, id) {
  const nueva = id === "__nueva";
  const orig = nueva ? null : D.productos.find(p => p.id === id);
  if (!nueva && !orig) { sub = null; return vPrendas(v); }
  const sizes = D.config.sizes || ["S", "M", "L", "XL"];
  const p = orig ? JSON.parse(JSON.stringify(orig)) : { id: "", line: (D.lineas[0] || {}).id, price: "", compare: null, badge: "new", color: { es: "", en: "", pt: "" }, swatch: "#2b2a29", img: "", frente: "", ella: "", el: "", estado: "activo", destacado: false, orden: D.productos.length, tallas: sizes.map(t => ({ talla: t, sku: "", stock: null })) };
  titulo(nueva ? "Agregar al catálogo" : "Editar prenda", nueva ? "Nueva prenda" : nombrePrenda(p) + " · " + colorDe(p));
  const slot = (k, t, contain) => `<div class="slot"><div class="slot-box" data-slot="${k}">${p[k] ? `<img class="${contain ? "contain" : ""}" src="${esc(foto(p[k]))}" alt="">` : `<div class="ph">${ICON.cam}<span>Subir foto</span></div>`}</div>${p[k] ? `<button class="rm" data-rm="${k}" aria-label="Quitar foto">${ICON.x}</button>` : ""}<b>${t}</b></div>`;
  v.innerHTML = `
    <div class="editor-head"><button class="btn-line sm" id="volver">${ICON.back}Volver</button><span class="grow"></span>${nueva ? "" : `<button class="btn-line sm" id="duplicar">${ICON.copy}Duplicar para otro color</button>`}</div>
    <div class="card"><h3>Fotos</h3>
      <div class="photos">${slot("img", "Prenda (espalda)", true)}${slot("frente", "Frente", true)}${slot("ella", "En modelo mujer")}${slot("el", "En modelo hombre")}</div>
      <p class="muted" style="font-size:12.5px;margin-top:12px">La foto de la prenda sola se ve mejor con fondo liso o transparente. Las de modelo son las que salen con los botones Mujer y Hombre.</p>
      <input type="file" accept="image/*" id="file" hidden></div>
    <div class="card"><h3>Datos</h3><div class="form">
      <label class="fld"><span>Colección</span><select id="pLine">${D.lineas.map(l => `<option value="${l.id}"${l.id === p.line ? " selected" : ""}>${esc(l.name.es || l.name.en)}</option>`).join("")}</select></label>
      <label class="fld"><span>Color</span><div class="inline"><input id="pColor" value="${esc(p.color.es)}" placeholder="Ej. Negro, Crema" style="flex:1"><input type="color" id="pSwatch" value="${esc(p.swatch || "#222222")}" style="width:56px;flex:none" title="Muestra del color"></div></label>
      <label class="fld"><span>Precio (${esc(D.config.currency || "USD")})</span><input id="pPrice" type="number" min="0" step="0.01" inputmode="decimal" value="${esc(p.price)}" placeholder="80"></label>
      <label class="fld"><span>Precio antes <small>(opcional, sale tachado)</small></span><input id="pCompare" type="number" min="0" step="0.01" inputmode="decimal" value="${esc(p.compare || "")}" placeholder="100"></label>
      <label class="fld"><span>Etiqueta</span><select id="pBadge">${BADGES.map(([k, t]) => `<option value="${k}"${k === (p.badge || "") ? " selected" : ""}>${t}</option>`).join("")}</select></label>
      <div class="fld"><span>Estado</span><div class="seg" id="pEstado">${[["activo", "Activa"], ["borrador", "Borrador"], ["archivado", "Archivada"]].map(([k, t]) => `<button type="button" data-e="${k}" class="${k === p.estado ? "on" : ""}">${t}</button>`).join("")}</div><span class="help">Solo las activas se ven en tu página.</span></div>
      <label class="check full"><input type="checkbox" id="pDest"${p.destacado ? " checked" : ""}> Destacada (sale de primera en la colección y en el ropero)</label>
      <details class="more"><summary>Nombre del color en inglés y portugués (opcional)</summary><div class="form">
        <label class="fld"><span>Inglés</span><input id="pColorEn" value="${esc(p.color.en === p.color.es ? "" : p.color.en)}" placeholder="Ej. Black"></label>
        <label class="fld"><span>Portugués</span><input id="pColorPt" value="${esc(p.color.pt === p.color.es ? "" : p.color.pt)}" placeholder="Ej. Preto"></label></div></details>
    </div></div>
    <div class="card"><h3>Tallas y stock</h3>
      <div class="sizes-ed" id="tallas"></div>
      <button class="btn-line sm" id="addTalla" style="margin-top:10px">${ICON.plus}Agregar talla</button>
      <p class="muted" style="font-size:12.5px;margin-top:10px">Si dejas el stock vacío, la talla se vende sin límite. Con 0 sale como agotada.</p></div>
    <div class="savebar">${nueva ? "" : `<button class="btn-line danger" id="borrar">${ICON.trash}Eliminar</button>`}<button class="btn-gold" id="guardarP">${nueva ? "Publicar prenda" : "Guardar cambios"}</button></div>`;

  const pintarTallas = () => {
    $("#tallas").innerHTML = `<div class="size-row size-head"><span>Talla</span><span>Código (opcional)</span><span>Stock</span><span></span></div>` +
      p.tallas.map((t, i) => `<div class="size-row"><input data-ti="${i}" data-k="talla" value="${esc(t.talla)}"><input data-ti="${i}" data-k="sku" value="${esc(t.sku || "")}" placeholder="SKU">
        <div class="stepper${contada(t) && +t.stock === 0 ? " zero" : contada(t) && +t.stock < 5 ? " low" : ""}"><button type="button" data-step="-1" data-i="${i}">−</button><input data-ti="${i}" data-k="stock" inputmode="numeric" value="${contada(t) ? t.stock : ""}" placeholder="—"><button type="button" data-step="1" data-i="${i}">+</button></div>
        <button class="icon-btn" data-rt="${i}" aria-label="Quitar talla">${ICON.x}</button></div>`).join("");
    $$("[data-ti]").forEach(inp => inp.oninput = () => { const t = p.tallas[+inp.dataset.ti]; if (inp.dataset.k === "stock") { const vv = inp.value.replace(/\D/g, ""); inp.value = vv; t.stock = vv === "" ? null : +vv; } else t[inp.dataset.k] = inp.value.trim(); });
    $$("[data-step]").forEach(b => b.onclick = () => { const t = p.tallas[+b.dataset.i]; t.stock = Math.max(0, (contada(t) ? +t.stock : 0) + +b.dataset.step); pintarTallas(); });
    $$("[data-rt]").forEach(b => b.onclick = () => { p.tallas.splice(+b.dataset.rt, 1); pintarTallas(); });
  };
  pintarTallas();
  $("#addTalla").onclick = () => { p.tallas.push({ talla: "", sku: "", stock: null }); pintarTallas(); $$("#tallas [data-k=talla]").pop().focus(); };
  $$("#pEstado button").forEach(b => b.onclick = () => { p.estado = b.dataset.e; $$("#pEstado button").forEach(x => x.classList.toggle("on", x === b)); });

  let slotActual = null;
  $$("[data-slot]").forEach(s => s.onclick = () => { slotActual = s.dataset.slot; $("#file").click(); });
  $$("[data-rm]").forEach(b => b.onclick = () => { p[b.dataset.rm] = ""; repintarFotos(); });
  const repintarFotos = () => {
    const keep = leer(); Object.assign(p, keep);
    const box = $(".photos"); box.innerHTML = slot("img", "Prenda (espalda)", true) + slot("frente", "Frente", true) + slot("ella", "En modelo mujer") + slot("el", "En modelo hombre");
    $$("[data-slot]").forEach(s => s.onclick = () => { slotActual = s.dataset.slot; $("#file").click(); });
    $$("[data-rm]").forEach(b => b.onclick = () => { p[b.dataset.rm] = ""; repintarFotos(); });
  };
  $("#file").onchange = async e => {
    const f = e.target.files[0]; e.target.value = ""; if (!f || !slotActual) return;
    const box = $(`[data-slot="${slotActual}"]`); box.classList.add("busy");
    try { p[slotActual] = await subirFoto(f, slotActual === "img"); repintarFotos(); toast("Foto lista"); }
    catch (err) { box.classList.remove("busy"); manejar(err); }
  };
  const leer = () => ({
    line: $("#pLine").value, price: $("#pPrice").value === "" ? "" : +$("#pPrice").value, compare: $("#pCompare").value === "" ? null : +$("#pCompare").value,
    badge: $("#pBadge").value, swatch: $("#pSwatch").value, destacado: $("#pDest").checked,
    color: { es: $("#pColor").value.trim(), en: $("#pColorEn").value.trim() || $("#pColor").value.trim(), pt: $("#pColorPt").value.trim() || $("#pColor").value.trim() },
  });
  $("#volver").onclick = () => ir("prendas");
  $("#guardarP").onclick = () => {
    Object.assign(p, leer());
    if (!p.color.es) return toast("Escribe el color de la prenda", true);
    if (!(p.price > 0)) return toast("Escribe el precio", true);
    if (p.estado === "activo" && !p.img) return toast("Sube la foto de la prenda (o guárdala como borrador)", true);
    p.tallas = p.tallas.filter(t => t.talla);
    if (!p.tallas.length) return toast("Agrega al menos una talla", true);
    if (nueva) { p.id = uid(nombreLinea(p.line) + "-" + p.color.es); D.productos.push(p); }
    else D.productos[D.productos.findIndex(x => x.id === p.id)] = p;
    cambio(); toast(nueva ? "Prenda publicada" : "Cambios guardados"); ir("prendas");
  };
  const del = $("#borrar");
  if (del) del.onclick = async () => {
    if (!await confirmar("¿Eliminar esta prenda?", "Se quita de tu página y del panel. Si solo quieres ocultarla, mejor márcala como Archivada.", "Eliminar", true)) return;
    D.productos = D.productos.filter(x => x.id !== p.id); cambio(); toast("Prenda eliminada"); ir("prendas");
  };
  const dup = $("#duplicar");
  if (dup) dup.onclick = () => {
    const c = JSON.parse(JSON.stringify(orig)); c.id = uid(nombreLinea(c.line) + "-copia"); c.color = { es: "", en: "", pt: "" }; c.img = c.frente = c.ella = c.el = ""; c.estado = "borrador"; c.destacado = false; c.orden = D.productos.length;
    c.tallas.forEach(t => { t.stock = null; t.sku = ""; });
    D.productos.push(c); cambio(); ir("prendas", c.id); toast("Copia creada: cambia el color y las fotos");
  };
}

/* ---------- fotos ---------- */
async function subirFoto(file, transparente) {
  let bmp; try { bmp = await createImageBitmap(file); } catch { throw new Error("No se pudo leer esa foto. Prueba con otra (JPG o PNG)."); }
  const max = 1600, k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  let blob = await new Promise(r => c.toBlob(r, "image/webp", .86));
  if (!blob || blob.type !== "image/webp") blob = await new Promise(r => c.toBlob(r, transparente ? "image/png" : "image/jpeg", .88));
  let r; try { r = await fetch(`${SB}/functions/v1/bl-foto`, { method: "POST", headers: { apikey: KEY, "x-bl-token": sesion.token, "Content-Type": blob.type }, body: blob }); }
  catch { throw new Error("Sin conexión. No se subió la foto."); }
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) throw new Error("SESION");
  if (!r.ok || !j.url) throw new Error(j.error || "No se pudo subir la foto.");
  return j.url;
}

/* ---------- Inventario ---------- */
let soloBajo = false;
function vInventario(v) {
  titulo("Cuántas te quedan", "Inventario");
  const lista = D.productos.filter(p => p.estado !== "archivado").filter(p => !soloBajo || (p.tallas || []).some(t => contada(t) && +t.stock < 5));
  v.innerHTML = `
    <div class="toolbar"><div class="chips"><button class="chip${!soloBajo ? " on" : ""}" data-b="0">Todas</button><button class="chip${soloBajo ? " on" : ""}" data-b="1">Bajo stock · ${bajos().length}</button></div></div>
    <p class="muted" style="font-size:13px;margin-bottom:14px">Cambia la cantidad con − y +. Se guarda solo. Vacío = sin límite · 0 = agotada. Al marcar un pedido como pagado se descuenta automáticamente.</p>
    ${lista.length ? `<div class="inv">${lista.map(p => `
      <div class="inv-item"><img src="${esc(foto(p.img))}" alt="" onerror="this.style.visibility='hidden'"><div><b>${esc(nombrePrenda(p))}</b><p>${esc(colorDe(p))} · ${estTag(p.estado)}</p>
        <div class="inv-sizes">${(p.tallas || []).map((t, i) => `<div class="inv-size"><span>${esc(t.talla)}</span><div class="stepper${contada(t) && +t.stock === 0 ? " zero" : contada(t) && +t.stock < 5 ? " low" : ""}"><button data-iv="${p.id}" data-i="${i}" data-d="-1">−</button><input data-ivi="${p.id}" data-i="${i}" inputmode="numeric" value="${contada(t) ? t.stock : ""}" placeholder="—"><button data-iv="${p.id}" data-i="${i}" data-d="1">+</button></div></div>`).join("")}</div></div></div>`).join("")}</div>`
      : `<div class="empty"><b>${soloBajo ? "Todo bien de stock" : "No hay prendas"}</b>${soloBajo ? "Ninguna talla tiene menos de 5 unidades." : ""}</div>`}`;
  $$("[data-b]", v).forEach(b => b.onclick = () => { soloBajo = b.dataset.b === "1"; vInventario(v); });
  $$("[data-iv]", v).forEach(b => b.onclick = () => {
    const t = D.productos.find(x => x.id === b.dataset.iv).tallas[+b.dataset.i];
    t.stock = Math.max(0, (contada(t) ? +t.stock : 0) + +b.dataset.d);
    const inp = b.parentElement.querySelector("input"); inp.value = t.stock;
    b.parentElement.className = "stepper" + (t.stock === 0 ? " zero" : t.stock < 5 ? " low" : ""); cambio();
  });
  $$("[data-ivi]", v).forEach(inp => inp.onchange = () => {
    const t = D.productos.find(x => x.id === inp.dataset.ivi).tallas[+inp.dataset.i]; const vv = inp.value.replace(/\D/g, "");
    t.stock = vv === "" ? null : +vv; inp.value = vv; inp.parentElement.className = "stepper" + (contada(t) && t.stock === 0 ? " zero" : contada(t) && t.stock < 5 ? " low" : ""); cambio();
  });
}

/* ---------- Colecciones ---------- */
function vColecciones(v) {
  titulo("Agrupa tus prendas", "Colecciones");
  v.innerHTML = `
    <div class="toolbar"><p class="muted" style="flex:1;font-size:13.5px">Cada colección es un diseño (por ejemplo, el Hoodie It's Not Luck). Dentro van sus colores.</p><button class="btn-gold" id="nuevaCol">${ICON.plus}Nueva colección</button></div>
    <div class="olist">${D.lineas.map(l => { const n = D.productos.filter(p => p.line === l.id).length; return `
      <div class="order"><button class="order-head" data-l="${l.id}"><span class="ref">${esc((TIPOS.find(t => t[0] === l.type) || TIPOS[2])[1])}</span><span><b>${esc(l.name.es || l.name.en)}</b><small>“${esc(l.phrase || "")}”</small></span><span class="muted" style="font-size:13px">${n} prenda(s)</span><span>${ICON.back.replace("M15 5 8 12l7 7", "M9 5l7 7-7 7")}</span></button></div>`; }).join("") || `<div class="empty"><b>Sin colecciones</b>Crea la primera para empezar a subir prendas.</div>`}</div>`;
  $("#nuevaCol").onclick = () => editarColeccion(null);
  $$("[data-l]", v).forEach(b => b.onclick = () => editarColeccion(b.dataset.l));
}
function editarColeccion(id) {
  const orig = id ? linea(id) : null;
  const l = orig ? JSON.parse(JSON.stringify(orig)) : { id: "", type: "hoodie", name: { es: "", en: "", pt: "" }, phrase: "", desc: { es: "", en: "", pt: "" } };
  modal(`<h3>${orig ? "Editar colección" : "Nueva colección"}</h3><div class="form" style="margin-top:14px;grid-template-columns:1fr">
    <label class="fld"><span>Nombre</span><input id="cNom" value="${esc(l.name.es)}" placeholder="Ej. Hoodie It's Not Luck"></label>
    <label class="fld"><span>Tipo <small>(define la guía de tallas)</small></span><select id="cTipo">${TIPOS.map(([k, t]) => `<option value="${k}"${k === l.type ? " selected" : ""}>${t}</option>`).join("")}</select></label>
    <label class="fld"><span>Frase de la prenda</span><input id="cFrase" value="${esc(l.phrase)}" placeholder="It's not luck, it's God."></label>
    <label class="fld"><span>Descripción</span><textarea id="cDesc" placeholder="Tela, corte, detalles…">${esc(l.desc.es)}</textarea></label>
    <details class="more"><summary>En inglés y portugués (opcional)</summary><div class="form" style="grid-template-columns:1fr">
      <label class="fld"><span>Nombre en inglés</span><input id="cNomEn" value="${esc(l.name.en === l.name.es ? "" : l.name.en)}"></label>
      <label class="fld"><span>Descripción en inglés</span><textarea id="cDescEn">${esc(l.desc.en === l.desc.es ? "" : l.desc.en)}</textarea></label>
      <label class="fld"><span>Nombre en portugués</span><input id="cNomPt" value="${esc(l.name.pt === l.name.es ? "" : l.name.pt)}"></label>
      <label class="fld"><span>Descripción en portugués</span><textarea id="cDescPt">${esc(l.desc.pt === l.desc.es ? "" : l.desc.pt)}</textarea></label></div></details></div>
    <div class="modal-actions">${orig ? `<button class="btn-line danger" id="cDel">${ICON.trash}Eliminar</button>` : ""}<button class="btn-line" data-cerrar>Cancelar</button><button class="btn-gold" id="cOk">Guardar</button></div>`,
  close => {
    $("#cOk").onclick = () => {
      const es = $("#cNom").value.trim(); if (!es) return toast("Escribe el nombre", true);
      const d = $("#cDesc").value.trim();
      Object.assign(l, { type: $("#cTipo").value, phrase: $("#cFrase").value.trim(),
        name: { es, en: $("#cNomEn").value.trim() || es, pt: $("#cNomPt").value.trim() || es },
        desc: { es: d, en: $("#cDescEn").value.trim() || d, pt: $("#cDescPt").value.trim() || d } });
      if (orig) D.lineas[D.lineas.indexOf(orig)] = l; else { l.id = uid(es); D.lineas.push(l); }
      cambio(); close(); toast("Colección guardada"); pintar();
    };
    const del = $("#cDel");
    if (del) del.onclick = async () => {
      const n = D.productos.filter(p => p.line === l.id).length;
      if (n) { toast(`Tiene ${n} prenda(s). Muévelas a otra colección o elimínalas primero.`, true); return; }
      close(); if (!await confirmar("¿Eliminar la colección?", "No tiene prendas, así que no se pierde nada más.", "Eliminar", true)) return;
      D.lineas = D.lineas.filter(x => x.id !== l.id); cambio(); toast("Colección eliminada"); pintar();
    };
  });
}

/* ---------- Mi tienda ---------- */
function vTienda(v) {
  titulo("Datos de contacto", "Mi tienda");
  const c = D.config;
  v.innerHTML = `
    <div class="card"><h3>WhatsApp y redes</h3><div class="form">
      <label class="fld"><span>WhatsApp de pedidos <small>(con código de país, solo números)</small></span><input id="tWa" inputmode="numeric" value="${esc(c.whatsapp)}" placeholder="16147021402"><span class="help">Ej. Estados Unidos: 1 + número. Colombia: 57 + número.</span></label>
      <label class="fld"><span>Moneda</span><input id="tCur" value="${esc(c.currency || "USD")}" maxlength="5"></label>
      <label class="fld"><span>Usuario de Instagram</span><input id="tIg" value="${esc(c.instagram)}" placeholder="bloomed.bn"></label>
      <label class="fld"><span>Usuario de TikTok</span><input id="tTt" value="${esc(c.tiktok)}" placeholder="bloomedbyniky"></label>
    </div></div>
    <div class="card"><h3>Tallas de siempre</h3>
      <label class="fld"><span>Tallas separadas por coma</span><input id="tSizes" value="${esc((c.sizes || []).join(", "))}" placeholder="XS, S, M, L, XL, XXL"><span class="help">Son las que se ponen solas al crear una prenda nueva.</span></label></div>
    <div class="savebar"><a class="btn-line" href="https://wa.me/${esc(c.whatsapp)}" target="_blank" rel="noopener">${ICON.wa}Probar WhatsApp</a><button class="btn-gold" id="tOk">Guardar</button></div>`;
  $("#tOk").onclick = () => {
    let wa = $("#tWa").value.replace(/\D/g, ""); if (wa.length === 10) wa = "1" + wa; if (wa.length < 11) return toast("Revisa el número de WhatsApp (con código de país)", true);
    const sz = $("#tSizes").value.split(",").map(s => s.trim()).filter(Boolean); if (!sz.length) return toast("Escribe al menos una talla", true);
    Object.assign(c, { whatsapp: wa, currency: $("#tCur").value.trim().toUpperCase() || "USD", instagram: $("#tIg").value.trim().replace(/^@/, ""), tiktok: $("#tTt").value.trim().replace(/^@/, ""), sizes: sz });
    cambio(); toast("Datos guardados"); vTienda(v);
  };
}

/* ---------- Mi perfil ---------- */
async function vPerfil(v) {
  titulo("Tu cuenta", "Mi perfil");
  v.innerHTML = `
    <div class="hello"><img src="../img/marca/logo-perfil.webp" alt=""><div><h2>${esc(sesion.nombre)}</h2><p>@${esc(sesion.usuario)}</p></div></div>
    <div class="grid2">
      <div class="card"><h3>Cambiar mi PIN</h3><form id="fPin" class="form" style="grid-template-columns:1fr" autocomplete="off">
        <label class="fld"><span>PIN actual</span><input id="pA" type="password" inputmode="numeric" maxlength="8"></label>
        <label class="fld"><span>PIN nuevo (4 a 8 números)</span><input id="pN" type="password" inputmode="numeric" maxlength="8"></label>
        <label class="fld"><span>Repite el PIN nuevo</span><input id="pN2" type="password" inputmode="numeric" maxlength="8"></label>
        <button class="btn-gold">Cambiar PIN</button></form></div>
      <div class="card"><h3>Personas con acceso</h3><div id="usuarios"><p class="muted">Cargando…</p></div>
        <details class="more" style="margin-top:14px"><summary>Dar acceso a otra persona</summary><div class="form" style="grid-template-columns:1fr">
          <label class="fld"><span>Nombre</span><input id="uNom" placeholder="Ej. Juan"></label>
          <label class="fld"><span>Usuario <small>(sin espacios)</small></span><input id="uUsr" placeholder="juan"></label>
          <label class="fld"><span>PIN temporal</span><input id="uPin" inputmode="numeric" maxlength="8" placeholder="Lo cambia al entrar"></label>
          <button class="btn-gold sm" id="uOk">Crear acceso</button></div></details></div>
    </div>
    <div class="savebar"><button class="btn-line" id="salir2">${ICON.out}Cerrar sesión</button></div>`;
  $("#salir2").onclick = salir;
  $("#fPin").onsubmit = async e => {
    e.preventDefault(); const a = $("#pN").value;
    if (a !== $("#pN2").value) return toast("Los PIN nuevos no coinciden", true);
    try { await rpc("bl_cambiar_pin", { p_token: sesion.token, p_actual: $("#pA").value, p_nuevo: a }); toast("PIN cambiado"); e.target.reset(); } catch (er) { manejar(er); }
  };
  const lista = async () => {
    let us = []; try { us = await rpc("bl_usuarios", { p_token: sesion.token, p_accion: "listar", p_usuario: null, p_nombre: null, p_pin: null }); } catch (er) { return manejar(er); }
    $("#usuarios").innerHTML = `<table class="table"><tbody>${us.map(u => `<tr><td><b>${esc(u.nombre)}</b><br><span class="muted" style="font-size:12px">@${esc(u.usuario)}${u.debe_cambiar ? " · aún no crea su PIN" : ""}</span></td>
      <td style="text-align:right;white-space:nowrap">${u.usuario === sesion.usuario ? '<span class="tag gold">Tú</span>' : `<button class="icon-btn" data-ur="${esc(u.usuario)}" title="Reiniciar PIN">${ICON.copy}</button><button class="icon-btn" data-ub="${esc(u.usuario)}" title="Quitar acceso">${ICON.trash}</button>`}</td></tr>`).join("")}</tbody></table>`;
    $$("[data-ur]").forEach(b => b.onclick = () => modal(`<h3>Reiniciar PIN</h3><p>@${esc(b.dataset.ur)} entrará con este PIN temporal y tendrá que crear uno nuevo.</p><label class="fld" style="margin-top:14px"><span>PIN temporal</span><input id="rp" inputmode="numeric" maxlength="8"></label><div class="modal-actions"><button class="btn-line" data-cerrar>Cancelar</button><button class="btn-gold" id="rpOk">Reiniciar</button></div>`,
      close => { $("#rpOk").onclick = async () => { try { await rpc("bl_usuarios", { p_token: sesion.token, p_accion: "reiniciar", p_usuario: b.dataset.ur, p_nombre: null, p_pin: $("#rp").value }); close(); toast("PIN reiniciado"); lista(); } catch (er) { manejar(er); } }; }));
    $$("[data-ub]").forEach(b => b.onclick = async () => { if (!await confirmar("¿Quitar el acceso?", "@" + b.dataset.ub + " ya no podrá entrar al panel.", "Quitar", true)) return; try { await rpc("bl_usuarios", { p_token: sesion.token, p_accion: "borrar", p_usuario: b.dataset.ub, p_nombre: null, p_pin: null }); toast("Acceso quitado"); lista(); } catch (er) { manejar(er); } });
  };
  $("#uOk").onclick = async () => {
    try { await rpc("bl_usuarios", { p_token: sesion.token, p_accion: "crear", p_usuario: $("#uUsr").value || slug($("#uNom").value), p_nombre: $("#uNom").value, p_pin: $("#uPin").value }); toast("Acceso creado"); ["#uNom", "#uUsr", "#uPin"].forEach(s => { $(s).value = ""; }); lista(); } catch (er) { manejar(er); }
  };
  lista();
}

/* ---------- arranque ---------- */
window.addEventListener("beforeunload", e => { if (sucio) { guardar(); e.preventDefault(); e.returnValue = ""; } });
(async () => {
  if (!sesion) return mostrarEntrada();
  try { const y = await rpc("bl_yo", { p_token: sesion.token }); if (y.debe_cambiar) { guardarSesion(null); return mostrarEntrada(); } await abrirPanel(); }
  catch { guardarSesion(null); mostrarEntrada(); }
})();
