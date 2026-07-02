/* ============================================================
   KRONOS — lógica da loja
   Coleções em carrossel, quick-add, modal, carrinho c/ estoque.
   INTEGRAÇÃO FUTURA (Nuvemshop/Shopify): ver checkout() no fim.
   ============================================================ */

const fmt = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const byId = (id) => document.getElementById(id);

let cart = JSON.parse(localStorage.getItem("arkon_cart") || "{}"); // { productId: qty }

/* ---------- Helpers de preço/estoque ---------- */
function priceBlock(p, big = false) {
  const cls = big ? "price price--big" : "price";
  const compare = p.compareAt ? `<s class="price__old">${fmt(p.compareAt)}</s>` : "";
  const inst = `<span class="price__inst">ou ${INSTALLMENTS}x de ${fmt(p.price / INSTALLMENTS)} sem juros</span>`;
  return `<div class="${cls}">${compare}<strong class="price__now">${fmt(p.price)}</strong>${inst}</div>`;
}

function stockLabel(p) {
  if (p.stock === 0) return '<span class="card__stock card__stock--out">Esgotado</span>';
  if (p.stock <= 3) return `<span class="card__stock card__stock--low">Últimas ${p.stock} un.</span>`;
  return `<span class="card__stock">Em estoque</span>`;
}

function discountBadge(p) {
  if (!p.compareAt) return "";
  const off = Math.round((1 - p.price / p.compareAt) * 100);
  return `<span class="card__badge">-${off}%</span>`;
}

/* ---------- Catálogo por coleções ---------- */
function cardHTML(p) {
  return `
    <article class="card ${p.stock === 0 ? "card--out" : ""}" data-id="${p.id}">
      <div class="card__img">
        ${discountBadge(p)}
        <img src="${p.img}" alt="${p.name}" loading="lazy" onerror="this.onerror=null;this.src='${p.fallback || p.img}';this.classList.add('is-fallback-img')" />
        ${p.stock > 0 ? `<button class="card__quickadd" data-quickadd="${p.id}" data-hover>+ Adicionar</button>` : ""}
      </div>
      <div class="card__body">
        <h3 class="card__name">${p.name}</h3>
        ${priceBlock(p)}
        <div class="card__meta">${stockLabel(p)}</div>
      </div>
    </article>`;
}

function renderCatalog() {
  const grid = byId("productGrid");
  grid.innerHTML = COLLECTIONS.map((c) => {
    const items = PRODUCTS.filter((p) => p.collection === c.id);
    if (!items.length) return "";
    return `
      <div class="collection" id="col-${c.id}">
        <div class="collection__head" data-reveal>
          <div>
            <h3 class="collection__name">${c.name}</h3>
            <p class="collection__tagline">${c.tagline}</p>
          </div>
          <div class="collection__arrows">
            <button class="arrow" data-arrow="-1" data-col="${c.id}" aria-label="Anterior" data-hover>&larr;</button>
            <button class="arrow" data-arrow="1" data-col="${c.id}" aria-label="Próximo" data-hover>&rarr;</button>
          </div>
        </div>
        <div class="carousel" data-carousel="${c.id}">
          ${items.map(cardHTML).join("")}
        </div>
      </div>`;
  }).join("");

  byId("productTotal").textContent = `${PRODUCTS.length} modelos · ${COLLECTIONS.length} coleções`;

  // clique no card abre modal (exceto quick-add)
  grid.querySelectorAll(".card").forEach((el) =>
    el.addEventListener("click", (e) => {
      if (e.target.closest("[data-quickadd]")) return;
      openProduct(el.dataset.id);
    })
  );
  // quick-add direto pro carrinho
  grid.querySelectorAll("[data-quickadd]").forEach((btn) =>
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      addToCart(btn.dataset.quickadd, 1);
    })
  );
  // setas do carrossel
  grid.querySelectorAll(".arrow").forEach((btn) =>
    btn.addEventListener("click", () => {
      const track = grid.querySelector(`[data-carousel="${btn.dataset.col}"]`);
      const card = track.querySelector(".card");
      const step = (card ? card.offsetWidth + 20 : 300) * +btn.dataset.arrow;
      track.scrollBy({ left: step, behavior: "smooth" });
    })
  );
}

/* ---------- Modal de produto ---------- */
let modalQty = 1;

function openProduct(id) {
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p) return;
  modalQty = 1;
  const specs = Object.entries(p.specs)
    .map(([k, v]) => `<li><strong>${k.replace("Resistencia", "Resistência")}:</strong> ${v}</li>`).join("");

  byId("modalBody").innerHTML = `
    <div class="modal__img"><img src="${p.img}" alt="${p.name}" onerror="this.onerror=null;this.src='${p.fallback || p.img}';this.classList.add('is-fallback-img')" /></div>
    <div class="modal__info">
      <p class="modal__collection">COLEÇÃO ${COLLECTIONS.find((c) => c.id === p.collection)?.name || ""}</p>
      <h3 class="modal__name">${p.name}</h3>
      <p class="modal__desc">${p.desc}</p>
      <ul class="modal__specs">${specs}</ul>
      ${priceBlock(p, true)}
      <p class="modal__stock">${p.stock > 0 ? p.stock + " unidades disponíveis" : "Produto esgotado"}</p>
      ${p.stock > 0 ? `
        <div class="qty">
          <button id="qtyMinus" aria-label="Diminuir">−</button>
          <span id="qtyValue">1</span>
          <button id="qtyPlus" aria-label="Aumentar">+</button>
        </div>
        <button class="btn btn--primary btn--block" id="addToCart" data-hover>Adicionar ao carrinho</button>
      ` : `<button class="btn btn--ghost btn--block" disabled>Indisponível</button>`}
    </div>`;

  byId("productOverlay").hidden = false;
  document.body.style.overflow = "hidden";

  if (p.stock > 0) {
    byId("qtyMinus").onclick = () => updateModalQty(-1, p);
    byId("qtyPlus").onclick = () => updateModalQty(1, p);
    byId("addToCart").onclick = () => { addToCart(p.id, modalQty); closeOverlays(); };
  }
}

function updateModalQty(delta, p) {
  const inCart = cart[p.id] || 0;
  const max = p.stock - inCart;
  modalQty = Math.min(Math.max(1, modalQty + delta), Math.max(1, max));
  byId("qtyValue").textContent = modalQty;
}

/* ---------- Carrinho ---------- */
function saveCart() { localStorage.setItem("arkon_cart", JSON.stringify(cart)); }

function addToCart(id, qty) {
  const p = PRODUCTS.find((x) => x.id === id);
  const current = cart[id] || 0;
  if (current + qty > p.stock) {
    toast(`Só temos ${p.stock} un. de ${p.name}.`);
    cart[id] = p.stock;
  } else {
    cart[id] = current + qty;
    toast(`${p.name} adicionado ao carrinho.`);
  }
  saveCart();
  renderCart();
  bumpCart();
}

function bumpCart() {
  const btn = byId("cartBtn");
  btn.classList.remove("is-bump");
  void btn.offsetWidth; // reinicia animação
  btn.classList.add("is-bump");
}

function setCartQty(id, qty) {
  const p = PRODUCTS.find((x) => x.id === id);
  if (qty <= 0) { delete cart[id]; }
  else { cart[id] = Math.min(qty, p.stock); }
  saveCart();
  renderCart();
}

function renderCart() {
  const entries = Object.entries(cart).filter(([id]) => PRODUCTS.some((p) => p.id === id));
  const count = entries.reduce((s, [, q]) => s + q, 0);
  byId("cartCount").textContent = count;

  if (entries.length === 0) {
    byId("cartItems").innerHTML = '<p class="drawer__empty">Seu carrinho está vazio.</p>';
    byId("cartTotal").textContent = fmt(0);
    byId("checkoutBtn").disabled = true;
    return;
  }

  let total = 0;
  byId("cartItems").innerHTML = entries.map(([id, qty]) => {
    const p = PRODUCTS.find((x) => x.id === id);
    total += p.price * qty;
    return `
      <div class="cart-item">
        <div class="cart-item__img"><img src="${p.img}" alt="${p.name}" onerror="this.onerror=null;this.src='${p.fallback || p.img}'" /></div>
        <div class="cart-item__info">
          <p class="cart-item__name">${p.name}</p>
          <p class="cart-item__price">${fmt(p.price)} un.</p>
          <div class="cart-item__controls">
            <div class="qty">
              <button data-action="minus" data-id="${id}">−</button>
              <span>${qty}</span>
              <button data-action="plus" data-id="${id}">+</button>
            </div>
            <button class="cart-item__remove" data-action="remove" data-id="${id}">remover</button>
          </div>
        </div>
      </div>`;
  }).join("");

  byId("cartTotal").textContent = fmt(total);
  byId("checkoutBtn").disabled = false;

  byId("cartItems").querySelectorAll("button").forEach((btn) => {
    const { action, id } = btn.dataset;
    btn.onclick = () => {
      const qty = cart[id] || 0;
      if (action === "minus") setCartQty(id, qty - 1);
      if (action === "plus") setCartQty(id, qty + 1);
      if (action === "remove") setCartQty(id, 0);
    };
  });
}

/* ---------- Checkout (placeholder de integração) ---------- */
function checkout() {
  /* =========================================================
     AQUI entra a integração com a plataforma de pagamento.
     Opção A — Nuvemshop/Shopify como loja completa:
       este front vira o tema da plataforma (checkout nativo).
     Opção B — Este site + link de checkout:
       window.location.href = SEU_LINK_DE_CHECKOUT;
     ========================================================= */
  toast("Checkout em construção — integração com a plataforma de pagamento.");
}

/* ---------- Newsletter (placeholder) ---------- */
function bindNewsletter() {
  const form = byId("newsletterForm");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    /* Integração futura: Mailchimp, Klaviyo, ou a própria plataforma */
    toast("E-mail cadastrado! Você receberá nossas ofertas.");
    form.reset();
  });
}

/* ---------- UI geral ---------- */
function toast(msg) {
  const t = byId("toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(t._timer);
  t._timer = setTimeout(() => (t.hidden = true), 2600);
}

function closeOverlays() {
  byId("productOverlay").hidden = true;
  byId("cartOverlay").hidden = true;
  document.body.style.overflow = "";
}

byId("cartBtn").onclick = () => { renderCart(); byId("cartOverlay").hidden = false; document.body.style.overflow = "hidden"; };
byId("modalClose").onclick = closeOverlays;
byId("cartClose").onclick = closeOverlays;
byId("checkoutBtn").onclick = checkout;
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeOverlays(); });
[byId("productOverlay"), byId("cartOverlay")].forEach((ov) =>
  ov.addEventListener("click", (e) => { if (e.target === ov) closeOverlays(); })
);

renderCatalog();
renderCart();
bindNewsletter();
