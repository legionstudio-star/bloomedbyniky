/* Bloomed by Niky · datos editables de la tienda
   - Para cambiar el WhatsApp, el Instagram o el TikTok: CONFIG.
   - Para agregar una prenda: copia un objeto de PRODUCTS y cambia sus datos.
   - Precios en dólares (USD). Fotos reales en img/real. */

window.CONFIG = {
  brand: "Bloomed by Niky",
  instagram: "bloomed.bn",
  tiktok: "bloomedbyniky",
  whatsapp: "16147021402", // WhatsApp de Niky (EE. UU.)
  currency: "USD",
  sizes: ["XS", "S", "M", "L", "XL", "XXL"],
};

/* Cada prenda: id, colección, nombre por idioma, precio, color (nombre + muestra),
   foto en percha (img = espalda), foto de frente (frente) y fotos en modelo (ella / el).
   Fotos REALES del 12-dic-2026 (material/real-12dic). */
window.PRODUCTS = [
  {
    id: "notluck-black", line: "notluck", type: "hoodie", price: 80, badge: "limited",
    color: { es: "Negro", en: "Black", pt: "Preto" }, swatch: "#26252c",
    img: "img/real/percha-black.webp", frente: "img/real/hoodie-black-front.webp", ella: "img/real/modelo-black-01.webp", el: "img/real/hombre-black.webp",
  },
  {
    id: "notluck-lightblue", line: "notluck", type: "hoodie", price: 80, badge: "limited",
    color: { es: "Azul claro", en: "Light Blue", pt: "Azul-claro" }, swatch: "#455b84",
    img: "img/real/percha-blue.webp", frente: "img/real/hoodie-blue-front.webp", ella: "img/real/modelo-blue.webp", el: "img/real/hombre-blue.webp",
  },
  {
    id: "notluck-coffee", line: "notluck", type: "hoodie", price: 80, badge: "limited",
    color: { es: "Café", en: "Coffee Brown", pt: "Café" }, swatch: "#8d7850",
    img: "img/real/percha-coffee.webp", frente: "img/real/hoodie-coffee-front.webp", ella: "img/real/modelo-coffee.webp", el: "img/real/hombre-coffee.webp",
  },
  {
    id: "notluck-green", line: "notluck", type: "hoodie", price: 80, badge: "limited",
    color: { es: "Verde oscuro", en: "Dark Green", pt: "Verde-escuro" }, swatch: "#548374",
    img: "img/real/percha-green.webp", frente: "img/real/hoodie-green-front.webp", ella: "img/real/modelo-green.webp", el: "img/real/hombre-green.webp",
  },
  {
    id: "notluck-pink", line: "notluck", type: "hoodie", price: 80, badge: "limited",
    color: { es: "Rosado", en: "Pink", pt: "Rosa" }, swatch: "#e35f77",
    img: "img/real/percha-pink.webp", frente: "img/real/hoodie-pink-front.webp", ella: "img/real/modelo-pink.webp", el: "img/real/hombre-pink.webp",
  },
];

/* Lookbook: fotos reales de la modelo (12-dic). prod = prenda que se abre al tocarla. */
window.LOOKBOOK = [1, 2, 3, 10, 4, 7, 9, 5, 6, 8].map(function (n) {
  return { img: "img/real/modelo-black-" + (n < 10 ? "0" : "") + n + ".webp", prod: "notluck-black" };
});
/* Los demás colores puestos en la misma modelo (hechos con Gemini a partir de las fotos reales, 15-dic) */
window.LOOKBOOK.splice(2, 0, { img: "img/real/modelo-pink.webp", prod: "notluck-pink" }, { img: "img/real/modelo-blue.webp", prod: "notluck-lightblue" });
window.LOOKBOOK.splice(6, 0, { img: "img/real/modelo-green.webp", prod: "notluck-green" }, { img: "img/real/modelo-coffee.webp", prod: "notluck-coffee" });
/* Modelo hombre, mismos 5 colores (Gemini, 16-dic) */
[["black","notluck-black",1],["pink","notluck-pink",4],["blue","notluck-lightblue",7],["green","notluck-green",10],["coffee","notluck-coffee",13]].forEach(function (h) {
  window.LOOKBOOK.splice(h[2], 0, { img: "img/real/hombre-" + h[0] + ".webp", prod: h[1] });
});

window.LINES = {
  notluck: {
    name: { es: "Hoodie It's Not Luck", en: "It's Not Luck Hoodie", pt: "Moletom It's Not Luck" },
    phrase: "It's not luck, it's God.",
    desc: {
      es: "100 % algodón pesado de 400 GSM, con lavado vintage y corte oversize unisex. La frase en la espalda y el monograma BN en el pecho.",
      en: "100% heavyweight cotton, 400 GSM, with a vintage wash and a unisex oversized fit. The phrase across the back, the BN monogram on the chest.",
      pt: "100% algodão pesado de 400 GSM, com lavagem vintage e modelagem oversized unissex. A frase nas costas e o monograma BN no peito.",
    },
  },
  purpose: {
    name: { es: "Camiseta Purpose", en: "Purpose Tee", pt: "Camiseta Purpose" },
    phrase: "More than clothing. A purpose.",
    desc: {
      es: "Camiseta pesada de corte amplio, con una cruz fina y la frase de la marca en la espalda.",
      en: "Heavyweight boxy tee with a fine cross and the brand phrase on the back.",
      pt: "Camiseta pesada de modelagem ampla, com uma cruz fina e a frase da marca nas costas.",
    },
  },
};
