/* ================= THEME TOGGLE ================= */
// The initial theme is set by an inline script in <head> to avoid a flash.
const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");

function syncThemeButton() {
  const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
  themeToggle.setAttribute("aria-label", `Switch to ${next} theme`);
}

themeToggle.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
  root.setAttribute("data-theme", next);
  try { localStorage.setItem("theme", next); } catch (e) { /* private mode */ }
  syncThemeButton();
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

/* ================= TYPING ANIMATION ================= */
// Decorative only: screen readers get a static description, and users who
// prefer reduced motion see the first role without animation.
const roles = [
  "Senior IoT Engineer",
  "Data Engineer",
  "Cloud & Streaming Specialist"
];
const typedEl = document.getElementById("typed-text");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (typedEl && !reduceMotion) {
  let roleIndex = 0;
  let charIndex = roles[0].length;
  let deleting = true;

  const tick = () => {
    const text = roles[roleIndex];
    charIndex += deleting ? -1 : 1;
    typedEl.textContent = text.slice(0, charIndex);

    let delay = deleting ? 50 : 90;
    if (!deleting && charIndex === text.length) {
      deleting = true;
      delay = 1800;
    } else if (deleting && charIndex === 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      delay = 300;
    }
    setTimeout(tick, delay);
  };
  setTimeout(tick, 2000);
}

/* ================= FOOTER YEAR ================= */
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ================= IOT NETWORK (hero background) ================= */
// Decorative canvas: devices (squares), gateways (hexagons) and sensors
// (dots) drift slowly; nearby nodes link up and data packets travel the links.
(function iotNetwork() {
  const canvas = document.getElementById("iotNet");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");
  const hero = canvas.parentElement;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w = 0, h = 0, dpr = 1, nodes = [], packets = [], colors = {}, running = false, raf = 0;
  const LINK = 150;

  function readColors() {
    const cs = getComputedStyle(document.documentElement);
    colors.iot = cs.getPropertyValue("--iot").trim() || "#22d3ee";
    colors.primary = cs.getPropertyValue("--primary").trim() || "#818cf8";
    colors.led = cs.getPropertyValue("--led").trim() || "#22c55e";
  }

  function rand(a, b) { return a + Math.random() * (b - a); }

  function build() {
    const r = hero.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.max(18, Math.min(70, Math.round((w * h) / 16000)));
    nodes = Array.from({ length: count }, (_, i) => ({
      x: rand(0, w), y: rand(0, h),
      vx: rand(-0.18, 0.18), vy: rand(-0.18, 0.18),
      kind: i % 9 === 0 ? "gateway" : i % 3 === 0 ? "device" : "sensor",
      phase: rand(0, Math.PI * 2)
    }));
    packets = [];
  }

  function spawnPacket() {
    const a = nodes[(Math.random() * nodes.length) | 0];
    let best = null, bestD = LINK;
    for (const b of nodes) {
      if (b === a) continue;
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < bestD && Math.random() < 0.6) { best = b; bestD = d; }
    }
    if (best) packets.push({ a, b: best, t: 0, speed: rand(0.008, 0.02), up: Math.random() < 0.5 });
  }

  function hex(x, y, r) {
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const ang = Math.PI / 3 * k + Math.PI / 6;
      ctx[k ? "lineTo" : "moveTo"](x + r * Math.cos(ang), y + r * Math.sin(ang));
    }
    ctx.closePath();
  }

  function draw(time) {
    ctx.clearRect(0, 0, w, h);

    // links
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d > LINK) continue;
        ctx.globalAlpha = (1 - d / LINK) * 0.35;
        ctx.strokeStyle = colors.primary;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    // packets
    for (const p of packets) {
      const x = p.a.x + (p.b.x - p.a.x) * p.t;
      const y = p.a.y + (p.b.y - p.a.y) * p.t;
      ctx.globalAlpha = Math.sin(p.t * Math.PI);
      ctx.fillStyle = p.up ? colors.iot : colors.led;
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // nodes
    for (const n of nodes) {
      const glow = 0.55 + 0.45 * Math.sin(time / 900 + n.phase);
      ctx.globalAlpha = 0.5 + 0.4 * glow;
      if (n.kind === "gateway") {
        ctx.strokeStyle = colors.iot;
        ctx.lineWidth = 1.5;
        hex(n.x, n.y, 7);
        ctx.stroke();
        ctx.fillStyle = colors.iot;
        ctx.beginPath(); ctx.arc(n.x, n.y, 1.8, 0, Math.PI * 2); ctx.fill();
      } else if (n.kind === "device") {
        ctx.strokeStyle = colors.primary;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(n.x - 4, n.y - 4, 8, 8);
      } else {
        ctx.fillStyle = colors.iot;
        ctx.beginPath(); ctx.arc(n.x, n.y, 1.6, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function step(time) {
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < -20) n.x = w + 20; else if (n.x > w + 20) n.x = -20;
      if (n.y < -20) n.y = h + 20; else if (n.y > h + 20) n.y = -20;
    }
    if (packets.length < nodes.length / 2 && Math.random() < 0.25) spawnPacket();
    packets = packets.filter((p) => (p.t += p.speed) < 1);
    draw(time);
    raf = requestAnimationFrame(step);
  }

  function start() { if (!running && !still) { running = true; raf = requestAnimationFrame(step); } }
  function stop() { running = false; cancelAnimationFrame(raf); }

  readColors();
  build();
  draw(0);

  // Run only while the hero is on screen and the tab is visible.
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())).observe(hero);
  } else {
    start();
  }
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));

  let resizeTimer;
  addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { build(); draw(0); }, 150);
  });

  // Recolour when the theme changes.
  new MutationObserver(() => { readColors(); if (!running) draw(0); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
})();

/* ================= SCROLL PROGRESS ================= */
(function scrollProgress() {
  const bar = document.getElementById("scrollProgress");
  if (!bar) return;
  let queued = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty("--p", max > 0 ? (scrollY / max).toFixed(4) : 0);
    queued = false;
  };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  update();
})();

/* ================= SCROLL REVEALS ================= */
(function reveals() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const groups = [".experience-card", ".rec-card", ".project-card", ".skill-card", ".competencies li", ".contact-card"];
  const targets = [];
  groups.forEach((sel) => {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.style.setProperty("--d", `${Math.min(i, 8) * 0.07}s`);
      targets.push(el);
    });
  });
  const grid = document.querySelector(".pt-grid");
  if (grid) grid.querySelectorAll(".el").forEach((el, i) => el.style.setProperty("--i", i));

  if (reduce || !("IntersectionObserver" in window)) {
    if (grid) grid.classList.add("in", "settled");
    return;
  }
  targets.forEach((el) => el.classList.add("reveal"));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      if (e.target === grid) setTimeout(() => grid.classList.add("settled"), 1600);
      io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.08 });
  targets.forEach((el) => io.observe(el));
  if (grid) io.observe(grid);
})();

/* ================= PERIODIC TABLE ================= */
(function periodicTable() {
  const table = document.querySelector(".periodic");
  if (!table) return;
  const tiles = [...table.querySelectorAll(".el")];
  const keyTile = document.getElementById("ptKeyTile");
  const keyNum = document.getElementById("ptKeyNum");
  const keySym = document.getElementById("ptKeySym");
  const keyName = document.getElementById("ptKeyName");
  const keyGroup = document.getElementById("ptKeyGroup");
  const keyUsed = document.getElementById("ptKeyUsed");
  let current = null;

  function show(tile) {
    if (tile === current) return;
    if (current) current.classList.remove("current");
    current = tile;
    tile.classList.add("current");
    keyTile.className = `pt-key-tile g-${tile.dataset.group}`;
    void keyTile.offsetWidth; // restart the swap animation
    keyTile.classList.add("swap");
    keyNum.textContent = tile.querySelector(".el-num").textContent;
    keySym.textContent = tile.querySelector(".el-sym").textContent;
    keyName.textContent = tile.dataset.name;
    keyGroup.textContent = tile.dataset.groupLabel.replace("&amp;", "&");
    keyUsed.textContent = tile.dataset.used ? `Used at ${tile.dataset.used}` : "Part of my everyday toolkit";
  }

  tiles.forEach((tile) => {
    tile.addEventListener("pointerenter", () => show(tile));
    tile.addEventListener("focus", () => show(tile));
    tile.addEventListener("click", () => show(tile));
  });
  show(tiles[0]);
  current.classList.remove("current");

  // Group filters: highlight one group, dim the rest. Click again to clear.
  const filters = [...document.querySelectorAll(".pt-filter")];
  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      const on = btn.getAttribute("aria-pressed") !== "true";
      filters.forEach((b) => b.setAttribute("aria-pressed", "false"));
      table.classList.toggle("filtering", on);
      tiles.forEach((t) => t.classList.toggle("match", on && t.dataset.group === btn.dataset.group));
      if (on) {
        btn.setAttribute("aria-pressed", "true");
        show(tiles.find((t) => t.dataset.group === btn.dataset.group));
        current.classList.remove("current");
      }
    });
  });
})();

/* ================= 3D PHOTO ================= */
(function photo3d() {
  const stage = document.getElementById("photoStage");
  const rig = document.getElementById("photo3d");
  const card = document.getElementById("photoCard");
  if (!stage || !rig || !card) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Flip on click / Enter / Space.
  card.addEventListener("click", () => {
    const flipped = card.classList.toggle("flipped");
    card.setAttribute("aria-pressed", String(flipped));
  });

  if (reduce) return;

  // After the entrance, sway gently until the pointer takes over.
  rig.addEventListener("animationend", (e) => {
    if (e.animationName === "photo-in") rig.classList.add("idle");
  });

  if (fine) {
    const glare = card.querySelector(".glare");
    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      rig.classList.remove("idle");
      rig.classList.add("tilting");
      rig.style.setProperty("--ry", `${(px * 28).toFixed(2)}deg`);
      rig.style.setProperty("--rx", `${(-py * 22).toFixed(2)}deg`);
      if (glare) {
        glare.style.setProperty("--gx", `${(px + 0.5) * 100}%`);
        glare.style.setProperty("--gy", `${(py + 0.5) * 100}%`);
      }
    });
    stage.addEventListener("pointerleave", () => {
      rig.classList.remove("tilting");
      rig.style.setProperty("--rx", "0deg");
      rig.style.setProperty("--ry", "0deg");
      rig.classList.add("idle");
    });
  }

  // While scrolling away from the hero, the card tips back in 3D.
  let queued = false;
  addEventListener("scroll", () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      if (rig.classList.contains("tilting")) return;
      const t = Math.min(1, scrollY / (innerHeight * 0.8));
      rig.style.setProperty("--rx", `${(t * 35).toFixed(2)}deg`);
      rig.style.opacity = String(1 - t * 0.6);
    });
  }, { passive: true });
})();
