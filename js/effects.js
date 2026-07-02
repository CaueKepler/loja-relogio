/* ============================================================
   KRONOS — efeitos e interações de scroll
   Requer GSAP + ScrollTrigger (CDN no index.html).
   Tudo tem fallback: sem GSAP, o site continua funcional.
   ============================================================ */

/* ---------- Loader ---------- */
window.addEventListener("load", () => {
  setTimeout(() => document.getElementById("loader").classList.add("is-done"), 900);
});
// segurança: some mesmo se algum recurso travar
setTimeout(() => document.getElementById("loader").classList.add("is-done"), 3500);

/* ---------- Relógio em tempo real ---------- */
const clockDigits = document.getElementById("clockDigits");
function tickWatches() {
  const now = new Date();
  if (clockDigits) clockDigits.textContent = now.toLocaleTimeString("pt-BR");
  const ms = now.getMilliseconds();
  const s = now.getSeconds() + ms / 1000;
  const m = now.getMinutes() + s / 60;
  const h = (now.getHours() % 12) + m / 60;
  const rot = (el, deg) => (el.style.transform = `rotate(${deg}deg)`);
  document.querySelectorAll(".s-hand").forEach((el) => rot(el, s * 6));
  document.querySelectorAll(".m-hand").forEach((el) => rot(el, m * 6));
  document.querySelectorAll(".h-hand").forEach((el) => rot(el, h * 30));
  requestAnimationFrame(tickWatches);
}

/* ---------- Ticks dos mostradores (gerados) ---------- */
function buildTicks(groupSel, cx, cy, rOut, rIn) {
  const g = document.querySelector(groupSel);
  if (!g) return;
  let html = "";
  for (let i = 0; i < 60; i++) {
    const a = (Math.PI / 30) * i;
    const major = i % 5 === 0;
    const r1 = major ? rIn - 6 : rIn;
    const w = major ? 2.6 : 1;
    const x1 = cx + r1 * Math.sin(a), y1 = cy - r1 * Math.cos(a);
    const x2 = cx + rOut * Math.sin(a), y2 = cy - rOut * Math.cos(a);
    html += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke-width="${w}" opacity="${major ? 0.95 : 0.4}"/>`;
  }
  g.innerHTML = html;
}
tickWatches();

/* ---------- Cursor custom ---------- */
const dot = document.getElementById("cursorDot");
const ring = document.getElementById("cursorRing");
if (window.matchMedia("(hover: hover)").matches) {
  let rx = innerWidth / 2, ry = innerHeight / 2, tx = rx, ty = ry;
  document.addEventListener("mousemove", (e) => {
    tx = e.clientX; ty = e.clientY;
    dot.style.left = tx + "px"; dot.style.top = ty + "px";
  });
  (function follow() {
    rx += (tx - rx) * 0.16; ry += (ty - ry) * 0.16;
    ring.style.left = rx + "px"; ring.style.top = ry + "px";
    requestAnimationFrame(follow);
  })();
  document.addEventListener("mouseover", (e) => {
    ring.classList.toggle("is-hover", !!e.target.closest("a, button, .card, [data-hover]"));
  });
}

/* ---------- Spotlight que segue o mouse no hero ---------- */
const hero = document.getElementById("hero");
hero.addEventListener("mousemove", (e) => {
  const r = hero.getBoundingClientRect();
  hero.querySelector(".hero__spotlight").style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
  hero.querySelector(".hero__spotlight").style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
});

/* ---------- Header + barra de progresso ---------- */
const header = document.getElementById("header");
const progress = document.getElementById("scrollProgress");
window.addEventListener("scroll", () => {
  header.classList.toggle("is-scrolled", scrollY > 40);
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = (scrollY / max) * 100 + "%";
}, { passive: true });

/* ---------- Contadores ---------- */
const counters = document.querySelectorAll("[data-count]");
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    io.unobserve(entry.target);
    const el = entry.target, target = +el.dataset.count, t0 = performance.now();
    (function step(t) {
      const p = Math.min((t - t0) / 1400, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  });
}, { threshold: 0.6 });
counters.forEach((el) => io.observe(el));

/* ---------- Tilt 3D nos cards ---------- */
function bindTilt() {
  if (!window.matchMedia("(hover: hover)").matches) return;
  document.querySelectorAll(".card").forEach((card) => {
    if (card._tilt) return;
    card._tilt = true;
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `rotateY(${px * 10}deg) rotateX(${-py * 8}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => (card.style.transform = ""));
  });
}
bindTilt();
// re-aplica se o catálogo for re-renderizado
new MutationObserver(bindTilt).observe(document.getElementById("productGrid"), { childList: true });

/* ---------- Animações GSAP ---------- */
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);

  // Hero: entrada
  gsap.from("#heroWatch", { x: 70, opacity: 0, duration: 1.3, ease: "power3.out", delay: 1 });
  gsap.from(".hero__copy > *", { y: 30, opacity: 0, stagger: 0.12, duration: 0.9, ease: "power3.out", delay: 1.3 });

  // Hero: parallax ao rolar (texto gigante e relógio em velocidades diferentes)
  gsap.to("#bigtype", {
    yPercent: 60, opacity: 0.2, ease: "none",
    scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true }
  });
  gsap.to("#heroWatch", {
    yPercent: 14, ease: "none",
    scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true }
  });

  // Showcase: seção pinada — relógio cresce e features surgem em sequência
  const mm = gsap.matchMedia();
  mm.add("(min-width: 761px)", () => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: "#showcasePin",
        start: "top top",
        end: "+=2400",
        scrub: 0.6,
        pin: true
      }
    });
    tl.from("#showcaseWatch", { scale: 0.55, opacity: 0, rotate: -18, duration: 1 })
      .from(".feature--1", { x: -80, opacity: 0, duration: 0.6 })
      .from(".feature--2", { x: 80, opacity: 0, duration: 0.6 })
      .from(".feature--3", { x: -80, opacity: 0, duration: 0.6 })
      .from(".feature--4", { x: 80, opacity: 0, duration: 0.6 })
      .to({}, { duration: 0.5 }); // respiro no fim
  });
  mm.add("(max-width: 760px)", () => {
    gsap.set(".feature", { opacity: 1 });
    gsap.from(".feature", {
      y: 30, opacity: 0, stagger: 0.15,
      scrollTrigger: { trigger: ".showcase__stage", start: "top 75%" }
    });
  });

  // Cards do catálogo: reveal em cascata
  ScrollTrigger.batch(".card", {
    start: "top 88%",
    once: true,
    onEnter: (batch) => gsap.from(batch, { y: 60, opacity: 0, stagger: 0.1, duration: 0.8, ease: "power3.out" })
  });

  // Reveals genéricos
  gsap.utils.toArray("[data-reveal]").forEach((el) => {
    gsap.from(el, {
      y: 40, opacity: 0, duration: 0.9, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 85%", once: true }
    });
  });
} else {
  // Fallback sem GSAP: garante que nada fique invisível
  document.querySelectorAll(".feature").forEach((el) => (el.style.opacity = 1));
}
