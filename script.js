/* =========================================================
   Roshan M Thomas: site behaviour
   Everything here is progressive enhancement: the page is complete
   without JavaScript, and motion is skipped for reduced-motion users.
   ========================================================= */
const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/* ================= THEME TOGGLE (View Transitions) ================= */
// The initial theme is set by an inline script in <head> to avoid a flash.
// Where the View Transitions API exists, the new theme spreads out from the
// button as a growing circle; elsewhere it switches instantly.
const themeToggle = document.getElementById("themeToggle");

function syncThemeButton() {
  const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  const next = current === "light" ? "dark" : "light";
  themeToggle.setAttribute("aria-label", `Switch to ${next} theme`);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = current === "dark" ? "#1b2328" : "#e3e5df";
}

function applyTheme(next) {
  root.setAttribute("data-theme", next);
  try { localStorage.setItem("theme", next); } catch (e) { /* private mode */ }
  syncThemeButton();
}

themeToggle.addEventListener("click", (e) => {
  const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
  if (!document.startViewTransition || reduceMotion) {
    applyTheme(next);
    return;
  }
  const r = themeToggle.getBoundingClientRect();
  const x = e.clientX || r.left + r.width / 2;
  const y = e.clientY || r.top + r.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const t = document.startViewTransition(() => applyTheme(next));
  t.ready.then(() => {
    root.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 650, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" }
    );
  });
});
syncThemeButton();

/* ================= MOBILE MENU ================= */
const menuToggle = document.getElementById("menuToggle");
const siteNav = document.getElementById("siteNav");

function setMenu(open) {
  siteNav.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

menuToggle.addEventListener("click", () => {
  setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
});
siteNav.addEventListener("click", (e) => {
  if (e.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && siteNav.classList.contains("open")) {
    setMenu(false);
    menuToggle.focus();
  }
});

/* ================= HERO HEADLINE: word-by-word rise ================= */
const heroTitle = document.querySelector(".hero-title");
if (heroTitle) {
  // Keep the sentence for assistive tech; animate decorative copies of the words.
  heroTitle.setAttribute("aria-label", heroTitle.textContent.replace(/\s+/g, " ").trim());
  let i = 0;
  [...heroTitle.childNodes].forEach((child) => {
    if (child.nodeType !== Node.TEXT_NODE) return;
    const frag = document.createDocumentFragment();
    child.textContent.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { frag.append(" "); return; }
      const w = document.createElement("span");
      w.className = "w";
      w.setAttribute("aria-hidden", "true");
      const inner = document.createElement("span");
      inner.textContent = part;
      inner.style.setProperty("--i", i++);
      w.append(inner);
      frag.append(w);
    });
    child.replaceWith(frag);
  });
}

/* ================= TOP BAR: shadow, scroll progress ================= */
const topbar = document.querySelector(".topbar");
const progressBar = document.getElementById("progressBar");
// Browsers with scroll-driven animations drive the bar in CSS; the rest use this.
const cssScrollTimeline = window.CSS && CSS.supports("animation-timeline: scroll()");

/* ================= WORK RAIL: fills as you read ================= */
const rail = document.querySelector(".rail");
function updateRail() {
  if (!rail) return;
  const r = rail.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, (innerHeight * 0.55 - r.top) / r.height));
  rail.style.setProperty("--fill", p.toFixed(4));
}

let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    topbar.classList.toggle("scrolled", scrollY > 8);
    if (!cssScrollTimeline || reduceMotion) {
      const max = document.documentElement.scrollHeight - innerHeight;
      progressBar.style.setProperty("--scroll", max > 0 ? (scrollY / max).toFixed(4) : 0);
    }
    updateRail();
    ticking = false;
  });
}
addEventListener("scroll", onScroll, { passive: true });

/* ================= TEXT DECODE: headings resolve like an incoming signal ================= */
const GLYPHS = "01<>/\\=+*#%";
function decode(el) {
  if (!el || el.dataset.decoded) return;
  el.dataset.decoded = "1";
  const final = el.textContent;
  el.setAttribute("aria-label", final);
  const start = performance.now();
  const frame = (now) => {
    const t = Math.min(1, (now - start) / 700);
    const settled = Math.floor(final.length * t);
    let out = final.slice(0, settled);
    for (let k = settled; k < final.length; k++) {
      out += final[k] === " " ? " " : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    }
    el.textContent = out;
    if (t < 1) requestAnimationFrame(frame);
    else { el.textContent = final; el.removeAttribute("aria-label"); }
  };
  requestAnimationFrame(frame);
}

/* ================= RESULTS: numbers count up ================= */
function countUp() {
  document.querySelectorAll(".count").forEach((el) => {
    const to = Number(el.dataset.to);
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / 1600);
      el.textContent = Math.round(to * (1 - Math.pow(1 - t, 4)));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

/* ================= SCROLL REVEALS ================= */
const revealTargets = [
  ...document.querySelectorAll(".split-head, .job, .project, .skills > div, .creds > div, .contact h2, .contact-lead, .contact-mail, .contact-links")
];
document.querySelectorAll(".skills > div").forEach((el, n) => el.style.setProperty("--d", `${n * 0.05}s`));
const meters = document.querySelector(".meters");

if ("IntersectionObserver" in window && !reduceMotion) {
  revealTargets.forEach((el) => el.classList.add("reveal"));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add("in");
      if (el.matches(".split-head")) decode(el.querySelector("h2"));
      if (el === meters) countUp();
      io.unobserve(el);
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.1 });
  revealTargets.forEach((el) => io.observe(el));
  if (meters) io.observe(meters);
} else {
  revealTargets.forEach((el) => el.classList.add("in"));
  if (meters) meters.classList.add("in");
}

/* ================= TRACE: end point + hover readout ================= */
const tracePlot = document.querySelector(".trace-plot");
const tracePath = document.querySelector(".trace-line");
const tracePulse = document.querySelector(".trace-pulse");
const readout = document.querySelector(".trace-readout");

function placePulse() {
  if (!tracePath || !tracePulse) return;
  const svg = tracePath.ownerSVGElement;
  const end = tracePath.getPointAtLength(tracePath.getTotalLength());
  const box = svg.getBoundingClientRect();
  tracePulse.style.top = `${(end.y / svg.viewBox.baseVal.height) * box.height - 6}px`;
}
placePulse();
addEventListener("resize", () => { placePulse(); updateRail(); });

// The trace runs from Aug 2021 (month 0) to Dec 2026 (month 64).
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ERAS = [
  { from: 0, name: "UST Global", role: "Data Engineer and IoT Developer" },
  { from: 38, name: "Accenture", role: "Data Engineer and IoT Analyst" },
  { from: 56, name: "ChargePoint", role: "Senior IoT Operations Engineer" }
];

if (tracePlot && readout && finePointer) {
  const svg = tracePath.ownerSVGElement;
  const tagTitle = readout.querySelector(".ro-tag strong");
  const tagBody = readout.querySelector(".ro-tag span");
  const marks = svg.querySelectorAll(".trace-marks line");

  tracePlot.addEventListener("pointermove", (e) => {
    const box = svg.getBoundingClientRect();
    const x = Math.min(box.width, Math.max(0, e.clientX - box.left));
    const m = Math.round((x / box.width) * 64);
    const eraIndex = ERAS.reduce((acc, era, n) => (m >= era.from ? n : acc), 0);
    const era = ERAS[eraIndex];
    const abs = 7 + m;
    tagTitle.textContent = `${MONTHS[abs % 12]} ${2021 + Math.floor(abs / 12)}`;
    tagBody.textContent = `${era.name}, ${era.role}`;
    readout.style.transform = `translateX(${x}px)`;
    readout.classList.toggle("flip", x > box.width * 0.62);
    marks.forEach((line, n) => line.classList.toggle("on", n === eraIndex));
    tracePlot.classList.add("reading");
  });
  tracePlot.addEventListener("pointerleave", () => {
    tracePlot.classList.remove("reading");
    marks.forEach((line) => line.classList.remove("on"));
  });
}

/* ================= ACTIVE SECTION IN NAV ================= */
const navLinks = [...document.querySelectorAll(".site-nav a")];
if ("IntersectionObserver" in window) {
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((a) => {
        const on = a.getAttribute("href") === `#${entry.target.id}`;
        a.classList.toggle("active", on);
        if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  navLinks.forEach((a) => {
    const target = document.querySelector(a.getAttribute("href"));
    if (target) spy.observe(target);
  });
}

/* ================= POINTER DETAIL: magnetic buttons, spotlight ================= */
if (finePointer && !reduceMotion) {
  document.querySelectorAll(".btn").forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.18;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.28;
      btn.style.translate = `${dx}px ${dy}px`;
    });
    btn.addEventListener("pointerleave", () => { btn.style.translate = ""; });
  });

  document.querySelectorAll(".project, .skills > div").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });
}

/* ================= FOOTER YEAR ================= */
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

onScroll();
