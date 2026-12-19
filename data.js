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

/* Lookbook "Shop the Look" (18-dic): modelos recortados sin fondo (img/look, _look_recorte.py). prod = prenda que se abre. */
window.LOOKBOOK = [
  ["modelo-black-02", "notluck-black"], ["hombre-black", "notluck-black"], ["modelo-pink", "notluck-pink"],
  ["modelo-black-09", "notluck-black"], ["hombre-blue", "notluck-lightblue"], ["modelo-green", "notluck-green"],
  ["modelo-black-01", "notluck-black"], ["hombre-coffee", "notluck-coffee"], ["modelo-blue", "notluck-lightblue"],
  ["modelo-black-03", "notluck-black"], ["hombre-pink", "notluck-pink"], ["modelo-coffee", "notluck-coffee"],
].map(function (x) { return { img: "img/look/" + x[0] + ".webp", prod: x[1] }; });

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
