// main.js — small interactions: mobile nav, scroll reveals, contact form.

// Year in footer (footer removed — guard in case it's absent)
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Mobile nav toggle
const nav = document.querySelector(".nav");
const burger = document.querySelector(".nav__burger");
burger.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  burger.setAttribute("aria-expanded", String(open));
});
// Close menu after tapping a link
document.querySelectorAll(".nav__links a").forEach((a) =>
  a.addEventListener("click", () => nav.classList.remove("open"))
);

// Respect users who prefer less motion
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Scroll reveal
const revealEls = document.querySelectorAll(".block, .hero");
revealEls.forEach((el) => el.classList.add("reveal"));
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  },
  { threshold: 0.08 }
);
revealEls.forEach((el) => io.observe(el));

// ---------- Cursor-following glow ----------
const glow = document.querySelector(".cursor-glow");
if (glow && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
  let gx = window.innerWidth / 2, gy = window.innerHeight / 2;
  let tx = gx, ty = gy;
  window.addEventListener("mousemove", (e) => {
    tx = e.clientX; ty = e.clientY;
    glow.style.opacity = "1";
  });
  (function loop() {
    gx += (tx - gx) * 0.12;
    gy += (ty - gy) * 0.12;
    glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
    requestAnimationFrame(loop);
  })();
}

// ---------- 3D tilt on project cards ----------
if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
  document.querySelectorAll(".proj").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform =
        `translateY(-4px) perspective(800px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg)`;
    });
    card.addEventListener("mouseleave", () => { card.style.transform = ""; });
  });

  // Magnetic buttons
  document.querySelectorAll(".btn").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      const mx = e.clientX - r.left - r.width / 2;
      const my = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${mx * 0.18}px, ${my * 0.28}px)`;
    });
    btn.addEventListener("mouseleave", () => { btn.style.transform = ""; });
  });
}

// ---------- Animated stat counters ----------
const counters = document.querySelectorAll(".stat__num[data-count]");
const countIo = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || "";
    if (reduceMotion) { el.textContent = target + suffix; countIo.unobserve(el); return; }
    const dur = 1300;
    const start = performance.now();
    (function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3); // ease-out cubic
      el.textContent = Math.round(target * eased) + (p === 1 ? suffix : "");
      if (p < 1) requestAnimationFrame(tick);
    })(start);
    countIo.unobserve(el);
  });
}, { threshold: 0.6 });
counters.forEach((c) => countIo.observe(c));

// ---------- Active section in nav ----------
const navLinks = [...document.querySelectorAll('.nav__links a[href^="#"]')];
const sections = navLinks
  .map((a) => document.querySelector(a.getAttribute("href")))
  .filter(Boolean);
const navIo = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const id = "#" + e.target.id;
    navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === id));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
sections.forEach((s) => navIo.observe(s));

// Contact form — submits to Formspree (works on static hosting like GitHub Pages)
// 1. Create a free form at https://formspree.io  2. Paste its endpoint below.
const FORMSPREE_ENDPOINT = "https://formspree.io/f/xqevdvdv";

const form = document.getElementById("contactForm");
const statusEl = document.getElementById("formStatus");
const submitBtn = document.getElementById("submitBtn");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  statusEl.className = "form__status";
  statusEl.textContent = "";

  const payload = {
    name: form.name.value.trim(),
    email: form.email.value.trim(),
    message: form.message.value.trim(),
  };

  if (!payload.name || !payload.email || !payload.message) {
    statusEl.classList.add("err");
    statusEl.textContent = "Please fill in all three fields.";
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Sending…";

  try {
    const res = await fetch(FORMSPREE_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      statusEl.classList.add("ok");
      statusEl.textContent = "Thanks — your message has been sent.";
      form.reset();
    } else {
      const data = await res.json().catch(() => ({}));
      statusEl.classList.add("err");
      statusEl.textContent =
        (data.errors && data.errors[0] && data.errors[0].message) ||
        "Couldn't send. Please try again.";
    }
  } catch {
    statusEl.classList.add("err");
    statusEl.textContent = "Network error — please try again.";
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Send message";
  }
});
