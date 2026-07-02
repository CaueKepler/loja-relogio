/* ============================================================
   CATÁLOGO ARKON
   - stock: quantidade disponível (0 = esgotado)
   - compareAt: preço "de" riscado (null = sem promoção)
   - img: foto real em img/ | fallback: SVG usado se a foto faltar
   ============================================================ */

const COLLECTIONS = [
  { id: "apex", name: "APEX", tagline: "Esqueletizado. O movimento à vista, como deve ser." }
];

const PRODUCTS = [
  {
    id: "ak-01", collection: "apex",
    name: "ARKON APEX: SILVER",
    price: 549.90, compareAt: 699.90, stock: 6,
    img: "img/arkon-silver.jpg", fallback: "img/watch-3.svg",
    desc: "Caixa octogonal em aço escovado com mostrador esqueletizado. Cada engrenagem trabalhando à vista, sobre pulseira de borracha premium.",
    specs: { Caixa: "Aço inox octogonal 42 mm", Pulseira: "Borracha FKM preta", Movimento: "Automático esqueletizado", Vidro: "Mineral endurecido", Resistencia: "5 ATM" }
  },
  {
    id: "ak-02", collection: "apex",
    name: "ARKON APEX: PHANTOM",
    price: 579.90, compareAt: 739.90, stock: 4,
    img: "img/arkon-phantom.jpg", fallback: "img/watch-1.svg",
    desc: "All black. Caixa com tratamento PVD preto e movimento esqueletizado em contraste prata. Discrição com presença.",
    specs: { Caixa: "Aço PVD black 42 mm", Pulseira: "Borracha FKM preta", Movimento: "Automático esqueletizado", Vidro: "Mineral endurecido", Resistencia: "5 ATM" }
  },
  {
    id: "ak-03", collection: "apex",
    name: "ARKON APEX: STEEL",
    price: 629.90, compareAt: 799.90, stock: 3,
    img: "img/arkon-steel.jpg", fallback: "img/watch-2.svg",
    desc: "Versão integral em aço: caixa e bracelete escovados em peça única visual. O topo da linha APEX.",
    specs: { Caixa: "Aço inox octogonal 42 mm", Pulseira: "Bracelete de aço integrado", Movimento: "Automático esqueletizado", Vidro: "Mineral endurecido", Resistencia: "5 ATM" }
  }
];

/* Parcelamento exibido no site (ex.: 3x sem juros) */
const INSTALLMENTS = 3;
